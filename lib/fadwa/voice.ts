// DE_FADWA_V39 — shared browser speech service. No paid API.
export type FadwaSpeech={text:string;kind:'reading'|'correct'|'incorrect'|'coach'|'result';speaking:boolean;error:boolean}
const idle:FadwaSpeech={text:'',kind:'reading',speaking:false,error:false};let state=idle;let generation=0;let timer:ReturnType<typeof setTimeout>|undefined;let active:SpeechSynthesisUtterance|null=null;const listeners=new Set<()=>void>();let muted=false;let recording:HTMLAudioElement|null=null;
function publish(next:FadwaSpeech){state=next;listeners.forEach(f=>f())}
export const voiceSnapshot=()=>state;export const voiceServerSnapshot=()=>idle;
export function subscribeVoice(fn:()=>void){listeners.add(fn);return()=>{listeners.delete(fn)}}
export function cancelFadwa(){generation++;if(aiRequest){aiRequest.abort();aiRequest=null}if(aiUrl){URL.revokeObjectURL(aiUrl);aiUrl=null}if(recording){const a=recording;recording=null;a.onplaying=null;a.onended=null;a.onerror=null;try{a.pause()}catch{}}if(timer!==undefined)clearTimeout(timer);timer=undefined;active=null;if(typeof window!=='undefined'&&window.speechSynthesis)window.speechSynthesis.cancel();publish(idle)}
export function setFadwaMuted(value:boolean){muted=value;if(value)cancelFadwa()}
function speakFadwaBrowser(text:string,options:{kind?:FadwaSpeech['kind'];lang?:string;rate?:number;repeat?:number;gap?:number;fail?:()=>void;caption?:string}={}){
 if(typeof window==='undefined')return;cancelFadwa();if(!text.trim())return;
 const kind=options.kind||'reading';const caption=options.caption||text;const token=generation;const locale=options.lang||'de-DE';const rate=options.rate??.85;let remaining=Math.max(1,Math.min(3,options.repeat??1));
 const clearLater=()=>{timer=setTimeout(()=>{if(token===generation)publish(idle)},kind==='incorrect'?8500:3500)};
 const failure=()=>{if(token!==generation)return;if(timer!==undefined)clearTimeout(timer);active=null;try{window.speechSynthesis?.cancel()}catch{};publish({text:caption,kind,speaking:false,error:true});options.fail?.();clearLater()};
 publish({text:caption,kind,speaking:false,error:false});if(muted){clearLater();return}
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){failure();return}
 const synth=window.speechSynthesis;
 function play(){if(token!==generation)return;try{const u=new SpeechSynthesisUtterance(text);active=u;u.lang=locale;u.rate=rate;u.pitch=1;const candidates=synth.getVoices().filter(v=>v.lang.toLowerCase().replace('_','-').startsWith(locale.slice(0,2).toLowerCase()));const preferred=(v:SpeechSynthesisVoice)=>/anna|helena|katja|marlene|petra|female|claudia|vicki|lea|samantha|amelie|amélie|audrey|aurélie|thomasine|salma|mariam|milena/i.test(v.name);const score=(v:SpeechSynthesisVoice)=>(v.lang.toLowerCase().replace('_','-')===locale.toLowerCase()?8:0)+(preferred(v)?12:0)+(/premium|enhanced|amélior|neural|natural/i.test(v.name)?7:0)+(v.localService?2:0);const voice=candidates.slice().sort((a,b)=>score(b)-score(a))[0];if(voice)u.voice=voice;else if(synth.getVoices().length>0){failure();return;}u.onstart=()=>{if(token===generation&&active===u){if(timer!==undefined)clearTimeout(timer);publish({text:caption,kind,speaking:true,error:false});timer=setTimeout(failure,60000)}};u.onend=()=>{if(token!==generation||active!==u)return;if(timer!==undefined)clearTimeout(timer);active=null;remaining--;publish({text:caption,kind,speaking:false,error:false});if(remaining>0)timer=setTimeout(play,options.gap??1600);else clearLater()};u.onerror=()=>{if(token===generation&&active===u){if(timer!==undefined)clearTimeout(timer);failure()}};timer=setTimeout(failure,12000);synth.speak(u)}catch{failure()}}
 if(synth.getVoices().length===0){timer=setTimeout(play,250)}else play()
}

