'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Languages, Shuffle } from 'lucide-react'
import { useExamCatalog } from '@/app/espace-etudiant/examens/_shared/useExamCatalog'
import { examHref, groups, type Entry, type Group } from '@/lib/examsV51'
import { useLanguage } from '@/contexts/LanguageContext'

const copy = {
  fr: { back: 'TELC B1', kicker: 'ENTRAÎNEMENT MÉLANGÉ', title: 'Mode simulateur', desc: 'Mélangez les exercices disponibles. Le tirage propose un exercice accessible dans chacun des cinq types de partie.', shuffle: 'Mélanger les exercices', reshuffle: 'Mélanger à nouveau', count: 'compositions possibles', loading: 'Chargement des exercices…', empty: 'Aucun exercice disponible pour composer le simulateur.', chosen: 'EXERCICE CHOISI', open: 'Ouvrir', note: 'Cette simulation rassemble les exercices disponibles ; ce n’est pas un Modelltest officiel.' },
  de: { back: 'TELC B1', kicker: 'GEMISCHTES TRAINING', title: 'Simulationsmodus', desc: 'Mische verfügbare Übungen. Die Auswahl enthält eine freigeschaltete Übung aus jedem der fünf Aufgabentypen.', shuffle: 'Übungen mischen', reshuffle: 'Neu mischen', count: 'mögliche Kombinationen', loading: 'Übungen werden geladen…', empty: 'Keine Übungen für die Simulation verfügbar.', chosen: 'AUSGEWÄHLTE ÜBUNG', open: 'Öffnen', note: 'Diese Simulation kombiniert verfügbare Übungen und ist kein offizieller Modelltest.' },
  en: { back: 'TELC B1', kicker: 'MIXED PRACTICE', title: 'Simulator mode', desc: 'Mix available exercises. The draw selects one accessible exercise from each of the five part types.', shuffle: 'Shuffle exercises', reshuffle: 'Shuffle again', count: 'possible combinations', loading: 'Loading exercises…', empty: 'No exercises are currently available for the simulator.', chosen: 'SELECTED EXERCISE', open: 'Open', note: 'This simulator combines available practice exercises; it is not an official model test.' },
  ar: { back: 'TELC B1', kicker: 'تدريب متنوع', title: 'وضع المحاكاة', desc: 'اخلط التمارين المتاحة. يختار السحب تمرينًا متاحًا من كل نوع من أنواع الأجزاء الخمسة.', shuffle: 'اخلط التمارين', reshuffle: 'اخلط من جديد', count: 'تركيبات ممكنة', loading: 'جارٍ تحميل التمارين…', empty: 'لا تتوفر تمارين حاليًا للمحاكاة.', chosen: 'تم اختيار التمرين', open: 'افتح', note: 'تجمع هذه المحاكاة التمارين المتاحة ولا تمثل اختبارًا نموذجيًا رسميًا.' },
} as const
const groupNames: Record<Group,Record<'fr'|'de'|'en'|'ar',string>> = {
  'lesen-1': { fr:'Lesen · Teil 1',de:'Lesen · Teil 1',en:'Reading · Part 1',ar:'القراءة · الجزء 1' },
  'lesen-2': { fr:'Lesen · Teil 2',de:'Lesen · Teil 2',en:'Reading · Part 2',ar:'القراءة · الجزء 2' },
  'lesen-3': { fr:'Lesen · Teil 3',de:'Lesen · Teil 3',en:'Reading · Part 3',ar:'القراءة · الجزء 3' },
  'sprachbausteine-1': { fr:'Sprachbausteine · Teil 1',de:'Sprachbausteine · Teil 1',en:'Language elements · Part 1',ar:'عناصر اللغة · الجزء 1' },
  'sprachbausteine-2': { fr:'Sprachbausteine · Teil 2',de:'Sprachbausteine · Teil 2',en:'Language elements · Part 2',ar:'عناصر اللغة · الجزء 2' },
}
export default function TelcB1SimulatorPage() {
  const { language } = useLanguage()
  const lang = (String(language) in copy ? String(language) : 'fr') as keyof typeof copy
  const t = copy[lang]
  const { rows, loading, error, retry } = useExamCatalog()
  const [selection, setSelection] = useState<Entry[] | null>(null)
  const pools = groups.map(group => rows.filter(row => row.group === group && row.unlocked))
  const canShuffle = pools.every(pool => pool.length > 0)
  const combinations = canShuffle ? pools.reduce((total,pool) => total * pool.length,1) : 0
  function shuffle() { if (canShuffle) setSelection(pools.map(pool => pool[Math.floor(Math.random() * pool.length)])) }
  return <main className="telc-simulator" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <header><Link href="/espace-etudiant/examens/telc/b1"><ArrowLeft size={17}/>{t.back}</Link><span>TELC · B1</span></header>
    <div className="telc-sim-inner"><section className="telc-sim-hero"><small>{t.kicker}</small><h1>{t.title}</h1><p>{t.desc}</p><button type="button" onClick={shuffle} disabled={!canShuffle}><Shuffle size={17}/>{selection ? t.reshuffle : t.shuffle}</button><span className="telc-sim-combos">{loading ? t.loading : `${combinations} ${t.count}`}</span></section>
      {error ? <div className="telc-sim-empty" role="alert">{t.empty} <button onClick={retry}>↻</button></div> : !loading && !canShuffle ? <div className="telc-sim-empty" role="status">{t.empty}</div> : null}
      {selection && <section className="telc-sim-grid" aria-live="polite">{selection.map((row,index) => {const Icon = row.group.startsWith('lesen-') ? BookOpen : Languages;return <Link key={row.group} href={row.unlocked ? examHref(row.group,row.number) : '/espace-etudiant/pro'} className="telc-sim-card"><div className="telc-sim-num">0{index + 1}</div><span className="telc-sim-tag">{t.chosen}</span><small>{groupNames[row.group][lang]}</small><h2>{row.title}</h2><strong><Icon size={16}/>{t.open}<ArrowRight size={16}/></strong></Link>})}</section>}
      <p className="telc-sim-note">{t.note}</p>
    </div>
    <style jsx global>{`
      .telc-simulator{min-height:100vh;background:#f5f4f1;color:#1d2c3e;font-family:var(--de-sans,'Plus Jakarta Sans',Arial,sans-serif)}.telc-simulator>header{height:60px;padding:0 clamp(14px,5vw,60px);display:flex;align-items:center;justify-content:space-between;background:#202d3d;color:#d6bd83;font-size:11px;font-weight:750;letter-spacing:.08em}.telc-simulator>header a{display:flex;align-items:center;gap:8px;color:#fff;text-decoration:none;font-size:13px;letter-spacing:0}.telc-sim-inner{width:min(100% - 32px,1060px);margin:auto;padding:clamp(24px,6vh,54px) 0}.telc-sim-hero{position:relative;padding:clamp(22px,4vw,38px);border-radius:15px;background:#202d3d;color:white}.telc-sim-hero>small{color:#d6bd83;font-size:10px;font-weight:800;letter-spacing:.15em}.telc-sim-hero h1{margin:10px 0 6px;font:400 clamp(27px,4vw,38px) Georgia,serif}.telc-sim-hero p{max-width:720px;margin:0;color:#dce2e8;font-size:13px;line-height:1.7}.telc-sim-hero button{display:inline-flex;align-items:center;gap:9px;margin-top:20px;padding:12px 16px;border:0;border-radius:9px;background:#d6bd83;color:#202d3d;font-weight:800;cursor:pointer}.telc-sim-hero button:disabled{opacity:.55;cursor:not-allowed}.telc-sim-combos{display:block;margin-top:10px;color:#c4cdd6;font-size:11px}.telc-sim-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:12px;margin-top:18px}.telc-sim-card{position:relative;display:flex;flex-direction:column;min-height:170px;padding:17px;border:1px solid #d9dfe5;border-radius:12px;background:#fff;color:#1d2c3e;text-decoration:none}.telc-sim-card:hover{border-color:#b49760}.telc-sim-num{position:absolute;top:14px;right:16px;color:#b49760;font-size:18px;font-weight:800}.telc-sim-tag{color:#8b7650;font-size:8px;font-weight:800;letter-spacing:.1em}.telc-sim-card small{margin-top:15px;color:#687483;font-size:10px}.telc-sim-card h2{margin:7px 0 14px;font:500 17px Georgia,serif}.telc-sim-card strong{display:flex;align-items:center;gap:7px;margin-top:auto;padding-top:11px;border-top:1px solid #e6e9ed;color:#806337;font-size:11px}.telc-sim-card strong svg:last-child{margin-inline-start:auto}.telc-sim-empty{margin-top:16px;padding:16px;border:1px solid #e2d7bf;border-radius:10px;background:#fffaf0;color:#735c31;font-size:13px}.telc-sim-empty button{margin-inline-start:8px}.telc-sim-note{color:#707b88;font-size:11px;line-height:1.6;margin-top:18px}@media(max-width:580px){.telc-sim-inner{width:min(100% - 22px,1060px);padding-top:20px}.telc-sim-hero{padding:20px}.telc-sim-card{min-height:150px}}
      [dir=rtl] .telc-sim-num{right:auto;left:16px}
    `}</style>
  </main>
}
