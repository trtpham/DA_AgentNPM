"""npm audit baseline (Gate B0 2026-11-29): the advisories `npm audit` would report, per package version.

`npm audit` sends the lockfile's `name -> [versions]` to the registry's bulk advisory endpoint and
reports what comes back. This script calls the same endpoint directly, so nothing is installed, no
tarball is downloaded and no package script runs. Only names and versions leave the machine.

A package counts as flagged (malicious) when the registry returns at least one advisory whose
range covers that version. Malware advisories ("Malicious code in ...") come from the GitHub
Advisory Database, so a known sample is often flagged and a new one is not: that is the point of
comparing it with the agent.

    py -3.14 -m experiments.baseline_npm_audit test-v21-npm-audit --labels data/labels-v2.1.csv --split test
"""

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

from experiments.dataset import load_labels
from experiments.run_batch import RUN_ID, result_name
from tools.intel import NAME, VERSION, _https_json

URL = "https://registry.npmjs.org/-/npm/v1/security/advisories/bulk"
CHUNK = 100


def query(packages: dict[str, list[str]], fetch=_https_json) -> dict:
    """One bulk request: {name: [versions]} -> {name: [advisory, ...]} (advisories cover any listed version)."""
    reply = fetch(URL, packages)
    if not isinstance(reply, dict):
        raise ValueError("unexpected advisory reply")
    return reply


def _covers(advisory: dict, version: str) -> bool:
    """The bulk reply has no per-version split; check the range with a small semver matcher."""
    ranges = str(advisory.get("vulnerable_versions") or "").strip()
    if ranges in ("", "*", ">=0.0.0", ">= 0.0.0"):
        return True
    return any(_in_range(version, part.split()) for part in ranges.split("||"))


def _key(version: str) -> tuple:
    core, _, pre = version.partition("+")[0].partition("-")
    parts = [int(piece) if piece.isdigit() else 0 for piece in core.split(".")[:3]]
    return tuple(parts + [0] * (3 - len(parts))) + ((1,) if not pre else (0,))


def _in_range(version: str, comparators: list[str]) -> bool:
    current = _key(version)
    tokens, index = [], 0
    while index < len(comparators):  # ">= 1.0.0" arrives as two tokens
        token = comparators[index]
        if token in ("<", "<=", ">", ">=", "=") and index + 1 < len(comparators):
            token += comparators[index + 1]
            index += 1
        tokens.append(token)
        index += 1
    for token in tokens:
        for op in ("<=", ">=", "<", ">", "="):
            if token.startswith(op):
                bound = _key(token[len(op):].lstrip("v"))
                ok = {"<=": current <= bound, ">=": current >= bound, "<": current < bound,
                      ">": current > bound, "=": current == bound}[op]
                break
        else:
            ok = current == _key(token.lstrip("v"))
        if not ok:
            return False
    return True


def _is_malware(title: str) -> bool:
    text = title.lower()
    return text.startswith("malicious code in") or text.startswith("malware in") or "malicious package" in text


def results_for(rows: list[dict], fetch=_https_json, malware_only: bool = False) -> list[dict]:
    """One result per row, shaped like GuardDog's ({ok, data: {issues, ...}}) so metrics.score reads it.

    `issues` counts every advisory (what `npm audit` reports); with malware_only it counts only
    malware advisories, the fairer comparison for a malware detector."""
    wanted: dict[str, list[str]] = {}
    for row in rows:
        if NAME.fullmatch(row["name"]) and VERSION.fullmatch(row["version"]):
            wanted.setdefault(row["name"], []).append(row["version"])
    replies: dict[str, list] = {}
    errors: dict[str, str] = {}
    names = sorted(wanted)
    for start in range(0, len(names), CHUNK):
        chunk = {name: wanted[name] for name in names[start:start + CHUNK]}
        try:
            replies.update(query(chunk, fetch))
        except (OSError, ValueError, TypeError) as error:
            errors.update({name: str(error)[:200] for name in chunk})
    out = []
    for row in rows:
        package = f"{row['name']}@{row['version']}"
        if row["name"] in errors or row["name"] not in wanted:
            out.append({"package": package, "ok": False, "data": None,
                        "error": errors.get(row["name"], "invalid package name or version")})
            continue
        hits = [{"id": advisory.get("id"), "title": str(advisory.get("title", ""))[:200],
                 "severity": advisory.get("severity"), "url": advisory.get("url"),
                 "vulnerable_versions": advisory.get("vulnerable_versions")}
                for advisory in replies.get(row["name"]) or [] if _covers(advisory, row["version"])]
        malware = sum(_is_malware(hit["title"]) for hit in hits)
        out.append({"package": package, "ok": True, "error": None,
                    "data": {"issues": malware if malware_only else len(hits), "all_advisories": len(hits),
                             "malware": malware, "advisories": hits}})
    return out


def main() -> None:
    parser = argparse.ArgumentParser(description="npm audit baseline via the registry bulk advisory endpoint")
    parser.add_argument("run_id")
    parser.add_argument("--labels", type=Path, required=True)
    parser.add_argument("--split", choices=("train", "dev", "test"))
    parser.add_argument("--reports", type=Path, default=Path("reports"))
    parser.add_argument("--malware-only", action="store_true", help="count only malware advisories as a detection")
    args = parser.parse_args()
    if not RUN_ID.fullmatch(args.run_id):
        sys.exit("invalid run id")
    rows = [row for row in load_labels(args.labels) if not args.split or row["split"] == args.split]
    out = args.reports / args.run_id / "npm-audit"
    out.mkdir(parents=True, exist_ok=True)
    started = datetime.now(timezone.utc).isoformat()
    results = results_for(rows, malware_only=args.malware_only)
    for result in results:
        (out / result_name(result["package"])).write_text(json.dumps(result, ensure_ascii=False, indent=2),
                                                         encoding="utf-8")
    meta = {"tool": "npm-audit-bulk", "endpoint": URL, "labels": str(args.labels), "split": args.split, "malware_only": args.malware_only,
            "started_at": started, "finished_at": datetime.now(timezone.utc).isoformat(),
            "packages": len(results), "flagged": sum(bool((r["data"] or {}).get("issues")) for r in results),
            "errors": sum(not r["ok"] for r in results)}
    (out / "npm_audit_meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(meta, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
