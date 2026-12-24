import type {Level,Provider} from '@/components/exams/data'

/** The recording is one track per Teil. Short-text Teile must have reviewed
 * boundaries so repetitions apply to each text, rather than to the track. */
export function hearingPlayback(provider:Provider,level:Level,part:number) {
 if(provider==='telc'&&level==='b1'){
  const count=([1,2,2] as const)[part]??1
  return {count,segments:part===0||part===2?5:0,preparation:([30,60,30] as const)[part]??30}
 }
 const modular=(provider==='goethe'||provider==='oesd')&&level==='b1'
 return {count:modular?(([2,1,1,2] as const)[part]??1):1,
  segments:modular&&part===0?5:0,preparation:undefined}
}
