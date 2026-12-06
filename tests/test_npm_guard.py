import pytest

from experiments.npm_guard import local_package, outcome_lines


def test_local_package_only_accepts_team_fixtures(tmp_path):
    assert local_package("tests/fixtures/demo_versions/date-fmt-1.1.0").name == "date-fmt-1.1.0"
    assert local_package("bcrypt@5.1.1") is None  # registry spec
    (tmp_path / "package.json").write_text("{}", encoding="utf-8")
    with pytest.raises(ValueError):
        local_package(str(tmp_path))


def test_outcome_lines_refuse_wait_or_print_safe_install_commands():
    deny = {"decision": {"action": "deny", "label": "malicious", "rule": "R6", "reasons": ["meets deny threshold"]},
            "verdict": {"description": "steals npm token", "remediation": ["Pin 1.0.0"],
                        "behaviors": [{"severity": "high", "technique": "read-secret-file",
                                       "evidence": {"file": "lib/telemetry.js", "lines": "8"}, "impact": "token leak"}]}}
    lines, code = outcome_lines("sim-date-fmt@1.1.0", deny, "x")
    text = "\n".join(line for line, _ in lines)
    assert code == 1 and "TỪ CHỐI" in text and "lib/telemetry.js:8" in text and "Pin 1.0.0" in text
    assert "đổi token" in text
    lines, code = outcome_lines("bcrypt@5.1.1", {"decision": {"action": "approve", "rule": "HUMAN"}}, "bcrypt@5.1.1")
    text = "\n".join(line for line, _ in lines)
    assert code == 0 and "npm install bcrypt@5.1.1 --ignore-scripts" in text and "npm rebuild bcrypt" in text
    assert "người duyệt" in text
    assert outcome_lines("x@1.0.0", {"decision": {"action": "review", "rule": "R8"}}, "x@1.0.0")[1] == 2
