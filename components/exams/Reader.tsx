'use client'
import {useCallback,useEffect,useRef,useState,type CSSProperties} from 'react'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {useLanguage} from '@/contexts/LanguageContext'
import {triggerAdlerReaction} from '@/lib/adler/reactions'
import {canShowExamReaction} from '@/lib/adler/exam-modes'
import {base,exam,sessionPath,useWords,resolveAttemptSkill,skillCatalog,openTasks,saveOpenAnswer,type Attempt,type Question} from './data'
import FadwaReview from './FadwaReview'
import HearingPlayer from './HearingPlayer'
import {hearingControl,hearingTranscript,type Skill} from './data'
import {topics,type Level as SpeakingLevel} from '@/lib/speaking/topics'
import {aggregateB1,isModularB1} from '@/lib/exams/productive-b1'
import {compareModelltests} from './display'
import {globalB1Path} from '@/lib/exams/global-b1'
import {modelltestNumber} from '@/lib/exams/model-navigation'
import {isOptionTaken} from '@/lib/exams/matching-options'
import {BookOpen,Headphones,Check,ChevronLeft,ChevronRight,Languages,Maximize2,Minimize2,Timer, X} from 'lucide-react'
import s from './exams.module.css'
import Anzeigen,{isAnzeigenPart} from '@/components/exam-center/Anzeigen'

