#!/usr/bin/env python3
"""Erstellt unveröffentlichte Schreib- und Sprechaufgaben für telc B1 M02–M10."""
import argparse
import copy
import json
from pathlib import Path
from productive_topics import TOPICS

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / 'exports' / 'telc-b1-modelltest-01-open-skills.json'
OUT = ROOT.parent / 'de-original-skills-b1' / 'telc-b1-schreiben-sprechen-drafts.json'
LANGS = ('fr', 'en', 'ar')
TITLES = {
 'schreiben': ('Schreiben · E-Mail', 'Écriture · E-mail', 'Writing · Email', 'الكتابة · بريد إلكتروني'),
 'p1': ('Sprechen · Teil 1 · Einander kennenlernen', 'Oral · Partie 1 · Faire connaissance', 'Speaking · Part 1 · Getting acquainted', 'المحادثة · الجزء 1 · التعارف'),
 'p2': ('Sprechen · Teil 2 · Über ein Thema sprechen', 'Oral · Partie 2 · Parler d’un sujet', 'Speaking · Part 2 · Discussing a topic', 'المحادثة · الجزء 2 · مناقشة موضوع'),
 'p3': ('Sprechen · Teil 3 · Gemeinsam planen', 'Oral · Partie 3 · Organiser ensemble', 'Speaking · Part 3 · Planning together', 'المحادثة · الجزء 3 · التخطيط معًا'),
}
INTRO = (
 'Stellen Sie sich kurz vor. Sprechen Sie mit Ihrer Partnerin oder Ihrem Partner über Wohnort, Alltag, Arbeit oder Studium und Freizeit. Stellen Sie eine Rückfrage.',
 'Présentez-vous brièvement. Parlez avec votre partenaire de votre lieu de vie, du quotidien, du travail ou des études et des loisirs. Posez une question.',
 'Introduce yourself briefly. Talk with your partner about where you live, daily life, work or studies and free time. Ask a follow-up question.',
 'قدّم نفسك باختصار. تحدث مع شريكك عن السكن والحياة اليومية والعمل أو الدراسة ووقت الفراغ. اطرح سؤالًا.',
)
DISCUSS = (
 'Berichten Sie von einer eigenen Erfahrung. Wie ist die Situation in Ihrem Heimatland? Nehmen Sie Stellung und reagieren Sie auf Ihre Partnerin oder Ihren Partner.',
 'Racontez une expérience personnelle. Quelle est la situation dans votre pays ? Donnez votre avis et réagissez à votre partenaire.',
 'Describe a personal experience. What is the situation in your home country? Give your opinion and respond to your partner.',
 'اذكر تجربة شخصية. كيف هو الوضع في بلدك؟ عبّر عن رأيك وتفاعل مع شريكك.',
)
NOTICE = 'Pädagogische Einschätzung, keine offizielle Prüfungsnote.'
WRITE_RUBRIC = ['Aufgabenbewältigung: alle vier Leitpunkte bearbeiten.',
 'Kommunikative Gestaltung: passende Anrede, Aufbau, Verknüpfungen und Abschluss.',
 'Formale Richtigkeit: Grammatik, Rechtschreibung und Zeichensetzung.']
SPEAK_RUBRIC = [
 ['Aufgabenbewältigung: verständliche Angaben zur Person.', 'Interaktion: Fragen stellen und auf Antworten eingehen.', 'Ausdruck und formale Richtigkeit: verständlicher B1-Wortschatz und Satzbau.', 'Aussprache und Intonation: Verständlichkeit.'],
 ['Aufgabenbewältigung: Erfahrung, Position und Begründung.', 'Interaktion: auf den Partner reagieren.', 'Ausdruck und formale Richtigkeit: passende Wörter und Strukturen.', 'Aussprache und Intonation: Verständlichkeit.'],
 ['Aufgabenbewältigung: Vorschläge und konkrete gemeinsame Entscheidung.', 'Interaktion: verhandeln, nachfragen und vereinbaren.', 'Ausdruck und formale Richtigkeit: passende Wörter und Strukturen.', 'Aussprache und Intonation: Verständlichkeit.'],
]

