'use client'

import Link from 'next/link'
import { ArrowLeft, ArrowRight, BookOpen, Headphones, Languages, Mic, PenLine } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import { useExamCatalog } from '@/app/espace-etudiant/examens/_shared/useExamCatalog'

const skills = [
  { id: 'lesen', Icon: BookOpen, group: ['lesen-1', 'lesen-2', 'lesen-3'] },
  { id: 'hoeren', Icon: Headphones, group: [] },
  { id: 'schreiben', Icon: PenLine, group: [] },
  { id: 'sprechen', Icon: Mic, group: [] },
  { id: 'sprachbausteine', Icon: Languages, group: ['sprachbausteine-1', 'sprachbausteine-2'] },
] as const

const words = {
  fr: { back: 'TELC B1', eyebrow: 'LES CINQ COMPÉTENCES', title: 'Choisissez une compétence', intro: 'Chaque compétence ouvre son propre catalogue et ses parties.', ready: 'exercices', pending: 'Catalogue en préparation', open: 'Ouvrir la liste' },
  de: { back: 'TELC B1', eyebrow: 'DIE FÜNF FERTIGKEITEN', title: 'Wähle eine Fertigkeit', intro: 'Jede Fertigkeit hat einen eigenen Übungskatalog und eigene Teile.', ready: 'Übungen', pending: 'Katalog in Vorbereitung', open: 'Übungsliste öffnen' },
  en: { back: 'TELC B1', eyebrow: 'THE FIVE SKILLS', title: 'Choose a skill', intro: 'Each skill opens its own catalogue and exercise parts.', ready: 'exercises', pending: 'Catalogue in preparation', open: 'Open list' },
  ar: { back: 'TELC B1', eyebrow: 'المهارات الخمس', title: 'اختر مهارة', intro: 'لكل مهارة فهرس وأجزاء تمارين خاصة بها.', ready: 'تمارين', pending: 'الفهرس قيد الإعداد', open: 'افتح القائمة' },
} as const
const labels = {
  lesen: { fr: 'Lesen', de: 'Lesen', en: 'Reading', ar: 'القراءة' },
  hoeren: { fr: 'Hören', de: 'Hören', en: 'Listening', ar: 'الاستماع' },
  schreiben: { fr: 'Schreiben', de: 'Schreiben', en: 'Writing', ar: 'الكتابة' },
  sprechen: { fr: 'Sprechen', de: 'Sprechen', en: 'Speaking', ar: 'التحدث' },
  sprachbausteine: { fr: 'Sprachbausteine', de: 'Sprachbausteine', en: 'Language elements', ar: 'عناصر اللغة' },
} as const

export default function TelcB1CompetencesPage() {
  const { language } = useLanguage()
  const lang = (String(language) in words ? String(language) : 'fr') as keyof typeof words
  const { rows, loading } = useExamCatalog()
  return <main className="telc-skills" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <header><Link href="/espace-etudiant/examens/telc/b1"><ArrowLeft size={17}/>{words[lang].back}</Link><span>TELC · B1</span></header>
    <div className="telc-skills-inner"><section className="telc-skills-intro"><small>{words[lang].eyebrow}</small><h1>{words[lang].title}</h1><p>{words[lang].intro}</p></section>
      <div className="telc-skills-list">{skills.map(({ id, Icon, group }, index) => {
        const href = `/espace-etudiant/examens/telc/b1/${id}`
        const count = rows.filter(row => (group as readonly string[]).includes(row.group)).length
        const available = count > 0
        return <Link href={href} key={id} className="telc-skill-row">
          <span className="telc-skill-icon"><Icon size={22}/></span><span className="telc-skill-main"><small>0{index + 1}</small><strong>{labels[id][lang]}</strong><span>{available ? `${count} ${words[lang].ready}` : loading ? '…' : words[lang].pending}</span></span><span className="telc-skill-action">{words[lang].open}<ArrowRight size={16}/></span>
        </Link>
      })}</div>
    </div>
    <style jsx global>{`
      .telc-skills{min-height:100vh;background:#f5f4f1;color:#1d2c3e;font-family:var(--de-sans,'Plus Jakarta Sans',Arial,sans-serif)}.telc-skills>header{height:60px;padding:0 clamp(14px,5vw,60px);display:flex;align-items:center;justify-content:space-between;background:#202d3d;color:#d6bd83;font-size:11px;font-weight:750;letter-spacing:.08em}.telc-skills>header a{display:flex;align-items:center;gap:8px;color:#fff;text-decoration:none;font-size:13px;letter-spacing:0}.telc-skills-inner{width:min(100% - 32px,860px);margin:auto;padding:clamp(25px,6vh,54px) 0}.telc-skills-intro{margin-bottom:22px}.telc-skills-intro small{color:#806337;font-size:10px;font-weight:800;letter-spacing:.14em}.telc-skills-intro h1{margin:9px 0 6px;font:400 clamp(27px,4vw,38px)/1.2 Georgia,serif}.telc-skills-intro p{margin:0;color:#657180;font-size:13px;line-height:1.65}.telc-skills-list{display:grid;gap:10px}.telc-skill-row{display:flex;align-items:center;gap:15px;min-height:86px;padding:14px 18px;border:1px solid #d9dfe5;border-radius:12px;background:#fff;color:#1d2c3e;text-decoration:none;transition:border-color .15s,transform .15s,box-shadow .15s}.telc-skill-row:hover{transform:translateY(-1px);border-color:#b49760;box-shadow:0 7px 18px #172b4d10}.telc-skill-icon{width:46px;height:46px;flex:none;display:grid;place-items:center;border-radius:10px;background:#f3efe6;color:#806337}.telc-skill-main{display:grid;gap:3px;min-width:0;flex:1}.telc-skill-main small{color:#9a8153;font-size:9px;font-weight:800;letter-spacing:.1em}.telc-skill-main strong{font:500 18px Georgia,serif}.telc-skill-main>span{color:#687483;font-size:11px}.telc-skill-action{display:flex;align-items:center;gap:8px;color:#806337;font-size:11px;font-weight:750;white-space:nowrap}.telc-skills [dir=rtl] .telc-skill-action svg{transform:scaleX(-1)}@media(max-width:560px){.telc-skills-inner{width:min(100% - 22px,860px);padding-top:25px}.telc-skill-row{gap:11px;min-height:78px;padding:12px}.telc-skill-icon{width:40px;height:40px}.telc-skill-action{font-size:0;gap:0}.telc-skill-action svg{width:19px;height:19px}.telc-skill-main strong{font-size:16px}}
    `}</style>
  </main>
}
