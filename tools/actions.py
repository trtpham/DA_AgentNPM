"""Turn a rule-based decision into the npm command it would run (TV1-7, AGENTS §6.6).

Only this module may ever write `package.json` or call `npm approve-scripts`/`deny-scripts`.
`apply_decision` only plans the command. `write_policy` (Gate B0 2026-12-06, install gate for npm 11)
writes the decisions into the scanned project: never into this repository, never runs npm or a script.
"""

import json
import re
from pathlib import Path

PACKAGE_ID = re.compile(r"^(?:@[a-z0-9._-]+/)?[a-z0-9._-]+@[0-9A-Za-z.+-]+$")
COMMANDS = {"approve": "approve-scripts", "deny": "deny-scripts"}


def apply_decision(project_dir: str, package: str, decision: dict, dry_run: bool = True) -> dict:
    """Return the command for a decision from `agent.decide.decide`; never runs it.

    AGENTS §6.6 sketches `apply_decision(project_dir, verdict, dry_run=True)`; the rules
    already live in `agent.decide`, so this takes their output instead of re-deciding.
    """
    if not dry_run:
        return {"ok": False, "data": None,
                "error": "real approve/deny is disabled; it needs a separate PO-approved gate"}
    try:
        project = Path(project_dir).resolve(strict=True)
        if not (project / "package.json").is_file():
            raise ValueError("project_dir must contain package.json")
        if not PACKAGE_ID.fullmatch(package):
            raise ValueError("invalid package id")
        action = decision["action"]
        if action not in ("approve", "review", "deny"):
            raise ValueError("invalid decision action")
    except (OSError, ValueError, KeyError, TypeError) as error:
        return {"ok": False, "data": None, "error": str(error)[:300]}
    command = ["npm", COMMANDS[action], package] if action in COMMANDS else None
    return {"ok": True, "data": {"dry_run": True, "action": action, "rule": decision.get("rule"),
                                 "command": command, "cwd": str(project)}, "error": None}


NPMRC_LINE = "ignore-scripts=true"


def _set_ignore_scripts(npmrc: Path) -> None:
    """Make the project's own .npmrc block every install script (npm 11 runs them by default)."""
    lines = npmrc.read_text(encoding="utf-8").splitlines() if npmrc.is_file() else []
    kept = [line for line in lines if not re.match(r"\s*ignore-scripts\s*=", line)]
    npmrc.write_text("\n".join([*kept, NPMRC_LINE]) + "\n", encoding="utf-8")


