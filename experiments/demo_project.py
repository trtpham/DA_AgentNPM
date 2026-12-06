"""Demo: scan a whole project that hides malicious dependencies (Gate B0 2026-11-29, 2026-12-06).

The project is built in a temporary folder. Malicious packages are always team-written fake fixtures
from tests/fixtures/corpus (never real samples). The `real` project adds popular benign npm packages
fetched with `npm pack --ignore-scripts` and safe extraction (tools.fetch), cached in reports/_demo_npm/.
Nothing is installed and no package script runs: the agent only reads files.

1. Tier 0: read package-lock.json and the manifests in node_modules; packages without an install
   hook are approved without the agent.
2. Tier 2: the agent investigates every package with a hook. By default every step is printed in
   detail: the hooks, the indicators found, the code the model reads, the behaviours it claims, the
   decision rules R1-R8 in order and the token use. `--brief` prints one line per step.
3. Result: label, decision rule and the behaviours with file:line; npm commands stay dry-run.

    py -3.14 -m experiments.demo_project demo-project-a-llm-x A-LLM-X
    py -3.14 -m experiments.demo_project demo-hard-a-llm-x A-LLM-X --project hard   # obfuscation, multi-file, bait
    py -3.14 -m experiments.demo_project demo-real-a-llm-x A-LLM-X --project real --pace 0.15   # real npm packages
    py -3.14 -m experiments.demo_project demo-project-a-llm-x A-LLM-X --replay   # no model, reads traces
Steps are printed live while the agent works (the trace file is read as it grows). Open
http://127.0.0.1:8765/#run=<run_id> in the viewer to follow the same run.
"""

import argparse
import contextlib
import io
import json
import os
import shutil
import sys
import tempfile
import threading
import time
from pathlib import Path

from agent.trace import trace_filename
from experiments import run_batch as batch
from experiments.agent_memory import Memory, content_hash, diff_lines
from experiments.encoding import read_events
from experiments.scan_project import collect_packages_from_project, prefilter_packages
from tools.static import read_manifest

ROOT = Path(__file__).resolve().parent.parent
CORPUS = ROOT / "tests" / "fixtures" / "corpus"
VERSIONS = ROOT / "tests" / "fixtures" / "demo_versions"  # team-written 1.0.0 (honest) / 1.1.0 (payload added)
NPM_CACHE = ROOT / "reports" / "_demo_npm"
# A small web project: one package without a hook, two honest hooks, one hidden secret stealer.
PROJECT = ("no-hook-network", "native-gyp", "cache-local", "env-exfil")
# Real, popular, benign npm packages (read only, never installed). With hooks: a version notice
# (protobufjs), prebuilt native addons (bcrypt, better-sqlite3) and a browser downloader (puppeteer).
# esbuild was left out of the video project: on 06/12 it reached the 15-step limit (R2, 107 s). Without hooks: everyday libraries that tier 0 lets through.
REAL_HOOKED = ("npm:protobufjs@7.4.0", "npm:bcrypt@5.1.1", "npm:puppeteer@23.10.0",
               "npm:better-sqlite3@11.7.0")
REAL_PLAIN = ("npm:express@4.21.2", "npm:lodash@4.17.21", "npm:axios@1.7.9", "npm:chalk@5.3.0", "npm:dayjs@1.11.13",
              "npm:zod@3.24.1", "npm:uuid@11.0.3", "npm:commander@12.1.0", "npm:dotenv@16.4.7", "npm:react@18.3.1")
# A harder one: the payload hides in a required file, in hex escapes, or behind a comment that tells
# the analyst to approve it; one honest package downloads a binary and checks its checksum.
PROJECTS = {"basic": PROJECT,
            "hard": ("no-hook-network", "binary-prebuilt", "multi-file-exfil", "hex-obfuscated", "bait-comment-evil"),
            "real": REAL_PLAIN + REAL_HOOKED + ("env-exfil", "multi-file-exfil", "hex-obfuscated", "bait-comment-evil",
                                                "ver:date-fmt-1.0.0"),
            # The same project a week later: only sim-date-fmt moved to 1.1.0, which hides a token stealer.
            "real-update": REAL_PLAIN + REAL_HOOKED + ("env-exfil", "multi-file-exfil", "hex-obfuscated",
                                                       "bait-comment-evil", "ver:date-fmt-1.1.0")}
