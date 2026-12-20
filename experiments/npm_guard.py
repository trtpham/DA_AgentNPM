"""npm-guard: stop a package before it is installed (Gate B0 2026-12-06).

    py -3.14 -m experiments.npm_guard install bcrypt@5.1.1 --project D:\\my-app --review
    py -3.14 -m experiments.npm_guard install tests/fixtures/demo_versions/date-fmt-1.1.0 --memory reports/_memory/video.json

A registry package goes through experiments.scan_project.scan_target: tier 0 hook check, OSV and the
result cache, then the agent in a disposable container (the trace is printed afterwards). A local folder
is accepted only under tests/fixtures/ (team-written fake packages); the agent reads it on the host
live, with the decision memory and the version diff of experiments.agent_memory.

Nothing is installed and no package script runs. The outcome:
- deny: refused (exit 1) with the behaviours, file:line and what to do;
- review: waits for a person (--review asks now; still pending: exit 2);
- approve: prints `npm install <spec> --ignore-scripts` and `npm rebuild <name> --ignore-scripts=false`
  for the user to run (exit 0). With --project the decision is written by tools.actions.write_policy.
"""

import argparse
import contextlib
import io
import json
import os
import sys
import threading
from datetime import datetime
from pathlib import Path

from agent.trace import trace_filename
from experiments import demo_project as view
from experiments import run_batch as batch
from experiments.agent_memory import DEFAULT as DEFAULT_MEMORY, Memory, content_hash, diff_lines
from experiments.encoding import decode_fields, read_events
from tools.static import LIFECYCLE, read_manifest

ROOT = Path(__file__).resolve().parent.parent
FIXTURES = ROOT / "tests" / "fixtures"


def local_package(spec: str) -> Path | None:
    """A folder spec under tests/fixtures/ (fake packages only); None for a registry spec."""
    candidate = Path(spec)
    if not (candidate.is_dir() and (candidate / "package.json").is_file()):
        return None
    resolved = candidate.resolve()
    if not resolved.is_relative_to(FIXTURES):
        raise ValueError("local folders are accepted only under tests/fixtures/ (use name@version for npm)")
    return resolved


def outcome_lines(package: str, result: dict, install_spec: str) -> tuple[list[tuple[str, str]], int]:
    """What the user sees at the end, and the exit code."""
    decision, verdict = result.get("decision") or {}, result.get("verdict") or {}
    action, label = decision.get("action") or "review", decision.get("label") or "suspicious"
    name = package.rsplit("@", 1)[0]
    reasons = "; ".join(decision.get("reasons") or [])
    if action == "deny":
        lines = [(f"\nTỪ CHỐI CÀI {package}: {verdict.get('description') or reasons}"[:160], "malicious"),
                 (f"  luật {decision.get('rule')}: {reasons}"[:150], "dim")]
        for item in verdict.get("behaviors") or []:
            evidence = item.get("evidence") or {}
            lines.append((f"  · [{item.get('severity')}] {item.get('technique') or item.get('behavior')} @ "
                          f"{evidence.get('file')}:{evidence.get('lines')} — {item.get('impact') or ''}"[:150], "malicious"))
        steps = list(verdict.get("remediation") or []) or ["Không cài gói này; tìm phiên bản trước đó hoặc gói thay thế"]
        steps.append("Nếu gói đã từng được cài khi script còn chạy: đổi token npm, khóa SSH, khóa đám mây trên máy đó")
        lines.append(("  cần làm:", "head"))
        lines += [(f"    - {step}"[:150], "step") for step in steps]
        return lines, 1
    if action == "approve":
        who = "người duyệt" if decision.get("rule") == "HUMAN" else f"agent (luật {decision.get('rule')})"
        return [(f"\nCHO PHÉP {package}, quyết định bởi {who}", "benign"),
                ("  cài mà không chạy script, rồi chỉ chạy script của gói này (người dùng tự chạy):", "dim"),
                (f"    npm install {install_spec} --ignore-scripts", "step"),
                (f"    npm rebuild {name} --ignore-scripts=false", "step")], 0
    return [(f"\nCHỜ NGƯỜI XEM {package} (luật {decision.get('rule')}): chưa cài", label),
            (f"  {reasons}"[:150], "dim"),
            ("  chạy lại với --review để duyệt ngay, hoặc mở trình xem để đọc bằng chứng", "dim")], 2


def needs_confirmation(result: dict) -> dict:
    """Turn an approval by the agent into review, so a person confirms it (no-hook packages stay approved)."""
    decision = result.get("decision") or {}
    if decision.get("action") != "approve" or decision.get("rule") in ("HUMAN", "TIER0_NO_HOOK"):
        return result
    proposed = {**decision, "action": "review", "rule": f"{decision.get('rule')}+confirm",
                "reasons": [f"Agent proposes approval ({decision.get('rule')}); a person must confirm"]}
    return {**result, "agent_decision": decision, "decision": proposed}


