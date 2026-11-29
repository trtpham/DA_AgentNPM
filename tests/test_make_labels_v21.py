import pytest

from data.scripts.make_labels_v21 import apply


def row(row_id, label="benign", technique="triage-b", split="test"):
    return {"id": row_id, "label": label, "technique": technique, "split": split}


def decision(value, note=""):
    return {"ai_decision": value, "ai_note": note}


def test_apply_keeps_relabels_and_drops_only_reviewed_rows():
    rows = [row("keep"), row("bad"), row("worse"), row("drop"),
            row("train", split="train"), row("groupa", technique="triage-a"), row("mal", label="malicious")]
    decisions = {"keep": decision("verified"), "bad": decision("revise", "đề xuất suspicious"),
                 "worse": decision("revise", "đề xuất malicious"), "drop": decision("exclude")}
    out, stats = apply(rows, decisions)
    by_id = {r["id"]: r for r in out}
    assert "drop" not in by_id and {"train", "groupa", "mal", "keep"} <= set(by_id)
    assert by_id["bad"]["label"] == "suspicious" and by_id["worse"]["label"] == "malicious"
    assert stats == {"kept": 1, "relabeled": {"bad": "suspicious", "worse": "malicious"}, "dropped": 1}


def test_apply_refuses_missing_or_unknown_decisions():
    with pytest.raises(ValueError):
        apply([row("x")], {})
    with pytest.raises(ValueError):
        apply([row("x")], {"x": decision("maybe")})