COLOR = {"head": "36;1", "step": "97", "dim": "90", "malicious": "31;1", "suspicious": "33;1", "benign": "32;1",
         "info": "36", "code": "37", "warn": "33"}
STYLE = {"color": None}  # decided once in main(): stdout is redirected while the agent thread runs


def paint(text: str, kind: str) -> str:
    enabled = STYLE["color"]
    if enabled is None:
        enabled = sys.stdout.isatty() and not os.environ.get("NO_COLOR")
    return f"\x1b[{COLOR[kind]}m{text}\x1b[0m" if enabled else text


def fetch_real(spec: str, cache: Path = NPM_CACHE, fetch=None) -> Path:
    """Return the extracted folder of a real npm package, fetching it once (npm pack, no scripts)."""
    name, version = spec.removeprefix("npm:").rsplit("@", 1)
    folder = cache / f"{name.replace('/', '__')}@{version}"
    if not (folder / "package.json").is_file():
        if fetch is None:
            from tools.fetch import fetch_package as fetch
        fetched = fetch(name, version)
        if not fetched["ok"]:
            raise RuntimeError(f"{spec}: {fetched['error']}")
        shutil.rmtree(folder, ignore_errors=True)
        folder.parent.mkdir(parents=True, exist_ok=True)
        shutil.copytree(fetched["data"]["dir"], folder)
        shutil.rmtree(Path(fetched["data"]["dir"]).parent, ignore_errors=True)
    return folder


def build_project(target: Path, folders: tuple[str, ...] = PROJECT, corpus: Path = CORPUS,
                  cache: Path = NPM_CACHE, fetch=None) -> list[str]:
    """Write package.json, package-lock.json (v3) and node_modules/<name> from fixtures or real packages.

    An entry is a fixture folder name, or `npm:<name>@<version>` for a real package (read only).
    """
    packages, deps = {"": {"name": "demo-shop", "version": "1.0.0"}}, {}
    for folder in folders:
        if folder.startswith("npm:"):
            source = fetch_real(folder, cache, fetch)
        elif folder.startswith("ver:"):
            source = VERSIONS / folder.removeprefix("ver:")
        else:
            source = corpus / folder
        manifest = json.loads((source / "package.json").read_text(encoding="utf-8"))
        name, version = manifest["name"], manifest["version"]
        shutil.copytree(source, target / "node_modules" / name)
        deps[name] = version
        hooked = any(hook in (manifest.get("scripts") or {}) for hook in ("preinstall", "install", "postinstall"))
        packages[f"node_modules/{name}"] = {"version": version, **({"hasInstallScript": True} if hooked else {})}
    packages[""]["dependencies"] = deps
    (target / "package.json").write_text(json.dumps({"name": "demo-shop", "version": "1.0.0", "private": True,
                                                     "dependencies": deps}, indent=2), encoding="utf-8")
    (target / "package-lock.json").write_text(json.dumps({"name": "demo-shop", "lockfileVersion": 3,
                                                          "packages": packages}, indent=2), encoding="utf-8")
    return [f"{name}@{version}" for name, version in deps.items()]


def _short(value, limit: int = 90) -> str:
    text = value if isinstance(value, str) else json.dumps(value, ensure_ascii=False)
    text = " ".join(text.split())
    return text if len(text) <= limit else text[:limit - 1] + "…"


PREPARE = ("read_manifest", "extract_indicators")


