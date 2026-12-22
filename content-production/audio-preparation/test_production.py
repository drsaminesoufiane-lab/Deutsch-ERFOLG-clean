#!/usr/bin/env python3
"""Offline tests for resumability, quota guards, approval and PCM assembly."""
import datetime as dt
import json
import tempfile
import unittest
import wave
from pathlib import Path
from unittest.mock import patch
import cloudinary_review as cloud
import produce_queue as queue

class ProductionTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.local = Path(self.temp.name)
        for obj, name, value in ((queue, "LOCAL", self.local), (queue, "LEDGER", self.local / "ledger.json"),
                                 (cloud, "LOCAL", self.local)):
            p = patch.object(obj, name, value)
            p.start()
            self.addCleanup(p.stop)

    def test_quota_and_attempt_recovery(self):
        now = dt.datetime(2026, 12, 17, 12, tzinfo=dt.timezone.utc).timestamp()
        attempt = self.local / "old.attempt"
        attempt.touch()
        import os
        os.utime(attempt, (now, now))
        self.assertEqual(queue.reserve("next.attempt", 3, 2, now), None)
        self.assertEqual(queue.reserve("third.attempt", 3, 2, now), "minute")
        self.assertEqual(queue.reserve("third.attempt", 3, 2, now + 61), None)
        self.assertEqual(queue.reserve("fourth.attempt", 3, 2, now + 122), "daily")
        self.assertEqual(queue.reserve("nextday.attempt", 3, 2, now + 86400), None)

    def test_assembly_and_no_overwrite(self):
        parts = []
        for i in range(2):
            path = self.local / f"{i}.wav"
            with wave.open(str(path), "wb") as out:
                out.setparams((1, 2, 24000, 0, "NONE", "not compressed"))
                out.writeframes(b"\x01\x00" * 2400)
            parts.append(path)
        result = self.local / "combined.wav"
        queue.assemble(parts, result)
        with wave.open(str(result), "rb") as wav:
            self.assertEqual(wav.getnframes(), 4800 + 5280)
        with self.assertRaises(FileExistsError):
            queue.assemble(parts, result)

    def test_approval_tracks_exact_bytes(self):
        fp = queue.SAMPLE
        (self.local / (fp + ".mp3")).write_bytes(b"example")
        self.assertFalse(queue.sample_approved())
        cloud.approve(fp, "test review")
        self.assertTrue((self.local / (fp + ".approval.json")).exists())
        import hashlib
        auth = self.local / "production-authorization.json"
        auth.write_text(json.dumps({"state":"user-validated-technical-parameters",
                                    "sha256":hashlib.sha256(b"example").hexdigest()}))
        with patch.object(queue, "ROOT", self.local):
            self.assertTrue(queue.sample_approved())
            (self.local / (fp + ".mp3")).write_bytes(b"changed")
            self.assertFalse(queue.sample_approved())

    def test_separate_announcements_and_cues(self):
        assets=json.loads(queue.MANIFEST.read_text())["assets"]
        asset=next(a for a in assets if a["references"][0]["part"] == 1)
        self.assertEqual(queue.request_count(asset), 5)
        folder=self.local/"turns"/asset["fingerprint"]
        folder.mkdir(parents=True)
        for i in range(5):
            path=folder/(queue.turn_asset(asset,i)["fingerprint"]+".wav")
            with wave.open(str(path),"wb") as wav:
                wav.setparams((1,2,24000,0,"NONE","not compressed"))
                wav.writeframes(bytes([1,0])*2400)
        queue.save_text_cues(asset, 3.7, 3.7, "test-hash")
        cues=json.loads((self.local/(asset["fingerprint"]+".cues.json")).read_text())
        self.assertEqual(cues["sha256"], "test-hash")
        self.assertEqual(len(cues["segments"]), 5)
        self.assertLess(cues["segments"][0]["end"], cues["segments"][1]["start"] + 0.01)

    def test_turn_fingerprints_are_distinct(self):
        asset = json.loads(queue.MANIFEST.read_text())["assets"]
        asset = next(a for a in asset if a["generation"]["method"] == "per-turn-pcm-assembly")
        a, b = (queue.turn_asset(asset, i) for i in (0, 1))
        self.assertNotEqual(a["fingerprint"], b["fingerprint"])
        self.assertEqual(len(a["generation"]["voices"]), 1)

if __name__ == "__main__":
    unittest.main()
