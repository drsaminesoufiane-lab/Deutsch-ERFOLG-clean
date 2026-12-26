import {createHash,createHmac,timingSafeEqual} from 'node:crypto'
const hex=/^[a-f0-9]{64}$/
const ordered=v=>Array.isArray(v)?v.map(ordered):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,ordered(v[k])])):v
export const canonical=v=>JSON.stringify(ordered(v))
export const digest=v=>createHash('sha256').update(canonical(v)).digest('hex')
export function verifySignature(raw,stamp,signature,secret,now=Date.now()){
 if(!secret||!/^\d{10}$/.test(stamp||'')||!hex.test(signature||'')||Math.abs(now/1000-Number(stamp))>300)return false
 const expected=createHmac('sha256',secret).update(stamp+'.').update(raw).digest()
 return timingSafeEqual(expected,Buffer.from(signature,'hex'))
}
export function validateReceipt(x){
 const g=x?.generation,q=x?.quality,r=x?.reference
 if(!hex.test(x?.fingerprint||'')||!hex.test(r?.sha256||'')||!g||!q||!r)throw Error('invalid_receipt')
 const {model,level,target_wpm,style,voices,turns}=g
 if(model!=='gemini-3.8-flash-lite-tts'||!['b1','b2'].includes(level)||!Number.isFinite(target_wpm)||target_wpm<(level==='b1'?125:140)||target_wpm>(level==='b1'?140:155)||typeof style!=='string'||!voices||!Object.keys(voices).length||Object.keys(voices).length>4||!Array.isArray(turns)||!turns.length||turns.some(t=>typeof t?.speaker!=='string'||typeof t?.text!=='string'||!t.text.trim()||!Object.hasOwn(voices,t.speaker)))throw Error('invalid_generation')
 if(digest({model,level,target_wpm,style,voices,turns})!==x.fingerprint)throw Error('fingerprint_mismatch')
 if(r.public_id!=='deutsch-erfolg/hoeren/'+x.fingerprint||r.type!=='authenticated'||r.resource_type!=='video'||r.format!=='mp3'||!Number.isSafeInteger(r.version)||r.version<1||!Number.isSafeInteger(r.bytes)||r.bytes<1024||r.bytes>20971520||typeof r.asset_id!=='string'||!r.asset_id)throw Error('invalid_cloud_reference')
 if(q.sha256!==r.sha256||q.state!=='automated-approved'||q.transcript_similarity<.96||q.evidence_min_similarity!==1||!Number.isFinite(q.transcript_similarity)||!Number.isFinite(q.metrics?.lufs)||Math.abs(q.metrics.lufs+18)>1||!Number.isFinite(q.metrics?.true_peak_db)||q.metrics.true_peak_db> -1||!Number.isFinite(q.metrics?.seconds)||q.metrics.seconds<1||q.review?.clear_german!==true||q.review?.natural_delivery!==true||q.review?.clear_speaker_changes!==true||!Array.isArray(q.review?.issues)||q.review.issues.length)throw Error('quality_not_approved')
 if(!Array.isArray(x.links)||!x.links.length||x.links.length>20||x.links.some(l=>!['goethe','oesd','telc'].includes(l.provider)||typeof l.package!=='string'||!/^[a-z0-9-]{3,100}$/.test(l.package)||!Number.isInteger(l.part)||l.part<1||l.part>20))throw Error('invalid_links')
 return x
}
const aliases={'de-natural-clear':'Kore','de-natural-warm':'Sulafat','de-natural-low':'Orus','de-female-clear':'Kore','de-female-natural':'Aoede','de-female-warm':'Sulafat','de-male-clear':'Charon','de-male-warm':'Algieba','de-male-calm':'Orus','de-male-natural':'Orus'}
export function matchesScript(g,script){
 const turns=script?.turns,speakers=script?.speakers
 const assigned={},used=new Set()
 if(!Array.isArray(speakers))return false
 for(const s of speakers){
  let voice=aliases[s.voice]
  if(!voice)return false
  if(used.has(voice))voice=['Kore','Charon','Sulafat','Algieba','Orus'].find(v=>!used.has(v))
  if(!voice||Object.hasOwn(assigned,s.speaker))return false
  assigned[s.speaker]=voice;used.add(voice)
 }
 if(canonical(assigned)!==canonical(g.voices))return false
 return Array.isArray(turns)&&Array.isArray(speakers)&&canonical(turns.map(t=>({speaker:t.speaker,text:t.text})))===canonical(g.turns)&&String(script.style||'')===g.style&&speakers.length===Object.keys(g.voices).length&&speakers.every(s=>Object.hasOwn(g.voices,s.speaker))
}
