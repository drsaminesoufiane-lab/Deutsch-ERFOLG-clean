// In-memory audio only. A full three-minute 12 kHz mono WAV fits the
// Vercel request limit. Resample 16 kHz microphone PCM with a box filter.
export const MAX_AUDIO_SECONDS = 180
export const AUDIO_RATE = 12000
export const MAX_WAV_BYTES = 44 + AUDIO_RATE * 2 * MAX_AUDIO_SECONDS

export function pcm16ToExamWav(chunks:Int16Array[]):Blob {
  const length=chunks.reduce((n,c)=>n+c.length,0)
  const input=new Int16Array(Math.min(length,16000*MAX_AUDIO_SECONDS))
  let offset=0
  for(const c of chunks){const part=c.subarray(0,input.length-offset);input.set(part,offset);offset+=part.length;if(offset>=input.length)break}
  const count=Math.floor(input.length*3/4), bytes=new ArrayBuffer(44+count*2), v=new DataView(bytes)
  const label=(at:number,s:string)=>{for(let i=0;i<s.length;i++)v.setUint8(at+i,s.charCodeAt(i))}
  label(0,'RIFF');v.setUint32(4,36+count*2,true);label(8,'WAVE');label(12,'fmt ')
  v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true)
  v.setUint32(24,AUDIO_RATE,true);v.setUint32(28,AUDIO_RATE*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true)
  label(36,'data');v.setUint32(40,count*2,true)
  // Each output sample covers 4/3 input samples, avoiding a naive decimation.
  for(let i=0;i<count;i++){
    const pos=i*4/3, end=pos+4/3
    let sum=0
    for(let j=Math.floor(pos);j<Math.ceil(end);j++)
      sum+=(input[j]||0)*Math.max(0,Math.min(end,j+1)-Math.max(pos,j))
    v.setInt16(44+i*2,Math.max(-32768,Math.min(32767,Math.round(sum*3/4))),true)
  }
  return new Blob([bytes],{type:'audio/wav'})
}

export function validExamWav(bytes:Uint8Array):boolean {
  if(bytes.byteLength<44+8000||bytes.byteLength>MAX_WAV_BYTES)return false
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  const tag=(at:number,s:string)=>[...s].every((c,i)=>v.getUint8(at+i)===c.charCodeAt(0))
  return tag(0,'RIFF')&&tag(8,'WAVE')&&tag(12,'fmt ')&&tag(36,'data')&&
    v.getUint32(4,true)===bytes.byteLength-8&&v.getUint32(16,true)===16&&
    v.getUint16(20,true)===1&&v.getUint16(22,true)===1&&v.getUint32(24,true)===AUDIO_RATE&&
    v.getUint16(34,true)===16&&v.getUint32(40,true)===bytes.byteLength-44
}


// Browser memory only. Navigation within the app preserves this map;
// reloading or closing the tab discards recordings.
export type SpeakingEvidence={blob:Blob;consent:string;created:number}
const evidenceKey=Symbol.for('de.speaking.exam.browser.evidence.v1')
type EvidenceGlobal=typeof globalThis&{[evidenceKey]?:Map<string,SpeakingEvidence>}
function browserStore(){
  if(typeof window==='undefined')throw Error('browser_only')
  const g=globalThis as EvidenceGlobal
  return g[evidenceKey]??(g[evidenceKey]=new Map())
}
export function putSpeakingEvidence(attempt:string,question:string,blob:Blob,consent:string){
  const store=browserStore(),key=attempt+':'+question,created=Date.now()
  // Expire local evidence even if the learner never opens the results.
  for(const [k,v] of store)if(created-v.created>30*60*1000)store.delete(k)
  if(store.size>=12&&!store.has(key))store.delete(store.keys().next().value!)
  store.set(key,{blob,consent,created})
  window.setTimeout(()=>{if(store.get(key)?.created===created)store.delete(key)},30*60*1000)
}
export function getSpeakingEvidence(attempt:string,question:string){
  const store=browserStore(),key=attempt+':'+question,v=store.get(key)
  if(v&&Date.now()-v.created<=30*60*1000)return v
  store.delete(key);return undefined
}
export function clearSpeakingEvidence(attempt:string,question:string){browserStore().delete(attempt+':'+question)}
