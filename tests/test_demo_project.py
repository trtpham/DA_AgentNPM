import json

from experiments.demo_project import build_project, step_lines, verdict_lines
from experiments.scan_project import collect_packages_from_project, prefilter_packages


def test_build_project_hides_one_hooked_stealer_among_tiers(tmp_path):
    specs = build_project(tmp_path)
    assert len(specs) == 4 and "sim-build-flagz@1.4.3" in specs
    lock = json.loads((tmp_path / "package-lock.json").read_text(encoding="utf-8"))
    assert lock["lockfileVersion"] == 3
    tiers = prefilter_packages(collect_packages_from_project(tmp_path), cache_dir=None, check_osv=False)
    agent = {f"{entry['name']}@{entry['version']}" for entry in tiers["needs_agent"]}
    assert tiers["counts"]["tier0_no_hook"] == 1 and len(agent) == 3
    assert "sim-build-flagz@1.4.3" in agent


def test_step_lines_number_calls_and_hide_package_argument():
    events = [{"type": "run_start"},
              {"type": "tool_call", "tool": "read_manifest", "args": {"package": "x"}},
              {"type": "tool_result", "tool": "read_manifest", "ok": True, "summary": "OK"},
              {"type": "tool_call", "tool": "read_file", "args": {"package": "x", "file": "a.js"}},
              {"type": "tool_result", "tool": "read_file", "ok": True, "summary": "12 lines"},
              {"type": "tool_call", "tool": "read_manifest", "args": {"package": "x"}},
              {"type": "tool_result", "tool": "read_manifest", "ok": False, "error": "bad"}]
    lines = step_lines(events)[2:]
    assert step_lines(events)[0].strip() == "chuẩn bị: read_manifest()"
    assert lines[0].strip().startswith("bước  1: read_file") and "package" not in lines[0]
    assert "ok: 12 lines" in lines[1] and lines[2].strip() == "bước  2: read_manifest()"
    assert "lỗi: bad" in lines[3]


def test_verdict_lines_show_rule_behaviour_location_and_dry_run_command():
    result = {"decision": {"label": "malicious", "action": "deny", "rule": "R6"},
              "verdict": {"label": "malicious", "confidence": 0.95, "description": "gửi biến môi trường ra ngoài",
                          "behaviors": [{"severity": "high", "behavior": "POST secret env",
                                         "evidence": {"file": "configure.js", "lines": "3-9"}}]},
              "planned_command": ["npm", "deny-scripts", "sim-build-flagz@1.4.3"]}
    text = "\n".join(verdict_lines(result))
    assert "luật R6" in text and "configure.js:3-9" in text and "dry-run" in text


def test_step_lines_marks_program_evidence_checks_apart_from_model_steps():
    events = [{"type": "tool_call", "tool": "read_file", "args": {"file": "a.js"}},
              {"type": "tool_result", "tool": "read_file", "ok": True, "summary": "OK"},
              {"type": "tool_call", "tool": "read_file", "args": {"file": "a.js", "start": 4, "end": 4}},
              {"type": "tool_result", "tool": "read_file", "ok": True, "summary": "Evidence check"}]
    lines = step_lines(events)
    assert len(lines) == 3 and "bước  1" in lines[0] and "a.js:4" in lines[2] and "bước  2" not in "".join(lines)


def test_hard_project_sends_four_hooked_packages_to_agent(tmp_path):
    from experiments.demo_project import PROJECTS
    specs = build_project(tmp_path, PROJECTS["hard"])
    tiers = prefilter_packages(collect_packages_from_project(tmp_path), cache_dir=None, check_osv=False)
    assert len(specs) == 5 and tiers["counts"]["tier0_no_hook"] == 1 and len(tiers["needs_agent"]) == 4


def test_step_lines_show_rejected_verdicts_hints_and_dedupe_evidence():
    events = [{"type": "verdict", "verdict": {"label": "malicious", "confidence": 0.9}},
              {"type": "error", "kind": "invalid_verdict", "message": "unread evidence file: x.js"},
              {"type": "error", "kind": "normalized_output", "message": "ignored"},
              {"type": "hint", "text": "Not yet seen: x.js:5"},
              {"type": "tool_call", "tool": "read_file", "args": {"file": "x.js", "start": 5, "end": 5}},
              {"type": "tool_result", "tool": "read_file", "ok": True, "summary": "Evidence check"},
              {"type": "tool_call", "tool": "read_file", "args": {"file": "x.js", "start": 5, "end": 5}},
              {"type": "tool_result", "tool": "read_file", "ok": True, "summary": "Evidence check"}]
    lines = [line.strip() for line in step_lines(events)]
    assert lines == ["mô hình nộp kết luận: malicious 0.9", "chương trình bác kết luận: unread evidence file: x.js",
                     "gợi ý cho mô hình: Not yet seen: x.js:5", "kiểm bằng chứng: x.js:5 có thật trong gói"]
