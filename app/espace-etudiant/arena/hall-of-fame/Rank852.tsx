'use client'
import {arenaRpc} from '@/lib/arena/client'
import {useEffect,useState} from 'react'
import {Shield,Lock,Check,Crown,ChevronUp} from 'lucide-react'
import {supabase} from '@/lib/supabase'
import './rank852.css'
const ranks=['Bronze','Silver','Gold','Platinum','Diamond','Legend']
const floors=[0,150,400,800,1500,3000]
const colors=['#dc9f76','#c5d7e8','#f3cf78','#8ee0ce','#8fbaff','#d9a9ff']
const translations:Record<string,string[]>={
 fr:['Profil compétitif','Points de rang','Prochain rang','Rang maximum','Parties admissibles','Victoires','Résultats comptabilisés','Les trois meilleures performances par jour et par niveau sont comptées. Les points de rang ne sont ni des XP ni des coins. Solo est exclu.','Chargement du rang…','Rang indisponible.','Réessayer','Titre','Débutant compétitif','Challenger','Compétiteur','Élite','Maître','Légende','Aucune partie admissible : rang de départ.'],
 de:['Wettkampfprofil','Rangpunkte','Nächster Rang','Höchster Rang','Wertbare Spiele','Siege','Gewertete Ergebnisse','Die drei besten Leistungen pro Tag und Niveau zählen. Rangpunkte sind weder XP noch Coins. Solo zählt nicht.','Rang wird geladen…','Rang nicht verfügbar.','Erneut versuchen','Titel','Wettkampfneuling','Herausforderer','Wettkämpfer','Elite','Meister','Legende','Keine wertbaren Spiele: Einstiegsrang.'],
 en:['Competitive profile','Rank points','Next rank','Maximum rank','Eligible games','Wins','Counted results','The three best performances per day and level count. Rank points are neither XP nor coins. Solo is excluded.','Loading rank…','Rank unavailable.','Retry','Title','Arena Rookie','Challenger','Competitor','Elite','Master','Legend','No eligible games: starting rank.'],
 ar:['الملف التنافسي','نقاط الرتبة','الرتبة التالية','أعلى رتبة','المباريات المؤهلة','الانتصارات','النتائج المحتسبة','تحتسب أفضل ثلاث نتائج يومياً لكل مستوى. نقاط الرتبة ليست نقاط خبرة ولا عملات. لا تحتسب التحديات الفردية.','جاري تحميل الرتبة…','الرتبة غير متاحة.','إعادة المحاولة','اللقب','مبتدئ تنافسي','متحدٍّ','منافس','نخبة','محترف','أسطورة','لا توجد مباريات مؤهلة: رتبة البداية.']
}
type RankData={level:string;points:number;games:number;wins:number;counted:number;tier:number;floor:number;next:number|null;daily_limit:number}
export default function Rank852({level,lang}:{level:string;lang:string}){
 const w=translations[lang]||translations.en
 const [data,setData]=useState<RankData|null>(null),[error,setError]=useState(false),[retry,setRetry]=useState(0)
 useEffect(()=>{let live=true;setData(null);setError(false);void (async()=>{try{const r=await arenaRpc('de_rank_v852',{p_level:level});if(!live)return;const d=r.data as RankData|null;if(r.error||!d||!Number.isInteger(d.tier)||d.tier<1||d.tier>6||d.level!==level){setError(true);return}setData(d)}catch{if(live)setError(true)}})();return()=>{live=false}},[level,retry])
 const d=data?.level===level?data:null
 if(error)return <section role="alert"><h2>{w[0]} · {level}</h2><p>{w[9]}</p><button type="button" onClick={()=>setRetry(x=>x+1)}>{w[10]}</button></section>
 if(!d)return <section aria-live="polite"><h2>{w[0]} · {level}</h2><p>{w[8]}</p></section>
 const i=d.tier-1,progress=d.next===null?100:Math.max(0,Math.min(100,100*(d.points-d.floor)/(d.next-d.floor)))
 const fmt=(v:number)=>new Intl.NumberFormat(translations[lang]?lang:'en').format(v)
 return <section className="rank852" aria-label={w[0]}><h2><Shield/>{w[0]} · {level}</h2><div className="r852-hero" style={{borderColor:colors[i]}}><div className="r852-emblem" style={{color:colors[i]}}>{i===5?<Crown size={52}/>:<Shield size={52}/>}<strong>{ranks[i]}</strong></div><div className="r852-info"><small>{w[11]} · {w[12+i]}</small><b>{fmt(d.points)} <span>RP</span></b><small>{w[1]}</small><div className="r852-progress" role="progressbar" aria-label={w[2]} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}><div style={{width:progress+'%',background:colors[i]}}/></div><small>{d.next===null?w[3]:`${w[2]}: ${ranks[i+1]} · ${fmt(d.next-d.points)} RP`}</small></div></div>
 {!d.games&&<p className="r852-note">{w[18]}</p>}
 <div className="r852-metrics">{[[w[4],d.games],[w[5],d.wins],[w[6],d.counted]].map(([label,value],n)=><div key={n}><b>{fmt(Number(value))}</b><small>{label}</small></div>)}</div>
 <div className="r852-ladder">{ranks.map((rank,n)=><div key={rank} className={n===i?'current':n<i?'earned':'locked'} style={{borderColor:n===i?colors[n]:undefined}}><Shield size={24} style={{color:colors[n]}}/><strong>{rank}</strong><small>{fmt(floors[n])} RP</small>{n<i?<Check size={15}/>:n===i?<ChevronUp size={15}/>:<Lock size={15}/>}</div>)}</div><p className="r852-note">{w[7]}</p></section>
}
