"""Original, partial B2 practice sets. No network or audio generation."""
import json
from pathlib import Path

ROOT = Path('lib/exam-center/catalog')
LANGS = ('de', 'fr', 'en', 'ar')
def L(de, fr, en, ar):
    return dict(zip(LANGS, (de, fr, en, ar)))

def add_part(catalog, provider, model, skill, title, instruction, items, texts=(), audio=None, listens=1):
    times = {
        'goethe': {'lesen':65, 'hoeren':40, 'schreiben':75, 'sprechen':15},
        'oesd': {'lesen':90, 'hoeren':30, 'schreiben':90, 'sprechen':15},
        'telc': {'lesen':90, 'sprachbausteine':90, 'hoeren':20, 'schreiben':30, 'sprechen':15},
    }
    content = catalog[provider].setdefault(skill, {
        'title': f'{skill} · B2 · M{model:02}', 'skill':skill,
        'minutes':times[provider][skill], 'parts':[]})
    index = len(content['parts']) + 1
    questions = []
    for prompt, options, answer, why, kind in items:
        assert 0 <= answer < len(options) if answer is not None else not options
        q = {'id':f'{provider}-b2-m{model:02}-{skill}-{index}-{len(questions)+1}',
             'prompt':prompt['de'], 'options':[o['de'] for o in options],
             'translations':{l:{'prompt':prompt[l], 'options':[o[l] for o in options],
                                **({'why':why[l]} if why else {})} for l in LANGS[1:]}}
        if answer is not None:
            q.update(answer=answer, why=why['de'], evidence=why['de'])
        if kind:
            q.update(response_type=kind, rubric=['Aufgabenerfüllung', 'Aufbau und Interaktion',
                'Wortschatz', 'Grammatik und Verständlichkeit'])
        questions.append(q)
    part = {'title':title,'instruction':instruction['de'],'questions':questions,
            'translations':{l:{'instruction':instruction[l]} for l in LANGS[1:]}}
    if texts:
        part['texts'] = [{'title':name,'body':body['de']} for name,body in texts]
        for l in LANGS[1:]:
            part['translations'][l]['texts'] = [body[l] for _,body in texts]
    if audio:
        part['audio_transcript'] = audio['de']
        part['audio_translations'] = {l:audio[l] for l in LANGS[1:]}
        part['audio_exam'] = {'listen_count':listens, 'preparation_seconds':30}
    content['parts'].append(part)

def item(prompt, options, answer, why):
    return (prompt, options, answer, why, None)
def task(prompt, kind):
    return (prompt, [], None, None, kind)
READ = L('Lesen Sie und wählen Sie die passende Antwort.', 'Lisez et choisissez la réponse appropriée.',
         'Read and choose the appropriate answer.', 'اقرأ واختر الإجابة المناسبة.')
LISTEN = L('Hören Sie zu und wählen Sie die passende Antwort.', 'Écoutez et choisissez la réponse appropriée.',
           'Listen and choose the appropriate answer.', 'استمع واختر الإجابة المناسبة.')
WRITE = L('Bearbeiten Sie die Schreibaufgabe.', 'Réalisez la tâche écrite.', 'Complete the writing task.', 'أنجز مهمة الكتابة.')
SPEAK = L('Bearbeiten Sie die mündliche Aufgabe.', 'Réalisez la tâche orale.', 'Complete the speaking task.', 'أنجز المهمة الشفهية.')
TF = [L('Richtig','Vrai','True','صحيح'), L('Falsch','Faux','False','خطأ')]

