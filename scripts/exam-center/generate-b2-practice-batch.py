"""Original multilingual B2 practice material. No audio generation or remote access."""
import importlib.util
import json
from pathlib import Path

spec = importlib.util.spec_from_file_location('b2_helpers', Path(__file__).with_name('generate-b2-additional.py'))
h = importlib.util.module_from_spec(spec)
spec.loader.exec_module(h)
L, item, task, add = h.L, h.item, h.task, h.add_part
root = h.ROOT

# Each source is written for this preview. Translations follow the German source.
SETS = {
4: {
 'topic': L('Digitale Bürgerservices','Services municipaux numériques','Digital public services','الخدمات البلدية الرقمية'),
 'read': L('Die Gemeinde Falkenried führt im März ein Online-Portal für Bauanträge ein. Die persönliche Beratung im Rathaus bleibt erhalten. Zunächst können nur Anträge für kleinere Umbauten digital eingereicht werden. Die Bearbeitungsfrist ändert sich dadurch nicht. Wer keinen Internetzugang hat, kann an einem Terminal im Bürgerbüro einen Antrag stellen. Nach sechs Monaten will die Gemeinde die Rückmeldungen auswerten.',
 'La commune de Falkenried lance en mars un portail pour les demandes de travaux. Le conseil au guichet est maintenu. Seuls les petits travaux peuvent être déposés en ligne au départ. Le délai de traitement ne change pas. Un terminal est disponible au bureau municipal pour les personnes sans Internet. Les retours seront analysés après six mois.',
 'In March Falkenried launches an online portal for building applications. In-person advice remains available. Initially only applications for minor alterations can be submitted online. Processing times do not change. People without internet can use a terminal at the municipal office. Feedback will be reviewed after six months.',
 'تطلق بلدية فالكنريد في مارس بوابة لطلبات البناء. تبقى الاستشارة الحضورية متاحة. في البداية تقبل إلكترونيا طلبات التعديلات الصغيرة فقط. لا تتغير مدة المعالجة. يمكن لمن لا يملك الإنترنت استخدام جهاز في مكتب البلدية. تراجع الملاحظات بعد ستة أشهر.'),
 'audio': L('Moderatorin: Was ändert sich durch das neue Portal?\nMitarbeiter: Ab Montag können Sie kleinere Bauanträge online stellen. Wir beraten Sie weiterhin persönlich. Wer seinen Antrag digital abschickt, erhält sofort eine Eingangsbestätigung, aber keinen früheren Bescheid. Die Bearbeitung dauert wie bisher etwa vier Wochen.',
 'Animatrice : que change le portail ?\nEmployé : dès lundi les petites demandes se déposent en ligne. Le conseil reste disponible. Un accusé de réception est immédiat, mais la décision n’est pas plus rapide. Le traitement prend toujours environ quatre semaines.',
 'Host: What changes with the portal?\nEmployee: From Monday minor applications can be submitted online. Personal advice remains. Online applicants receive an immediate receipt, not an earlier decision. Processing still takes about four weeks.',
 'المذيعة: ما الذي تغير؟\nالموظف: من الاثنين تقدم الطلبات الصغيرة إلكترونيا. تبقى الاستشارة حضورية أيضا. يحصل مقدم الطلب على تأكيد فوري لا قرار أسرع. تستغرق المعالجة نحو أربعة أسابيع كالعادة.'),
 'reading': [
 (L('Welche Anträge sind zunächst online möglich?','Quelles demandes sont possibles en ligne au départ ?','Which applications are initially online?','ما الطلبات المتاحة إلكترونيا أولا؟'),[L('Kleinere Umbauten','Petits travaux','Minor alterations','تعديلات صغيرة'),L('Alle Neubauten','Toutes les constructions','All new buildings','كل المباني الجديدة'),L('Nur Abrisse','Seulement les démolitions','Demolitions only','الهدم فقط')],0,L('Zunächst sind nur kleinere Umbauten freigegeben.','Seuls les petits travaux sont ouverts.','Only minor alterations are initially enabled.','تتاح أولا التعديلات الصغيرة فقط.')),
 (L('Was bleibt unverändert?','Que reste-t-il inchangé ?','What remains unchanged?','ما الذي لا يتغير؟'),[L('Die Bearbeitungsfrist','Le délai de traitement','Processing time','مدة المعالجة'),L('Der Starttermin','La date de lancement','Launch date','موعد الإطلاق'),L('Der Zugang zum Portal','L’accès au portail','Portal access','الوصول للبوابة')],0,L('Der Text sagt ausdrücklich, dass sich die Frist nicht ändert.','Le texte précise que le délai ne change pas.','The text explicitly says the time is unchanged.','ينص النص على ثبات مدة المعالجة.')),
 (L('Wie können Menschen ohne Internet einen Antrag stellen?','Comment déposer sans Internet ?','How can people without internet apply?','كيف يقدم من لا يملك الإنترنت طلبا؟'),[L('An einem Terminal im Bürgerbüro','Sur un terminal municipal','At a municipal terminal','عبر جهاز في مكتب البلدية'),L('Nur über einen Anwalt','Uniquement par un avocat','Only through a lawyer','عبر محام فقط'),L('Gar nicht mehr','Ce n’est plus possible','They cannot','لا يمكنهم')],0,L('Das Bürgerbüro stellt ein Terminal bereit.','Le bureau municipal fournit un terminal.','The municipal office provides a terminal.','يوفر المكتب جهازا.'))],
 'listen': [
 (L('Das Rathaus bietet weiterhin persönliche Beratung an.','Le conseil au guichet continue.','In-person advice remains available.','تستمر الاستشارة الحضورية.'),True,L('Persönliche Beratung bleibt möglich.','Le conseil reste possible.','Personal advice remains possible.','تبقى الاستشارة متاحة.')),
 (L('Online erhält man sofort den endgültigen Bescheid.','La décision finale arrive immédiatement en ligne.','The final decision arrives immediately online.','يصل القرار النهائي فورا عبر الإنترنت.'),False,L('Sofort kommt nur die Eingangsbestätigung.','Seul l’accusé de réception est immédiat.','Only the receipt is immediate.','يصل تأكيد الاستلام فقط فورا.')),
 (L('Die Bearbeitung dauert etwa vier Wochen.','Le traitement dure environ quatre semaines.','Processing takes about four weeks.','تستغرق المعالجة نحو أربعة أسابيع.'),True,L('Der Mitarbeiter nennt etwa vier Wochen.','Il indique environ quatre semaines.','The employee says about four weeks.','يذكر الموظف نحو أربعة أسابيع.'))],
 'write':L('Schreiben Sie einen Forumsbeitrag zur Frage, ob Behördenleistungen vollständig digital werden sollten. Begründen Sie Ihre Meinung, nennen Sie ein Beispiel und schlagen Sie eine Lösung für Menschen ohne Internet vor.',
 'Rédigez un message de forum sur la dématérialisation complète des services publics. Justifiez votre avis, donnez un exemple et proposez une solution pour les personnes sans Internet.',
 'Write a forum post on whether public services should become fully digital. Justify your view, give an example and suggest a solution for people without internet.',
 'اكتب مشاركة في منتدى حول رقمنة الخدمات العامة بالكامل. علل رأيك وقدم مثالا وحلا لمن لا يملك الإنترنت.'),
 'speak':L('Halten Sie einen kurzen Vortrag über digitale Behördendienste. Vergleichen Sie Online-Anträge mit persönlicher Beratung und bewerten Sie beide Möglichkeiten.',
 'Présentez les services publics numériques. Comparez les demandes en ligne et le conseil en personne et évaluez les deux.',
 'Give a short talk on digital public services. Compare online applications with personal advice and evaluate both.',
 'قدم عرضا قصيرا عن الخدمات البلدية الرقمية. قارن الطلبات الإلكترونية بالاستشارة الحضورية وقيّم الخيارين.'),
},
5: {
 'topic':L('Mehrweg in der Gastronomie','Consigne en restauration','Reusable packaging in catering','العبوات القابلة لإعادة الاستخدام'),
 'read':L('Sechs Cafés am Bahnhof testen seit Juni ein gemeinsames Bechersystem. Kunden zahlen zwei Euro Pfand und können den Becher in jedem Partnercafé zurückgeben. Die Reinigung übernimmt eine zentrale Küche. Für eigene mitgebrachte Becher entfällt das Pfand. Nach vier Monaten soll geprüft werden, ob weniger Einwegbecher im Müll landen.',
 'Six cafés de la gare testent depuis juin un système commun. La consigne coûte deux euros et le gobelet peut être rendu dans chaque café partenaire. Une cuisine centrale le nettoie. Aucun dépôt pour son propre gobelet. Après quatre mois, on vérifiera si les déchets diminuent.',
 'Six station cafés have tested a shared cup system since June. Customers pay a two-euro deposit and can return cups to any partner café. A central kitchen cleans them. No deposit applies to personal cups. After four months the partners will check whether disposable waste has fallen.',
 'تختبر ست مقاه قرب المحطة منذ يونيو نظام أكواب مشتركا. يدفع الزبون يوروي ضمانا ويمكنه إرجاع الكوب لأي مقهى شريك. تنظفها مطبخ مركزي. لا ضمان للكوب الشخصي. بعد أربعة أشهر يراجعون انخفاض النفايات.'),
 'audio':L('Sprecher: Die Cafés am Bahnhof haben seit Juni ein Pfandsystem. Sie zahlen zwei Euro und geben den Becher bei einem der sechs Partner zurück. Eigene Becher dürfen Sie weiterhin mitbringen. Die Cafés untersuchen im Oktober, wie viele Einwegbecher sie eingespart haben.',
 'Annonce : les cafés de la gare ont une consigne depuis juin. Vous payez deux euros et rendez le gobelet chez un des six partenaires. Les gobelets personnels restent acceptés. En octobre, les cafés mesureront les gobelets jetables économisés.',
 'Speaker: Station cafés have used a deposit system since June. Pay two euros and return the cup to any of six partners. You may still bring your own cup. In October the cafés will assess how many disposable cups they saved.',
 'المتحدث: تعمل مقاهي المحطة بنظام ضمان منذ يونيو. تدفع يورويين وتعيد الكوب لأحد الشركاء الستة. لا يزال بإمكانك إحضار كوبك. في أكتوبر تحصي المقاهي الأكواب أحادية الاستخدام التي وفرتها.'),
 'reading':[
 (L('Wo kann man den Becher zurückgeben?','Où rendre le gobelet ?','Where can cups be returned?','أين يعاد الكوب؟'),[L('In jedem Partnercafé','Dans chaque café partenaire','At any partner café','في أي مقهى شريك'),L('Nur im Café des Kaufs','Seulement au café d’achat','Only at the original café','فقط في مقهى الشراء'),L('Am Fahrkartenschalter','Au guichet des billets','At the ticket office','عند شباك التذاكر')],0,L('Jedes Partnercafé nimmt die Becher an.','Chaque café partenaire accepte les gobelets.','Every partner café accepts cups.','يقبل كل مقهى شريك الأكواب.')),
 (L('Wer reinigt die Becher?','Qui nettoie les gobelets ?','Who cleans the cups?','من ينظف الأكواب؟'),[L('Eine zentrale Küche','Une cuisine centrale','A central kitchen','مطبخ مركزي'),L('Die Kunden zu Hause','Les clients chez eux','Customers at home','الزبائن في منازلهم'),L('Das Bahnhofspersonal','Le personnel de la gare','Station staff','موظفو المحطة')],0,L('Die Reinigung liegt bei einer zentralen Küche.','Une cuisine centrale assure le nettoyage.','A central kitchen handles cleaning.','يتولى مطبخ مركزي التنظيف.')),
 (L('Was gilt für den eigenen Becher?','Qu’en est-il de son propre gobelet ?','What applies to a personal cup?','ماذا عن الكوب الشخصي؟'),[L('Kein Pfand','Pas de consigne','No deposit','لا ضمان'),L('Vier Euro Pfand','Quatre euros de consigne','Four-euro deposit','ضمان أربعة يورو'),L('Er ist verboten','Il est interdit','It is forbidden','هو ممنوع')],0,L('Bei eigenen Bechern entfällt das Pfand.','Aucune consigne pour son propre gobelet.','Personal cups require no deposit.','لا ضمان للأكواب الشخصية.'))],
 'listen':[
 (L('Das System startete im Juni.','Le système a commencé en juin.','The scheme started in June.','بدأ النظام في يونيو.'),True,L('Seit Juni gibt es das System.','Le système existe depuis juin.','It has been running since June.','يعمل النظام منذ يونيو.')),
 (L('Man muss den Becher im selben Café zurückgeben.','Il faut rendre le gobelet au même café.','The cup must be returned to the same café.','يجب إرجاع الكوب للمقهى نفسه.'),False,L('Jeder der sechs Partner nimmt ihn zurück.','Chacun des six partenaires le reprend.','Any of six partners accepts it.','يقبله أي من الشركاء الستة.')),
 (L('Eigene Becher sind weiterhin erlaubt.','Les gobelets personnels restent autorisés.','Personal cups are still allowed.','الأكواب الشخصية لا تزال مسموحة.'),True,L('Der Sprecher erlaubt eigene Becher weiterhin.','Le locuteur les autorise toujours.','The speaker says personal cups remain allowed.','يسمح المتحدث بالأكواب الشخصية.'))],
 'write':L('Schreiben Sie einen Forumsbeitrag über Mehrwegverpackungen zum Mitnehmen. Erklären Sie, warum Pfandsysteme sinnvoll sein können, nennen Sie einen Nachteil und schlagen Sie eine Verbesserung vor.',
 'Rédigez un message de forum sur les emballages réutilisables à emporter. Expliquez l’intérêt des consignes, donnez un inconvénient et proposez une amélioration.',
 'Write a forum post about reusable takeaway packaging. Explain the benefits of deposits, give a drawback and propose an improvement.',
 'اكتب مشاركة في منتدى عن عبوات الوجبات القابلة لإعادة الاستخدام. علل فائدة الضمان واذكر عيبا واقترح تحسينا.'),
 'speak':L('Vergleichen Sie Einweg- und Mehrwegverpackungen. Erläutern Sie die Folgen für Cafés und Kundschaft und begründen Sie Ihre bevorzugte Lösung.',
 'Comparez les emballages jetables et réutilisables. Expliquez les conséquences pour les cafés et leurs clients et justifiez votre choix.',
 'Compare disposable and reusable packaging. Explain the consequences for cafés and customers and justify your preference.',
 'قارن العبوات أحادية ومتعددة الاستخدام. اشرح الآثار على المقاهي والزبائن وعلل اختيارك.'),
},
6: {
 'topic':L('Fortbildung im Schichtdienst','Formation en horaires décalés','Training for shift workers','التدريب لموظفي المناوبات'),
 'read':L('Ein Pflegebetrieb bietet ab Januar kurze Fortbildungen für Mitarbeitende im Schichtdienst an. Jede Einheit dauert 45 Minuten und wird zweimal pro Woche wiederholt. Die Teilnahme gilt als Arbeitszeit, sofern die Teamleitung vorher zustimmt. Wer beide Termine verpasst, erhält Unterlagen, aber keine Teilnahmebescheinigung. Im Sommer entscheidet der Betrieb nach einer Befragung über die Fortsetzung.',
 'Un établissement de soins propose dès janvier des formations courtes pour les salariés en équipes. Chaque séance dure 45 minutes et se répète deux fois par semaine. Elle compte comme temps de travail avec accord préalable du responsable. En cas d’absence aux deux séances, les documents sont fournis sans attestation. Une enquête éclairera la décision de l’été.',
 'A care provider offers short training for shift workers from January. Each 45-minute session is repeated twice a week. Attendance counts as work time if the team leader agrees in advance. Those missing both sessions get materials but no certificate. The provider will decide on continuation after a summer survey.',
 'يقدم مركز رعاية منذ يناير تدريبا قصيرا للعاملين بالمناوبات. تستغرق الوحدة 45 دقيقة وتتكرر مرتين أسبوعيا. تحسب وقت عمل بموافقة المسؤول مسبقا. من يفوت الموعدين يحصل على المواد دون شهادة. يقرر المركز الاستمرار بعد استطلاع صيفي.'),
 'audio':L('Leiterin: Die Schulung findet dienstags und donnerstags statt. Sie dauert jeweils 45 Minuten. Die Teilnahme zählt als Arbeitszeit, wenn Sie vorher die Zustimmung der Teamleitung haben. Wer beide Termine verpasst, bekommt die Unterlagen per E-Mail, aber keine Bescheinigung.',
 'Responsable : la formation a lieu mardi et jeudi, chaque fois 45 minutes. Elle compte comme travail avec accord préalable du responsable. Si vous manquez les deux dates, vous recevez les documents par courriel sans attestation.',
 'Manager: Training takes place on Tuesday and Thursday, 45 minutes each time. It counts as work if you have prior approval from the team lead. If you miss both sessions, you get materials by email but no certificate.',
 'المديرة: التدريب الثلاثاء والخميس ويدوم 45 دقيقة كل مرة. يحسب وقت عمل بموافقة المسؤول مسبقا. من يفوت الموعدين يتلقى المواد بالبريد الإلكتروني دون شهادة.'),
 'reading':[
 (L('Wie lange dauert eine Einheit?','Combien dure une séance ?','How long is a session?','كم تدوم الوحدة؟'),[L('45 Minuten','45 minutes','45 minutes','45 دقيقة'),L('30 Minuten','30 minutes','30 minutes','30 دقيقة'),L('90 Minuten','90 minutes','90 minutes','90 دقيقة')],0,L('Eine Einheit dauert 45 Minuten.','Une séance dure 45 minutes.','A session lasts 45 minutes.','تدوم الوحدة 45 دقيقة.')),
 (L('Wann zählt die Teilnahme als Arbeitszeit?','Quand compte-t-elle comme travail ?','When does attendance count as work?','متى تحسب المشاركة وقت عمل؟'),[L('Mit vorheriger Zustimmung','Avec accord préalable','With prior approval','بموافقة مسبقة'),L('Immer ohne Bedingung','Toujours sans condition','Always unconditionally','دائما دون شرط'),L('Nur im Sommer','Seulement en été','Only in summer','في الصيف فقط')],0,L('Die Teamleitung muss vorher zustimmen.','Le responsable doit donner son accord avant.','The team leader must agree beforehand.','يجب موافقة المسؤول مسبقا.')),
 (L('Was erhalten Personen, die beide Termine verpassen?','Que reçoivent les absents aux deux séances ?','What do people missing both sessions receive?','ماذا يحصل من يفوته الموعدان؟'),[L('Unterlagen ohne Bescheinigung','Documents sans attestation','Materials without a certificate','مواد دون شهادة'),L('Ein Zertifikat ohne Unterlagen','Un certificat sans documents','A certificate without materials','شهادة دون مواد'),L('Eine zusätzliche Einheit','Une séance supplémentaire','An extra session','جلسة إضافية')],0,L('Sie erhalten nur die Unterlagen, keine Bescheinigung.','Ils reçoivent les documents sans attestation.','They get materials but no certificate.','يحصلون على المواد دون شهادة.'))],
 'listen':[
 (L('Die Schulung findet auch donnerstags statt.','La formation a aussi lieu le jeudi.','Training also takes place on Thursday.','يجرى التدريب الخميس أيضا.'),True,L('Die Leiterin nennt Dienstag und Donnerstag.','La responsable cite mardi et jeudi.','The manager names Tuesday and Thursday.','تذكر المديرة الثلاثاء والخميس.')),
 (L('Jede Schulung dauert 90 Minuten.','Chaque séance dure 90 minutes.','Each session lasts 90 minutes.','تدوم كل جلسة 90 دقيقة.'),False,L('Genannt werden 45 Minuten.','Elle indique 45 minutes.','She says 45 minutes.','تذكر 45 دقيقة.')),
 (L('Bei zweimaligem Fehlen gibt es eine Bescheinigung.','Une attestation est délivrée si on manque les deux séances.','Missing both sessions earns a certificate.','تمنح شهادة عند غياب الموعدين.'),False,L('Es gibt Unterlagen, aber keine Bescheinigung.','Les documents sont envoyés sans attestation.','Materials are sent without a certificate.','ترسل المواد دون شهادة.'))],
 'write':L('Schreiben Sie einen Forumsbeitrag über Weiterbildung während der Arbeitszeit. Nennen Sie Vorteile, beschreiben Sie ein Problem im Schichtdienst und schlagen Sie eine faire Regelung vor.',
 'Rédigez un message de forum sur la formation pendant le travail. Présentez les avantages, un problème lié aux horaires et une règle équitable.',
 'Write a forum post about training during working hours. Give benefits, describe a shift-work problem and suggest a fair rule.',
 'اكتب مشاركة عن التدريب أثناء العمل. اذكر المزايا ومشكلة المناوبات واقترح قاعدة عادلة.'),
 'speak':L('Halten Sie einen kurzen Vortrag über berufliche Weiterbildung. Vergleichen Sie Präsenzkurse und kurze Online-Einheiten. Bewerten Sie beide und nennen Sie ein Beispiel.',
 'Présentez la formation professionnelle. Comparez cours en salle et courtes unités en ligne. Évaluez-les et donnez un exemple.',
 'Give a short talk on professional training. Compare classroom courses and short online units. Evaluate both and give an example.',
 'قدم عرضا عن التدريب المهني. قارن الدورات الحضورية والوحدات القصيرة عبر الإنترنت وقيّمهما واذكر مثالا.'),
},
7: {
 'topic':L('Kulturpass auf Probe','Pass culturel à l’essai','Cultural pass trial','تجربة البطاقة الثقافية'),
 'read':L('In Lindenstadt können Jugendliche zwischen 16 und 20 Jahren ab September einen Kulturpass beantragen. Er kostet zwölf Euro und gilt bis Dezember. Drei Theater und zwei Museen beteiligen sich. Für Sonderausstellungen ist zusätzlich eine Reservierung nötig. Die Stadt finanziert den Versuch aus dem Kulturbudget. Im Januar entscheidet der Gemeinderat über eine Verlängerung.',
 'À Lindenstadt, les jeunes de 16 à 20 ans peuvent demander un pass culturel dès septembre. Il coûte douze euros et vaut jusqu’en décembre. Trois théâtres et deux musées participent. Une réservation est nécessaire pour les expositions spéciales. La ville finance l’essai sur le budget culturel. Le conseil décidera en janvier.',
 'In Lindenstadt, people aged 16–20 can apply for a cultural pass from September. It costs twelve euros and runs until December. Three theatres and two museums participate. Special exhibitions require a reservation. The city funds the trial from its cultural budget. The council decides in January.',
 'في ليندنشتات يمكن للشباب من 16 إلى 20 عاما طلب بطاقة ثقافية من سبتمبر. تكلف 12 يورو وتسري حتى ديسمبر. تشارك ثلاثة مسارح ومتحفان. تلزم حجوزات للمعارض الخاصة. تمول المدينة التجربة من ميزانية الثقافة ويقرر المجلس في يناير تمديدها.'),
 'audio':L('Mitarbeiterin: Der Kulturpass gilt bis Ende Dezember. Für eine normale Ausstellung brauchen Sie keine Reservierung. Bei Sonderausstellungen buchen Sie bitte vorher einen Platz. Ob der Pass nächstes Jahr angeboten wird, entscheidet der Gemeinderat im Januar.',
 'Employée : le pass vaut jusqu’à fin décembre. Aucune réservation pour une exposition normale. Réservez pour les expositions spéciales. Le conseil décidera en janvier pour l’an prochain.',
 'Employee: The pass is valid until the end of December. No reservation is needed for a regular exhibition. Please book for special exhibitions. The council decides in January whether it returns next year.',
 'الموظفة: تسري البطاقة حتى نهاية ديسمبر. لا يلزم حجز للمعرض العادي. احجز مسبقا للمعارض الخاصة. يقرر المجلس في يناير إن كانت البطاقة ستعود العام المقبل.'),
 'reading':[
 (L('Wer kann den Pass beantragen?','Qui peut demander le pass ?','Who can apply?','من يستطيع طلب البطاقة؟'),[L('16- bis 20-Jährige','Les 16 à 20 ans','People aged 16–20','من 16 إلى 20 عاما'),L('Nur über 20-Jährige','Seulement les plus de 20 ans','Only those over 20','فقط من فوق 20 عاما'),L('Alle Kinder unter 16','Tous les moins de 16 ans','All under 16','كل من دون 16 عاما')],0,L('Die Altersgrenze liegt zwischen 16 und 20 Jahren.','La tranche est de 16 à 20 ans.','The age range is 16 to 20.','الفئة العمرية من 16 إلى 20 عاما.')),
 (L('Wann fällt eine Reservierung an?','Quand faut-il réserver ?','When must one book?','متى يلزم الحجز؟'),[L('Bei Sonderausstellungen','Pour les expositions spéciales','For special exhibitions','للمعارض الخاصة'),L('Bei jedem Theaterbesuch laut Text','Pour tout théâtre selon le texte','For every theatre visit according to the text','لكل زيارة مسرح حسب النص'),L('Beim Antrag','Lors de la demande','When applying','عند الطلب')],0,L('Der Text nennt eine Reservierung für Sonderausstellungen.','Le texte mentionne les expositions spéciales.','The text specifies special exhibitions.','يذكر النص المعارض الخاصة.')),
 (L('Wer entscheidet über die Verlängerung?','Qui décide du renouvellement ?','Who decides on renewal?','من يقرر التمديد؟'),[L('Der Gemeinderat','Le conseil municipal','The council','المجلس البلدي'),L('Die Museen allein','Les musées seuls','The museums alone','المتاحف وحدها'),L('Die Jugendlichen','Les jeunes','Young people','الشباب')],0,L('Der Gemeinderat entscheidet im Januar.','Le conseil décide en janvier.','The council decides in January.','يقرر المجلس في يناير.'))],
 'listen':[
 (L('Der Pass gilt bis Ende Dezember.','Le pass vaut jusqu’à fin décembre.','The pass is valid until the end of December.','تسري البطاقة حتى نهاية ديسمبر.'),True,L('Die Mitarbeiterin nennt Ende Dezember.','Elle indique fin décembre.','The employee says the end of December.','تذكر الموظفة نهاية ديسمبر.')),
 (L('Für normale Ausstellungen muss man reservieren.','Il faut réserver pour les expositions ordinaires.','Regular exhibitions require booking.','يلزم حجز للمعارض العادية.'),False,L('Nur Sonderausstellungen brauchen eine Reservierung.','Seules les expositions spéciales exigent une réservation.','Only special exhibitions require booking.','تلزم الحجوزات للمعارض الخاصة فقط.')),
 (L('Die Entscheidung fällt im Januar.','La décision sera prise en janvier.','The decision is made in January.','يتخذ القرار في يناير.'),True,L('Der Gemeinderat entscheidet im Januar.','Le conseil décide en janvier.','The council decides in January.','يقرر المجلس في يناير.'))],
 'write':L('Schreiben Sie einen Forumsbeitrag über Kulturpässe für Jugendliche. Begründen Sie Ihre Meinung, beschreiben Sie eine mögliche Hürde und schlagen Sie eine Lösung vor.',
 'Rédigez un message de forum sur les pass culturels pour les jeunes. Justifiez votre avis, décrivez un obstacle et proposez une solution.',
 'Write a forum post about cultural passes for young people. Justify your view, describe a barrier and suggest a solution.',
 'اكتب مشاركة عن البطاقات الثقافية للشباب. علل رأيك وصف عائقا واقترح حلا.'),
 'speak':L('Halten Sie einen kurzen Vortrag über öffentliche Kulturförderung. Vergleichen Sie vergünstigte Eintrittskarten und kostenlose Veranstaltungen.',
 'Présentez le soutien public à la culture. Comparez billets réduits et événements gratuits.',
 'Give a short talk on public arts funding. Compare discounted tickets and free events.',
 'قدم عرضا عن دعم الثقافة العامة. قارن التذاكر المخفضة والفعاليات المجانية.'),
},
8: {
 'topic':L('Wohnen auf Zeit','Logement temporaire','Temporary housing','السكن المؤقت'),
 'read':L('Die Wohnberatung in Neustadt vermittelt möblierte Zimmer an Praktikantinnen und Praktikanten. Ein Vertrag läuft mindestens drei und höchstens sechs Monate. Die Miete umfasst Heizung und Wasser, Internet wird gesondert berechnet. Bewerbungen sind nur online möglich. Wer bereits ein Zimmer hat, muss die Beratung informieren, damit das Angebot wieder freigegeben wird.',
 'Le service logement de Neustadt propose des chambres meublées aux stagiaires. Le contrat dure de trois à six mois. Chauffage et eau sont inclus, Internet est facturé séparément. Les candidatures se font en ligne uniquement. Il faut prévenir si l’on a déjà une chambre pour libérer l’offre.',
 'Neustadt housing advisers match interns with furnished rooms. Contracts last three to six months. Heating and water are included; internet is billed separately. Applications are online only. Applicants who find a room must inform the office so the offer can be released.',
 'يساعد مكتب السكن في نويشتات المتدربين في إيجاد غرف مفروشة. مدة العقد من ثلاثة إلى ستة أشهر. تشمل الأجرة التدفئة والماء ويحسب الإنترنت منفصلا. التقديم عبر الإنترنت فقط. يجب إبلاغ المكتب عند إيجاد غرفة لتحرير العرض.'),
 'audio':L('A: Ist Internet in der Miete enthalten?\nB: Nein, nur Heizung und Wasser. Internet zahlen Sie extra. Die Mindestmietdauer beträgt drei Monate.\nA: Ich brauche das Zimmer fünf Monate.\nB: Das ist möglich.',
 'A : Internet est-il compris ?\nB : Non, seulement chauffage et eau. Internet est en supplément. Le séjour minimum est de trois mois.\nA : Il me faut cinq mois.\nB : C’est possible.',
 'A: Is internet included?\nB: No, only heating and water. Internet costs extra. The minimum stay is three months.\nA: I need five months.\nB: That is possible.',
 'أ: هل الإنترنت مشمول؟\nب: لا، التدفئة والماء فقط. الإنترنت برسوم إضافية. الحد الأدنى ثلاثة أشهر.\nأ: أحتاج الغرفة خمسة أشهر.\nب: هذا ممكن.'),
 'reading':[
 (L('Wie lange kann der Vertrag höchstens laufen?','Quelle est la durée maximale ?','What is the maximum term?','ما أقصى مدة للعقد؟'),[L('Sechs Monate','Six mois','Six months','ستة أشهر'),L('Drei Monate','Trois mois','Three months','ثلاثة أشهر'),L('Zwölf Monate','Douze mois','Twelve months','اثنا عشر شهرا')],0,L('Der Vertrag läuft höchstens sechs Monate.','Le contrat dure au plus six mois.','The maximum is six months.','الحد الأقصى ستة أشهر.')),
 (L('Was kostet extra?','Quel service est en supplément ?','What costs extra?','ما الذي يدفع منفصلا؟'),[L('Internet','Internet','Internet','الإنترنت'),L('Heizung','Le chauffage','Heating','التدفئة'),L('Wasser','L’eau','Water','الماء')],0,L('Internet wird gesondert berechnet.','Internet est facturé séparément.','Internet is billed separately.','يحسب الإنترنت منفصلا.')),
 (L('Warum soll man ein gefundenes Zimmer melden?','Pourquoi signaler une chambre trouvée ?','Why report finding a room?','لماذا يبلغ عن إيجاد غرفة؟'),[L('Damit das Angebot freigegeben wird','Pour libérer l’offre','So the offer can be released','لتحرير العرض'),L('Damit die Miete sinkt','Pour réduire le loyer','To reduce rent','لتخفيض الأجرة'),L('Damit der Vertrag verlängert wird','Pour prolonger le contrat','To extend the contract','لتمديد العقد')],0,L('Die Beratung kann das Angebot dann freigeben.','Le bureau peut alors libérer l’offre.','The office can then release the offer.','يستطيع المكتب عندها تحرير العرض.'))],
 'listen':[
 (L('Internet wird extra bezahlt.','Internet est payé séparément.','Internet costs extra.','يدفع ثمن الإنترنت منفصلا.'),True,L('B sagt, dass Internet extra kostet.','B indique un supplément.','B says internet costs extra.','يقول ب إن الإنترنت إضافي.')),
 (L('Die Mindestmietdauer beträgt fünf Monate.','Le minimum est de cinq mois.','The minimum term is five months.','الحد الأدنى خمسة أشهر.'),False,L('Das Minimum sind drei Monate.','Le minimum est de trois mois.','The minimum is three months.','الحد الأدنى ثلاثة أشهر.')),
 (L('Fünf Monate sind möglich.','Cinq mois sont possibles.','Five months are possible.','خمسة أشهر ممكنة.'),True,L('B bestätigt die fünf Monate.','B confirme les cinq mois.','B confirms five months.','يؤكد ب إمكانية خمسة أشهر.'))],
 'write':L('Schreiben Sie einen Forumsbeitrag über möblierte Zimmer für Praktikanten. Begründen Sie Ihre Meinung, nennen Sie Vorteile und Nachteile und schlagen Sie eine faire Vertragsregel vor.',
 'Rédigez un message de forum sur les chambres meublées pour stagiaires. Justifiez votre avis, présentez les avantages et inconvénients et proposez une règle équitable.',
 'Write a forum post on furnished rooms for interns. Justify your view, discuss advantages and drawbacks and propose a fair contract rule.',
 'اكتب مشاركة عن الغرف المفروشة للمتدربين. علل رأيك واذكر المزايا والعيوب واقترح قاعدة عادلة للعقد.'),
 'speak':L('Vergleichen Sie befristete Zimmer und Wohngemeinschaften. Beschreiben Sie Ihre Kriterien und bewerten Sie beide Möglichkeiten.',
 'Comparez chambres à durée limitée et colocations. Décrivez vos critères et évaluez les deux possibilités.',
 'Compare short-term rooms and shared flats. Describe your criteria and assess both options.',
 'قارن الغرف المؤقتة والسكن المشترك. صف معاييرك وقيّم الخيارين.'),
},
9: {
 'topic':L('Leihgeräte im Quartier','Prêt de matériel de quartier','Neighbourhood equipment loans','إعارة المعدات في الحي'),
 'read':L('Im Nachbarschaftshaus West können Mitglieder seit Februar Werkzeuge ausleihen. Eine Jahresmitgliedschaft kostet 18 Euro. Große Geräte müssen zwei Tage vorher reserviert werden. Kleine Werkzeuge sind ohne Reservierung verfügbar, solange der Vorrat reicht. Die Leihfrist beträgt eine Woche. Bei Verspätung wird erst nach einer schriftlichen Erinnerung eine Gebühr erhoben.',
 'Depuis février, les membres de la maison de quartier Ouest peuvent emprunter des outils. L’adhésion annuelle coûte 18 euros. Les grands appareils se réservent deux jours avant. Les petits outils sont disponibles sans réservation selon le stock. Le prêt dure une semaine. Les frais de retard ne sont appliqués qu’après un rappel écrit.',
 'Members of West neighbourhood centre have been able to borrow tools since February. Annual membership costs 18 euros. Large devices must be reserved two days ahead. Small tools are available without booking while stocks last. Loans last a week. A fee is charged only after a written reminder.',
 'يمكن لأعضاء مركز حي الغرب استعارة الأدوات منذ فبراير. تكلف العضوية السنوية 18 يورو. تحجز الأجهزة الكبيرة قبل يومين. تتاح الأدوات الصغيرة دون حجز حسب المخزون. مدة الإعارة أسبوع ولا تفرض رسوم التأخير إلا بعد تذكير مكتوب.'),
 'audio':L('A: Ich brauche eine Bohrmaschine für Samstag. Kann ich sie spontan holen?\nB: Große Geräte reservieren Sie bitte zwei Tage vorher. Die Leihfrist beträgt eine Woche. Falls Sie später zurückkommen, schicken wir zunächst eine schriftliche Erinnerung.',
 'A : Il me faut une perceuse samedi. Puis-je la prendre sans prévenir ?\nB : Réservez les gros appareils deux jours avant. Le prêt dure une semaine. En cas de retard, nous envoyons d’abord un rappel écrit.',
 'A: I need a drill on Saturday. Can I collect it without booking?\nB: Reserve large devices two days ahead. Loans last a week. If you return it late, we first send a written reminder.',
 'أ: أحتاج مثقابا السبت. هل آخذه دون حجز؟\nب: احجز الأجهزة الكبيرة قبل يومين. الإعارة أسبوع. عند التأخير نرسل أولا تذكيرا مكتوبا.'),
 'reading':[
 (L('Was muss für große Geräte beachtet werden?','Que faut-il pour les gros appareils ?','What is required for large devices?','ما المطلوب للأجهزة الكبيرة؟'),[L('Zwei Tage vorher reservieren','Réserver deux jours avant','Book two days ahead','الحجز قبل يومين'),L('Eine Monatsfrist','Un mois de délai','A month’s notice','مهلة شهر'),L('Keine Mitgliedschaft','Aucune adhésion','No membership','دون عضوية')],0,L('Große Geräte müssen zwei Tage vorher reserviert werden.','Les gros appareils se réservent deux jours avant.','Large devices must be booked two days ahead.','تحجز الأجهزة الكبيرة قبل يومين.')),
 (L('Wie lange dauert die Ausleihe?','Combien dure le prêt ?','How long is the loan?','كم تدوم الإعارة؟'),[L('Eine Woche','Une semaine','One week','أسبوع'),L('Zwei Wochen','Deux semaines','Two weeks','أسبوعان'),L('Einen Monat','Un mois','One month','شهر')],0,L('Die Leihfrist beträgt eine Woche.','Le prêt dure une semaine.','The loan lasts a week.','مدة الإعارة أسبوع.')),
 (L('Wann wird eine Gebühr erhoben?','Quand facture-t-on des frais ?','When is a fee charged?','متى تفرض الرسوم؟'),[L('Nach schriftlicher Erinnerung','Après un rappel écrit','After a written reminder','بعد تذكير مكتوب'),L('Sofort bei Verspätung','Dès le retard','Immediately when late','فورا عند التأخير'),L('Bei jeder Ausleihe','À chaque prêt','On every loan','عند كل إعارة')],0,L('Eine Gebühr folgt erst auf die schriftliche Erinnerung.','Les frais suivent le rappel écrit.','The fee follows a written reminder.','تفرض الرسوم بعد التذكير المكتوب.'))],
 'listen':[
 (L('Für die Bohrmaschine ist eine Reservierung vorgesehen.','La perceuse doit être réservée.','The drill should be booked.','ينبغي حجز المثقاب.'),True,L('B bittet um Reservierung für große Geräte.','B demande de réserver les gros appareils.','B asks for large devices to be booked.','يطلب ب حجز الأجهزة الكبيرة.')),
 (L('Die Leihfrist beträgt zwei Wochen.','Le prêt dure deux semaines.','The loan lasts two weeks.','تدوم الإعارة أسبوعين.'),False,L('B nennt eine Woche.','B indique une semaine.','B says one week.','يذكر ب أسبوعا واحدا.')),
 (L('Zuerst kommt eine schriftliche Erinnerung.','Un rappel écrit est envoyé d’abord.','A written reminder comes first.','يأتي تذكير مكتوب أولا.'),True,L('B nennt zuerst die schriftliche Erinnerung.','B mentionne d’abord le rappel écrit.','B mentions a written reminder first.','يذكر ب التذكير المكتوب أولا.'))],
 'write':L('Schreiben Sie einen Forumsbeitrag über gemeinsame Werkzeugverleihe. Begründen Sie Ihre Meinung, vergleichen Sie Ausleihen und Kaufen und schlagen Sie eine Regel für beschädigte Geräte vor.',
 'Rédigez un message de forum sur le prêt d’outils. Justifiez votre avis, comparez prêt et achat et proposez une règle pour les appareils endommagés.',
 'Write a forum post on shared tool libraries. Give your view, compare borrowing and buying, and suggest a rule for damaged tools.',
 'اكتب مشاركة عن إعارة الأدوات. علل رأيك وقارن الاستعارة والشراء واقترح قاعدة للأدوات التالفة.'),
 'speak':L('Vergleichen Sie das Ausleihen und Kaufen von Werkzeugen. Nennen Sie Vor- und Nachteile und bewerten Sie die Möglichkeiten.',
 'Comparez le prêt et l’achat d’outils. Présentez et évaluez avantages et inconvénients.',
 'Compare borrowing and buying tools. Give advantages and disadvantages and assess both.',
 'قارن استعارة الأدوات وشراءها. اذكر المزايا والعيوب وقيّم الخيارين.')},
10: {
 'topic':L('Betriebliche Mittagspause','Pause déjeuner au travail','Workplace lunch breaks','استراحة الغداء في العمل'),
 'read':L('Die Kantine der Firma Morgenrot testet ab August ein neues Buchungssystem. Beschäftigte reservieren ihr Mittagessen bis zehn Uhr über das Intranet. Ohne Reservierung gibt es weiterhin ein kleines Tagesangebot. Die Leitung will dadurch besser planen und Lebensmittelabfälle reduzieren. Der Preis für das Hauptgericht bleibt unverändert. Nach acht Wochen werden die Mitarbeitenden befragt.',
 'La cantine de Morgenrot teste dès août un système de réservation. Les salariés réservent avant 10 h sur l’intranet. Sans réservation, une petite offre du jour reste disponible. La direction veut mieux planifier et réduire les déchets. Le prix du plat principal ne change pas. Une enquête suivra après huit semaines.',
 'Morgenrot’s canteen trials a booking system from August. Staff reserve lunch on the intranet by 10 am. Without a booking a small daily selection remains available. Management aims to plan better and reduce food waste. The main dish price stays the same. Staff will be surveyed after eight weeks.',
 'تجرب مقصف شركة مورغنروت نظام حجز منذ أغسطس. يحجز الموظفون الغداء عبر الشبكة الداخلية قبل العاشرة. تبقى قائمة صغيرة دون حجز. تهدف الإدارة لتحسين التخطيط وتقليل الهدر. لا يتغير سعر الطبق الرئيسي. يستطلع الموظفون بعد ثمانية أسابيع.'),
 'audio':L('Durchsage: Ab August können Sie Ihr Mittagessen bis zehn Uhr im Intranet reservieren. Ohne Buchung bieten wir weiterhin eine kleine Auswahl an. Die Preise für das Hauptgericht ändern sich nicht. Nach acht Wochen möchten wir Ihre Meinung hören.',
 'Annonce : dès août, réservez votre repas sur l’intranet avant 10 h. Sans réservation, un petit choix reste disponible. Le prix du plat principal ne change pas. Après huit semaines, nous demanderons votre avis.',
 'Announcement: From August reserve lunch on the intranet by 10 am. Without a booking there will still be a small selection. Main dish prices remain unchanged. After eight weeks we will ask for your views.',
 'إعلان: من أغسطس احجز غداءك عبر الشبكة الداخلية قبل العاشرة. يبقى خيار صغير دون حجز. لا يتغير سعر الطبق الرئيسي. بعد ثمانية أسابيع نطلب رأيكم.'),
 'reading':[
 (L('Bis wann wird reserviert?','Avant quelle heure réserve-t-on ?','By when must one book?','حتى متى يحجز الغداء؟'),[L('Bis zehn Uhr','Avant 10 h','By 10 am','قبل العاشرة'),L('Bis zwölf Uhr','Avant midi','By noon','قبل الظهر'),L('Bis zum Vorabend','La veille','The night before','مساء اليوم السابق')],0,L('Die Frist endet um zehn Uhr.','Le délai se termine à 10 h.','The deadline is 10 am.','تنتهي المهلة في العاشرة.')),
 (L('Was erhält man ohne Reservierung?','Que reste-t-il sans réservation ?','What is available without booking?','ماذا يتاح دون حجز؟'),[L('Ein kleines Tagesangebot','Une petite offre du jour','A small daily selection','قائمة يومية صغيرة'),L('Gar kein Essen','Aucun repas','No food','لا طعام'),L('Nur Getränke','Seulement des boissons','Only drinks','المشروبات فقط')],0,L('Es gibt weiterhin ein kleines Tagesangebot.','Une petite offre du jour reste disponible.','A small daily selection remains available.','تبقى قائمة يومية صغيرة.')),
 (L('Was geschieht nach acht Wochen?','Que se passe-t-il après huit semaines ?','What happens after eight weeks?','ماذا يحدث بعد ثمانية أسابيع؟'),[L('Eine Mitarbeiterbefragung','Une enquête auprès du personnel','A staff survey','استطلاع الموظفين'),L('Eine Preiserhöhung','Une hausse des prix','A price rise','زيادة الأسعار'),L('Die Kantine schließt','La cantine ferme','The canteen closes','إغلاق المقصف')],0,L('Die Mitarbeitenden werden befragt.','Le personnel sera interrogé.','Staff will be surveyed.','يستطلع الموظفون.'))],
 'listen':[
 (L('Die Buchung ist bis zehn Uhr möglich.','La réservation est possible jusqu’à 10 h.','Booking is possible until 10 am.','الحجز ممكن حتى العاشرة.'),True,L('Die Durchsage nennt zehn Uhr.','L’annonce indique 10 h.','The announcement says 10 am.','يذكر الإعلان العاشرة.')),
 (L('Ohne Buchung gibt es kein Essen.','Sans réservation, aucun repas.','Without a booking there is no food.','لا طعام دون حجز.'),False,L('Eine kleine Auswahl bleibt verfügbar.','Un petit choix reste disponible.','A small selection remains available.','يبقى خيار صغير متاحا.')),
 (L('Das Hauptgericht wird teurer.','Le plat principal devient plus cher.','The main dish becomes more expensive.','يرتفع سعر الطبق الرئيسي.'),False,L('Der Preis ändert sich nicht.','Le prix ne change pas.','The price does not change.','لا يتغير السعر.'))],
 'write':L('Schreiben Sie einen Forumsbeitrag über digitale Essensbestellungen am Arbeitsplatz. Begründen Sie Ihre Meinung, nennen Sie einen Nachteil und schlagen Sie eine Alternative vor.',
 'Rédigez un message de forum sur les commandes numériques au travail. Justifiez votre avis, citez un inconvénient et proposez une alternative.',
 'Write a forum post on digital meal ordering at work. Justify your view, name a drawback and suggest an alternative.',
 'اكتب مشاركة عن طلب الطعام رقميا في العمل. علل رأيك واذكر عيبا واقترح بديلا.'),
 'speak':L('Diskutieren Sie die Aussage: Kantinen sollten täglich ein vegetarisches Hauptgericht anbieten. Begründen Sie Ihren Standpunkt und reagieren Sie auf Einwände.',
 'Discutez de cette idée : les cantines devraient proposer chaque jour un plat végétarien. Justifiez votre position et répondez aux objections.',
 'Discuss whether canteens should offer a vegetarian main dish daily. Justify your position and respond to objections.',
 'ناقش فكرة تقديم طبق نباتي رئيسي يوميا في المقاصف. علل موقفك ورد على الاعتراضات.')},
}

