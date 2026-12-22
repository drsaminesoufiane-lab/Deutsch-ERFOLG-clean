#!/usr/bin/env python3
"""Private Cloudinary review/upload utility. Never reads or writes Supabase."""
import argparse
import base64
import hashlib
import json
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
LOCAL = ROOT / "local-audio"
MANIFEST = ROOT / "goethe-oesd-b1-manifest.json"
REFERENCES = ROOT / "cloudinary-references.json"

def sha(data):
    return hashlib.sha256(data).hexdigest()

def env_value(path, name):
    if os.environ.get(name):
        return os.environ[name].strip()
    for line in path.read_text().splitlines():
        if line.strip().startswith(name + "="):
            return line.split("=", 1)[1].strip().strip("'\\\"")
    return ""

def config(path):
    u = urllib.parse.urlparse(env_value(path, "CLOUDINARY_URL"))
    if u.scheme != "cloudinary" or not u.hostname or not u.username or not u.password:
        raise ValueError("Cloudinary configuration unavailable")
    return u.hostname, urllib.parse.unquote(u.username), urllib.parse.unquote(u.password)

def request(url, method="GET", headers=None, data=None):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, method=method, headers=headers or {}, data=data), timeout=60) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        raise RuntimeError("Cloudinary HTTP " + str(e.code)) from None
    except OSError:
        raise RuntimeError("Cloudinary connection unavailable; inspect before retry") from None

def auth(key, secret):
    return {"Authorization": "Basic " + base64.b64encode((key + ":" + secret).encode()).decode()}

def usage(cloud, key, secret):
    data = json.loads(request("https://api.cloudinary.com/v1_1/" + cloud + "/usage", headers=auth(key, secret)))
    if data.get("plan", "").lower() != "free":
        raise ValueError("Cloudinary plan is not confirmed Free")
    credits = data.get("credits", {})
    if not isinstance(credits.get("usage"), (int, float)) or not isinstance(credits.get("limit"), (int, float)):
        raise ValueError("Cloudinary credits unavailable")
    if credits["usage"] + 1 >= min(25, credits["limit"]):
        raise ValueError("Cloudinary Free credit reserve reached")
    return {"plan": "Free", "used": credits["usage"], "limit": credits["limit"]}

def load():
    return json.loads(MANIFEST.read_text())["assets"]

def read_refs():
    return json.loads(REFERENCES.read_text()) if REFERENCES.exists() else {"assets": {}}

def write_refs(value):
    tmp = REFERENCES.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")
    os.replace(tmp, REFERENCES)

def public_id(fp):
    if not re.fullmatch(r"[a-f0-9]{64}", fp):
        raise ValueError("Invalid fingerprint")
    return "deutsch-erfolg/hoeren/" + fp

def remote_exists(fp, env_file):
    cloud, key, secret = config(env_file)
    identity = urllib.parse.quote(public_id(fp), safe="")
    endpoint = "https://api.cloudinary.com/v1_1/" + cloud + "/resources/video/authenticated/" + identity
    try:
        request(endpoint, headers=auth(key, secret))
        return True
    except RuntimeError as e:
        if str(e) == "Cloudinary HTTP 404":
            return False
        raise

def signed_download(cloud, secret, identity, version):
    tail = "v" + str(version) + "/" + identity + ".mp3"
    sig = base64.urlsafe_b64encode(hashlib.sha1((tail + secret).encode()).digest()).decode().rstrip("=")[:8]
    return request("https://res.cloudinary.com/" + cloud + "/video/authenticated/s--" + sig + "--/" + tail)

def approve(fp, note):
    if not note.strip():
        raise ValueError("Human review note required")
    if not any(a["fingerprint"] == fp for a in load()):
        raise ValueError("Unknown fingerprint")
    mp3 = LOCAL / (fp + ".mp3")
    if not mp3.is_file():
        raise ValueError("Local MP3 missing")
    receipt = {"fingerprint": fp, "sha256": sha(mp3.read_bytes()), "review_note": note,
               "reviewed_at": int(time.time()), "state": "human-approved"}
    target = LOCAL / (fp + ".approval.json")
    with target.open("x") as f:
        json.dump(receipt, f, ensure_ascii=False, indent=2)
    target.chmod(0o600)

