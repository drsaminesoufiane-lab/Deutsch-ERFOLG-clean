import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire,Module} from 'node:module'
import {readFileSync} from 'node:fs'
const require=createRequire(import.meta.url),ts=require('typescript')
const old=Module._extensions['.ts']
Module._extensions['.ts']=(module,file)=>module._compile(ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,file)
const b=require('../../lib/exams/global-b1.ts'),storage=require('../../lib/exams/global-b1-storage.ts'),hearing=require('../../lib/exams/hearing-preparation.ts')
if(old)Module._extensions['.ts']=old;else delete Module._extensions['.ts']
const model=(id,n,minutes=65)=>({id,title:'Modelltest '+String(n).padStart(2,'0'),minutes,parts:({lesen:5,hoeren:4,schreiben:3,sprechen:3})[id.replace(/2$/,'')]})
const catalogs=()=>Object.fromEntries(b.globalB1Skills.map((s,i)=>[s,[model(s,1,[65,40,60,30][i]),model(s+'2',2,[65,40,60,30][i])]]))
test('only complete unambiguous models can start',()=>{
 const c=catalogs();c.hoeren.push(model('duplicate',2));c.schreiben.shift()
 assert.deepEqual(b.globalB1Plans(c).map(p=>p.number),[])
 const plans=b.globalB1Plans(catalogs());assert.deepEqual(plans.map(p=>p.number),[1,2])
 const session=b.newGlobalB1Session('goethe',plans[0],'session','2026-01-01')
 assert.deepEqual(session.revisions,{lesen:'lesen',hoeren:'hoeren',schreiben:'schreiben',sprechen:'sprechen'})
})
test('score requires completed assessments and preserves independent pass thresholds',()=>{
 const attempt={finished:'2026-01-01',score:75,parts:[0,1,2].map(i=>({questions:[{id:'q'+i}]})),answers:{q0:'text',q1:'text',q2:'text'}}
 assert.equal(b.globalB1Percent('lesen',attempt),75)
 assert.equal(b.globalB1Percent('hoeren',{...attempt,finished:null}),null)
 const tasks=[40,40,20].map((maximum,part)=>({part,id:'q'+part,evaluation:{part,maximum,points:maximum/2}}))
 assert.equal(b.globalB1Percent('schreiben',attempt,tasks),50)
 assert.equal(b.globalB1Percent('schreiben',attempt,tasks.slice(0,2)),null)
 assert.deepEqual(b.globalB1Summary({lesen:80,hoeren:80,schreiben:50,sprechen:90}),{average:75,allPassed:false})
 assert.equal(b.globalB1Summary({lesen:80}),null)
})
test('local session references are scoped to user and certification, and cannot be rebound',()=>{
 const values=new Map();globalThis.localStorage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)}
 const session=b.newGlobalB1Session('oesd',b.globalB1Plans(catalogs())[0],'id','now')
 assert.ok(storage.saveGlobalB1('alice',session))
 assert.ok(storage.updateGlobalB1Attempt('alice','oesd','id','lesen','attempt'))
 assert.equal(storage.updateGlobalB1Attempt('alice','oesd','id','lesen','other'),false)
 assert.deepEqual(storage.listGlobalB1('bob','oesd'),[])
 assert.deepEqual(storage.listGlobalB1('alice','goethe'),[])
 assert.equal(storage.listGlobalB1('alice','oesd')[0].attempts.lesen,'attempt')
 delete globalThis.localStorage
})

test('B1 preparation windows follow the editorial audio plans',()=>{
 assert.equal(hearing.hearingPreparation('goethe','b1',3,1),60)
 assert.equal(hearing.hearingPreparation('oesd','b1',10,2),45)
 assert.equal(hearing.hearingPreparation('goethe','b1',1,3),30)
 assert.equal(hearing.hearingPreparation('telc','b2',3,1),10)
})
