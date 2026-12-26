import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {prepareListeningPart,prepareReadingPart} from '../../lib/exams/b2-editorial-adapter.mjs'
const catalog=(p,n)=>JSON.parse(readFileSync(new URL('../../lib/exam-center/catalog/b2-full/'+p+'-m'+String(n).padStart(2,'0')+'.json',import.meta.url),'utf8'))
test('B2 reading and supported listening packages retain source keys and linked evidence',()=>{
 let fourSpeakerPanels=0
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
   if(roles.size===4)fourSpeakerPanels++
   const prepared=prepareListeningPart(p)
   assert.equal(new Set(prepared.audio_script.speakers.map(s=>s.voice)).size,prepared.audio_script.speakers.length)
   assert.equal(prepared.audio_transcript,p.audio_transcript)
   for(const q of prepared.questions)assert.ok(prepared.audio_script.turns.map(t=>t.text).join(' ').replace(/\s+/g,' ').includes(q.evidence))
   assert.deepEqual(prepared.questions.map(q=>q.answer),p.questions.map(q=>q.answer))
  }
 }
 assert.equal(fourSpeakerPanels,10)
 assert.throws(()=>prepareListeningPart({audio_transcript:'Einleitung. A: Eins. B: Zwei. C: Drei. Moderation: Vier.',questions:[]}),/speaker_assignment_review_required/)
})
test('Goethe B2 short announcements retain context and translated evidence',()=>{
 for(let n=1;n<=10;n++)for(const p of catalog('goethe',n).hoeren.parts.slice(0,5)){
  assert.ok(p.audio_transcript.split(/\s+/).length>=25)
  for(const lang of ['fr','en','ar'])assert.ok(p.audio_translations[lang]?.trim())
  for(const q of p.questions)assert.ok(q.why.includes(q.evidence))
 }
})
test('missing audio evidence fails closed',()=>{
 assert.throws(()=>prepareListeningPart({audio_transcript:'Der Bus kommt.',questions:[{evidence:'Der Zug kommt.'}]}))
})
