import test from "node:test";
import assert from "node:assert/strict";
import {
  behaviorTriplet,
  extractSnippet,
  filterSummaryCases,
  fmtMetric,
  parseLineRange,
  partitionRuns,
  pickDefaultRun,
  sandboxFromEvents,
} from "../../viewer/static/summary.mjs";

test("parseLineRange parses single and range line specs", () => {
  assert.deepEqual(parseLineRange("12"), { start: 12, end: 12 });
  assert.deepEqual(parseLineRange("10-15"), { start: 10, end: 15 });
  assert.equal(parseLineRange("abc"), null);
  assert.equal(parseLineRange("0"), null);
});

test("behaviorTriplet extracts concrete source, action, and target", () => {
  const t = behaviorTriplet({
    behavior: "Exfiltrate npm token",
    technique: "network-request",
    evidence: { file: "setup.js", lines: "4" },
    analysis: "Reads ~/.npmrc and posts to https://evil.invalid/collect",
    impact: "Leaks token",
  });
  assert.equal(t.source, "~/.npmrc");
  assert.match(t.action, /network-request/);
  assert.equal(t.target, "https://evil.invalid/collect");
});

test("extractSnippet highlights cited lines from read_file tool_result", () => {
  const events = [
    { type: "tool_call", tool: "read_file", args: { file: "install.js", start: 10, end: 13 } },
    {
      type: "tool_result",
      tool: "read_file",
      ok: true,
      data_preview: "line 10\nfetch('https://x.invalid')\nline 12\nline 13",
    },
  ];
  const snippet = extractSnippet(events, "install.js", "11");
  assert.ok(snippet);
  assert.equal(snippet.covers, true);
  assert.deepEqual(
    snippet.lines.filter((l) => l.cited).map((l) => l.num),
    [11],
  );
  assert.equal(extractSnippet(events, "missing.js", "1"), null);
});

test("sandboxFromEvents decodes run_sandbox tool_result JSON", () => {
  const events = [
    {
      type: "tool_result",
      tool: "run_sandbox",
      ok: true,
      data_preview: JSON.stringify({ outcome: "ok", canary_touched: ["ssh"], connects: [] }),
    },
  ];
  const sbx = sandboxFromEvents(events);
  assert.equal(sbx.used_in_run, true);
  assert.deepEqual(sbx.canary_touched, ["ssh"]);
});

test("filterSummaryCases filters by error category and text query", () => {
  const cases = [
    { package: "evil@1.0.0", kinds: ["malicious_approved"], rule: "R7", label: "benign", expected: "malicious" },
    { package: "good@1.0.0", kinds: ["false_positive", "disagree"], rule: "R7_risk", label: "benign", expected: "benign" },
    { package: "clean@1.0.0", kinds: [], rule: "R7", label: "benign", expected: "benign" },
  ];
  assert.equal(filterSummaryCases(cases, "all_errors", "").length, 2);
  assert.equal(filterSummaryCases(cases, "disagree", "").length, 1);
  assert.equal(filterSummaryCases(cases, "all", "evil").length, 1);
  assert.equal(fmtMetric(0.8302), "0,830");
  assert.equal(fmtMetric(null), "—");
});

test("pickDefaultRun prefers real benchmark runs over alphabetical ablation runs", () => {
  const runs = ["abl-no-alias-a-slm", "demo-live-npm", "test-v1-a-slm-x", "test-v1-a-llm-x", "smoke1"];
  assert.equal(pickDefaultRun(runs), "test-v1-a-llm-x");
  assert.equal(pickDefaultRun([...runs, "test-v1-a-llm", "test-v1-a-tlm"]), "test-v1-a-llm");
  assert.equal(pickDefaultRun(["abl-1", "smoke-2"]), "abl-1");
  const groups = partitionRuns(runs);
  assert.deepEqual(groups.featured, ["test-v1-a-llm-x", "test-v1-a-slm-x", "demo-live-npm"]);
  assert.deepEqual(groups.other, ["abl-no-alias-a-slm", "smoke1"]);
});

import { installGateView } from "../../viewer/static/summary.mjs";

test("installGateView handles absent and invalid reports", () => {
  assert.deepEqual(installGateView(null), { present: false });
  assert.deepEqual(installGateView({ present: false }), { present: false });
  assert.deepEqual(installGateView({ present: true, valid: false }), { present: true, valid: false });
});

test("installGateView counts, colours decisions and marks human decisions", () => {
  const view = installGateView({
    present: true, valid: true,
    denied: ["a@1", "b@1"], approved: ["c@1"], pending: ["d@1"],
    rebuild_command: ["npm", "rebuild", "c", "--ignore-scripts=false"],
    packages: [
      { package: "c@1", action: "approve", rule: "HUMAN", reasons: ["ok"], summary_vi: "Người duyệt cho chạy" },
      { package: "a@1", action: "deny", rule: "R6", reasons: ["bad", 3] },
      { package: "d@1", action: "review", rule: "R8", reasons: [], summary_vi: "  " },
      { package: "x@1", action: "weird", rule: null },
    ],
    notes: ["dry-run"],
  });
  assert.deepEqual(view.counts, { denied: 2, approved: 1, pending: 1 });
  assert.deepEqual(view.rows.map((r) => [r.tone, r.decisionText, r.who, r.rule]), [
    ["ok", "Cho chạy", "người duyệt", "HUMAN"],
    ["bad", "Chặn", "agent", "R6"],
    ["warn", "Chờ người xem", "agent", "R8"],
    ["muted", "Không rõ", "agent", "—"],
  ]);
  assert.equal(view.rows[0].summary, "Người duyệt cho chạy");
  assert.equal(view.rows[2].summary, null);
  assert.deepEqual(view.rows[1].reasons, ["bad"]);
  assert.equal(view.rebuild, "npm rebuild c --ignore-scripts=false");
  assert.deepEqual(view.notes, ["dry-run"]);
  assert.equal(installGateView({ present: true, rebuild_command: null }).rebuild, null);
});
