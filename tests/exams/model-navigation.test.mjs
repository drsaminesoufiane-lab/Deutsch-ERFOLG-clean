import test from 'node:test'
import assert from 'node:assert/strict'
import {matchingModelRevision,revisionSkill} from '../../lib/exams/model-navigation.ts'

test('model navigation retains the matching skill revision',()=>{
 const model={id:'reading',title:'Goethe B1 · Modelltest 03'}
 const writing={id:'writing',title:'Goethe B1 · Schreiben · Modelltest 03'}
 assert.equal(matchingModelRevision(model,[writing,{id:'other',title:'Modelltest 04'}]),writing)
 assert.equal(matchingModelRevision(model,[{id:'a',title:'Modelltest 03'},{id:'b',title:'Modelltest 03'}]),undefined)
 assert.equal(matchingModelRevision(model,[model]),model)
 assert.equal(matchingModelRevision(model,[{id:'other',title:'Modelltest 04'}]),undefined)
})
test('legacy attempt resolves only an unambiguous revision',()=>{
 const catalogs=[{skill:'lesen',rows:[{id:'r'}]},{skill:'sprechen',rows:[{id:'s'}]}]
 assert.equal(revisionSkill('s',catalogs),'sprechen')
 assert.equal(revisionSkill('missing',catalogs),undefined)
 assert.equal(revisionSkill('s',[...catalogs,{skill:'hoeren',rows:[{id:'s'}]}]),undefined)
})
