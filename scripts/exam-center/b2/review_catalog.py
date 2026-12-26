"""Local structural and editorial screening. Does not certify linguistic quality."""
from pathlib import Path
from collections import Counter
import json,re,unicodedata
root=Path('lib/exam-center/catalog/b2-full')
def norm(s):
 return ' '.join(unicodedata.normalize('NFKC',s).casefold().split())
report={}
for provider in ('goethe','oesd','telc'):
 counts=Counter(); prompts=Counter(); bodies=Counter(); scripts=Counter(); flags=[]
 for model in range(1,11):
  cat=json.loads((root/f'{provider}-m{model:02}.json').read_text())
  for skill,content in cat.items():
   for pi,part in enumerate(content['parts'],1):
    where=f'{provider}/m{model:02}/{skill}/{pi}'
    if part.get('audio_transcript'):scripts[norm(part['audio_transcript'])]+=1
    for t in part.get('texts',[]):bodies[norm(t['body'])]+=1
    for q in part['questions']:
     counts[skill]+=1
     prompts[(skill,norm(q['prompt']))]+=1
     options=q.get('options',[])
     if len(set(map(norm,options)))!=len(options):flags.append([where,q['id'],'duplicate_options'])
     if isinstance(q.get('answer'),int) and not 0<=q['answer']<len(options):flags.append([where,q['id'],'invalid_answer'])
     if isinstance(q.get('answer'),int) and not q.get('why'):flags.append([where,q['id'],'missing_evidence'])
     for lang in ('fr','en','ar'):
      if not q.get('translations',{}).get(lang,{}).get('prompt'):flags.append([where,q['id'],'missing_'+lang])
 report[provider]={'slots':dict(counts),'distinct_scripts':len(scripts),'repeated_scripts':sum(n-1 for n in scripts.values()),
  'repeated_text_bodies':sum(n-1 for n in bodies.values() if n>1),
  'repeated_prompt_occurrences':sum(n-1 for n in prompts.values() if n>1),
  'note':'Repeated generic prompts and labels are expected; review source texts and distractors manually.',
  'structural_flags':flags}
out=Path('scripts/exam-center/b2/review-report.json')
out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({p:{k:v for k,v in r.items() if k not in ('note','structural_flags')}|{'flags':len(r['structural_flags'])} for p,r in report.items()},indent=2))
