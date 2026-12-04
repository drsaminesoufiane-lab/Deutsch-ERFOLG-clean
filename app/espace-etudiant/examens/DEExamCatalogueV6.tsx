// DE_EXAMS_CATALOG_V6
'use client'
import Link from 'next/link'
import { useLanguage } from '@/contexts/LanguageContext'
import styles from './DEExamCatalogueV6.module.css'

type Provider = 'goethe' | 'telc' | 'oesd'
type Level = 'a1' | 'a2' | 'b1' | 'b2'
const root = '/espace-etudiant/examens'
const providers = [
  { id:'goethe', name:'Goethe', title:'Goethe-Zertifikat', color:'#719629', num:'01' },
  { id:'telc', name:'telc', title:'telc Deutsch', color:'#2174aa', num:'02' },
  { id:'oesd', name:'ÖSD', title:'Österreichisches Sprachdiplom Deutsch', color:'#b83b48', num:'03' },
] as const
const levels: Level[] = ['a1','a2','b1','b2']
const legacy: Record<string,string> = {
  "telc/b1/lesen": "/espace-etudiant/examens/b1/lesen",
  "telc/b1/hoeren": "/espace-etudiant/examens/b1/hoeren",
  "telc/b1/sprachbausteine": "/espace-etudiant/examens/b1/sprachbausteine",
  "telc/b1": "/espace-etudiant/examens/b1",
  "telc/b2": "/espace-etudiant/examens/b2",
  "goethe/b1/lesen": "/espace-etudiant/examens/goethe/b1/lesen",
  "oesd/b1/lesen": "/espace-etudiant/examens/oesd/b1/lesen"
}
const words = {
 fr:{title:'Centre de préparation aux examens',intro:'Choisissez votre certification et votre niveau.',choose:'Choisir la certification',levels:'Choisir le niveau',back:'Examens',soon:'En préparation',open:'Ouvrir',existing:'Accéder à l’espace existant',independent:'Préparation indépendante • Deutsch Erfolg',skills:'Compétences',notready:'Les nouveaux sujets seront ajoutés progressivement.',labels:['Compréhension écrite','Compréhension orale','Expression écrite','Expression orale','Structures linguistiques'],levelNames:['Débutant','Élémentaire','Intermédiaire','Intermédiaire avancé']},
 de:{title:'Prüfungsvorbereitung',intro:'Wähle deine Prüfung und dein Niveau.',choose:'Prüfung wählen',levels:'Niveau wählen',back:'Prüfungen',soon:'In Vorbereitung',open:'Öffnen',existing:'Zum bisherigen Prüfungsbereich',independent:'Unabhängige Vorbereitung • Deutsch Erfolg',skills:'Fertigkeiten',notready:'Neue Übungssätze werden schrittweise ergänzt.',labels:['Leseverstehen','Hörverstehen','Schriftlicher Ausdruck','Mündlicher Ausdruck','Sprachbausteine'],levelNames:['Anfänger','Grundstufe','Mittelstufe','Obere Mittelstufe']},
 en:{title:'Exam preparation centre',intro:'Choose your certification and level.',choose:'Choose certification',levels:'Choose level',back:'Exams',soon:'In preparation',open:'Open',existing:'Open existing exam area',independent:'Independent preparation • Deutsch Erfolg',skills:'Skills',notready:'New practice sets will be added gradually.',labels:['Reading','Listening','Writing','Speaking','Language elements'],levelNames:['Beginner','Elementary','Intermediate','Upper intermediate']},
 ar:{title:'مركز التحضير للامتحانات',intro:'اختر نوع الامتحان والمستوى.',choose:'اختر الشهادة',levels:'اختر المستوى',back:'الامتحانات',soon:'قيد الإعداد',open:'فتح',existing:'فتح قسم الامتحانات الحالي',independent:'تحضير مستقل • Deutsch Erfolg',skills:'المهارات',notready:'ستتم إضافة نماذج جديدة تدريجياً.',labels:['فهم المقروء','فهم المسموع','التعبير الكتابي','التعبير الشفهي','التراكيب اللغوية'],levelNames:['مبتدئ','أساسي','متوسط','فوق المتوسط']},
} as const
const skillNames = ['Lesen','Hören','Schreiben','Sprechen','Sprachbausteine']
const skillIds = ['lesen','hoeren','schreiben','sprechen','sprachbausteine']
export default function DEExamCatalogueV6({ provider, level }: {provider?:Provider;level?:Level}) {
 const {language} = useLanguage()
 const lang = String(language) as keyof typeof words
 const t = words[lang] || words.de
 const p = providers.find(x=>x.id===provider)
 return <main className={styles.shell} dir={lang==='ar'?'rtl':'ltr'}>
  <nav className={styles.crumb} aria-label={t.back}>
   {p ? <Link href={root}>{t.back}</Link> : <span>{t.back}</span>}
   {p && <><span> / </span>{level?<Link href={`${root}/${p.id}`}>{p.name}</Link>:<span>{p.name}</span>}</>}
   {level && <><span> / </span><span>{level.toUpperCase()}</span></>}
  </nav>
  <header className={styles.hero}>
   <div className={styles.eyebrow}>DEUTSCH ERFOLG · PRÜFUNGSTRAINING</div>
   <h1>{p ? `${p.title}${level?' · '+level.toUpperCase():''}` : t.title}</h1>
   <p>{level?t.skills:p?t.levels:t.intro}</p>
   <div className={styles.ornament} aria-hidden="true">DE</div>
  </header>
  {!p && <section className={styles.providerGrid} aria-label={t.choose}>
    {providers.map(x=><Link key={x.id} href={`${root}/${x.id}`} className={styles.card} style={{borderTopColor:x.color}}>
      <div className={styles.meta}><span>PRÜFUNG {x.num}</span><span aria-hidden="true">↗</span></div>
      <div className={styles.brand} style={{color:x.color}}>{x.name}</div><p>{x.title}</p>
      <div className={styles.chips}>{levels.map(l=><span key={l}>{l.toUpperCase()}</span>)}</div>
      <div className={styles.action}>{t.choose} <span aria-hidden="true">›</span></div>
    </Link>)}
  </section>}
  {p && !level && <section className={styles.levelGrid} aria-label={t.levels}>
    {levels.map((l,i)=><Link key={l} href={`${root}/${p.id}/${l}`} className={styles.card} style={{borderTopColor:p.color}}>
      <div className={styles.meta}><span>{p.name}</span><span aria-hidden="true">↗</span></div>
      <div className={styles.brand} style={{color:p.color}}>{l.toUpperCase()}</div><p>{t.levelNames[i]}</p>
      <div className={styles.action}>{Object.keys(legacy).some(k=>k===`${p.id}/${l}`||k.startsWith(`${p.id}/${l}/`))?t.open:t.soon}<span aria-hidden="true">›</span></div>
    </Link>)}
  </section>}
  {p && level && <>
    <section className={styles.skillGrid} aria-label={t.skills}>
     {skillIds.map((id,i)=>{
      if(id==='sprachbausteine' && !(p.id==='telc' && (level==='b1'||level==='b2'))) return null
      const href=legacy[`${p.id}/${level}/${id}`]
      const inner=<><div className={styles.meta}><span>0{i+1}</span><span>{href?'↗':'—'}</span></div><h2>{skillNames[i]}</h2><p>{t.labels[i]}</p><div className={styles.action}>{href?t.open:t.soon}</div></>
      return href?<Link className={styles.card} key={id} href={href} style={{borderTopColor:p.color}}>{inner}</Link>:<div className={`${styles.card} ${styles.pending}`} key={id}>{inner}</div>
     })}
    </section>
    {legacy[`${p.id}/${level}`] && <Link className={styles.legacy} href={legacy[`${p.id}/${level}`]}>{t.existing} ›</Link>}
    <p className={styles.note}>{t.notready}</p>
  </>}
  <footer className={styles.footer}>{t.independent}</footer>
 </main>
}