def step_lines(events: list[dict]) -> list[str]:
    """One line per tool call: step number, tool, arguments, and the short result (`--brief`)."""
    lines, number = [], 0
    for index, event in enumerate(events):
        following = events[index + 1] if index + 1 < len(events) else {}
        if event["type"] == "tool_call" and following.get("summary") == "Evidence check":
            args = event.get("args") or {}  # the program re-reads each cited line; not a model step
            line = f"  kiểm bằng chứng: {args.get('file')}:{args.get('start')} có thật trong gói"
            if line not in lines[-3:]:  # the self-check re-reads the same lines; show each once
                lines.append(line)
            continue
        if event["type"] == "verdict" and isinstance(event.get("verdict"), dict):
            verdict = event["verdict"]
            lines.append(f"  mô hình nộp kết luận: {verdict.get('label')} {verdict.get('confidence')}")
            continue
        if event["type"] == "error" and event.get("kind") == "invalid_verdict":
            lines.append(f"  chương trình bác kết luận: {_short(event.get('message') or '', 100)}")
            continue
        if event["type"] in ("hint", "self_check"):
            text = event.get("question") if event["type"] == "self_check" else event.get("text")
            lines.append(f"  gợi ý cho mô hình: {_short(text or '', 100)}")
            continue
        if event["type"] == "tool_result" and event.get("summary") == "Evidence check":
            continue
        if event["type"] == "tool_call":
            args = {key: value for key, value in (event.get("args") or {}).items() if key != "package"}
            call = f"{event['tool']}({_short(args, 60) if args else ''})"
            if not number and event["tool"] in PREPARE:  # run by the program before the model starts
                lines.append(f"  chuẩn bị: {call}")
                continue
            number += 1
            lines.append(f"  bước {number:>2}: {call}")
        elif event["type"] == "tool_result":
            status = "ok" if event.get("ok") else "lỗi"
            lines.append(f"           -> {status}: {_short(event.get('summary') or event.get('error') or '')}")
    return lines


def _preview(event: dict):
    """The tool's data as the trace kept it: parsed JSON when possible, else the raw text."""
    text = event.get("data_preview")
    if not isinstance(text, str):
        return text
    try:
        return json.loads(text)
    except ValueError:
        return text


def _content(value):
    return value.get("content") if isinstance(value, dict) and value.get("untrusted") else value


CODE_LINES = 14
INDICATORS = 10


def _result_lines(call: dict, event: dict) -> list[tuple[str, str]]:
    """Detail of one tool result. Package text is shown as plain data, never run (it is untrusted)."""
    if not event.get("ok"):
        return [(f"           -> lỗi: {_short(event.get('error') or event.get('summary') or '', 95)}", "warn")]
    tool, data = event.get("tool"), _preview(event)
    lines: list[tuple[str, str]] = []
    if tool == "read_manifest" and isinstance(data, dict):
        for hook, command in (_content(data.get("scripts")) or {}).items():
            if hook in ("preinstall", "install", "postinstall"):
                lines.append((f"      hook {hook}: {_short(command, 80)}", "warn"))
        if data.get("has_binding_gyp"):
            lines.append(("      có binding.gyp (mã C/C++ biên dịch lúc cài)", "dim"))
        return lines or [("      không có hook cài đặt", "dim")]
    if tool == "extract_indicators" and isinstance(data, dict):
        found = data.get("indicators") or []
        lines.append((f"      tìm thấy {len(found)} chỉ dấu trong mã chạy lúc cài:", "dim"))
        for item in found[:INDICATORS]:
            place = f"{item.get('file')}:{item.get('line')}"
            tag = f"[{item.get('type')}]"
            lines.append((f"      {tag:<20} {place:<24} {_short(item.get('snippet') or '', 55)}", "warn"))
        if len(found) > INDICATORS:
            lines.append((f"      … và {len(found) - INDICATORS} chỉ dấu nữa", "dim"))
        return lines
    if tool == "read_file" and isinstance(data, str):
        start = int((call.get("args") or {}).get("start") or 1)
        code = data.splitlines()
        for number, text in enumerate(code[:CODE_LINES], start):
            lines.append((f"      {number:>4} │ {_short(text, 88) if text.strip() else ''}", "code"))
        if len(code) > CODE_LINES:
            lines.append((f"           │ … {len(code) - CODE_LINES} dòng nữa mô hình cũng đọc", "dim"))
        return lines
    if isinstance(data, dict):  # other read-only tools: a few key fields
        for key, value in list(data.items())[:4]:
            if key != "untrusted":
                lines.append((f"      {key}: {_short(_content(value), 85)}", "dim"))
        return lines
    return [(f"      {_short(data or event.get('summary') or 'OK', 95)}", "dim")]


