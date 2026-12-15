import test from 'node:test'
import assert from 'node:assert/strict'
import {inspectMonoMp3,measuredSpeechWpm,rateForTargetWpm,stretchMonoPcm,validateHearingScript} from '../../lib/exams/hearing-audio.ts'

test('WSOLA lengthens speech while keeping its pitch',()=>{
 const sampleRate=24000,frequency=440,input=Int16Array.from({length:sampleRate},(_,i)=>Math.round(Math.sin(2*Math.PI*frequency*i/sampleRate)*18000)),output=stretchMonoPcm(input,.8,sampleRate)
 assert.ok(output.length>input.length*1.2&&output.length<input.length*1.3)
 const crossings=output.slice(2400,output.length-2400).reduce((n,v,i,a)=>i&&((a[i-1]<0&&v>=0)||(a[i-1]>=0&&v<0))?n+1:n,0),estimatedHz=crossings/(2*(output.length-4800))*sampleRate
 assert.ok(Math.abs(estimatedHz-frequency)<8,`expected ${frequency} Hz, got ${estimatedHz}`)
})

test('WPM targeting slows faster source audio into the B1 band',()=>{
 const factor=rateForTargetWpm(142,132.5)
 assert.ok(factor<1&&factor>.9)
 assert.equal(measuredSpeechWpm(76,257088),141.9)
})

test('MP3 inspector accepts only the requested mono 64 kbps / 24 kHz profile',()=>{
 const frame=Buffer.alloc(192);frame.set([0xff,0xf3,0x84,0xc0])
 const meta=inspectMonoMp3(frame)
 assert.equal(meta.sampleRate,24000);assert.equal(meta.bitrate,64);assert.equal(meta.mono,true);assert.equal(meta.durationMs,24)
})

test('Gemini TTS script validation allows tested two/three-speaker dialogues and rejects a fourth speaker before an API call',()=>{
 const speakers=[{speaker:'A',voice:'Kore'},{speaker:'B',voice:'Puck'}],turns=[{speaker:'A',text:'Hallo.'},{speaker:'B',text:'Guten Tag.'}]
 assert.equal(validateHearingScript({speakers,turns}),true)
 const three=[...speakers,{speaker:'C',voice:'Charon'}],threeTurns=[...turns,{speaker:'C',text:'Guten Tag.'}]
 assert.equal(validateHearingScript({speakers:three,turns:threeTurns}),true)
 assert.throws(()=>validateHearingScript({speakers:[...three,{speaker:'D',voice:'Kore'}],turns:[...threeTurns,{speaker:'D',text:'Hallo.'}]}),/unsupported_script_or_speaker_count/)
})
