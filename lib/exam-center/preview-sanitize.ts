import type {Content,Provider,Skill} from './engine'
export type PreviewCatalog=Record<Provider,Partial<Record<Skill,Content>>>
// The local examination view receives only the material needed to answer.
export function withoutSolutions(catalog:PreviewCatalog):PreviewCatalog{
 return Object.fromEntries(Object.entries(catalog).map(([provider,modules])=>[
  provider,Object.fromEntries(Object.entries(modules).map(([skill,content])=>[skill,{
   title:content.title,minutes:content.minutes,skill:content.skill,
   parts:content.parts.map(part=>({
    title:part.title,instruction:part.instruction,texts:part.texts,image:part.image,
    preview_audio:part.preview_audio,audio_exam:part.audio_exam,
    questions:part.questions.map(q=>({id:q.id,prompt:q.prompt,options:q.options,response_type:q.response_type,max_words:q.max_words}))
   }))
  }]))
 ])) as PreviewCatalog
}
