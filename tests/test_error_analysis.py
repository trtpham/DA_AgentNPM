from experiments.error_analysis import by_group, by_rule, category, compare, markdown, outcomes

LABELS = {
    "steal@1.0.0": {"label": "malicious", "behavior_main": "Đọc .npmrc lấy token rồi gửi đi", "technique": "t"},
    "beacon@1.0.0": {"label": "suspicious", "behavior_main": "gửi hostname tới webhook.site", "technique": "t"},
    "gyp@1.0.0": {"label": "benign", "behavior_main": "node-gyp rebuild trong thư mục gói", "technique": "t"},
    "hello@1.0.0": {"label": "benign", "behavior_main": "echo cảm ơn", "technique": "t"},
}


def agent(package, label, rule="R6", steps=3):
    return {"package": package, "decision": {"label": label, "action": "review", "rule": rule}, "steps": steps}


def test_category_reads_behaviour_text_first_match_wins():
    assert category(LABELS["steal@1.0.0"]) == "đánh cắp secret/token"
    assert category(LABELS["beacon@1.0.0"]) == "trinh sát gửi ra ngoài"
    assert category(LABELS["gyp@1.0.0"]) == "tải binary / biên dịch"
    assert category({"behavior_main": ""}) == "khác"


def test_outcomes_groups_and_rules():
    big = outcomes([agent("steal@1.0.0", "malicious"), agent("beacon@1.0.0", "benign", "R7"),
                    agent("gyp@1.0.0", "benign"), agent("hello@1.0.0", "suspicious", "R8"),
                    agent("unknown@1.0.0", "benign")], LABELS, "agent")
    assert "unknown@1.0.0" not in big
    assert big["beacon@1.0.0"]["kind"] == "miss" and big["hello@1.0.0"]["kind"] == "false positive"
    groups = by_group(big, LABELS)
    assert groups["miss"] == {"trinh sát gửi ra ngoài": 1} and groups["false positive"] == {"chỉ in thông báo": 1}
    assert by_rule(big) == {"miss": {"R7": 1}, "false positive": {"R8": 1}}


def test_compare_and_markdown_name_who_wins_on_which_package():
    big = outcomes([agent("steal@1.0.0", "malicious"), agent("gyp@1.0.0", "benign")], LABELS, "agent")
    small = outcomes([agent("steal@1.0.0", "benign"), agent("gyp@1.0.0", "suspicious")], LABELS, "agent")
    assert compare(big, small) == {"big_only": ["gyp@1.0.0", "steal@1.0.0"], "small_only": [], "both_wrong": []}
    audit = outcomes([{"package": "steal@1.0.0", "ok": True, "data": {"issues": 0}}], LABELS, "npm_audit")
    text = markdown([("LLM", big), ("TLM", small), ("npm_audit", audit)], LABELS)
    assert "| LLM vs TLM | 2 | 0 | 0 |" in text and "Gói mọi cấu hình đều sai (0)" in text
    assert "| npm_audit | 1 | 0 |" in text
