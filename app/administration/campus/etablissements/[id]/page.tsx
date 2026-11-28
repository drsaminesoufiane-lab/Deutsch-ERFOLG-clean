'use client'
import {useRef as useCampusResetRef,useState as useCampusResetState} from 'react'
import {useEffect,useState,useCallback,type FormEvent} from 'react'
import {useParams} from 'next/navigation'
import Link from 'next/link'
import {School,ArrowLeft,Loader2,History} from 'lucide-react'
import {rpc,err,money,type Row} from '../../../../campus/ui'
import SchoolDocuments from '../../SchoolDocuments'
import ContractControls from '../../ContractControls'
import {root,Metrics,PayTable,PackForm,TrialOffer,states,date,amount} from '../../V44UI'
export default function Page(){const id=String(useParams<{id:string}>().id),[d,setD]=useState<Row|null>(null),[tab,setTab]=useState('overview'),[busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState(''),[search,setSearch]=useState(''),[activity,setActivity]=useState<Row|null>(null);const load=useCallback(async()=>{try{setD(await rpc('campus_v4_detail',{p_school:id}))}catch(e){setError(err(e))}},[id]);useEffect(()=>{setD(null);void load();const t=new URLSearchParams(window.location.search).get('tab');if(t==='contract')setTab(t)},[load]);useEffect(()=>{let live=true;rpc('campus_v4_activity',{p_school:id}).then(v=>{if(live)setActivity(v)}).catch(()=>{});return()=>{live=false}},[id]);
async function act(action:string,p:Row){setBusy(true);setError('');setMessage('');try{setD(await (action==='reset_commercial'||action==='repair_paid'?rpc('campus_v487_commercial',{p_school:id,p_action:action,p_request:p.request_id,p_confirmation:p.confirmation}):rpc(action==='cancel_trial'?'campus_v486_cancel_trial':'campus_v4_admin',action==='cancel_trial'?{p_school:id,p_reason:p.reason,p_request:p.request_id}:{p_school:id,p_action:action,p_data:p})));await load();setMessage('Opération enregistrée.');return true}catch(e){setError(err(e));return false}finally{setBusy(false)}}
function rename(e:FormEvent<HTMLFormElement>){e.preventDefault();void act('rename',Object.fromEntries(new FormData(e.currentTarget)))}function voidPayment(p:Row){const reason=window.prompt('Motif de correction du paiement (ne modifie pas automatiquement le contrat)');if(reason&&reason.trim().length>=3&&window.confirm('Annuler cet encaissement de '+money(p.amount)+' ?'))void act('void_payment',{id:p.id,reason})}
const tabs=[['overview','Vue d’ensemble'],['students','Étudiants'],['contract','Abonnements & PRO'],['payments','Paiements'],['history','Historique'],['settings','Informations'],['documents','Documents']];if(!d)return <div className="v44-card"><Link href={root+'/etablissements'}>← Établissements</Link><p>{error||'Chargement de la fiche…'}</p>{!error&&<Loader2 className="v44-spin"/>}</div>;const s=d.school,c=d.contract,status=d.status||{},rows=(d.students||[]) as Row[],active=rows.filter(x=>x.active),pro=active.filter(x=>x.linked&&(x.campus_pro||x.personal_pro)),used=active.filter(x=>x.reserved),cp=active.filter(x=>x.campus_pro),personal=active.filter(x=>x.personal_pro),linked=active.filter(x=>x.linked),levels=['A1','A2','B1','B2','C1','C2'];const trialReason=d.trial_reason;
function trialCard(){return <TrialOffer school={s} contract={c} status={status} reason={trialReason} busy={busy} onActivate={()=>act('trial',{request_id:crypto.randomUUID()})} onCancel={reason=>act('cancel_trial',{reason,request_id:crypto.randomUUID()})}/>}
// DE_CAMPUS_V487


// DE_CAMPUS_V488
const remainingV488=['active','warning'].includes(status.state)?Math.max(0,Number(status.remaining_days??(status.days_left!=null?Number(status.days_left)+1:0))||0):0;
const todayV488=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Casablanca',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
const dayV488=['year','month','day'].map(k=>todayV488.find(x=>x.type===k)?.value||'').join('-');
const validV488=Boolean(c?.starts_on&&c?.ends_on&&c.starts_on<=c.ends_on&&c.ends_on>=dayV488);
const historyV488=(d.history||[]) as Row[];
const lastResetV488=historyV488.find(h=>h.action==='reset_commercial');
const resetV488=Boolean(lastResetV488&&!historyV488.some(h=>['activate','trial'].includes(h.action)&&new Date(h.created_at).getTime()>new Date(lastResetV488.created_at).getTime()));
async function reactivateV488(){
 if(busy||!c||!s.active||!validV488||resetV488)return;
 const reason=window.prompt('Motif de réactivation du contrat (3 à 500 caractères) :');if(reason===null)return;
 const text=reason.trim();if(text.length<3||text.length>500){window.alert('Veuillez saisir un motif de 3 à 500 caractères.');return}
 if(!window.confirm('Réactiver le contrat jusqu’à son échéance initiale, sans nouvel encaissement ?'))return;
 setBusy(true);setError('');setMessage('');
 try{const next=await rpc('campus_v488_reactivate',{p_school:id,p_reason:text,p_request:crypto.randomUUID(),p_expected:c});setD(next);setMessage('Contrat réactivé sans nouvel encaissement.');}
 catch(e){setError(err(e))}finally{setBusy(false)}
}
const since=new Date();since.setDate(1);since.setHours(0,0,0,0);return <main className="v44"><Link className="v44-back" href={root+'/etablissements'}><ArrowLeft size={16}/> Tous les établissements</Link><header className="v44-hero"><div className="v44-school-mark">{s.logo_png?<img src={s.logo_png} alt="Logo"/>:<School size={35}/>}</div><div><small>FICHE ÉTABLISSEMENT</small><h1>{s.name}</h1><p>{[d.request?.city,d.request?.country,d.email].filter(Boolean).join(' · ')}</p></div><aside><strong>{states[status.state]||status.state}</strong><div style={{display:"flex",flexDirection:"column",gap:4,minWidth:0}}><span style={{fontSize:13,opacity:.9}}>{status.trial?'Essai gratuit':'Abonnement Campus'}</span><strong style={{fontSize:25,fontVariantNumeric:'tabular-nums'}}>{remainingV488} {remainingV488===1?'jour restant':'jours restants'}</strong>{status.state==='grace'&&<span>Grâce : {Math.max(0,Number(status.grace_left)||0)} j</span>}{['active','warning','scheduled'].includes(status.state)&&c?.ends_on&&<span>Échéance : {date(c.ends_on)}</span>}</div><span>{money(amount(d.payments))} encaissés</span></aside></header><nav className="v44-tabs">{tabs.map(([k,v])=><button type="button" aria-pressed={tab===k} key={k} onClick={()=>setTab(k)}>{v}</button>)}</nav>
{(tab==='overview'||tab==='contract')&&c&&!c.trial&&(c.enabled===false||Boolean(c.terminated_at)||status.state==='terminated')&&<section className="v44-card"><h2>Contrat résilié ou désactivé</h2><p>Contrat du {date(c.starts_on)} au {date(c.ends_on)} · {c.pro_limit} licences PRO.</p>{!s.active?<p>Réactivez d’abord l’établissement.</p>:resetV488?<p>Contrat remis à zéro : activez un nouveau pack.</p>:!validV488?<p>La période initiale est expirée ou invalide. Activez un nouveau pack.</p>:<><p>Réactivation jusqu’à l’échéance initiale, sans paiement supplémentaire.</p><button type="button" disabled={busy} onClick={()=>void reactivateV488()}>Réactiver le contrat</button></>}</section>}




{error&&<p className="v44-alert" role="alert">{error}</p>}{message&&<p className="v44-success" role="status">{message}</p>}
{(tab==='overview'||tab==='contract')&&trialCard()}
{tab==='overview'&&<><Metrics items={[{label:'Dossiers actifs',value:active.length,icon:'users'},{label:'Comptes associés',value:linked.length,icon:'users'},{label:'PRO (Campus ou personnel)',value:pro.length,icon:'crown'},{label:'Comptes associés gratuits',value:linked.length-pro.length,icon:'users'},{label:'Licences Campus actives',value:cp.length,icon:'crown'},{label:'PRO personnels',value:personal.length,icon:'crown'},{label:'Places attribuées / quota',value:used.length+' / '+(c?.pro_limit||0),icon:'crown'},{label:'Places libres',value:Math.max(0,(c?.pro_limit||0)-used.length),icon:'gift'},{label:'Membres de l’équipe',value:d.staff,icon:'users'},{label:'Classes',value:d.classes,icon:'school'},{label:'Nouveaux dossiers du mois',value:rows.filter(r=>new Date(r.created_at)>=since).length,icon:'activity'},{label:'Total encaissé',value:money(amount(d.payments)),icon:'wallet'},{label:'Actifs sur 7 jours (présence)',value:activity?.active7??'—',icon:'activity'},{label:'Actifs sur 30 jours (présence)',value:activity?.active30??'—',icon:'activity'},{label:'XP moyens / compte associé',value:activity?.xp_mean??'—',icon:'activity'},{label:'Dernière présence',value:date(activity?.last_seen),icon:'clock'}]}/><div className="v44-card"><h2>Répartition par niveau</h2>{levels.map(l=>{const n=active.filter(r=>r.level===l).length;return <div className="v44-bar-row" key={l}><b>{l}</b><div><i style={{width:`${active.length?n/active.length*100:0}%`}}/></div><span>{n}</span></div>})}<p>Sans classe / niveau : {active.filter(r=>!r.level).length}</p></div><div className="v44-card"><h2>Partenariat</h2><p>Créé le {date(s.created_at)} · {d.email}</p><p>Étudiants, classes et professeurs sans plafond. Seules les licences PRO sont contingentées.</p><button onClick={()=>setTab('contract')}>Gérer l’abonnement</button></div></>}
{tab==='students'&&<section className="v44-card"><h2>Étudiants et licences</h2><input placeholder="Rechercher un étudiant…" value={search} onChange={e=>setSearch(e.target.value)}/><div className="v44-table"><table><thead><tr><th>Nom</th><th>Niveau</th><th>Compte</th><th>PRO Campus</th><th>PRO personnel</th><th>Inscription</th></tr></thead><tbody>{rows.filter(r=>r.name.toLowerCase().includes(search.toLowerCase())).map(r=><tr key={r.id}><td>{r.name}{!r.active&&' (archivé)'}</td><td>{r.level||'—'}</td><td>{r.linked?'Associé':'Dossier seul'}</td><td>{r.campus_pro?'Actif':r.reserved?'Réservé':'—'}</td><td>{r.personal_pro?'Actif':'—'}</td><td>{date(r.created_at)}</td></tr>)}</tbody></table></div></section>}
{tab==='contract'&&<><div className="v44-card"><h2>{c?.plan||'Aucun abonnement'}</h2><p>{states[status.state]} · {c?`${c.pro_limit} licences PRO · ${c.terminated_at?'Contrat clôturé':remainingV488+' jours restants'}`:'Configurez le premier pack.'}</p>{status.state==='grace'&&<p className="v44-alert">Délai de régularisation : {status.grace_left} jours.</p>}</div>{c&&!c.enabled&&!c.terminated_at&&<p className="v44-alert">Réactivez ou résiliez le contrat suspendu avant d’activer un nouveau pack.</p>}<PackForm key={id+String(c?.pro_limit??10)} quota={c?.pro_limit??10} busy={busy||!s.active||!!(c&&!c.enabled&&!c.terminated_at)} onSave={p=>act('activate',p)}/>{c&&<ContractControls contract={c} status={status} schoolActive={s.active} busy={busy} onSave={act}/>}</>}
{tab==='payments'&&<section className="v44-card"><h2>Paiements · {money(amount(d.payments))}</h2><PayTable rows={d.payments} onVoid={voidPayment} busy={busy}/></section>}
{tab==='history'&&<section className="v44-card"><h2><History size={20}/> Historique commercial</h2>{!d.history.length&&<p>Aucun événement V4.4 enregistré. Les paiements et le contrat antérieurs sont conservés.</p>}{d.history.map((h:Row)=><details key={h.id} className="v44-event"><summary><b>{({activate:'Activation / renouvellement',trial:'Essai gratuit',cancel_trial:'Essai gratuit annulé',reactivate_contract:'Contrat réactivé',reset_commercial:'Réinitialisation commerciale',repair_paid:'Contrat payé réactivé',rename:'Informations modifiées',quota:'Quota modifié',suspend:'Abonnement suspendu',reactivate:'Abonnement réactivé',terminate:'Contrat résilié',adjust_contract:'Durée / quota corrigés',void_payment:'Paiement annulé',license_assign:'Licence attribuée',license_revoke:'Licence libérée',document_upload:'Document ajouté',document_archive:'Document archivé',import_contract_snapshot:'Contrat antérieur importé'} as Record<string,string>)[h.action]||h.action}</b> · {date(h.created_at)}</summary><p>{h.after_data?.days?`${h.after_data.days} jours · ${h.after_data.pro_limit} PRO · ${money(h.after_data.price)}`:''}</p>{h.after_data?.reason&&<p>Motif : {h.after_data.reason}</p>}<small>Auteur : {h.actor||'—'}</small><pre>{JSON.stringify({avant:h.before_data,après:h.after_data},null,2)}</pre></details>)}<h2>Journal historique Campus</h2>{d.audit.map((a:Row)=><p key={a.id}>{date(a.at)} · {a.action} · {a.actor}</p>)}</section>}
{tab==='documents'&&<SchoolDocuments school={id}/>}
{tab==='settings'&&<form className="v44-card" onSubmit={rename}><h2>Informations et notes privées</h2><div className="v44-fields"><label>Nom de l’établissement<input name="name" defaultValue={s.name} maxLength={150} required/></label><label>Propriétaire<input value={d.email||''} readOnly/></label><label>Notes administratives<textarea name="note" defaultValue={s.commercial_note||''} maxLength={3000}/></label></div><p>Coordonnées initiales : {[d.request?.owner_name,d.request?.phone,d.request?.address,d.request?.city,d.request?.country,d.request?.website].filter(Boolean).join(' · ')||'Non renseignées'}</p><button disabled={busy}>Enregistrer</button></form>}
<CampusResetZoneV489 key={id} schoolName={String(s.name)} busy={busy} onReset={requestId=>act('reset_commercial',{request_id:requestId,confirmation:'REINITIALISER'})}/>
</main>}


// DE_CAMPUS_V489 — UI only, existing authenticated commercial RPC.
function CampusResetZoneV489({schoolName,busy,onReset}:{schoolName:string;busy:boolean;onReset:(requestId:string)=>Promise<boolean>}){
 const dialog=useCampusResetRef<HTMLDialogElement>(null);
 const cancel=useCampusResetRef<HTMLButtonElement>(null);
 const request=useCampusResetRef<string|null>(null);
 const locked=useCampusResetRef(false);
 const [typed,setTyped]=useCampusResetState('');
 const [sending,setSending]=useCampusResetState(false);
 const [failure,setFailure]=useCampusResetState(false);
 const pending=busy||sending;
 function open(){
  if(pending||locked.current||!dialog.current)return;
  setTyped('');setFailure(false);request.current=null;
  dialog.current.showModal();cancel.current?.focus();
 }
 function close(){if(!locked.current&&!pending)dialog.current?.close();}
 async function submit(){
  if(locked.current||pending||typed.trim()!=='REINITIALISER')return;
  locked.current=true;setSending(true);setFailure(false);
  try{
   request.current??=crypto.randomUUID();
   const ok=await onReset(request.current);
   if(ok){dialog.current?.close();setTyped('');request.current=null;}
   else setFailure(true);
  }catch{setFailure(true)}finally{locked.current=false;setSending(false)}
 }
 return <section className="v44-card de-reset-zone-v489" aria-labelledby="de-reset-zone-title-v489">
  <div className="de-reset-zone-info-v489"><span className="de-reset-eyebrow-v489">GESTION SENSIBLE</span><h2 id="de-reset-zone-title-v489">Réinitialisation commerciale</h2><p>Remettre à zéro le contrat, les droits PRO Campus et les encaissements de cet établissement. Les données pédagogiques et les traces d’audit sont conservées.</p></div>
  <button type="button" className="de-reset-danger-v489" disabled={pending} onClick={open}>Réinitialiser l’établissement</button>
  <dialog ref={dialog} className="de-reset-dialog-v489" aria-labelledby="de-reset-title-v489" aria-describedby="de-reset-intro-v489" onCancel={e=>{if(locked.current||pending)e.preventDefault();}}>
   <header className="de-reset-head-v489"><div className="de-reset-symbol-v489" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 8v4m0 4h.01M10.3 3.8 2.6 17.2A2 2 0 0 0 4.3 20h15.4a2 2 0 0 0 1.7-2.8L13.7 3.8a2 2 0 0 0-3.4 0Z"/></svg></div><div><span className="de-reset-eyebrow-v489">DEUTSCH ERFOLG · CAMPUS</span><h2 id="de-reset-title-v489">Réinitialiser l’établissement ?</h2></div><button type="button" aria-label="Fermer" className="de-reset-close-v489" disabled={pending} onClick={close}>×</button></header>
   <div className="de-reset-body-v489">
    <p id="de-reset-intro-v489">Vous êtes sur le point de réinitialiser la gestion commerciale de <strong>{schoolName}</strong>. Cette action prend effet immédiatement.</p>
    <div className="de-reset-effects-v489"><h3>Ce qui va se passer</h3><ul><li>Le contrat ou l’essai en cours sera désactivé. Campus passera en lecture seule.</li><li>Le quota PRO Campus sera ramené à zéro et les licences attribuées seront retirées.</li><li>Les encaissements du partenariat Campus seront marqués comme annulés et le total commercial reviendra à zéro. Les traces resteront dans l’historique.</li><li>Un nouveau pack ou essai devra être activé pour rétablir les droits.</li></ul></div>
    <div className="de-reset-kept-v489"><h3>Ce qui sera conservé</h3><ul><li>Les comptes, dossiers étudiants, classes et membres de l’équipe.</li><li>Les données pédagogiques et les abonnements PRO personnels.</li><li>L’historique des opérations et des encaissements annulés.</li></ul></div>
    <p className="de-reset-note-v489"><strong>Attention :</strong> cette opération comptable ne déclenche aucun remboursement bancaire et ne peut pas être annulée depuis cette fenêtre.</p>
    <label htmlFor="de-reset-confirm-v489">Pour confirmer, saisissez <strong>REINITIALISER</strong></label>
    <input id="de-reset-confirm-v489" type="text" autoComplete="off" autoCorrect="off" spellCheck={false} value={typed} disabled={pending} onChange={e=>setTyped(e.target.value)} placeholder="REINITIALISER"/>
    {failure&&<p className="de-reset-failure-v489" role="alert">La réinitialisation n’a pas été confirmée par le serveur. Vérifiez le message d’erreur de la fiche et réessayez si nécessaire.</p>}
   </div>
   <footer className="de-reset-footer-v489"><button ref={cancel} type="button" className="de-reset-cancel-v489" disabled={pending} onClick={close}>Annuler</button><button type="button" className="de-reset-danger-v489" disabled={pending||typed.trim()!=='REINITIALISER'} onClick={()=>void submit()}>{sending?'Réinitialisation en cours…':'Confirmer la réinitialisation'}</button></footer>
  </dialog>
  <style jsx global>{`
   .v44 .de-reset-zone-v489{margin-top:12px;border-color:#e8bfc5;border-inline-start:4px solid #b42332;display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;background:#fff}
   .de-reset-zone-info-v489{flex:1;min-width:min(260px,100%)}
   .de-reset-eyebrow-v489{font-size:10px;font-weight:700;letter-spacing:.12em;color:#987643;display:block;margin-bottom:6px}
   .v44 .de-reset-zone-v489 h2{margin:0 0 6px}.v44 .de-reset-zone-v489 p{margin:0;line-height:1.6}.v44 .de-reset-zone-v489>button{margin:0}
   .v44 .de-reset-danger-v489{background:#b42332!important;color:#fff!important;border:1px solid #b42332!important;border-radius:8px;box-shadow:none!important;min-height:42px;font-weight:650}
   .v44 .de-reset-danger-v489:not(:disabled):hover{background:#921b28!important}.v44 .de-reset-danger-v489:disabled{opacity:.45;cursor:not-allowed}
   .v44 .de-reset-dialog-v489{padding:0;border:1px solid #e5d9df;border-radius:18px;background:#fff;color:#391021;width:min(640px,calc(100vw - 28px));max-width:calc(100vw - 28px);max-height:calc(100dvh - 28px);margin:auto;box-shadow:0 24px 80px #230b2050;overflow:auto;font-family:inherit;box-sizing:border-box;overscroll-behavior:contain;text-align:start}
   .v44 .de-reset-dialog-v489::backdrop{background:rgba(32,17,29,.6);backdrop-filter:blur(3px)}
   .v44 .de-reset-head-v489{display:flex;align-items:center;gap:14px;padding:22px 24px;border-bottom:1px solid #eee1e6;background:#fbf8f9;position:sticky;top:0;z-index:1}
   .v44 .de-reset-head-v489 h2{font-size:clamp(20px,3.5vw,25px);line-height:1.2;margin:0}.de-reset-symbol-v489{display:grid;place-items:center;width:48px;height:48px;border-radius:12px;background:#fce9ec;color:#b42332;flex:none}
   .v44 .de-reset-close-v489{margin:0;margin-inline-start:auto;background:transparent!important;color:#78616c!important;border:0!important;font-size:24px;line-height:1;padding:8px;box-shadow:none!important;align-self:flex-start}
   .de-reset-body-v489{padding:20px 24px;display:grid;gap:14px}.v44 .de-reset-body-v489 p{margin:0;color:#5c4550;line-height:1.6;font-size:14px}
   .de-reset-effects-v489,.de-reset-kept-v489{border:1px solid #eed1d7;background:#fff7f8;border-radius:10px;padding:14px 16px}.de-reset-kept-v489{border-color:#d8e6df;background:#f5faf7}
   .de-reset-body-v489 h3{line-height:1.4;margin:0 0 8px;font-size:14px;color:#8d2633;font-weight:700}.de-reset-kept-v489 h3{color:#276348}
   .de-reset-body-v489 ul{list-style:disc;padding-inline-start:20px;margin:0;color:#513c48;font-size:13px;line-height:1.55}.de-reset-body-v489 li+li{margin-top:5px}
   .v44 .de-reset-note-v489{padding:10px 12px;border-radius:8px;background:#fcf5e8;border:1px solid #ead8b0;color:#70521e;font-size:13px}.v44 .de-reset-body-v489 label{display:block;margin:0;font-weight:500;color:#391021}.v44 .de-reset-body-v489 input{margin-top:-6px;min-height:42px;letter-spacing:.03em}
   .v44 .de-reset-failure-v489{background:#fff1f2;color:#a12626;border:1px solid #e8bfc5;border-radius:8px;padding:10px}
   .de-reset-footer-v489{position:sticky;bottom:0;display:flex;justify-content:flex-end;gap:10px;padding:16px 24px;border-top:1px solid #eee1e6;background:#fff;z-index:1}.v44 .de-reset-footer-v489 button{margin:0;white-space:normal}.v44 .de-reset-cancel-v489{background:#fff!important;color:#391021!important;border:1px solid #e5d9df!important;box-shadow:none!important}
   .v44 .de-reset-dialog-v489 button:focus-visible,.v44 .de-reset-zone-v489 button:focus-visible,.v44 .de-reset-dialog-v489 input:focus-visible{outline:2px solid #b49760;outline-offset:3px}
   @media(max-width:520px){.v44 .de-reset-zone-v489>button{width:100%}.v44 .de-reset-head-v489,.de-reset-body-v489,.de-reset-footer-v489{padding:14px}.de-reset-symbol-v489{width:36px;height:36px}.de-reset-footer-v489{flex-wrap:wrap}.de-reset-footer-v489 button{flex:1 1 150px}}
  `}</style>
 </section>
}

