import type {Provider,Skill} from '@/components/exams/data'

export type ExamImportRevision={model:string;providers:Provider[];level:'b1'|'b2';free_access:boolean;content:Record<string,unknown>&{title:string;minutes:number;pass:number;skill:Skill;parts:Record<string,unknown>[]}}
const langs=['fr','en','ar'] as const
const providers=['goethe','telc','oesd'] as const
const skills=['lesen','hoeren','schreiben','sprechen','sprachbausteine'] as const
const certificationSkills:Record<Provider,readonly Skill[]>={goethe:['lesen','hoeren','schreiben','sprechen'],telc:['lesen','hoeren','sprachbausteine','schreiben','sprechen'],oesd:['lesen','hoeren','schreiben','sprechen']}
const record=(v:unknown):v is Record<string,unknown>=>Boolean(v&&typeof v==='object'&&!Array.isArray(v))
const translated=(v:unknown)=>record(v)&&langs.every(lang=>typeof v[lang]==='string'?Boolean((v[lang] as string).trim()):record(v[lang]))

export function parseExamImportPackage(input:unknown):ExamImportRevision[]{
 const entries=Array.isArray(input)?input:record(input)&&Array.isArray(input.revisions)?input.revisions:[]
 if(!entries.length)throw new Error('Le JSON doit contenir une liste de révisions ou un paquet avec revisions[].')
 const qids=new Set<string>(),models=new Set<string>()
 const normalized=entries.map((raw,index)=>{
  const prefix='Révision '+(index+1)
  if(!record(raw))throw new Error(prefix+' invalide.')
  const model=typeof raw.model==='string'?raw.model.trim().toLowerCase():''
  const providerValue=raw.providers
  const level=raw.level
  const content=raw.content
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(model)||!Array.isArray(providerValue)||providerValue.length!==1||!providers.includes(providerValue[0] as Provider))throw new Error(prefix+' : modèle ou certification invalide.')
  const provider=providerValue[0] as Provider
  if(models.has(model))throw new Error('Identifiant dupliqué dans le fichier : '+model+'.')
  models.add(model)
  if((level!=='b1'&&level!=='b2')||!record(content)||!skills.includes(content.skill as Skill))throw new Error(prefix+' : niveau ou compétence invalide.')
  const skill=content.skill as Skill
  if(!certificationSkills[provider].includes(skill))throw new Error(prefix+' : '+provider+' ne propose pas '+skill+'.')
  if(typeof content.title!=='string'||!content.title.trim()||!Number.isFinite(Number(content.minutes))||Number(content.minutes)<1||!Number.isFinite(Number(content.pass))||Number(content.pass)<0||Number(content.pass)>100||!Array.isArray(content.parts)||!content.parts.length)throw new Error(prefix+' : contenu général incomplet.')
  for(const [partIndex,part] of content.parts.entries()){
   const partPrefix=prefix+', Teil '+(partIndex+1)
   if(!record(part)||typeof part.title!=='string'||!part.title.trim()||typeof part.instruction!=='string'||!part.instruction.trim()||!translated(part.translations)||!Array.isArray(part.questions)||!part.questions.length)throw new Error(partPrefix+' : consigne, traductions ou questions absentes.')
   if(skill==='lesen'&&(!Array.isArray(part.texts)||!part.texts.length||part.texts.some(t=>!record(t)||typeof t.title!=='string'||typeof t.body!=='string')))throw new Error(partPrefix+' : textes de lecture incomplets.')
   if(skill==='hoeren'){
    const script=part.audio_script as Record<string,unknown>|undefined,turns=script?.turns,speakers=script?.speakers
    if(!record(script)||!Array.isArray(turns)||!turns.length||!Array.isArray(speakers)||!speakers.length||!part.audio_transcript||!translated(part.audio_translations))throw new Error(partPrefix+' : script, voix, transcription ou traductions audio absents.')
    const speakerIds=new Set(speakers.filter(record).map(s=>s.speaker))
    if(speakers.some(s=>!record(s)||typeof s.speaker!=='string'||typeof s.voice!=='string'||!s.voice.trim())||turns.some(t=>!record(t)||typeof t.speaker!=='string'||!speakerIds.has(t.speaker)||typeof t.text!=='string'||!t.text.trim()))throw new Error(partPrefix+' : les locuteurs ou leurs voix ne correspondent pas.')
    if(part.audio_url&&typeof part.audio_url!=='string')throw new Error(partPrefix+' : référence audio invalide.')
   }
   for(const [qIndex,q] of part.questions.entries()){
    const qPrefix=partPrefix+', tâche '+(qIndex+1)
    if(!record(q)||typeof q.id!=='string'||!q.id.trim()||qids.has(q.id)||typeof q.prompt!=='string'||!q.prompt.trim()||!translated(q.translations))throw new Error(qPrefix+' : identifiant, consigne ou traductions invalides.')
    qids.add(q.id)
    if(skill==='schreiben'||skill==='sprechen'){
     if(!Array.isArray(q.rubric)||!q.rubric.some(x=>typeof x==='string'&&x.trim()))throw new Error(qPrefix+' : critères de correction requis.')
    }else{
     if(!Array.isArray(q.options)||!q.options.length||q.options.some(x=>typeof x!=='string'||!x.trim())||!Number.isInteger(q.answer)||Number(q.answer)<0||Number(q.answer)>=q.options.length)throw new Error(qPrefix+' : options ou corrigé invalide.')
     if((skill==='lesen'||skill==='hoeren')&&typeof q.why!=='string'&&skill==='lesen')throw new Error(qPrefix+' : justification requise.')
     if(skill==='lesen'&&typeof q.evidence!=='string')throw new Error(qPrefix+' : passage justificatif requis.')
     if(skill==='hoeren'&&(typeof q.why!=='string'||!q.why.trim()||typeof q.evidence!=='string'||!q.evidence.trim()))throw new Error(qPrefix+' : justification ou passage audio requis.')
    }
   }
  }
  return{model,providers:[provider],level:level as 'b1'|'b2',free_access:raw.free_access===true,content:content as ExamImportRevision['content']}
 })
 return normalized
}

export function findImportModelCollisions(imports:ExamImportRevision[],existing:readonly {model:string}[]):string[]{
 const present=new Set(existing.map(row=>row.model))
 return imports.filter(item=>present.has(item.model)).map(item=>item.model)
}
