"""Original Goethe B2 listening scripts and evidence-linked tasks. No TTS."""
import runpy
from pathlib import Path
from random import Random
FALSE=runpy.run_path(str(Path(__file__).with_name('false_findings.py')))['FALSE']
def make(p,m,L,join,labels):
    lang=('de','fr','en','ar')
    def turn(role,v):return {l:role+': '+v[l] for l in lang}
    def words(de,fr,en,ar):return L(de,fr,en,ar)
    true=words('Richtig','Vrai','True','صحيح')
    false=words('Falsch','Faux','False','خطأ')
    findings=p['findings']; views=p['views']; seq=p['sequence']; wrong=FALSE[m-1]
    notices=runpy.run_path(str(Path(__file__).with_name('notices.py')))['load']()[m-1]
    result=[]
    # Five short extracts, each with one true/false and one three-way question.
    for j in range(5):
        event,time,old,condition=notices[j]
        def announcement(e,t,c):
            # Natural notices retain the exact scheduling and access conditions.
            forms=[
              ('Der Termin für „{e}“ ist {t}. Bitte beachten Sie: {c}.',
               'Le créneau pour « {e} » est {t}. Veuillez noter : {c}.',
               'The time for “{e}” is {t}. Please note: {c}.',
               'موعد «{e}» هو {t}. يرجى مراعاة التالي: {c}.'),
              ('Noch ein Hinweis zum Termin „{e}“: Vorgesehen ist {t}. Es gilt: {c}.',
               'Une précision sur « {e} » : le créneau prévu est {t}. À noter : {c}.',
               'A further note on “{e}”: the scheduled time is {t}. Note that {c}.',
               'توضيح بشأن «{e}»: الموعد المقرر {t}. يرجى الانتباه إلى {c}.'),
              ('Bitte notieren Sie für „{e}“ den Termin {t}. Zur Teilnahme: {c}.',
               'Notez le créneau {t} pour « {e} ». Pour participer : {c}.',
               'Please note {t} for “{e}”. For participation: {c}.',
               'يرجى تدوين {t} لموعد «{e}». للمشاركة: {c}.')]
            form=forms[j%len(forms)]
            return {l:f.format(e=e[l],t=t[l],c=c[l]) for l,f in zip(lang,form)}
        script=announcement(event,time,condition)
        selected=time if j%2==0 else old
        claim=words('Als Termin ist '+selected['de']+' angegeben.',
                    'Le créneau prévu est '+selected['fr']+'.','The scheduled time is '+selected['en']+'.','الموعد المحدد هو '+selected['ar']+'.')
        prompt=words('Welche Bedingung gilt für „'+event['de']+'“?',
                     'Quelle condition vaut pour « '+event['fr']+' » ?',
                     'Which condition applies to “'+event['en']+'”?',
                     'ما الشرط الخاص بـ«'+event['ar']+'»؟')
        distractors=[]
        for other in notices[j+1:]+notices[:j]:
            if other[3]['de']!=condition['de'] and other[3]['de'] not in [d['de'] for d in distractors]:
                distractors.append(other[3])
        assert len(distractors)>=2
        qs=[(claim,[true,false],0 if j%2==0 else 1,script),
            (prompt,[condition,*distractors[:2]],0,script)]
        result.append((script,qs,1,1,15))
    # Interview, with explicit turns and relevant detail questions.
    interview=[]
    for i in range(6):
        focus=labels['findings'][i]
        question=words('Wie ist die Lage beim Thema „'+focus['de']+'“?',
          'Qu’en est-il de « '+focus['fr']+' » ?','What is the situation regarding “'+focus['en']+'”?',
          'ما الوضع بشأن «'+focus['ar']+'»؟')
        interview.extend([turn('A',question),turn('B',findings[i])])
    qs=[(labels['findings'][i],[findings[i],wrong[i],findings[(i+2)%6]],0,findings[i]) for i in range(6)]
    result.append((join(interview,'\n'),qs,2,2,90))
    # A moderated panel. Randomise speaker attribution across papers; each
    # speaker contributes twice and adjacent turns have different speakers.
    people=[words('Person '+c,'Personne '+c,'Person '+c,'الشخص '+c) for c in 'ABC']
    rng=Random(700+m)
    speakers=[0,1,2,0,1,2]
    while True:
        rng.shuffle(speakers)
        if all(a!=b for a,b in zip(speakers,speakers[1:])) and speakers!=[0,1,2,0,1,2]:break
    lead=runpy.run_path(str(Path(__file__).with_name('listening_editorial.py')))['load']()['goethe'][m-1]
    moderator=words('Moderation','Modération','Moderator','المقدم')
    opening=words('Wir hören heute drei unterschiedliche Einschätzungen. Worum geht es Ihnen besonders?',
      'Nous entendons trois avis différents. Quel est votre point essentiel ?',
      'Today we hear three different views. What matters most to you?',
      'نستمع اليوم إلى ثلاثة آراء مختلفة. ما أهم ما يعنيكم؟')
    turns=[turn('Moderation',lead),turn('Moderation',opening)]
    for i,v in enumerate(views[:6]):
        if i==3:
            turns.append(turn('Moderation',words('Wie beurteilen Sie die Folgen?',
              'Comment évaluez-vous les conséquences ?','How do you assess the consequences?',
              'كيف تقيمون النتائج؟')))
        turns.append(turn('ABC'[speakers[i]],v))
    script=join(turns,'\n')
    qs=[(labels['views'][i],people,speakers[i],views[i]) for i in range(6)]
    result.append((script,qs,3,1,60))
    # Lecture: identify the main point of each stage, in order.
    focuses=runpy.run_path(str(Path(__file__).with_name('lecture_labels.py')))['load']()[m-1]
    supplement=runpy.run_path(str(Path(__file__).with_name('goethe_lectures.py')))['load']()[m-1]
    script=join([join(seq,'\n'),supplement],'\n')
    qs=[]
    for i,v in enumerate(seq):
        focus=focuses[i]
        prompt=words('Welcher Aspekt steht im Abschnitt '+str(i+1)+' im Mittelpunkt?',
          'Quel aspect est central dans la section '+str(i+1)+' ?',
          'Which aspect is central in section '+str(i+1)+'?',
          'ما الجانب الأساسي في القسم '+str(i+1)+'؟')
        qs.append((prompt,[focus,focuses[(i+2)%8],focuses[(i+4)%8]],0,v))
    result.append((script,qs,4,2,90))
    return result
