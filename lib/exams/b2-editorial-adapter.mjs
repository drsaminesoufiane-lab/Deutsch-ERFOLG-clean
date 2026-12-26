// Convert explicitly labelled editorial transcripts without inventing dialogue.
const voices=['de-female-clear','de-male-clear','de-female-warm']
export function prepareListeningPart(part){
 const text=part.audio_transcript
 if(typeof text!=='string'||!text.trim())throw Error('missing_transcript')
 const pattern=/(?:^|\s)(A|B|C|Moderation):\s+/g
 const matches=[...text.matchAll(pattern)]
 const turns=[]
 if(!matches.length)turns.push({speaker:'Narration',text:text.trim()})
 else{
  const prefix=text.slice(0,matches[0].index).trim()
  if(prefix)turns.push({speaker:'Narration',text:prefix})
  for(let i=0;i<matches.length;i++){
   const m=matches[i],speaker=m[1],body=text.slice(m.index+m[0].length,matches[i+1]?.index??text.length).trim()
   if(!body)throw Error('empty_turn')
   turns.push({speaker,text:body})
  }
 }
 // Four-role panels share the moderator's voice with the first participant.
 if(new Set(turns.map(t=>t.speaker)).size>3)for(const t of turns)if(t.speaker==='Moderation')t.speaker='A'
 const ids=[...new Set(turns.map(t=>t.speaker))]
 if(ids.length>3)throw Error('speaker_assignment_review_required')
 if(turns.some(t=>t.text.length>3000)||turns.length>80)throw Error('turn_length_review_required')
 const speakers=ids.map((speaker,i)=>({speaker,voice:voices[i]}))
 const spoken=turns.map(t=>t.text).join(' ')
 const removeLabels=s=>s.replace(/(?:^|\s)(A|B|C|Moderation):\s+/g,' ').replace(/\s+/g,' ').trim()
 for(const q of part.questions){
  if(!q.evidence||!spoken.replace(/\s+/g,' ').includes(removeLabels(q.evidence)))throw Error('audio_evidence_review_required')
 }
 const copy=structuredClone(part)
 copy.audio_script={speakers,turns,style:'Natural German B2, clear articulation, short natural pauses, 140–155 words per minute.'}
 // Evidence must refer to spoken words, not unspoken speaker labels.
 for(const q of copy.questions)q.evidence=removeLabels(q.evidence)
 return copy
}

// Repair references using the authored source sentences already stored with each question.
// Gap answers remain hidden in the question key.
export function prepareReadingPart(part,provider,index){
 const p=structuredClone(part)
 const normalize=s=>s.replace(/\s+/g,' ').trim()
 const translatedEvidence=(q,lang)=>{
  const why=q.translations?.[lang]?.why||''
  const marker={fr:'Passage : ',en:'Evidence: ',ar:'الدليل: '}[lang]
  return why.includes(marker)?why.slice(why.indexOf(marker)+marker.length).trim():''
 }
 if(p.questions.every(q=>q.response_type==='gap')){
  if(provider!=='oesd')throw Error('gap_editor_support_required')
  const body=p.texts?.[0]?.body||''
  const lines=body.split('\n')
  for(const [i,q] of p.questions.entries()){
   if(typeof q.answer!=='string'||!q.answer.trim()||!q.why)throw Error('invalid_gap')
   if(index===2&&(q.answer.length>3||!lines[i]?.trim()))throw Error('invalid_word_ending')
   if(index===3&&!body.includes('___ ('+(i+1)+')'))throw Error('gap_anchor_missing')
   for(const l of ['fr','en','ar'])if(!q.translations?.[l]?.prompt||!q.translations[l].why)throw Error('gap_translation_missing')
  }
  return p
 }
 if(provider==='goethe'&&index===1){
  const body=p.texts[0].body
  for(const q of p.questions){
   const n=q.prompt.match(/\d+/)?.[0],at=body.indexOf('['+n+']')
   if(at<0)throw Error('gap_anchor_missing')
   const preceding=body.slice(0,at).trim().match(/[^.!?]+[.!?]$/)?.[0]?.trim()
   if(!preceding)throw Error('gap_context_missing')
   q.evidence=preceding
  }
 }
 if(provider==='goethe'&&index===4){
  for(const [i,q] of p.questions.entries()){
   const langs=['fr','en','ar'],translations=Object.fromEntries(langs.map(l=>[l,translatedEvidence(q,l)]))
   if(!q.evidence||langs.some(l=>!translations[l]))throw Error('source_translation_missing')
   p.texts.push({title:'Absatz '+(i+1),body:q.evidence})
   for(const l of langs){p.translations[l].texts.push(translations[l]);p.translations[l].titles.push('Absatz '+(i+1))}
  }
 }
 if(provider==='telc'&&index===0){
  for(const [i,q] of p.questions.entries()){
   const t=p.texts[i]
   if(!t||!q.evidence)throw Error('source_missing')
   if(!t.body.includes(q.evidence)){
    t.body+=' '+q.evidence
    for(const l of ['fr','en','ar']){
     const translated=translatedEvidence(q,l)
     if(!translated||!p.translations?.[l]?.texts)throw Error('source_translation_missing')
     p.translations[l].texts[i]+=' '+translated
    }
   }
  }
 }
 if(provider==='telc'&&index===2){
  for(const q of p.questions)if(q.options[q.answer]==='X'){
   // X means no matching notice. The explanation refers to the entire notice set.
   q.evidence=p.texts[0].body
  }
 }
 for(const q of p.questions)if(!q.evidence||!p.texts.some(t=>normalize(t.body).includes(normalize(q.evidence))))throw Error('reading_evidence_review_required')
 return p
}
