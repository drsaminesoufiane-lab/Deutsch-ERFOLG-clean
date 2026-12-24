import test from 'node:test'
import assert from 'node:assert/strict'
import {hearingPlayback} from '../../lib/exams/hearing-playback.ts'

test('telc B1 repeats each short text in Teil 3 and the complete interview in Teil 2',()=>{
 assert.deepEqual([0,1,2].map(i=>hearingPlayback('telc','b1',i)),[
  {count:1,segments:5,preparation:30},
  {count:2,segments:0,preparation:60},
  {count:2,segments:5,preparation:30},
 ])
})
test('Goethe and ÖSD B1 retain their existing playback rules',()=>{
 for(const provider of ['goethe','oesd']){
  assert.deepEqual([0,1,2,3].map(i=>hearingPlayback(provider,'b1',i).count),[2,1,1,2])
  assert.deepEqual([0,1,2,3].map(i=>hearingPlayback(provider,'b1',i).segments),[5,0,0,0])
 }
})
