'use client'
import {useCallback,useEffect,useRef,useState} from 'react'
import {Headphones,Play} from 'lucide-react'
import type {HearingCue} from '@/lib/exams/hearing-cues'
import s from './hearing-studio.module.css'

/** Play each reviewed short text separately, with its required repetitions. */
export default function SegmentedHearingPlayer({src,cues,attempt,part,repetitions,preparation,onTechnicalError,onReady}:{
 src:string;cues:readonly HearingCue[];attempt:string;part:number;repetitions:number;preparation:number;onTechnicalError?:()=>void;onReady?:()=>void
}){
 const audio=useRef<HTMLAudioElement>(null),active=useRef(false),timer=useRef<ReturnType<typeof setTimeout>|null>(null)
 const callbacks=useRef({onTechnicalError,onReady})
 const storageKey='de-hearing-sequence:'+attempt+':'+part
 const [step,setStep]=useState(0),[ready,setReady]=useState(false),[blocked,setBlocked]=useState(false),[playing,setPlaying]=useState(false)
 const [countdown,setCountdown]=useState(preparation),[initialized,setInitialized]=useState(false)
 const next=useRef(0),end=useRef(0)
 useEffect(()=>{callbacks.current={onTechnicalError,onReady}},[onTechnicalError,onReady])
 useEffect(()=>{
  let n=0;try{n=Number(localStorage.getItem(storageKey)||0)}catch{}
  next.current=Number.isInteger(n)&&n>=0?Math.min(cues.length*repetitions,n):0
  setStep(next.current);setCountdown(preparation);setBlocked(false);setReady(false);setInitialized(true)
  return()=>{active.current=false;if(timer.current)clearTimeout(timer.current);audio.current?.pause()}
 },[storageKey,cues,repetitions,preparation])
 const play=useCallback(async()=>{
  const a=audio.current,index=next.current
  if(!a||active.current||index>=cues.length*repetitions)return
  const cue=cues[Math.floor(index/repetitions)]
  if(!cue)return
  try{
   a.currentTime=cue.start;end.current=cue.end;active.current=true
   await a.play()
   setPlaying(true);setBlocked(false)
   callbacks.current.onReady?.()
  }catch{active.current=false;setBlocked(true);setPlaying(false);callbacks.current.onTechnicalError?.()}
 },[cues,storageKey,repetitions])
 useEffect(()=>{
  if(!initialized||!ready||!countdown)return
  const id=setTimeout(()=>setCountdown(n=>Math.max(0,n-1)),1000);return()=>clearTimeout(id)
 },[initialized,ready,countdown])
 useEffect(()=>{
  if(!initialized||!ready||countdown||blocked||next.current>=cues.length*repetitions)return
  const id=setTimeout(()=>void play(),step===0?0:10000)
  return()=>clearTimeout(id)
 },[initialized,ready,countdown,blocked,step,cues.length,repetitions,play])
 function finishSegment(){
  if(!active.current)return
  active.current=false;audio.current?.pause();setPlaying(false)
  const completed=next.current+1
  next.current=completed;setStep(completed)
  try{localStorage.setItem(storageKey,String(completed))}catch{}
 }
 return <section className={s.player} aria-label="Audio Hören">
  <div className={s.heading}><span className={s.icon}><Headphones size={20}/></span><div className={s.headingText}><small>Hören · Prüfung</small><strong>Teil {part+1}</strong></div></div>
  <audio ref={audio} src={src} preload="auto"
   onLoadedMetadata={()=>setReady(true)} onCanPlay={()=>setReady(true)}
   onTimeUpdate={e=>{if(active.current&&e.currentTarget.currentTime>=end.current-.05)finishSegment()}}
   onEnded={finishSegment}
   onError={()=>{setBlocked(true);callbacks.current.onTechnicalError?.()}}/>
  <p className={s.status} role="status">{!initialized||!ready?'Audio wird vorbereitet':countdown?`Écoute automatique dans ${countdown} s`:playing?'Lecture en cours':step>=cues.length*repetitions?'Écoutes terminées':blocked?'Lecture à reprendre':`Texte ${Math.floor(step/repetitions)+1} · écoute ${step%repetitions+1}/{repetitions}`}</p>
  {blocked&&<button type="button" onClick={()=>{setBlocked(false);void play()}}><Play size={15}/> Reprendre la lecture</button>}
 </section>
}
