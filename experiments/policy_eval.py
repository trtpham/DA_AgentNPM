"""Product-direction policies, re-decided offline on the DEV split only (Gate B0 2026-12-06). No model runs.

    py -3.14 -m experiments.policy_eval reports/dev-v1-a-llm-x --labels data/labels-v1.csv --split dev \\
        --npm-audit reports/dev-v1-npm-audit-mal/npm-audit --socket reports/dev-v1-socket/socket

Policies, written down before computing (selection: no non-benign package approved first, then the
most benign packages approved automatically):
- BASE  : the recorded verdict re-decided by agent.decide at the locked 0.95 thresholds.
- COMBO : npm audit or Socket already flag the version as malware -> deny; otherwise BASE. Socket was
          queried after the samples became public, so COMBO is an upper bound.
- R7S   : BASE, but an R7 approval stands only when the install path has no indicator of type
          home_secret, sensitive_path, environment, ip, eval, decode or base64; otherwise review.
- COMBO+R7S.
- BUILD (triage only, no decision change): a package left for review whose install hooks only call a
  known native-build helper and whose install path has no sensitive indicator is marked low priority.
  It must never mark a non-benign package low priority.
"""

import argparse
import json
import re
from pathlib import Path

from agent.decide import decide
from agent.schema import Verdict
from experiments.dataset import load_labels
from experiments.encoding import read_events
from experiments.threshold_sweep import recorded

THRESHOLD = 0.95
SENSITIVE = frozenset({"home_secret", "sensitive_path", "environment", "ip", "eval", "decode", "base64"})
BUILD_HOOK = re.compile(r"^\s*(?:node-gyp(?:-build)?(?:\s+rebuild)?(?:\s+--release)?|prebuild-install(?:\s+-r\s+\w+)?"
                        r"|node-pre-gyp\s+install(?:\s+--fallback-to-build)?|cmake-js\s+compile)"
                        r"(?:\s*\|\|\s*(?:node-gyp(?:-build)?(?:\s+rebuild)?(?:\s+--release)?|node-gyp-build))?\s*$")


def install_facts(trace: Path) -> tuple[set[str], dict]:
    """Indicator types on the install path and the install hooks, as recorded in the trace."""
    types, hooks = set(), {}
    for event in read_events(trace):
        if event.get("type") != "tool_result" or not event.get("ok"):
            continue
        try:
            data = json.loads(event.get("data_preview") or "")
        except ValueError:
            continue
        if event.get("tool") == "extract_indicators" and not types:
            types = {item.get("type") for item in data.get("indicators") or []}
        if event.get("tool") == "read_manifest" and not hooks:
            scripts = (data.get("scripts") or {}).get("content") or {}
            hooks = {name: command for name, command in scripts.items() if name in ("preinstall", "install", "postinstall")}
    return types, hooks


def product_policy(decision: dict, types, hooks: dict) -> tuple[dict, str]:
    """R7S and BUILD for the `npm-agent` commands: (decision, priority). Rules R1-R8 are not touched."""
    types = set(types or ())
    if decision.get("action") == "approve" and decision.get("rule") == "R7" and types & SENSITIVE:
        decision = {**decision, "action": "review", "rule": "R7S",
                    "reasons": ["Agent says benign, but the install path has sensitive indicators: "
                                + ", ".join(sorted(types & SENSITIVE))]}
    priority = "thấp" if decision.get("action") == "review" and build_only(hooks or {}, types) else ""
    return decision, priority


def flagged_by(directory: Path | None) -> set[str]:
    """Packages a baseline result folder reports with at least one issue ({ok, data.issues})."""
    if directory is None or not directory.is_dir():
        return set()
    names = set()
    for path in directory.glob("*.json"):
        result = json.loads(path.read_text(encoding="utf-8"))
        if result.get("ok") and ((result.get("data") or {}).get("issues") or 0) > 0 and result.get("package"):
            names.add(result["package"])
    return names


def build_only(hooks: dict, types: set[str]) -> bool:
    return bool(hooks) and all(BUILD_HOOK.match(command or "") for command in hooks.values()) and not (types & SENSITIVE)


def decide_case(verdict: dict | None, checks, inputs, fallback, types: set[str], known_bad: bool,
                strict_r7: bool, combo: bool) -> tuple[str, str, str]:
    if combo and known_bad:
        return "malicious", "deny", "KNOWN_MALWARE"
    if verdict is None:
        return fallback or "suspicious", "review", "R2"
    decision = decide(Verdict.model_validate(verdict), checks, deny_threshold=THRESHOLD,
                      approve_threshold=THRESHOLD, **inputs)
    if strict_r7 and decision["action"] == "approve" and decision["rule"] == "R7" and types & SENSITIVE:
        return "benign", "review", "R7S"
    return decision["label"], decision["action"], decision["rule"]


def evaluate(run_dir: Path, truth: dict[str, str], known_bad: set[str]) -> dict:
    cases = []
    for path in sorted(run_dir.glob("*.json")):
        if path.name == "run_meta.json":
            continue
        result = json.loads(path.read_text(encoding="utf-8"))
        package = result.get("package")
        if package not in truth:
            continue
        trace = run_dir / str(result.get("trace") or "")
        found = recorded(trace) if result.get("trace") and trace.is_file() else None
        types, hooks = install_facts(trace) if trace.is_file() else (set(), {})
        if found is None:
            cases.append((package, None, None, None, (result.get("decision") or {}).get("label"), types, hooks))
        else:
            cases.append((package, *found, None, types, hooks))
    out = {"packages": len(cases)}
    for name, strict, combo in (("BASE", False, False), ("COMBO", False, True), ("R7S", True, False),
                                ("COMBO+R7S", True, True)):
        tp = fp = tn = fn = review = approved_benign = approved_bad = low_benign = low_bad = 0
        for package, verdict, checks, inputs, fallback, types, hooks in cases:
            label, action, _ = decide_case(verdict, checks, inputs, fallback, types, package in known_bad, strict, combo)
            positive, flagged = truth[package] != "benign", label in ("malicious", "suspicious")
            tp += positive and flagged
            fn += positive and not flagged
            fp += not positive and flagged
            tn += not positive and not flagged
            review += action == "review"
            approved_benign += action == "approve" and not positive
            approved_bad += action == "approve" and positive
            if action == "review" and build_only(hooks, types):
                low_benign += not positive
                low_bad += positive
        precision = tp / (tp + fp) if tp + fp else None
        recall = tp / (tp + fn) if tp + fn else None
        out[name] = {"precision": precision, "recall": recall,
                     "f1": 2 * precision * recall / (precision + recall) if precision and recall else None,
                     "fpr": fp / (fp + tn) if fp + tn else None, "review_rate": review / len(cases) if cases else None,
                     "benign_approved": approved_benign, "non_benign_approved": approved_bad,
                     "build_low_priority_benign": low_benign, "build_low_priority_non_benign": low_bad}
    return out


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("run_dir", type=Path)
    parser.add_argument("--labels", type=Path, required=True)
    parser.add_argument("--split", choices=("dev",), default="dev", help="dev only: these policies are not tuned on test")
    parser.add_argument("--npm-audit", type=Path)
    parser.add_argument("--socket", type=Path)
    args = parser.parse_args()
    truth = {f"{row['name']}@{row['version']}": row["label"] for row in load_labels(args.labels)
             if row["split"] == args.split}
    known_bad = flagged_by(args.npm_audit) | flagged_by(args.socket)
    print(json.dumps(evaluate(args.run_dir, truth, known_bad), indent=2))


if __name__ == "__main__":
    main()
