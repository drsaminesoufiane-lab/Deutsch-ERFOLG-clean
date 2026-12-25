"""Review B2 drafts locally. Findings are indicators, not examiner certification."""
from pathlib import Path
from collections import Counter
import json,re,unicodedata,statistics
ROOT=Path('lib/exam-center/catalog/b2-full')
def norm(s):return ' '.join(unicodedata.normalize('NFKC',s).casefold().split())
def words(s):return re.findall(r"\b[\wÄÖÜäöüß]+\b",s)
def main():
 report={}
 for provider in ('goethe','oesd','telc'):
  papers=[]
  for model in range(1,11):
   data=json.loads((ROOT/f'{provider}-m{model:02}.json').read_text())
   issues=[]; audio=[]; total=0
   for skill,content in data.items():
    for part in content['parts']:
     if skill=='hoeren':
      script=part['audio_transcript']
      n=len(words(re.sub(r'(?<!\w)(?:[A-Z]|Moderation):\s*','',script)))
      audio.append(dict(section=part['title'],words=n,seconds_at_140_155=[round(n*60/155),round(n*60/140)],listen_count=part.get('audio_exam',{}).get('listen_count')))
      if n<35 and len(part['questions'])>1:issues.append('Brief excerpt to review in context: '+part['title'])
     for q in part['questions']:
      total+=1
      for lang in ('fr','en','ar'):
       tr=q.get('translations',{}).get(lang,{})
       if not tr.get('prompt') or (q.get('why') and not tr.get('why')):issues.append(q['id']+': incomplete '+lang)
       if q.get('options') and len(tr.get('options',[]))!=len(q['options']):issues.append(q['id']+': options '+lang)
      if isinstance(q.get('answer'),int):
       if len(set(map(norm,q['options'])))!=len(q['options']):issues.append(q['id']+': duplicate option')
       if not q.get('why'):issues.append(q['id']+': missing justification')
   papers.append(dict(model=f'M{model:02}',question_slots=total,listening=audio,flags=issues))
  report[provider]=papers
 out=Path('scripts/exam-center/b2/editorial-review.json')
 out.write_text(json.dumps(dict(note='Structural checks and word-rate estimates only. Human review remains necessary for level, semantic equivalence and ambiguity.',papers=report),ensure_ascii=False,indent=2)+'\n')
 print('Reviewed',sum(map(len,report.values())),'papers;',sum(len(p['listening']) for v in report.values() for p in v),'listening scripts;',sum(len(p['flags']) for v in report.values() for p in v),'structural flags')
if __name__=='__main__':main()
