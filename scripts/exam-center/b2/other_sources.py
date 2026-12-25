"""Original multilingual source cards for ÖSD and telc B2. Each paper has its own topic."""
def L(s):
 d=dict(zip(('de','fr','en','ar'),s.split('|')))
 assert len(d)==4,s
 return d
# Topic, six facts, four rules and seven positions. Separate cards for each provider.
DATA=[
"""Wiederverwendung von Baustoffen|Réemploi des matériaux|Reuse of building materials|إعادة استخدام مواد البناء
Das städtische Lager öffnet dienstags.|Le dépôt ouvre le mardi.|The depot opens on Tuesdays.|يفتح المستودع الثلاثاء.
Nur geprüfte Ziegel werden angenommen.|Seules les briques contrôlées sont acceptées.|Only tested bricks are accepted.|تقبل الطوب المفحوصة فقط.
Die Abholung muss online gebucht werden.|Le retrait se réserve en ligne.|Collection must be booked online.|يحجز الاستلام عبر الإنترنت.
Holz wird getrennt gelagert.|Le bois est stocké séparément.|Wood is stored separately.|يخزن الخشب منفصلا.
Der Transport kostet fünfzehn Euro.|Le transport coûte quinze euros.|Transport costs fifteen euros.|يكلف النقل خمسة عشر يورو.
Im Herbst wird ein zweites Lager eröffnet.|Un second dépôt ouvrira à l’automne.|A second depot opens in autumn.|يفتح مستودع ثان في الخريف.
Die Prüfung erfolgt vor der Annahme.|Le contrôle précède l’acceptation.|Testing precedes acceptance.|يسبق الفحص القبول.
Für Privatkunden gilt eine Mengenbegrenzung.|Les particuliers ont une limite de quantité.|Private customers have a quantity limit.|هناك حد للكمية للأفراد.
Gefährliche Stoffe sind ausgeschlossen.|Les substances dangereuses sont exclues.|Hazardous materials are excluded.|تستثنى المواد الخطرة.
Rechnungen werden per E-Mail versandt.|Les factures sont envoyées par courriel.|Invoices are emailed.|ترسل الفواتير بالبريد الإلكتروني.
Prüfkosten sollten die Stadt tragen.|La ville devrait payer les contrôles.|The town should pay for testing.|ينبغي للمدينة دفع الفحص.
Ein zweites Lager spart Transportwege.|Un second dépôt réduit les trajets.|A second depot cuts transport distances.|يقلل المستودع الثاني مسافات النقل.
Eine Onlinebuchung schließt manche Menschen aus.|La réservation en ligne exclut certains usagers.|Online booking excludes some users.|يستبعد الحجز الإلكتروني بعض الناس.
Ein kleiner Transportpreis ist vertretbar.|Un petit prix de transport est acceptable.|A modest transport fee is reasonable.|رسوم نقل بسيطة مقبولة.
Gebrauchtes Holz braucht klare Kennzeichnung.|Le bois usagé doit être clairement marqué.|Used wood needs clear labelling.|يحتاج الخشب المستعمل إلى وسم واضح.
Private Mengen sollten flexibel sein.|Les quantités privées devraient être souples.|Private limits should be flexible.|ينبغي مرونة حدود الأفراد.
Sicherheit muss Vorrang vor niedrigen Preisen haben.|La sécurité prime sur les prix bas.|Safety must take priority over low prices.|السلامة أهم من الأسعار المنخفضة.""",
"""Barrierefreie Museumsführungen|Visites accessibles au musée|Accessible museum tours|جولات متحفية ميسرة
Die Führung beginnt um elf Uhr.|La visite commence à onze heures.|The tour starts at eleven.|تبدأ الجولة الحادية عشرة.
Ein Aufzug verbindet die drei Etagen.|Un ascenseur relie les trois étages.|A lift connects the three floors.|يربط مصعد الطوابق الثلاثة.
Die Gruppe umfasst höchstens acht Gäste.|Le groupe compte huit personnes au maximum.|Groups have at most eight guests.|تضم المجموعة ثمانية زوار كحد أقصى.
Audiodeskription wird auf Wunsch angeboten.|Une audiodescription est proposée sur demande.|Audio description is available on request.|يتاح الوصف الصوتي عند الطلب.
Begleitpersonen zahlen keinen Eintritt.|Les accompagnateurs entrent gratuitement.|Companions enter free.|يدخل المرافقون مجانا.
Der nächste Termin ist am Mittwoch.|Le prochain rendez-vous est mercredi.|The next tour is on Wednesday.|الجولة المقبلة الأربعاء.
Rollstühle werden am Eingang ausgeliehen.|Les fauteuils sont prêtés à l’entrée.|Wheelchairs are lent at the entrance.|تعير الكراسي المتحركة عند المدخل.
Hunde zur Assistenz dürfen mitkommen.|Les chiens d’assistance sont admis.|Assistance dogs are admitted.|تسمح كلاب المساعدة.
Die Führung muss vorher gebucht werden.|Il faut réserver la visite à l’avance.|Tours must be booked in advance.|يجب حجز الجولة مسبقا.
Die Buchung endet am Vortag.|La réservation ferme la veille.|Booking closes the day before.|ينتهي الحجز في اليوم السابق.
Kleine Gruppen erleichtern Rückfragen.|Les petits groupes facilitent les questions.|Small groups make questions easier.|تسهل المجموعات الصغيرة طرح الأسئلة.
Die Audiodeskription sollte immer verfügbar sein.|L’audiodescription devrait toujours être disponible.|Audio description should always be available.|ينبغي إتاحة الوصف الصوتي دائما.
Ein kostenloser Begleiteintritt ist fair.|La gratuité pour l’accompagnateur est juste.|Free entry for companions is fair.|دخول المرافق مجانا عادل.
Eine feste Startzeit erleichtert die Planung.|Une heure fixe facilite l’organisation.|A fixed start helps planning.|يسهل وقت البدء الثابت التخطيط.
Mehr Personal am Eingang wäre hilfreich.|Plus de personnel à l’entrée serait utile.|More staff at the entrance would help.|يفيد وجود موظفين أكثر عند المدخل.
Onlinebuchung allein reicht nicht aus.|La réservation en ligne seule ne suffit pas.|Online booking alone is insufficient.|الحجز الإلكتروني وحده لا يكفي.
Barrierefreiheit sollte regelmäßig geprüft werden.|L’accessibilité devrait être vérifiée régulièrement.|Accessibility should be reviewed regularly.|ينبغي فحص سهولة الوصول دوريا.""",
"""Gemeinsame Kühlräume für Bäckereien|Chambres froides partagées|Shared bakery cold rooms|غرف تبريد مشتركة
Vier Betriebe nutzen den Kühlraum.|Quatre entreprises utilisent la chambre froide.|Four businesses use the cold room.|تستخدم أربع شركات غرفة التبريد.
Die Temperatur wird stündlich erfasst.|La température est relevée chaque heure.|Temperature is recorded hourly.|تسجل الحرارة كل ساعة.
Jeder Betrieb hat ein eigenes Fach.|Chaque entreprise a son compartiment.|Each business has its own compartment.|لكل شركة حجرة.
Lieferungen sind nur bis acht Uhr möglich.|Les livraisons sont possibles jusqu’à huit heures.|Deliveries are allowed until eight.|يسمح بالتسليم حتى الثامنة.
Die Reinigung erfolgt am Sonntag.|Le nettoyage a lieu dimanche.|Cleaning takes place on Sunday.|يتم التنظيف الأحد.
Stromkosten werden nach Verbrauch geteilt.|Les frais d’électricité suivent la consommation.|Power costs are shared by usage.|تقسم تكلفة الكهرباء حسب الاستهلاك.
Offene Behälter müssen beschriftet sein.|Les récipients ouverts doivent être étiquetés.|Open containers must be labelled.|يجب وسم الحاويات المفتوحة.
Störungen sind sofort zu melden.|Toute panne doit être signalée aussitôt.|Faults must be reported immediately.|يجب الإبلاغ عن الأعطال فورا.
Der Zugang ist nur mit Karte möglich.|L’accès nécessite une carte.|Access requires a card.|يتطلب الدخول بطاقة.
Die Fächer dürfen nicht getauscht werden.|Les compartiments ne peuvent être échangés.|Compartments cannot be exchanged.|لا يجوز تبادل الحجرات.
Messwerte sollten allen Betrieben zugänglich sein.|Les mesures devraient être accessibles aux entreprises.|All businesses should see the readings.|ينبغي إتاحة القياسات للشركات.
Eine feste Reinigung verhindert Streit.|Un nettoyage fixe évite les conflits.|Scheduled cleaning prevents disputes.|يمنع التنظيف المجدول الخلاف.
Gemeinsame Räume senken die Kosten.|Les locaux partagés réduisent les coûts.|Shared rooms reduce costs.|تخفض الغرف المشتركة التكلفة.
Frühe Lieferzeiten sind nicht für alle passend.|Les livraisons matinales ne conviennent pas à tous.|Early deliveries do not suit everyone.|التسليم المبكر لا يناسب الجميع.
Die Kartenkontrolle ist sinnvoll.|Le contrôle par carte est utile.|Card access makes sense.|التحكم بالبطاقة مفيد.
Ein Reservekühlschrank wäre sinnvoll.|Un réfrigérateur de secours serait utile.|A backup refrigerator would help.|يفيد ثلاجة احتياطية.
Verbrauch statt Fläche ist die fairste Grundlage.|La consommation est plus juste que la surface.|Usage is fairer than floor area.|الاستهلاك أعدل من المساحة.""",
"""Online-Ausleihe von Musikinstrumenten|Prêt d’instruments en ligne|Online instrument loans|إعارة الآلات الموسيقية
Die Musikschule verleiht zwölf Instrumente.|L’école prête douze instruments.|The school lends twelve instruments.|تعير المدرسة اثنتي عشرة آلة.
Geigen sind derzeit ausgebucht.|Les violons sont tous réservés.|Violins are fully booked.|الكمان محجوز كله.
Die Leihdauer beträgt sechs Wochen.|La durée est de six semaines.|Loans last six weeks.|مدة الإعارة ستة أسابيع.
Eine Versicherung ist verpflichtend.|Une assurance est obligatoire.|Insurance is mandatory.|التأمين إلزامي.
Die Ausgabe erfolgt freitags.|La remise se fait le vendredi.|Collection is on Fridays.|يتم الاستلام الجمعة.
Defekte werden vor der Rückgabe erfasst.|Les défauts sont notés avant le retour.|Faults are recorded before return.|تسجل العيوب قبل الإرجاع.
Verlängerungen sind nur ohne Warteliste möglich.|La prolongation exige une liste vide.|Extensions require an empty waiting list.|التمديد ممكن دون قائمة انتظار فقط.
Die Instrumente müssen trocken zurückgegeben werden.|Les instruments doivent être rendus secs.|Instruments must be returned dry.|تعاد الآلات جافة.
Die Kaution wird nach Prüfung erstattet.|La caution est rendue après contrôle.|Deposits are returned after inspection.|يرد التأمين بعد الفحص.
Die Warteliste wird nach Eingang geordnet.|La liste suit l’ordre d’arrivée.|The list is ordered by arrival.|ترتب القائمة حسب الوصول.
Eine Warteliste ist gerechter als Losen.|Une liste est plus juste qu’un tirage.|A waiting list is fairer than a draw.|قائمة الانتظار أعدل من القرعة.
Sechs Wochen reichen zum Ausprobieren.|Six semaines suffisent pour essayer.|Six weeks suffice for a trial.|ستة أسابيع تكفي للتجربة.
Versicherungskosten können abschrecken.|L’assurance peut décourager.|Insurance costs can deter borrowers.|قد تردع تكاليف التأمين المستعيرين.
Die Prüfung bei Rückgabe schützt beide Seiten.|Le contrôle protège les deux parties.|Return checks protect both sides.|يحمي الفحص الطرفين.
Eine flexible Ausgabe wäre berufstätigen Menschen lieber.|Une remise flexible aiderait les salariés.|Flexible collection would help workers.|يفيد الاستلام المرن العاملين.
Digitale Buchungen brauchen eine Bestätigung.|Les réservations numériques doivent être confirmées.|Digital bookings need confirmation.|تحتاج الحجوزات الرقمية تأكيدا.
Mehr Geigen sollten angeschafft werden.|Il faudrait acheter plus de violons.|More violins should be purchased.|ينبغي شراء كمان أكثر.""",
"""Messungen am Stadtbach|Mesures dans le ruisseau urbain|Urban stream monitoring|قياسات جدول المدينة
Die Proben werden montags genommen.|Les prélèvements ont lieu le lundi.|Samples are taken on Mondays.|تؤخذ العينات الاثنين.
Das Labor misst den Sauerstoffgehalt.|Le laboratoire mesure l’oxygène.|The lab measures oxygen levels.|يقيس المختبر الأكسجين.
Nach Regen wird eine Zusatzprobe entnommen.|Après la pluie un prélèvement supplémentaire est fait.|An extra sample is taken after rain.|تؤخذ عينة إضافية بعد المطر.
Die Ergebnisse erscheinen monatlich.|Les résultats paraissent chaque mois.|Results are published monthly.|تنشر النتائج شهريا.
Freiwillige messen die Wassertemperatur.|Les bénévoles mesurent la température.|Volunteers measure water temperature.|يقيس المتطوعون حرارة الماء.
Die Stadt bezahlt die Laborarbeit.|La ville paie le laboratoire.|The town pays for lab work.|تدفع المدينة تكلفة المختبر.
Proben müssen gekühlt transportiert werden.|Les échantillons voyagent au frais.|Samples must travel chilled.|تنقل العينات مبردة.
Messgeräte werden vor jedem Einsatz geprüft.|Les appareils sont vérifiés avant usage.|Meters are checked before use.|تفحص الأجهزة قبل الاستخدام.
Nur Fachkräfte dürfen das Labor betreten.|Seuls les experts entrent au laboratoire.|Only specialists may enter the lab.|يدخل المختبر المختصون فقط.
Fehlende Werte werden ausdrücklich markiert.|Les valeurs manquantes sont signalées.|Missing values are explicitly marked.|تميز القيم الناقصة بوضوح.
Monatliche Berichte sind für Anwohner wichtig.|Les rapports mensuels sont importants pour les riverains.|Monthly reports matter to residents.|التقارير الشهرية مهمة للسكان.
Zusatzproben nach Regen sind nötig.|Des prélèvements après la pluie sont nécessaires.|Extra samples after rain are necessary.|العينات الإضافية بعد المطر ضرورية.
Freiwillige sollten geschult werden.|Les bénévoles devraient être formés.|Volunteers should be trained.|ينبغي تدريب المتطوعين.
Die Stadt sollte Rohdaten veröffentlichen.|La ville devrait publier les données brutes.|The town should publish raw data.|ينبغي نشر البيانات الخام.
Laborkosten dürfen nicht die Messung verhindern.|Le coût ne doit pas empêcher les mesures.|Lab costs must not prevent measurements.|لا ينبغي للتكلفة منع القياس.
Ein fester Wochentag erleichtert Vergleiche.|Un jour fixe facilite les comparaisons.|A fixed weekday aids comparison.|يسهل يوم ثابت المقارنة.
Einzelne Werte brauchen eine Erklärung.|Les valeurs isolées nécessitent une explication.|Individual readings need context.|تحتاج القيم المنفردة إلى تفسير.""",
"""Nachtzustellung für Apotheken|Livraisons nocturnes aux pharmacies|Night pharmacy deliveries|التوصيل الليلي للصيدليات
Die Route startet um zweiundzwanzig Uhr.|La tournée commence à vingt-deux heures.|The route starts at ten pm.|يبدأ المسار العاشرة ليلا.
Zwei Fahrer teilen sich die Strecke.|Deux chauffeurs se partagent le trajet.|Two drivers share the route.|يتقاسم سائقان المسار.
Kühlware bleibt in versiegelten Boxen.|Les produits froids restent en boîtes scellées.|Chilled goods stay in sealed boxes.|تبقى البضائع المبردة في صناديق مختومة.
Die Temperatur wird bei Übergabe notiert.|La température est notée à la remise.|Temperature is noted at handover.|تسجل الحرارة عند التسليم.
Die letzte Apotheke schließt um Mitternacht.|La dernière pharmacie ferme à minuit.|The last pharmacy closes at midnight.|تغلق الصيدلية الأخيرة منتصف الليل.
Bei Schnee wird ein Ersatzfahrzeug eingesetzt.|En cas de neige un véhicule de secours est utilisé.|A backup vehicle is used in snow.|تستخدم سيارة بديلة عند الثلج.
Empfang wird mit Unterschrift bestätigt.|La réception est signée.|Receipt is signed.|يؤكد الاستلام بالتوقيع.
Boxen dürfen nicht unbeaufsichtigt bleiben.|Les boîtes ne doivent pas rester sans surveillance.|Boxes must not be left unattended.|لا تترك الصناديق دون مراقبة.
Die Route wird bei Ausfällen neu geplant.|La tournée est revue en cas de panne.|The route is replanned after failures.|يعاد تخطيط المسار عند الأعطال.
Fahrzeiten werden wöchentlich geprüft.|Les trajets sont vérifiés chaque semaine.|Travel times are reviewed weekly.|تراجع أوقات السير أسبوعيا.
Zwei Fahrer erhöhen die Sicherheit.|Deux chauffeurs améliorent la sécurité.|Two drivers increase safety.|يزيد سائقان السلامة.
Kühlprotokolle sind wichtiger als Zeitgewinn.|Les relevés priment sur le gain de temps.|Temperature records matter more than speed.|سجلات الحرارة أهم من توفير الوقت.
Eine frühere Route wäre leiser.|Un départ plus tôt serait moins bruyant.|An earlier route would be quieter.|المسار المبكر أقل ضجيجا.
Ein Ersatzfahrzeug lohnt sich nur selten.|Un véhicule de secours sert rarement.|A backup vehicle is rarely worthwhile.|نادرا ما تستحق السيارة البديلة التكلفة.
Wöchentliche Kontrollen verhindern Umwege.|Les contrôles hebdomadaires évitent les détours.|Weekly reviews prevent detours.|تمنع المراجعة الأسبوعية الالتفاف.
Unterschriften erleichtern die Nachverfolgung.|Les signatures facilitent le suivi.|Signatures help trace deliveries.|تسهل التواقيع التتبع.
Anwohner sollten über die Route informiert werden.|Les riverains devraient connaître la tournée.|Residents should know the route.|ينبغي إبلاغ السكان بالمسار.""",
"""Mehrsprachige Theaterprogramme|Programmes de théâtre multilingues|Multilingual theatre programmes|برامج مسرح متعددة اللغات
Das Theater bietet Programme in vier Sprachen.|Le théâtre propose quatre langues.|The theatre offers four languages.|يقدم المسرح أربع لغات.
Die Übersetzung wird vor der Premiere geprüft.|La traduction est vérifiée avant la première.|Translations are checked before opening night.|تراجع الترجمة قبل الافتتاح.
QR-Codes führen zur digitalen Fassung.|Les codes QR ouvrent la version numérique.|QR codes open the digital version.|تفتح رموز QR النسخة الرقمية.
Gedruckte Hefte liegen am Eingang.|Les brochures sont à l’entrée.|Printed booklets are at the entrance.|الكتيبات المطبوعة عند المدخل.
Die Schrift kann online vergrößert werden.|La police en ligne peut être agrandie.|Online text can be enlarged.|يمكن تكبير النص إلكترونيا.
Die Kosten trägt ein Förderverein.|Une association finance les coûts.|A support association pays the costs.|تتحمل جمعية الدعم التكاليف.
Fotos dürfen nur mit Freigabe erscheinen.|Les photos exigent une autorisation.|Photos require approval.|تحتاج الصور موافقة.
Neue Fassungen erhalten ein Datum.|Chaque version porte une date.|New versions carry a date.|تحمل النسخ الجديدة تاريخا.
Korrekturen gehen an die Redaktion.|Les corrections vont à la rédaction.|Corrections go to the editor.|ترسل التصحيحات للتحرير.
Papier bleibt für manche Gäste notwendig.|Le papier reste nécessaire à certains.|Paper remains necessary for some guests.|يبقى الورق ضروريا لبعض الزوار.
Die Redaktion veröffentlicht nur geprüfte Fassungen.|La rédaction publie seulement les versions vérifiées.|The editor publishes checked versions only.|ينشر المحرر النسخ المفحوصة فقط.
Digitale Texte lassen sich leichter ändern.|Les textes numériques se corrigent mieux.|Digital texts are easier to revise.|يسهل تعديل النصوص الرقمية.
Vier Sprachen verlangen sorgfältige Prüfung.|Quatre langues exigent un contrôle sérieux.|Four languages need careful checking.|تتطلب أربع لغات تدقيقا.
Ein Datum verhindert veraltete Fassungen.|Une date évite les versions périmées.|Dates prevent outdated versions.|يمنع التاريخ النسخ القديمة.
Der Förderverein sollte nicht allein zahlen.|L’association ne devrait pas payer seule.|The association should not pay alone.|لا ينبغي للجمعية الدفع وحدها.
Fotos brauchen klare Rechte.|Les photos nécessitent des droits clairs.|Photos need clear rights.|تحتاج الصور حقوقا واضحة.
Ein QR-Code ersetzt keine persönliche Auskunft.|Un code QR ne remplace pas le conseil humain.|A QR code cannot replace personal advice.|لا يعوض الرمز الاستشارة الشخصية.""",
"""Reparatur von Leihfahrrädern|Réparation des vélos partagés|Shared bicycle repairs|إصلاح الدراجات المشتركة
Defekte Räder werden nachts abgeholt.|Les vélos cassés sont retirés la nuit.|Broken bikes are collected at night.|تجمع الدراجات المعطلة ليلا.
Die Werkstatt prüft Bremsen zuerst.|L’atelier vérifie d’abord les freins.|The workshop checks brakes first.|تفحص الورشة المكابح أولا.
Ersatzteile kommen aus dem Zentrallager.|Les pièces viennent du dépôt central.|Parts come from the central depot.|تأتي القطع من المستودع المركزي.
Die Reparatur dauert meist zwei Tage.|La réparation prend souvent deux jours.|Repairs usually take two days.|يستغرق الإصلاح يومين عادة.
Nach der Prüfung wird das Rad freigegeben.|Le vélo est libéré après contrôle.|The bike is released after inspection.|تعاد الدراجة بعد الفحص.
Schäden werden anonymisiert ausgewertet.|Les dégâts sont analysés sans noms.|Damage is analysed anonymously.|تحلل الأضرار دون أسماء.
Räder ohne Bremsen bleiben gesperrt.|Les vélos sans freins restent bloqués.|Bikes without brakes remain blocked.|تبقى الدراجات دون مكابح محجوبة.
Die Abholung erfolgt nur an Stationen.|Le retrait se fait aux stations.|Collection is only at stations.|يكون الجمع من المحطات فقط.
Defekte können per App gemeldet werden.|Les pannes se signalent dans l’application.|Faults can be reported in the app.|يمكن الإبلاغ عبر التطبيق.
Die Freigabe braucht eine zweite Prüfung.|La remise en service exige un second contrôle.|Release needs a second check.|تتطلب الإعادة فحصا ثانيا.
Bremsen müssen vor allen Extras geprüft werden.|Les freins passent avant les accessoires.|Brakes must be checked before extras.|تفحص المكابح قبل الملحقات.
Zentrale Lager sparen Platz in Werkstätten.|Un dépôt central économise l’espace.|Central storage saves workshop space.|يوفر المستودع المركزي المساحة.
Nächtliche Abholung stört weniger Verkehr.|Le ramassage nocturne gêne moins.|Night collection disrupts traffic less.|الجمع ليلا يعرقل المرور أقل.
Zwei Tage sind für Pendler lang.|Deux jours sont longs pour les usagers.|Two days is long for commuters.|يومان مدة طويلة للركاب.
Anonyme Daten reichen zur Planung.|Des données anonymes suffisent.|Anonymous data suffice for planning.|البيانات المجهولة تكفي للتخطيط.
Meldungen sollten auch telefonisch möglich sein.|Le signalement devrait être possible par téléphone.|Phone reporting should be possible too.|ينبغي إتاحة البلاغ هاتفيًا.
Eine zweite Prüfung erhöht die Sicherheit.|Un second contrôle améliore la sécurité.|A second inspection improves safety.|يزيد الفحص الثاني السلامة.""",
"""Kleine Übersetzungsarchive|Petites archives de traduction|Small translation archives|أرشيفات الترجمة الصغيرة
Das Archiv digitalisiert zuerst Briefe.|Les lettres sont numérisées en premier.|Letters are digitised first.|ترقمن الرسائل أولا.
Zwei Fachkräfte prüfen jede Abschrift.|Deux spécialistes vérifient chaque copie.|Two specialists review each transcription.|يراجع مختصان كل نسخة.
Die Metadaten werden offen bereitgestellt.|Les métadonnées sont publiques.|Metadata are made public.|تنشر البيانات الوصفية.
Private Namen bleiben vorerst gesperrt.|Les noms privés restent masqués.|Private names remain restricted for now.|تبقى الأسماء الخاصة محجوبة مؤقتا.
Die Plattform startet im September.|La plateforme démarre en septembre.|The platform launches in September.|تنطلق المنصة في سبتمبر.
Ein Beirat prüft die Freigaben.|Un conseil examine les autorisations.|An advisory board reviews releases.|تراجع لجنة الإتاحة.
Originale verlassen das Archiv nicht.|Les originaux restent aux archives.|Originals do not leave the archive.|لا تغادر الأصول الأرشيف.
Zitate benötigen eine Quellenangabe.|Les citations exigent une source.|Quotations require a source.|تحتاج الاقتباسات إلى مصدر.
Korrekturen werden dokumentiert.|Les corrections sont documentées.|Corrections are documented.|توثق التصحيحات.
Zugriffsrechte werden jährlich geprüft.|Les droits sont vérifiés chaque année.|Access rights are reviewed annually.|تراجع الحقوق سنويا.
Zwei Prüfende verringern Übertragungsfehler.|Deux relecteurs réduisent les erreurs.|Two reviewers reduce transcription errors.|يقلل مراجعان الأخطاء.
Offene Metadaten erleichtern Forschung.|Les métadonnées ouvertes aident la recherche.|Open metadata helps research.|تساعد البيانات المفتوحة البحث.
Private Namen brauchen besonderen Schutz.|Les noms privés méritent une protection.|Private names need protection.|تحتاج الأسماء الخاصة حماية.
Eine Quellenangabe ist unverzichtbar.|Une source est indispensable.|A citation is indispensable.|ذكر المصدر ضروري.
Die Freigabe sollte unabhängig sein.|La décision doit être indépendante.|Release decisions should be independent.|ينبغي استقلال قرار الإتاحة.
Digitale Kopien schonen Originale.|Les copies préservent les originaux.|Digital copies protect originals.|تحمي النسخ الأصول.
Jährliche Rechteprüfung ist sinnvoll.|Un contrôle annuel est utile.|Annual rights reviews make sense.|مراجعة الحقوق سنويا مفيدة.""",
"""Lernpatenschaften in Berufsschulen|Mentorat en école professionnelle|Vocational mentoring|الإرشاد في المدارس المهنية
Das Programm läuft zwölf Wochen.|Le programme dure douze semaines.|The programme lasts twelve weeks.|يستمر البرنامج اثني عشر أسبوعا.
Tandems treffen sich jeden Donnerstag.|Les binômes se voient le jeudi.|Pairs meet every Thursday.|يلتقي الثنائي الخميس.
Die Lehrkräfte vermitteln passende Partner.|Les enseignants forment les binômes.|Teachers match partners.|يطابق المعلمون الشركاء.
Fehlzeiten werden nur intern erfasst.|Les absences restent internes.|Absences are recorded internally only.|يسجل الغياب داخليا فقط.
Am Ende gibt es ein Beratungsgespräch.|Un entretien clôt le programme.|A consultation concludes it.|تختتمه جلسة استشارة.
Die Teilnahme ist freiwillig.|La participation est volontaire.|Participation is voluntary.|المشاركة طوعية.
Ein Wechsel erfordert ein Gespräch.|Un changement exige un entretien.|Changing partners requires a meeting.|يتطلب التغيير مقابلة.
Materialien dürfen nur intern geteilt werden.|Les documents restent internes.|Materials may only be shared internally.|تتداول المواد داخليا فقط.
Termine können bis Mittwoch verschoben werden.|Les rendez-vous sont modifiables jusqu’au mercredi.|Meetings can be moved by Wednesday.|يمكن نقل الموعد حتى الأربعاء.
Bescheinigungen nennen keine Noten.|Les attestations ne donnent pas de notes.|Certificates contain no grades.|لا تتضمن الشهادات درجات.
Freiwilligkeit stärkt die Motivation.|Le volontariat motive davantage.|Voluntary participation motivates.|تعزز الطوعية الدافعية.
Zwölf Wochen erlauben einen guten Einstieg.|Douze semaines permettent de débuter.|Twelve weeks allow a good start.|تتيح اثنا عشر أسبوعا بداية جيدة.
Lehrkräfte sollten die Paare begleiten.|Les enseignants devraient suivre les binômes.|Teachers should support pairs.|ينبغي للمعلمين دعم الثنائيات.
Ein Wechsel darf nicht stigmatisieren.|Changer ne doit pas stigmatiser.|Changing partners should carry no stigma.|لا ينبغي وصم من يغير شريكه.
Interne Fehlzeiten schützen die Privatsphäre.|Le suivi interne protège la vie privée.|Internal absence records protect privacy.|يحمي السجل الداخلي الخصوصية.
Ein Abschlussgespräch ist wertvoller als eine Note.|Un entretien vaut mieux qu’une note.|A final talk is worth more than a grade.|الحوار الختامي أثمن من الدرجة.
Feste Termine helfen bei der Organisation.|Des horaires fixes facilitent l’organisation.|Fixed times aid organisation.|تساعد المواعيد الثابتة التنظيم."""
]
# telc uses an independent set of situations and facts.
TELC=[
"""Ausleihe von Veranstaltungstechnik|Location de matériel événementiel|Event equipment loans|إعارة معدات الفعاليات
Der Verein verleiht Mikrofone ab Montag.|L’association prête des micros dès lundi.|The club lends microphones from Monday.|تعير الجمعية الميكروفونات من الاثنين.
Die Leihgebühr beträgt acht Euro pro Tag.|Le prêt coûte huit euros par jour.|Loans cost eight euros per day.|تبلغ الرسوم ثمانية يورو يوميا.
Abholung ist nur vormittags möglich.|Le retrait est possible le matin seulement.|Collection is mornings only.|الاستلام صباحا فقط.
Ein Ausweis muss vorgelegt werden.|Il faut présenter une pièce d’identité.|ID must be shown.|تلزم هوية.
Die Rückgabe erfolgt im Lager.|Le retour se fait au dépôt.|Returns are at the depot.|الإرجاع في المستودع.
Schäden werden gemeinsam dokumentiert.|Les dégâts sont documentés ensemble.|Damage is documented jointly.|توثق الأضرار معا.
Eine Verlängerung braucht eine Bestätigung.|Une prolongation exige confirmation.|Extensions require confirmation.|يتطلب التمديد تأكيدا.
Geräte dürfen nicht weiterverliehen werden.|Le matériel ne peut être reprêté.|Equipment cannot be sublet.|لا تعار المعدات لطرف آخر.
Bei Verlust ist sofort anzurufen.|En cas de perte il faut appeler aussitôt.|Loss must be reported by phone immediately.|يجب الاتصال فورا عند الفقد.
Die Kaution wird nach Rückgabe erstattet.|La caution est rendue au retour.|Deposits are refunded on return.|يرد التأمين عند الإرجاع.
Eine Tagesgebühr ist übersichtlich.|Un tarif journalier est clair.|A daily fee is clear.|الرسم اليومي واضح.
Vormittagsabholung benachteiligt Berufstätige.|Le retrait matinal gêne les salariés.|Morning collection disadvantages workers.|يضر الاستلام صباحا بالعاملين.
Gemeinsame Dokumentation schützt beide Seiten.|Un constat commun protège chacun.|Joint records protect both sides.|يحمي التوثيق المشترك الطرفين.
Eine Kaution ist nur bei teuren Geräten nötig.|Une caution est utile pour les appareils chers.|Deposits are needed only for expensive items.|يلزم التأمين للأجهزة الغالية فقط.
Ausweise sollten nicht kopiert werden.|Les pièces d’identité ne devraient pas être copiées.|IDs should not be copied.|لا ينبغي نسخ الهوية.
Verlängerungen brauchen klare Fristen.|Les prolongations nécessitent des délais clairs.|Extensions need clear deadlines.|يحتاج التمديد مواعيد واضحة.
Ein Lager als Rückgabeort ist praktisch.|Un dépôt est pratique pour le retour.|A depot is convenient for returns.|المستودع مكان عملي للإرجاع.""",
"""Ausbildungsmesse im Kulturhaus|Salon des formations|Training fair|معرض التدريب
Die Messe öffnet am Freitag um zehn Uhr.|Le salon ouvre vendredi à dix heures.|The fair opens Friday at ten.|يفتح المعرض الجمعة العاشرة.
Zwanzig Betriebe nehmen teil.|Vingt entreprises participent.|Twenty firms participate.|تشارك عشرون شركة.
Vorträge dauern jeweils dreißig Minuten.|Chaque conférence dure trente minutes.|Talks last thirty minutes.|تدوم المحاضرة ثلاثين دقيقة.
Schulklassen müssen sich anmelden.|Les classes doivent s’inscrire.|School classes must register.|يجب تسجيل الصفوف.
Der Eintritt ist kostenlos.|L’entrée est gratuite.|Admission is free.|الدخول مجاني.
Die Messe endet um sechzehn Uhr.|Le salon finit à seize heures.|The fair ends at four.|ينتهي المعرض الرابعة.
Anmeldungen erfolgen bis Mittwoch.|Inscription avant mercredi.|Registration closes Wednesday.|ينتهي التسجيل الأربعاء.
Beratung findet im Obergeschoss statt.|Le conseil est à l’étage.|Advice is upstairs.|الاستشارة في الطابق العلوي.
Unterlagen können digital mitgenommen werden.|Les documents sont disponibles en ligne.|Materials are available digitally.|تتاح الوثائق رقميا.
Ein Dolmetschdienst ist vor Ort.|Un service d’interprétation est présent.|Interpreting is available.|تتوفر الترجمة الشفوية.
Kostenloser Eintritt fördert die Teilnahme.|La gratuité favorise la participation.|Free entry encourages attendance.|يشجع الدخول المجاني المشاركة.
Dreißig Minuten reichen für einen Überblick.|Trente minutes donnent un aperçu.|Thirty minutes give an overview.|ثلاثون دقيقة تكفي لنظرة عامة.
Klassen brauchen eine feste Zeit.|Les classes ont besoin d’un créneau.|Classes need a fixed slot.|تحتاج الصفوف موعدا محددا.
Digitale Unterlagen sparen Papier.|Les documents numériques économisent du papier.|Digital materials save paper.|توفر الوثائق الرقمية الورق.
Vier Sprachen wären hilfreicher als zwei.|Quatre langues seraient mieux que deux.|Four languages would help more than two.|أربع لغات أنفع من اثنتين.
Beratung sollte barrierefrei erreichbar sein.|Le conseil doit être accessible.|Advice should be accessible.|ينبغي إتاحة الاستشارة للجميع.
Betriebe sollten auch Nachteile nennen.|Les entreprises devraient évoquer les difficultés.|Employers should mention drawbacks too.|ينبغي للشركات ذكر الصعوبات.""",
"""Versand in einer Genossenschaft|Expédition coopérative|Cooperative shipping|الشحن التعاوني
Bestellungen werden bis zwölf Uhr gesammelt.|Les commandes sont réunies avant midi.|Orders are collected until noon.|تجمع الطلبات حتى الظهر.
Der Versand erfolgt am nächsten Tag.|L’envoi se fait le lendemain.|Shipping takes place the next day.|يتم الشحن في اليوم التالي.
Glas wird in Mehrwegkisten verpackt.|Le verre est emballé en caisses réutilisables.|Glass goes in reusable crates.|يوضع الزجاج في صناديق معادة.
Die Kisten werden separat berechnet.|Les caisses sont facturées séparément.|Crates are charged separately.|تحاسب الصناديق منفصلة.
Sendungen lassen sich online verfolgen.|Les envois sont suivis en ligne.|Shipments can be tracked online.|تتبع الشحنات إلكترونيا.
Reklamationen gehen an den Vertrieb.|Les réclamations vont au service commercial.|Complaints go to sales.|ترسل الشكاوى للمبيعات.
Schäden sind binnen zwei Tagen zu melden.|Les dégâts se signalent sous deux jours.|Damage must be reported within two days.|يبلغ عن الضرر خلال يومين.
Leere Kisten können zurückgesandt werden.|Les caisses vides peuvent être renvoyées.|Empty crates can be returned.|يمكن إعادة الصناديق الفارغة.
Die Rechnung liegt digital vor.|La facture est numérique.|The invoice is digital.|الفاتورة رقمية.
Rücksendungen werden beim Eingang geprüft.|Les retours sont contrôlés à réception.|Returns are checked on arrival.|تفحص المرتجعات عند الوصول.
Mehrwegkisten lohnen sich bei Rückgabe.|Le réemploi vaut la peine avec retour.|Reusable crates pay off when returned.|تجدي الصناديق عند إرجاعها.
Eine feste Bestellfrist erleichtert den Versand.|Une échéance fixe facilite l’envoi.|A fixed cutoff helps shipping.|يسهل الموعد الثابت الشحن.
Zwei Tage für Reklamationen sind knapp.|Deux jours pour réclamer sont courts.|Two days for claims is short.|يومان للشكاوى مدة قصيرة.
Tracking ersetzt keine Zustellbestätigung.|Le suivi ne remplace pas la preuve de livraison.|Tracking does not replace proof of delivery.|التتبع لا يعوض إثبات التسليم.
Digitale Rechnungen sollten herunterladbar sein.|Les factures doivent être téléchargeables.|Digital invoices should be downloadable.|ينبغي إتاحة تنزيل الفواتير.
Kistenpfand macht Rückgabe attraktiver.|Une consigne encourage le retour.|A deposit encourages returns.|يشجع التأمين الإرجاع.
Glas braucht zusätzliche Polsterung.|Le verre exige un rembourrage.|Glass needs extra padding.|يحتاج الزجاج حشوا إضافيا.""",
"""Gemeinschaftliche Probebühne|Scène de répétition commune|Shared rehearsal stage|خشبة تدريب مشتركة
Die Bühne ist ab acht Uhr buchbar.|La scène se réserve dès huit heures.|The stage is bookable from eight.|تحجز الخشبة من الثامنة.
Pro Gruppe gelten höchstens drei Stunden.|Chaque groupe dispose de trois heures au plus.|Groups get at most three hours.|لكل مجموعة ثلاث ساعات كحد أقصى.
Technik wird extra gebucht.|La technique se réserve séparément.|Equipment is booked separately.|تحجز التقنية منفصلة.
Nach Proben wird der Raum gereinigt.|La salle est nettoyée après répétition.|The room is cleaned after rehearsal.|تنظف القاعة بعد التدريب.
Die Gebühr richtet sich nach der Dauer.|Le tarif dépend de la durée.|Fees depend on duration.|تعتمد الرسوم على المدة.
Vereine erhalten zehn Prozent Rabatt.|Les associations ont dix pour cent de remise.|Clubs get ten percent off.|تحصل الجمعيات على خصم عشرة بالمئة.
Stornierungen sind bis zum Vortag kostenlos.|Annulation gratuite jusqu’à la veille.|Cancellation is free until the day before.|الإلغاء مجاني حتى اليوم السابق.
Die Schlüssel liegen am Empfang.|Les clés sont à l’accueil.|Keys are at reception.|المفاتيح عند الاستقبال.
Lärmproben enden um zwanzig Uhr.|Les répétitions bruyantes finissent à vingt heures.|Loud rehearsals end at eight pm.|تنتهي التدريبات الصاخبة الثامنة مساء.
Die Bühnenfläche darf nicht beklebt werden.|Il est interdit de coller au sol.|Nothing may be taped to the stage.|يمنع اللصق على الخشبة.
Drei Stunden sind für große Gruppen wenig.|Trois heures sont courtes pour un grand groupe.|Three hours is short for large groups.|ثلاث ساعات قليلة للمجموعات الكبيرة.
Getrennte Technikbuchung ist transparent.|Séparer le matériel clarifie les coûts.|Separate equipment booking is transparent.|فصل حجز التقنية واضح.
Rabatte sollten auch für Jugendgruppen gelten.|Les jeunes devraient aussi avoir une remise.|Youth groups should also get discounts.|ينبغي خصم للشباب أيضا.
Die Lärmgrenze schützt Anwohner.|La limite protège les riverains.|The noise cutoff protects residents.|تحمي حدود الضجيج السكان.
Reinigung gehört in die Grundgebühr.|Le nettoyage devrait être compris.|Cleaning should be included.|ينبغي شمول التنظيف بالرسم.
Kostenlose Stornierung hilft bei Ausfällen.|L’annulation gratuite aide en cas d’absence.|Free cancellation helps when plans fail.|يساعد الإلغاء المجاني عند الغياب.
Schlüssel am Empfang vermeiden Verlust.|Les clés à l’accueil évitent des pertes.|Reception key pickup prevents loss.|يمنع استلام المفاتيح من المكتب فقدها.""",
"""Freiwillige Fahrradprüfung an Schulen|Contrôle vélo volontaire à l’école|Voluntary school bike checks|فحص دراجات المدارس التطوعي
Die Aktion findet am Dienstag statt.|L’action a lieu mardi.|The event is on Tuesday.|تقام الفعالية الثلاثاء.
Mechaniker prüfen Licht und Bremsen.|Les mécaniciens vérifient éclairage et freins.|Mechanics check lights and brakes.|يفحص الفنيون الإضاءة والمكابح.
Die Prüfung kostet nichts.|Le contrôle est gratuit.|Checks are free.|الفحص مجاني.
Schüler bringen ihr Rad vor Schulbeginn.|Les élèves apportent leur vélo avant les cours.|Pupils bring bikes before school.|يحضر التلاميذ الدراجة قبل الدرس.
Reparaturen brauchen Zustimmung der Eltern.|Les réparations exigent l’accord des parents.|Repairs need parental consent.|يحتاج الإصلاح موافقة الأهل.
Ein Prüfzettel geht an die Familie.|Une fiche est remise à la famille.|A check sheet goes to families.|ترسل ورقة الفحص للأسرة.
Anmeldung erfolgt bei der Klassenleitung.|On s’inscrit auprès du professeur.|Register with the class teacher.|التسجيل عند معلم الصف.
Ersatzteile werden gesondert bezahlt.|Les pièces sont payées séparément.|Parts are paid separately.|تدفع القطع منفصلة.
Die Aktion wird im Frühjahr wiederholt.|L’action revient au printemps.|The event repeats in spring.|تكرر الفعالية في الربيع.
Die Werkstatt meldet den Eltern den Befund.|L’atelier informe les parents du résultat.|The workshop reports findings to parents.|تبلغ الورشة الأهل بالنتيجة.
Kostenlose Prüfungen senken die Hemmschwelle.|La gratuité facilite la participation.|Free checks lower barriers.|يخفض الفحص المجاني العوائق.
Eltern müssen über Kosten entscheiden.|Les parents doivent décider des coûts.|Parents must decide on costs.|يجب أن يقرر الأهل التكاليف.
Vor Schulbeginn ist für manche zu früh.|Avant les cours est trop tôt pour certains.|Before school is too early for some.|قبل الدرس مبكر لبعضهم.
Prüfzettel helfen bei späteren Reparaturen.|Les fiches aident pour les réparations.|Check sheets help later repairs.|تساعد ورقة الفحص في الإصلاح اللاحق.
Eine Wiederholung im Frühjahr ist sinnvoll.|Une reprise au printemps est utile.|Repeating in spring makes sense.|تكرارها في الربيع مفيد.
Freiwilligkeit sollte erhalten bleiben.|Le volontariat doit être maintenu.|Participation should stay voluntary.|ينبغي إبقاء المشاركة طوعية.
Bremsen verdienen Vorrang vor Zubehör.|Les freins passent avant les accessoires.|Brakes take priority over accessories.|المكابح أولى من الملحقات.""",
"""Digitale Terminvergabe im Bürgerbüro|Rendez-vous numériques en mairie|Digital civic appointments|المواعيد الرقمية في المكتب
Das Portal öffnet neue Termine um sieben Uhr.|Le portail ouvre des créneaux à sept heures.|The portal releases slots at seven.|تتاح مواعيد جديدة السابعة.
Telefonisch bleibt eine Buchung möglich.|La réservation téléphonique reste possible.|Phone booking remains possible.|يبقى الحجز الهاتفي ممكنا.
Bestätigungen kommen per E-Mail.|Les confirmations arrivent par courriel.|Confirmations arrive by email.|تصل التأكيدات بالبريد الإلكتروني.
Stornierungen sind online möglich.|Les annulations sont possibles en ligne.|Cancellation is possible online.|يمكن الإلغاء إلكترونيا.
Dringende Fälle werden am Schalter geprüft.|Les urgences sont examinées au guichet.|Urgent cases are reviewed at the desk.|تفحص الحالات العاجلة عند الشباك.
Freie Termine werden neu vergeben.|Les créneaux libérés sont réattribués.|Cancelled slots are reallocated.|تعاد إتاحة المواعيد الملغاة.
Eine Buchung gilt erst nach Bestätigung.|La réservation vaut après confirmation.|Booking is valid only after confirmation.|يسري الحجز بعد التأكيد فقط.
Pro Person ist nur ein Termin zulässig.|Un seul rendez-vous par personne.|Only one appointment per person.|يسمح بموعد واحد للشخص.
Daten werden nach der Frist gelöscht.|Les données sont effacées après le délai.|Data are deleted after the retention period.|تحذف البيانات بعد المهلة.
Bei Ausfällen gilt die Telefonnummer am Eingang.|En cas de panne utiliser le numéro à l’entrée.|During outages use the number at the entrance.|عند العطل يستخدم الرقم عند المدخل.
Telefonbuchung ist für manche unverzichtbar.|Le téléphone reste indispensable à certains.|Phone booking is essential for some.|الحجز الهاتفي ضروري لبعض الناس.
Bestätigungen verhindern Missverständnisse.|Les confirmations évitent les malentendus.|Confirmations prevent misunderstandings.|تمنع التأكيدات سوء الفهم.
Eine Buchung pro Person ist fair.|Un rendez-vous par personne est juste.|One appointment per person is fair.|موعد واحد للشخص عادل.
Dringlichkeit braucht klare Kriterien.|L’urgence exige des critères clairs.|Urgency needs clear criteria.|تحتاج العجلة معايير واضحة.
Daten sollten nur kurz gespeichert werden.|Les données doivent être gardées peu de temps.|Data should be kept briefly.|ينبغي حفظ البيانات مدة قصيرة.
Freie Termine sollten sofort sichtbar sein.|Les créneaux libres doivent être visibles aussitôt.|Free slots should be visible immediately.|ينبغي إظهار المواعيد فورا.
Ein Aushang hilft bei Systemausfällen.|Une affiche aide en cas de panne.|A notice helps during outages.|يفيد الإعلان عند تعطل النظام.""",
"""Erntehilfe im Obstbetrieb|Aide à la récolte fruitière|Orchard harvest help|مساعدة حصاد الفاكهة
Die Ernte beginnt Mitte August.|La récolte commence mi-août.|Harvest starts in mid-August.|يبدأ الحصاد منتصف أغسطس.
Die Schicht startet um sechs Uhr.|Le service commence à six heures.|Shifts start at six.|تبدأ المناوبة السادسة.
Handschuhe werden gestellt.|Les gants sont fournis.|Gloves are provided.|توفر القفازات.
Pausen sind im Hofraum möglich.|Les pauses se prennent dans la salle.|Breaks can be taken in the yard room.|تؤخذ الاستراحة في قاعة الفناء.
Die Arbeitszeit wird täglich erfasst.|Les heures sont notées chaque jour.|Hours are logged daily.|تسجل الساعات يوميا.
Die Abrechnung erfolgt freitags.|Le paiement se fait le vendredi.|Pay is settled on Fridays.|تدفع الأجور الجمعة.
Bei Gewitter wird die Arbeit unterbrochen.|Le travail cesse en cas d’orage.|Work stops during thunderstorms.|يتوقف العمل عند العواصف.
Wasser steht am Eingang bereit.|De l’eau est disponible à l’entrée.|Water is available at the entrance.|يتاح الماء عند المدخل.
Neue Kräfte erhalten eine Einweisung.|Les nouveaux sont formés.|New workers receive instruction.|يتلقى الجدد إرشادا.
Schichten werden am Vortag bestätigt.|Les services sont confirmés la veille.|Shifts are confirmed the day before.|تؤكد المناوبات في اليوم السابق.
Frühe Schichten vermeiden Mittagshitze.|Les services matinaux évitent la chaleur.|Early shifts avoid midday heat.|تجنب المناوبة المبكرة حر الظهر.
Tägliche Zeiterfassung ist nachvollziehbar.|Le suivi quotidien est transparent.|Daily time records are transparent.|التسجيل اليومي واضح.
Kostenlose Handschuhe sollten Pflicht sein.|Les gants gratuits devraient être obligatoires.|Free gloves should be mandatory.|ينبغي توفير القفازات مجانا.
Bei Gewitter hat Sicherheit Vorrang.|La sécurité prime pendant l’orage.|Safety comes first in storms.|السلامة أولا أثناء العاصفة.
Wöchentliche Zahlung hilft Saisonkräften.|Le paiement hebdomadaire aide les saisonniers.|Weekly pay helps seasonal staff.|يفيد الدفع الأسبوعي العمال الموسميين.
Eine Einweisung braucht genügend Zeit.|La formation exige assez de temps.|Induction needs enough time.|يحتاج الإرشاد وقتا كافيا.
Schichten sollten früh bestätigt werden.|Les services devraient être confirmés tôt.|Shifts should be confirmed early.|ينبغي تأكيد المناوبات مبكرا.""",
"""Sprachkurse im Betrieb|Cours de langue en entreprise|Workplace language courses|دورات لغة في الشركة
Der Kurs dauert acht Wochen.|Le cours dure huit semaines.|The course lasts eight weeks.|تستمر الدورة ثمانية أسابيع.
Unterricht ist mittwochs um fünfzehn Uhr.|Le cours est le mercredi à quinze heures.|Classes are Wednesdays at three.|الدرس الأربعاء الثالثة.
Die Firma übernimmt die Kursgebühr.|L’entreprise paie les frais.|The company pays the fee.|تدفع الشركة الرسوم.
Material wird digital bereitgestellt.|Les supports sont numériques.|Materials are digital.|تتاح المواد رقميا.
Bei Fehlzeiten gibt es Aufgaben zum Nachholen.|Des exercices permettent de rattraper.|Catch-up tasks cover absences.|توجد تمارين للتعويض.
Am Ende wird ein Gespräch geführt.|Un entretien termine le cours.|A conversation ends the course.|تختتم الدورة بمحادثة.
Anmeldung läuft über die Personalstelle.|On s’inscrit auprès des RH.|Register through HR.|التسجيل عبر الموارد البشرية.
Die Gruppe umfasst maximal zehn Personen.|Le groupe compte dix personnes au maximum.|Groups have at most ten people.|تضم المجموعة عشرة أشخاص كحد أقصى.
Teilzeitkräfte dürfen teilnehmen.|Le temps partiel est admis.|Part-time staff may attend.|يسمح لموظفي الدوام الجزئي بالمشاركة.
Ergebnisse bleiben bei den Lernenden.|Les résultats restent aux apprenants.|Results stay with learners.|تبقى النتائج لدى المتعلمين.
Bezahlte Lernzeit motiviert Beschäftigte.|Le temps payé motive les salariés.|Paid learning time motivates staff.|يشجع وقت التعلم المدفوع الموظفين.
Kleine Gruppen ermöglichen mehr Sprechzeit.|Les petits groupes favorisent la parole.|Small groups allow more speaking time.|تتيح المجموعات الصغيرة كلاما أكثر.
Digitale Unterlagen sind flexibel nutzbar.|Les supports numériques sont flexibles.|Digital materials are flexible.|المواد الرقمية مرنة.
Teilzeitkräfte sollten gleiche Chancen haben.|Le temps partiel mérite les mêmes chances.|Part-timers deserve equal chances.|يستحق موظفو الجزئي فرصا متساوية.
Ergebnisse gehören nicht in Personalakten.|Les résultats ne vont pas au dossier RH.|Results do not belong in personnel files.|لا توضع النتائج في ملفات الموظفين.
Nachholaufgaben ersetzen keine Gespräche.|Les exercices ne remplacent pas l’échange.|Catch-up tasks cannot replace conversations.|لا تعوض التمارين الحوار.
Acht Wochen sind für Fortschritte nützlich.|Huit semaines permettent de progresser.|Eight weeks allow progress.|ثمانية أسابيع تفيد التقدم.""",
"""Organisation eines Filmclubs|Organisation d’un ciné-club|Film club organisation|تنظيم نادي الأفلام
Der Club trifft sich jeden zweiten Donnerstag.|Le club se réunit un jeudi sur deux.|The club meets every other Thursday.|يلتقي النادي كل خميس ثان.
Die Vorführung beginnt um neunzehn Uhr.|La séance commence à dix-neuf heures.|Screening starts at seven pm.|يبدأ العرض السابعة مساء.
Die Rechte werden vorab geprüft.|Les droits sont vérifiés avant.|Rights are checked in advance.|تفحص الحقوق مسبقا.
Mitglieder wählen Filme online.|Les membres votent en ligne.|Members vote online.|يصوت الأعضاء إلكترونيا.
Die Diskussion dauert eine halbe Stunde.|Le débat dure une demi-heure.|Discussion lasts half an hour.|تستمر المناقشة نصف ساعة.
Gäste zahlen drei Euro.|Les invités paient trois euros.|Guests pay three euros.|يدفع الضيوف ثلاثة يورو.
Ein Film braucht mindestens acht Stimmen.|Un film exige huit voix au minimum.|Films need at least eight votes.|يحتاج الفيلم ثمانية أصوات على الأقل.
Untertitel werden vor der Vorführung getestet.|Les sous-titres sont testés avant.|Subtitles are tested before screening.|تفحص الترجمة قبل العرض.
Absagen stehen am Eingang.|Les annulations sont affichées à l’entrée.|Cancellations are posted at the entrance.|تعلق الإلغاءات عند المدخل.
Die Kasse schließt nach Beginn.|La caisse ferme après le début.|The box office closes after the start.|يغلق الشباك بعد البدء.
Gemeinsame Abstimmungen erhöhen Beteiligung.|Le vote collectif favorise la participation.|Voting increases engagement.|يزيد التصويت المشاركة.
Rechte müssen auch für kleine Clubs gelten.|Les droits concernent aussi les petits clubs.|Rights matter even for small clubs.|الحقوق مهمة للأندية الصغيرة أيضا.
Drei Euro sind für Gäste vertretbar.|Trois euros sont raisonnables pour les invités.|Three euros is reasonable for guests.|ثلاثة يورو مبلغ معقول للضيوف.
Untertitel sollten immer getestet werden.|Les sous-titres doivent être testés.|Subtitles should always be tested.|ينبغي فحص الترجمة دائما.
Eine halbe Stunde Diskussion reicht oft.|Une demi-heure suffit souvent.|Half an hour is often enough.|نصف ساعة تكفي غالبا.
Onlineabstimmung braucht eine Alternative.|Le vote en ligne exige une alternative.|Online voting needs an alternative.|يحتاج التصويت الإلكتروني بديلا.
Ein Aushang hilft bei kurzfristigen Absagen.|Une affiche aide en cas d’annulation.|A notice helps with cancellations.|يفيد الإعلان عند الإلغاء.""",
"""Reiseplanung für kleine Firmen|Voyages des petites entreprises|Small business travel planning|تخطيط سفر الشركات الصغيرة
Reiseanträge müssen vorab gestellt werden.|Les demandes se font à l’avance.|Travel requests must be made in advance.|تقدم طلبات السفر مسبقا.
Bahnfahrten werden zentral gebucht.|Les trains sont réservés centralement.|Rail trips are booked centrally.|تحجز القطارات مركزيا.
Hotelkosten haben eine Obergrenze.|Les hôtels ont un plafond.|Hotels have a cost ceiling.|لتكاليف الفندق سقف.
Belege werden digital eingereicht.|Les reçus sont envoyés en ligne.|Receipts are submitted digitally.|تقدم الإيصالات رقميا.
Umbuchungen brauchen Freigabe.|Les modifications exigent accord.|Rebookings need approval.|يتطلب تغيير الحجز موافقة.
Die Abrechnung dauert höchstens zehn Tage.|Le décompte prend dix jours au maximum.|Settlement takes at most ten days.|تستغرق التسوية عشرة أيام كحد أقصى.
Private Verlängerungen werden getrennt bezahlt.|Les jours privés sont payés séparément.|Private extensions are paid separately.|تدفع الأيام الخاصة منفصلة.
Erstattungen gehen auf das Gehaltskonto.|Le remboursement va au compte de salaire.|Refunds go to the salary account.|يرسل التعويض لحساب الراتب.
Notfälle werden telefonisch gemeldet.|Les urgences sont signalées par téléphone.|Emergencies are reported by phone.|يبلغ عن الطوارئ هاتفيًا.
Die Richtlinie wird jährlich geprüft.|La règle est revue chaque année.|Policy is reviewed annually.|تراجع السياسة سنويا.
Zentrale Buchung senkt Verwaltungsaufwand.|La réservation centrale réduit les démarches.|Central booking reduces administration.|يخفض الحجز المركزي العبء الإداري.
Hotelgrenzen müssen örtliche Preise berücksichtigen.|Les plafonds doivent suivre les prix locaux.|Hotel limits must reflect local prices.|ينبغي مراعاة الأسعار المحلية.
Zehn Tage für Erstattung sind angemessen.|Dix jours de remboursement sont raisonnables.|Ten days for refunds is reasonable.|عشرة أيام للتعويض معقولة.
Digitale Belege brauchen sicheren Zugang.|Les reçus numériques exigent un accès sûr.|Digital receipts need secure access.|تحتاج الإيصالات الرقمية وصولا آمنا.
Umbuchungen sollten schnell freigegeben werden.|Les changements doivent être approuvés vite.|Rebookings need quick approval.|تحتاج التغييرات موافقة سريعة.
Private Tage müssen klar getrennt sein.|Les jours privés doivent être séparés.|Private days must be separate.|يجب فصل الأيام الخاصة.
Jährliche Prüfung verhindert veraltete Regeln.|Une revue annuelle évite les règles périmées.|Annual review prevents outdated rules.|تمنع المراجعة السنوية قدم القواعد."""
]
def load():
 def parse(s):
  lines=[L(x) for x in s.splitlines()]
  assert len(lines)==18,len(lines)
  topic=lines[0];facts=lines[1:7];rules=lines[7:11];views=lines[11:18]
  # A chronological account using explicitly related facts and transitions.
  prefixes=[
   ('Zu Beginn stellte das Team den Plan vor. ','Au début, l’équipe présente le plan. ','First the team presented the plan. ','قدم الفريق الخطة أولا. '),
   ('Im nächsten Schritt wurde geprüft, wie die Regelung funktioniert. ','Ensuite, on a vérifié le fonctionnement. ','Next the process was checked. ','ثم فحص الفريق سير العمل. '),
   ('Anschließend wurde die Durchführung vorbereitet. ','Puis la mise en œuvre a été préparée. ','Implementation was then prepared. ','ثم أعد التنفيذ. '),
   ('Bei der Umsetzung zeigte sich Folgendes: ','La mise en œuvre a montré ceci : ','Implementation showed the following: ','أظهر التنفيذ ما يلي: '),
   ('Bei der Zwischenbilanz wurde deutlich: ','Le bilan intermédiaire a montré : ','The interim review showed: ','أظهرت المراجعة المرحلية: '),
   ('Zum Abschluss kündigte die Leitung an: ','Enfin, la direction a annoncé : ','Finally, management announced: ','أعلنت الإدارة أخيرا: ')]
  seq=[{k:prefixes[i][j]+f[k] for j,k in enumerate(('de','fr','en','ar'))} for i,f in enumerate(facts)]
  seq.insert(2,{'de':'Damit alle dieselben Informationen haben, wurde ein Merkblatt vorbereitet.','fr':'Une fiche a été préparée pour tous.','en':'A sheet was prepared so everyone had the same information.','ar':'أعدت ورقة ليحصل الجميع على المعلومات نفسها.'})
  seq.insert(5,{'de':'Eine Rückfrage betraf die praktische Umsetzung.','fr':'Une question concernait la mise en pratique.','en':'A question concerned practical implementation.','ar':'تعلق سؤال بالتطبيق العملي.'})
  return dict(topic=topic,findings=facts,rules=rules,views=views,sequence=seq,voices=views[:4])
 return {'oesd':[parse(x) for x in DATA],'telc':[parse(x) for x in TELC]}
assert len(DATA)==len(TELC)==10