def upload(fp, env_file):
    asset = next((a for a in load() if a["fingerprint"] == fp), None)
    if not asset:
        raise ValueError("Unknown fingerprint")
    identity = public_id(fp)
    mp3 = (LOCAL / (fp + ".mp3")).read_bytes()
    approvals = [LOCAL / (fp + ".approval.json"), LOCAL / (fp + ".qa.json")]
    valid = False
    for path in approvals:
        if path.exists():
            approval = json.loads(path.read_text())
            if approval.get("state") in ("human-approved", "automated-approved") and approval.get("sha256") == sha(mp3):
                valid = True
    if not valid:
        raise ValueError("Approval missing or MP3 changed")
    cloud, key, secret = config(env_file)
    usage(cloud, key, secret)
    refs = read_refs()
    if fp in refs["assets"]:
        print("Référence déjà enregistrée, aucun envoi.")
        return
    endpoint = "https://api.cloudinary.com/v1_1/" + cloud
    detail = endpoint + "/resources/video/authenticated/" + urllib.parse.quote(identity, safe="")
    try:
        remote = json.loads(request(detail, headers=auth(key, secret)))
    except RuntimeError as e:
        if str(e) != "Cloudinary HTTP 404":
            raise
        remote = None
    if remote:
        if sha(signed_download(cloud, secret, identity, remote["version"])) != sha(mp3):
            raise ValueError("Remote file differs; no overwrite")
    else:
        boundary = "dehoeren-" + fp[:24]
        fields = {"public_id": identity, "asset_folder": "deutsch-erfolg/hoeren",
                  "type": "authenticated", "overwrite": "false", "unique_filename": "false",
                  "timestamp": str(int(time.time()))}
        # Upload API signatures exclude the file and API key.
        canonical = "&".join(name + "=" + fields[name] for name in sorted(fields))
        signature = hashlib.sha1((canonical + secret).encode()).hexdigest()
        fields.update({"api_key": key, "signature": signature})
        parts = []
        for name, value in fields.items():
            parts.append(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"" + name + "\"\r\n\r\n" + value + "\r\n").encode())
        parts.append(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"file\"; filename=\"hearing.mp3\"\r\nContent-Type: audio/mpeg\r\n\r\n").encode() + mp3 + b"\r\n")
        parts.append(("--" + boundary + "--\r\n").encode())
        headers = {"Content-Type": "multipart/form-data; boundary=" + boundary}
        remote = json.loads(request(endpoint + "/video/upload", "POST", headers, b"".join(parts)))
    if remote.get("public_id") != identity or remote.get("type") != "authenticated" or int(remote.get("bytes", -1)) != len(mp3):
        raise ValueError("Cloudinary response integrity mismatch; inspect before retry")
    if sha(signed_download(cloud, secret, identity, remote["version"])) != sha(mp3):
        raise ValueError("Cloudinary download checksum mismatch")
    refs["assets"][fp] = {"public_id": identity, "asset_id": remote.get("asset_id"), "version": remote["version"],
                          "resource_type": "video", "type": "authenticated", "format": "mp3",
                          "sha256": sha(mp3), "bytes": len(mp3), "references": asset["references"]}
    write_refs(refs)
    print("MP3 validé et enregistré sur Cloudinary, empreinte vérifiée.")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["status", "approve", "upload"])
    parser.add_argument("--fingerprint")
    parser.add_argument("--note", default="")
    parser.add_argument("--env-file", type=Path)
    args = parser.parse_args()
    try:
        if args.action == "status":
            if not args.env_file: parser.error("--env-file required")
            print(json.dumps(usage(*config(args.env_file))))
        elif not args.fingerprint:
            parser.error("--fingerprint required")
        elif args.action == "approve":
            approve(args.fingerprint, args.note)
            print("Validation humaine enregistrée localement.")
        else:
            if not args.env_file: parser.error("--env-file required")
            upload(args.fingerprint, args.env_file)
    except (ValueError, RuntimeError, OSError, KeyError, json.JSONDecodeError) as e:
        parser.exit(1, "Opération arrêtée sans relance automatique. Vérifier les fichiers et le service.\n")

if __name__ == "__main__":
    main()
