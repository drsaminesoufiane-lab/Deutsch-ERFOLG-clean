import {GoogleGenAI} from '@google/genai'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {runInNewContext} from 'node:vm'

// The package's CommonJS entry has missing module-scope imports. Its bundled
// distribution is self-contained, so evaluate that bundle in an isolated VM.
const lameBundlePath=join(process.cwd(),'node_modules/lamejs/lame.all.js')
const lamejs=runInNewContext(`${readFileSync(lameBundlePath,'utf8')}\nlamejs`,{}) as {Mp3Encoder:new(channels:number,sampleRate:number,bitrate:number)=>{encodeBuffer(samples:Int16Array):Int8Array;flush():Int8Array}}

export type HearingTurn={speaker:string;text:string;style?:string}
export type HearingSpeaker={speaker:string;voice:string}
export type HearingScript={turns:HearingTurn[];speakers:HearingSpeaker[];style?:string}

const rateByLevel={b1:'clear German for B1 learners, target 125 to 140 words per minute, with short natural pauses between sentences',b2:'natural but clearly articulated German for B2 learners, target 140 to 155 words per minute, with short natural pauses between sentences'}
const maxCharacters=12_000
const outputSampleRate=24_000

function readWav(wav:Buffer){
 if(wav.toString('ascii',0,4)!=='RIFF'||wav.toString('ascii',8,12)!=='WAVE')throw new Error('invalid_audio_container')
 let offset=12,format=0,channels=0,sampleRate=0,bits=0,data:Buffer|undefined
 while(offset+8<=wav.length){const id=wav.toString('ascii',offset,offset+4),size=wav.readUInt32LE(offset+4),start=offset+8
  if(id==='fmt '&&size>=16){format=wav.readUInt16LE(start);channels=wav.readUInt16LE(start+2);sampleRate=wav.readUInt32LE(start+4);bits=wav.readUInt16LE(start+14)}
  if(id==='data'){data=wav.subarray(start,Math.min(start+size,wav.length));break}
  offset=start+size+(size%2)
 }
 if(format!==1||bits!==16||!data||!channels||!sampleRate)throw new Error('unsupported_pcm_format')
 const frames=Math.floor(data.length/(2*channels)),mono=new Int16Array(frames)
 for(let i=0;i<frames;i++){let sum=0;for(let c=0;c<channels;c++)sum+=data.readInt16LE((i*channels+c)*2);mono[i]=sum/channels}
 return {mono,sampleRate}
}

function stretchMonoPcmOnce(input:Int16Array,rate:number,sampleRate=outputSampleRate){
 if(!Number.isFinite(rate)||rate<0.65||rate>1.25)throw new Error('unsupported_time_stretch_rate')
 if(input.length<sampleRate/5||Math.abs(rate-1)<0.005)return new Int16Array(input)
 // WSOLA changes duration while keeping the waveform pitch. 20 ms overlap,
 // 40 ms window and a short correlation search keep speech transients clear.
 const overlap=Math.round(sampleRate*0.02),window=overlap*2,search=Math.round(sampleRate*0.0025)
 const synthesisHop=overlap,analysisHop=synthesisHop*rate
 const out:number[]=[]
 for(let i=0;i<window&&i<input.length;i++)out.push(input[i])
 let expected=analysisHop
 while(expected+window<input.length){
  const refStart=Math.max(0,out.length-overlap),center=Math.round(expected),lo=Math.max(0,center-search),hi=Math.min(input.length-window,center+search)
  let best=lo,bestScore=-Infinity
  for(let candidate=lo;candidate<=hi;candidate+=4){let dot=0,a2=1,b2=1
   for(let j=0;j<overlap;j+=8){const a=out[refStart+j]||0,b=input[candidate+j];dot+=a*b;a2+=a*a;b2+=b*b}
   const score=dot/Math.sqrt(a2*b2)-Math.abs(candidate-center)/search*0.1;if(score>bestScore){bestScore=score;best=candidate}
  }
  // Crossfade the overlap then append one synthesis hop.
  const cross=Math.min(overlap,out.length)
  for(let j=0;j<cross;j++){const alpha=(j+1)/(cross+1),index=out.length-cross+j;out[index]=Math.round(out[index]*(1-alpha)+input[best+j]*alpha)}
  for(let j=overlap;j<window;j++)out.push(input[best+j])
  expected=best+analysisHop
 }
 for(let i=Math.max(0,Math.round(expected));i<input.length;i++)out.push(input[i])
 return Int16Array.from(out.map(v=>Math.max(-32768,Math.min(32767,v))))
}

