// Add the question-to-evidence relationship to existing authored translations.
// This does not certify ambiguous distractors or replace linguistic review.
import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const markers={fr:'Passage : ',en:'Evidence: ',ar:'الدليل: '}
const templates={
 fr:(prompt,answer,evidence)=>`Pour « ${prompt} », la réponse est « ${answer} ». Passage : ${evidence}`,
 en:(prompt,answer,evidence)=>`For “${prompt}”, the answer is “${answer}”. Evidence: ${evidence}`,
 ar:(prompt,answer,evidence)=>`بالنسبة إلى «${prompt}»، الإجابة هي «${answer}». الدليل: ${evidence}`
}
let changed=0
for(const provider of ['goethe','oesd','telc'])for(let n=1;n<=10;n++){
 const path='lib/exam-center/catalog/b2-full/'+provider+'-m'+String(n).padStart(2,'0')+'.json'
 const doc=JSON.parse(readFileSync(path,'utf8'))
 const original=JSON.parse(execFileSync('git',['show','HEAD:'+path],{encoding:'utf8',maxBuffer:20*1024*1024}))
 const originalQuestions=new Map(['lesen','hoeren'].flatMap(s=>original[s].parts.flatMap(p=>p.questions)).map(q=>[q.id,q]))
 for(const skill of ['lesen','hoeren'])for(const part of doc[skill].parts)for(const q of part.questions){
  if(!originalQuestions.get(q.id)?.why?.startsWith('Die passende Antwort lautet')||!Number.isInteger(q.answer)||!q.evidence)continue
  const answer=q.options[q.answer]
  if(!answer)continue
  q.why=`Zur Frage „${q.prompt}“ passt „${answer}“. Die entscheidende Stelle lautet: „${q.evidence}“.`
  for(const lang of ['fr','en','ar']){
   const t=q.translations?.[lang],why=originalQuestions.get(q.id).translations?.[lang]?.why||'',index=why.indexOf(markers[lang])
   const translatedAnswer=t?.options?.[q.answer]
   if(index<0||!translatedAnswer||!t.prompt)throw Error('Missing translated evidence for '+q.id)
   const evidence=why.slice(index+markers[lang].length).trim()
   t.why=templates[lang](t.prompt,translatedAnswer,evidence)
  }
  changed++
 }
 if(process.argv.includes('--write'))writeFileSync(path,JSON.stringify(doc,null,2)+'\n')
}
console.log(JSON.stringify({questions:changed,publicationApproved:false}))
