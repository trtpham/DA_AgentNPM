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


def _fake_fetch(calls):
    def fetch(name, version, root=None):
        import tempfile
        from pathlib import Path
        calls.append(f"{name}@{version}")
        folder = Path(tempfile.mkdtemp()) / "package"
        folder.mkdir()
        (folder / "package.json").write_text(json.dumps({"name": name, "version": version,
                                                         "scripts": {"install": "node x.js"}}), encoding="utf-8")
        return {"ok": True, "data": {"dir": str(folder), "files": ["package.json"]}, "error": None}
    return fetch


def test_fetch_real_caches_the_package_and_build_project_mixes_it_with_fixtures(tmp_path):
    from experiments.demo_project import fetch_real
    calls = []
    folder = fetch_real("npm:@scope/lib@1.2.3", tmp_path / "cache", _fake_fetch(calls))
    assert folder.name == "@scope__lib@1.2.3" and (folder / "package.json").is_file()
    fetch_real("npm:@scope/lib@1.2.3", tmp_path / "cache", _fake_fetch(calls))
    assert calls == ["@scope/lib@1.2.3"]  # second call reads the cache, no npm pack
    specs = build_project(tmp_path / "p", ("npm:@scope/lib@1.2.3", "env-exfil"), cache=tmp_path / "cache",
                          fetch=_fake_fetch(calls))
    assert specs == ["@scope/lib@1.2.3", "sim-build-flagz@1.4.3"]
    assert (tmp_path / "p" / "node_modules" / "@scope" / "lib" / "package.json").is_file()


def test_real_project_mixes_real_packages_with_team_fixtures_only():
    from experiments.demo_project import CORPUS, PROJECTS, VERSIONS
    for project in ("real", "real-update"):
        fixtures = [entry for entry in PROJECTS[project] if not entry.startswith("npm:")]
        folders = [VERSIONS / entry[4:] if entry.startswith("ver:") else CORPUS / entry for entry in fixtures]
        assert fixtures and all((folder / "package.json").is_file() for folder in folders)
        assert sum(entry.startswith("npm:") for entry in PROJECTS[project]) >= 10
    assert set(PROJECTS["real"]) ^ set(PROJECTS["real-update"]) == {"ver:date-fmt-1.0.0", "ver:date-fmt-1.1.0"}


def test_detail_lines_show_hooks_indicators_numbered_code_rules_and_tokens():
    from experiments.demo_project import detail_lines
    manifest = {"scripts": {"untrusted": True, "content": {"postinstall": "node setup.js", "test": "jest"}}}
    indicators = {"untrusted": True, "indicators": [{"type": "ip", "file": "setup.js", "line": 11, "snippet": "req()"}]}
    events = [{"type": "run_start", "model": "m", "max_steps": 15},
              {"type": "tool_call", "tool": "read_manifest", "args": {"package": "x"}},
              {"type": "tool_result", "tool": "read_manifest", "ok": True, "data_preview": json.dumps(manifest)},
              {"type": "tool_call", "tool": "extract_indicators", "args": {}},
              {"type": "tool_result", "tool": "extract_indicators", "ok": True, "data_preview": json.dumps(indicators)},
              {"type": "tool_call", "tool": "read_file", "args": {"file": "setup.js", "start": 10, "end": 11}},
              {"type": "tool_result", "tool": "read_file", "ok": True, "data_preview": "const t = 1;\nreq(t);"},
              {"type": "verdict", "verdict": {"label": "malicious", "confidence": 0.95, "description": "steals",
                                              "behaviors": [{"severity": "high", "technique": "network-request",
                                                             "evidence": {"file": "setup.js", "lines": "11"},
                                                             "analysis": "sends"}]}},
              {"type": "decision", "rule": "R6", "final_label": "malicious", "reasons": ["meets deny threshold"],
               "threshold": {"deny": 0.95, "approve": 0.95},
               "evidence_checks": [{"file": "setup.js", "lines": "11", "exists": True}], "inputs": {}},
              {"type": "run_end", "elapsed_s": 12.34, "steps": 2, "prompt_tokens": 100, "output_tokens": 20,
               "tokens_per_s": 25.0}]
    lines = [text for text, _ in detail_lines(events)]
    text = "\n".join(lines)
    assert "hook postinstall: node setup.js" in text and "jest" not in text
    assert "[ip]" in text and "setup.js:11" in text
    assert any(line.strip().startswith("10 │ const t = 1;") for line in lines)
    assert any(line.strip().startswith("11 │ req(t);") for line in lines)
    assert "bước  1: mô hình tự chọn gọi read_file" in text
    assert "R3 bằng chứng file:dòng có thật? 1/1" in text and "-> R6: meets deny threshold" in text
    assert "R7" not in text  # the ladder stops at the rule that fired
    assert "12.3 giây" in text and "100 token vào" in text


