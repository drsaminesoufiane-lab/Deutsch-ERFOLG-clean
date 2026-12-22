#!/usr/bin/env python3
"""Erstellt Offline-Entwürfe für telc B1 Hören aus den projekt­eigenen Goethe-Skripten."""
import argparse
import copy
import hashlib
import json
from pathlib import Path

from hoeren_selection import TRUE_INDICES, FALSE
from hoeren_interview_facts import INTERVIEWS
from hoeren_announcement_facts import ANNOUNCEMENTS

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT.parent / 'de-original-skills-b1'
OUT = SOURCE / 'telc-b1-hoeren-drafts.json'
LANGS = ('fr', 'en', 'ar')
LABELS = {
    'fr': ('Vrai', 'Faux', 'Vrai ou faux ?', 'Le script précise'),
    'en': ('True', 'False', 'True or false?', 'The script states'),
    'ar': ('صحيح', 'خطأ', 'صحيح أم خطأ؟', 'يذكر النص'),
}
INSTRUCTIONS = [
    ('Sie hören fünf kurze Ansagen jeweils einmal. Entscheiden Sie bei den Aufgaben 1–5: richtig oder falsch.',
     'Vous écoutez cinq annonces courtes une fois chacune. Pour les questions 1 à 5, choisissez vrai ou faux.',
     'You hear five short announcements once each. For questions 1–5, choose true or false.',
     'ستسمع خمسة إعلانات قصيرة مرة واحدة لكل منها. قرر في الأسئلة 1–5: صحيح أم خطأ.'),
    ('Sie hören ein Interview zweimal. Entscheiden Sie bei den Aufgaben 6–15: richtig oder falsch.',
     'Vous écoutez une interview deux fois. Pour les questions 6 à 15, choisissez vrai ou faux.',
     'You hear an interview twice. For questions 6–15, choose true or false.',
     'ستسمع مقابلة مرتين. قرر في الأسئلة 6–15: صحيح أم خطأ.'),
    ('Sie hören fünf kurze Ansagen jeweils zweimal. Entscheiden Sie bei den Aufgaben 16–20: richtig oder falsch.',
     'Vous écoutez cinq annonces courtes deux fois chacune. Pour les questions 16 à 20, choisissez vrai ou faux.',
     'You hear five short announcements twice each. For questions 16–20, choose true or false.',
     'ستسمع خمسة إعلانات قصيرة مرتين لكل منها. قرر في الأسئلة 16–20: صحيح أم خطأ.'),
]

def split_rows(text):
    return [line.split('|') for line in text.strip().splitlines()]

def source(number):
    path = SOURCE / f'goethe-b1-modelltest-{number:02}-skills.json'
    doc = json.loads(path.read_text())
    return next(r['content'] for r in doc['revisions'] if r['content']['skill'] == 'hoeren')

def question(model, part, position, truth, false, is_true, evidence):
    if len(truth) != 4 or len(false) != 4 or truth[0] == false[0]:
        raise ValueError(f'Invalid statement: {model}/{part}/{position}')
    prompt = truth if is_true else false
    result = {'id': f'telc-b1-m{model:02}-h{position:02}',
              'prompt': prompt[0], 'options': ['Richtig', 'Falsch'],
              'answer': 0 if is_true else 1,
              'why': f'Im Hörtext steht: „{evidence}“. ' + ('Die Aussage stimmt.' if is_true else 'Die Aussage stimmt damit nicht überein.'),
              'evidence': evidence, 'response_type': 'choice', 'translations': {}}
    for j, lang in enumerate(LANGS, 1):
        a, b, _, lead = LABELS[lang]
        result['translations'][lang] = {'prompt': prompt[j], 'options': [a, b],
            'why': f'{lead} : « {truth[j]} ».' if lang == 'fr' else
                   f'{lead}: “{truth[j]}”' if lang == 'en' else f'{lead}: «{truth[j]}».'}
    return result

