import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {skillOrder,duration,score,isCorrect} from '../../lib/exam-center/engine.ts'
import {withoutSolutions} from '../../lib/exam-center/preview-sanitize.ts'
const read=(p,i)=>JSON.parse(readFileSync(new URL('../../lib/exam-center/catalog/b2-full/'+p+'-m'+String(i).padStart(2,'0')+'.json',import.meta.url),'utf8'))
test('30 B2 papers have certification-specific sections and multilingual corrections',()=>{
 const counts={
  goethe:{lesen:[9,6,6,6,3],hoeren:[2,2,2,2,2,6,6,8],schreiben:[1,1],sprechen:[1,1]},
  oesd:{lesen:[5,5,20,10],hoeren:[10,30],schreiben:[1,1],sprechen:[1,1,1]},
  telc:{lesen:[5,5,10],sprachbausteine:[10,10],hoeren:[5,10,5],schreiben:[1],sprechen:[1,1,1]}
 }
 const ids=new Set()
 for(const provider of Object.keys(counts))for(let i=1;i<=10;i++){
  const cat=read(provider,i)
  assert.deepEqual(Object.keys(cat).sort(),skillOrder(provider).sort())
  for(const [skill,c] of Object.entries(cat)){
   assert.equal(c.skill,skill)
   assert.equal(c.minutes,duration(provider,'b2',skill))
   assert.deepEqual(c.parts.map(p=>p.questions.length),counts[provider][skill])
   for(const p of c.parts){
    for(const l of ['fr','en','ar'])assert.ok(p.translations?.[l]?.instruction)
    if(skill==='hoeren'){
     assert.ok(p.audio_transcript)
     for(const l of ['fr','en','ar'])assert.ok(p.audio_translations?.[l])
     assert.equal(p.preview_audio,undefined)
    }
    if(p.image)assert.ok(existsSync('public'+p.image))
    for(const q of p.questions){
     assert.ok(!ids.has(q.id),q.id);ids.add(q.id)
     for(const l of ['fr','en','ar'])assert.ok(q.translations?.[l]?.prompt,q.id)
     if(q.options.length){
      assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length,q.id)
      assert.equal(new Set(q.options).size,q.options.length,q.id)
     }
     if(q.response_type==='gap')assert.equal(typeof q.answer,'string')
     if(q.response_type!=='text'&&q.response_type!=='audio'){
      assert.ok(q.why,q.id)
      for(const l of ['fr','en','ar'])assert.ok(q.translations[l].why,q.id)
     }
    }
   }
  }
  const clean=withoutSolutions({goethe:{},oesd:{},telc:{},[provider]:cat})
  for(const c of Object.values(clean[provider]))for(const p of c.parts){
   assert.equal(p.audio_transcript,undefined)
   for(const q of p.questions){assert.equal(q.answer,undefined);assert.equal(q.accepted,undefined);assert.equal(q.why,undefined)}
  }
 }
})
test('open German gaps accept approved alternatives and normalize case and whitespace',()=>{
 const q={id:'g',prompt:'',options:[],answer:'bei',accepted:['auf'],response_type:'gap'}
 assert.ok(isCorrect(q,'  BEI '))
 assert.ok(isCorrect(q,'auf'))
 assert.deepEqual(score([q],{'lesen:g':'bei'},'lesen'),{correct:1,total:1,percent:100})
 assert.equal(isCorrect(q,'von'),false)
})
