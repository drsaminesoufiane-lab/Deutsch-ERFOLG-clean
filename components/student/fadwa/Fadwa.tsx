'use client'
import {useEffect,useRef,useState,useSyncExternalStore,type FormEvent} from 'react'
import {createPortal} from 'react-dom'
import {usePathname} from 'next/navigation'
import {Send, X, Info} from 'lucide-react'
import {useLanguage} from '@/contexts/LanguageContext'
import {supabase} from '@/lib/supabase'
import {copy} from '@/lib/fadwa/coach'
import './fadwa.css'

type Lang=keyof typeof copy
type Turn={id:number;role:'user'|'teacher';text:string;error?:boolean;lesson?:{href:string;title:string}}
type Chat={turns:Turn[];busy:boolean}
const initial:Chat={turns:[],busy:false};let chat=initial;let seq=0;let generation=0;let account:string|null=null;let active:AbortController|null=null
const listeners=new Set<()=>void>()
function subscribe(fn:()=>void){listeners.add(fn);return()=>{listeners.delete(fn)}}
function update(p:Partial<Chat>){chat={...chat,...p};listeners.forEach(fn=>fn())}
function reset(){generation++;active?.abort();active=null;update({turns:[],busy:false})}
function setAccount(id:string|null){if(account!==id){account=id;reset()}}
function useChat(){return useSyncExternalStore(subscribe,()=>chat,()=>initial)}
function useLang():Lang{const {language}=useLanguage();return language==='fr'||language==='en'||language==='ar'?language:'de'}
const ui={
 fr:{ask:'Pose ta question…',empty:'Une question en allemand ?',wait:'',close:'Fermer',send:'Envoyer',privacy:'Confidentialité',notice:'Les questions sont traitées par Google et peuvent servir à améliorer ses services. Ne saisis aucune donnée personnelle.',error:'Réponse indisponible. Réessaie.',limit:'Limite temporaire atteinte. Réessaie plus tard.',exam:'Aide indisponible pendant les épreuves.',disabled:'Connecte-toi pour utiliser ADLER AI.'},
 de:{ask:'Stell deine Frage…',empty:'Eine Frage zu Deutsch?',wait:'',close:'Schließen',send:'Senden',privacy:'Datenschutz',notice:'Google verarbeitet Fragen und kann sie zur Verbesserung seiner Dienste verwenden. Keine personenbezogenen Daten eingeben.',error:'Antwort nicht verfügbar. Versuche es erneut.',limit:'Nutzungslimit erreicht. Versuche es später.',exam:'Während Prüfungen nicht verfügbar.',disabled:'Bitte melde dich an.'},
 en:{ask:'Ask your question…',empty:'A question about German?',wait:'',close:'Close',send:'Send',privacy:'Privacy',notice:'Google processes questions and may use them to improve its services. Do not enter personal data.',error:'Answer unavailable. Try again.',limit:'Usage limit reached. Try again later.',exam:'Unavailable during exams.',disabled:'Please sign in to use ADLER AI.'},
 ar:{ask:'اطرح سؤالك…',empty:'هل لديك سؤال عن الألمانية؟',wait:'',close:'إغلاق',send:'إرسال',privacy:'الخصوصية',notice:'تعالج Google الأسئلة وقد تستخدمها لتحسين خدماتها. لا تدخل بيانات شخصية.',error:'تعذرت الإجابة. حاول مرة أخرى.',limit:'تم بلوغ حد الاستخدام. حاول لاحقًا.',exam:'المساعدة غير متاحة أثناء الامتحانات.',disabled:'سجّل الدخول لاستخدام الأستاذة فدوى.'}
} as const
function context(path:string|null){return path?.includes('/grammaire')?'grammar':path?.includes('/grundlagen')||path?.includes('/allemand-debutant')?'grundlagen':path?.includes('/woerterbuch')?'dictionary':'general'}
async function send(question:string,lang:Lang,path:string|null){
 question=question.trim().slice(0,4000);if(!question||chat.busy||path?.includes('/examens')||path?.includes('/speaking-training/session'))return
 const previous=chat.turns;const id=++generation;const controller=new AbortController();active=controller
 // DE52_PEDAGOGICAL_INTELLIGENCE: retain complete successful exchanges, newest first within a character budget.
 const history:{role:'user'|'teacher';text:string}[]=[];let budget=48000;
 for(let i=previous.length-1;i>=1&&history.length<24;i--){
  const teacher=previous[i],user=previous[i-1];
  if(teacher.role!=='teacher'||user.role!=='user')continue;
  i--;if(teacher.error)continue;
  const q=user.text.slice(0,4000),a=teacher.text.slice(0,9000);
  if(q.length+a.length>budget)break;
  budget-=q.length+a.length;history.unshift({role:'user',text:q},{role:'teacher',text:a});
 }
 update({turns:[...previous,{id:++seq,role:'user' as const,text:question}].slice(-39),busy:true})
 try{
  const {data}=await supabase.auth.getSession();const token=data.session?.access_token;if(!token)throw Error('unauthorized');if(id!==generation)return
  const res=await fetch('/api/fadwa/chat',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},signal:controller.signal,body:JSON.stringify({question,lang,history,context:context(path)})})
  const result=await res.json();if(!res.ok||typeof result.text!=='string')throw Error(result.code||'unavailable')
  if(id===generation)update({turns:[...chat.turns,{id:++seq,role:'teacher' as const,text:result.text,lesson:result.lesson&&typeof result.lesson.title==='string'&&typeof result.lesson.href==='string'&&/^\/espace-etudiant\/apprentissage\/grammaire(?:\/kapitel-[0-9]+)?$/.test(result.lesson.href)?result.lesson:undefined}].slice(-40),busy:false})
 }catch(e){if(id===generation){const code=e instanceof Error?e.message:'';console.warn('[ADLER AI] question failed',/^[a-z_]+$/.test(code)?code:'unavailable');update({turns:[...chat.turns,{id:++seq,role:'teacher' as const,text:code==='personal_data'?({fr:'Retire les données personnelles (email, téléphone ou clé API) puis réessaie.',de:'Entferne persönliche Daten (E-Mail, Telefonnummer oder API-Schlüssel) und versuche es erneut.',en:'Remove personal data (email, phone number or API key) and try again.',ar:'احذف البيانات الشخصية (البريد أو الهاتف أو مفتاح API) ثم حاول مجددًا.'})[lang]:code==='too_long'?({fr:'Le texte est trop long. Divise-le en plusieurs parties.',de:'Der Text ist zu lang. Teile ihn in Abschnitte.',en:'The text is too long. Split it into sections.',ar:'النص طويل جدًا. قسمه إلى أجزاء.'})[lang]:code==='pilot_limit'||code==='provider_quota'?ui[lang].limit:ui[lang].error,error:true}].slice(-40),busy:false})}}finally{if(active===controller)active=null}
}
export function FadwaMark({talk=false}:{talk?:boolean}){return <img className={'de39-avatar adler-avatar'+(talk?' talking':'')} src="/adler/adler-ai.webp" alt="" aria-hidden="true"/>}
function FadwaPreview({mode='idle',portrait=false}:{mode?:string;portrait?:boolean}){return <span className={'adler-preview'+(portrait?' portrait':'')} aria-hidden="true"><FadwaMark talk={mode==='thinking'}/></span>}
// DE48_PR_FADWA — text only; keep the existing authenticated chat endpoint.
export function AdlerChatPanel({floating=false,onClose,visible=true,embedded=false}:{floating?:boolean;onClose?:()=>void;visible?:boolean;embedded?:boolean}){
 const lang=useLang(),t=ui[lang],c=useChat(),path=usePathname();const [draft,setDraft]=useState(''),[privacy,setPrivacy]=useState(false);const list=useRef<HTMLDivElement>(null),field=useRef<HTMLTextAreaElement>(null);const exam=!!path?.includes('/examens')||!!path?.includes('/speaking-training/session'),enabled=!exam
 const learn={fr:'Ouvrir la leçon',de:'Lektion öffnen',en:'Open the lesson',ar:'افتح الدرس'}[lang];
 const practise={fr:'Puis entraîne-toi dans Meistertraining.',de:'Übe danach im Meistertraining.',en:'Then practise in Meistertraining.',ar:'ثم تدرب في Meistertraining.'}[lang];
 useEffect(()=>{if(list.current){const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;list.current.scrollTo({top:list.current.scrollHeight,behavior:reduce?'instant':'smooth'})}},[c.turns,c.busy]);useEffect(()=>{if(floating&&enabled&&visible)field.current?.focus()},[floating,enabled,visible]);
 function submit(e:FormEvent){e.preventDefault();if(enabled&&!c.busy&&draft.trim()){void send(draft,lang,path);setDraft('')}}
 return <section className={'de39-chat de453-chat'+(floating?' de453-pop':'')+(embedded?' adler-hub-chat':'')} dir={lang==='ar'?'rtl':'ltr'} aria-label="ADLER AI">{!embedded&&<header className="de39-head de51-chat-head"><div className="de51-portrait" aria-hidden="true"><FadwaPreview mode={c.busy?"thinking":"idle"} portrait/></div><div className="de51-chat-name"><h1>ADLER AI</h1><small className="de51-subtitle">{({fr:"Compagnon d’apprentissage allemand",de:"Dein Deutsch-Coach",en:"German learning companion",ar:"رفيق تعلم الألمانية"})[lang]}</small></div><button type="button" className="de453-icon" aria-label={t.privacy} title={t.privacy} aria-expanded={privacy} onClick={()=>setPrivacy(v=>!v)}><Info size={17}/></button>{onClose&&<button type="button" className="de453-icon" onClick={onClose} aria-label={t.close}><X size={20}/></button>}</header>}{privacy&&<div className="de453-privacy">{t.notice}</div>}<div className="de39-turns" ref={list} role="log" aria-live="polite">{!enabled?<p className="de453-empty">{exam?t.exam:t.disabled}</p>:<>{!c.turns.length&&<p className="de453-empty">{t.empty}</p>}{c.turns.map(m=><article key={m.id} className={'de39-message '+m.role+(m.error?' de453-error':'')}><span>{m.text}</span>{m.lesson&&<div className="de48-lesson-ref"><a href={m.lesson.href}>{learn} · {m.lesson.title}</a><small>{practise}</small></div>}</article>)}{c.busy&&<div className="de451-wait" role="status" aria-label="ADLER AI"><span/><span/><span/></div>}</>}</div><form className="de39-form" onSubmit={submit}><textarea ref={field} rows={2} disabled={!enabled} value={draft} onChange={e=>setDraft(e.target.value)} maxLength={4000} placeholder={t.ask} aria-label={t.ask} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.form?.requestSubmit()}}}/><button className="de451-send" type="submit" disabled={!enabled||c.busy||!draft.trim()} aria-label={t.send} title={t.send}><Send size={19}/></button></form></section>
}
export function FadwaPage(){return <main className="de39-page"><AdlerChatPanel/></main>}
// ADLER AI uses the optimized 2D WebP mascot; no 3D renderer or WebGL.

