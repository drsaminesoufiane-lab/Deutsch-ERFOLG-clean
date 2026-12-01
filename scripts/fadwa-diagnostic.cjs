// Fadwa V40C — test manuel local sans données d'étudiant. N'affiche jamais de clé.
const {loadEnvConfig}=require('@next/env');
loadEnvConfig(process.cwd(),true);
const key=process.env.FADWA_API_KEY?.trim();
const model='gemini-3.5-flash-lite';
async function main(){
 for(const [label,ok] of Object.entries({FADWA_API_KEY:!!key,NEXT_PUBLIC_SUPABASE_URL:!!process.env.NEXT_PUBLIC_SUPABASE_URL,SUPABASE_PUBLIC_KEY:!!(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),SUPABASE_SERVICE_ROLE_KEY:!!process.env.SUPABASE_SERVICE_ROLE_KEY}))console.log(label+': '+(ok?'présente':'ABSENTE'));
 if(!key){process.exitCode=1;return;}
 let response;
 try{response=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model,{headers:{'x-goog-api-key':key},signal:AbortSignal.timeout(30000)});}catch(e){const code=e?.cause?.code;console.log('Gemini: connexion impossible ('+(e.name==='TimeoutError'?'timeout':/^[A-Z0-9_]{1,40}$/.test(code||'')?code:'network')+')');process.exitCode=1;return;}
 console.log('Gemini : HTTP '+response.status+' — '+(response.ok?'clé et modèle accessibles':'accès refusé ou indisponible'));
 if(!response.ok){process.exitCode=1;return;}
 console.log('Ce test ne génère aucun texte et ne vérifie pas le quota de génération. Tester ensuite une question fictive dans Fadwa.');
}
main().catch(()=>{console.log('Diagnostic local impossible.');process.exitCode=1;});