# Additional task prompts are authored for each model and certification.
EXTRA = {
 4: [
  L('Sie haben einen Bauantrag online gestellt. Schreiben Sie an das Bürgerbüro: Bitten Sie um Bestätigung, nennen Sie die Vorgangsnummer und fragen Sie nach dem weiteren Ablauf.',
    'Vous avez déposé une demande en ligne. Écrivez au bureau municipal : demandez confirmation, indiquez le numéro et renseignez-vous sur la suite.',
    'You filed an online building application. Email the municipal office: request confirmation, give the reference and ask about next steps.',
    'قدمت طلب بناء إلكترونيا. اكتب للمكتب البلدي طالبا تأكيدا واذكر رقم المعاملة واسأل عن الخطوات التالية.'),
  L('Diskutieren Sie, ob persönliche Beratung bei Behörden weiterhin angeboten werden muss. Reagieren Sie auf den Einwand, sie sei zu teuer.',
    'Discutez du maintien du conseil en personne dans les administrations. Répondez à l’objection du coût.',
    'Discuss whether public offices should retain in-person advice. Respond to the objection that it costs too much.',
    'ناقش ضرورة استمرار الاستشارة الحضورية في الإدارات ورد على اعتراض ارتفاع التكلفة.')],
 5: [
  L('Sie betreiben ein Café. Schreiben Sie an einen Partnerbetrieb: Schlagen Sie eine gemeinsame Rückgabestelle vor, erklären Sie die Vorteile und bitten Sie um einen Gesprächstermin.',
    'Vous gérez un café. Proposez à un partenaire un point de retour commun, expliquez les avantages et demandez un rendez-vous.',
    'You run a café. Propose a shared return point to a partner business, explain benefits and request a meeting.',
    'تدير مقهى. اقترح على شريك نقطة إرجاع مشتركة واشرح الفوائد واطلب موعدا.'),
  L('Diskutieren Sie, ob für Einwegbecher ein zusätzlicher Preis erhoben werden sollte. Gehen Sie auf die Situation kleiner Cafés ein.',
    'Discutez d’un supplément pour les gobelets jetables en tenant compte des petits cafés.',
    'Discuss a surcharge for disposable cups, considering the situation of small cafés.',
    'ناقش فرض رسم إضافي على الأكواب أحادية الاستخدام وراع وضع المقاهي الصغيرة.')],
 6: [
  L('Sie können an einer geplanten Schulung nicht teilnehmen. Schreiben Sie der Teamleitung, erklären Sie den Grund, schlagen Sie einen Ersatztermin vor und bitten Sie um Rückmeldung.',
    'Vous ne pouvez pas suivre une formation. Expliquez pourquoi au responsable, proposez une autre date et demandez une réponse.',
    'You cannot attend a training session. Explain why to your team lead, propose another date and request a reply.',
    'لا تستطيع حضور تدريب. اشرح السبب للمسؤول واقترح موعدا بديلا واطلب الرد.'),
  L('Planen Sie gemeinsam eine Schulung für Schichtkräfte. Einigen Sie sich auf zwei Termine, die Dauer und die Information des Teams.',
    'Organisez ensemble une formation pour les équipes postées. Choisissez deux dates, la durée et la communication.',
    'Plan training for shift workers together. Agree on two dates, duration and how to inform the team.',
    'خططا معا لتدريب موظفي المناوبات. اتفقا على موعدين والمدة وكيفية إبلاغ الفريق.')],
 7: [
  L('Sie möchten mit einer Jugendgruppe ein Museum besuchen. Fragen Sie die Stadt nach Gruppenreservierung, Kosten und verfügbaren Terminen.',
    'Vous souhaitez visiter un musée avec des jeunes. Interrogez la ville sur les réservations de groupe, les coûts et les dates.',
    'You want to visit a museum with a youth group. Ask the city about group booking, costs and dates.',
    'تريد زيارة متحف مع مجموعة شباب. اسأل البلدية عن حجز المجموعة والتكاليف والمواعيد.'),
  L('Diskutieren Sie, ob Kulturpässe für Jugendliche kostenlos sein sollten. Berücksichtigen Sie das Budget der Stadt.',
    'Discutez de la gratuité des pass culturels pour les jeunes en tenant compte du budget municipal.',
    'Discuss whether youth cultural passes should be free, considering the city budget.',
    'ناقش مجانية البطاقة الثقافية للشباب مع مراعاة ميزانية المدينة.')],
 8: [
  L('Sie suchen ein möbliertes Zimmer für vier Monate. Schreiben Sie der Wohnberatung, nennen Sie Ihren Zeitraum und fragen Sie nach Nebenkosten und Besichtigung.',
    'Vous cherchez une chambre meublée pour quatre mois. Indiquez les dates au service logement et demandez les charges et une visite.',
    'You need a furnished room for four months. Tell the housing office your dates and ask about extra costs and a viewing.',
    'تبحث عن غرفة مفروشة لأربعة أشهر. اذكر المدة لمكتب السكن واسأل عن التكاليف الإضافية والمعاينة.'),
  L('Diskutieren Sie, ob befristete Mietverträge für Praktikanten sinnvoll sind. Berücksichtigen Sie Planungssicherheit und Flexibilität.',
    'Discutez de l’intérêt des baux courts pour les stagiaires, entre sécurité et flexibilité.',
    'Discuss whether fixed-term leases suit interns, considering certainty and flexibility.',
    'ناقش جدوى عقود الإيجار المحددة للمتدربين مع مراعاة الاستقرار والمرونة.')],
 9: [
  L('Sie möchten Mitglied im Nachbarschaftshaus werden. Fragen Sie nach der Anmeldung und schlagen Sie einen Termin zur Einführung in die Geräte vor.',
    'Vous souhaitez adhérer à la maison de quartier. Demandez comment s’inscrire et proposez une séance de prise en main.',
    'You want to join the neighbourhood centre. Ask how to register and suggest a time for equipment training.',
    'تريد الانضمام لمركز الحي. اسأل عن التسجيل واقترح موعدا للتعريف بالمعدات.'),
  L('Planen Sie gemeinsam einen Reparaturtag im Nachbarschaftshaus. Einigen Sie sich auf Termin, Werkzeuge, Betreuung und Kosten.',
    'Organisez ensemble une journée réparation. Décidez de la date, des outils, de l’encadrement et des coûts.',
    'Plan a repair day at the neighbourhood centre. Agree on timing, tools, supervision and costs.',
    'خططا ليوم إصلاح في مركز الحي. اتفقا على الموعد والأدوات والإشراف والتكاليف.')],
 10: [
  L('Sie leiten ein Team. Schreiben Sie der Kantine, weil Ihre Gruppe am Freitag später zu Mittag isst. Fragen Sie nach einer Reservierungsmöglichkeit.',
    'Vous dirigez une équipe qui déjeunera plus tard vendredi. Écrivez à la cantine et demandez une possibilité de réservation.',
    'You lead a team that will eat late on Friday. Write to the canteen and ask about reserving meals.',
    'تقود فريقا سيتغدى متأخرا الجمعة. اكتب للمقصف واسأل عن إمكانية الحجز.'),
  L('Diskutieren Sie, ob Mittagessen am Arbeitsplatz vorbestellt werden sollte. Gehen Sie auf Planbarkeit und spontane Entscheidungen ein.',
    'Discutez de la réservation des repas au travail en considérant la planification et les choix spontanés.',
    'Discuss advance lunch ordering at work, including planning and spontaneous choices.',
    'ناقش الحجز المسبق للغداء في العمل مع مراعاة التخطيط والقرارات العفوية.')],
}

