"""Which packages each configuration gets wrong, grouped by behaviour and by the decision rule, and
where a small model wins or loses against a larger one on the same package (Gate B0 2026-11-29).
Reads reports/ only.

Correct means the final decision matches the binary truth (positive = malicious or suspicious),
the same rule as experiments.metrics. Baselines (GuardDog, npm audit) can be added with --baseline.

    py -3.14 -m experiments.error_analysis reports/test-v1-a-llm-x reports/test-v1-a-slm-x reports/test-v1-a-tlm \
        --baseline npm_audit=reports/test-v1-npm-audit-mal/npm-audit --labels data/labels-v1.csv --split test \
        --out reports/error-analysis-test-v1.md
"""

import argparse
import json
import re
import sys
from collections import Counter
from pathlib import Path

from experiments.dataset import load_labels
from experiments.metrics import _prediction, load_results

# Coarse behaviour groups read from the label's behavior_main text (v1 `technique` is mostly
# "reviewed-ai", so it cannot explain errors). First match wins; this is only for grouping.
CATEGORIES = (
    ("đánh cắp secret/token", r"token|\.npmrc|secret|bí mật|khóa|aws|credential|\.env\b|/etc/passwd|ssh"),
    ("tải và chạy mã", r"(curl|wget|tải|download).*(bash|\bsh\b|chạy|spawn|exe|exec|eval)"),
    ("trinh sát gửi ra ngoài", r"hostname|whoami|webhook|oast|burp|interactsh|\bdns\b|post |gửi"),
    ("tải binary / biên dịch", r"prebuild|node-gyp|binary|biên dịch|rebuild|build|esbuild|postject"),
    ("ghi file ngoài thư mục gói", r"~/|home|init_cwd|cwd|symlink|chép|ghi|copy"),
    ("chỉ in thông báo", r"echo|in ra|thông báo|console|log"),
)


def category(row: dict) -> str:
    text = (row.get("behavior_main") or "").lower()
    return next((name for name, pattern in CATEGORIES if re.search(pattern, text)), "khác")


def outcomes(results: list[dict], labels: dict[str, dict], source: str) -> dict[str, dict]:
    """package -> {ok, kind, predicted, action, rule, steps, seconds, status} for every labelled result."""
    out = {}
    for result in results:
        row = labels.get(result.get("package"))
        if row is None:
            continue
        predicted = _prediction(result, source)
        positive, flagged = row["label"] != "benign", predicted in ("suspicious", "malicious")
        kind = None
        if positive and not flagged:
            kind = "miss"
        elif not positive and flagged:
            kind = "false positive"
        decision = result.get("decision") or {}
        out[result["package"]] = {"ok": kind is None, "kind": kind, "predicted": predicted,
                                  "action": decision.get("action"), "rule": decision.get("rule"),
                                  "steps": result.get("steps"), "seconds": result.get("elapsed_s"),
                                  "status": result.get("status")}
    return out


def by_group(outcome: dict[str, dict], labels: dict[str, dict], key=category) -> dict[str, Counter]:
    """kind -> Counter(group) of the wrong packages."""
    groups: dict[str, Counter] = {"miss": Counter(), "false positive": Counter()}
    for package, item in outcome.items():
        if item["kind"]:
            groups[item["kind"]][key(labels[package])] += 1
    return groups


def by_rule(outcome: dict[str, dict]) -> dict[str, Counter]:
    """kind -> Counter(decision rule): which rule let the error through (empty for baselines)."""
    groups: dict[str, Counter] = {"miss": Counter(), "false positive": Counter()}
    for item in outcome.values():
        if item["kind"] and item["rule"]:
            groups[item["kind"]][item["rule"]] += 1
    return groups


def compare(big: dict[str, dict], small: dict[str, dict]) -> dict[str, list[str]]:
    """Packages scored by both: where only the larger one is right, only the smaller one, or neither."""
    shared = sorted(set(big) & set(small))
    return {"big_only": [p for p in shared if big[p]["ok"] and not small[p]["ok"]],
            "small_only": [p for p in shared if small[p]["ok"] and not big[p]["ok"]],
            "both_wrong": [p for p in shared if not big[p]["ok"] and not small[p]["ok"]]}


def _cell(text) -> str:
    return str(text if text is not None else "—").replace("|", "/")


def _top(counter: Counter, count: int = 4) -> str:
    return ", ".join(f"{name}: {number}" for name, number in counter.most_common(count)) or "—"


def _name(run_dir: Path) -> str:
    meta = run_dir / "run_meta.json"
    if meta.is_file():
        return (json.loads(meta.read_text(encoding="utf-8")).get("config") or {}).get("name") or run_dir.name
    return run_dir.name


