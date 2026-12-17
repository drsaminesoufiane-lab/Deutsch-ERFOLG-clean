#!/usr/bin/env python3
"""Strict structural and script-evidence validation for Goethe B1 Horen M01-M10."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).parent
EXPECTED = [10, 5, 7, 8]
LANGS = {"fr", "en", "ar"}
errors = []
seen = set()
total = tracks = 0

def norm(s):
    return " ".join(str(s).split())

def get_revision(package, skill):
    return next((r.get("content", {}) for r in package.get("revisions", []) if r.get("content", {}).get("skill") == skill), None)

for number in range(1, 11):
    path = ROOT / f"goethe-b1-modelltest-{number:02}-skills.json"
    if not path.exists():
        errors.append(f"M{number:02}: package absent")
        continue
    try:
        package = json.loads(path.read_text())
    except Exception as exc:
        errors.append(f"M{number:02}: invalid JSON: {exc}")
        continue
    hearing = get_revision(package, "hoeren")
    if not hearing:
        errors.append(f"M{number:02}: Horen revision absent")
        continue
    parts = hearing.get("parts", [])
    counts = [len(p.get("questions", [])) for p in parts]
    if counts != EXPECTED:
        errors.append(f"M{number:02}: expected {EXPECTED}, got {counts}")
    if len(parts) != 4:
        continue
    model_count = 0
    for index, part in enumerate(parts):
        label = f"M{number:02}/Teil {index+1}"
        script = part.get("audio_script", {})
        turns = script.get("turns", [])
        speakers = script.get("speakers", [])
        transcript = norm(part.get("audio_transcript", ""))
        if not turns or not speakers or not transcript:
            errors.append(f"{label}: missing script, speakers or transcript")
        speaker_names = {s.get("speaker") for s in speakers if isinstance(s, dict)}
        for turn in turns:
            if turn.get("speaker") not in speaker_names:
                errors.append(f"{label}: unconfigured speaker {turn.get('speaker')}")
            if norm(turn.get("text", "")) not in transcript:
                errors.append(f"{label}: turn is not verbatim in transcript")
        if not LANGS.issubset(part.get("audio_translations", {})):
            errors.append(f"{label}: missing transcript translation")
        if not LANGS.issubset(part.get("translations", {})):
            errors.append(f"{label}: missing instruction translations")
        if not script.get("gemini_generation_instruction"):
            errors.append(f"{label}: missing Gemini production instruction")
        storage = part.get("audio_storage", {})
        if storage.get("provider") != "Cloudinary" or storage.get("plan") != "FREE only" or storage.get("persist_audio_in_supabase") is not False:
            errors.append(f"{label}: Cloudinary FREE / no-Supabase policy missing")
        if part.get("audio_url") is not None:
            errors.append(f"{label}: draft unexpectedly contains an audio URL")
        listen_expected = [2, 1, 1, 2][index]
        if part.get("audio_exam", {}).get("listen_count") != listen_expected:
            errors.append(f"{label}: invalid listen count")
        for q in part.get("questions", []):
            qid = q.get("id", "")
            if not qid or qid in seen:
                errors.append(f"{label}: empty or duplicate question id {qid}")
            seen.add(qid)
            model_count += 1
            if not isinstance(q.get("answer"), int) or not q.get("why") or not q.get("evidence"):
                errors.append(f"{label}/{qid}: missing answer, explanation or evidence")
            options = q.get("options", [])
            if options and not (0 <= q["answer"] < len(options)):
                errors.append(f"{label}/{qid}: answer index out of range")
            if norm(q.get("evidence", "")) not in transcript:
                errors.append(f"{label}/{qid}: evidence not found verbatim in transcript")
            translations = q.get("translations", {})
            for lang in LANGS:
                item = translations.get(lang, {})
                if not item.get("prompt") or not item.get("why"):
                    errors.append(f"{label}/{qid}: missing {lang} prompt/explanation")
                if options and len(item.get("options", [])) != len(options):
                    errors.append(f"{label}/{qid}: missing {lang} options")
    if model_count != 30:
        errors.append(f"M{number:02}: expected 30 Horen questions, got {model_count}")
    total += model_count
    tracks += 4
    print(f"M{number:02}: {counts} = {model_count}; status={package.get('status')}")

print(f"TOTAL: {total}/300 Horen questions; {tracks}/40 script tracks")
if errors:
    print("VALIDATION FAILED")
    for error in errors:
        print("-", error)
    raise SystemExit(1)
print("VALIDATION PASSED: schema, translations, exact scripts/evidence, Gemini instructions, Cloudinary FREE metadata.")
