#!/usr/bin/env python3
"""One resumable, quota-limited production batch; no student systems are contacted."""
import argparse
import fcntl
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import time

ROOT=Path(__file__).resolve().parent
LOCAL=ROOT/"local-audio"
REFS=ROOT/"cloudinary-references.json"
MANIFEST=ROOT/"goethe-oesd-b1-manifest.json"

def command(args):
    return subprocess.run([sys.executable,str(ROOT/args[0]),*map(str,args[1:])],
                          cwd=ROOT,env={**os.environ,"PYTHONDONTWRITEBYTECODE":"1"},check=False)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--run",action="store_true")
    p.add_argument("--env-file",type=Path)
    p.add_argument("--lame",type=Path)
    p.add_argument("--daily",type=int,default=8)
    p.add_argument("--single-track",action="store_true")
    p.add_argument("--validation-fingerprint")
    a=p.parse_args()
    if not a.run or not a.env_file or not a.lame:
        p.error("Explicit --run, --env-file and --lame required")
    if not 1<=a.daily<=8:
        p.error("Daily budget must be 1–8")
    assets=json.loads(MANIFEST.read_text())["assets"]
    LOCAL.mkdir(mode=0o700,exist_ok=True)
    lock=(LOCAL/"batch.lock").open("a")
    try: fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
    except BlockingIOError: raise SystemExit("Un lot est déjà en cours.") from None
    # Recover and publish any completed recordings before requesting more.
    process_ready(a.env_file,assets)
    if a.validation_fingerprint:
        refs=json.loads(REFS.read_text())["assets"]
        # An existing MP3 awaiting review must not trigger a different generation.
        if a.validation_fingerprint in refs or (LOCAL/(a.validation_fingerprint+".mp3")).exists():
            print("Validation de reprise traitée sans nouvelle génération.",flush=True)
            subprocess.run([sys.executable,str(ROOT/"playback_plan.py"),"--write"],check=True)
            subprocess.run([sys.executable,str(ROOT/"export_quality.py")],check=True)
            return
    result=command(["produce_queue.py","--run","--env-file",a.env_file,"--lame",a.lame,
                    "--daily",a.daily,"--rpm",2,"--max-calls",a.daily,"--wait",*(["--single-track"] if a.single_track else []),
                    *(["--only-fingerprint",a.validation_fingerprint] if a.validation_fingerprint else [])])
    if result.returncode:
        print("Génération interrompue. Les prises existantes restent conservées.",flush=True)
    process_ready(a.env_file,assets)
    subprocess.run([sys.executable,str(ROOT/"playback_plan.py"),"--write"],check=True)
    subprocess.run([sys.executable,str(ROOT/"export_quality.py")],check=True)
    # Optional metadata-only synchronization. Without explicit configuration this is a no-op.
    # A failed sync is retried on the next run without regenerating audio.
    from sync_availability import sync
    result_sync=sync()
    print(json.dumps({"catalog_sync": result_sync}),flush=True)
    refs=json.loads(REFS.read_text())["assets"]
    print(json.dumps({"verified_remote":len(refs),"total":len(assets),
                      "remaining":len(assets)-len(refs)},ensure_ascii=False),flush=True)
    if result.returncode or result_sync["pending"]: raise SystemExit(1)

def process_ready(env_file,assets):
    refs=json.loads(REFS.read_text())["assets"]
    uploaded=0;held=0
    for asset in assets:
        fp=asset["fingerprint"]
        if fp in refs or not (LOCAL/(fp+".mp3")).is_file(): continue
        if asset["references"][0]["part"] == 1:
            cues=LOCAL/(fp+".cues.json")
            verified=ROOT/"verified-cues.json"
            known=json.loads(verified.read_text()) if verified.exists() else {}
            cue=json.loads(cues.read_text()) if cues.exists() else known.get(fp, {})
            digest=hashlib.sha256((LOCAL/(fp+".mp3")).read_bytes()).hexdigest()
            if cue.get("sha256") != digest or len(cue.get("segments", [])) != 5:
                held+=1
                print("Repères de lecture à vérifier :",fp,flush=True)
                continue
        qa=LOCAL/(fp+".qa.json")
        # Technical checks and exact evidence matching are required before upload.
        r=command(["review_audio.py","--fingerprint",fp,"--env-file",env_file])
        if r.returncode:
            held+=1
            print("Piste réservée à une réécoute :",fp,flush=True)
            continue
        r=command(["cloudinary_review.py","upload","--fingerprint",fp,"--env-file",env_file])
        if r.returncode:
            raise SystemExit("Cloudinary upload stopped; no automatic overwrite.")
        uploaded+=1
    print(json.dumps({"uploaded_this_batch":uploaded,"held_for_review":held},ensure_ascii=False),flush=True)
if __name__=="__main__":main()
