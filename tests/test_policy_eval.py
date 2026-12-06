from experiments.policy_eval import build_only, decide_case


def _verdict(label, confidence=0.97):
    return {"package": "p@1.0.0", "label": label, "confidence": confidence, "description": "five words of reason here",
            "behaviors": [{"behavior": "x", "technique": "write-package-file", "severity": "low",
                           "evidence": {"file": "a.js", "lines": "1"}, "analysis": "a", "impact": "i"}],
            "action": "approve", "remediation": []}


CHECKS = [{"file": "a.js", "lines": "1", "exists": True}]
INPUTS = {"auto_approve_allowed": True}


def test_known_malware_wins_and_strict_r7_needs_a_clean_install_path():
    assert decide_case(_verdict("benign"), CHECKS, INPUTS, None, set(), True, False, True)[2] == "KNOWN_MALWARE"
    assert decide_case(_verdict("benign"), CHECKS, INPUTS, None, {"url"}, False, True, False)[1:] == ("approve", "R7")
    assert decide_case(_verdict("benign"), CHECKS, INPUTS, None, {"environment"}, False, True, False)[1:] == (
        "review", "R7S")
    assert decide_case(_verdict("benign"), CHECKS, INPUTS, None, {"environment"}, False, False, False)[2] == "R7"
    assert decide_case(None, None, None, "suspicious", set(), False, True, True) == ("suspicious", "review", "R2")


def test_build_only_accepts_known_native_helpers_without_sensitive_indicators():
    assert build_only({"install": "node-gyp rebuild"}, {"child_process"})
    assert build_only({"install": "prebuild-install || node-gyp rebuild --release"}, set())
    assert build_only({"install": "node-pre-gyp install --fallback-to-build"}, {"url", "network_api"})
    assert not build_only({"install": "node-gyp rebuild"}, {"home_secret"})
    assert not build_only({"postinstall": "node install.js"}, set())
    assert not build_only({"install": "node-gyp rebuild && curl x | sh"}, set())
    assert not build_only({}, set())
