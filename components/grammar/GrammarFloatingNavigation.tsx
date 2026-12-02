'use client'
import {useLanguage as useDe68Language} from '@/contexts/LanguageContext'
import MobileGrammarToggle from '@/components/grammar/MobileGrammarToggle'
import {useEffect,useRef,type ReactNode} from 'react'

// The original chapter styles remain the source of colours and expanded dimensions.
export default function GrammarFloatingNavigation({children}:{children:ReactNode}){
 const {language:de68Lang}=useDe68Language() // DE_GRAMMAR_MOBILE_MINI_V68

 const anchor=useRef<HTMLDivElement>(null),panel=useRef<HTMLElement>(null)
 useEffect(()=>{
  const el=panel.current,marker=anchor.current;if(!el||!marker)return
  let frame=0,dirty=true,disposed=false
  const selectors='.de17-grammar-caption,.de-journey-panel,.de-journey-panel > .de-journey-eyebrow,.de-journey-panel > h2,.de-journey-panel > p,.chapter-tabs,.chapter-tab,.chapter-tab svg,.de-journey-tab strong,.de-journey-step,.de-journey-detail,.de-journey-action,.grammar-pager-heading,.grammar-pager-heading > strong,.grammar-step-list,.grammar-step-list button,.grammar-pager-heading .progress-track'
  const props=['padding-top','padding-bottom','padding-left','padding-right','margin-top','margin-bottom','row-gap','column-gap','min-height','min-width','font-size','width','height']
  const numeric=(value:string,fallback=0)=>value.endsWith('px')&&Number.isFinite(parseFloat(value))?parseFloat(value):fallback
  function capture(){
   if(!el)return
   el.removeAttribute('data-de19-compress')
   // DE_GRAMMAR_MINI_NAV_V27: accessible labels stay available in the icon-only state.
   el.querySelectorAll<HTMLButtonElement>('.chapter-tabs .chapter-tab').forEach((button,i)=>{
    const name=['Lektion','Meistertraining','Extra-Kick'][i];if(!name)return
    const locked=i===2&&(button.textContent?.includes('🔒')||!!button.querySelector('.lucide-lock'))
    button.toggleAttribute('data-de27-locked',!!locked)
    if(locked)button.setAttribute('data-de27-locked','true')
    if(!button.hasAttribute('aria-label')||button.hasAttribute('data-de27-label')){
     button.setAttribute('aria-label',name+(locked?' 🔒':''));button.setAttribute('data-de27-label','true')
    }
    if(!button.hasAttribute('title')||button.hasAttribute('data-de27-title')){button.title=name+(locked?' 🔒':'');button.setAttribute('data-de27-title','true')}
   })

   el.querySelectorAll<HTMLElement|SVGElement>(selectors).forEach(node=>{
    const cs=getComputedStyle(node),rect=node.getBoundingClientRect()
    for(const prop of props)node.style.setProperty('--de19-base-'+prop,numeric(cs.getPropertyValue(prop))+'px')
    node.style.setProperty('--de19-base-box-height',rect.height+'px')
   })
   const hero=el.closest('.premium-page')?.querySelector<HTMLElement>('.chapter-header'),title=hero?.querySelector<HTMLElement>('.chapter-title')
   if(hero){const cs=getComputedStyle(hero);el.style.setProperty('--de19-title-bg',cs.background);el.style.setProperty('--de19-title-color',title?getComputedStyle(title).color:cs.color)}
   const page=el.closest('.premium-page');if(page)el.style.setProperty('--de19-page-bg',getComputedStyle(page).backgroundColor)
  }
  function render(){
   frame=0;if(disposed||!el||!marker||!el.isConnected)return
   const header=document.querySelector<HTMLElement>('[data-de16-header]')
   const floor=Math.max(8,(header?.getBoundingClientRect().bottom??0)+8)
   el.style.setProperty('--de19-top',floor+'px')
   // DE_GRAMMAR_MOBILE_PREMIUM_V67: no sticky overlay on mobile; preserve global header offset.
   if(window.matchMedia('(max-width: 900px)').matches){
    el.removeAttribute('data-de19-compress');el.style.setProperty('--de19-p','0');dirty=true;
    el.closest<HTMLElement>('.grammar-page-shell')?.style.setProperty('--de19-navigation-height',Math.ceil(floor+el.getBoundingClientRect().height+12)+'px');
    return
   }
   // DE_GRAMMAR_METAL_V28 — dock to the actual sidebar and align the first chapter hero.
   const box=el.getBoundingClientRect(),rtl=getComputedStyle(el).direction==='rtl'
   const w=window.matchMedia('(max-width:740px)').matches?42:55
   const page=el.closest<HTMLElement>('.premium-page')
   const hero=page?.querySelector<HTMLElement>('.chapter-header')
   const first=hero?.getBoundingClientRect()??box
   const viewport=document.documentElement.clientWidth
   const sidebar=Array.from(document.querySelectorAll<HTMLElement>('.student-sidebar,.de-student-sidebar,.sidebar')).find(node=>{
    const r=node.getBoundingClientRect(),style=getComputedStyle(node)
    return style.display!=='none'&&style.visibility!=='hidden'&&r.width>=45&&r.width<=Math.min(450,viewport*.45)&&r.height>=120&&(rtl?r.right>=viewport-3:r.left<=3)&& (rtl?r.left>=box.right-2:r.right<=box.left+2)
   })
   const side=sidebar?.getBoundingClientRect()
   const left=side?(rtl?side.left-w:side.right):(rtl?box.right:box.left-w)
   document.documentElement.style.setProperty('--de21-back-left',Math.max(0,Math.min(viewport-w,left))+'px')
   document.documentElement.style.setProperty('--de21-back-top',Math.max(floor,Math.min(first.top,window.innerHeight-80))+'px')
   if(dirty){capture();dirty=false}
   const distance=floor-marker.getBoundingClientRect().top
   // V29: switch only when the natural anchor reaches the sticky top.
   const p=distance>=-0.5?1:0
   el.style.setProperty('--de19-p',p.toFixed(4))
   if(p===1)el.setAttribute('data-de19-compress','compact');else el.removeAttribute('data-de19-compress')
   el.style.setProperty('--de19-available',Math.max(100,window.innerHeight-floor-12)+'px')
   el.closest<HTMLElement>('.grammar-page-shell')?.style.setProperty('--de19-navigation-height',Math.ceil(el.getBoundingClientRect().height+floor+12)+'px')
  }
  const schedule=()=>{if(!frame&&!disposed)frame=requestAnimationFrame(render)}
  const recapture=()=>{dirty=true;schedule()}
  // DE_GRAMMAR_TAB_JUMP_V30: keep the tab handlers and their state intact.
  // Scroll to the natural sticky anchor, not to the top of the whole chapter.
  let jumpFrame=0
  const jumpToContent=()=>{
   jumpFrame=0
   if(disposed||!marker.isConnected||!el.isConnected)return
   render()
   const header=document.querySelector<HTMLElement>('[data-de16-header]')
   const floor=Math.max(8,(header?.getBoundingClientRect().bottom??0)+8)
   let scroller:HTMLElement|null=marker.parentElement
   while(scroller&&scroller!==document.body&&scroller!==document.documentElement){
    const overflow=getComputedStyle(scroller).overflowY
    if(/^(auto|scroll|overlay)$/.test(overflow)&&scroller.scrollHeight>scroller.clientHeight+1)break
    scroller=scroller.parentElement
   }
   const nested=!!scroller&&scroller!==document.body&&scroller!==document.documentElement
   const top=nested&&scroller?Math.max(floor,scroller.getBoundingClientRect().top+scroller.clientTop):floor
   const delta=marker.getBoundingClientRect().top-top+2
   if(Math.abs(delta)>.5){
    if(nested&&scroller)scroller.scrollTo({top:scroller.scrollTop+delta,behavior:'instant'})
    else window.scrollTo({top:window.scrollY+delta,behavior:'instant'})
   }
   schedule()
  }
  const onTabClick=(event:MouseEvent)=>{
   const target=event.target
   if(!(target instanceof Element))return
   // DE_GRAMMAR_EXERCISE_JUMP_V32: use the same anchor for tabs and exercise numbers.
   const button=target.closest<HTMLButtonElement>('.chapter-tabs .chapter-tab, .grammar-step-list button')
   if(!button||!el.contains(button))return
   if(button.matches('.chapter-tabs .chapter-tab')){
    const tabs=button.closest('.chapter-tabs')
    const isKick=tabs?.querySelectorAll('.chapter-tab')[2]===button
    // Read the current icon, not a potentially stale cached compact-mode attribute.
    const hasIcon=!!button.querySelector('svg')
    const locked=!!button.querySelector('.lucide-lock,.lucide-lock-keyhole')||!!button.textContent?.includes('🔒')||(!hasIcon&&button.getAttribute('data-de27-locked')==='true')
    if(isKick&&(locked||button.disabled||button.getAttribute('aria-disabled')==='true')){
     if(jumpFrame){cancelAnimationFrame(jumpFrame);jumpFrame=0}
     // DE_GRAMMAR_KICK_NOTICE_V33: skip only the automatic jump.
     // Let React select the locked tab and show its existing unlock instructions.
     return
    }
   }
   if(button.disabled||button.getAttribute('aria-disabled')==='true')return
   if(jumpFrame)cancelAnimationFrame(jumpFrame)
   // React commits the selected content before measuring the scroll position.
   jumpFrame=requestAnimationFrame(()=>{jumpFrame=requestAnimationFrame(jumpToContent)})
  }
  el.addEventListener('click',onTabClick,true)
  const observer=new MutationObserver(recapture);observer.observe(el,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','aria-pressed','aria-current','hidden']})
  const ro=typeof ResizeObserver==='undefined'?null:new ResizeObserver(schedule);const header=document.querySelector<HTMLElement>('[data-de16-header]');if(header)ro?.observe(header);ro?.observe(el);document.querySelectorAll<HTMLElement>('.student-sidebar,.de-student-sidebar,.sidebar').forEach(node=>ro?.observe(node))
  window.addEventListener('scroll',schedule,true);window.addEventListener('resize',recapture);schedule()
  return()=>{document.documentElement.style.removeProperty('--de21-back-left');document.documentElement.style.removeProperty('--de21-back-top');disposed=true;if(frame)cancelAnimationFrame(frame);if(jumpFrame)cancelAnimationFrame(jumpFrame);el.removeEventListener('click',onTabClick,true);observer.disconnect();ro?.disconnect();window.removeEventListener('scroll',schedule,true);window.removeEventListener('resize',recapture);el.closest<HTMLElement>('.grammar-page-shell')?.style.removeProperty('--de19-navigation-height')}
 },[])
 return <><div ref={anchor} className="de19-grammar-anchor" aria-hidden="true"/><section ref={panel} className="de17-grammar-sticky de19-grammar-sticky" data-de68-lang={de68Lang} aria-label="Lektion · Meistertraining · Extra-Kick">{children}<MobileGrammarToggle kind="summary"/></section></>
}
