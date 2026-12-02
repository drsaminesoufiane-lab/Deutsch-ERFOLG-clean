export type Level = 'A1' | 'A2' | 'B1' | 'B2'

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
const v71Topics:Topic[] = [
  {
    "level": "A1",
    "mode": "repeat",
    "de": "Alphabet und Buchstabieren",
    "fr": "Alphabet et épellation",
    "en": "Alphabet and spelling",
    "ar": "الأبجدية والتهجئة"
  },
  {
    "level": "A1",
    "mode": "repeat",
    "de": "Zahlen und Preise",
    "fr": "Nombres et prix",
    "en": "Numbers and prices",
    "ar": "الأعداد والأسعار"
  },
  {
    "level": "A1",
    "mode": "repeat",
    "de": "Wochentage und Monate",
    "fr": "Jours et mois",
    "en": "Days and months",
    "ar": "أيام الأسبوع والشهور"
  },
  {
    "level": "A1",
    "mode": "repeat",
    "de": "Begrüßung und Abschied",
    "fr": "Salutations et au revoir",
    "en": "Greetings and farewells",
    "ar": "التحية والوداع"
  },
  {
    "level": "A1",
    "mode": "roleplay",
    "de": "Im Café bestellen",
    "fr": "Commander au café",
    "en": "Ordering at a café",
    "ar": "الطلب في المقهى"
  },
  {
    "level": "A1",
    "mode": "roleplay",
    "de": "Im Supermarkt",
    "fr": "Au supermarché",
    "en": "At the supermarket",
    "ar": "في المتجر"
  },
  {
    "level": "A1",
    "mode": "roleplay",
    "de": "Nach der Uhrzeit fragen",
    "fr": "Demander l'heure",
    "en": "Asking the time",
    "ar": "السؤال عن الوقت"
  },
  {
    "level": "A1",
    "mode": "roleplay",
    "de": "Nach dem Weg fragen",
    "fr": "Demander son chemin",
    "en": "Asking for directions",
    "ar": "السؤال عن الطريق"
  },
  {
    "level": "A1",
    "mode": "planning",
    "de": "Einen Kaffee trinken gehen",
    "fr": "Aller prendre un café",
    "en": "Going for coffee",
    "ar": "الذهاب لشرب القهوة"
  },
  {
    "level": "A1",
    "mode": "planning",
    "de": "Ein Treffen im Park",
    "fr": "Une rencontre au parc",
    "en": "Meeting in the park",
    "ar": "لقاء في الحديقة"
  },
  {
    "level": "A1",
    "mode": "planning",
    "de": "Ein einfaches Frühstück planen",
    "fr": "Préparer un petit déjeuner",
    "en": "Planning a simple breakfast",
    "ar": "التخطيط لفطور بسيط"
  },
  {
    "level": "A1",
    "mode": "planning",
    "de": "Zusammen Deutsch üben",
    "fr": "Pratiquer l'allemand ensemble",
    "en": "Practising German together",
    "ar": "ممارسة الألمانية معًا"
  },
  {
    "level": "A1",
    "mode": "discussion",
    "de": "Was essen Sie gern?",
    "fr": "Que mangez-vous volontiers ?",
    "en": "What do you like to eat?",
    "ar": "ماذا تحب أن تأكل؟"
  },
  {
    "level": "A1",
    "mode": "discussion",
    "de": "Welche Musik mögen Sie?",
    "fr": "Quelle musique aimez-vous ?",
    "en": "What music do you like?",
    "ar": "ما الموسيقى التي تحبها؟"
  },
  {
    "level": "A1",
    "mode": "discussion",
    "de": "Was machen Sie am Sonntag?",
    "fr": "Que faites-vous le dimanche ?",
    "en": "What do you do on Sunday?",
    "ar": "ماذا تفعل يوم الأحد؟"
  },
  {
    "level": "A1",
    "mode": "discussion",
    "de": "Welche Farbe mögen Sie?",
    "fr": "Quelle couleur aimez-vous ?",
    "en": "What colour do you like?",
    "ar": "ما اللون الذي تحبه؟"
  },
  {
    "level": "A1",
    "mode": "presentation",
    "de": "Meine Familie",
    "fr": "Ma famille",
    "en": "My family",
    "ar": "عائلتي"
  },
  {
    "level": "A1",
    "mode": "presentation",
    "de": "Mein Zimmer",
    "fr": "Ma chambre",
    "en": "My room",
    "ar": "غرفتي"
  },
  {
    "level": "A1",
    "mode": "presentation",
    "de": "Mein Tag",
    "fr": "Ma journée",
    "en": "My day",
    "ar": "يومي"
  },
  {
    "level": "A1",
    "mode": "presentation",
    "de": "Mein Hobby",
    "fr": "Mon loisir",
    "en": "My hobby",
    "ar": "هوايتي"
  },
  {
    "level": "A2",
    "mode": "repeat",
    "de": "Vergangenheit mit dem Perfekt",
    "fr": "Le passé avec le Perfekt",
    "en": "Past tense with the Perfekt",
    "ar": "الماضي بصيغة Perfekt"
  },
  {
    "level": "A2",
    "mode": "repeat",
    "de": "Trennbare Verben im Alltag",
    "fr": "Verbes séparables au quotidien",
    "en": "Separable verbs in daily life",
    "ar": "الأفعال المنفصلة في الحياة اليومية"
  },
  {
    "level": "A2",
    "mode": "repeat",
    "de": "Höfliche Bitten mit können",
    "fr": "Demandes polies avec können",
    "en": "Polite requests with können",
    "ar": "الطلبات المهذبة باستعمال können"
  },
  {
    "level": "A2",
    "mode": "repeat",
    "de": "Vergleiche mit als und wie",
    "fr": "Comparaisons avec als et wie",
    "en": "Comparisons with als and wie",
    "ar": "المقارنة باستعمال als وwie"
  },
  {
    "level": "A2",
    "mode": "repeat",
    "de": "Sätze mit weil",
    "fr": "Phrases avec weil",
    "en": "Sentences with weil",
    "ar": "جمل باستعمال weil"
  },
  {
    "level": "A2",
    "mode": "roleplay",
    "de": "Beim Friseur einen Termin machen",
    "fr": "Prendre rendez-vous chez le coiffeur",
    "en": "Making a hairdresser appointment",
    "ar": "حجز موعد عند الحلاق"
  },
  {
    "level": "A2",
    "mode": "roleplay",
    "de": "Ein Fahrrad ausleihen",
    "fr": "Louer un vélo",
    "en": "Renting a bicycle",
    "ar": "استئجار دراجة"
  },
  {
    "level": "A2",
    "mode": "roleplay",
    "de": "Ein Paket abholen",
    "fr": "Récupérer un colis",
    "en": "Picking up a parcel",
    "ar": "استلام طرد"
  },
  {
    "level": "A2",
    "mode": "roleplay",
    "de": "Im Geschäft nach einer Größe fragen",
    "fr": "Demander une taille en magasin",
    "en": "Asking for a size in a shop",
    "ar": "السؤال عن مقاس في المتجر"
  },
  {
    "level": "A2",
    "mode": "roleplay",
    "de": "Eine Einladung absagen",
    "fr": "Décliner une invitation",
    "en": "Declining an invitation",
    "ar": "الاعتذار عن دعوة"
  },
  {
    "level": "A2",
    "mode": "planning",
    "de": "Ein Picknick vorbereiten",
    "fr": "Préparer un pique-nique",
    "en": "Preparing a picnic",
    "ar": "التحضير لنزهة"
  },
  {
    "level": "A2",
    "mode": "planning",
    "de": "Einen Kinobesuch vereinbaren",
    "fr": "Organiser une sortie au cinéma",
    "en": "Arranging a cinema visit",
    "ar": "تنظيم زيارة للسينما"
  },
  {
    "level": "A2",
    "mode": "planning",
    "de": "Ein Geschenk kaufen",
    "fr": "Acheter un cadeau",
    "en": "Buying a gift",
    "ar": "شراء هدية"
  },
  {
    "level": "A2",
    "mode": "planning",
    "de": "Eine Stadt gemeinsam besuchen",
    "fr": "Visiter une ville ensemble",
    "en": "Visiting a city together",
    "ar": "زيارة مدينة معًا"
  },
  {
    "level": "A2",
    "mode": "planning",
    "de": "Einen Freund zum Abendessen einladen",
    "fr": "Inviter un ami à dîner",
    "en": "Inviting a friend to dinner",
    "ar": "دعوة صديق للعشاء"
  },
  {
    "level": "A2",
    "mode": "discussion",
    "de": "Sommer oder Winter?",
    "fr": "Été ou hiver ?",
    "en": "Summer or winter?",
    "ar": "الصيف أم الشتاء؟"
  },
  {
    "level": "A2",
    "mode": "discussion",
    "de": "Allein oder mit Freunden einkaufen?",
    "fr": "Faire les courses seul ou entre amis ?",
    "en": "Shopping alone or with friends?",
    "ar": "التسوق وحدك أم مع الأصدقاء؟"
  },
  {
    "level": "A2",
    "mode": "discussion",
    "de": "Lieber zu Hause oder draußen?",
    "fr": "À la maison ou dehors ?",
    "en": "At home or outside?",
    "ar": "في المنزل أم خارجه؟"
  },
  {
    "level": "A2",
    "mode": "discussion",
    "de": "Was ist ein guter Urlaub?",
    "fr": "Quelles sont de bonnes vacances ?",
    "en": "What makes a good holiday?",
    "ar": "كيف تكون العطلة جيدة؟"
  },
  {
    "level": "A2",
    "mode": "discussion",
    "de": "Was machen Sie gern nach der Arbeit?",
    "fr": "Que faites-vous volontiers après le travail ?",
    "en": "What do you like doing after work?",
    "ar": "ماذا تحب أن تفعل بعد العمل؟"
  },
  {
    "level": "A2",
    "mode": "presentation",
    "de": "Mein letzter Urlaub",
    "fr": "Mes dernières vacances",
    "en": "My last holiday",
    "ar": "عطلتي الأخيرة"
  },
  {
    "level": "A2",
    "mode": "presentation",
    "de": "Mein Lieblingsessen",
    "fr": "Mon plat préféré",
    "en": "My favourite food",
    "ar": "طبقي المفضل"
  },
  {
    "level": "A2",
    "mode": "presentation",
    "de": "Meine Stadt",
    "fr": "Ma ville",
    "en": "My city",
    "ar": "مدينتي"
  },
  {
    "level": "A2",
    "mode": "presentation",
    "de": "Mein Deutschkurs",
    "fr": "Mon cours d'allemand",
    "en": "My German course",
    "ar": "دورة اللغة الألمانية"
  },
  {
    "level": "A2",
    "mode": "presentation",
    "de": "Ein besonderer Tag",
    "fr": "Une journée particulière",
    "en": "A special day",
    "ar": "يوم مميز"
  },
  {
    "level": "B1",
    "mode": "repeat",
    "de": "Wünsche mit würde ausdrücken",
    "fr": "Exprimer des souhaits avec würde",
    "en": "Expressing wishes with würde",
    "ar": "التعبير عن الأمنيات باستعمال würde"
  },
  {
    "level": "B1",
    "mode": "repeat",
    "de": "Erlebnisse in der Vergangenheit erzählen",
    "fr": "Raconter des expériences passées",
    "en": "Talking about past experiences",
    "ar": "سرد تجارب سابقة"
  },
  {
    "level": "B1",
    "mode": "repeat",
    "de": "Sätze mit obwohl",
    "fr": "Phrases avec obwohl",
    "en": "Sentences with obwohl",
    "ar": "جمل باستعمال obwohl"
  },
  {
    "level": "B1",
    "mode": "repeat",
    "de": "Indirekte Fragen im Alltag",
    "fr": "Questions indirectes au quotidien",
    "en": "Indirect questions in everyday life",
    "ar": "الأسئلة غير المباشرة في الحياة اليومية"
  },
  {
    "level": "B1",
    "mode": "repeat",
    "de": "Relativsätze über Personen",
    "fr": "Propositions relatives sur les personnes",
    "en": "Relative clauses about people",
    "ar": "الجمل الموصولة عن الأشخاص"
  },
  {
    "level": "B1",
    "mode": "repeat",
    "de": "Termine verschieben und begründen",
    "fr": "Reporter des rendez-vous et expliquer pourquoi",
    "en": "Rescheduling appointments and giving reasons",
    "ar": "تأجيل المواعيد وتبرير ذلك"
  },
  {
    "level": "B1",
    "mode": "repeat",
    "de": "Unterschiede beschreiben",
    "fr": "Décrire des différences",
    "en": "Describing differences",
    "ar": "وصف الاختلافات"
  },
  {
    "level": "B1",
    "mode": "repeat",
    "de": "Ratschläge mit sollte geben",
    "fr": "Donner des conseils avec sollte",
    "en": "Giving advice with sollte",
    "ar": "تقديم النصائح باستعمال sollte"
  },
  {
    "level": "B1",
    "mode": "repeat",
    "de": "Ziele mit um zu ausdrücken",
    "fr": "Exprimer des objectifs avec um zu",
    "en": "Expressing aims with um zu",
    "ar": "التعبير عن الأهداف باستعمال um zu"
  },
  {
    "level": "B1",
    "mode": "repeat",
    "de": "Über Pläne für die Zukunft sprechen",
    "fr": "Parler de projets futurs",
    "en": "Talking about future plans",
    "ar": "الحديث عن الخطط المستقبلية"
  },
  {
    "level": "B1",
    "mode": "roleplay",
    "de": "Ein verlorenes Handy melden",
    "fr": "Signaler un téléphone perdu",
    "en": "Reporting a lost phone",
    "ar": "الإبلاغ عن هاتف ضائع"
  },
  {
    "level": "B1",
    "mode": "roleplay",
    "de": "Einen Handwerker bestellen",
    "fr": "Faire appel à un artisan",
    "en": "Booking a repair professional",
    "ar": "طلب خدمات عامل صيانة"
  },
  {
    "level": "B1",
    "mode": "roleplay",
    "de": "Eine falsche Lieferung reklamieren",
    "fr": "Réclamer une livraison incorrecte",
    "en": "Complaining about a wrong delivery",
    "ar": "الشكوى من طلبية خاطئة"
  },
  {
    "level": "B1",
    "mode": "roleplay",
    "de": "Eine Bibliothekskarte beantragen",
    "fr": "Demander une carte de bibliothèque",
    "en": "Applying for a library card",
    "ar": "طلب بطاقة مكتبة"
  },
  {
    "level": "B1",
    "mode": "roleplay",
    "de": "Ein Gespräch mit dem Lehrer führen",
    "fr": "Parler avec l'enseignant",
    "en": "Talking to a teacher",
    "ar": "الحديث مع المعلم"
  },
  {
    "level": "B1",
    "mode": "roleplay",
    "de": "Ein Bankkonto eröffnen",
    "fr": "Ouvrir un compte bancaire",
    "en": "Opening a bank account",
    "ar": "فتح حساب بنكي"
  },
  {
    "level": "B1",
    "mode": "roleplay",
    "de": "Einen Besuch wegen Krankheit absagen",
    "fr": "Annuler une visite pour maladie",
    "en": "Cancelling a visit due to illness",
    "ar": "إلغاء زيارة بسبب المرض"
  },
  {
    "level": "B1",
    "mode": "roleplay",
    "de": "Am Flughafen nach dem Gepäck fragen",
    "fr": "Se renseigner sur ses bagages à l'aéroport",
    "en": "Asking about luggage at the airport",
    "ar": "السؤال عن الأمتعة في المطار"
  },
  {
    "level": "B1",
    "mode": "roleplay",
    "de": "Ein Probetraining im Fitnessstudio vereinbaren",
    "fr": "Réserver une séance d'essai à la salle de sport",
    "en": "Booking a trial gym session",
    "ar": "حجز حصة تجريبية في النادي الرياضي"
  },
  {
    "level": "B1",
    "mode": "roleplay",
    "de": "Beim Fundbüro nachfragen",
    "fr": "Se renseigner aux objets trouvés",
    "en": "Enquiring at the lost property office",
    "ar": "الاستفسار في مكتب المفقودات"
  },
  {
    "level": "B1",
    "mode": "planning",
    "de": "Eine Klassenfahrt organisieren",
    "fr": "Organiser un voyage scolaire",
    "en": "Organising a class trip",
    "ar": "تنظيم رحلة مدرسية"
  },
  {
    "level": "B1",
    "mode": "planning",
    "de": "Ein Schulfest vorbereiten",
    "fr": "Préparer une fête scolaire",
    "en": "Preparing a school festival",
    "ar": "التحضير لحفل مدرسي"
  },
  {
    "level": "B1",
    "mode": "planning",
    "de": "Einen Flohmarkt veranstalten",
    "fr": "Organiser une brocante",
    "en": "Organising a flea market",
    "ar": "تنظيم سوق للمستعمل"
  },
  {
    "level": "B1",
    "mode": "planning",
    "de": "Ein gemeinsames Geschenk für den Lehrer",
    "fr": "Un cadeau commun pour l'enseignant",
    "en": "A joint gift for the teacher",
    "ar": "هدية مشتركة للمعلم"
  },
  {
    "level": "B1",
    "mode": "planning",
    "de": "Einen Museumsbesuch planen",
    "fr": "Planifier une visite au musée",
    "en": "Planning a museum visit",
    "ar": "التخطيط لزيارة متحف"
  },
  {
    "level": "B1",
    "mode": "planning",
    "de": "Eine kranke Nachbarin unterstützen",
    "fr": "Aider une voisine malade",
    "en": "Helping a sick neighbour",
    "ar": "مساعدة جارة مريضة"
  },
  {
    "level": "B1",
    "mode": "planning",
    "de": "Einen Kochkurs organisieren",
    "fr": "Organiser un cours de cuisine",
    "en": "Organising a cooking class",
    "ar": "تنظيم دورة للطبخ"
  },
  {
    "level": "B1",
    "mode": "planning",
    "de": "Einen Sprachpartner finden",
    "fr": "Trouver un partenaire linguistique",
    "en": "Finding a language partner",
    "ar": "إيجاد شريك للمحادثة"
  },
  {
    "level": "B1",
    "mode": "planning",
    "de": "Eine Überraschungsparty vorbereiten",
    "fr": "Préparer une fête surprise",
    "en": "Preparing a surprise party",
    "ar": "التحضير لحفلة مفاجئة"
  },
  {
    "level": "B1",
    "mode": "planning",
    "de": "Einen Büchertausch organisieren",
    "fr": "Organiser un échange de livres",
    "en": "Organising a book swap",
    "ar": "تنظيم تبادل الكتب"
  },
  {
    "level": "B1",
    "mode": "discussion",
    "de": "Sollten Kinder Hausaufgaben bekommen?",
    "fr": "Les enfants devraient-ils avoir des devoirs ?",
    "en": "Should children get homework?",
    "ar": "هل ينبغي للأطفال أداء واجبات منزلية؟"
  },
  {
    "level": "B1",
    "mode": "discussion",
    "de": "Markenkleidung oder günstige Kleidung?",
    "fr": "Vêtements de marque ou bon marché ?",
    "en": "Brand-name or affordable clothing?",
    "ar": "ملابس ماركات أم ملابس رخيصة؟"
  },
  {
    "level": "B1",
    "mode": "discussion",
    "de": "Bücher lesen oder Filme schauen?",
    "fr": "Lire des livres ou regarder des films ?",
    "en": "Reading books or watching films?",
    "ar": "قراءة الكتب أم مشاهدة الأفلام؟"
  },
  {
    "level": "B1",
    "mode": "discussion",
    "de": "Ist Fast Food ein Problem?",
    "fr": "Le fast-food est-il un problème ?",
    "en": "Is fast food a problem?",
    "ar": "هل الوجبات السريعة مشكلة؟"
  },
  {
    "level": "B1",
    "mode": "discussion",
    "de": "Sollten Jugendliche einen Nebenjob haben?",
    "fr": "Les jeunes devraient-ils travailler à temps partiel ?",
    "en": "Should teenagers have a part-time job?",
    "ar": "هل ينبغي للشباب العمل بدوام جزئي؟"
  },
  {
    "level": "B1",
    "mode": "discussion",
    "de": "Lohnt sich eine Mitgliedschaft im Fitnessstudio?",
    "fr": "L'abonnement à une salle de sport vaut-il la peine ?",
    "en": "Is a gym membership worthwhile?",
    "ar": "هل يستحق الاشتراك في النادي الرياضي؟"
  },
  {
    "level": "B1",
    "mode": "discussion",
    "de": "Sollte man secondhand kaufen?",
    "fr": "Devrait-on acheter d'occasion ?",
    "en": "Should we buy second-hand?",
    "ar": "هل ينبغي شراء الأشياء المستعملة؟"
  },
  {
    "level": "B1",
    "mode": "discussion",
    "de": "Allein wohnen oder in einer Wohngemeinschaft?",
    "fr": "Vivre seul ou en colocation ?",
    "en": "Living alone or in a shared flat?",
    "ar": "السكن بمفردك أم في سكن مشترك؟"
  },
  {
    "level": "B1",
    "mode": "discussion",
    "de": "Sind Schuluniformen eine gute Idee?",
    "fr": "Les uniformes scolaires sont-ils une bonne idée ?",
    "en": "Are school uniforms a good idea?",
    "ar": "هل الزي المدرسي فكرة جيدة؟"
  },
  {
    "level": "B1",
    "mode": "discussion",
    "de": "Früh aufstehen oder spät arbeiten?",
    "fr": "Se lever tôt ou travailler tard ?",
    "en": "Getting up early or working late?",
    "ar": "الاستيقاظ مبكرًا أم العمل لوقت متأخر؟"
  },
  {
    "level": "B1",
    "mode": "presentation",
    "de": "Mein Traumberuf",
    "fr": "Mon métier de rêve",
    "en": "My dream job",
    "ar": "مهنة أحلامي"
  },
  {
    "level": "B1",
    "mode": "presentation",
    "de": "Geschenke und Konsum",
    "fr": "Cadeaux et consommation",
    "en": "Gifts and consumption",
    "ar": "الهدايا والاستهلاك"
  },
  {
    "level": "B1",
    "mode": "presentation",
    "de": "Zeit mit der Familie",
    "fr": "Passer du temps en famille",
    "en": "Spending time with family",
    "ar": "قضاء الوقت مع العائلة"
  },
  {
    "level": "B1",
    "mode": "presentation",
    "de": "Freiwilligenarbeit in meiner Stadt",
    "fr": "Bénévolat dans ma ville",
    "en": "Volunteering in my city",
    "ar": "العمل التطوعي في مدينتي"
  },
  {
    "level": "B1",
    "mode": "presentation",
    "de": "Lernen mit Musik",
    "fr": "Apprendre avec la musique",
    "en": "Learning with music",
    "ar": "التعلم بالموسيقى"
  },
  {
    "level": "B1",
    "mode": "presentation",
    "de": "Mein Umgang mit Geld",
    "fr": "Ma gestion de l'argent",
    "en": "How I manage money",
    "ar": "كيف أدير أموالي"
  },
  {
    "level": "B1",
    "mode": "presentation",
    "de": "Gesund bleiben im Winter",
    "fr": "Rester en bonne santé en hiver",
    "en": "Staying healthy in winter",
    "ar": "الحفاظ على الصحة في الشتاء"
  },
  {
    "level": "B1",
    "mode": "presentation",
    "de": "Öffentliche Parks und Grünflächen",
    "fr": "Parcs et espaces verts",
    "en": "Public parks and green spaces",
    "ar": "الحدائق والمساحات الخضراء"
  },
  {
    "level": "B1",
    "mode": "presentation",
    "de": "Ein neues Hobby anfangen",
    "fr": "Commencer un nouveau loisir",
    "en": "Starting a new hobby",
    "ar": "بدء هواية جديدة"
  },
  {
    "level": "B1",
    "mode": "presentation",
    "de": "Fehler beim Sprachenlernen",
    "fr": "Les erreurs dans l'apprentissage des langues",
    "en": "Mistakes in language learning",
    "ar": "الأخطاء في تعلم اللغات"
  },
  {
    "level": "B2",
    "mode": "repeat",
    "de": "Konzessivsätze mit auch wenn und selbst wenn",
    "fr": "Concessives avec auch wenn et selbst wenn",
    "en": "Concessive clauses with auch wenn and selbst wenn",
    "ar": "جمل التنازل باستعمال auch wenn وselbst wenn"
  },
  {
    "level": "B2",
    "mode": "repeat",
    "de": "Indirekte Rede mit Konjunktiv I",
    "fr": "Discours indirect au Konjunktiv I",
    "en": "Reported speech with Konjunktiv I",
    "ar": "الكلام غير المباشر بصيغة Konjunktiv I"
  },
  {
    "level": "B2",
    "mode": "repeat",
    "de": "Ursache und Folge präzise verbinden",
    "fr": "Relier précisément cause et conséquence",
    "en": "Linking cause and effect precisely",
    "ar": "الربط الدقيق بين السبب والنتيجة"
  },
  {
    "level": "B2",
    "mode": "repeat",
    "de": "Einwände anerkennen und entkräften",
    "fr": "Reconnaître et réfuter les objections",
    "en": "Acknowledging and addressing objections",
    "ar": "الاعتراف بالاعتراضات والرد عليها"
  },
  {
    "level": "B2",
    "mode": "repeat",
    "de": "Vermutungen vorsichtig formulieren",
    "fr": "Formuler des hypothèses avec prudence",
    "en": "Expressing assumptions cautiously",
    "ar": "صياغة الافتراضات بحذر"
  },
  {
    "level": "B2",
    "mode": "repeat",
    "de": "Nominalstil mündlich vereinfachen",
    "fr": "Simplifier oralement le style nominal",
    "en": "Simplifying nominal style in speech",
    "ar": "تبسيط الأسلوب الاسمي شفهيًا"
  },
  {
    "level": "B2",
    "mode": "repeat",
    "de": "Bedingungen mit sofern und falls",
    "fr": "Conditions avec sofern et falls",
    "en": "Conditions with sofern and falls",
    "ar": "الشروط باستعمال sofern وfalls"
  },
  {
    "level": "B2",
    "mode": "repeat",
    "de": "Vor- und Nachteile gegenüberstellen",
    "fr": "Mettre en balance avantages et inconvénients",
    "en": "Comparing advantages and disadvantages",
    "ar": "الموازنة بين المزايا والعيوب"
  },
  {
    "level": "B2",
    "mode": "repeat",
    "de": "Zitate und Quellen mündlich wiedergeben",
    "fr": "Rapporter oralement des citations et sources",
    "en": "Reporting quotes and sources orally",
    "ar": "نقل الاقتباسات والمصادر شفهيًا"
  },
  {
    "level": "B2",
    "mode": "repeat",
    "de": "Komplexe Sachverhalte verständlich erklären",
    "fr": "Expliquer clairement des faits complexes",
    "en": "Explaining complex matters clearly",
    "ar": "شرح الأمور المعقدة بوضوح"
  },
  {
    "level": "B2",
    "mode": "roleplay",
    "de": "Über eine Beförderung sprechen",
    "fr": "Parler d'une promotion",
    "en": "Discussing a promotion",
    "ar": "الحديث عن ترقية"
  },
  {
    "level": "B2",
    "mode": "roleplay",
    "de": "Eine Vertragsklausel klären",
    "fr": "Clarifier une clause contractuelle",
    "en": "Clarifying a contract clause",
    "ar": "توضيح بند تعاقدي"
  },
  {
    "level": "B2",
    "mode": "roleplay",
    "de": "Eine Sitzung moderieren",
    "fr": "Animer une réunion",
    "en": "Moderating a meeting",
    "ar": "إدارة اجتماع"
  },
  {
    "level": "B2",
    "mode": "roleplay",
    "de": "Mit einer Versicherung verhandeln",
    "fr": "Négocier avec une assurance",
    "en": "Negotiating with an insurer",
    "ar": "التفاوض مع شركة التأمين"
  },
  {
    "level": "B2",
    "mode": "roleplay",
    "de": "Einen Projektverzug besprechen",
    "fr": "Discuter d'un retard de projet",
    "en": "Discussing a project delay",
    "ar": "مناقشة تأخر مشروع"
  },
  {
    "level": "B2",
    "mode": "roleplay",
    "de": "Ein schwieriges Feedbackgespräch führen",
    "fr": "Mener un entretien de feedback difficile",
    "en": "Handling a difficult feedback meeting",
    "ar": "إجراء محادثة صعبة حول الأداء"
  },
  {
    "level": "B2",
    "mode": "roleplay",
    "de": "Eine Bürgerbeschwerde im Rathaus erklären",
    "fr": "Expliquer une réclamation à la mairie",
    "en": "Explaining a complaint at city hall",
    "ar": "شرح شكوى في البلدية"
  },
  {
    "level": "B2",
    "mode": "roleplay",
    "de": "Über barrierefreie Angebote beraten",
    "fr": "Conseiller sur les offres accessibles",
    "en": "Advising on accessible services",
    "ar": "تقديم المشورة بشأن الخدمات الميسرة"
  },
  {
    "level": "B2",
    "mode": "roleplay",
    "de": "Einen Liefervertrag aushandeln",
    "fr": "Négocier un contrat de livraison",
    "en": "Negotiating a supply contract",
    "ar": "التفاوض على عقد توريد"
  },
  {
    "level": "B2",
    "mode": "roleplay",
    "de": "Ein Missverständnis im internationalen Team klären",
    "fr": "Résoudre un malentendu dans une équipe internationale",
    "en": "Resolving a misunderstanding in an international team",
    "ar": "حل سوء تفاهم داخل فريق دولي"
  },
  {
    "level": "B2",
    "mode": "planning",
    "de": "Ein Mentoringprogramm aufbauen",
    "fr": "Mettre en place un programme de mentorat",
    "en": "Setting up a mentoring programme",
    "ar": "إنشاء برنامج إرشاد"
  },
  {
    "level": "B2",
    "mode": "planning",
    "de": "Eine Diskussionsrunde zur künstlichen Intelligenz organisieren",
    "fr": "Organiser un débat sur l'intelligence artificielle",
    "en": "Organising a debate on artificial intelligence",
    "ar": "تنظيم نقاش حول الذكاء الاصطناعي"
  },
  {
    "level": "B2",
    "mode": "planning",
    "de": "Ein Konzept für barrierefreie Veranstaltungen entwickeln",
    "fr": "Concevoir des événements accessibles",
    "en": "Designing accessible events",
    "ar": "وضع تصور لفعاليات ميسرة"
  },
  {
    "level": "B2",
    "mode": "planning",
    "de": "Eine Kampagne gegen Lebensmittelverschwendung planen",
    "fr": "Planifier une campagne contre le gaspillage alimentaire",
    "en": "Planning a campaign against food waste",
    "ar": "التخطيط لحملة ضد هدر الطعام"
  },
  {
    "level": "B2",
    "mode": "planning",
    "de": "Eine Berufsinformationsmesse organisieren",
    "fr": "Organiser un salon d'orientation professionnelle",
    "en": "Organising a careers fair",
    "ar": "تنظيم معرض للتوجيه المهني"
  },
  {
    "level": "B2",
    "mode": "planning",
    "de": "Ein Programm für betriebliche Integration erstellen",
    "fr": "Créer un programme d'intégration professionnelle",
    "en": "Creating a workplace integration programme",
    "ar": "إنشاء برنامج للاندماج المهني"
  },
  {
    "level": "B2",
    "mode": "planning",
    "de": "Einen Gemeinschaftsgarten gründen",
    "fr": "Créer un jardin partagé",
    "en": "Starting a community garden",
    "ar": "إنشاء حديقة جماعية"
  },
  {
    "level": "B2",
    "mode": "planning",
    "de": "Eine Konferenz mit kleinem Budget planen",
    "fr": "Planifier une conférence à petit budget",
    "en": "Planning a low-budget conference",
    "ar": "التخطيط لمؤتمر بميزانية محدودة"
  },
  {
    "level": "B2",
    "mode": "planning",
    "de": "Einen digitalen Lernraum gestalten",
    "fr": "Concevoir un espace d'apprentissage numérique",
    "en": "Designing a digital learning space",
    "ar": "تصميم فضاء للتعلم الرقمي"
  },
  {
    "level": "B2",
    "mode": "planning",
    "de": "Ein Nachbarschaftsprojekt für ältere Menschen planen",
    "fr": "Planifier un projet de quartier pour les seniors",
    "en": "Planning a neighbourhood project for older people",
    "ar": "التخطيط لمشروع حي لكبار السن"
  },
  {
    "level": "B2",
    "mode": "discussion",
    "de": "Sollte künstliche Intelligenz in Schulen erlaubt sein?",
    "fr": "L'IA devrait-elle être autorisée à l'école ?",
    "en": "Should AI be allowed in schools?",
    "ar": "هل ينبغي السماح بالذكاء الاصطناعي في المدارس؟"
  },
  {
    "level": "B2",
    "mode": "discussion",
    "de": "Ist ein bedingungsloses Grundeinkommen sinnvoll?",
    "fr": "Un revenu de base universel est-il pertinent ?",
    "en": "Is universal basic income worthwhile?",
    "ar": "هل الدخل الأساسي الشامل مفيد؟"
  },
  {
    "level": "B2",
    "mode": "discussion",
    "de": "Sollten Innenstädte autofrei werden?",
    "fr": "Les centres-villes devraient-ils être sans voitures ?",
    "en": "Should city centres be car-free?",
    "ar": "هل ينبغي منع السيارات في مراكز المدن؟"
  },
  {
    "level": "B2",
    "mode": "discussion",
    "de": "Sind Tierversuche in der Forschung vertretbar?",
    "fr": "L'expérimentation animale est-elle justifiable en recherche ?",
    "en": "Is animal testing in research justifiable?",
    "ar": "هل التجارب على الحيوانات مبررة في البحث؟"
  },
  {
    "level": "B2",
    "mode": "discussion",
    "de": "Sollten Universitäten Studiengebühren erheben?",
    "fr": "Les universités devraient-elles facturer des frais de scolarité ?",
    "en": "Should universities charge tuition fees?",
    "ar": "هل ينبغي للجامعات فرض رسوم دراسية؟"
  },
  {
    "level": "B2",
    "mode": "discussion",
    "de": "Ist Werbung für Kinderprodukte zu streng oder zu wenig reguliert?",
    "fr": "La publicité pour les produits pour enfants est-elle trop ou pas assez réglementée ?",
    "en": "Is advertising for children's products over- or under-regulated?",
    "ar": "هل إعلانات منتجات الأطفال منظمة بشكل مفرط أم غير كافٍ؟"
  },
  {
    "level": "B2",
    "mode": "discussion",
    "de": "Sollten Unternehmen die Umweltkosten ihrer Produkte offenlegen?",
    "fr": "Les entreprises devraient-elles publier les coûts environnementaux de leurs produits ?",
    "en": "Should companies disclose the environmental costs of their products?",
    "ar": "هل ينبغي للشركات الإفصاح عن التكاليف البيئية لمنتجاتها؟"
  },
  {
    "level": "B2",
    "mode": "discussion",
    "de": "Sollte man im Beruf regelmäßig die Stelle wechseln?",
    "fr": "Faut-il changer régulièrement d'emploi ?",
    "en": "Should people change jobs regularly?",
    "ar": "هل ينبغي تغيير الوظيفة بانتظام؟"
  },
  {
    "level": "B2",
    "mode": "discussion",
    "de": "Sind Noten in der Schule noch zeitgemäß?",
    "fr": "Les notes scolaires sont-elles encore adaptées ?",
    "en": "Are school grades still appropriate today?",
    "ar": "هل الدرجات المدرسية لا تزال ملائمة؟"
  },
  {
    "level": "B2",
    "mode": "discussion",
    "de": "Wie sinnvoll ist ein verpflichtendes soziales Jahr?",
    "fr": "Quelle est l'utilité d'une année de service social obligatoire ?",
    "en": "How useful is a compulsory year of social service?",
    "ar": "ما فائدة سنة إلزامية من الخدمة الاجتماعية؟"
  },
  {
    "level": "B2",
    "mode": "presentation",
    "de": "Berufliche Chancen durch Mehrsprachigkeit",
    "fr": "Opportunités professionnelles grâce au plurilinguisme",
    "en": "Career opportunities through multilingualism",
    "ar": "الفرص المهنية بفضل تعدد اللغات"
  },
  {
    "level": "B2",
    "mode": "presentation",
    "de": "Strategien gegen Einsamkeit",
    "fr": "Stratégies contre la solitude",
    "en": "Strategies against loneliness",
    "ar": "استراتيجيات لمواجهة الوحدة"
  },
  {
    "level": "B2",
    "mode": "presentation",
    "de": "Digitale Sicherheit im Alltag",
    "fr": "Sécurité numérique au quotidien",
    "en": "Digital safety in everyday life",
    "ar": "الأمن الرقمي في الحياة اليومية"
  },
  {
    "level": "B2",
    "mode": "presentation",
    "de": "Die Rolle von Weiterbildung im Erwachsenenalter",
    "fr": "Le rôle de la formation à l'âge adulte",
    "en": "The role of adult education",
    "ar": "دور التكوين في سن الرشد"
  },
  {
    "level": "B2",
    "mode": "presentation",
    "de": "Der Einfluss von Werbung auf Kaufentscheidungen",
    "fr": "L'influence de la publicité sur les achats",
    "en": "The influence of advertising on purchasing decisions",
    "ar": "تأثير الإعلانات على قرارات الشراء"
  },
  {
    "level": "B2",
    "mode": "presentation",
    "de": "Möglichkeiten der Vereinbarkeit von Familie und Beruf",
    "fr": "Concilier vie familiale et professionnelle",
    "en": "Ways of balancing family and work",
    "ar": "سبل التوفيق بين الأسرة والعمل"
  },
  {
    "level": "B2",
    "mode": "presentation",
    "de": "Nachhaltige Ernährung im Alltag",
    "fr": "Alimentation durable au quotidien",
    "en": "Sustainable eating in everyday life",
    "ar": "التغذية المستدامة في الحياة اليومية"
  },
  {
    "level": "B2",
    "mode": "presentation",
    "de": "Kulturelle Vielfalt am Arbeitsplatz",
    "fr": "Diversité culturelle au travail",
    "en": "Cultural diversity at work",
    "ar": "التنوع الثقافي في مكان العمل"
  },
  {
    "level": "B2",
    "mode": "presentation",
    "de": "Lebenslanges Lernen mit digitalen Werkzeugen",
    "fr": "Apprendre tout au long de la vie avec les outils numériques",
    "en": "Lifelong learning with digital tools",
    "ar": "التعلم مدى الحياة بالأدوات الرقمية"
  },
  {
    "level": "B2",
    "mode": "presentation",
    "de": "Die Bedeutung von Medienkompetenz für junge Menschen",
    "fr": "L'importance de l'éducation aux médias pour les jeunes",
    "en": "The importance of media literacy for young people",
    "ar": "أهمية الثقافة الإعلامية للشباب"
  }
]
export const topics:Record<Level,Topic[]> = {
 A1:v71Topics.filter(t=>t.level==='A1'),
 A2:v71Topics.filter(t=>t.level==='A2'),
 B1:[...originalTopics.B1.map(item=>({...item,level:'B1' as const,mode:'discussion' as const})),...addedTopics.filter(t=>t.level==='B1'),...v71Topics.filter(t=>t.level==='B1'&&!addedTopics.some(x=>x.level===t.level&&x.mode===t.mode&&x.de===t.de)&&!(t.mode==='discussion'&&originalTopics.B1.some(x=>x.de===t.de)))],
 B2:[...originalTopics.B2.map(item=>({...item,level:'B2' as const,mode:'discussion' as const})),...addedTopics.filter(t=>t.level==='B2'),...v71Topics.filter(t=>t.level==='B2'&&!addedTopics.some(x=>x.level===t.level&&x.mode===t.mode&&x.de===t.de)&&!(t.mode==='discussion'&&originalTopics.B2.some(x=>x.de===t.de)))],
}
export function isValidTopic(level:Level,topic:string,mode?:SpeakingMode){return topics[level].some(t=>t.de===topic&&(!mode||t.mode===mode))}