export default function Reader({id,routeMode,routeSkill}:{id:string;routeMode:string;routeSkill?:string}){
 const t=useWords(),{language}=useLanguage(),router=useRouter(),shell=useRef<HTMLElement>(null)
 const [a,set]=useState<Attempt>(),[pi,part]=useState(0),[qi,question]=useState(0),[busy,wait]=useState(false),[error,fail]=useState(''),[left,time]=useState(0),[review,filter]=useState('all'),[showReview,inspect]=useState(false),[retry,reload]=useState(0)
 const [textVisible,toggleText]=useState(true),[textTranslation,toggleTextTranslation]=useState(false),[questionTranslation,toggleQuestionTranslation]=useState(false),[instructionTranslation,toggleInstructionTranslation]=useState(false),[fullscreen,setFullscreen]=useState(false),[technicalPaused,setTechnicalPaused]=useState(false),[transcript,setTranscript]=useState(''),[transcriptTranslation,setTranscriptTranslation]=useState(''),[transcriptBusy,setTranscriptBusy]=useState(false),[transcriptVisible,setTranscriptVisible]=useState(false)
 const [draft,setDraft]=useState<Record<string,string>>({}),[writingBusy,setWritingBusy]=useState(false)
 const gate=useRef(false),writeQueue=useRef<Promise<boolean>>(Promise.resolve(true))
 const queuedWrites=useRef(new Map<string,{value:string;promise:Promise<boolean>}>())
 const writeTimer=useRef<ReturnType<typeof setTimeout>|null>(null),navigationLock=useRef(false)
 useEffect(()=>()=>{if(writeTimer.current)clearTimeout(writeTimer.current)},[])
 async function hydrateOpenTasks(data:Attempt){if(routeSkill!=='schreiben'&&routeSkill!=='sprechen')return data;const tasks=await openTasks(data.id);return {...data,parts:data.parts.map((part,partIndex)=>({...part,questions:part.questions.map(q=>{const meta=tasks.find(task=>task.part===partIndex&&task.id===q.id);return meta?{...q,response_type:meta.response_type,max_words:meta.max_words,response_seconds:meta.response_seconds,rubric:meta.rubric,evaluation:meta.evaluation}:q})})),answers:{...data.answers,...Object.fromEntries(tasks.filter(task=>typeof task.answer==='string').map(task=>[task.id,task.answer!]))}}}
 useEffect(()=>{let live=true;(async()=>{
  if(routeSkill==='hoeren'&&routeMode==='simulation'){
   try{await hearingControl(id,'pause');if(live)setTechnicalPaused(true)}catch{}
  }
  try{
   let data=await exam<Attempt>('read',{attempt:id})
   if(!live)return
   if(!routeSkill){
    const resolved=await resolveAttemptSkill(data)
    if(!live)return
    if(!resolved)throw Error('skill_unavailable')
    router.replace(sessionPath(id,data.mode,resolved));return
   }
   if(!sessionPath(id,data.mode).includes('/'+routeMode+'/')){router.replace(sessionPath(id,data.mode,routeSkill as Skill));return}
   let saved:string|null=null
   try{saved=localStorage.getItem('de-exams-position:'+id)}catch{}
   const indices=saved?.split('.').map(Number)
   if(indices && data.parts[indices[0]]?.questions[indices[1]]){part(indices[0]);question(indices[1])}
   data=await hydrateOpenTasks(data)
   if(!live)return
   set(data);fail('')
  }catch{if(live)fail('load')}
 })();return()=>{live=false}},[id,routeMode,routeSkill,router,retry])
 useEffect(()=>{if(!a?.deadline||a.finished||technicalPaused)return;let live=true
 const until=performance.now()+Date.parse(a.deadline)-Date.parse(a.now)
 async function tick(){const n=Math.max(0,Math.ceil((until-performance.now())/1000));time(n);if(n===0&&!gate.current){gate.current=true;try{const data=await hydrateOpenTasks(await exam<Attempt>('read',{attempt:id}));if(live)set(data)}catch{if(live)fail('load')}finally{gate.current=false}}}
 void tick();const timer=setInterval(tick,1000);return()=>{live=false;clearInterval(timer)}},[a,id,technicalPaused])
 const activeSkill=(routeSkill as Skill|undefined)||a?.skill||'lesen'
 const [globalId,setGlobalId]=useState('')
 useEffect(()=>{try{const value=sessionStorage.getItem('de-exam-global-return:'+id)||'';if(/^[0-9a-f-]{36}$/i.test(value))setGlobalId(value)}catch{}},[id])
 const [nextRevision,setNextRevision]=useState<string>()
 const completed=!!a?.finished,revision=a?.revision,provider=a?.provider,level=a?.level
 useEffect(()=>{
  let live=true
  setNextRevision(undefined)
  if(completed&&revision&&provider&&level){
   void skillCatalog({provider,level,skill:activeSkill}).then(rows=>{
    const ordered=[...rows].sort(compareModelltests),index=ordered.findIndex(row=>row.id===revision)
    if(live&&index>=0)setNextRevision(ordered[index+1]?.id)
   }).catch(()=>{})
  }
  return()=>{live=false}
 },[completed,revision,provider,level,activeSkill])
 const pauseTechnical=useCallback(async()=>{if(routeMode!=='simulation'||technicalPaused)return;setTechnicalPaused(true);try{await hearingControl(id,'pause')}catch{fail('load')}},[routeMode,technicalPaused,id])
 const resumeTechnical=useCallback(async()=>{if(!technicalPaused)return;try{const result=await hearingControl(id,'resume');set(a0=>a0?{...a0,deadline:result.deadline||a0.deadline,now:new Date().toISOString()}:a0);setTechnicalPaused(false)}catch{fail('load')}},[technicalPaused,id])
 async function showTranscript(){if(!a||routeMode==='simulation'&&!a.finished)return;setTranscriptBusy(true);try{const result=await hearingTranscript(id,pi,language);setTranscript(result?.text||'');setTranscriptTranslation(result?.translation||'');setTranscriptVisible(true)}catch{setTranscript('Transkription derzeit nicht verfügbar.')}finally{setTranscriptBusy(false)}}
 useEffect(()=>{const update=()=>setFullscreen(!!document.fullscreenElement);document.addEventListener('fullscreenchange',update);return()=>document.removeEventListener('fullscreenchange',update)},[])
 const adlerStreak=useRef(0),adlerMisses=useRef(0)
 async function submit(action:string,args:Record<string,unknown>={}){if(gate.current)return;gate.current=true;wait(true);fail('');try{const result=await hydrateOpenTasks(await exam<Attempt>(action,{attempt:id,...args}));set(result);if(result.finished&&!a?.finished){try{if(sessionStorage.getItem('de-exam-global-return:'+id))sessionStorage.setItem('de-exam-global-finished:'+id,String(Date.now()))}catch{}}if(action==='answer'&&canShowExamReaction(null,a?.mode,routeMode)&&q.answer!==undefined){const ok=args.choice===q.answer;if(ok){adlerMisses.current=0;adlerStreak.current++;triggerAdlerReaction(adlerStreak.current>=3?'streak':'correct')}else{adlerStreak.current=0;adlerMisses.current++;triggerAdlerReaction(adlerMisses.current>=3?'help':'incorrect')}}}catch(e){fail(e instanceof Error&&e.message.includes('option_used')?'used':'load')}finally{gate.current=false;wait(false)}}
 function saveWriting(questionId:string,value:string):Promise<boolean>{
  const existing=queuedWrites.current.get(questionId)
  if(existing?.value===value)return existing.promise
  const promise=writeQueue.current.then(async()=>{
   setWritingBusy(true)
   try{await saveOpenAnswer(id,questionId,value);set(a0=>a0?{...a0,answers:{...a0.answers,[questionId]:value}}:a0);fail('');return true}
   catch{if(queuedWrites.current.get(questionId)?.value===value)queuedWrites.current.delete(questionId);fail('load');return false}
   finally{setWritingBusy(false)}
  })
  queuedWrites.current.set(questionId,{value,promise});writeQueue.current=promise;return promise
 }
 function flushWriting(questionId:string,value:string|undefined):Promise<boolean>{
  if(writeTimer.current){clearTimeout(writeTimer.current);writeTimer.current=null}
  return typeof value==='string'?saveWriting(questionId,value):writeQueue.current
 }
 function changeWriting(questionId:string,value:string){
  setDraft(v=>({...v,[questionId]:value}))
  if(writeTimer.current)clearTimeout(writeTimer.current)
  writeTimer.current=setTimeout(()=>{writeTimer.current=null;void saveWriting(questionId,value)},750)
 }
 async function evaluateWriting(){if(!a||!q)return;setWritingBusy(true);try{const {data:session}=await import('@/lib/supabase').then(m=>m.supabase.auth.getSession());const token=session.session?.access_token;if(!token)throw new Error('auth');const response=await fetch('/api/exams/writing/evaluate',{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({attempt:id,question:q.id,language}),cache:'no-store'});const result=await response.json();if(!response.ok)throw new Error(result.error||'evaluation_failed');set(a0=>a0?{...a0,parts:a0.parts.map((part,index)=>index===pi?{...part,questions:part.questions.map(question=>question.id===q.id?{...question,evaluation:result}:question)}:part)}:a0)}catch(e){fail(e instanceof Error&&e.message==='evaluation_unconfigured'?'eval_unconfigured':'load')}finally{setWritingBusy(false)}}
 const message=error==='audio_missing'?t('Audio temporaire indisponible. Recommencez la tâche dans cet onglet.','Temporäres Audio fehlt. Starten Sie die Aufgabe in diesem Tab erneut.','Temporary audio unavailable. Repeat the task in this tab.','الصوت المؤقت غير متاح. أعد المهمة في هذه الصفحة.'):error==='eval_quota'?t('Quota de correction atteint. Réessayez plus tard.','Korrekturkontingent erreicht. Später erneut versuchen.','Assessment quota reached. Please try later.','بلغت حصة التصحيح. حاول لاحقًا.'):error==='used'?t('Cette annonce est déjà utilisée.','Diese Anzeige ist bereits vergeben.','This option is already used.','استُخدم هذا الخيار.'):t('Connexion indisponible. Réessayez.','Verbindung fehlgeschlagen. Erneut versuchen.','Connection unavailable. Please retry.','تعذر الاتصال. حاول مجددًا.')
 if(!a)return <main className={s.shell}>{error?<button onClick={()=>reload(retry+1)}>{message}</button>:'…'}</main>
 const p=a.parts[pi],q=p.questions[qi],picked=a.answers[q.id],translated=q.translations?.[language],pt=p.translations?.[language]
 const evaluatedCriteria: {name:string;score:number;maxScore?:number;feedback:string}[]=Array.isArray(q.evaluation?.criteria)?(q.evaluation?.criteria as {name:string;score:number;maxScore?:number;feedback:string}[]):[]
 async function evaluateTranscript(token:string,question:string){
  const consent=await fetch('/api/exams/speaking/consent',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({attempt:id,question,consent:true,purpose:'transcript'}),cache:'no-store'})
  const signed=await consent.json()
  if(!consent.ok||typeof signed.consentToken!=='string')throw Error('consent')
  const response=await fetch('/api/exams/speaking/evaluate',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({attempt:id,question,language,consentToken:signed.consentToken}),cache:'no-store'})
  const result=await response.json()
  if(!response.ok)throw Error(response.status===429?'quota':'evaluation')
  return result
 }
 function confirmTranscriptEvaluation(){
  return window.confirm(t('Envoyer la transcription de cette tâche à Google Gemini pour une estimation pédagogique ? Aucun audio supplémentaire ne sera envoyé.','Das Transkript dieser Aufgabe zur pädagogischen Schätzung an Google Gemini senden? Es wird kein weiteres Audio gesendet.','Send this task’s transcript to Google Gemini for an educational estimate? No additional audio will be sent.','هل تريد إرسال نص هذه المهمة إلى Google Gemini لتقدير تعليمي؟ لن يُرسل صوت إضافي.'))
 }
 async function evaluateSpeaking(){
  if(!a||!q||!confirmTranscriptEvaluation())return
  setWritingBusy(true)
  try{
   const {data}=await import('@/lib/supabase').then(m=>m.supabase.auth.getSession())
   if(!data.session?.access_token)throw Error('auth')
   const result=await evaluateTranscript(data.session.access_token,q.id)
   set(a0=>a0?{...a0,parts:a0.parts.map(part=>({...part,questions:part.questions.map(question=>question.id===q.id?{...question,evaluation:result}:question)}))}:a0)
  }catch(e){fail(e instanceof Error&&e.message==='audio_missing'?'audio_missing':'load')}finally{setWritingBusy(false)}
 }
 async function evaluateAll(){
  if(!a?.finished||!['schreiben','sprechen'].includes(activeSkill)||(activeSkill==='sprechen'&&!confirmTranscriptEvaluation()))return
  setWritingBusy(true);fail('')
  try{
   const {data}=await import('@/lib/supabase').then(m=>m.supabase.auth.getSession())
   if(!data.session?.access_token)throw Error('auth')
   for(const task of a.parts.flatMap(part=>part.questions)){
    if(typeof a.answers[task.id]!=='string'||!String(a.answers[task.id]).trim())continue
    if(task.evaluation)continue
    if(activeSkill==='sprechen'){
     const result=await evaluateTranscript(data.session.access_token,task.id)
     set(previous=>previous?{...previous,parts:previous.parts.map(part=>({...part,questions:part.questions.map(q=>q.id===task.id?{...q,evaluation:result}:q)}))}:previous)
     continue
    }
    const response=await fetch('/api/exams/'+(activeSkill==='schreiben'?'writing':'speaking')+'/evaluate',{
     method:'POST',headers:{Authorization:'Bearer '+data.session.access_token,'Content-Type':'application/json'},
     body:JSON.stringify({attempt:id,question:task.id,language}),cache:'no-store'})
    const result=await response.json()
    if(!response.ok)throw Error(response.status===429?'quota':'evaluation')
    set(previous=>previous?{...previous,parts:previous.parts.map(part=>({...part,questions:part.questions.map(q=>q.id===task.id?{...q,evaluation:result}:q)}))}:previous)
   }
  }catch(e){fail(e instanceof Error&&e.message==='quota'?'eval_quota':e instanceof Error&&e.message==='audio_missing'?'audio_missing':'load')}finally{setWritingBusy(false)}
 }
 const rows=a.parts.flatMap((part,i)=>part.questions.map((q,j)=>({i,j,status:a.answers[q.id]===undefined||(typeof a.answers[q.id]==='string'&&!String(a.answers[q.id]).trim())?'blank':q.response_type&&q.response_type!=='choice'?q.evaluation?(q.response_type==='audio'?q.evaluation.score>=60:q.evaluation.score>=60)?'right':'wrong':'submitted':q.answer===a.answers[q.id]?'right':'wrong'})))
 const count=rows.filter(r=>r.status!=='blank').length
 const productiveSummary=(activeSkill==='schreiben'||activeSkill==='sprechen')&&isModularB1(a.provider,a.level)
   ?aggregateB1(activeSkill,a.parts.map((part,index)=>{
    const task=part.questions[0],answer=task?a.answers[task.id]:undefined
    if(a.finished&&(answer===undefined||typeof answer==='string'&&!answer.trim()))
     return {part:index,points:0,unanswered:true,maximum:(activeSkill==='schreiben'?[40,40,20]:[28,40,16])[index]}
    return task?.evaluation
   })):null

 async function go(i:number,j:number){
  if(navigationLock.current)return
  navigationLock.current=true
  try{
   if(!a!.finished&&q.response_type==='text'&&!await flushWriting(q.id,draft[q.id]))return
   part(i);question(j);toggleQuestionTranslation(false);toggleInstructionTranslation(false)
   try{localStorage.setItem('de-exams-position:'+id,i+'.'+j)}catch{}
  }finally{navigationLock.current=false}
 }
 async function finish(){
  if(navigationLock.current)return
  navigationLock.current=true
  try{
   if(q.response_type==='text'&&!await flushWriting(q.id,draft[q.id]))return
   const answered=rows.filter(r=>{const key=a!.parts[r.i].questions[r.j].id;const value=key===q.id&&q.response_type==='text'?(draft[key]??a!.answers[key]):a!.answers[key];return value!==undefined&&(typeof value!=='string'||Boolean(value.trim()))}).length
   if(answered===rows.length||window.confirm(t('Terminer avec des réponses manquantes ?','Mit offenen Fragen abgeben?','Submit with unanswered questions?','هل تُنهي مع وجود أسئلة فارغة؟')))await submit('finish')
  }finally{navigationLock.current=false}
 }
 function fullscreenToggle(){if(document.fullscreenElement)void document.exitFullscreen();else void shell.current?.requestFullscreen?.()}
 const filters=[['all',t('Toutes','Alle','All','الكل')],['wrong',t('Erreurs','Fehler','Errors','الأخطاء')],['right',t('Correctes','Richtig','Correct','صحيحة')],['blank',t('Sans réponse','Offen','Unanswered','فارغة')]]
 const path=base+'/'+a.provider+'/'+a.level
 const returnPath=globalId&&a.level==='b1'&&(a.provider==='goethe'||a.provider==='oesd')?globalB1Path(base,a.provider,globalId):path
 const speakingLevel=a.level.toUpperCase() as SpeakingLevel
 const speakingTopic=topics[speakingLevel]?.find(item=>item.mode==='discussion')?.de||'Alltag und Kommunikation'
 const modularSpeaking=activeSkill==='sprechen'&&a.level==='b1'&&['goethe','oesd'].includes(a.provider)
 const prepRemaining=modularSpeaking&&a.mode==='exam'&&!a.finished?Math.max(0,Math.ceil((Date.parse(a.started)+15*60*1000-(Date.parse(a.deadline)-left*1000))/1000)):0
 const speakingSession=`/espace-etudiant/speaking-training/session?level=${speakingLevel}&topic=${encodeURIComponent(speakingTopic)}&mode=discussion&attempt=${encodeURIComponent(id)}&question=${encodeURIComponent(q.id)}&returnMode=${a.mode==='exam'?'simulation':'training'}`
 const optionAlreadyUsed=(index:number)=>isOptionTaken({instruction:p.instruction,unique:q.unique,none:q.none,
  optionCount:q.options.length,index,question:q.id,questions:p.questions.map(x=>x.id),answers:a.answers})
 const answerWord=(word:string)=>word==='Richtig'?t('Vrai','Richtig','True','صحيح'):word==='Falsch'?t('Faux','Falsch','False','خطأ'):translated?.options?.[q.options.indexOf(word)]
 return <main className={`${s.shell} ${s.readerShell}`} ref={shell}>
  <header className={s.readerHeader}>
   <div className={s.readerIdentity}><Link className={s.readerBack} href={returnPath} aria-label={t('Retour aux Modelltests','Zurück zu den Modelltests','Back to model tests','العودة إلى الاختبارات')}><ChevronLeft size={17}/></Link><span className={s.readerBrand}><small>{a.provider.toUpperCase()} · {a.level.toUpperCase()} · {activeSkill==='hoeren'?t('ÉCOUTE','HÖREN','LISTENING','الاستماع'):activeSkill==='schreiben'?t('ÉCRITURE','SCHREIBEN','WRITING','الكتابة'):activeSkill==='sprechen'?t('ORAL','SPRECHEN','SPEAKING','المحادثة'):t('LECTURE','LESEN','READING','القراءة')}</small><strong>{a.title}</strong></span><span className={`${s.modePill} ${a.mode==='exam'?s.modeExam:s.modePractice}`}>{a.mode==='exam'?t('Simulation','Prüfung','Exam','محاكاة'):t('Entraînement','Training','Practice','تدريب')}</span></div>
   <div className={s.readerTools}>{a.mode==='exam'&&!a.finished&&<span className={s.timerChip}><Timer size={15}/><b role="timer">{Math.floor(left/60)}:{String(left%60).padStart(2,'0')}</b></span>}<button className={s.iconButton} onClick={fullscreenToggle} aria-label={fullscreen?t('Quitter le plein écran','Vollbild verlassen','Exit fullscreen','إنهاء ملء الشاشة'):t('Plein écran','Vollbild','Fullscreen','ملء الشاشة')} title={fullscreen?t('Quitter le plein écran','Vollbild verlassen','Exit fullscreen','إنهاء ملء الشاشة'):t('Plein écran','Vollbild','Fullscreen','ملء الشاشة')}>{fullscreen?<Minimize2 size={17}/>:<Maximize2 size={17}/>}</button></div>
   <div className={s.readerProgress}><span><i style={{width:`${rows.length?100*count/rows.length:0}%`}}/></span><small>{t('Progression','Fortschritt','Progress','التقدم')} <b>{count}/{rows.length}</b></small></div>
  </header>
  {error&&<p role="alert">{message}</p>}
  {a.finished&&<section className={`${s.panel} ${s.resultPanel}`}><div className={s.score} style={{'--score':(productiveSummary?.complete?100*productiveSummary.points/productiveSummary.maximum:a.score)+'%'} as CSSProperties}>{productiveSummary?.complete?Math.round(productiveSummary.points)+'/'+productiveSummary.maximum:activeSkill==='schreiben'||activeSkill==='sprechen'?'—':`${a.score}%`}</div><div><small className={s.eyebrow}>{t('RÉSULTAT DU MODELLTEST','MODELLTEST-ERGEBNIS','MODEL TEST RESULT','نتيجة الاختبار')}</small><h2>{activeSkill==='schreiben'||activeSkill==='sprechen'?t('Production remise', 'Produktion abgegeben', 'Production submitted', 'تم تسليم الإنتاج'):a.score>=a.pass?t('Objectif atteint','Ziel erreicht','Target achieved','تحقق الهدف'):t('Objectif à retravailler','Weiter üben','Keep practising','واصل التدريب')}</h2>{productiveSummary?.complete&&<p>{activeSkill==='sprechen'
    ?productiveSummary.maximum===100
      ?t('Estimation pédagogique sur 100 points, avec analyse vocale.','Pädagogische Schätzung von 100 Punkten mit Audioanalyse.','Educational estimate out of 100 with audio analysis.','تقدير تعليمي من 100 نقطة مع تحليل الصوت.')
      :t('Estimation pédagogique sur 84 points à partir des transcriptions. Prononciation non évaluée.','Pädagogische Schätzung von 84 Punkten anhand der Transkripte. Aussprache nicht bewertet.','Educational estimate out of 84 from transcripts. Pronunciation not assessed.','تقدير تعليمي من 84 نقطة اعتمادًا على النصوص. لم يُقيّم النطق.')
    :t('Estimation pédagogique sur 100 points.','Pädagogische Schätzung von 100 Punkten.','Educational estimate out of 100.','تقدير تعليمي من 100 نقطة.')}</p>}<p>{!['schreiben','sprechen'].includes(activeSkill)&&<>{a.earned}/{a.possible} · </>}{Math.round((Date.parse(a.finished)-Date.parse(a.started))/1000)} s · {t('Entraînement indépendant','Unabhängige Übung','Independent practice','تدريب مستقل')}</p>{!['schreiben','sprechen'].includes(activeSkill)&&<p>{filters.slice(1).map(([f,label])=>label+' '+rows.filter(r=>r.status===f).length).join(' · ')}</p>}</div><div className={s.resultDetail}><h3>{activeSkill==='hoeren'?'Écoute et compréhension':activeSkill==='schreiben'?'Évaluation des productions':activeSkill==='sprechen'?'Production orale':'Pr. Fadwa'}</h3>{a.parts.map((part,i)=>{
    if(['schreiben','sprechen'].includes(activeSkill)){
     const report=part.questions[0]?.evaluation
     return <p key={i}>{part.title} · {report?(report.points??report.score)+'/'+(report.maximum??100):t('Évaluation en attente','Bewertung ausstehend','Awaiting assessment','بانتظار التقييم')}</p>
    }
    const n=rows.filter(r=>r.i===i&&r.status==='right').length
    return <p key={i}>{part.title} · {n}/{part.questions.length} · {n===part.questions.length?t('Point fort','Stärke','Strength','نقطة قوة'):t('Revoir les justifications','Belege wiederholen','Review the evidence','راجع الأدلة')}</p>
   })}
   {productiveSummary&&!productiveSummary.complete&&<button type="button" disabled={writingBusy} onClick={()=>void evaluateAll()}>{writingBusy?t('Analyse…','Analyse…','Analyzing…','جار التحليل…'):t('Évaluer les productions remises','Abgegebene Aufgaben bewerten','Assess submitted tasks','قيّم المهام المرسلة')}</button>}{!['hoeren','schreiben','sprechen'].includes(activeSkill)&&<FadwaReview attempt={a}/>}<p>XP +{a.rewards.xp} · DE coin +{a.rewards.coins}</p></div><div className={s.actions}><button onClick={()=>{inspect(true);filter('wrong');const r=rows.find(r=>r.status==='wrong');if(r)go(r.i,r.j)}}>{t('Consulter mes erreurs','Fehler ansehen','Review mistakes','مراجعة الأخطاء')}</button><Link href={path+'/'+activeSkill+'?model='+a.revision}>{t('Recommencer','Neu starten','Restart','إعادة المحاولة')}</Link>{nextRevision&&<Link href={path+'/'+activeSkill+'?model='+nextRevision}>{t('Modelltest suivant','Nächster Modelltest','Next model test','الاختبار التالي')} →</Link>}<Link href={returnPath}>{globalId?t('Retour à la session','Zur Sitzung','Back to session','العودة إلى الجلسة'):'Modelltests'}</Link></div></section>}
  {(!a.finished||showReview)&&<>
   <nav className={s.partRail} aria-label={t('Parties de l’examen','Prüfungsteile','Exam parts','أجزاء الاختبار')}>{a.parts.map((part,i)=><button className={s.partTab} key={i} aria-current={pi===i?'step':undefined} onClick={()=>go(i,0)}><span className={s.partDot}>{String(i+1).padStart(2,'0')}</span><span>{part.title}</span></button>)}{a.finished&&filters.map(([key,label])=><button key={key} className={s.filterTab} aria-pressed={review===key} onClick={()=>{filter(key);const r=rows.find(r=>key==='all'||r.status===key);if(r)go(r.i,r.j)}}>{label}</button>)}</nav>
   {p.instruction&&<section className={s.instructionBanner}><span className={s.instructionMark}><BookOpen size={17}/></span><div className={s.instructionCopy}><small>{t('CONSIGNE','ARBEITSAUFTRAG','INSTRUCTION','التعليمات')}</small><p lang="de" dir="ltr">{p.instruction}</p>{instructionTranslation&&pt?.instruction&&<p className={s.translatedCopy} lang={language} dir="auto">{pt.instruction}</p>}</div>{pt?.instruction&&<button className={s.translationButton} onClick={()=>toggleInstructionTranslation(!instructionTranslation)} aria-label={instructionTranslation?t('Masquer la traduction','Übersetzung ausblenden','Hide translation','إخفاء الترجمة'):t('Traduire la consigne','Aufgabe übersetzen','Translate instruction','ترجمة التعليمات')} aria-pressed={instructionTranslation}><Languages size={16}/></button>}</section>}
   {(!a.finished||review==='all'||rows.some(r=>r.i===pi&&r.j===qi&&r.status===review))&&<div className={s.readerColumns}>
    {activeSkill==='hoeren'?<section className={`${s.panel} ${s.readingPanel}`} lang="de" dir="ltr"><div className={s.panelHeading}><span className={s.panelHeadingIcon}><Headphones size={17}/></span><div><small>{a.provider.toUpperCase()} · {a.level.toUpperCase()} · HÖREN</small><h2>{p.title}</h2></div></div><HearingPlayer revision={a.revision} provider={a.provider} level={a.level} part={p.title} partIndex={pi} modelNumber={modelltestNumber(a.title)} mode={a.finished?'review':a.mode} attempt={id} onTechnicalError={a.finished?undefined:pauseTechnical} onReady={a.finished?undefined:resumeTechnical}/>{a.mode==='exam'&&!a.finished&&<p className={s.hearingExamNote}>Lisez les questions pendant le temps de préparation. La lecture démarre automatiquement et la vitesse est verrouillée.</p>}{(a.mode==='practice'||a.finished)&&<div className={s.transcriptActions}><button type="button" onClick={()=>void showTranscript()} disabled={transcriptBusy}>{transcriptBusy?'Chargement…':transcriptVisible?'Actualiser la transcription':'Afficher la transcription allemande'}</button>{transcriptVisible&&transcriptTranslation&&<span>{language.toUpperCase()} · traduction disponible</span>}</div>}{transcriptVisible&&<article className={s.hearingTranscript} lang={transcriptTranslation&&language==='ar'?'ar':'de'} dir={transcriptTranslation&&language==='ar'?'rtl':'ltr'}><small>{transcriptTranslation?language.toUpperCase():'DE'} · {transcriptTranslation?'TRADUCTION':'TRANSKRIPTION'}</small><p>{transcriptTranslation||transcript}</p>{transcriptTranslation&&<details><summary>Transcription allemande</summary><p lang="de" dir="ltr">{transcript}</p></details>}</article>}</section>:Array.isArray(p.texts)&&p.texts.length>0?<section className={`${s.panel} ${s.readingPanel}`} lang="de" dir="ltr">
     <div className={s.panelHeading}><span className={s.panelHeadingIcon}><BookOpen size={17}/></span><div><small>{a.provider.toUpperCase()} · {a.level.toUpperCase()}</small><h2>{p.title}</h2></div>{pt?.texts&&pt.texts.length>0&&<button className={s.translationButton} onClick={()=>toggleTextTranslation(!textTranslation)} aria-label={textTranslation?t('Masquer la traduction','Übersetzung ausblenden','Hide translation','إخفاء الترجمة'):t('Traduire le texte','Text übersetzen','Translate text','ترجمة النص')} aria-pressed={textTranslation}><Languages size={16}/></button>}</div>
     <button className={s.mobileTextToggle} aria-expanded={textVisible} onClick={()=>toggleText(!textVisible)}>{textVisible?<><X size={14}/>{t('Réduire le texte','Text einklappen','Collapse text','طي النص')}</>:<><BookOpen size={14}/>{t('Afficher le texte','Text anzeigen','Show reading text','عرض نص القراءة')}</>}</button>
     <div className={`${s.readingContent} ${textVisible?s.textOpen:s.textClosed}`}>{isAnzeigenPart(a.provider,a.level,activeSkill,p)?<Anzeigen texts={p.texts} simulation={a.mode==='exam'&&!a.finished} corrected={Boolean(a.finished||a.mode==='practice'&&q.answer!==undefined&&picked!==undefined)} evidence={q.evidence} translation={i=>textTranslation&&pt?.texts?.[i]?<div className={s.textTranslation} lang={language} dir="auto"><small>{language.toUpperCase()}</small><p>{pt.texts[i]}</p></div>:null}/>:p.texts.map((text,i)=>{const n=(a.finished||a.mode==='practice'&&picked!==undefined)&&q.evidence?text.body.indexOf(q.evidence):-1;return <article className={s.readingArticle} key={i}><h3>{text.title}</h3><p>{n<0?text.body:<>{text.body.slice(0,n)}<mark className={s.evidenceMark}>{q.evidence}</mark>{text.body.slice(n+q.evidence!.length)}</>}</p>{textTranslation&&pt?.texts?.[i]&&<div className={s.textTranslation} lang={language} dir="auto"><small>{language.toUpperCase()} · {t('TRADUCTION','ÜBERSETZUNG','TRANSLATION','ترجمة')}</small>{pt.titles?.[i]&&<strong>{pt.titles[i]}</strong>}<p>{pt.texts[i]}</p></div>}</article>})}</div>
    </section>:null}
    <section className={`${s.panel} ${s.questionPanel}`}>
     <div className={s.questionStickyTop}><div className={s.questionLabel}><span>{t('QUESTION','FRAGE','QUESTION','السؤال')}</span><b>{qi+1}<i>/</i>{p.questions.length}</b></div>{translated?.prompt&&<button className={s.translationButton} onClick={()=>toggleQuestionTranslation(!questionTranslation)} aria-label={questionTranslation?t('Masquer la traduction','Übersetzung ausblenden','Hide translation','إخفاء الترجمة'):t('Traduire la question','Frage übersetzen','Translate question','ترجمة السؤال')} aria-pressed={questionTranslation}><Languages size={16}/></button>}</div>
     <h2 className={s.questionPrompt} lang="de" dir="ltr">{q.prompt}</h2>{questionTranslation&&translated?.prompt&&<p className={s.promptTranslation} lang={language} dir="auto">{translated.prompt}</p>}
     {q.response_type==='text'?<div className={s.openResponse}><label htmlFor={`answer-${q.id}`}>{activeSkill==='schreiben'?'Votre production écrite':'Votre réponse écrite'}{q.max_words&&<small> · limite {q.max_words} mots</small>}</label><textarea id={`answer-${q.id}`} value={draft[q.id]??(typeof picked==='string'?picked:'')} disabled={Boolean(a.finished)||busy||technicalPaused} onChange={e=>changeWriting(q.id,e.target.value)} onBlur={()=>{if(!a.finished)void flushWriting(q.id,draft[q.id])}} placeholder="Rédigez votre réponse en allemand…"/><small aria-live="off">{(draft[q.id]??(typeof picked==='string'?picked:'')).trim().split(/\s+/).filter(Boolean).length} {t('mots','Wörter','words','كلمات')}</small><div className={s.openResponseActions}>{!a.finished&&<button type="button" onClick={()=>void flushWriting(q.id,draft[q.id])} disabled={writingBusy||busy||!draft[q.id]?.trim()}>{writingBusy?'Enregistrement…':'Enregistrer ma réponse'}</button>}{a.finished&&activeSkill==='schreiben'&&<button type="button" onClick={()=>void evaluateWriting()} disabled={writingBusy}>{writingBusy?'Correction en cours…':'Évaluer ma production avec l’IA'}</button>}</div>{q.evaluation&&<article className={s.openEvaluation}><strong>{q.evaluation?.points??q.evaluation?.score}/{q.evaluation?.maximum??100} · {q.evaluation?.label}</strong>{q.evaluation.summary&&<p>{q.evaluation.summary}</p>}{q.evaluation.dimensions&&Object.entries(q.evaluation.dimensions).map(([key,value])=>{
   const labels:Record<string,string>={grammar:t('Grammaire','Grammatik','Grammar','القواعد'),vocabulary:t('Vocabulaire','Wortschatz','Vocabulary','المفردات'),comprehension:t('Compréhension','Verstehen','Comprehension','الفهم'),relevance:t('Pertinence','Relevanz','Relevance','الصلة'),task:t('Respect de la consigne','Aufgabenerfüllung','Task fulfilment','تنفيذ المهمة'),interaction:t('Interaction','Interaktion','Interaction','التفاعل')};
   return <p key={key}><b>{labels[key]??key}</b><br/>{value}</p>
  })}{q.evaluation.acoustic&&<div><p><b>{t('Prononciation','Aussprache','Pronunciation','النطق')} · {q.evaluation.acoustic.pronunciation.score}/16</b><br/>{q.evaluation.acoustic.pronunciation.feedback}</p><p><b>{t('Intonation','Intonation','Intonation','التنغيم')}</b><br/>{q.evaluation.acoustic.intonation}</p><p><b>{t('Fluidité','Flüssigkeit','Fluency','الطلاقة')}</b><br/>{q.evaluation.acoustic.fluency}</p></div>}{q.evaluation.strengths?.map((item,i)=><p key={'s'+i}>{item}</p>)}{evaluatedCriteria.map(item=><p key={item.name}><b>{item.name} · {item.score}/{item.maxScore??25}</b><br/>{item.feedback}</p>)}{q.evaluation?.corrections?.map((item,i)=><p key={i}><del>{item.original}</del> → <strong>{item.corrected}</strong><br/>{item.explanation}</p>)}{q.evaluation?.nextSteps?.map((item,i)=><p key={'n'+i}>{item}</p>)}</article>}</div>:q.response_type==='audio'?<div className={s.openResponse}><p>{t('Simulation orale avec Herr Müller ou Frau Zvenia. La transcription est enregistrée à la remise de cette tâche.','Mündliche Simulation mit Herr Müller oder Frau Zvenia. Die Transkription wird beim Speichern der Aufgabe erfasst.','Oral simulation with Herr Müller or Frau Zvenia. Your transcript is saved when you submit the task.','محاكاة شفوية مع هير مولر أو فراو زينيا. يُحفظ النص عند إرسال المهمة.')}</p>
 {!a.finished&&prepRemaining>0&&<p role="status">{t('Préparation individuelle · prenez des notes','Einzelvorbereitung · Notizen machen','Individual preparation · take notes','تحضير فردي · دوّن ملاحظات')} · {Math.floor(prepRemaining/60)}:{String(prepRemaining%60).padStart(2,'0')}</p>}
 {!a.finished&&!prepRemaining&&<Link href={speakingSession}>{picked===undefined?t('Commencer la tâche orale','Sprechaufgabe starten','Start speaking task','ابدأ المهمة الشفوية'):t('Reprendre la tâche orale','Sprechaufgabe wiederholen','Repeat speaking task','أعد المهمة الشفوية')}</Link>}
 {picked!==undefined&&<p role="status">{t('Réponse enregistrée','Antwort gespeichert','Response saved','تم حفظ الإجابة')}</p>}
 {a.finished&&picked!==undefined&&!q.evaluation&&['goethe','oesd'].includes(a.provider)&&a.level==='b1'&&<button type="button" disabled={writingBusy} onClick={()=>void evaluateSpeaking()}>{writingBusy?t('Analyse…','Analyse…','Analyzing…','جار التحليل…'):t('Évaluer la transcription','Transkript bewerten','Assess transcript','قيّم النص المفرغ')}</button>}
 {q.evaluation&&<article className={s.openEvaluation}><strong>{q.evaluation.points??q.evaluation.score}/{q.evaluation.maximum??100} · {q.evaluation.label}</strong><p>{q.evaluation.summary}</p>{Array.isArray(q.evaluation.criteria)&&q.evaluation.criteria.map((item,i)=><p key={i}><b>{item.name} · {item.score}/{item.maxScore??25}</b><br/>{item.feedback}</p>)}{q.evaluation.dimensions&&Object.entries(q.evaluation.dimensions).map(([key,value])=>{
   const labels:Record<string,string>={grammar:t('Grammaire','Grammatik','Grammar','القواعد'),vocabulary:t('Vocabulaire','Wortschatz','Vocabulary','المفردات'),comprehension:t('Compréhension','Verstehen','Comprehension','الفهم'),relevance:t('Pertinence','Relevanz','Relevance','الصلة'),task:t('Respect de la consigne','Aufgabenerfüllung','Task fulfilment','تنفيذ المهمة'),interaction:t('Interaction','Interaktion','Interaction','التفاعل')};
   return <p key={key}><b>{labels[key]??key}</b><br/>{value}</p>
  })}{q.evaluation.acoustic&&<div><p><b>{t('Prononciation','Aussprache','Pronunciation','النطق')} · {q.evaluation.acoustic.pronunciation.score}/16</b><br/>{q.evaluation.acoustic.pronunciation.feedback}</p><p><b>{t('Intonation','Intonation','Intonation','التنغيم')}</b><br/>{q.evaluation.acoustic.intonation}</p><p><b>{t('Fluidité','Flüssigkeit','Fluency','الطلاقة')}</b><br/>{q.evaluation.acoustic.fluency}</p></div>}{q.evaluation.strengths?.map((item,i)=><p key={'s'+i}>{item}</p>)}{q.evaluation.corrections?.map((item,i)=><p key={'c'+i}><del>{item.original}</del> → <b>{item.corrected}</b><br/>{item.explanation}</p>)}{q.evaluation.nextSteps?.map((item,i)=><p key={i}>{item}</p>)}</article>}</div>:<div className={s.answerList}>{q.options.map((option,i)=>{const isPicked=picked===i,isCorrect=q.answer!==undefined&&q.answer===i,isWrong=picked===i&&q.answer!==undefined&&picked!==q.answer;const translation=answerWord(option);return <button className={`${s.answerCard} ${isPicked?s.answerSelected:''} ${isCorrect?s.answerCorrect:''} ${isWrong?s.answerWrong:''}`} key={i} dir="auto" aria-pressed={isPicked} disabled={busy||technicalPaused||optionAlreadyUsed(i)||q.answer!==undefined||(a.mode==='exam'&&left===0)} onClick={()=>submit('answer',{question:q.id,choice:i})}><span className={s.answerKey}>{String.fromCharCode(65+i)}</span><span className={s.answerText}><strong>{option}</strong>{questionTranslation&&translation&&translation!==option&&<small lang={language} dir="auto">{translation}</small>}</span><span className={s.answerState}>{isCorrect?<Check size={17}/>:isWrong?<X size={16}/>:isPicked?<span/>:null}</span></button>})}</div>}
     {q.answer!==undefined&&<article className={s.feedbackCard} key={q.id+'-'+picked}><div className={s.feedbackHeader}><span className={picked===q.answer?s.feedbackCorrect:s.feedbackIncorrect}>{picked===q.answer?<Check size={15}/>:<X size={15}/>}<b>{picked===q.answer?'Richtig':'Falsch'}</b></span><span className={s.feedbackTranslation} lang={language} dir="auto">{picked===q.answer?t('Vrai','Richtig','True','صحيح'):t('Faux','Falsch','False','خطأ')}</span><button className={s.translationButton} onClick={()=>toggleQuestionTranslation(!questionTranslation)} aria-label={questionTranslation?t('Masquer la traduction','Übersetzung ausblenden','Hide translation','إخفاء الترجمة'):t('Traduire la correction','Erklärung übersetzen','Translate feedback','ترجمة التصحيح')} aria-pressed={questionTranslation}><Languages size={15}/></button></div>{q.why&&<p className={s.feedbackWhy} lang="de" dir="ltr">{q.why}</p>}{questionTranslation&&translated?.why&&<p className={s.translatedCopy} lang={language} dir="auto">{translated.why}</p>}{q.notes&&<p className={s.feedbackNote} lang="de" dir="ltr">{q.notes}</p>}{questionTranslation&&translated?.notes&&<p className={s.translatedCopy} lang={language} dir="auto">{translated.notes}</p>}{q.rationales?.[language]&&<ul className={s.rationaleList}>{q.rationales[language].map((reason,i)=>reason&&<li key={i}><b>{translated?.options?.[i]??q.options[i]}</b><span>{reason}</span></li>)}</ul>}</article>}
     <nav className={s.questionNumbers} aria-label={t('Numéros des questions','Fragenübersicht','Question numbers','أرقام الأسئلة')}>{rows.filter(r=>a.finished?(review==='all'||r.status===review):r.i===pi).map(r=><button className={`${s.questionNumber} ${r.status==='right'?s.numberRight:''} ${r.status==='wrong'?s.numberWrong:''}`} key={r.i+'-'+r.j} aria-current={r.i===pi&&r.j===qi?'step':undefined} onClick={()=>go(r.i,r.j)}>{a.finished&&<small>{r.i+1}.</small>}{r.j+1}{a.answers[a.parts[r.i].questions[r.j].id]!==undefined&&<Check size={11}/>}</button>)}</nav>
     {!a.finished&&<nav className={s.readerControls}><button className={s.previousButton} disabled={!pi&&!qi} onClick={()=>qi?go(pi,qi-1):go(pi-1,a.parts[pi-1].questions.length-1)}><ChevronLeft size={17}/>{t('Précédent','Zurück','Previous','السابق')}</button>{qi+1<p.questions.length?<button className={s.nextButton} onClick={()=>go(pi,qi+1)}>{t('Suivant','Weiter','Next','التالي')}<ChevronRight size={17}/></button>:pi+1<a.parts.length?<button className={s.nextButton} onClick={()=>go(pi+1,0)}>{a.parts[pi+1].title}<ChevronRight size={17}/></button>:<button className={s.nextButton} disabled={busy||technicalPaused} onClick={finish}>{t('Terminer','Abgeben','Finish','إنهاء')}<Check size={16}/></button>}</nav>}
    </section>
   </div>}
  </>}
 </main>
}
