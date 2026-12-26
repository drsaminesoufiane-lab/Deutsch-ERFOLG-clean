import {readFileSync} from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {receptivePoints,assess,osdB2ListeningPoints} from '../../lib/exam-center/scoring.ts'
test('B2 certification-specific receptive scoring',()=>{
 assert.equal(receptivePoints('goethe','b2','lesen',[9,6,6,6,3],[9,6,6,6,3]),100)
 assert.equal(receptivePoints('telc','b2','lesen',[5,5,10],[5,5,10]),75)
 assert.equal(receptivePoints('telc','b2','hoeren',[5,10,5],[5,10,5]),75)
 assert.equal(receptivePoints('telc','b2','sprachbausteine',[10,10],[10,10]),30)
 assert.equal(receptivePoints('oesd','b2','lesen',[5,5,18,9],[5,5,20,10]),20)
 assert.equal(receptivePoints('oesd','b2','lesen',[2,3,11,5],[5,5,20,10]),11)
 assert.equal(receptivePoints('oesd','b2','hoeren',[10,30],[10,30]),undefined)
 assert.equal(assess('oesd','b2',{lesen:10,hoeren:10,schreiben:15}),null)
 assert.equal(assess('oesd','b2',{lesen:15,hoeren:12,schreiben:15,sprechen:18}).passed,true)
 assert.equal(assess('oesd','b2',{lesen:20,hoeren:20,schreiben:14,sprechen:30}).passed,false)
})

test('ÖSD B2 Hören uses measurement points and rejects uniform R/F responses',()=>{
 const parts=JSON.parse(readFileSync(new URL('../../lib/exam-center/catalog/b2-full/oesd-m01.json',import.meta.url),'utf8')).hoeren.parts.map(p=>p.questions)
 const answers=Object.fromEntries(parts.flat().map(q=>['hoeren:'+q.id,q.answer]))
 assert.equal(osdB2ListeningPoints(parts,answers),20)
 for(const q of parts[0])answers['hoeren:'+q.id]=q.options.indexOf('Richtig')
 assert.equal(osdB2ListeningPoints(parts,answers),10)
 for(const q of parts[1])answers['hoeren:'+q.id]=undefined
 assert.equal(osdB2ListeningPoints(parts,answers),0)
})
