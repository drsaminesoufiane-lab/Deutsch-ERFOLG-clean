import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parseExamImportPackage} from '../../lib/exams/import-package.ts'
const data=JSON.parse(readFileSync(new URL('../de-original-skills-multi/telc-b1-other-teils-drafts.json',import.meta.url),'utf8'))
const revisions=parseExamImportPackage(data)
assert.equal(revisions.length,4)
assert.equal(new Set(revisions.map(r=>r.model)).size,4)
const counts=[5,5,10,10]
for(const [i,r] of revisions.entries()){
 assert.equal(r.level,'b1');assert.equal(r.free_access,false);assert.deepEqual(r.providers,['telc'])
 const [p]=r.content.parts
 assert.equal(p.questions.length,counts[i]);assert.ok(p.texts.length)
 for(const lang of ['fr','en','ar'])assert.equal(p.translations[lang].texts.length,p.texts.length)
 for(const q of p.questions){
  assert.ok(q.options[q.answer]);assert.ok(q.why)
  for(const lang of ['fr','en','ar']){
   assert.ok(q.translations[lang].prompt&&q.translations[lang].why)
   assert.equal(q.translations[lang].options.length,q.options.length)
  }
  if(r.content.skill==='lesen')assert.ok(p.texts.some(t=>t.body.includes(q.evidence)))
 }
}
assert.deepEqual(revisions[0].content.parts[0].questions.map(q=>q.answer),[1,5,0,9,7])
assert.deepEqual(revisions[2].content.parts[0].questions.map(q=>q.options[q.answer]),['arbeite','in','diesem','Kontakt','besonders','ihr','hart','weil','aber','hast'])
assert.deepEqual(revisions[3].content.parts[0].questions.map(q=>q.options[q.answer]),['mich','Bekannte','dafür','an','welche','dass','sehr','kann','mit','bereits'])
console.log('4 modules, 30 tasks: parser, answers, evidence and translations OK')
