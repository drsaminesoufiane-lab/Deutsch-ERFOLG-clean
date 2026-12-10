'use client'
import {arenaRpc} from '@/lib/arena/client'
import {useEffect,useState} from 'react'
import {Trophy,Crown,Medal,CalendarDays} from 'lucide-react'
import {supabase} from '@/lib/supabase'
import './seasons854.css'
const sources=['duel','battle','championship','campus','schools'] as const
const levels=['A1','A2','B1','B2'] as const
type Source=typeof sources[number]
type Level=typeof levels[number]
type Row={name:string;rank:number;wins:number;played:number;points:number}
type Data={month:string;months:string[];podium:Row[];total:number}
const words:Record<string,string[]>={
 fr:['Archives des saisons','Saisons clôturées','Mois','Compétition','Niveau','Établissements','Chargement…','Archives indisponibles','Réessayer','Aucun résultat admissible pour cette saison.','Victoires','Points','Classés','Champions du mois','Podium','Archives recalculées : les préférences de confidentialité actuelles sont respectées. Aucun gain supplémentaire.'],
 de:['Saisonarchiv','Abgeschlossene Saisons','Monat','Wettbewerb','Niveau','Schulen','Wird geladen…','Archiv nicht verfügbar','Erneut versuchen','Keine gültigen Ergebnisse für diese Saison.','Siege','Punkte','Platziert','Monatsmeister','Podium','Neu berechnetes Archiv: aktuelle Datenschutzeinstellungen werden berücksichtigt. Keine zusätzlichen Belohnungen.'],
 en:['Season archives','Completed seasons','Month','Competition','Level','Schools','Loading…','Archives unavailable','Retry','No eligible results this season.','Wins','Points','Ranked','Champions of the month','Podium','Recalculated archives respect current privacy preferences. No additional rewards.'],
 ar:['أرشيف المواسم','المواسم المنتهية','الشهر','المسابقة','المستوى','المؤسسات','جاري التحميل…','الأرشيف غير متاح','إعادة المحاولة','لا توجد نتائج مؤهلة لهذا الموسم.','الانتصارات','النقاط','المصنفون','أبطال الشهر','منصة التتويج','تُعاد حسابات الأرشيف وفق إعدادات الخصوصية الحالية. لا توجد مكافآت إضافية.']
}
export default function Seasons854({lang}:{lang:string}){
 const w=words[lang]||words.en
 const [month,setMonth]=useState(''),[source,setSource]=useState<Source>('duel'),[level,setLevel]=useState<Level>('B1'),[data,setData]=useState<Data|null>(null),[months,setMonths]=useState<string[]>([]),[error,setError]=useState(false),[retry,setRetry]=useState(0)
 useEffect(()=>{let active=true;setData(null);setError(false);async function load(){try{const {data:d,error:e}=await arenaRpc('de_seasons_v854',{p_month:month||null,p_source:source,p_level:level});if(!active)return;if(e||!d){setError(true);return}const result=d as Data;setMonths(result.months);setData(result)}catch{if(active)setError(true)}}void load();return()=>{active=false}},[month,source,level,retry])
 const format=(m:string)=>new Intl.DateTimeFormat(lang==='ar'?'ar-MA':lang,{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(m+'-01T12:00:00Z'))
 const names=['Deutsch Duel','DE Battle','DE Championship','Campus Battle',w[5]]
 return <section className="de854-seasons" dir={lang==='ar'?'rtl':'ltr'} aria-label={w[0]}>
 <header><CalendarDays size={24}/><div><small>ARENA SEASONS</small><h2>{w[0]}</h2><p>{w[1]}</p></div></header>
 <div className="de854-filters"><label>{w[2]}<select value={month||data?.month||months[0]||''} onChange={e=>setMonth(e.target.value)} disabled={!months.length}>{months.length?months.map(m=><option key={m} value={m}>{format(m)}</option>):<option value="">—</option>}</select></label><label>{w[3]}<select value={source} onChange={e=>setSource(e.target.value as Source)}>{sources.map((s,i)=><option key={s} value={s}>{names[i]}</option>)}</select></label><label>{w[4]}<select value={level} onChange={e=>setLevel(e.target.value as Level)}>{levels.map(l=><option key={l}>{l}</option>)}</select></label></div>
 {error?<div role="alert">{w[7]} <button type="button" onClick={()=>setRetry(n=>n+1)}>{w[8]}</button></div>:!data?<p role="status">{w[6]}</p>:data.podium.length===0?<p>{w[9]}</p>:<div key={`${data.month}:${source}:${level}`} className="de854-ceremony"><div className="de854-award"><Trophy size={42}/><h3>{w[13]} · {format(data.month)}</h3><p>{data.total} {w[12]} · {level}</p></div><div className="de854-podium" aria-label={w[14]}>{[2,1,3].map(rank=>{const rows=data.podium.filter(r=>r.rank===rank);return rows.length?<div className={'de854-place de854-place-'+rank} key={rank}>{rank===1?<Crown size={32}/>:<Medal size={28}/>}<strong>#{rank}</strong>{rows.map((r,i)=><div className="de854-winner" key={`${r.name}-${i}`}><b>{r.name}</b><span>{source==='schools'?r.points:r.wins} {source==='schools'?w[11]:w[10]}</span></div>)}</div>:null})}</div></div>}
 <p className="de854-note">{w[15]}</p></section>
}
