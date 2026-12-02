export type Level = 'B1' | 'B2'

const originalTopics = {
  B1: [
    {
      de: 'Arbeit im Homeoffice oder im Büro?',
      en: 'Working from home or at the office?',
      fr: 'Travailler à domicile ou au bureau ?',
      ar: 'العمل من المنزل أم من المكتب؟',
    },
    {
      de: 'Leben in der Großstadt oder auf dem Land?',
      en: 'Living in a big city or in the countryside?',
      fr: 'Vivre dans une grande ville ou à la campagne ?',
      ar: 'العيش في مدينة كبيرة أم في البادية؟',
    },
    {
      de: 'Sport im Alltag – wie wichtig ist Bewegung?',
      en: 'Sport in everyday life – how important is exercise?',
      fr: 'Le sport au quotidien – quelle importance a l’activité physique ?',
      ar: 'الرياضة في الحياة اليومية – ما أهمية النشاط البدني؟',
    },
    {
      de: 'Einkaufen: online oder im Geschäft?',
      en: 'Shopping online or in stores?',
      fr: 'Faire ses achats en ligne ou en magasin ?',
      ar: 'التسوق عبر الإنترنت أم من المتاجر؟',
    },
    {
      de: 'Freunde finden: im echten Leben oder über soziale Medien?',
      en: 'Making friends in real life or through social media?',
      fr: 'Se faire des amis dans la vie réelle ou sur les réseaux sociaux ?',
      ar: 'التعرف على الأصدقاء في الواقع أم عبر وسائل التواصل الاجتماعي؟',
    },
    {
      de: 'Gesunde Ernährung im stressigen Alltag',
      en: 'Healthy eating in a busy everyday life',
      fr: 'Une alimentation saine dans un quotidien stressant',
      ar: 'التغذية الصحية في الحياة اليومية المزدحمة',
    },
  ],
  B2: [
    {
      de: 'Künstliche Intelligenz in Beruf und Ausbildung',
      en: 'Artificial intelligence in work and education',
      fr: 'L’intelligence artificielle dans le travail et la formation',
      ar: 'الذكاء الاصطناعي في العمل والتكوين',
    },
    {
      de: 'Fachkräftemangel – Ursachen und Lösungsansätze',
      en: 'The shortage of skilled workers – causes and solutions',
      fr: 'La pénurie de main-d’œuvre qualifiée – causes et solutions',
      ar: 'نقص الكفاءات المهنية – الأسباب والحلول',
    },
    {
      de: 'Digitalisierung an Schulen und Hochschulen',
      en: 'Digitalization in schools and universities',
      fr: 'La numérisation dans les écoles et les universités',
      ar: 'الرقمنة في المدارس والجامعات',
    },
    {
      de: 'Nachhaltigkeit im Alltag: Pflicht für alle oder persönliche Entscheidung?',
      en: 'Sustainability in everyday life: everyone’s duty or a personal choice?',
      fr: 'La durabilité au quotidien : obligation pour tous ou choix personnel ?',
      ar: 'الاستدامة في الحياة اليومية: واجب على الجميع أم اختيار شخصي؟',
    },
    {
      de: 'Work-Life-Balance: Wie viel Arbeit ist gesund?',
      en: 'Work-life balance: how much work is healthy?',
      fr: 'Équilibre entre vie professionnelle et vie privée : quelle quantité de travail est saine ?',
      ar: 'التوازن بين العمل والحياة: ما مقدار العمل الصحي؟',
    },
    {
      de: 'Öffentliche Verkehrsmittel statt Auto?',
      en: 'Public transport instead of cars?',
      fr: 'Les transports en commun plutôt que la voiture ?',
      ar: 'وسائل النقل العمومي بدلاً من السيارة؟',
    },
  ],
}

