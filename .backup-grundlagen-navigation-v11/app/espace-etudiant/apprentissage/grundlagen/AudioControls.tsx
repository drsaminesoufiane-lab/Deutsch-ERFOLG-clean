'use client'
import {useEffect} from 'react'
type Lang='fr'|'de'|'en'|'ar'
let cueContext:AudioContext|null=null;let generation=0;let timer:ReturnType<typeof setTimeout>|undefined;let current:SpeechSynthesisUtterance|null=null
export function cancelAudio(){generation++;if(timer!==undefined)clearTimeout(timer);timer=undefined;current=null;if(typeof window!=='undefined'&&'speechSynthesis'in window)window.speechSynthesis.cancel()}
export function speakGerman(text:string,fail:()=>void,_override?:number){try{cancelAudio();if(!('speechSynthesis'in window)||!('SpeechSynthesisUtterance'in window))throw Error();const synth=window.speechSynthesis;const voice=synth.getVoices().find(v=>v.lang.toLowerCase()==='de-de')||synth.getVoices().find(v=>v.lang.toLowerCase().startsWith('de'));if(!voice){fail();return}const spoken=text.trim();if(!spoken)return;const token=generation;let count=0;function play(){if(token!==generation||count>=2)return;const u=new SpeechSynthesisUtterance(spoken);current=u;u.lang='de-DE';u.voice=voice;u.rate=.40;u.pitch=1;u.onend=()=>{if(token!==generation||current!==u)return;count++;if(count<2)timer=setTimeout(play,1600);else current=null};u.onerror=e=>{if(token===generation&&e.error!=='canceled'&&e.error!=='interrupted'){cancelAudio();fail()}};synth.speak(u)}play()}catch{fail()}}
// Called from the validation click/Enter, never from a render effect.
export function answerFeedback(ok:boolean,text:string,fail:()=>void){
 cancelAudio();const token=generation;
 let delay=0;
 try{const C=window.AudioContext||(window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;if(C){const ctx=cueContext??(cueContext=new C());void ctx.resume().catch(()=>{});const notes=ok?[660,880]:[330,247];notes.forEach((freq,i)=>{const osc=ctx.createOscillator(),gain=ctx.createGain(),start=ctx.currentTime+i*.12;osc.type='sine';osc.frequency.value=freq;gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(.12,start+.015);gain.gain.exponentialRampToValueAtTime(.001,start+.11);osc.connect(gain);gain.connect(ctx.destination);osc.start(start);osc.stop(start+.12);osc.onended=()=>{osc.disconnect();gain.disconnect()}});delay=280}}
 catch{/* No audio context: visual feedback still works. */}
 if(ok&&text.trim()){if(delay)timer=setTimeout(()=>{if(token===generation)speakGerman(text,fail)},delay);else speakGerman(text,fail)}
}
export default function AudioControls({lang:_lang}:{lang:Lang}){useEffect(()=>{if('speechSynthesis' in window)window.speechSynthesis.getVoices();return cancelAudio},[]);return null}
