#!/usr/bin/env python3
"""Prepare private reviewer exports without modifying the original packages."""
import argparse
import copy
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SOURCE = ROOT / "content-production/de-original-skills-b1"
EXAMPLES = json.loads((HERE / "goethe-b1-examples.json").read_text())["examples"]
LANGS = {"fr", "en", "ar"}

def prepare(number):
    source = SOURCE / f"goethe-b1-modelltest-{number:02}-skills.json"
    package = copy.deepcopy(json.loads(source.read_text()))
    revisions = [r for r in package["revisions"] if r["content"]["skill"] in ("schreiben", "sprechen")]
    for revision in revisions:
        content = revision["content"]
        parts = content["parts"]
        if len(parts) != 3:
            raise ValueError("Expected three tasks")
        # The first two drafts put the discussion before the email.
        # Keep original question IDs so existing references remain stable.
        if content["skill"] == "schreiben" and "Forumsbeitrag" in parts[0]["title"] and "E-Mail" in parts[1]["title"]:
            parts[:] = [parts[1], parts[0], parts[2]]
        for i, part in enumerate(parts):
            if part["title"].startswith("Aufgabe "):
                _, separator, label = part["title"].partition(" · ")
                if separator:
                    part["title"] = f"Aufgabe {i + 1} · {label}"
            if content["skill"] == "schreiben":
                part["recommended_minutes"] = [20, 25, 15][i]
            elif content["skill"] == "sprechen":
                part["recommended_minutes"] = [3, 3, 2][i]
            for question in part["questions"]:
                # Keep the detailed task visible alongside the question in the reader.
                # M03 used generic prompts; the part carries its actual instructions.
                if number == 3 and question.get("prompt") != part.get("instruction"):
                    question["prompt"] = part["instruction"]
                    for lang in LANGS:
                        question["translations"][lang]["prompt"] = part["translations"][lang]["instruction"]
                if not LANGS.issubset(question.get("translations", {})):
                    raise ValueError("Missing translations: " + question["id"])
                if number in (1, 2) and question["id"] not in EXAMPLES:
                    raise ValueError("Missing review example: " + question["id"])
        if content["skill"] == "sprechen":
            content["preparation_minutes"] = 15
        content["status"] = "draft-needs-editorial-review"
    # Examples are separate from student-visible exam content.
    return {"package_id": package["package_id"] + "-open-review",
            "status": "draft-needs-editorial-review", "revisions": revisions}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    if not args.check and args.output is None:
        parser.error("--output is required unless --check is set")
    all_ids = set()
    for n in range(1, 11):
        data = prepare(n)
        for r in data["revisions"]:
            for p in r["content"]["parts"]:
                for q in p["questions"]:
                    if q["id"] in all_ids:
                        raise ValueError("Duplicate " + q["id"])
                    all_ids.add(q["id"])
        if args.output:
            args.output.mkdir(parents=True, exist_ok=True)
            path = args.output / f"goethe-b1-m{n:02}-open-review.json"
            with path.open("x") as out:
                json.dump(data, out, ensure_ascii=False, indent=2)
                out.write("\n")
    if not set(EXAMPLES).issubset(all_ids):
        raise ValueError("Unknown example ID")
    print(f"10 packages checked, {len(all_ids)} tasks, {len(EXAMPLES)} separate examples")

if __name__ == "__main__":
    main()
