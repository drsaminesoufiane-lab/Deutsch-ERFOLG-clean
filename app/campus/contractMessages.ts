import type {Lang} from './CampusLanguage'
type ContractState={state?:string;days_left?:number;remaining_days?:number;grace_left?:number;trial?:boolean}
export function contractMessage(d:ContractState,lang:Lang){
 const num=(x:unknown)=>Math.max(0,Number(x)||0)
 const n=new Intl.NumberFormat(lang).format(num(d.remaining_days??(d.days_left==null?0:Number(d.days_left)+1))),g=new Intl.NumberFormat(lang).format(num(d.grace_left))
 const trialIndex=lang==='de'?1:lang==='en'?2:lang==='ar'?3:0;
 if(d.trial===true&&['active','warning'].includes(String(d.state))){
  const remaining=new Intl.NumberFormat(lang).format(num(d.remaining_days??(d.days_left==null?0:Number(d.days_left)+1)));
  return [`VERSION D’ESSAI GRATUIT — ${remaining} jour(s) restant(s). Contactez Deutsch Erfolg pour souscrire un abonnement.`,`KOSTENLOSE TESTVERSION — Noch ${remaining} Tag(e). Kontaktieren Sie Deutsch Erfolg für ein Abonnement.`,`FREE TRIAL — ${remaining} day(s) remaining. Contact Deutsch Erfolg to subscribe.`,`نسخة تجريبية مجانية — تبقى ${remaining} يوم. تواصلوا مع Deutsch Erfolg للاشتراك.`][trialIndex];
 }
 if(d.trial===true&&d.state==='expired')return ['Essai gratuit Campus terminé — Contactez Deutsch Erfolg pour souscrire un abonnement. Accès en lecture seule.','Kostenlose Campus-Testphase beendet — Kontaktieren Sie Deutsch Erfolg für ein Abonnement. Nur Lesezugriff.','Campus free trial ended — Contact Deutsch Erfolg to subscribe. Read-only access.','انتهت الفترة التجريبية المجانية لكامبوس — تواصلوا مع Deutsch Erfolg للاشتراك. الوصول للقراءة فقط.'][trialIndex];
 const messages={
  warning:[`Votre abonnement Campus expire dans ${n} jour(s). Régularisez votre situation.`,`Ihr Campus-Abonnement läuft in ${n} Tag(en) ab. Bitte verlängern Sie es rechtzeitig.`,`Your Campus subscription expires in ${n} day(s). Please renew it.`,`ينتهي اشتراك كامبوس خلال ${n} يوم. يرجى تجديد الاشتراك.`],
  grace:[`Abonnement Campus expiré — Régularisez votre situation. Délai de grâce : ${g} jour(s) restant(s) (accès maintenu).`,`Campus-Abonnement abgelaufen — Bitte verlängern Sie es. Nachfrist: noch ${g} Tag(e) (Zugang bleibt bestehen).`,`Campus subscription expired — Please renew. Grace period: ${g} day(s) remaining (access maintained).`,`انتهى اشتراك كامبوس — يرجى تسوية وضعكم. تبقى ${g} يوم من فترة السماح (يظل الوصول متاحًا).`],
  expired:['Abonnement Campus expiré — Régularisez votre situation. Accès en lecture seule.','Campus-Abonnement abgelaufen — Bitte verlängern Sie es. Nur Lesezugriff.','Campus subscription expired — Please renew. Read-only access.','انتهى اشتراك كامبوس — يرجى تسوية وضعكم. الوصول للقراءة فقط.'],
  suspended:['Abonnement Campus suspendu — Contactez Deutsch Erfolg. Accès en lecture seule.','Campus-Abonnement gesperrt — Bitte kontaktieren Sie Deutsch Erfolg. Nur Lesezugriff.','Campus subscription suspended — Contact Deutsch Erfolg. Read-only access.','تم تعليق اشتراك كامبوس — يرجى التواصل مع Deutsch Erfolg. الوصول للقراءة فقط.'],
  terminated:['Abonnement Campus résilié — Contactez Deutsch Erfolg pour un nouveau contrat. Accès en lecture seule.','Campus-Abonnement gekündigt — Kontaktieren Sie Deutsch Erfolg für einen neuen Vertrag. Nur Lesezugriff.','Campus subscription terminated — Contact Deutsch Erfolg for a new contract. Read-only access.','تم إنهاء اشتراك كامبوس — تواصلوا مع Deutsch Erfolg لإبرام عقد جديد. الوصول للقراءة فقط.'],
  scheduled:['Votre abonnement Campus n’a pas encore commencé.','Ihr Campus-Abonnement hat noch nicht begonnen.','Your Campus subscription has not started yet.','لم يبدأ اشتراك كامبوس بعد.'],
  unknown:['Statut du contrat indisponible. Actualisez la page.','Vertragsstatus nicht verfügbar. Bitte aktualisieren Sie die Seite.','Contract status unavailable. Please refresh the page.','حالة العقد غير متاحة. يرجى تحديث الصفحة.'],
  unconfigured:['Abonnement Campus non activé. Contactez Deutsch Erfolg pour activer votre contrat.','Campus-Abonnement nicht aktiviert. Kontaktieren Sie Deutsch Erfolg zur Aktivierung.','Campus subscription not activated. Contact Deutsch Erfolg to activate your contract.','اشتراك كامبوس غير مفعّل. تواصلوا مع Deutsch Erfolg لتفعيل العقد.']
 }
 const raw=String(d.state||'unknown').toLowerCase();const state=['terminated','cancelled','canceled','resilié','resilie','résilié','resiliated','revoked'].includes(raw)?'terminated':raw
 if(d.trial===true&&['suspended','terminated'].includes(state))return ['Essai gratuit Campus désactivé — Contactez Deutsch Erfolg. Accès en lecture seule.','Kostenlose Campus-Testphase deaktiviert — Bitte kontaktieren Sie Deutsch Erfolg. Nur Lesezugriff.','Campus free trial disabled — Contact Deutsch Erfolg. Read-only access.','تم إيقاف الفترة التجريبية المجانية لكامبوس — تواصلوا مع Deutsch Erfolg. الوصول للقراءة فقط.'][trialIndex];
 const key=Object.prototype.hasOwnProperty.call(messages,state)?state as keyof typeof messages:'unknown'
 return messages[key][lang==='de'?1:lang==='en'?2:lang==='ar'?3:0]
}
