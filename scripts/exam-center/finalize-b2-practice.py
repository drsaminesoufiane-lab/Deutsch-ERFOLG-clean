"""Add original evidence questions to the B2 preview. Run after the generators."""
import importlib.util
import json
from pathlib import Path

spec = importlib.util.spec_from_file_location('extra', Path(__file__).with_name('b2-extra-questions.py'))
extra = importlib.util.module_from_spec(spec)
spec.loader.exec_module(extra)
root = Path('lib/exam-center/catalog')

for model, questions in extra.DATA.items():
    path = root / f'b2-m{model:02}.json'
    catalog = json.loads(path.read_text())
    for pi, (provider, modules) in enumerate(catalog.items()):
        part = modules['lesen']['parts'][0]
        for i, (prompt, correct, distractor1, distractor2, reason) in enumerate(questions):
            if model == 2 and i == 0:
                prompt = extra.L('An welchem Wochentag gelten die längeren Öffnungszeiten?',
                    'Quel jour les horaires sont-ils prolongés ?', 'On which weekday are opening hours extended?',
                    'في أي يوم تمدد ساعات العمل؟')
                correct = extra.L('Am Donnerstag', 'Le jeudi', 'On Thursday', 'الخميس')
                distractor1 = extra.L('Am Dienstag', 'Le mardi', 'On Tuesday', 'الثلاثاء')
                distractor2 = extra.L('Am Samstag', 'Le samedi', 'On Saturday', 'السبت')
                reason = extra.L('Die Bibliothek verlängert im September donnerstags die Öffnungszeit.',
                    'La bibliothèque prolonge les horaires le jeudi en septembre.',
                    'The library extends Thursday hours in September.',
                    'تمدد المكتبة ساعات الخميس في سبتمبر.')
            qid = f'{provider}-b2-m{model:02}-lesen-extra-{i+1}'
            part['questions'] = [q for q in part['questions'] if q['id'] != qid]
            options = [correct, distractor1, distractor2]
            shift = (model + pi + i) % 3
            options = options[shift:] + options[:shift]
            part['questions'].append({
                'id': qid, 'prompt': prompt['de'], 'options': [o['de'] for o in options],
                'answer': (-shift) % 3, 'why': reason['de'], 'evidence': reason['de'],
                'translations': {lang: {'prompt': prompt[lang], 'options': [o[lang] for o in options],
                                        'why': reason[lang]} for lang in ('fr','en','ar')}
            })
    path.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + '\n')

spec = importlib.util.spec_from_file_location('language', Path(__file__).with_name('b2-telc-language-items.py'))
language = importlib.util.module_from_spec(spec)
spec.loader.exec_module(language)
for model in range(2, 11):
    path = root / f'b2-m{model:02}.json'
    catalog = json.loads(path.read_text())
    for part, rows in zip(catalog['telc']['sprachbausteine']['parts'], (language.GRAM, language.LEX)):
        old_id = part['questions'][0]['id']
        question = language.make_item(rows[model])
        question['id'] = old_id
        shift = model % 3
        question['options'] = question['options'][shift:] + question['options'][:shift]
        question['answer'] = (-shift) % 3
        for translation in question['translations'].values():
            opts = translation['options']
            translation['options'] = opts[shift:] + opts[:shift]
        part['questions'][0] = question
    path.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + '\n')