// Preserve the existing recordings for isolated German phonemes.
export function playFadwaRecording(audio:HTMLAudioElement,text:string,fail?:()=>void){
 cancelFadwa();const token=generation;const show=(speaking:boolean,error=false)=>publish({text,kind:'reading',speaking,error});show(false);
 const finish=(error=false)=>{if(token!==generation)return;recording=null;if(timer!==undefined)clearTimeout(timer);show(false,error);if(error)fail?.();timer=setTimeout(()=>{if(token===generation)publish(idle)},3500)};
 if(muted){finish();return}recording=audio;audio.onplaying=()=>{if(token===generation)show(true)};audio.onended=()=>finish();audio.onerror=()=>finish(true);timer=setTimeout(()=>{if(token===generation){try{audio.pause()}catch{}finish(true)}},60000);try{void audio.play().catch(()=>finish(true))}catch{finish(true)}
}

// Shared Gemini TTS playback helper for connected learning and ADLER result audio.
let aiRequest:AbortController|null=null;let aiUrl:string|null=null;
const aiCache=new Map<string,Blob>();
export function clearFadwaAICache(){aiCache.clear()}
export async function speakFadwaAI(text:string,load:(signal:AbortSignal)=>Promise<Blob>,options:VoiceOptions={}){
 if(typeof window==='undefined'||muted||!text.trim())return;
 // DE48_PR_FADWA : leave educational reading and recordings intact.
 if(['coach','correct','incorrect','result'].includes(options.kind||'coach'))return;
 if(process.env.NODE_ENV==='development'&&['correct','incorrect','result'].includes(options.kind||'coach')){try{if(localStorage.getItem('de461-lena-auto')==='0'){if(!state.speaking&&!aiRequest){cancelFadwa();const token=generation;publish({text:options.caption||text,kind:options.kind!,speaking:false,error:false});timer=setTimeout(()=>{if(token===generation)publish(idle)},3500)}return}}catch{}}
 cancelFadwa();const token=generation;const kind=options.kind||'coach';const key=text.trim();const caption=options.caption||text;let remaining=Math.max(1,Math.min(3,options.repeat??1));
 const show=(speaking:boolean,error=false)=>publish({text:caption,kind,speaking,error});show(false);
 const ctrl=new AbortController();aiRequest=ctrl;
 const finish=(error=false)=>{if(token!==generation)return;if(timer!==undefined)clearTimeout(timer);if(recording){recording.onplaying=null;recording.onended=null;recording.onerror=null;recording.pause();recording=null}if(aiUrl){URL.revokeObjectURL(aiUrl);aiUrl=null}aiRequest=null;show(false,error);if(error)options.fail?.();timer=setTimeout(()=>{if(token===generation)publish(idle)},error?15000:3500)};
 try{
  let blob=aiCache.get(key);
  if(!blob){blob=await load(ctrl.signal);if(token!==generation||muted)return;if(aiCache.size>=12)aiCache.delete(aiCache.keys().next().value!);aiCache.set(key,blob)}
  if(token!==generation||muted)return;
  aiRequest=null;aiUrl=URL.createObjectURL(blob);const audio=new Audio(aiUrl);recording=audio;
  audio.onplaying=()=>{if(token===generation)show(true)};audio.onended=()=>{if(token!==generation)return;if(--remaining<=0){finish();return}show(false);if(timer!==undefined)clearTimeout(timer);timer=setTimeout(()=>{if(token!==generation)return;audio.currentTime=0;void play()},options.gap??1600)};audio.onerror=()=>finish(true);
  audio.playbackRate=Math.max(.8,Math.min(1.1,options.rate??1));
  async function play(){timer=setTimeout(()=>finish(true),180000);try{await audio.play()}catch{finish(true)}}
  await play();
 }catch(error){if(token===generation){console.warn('[Fadwa V41 voice]',error instanceof Error?error.name:'error');finish(true)}}
}

// DE_FADWA_V42: reuse the verified Kore endpoint for connected learning modules.
type VoiceOptions={kind?:FadwaSpeech['kind'];lang?:string;rate?:number;repeat?:number;gap?:number;fail?:()=>void;caption?:string};
export function speakFadwa(text:string,options:VoiceOptions={}){
 if(['coach','correct','incorrect','result'].includes(options.kind||'reading'))return;
 if(typeof window==='undefined')return;
 // Existing production lessons are left intact until an approved deployment is ready.
 if(process.env.NODE_ENV!=='development'){speakFadwaBrowser(text,options);return}
 if(window.location.pathname.includes('/examens'))return;
 const clean=text.trim();if(!clean)return;
 void speakFadwaAI(clean,async signal=>{
  const {supabase}=await import('@/lib/supabase');
  const {data}=await supabase.auth.getSession();const token=data.session?.access_token;
  if(!token)throw Error('unauthorized');
  const response=await fetch('/api/fadwa/voice',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify({text:clean.slice(0,1200),consent:true}),signal});
  if(!response.ok){console.warn('[Fadwa V42 voice] HTTP',response.status);throw Error('voice_failed')}
  return response.blob();
 },options);
}
