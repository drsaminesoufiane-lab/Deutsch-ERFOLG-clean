'use client'
import {useEffect,useRef,useState} from 'react'
import {Headphones,Play,Pause} from 'lucide-react'
import s from './center.module.css'
export function PreviewAudio({src,exam,limit=1,prepSeconds=0,autoPlay=false,label,unavailable,onReady,onUnavailable}:{src?:string;exam:boolean;limit?:number;prepSeconds?:number;autoPlay?:boolean;label:string;unavailable:string;onReady:()=>void;onUnavailable:()=>void}){
 const ref=useRef<HTMLAudioElement>(null),readyCallback=useRef(onReady),errorCallback=useRef(onUnavailable),autoAttempted=useRef(false)
 readyCallback.current=onReady;errorCallback.current=onUnavailable
 const [plays,setPlays]=useState(0),[rate,setRate]=useState(1),[ready,setReady]=useState(false),[error,setError]=useState(false),[playing,setPlaying]=useState(false),[prep,setPrep]=useState(exam?prepSeconds:0)
 useEffect(()=>{setPlays(0);setReady(false);setError(false);setPlaying(false);setPrep(exam?prepSeconds:0);autoAttempted.current=false},[src,exam,prepSeconds])
 useEffect(()=>{if(ref.current){ref.current.playbackRate=exam?1:rate;ref.current.preservesPitch=true}},[rate,exam,src])
 useEffect(()=>{
  if(!ready||!exam||prep<=0)return
  const timer=window.setTimeout(()=>setPrep(n=>Math.max(0,n-1)),1000)
  return()=>window.clearTimeout(timer)
 },[ready,exam,prep])
 useEffect(()=>{
  if(!ready||!exam||!autoPlay||prep>0||autoAttempted.current)return
  autoAttempted.current=true
  void ref.current?.play().catch(()=>{/* Safari may require a user gesture. */})
 },[ready,exam,autoPlay,prep])
 function toggle(){
  const a=ref.current;if(!a||!ready||prep>0||exam&&plays>=limit)return
  if(!a.paused){a.pause();return}
  if(a.ended)a.currentTime=0
  void a.play().catch(()=>{setPlaying(false)})
 }
 function failed(){setError(true);setReady(false);errorCallback.current()}
 return <section className={s.audioBox}><div className={s.audioHeading}><Headphones size={20}/><strong>Hören</strong></div>
  {src?<><audio key={src} ref={ref} src={src} preload="auto" onCanPlay={()=>{setReady(true);setError(false);readyCallback.current()}} onError={failed} onPlay={()=>{setPlaying(true);setError(false)}} onPause={()=>setPlaying(false)} onEnded={()=>{setPlaying(false);setPlays(n=>n+1)}}/>
   <div className={s.audioOptions}><button className={s.secondary} disabled={!ready||prep>0||exam&&plays>=limit} onClick={toggle}>{playing?<Pause size={16}/>:<Play size={16}/>} {playing?'Pause':'Abspielen'}</button>
    {!exam&&<label>{label} <select value={rate} onChange={e=>setRate(Number(e.target.value))}>{[.65,.75,.85,.9,1].map(n=><option key={n} value={n}>×{n}</option>)}</select></label>}<small>{ready?plays+'×':'…'}</small></div>
   {ready&&prep>0&&<p role="status">Lesezeit · {prep} s</p>}{error&&<p role="alert">{unavailable}</p>}</>:<p>{unavailable}</p>}
 </section>
}
