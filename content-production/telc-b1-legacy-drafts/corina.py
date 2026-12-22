"""Corina: same themes as Karla, with distinct wording and details in the source."""
def corina(karla, rows):
    ads=rows(karla["ads"],5)
    ads[2]=["Blumenzauber","Samstagswerkstatt an der Volkshochschule. Mit Blättern, Blumen und Früchten gestalten Sie eigene Geschenkideen.","Atelier du samedi à l’université populaire. Créez des cadeaux avec des feuilles, des fleurs et des fruits.","Saturday workshop at the adult education centre. Make gifts using leaves, flowers and fruit.","ورشة السبت في مركز تعليم الكبار. اصنع هدايا من الأوراق والزهور والفاكهة."]
    ads[6]=["NAKORN Thai Restaurant","Thailändische Küche in Kassel. Werktags von 11 bis 23 Uhr geöffnet, samstags von 14 bis 23 Uhr und sonntags von 14 bis 22 Uhr.","Cuisine thaïlandaise à Kassel. Ouvert en semaine de 11 à 23 h, le samedi de 14 à 23 h et le dimanche de 14 à 22 h.","Thai food in Kassel. Open weekdays 11 a.m. to 11 p.m., Saturdays 2 to 11 p.m. and Sundays 2 to 10 p.m.","مطبخ تايلاندي في كاسل. مفتوح أيام الأسبوع من 11 إلى 23، والسبت من 14 إلى 23، والأحد من 14 إلى 22."]
    ads[8]=["Lernstudio Barbarossa","Einzelunterricht in Mathematik und Englisch bis zum Abitur. Eine kostenlose Probestunde ist möglich.","Cours particuliers de mathématiques et d’anglais jusqu’au bac. Une séance d’essai gratuite est possible.","Individual maths and English tuition up to the school-leaving exam. A free trial lesson is available.","دروس فردية في الرياضيات والإنجليزية حتى الثانوية العامة. يمكن أخذ حصة تجريبية مجانية."]
    ads[9]=["BUGA","Die Bundesgartenschau zeigt einen Landschaftspark mit rund zwei Millionen Blumen und ein Orchideen-Haus. Täglich von 9 bis 20 Uhr geöffnet, auch bei Regen.","La BUGA présente un parc paysager avec environ deux millions de fleurs et une serre aux orchidées. Ouvert chaque jour de 9 à 20 h, même sous la pluie.","The BUGA features a landscaped park with about two million flowers and an orchid house. Open daily 9 a.m. to 8 p.m., even in rain.","يعرض معرض BUGA متنزهًا فيه نحو مليوني زهرة وبيتًا للأوركيد. مفتوح يوميًا من 9 إلى 20 حتى عند المطر."]
    situations=rows(karla["situations"])
    reasons=rows(karla["reasons"])
    order=[5,6,7,8,9,0,1,2,3,4]
    reasons[7]={"de":"Das Thai-Restaurant ist werktags ab 11 Uhr geöffnet, also auch am Montag.","fr":"Le restaurant thaïlandais est ouvert en semaine dès 11 h, donc le lundi.","en":"The Thai restaurant opens at 11 a.m. on weekdays, including Monday.","ar":"يفتح المطعم التايلاندي أيام الأسبوع من الساعة 11، بما فيها الاثنين."}
    return {"ads":"\n".join("|".join(a) for a in ads),
            "situations":"\n".join("|".join(situations[i][l] for l in ("de","fr","en","ar")) for i in order),
            "answers":"".join(karla["answers"][i] for i in order),
            "reasons":"\n".join("|".join(reasons[i][l] for l in ("de","fr","en","ar")) for i in order)}
