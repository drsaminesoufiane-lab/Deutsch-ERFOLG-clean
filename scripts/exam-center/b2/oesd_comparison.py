"""Original comparison interviews for ÖSD B2 Hören, Aufgabe 2.
Rows 1–5 compare quantities. Rows 6–10 compare included features.
"""
def L(s):
 d=dict(zip(('de','fr','en','ar'),s.split('|')))
 assert len(d)==4,s
 return d
# Each row has three different numeric values, then the offers containing each feature.
DATA=[
("drei Lernräume|trois salles d’étude|three study rooms|ثلاث قاعات دراسة",
["7 Uhr","8 Uhr","9 Uhr"],["12 Euro","15 Euro","18 Euro"],["6 Plätze","10 Plätze","14 Plätze"],["30 Minuten","45 Minuten","60 Minuten"],["2 Tage","3 Tage","5 Tage"],
["WLAN|wifi|Wi-Fi|واي فاي","Beamer|vidéoprojecteur|projector|جهاز عرض","Küche|cuisine|kitchen|مطبخ","Schließfächer|casiers|lockers|خزائن","barrierefreier Zugang|accès sans marche|step-free access|وصول ميسر"]),
("drei Museumsführungen|trois visites de musée|three museum tours|ثلاث جولات متحفية",
["10 Uhr","11 Uhr","14 Uhr"],["8 Euro","12 Euro","16 Euro"],["8 Personen","12 Personen","16 Personen"],["45 Minuten","60 Minuten","90 Minuten"],["1 Tag","2 Tage","4 Tage"],
["Audioguide|audioguide|audio guide|دليل صوتي","Kinderprogramm|programme enfant|children’s programme|برنامج أطفال","Fotografie erlaubt|photos autorisées|photography allowed|التصوير مسموح","Café|café|café|مقهى","Führung auf Englisch|visite en anglais|English tour|جولة بالإنجليزية"]),
("drei Kühlräume|trois chambres froides|three cold rooms|ثلاث غرف تبريد",
["6 Uhr","7 Uhr","8 Uhr"],["20 Euro","25 Euro","30 Euro"],["4 Fächer","8 Fächer","12 Fächer"],["15 Minuten","20 Minuten","30 Minuten"],["3 Tage","5 Tage","7 Tage"],
["Temperaturalarm|alarme température|temperature alarm|إنذار الحرارة","Rampe|rampe|ramp|منحدر","Nachtzugang|accès de nuit|night access|دخول ليلي","Reinigungsdienst|nettoyage|cleaning service|خدمة تنظيف","Notstrom|courant de secours|backup power|كهرباء احتياطية"]),
("drei Instrumentenverleihe|trois loueurs d’instruments|three instrument loans|ثلاث خدمات لإعارة الآلات",
["9 Uhr","10 Uhr","12 Uhr"],["10 Euro","20 Euro","30 Euro"],["2 Wochen","4 Wochen","6 Wochen"],["50 Euro","80 Euro","100 Euro"],["1 Tag","2 Tage","3 Tage"],
["Versicherung|assurance|insurance|تأمين","Zubehör|accessoires|accessories|ملحقات","Lieferung|livraison|delivery|توصيل","Einweisung|initiation|instruction|تدريب أولي","Onlinebuchung|réservation en ligne|online booking|حجز إلكتروني"]),
("drei Messprogramme|trois programmes de mesure|three monitoring programmes|ثلاثة برامج قياس",
["Montag","Mittwoch","Freitag"],["15 Euro","25 Euro","35 Euro"],["2 Proben","4 Proben","6 Proben"],["20 Minuten","40 Minuten","60 Minuten"],["1 Monat","2 Monate","3 Monate"],
["Rohdaten|données brutes|raw data|بيانات خام","Laborprüfung|analyse en laboratoire|lab test|فحص مختبري","Schulung|formation|training|تدريب","Warnmeldung|alerte|alert|تنبيه","Vor-Ort-Termin|visite sur place|site visit|زيارة ميدانية"]),
("drei Lieferdienste|trois services de livraison|three delivery services|ثلاث خدمات توصيل",
["20 Uhr","21 Uhr","22 Uhr"],["12 Euro","18 Euro","24 Euro"],["3 Stopps","5 Stopps","7 Stopps"],["30 Minuten","45 Minuten","60 Minuten"],["2 Fahrer","3 Fahrer","4 Fahrer"],
["Kühlboxen|caisses froides|cool boxes|صناديق تبريد","Ersatzwagen|véhicule de secours|backup van|سيارة بديلة","digitale Quittung|reçu numérique|digital receipt|إيصال رقمي","Live-Tracking|suivi en direct|live tracking|تتبع مباشر","Wochenenddienst|service le week-end|weekend service|خدمة العطلة"]),
("drei Theaterführungen|trois visites de théâtre|three theatre tours|ثلاث جولات مسرحية",
["13 Uhr","15 Uhr","17 Uhr"],["9 Euro","14 Euro","19 Euro"],["10 Personen","15 Personen","20 Personen"],["40 Minuten","60 Minuten","80 Minuten"],["1 Sprache","2 Sprachen","4 Sprachen"],
["Bühnenzugang|accès à la scène|stage access|وصول للمسرح","Programmheft|programme papier|printed programme|برنامج مطبوع","Untertitel|sous-titres|subtitles|ترجمة مكتوبة","Fotopause|pause photo|photo break|استراحة تصوير","Gruppenrabatt|réduction groupe|group discount|خصم مجموعة"]),
("drei Fahrradwerkstätten|trois ateliers vélo|three bicycle workshops|ثلاث ورش دراجات",
["8 Uhr","9 Uhr","10 Uhr"],["15 Euro","25 Euro","35 Euro"],["1 Tag","2 Tage","3 Tage"],["20 Minuten","30 Minuten","50 Minuten"],["4 Stationen","6 Stationen","8 Stationen"],
["Ersatzteile|pièces|spare parts|قطع غيار","Abholservice|collecte|collection service|خدمة جمع","Reparaturbericht|rapport réparation|repair report|تقرير إصلاح","Notdienst|service urgence|emergency service|طوارئ","App-Meldung|signalement par application|app reporting|بلاغ بالتطبيق"]),
("drei Archivdienste|trois services d’archives|three archive services|ثلاث خدمات أرشيف",
["9 Uhr","11 Uhr","14 Uhr"],["10 Euro","20 Euro","30 Euro"],["5 Seiten","10 Seiten","15 Seiten"],["30 Minuten","60 Minuten","90 Minuten"],["1 Woche","2 Wochen","3 Wochen"],
["Quellenprüfung|vérification des sources|source check|فحص المصادر","Namensschutz|protection des noms|name protection|حماية الأسماء","Digitalisierung|numérisation|digitisation|رقمنة","Beratung|conseil|consultation|استشارة","Jahreszugang|accès annuel|annual access|وصول سنوي"]),
("drei Lernprogramme|trois programmes d’étude|three learning programmes|ثلاثة برامج تعلم",
["Montag","Donnerstag","Freitag"],["20 Euro","40 Euro","60 Euro"],["4 Wochen","8 Wochen","12 Wochen"],["30 Minuten","45 Minuten","60 Minuten"],["6 Personen","9 Personen","12 Personen"],
["Partnervermittlung|mise en relation|partner matching|توفيق الشركاء","Lernmaterial|supports|materials|مواد تعليمية","Beratung|conseil|advice|استشارة","Bescheinigung|attestation|certificate|شهادة","Onlinezugang|accès en ligne|online access|وصول إلكتروني"])
]
CATEGORIES=[
"Beginn|début|start|البداية","Preis|prix|price|السعر","Umfang|quantité|quantity|الكمية","Dauer|durée|duration|المدة","Zusatzangabe|précision|additional detail|تفصيل إضافي"]
# Each row rotates the three quantities to avoid a fixed ordering.
MASKS=['AB','C','AC','B','BC']
def value_words(v):
 days={"Montag":"Montag|lundi|Monday|الاثنين","Mittwoch":"Mittwoch|mercredi|Wednesday|الأربعاء","Donnerstag":"Donnerstag|jeudi|Thursday|الخميس","Freitag":"Freitag|vendredi|Friday|الجمعة"}
 if v in days:return L(days[v])
 number,unit=v.split(' ',1)
 units={"Uhr":("h","o’clock","الساعة"),"Euro":("euros","euros","يورو"),"Plätze":("places","seats","مقاعد"),"Minuten":("minutes","minutes","دقيقة"),"Tag":("jour","day","يوم"),"Tage":("jours","days","أيام"),"Wochen":("semaines","weeks","أسابيع"),"Woche":("semaine","week","أسبوع"),"Fächer":("compartiments","compartments","خانات"),"Personen":("personnes","people","أشخاص"),"Proben":("échantillons","samples","عينات"),"Stopps":("arrêts","stops","محطات"),"Fahrer":("conducteurs","drivers","سائقون"),"Sprache":("langue","language","لغة"),"Sprachen":("langues","languages","لغات"),"Stationen":("stations","stations","محطات"),"Seiten":("pages","pages","صفحات"),"Monat":("mois","month","شهر"),"Monate":("mois","months","أشهر")}
 fr,en,ar=units[unit]
 return dict(de=v,fr=number+' '+fr,en=number+' '+en,ar=(ar+' '+number if unit=='Uhr' else number+' '+ar))
def make(m):
 title,*items=DATA[m-1]
 rows=[]
 for i,values in enumerate(items[:5]):
  offset=(m+i)%3
  vals=values[offset:]+values[:offset]
  rows.append((L(CATEGORIES[i]),[value_words(v) for v in vals]))
 for i,feature in enumerate(items[5]):
  mask=MASKS[(i+m-1)%5]
  rows.append((L(feature),[c in mask for c in 'ABC']))
 return L(title),rows