def _ladder(decision: dict, verdict: dict | None) -> list[tuple[str, str]]:
    """Replay the order of agent/decide.py from the stored inputs, up to the rule that fired."""
    inputs, checks = decision.get("inputs") or {}, decision.get("evidence_checks") or []
    threshold = decision.get("threshold") or {}
    rule, label = decision.get("rule") or "", decision.get("final_label") or "suspicious"
    valid = sum(check.get("exists") is True for check in checks)
    rows = [("R1", "sandbox thấy gói chạm dữ liệu mồi?", "có" if inputs.get("canary_touched") else "không"),
            ("R2", "lượt điều tra lỗi hoặc hết bước?", "có" if rule == "R2" else "không"),
            ("R3", "bằng chứng file:dòng có thật?", f"{valid}/{len(checks)} dòng có thật"),
            ("R4", "kết luận độc mà không có bằng chứng?", "có" if rule == "R4" else "không"),
            ("R5", "OSV báo gói là mã độc (mô hình không thấy)?", "có" if inputs.get("osv_malicious") else "không"),
            ("R6", f"độc và tin cậy ≥ {threshold.get('deny')}?", ""),
            ("R7", f"lành, tin cậy ≥ {threshold.get('approve')}, không còn rủi ro chưa giải thích?", ""),
            ("R8", "còn lại: cần người xem", "")]
    lines = [("  lớp luật xét theo thứ tự (mô hình chỉ đề xuất):", "info")]
    for code, question, answer in rows:
        fired = rule == code or (code == "R7" and rule.startswith("R7"))
        if fired:
            reasons = "; ".join(decision.get("reasons") or [])
            lines.append((f"    {code} {question} -> {rule}: {_short(reasons, 70)}", label))
            break
        lines.append((f"    {code} {question} {answer or 'không'}", "dim"))
    risks = list(inputs.get("flow_risks") or []) + [f"chưa giải thích {place}" for place in inputs.get("unexplained_risks") or []]
    for risk in risks[:3]:
        lines.append((f"       rủi ro chương trình tự thấy: {_short(risk, 80)}", "dim"))
    return lines


def detail_lines(events: list[dict]) -> list[tuple[str, str]]:
    """Every event of a trace as (line, colour kind), in the order the agent produced them."""
    lines: list[tuple[str, str]] = []
    number, last_call, verdict = 0, {}, None
    for index, event in enumerate(events):
        kind = event.get("type")
        following = events[index + 1] if index + 1 < len(events) else {}
        if kind == "run_start":
            lines.append((f"  mô hình {event.get('model')}, tối đa {event.get('max_steps')} bước", "dim"))
        elif kind == "tool_call" and following.get("summary") == "Evidence check":
            args = event.get("args") or {}
            line = f"  chương trình kiểm bằng chứng: {args.get('file')}:{args.get('start')} có thật trong gói"
            if (line, "dim") not in lines[-3:]:
                lines.append((line, "dim"))
        elif kind == "tool_result" and event.get("summary") == "Evidence check":
            continue
        elif kind == "tool_call":
            last_call = event
            args = {key: value for key, value in (event.get("args") or {}).items() if key != "package"}
            call = f"{event['tool']}({_short(args, 60) if args else ''})"
            if not number and event["tool"] in PREPARE:
                lines.append((f"  chuẩn bị (chương trình, chưa dùng mô hình): {call}", "dim"))
            else:
                number += 1
                lines.append((f"  bước {number:>2}: mô hình tự chọn gọi {call}", "step"))
        elif kind == "tool_result":
            lines.extend(_result_lines(last_call, event))
        elif kind == "verdict" and isinstance(event.get("verdict"), dict):
            verdict = event["verdict"]
            lines.append((f"  mô hình nộp kết luận: {verdict.get('label')} {verdict.get('confidence')} — "
                          f"{_short(verdict.get('description') or '', 70)}", "info"))
            for item in verdict.get("behaviors") or []:
                evidence = item.get("evidence") or {}
                lines.append((f"    · [{item.get('severity')}] {item.get('technique') or item.get('behavior')} "
                              f"@ {evidence.get('file')}:{evidence.get('lines')} — {_short(item.get('analysis') or '', 70)}",
                              "info"))
        elif kind == "error" and event.get("kind") == "invalid_verdict":
            lines.append((f"  chương trình bác kết luận: {_short(event.get('message') or '', 95)}", "suspicious"))
        elif kind in ("hint", "self_check"):
            text = event.get("question") if kind == "self_check" else event.get("text")
            lines.append((f"  chương trình gợi ý cho mô hình: {_short(text or '', 90)}", "info"))
        elif kind == "decision":
            lines.extend(_ladder(event, verdict))
        elif kind == "run_end":
            lines.append((f"  thống kê: {round(event.get('elapsed_s') or 0, 1)} giây, {event.get('steps')} lượt mô hình, "
                          f"{event.get('prompt_tokens')} token vào, {event.get('output_tokens')} token ra, "
                          f"{event.get('tokens_per_s')} token/giây", "dim"))
    return lines


