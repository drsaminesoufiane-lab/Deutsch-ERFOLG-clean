import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, BookOpen, CheckCircle2, GraduationCap, Target, Zap, Lock, Mic, Headphones, PenLine, Languages, Trophy, Crown, MessageCircle } from 'lucide-react'
import HomePageClient from '../HomePageClient'
import { getPublicGrammarStats } from '@/lib/grammar/publicShowcase'
import { content, type Lang } from './_content'
const showcase = {
  "fr": {
    "method": "Une méthode pour progresser durablement",
    "methodIntro": "Comprendre, pratiquer, puis approfondir : avancez à votre rythme.",
    "lesson": "Comprenez les règles avec des explications et des exemples.",
    "master": "Entraînez-vous avec des exercices interactifs et leurs corrections.",
    "extra": "Obtenez 100/100 au Meistertraining pour débloquer les exercices supplémentaires.",
    "locked": "À débloquer après 100/100",
    "exam": "Préparez vos examens d’allemand",
    "examIntro": "Découvrez le centre d’examens et entraînez-vous avec des exercices structurés par partie.",
    "reading": "Textes, titres et questions de compréhension.",
    "language": "Grammaire et vocabulaire en contexte.",
    "listening": "Compréhension orale.",
    "writing": "Expression écrite.",
    "oral": "Expression orale.",
    "available": "B1 · Exercices disponibles",
    "planned": "Modules à découvrir au fil de leur ouverture",
    "speaking": "Osez parler allemand",
    "speakIntro": "Entraînez votre expression orale B1 et B2 avec des sujets guidés, seul et à votre rythme.",
    "free": "Conversation libre",
    "prep": "Préparation orale",
    "topics": "Choix de sujets et questions-guides",
    "ai": "Conversation avec IA",
    "aiState": "En développement",
    "aiDesc": "Notre objectif : proposer un partenaire de conversation numérique pour pratiquer des dialogues en allemand.",
    "sample": "Exemple de dialogue envisagé — non interactif",
    "trial": "7 jours PRO offerts",
    "trialText": "Créez votre compte et découvrez les contenus et fonctionnalités PRO pendant votre période d’essai.",
    "signup": "Créer mon compte gratuitement",
    "chapters": "chapitres de grammaire",
    "dict": "Dictionnaire multilingue",
    "dictText": "Retrouvez les mots allemands et leurs traductions.",
    "progress": "Votre progression",
    "progressText": "Suivez vos résultats et progressez à votre rythme."
  },
  "de": {
    "method": "Eine Methode für nachhaltigen Lernerfolg",
    "methodIntro": "Verstehen, üben und vertiefen: Lerne in deinem eigenen Tempo.",
    "lesson": "Verstehe die Regeln mit Erklärungen und Beispielen.",
    "master": "Trainiere mit interaktiven Übungen und Lösungen.",
    "extra": "Erreiche 100/100 im Meistertraining, um zusätzliche Übungen freizuschalten.",
    "locked": "Freischaltung nach 100/100",
    "exam": "Bereite dich auf Deutschprüfungen vor",
    "examIntro": "Entdecke das Prüfungszentrum und übe mit Aufgaben, die nach Prüfungsteilen gegliedert sind.",
    "reading": "Texte, Überschriften und Verständnisfragen.",
    "language": "Grammatik und Wortschatz im Kontext.",
    "listening": "Hörverstehen.",
    "writing": "Schriftlicher Ausdruck.",
    "oral": "Mündlicher Ausdruck.",
    "available": "B1 · Übungen verfügbar",
    "planned": "Weitere Bereiche nach ihrer Freischaltung",
    "speaking": "Trau dich, Deutsch zu sprechen",
    "speakIntro": "Trainiere deinen mündlichen Ausdruck auf B1 und B2 mit geführten Themen, selbstständig und in deinem Tempo.",
    "free": "Freies Sprechen",
    "prep": "Mündliche Prüfungsvorbereitung",
    "topics": "Themenauswahl und Leitfragen",
    "ai": "Gespräch mit KI",
    "aiState": "In Entwicklung",
    "aiDesc": "Unser Ziel: ein digitaler Gesprächspartner zum Üben von Dialogen auf Deutsch.",
    "sample": "Beispiel für einen geplanten Dialog — nicht interaktiv",
    "trial": "7 Tage PRO kostenlos",
    "trialText": "Erstelle dein Konto und entdecke die PRO-Inhalte und Funktionen während deiner Testphase.",
    "signup": "Kostenlos registrieren",
    "chapters": "Grammatikkapitel",
    "dict": "Mehrsprachiges Wörterbuch",
    "dictText": "Entdecke deutsche Wörter und ihre Übersetzungen.",
    "progress": "Dein Lernfortschritt",
    "progressText": "Verfolge deine Ergebnisse und lerne in deinem Tempo."
  },
  "en": {
    "method": "A method for lasting progress",
    "methodIntro": "Understand, practise and deepen your knowledge at your own pace.",
    "lesson": "Understand the rules through explanations and examples.",
    "master": "Practise with interactive exercises and corrections.",
    "extra": "Score 100/100 in Meistertraining to unlock additional exercises.",
    "locked": "Unlock after 100/100",
    "exam": "Prepare for German exams",
    "examIntro": "Discover the exam centre and practise with exercises organised by exam section.",
    "reading": "Texts, headings and comprehension questions.",
    "language": "Grammar and vocabulary in context.",
    "listening": "Listening comprehension.",
    "writing": "Written expression.",
    "oral": "Spoken expression.",
    "available": "B1 · Exercises available",
    "planned": "Further modules as they become available",
    "speaking": "Build confidence speaking German",
    "speakIntro": "Practise B1 and B2 spoken German with guided topics, independently and at your own pace.",
    "free": "Free speaking",
    "prep": "Oral exam preparation",
    "topics": "Topic selection and guiding questions",
    "ai": "AI conversation",
    "aiState": "In development",
    "aiDesc": "Our goal: a digital conversation partner for practising dialogues in German.",
    "sample": "Example of a planned dialogue — non-interactive",
    "trial": "7 days of PRO for free",
    "trialText": "Create your account and explore PRO content and features during your trial.",
    "signup": "Create my free account",
    "chapters": "grammar chapters",
    "dict": "Multilingual dictionary",
    "dictText": "Explore German words and their translations.",
    "progress": "Your learning progress",
    "progressText": "Track your results and progress at your own pace."
  },
  "ar": {
    "method": "منهج للتقدم المستمر",
    "methodIntro": "افهم القواعد وتدرب عليها ثم عمّق معارفك وفق وتيرتك الخاصة.",
    "lesson": "افهم القواعد من خلال الشروحات والأمثلة.",
    "master": "تدرب بواسطة تمارين تفاعلية وتصحيحات.",
    "extra": "احصل على 100/100 في Meistertraining لفتح تمارين إضافية.",
    "locked": "يفتح بعد الحصول على 100/100",
    "exam": "استعد لامتحانات اللغة الألمانية",
    "examIntro": "اكتشف مركز الامتحانات وتدرب على تمارين منظمة حسب أجزاء الامتحان.",
    "reading": "نصوص وعناوين وأسئلة لفهم المقروء.",
    "language": "القواعد والمفردات في سياقها.",
    "listening": "فهم المسموع.",
    "writing": "التعبير الكتابي.",
    "oral": "التعبير الشفهي.",
    "available": "B1 · تمارين متاحة",
    "planned": "أقسام أخرى عند إتاحتها",
    "speaking": "تحدث الألمانية بثقة",
    "speakIntro": "تدرب على التعبير الشفهي في المستويين B1 وB2 من خلال مواضيع موجهة وبوتيرتك الخاصة.",
    "free": "محادثة حرة",
    "prep": "الاستعداد للامتحان الشفهي",
    "topics": "اختيار المواضيع والأسئلة الموجهة",
    "ai": "المحادثة بالذكاء الاصطناعي",
    "aiState": "قيد التطوير",
    "aiDesc": "هدفنا توفير شريك محادثة رقمي للتدرب على الحوارات باللغة الألمانية.",
    "sample": "مثال لحوار مخطط له — غير تفاعلي",
    "trial": "7 أيام PRO مجانًا",
    "trialText": "أنشئ حسابك واكتشف محتويات وميزات PRO خلال الفترة التجريبية.",
    "signup": "أنشئ حسابي مجانًا",
    "chapters": "فصول في قواعد اللغة",
    "dict": "قاموس متعدد اللغات",
    "dictText": "اكتشف الكلمات الألمانية وترجماتها.",
    "progress": "تقدمك في التعلم",
    "progressText": "تابع نتائجك وتقدم وفق وتيرتك الخاصة."
  }
}
const base = 'https://www.deutsch-erfolg.com'
const languages = {fr:base+'/apprendre-allemand/fr',de:base+'/apprendre-allemand/de',en:base+'/apprendre-allemand/en',ar:base+'/apprendre-allemand/ar','x-default':base+'/apprendre-allemand/de'}
export function learningMetadata(lang: Lang): Metadata {
  const c = content[lang]
  return {title:{absolute:c.title},description:c.desc,alternates:{canonical:languages[lang],languages},robots:{index:true,follow:true},openGraph:{title:c.title,description:c.desc,url:languages[lang],siteName:'Deutsch Erfolg',type:'website',locale:({fr:'fr_FR',de:'de_DE',en:'en_GB',ar:'ar_MA'})[lang]},twitter:{card:'summary',title:c.title,description:c.desc}}
}
export default function LearningPage({lang}:{lang:Lang}) {
  const c = content[lang]
  const s = showcase[lang]
  const grammarStats = getPublicGrammarStats()
  return <HomePageClient grammarStats={grammarStats} learningLanguage={lang}>
    <div className="de-public-learning" lang={lang} dir={lang==='ar'?'rtl':'ltr'}>
      <section className="hero-section">
        <div className="hero-container">
          <div className="hero-content">
            <div className="hero-label"><span className="label-dot" />{c.eyebrow} · A1 A2 B1 B2</div>
            <h1>{c.heading}</h1>
            <p className="hero-description">{c.intro}</p>
            <div className="hero-actions"><Link className="primary-button" href="/inscription">{s.signup}<ArrowRight size={18}/></Link><a className="primary-button" href="#mini-test">{c.quizHeading}<ArrowRight size={18}/></a></div>
          </div>
          <div className="hero-visual">
            <div className="visual-card main-visual-card">
              <div className="visual-card-top"><h2>{c.levelHeading}</h2><div className="visual-trophy"><GraduationCap size={25}/></div></div>
              <div className="visual-levels">{c.levels.map((level,i)=><div className="visual-level" key={level}><div className="level-circle" lang="de" dir="ltr">{['A1','A2','B1','B2'][i]}</div><div><p>{level}</p></div><CheckCircle2 size={18} aria-hidden="true"/></div>)}</div>
            </div>
          </div>
        </div>
      </section>
      <section className="levels-section de-seo-feature" id="methode">
        <div className="section-container"><div className="section-heading"><span className="section-eyebrow">DEUTSCHE GRAMMATIK · {grammarStats.chapters.length} {s.chapters}</span><h2>{s.method}</h2><p>{s.methodIntro}</p></div>
          <div className="de-seo-feature-grid">
            {([{name:'Lektion',Icon:BookOpen,desc:s.lesson},{name:'Meistertraining',Icon:Target,desc:s.master},{name:'Extra-Kick',Icon:Zap,desc:s.extra}]).map(({name,Icon,desc})=><article className="level-card" key={name}><div className="de-seo-symbol"><Icon size={25}/></div><h3 lang="de">{name}</h3><p>{desc}</p>{name==='Meistertraining'&&<div className="de-seo-score" aria-hidden="true"><span>100 / 100</span><div/></div>}{name==='Extra-Kick'&&<div className="de-seo-lock"><Lock size={15}/>{s.locked}</div>}</article>)}
          </div><div className="de-seo-feature-action"><Link href="/inscription" className="primary-button">{s.signup}<ArrowRight size={18}/></Link></div>
        </div>
      </section>
      <section className="skills-section de-seo-feature" id="pruefungszentrum"><div className="section-container"><div className="section-heading"><span className="section-eyebrow">PRÜFUNGSZENTRUM</span><h2>{s.exam}</h2><p>{s.examIntro}</p></div>
        <div className="de-seo-feature-grid de-seo-exam-grid">{[{name:'Lesen',Icon:BookOpen,desc:s.reading},{name:'Sprachbausteine',Icon:Languages,desc:s.language}].map(({name,Icon,desc})=><article key={name} className="level-card"><div className="de-seo-symbol"><Icon size={25}/></div><h3 lang="de">{name}</h3><p>{desc}</p><span className="de-seo-status">{s.available}</span></article>)}</div>
        <p className="de-seo-planned">{s.planned}</p><div className="de-seo-feature-grid">{[{name:'Hören',Icon:Headphones,desc:s.listening},{name:'Schreiben',Icon:PenLine,desc:s.writing},{name:'Sprechen',Icon:Mic,desc:s.oral}].map(({name,Icon,desc})=><article key={name} className="level-card"><div className="de-seo-symbol"><Icon size={24}/></div><h3 lang="de">{name}</h3><p>{desc}</p></article>)}</div>
        <div className="de-seo-feature-action"><Link href="/inscription" className="primary-button">{s.signup}<ArrowRight size={18}/></Link></div>
      </div></section>
      <section className="levels-section de-seo-feature" id="sprechtraining"><div className="section-container"><div className="section-heading"><span className="section-eyebrow">SPRECHTRAINING · B1 / B2</span><h2>{s.speaking}</h2><p>{s.speakIntro}</p></div><div className="de-seo-feature-grid de-seo-exam-grid"><article className="level-card"><div className="de-seo-symbol"><Mic size={28}/></div><h3>Sprechen</h3><ul className="de-seo-list">{[s.free,s.prep,s.topics].map(x=><li key={x}><CheckCircle2 size={18}/>{x}</li>)}</ul></article><article className="level-card"><div className="de-seo-symbol"><MessageCircle size={28}/></div><span className="de-seo-status">{s.aiState}</span><h3>{s.ai}</h3><p>{s.aiDesc}</p><small className="de-seo-planned">{s.sample}</small><div className="de-seo-dialogue" lang="de" dir="ltr"><p>Was machst du gern am Wochenende?</p><p>Ich treffe mich gern mit Freunden. Und du?</p></div></article></div><div className="de-seo-feature-action"><Link className="primary-button" href="/inscription">{s.signup}<ArrowRight size={18}/></Link></div></div></section>
      <section className="skills-section de-seo-feature"><div className="section-container"><div className="de-seo-feature-grid de-seo-exam-grid"><article className="level-card"><div className="de-seo-symbol"><Languages size={24}/></div><h3>{s.dict}</h3><p>{s.dictText}</p></article><article className="level-card"><div className="de-seo-symbol"><Trophy size={24}/></div><h3>{s.progress}</h3><p>{s.progressText}</p></article></div></div></section>
      <section className="levels-section" id="mini-test">
        <div className="section-container">
          <div className="section-heading"><span className="section-eyebrow">DEUTSCH ERFOLG</span><h2>{c.quizHeading}</h2></div>
          <div className="de-seo-questions">{c.quiz.map(([question,options,answer,explanation],i)=><article key={question} className="level-card de-seo-question"><div className="level-card-top"><span className="section-eyebrow">0{i+1}</span><BookOpen size={22} aria-hidden="true"/></div><h3 lang="de" dir="ltr">{question}</h3><ol type="A" lang="de" dir="ltr">{options.map(option=><li key={option}>{option}</li>)}</ol><details><summary>{c.reveal}</summary><p><strong lang="de" dir="ltr">{options[answer]}</strong> — {explanation}</p></details></article>)}</div>
        </div>
      </section>
      <section className="skills-section"><div className="section-container"><div className="section-heading"><h2>{c.tipsHeading}</h2><p>{c.tips}</p></div></div></section>
      <section className="final-cta"><div className="de-seo-trial-icon"><Crown size={30}/></div><h2>{s.trial}</h2><p>{s.trialText}</p><div className="de-seo-actions"><Link className="final-cta-button" href="/inscription">{s.signup}<ArrowRight size={18}/></Link><Link className="de-seo-login" href="/connexion">{c.login}</Link></div></section>
    </div>
  </HomePageClient>
}
