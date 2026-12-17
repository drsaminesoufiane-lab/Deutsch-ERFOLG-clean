import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parseExamImportPackage,findImportModelCollisions} from '../../lib/exams/import-package.ts'
const packageData=JSON.parse(readFileSync(new URL('../../content-production/de-original-skills-b1/goethe-b1-modelltest-03-skills.json',import.meta.url),'utf8'))
test('accepts the multilingual Goethe B1 skill package and keeps audio pending',()=>{
 const parsed=parseExamImportPackage(packageData)
 assert.equal(parsed.length,3)
 assert.deepEqual(parsed.map(x=>x.content.skill),['hoeren','schreiben','sprechen'])
 assert.equal(parsed[0].content.parts.reduce((n,p)=>n+p.questions.length,0),30)
 assert.ok(parsed[0].content.parts.every(p=>!p.audio_url))
})
test('rejects missing question translations before any writes',()=>{
 const malformed=structuredClone(packageData);delete malformed.revisions[0].content.parts[0].questions[0].translations.ar
 assert.throws(()=>parseExamImportPackage(malformed),/traductions invalides/)
})
test('rejects unsupported certification-skill combinations',()=>{
 const malformed=structuredClone(packageData);malformed.revisions[0].providers=['oesd'];malformed.revisions[0].content.skill='sprachbausteine'
 assert.throws(()=>parseExamImportPackage(malformed),/ne propose pas/)
})
test('detects existing model ids without mutating the catalogue',()=>{
 const parsed=parseExamImportPackage(packageData)
 assert.deepEqual(findImportModelCollisions(parsed,[{model:'goethe-b1-mt03-hoeren'}]),['goethe-b1-mt03-hoeren'])
})
