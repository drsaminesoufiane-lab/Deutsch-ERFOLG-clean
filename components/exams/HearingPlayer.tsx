'use client'
import {useCallback,useEffect,useRef,useState} from 'react'
import {Headphones,Play,Pause,RotateCcw,Volume2} from 'lucide-react'
import type {Level,Provider} from './data'
import {getHearingAudio,HEARING_PRACTICE_RATES} from './hearing-ui'
import s from './hearing-studio.module.css'
import SegmentedHearingPlayer from './SegmentedHearingPlayer'
import type {HearingCue} from '@/lib/exams/hearing-cues'
import {hearingPreparation} from '@/lib/exams/hearing-preparation'
import {hearingPlayback} from '@/lib/exams/hearing-playback'

const wave=Array.from({length:42},(_,i)=>8+Math.round(27*Math.abs(Math.sin(i*1.77)*Math.cos(i*.39))))
const clock=(seconds:number)=>Number.isFinite(seconds)?Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0'):'0:00'

export default function HearingPlayer({revision,provider,level,part,partIndex,modelNumber,mode,attempt,onTechnicalError,onReady}:{revision:string;provider:Provider;level:Level;part:string;partIndex:number;modelNumber:number|null;mode:string;attempt:string;onTechnicalError?:()=>void;onReady?:()=>void}){
 const audio=useRef<HTMLAudioElement>(null),url=useRef('')
 const [cues,setCues]=useState<readonly HearingCue[]>()
 const [src,setSrc]=useState(''),[error,setError]=useState(''),[plays,setPlays]=useState(0),[rate,setRate]=useState(1),[retry,setRetry]=useState(0),[prep,setPrep]=useState(10)
 const [playing,setPlaying]=useState(false),[ended,setEnded]=useState(false),[position,setPosition]=useState(0),[duration,setDuration]=useState(0)
 const policy=hearingPlayback(provider,level,partIndex)
 const segmented=mode==='exam'&&policy.segments>0
 const limit=mode==='exam'?policy.count:Infinity
 const playKey='de-hearing-plays:'+attempt+':'+partIndex
 const preparation=mode==='exam'?(policy.preparation??hearingPreparation(provider,level,modelNumber,partIndex)):10
 const callbacks=useRef({onTechnicalError,onReady})
 useEffect(()=>{callbacks.current={onTechnicalError,onReady}},[onTechnicalError,onReady])
 const play=useCallback(()=>{
  const a=audio.current
  if(!a||plays>=limit)return
  setError('');setEnded(false);a.currentTime=0;a.playbackRate=mode==='exam'?1:rate;a.preservesPitch=true
  void a.play().catch(()=>{setError('Lecture impossible. Le chronomètre est suspendu jusqu’à la reprise.');callbacks.current.onTechnicalError?.()})
 },[plays,limit,mode,rate])
 useEffect(()=>{
  let live=true
  setSrc('');setCues(undefined);setError('');setPlaying(false);setEnded(false);setPosition(0);setDuration(0);setPrep(preparation)
  let used=0
  if(mode==='exam'){try{const n=Number(localStorage.getItem(playKey)||0);if(Number.isInteger(n)&&n>=0)used=Math.min(limit,n)}catch{}}
  setPlays(used)
  getHearingAudio({revision,provider,part:partIndex,attempt,requireCues:segmented?policy.segments:0}).then(value=>{
   if(!live){URL.revokeObjectURL(value.url);return}
   url.current=value.url;setSrc(value.url);setCues(value.cues);setError('');callbacks.current.onReady?.()
  }).catch(()=>{if(live){setError('L’audio est momentanément indisponible. Vos réponses sont conservées.');callbacks.current.onTechnicalError?.()}})
  return()=>{live=false;if(url.current){URL.revokeObjectURL(url.current);url.current=''}}
 },[revision,provider,partIndex,attempt,retry,mode,limit,playKey,preparation,segmented,policy.segments])
 useEffect(()=>{if(mode!=='exam'||!src||prep===0)return;const timer=window.setTimeout(()=>setPrep(n=>Math.max(0,n-1)),1000);return()=>window.clearTimeout(timer)},[mode,src,prep])
 useEffect(()=>{if(mode==='exam'&&!segmented&&src&&prep===0&&plays===0)play()},[mode,src,prep,plays,play,segmented,partIndex])
 useEffect(()=>{if(mode!=='exam'||!ended||plays>=limit)return
  const timer=window.setTimeout(()=>play(),10000);return()=>window.clearTimeout(timer)
 },[mode,ended,plays,limit,play])
 useEffect(()=>{if(audio.current){audio.current.playbackRate=mode==='exam'?1:rate;audio.current.preservesPitch=true}},[rate,mode,src])
 const toggle=()=>{const a=audio.current;if(!a)return;if(!a.paused){if(mode==='practice')a.pause();return}if(mode==='exam'&&(prep>0||plays>=limit))return;play()}
 if(segmented&&src&&cues)return <SegmentedHearingPlayer key={attempt+':'+partIndex} src={src} cues={cues} attempt={attempt} part={partIndex} repetitions={policy.count} preparation={preparation} onTechnicalError={onTechnicalError} onReady={onReady}/>
 const percent=duration?Math.min(100,position/duration*100):0
 return <section className={s.player} aria-label="Audio Hören">
  <div className={s.heading}><span className={s.icon}><Headphones size={20}/></span><div className={s.headingText}><small>{mode==='exam'?'Hören · Prüfung':'Hören · Training'}</small><strong>{part}</strong></div></div>
  {src?<><audio ref={audio} src={src} preload="auto" onLoadedMetadata={e=>setDuration(Number.isFinite(e.currentTarget.duration)?e.currentTarget.duration:0)} onTimeUpdate={e=>setPosition(e.currentTarget.currentTime)} onPlay={()=>{setPlaying(true);setError('');callbacks.current.onReady?.();if(mode==='exam'){setPlays(n=>{const next=n+1;try{localStorage.setItem(playKey,String(next))}catch{}return next})}}} onPause={()=>setPlaying(false)} onEnded={()=>{setPlaying(false);setEnded(true)}} onError={()=>{setError('Erreur de lecture. Le chronomètre est suspendu jusqu’au chargement.');callbacks.current.onTechnicalError?.()}}/>
   <div className={s.deck}><div className={s.deckTop}><span>Hörtext · Teil {partIndex+1}</span><span>{mode==='exam'?Math.max(0,limit-plays)+'×':'Audio'}</span></div>
    <div className={s.bars} aria-hidden="true">{wave.map((h,i)=><i key={i} className={i/wave.length*100<percent?s.heard:undefined} style={{height:h}}/>)}</div>
    <div className={s.transport}><button type="button" className={s.shellButton} onClick={toggle} disabled={mode==='exam'&&(prep>0||plays>=limit||playing)} aria-label={playing?'Pause':'Écouter'}>{playing?<Pause size={17}/>:<Play size={17} fill="currentColor"/>}</button>
    <input aria-label="Position audio" type="range" min="0" max="100" step=".1" value={percent} disabled={mode==='exam'||!duration} onChange={e=>{if(audio.current&&duration){const p=Number(e.target.value)*duration/100;audio.current.currentTime=p;setPosition(p)}}}/>
    <span className={s.time}>{clock(position)} / {clock(duration)}</span></div></div>
   {mode==='practice'?<div className={s.settings}><label><Volume2 size={15}/> Vitesse <select value={rate} onChange={e=>setRate(Number(e.target.value))} aria-label="Vitesse de lecture">{HEARING_PRACTICE_RATES.map(r=><option key={r} value={r}>{r===1?'×1':`×${r.toFixed(2)}`}</option>)}</select></label><button type="button" onClick={play} aria-label="Réécouter"><RotateCcw size={15}/> Réécouter</button></div>:<p className={s.status}>{prep>0?`Écoute automatique dans ${prep} s`:`Écoutes restantes : ${Math.max(0,limit-plays)}/${limit}`}</p>}
  </>:!error&&<p className={s.notice} role="status">Préparation de l’écoute…</p>}
  {error&&<div className={s.notice} role="alert"><p>{error}</p><button type="button" onClick={()=>setRetry(x=>x+1)}>Recharger l’audio</button></div>}
 </section>
}
