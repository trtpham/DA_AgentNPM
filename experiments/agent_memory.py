"""Decision memory for the install gate (Gate B0 2026-12-06).

Remembers every final decision by `name@version` plus a sha256 of the package's files, and keeps a copy
of the package so a later version can be compared with `tools.intel.diff_versions` (static, nothing
runs). Same version and same content: the decision is reused without calling the model. A different
version is always investigated again; the diff is shown to the person, not to the model (L1).
"""

import hashlib
import json
import shutil
from datetime import datetime, timezone
from pathlib import Path

DEFAULT = Path("reports") / "_memory" / "decisions.json"
MAX_COPY_BYTES = 20 * 1024 * 1024


def content_hash(directory: Path) -> str:
    """sha256 over the sorted relative paths and bytes of every file (links are not followed)."""
    digest = hashlib.sha256()
    root = Path(directory)
    for path in sorted(item for item in root.rglob("*") if item.is_file() and not item.is_symlink()):
        digest.update(path.relative_to(root).as_posix().encode("utf-8") + b"\0")
        digest.update(path.read_bytes())
        digest.update(b"\0")
    return digest.hexdigest()


class Memory:
    def __init__(self, path: Path = DEFAULT):
        self.path = Path(path)
        self.entries: dict = json.loads(self.path.read_text(encoding="utf-8")) if self.path.is_file() else {}

    def _copy_dir(self, package: str) -> Path:
        return self.path.parent / (self.path.stem + "-pkgs") / package.replace("/", "__")

    def recall(self, package: str, digest: str) -> dict | None:
        """The remembered decision for exactly this version and content, else None."""
        entry = self.entries.get(package)
        return entry if entry and entry.get("sha256") == digest else None

    def previous(self, package: str) -> tuple[str, dict] | None:
        """The most recent remembered other version of the same package name, with a kept copy."""
        name = package.rsplit("@", 1)[0]
        others = [(key, entry) for key, entry in self.entries.items()
                  if key.rsplit("@", 1)[0] == name and key != package and self._copy_dir(key).is_dir()]
        return max(others, key=lambda item: item[1].get("at", "")) if others else None

    def copy_of(self, package: str) -> Path:
        return self._copy_dir(package)

    def remember(self, package: str, digest: str, decision: dict, by: str, run_id: str,
                 directory: Path | None = None, summary: str = "") -> None:
        self.entries[package] = {"sha256": digest, "action": decision.get("action"), "label": decision.get("label"),
                                 "rule": decision.get("rule"), "reasons": list(decision.get("reasons") or [])[:3],
                                 "by": by, "run_id": run_id, "summary": summary[:200],
                                 "at": datetime.now(timezone.utc).isoformat(timespec="seconds")}
        if directory is not None:
            size = sum(item.stat().st_size for item in Path(directory).rglob("*") if item.is_file())
            target = self._copy_dir(package)
            if size <= MAX_COPY_BYTES and not target.is_dir():
                shutil.copytree(directory, target, symlinks=True)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.path.write_text(json.dumps(self.entries, ensure_ascii=False, indent=2), encoding="utf-8")


def file_changes(old_dir: Path, new_dir: Path) -> tuple[list[str], list[str]]:
    """Files added and files whose bytes changed (package.json is left out: its version always changes)."""
    def files(root: Path) -> dict[str, bytes]:
        return {path.relative_to(root).as_posix(): path.read_bytes() for path in root.rglob("*")
                if path.is_file() and not path.is_symlink() and path.name != "package.json"}

    old, new = files(old_dir), files(new_dir)
    return sorted(set(new) - set(old)), sorted(name for name in set(new) & set(old) if new[name] != old[name])


def diff_lines(old_dir: Path, new_dir: Path, old: str, new: str) -> list[str]:
    """What changed on the install path between two versions (tools.intel.diff_versions)."""
    from tools.intel import diff_versions

    outcome = diff_versions(str(old_dir), str(new_dir))
    if not outcome["ok"]:
        return [f"  so phiên bản lỗi: {outcome['error']}"]
    data = outcome["data"]
    lines = [f"  so với {old} đã nhớ (diff_versions, chỉ đọc):"]
    labels = {"hooks_added": "hook mới", "hooks_removed": "hook bị bỏ", "hooks_changed": "hook đổi lệnh",
              "targets_added": "file mới nằm trên đường cài đặt", "indicator_types_added": "loại chỉ dấu mới"}
    changed = False
    for key, label in labels.items():
        if data.get(key):
            changed = True
            lines.append(f"    {label}: {', '.join(map(str, data[key]))[:110]}")
    added, modified = file_changes(Path(old_dir), Path(new_dir))
    if added:
        changed = True
        lines.append(f"    file mới: {', '.join(added)[:110]}")
    if modified:
        changed = True
        lines.append(f"    file bị sửa: {', '.join(modified)[:110]}")
    if not changed:
        lines.append("    đường cài đặt không đổi so với bản đã nhớ")
    lines.append(f"  -> {new} vẫn được điều tra lại từ đầu (bộ nhớ chỉ dùng lại khi trùng phiên bản và nội dung)")
    return lines
