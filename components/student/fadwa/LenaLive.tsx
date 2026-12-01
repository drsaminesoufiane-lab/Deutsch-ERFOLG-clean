'use client'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Mic, MicOff, Send, Square } from 'lucide-react'
import { GoogleGenAI, Modality, type Session, type LiveServerMessage } from '@google/genai'
import { supabase } from '@/lib/supabase'
import { cancelFadwa } from '@/lib/fadwa/voice'
import type { Level } from '@/lib/fadwa/coach'

type Lang = 'fr'|'de'|'en'|'ar'
type Line = { role: 'user'|'teacher'; text: string }
type Status = 'idle'|'connecting'|'live'|'ended'|'error'
const labels = {
 fr: { consent: 'Test administrateur : ta voix et les transcriptions sont envoyées à Google. Elles peuvent être utilisées pour améliorer ses services selon les conditions applicables. Utilise des exemples fictifs, sans données personnelles.', agree:'Je comprends et accepte ce test.', start:'Démarrer la conversation', stop:'Terminer', back:'Retour au chat', connecting:'Connexion…', live:'En direct · parle naturellement', ended:'Conversation terminée', idle:'Prêt à parler', error:'Erreur', user:'Moi', mute:'Couper le micro', unmute:'Réactiver le micro', hint:'5 minutes maximum par session · test local', mic:'Microphone inaccessible. Vérifie les autorisations de Safari.', quota:'Limite du test ou quota Gemini atteint.', auth:'Reconnecte-toi avec ton compte administrateur.', config:'Configuration serveur manquante.', token:'Google refuse le jeton temporaire. Consulte le terminal.', connection:'Connexion audio interrompue.', timeout:'Gemini ne répond pas.', transcript:'Transcription en direct' },
 de: { consent:'Admin-Test: Audio und Transkripte werden an Google gesendet und können gemäß den geltenden Bedingungen zur Verbesserung der Dienste verwendet werden. Nur fiktive Beispiele, keine persönlichen Daten.', agree:'Ich stimme dem Test zu.', start:'Gespräch starten', stop:'Beenden', back:'Zurück zum Chat', connecting:'Verbindung…', live:'Live · sprich natürlich', ended:'Gespräch beendet', idle:'Bereit', error:'Fehler', user:'Ich', mute:'Mikro aus', unmute:'Mikro an', hint:'Maximal 5 Minuten pro Sitzung · lokaler Test', mic:'Mikrofon nicht verfügbar.', quota:'Testlimit oder Gemini-Kontingent erreicht.', auth:'Bitte als Administrator anmelden.', config:'Serverkonfiguration fehlt.', token:'Temporärer Token abgelehnt.', connection:'Audioverbindung unterbrochen.', timeout:'Gemini antwortet nicht.', transcript:'Live-Transkript' },
 en: { consent:'Admin test: audio and transcripts are sent to Google and may be used to improve its services under applicable terms. Use fictional examples only, without personal data.', agree:'I consent to this test.', start:'Start conversation', stop:'End', back:'Back to chat', connecting:'Connecting…', live:'Live · speak naturally', ended:'Conversation ended', idle:'Ready', error:'Error', user:'Me', mute:'Mute microphone', unmute:'Unmute microphone', hint:'Maximum 5 minutes per session · local test', mic:'Microphone unavailable.', quota:'Test limit or Gemini quota reached.', auth:'Sign in as an administrator.', config:'Missing server configuration.', token:'Temporary token rejected.', connection:'Audio connection interrupted.', timeout:'Gemini is not responding.', transcript:'Live transcript' },
 ar: { consent:'اختبار للمشرف: يتم إرسال الصوت والنصوص إلى Google وقد تستخدم لتحسين الخدمات وفق الشروط المعمول بها. استخدم أمثلة خيالية دون بيانات شخصية.', agree:'أوافق على الاختبار.', start:'بدء المحادثة', stop:'إنهاء', back:'العودة للدردشة', connecting:'جارٍ الاتصال…', live:'مباشر · تحدث بشكل طبيعي', ended:'انتهت المحادثة', idle:'جاهز', error:'خطأ', user:'أنا', mute:'كتم الميكروفون', unmute:'تشغيل الميكروفون', hint:'٥ دقائق كحد أقصى · اختبار محلي', mic:'الميكروفون غير متاح.', quota:'تم بلوغ حد الاختبار أو الحصة.', auth:'سجّل الدخول كمسؤول.', config:'إعدادات الخادم ناقصة.', token:'تم رفض الرمز المؤقت.', connection:'انقطع الاتصال الصوتي.', timeout:'Gemini لا يستجيب.', transcript:'النص المباشر' },
} as const
function base64(b: ArrayBuffer) { const a = new Uint8Array(b); let s=''; for(let i=0;i<a.length;i++) s+=String.fromCharCode(a[i]); return btoa(s) }
function stopAudio(r: Resources) { for(const n of r.sources) {try{n.stop()}catch{}} r.sources.clear(); r.next=0 }
type Resources = { session?:Session; stream?:MediaStream; ctx?:AudioContext; capture?:AudioContext; worklet?:AudioWorkletNode; timer?:ReturnType<typeof setTimeout>; setupTimer?:ReturnType<typeof setTimeout>; sources:Set<AudioBufferSourceNode>; next:number; cancelled:boolean; ready:boolean; muted:boolean }
function close(r: Resources) {
 if(r.cancelled)return; r.cancelled=true; clearTimeout(r.timer); clearTimeout(r.setupTimer);
 if(r.worklet){r.worklet.port.onmessage=null;try{r.worklet.disconnect()}catch{}}
 r.stream?.getTracks().forEach(t=>t.stop()); stopAudio(r);
 try{r.session?.close()}catch{}; void r.ctx?.close().catch(()=>{}); if(r.capture!==r.ctx)void r.capture?.close().catch(()=>{});
}
export default function LenaLive({level,lang,onBack}:{level:Level;lang:Lang;onBack:()=>void}){
 const t=labels[lang]; const [status,setStatus]=useState<Status>('idle'); const [consent,setConsent]=useState(false); const [muted,setMuted]=useState(false); const [error,setError]=useState(''); const [lines,setLines]=useState<Line[]>([]); const [draft,setDraft]=useState(''); const [waiting,setWaiting]=useState(false);
 const current=useRef<Resources|null>(null); const log=useRef<HTMLDivElement>(null); const role=useRef<Line['role']|null>(null);
 useEffect(()=>()=>{if(current.current)close(current.current);current.current=null},[]);
 useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight},[lines]);
 function append(who:Line['role'],text:string){if(!text)return;const same=role.current===who;role.current=who;setLines(old=>same&&old.length?[...old.slice(0,-1),{role:who,text:old[old.length-1].text+text}]:[...old,{role:who,text}])}
 function finish(r:Resources, next:Status, code=''){if(current.current!==r||r.cancelled)return;close(r);current.current=null;setStatus(next);setError(code);setMuted(false);setWaiting(false)}
 async function start(){
  if(!consent||current.current)return;cancelFadwa();setLines([]);role.current=null;setStatus('connecting');setError('');setMuted(false);setWaiting(false);setDraft('');
  const r:Resources={sources:new Set(),next:0,cancelled:false,ready:false,muted:false};current.current=r;
  const alive=()=>current.current===r&&!r.cancelled;
  let stage='mic';
  try{
   // Resume playback from the click gesture, before asynchronous permissions/network calls.
   r.ctx=new AudioContext(); await r.ctx.resume(); if(!alive())return;
   const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
   if(!alive()){stream.getTracks().forEach(x=>x.stop());return}r.stream=stream;
   r.capture=r.ctx;if(!alive())return;
   await r.capture.audioWorklet.addModule('/audio/lena/lena-pcm-v45.js');if(!alive())return;
   const node=new AudioWorkletNode(r.capture,'lena-pcm-v45');r.worklet=node;
   const source=r.capture.createMediaStreamSource(stream);const silence=r.capture.createGain();silence.gain.value=0;source.connect(node);node.connect(silence);silence.connect(r.capture.destination);
   stage='auth';const {data}=await supabase.auth.getSession();if(!alive())return;const bearer=data.session?.access_token;if(!bearer)throw Error('auth');
   stage='token';const response=await fetch('/api/fadwa/live-token',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+bearer},body:JSON.stringify({level,lang,consent:true}),signal:AbortSignal.timeout(25000)});
   if(!alive())return;const dataToken=await response.json();if(!response.ok){const c=dataToken.code;throw Error(response.status===429?'quota':['unauthorized','admin_only'].includes(c)?'auth':c==='missing_config'?'config':'token')}
   if(typeof dataToken.token!=='string'||dataToken.model!=='gemini-3.8-live')throw Error('token');
   stage='connection';const ai=new GoogleGenAI({apiKey:dataToken.token,httpOptions:{apiVersion:'v1beta'}});
   let setup=false;let hello=false;
   function begin(){if(!alive()||!setup||!r.session||hello)return;hello=true;r.ready=true;clearTimeout(r.setupTimer);setStatus('live');r.timer=setTimeout(()=>finish(r,'ended'),5*60*1000);
    try{r.session.sendRealtimeInput({text:'Hallo Lena! Bitte begrüße mich kurz und beginne unser Gespräch.'})}catch{finish(r,'error','connection')}
   }
   function message(m:LiveServerMessage){if(!alive())return;if(m.setupComplete){setup=true;begin()}
    const c=m.serverContent;if(!c)return;if(c.interrupted){stopAudio(r);setWaiting(false)}
    if(c.inputTranscription?.text)append('user',c.inputTranscription.text);
    if(c.outputTranscription?.text){setWaiting(false);append('teacher',c.outputTranscription.text);}
    for(const part of c.modelTurn?.parts||[]){const p=part.inlineData;if(!p?.data||!p.mimeType?.startsWith('audio/pcm')||!r.ctx)continue;
     try{setWaiting(false);const s=atob(p.data);const len=Math.floor(s.length/2);if(!len)continue;const rate=Number(p.mimeType.match(/rate=(\d+)/)?.[1]||24000);const buf=r.ctx.createBuffer(1,len,rate);const out=buf.getChannelData(0);for(let i=0;i<len;i++){let v=s.charCodeAt(i*2)|(s.charCodeAt(i*2+1)<<8);if(v>=32768)v-=65536;out[i]=v/32768}
      const n=r.ctx.createBufferSource();n.buffer=buf;n.connect(r.ctx.destination);const at=Math.max(r.ctx.currentTime,r.next);r.next=at+buf.duration;r.sources.add(n);n.onended=()=>r.sources.delete(n);n.start(at);
     }catch{finish(r,'error','connection');return}
    }if(c.turnComplete){role.current=null;setWaiting(false);}
   }
   r.setupTimer=setTimeout(()=>finish(r,'error','timeout'),30000);
   const session=await ai.live.connect({model:dataToken.model,config:{responseModalities:[Modality.AUDIO]},callbacks:{onmessage:message,onerror:()=>finish(r,'error','connection'),onclose:()=>finish(r,r.ready?'ended':'error',r.ready?'':'connection')}});
   if(!alive()){try{session.close()}catch{};return}r.session=session;begin();
   node.port.onmessage=(e:MessageEvent<ArrayBuffer>)=>{if(!alive()||!r.ready||r.muted)return;try{r.session?.sendRealtimeInput({audio:{data:base64(e.data),mimeType:'audio/pcm;rate=16000'}})}catch{finish(r,'error','connection')}};
  }catch(e){if(alive()){const c=e instanceof Error?e.message:'';finish(r,'error',['auth','quota','config','token'].includes(c)?c:stage)}}
 }
 function toggleMic(){const r=current.current;if(!r||!r.ready)return;r.muted=!r.muted;r.stream?.getAudioTracks().forEach(x=>{x.enabled=!r.muted});if(r.muted){try{r.session?.sendRealtimeInput({audioStreamEnd:true})}catch{finish(r,'error','connection');return}}setMuted(r.muted)}
 function submit(e:FormEvent){e.preventDefault();const r=current.current;const text=draft.trim();if(!r?.ready||!r.session||!text)return;try{stopAudio(r);role.current=null;append('user',text);role.current=null;r.session.sendRealtimeInput({text});setDraft('');setWaiting(true)}catch{finish(r,'error','connection')}}
 const ask=({fr:'Écris en allemand…',de:'Schreib auf Deutsch…',en:'Write in German…',ar:'اكتب بالألمانية…'})[lang];
 const sending=({fr:'Lena répond…',de:'Lena antwortet…',en:'Lena is replying…',ar:'لينا تجيب…'})[lang];
 const busy=status==='connecting'||status==='live';
 return <div className="de45-live"><div className="de45-live-top"><span className="de45-live-badge">● Gemini 3.8 Live</span><button type="button" onClick={()=>{if(current.current)finish(current.current,'ended');onBack()}}>{t.back}</button></div><p className="de45-live-hint">{level} · {t.hint}</p><p className="de45-live-status" role="status">{t[status]}{error?' — '+(t[error as keyof typeof t]||t.connection):''}</p>{!busy&&<label className="de45-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/><span>{t.consent}<br/><strong>{t.agree}</strong></span></label>}<div className="de45-live-actions">{busy?<><button type="button" onClick={()=>{if(current.current)finish(current.current,'ended')}}><Square size={14}/> {t.stop}</button></>:<button type="button" disabled={!consent} onClick={()=>void start()}>{t.start}</button>}</div><small>{t.transcript}</small><div ref={log} className="de39-turns de45-live-log" role="log" aria-live="polite">{lines.map((line,i)=><article key={i} className={'de39-message '+line.role}><strong>{line.role==='user'?t.user:'Lena'}</strong><br/>{line.text}</article>)}{waiting&&<p className="de451-wait" role="status"><span/><span/><span/> {sending}</p>}</div><form className="de39-form de451-live-form" onSubmit={submit}><textarea rows={2} maxLength={600} value={draft} disabled={status!=='live'} placeholder={ask} aria-label={ask} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.form?.requestSubmit()}}}/><button className="de451-mic" type="button" disabled={status!=='live'} onClick={toggleMic} aria-label={muted?t.unmute:t.mute} aria-pressed={!muted} title={muted?t.unmute:t.mute}>{muted?<MicOff size={20}/>:<Mic size={20}/>}</button><button type="submit" className="de451-send" disabled={status!=='live'||!draft.trim()} aria-label="Send" title="Send"><Send size={19}/></button></form></div>
}
