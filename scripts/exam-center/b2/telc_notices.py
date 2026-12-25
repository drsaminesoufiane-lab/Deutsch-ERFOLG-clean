"""Independent notices and unmatched requests for selective reading."""
DATA=[
"""Die Versicherung wird beim Vermieter abgeschlossen.|L’assurance se conclut chez le loueur.|Insurance is arranged with the rental office.|يبرم التأمين لدى المؤجر.
Mikrofone können im Vereinsheim getestet werden.|Les micros se testent au local associatif.|Microphones can be tested at the club house.|يمكن اختبار الميكروفونات في مقر الجمعية.
Ich suche eine Bühne für eine Tanzprobe.|Je cherche une scène pour une répétition de danse.|I need a stage for a dance rehearsal.|أبحث عن مسرح لتدريب الرقص.
Ich möchte gebrauchte Kameras kaufen.|Je souhaite acheter des caméras d’occasion.|I want to buy used cameras.|أريد شراء كاميرات مستعملة.""",
"""Die Anreise für Schulklassen wird separat organisiert.|Le trajet des classes est organisé séparément.|School transport is arranged separately.|ينظم نقل الصفوف بشكل منفصل.
Ein Aussteller bietet kostenlose Bewerbungsfotos an.|Un exposant propose des photos gratuites.|An exhibitor offers free application photos.|يقدم عارض صور طلبات مجانية.
Ich suche einen Ausbildungsplatz im Ausland.|Je cherche un apprentissage à l’étranger.|I seek an apprenticeship abroad.|أبحث عن تدريب مهني بالخارج.
Ich möchte einen Stand für Lebensmittel mieten.|Je veux louer un stand alimentaire.|I want to rent a food stall.|أريد استئجار جناح للأغذية.""",
"""Die Genossenschaft bietet eine Abholung am Lager an.|La coopérative propose un retrait au dépôt.|Collection at the depot is offered.|توفر التعاونية الاستلام من المستودع.
Für Großaufträge gibt es eine persönliche Beratung.|Les commandes importantes bénéficient de conseils.|Large orders receive personal advice.|تتوفر استشارة للطلبات الكبيرة.
Ich möchte Obst direkt vom Hof kaufen.|Je veux acheter des fruits à la ferme.|I want to buy fruit at the farm.|أريد شراء الفاكهة من المزرعة.
Ich suche einen Kurs zur Glasherstellung.|Je cherche un cours sur le verre.|I seek a glassmaking course.|أبحث عن دورة لصناعة الزجاج.""",
"""Die Umkleide befindet sich neben der Bühne.|Le vestiaire est près de la scène.|The changing room is next to the stage.|غرفة تبديل الملابس بجانب المسرح.
Notenständer können kostenlos ausgeliehen werden.|Les pupitres sont prêtés gratuitement.|Music stands can be borrowed free.|يمكن استعارة حوامل النوتات مجانا.
Ich möchte einen Gesangslehrer finden.|Je cherche un professeur de chant.|I need a singing teacher.|أبحث عن معلم غناء.
Ich suche Karten für ein Konzert im Freien.|Je cherche des billets pour un concert en plein air.|I need tickets for an outdoor concert.|أبحث عن تذاكر لحفل في الهواء الطلق.""",
"""Die Schule informiert die Eltern per E-Mail.|L’école informe les parents par courriel.|The school informs parents by email.|تبلغ المدرسة الأهالي بالبريد.
Für Lehrkräfte gibt es ein Informationsblatt.|Une fiche est disponible pour les enseignants.|Teachers receive an information sheet.|تتوفر ورقة معلومات للمعلمين.
Ich brauche ein neues Fahrrad für Erwachsene.|Je cherche un vélo pour adulte.|I need an adult bicycle.|أحتاج دراجة للبالغين.
Ich suche einen Termin für eine Fahrprüfung.|Je cherche une date d’examen de conduite.|I need a driving test appointment.|أبحث عن موعد لاختبار القيادة.""",
"""Die Auskunft ist auch auf Englisch erhältlich.|Les renseignements existent en anglais.|Information is also available in English.|تتوفر المعلومات بالإنجليزية أيضا.
Am Eingang steht ein Hilfeterminal.|Une borne d’aide est à l’entrée.|A help terminal is at the entrance.|توجد محطة مساعدة عند المدخل.
Ich möchte einen Reisepass im Ausland beantragen.|Je veux demander un passeport à l’étranger.|I want to apply for a passport abroad.|أريد طلب جواز سفر في الخارج.
Ich suche eine Beratung zur Steuererklärung.|Je cherche des conseils fiscaux.|I need tax return advice.|أبحث عن استشارة ضريبية.""",
"""Für neue Kräfte gibt es eine Einführung.|Une initiation est prévue pour les nouveaux.|New workers receive an induction.|يتلقى العاملون الجدد تدريبا تمهيديا.
Trinkwasser steht im Hof bereit.|De l’eau potable est disponible dans la cour.|Drinking water is available in the yard.|يتوفر ماء الشرب في الساحة.
Ich suche eine Stelle in einer Bäckerei.|Je cherche un emploi en boulangerie.|I need a bakery job.|أبحث عن عمل في مخبز.
Ich möchte einen Obstbaum kaufen.|Je veux acheter un arbre fruitier.|I want to buy a fruit tree.|أريد شراء شجرة فاكهة.""",
"""Für Anfänger gibt es ein Einstufungsgespräch.|Les débutants ont un entretien de niveau.|Beginners have a placement interview.|للمبتدئين مقابلة لتحديد المستوى.
Fragen zum Unterricht gehen an die Kursleitung.|Les questions vont au responsable du cours.|Class questions go to the course leader.|ترسل أسئلة الدرس لمسؤول الدورة.
Ich suche eine Übersetzung für einen Vertrag.|Je cherche la traduction d’un contrat.|I need a contract translated.|أحتاج ترجمة عقد.
Ich möchte einen Kurs in Spanien besuchen.|Je veux suivre un cours en Espagne.|I want to attend a course in Spain.|أريد دورة في إسبانيا.""",
"""Neue Mitglieder erhalten einen Ausweis.|Les nouveaux reçoivent une carte.|New members receive a card.|يحصل الأعضاء الجدد على بطاقة.
Die Filmliste hängt im Foyer aus.|La liste est affichée dans le hall.|The film list is posted in the foyer.|تعرض قائمة الأفلام في الردهة.
Ich suche eine Stelle als Kameramann.|Je cherche un emploi de caméraman.|I seek work as a camera operator.|أبحث عن عمل مصورا.
Ich möchte einen Fernseher reparieren lassen.|Je veux faire réparer un téléviseur.|I want a television repaired.|أريد إصلاح تلفاز.""",
"""Die Reiserichtlinie liegt im Intranet.|La règle est sur l’intranet.|The policy is on the intranet.|تتوفر السياسة على الشبكة الداخلية.
Das Sekretariat hilft bei der Buchung.|Le secrétariat aide à réserver.|The secretary helps with booking.|تساعد السكرتارية في الحجز.
Ich suche eine Wohnung für einen Umzug.|Je cherche un logement pour déménager.|I seek a flat for moving house.|أبحث عن مسكن للانتقال.
Ich möchte eine private Reise versichern.|Je veux assurer un voyage privé.|I want to insure a private trip.|أريد تأمين رحلة خاصة."""
]
def load():
 return [[dict(zip(('de','fr','en','ar'),line.split('|'))) for line in row.splitlines()] for row in DATA]
