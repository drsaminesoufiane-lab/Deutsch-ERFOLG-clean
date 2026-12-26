#!/usr/bin/env python3
"""Check the offline drafts against their source and answer structure."""
import json
import unittest
from pathlib import Path
from prepare import SETS, LANGS, compile_set

ROOT = Path(__file__).resolve().parent

class DraftTests(unittest.TestCase):
    def test_reproducible_and_complete(self):
        self.assertGreaterEqual(len(SETS), 10)
        for name, source in SETS.items():
            with self.subTest(name=name):
                draft = compile_set(name, source)
                saved = json.loads((ROOT / "lesen-teil-3" / (name.lower().replace(" / ", "-") + ".json")).read_text())
                self.assertEqual(draft, saved)
                self.assertEqual(len(draft["ads"]), 12)
                self.assertEqual(len(draft["situations"]), 10)
                self.assertEqual(len(draft["explanations"]), 10)
                self.assertEqual(set(draft["correct"]), {str(i) for i in range(1, 11)})
                for ad in draft["ads"]:
                    self.assertTrue(ad["text"].strip())
                    for language in LANGS[1:]:
                        self.assertTrue(ad[language].strip(), language)
                for item in draft["situations"] + list(draft["explanations"].values()):
                    for language in LANGS:
                        self.assertTrue(item[language].strip(), language)
                choices = {a["id"] for a in draft["ads"]} | {"X"}
                self.assertTrue(set(draft["correct"].values()).issubset(choices))

if __name__ == "__main__":
    unittest.main()
