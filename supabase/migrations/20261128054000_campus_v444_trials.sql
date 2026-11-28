BEGIN;
-- Campus V4.4.4 : essai et conversions. Prérequis V4.4 installé.
CREATE OR REPLACE FUNCTION public.campus_v445_trial_reason(p_school uuid) RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT CASE
  WHEN NOT c.active THEN 'inactive'
  WHEN c.trial_used OR coalesce(b.trial,false) OR EXISTS(SELECT 1 FROM public.campus_v4_history h WHERE h.school_id=c.id AND (h.action='trial' OR (h.action IN ('activate','import_contract_snapshot') AND (h.before_data->>'trial'='true' OR h.after_data->>'trial'='true')))) THEN 'used'
  WHEN coalesce(b.price,0)>0 OR EXISTS(SELECT 1 FROM public.campus_partner_payments p WHERE p.school_id=c.id AND p.amount>0) OR EXISTS(SELECT 1 FROM public.campus_v4_history h WHERE h.school_id=c.id AND h.action IN ('activate','import_contract_snapshot') AND (coalesce((h.after_data->>'price')::numeric,0)>0 OR coalesce((h.before_data->>'price')::numeric,0)>0)) THEN 'paid'
  ELSE 'eligible' END
 FROM public.campus_schools c LEFT JOIN public.campus_subscriptions b ON b.school_id=c.id WHERE c.id=p_school
