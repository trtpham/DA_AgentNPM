"""Socket baseline (Gate B0 2026-12-03): Socket's alerts for each labelled package version.

Calls Socket's org-scoped batch PURL endpoint (`POST /v0/orgs/<org>/purl`, token scope `packages:list`).
Only `pkg:npm/<name>@<version>` strings leave the machine; nothing is installed or downloaded.

Quota: each call costs 100 units whatever the batch size (up to 1024 PURLs), so every package of every
requested label file is sent in as few calls as possible, and each raw reply is saved to
reports/socket-raw/ before anything else. A chunk whose raw reply exists is never sent again.

The token is read from SOCKET_API_TOKEN (process or Windows user environment) and never printed.
A package counts as flagged when Socket reports a malware alert for it (type containing "malware");
`--any-alert` counts every alert instead.

    py -3.14 -m experiments.baseline_socket fetch --labels data/labels-v1.csv data/labels-v2.1.csv --dry-run
    py -3.14 -m experiments.baseline_socket fetch --labels data/labels-v1.csv data/labels-v2.1.csv
    py -3.14 -m experiments.baseline_socket score test-v1-socket --labels data/labels-v1.csv --split test
"""

import argparse
import hashlib
import json
import os
import ssl
import sys
import urllib.parse
from datetime import datetime, timezone
from http.client import HTTPSConnection
from pathlib import Path

from experiments.dataset import load_labels
from experiments.run_batch import RUN_ID, result_name
from tools.intel import NAME, VERSION

HOST = "api.socket.dev"
CHUNK = 1000  # endpoint limit is 1024 PURLs per call
RAW = Path("reports/socket-raw")
SLUG = __import__("re").compile(r"[A-Za-z0-9][A-Za-z0-9._-]{0,99}\Z")


def purl(name: str, version: str) -> str:
    if name.startswith("@"):
        scope, _, base = name.partition("/")
        return f"pkg:npm/{urllib.parse.quote(scope)}/{base}@{version}"
    return f"pkg:npm/{name}@{version}"


def _user_env(key: str) -> str | None:
    value = os.environ.get(key)
    if value:
        return value
    try:  # set with [Environment]::SetEnvironmentVariable(..., "User") after this shell started
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as handle:
            return winreg.QueryValueEx(handle, key)[0]
    except (ImportError, OSError):
        return None


def packages(label_files: list[Path]) -> list[tuple[str, str]]:
    seen = set()
    for path in label_files:
        for row in load_labels(path):
            if NAME.fullmatch(row["name"]) and VERSION.fullmatch(row["version"]):
                seen.add((row["name"], row["version"]))
    return sorted(seen)


def chunks(items: list, size: int = CHUNK) -> list[list]:
    return [items[start:start + size] for start in range(0, len(items), size)]


def chunk_id(chunk: list[tuple[str, str]]) -> str:
    return hashlib.sha256("\n".join(f"{n}@{v}" for n, v in chunk).encode()).hexdigest()[:16]


def call(org: str, token: str, purls: list[str]) -> bytes:
    query = "alerts=true&compact=true&purlErrors=true&summary=true"
    body = json.dumps({"components": [{"purl": item} for item in purls]})
    connection = HTTPSConnection(HOST, timeout=600, context=ssl.create_default_context())  # nosemgrep
    try:
        connection.request("POST", f"/v0/orgs/{urllib.parse.quote(org)}/purl?{query}", body,
                           {"Authorization": f"Bearer {token}", "Content-Type": "application/json",
                            "Accept": "application/x-ndjson"})
        response = connection.getresponse()
        raw = response.read(200 * 1024 * 1024)
        if response.status != 200:
            raise OSError(f"HTTP {response.status} from Socket: {raw[:200].decode('utf-8', 'replace')}")
        return raw
    finally:
        connection.close()


