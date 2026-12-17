#!/usr/bin/env python3
"""Resumable, explicitly started B1 production. Default action is an offline plan."""
import argparse
import copy
import datetime as dt
import fcntl
import hashlib
import json
import os
from pathlib import Path
import subprocess
import time
import wave
from zoneinfo import ZoneInfo

from generate_one import LOCAL, MANIFEST, generate, read_key
from cloudinary_review import REFERENCES, sha, remote_exists, config, usage

ROOT = Path(__file__).resolve().parent
SAMPLE = "a5eaba76a75a3ee64f193313251ad38740493c2da9baee85ad7d0f5a3cc23a1f"
PACIFIC = ZoneInfo("America/Los_Angeles")
LEDGER = LOCAL / "request-ledger.json"

def write_json(path, data):
    tmp = path.with_suffix(".tmp")
    with tmp.open("w") as f:
        json.dump(data, f, indent=2)
        f.flush()
        os.fsync(f.fileno())
    tmp.chmod(0o600)
    os.replace(tmp, path)

def sample_approved():
    try:
        approval = json.loads((ROOT / "production-authorization.json").read_text())
        return (approval["state"] == "user-validated-technical-parameters"
                and approval["sha256"] == sha((LOCAL / (SAMPLE + ".mp3")).read_bytes()))
    except (OSError, KeyError, ValueError):
        return False

def request_count(asset):
    gen = asset["generation"]
    return len(gen["turns"]) if gen["method"] == "per-turn-pcm-assembly" else 1

def ledger_entries():
    entries = json.loads(LEDGER.read_text()) if LEDGER.exists() else []
    # Include attempts from the original single-track tool and interrupted runs.
    known = {row["attempt"] for row in entries}
    for path in LOCAL.rglob("*.attempt"):
        relative = str(path.relative_to(LOCAL))
        if relative not in known:
            entries.append({"at": path.stat().st_mtime, "attempt": relative})
    return entries

def reserve(attempt, daily, rpm, now=None):
    now = time.time() if now is None else now
    entries = ledger_entries()
    today = dt.datetime.fromtimestamp(now, PACIFIC).date()
    day_count = sum(dt.datetime.fromtimestamp(e["at"], PACIFIC).date() == today for e in entries)
    minute_count = sum(0 <= now - e["at"] < 60 for e in entries)
    if day_count >= daily:
        return "daily"
    if minute_count >= rpm:
        return "minute"
    entries.append({"at": now, "attempt": attempt})
    write_json(LEDGER, entries)
    return None

def turn_asset(asset, index):
    gen = asset["generation"]
    turn = gen["turns"][index]
    fp = hashlib.sha256((asset["fingerprint"] + ":" + str(index)).encode()).hexdigest()
    part = copy.deepcopy(asset)
    part["fingerprint"] = fp
    part["generation"]["voices"] = {turn["speaker"]: gen["voices"][turn["speaker"]]}
    part["generation"]["turns"] = [turn]
    return part

