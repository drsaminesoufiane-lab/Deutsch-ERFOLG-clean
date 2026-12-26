"""Contrasting statements for listening comprehension. Each contradicts a source finding."""
def L(s):return dict(zip(('de','fr','en','ar'),s.split('|')))
DATA=[
"""Die Lernzone öffnet auch sonntags um sieben Uhr.|La zone ouvre aussi le dimanche à sept heures.|The zone also opens at seven on Sundays.|تفتح المنطقة أيضا الأحد في السابعة.
Gruppenräume können ohne Anmeldung genutzt werden.|Les salles de groupe sont libres sans inscription.|Group rooms need no booking.|لا تحتاج غرف المجموعات تسجيلا.
Einzelplätze müssen vorher gebucht werden.|Les places individuelles doivent être réservées.|Individual desks must be booked.|يجب حجز الأماكن الفردية.
Das Institut allein finanzierte den Umbau.|L’institut a financé seul les travaux.|The institute alone funded the alterations.|مول المعهد التعديلات وحده.
Die Stadt liefert nur die Geräte.|La ville fournit seulement les appareils.|The town supplies only equipment.|توفر المدينة الأجهزة فقط.
Die Auslastung wird schon im Sommer geprüft.|La fréquentation sera vérifiée dès l’été.|Usage will be reviewed in summer.|يراجع الاستخدام في الصيف.""",
"""Der Markt findet künftig jeden Donnerstag statt.|Le marché aura lieu le jeudi.|The market will be on Thursdays.|سيقام السوق الخميس.
Die Gebühr ist für alle Standgrößen gleich.|Le tarif est identique quelle que soit la surface.|The fee is the same for all stall sizes.|الرسوم متساوية لكل المساحات.
Der Wasseranschluss ist kostenlos.|Le raccordement est gratuit.|Water connection is free.|توصيل الماء مجاني.
Die Händler bezahlen die Reinigung der Wege.|Les commerçants paient le nettoyage.|Sellers pay for cleaning paths.|يدفع البائعون تنظيف الممرات.
Die Gemeinde entsorgt alle Verpackungen.|La commune enlève tous les emballages.|The town disposes of all packaging.|تزيل البلدية كل العبوات.
Bewerbungen sind bis zum 30. Mai möglich.|On peut candidater jusqu’au 30 mai.|Applications close on 30 May.|ينتهي التقديم في 30 مايو.""",
"""Die Stelle ist zunächst nur am Wochenende besetzt.|Le poste est occupé le week-end seulement.|The desk is staffed only at weekends.|يعمل المكتب في العطلة فقط.
Arabische Anfragen gehen an das allgemeine Team.|Les demandes en arabe vont à l’équipe générale.|Arabic enquiries go to the general team.|ترسل الطلبات العربية للفريق العام.
Dringende Fälle werden erst nach drei Tagen beantwortet.|Les urgences reçoivent une réponse après trois jours.|Urgent cases get a reply after three days.|يرد على الحالات العاجلة بعد ثلاثة أيام.
Schulungsdaten werden unverändert verwendet.|Les données de formation restent inchangées.|Training data are used unchanged.|تستخدم بيانات التدريب دون تعديل.
Aufzeichnungen bleiben mindestens ein Jahr gespeichert.|Les enregistrements restent un an au moins.|Recordings are stored for at least a year.|تحفظ التسجيلات سنة على الأقل.
Die Einweisung startet am ersten Montag im Juni.|La formation commence le premier lundi de juin.|Orientation starts on the first Monday in June.|تبدأ التهيئة أول اثنين من يونيو.""",
"""Die Gartensaison beginnt am 1. Mai.|La saison commence le 1er mai.|The season starts on 1 May.|يبدأ الموسم في الأول من مايو.
Ein Beet darf höchstens ein Jahr belegt werden.|Une parcelle est attribuée un an au maximum.|A plot may be held for at most one year.|تخصص القطعة لسنة واحدة كحد أقصى.
Der Wasserverbrauch wird einzeln abgerechnet.|La consommation d’eau est facturée individuellement.|Water use is billed individually.|تحسب تكلفة الماء فرديا.
Die Kaution für Werkzeuge wird nicht zurückgezahlt.|La caution des outils n’est pas rendue.|Tool deposits are not refunded.|لا يرد تأمين الأدوات.
Der Pflegetag findet nur einmal jährlich statt.|La journée d’entretien est annuelle.|The maintenance day occurs once a year.|يوم الصيانة سنوي فقط.
Anträge sind ausschließlich online möglich.|Les demandes se font uniquement en ligne.|Applications are online only.|تقدم الطلبات عبر الإنترنت فقط.""",
"""Die Werkstatt nimmt auch Großgeräte an.|L’atelier accepte aussi les gros appareils.|The workshop also accepts large appliances.|تقبل الورشة الأجهزة الكبيرة أيضا.
Die Diagnose ist bei erfolgloser Reparatur kostenlos.|Le diagnostic est gratuit si la réparation échoue.|Diagnosis is free if repair fails.|التشخيص مجاني إذا فشل الإصلاح.
Ersatzteile sind im Grundpreis enthalten.|Les pièces sont comprises dans le prix.|Parts are included in the basic price.|القطع مشمولة بالسعر الأساسي.
Kinder unter zwölf dürfen allein kommen.|Les moins de douze ans peuvent venir seuls.|Children under twelve may come alone.|يمكن لمن دون الثانية عشرة الحضور وحدهم.
Geräte müssen innerhalb einer Woche abgeholt werden.|Il faut retirer l’appareil sous une semaine.|Devices must be collected within a week.|يجب استلام الأجهزة خلال أسبوع.
Termine können noch am selben Morgen abgesagt werden.|On peut annuler le matin même.|Appointments can be cancelled that morning.|يمكن إلغاء الموعد صباح اليوم نفسه.""",
"""Fahrräder sind nur während der Hauptverkehrszeit erlaubt.|Les vélos sont admis uniquement aux heures de pointe.|Bikes are allowed only at peak times.|تسمح الدراجات في وقت الذروة فقط.
Gruppen brauchen erst ab zwanzig Personen eine Anmeldung.|Seuls les groupes de vingt doivent s’inscrire.|Only groups of twenty need to register.|تسجل المجموعات من عشرين شخصا فقط.
Bei Aufzugsausfall gibt es keine Hilfe vom Personal.|Le personnel n’aide pas en cas de panne.|Staff cannot help when the lift fails.|لا يساعد الموظفون عند تعطل المصعد.
Im Ruheabteil sind Telefonate erlaubt.|Les appels sont permis en voiture calme.|Calls are permitted in the quiet carriage.|يسمح بالمكالمات في العربة الهادئة.
Tickets gelten im Ersatzbus nicht.|Les billets ne sont pas valables dans le bus.|Tickets are invalid on replacement buses.|لا تسري التذاكر في الحافلة البديلة.
Erstattungsanträge müssen binnen drei Tagen eingehen.|Le délai de remboursement est de trois jours.|Refund claims must arrive within three days.|مهلة طلب التعويض ثلاثة أيام.""",
"""Die Antragsfrist endet am 15. Juni.|La date limite est le 15 juin.|Applications close on 15 June.|المهلة 15 يونيو.
Ein Eigenanteil ist zwingend vorgeschrieben.|Une contribution personnelle est obligatoire.|A contribution is mandatory.|المساهمة الذاتية إلزامية.
Die Jury tagt öffentlich.|Le jury siège en public.|The panel meets in public.|تجتمع اللجنة علنا.
Bewirtungskosten werden erstattet.|Les frais d’accueil sont remboursés.|Hospitality costs are reimbursed.|تعوض تكاليف الضيافة.
Der Abschlussbericht darf zehn Seiten umfassen.|Le rapport peut faire dix pages.|The final report may be ten pages.|يمكن أن يبلغ التقرير عشر صفحات.
Eine Verlängerung kann erst nach Projektende beantragt werden.|La prolongation se demande après la fin.|Extensions can be requested only after the project ends.|يطلب التمديد بعد نهاية المشروع فقط.""",
"""Ladezonen dürfen dreißig Minuten genutzt werden.|Les zones sont utilisables trente minutes.|Loading bays can be used for thirty minutes.|تستخدم مناطق التحميل ثلاثين دقيقة.
Eine kostenlose Buchung ist verpflichtend.|La réservation gratuite est obligatoire.|Free booking is mandatory.|الحجز المجاني إلزامي.
Fahrradkurierdienste dürfen Gehwege blockieren.|Les coursiers peuvent bloquer les trottoirs.|Cycle couriers may block pavements.|يمكن لسعاة الدراجات إغلاق الأرصفة.
Sondergenehmigungen gelten eine ganze Woche.|Les permis valent une semaine.|Special permits last a week.|تسري التصاريح الخاصة أسبوعا.
Lieferungen vor sieben Uhr sind erlaubt.|Les livraisons avant sept heures sont permises.|Deliveries before seven are allowed.|يسمح بالتسليم قبل السابعة.
Die Stadt veröffentlicht die Zahlen jährlich.|La ville publie les chiffres chaque année.|The town publishes figures yearly.|تنشر المدينة الأرقام سنويا.""",
"""Das Portal vergibt ohne Bestätigung verbindliche Termine.|Le portail fixe les rendez-vous sans confirmation.|The portal books binding appointments without confirmation.|يحجز الموقع مواعيد ملزمة دون تأكيد.
Telefonische Buchungen sind nicht mehr möglich.|La réservation téléphonique est supprimée.|Telephone booking is no longer possible.|لم يعد الحجز الهاتفي ممكنا.
Nachrichten enthalten immer Diagnosen.|Les messages contiennent toujours des diagnostics.|Messages always contain diagnoses.|تتضمن الرسائل التشخيص دائما.
Vollmachten werden erst nach dem Termin geprüft.|Les procurations sont vérifiées après le rendez-vous.|Authorisations are checked after appointments.|تفحص التفويضات بعد الموعد.
Die Praxis antwortet innerhalb einer Woche.|Le cabinet répond sous une semaine.|The practice replies within a week.|يرد العيادة خلال أسبوع.
Bei Ausfall gibt es keine Telefonnummer.|En cas de panne, aucun numéro n’est disponible.|There is no phone number during outages.|لا يوجد رقم هاتفي عند العطل.""",
"""Die Anmeldung endet fünf Tage vor Kursbeginn.|Les inscriptions finissent cinq jours avant.|Registration closes five days before the course.|ينتهي التسجيل قبل الدورة بخمسة أيام.
Für die Bescheinigung reichen drei Einheiten.|Trois séances suffisent pour l’attestation.|Three sessions suffice for a certificate.|تكفي ثلاث حصص للشهادة.
Aufzeichnungen ersetzen die praktische Prüfung.|Les enregistrements remplacent l’épreuve pratique.|Recordings replace the practical test.|تحل التسجيلات محل الاختبار العملي.
Teilzeitkräfte zahlen höhere Kursgebühren.|Les salariés à temps partiel paient davantage.|Part-time staff pay higher fees.|يدفع موظفو الدوام الجزئي رسوما أعلى.
Die Geräte werden nur am ersten Tag geprüft.|Les appareils sont vérifiés le premier jour seulement.|Equipment is checked only on day one.|تفحص الأجهزة في اليوم الأول فقط.
Kursänderungen werden telefonisch angekündigt.|Les changements sont annoncés par téléphone.|Changes are announced by phone.|تعلن التغييرات هاتفيا."""
]
FALSE=[[L(x) for x in block.splitlines()] for block in DATA]
assert len(FALSE)==10 and all(len(x)==6 for x in FALSE)
