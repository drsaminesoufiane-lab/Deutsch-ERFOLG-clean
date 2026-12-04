'use client'
import Link from 'next/link'
import {BookOpen,Headphones,PenLine,Mic,ArrowUpRight,GraduationCap} from 'lucide-react'
import {useEffect,useState} from 'react'
import {base,exam,providers,useWords,type Model,type Provider,type Level} from './data'
import styles from './exams.module.css'

export default function ModelSkills({provider,level,id}:{provider:Provider;level:Level;id:string}){
 const t=useWords()
 const [model,setModel]=useState<Model|null>(),[failed,setFailed]=useState(false)
 const parent=base+'/'+provider+'/'+level
 useEffect(()=>{
   let mounted=true
   exam<Model[]>('catalog',{provider,level}).then(rows=>{if(mounted)setModel(rows.find(row=>row.id===id)??null)})
     .catch(()=>{if(mounted)setFailed(true)})
   return ()=>{mounted=false}
 },[provider,level,id])
 const skills=[['Lesen',BookOpen,true],['Hören',Headphones,false],['Schreiben',PenLine,false],['Sprechen',Mic,false]] as const
 return <main className={styles.shell}><nav className={styles.breadcrumb}><Link href={parent}>‹ Modelltests</Link><span>/</span><span>{t('Compétences','Fertigkeiten','Skills','المهارات')}</span></nav>
 <header className={styles.hero}><div className={styles.heroCopy}><small className={styles.eyebrow}><GraduationCap size={15}/>{providers[provider]} · {level.toUpperCase()}</small><h1>{model?.title??'Modelltest'}</h1><p>{t('Choisissez la compétence à travailler.','Wähle die Fertigkeit, die du trainieren möchtest.','Choose the skill you want to practise.','اختر المهارة التي تريد التدرب عليها.')}</p></div>{model&&<div className={styles.heroStats}><div><strong>{model.parts}</strong><span>{t('parties','Teile','parts','أجزاء')}</span></div><div><strong>{model.minutes}</strong><span>min</span></div></div>}</header>
 {model?<><div className={styles.sectionHeading}><div><small className={styles.eyebrow}>{t('COMPÉTENCES DU MODELLTEST','FERTIGKEITEN IM MODELLTEST','MODEL TEST SKILLS','مهارات الاختبار')}</small><h2>{t('Choisir une compétence','Fertigkeit wählen','Choose a skill','اختر المهارة')}</h2></div></div><div className={styles.skillGrid}>{skills.map(([label,Icon,ready])=>{const card=<><span className={styles.iconTile}><Icon/></span><span><small>{label.toUpperCase()}</small><h3>{label}</h3><p>{ready?`${model.parts} ${t('parties','Teile','parts','أجزاء')} · ${model.minutes} min`:t('Contenu en préparation','In Vorbereitung','In preparation','قيد الإعداد')}</p></span><span className={ready?styles.statusReady:styles.statusSoon}>{ready?t('Disponible','Verfügbar','Available','متاح'):t('Bientôt','Demnächst','Coming soon','قريبًا')}</span></>;return ready?<Link key={label} className={styles.skillCard} href={parent+'/lesen?model='+id}>{card}<ArrowUpRight className={styles.cardArrow}/></Link>:<article key={label} className={styles.skillCard}>{card}</article>})}</div></>:<p role="status">{failed||model===null?t('Sujet indisponible','Test nicht verfügbar','Test unavailable','الاختبار غير متاح'):'…'}</p>}
 </main>
}
