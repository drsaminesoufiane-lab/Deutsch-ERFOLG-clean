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
type Turn={id:number;role:'user'|'teacher';text:string;error?:boolean}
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
 question=question.trim().slice(0,600);if(!question||chat.busy||process.env.NODE_ENV!=='development'||path?.includes('/examens'))return
 const previous=chat.turns;const id=++generation;const controller=new AbortController();active=controller
 const last=previous.slice(-2);const history=last.length===2&&last[0].role==='user'&&last[1].role==='teacher'&&!last[1].error?last.map(({role,text})=>({role,text:text.slice(0,1000)})):[]
 update({turns:[...previous,{id:++seq,role:'user',text:question}].slice(-39),busy:true})
 try{
  const {data}=await supabase.auth.getSession();const token=data.session?.access_token;if(!token)throw Error('unauthorized');if(id!==generation)return
  const res=await fetch('/api/fadwa/chat',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},signal:controller.signal,body:JSON.stringify({question,lang,history,context:context(path)})})
  const result=await res.json();if(!res.ok||typeof result.text!=='string')throw Error(result.code||'unavailable')
  if(id===generation)update({turns:[...chat.turns,{id:++seq,role:'teacher',text:result.text}].slice(-40),busy:false})
 }catch(e){if(id===generation){const code=e instanceof Error?e.message:'';console.warn('[Lena] question failed',/^[a-z_]+$/.test(code)?code:'unavailable');update({turns:[...chat.turns,{id:++seq,role:'teacher',text:code==='pilot_limit'||code==='provider_quota'?ui[lang].limit:ui[lang].error,error:true}].slice(-40),busy:false})}}finally{if(active===controller)active=null}
}
export function FadwaMark({talk=false}:{talk?:boolean}){return <svg className={'de39-avatar'+(talk?' talking':'')} viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#efe5d0"/><path d="M9 62c0-14 10-22 23-22s23 8 23 22" fill="#303b48"/><path d="M14 37V23C14 9 24 5 33 5c11 0 19 8 19 22v16l-12-5-22 6Z" fill="#44302a"/><path d="M26 38h12v10l-6 5-6-5Z" fill="#dba98e"/><path d="m17 22 1 10c1 12 8 17 14 17s13-5 14-17l1-11c-8 1-14-3-18-9-4 7-7 9-12 10Z" fill="#f0c4a8"/><path d="M22 27q3-2 6 0m8 0q3-2 6 0" stroke="#6c493d" strokeWidth="1.1" fill="none" strokeLinecap="round"/><g className="de39-eyes" fill="#37343a"><circle cx="25" cy="30" r="1.6"/><circle cx="39" cy="30" r="1.6"/></g><path d="M31 32l-1 5h3" stroke="#c58b73" strokeWidth=".8" fill="none"/><ellipse className="de39-mouth" cx="32" cy="41" rx="4.1" ry="1.4" fill="#9b4d50"/><path d="m25 48 7 5 7-5 5 14H20Z" fill="#fffaf0"/><path d="m20 46 5 2-3 12-9 2m31-16-5 2 3 12 9 2" stroke="#bd9d63" strokeWidth="1.2" fill="none"/></svg>}
function ChatPanel({floating=false,onClose}:{floating?:boolean;onClose?:()=>void}){
 const lang=useLang(),t=ui[lang],c=useChat(),path=usePathname();const [draft,setDraft]=useState(''),[privacy,setPrivacy]=useState(false);const list=useRef<HTMLDivElement>(null),field=useRef<HTMLTextAreaElement>(null);const exam=!!path?.includes('/examens'),enabled=process.env.NODE_ENV==='development'&&!exam
 useEffect(()=>{if(list.current)list.current.scrollTop=list.current.scrollHeight},[c.turns,c.busy]);useEffect(()=>{if(floating&&enabled)field.current?.focus()},[floating,enabled]);
 function submit(e:FormEvent){e.preventDefault();if(enabled&&!c.busy&&draft.trim()){void send(draft,lang,path);setDraft('')}}
 return <section className={'de39-chat de453-chat'+(floating?' de453-pop':'')} dir={lang==='ar'?'rtl':'ltr'} aria-label="Lena"><header className="de39-head"><FadwaMark/><div><h1>Lena</h1></div><button type="button" className="de453-icon" aria-label={t.privacy} title={t.privacy} aria-expanded={privacy} onClick={()=>setPrivacy(v=>!v)}><Info size={17}/></button>{onClose&&<button type="button" className="de453-icon" onClick={onClose} aria-label={t.close}><X size={20}/></button>}</header>{privacy&&<div className="de453-privacy">{t.notice}</div>}<div className="de39-turns" ref={list} role="log" aria-live="polite">{!enabled?<p className="de453-empty">{exam?t.exam:t.disabled}</p>:<>{!c.turns.length&&<p className="de453-empty">{t.empty}</p>}{c.turns.map(m=><article key={m.id} className={'de39-message '+m.role+(m.error?' de453-error':'')}>{m.text}</article>)}{c.busy&&<div className="de451-wait" role="status" aria-label="Lena"><span/><span/><span/></div>}</>}</div><form className="de39-form" onSubmit={submit}><textarea ref={field} rows={2} disabled={!enabled} value={draft} onChange={e=>setDraft(e.target.value)} maxLength={600} placeholder={t.ask} aria-label={t.ask} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.form?.requestSubmit()}}}/><button className="de451-send" type="submit" disabled={!enabled||c.busy||!draft.trim()} aria-label={t.send} title={t.send}><Send size={19}/></button></form></section>
}
export function FadwaPage(){return <main className="de39-page"><ChatPanel/></main>}
function findTitle(){
 const norm=(s:string)=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase()
 const headings=Array.from(document.querySelectorAll<HTMLElement>('h1,h2,[role="heading"]')).filter(el=>!el.closest('.de453-chat,.student-sidebar')&&el.getClientRects().length>0&&el.getBoundingClientRect().top<350)
 const labels=['allemand debutant','deutsch fur anfanger','german for beginners','الالمانية للمبتدئين','الألمانية للمبتدئين']
 const match=headings.find(el=>labels.some(label=>norm(el.textContent||'').startsWith(norm(label))))
 return match||headings.find(el=>el.tagName==='H1'&&!!el.closest('main,header'))||headings.find(el=>el.tagName==='H1')||null
}
export function FadwaFloating(){
 const path=usePathname(),lang=useLang();const [ready,setReady]=useState(false),[open,setOpen]=useState(false),[anchor,setAnchor]=useState<HTMLElement|null>(null),[position,setPosition]=useState({top:78,left:12});const trigger=useRef<HTMLButtonElement>(null)
 useEffect(()=>{setReady(true);let alive=true;void supabase.auth.getSession().then(({data})=>{if(alive)setAccount(data.session?.user.id??null)});const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,session)=>{if(alive)setAccount(session?.user.id??null)});return()=>{alive=false;subscription.unsubscribe();reset();account=null}},[])
 useEffect(()=>{setOpen(false)},[path]);
 useEffect(()=>{if(!ready||!path?.startsWith('/espace-etudiant')||path.includes('/examens')||path==='/espace-etudiant/fadwa')return;const host=document.createElement('span');host.className='de453-anchor';let frame=0;function mount(){const target=findTitle();if(target){if(host.parentElement!==target){host.remove();target.appendChild(host)}host.classList.remove('de453-fallback')}else{if(host.parentElement!==document.body){host.remove();document.body.appendChild(host)}host.classList.add('de453-fallback')}}function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;mount()})}mount();setAnchor(host);const obs=new MutationObserver(schedule);obs.observe(document.body,{childList:true,subtree:true});window.addEventListener('resize',schedule);return()=>{obs.disconnect();cancelAnimationFrame(frame);window.removeEventListener('resize',schedule);host.remove();setAnchor(null)}},[ready,path]);
 useEffect(()=>{if(!open)return;const measure=()=>{const r=trigger.current?.getBoundingClientRect();if(!r)return;const w=Math.min(440,window.innerWidth-24);setPosition({top:Math.max(12,Math.min(r.bottom+10,window.innerHeight-250)),left:Math.max(12,Math.min(lang==='ar'?r.left:r.right-w,window.innerWidth-w-12))})};measure();window.addEventListener('resize',measure);window.addEventListener('scroll',measure,true);const key=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false)};window.addEventListener('keydown',key);return()=>{window.removeEventListener('resize',measure);window.removeEventListener('scroll',measure,true);window.removeEventListener('keydown',key)}},[open,lang]);
 if(!ready||!anchor||!path?.startsWith('/espace-etudiant')||path.includes('/examens')||path==='/espace-etudiant/fadwa')return null
 return <>{createPortal(<button ref={trigger} type="button" className="de453-trigger" onClick={()=>setOpen(v=>!v)} aria-label="Lena" aria-expanded={open}><FadwaMark/><span>Lena</span></button>,anchor)}{open&&createPortal(<div className="de453-window" style={{top:position.top,left:position.left,maxHeight:`calc(100dvh - ${position.top+12}px)`}}><ChatPanel floating onClose={()=>{setOpen(false);trigger.current?.focus()}}/></div>,document.body)}</>
}
