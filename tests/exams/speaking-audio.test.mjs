import test from 'node:test'
import assert from 'node:assert/strict'
import {pcm16ToExamWav,validExamWav,AUDIO_RATE,MAX_WAV_BYTES} from '../../lib/exams/speaking-audio.ts'

test('bounded mono PCM WAV is valid and resampled to 12 kHz',async()=>{
 const blob=pcm16ToExamWav([new Int16Array(16000).fill(1000)])
 const bytes=new Uint8Array(await blob.arrayBuffer())
 assert.equal(blob.type,'audio/wav')
 assert.equal(bytes.length,44+12000*2)
 assert.equal(validExamWav(bytes),true)
 const view=new DataView(bytes.buffer)
 assert.equal(view.getUint32(24,true),AUDIO_RATE)
 assert.equal(view.getInt16(44,true),1000)
 bytes[0]=0
 assert.equal(validExamWav(bytes),false)
})
test('oversize and truncated audio is rejected',async()=>{
 const blob=pcm16ToExamWav([new Int16Array(16000*181)])
 assert.equal(blob.size,MAX_WAV_BYTES)
 assert.equal(validExamWav(new Uint8Array(await blob.arrayBuffer())),true)
 assert.equal(validExamWav(new Uint8Array(43)),false)
 assert.equal(validExamWav(new Uint8Array(MAX_WAV_BYTES+1)),false)
})
