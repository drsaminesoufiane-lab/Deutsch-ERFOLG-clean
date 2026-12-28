#!/usr/bin/env python3
"""Daily macOS producer. Safe to start at login or after waking from sleep."""
import argparse
import datetime as dt
import fcntl
import json
import os
from pathlib import Path
import subprocess
import sys
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[1]
LOCAL = ROOT / "local-audio"
BRANCH = "codex/exam-v8-audio-prep"
ENV = Path("/Users/phenix/.codex/worktrees/adler-ai/deutsch-erfolg-recuperation/.env.local")
LAME = Path("/Users/phenix/.codex/worktrees/hoeren-schreiben-sprechen-v8/deutsch-erfolg-recuperation/node_modules/lamejs/lame.all.js")
LABEL = "com.deutsch-erfolg.hoeren-b1-production"
GIT_STORE = LOCAL / "production-git"
PACIFIC = ZoneInfo("America/Los_Angeles")
FILES = ["cloudinary-references.json", "audio-quality.json", "playback-plans.json"]
VALIDATION_GATE = LOCAL / "recovery-validation.json"
ENVIRONMENT = {**os.environ, "PATH": "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin",
               "PYTHONDONTWRITEBYTECODE": "1", "PYTHONUNBUFFERED": "1",
               "GIT_DIR": str(GIT_STORE), "GIT_WORK_TREE": str(REPO), "HOME": str(Path.home())}

def command(args, capture=False):
    result = subprocess.run(args, cwd=REPO, env=ENVIRONMENT, check=False, text=True,
                            stdout=subprocess.PIPE if capture else None,
                            stderr=subprocess.PIPE if capture else None)
    if result.returncode:
        detail = (result.stderr or "").lower()
        reason = ("permission-denied" if "permission denied" in detail or "operation not permitted" in detail
                  else "not-a-repository" if "not a git repository" in detail
                  else "authentication" if "authentication" in detail or "could not read username" in detail
                  else "command-failed")
        raise OSError("Command " + Path(str(args[0])).name + " failed: " + reason)
    return result

def git(*args):
    return command(["git", *args], capture=True).stdout.strip()

def state():
    refs = json.loads((ROOT / "cloudinary-references.json").read_text())["assets"]
    manifest = json.loads((ROOT / "goethe-oesd-b1-manifest.json").read_text())["assets"]
    ledger = LOCAL / "request-ledger.json"
    entries = json.loads(ledger.read_text()) if ledger.exists() else []
    today = dt.datetime.now(PACIFIC).date()
    count = sum(dt.datetime.fromtimestamp(x["at"], PACIFIC).date() == today for x in entries)
    return {"complete": all(a["fingerprint"] in refs for a in manifest),
            "uploaded": len(refs), "total": len(manifest), "daily_calls": count}

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--check", action="store_true")
    a = p.parse_args()
    if git("branch", "--show-current") != BRANCH:
        raise SystemExit("Wrong branch; stopped")
    info = state()
    print(json.dumps(info), flush=True)
    if a.check:
        return
    LOCAL.mkdir(mode=0o700, exist_ok=True)
    with (LOCAL / "macos-runner.lock").open("a") as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            print("Another producer is running.", flush=True)
            return
        # Never commit or overwrite someone else's staged or modified files.
        if git("diff", "--cached", "--name-only"):
            raise SystemExit("Staged changes present; stopped")
        allowed = {"content-production/audio-preparation/" + name for name in FILES}
        dirty = set(git("diff", "--name-only").splitlines())
        if dirty - allowed:
            raise SystemExit("Unrelated tracked changes present; stopped")
        if not ENV.is_file() or not LAME.is_file():
            raise SystemExit("Required local configuration unavailable")
        # run_production handles partial turns, quota reservations and audio QA.
        # Recover completed local recordings even when the TTS budget is exhausted.
        # The queue reserves requests against the durable daily ledger before calling TTS.
        if not info["complete"]:
            gate = json.loads(VALIDATION_GATE.read_text()) if VALIDATION_GATE.exists() else None
            command([sys.executable, str(ROOT / "run_production.py"), "--run", "--daily", "8",
                     "--env-file", str(ENV), "--lame", str(LAME), *(["--single-track", "--validation-fingerprint", gate["fingerprint"]] if gate else [])])
            if gate:
                refs = json.loads((ROOT / "cloudinary-references.json").read_text())["assets"]
                if gate["fingerprint"] not in refs:
                    print("Validation de reprise en attente, production limitée.", flush=True)
                else:
                    VALIDATION_GATE.unlink()
                    print("Reprise validée par une nouvelle piste vérifiée et publiée.", flush=True)
        changed = set(git("diff", "--name-only").splitlines())
        if changed - allowed:
            raise SystemExit("Unexpected changes after production; stopped")
        if changed:
            command(["git", "add", "--", *sorted(changed)])
            command(["git", "commit", "-m", "Record validated Horen audio batch"])
            command(["git", "push", "origin", "HEAD:refs/heads/" + BRANCH])
        # A failed push can be safely retried at the next run, without force.
        elif git("rev-parse", "HEAD") != git("rev-parse", "refs/remotes/origin/" + BRANCH):
            command(["git", "push", "origin", "HEAD:refs/heads/" + BRANCH])
        # Synchronize metadata only, using the existing exclusive producer lock.
        # Fail closed and retry next run if the endpoint or network is unavailable.
        sync_config = json.loads((LOCAL / "catalog-sync-config.json").read_text())
        sync_env = {**ENVIRONMENT, **sync_config}
        sync_result = subprocess.run([sys.executable, str(ROOT / "sync_availability.py")],
                                     cwd=REPO, env=sync_env, capture_output=True, text=True)
        if sync_result.returncode:
            print("Synchronisation des métadonnées différée.", flush=True)
        else:
            print("Synchronisation des métadonnées terminée.", flush=True)
        final = state()
        print(json.dumps(final), flush=True)
        if final["complete"]:
            subprocess.run(["/bin/launchctl", "disable", "gui/" + str(os.getuid()) + "/" + LABEL],
                           capture_output=True, check=False)
            print("All tracks complete.", flush=True)

if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        # Do not print provider output, credentials or student content.
        safe = str(exc) if isinstance(exc, OSError) and str(exc).startswith("Command ") else type(exc).__name__
        raise SystemExit("Production stopped: " + safe) from None
