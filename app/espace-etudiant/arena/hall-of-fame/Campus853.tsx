'use client'
import {arenaRpc} from '@/lib/arena/client'
import {useEffect,useState} from 'react'
import {School,Trophy,Shield,Medal} from 'lucide-react'
import {supabase} from '@/lib/supabase'
import './campus853.css'
const levels=['all','A1','A2','B1','B2'] as const
type Level=typeof levels[number]
type Row={name:string;rank:number;played:number;wins:number;draws:number;losses:number;scored:number;conceded:number;points:number;difference:number}
type Data={schools:number;matches:number;month:string;rows:Row[]}
const words:Record<string,string[]>={
 fr:['CAMPUS ELITE LEAGUE','Classement des établissements','Tous niveaux','Ce mois','Toutes périodes','Écoles classées','Matchs admissibles','Établissement','Matchs','V','N','D','Diff.','Pts','Aucun match admissible.','Chargement…','Classement indisponible.','Réessayer','Première victoire','5 victoires','10 victoires','Trophées de la période sélectionnée','Victoire : 3 pts · Nul : 1 pt · Défaite : 0 pt. Départage : différence de score, puis victoires. Les six joueurs doivent être confirmés et avoir répondu à au moins 8 questions chacun ; les matchs sans aucun point sont exclus. Seules les écoles actives sont classées.','100 premiers établissements maximum.'],
 de:['CAMPUS ELITE LEAGUE','Rangliste der Schulen','Alle Niveaus','Dieser Monat','Alle Zeiten','Platzierte Schulen','Wertbare Spiele','Schule','Spiele','S','U','N','Diff.','Pkt','Noch keine wertbaren Spiele.','Laden…','Rangliste nicht verfügbar.','Erneut versuchen','Erster Sieg','5 Siege','10 Siege','Trophäen des gewählten Zeitraums','Sieg: 3 Pkt · Unentschieden: 1 Pkt · Niederlage: 0 Pkt. Tiebreak: Punktedifferenz, dann Siege. Alle sechs bestätigten Spieler müssen mindestens 8 Fragen beantworten; Spiele ohne Punkte zählen nicht. Nur aktive Schulen.','Maximal 100 Schulen.'],
 en:['CAMPUS ELITE LEAGUE','School leaderboard','All levels','This month','All time','Ranked schools','Eligible matches','School','Games','W','D','L','Diff.','Pts','No eligible matches yet.','Loading…','Leaderboard unavailable.','Retry','First win','5 wins','10 wins','Trophies for the selected period','Win: 3 pts · Draw: 1 pt · Loss: 0 pts. Tiebreak: score difference, then wins. All six confirmed players must answer at least 8 questions each; zero-score matches are excluded. Only active schools are ranked.','Up to 100 schools.'],
 ar:['CAMPUS ELITE LEAGUE','ترتيب المؤسسات','كل المستويات','هذا الشهر','كل الفترات','المؤسسات المصنفة','المباريات المؤهلة','المؤسسة','المباريات','ف','ت','خ','الفارق','نقاط','لا توجد مباريات مؤهلة بعد.','جاري التحميل…','الترتيب غير متاح.','إعادة المحاولة','أول فوز','5 انتصارات','10 انتصارات','كؤوس الفترة المحددة','الفوز: 3 نقاط · التعادل: نقطة · الخسارة: صفر. عند التعادل يعتمد فارق النقاط ثم الانتصارات. يجب أن يجيب اللاعبون الستة المؤكدون عن 8 أسئلة على الأقل لكل لاعب. تستبعد المباريات بلا نقاط. تصنف المؤسسات النشطة فقط.','أول 100 مؤسسة كحد أقصى.']}
export default function Campus853({lang}:{lang:string}){
 const w=words[lang]||words.en
 const [level,setLevel]=useState<Level>('all');const [period,setPeriod]=useState<'month'|'all'>('month');const [data,setData]=useState<Data|null>(null);const [error,setError]=useState(false);const [retry,setRetry]=useState(0)
 useEffect(()=>{let live=true;setData(null);setError(false);void(async()=>{try{const r=await arenaRpc('de_campus_league_v853',{p_level:level,p_period:period});if(!live)return;if(r.error||!r.data){setError(true);return}setData(r.data as Data)}catch{if(live)setError(true)}})();return()=>{live=false}},[level,period,retry])
 const fmt=(n:number)=>new Intl.NumberFormat(lang).format(n)
 return <section className="campus853" dir={lang==='ar'?'rtl':'ltr'}><div className="c853-head"><School size={40}/><div><small>{w[0]}</small><h2>{w[1]}</h2></div></div>
 <div className="c853-filters"><div>{levels.map(l=><button type="button" key={l} aria-pressed={l===level} onClick={()=>setLevel(l)}>{l==='all'?w[2]:l}</button>)}</div><div>{(['month','all'] as const).map((p,i)=><button type="button" key={p} aria-pressed={period===p} onClick={()=>setPeriod(p)}>{w[3+i]}</button>)}</div></div>
 <p className="c853-rules">{w[22]}</p>
 {error?<p role="alert">{w[16]} <button type="button" onClick={()=>setRetry(n=>n+1)}>{w[17]}</button></p>:!data?<p aria-live="polite">{w[15]}</p>:<>
 <div className="c853-metrics"><div><strong>{fmt(data.schools)}</strong><small>{w[5]}</small></div><div><strong>{fmt(data.matches)}</strong><small>{w[6]}</small></div></div>
 {data.rows.length===0?<p>{w[14]}</p>:<>
 <div className="c853-podium">{data.rows.filter(r=>r.rank<=3).slice(0,3).map((r,i)=><article key={i} data-rank={r.rank}><Trophy size={32}/><strong>#{r.rank} · {r.name}</strong><b>{fmt(r.points)} {w[13]}</b></article>)}</div>
 <div className="c853-table"><table><thead><tr><th>#</th>{[7,8,9,10,11,12,13].map(i=><th key={i}>{w[i]}</th>)}<th><Medal size={18} aria-label={w[21]}/></th></tr></thead><tbody>{data.rows.map((r,i)=><tr key={i}><td>{r.rank}</td><td><strong>{r.name}</strong></td><td>{r.played}</td><td>{r.wins}</td><td>{r.draws}</td><td>{r.losses}</td><td>{r.difference>0?'+':''}{fmt(r.difference)}</td><td><b>{fmt(r.points)}</b></td><td><div className="c853-medals">{[1,5,10].map((v,j)=>r.wins>=v?<span key={v} title={w[18+j]} aria-label={w[18+j]}>{j===0?<Medal size={19}/>:j===1?<Shield size={19}/>:<Trophy size={19}/>}</span>:null)}</div></td></tr>)}</tbody></table></div><small>{w[21]} · {w[23]}</small></>}
 </>}
 </section>
}
