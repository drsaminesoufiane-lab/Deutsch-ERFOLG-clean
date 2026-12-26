#!/usr/bin/env python3
"""Verify the first Teil 1 cue boundaries with a non-TTS transcription request."""
import argparse
import base64
import hashlib
import io
import json
from pathlib import Path
import urllib.error
import urllib.request
import wave

from generate_one import LOCAL, MANIFEST, read_key
from playback_plan import cues
from review_audio import MODEL, words

ROOT = Path(__file__).resolve().parent
FP = "9938223c54c63077b86bdd64494bb368ec04f7ca660571da58b527bb88333adf"

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--run", action="store_true")
    parser.add_argument("--env-file", type=Path)
    args = parser.parse_args()
    if not args.run or not args.env_file:
        parser.error("Explicit --run and --env-file required")
    marker = LOCAL / (FP + ".cue-attempt")
    with marker.open("x") as f:
        f.write("submitted-or-uncertain")
    marker.chmod(0o600)
    asset = next(x for x in json.loads(MANIFEST.read_text())["assets"] if x["fingerprint"] == FP)
    turns = asset["generation"]["turns"]
    raw = LOCAL / (FP + ".wav")
    segments, _ = cues(raw, turns)
    with wave.open(str(raw), "rb") as w:
        if (w.getnchannels(), w.getsampwidth(), w.getframerate()) != (1, 2, 24000):
            raise ValueError("Unexpected PCM")
        data = w.readframes(w.getnframes())
    parts = [{"text": "Transkribiere jeden der fünf getrennten deutschen Audioausschnitte wortgetreu. "
                      "Antworte als JSON mit einem Feld transcripts, einer Liste mit fünf Strings, "
                      "in derselben Reihenfolge wie die Audios. Schreibe Zahlen als Wörter."}]
    for i, seg in enumerate(segments):
        start, end = round(seg["start"] * 24000), round(seg["end"] * 24000)
        buf = io.BytesIO()
        with wave.open(buf, "wb") as w:
            w.setparams((1, 2, 24000, 0, "NONE", "not compressed"))
            w.writeframes(data[2*start:2*end])
        parts.extend([{"text": "Ausschnitt " + str(i+1)},
                      {"inlineData": {"mimeType": "audio/wav",
                                      "data": base64.b64encode(buf.getvalue()).decode()}}])
    key = read_key(args.env_file)
    if not key:
        raise ValueError("Gemini key unavailable")
    payload = {"contents": [{"role": "user", "parts": parts}],
               "generationConfig": {"temperature": 0, "responseMimeType": "application/json"}}
    request = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent",
        data=json.dumps(payload).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": key}, method="POST")
    try:
        with urllib.request.urlopen(request, timeout=180) as response:
            body = json.load(response)
    except urllib.error.HTTPError as exc:
        marker.write_text("HTTP " + str(exc.code))
        raise SystemExit("Transcription indisponible, aucune relance automatique.") from None
    result = json.loads("".join(p.get("text", "") for p in body["candidates"][0]["content"]["parts"]))
    transcripts = result["transcripts"]
    scores = [words(t["text"]) == words(s) for t, s in zip(turns, transcripts)]
    print(json.dumps({"segments": len(transcripts), "exact_normalized_matches": sum(scores)}))
    if len(transcripts) != 5 or not all(scores):
        (LOCAL / (FP + ".cue-review.json")).write_text(json.dumps(result, ensure_ascii=False))
        raise SystemExit("Repères à vérifier manuellement, aucun repère publié.")
    raw_seconds = len(data) / 48000
    final_seconds = sum(len(t["text"].split()) for t in turns) * 60 / asset["generation"]["target_wpm"]
    scale = final_seconds / raw_seconds
    output = {"sha256": hashlib.sha256((LOCAL / (FP + ".mp3")).read_bytes()).hexdigest(),
              "basis": "silence-boundaries-and-independent-transcription",
              "segments": [{"start": round(s["start"]*scale, 3), "end": round(s["end"]*scale, 3)} for s in segments]}
    (ROOT / "verified-cues.json").write_text(json.dumps({FP: output}, indent=2) + "\n")

if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError):
        raise SystemExit("Vérification interrompue, aucun nouvel appel automatique.") from None
