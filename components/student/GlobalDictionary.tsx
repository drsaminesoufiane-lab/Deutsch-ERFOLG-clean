'use client'
import {AdlerChatPanel} from '@/components/student/fadwa/Fadwa'
import {speakFadwa} from '@/lib/fadwa/voice'
import {useEffect,useMemo,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {usePathname, useSearchParams} from 'next/navigation'
import Link from 'next/link'
import {useLanguage} from '@/contexts/LanguageContext'
import {BookOpen, Maximize2, Minimize2, Search, X, Volume2} from 'lucide-react'
import type {Word} from '@/app/espace-etudiant/apprentissage/woerterbuch-b1/vocabulary'
import {loadDictionary,translation,type DictLanguage,type buildIndex} from '@/lib/quickDictionary'
import styles from './GlobalDictionary.module.css'
import {triggerAdlerReaction} from '@/lib/adler/reactions'
import {isExamSimulationPath} from '@/lib/adler/exam-modes'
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
 const search=useSearchParams().toString()
 const examSimulation=isExamSimulationPath(path,search)
 const paused=!path.startsWith('/espace-etudiant/examens/session/training/') && /\/espace-etudiant\/(examens(?:\/|$)|speaking-training\/session(?:\/|$)|apprentissage\/grundlagen\/coach(?:\/|$))/.test(path)
 const [toolsOpen,setToolsOpen]=useState(false),[hubOpen,setHubOpen]=useState(false),[activeTab,setActiveTab]=useState<'ai'|'dictionary'>('ai'),[expanded,setExpanded]=useState(false)
 useEffect(()=>{setToolsOpen(false);setHubOpen(false);setOpened(false)},[path])
 useEffect(()=>{try{setExpanded(localStorage.getItem('de-adler-hub-size')==='expanded')}catch{}},[])
 useEffect(()=>{const openChat=()=>{setActiveTab('ai');setOpened(false);setHubOpen(true);setToolsOpen(false)};window.addEventListener('de-adler-open-chat',openChat);return()=>window.removeEventListener('de-adler-open-chat',openChat)},[])
 useEffect(()=>{if(!toolsOpen)return;const outside=(e:PointerEvent)=>{if(e.target instanceof Element&&!e.target.closest('.adler-hub-dock'))setToolsOpen(false)};const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){if(hubOpen){setHubOpen(false);setOpened(false)}else setToolsOpen(false)}};document.addEventListener('pointerdown',outside);document.addEventListener('keydown',key);return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key)}},[toolsOpen,hubOpen])
 const [mounted,setMounted]=useState(false),[opened,setOpened]=useState(false),[hover,setHover]=useState(true),[query,setQuery]=useState(''),[index,setIndex]=useState<ReturnType<typeof buildIndex>|null>(null),[failed,setFailed]=useState(false),[tip,setTip]=useState<Tip|null>(null)
 const [selected,setSelected]=useState<Word|null>(null)
 const resultsRef=useRef<HTMLDivElement>(null)
 useEffect(()=>{setSelected(null)},[query,path])
 useEffect(()=>{if(resultsRef.current)resultsRef.current.scrollTop=0},[selected,query])
 const input=useRef<HTMLInputElement>(null),button=useRef<HTMLButtonElement>(null)
 const dock=useRef<HTMLDivElement>(null),hoverClose=useRef<number|undefined>(undefined)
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
 useEffect(()=>{const viewport=window.visualViewport;const update=()=>{const h=viewport?.height||window.innerHeight,top=viewport?.offsetTop||0;document.documentElement.style.setProperty('--adler-viewport-height',`${h}px`);document.documentElement.style.setProperty('--adler-viewport-top',`${top}px`);document.documentElement.style.setProperty('--adler-viewport-gutter',`${Math.max(8,Math.round(h*.06))}px`)};update();viewport?.addEventListener('resize',update);viewport?.addEventListener('scroll',update);window.addEventListener('resize',update);return()=>{viewport?.removeEventListener('resize',update);viewport?.removeEventListener('scroll',update);window.removeEventListener('resize',update);document.documentElement.style.removeProperty('--adler-viewport-height');document.documentElement.style.removeProperty('--adler-viewport-top');document.documentElement.style.removeProperty('--adler-viewport-gutter')}},[])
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
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setTip(null);if(hubOpen){if(activeTab==='dictionary'&&selected){setSelected(null);input.current?.focus()}else{setHubOpen(false);setOpened(false);button.current?.focus()}}else if(toolsOpen)setToolsOpen(false)}};document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key)},[hubOpen,toolsOpen,activeTab,selected])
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
  <div className="adler-hub-dock" ref={dock} onPointerEnter={e=>{if(e.pointerType==='mouse'){window.clearTimeout(hoverClose.current);setToolsOpen(true)}}} onPointerLeave={e=>{if(e.pointerType==='mouse'&&!hubOpen){window.clearTimeout(hoverClose.current);hoverClose.current=window.setTimeout(()=>setToolsOpen(false),280)}}}>
   {!hubOpen&&toolsOpen&&<div className="adler-hub-menu" role="menu"><button type="button" role="menuitem" onClick={()=>{setActiveTab('ai');setOpened(false);setHubOpen(true);setToolsOpen(false);setTip(null)}}><span className="adler-hub-menu-icon"><img src="/adler/adler-ai.webp" alt=""/></span><span><strong>ADLER AI</strong><small>Assistant pédagogique</small></span></button><button type="button" role="menuitem" onClick={()=>{setActiveTab('dictionary');setOpened(true);setHubOpen(true);setToolsOpen(false);setTip(null)}}><span className="adler-hub-book"><BookOpen size={19}/></span><span><strong>Wörterbuch</strong><small>Dictionnaire</small></span></button></div>}
   {!hubOpen&&<button type="button" ref={button} className="adler-hub-avatar" aria-label="Ouvrir ADLER Hub" aria-expanded={toolsOpen} onClick={()=>{if(window.matchMedia('(hover: hover) and (pointer: fine)').matches)setToolsOpen(true);else setToolsOpen(v=>!v)}}><img src="/adler/adler-ai.webp" alt=""/></button>}
  </div>
  {hubOpen&&<section role="dialog" aria-modal="false" aria-label="ADLER Hub" className={'adler-hub-window'+(expanded?' expanded':'')} dir={lang==='ar'?'rtl':'ltr'}>
    <header className="adler-hub-header"><div className="adler-hub-title"><img src="/adler/adler-ai.webp" alt=""/><div><strong>ADLER Hub</strong><small>Deutsch Erfolg</small></div></div><button type="button" className="adler-hub-size" aria-label={expanded?'Fenster verkleinern':'Vollbild'} title={expanded?'Fenster verkleinern':'Vollbild'} onClick={()=>setExpanded(v=>{const next=!v;try{localStorage.setItem('de-adler-hub-size',next?'expanded':'normal')}catch{}return next})}>{expanded?<Minimize2 size={18}/>:<Maximize2 size={18}/>}</button><button type="button" className="adler-hub-close" aria-label={t.close} title={t.close} onClick={()=>{setHubOpen(false);setOpened(false);button.current?.focus()}}><X size={19}/></button></header>
    <nav className="adler-hub-tabs" role="tablist"><button type="button" role="tab" aria-selected={activeTab==='ai'} className={activeTab==='ai'?'active':''} onClick={()=>{setActiveTab('ai');setOpened(false)}}><img src="/adler/adler-ai.webp" alt=""/>ADLER AI</button><button type="button" role="tab" aria-selected={activeTab==='dictionary'} className={activeTab==='dictionary'?'active':''} onClick={()=>{setActiveTab('dictionary');setOpened(true)}}><BookOpen size={17}/>Wörterbuch</button></nav>
    <div className="adler-hub-body"><div className="adler-hub-pane" hidden={activeTab!=='ai'}><AdlerChatPanel embedded floating visible={activeTab==='ai'}/></div><div className="adler-hub-pane" hidden={activeTab!=='dictionary'}><div className="adler-hub-dictionary">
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
        <button type="button" className={styles.resultButton} aria-label={`${d.open}: ${w.de}`} onClick={()=>{setSelected(w);triggerAdlerReaction('dictionary')}}>
          <span className={styles.resultMain}><strong lang="de" dir="ltr">{w.de}</strong><span>{translation(w,lang)||t.missing}</span></span>
          {w.level&&<span className={styles.level}>{w.level}</span>}<span className={styles.chevron} aria-hidden="true">{lang==='ar'?'‹':'›'}</span>
        </button>
        {!paused&&<button type="button" className={styles.resultSound} title={t.listen} aria-label={`${t.listen}: ${w.de}`} onClick={()=>say(w.de)}><Volume2 size={17}/></button>}
      </article>)}
    </div>
    <Link className={styles.full} href="/espace-etudiant/apprentissage/woerterbuch-b1" onClick={()=>setOpened(false)}>{t.full}</Link>
    </div></div></div></section>}
 </div>,document.body)
}

// DE48_PR_FADWA

// DE50_SHARED_TOOLS_AVATAR

// DE51_HELP_CHAT_PORTRAIT
