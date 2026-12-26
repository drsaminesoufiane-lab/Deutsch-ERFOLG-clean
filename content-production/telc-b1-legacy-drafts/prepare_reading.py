#!/usr/bin/env python3
"""Offline telc B1 reading drafts from project-authored German texts."""
import argparse, copy, json, random, re
from pathlib import Path
from reading_extra import EXTRA
from reading_groups import GROUPS
from export_import_drafts import export
ROOT=Path(__file__).resolve().parent
SRC=ROOT.parent/'de-original-lesen-b1'
OUT=ROOT.parent/'de-original-skills-b1'/'telc-b1-lesen-teil1-2-drafts.json'
LANGS=('fr','en','ar')
# Heading translations for source notices whose original headings are just letters.
HEADINGS={
1:"""Fahrräder reparieren|Réparer des vélos|Bicycle repairs|إصلاح الدراجات
Fotografieren am Abend|Photographier le soir|Evening photography|التصوير مساءً
Zimmer für Studierende|Chambres pour étudiants|Rooms for students|غرف للطلاب
Die Stadt mit Kindern entdecken|Découvrir la ville en famille|Explore the city with children|اكتشاف المدينة مع الأطفال
Im Tierheim helfen|Aider au refuge animalier|Help at the animal shelter|المساعدة في مأوى الحيوانات
Vegetarisch kochen lernen|Apprendre la cuisine végétarienne|Learn vegetarian cooking|تعلم الطبخ النباتي
Schwimmen für Erwachsene|Natation pour adultes|Swimming for adults|السباحة للكبار
Hilfe am Computer für Senioren|Aide informatique pour seniors|Computer help for seniors|مساعدة الحاسوب لكبار السن
Klavier für Fortgeschrittene|Piano pour avancés|Piano for advanced learners|البيانو للمتقدمين
Wandern in den Bergen|Randonnée en montagne|Mountain hiking|المشي في الجبال""",
2:"""Deutsch beim Spazieren üben|Pratiquer l’allemand en marchant|Practice German on a walk|ممارسة الألمانية أثناء المشي
Kinderbetreuung am Abend|Garde d’enfants le soir|Evening childcare|رعاية الأطفال مساءً
Wäsche selbst waschen|Laver son linge soi-même|Self-service laundry|غسل الملابس ذاتيًا
Mit Hunden spazieren gehen|Promener des chiens|Walk dogs|التنزه مع الكلاب
Schnelle vegetarische Gerichte|Plats végétariens rapides|Quick vegetarian meals|أطباق نباتية سريعة
Gebrauchte Haushaltswaren kaufen|Acheter des articles ménagers d’occasion|Buy used household goods|شراء أدوات منزلية مستعملة
Schulkindern beim Lernen helfen|Aider les écoliers à apprendre|Help schoolchildren study|مساعدة التلاميذ في الدراسة
Kleine Fahrradreparaturen|Petites réparations de vélos|Small bicycle repairs|إصلاحات بسيطة للدراجات
Regionales Gemüse abholen|Retirer des légumes locaux|Collect local vegetables|استلام خضار محلية
Fotografieren für Anfänger|Photo pour débutants|Photography for beginners|التصوير للمبتدئين""",
10:"""Bücher und Ernährungsberatung|Livres et conseils nutritionnels|Books and nutrition advice|كتب ونصائح غذائية
Regionale Produkte im Rathaus|Produits locaux à la mairie|Local products at town hall|منتجات محلية في البلدية
Eine Küche stundenweise mieten|Louer une cuisine à l’heure|Rent a kitchen by the hour|استئجار مطبخ بالساعة
Gemüse selbst ernten|Récolter ses légumes|Pick your own vegetables|قطف الخضار بنفسك
Beratung bei Unverträglichkeiten|Conseils sur les intolérances|Advice on intolerances|نصائح بشأن عدم التحمل
Ein Kochkurs für Anfänger|Cours de cuisine pour débutants|Cooking for beginners|دورة طبخ للمبتدئين
Küchengeräte gemeinsam reparieren|Réparer ensemble les appareils de cuisine|Repair kitchen appliances together|إصلاح أجهزة المطبخ معًا
Einkaufen am Bahnhof|Faire ses courses à la gare|Shopping at the station|التسوق عند المحطة
Übrige Backwaren abholen|Récupérer les invendus de boulangerie|Collect leftover baked goods|استلام المخبوزات المتبقية
Zusammen als Familie kochen|Cuisiner en famille|Cook together as a family|الطبخ مع الأسرة"""}
def load(n):
 return json.loads((SRC/f'goethe-b1-lesen-{n:02}.json').read_text())['content']
