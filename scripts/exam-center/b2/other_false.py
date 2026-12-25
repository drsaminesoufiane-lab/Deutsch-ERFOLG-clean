"""Contrasting claims for listening. Each row contradicts facts 2, 4, 6."""
DATA={
'oesd':[
"""Auch ungeprüfte Ziegel werden angenommen.|Les briques non contrôlées sont aussi acceptées.|Untested bricks are also accepted.|تقبل الطوب غير المفحوصة أيضا.
Holz und Ziegel lagern zusammen.|Le bois et les briques sont stockés ensemble.|Wood and bricks are stored together.|يخزن الخشب والطوب معا.
Ein zweites Lager ist erst für den Winter geplant.|Un second dépôt est prévu seulement en hiver.|A second depot is planned only for winter.|المستودع الثاني مقرر للشتاء فقط.""",
"""Die Führung beginnt erst um zwölf Uhr.|La visite commence à midi.|The tour starts at noon.|تبدأ الجولة ظهرا.
Audiodeskription ist nicht verfügbar.|L’audiodescription est indisponible.|Audio description is unavailable.|الوصف الصوتي غير متاح.
Der nächste Termin ist am Donnerstag.|Le prochain rendez-vous est jeudi.|The next tour is Thursday.|الجولة التالية الخميس.""",
"""Die Temperatur wird nur einmal täglich erfasst.|La température est relevée une fois par jour seulement.|Temperature is recorded only once a day.|تسجل الحرارة مرة واحدة يوميا فقط.
Lieferungen sind bis zehn Uhr möglich.|Les livraisons sont possibles jusqu’à dix heures.|Deliveries are possible until ten.|التسليم ممكن حتى العاشرة.
Die Stromkosten werden zu gleichen Teilen verteilt.|Les frais sont partagés à parts égales.|Electricity costs are split equally.|تقسم تكاليف الكهرباء بالتساوي.""",
"""Geigen können zurzeit noch ausgeliehen werden.|Des violons sont encore disponibles.|Violins are still available.|ما زال بالإمكان استعارة الكمان.
Eine Versicherung ist freiwillig.|L’assurance est facultative.|Insurance is optional.|التأمين اختياري.
Defekte werden erst nach der Rückgabe erfasst.|Les défauts sont relevés après le retour.|Faults are recorded only after return.|تسجل العيوب بعد الإرجاع فقط.""",
"""Das Labor misst ausschließlich die Wassertemperatur.|Le laboratoire mesure uniquement la température.|The lab measures only water temperature.|يقيس المختبر الحرارة فقط.
Die Ergebnisse erscheinen wöchentlich.|Les résultats paraissent chaque semaine.|Results are published weekly.|تنشر النتائج أسبوعيا.
Die Freiwilligen bezahlen die Laborarbeit.|Les bénévoles paient le laboratoire.|Volunteers pay for the lab work.|يدفع المتطوعون تكلفة المختبر.""",
"""Ein Fahrer übernimmt allein die Strecke.|Un seul chauffeur fait le trajet.|One driver covers the route alone.|يقوم سائق واحد بالمسار كله.
Die Temperatur wird nur beim Start notiert.|La température est notée seulement au départ.|Temperature is noted only at departure.|تسجل الحرارة عند الانطلاق فقط.
Bei Schnee fällt die Zustellung aus.|En cas de neige, la livraison est annulée.|Delivery is cancelled in snow.|يلغى التسليم عند الثلج.""",
"""Die Übersetzung wird erst nach der Premiere geprüft.|La traduction est vérifiée après la première.|Translation is checked after opening night.|تراجع الترجمة بعد العرض الأول.
Gedruckte Hefte liegen nur am Ausgang.|Les brochures sont à la sortie uniquement.|Printed booklets are only at the exit.|الكتيبات عند المخرج فقط.
Die Besucher bezahlen die Programme selbst.|Les visiteurs paient eux-mêmes les programmes.|Visitors pay for the programmes themselves.|يدفع الزوار ثمن البرامج بأنفسهم.""",
"""Die Werkstatt prüft zuerst die Beleuchtung.|L’atelier vérifie d’abord l’éclairage.|The workshop checks lights first.|تفحص الورشة الإضاءة أولا.
Die Reparatur dauert meistens eine Woche.|La réparation dure généralement une semaine.|Repairs usually take a week.|يستغرق الإصلاح عادة أسبوعا.
Die Schadensdaten bleiben personenbezogen.|Les données restent nominatives.|Damage data retain personal identifiers.|تبقى بيانات الأضرار شخصية.""",
"""Jede Abschrift prüft nur eine Fachkraft.|Une seule personne vérifie chaque transcription.|Only one specialist checks each transcript.|يراجع كل نسخة مختص واحد.
Private Namen sind sofort öffentlich.|Les noms privés sont immédiatement publics.|Private names are public immediately.|تنشر الأسماء الخاصة فورا.
Ein Beirat ist an der Freigabe nicht beteiligt.|Le conseil ne participe pas aux autorisations.|The board does not review release decisions.|لا يشارك المجلس في قرارات الإتاحة.""",
"""Tandems treffen sich jeden Dienstag.|Les tandems se retrouvent le mardi.|Tandems meet on Tuesdays.|تلتقي الثنائيات الثلاثاء.
Fehlzeiten werden öffentlich ausgehängt.|Les absences sont affichées publiquement.|Absences are posted publicly.|يعلن الغياب للجميع.
Die Teilnahme ist verpflichtend.|La participation est obligatoire.|Participation is compulsory.|المشاركة إلزامية."""
],
'telc':[
"""Die Leihgebühr beträgt zehn Euro pro Tag.|Le tarif est de dix euros par jour.|The fee is ten euros per day.|الرسم عشرة يورو يوميا.
Ein Ausweis ist nicht erforderlich.|Aucune pièce d’identité n’est nécessaire.|No ID is required.|لا تطلب هوية.
Schäden werden erst nachträglich allein dokumentiert.|Les dégâts sont ensuite notés par une seule personne.|Damage is documented later by one person.|توثق الأضرار لاحقا بشكل فردي.""",
"""Zehn Betriebe nehmen teil.|Dix entreprises participent.|Ten firms take part.|تشارك عشر شركات.
Schulklassen können ohne Anmeldung kommen.|Les classes peuvent venir sans inscription.|Classes may come without registering.|يمكن للصفوف الحضور دون تسجيل.
Die Messe endet um siebzehn Uhr.|Le salon finit à dix-sept heures.|The fair ends at five p.m.|ينتهي المعرض الخامسة مساء.""",
"""Der Versand erfolgt noch am selben Tag.|L’envoi a lieu le jour même.|Shipping takes place the same day.|يشحن في اليوم نفسه.
Die Kisten sind im Warenpreis enthalten.|Les caisses sont comprises dans le prix.|Crates are included in the price.|الصناديق مشمولة بالسعر.
Reklamationen gehen an die Buchhaltung.|Les réclamations vont à la comptabilité.|Complaints go to accounting.|ترسل الشكاوى للمحاسبة.""",
"""Pro Gruppe sind vier Stunden möglich.|Chaque groupe dispose de quatre heures.|Each group can use four hours.|لكل مجموعة أربع ساعات.
Technik ist ohne Zusatzbuchung enthalten.|Le matériel est compris sans réservation séparée.|Equipment is included without booking.|المعدات مشمولة دون حجز منفصل.
Vereine erhalten keinen Rabatt.|Les associations n’ont aucune réduction.|Clubs receive no discount.|لا تحصل الجمعيات على خصم.""",
"""Mechaniker prüfen nur die Reifen.|Les mécaniciens vérifient seulement les pneus.|Mechanics check only tyres.|يفحص الميكانيكيون الإطارات فقط.
Schüler bringen ihr Rad nach Schulschluss.|Les élèves apportent le vélo après les cours.|Pupils bring bikes after school.|يحضر الطلاب الدراجات بعد الدوام.
Ein Prüfzettel bleibt ausschließlich in der Werkstatt.|La fiche reste uniquement à l’atelier.|The checklist stays only at the workshop.|تبقى ورقة الفحص في الورشة فقط.""",
"""Eine telefonische Buchung ist nicht mehr möglich.|La réservation par téléphone est impossible.|Phone booking is no longer possible.|لم يعد الحجز هاتفيا ممكنا.
Stornierungen sind nur am Schalter möglich.|Les annulations se font uniquement au guichet.|Cancellations are only possible at the desk.|الإلغاء عند الشباك فقط.
Freie Termine bleiben gesperrt.|Les créneaux libres restent bloqués.|Free slots remain blocked.|تبقى المواعيد الشاغرة محجوبة.""",
"""Die Schicht startet um sieben Uhr.|Le service commence à sept heures.|The shift starts at seven.|تبدأ المناوبة السابعة.
Pausen sind nur draußen möglich.|Les pauses se font dehors uniquement.|Breaks are outdoors only.|الاستراحات في الخارج فقط.
Die Abrechnung erfolgt montags.|Le paiement se fait le lundi.|Pay is calculated on Mondays.|تتم المحاسبة الاثنين.""",
"""Unterricht ist dienstags um fünfzehn Uhr.|Le cours a lieu mardi à quinze heures.|Classes are on Tuesdays at three.|الدرس الثلاثاء الثالثة.
Material wird nur gedruckt ausgegeben.|Les supports sont uniquement imprimés.|Materials are only printed.|توزع المواد مطبوعة فقط.
Am Ende entfällt das Gespräch.|Il n’y a pas d’entretien final.|There is no final conversation.|لا تجرى مقابلة ختامية.""",
"""Die Vorführung beginnt um zwanzig Uhr.|La séance commence à vingt heures.|The screening starts at eight p.m.|يبدأ العرض الثامنة مساء.
Mitglieder wählen Filme nur vor Ort.|Les membres choisissent les films sur place seulement.|Members choose films only in person.|يختار الأعضاء الأفلام حضوريا فقط.
Gäste zahlen keinen Eintritt.|Les invités entrent gratuitement.|Guests enter free.|يدخل الضيوف مجانا.""",
"""Bahnfahrten buchen alle Mitarbeitenden selbst.|Chacun réserve son train soi-même.|Staff book their own rail trips.|يحجز الموظفون القطار بأنفسهم.
Belege werden nur auf Papier eingereicht.|Les reçus sont remis sur papier uniquement.|Receipts are submitted on paper only.|تقدم الإيصالات ورقيا فقط.
Die Abrechnung dauert mindestens zwanzig Tage.|Le décompte prend au moins vingt jours.|Settlement takes at least twenty days.|تستغرق التسوية عشرين يوما على الأقل."""
]}
def load():
 return {k:[[dict(zip(('de','fr','en','ar'),line.split('|'))) for line in block.splitlines()] for block in blocks] for k,blocks in DATA.items()}
