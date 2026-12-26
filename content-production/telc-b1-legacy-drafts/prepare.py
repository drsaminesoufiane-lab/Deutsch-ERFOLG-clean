#!/usr/bin/env python3
"""Compile reviewed telc B1 Lesen Teil 3 adaptations. Offline, no publication."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
LANGS = ("de", "fr", "en", "ar")

# The ads retain the educational facts of the supplied exercises.
# Contact details and addresses have been removed from these local drafts.
SETS = {
"Karla": {
"ads": """Sophia’s Thai-Gourmet|Partyservice ab zehn Menüs. Wir liefern Catering und Fingerfood und kochen auf Wunsch bei Ihnen zu Hause thailändische Gerichte.|Service traiteur à partir de dix menus. Nous livrons des plats et des amuse-bouches et préparons sur demande des spécialités thaïlandaises chez vous.|Catering for ten or more menus. We deliver food and finger food and can cook Thai dishes at your home.|خدمة ضيافة ابتداءً من عشرة قوائم. نوصل الطعام والمقبلات ونطبخ عندكم أطباقًا تايلاندية عند الطلب.
Viehmann Floristik|Blumen, Pflanzen und Rosen in vielen Farben. Wir gestalten Blumensträuße und bieten einen Lieferservice an.|Fleurs, plantes et roses de nombreuses couleurs. Nous composons des bouquets et proposons la livraison.|Flowers, plants and roses in many colours. We make bouquets and offer delivery.|زهور ونباتات وورود بألوان كثيرة. ننسق باقات الزهور ونوفر خدمة التوصيل.
Blumenzauber|Samstagswerkstatt von 10 bis 18 Uhr an der Volkshochschule. Sie lernen, eigenen Blumenschmuck und kreative Geschenke aus Naturmaterialien herzustellen.|Atelier du samedi de 10 h à 18 h à l’université populaire. Vous apprenez à créer des décorations florales et des cadeaux avec des matériaux naturels.|Saturday workshop, 10 a.m. to 6 p.m., at the adult education centre. Learn to make floral decorations and creative gifts from natural materials.|ورشة السبت من العاشرة صباحًا إلى السادسة مساءً في مركز تعليم الكبار. تتعلمون صنع زينة الزهور وهدايا من مواد طبيعية.
Möbelzentrum Oberweser|Wir ziehen um. Im Angebot sind Möbel, Geschirr, Lampen, Keramik, Teppiche sowie Tisch- und Bettwäsche.|Nous déménageons. En promotion, meubles, vaisselle, lampes, céramiques, tapis et linge de table et de lit.|We are moving. Offers include furniture, dishes, lamps, ceramics, rugs and table and bed linen.|نحن ننتقل إلى مقر جديد. عروض على الأثاث والأواني والمصابيح والخزف والسجاد وأغطية الطاولات والأسرة.
Exotische Pfannengerichte|Freitagsseminar an der Volkshochschule. Gemeinsam kochen wir preiswerte Gerichte wie Thai-Gemüsepfanne und Weizen-Curry. Danach essen wir zusammen.|Séminaire du vendredi à l’université populaire. Nous préparons ensemble des plats économiques comme une poêlée de légumes thaïe et un curry de blé. Ensuite, nous mangeons ensemble.|Friday seminar at the adult education centre. We cook inexpensive dishes together, such as Thai vegetable stir-fry and wheat curry, then eat together.|ندوة يوم الجمعة في مركز تعليم الكبار. نطبخ معًا أطباقًا اقتصادية مثل خضار تايلاندية مقلية وكاري القمح، ثم نتناول الطعام معًا.
KUNO’s Mobile Freizeit|Wir zeigen Wohnwagen und Reisemobile vom kleinen Modell bis zur Luxusausführung. Fachleute beraten Sie zu Fahrzeugen und Zubehör.|Nous présentons des caravanes et camping-cars du petit modèle au modèle de luxe. Des spécialistes vous conseillent sur les véhicules et accessoires.|We show caravans and motorhomes from small to luxury models. Experts advise on vehicles and accessories.|نعرض قوافل التخييم والمنازل المتنقلة من الصغيرة إلى الفاخرة. يقدم المختصون المشورة بشأن المركبات وملحقاتها.
NAKORN Thai Restaurant|Original thailändische Küche in Kassel. Gerichte können individuell zusammengestellt werden. Sonntags gibt es von 11 bis 15 Uhr Thai-Brunch.|Cuisine thaïlandaise authentique à Kassel. Les plats peuvent être composés selon vos envies. Brunch thaï le dimanche de 11 h à 15 h.|Authentic Thai food in Kassel. Dishes can be customised. Thai brunch on Sundays from 11 a.m. to 3 p.m.|مأكولات تايلاندية أصيلة في كاسل. يمكن اختيار مكونات الأطباق. برانش تايلاندي الأحد من 11 إلى 15.
PLANA Badeland|Wir beraten Sie bei der Gestaltung Ihres Badezimmers und helfen bei der Auswahl der Ausstattung.|Nous vous conseillons pour aménager votre salle de bains et choisir ses équipements.|We advise you on bathroom design and help you choose fittings.|نقدم المشورة لتصميم حمامكم واختيار تجهيزاته.
Lernstudio Barbarossa|Nachhilfe und Hausaufgabenbetreuung von der Grundschule bis zum Abitur, auch in Mathematik. Kostenloser Probeunterricht.|Cours particuliers et aide aux devoirs du primaire au baccalauréat, notamment en mathématiques. Cours d’essai gratuit.|Tutoring and homework support from primary school to school-leaving exams, including maths. Free trial lesson.|دروس دعم ومساعدة في الواجبات من الابتدائي حتى الثانوية، بما فيها الرياضيات. درس تجريبي مجاني.
BUGA|Die Bundesgartenschau bietet einen Landschaftspark mit Millionen Blumen und ein Orchideen-Haus. Täglich von 9 bis 20 Uhr geöffnet.|L’exposition horticole propose un parc avec des millions de fleurs et une serre aux orchidées. Ouvert chaque jour de 9 h à 20 h.|The federal garden show offers a park with millions of flowers and an orchid house. Open daily from 9 a.m. to 8 p.m.|يضم معرض الحدائق متنزهًا بملايين الزهور وبيتًا للسحلبيات. مفتوح يوميًا من التاسعة إلى العشرين.
Hartmann & Schröder|Transporter und Umzugshilfe. Auf Wunsch kommen zwei Helfer mit einem Lkw; weitere Helfer sind buchbar.|Location de véhicules et aide au déménagement. Sur demande, deux personnes viennent avec un camion et d’autres peuvent être réservées.|Van rental and moving help. Two helpers with a truck are available on request; extra helpers can be booked.|تأجير شاحنات ومساعدة في الانتقال. يمكن طلب عاملين مع شاحنة وحجز عمال إضافيين.
Kindervortrag|Das Mathematikum bietet einmal im Monat samstags Vorträge für Kinder von acht bis zwölf Jahren über Zahlen, Licht und optische Täuschungen.|Le Mathematikum propose un samedi par mois des exposés pour les enfants de 8 à 12 ans sur les nombres, la lumière et les illusions d’optique.|The Mathematikum offers Saturday talks once a month for children aged eight to twelve on numbers, light and optical illusions.|يقدم متحف الرياضيات محاضرات يوم سبت كل شهر للأطفال من ثمانية إلى اثني عشر عامًا عن الأعداد والضوء والخدع البصرية.""",
"situations": """Sie mögen thailändisches Essen und möchten lernen, einige Speisen selbst zu kochen.|Vous aimez la cuisine thaïlandaise et souhaitez apprendre à préparer quelques plats.|You like Thai food and want to learn to cook some dishes.|تحب الأكل التايلاندي وتريد تعلم إعداد بعض الأطباق.
Sie müssen umziehen und brauchen jemanden, der Ihnen hilft.|Vous devez déménager et avez besoin d’aide.|You are moving and need someone to help.|يجب أن تنتقل إلى منزل آخر وتحتاج إلى من يساعدك.
Ihr Kind hat in Mathematik schlechte Noten bekommen und braucht Nachhilfe.|Votre enfant a de mauvaises notes en maths et a besoin de soutien.|Your child has poor maths grades and needs tutoring.|حصل طفلك على درجات ضعيفة في الرياضيات ويحتاج إلى دروس دعم.
Ihre Freundin hat Geburtstag. Sie möchten ihr einen Blumenstrauß schicken lassen.|C’est l’anniversaire de votre amie. Vous voulez lui faire envoyer un bouquet.|It is your friend’s birthday. You want to send her a bouquet.|عيد ميلاد صديقتك وتريد إرسال باقة زهور إليها.
Am Samstag wollen Sie mit Ihrer Tante eine Blumenausstellung besuchen.|Samedi, vous voulez visiter une exposition florale avec votre tante.|On Saturday you want to visit a flower exhibition with your aunt.|تريد زيارة معرض زهور مع عمتك يوم السبت.
Ihr Kollege heiratet. Sie möchten ihm etwas für die Küche schenken.|Votre collègue se marie. Vous voulez lui offrir quelque chose pour la cuisine.|Your colleague is getting married. You want to give him something for the kitchen.|سيتزوج زميلك وتريد إهداءه شيئًا للمطبخ.
Sie wollen für eine Hochzeit einen Luxuswagen mieten.|Vous voulez louer une voiture de luxe pour un mariage.|You want to rent a luxury car for a wedding.|تريد استئجار سيارة فاخرة لحفل زفاف.
Am nächsten Montag möchten Sie mit Ihren Freunden thailändisch essen gehen.|Lundi prochain, vous voulez aller manger thaï avec vos amis.|Next Monday you want to go out for Thai food with friends.|تريد الذهاب لتناول طعام تايلاندي مع أصدقائك الاثنين المقبل.
Für Ihre Geburtstagsfeier suchen Sie jemanden, der bei Ihnen zu Hause kocht.|Pour votre anniversaire, vous cherchez quelqu’un qui cuisine chez vous.|For your birthday party you need someone to cook at your home.|تبحث عن شخص يطبخ في منزلك لحفلة عيد ميلادك.
Sie wollen sich über Wohnwagen informieren.|Vous voulez vous renseigner sur les caravanes.|You want information about caravans.|تريد معلومات عن قوافل التخييم.""",
"answers": "EKIBJDXGAF",
"reasons": """Das Freitagsseminar bietet gemeinsames Kochen mit thailändischen Gerichten.|Le séminaire du vendredi propose de cuisiner ensemble des plats thaïlandais.|The Friday seminar involves cooking Thai dishes together.|تتيح ندوة الجمعة طبخ أطباق تايلاندية مع المجموعة.
Hier kann man neben dem Transporter auch Helfer buchen.|On peut réserver des déménageurs en plus du véhicule.|Helpers can be booked along with the van.|يمكن حجز عمال للمساعدة مع المركبة.
Das Lernstudio bietet Nachhilfe auch in Mathematik.|Le centre propose du soutien, notamment en maths.|The learning centre offers maths tutoring.|يقدم مركز التعلم دعمًا في الرياضيات أيضًا.
Viehmann liefert Blumensträuße.|Viehmann livre des bouquets.|Viehmann delivers bouquets.|يوصل فيهمان باقات الزهور.
Die BUGA hat eine Blumenschau und ein Orchideen-Haus und ist täglich geöffnet.|La BUGA propose des fleurs et une serre aux orchidées, ouverte chaque jour.|BUGA has flowers and an orchid house and opens daily.|يضم المعرض زهورًا وبيت السحلبيات ويفتح يوميًا.
Das Möbelzentrum bietet Geschirr für die Küche an.|Le magasin propose de la vaisselle pour la cuisine.|The furniture centre sells kitchen dishes.|يبيع مركز الأثاث أواني للمطبخ.
Angeboten werden Reisemobile, aber keine Luxusautos zur Miete für Hochzeiten.|L’annonce concerne les camping-cars, sans location de voiture de mariage.|The ads offer motorhomes, with no wedding car rental.|الإعلانات تعرض منازل متنقلة ولا تذكر تأجير سيارات فاخرة للزفاف.
Das Restaurant bietet Thai-Gerichte; nur der Brunch ist ausdrücklich für Sonntag genannt.|Le restaurant propose des plats thaïlandais ; seul le brunch est explicitement annoncé le dimanche.|The restaurant offers Thai dishes; only the brunch is specifically listed for Sunday.|يقدم المطعم أطباقًا تايلاندية، والإعلان يحدد الأحد للبرانش فقط.
Sophia’s kocht auf Wunsch bei Ihnen zu Hause.|Sophia’s peut cuisiner chez vous sur demande.|Sophia’s can cook at your home on request.|يمكن لسوفيا الطبخ في منزلك عند الطلب.
KUNO’s zeigt Wohnwagen und berät zu Zubehör.|KUNO’s présente des caravanes et conseille sur les accessoires.|KUNO’s displays caravans and advises on accessories.|يعرض كونو قوافل التخييم ويقدم المشورة عن ملحقاتها.""",
},
"Viktor": {
"ads": """Schreib- und Literaturwerkstatt|An der Volkshochschule üben Sie selbstständiges Schreiben und diskutieren aktuelle Texte. Der Kurs findet freitags alle zwei Wochen statt.|À l’université populaire, vous pratiquez l’écriture et discutez de textes actuels. Le cours a lieu un vendredi sur deux.|At the adult education centre, practise writing and discuss current texts. The course meets every other Friday.|في مركز تعليم الكبار تتدربون على الكتابة وتناقشون نصوصًا حديثة. الدورة كل يوم جمعة ثانية.
Antik- und Sammlermarkt|Am Sonntag von 10 bis 18 Uhr gibt es alte Möbel, Kunst und Sammlerstücke, von preisgünstig bis wertvoll.|Dimanche de 10 h à 18 h, meubles anciens, art et objets de collection à tous les prix.|On Sunday from 10 a.m. to 6 p.m., find antique furniture, art and collectibles at a range of prices.|الأحد من العاشرة إلى السادسة، أثاث قديم وفنون ومقتنيات بأسعار متفاوتة.
Walter GmbH|Probleme mit Wasserleitungen, Wasserschäden oder dem Anschluss der Waschmaschine? Unsere Fachleute helfen.|Des problèmes de conduites d’eau, de dégât des eaux ou de raccordement de machine à laver ? Nos spécialistes vous aident.|Problems with water pipes, water damage or washing-machine connections? Our specialists can help.|هل لديك مشاكل في أنابيب الماء أو أضرار مائية أو توصيل الغسالة؟ يساعدك مختصونا.
auspuff – main-magazin|Das Jugendmagazin sucht Schüler und Studenten für Redaktionspraktika. Sie lernen die Aufgaben rund um eine Zeitung kennen.|Le magazine pour jeunes recherche des élèves et étudiants pour des stages en rédaction. Ils découvrent les métiers d’un journal.|The youth magazine seeks school and university students for editorial internships. Learn how a newspaper works.|تبحث مجلة الشباب عن تلاميذ وطلاب لتدريب تحريري. تتعرفون على مهام إعداد الصحيفة.
Thermokomfort|Wir bieten Lieferung, Montage, Wartung und Reinigung von Heizungen sowie einen 24-Stunden-Service.|Nous proposons livraison, installation, entretien et nettoyage de chauffages ainsi qu’un service 24 h sur 24.|We deliver, install, maintain and clean heating systems and offer a 24-hour service.|نوفر توصيل أنظمة التدفئة وتركيبها وصيانتها وتنظيفها وخدمة على مدار الساعة.
Lagerverkauf|Donnerstags von 15 bis 18 Uhr verkaufen wir Schallplatten, CDs, Comics und Romane.|Le jeudi de 15 h à 18 h, nous vendons des disques, CD, bandes dessinées et romans.|On Thursdays from 3 to 6 p.m. we sell records, CDs, comics and novels.|نبيع الأسطوانات والأقراص والقصص المصورة والروايات الخميس من 15 إلى 18.
Wir machen Häuser trocken|Wir beseitigen feuchte Wände und Keller, behandeln Schimmel und dichten Mauern ab.|Nous asséchons murs et caves humides, traitons les moisissures et étanchéifions les murs.|We dry damp walls and basements, treat mould and seal walls.|نجفف الجدران والأقبية الرطبة ونعالج العفن ونعزل الجدران.
Schneidern für alle|Im Kurs lernen Sie schneiden, nähen und einsäumen, auch Kinderkleidung. Montags von 14 bis 16.15 Uhr.|Vous apprenez à couper, coudre et ourler, notamment des vêtements d’enfants. Le lundi de 14 h à 16 h 15.|Learn cutting, sewing and hemming, including children’s clothes. Mondays from 2 to 4.15 p.m.|تتعلمون القص والخياطة وثني الحواشي بما فيها ملابس الأطفال. الاثنين من 14 إلى 16:15.
Musikhaus Arthur Knopp|Wir verkaufen neue und gebrauchte Klaviere und Flügel. Mietkauf und Finanzierung sind möglich.|Nous vendons des pianos droits et à queue, neufs et d’occasion. Location avec option d’achat et financement possibles.|We sell new and used upright and grand pianos. Hire purchase and financing are available.|نبيع البيانو العادي وبيانو الحفلات الجديد والمستعمل. يتاح الشراء بالتقسيط والتمويل.
Telefonmarketing|Unser Telefonservice übernimmt Anrufe für Unternehmen und ihre Kunden.|Notre service téléphonique prend en charge les appels pour les entreprises et leurs clients.|Our telephone service handles calls for businesses and their customers.|تتولى خدمتنا الهاتفية المكالمات للشركات وعملائها.
Einführung in das Saz-Spiel|An der Volkshochschule lernen Anfänger und Fortgeschrittene das Saiteninstrument Saz nach Noten und praktisch. Sonntags ab 15.30 Uhr.|À l’université populaire, débutants et avancés apprennent le saz, avec solfège et pratique. Le dimanche dès 15 h 30.|At the adult education centre, beginners and advanced learners study the saz through notation and practice. Sundays from 3.30 p.m.|في مركز تعليم الكبار يتعلم المبتدئون والمتقدمون عزف الساز بالنوتة والتطبيق. الأحد ابتداءً من 15:30.
Miele Waschmaschinen|Ausstellung, Beratung und Verkauf von Waschmaschinen, montags bis freitags von 8 bis 18 Uhr.|Exposition, conseil et vente de machines à laver, du lundi au vendredi de 8 h à 18 h.|Washing-machine showroom, advice and sales, Monday to Friday from 8 a.m. to 6 p.m.|عرض ومشورة وبيع الغسالات من الاثنين إلى الجمعة من الثامنة إلى السادسة مساءً.""",
"situations": """Sie interessieren sich für eine neue Waschmaschine.|Vous vous intéressez à une nouvelle machine à laver.|You are interested in a new washing machine.|تهتم بشراء غسالة جديدة.
Ihr Freund sucht einen Praktikumsplatz bei einer Zeitung.|Votre ami cherche un stage dans un journal.|Your friend seeks an internship at a newspaper.|يبحث صديقك عن تدريب في صحيفة.
Sie wollen ein neues Musikinstrument spielen lernen.|Vous voulez apprendre à jouer d’un nouvel instrument.|You want to learn a new musical instrument.|تريد تعلم عزف آلة موسيقية جديدة.
In Ihrer Wohnung gibt es Probleme mit dem Wasser in Bad und Küche.|Vous avez des problèmes d’eau dans la salle de bains et la cuisine.|There are water problems in your bathroom and kitchen.|توجد مشاكل في المياه في الحمام والمطبخ.
Ihre Wohnung ist immer zu kalt und Sie wollen das ändern.|Votre appartement est toujours trop froid et vous voulez y remédier.|Your flat is always too cold and you want to fix it.|شقتك باردة دائمًا وتريد إصلاح المشكلة.
Sie suchen einen Klavierlehrer für Ihre Tochter.|Vous cherchez un professeur de piano pour votre fille.|You are looking for a piano teacher for your daughter.|تبحث عن مدرس بيانو لابنتك.
Sie möchten lernen, Kleider selbst zu machen.|Vous voulez apprendre à confectionner des vêtements.|You want to learn to make your own clothes.|تريد تعلم خياطة الملابس بنفسك.
In Ihrer Wohnung gibt es Probleme mit feuchten Wänden.|Vous avez des problèmes de murs humides dans votre logement.|Your flat has damp walls.|تعاني شقتك من جدران رطبة.
Sie möchten einen schönen alten Schrank kaufen.|Vous voulez acheter une belle armoire ancienne.|You want to buy a beautiful old wardrobe.|تريد شراء خزانة قديمة جميلة.
Sie wollen lernen, wie man kleine Geschichten auf Deutsch schreibt.|Vous voulez apprendre à écrire de petites histoires en allemand.|You want to learn to write short stories in German.|تريد تعلم كتابة قصص قصيرة بالألمانية.""",
"answers": "LDKCE XHGBA".replace(" ", ""),
"reasons": """Miele stellt Waschmaschinen aus und verkauft sie.|Miele expose et vend des machines à laver.|Miele displays and sells washing machines.|يعرض ميليه الغسالات ويبيعها.
Das Magazin sucht Redaktionspraktikanten.|Le magazine recherche des stagiaires en rédaction.|The magazine seeks editorial interns.|تبحث المجلة عن متدربين في التحرير.
Im Kurs lernt man das Saz-Spielen.|Le cours permet d’apprendre à jouer du saz.|The course teaches the saz.|تعلّم الدورة عزف الساز.
Walter hilft bei Problemen mit Wasserleitungen.|Walter intervient sur les conduites d’eau.|Walter helps with water-pipe problems.|يساعد والتر في مشاكل أنابيب الماء.
Thermokomfort installiert und wartet Heizungen.|Thermokomfort installe et entretient les chauffages.|Thermokomfort installs and maintains heating.|تركب تيرموكومفورت أنظمة التدفئة وتصونها.
Das Musikhaus verkauft Klaviere, bietet aber keinen Klavierunterricht an.|Le magasin vend des pianos sans proposer de cours.|The shop sells pianos but does not offer lessons.|يبيع المتجر البيانو ولا يعرض دروسًا.
Im Nähkurs lernt man, Kleidung selbst herzustellen.|Le cours de couture apprend à confectionner des vêtements.|The sewing course teaches clothes making.|تعلم دورة الخياطة صنع الملابس.
Der Dienst trocknet feuchte Wände und Keller.|Le service assèche les murs et caves humides.|The service dries damp walls and basements.|تجفف الخدمة الجدران والأقبية الرطبة.
Auf dem Antikmarkt werden alte Möbel verkauft.|Le marché d’antiquités vend des meubles anciens.|The antiques market sells old furniture.|يبيع سوق التحف الأثاث القديم.
Die Literaturwerkstatt übt selbstständiges Schreiben.|L’atelier littéraire fait pratiquer l’écriture personnelle.|The literature workshop practises writing original texts.|تدرب ورشة الأدب على الكتابة المستقلة.""",
},
"Mara": {
"ads": """ANLO Inter@ctiv Network|Die Werbeagentur sucht Mediengestalter und Webentwickler mit abgeschlossener Ausbildung und mindestens zwei Jahren Berufserfahrung.|L’agence de publicité recherche des concepteurs médias et développeurs web diplômés avec au moins deux ans d’expérience.|The advertising agency seeks trained media designers and web developers with at least two years’ experience.|تبحث وكالة الإعلان عن مصممي وسائط ومطوري ويب ذوي تأهيل مهني وخبرة سنتين على الأقل.
INFURN|Designermöbel in hoher Qualität, darunter einzelne besondere Stücke. Im Schlussverkauf gibt es Beratung von Montag bis Freitag.|Meubles de designer de qualité, dont des pièces particulières. Conseils du lundi au vendredi pendant les soldes.|High-quality designer furniture including special individual pieces. Advice Monday to Friday during the sale.|أثاث مصمم عالي الجودة ومنه قطع مميزة. تتوفر الاستشارة من الاثنين إلى الجمعة خلال التخفيضات.
Fit fürs Internet|Die Volkshochschule bietet Internet-Kurse für Computer-Neulinge. Sie lernen etwa, Waren zu bestellen oder Reisen online zu buchen.|L’université populaire propose des cours Internet pour débutants. On apprend notamment à commander des produits ou réserver des voyages en ligne.|The adult education centre offers internet courses for computer beginners, including ordering goods and booking trips online.|يقدم مركز تعليم الكبار دورات إنترنت للمبتدئين، مثل طلب السلع وحجز الرحلات عبر الإنترنت.
Ferien in Schleswig-Holstein|Ein renoviertes friesisches Wohnhaus im Norden Deutschlands mit Garten. Geeignet für zwei bis fünf Personen.|Une maison frisonne rénovée avec jardin dans le nord de l’Allemagne. Pour deux à cinq personnes.|A renovated Frisian house with a garden in northern Germany. Suitable for two to five people.|منزل فريزي مجدد مع حديقة في شمال ألمانيا، مناسب لشخصين إلى خمسة.
NOWA Netzwerk|Das Netzwerk informiert Frauen über Ausbildungsmodelle und arbeitet mit Betrieben aus Frankfurt und Umgebung zusammen.|Le réseau informe les femmes sur les formations et coopère avec des entreprises de Francfort et des environs.|The network informs women about vocational training and works with businesses in and around Frankfurt.|تقدم الشبكة للنساء معلومات عن التدريب المهني بالتعاون مع شركات فرانكفورت وضواحيها.
Suche Teilzeitjob|Eine 35-jährige Bürokraft oder Verkäuferin sucht vormittags zwischen 8 und 14 Uhr einen Teilzeitjob in Verwaltung, Buchhaltung oder Verkauf.|Une employée de bureau ou vendeuse de 35 ans cherche un temps partiel le matin entre 8 h et 14 h en administration, comptabilité ou vente.|A 35-year-old office worker or sales assistant seeks part-time work between 8 a.m. and 2 p.m. in administration, bookkeeping or sales.|تبحث موظفة مكتب أو بائعة عمرها 35 عامًا عن عمل جزئي بين الثامنة والرابعة عشرة في الإدارة أو المحاسبة أو البيع.
Nachmieter gesucht|Ab Oktober wird ein Nachmieter für eine kleine Zwei-Zimmer-Wohnung in Universitätsnähe gesucht. Die Miete beträgt 490 Euro plus Nebenkosten.|Un locataire est recherché dès octobre pour un petit deux-pièces près de l’université. Loyer de 490 euros hors charges.|A new tenant is sought from October for a small two-room flat near the university. Rent is 490 euros plus utilities.|يُطلب مستأجر من أكتوبر لشقة صغيرة بغرفتين قرب الجامعة. الإيجار 490 يورو إضافة إلى المصاريف.
WALTER Berufskleidung|Berufskleidung für Gastronomie, Arbeit und Medizin. Wir bieten unter anderem Hosen für Pflegeberufe an.|Vêtements professionnels pour la restauration, le travail et la santé, notamment des pantalons pour les soignants.|Workwear for hospitality, industry and medicine, including trousers for care professions.|ملابس مهنية للمطاعم والعمل والطب، ومنها سراويل للعاملين في الرعاية الصحية.
Webdesign Patricia Lohse|Wir erstellen Webseiten für Unternehmen und bieten Internetwerbung, Suchmaschineneinträge und Online-Shop-Gestaltung für internationale Bekanntheit.|Nous créons des sites d’entreprise et proposons publicité en ligne, référencement et boutiques en ligne pour une visibilité internationale.|We build business websites and offer online advertising, search-engine listings and online-shop design for international visibility.|نصمم مواقع للشركات ونقدم الإعلان الإلكتروني والإدراج في محركات البحث وتصميم المتاجر لتحقيق حضور دولي.
ASSO Möbel|Praktische Kleinmöbel zu niedrigen Preisen. In unseren Möbelmärkten finden Sie viele Angebote.|Petits meubles pratiques à bas prix. Nos magasins proposent de nombreuses offres.|Practical small furniture at low prices. Our furniture stores have many offers.|أثاث صغير عملي بأسعار منخفضة. تتوفر عروض كثيرة في متاجرنا.
Kleider machen Leute|Modeboutique mit aktuellen Trends und klassisch eleganter Kleidung.|Boutique de mode proposant les dernières tendances et des vêtements classiques élégants.|Fashion boutique with the latest trends and classic elegant clothing.|متجر أزياء يقدم أحدث الصيحات والملابس الكلاسيكية الأنيقة.
HOT@SPOT|Kopierservice und Internet bis Mitternacht. Wir bieten Scans, Ausdrucke, Flyer und Poster an.|Photocopies et Internet jusqu’à minuit. Nous proposons scans, impressions, dépliants et affiches.|Copying and internet service until midnight. We offer scans, printouts, flyers and posters.|خدمة نسخ وإنترنت حتى منتصف الليل. نوفر المسح والطباعة والمنشورات والملصقات.""",
"situations": """Der Computer Ihres Onkels ist kaputt. Er möchte ihn reparieren lassen.|L’ordinateur de votre oncle est en panne. Il souhaite le faire réparer.|Your uncle’s computer is broken. He wants it repaired.|تعطل حاسوب عمك ويريد إصلاحه.
Die Tochter eines Freundes hat die Schule abgeschlossen. Sie weiß noch nicht, welche Ausbildung sie machen soll.|La fille d’un ami a terminé l’école. Elle ne sait pas quelle formation choisir.|A friend’s daughter has finished school. She is unsure which vocational training to choose.|أنهت ابنة صديقك المدرسة ولا تعرف أي تدريب مهني تختار.
Eine Bekannte möchte lernen, wie man das Internet nutzt.|Une connaissance veut apprendre à utiliser Internet.|An acquaintance wants to learn how to use the internet.|تريد إحدى معارفك تعلم استخدام الإنترنت.
Ihre Firma möchte sich weltweit präsentieren.|Votre entreprise souhaite se présenter dans le monde entier.|Your company wants to present itself worldwide.|تريد شركتك التعريف بنفسها عالميًا.
Ihre Tante braucht eine Arbeitshose für ihren Job als Krankenschwester.|Votre tante a besoin d’un pantalon de travail pour son métier d’infirmière.|Your aunt needs work trousers for her nursing job.|تحتاج عمتك إلى سروال عمل لوظيفتها ممرضة.
Sie haben ein kleines Geschäft und suchen Hilfe für ein paar Stunden pro Tag.|Vous avez un petit magasin et cherchez de l’aide quelques heures par jour.|You own a small shop and need help for a few hours a day.|لديك متجر صغير وتبحث عن مساعدة لبضع ساعات يوميًا.
Sie möchten mit Ihrer Familie in Norddeutschland Urlaub machen und suchen eine passende Unterkunft.|Vous voulez passer des vacances en famille dans le nord de l’Allemagne et cherchez un logement.|You want a family holiday in northern Germany and need accommodation.|تريد قضاء عطلة مع عائلتك في شمال ألمانيا وتبحث عن سكن مناسب.
Sie möchten sich für Ihr neues Haus ein ganz besonderes Möbelstück leisten.|Vous voulez vous offrir un meuble vraiment particulier pour votre nouvelle maison.|You want a very special piece of furniture for your new house.|تريد اقتناء قطعة أثاث مميزة لمنزلك الجديد.
Sie suchen billige Sitzmöbel für einen Partyraum.|Vous cherchez des sièges bon marché pour une salle de fête.|You need cheap seating for a party room.|تبحث عن مقاعد رخيصة لقاعة حفلات.
Sie wollen mit Ihrer Familie aufs Land ziehen und suchen eine Wohnung.|Vous voulez vous installer à la campagne en famille et cherchez un appartement.|You want to move to the countryside with your family and need a flat.|تريد الانتقال مع عائلتك إلى الريف وتبحث عن شقة.""",
"answers": "X E C I H X D B J X".replace(" ", ""),
"reasons": """HOT@SPOT bietet Kopien und Internet, aber keine Computerreparatur an.|HOT@SPOT propose copies et Internet, sans réparation informatique.|HOT@SPOT offers copying and internet, with no computer repairs.|تقدم HOT@SPOT النسخ والإنترنت ولا تذكر إصلاح الحواسيب.
NOWA présente aux femmes des possibilités de formation professionnelle.|NOWA présente aux femmes des possibilités de formation professionnelle.|NOWA presents vocational training options to women.|تعرض نوا للنساء فرص التدريب المهني.
Fit fürs Internet propose un cours pour débutants.|Fit fürs Internet propose un cours pour débutants.|Fit fürs Internet offers a beginners’ course.|تقدم دورة الإنترنت تعليمًا للمبتدئين.
Webdesign Patricia Lohse crée des sites et fait de la publicité internationale.|Patricia Lohse crée des sites et propose de la publicité pour une visibilité internationale.|Patricia Lohse builds websites and offers advertising for international visibility.|تصمم باتريشيا لوزه المواقع والإعلانات لتحقيق حضور دولي.
WALTER bietet Berufskleidung für medizinische Berufe an.|WALTER propose des vêtements pour les métiers de la santé.|WALTER offers workwear for medical professions.|تقدم والتر ملابس مهنية للقطاع الطبي.
Das Angebot sucht selbst Arbeit und bietet dem Geschäft keine Aushilfe an.|L’annonce cherche elle-même du travail et ne propose pas une aide au magasin.|The advertiser is seeking work, not offering staffing to the shop.|صاحبة الإعلان تبحث عن عمل ولا تعرض عاملًا على المتجر.
Das Haus in Schleswig-Holstein bietet Ferienunterkunft für zwei bis fünf Personen.|La maison du Schleswig-Holstein accueille deux à cinq personnes en vacances.|The Schleswig-Holstein house provides holiday accommodation for two to five people.|يوفر المنزل في شليسفيغ هولشتاين سكنًا للعطلات لشخصين إلى خمسة.
INFURN bietet besondere Designermöbel an.|INFURN propose des meubles de designer particuliers.|INFURN offers distinctive designer furniture.|تعرض إنفورن أثاثًا تصميميًا مميزًا.
ASSO Möbel bietet günstige Kleinmöbel an.|ASSO Möbel propose de petits meubles à bas prix.|ASSO Möbel offers inexpensive small furniture.|تعرض أسو قطع أثاث صغيرة بأسعار منخفضة.
Die Wohnung liegt nahe der Universität; ein Umzug aufs Land wird nicht angeboten.|Le logement est près de l’université, sans offre à la campagne.|The flat is near the university, with no countryside location offered.|الشقة قرب الجامعة ولا يوجد عرض في الريف.""",
},
}

def rows(raw, columns=4):
    result = []
    for line in raw.strip().splitlines():
        cells = line.split("|")
        if len(cells) != columns:
            raise ValueError(f"Expected {columns} fields, got {len(cells)}")
        result.append(cells if columns == 5 else dict(zip(LANGS, cells)))
    return result

def compile_set(name, data):
    ads, situations, reasons = rows(data["ads"], 5), rows(data["situations"]), rows(data["reasons"])
    if (len(ads), len(situations), len(reasons), len(data["answers"])) != (12, 10, 10, 10):
        raise ValueError(name)
    if any(a not in "ABCDEFGHIJKLX" for a in data["answers"]):
        raise ValueError(name)
    formatted_ads = []
    for i, ad in enumerate(ads):
        title, text, fr, en, ar = ad
        ad = {"fr": fr, "en": en, "ar": ar}
        formatted_ads.append({"id": chr(65+i), "title": title, "text": text,
                              **{lang: ad[lang] for lang in LANGS[1:]}})
    return {"title": name, "ads": formatted_ads,
            "situations": [{"id": i, **row} for i, row in enumerate(situations, 1)],
            "correct": {str(i): a for i, a in enumerate(data["answers"], 1)},
            "explanations": {str(i): row for i, row in enumerate(reasons, 1)}}

SETS.update({
"Petra": {
"ads": """Café-Restaurant Weberknecht|Festsaal für bis zu 100 Gäste mit Musikanlage. Buffet und Getränke sind buchbar. Bringen Sie Essen und Getränke selbst mit, zahlen Sie nur die Saalmiete.|Salle de fête pour 100 personnes avec sonorisation. Buffet et boissons sur réservation. Si vous apportez vos provisions, vous ne payez que la salle.|Party room for up to 100 with sound system. Buffet and drinks can be booked. Bring your own food and drinks and pay only for the room.|قاعة حفلات لمئة ضيف مع نظام صوتي. يمكن حجز الطعام والمشروبات. إذا أحضرتموها تدفعون أجرة القاعة فقط.
Kinderhof Bambi|Drei freie Plätze im Privatkindergarten. Betreuung montags bis freitags von 6 bis 18 Uhr, mit eigener Spielwiese.|Trois places en jardin d’enfants privé. Accueil du lundi au vendredi de 6 h à 18 h, avec terrain de jeux.|Three places at a private kindergarten. Care Monday to Friday, 6 a.m. to 6 p.m., with a play meadow.|ثلاثة أماكن في روضة خاصة. رعاية من الاثنين إلى الجمعة من 6 إلى 18 مع ساحة للعب.
Kino-Center|Im Saal 2 läuft um 14.30 Uhr der Kinderfilm Mäusejagd ab sechs Jahren. Weitere Filme laufen am Abend.|En salle 2, le film pour enfants Mäusejagd passe à 14 h 30, dès six ans. Autres films le soir.|In screen 2, the children’s film Mäusejagd (ages six and up) plays at 2.30 p.m. Other films run in the evening.|يعرض في القاعة الثانية فيلم الأطفال ماوزياغد الساعة 14:30 من سن السادسة. أفلام أخرى مساءً.
Partyservice Kern|Wir kümmern uns um Speisen und Getränke für Feste. Bitte mindestens vier Wochen vorher reservieren.|Nous fournissons repas et boissons pour les fêtes. Réservez au moins quatre semaines avant.|We provide food and drinks for parties. Book at least four weeks ahead.|نوفر الطعام والمشروبات للحفلات. احجزوا قبل أربعة أسابيع على الأقل.
AirPlus Kundendienst|Gesucht werden 22- bis 26-Jährige mit Matura, Berufserfahrung und Computerkenntnissen für den telefonischen Kundenkontakt.|Service clientèle recherche des personnes de 22 à 26 ans avec diplôme, expérience professionnelle et informatique pour le contact téléphonique.|Customer service seeks people aged 22–26 with school-leaving qualifications, work experience and computer skills for telephone contact.|يبحث قسم خدمة العملاء عن أشخاص بين 22 و26 عامًا مع شهادة وخبرة ومهارات حاسوب للتواصل الهاتفي.
Lisa Kinderbetreuung|Eine 23-jährige Psychologiestudentin mit Erfahrung betreut Kinder stundenweise für zehn Euro pro Stunde. Die Zeiten sind flexibel.|Une étudiante en psychologie de 23 ans, expérimentée, garde des enfants à l’heure pour 10 euros. Horaires flexibles.|An experienced 23-year-old psychology student babysits by the hour for ten euros. Flexible times.|تعتني طالبة علم نفس عمرها 23 عامًا ولديها خبرة بالأطفال بالساعة مقابل عشرة يورو. المواعيد مرنة.
Kino unter Sternen|Open-Air-Kino im Augarten. Heute um 21.30 Uhr: das Musical Meet Me in St. Louis.|Cinéma en plein air au parc Augarten. Ce soir à 21 h 30, la comédie musicale Meet Me in St. Louis.|Open-air cinema in the Augarten. Tonight at 9.30 p.m. the musical Meet Me in St. Louis.|سينما في الهواء الطلق في أوغارتن. اليوم الساعة 21:30 فيلم ميوزيكال ميت مي إن سانت لويس.
Studentenhit Wien|Ein-Zimmer-Mietwohnung nahe der Universität, für ein Jahr befristet. 300 Euro monatlich inklusive Betriebskosten.|Studio à louer près de l’université pour un an. 300 euros par mois, charges comprises.|One-room flat to rent near the university for one year. 300 euros monthly including running costs.|شقة بغرفة قرب الجامعة للإيجار لسنة. 300 يورو شهريًا شاملة مصاريف التشغيل.
Studenteneigentum|Ein-Zimmer-Wohnung in ruhiger Lage in Wien zu verkaufen. Kaufpreis 50.000 Euro.|Studio à vendre au calme à Vienne. Prix d’achat 50 000 euros.|One-room flat for sale in a quiet part of Vienna. Purchase price 50,000 euros.|شقة بغرفة للبيع في فيينا بموقع هادئ. السعر 50 ألف يورو.
VHS Simmering|Berufsorientierte PC-Kurse am Abend und Wochenende helfen Ihnen beim Erwerb von Computerkenntnissen.|Cours informatiques professionnels le soir et le week-end pour acquérir des compétences sur PC.|Career-oriented evening and weekend PC courses help build computer skills.|دورات حاسوب مهنية مساءً وفي عطلة الأسبوع تساعد على اكتساب مهارات الحاسوب.
Stadtkino|Für Juli bis September suchen wir junge Mitarbeitende für Kartenverkauf und Buffet. Zehn Stunden pro Woche, abends.|Pour juillet à septembre, nous recherchons du personnel pour la billetterie et le buffet, dix heures par semaine le soir.|For July to September we seek young staff for ticket sales and the buffet, ten hours weekly in the evenings.|نبحث من يوليو إلى سبتمبر عن موظفين لبيع التذاكر والبوفيه، عشر ساعات أسبوعيًا مساءً.
Familie Hock|Wir suchen eine zuverlässige, erfahrene und freundliche Kinderbetreuung. Arbeitszeit nach Absprache.|Nous cherchons une personne fiable, expérimentée et aimable pour garder un enfant. Horaires à convenir.|We seek a reliable, experienced and friendly childminder. Hours by agreement.|نبحث عن شخص موثوق وذي خبرة ولطيف لرعاية الأطفال. المواعيد بالاتفاق.""",
"situations": """Sie möchten für ein Jahr in Wien Psychologie studieren und suchen eine günstige Mietwohnung.|Vous allez étudier la psychologie à Vienne pendant un an et cherchez un logement abordable.|You want to study psychology in Vienna for a year and need an affordable rental.|تريد دراسة علم النفس في فيينا لسنة وتبحث عن شقة إيجار مناسبة.
Sie möchten abends ins Kino und suchen eine verlässliche Person für Ihr Kind.|Vous voulez aller au cinéma le soir et cherchez une personne fiable pour votre enfant.|You want to go to the cinema in the evening and need a reliable childminder.|تريد الذهاب للسينما مساءً وتبحث عن شخص موثوق لرعاية طفلك.
Sie möchten in den Sommerferien nebenbei Geld verdienen und suchen einen Job.|Vous cherchez un petit travail pendant les vacances d’été.|You want a side job during the summer holidays.|تبحث عن عمل جانبي في العطلة الصيفية.
Sie brauchen einen Raum für ein Geburtstagsfest. Essen und Getränke bringen Sie selbst mit.|Il vous faut une salle pour un anniversaire. Vous apportez vous-même nourriture et boissons.|You need a room for a birthday party and will bring your own food and drinks.|تحتاج إلى قاعة لعيد ميلاد وستحضر الطعام والشراب بنفسك.
Ihre Bekannten müssen beruflich nach Salzburg ziehen und suchen eine Mietwohnung.|Vos connaissances doivent déménager à Salzbourg pour leur travail et cherchent à louer.|Your acquaintances must move to Salzburg for work and seek a rental.|سينتقل معارفك إلى سالزبورغ للعمل ويبحثون عن شقة للإيجار.
Ihre 23-jährige Freundin hat einen Computerkurs abgeschlossen und sucht Arbeit.|Votre amie de 23 ans a terminé un cours informatique et cherche un emploi.|Your 23-year-old friend completed a computer course and seeks work.|أنهت صديقتك البالغة 23 عامًا دورة حاسوب وتبحث عن عمل.
Ihr zwölfjähriger Sohn wünscht sich ein Buch über Sterne.|Votre fils de douze ans souhaite un livre sur les étoiles.|Your twelve-year-old son wants a book about stars.|يريد ابنك البالغ 12 عامًا كتابًا عن النجوم.
Ihre Kinder möchten nachmittags einen Kinderfilm im Kino sehen.|Vos enfants veulent voir un film pour enfants au cinéma l’après-midi.|Your children want to see a children’s film at the cinema in the afternoon.|يريد أطفالك مشاهدة فيلم للأطفال في السينما بعد الظهر.
Sie möchten an einem warmen Sommerabend mit Freunden ins Freiluftkino.|Par une chaude soirée d’été, vous souhaitez aller au cinéma en plein air avec des amis.|On a warm summer evening you want to see an outdoor film with friends.|تريد الذهاب مع أصدقائك إلى السينما في الهواء الطلق في أمسية صيفية دافئة.
Ihre arbeitslose Freundin möchte als Kindermädchen in einer Familie arbeiten.|Votre amie sans emploi veut travailler comme garde d’enfants dans une famille.|Your unemployed friend wants to work as a childminder for a family.|تريد صديقتك العاطلة العمل مربية أطفال لدى أسرة.""",
"answers": "HFKAXEXCGL",
"reasons": """Der Mietvertrag in Wien läuft genau ein Jahr und kostet 300 Euro monatlich.|Le bail à Vienne dure un an et coûte 300 euros par mois.|The Vienna rental lasts one year and costs 300 euros monthly.|مدة الإيجار في فيينا سنة وتكلفته 300 يورو شهريًا.
Lisa bietet flexible Kinderbetreuung mit Erfahrung an.|Lisa propose une garde expérimentée aux horaires flexibles.|Lisa offers experienced childcare with flexible hours.|تقدم ليزا رعاية أطفال بخبرة ومواعيد مرنة.
Das Stadtkino sucht Personal von Juli bis September.|Le cinéma recherche du personnel de juillet à septembre.|The cinema seeks staff from July to September.|تبحث السينما عن موظفين من يوليو إلى سبتمبر.
Im Weberknecht kann man nur die Saalmiete zahlen und Essen mitbringen.|Au Weberknecht, on peut louer seulement la salle et apporter son repas.|At Weberknecht you can rent just the room and bring food.|في فيبركنيخت يمكن استئجار القاعة فقط وإحضار الطعام.
Die angebotene Wohnung liegt in Wien, nicht in Salzburg.|Le logement proposé est à Vienne, pas à Salzbourg.|The flat offered is in Vienna, not Salzburg.|الشقة المعروضة في فيينا وليست في سالزبورغ.
AirPlus sucht Mitarbeitende mit Computerkenntnissen. Auch Matura und Berufserfahrung sind erforderlich.|AirPlus recherche des compétences informatiques, mais exige aussi diplôme et expérience.|AirPlus seeks computer skills and also requires qualifications and work experience.|تبحث إيربلس عن مهارات حاسوب وتشترط أيضًا شهادة وخبرة.
Kein Angebot nennt ein Buch über Sterne.|Aucune annonce ne propose de livre sur les étoiles.|No advert offers a book about stars.|لا يذكر أي إعلان كتابًا عن النجوم.
Mäusejagd beginnt um 14.30 Uhr und ist ab sechs Jahren.|Mäusejagd commence à 14 h 30 et convient dès six ans.|Mäusejagd starts at 2.30 p.m. and is for ages six and up.|يبدأ ماوزياغد الساعة 14:30 وهو مناسب من سن السادسة.
Das Kino unter Sternen zeigt abends einen Film im Freien.|Le cinéma sous les étoiles projette un film dehors le soir.|Cinema under the stars shows an outdoor film in the evening.|تعرض سينما تحت النجوم فيلمًا في الهواء الطلق مساءً.
Familie Hock sucht eine erfahrene Kinderbetreuung.|La famille Hock recherche une garde d’enfants expérimentée.|The Hock family seeks an experienced childminder.|تبحث أسرة هوك عن مربية ذات خبرة.""",
},
"Nicole": {
"ads": """Adessa Mode|Günstige Herbst- und Wintermode für die ganze Familie. Eröffnungsangebote gelten bis Samstag.|Mode d’automne et d’hiver à prix abordable pour toute la famille. Offres d’ouverture jusqu’à samedi.|Affordable autumn and winter fashion for the whole family. Opening offers until Saturday.|أزياء خريف وشتاء بأسعار مناسبة لكل الأسرة. عروض الافتتاح حتى السبت.
Schischule Hochsölden|Für die kommende Skisaison werden Skilehrerinnen und Skilehrer für Kinder gesucht.|L’école recherche des moniteurs de ski pour enfants pour la prochaine saison.|The school seeks ski instructors for children for the coming season.|تبحث المدرسة عن مدرسي تزلج للأطفال للموسم المقبل.
Fashion|Das neue Modemagazin erscheint einmal im Monat. Sie können es zum Einführungspreis bestellen.|Le nouveau magazine de mode paraît chaque mois. Commandez-le au prix de lancement.|The new fashion magazine comes out monthly. Order it at the introductory price.|تصدر مجلة الأزياء الجديدة مرة شهريًا ويمكن طلبها بسعر الافتتاح.
Skiurlaub in Ötz|Kinder bis sechs Jahre bekommen bei einem Aufenthalt von mindestens sieben Tagen mit den Eltern einen kostenlosen Kinderskikurs.|Les enfants jusqu’à six ans bénéficient d’un cours de ski gratuit si le séjour avec les parents dure au moins sept jours.|Children up to six get a free ski course when staying with parents for at least seven days.|يحصل الأطفال حتى السادسة على دورة تزلج مجانية عند الإقامة مع الأهل سبعة أيام على الأقل.
Tiergarten Schönbrunn|Am Sonntag, 14. Oktober, ist Tag der offenen Tür. Führungen im Aquarium und Affenhaus, Eintritt frei.|Portes ouvertes dimanche 14 octobre. Visites de l’aquarium et de la maison des singes, entrée gratuite.|Open day on Sunday 14 October. Aquarium and monkey-house tours, free entry.|يوم مفتوح الأحد 14 أكتوبر. جولات في الأكواريوم وبيت القردة، والدخول مجاني.
Kino heute|Der Familienfilm Schweinchen Babe in der großen Stadt läuft um 15.30, 17 und 19 Uhr.|Le film familial Babe, le cochon dans la ville passe à 15 h 30, 17 h et 19 h.|The family film Babe: Pig in the City plays at 3.30, 5 and 7 p.m.|يعرض فيلم العائلة بيب الخنزير في المدينة الساعة 15:30 و17 و19.
Spaß und Urlaub|Von Mitte März bis Mitte April gibt es in den Bergen Skifahren, Musikgruppen und Sportwettbewerbe.|De mi-mars à mi-avril, ski en montagne, groupes de musique et compétitions sportives.|From mid-March to mid-April, enjoy mountain skiing, music groups and sports competitions.|من منتصف مارس إلى منتصف أبريل تزلج في الجبال وفرق موسيقية ومسابقات رياضية.
Schutz der Tiere|Mit einer Spende unterstützen Sie die Wiedereinführung von Braunbären in Sloweniens Wäldern.|Par un don, vous soutenez la réintroduction des ours bruns dans les forêts slovènes.|A donation supports the reintroduction of brown bears in Slovenia’s forests.|تدعم التبرعات إعادة توطين الدببة البنية في غابات سلوفينيا.
Zirkus Colombo|Letzte Vorstellung am Sonntag um 12 Uhr. Für Kinder gibt es auch einen Streichelzoo.|Dernière représentation dimanche à midi. Une petite ferme permet aussi aux enfants de caresser les animaux.|Last show on Sunday at noon. Children can also visit a petting zoo.|العرض الأخير الأحد الساعة 12. توجد أيضًا حديقة حيوانات أليفة للأطفال.
Top Center Wien|Filme der Woche: Im Netz der Spinne um 20 Uhr, Ötzi um 16.30 Uhr, The Winslow Boy um 19.30 Uhr.|Films de la semaine : Im Netz der Spinne à 20 h, Ötzi à 16 h 30 et The Winslow Boy à 19 h 30.|Films this week: Im Netz der Spinne at 8 p.m., Ötzi at 4.30 and The Winslow Boy at 7.30.|أفلام الأسبوع: إم نيتس دير شبيـنه الساعة 20، وأوتسي 16:30، وذا وينسلو بوي 19:30.
Mode-Claire|Die Wiener Boutique sucht eine erfahrene, modebewusste Verkäuferin für 20 Stunden pro Woche.|La boutique viennoise cherche une vendeuse expérimentée, sensible à la mode, pour 20 heures par semaine.|The Vienna boutique seeks an experienced, fashion-conscious sales assistant for 20 hours a week.|يبحث متجر فيينا عن بائعة خبيرة ومهتمة بالأزياء لمدة 20 ساعة أسبوعيًا.
Intersport|Beim Abverkauf gibt es 50 Prozent Ermäßigung auf Damen-Sportjacken, Laufhosen und Schianzüge.|Soldes à moins 50 % sur les vestes de sport, pantalons de course et combinaisons de ski pour femmes.|Sale with 50% off women’s sports jackets, running trousers and ski suits.|تخفيض 50٪ على سترات الرياضة وسراويل الجري وبدلات التزلج النسائية.""",
"situations": """Sie suchen für Ihren fünfjährigen Sohn einen Skikurs.|Vous cherchez un cours de ski pour votre fils de cinq ans.|You seek a ski course for your five-year-old son.|تبحث عن دورة تزلج لابنك البالغ خمس سنوات.
Sie möchten am Wochenende in den Zoo gehen.|Vous souhaitez aller au zoo le week-end.|You want to visit the zoo at the weekend.|تريد زيارة حديقة الحيوانات في عطلة الأسبوع.
Ihre Freundin interessiert sich für Mode und möchte eine Zeitschrift.|Votre amie aime la mode et veut un magazine.|Your friend is interested in fashion and wants a magazine.|تهتم صديقتك بالأزياء وتريد مجلة.
Ihre Bekannte sucht Arbeit in einem Modegeschäft.|Une connaissance cherche un emploi dans un magasin de mode.|An acquaintance seeks a job in a fashion shop.|تبحث إحدى معارفك عن عمل في متجر أزياء.
Sie möchten Ihre Freunde am Montagabend in den Zirkus einladen.|Vous voulez inviter vos amis au cirque lundi soir.|You want to invite friends to the circus on Monday evening.|تريد دعوة أصدقائك للسيرك مساء الاثنين.
Ihre zehnjährige Tochter möchte einen Tierfilm sehen.|Votre fille de dix ans veut voir un film sur les animaux.|Your ten-year-old daughter wants to see an animal film.|تريد ابنتك البالغة عشر سنوات مشاهدة فيلم عن الحيوانات.
Sie möchten für Ihre Familie günstige Winterkleidung kaufen.|Vous voulez acheter des vêtements d’hiver bon marché pour toute la famille.|You want affordable winter clothes for your family.|تريد شراء ملابس شتوية رخيصة لأسرتك.
Sie möchten einen Skikurs machen und dafür Skier leihen.|Vous voulez suivre un cours de ski et louer des skis.|You want to take a ski course and rent skis.|تريد دورة تزلج واستئجار الزلاجات.
Sie machen in Österreich Urlaub und möchten einen Film im englischen Original sehen.|En vacances en Autriche, vous voulez voir un film en version originale anglaise.|On holiday in Austria, you want to see a film in its original English.|أنت في عطلة بالنمسا وتريد مشاهدة فيلم بنسخته الإنجليزية الأصلية.
Sie interessieren sich für Tiere und möchten ihnen helfen.|Vous aimez les animaux et souhaitez les aider.|You are interested in animals and want to help them.|تهتم بالحيوانات وتريد مساعدتها.""",
"answers": "DECKXFA X XH".replace(" ", ""),
"reasons": """Der kostenlose Kurs gilt bis sechs Jahre bei mindestens sieben Tagen Aufenthalt mit den Eltern.|Le cours gratuit concerne les enfants jusqu’à six ans pour un séjour familial d’au moins sept jours.|The free course covers children up to six with at least seven days’ stay with parents.|الدورة المجانية للأطفال حتى السادسة عند الإقامة مع الأهل سبعة أيام على الأقل.
Der Zoo öffnet am Sonntag besonders für Besucher.|Le zoo organise des portes ouvertes dimanche.|The zoo holds an open day on Sunday.|تنظم حديقة الحيوانات يومًا مفتوحًا الأحد.
Fashion ist ein monatliches Modemagazin.|Fashion est un magazine mensuel de mode.|Fashion is a monthly fashion magazine.|فاشن مجلة أزياء شهرية.
Mode-Claire sucht eine Verkäuferin für 20 Stunden pro Woche.|Mode-Claire recherche une vendeuse pour 20 heures par semaine.|Mode-Claire seeks a sales assistant for 20 hours a week.|يبحث مود كلير عن بائعة لمدة 20 ساعة أسبوعيًا.
Die Zirkusvorstellung ist am Sonntagmittag, nicht am Montagabend.|Le cirque est dimanche midi, pas lundi soir.|The circus show is Sunday at noon, not Monday evening.|عرض السيرك الأحد ظهرًا وليس الاثنين مساءً.
Babe ist ein Familienfilm mit Tieren und läuft auch nachmittags.|Babe est un film familial avec des animaux, projeté aussi l’après-midi.|Babe is a family film with animals and also plays in the afternoon.|بيب فيلم عائلي عن الحيوانات ويعرض بعد الظهر أيضًا.
Adessa bietet günstige Wintermode für die ganze Familie.|Adessa propose des vêtements d’hiver abordables pour toute la famille.|Adessa offers affordable winter fashion for the whole family.|تقدم أديسا ملابس شتوية رخيصة لكل الأسرة.
Die Anzeige nennt keine Möglichkeit, Skier zu leihen.|Aucune annonce ne mentionne la location de skis.|No advert mentions ski rental.|لا يذكر أي إعلان إمكانية استئجار الزلاجات.
Die Anzeigen bestätigen keine englische Originalfassung.|Les annonces ne confirment aucune version originale anglaise.|The adverts do not confirm an English original version.|لا تؤكد الإعلانات وجود نسخة إنجليزية أصلية.
Mit einer Spende helfen Sie den Braunbären in Slowenien.|Un don aide les ours bruns en Slovénie.|A donation helps brown bears in Slovenia.|تساعد التبرعات الدببة البنية في سلوفينيا.""",
},
})

from additional_sets import EXTRA_SETS
SETS.update(EXTRA_SETS)
from source_variants import variants
SETS.update(variants(SETS["Karla"], rows))
from corina import corina
SETS["Corina"] = corina(SETS["Karla"], rows)
from sonja import DATA as SONJA
SETS["Sonja"] = SONJA
from thomas_jennifer import DATA
SETS["Thomas / Anna"] = DATA
from telc_extra import EXTRA, complete_reasons
SETS.update({name: complete_reasons(data) for name, data in EXTRA.items()})
# The supplied Andreas 2 differs from Karla: its Thai restaurant closes Monday.
import copy
SETS["Andreas 2"] = copy.deepcopy(SETS["Andreas 2"])
_ad = rows(SETS["Andreas 2"]["ads"], 5)
_ad[2] = ["NAKORN Thai Restaurant", "Thailändische Küche in Kassel. Dienstags bis sonntags 12 bis 22 Uhr geöffnet; sonntags Brunch.",
          "Cuisine thaïlandaise à Kassel. Ouvert du mardi au dimanche de 12 à 22 h ; brunch le dimanche.",
          "Thai food in Kassel. Open Tuesday to Sunday noon to 10 p.m.; Sunday brunch.",
          "مطبخ تايلاندي في كاسل. مفتوح من الثلاثاء إلى الأحد 12–22 مع برانش الأحد."]
SETS["Andreas 2"]["ads"] = "\n".join("|".join(row) for row in _ad)
# Repair language mix-ups in the earlier Mara draft.
_mara = rows(SETS["Mara"]["reasons"])
for _index, _german in {
    1: "NOWA informiert Frauen über Möglichkeiten der Berufsausbildung.",
    2: "Fit fürs Internet bietet einen Kurs für Computer-Neulinge.",
    3: "Patricia Lohse erstellt Webseiten und Internetwerbung für internationale Bekanntheit.",
}.items():
    _mara[_index]["de"] = _german
SETS["Mara"]["answers"] = "XECIHFDBJX"
_mara[5] = dict(zip(LANGS, [
    "F sucht vormittags Teilzeitarbeit im Verkauf. Für die Aushilfe sind die Zeiten abzusprechen.",
    "F cherche un emploi de vente à temps partiel le matin. Il faut convenir des horaires.",
    "F seeks part-time sales work in the morning. The hours need to be agreed.",
    "تبحث F عن عمل بيع جزئي صباحًا. يجب الاتفاق على المواعيد."
]))
SETS["Mara"]["reasons"] = "\n".join("|".join(row[lang] for lang in LANGS) for row in _mara)
_sets_reasons = rows(SETS["Andreas 2"]["reasons"])
_sets_reasons[7] = dict(zip(LANGS, [
    "C ist montags geschlossen. Die Öffnungszeiten gelten erst ab Dienstag.",
    "C est fermé le lundi. Les horaires commencent le mardi.",
    "C is closed Monday. The stated opening days begin on Tuesday.",
    "C مغلق يوم الاثنين. تبدأ أيام العمل المذكورة يوم الثلاثاء."
]))
SETS["Andreas 2"]["reasons"] = "\n".join("|".join(row[lang] for lang in LANGS) for row in _sets_reasons)
SETS["Andreas 2"]["answers"] = "FKBIELXXDJ"

if __name__ == "__main__":
    for name, data in SETS.items():
        target = ROOT / "lesen-teil-3" / (name.lower().replace(" / ", "-") + ".json")
        target.parent.mkdir(exist_ok=True)
        target.write_text(json.dumps(compile_set(name, data), ensure_ascii=False, indent=2) + "\n")
        print(target.relative_to(ROOT))
