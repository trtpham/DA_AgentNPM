import json

from experiments.baseline_socket import chunk_id, fetch, parse, purl, results_for
from experiments.metrics import score

ROWS = [{"name": "@evil/kit", "version": "1.0.0", "label": "malicious"},
        {"name": "fine", "version": "2.0.0", "label": "benign"},
        {"name": "gone", "version": "0.1.0", "label": "malicious"}]


def test_purl_encodes_scope():
    assert purl("@evil/kit", "1.0.0") == "pkg:npm/%40evil/kit@1.0.0"
    assert purl("fine", "2.0.0") == "pkg:npm/fine@2.0.0"


def test_fetch_saves_raw_once_and_never_calls_again(tmp_path, monkeypatch):
    labels = tmp_path / "labels.csv"
    labels.write_text("id,name,version,label,behavior_main,technique,file,lines,source,split,cluster\n"
                      "1,fine,2.0.0,benign,,,,,,test,c1\n2,@evil/kit,1.0.0,malicious,,,,,,test,c2\n", encoding="utf-8")
    monkeypatch.setenv("SOCKET_ORG", "my-org")
    monkeypatch.setenv("SOCKET_API_TOKEN", "fake-token-for-test")
    calls = []

    def caller(org, token, purls):
        calls.append((org, purls))
        return (json.dumps({"name": "kit", "namespace": "@evil", "version": "1.0.0",
                            "alerts": [{"type": "malware", "severity": "critical"}]}) + "\n" +
                json.dumps({"name": "fine", "version": "2.0.0", "alerts": []}) + "\n").encode()

    raw = tmp_path / "raw"
    assert fetch([labels], dry_run=True, raw_dir=raw, caller=caller) == {"packages": 2, "calls_needed": 1,
                                                                          "units_needed": 100}
    assert not calls
    fetch([labels], dry_run=False, raw_dir=raw, caller=caller)
    fetch([labels], dry_run=False, raw_dir=raw, caller=caller)
    assert len(calls) == 1 and calls[0][0] == "my-org" and len(calls[0][1]) == 2
    assert parse(raw) == {"@evil/kit@1.0.0": [{"type": "malware", "severity": "critical", "action": None}],
                          "fine@2.0.0": []}


def test_results_score_malware_only_and_missing_rows():
    alerts = {"@evil/kit@1.0.0": [{"type": "malware"}, {"type": "networkAccess"}],
              "fine@2.0.0": [{"type": "networkAccess"}]}
    results = results_for(ROWS, alerts)
    assert [r["data"]["issues"] if r["ok"] else None for r in results] == [1, 0, None]
    assert score(results, ROWS, "npm_audit")["binary"] == {"tp": 1, "fp": 0, "tn": 1, "fn": 1}
    assert results_for(ROWS, alerts, any_alert=True)[1]["data"]["issues"] == 1


def test_chunk_id_is_stable():
    assert chunk_id([("a", "1.0.0")]) == chunk_id([("a", "1.0.0")]) != chunk_id([("b", "1.0.0")])
