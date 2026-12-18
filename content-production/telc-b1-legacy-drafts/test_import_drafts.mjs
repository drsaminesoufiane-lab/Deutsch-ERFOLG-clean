import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {parseExamImportPackage} from '../../lib/exams/import-package.ts'
const root=fileURLToPath(new URL('../de-original-skills-multi/telc-b1-lesen-teil-3-drafts/',import.meta.url))
const files=readdirSync(root).filter(f=>f.endsWith('.json')).sort()
assert.equal(files.length,21)
const models=new Set(), fingerprints=new Set()
for(const file of files){
 const [revision]=parseExamImportPackage(JSON.parse(readFileSync(root+'/'+file,'utf8')))
 assert.equal(revision.level,'b1');assert.deepEqual(revision.providers,['telc'])
 assert.equal(revision.free_access,false)
 assert.ok(!models.has(revision.model));models.add(revision.model)
 const [part]=revision.content.parts
 assert.equal(part.texts.length,12);assert.equal(part.questions.length,10)
 const signature=JSON.stringify([part.texts.map(t=>t.body).sort(),part.questions.map(q=>q.prompt).sort()])
 assert.ok(!fingerprints.has(signature),'duplicate content '+file);fingerprints.add(signature)
 for(const q of part.questions){
  const evidence=q.evidence
  if(q.options[q.answer]!=='Keine passende Anzeige')assert.ok(evidence&&part.texts.some(t=>t.body.includes(evidence)),file+' evidence')
  else assert.equal(evidence,'')
  assert.ok(q.why.trim())
  for(const lang of ['fr','en','ar'])assert.ok(q.translations[lang].prompt&&q.translations[lang].why)
 }
}
console.log('21 packages / 210 questions: application parser, uniqueness, evidence and translations OK')

const batch=JSON.parse(readFileSync(new URL('../de-original-skills-multi/telc-b1-import-drafts.json',import.meta.url),'utf8'))
const imported=parseExamImportPackage(batch)
assert.equal(imported.length,23)
assert.equal(new Set(imported.map(r=>r.model )).size,23)
assert.ok(imported.every(r=>r.level==='b1'&&r.providers.length===1&&r.providers[0]==='telc'&&!r.free_access))
assert.equal(imported.filter(r=>r.content.skill==='lesen').length,21)
assert.equal(imported.filter(r=>r.content.skill==='schreiben').length,1)
assert.equal(imported.filter(r=>r.content.skill==='sprechen').length,1)
console.log('Batch: 21 reading drafts and 2 productive modules validated for import')
