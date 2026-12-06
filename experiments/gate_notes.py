"""Human-facing extras for the install gate (Gate B0 2026-12-06). They never change a decision.

- `summary_vi`: one Vietnamese sentence built by the program from the decision and the model's
  technique labels (the model still writes English; its prompt is unchanged).
- `name_warning`: the package name is one edit away from a popular package (possible typosquat).
  Shown to the person only; the agent, its tools and the rules R1-R8 do not use it.
"""

import json
from functools import lru_cache
from pathlib import Path

TOP_PACKAGES = Path(__file__).resolve().parent.parent / "reports" / "_cache" / "top_npm_packages.json"  # from the GuardDog image
TECHNIQUE_VI = {
    "binary-download": "tải file chạy được từ mạng", "decode-data": "giải mã dữ liệu bị che giấu",
    "download-code": "tải mã từ mạng về chạy", "dynamic-eval": "chạy mã sinh ra lúc chạy (eval)",
    "execute-process": "chạy lệnh hệ thống", "native-build": "biên dịch hoặc tải addon native",
    "network-request": "gửi dữ liệu qua mạng", "print-output": "in thông báo",
    "read-env": "đọc biến môi trường", "read-package-file": "đọc file trong gói",
    "read-secret-file": "đọc file bí mật (token, khóa)", "write-outside-package": "ghi file ra ngoài thư mục gói",
    "write-package-file": "ghi file trong thư mục gói", "other": "hành vi khác",
}
ACTION_VI = {"deny": "Chặn", "approve": "Cho chạy script", "review": "Chờ người xem"}


def summary_vi(result: dict) -> str:
    decision, verdict = result.get("decision") or {}, result.get("verdict") or {}
    action = ACTION_VI.get(decision.get("action") or "review", "Chờ người xem")
    who = "người duyệt quyết định" if decision.get("rule") == "HUMAN" else f"luật {decision.get('rule') or '—'}"
    parts = []
    for item in verdict.get("behaviors") or []:
        evidence = item.get("evidence") or {}
        technique = TECHNIQUE_VI.get(item.get("technique") or "", item.get("technique") or "hành vi")
        parts.append(f"{technique} ({evidence.get('file')}:{evidence.get('lines')})")
    reasons = "; ".join(decision.get("reasons") or [])
    found = "; ".join(dict.fromkeys(parts)) or (f"lý do của luật: {reasons}" if reasons else "không nêu hành vi nhạy cảm")
    return f"{action} ({who}): {found}."


def _one_edit(a: str, b: str) -> bool:
    """True when a and b differ by exactly one insertion, deletion, substitution or adjacent swap."""
    if a == b or abs(len(a) - len(b)) > 1:
        return False
    if len(a) == len(b):
        diff = [i for i in range(len(a)) if a[i] != b[i]]
        return len(diff) == 1 or (len(diff) == 2 and diff[1] == diff[0] + 1
                                   and a[diff[0]] == b[diff[1]] and a[diff[1]] == b[diff[0]])
    short, long = (a, b) if len(a) < len(b) else (b, a)
    return any(long[:i] + long[i + 1:] == short for i in range(len(long)))


@lru_cache(maxsize=1)
def _popular(path: str) -> tuple[str, ...]:
    file = Path(path)
    return tuple(json.loads(file.read_text(encoding="utf-8"))) if file.is_file() else ()


def name_warning(package: str, popular: tuple[str, ...] | None = None) -> str | None:
    name = package.rsplit("@", 1)[0] if package.count("@") > (1 if package.startswith("@") else 0) else package
    names = popular if popular is not None else _popular(str(TOP_PACKAGES))
    if name in names or len(name) < 4:
        return None
    close = [other for other in names if _one_edit(name, other)]
    return f"tên gần giống gói phổ biến {', '.join(close[:3])} (có thể giả danh)" if close else None
