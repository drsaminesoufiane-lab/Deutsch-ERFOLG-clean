import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parseExamImportPackage} from '../../lib/exams/import-package.ts'
const read=name=>JSON.parse(readFileSync(new URL('../de-original-skills-b1/'+name,import.meta.url),'utf8'))
const h=parseExamImportPackage(read('telc-b1-hoeren-drafts.json'))
const first=parseExamImportPackage(JSON.parse(readFileSync(new URL('../de-original-skills-multi/telc-b1-modelltest-01-open-skills.json',import.meta.url),'utf8')))
const p=[...first,...parseExamImportPackage(read('telc-b1-schreiben-sprechen-drafts.json'))]
const r=parseExamImportPackage(read('telc-b1-lesen-teil1-2-drafts.json'))
const s=parseExamImportPackage(read('telc-b1-sprachbausteine-drafts.json'))
assert.equal(h.length,10);assert.equal(p.length,20);assert.equal(r.length,10);assert.equal(s.length,10)
const models=new Set(),ids=new Set()
for(const rev of [...h,...p,...r,...s]){
 assert.equal(rev.level,'b1');assert.deepEqual(rev.providers,['telc']);assert.equal(rev.free_access,false)
 assert.ok(!models.has(rev.model));models.add(rev.model)
 for(const part of rev.content.parts){
  for(const q of part.questions){
   assert.ok(!ids.has(q.id),q.id);ids.add(q.id)
   for(const l of ['fr','en','ar']){
    assert.ok(q.translations[l],q.id+' '+l)
    if(l!=='ar')assert.ok(!/[\u0600-\u06ff]/u.test(JSON.stringify(q.translations[l])),q.id+' '+l)
    if(q.translations[l].options)assert.equal(q.translations[l].options.length,q.options.length)
   }
   if(rev.content.skill==='hoeren'){
    assert.ok(part.audio_transcript.includes(q.evidence),q.id+' evidence')
    assert.deepEqual(q.options,['Richtig','Falsch'])
   }
   if(rev.content.skill==='lesen')assert.ok(part.texts.some(t=>t.body.includes(q.evidence)),q.id+' evidence')
   if(rev.content.skill==='sprachbausteine')assert.ok(part.texts[0].body.includes('…'),q.id+' gaps')
  }
  if(rev.content.skill==='hoeren'){
   assert.equal(part.audio_url,null)
   assert.equal(part.audio_storage.persist_audio_in_supabase,false)
   assert.equal(part.audio_script.turns.map(t=>t.text).join('\n'),part.audio_transcript.replace(/^(?:\d+\. |[A-Z]+: )/gm,''))
  }
 }
}
for(const rev of h){
 assert.deepEqual(rev.content.parts.map(p=>p.questions.length),[5,10,5])
 assert.deepEqual(rev.content.parts.map(p=>p.audio_exam.listen_count),[1,2,2])
 assert.deepEqual(rev.content.parts.map(p=>p.audio_exam.preparation_seconds),[30,60,30])
}
for(const rev of r){
 assert.deepEqual(rev.content.parts.map(p=>p.questions.length),[5,5,10])
 for(const part of [rev.content.parts[0],rev.content.parts[2]]){
  const matches=part.questions.filter(q=>q.answer!==q.none)
  assert.ok(part.questions.every(q=>q.unique))
  assert.equal(new Set(matches.map(q=>q.answer)).size,matches.length)
 }
}
for(const rev of s){
 assert.deepEqual(rev.content.parts.map(p=>p.questions.length),[10,10])
 assert.ok(rev.content.parts[0].questions.every(q=>q.options.length===3))
 const bank=rev.content.parts[1].questions
 assert.ok(bank.every(q=>q.unique))
 assert.ok(bank.every(q=>q.options.length===15&&new Set(q.options).size===15))
 assert.equal(new Set(bank.map(q=>q.answer)).size,10)
}
assert.equal(p.filter(x=>x.content.skill==='schreiben').length,10)
assert.equal(p.filter(x=>x.content.skill==='sprechen').length,10)
for(const rev of p){
 assert.equal(rev.content.parts.length,rev.content.skill==='schreiben'?1:3)
 for(const part of rev.content.parts)assert.ok(part.questions[0].rubric.length)
}
console.log('50 telc B1 drafts: 10 Lesen 1/2, 10 Hören, 10 Schreiben, 10 Sprechen, 10 Sprachbausteine. Import, evidence, translations and structure OK.')
