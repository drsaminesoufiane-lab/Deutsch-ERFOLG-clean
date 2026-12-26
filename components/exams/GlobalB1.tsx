'use client'
import {useEffect,useRef,useState} from 'react'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {ArrowRight,BookOpen,Check,Clock3,Headphones,Mic,PenLine,ShieldCheck} from 'lucide-react'
import {supabase} from '@/lib/supabase'
import {globalB1Skills,globalB1Minutes,globalB1PrepMinutes,globalB1Plans,globalB1Percent,globalB1Summary,globalB1Path,newGlobalB1Session,type GlobalB1Provider,type GlobalB1Catalogs,type GlobalB1Plan,type GlobalB1Session,type GlobalB1Skill} from '@/lib/exams/global-b1'
import {listGlobalB1,saveGlobalB1,updateGlobalB1Attempt} from '@/lib/exams/global-b1-storage'
import {availableCatalog} from './available-catalog'
import {base,exam,skillCatalog,sessionPath,openTasks,useWords,type Attempt} from './data'
import {preloadHearing} from './hearing-ui'
import s from './exams.module.css'
import g from './global-b1.module.css'

const icons={lesen:BookOpen,hoeren:Headphones,schreiben:PenLine,sprechen:Mic}
const names={lesen:'Lesen',hoeren:'Hören',schreiben:'Schreiben',sprechen:'Sprechen'}
type Progress=Partial<Record<GlobalB1Skill,{attempt:Attempt;score:number|null}>>
export default function GlobalB1({provider,sessionId}:{provider:GlobalB1Provider;sessionId?:string}){
 const t=useWords(),router=useRouter()
 const [user,setUser]=useState(''),[plans,setPlans]=useState<GlobalB1Plan[]>([]),[sessions,setSessions]=useState<GlobalB1Session[]>([]),[progress,setProgress]=useState<Progress>({})
 const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[retry,setRetry]=useState(0),[now,setNow]=useState(Date.now())
 const gate=useRef(false)
 const current=sessions.find(s=>s.id===sessionId)
 useEffect(()=>{let live=true;setLoading(true);setError('');setProgress({});(async()=>{
  const {data,error}=await supabase.auth.getUser();if(error||!data.user)throw Error('auth')
  const catalogs=process.env.NEXT_PUBLIC_DE_HEARING_AUTO==='1'
   ? await availableCatalog(provider,'b1').then(rows=>Object.fromEntries(globalB1Skills.map(skill=>[skill,rows.filter(r=>(r.skill||'lesen')===skill)])) as GlobalB1Catalogs)
   : Object.fromEntries(await Promise.all(globalB1Skills.map(async skill=>[skill,await skillCatalog({provider,level:'b1',skill})]))) as GlobalB1Catalogs
  const stored=listGlobalB1(data.user.id,provider)
  let session=stored.find(s=>s.id===sessionId);const p:Progress={}
  const completedAt={...session?.completedAt}
  if(session){for(const skill of globalB1Skills){const id=session.attempts[skill];if(!id)continue
   const attempt=await exam<Attempt>('read',{attempt:id})
   if(attempt.revision!==session.revisions[skill]||attempt.provider!==provider||attempt.level!=='b1'||attempt.mode!=='exam')throw Error('mismatch')
   const tasks=attempt.finished&&(skill==='schreiben'||skill==='sprechen')?await openTasks(id):undefined
   p[skill]={attempt,score:globalB1Percent(skill,attempt,tasks)}
   if(attempt.finished&&!completedAt[skill]){
    let local=0;try{local=Number(sessionStorage.getItem('de-exam-global-finished:'+id)||0)}catch{}
    const stamp=Date.parse(attempt.finished)
    completedAt[skill]=local>0&&local<=Date.now()?local:Number.isFinite(stamp)?Math.min(Date.now(),stamp):Date.now()
   }
  }}
  if(session&&globalB1Skills.some(k=>completedAt[k]!==session?.completedAt?.[k])){
   session={...session,completedAt};saveGlobalB1(data.user.id,session)
  }
  if(live){setUser(data.user.id);setPlans(globalB1Plans(catalogs));setSessions(session?stored.map(s=>s.id===session!.id?session!:s):stored);setProgress(p);if(sessionId&&!session)setError('missing')}
 })().catch(()=>{if(live)setError('load')}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[provider,sessionId,retry])
 useEffect(()=>{const timer=window.setInterval(()=>setNow(Date.now()),1000);return()=>window.clearInterval(timer)},[])
 useEffect(()=>{const refresh=()=>{if(document.visibilityState==='visible')setRetry(n=>n+1)};window.addEventListener('pageshow',refresh);return()=>window.removeEventListener('pageshow',refresh)},[])
 async function create(plan:GlobalB1Plan){
  if(!user||gate.current||globalB1Skills.some(skill=>plan.revisions[skill].locked))return
  gate.current=true;setBusy(true);setError('')
  try{
   const candidates=sessions.filter(x=>x.number===plan.number&&globalB1Skills.every(k=>x.revisions[k]===plan.revisions[k].id))
   for(const existing of candidates){
    const attempts=await Promise.all(globalB1Skills.map(k=>existing.attempts[k]?exam<Attempt>('read',{attempt:existing.attempts[k]}):Promise.resolve(null)))
    if(attempts.some(a=>!a||!a.finished)){router.push(globalB1Path(base,provider,existing.id));return}
   }
   const session=newGlobalB1Session(provider,plan,crypto.randomUUID(),new Date().toISOString())
   if(!saveGlobalB1(user,session)){setError('storage');return}
   router.push(globalB1Path(base,provider,session.id))
  }catch{setError('load')}finally{gate.current=false;setBusy(false)}
 }
 const first=globalB1Skills.find(k=>!progress[k]?.attempt.finished)
 // The mandatory written-module breaks precede Hören and Schreiben.
 const previous=first==='hoeren'?'lesen':first==='schreiben'?'hoeren':undefined
 const finishedAt=previous?current?.completedAt?.[previous]:undefined
 const waitSeconds=finishedAt?Math.max(0,Math.ceil((finishedAt+15*60000-now)/1000)):0
 const summary=globalB1Summary(Object.fromEntries(globalB1Skills.map(k=>[k,progress[k]?.score])))
 async function launch(skill:GlobalB1Skill){
  if(!current||!user||gate.current||skill!==first||waitSeconds)return
  gate.current=true;setBusy(true);setError('')
  try{
   let id=current.attempts[skill]
   if(!id){
    const plan=plans.find(p=>p.number===current.number&&globalB1Skills.every(k=>p.revisions[k].id===current.revisions[k]))
    if(!plan||globalB1Skills.some(k=>plan.revisions[k].locked))throw Error('unavailable')
    const row=plan.revisions[skill]
    if(skill==='hoeren')await preloadHearing({revision:row.id,provider,level:'b1',parts:row.parts,examMode:true})
    const attempt=await exam<Attempt>('start',{revision:row.id,provider,mode:'exam'})
    id=attempt.id
    if(!updateGlobalB1Attempt(user,provider,current.id,skill,id))throw Error('storage')
   }else if(skill==='hoeren'){
    const plan=plans.find(p=>p.number===current.number&&p.revisions.hoeren.id===current.revisions.hoeren)
    if(!plan)throw Error('unavailable')
    await preloadHearing({revision:current.revisions.hoeren,provider,level:'b1',parts:plan.revisions.hoeren.parts,examMode:true})
   }
   try{sessionStorage.setItem('de-exam-global-return:'+id,current.id)}catch{throw Error('storage')}
   router.push(sessionPath(id,'exam',skill))
  }catch{setError('launch')}finally{gate.current=false;setBusy(false)}
 }
 const errText=error==='missing'?t('Session absente sur cet appareil.','Sitzung auf diesem Gerät nicht gefunden.','Session not found on this device.','الجلسة غير موجودة على هذا الجهاز.'):error==='storage'?t('Le stockage local est indisponible.','Lokaler Speicher nicht verfügbar.','Local storage is unavailable.','التخزين المحلي غير متاح.'):t('Chargement impossible. Vérifiez votre connexion et la disponibilité des audios.','Laden fehlgeschlagen. Prüfe Verbindung und Audios.','Unable to load. Check your connection and audio availability.','تعذر التحميل. تحقق من الاتصال والصوت.')
 return <main className={s.shell}>
  <nav className={s.breadcrumb}><Link href={`${base}/${provider}/b1`}>‹ Modelltests</Link><span>/</span><span>{t('Simulation globale','Gesamtsimulation','Full simulation','المحاكاة الكاملة')}</span></nav>
  <header className={s.hero}><div className={s.heroCopy}><small className={s.eyebrow}>{provider==='goethe'?'GOETHE':'ÖSD'} · B1</small><h1>{t('Simulation complète','Gesamtsimulation','Full simulation','المحاكاة الكاملة')}</h1><p>{t('Quatre modules, une session. Vos réponses sont enregistrées dans vos tentatives habituelles.','Vier Module in einer Sitzung. Antworten werden in deinen bisherigen Prüfungsversuchen gespeichert.','Four modules in one session. Answers are saved in your usual attempts.','أربع وحدات في جلسة واحدة. تُحفظ الإجابات في محاولاتك المعتادة.')}</p></div><div className={s.heroStats}><div><strong>4</strong><span>{t('modules','Module','modules','وحدات')}</span></div><div><strong>15</strong><span>min {t('préparation orale','Vorbereitung','oral prep','تحضير شفهي')}</span></div></div></header>
  {error&&<div className={s.inlineNotice} role="alert">{errText} <button type="button" onClick={()=>setRetry(n=>n+1)}>{t('Réessayer','Erneut versuchen','Retry','أعد المحاولة')}</button></div>}
  {loading?<p role="status">…</p>:sessionId&&current?<>
   <div className={s.sectionHeading}><div><small className={s.eyebrow}>MODELLTEST {String(current.number).padStart(2,'0')}</small><h2>{t('Progression de la session','Sitzungsfortschritt','Session progress','تقدم الجلسة')}</h2></div></div>
   <div className={g.modules}>{globalB1Skills.map((skill,i)=>{const Icon=icons[skill],entry=progress[skill],done=!!entry?.attempt.finished,enabled=skill===first&&!waitSeconds;return <article className={g.module} key={skill}><span className={s.iconTile}><Icon size={20}/></span><div><small>0{i+1} · {globalB1Minutes[skill]} min{skill==='sprechen'?' + '+globalB1PrepMinutes+' min':''}</small><h3>{names[skill]}</h3><p>{done?(entry.score===null?t('Terminé · évaluation en attente','Abgeschlossen · Bewertung ausstehend','Finished · assessment pending','مكتمل · التقييم معلق'):`${entry.score} / 100`):entry?t('En cours','In Bearbeitung','In progress','قيد التنفيذ'):t('À venir','Ausstehend','Upcoming','قادم')}</p></div>{done?<><span className={s.statusReady}><Check size={15}/></span><Link href={sessionPath(entry.attempt.id,'exam',skill)+'&global='+encodeURIComponent(current.id)} onClick={()=>{try{sessionStorage.setItem('de-exam-global-return:'+entry.attempt.id,current.id)}catch{}}}>{t('Voir','Ansehen','Review','عرض')}</Link></>:<button type="button" disabled={!enabled||busy} onClick={()=>void launch(skill)}>{entry?t('Reprendre','Fortsetzen','Resume','استئناف'):t('Commencer','Starten','Start','ابدأ')} <ArrowRight size={15}/></button>}</article>})}</div>
   {first&&waitSeconds>0&&<p className={s.inlineNotice} role="status"><Clock3 size={16}/> {t('Pause de 15 minutes avant le prochain module','15 Minuten Pause vor dem nächsten Modul','15-minute break before the next module','استراحة 15 دقيقة قبل الوحدة التالية')} · {Math.floor(waitSeconds/60)}:{String(waitSeconds%60).padStart(2,'0')}</p>}
   {!first&&<section className={`${s.panel} ${g.summary}`}><span className={s.iconTile}><ShieldCheck size={20}/></span><div><h2>{t('Bilan final','Gesamtergebnis','Final summary','النتيجة النهائية')}</h2>{summary?<><strong>{summary.average} / 100</strong><p>{summary.allPassed?t('Les quatre modules atteignent 60 %.','Alle vier Module erreichen 60 %.','All four modules reach 60%.','بلغت الوحدات الأربع 60٪.'):t('Au moins un module est sous 60 %.','Mindestens ein Modul liegt unter 60 %.','At least one module is below 60%.','وحدة واحدة على الأقل أقل من 60٪.')}</p></>:<p>{t('Les évaluations écrites et orales restent à compléter dans les modules concernés.','Schriftliche und mündliche Bewertungen in den jeweiligen Modulen abschließen.','Complete writing and speaking assessments in their modules.','أكمل تقييم الكتابة والمحادثة في وحداتهما.')}</p>}<small>{t('Estimation pédagogique · chaque module est évalué séparément. La prononciation reste non évaluée.','Pädagogische Schätzung · jedes Modul wird einzeln bewertet. Aussprache bleibt unbewertet.','Educational estimate · each module is assessed separately. Pronunciation remains unassessed.','تقدير تعليمي · تُقيّم كل وحدة على حدة. لا يُقيّم النطق.')}</small></div></section>}
  </>:!sessionId&&<><div className={s.sectionHeading}><div><small className={s.eyebrow}>B1</small><h2>{t('Choisir un Modelltest','Modelltest wählen','Choose a model test','اختر اختبارًا')}</h2></div></div><div className={g.modules}>{plans.map(plan=><article className={g.module} key={plan.number}><span className={s.iconTile}>{String(plan.number).padStart(2,'0')}</span><div><h3>Modelltest {String(plan.number).padStart(2,'0')}</h3><p>{t('4 modules','4 Module','4 modules','4 وحدات')}</p></div><button disabled={busy||globalB1Skills.some(k=>plan.revisions[k].locked)} onClick={()=>void create(plan)}>{t('Ouvrir','Öffnen','Open','افتح')} <ArrowRight size={15}/></button></article>)}</div>{!plans.length&&<p role="status">{t('Aucun Modelltest complet publié disponible.','Kein vollständiger veröffentlichter Modelltest verfügbar.','No complete published model test is available.','لا يوجد اختبار كامل منشور متاح.')}</p>}{sessions.length>0&&<><h2>{t('Sessions enregistrées sur cet appareil','Gespeicherte Sitzungen auf diesem Gerät','Sessions saved on this device','الجلسات المحفوظة على هذا الجهاز')}</h2><div className={g.modules}>{sessions.map(x=><Link key={x.id} href={globalB1Path(base,provider,x.id)} className={g.module}>Modelltest {x.number} · {new Date(x.created).toLocaleDateString()} <ArrowRight size={16}/></Link>)}</div></>}</>}
 </main>
}
