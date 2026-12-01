'use client'
import {useEffect,useMemo,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {usePathname} from 'next/navigation'
import Link from 'next/link'
import {useLanguage} from '@/contexts/LanguageContext'
import {BookOpen, Search, X, Volume2} from 'lucide-react'
import type {Word} from '@/app/espace-etudiant/apprentissage/woerterbuch-b1/vocabulary'
import {loadDictionary,translation,type DictLanguage,type buildIndex} from '@/lib/quickDictionary'
import styles from './GlobalDictionary.module.css'
const labels={
 fr:{title:'Dictionnaire rapide',search:'Mot en allemand, français, anglais ou arabe',empty:'Saisis un mot ou une expression.',none:'Aucun résultat dans le dictionnaire.',missing:'Traduction non disponible dans cette langue.',wait:'Chargement du dictionnaire…',error:'Dictionnaire indisponible. Réessaie.',full:'Ouvrir le dictionnaire complet',hover:'Traduction au survol / au toucher',paused:'Survol suspendu pendant les examens et conversations IA.',close:'Fermer',listen:'Écouter',retry:'Réessayer'},
 de:{title:'Schnellwörterbuch',search:'Wort auf Deutsch, Französisch, Englisch oder Arabisch',empty:'Gib ein Wort oder einen Ausdruck ein.',none:'Kein Eintrag gefunden.',missing:'Keine deutsche Definition verfügbar.',wait:'Wörterbuch wird geladen…',error:'Wörterbuch nicht verfügbar. Versuche es erneut.',full:'Ganzes Wörterbuch öffnen',hover:'Übersetzung bei Mauszeiger / Berührung',paused:'Während Prüfungen und KI-Gesprächen pausiert.',close:'Schließen',listen:'Anhören',retry:'Erneut versuchen'},
 en:{title:'Quick dictionary',search:'Word in German, French, English or Arabic',empty:'Enter a word or expression.',none:'No dictionary entry found.',missing:'Translation unavailable in this language.',wait:'Loading dictionary…',error:'Dictionary unavailable. Try again.',full:'Open full dictionary',hover:'Hover / tap translation',paused:'Hover paused during exams and AI conversations.',close:'Close',listen:'Listen',retry:'Retry'},
 ar:{title:'القاموس السريع',search:'كلمة بالألمانية أو الفرنسية أو الإنجليزية أو العربية',empty:'أدخل كلمة أو عبارة.',none:'لم يتم العثور على الكلمة في القاموس.',missing:'الترجمة غير متوفرة بهذه اللغة.',wait:'جارٍ تحميل القاموس…',error:'القاموس غير متاح. حاول مرة أخرى.',full:'فتح القاموس الكامل',hover:'الترجمة عند تمرير المؤشر أو اللمس',paused:'يتوقف التمرير أثناء الامتحانات والمحادثات الذكية.',close:'إغلاق',listen:'استمع',retry:'إعادة المحاولة'}
} as const
const ignored='[data-de-quick-dictionary], a, button, input, textarea, select, option, [contenteditable]:not([contenteditable="false"]), [role="button"], [role="link"], [role="option"], [role="textbox"], [data-no-dictionary], code, pre, script, style, svg, [aria-hidden="true"]'
type Hit={term:string,rect:DOMRect}
type Tip=Hit&{entries:Word[],lang:DictLanguage}
// Read a native text position without wrapping or changing any React-rendered text.
function wordAt(x:number,y:number,target:EventTarget|null):Hit|null{
 if(!(target instanceof Element)||target.closest(ignored))return null
 const local=target.closest('[lang]'); if(local&&local!==document.documentElement&&local!==document.body&&!/^de(?:-|$)/i.test(local.getAttribute('lang')||''))return null
 const d=document as Document & {caretPositionFromPoint?:(x:number,y:number)=>{offsetNode:Node,offset:number}|null;caretRangeFromPoint?:(x:number,y:number)=>Range|null}
 let node:Node|null=null,offset=0
 const pos=d.caretPositionFromPoint?.(x,y)
 if(pos){node=pos.offsetNode;offset=pos.offset}else{const r=d.caretRangeFromPoint?.(x,y);if(r){node=r.startContainer;offset=r.startOffset}}
 if(!node||node.nodeType!==Node.TEXT_NODE||!node.parentElement||!(target.contains(node.parentElement)||node.parentElement.contains(target))||node.parentElement.closest(ignored))return null
 const text=node.textContent||''; const start=Math.max(0,offset-64),end=Math.min(text.length,offset+64)
 const regex=/[A-Za-zÄÖÜäöüßẞ]+(?:[-’'][A-Za-zÄÖÜäöüßẞ]+)*/g
 for(const m of text.slice(start,end).matchAll(regex)){
  const i=start+(m.index||0),j=i+m[0].length
  if(offset<i||offset>j||m[0].length<2)continue
  const r=document.createRange();r.setStart(node,i);r.setEnd(node,j)
  const rect=Array.from(r.getClientRects()).find(v=>x>=v.left-1&&x<=v.right+1&&y>=v.top&&y<=v.bottom)
  if(rect)return {term:m[0],rect}
 }
 return null
}
function say(s:string){if(typeof window.speechSynthesis==='undefined')return; const u=new SpeechSynthesisUtterance(s);u.lang='de-DE';window.speechSynthesis.speak(u)}
export default function GlobalDictionary(){
 const {language}=useLanguage() as {language?:DictLanguage}; const lang:DictLanguage=language&&language in labels?language:'de';const t=labels[lang]
 const path=usePathname()||''
 const paused=/\/espace-etudiant\/(examens(?:\/|$)|speaking-training\/session(?:\/|$)|apprentissage\/grundlagen\/coach(?:\/|$))/.test(path)
 const [mounted,setMounted]=useState(false),[opened,setOpened]=useState(false),[hover,setHover]=useState(true),[query,setQuery]=useState(''),[index,setIndex]=useState<ReturnType<typeof buildIndex>|null>(null),[failed,setFailed]=useState(false),[tip,setTip]=useState<Tip|null>(null)
 const input=useRef<HTMLInputElement>(null),button=useRef<HTMLButtonElement>(null)
 const dock=useRef<HTMLDivElement>(null)
 useEffect(()=>{setMounted(true);try{setHover(localStorage.getItem('de-quick-dictionary-hover')!=='off')}catch{}},[])
 // Align the dictionary to the existing student language trigger, including RTL.
 useEffect(()=>{
  if(!mounted||!dock.current)return
  const root=dock.current
  const tools=document.querySelector('.de-floating-tools')
  const trigger=tools?.querySelector('.language-switcher-trigger')
  if(!tools||!trigger)return
  let frame=0
  const update=()=>{
   const a=trigger.getBoundingClientRect(), b=button.current?.getBoundingClientRect()
   if(!a.width||!a.height||!b?.width)return
   const vw=document.documentElement.clientWidth, vh=window.innerHeight
   const left=Math.max(8,Math.min(vw-b.width-8,a.left+(a.width-b.width)/2))
   let top=a.top-10-b.height
   // Clear the existing subscription card and the expanded language menu.
   for(const el of tools.querySelectorAll('.de-subscription-offer, .language-switcher-menu')){
    const r=el.getBoundingClientRect()
    if(r.width&&r.height&&r.left<left+b.width&&r.right>left&&r.top<top+b.height&&r.bottom>top)top=Math.min(top,r.top-10-b.height)
   }
   top=Math.max(8,top)
   const panelBottom=top>=250?vh-top+10:12
   root.style.setProperty('--gd-launch-edge',`${lang==='ar'?left:vw-left-b.width}px`)
   root.style.setProperty('--gd-launch-bottom',`${Math.max(8,vh-top-b.height)}px`)
   root.style.setProperty('--gd-panel-edge',`${Math.max(8,lang==='ar'?a.left:vw-a.right)}px`)
   root.style.setProperty('--gd-panel-bottom',`${panelBottom}px`)
  }
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update)}
  update()
  const ro=typeof ResizeObserver==='undefined'?null:new ResizeObserver(schedule)
  ro?.observe(tools);ro?.observe(trigger);if(button.current)ro?.observe(button.current)
  const mo=new MutationObserver(schedule);mo.observe(tools,{childList:true,subtree:true,attributes:true,attributeFilter:['class','aria-expanded','dir']})
  window.addEventListener('resize',schedule);window.visualViewport?.addEventListener('resize',schedule)
  return()=>{cancelAnimationFrame(frame);ro?.disconnect();mo.disconnect();window.removeEventListener('resize',schedule);window.visualViewport?.removeEventListener('resize',schedule)}
 },[mounted,path,lang])
 useEffect(()=>{setTip(null);setOpened(false)},[path])
 useEffect(()=>{setTip(null)},[lang])
 useEffect(()=>{if(opened)input.current?.focus()},[opened])
 useEffect(()=>{if(!opened||index)return;let live=true;setFailed(false);loadDictionary().then(v=>{if(live)setIndex(v)}).catch(()=>{if(live)setFailed(true)});return()=>{live=false}},[opened,index])
 const matches=useMemo(()=>index?.search(query,lang)||[],[index,query,lang])
 useEffect(()=>{
  if(!mounted||!hover||opened||paused){setTip(null);return}
  let timer:ReturnType<typeof setTimeout>|undefined, expiry:ReturnType<typeof setTimeout>|undefined,version=0,last='', touch:{x:number,y:number}|null=null
  const clear=()=>{version++;clearTimeout(timer);clearTimeout(expiry);last='';setTip(null)}
  const lookup=(hit:Hit,delay:number)=>{
   const id=++version;clearTimeout(timer);clearTimeout(expiry)
   timer=setTimeout(()=>{loadDictionary().then(db=>{if(id!==version)return;const entries=db.lookup(hit.term,lang).filter(w=>translation(w,lang));setTip(entries.length?{...hit,entries:entries.slice(0,3),lang}:null);if(delay===0)expiry=setTimeout(clear,5000)}).catch(()=>{if(id===version)setTip(null)})},delay)
  }
  const move=(e:PointerEvent)=>{
   if(e.pointerType!=='mouse'||e.buttons)return
   if(window.getSelection()?.toString()){clear();return}
   const h=wordAt(e.clientX,e.clientY,e.target);if(!h){if(last)clear();return}
   const key=h.term+'|'+Math.round(h.rect.x)+'|'+Math.round(h.rect.y);if(last===key)return
   last=key;setTip(null);lookup(h,420)
  }
  const down=(e:PointerEvent)=>{clear();touch=e.pointerType==='touch'?{x:e.clientX,y:e.clientY}:null}
  const up=(e:PointerEvent)=>{const p=touch;touch=null;if(!p||e.pointerType!=='touch'||Math.hypot(p.x-e.clientX,p.y-e.clientY)>12)return;const h=wordAt(e.clientX,e.clientY,e.target);if(h)lookup(h,0)}
  const cancel=()=>{touch=null;clear()}
  document.addEventListener('pointermove',move,{passive:true});document.addEventListener('pointerdown',down,{passive:true});document.addEventListener('pointerup',up,{passive:true});document.addEventListener('pointercancel',cancel);document.addEventListener('scroll',clear,true);window.addEventListener('resize',clear);window.addEventListener('blur',clear)
  return()=>{version++;clearTimeout(timer);clearTimeout(expiry);document.removeEventListener('pointermove',move);document.removeEventListener('pointerdown',down);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',cancel);document.removeEventListener('scroll',clear,true);window.removeEventListener('resize',clear);window.removeEventListener('blur',clear)}
 },[mounted,hover,opened,paused,lang,path])
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setTip(null);if(opened){setOpened(false);button.current?.focus()}}};document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key)},[opened])
 function open(){const selected=window.getSelection()?.toString().trim();if(selected&&selected.length<=90)setQuery(selected);setTip(null);setOpened(v=>!v)}
 function toggle(v:boolean){setHover(v);try{localStorage.setItem('de-quick-dictionary-hover',v?'on':'off')}catch{}}
 if(!mounted)return null
 const tipWidth=Math.min(320,window.innerWidth-24)
 return createPortal(<div ref={dock} data-de-quick-dictionary className={styles.root} dir={lang==='ar'?'rtl':'ltr'}>
  {tip&&tip.lang===lang&&!opened&&<div className={styles.tip} role="tooltip" style={{width:tipWidth,left:Math.max(12,Math.min(tip.rect.left,window.innerWidth-tipWidth-12)),...(tip.rect.top>180?{bottom:window.innerHeight-tip.rect.top+8}:{top:tip.rect.bottom+8})}}>
    <strong dir="ltr">{tip.term}</strong>{tip.entries.map((w,i)=><div key={w.id+'-'+i}><span dir="ltr" className={styles.lemma}>{w.de}</span><span>{translation(w,lang)}</span></div>)}
  </div>}
  <button type="button" ref={button} className={styles.launch} aria-label={t.title} title={t.title} aria-expanded={opened} onClick={open}><BookOpen size={22}/></button>
  {opened&&<section role="dialog" aria-label={t.title} className={styles.panel}>
    <header className={styles.header}><BookOpen size={22}/><strong>{t.title}</strong><span className={styles.badge}>{lang.toUpperCase()}</span><button type="button" className={styles.icon} title={t.close} aria-label={t.close} onClick={()=>{setOpened(false);button.current?.focus()}}><X size={20}/></button></header>
    <div className={styles.search}><Search size={19}/><input ref={input} aria-label={t.search} placeholder={t.search} value={query} maxLength={90} onChange={e=>setQuery(e.target.value)}/></div>
    <label className={styles.setting}><input type="checkbox" checked={hover} onChange={e=>toggle(e.target.checked)}/>{t.hover}</label>
    {paused&&<p className={styles.notice}>{t.paused}</p>}
    <div className={styles.results} aria-live="polite">
      {failed?<div className={styles.notice}>{t.error} <button type="button" onClick={()=>{setFailed(false);loadDictionary().then(setIndex).catch(()=>setFailed(true))}}>{t.retry}</button></div>:!index?<p className={styles.notice}>{t.wait}</p>:!query.trim()?<p className={styles.notice}>{t.empty}</p>:!matches.length?<p className={styles.notice}>{t.none}</p>:matches.map((w,i)=><article key={w.id+'-'+i} className={styles.entry}>
        <div className={styles.word}><strong dir="ltr">{w.de}</strong><small>{w.level||''}</small>{!paused&&<button type="button" className={styles.icon} title={t.listen} aria-label={t.listen} onClick={()=>say(w.de)}><Volume2 size={18}/></button>}</div>
        <p>{translation(w,lang)||t.missing}</p>{w.plural&&<small dir="ltr">Plural: {w.plural}</small>}{w.example&&<p className={styles.example} dir="ltr">{w.example}</p>}
      </article>)}
    </div>
    <Link className={styles.full} href="/espace-etudiant/apprentissage/woerterbuch-b1" onClick={()=>setOpened(false)}>{t.full}</Link>
  </section>}
 </div>,document.body)
}
