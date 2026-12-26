import test from 'node:test'
import assert from 'node:assert/strict'
import {createHmac} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {digest,validateReceipt,verifySignature,matchesScript} from '../../lib/exams/hearing-sync.mjs'
const gen={model:'gemini-3.8-flash-lite-tts',level:'b1',target_wpm:132,style:'klar',voices:{A:'Kore'},turns:[{speaker:'A',text:'Der Bus kommt.'}]}
const fp=digest(gen),sha='b'.repeat(64)
function receipt(){return {fingerprint:fp,generation:gen,reference:{public_id:'deutsch-erfolg/hoeren/'+fp,asset_id:'test',version:123,resource_type:'video',type:'authenticated',format:'mp3',sha256:sha,bytes:2048},quality:{sha256:sha,state:'automated-approved',transcript_similarity:1,evidence_min_similarity:1,metrics:{lufs:-18,true_peak_db:-1.5,seconds:10},review:{clear_german:true,natural_delivery:true,clear_speaker_changes:true,issues:[]}},links:[{provider:'goethe',package:'goethe-test',part:1}]}}
test('accepts valid receipt, rejects changed audio, missing QA and public delivery',()=>{
 assert.equal(validateReceipt(receipt()).fingerprint,fp)
 for(const mutate of [x=>x.quality.sha256='c'.repeat(64),x=>x.quality.state='needs-review',x=>x.reference.type='upload',x=>x.generation.turns=[{speaker:'A',text:'Changed'}],x=>x.quality.evidence_min_similarity=.9]){
  const x=receipt();mutate(x);assert.throws(()=>validateReceipt(x))
 }
})
test('signature binds body, timestamp and secret',()=>{
 const body=Buffer.from('{"ok":true}'),stamp='1798243200',secret='s'.repeat(40),sig=createHmac('sha256',secret).update(stamp+'.').update(body).digest('hex')
 assert.equal(verifySignature(body,stamp,sig,secret,Number(stamp)*1000),true)
 assert.equal(verifySignature(body,stamp,sig,secret,Number(stamp)*1000+301000),false)
 assert.equal(verifySignature(Buffer.from('changed'),stamp,sig,secret,Number(stamp)*1000),false)
})
test('rejects mismatched speaker voices and script',()=>{
 const script={style:'klar',speakers:[{speaker:'A',voice:'de-natural-clear'}],turns:gen.turns}
 assert.equal(matchesScript(gen,script),true)
 assert.equal(matchesScript(gen,{...script,speakers:[{speaker:'A',voice:'de-male-clear'}]}),false)
 assert.equal(matchesScript(gen,{...script,turns:[{speaker:'A',text:'Anders'}]}),false)
})
test('all committed B1 manifest references match the actual scripts',()=>{
 const base=new URL('../../content-production/',import.meta.url)
 const assets=JSON.parse(readFileSync(new URL('audio-preparation/goethe-oesd-b1-manifest.json',base))).assets
 for(const asset of assets)for(const ref of asset.references){
  const folder=ref.provider==='goethe'?'de-original-skills-b1':'de-original-skills-multi'
  const doc=JSON.parse(readFileSync(new URL(folder+'/'+ref.package+'-skills.json',base)))
  const part=doc.revisions.find(r=>r.content.skill==='hoeren').content.parts[ref.part-1]
  assert.equal(matchesScript(asset.generation,part.audio_script),true,ref.package+'/'+ref.part)
 }
})