export const modes = {
  "repeat": {
    "de": "Nachsprechen",
    "fr": "Prononciation et répétition",
    "en": "Pronunciation and repetition",
    "ar": "النطق والتكرار",
    "steps": [
      "Modell hören",
      "Satz wiederholen",
      "Schwierige Wörter üben",
      "Satz frei wiederholen"
    ],
    "prompt": "Sprich einen kurzen Beispielsatz zum Thema vor. Warte auf die Wiederholung. Bitte bei Abweichungen um eine erneute Wiederholung. Übe schwierige Wörter einzeln, steigere dann die Länge. Gib nie vor, einen Lautfehler sicher gehört zu haben, wenn du unsicher bist."
  },
  "roleplay": {
    "de": "Rollenspiel",
    "fr": "Conversation en situation réelle",
    "en": "Real-life conversation",
    "ar": "محادثة في موقف واقعي",
    "steps": [
      "Situation und Rollen",
      "Gespräch eröffnen",
      "Fragen und reagieren",
      "Lösung und Abschluss"
    ],
    "prompt": "Erfinde eine realistische Situation passend zum Thema. Erkläre beide Rollen und das Ziel. Spiele die Gegenrolle, frage nach Details, reagiere natürlich und führe zu einer Lösung und Verabschiedung."
  },
  "planning": {
    "de": "Gemeinsam etwas planen",
    "fr": "Planification à deux",
    "en": "Planning together",
    "ar": "التخطيط معًا",
    "steps": [
      "Ziel vereinbaren",
      "Wann und wo?",
      "Aufgaben, Budget und Material",
      "Vorschläge abwägen",
      "Entscheidung und Zusammenfassung"
    ],
    "prompt": "Plant gemeinsam eine Aktivität. Erkläre das gemeinsame Ziel, gib passende Stichpunkte. Besprecht Zeitpunkt, Ort, benötigte Dinge, Kosten und Aufgaben soweit sinnvoll. Mache Vorschläge, lehne gelegentlich höflich ab, verhandle Alternativen. Am Ende fasst der Lernende die vereinbarte Planung zusammen."
  },
  "discussion": {
    "de": "Diskussion",
    "fr": "Discussion argumentée",
    "en": "Structured discussion",
    "ar": "نقاش بالحجج",
    "steps": [
      "Thema und Meinung",
      "Argumente mit Beispielen",
      "Gegenargumente",
      "Reaktion und Fazit"
    ],
    "prompt": "Stelle eine kontroverse, zum Thema passende Frage. Bitte um eine klare Meinung und Gründe mit Beispielen. Bringe ein sachliches Gegenargument, fordere eine Reaktion und einen Kompromiss oder ein Fazit. Lass den Lernenden mehr sprechen als dich."
  },
  "presentation": {
    "de": "Präsentation",
    "fr": "Présentation orale",
    "en": "Oral presentation",
    "ar": "عرض شفهي",
    "steps": [
      "Einleitung",
      "Persönliche Erfahrung",
      "Situation im Heimatland",
      "Vorteile und Nachteile",
      "Eigene Meinung und Schluss",
      "Rückfragen"
    ],
    "prompt": "Gib zuerst das Thema und die Gliederung vor. Bitte den Lernenden um eine Einleitung, persönliche Erfahrung, Situation im Heimatland, Vor- und Nachteile, eigene Meinung, Schluss und Dank. Bei B2 zusätzlich Alternativen und differenzierte Argumente. Lass ihn frei vortragen, unterbrich nicht unnötig. Frage danach konkret nach."
  }
} as const
export type SpeakingMode = keyof typeof modes
export const modeIds = Object.keys(modes) as SpeakingMode[]
export function isValidMode(value: unknown): value is SpeakingMode {
 return typeof value === 'string' && Object.prototype.hasOwnProperty.call(modes,value)
}
type Topic = {level: Level; mode: SpeakingMode; de:string;fr:string;en:string;ar:string}
const addedTopics: Topic[] = [
  {
    "level": "B1",
    "mode": "repeat",
    "de": "Sich vorstellen",
    "fr": "Se présenter",
    "en": "Introducing yourself",
    "ar": "التعريف بالنفس"
  },
  {
    "level": "B1",
    "mode": "repeat",
    "de": "Familie und Freunde",
    "fr": "La famille et les amis",
    "en": "Family and friends",
    "ar": "العائلة والأصدقاء"
  },
  {
    "level": "B1",
    "mode": "repeat",
    "de": "Tagesablauf und Uhrzeiten",
    "fr": "Routine quotidienne et horaires",
    "en": "Daily routine and times",
    "ar": "الروتين اليومي والأوقات"
  },
  {
    "level": "B1",
    "mode": "repeat",
    "de": "Beim Einkaufen",
    "fr": "Faire des achats",
    "en": "Shopping",
    "ar": "التسوق"
  },
  {
    "level": "B1",
    "mode": "repeat",
    "de": "Im Restaurant bestellen",
    "fr": "Commander au restaurant",
    "en": "Ordering at a restaurant",
    "ar": "الطلب في المطعم"
  },
  {
    "level": "B1",
    "mode": "repeat",
    "de": "Wegbeschreibung in der Stadt",
    "fr": "Indiquer un chemin en ville",
    "en": "Directions in town",
    "ar": "وصف الطريق في المدينة"
  },
  {
    "level": "B1",
    "mode": "repeat",
    "de": "Reisen mit Bus und Bahn",
    "fr": "Voyager en bus et en train",
    "en": "Travel by bus and train",
    "ar": "السفر بالحافلة والقطار"
  },
  {
    "level": "B1",
    "mode": "repeat",
    "de": "Über Beschwerden sprechen",
    "fr": "Décrire ses symptômes",
    "en": "Describing symptoms",
    "ar": "وصف الأعراض"
  },
  {
    "level": "B1",
    "mode": "repeat",
    "de": "Über die Arbeit sprechen",
    "fr": "Parler du travail",
    "en": "Talking about work",
    "ar": "الحديث عن العمل"
  },
  {
    "level": "B1",
    "mode": "repeat",
    "de": "Vorschläge und Termine",
    "fr": "Propositions et rendez-vous",
    "en": "Suggestions and appointments",
    "ar": "الاقتراحات والمواعيد"
  },
  {
    "level": "B1",
    "mode": "roleplay",
    "de": "Einen Arzttermin vereinbaren",
    "fr": "Prendre rendez-vous chez le médecin",
    "en": "Booking a doctor’s appointment",
    "ar": "حجز موعد عند الطبيب"
  },
  {
    "level": "B1",
    "mode": "roleplay",
    "de": "Im Hotel einchecken",
    "fr": "Arriver à l'hôtel",
    "en": "Checking into a hotel",
    "ar": "تسجيل الوصول في الفندق"
  },
  {
    "level": "B1",
    "mode": "roleplay",
    "de": "Eine Wohnung besichtigen",
    "fr": "Visiter un logement",
    "en": "Viewing an apartment",
    "ar": "معاينة شقة"
  },
  {
    "level": "B1",
    "mode": "roleplay",
    "de": "Ein Kleidungsstück umtauschen",
    "fr": "Échanger un vêtement",
    "en": "Exchanging clothes",
    "ar": "استبدال قطعة ملابس"
  },
  {
    "level": "B1",
    "mode": "roleplay",
    "de": "Im Restaurant reklamieren",
    "fr": "Faire une réclamation au restaurant",
    "en": "Complaining at a restaurant",
    "ar": "تقديم شكوى في المطعم"
  },
  {
    "level": "B1",
    "mode": "roleplay",
    "de": "Eine Fahrkarte kaufen",
    "fr": "Acheter un billet de transport",
    "en": "Buying a ticket",
    "ar": "شراء تذكرة سفر"
  },
  {
    "level": "B1",
    "mode": "roleplay",
    "de": "Sich für einen Deutschkurs anmelden",
    "fr": "S’inscrire à un cours d’allemand",
    "en": "Enrolling in a German course",
    "ar": "التسجيل في دورة ألمانية"
  },
  {
    "level": "B1",
    "mode": "roleplay",
    "de": "Ein einfaches Vorstellungsgespräch führen",
    "fr": "Passer un entretien simple",
    "en": "Having a simple job interview",
    "ar": "إجراء مقابلة عمل بسيطة"
  },
  {
    "level": "B1",
    "mode": "roleplay",
    "de": "Ein Problem mit dem Internet melden",
    "fr": "Signaler un problème Internet",
    "en": "Reporting an internet problem",
    "ar": "الإبلاغ عن مشكلة في الإنترنت"
  },
  {
    "level": "B1",
    "mode": "roleplay",
    "de": "In der Apotheke um Rat fragen",
    "fr": "Demander conseil à la pharmacie",
    "en": "Asking for advice at a pharmacy",
    "ar": "طلب المشورة في الصيدلية"
  },
  {
    "level": "B1",
    "mode": "planning",
    "de": "Eine Geburtstagsfeier organisieren",
    "fr": "Organiser un anniversaire",
    "en": "Organizing a birthday party",
    "ar": "تنظيم حفل عيد ميلاد"
  },
  {
    "level": "B1",
    "mode": "planning",
    "de": "Einen Freund im Krankenhaus besuchen",
    "fr": "Rendre visite à un ami hospitalisé",
    "en": "Visiting a friend in hospital",
    "ar": "زيارة صديق في المستشفى"
  },
  {
    "level": "B1",
    "mode": "planning",
    "de": "Einen Ausflug mit dem Deutschkurs planen",
    "fr": "Organiser une sortie avec le cours d’allemand",
    "en": "Planning a German class outing",
    "ar": "تنظيم رحلة مع زملاء دورة اللغة"
  },
  {
    "level": "B1",
    "mode": "planning",
    "de": "Einem Freund beim Umzug helfen",
    "fr": "Aider un ami à déménager",
    "en": "Helping a friend move",
    "ar": "مساعدة صديق على الانتقال"
  },
  {
    "level": "B1",
    "mode": "planning",
    "de": "Gemeinsam für die Sprachprüfung lernen",
    "fr": "Réviser ensemble pour l’examen de langue",
    "en": "Studying together for the language exam",
    "ar": "الاستعداد معًا لامتحان اللغة"
  },
  {
    "level": "B1",
    "mode": "planning",
    "de": "Ein Abschiedsgeschenk organisieren",
    "fr": "Organiser un cadeau de départ",
    "en": "Organizing a farewell gift",
    "ar": "تنظيم هدية وداع"
  },
  {
    "level": "B1",
    "mode": "planning",
    "de": "Ein Wochenende am Meer verbringen",
    "fr": "Organiser un week-end à la mer",
    "en": "Planning a seaside weekend",
    "ar": "تنظيم عطلة نهاية الأسبوع على البحر"
  },
  {
    "level": "B1",
    "mode": "planning",
    "de": "Ein internationales Essen vorbereiten",
    "fr": "Préparer un repas international",
    "en": "Preparing an international meal",
    "ar": "تحضير وجبة دولية"
  },
  {
    "level": "B1",
    "mode": "planning",
    "de": "Eine Sportveranstaltung besuchen",
    "fr": "Prévoir une sortie sportive",
    "en": "Planning to attend a sporting event",
    "ar": "التخطيط لحضور فعالية رياضية"
  },
  {
    "level": "B1",
    "mode": "planning",
    "de": "Eine neue Nachbarin willkommen heißen",
    "fr": "Accueillir une nouvelle voisine",
    "en": "Welcoming a new neighbor",
    "ar": "الترحيب بجارة جديدة"
  },
  {
    "level": "B1",
    "mode": "discussion",
    "de": "Sind soziale Medien nützlich?",
    "fr": "Les réseaux sociaux sont-ils utiles ?",
    "en": "Are social media useful?",
    "ar": "هل وسائل التواصل الاجتماعي مفيدة؟"
  },
  {
    "level": "B1",
    "mode": "discussion",
    "de": "Sollten Kinder ein Smartphone haben?",
    "fr": "Les enfants devraient-ils avoir un smartphone ?",
    "en": "Should children have smartphones?",
    "ar": "هل ينبغي للأطفال امتلاك هاتف ذكي؟"
  },
  {
    "level": "B1",
    "mode": "discussion",
    "de": "Zu Hause kochen oder auswärts essen?",
    "fr": "Cuisiner chez soi ou manger dehors ?",
    "en": "Cooking at home or eating out?",
    "ar": "الطبخ في المنزل أم تناول الطعام خارجه؟"
  },
  {
    "level": "B1",
    "mode": "discussion",
    "de": "Sind Diäten sinnvoll?",
    "fr": "Les régimes sont-ils utiles ?",
    "en": "Are diets useful?",
    "ar": "هل الحميات الغذائية مفيدة؟"
  },
  {
    "level": "B1",
    "mode": "discussion",
    "de": "Mit dem Auto oder mit dem Fahrrad fahren?",
    "fr": "Se déplacer en voiture ou à vélo ?",
    "en": "Travel by car or bicycle?",
    "ar": "التنقل بالسيارة أم بالدراجة؟"
  },
  {
    "level": "B1",
    "mode": "discussion",
    "de": "Haustiere in der Wohnung?",
    "fr": "Des animaux de compagnie en appartement ?",
    "en": "Pets in apartments?",
    "ar": "الحيوانات الأليفة في الشقة؟"
  },
  {
    "level": "B1",
    "mode": "discussion",
    "de": "Urlaub im Heimatland oder im Ausland?",
    "fr": "Vacances dans son pays ou à l’étranger ?",
    "en": "Holidays at home or abroad?",
    "ar": "العطلة في الوطن أم في الخارج؟"
  },
  {
    "level": "B1",
    "mode": "discussion",
    "de": "Brauchen wir Bargeld?",
    "fr": "Avons-nous besoin d’espèces ?",
    "en": "Do we need cash?",
    "ar": "هل نحتاج إلى النقود الورقية؟"
  },
  {
    "level": "B1",
    "mode": "discussion",
    "de": "Sollte man jeden Tag Sport treiben?",
    "fr": "Devrait-on faire du sport chaque jour ?",
    "en": "Should we exercise every day?",
    "ar": "هل ينبغي ممارسة الرياضة يوميًا؟"
  },
  {
    "level": "B1",
    "mode": "discussion",
    "de": "Ist Online-Unterricht eine gute Idee?",
    "fr": "Les cours en ligne sont-ils une bonne idée ?",
    "en": "Are online classes a good idea?",
    "ar": "هل الدروس عبر الإنترنت فكرة جيدة؟"
  },
  {
    "level": "B1",
    "mode": "presentation",
    "de": "Deutsch lernen im Alltag",
    "fr": "Apprendre l’allemand au quotidien",
    "en": "Learning German in daily life",
    "ar": "تعلم الألمانية في الحياة اليومية"
  },
  {
    "level": "B1",
    "mode": "presentation",
    "de": "Meine Erfahrungen mit dem Reisen",
    "fr": "Mes expériences de voyage",
    "en": "My travel experiences",
    "ar": "تجاربي في السفر"
  },
  {
    "level": "B1",
    "mode": "presentation",
    "de": "Gesund leben mit wenig Zeit",
    "fr": "Vivre sainement avec peu de temps",
    "en": "Healthy living with limited time",
    "ar": "الحياة الصحية مع ضيق الوقت"
  },
  {
    "level": "B1",
    "mode": "presentation",
    "de": "Umweltschutz zu Hause",
    "fr": "Protéger l’environnement à la maison",
    "en": "Protecting the environment at home",
    "ar": "حماية البيئة في المنزل"
  },
  {
    "level": "B1",
    "mode": "presentation",
    "de": "Freizeit und Hobbys",
    "fr": "Loisirs et passe-temps",
    "en": "Leisure and hobbies",
    "ar": "وقت الفراغ والهوايات"
  },
  {
    "level": "B1",
    "mode": "presentation",
    "de": "Ein Leben ohne Internet",
    "fr": "Une vie sans Internet",
    "en": "Life without the internet",
    "ar": "الحياة دون الإنترنت"
  },
  {
    "level": "B1",
    "mode": "presentation",
    "de": "Feste und Traditionen in meinem Land",
    "fr": "Fêtes et traditions de mon pays",
    "en": "Festivals and traditions in my country",
    "ar": "الأعياد والتقاليد في بلدي"
  },
  {
    "level": "B1",
    "mode": "presentation",
    "de": "Eine gute Nachbarschaft",
    "fr": "Un bon voisinage",
    "en": "Good neighborly relationships",
    "ar": "علاقات حسن الجوار"
  },
  {
    "level": "B1",
    "mode": "presentation",
    "de": "Die Bedeutung von Freundschaft",
    "fr": "L’importance de l’amitié",
    "en": "The importance of friendship",
    "ar": "أهمية الصداقة"
  },
  {
    "level": "B1",
    "mode": "presentation",
    "de": "Essen und zu viele Süßigkeiten",
    "fr": "L’alimentation et l’excès de sucreries",
    "en": "Food and too many sweets",
    "ar": "الغذاء والإفراط في الحلويات"
  },
  {
    "level": "B2",
    "mode": "repeat",
    "de": "Komplexe Nebensätze im Beruf",
    "fr": "Subordonnées complexes au travail",
    "en": "Complex subordinate clauses at work",
    "ar": "الجمل الفرعية المعقدة في العمل"
  },
  {
    "level": "B2",
    "mode": "repeat",
    "de": "Argumente klar formulieren",
    "fr": "Formuler clairement des arguments",
    "en": "Expressing arguments clearly",
    "ar": "صياغة الحجج بوضوح"
  },
  {
    "level": "B2",
    "mode": "repeat",
    "de": "Höflich widersprechen",
    "fr": "Exprimer poliment son désaccord",
    "en": "Disagreeing politely",
    "ar": "التعبير عن الاختلاف بأدب"
  },
  {
    "level": "B2",
    "mode": "repeat",
    "de": "Konjunktiv II in Alltagssituationen",
    "fr": "Le subjonctif II au quotidien",
    "en": "Subjunctive II in daily situations",
    "ar": "صيغة الشرط في المواقف اليومية"
  },
  {
    "level": "B2",
    "mode": "repeat",
    "de": "Passivsätze in Nachrichten",
    "fr": "Le passif dans les actualités",
    "en": "Passive voice in news reports",
    "ar": "المبني للمجهول في الأخبار"
  },
  {
    "level": "B2",
    "mode": "repeat",
    "de": "Wortakzent bei langen Wörtern",
    "fr": "Accent tonique des mots longs",
    "en": "Word stress in long words",
    "ar": "النبر في الكلمات الطويلة"
  },
  {
    "level": "B2",
    "mode": "repeat",
    "de": "Satzmelodie bei Rückfragen",
    "fr": "Intonation des questions de relance",
    "en": "Intonation in follow-up questions",
    "ar": "تنغيم أسئلة المتابعة"
  },
  {
    "level": "B2",
    "mode": "repeat",
    "de": "Verbindungswörter in Diskussionen",
    "fr": "Connecteurs dans les discussions",
    "en": "Linking words in discussions",
    "ar": "أدوات الربط في النقاشات"
  },
  {
    "level": "B2",
    "mode": "repeat",
    "de": "Berufliche Redewendungen",
    "fr": "Expressions du monde professionnel",
    "en": "Workplace expressions",
    "ar": "التعابير المهنية"
  },
  {
    "level": "B2",
    "mode": "repeat",
    "de": "Zusammenfassungen mündlich formulieren",
    "fr": "Formuler des résumés à l’oral",
    "en": "Giving spoken summaries",
    "ar": "صياغة الملخصات شفهيًا"
  },
  {
    "level": "B2",
    "mode": "roleplay",
    "de": "Ein Gehaltsgespräch führen",
    "fr": "Négocier son salaire",
    "en": "Negotiating salary",
    "ar": "التفاوض بشأن الراتب"
  },
  {
    "level": "B2",
    "mode": "roleplay",
    "de": "Ein schwieriges Kundengespräch führen",
    "fr": "Gérer un client difficile",
    "en": "Handling a difficult customer",
    "ar": "التعامل مع عميل صعب"
  },
  {
    "level": "B2",
    "mode": "roleplay",
    "de": "Eine Beschwerde beim Vermieter vorbringen",
    "fr": "Se plaindre auprès du propriétaire",
    "en": "Raising a complaint with a landlord",
    "ar": "تقديم شكوى لصاحب السكن"
  },
  {
    "level": "B2",
    "mode": "roleplay",
    "de": "Über Arbeitszeiten verhandeln",
    "fr": "Négocier les horaires de travail",
    "en": "Negotiating working hours",
    "ar": "التفاوض بشأن ساعات العمل"
  },
  {
    "level": "B2",
    "mode": "roleplay",
    "de": "Ein Bewerbungsgespräch mit Rückfragen",
    "fr": "Passer un entretien avec questions approfondies",
    "en": "Job interview with follow-up questions",
    "ar": "مقابلة عمل مع أسئلة متابعة"
  },
  {
    "level": "B2",
    "mode": "roleplay",
    "de": "Einen Konflikt mit Kollegen klären",
    "fr": "Résoudre un conflit entre collègues",
    "en": "Resolving a workplace conflict",
    "ar": "حل نزاع بين الزملاء"
  },
  {
    "level": "B2",
    "mode": "roleplay",
    "de": "Eine Fortbildung beantragen",
    "fr": "Demander une formation continue",
    "en": "Requesting further training",
    "ar": "طلب تدريب مهني مستمر"
  },
  {
    "level": "B2",
    "mode": "roleplay",
    "de": "Eine Reise wegen eines Problems umbuchen",
    "fr": "Modifier un voyage après un problème",
    "en": "Rebooking travel after a problem",
    "ar": "تعديل حجز السفر بسبب مشكلة"
  },
  {
    "level": "B2",
    "mode": "roleplay",
    "de": "Eine Rechnung sachlich beanstanden",
    "fr": "Contester une facture de manière factuelle",
    "en": "Disputing an invoice calmly",
    "ar": "الاعتراض على فاتورة بشكل موضوعي"
  },
  {
    "level": "B2",
    "mode": "roleplay",
    "de": "Ein Beratungsgespräch an der Hochschule",
    "fr": "Participer à un entretien d’orientation universitaire",
    "en": "University counseling appointment",
    "ar": "مقابلة استشارية في الجامعة"
  },
  {
    "level": "B2",
    "mode": "planning",
    "de": "Ein Projekt für nachhaltige Mobilität entwickeln",
    "fr": "Monter un projet de mobilité durable",
    "en": "Developing a sustainable mobility project",
    "ar": "إعداد مشروع للتنقل المستدام"
  },
  {
    "level": "B2",
    "mode": "planning",
    "de": "Einen Workshop zur Medienkompetenz organisieren",
    "fr": "Organiser un atelier d’éducation aux médias",
    "en": "Organizing a media literacy workshop",
    "ar": "تنظيم ورشة للتربية الإعلامية"
  },
  {
    "level": "B2",
    "mode": "planning",
    "de": "Eine Spendenaktion vorbereiten",
    "fr": "Préparer une collecte de dons",
    "en": "Preparing a fundraising event",
    "ar": "التحضير لحملة تبرعات"
  },
  {
    "level": "B2",
    "mode": "planning",
    "de": "Ein Teamseminar planen",
    "fr": "Planifier un séminaire d’équipe",
    "en": "Planning a team seminar",
    "ar": "التخطيط لندوة الفريق"
  },
  {
    "level": "B2",
    "mode": "planning",
    "de": "Ein Gesundheitsprogramm im Betrieb entwerfen",
    "fr": "Concevoir un programme de santé au travail",
    "en": "Designing a workplace health program",
    "ar": "تصميم برنامج للصحة في العمل"
  },
  {
    "level": "B2",
    "mode": "planning",
    "de": "Eine Informationsveranstaltung für neue Studierende planen",
    "fr": "Organiser une séance pour les nouveaux étudiants",
    "en": "Planning an orientation event",
    "ar": "التخطيط للقاء تعريفي للطلاب الجدد"
  },
  {
    "level": "B2",
    "mode": "planning",
    "de": "Ein interkulturelles Fest organisieren",
    "fr": "Organiser une fête interculturelle",
    "en": "Organizing an intercultural festival",
    "ar": "تنظيم مهرجان متعدد الثقافات"
  },
  {
    "level": "B2",
    "mode": "planning",
    "de": "Ein Konzept zur Müllvermeidung im Viertel erstellen",
    "fr": "Préparer un plan de réduction des déchets du quartier",
    "en": "Planning neighborhood waste reduction",
    "ar": "إعداد خطة للحد من نفايات الحي"
  },
  {
    "level": "B2",
    "mode": "planning",
    "de": "Einen flexiblen Schichtplan vereinbaren",
    "fr": "Convenir d’un planning de travail flexible",
    "en": "Agreeing on a flexible shift schedule",
    "ar": "الاتفاق على جدول مناوبات مرن"
  },
  {
    "level": "B2",
    "mode": "planning",
    "de": "Eine gemeinsame Fortbildungsreise planen",
    "fr": "Organiser un voyage de formation",
    "en": "Planning a training trip",
    "ar": "التخطيط لرحلة تدريبية مشتركة"
  },
  {
    "level": "B2",
    "mode": "discussion",
    "de": "Sollte die Vier-Tage-Woche eingeführt werden?",
    "fr": "Faut-il instaurer la semaine de quatre jours ?",
    "en": "Should a four-day week be introduced?",
    "ar": "هل ينبغي اعتماد أسبوع عمل من أربعة أيام؟"
  },
  {
    "level": "B2",
    "mode": "discussion",
    "de": "Sollten soziale Netzwerke stärker reguliert werden?",
    "fr": "Faut-il davantage réglementer les réseaux sociaux ?",
    "en": "Should social networks be more regulated?",
    "ar": "هل ينبغي تنظيم شبكات التواصل بشكل أكبر؟"
  },
  {
    "level": "B2",
    "mode": "discussion",
    "de": "Ist Online-Unterricht gleichwertig mit Präsenzunterricht?",
    "fr": "Les cours en ligne valent-ils les cours en présentiel ?",
    "en": "Is online teaching equivalent to in-person teaching?",
    "ar": "هل التعليم عبر الإنترنت يعادل التعليم الحضوري؟"
  },
  {
    "level": "B2",
    "mode": "discussion",
    "de": "Sollte der öffentliche Nahverkehr kostenlos sein?",
    "fr": "Les transports publics locaux devraient-ils être gratuits ?",
    "en": "Should local public transport be free?",
    "ar": "هل ينبغي أن تكون وسائل النقل العام المحلية مجانية؟"
  },
  {
    "level": "B2",
    "mode": "discussion",
    "de": "Sollte man Flugreisen stärker begrenzen?",
    "fr": "Faut-il limiter davantage les voyages en avion ?",
    "en": "Should air travel be more restricted?",
    "ar": "هل ينبغي الحد من السفر بالطائرة؟"
  },
  {
    "level": "B2",
    "mode": "discussion",
    "de": "Brauchen wir ein Recht auf Nichterreichbarkeit?",
    "fr": "Faut-il un droit à la déconnexion ?",
    "en": "Do we need a right to disconnect?",
    "ar": "هل نحتاج إلى حق عدم الاتصال خارج العمل؟"
  },
  {
    "level": "B2",
    "mode": "discussion",
    "de": "Sollten ungesunde Lebensmittel höher besteuert werden?",
    "fr": "Faut-il taxer davantage les aliments malsains ?",
    "en": "Should unhealthy food be taxed more?",
    "ar": "هل ينبغي فرض ضرائب أعلى على الأطعمة غير الصحية؟"
  },
  {
    "level": "B2",
    "mode": "discussion",
    "de": "Ist ein Auslandssemester für alle sinnvoll?",
    "fr": "Un semestre à l’étranger est-il utile à tous ?",
    "en": "Is studying abroad for a semester useful for everyone?",
    "ar": "هل الدراسة لفصل دراسي في الخارج مفيدة للجميع؟"
  },
  {
    "level": "B2",
    "mode": "discussion",
    "de": "Sollte Datenschutz Vorrang vor Komfort haben?",
    "fr": "La protection des données doit-elle primer sur le confort ?",
    "en": "Should privacy take priority over convenience?",
    "ar": "هل ينبغي إعطاء حماية البيانات الأولوية على الراحة؟"
  },
  {
    "level": "B2",
    "mode": "discussion",
    "de": "Wie viel Verantwortung tragen Verbraucher beim Klimaschutz?",
    "fr": "Quelle responsabilité ont les consommateurs face au climat ?",
    "en": "How much responsibility do consumers have for climate protection?",
    "ar": "ما مسؤولية المستهلكين في حماية المناخ؟"
  },
  {
    "level": "B2",
    "mode": "presentation",
    "de": "Möglichkeiten zur Finanzierung eines Studiums",
    "fr": "Moyens de financer des études",
    "en": "Ways to finance university studies",
    "ar": "طرق تمويل الدراسة الجامعية"
  },
  {
    "level": "B2",
    "mode": "presentation",
    "de": "Berufliche Weiterbildung im Wandel",
    "fr": "La formation professionnelle en évolution",
    "en": "Changing approaches to professional development",
    "ar": "تطور التدريب المهني المستمر"
  },
  {
    "level": "B2",
    "mode": "presentation",
    "de": "Umgang mit Stress am Arbeitsplatz",
    "fr": "Gérer le stress au travail",
    "en": "Managing workplace stress",
    "ar": "التعامل مع الضغط في مكان العمل"
  },
  {
    "level": "B2",
    "mode": "presentation",
    "de": "Nachhaltiger Konsum und Kleidung",
    "fr": "Consommation et vêtements durables",
    "en": "Sustainable consumption and clothing",
    "ar": "الاستهلاك والملابس المستدامة"
  },
  {
    "level": "B2",
    "mode": "presentation",
    "de": "Integration durch Sprache und Arbeit",
    "fr": "L’intégration par la langue et le travail",
    "en": "Integration through language and work",
    "ar": "الاندماج من خلال اللغة والعمل"
  },
  {
    "level": "B2",
    "mode": "presentation",
    "de": "Die Zukunft des Wohnens",
    "fr": "L’avenir du logement",
    "en": "The future of housing",
    "ar": "مستقبل السكن"
  },
  {
    "level": "B2",
    "mode": "presentation",
    "de": "Gesundheitsinformationen im Internet",
    "fr": "Informations de santé sur Internet",
    "en": "Health information on the internet",
    "ar": "المعلومات الصحية على الإنترنت"
  },
  {
    "level": "B2",
    "mode": "presentation",
    "de": "Digitale Medien und Konzentration",
    "fr": "Médias numériques et concentration",
    "en": "Digital media and concentration",
    "ar": "الوسائط الرقمية والتركيز"
  },
  {
    "level": "B2",
    "mode": "presentation",
    "de": "Ehrenamt und gesellschaftlicher Zusammenhalt",
    "fr": "Bénévolat et cohésion sociale",
    "en": "Volunteering and social cohesion",
    "ar": "التطوع والتماسك الاجتماعي"
  },
  {
    "level": "B2",
    "mode": "presentation",
    "de": "Chancen und Herausforderungen der Migration",
    "fr": "Chances et défis de la migration",
    "en": "Opportunities and challenges of migration",
    "ar": "فرص الهجرة وتحدياتها"
  }
]
export const topics:Record<Level,Topic[]> = {
 B1:[...originalTopics.B1.map(item=>({...item,level:'B1' as const,mode:'discussion' as const})),...addedTopics.filter(t=>t.level==='B1')],
 B2:[...originalTopics.B2.map(item=>({...item,level:'B2' as const,mode:'discussion' as const})),...addedTopics.filter(t=>t.level==='B2')],
}
export function isValidTopic(level:Level,topic:string,mode?:SpeakingMode){return topics[level].some(t=>t.de===topic&&(!mode||t.mode===mode))}
