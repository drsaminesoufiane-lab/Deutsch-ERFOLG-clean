'use client'
import {useEffect,useState} from 'react'
import {createPortal} from 'react-dom'
import Link from 'next/link'
import {useLanguage} from '@/contexts/LanguageContext'
import './floating-back.css'
type Props={label:string;onBack:()=>void;href?:never}|{label:string;href:string;onBack?:never}
export default function FloatingBack(props:Props){
 const {language}=useLanguage();const rtl=language==='ar';
 const [host,setHost]=useState<HTMLElement|null>(null);const [edge,setEdge]=useState(0);
 useEffect(()=>{
  setHost(document.body);
  const measure=()=>{const side=document.getElementById('student-navigation');const r=side?.getBoundingClientRect();const desktop=window.matchMedia('(min-width:701px)').matches;const n=desktop&&r&&r.width>0?(rtl?window.innerWidth-r.left:r.right):0;setEdge(Math.max(0,Math.round(n)));};
  measure();window.addEventListener('resize',measure);const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(measure):null;const side=document.getElementById('student-navigation');if(side)ro?.observe(side);ro?.observe(document.documentElement);
  return()=>{window.removeEventListener('resize',measure);ro?.disconnect()};
 },[rtl]);
 const [alignedTop,setAlignedTop]=useState<number|null>(null);
 useEffect(()=>{
  let frame=0;
  const measure=()=>{frame=0;const header=document.querySelector<HTMLElement>('[data-de16-header]');const floor=Math.max(8,(header?.getBoundingClientRect().bottom??0)+8);const titles=Array.from(document.querySelectorAll<HTMLElement>('.degrund .dg16-sticky,.dg11-beginner-frame .dg16-sticky')).filter(el=>el.getClientRects().length>0);const visible=titles.map(el=>el.getBoundingClientRect()).filter(r=>r.bottom>floor&&r.top<window.innerHeight);const top=visible.length?Math.max(floor,Math.min(...visible.map(r=>r.top))):floor;setAlignedTop(Math.round(Math.min(top,Math.max(floor,window.innerHeight-120))));};
  const schedule=()=>{if(!frame)frame=window.requestAnimationFrame(measure)};
  schedule();window.addEventListener('scroll',schedule,true);window.addEventListener('resize',schedule);
  const mo=new MutationObserver(schedule);mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
  const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(schedule):null;ro?.observe(document.documentElement);const header=document.querySelector<HTMLElement>('[data-de16-header]');if(header)ro?.observe(header);
  return()=>{if(frame)window.cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule,true);window.removeEventListener('resize',schedule);mo.disconnect();ro?.disconnect()};
 },[rtl]);

 if(!host)return null;
 const content=<><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7M5 12h14"/></svg><span>{props.label}</span></>;
 const shared={className:'dg11-floating-return',dir:rtl?'rtl':'ltr',style:{insetInlineStart:edge,...(alignedTop===null?{}:{'--de17-return-top':alignedTop+'px'} as import('react').CSSProperties)},title:props.label,'aria-label':props.label};
 return createPortal(props.href!==undefined?<Link {...shared} href={props.href} scroll={false}>{content}</Link>:<button {...shared} type="button" onClick={props.onBack}>{content}</button>,host);
}
