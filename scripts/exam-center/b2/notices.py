"""Independent short notices for Goethe B2 Hören, with contrast and answer data."""
def L(s):return dict(zip(('de','fr','en','ar'),s.split('|')))
# Event | actual time | discarded time | condition (German, French, English, Arabic)
DATA=[
"""Lesung im Lesesaal|Lecture en salle|Reading in the hall|قراءة في القاعة;18 Uhr|18 h|6 pm|السادسة مساء;19 Uhr|19 h|7 pm|السابعة مساء;Eintritt nur mit Ausweis|Entrée sur présentation d’une carte|ID required for entry|الدخول ببطاقة فقط
Einführung in die Suche|Initiation à la recherche|Search introduction|مقدمة البحث;Dienstag|mardi|Tuesday|الثلاثاء;Mittwoch|mercredi|Wednesday|الأربعاء;Anmeldung am Schalter|Inscription au guichet|Register at the desk|التسجيل عند الشباك
Rückgabe der Tablets|Retour des tablettes|Tablet returns|إرجاع الأجهزة;16 Uhr|16 h|4 pm|الرابعة مساء;17 Uhr|17 h|5 pm|الخامسة مساء;nur am Haupteingang|Seulement à l’entrée principale|Only at the main entrance|عند المدخل الرئيسي فقط
Archivführung|Visite des archives|Archive tour|جولة الأرشيف;Samstag|samedi|Saturday|السبت;Freitag|vendredi|Friday|الجمعة;maximal zwölf Personen|Douze personnes au maximum|Maximum twelve people|اثنا عشر شخصا كحد أقصى
Buchtausch|Échange de livres|Book exchange|تبادل الكتب;10 Uhr|10 h|10 am|العاشرة صباحا;11 Uhr|11 h|11 am|الحادية عشرة صباحا;kostenlos bei Anmeldung|Gratuit sur inscription|Free with registration|مجاني عند التسجيل""",
"""Gemüseverkauf|Vente de légumes|Vegetable sale|بيع الخضار;Freitag|vendredi|Friday|الجمعة;Donnerstag|jeudi|Thursday|الخميس;nur am Nordtor|Seulement à la porte nord|Only at the north gate|عند البوابة الشمالية فقط
Marktaufbau|Installation du marché|Market setup|إعداد السوق;6 Uhr|6 h|6 am|السادسة صباحا;7 Uhr|7 h|7 am|السابعة صباحا;Zufahrt mit Anmeldung|Accès sur inscription|Access by registration|الدخول بالتسجيل
Kühlkontrolle|Contrôle frigorifique|Cooling check|فحص التبريد;8 Uhr|8 h|8 am|الثامنة صباحا;9 Uhr|9 h|9 am|التاسعة صباحا;Messgerät mitbringen|Apporter un appareil de mesure|Bring a meter|أحضر جهاز قياس
Standvergabe|Attribution des stands|Stall allocation|تخصيص الأكشاك;Montag|lundi|Monday|الاثنين;Dienstag|mardi|Tuesday|الثلاثاء;nur schriftlich|Seulement par écrit|In writing only|خطيا فقط
Abrechnung|Décompte|Settlement|المحاسبة;15 Uhr|15 h|3 pm|الثالثة مساء;16 Uhr|16 h|4 pm|الرابعة مساء;Belege erforderlich|Justificatifs requis|Receipts required|تلزم الإيصالات""",
"""Sprachschulung|Formation linguistique|Language training|تدريب اللغة;Montag|lundi|Monday|الاثنين;Dienstag|mardi|Tuesday|الثلاثاء;nur für angemeldete Teams|Pour les équipes inscrites|Registered teams only|للفرق المسجلة فقط
Fallbesprechung|Étude de cas|Case review|مراجعة الحالات;14 Uhr|14 h|2 pm|الثانية مساء;15 Uhr|15 h|3 pm|الثالثة مساء;anonymisierte Unterlagen|Documents anonymisés|Anonymised documents|وثائق مجهولة الهوية
Softwareeinführung|Présentation du logiciel|Software induction|تعريف البرنامج;Mittwoch|mercredi|Wednesday|الأربعاء;Donnerstag|jeudi|Thursday|الخميس;im Raum zwei|Salle deux|In room two|في القاعة الثانية
Teamübergabe|Passation d’équipe|Team handover|تسليم الفريق;7 Uhr|7 h|7 am|السابعة صباحا;8 Uhr|8 h|8 am|الثامنة صباحا;schriftliche Bestätigung|Confirmation écrite|Written confirmation|تأكيد خطي
Rückfragenrunde|Questions|Q&A session|جلسة أسئلة;Freitag|vendredi|Friday|الجمعة;Montag|lundi|Monday|الاثنين;online per Anmeldung|En ligne sur inscription|Online by registration|عبر الإنترنت بالتسجيل""",
"""Saatguttausch|Échange de graines|Seed exchange|تبادل البذور;Samstag|samedi|Saturday|السبت;Sonntag|dimanche|Sunday|الأحد;nur beschriftete Beutel|Sachets étiquetés uniquement|Labelled bags only|أكياس معنونة فقط
Werkzeugausgabe|Prêt d’outils|Tool collection|استلام الأدوات;9 Uhr|9 h|9 am|التاسعة صباحا;10 Uhr|10 h|10 am|العاشرة صباحا;Kaution erforderlich|Caution requise|Deposit required|يلزم تأمين
Pflegetag|Journée d’entretien|Maintenance day|يوم الصيانة;Mittwoch|mercredi|Wednesday|الأربعاء;Donnerstag|jeudi|Thursday|الخميس;Handschuhe mitbringen|Apporter des gants|Bring gloves|أحضر قفازات
Wasserprüfung|Contrôle de l’eau|Water check|فحص الماء;11 Uhr|11 h|11 am|الحادية عشرة صباحا;12 Uhr|12 h|noon|الظهر;am Gartentor|À la porte du jardin|At the garden gate|عند باب الحديقة
Parzellenvergabe|Attribution des parcelles|Plot allocation|تخصيص القطع;Freitag|vendredi|Friday|الجمعة;Samstag|samedi|Saturday|السبت;persönlich möglich|En personne possible|In person available|حضورا ممكن""",
"""Geräteannahme|Dépôt des appareils|Device intake|استلام الأجهزة;Montag|lundi|Monday|الاثنين;Dienstag|mardi|Tuesday|الثلاثاء;nur Kleingeräte|Petits appareils uniquement|Small devices only|أجهزة صغيرة فقط
Diagnoseberatung|Conseil diagnostic|Diagnosis advice|استشارة التشخيص;13 Uhr|13 h|1 pm|الواحدة مساء;14 Uhr|14 h|2 pm|الثانية مساء;Gebühr auch bei Abbruch|Frais même en cas d’arrêt|Fee even if cancelled|رسوم حتى عند الإلغاء
Ersatzteilsprechstunde|Conseil pièces|Parts clinic|استشارة القطع;Donnerstag|jeudi|Thursday|الخميس;Freitag|vendredi|Friday|الجمعة;Teile separat berechnet|Pièces facturées séparément|Parts billed separately|القطع تحاسب منفصلة
Abholung reparierter Geräte|Retrait des appareils|Repair collection|استلام الأجهزة المصلحة;16 Uhr|16 h|4 pm|الرابعة مساء;18 Uhr|18 h|6 pm|السادسة مساء;Beleg mitbringen|Apporter le reçu|Bring the receipt|أحضر الإيصال
Werkstattführung|Visite de l’atelier|Workshop tour|جولة الورشة;Samstag|samedi|Saturday|السبت;Sonntag|dimanche|Sunday|الأحد;Kinder nur mit Begleitung|Enfants accompagnés uniquement|Children accompanied only|الأطفال مع مرافق فقط""",
"""Radmitnahme|Transport de vélos|Bike carriage|نقل الدراجات;ab 10 Uhr|dès 10 h|from 10 am|من العاشرة صباحا;ab 9 Uhr|dès 9 h|from 9 am|من التاسعة صباحا;nicht zur Hauptverkehrszeit|Hors pointe|Off-peak only|خارج الذروة فقط
Gruppenfahrt|Voyage en groupe|Group journey|رحلة جماعية;Freitag|vendredi|Friday|الجمعة;Samstag|samedi|Saturday|السبت;ab zehn Personen anmelden|Inscription dès dix personnes|Register from ten people|التسجيل من عشرة أشخاص
Aufzugservice|Service ascenseur|Lift assistance|مساعدة المصعد;8 Uhr|8 h|8 am|الثامنة صباحا;9 Uhr|9 h|9 am|التاسعة صباحا;am Bahnsteig anfragen|Demander sur le quai|Ask on the platform|اسأل على الرصيف
Ersatzbus|Bus de remplacement|Replacement bus|الحافلة البديلة;20 Uhr|20 h|8 pm|الثامنة مساء;21 Uhr|21 h|9 pm|التاسعة مساء;Fahrkarten gelten weiter|Billets toujours valables|Tickets remain valid|التذاكر سارية
Erstattungsberatung|Conseil remboursement|Refund advice|استشارة التعويض;Mittwoch|mercredi|Wednesday|الأربعاء;Donnerstag|jeudi|Thursday|الخميس;Antrag binnen sieben Tagen|Demande sous sept jours|Claim within seven days|الطلب خلال سبعة أيام""",
"""Förderberatung|Conseil financement|Funding advice|استشارة التمويل;15. Mai|15 mai|15 May|15 مايو;15. Juni|15 juin|15 June|15 يونيو;kein Eigenanteil nötig|Aucun apport requis|No contribution required|لا مساهمة مطلوبة
Jurytermin|Réunion du jury|Panel meeting|اجتماع اللجنة;Montag|lundi|Monday|الاثنين;Dienstag|mardi|Tuesday|الثلاثاء;nicht öffentlich|À huis clos|Closed to public|مغلق للجمهور
Kostenberatung|Conseil coûts|Cost advice|استشارة التكاليف;10 Uhr|10 h|10 am|العاشرة صباحا;11 Uhr|11 h|11 am|الحادية عشرة صباحا;Bewirtung ausgeschlossen|Accueil exclu|Hospitality excluded|الضيافة مستثناة
Berichtsabgabe|Remise du rapport|Report submission|تسليم التقرير;Freitag|vendredi|Friday|الجمعة;Donnerstag|jeudi|Thursday|الخميس;höchstens fünf Seiten|Cinq pages maximum|Five pages maximum|خمس صفحات كحد أقصى
Verlängerungsantrag|Demande de prolongation|Extension request|طلب التمديد;16 Uhr|16 h|4 pm|الرابعة مساء;17 Uhr|17 h|5 pm|الخامسة مساء;vor Projektende|Avant la fin du projet|Before project end|قبل نهاية المشروع""",
"""Ladezonenprüfung|Contrôle de livraison|Loading bay check|فحص منطقة التحميل;Dienstag|mardi|Tuesday|الثلاثاء;Mittwoch|mercredi|Wednesday|الأربعاء;höchstens zwanzig Minuten|Vingt minutes maximum|Twenty minutes maximum|عشرون دقيقة كحد أقصى
Buchungsservice|Service réservation|Booking service|خدمة الحجز;9 Uhr|9 h|9 am|التاسعة صباحا;10 Uhr|10 h|10 am|العاشرة صباحا;Buchung freiwillig|Réservation facultative|Booking optional|الحجز اختياري
Radwegkontrolle|Contrôle piste cyclable|Cycle lane check|فحص مسار الدراجات;Donnerstag|jeudi|Thursday|الخميس;Freitag|vendredi|Friday|الجمعة;Gehwege frei halten|Libérer les trottoirs|Keep pavements clear|اترك الأرصفة خالية
Sondergenehmigung|Permis spécial|Special permit|تصريح خاص;11 Uhr|11 h|11 am|الحادية عشرة صباحا;12 Uhr|12 h|noon|الظهر;nur für einen Tag|Un jour seulement|One day only|ليوم واحد فقط
Lieferstatistik|Statistiques des livraisons|Delivery figures|إحصاءات التوصيل;Freitag|vendredi|Friday|الجمعة;Samstag|samedi|Saturday|السبت;monatliche Veröffentlichung|Publication mensuelle|Monthly publication|نشر شهري""",
"""Portalberatung|Conseil portail|Portal advice|استشارة البوابة;Montag|lundi|Monday|الاثنين;Dienstag|mardi|Tuesday|الثلاثاء;Bestätigung erforderlich|Confirmation requise|Confirmation required|يلزم تأكيد
Telefonsprechstunde|Consultation téléphonique|Phone consultation|استشارة هاتفية;14 Uhr|14 h|2 pm|الثانية مساء;15 Uhr|15 h|3 pm|الثالثة مساء;Buchung möglich|Réservation possible|Booking available|الحجز متاح
Nachrichtenprüfung|Vérification messages|Message review|فحص الرسائل;Mittwoch|mercredi|Wednesday|الأربعاء;Donnerstag|jeudi|Thursday|الخميس;keine Diagnosen im Text|Aucun diagnostic écrit|No diagnoses in text|لا تشخيص في النص
Vollmachtsprüfung|Contrôle procuration|Authorisation review|فحص التفويض;10 Uhr|10 h|10 am|العاشرة صباحا;11 Uhr|11 h|11 am|الحادية عشرة صباحا;vor dem Termin|Avant le rendez-vous|Before appointment|قبل الموعد
Ausfallservice|Service en cas de panne|Outage service|خدمة الأعطال;Freitag|vendredi|Friday|الجمعة;Montag|lundi|Monday|الاثنين;Telefonnummer auf der Website|Numéro sur le site|Number on website|الرقم في الموقع""",
"""Kursanmeldung|Inscription au cours|Course registration|تسجيل الدورة;Donnerstag|jeudi|Thursday|الخميس;Freitag|vendredi|Friday|الجمعة;zehn Tage vor Beginn|Dix jours avant|Ten days before|قبل البداية بعشرة أيام
Praxisprüfung|Épreuve pratique|Practical test|اختبار عملي;9 Uhr|9 h|9 am|التاسعة صباحا;10 Uhr|10 h|10 am|العاشرة صباحا;vor Ort erforderlich|Présence requise|In person required|يلزم الحضور
Geräteausgabe|Remise du matériel|Equipment pickup|استلام الأجهزة;Montag|lundi|Monday|الاثنين;Dienstag|mardi|Tuesday|الثلاثاء;nach Prüfung der Geräte|Après vérification|After checks|بعد الفحص
Teilzeitberatung|Conseil temps partiel|Part-time advice|استشارة الدوام الجزئي;15 Uhr|15 h|3 pm|الثالثة مساء;16 Uhr|16 h|4 pm|الرابعة مساء;keine Zusatzgebühr|Sans supplément|No extra fee|دون رسوم إضافية
Kursänderungen|Modifications du cours|Course changes|تغييرات الدورة;Freitag|vendredi|Friday|الجمعة;Samstag|samedi|Saturday|السبت;per Dienstmail|Par courriel professionnel|By work email|بالبريد المهني"""
]
def load():
    result=[]
    for block in DATA:
        rows=[]
        for line in block.splitlines():
            a,t,other,c=map(L,line.split(';'))
            rows.append((a,t,other,c))
        assert len(rows)==5
        result.append(rows)
    return result
