"""Original B2 source material. Each line contains German, French, English and Arabic."""
def rows(s):
    return [dict(zip(('de','fr','en','ar'), line.split('|'))) for line in s.strip().splitlines() if line.strip()]

# Each pack contains four contrasting views, a sequence of six linked decisions,
# six report findings, seven opinions and four regulations.
PACKS = []
def pack(topic, voices, sequence, findings, views, rules):
    result = dict(topic=rows(topic)[0], voices=rows(voices), sequence=rows(sequence),
                  findings=rows(findings), views=rows(views), rules=rows(rules))
    assert [len(result[k]) for k in ('voices','sequence','findings','views','rules')] == [4,8,6,7,4]
    PACKS.append(result)

pack(
'Bibliotheken als Lernorte|Les bibliothèques comme lieux d’étude|Libraries as learning spaces|المكتبات كأماكن للتعلم',
"""Ich komme zum Lernen her, weil meine Wohnung laut ist. Einen Platz reserviere ich nie, denn mein Dienstplan ändert sich oft.|Je viens étudier car mon logement est bruyant. Je ne réserve jamais car mes horaires changent souvent.|I study here because my flat is noisy. I never book because my shifts change often.|آتي للدراسة لأن منزلي صاخب. لا أحجز لأن مناوباتي تتغير كثيرا.
Für meine Beratung brauche ich einen geschlossenen Raum. Die offenen Tische helfen mir wegen der vertraulichen Gespräche nicht.|Pour mes consultations, il me faut une salle fermée. Les tables ouvertes ne conviennent pas aux échanges confidentiels.|I need a closed room for consultations. Open tables do not work for confidential conversations.|أحتاج إلى غرفة مغلقة للاستشارات. لا تناسبني الطاولات المفتوحة للمحادثات السرية.
Ich betreue die Kindergruppe am Samstag. Die Spiele können wir inzwischen ausleihen und später gemeinsam ausprobieren.|J’encadre le groupe d’enfants le samedi. Nous pouvons désormais emprunter les jeux et les essayer ensemble plus tard.|I supervise the Saturday children’s group. We can now borrow games and try them together later.|أشرف على مجموعة الأطفال السبت. يمكننا الآن استعارة الألعاب وتجربتها معا لاحقا.
Ich digitalisiere alte Fotos für das Stadtarchiv. Wichtig ist mir ein Scanner, der auch große Vorlagen ohne Knicken erfasst.|Je numérise des photos pour les archives. Il me faut un scanner qui accepte les grands formats sans les plier.|I digitise old photos for the archive. I need a scanner that handles large originals without bending them.|أرقمن صورا قديمة للأرشيف. أحتاج ماسحا يتعامل مع الأصول الكبيرة دون ثنيها.""",
"""Zunächst meldeten sich auffallend viele Menschen für einen Arbeitsplatz an.|Au début, beaucoup de personnes ont demandé une place.|Initially, unusually many people applied for a desk.|في البداية طلب كثيرون مكانا للعمل.
Deshalb führte die Leitung ein Buchungssystem ein.|La direction a donc introduit un système de réservation.|Management therefore introduced a booking system.|لذلك أدخلت الإدارة نظام حجز.
Das System zeigte allerdings nicht, wie viele gebuchte Plätze tatsächlich genutzt wurden.|Mais il ne montrait pas combien de places étaient réellement utilisées.|However, it did not show how many booked desks were actually used.|لكنه لم يبين عدد الأماكن المستخدمة فعليا.
Um das zu ermitteln, zählte das Team zwei Wochen lang die Anwesenden.|Pour le savoir, l’équipe a compté les présents durant deux semaines.|To find out, staff counted visitors for two weeks.|لمعرفة ذلك أحصى الفريق الحاضرين أسبوعين.
Dabei blieb am Abend fast ein Drittel der reservierten Plätze frei.|Le soir, près d’un tiers des places réservées restait libre.|In the evenings almost a third of reserved desks were empty.|بقي نحو ثلث الأماكن المحجوزة فارغا مساء.
Daraufhin verkürzte die Leitung die Frist für ungenutzte Buchungen.|La direction a alors raccourci le délai des réservations inutilisées.|Management then shortened the deadline for unused bookings.|فقصرت الإدارة مهلة الحجوزات غير المستخدمة.
Wer nun mehr als zehn Minuten verspätet ist, verliert die Reservierung.|Désormais, après dix minutes de retard la réservation est perdue.|Anyone over ten minutes late now loses the reservation.|يفقد المتأخر أكثر من عشر دقائق حجزه الآن.
Seitdem lassen sich freie Plätze kurzfristig vergeben.|Depuis, les places libres peuvent être attribuées rapidement.|Since then, free desks can be reassigned at short notice.|ومنذ ذلك الحين يمكن تخصيص الأماكن الحرة بسرعة.""",
"""Die neue Lernzone öffnet werktags um sieben Uhr.|La zone d’étude ouvre à sept heures en semaine.|The new study zone opens at seven on weekdays.|تفتح منطقة الدراسة الجديدة الساعة السابعة في أيام العمل.
Für die Gruppenzimmer ist eine Anmeldung erforderlich.|Il faut réserver les salles de groupe.|Group rooms require registration.|تتطلب غرف المجموعات تسجيلا.
Einzelflächen bleiben ohne Anmeldung zugänglich.|Les places individuelles restent libres d’accès.|Individual desks remain accessible without booking.|تبقى الأماكن الفردية متاحة دون تسجيل.
Die Kosten für die Umbauten trug die Stadt allein.|La ville a financé seule les travaux.|The city alone paid for the alterations.|تحملت المدينة وحدها تكلفة التعديلات.
Das Institut liefert lediglich die Geräte.|L’institut fournit uniquement les appareils.|The institute only supplies equipment.|يوفر المعهد الأجهزة فقط.
Im Winter wird die Auslastung erneut überprüft.|La fréquentation sera réexaminée en hiver.|Usage will be reviewed again in winter.|تراجع نسبة الاستخدام مجددا في الشتاء.""",
"""Ich möchte kurze Besuche ohne jede Anmeldung ermöglichen.|Je veux permettre de courtes visites sans inscription.|I want short visits to be possible without registration.|أريد السماح بزيارات قصيرة دون تسجيل.
Für konzentrierte Gruppenarbeit sind geschlossene Räume unverzichtbar.|Les salles fermées sont indispensables au travail de groupe concentré.|Closed rooms are essential for focused group work.|الغرف المغلقة ضرورية لعمل المجموعات بتركيز.
Die Geräte sollten auch abends ausgeliehen werden können.|Le matériel devrait aussi pouvoir être emprunté le soir.|Equipment should also be available to borrow in the evening.|ينبغي إتاحة استعارة الأجهزة مساء أيضا.
Eine längere Öffnungszeit lohnt sich nur mit zusätzlichem Personal.|Une ouverture plus longue n’a de sens qu’avec du personnel supplémentaire.|Longer hours only make sense with extra staff.|لا جدوى من تمديد الدوام دون موظفين إضافيين.
Ich würde zuerst die Beleuchtung verbessern und erst danach neue Möbel kaufen.|J’améliorerais d’abord l’éclairage avant d’acheter des meubles.|I would improve lighting before buying furniture.|سأحسن الإضاءة أولا ثم أشتري الأثاث.
Eine kleine Gebühr für Sonderleistungen halte ich für vertretbar.|Un petit tarif pour les services spéciaux me paraît acceptable.|I consider a small fee for special services reasonable.|أرى رسما صغيرا للخدمات الخاصة مقبولا.
Die Bibliothek sollte vor allem Raum für Veranstaltungen bieten.|La bibliothèque devrait surtout accueillir des événements.|The library should primarily provide event space.|ينبغي للمكتبة توفير مكان للفعاليات بالدرجة الأولى.""",
"""Die Anmeldung für einen Gruppenraum ist spätestens am Vortag möglich.|La réservation d’une salle de groupe se fait au plus tard la veille.|Group rooms must be booked by the previous day.|يجب حجز غرفة المجموعة في موعد أقصاه اليوم السابق.
Geräte dürfen nur mit einem gültigen Bibliotheksausweis ausgeliehen werden.|Il faut une carte valide pour emprunter les appareils.|A valid library card is required to borrow equipment.|تلزم بطاقة مكتبة سارية لاستعارة الأجهزة.
Für öffentliche Lesungen ist die schriftliche Zustimmung der Leitung nötig.|Les lectures publiques nécessitent l’accord écrit de la direction.|Public readings require written approval from management.|تتطلب القراءات العامة موافقة خطية من الإدارة.
Die Rückgabe ausgeliehener Geräte erfolgt am Serviceschalter.|Les appareils empruntés sont rendus au guichet.|Borrowed equipment must be returned to the service desk.|تعاد الأجهزة المستعارة إلى مكتب الخدمة.""")