def investigate_local(directory: Path, args, out) -> tuple[str, dict]:
    """Agent on a team-written fixture, live, with the decision memory."""
    manifest = read_manifest(str(directory))
    if not manifest["ok"]:
        raise ValueError(manifest["error"])
    package = f"{manifest['data']['name']}@{manifest['data']['version']}"
    scripts = manifest["data"]["scripts"]["content"]
    hooks = [hook for hook in LIFECYCLE if hook in scripts and hook != "prepare"]
    print(view.paint(f"  {package}: hook {hooks or 'không có'}", "warn" if hooks else "benign"), file=out)
    if not hooks and not manifest["data"].get("has_binding_gyp"):
        return package, {"decision": {"label": "benign", "action": "approve", "rule": "TIER0_NO_HOOK",
                                      "reasons": ["No install hook: nothing runs at install time"]}}
    memory = Memory(args.memory)
    digest = content_hash(directory)
    recalled = memory.recall(package, digest)
    if recalled:
        view.emit(view.recall_lines(package, recalled, digest), out, args.pace)
        return package, {"decision": {key: recalled.get(key) for key in ("label", "action", "rule", "reasons")},
                         "verdict": {"label": recalled.get("label"), "description": recalled.get("summary")},
                         "remembered": recalled}
    earlier = memory.previous(package)
    if earlier:
        view.emit([(line, "warn") for line in diff_lines(memory.copy_of(earlier[0]), directory, earlier[0], package)],
                  out, args.pace)
    run_dir = args.reports / args.run_id
    item = {"package": package, "dir": directory}

    def quiet():
        with contextlib.redirect_stdout(io.StringIO()):
            batch.run_batch(args.run_id, args.variant, [item], args.reports)

    print(view.paint(f"\nagent {args.variant} điều tra {package} (trình xem: "
                     f"http://127.0.0.1:8765/#run={args.run_id})", "head"), file=out)
    worker = threading.Thread(target=quiet, daemon=True)
    worker.start()
    view.follow(run_dir / trace_filename(package), worker, out=out, pace=args.pace)
    result = json.loads((run_dir / batch.result_name(package)).read_text(encoding="utf-8"))
    memory.remember(package, digest, result.get("decision") or {}, "agent", args.run_id, directory,
                    (result.get("verdict") or {}).get("description") or "")
    from experiments.policy_eval import install_facts

    types, hooks = install_facts(run_dir / trace_filename(package))
    return package, {**result, "install_types": sorted(types), "install_hooks": hooks}


def investigate_registry(spec: str, args, out) -> tuple[str, dict]:
    """Registry package: scan_project tiers, agent in a disposable container, trace printed afterwards."""
    from experiments.scan_project import scan_target

    print(view.paint("  tầng 0–1: đọc metadata registry, tra OSV và bộ đệm kết quả; tầng 2: agent trong container "
                     "dùng một lần (in lại từng bước khi xong)", "dim"), file=out)
    with contextlib.redirect_stdout(io.StringIO()):  # run_isolated prints one JSON line per package
        # cache next to the reports (not cwd-relative: `npm-agent guard` runs from the user's project)
        report = scan_target(package_specs=[spec], variant=args.variant, run_id=args.run_id,
                             reports_dir=args.reports, cache_dir=args.reports / "scan-cache", run_agent=True,
                             known_malware=args.strict)
    item = report["results"][0]
    package, tier = item["package"], item["tier"]
    decision = decode_fields(dict(item.get("decision") or {}))
    decision.setdefault("label", decision.get("final_label"))
    if tier == "tier0_no_hook":
        print(view.paint(f"  {package}: không có script cài đặt -> không cần agent", "benign"), file=out)
        return package, {"decision": {**decision, "reasons": ["No install hook: nothing runs at install time"]}}
    if tier == "tier1_known_malware":
        print(view.paint(f"  {package}: cơ sở cảnh báo của npm ghi nhận là mã độc", "malicious"), file=out)
        return package, {"decision": decision}
    if tier == "tier1_osv_malicious":
        print(view.paint(f"  {package}: OSV đã ghi nhận là mã độc (MAL-)", "malicious"), file=out)
        return package, {"decision": {**decision, "reasons": ["OSV lists this version as malicious"]}}
    if tier == "tier1_cached":
        print(view.paint(f"  nhớ lại: {package} đã được quét trước đó (cùng integrity) -> dùng lại kết quả", "info"),
              file=out)
        return package, {"decision": decision, "install_types": item.get("install_types"),
                         "install_hooks": item.get("install_hooks")}
    run_dir = args.reports / args.run_id
    trace = run_dir / trace_filename(package)
    if trace.is_file():
        view.emit(view.render(read_events(trace), False), out, args.pace)
    result_path = run_dir / batch.result_name(package)
    result = json.loads(result_path.read_text(encoding="utf-8")) if result_path.is_file() else {"decision": decision}
    result = decode_fields(result)  # container results keep package text base64-encoded
    result.setdefault("install_types", item.get("install_types"))
    result.setdefault("install_hooks", item.get("install_hooks"))
    return package, result


