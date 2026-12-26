#!/usr/bin/env python3
"""Export the supplied Lesen Teil 3 variants for the V8 draft library, offline."""
import argparse
import json
from pathlib import Path
import unicodedata
import re
from reading_groups import GROUPS

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "exports" / "lesen-teil-3"
BATCH = ROOT.parent / "de-original-skills-multi" / "telc-b1-import-drafts.json"
OPEN = ROOT / "exports" / "telc-b1-modelltest-01-open-skills.json"
LANGS = ("fr", "en", "ar")
NO_MATCH = {"fr": "Aucune annonce", "en": "No matching advertisement", "ar": "لا يوجد إعلان مناسب"}

def slug(value):
    return re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode().lower()).strip("-")

def export(source):
    name = source["title"]
    key = "telc-b1-lesen-teil3-" + slug(name)
    ads = source["ads"]
    ids = [ad["id"] for ad in ads] + ["X"]
    if len(set(ids)) != len(ids):
        raise ValueError("Duplicate advertisement IDs")
    by_id = {ad["id"]: ad for ad in ads}
    questions = []
    for situation in source["situations"]:
        number = str(situation["id"])
        correct = source["correct"][number]
        explanation = source["explanations"][number]
        translations = {
            lang: {"prompt": situation[lang], "options": ids[:-1] + [NO_MATCH[lang]],
                   "why": explanation[lang]}
            for lang in LANGS
        }
        questions.append({
            "id": key + "-" + number.zfill(2),
            "prompt": situation["de"], "options": ids[:-1] + ["Keine passende Anzeige"],
            "answer": ids.index(correct), "unique": True, "none": len(ids) - 1, "why": explanation["de"], "weight": 0.5,
            # X has no positive quotation. Its explanation names the missing detail.
            "evidence": by_id[correct]["text"] if correct != "X" else "",
            "translations": translations, "response_type": "choice",
        })
    instruction = "Lesen Sie die Situationen 1–10 und die Anzeigen A–L. Welche Anzeige passt? Jede Anzeige darf nur einmal gewählt werden. Wenn keine Anzeige passt, wählen Sie X."
    translated_instruction = {
        "fr": "Lisez les situations 1 à 10 et les annonces A à L. Quelle annonce convient ? Chaque annonce ne peut être choisie qu’une fois. Si aucune ne convient, choisissez X.",
        "en": "Read situations 1–10 and advertisements A–L. Which advertisement fits? Each advertisement may be selected only once. Choose X if none fits.",
        "ar": "اقرأ المواقف من 1 إلى 10 والإعلانات من A إلى L. أي إعلان يناسب كل موقف؟ لا يجوز اختيار كل إعلان إلا مرة واحدة. اختر X إن لم يناسب أي إعلان."
    }
    part = {"title": "Lesen · Teil 3", "instruction": instruction,
            "texts": [{"title": ad["id"] + " · " + ad["title"], "body": ad["text"]} for ad in ads],
            "translations": {lang: {"instruction": translated_instruction[lang],
                "titles": [ad["id"] + " · " + ad["title"] for ad in ads],
                "texts": [ad[lang] for ad in ads]} for lang in LANGS},
            "questions": questions}
    return {"package_id": key, "status": "draft-editorial-review",
            "editorial_note": "Source transmise, annonces condensées. Vérifier les détails discriminants et les réponses X avant publication. Teil isolé, à associer au catalogue sans remplacer un sujet existant.",
            "revisions": [{"model": key, "providers": ["telc"], "level": "b1", "free_access": False,
               "content": {"title": "telc B1 · Lesen Teil 3 · " + name, "minutes": 15, "pass": 60,
                           "skill": "lesen", "parts": [part]}}]}

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    expected = {}
    grouped = set(GROUPS)
    if len(grouped) != 10: raise ValueError("Duplicate group sources")
    for source_path in sorted((ROOT / "lesen-teil-3").glob("*.json")):
        doc = export(json.loads(source_path.read_text()))
        expected[doc["package_id"] + ".json"] = json.dumps(doc, ensure_ascii=False, indent=2) + "\n"
    revisions = [export(json.loads(p.read_text()))["revisions"][0]
                 for p in sorted((ROOT / "lesen-teil-3").glob("*.json")) if p.stem not in grouped]
    if len(revisions) != len(expected) - len(grouped): raise ValueError("Missing named source")
    models = [revision["model"] for revision in revisions]
    if len(set(models)) != len(models):
        raise ValueError("Duplicate model identifiers in batch")
    batch = json.dumps({"status": "draft-editorial-review", "revisions": revisions}, ensure_ascii=False, indent=2) + "\n"
    if args.check:
        if not BATCH.exists() or BATCH.read_text() != batch:
            raise SystemExit("Batch differs from sources")
        actual = {p.name: p.read_text() for p in OUTPUT.glob("*.json")}
        if actual != expected:
            raise SystemExit("Export differs from source")
    else:
        OUTPUT.mkdir(parents=True, exist_ok=True)
        BATCH.write_text(batch)
        for filename, text in expected.items():
            (OUTPUT / filename).write_text(text)
    print(f"{len(expected)} draft packages, {sum(len(json.loads(x)['revisions'][0]['content']['parts'][0]['questions']) for x in expected.values())} questions")

if __name__ == "__main__":
    main()
