#!/usr/bin/env python3
"""Build a review-only Cloudinary production plan. No network or credentials used."""
import argparse
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
MODEL = "gemini-3.8-flash-lite-tts"
VOICE_ALIASES = {
    "de-natural-clear": "Kore", "de-natural-warm": "Sulafat",
    "de-natural-low": "Orus", "de-female-clear": "Kore",
    "de-female-natural": "Aoede", "de-female-warm": "Sulafat",
    "de-male-clear": "Charon", "de-male-warm": "Algieba",
    "de-male-calm": "Orus", "de-male-natural": "Orus",
}
FALLBACK = ["Kore", "Charon", "Sulafat", "Algieba", "Orus", "Aoede"]
def digest(value):
    data = json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(data.encode()).hexdigest()

def build():
    assets = {}
    for provider, folder in (("goethe", "de-original-skills-b1"), ("oesd", "de-original-skills-multi")):
        for number in range(1, 11):
            name = f"{provider}-b1-modelltest-{number:02}"
            path = ROOT / "content-production" / folder / f"{name}-skills.json"
            data = json.loads(path.read_text())
            hearing = next(r["content"] for r in data["revisions"] if r["content"]["skill"] == "hoeren")
            if len(hearing["parts"]) != 4:
                raise ValueError(f"{name}: expected four parts")
            for index, part in enumerate(hearing["parts"], 1):
                script = part["audio_script"]
                turns = [{"speaker": t["speaker"], "text": t["text"]} for t in script["turns"]]
                speakers = script["speakers"]
                if not turns or not 1 <= len(speakers) <= 4:
                    raise ValueError(f"{name}/{index}: unsupported speaker count")
                assigned, used = {}, set()
                for n, speaker in enumerate(speakers):
                    alias = speaker["voice"]
                    if alias not in VOICE_ALIASES:
                        raise ValueError(f"{name}/{index}: unknown voice alias {alias}")
                    voice = VOICE_ALIASES[alias]
                    if voice in used:
                        voice = next(v for v in FALLBACK if v not in used)
                    assigned[speaker["speaker"]] = voice
                    used.add(voice)
                if any(t["speaker"] not in assigned or not t["text"].strip() for t in turns):
                    raise ValueError(f"{name}/{index}: invalid turn")
                canonical = {"model": MODEL, "level": "b1", "target_wpm": 132,
                             "style": script.get("style", ""), "voices": assigned, "turns": turns}
                fingerprint = digest(canonical)
                reference = {"provider": provider, "package": name, "part": index}
                if fingerprint not in assets:
                    # The documented single-request mode supports two speakers.
                    # Three- and four-speaker tracks use separate turns and PCM assembly.
                    method = "single-request" if len(assigned) <= 2 else "per-turn-pcm-assembly"
                    assets[fingerprint] = {
                        "fingerprint": fingerprint, "state": "pending-human-review-and-generation",
                        "cloudinary": {"folder": "deutsch-erfolg/hoeren", "type": "authenticated",
                                       "resource_type": "video", "public_id": f"deutsch-erfolg/hoeren/{fingerprint}",
                                       "format": "mp3", "bitrate_kbps": 64, "sample_rate_hz": 24000, "channels": 1},
                        "generation": {"method": method, "estimated_requests": 1 if method == "single-request" else len(turns),
                                       **canonical},
                        "references": [],
                    }
                assets[fingerprint]["references"].append(reference)
    ordered = sorted(assets.values(), key=lambda a: a["references"][0]["package"] + f'/{a["references"][0]["part"]}')
    return {"schema_version": 1, "network_actions": False,
            "notice": "Review-only plan. Voices and audio require listening validation. No MP3 exists by virtue of this manifest.",
            "assets": ordered}

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="check the committed manifest without modifying it")
    args = parser.parse_args()
    result = build()
    serialized = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
    target = HERE / "goethe-oesd-b1-manifest.json"
    if args.check:
        if not target.exists() or target.read_text() != serialized:
            raise SystemExit("Manifest differs. Run prepare_manifest.py to regenerate locally.")
    else:
        target.write_text(serialized)
    assets = result["assets"]
    print(f'{len(assets)} unique tracks, {sum(len(a["references"]) for a in assets)} references, '
          f'{sum(a["generation"]["method"] == "per-turn-pcm-assembly" for a in assets)} tracks needing turn assembly')
if __name__ == "__main__":
    main()
