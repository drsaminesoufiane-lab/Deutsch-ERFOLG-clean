#!/usr/bin/env python3
"""Build playback metadata. An unverified boundary never becomes a playback cue."""
import argparse
import array
import json
from pathlib import Path
import sys
import wave

ROOT = Path(__file__).resolve().parent
LOCAL = ROOT / "local-audio"
OUTPUT = ROOT / "playback-plans.json"

def silence_regions(path):
    with wave.open(str(path), "rb") as wav:
        rate = wav.getframerate()
        if (wav.getnchannels(), wav.getsampwidth()) != (1, 2):
            raise ValueError("Expected mono PCM16")
        samples = array.array("h", wav.readframes(wav.getnframes()))
    if sys.byteorder != "little":
        samples.byteswap()
    frame = rate // 100
    limit = (32768 * 10**(-42/20))**2
    flags = [sum(v*v for v in samples[i:i+frame])/frame < limit
             for i in range(0, len(samples)-frame+1, frame)]
    spans, start = [], None
    for i, silent in enumerate(flags + [False]):
        if silent and start is None:
            start = i
        if not silent and start is not None:
            if i-start >= 18:
                spans.append((start/100, i/100))
            start = None
    return len(samples)/rate, spans

def cues(path, turns):
    # Candidate gaps are not trusted until the separate texts are transcribed.
    duration, spans = silence_regions(path)
    weights = [len(t["text"].split()) for t in turns]
    if len(weights) != 5 or not all(weights):
        raise ValueError("Teil 1 requires five texts")
    total = sum(weights)
    targets = [duration * sum(weights[:i])/total for i in range(1, 5)]
    candidates = [((a+b)/2, b-a) for a,b in spans if a > 1 and b < duration-1]
    states = {-1: (0, [])}
    for target in targets:
        next_states = {}
        for j, (pos, gap) in enumerate(candidates):
            possible = [(cost+abs(pos-target)-min(gap, .8)*.15, seq+[j])
                        for prev,(cost,seq) in states.items() if prev < j]
            if possible:
                next_states[j] = min(possible, key=lambda x:x[0])
        states = next_states
    if not states:
        raise ValueError("Insufficient clear gaps")
    _, indices = min(states.values(), key=lambda x:x[0])
    boundaries = [candidates[i][0] for i in indices]
    points = [0] + boundaries + [duration]
    return [{"start": round(points[i], 2), "end": round(points[i+1], 2)} for i in range(5)], False

def build():
    assets = json.loads((ROOT/"goethe-oesd-b1-manifest.json").read_text())["assets"]
    refs = json.loads((ROOT/"cloudinary-references.json").read_text())["assets"]
    verified = json.loads((ROOT/"verified-cues.json").read_text()) if (ROOT/"verified-cues.json").exists() else {}
    plans = {}
    for asset in assets:
        fp = asset["fingerprint"]
        part = asset["references"][0]["part"]
        settings = []
        for ref in asset["references"]:
            folder = "de-original-skills-b1" if ref["provider"] == "goethe" else "de-original-skills-multi"
            source = ROOT.parent/folder/(ref["package"]+"-skills.json")
            h = next(x["content"] for x in json.loads(source.read_text())["revisions"] if x["content"]["skill"] == "hoeren")
            settings.append(h["parts"][part-1]["audio_exam"])
        if not all(s == settings[0] for s in settings):
            raise ValueError("Shared audio has different exam settings")
        s = settings[0]
        plan = {"references": asset["references"], "listen_count": s["listen_count"],
                "preparation_seconds": s["preparation_seconds"], "auto_play": s["auto_play"],
                "playback_unit": "each_text" if part == 1 else "whole_track",
                "audio_available": fp in refs}
        if part == 1:
            cue = verified.get(fp)
            if cue and fp in refs and cue["sha256"] == refs[fp]["sha256"]:
                plan.update({"segments": cue["segments"], "cue_status": "verified"})
            elif (LOCAL/(fp+".cues.json")).exists():
                cue = json.loads((LOCAL/(fp+".cues.json")).read_text())
                if fp in refs and cue.get("sha256") == refs[fp]["sha256"]:
                    plan.update({"segments": cue["segments"], "cue_status": "separate-takes"})
                else:
                    plan["cue_status"] = "pending-audio-review"
            else:
                plan["cue_status"] = "needs-review" if fp in refs else "pending-audio"
        else:
            plan["cue_status"] = "whole-track"
        plans[fp] = plan
    return {"schema_version": 1, "notice": "Playback metadata; use segments only after audio validation.",
            "assets": plans}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    result = build()
    if args.write:
        OUTPUT.write_text(json.dumps(result, ensure_ascii=False, indent=2)+"\n")
    else:
        print(json.dumps({"tracks": len(result["assets"]), "with_audio": sum(
            p["audio_available"] for p in result["assets"].values())}))
if __name__ == "__main__":
    main()
