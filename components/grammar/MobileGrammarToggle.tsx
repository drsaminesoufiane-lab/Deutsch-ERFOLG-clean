'use client'
import {useEffect,useRef,useState} from 'react'
import {useLanguage} from '@/contexts/LanguageContext'

const words={fr:['Sommaire','Historique des scores','Meilleur score','Afficher','Masquer'],de:['Inhalt','Ergebnisverlauf','Bestes Ergebnis','Anzeigen','Ausblenden'],en:['Contents','Score history','Best score','Show','Hide'],ar:['المحتويات','سجل النتائج','أفضل نتيجة','إظهار','إخفاء']} as const
const query='(max-width: 900px)'
const eventName='de67-mobile-grammar-panel'
export default function MobileGrammarToggle({kind,score}:{kind:'summary'|'history'|'lesson';score?:number|string|null}){
 const {language}=useLanguage()
 const t=words[language as keyof typeof words]||words.de
 const [open,setOpen]=useState(false)
 const ref=useRef<HTMLButtonElement>(null)
 useEffect(()=>{
  const mq=window.matchMedia(query),button=ref.current,parent=button?.parentElement
  if(!button||!parent)return
  const collapse=(e:Event)=>{if((e as CustomEvent).detail!==button)setOpen(false)}
  const select=(e:MouseEvent)=>{
   if(!mq.matches||!(e.target instanceof Element))return
   if(kind==='lesson'){
    const link=e.target.closest<HTMLAnchorElement>('a[href^="#lesson-"]')
    if(link&&parent.contains(link)){
     setOpen(false)
     const target=document.getElementById(link.hash.slice(1))
     if(target){requestAnimationFrame(()=>requestAnimationFrame(()=>{if(target.isConnected)target.scrollIntoView({block:'start'})}))}
    }
    return
   }
   if(kind!=='summary')return
   const item=e.target.closest('button')
   if(!item||item===button||item.disabled||item.getAttribute('aria-disabled')==='true'||item.hasAttribute('data-de27-locked')||item.classList.contains('locked')||item.textContent?.includes('🔒')||item.querySelector('.lucide-lock'))return
   if(item.closest('.chapter-tabs,.grammar-step-list')){setOpen(false);window.dispatchEvent(new CustomEvent(eventName,{detail:null}))}
  }
  const reset=()=>setOpen(false)
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&mq.matches&&button.getAttribute('aria-expanded')==='true'){setOpen(false);if(parent.contains(document.activeElement))button.focus()}}
  window.addEventListener(eventName,collapse);mq.addEventListener('change',reset)
  parent.addEventListener('click',select);parent.addEventListener('keydown',key)
  return()=>{window.removeEventListener(eventName,collapse);mq.removeEventListener('change',reset);parent.removeEventListener('click',select);parent.removeEventListener('keydown',key)}
 },[kind])
 const lessonLabels={fr:'Sommaire de la leçon',de:'Lektionsinhalt',en:'Lesson contents',ar:'محتويات الدرس'} as const
 const listLabels={fr:'Liste des exercices',de:'Übungsliste',en:'Exercise list',ar:'قائمة التمارين'} as const
 const lang=language as keyof typeof lessonLabels
 const label=kind==='lesson'?(lessonLabels[lang]||lessonLabels.de):kind==='summary'?(listLabels[lang]||listLabels.de):t[1] // DE_GRAMMAR_MOBILE_MINI_V68
 return <button ref={ref} type="button" className={'de67-toggle de67-toggle--'+kind} aria-expanded={open} aria-label={(open?t[4]:t[3])+' '+label} onClick={()=>{if(!open)window.dispatchEvent(new CustomEvent(eventName,{detail:ref.current}));setOpen(v=>!v)}}>
  <span className="de67-toggle-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" width="20" height="20">{kind!=='history'?<><path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01" strokeWidth="3"/></>:<><path d="M4 4v16h16M8 15v-4M12 15V7M16 15V9"/></>}</svg></span>
  <span className="de67-toggle-label">{label}</span>
  {kind==='history'&&score!=null&&<span className="de67-score" aria-label={t[2]+': '+score+'/100'}>{score}<small>/100</small></span>}
  <svg className="de67-chevron" aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
 </button>
}