export function stretchMonoPcm(input:Int16Array,rate:number,sampleRate=outputSampleRate){
 const output=stretchMonoPcmOnce(input,rate,sampleRate),targetLength=Math.max(1,Math.round(input.length/rate))
 if(output.length===targetLength)return output
 // Keep the requested duration exact. WSOLA can add a few percent of tail due
 // to window alignment; trim that surplus, or use a short silent tail if short.
 const fitted=new Int16Array(targetLength);fitted.set(output.subarray(0,targetLength));return fitted
}

export function encodeMonoPcmMp3(input:Int16Array){
 const encoder=new lamejs.Mp3Encoder(1,outputSampleRate,64),chunks:Buffer[]=[]
 for(let i=0;i<input.length;i+=1152){const frame=encoder.encodeBuffer(input.subarray(i,Math.min(i+1152,input.length)));if(frame.length)chunks.push(Buffer.from(frame))}
 const tail=encoder.flush();if(tail.length)chunks.push(Buffer.from(tail))
 if(!chunks.length)throw new Error('empty_mp3')
 return Buffer.concat(chunks)
}

export function encodeMonoMp3(wav:Buffer,rate=1){
 const {mono,sampleRate}=readWav(wav)
 const normalized=sampleRate===outputSampleRate?mono:resample(mono,sampleRate,outputSampleRate)
 return encodeMonoPcmMp3(stretchMonoPcm(normalized,rate,outputSampleRate))
}

export function measuredSpeechWpm(wordCount:number,mp3Bytes:number){
 if(!Number.isFinite(wordCount)||wordCount<1||!Number.isFinite(mp3Bytes)||mp3Bytes<1)return 0
 const durationMs=mp3Bytes*8*1000/64_000
 return Math.round(wordCount*60_000/durationMs*100)/100
}

export function rateForTargetWpm(sourceWpm:number,targetWpm:number){
 if(!Number.isFinite(sourceWpm)||sourceWpm<=0||!Number.isFinite(targetWpm)||targetWpm<=0)throw new Error('invalid_speech_rate')
 return Math.max(0.65,Math.min(1.25,targetWpm/sourceWpm))
}

export function inspectMonoMp3(bytes:Buffer){
 let offset=0
 if(bytes.toString('ascii',0,3)==='ID3'&&bytes.length>=10){const size=(bytes[6]<<21)|(bytes[7]<<14)|(bytes[8]<<7)|bytes[9];offset=10+size}
 const v2Rates=[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160]
 const v1Rates=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320]
 let first:{version:number;sampleRate:number;bitrate:number;mono:boolean;frameLength:number;frameSamples:number}|undefined,frames=0,frameCursor=offset
 while(frameCursor+4<=bytes.length){
  if(bytes[frameCursor]!==0xff||(bytes[frameCursor+1]&0xe0)!==0xe0){frameCursor++;continue}
  const h1=bytes[frameCursor+1],h2=bytes[frameCursor+2],h3=bytes[frameCursor+3],version=(h1>>3)&3,layer=(h1>>1)&3,bitrateIndex=(h2>>4)&15,sampleIndex=(h2>>2)&3
  if((version!==2&&version!==3)||layer!==1||bitrateIndex===0||bitrateIndex===15||sampleIndex===3){frameCursor++;continue}
  const base=[44100,48000,32000][sampleIndex],sampleRate=version===3?base:base/2,bitrate=(version===3?v1Rates:v2Rates)[bitrateIndex],padding=(h2>>1)&1,frameLength=Math.floor((version===3?144:72)*bitrate*1000/sampleRate)+padding,mono=((h3>>6)&3)===3,frameSamples=version===3?1152:576
  if(frameCursor+frameLength>bytes.length)break
  if(!first)first={version,sampleRate,bitrate,mono,frameLength,frameSamples}
  if(first.sampleRate!==sampleRate||first.bitrate!==bitrate||first.mono!==mono)throw new Error('mp3_format_changes')
  frames++;frameCursor+=frameLength
 }
 if(!first||!frames)throw new Error('invalid_mp3')
 return {...first,frames,durationMs:Math.round(frames*first.frameSamples/first.sampleRate*1000)}
}

