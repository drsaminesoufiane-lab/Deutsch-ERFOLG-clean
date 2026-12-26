"""Build original ÖSD and telc B2 practice material locally. No network or TTS."""
import runpy,sys,json,re
from pathlib import Path
from random import Random
here=Path(__file__).parent
sys.path.insert(0,str(here))
from source_loader import PACKS
sources=runpy.run_path(str(here/'other_sources.py'))['load']()
assert all(len(v)==10 for v in sources.values())
listen_edit=runpy.run_path(str(here/'listening_editorial.py'))['load']()
editorial=runpy.run_path(str(here/'editorial_context.py'))['load']()
contexts=runpy.run_path(str(here/'context_cards.py'))['load']
labels=runpy.run_path(str(here/'other_labels.py'))['load']()
langs=('de','fr','en','ar')
def L(a,b,c,d):return dict(zip(langs,(a,b,c,d)))
def lit(s):return dict.fromkeys(langs,s)
def join(xs,sep=' '):return {l:sep.join(x[l] for x in xs) for l in langs}
def Q(id,prompt,options,correct,why,rng):
    order=list(range(len(options)));rng.shuffle(order)
    prefixes={'de':'Die passende Antwort lautet','fr':'La réponse correspondante est','en':'The matching answer is','ar':'الإجابة المطابقة هي'}
    return dict(id=id,prompt=prompt['de'],options=[options[i]['de'] for i in order],answer=order.index(correct),
      why=prefixes['de']+' „'+options[correct]['de']+'“. Beleg: '+why['de'],evidence=why['de'],
      translations={l:dict(prompt=prompt[l],options=[options[i][l] for i in order],
        why=prefixes[l]+' « '+options[correct][l]+' ». '+{'fr':'Passage : ','en':'Evidence: ','ar':'الدليل: '}[l]+why[l]) for l in langs[1:]})
def gap(id,prompt,answer,why):
    return dict(id=id,prompt=prompt['de'],options=[],answer=answer,response_type='gap',why=why['de'],
        translations={l:dict(prompt=prompt[l],options=[],why=why[l]) for l in langs[1:]})
def P(title,ins,qs,texts=(),audio=None,listen=1):
    p=dict(title=title,instruction=ins['de'],questions=qs,translations={l:dict(instruction=ins[l]) for l in langs[1:]})
    if texts:
        p['texts']=[dict(title=t['de'],body=b['de']) for t,b in texts]
        for l in langs[1:]:p['translations'][l].update(titles=[t[l] for t,b in texts],texts=[b[l] for t,b in texts])
    if audio:p.update(audio_transcript=audio['de'],audio_translations={l:audio[l] for l in langs[1:]},audio_exam=dict(listen_count=listen,preparation_seconds=90))
    return p
def C(skill,minutes,parts):return dict(skill=skill,title=skill,minutes=minutes,parts=parts)
def task(id,prompt,kind):
    return dict(id=id,prompt=prompt['de'],options=[],response_type=kind,
      rubric=['Aufgabenerfüllung','Kohärenz und Interaktion','Wortschatz','Grammatik und Verständlichkeit'],
      translations={l:dict(prompt=prompt[l],options=[]) for l in langs[1:]})