# Each text contains the evidence for the accompanying questions.
MATERIAL = {
2: {
 'reading':L(
  'Die Stadtbibliothek verlängert im September probeweise die Öffnungszeiten am Donnerstag bis 21 Uhr. Das Angebot entstand nach einer Befragung von Berufstätigen. Für die zusätzliche Stunde werden zwei Mitarbeitende auf freiwilliger Basis eingesetzt. Nach drei Monaten prüft die Leitung die Besucherzahlen. Bücher können weiterhin an der Rückgabebox abgegeben werden, auch wenn die Bibliothek geschlossen ist.',
  'La bibliothèque prolonge à titre d’essai les jeudis de septembre jusqu’à 21 h. L’idée vient d’une enquête auprès des actifs. Deux volontaires assurent l’heure supplémentaire. Après trois mois, la direction examinera la fréquentation. La boîte de retour reste accessible hors des horaires.',
  'In September the city library will trial Thursday opening until 9 pm. The idea followed a survey of working people. Two volunteers cover the extra hour. After three months management will review visitor numbers. Books can still be returned at the drop box while the library is closed.',
  'تمد المكتبة دوام الخميس حتى التاسعة مساء كتجربة في سبتمبر بعد استطلاع للعاملين. يتولى موظفان متطوعان الساعة الإضافية. بعد ثلاثة أشهر تراجع الإدارة أعداد الزوار. يمكن إرجاع الكتب عبر صندوق الإرجاع خارج الدوام.'),
 'questions':[
  item(L('Warum wurde das Angebot eingeführt?','Pourquoi cette offre ?','Why was the offer introduced?','لماذا قدمت هذه الخدمة؟'),
       [L('Nach einer Befragung von Berufstätigen','Après une enquête auprès des actifs','After a survey of working people','بعد استطلاع للعاملين'),
        L('Wegen einer Baustelle','À cause de travaux','Because of construction','بسبب أعمال البناء'),
        L('Auf Wunsch der Schulen','À la demande des écoles','At schools’ request','بطلب من المدارس')],0,
       L('Die Befragung von Berufstätigen gab den Anstoß.','L’enquête auprès des actifs a lancé le projet.','The survey of working people prompted the project.','كان استطلاع العاملين وراء المشروع.')),
  item(L('Wann prüft die Leitung die Besucherzahlen?','Quand la direction examine-t-elle la fréquentation ?','When will management review visitor numbers?','متى تراجع الإدارة أعداد الزوار؟'),
       [L('Nach einer Woche','Après une semaine','After a week','بعد أسبوع'),
        L('Nach drei Monaten','Après trois mois','After three months','بعد ثلاثة أشهر'),
        L('Erst im nächsten Jahr','Seulement l’an prochain','Only next year','فقط العام القادم')],1,
       L('Die Prüfung erfolgt nach drei Monaten.','La vérification a lieu après trois mois.','The review takes place after three months.','تجري المراجعة بعد ثلاثة أشهر.')),
  item(L('Was ist außerhalb der Öffnungszeiten möglich?','Que peut-on faire hors horaires ?','What is possible outside opening hours?','ما الممكن خارج ساعات الدوام؟'),
       [L('Neue Ausweise beantragen','Demander une carte','Apply for a card','طلب بطاقة جديدة'),
        L('Bücher zurückgeben','Rendre des livres','Return books','إرجاع الكتب'),
        L('Beratung erhalten','Recevoir des conseils','Get advice','الحصول على استشارة')],1,
       L('Die Rückgabebox bleibt bei geschlossener Bibliothek nutzbar.','La boîte de retour reste utilisable lorsque la bibliothèque est fermée.','The drop box remains available when the library is closed.','يبقى صندوق الإرجاع متاحا عند إغلاق المكتبة.'))],
 'audio':L('Ansage: Wegen einer technischen Prüfung fährt die Fähre am Mittwoch erst ab elf Uhr. Die erste Fahrt um neun Uhr entfällt. Fahrkarten gelten ohne Aufpreis im Ersatzbus vom Bahnhof. Der Bus hält direkt am Anleger. Am Donnerstag gilt wieder der normale Fahrplan.',
           'Annonce : en raison d’un contrôle technique, le ferry ne partira que de 11 h mercredi. Le départ de 9 h est annulé. Les billets sont valables sans supplément dans le bus de remplacement depuis la gare. Il s’arrête à l’embarcadère. Jeudi, horaires habituels.',
           'Announcement: Due to a technical inspection the ferry starts at 11 on Wednesday. The 9 o’clock sailing is cancelled. Tickets are valid at no extra charge on the replacement bus from the station. It stops at the ferry terminal. Normal service resumes Thursday.',
           'إعلان: بسبب فحص فني تبدأ العبارة الأربعاء الساعة الحادية عشرة. تلغى رحلة التاسعة. تصح التذاكر دون رسوم إضافية في الحافلة البديلة من المحطة، وتتوقف عند المرسى. يعود الجدول المعتاد الخميس.'),
 'listen':[
  item(L('Die erste Fahrt am Mittwoch beginnt um elf Uhr.','Le premier départ mercredi est à 11 h.','The first Wednesday sailing is at 11.','تبدأ أول رحلة الأربعاء الساعة 11.'), TF,0,
       L('Die Fähre fährt erst ab elf Uhr.','Le ferry ne circule qu’à partir de 11 h.','The ferry starts at 11.','تبدأ العبارة الساعة الحادية عشرة.')),
  item(L('Der Ersatzbus kostet mit Fahrkarte extra.','Le bus de remplacement est payant en supplément.','The replacement bus costs extra with a ticket.','تتطلب الحافلة البديلة رسوما إضافية مع التذكرة.'), TF,1,
       L('Die Fahrkarte gilt ohne Aufpreis.','Le billet est valable sans supplément.','The ticket is valid at no extra charge.','التذكرة صالحة دون رسوم إضافية.')),
  item(L('Wann gilt wieder der normale Fahrplan?','Quand reprend l’horaire normal ?','When does the normal timetable resume?','متى يعود الجدول المعتاد؟'),
       [L('Mittwochabend','Mercredi soir','Wednesday evening','مساء الأربعاء'),L('Donnerstag','Jeudi','Thursday','الخميس'),L('Freitag','Vendredi','Friday','الجمعة')],1,
       L('Am Donnerstag gilt wieder der normale Fahrplan.','Le jeudi, l’horaire normal reprend.','Normal service resumes Thursday.','يعود الجدول المعتاد يوم الخميس.'))],
 'writing':L('Schreiben Sie an die Leitung der Bibliothek. Begründen Sie, warum längere Öffnungszeiten hilfreich sind, schlagen Sie einen weiteren Abend vor und fragen Sie nach den Bedingungen für einen Gruppenraum.',
             'Écrivez à la direction de la bibliothèque. Expliquez l’intérêt des horaires prolongés, proposez un autre soir et demandez les conditions d’accès à une salle de groupe.',
             'Write to the library management. Explain why longer opening hours help, suggest another evening and ask about conditions for using a group room.',
             'اكتب إلى إدارة المكتبة. علل فائدة تمديد الدوام واقترح مساء آخر واسأل عن شروط استخدام قاعة جماعية.'),
 'speaking':L('Diskutieren Sie, ob Bibliotheken am Wochenende länger öffnen sollten. Vergleichen Sie den Nutzen für Lernende mit den Personalkosten und suchen Sie eine Lösung.',
              'Discutez de l’ouverture prolongée des bibliothèques le week-end. Comparez les avantages pour les étudiants et les frais de personnel, puis cherchez une solution.',
              'Discuss longer weekend library hours. Weigh the benefit to learners against staffing costs and seek a solution.',
              'ناقش تمديد دوام المكتبات في عطلة الأسبوع. قارن فائدة ذلك للمتعلمين بتكاليف الموظفين وابحث عن حل.')},
3: {
 'reading':L('Ein Betrieb in Salzburg erprobt seit April einen autofreien Arbeitsweg. Beschäftigte erhalten für das Monatsticket einen Zuschuss, wenn sie ihr Parkticket für sechs Monate abgeben. Wer außerhalb des Verkehrsnetzes wohnt, kann an einer Fahrgemeinschaft teilnehmen. Die Teilnahme ist freiwillig. Im Herbst werden die Erfahrungen in einer anonymen Befragung ausgewertet.',
             'Une entreprise de Salzbourg teste depuis avril les trajets sans voiture. Les salariés reçoivent une aide pour leur abonnement mensuel s’ils rendent leur carte de stationnement pour six mois. Ceux qui habitent hors du réseau peuvent covoiturer. La participation est volontaire. Une enquête anonyme aura lieu à l’automne.',
             'A Salzburg company has trialled car-free commutes since April. Employees receive a monthly ticket subsidy if they give up their parking pass for six months. Those outside the transit network can join a car pool. Participation is voluntary. An anonymous survey will assess experiences in autumn.',
             'تجرب شركة في سالزبورغ منذ أبريل التنقل دون سيارة. يحصل الموظفون على دعم للاشتراك الشهري إذا سلموا بطاقة الموقف لستة أشهر. يمكن لمن يسكن خارج شبكة النقل المشاركة في سيارة مشتركة. المشاركة طوعية. تقيم التجربة باستطلاع مجهول في الخريف.'),
 'questions':[
  item(L('Welche Bedingung gilt für den Zuschuss?','Quelle condition s’applique à l’aide ?','What condition applies to the subsidy?','ما شرط الدعم؟'),
       [L('Parkticket für sechs Monate abgeben','Rendre la carte de stationnement pour six mois','Give up the parking pass for six months','تسليم بطاقة الموقف لستة أشهر'),
        L('Umzug ins Stadtzentrum','Déménager au centre-ville','Move downtown','الانتقال إلى وسط المدينة'),
        L('Teilnahme an einer Befragung vorab','Participer à une enquête préalable','Complete a prior survey','المشاركة في استطلاع مسبق')],0,
       L('Der Zuschuss setzt die Abgabe des Parktickets für sechs Monate voraus.','Il faut rendre la carte pour six mois.','The subsidy requires giving up the pass for six months.','يتطلب الدعم تسليم البطاقة لستة أشهر.')),
  item(L('Welche Alternative gibt es außerhalb des Netzes?','Quelle alternative existe hors réseau ?','What alternative is available outside the network?','ما البديل خارج الشبكة؟'),
       [L('Ein Taxi auf Kosten der Firma','Un taxi payé par l’entreprise','A company-paid taxi','سيارة أجرة تدفعها الشركة'),
        L('Eine Fahrgemeinschaft','Un covoiturage','A car pool','سيارة مشتركة'),
        L('Ein kostenloser Parkplatz für alle','Un parking gratuit pour tous','Free parking for everyone','موقف مجاني للجميع')],1,
       L('Für diese Beschäftigten wird eine Fahrgemeinschaft angeboten.','Le covoiturage est proposé à ces salariés.','A car pool is offered to these employees.','يعرض على هؤلاء الموظفين خيار السيارة المشتركة.')),
  item(L('Wie wird die Erfahrung ausgewertet?','Comment l’expérience sera-t-elle évaluée ?','How will the experience be assessed?','كيف تقيم التجربة؟'),
       [L('Durch persönliche Prüfungen','Par des examens individuels','Through personal tests','باختبارات فردية'),
        L('Durch eine anonyme Befragung','Par une enquête anonyme','Through an anonymous survey','باستطلاع مجهول'),
        L('Durch Kontrolle der Fahrkarten','Par contrôle des billets','By checking tickets','بفحص التذاكر')],1,
       L('Im Herbst ist eine anonyme Befragung vorgesehen.','Une enquête anonyme est prévue à l’automne.','An anonymous survey is planned for autumn.','من المقرر إجراء استطلاع مجهول في الخريف.'))],
 'audio':L('Mira: Können wir die Besprechung am Freitag digital machen? Ich bin vormittags in Graz.\nJonas: Um zehn Uhr geht es bei mir, aber die Kundin kommt erst um elf.\nMira: Dann besprechen wir intern um zehn die Zahlen. Das Gespräch mit der Kundin übernehme ich um elf per Video.\nJonas: Gut, ich schicke ihr heute noch den Link.',
           'Mira : pouvons-nous faire la réunion de vendredi en ligne ? Je suis à Graz le matin.\nJonas : 10 h me convient, mais la cliente arrive à 11 h.\nMira : discutons des chiffres à 10 h en interne. Je parlerai à la cliente en vidéo à 11 h.\nJonas : je lui envoie le lien aujourd’hui.',
           'Mira: Can we hold Friday’s meeting online? I will be in Graz in the morning.\nJonas: Ten works for me, but the client comes at eleven.\nMira: Then we can review the figures internally at ten. I will meet the client by video at eleven.\nJonas: I will send her the link today.',
           'ميرا: هل نعقد اجتماع الجمعة عبر الإنترنت؟ سأكون في غراتس صباحا.\nيوناس: العاشرة تناسبني لكن العميلة تأتي في الحادية عشرة.\nميرا: نناقش الأرقام داخليا في العاشرة وأتحدث مع العميلة بالفيديو في الحادية عشرة.\nيوناس: سأرسل لها الرابط اليوم.'),
 'listen':[
  item(L('Wer schickt den Link?','Qui envoie le lien ?','Who sends the link?','من يرسل الرابط؟'),
       [L('Mira','Mira','Mira','ميرا'),L('Jonas','Jonas','Jonas','يوناس'),L('Die Kundin','La cliente','The client','العميلة')],1,
       L('Jonas sagt, dass er den Link heute schickt.','Jonas dit qu’il enverra le lien aujourd’hui.','Jonas says he will send the link today.','يقول يوناس إنه سيرسل الرابط اليوم.')),
  item(L('Wann spricht Mira mit der Kundin?','Quand Mira parle-t-elle à la cliente ?','When does Mira speak to the client?','متى تتحدث ميرا مع العميلة؟'),
       [L('Um neun','À 9 h','At nine','التاسعة'),L('Um zehn','À 10 h','At ten','العاشرة'),L('Um elf','À 11 h','At eleven','الحادية عشرة')],2,
       L('Mira übernimmt das Videogespräch um elf.','Mira assure la visioconférence à 11 h.','Mira handles the video call at eleven.','تتولى ميرا مكالمة الفيديو في الحادية عشرة.'))],
 'writing':L('Schreiben Sie eine Stellungnahme zum Zuschuss für öffentliche Verkehrsmittel. Nennen Sie Vorteile und mögliche Nachteile für Beschäftigte und schlagen Sie eine faire Regelung vor.',
             'Rédigez un avis sur les aides aux transports publics. Présentez avantages et inconvénients pour les salariés et proposez une règle équitable.',
             'Write a position piece on public transport subsidies. Explain benefits and possible drawbacks for employees and propose a fair rule.',
             'اكتب رأيا حول دعم النقل العام. اذكر المزايا والعيوب المحتملة للموظفين واقترح قاعدة عادلة.'),
 'speaking':L('Planen Sie zu zweit einen autofreien Aktionstag im Betrieb. Einigen Sie sich auf Termin, Information, Kosten und Angebote für Menschen ohne gute Verbindung.',
              'Organisez à deux une journée sans voiture au travail. Décidez du moment, de la communication, des coûts et des solutions pour les personnes mal desservies.',
              'Plan a car-free day at work with a partner. Agree on timing, communication, costs and options for people with poor transport links.',
              'خططا معا ليوم دون سيارات في العمل. اتفقا على الموعد والإعلام والتكاليف وحلول لمن لا تتوفر لهم مواصلات جيدة.')}
}

