'use client'
import Link from 'next/link'
import {BookOpen,Headphones,PenLine,Mic,ArrowUpRight,GraduationCap} from 'lucide-react'
import {useEffect,useState} from 'react'
import {availableCatalog} from './available-catalog'
import {base,providers,useWords,type Model,type Provider,type Level,type Skill} from './data'
import styles from './exams.module.css'
import {skillsForCertification} from '@/lib/exams/certification'
import {matchingModelRevision} from '@/lib/exams/model-navigation'

export default function ModelSkills({provider,level,id}:{provider:Provider;level:Level;id:string}){
 const t=useWords()
 const [model,setModel]=useState<Model|null>(),[failed,setFailed]=useState(false),[revisions,setRevisions]=useState<Partial<Record<Skill,Model>>>()
 const parent=base+'/'+provider+'/'+level
 useEffect(()=>{
   let mounted=true
   async function load(){
    const rows=await availableCatalog(provider,level)
    const selected=rows.find(row=>row.id===id)??null
    if(!mounted)return
    if(!selected){setModel(null);return}
    const catalogs=process.env.NEXT_PUBLIC_DE_HEARING_AUTO==='1'
      ?skillsForCertification(provider).map(skill=>({skill,rows:rows.filter(row=>(row.skill||'lesen')===skill)}))
      :await Promise.all(skillsForCertification(provider).map(async skill=>{
      try{return {skill,rows:await availableCatalog(provider,level,skill)}}
      catch{return {skill,rows:[] as Model[]}}
    }))
    if(mounted){setRevisions(Object.fromEntries(catalogs.flatMap(({skill,rows})=>{
     const match=matchingModelRevision(selected,rows)
     return match?[[skill,match]]:[]
    })));setModel(selected)}
   }
   void load().catch(()=>{if(mounted)setFailed(true)})
   return ()=>{mounted=false}
 },[provider,level,id])
 const skills=[['Lesen',BookOpen,'lesen'],['Hören',Headphones,'hoeren'],['Schreiben',PenLine,'schreiben'],['Sprechen',Mic,'sprechen'],['Sprachbausteine',GraduationCap,'sprachbausteine']] as const
 const allowed=new Set(skillsForCertification(provider))
 const availableSkills=skills.filter(([, ,slug])=>allowed.has(slug))
 return <main className={styles.shell}><nav className={styles.breadcrumb}><Link href={parent}>‹ Modelltests</Link><span>/</span><span>{t('Compétences','Fertigkeiten','Skills','المهارات')}</span></nav>
 <header className={styles.hero}><div className={styles.heroCopy}><small className={styles.eyebrow}><GraduationCap size={15}/>{providers[provider]} · {level.toUpperCase()}</small><h1>{model?.title??'Modelltest'}</h1><p>{t('Choisissez la compétence à travailler.','Wähle die Fertigkeit, die du trainieren möchtest.','Choose the skill you want to practise.','اختر المهارة التي تريد التدرب عليها.')}</p></div>{model&&<div className={styles.heroStats}><div><strong>{model.parts}</strong><span>{t('parties','Teile','parts','أجزاء')}</span></div><div><strong>{model.minutes}</strong><span>min</span></div></div>}</header>
 {model?<><div className={styles.sectionHeading}><div><small className={styles.eyebrow}>{t('COMPÉTENCES DU MODELLTEST','FERTIGKEITEN IM MODELLTEST','MODEL TEST SKILLS','مهارات الاختبار')}</small><h2>{t('Choisir une compétence','Fertigkeit wählen','Choose a skill','اختر المهارة')}</h2></div></div><div className={styles.skillGrid}>{availableSkills.map(([label,Icon,slug])=><Link key={label} className={styles.skillCard} href={parent+'/'+slug+(revisions?.[slug]?'?model='+encodeURIComponent(revisions?.[slug]!.id):'')}><span className={styles.iconTile}><Icon/></span><span><small>{label.toUpperCase()}</small><h3>{label}</h3><p>{t('Liste des exercices publiés','Veröffentlichte Übungen','Published exercise list','قائمة التدريبات المنشورة')}</p></span><span className={styles.statusReady}>{t('Ouvrir','Öffnen','Open','افتح')}</span><ArrowUpRight className={styles.cardArrow}/></Link>)}</div></>:<p role="status">{failed||model===null?t('Sujet indisponible','Test nicht verfügbar','Test unavailable','الاختبار غير متاح'):'…'}</p>}
 </main>
}