def assemble(paths, target):
    frames = []
    for path in paths:
        with wave.open(str(path), "rb") as wav:
            if (wav.getnchannels(), wav.getsampwidth(), wav.getframerate(), wav.getcomptype()) != (1, 2, 24000, "NONE"):
                raise ValueError("Unexpected turn format")
            frames.append(wav.readframes(wav.getnframes()))
    tmp = target.with_suffix(".assembling")
    try:
        with tmp.open("xb") as handle:
            with wave.open(handle, "wb") as out:
                out.setparams((1, 2, 24000, 0, "NONE", "not compressed"))
                out.writeframes((b"\0\0" * 5280).join(frames))
        tmp.chmod(0o600)
        os.link(tmp, target)
    finally:
        tmp.unlink(missing_ok=True)

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--run", action="store_true", help="send real TTS requests after sample approval")
    p.add_argument("--env-file", type=Path)
    p.add_argument("--lame", type=Path, help="existing lame.all.js")
    p.add_argument("--max-calls", type=int, default=1)
    p.add_argument("--daily", type=int, default=8)
    p.add_argument("--rpm", type=int, default=2)
    p.add_argument("--wait", action="store_true", help="wait for the next local minute window")
    args = p.parse_args()
    if not 1 <= args.max_calls <= 8 or not 1 <= args.daily <= 10 or not 1 <= args.rpm <= 3:
        p.error("Limits exceed free quota")
    assets = json.loads(MANIFEST.read_text())["assets"]
    refs = json.loads(REFERENCES.read_text())["assets"]
    pending = [a for a in assets if a["fingerprint"] not in refs
               and not (LOCAL / (a["fingerprint"] + ".mp3")).exists()]
    if not args.run:
        print(json.dumps({"tracks": len(assets), "pending_local_or_remote": len(pending),
                          "estimated_calls_for_pending": sum(map(request_count, pending)),
                          "sample_approved": sample_approved(), "daily_cap": args.daily,
                          "rpm_cap": args.rpm}, ensure_ascii=False))
        return
    if not sample_approved():
        p.error("Human approval of the validation sample is required")
    if not args.env_file or not args.lame or not args.lame.is_file():
        p.error("--env-file and an existing --lame are required")
    key = read_key(args.env_file)
    if not key:
        p.error("Gemini key unavailable")
    usage(*config(args.env_file))  # Refuse non-Free or nearly exhausted Cloudinary.
    LOCAL.mkdir(mode=0o700, exist_ok=True)
    # One local producer at a time, including reservations and requests.
    with (LOCAL / "production.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        calls = 0
        for asset in pending:
            fp = asset["fingerprint"]
            raw = LOCAL / (fp + ".wav")
            if not raw.exists():
                if remote_exists(fp, args.env_file):
                    raise SystemExit("Piste Cloudinary déjà présente sans référence locale : rapprocher avant génération.")
                if asset["generation"]["method"] == "per-turn-pcm-assembly":
                    folder = LOCAL / "turns" / fp
                    folder.mkdir(mode=0o700, parents=True, exist_ok=True)
                    pieces = [(turn_asset(asset, i), folder) for i in range(request_count(asset))]
                else:
                    pieces = [(asset, LOCAL)]
                paths = []
                for part, directory in pieces:
                    part_fp = part["fingerprint"]
                    wav = directory / (part_fp + ".wav")
                    attempt = directory / (part_fp + ".attempt")
                    if not wav.exists():
                        if attempt.exists():
                            # HTTP 429 explicitly rejects the request. Retry only after the
                            # Pacific quota reset, retaining the rejected attempt.
                            state=attempt.read_text().strip()
                            now=dt.datetime.now(PACIFIC).date()
                            previous=dt.datetime.fromtimestamp(attempt.stat().st_mtime,PACIFIC).date()
                            archived=list(directory.glob(part_fp+".rejected-*.attempt"))
                            if state=="HTTP 429" and previous<now and len(archived)<2:
                                attempt.rename(directory/(part_fp+".rejected-"+str(len(archived)+1)+".attempt"))
                            else:
                                raise SystemExit("Tentative incertaine ou quota non renouvelé : vérifier avant de reprendre.")
                        if calls >= args.max_calls:
                            print("Limite de cette exécution atteinte.")
                            return
                        attempt_name = str(attempt.relative_to(LOCAL))
                        reason = reserve(attempt_name, args.daily, args.rpm)
                        while reason == "minute" and args.wait:
                            recent = [e["at"] for e in ledger_entries() if 0 <= time.time() - e["at"] < 60]
                            time.sleep(max(1, min(recent) + 61 - time.time()) if recent else 1)
                            reason = reserve(attempt_name, args.daily, args.rpm)
                        if reason:
                            print("Quota local atteint :", reason, "— reprendre plus tard.")
                            return
                        calls += 1
                        generate(part, key, directory)
                    paths.append(wav)
                if len(pieces) > 1:
                    assemble(paths, raw)
            if not (LOCAL / (fp + ".mp3")).exists():
                words = sum(len(t["text"].split()) for t in asset["generation"]["turns"])
                subprocess.run(["node", str(ROOT / "finish_mp3.mjs"), str(raw),
                                str(LOCAL / (fp + ".mp3")), str(args.lame), str(words),
                                str(asset["generation"]["target_wpm"])], check=True)
                print("Piste prête pour écoute :", fp)
        print("Aucune autre piste à préparer.")
if __name__ == "__main__":
    try:
        main()
    except BlockingIOError:
        raise SystemExit("Une production locale est déjà en cours.") from None