if __name__ == '__main__':
    for model, data in MATERIAL.items():
        cat = {p:{} for p in ('goethe','oesd','telc')}
        for provider in cat:
            # Shared source text, separate certification instructions and task types.
            title = {'goethe':'Teil 3 · Detailverstehen', 'oesd':'Aufgabe 1 · Textverständnis',
                     'telc':'Teil 2 · Detailverstehen'}[provider]
            add_part(cat,provider,model,'lesen',title,READ,data['questions'],
                     texts=[('Lesetext',data['reading'])])
            if provider == 'oesd':
                # True/false format for the radio report task.
                listening = [item(q[0],TF,0,q[3]) for q in data['listen'][:0]]
                listening = data['listen']
            else:
                listening = data['listen']
            add_part(cat,provider,model,'hoeren',
                     {'goethe':'Teil 2 · Gespräch','oesd':'Aufgabe 2 · Gespräch','telc':'Teil 3 · Selektives Hören'}[provider],
                     LISTEN,listening,audio=data['audio'],listens=2 if provider=='goethe' else 1)
            writing = data['writing']
            speaking = data['speaking']
            if provider == 'goethe':
                add_part(cat,provider,model,'schreiben','Teil 1 · Stellungnahme',WRITE,[task(writing,'text')])
            elif provider == 'oesd':
                add_part(cat,provider,model,'schreiben','Aufgabe 2 · Stellungnahme',WRITE,[task(writing,'text')])
            else:
                # telc uses a semi-formal email rather than a forum essay.
                writing = L('Schreiben Sie eine halbformelle E-Mail an die Projektleitung. Erklären Sie Ihr Anliegen, nennen Sie einen konkreten Vorschlag und bitten Sie um Rückmeldung.',
                            'Écrivez un courriel semi-formel à la direction du projet. Expliquez votre demande, faites une proposition concrète et demandez une réponse.',
                            'Write a semi-formal email to the project lead. Explain your request, make a concrete suggestion and ask for a reply.',
                            'اكتب رسالة شبه رسمية لمسؤول المشروع. اشرح طلبك وقدم اقتراحا محددا واطلب الرد.')
                add_part(cat,provider,model,'schreiben','Schriftlicher Ausdruck · E-Mail',WRITE,[task(writing,'text')])
            add_part(cat,provider,model,'sprechen',
                     {'goethe':'Teil 2 · Diskussion','oesd':'Aufgabe 3 · Diskussion','telc':'Teil 3 · Gemeinsam planen'}[provider],
                     SPEAK,[task(speaking,'audio')])
            if provider == 'telc':
                add_part(cat,provider,model,'sprachbausteine','Teil 1 · Grammatik',READ,[
                    item(L('Die Leitung hofft, dass die Zahlen bis Freitag ___ sind.','La direction espère que les chiffres ___ prêts vendredi.','Management hopes the figures ___ ready by Friday.','تأمل الإدارة أن تكون الأرقام جاهزة بحلول الجمعة.'),
                         [L('fertig','prêts','ready','جاهزة'),L('wird','sera','will be','سيكون'),L('haben','ont','have','لديها')],0,
                         L('Fertig ergänzt das Verb sind im Plural.','Fertig complète le verbe pluriel sind.','Fertig completes the plural verb sind.','تتمم fertig الفعل الجمع sind.'))],
                         texts=[('Projektmitteilung',data['reading'])])
                add_part(cat,provider,model,'sprachbausteine','Teil 2 · Lexik',READ,[
                    item(L('Bitte nehmen Sie auf die Frist ___.','Veuillez tenir compte du délai.','Please take account of the deadline.','يرجى مراعاة المهلة.'),
                         [L('Rücksicht','compte','account','الاعتبار'),L('Einfluss','influence','influence','التأثير'),L('Anteil','part','part','الجزء')],0,
                         L('Die Verbindung lautet auf etwas Rücksicht nehmen.','La locution est auf etwas Rücksicht nehmen.','The expression is auf etwas Rücksicht nehmen.','التعبير هو auf etwas Rücksicht nehmen.'))])
        ROOT.joinpath(f'b2-m{model:02}.json').write_text(json.dumps(cat,ensure_ascii=False,indent=2)+'\n')
