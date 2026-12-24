#!/usr/bin/env python3
"""Erstellt telc-B1-Entwürfe aus projektinternen Originaltexten. Keine Datenbankzugriffe."""
import argparse, copy, json, re, random
from pathlib import Path
from cloze_rules import RULES

ROOT = Path(__file__).resolve().parent
SRC = ROOT.parent / 'de-original-lesen-b1'
OUT = ROOT.parent / 'de-original-skills-b1' / 'telc-b1-sprachbausteine-drafts.json'
READING = ROOT.parent / 'de-original-skills-b1' / 'telc-b1-lesen-teil1-2-drafts.json'
LANGS = ('fr','en','ar')
INSTR = [
 ('Lesen Sie den Text. Wählen Sie für die Lücken 1–10 jeweils a, b oder c.',
  'Lisez le texte et choisissez a, b ou c pour les lacunes 1 à 10.',
  'Read the text and choose a, b or c for gaps 1–10.',
  'اقرأ النص واختر a أو b أو c للفراغات 1–10.'),
 ('Lesen Sie den Text. Wählen Sie für die Lücken 11–20 die passenden Wörter a–o. Jedes Wort darf höchstens einmal verwendet werden.',
  'Lisez le texte et choisissez les mots a à o pour les lacunes 11 à 20. Chaque mot ne peut être utilisé qu’une fois.',
  'Read the text and choose words a–o for gaps 11–20. Use each word at most once.',
  'اقرأ النص واختر الكلمات من a إلى o للفراغات 11–20. لا تستخدم كل كلمة أكثر من مرة.'),
]
# Words are selected in text order. The original case is preserved in the gap.
PREFERRED = [
 ['seit','mit','von','für','ohne','aber','dass','wenn','muss','ist','werden','hat'],
 ['seit','mit','von','für','ohne','weil','dass','wenn','müssen','ist','werden','hat'],
 ['mit','von','für','bei','ohne','weil','dass','wenn','ist','hat','war','werden'],
 ['seit','mit','von','für','ohne','weil','dass','wenn','können','ist','sind','werden'],
 ['seit','mit','von','für','ohne','weil','dass','wenn','können','ist','sind','werden'],
 ['seit','mit','von','für','ohne','weil','dass','wenn','können','ist','sind','werden'],
 ['mit','von','für','bei','ohne','weil','dass','wenn','können','ist','sind','werden'],
 ['mit','von','für','bei','ohne','weil','dass','wenn','können','ist','sind','werden'],
 ['mit','von','für','bei','ohne','weil','dass','wenn','können','ist','sind','werden'],
 ['seit','mit','von','für','ohne','weil','dass','wenn','müssen','ist','sind','werden'],
]
def load(n):
 return json.loads((SRC/f'goethe-b1-lesen-{n:02}.json').read_text())['content']
def choices(body, n):
 matches=list(re.finditer(r'\b[\wäöüß]+\b',body,re.I))
 allowed=set(PREFERRED[n-1])|set(RULES)
 used=set(); chosen=[]
 # Keep variety while preferring function words and a mix of conjunctions and prepositions.
 priorities={w:i for i,w in enumerate(PREFERRED[n-1])}
 for m in sorted(matches,key=lambda x:(priorities.get(x[0].lower(),100),x.start())):
  word=m[0].lower()
  if word in allowed and word in RULES and word not in used:
   used.add(word);chosen.append(m)
  if len(chosen)==10:break
 if len(chosen)!=10:raise ValueError(f'Only {len(chosen)} distinct grammar words M{n}')
 return sorted(chosen,key=lambda m:m.start())