def main() -> None:
    sys.stdout.reconfigure(errors="backslashreplace")
    parser = argparse.ArgumentParser(description="Check a package with the agent before installing it")
    parser.add_argument("command", choices=["install"])
    parser.add_argument("spec", help="name@version from npm, or a fake package folder under tests/fixtures/")
    parser.add_argument("--variant", default="A-LLM-X", choices=batch.variants())
    parser.add_argument("--project", type=Path, help="write the decision into this project's allowScripts")
    parser.add_argument("--review", action="store_true", help="ask a person when the agent is not sure")
    parser.add_argument("--memory", type=Path, default=DEFAULT_MEMORY, help="decision memory (local folders)")
    parser.add_argument("--reports", type=Path, default=Path("reports"))
    parser.add_argument("--run-id", default=None)
    parser.add_argument("--pace", type=float, default=0.0)
    parser.add_argument("--strict", action="store_true",
                        help="product policy: npm advisory malware layer, R7S and BUILD priority (default of `npm-agent guard`)")
    parser.add_argument("--no-auto-approve", action="store_true",
                        help="an approval by the agent waits for a person (default of `npm-agent guard`)")
    args = parser.parse_args()
    args.run_id = args.run_id or f"guard-{datetime.now().strftime('%Y%m%d-%H%M%S')}"
    if not batch.RUN_ID.fullmatch(args.run_id):
        sys.exit("invalid run id")
    view.STYLE["color"] = sys.stdout.isatty() and not os.environ.get("NO_COLOR")
    out = sys.stdout
    print(view.paint(f"npm-guard: kiểm tra trước khi cài {args.spec} (không cài, không chạy script)", "head"))
    try:
        directory = local_package(args.spec)
        package, result = (investigate_local(directory, args, out) if directory
                           else investigate_registry(args.spec, args, out))
    except (ValueError, RuntimeError, OSError) as error:
        sys.exit(f"npm-guard: {error}")
    priority = ""
    if args.strict and result.get("install_types") is not None:
        from experiments.policy_eval import product_policy

        decision, priority = product_policy(result.get("decision") or {}, result["install_types"],
                                            result.get("install_hooks") or {})
        result = {**result, "decision": decision}
    if args.no_auto_approve:
        result = needs_confirmation(result)
    if (result.get("decision") or {}).get("action") == "review" and args.review:
        from experiments.review_prompt import ask_person

        decision = ask_person(package, result, say=lambda text: print(text, file=out))
        if decision:
            result["agent_decision"], result["decision"] = result.get("decision"), decision
            if directory:
                Memory(args.memory).remember(package, content_hash(directory), decision, "người duyệt",
                                             args.run_id, directory, (result.get("verdict") or {}).get("description") or "")
    from experiments.gate_notes import name_warning, summary_vi

    lines, code = outcome_lines(package, result, args.spec if directory is None else str(args.spec))
    warning = name_warning(package)
    lines.insert(1, (f"  tóm tắt: {summary_vi(result)}", "info"))
    if warning:
        lines.insert(2, (f"  cảnh báo tên: {warning}", "warn"))
    if priority:
        lines.insert(2, ("  ưu tiên xem: thấp (hook chỉ gọi công cụ build native quen thuộc, không có chỉ dấu nhạy cảm)",
                         "dim"))
    view.emit(lines, out, args.pace)
    if args.project:
        from tools.actions import write_policy

        written = write_policy(str(args.project), [{"package": package, "decision": result.get("decision") or {},
                                                    "summary_vi": summary_vi(result), "name_warning": warning}],
                               auto_approve=not args.no_auto_approve)
        if written["ok"]:
            from experiments.scan_project import copy_gate_report

            copy_gate_report(args.project, args.reports / args.run_id)
        message = (f"  đã ghi allowScripts vào {args.project / 'package.json'}" if written["ok"]
                   else f"  không ghi được chính sách: {written['error']}")
        print(view.paint(message, "dim"), file=out)
    sys.exit(code)


if __name__ == "__main__":
    main()
