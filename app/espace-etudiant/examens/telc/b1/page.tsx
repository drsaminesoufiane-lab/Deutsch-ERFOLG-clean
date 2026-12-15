'use client'

import Link from 'next/link'
import { ArrowLeft, ArrowRight, BookOpenCheck, Shuffle } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

const copy = {
  fr: {
    back: 'Examens', eyebrow: 'PARCOURS TELC', title: 'TELC B1',
    intro: 'Choisissez comment vous préparer : travailler une compétence ou lancer une simulation avec des exercices mélangés.',
    skills: 'Choisir une compétence', skillsDesc: 'Ouvrir la liste des cinq compétences et choisir un entraînement.',
    simulator: 'Mode simulateur', simulatorDesc: 'Composer un parcours aléatoire avec les exercices disponibles.',
    open: 'Choisir', independent: 'Préparation TELC B1',
  },
  de: {
    back: 'Prüfungen', eyebrow: 'TELC LERNWEG', title: 'TELC B1',
    intro: 'Wähle, wie du üben möchtest: eine Fertigkeit gezielt trainieren oder eine Simulation mit gemischten Übungen starten.',
    skills: 'Fertigkeit wählen', skillsDesc: 'Die fünf Fertigkeiten öffnen und ein Training auswählen.',
    simulator: 'Simulationsmodus', simulatorDesc: 'Einen zufälligen Durchlauf aus den verfügbaren Übungen zusammenstellen.',
    open: 'Auswählen', independent: 'TELC B1 Vorbereitung',
  },
  en: {
    back: 'Exams', eyebrow: 'TELC LEARNING PATH', title: 'TELC B1',
    intro: 'Choose how to prepare: practise one skill or start a simulation with mixed exercises.',
    skills: 'Choose a skill', skillsDesc: 'Open the five skills and choose a practice list.',
    simulator: 'Simulator mode', simulatorDesc: 'Build a random run from the available exercises.',
    open: 'Choose', independent: 'TELC B1 preparation',
  },
  ar: {
    back: 'الامتحانات', eyebrow: 'مسار TELC', title: 'TELC B1',
    intro: 'اختر طريقة التحضير: تدرب على مهارة واحدة أو ابدأ محاكاة بتمارين متنوعة.',
    skills: 'اختر مهارة', skillsDesc: 'افتح المهارات الخمس واختر قائمة التدريب.',
    simulator: 'وضع المحاكاة', simulatorDesc: 'أنشئ مجموعة عشوائية من التمارين المتاحة.',
    open: 'اختر', independent: 'التحضير لامتحان TELC B1',
  },
} as const

export default function TelcB1Page() {
  const { language } = useLanguage()
  const lang = (String(language) in copy ? String(language) : 'fr') as keyof typeof copy
  const t = copy[lang]
  return <main className="telc-b1-home" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <header className="telc-b1-top"><Link href="/espace-etudiant/examens"><ArrowLeft size={17}/>{t.back}</Link><span>{t.independent}</span></header>
    <div className="telc-b1-inner">
      <section className="telc-b1-hero"><span>{t.eyebrow}</span><h1>{t.title}</h1><p>{t.intro}</p></section>
      <section className="telc-b1-choices" aria-label={t.title}>
        <Link href="/espace-etudiant/examens/telc/b1/competences" className="telc-b1-choice">
          <span className="telc-b1-choice-icon"><BookOpenCheck size={28}/></span><small>01</small><h2>{t.skills}</h2><p>{t.skillsDesc}</p><strong>{t.open}<ArrowRight size={17}/></strong>
        </Link>
        <Link href="/espace-etudiant/examens/telc/b1/simulateur" className="telc-b1-choice telc-b1-choice-sim">
          <span className="telc-b1-choice-icon"><Shuffle size={28}/></span><small>02</small><h2>{t.simulator}</h2><p>{t.simulatorDesc}</p><strong>{t.open}<ArrowRight size={17}/></strong>
        </Link>
      </section>
    </div>
    <style jsx global>{`
      .telc-b1-home{min-height:100vh;background:#f5f4f1;color:#1d2c3e;font-family:var(--de-sans,'Plus Jakarta Sans',Arial,sans-serif)}
      .telc-b1-top{height:64px;padding:0 clamp(16px,5vw,64px);display:flex;justify-content:space-between;align-items:center;background:#202d3d;color:#f8f9fa}
      .telc-b1-top a{display:flex;gap:8px;align-items:center;color:inherit;text-decoration:none;font-size:13px;font-weight:650}
      .telc-b1-top>span{font-size:11px;color:#d6bd83}
      .telc-b1-inner{width:min(100% - 32px,980px);margin:0 auto;padding:clamp(28px,7vh,72px) 0}
      .telc-b1-hero{padding:clamp(24px,5vw,48px);border-radius:16px;background:linear-gradient(120deg,#202d3d,#2a394b);color:#fff;border:1px solid #36495e}
      .telc-b1-hero>span{font-size:10px;letter-spacing:.16em;font-weight:800;color:#d6bd83}
      .telc-b1-hero h1{margin:13px 0 9px;font:400 clamp(34px,6vw,54px)/1.05 Georgia,serif;letter-spacing:-.03em}
      .telc-b1-hero p{max-width:650px;margin:0;color:#dce2e8;font-size:14px;line-height:1.7}
      .telc-b1-choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin-top:24px}
      .telc-b1-choice{position:relative;display:flex;flex-direction:column;min-height:245px;padding:25px;border:1px solid #d9dfe5;border-radius:14px;background:#fff;color:#1d2c3e;text-decoration:none;transition:transform .18s,border-color .18s,box-shadow .18s}
      .telc-b1-choice:hover{transform:translateY(-2px);border-color:#b49760;box-shadow:0 12px 24px #172b4d14}
      .telc-b1-choice-icon{display:grid;place-items:center;width:52px;height:52px;border-radius:12px;background:#f3efe6;color:#806337}
      .telc-b1-choice>small{position:absolute;top:30px;right:27px;color:#b49760;font-size:20px;font-weight:750}
      .telc-b1-choice h2{margin:22px 0 8px;font:500 22px Georgia,serif}
      .telc-b1-choice p{margin:0 0 20px;color:#66717f;font-size:13px;line-height:1.65}
      .telc-b1-choice strong{display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:15px;border-top:1px solid #e6e9ed;color:#806337;font-size:12px}
      .telc-b1-choice-sim .telc-b1-choice-icon{background:#e9eef4;color:#334b68}
      @media(max-width:620px){.telc-b1-top{height:56px}.telc-b1-inner{width:min(100% - 24px,980px);padding-top:22px}.telc-b1-hero{padding:23px 20px}.telc-b1-hero p{font-size:13px}.telc-b1-choices{grid-template-columns:1fr;gap:12px;margin-top:14px}.telc-b1-choice{min-height:206px;padding:20px}.telc-b1-choice h2{font-size:20px}.telc-b1-choice>small{top:25px;right:21px}}
      [dir=rtl] .telc-b1-choice>small{right:auto;left:27px}
    `}</style>
  </main>
}
