import {supabase} from '@/lib/supabase'
import {previewExam} from './preview'
import {revisionSkill} from '@/lib/exams/model-navigation'
import {skillsForCertification} from '@/lib/exams/certification'
import {useLanguage} from '@/contexts/LanguageContext'
export const base=process.env.NEXT_PUBLIC_DE_EXAM_V8_PREVIEW==='1'?'/demo/examens-v8':'/espace-etudiant/examens'
export const providers={goethe:'Goethe-Zertifikat',telc:'telc Deutsch',oesd:'ÖSD'}
export type Provider=keyof typeof providers
export type Level='b1'|'b2'
export type Skill='lesen'|'hoeren'|'schreiben'|'sprechen'|'sprachbausteine'
export type Model={resume:{id:string;mode:string}|null;id:string;model:string;title:string;parts:number;count:number;minutes:number;best:number|null;progress:number|null;skill?:Skill;locked?:boolean}
export type History={id:string;provider:Provider;level:Level;title:string;mode:string;points:number;finished:string}
export type OpenEvaluation={score:number;points?:number;maximum?:number;part?:number;provider?:string;dimensions?:Record<string,string>;acoustic?:{pronunciation:{score:number;maxScore:number;feedback:string};intonation:string;fluency:string};label?:string;summary?:string;criteria:{name:string;score:number;maxScore?:number;feedback:string}[]|Record<string,number>;strengths?:string[];corrections?:{original:string;corrected:string;explanation:string}[];errors?:{original:string;corrected:string;explanation:string}[];nextSteps?:string[]}
export type Question={id:string;prompt:string;response_type?:'choice'|'text'|'audio';options:string[];answer?:number;unique?:boolean;none?:number;weight?:number;why?:string;evidence?:string;notes?:string;rationales?:Record<string,string[]>;rubric?:string[];max_words?:number;response_seconds?:number;evaluation?:OpenEvaluation;translations?:Record<string,{prompt?:string;options?:string[];notes?:string;why?:string}>}
export type AudioTurn={speaker:string;text:string;style?:string}
export type AudioSpeaker={speaker:string;voice:string}
export type Part={title:string;instruction:string;audio_url?:string;audio_script?:{turns:AudioTurn[];speakers:AudioSpeaker[];style?:string};audio_transcript?:string;audio_translations?:Record<string,string>;audio_exam?:{listen_count?:number;preparation_seconds?:number;auto_play?:boolean};texts:{title:string;body:string}[];questions:Question[];translations?:Record<string,{instruction?:string;titles?:string[];texts?:string[]}>}
export type Attempt={next:string|null;rewards:{xp:number;coins:number};id:string;revision:string;mode:string;title:string;skill?:Skill;parts:Part[];answers:Record<string,number|string>;deadline:string;now:string;started:string;finished:string|null;score:number;earned:number;possible:number;pass:number;provider:Provider;level:Level}
export async function exam<T>(action:string,arg:Record<string,unknown>={}):Promise<T>{
 if(process.env.NEXT_PUBLIC_DE_EXAM_V8_PREVIEW==='1')return previewExam<T>(action,arg)
 const {data,error}=await supabase.rpc('de_exam_v8',{action,arg})
 if(error)throw new Error(error.message)
 return data as T
}

export async function skillCatalog(arg:{provider:Provider;level:Level;skill:Skill}):Promise<Model[]>{const {data,error}=await supabase.rpc('de_exam_v8_skill_catalog',{p_provider:arg.provider,p_level:arg.level,p_skill:arg.skill});if(error)throw new Error(error.message);return (data||[]) as Model[]}
export async function hearingControl(attempt:string,action:'pause'|'resume'):Promise<{deadline:string|null}>{const {data,error}=await supabase.rpc('de_exam_v8_hearing_control',{p_attempt:attempt,p_action:action});if(error)throw new Error(error.message);return data as {deadline:string|null}}
export async function hearingTranscript(attempt:string,part:number,language:'de'|'fr'|'en'|'ar'):Promise<{text:string;translation?:string}|null>{const {data,error}=await supabase.rpc('de_exam_v8_hearing_transcript',{p_attempt:attempt,p_part:part,p_language:language});if(error)throw new Error(error.message);return data as {text:string;translation?:string}|null}
export async function openTasks(attempt:string):Promise<{part:number;id:string;response_type:'text'|'audio';max_words?:number;response_seconds?:number;rubric?:string[];answer?:string;evaluation?:Question['evaluation']}[]>{const {data,error}=await supabase.rpc('de_exam_v8_open_tasks',{p_attempt:attempt});if(error)throw new Error(error.message);return (data?.tasks||[]) as {part:number;id:string;response_type:'text'|'audio';max_words?:number;response_seconds?:number;rubric?:string[];answer?:string;evaluation?:Question['evaluation']}[]}
export async function saveOpenAnswer(attempt:string,question:string,response:string):Promise<void>{const {error}=await supabase.rpc('de_exam_v8_open_answer',{p_attempt:attempt,p_question:question,p_response:response});if(error)throw new Error(error.message)}
export function useWords(){const {language}=useLanguage();return (fr:string,de:string,en:string,ar:string)=>({fr,de,en,ar})[language]}
export const sessionPath=(id:string,mode:string,skill?:Skill)=>base+'/session/'+(mode==='exam'?'simulation':'training')+'/'+id+(skill?'?skill='+encodeURIComponent(skill):'')

// Older attempt responses do not include the skill. Resolve it only for legacy
// links without a skill, using the existing authorized catalogue.
export async function resolveAttemptSkill(attempt:Pick<Attempt,'revision'|'provider'|'level'|'id'>):Promise<Skill|undefined>{
 const catalogs=await Promise.all(skillsForCertification(attempt.provider).map(async skill=>({
  skill,rows:await skillCatalog({provider:attempt.provider,level:attempt.level,skill}).catch(()=>[] as Model[])
 })))
 const found=revisionSkill(attempt.revision,catalogs)
 if(found)return found
 // Open productions can still be resumed after their revision is archived.
 const {data,error}=await supabase.rpc('de_exam_v8_open_tasks',{p_attempt:attempt.id})
 return !error&&(data?.skill==='schreiben'||data?.skill==='sprechen')?data.skill:undefined
}
