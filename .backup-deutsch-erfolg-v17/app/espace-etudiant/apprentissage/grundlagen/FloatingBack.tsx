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
 if(!host)return null;
 const content=<><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7M5 12h14"/></svg><span>{props.label}</span></>;
 const shared={className:'dg11-floating-return',dir:rtl?'rtl':'ltr',style:{insetInlineStart:edge},title:props.label,'aria-label':props.label};
 return createPortal(props.href!==undefined?<Link {...shared} href={props.href} scroll={false}>{content}</Link>:<button {...shared} type="button" onClick={props.onBack}>{content}</button>,host);
}
