#!/usr/bin/env python3
"""Check a local MP3 against its script with a non-TTS transcription model."""
import argparse
import base64
import difflib
import hashlib
import json
import re
import subprocess
import time
import unicodedata
import urllib.error
import urllib.request
from pathlib import Path

import cloudinary_review as cloud
from generate_one import read_key

ROOT = Path(__file__).resolve().parent
LOCAL = ROOT / "local-audio"
MODEL = "gemini-3.1-flash-lite"
NUMBERS = {"null":0,"ein":1,"eins":1,"eine":1,"einen":1,"zwei":2,"drei":3,"vier":4,
           "fünf":5,"sechs":6,"sieben":7,"acht":8,"neun":9,"zehn":10,"elf":11,
           "zwölf":12,"dreizehn":13,"vierzehn":14,"fünfzehn":15,"sechzehn":16,
           "siebzehn":17,"achtzehn":18,"neunzehn":19,"zwanzig":20,"dreißig":30,
           "vierzig":40,"fünfzig":50,"sechzig":60,"siebzig":70,"achtzig":80,"neunzig":90}

def german_number(n):
    small = ["null","eins","zwei","drei","vier","fünf","sechs","sieben","acht","neun","zehn",
             "elf","zwölf","dreizehn","vierzehn","fünfzehn","sechzehn","siebzehn","achtzehn","neunzehn"]
    if n<20: return small[n]
    if n<100:
        tens=["","","zwanzig","dreißig","vierzig","fünfzig","sechzig","siebzig","achtzig","neunzig"][n//10]
        return (("ein" if n%10==1 else small[n%10])+"und" if n%10 else "")+tens
    if n<1000:
        return ("ein" if n//100==1 else small[n//100])+"hundert"+(german_number(n%100) if n%100 else "")
    return ("ein" if n//1000==1 else german_number(n//1000))+"tausend"+(german_number(n%1000) if n%1000 else "")

NUMBERS={german_number(i):str(i) for i in range(10000)}
NUMBERS.update({"ein":"1","eine":"1","einen":"1","einem":"1","einer":"1","eines":"1"})
irregular={1:"erst",3:"dritt",7:"siebt",8:"acht", 20:"zwanzigst", 30:"dreißigst"}
for i in range(1,32):
    stem=irregular.get(i,german_number(i)+("t" if i<20 else "st"))
    for ending in ("e","en","er","es","em"):
        NUMBERS[stem+ending]=str(i)
NUMBERS["eins"] = "1"

def words(text):
    text=unicodedata.normalize("NFKC",text).lower()
    text=re.sub(r"\bdr\.?\b","doktor",text)
    tokens=re.findall(r"[a-zäöüß]+|\d+",text)
    return [NUMBERS.get(token,token) for token in tokens]

def assess_text(script, transcript, evidence):
    expected, observed = words(script), words(transcript)
    ratio = difflib.SequenceMatcher(None, expected, observed, autojunk=False).ratio()
    def match(e):
        a = words(e)
        if not a or len(observed)<len(a): return 0.0
        return max(difflib.SequenceMatcher(None, a, observed[i:i+len(a)], autojunk=False).ratio()
                   for i in range(len(observed)-len(a)+1))
    return ratio, [match(e) for e in evidence]

def transcribe(mp3, key):
    prompt = ("Transkribiere die gesamte deutsche Aufnahme wortgetreu, ohne Sprecherlabels oder Ergänzungen. "
              "Schreibe Zahlen als Wörter. Beurteile außerdem die Verständlichkeit, natürliche Sprechweise, "
              "Pausen und bei Dialogen die unterscheidbaren Stimmen. Antworte nur als JSON mit "
              "transcript (String), clear_german, natural_delivery, clear_speaker_changes (je Boolean), "
              "issues (Liste von Strings). Wenn nur eine Stimme spricht, ist clear_speaker_changes true.")
    payload = {"contents":[{"role":"user","parts":[{"text":prompt},
        {"inlineData":{"mimeType":"audio/mpeg","data":base64.b64encode(mp3).decode()}}]}],
        "generationConfig":{"temperature":0,"responseMimeType":"application/json"}}
    req = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/"+MODEL+":generateContent",
          data=json.dumps(payload).encode(), headers={"Content-Type":"application/json","x-goog-api-key":key}, method="POST")
    try:
        with urllib.request.urlopen(req,timeout=180) as res:
            body=json.load(res)
        text = "".join(p.get("text","") for p in body["candidates"][0]["content"]["parts"])
        return json.loads(text)
    except urllib.error.HTTPError as e:
        raise RuntimeError("Gemini transcription HTTP "+str(e.code)+"; no automatic retry") from None
    except (OSError, ValueError, KeyError, IndexError):
        raise RuntimeError("Transcription unavailable; no automatic retry") from None

def decode(mp3):
    # macOS native decoder; output stays inside the private local audio directory.
    wav = mp3.with_suffix(".review.wav")
    if wav.exists(): wav.unlink()
    subprocess.run(["/usr/bin/afconvert",str(mp3),"-o",str(wav),"-f","WAVE","-d","LEI16@24000","-c","1"],
                   check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    wav.chmod(0o600)
    try:
        data = subprocess.check_output(["node",str(ROOT/"measure_audio.mjs"),str(wav)],text=True)
        return json.loads(data)
    finally:
        wav.unlink(missing_ok=True)

def review(fp, env_file):
    asset = next(a for a in cloud.load() if a["fingerprint"]==fp)
    mp3 = LOCAL / (fp+".mp3")
    data = mp3.read_bytes()
    digest = hashlib.sha256(data).hexdigest()
    receipt = LOCAL / (fp+".qa.json")
    if receipt.exists():
        qa=json.loads(receipt.read_text())
        if qa.get("sha256")!=digest: raise ValueError("Audio changed after QA")
        if qa.get("comparison_version")==2: return qa
    metrics = decode(mp3)
    if abs(metrics["lufs"]+18)>1 or metrics["true_peak_db"] > -1:
        raise ValueError("Decoded MP3 fails loudness/peak limits")
    transcript_file = LOCAL / (fp+".transcript.json")
    if transcript_file.exists():
        saved=json.loads(transcript_file.read_text())
        if "result" in saved:
            if saved["sha256"]!=digest: raise ValueError("Audio changed after transcription")
            result=saved["result"]
        else:
            # Legacy transcripts must match the previously saved QA hash.
            old=json.loads(receipt.read_text()) if receipt.exists() else {}
            if old.get("sha256")!=digest: raise ValueError("Unverified legacy transcription")
            result=saved
    else:
        attempt = LOCAL / (fp+".qa-attempt")
        key=read_key(env_file)
        if not key: raise ValueError("Gemini key unavailable")
        if attempt.exists():
            state=attempt.read_text().strip()
            # 503 is a temporary service error. Keep 429 conservative and
            # retain the bounded retry and cooldown checks below.
            cooldown = 3600 if state == "HTTP 429" else 120
            if state not in ("HTTP 429","HTTP 503") or time.time()-attempt.stat().st_mtime<cooldown:
                raise ValueError("Previous transcription attempt requires review or cooldown")
            retries=list(LOCAL.glob(fp+".qa-retry-*.attempt"))
            if len(retries)>=2: raise ValueError("Transcription retry limit reached")
            attempt=LOCAL/(fp+".qa-retry-"+str(len(retries)+1)+".attempt")
            if retries and time.time()-max(x.stat().st_mtime for x in retries)<600:
                raise ValueError("Transcription retry cooldown")
        with attempt.open("x") as f: f.write("submitted-or-uncertain")
        attempt.chmod(0o600)
        try:
            result=transcribe(data,key)
        except RuntimeError as exc:
            if str(exc) in ("Gemini transcription HTTP 429; no automatic retry","Gemini transcription HTTP 503; no automatic retry"):
                attempt.write_text("HTTP "+str(exc).split()[3].rstrip(";"))
            raise
        with transcript_file.open("x") as f: json.dump({"sha256":digest,"result":result},f,ensure_ascii=False)
        transcript_file.chmod(0o600)
    script=" ".join(t["text"] for t in asset["generation"]["turns"])
    evidence=[]
    for ref in asset["references"]:
        folder="de-original-skills-b1" if ref["provider"]=="goethe" else "de-original-skills-multi"
        source=ROOT.parent / folder / (ref["package"]+"-skills.json")
        content=next(r["content"] for r in json.loads(source.read_text())["revisions"] if r["content"]["skill"]=="hoeren")
        evidence.extend(q["evidence"] for q in content["parts"][ref["part"]-1]["questions"])
    ratio, matches=assess_text(script,result["transcript"],evidence)
    passed=(ratio>=.96 and all(m==1.0 for m in matches) and
            all(result.get(k) is True for k in ("clear_german","natural_delivery","clear_speaker_changes"))
            and result.get("issues")==[])
    qa={"fingerprint":fp,"sha256":digest,"state":"automated-approved" if passed else "needs-review",
        "comparison_version":2,"metrics":metrics,"transcript_similarity":round(ratio,4),
        "evidence_min_similarity":round(min(matches),4) if matches else None,
        "review":{k:result.get(k) for k in ("clear_german","natural_delivery","clear_speaker_changes","issues")},
        "model":MODEL,"reviewed_at":int(time.time())}
    tmp=receipt.with_suffix(".tmp")
    with tmp.open("w") as f: json.dump(qa,f,ensure_ascii=False,indent=2)
    tmp.chmod(0o600)
    tmp.replace(receipt)
    return qa

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--fingerprint",required=True);p.add_argument("--env-file",required=True,type=Path)
    a=p.parse_args()
    try:
        qa=review(a.fingerprint,a.env_file)
        print(json.dumps({k:qa[k] for k in ("state","metrics","transcript_similarity","evidence_min_similarity")}))
        if qa["state"]!="automated-approved": raise SystemExit(2)
    except (OSError,ValueError,RuntimeError,KeyError,subprocess.CalledProcessError) as e:
        p.exit(1,"Contrôle interrompu sans nouvelle tentative automatique : "+type(e).__name__+"\n")
if __name__=="__main__": main()
