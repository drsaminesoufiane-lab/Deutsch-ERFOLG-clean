'use client'
import {useEffect,useState} from 'react'
import {createPortal} from 'react-dom'
import Link from 'next/link'

type Props={label:string;onBack:()=>void;href?:never}|{label:string;href:string;onBack?:never}
export default function FloatingBack(props:Props){
 const [host,setHost]=useState<HTMLElement|null>(null)
 useEffect(()=>{
  const find=()=>setHost(document.querySelector<HTMLElement>('.de-floating-tools .de-floating-controls'))
  find();const observer=new MutationObserver(find);observer.observe(document.body,{childList:true,subtree:true});return()=>observer.disconnect()
 },[])
 const content=<><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7M5 12h14"/></svg><span className="de-floating-back-label">{props.label}</span></>
 const cls='de-floating-back dg10-floating-back'+(host?'':' dg10-back-fallback')
 const element=props.href!==undefined?<Link href={props.href} className={cls} scroll={false} aria-label={props.label} title={props.label}>{content}</Link>:<button type="button" className={cls} aria-label={props.label} title={props.label} onClick={props.onBack}>{content}</button>
 return host?createPortal(element,host):element
}
