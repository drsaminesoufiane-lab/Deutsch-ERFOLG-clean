import importlib.util
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("prepare_mp3", ROOT / "prepare_mp3.py")
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
spec2 = importlib.util.spec_from_file_location("prepare_manifest", ROOT / "prepare_manifest.py")
manifest = importlib.util.module_from_spec(spec2)
spec2.loader.exec_module(manifest)

class PreparationTests(unittest.TestCase):
    def test_manifest_is_reproducible(self):
        self.assertEqual(manifest.build(), json.loads((ROOT / "goethe-oesd-b1-manifest.json").read_text()))

    def test_all_references_and_distinct_voices(self):
        assets = manifest.build()["assets"]
        refs = [tuple(r[k] for k in ("provider", "package", "part")) for a in assets for r in a["references"]]
        self.assertEqual(len(refs), 80)
        self.assertEqual(len(refs), len(set(refs)))
        for asset in assets:
            gen = asset["generation"]
            self.assertEqual(len(gen["voices"]), len(set(gen["voices"].values())))
            self.assertTrue(all(t["speaker"] in gen["voices"] for t in gen["turns"]))
            self.assertEqual(asset["cloudinary"]["type"], "authenticated")
            self.assertNotIn("url", asset["cloudinary"])
            self.assertEqual(asset["state"], "pending-human-review-and-generation")

    def test_tempo_guard(self):
        self.assertEqual(module.tempo_filters(0.9), "atempo=0.90000000")
        for invalid in (0, 0.2, 3, float("nan")):
            with self.assertRaises(ValueError):
                module.tempo_filters(invalid)

if __name__ == "__main__":
    unittest.main()
