'use client'
import {useEffect,useRef,useState,useSyncExternalStore,type FormEvent} from 'react'
import {createPortal} from 'react-dom'
import dynamic from 'next/dynamic'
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
 fr:{ask:'Pose ta question…',empty:'Une question en allemand ?',wait:'',close:'Fermer',send:'Envoyer',privacy:'Confidentialité',notice:'Test local : les questions sont traitées par Google et peuvent servir à améliorer ses services. Ne saisis aucune donnée personnelle.',error:'Réponse indisponible. Réessaie.',limit:'Limite du test atteinte. Réessaie plus tard.',exam:'Aide indisponible pendant les épreuves.',disabled:'Disponible en test local uniquement.'},
 de:{ask:'Stell deine Frage…',empty:'Eine Frage zu Deutsch?',wait:'',close:'Schließen',send:'Senden',privacy:'Datenschutz',notice:'Lokaler Test: Google verarbeitet Fragen und kann sie zur Verbesserung seiner Dienste verwenden. Keine personenbezogenen Daten eingeben.',error:'Antwort nicht verfügbar. Versuche es erneut.',limit:'Testlimit erreicht. Versuche es später.',exam:'Während Prüfungen nicht verfügbar.',disabled:'Nur im lokalen Test verfügbar.'},
 en:{ask:'Ask your question…',empty:'A question about German?',wait:'',close:'Close',send:'Send',privacy:'Privacy',notice:'Local test: Google processes questions and may use them to improve its services. Do not enter personal data.',error:'Answer unavailable. Try again.',limit:'Test limit reached. Try again later.',exam:'Unavailable during exams.',disabled:'Available in local testing only.'},
 ar:{ask:'اطرح سؤالك…',empty:'هل لديك سؤال عن الألمانية؟',wait:'',close:'إغلاق',send:'إرسال',privacy:'الخصوصية',notice:'اختبار محلي: تعالج Google الأسئلة وقد تستخدمها لتحسين خدماتها. لا تدخل بيانات شخصية.',error:'تعذرت الإجابة. حاول مرة أخرى.',limit:'تم بلوغ حد الاختبار. حاول لاحقًا.',exam:'المساعدة غير متاحة أثناء الامتحانات.',disabled:'متاح في الاختبار المحلي فقط.'}
} as const
function context(path:string|null){return path?.includes('/grammaire')?'grammar':path?.includes('/grundlagen')||path?.includes('/allemand-debutant')?'grundlagen':path?.includes('/woerterbuch')?'dictionary':'general'}
async function send(question:string,lang:Lang,path:string|null){
 question=question.trim().slice(0,4000);if(!question||chat.busy||process.env.NODE_ENV!=='development'||path?.includes('/examens'))return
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
 }catch(e){if(id===generation){const code=e instanceof Error?e.message:'';console.warn('[Pr. Fadwa] question failed',/^[a-z_]+$/.test(code)?code:'unavailable');update({turns:[...chat.turns,{id:++seq,role:'teacher' as const,text:code==='personal_data'?({fr:'Retire les données personnelles (email, téléphone ou clé API) puis réessaie.',de:'Entferne persönliche Daten (E-Mail, Telefonnummer oder API-Schlüssel) und versuche es erneut.',en:'Remove personal data (email, phone number or API key) and try again.',ar:'احذف البيانات الشخصية (البريد أو الهاتف أو مفتاح API) ثم حاول مجددًا.'})[lang]:code==='too_long'?({fr:'Le texte est trop long. Divise-le en plusieurs parties.',de:'Der Text ist zu lang. Teile ihn in Abschnitte.',en:'The text is too long. Split it into sections.',ar:'النص طويل جدًا. قسمه إلى أجزاء.'})[lang]:code==='pilot_limit'||code==='provider_quota'?ui[lang].limit:ui[lang].error,error:true}].slice(-40),busy:false})}}finally{if(active===controller)active=null}
}
export function FadwaMark({talk=false}:{talk?:boolean}){return <svg className={'de39-avatar'+(talk?' talking':'')} viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#efe5d0"/><path d="M9 62c0-14 10-22 23-22s23 8 23 22" fill="#303b48"/><path d="M14 37V23C14 9 24 5 33 5c11 0 19 8 19 22v16l-12-5-22 6Z" fill="#44302a"/><path d="M26 38h12v10l-6 5-6-5Z" fill="#dba98e"/><path d="m17 22 1 10c1 12 8 17 14 17s13-5 14-17l1-11c-8 1-14-3-18-9-4 7-7 9-12 10Z" fill="#f0c4a8"/><path d="M22 27q3-2 6 0m8 0q3-2 6 0" stroke="#6c493d" strokeWidth="1.1" fill="none" strokeLinecap="round"/><g className="de39-eyes" fill="#37343a"><circle cx="25" cy="30" r="1.6"/><circle cx="39" cy="30" r="1.6"/></g><path d="M31 32l-1 5h3" stroke="#c58b73" strokeWidth=".8" fill="none"/><ellipse className="de39-mouth" cx="32" cy="41" rx="4.1" ry="1.4" fill="#9b4d50"/><path d="m25 48 7 5 7-5 5 14H20Z" fill="#fffaf0"/><path d="m20 46 5 2-3 12-9 2m31-16-5 2 3 12 9 2" stroke="#bd9d63" strokeWidth="1.2" fill="none"/></svg>}
// DE48_PR_FADWA — text only; keep the existing authenticated chat endpoint.
function ChatPanel({floating=false,onClose,visible=true}:{floating?:boolean;onClose?:()=>void;visible?:boolean}){
 const lang=useLang(),t=ui[lang],c=useChat(),path=usePathname();const [draft,setDraft]=useState(''),[privacy,setPrivacy]=useState(false);const list=useRef<HTMLDivElement>(null),field=useRef<HTMLTextAreaElement>(null);const exam=!!path?.includes('/examens'),enabled=process.env.NODE_ENV==='development'&&!exam
 const learn={fr:'Ouvrir la leçon',de:'Lektion öffnen',en:'Open the lesson',ar:'افتح الدرس'}[lang];
 const practise={fr:'Puis entraîne-toi dans Meistertraining.',de:'Übe danach im Meistertraining.',en:'Then practise in Meistertraining.',ar:'ثم تدرب في Meistertraining.'}[lang];
 useEffect(()=>{if(list.current)list.current.scrollTop=list.current.scrollHeight},[c.turns,c.busy]);useEffect(()=>{if(floating&&enabled&&visible)field.current?.focus()},[floating,enabled,visible]);
 function submit(e:FormEvent){e.preventDefault();if(enabled&&!c.busy&&draft.trim()){void send(draft,lang,path);setDraft('')}}
 return <section className={'de39-chat de453-chat'+(floating?' de453-pop':'')} dir={lang==='ar'?'rtl':'ltr'} aria-label="Pr. Fadwa"><header className="de39-head de51-chat-head"><div className="de51-portrait" aria-hidden="true"><FadwaPreview mode={c.busy?"thinking":"idle"} portrait/></div><div className="de51-chat-name"><h1>Pr. Fadwa</h1><small className="de51-subtitle">{({fr:"Professeure virtuelle",de:"Virtuelle Deutschlehrerin",en:"Virtual German teacher",ar:"مدرّسة ألمانية افتراضية"})[lang]}</small></div><button type="button" className="de453-icon" aria-label={t.privacy} title={t.privacy} aria-expanded={privacy} onClick={()=>setPrivacy(v=>!v)}><Info size={17}/></button>{onClose&&<button type="button" className="de453-icon" onClick={onClose} aria-label={t.close}><X size={20}/></button>}</header>{privacy&&<div className="de453-privacy">{t.notice}</div>}<div className="de39-turns" ref={list} role="log" aria-live="polite">{!enabled?<p className="de453-empty">{exam?t.exam:t.disabled}</p>:<>{!c.turns.length&&<p className="de453-empty">{t.empty}</p>}{c.turns.map(m=><article key={m.id} className={'de39-message '+m.role+(m.error?' de453-error':'')}><span>{m.text}</span>{m.lesson&&<div className="de48-lesson-ref"><a href={m.lesson.href}>{learn} · {m.lesson.title}</a><small>{practise}</small></div>}</article>)}{c.busy&&<div className="de451-wait" role="status" aria-label="Pr. Fadwa"><span/><span/><span/></div>}</>}</div><form className="de39-form" onSubmit={submit}><textarea ref={field} rows={2} disabled={!enabled} value={draft} onChange={e=>setDraft(e.target.value)} maxLength={4000} placeholder={t.ask} aria-label={t.ask} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.form?.requestSubmit()}}}/><button className="de451-send" type="submit" disabled={!enabled||c.busy||!draft.trim()} aria-label={t.send} title={t.send}><Send size={19}/></button></form></section>
}
export function FadwaPage(){return <main className="de39-page"><ChatPanel/></main>}
// DE50_SHARED_TOOLS_AVATAR: lazy 3D preview; no speech or microphone.
const FadwaPreview=dynamic(()=>import('./LenaAvatar'),{ssr:false,loading:()=> <div className="de50-preview-fallback"><FadwaMark/></div>})
export function FadwaFloating({onSelect,preview=false}:{onSelect?:()=>void;preview?:boolean}={}){
 const path=usePathname(),lang=useLang();const [ready,setReady]=useState(false),[open,setOpen]=useState(false),[permitted,setPermitted]=useState(false);
 const eligible=process.env.NODE_ENV==='development'&&!!path?.startsWith('/espace-etudiant')&&!path.includes('/examens')&&!path.includes('/speaking-training/session');const dedicated=path==='/espace-etudiant/fadwa';
 useEffect(()=>{setReady(true);let alive=true;let check=0;async function authorize(id:string|null){const n=++check;setAccount(id);setPermitted(false);if(!id)return;const {data}=await supabase.from('profiles').select('role').eq('id',id).maybeSingle();if(alive&&n===check)setPermitted(data?.role==='admin')};void supabase.auth.getSession().then(({data})=>{if(alive)void authorize(data.session?.user.id??null)});const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,session)=>{setTimeout(()=>{if(alive)void authorize(session?.user.id??null)},0)});return()=>{alive=false;subscription.unsubscribe();reset();account=null}},[])
 useEffect(()=>{setOpen(false)},[path]);
 useEffect(()=>{if(!open)return;const key=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false)};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[open]);
 useEffect(()=>{const close=()=>setOpen(false);window.addEventListener('de48-open-dictionary',close);return()=>window.removeEventListener('de48-open-dictionary',close)},[]);
 if(!ready||!eligible||!permitted)return null;
 return <><button className="de48-tool-option de50-avatar-option" type="button" onClick={()=>{onSelect?.();if(dedicated){document.querySelector<HTMLTextAreaElement>('.de39-form textarea')?.focus();return}setOpen(v=>!v)}} aria-expanded={open}>{preview&&<FadwaPreview mode="idle"/>}<span className="de50-avatar-label">Pr. Fadwa</span></button>{!dedicated&&open&&createPortal(<div className="de48-chat-root" dir={lang==='ar'?'rtl':'ltr'}><div className="de461-window"><ChatPanel floating visible onClose={()=>setOpen(false)}/></div></div>,document.body)}</>
}

// DE51_HELP_CHAT_PORTRAIT
