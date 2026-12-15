"""Run CryptCare on one computer using a separate synthetic-data SQLite database."""
import argparse
import base64
import json
import os
from pathlib import Path
import secrets
import shutil
import subprocess
import sys
import time
from urllib.request import ProxyHandler, build_opener
import webbrowser

ROOT = Path(__file__).resolve().parents[1]
FRONTEND = ROOT / "cryptcare-ai-frontend"
STATE = ROOT / ".cryptcare-demo"
MODEL = "nemotron-3-nano:4b"
MODEL_ORIGIN = "http://127.0.0.1:11434"
HTTP = build_opener(ProxyHandler({}))


def online(url):
    try:
        with HTTP.open(url, timeout=1) as response:
            return response.status == 200
    except OSError:
        return False


def run():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--setup", action="store_true", help="Install app dependencies and download the local model.")
    parser.add_argument("--no-browser", action="store_true", help="Leave browser launch to the user.")
    args = parser.parse_args()

    node = shutil.which("node")
    npm = shutil.which("npm.cmd" if os.name == "nt" else "npm")
    ollama = shutil.which("ollama")
    if not all((node, npm, ollama)):
        parser.error("Install Node.js and Ollama, then reopen the terminal and run again.")
    if online("http://127.0.0.1:8000/health") or online("http://127.0.0.1:5173/"):
        parser.error("Port 8000 or 5173 is already serving an app. Stop that local app before starting this demo.")

    STATE.mkdir(exist_ok=True)
    venv = STATE / "venv"
    py = venv / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
    if args.setup:
        subprocess.run([sys.executable, "-m", "venv", str(venv)], check=True)
        subprocess.run([str(py), "-m", "pip", "install", "-r", "requirements.txt"], cwd=ROOT, check=True)
        subprocess.run([npm, "ci", "--no-audit", "--no-fund"], cwd=FRONTEND, check=True)
    vite = FRONTEND / "node_modules/vite/bin/vite.js"
    if not py.is_file() or not vite.is_file():
        parser.error("Run this script with --setup once before starting the demo.")

    keyfile = STATE / "local-keys.json"
    if not keyfile.exists():
        keys = {
            "JWT_SECRET_KEY": secrets.token_hex(32),
            "ENCRYPTION_KEY_V1": base64.b64encode(secrets.token_bytes(32)).decode(),
            "PRESCRIPTION_SIGNING_KEY_HEX": secrets.token_hex(32),
        }
        with os.fdopen(os.open(keyfile, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w") as handle:
            json.dump(keys, handle)
    else:
        keys = json.loads(keyfile.read_text())

    env = os.environ.copy()
    env.update({
        **keys,
        "ENV": "development",
        "DATABASE_URL": f"sqlite:///{(STATE / 'demo.sqlite3').as_posix()}",
        "LOCAL_LLM_ENABLED": "true",
        "LOCAL_LLM_BACKEND": "ollama",
        "LOCAL_LLM_MODEL": MODEL,
        "LOCAL_LLM_CTX": "2048",
        "LOCAL_LLM_TIMEOUT_SECONDS": "90",
        "LOCAL_LLM_BASE_URL": MODEL_ORIGIN,
        "SMTP_ENABLED": "false",
        "UPLOAD_BASE_DIR": str(STATE / "uploads"),
        "FRONTEND_URL": "http://127.0.0.1:5173",
        "CORS_ALLOWED_ORIGINS": "http://127.0.0.1:5173",
        "OLLAMA_HOST": "127.0.0.1:11434",
        "OLLAMA_NO_CLOUD": "1",
    })
    processes = []
    try:
        tags = MODEL_ORIGIN + "/api/tags"
        if not online(tags):
            processes.append(subprocess.Popen([ollama, "serve"], env=env, cwd=ROOT))
            for _ in range(30):
                if online(tags):
                    break
                if processes[-1].poll() is not None:
                    raise RuntimeError("Ollama failed to start.")
                time.sleep(1)
            else:
                raise RuntimeError("Ollama did not start on port 11434.")
        if args.setup:
            subprocess.run([ollama, "pull", MODEL], env=env, cwd=ROOT, check=True)
        with HTTP.open(tags, timeout=3) as response:
            downloaded = {m.get("name") for m in json.load(response).get("models", [])}
        if MODEL not in downloaded:
            parser.error(f"Local model missing. Run ollama pull {MODEL} or rerun with --setup.")

        # The backend's development logger displays only synthetic-demo OTPs;
        # never reuse this launcher for real accounts or remote access.
        boot = ("import logging,uvicorn; logging.basicConfig(level=logging.INFO);"
                "uvicorn.run('app.main:app', host='127.0.0.1', port=8000)")
        backend = subprocess.Popen([str(py), "-c", boot], env=env, cwd=ROOT)
        processes.append(backend)
        front = subprocess.Popen([node, str(vite), "--host", "127.0.0.1", "--port", "5173", "--strictPort"],
                                 env=env, cwd=FRONTEND)
        processes.append(front)
        for _ in range(40):
            if any(p.poll() is not None for p in (backend, front)):
                raise RuntimeError("CryptCare could not start; check the output above.")
            if online("http://127.0.0.1:8000/health") and online("http://127.0.0.1:5173/"):
                break
            time.sleep(0.5)
        else:
            raise RuntimeError("CryptCare did not become ready.")
        print("\nCryptCare demo: http://127.0.0.1:5173\nUse synthetic data only. Press Ctrl+C to stop.", flush=True)
        if not args.no_browser:
            webbrowser.open("http://127.0.0.1:5173")
        while backend.poll() is None and front.poll() is None:
            time.sleep(1)
    except KeyboardInterrupt:
        pass
    finally:
        for process in reversed(processes):
            if process.poll() is None:
                process.terminate()
        for process in reversed(processes):
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()


if __name__ == "__main__":
    run()
