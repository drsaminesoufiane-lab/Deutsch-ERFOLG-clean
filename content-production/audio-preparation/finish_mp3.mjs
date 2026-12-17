// Local WAV -> 24 kHz mono 64 kbps MP3. No network calls.
import fs from 'node:fs'
import vm from 'node:vm'
import {createHash} from 'node:crypto'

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
let peak=0,squares=0
for(const x of stretched){peak=Math.max(peak,Math.abs(x));squares+=x*x}
if(!peak)throw Error('Silent recording')
const rms=Math.sqrt(squares/stretched.length)
// Conservative gain, with 1 dB peak headroom and no more than 6 dB gain.
const gain=Math.min(32767*10**(-1/20)/peak,10**(6/20))
const normalized=Int16Array.from(stretched,x=>Math.max(-32768,Math.min(32767,Math.round(x*gain))))
const lame=vm.runInNewContext(fs.readFileSync(lamePath,'utf8')+'\n; lamejs',{})
const encoder=new lame.Mp3Encoder(1,rate,64),chunks=[]
for(let i=0;i<normalized.length;i+=1152){const x=encoder.encodeBuffer(normalized.subarray(i,i+1152));if(x.length)chunks.push(Buffer.from(x))}
chunks.push(Buffer.from(encoder.flush()))
const mp3=Buffer.concat(chunks)
fs.writeFileSync(output,mp3,{flag:'wx',mode:0o600})
console.log(JSON.stringify({rawSeconds:+rawSeconds.toFixed(2),rawWpm:+rawWpm.toFixed(1),tempo:+tempo.toFixed(4),
  targetWpm:target,finalSeconds:+(normalized.length/rate).toFixed(2),peakDb:+(20*Math.log10(peak/32768)).toFixed(1),
  rmsDb:+(20*Math.log10(rms/32768)).toFixed(1),gainDb:+(20*Math.log10(gain)).toFixed(1),
  bytes:mp3.length,sha256:createHash('sha256').update(mp3).digest('hex')}))
