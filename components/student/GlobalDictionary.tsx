'use client'
import {FadwaFloating} from '@/components/student/fadwa/Fadwa'
import {speakFadwa} from '@/lib/fadwa/voice'
import {useEffect,useMemo,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {usePathname} from 'next/navigation'
import Link from 'next/link'
import {useLanguage} from '@/contexts/LanguageContext'
import {Search, X, Volume2} from 'lucide-react'
import type {Word} from '@/app/espace-etudiant/apprentissage/woerterbuch-b1/vocabulary'
import {loadDictionary,translation,type DictLanguage,type buildIndex} from '@/lib/quickDictionary'
import styles from './GlobalDictionary.module.css'
const labels={
 fr:{title:'Dictionnaire',search:'Mot en allemand, français, anglais ou arabe',empty:'Saisis un mot ou une expression.',none:'Aucun résultat dans le dictionnaire.',missing:'Traduction non disponible dans cette langue.',wait:'Chargement du dictionnaire…',error:'Dictionnaire indisponible. Réessaie.',full:'Ouvrir le dictionnaire complet',hover:'Traduction au survol / au toucher',paused:'Survol suspendu pendant les examens et conversations IA.',close:'Fermer',listen:'Écouter',retry:'Réessayer'},
 de:{title:'Wörterbuch',search:'Wort auf Deutsch, Französisch, Englisch oder Arabisch',empty:'Gib ein Wort oder einen Ausdruck ein.',none:'Kein Eintrag gefunden.',missing:'Keine deutsche Definition verfügbar.',wait:'Wörterbuch wird geladen…',error:'Wörterbuch nicht verfügbar. Versuche es erneut.',full:'Ganzes Wörterbuch öffnen',hover:'Übersetzung bei Mauszeiger / Berührung',paused:'Während Prüfungen und KI-Gesprächen pausiert.',close:'Schließen',listen:'Anhören',retry:'Erneut versuchen'},
 en:{title:'Dictionary',search:'Word in German, French, English or Arabic',empty:'Enter a word or expression.',none:'No dictionary entry found.',missing:'Translation unavailable in this language.',wait:'Loading dictionary…',error:'Dictionary unavailable. Try again.',full:'Open full dictionary',hover:'Hover / tap translation',paused:'Hover paused during exams and AI conversations.',close:'Close',listen:'Listen',retry:'Retry'},
 ar:{title:'القاموس',search:'كلمة بالألمانية أو الفرنسية أو الإنجليزية أو العربية',empty:'أدخل كلمة أو عبارة.',none:'لم يتم العثور على الكلمة في القاموس.',missing:'الترجمة غير متوفرة بهذه اللغة.',wait:'جارٍ تحميل القاموس…',error:'القاموس غير متاح. حاول مرة أخرى.',full:'فتح القاموس الكامل',hover:'الترجمة عند تمرير المؤشر أو اللمس',paused:'يتوقف التمرير أثناء الامتحانات والمحادثات الذكية.',close:'إغلاق',listen:'استمع',retry:'إعادة المحاولة'}
} as const
// DE_DICTIONARY_PREMIUM_V31
const detailLabels={
 fr:{clear:'Effacer la recherche',back:'Retour aux résultats',entry:'Fiche du mot',meaning:'Traduction',definition:'Définition allemande',grammar:'Grammaire',forms:'Formes',plural:'Pluriel',example:'Exemple',article:'Article',open:'Voir la fiche'},
 de:{clear:'Suche löschen',back:'Zurück zu den Ergebnissen',entry:'Worteintrag',meaning:'Bedeutung',definition:'Definition',grammar:'Grammatik',forms:'Formen',plural:'Plural',example:'Beispiel',article:'Artikel',open:'Eintrag öffnen'},
 en:{clear:'Clear search',back:'Back to results',entry:'Word entry',meaning:'Translation',definition:'German definition',grammar:'Grammar',forms:'Forms',plural:'Plural',example:'Example',article:'Article',open:'View entry'},
 ar:{clear:'مسح البحث',back:'العودة إلى النتائج',entry:'بطاقة الكلمة',meaning:'الترجمة',definition:'التعريف بالألمانية',grammar:'القواعد',forms:'الصيغ',plural:'الجمع',example:'مثال',article:'أداة التعريف',open:'عرض البطاقة'}
} as const
// DE_DICTIONARY_LAUNCH_V34
const guideLabels = {
 fr:{title:'Besoin d’un mot ?',body:'Survolez un mot allemand ou ouvrez le dictionnaire. Sur mobile, touchez le mot.'},
 de:{title:'Ein Wort gesucht?',body:'Fahre mit der Maus über ein deutsches Wort oder öffne das Wörterbuch. Mobil: antippen.'},
 en:{title:'Need a word?',body:'Hover over a German word or open the dictionary. On mobile, tap the word.'},
 ar:{title:'تبحث عن كلمة؟',body:'مرّر المؤشر فوق كلمة ألمانية أو افتح القاموس. على الهاتف، المس الكلمة.'}
} as const
function DictionaryMark(){
 return <svg className={styles.mark} viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false">
   <path d="M20 10.5C15.8 6.8 9.5 6.7 5 8.5v22c5-1.8 10.8-1.3 15 2.2 4.2-3.5 10-4 15-2.2v-22c-4.5-1.8-10.8-1.7-15 2Z" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round"/>
   <path d="M20 10.5v22.2M9 12.7c2.5-.5 5-.1 7.4 1M9 26.2c2.6-.5 5 .1 7.4 1.3M23.7 13.7c2.4-1.1 4.9-1.5 7.3-1" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity=".7"/>
   <path d="m23.5 18 1.8 6 2-4 2 4 1.9-6" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round"/>
   <path d="M9.5 18.4h6M9.5 21.8h5.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
 </svg>
}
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
function say(s:string){speakFadwa(s,{rate:.85})}
export default function GlobalDictionary(){
 const {language}=useLanguage() as {language?:DictLanguage}; const lang:DictLanguage=language&&language in labels?language:'de';const t=labels[lang];const d=detailLabels[lang]
 const path=usePathname()||''
 const paused=!path.startsWith('/espace-etudiant/examens/session/training/') && /\/espace-etudiant\/(examens(?:\/|$)|speaking-training\/session(?:\/|$)|apprentissage\/grundlagen\/coach(?:\/|$))/.test(path)
 const [toolsOpen,setToolsOpen]=useState(false)
 useEffect(()=>{setToolsOpen(false)},[path])
 useEffect(()=>{if(!toolsOpen)return;const outside=(e:PointerEvent)=>{if(e.target instanceof Element&&!e.target.closest('.de48-tools'))setToolsOpen(false)};const key=(e:KeyboardEvent)=>{if(e.key==='Escape')setToolsOpen(false)};document.addEventListener('pointerdown',outside);document.addEventListener('keydown',key);return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key)}},[toolsOpen])
 const [mounted,setMounted]=useState(false),[opened,setOpened]=useState(false),[hover,setHover]=useState(true),[query,setQuery]=useState(''),[index,setIndex]=useState<ReturnType<typeof buildIndex>|null>(null),[failed,setFailed]=useState(false),[tip,setTip]=useState<Tip|null>(null)
 const [selected,setSelected]=useState<Word|null>(null)
 const resultsRef=useRef<HTMLDivElement>(null)
 useEffect(()=>{setSelected(null)},[query,path,opened])
 useEffect(()=>{if(resultsRef.current)resultsRef.current.scrollTop=0},[selected,query])
 const input=useRef<HTMLInputElement>(null),button=useRef<HTMLButtonElement>(null)
 const dock=useRef<HTMLDivElement>(null)
 const [guide,setGuide]=useState(false)
 const guideSeen=useRef(false)
 useEffect(()=>{
   if(!mounted||paused||opened||!path.startsWith('/espace-etudiant/apprentissage'))return
   if(guideSeen.current)return
   try{if(localStorage.getItem('de-quick-dictionary-guide-v34')==='seen'){guideSeen.current=true;return}}catch{}
   const timer=window.setTimeout(()=>{
     guideSeen.current=true
     try{localStorage.setItem('de-quick-dictionary-guide-v34','seen')}catch{}
     setGuide(true)
   },1700)
   return()=>window.clearTimeout(timer)
 },[mounted,paused,opened,path])
 useEffect(()=>{if(!guide)return;const timer=window.setTimeout(()=>setGuide(false),9000);return()=>window.clearTimeout(timer)},[guide])
 useEffect(()=>{setGuide(false)},[path,opened,paused])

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
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setTip(null);if(opened){if(selected){setSelected(null);input.current?.focus()}else{setOpened(false);button.current?.focus()}}}};document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key)},[opened,selected])
 function open(){const selected=window.getSelection()?.toString().trim();if(selected&&selected.length<=90)setQuery(selected);setTip(null);setOpened(v=>!v)}
 function toggle(v:boolean){setHover(v);try{localStorage.setItem('de-quick-dictionary-hover',v?'on':'off')}catch{}}
 if(!mounted)return null
 const tipWidth=Math.min(320,window.innerWidth-24)
 return createPortal(<div ref={dock} data-de-quick-dictionary className={styles.root} dir={lang==='ar'?'rtl':'ltr'}>
  {tip&&tip.lang===lang&&!opened&&<div className={styles.tip} role="tooltip" style={{width:tipWidth,left:Math.max(12,Math.min(tip.rect.left,window.innerWidth-tipWidth-12)),...(tip.rect.top>180?{bottom:window.innerHeight-tip.rect.top+8}:{top:tip.rect.bottom+8})}}>
    <strong dir="ltr">{tip.term}</strong>{tip.entries.map((w,i)=><div key={w.id+'-'+i}><span dir="ltr" className={styles.lemma}>{w.de}</span><span>{translation(w,lang)}</span></div>)}
  </div>}
  {guide&&!opened&&!paused&&!tip&&<aside className={styles.guide} role="status">
    <div className={styles.guideCopy}><strong>{guideLabels[lang].title}</strong><p>{guideLabels[lang].body}</p></div>
    <button type="button" className={styles.guideClose} title={t.close} aria-label={t.close} onClick={()=>setGuide(false)}><X size={14}/></button>
  </aside>}
  {tip&&tip.lang===lang&&!opened&&<span aria-hidden="true" className={styles.wordMarker} style={{left:tip.rect.left,top:tip.rect.bottom-1,width:tip.rect.width}}/>}
  <div className="de48-tools" onPointerEnter={e=>{if(e.pointerType==='mouse')setToolsOpen(true)}} onPointerLeave={e=>{if(e.pointerType==='mouse')setToolsOpen(false)}} onBlur={e=>{if(e.relatedTarget instanceof Node&&!e.currentTarget.contains(e.relatedTarget))setToolsOpen(false)}}><button type="button" ref={button} className={styles.launch+" de51-help-launch"} aria-label={({fr:"Aide",de:"Hilfe",en:"Help",ar:"مساعدة"})[lang]} title={({fr:"Aide",de:"Hilfe",en:"Help",ar:"مساعدة"})[lang]} aria-expanded={toolsOpen} onClick={e=>{if(e.detail!==0&&window.matchMedia('(hover: hover) and (pointer: fine)').matches)setToolsOpen(true);else setToolsOpen(v=>!v)}}><svg className="de51-help-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5"/><path d="M9.6 9.1a2.5 2.5 0 0 1 5 .1c0 1.7-2.6 2.1-2.6 3.7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/><circle cx="12" cy="16" r=".95" fill="currentColor"/></svg><span>{({fr:"Aide",de:"Hilfe",en:"Help",ar:"مساعدة"})[lang]}</span></button><div className="de48-tool-list" hidden={!toolsOpen}><FadwaFloating preview={toolsOpen} onSelect={()=>{setOpened(false);setTip(null);setToolsOpen(false)}}/><button type="button" className="de48-tool-option" onClick={()=>{window.dispatchEvent(new Event('de48-open-dictionary'));setToolsOpen(false);open()}}><span className="de50-dictionary-mark" aria-hidden="true"><DictionaryMark/></span><span>Wörterbuch</span></button></div></div>
  {opened&&<section role="dialog" aria-label={t.title} className={styles.panel}>
    <header className={styles.header}><DictionaryMark/><strong>{t.title}</strong><span className={styles.badge}>{lang.toUpperCase()}</span><button type="button" className={styles.icon} title={t.close} aria-label={t.close} onClick={()=>{setOpened(false);button.current?.focus()}}><X size={20}/></button></header>
    <div className={styles.search}><Search size={19}/><input ref={input} aria-label={t.search} placeholder={t.search} value={query} maxLength={90} onChange={e=>{setSelected(null);setQuery(e.target.value)}}/>{query.length>0&&<button type="button" className={styles.clear} aria-label={d.clear} title={d.clear} onClick={()=>{setQuery('');setSelected(null);input.current?.focus()}}><X size={17}/></button>}</div>
    <label className={styles.setting}><input type="checkbox" checked={hover} onChange={e=>toggle(e.target.checked)}/>{t.hover}</label>
    {paused&&<p className={styles.notice}>{t.paused}</p>}
    <div ref={resultsRef} className={styles.results} aria-live="polite">
      {selected?<article className={styles.detail}>
        <button type="button" className={styles.back} onClick={()=>{setSelected(null);input.current?.focus()}}><span aria-hidden="true">{lang==='ar'?'→':'←'}</span>{d.back}</button>
        <div className={styles.detailHero}>
          <span className={styles.eyebrow}>{d.entry}</span>
          <div className={styles.detailTop}><h2 lang="de" dir="ltr">{selected.de}</h2>{!paused&&<button type="button" className={styles.sound} title={t.listen} aria-label={t.listen} onClick={()=>say(selected.de)}><Volume2 size={21}/></button>}</div>
          <div className={styles.tags}>{selected.level&&<span>{selected.level}</span>}{selected.article&&<span lang="de" dir="ltr">{selected.article}</span>}{selected.category&&<span>{selected.category}</span>}</div>
        </div>
        <div className={styles.detailBody}>
          <div className={styles.meaning}><small>{d.meaning}</small><p>{translation(selected,lang)||t.missing}</p></div>
          {selected.definitionDe&&lang!=='de'&&<div className={styles.section}><h3>{d.definition}</h3><p lang="de" dir="ltr">{selected.definitionDe}</p></div>}
          {(selected.article||selected.plural||selected.grammar||selected.forms||selected.explanation?.[lang])&&<div className={styles.section}><h3>{d.grammar}</h3>{selected.article&&<p><b>{d.article} : </b><span lang="de" dir="ltr">{selected.article}</span></p>}{selected.plural&&<p><b>{d.plural} : </b><span lang="de" dir="ltr">{selected.plural}</span></p>}{selected.forms&&<p><b>{d.forms} : </b><span lang="de" dir="ltr">{selected.forms}</span></p>}{selected.grammar&&<p>{selected.grammar}</p>}{selected.explanation?.[lang]&&selected.explanation[lang]!==selected.grammar&&<p>{selected.explanation[lang]}</p>}</div>}
          {selected.example&&<div className={styles.exampleBox}><h3>{d.example}</h3><p lang="de" dir="ltr">{selected.example}</p>{lang!=='de'&&(lang==='fr'?selected.exampleFr:lang==='ar'?selected.exampleAr:selected.exampleEn)&&<p className={styles.exampleTranslation}>{lang==='fr'?selected.exampleFr:lang==='ar'?selected.exampleAr:selected.exampleEn}</p>}</div>}
        </div>
      </article>:failed?<div className={styles.notice}>{t.error} <button type="button" onClick={()=>{setFailed(false);loadDictionary().then(setIndex).catch(()=>setFailed(true))}}>{t.retry}</button></div>:!index?<p className={styles.notice}>{t.wait}</p>:!query.trim()?<p className={styles.notice}>{t.empty}</p>:!matches.length?<p className={styles.notice}>{t.none}</p>:matches.map((w,i)=><article key={w.id+'-'+i} className={styles.entry}>
        <button type="button" className={styles.resultButton} aria-label={`${d.open}: ${w.de}`} onClick={()=>setSelected(w)}>
          <span className={styles.resultMain}><strong lang="de" dir="ltr">{w.de}</strong><span>{translation(w,lang)||t.missing}</span></span>
          {w.level&&<span className={styles.level}>{w.level}</span>}<span className={styles.chevron} aria-hidden="true">{lang==='ar'?'‹':'›'}</span>
        </button>
        {!paused&&<button type="button" className={styles.resultSound} title={t.listen} aria-label={`${t.listen}: ${w.de}`} onClick={()=>say(w.de)}><Volume2 size={17}/></button>}
      </article>)}
    </div>
    <Link className={styles.full} href="/espace-etudiant/apprentissage/woerterbuch-b1" onClick={()=>setOpened(false)}>{t.full}</Link>
  </section>}
 </div>,document.body)
}

// DE48_PR_FADWA

// DE50_SHARED_TOOLS_AVATAR

// DE51_HELP_CHAT_PORTRAIT
