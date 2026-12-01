// V40E: explicit generation test, fictional prompt only. One request consumes quota.
require('@next/env').loadEnvConfig(process.cwd(),true);
const fs=require('fs');
const key=process.env.FADWA_API_KEY?.trim();
(async()=>{
 const route=fs.readFileSync('app/api/fadwa/chat/route.ts','utf8');
 console.log('Route V40E:',route.includes('[Fadwa V40E]')?'présente':'ABSENTE');
 console.log('Modèle configuré:',route.match(/const model = '([^']+)'/)?.[1]||'inconnu');
 if(!key){console.log('FADWA_API_KEY: ABSENTE');process.exitCode=1;return;}
 const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts:[{text:'You are Fadwa, German teacher at Deutsch Erfolg. Answer in simple German. Start with LANG: de-DE on a separate line. Fictional question: Erkläre den Dativ mit einem Beispiel.'}]}]}),signal:AbortSignal.timeout(45000)});
 const d=await r.json();
 console.log('Google HTTP:',r.status);
 const text=(d.candidates?.[0]?.content?.parts||[]).filter(p=>typeof p.text==='string'&&!p.thought).map(p=>p.text).join('\n');
 console.log(r.ok?(text?'Génération OK':'Réponse vide'):(d.error?.status||'Erreur fournisseur'));
 if(!r.ok||!text)process.exitCode=1;
})().catch(e=>{console.log('Connexion impossible:',e.name==='TimeoutError'?'timeout':'network');process.exitCode=1});
