'use client'
import {useEffect,useRef,type ReactNode} from 'react'

// The original chapter styles remain the source of colours and expanded dimensions.
export default function GrammarFloatingNavigation({children}:{children:ReactNode}){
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
   // DE_GRAMMAR_PRESENTATION_V21: align the return with the live navigation, within the reserved start gutter.
   const box=el.getBoundingClientRect(),rtl=getComputedStyle(el).direction==='rtl'
   const w=window.matchMedia('(max-width:740px)').matches?42:55
   const left=rtl?box.right+8:box.left-w-8
   document.documentElement.style.setProperty('--de21-back-left',Math.max(0,Math.min(window.innerWidth-w,left))+'px')
   document.documentElement.style.setProperty('--de21-back-top',Math.max(floor,Math.min(box.top,window.innerHeight-80))+'px')
   if(dirty){capture();dirty=false}
   const distance=floor-marker.getBoundingClientRect().top
   const p=Math.max(0,Math.min(1,distance/120))
   el.style.setProperty('--de19-p',p.toFixed(4))
   if(p>0)el.setAttribute('data-de19-compress',p>=.9?'compact':'shrinking');else el.removeAttribute('data-de19-compress')
   el.style.setProperty('--de19-available',Math.max(100,window.innerHeight-floor-12)+'px')
   el.closest<HTMLElement>('.grammar-page-shell')?.style.setProperty('--de19-navigation-height',Math.ceil(el.getBoundingClientRect().height+floor+12)+'px')
  }
  const schedule=()=>{if(!frame&&!disposed)frame=requestAnimationFrame(render)}
  const recapture=()=>{dirty=true;schedule()}
  const observer=new MutationObserver(recapture);observer.observe(el,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','aria-pressed','aria-current','hidden']})
  const ro=typeof ResizeObserver==='undefined'?null:new ResizeObserver(schedule);const header=document.querySelector<HTMLElement>('[data-de16-header]');if(header)ro?.observe(header)
  window.addEventListener('scroll',schedule,true);window.addEventListener('resize',recapture);schedule()
  return()=>{document.documentElement.style.removeProperty('--de21-back-left');document.documentElement.style.removeProperty('--de21-back-top');disposed=true;if(frame)cancelAnimationFrame(frame);observer.disconnect();ro?.disconnect();window.removeEventListener('scroll',schedule,true);window.removeEventListener('resize',recapture);el.closest<HTMLElement>('.grammar-page-shell')?.style.removeProperty('--de19-navigation-height')}
 },[])
 return <><div ref={anchor} className="de19-grammar-anchor" aria-hidden="true"/><section ref={panel} className="de17-grammar-sticky de19-grammar-sticky" aria-label="Lektion · Meistertraining · Extra-Kick">{children}</section></>
}
