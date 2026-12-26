/** Validate productive tasks without requiring fictitious multiple-choice answers. */
export function validOpenPart(part:any, skill:string):boolean {
 const nonempty=(v:unknown)=>typeof v==='string'&&Boolean(v.trim())
 return Boolean(part&&nonempty(part.title)&&nonempty(part.instruction)&&Array.isArray(part.texts)
  &&part.texts.every((t:any)=>nonempty(t?.body))&&Array.isArray(part.questions)&&part.questions.length
  &&part.questions.every((q:any)=>q&&nonempty(q.id)&&nonempty(q.prompt)
   &&q.response_type===(skill==='schreiben'?'text':'audio')
   &&(q.options==null||(Array.isArray(q.options)&&q.options.length===0))&&q.answer==null
   &&Array.isArray(q.rubric)&&q.rubric.length&&q.rubric.every(nonempty)
   &&['fr','en','ar'].every(l=>nonempty(q.translations?.[l]?.prompt))))
}
