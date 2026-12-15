import test from 'node:test'
import assert from 'node:assert/strict'
import {skillsForCertification,supportsCertificationSkill} from '../../lib/exams/certification.ts'

test('only telc exposes Sprachbausteine in the certification catalog',()=>{
 for(const provider of ['goethe','oesd']) assert.equal(supportsCertificationSkill(provider,'sprachbausteine'),false)
 assert.equal(supportsCertificationSkill('telc','sprachbausteine'),true)
})

test('all three certifications expose the four shared skills',()=>{
 const shared=['lesen','hoeren','schreiben','sprechen']
 for(const provider of ['goethe','oesd','telc']) for(const skill of shared) assert.equal(supportsCertificationSkill(provider,skill),true)
 assert.equal(skillsForCertification('telc').length,5)
 assert.equal(skillsForCertification('goethe').length,4)
 assert.equal(skillsForCertification('oesd').length,4)
})