export function FadwaFloating({onSelect,preview=false,standalone=false}:{onSelect?:()=>void;preview?:boolean;standalone?:boolean}={}){
 const path=usePathname(),lang=useLang();const [ready,setReady]=useState(false),[open,setOpen]=useState(false),[permitted,setPermitted]=useState(false);
 const eligible=!!path?.startsWith('/espace-etudiant')&&!path.includes('/examens')&&!path.includes('/speaking-training/session');const dedicated=path==='/espace-etudiant/fadwa';
 useEffect(()=>{setReady(true);let alive=true;let check=0;async function authorize(id:string|null){const n=++check;setAccount(id);setPermitted(false);if(!id)return;if(alive&&n===check)setPermitted(true)};void supabase.auth.getSession().then(({data})=>{if(alive)void authorize(data.session?.user.id??null)});const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,session)=>{setTimeout(()=>{if(alive)void authorize(session?.user.id??null)},0)});return()=>{alive=false;subscription.unsubscribe();reset();account=null}},[])
 useEffect(()=>{setOpen(false)},[path]);
 useEffect(()=>{if(!open)return;const key=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false)};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[open]);
 useEffect(()=>{const close=()=>setOpen(false);window.addEventListener('de48-open-dictionary',close);return()=>window.removeEventListener('de48-open-dictionary',close)},[]);
 useEffect(()=>{const openChat=()=>{if(eligible&&permitted)setOpen(true)};window.addEventListener('de-adler-open-chat',openChat);return()=>window.removeEventListener('de-adler-open-chat',openChat)},[eligible,permitted]);
 if(!ready||!eligible||!permitted)return null;
 const launch=<button className={`de48-tool-option de50-avatar-option${standalone?' de-adler-launcher':''}`} type="button" aria-label={({fr:'Ouvrir ADLER AI',de:'ADLER AI öffnen',en:'Open ADLER AI',ar:'افتح أدلر AI'})[lang]} onClick={()=>{onSelect?.();if(dedicated){document.querySelector<HTMLTextAreaElement>('.de39-form textarea')?.focus();return}setOpen(v=>!v)}} aria-expanded={open}>{preview&&<FadwaPreview mode="idle"/>}<span className="de50-avatar-label">ADLER AI</span></button>
 const visibleLaunch=standalone?(open?null:createPortal(<div className="de-adler-launcher-dock">{launch}</div>,document.body)):launch
 return <>{visibleLaunch}{!dedicated&&open&&createPortal(<div className="de48-chat-root" dir={lang==='ar'?'rtl':'ltr'}><div className="de461-window"><AdlerChatPanel floating visible onClose={()=>setOpen(false)}/></div></div>,document.body)}</>
}

// DE51_HELP_CHAT_PORTRAIT

// DE58_FADWA_STUDENT_ACCESS