def announcement_questions(n, part, original, original_number):
    facts = split_rows(ANNOUNCEMENTS[original_number - 1])
    result = []
    for i in range(5):
        truth = facts[TRUE_INDICES[original_number-1][i]]
        alternative = split_rows(FALSE[original_number-1])[i]
        is_true = (n + i + part) % 2 == 0
        evidence = original['audio_script']['turns'][i]['text']
        result.append(question(n, part, (0 if part == 1 else 15) + i + 1,
                               truth, alternative, is_true, evidence))
    return result

def interview_questions(n, original):
    result = []
    for i, line in enumerate(split_rows(INTERVIEWS[n-1])):
        evidence, *pairs = line
        if evidence.strip() not in original['audio_transcript']:
            raise ValueError(f'Evidence missing in M{n:02}: {evidence}')
        truth, false = zip(*(v.split('~') for v in pairs))
        result.append(question(n, 2, 6+i, list(truth), list(false), (n+i) % 2 == 0, evidence.strip()))
    if len(result) != 10:
        raise ValueError('Expected 10 interview questions')
    return result

def make_part(n, part, original, original_number, questions):
    instr = INSTRUCTIONS[part-1]
    script = copy.deepcopy(original['audio_script'])
    transcript = original['audio_transcript']
    for q in questions:
        q['weight'] = 0.5 if part == 2 else 1
    return {'title': f'Teil {part} · Hören', 'instruction': instr[0],
            'translations': {lang: {'title': f'{LABELS[lang][2]} · {part}', 'instruction': instr[j]}
                             for j, lang in enumerate(LANGS, 1)},
            'audio_script': script, 'audio_transcript': transcript,
            'audio_translations': copy.deepcopy(original['audio_translations']),
            'audio_exam': {'listen_count': 1 if part == 1 else 2,
                           'preparation_seconds': 30 if part != 2 else 60, 'auto_play': True},
            'audio_url': None,
            'audio_storage': {'provider': 'Cloudinary', 'plan': 'FREE only', 'resource_type': 'video',
                'format': 'mp3', 'access': 'authenticated', 'persist_audio_in_supabase': False,
                'status': 'pending-generation-and-human-validation'},
            'source_reference': {'package': f'goethe-b1-modelltest-{original_number:02}',
                'part': 2 if part == 2 else 1,
                'transcript_sha256': hashlib.sha256(transcript.encode()).hexdigest()},
            'texts': [], 'questions': questions}

def generate():
    revisions = []
    originals = [source(i) for i in range(1, 11)]
    for n in range(1, 11):
        next_n = n % 10 + 1
        a, interview, b = originals[n-1]['parts'][0], originals[n-1]['parts'][1], originals[next_n-1]['parts'][0]
        parts = [make_part(n, 1, a, n, announcement_questions(n, 1, a, n)),
                 make_part(n, 2, interview, n, interview_questions(n, interview)),
                 make_part(n, 3, b, next_n, announcement_questions(n, 3, b, next_n))]
        revisions.append({'model': f'telc-b1-m{n:02}-hoeren', 'providers': ['telc'],
            'level': 'b1', 'free_access': False,
            'content': {'title': f'telc B1 · Hören · Modelltest {n:02}', 'minutes': 30, 'pass': 60,
                'skill': 'hoeren', 'catalog_number': n, 'exam_group_id': f'telc-b1-modelltest-{n:02}',
                'parts': parts}})
    return {'status': 'draft-audio-pending-editorial-review', 'original': True,
            'editorial_note': 'Projektinterne Originalskripte, für telc neu befragt. Teil 1 und 3 verwenden unterschiedliche Ansagen pro Test. Audiofreigabe und Hörprüfung stehen aus.',
            'revisions': revisions}

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    data = json.dumps(generate(), ensure_ascii=False, indent=2) + '\n'
    if args.check:
        if not OUT.exists() or OUT.read_text() != data:
            raise SystemExit('Hören-Export stimmt nicht mit den Quellen überein.')
    else:
        OUT.write_text(data)
    print('10 Entwürfe, 200 Fragen')

if __name__ == '__main__':
    main()