export function validateHearingScript(script:HearingScript){
 if(!script.turns.length||script.turns.length>80||!script.speakers.length||script.speakers.length>3)throw new Error('unsupported_script_or_speaker_count')
 const chars=script.turns.reduce((n,t)=>n+t.text.length,0),speakerNames=new Set(script.speakers.map(s=>s.speaker))
 if(chars<1||chars>maxCharacters||script.turns.some(t=>!speakerNames.has(t.speaker)||!t.text.trim()||t.text.length>3000))throw new Error('invalid_turn')
 return true
}

function resample(input:Int16Array,from:number,to:number){
 if(!Number.isFinite(from)||from<8000||from>96000||to<8000)throw new Error('unsupported_sample_rate')
 const length=Math.max(1,Math.round(input.length*to/from)),output=new Int16Array(length),scale=from/to
 for(let i=0;i<length;i++){const source=i*scale,left=Math.floor(source),fraction=source-left,a=input[Math.min(left,input.length-1)]||0,b=input[Math.min(left+1,input.length-1)]||0;output[i]=Math.max(-32768,Math.min(32767,Math.round(a+(b-a)*fraction)))}
 return output
}

export async function generateHearingMp3({apiKey,model,level,script,targetWpm}:{apiKey:string;model:string;level:'b1'|'b2';script:HearingScript;targetWpm?:number}){
 if(!/^gemini-[a-z0-9.-]+$/i.test(model))throw new Error('invalid_model')
 validateHearingScript(script)
 const ai=new GoogleGenAI({apiKey,httpOptions:{apiVersion:'v1beta'}})
 const singleSpeaker=script.speakers.length===1
 const output=await ai.interactions.create({
  model,
  input:[{type:'user_input',content:script.turns.map(turn=>({type:'text' as const,text:turn.text,annotations:[{type:'speech_metadata' as const,...(singleSpeaker?{}:{speaker:turn.speaker}),style:[rateByLevel[level],script.style,turn.style].filter(Boolean).join('; ')}]}))}],
  response_format:{type:'audio'},
  generation_config:{speech_config:singleSpeaker?[{voice:script.speakers[0].voice}]:{speakers:script.speakers.map(s=>({speaker:s.speaker,voice:s.voice}))}},
 })
 const base64=output.output_audio?.data
 if(!base64)throw new Error('missing_audio')
 const words=script.turns.reduce((sum,turn)=>sum+turn.text.trim().split(/\s+/).filter(Boolean).length,0)
 const wav=Buffer.from(base64,'base64'),{mono,sampleRate}=readWav(wav),normalized=sampleRate===outputSampleRate?mono:resample(mono,sampleRate,outputSampleRate)
 const rawWpm=words*60_000/(normalized.length/outputSampleRate*1000),chosenTarget=targetWpm??(level==='b1'?132.5:147.5)
 const min=level==='b1'?125:140,max=level==='b1'?140:155
 if(chosenTarget<min||chosenTarget>max)throw new Error('target_wpm_out_of_level_range')
 return encodeMonoPcmMp3(stretchMonoPcm(normalized,rateForTargetWpm(rawWpm,chosenTarget),outputSampleRate))
}
