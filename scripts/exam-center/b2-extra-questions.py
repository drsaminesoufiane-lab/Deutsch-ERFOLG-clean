"""Additional evidence-based reading questions for the original B2 samples."""
import importlib.util
from pathlib import Path
spec=importlib.util.spec_from_file_location('helpers',Path(__file__).with_name('generate-b2-additional.py'))
h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
L=h.L
# Each tuple has the correct answer, two distractors and the reason.
DATA={
2:[
(L('Was bleibt außerhalb der Öffnungszeiten möglich?','Que peut-on faire hors horaires ?','What remains possible after closing?','ما الممكن خارج الدوام؟'),
 L('Bücher zurückgeben','Rendre des livres','Return books','إرجاع الكتب'),L('Neue Ausweise beantragen','Demander une carte','Apply for a card','طلب بطاقة'),L('Beratung erhalten','Recevoir des conseils','Get advice','تلقي استشارة'),
 L('Die Rückgabebox ist auch bei geschlossener Bibliothek zugänglich.','La boîte reste accessible quand la bibliothèque est fermée.','The return box is accessible when the library is closed.','يبقى صندوق الإرجاع متاحا عند الإغلاق.')),
(L('Wer übernimmt die zusätzliche Stunde?','Qui assure l’heure supplémentaire ?','Who covers the extra hour?','من يتولى الساعة الإضافية؟'),
 L('Zwei Freiwillige','Deux volontaires','Two volunteers','متطوعان'),L('Ein Sicherheitsdienst','Un service de sécurité','A security team','فريق أمن'),L('Schülerinnen und Schüler','Des élèves','School pupils','تلاميذ'),
 L('Zwei Mitarbeitende arbeiten freiwillig in der zusätzlichen Stunde.','Deux employés volontaires assurent l’heure supplémentaire.','Two staff members volunteer for the extra hour.','يتطوع موظفان للساعة الإضافية.'))],
3:[
(L('Wie lange muss das Parkticket abgegeben werden?','Pour combien de temps faut-il rendre la carte ?','For how long must the parking pass be surrendered?','لأي مدة تسلم بطاقة الموقف؟'),
 L('Sechs Monate','Six mois','Six months','ستة أشهر'),L('Drei Monate','Trois mois','Three months','ثلاثة أشهر'),L('Ein Jahr','Un an','One year','سنة'),
 L('Der Zuschuss gilt bei Abgabe für sechs Monate.','L’aide exige de rendre la carte pour six mois.','The subsidy requires surrender for six months.','يتطلب الدعم تسليم البطاقة لستة أشهر.')),
(L('Ist die Teilnahme verpflichtend?','La participation est-elle obligatoire ?','Is participation compulsory?','هل المشاركة إلزامية؟'),
 L('Nein, sie ist freiwillig','Non, elle est volontaire','No, it is voluntary','لا، هي طوعية'),L('Ja, für alle','Oui, pour tous','Yes, for everyone','نعم للجميع'),L('Nur im Herbst','Seulement en automne','Only in autumn','في الخريف فقط'),
 L('Der Text nennt die Teilnahme ausdrücklich freiwillig.','Le texte précise que la participation est volontaire.','The text explicitly calls participation voluntary.','ينص النص على أن المشاركة طوعية.'))],
4:[
(L('Wann will die Gemeinde Rückmeldungen auswerten?','Quand la commune analysera-t-elle les retours ?','When will the town review feedback?','متى تراجع البلدية الآراء؟'),
 L('Nach sechs Monaten','Après six mois','After six months','بعد ستة أشهر'),L('Nach einer Woche','Après une semaine','After one week','بعد أسبوع'),L('Vor dem Start','Avant le lancement','Before launch','قبل الإطلاق'),
 L('Die Auswertung ist nach sechs Monaten geplant.','L’analyse est prévue après six mois.','The review is planned after six months.','تخطط المراجعة بعد ستة أشهر.')),
(L('Wo bleibt Beratung möglich?','Où le conseil reste-t-il possible ?','Where is advice still available?','أين تبقى الاستشارة متاحة؟'),
 L('Im Rathaus','À la mairie','At town hall','في البلدية'),L('Nur per Video','Seulement en vidéo','Only by video','بالفيديو فقط'),L('Nur im Bürgerbus','Nur im Bürgerbus','Only on the municipal bus','في حافلة البلدية فقط'),
 L('Die persönliche Beratung im Rathaus bleibt.','Le conseil en personne est maintenu à la mairie.','In-person advice remains at town hall.','تبقى الاستشارة الحضورية في البلدية.'))],
5:[
(L('Wann prüfen die Cafés die Abfallmenge?','Quand les cafés vérifieront-ils les déchets ?','When will cafés check waste?','متى تفحص المقاهي النفايات؟'),
 L('Nach vier Monaten','Après quatre mois','After four months','بعد أربعة أشهر'),L('Nach einer Woche','Après une semaine','After a week','بعد أسبوع'),L('Nach einem Jahr','Après un an','After a year','بعد سنة'),
 L('Die Prüfung ist nach vier Monaten vorgesehen.','La vérification est prévue après quatre mois.','The check is planned after four months.','تخطط المراجعة بعد أربعة أشهر.')),
(L('Wie hoch ist das Pfand?','Quel est le montant de la consigne ?','How much is the deposit?','كم قيمة الضمان؟'),
 L('Zwei Euro','Deux euros','Two euros','يوروَان'),L('Vier Euro','Quatre euros','Four euros','أربعة يورو'),L('Ein Euro','Un euro','One euro','يورو واحد'),
 L('Pro Becher werden zwei Euro Pfand gezahlt.','La consigne est de deux euros par gobelet.','The deposit is two euros per cup.','الضمان يوروان لكل كوب.'))],
6:[
(L('Wann entscheidet der Betrieb über die Fortsetzung?','Quand la suite sera-t-elle décidée ?','When will continuation be decided?','متى يقرر المركز الاستمرار؟'),
 L('Im Sommer nach einer Befragung','En été après une enquête','In summer after a survey','صيفا بعد استطلاع'),L('Vor dem Januar','Avant janvier','Before January','قبل يناير'),L('Jeden Donnerstag','Chaque jeudi','Every Thursday','كل خميس'),
 L('Die Befragung im Sommer dient der Entscheidung.','Une enquête en été éclaire la décision.','A summer survey informs the decision.','يوجه استطلاع الصيف القرار.')),
(L('Für wen ist die Fortbildung gedacht?','À qui s’adresse la formation ?','Who is training for?','لمن التدريب؟'),
 L('Für Mitarbeitende im Schichtdienst','Pour les salariés en équipes','For shift workers','لموظفي المناوبات'),L('Nur für die Leitung','Seulement pour la direction','Only managers','للإدارة فقط'),L('Für externe Besucher','Pour les visiteurs externes','For outside visitors','للزوار الخارجيين'),
 L('Das Angebot richtet sich an Mitarbeitende im Schichtdienst.','Elle s’adresse aux salariés en équipes.','The offer targets shift workers.','يستهدف العرض موظفي المناوبات.'))],
7:[
(L('Wie viel kostet der Pass?','Combien coûte le pass ?','How much does the pass cost?','كم تكلف البطاقة؟'),
 L('Zwölf Euro','Douze euros','Twelve euros','12 يورو'),L('Zwanzig Euro','Vingt euros','Twenty euros','20 يورو'),L('Sechs Euro','Six euros','Six euros','6 يورو'),
 L('Der Pass kostet zwölf Euro.','Le pass coûte douze euros.','The pass costs twelve euros.','تكلف البطاقة 12 يورو.')),
(L('Wer finanziert den Versuch?','Qui finance l’essai ?','Who funds the trial?','من يمول التجربة؟'),
 L('Die Stadt aus dem Kulturbudget','La ville sur son budget culturel','The city from its culture budget','المدينة من ميزانية الثقافة'),L('Nur die Museen','Seulement les musées','Only museums','المتاحف فقط'),L('Die Jugendlichen allein','Les jeunes seuls','Young people alone','الشباب وحدهم'),
 L('Die Stadt nutzt das Kulturbudget.','La ville utilise le budget culturel.','The city uses its culture budget.','تستخدم المدينة ميزانية الثقافة.'))],
8:[
(L('Wie stellt man einen Antrag?','Comment déposer sa candidature ?','How do you apply?','كيف يقدم الطلب؟'),
 L('Nur online','Uniquement en ligne','Online only','عبر الإنترنت فقط'),L('Nur telefonisch','Seulement par téléphone','By phone only','بالهاتف فقط'),L('Nur persönlich','Seulement en personne','In person only','حضوريّا فقط'),
 L('Bewerbungen sind nur online möglich.','Les candidatures sont uniquement en ligne.','Applications are online only.','التقديم عبر الإنترنت فقط.')),
(L('Was ist in der Miete enthalten?','Que comprend le loyer ?','What is included in rent?','ما المشمول بالأجرة؟'),
 L('Heizung und Wasser','Chauffage et eau','Heating and water','التدفئة والماء'),L('Internet und Strom','Internet et électricité','Internet and electricity','الإنترنت والكهرباء'),L('Nur Internet','Seulement Internet','Internet only','الإنترنت فقط'),
 L('Heizung und Wasser sind enthalten, Internet extra.','Chauffage et eau sont inclus, Internet en supplément.','Heating and water are included; internet is extra.','تشمل الأجرة التدفئة والماء والإنترنت إضافي.'))],
9:[
(L('Wie viel kostet die Jahresmitgliedschaft?','Combien coûte l’adhésion annuelle ?','What is annual membership?','كم العضوية السنوية؟'),
 L('18 Euro','18 euros','18 euros','18 يورو'),L('28 Euro','28 euros','28 euros','28 يورو'),L('8 Euro','8 euros','8 euros','8 يورو'),
 L('Die Jahresmitgliedschaft kostet 18 Euro.','L’adhésion annuelle coûte 18 euros.','Annual membership costs 18 euros.','تكلف العضوية السنوية 18 يورو.')),
(L('Wann sind kleine Werkzeuge verfügbar?','Quand les petits outils sont-ils disponibles ?','When are small tools available?','متى تتاح الأدوات الصغيرة؟'),
 L('Ohne Reservierung, solange Vorrat reicht','Sans réservation selon le stock','Without booking while stocks last','دون حجز حسب المخزون'),L('Nur nach zwei Tagen Wartezeit','Après deux jours seulement','Only after two days','بعد يومين فقط'),L('Nur am Jahresende','Seulement en fin d’année','Only at year-end','في نهاية السنة فقط'),
 L('Kleine Werkzeuge sind ohne Reservierung verfügbar, solange der Vorrat reicht.','Ils sont disponibles sans réservation selon le stock.','They are available without booking while stocks last.','تتاح دون حجز حسب المخزون.'))],
10:[
(L('Ab welchem Monat läuft der Versuch?','À partir de quel mois commence l’essai ?','When does the trial begin?','متى تبدأ التجربة؟'),
 L('Ab August','En août','In August','في أغسطس'),L('Ab Juni','En juin','In June','في يونيو'),L('Ab Januar','En janvier','In January','في يناير'),
 L('Der Versuch beginnt im August.','L’essai commence en août.','The trial starts in August.','تبدأ التجربة في أغسطس.')),
(L('Was möchte die Leitung reduzieren?','Que veut réduire la direction ?','What does management want to reduce?','ماذا تريد الإدارة تقليله؟'),
 L('Lebensmittelabfälle','Les déchets alimentaires','Food waste','هدر الطعام'),L('Die Zahl der Mitarbeitenden','Le nombre de salariés','Staff numbers','عدد الموظفين'),L('Die Öffnungstage','Les jours d’ouverture','Opening days','أيام العمل'),
 L('Die Leitung will Lebensmittelabfälle reduzieren.','La direction veut réduire les déchets alimentaires.','Management wants to reduce food waste.','تريد الإدارة تقليل هدر الطعام.'))],
}
