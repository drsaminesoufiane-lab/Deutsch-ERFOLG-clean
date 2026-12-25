import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {skillOrder,duration} from '../../lib/exam-center/engine.ts'
import {withoutSolutions} from '../../lib/exam-center/preview-sanitize.ts'
const catalogs=Array.from({length:10},(_,i)=>JSON.parse(readFileSync(new URL('../../lib/exam-center/catalog/b2-m'+String(i+1).padStart(2,'0')+'.json',import.meta.url),'utf8')))
test('B2 demonstrations cover each certification and skill with unique IDs and translations',()=>{
 for(const catalog of catalogs){
 const ids=new Set()
 for(const provider of ['goethe','oesd','telc']){
  assert.deepEqual(Object.keys(catalog[provider]).sort(),skillOrder(provider).sort())
  for(const [skill,c] of Object.entries(catalog[provider])){
   assert.equal(c.minutes,duration(provider,'b2',skill))
   assert.ok(c.parts.length)
   for(const p of c.parts){
    for(const lang of ['fr','en','ar'])assert.ok(p.translations?.[lang]?.instruction)
    if(skill==='hoeren'){assert.ok(p.audio_transcript);assert.equal(p.preview_audio,undefined)}
    for(const q of p.questions){
     assert.ok(!ids.has(q.id));ids.add(q.id)
     for(const lang of ['fr','en','ar'])assert.ok(q.translations?.[lang]?.prompt)
     if(q.options.length){assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length);assert.ok(q.why)}
    }
   }
  }
 }
 }
})
test('B2 exam payload strips answers and audio scripts',()=>{
 for(const catalog of catalogs){
 const clean=withoutSolutions(catalog)
 for(const modules of Object.values(clean))for(const c of Object.values(modules))for(const p of c.parts){
  assert.equal(p.audio_transcript,undefined)
  for(const q of p.questions){assert.equal(q.answer,undefined);assert.equal(q.why,undefined)}
 } }
})
