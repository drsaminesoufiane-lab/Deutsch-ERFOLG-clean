'use client'
import {useEffect} from 'react'
import {speakFadwa,cancelFadwa} from '@/lib/fadwa/voice'
type Lang='fr'|'de'|'en'|'ar'
export function cancelAudio(){cancelFadwa()}
export function speakGerman(text:string,fail:()=>void,_override?:number){speakFadwa(text,{rate:.4,repeat:2,gap:1600,fail})}
export function answerFeedback(ok:boolean,text:string,fail:()=>void){const phrase=ok?'Sehr gut!':'Fast richtig. Die richtige Antwort ist:';speakFadwa(`${phrase} ${text.trim()}`,{kind:ok?'correct':'incorrect',rate:.7,fail})}
export default function AudioControls({lang:_lang}:{lang:Lang}){useEffect(()=>{if('speechSynthesis'in window)window.speechSynthesis.getVoices();return cancelAudio},[]);return null}