def generate(provider,m,p):
    rng=Random(8100+m+(0 if provider=='oesd' else 100)); n=0
    def ident():
        nonlocal n
        n+=1
        return f'{provider}-b2-m{m:02}-{n}'
    def q(prompt,opts,idx,why):return Q(ident(),prompt,opts,idx,why,rng)
    topic=p['topic']; findings=p['findings']; views=p['views']; rules=p['rules']; seq=p['sequence']
    focuses=labels[provider][m-1]
    true=L('Richtig','Vrai','True','صحيح'); false=L('Falsch','Faux','False','خطأ')
    def truth(statement,source,valid):
        return q(statement,[true,false],0 if valid else 1,source)
    def negate(v):
        return L('Die Aussage „'+v['de']+'“ trifft nicht zu.',
                 'L’affirmation « '+v['fr']+' » est fausse.',
                 'The statement “'+v['en']+'” is false.',
                 'العبارة «'+v['ar']+'» غير صحيحة.')
    from other_false import load as false_claims
    false_claims=false_claims()[provider][m-1]
    def truthset(items):
        return [truth(v if i%3!=1 else negate(v),v,i%3!=1) for i,v in enumerate(items)]
    if provider=='oesd':
        # Aufgabe 1: five three-choice questions on a single report.
        labs=p['findings']
        read=[P('Aufgabe 1 · Reportage',L('Lesen Sie den Bericht und wählen Sie A, B oder C.','Lisez le reportage et choisissez A, B ou C.','Read the report and choose A, B or C.','اقرأ التقرير واختر A أو B أو C.'),
            [q(focuses[i],[findings[i],false_claims[(i//2)%3],findings[(i+2)%6]] if i%2 else [findings[i],findings[(i+2)%6],findings[(i+4)%6]],0,findings[i]) for i in range(5)],[(topic,join([contexts(provider)[m-1],editorial[provider][m-1]]+findings,'\n'))])]
        # Five short texts are matched to ten headings; headings are not the texts.
        hs=focuses[:5]+[focuses[5]]+rules
        order=list(range(10));rng.shuffle(order)
        shown=[hs[i] for i in order]
        read.append(P('Aufgabe 2 · Überschriften',L('Ordnen Sie den fünf Texten die passenden Überschriften zu. Fünf bleiben übrig.',
          'Associez les cinq textes aux titres. Cinq restent inutilisés.','Match five texts to headings. Five remain unused.',
          'طابق النصوص الخمسة بالعناوين وتبقى خمسة.'),
          [q(L('Text '+str(i+1),'Texte '+str(i+1),'Text '+str(i+1),'النص '+str(i+1)),shown,order.index(i),findings[i]) for i in range(5)],
          [(lit(str(i+1)),v) for i,v in enumerate(findings[:5])]))
        # Aufgabe 3: reconstruct clipped word endings (one to three letters).
        gapqs=[]; masked_sentences=[]
        source=[contexts(provider)[m-1]]+findings+rules
        # Reconstruct a newspaper's cut-off right margin, one ending per line.
        words=join(source)['de'].split()
        eligible=[i for i,w in enumerate(words) if len(re.sub(r'[^A-Za-zÄÖÜäöüß]','',w))>=5]
        assert len(eligible)>=20
        selected=[eligible[round(i*(len(eligible)-1)/19)] for i in range(20)]
        start=0
        for count,end in enumerate(selected,1):
            match=re.match(r'([A-Za-zÄÖÜäöüß]+)(.*)',words[end])
            if not match:
                match=re.search(r'([A-Za-zÄÖÜäöüß]+)([^A-Za-zÄÖÜäöüß]*)$',words[end])
                word=match.group(1)
            else:word=match.group(1)
            suffix=word[-2:] if len(word)>6 else word[-1:]
            masked_word=words[end].replace(word,word[:-len(suffix)],1)
            masked_sentences.append(' '.join(words[start:end]+[masked_word]))
            start=end+1
            prompt=L('Ergänzen Sie das Zeilenende '+str(count)+'.','Complétez la fin de la ligne '+str(count)+'.',
                     'Complete the end of line '+str(count)+'.','أكمل نهاية السطر '+str(count)+'.')
            why=L('Das Wort am Zeilenende lautet „'+word+'“.',
                  'Le mot en fin de ligne est « '+word+' ».',
                  'The word at the end of the line is “'+word+'”.',
                  'الكلمة في نهاية السطر «'+word+'».')
            gapqs.append(gap(ident(),prompt,suffix,why))
        if start<len(words):masked_sentences.append(' '.join(words[start:]))
        masked_text=L('\n'.join(masked_sentences),
                      ' '.join(x['fr'] for x in source),
                      ' '.join(x['en'] for x in source),
                      ' '.join(x['ar'] for x in source))
        read.append(P('Aufgabe 3 · Wortteile',L('Ergänzen Sie die fehlenden Buchstaben (höchstens drei).',
          'Complétez les lettres manquantes (trois au maximum).','Complete the missing letters (up to three).',
          'أكمل الحروف الناقصة بحد أقصى ثلاثة.'),gapqs,[(L('Zeitungsartikel','Article','Article','مقال'),masked_text)]))
        letter,answers=runpy.run_path(str(here/'oesd_gaps.py'))['load']()[m-1]
        gapqs=[]
        for i,variants in enumerate(answers):
            prompt=L('Ergänzen Sie Lücke '+str(i+1)+' im Werbebrief.',
                     'Complétez la lacune '+str(i+1)+' de la lettre.',
                     'Complete gap '+str(i+1)+' in the letter.',
                     'أكمل الفراغ '+str(i+1)+' في الرسالة.')
            why=L('Im Brief passt „'+variants[0]+'“ in diese Lücke.',
                  'Dans cette lettre, « '+variants[0]+' » convient ici.',
                  'In this letter “'+variants[0]+'” fits the gap.',
                  'تتناسب «'+variants[0]+'» مع هذا الفراغ.')
            item=gap(ident(),prompt,variants[0],why)
            item['accepted']=variants[1:]
            gapqs.append(item)
        read.append(P('Aufgabe 4 · Werbebrief',L('Ergänzen Sie jede Lücke mit einem Wort.',
          'Complétez chaque lacune par un mot.','Fill each gap with one word.','أكمل كل فراغ بكلمة واحدة.'),
          gapqs,[(L('Werbebrief','Lettre publicitaire','Advertising letter','رسالة إعلانية'),letter)]))
        listen=[P('Aufgabe 1 · Radiosendung',L('Hören Sie zweimal und entscheiden Sie richtig oder falsch.','Écoutez deux fois et choisissez vrai ou faux.','Listen twice and choose true or false.','استمع مرتين واختر صحيحا أو خطأ.'),[truth(findings[i] if i%2==0 else false_claims[i//2],findings[i],i%2==0) for i in range(6)]+[truth(seq[i],seq[i],True) for i in range(4)],audio=join([contexts(provider)[m-1],listen_edit[provider][m-1]]+findings+seq[:4],'\n'),listen=2)]
        from oesd_comparison import make as comparison
        title,rows=comparison(m)
        turns=[L('A: Wir vergleichen heute '+title['de']+'. B: Gern, sehen wir uns die Angaben einzeln an.',
          'A : Comparons '+title['fr']+'. B : Regardons les détails.',
          'A: Let us compare '+title['en']+'. B: Let us check the details.',
          'أ: نقارن اليوم '+title['ar']+'. ب: لنراجع التفاصيل.')]
        qs=[]
        def append_turn(de,fr,en,ar):
            v=L(de,fr,en,ar)
            turns.append(v)
            return v
        for i,(label,values) in enumerate(rows[:5]):
            speech=append_turn(
              'A: Was gilt beim Merkmal „'+label['de']+'“? B: Für Angebot A gilt '+values[0]['de']+', für B '+values[1]['de']+' und für C '+values[2]['de']+'.',
              'A : Pour « '+label['fr']+' » ? B : A : '+values[0]['fr']+', B : '+values[1]['fr']+', C : '+values[2]['fr']+'.',
              'A: What about '+label['en']+'? B: A: '+values[0]['en']+', B: '+values[1]['en']+', C: '+values[2]['en']+'.',
              'أ: ماذا عن '+label['ar']+'؟ ب: أ '+values[0]['ar']+'، ب '+values[1]['ar']+'، ج '+values[2]['ar']+'.')
            for target in range(3):
                letter='ABC'[target]
                prompt=L('Angebot '+letter+' · '+label['de'],
                         'Offre '+letter+' · '+label['fr'],
                         'Offer '+letter+' · '+label['en'],
                         'العرض '+letter+' · '+label['ar'])
                item=q(prompt,values,target,speech)
                item['measurement']={'row':i,'column':target}
                qs.append(item)
        # Each feature row compares two independent features across all three offers.
        # The fifth feature is paired with the first on the last row.
        for j in range(5):
            label1,mask1=rows[5+j]
            label2,mask2=rows[5+(j+1)%5]
            letters='ABC'
            def present(mask):return ', '.join(c for c,yes in zip(letters,mask) if yes)
            speech=append_turn(
              'A: Welche Angebote haben „'+label1['de']+'“ und welche „'+label2['de']+'“? B: '+label1['de']+' gilt für '+present(mask1)+', '+label2['de']+' für '+present(mask2)+'.',
              'A : Quelles offres ont « '+label1['fr']+' » et « '+label2['fr']+' » ? B : '+label1['fr']+' : '+present(mask1)+' ; '+label2['fr']+' : '+present(mask2)+'.',
              'A: Which offers have '+label1['en']+' and '+label2['en']+'? B: '+label1['en']+': '+present(mask1)+'; '+label2['en']+': '+present(mask2)+'.',
              'أ: أي عروض تشمل '+label1['ar']+' و'+label2['ar']+'؟ ب: '+label1['ar']+' '+present(mask1)+'، '+label2['ar']+' '+present(mask2)+'.')
            for target in range(3):
                letter=letters[target]
                prompt=L('Angebot '+letter+' · '+label1['de']+' / '+label2['de'],
                         'Offre '+letter+' · '+label1['fr']+' / '+label2['fr'],
                         'Offer '+letter+' · '+label1['en']+' / '+label2['en'],
                         'العرض '+letter+' · '+label1['ar']+' / '+label2['ar'])
                opts=[L('Keines','Aucun','Neither','لا شيء'),label1,label2,
                      L('Beides','Les deux','Both','كلاهما')]
                masks=[0,1,2,3]
                item=q(prompt,opts,int(mask1[target])+2*int(mask2[target]),speech)
                # Keep the shuffled display indices mapped to selected feature bits.
                item['measurement']={'row':5+j,'column':target,'masks':[
                    next(k for k,o in enumerate(opts) if o['de']==display) for display in item['options']]}
                qs.append(item)
        listen.append(P('Aufgabe 2 · Vergleichsgespräch',L('Hören Sie einmal und vergleichen Sie die drei Angebote. Markieren Sie alle passenden Angaben.',
          'Écoutez une fois et comparez les trois offres. Sélectionnez les indications correspondantes.',
          'Listen once and compare the three offers. Select the matching information.',
          'استمع مرة وقارن العروض الثلاثة وحدد المعلومات المناسبة.'),qs,audio=join(turns,'\n')))

    else:
        # Five separate texts with ten headings. Headings describe the focus,
        # while the texts contain the supporting facts, not the headings.
        hs=focuses[:5]+[focuses[5]]+rules
        order=list(range(10));rng.shuffle(order)
        headings=[hs[i] for i in order]
        read=[P('Teil 1 · Globalverstehen',L('Ordnen Sie jedem Text eine Überschrift zu. Fünf bleiben übrig.',
          'Associez chaque texte à un titre. Cinq restent inutilisés.','Match each text to a heading. Five remain unused.',
          'طابق كل نص بعنوان وتبقى خمسة.'),
          [q(L('Text '+str(i+1),'Texte '+str(i+1),'Text '+str(i+1),'النص '+str(i+1)),headings,order.index(i),findings[i]) for i in range(5)],
          [(L('Text '+str(i+1),'Texte '+str(i+1),'Text '+str(i+1),'النص '+str(i+1)),
            join([contexts(provider)[m-1],editorial[provider][m-1]]) if i==0 else findings[i]) for i in range(5)])]
        read.append(P('Teil 2 · Detailverstehen',L('Lesen Sie den Bericht und wählen Sie A, B oder C.','Lisez le rapport et choisissez A, B ou C.','Read the report and choose A, B or C.','اقرأ التقرير واختر A أو B أو C.'),
          [q(focuses[i],[findings[i],false_claims[(i//2)%3],findings[(i+2)%6]] if i%2 else [findings[i],findings[(i+2)%6],findings[(i+4)%6]],0,findings[i]) for i in range(5)],[(topic,join([contexts(provider)[m-1],editorial[provider][m-1]]+findings,'\n'))]))
        # Twelve notices for ten situations. Two situations have no matching notice.
        from telc_notices import load as extra_notices
        extra=extra_notices()[m-1]
        notices=rules+views+[extra[0]]
        letters='ABCDEFGHIJKL'
        targets=[(p['rules'][i],i) for i in range(3)]
        targets += [(views[i],4+i) for i in range(4)]
        targets += [(focuses[0],11),(extra[2],12),(extra[3],12)]
        rng.shuffle(targets)
        order=list(range(12));rng.shuffle(order)
        displayed=[notices[i] for i in order]
        qs=[q(v,[lit(c) for c in letters]+[lit('X')],order.index(idx) if idx<12 else 12,
             notices[idx] if idx<12 else join(notices,' ')) for v,idx in targets]
        read.append(P('Teil 3 · Selektives Verstehen',L('Ordnen Sie die Situationen den Anzeigen A–L zu. Wenn keine passt, wählen Sie X.',
          'Associez les situations aux annonces A–L ou choisissez X.','Match situations to notices A–L or choose X.',
          'طابق المواقف مع الإعلانات A–L أو اختر X.'),qs,[(lit(c),v) for c,v in zip(letters,displayed)]))
        from language_bank import make_language
        sb=make_language(m,ident,q,P,L,lit)
        from telc_listening import NEWS
        news=[[L(*line.split('|')) for line in row.splitlines()] for row in NEWS][m-1]
        # Each first-part news item is heard once; the sixth has no written statement.
        # The later recordings use a separate interview and a separate report.
        from telc_news_contrasts import load as news_contrasts
        contrasts=news_contrasts()[m-1]
        briefqs=[truth(news[i] if i%2==0 else contrasts[i//2],news[i],i%2==0) for i in range(5)]
        listen=[P('Teil 1 · Nachrichten',L('Hören Sie sechs Meldungen einmal. Entscheiden Sie zu den fünf Aussagen richtig oder falsch.',
          'Écoutez six nouvelles une fois. Choisissez vrai ou faux pour les cinq affirmations.',
          'Listen to six news items once. Mark the five statements true or false.',
          'استمع إلى ستة أخبار مرة وحدد صحة العبارات الخمس.'),briefqs,audio=join(news,'\n'))]
        interview=[contexts(provider)[m-1],listen_edit[provider][m-1]]
        interview_facts=findings+rules
        for i,fact in enumerate(interview_facts):
            if i<6:
                focus=focuses[i]
                questions=[
                    L('A: Wie sieht es beim Thema „'+focus['de']+'“ aus?', 'A : Qu’en est-il de « '+focus['fr']+' » ?', 'A: What is the situation regarding “'+focus['en']+'”?', 'أ: ما الوضع بشأن «'+focus['ar']+'»؟'),
                    L('A: Was sollten wir zu „'+focus['de']+'“ wissen?', 'A : Que faut-il savoir sur « '+focus['fr']+' » ?', 'A: What should we know about “'+focus['en']+'”?', 'أ: ماذا ينبغي أن نعرف عن «'+focus['ar']+'»؟'),
                    L('A: Können Sie „'+focus['de']+'“ näher erläutern?', 'A : Pouvez-vous préciser « '+focus['fr']+' » ?', 'A: Could you explain “'+focus['en']+'” in more detail?', 'أ: هل يمكن توضيح «'+focus['ar']+'»؟')]
                reply={l:'B: '+fact[l] for l in langs}
                interview.extend([questions[i%3],reply])
            else: interview.append(fact)
        qs=[truth(false_claims[i//2] if i in (1,3,5) else v,v,i not in (1,3,5)) for i,v in enumerate(interview_facts)]
        listen.append(P('Teil 2 · Interview',L('Hören Sie das Interview einmal. Entscheiden Sie richtig oder falsch.',
          'Écoutez l’entretien une fois. Choisissez vrai ou faux.','Listen to the interview once. Mark true or false.',
          'استمع إلى المقابلة مرة واختر صحيحا أو خطأ.'),qs,audio=join(interview,'\n')))
        report=[contexts(provider)[m-1],listen_edit[provider][m-1]]+views[:5]
        qs=[truth(v if i%2==0 else negate(v),v,i%2==0) for i,v in enumerate(views[:5])]
        listen.append(P('Teil 3 · Bericht',L('Hören Sie den Bericht einmal. Entscheiden Sie richtig oder falsch.',
          'Écoutez le rapport une fois. Choisissez vrai ou faux.','Listen to the report once. Mark true or false.',
          'استمع إلى التقرير مرة واختر صحيحا أو خطأ.'),qs,audio=join(report,'\n')))

    from other_production import production
    writing,speaking=production(m,provider,ident,P,L,task)
    if provider=='oesd':return dict(lesen=C('lesen',90,read),hoeren=C('hoeren',30,listen),schreiben=C('schreiben',90,writing),sprechen=C('sprechen',15,speaking))
    return dict(lesen=C('lesen',90,read),sprachbausteine=C('sprachbausteine',90,sb),hoeren=C('hoeren',20,listen),schreiben=C('schreiben',30,writing),sprechen=C('sprechen',15,speaking))
out=Path('lib/exam-center/catalog/b2-full')
for provider in ('oesd','telc'):
    for m,p in enumerate(sources[provider],1):
        data=generate(provider,m,p)
        (out/f'{provider}-m{m:02}.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
