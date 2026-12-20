import json

import pytest

from agent.decide import decide
from agent.schema import Verdict
from tools.actions import apply_decision


@pytest.fixture
def project(tmp_path):
    (tmp_path / "package.json").write_text(json.dumps({"name": "app", "version": "1.0.0"}), encoding="utf-8")
    return tmp_path


def verdict(label, confidence=0.9):
    return Verdict.model_validate({
        "package": "dep@1.0.0", "label": label, "confidence": confidence,
        "description": "Synthetic fixture contains one inspected install behavior",
        "behaviors": [{"behavior": "Reads fixture", "technique": "read", "severity": "low",
                       "evidence": {"file": "setup.js", "lines": "1"},
                       "analysis": "Synthetic source is inspected.", "impact": "Only test data is read."}],
        "action": "deny" if label == "malicious" else "approve" if label == "benign" else "review",
        "remediation": ["Review fixture"] if label != "benign" else [],
    })


@pytest.mark.parametrize("label, exists, command", [
    ("malicious", True, ["npm", "deny-scripts", "dep@1.0.0"]),
    ("benign", True, ["npm", "approve-scripts", "dep@1.0.0"]),
    ("malicious", False, None),  # fake evidence is downgraded to review: no command
])
def test_dry_run_plans_command_from_rule_decision(project, label, exists, command):
    decision = decide(verdict(label), [{"file": "setup.js", "lines": "1", "exists": exists}],
                      auto_approve_allowed=True)
    result = apply_decision(str(project), "dep@1.0.0", decision)
    assert result["ok"] and result["data"]["dry_run"] is True
    assert result["data"]["command"] == command
    assert json.loads((project / "package.json").read_text(encoding="utf-8")) == {"name": "app", "version": "1.0.0"}


def test_real_run_and_bad_input_are_refused_without_exceptions(project, tmp_path):
    decision = {"label": "benign", "action": "approve", "rule": "R7", "reasons": []}
    assert apply_decision(str(project), "dep@1.0.0", decision, dry_run=False)["ok"] is False
    assert apply_decision(str(project), "dep; rm -rf /", decision)["error"] == "invalid package id"
    assert apply_decision(str(tmp_path / "missing"), "dep@1.0.0", decision)["ok"] is False
    assert apply_decision(str(project), "dep@1.0.0", {"action": "run"})["ok"] is False


def test_write_policy_records_deny_approve_and_leaves_review_blocked(tmp_path):
    from tools.actions import write_policy
    (tmp_path / "package.json").write_text(json.dumps({"name": "app", "allowScripts": {"old@1.0.0": False}}),
                                           encoding="utf-8")
    (tmp_path / ".npmrc").write_text("registry=https://registry.npmjs.org/\nignore-scripts=false\n", encoding="utf-8")
    results = [{"package": "evil@1.0.0", "decision": {"action": "deny", "label": "malicious", "rule": "R6",
                                                      "reasons": ["steals"]}},
               {"package": "@scope/good@2.0.0", "decision": {"action": "approve", "label": "benign", "rule": "R7"}},
               {"package": "old@1.0.0", "decision": {"action": "approve", "label": "benign", "rule": "R7"}},
               {"package": "maybe@3.0.0", "decision": {"action": "review", "label": "suspicious", "rule": "R8"}}]
    outcome = write_policy(str(tmp_path), results)
    assert outcome["ok"], outcome
    allow = json.loads((tmp_path / "package.json").read_text(encoding="utf-8"))["allowScripts"]
    assert allow == {"old@1.0.0": False, "evil": False, "@scope/good@2.0.0": True}  # a deny never flips
    # npm 12 deny-scripts writes name-only entries: every version of the denied package stays blocked
    assert "maybe@3.0.0" not in allow and outcome["data"]["pending"] == ["old@1.0.0", "maybe@3.0.0"]
    assert (tmp_path / ".npmrc").read_text(encoding="utf-8").splitlines() == [
        "registry=https://registry.npmjs.org/", "ignore-scripts=true"]
    assert outcome["data"]["rebuild_command"] == ["npm", "rebuild", "@scope/good", "--ignore-scripts=false"]
    assert "evil@1.0.0" in (tmp_path / "npm-agent-report.md").read_text(encoding="utf-8")
    # W10: Windows PowerShell 5.1 Get-Content reads a BOM-less file as ANSI; the JSON stays BOM-free.
    assert (tmp_path / "npm-agent-report.md").read_bytes().startswith(b"\xef\xbb\xbf")
    report = (tmp_path / "npm-agent-report.json").read_bytes()
    assert not report.startswith(b"\xef\xbb\xbf") and json.loads(report.decode("utf-8"))


