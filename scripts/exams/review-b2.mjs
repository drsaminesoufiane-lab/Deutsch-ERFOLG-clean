// Read-only editorial triage. A clean structural check is never human approval.
import {readFileSync} from 'node:fs'
const results=[]
for(const provider of ['goethe','oesd','telc'])for(let number=1;number<=10;number++){
 const file='lib/exam-center/catalog/b2-full/'+provider+'-m'+String(number).padStart(2,'0')+'.json'
 const data=JSON.parse(readFileSync(file,'utf8'))
 for(const skill of ['lesen','hoeren']){
  const parts=data[skill].parts, questions=parts.flatMap(p=>p.questions)
  const findings=[]
  const generic=questions.filter(q=>q.why?.startsWith('Die passende Antwort lautet')).length
  if(generic) findings.push({type:'generic_justification',count:generic})
  const missing=questions.filter(q=>['fr','en','ar'].some(l=>!q.translations?.[l]?.prompt||!q.translations?.[l]?.why)).length
  if(missing)findings.push({type:'missing_translation_fields',count:missing})
  if(skill==='hoeren'){
   const short=parts.filter(p=>(p.audio_transcript?.trim().split(/\s+/).length||0)<25).length
   if(short)findings.push({type:'short_script_under_25_words',count:short})
   const panels=parts.filter(p=>new Set([...p.audio_transcript.matchAll(/(?:^|\s)(A|B|C|Moderation):\s+/g)].map(m=>m[1])).size>3).length
   if(panels)findings.push({type:'distinct_speaker_mapping_required',count:panels})
  }
  if(provider==='goethe'&&skill==='hoeren'){
   const counts=parts.map(p=>p.questions.length)
   if(JSON.stringify(counts)!==JSON.stringify([10,6,6,8]))findings.push({type:'part_grouping_requires_review',counts,expected:[10,6,6,8]})
  }
  results.push({provider,number,skill,questions:questions.length,status:'editorial_review_required',findings})
 }
}
console.log(JSON.stringify({note:'Structural triage only. No content is approved or published by this script.',results},null,2))
