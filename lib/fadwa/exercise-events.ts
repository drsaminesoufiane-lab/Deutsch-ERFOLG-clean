import { triggerAdlerReaction } from '@/lib/adler/reactions'

// Emit only after a validated vocabulary answer; never react during certification runs.
export type LenaExerciseResult={id:string;kind:'correct'|'incorrect'|'result';feedback:string;validated:true}
let streak=0,misses=0
export function reportLenaExercise(result:LenaExerciseResult){
 if(typeof window==='undefined'||window.location.pathname.includes('/examens')||result.validated!==true||!result.feedback.trim())return
 if(process.env.NODE_ENV==='development')window.dispatchEvent(new CustomEvent('de461-lena-exercise',{detail:{...result,path:window.location.pathname}}))
 if(result.kind==='result'){streak=0;misses=0;triggerAdlerReaction('perfect');return}
 if(result.kind==='correct'){misses=0;streak++;triggerAdlerReaction(streak>=3?'streak':'correct')}else{streak=0;misses++;triggerAdlerReaction(misses>=3?'help':'incorrect')}
}
