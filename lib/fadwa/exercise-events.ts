// V46.1: invoke only from an exercise's validated result handler. Never send during exams.
export type LenaExerciseResult={id:string;kind:'correct'|'incorrect'|'result';feedback:string;validated:true}
export function reportLenaExercise(result:LenaExerciseResult){
 if(typeof window==='undefined'||process.env.NODE_ENV!=='development'||window.location.pathname.includes('/examens')||result.validated!==true||!result.feedback.trim())return;
 window.dispatchEvent(new CustomEvent('de461-lena-exercise',{detail:{...result,path:window.location.pathname}}));
}
