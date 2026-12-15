'use client'

import Link from 'next/link'
import { ArrowLeft, Clock3 } from 'lucide-react'

type Skill = 'lesen'|'hoeren'|'schreiben'|'sprechen'|'sprachbausteine'
const names: Record<Skill,string> = { lesen:'Lesen',hoeren:'Hören',schreiben:'Schreiben',sprechen:'Sprechen',sprachbausteine:'Sprachbausteine' }

export default function TelcSkillEmpty({skill}:{skill:Skill}) {
  return <main className="telc-skill-empty">
    <header><Link href="/espace-etudiant/examens/telc/b1/competences"><ArrowLeft size={17}/>Compétences</Link><span>TELC · B1</span></header>
    <section><span className="telc-empty-icon"><Clock3 size={24}/></span><small>CATALOGUE TELC B1</small><h1>{names[skill]}</h1><p>La liste d’exercices pour cette compétence n’est pas encore disponible.</p><Link href="/espace-etudiant/examens/telc/b1/competences">Retour aux cinq compétences</Link></section>
    <style jsx global>{`
      .telc-skill-empty{min-height:100vh;background:#f5f4f1;color:#1d2c3e;font-family:var(--de-sans,'Plus Jakarta Sans',Arial,sans-serif)}.telc-skill-empty>header{height:60px;padding:0 clamp(14px,5vw,60px);display:flex;align-items:center;justify-content:space-between;background:#202d3d;color:#d6bd83;font-size:11px;font-weight:750;letter-spacing:.08em}.telc-skill-empty>header a{display:flex;align-items:center;gap:8px;color:white;text-decoration:none;font-size:13px;letter-spacing:0}.telc-skill-empty>section{width:min(100% - 30px,580px);margin:clamp(50px,14vh,130px) auto 0;padding:clamp(24px,5vw,42px);border:1px solid #d9dfe5;border-radius:14px;background:white}.telc-empty-icon{display:grid;place-items:center;width:48px;height:48px;border-radius:11px;background:#f3efe6;color:#806337}.telc-skill-empty section>small{display:block;margin-top:21px;color:#806337;font-size:10px;font-weight:800;letter-spacing:.13em}.telc-skill-empty h1{margin:9px 0;font:400 32px Georgia,serif}.telc-skill-empty p{color:#657180;font-size:13px;line-height:1.7}.telc-skill-empty section>a{display:inline-flex;margin-top:12px;color:#806337;font-size:12px;font-weight:750;text-decoration:none}
    `}</style>
  </main>
}
