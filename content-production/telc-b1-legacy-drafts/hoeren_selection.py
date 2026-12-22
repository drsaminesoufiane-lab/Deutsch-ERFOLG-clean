"""Aussagen und Gegenvarianten beziehen sich auf dieselbe Information."""
TRUE_INDICES = [
 [0,3,5,7,8], [0,3,5,7,9], [0,3,5,7,9], [1,3,5,7,9],
 [1,3,4,7,8], [1,2,4,6,9], [0,2,4,6,9], [1,4,4,6,8], [0,3,5,7,8], [0,3,4,7,8],
]
# A meaningful contradiction for each selected fact, in DE/FR/EN/AR.
FALSE = [
"""Die Anmeldung ist bis Freitag möglich.|On peut s’inscrire jusqu’à vendredi.|Registration is open until Friday.|يمكن التسجيل حتى الجمعة.
Der Zug fährt von Gleis 5 ab.|Le train part du quai 5.|The train leaves from platform 5.|ينطلق القطار من الرصيف 5.
Der Rückgabekasten steht rechts neben dem Haupteingang.|La boîte est à droite de l’entrée principale.|The return box is right of the main entrance.|صندوق الإرجاع على يمين المدخل الرئيسي.
Man soll den Impfpass mitbringen.|Il faut apporter son carnet de vaccination.|You should bring your vaccination record.|ينبغي إحضار دفتر التطعيم.
Der Workshop im Gemeinschaftsgarten kostet Geld.|L’atelier au jardin partagé est payant.|The community garden workshop costs money.|ورشة الحديقة المشتركة مدفوعة.""",
"""Der Flughafenzubringer hält heute am Terminal A.|La navette s’arrête aujourd’hui au terminal A.|The airport shuttle stops at Terminal A today.|تتوقف حافلة المطار اليوم في المبنى A.
Reisende mit Gepäck können den Aufzug am Gleis 1 benutzen.|Les voyageurs avec des bagages peuvent utiliser l’ascenseur du quai 1.|Passengers with luggage can use the lift at platform 1.|يمكن للمسافرين بالأمتعة استخدام المصعد عند الرصيف 1.
Die Besucher müssen keine Behälter mitbringen.|Les visiteurs n’ont pas besoin de récipients.|Visitors do not need to bring containers.|لا يحتاج الزوار إلى إحضار أوعية.
Der barrierefreie Eingang liegt an der Nordseite.|L’entrée accessible est au nord.|The accessible entrance is on the north side.|يقع المدخل المهيأ في الجهة الشمالية.
Die Eltern sollen sich bei Herrn Wolf melden.|Les parents doivent s’adresser à M. Wolf.|Parents should report to Mr Wolf.|ينبغي للأهل مراجعة السيد فولف.""",
"""Der Garten ist über den Eingang an der Mühlenstraße erreichbar.|On accède au jardin par l’entrée de Mühlenstraße.|The garden is accessible via the Mühlenstraße entrance.|يمكن الوصول إلى الحديقة من مدخل شارع مولن.
Der Vortrag findet im Umweltbüro statt.|La conférence a lieu au bureau de l’environnement.|The talk takes place at the environmental office.|تُعقد المحاضرة في مكتب البيئة.
Für die Bäume muss man sich bis Donnerstag anmelden.|Il faut s’inscrire jeudi au plus tard pour les arbres.|Registration for the trees is due Thursday.|يجب التسجيل للأشجار بحلول الخميس.
Vom Rathaus zum Zoo fährt ein Ersatzbus.|Un bus de remplacement va de la mairie au zoo.|A replacement bus runs from the town hall to the zoo.|تسير حافلة بديلة من البلدية إلى حديقة الحيوان.
Der Fahrradcheck findet bei Regen auf dem Marktplatz statt.|En cas de pluie, le contrôle des vélos a lieu sur la place du marché.|In rainy weather, the bicycle check takes place in the market square.|عند المطر يجري فحص الدراجات في ساحة السوق.""",
"""Die Abfahrt ist um 8 Uhr 47.|Le départ est à 8 h 47.|Departure is at 8:47.|موعد الانطلاق 8:47.
Bücher kann man bis 13 Uhr 45 am Automaten abgeben.|On peut rendre les livres à l’automate jusqu’à 13 h 45.|Books can be returned at the machine until 1:45 p.m.|يمكن إرجاع الكتب في الجهاز حتى 13:45.
Der QR-Code befindet sich an der Kasse.|Le code QR se trouve à la caisse.|The QR code is at the ticket desk.|يوجد رمز QR عند شباك التذاكر.
Die Patienten sollen zwanzig Minuten früher kommen.|Les patients doivent venir vingt minutes plus tôt.|Patients should arrive twenty minutes early.|ينبغي للمرضى الحضور قبل الموعد بعشرين دقيقة.
Der Treffpunkt ist vor der Kasse.|Le rendez-vous est devant la caisse.|The meeting point is in front of the ticket desk.|اللقاء أمام شباك التذاكر.""",
"""Der Fotokurs beginnt am Donnerstag um 18 Uhr.|Le cours photo commence jeudi à 18 h.|The photography course starts Thursday at 6 p.m.|تبدأ دورة التصوير الخميس الساعة 18.
Der nächste Flughafenbus fährt um 11 Uhr 20.|La prochaine navette part à 11 h 20.|The next airport bus leaves at 11:20.|تنطلق حافلة المطار التالية الساعة 11:20.
Papier und Farben kosten zusätzlich.|Le papier et les couleurs sont facturés en plus.|Paper and colours cost extra.|يُدفع ثمن الورق والألوان إضافيًا.
Die Patienten brauchen keine Versicherungskarte mitzubringen.|Les patients n’ont pas besoin d’apporter leur carte d’assurance.|Patients do not need to bring their insurance card.|لا يحتاج المرضى إلى إحضار بطاقة التأمين.
Die Fahrradausleihe kostet am Samstag zehn Euro.|La location coûte dix euros samedi.|Bike rental costs ten euros on Saturday.|تكلف استعارة الدراجة عشرة يورو السبت.""",
"""Der Schwimmkurs beginnt am Freitag um 17 Uhr 30.|Le cours commence vendredi à 17 h 30.|The swimming course starts Friday at 5:30 p.m.|تبدأ دورة السباحة الجمعة الساعة 17:30.
Die Bibliothek ist am Donnerstagvormittag geöffnet.|La bibliothèque est ouverte jeudi matin.|The library is open on Thursday morning.|المكتبة مفتوحة صباح الخميس.
Der Termin im Bürgerbüro ist am Freitag.|Le rendez-vous est vendredi.|The appointment is on Friday.|الموعد يوم الجمعة.
Die Lesung beginnt heute um 20 Uhr.|La lecture commence aujourd’hui à 20 h.|The reading starts today at 8 p.m.|تبدأ الأمسية الأدبية اليوم الساعة 20.
Zwei Kilo Äpfel kosten heute vier Euro.|Deux kilos de pommes coûtent quatre euros aujourd’hui.|Two kilos of apples cost four euros today.|يكلف كيلوغرامان من التفاح أربعة يورو اليوم.""",
"""Der Unterricht findet donnerstags um 18 Uhr statt.|Le cours a lieu jeudi à 18 h.|Classes take place on Thursdays at 6 p.m.|تُعقد الدروس الخميس الساعة 18.
Die Straßenbahn 4 fährt am Samstag bis zum Zoo.|Le tram 4 va jusqu’au zoo samedi.|Tram 4 reaches the zoo on Saturday.|يصل الترام 4 إلى حديقة الحيوان السبت.
Das Konzert beginnt um 20 Uhr 30.|Le concert commence à 20 h 30.|The concert starts at 8:30 p.m.|تبدأ الحفلة الساعة 20:30.
Bücher kann man nur an der Ausleihtheke zurückgeben.|On ne peut rendre les livres qu’au comptoir.|Books can only be returned at the desk.|لا يمكن إرجاع الكتب إلا عند المكتب.
Das Fahrzeug steht vor dem Bahnhof.|Le véhicule est devant la gare.|The vehicle is in front of the station.|تقف الشاحنة أمام المحطة.""",
"""Das Hallenbad Süd bleibt am Donnerstag bis 16 Uhr geschlossen.|La piscine couverte sud reste fermée jeudi jusqu’à 16 h.|The South indoor pool stays closed until 4 p.m. on Thursday.|يبقى المسبح الداخلي الجنوبي مغلقًا الخميس حتى الساعة 16.
Fahrräder dürfen nur im ersten Wagen mitgenommen werden.|Les vélos sont autorisés seulement dans le premier wagon.|Bikes are allowed only in the first carriage.|يُسمح بالدراجات في العربة الأولى فقط.
Die Fotoausstellung ist am Montag geöffnet.|L’exposition photo est ouverte lundi.|The photo exhibition is open on Monday.|معرض الصور مفتوح الاثنين.
Neue Teilnehmer müssen sich vorher anmelden.|Les nouveaux participants doivent s’inscrire à l’avance.|New participants must register beforehand.|يجب على المشاركين الجدد التسجيل مسبقًا.
Der Fahrradverleih schließt am Samstag um 16 Uhr.|Le loueur de vélos ferme samedi à 16 h.|The bike rental closes at 4 p.m. on Saturday.|يغلق تأجير الدراجات السبت الساعة 16.""",
"""Die Anmeldung für den Fotokurs ist bis Samstag möglich.|On peut s’inscrire au cours photo jusqu’à samedi.|Registration for the photography course is open until Saturday.|يمكن التسجيل لدورة التصوير حتى السبت.
Der Zug hat etwa zehn Minuten Verspätung.|Le train a environ dix minutes de retard.|The train is about ten minutes late.|يتأخر القطار نحو عشر دقائق.
Papier und Farben kosten zusätzlich.|Le papier et les couleurs sont facturés en plus.|Paper and colours cost extra.|يُدفع ثمن الورق والألوان إضافيًا.
Die Termine werden am Freitag nachgeholt.|Les rendez-vous sont reportés à vendredi.|Appointments are rescheduled for Friday.|تُعوض المواعيد يوم الجمعة.
Das Repair-Café öffnet am Samstag um 10 Uhr.|Le café réparation ouvre samedi à 10 h.|The repair café opens Saturday at 10.|يفتح مقهى الإصلاح السبت الساعة 10.""",
"""Das Kindertheater spielt am Samstag um 15 Uhr.|Le théâtre joue samedi à 15 h.|The children’s theatre performs Saturday at 3 p.m.|يعرض مسرح الأطفال السبت الساعة 15.
Bücher kann man nur an der Kasse zurückgeben.|On ne peut rendre les livres qu’à la caisse.|Books can only be returned at the desk.|لا يمكن إرجاع الكتب إلا عند الشباك.
Der Schwimmkurs beginnt am Dienstag.|Le cours de natation commence mardi.|The swimming course starts Tuesday.|تبدأ دورة السباحة الثلاثاء.
Den Rucksack kann man nur bis 16 Uhr abholen.|On peut récupérer le sac seulement jusqu’à 16 h.|The backpack can only be collected until 4 p.m.|يمكن استلام الحقيبة حتى الساعة 16 فقط.
Das Sprachcafé kostet Eintritt.|L’entrée au café linguistique est payante.|The language café charges admission.|دخول مقهى اللغة مدفوع.""",
]