$$;
REVOKE ALL ON FUNCTION public.campus_v445_trial_reason(uuid) FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION public.campus_v4_detail(p_school uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE c public.campus_schools%ROWTYPE; b public.campus_subscriptions%ROWTYPE; BEGIN
 IF NOT public.campus_is_platform_owner() THEN RAISE EXCEPTION 'Accès propriétaire principal requis' USING ERRCODE='42501'; END IF;
 SELECT * INTO c FROM public.campus_schools WHERE id=p_school; IF NOT FOUND THEN RAISE EXCEPTION 'Établissement introuvable'; END IF;
 SELECT * INTO b FROM public.campus_subscriptions WHERE school_id=p_school;
 RETURN jsonb_build_object('school',to_jsonb(c),'trial_reason',public.campus_v445_trial_reason(p_school),'email',(SELECT email FROM auth.users WHERE id=c.owner_id),'request',(SELECT details FROM public.campus_school_requests WHERE school_id=p_school),'contract',CASE WHEN b.school_id IS NOT NULL THEN to_jsonb(b) END,'status',public.campus_v4_status(p_school),'staff',(SELECT count(*) FROM public.campus_staff WHERE school_id=p_school),'classes',(SELECT count(*) FROM public.campus_classes WHERE school_id=p_school),'students',coalesce((SELECT jsonb_agg(jsonb_build_object('id',x.id,'name',x.name,'active',x.active,'linked',x.user_id IS NOT NULL,'level',k.level,'created_at',x.created_at,'reserved',l.student_id IS NOT NULL,'campus_pro',l.student_id IS NOT NULL AND x.active AND x.user_id IS NOT NULL AND NOT public.campus_v4_professional(x.user_id) AND public.campus_contract_active(p_school),'personal_pro',coalesce(f.is_pro AND f.pro_until>now() AND NOT public.campus_v4_professional(x.user_id),false)) ORDER BY x.created_at) FROM public.campus_students x LEFT JOIN public.campus_classes k ON k.school_id=x.school_id AND k.id=x.class_id LEFT JOIN public.profiles f ON f.id=x.user_id LEFT JOIN public.campus_pro_licenses l ON l.school_id=x.school_id AND l.student_id=x.id AND l.revoked_at IS NULL WHERE x.school_id=p_school),'[]'::jsonb),'payments',coalesce((SELECT jsonb_agg(to_jsonb(p) ORDER BY p.paid_on DESC,p.created_at DESC) FROM public.campus_partner_payments p WHERE school_id=p_school),'[]'::jsonb),'history',coalesce((SELECT jsonb_agg(to_jsonb(h) ORDER BY h.created_at DESC) FROM public.campus_v4_history h WHERE school_id=p_school),'[]'::jsonb),'audit',coalesce((SELECT jsonb_agg(to_jsonb(a) ORDER BY a.at DESC) FROM public.campus_audit a WHERE school_id=p_school),'[]'::jsonb)); END $$;
CREATE OR REPLACE FUNCTION public.campus_v4_admin(p_school uuid,p_action text,p_data jsonb DEFAULT '{}') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE c public.campus_schools%ROWTYPE; b public.campus_subscriptions%ROWTYPE; d integer; q integer; amt numeric; m text; finish date; start_date date; is_trial boolean; old jsonb; new_data jsonb; rid uuid; BEGIN
 IF NOT public.campus_is_platform_owner() THEN RAISE EXCEPTION 'Accès propriétaire principal requis' USING ERRCODE='42501'; END IF;
 SELECT * INTO c FROM public.campus_schools WHERE id=p_school FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Établissement introuvable'; END IF;
 SELECT * INTO b FROM public.campus_subscriptions WHERE school_id=p_school; old:=to_jsonb(b);
 IF p_action IN ('activate','trial') THEN
  -- Request UUID prevents accidental duplicate encashment on retry.
  rid:=(p_data->>'request_id')::uuid; IF rid IS NULL THEN RAISE EXCEPTION 'Référence opération requise'; END IF;
  IF EXISTS(SELECT 1 FROM public.campus_v4_history WHERE id=rid AND school_id=p_school) THEN RETURN public.campus_v4_detail(p_school); END IF;
  IF NOT c.active THEN RAISE EXCEPTION 'Réactivez d’abord l’établissement'; END IF;
  is_trial:=p_action='trial';
  IF is_trial THEN IF public.campus_v445_trial_reason(p_school) IS DISTINCT FROM 'eligible' THEN RAISE EXCEPTION 'Établissement non éligible à un nouvel essai gratuit'; END IF; d:=30;q:=10;amt:=0;m:='other';
  ELSE d:=(p_data->>'days')::integer;q:=(p_data->>'quota')::integer;amt:=(p_data->>'price')::numeric;m:=p_data->>'method'; END IF;
  IF d IS NULL OR d NOT BETWEEN 1 AND 3650 OR q IS NULL OR q NOT BETWEEN 0 AND 100000 OR amt IS NULL OR amt<0 OR amt='NaN'::numeric OR m IS NULL OR m NOT IN ('cash','transfer','cheque','card','other') THEN RAISE EXCEPTION 'Pack invalide'; END IF;
  IF NOT is_trial AND amt>0 AND coalesce((p_data->>'received')::boolean,false) IS NOT TRUE THEN RAISE EXCEPTION 'Confirmez la réception effective du paiement'; END IF;
  start_date:=CASE WHEN b.school_id IS NOT NULL AND b.enabled AND b.ends_on>=public.campus_v4_today() AND b.starts_on<=public.campus_v4_today() THEN b.starts_on ELSE public.campus_v4_today() END;
  finish:=greatest(public.campus_v4_today()-1,CASE WHEN b.enabled AND b.starts_on<=public.campus_v4_today() THEN b.ends_on ELSE NULL END)+d;
  IF is_trial THEN start_date:=public.campus_v4_today(); finish:=start_date+29; END IF;
  INSERT INTO public.campus_subscriptions(school_id,plan,student_limit,pro_limit,price,billing,starts_on,ends_on,enabled,trial) VALUES(p_school,CASE WHEN is_trial THEN 'Essai Campus' ELSE coalesce(nullif(left(btrim(p_data->>'plan'),100),''),'Campus') END,2147483647,q,amt,'oneoff',start_date,finish,true,is_trial) ON CONFLICT(school_id) DO UPDATE SET plan=excluded.plan,student_limit=excluded.student_limit,pro_limit=excluded.pro_limit,price=excluded.price,billing=excluded.billing,starts_on=excluded.starts_on,ends_on=excluded.ends_on,enabled=true,trial=excluded.trial;
  IF is_trial THEN UPDATE public.campus_schools SET trial_used=true WHERE id=p_school; END IF;
  IF amt>0 THEN INSERT INTO public.campus_partner_payments(id,school_id,amount,label,paid_on,actor,method,reference) VALUES(rid,p_school,amt,'Pack Campus · '||d||' jours',public.campus_v4_today(),auth.uid(),m,left(p_data->>'reference',300)); END IF;
  PERFORM public.campus_v4_sync(p_school);
  SELECT to_jsonb(z) INTO new_data FROM public.campus_subscriptions z WHERE school_id=p_school;
  new_data:=new_data||jsonb_build_object('days',d,'method',m,'note',left(p_data->>'note',1000));
 ELSIF p_action='rename' THEN
  IF length(coalesce(btrim(p_data->>'name'),'')) NOT BETWEEN 1 AND 150 THEN RAISE EXCEPTION 'Nom invalide'; END IF;
  old:=jsonb_build_object('name',c.name,'note',c.commercial_note); UPDATE public.campus_schools SET name=btrim(p_data->>'name'),commercial_note=left(coalesce(p_data->>'note',''),3000) WHERE id=p_school; new_data:=jsonb_build_object('name',btrim(p_data->>'name'),'note',left(coalesce(p_data->>'note',''),3000));
 ELSIF p_action='quota' THEN
  q:=(p_data->>'quota')::integer; IF b.school_id IS NULL OR q IS NULL OR q NOT BETWEEN 0 AND 100000 THEN RAISE EXCEPTION 'Quota invalide'; END IF;
  UPDATE public.campus_subscriptions SET pro_limit=q WHERE school_id=p_school; PERFORM public.campus_v4_sync(p_school); SELECT to_jsonb(z) INTO new_data FROM public.campus_subscriptions z WHERE school_id=p_school;
 ELSIF p_action='void_payment' THEN
  IF length(btrim(coalesce(p_data->>'reason',''))) NOT BETWEEN 3 AND 500 THEN RAISE EXCEPTION 'Motif obligatoire'; END IF;
  SELECT to_jsonb(p) INTO old FROM public.campus_partner_payments p WHERE id=(p_data->>'id')::uuid AND school_id=p_school AND voided_at IS NULL FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Paiement indisponible'; END IF;
  UPDATE public.campus_partner_payments SET voided_at=now(),void_reason=btrim(p_data->>'reason') WHERE id=(p_data->>'id')::uuid AND school_id=p_school RETURNING to_jsonb(campus_partner_payments.*) INTO new_data;
 ELSE RAISE EXCEPTION 'Action inconnue'; END IF;
 INSERT INTO public.campus_v4_history(id,school_id,school_name,actor,action,before_data,after_data) VALUES(coalesce(rid,gen_random_uuid()),p_school,c.name,auth.uid(),p_action,old,new_data);
 RETURN public.campus_v4_detail(p_school); END $$;
CREATE OR REPLACE FUNCTION public.campus_v4_network() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE result jsonb;
BEGIN
 IF NOT public.campus_is_platform_owner() THEN RAISE EXCEPTION 'Accès propriétaire principal requis' USING ERRCODE='42501'; END IF;
 WITH trial_events AS (
  SELECT h.school_id,min(h.created_at) AS first_trial FROM public.campus_v4_history h WHERE h.action='trial' GROUP BY h.school_id
 ), evidence AS (
  SELECT s.id, (s.trial_used OR coalesce(b.trial,false) OR t.first_trial IS NOT NULL OR EXISTS(SELECT 1 FROM public.campus_v4_history h WHERE h.school_id=s.id AND h.action IN ('activate','import_contract_snapshot') AND (h.before_data->>'trial'='true' OR h.after_data->>'trial'='true'))) AS had_trial,
   EXISTS(SELECT 1 FROM public.campus_v4_history h JOIN public.campus_partner_payments p ON p.id=h.id AND p.school_id=h.school_id WHERE h.school_id=s.id AND h.action='activate' AND p.amount>0 AND p.voided_at IS NULL AND (h.created_at>=t.first_trial OR h.before_data->>'trial'='true' OR EXISTS(SELECT 1 FROM public.campus_v4_history prior WHERE prior.school_id=s.id AND prior.created_at<=h.created_at AND prior.action='import_contract_snapshot' AND prior.after_data->>'trial'='true'))) AS converted,
   coalesce(b.trial,false) AS current_trial, public.campus_v4_status(s.id)->>'state' AS state
  FROM public.campus_schools s LEFT JOIN public.campus_subscriptions b ON b.school_id=s.id LEFT JOIN trial_events t ON t.school_id=s.id
 ), stages AS (
  SELECT id,CASE WHEN NOT had_trial THEN 'none' WHEN converted THEN 'converted' WHEN current_trial AND state IN ('active','warning') THEN 'active' WHEN current_trial AND state='expired' THEN 'expired' ELSE 'other' END AS trial_stage FROM evidence
 )
 SELECT jsonb_build_object('schools',coalesce((SELECT jsonb_agg(r.value||jsonb_build_object('trial_stage',x.trial_stage) ORDER BY r.ord) FROM jsonb_array_elements(public.campus_v4_directory()) WITH ORDINALITY AS r(value,ord) JOIN stages x ON x.id=(r.value->>'id')::uuid),'[]'::jsonb),
  'renewals',(SELECT count(*) FROM public.campus_v4_history WHERE action='activate' AND before_data IS NOT NULL AND (before_data->>'price')::numeric>0 AND (after_data->>'price')::numeric>0),
  'paid_schools',(SELECT count(DISTINCT school_id) FROM public.campus_v4_history WHERE action='activate' AND (after_data->>'price')::numeric>0)) INTO result;
 RETURN result;
END $$;

REVOKE ALL ON FUNCTION public.campus_v4_detail(uuid),public.campus_v4_admin(uuid,text,jsonb),public.campus_v4_network() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.campus_v4_detail(uuid),public.campus_v4_admin(uuid,text,jsonb),public.campus_v4_network() TO authenticated;
NOTIFY pgrst, 'reload schema';
COMMIT;