def test_summary_rows_pick_the_most_severe_behaviour_and_count_tokens():
    from experiments.demo_project import summary_rows
    result = {"decision": {"label": "malicious", "action": "deny", "rule": "R6"}, "elapsed_s": 40.2, "steps": 3,
              "verdict": {"behaviors": [{"severity": "low", "technique": "print-output", "evidence": {"file": "a", "lines": "1"}},
                                        {"severity": "high", "technique": "read-secret-file",
                                         "evidence": {"file": "a.js", "lines": "5"}}]}}
    row = summary_rows([("p@1.0.0", result, {"prompt_tokens": 5000, "output_tokens": 800})])[0]
    assert row == ["p@1.0.0", "malicious", "deny", "R6", "read-secret-file", "a.js:5", "40s", "3", "5.800"]


def test_gate_project_writes_policy_and_copies_report(tmp_path):
    from experiments.demo_project import gate_project
    project = tmp_path / "p"
    build_project(project, ("env-exfil", "cache-local"))
    results = [("sim-build-flagz@1.4.3", {"decision": {"action": "deny", "label": "malicious", "rule": "R6"}}, {}),
               ("sim-cache-warm@4.2.0", {"decision": {"action": "approve", "label": "benign", "rule": "R7"}}, {})]
    lines = "\n".join(text for text, _ in gate_project(project, results, tmp_path / "run"))
    allow = json.loads((project / "package.json").read_text(encoding="utf-8"))["allowScripts"]
    assert allow == {"sim-build-flagz@1.4.3": False, "sim-cache-warm@4.2.0": True}
    assert "npm rebuild sim-cache-warm --ignore-scripts=false" in lines
    assert (tmp_path / "run" / "npm-agent-report.md").is_file()
    assert "ignore-scripts=true" in (project / ".npmrc").read_text(encoding="utf-8")


def test_memory_recalls_same_content_and_diffs_a_new_version(tmp_path):
    from experiments.agent_memory import Memory, content_hash, diff_lines
    from experiments.demo_project import VERSIONS
    old, new = VERSIONS / "date-fmt-1.0.0", VERSIONS / "date-fmt-1.1.0"
    memory = Memory(tmp_path / "m.json")
    digest = content_hash(old)
    memory.remember("sim-date-fmt@1.0.0", digest, {"label": "benign", "action": "approve", "rule": "R7"},
                    "agent", "run-a", old, "builds a table")
    again = Memory(tmp_path / "m.json")  # persisted
    assert again.recall("sim-date-fmt@1.0.0", digest)["action"] == "approve"
    assert again.recall("sim-date-fmt@1.0.0", "other") is None  # same version, changed content: not reused
    assert again.recall("sim-date-fmt@1.1.0", content_hash(new)) is None
    package, entry = again.previous("sim-date-fmt@1.1.0")
    assert package == "sim-date-fmt@1.0.0" and entry["run_id"] == "run-a"
    text = "\n".join(diff_lines(again.copy_of(package), new, package, "sim-date-fmt@1.1.0"))
    assert "lib/telemetry.js" in text and "điều tra lại" in text


def test_review_pending_records_the_person_and_keeps_the_agent_decision(tmp_path):
    import io
    from experiments.agent_memory import Memory
    from experiments.demo_project import review_pending
    results = [("a@1.0.0", {"decision": {"action": "review", "label": "suspicious", "rule": "R8"}}, {}),
               ("b@1.0.0", {"decision": {"action": "review", "label": "suspicious", "rule": "R8"}}, {}),
               ("c@1.0.0", {"decision": {"action": "deny", "label": "malicious", "rule": "R6"}}, {})]
    flagged = ["a@1.0.0", "b@1.0.0", "c@1.0.0"]
    answers = iter(["x", "d", ""])
    memory = Memory(tmp_path / "m.json")
    package_dir = tmp_path / "pkg"
    package_dir.mkdir()
    (package_dir / "package.json").write_text("{}", encoding="utf-8")
    review_pending(results, flagged, memory, {"a@1.0.0": ("h", package_dir)}, "run", io.StringIO(),
                   ask=lambda prompt: next(answers))
    first = results[0][1]
    assert first["decision"]["rule"] == "HUMAN" and first["agent_decision"]["rule"] == "R8"
    assert results[1][1]["decision"]["rule"] == "R8" and flagged == ["b@1.0.0", "c@1.0.0"]
    assert memory.entries["a@1.0.0"]["by"] == "người duyệt"
