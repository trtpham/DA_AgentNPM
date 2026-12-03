"""Demo: scan a whole project that hides one malicious dependency (Gate B0 2026-11-29).

The project is built in a temporary folder from team-written fake fixtures in tests/fixtures/corpus
(never real samples). Nothing is installed and no package script runs: the agent only reads files.

1. Tier 0: read package-lock.json and the manifests in node_modules; packages without an install
   hook are approved without the agent.
2. Tier 2: the agent investigates every package with a hook; each tool call is printed step by step.
3. Result: label, decision rule and the behaviours with file:line; npm commands stay dry-run.

    py -3.14 -m experiments.demo_project demo-project-a-llm-x A-LLM-X
    py -3.14 -m experiments.demo_project demo-project-a-llm-x A-LLM-X --replay   # no model, reads traces
Open http://127.0.0.1:8765/#run=<run_id> in the viewer to follow the same run.
"""

import argparse
import json
import shutil
import sys
import tempfile
from pathlib import Path

from agent.trace import trace_filename
from experiments import run_batch as batch
from experiments.encoding import read_events
from experiments.scan_project import collect_packages_from_project, prefilter_packages
from tools.static import read_manifest

CORPUS = Path(__file__).resolve().parent.parent / "tests" / "fixtures" / "corpus"
# A small web project: one package without a hook, two honest hooks, one hidden secret stealer.
PROJECT = ("no-hook-network", "native-gyp", "cache-local", "env-exfil")


def build_project(target: Path, folders: tuple[str, ...] = PROJECT, corpus: Path = CORPUS) -> list[str]:
    """Write package.json, package-lock.json (v3) and node_modules/<name> from fixture copies."""
    packages, deps = {"": {"name": "demo-shop", "version": "1.0.0"}}, {}
    for folder in folders:
        manifest = json.loads((corpus / folder / "package.json").read_text(encoding="utf-8"))
        name, version = manifest["name"], manifest["version"]
        shutil.copytree(corpus / folder, target / "node_modules" / name)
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
    """One line per tool call: step number, tool, arguments, and the short result."""
    lines, number = [], 0
    for index, event in enumerate(events):
        following = events[index + 1] if index + 1 < len(events) else {}
        if event["type"] == "tool_call" and following.get("summary") == "Evidence check":
            args = event.get("args") or {}  # the program re-reads each cited line; not a model step
            lines.append(f"  kiểm bằng chứng: {args.get('file')}:{args.get('start')} có thật trong gói")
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


def verdict_lines(result: dict) -> list[str]:
    decision, verdict = result.get("decision") or {}, result.get("verdict") or {}
    lines = [f"  kết luận: {decision.get('label')} · {decision.get('action')} (luật {decision.get('rule')}), "
             f"mô hình nói {verdict.get('label')} {verdict.get('confidence')}"]
    if verdict.get("description"):
        lines.append(f"  lý do: {_short(verdict['description'], 120)}")
    for item in verdict.get("behaviors") or []:
        evidence = item.get("evidence") or {}
        lines.append(f"  - [{item.get('severity')}] {_short(item.get('behavior'), 70)} "
                     f"@ {evidence.get('file')}:{evidence.get('lines')}")
    if result.get("planned_command"):
        lines.append(f"  lệnh (dry-run, không chạy): {' '.join(result['planned_command'])}")
    return lines


def main() -> None:
    sys.stdout.reconfigure(errors="backslashreplace")
    parser = argparse.ArgumentParser(description="Scan a demo project built from fake fixtures")
    parser.add_argument("run_id")
    parser.add_argument("variant", choices=batch.variants())
    parser.add_argument("--reports", type=Path, default=Path("reports"))
    parser.add_argument("--replay", action="store_true", help="print a finished run without calling the model")
    args = parser.parse_args()
    if not batch.RUN_ID.fullmatch(args.run_id):
        sys.exit("invalid run id")
    run_dir = args.reports / args.run_id
    with tempfile.TemporaryDirectory(prefix="demo-shop-") as temp:
        project = Path(temp)
        specs = build_project(project)
        print(f"Dự án demo-shop: {len(specs)} gói phụ thuộc ({', '.join(specs)})\n")
        tiers = prefilter_packages(collect_packages_from_project(project), cache_dir=None, check_osv=False)
        print("Tầng 0 (đọc package-lock và manifest, không chạy gì):")
        for row in tiers["results"]:
            note = "không có hook -> cho qua, không cần agent" if row["tier"] == "tier0_no_hook" \
                else f"có hook {row['hooks']} -> giao agent điều tra"
            print(f"  {row['package']}: {note}")
        inputs = [{"package": f"{entry['name']}@{entry['version']}",
                   "dir": project / "node_modules" / entry["name"]} for entry in tiers["needs_agent"]]
        for item in inputs:  # the manifest must match the lockfile before the agent reads it
            manifest = read_manifest(str(item["dir"]))
            if not manifest["ok"] or f"{manifest['data']['name']}@{manifest['data']['version']}" != item["package"]:
                sys.exit(f"{item['package']}: manifest does not match the lockfile")
        if not args.replay:
            print(f"\nTầng 2: agent {args.variant} điều tra {len(inputs)} gói (xem trực tiếp: #run={args.run_id})")
            batch.run_batch(args.run_id, args.variant, inputs, args.reports)
    flagged = []
    for item in inputs:
        result_path = run_dir / batch.result_name(item["package"])
        if not result_path.is_file():
            print(f"\n{item['package']}: chưa có kết quả trong {run_dir}")
            continue
        result = json.loads(result_path.read_text(encoding="utf-8"))
        print(f"\n=== {item['package']} ({result.get('steps')} lượt mô hình, {result.get('elapsed_s')} giây)")
        trace = run_dir / trace_filename(item["package"])
        if trace.is_file():
            print("\n".join(step_lines(read_events(trace))))
        print("\n".join(verdict_lines(result)))
        if (result.get("decision") or {}).get("label") in ("malicious", "suspicious"):
            flagged.append(item["package"])
    print(f"\nTổng kết: {len(flagged)} gói cần chặn hoặc xem lại: {', '.join(flagged) or 'không có'}")


if __name__ == "__main__":
    main()