def part(n, skill, idx, topic):
    key = 'schreiben' if skill == 'schreiben' else f'p{idx}'
    title = TITLES[key]
    if key == 'schreiben':
        prompts = [t[1] for t in topic]
    elif idx == 1:
        prompts = list(INTRO)
    elif idx == 2:
        prompts = [f'{t[3]} {DISCUSS[j]}' for j,t in enumerate(topic)]
    else:
        prompts = [t[4] for t in topic]
    qid = f'telc-b1-m{n:02}-{skill}-{idx:02}'
    rubric = WRITE_RUBRIC if skill == 'schreiben' else SPEAK_RUBRIC[idx-1]
    translations = {l: {'title': title[j], 'instruction': prompts[j]}
                    for j,l in enumerate(LANGS, 1)}
    question = {'id': qid, 'prompt': prompts[0], 'response_type': 'text' if skill == 'schreiben' else 'audio',
        'options': [], 'rubric': rubric, 'rubric_notice': NOTICE,
        'max_words': None, 'preparation_minutes': 0 if skill == 'schreiben' else 20,
        'translations': {l: {'prompt': prompts[j]} for j,l in enumerate(LANGS,1)}}
    result = {'title': title[0], 'instruction': prompts[0], 'translations': translations,
        'recommended_minutes': 30 if skill == 'schreiben' else (3, 6, 6)[idx-1],
        'texts': [], 'questions': [question]}
    if idx == 2 and skill == 'sprechen':
        # The input is shown to the learner and forms the basis for partner discussion.
        result['texts'] = [{'title': topic[0][0], 'body': topic[0][3]}]
        for j,l in enumerate(LANGS,1):
            translations[l]['texts'] = [topic[j][3]]
    if skill == 'schreiben':
        question['sample_answer'] = topic[0][2]
        question['sample_translations'] = {l: topic[j][2] for j,l in enumerate(LANGS,1)}
    return result

def generate():
    if len(TOPICS) != 10 or any(len(t) != 4 or any(len(v) != 5 for v in t) for t in TOPICS):
        raise ValueError('Expected 10 topics with 4 language versions')
    revisions = []
    for n,topic in enumerate(TOPICS[1:],2):
        for skill in ('schreiben','sprechen'):
            parts = [part(n,skill,i,topic) for i in ([1] if skill == 'schreiben' else [1,2,3])]
            revisions.append({'model': f'telc-b1-m{n:02}-{skill}', 'providers': ['telc'],
                'level': 'b1', 'free_access': False,
                'content': {'title': f'telc B1 · {skill.capitalize()} · Modelltest {n:02}',
                    'minutes': 30 if skill == 'schreiben' else 15, 'pass': 60, 'skill': skill,
                    'catalog_number': n, 'exam_group_id': f'telc-b1-modelltest-{n:02}',
                    'rubric_notice': NOTICE, 'preparation_minutes': 0 if skill == 'schreiben' else 20,
                    'editorial_status': 'draft-editorial-review', 'parts': parts}})
    first = json.loads(SOURCE.read_text())['revisions']
    if len(first)!=2 or {r['content']['skill'] for r in first}!={'schreiben','sprechen'}:
        raise ValueError('M01 reference must remain in the existing catalogue package')
    return {'status': 'draft-editorial-review', 'original': True,
            'editorial_note': 'M01 bleibt im bestehenden Referenzpaket. M02–M10 nutzen projektinterne Themen als Anregung für neue telc-Aufgaben. Mustertexte sind Lernhilfen.',
            'revisions': revisions}

def main():
    p = argparse.ArgumentParser()
    p.add_argument('--check', action='store_true')
    args = p.parse_args()
    data = json.dumps(generate(), ensure_ascii=False, indent=2) + '\n'
    if args.check:
        if not OUT.exists() or OUT.read_text() != data:
            raise SystemExit('Export stimmt nicht mit den Quellen überein.')
    else:
        OUT.write_text(data)
    print('18 neue Entwürfe: 9 Schreiben, 9 Sprechen; M01 bleibt im Referenzpaket')

if __name__ == '__main__':
    main()
