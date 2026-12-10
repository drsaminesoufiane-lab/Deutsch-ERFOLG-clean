'use client'
import {arenaRpc} from '@/lib/arena/client'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {ArrowLeft,Trophy,Flame,Medal,Target,History} from 'lucide-react'
import {supabase} from '@/lib/supabase'
import {useLanguage} from '@/contexts/LanguageContext'
import './hall851.css'
import Rank852 from './Rank852'
import Campus853 from './Campus853'
import Seasons854 from './Seasons854'
const sources=['duel','battle','championship','campus'] as const
const levels=['A1','A2','B1','B2'] as const
const names:Record<string,string>={duel:'Deutsch Duel',battle:'DE Battle',championship:'DE Championship',campus:'Campus Battle',solo:'DE Solo Challenge',speed:'Speed Run',survival:'Survival',perfect:'Perfect Run',daily:'Daily Challenge','5':'Blitz','10':'Classic','20':'Master',classic:'Classic',royale:'Royale'}
const words:Record<string,string[]>={
 fr:['Retour aux compétitions','PALMARÈS','Votre histoire dans Deutsch Arena','Parties terminées','Victoires admissibles','Série actuelle','Trophées personnels','Classement mensuel','Victoires','Parties','Aucun résultat pour le moment.','Records Solo','Score','Bonnes réponses','Historique récent','Résultat','Date','Chargement…','Impossible de charger le palmarès.','Réessayer','Victoire','Défaite','Égalité','Podium','Finaliste','Demi-finaliste','Terminé','Parfait','Premier duel gagné','Premier Battle gagné','Champion officiel','Victoire Campus','Perfect Run réussi','Daily 10/10','Les classements utilisent uniquement les pseudonymes League volontaires et les résultats admissibles. Aucun gain supplémentaire.','Non classé','Débloqué'],
 de:['Zurück zu den Wettbewerben','RUHMESHALLE','Deine Geschichte in Deutsch Arena','Beendete Spiele','Wertbare Siege','Aktuelle Siegesserie','Persönliche Trophäen','Monatsrangliste','Siege','Spiele','Noch keine Ergebnisse.','Solo-Rekorde','Punkte','Richtige Antworten','Letzte Spiele','Ergebnis','Datum','Laden…','Ruhmeshalle konnte nicht geladen werden.','Erneut versuchen','Sieg','Niederlage','Unentschieden','Podium','Finalist','Halbfinalist','Beendet','Perfekt','Erster Duellsieg','Erster Battle-Sieg','Offizieller Champion','Campus-Sieg','Perfect Run geschafft','Daily 10/10','Nur freiwillige League-Pseudonyme und wertbare Ergebnisse erscheinen in der Rangliste. Keine zusätzlichen Belohnungen.','Nicht gewertet','Freigeschaltet'],
 en:['Back to competitions','HALL OF FAME','Your Deutsch Arena story','Completed games','Eligible wins','Current streak','Personal trophies','Monthly leaderboard','Wins','Games','No results yet.','Solo records','Score','Correct answers','Recent history','Result','Date','Loading…','Unable to load Hall of Fame.','Retry','Win','Loss','Draw','Podium','Finalist','Semifinalist','Completed','Perfect','First duel win','First Battle win','Official champion','Campus win','Perfect Run completed','Daily 10/10','Only opted-in League pseudonyms and eligible results appear in rankings. No additional rewards.','Unranked','Unlocked'],
 ar:['العودة إلى المنافسات','قاعة الأبطال','مسيرتك في دويتش أرينا','الألعاب المكتملة','الانتصارات المؤهلة','سلسلة الانتصارات الحالية','الكؤوس الشخصية','الترتيب الشهري','الانتصارات','الألعاب','لا توجد نتائج بعد.','الأرقام الفردية','النقاط','الإجابات الصحيحة','آخر المشاركات','النتيجة','التاريخ','جاري التحميل…','تعذر تحميل سجل الأبطال.','إعادة المحاولة','فوز','خسارة','تعادل','منصة التتويج','متأهل للنهائي','متأهل لنصف النهائي','مكتمل','مثالي','أول فوز في مبارزة','أول فوز في باتل','بطل رسمي','فوز المؤسسة','اجتياز التحدي المثالي','التحدي اليومي 10/10','يظهر في الترتيب فقط المشاركون طوعاً بأسمائهم المستعارة في الدوري والنتائج المؤهلة. لا مكافآت إضافية.','غير مصنف','تم الفتح']}
