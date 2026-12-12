import json, shutil, sys, tempfile, time
from pathlib import Path
sys.path.insert(0, "D:/DACN/DA_AgentNPM")
from tools.actions import write_policy
out = Path(sys.argv[1])
while not (out / "package-lock.json").exists():
    time.sleep(1)
time.sleep(1)
work = Path(tempfile.mkdtemp())
shutil.copy(out / "package.before.json", work / "package.json")
shutil.copy(out / "package-lock.json", work / "package-lock.json")
res = write_policy(str(work), [
    {"package": "gate-ok@1.0.0", "decision": {"action": "approve", "label": "benign", "rule": "test"}},
    {"package": "gate-bad@1.0.0", "decision": {"action": "deny", "label": "malicious", "rule": "test"}},
    {"package": "gate-pending@1.0.0", "decision": {"action": "review", "label": "suspicious", "rule": "test"}},
])
print(json.dumps(res, ensure_ascii=False)[:600])
pkg = json.loads((work / "package.json").read_text(encoding="utf-8"))
print("allowScripts:", pkg.get("allowScripts"))
(out / "package.policy.json").write_text(json.dumps(pkg, indent=2), encoding="utf-8")
