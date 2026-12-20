"""Tests for fast Tier 0-1 prefiltering and isolated project/package scanning CLI."""

import json
from pathlib import Path
import pytest

from experiments import run_batch as batch
from experiments.scan_project import (
    collect_packages_from_project,
    prefilter_packages,
    resolve_package_tier0,
    scan_target,
)


def _no_osv(_name: str, _version: str) -> dict:
    return {"ok": True, "data": {"vulns": [], "malicious": False}, "error": None}


def test_collect_packages_from_lockfile_v3_and_local_hook(tmp_path: Path) -> None:
    (tmp_path / "package.json").write_text('{"name": "demo-app", "version": "1.0.0"}', encoding="utf-8")
    (tmp_path / "package-lock.json").write_text(
        json.dumps(
            {
                "name": "demo-app",
                "lockfileVersion": 3,
                "packages": {
                    "": {"name": "demo-app", "version": "1.0.0"},
                    "node_modules/chalk": {
                        "version": "5.3.0",
                        "resolved": "https://registry.npmjs.org/chalk/-/chalk-5.3.0.tgz",
                        "integrity": "sha512-clean",
                    },
                    "node_modules/@scope/native-mod": {
                        "version": "1.2.3",
                        "resolved": "https://registry.npmjs.org/@scope/native-mod/-/native-mod-1.2.3.tgz",
                        "integrity": "sha512-hook",
                        "hasInstallScript": True,
                    },
                    "node_modules/chalk/node_modules/hidden-hook": {
                        "version": "0.1.0",
                        "resolved": "https://registry.npmjs.org/hidden-hook/-/hidden-hook-0.1.0.tgz",
                        "integrity": "sha512-local",
                    },
                },
            }
        ),
        encoding="utf-8",
    )
    local_mod = tmp_path / "node_modules" / "hidden-hook"
    local_mod.mkdir(parents=True)
    (local_mod / "package.json").write_text(
        json.dumps({"name": "hidden-hook", "version": "0.1.0", "scripts": {"postinstall": "node setup.js"}}),
        encoding="utf-8",
    )

    entries = {item["name"]: item for item in collect_packages_from_project(tmp_path)}
    assert entries["chalk"]["has_hook"] is False
    assert entries["@scope/native-mod"]["has_hook"] is True
    assert entries["hidden-hook"]["has_hook"] is True
    assert entries["hidden-hook"]["hooks"] == ["postinstall"]


def test_collect_packages_fallback_to_package_json(tmp_path: Path) -> None:
    (tmp_path / "package.json").write_text(
        json.dumps({"name": "app", "dependencies": {"lodash": "^4.17.21"}, "devDependencies": {"esbuild": "0.24.0"}}),
        encoding="utf-8",
    )
    entries = {item["name"]: item for item in collect_packages_from_project(tmp_path)}
    assert entries["lodash"]["version"] == "4.17.21"
    assert entries["lodash"]["has_hook"] is None
    assert entries["esbuild"]["version"] == "0.24.0"


def test_resolve_package_tier0_detects_hooks_and_blocks_bad_host() -> None:
    def fake_fetch(url: str) -> dict:
        if url.endswith("/chalk"):
            return {"dist-tags": {"latest": "5.3.0"}}
        if url.endswith("/5.3.0"):
            return {
                "dist": {"tarball": "https://registry.npmjs.org/chalk/-/chalk-5.3.0.tgz", "integrity": "sha512-abc"},
                "scripts": {"test": "xo"},
            }
        if url.endswith("/1.0.0"):
            return {
                "dist": {"tarball": "https://registry.npmjs.org/evil-pkg/-/evil-pkg-1.0.0.tgz", "integrity": "sha512-xyz"},
                "scripts": {"postinstall": "node install.js"},
            }
        return {"dist": {"tarball": "https://evil.invalid/pkg.tgz"}}

    clean = resolve_package_tier0("chalk", fetch_json=fake_fetch)
    assert clean["version"] == "5.3.0"
    assert clean["has_hook"] is False

    hooked = resolve_package_tier0("evil-pkg@1.0.0", fetch_json=fake_fetch)
    assert hooked["has_hook"] is True
    assert hooked["hooks"] == ["postinstall"]

    with pytest.raises(ValueError):
        resolve_package_tier0("bad-host@2.0.0", fetch_json=fake_fetch)


def test_prefilter_tier0_osv_and_cache(tmp_path: Path) -> None:
    cache_dir = tmp_path / "cache"
    entries = [
        {"name": "chalk", "version": "5.3.0", "integrity": "sha512-clean", "has_hook": False, "hooks": []},
        {"name": "known-bad", "version": "1.0.0", "integrity": "sha512-bad", "has_hook": True, "hooks": ["install"]},
        {"name": "new-hook", "version": "2.0.0", "integrity": "sha512-new", "has_hook": True, "hooks": ["postinstall"]},
    ]

    def fake_osv(name: str, _ver: str) -> dict:
        if name == "known-bad":
            return {"ok": True, "data": {"malicious": True, "vulns": [{"id": "MAL-2026-1"}]}, "error": None}
        return _no_osv(name, _ver)

    plan = prefilter_packages(entries, variant="A-LLM-X", cache_dir=cache_dir, osv_fn=fake_osv)
    assert plan["counts"] == {
        "total": 3,
        "tier0_no_hook": 1,
        "tier1_osv_malicious": 1,
        "tier1_known_malware": 0,
        "tier1_cached": 0,
        "tier2_needs_agent": 1,
    }
    assert [row["name"] for row in plan["needs_agent"]] == ["new-hook"]


