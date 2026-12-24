import test from 'node:test'
import assert from 'node:assert/strict'
import {duration,skillOrder,remaining,sharedBlock,storageKey,isSession,questionKey,score} from '../../lib/exam-center/engine.ts'
import {assess,scoreProfile} from '../../lib/exam-center/scoring.ts'
test('certification-specific skills and timings',()=>{
 assert.deepEqual(skillOrder('telc'),['lesen','sprachbausteine','hoeren','schreiben','sprechen'])
 assert.equal(skillOrder('goethe').includes('sprachbausteine'),false)
 assert.equal(duration('goethe','b2','schreiben'),75)
 assert.equal(duration('oesd','b2','lesen'),90)
 assert.equal(duration('telc','b2','hoeren'),20)
 assert.equal(sharedBlock('telc','lesen','sprachbausteine'),true)
 assert.equal(sharedBlock('goethe','lesen','hoeren'),false)
})
test('local session isolation and deadline',()=>{
 const s={version:1,model:2,provider:'goethe',level:'b1',mode:'exam',scope:'lesen',position:{skill:'lesen',part:0,question:0},answers:{},marked:[],deadline:10000,finished:false,completed:[]}
 assert.equal(isSession(s,'goethe','b1','exam','lesen',2),true)
 assert.equal(isSession(s,'goethe','b1','exam','lesen',1),false)
 assert.notEqual(storageKey('goethe','b1','exam','lesen',1),storageKey('goethe','b1','exam','lesen',2))
 assert.equal(remaining(10000,9200),1);assert.equal(remaining(10000,12000),0)
 assert.equal(questionKey('lesen','q1'),'lesen:q1')
 assert.deepEqual(score([{id:'q1',prompt:'',options:['a','b'],answer:1}],{'lesen:q1':1},'lesen'),{correct:1,total:1,percent:100})
})
test('passing requires all graded modules and correct certification thresholds',()=>{
 assert.equal(assess('goethe','b1',{lesen:100}),null)
 assert.equal(assess('goethe','b1',{lesen:59,hoeren:100,schreiben:100,sprechen:100})?.passed,false)
 assert.equal(assess('telc','b1',{lesen:75,sprachbausteine:30,hoeren:75,schreiben:45,sprechen:44})?.passed,false)
 assert.equal(assess('telc','b2',{lesen:75,sprachbausteine:30,hoeren:75,schreiben:45,sprechen:45})?.passed,true)
 assert.equal(scoreProfile('oesd','b2').maximum.sprechen,30)
})
import {withoutSolutions} from '../../lib/exam-center/preview-sanitize.ts'
test('simulation excludes solutions, explanations and transcripts',()=>{
 const catalog={goethe:{hoeren:{title:'T',minutes:40,skill:'hoeren',parts:[{title:'P',instruction:'Listen',audio_transcript:'secret',audio_script:{turns:['secret']},translations:{fr:{instruction:'secret'}},questions:[{id:'q',prompt:'Q',options:['A','B'],answer:1,why:'secret',evidence:'secret',translations:{fr:{why:'secret'}}}]}]}},oesd:{},telc:{}}
 const clean=withoutSolutions(catalog)
 assert.equal(JSON.stringify(clean).includes('secret'),false)
 assert.equal(clean.goethe.hoeren.parts[0].questions[0].answer,undefined)
 assert.equal(catalog.goethe.hoeren.parts[0].questions[0].answer,1)
})
