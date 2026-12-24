'use client'
import {useEffect,useMemo,useRef,useState} from 'react'
import {BookOpen,Headphones,PenLine,Mic,Languages,LayoutDashboard,GraduationCap,ChevronLeft,ChevronRight,Flag,Check,Menu, X, RotateCcw,ShieldCheck} from 'lucide-react'
import {duration,skillOrder,names,providerNames,providers,skills,remaining,storageKey,isSession,questionKey,score,sharedBlock,type Provider,type Skill,type Level,type Mode,type Language,type Content,type Session} from '@/lib/exam-center/engine'
import {ExamHeader} from './ExamHeader'
import Anzeigen,{isAnzeigenPart} from './Anzeigen'
import {PreviewAudio} from './PreviewAudio'
import {SpeakingPreview} from './SpeakingPreview'
import {PreviewResults} from './PreviewResults'
import {withoutSolutions} from '@/lib/exam-center/preview-sanitize'
import {triggerAdlerReaction,ADLER_REACTION_EVENT,type AdlerReactionPayload} from '@/lib/adler/reactions'
import s from './center.module.css'

type Catalog=Record<Provider,Partial<Record<Skill,Content>>>
const emptyCatalog:Catalog={goethe:{},oesd:{},telc:{}}
const icons={lesen:BookOpen,hoeren:Headphones,schreiben:PenLine,sprechen:Mic,sprachbausteine:Languages}
const words={
 title:['Centre d’examens','Prüfungszentrum','Exam Center','مركز الامتحانات'],
 subtitle:['Préparation aux certifications allemandes','Vorbereitung auf deutsche Sprachprüfungen','German certification preparation','التحضير لشهادات اللغة الألمانية'],
 practice:['Entraînement','Training','Practice','تدريب'], exam:['Simulation','Prüfung','Simulation','محاكاة'],
 all:['Session complète','Gesamtsimulation','Full simulation','جلسة كاملة'], start:['Commencer','Starten','Start','ابدأ'],
 next:['Suivant','Weiter','Next','التالي'], prev:['Précédent','Zurück','Previous','السابق'],
 progress:['Progression','Fortschritt','Progress','التقدم'], fullscreen:['Plein écran','Vollbild','Fullscreen','ملء الشاشة'],
 mark:['À revoir','Vormerken','Mark for review','للمراجعة'], translate:['Traduction','Übersetzung','Translation','الترجمة'],
 finish:['Terminer','Abgeben','Finish','إنهاء'], close:['Fermer','Schließen','Close','إغلاق'],
 abandon:['Quitter la session','Sitzung verlassen','Leave session','مغادرة الجلسة'],
 confirm:['Quitter la session ? Votre progression locale sera conservée.','Sitzung verlassen? Der lokale Fortschritt bleibt gespeichert.','Leave session? Local progress will be saved.','مغادرة الجلسة؟ سيُحفظ التقدم محلياً.'],
 resume:['Reprendre','Fortsetzen','Resume','استئناف'], result:['Bilan de session','Sitzungsergebnis','Session results','نتيجة الجلسة'],
 pending:['Contenu non disponible dans cet aperçu','In dieser Vorschau nicht verfügbar','Content unavailable in this preview','المحتوى غير متاح في هذه المعاينة'],
 saved:['Enregistré localement','Lokal gespeichert','Saved locally','محفوظ محلياً'],
 correct:['Correct','Richtig','Correct','صحيح'], wrong:['À revoir','Falsch','Incorrect','خطأ'],
 feedback:['Explication','Erklärung','Explanation','التفسير'], words:['mots','Wörter','words','كلمة'],
 answer:['Votre réponse en allemand','Ihre Antwort auf Deutsch','Your answer in German','إجابتك بالألمانية'],
 oral:['Préparation orale','Mündliche Vorbereitung','Speaking preparation','التحضير الشفهي'],
 noAudio:['Audio non disponible dans cet aperçu. Le chronomètre reste arrêté.','Audio nicht verfügbar. Die Zeit bleibt angehalten.','Audio unavailable. The timer is paused.','الصوت غير متاح. المؤقت متوقف.'],
 reset:['Nouvelle session','Neue Sitzung','New session','جلسة جديدة'],
} satisfies Record<string,string[]>
type Word=keyof typeof words
const languageIndex:Record<Language,number>={fr:0,de:1,en:2,ar:3}
const langs:Language[]=['fr','de','en','ar']

