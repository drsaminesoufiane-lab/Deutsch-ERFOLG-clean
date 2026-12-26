// Local WAV -> 24 kHz mono 64 kbps MP3. No network calls.
import fs from 'node:fs'
import vm from 'node:vm'
import {createHash} from 'node:crypto'
import {integratedLufs,truePeakDb} from './audio_dsp.mjs'

const [source, output, lamePath, wordsText, targetText='132'] = process.argv.slice(2)
if (!source || !output || !lamePath || !Number(wordsText)) {
  throw Error('Usage: node finish_mp3.mjs source.wav new.mp3 /path/lame.all.js wordCount [targetWpm]')
}
const wav = fs.readFileSync(source)
if (wav.toString('ascii',0,4)!=='RIFF'||wav.toString('ascii',8,12)!=='WAVE') throw Error('Invalid WAV')
let format, channels, rate, bits, data
for (let p=12;p+8<=wav.length;) {
  const type=wav.toString('ascii',p,p+4),size=wav.readUInt32LE(p+4),start=p+8
  if(start+size>wav.length) throw Error('Truncated WAV')
  if(type==='fmt '&&size>=16){format=wav.readUInt16LE(start);channels=wav.readUInt16LE(start+2);rate=wav.readUInt32LE(start+4);bits=wav.readUInt16LE(start+14)}
  if(type==='data'){data=wav.subarray(start,start+size);break}
  p=start+size+(size%2)
}
if(format!==1||bits!==16||channels!==1||rate!==24000||!data) throw Error('Expected 24 kHz mono PCM16')
const pcm=new Int16Array(data.length/2)
for(let i=0;i<pcm.length;i++)pcm[i]=data.readInt16LE(i*2)
const words=Number(wordsText),target=Number(targetText)
if(target<125||target>140)throw Error('B1 target must be 125–140 WPM')
const rawSeconds=pcm.length/rate,rawWpm=words*60/rawSeconds,tempo=target/rawWpm
if(tempo<0.65||tempo>1.25)throw Error('Tempo outside safe range; review recording')
// WSOLA, preserving pitch, with a 40 ms analysis window.
function stretch(input,speed) {
  if(Math.abs(speed-1)<0.005)return new Int16Array(input)
  const hop=480,window=960,search=60,out=Array.from(input.subarray(0,window))
  let expected=hop*speed
  while(expected+window+search<input.length){
    const center=Math.round(expected),lo=Math.max(0,center-search),hi=Math.min(input.length-window,center+search)
    let best=lo,score=-Infinity
    for(let k=lo;k<=hi;k+=4){
      let dot=0,a=1,b=1
      for(let j=0;j<hop;j+=8){const x=out[out.length-hop+j],y=input[k+j];dot+=x*y;a+=x*x;b+=y*y}
      const v=dot/Math.sqrt(a*b)-Math.abs(k-center)/search*.05
      if(v>score){score=v;best=k}
    }
    for(let j=0;j<hop;j++){const a=(j+1)/(hop+1),idx=out.length-hop+j;out[idx]=Math.round(out[idx]*(1-a)+input[best+j]*a)}
    for(let j=hop;j<window;j++)out.push(input[best+j])
    expected=best+hop*speed
  }
  for(let j=Math.round(expected);j<input.length;j++)out.push(input[j])
  const result=new Int16Array(Math.round(input.length/speed))
  result.set(Int16Array.from(out).subarray(0,result.length));return result
}
const stretched=stretch(pcm,tempo)
const inputLufs=integratedLufs(stretched,rate),inputPeak=truePeakDb(stretched)
if(!Number.isFinite(inputLufs)||!Number.isFinite(inputPeak))throw Error('Silent recording')
// A short look-ahead limiter reduces isolated peaks before MP3 encoding.
function limit(pcm,gain,ceilingDb=-5) {
  const ceiling=32767*10**(ceilingDb/20), block=120, peaks=[]
  for(let i=0;i<pcm.length;i+=block){
    let peak=0;for(let j=i;j<Math.min(i+block,pcm.length);j++)peak=Math.max(peak,Math.abs(pcm[j]*gain))
    peaks.push(peak)
  }
  const out=new Int16Array(pcm.length);let envelope=1
  for(let k=0;k<peaks.length;k++){
    const ahead=Math.max(...peaks.slice(k,k+5)),desired=Math.min(1,ceiling/Math.max(1,ahead))
    for(let i=k*block;i<Math.min((k+1)*block,pcm.length);i++){
      envelope+= (desired-envelope)*(desired<envelope?1/24:1/1440)
      out[i]=Math.round(Math.max(-ceiling,Math.min(ceiling,pcm[i]*gain*envelope)))
    }
  }
  return out
}
// Limiting changes integrated loudness. Measure the limited signal and
// search for the gain that actually reaches the target.
let lo=-12,hi=12,gainDb=0,normalized,outputLufs,outputPeak
for(let i=0;i<12;i++){
  gainDb=(lo+hi)/2
  normalized=limit(stretched,10**(gainDb/20))
  outputLufs=integratedLufs(normalized,rate)
  if(!Number.isFinite(outputLufs))throw Error('Silent limited recording')
  if(Math.abs(outputLufs+18)<0.08)break
  if(outputLufs < -18)lo=gainDb;else hi=gainDb
}
outputPeak=truePeakDb(normalized)
if(Math.abs(outputLufs+18)>1 || outputPeak> -1)throw Error('Cannot reach -18 LUFS safely; review recording')
const lame=vm.runInNewContext(fs.readFileSync(lamePath,'utf8')+'\n; lamejs',{})
const encoder=new lame.Mp3Encoder(1,rate,64),chunks=[]
for(let i=0;i<normalized.length;i+=1152){const x=encoder.encodeBuffer(normalized.subarray(i,i+1152));if(x.length)chunks.push(Buffer.from(x))}
chunks.push(Buffer.from(encoder.flush()))
const mp3=Buffer.concat(chunks)
fs.writeFileSync(output,mp3,{flag:'wx',mode:0o600})
console.log(JSON.stringify({rawSeconds:+rawSeconds.toFixed(2),rawWpm:+rawWpm.toFixed(1),tempo:+tempo.toFixed(4),
  targetWpm:target,finalSeconds:+(normalized.length/rate).toFixed(2),inputLufs:+inputLufs.toFixed(2),outputLufs:+outputLufs.toFixed(2),truePeakDb:+outputPeak.toFixed(2),gainDb:+gainDb.toFixed(2),
  bytes:mp3.length,sha256:createHash('sha256').update(mp3).digest('hex')}))
