import subprocess
import types

from experiments import cli
from experiments.npm_guard import needs_confirmation


def test_doctor_checks_report_missing_parts():
    def run(argv, timeout=30):
        if argv[:2] == ["docker", "info"]:
            return types.SimpleNamespace(returncode=0, stdout="29.1.3\n")
        if argv[:3] == ["docker", "image", "inspect"]:
            return types.SimpleNamespace(returncode=0 if argv[3] == "agent-npm-runner:local" else 1, stdout="")
        return types.SimpleNamespace(returncode=0, stdout="11.6.2\n")
    rows = {name: ok for name, ok, _ in cli.checks(run=run, models=lambda: ["qwen3.5:9b"])}
    assert rows["Docker đang chạy"] and rows["image agent-npm-runner:local"]
    assert not rows["image agent-npm-guarddog:2.6.0"] and rows["mô hình qwen3.5:9b"]
    rows = {name: ok for name, ok, _ in cli.checks(run=lambda argv, timeout=30: None, models=lambda: None)}
    assert not rows["Docker đang chạy"] and not rows["Ollama cục bộ"]


def test_scan_and_guard_never_auto_approve_unless_asked(monkeypatch):
    seen = []
    monkeypatch.setattr(cli, "_forward", lambda module, argv: seen.append((module, argv)) or 0)
    cli.main(["scan", "D:/app", "--ci"])
    cli.main(["scan", "D:/app", "--auto-approve"])
    cli.main(["guard", "bcrypt@5.1.1", "--review"])
    module, argv = seen[0]
    assert module == "experiments.scan_project" and argv[2:7] == ["--scan", "--gate", "--known-malware", "--strict-r7", "--ci"]
    assert "--no-auto-approve" in argv and argv[argv.index("--reports") + 1] == str(cli.REPORTS)
    assert "--no-auto-approve" not in seen[1][1] and "--auto-approve" not in seen[1][1]
    assert seen[2][1][:5] == ["install", "bcrypt@5.1.1", "--review", "--no-auto-approve", "--strict"]
    assert str(cli.REPORTS / "_memory" / "decisions.json") in seen[2][1]
    assert cli.main([]) == 2


def test_setup_asks_before_running_anything(monkeypatch):
    calls = []
    monkeypatch.setattr(subprocess, "run", lambda *a, **k: calls.append(a) or types.SimpleNamespace(returncode=0))
    assert cli.setup([], ask=lambda prompt: "n") == 1 and calls == []


def test_needs_confirmation_keeps_no_hook_and_human_approvals():
    agent = {"decision": {"action": "approve", "rule": "R7", "label": "benign"}}
    changed = needs_confirmation(agent)
    assert changed["decision"]["action"] == "review" and changed["agent_decision"]["rule"] == "R7"
    for rule in ("HUMAN", "TIER0_NO_HOOK"):
        same = {"decision": {"action": "approve", "rule": rule}}
        assert needs_confirmation(same) is same
