"""QLoRA fine-tune of Qwen3.5-0.8B on verified train-v2 traces (A-TLM-FT, Gate B0 2026-11-29).

Runs in the separate training venv, not the repo's Python, and imports nothing from the repo:

    $env:HF_HOME="D:\\DACN\\_MoiTruong\\hf-cache"
    D:\\DACN\\_MoiTruong\\venv-qlora\\Scripts\\python.exe -I experiments\\finetune_qlora.py train --data data\\sft\\train-v21.jsonl --out D:\\DACN\\_MoiTruong\\qlora-out\\a-tlm-ft
    D:\\DACN\\_MoiTruong\\venv-qlora\\Scripts\\python.exe -I experiments\\finetune_qlora.py merge --out D:\\DACN\\_MoiTruong\\qlora-out\\a-tlm-ft

Settings follow the 10-step measurement in docs/ke-hoach/KHA_THI_QLORA_4B.md section 7: NF4 + double
quant, r=16, alpha=32, PagedAdamW8bit, batch 1, gradient checkpointing, lm_head kept in bf16 and a
chunked cross-entropy (128 tokens per slice) so the 248k-token vocabulary never builds full logits,
and a CUDA memory cap of 0.88 so Windows does not spill VRAM into system RAM.

Samples are stored base64-encoded (experiments/extract_sft.py) because they hold package text; they
are decoded in memory only. Loss is computed on assistant turns only. Samples longer than --max-len
tokens are dropped (counted in the log), never cut, so every kept sample ends with its verdict.
"""

import argparse
import base64
import json
import math
import random
import sys
import time
from pathlib import Path

BASE = "Qwen/Qwen3.5-0.8B"


def load_samples(path: Path) -> list[dict]:
    """Decode `sample_b64` records (base64-json of {messages, tools}) in memory."""
    samples = []
    for line in path.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        record = json.loads(line)
        if record.get("sample_encoding") != "base64-json":
            raise ValueError(f"{record.get('id')}: expected a base64-json sample")
        sample = json.loads(base64.b64decode(record["sample_b64"]).decode("utf-8"))
        samples.append({"id": record["id"], "label": record["label"], **sample})
    return samples


CONTROL = ("<|im_start|>", "<|im_end|>", "<|endoftext|>", "<think>", "</think>", "<tool_call>", "</tool_call>",
           "<tool_response>", "</tool_response>")


def defang(value):
    """Package text is untrusted: break chat-template control strings so a tool result can never
    open a fake assistant turn (which would become a training target)."""
    if isinstance(value, str):
        for marker in CONTROL:
            value = value.replace(marker, marker[0] + "​" + marker[1:])
        return value
    if isinstance(value, list):
        return [defang(item) for item in value]
    if isinstance(value, dict):
        return {key: defang(item) for key, item in value.items()}
    return value


def encode(tokenizer, messages: list[dict], tools: list[dict], max_len: int) -> dict | None:
    """Token ids plus labels that are -100 everywhere except the assistant turns.

    The conversation is rendered once with the model's chat template; every span between
    the assistant header and its "<|im_end|>" (inclusive) is a target. Qwen3.5 drops the empty
    think block from earlier assistant turns, so spans are found in the rendered text rather than
    by re-rendering prefixes."""
    full = tokenizer.apply_chat_template(defang(messages), tools=tools, tokenize=False)
    tokens = tokenizer(full, add_special_tokens=False, return_offsets_mapping=True)
    ids, offsets = tokens["input_ids"], tokens["offset_mapping"]
    if len(ids) > max_len:
        return None
    spans, header, cursor = [], "<|im_start|>assistant\n", 0
    while (begin := full.find(header, cursor)) != -1:
        stop = full.find("<|im_end|>", begin)
        if stop == -1:
            break
        spans.append((begin + len(header), stop + len("<|im_end|>")))
        cursor = stop
    labels = [token if any(lo <= start and end <= hi for lo, hi in spans) else -100
              for token, (start, end) in zip(ids, offsets)]
    return {"input_ids": ids, "labels": labels}


def chunked_loss(hidden, head, labels, chunk: int = 128):
    """Mean cross-entropy over labelled positions, computing logits 128 tokens at a time."""
    import torch
    from torch.utils.checkpoint import checkpoint

    shift_hidden, shift_labels = hidden[:, :-1, :], labels[:, 1:]
    positions = (shift_labels != -100).nonzero(as_tuple=False)
    if positions.numel() == 0:
        return None
    selected = shift_hidden[positions[:, 0], positions[:, 1]]
    targets = shift_labels[positions[:, 0], positions[:, 1]]

    def piece(states, goal):
        logits = head(states).float()
        return torch.nn.functional.cross_entropy(logits, goal, reduction="sum")

    total = selected.new_zeros((), dtype=torch.float32)
    for start in range(0, selected.shape[0], chunk):
        total = total + checkpoint(piece, selected[start:start + chunk], targets[start:start + chunk],
                                   use_reentrant=False)
    return total / targets.numel()


