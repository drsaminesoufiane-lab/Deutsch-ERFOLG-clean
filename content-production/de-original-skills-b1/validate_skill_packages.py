#!/usr/bin/env python3
"""Validate local original Goethe B1 skill packages without database access."""
import json
from pathlib import Path
ROOT=Path(__file__).parent
LANGS={'fr','en','ar'}
errors=[]
packages=list(ROOT.glob('goethe-b1-modelltest-*-skills.json'))
if not packages: errors.append('Aucun paquet skills trouvé.')
for file in packages:
    try: package=json.loads(file.read_text())
    except Exception as exc:
        errors.append(f'{file.name}: JSON invalide ({exc})'); continue
    if package.get('provider')!='goethe' or package.get('level')!='b1': errors.append(f'{file.name}: certification/niveau incorrect')
    ref=package.get('lesen_reference','')
    if not (ROOT.parent/'de-original-lesen-b1'/f'{ref}.json').exists(): errors.append(f'{file.name}: référence Lesen locale absente ({ref})')
    revisions=package.get('revisions',[])
    present_skills={r.get('content',{}).get('skill') for r in revisions}
    required_skills={'hoeren','schreiben','sprechen'}
    if package.get('status')=='complete-content-audio-pending' and present_skills!=required_skills:
        errors.append(f'{file.name}: package annoncé complet sans les trois compétences')
    if not present_skills or not present_skills.issubset(required_skills):
        errors.append(f'{file.name}: compétence absente ou inconnue')
    ids=set()
    for rev in revisions:
        content=rev.get('content',{}); skill=content.get('skill')
        if content.get('exam_group_id')!=package.get('package_id'): errors.append(f'{file.name}/{skill}: exam_group_id incohérent')
        for part in content.get('parts',[]):
            if not part.get('title') or not part.get('instruction'): errors.append(f'{file.name}/{skill}: Teil sans titre/consigne')
            if not LANGS.issubset(part.get('translations',{})): errors.append(f'{file.name}/{skill}/{part.get("title")}: traduction de consigne incomplète')
            if skill=='hoeren':
                script=part.get('audio_script',{}); turns=script.get('turns',[])
                if not turns or not script.get('speakers'): errors.append(f'{file.name}/Hören/{part.get("title")}: script/voix absent')
                if not part.get('audio_transcript'): errors.append(f'{file.name}/Hören/{part.get("title")}: transcription absente')
                transcript=' '.join(part.get('audio_transcript','').split())
                speaker_ids={s.get('speaker') for s in script.get('speakers',[])}
                if any(t.get('speaker') not in speaker_ids for t in turns): errors.append(f'{file.name}/Hören/{part.get("title")}: locuteur sans voix configurée')
                if any(' '.join(t.get('text','').split()) not in transcript for t in turns): errors.append(f'{file.name}/Hören/{part.get("title")}: le script ne correspond pas exactement à la transcription')
                if not all(lang in part.get('audio_translations',{}) for lang in LANGS): errors.append(f'{file.name}/Hören/{part.get("title")}: traduction audio manquante')
                if part.get('audio_url'): errors.append(f'{file.name}/Hören/{part.get("title")}: draft ne doit pas pointer vers un audio non validé')
                if any(not t.get('speaker') or not t.get('text') for t in turns): errors.append(f'{file.name}/Hören/{part.get("title")}: réplique incomplète')
            for q in part.get('questions',[]):
                qid=q.get('id','')
                if not qid or qid in ids: errors.append(f'{file.name}: identifiant de question vide/dupliqué ({qid})')
                ids.add(qid)
                if not q.get('prompt') or not LANGS.issubset(q.get('translations',{})): errors.append(f'{file.name}/{qid}: consigne ou traduction incomplète')
                if skill in {'hoeren','lesen','sprachbausteine'}:
                    if not isinstance(q.get('answer'),int) or not q.get('why'): errors.append(f'{file.name}/{qid}: corrigé ou justification manquant')
                    if skill=='hoeren' and (not q.get('evidence') or ' '.join(q['evidence'].split()) not in ' '.join(part.get('audio_transcript','').split())): errors.append(f'{file.name}/{qid}: preuve audio absente de la transcription')
                    if q.get('options') and not 0<=q['answer']<len(q['options']): errors.append(f'{file.name}/{qid}: réponse hors choix')
                if skill in {'schreiben','sprechen'} and not q.get('rubric'): errors.append(f'{file.name}/{qid}: critères de correction absents')
    if package.get('package_id') in {'goethe-b1-modelltest-03','goethe-b1-modelltest-04'}:
        counts=[len(p.get('questions',[])) for p in next(r['content'] for r in revisions if r['content']['skill']=='hoeren')['parts']]
        if counts!=[10,5,7,8]: errors.append(f'{file.name}: Hören attendu 10+5+7+8, obtenu {counts}')
        hearing=next(r['content'] for r in revisions if r['content']['skill']=='hoeren')
        part1=hearing['parts'][0]
        part1_questions=part1.get('questions',[])
        if part1.get('audio_exam',{}).get('listen_count')!=2: errors.append(f'{file.name}: Goethe B1 Hören Teil 1 doit être écouté deux fois')
        for i in range(0,min(len(part1_questions),10),2):
            first,second=part1_questions[i:i+2]
            if len(first.get('options',[]))!=2 or first.get('options')!=['Richtig','Falsch']: errors.append(f'{file.name}/{first.get("id")}: Goethe B1 Hören Teil 1 attend un item richtig/falsch en premier')
            if len(second.get('options',[]))!=3: errors.append(f'{file.name}/{second.get("id")}: Goethe B1 Hören Teil 1 attend un QCM à trois choix en second')
        for skill,n in [('schreiben',3),('sprechen',3)]:
            actual=len(next(r['content']['parts'] for r in revisions if r['content']['skill']==skill))
            if actual!=n: errors.append(f'{file.name}: {skill} attendu {n} tâches, obtenu {actual}')
    print(f'{file.name}: status={package.get("status")} revisions={len(revisions)} questions={sum(len(p.get("questions",[])) for r in revisions for p in r.get("content",{}).get("parts",[]))}')
if errors:
    print('VALIDATION FAILED')
    for error in errors: print('-',error)
    raise SystemExit(1)
print('VALIDATION PASSED; aucune publication/audio Cloudinary n’est présumée.')
