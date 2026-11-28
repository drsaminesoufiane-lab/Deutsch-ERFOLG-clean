'use client'
import {useState,useRef,type FormEvent} from 'react'
import {PauseCircle,PlayCircle,ShieldAlert,SlidersHorizontal} from 'lucide-react'
import type {Row} from '../../campus/ui'

type Action = 'suspend'|'reactivate'|'terminate'|'adjust_contract'
const labels:Record<Action,string>={suspend:'Suspendre l’abonnement',reactivate:'Réactiver l’abonnement',terminate:'Résilier le contrat',adjust_contract:'Corriger la durée ou le quota'}
export default function ContractControls({contract,status,schoolActive,busy,onSave}:{contract:Row,status:Row,schoolActive:boolean,busy:boolean,onSave:(a:string,p:Row)=>Promise<boolean>}){
 const [action,setAction]=useState<Action|null>(null),[reason,setReason]=useState(''),[days,setDays]=useState(''),[quota,setQuota]=useState('')
 const pending=useRef<{key:string,id:string}|null>(null),lock=useRef(false)
 const terminated=!!contract.terminated_at
 const within=Number(status.days_left)>=0||(!contract.trial&&Number(status.days_left)>=-30)
 const options:{id:Action;desc:string;icon:typeof PauseCircle;disabled:boolean}[]=[
  {id:'suspend',desc:'Bloque immédiatement les droits Campus. Le décompte des jours continue.',icon:PauseCircle,disabled:!contract.enabled||!within},
  {id:'reactivate',desc:'Rétablit les droits si la période initiale ou le délai de grâce est encore valable.',icon:PlayCircle,disabled:!!contract.enabled||!within||!schoolActive},
  {id:'terminate',desc:'Clôture définitivement ce contrat, sans remboursement ni suppression de l’historique.',icon:ShieldAlert,disabled:false},
  {id:'adjust_contract',desc:'Corrige les jours ou les licences sans nouvel encaissement.',icon:SlidersHorizontal,disabled:false},
 ]
 function choose(a:Action){setAction(a);setReason('');setDays('');setQuota('');pending.current=null}
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(!action||busy||lock.current||reason.trim().length<3||options.find(x=>x.id===action)?.disabled)return
  if(action==='adjust_contract'&&!days&&!quota)return
  const payload={reason:reason.trim(),expected_contract:contract,...(action==='adjust_contract'?{days,quota}:{})}
  const key=JSON.stringify([action,payload]);if(pending.current?.key!==key)pending.current={key,id:crypto.randomUUID()}
  if(!window.confirm(labels[action]+' ? Aucun paiement ne sera modifié.'))return
  lock.current=true;try{if(await onSave(action,{...payload,request_id:pending.current.id})){setAction(null);setReason('');setDays('');setQuota('');pending.current=null}}finally{lock.current=false}
 }
 if(terminated)return <section className="v44-card"><div className="v44-kicker">CONTRAT CLÔTURÉ</div><h2>Abonnement résilié</h2><p>Le contrat ne peut plus être réactivé. Les paiements et l’historique sont conservés. Vous pouvez souscrire un nouveau pack ci-dessus.</p></section>
 return <section className="v44-card"><div className="v44-kicker">GESTION AVANCÉE · V4.4.3</div><h2>Administration du contrat</h2><p>Les droits PRO personnels, les dossiers et les encaissements ne sont pas modifiés.</p><div className="v443-actions">{options.map(o=><button type="button" className={'v443-choice'+(action===o.id?' v443-selected':'')} key={o.id} disabled={busy||o.disabled} aria-pressed={action===o.id} onClick={()=>choose(o.id)}><o.icon size={22}/><span><strong>{labels[o.id]}</strong><small>{o.desc}</small></span></button>)}</div>{action&&<form className="v443-form" onSubmit={submit}><h3>{labels[action]}</h3>{action==='adjust_contract'&&<div className="v44-fields"><label>Nombre de jours à partir d’aujourd’hui (aujourd’hui inclus)<input type="number" min={1} max={contract.trial?30:3650} step={1} value={days} onChange={e=>setDays(e.target.value)} placeholder="Inchangé"/></label><label>Quota PRO (actuel : {contract.pro_limit})<input type="number" min={0} max={contract.trial?10:100000} step={1} value={quota} onChange={e=>setQuota(e.target.value)} placeholder="Inchangé"/></label><p>Une baisse du quota libère les licences excédentaires les plus récentes. L’essai reste limité à sa période initiale et à 10 licences.</p></div>}<label>Motif obligatoire<textarea required minLength={3} maxLength={500} value={reason} onChange={e=>setReason(e.target.value)} placeholder="Expliquez la raison de cette opération…"/></label><div className="v443-buttons"><button type="button" className="v44-secondary" disabled={busy} onClick={()=>setAction(null)}>Annuler</button><button type="submit" className={action==='terminate'?'v443-danger':''} disabled={busy||reason.trim().length<3||(action==='adjust_contract'&&!days&&!quota)||!!options.find(x=>x.id===action)?.disabled}>{busy?'Enregistrement…':'Confirmer l’opération'}</button></div></form>}<style jsx>{`.v443-actions{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:16px 0}.v443-actions .v443-choice{display:flex;gap:12px;align-items:flex-start;text-align:left;background:#fbf8f9;color:#391021;border:1px solid #e4d5dd;border-radius:12px;padding:16px;white-space:normal}.v443-choice svg{flex:none;color:#a17d40}.v443-choice span{display:grid;gap:7px}.v443-choice small{font-weight:400;color:#715b65;line-height:1.5}.v443-actions .v443-selected{border-color:#a17d40;background:#f7f0e3}.v443-choice:disabled{opacity:.45;cursor:not-allowed}.v443-form{border-top:1px solid #e4d5dd;padding-top:18px;display:grid;gap:14px}.v443-buttons{display:flex;flex-wrap:wrap;gap:10px}.v443-buttons .v443-danger{background:#982b35;color:white}`}</style></section>
}