def build():
    for model, data in SETS.items():
        cat = {p:{} for p in ('goethe','oesd','telc')}
        for provider in cat:
            # Partial exercises, not complete mock examinations.
            title = {'goethe':'Teil 3 · Detailverstehen', 'oesd':'Aufgabe 1 · Textverständnis',
                     'telc':'Teil 2 · Detailverstehen'}[provider]
            add(cat,provider,model,'lesen',title,h.READ,
                [item(*q) for q in data['reading']],texts=[('Lesetext',data['read'])])
            listening=[]
            for prompt,correct,why in data['listen']:
                listening.append(item(prompt,h.TF,0 if correct else 1,why))
            add(cat,provider,model,'hoeren',
                {'goethe':'Teil 1 · Kurztext', 'oesd':'Aufgabe 1 · Radiosendung',
                 'telc':'Teil 3 · Selektives Hören'}[provider],
                h.LISTEN,listening,audio=data['audio'],listens=2 if provider=='oesd' else 1)
            if provider=='goethe':
                add(cat,provider,model,'schreiben','Teil 1 · Forumsbeitrag',h.WRITE,[task(data['write'],'text')])
                add(cat,provider,model,'schreiben','Teil 2 · Nachricht',h.WRITE,[task(EXTRA[model][0],'text')])
                add(cat,provider,model,'sprechen','Teil 1 · Vortrag',h.SPEAK,[task(data['speak'],'audio')])
                add(cat,provider,model,'sprechen','Teil 2 · Diskussion',h.SPEAK,[task(EXTRA[model][1],'audio')])
            elif provider=='oesd':
                add(cat,provider,model,'schreiben','Aufgabe 1 · Formelles E-Mail',h.WRITE,[task(EXTRA[model][0],'text')])
                add(cat,provider,model,'schreiben','Aufgabe 2 · Stellungnahme',h.WRITE,[task(data['write'],'text')])
                add(cat,provider,model,'sprechen','Aufgabe 1 · Informationsgespräch',h.SPEAK,[task(EXTRA[model][0],'audio')])
                add(cat,provider,model,'sprechen','Aufgabe 2 · Bildbesprechung',h.SPEAK,[task(h.L('Beschreiben Sie eine typische Szene zum Thema '+data['topic']['de']+'. Erläutern Sie mögliche Ursachen und Folgen.',
                    'Décrivez une scène typique sur '+data['topic']['fr']+'. Expliquez les causes et conséquences possibles.',
                    'Describe a typical scene about '+data['topic']['en']+'. Explain possible causes and consequences.',
                    'صف مشهدا نموذجيا حول '+data['topic']['ar']+' واشرح الأسباب والنتائج المحتملة.'),'audio')])
                add(cat,provider,model,'sprechen','Aufgabe 3 · Diskussion',h.SPEAK,[task(EXTRA[model][1],'audio')])
            else:
                email = h.L('Schreiben Sie eine halbformelle E-Mail an die zuständige Stelle. Beziehen Sie sich auf das Thema „'+data['topic']['de']+'“. Erklären Sie Ihr Anliegen, machen Sie einen konkreten Vorschlag und bitten Sie um Rückmeldung.',
                    'Écrivez un courriel semi-formel au service concerné sur « '+data['topic']['fr']+' ». Expliquez votre demande, proposez une solution et demandez une réponse.',
                    'Write a semi-formal email to the relevant office about “'+data['topic']['en']+'”. Explain your request, make a concrete suggestion and ask for a reply.',
                    'اكتب رسالة شبه رسمية للجهة المعنية حول «'+data['topic']['ar']+'». اشرح طلبك وقدم اقتراحا محددا واطلب الرد.')
                add(cat,provider,model,'schreiben','Schriftlicher Ausdruck · E-Mail',h.WRITE,[task(email,'text')])
                planning = h.L('Planen Sie mit Ihrem Partner eine Informationsveranstaltung zum Thema „'+data['topic']['de']+'“. Einigen Sie sich auf Termin, Ort, Kosten und Aufgaben.',
                    'Organisez à deux une réunion d’information sur « '+data['topic']['fr']+' ». Décidez de la date, du lieu, des coûts et des tâches.',
                    'Plan an information event together on “'+data['topic']['en']+'”. Agree on time, venue, costs and responsibilities.',
                    'خططا معا لفعالية معلومات حول «'+data['topic']['ar']+'». اتفقا على الموعد والمكان والتكاليف والمهام.')
                add(cat,provider,model,'sprechen','Teil 1 · Erfahrungen',h.SPEAK,[task(data['speak'],'audio')])
                add(cat,provider,model,'sprechen','Teil 2 · Diskussion',h.SPEAK,[task(EXTRA[model][1],'audio')])
                add(cat,provider,model,'sprechen','Teil 3 · Gemeinsam planen',h.SPEAK,[task(planning,'audio')])
                grammar = h.L('Die Leitung verlangt, dass alle den Vorschlag bis Freitag ___ .','La direction demande que tous ___ la proposition avant vendredi.','Management requires everyone to ___ the proposal by Friday.','تطلب الإدارة أن ___ الجميع الاقتراح بحلول الجمعة.')
                why = h.L('Im dass-Satz steht das konjugierte Verb abgeben am Ende.','Dans la subordonnée dass, le verbe conjugué abgeben est à la fin.','In the dass clause the conjugated verb abgeben comes last.','في جملة dass يأتي الفعل المصرف abgeben في النهاية.')
                opts=[h.L('abgeben','remettent','submit','يسلموا'),h.L('abzugeben','à remettre','to submit','تسليم'),h.L('abgegeben','remis','submitted','سلم')]
                add(cat,provider,model,'sprachbausteine','Teil 1 · Grammatik',h.READ,[item(grammar,opts,0,why)])
                lex = h.L('Wir müssen die Kosten in ___ ziehen.','Nous devons tenir compte des coûts.','We must take costs into account.','يجب مراعاة التكاليف.')
                opts=[h.L('Betracht','considération','account','الاعتبار'),h.L('Ordnung','ordre','order','الترتيب'),h.L('Kraft','vigueur','force','القوة')]
                why=h.L('Die feste Verbindung lautet in Betracht ziehen.','La locution est in Betracht ziehen.','The fixed expression is in Betracht ziehen.','التعبير الثابت هو in Betracht ziehen.')
                add(cat,provider,model,'sprachbausteine','Teil 2 · Lexik',h.READ,[item(lex,opts,0,why)])
        # Rotate closed answers deterministically, keeping all translations aligned.
        for pi, modules in enumerate(cat.values()):
            for skill, content in modules.items():
                for part in content['parts']:
                    for qi,q in enumerate(part['questions']):
                        if 'answer' not in q: continue
                        n=len(q['options']); shift=(model+qi+pi)%n
                        if not shift: continue
                        q['options']=q['options'][shift:]+q['options'][:shift]
                        q['answer']=(q['answer']-shift)%n
                        for tr in q['translations'].values():
                            o=tr['options'];tr['options']=o[shift:]+o[:shift]
        root.joinpath(f'b2-m{model:02}.json').write_text(json.dumps(cat,ensure_ascii=False,indent=2)+'\n')

if __name__ == '__main__':
    build()
