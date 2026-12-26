"""False statements about the second and fourth news items in each paper."""
DATA=[
"""Fahrräder dürfen auch zur Hauptverkehrszeit mitfahren.|Les vélos sont aussi admis aux heures de pointe.|Bikes are allowed at peak times too.|تسمح الدراجات أثناء الذروة أيضا.
Die Anmeldung ist noch am Jugendtag möglich.|L’inscription est possible le jour même.|Registration is possible on youth day itself.|يمكن التسجيل في يوم الشباب نفسه.""",
"""Das Freibad öffnet auch sonntags früher.|La piscine ouvre plus tôt le dimanche aussi.|The pool also opens earlier on Sundays.|يفتح المسبح أبكر أيام الأحد أيضا.
Die Rucksäcke werden am Bahnhof abgegeben.|Les sacs sont déposés à la gare.|Backpacks are dropped off at the station.|تسلم الحقائب في المحطة.""",
"""Die Säcke kosten zwei Euro pro Stück.|Les sacs coûtent deux euros pièce.|The bags cost two euros each.|يكلف الكيس يورويين.
Die Theaterkasse ist am Feiertag geöffnet.|La billetterie ouvre le jour férié.|The box office opens on the holiday.|يفتح شباك المسرح في العطلة.""",
"""Das Eröffnungskonzert findet weiterhin am alten Ort statt.|Le concert reste au lieu initial.|The opening concert stays at the original venue.|يبقى الحفل في المكان الأصلي.
Die Öffnungszeiten werden dauerhaft verlängert.|Les horaires sont prolongés définitivement.|Opening hours are extended permanently.|تمدد ساعات الفتح بصورة دائمة.""",
"""Für den Ersatzbus braucht man eine neue Fahrkarte.|Il faut un nouveau billet pour le bus.|The replacement bus needs a new ticket.|تلزم تذكرة جديدة للحافلة البديلة.
Der Rathauszugang wird während der Arbeiten gesperrt.|L’entrée de la mairie sera fermée.|The town hall entrance will be closed.|سيغلق مدخل البلدية.""",
"""Kinder unter zwölf dürfen allein teilnehmen.|Les moins de douze ans peuvent venir seuls.|Under-twelves may attend alone.|يمكن لمن دون الثانية عشرة الحضور وحدهم.
Alle Brunnen der Altstadt bleiben geschlossen.|Toutes les fontaines restent fermées.|All old-town fountains remain closed.|تبقى كل النوافير مغلقة.""",
"""Für die Workshops ist keine Anmeldung nötig.|Aucune inscription n’est nécessaire.|Workshops need no registration.|لا يلزم تسجيل للورش.
Pro Buch darf man drei andere mitnehmen.|On peut prendre trois livres par livre donné.|Each donated book allows three others.|يسمح بثلاثة كتب مقابل كتاب واحد.""",
"""Lastenräder können nur telefonisch reserviert werden.|La réservation se fait uniquement par téléphone.|Cargo bikes can only be booked by phone.|تحجز دراجات الشحن هاتفيا فقط.
Die Noten müssen selbst mitgebracht werden.|Il faut apporter ses propres partitions.|Visitors must bring their own scores.|يجب إحضار النوتات ذاتيا.""",
"""Die Frühzüge bleiben dauerhaft im Fahrplan.|Les trains restent définitivement.|The early trains are permanent.|تبقى القطارات المبكرة دائما.
Am Empfang wird auch die Fachberatung ohne Termin angeboten.|Le conseil spécialisé ne demande aucun rendez-vous.|Specialist advice needs no booking.|لا تحتاج الاستشارة المتخصصة موعدا.""",
"""Der Markt fällt wegen Regens aus.|Le marché est annulé à cause de la pluie.|Rain has cancelled the market.|ألغي السوق بسبب المطر.
Der Verein trainiert am Dienstag auf dem Sportplatz.|Le club s’entraîne sur le terrain mardi.|The club trains on the pitch on Tuesday.|يتدرب النادي في الملعب الثلاثاء."""
]
def load():
 return [[dict(zip(('de','fr','en','ar'),line.split('|'))) for line in row.splitlines()] for row in DATA]
