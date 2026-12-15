import test from 'node:test'
import assert from 'node:assert/strict'
import { audioFingerprint } from '../../lib/exams/hearing-fingerprint.mjs'

const base={
 text:[{speaker:'Anna',text:'Guten Morgen.'},{speaker:'Ben',text:'Guten Morgen!'}],
 model:'gemini-3.8-flash-lite-tts',
 speakers:[{speaker:'Anna',voice:'Kore'},{speaker:'Ben',voice:'Puck'}],
 generation:{level:'b1',format:'mp3-mono-64-24k'},
}

test('identical scripts and voice configuration deduplicate independent of key order',()=>{
 assert.equal(audioFingerprint(base),audioFingerprint({...base,generation:{format:'mp3-mono-64-24k',level:'b1'}}))
})

test('voice, text, model, or level changes create a different audio identity',()=>{
 assert.notEqual(audioFingerprint(base),audioFingerprint({...base,speakers:[{speaker:'Anna',voice:'Kore'},{speaker:'Ben',voice:'Charon'}]}))
 assert.notEqual(audioFingerprint(base),audioFingerprint({...base,text:[...base.text,{speaker:'Anna',text:'Auf Wiedersehen.'}]}))
 assert.notEqual(audioFingerprint(base),audioFingerprint({...base,model:'gemini-other-tts'}))
 assert.notEqual(audioFingerprint(base),audioFingerprint({...base,generation:{...base.generation,level:'b2'}}))
})
