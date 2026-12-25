"""Independent writing and speaking tasks for ÖSD and telc B2."""
def L(s):return dict(zip(('de','fr','en','ar'),s.split('|')))
# Separate situations for each certification. The shared instructions describe task format.
OESD=[
"Sie organisieren einen Lernraum im Wohnviertel. Eine Anwohnerin fragt nach Ruhezeiten. Schreiben Sie ihr eine Antwort.|Vous organisez un espace d’étude. Une voisine demande les heures de calme. Répondez-lui.|You organise a study room. A neighbour asks about quiet hours. Reply.|تنظم غرفة دراسة وتسأل جارة عن أوقات الهدوء. أجبها.",
"Ein Marktstand hat Ihre Vorbestellung nicht bereitgestellt. Schreiben Sie an den Marktleiter.|Un commerçant n’a pas préparé votre commande. Écrivez au responsable.|A market stall failed to prepare your order. Write to the manager.|لم يجهز بائع طلبك المسبق. اكتب للمسؤول.",
"Nach einer Schulung fehlen Ihnen Unterlagen zur Schichtübergabe. Schreiben Sie an die Leitung.|Il vous manque des documents après une formation. Écrivez à la direction.|You lack handover materials after training. Write to management.|تنقصك وثائق بعد التدريب. اكتب للإدارة.",
"Ein Gartenverein will die Wasserzeiten ändern. Schreiben Sie an die Mitglieder.|Un jardin partagé veut modifier les horaires d’arrosage. Écrivez aux membres.|A garden group wants to change watering hours. Write to members.|تريد جمعية حديقة تغيير مواعيد الري. اكتب للأعضاء.",
"Sie haben ein Gerät ausgeliehen, dessen Anleitung fehlt. Schreiben Sie an die Werkstatt.|Il manque la notice de l’appareil emprunté. Écrivez à l’atelier.|The borrowed device lacks its manual. Write to the workshop.|يفتقد الجهاز المستعار دليله. اكتب للورشة.",
"Ihr Ersatzbus hielt am falschen Eingang. Schreiben Sie an das Reisebüro.|Le bus de remplacement s’est arrêté à la mauvaise entrée. Écrivez à l’agence.|Your replacement bus stopped at the wrong entrance. Write to the agency.|توقفت الحافلة البديلة عند المدخل الخطأ. اكتب للوكالة.",
"Ihr Verein braucht eine Bestätigung für einen barrierefreien Eingang. Schreiben Sie an den Saalbetreiber.|Votre association demande une confirmation d’accès. Écrivez au gestionnaire.|Your group needs confirmation of accessible entry. Write to the venue.|تحتاج جمعيتك تأكيدا لمدخل ميسر. اكتب لإدارة القاعة.",
"Ein Lieferwagen blockierte den Radweg vor Ihrem Geschäft. Schreiben Sie an die Verkehrsverwaltung.|Une camionnette bloque la piste cyclable. Écrivez au service des transports.|A van blocked the cycle lane by your shop. Write to transport officials.|أغلقت شاحنة مسار الدراجات قرب متجرك. اكتب لإدارة النقل.",
"Sie haben eine Vollmacht eingereicht, aber keine Antwort erhalten. Schreiben Sie an die Sachbearbeitung.|Vous n’avez pas reçu de réponse après une procuration. Écrivez au service.|You submitted authorisation but received no reply. Write to the case worker.|قدمت وكالة ولم تتلق ردا. اكتب للموظف المسؤول.",
"Die Schulung wurde in Ihre Arbeitszeit verlegt. Schreiben Sie an die Schichtleitung.|La formation a été déplacée pendant votre service. Écrivez au responsable.|Training was moved into your shift. Write to the supervisor.|نقل التدريب إلى وقت مناوبتك. اكتب للمشرف."
]
TELC=[
"Sie haben in einer Bibliothek einen Gruppenraum reserviert, der geschlossen blieb. Schreiben Sie an die Leitung.|La salle réservée était fermée. Écrivez à la direction.|Your booked library room was closed. Write to management.|كانت غرفة المكتبة المحجوزة مغلقة. اكتب للإدارة.",
"Eine Gemüselieferung für Ihren Marktstand kam zu spät. Schreiben Sie an den Lieferbetrieb.|Une livraison est arrivée en retard. Écrivez au fournisseur.|A vegetable delivery arrived late. Write to the supplier.|وصلت شحنة الخضار متأخرة. اكتب للمورد.",
"Sie möchten eine Fortbildung zur Übergabe nachholen. Schreiben Sie an die Personalstelle.|Vous voulez rattraper une formation. Écrivez aux ressources humaines.|You want to make up a handover training session. Write to HR.|تريد تعويض تدريب فاتك. اكتب للموارد البشرية.",
"Sie möchten ein Beet im Gemeinschaftsgarten übernehmen. Schreiben Sie an den Verein.|Vous souhaitez une parcelle. Écrivez à l’association.|You would like a plot in the community garden. Write to the association.|تريد قطعة في الحديقة المشتركة. اكتب للجمعية.",
"Ein ausgeliehenes Messgerät funktioniert nicht. Schreiben Sie an die Werkstatt.|Un appareil de mesure prêté ne fonctionne pas. Écrivez à l’atelier.|A borrowed measuring device does not work. Write to the workshop.|جهاز القياس المستعار لا يعمل. اكتب للورشة.",
"Sie haben eine Bahnreise gebucht und benötigen einen anderen Abfahrtsort. Schreiben Sie an das Reisebüro.|Vous avez besoin d’un autre départ. Écrivez à l’agence.|You need a different departure point for a rail trip. Write to the agency.|تحتاج نقطة انطلاق أخرى. اكتب للوكالة.",
"Für Ihr Konzert fehlt eine Kostenaufstellung. Schreiben Sie an die Vereinsvorsitzende.|Il manque un budget détaillé pour le concert. Écrivez à la présidente.|The concert needs a cost breakdown. Write to the chair.|تحتاج ميزانية تفصيلية للحفل. اكتب للرئيسة.",
"Sie möchten neue Lieferzeiten für Ihre Straße vorschlagen. Schreiben Sie an die Stadt.|Vous proposez de nouveaux horaires de livraison. Écrivez à la ville.|You propose new delivery hours. Write to the town.|تقترح أوقات توصيل جديدة. اكتب للمدينة.",
"Sie möchten einen Behördentermin telefonisch ändern lassen. Schreiben Sie an das Amt.|Vous voulez déplacer un rendez-vous. Écrivez au service.|You want to change an appointment. Write to the office.|تريد تغيير موعد. اكتب للمكتب.",
"Sie brauchen eine schriftliche Bestätigung Ihrer Freistellung. Schreiben Sie an die Personalstelle.|Vous demandez une confirmation d’absence. Écrivez aux RH.|You need written confirmation of release time. Write to HR.|تحتاج تأكيدا خطيا للإعفاء. اكتب للموارد البشرية."
]
POINTS=L("Begründen Sie Ihr Anliegen. / Beschreiben Sie die Situation. / Schlagen Sie eine Lösung vor. / Bitten Sie um eine Antwort.|Justifiez votre demande. / Décrivez la situation. / Proposez une solution. / Demandez une réponse.|Explain your request. / Describe the situation. / Suggest a solution. / Request a reply.|علل طلبك. / صف الوضع. / اقترح حلا. / اطلب ردا.")
DISCUSS=[
"Brauchen öffentliche Lernräume längere Öffnungszeiten?|Faut-il prolonger les horaires des lieux d’étude ?|Should study spaces open longer?|هل تمدد ساعات فتح أماكن الدراسة؟",
"Sollten Märkte Lieferungen nur morgens erlauben?|Faut-il limiter les livraisons au matin ?|Should markets restrict deliveries to mornings?|هل تقتصر التوصيلات على الصباح؟",
"Sollten Schichtkräfte gemeinsam oder getrennt lernen?|Faut-il former ensemble les équipes postées ?|Should shift workers train together?|هل يتدرب موظفو المناوبات معا؟",
"Sollten alle Gartenbeete gleich groß sein?|Les parcelles doivent-elles être égales ?|Should all garden plots be equal?|هل تتساوى قطع الحديقة؟",
"Sollten Geräte ausgeliehen oder verkauft werden?|Faut-il prêter ou vendre les appareils ?|Should devices be lent or sold?|هل تعار الأجهزة أم تباع؟",
"Sollten Reisende bei Ausfällen sofort Ersatz bekommen?|Faut-il un remplacement immédiat ?|Should travellers get immediate replacements?|هل يحصل المسافرون على بديل فوري؟",
"Sollten kleine Vereine öffentliche Zuschüsse erhalten?|Faut-il soutenir les petites associations ?|Should small clubs receive public grants?|هل تدعم الجمعيات الصغيرة؟",
"Sollte Lieferverkehr in Wohnstraßen beschränkt werden?|Faut-il limiter les livraisons dans les rues résidentielles ?|Should deliveries be restricted on residential streets?|هل تقيد التوصيلات في الأحياء؟",
"Sollten Behörden nur noch digitale Termine anbieten?|Faut-il proposer uniquement des rendez-vous numériques ?|Should offices only offer digital appointments?|هل تعتمد المكاتب المواعيد الرقمية فقط؟",
"Sollte Weiterbildung während der Arbeitszeit stattfinden?|Faut-il se former pendant le travail ?|Should training take place during work hours?|هل يتم التدريب أثناء العمل؟"
]
def production(m,provider,ident,P,L_unused,task):
    i=m-1
    def add(a,b):return {l:a[l]+'\n'+b[l] for l in a}
    def mk(title,prompt,kind):
        return P(title,L("Bearbeiten Sie die Aufgabe.|Réalisez la tâche.|Complete the task.|أنجز المهمة."),[task(ident(),prompt,kind)])
    points=L("Beschreiben Sie die Situation, begründen Sie Ihr Anliegen und bitten Sie um eine Antwort.|Décrivez la situation, justifiez votre demande et demandez une réponse.|Describe the situation, explain your request and ask for a reply.|صف الوضع وعلل طلبك واطلب ردا.")
    prompt=add(L((OESD if provider=='oesd' else TELC)[i]),points)
    discussion=add(L(DISCUSS[i]),L("Begründen Sie Ihre Meinung und reagieren Sie auf Gegenargumente.|Justifiez votre avis et répondez aux objections.|Justify your opinion and respond to counterarguments.|علل رأيك ورد على الحجج المضادة."))
    if provider=='oesd':
        argument=add(L(DISCUSS[(i+3)%10]),L("Verfassen Sie eine Stellungnahme mit Beispielen und einem Fazit.|Rédigez un avis avec des exemples et une conclusion.|Write an opinion with examples and a conclusion.|اكتب رأيا مع أمثلة وخلاصة."))
        presentation=add(L(DISCUSS[(i+5)%10]),L("Halten Sie eine kurze Präsentation mit Vor- und Nachteilen und Ihrer Position.|Présentez les avantages, inconvénients et votre position.|Present advantages, disadvantages and your position.|قدم المزايا والعيوب وموقفك."))
        planning=add(L("Sie begegnen auf einer Reise einer anderen Person. Erzählen Sie vom Reiseziel und beraten Sie sich zum Thema:|Vous rencontrez une personne en voyage. Parlez de votre destination et conseillez-vous sur le thème :|You meet someone while travelling. Discuss your destination and advise each other on:|تلتقي شخصا أثناء السفر. تحدثا عن الوجهة وتبادلا النصائح حول:"),L(DISCUSS[i]))
        image=add(L("Beschreiben und interpretieren Sie das Bild. Äußern Sie Vermutungen und begründen Sie Ihre Meinung.|Décrivez et interprétez l’image. Formulez des hypothèses et justifiez votre avis.|Describe and interpret the picture. Make assumptions and justify your view.|صف الصورة وفسرها وقدم تخميناتك وعلل رأيك."),L(DISCUSS[i]))
        # Original illustration is available for the image-description task.
        pic=mk('Aufgabe 2 · Bildbesprechung',image,'audio')
        pic['texts']=[dict(title='Bild',body='')]
        pic['image']='/exam-center/b2/oesd-scenes/m'+str(m).zfill(2)+'.svg'
        return [mk('Aufgabe 1',prompt,'text'),mk('Aufgabe 2',argument,'text')],[mk('Aufgabe 1 · Informationsgespräch',planning,'audio'),pic,mk('Aufgabe 3 · Diskussion',discussion,'audio')]
    experience=add(L(DISCUSS[(i+2)%10]),L("Berichten Sie von einer eigenen Erfahrung und beantworten Sie Rückfragen.|Racontez une expérience et répondez aux questions.|Describe an experience and answer follow-up questions.|صف تجربة وأجب عن الأسئلة."))
    planning=add(L(TELC[i]),L("Planen Sie gemeinsam das weitere Vorgehen. Vereinbaren Sie Aufgaben und einen Termin.|Planifiez ensemble la suite, les tâches et un rendez-vous.|Plan the next steps together, assigning tasks and a date.|خططوا للخطوات والمهام والموعد معا."))
    alternative=add(L(DISCUSS[i]),L("Bitten Sie eine zuständige Stelle um Informationen zu diesem Thema. Formulieren Sie vier konkrete Fragen.|Demandez des informations au service compétent sur ce thème. Formulez quatre questions précises.|Request information on this topic from the relevant office. Formulate four specific questions.|اطلب معلومات عن الموضوع من الجهة المختصة وصغ أربعة أسئلة محددة."))
    choice={l:prompt[l]+'\n\n'+L("Oder Aufgabe B\nWählen Sie eine Aufgabe. Schreiben Sie mindestens 150 Wörter und bearbeiten Sie drei Leitpunkte oder zwei Leitpunkte und einen eigenen Aspekt.|Ou tâche B\nChoisissez une tâche. Écrivez au moins 150 mots et traitez trois points ou deux points et un aspect personnel.|Or task B\nChoose one task. Write at least 150 words and cover three points or two points and one of your own.|أو المهمة ب\nاختر مهمة. اكتب 150 كلمة على الأقل وتناول ثلاث نقاط أو نقطتين وجانبا من اختيارك.")[l]+'\n'+alternative[l] for l in prompt}
    return [mk('Schriftlicher Ausdruck · Aufgabe A oder B',choice,'text')],[mk('Teil 1 · Erfahrungen',experience,'audio'),mk('Teil 2 · Diskussion',discussion,'audio'),mk('Teil 3 · Planung',planning,'audio')]
