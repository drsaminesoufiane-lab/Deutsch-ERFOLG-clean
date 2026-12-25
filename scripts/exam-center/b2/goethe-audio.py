"""Original Goethe B2 listening scripts and evidence-linked tasks. No TTS."""
import runpy
from pathlib import Path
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
            return L('Hinweis für alle: '+e['de']+' ist für '+t['de']+' vorgesehen. Es gilt: '+c['de']+'.',
                     'Avis : '+e['fr']+' est prévu pour '+t['fr']+'. Condition : '+c['fr']+'.',
                     'Notice: '+e['en']+' is scheduled for '+t['en']+'. Condition: '+c['en']+'.',
                     'تنبيه: '+e['ar']+' في '+t['ar']+'. الشرط: '+c['ar']+'.')
        script=announcement(event,time,condition)
        selected=time if j%2==0 else old
        claim=words('Als Termin war '+selected['de']+' vorgesehen.',
                    'Le créneau prévu est '+selected['fr']+'.','The scheduled time is '+selected['en']+'.','الموعد المحدد هو '+selected['ar']+'.')
        prompt=words('Welcher Termin gilt für '+event['de']+'?', 'Quel créneau vaut pour '+event['fr']+' ?',
                     'When is '+event['en']+'?', 'متى موعد '+event['ar']+'؟')
        third=next((n[1] for n in notices if n[1]['de'] not in (time['de'],old['de'])),
                   words('Sonntag','dimanche','Sunday','الأحد'))
        if third['de'] in (time['de'],old['de']):third=words('Montag','lundi','Monday','الاثنين')
        qs=[(claim,[true,false],0 if j%2==0 else 1,script),(prompt,[time,old,third],0,script)]
        result.append((script,qs,1,1,15))
    # Interview, with explicit turns and relevant detail questions.
    interview=[]
    for i in range(6):
        interview.extend([turn('A',labels['findings'][i]),turn('B',findings[i])])
    qs=[(labels['findings'][i],[findings[i],wrong[i],findings[(i+2)%6]],0,findings[i]) for i in range(6)]
    result.append((join(interview,'\n'),qs,2,2,90))
    # Panel: three speakers, each contributes two distinct opinions.
    people=[words('Person '+c,'Personne '+c,'Person '+c,'الشخص '+c) for c in 'ABC']
    script=join([turn('ABC'[i%3],views[i]) for i in range(6)],'\n')
    qs=[(labels['views'][i],people,i%3,views[i]) for i in range(6)]
    result.append((script,qs,3,1,60))
    # Lecture: identify the main point of each stage, in order.
    focuses=runpy.run_path(str(Path(__file__).with_name('lecture_labels.py')))['load']()[m-1]
    script=join(seq,'\n')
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
