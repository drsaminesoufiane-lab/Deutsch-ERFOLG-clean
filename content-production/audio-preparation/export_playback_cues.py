#!/usr/bin/env python3
"""Export only SHA-bound, reviewed or separately recorded playback boundaries."""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUT = ROOT.parents[1] / 'lib/exams/hearing-cues.generated.json'


def build():
    refs = json.loads((ROOT / 'cloudinary-references.json').read_text())['assets']
    plans = json.loads((ROOT / 'playback-plans.json').read_text())['assets']
    reviewed = json.loads((ROOT / 'verified-cues.json').read_text())
    result = {}
    for fingerprint, plan in plans.items():
        if plan.get('cue_status') not in ('verified', 'separate-takes'):
            continue
        ref = refs.get(fingerprint)
        if not ref:
            raise ValueError('Missing approved recording')
        sha = ref.get('sha256', '')
        if not re.fullmatch('[0-9a-f]{64}', sha):
            raise ValueError('Invalid recording digest')
        segments = plan.get('segments', [])
        if len(segments) != 5:
            raise ValueError('Expected five segments')
        previous = 0
        for segment in segments:
            start, end = segment['start'], segment['end']
            if start < previous or end <= start:
                raise ValueError('Invalid boundaries')
            previous = end
        if plan['cue_status'] == 'verified':
            entry = reviewed.get(fingerprint, {})
            if entry.get('sha256') != sha or entry.get('segments') != segments:
                raise ValueError('Reviewed boundaries do not match recording')
        # separate-takes is assigned by playback_plan only when the local
        # separate-PCM receipt matches the uploaded recording SHA.
        if sha in result and result[sha] != segments:
            raise ValueError('Conflicting recording boundaries')
        result[sha] = segments
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    data = json.dumps(build(), indent=2, sort_keys=True) + '\n'
    if args.check:
        if not OUT.exists() or OUT.read_text() != data:
            raise SystemExit('Playback cue export is stale')
    else:
        OUT.write_text(data)


if __name__ == '__main__':
    main()
