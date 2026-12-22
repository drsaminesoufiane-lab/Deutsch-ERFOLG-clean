#!/usr/bin/env python3
"""Align local Goethe B1 Schreiben drafts to the three official task genres.
Preserves existing forum topics and question IDs. No database or audio access.
"""
import json
from pathlib import Path
ROOT=Path(__file__).parent/'de-original-skills-b1'
# Original personal-email and formal-message prompts, with translations.
# Each tuple is German, French, English and Arabic.
D={
1:(
("Deine Freundin Lina konnte nicht zu deinem Gartenfest kommen. Schreibe ihr eine E-Mail. Beschreibe das Fest, erzähle von einem Geschenk und schlage ein Treffen vor. Etwa 80 Wörter.",
"Ton amie Lina n’a pas pu venir à ta fête dans le jardin. Écris-lui un courriel. Décris la fête, parle d’un cadeau et propose une rencontre. Environ 80 mots.",
"Your friend Lina could not come to your garden party. Email her. Describe the party, tell her about a gift and suggest meeting. About 80 words.",
"لم تتمكن صديقتك لينا من حضور حفلتك في الحديقة. اكتب لها رسالة تصف الحفلة وهدية وتقترح لقاءً. نحو 80 كلمة."),
("Sie können morgen nicht zum Beratungstermin im Kursbüro kommen. Schreiben Sie dem Büro: Entschuldigen Sie sich, nennen Sie den Grund und bitten Sie um einen neuen Termin. Etwa 40 Wörter.",
"Vous ne pouvez pas venir demain au rendez-vous de conseil au bureau du cours. Écrivez au bureau : excusez-vous, donnez la raison et demandez un autre rendez-vous. Environ 40 mots.",
"You cannot attend tomorrow’s appointment at the course office. Write to the office: apologize, give the reason and request a new appointment. About 40 words.",
"لا يمكنك حضور موعد الاستشارة غدًا في مكتب الدورة. اكتب إلى المكتب معتذرًا واذكر السبب واطلب موعدًا جديدًا. نحو 40 كلمة.")),
2:(
("Dein Freund Ben hilft bei einer Lebensmittel-Tauschbörse. Schreibe ihm eine E-Mail. Erzähle, warum du mitmachen möchtest, wann du Zeit hast und was du mitbringen kannst. Etwa 80 Wörter.",
"Ton ami Ben aide à une bourse d’échange alimentaire. Écris-lui pourquoi tu veux participer, quand tu es libre et ce que tu peux apporter. Environ 80 mots.",
"Your friend Ben helps at a food exchange. Email him about why you want to join, when you are free and what you can bring. About 80 words.",
"يساعد صديقك بن في سوق لتبادل الطعام. اكتب له لماذا تريد المشاركة ومتى تتفرغ وما يمكنك إحضاره. نحو 80 كلمة."),
("Sie kommen später zur Führung im Stadtmuseum. Schreiben Sie dem Museumsbüro: Entschuldigen Sie sich, nennen Sie Ihre Ankunftszeit und fragen Sie, wo die Gruppe wartet. Etwa 40 Wörter.",
"Vous serez en retard à la visite du musée. Écrivez au bureau du musée : excusez-vous, indiquez votre heure d’arrivée et demandez où attend le groupe. Environ 40 mots.",
"You will be late for a museum tour. Write to the museum office: apologize, give your arrival time and ask where the group is waiting. About 40 words.",
"ستتأخر عن جولة متحف المدينة. اكتب إلى مكتب المتحف معتذرًا واذكر وقت وصولك واسأل أين تنتظر المجموعة. نحو 40 كلمة.")),
5:(
("Deine Nachbarin Eva hat dich zu einem Ausflug eingeladen. Du kannst nicht mitkommen. Schreibe ihr: Bedanke dich, erkläre den Grund und schlage einen anderen Ausflug vor. Etwa 80 Wörter.",
"Ta voisine Eva t’a invité à une sortie. Tu ne peux pas venir. Écris-lui : remercie-la, explique pourquoi et propose une autre sortie. Environ 80 mots.",
"Your neighbour Eva invited you on a trip. You cannot go. Email her: thank her, explain why and suggest another trip. About 80 words.",
"دعتك جارتك إيفا إلى نزهة ولا تستطيع الذهاب. اكتب لها شاكراً ومبينًا السبب ومقترحًا نزهة أخرى. نحو 80 كلمة."),
("Sie können morgen nicht zum vereinbarten Gespräch mit Ihrer Sprachpartnerin im Kursbüro kommen. Schreiben Sie dem Büro: Entschuldigen Sie sich, nennen Sie den Grund und bitten Sie um einen neuen Termin. Etwa 40 Wörter.",
"Vous ne pouvez pas venir demain au rendez-vous prévu au bureau du cours. Écrivez au bureau : excusez-vous, expliquez pourquoi et demandez un autre rendez-vous. Environ 40 mots.",
"You cannot attend tomorrow’s appointment at the course office. Write to the office: apologize, explain why and request another appointment. About 40 words.",
"لا يمكنك حضور الموعد غدًا في مكتب الدورة. اكتب إلى المكتب معتذرًا واذكر السبب واطلب موعدًا آخر. نحو 40 كلمة.")),
6:(
("Deine Freundin Mia lädt dich zum Abendessen ein. Du kannst an diesem Abend nicht kommen. Schreibe ihr: Bedanke dich, erkläre warum und schlage einen anderen Abend vor. Etwa 80 Wörter.",
"Ton amie Mia t’invite à dîner. Tu ne peux pas venir ce soir-là. Écris-lui : remercie-la, explique pourquoi et propose un autre soir. Environ 80 mots.",
"Your friend Mia invites you to dinner. You cannot come that evening. Email her: thank her, explain why and suggest another evening. About 80 words.",
"تدعوك صديقتك ميا للعشاء ولا تستطيع الحضور تلك الليلة. اكتب لها شاكرًا وموضحًا السبب ومقترحًا مساءً آخر. نحو 80 كلمة."),
("Ihr Zug verspätet sich und Sie kommen später zum Deutschkurs. Schreiben Sie Ihrer Kursleiterin: Entschuldigen Sie sich, nennen Sie Ihre Ankunftszeit und fragen Sie nach den Hausaufgaben. Etwa 40 Wörter.",
"Votre train est en retard et vous arriverez plus tard au cours. Écrivez à votre professeure : excusez-vous, indiquez votre heure d’arrivée et demandez les devoirs. Environ 40 mots.",
"Your train is delayed and you will be late for class. Write to your course leader: apologize, give your arrival time and ask about homework. About 40 words.",
"تأخر قطارك وستصل متأخرًا إلى درس الألمانية. اكتب إلى مديرة الدورة معتذرًا واذكر وقت وصولك واسأل عن الواجبات. نحو 40 كلمة.")),
7:(
("Dein Freund Tom bittet dich, ihm am Sonntag beim Umzug zu helfen. Du kannst nicht. Schreibe ihm: Entschuldige dich, erkläre warum und biete eine andere Hilfe an. Etwa 80 Wörter.",
"Ton ami Tom te demande de l’aider à déménager dimanche. Tu ne peux pas. Écris-lui : excuse-toi, explique pourquoi et propose une autre aide. Environ 80 mots.",
"Your friend Tom asks for help moving on Sunday. You cannot help then. Email him: apologize, explain why and offer another way to help. About 80 words.",
"يطلب منك صديقك توم مساعدته في الانتقال يوم الأحد ولا تستطيع. اكتب له معتذرًا وموضحًا السبب ومقترحًا مساعدة أخرى. نحو 80 كلمة."),
("Sie haben ein Buch aus der Bibliothek verloren. Schreiben Sie an die Bibliothek: Entschuldigen Sie sich, erklären Sie die Situation und fragen Sie nach dem weiteren Vorgehen. Etwa 40 Wörter.",
"Vous avez perdu un livre de la bibliothèque. Écrivez à la bibliothèque : excusez-vous, expliquez la situation et demandez la marche à suivre. Environ 40 mots.",
"You lost a library book. Write to the library: apologize, explain the situation and ask what to do next. About 40 words.",
"فقدت كتابًا من المكتبة. اكتب إلى المكتبة معتذرًا واشرح الوضع واسأل عما ينبغي فعله. نحو 40 كلمة.")),
8:(
("Deine Freundin Sara möchte mit dir einen Kochkurs besuchen. Schreibe ihr: Sage, warum du Interesse hast, frage nach Preis und Terminen und schlage ein Treffen vor. Etwa 80 Wörter.",
"Ton amie Sara veut suivre un cours de cuisine avec toi. Écris-lui : dis pourquoi cela t’intéresse, demande le prix et les dates et propose une rencontre. Environ 80 mots.",
"Your friend Sara wants to take a cooking class with you. Email her: say why you are interested, ask about the price and dates, and suggest meeting. About 80 words.",
"تريد صديقتك سارة حضور دورة طبخ معك. اكتب لها لماذا تهتم واسأل عن السعر والمواعيد واقترح لقاءً. نحو 80 كلمة."),
("Sie können heute nicht zum Treffen Ihrer Lerngruppe kommen. Schreiben Sie dem Kursbüro: Entschuldigen Sie sich, nennen Sie den Grund und fragen Sie nach den Aufgaben für das nächste Treffen. Etwa 40 Wörter.",
"Vous ne pouvez pas venir aujourd’hui au groupe d’étude. Écrivez au bureau du cours : excusez-vous, donnez la raison et demandez les tâches du prochain rendez-vous. Environ 40 mots.",
"You cannot attend today’s study-group meeting. Write to the course office: apologize, give the reason and ask about tasks for the next meeting. About 40 words.",
"لا يمكنك حضور لقاء مجموعة الدراسة اليوم. اكتب إلى مكتب الدورة معتذرًا واذكر السبب واسأل عن مهام اللقاء القادم. نحو 40 كلمة.")),
9:(
("Dein Sprachkurs plant einen Museumsbesuch. Deine Freundin Lea organisiert ihn. Schreibe ihr: Bestätige deine Teilnahme, erkläre deine Verspätung und frage nach dem Treffpunkt. Etwa 80 Wörter.",
"Ton cours prévoit une visite au musée. Ton amie Lea l’organise. Écris-lui : confirme ta participation, explique ton retard et demande le lieu de rendez-vous. Environ 80 mots.",
"Your class plans a museum visit, organized by your friend Lea. Email her: confirm you are coming, explain your delay and ask where to meet. About 80 words.",
"تخطط دورتك لزيارة المتحف وتنظمها صديقتك ليا. اكتب لها مؤكدًا مشاركتك وموضحًا تأخرك وسائلًا عن مكان اللقاء. نحو 80 كلمة."),
("Ihre Mentorin hat Ihnen bei der Prüfungsvorbereitung geholfen. Schreiben Sie ihr eine kurze E-Mail: Bedanken Sie sich, berichten Sie vom Ergebnis und schlagen Sie ein Gespräch vor. Etwa 40 Wörter.",
"Votre mentore vous a aidé à préparer l’examen. Écrivez-lui : remerciez-la, parlez du résultat et proposez un entretien. Environ 40 mots.",
"Your mentor helped you prepare for an exam. Write her a short email: thank her, tell her the result and suggest a meeting. About 40 words.",
"ساعدتك مرشدتك في التحضير للامتحان. اكتب لها رسالة قصيرة تشكرها وتذكر النتيجة وتقترح لقاءً. نحو 40 كلمة.")),
10:(
("Dein Freund Jonas besucht einen Deutschkurs. Du möchtest auch teilnehmen, aber der Termin passt dir nicht. Schreibe ihm: Erkläre das Problem, frage nach seiner Gruppe und schlage ein Treffen vor. Etwa 80 Wörter.",
"Ton ami Jonas suit un cours d’allemand. Tu voudrais aussi y aller, mais l’horaire ne te convient pas. Écris-lui : explique le problème, demande des nouvelles de son groupe et propose une rencontre. Environ 80 mots.",
"Your friend Jonas attends a German course. You want to join, but the time does not suit you. Email him: explain the problem, ask about his group and suggest meeting. About 80 words.",
"يحضر صديقك يوناس دورة ألمانية. تريد المشاركة لكن الموعد لا يناسبك. اكتب له شارحًا المشكلة واسأل عن مجموعته واقترح لقاءً. نحو 80 كلمة."),
("Sie haben den Schlüssel zum Gruppenraum mitgenommen. Schreiben Sie dem Kursbüro: Entschuldigen Sie sich, erklären Sie die Situation und vereinbaren Sie die Rückgabe. Etwa 40 Wörter.",
"Vous avez emporté la clé de la salle de groupe. Écrivez au bureau du cours : excusez-vous, expliquez et convenez de la rendre. Environ 40 mots.",
"You took the key to the group room. Write to the course office: apologize, explain and arrange its return. About 40 words.",
"أخذت مفتاح قاعة المجموعة. اكتب إلى مكتب الدورة معتذرًا واشرح الوضع واتفق على إعادته. نحو 40 كلمة."))
}
def update():
 for n,(personal,formal) in D.items():
  f=ROOT/f'goethe-b1-modelltest-{n:02d}-skills.json'
  doc=json.loads(f.read_text())
  c=next(r['content'] for r in doc['revisions'] if r['content']['skill']=='schreiben')
  old=c['parts']
  if 'Forumsbeitrag' in old[0]['title']: old[0],old[1]=old[1],old[0]
  if 'Forumsbeitrag' not in old[1]['title']: raise ValueError(f'Unexpected order {f.name}')
  old[1]['title']='Aufgabe 2 · Forumsbeitrag'
  for i,(p,values) in enumerate(((old[0],personal),(old[2],formal))):
   q=p['questions'][0];part=0 if i==0 else 2
   title='Aufgabe 1 · Persönliche E-Mail' if i==0 else 'Aufgabe 3 · Formelle E-Mail'
   p['title']=title;p['instruction']=values[0];p['recommended_minutes']=20 if i==0 else 15
   q['prompt']=values[0];q['max_words']=120 if i==0 else 60
   for lang,txt in zip(('fr','en','ar'),values[1:]):
    p['translations'][lang]={'title':title,'instruction':txt}
    q['translations'][lang]={'prompt':txt}
  for i,p in enumerate(old):
   q=p['questions'][0];q['id']=f'goethe-b1-m{n:02d}-schreiben-{i+1:02d}'
   q['rubric']=[f'{k}: 0–{v} Punkte' for k,v in zip(('Erfüllung','Kohärenz','Wortschatz','Strukturen'),(4,4,6,6) if i==2 else (10,10,10,10))]
   p['recommended_minutes']=(20,25,15)[i]
  f.write_text(json.dumps(doc,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':update()