def markdown(configs: list[tuple[str, dict]], labels: dict[str, dict], key=category) -> str:
    out = ["## Số ca sai theo nhóm hành vi", "",
           "| Cấu hình | Bỏ sót | Báo nhầm | Bỏ sót nhiều nhất (nhóm: số gói) | Báo nhầm nhiều nhất |",
           "| --- | --- | --- | --- | --- |"]
    for name, outcome in configs:
        groups = by_group(outcome, labels, key)
        out.append(f"| {name} | {sum(groups['miss'].values())} | {sum(groups['false positive'].values())} | "
                   f"{_cell(_top(groups['miss']))} | {_cell(_top(groups['false positive']))} |")
    out += ["", "## Luật quyết định dẫn tới ca sai", "",
            "| Cấu hình | Bỏ sót (luật: số gói) | Báo nhầm (luật: số gói) |", "| --- | --- | --- |"]
    for name, outcome in configs:
        rules = by_rule(outcome)
        if any(rules.values()):
            out.append(f"| {name} | {_cell(_top(rules['miss']))} | {_cell(_top(rules['false positive']))} |")
    out += ["", "## Mô hình lớn và mô hình nhỏ trên cùng gói", "",
            "| So sánh | Chỉ bên trái đúng | Chỉ bên phải đúng | Cả hai sai | Nhóm bên trái thắng | Nhóm bên phải thắng |",
            "| --- | --- | --- | --- | --- | --- |"]
    for index, (big_name, big) in enumerate(configs):
        for small_name, small in configs[index + 1:]:
            pairs = compare(big, small)
            groups = lambda packages: _top(Counter(key(labels[p]) for p in packages), 3)
            out.append(f"| {big_name} vs {small_name} | {len(pairs['big_only'])} | {len(pairs['small_only'])} | "
                       f"{len(pairs['both_wrong'])} | {_cell(groups(pairs['big_only']))} | "
                       f"{_cell(groups(pairs['small_only']))} |")
    shared = set.intersection(*(set(outcome) for _, outcome in configs)) if configs else set()
    common = sorted(p for p in shared if all(not outcome[p]["ok"] for _, outcome in configs))
    out += ["", f"## Gói mọi cấu hình đều sai ({len(common)})", "",
            "| Gói | Nhãn đúng | Nhóm | Hành vi chính | " + " | ".join(name for name, _ in configs) + " |",
            "| --- | --- | --- | --- | " + " | ".join("---" for _ in configs) + " |"]
    for package in common:
        row = labels[package]
        cells = " | ".join(f"{outcome[package]['predicted']}/{_cell(outcome[package]['rule'])}" for _, outcome in configs)
        out.append(f"| `{package}` | {row['label']} | {key(row)} | "
                   f"{_cell((row.get('behavior_main') or '')[:60])} | {cells} |")
    out += ["", "## Danh sách ca sai từng cấu hình", "",
            "| Cấu hình | Loại | Gói | Nhãn đúng | Nhóm | Dự đoán | Luật | Số bước |",
            "| --- | --- | --- | --- | --- | --- | --- | --- |"]
    for name, outcome in configs:
        for package, item in sorted(outcome.items(), key=lambda pair: (pair[1]["kind"] or "", pair[0])):
            if item["kind"]:
                row = labels[package]
                out.append(f"| {name} | {item['kind']} | `{package}` | {row['label']} | {key(row)} | "
                           f"{item['predicted']}/{_cell(item['action'])} | {_cell(item['rule'])} | {_cell(item['steps'])} |")
    return "\n".join(out) + "\n"


def main() -> None:
    sys.stdout.reconfigure(errors="backslashreplace")
    parser = argparse.ArgumentParser(description="Group wrong decisions by behaviour and compare model sizes")
    parser.add_argument("runs", nargs="+", type=Path, help="reports/<run_id> of agent runs, largest model first")
    parser.add_argument("--baseline", action="append", default=[], help="source=dir, e.g. guarddog=reports/x/guarddog")
    parser.add_argument("--labels", type=Path, required=True)
    parser.add_argument("--split", choices=("train", "dev", "test"))
    parser.add_argument("--group", choices=("behavior", "technique"), default="behavior")
    parser.add_argument("--out", type=Path)
    args = parser.parse_args()
    key = category if args.group == "behavior" else (lambda row: row.get("technique") or "—")
    labels = {f"{row['name']}@{row['version']}": row for row in load_labels(args.labels)
              if not args.split or row["split"] == args.split}
    configs = [(_name(run), outcomes(load_results(run, []), labels, "agent")) for run in args.runs]
    for spec in args.baseline:
        source, _, directory = spec.partition("=")
        if source not in ("guarddog", "npm_audit", "socket") or not directory:
            sys.exit(f"bad --baseline {spec!r}")
        reader = "npm_audit" if source == "socket" else source  # same {ok, data.issues} shape
        configs.append((source, outcomes(load_results(Path(directory), []), labels, reader)))
    text = markdown(configs, labels, key)
    if args.out:
        args.out.write_text(text, encoding="utf-8")
    print(text)


if __name__ == "__main__":
    main()