def clean_title(s):
 return re.sub(r'^[A-Ja-jأ-ي][. ·:]\s*','',s).strip()
def notices(n,part):
 if n==10:
  texts=[re.sub(r'^[A-J]\s+','',line) for line in part['texts'][0]['body'].splitlines()]
  trans={l:[re.sub(r'^[A-Jأ-ي]\s+','',line) for line in part['translations'][l]['texts'][0].splitlines()] for l in LANGS}
 else:
  texts=[t['body'] for t in part['texts']]
  trans={l:part['translations'][l]['texts'] for l in LANGS}
 if n in HEADINGS:
  headings=[line.split('|') for line in HEADINGS[n].splitlines()]
 else:
  headings=[[clean_title(t['title'])]+[clean_title(part['translations'][l]['titles'][i]) for l in LANGS] for i,t in enumerate(part['texts'])]
 assert len(texts)==len(headings)==10 and all(len(trans[l])==10 for l in LANGS)
 # The original notice labels often repeat the heading verbatim. Keep the
 # informative body, so matching requires reading the notice.
 def without_label(s):
  m=re.match(r'^([^:]{1,60})\s*:\s*(.+)$',s)
  return m.group(2) if m else s
 texts=[without_label(s) for s in texts]
 trans={l:[without_label(s) for s in trans[l]] for l in LANGS}
 rng=random.Random(n*91); selected=sorted(rng.sample(range(10),5))
 order=list(range(10));rng.shuffle(order)
 opts=[headings[i][0] for i in order]
 instr=['Lesen Sie die fünf Texte. Welche Überschrift passt? Ordnen Sie zu. Jede Überschrift darf nur einmal verwendet werden. Fünf Überschriften bleiben übrig.',
        'Lisez les cinq textes et associez les titres. Chaque titre ne peut être utilisé qu’une fois. Cinq titres restent inutilisés.',
        'Read the five texts and match the headings. Use each heading at most once. Five headings are not needed.',
        'اقرأ النصوص الخمسة وطابق العناوين. استخدم كل عنوان مرة واحدة على الأكثر. تبقى خمسة عناوين دون استخدام.']
 qs=[]
 for j,i in enumerate(selected):
  evidence=texts[i]
  tr={l:{'prompt':f'{label} {j+1}', 'options':[headings[k][z+1] for k in order],
         'why':f'{headings[i][z+1]} — {trans[l][i]}'}
      for z,(l,label) in enumerate(zip(LANGS,('Titre du texte','Heading for text','عنوان النص')))}
  qs.append({'id':f'telc-b1-m{n:02}-lesen1-{j+1:02}','prompt':f'Welche Überschrift passt zu Text {j+1}?',
    'options':opts,'unique':True,'weight':1,'answer':order.index(i),'why':f'„{headings[i][0]}“ fasst das Angebot zusammen. {evidence}',
    'evidence':evidence,'translations':tr,'response_type':'choice'})
 return {'title':'Lesen · Teil 1','instruction':instr[0],
   'texts':[{'title':f'Text {j+1}','body':texts[i]} for j,i in enumerate(selected)],
   'translations':{l:{'instruction':instr[z+1],'texts':[trans[l][i] for i in selected]} for z,l in enumerate(LANGS)},
   'questions':qs,'source_reference':f'goethe-b1-lesen-{n:02}-teil-3'}
