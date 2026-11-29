'use client'

import {useId, type CSSProperties, type ReactNode} from 'react'

type Motif = 'clock'|'rocket'|'lantern'|'crescent'|'rosette'|'gift'|'arch'|'star'|'book'|'calligraphy'|'pine'|'bauble'|'blossom'|'butterfly'|'maple'|'acorn'|'germanFlag'|'gate'|'pretzel'|'diamond'|'scroll'|'seal'|'amazigh'|'woven'|'gear'|'hands'|'crown'|'zellige'|'dune'|'compass'|'torch'|'laurel'|'kite'|'ribbon'|'interlace'|'footsteps'|'flagMa'|'tower'|'olive'
const motifs:Record<string,[Motif,Motif,string,string,string]>={
 newyear:['clock','rocket','#d6a74a','#fff0bc','burst'],
 spring:['blossom','butterfly','#b74f7d','#86b85b','bloom'],
 autumn:['maple','acorn','#b75c27','#f1b15b','drift'],
 'unity-de':['germanFlag','gate','#181818','#e5b728','wave'],
 oktoberfest:['pretzel','diamond','#296aaa','#a8ddff','swing'],
 manifesto:['scroll','seal','#8b502a','#bd202d','unroll'],
 yennayer:['amazigh','woven','#197eb0','#e6b924','weave'],
 labour:['gear','hands','#b32e38','#187443','turn'],
 throne:['crown','zellige','#b31e35','#d5a34a','glint'],
 oued:['dune','compass','#b96e31','#1c7650','drift'],
 revolution:['torch','laurel','#c42436','#d6ac56','rise'],
 youth:['kite','ribbon','#0d8d64','#e34f5e','fly'],
 'unity-ma':['interlace','zellige','#a92131','#16815b','weave'],
 march:['footsteps','flagMa','#178044','#d23c40','march'],
 independence:['tower','flagMa','#be2038','#c9a251','rise'],
 christmas:['pine','bauble','#1a7751','#c83940','swing'],
 ramadan:['crescent','lantern','#b98326','#f6d278','sway'],
 fitr:['rosette','gift','#187960','#e5b34d','bloom'],
 adha:['arch','olive','#46724e','#c5a565','glint'],
 hijri:['crescent','star','#465d87','#c99e45','orbit'],
 mawlid:['book','calligraphy','#167159','#d2a84c','glint'],
}
function points(n:number,outer:number,inner:number){return Array.from({length:n*2},(_,i)=>{const a=i*Math.PI/n-Math.PI/2,r=i%2?inner:outer;return `${60+Math.cos(a)*r},${60+Math.sin(a)*r}`}).join(' ')}
function Ornament({kind,a,b}:{kind:Motif;a:string;b:string}){
 const uid=useId().replace(/:/g,'');const gold=`url(#${uid}-metal)`; const shine=`url(#${uid}-light)`
 const outline={stroke:a,strokeWidth:2.5,strokeLinejoin:'round' as const,strokeLinecap:'round' as const}
 let art:ReactNode
 switch(kind){
 case 'clock':art=<><circle cx="60" cy="60" r="48" fill="none" stroke={gold} strokeWidth="7"/><circle cx="60" cy="60" r="39" fill="none" stroke={a} strokeWidth="1.2"/>{Array.from({length:12},(_,i)=><path key={i} transform={`rotate(${i*30} 60 60)`} d="M60 17v8" stroke={a} strokeWidth="2.6"/>)}<path d="M60 60V33m0 27-8-25" stroke={gold} strokeWidth="5" strokeLinecap="round"/><circle cx="60" cy="60" r="5" fill={a}/><text x="60" y="91" textAnchor="middle" fill={a} fontSize="12" fontWeight="bold">XII</text></>;break
 case 'rocket':art=<><path d="M60 10Q87 35 71 76H49Q33 35 60 10Z" fill={gold} {...outline}/><circle cx="60" cy="43" r="9" fill="#fff" stroke={a} strokeWidth="2"/><path d="M48 64 29 82 49 79M72 64 91 82 71 79" fill={a}/><path d="M52 80Q40 102 60 115Q80 102 68 80" fill={shine}/><path d="M60 85v20" stroke={a} strokeWidth="3"/></>;break
 case 'crescent':art=<><path d="M81 9A51 51 0 1 0 109 83 46 46 0 0 1 81 9Z" fill={gold} stroke={a} strokeWidth="1.4"/><path d="M67 15A43 43 0 0 0 93 95" fill="none" stroke="#fff1c6" strokeWidth="2.2" strokeDasharray="2 5"/>{[0,1,2,3].map(i=><polygon key={i} transform={`translate(${29+i*3} ${39+i*13}) scale(.11) translate(-60 -60)`} points={points(8,50,25)} fill="#fff0c7"/>)}<polygon points={points(5,19,8)} transform="translate(40 -23)" fill={gold}/></>;break
 case 'lantern':art=<><path d="M60 0v16m-8 6a8 8 0 1 1 16 0" fill="none" stroke={a} strokeWidth="2"/><path d="M31 45 45 30 60 22 75 30 89 45 80 97 60 112 40 97Z" fill={gold} {...outline}/><path d="M40 49 60 35 80 49 74 91 60 100 46 91Z" fill={shine} stroke="#fff2c8" strokeWidth="1.5"/><path d="M60 35v66M40 49l34 42M80 49 46 91" fill="none" stroke={a} strokeWidth="3"/><path d="M31 45h58M40 97h40" stroke={a} strokeWidth="4"/><path d="M60 112v8" stroke={a} strokeWidth="3"/></>;break
 case 'rosette':case 'zellige':art=<><polygon points={points(8,53,32)} fill={gold} stroke={a} strokeWidth="2"/><polygon points={points(8,38,19)} fill="#fffaf0" stroke={a} strokeWidth="2"/>{Array.from({length:8},(_,i)=><path key={i} transform={`rotate(${i*45} 60 60)`} d="M60 9 70 30 60 42 50 30Z" fill={i%2?b:a}/>)}<polygon points={points(8,19,10)} fill={a}/></>;break
 case 'gift':art=<><rect x="19" y="43" width="82" height="67" rx="5" fill={gold} {...outline}/><rect x="14" y="35" width="92" height="19" rx="4" fill={a}/><path d="M60 36C15 38 20 1 45 15L60 36C105 38 100 1 75 15Z" fill="none" stroke={a} strokeWidth="6"/><path d="M60 35v74" stroke="#fff4c8" strokeWidth="11"/></>;break
 case 'arch':art=<><path d="M23 111V50Q23 30 60 7 97 30 97 50V111H80V53Q80 38 60 25 40 38 40 53v58Z" fill={gold} {...outline}/><path d="M29 104V49Q29 35 60 15 91 35 91 49V104" fill="none" stroke="#fff4cf" strokeWidth="2" strokeDasharray="3 4"/><polygon points={points(8,15,8)} fill={a}/></>;break
 case 'star':art=<><polygon points={points(8,54,22)} fill={gold} stroke={a} strokeWidth="2"/><polygon points={points(8,31,13)} fill="none" stroke="#fff4d1" strokeWidth="2"/><circle cx="60" cy="60" r="9" fill={a}/></>;break
 case 'book':art=<><path d="M60 103Q39 84 10 91V20Q40 12 60 32 80 12 110 20V91Q81 84 60 103Z" fill="#fff8db" {...outline}/><path d="M60 32v71M20 35q18-5 31 6M20 49q18-5 31 6M69 41q18-11 31-6M69 55q18-11 31-6" stroke={a} strokeWidth="2" fill="none"/><polygon points={points(8,13,7)} transform="translate(22 19)" fill={gold}/></>;break
 case 'calligraphy':art=<><circle cx="60" cy="60" r="47" fill="none" stroke={gold} strokeWidth="5"/><polygon points={points(8,49,39)} fill="none" stroke={a} strokeWidth="1.5"/><text x="60" y="69" textAnchor="middle" fontSize="25" fontFamily="serif" fill={a}>نور</text><path d="M38 84h44M44 36h32" stroke={b} strokeWidth="2"/></>;break
 case 'pine':art=<><path d="M60 8 25 50h17L15 82h30L8 106h104L75 82h30L78 50h17Z" fill={a} stroke="#fff" strokeWidth="1.2"/><path d="M28 48q16 11 31 0T91 48M21 82q20 11 39 0t39 0" fill="none" stroke="#fff" strokeWidth="4"/><polygon points={points(5,12,5)} transform="translate(0 -49)" fill={gold}/>{[34,58,80].map((x,i)=><circle key={x} cx={x} cy={74+i%2*14} r="5" fill={b}/>)}</>;break
 case 'bauble':art=<><path d="M60 0v20" stroke={a} strokeWidth="2"/><rect x="48" y="17" width="24" height="12" rx="3" fill={gold}/><circle cx="60" cy="70" r="43" fill={b} stroke={a} strokeWidth="2"/><path d="M20 60q40-38 80 0M20 81q40 38 80 0" stroke="#fff4dc" strokeWidth="5" fill="none"/><polygon points={points(8,19,8)} transform="translate(0 10)" fill={gold}/></>;break
 case 'blossom':art=<>{Array.from({length:5},(_,i)=><ellipse key={i} cx="60" cy="32" rx="19" ry="30" transform={`rotate(${i*72} 60 60)`} fill={a} opacity=".8" stroke="#fff1ec" strokeWidth="1.5"/>)}<circle cx="60" cy="60" r="13" fill={gold}/>{[0,1,2,3,4].map(i=><circle key={i} cx={60+8*Math.cos(i*1.26)} cy={60+8*Math.sin(i*1.26)} r="2" fill="#fff"/>)}</>;break
 case 'butterfly':art=<><path d="M60 59C1-12-3 55 41 65 1 76 22 123 60 72 98 123 119 76 79 65 123 55 119-12 60 59Z" fill={gold} stroke={a} strokeWidth="2"/><path d="M60 46v41M60 46 47 27M60 46 73 27" stroke={a} strokeWidth="3" strokeLinecap="round"/>{[29,91].map(x=><circle key={x} cx={x} cy="44" r="8" fill={a}/>)}</>;break
 case 'maple':art=<><path d="M60 5 70 33 92 19 86 46 113 42 97 65 111 77 72 87 65 115 56 88 15 77 27 64 7 42 35 47 28 19 50 33Z" fill={gold} {...outline}/><path d="M60 20v78M60 71 32 51M60 71 88 51" fill="none" stroke={a} strokeWidth="2"/></>;break
 case 'acorn':art=<><path d="M27 55Q30 102 60 115 90 102 93 55Z" fill={gold} {...outline}/><path d="M17 54Q20 18 60 18 100 18 103 54Q60 72 17 54Z" fill={a}/><path d="M60 18Q56 3 72 4M25 39l70 14M29 28l67 15M95 39 25 53M83 26 35 51" stroke={b} strokeWidth="2" fill="none"/></>;break
 case 'germanFlag':case 'flagMa':art=<><path d="M14 7v107" stroke={gold} strokeWidth="4" strokeLinecap="round"/>{kind==='germanFlag'?<><path d="M17 14Q60 1 106 18V43Q60 26 17 39Z" fill="#202020"/><path d="M17 39Q60 26 106 43V68Q60 51 17 64Z" fill="#c92133"/><path d="M17 64Q60 51 106 68V93Q60 76 17 89Z" fill="#efc332"/></>:<><path d="M17 14Q60 1 106 18V93Q60 76 17 89Z" fill="#c42137"/><polygon points="61,29 71,66 42,44 80,44 51,66" fill="none" stroke="#087c48" strokeWidth="4" strokeLinejoin="round"/></>}</>;break
 case 'gate':art=<><path d="M10 105h100v8H10ZM12 36h96v11H12ZM18 24h84v12H18Z" fill={gold} {...outline}/>{[20,38,56,74,92].map(x=><rect key={x} x={x} y="48" width="9" height="54" fill={gold} stroke={a} strokeWidth="1"/>)}<path d="M44 24 49 12 56 19 64 12 71 19 76 24" stroke={a} strokeWidth="3" fill="none"/></>;break
 case 'pretzel':art=<><path d="M60 99C32 99 8 77 15 49 20 23 44 24 60 49 76 24 100 23 105 49 112 77 88 99 60 99L37 43M60 99 83 43" fill="none" stroke={a} strokeWidth="15" strokeLinecap="round"/><path d="M60 99C32 99 8 77 15 49 20 23 44 24 60 49 76 24 100 23 105 49 112 77 88 99 60 99L37 43M60 99 83 43" fill="none" stroke="#c58a3e" strokeWidth="10" strokeLinecap="round"/>{[24,38,82,96].map((x,i)=><rect key={x} x={x} y={53+i%2*21} width="5" height="3" fill="#fff4d2"/>)}</>;break
 case 'diamond':case 'woven':art=<>{Array.from({length:9},(_,i)=>{const x=24+i%3*36,y=24+Math.floor(i/3)*36;return <path key={i} d={`M${x} ${y-19}l17 19-17 19-17-19Z`} fill={kind==='woven'?(i%3===0?'#197eb0':i%3===1?'#249c60':b):(i%2?a:'#e5f2ff')} stroke={a} strokeWidth="1"/>})}</>;break
 case 'scroll':art=<><path d="M26 14h75v84H26Q7 98 7 85t19-13V14Z" fill="#fff1d2" {...outline}/><path d="M26 14Q5 14 5 27t21 13M26 98q0-26-19-13" fill="none" stroke={a} strokeWidth="3"/>{[30,43,56,69].map(y=><path key={y} d={`M38 ${y}h48`} stroke={a} strokeWidth="2"/>)}<circle cx="84" cy="88" r="12" fill={b}/></>;break
 case 'seal':art=<><polygon points={points(16,51,44)} fill={b} stroke={a} strokeWidth="2"/><circle cx="60" cy="60" r="35" fill="none" stroke="#f1c0a3" strokeWidth="2"/><polygon points={points(5,28,12)} fill="none" stroke="#f8dca6" strokeWidth="3"/></>;break
 case 'amazigh':art=<><path d="M12 23h96v25H12Z" fill="#197eb0"/><path d="M12 48h96v25H12Z" fill="#249b57"/><path d="M12 73h96v25H12Z" fill="#ebc42d"/><path d="M60 17v86M38 26 60 49 82 26M38 94 60 71 82 94" stroke="#bd2638" strokeWidth="6" fill="none" strokeLinecap="round"/></>;break
 case 'gear':art=<><polygon points={points(12,54,42)} fill={gold} stroke={a} strokeWidth="2"/><circle cx="60" cy="60" r="22" fill="#fff6e5" stroke={a} strokeWidth="5"/><circle cx="60" cy="60" r="7" fill={a}/></>;break
 case 'hands':art=<><path d="M8 72 34 44l23 13 14-11 41 26-17 30-30-19-15 6-16-14-15 13Z" fill={gold} {...outline}/><path d="m37 48 25 13 9-9m-24 29 13-13m0 20 14-14m-2 20 14-13" stroke={a} strokeWidth="2.5" fill="none"/></>;break
 case 'crown':art=<><path d="M15 30 38 55 60 16 82 55 105 30 93 91H27Z" fill={gold} {...outline}/><rect x="25" y="91" width="70" height="13" rx="4" fill={gold} stroke={a} strokeWidth="2"/>{[15,60,105].map((x,i)=><circle key={x} cx={x} cy={i===1?16:30} r="6" fill={b} stroke={a} strokeWidth="1.5"/>)}<polygon points={points(5,15,6)} transform="translate(0 12)" fill={a}/></>;break
 case 'dune':art=<><circle cx="84" cy="30" r="17" fill={gold}/><path d="M5 80Q35 27 69 77T115 69V110H5Z" fill={gold} stroke={a} strokeWidth="1.4"/><path d="M5 99Q38 64 65 95T115 84V110H5Z" fill={a}/><path d="M18 87q25-19 44-5" stroke="#fff1c7" strokeWidth="2" fill="none"/></>;break
 case 'compass':art=<><circle cx="60" cy="60" r="48" fill="none" stroke={gold} strokeWidth="5"/><polygon points={points(4,42,9)} fill={a}/><polygon points="60,20 72,72 60,60 48,48" fill={b}/><circle cx="60" cy="60" r="4" fill="#fff"/></>;break
 case 'torch':art=<><path d="M43 66h34L69 111H51Z" fill={gold} {...outline}/><path d="M60 5Q88 30 77 49 95 46 80 65H40Q22 43 44 24 44 43 55 43 47 26 60 5Z" fill={gold} stroke={a} strokeWidth="2"/><path d="M60 35q20 18 3 27H49q-7-12 11-27" fill="#fff3bc"/></>;break
 case 'laurel':case 'olive':art=<><path d="M56 109Q4 72 27 16M64 109Q116 72 93 16" fill="none" stroke={a} strokeWidth="3"/>{Array.from({length:6},(_,i)=><g key={i}><ellipse cx={25+i*i*.65} cy={25+i*13} rx="8" ry="15" transform={`rotate(${-38+i*9} ${25+i*i*.65} ${25+i*13})`} fill={a}/><ellipse cx={95-i*i*.65} cy={25+i*13} rx="8" ry="15" transform={`rotate(${38-i*9} ${95-i*i*.65} ${25+i*13})`} fill={b}/></g>)}<path d="M48 106h24" stroke={gold} strokeWidth="5"/></>;break
 case 'kite':art=<><path d="M60 6 101 46 60 90 19 46Z" fill={a} stroke={b} strokeWidth="3"/><path d="M60 6v84M19 46h82" stroke="#fff2d0" strokeWidth="2"/><path d="M60 90q25 5 3 12t7 16" fill="none" stroke={b} strokeWidth="3"/><path d="m62 100-12-5 2 12 10-7 11-3-1 11Z" fill={b}/></>;break
 case 'ribbon':case 'interlace':art=<><path d="M12 28C35 6 84 8 99 33S70 78 46 92 18 99 10 110" stroke={a} strokeWidth="16" fill="none" strokeLinecap="round"/><path d="M108 28C85 6 36 8 21 33S50 78 74 92 102 99 110 110" stroke={b} strokeWidth="16" fill="none" strokeLinecap="round"/><path d="M12 28C35 6 84 8 99 33" stroke="#fff4c8" strokeWidth="1.5" fill="none"/></>;break
 case 'footsteps':art=<>{[0,1,2].map(i=><g key={i} transform={`translate(${i*31} ${76-i*27}) rotate(24)`}><ellipse cx="12" cy="12" rx="10" ry="17" fill={a}/><ellipse cx="12" cy="31" rx="7" ry="8" fill={a}/></g>)}<path d="M15 109Q42 72 99 22" stroke={b} strokeWidth="2" strokeDasharray="3 6" fill="none"/></>;break
 case 'tower':art=<><path d="M33 113V23l27-15 27 15v90Z" fill={gold} {...outline}/><path d="M43 113V83q17-22 34 0v30" fill={a}/>{[34,50,66].map(y=><path key={y} d={`M51 ${y+10}v-5q9-12 18 0v5Z`} fill="none" stroke={a} strokeWidth="2"/>)}<path d="M30 23h60" stroke={a} strokeWidth="4"/></>;break
 }
 return <svg viewBox="0 0 120 120" focusable="false" aria-hidden="true"><defs><linearGradient id={`${uid}-metal`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={a}/><stop offset=".43" stopColor="#fff3c8"/><stop offset=".7" stopColor={b}/><stop offset="1" stopColor={a}/></linearGradient><radialGradient id={`${uid}-light`}><stop stopColor="#fff9df"/><stop offset=".55" stopColor={b}/><stop offset="1" stopColor={a}/></radialGradient></defs>{art}</svg>
}
export default function SignatureDecor({id,intensity,paused}:{id:string;intensity:number;paused:boolean}){
 const design=motifs[id];if(!design)return null
 const [left,right,a,b,motion]=design
 return <div aria-hidden="true" className={`de-signature de-signature-${motion}${paused?' de-signature-paused':''}`} style={{'--sig-a':a,'--sig-b':b} as CSSProperties}>
  <div className="de-signature-rail"><svg viewBox="0 0 1000 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2Q250 90 500 13T1000 2" stroke={a} strokeWidth="1.5" fill="none"/><path d="M0 8Q250 96 500 19T1000 8" stroke={b} strokeWidth="1" strokeDasharray="3 8" fill="none"/></svg></div>
  <div className="de-signature-piece de-signature-left"><Ornament kind={left} a={a} b={b}/></div>
  <div className="de-signature-piece de-signature-right"><Ornament kind={right} a={a} b={b}/></div>
  {intensity>1&&<><div className="de-signature-small de-signature-small-left"><Ornament kind={right} a={a} b={b}/></div><div className="de-signature-small de-signature-small-right"><Ornament kind={left} a={a} b={b}/></div></>}
  {id==='ramadan'&&intensity>1&&<div className="de-signature-hanging"><Ornament kind="lantern" a={a} b={b}/></div>}
  {id==='newyear'&&<div className="de-signature-fireworks">{Array.from({length:3},(_,i)=><svg key={i} viewBox="0 0 120 120" style={{'--burst-delay':`${-i*1.3}s`} as CSSProperties}>{Array.from({length:18},(_,j)=><path key={j} d="M60 40 60 15" transform={`rotate(${j*20} 60 60)`} stroke={j%3===0?b:a} strokeWidth="2" strokeLinecap="round"/>)}<circle cx="60" cy="60" r="3" fill={b}/></svg>)}</div>}
 </div>
}
