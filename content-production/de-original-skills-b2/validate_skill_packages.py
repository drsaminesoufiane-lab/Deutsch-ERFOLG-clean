#!/usr/bin/env python3
"""Validate the local Goethe B2 original skills draft; no DB, audio or network access."""
import json
from pathlib import Path
ROOT=Path(__file__).parent
LANGS={'fr','en','ar'}
errors=[]
for path in ROOT.glob('goethe-b2-*-skills.json'):
    try: package=json.loads(path.read_text())
    except Exception as exc:
        errors.append(f'{path.name}: JSON invalide ({exc})'); continue
    if package.get('provider')!='goethe' or package.get('level')!='b2': errors.append(f'{path.name}: certification/niveau incorrect')
    revisions=package.get('revisions',[])
    skills={r.get('content',{}).get('skill') for r in revisions}
    if not {'hoeren','schreiben','sprechen'}.issubset(skills): errors.append(f'{path.name}: compétence attendue absente')
    ids=set()
    for rev in revisions:
        content=rev.get('content',{})
        for part in content.get('parts',[]):
            if not part.get('title') or not part.get('instruction'): errors.append(f'{path.name}: Teil sans titre/consigne')
            if not LANGS.issubset(part.get('translations',{})): errors.append(f'{path.name}: traduction de consigne absente')
            if content.get('skill')=='hoeren':
                script=part.get('audio_script',{}); turns=script.get('turns',[])
                transcript=' '.join(part.get('audio_transcript','').split())
                if not turns or not script.get('speakers') or not transcript: errors.append(f'{path.name}: script Hören incomplet')
                speaker_ids={s.get('speaker') for s in script.get('speakers',[])}
                if any(t.get('speaker') not in speaker_ids or ' '.join(t.get('text','').split()) not in transcript for t in turns): errors.append(f'{path.name}: transcription/script non concordants')
                if not LANGS.issubset(part.get('audio_translations',{})): errors.append(f'{path.name}: traduction audio manquante')
                if part.get('audio_url'): errors.append(f'{path.name}: audio non validé associé à un brouillon')
            for q in part.get('questions',[]):
                qid=q.get('id','')
                if not qid or qid in ids: errors.append(f'{path.name}: identifiant absent/dupliqué {qid}')
                ids.add(qid)
                if not q.get('prompt') or not LANGS.issubset(q.get('translations',{})): errors.append(f'{path.name}/{qid}: traductions absentes')
                if content.get('skill')=='hoeren':
                    if not isinstance(q.get('answer'),int) or not q.get('why') or not q.get('evidence') or ' '.join(q['evidence'].split()) not in ' '.join(part.get('audio_transcript','').split()): errors.append(f'{path.name}/{qid}: corrigé/justification/preuve incorrects')
                    if not 0<=q['answer']<len(q.get('options',[])): errors.append(f'{path.name}/{qid}: réponse hors choix')
                elif not q.get('rubric'): errors.append(f'{path.name}/{qid}: critères de correction absents')
    if package.get('package_id')=='goethe-b2-modelltest-01':
        h=next((r['content'] for r in revisions if r['content'].get('skill')=='hoeren'),{})
        parts=h.get('parts',[])
        counts=[len(p.get('questions',[])) for p in parts]
        listens=[p.get('audio_exam',{}).get('listen_count') for p in parts]
        if counts!=[10,6,6,8]: errors.append(f'{path.name}: Hören Goethe B2 attendu 10+6+6+8, obtenu {counts}')
        if listens!=[1,2,1,2]: errors.append(f'{path.name}: écoutes Goethe B2 attendues 1/2/1/2, obtenu {listens}')
        w=next((r['content'] for r in revisions if r['content'].get('skill')=='schreiben'),{})
        s=next((r['content'] for r in revisions if r['content'].get('skill')=='sprechen'),{})
        if len(w.get('parts',[]))!=2 or w.get('minutes')!=75: errors.append(f'{path.name}: Schreiben attendu 2 tâches / 75 min')
        if len(s.get('parts',[]))!=2 or s.get('minutes')!=15 or s.get('preparation_minutes')!=15: errors.append(f'{path.name}: Sprechen attendu 2 parties / 15 min + 15 min préparation')
    print(f'{path.name}: {package.get("status")} · '+', '.join(f'{r["content"]["skill"]}:{sum(len(p.get("questions",[])) for p in r["content"].get("parts",[]))}' for r in revisions))
if errors:
    print('VALIDATION FAILED')
    for error in errors: print('-',error)
    raise SystemExit(1)
print('VALIDATION PASSED (contenu local seulement; aucune publication/audio supposée).')
