// Mono PCM loudness measurement using the BS.1770 K-weighting and gating method.
export function integratedLufs(pcm, rate=24000) {
  const x=Float64Array.from(pcm,v=>v/32768)
  function filter(b0,b1,b2,a1,a2) {
    let x1=0,x2=0,y1=0,y2=0
    for(let i=0;i<x.length;i++){
      const v=x[i],y=b0*v+b1*x1+b2*x2-a1*y1-a2*y2
      x[i]=y;x2=x1;x1=v;y2=y1;y1=y
    }
  }
  let k=Math.tan(Math.PI*1681.9744509555319/rate),q=.7071752369554193
  let h=10**(3.99984385397/20),vb=h**.499666774155,d=1+k/q+k*k
  filter((h+vb*k/q+k*k)/d,2*(k*k-h)/d,(h-vb*k/q+k*k)/d,2*(k*k-1)/d,(1-k/q+k*k)/d)
  k=Math.tan(Math.PI*38.13547087613982/rate);q=.5003270373253953;d=1+k/q+k*k
  filter(1,-2,1,2*(k*k-1)/d,(1-k/q+k*k)/d)
  const block=Math.round(.4*rate),hop=Math.round(.1*rate),energies=[]
  if(x.length<block)throw Error('Audio shorter than 400 ms')
  let e=0
  for(let i=0;i<block;i++)e+=x[i]*x[i]
  energies.push(e/block)
  for(let start=hop;start+block<=x.length;start+=hop){
    for(let j=0;j<hop;j++)e+=x[start+block-hop+j]**2-x[start-hop+j]**2
    energies.push(Math.max(0,e/block))
  }
  const loud=e=>-.691+10*Math.log10(e)
  const absolute=energies.filter(e=>loud(e)>=-70)
  if(!absolute.length)return -Infinity
  const mean=a=>a.reduce((s,v)=>s+v,0)/a.length
  const relative=loud(mean(absolute))-10
  return loud(mean(absolute.filter(e=>loud(e)>relative&&loud(e)>=-70)))
}
export function truePeakDb(pcm) {
  // Fourfold windowed-sinc interpolation. Conservative screening, not a certified meter.
  const radius=12, phases=[]
  for(let phase=1;phase<4;phase++){
    const f=phase/4,coef=[]
    for(let t=-radius+1;t<=radius;t++){
      const z=t-f, sinc=Math.abs(z)<1e-9?1:Math.sin(Math.PI*z)/(Math.PI*z)
      coef.push(sinc*(.5+.5*Math.cos(Math.PI*z/radius)))
    }
    const sum=coef.reduce((a,b)=>a+b,0)
    phases.push(coef.map(v=>v/sum))
  }
  let peak=0
  for(let i=0;i<pcm.length;i++)peak=Math.max(peak,Math.abs(pcm[i])/32768)
  for(let i=radius;i<pcm.length-radius;i++){
    for(const coef of phases){
      let v=0
      for(let j=0;j<coef.length;j++)v+=pcm[i-radius+1+j]*coef[j]
      peak=Math.max(peak,Math.abs(v)/32768)
    }
  }
  return 20*Math.log10(peak)
}
export function readMonoWav(wav) {
  if(wav.toString('ascii',0,4)!=='RIFF'||wav.toString('ascii',8,12)!=='WAVE')throw Error('Invalid WAV')
  let format,channels,rate,bits,data
  for(let p=12;p+8<=wav.length;){
    const type=wav.toString('ascii',p,p+4),size=wav.readUInt32LE(p+4),start=p+8
    if(start+size>wav.length)throw Error('Truncated WAV')
    if(type==='fmt '&&size>=16){format=wav.readUInt16LE(start);channels=wav.readUInt16LE(start+2);rate=wav.readUInt32LE(start+4);bits=wav.readUInt16LE(start+14)}
    if(type==='data'){data=wav.subarray(start,start+size);break}
    p=start+size+(size%2)
  }
  if(format!==1||bits!==16||channels!==1||rate!==24000||!data)throw Error('Expected mono 24 kHz PCM16')
  const pcm=new Int16Array(data.length/2)
  for(let i=0;i<pcm.length;i++)pcm[i]=data.readInt16LE(i*2)
  return pcm
}
