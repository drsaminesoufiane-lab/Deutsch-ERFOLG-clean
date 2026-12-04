#!/usr/bin/env python3
"""Non-destructive structural/pedagogical contract checks for DE Original Lesen B1."""
from __future__ import annotations

import hashlib
import json
import re
import sys
import unicodedata
from pathlib import Path

LOCALES = ("fr", "en", "ar")
PART_COUNTS = (6, 6, 7, 7, 4)
OPTION_COUNTS = (2, 3, 11, 2, 3)


def valid_instruction_locale(lang: str, value: str) -> bool:
    if lang == "fr":
        return value.lstrip().startswith("Lisez ")
    if lang == "en":
        return value.lstrip().startswith("Read ")
    if lang == "ar":
        return any("\u0600" <= char <= "\u06ff" for char in value)
    return True


def fail(where: str, message: str) -> None:
    raise ValueError(f"{where}: {message}")


def norm(value: str) -> str:
    value = unicodedata.normalize("NFKC", value).casefold()
    return re.sub(r"\s+", " ", value).strip()


def load(path: Path):
    data = json.loads(path.read_text(encoding="utf-8"))
    docs = data if isinstance(data, list) else [data]
    return docs


def validate(doc: dict, path: Path, known_models: set[str], content_hashes: set[str]):
    where = f"{path.name}/{doc.get('model', '?')}"
    required = {"model", "providers", "level", "free_access", "content"}
    if not isinstance(doc, dict) or not required <= doc.keys():
        fail(where, f"champs racine requis: {sorted(required)}")
    if doc["level"] != "b1" or doc["providers"] not in (["goethe"], ["oesd"]):
        fail(where, "level doit être b1 avec un seul provider goethe ou oesd")
    if not isinstance(doc["free_access"], bool):
        fail(where, "free_access doit être booléen")
    if doc["model"] in known_models:
        fail(where, "identifiant de modèle dupliqué")
    known_models.add(doc["model"])

    c = doc["content"]
    if not isinstance(c, dict) or c.get("minutes") != 65 or c.get("pass") != 60:
        fail(where, "content doit définir 65 minutes et un seuil de 60")
    parts = c.get("parts")
    if not isinstance(parts, list) or len(parts) != 5:
        fail(where, "exactement cinq Teil requis")
    ids: set[str] = set()
    all_bodies: list[str] = []
    answer_positions: list[int] = []
    for pi, part in enumerate(parts):
        pw = f"{where}/Teil {pi+1}"
        if part.get("title") != f"Teil {pi+1}" or not isinstance(part.get("minutes"), int):
            fail(pw, "titre ou durée incorrect")
        if not part.get("instruction", "").strip():
            fail(pw, "consigne allemande manquante")
        pt = part.get("translations", {})
        for lang in LOCALES:
            instruction = pt.get(lang, {}).get("instruction", "").strip()
            if not instruction:
                fail(pw, f"consigne {lang} manquante")
            if not valid_instruction_locale(lang, instruction):
                fail(pw, f"consigne {lang} dans une autre langue")
        qs, texts = part.get("questions"), part.get("texts")
        if not isinstance(qs, list) or len(qs) != PART_COUNTS[pi]:
            fail(pw, f"exactement {PART_COUNTS[pi]} questions requises")
        if not isinstance(texts, list) or not texts:
            fail(pw, "texte source manquant")
        for ti, text in enumerate(texts):
            if not text.get("title", "").strip() or not text.get("body", "").strip():
                fail(f"{pw}/texte {ti+1}", "titre ou corps allemand manquant")
            if r"\n" in text["body"]:
                fail(f"{pw}/texte {ti+1}", "retour à la ligne encodé comme texte brut")
            all_bodies.append(norm(text["body"]))
            for lang in LOCALES:
                tr = pt.get(lang, {})
                if len(tr.get("titles", [])) != len(texts) or len(tr.get("texts", [])) != len(texts):
                    fail(f"{pw}/texte {ti+1}", f"traduction complète {lang} manquante")
                if not tr["titles"][ti].strip() or not tr["texts"][ti].strip():
                    fail(f"{pw}/texte {ti+1}", f"titre ou texte traduit {lang} vide")
                if r"\n" in tr["texts"][ti]:
                    fail(f"{pw}/texte {ti+1}", f"retour à la ligne encodé comme texte brut ({lang})")
        for qi, q in enumerate(qs):
            qw = f"{pw}/question {qi+1}"
            qid = q.get("id")
            if not isinstance(qid, str) or not qid or qid in ids:
                fail(qw, "identifiant manquant ou dupliqué")
            ids.add(qid)
            opts = q.get("options")
            if not isinstance(opts, list) or len(opts) != OPTION_COUNTS[pi]:
                fail(qw, f"{OPTION_COUNTS[pi]} options attendues")
            answer = q.get("answer")
            if not isinstance(answer, int) or not 0 <= answer < len(opts):
                fail(qw, "indice de réponse invalide")
            answer_positions.append(answer)
            if not q.get("prompt", "").strip() or not q.get("why", "").strip() or not q.get("evidence", "").strip():
                fail(qw, "question, justification et extrait exacts obligatoires")
            if len(q["prompt"].split()) > 2 and any(q["prompt"].strip() == q.get("translations", {}).get(lang, {}).get("prompt", "").strip() for lang in LOCALES):
                fail(qw, "la question allemande est identique à une traduction")
            for value in [q.get("notes", ""), *(q.get("translations", {}).get(lang, {}).get("notes", "") for lang in LOCALES)]:
                blocks = [block.strip() for block in value.split("\n\n") if block.strip()] if isinstance(value, str) else []
                if len(blocks) != len(set(blocks)):
                    fail(qw, "bloc de note pédagogique répété")
            if not any(q["evidence"] in text["body"] for text in texts):
                fail(qw, "l'extrait de surlignage n'apparaît pas exactement dans un texte du Teil")
            rationales = q.get("rationales", {})
            for lang in ("de", *LOCALES):
                arr = rationales.get(lang)
                if not isinstance(arr, list) or len(arr) != len(opts):
                    fail(qw, f"rationales {lang}: une entrée par proposition requise")
                if any(i != answer and not (isinstance(v, str) and v.strip()) for i, v in enumerate(arr)):
                    fail(qw, f"explication de chaque mauvaise proposition manquante ({lang})")
                if any(i != answer and "Im Text steht stattdessen" in v for i, v in enumerate(arr) if isinstance(v, str)):
                    fail(qw, f"rationale générique ancienne non corrigée ({lang})")
            for lang in LOCALES:
                tr = q.get("translations", {}).get(lang, {})
                if not tr.get("prompt", "").strip() or not tr.get("why", "").strip() or not tr.get("notes", "").strip():
                    fail(qw, f"traduction {lang} incomplète")
                if len(tr.get("options", [])) != len(opts) or any(not x.strip() for x in tr["options"]):
                    fail(qw, f"propositions traduites {lang} manquantes")
        if pi == 2:
            keys = [q["answer"] for q in qs]
            if len([v for v in keys if v == 10]) != 1:
                fail(pw, "Teil 3 doit avoir exactement une situation sans annonce")
            if len([q for q in qs if q.get("unique") is True]) != len(qs):
                fail(pw, "les associations de Teil 3 doivent être à réponse unique")
    if sum(len(p["questions"]) for p in parts) != 30:
        fail(where, "exactement 30 questions requises")
    fingerprint = hashlib.sha256("\n".join(sorted(all_bodies)).encode()).hexdigest()
    if fingerprint in content_hashes:
        fail(where, "ensemble de textes identique à un autre Modelltest")
    content_hashes.add(fingerprint)
    return len(ids)


def main() -> int:
    root = Path(__file__).parent
    targets = [Path(x) if x != "--all" else None for x in sys.argv[1:]]
    if not targets or targets == [None]:
        files = sorted(p for p in root.glob("*.json") if not p.stem.endswith("-missing"))
    else:
        files = [p for p in targets if p is not None]
    models: set[str] = set()
    bodies: set[str] = set()
    total = tests = 0
    try:
        for path in files:
            for doc in load(path):
                total += validate(doc, path, models, bodies)
                tests += 1
        print(f"OK · {tests} Modelltest(s), {total} questions · contrat V8 complet")
        return 0
    except (ValueError, KeyError, TypeError, json.JSONDecodeError) as exc:
        print(f"ÉCHEC · {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
