"""labels-v2.1: labels-v2 after reviewing the benign group-B rows of dev and test (Gate B0 2026-11-29).

Rounds 28-34 reviewed the 254 rows with label benign, technique triage-b, split dev/test.
`verified` keeps the row; `revise` relabels it (malicious when the note proposes malicious,
otherwise suspicious); `exclude` drops it. Train rows and every other row are unchanged.

    py -3.14 -m data.scripts.make_labels_v21
"""

import argparse
import csv
import hashlib
import json
from pathlib import Path

from experiments.dataset import V2_FIELDS, load_labels

ROUNDS = range(28, 35)


def load_decisions(review_dir: Path, rounds=ROUNDS) -> dict[str, dict]:
    decisions: dict[str, dict] = {}
    for number in rounds:
        with (review_dir / f"round-{number}.csv").open(encoding="utf-8", newline="") as handle:
            for row in csv.DictReader(handle):
                decisions[row["id"]] = row
    return decisions


def target(rows: list[dict]) -> list[dict]:
    return [row for row in rows if row["label"] == "benign" and row["technique"] == "triage-b"
            and row["split"] in ("dev", "test")]


def apply(rows: list[dict], decisions: dict[str, dict]) -> tuple[list[dict], dict]:
    wanted = {row["id"] for row in target(rows)}
    missing = sorted(wanted - set(decisions))
    if missing:
        raise ValueError(f"{len(missing)} reviewed rows have no decision, e.g. {missing[:3]}")
    out, stats = [], {"kept": 0, "relabeled": {}, "dropped": 0}
    for row in rows:
        if row["id"] not in wanted:
            out.append(row)
            continue
        decision = decisions[row["id"]]["ai_decision"]
        if decision == "verified":
            stats["kept"] += 1
            out.append(row)
        elif decision == "revise":
            label = "malicious" if "malicious" in decisions[row["id"]]["ai_note"].lower() else "suspicious"
            stats["relabeled"][row["id"]] = label
            out.append({**row, "label": label, "technique": "review-v21"})
        elif decision == "exclude":
            stats["dropped"] += 1
        else:
            raise ValueError(f"{row['id']}: unknown decision {decision!r}")
    return out, stats


def main() -> None:
    parser = argparse.ArgumentParser(description="Build labels-v2.1 from the group-B review")
    parser.add_argument("--labels", type=Path, default=Path("data/labels-v2.csv"))
    parser.add_argument("--reviews", type=Path, default=Path("data/review_rounds/ai-review"))
    parser.add_argument("--output", type=Path, default=Path("data/labels-v2.1.csv"))
    args = parser.parse_args()
    rows, stats = apply(load_labels(args.labels), load_decisions(args.reviews))
    with args.output.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=V2_FIELDS)
        writer.writeheader()
        writer.writerows(rows)
    stats["rows"] = len(rows)
    stats["sha256"] = hashlib.sha256(args.output.read_bytes()).hexdigest()
    print(json.dumps(stats, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
