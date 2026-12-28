#!/usr/bin/env python3
"""Send validated metadata only. Disabled unless both endpoint and secret are explicitly configured."""
import hashlib
import hmac
import json
import os
from pathlib import Path
import time
import urllib.error
import urllib.request
import tempfile

ROOT = Path(__file__).resolve().parent

def payloads(root=ROOT):
    read = lambda name: json.loads((root / name).read_text())["assets"]
    refs, quality = read("cloudinary-references.json"), read("audio-quality.json")
    for asset in json.loads((root / "goethe-oesd-b1-manifest.json").read_text())["assets"]:
        fp = asset["fingerprint"]
        if fp not in refs or fp not in quality:
            continue
        ref, qa = refs[fp], quality[fp]
        if qa.get("state") != "automated-approved" or qa.get("sha256") != ref.get("sha256"):
            continue
        if ref.get("references") != asset["references"]:
            raise ValueError("Reference mismatch")
        yield {"fingerprint": fp, "generation": asset["generation"], "quality": qa,
               "reference": {k: ref[k] for k in ("public_id", "asset_id", "version", "resource_type",
                                                  "type", "format", "sha256", "bytes")},
               "links": asset["references"]}

def send(payload, endpoint, secret):
    if not endpoint.startswith("https://") or len(secret) < 32:
        raise ValueError("HTTPS and a dedicated secret of at least 32 characters are required")
    body = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode()
    stamp = str(int(time.time()))
    signature = hmac.new(secret.encode(), stamp.encode() + b"." + body, hashlib.sha256).hexdigest()
    req = urllib.request.Request(endpoint, data=body, method="POST", headers={
        "Content-Type": "application/json", "X-DE-Timestamp": stamp, "X-DE-Signature": signature})
    # Do not follow redirects with signed credentials.
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *args, **kwargs):
            return None
    with urllib.request.build_opener(NoRedirect).open(req, timeout=90) as res:
        return json.load(res)

def sync(root=ROOT):
    endpoint, secret = os.environ.get("DE_HEARING_SYNC_URL"), os.environ.get("DE_HEARING_SYNC_SECRET")
    if not endpoint or not secret:
        return {"enabled": False, "sent": 0, "pending": 0}
    # Durable local receipt cache contains hashes only; a changed manifest is sent again.
    ledger_path = root / "local-audio" / "catalog-sync-ledger.json"
    try:
        ledger = json.loads(ledger_path.read_text()) if ledger_path.exists() else {}
    except (OSError, ValueError):
        ledger = {}
    sent = pending = 0
    for payload in payloads(root):
        digest = hashlib.sha256((endpoint + "\0" + json.dumps(payload, sort_keys=True, ensure_ascii=False)).encode()).hexdigest()
        if ledger.get(payload["fingerprint"]) == digest:
            continue
        try:
            send(payload, endpoint, secret)
            sent += 1
            ledger[payload["fingerprint"]] = digest
            ledger_path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
            fd, name = tempfile.mkstemp(dir=ledger_path.parent)
            try:
                with os.fdopen(fd, "w") as f:
                    json.dump(ledger, f, sort_keys=True)
                os.replace(name, ledger_path)
            finally:
                if os.path.exists(name): os.unlink(name)
        except (OSError, ValueError, urllib.error.URLError):
            # Retry on the next scheduled run. The server operation is idempotent.
            pending += 1
    return {"enabled": True, "sent": sent, "pending": pending}

if __name__ == "__main__":
    result = sync()
    print(json.dumps(result))
    if result["pending"]:
        raise SystemExit(1)