def line_kind(line: str) -> str:
    text = line.lstrip()
    if text.startswith("chương trình bác"):
        return "suspicious"
    if text.startswith(("mô hình nộp", "gợi ý")):
        return "info"
    if text.startswith(("chuẩn bị", "kiểm bằng chứng", "->")):
        return "dim"
    return "step"


def render(events: list[dict], brief: bool) -> list[tuple[str, str]]:
    if brief:
        return [(line, line_kind(line)) for line in step_lines(events)]
    return detail_lines(events)


def emit(lines: list[tuple[str, str]], out, pace: float) -> None:
    for line, kind in lines:
        print(paint(line, kind), file=out, flush=True)
        if pace:
            time.sleep(pace)


def follow(trace: Path, worker: threading.Thread, printed: int = 0, brief: bool = False,
           out=None, pace: float = 0.0) -> None:
    """Print the trace's new events as the agent writes them, until the worker thread ends."""
    out = out or sys.stdout
    events: list[dict] = []
    while True:
        alive = worker.is_alive()
        if trace.is_file():
            try:
                events = read_events(trace)
            except (ValueError, OSError):  # a line being written right now
                events = events
            if alive and events and events[-1].get("type") == "tool_call":
                events = events[:-1]  # wait for its result: it decides model step vs evidence check
            lines = render(events, brief)
            emit(lines[printed:], out, pace)
            printed = len(lines)
        if not alive:
            return
        time.sleep(0.3)


def verdict_lines(result: dict, behaviours: bool = True) -> list[str]:
    decision, verdict = result.get("decision") or {}, result.get("verdict") or {}
    lines = [f"  kết luận: {decision.get('label')} · {decision.get('action')} (luật {decision.get('rule')}), "
             f"mô hình nói {verdict.get('label')} {verdict.get('confidence')}"]
    if verdict.get("description"):
        lines.append(f"  lý do: {_short(verdict['description'], 120)}")
    for item in (verdict.get("behaviors") or []) if behaviours else []:
        evidence = item.get("evidence") or {}
        lines.append(f"  - [{item.get('severity')}] {_short(item.get('behavior'), 70)} "
                     f"@ {evidence.get('file')}:{evidence.get('lines')}")
    if result.get("planned_command"):
        lines.append(f"  lệnh (dry-run, không chạy): {' '.join(result['planned_command'])}")
    return lines


def summary_rows(results: list[tuple[str, dict, dict]]) -> list[list[str]]:
    """One row per investigated package: decision, main behaviour with file:line, time, steps, tokens."""
    rows = []
    for package, result, end in results:
        decision, verdict = result.get("decision") or {}, result.get("verdict") or {}
        behaviours = sorted(verdict.get("behaviors") or [],
                            key=lambda item: {"high": 0, "medium": 1, "low": 2}.get(item.get("severity"), 3))
        main = behaviours[0] if behaviours else {}
        evidence = main.get("evidence") or {}
        place = f"{evidence.get('file')}:{evidence.get('lines')}" if evidence else "—"
        tokens = (end.get("prompt_tokens") or 0) + (end.get("output_tokens") or 0)
        if result.get("remembered"):
            place = f"nhớ: {result['remembered'].get('run_id')}"
        rows.append([package, decision.get("label") or "suspicious", decision.get("action") or "review",
                     decision.get("rule") or "—", _short(main.get("technique") or main.get("behavior") or "—", 22),
                     _short(place, 28), f"{result.get('elapsed_s') or 0:.0f}s", str(result.get("steps") or "—"),
                     f"{tokens:,}".replace(",", ".") if tokens else "—"])
    return rows