# Explicit overrides keep the distractor on the same detail as its statement.
OVERRIDES = {
 (4,2): 'Der Vortrag findet im kleinen Saal statt.|La conférence a lieu dans la petite salle.|The talk is in the small hall.|تُعقد المحاضرة في القاعة الصغيرة.',
 (5,1): 'Der Zug nach Mainz fährt heute pünktlich.|Le train pour Mayence part à l’heure aujourd’hui.|The train to Mainz runs on time today.|ينطلق قطار ماينتس في موعده اليوم.',
 (6,0): 'Die Anmeldung ist bis zum 7. September möglich.|On peut s’inscrire jusqu’au 7 septembre.|Registration is open until 7 September.|يمكن التسجيل حتى 7 سبتمبر.',
 (6,2): 'Das Konzert findet auf der großen Wiese statt.|Le concert a lieu sur la grande pelouse.|The concert takes place on the large lawn.|تُقام الحفلة على العشب الكبير.',
 (6,3): 'Die Bibliothek ist am Freitag bis 18 Uhr geöffnet.|La bibliothèque ferme vendredi à 18 h.|The library closes at 6 p.m. on Friday.|تغلق المكتبة الجمعة الساعة 18.',
 (7,1): 'Der Zug nach Freiburg fährt von Gleis 5 ab.|Le train pour Fribourg part du quai 5.|The train to Freiburg leaves from platform 5.|ينطلق قطار فرايبورغ من الرصيف 5.',
 (7,2): 'Die Fotoausstellung ist am Montag geöffnet.|L’exposition photo est ouverte lundi.|The photo exhibition is open on Monday.|معرض الصور مفتوح الاثنين.',
}
TRUE_INDICES[7][1] = 2
TRUE_INDICES[7][2] = 4
for (n,i), row in OVERRIDES.items():
    lines = FALSE[n].splitlines()
    lines[i] = row
    FALSE[n] = '\n'.join(lines)