def article(n,part):
 body=part['texts'][0]['body']
 extra=[[v.strip() for v in line.split('|')] for line in EXTRA[n-1].splitlines()]
 assert len(extra)==4 and all(len(x)==4 for x in extra)
 qs=[]
 for j,q in enumerate(part['questions']):
  q=copy.deepcopy(q);q['id']=f'telc-b1-m{n:02}-lesen2-{j+1:02}'
  q['weight']=1
  qs.append(q)
 # The supplementary question uses the same evidence as a directly related rule.
 evidence=[None,None,'Eine Verlängerung ist einmal möglich, wenn keine andere Person das Buch vorgemerkt hat.',
 'Gruppen können den Arbeitsraum im Erdgeschoss kostenlos nutzen, wenn sie ihn vorher reservieren.',
 'Die kostenlosen Bewegungskurse finden von April bis September im Stadtpark statt.',
 'Die Führung findet auf Deutsch statt.',
 'Jugendliche zwischen 13 und 17 Jahren können den Lesepass ab September in jeder Stadtteilbibliothek erhalten.',
 'Fahrräder müssen telefonisch spätestens zwei Tage vor der Abfahrt angemeldet werden.',
 'Am ersten Mittwoch im Monat berät eine Fachfrau zu Elektrogeräten.',
 'Geöffnet ist montags bis freitags von 9 bis 18 Uhr und samstags bis 14 Uhr.'][n-1]
 if n==1: evidence='Wer seinen Ausweis verloren hat, meldet sich direkt an der Information.'
 if n==2: evidence='Das WLAN ist kostenlos.'
 assert evidence in body,(n,evidence)
 q={'id':f'telc-b1-m{n:02}-lesen2-05','prompt':extra[0][0], 'options':[r[0] for r in extra[1:]],
    'answer':0,'why':f'Der Text sagt: „{evidence}“','evidence':evidence,'response_type':'choice',
    'translations':{l:{'prompt':extra[0][i+1],'options':[r[i+1] for r in extra[1:]],
        'why':f"{('Réponse indiquée dans le texte', 'Answer stated in the text', 'الإجابة مذكورة في النص')[i]}: {extra[1][i+1]}"} for i,l in enumerate(LANGS)}}
 qs.append(q)
 # Shuffle correct option positions deterministically, retaining translation alignment.
 for j,q in enumerate(qs):
  q['id']=f'telc-b1-m{n:02}-lesen2-{j+1:02}'
  q['weight']=1
  order=list(range(3));random.Random(n*10+j).shuffle(order)
  q['answer']=order.index(q['answer']);q['options']=[q['options'][k] for k in order]
  for l in LANGS:q['translations'][l]['options']=[q['translations'][l]['options'][k] for k in order]
 instr=['Lesen Sie den Text. Wählen Sie bei jeder Aufgabe a, b oder c.',
  'Lisez le texte et choisissez a, b ou c pour chaque question.',
  'Read the text and choose a, b or c for each question.',
  'اقرأ النص واختر a أو b أو c لكل سؤال.']
 return {'title':'Lesen · Teil 2','instruction':instr[0],'texts':copy.deepcopy(part['texts']),
  'translations':{l:{'instruction':instr[z+1],'texts':part['translations'][l]['texts']} for z,l in enumerate(LANGS)},
  'questions':qs,'source_reference':f'goethe-b1-lesen-{n:02}-teil-5'}
def generate():
 rev=[]
 for n in range(1,11):
  c=load(n)
  name=GROUPS[n-1]
  named=json.loads((ROOT/'lesen-teil-3'/(name+'.json')).read_text())
  third=export(named)['revisions'][0]['content']['parts'][0]
  third['source_reference']='telc-b1-lesen-teil3-'+name.replace(' ','-')
  rev.append({'model':f'telc-b1-m{n:02}-lesen','providers':['telc'],'level':'b1','free_access':False,
   'content':{'title':f'telc B1 · Lesen · Modelltest {n:02} · {named["title"]}','minutes':30,'pass':60,'skill':'lesen',
    'catalog_number':n,'exam_group_id':f'telc-b1-modelltest-{n:02}',
    'parts':[notices(n,c['parts'][2]),article(n,c['parts'][4]),third]}})
 return {'status':'draft-editorial-review','original':True,
  'editorial_note':'Projektinterne Originaltexte für telc adaptiert; Die Zuordnung von Teil 3 ist ein redaktioneller Vorschlag.',
  'revisions':rev}
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');args=p.parse_args()
 data=json.dumps(generate(),ensure_ascii=False,indent=2)+'\n'
 if args.check:
  if not OUT.exists() or OUT.read_text()!=data:raise SystemExit('Export stimmt nicht überein.')
 else:OUT.write_text(data)
 print('10 Lesen-Entwürfe, 200 Aufgaben')