export default function ExamCenterPreview(){
 const [lang,setLang]=useState<Language>('fr'),[provider,setProvider]=useState<Provider>('goethe'),[level,setLevel]=useState<Level>('b1')
 const [model,setModel]=useState(1)
 const [mode,setMode]=useState<Mode>('practice'),[scope,setScope]=useState<Skill|'all'>('lesen')
 const [catalog,setCatalog]=useState<Catalog>(emptyCatalog),[loadError,setLoadError]=useState(false)
 useEffect(()=>{
  const controller=new AbortController();setCatalog(emptyCatalog);setLoadError(false)
  fetch('/demo/de-exam-center/data?model='+String(model).padStart(2,'0')+'&mode='+mode,{signal:controller.signal,cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('preview');return r.json()}).then(setCatalog).catch(()=>{if(!controller.signal.aborted)setLoadError(true)})
  return()=>controller.abort()
 },[model,mode])
 const [session,setSession]=useState<Session|null>(null),[saved,setSaved]=useState(false),[translate,setTranslate]=useState(false)
 const [readyAudio,setReadyAudio]=useState(false),[reviewing,setReviewing]=useState(false)
 const [solutionsReady,setSolutionsReady]=useState(false)
 useEffect(()=>{
  if(!session?.finished||session.mode!=='exam')return
  const controller=new AbortController()
  fetch('/demo/de-exam-center/data?model='+String(session.model).padStart(2,'0')+'&mode=review',{signal:controller.signal,cache:'no-store'})
   .then(r=>{if(!r.ok)throw new Error('review');return r.json()}).then(data=>{setCatalog(data);setSolutionsReady(true)}).catch(()=>{if(!controller.signal.aborted)setLoadError(true)})
  return()=>controller.abort()
 },[session?.finished,session?.mode,session?.model])

 const [theme,setTheme]=useState('navy')
 const [reaction,setReaction]=useState('')
 const reactionTimer=useRef<ReturnType<typeof setTimeout>|null>(null)
 const [confirm,setConfirm]=useState(false),[full,setFull]=useState(false),[menu,setMenu]=useState(false),[now,setNow]=useState(0)
 const frame=useRef<HTMLElement>(null)
 const t=(key:Word)=>words[key][languageIndex[lang]]
 const order=skillOrder(provider)
 const content=session?.level==='b1'?catalog[session.provider][session.position.skill]:undefined
 const part=content?.parts[session?.position.part??0]
 const q=part?.questions[session?.position.question??0]
 const key=q&&session?questionKey(session.position.skill,q.id):''
 const answer=session?.answers[key]
 const activeSkills=session?(session.scope==='all'?skillOrder(session.provider):[session.scope]):[]
 const allQuestions=useMemo(()=>session?activeSkills.flatMap(skill=>(catalog[session.provider][skill]?.parts??[]).flatMap(p=>p.questions.map(q=>({skill,q})))):[],[catalog,session?.provider,session?.scope]) // immutable catalogue
 const progress=session?allQuestions.filter(({skill,q})=>session.answers[questionKey(skill,q.id)]!==undefined).length:0
 const seconds=remaining(session?.deadline??null,now)
 const paused=!!session&&!session.finished&&session.position.skill==='hoeren'&&(!part?.preview_audio||!readyAudio)
 const hasAudio=!!catalog[provider].hoeren?.parts.every(p=>!!p.preview_audio)
 const needsAudio=mode==='exam'&&(scope==='all'||scope==='hoeren')
 const available=level==='b1'&&(!needsAudio||hasAudio)&&(scope==='all'?order.every(k=>!!catalog[provider][k]):!!catalog[provider][scope])
 useEffect(()=>{
  const listen=(event:Event)=>{
   const payload=(event as CustomEvent<AdlerReactionPayload>).detail
   if(!payload?.text)return
   setReaction(payload.text)
   if(reactionTimer.current)clearTimeout(reactionTimer.current)
   reactionTimer.current=setTimeout(()=>setReaction(''),1800)
  }
  window.addEventListener(ADLER_REACTION_EVENT,listen)
  return()=>{window.removeEventListener(ADLER_REACTION_EVENT,listen);if(reactionTimer.current)clearTimeout(reactionTimer.current)}
 },[])
 useEffect(()=>{if(!session||session.mode==='exam')setReaction('')},[session?.mode,!!session])
 useEffect(()=>{setNow(Date.now());const timer=window.setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer)},[])
 useEffect(()=>{try{setSaved(isSession(JSON.parse(localStorage.getItem(storageKey(provider,level,mode,scope,model))||'null'),provider,level,mode,scope,model))}catch{setSaved(false)}},[provider,level,mode,scope,model,session])
 useEffect(()=>{if(!session)return;try{localStorage.setItem(storageKey(session.provider,session.level,session.mode,session.scope,session.model),JSON.stringify(session))}catch{}},[session])
 useEffect(()=>{
  if(!session||session.finished||session.mode!=='exam'||seconds!==0||paused)return
  setSession(old=>{
   if(!old)return old
   const order=skillOrder(old.provider),current=old.position.skill
   const completed=[...new Set([...old.completed,current])]
   const next=old.scope==='all'?order[order.indexOf(current)+(old.provider==='telc'&&current==='lesen'?2:1)]:undefined
   if(old.provider==='telc'&&current==='lesen'&&old.scope==='all')completed.push('sprachbausteine')
   if(!next)return {...old,completed,finished:true,deadline:null}
   return {...old,completed,position:{skill:next,part:0,question:0},deadline:next==='hoeren'?null:Date.now()+duration(old.provider,old.level,next)*60000,pausedRemaining:undefined}
  })
  setReadyAudio(false)
 },[seconds,session,paused])
 useEffect(()=>{const listener=()=>setFull(!!document.fullscreenElement);document.addEventListener('fullscreenchange',listener);return()=>document.removeEventListener('fullscreenchange',listener)},[])
 function changeProvider(p:Provider){setProvider(p);if(scope!=='all'&&!skillOrder(p).includes(scope))setScope('lesen')}
 function start(resume=false){
  if(!available)return
  if(resume){try{const old=JSON.parse(localStorage.getItem(storageKey(provider,level,mode,scope,model))||'null');if(isSession(old,provider,level,mode,scope,model)){setSession(old);return}}catch{}}
  if(mode==='exam')setCatalog(old=>withoutSolutions(old))
  const first=scope==='all'?order[0]:scope
  setReadyAudio(false)
  setSolutionsReady(false)
  setReviewing(false)
  setSession({version:1,model,provider,level,mode,scope,position:{skill:first,part:0,question:0},answers:{},marked:[],deadline:mode==='exam'&&first!=='hoeren'?Date.now()+duration(provider,level,first)*60000:null,finished:false,completed:[]})
  setNow(Date.now());setTranslate(false)
 }
 function move(skill:Skill,part:number,question:number){
  if(skill!==session?.position.skill||part!==session.position.part)setReadyAudio(false)
  setSession(old=>{
   if(!old)return old
   if(old.finished)return {...old,position:{skill,part,question}}
   const changed=skill!==old.position.skill
   const sameBlock=sharedBlock(old.provider,old.position.skill,skill)
   let deadline=old.deadline,pausedRemaining=old.pausedRemaining
   if(old.mode==='exam'&&changed&&!sameBlock){deadline=skill==='hoeren'?null:Date.now()+duration(old.provider,old.level,skill)*60000;pausedRemaining=undefined}
   if(old.mode==='exam'&&skill==='hoeren'&&(changed||part!==old.position.part)){
    if(deadline!==null)pausedRemaining=Math.max(0,deadline-Date.now())
    deadline=null
   }
   return {...old,position:{skill,part,question},deadline,pausedRemaining}
  })
  setTranslate(false)
 }
 function navigate(delta:number){
  if(!session||!content||!part)return
  const {skill,part:pi,question:qi}=session.position
  if(delta>0&&qi+1<part.questions.length)return move(skill,pi,qi+1)
  if(delta<0&&qi===0&&pi===0&&session.mode==='exam')return
  if(delta<0&&qi>0)return move(skill,pi,qi-1)
  if(delta>0&&pi+1<content.parts.length)return move(skill,pi+1,0)
  if(delta<0&&pi>0)return move(skill,pi-1,content.parts[pi-1].questions.length-1)
  const i=activeSkills.indexOf(skill)+delta
  if(i>=0&&i<activeSkills.length){const k=activeSkills[i],ps=catalog[session.provider][k]?.parts
   if(ps?.length){
    if(delta>0&&session.mode==='exam')setSession(old=>old?{...old,completed:[...new Set([...old.completed,skill])]}:old)
    return move(k,delta>0?0:ps.length-1,delta>0?0:ps[ps.length-1].questions.length-1)
   }
  }
  if(delta>0&&reviewing){setReviewing(false);return}
  if(delta>0)setSession(old=>old?{...old,finished:true,deadline:null,completed:[...new Set([...old.completed,old.position.skill])]}:old)
 }
 function updateAnswer(value:string|number){
  if(session?.finished)return
  if(session?.mode==='practice'&&typeof value==='number'&&typeof q?.answer==='number')triggerAdlerReaction(value===q.answer?'correct':'incorrect','B1')
  setSession(old=>old?{...old,answers:{...old.answers,[key]:value}}:old)
 }
 function audioReady(){
  setReadyAudio(true)
  setSession(old=>old&&old.mode==='exam'&&old.position.skill==='hoeren'&&old.deadline===null?{...old,deadline:Date.now()+(old.pausedRemaining??duration(old.provider,old.level,'hoeren')*60000),pausedRemaining:undefined}:old)
 }
 function toggleMark(){setSession(old=>old?{...old,marked:old.marked.includes(key)?old.marked.filter(k=>k!==key):[...old.marked,key]}:old)}
 async function toggleFull(){try{if(document.fullscreenElement)await document.exitFullscreen();else await frame.current?.requestFullscreen()}catch{}}
 const isReview=!!session?.finished&&!reviewing, feedback=!!session&&(session.mode==='practice'||!!session.finished)&&answer!==undefined&&typeof q?.answer==='number'
 const currentIndex=session?allQuestions.findIndex(x=>x.skill===session.position.skill&&x.q.id===q?.id):0
 return <div className={s.app} data-theme={theme} dir={lang==='ar'?'rtl':'ltr'}>
  <aside className={s.sidebar}><div className={s.logo}><img src="/deutsch-erfolg-logo-officiel.webp" alt="Deutsch Erfolg"/><span>Deutsch<br/><b>Erfolg</b></span></div>
   <div className={s.sideLabel}>ESPACE ÉTUDIANT</div>
   <div className={s.sideItem}><LayoutDashboard size={18}/> Tableau de bord</div>
   <div className={s.sideItem}><BookOpen size={18}/> Apprentissage</div>
   <div className={s.sideItem}><Mic size={18}/> AI Sprechen</div>
   <div className={s.sideActive}><GraduationCap size={19}/> Exam Center</div>
   <div className={s.sideHint}>DE · B1 / B2</div>
  </aside>
  <div className={s.main}>
   <div className={s.topbar}><button className={s.mobileMenu} onClick={()=>setMenu(!menu)} aria-label="Menu">{menu?<X/>:<Menu/>}</button><div><small>DEUTSCH ERFOLG</small><strong>Exam Center</strong></div>
    <div className={s.topControls}><select aria-label="Thème de démonstration" value={theme} onChange={e=>setTheme(e.target.value as string)}><option value="navy">Deutsch Erfolg</option><option value="emerald">Campus · Emerald</option><option value="purple">Campus · Purple</option><option value="burgundy">Campus · Burgundy</option></select><select aria-label="Language" value={lang} onChange={e=>setLang(e.target.value as Language)}>{langs.map(l=><option key={l} value={l}>{l.toUpperCase()}</option>)}</select></div>
   </div>
   {menu&&<nav className={s.mobileNav} aria-label="Exam Center"><strong>Deutsch Erfolg · Exam Center</strong>{order.map(k=><button key={k} onClick={()=>{if(!session)setScope(k);setMenu(false)}}>{names[k]}</button>)}</nav>}
   <main className={s.workspace} ref={frame}>
    {loadError&&<p role="alert">Aperçu indisponible.</p>}
    {!session?<><div className={s.hero}><div className={s.kicker}><ShieldCheck size={15}/> DE EXAM CENTER · LOCAL</div><h1>{t('title')}</h1><p>{t('subtitle')}</p></div>
     <section className={s.config}><label>Certification<select value={provider} onChange={e=>changeProvider(e.target.value as Provider)}>{providers.map(p=><option value={p} key={p}>{providerNames[p]}</option>)}</select></label>
      <label>Modelltest<select value={model} onChange={e=>setModel(Number(e.target.value))}>{Array.from({length:10},(_,i)=><option key={i} value={i+1}>M{String(i+1).padStart(2,'0')}</option>)}</select></label>
      <label>Level<select value={level} onChange={e=>setLevel(e.target.value as Level)}><option value="b1">B1</option><option value="b2">B2</option></select></label>
      <label>Mode<select value={mode} onChange={e=>setMode(e.target.value as Mode)}><option value="practice">{t('practice')}</option><option value="exam">{t('exam')}</option></select></label>
     </section>
     <div className={s.sectionTitle}><h2>{t('title')}</h2><span>{providerNames[provider]} · {level.toUpperCase()}</span></div>
     <div className={s.skillGrid}>{[...order,'all' as const].map(k=>{const Icon=k==='all'?GraduationCap:icons[k];return <button key={k} className={scope===k?s.selectedCard:s.skillCard} onClick={()=>setScope(k)} aria-pressed={scope===k}><span className={s.skillIcon}><Icon size={23}/></span><strong>{k==='all'?t('all'):names[k]}</strong><small>{k==='all'?order.length+' modules':duration(provider,level,k)+' min'}</small></button>})}</div>
     <div className={s.startBar}><span>{available? t('saved'):needsAudio&&!hasAudio?t('noAudio'):t('pending')}</span>{saved&&available&&<button className={s.secondary} onClick={()=>start(true)}><RotateCcw size={16}/>{t('resume')}</button>}<button className={s.primary} disabled={!available} onClick={()=>start()}>{t('start')} <ChevronRight size={17}/></button></div>
    </>:<>
     <div className={s.sessionNav}><button onClick={()=>setConfirm(true)}><ChevronLeft size={16}/>{t('abandon')}</button><span>{providerNames[session.provider]} · {session.level.toUpperCase()}</span></div>
     <ExamHeader title={isReview?t('result'):names[session.position.skill]} subtitle={providerNames[session.provider]+' · '+session.level.toUpperCase()} modeLabel={t(session.mode)} mode={session.mode} progress={progress} total={allQuestions.length} seconds={session.mode==='exam'&&!isReview?(paused?null:seconds):null} fullscreen={full} onFullscreen={()=>void toggleFull()} progressLabel={t('progress')} fullscreenLabel={t('fullscreen')}/>
     {isReview?<section className={s.result}><h2>{t('result')}</h2>{session.mode==='exam'&&!solutionsReady?<p role="status">…</p>:<PreviewResults session={session} catalog={catalog[session.provider]} skills={activeSkills} lang={lang} onEstimate={(skill,value)=>setSession(old=>old?{...old,estimates:{...old.estimates,[skill]:value}}:old)}/>}<button className={s.primary} onClick={()=>{setSession(null);setReviewing(false);setTranslate(false);setSolutionsReady(false);if(mode==='exam'){setCatalog(emptyCatalog);fetch('/demo/de-exam-center/data?model='+String(model).padStart(2,'0')+'&mode=exam',{cache:'no-store'}).then(r=>r.json()).then(setCatalog).catch(()=>setLoadError(true))}}}>{t('close')}</button><button className={s.secondary} onClick={()=>{setReviewing(true);setTranslate(true)}}>{t('feedback')}</button></section>:<>
      {reviewing&&<button className={s.secondary} onClick={()=>setReviewing(false)}>{t('result')}</button>}
      <nav className={s.tabs}>{activeSkills.map(k=><button key={k} aria-current={k===session.position.skill?'step':undefined} disabled={session.mode==='exam'&&!reviewing&&!sharedBlock(session.provider,k,session.position.skill)} onClick={()=>move(k,0,0)}>{names[k]}</button>)}</nav>
      {content&&part&&q&&<>
       <nav className={s.tabs} aria-label="Teil">{content.parts.map((p,i)=><button key={i} aria-current={i===session.position.part?'step':undefined} disabled={session.mode==='exam'&&!reviewing&&i!==session.position.part} onClick={()=>move(session.position.skill,i,0)}>Teil {i+1}</button>)}</nav>
       <div className={s.instruction}><BookOpen size={18}/><div lang={translate&&lang!=='de'?lang:'de'} dir="auto">{translate&&part.translations?.[lang]?.instruction||part.instruction}</div>{(session.mode==='practice'||reviewing)&&part.translations?.[lang]?.instruction&&<button className={s.squareButton} onClick={()=>setTranslate(!translate)} aria-label={t('translate')}><Languages size={17}/></button>}</div>
       <div className={s.readerGrid}>
        <section className={s.panel} lang="de" dir="ltr">
         {session.position.skill==='hoeren'?<><PreviewAudio key={session.position.part} src={part.preview_audio} limit={part.audio_exam?.listen_count??1} prepSeconds={part.audio_exam?.preparation_seconds??0} autoPlay={part.audio_exam?.auto_play} onReady={audioReady} onUnavailable={()=>{setReadyAudio(false);setSession(old=>old&&old.mode==='exam'&&old.deadline!==null?{...old,pausedRemaining:Math.max(0,old.deadline-Date.now()),deadline:null}:old)}} exam={session.mode==='exam'&&!reviewing} label="Tempo" unavailable={t('noAudio')}/>{(session.mode==='practice'||reviewing)&&<details><summary>Transkription</summary><p>{part.audio_transcript||t('pending')}</p>{part.audio_translations?.[lang]&&<p dir="auto">{part.audio_translations[lang]}</p>}</details>}</>:
          session.position.skill==='lesen'&&part.texts?.length?(isAnzeigenPart(session.provider,session.level,'lesen',{title:part.title,instruction:part.instruction,texts:part.texts})||part.texts.length>2?<Anzeigen texts={part.texts} simulation={session.mode==='exam'&&!reviewing} corrected={feedback} evidence={feedback?q.evidence:undefined} translation={()=>null}/>:part.texts.map((text,i)=><article className={s.article} key={i}><h3>{text.title}</h3><p>{text.body}</p></article>)):
          <article className={s.article}><div className={s.kicker}>{names[session.position.skill]} · Aufgabe {session.position.part+1}</div><h3>{part.title}</h3><p>{part.instruction}</p>{session.position.skill==='sprechen'&&<p>Herr Müller · Frau Zvenia</p>}{q.rubric&&session.mode==='practice'&&<details><summary>Bewertungskriterien</summary>{q.rubric.map((r,i)=><p key={i}>{r}</p>)}</details>}</article>}
        </section>
        <section className={s.panel}><div className={s.questionTop}><span>Frage {currentIndex+1} / {allQuestions.length}</span><button className={s.squareButton} aria-pressed={session.marked.includes(key)} onClick={toggleMark} title={t('mark')} aria-label={t('mark')}><Flag size={17}/></button></div>
         <h2 className={s.prompt} lang="de" dir="ltr">{q.prompt}</h2>
         {(session.mode==='practice'||reviewing)&&q.translations?.[lang]?.prompt&&<><button className={s.textButton} onClick={()=>setTranslate(!translate)}><Languages size={15}/>{t('translate')}</button>{translate&&<p dir="auto">{q.translations[lang]?.prompt}</p>}</>}
         {q.response_type==='audio'?<SpeakingPreview key={key} readOnly={!!session.finished} task={q.prompt} exam={session.mode==='exam'} value={typeof answer==='string'?answer:''} onAnswer={updateAnswer}/>:q.response_type==='text'?<><label className={s.inputLabel}>{t('answer')}<textarea value={typeof answer==='string'?answer:''} onChange={e=>updateAnswer(e.target.value)} readOnly={!!session.finished} placeholder={t('answer')}/></label><small>{typeof answer==='string'&&answer.trim()?answer.trim().split(/\s+/).length:0} {t('words')}</small></>:
          <div className={s.options}>{q.options.map((o,i)=><button key={i} className={answer===i?s.chosen:s.option} aria-pressed={answer===i} disabled={session.finished} onClick={()=>updateAnswer(i)}><b>{String.fromCharCode(65+i)}</b><span>{o}</span>{answer===i&&<Check size={16}/>}</button>)}</div>}
         {session.mode==='practice'&&translate&&part.translations?.[lang]?.texts?.length&&<div className={s.feedback}>{part.translations[lang]?.texts?.map((text,i)=><p key={i} dir="auto">{text}</p>)}</div>}
         {feedback&&<div className={s.feedback}><strong>{t(answer===q.answer?'correct':'wrong')}</strong><p>{q.why}</p>{translate&&q.translations?.[lang]?.why&&<p dir="auto">{q.translations[lang]?.why}</p>}</div>}
         <div className={s.questionNav}>{part.questions.map((item,i)=><button key={item.id} aria-current={i===session.position.question?'step':undefined} disabled={session.mode==='exam'&&!reviewing&&i!==session.position.question} onClick={()=>move(session.position.skill,session.position.part,i)}>{i+1}{session.marked.includes(questionKey(session.position.skill,item.id))?' ·':''}</button>)}</div>
        </section>
       </div>
       <div className={s.controls}><button className={s.secondary} disabled={currentIndex<=0||session.mode==='exam'&&!reviewing} onClick={()=>navigate(-1)}><ChevronLeft size={16}/>{t('prev')}</button><span>{t('saved')}</span><button className={s.primary} onClick={()=>reviewing&&currentIndex===allQuestions.length-1?setReviewing(false):navigate(1)}>{currentIndex===allQuestions.length-1?t('finish'):t('next')}<ChevronRight size={16}/></button></div>
      </>}
     </>}
    </>}
   </main>
  </div>
  {reaction&&session?.mode==='practice'&&<div className={s.reaction} role="status"><img src="/adler/adler-ai.webp" alt=""/> {reaction}</div>}
  {confirm&&<div className={s.overlay}><div role="dialog" aria-modal="true" aria-label={t('abandon')} className={s.dialog}><h2>{t('confirm')}</h2><div className={s.controls}><button className={s.secondary} onClick={()=>setConfirm(false)}>{t('close')}</button><button className={s.primary} onClick={()=>{setConfirm(false);setSession(null);setReviewing(false);setTranslate(false)}}>{t('abandon')}</button></div></div></div>}
 </div>
}