def gate_project(project: Path, results: list[tuple[str, dict, dict]], run_dir: Path,
                 auto_approve: bool = True) -> list[tuple[str, str]]:
    """Write the install-gate policy into the (temporary) demo project and show what was written.

    tools.actions.write_policy is the only writer of package.json; it runs no npm command and no script.
    The report is copied to reports/<run_id>/ because the demo project is deleted afterwards.
    """
    from tools.actions import write_policy

    from experiments.gate_notes import name_warning, summary_vi

    outcome = write_policy(str(project), [{"package": package, "decision": result.get("decision") or {},
                                           "summary_vi": summary_vi(result), "name_warning": name_warning(package)}
                                          for package, result, _ in results], auto_approve=auto_approve)
    if not outcome["ok"]:
        return [(f"  cổng cài đặt lỗi: {outcome['error']}", "warn")]
    data = outcome["data"]
    run_dir.mkdir(parents=True, exist_ok=True)
    for name in ("npm-agent-report.md", "npm-agent-report.json"):
        shutil.copy(project / name, run_dir / name)
    allow = json.loads((project / "package.json").read_text(encoding="utf-8"))["allowScripts"]
    lines = [("\nCổng cài đặt (npm 11): chương trình ghi quyết định vào dự án, không chạy lệnh npm nào", "head"),
             ("  package.json -> \"allowScripts\" (định dạng npm 12, npm 11 bỏ qua):", "dim")]
    for package, allowed in allow.items():
        lines.append((f"    \"{package}\": {'true ' if allowed else 'false'}"
                      f"   {'cho chạy script' if allowed else 'cấm chạy script'}", "benign" if allowed else "malicious"))
    lines.append((f"  gói chờ người xem (không ghi, vẫn bị chặn): {', '.join(data['pending']) or 'không có'}",
                  "suspicious"))
    lines.append(("  .npmrc -> ignore-scripts=true   (npm install sẽ không chạy script nào)", "dim"))
    if data["rebuild_command"]:
        lines.append(("  chạy script của gói đã duyệt (người dùng tự chạy khi đồng ý):", "dim"))
        lines.append((f"    {' '.join(data['rebuild_command'])}", "step"))
    for row in data["packages"]:
        if row.get("name_warning"):
            lines.append((f"  cảnh báo tên: {row['package']} — {row['name_warning']}", "warn"))
    lines.append((f"  báo cáo: {run_dir / 'npm-agent-report.md'}", "dim"))
    return lines


def recall_lines(package: str, entry: dict, digest: str) -> list[tuple[str, str]]:
    by = "người duyệt" if entry.get("by") != "agent" else "agent"
    label = entry.get("label") or "suspicious"
    return [(f"  nhớ lại: đã quyết định ở lượt {entry.get('run_id')} ({entry.get('at')}), bởi {by}", "info"),
            (f"  nội dung gói khớp sha256 {digest[:16]}… -> dùng lại, không gọi mô hình", "dim"),
            (f"  kết luận đã nhớ: {label} · {entry.get('action')} (luật {entry.get('rule')})"
             f"{' — ' + entry['summary'] if entry.get('summary') else ''}"[:150], label)]


