import json
import os
from pathlib import Path
import tempfile
import time
import unittest
from unittest.mock import patch
import produce_queue as q
import generate_one as g

class RecoveryTests(unittest.TestCase):
    def test_all_scripts_preserve_words_and_voices(self):
        assets=json.loads(q.MANIFEST.read_text())["assets"]
        for asset in assets:
            pieces=q.pieces_for(asset)
            original=[(t["speaker"],w) for t in asset["generation"]["turns"] for w in t["text"].split()]
            actual=[(t["speaker"],w) for p in pieces for t in p["generation"]["turns"] for w in t["text"].split()]
            self.assertEqual(original,actual)
            self.assertTrue(all(len(p["generation"]["voices"])<=2 for p in pieces))
            if q.individual_texts(asset):
                self.assertEqual(len(pieces),5)
                self.assertEqual([p["fingerprint"] for p in pieces],
                                 [q.turn_asset(asset,i)["fingerprint"] for i in range(5)])
        self.assertEqual(q.split_text("Hallo Welt."),["Hallo Welt."])
    def test_timeout_retry_is_aged_and_capped(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/("a"*64+".attempt");p.write_text("timeout-uncertain")
            self.assertFalse(q.recover_attempt(p))
            old=time.time()-90000;os.utime(p,(old,old))
            self.assertTrue(q.recover_attempt(p))
            for i in range(2):
                p.write_text("timeout-uncertain");os.utime(p,(old,old))
                if i==0:self.assertTrue(q.recover_attempt(p))
                else:self.assertFalse(q.recover_attempt(p))
    def test_unknown_failure_never_retried(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/("b"*64+".attempt");p.write_text("submitted-or-uncertain")
            old=time.time()-200000;os.utime(p,(old,old))
            self.assertFalse(q.recover_attempt(p))
    def test_timeout_records_recoverable_state(self):
        with tempfile.TemporaryDirectory() as d, patch("urllib.request.urlopen",side_effect=TimeoutError):
            asset=json.loads(q.MANIFEST.read_text())["assets"][0]
            with self.assertRaises(SystemExit):g.generate(asset,"unused",Path(d))
            self.assertEqual((Path(d)/(asset["fingerprint"]+".attempt")).read_text().strip(),"timeout-uncertain")
if __name__=="__main__":unittest.main()
