#!/usr/bin/env python3
"""Install the per-user launch agent; run only with explicit local authorization."""
import argparse
import os
from pathlib import Path
import plistlib
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
LABEL = "com.deutsch-erfolg.hoeren-b1-production"
TARGET = Path.home() / "Library/LaunchAgents" / (LABEL + ".plist")
LOG = ROOT / "local-audio/macos-production.log"

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--install", action="store_true")
    a = p.parse_args()
    if sys.platform != "darwin" or not a.install:
        p.error("macOS and explicit --install required")
    if TARGET.exists():
        old = plistlib.loads(TARGET.read_bytes())
        if old.get("Label") != LABEL or old.get("ProgramArguments", [None, None])[1] != str(ROOT/"macos_production_runner.py"):
            raise SystemExit("Existing unrelated agent; stopped.")
    subprocess.run(["/usr/bin/python3", str(ROOT/"macos_production_runner.py"), "--check"], check=True)
    LOG.parent.mkdir(mode=0o700, exist_ok=True)
    TARGET.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    data = {"Label": LABEL, "ProgramArguments": ["/usr/bin/python3", str(ROOT/"macos_production_runner.py")],
            "RunAtLoad": True, "StartInterval": 3600,
            "StartCalendarInterval": {"Hour": 10, "Minute": 15},
            "ProcessType": "Background", "StandardOutPath": str(LOG), "StandardErrorPath": str(LOG),
            "EnvironmentVariables": {"PYTHONDONTWRITEBYTECODE": "1",
                                    "PATH": "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"}}
    domain = "gui/" + str(os.getuid())
    if TARGET.exists():
        subprocess.run(["/bin/launchctl", "bootout", domain, str(TARGET)], capture_output=True, check=False)
    tmp = TARGET.with_suffix(".tmp")
    with tmp.open("wb") as f:
        plistlib.dump(data, f)
    tmp.chmod(0o600)
    os.replace(tmp, TARGET)
    subprocess.run(["/bin/launchctl", "enable", domain + "/" + LABEL], check=True)
    subprocess.run(["/bin/launchctl", "bootstrap", domain, str(TARGET)], check=True)
    subprocess.run(["/bin/launchctl", "kickstart", domain + "/" + LABEL], check=True)
    print("LaunchAgent installed and started for this macOS user.")

if __name__ == "__main__":
    main()
