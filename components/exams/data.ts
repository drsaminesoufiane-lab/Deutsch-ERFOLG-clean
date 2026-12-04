import {supabase} from '@/lib/supabase'
import {previewExam} from './preview'
import {useLanguage} from '@/contexts/LanguageContext'
export const base=process.env.NEXT_PUBLIC_DE_EXAM_V8_PREVIEW==='1'?'/demo/examens-v8':'/espace-etudiant/examens'
export const providers={goethe:'Goethe-Zertifikat',telc:'telc Deutsch',oesd:'ÖSD'}
export type Provider=keyof typeof providers
export type Level='b1'|'b2'
export type Skill='lesen'|'hoeren'|'schreiben'|'sprechen'|'sprachbausteine'
export type Model={resume:{id:string;mode:string}|null;id:string;model:string;title:string;parts:number;count:number;minutes:number;best:number|null;progress:number|null;skill?:Skill}
export type History={id:string;provider:Provider;level:Level;title:string;mode:string;points:number;finished:string}
export type Question={id:string;prompt:string;response_type?:'choice'|'text'|'audio';options:string[];answer?:number;weight?:number;why?:string;evidence?:string;notes?:string;rationales?:Record<string,string[]>;rubric?:string[];max_words?:number;response_seconds?:number;translations?:Record<string,{prompt?:string;options?:string[];notes?:string;why?:string}>}
export type Part={title:string;instruction:string;audio_url?:string;texts:{title:string;body:string}[];questions:Question[];translations?:Record<string,{instruction?:string;titles?:string[];texts?:string[]}>}
export type Attempt={next:string|null;rewards:{xp:number;coins:number};id:string;revision:string;mode:string;title:string;skill?:Skill;parts:Part[];answers:Record<string,number>;deadline:string;now:string;started:string;finished:string|null;score:number;earned:number;possible:number;pass:number;provider:Provider;level:Level}
export async function exam<T>(action:string,arg:Record<string,unknown>={}):Promise<T>{
 if(process.env.NEXT_PUBLIC_DE_EXAM_V8_PREVIEW==='1')return previewExam<T>(action,arg)
 const {data,error}=await supabase.rpc('de_exam_v8',{action,arg})
 if(error)throw new Error(error.message)
 return data as T
}
export function useWords(){const {language}=useLanguage();return (fr:string,de:string,en:string,ar:string)=>({fr,de,en,ar})[language]}
export const sessionPath=(id:string,mode:string)=>base+'/session/'+(mode==='exam'?'simulation':'training')+'/'+id
