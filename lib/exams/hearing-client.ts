import {supabase} from '@/lib/supabase'
import {verifiedHearingCues} from './hearing-cues'
import {hearingPlayback} from './hearing-playback'
import type {Provider,Level} from '@/components/exams/data'
const key=(revision:string,provider:Provider,part:number,user:string)=>`de-hearing-v8:${provider}:${revision}:${part}:${user}`
const cache=new Map<string,{blob:Blob;expiresAt:number}>()
const ttl=24*60*60*1000
function readCache(id:string){const current=cache.get(id);if(current&&current.expiresAt>Date.now())return current.blob;if(current)cache.delete(id);try{const stored=JSON.parse(sessionStorage.getItem(id)||'null');if(stored?.createdAt>Date.now()-ttl&&typeof stored?.base64==='string'){const blob=new Blob([Uint8Array.from(atob(stored.base64),c=>c.charCodeAt(0))],{type:'audio/mpeg'});cache.set(id,{blob,expiresAt:stored.createdAt+ttl});return blob}sessionStorage.removeItem(id)}catch{}return undefined}
async function saveCache(id:string,blob:Blob){const createdAt=Date.now();cache.set(id,{blob,expiresAt:createdAt+ttl});try{const bytes=new Uint8Array(await blob.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));sessionStorage.setItem(id,JSON.stringify({createdAt,base64:btoa(binary)}))}catch{}}
async function accessToken(){const {data,error}=await supabase.auth.getSession();if(error||!data.session?.access_token||!data.session.user?.id)throw new Error('Connexion requise pour charger l’audio.');return {token:data.session.access_token,user:data.session.user.id}}
export async function preloadHearing({revision,provider,level,parts,examMode=false,signal}:{revision:string;provider:Provider;level:Level;parts:number;examMode?:boolean;signal?:AbortSignal}){
 const session=await accessToken(),AudioContextCtor=window.AudioContext||((window as any).webkitAudioContext as typeof AudioContext|undefined)
 if(!AudioContextCtor)throw new Error('Audio Web indisponible sur cet appareil.')
 const context=new AudioContextCtor()
 try{for(let part=0;part<parts;part++){
  const id=key(revision,provider,part,session.user);let blob=readCache(id)
  if(!blob){const response=await fetch('/api/hearing/audio',{method:'POST',headers:{Authorization:`Bearer ${session.token}`,'Content-Type':'application/json'},body:JSON.stringify({revision,provider,part}),signal});if(!response.ok)throw new Error('Audio validé indisponible. Le chronomètre n’a pas commencé.');blob=await response.blob();await saveCache(id,blob)}
  const policy=hearingPlayback(provider,level,part)
  if(examMode&&policy.segments){
   const cues=await verifiedHearingCues(blob)
   if(!cues||cues.length!==policy.segments)throw new Error('Repères de lecture validés indisponibles. Le chronomètre n’a pas commencé.')
  }
  await context.decodeAudioData(await blob.arrayBuffer())
 }}finally{await context.close()}
 return {ready:true,level}
}
export async function getHearingAudio({revision,provider,part,attempt,requireCues=0}:{revision:string;provider:Provider;part:number;attempt?:string;requireCues?:number}){
 const session=await accessToken(),id=key(revision,provider,part,session.user);let blob=readCache(id)
 if(!blob){const response=await fetch('/api/hearing/audio',{method:'POST',headers:{Authorization:`Bearer ${session.token}`,'Content-Type':'application/json'},body:JSON.stringify({revision,provider,part,attempt})});if(!response.ok)throw new Error('audio_temporarily_unavailable');blob=await response.blob();await saveCache(id,blob)}
 const cues=requireCues?await verifiedHearingCues(blob):undefined
 if(requireCues&&cues?.length!==requireCues)throw new Error('hearing_cues_unavailable')
 return {url:URL.createObjectURL(blob),cues}
}
export const clearHearingAudio=(revision:string,provider:Provider)=>{const prefix=`de-hearing-v8:${provider}:${revision}:`;for(const id of cache.keys())if(id.startsWith(prefix))cache.delete(id);try{for(let i=sessionStorage.length-1;i>=0;i--){const id=sessionStorage.key(i);if(id?.startsWith(prefix))sessionStorage.removeItem(id)}}catch{}}
