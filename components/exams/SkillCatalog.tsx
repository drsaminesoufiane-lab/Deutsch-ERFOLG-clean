'use client'
import {ExamHero,HeroStat} from '@/components/exam-center/ExamHero'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {useSearchParams} from 'next/navigation'
import {ArrowUpRight,BookOpen,Headphones,Mic,PenLine,Languages} from 'lucide-react'
import {base,providers,useWords,type Model,type Provider,type Level,type Skill} from './data'
import Modes from './Modes'
import {availableCatalog} from './available-catalog'
import s from './exams.module.css'
const config:Record<Skill,{label:string;Icon:typeof BookOpen}>={lesen:{label:'Lesen',Icon:BookOpen},hoeren:{label:'Hören',Icon:Headphones},schreiben:{label:'Schreiben',Icon:PenLine},sprechen:{label:'Sprechen',Icon:Mic},sprachbausteine:{label:'Sprachbausteine',Icon:Languages}}
export default function SkillCatalog({provider,level,skill}:{provider:Provider;level:Level;skill:Skill}){
 const t=useWords(),search=useSearchParams(),selected=search.get('model'),[rows,setRows]=useState<Model[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(false),[retry,setRetry]=useState(0),meta=config[skill]
 useEffect(()=>{
  let live=true,inFlight=false
  const refresh=()=>{if(document.visibilityState!=='visible'||inFlight)return;inFlight=true
   availableCatalog(provider,level,skill).then(data=>{if(live){setRows(data);setError(false)}})
    .catch(()=>{if(live)setError(true)}).finally(()=>{inFlight=false;if(live)setLoading(false)})}
  refresh()
  const timer=skill==='hoeren'&&process.env.NEXT_PUBLIC_DE_HEARING_AUTO==='1'?window.setInterval(refresh,300000):undefined
  document.addEventListener('visibilitychange',refresh);window.addEventListener('focus',refresh)
  return()=>{live=false;if(timer!==undefined)window.clearInterval(timer);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('focus',refresh)}
 },[provider,level,skill,retry])
 if(selected)return <Modes provider={provider} level={level} model={selected} skill={skill}/>
 const Icon=meta.Icon
 return <main className={s.shell}><nav className={s.breadcrumb}><Link href={base+'/'+provider+'/'+level}>‹ {t('Catalogue des examens','Prüfungskatalog','Exam catalogue','قائمة الاختبارات')}</Link><span>/</span><span>{meta.label}</span></nav><ExamHero eyebrow={providers[provider].toUpperCase()+' · '+level.toUpperCase()} title={meta.label} description={t('Choisissez un exercice publié dans cette compétence.','Wähle eine veröffentlichte Übung für diese Fertigkeit.','Choose a published exercise in this skill.','اختر تدريبًا منشورًا في هذه المهارة.')} aside={<HeroStat value={loading?'…':rows.length} label={t('exercices','Übungen','exercises','تمارين')}/>}/>{error&&<div role="alert" className={s.inlineNotice}>{t('Le catalogue est indisponible.','Der Katalog ist nicht verfügbar.','Catalog unavailable.','القائمة غير متاحة.')} <button type="button" onClick={()=>setRetry(n=>n+1)}>{t('Réessayer','Erneut versuchen','Retry','أعد المحاولة')}</button></div>}<div className={s.sectionHeading}><div><small className={s.eyebrow}>{meta.label.toUpperCase()} · {providers[provider].toUpperCase()}</small><h2>{t('Exercices disponibles','Verfügbare Übungen','Available exercises','التدريبات المتاحة')}</h2></div></div><section className={s.modelGrid}>{rows.map((row,i)=><Link className={s.modelCard} href={`?model=${encodeURIComponent(row.id)}`} key={row.id}><div className={s.modelTop}><span className={s.modelNumber}>{String(i+1).padStart(2,'0')}</span><span className={row.locked?s.statusSoon:s.statusReady}>{row.locked?'PRO / Campus':'Disponible'}</span></div><span className={s.modelMetaTop}>{providers[provider]} <i/> {level.toUpperCase()} · {meta.label}</span><h3>{row.title}</h3><div className={s.modelFacts}><span><Icon size={15}/>{row.parts} Teil</span><span>{row.minutes} min</span></div><div className={s.modelActions}><span>{row.progress?`${row.progress} réponses enregistrées`:t('Prêt à commencer','Bereit zum Start','Ready to start','جاهز للبدء')}</span><ArrowUpRight size={17}/></div></Link>)}{!loading&&!rows.length&&!error&&<div className={s.empty}><Icon size={23}/><strong>{t('Aucun exercice publié pour cette compétence.','Für diese Fertigkeit ist noch keine Übung veröffentlicht.','No published exercise for this skill yet.','لا يوجد تمرين منشور لهذه المهارة بعد.')}</strong><span>{t('Revenez lorsque le catalogue aura été alimenté.','Schau wieder vorbei, wenn der Katalog ergänzt wurde.','Check back when the catalog has been updated.','تحقق مجددًا بعد تحديث القائمة.')}</span></div>}</section></main>
}
