'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
// DE_XP_GLOBAL_V15
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { Zap, ChevronRight } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import { supabase } from '@/lib/supabase'

type PersonalXP = {xp: number; completed: number; streak?: number }
const labels = {
  fr: { title: 'Mes points', league: 'Voir le classement', total: 'XP cumulés' },
  de: { title: 'Meine Punkte', league: 'Rangliste ansehen', total: 'XP insgesamt' },
  en: { title: 'My points', league: 'View leaderboard', total: 'Total XP' },
  ar: { title: 'نقاطي', league: 'عرض الترتيب', total: 'مجموع نقاط XP' },
}

export default function StudentXP() {
  const { language } = useLanguage()
  const pathname = usePathname()
  const t = labels[language as keyof typeof labels] || labels.de
  const [value, setValue] = useState<PersonalXP | null>(null)
  const [displayXP,setDisplayXP] = useState<number | null>(null)
  const [gain,setGain] = useState<{amount:number,total:number}|null>(null)
  const gainLabel=({fr:'XP gagnés',de:'XP verdient',en:'XP earned',ar:'نقاط مكتسبة'} as const)[language as 'fr'|'de'|'en'|'ar'] || 'XP'
  useEffect(() => {
    let live=true, running=false, queued=false, version=0
    let account:string|null=null, previous:number|null=null, shown=0, frame=0, hide=0
    function reset(id:string|null){
      version++;account=id;previous=null;shown=0;cancelAnimationFrame(frame);window.clearTimeout(hide)
      if(live){setValue(null);setDisplayXP(null);setGain(null)}
    }
    function animate(from:number,to:number){
      cancelAnimationFrame(frame)
      if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||to<=from){shown=to;setDisplayXP(to);return}
      const start=performance.now()
      const tick=(now:number)=>{if(!live)return;const p=Math.min(1,(now-start)/800);shown=Math.round(from+(to-from)*(1-Math.pow(1-p,3)));setDisplayXP(shown);if(p<1)frame=requestAnimationFrame(tick)}
      frame=requestAnimationFrame(tick)
    }
    async function load(){
      if(!live)return
      if(running){queued=true;return}
      running=true
      try{
        const beforeSession=version
        const {data:{session}}=await supabase.auth.getSession()
        if(!live||version!==beforeSession)return
        const id=session?.user.id||null
        if(id!==account)reset(id)
        if(!id)return
        const rev=version
        const {data,error}=await supabase.rpc('league_get_my_xp')
        if(!live||rev!==version||account!==id||error)return
        const result=data as PersonalXP|null
        if(!result||!Number.isFinite(Number(result.xp)))return
        const total=Number(result.xp), old=previous
        previous=total;setValue({...result,xp:total})
        if(old===null){shown=total;setDisplayXP(total)}
        else if(total!==old){animate(shown,total);if(total>old){setGain({amount:total-old,total});window.clearTimeout(hide);hide=window.setTimeout(()=>{if(live)setGain(null)},3400)}else{window.clearTimeout(hide);setGain(null)}}
      }catch{}finally{running=false;if(queued&&live){queued=false;void load()}}
    }
    const refresh=()=>{if(document.visibilityState==='visible')void load()}
    const immediate=()=>{void load()}
    void load()
    const timer=window.setInterval(refresh,12000)
    window.addEventListener('de-xp-refresh-v15',immediate)
    window.addEventListener('focus',refresh)
    document.addEventListener('visibilitychange',refresh)
    const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{
      if(!live)return
      if(event==='SIGNED_OUT'||event==='SIGNED_IN'||event==='INITIAL_SESSION'||event==='USER_UPDATED'){
        const id=session?.user.id||null;if(account!==id)reset(id)
        if(id)window.setTimeout(()=>{if(live)void load()},0)
      }
    })
    return()=>{live=false;version++;subscription.unsubscribe();window.clearInterval(timer);window.clearTimeout(hide);cancelAnimationFrame(frame);window.removeEventListener('de-xp-refresh-v15',immediate);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh)}
  },[])
  useEffect(()=>{window.dispatchEvent(new Event('de-xp-refresh-v15'))},[pathname])
  if (!value) return null
  return (
    <Link href="/espace-etudiant/resultats/league" className="de-personal-xp" aria-label={t.league} title={t.league}>
      <span className="de-league-xp-icon"><Zap size={20} strokeWidth={1.8}/></span>
      <span className="de-league-xp-info"><small>{t.title}</small><strong>{(displayXP??value.xp).toLocaleString(language)} <span>XP</span></strong>{Number(value.streak||0)>=2&&<small style={{color:'inherit',fontWeight:800,letterSpacing:'.04em'}} aria-label={`XP ×${Math.min(3,Number(value.streak))}`}>⚡ ×{Math.min(3,Number(value.streak))} · {value.streak} × 100/100</small>}</span>
      <ChevronRight size={16} className="de-league-xp-arrow" aria-hidden="true"/>
      {gain&&typeof document!=='undefined'&&createPortal(<div className="de-xp-gain-v15" role="status" aria-live="polite"><span className="de-xp-gain-icon"><Zap size={24} aria-hidden="true"/></span><span><small>{gainLabel}</small><strong>+{gain.amount.toLocaleString(language)} XP</strong><small>{gain.total.toLocaleString(language)} XP · {t.total}</small></span></div>,document.body)}
      <style jsx global>{`
        .de-xp-gain-v15{position:fixed;inset-block-start:max(76px,env(safe-area-inset-top));inset-inline-end:max(22px,env(safe-area-inset-right));z-index:180;display:flex;align-items:center;gap:13px;max-width:calc(100vw - 36px);padding:15px 20px;border:1px solid var(--de-gold,#b49760);border-radius:13px;background:var(--de-navy,#192b43);color:#fff;box-shadow:0 10px 36px var(--de-school-c-172b4d29,#172b4d29);pointer-events:none;animation:de-xp-rise-v15 .35s ease-out;font-family:var(--de-sans,inherit)}
        .de-xp-gain-v15 span:not(.de-xp-gain-icon){display:flex;flex-direction:column;gap:3px}.de-xp-gain-v15 strong{color:#f4d898;font-size:26px;line-height:1.2;font-variant-numeric:tabular-nums}.de-xp-gain-v15 small{font-size:11px;line-height:1.45;color:#fff}.de-xp-gain-icon{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:#ffffff18;color:#f4d898;flex-shrink:0}
        @keyframes de-xp-rise-v15{from{opacity:0;transform:translateY(12px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}}
        @media(prefers-reduced-motion:reduce){.de-xp-gain-v15{animation:none}}

        .de-personal-xp { display:flex; align-items:center; gap:10px; flex-shrink:0; padding:10px 11px; margin:0 0 18px; border:1px solid var(--de-school-c-e3cb9659,rgba(227,203,150,.35)); border-radius:8px; text-decoration:none; background:var(--de-school-c-e3cb9612,rgba(227,203,150,.07)); color:var(--de-school-c-e3cb96,#e3cb96); }
        .de-personal-xp:hover { background:var(--de-school-c-e3cb9621,rgba(227,203,150,.13)); }
        .de-league-xp-icon { display:grid; place-items:center; width:34px; height:34px; border-radius:8px; background:var(--de-school-c-e3cb9621,rgba(227,203,150,.13)); flex-shrink:0; }
        .de-league-xp-info { display:flex; flex-direction:column; gap:3px; min-width:0; flex:1; }
        .de-league-xp-info small { color:var(--de-school-c-c3ceda,#c3ceda); font-size:10px; line-height:1.3; }
        .de-league-xp-info strong { color:var(--de-school-c-e3cb96,#e3cb96); font-size:17px; font-weight:700; line-height:1.3; font-variant-numeric:tabular-nums; }
        .de-league-xp-info strong span { font-size:11px; }
        .de-personal-xp .de-league-xp-arrow { flex-shrink:0; }
        [dir="rtl"] .de-personal-xp .de-league-xp-arrow { transform:rotate(180deg); }
      `}</style>
    </Link>
  )
}