def test_scan_target_dispatches_only_needs_agent_then_uses_cache(tmp_path: Path) -> None:
    project = tmp_path / "proj"
    project.mkdir()
    (project / "package.json").write_text('{"name": "proj", "version": "1.0.0"}', encoding="utf-8")
    (project / "package-lock.json").write_text(
        json.dumps(
            {
                "lockfileVersion": 3,
                "packages": {
                    "": {"name": "proj", "version": "1.0.0"},
                    "node_modules/pure-js": {"version": "1.0.0", "integrity": "sha512-pure"},
                    "node_modules/build-tool": {
                        "version": "1.2.0",
                        "resolved": "https://registry.npmjs.org/build-tool/-/build-tool-1.2.0.tgz",
                        "integrity": "sha512-tool",
                        "hasInstallScript": True,
                    },
                },
            }
        ),
        encoding="utf-8",
    )

    reports = tmp_path / "reports"
    cache_dir = tmp_path / "cache"
    dispatched: list[list[str]] = []

    def fake_runner(run_id: str, variant: str, rows: list[dict], out_reports: Path) -> dict:
        dispatched.append([f"{r['name']}@{r['version']}" for r in rows])
        run_dir = out_reports / run_id
        run_dir.mkdir(parents=True, exist_ok=True)
        for r in rows:
            pkg = f"{r['name']}@{r['version']}"
            (run_dir / batch.result_name(pkg)).write_text(
                json.dumps(
                    {
                        "package": pkg,
                        "status": "ok",
                        "elapsed_s": 4.2,
                        "decision": {"final_label": "benign", "action": "approve", "rule": "R7"},
                    }
                ),
                encoding="utf-8",
            )
        return {"done": len(rows), "skipped": 0, "errors": 0}

    first = scan_target(
        project_dir=project,
        variant="A-LLM-X",
        run_id="scan-test-1",
        reports_dir=reports,
        cache_dir=cache_dir,
        run_agent=True,
        osv_fn=_no_osv,
        runner_fn=fake_runner,
    )
    assert dispatched == [["build-tool@1.2.0"]]
    assert first["counts"]["tier0_no_hook"] == 1
    assert first["counts"]["tier2_needs_agent"] == 1
    by_pkg = {item["package"]: item for item in first["results"]}
    assert by_pkg["build-tool@1.2.0"]["tier"] == "tier2_agent"
    assert by_pkg["build-tool@1.2.0"]["npm_command"] == ["npm", "approve-scripts", "build-tool@1.2.0"]
    assert by_pkg["pure-js@1.0.0"]["npm_command"] == ["npm", "approve-scripts", "pure-js@1.0.0"]

    second = scan_target(
        project_dir=project,
        variant="A-LLM-X",
        run_id="scan-test-2",
        reports_dir=reports,
        cache_dir=cache_dir,
        run_agent=True,
        osv_fn=_no_osv,
        runner_fn=fake_runner,
    )
    # Second run hits Tier 1 cache — container runner is not invoked again.
    assert len(dispatched) == 1
    assert second["counts"]["tier1_cached"] == 1
    assert second["counts"]["tier2_needs_agent"] == 0


def test_gate_results_skip_no_hook_and_keep_unscanned_pending():
    from experiments.scan_project import ci_exit_code, gate_results
    report = {"results": [{"package": "a@1.0.0", "tier": "tier0_no_hook"},
                          {"package": "b@1.0.0", "tier": "tier2_agent", "decision": {"action": "deny", "rule": "R6"}},
                          {"package": "c@1.0.0", "tier": "tier2_needs_agent", "decision": None}]}
    rows = gate_results(report)
    assert [row["package"] for row in rows] == ["b@1.0.0", "c@1.0.0"]
    assert rows[1]["decision"]["action"] == "review"
    assert ci_exit_code({"denied": [], "pending": []}) == 0 and ci_exit_code({"denied": ["b"], "pending": []}) == 1


def test_prepare_counts_only_for_non_registry_sources(tmp_path):
    from experiments.scan_project import _local_hook_info
    (tmp_path / "package.json").write_text(json.dumps({"name": "lib", "version": "1.0.0",
                                                       "scripts": {"prepare": "tsc"}}), encoding="utf-8")
    assert _local_hook_info(tmp_path) == (False, [])  # registry tarball or unknown: npm does not run prepare
    assert _local_hook_info(tmp_path, "https://registry.npmjs.org/lib/-/lib-1.0.0.tgz") == (False, [])
    assert _local_hook_info(tmp_path, "git+ssh://git@github.com/x/lib.git#abc") == (True, ["prepare"])


