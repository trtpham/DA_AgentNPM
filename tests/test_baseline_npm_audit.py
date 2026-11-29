from experiments.baseline_npm_audit import _covers, results_for
from experiments.metrics import score


def fake_fetch(url, body):
    assert url.endswith("/-/npm/v1/security/advisories/bulk") and set(body) <= {"evil", "old", "clean"}
    return {"evil": [{"id": 1, "title": "Malicious code in evil", "vulnerable_versions": ">= 0.0.0"}],
            "old": [{"id": 2, "title": "Prototype Pollution in old", "vulnerable_versions": "<1.2.0"}]}


ROWS = [{"name": "evil", "version": "1.0.0", "label": "malicious"},
        {"name": "old", "version": "1.1.0", "label": "benign"},
        {"name": "old", "version": "1.2.0", "label": "benign"},
        {"name": "clean", "version": "2.0.0", "label": "benign"}]


def test_covers_handles_common_ranges():
    assert _covers({"vulnerable_versions": "*"}, "9.9.9")
    assert _covers({"vulnerable_versions": ">=3.7.0 <4.17.19"}, "4.17.11")
    assert not _covers({"vulnerable_versions": ">=3.7.0 <4.17.19"}, "4.17.19")
    assert _covers({"vulnerable_versions": "<1.0.0 || >= 2.0.0"}, "2.1.0")
    assert not _covers({"vulnerable_versions": "<1.0.0 || >= 2.0.0"}, "1.5.0")


def test_all_advisories_versus_malware_only():
    every = {r["package"]: r["data"]["issues"] for r in results_for(ROWS, fake_fetch)}
    assert every == {"evil@1.0.0": 1, "old@1.1.0": 1, "old@1.2.0": 0, "clean@2.0.0": 0}
    malware = {r["package"]: r["data"]["issues"] for r in results_for(ROWS, fake_fetch, malware_only=True)}
    assert malware["old@1.1.0"] == 0 and malware["evil@1.0.0"] == 1
    metrics = score(results_for(ROWS, fake_fetch), ROWS, "npm_audit")
    assert metrics["binary"] == {"tp": 1, "fp": 1, "tn": 2, "fn": 0}


def test_failed_request_marks_rows_as_errors():
    def broken(url, body):
        raise OSError("HTTP 503")
    result = results_for(ROWS[:1], broken)[0]
    assert not result["ok"] and "503" in result["error"]
