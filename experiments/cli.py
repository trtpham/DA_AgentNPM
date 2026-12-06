"""`npm-agent` command (trial release 0.1.0, Gate B0 2026-12-06).

    npm-agent doctor                       check Python, Docker, images, Ollama, model, npm
    npm-agent setup [--model qwen3.5:9b]   build the 3 Docker images and pull the model (asks first)
    npm-agent scan  <project dir> [...]    scan a project's lockfile and write the install gate
    npm-agent guard <name@version> [...]   check one package before installing it
    npm-agent demo  [...]                  the demo project of fake packages
    npm-agent view  [--port 8765]          the read-only trace viewer

The commands only call the existing modules. Unlike the research scripts, `scan` and `guard` never
approve a package automatically unless `--auto-approve` is given: on the test set the agent still let
2 malicious packages through rule R7, so a person confirms every approval by default.
"""

import json
import shutil
import subprocess
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
IMAGES = {  # image tag -> folder with its Dockerfile, all inside this repository
    "agent-npm-runner:local": "experiments/runner",
    "agent-npm-guarddog:2.6.0": "experiments/guarddog",
    "agent-npm-sandbox:local": "sandbox",
}
DEFAULT_MODEL = "qwen3.5:9b"
REPORTS = ROOT / "reports"  # results, caches and memory stay in the clone, whatever the current folder
OLLAMA = "http://127.0.0.1:11434"


def _run(argv: list[str], timeout: int = 30) -> subprocess.CompletedProcess | None:
    try:
        return subprocess.run(argv, capture_output=True, text=True, timeout=timeout, check=False)
    except (OSError, subprocess.SubprocessError):
        return None


def _ollama_models(base: str = OLLAMA) -> list[str] | None:
    try:
        with urllib.request.urlopen(f"{base}/api/tags", timeout=5) as reply:  # local Ollama only
            return [item.get("name", "") for item in json.load(reply).get("models", [])]
    except (OSError, ValueError):
        return None


def checks(run=_run, models=_ollama_models, model: str = DEFAULT_MODEL) -> list[tuple[str, bool, str]]:
    """(name, ok, detail) for everything the agent needs on this machine."""
    rows = [("Python >= 3.11", sys.version_info >= (3, 11), sys.version.split()[0])]
    docker = run(["docker", "info", "--format", "{{.ServerVersion}}"])
    docker_ok = bool(docker and docker.returncode == 0)
    rows.append(("Docker đang chạy", docker_ok, (docker.stdout.strip() if docker_ok else "không gọi được docker")))
    for tag in IMAGES:
        image = run(["docker", "image", "inspect", tag, "--format", "{{.Id}}"]) if docker_ok else None
        rows.append((f"image {tag}", bool(image and image.returncode == 0),
                     "có" if image and image.returncode == 0 else "chưa build (npm-agent setup)"))
    names = models()
    rows.append(("Ollama cục bộ", names is not None, OLLAMA if names is not None else "không kết nối được"))
    has_model = bool(names) and any(name == model or name == f"{model}:latest" for name in names)
    rows.append((f"mô hình {model}", has_model, "có" if has_model else f"chưa có (ollama pull {model})"))
    npm = run([shutil.which("npm") or "npm", "--version"])
    npm_ok = bool(npm and npm.returncode == 0)
    rows.append(("npm", npm_ok, (npm.stdout.strip() + (" (npm 11: dùng cổng cài đặt)" if npm.stdout.startswith("11")
                                                       else "")) if npm_ok else "không có npm"))
    return rows


def doctor(args: list[str]) -> int:
    model = args[args.index("--model") + 1] if "--model" in args else DEFAULT_MODEL
    rows = checks(model=model)
    for name, ok, detail in rows:
        print(f"  [{'OK' if ok else '!!'}] {name:<34} {detail}")
    missing = [name for name, ok, _ in rows if not ok]
    print("\nSẵn sàng." if not missing else f"\nCòn thiếu {len(missing)} mục; chạy `npm-agent setup` rồi kiểm lại.")
    return 0 if not missing else 1