def test_changed_since_scans_only_new_or_bumped_packages(tmp_path):
    from experiments.scan_project import locked_versions, scan_target

    def lock(path, packages):
        path.write_text(json.dumps({"lockfileVersion": 3, "packages": {
            "": {"name": "app"}, **{f"node_modules/{n}": {"version": v, "hasInstallScript": True} for n, v in packages}}}),
            encoding="utf-8")

    old = tmp_path / "old-lock.json"
    lock(old, [("a", "1.0.0"), ("b", "1.0.0")])
    project = tmp_path / "app"
    project.mkdir()
    (project / "package.json").write_text('{"name": "app"}', encoding="utf-8")
    lock(project / "package-lock.json", [("a", "1.0.0"), ("b", "1.1.0"), ("c", "2.0.0")])
    assert locked_versions(old) == {("a", "1.0.0"), ("b", "1.0.0")}
    report = scan_target(project_dir=project, changed_since=old, cache_dir=None, check_osv=False)
    assert sorted(item["package"] for item in report["results"]) == ["b@1.1.0", "c@2.0.0"]


def test_known_malware_layer_denies_before_the_agent_and_strict_r7_in_gate(tmp_path):
    from experiments.scan_project import gate_results, known_malware_packages, prefilter_packages

    entries = [{"name": "bad", "version": "1.0.0", "has_hook": True, "hooks": ["postinstall"]},
               {"name": "good", "version": "2.0.0", "has_hook": True, "hooks": ["install"]}]
    flagged = known_malware_packages(entries, advisory_fn=lambda rows: [
        {"package": "bad@1.0.0", "ok": True, "data": {"issues": 1}},
        {"package": "good@2.0.0", "ok": True, "data": {"issues": 0}}])
    assert flagged == {"bad@1.0.0"}
    plan = prefilter_packages(entries, cache_dir=None, check_osv=False, known_malware=flagged)
    assert plan["counts"]["tier1_known_malware"] == 1 and [e["name"] for e in plan["needs_agent"]] == ["good"]
    report = {"results": [
        {"package": "env@1.0.0", "tier": "tier2_agent", "install_types": ["environment", "url"], "install_hooks": {},
         "decision": {"action": "approve", "label": "benign", "rule": "R7", "reasons": []}},
        {"package": "native@1.0.0", "tier": "tier2_agent", "install_types": ["url"],
         "install_hooks": {"install": "node-gyp rebuild"},
         "decision": {"action": "review", "label": "suspicious", "rule": "R8", "reasons": []}}]}
    plain = gate_results(report)
    strict = gate_results(report, strict_r7=True)
    assert plain[0]["decision"]["rule"] == "R7" and strict[0]["decision"]["rule"] == "R7S"
    assert strict[0]["decision"]["action"] == "review" and strict[1]["priority"] == "thấp"


def test_copy_gate_report_only_into_an_existing_run_folder(tmp_path):
    from experiments.scan_project import copy_gate_report

    project = tmp_path / "app"
    project.mkdir()
    (project / "npm-agent-report.json").write_text('{"pending": ["a@1.0.0"]}', encoding="utf-8")
    (project / "npm-agent-report.md").write_text("# report\n", encoding="utf-8")
    missing = tmp_path / "reports" / "no-run"
    assert copy_gate_report(project, missing) is False and not missing.exists()
    run_dir = tmp_path / "reports" / "scan-live-1"
    run_dir.mkdir(parents=True)
    assert copy_gate_report(project, run_dir) is True
    assert json.loads((run_dir / "npm-agent-report.json").read_text(encoding="utf-8"))["pending"] == ["a@1.0.0"]
    assert (run_dir / "npm-agent-report.md").read_text(encoding="utf-8") == "# report\n"


def test_scan_gate_report_reaches_the_viewer_gate_tab(tmp_path, monkeypatch):
    """`npm-agent scan --gate`: the viewer tab "Cổng cài đặt" of the run shows the decisions."""
    import sys

    from experiments import scan_project
    from viewer.server import _install_gate

    project = tmp_path / "app"
    project.mkdir()
    (project / "package.json").write_text('{"name": "app"}', encoding="utf-8")
    reports = tmp_path / "reports"
    (reports / "scan-live-t").mkdir(parents=True)  # created by the agent run
    report = {"run_id": "scan-live-t", "variant": "A-LLM-X",
              "counts": {"total": 1, "tier0_no_hook": 0, "tier1_osv_malicious": 0, "tier1_cached": 0,
                         "tier2_needs_agent": 1},
              "results": [{"package": "b@1.0.0", "tier": "tier2_agent",
                           "decision": {"action": "review", "label": "suspicious", "rule": "R8", "reasons": []}}]}
    monkeypatch.setattr(scan_project, "scan_target", lambda **kwargs: report)
    monkeypatch.setattr(sys, "argv", ["scan_project", "--project", str(project), "--gate", "--reports", str(reports)])
    scan_project.main()
    gate = _install_gate(reports / "scan-live-t")
    assert gate["present"] is True
    assert [item["package"] for item in gate["packages"]] == ["b@1.0.0"]
