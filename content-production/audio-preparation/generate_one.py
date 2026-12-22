#!/usr/bin/env python3
"""Generate one requested track. Never retries a possibly submitted request."""
import argparse
import base64
import json
import os
import socket
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MANIFEST = ROOT / "goethe-oesd-b1-manifest.json"
LOCAL = ROOT / "local-audio"

def read_key(env_file):
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if key:
        return key
    for line in env_file.read_text().splitlines():
        if line.strip().startswith("GEMINI_API_KEY="):
            key = line.split("=", 1)[1].strip().strip("'\\\"")
    return key

def payload(asset):
    gen = asset["generation"]
    voices = gen["voices"]
    if len(voices) > 2:
        raise ValueError("Three voices require a separately reviewed turn assembly")
    content = []
    for t in gen["turns"]:
        meta = {"type": "speech_metadata", "style": gen.get("style") or "Deutsch, natürlich und deutlich"}
        if len(voices) > 1:
            meta["speaker"] = t["speaker"]
        content.append({"type": "text", "text": t["text"], "annotations": [meta]})
    config = ([{"voice": next(iter(voices.values()))}] if len(voices) == 1 else
              {"speakers": [{"speaker": s, "voice": v} for s, v in voices.items()]})
    return {"model": gen["model"], "input": [{"type": "user_input", "content": content}],
            "response_format": {"type": "audio", "mime_type": "audio/wav"},
            "generation_config": {"speech_config": config}}

def generate(asset, key, directory=LOCAL):
    fingerprint = asset["fingerprint"]
    directory.mkdir(mode=0o700, parents=True, exist_ok=True)
    raw = directory / (fingerprint + ".wav")
    receipt = directory / (fingerprint + ".json")
    attempt = directory / (fingerprint + ".attempt")
    if raw.exists():
        print("Audio local déjà présent, aucune requête envoyée.")
        return
    data = json.dumps(payload(asset), ensure_ascii=False).encode()
    # A crash or timeout after submission must not cause a silent duplicate request.
    with attempt.open("x") as f:
        f.write("submitted-or-uncertain; inspect before retrying\\n")
    request = urllib.request.Request(
        "https://generativelanguage.googleapis.com/v1beta/interactions",
        data=data, headers={"x-goog-api-key": key, "Content-Type": "application/json"}, method="POST")
    started = time.monotonic()
    try:
        with urllib.request.urlopen(request, timeout=90) as response:
            result = json.load(response)
    except urllib.error.HTTPError as exc:
        attempt.write_text("HTTP "+str(exc.code)+"\n")
        print("Gemini HTTP", exc.code, "— aucune relance automatique.")
        raise SystemExit(1) from None
    except (TimeoutError, socket.timeout):
        attempt.write_text("timeout-uncertain\n")
        print("Délai Gemini dépassé, reprise différée et plafonnée.")
        raise SystemExit(1) from None
    except urllib.error.URLError as exc:
        if isinstance(exc.reason, (TimeoutError, socket.timeout)):
            attempt.write_text("timeout-uncertain\n")
            print("Délai Gemini dépassé, reprise différée et plafonnée.")
            raise SystemExit(1) from None
        print("Connexion Gemini indisponible ; tentative conservée.")
        raise SystemExit(1) from None
    except (OSError, ValueError) as exc:
        print("Réponse Gemini indisponible", type(exc).__name__, "— vérifier avant toute relance.")
        raise SystemExit(1) from None
    blocks = [c for step in result.get("steps", []) if step.get("type") == "model_output"
              for c in step.get("content", []) if c.get("type") == "audio" and c.get("data")]
    if not blocks:
        raise SystemExit("Gemini n'a pas renvoyé d'audio. Vérifier avant toute relance.")
    audio = base64.b64decode(blocks[-1]["data"], validate=True)
    if audio[:4] != b"RIFF" or audio[8:12] != b"WAVE":
        raise SystemExit("Format audio inattendu. Vérifier avant toute relance.")
    for path, content in ((raw, audio), (receipt, json.dumps({
        "fingerprint": fingerprint, "model": asset["generation"]["model"],
        "elapsed_seconds": round(time.monotonic() - started, 2),
        "usage": result.get("usage"), "state": "pending-listening-review"
    }, ensure_ascii=False, indent=2).encode())):
        with path.open("xb") as f:
            f.write(content)
        path.chmod(0o600)
    print("WAV enregistré localement pour écoute, sans publication.")

if __name__ == "__main__":
    raise SystemExit("Utiliser produce_queue.py pour respecter la validation et les quotas.")