def test_write_policy_without_auto_approve_and_bad_input(tmp_path):
    from tools.actions import write_policy
    (tmp_path / "package.json").write_text("{}", encoding="utf-8")
    outcome = write_policy(str(tmp_path), [{"package": "good@1.0.0", "decision": {"action": "approve"}}],
                           auto_approve=False)
    assert outcome["data"]["approved"] == [] and outcome["data"]["rebuild_command"] is None
    row = outcome["data"]["packages"][0]
    assert row["action"] == "review" and row["rule"].endswith("+confirm") and "chờ người xác nhận" in row["summary_vi"]
    assert json.loads((tmp_path / "package.json").read_text(encoding="utf-8"))["allowScripts"] == {}
    assert write_policy(str(tmp_path), [{"package": "../x", "decision": {"action": "deny"}}])["ok"] is False
    assert write_policy(str(tmp_path / "missing"), [])["ok"] is False


def test_write_policy_human_approval_is_written_even_without_auto_approve(tmp_path):
    from tools.actions import write_policy
    (tmp_path / "package.json").write_text(json.dumps({"allowScripts": {"native@1.0.0": False}}), encoding="utf-8")
    outcome = write_policy(str(tmp_path), [{"package": "native@1.0.0", "decision": {"action": "approve", "rule": "HUMAN"}}],
                           auto_approve=False)
    assert json.loads((tmp_path / "package.json").read_text(encoding="utf-8"))["allowScripts"] == {"native@1.0.0": True}
    assert outcome["data"]["rebuild_command"] == ["npm", "rebuild", "native", "--ignore-scripts=false"]


def test_write_policy_name_deny_removes_pinned_approval_and_blocks_later_approvals(tmp_path):
    from tools.actions import write_policy
    (tmp_path / "package.json").write_text(json.dumps({"allowScripts": {"lib@1.0.0": True}}), encoding="utf-8")
    write_policy(str(tmp_path), [{"package": "lib@1.1.0", "decision": {"action": "deny", "rule": "R6"}}])
    outcome = write_policy(str(tmp_path), [{"package": "lib@1.0.0", "decision": {"action": "approve", "rule": "R7"}}])
    allow = json.loads((tmp_path / "package.json").read_text(encoding="utf-8"))["allowScripts"]
    assert allow == {"lib": False} and outcome["data"]["pending"] == ["lib@1.0.0"]


def test_gate_notes_summary_and_typosquat_warning_do_not_change_decisions(tmp_path):
    from experiments.gate_notes import name_warning, summary_vi
    from tools.actions import write_policy
    result = {"decision": {"action": "deny", "rule": "R6"},
              "verdict": {"behaviors": [{"technique": "read-secret-file", "evidence": {"file": "a.js", "lines": "5"}}]}}
    assert summary_vi(result) == "Chặn (luật R6): đọc file bí mật (token, khóa) (a.js:5)."
    popular = ("express", "lodash", "@types/node")
    assert "express" in name_warning("expresss@1.0.0", popular) and "lodash" in name_warning("lodahs@4.0.0", popular)
    assert name_warning("express@4.21.2", popular) is None and name_warning("totally-new@1.0.0", popular) is None
    (tmp_path / "package.json").write_text("{}", encoding="utf-8")
    outcome = write_policy(str(tmp_path), [{"package": "expresss@1.0.0", "decision": {"action": "review", "rule": "R8"},
                                            "summary_vi": "Chờ người xem", "name_warning": "gần giống express"}])
    assert outcome["data"]["pending"] == ["expresss@1.0.0"] and "gần giống express" in (
        tmp_path / "npm-agent-report.md").read_text(encoding="utf-8")
