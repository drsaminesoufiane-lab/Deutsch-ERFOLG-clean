'use client'
import {useEffect} from 'react'
type Lang='fr'|'de'|'en'|'ar'
let cueContext:AudioContext|null=null;let cueNodes:OscillatorNode[]=[];let generation=0;let timer:ReturnType<typeof setTimeout>|undefined;let current:SpeechSynthesisUtterance|null=null
export function cancelAudio(){generation++;for(const node of cueNodes){try{node.stop()}catch{}}cueNodes=[];if(timer!==undefined)clearTimeout(timer);timer=undefined;current=null;if(typeof window!=='undefined'&&'speechSynthesis'in window)window.speechSynthesis.cancel()}
export function speakGerman(text:string,fail:()=>void,_override?:number){try{cancelAudio();if(!('speechSynthesis'in window)||!('SpeechSynthesisUtterance'in window))throw Error();const synth=window.speechSynthesis;const voice=synth.getVoices().find(v=>v.lang.toLowerCase()==='de-de')||synth.getVoices().find(v=>v.lang.toLowerCase().startsWith('de'));if(!voice){fail();return}const spoken=text.trim();if(!spoken)return;const token=generation;let count=0;function play(){if(token!==generation||count>=2)return;const u=new SpeechSynthesisUtterance(spoken);current=u;u.lang='de-DE';u.voice=voice;u.rate=.40;u.pitch=1;u.onend=()=>{if(token!==generation||current!==u)return;count++;if(count<2)timer=setTimeout(play,1600);else current=null};u.onerror=e=>{if(token===generation&&e.error!=='canceled'&&e.error!=='interrupted'){cancelAudio();fail()}};synth.speak(u)}play()}catch{fail()}}
// Called from the validation click/Enter, never from a render effect.
export function answerFeedback(ok:boolean,text:string,fail:()=>void){
 cancelAudio();const token=generation;let delay=0;
 try{
  const C=window.AudioContext||(window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
  if(C){const ctx=cueContext??(cueContext=new C());void ctx.resume().catch(()=>{});
   // A bright ascending arpeggio for success; a rounded, descending double cue for retry.
   const notes=ok?[{f:523.25,at:0,len:.17},{f:659.25,at:.12,len:.19},{f:783.99,at:.24,len:.22},{f:1046.50,at:.36,len:.29}]:[{f:392,at:0,len:.22},{f:293.66,at:.20,len:.30}];
   const master=ctx.createGain();master.gain.value=.78;master.connect(ctx.destination);let remaining=notes.length;
   for(const note of notes){const osc=ctx.createOscillator(),gain=ctx.createGain(),start=ctx.currentTime+note.at;osc.type=ok?'triangle':'sine';osc.frequency.value=note.f;gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(ok?.34:.31,start+.018);gain.gain.exponentialRampToValueAtTime(.001,start+note.len);osc.connect(gain);gain.connect(master);cueNodes.push(osc);osc.onended=()=>{osc.disconnect();gain.disconnect();cueNodes=cueNodes.filter(x=>x!==osc);remaining--;if(!remaining)master.disconnect()};osc.start(start);osc.stop(start+note.len+.015)}
   delay=720;
  }
 }catch{/* Visual correction remains available. */}
 if(ok&&text.trim()){if(delay)timer=setTimeout(()=>{if(token===generation)speakGerman(text,fail)},delay);else speakGerman(text,fail)}
}
export default function AudioControls({lang:_lang}:{lang:Lang}){useEffect(()=>{if('speechSynthesis' in window)window.speechSynthesis.getVoices();return cancelAudio},[]);return null}
