import test from 'node:test'
import assert from 'node:assert/strict'
import {signSpeakingConsent,checkSpeakingConsent} from '../../lib/exams/speaking-consent.ts'
test('consent is signed and bound to the user, attempt, task and time',()=>{
 const scope={user:'synthetic-user',attempt:'synthetic-attempt',question:'task-1'}
 const token=signSpeakingConsent(scope,'test-key',1000)
 assert.equal(checkSpeakingConsent(token,scope,'test-key',1001),true)
 for(const field of ['user','attempt','question'])
  assert.equal(checkSpeakingConsent(token,{...scope,[field]:'other'},'test-key',1001),false)
 assert.equal(checkSpeakingConsent(token,scope,'wrong-key',1001),false)
 assert.equal(checkSpeakingConsent(token,scope,'test-key',999),false)
 assert.equal(checkSpeakingConsent(token,scope,'test-key',1000+7200000),false)
 assert.equal(checkSpeakingConsent(token+'.extra',scope,'test-key',1001),false)
})

test('live consent cannot authorize transcript evaluation',()=>{
 const scope={user:'synthetic-user',attempt:'synthetic-attempt',question:'task-1'}
 const live=signSpeakingConsent({...scope,purpose:'live'},'test-key',1000)
 const transcript=signSpeakingConsent({...scope,purpose:'transcript'},'test-key',1000)
 assert.equal(checkSpeakingConsent(live,{...scope,purpose:'transcript'},'test-key',1001),false)
 assert.equal(checkSpeakingConsent(transcript,{...scope,purpose:'transcript'},'test-key',1001),true)
 assert.equal(checkSpeakingConsent(transcript,scope,'test-key',1001),false)
})
