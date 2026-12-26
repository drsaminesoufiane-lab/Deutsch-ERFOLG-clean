"""Inventory source scripts only. No network, TTS, uploads or B1 producer access."""
from pathlib import Path
import hashlib,json,re

root=Path('lib/exam-center/catalog/b2-full')
tracks=[]
for provider in ('goethe','oesd','telc'):
 for model in range(1,11):
  file=root/f'{provider}-m{model:02}.json'
  catalog=json.loads(file.read_text())
  for part_index,part in enumerate(catalog['hoeren']['parts'],1):
   script=part['audio_transcript']
   normalized=script.replace('\r\n','\n').strip()
   digest=hashlib.sha256(normalized.encode()).hexdigest()
   speakers=sorted(set(re.findall(r'(?<!\w)([A-Z]|Moderation):\s',script)))
   words=len(re.findall(r"\b[\wÄÖÜäöüß]+\b",re.sub(r'(?<!\w)(?:[A-Z]|Moderation):\s*','',script)))
   tracks.append(dict(id=f'{provider}-b2-m{model:02}-p{part_index:02}',
    source=str(file),part=part_index,section=part['title'],sha256=digest,
    words=words,speakers=speakers,listen_count=part.get('audio_exam',{}).get('listen_count'),
    preparation_seconds=part.get('audio_exam',{}).get('preparation_seconds'),
    target_wpm=[140,155],estimated_seconds=[round(words*60/155),round(words*60/140)],format='mp3-mono-24khz-64kbps',
    status='script_only_review_required',cloudinary_reference=None))
out=Path('lib/exam-center/catalog/b2-full/audio-inventory.json')
out.write_text(json.dumps(dict(version=1,level='b2',generation_enabled=False,tracks=tracks),ensure_ascii=False,indent=2)+'\n')
print(f'{len(tracks)} script entries, {len(set(t["sha256"] for t in tracks))} distinct hashes')