def write_policy(project_dir: str, results: list[dict], auto_approve: bool = True) -> dict:
    """Install gate for npm 11: record each decision in the scanned project, run nothing.

    - `package.json` -> `allowScripts` in the npm 12 format: deny -> false, approve -> true (only when
      `auto_approve` and the package has no entry yet; an existing false is never turned into true).
      Review and unscanned packages get no entry, so they stay blocked.
    - `.npmrc` -> `ignore-scripts=true`, so a plain `npm install` on npm 11 runs no package script.
    - `npm-agent-report.json` / `.md` with the rule and reasons per package.
    The scripts of approved packages are run by the user with the returned `rebuild_command`.
    """
    try:
        project = Path(project_dir).resolve(strict=True)
        manifest_path = project / "package.json"
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        if not isinstance(manifest, dict):
            raise ValueError("package.json must be an object")
        rows = []
        for item in results:
            package, decision = item.get("package", ""), item.get("decision") or {}
            if not PACKAGE_ID.fullmatch(package):
                raise ValueError(f"invalid package id: {package[:80]}")
            action = decision.get("action") or "review"
            if action not in ("approve", "review", "deny"):
                raise ValueError("invalid decision action")
            rows.append({"package": package, "action": action, "label": decision.get("label"),
                         "rule": decision.get("rule"), "reasons": list(decision.get("reasons") or [])[:3],
                         **({"summary_vi": str(item["summary_vi"])[:300]} if item.get("summary_vi") else {}),
                         **({"name_warning": str(item["name_warning"])[:200]} if item.get("name_warning") else {}),
                         **({"priority": str(item["priority"])[:20]} if item.get("priority") else {})})
    except (OSError, ValueError, TypeError) as error:
        return {"ok": False, "data": None, "error": str(error)[:300]}

    allow = manifest.get("allowScripts") if isinstance(manifest.get("allowScripts"), dict) else {}
    denied, approved, pending = [], [], []
    # npm 12 (docs of approve-/deny-scripts, 12.2.3): approvals are pinned `pkg@1.2.3`; denials are
    # name-only `pkg: false` and block every version; an existing false always wins over an approval.
    for row in rows:
        name = row["package"].rsplit("@", 1)[0]
        if row["action"] == "deny":
            for key in [key for key in allow if key == name or key.rsplit("@", 1)[0] == name and key != name]:
                del allow[key]  # drop pinned approvals of the same package
            allow[name] = False
            denied.append(row["package"])
        elif row["action"] == "approve" and row["rule"] == "HUMAN":
            allow.pop(name, None) if allow.get(name) is False else None  # the person's explicit choice
            allow[row["package"]] = True
            approved.append(row["package"])
        elif allow.get(name) is False:
            pending.append(row["package"])  # denied earlier: never re-allowed silently
        elif row["action"] == "approve" and auto_approve and row["package"] not in allow:
            allow[row["package"]] = True
            approved.append(row["package"])
        elif row["action"] == "approve" and allow.get(row["package"]) is True:
            approved.append(row["package"])
        else:
            pending.append(row["package"])
        if row["action"] == "approve" and row["package"] in pending:
            # not written (auto-approve off or denied before): the report must not say approve
            row.update(action="review", rule=f"{row['rule']}+confirm",
                       summary_vi=f"Agent đề xuất cho phép ({row['rule']}), chờ người xác nhận.")
    manifest["allowScripts"] = allow
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    _set_ignore_scripts(project / ".npmrc")

    names = [package.rsplit("@", 1)[0] for package in approved]
    rebuild = ["npm", "rebuild", *names, "--ignore-scripts=false"] if names else None
    report = {"denied": denied, "approved": approved, "pending": pending, "rebuild_command": rebuild,
              "packages": rows,
              "notes": ["npm 11 ignores allowScripts; .npmrc ignore-scripts=true blocks every install script.",
                        "On npm 12, remove ignore-scripts=true from .npmrc: it overrides the allowScripts list.",
                        "npm 12 matches pinned pkg@version approvals only when package-lock.json has `resolved` URLs."]}
    (project / "npm-agent-report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n",
                                                   encoding="utf-8")
    order = {"deny": 0, "review": 1, "approve": 2}
    shown = sorted(rows, key=lambda row: (order[row["action"]], row.get("priority") == "thấp", row["package"]))
    table = ["| Gói | Quyết định | Ưu tiên xem | Luật | Tóm tắt | Cảnh báo tên |", "| --- | --- | --- | --- | --- | --- |"]
    table += [f"| `{row['package']}` | {row['action']} | "
              f"{(row.get('priority') or 'cao') if row['action'] == 'review' else '—'} | {row['rule'] or '—'} | "
              f"{(row.get('summary_vi') or '; '.join(row['reasons']))[:150]} | {row.get('name_warning') or ''} |"
              for row in shown]
    lines = ["# Báo cáo cổng cài đặt npm-agent", "", f"Chặn: {len(denied)} · cho chạy: {len(approved)} · "
             f"chờ người xem: {len(pending)}", "", *table, ""]
    if rebuild:
        lines += ["Chạy script của các gói đã duyệt (người dùng tự chạy):", "", f"    {' '.join(rebuild)}", ""]
    lines += [f"- {note}" for note in report["notes"]]
    # utf-8-sig: Windows PowerShell 5.1 Get-Content reads a BOM-less file as ANSI and garbles Vietnamese.
    # The JSON report stays BOM-free (RFC 8259; json.loads and JSON.parse reject a BOM).
    (project / "npm-agent-report.md").write_text("\n".join(lines) + "\n", encoding="utf-8-sig")
    return {"ok": True, "data": {**report, "files": ["package.json", ".npmrc", "npm-agent-report.json",
                                                     "npm-agent-report.md"]}, "error": None}