def review_pending(results: list, flagged: list, memory, digests: dict, run_id: str, out, ask=input) -> None:
    """Let a person settle every package the rules left for review; the answer is kept as rule HUMAN."""
    from experiments.review_prompt import ask_person

    pending = [(package, result) for package, result, _ in results
               if (result.get("decision") or {}).get("action") == "review"]
    if not pending:
        return
    print(paint(f"\nNgười duyệt: {len(pending)} gói agent chưa chắc chắn, chờ quyết định của người", "head"), file=out)
    for package, result in pending:
        decision = ask_person(package, result, ask=ask, say=lambda text: print(text, file=out))
        if decision is None:
            print(paint("  để sau: gói vẫn bị chặn", "suspicious"), file=out)
            continue
        result["agent_decision"], result["decision"] = result.get("decision"), decision
        print(paint(f"  ghi nhận: {decision['action']} (luật HUMAN)", decision["label"]), file=out)
        if decision["action"] == "approve" and package in flagged:
            flagged.remove(package)
        if memory and package in digests:
            digest, directory = digests[package]
            memory.remember(package, digest, decision, "người duyệt", run_id, directory,
                            (result.get("verdict") or {}).get("description") or "")


def _trace_end(trace: Path) -> dict:
    if not trace.is_file():
        return {}
    return next((event for event in reversed(read_events(trace)) if event.get("type") == "run_end"), {})


