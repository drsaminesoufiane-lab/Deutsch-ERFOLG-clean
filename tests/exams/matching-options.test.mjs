import test from 'node:test'
import assert from 'node:assert/strict'
import {isOptionTaken} from '../../lib/exams/matching-options.ts'
const base={optionCount:13,index:2,question:'b',questions:['a','b','c'],answers:{a:2,c:12}}
test('matching advertisements cannot be reused, except X',()=>{
 const input={...base,instruction:'Jede Anzeige darf nur einmal gewählt werden. Wählen Sie X, wenn keine passt.'}
 assert.equal(isOptionTaken(input),true)
 assert.equal(isOptionTaken({...input,index:12}),false)
 assert.equal(isOptionTaken({...input,index:4}),false)
})
test('word bank is unique and ordinary choices remain reusable',()=>{
 const input={...base,instruction:'Jedes Wort darf höchstens einmal verwendet werden.'}
 assert.equal(isOptionTaken(input),true)
 assert.equal(isOptionTaken({...base,instruction:'Wählen Sie a, b oder c.'}),false)
 assert.equal(isOptionTaken({...base,instruction:'',unique:true,none:12,index:12}),false)
})