def fetch(label_files: list[Path], dry_run: bool, raw_dir: Path = RAW, caller=call) -> dict:
    todo = [chunk for chunk in chunks(packages(label_files)) if not (raw_dir / f"{chunk_id(chunk)}.ndjson").is_file()]
    plan = {"packages": sum(map(len, chunks(packages(label_files)))), "calls_needed": len(todo),
            "units_needed": 100 * len(todo)}
    if dry_run or not todo:
        return plan
    org, token = _user_env("SOCKET_ORG"), _user_env("SOCKET_API_TOKEN")
    if not org or not SLUG.fullmatch(org) or not token:
        raise SystemExit("set SOCKET_ORG (a real org slug) and SOCKET_API_TOKEN first")
    raw_dir.mkdir(parents=True, exist_ok=True)
    for chunk in todo:
        raw = caller(org, token, [purl(name, version) for name, version in chunk])
        (raw_dir / f"{chunk_id(chunk)}.ndjson").write_bytes(raw)  # saved before parsing: never pay twice
        (raw_dir / f"{chunk_id(chunk)}.json").write_text(json.dumps(
            {"packages": [f"{n}@{v}" for n, v in chunk], "fetched_at": datetime.now(timezone.utc).isoformat()}),
            encoding="utf-8")
    return plan


def _key(record: dict) -> str | None:
    name, namespace, version = record.get("name"), record.get("namespace"), record.get("version")
    if not name or not version:
        return None
    if namespace:
        name = f"{urllib.parse.unquote(namespace)}/{name}"
    return f"{name}@{version}"


def parse(raw_dir: Path = RAW) -> dict[str, list[dict]]:
    """package -> list of {type, severity, action} from every saved reply."""
    out: dict[str, list[dict]] = {}
    for path in sorted(raw_dir.glob("*.ndjson")):
        for line in path.read_text(encoding="utf-8").splitlines():
            if not line.strip():
                continue
            record = json.loads(line)
            key = _key(record) if isinstance(record, dict) else None
            if key is None:
                continue
            out[key] = [{"type": str(alert.get("type", "")), "severity": alert.get("severity"),
                         "action": alert.get("action")} for alert in record.get("alerts") or []]
    return out


def results_for(rows: list[dict], alerts: dict[str, list[dict]], any_alert: bool = False) -> list[dict]:
    """GuardDog-shaped results ({ok, data.issues}) so experiments.metrics scores them as `npm_audit`."""
    out = []
    for row in rows:
        package = f"{row['name']}@{row['version']}"
        if package not in alerts:
            out.append({"package": package, "ok": False, "data": None, "error": "not in Socket reply"})
            continue
        found = alerts[package]
        malware = [alert for alert in found if "malware" in alert["type"].lower()]
        out.append({"package": package, "ok": True, "error": None,
                    "data": {"issues": len(found) if any_alert else len(malware), "malware": len(malware),
                             "all_alerts": len(found), "types": sorted({alert["type"] for alert in found})}})
    return out


def main() -> None:
    parser = argparse.ArgumentParser(description="Socket baseline through the batch PURL endpoint")
    sub = parser.add_subparsers(dest="command", required=True)
    get = sub.add_parser("fetch")
    get.add_argument("--labels", type=Path, nargs="+", required=True)
    get.add_argument("--dry-run", action="store_true")
    score = sub.add_parser("score")
    score.add_argument("run_id")
    score.add_argument("--labels", type=Path, required=True)
    score.add_argument("--split", choices=("train", "dev", "test"))
    score.add_argument("--any-alert", action="store_true")
    score.add_argument("--reports", type=Path, default=Path("reports"))
    args = parser.parse_args()
    if args.command == "fetch":
        print(json.dumps(fetch(args.labels, args.dry_run), indent=2))
        return
    if not RUN_ID.fullmatch(args.run_id):
        sys.exit("invalid run id")
    rows = [row for row in load_labels(args.labels) if not args.split or row["split"] == args.split]
    results = results_for(rows, parse(), args.any_alert)
    out = args.reports / args.run_id / "socket"
    out.mkdir(parents=True, exist_ok=True)
    for result in results:
        (out / result_name(result["package"])).write_text(json.dumps(result, ensure_ascii=False, indent=2),
                                                         encoding="utf-8")
    print(json.dumps({"packages": len(results), "flagged": sum(bool((r["data"] or {}).get("issues")) for r in results),
                      "missing": sum(not r["ok"] for r in results)}, indent=2))


if __name__ == "__main__":
    main()