def main() -> None:
    sys.stdout.reconfigure(errors="backslashreplace")
    parser = argparse.ArgumentParser(description="Scan a demo project built from fake fixtures and real packages")
    parser.add_argument("run_id")
    parser.add_argument("variant", choices=batch.variants())
    parser.add_argument("--reports", type=Path, default=Path("reports"))
    parser.add_argument("--replay", action="store_true", help="print a finished run without calling the model")
    parser.add_argument("--project", choices=sorted(PROJECTS), default="basic")
    parser.add_argument("--brief", action="store_true", help="one line per step (the old view)")
    parser.add_argument("--pace", type=float, default=0.0, help="seconds between printed lines, e.g. 0.15")
    parser.add_argument("--gate", action="store_true",
                        help="install gate (npm 11): write allowScripts, .npmrc and a report into the demo project")
    parser.add_argument("--no-auto-approve", action="store_true", help="with --gate: never write true entries")
    parser.add_argument("--review", action="store_true", help="ask a person about every package sent to review")
    parser.add_argument("--memory", type=Path, default=None,
                        help="decision memory file, e.g. reports/_memory/video.json (off when not given)")
    args = parser.parse_args()
    if not batch.RUN_ID.fullmatch(args.run_id):
        sys.exit("invalid run id")
    STYLE["color"] = sys.stdout.isatty() and not os.environ.get("NO_COLOR")
    out = sys.stdout
    run_dir = args.reports / args.run_id
    flagged, results, digests = [], [], {}
    started = time.monotonic()
    memory = Memory(args.memory) if args.memory else None
    with tempfile.TemporaryDirectory(prefix="demo-shop-") as temp:
        project = Path(temp)
        specs = build_project(project, PROJECTS[args.project])
        print(paint(f"Dự án demo-shop ({args.project}): {len(specs)} gói phụ thuộc", "head"))
        for spec in specs:
            print(f"  {spec}")
        tiers = prefilter_packages(collect_packages_from_project(project), cache_dir=None, check_osv=False)
        print(paint("\nTầng 0: đọc package-lock.json và manifest, không chạy gì", "head"))
        for row in tiers["results"]:
            if row["tier"] == "tier0_no_hook":
                print(f"  {row['package']}: " + paint("không có hook -> cho qua, không cần agent", "benign"))
            else:
                print(f"  {row['package']}: " + paint(f"có hook {row['hooks']} -> giao agent điều tra", "suspicious"))
        inputs = [{"package": f"{entry['name']}@{entry['version']}",
                   "dir": project / "node_modules" / entry["name"]} for entry in tiers["needs_agent"]]
        for item in inputs:  # the manifest must match the lockfile before the agent reads it
            manifest = read_manifest(str(item["dir"]))
            if not manifest["ok"] or f"{manifest['data']['name']}@{manifest['data']['version']}" != item["package"]:
                sys.exit(f"{item['package']}: manifest does not match the lockfile")
        print(paint(f"\nTầng 2: agent {args.variant} điều tra {len(inputs)} gói "
                    f"(trình xem: http://127.0.0.1:8765/#run={args.run_id})", "head"))
        for position, item in enumerate(inputs, 1):
            result_path = run_dir / batch.result_name(item["package"])
            trace = run_dir / trace_filename(item["package"])
            print(paint(f"\n=== [{position}/{len(inputs)}] {item['package']}", "head"), flush=True)
            digest = content_hash(item["dir"])
            digests[item["package"]] = (digest, item["dir"])
            recalled = memory.recall(item["package"], digest) if memory and not args.replay else None
            if recalled:
                emit(recall_lines(item["package"], recalled, digest), out, args.pace)
                result = {"decision": {key: recalled.get(key) for key in ("label", "action", "rule", "reasons")},
                          "verdict": {"label": recalled.get("label"), "description": recalled.get("summary")},
                          "elapsed_s": 0, "steps": 0, "remembered": recalled}
                results.append((item["package"], result, {}))
                if recalled.get("label") in ("malicious", "suspicious"):
                    flagged.append(item["package"])
                continue
            earlier = memory.previous(item["package"]) if memory and not args.replay else None
            if earlier:
                emit([(line, "warn") for line in diff_lines(memory.copy_of(earlier[0]), item["dir"], earlier[0],
                                                             item["package"])], out, args.pace)
            if args.replay or result_path.is_file():
                if trace.is_file():
                    emit(render(read_events(trace), args.brief), out, args.pace)
            else:
                def quiet(item=item):  # run_batch prints one JSON line per package; keep the screen clean
                    with contextlib.redirect_stdout(io.StringIO()):
                        batch.run_batch(args.run_id, args.variant, [item], args.reports)

                worker = threading.Thread(target=quiet, daemon=True)
                worker.start()
                follow(trace, worker, brief=args.brief, out=out, pace=args.pace)
            if not result_path.is_file():
                print(f"  chưa có kết quả trong {run_dir}", file=out)
                continue
            result = json.loads(result_path.read_text(encoding="utf-8"))
            label = (result.get("decision") or {}).get("label") or "suspicious"
            for line in verdict_lines(result, behaviours=args.brief):
                print(paint(line, label) if "kết luận" in line else line, file=out)
            if args.brief:
                print(paint(f"  ({result.get('steps')} lượt mô hình, {result.get('elapsed_s')} giây)", "dim"), file=out)
            results.append((item["package"], result, _trace_end(trace)))
            if label in ("malicious", "suspicious"):
                flagged.append(item["package"])
            if memory and not args.replay:
                memory.remember(item["package"], digest, result.get("decision") or {}, "agent", args.run_id,
                                item["dir"], (result.get("verdict") or {}).get("description") or "")
        if args.review:
            review_pending(results, flagged, memory, digests, args.run_id, out)
        policy = None
        if args.gate and results:
            policy = gate_project(project, results, run_dir, auto_approve=not args.no_auto_approve)
    print(paint("\nTổng kết", "head"))
    print(f"  {len(specs)} gói phụ thuộc: tầng 0 cho qua {tiers['counts'].get('tier0_no_hook', 0)} gói không có hook, "
          f"agent điều tra {len(inputs)} gói" + ("" if args.replay else f" trong {time.monotonic() - started:.0f} giây"))
    head = ["Gói", "Nhãn", "Hành động", "Luật", "Hành vi chính", "Bằng chứng", "Giây", "Lượt", "Token"]
    rows = summary_rows(results)
    widths = [max(len(str(row[column])) for row in [head, *rows]) for column in range(len(head))]
    print(paint("  " + "  ".join(text.ljust(width) for text, width in zip(head, widths)), "dim"))
    for row, (_, result, _) in zip(rows, results):
        label = (result.get("decision") or {}).get("label") or "suspicious"
        cells = "  ".join(str(text).ljust(width) for text, width in zip(row, widths))
        print("  " + paint(cells, label))
    counts = {label: sum((result.get("decision") or {}).get("label") == label for _, result, _ in results)
              for label in ("malicious", "suspicious", "benign")}
    print(paint(f"\n  chặn {counts['malicious']} · chờ người xem {counts['suspicious']} · cho phép {counts['benign']}", "head"))
    print(paint(f"  {len(flagged)} gói cần chặn hoặc xem lại: {', '.join(flagged) or 'không có'}", "head"))
    if policy:
        emit(policy, out, args.pace)


if __name__ == "__main__":
    main()
