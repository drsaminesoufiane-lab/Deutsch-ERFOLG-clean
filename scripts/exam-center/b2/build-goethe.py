"""Build original Goethe B2 practice papers from reviewed multilingual source packs."""
import json, runpy, sys
from pathlib import Path
HERE=Path(__file__).parent
sys.path.insert(0,str(HERE))
from source_loader import PACKS, rows
from importlib import import_module
from random import Random
from source_loader import rows
runpy.run_path(str(HERE/'source-goethe.py'))  # independent pack
first=runpy.run_path(str(HERE/'source-goethe.py'))['PACKS']
runpy.run_path(str(HERE/'source-goethe-more.py'))
for name in ['source-goethe-themes.py','source-goethe-themes-more.py','source-goethe-themes-last.py','source-goethe-final.py']:
    runpy.run_path(str(HERE/name))
packs=first+PACKS
LANGS=('fr','en','ar')
def L(de,fr,en,ar):return dict(de=de,fr=fr,en=en,ar=ar)
def tr(de,fr,en,ar):return L(de,fr,en,ar)
def join(items,sep=' '):return {l:sep.join(x[l] for x in items) for l in ('de',)+LANGS}
def question(id,prompt,options,answer,why,rng):
    order=list(range(len(options)));rng.shuffle(order)
    prefixes={'de':'Die passende Antwort lautet','fr':'La réponse correspondante est','en':'The matching answer is','ar':'الإجابة المطابقة هي'}
    return dict(id=id,prompt=prompt['de'],options=[options[i]['de'] for i in order],
        answer=order.index(answer),why=prefixes['de']+' „'+options[answer]['de']+'“. Beleg: '+why['de'],evidence=why['de'],
        translations={l:dict(prompt=prompt[l],options=[options[i][l] for i in order],
          why=prefixes[l]+' « '+options[answer][l]+' ». '+{'fr':'Passage : ','en':'Evidence: ','ar':'الدليل: '}[l]+why[l]) for l in LANGS})
def part(title,instruction,qs,texts=(),audio=None,listen=1,prep=30):
    p=dict(title=title,instruction=instruction['de'],questions=qs,
        translations={l:dict(instruction=instruction[l]) for l in LANGS})
    if texts:
        p['texts']=[dict(title=t['de'],body=b['de']) for t,b in texts]
        for l in LANGS:p['translations'][l].update(texts=[b[l] for _,b in texts],titles=[t[l] for t,_ in texts])
    if audio:
        p.update(audio_transcript=audio['de'],audio_translations={l:audio[l] for l in LANGS},
                 audio_exam=dict(listen_count=listen,preparation_seconds=prep))
    return p
def task(id,prompt,kind):
    return dict(id=id,prompt=prompt['de'],options=[],response_type=kind,
        rubric=['Aufgabenerfüllung','Kohärenz','Wortschatz','Grammatik und Verständlichkeit'],
        translations={l:dict(prompt=prompt[l],options=[]) for l in LANGS})