def train(args) -> None:
    import torch
    from bitsandbytes.optim import PagedAdamW8bit
    from peft import LoraConfig, get_peft_model
    from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig

    torch.cuda.set_per_process_memory_fraction(args.mem_fraction)
    random.seed(args.seed)
    torch.manual_seed(args.seed)
    tokenizer = AutoTokenizer.from_pretrained(args.base)
    samples = load_samples(args.data)
    encoded, dropped = [], 0
    for sample in samples:
        item = encode(tokenizer, sample["messages"], sample["tools"], args.max_len)
        if item is None:
            dropped += 1
        else:
            encoded.append(item)
    print(json.dumps({"samples": len(samples), "kept": len(encoded), "dropped_too_long": dropped,
                      "max_len": args.max_len}), flush=True)
    if not encoded:
        sys.exit("no sample fits --max-len")

    quant = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4", bnb_4bit_use_double_quant=True,
                               bnb_4bit_compute_dtype=torch.bfloat16)
    model = AutoModelForCausalLM.from_pretrained(args.base, quantization_config=quant, dtype=torch.bfloat16,
                                                 device_map={"": 0})
    model.config.use_cache = False
    model.gradient_checkpointing_enable(gradient_checkpointing_kwargs={"use_reentrant": False})
    model.enable_input_require_grads()
    lora = LoraConfig(r=args.rank, lora_alpha=args.alpha, lora_dropout=0.05, target_modules="all-linear",
                      task_type="CAUSAL_LM")
    model = get_peft_model(model, lora)
    model.print_trainable_parameters()
    inner = model.base_model.model  # Qwen3_5ForCausalLM: .model (decoder) and .lm_head
    optimizer = PagedAdamW8bit([p for p in model.parameters() if p.requires_grad], lr=args.lr, weight_decay=0.0)
    updates = math.ceil(len(encoded) * args.epochs / args.accum)
    warmup = max(1, int(updates * 0.05))
    schedule = torch.optim.lr_scheduler.LambdaLR(optimizer, lambda step: min(1.0, (step + 1) / warmup) * 0.5 * (
        1 + math.cos(math.pi * min(1.0, max(0, step - warmup) / max(1, updates - warmup)))))
    args.out.mkdir(parents=True, exist_ok=True)
    log = (args.out / "train_log.jsonl").open("a", encoding="utf-8")
    model.train()
    step = update = 0
    started = time.monotonic()
    for epoch in range(args.epochs):
        order = list(range(len(encoded)))
        random.shuffle(order)
        running = 0.0
        for index in order:
            if args.max_steps and step >= args.max_steps:
                break
            item = encoded[index]
            input_ids = torch.tensor([item["input_ids"]], device="cuda")
            labels = torch.tensor([item["labels"]], device="cuda")
            hidden = inner.model(input_ids=input_ids).last_hidden_state
            loss = chunked_loss(hidden, inner.lm_head, labels)
            if loss is None:
                continue
            (loss / args.accum).backward()
            running += loss.item()
            step += 1
            if step % args.accum == 0:
                torch.nn.utils.clip_grad_norm_([p for p in model.parameters() if p.requires_grad], 1.0)
                optimizer.step()
                schedule.step()
                optimizer.zero_grad(set_to_none=True)
                update += 1
                entry = {"epoch": epoch, "step": step, "update": update, "loss": round(running / args.accum, 4),
                         "lr": schedule.get_last_lr()[0], "tokens": len(item["input_ids"]),
                         "peak_mib": round(torch.cuda.max_memory_allocated() / 2**20, 1),
                         "elapsed_s": round(time.monotonic() - started, 1)}
                print(json.dumps(entry), flush=True)
                log.write(json.dumps(entry) + "\n")
                log.flush()
                running = 0.0
        model.save_pretrained(str(args.out / f"adapter-epoch{epoch + 1}"))
    model.save_pretrained(str(args.out / "adapter"))
    tokenizer.save_pretrained(str(args.out / "adapter"))
    (args.out / "train_meta.json").write_text(json.dumps({
        "base": args.base, "data": str(args.data), "samples": len(samples), "kept": len(encoded),
        "dropped_too_long": dropped, "max_len": args.max_len, "epochs": args.epochs, "accum": args.accum,
        "lr": args.lr, "rank": args.rank, "alpha": args.alpha, "steps": step, "updates": update,
        "seed": args.seed, "elapsed_s": round(time.monotonic() - started, 1),
        "peak_mib": round(torch.cuda.max_memory_allocated() / 2**20, 1)}, indent=2), encoding="utf-8")


def merge(args) -> None:
    """Merge the adapter into the bf16 base on the CPU and save a plain HF folder for GGUF conversion."""
    import torch
    from peft import PeftModel
    from transformers import AutoModelForCausalLM, AutoTokenizer

    base = AutoModelForCausalLM.from_pretrained(args.base, dtype=torch.bfloat16, device_map="cpu")
    merged = PeftModel.from_pretrained(base, str(args.out / "adapter")).merge_and_unload()
    target = args.out / "merged"
    merged.save_pretrained(str(target), safe_serialization=True)
    AutoTokenizer.from_pretrained(args.base).save_pretrained(str(target))
    print(json.dumps({"merged": str(target)}))


def main() -> None:
    parser = argparse.ArgumentParser(description="QLoRA fine-tune of Qwen3.5-0.8B on SFT traces")
    parser.add_argument("command", choices=("train", "merge"))
    parser.add_argument("--data", type=Path, default=Path("data/sft/train-v21.jsonl"))
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--base", default=BASE)
    parser.add_argument("--max-len", type=int, default=4096)
    parser.add_argument("--epochs", type=int, default=2)
    parser.add_argument("--accum", type=int, default=8)
    parser.add_argument("--lr", type=float, default=2e-4)
    parser.add_argument("--rank", type=int, default=16)
    parser.add_argument("--alpha", type=int, default=32)
    parser.add_argument("--mem-fraction", type=float, default=0.88)
    parser.add_argument("--max-steps", type=int, default=0, help="stop after N samples (smoke test)")
    parser.add_argument("--seed", type=int, default=20261129)
    args = parser.parse_args()
    train(args) if args.command == "train" else merge(args)


if __name__ == "__main__":
    main()
