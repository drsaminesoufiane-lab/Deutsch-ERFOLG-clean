#!/usr/bin/env python3
"""Export non-secret quality receipts for uploaded and locally verified audio."""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
LOCAL = ROOT / "local-audio"

def build():
    refs = json.loads((ROOT / "cloudinary-references.json").read_text())["assets"]
    result = {}
    for fp, ref in refs.items():
        qa = json.loads((LOCAL / (fp + ".qa.json")).read_text())
        if qa.get("state") != "automated-approved" or qa.get("sha256") != ref["sha256"]:
            raise ValueError("Missing or mismatched quality receipt: " + fp)
        local = LOCAL / (fp + ".mp3")
        if local.exists() and hashlib.sha256(local.read_bytes()).hexdigest() != ref["sha256"]:
            raise ValueError("Local MP3 changed: " + fp)
        if qa.get("evidence_min_similarity") != 1:
            raise ValueError("Evidence mismatch: " + fp)
        result[fp] = {"sha256": ref["sha256"], "state": qa["state"],
                      "metrics": {k: qa["metrics"][k] for k in ("lufs","true_peak_db","seconds")},
                      "transcript_similarity": qa["transcript_similarity"],
                      "evidence_min_similarity": qa["evidence_min_similarity"],
                      "review_model": qa["model"], "review": qa["review"],
                      "review_kind": "automated"}
    return {"schema_version": 1, "assets": result}

if __name__ == "__main__":
    (ROOT / "audio-quality.json").write_text(json.dumps(build(), ensure_ascii=False, indent=2) + "\n")