def content(skill,minutes,parts):return dict(title=skill,skill=skill,minutes=minutes,parts=parts)
# Labels identify the focus without repeating the evidence verbatim.
LABELS=runpy.run_path(str(HERE/'goethe-labels.py'))['LABELS']
CLUES=runpy.run_path(str(HERE/'goethe-voice-clues.py'))['load']()
LISTEN_EDIT=runpy.run_path(str(HERE/'listening_editorial.py'))['load']()
EDITORIAL=runpy.run_path(str(HERE/'editorial_context.py'))['load']()
CONTEXT=runpy.run_path(str(HERE/'context_cards.py'))['load']('goethe')
PRODUCTION=runpy.run_path(str(HERE/'goethe-production.py'))['PRODUCTION']
audio_factory=runpy.run_path(str(HERE/'goethe-audio.py'))['make']
out=Path('lib/exam-center/catalog/b2-full');out.mkdir(exist_ok=True,parents=True)
for m,p in enumerate(packs,1):
    rng=Random(1200+m); labels=LABELS[m]; serial=0
    def Q(prompt,opts,answer,why):
        global serial
        serial+=1
        return question(f'goethe-b2-m{m:02}-{serial}',prompt,opts,answer,why,rng)
    def labelq(label,options,correct,why):
        return Q(label,options,correct,why)
    people=[L('Person '+c,'Personne '+c,'Person '+c,'الشخص '+c) for c in 'ABCD']
    read=[]
    # 9 statements matched to four people, with repeated choices permitted.
    extra=CLUES[m]
    voices=[join([v]+[text for idx,text,_ in extra if idx==i],' ') for i,v in enumerate(p['voices'])]
    qs=[Q(lab,people,idx,p['voices'][idx]) for lab,idx in labels['voices'][:4]]
    qs += [Q(heading,people,idx,text) for idx,text,heading in extra]
    read.append(part('Teil 1 · Forum',tr('Ordnen Sie die Aussagen den Personen A–D zu. Personen können mehrfach gewählt werden.',
      'Associez les affirmations aux personnes A–D. Une personne peut être choisie plusieurs fois.',
      'Match statements to people A–D. People may be used more than once.','طابق العبارات مع الأشخاص A–D ويمكن تكرار الشخص.'),qs,
      [(people[i],v) for i,v in enumerate(voices)]))
    # Keep connective context between the six missing sentences.
    links=runpy.run_path(str(HERE/'goethe_linking.py'))['load']()[m-1]
    seq=p['sequence']; choices=seq[1:7]+p['rules'][:2]
    order=list(range(8));rng.shuffle(order)
    options=[choices[i] for i in order]
    body=[seq[0]]
    for i in range(6):
        body.append('['+str(10+i)+']')
        if i<5:body.append(links[i])
    body.append(seq[7])
    body={l:' '.join(x if isinstance(x,str) else x[l] for x in body) for l in ('de',)+LANGS}
    qs=[Q(tr('Lücke '+str(10+i),'Lacune '+str(10+i),'Gap '+str(10+i),'الفراغ '+str(10+i)),options,order.index(i),seq[i+1]) for i in range(6)]
    read.append(part('Teil 2 · Text ergänzen',tr('Welche Sätze passen in die Lücken? Zwei Sätze bleiben übrig.',
      'Quels passages complètent le texte ? Deux restent inutilisés.','Which sentences fill the gaps? Two remain unused.','أي الجمل تكمل الفراغات؟ تبقى جملتان.'),qs,
      [(p['topic'],body)]))
    wrong=runpy.run_path(str(HERE/'false_findings.py'))['FALSE'][m-1]
    qs=[Q(lab,[p['findings'][idx],wrong[idx],p['findings'][(idx+2)%6]],0,p['findings'][idx])
         for idx,lab in enumerate(labels['findings'])]
    read.append(part('Teil 3 · Bericht',tr('Welche Aussage beantwortet die jeweilige Frage anhand des Berichts?',
      'Quelle proposition répond à la question selon le rapport ?','Which statement answers the question according to the report?','أي عبارة تجيب عن السؤال وفق التقرير؟'),qs,
      [(p['topic'],join([CONTEXT[m-1],EDITORIAL['goethe'][m-1]]+p['findings'],'\n'))]))
    qs=[Q(lab,[L(c,c,c,c) for c in 'abcdefg'],idx,p['views'][idx]) for idx,lab in enumerate(labels['views'])]
    read.append(part('Teil 4 · Meinungen',tr('Ordnen Sie den Überschriften die passenden Meinungen zu. Eine Meinung bleibt übrig.',
      'Associez les titres aux opinions. Une opinion reste inutilisée.','Match headings to opinions. One opinion remains unused.','طابق العناوين مع الآراء ويبقى رأي واحد.'),qs,
      [(L(c,c,c,c),v) for c,v in zip('abcdefg',p['views'])]))
    # The regulation paragraphs are matched to headings in a table of contents.
    headings=labels['rules']+labels['findings'][:4]+[labels['views'][0]]
    order=list(range(8));rng.shuffle(order)
    options=[headings[i] for i in order]
    qs=[Q(p['rules'][idx],options,order.index(idx),p['rules'][idx]) for idx in range(3)]
    read.append(part('Teil 5 · Regelungen',tr('Welche Überschrift passt zum Absatz? Fünf Überschriften bleiben übrig.',
      'Quel titre correspond au paragraphe ? Cinq titres restent inutilisés.',
      'Which heading fits the paragraph? Five headings remain unused.',
      'أي عنوان يناسب الفقرة؟ تبقى خمسة عناوين دون استخدام.'),
      qs,[(L('Inhaltsverzeichnis','Sommaire','Contents','الفهرس'),{l:'\n'.join(chr(97+j)+'. '+o[l] for j,o in enumerate(options)) for l in ('de',)+LANGS})]))
    # Audio source records contain independently authored scripts and question sets.
    aud=audio_factory(p,m,L,join,labels); listening=[]
    for j,entry in enumerate(aud):
        script,questions,section,listen,prep=entry
        # Introduce the interview and lecture with the original setting.
        if section == 2:
            script=join([CONTEXT[m-1],LISTEN_EDIT['goethe'][m-1],script],'\n')
        qs=[Q(prompt,opts,correct,why) for prompt,opts,correct,why in questions]
        listening.append(part(f'Teil {section} · Text {j+1}',tr(
          'Hören Sie den Text '+('zweimal' if listen==2 else 'einmal')+' und wählen Sie die passende Antwort.',
          'Écoutez le texte '+('deux fois' if listen==2 else 'une fois')+' et choisissez la réponse appropriée.',
          'Listen to the text '+('twice' if listen==2 else 'once')+' and choose the appropriate answer.',
          'استمع إلى النص '+('مرتين' if listen==2 else 'مرة')+' واختر الإجابة المناسبة.'),qs,
          audio=script,listen=listen,prep=prep))
    assert sum(len(x['questions']) for x in read)==30
    assert sum(len(x['questions']) for x in listening)==30
    writing,speaking=PRODUCTION[m]
    writeparts=[part('Teil '+str(i+1),tr('Bearbeiten Sie die Schreibaufgabe.','Réalisez la tâche écrite.','Complete the writing task.','أنجز مهمة الكتابة.'),
        [task(f'goethe-b2-m{m:02}-write-{i}',t,'text')]) for i,t in enumerate(writing)]
    speakparts=[part('Teil '+str(i+1),tr('Bearbeiten Sie die mündliche Aufgabe.','Réalisez la tâche orale.','Complete the speaking task.','أنجز المهمة الشفهية.'),
        [task(f'goethe-b2-m{m:02}-speak-{i}',t,'audio')]) for i,t in enumerate(speaking)]
    catalog=dict(lesen=content('lesen',65,read),hoeren=content('hoeren',40,listening),
        schreiben=content('schreiben',75,writeparts),sprechen=content('sprechen',15,speakparts))
    (out/f'goethe-m{m:02}.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n')
