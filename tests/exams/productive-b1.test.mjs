import test from 'node:test'
import assert from 'node:assert/strict'
import {isModularB1,writingMaxima,speakingMaxima,speakingSeconds,rubricPoints,aggregateB1,serializeSpokenAnswer,parseSpokenAnswer,composeB1Task} from '../../lib/exams/productive-b1.ts'
test('B1 modular scoring and task boundaries',()=>{
 assert.equal(isModularB1('goethe','b1'),true)
 assert.equal(isModularB1('oesd','B1'),true)
 assert.equal(isModularB1('telc','b1'),false)
 assert.deepEqual([0,1,2].map(i=>writingMaxima(i).reduce((a,b)=>a+b,0)),[40,40,20])
 assert.deepEqual([0,1,2].map(i=>speakingMaxima(i).reduce((a,b)=>a+b,0)),[28,40,16])
 assert.deepEqual([0,1,2].map(speakingSeconds),[180,180,120])
 assert.deepEqual(rubricPoints([0,4,4,4],writingMaxima(0),true),[0,0,0,0])
 assert.deepEqual(rubricPoints([4,3,2,1],writingMaxima(2),true),[4,3,3,1.5])
 assert.equal(rubricPoints([4,5], [10,10]),null)
})
test('aggregate requires correct part and scale',()=>{
 const reports=[40,40,20].map((points,part)=>({points,maximum:points,part}))
 assert.deepEqual(aggregateB1('schreiben',reports),{points:100,maximum:100,complete:true})
 assert.deepEqual(aggregateB1('sprechen',[undefined,undefined,undefined]),{points:0,maximum:100,complete:false})
 assert.equal(aggregateB1('schreiben',[reports[1],reports[0],reports[2]]),null)
})
test('oral answers accept bounded transcripts only',()=>{
 const lines=[{role:'student',text:'Guten Tag.'},{role:'examiner',text:'Danke.'}]
 assert.deepEqual(parseSpokenAnswer(serializeSpokenAnswer(lines)),lines)
 assert.equal(parseSpokenAnswer('not json'),null)
 assert.equal(parseSpokenAnswer('[{"role":"other","text":"x"}]'),null)
})

test('stimuli include source texts without repeating the instruction',()=>{
 assert.equal(composeB1Task({instruction:'Write',texts:[{title:'Email',body:'Hallo'}]},'Write'),'Write\n\nEmail\nHallo')
 assert.ok(composeB1Task({instruction:'x'.repeat(6000)},'task').length<=5000)
})


test('oral pronunciation is assessed once across all parts',()=>{
 const reports=[28,40,16].map((points,part)=>({points,maximum:points,part,
   acoustic:{pronunciation:{score:12,maxScore:16}}}))
 assert.deepEqual(aggregateB1('sprechen',reports),{points:96,maximum:100,complete:true})
 assert.deepEqual(aggregateB1('sprechen',reports.map(({acoustic,...r})=>r)),{points:84,maximum:84,complete:true})
 assert.equal(aggregateB1('sprechen',[reports[0],{part:1,points:40,maximum:40},reports[2]]).complete,false)
 assert.equal(aggregateB1('sprechen',[reports[1],reports[0],reports[2]]),null)
})

test('unanswered parts do not invent pronunciation evidence',()=>{
 const reports=[{part:0,points:28,maximum:28,acoustic:{pronunciation:{score:12,maxScore:16}}},
   {part:1,points:0,maximum:40,unanswered:true},{part:2,points:0,maximum:16,unanswered:true}]
 assert.deepEqual(aggregateB1('sprechen',reports),{points:40,maximum:100,complete:true})
})
