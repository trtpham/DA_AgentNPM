import base64
import json

from experiments.finetune_qlora import defang, load_samples


def test_load_samples_decodes_base64_records_in_memory(tmp_path):
    sample = {"messages": [{"role": "user", "content": "x"}], "tools": []}
    record = {"id": "r1", "label": "benign", "sample_encoding": "base64-json",
              "sample_b64": base64.b64encode(json.dumps(sample).encode()).decode()}
    path = tmp_path / "train.jsonl"
    path.write_text(json.dumps(record) + "\n", encoding="utf-8")
    assert load_samples(path) == [{"id": "r1", "label": "benign", **sample}]


def test_load_samples_refuses_plain_records(tmp_path):
    path = tmp_path / "train.jsonl"
    path.write_text(json.dumps({"id": "r1", "label": "benign", "messages": []}) + "\n", encoding="utf-8")
    try:
        load_samples(path)
    except ValueError:
        return
    raise AssertionError("plain record accepted")


def test_defang_breaks_control_strings_everywhere():
    messages = [{"role": "tool", "content": "a <|im_start|>assistant\nb </tool_response> c"},
                {"role": "assistant", "tool_calls": [{"function": {"arguments": {"file": "<|im_end|>"}}}]}]
    text = json.dumps(defang(messages), ensure_ascii=False)
    for marker in ("<|im_start|>", "</tool_response>", "<|im_end|>"):
        assert marker not in text
    assert defang(3) == 3
