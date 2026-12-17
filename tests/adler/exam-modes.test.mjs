import test from 'node:test'
import assert from 'node:assert/strict'
import {canShowExamReaction,isExamSessionPath,isExamSimulationPath} from '../../lib/adler/exam-modes.ts'

test('ADLER hub dictionary is excluded from complete exam simulations only',()=>{
 assert.equal(isExamSimulationPath('/espace-etudiant/examens/session/simulation/abc'),true)
 assert.equal(isExamSimulationPath('/espace-etudiant/examens/session/training/abc'),false)
 assert.equal(isExamSimulationPath('/espace-etudiant/examens/telc/b1/lesen'),false)
 assert.equal(isExamSimulationPath('/espace-etudiant/speaking-training/session','?level=B1&attempt=abc&question=q1'),true)
 assert.equal(isExamSimulationPath('/espace-etudiant/speaking-training/session','?level=B1'),false)
})
test('reaction engine is absent from exam and speaking sessions',()=>{
 assert.equal(isExamSessionPath('/espace-etudiant/examens/session/simulation/abc'),true)
 assert.equal(isExamSessionPath('/espace-etudiant/examens/session/training/abc'),true)
 assert.equal(isExamSessionPath('/espace-etudiant/speaking-training/session'),true)
 assert.equal(isExamSessionPath('/espace-etudiant/examens/session'),true)
 assert.equal(isExamSessionPath('/espace-etudiant/apprentissage/grammaire'),false)
})
test('exam reaction events only run in the guided practice session',()=>{
 assert.equal(canShowExamReaction('/espace-etudiant/examens/session/training/abc','practice','training'),true)
 assert.equal(canShowExamReaction('/espace-etudiant/examens/session/simulation/abc','exam','simulation'),false)
 assert.equal(canShowExamReaction('/espace-etudiant/examens/session/training/abc','exam','training'),false)
 assert.equal(canShowExamReaction('/espace-etudiant/examens/session/simulation/abc','practice','simulation'),false)
})
