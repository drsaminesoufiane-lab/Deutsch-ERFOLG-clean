import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {prepareListeningPart,prepareReadingPart} from '../../lib/exams/b2-editorial-adapter.mjs'
const catalog=(p,n)=>JSON.parse(readFileSync(new URL('../../lib/exam-center/catalog/b2-full/'+p+'-m'+String(n).padStart(2,'0')+'.json',import.meta.url),'utf8'))
test('B2 reading and supported listening packages retain source keys and linked evidence',()=>{
 let unsupportedPanels=0
 for(const provider of ['goethe','oesd','telc'])for(let n=1;n<=10;n++){
  const source=catalog(provider,n)
  for(const [i,p] of source.lesen.parts.entries()){
   const prepared=prepareReadingPart(p,provider,i)
   assert.deepEqual(prepared.questions.map(q=>[q.id,q.answer,q.options]),p.questions.map(q=>[q.id,q.answer,q.options]))
   for(const q of prepared.questions){
    if(q.response_type!=='gap')assert.ok(prepared.texts.some(t=>t.body.replace(/\s+/g,' ').includes(q.evidence.replace(/\s+/g,' '))))
    for(const lang of ['fr','en','ar'])assert.ok(q.translations[lang].prompt&&q.translations[lang].why)
   }
  }
  for(const p of source.hoeren.parts){
   const roles=new Set([...p.audio_transcript.matchAll(/(?:^|\s)(A|B|C|Moderation):\s+/g)].map(m=>m[1]))
   if(roles.size>3){
    assert.throws(()=>prepareListeningPart(p),/speaker_assignment_review_required/)
    unsupportedPanels++
    continue
   }
   const prepared=prepareListeningPart(p)
   assert.equal(prepared.audio_transcript,p.audio_transcript)
   for(const q of prepared.questions)assert.ok(prepared.audio_script.turns.map(t=>t.text).join(' ').replace(/\s+/g,' ').includes(q.evidence))
   assert.deepEqual(prepared.questions.map(q=>q.answer),p.questions.map(q=>q.answer))
  }
 }
 assert.equal(unsupportedPanels,10)
})
test('missing audio evidence fails closed',()=>{
 assert.throws(()=>prepareListeningPart({audio_transcript:'Der Bus kommt.',questions:[{evidence:'Der Zug kommt.'}]}))
})
