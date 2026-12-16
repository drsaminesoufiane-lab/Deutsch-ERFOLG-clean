#!/usr/bin/env python3
"""Prepare a local review MP3 from existing WAV/MP3 files. Never calls a service."""
import argparse
import hashlib
import json
import math
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MANIFEST = ROOT / "goethe-oesd-b1-manifest.json"

def run(args):
    return subprocess.run(args, check=True, capture_output=True, text=True).stdout

def probe(path):
    data = json.loads(run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)]))
    streams = [s for s in data["streams"] if s.get("codec_type") == "audio"]
    if len(streams) != 1:
        raise ValueError(f"Expected one audio stream: {path}")
    return streams[0], float(data["format"]["duration"])

def tempo_filters(rate):
    if not math.isfinite(rate) or not 0.5 <= rate <= 2:
        raise ValueError("Tempo adjustment outside 0.5–2.0; review the source recording")
    return f"atempo={rate:.8f}"

def prepare(asset, source, output):
    for binary in ("ffmpeg", "ffprobe"):
        if not shutil.which(binary):
            raise ValueError(f"{binary} is required for local audio preparation")
    gen = asset["generation"]
    turns = gen["turns"]
    # Single-request input is the complete recording; otherwise each turn is numbered.
    paths = [source] if gen["method"] == "single-request" else [
        source / f"turn-{i:03}.wav" for i in range(1, len(turns) + 1)]
    if not all(p.is_file() for p in paths):
        raise ValueError("Missing input recording(s)")
    if output.exists():
        raise ValueError("Output already exists; choose a new review file")
    if output.resolve() in [p.resolve() for p in paths]:
        raise ValueError("Output must differ from input")
    with tempfile.TemporaryDirectory(prefix="de-hoeren-") as temp:
        temp = Path(temp)
        parts = []
        for i, path in enumerate(paths):
            probe(path)
            part = temp / f"part-{i:03}.wav"
            run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(path), "-vn",
                 "-ac", "1", "-ar", "24000", "-c:a", "pcm_s16le", str(part)])
            parts.append(part)
        # Insert short pauses only between separately generated turns.
        if len(parts) > 1:
            pause = temp / "pause.wav"
            run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "lavfi", "-i",
                 "anullsrc=r=24000:cl=mono", "-t", "0.22", "-c:a", "pcm_s16le", str(pause)])
            parts = [p for i, part in enumerate(parts) for p in ([pause, part] if i else [part])]
        listing = temp / "concat.txt"
        listing.write_text("".join(f"file '{p.name}'\n" for p in parts))
        combined = temp / "combined.wav"
        run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "concat", "-safe", "1",
             "-i", str(listing), "-c:a", "pcm_s16le", str(combined)])
        _, duration = probe(combined)
        words = sum(len(t["text"].split()) for t in turns)
        if duration <= 0 or words <= 0:
            raise ValueError("Empty source or script")
        rate = (words * 60 / duration) / gen["target_wpm"]
        filters = tempo_filters(rate)
        result = temp / "review.mp3"
        run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(combined), "-af", filters,
             "-ac", "1", "-ar", "24000", "-c:a", "libmp3lame", "-b:a", "64k", str(result)])
        stream, seconds = probe(result)
        if (stream.get("codec_name") != "mp3" or int(stream.get("sample_rate", 0)) != 24000
                or stream.get("channels") != 1 or int(stream.get("bit_rate", 0)) != 64000):
            raise ValueError("Unexpected MP3 format")
        data = result.read_bytes()
        output.parent.mkdir(parents=True, exist_ok=True)
        # Exclusive creation protects previously reviewed files.
        with output.open("xb") as target:
            target.write(data)
    return {"fingerprint": asset["fingerprint"], "sha256": hashlib.sha256(data).hexdigest(),
            "bytes": len(data), "duration_seconds": round(seconds, 2),
            "estimated_wpm": round(words * 60 / seconds, 1), "state": "pending-human-review",
            "cloudinary": asset["cloudinary"]}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fingerprint", required=True)
    parser.add_argument("--source", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    assets = json.loads(MANIFEST.read_text())["assets"]
    matches = [a for a in assets if a["fingerprint"] == args.fingerprint]
    if len(matches) != 1:
        parser.error("Unknown or ambiguous fingerprint")
    try:
        print(json.dumps(prepare(matches[0], args.source, args.output), ensure_ascii=False, indent=2))
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        parser.exit(1, f"Local preparation failed: {type(exc).__name__}\n")
if __name__ == "__main__":
    main()
