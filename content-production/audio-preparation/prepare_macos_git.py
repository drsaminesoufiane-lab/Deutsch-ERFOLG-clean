#!/usr/bin/env python3
"""Prepare a private Git store for launchd without accessing protected Downloads."""
import argparse
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[1]
STORE = ROOT / "local-audio/production-git"
BRANCH = "codex/exam-v8-audio-prep"

def run(args, cwd=REPO):
    return subprocess.run(["git", *args], cwd=cwd, check=True, text=True,
                          stdout=subprocess.PIPE, stderr=subprocess.PIPE).stdout.strip()

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--prepare", action="store_true")
    args = parser.parse_args()
    if not args.prepare:
        parser.error("Explicit --prepare required")
    if run(["branch", "--show-current"]) != BRANCH:
        raise SystemExit("Wrong branch")
    if run(["diff", "--name-only"]) or run(["diff", "--cached", "--name-only"]):
        raise SystemExit("Commit tracked changes before preparing the Git store")
    if STORE.exists():
        raise SystemExit("Git store already exists; inspect before replacing")
    remote = run(["remote", "get-url", "origin"])
    name, email = run(["config", "user.name"]), run(["config", "user.email"])
    STORE.parent.mkdir(mode=0o700, exist_ok=True)
    run(["clone", "--bare", "--single-branch", "--no-local", "--branch", BRANCH, str(REPO), str(STORE)])
    prefix = ["--git-dir", str(STORE), "--work-tree", str(REPO)]
    for key, value in (("core.bare", "false"), ("user.name", name), ("user.email", email),
                       ("remote.origin.url", remote), ("remote.origin.fetch", "+refs/heads/*:refs/remotes/origin/*")):
        run([*prefix, "config", key, value])
    run([*prefix, "read-tree", "HEAD"])
    # Establish the remote-tracking reference from the already verified local branch.
    run([*prefix, "update-ref", "refs/remotes/origin/" + BRANCH, "HEAD"])
    print("Private production Git store prepared.")

if __name__ == "__main__":
    try:
        main()
    except (OSError, subprocess.CalledProcessError):
        raise SystemExit("Git store preparation failed; inspect locally.") from None