def setup(args: list[str], ask=input) -> int:
    model = args[args.index("--model") + 1] if "--model" in args else DEFAULT_MODEL
    commands = [["docker", "build", "-t", tag, str(ROOT / folder)] for tag, folder in IMAGES.items()]
    commands.append(["ollama", "pull", model])
    print("Sẽ chạy (tải image nền Docker, cài pydantic/guarddog/strace trong image, tải mô hình ~6–7 GB):")
    for command in commands:
        print("  " + " ".join(command))
    if "--yes" not in args and ask("Tiếp tục? [y/N] ").strip().lower() != "y":
        print("Đã dừng, không chạy gì.")
        return 1
    for command in commands:
        if subprocess.run(command, check=False).returncode:
            print("Lỗi ở: " + " ".join(command))
            return 1
    return doctor(["--model", model])


def _with_default(argv: list[str], flag: str, value: Path) -> list[str]:
    return argv if flag in argv else [*argv, flag, str(value)]


def _forward(module: str, argv: list[str]) -> int:
    import runpy

    sys.argv = [module, *argv]
    try:
        runpy.run_module(module, run_name="__main__")
    except SystemExit as stop:
        return stop.code if isinstance(stop.code, int) else (0 if stop.code is None else 1)
    return 0


def scan(args: list[str]) -> int:
    if not args or args[0].startswith("-"):
        print("dùng: npm-agent scan <thư mục dự án> [--review] [--ci] [--auto-approve] [--variant A-LLM-X]")
        return 2
    project, rest = args[0], args[1:]
    forwarded = ["--project", str(Path(project).resolve()), "--scan", "--gate", "--known-malware", "--strict-r7",
                 *[item for item in rest if item != "--auto-approve"]]
    forwarded = _with_default(_with_default(forwarded, "--reports", REPORTS), "--cache-dir", REPORTS / "scan-cache")
    if "--auto-approve" not in rest:
        forwarded.append("--no-auto-approve")
    if "--review" in forwarded:  # scan_project has no review prompt; the person decides in the report/viewer
        forwarded.remove("--review")
        print("Ghi chú: duyệt gói chờ bằng `npm-agent guard <gói> --review` hoặc trong báo cáo.")
    return _forward("experiments.scan_project", forwarded)


def guard(args: list[str]) -> int:
    if not args or args[0].startswith("-"):
        print("dùng: npm-agent guard <tên@phiên_bản> [--project DIR] [--review]")
        return 2
    rest = [item for item in args if item != "--auto-approve"]
    if "--auto-approve" not in args:
        rest.append("--no-auto-approve")
    rest.append("--strict")
    rest = _with_default(_with_default(rest, "--reports", REPORTS), "--memory", REPORTS / "_memory" / "decisions.json")
    return _forward("experiments.npm_guard", ["install", *rest])


def demo(args: list[str]) -> int:
    run_id = next((item for item in args if not item.startswith("-")), None)
    rest = [item for item in args if item != run_id]
    if run_id is None:
        from datetime import datetime

        run_id = f"demo-{datetime.now().strftime('%Y%m%d-%H%M%S')}"
    if "--project" not in rest:
        rest += ["--project", "real"]
    return _forward("experiments.demo_project", [run_id, "A-LLM-X", "--gate", *_with_default(rest, "--reports", REPORTS)])


def view(args: list[str]) -> int:
    return _forward("viewer", _with_default(args, "--reports", REPORTS))


COMMANDS = {"doctor": doctor, "setup": setup, "scan": scan, "guard": guard, "demo": demo, "view": view}


def main(argv: list[str] | None = None) -> int:
    argv = list(sys.argv[1:] if argv is None else argv)
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(errors="backslashreplace")
    if not argv or argv[0] not in COMMANDS:
        print(__doc__)
        return 0 if argv and argv[0] in ("-h", "--help") else 2
    return COMMANDS[argv[0]](argv[1:])


if __name__ == "__main__":
    sys.exit(main())