export const speakingLevels = ['A1','A2','B1','B2'] as const
export function isValidLevel(value:unknown):value is Level {return typeof value==='string' && (speakingLevels as readonly string[]).includes(value)}
export const speakingLevelGuide:Record<Level,string>={
 A1:'Sprich langsam, deutlich, in sehr kurzen Sätzen mit häufigen Wörtern. Frage nur eine einfache Sache auf einmal. Akzeptiere kurze passende Antworten und hilf mit Satzanfängen. Keine komplexe Argumentation. Bei einer Präsentation genügen wenige einfache Sätze über den Alltag.',
 A2:'Sprich klar und einfach über vertraute Situationen. Bitte um kurze zusammenhängende Antworten, einfache Gründe und Erlebnisse. Hilf bei Wortfindung. Keine komplexe Argumentation oder abstrakten Anforderungen.',
 B1:'Sprich in klaren, einfachen Sätzen. Bitte um zusammenhängende Antworten, eigene Erfahrungen, Gründe, Beispiele und einfache Begründungen.',
 B2:'Sprich natürlich, klar und auf B2-Niveau. Fordere differenzierte Gründe, Beispiele, Alternativen und zusammenhängende Argumente; vereinfache bei Schwierigkeiten.'
}
export const speakingAssessmentGuide:Record<Level,string>={
 A1:'A1: reward intelligible basic words and short simple sentences about familiar needs, personal information, simple questions and requests. Accept short relevant answers and normal beginner support. Do not require complex syntax, extended speeches or developed arguments.',
 A2:'A2: reward simple everyday communication, short connected descriptions, routine exchanges, basic past experiences and simple reasons. Do not demand B1/B2 argumentation; normal simple prompts are acceptable.',
 B1:'B1: reward connected speech on familiar topics, descriptions of experiences, clear reasons and opinions, and ability to sustain routine interaction. Some mistakes are compatible with strong B1 performance.',
 B2:'B2: reward clear detailed connected speech, appropriate vocabulary, grammatical control, structured reasons and examples, weighing alternatives and spontaneous relevant interaction. Do not demand C1/C2 performance.'
}
const beginnerSteps:Record<SpeakingMode,readonly string[]>={
 repeat:['Kurzen Satz hören','Nachsprechen','Wörter üben','Noch einmal sprechen'],
 roleplay:['Situation verstehen','Begrüßen','Einfache Fragen und Antworten','Lösung und Abschied'],
 planning:['Was machen wir?','Wann und wo?','Was brauchen wir?','Plan vereinbaren'],
 discussion:['Einfache Frage verstehen','Eigene Antwort geben','Ein Beispiel oder einen Grund nennen','Weitere kurze Fragen beantworten'],
 presentation:['Thema nennen','Einfache Sätze zum Thema sprechen','Kurze Fragen beantworten']
}
export function speakingSteps(level:Level,mode:SpeakingMode):readonly string[]{return level==='A1'||level==='A2'?beginnerSteps[mode]:modes[mode].steps}
export function speakingModePrompt(level:Level,mode:SpeakingMode):string {return level==='A1'||level==='A2'?'Übe die gewählte Aufgabe Schritt für Schritt entsprechend der einfachen Struktur und dem Niveau. Keine langen Vorträge oder komplexe Begründungen; hilf mit kurzen Fragen, einfachen Beispielen und Satzanfängen.':modes[mode].prompt}

// DE_SPEAKING_V71