const tableLabels:Record<string,string[]>={fr:['Mode','Niveau'],de:['Modus','Niveau'],en:['Mode','Level'],ar:['النمط','المستوى']}
const outcomeIndex:Record<string,number>={win:20,loss:21,draw:22,podium:23,finalist:24,semifinal:25,completed:26,perfect:27}
type Stats={games:number;wins:number;duel_wins:number;battle_wins:number;championships:number;campus_wins:number;perfect_runs:number;perfect_daily:number}
type Data={stats:Stats;streak:number;month:string;leaders:{name:string;wins:number;games:number;rank:number}[];records:{mode:string;level:string;score:number;correct:number;games:number}[];history:{source:string;mode:string;level:string;finished_at:string;score:number;correct:number;outcome:string;eligible:boolean}[]}
export default function Hall851(){
 const {language}=useLanguage();const lang=String(language);const w=words[lang]||words.en;
 const [source,setSource]=useState<typeof sources[number]>('duel');const [level,setLevel]=useState<typeof levels[number]>('B1');const [retry,setRetry]=useState(0);const [data,setData]=useState<Data|null>(null);const [error,setError]=useState(false);
 useEffect(()=>{let alive=true;setData(null);setError(false);void (async()=>{try{const r=await arenaRpc('de_hall_v851',{p_source:source,p_level:level});if(!alive)return;if(r.error||!r.data){setError(true);return}setData(r.data as Data)}catch{if(alive)setError(true)}})();return()=>{alive=false}},[source,level,retry]);
 const fmt=(d:string)=>new Intl.DateTimeFormat(lang==='ar'?'ar-MA':lang,{dateStyle:'medium',timeZone:'Africa/Casablanca'}).format(new Date(d));
 const trophies=data?[data.stats.duel_wins,data.stats.battle_wins,data.stats.championships,data.stats.campus_wins,data.stats.perfect_runs,data.stats.perfect_daily]:[];
 return <main className="hall851" dir={lang==='ar'?'rtl':'ltr'}><Link className="h851-back" href="/espace-etudiant/arena"><ArrowLeft size={17}/>{w[0]}</Link><header><Trophy size={52}/><div><small>DEUTSCH ARENA · V85.1</small><h1>{w[1]}</h1><p>{w[2]}</p></div></header>
 <div className="h851-filters">{sources.map(s=><button type="button" key={s} aria-pressed={source===s} onClick={()=>setSource(s)}>{names[s]}</button>)}<div>{levels.map(l=><button type="button" key={l} aria-pressed={level===l} onClick={()=>setLevel(l)}>{l}</button>)}</div></div>
 <Rank852 key={level} level={level} lang={lang}/>
 <Campus853 lang={lang}/>
 <Seasons854 lang={lang}/>
 {error?<section role="alert">{w[18]} <button type="button" onClick={()=>setRetry(x=>x+1)}>{w[19]}</button></section>:!data?<section aria-live="polite">{w[17]}</section>:<>
 <div className="h851-stats">{[[w[3],data.stats.games],[w[4],data.stats.wins],[w[5],data.streak]].map(([label,v],i)=><section key={i}>{i===2?<Flame/>:<Target/>}<strong>{v}</strong><span>{label}</span>{i===2&&<small>{names[source]} · {level}</small>}</section>)}</div>
 <section><h2><Medal/>{w[6]}</h2><div className="h851-trophies">{trophies.map((v,i)=><article key={i} className={v>0?'earned':'locked'}><Trophy size={32}/><strong>{w[28+i]}</strong><small>{v>0?w[36]+' · '+v:'—'}</small></article>)}</div></section>
 <section><h2><Trophy/>{w[7]} · {names[source]} · {level}</h2><small>{new Intl.DateTimeFormat(lang,{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(data.month+'T12:00:00Z'))}</small><p className="h851-note">{w[34]}</p>{!data.leaders.length?<p>{w[10]}</p>:<div className="h851-ranks">{data.leaders.map((r,i)=><div key={i} className={'h851-rank rank-'+r.rank}><b>#{r.rank}</b><strong>{r.name}</strong><span>{r.wins} {w[8]}</span><small>{r.games} {w[9]}</small></div>)}</div>}</section>
 <section><h2><Target/>{w[11]}</h2>{!data.records.length?<p>{w[10]}</p>:<div className="h851-table"><table><thead><tr><th>{(tableLabels[lang]||tableLabels.en)[0]}</th><th>{(tableLabels[lang]||tableLabels.en)[1]}</th><th>{w[12]}</th><th>{w[13]}</th><th>{w[9]}</th></tr></thead><tbody>{data.records.map(r=><tr key={r.mode+r.level}><td>{names[r.mode]}</td><td>{r.level}</td><td>{r.score}</td><td>{r.correct}</td><td>{r.games}</td></tr>)}</tbody></table></div>}</section>
 <section><h2><History/>{w[14]}</h2>{!data.history.length?<p>{w[10]}</p>:<div className="h851-table"><table><thead><tr><th>{w[16]}</th><th>{(tableLabels[lang]||tableLabels.en)[0]}</th><th>{(tableLabels[lang]||tableLabels.en)[1]}</th><th>{w[12]}</th><th>{w[15]}</th></tr></thead><tbody>{data.history.map((r,i)=><tr key={i}><td>{fmt(r.finished_at)}</td><td>{names[r.source]}{r.mode!==r.source?' · '+(names[r.mode]||r.mode):''}</td><td>{r.level}</td><td>{r.score}</td><td><span className={r.outcome==='win'&&r.eligible?'h851-win':''}>{w[outcomeIndex[r.outcome]??26]}</span>{!r.eligible&&<small> · {w[35]}</small>}</td></tr>)}</tbody></table></div>}</section>
 </>}
 </main>
}
