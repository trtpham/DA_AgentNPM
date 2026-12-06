"""Ask a person about each package the rules sent to review (Gate B0 2026-12-06).

The agent and the rules stay as they were: the person's answer is recorded as rule `HUMAN` next to the
agent's own decision, so the report shows who decided what.
"""

PROMPT = "  [d] duyệt cho chạy script   [c] chặn   [x] xem bằng chứng   [Enter] để sau: "


def evidence_lines(result: dict) -> list[str]:
    decision, verdict = result.get("decision") or {}, result.get("verdict") or {}
    lines = [f"    agent: {verdict.get('label')} {verdict.get('confidence')} — {verdict.get('description') or ''}"[:150],
             f"    luật {decision.get('rule')}: {'; '.join(decision.get('reasons') or [])}"[:150]]
    for item in verdict.get("behaviors") or []:
        evidence = item.get("evidence") or {}
        lines.append(f"    · [{item.get('severity')}] {item.get('technique') or item.get('behavior')} "
                     f"@ {evidence.get('file')}:{evidence.get('lines')} — {item.get('analysis') or ''}"[:150])
    return lines


def ask_person(package: str, result: dict, ask=input, say=print) -> dict | None:
    """Return the person's decision (rule HUMAN) or None to leave the package pending."""
    say(f"\n  Người duyệt — {package} (agent chuyển người xem, luật {(result.get('decision') or {}).get('rule')})")
    while True:
        try:
            answer = ask(PROMPT).strip().lower()
        except EOFError:  # no terminal (batch run): leave it pending
            return None
        if answer == "x":
            for line in evidence_lines(result):
                say(line)
            continue
        if answer == "d":
            return {"label": "benign", "action": "approve", "rule": "HUMAN",
                    "reasons": ["Người duyệt cho chạy sau khi xem bằng chứng của agent"]}
        if answer == "c":
            return {"label": "malicious", "action": "deny", "rule": "HUMAN",
                    "reasons": ["Người duyệt chặn sau khi xem bằng chứng của agent"]}
        if answer == "":
            return None
        say("  chọn d, c, x hoặc Enter")