def gap_part(n,part,source):
 # Source drafts occasionally start sentences in lowercase. Normalize only
 # sentence starts before selecting gaps, keeping all wording and offsets intact.
 body=re.sub(r'(^|[.!?]\s+)([a-zäöü])',lambda m:m[1]+m[2].upper(),source['texts'][0]['body'])
 chosen=choices(body,n)
 raw=[m[0] for m in chosen]; words=[w.lower() for w in raw]
 if part==2:
  # Five distractors from other grammatical forms, never duplicates of solutions.
  distractors=[]
  for word in words:
   for alt in RULES[word][0]:
    if alt not in words and alt not in distractors: distractors.append(alt)
  if len(distractors)<5:raise ValueError('Not enough bank distractors')
  # A word at the start of a sentence must retain its capital letter in
  # the bank, just as in the reconstructed German text.
  spellings={m[0].lower():m[0] for m in chosen}
  bank=[spellings[w] for w in words]+distractors[:5];random.Random(n).shuffle(bank)
 else:bank=None
 questions=[];display=body
 for i,m in reversed(list(enumerate(chosen))):
  display=display[:m.start()]+f'({i+1 if part==1 else i+11}) …'+display[m.end():]
 for i,(m,word) in enumerate(zip(chosen,words)):
  gap=i+1 if part==1 else i+11
  alternatives, de, fr, en, ar=RULES[word]
  if word=='werden':
   de,fr,en,ar=('werden ist hier der zum Satz passende Teil der Verbform.',
    'werden fait ici partie de la forme verbale requise.',
    'werden is the required form of the verb here.',
    'تأتي werden هنا ضمن الصيغة الفعلية المطلوبة.')
  if word in ('müssen','dürfen'):
   alternatives=['musst','müsst'] if word=='müssen' else ['darfst','dürft']
  if bank:
   opts=list(bank)
   correct=next(j for j,w in enumerate(bank) if w.lower()==word)
  else:
   opts=[word]+alternatives;random.Random(n*100+gap).shuffle(opts);correct=opts.index(word)
   if m[0][0].isupper():opts=[w.capitalize() for w in opts]
  evidence=body[max(0,m.start()-45):min(len(body),m.end()+55)]
  translations={l:{'prompt':f'{label} {gap}.','options':opts,'why':f'{reason} („{word}“).'}
    for l,label,reason in zip(LANGS,('Complétez la lacune','Complete gap','أكمل الفراغ'),(fr,en,ar))}
  questions.append({'id':f'telc-b1-m{n:02}-sprach-{gap:02}','prompt':f'Ergänzen Sie Lücke {gap}.',
   'options':opts,'answer':correct,**({'unique':True} if part==2 else {}),'why':f'{de} Textstelle: „{evidence}“.','evidence':evidence,'translations':translations,'response_type':'choice'})
 return {'title':f'Sprachbausteine · Teil {part}','instruction':INSTR[part-1][0],
  'texts':[{'title':source['texts'][0]['title'],'body':display}],
  'translations':{l:{'instruction':INSTR[part-1][j], 'texts':source['translations'][l]['texts'],
     'titles':source['translations'][l]['titles']} for j,l in enumerate(LANGS,1)},
  'questions':questions, 'source_reference':f'goethe-b1-lesen-{n:02}-teil-{1 if part==1 else 5}'}
def generate():
 rev=[]
 for n in range(1,11):
  c=load(n)
  parts=[gap_part(n,1,c['parts'][0]),gap_part(n,2,c['parts'][4])]
  rev.append({'model':f'telc-b1-m{n:02}-sprachbausteine','providers':['telc'],'level':'b1','free_access':False,
   'content':{'title':f'telc B1 · Sprachbausteine · Modelltest {n:02}','minutes':30,'pass':60,'skill':'sprachbausteine',
    'catalog_number':n,'exam_group_id':f'telc-b1-modelltest-{n:02}','parts':parts}})
 return {'status':'draft-editorial-review','original':True,
  'editorial_note':'Projektinterne Originaltexte; Lücken und Distraktoren sind für telc neu erstellt. Sprachliche Eindeutigkeit vor Veröffentlichung prüfen.',
  'revisions':rev}
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');args=p.parse_args()
 data=json.dumps(generate(),ensure_ascii=False,indent=2)+'\n'
 if args.check:
  if not OUT.exists() or OUT.read_text()!=data:raise SystemExit('Export stimmt nicht überein.')
 else:OUT.write_text(data)
 print('10 Sprachbausteine-Entwürfe, 200 Lücken')
