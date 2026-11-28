BEGIN;
-- Campus V4.4. Existing contracts and payment records are retained.
ALTER TABLE public.campus_subscriptions ADD COLUMN IF NOT EXISTS trial boolean NOT NULL DEFAULT false;
ALTER TABLE public.campus_schools ADD COLUMN IF NOT EXISTS trial_used boolean NOT NULL DEFAULT false, ADD COLUMN IF NOT EXISTS commercial_note text NOT NULL DEFAULT '';
ALTER TABLE public.campus_pro_licenses ADD COLUMN IF NOT EXISTS manual_hold boolean NOT NULL DEFAULT false;
ALTER TABLE public.campus_partner_payments ADD COLUMN IF NOT EXISTS method text NOT NULL DEFAULT 'legacy' CHECK(method IN ('legacy','cash','transfer','cheque','card','other')), ADD COLUMN IF NOT EXISTS reference text, ADD COLUMN IF NOT EXISTS voided_at timestamptz, ADD COLUMN IF NOT EXISTS void_reason text;
CREATE TABLE IF NOT EXISTS public.campus_v4_history(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), school_id uuid NOT NULL, school_name text NOT NULL, actor uuid, action text NOT NULL, before_data jsonb, after_data jsonb, created_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.campus_v4_history ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.campus_v4_history FROM PUBLIC,anon,authenticated;
CREATE TABLE IF NOT EXISTS public.campus_v4_professionals(user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, created_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.campus_v4_professionals ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.campus_v4_professionals FROM PUBLIC,anon,authenticated;
INSERT INTO public.campus_v4_professionals(user_id) SELECT owner_id FROM public.campus_schools UNION SELECT user_id FROM public.campus_staff UNION SELECT applicant_id FROM public.campus_school_requests WHERE applicant_id IS NOT NULL ON CONFLICT DO NOTHING;
CREATE OR REPLACE FUNCTION public.campus_v4_professional(u uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT u IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=u AND role='admin') AND (EXISTS(SELECT 1 FROM public.campus_v4_professionals WHERE user_id=u) OR EXISTS(SELECT 1 FROM auth.users WHERE id=u AND raw_app_meta_data ? 'campus_signup_invite'))
$$;
CREATE OR REPLACE FUNCTION public.campus_v4_mark_professional() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid; BEGIN
 u:=CASE TG_TABLE_NAME WHEN 'campus_schools' THEN (to_jsonb(NEW)->>'owner_id')::uuid WHEN 'campus_staff' THEN (to_jsonb(NEW)->>'user_id')::uuid ELSE (to_jsonb(NEW)->>'applicant_id')::uuid END;
 IF u IS NOT NULL THEN INSERT INTO public.campus_v4_professionals(user_id) VALUES(u) ON CONFLICT DO NOTHING; END IF; RETURN NEW;
END $$;
CREATE TRIGGER campus_v4_owner AFTER INSERT OR UPDATE OF owner_id ON public.campus_schools FOR EACH ROW EXECUTE FUNCTION public.campus_v4_mark_professional();
CREATE TRIGGER campus_v4_staff AFTER INSERT ON public.campus_staff FOR EACH ROW EXECUTE FUNCTION public.campus_v4_mark_professional();
CREATE TRIGGER campus_v4_request AFTER INSERT OR UPDATE OF applicant_id ON public.campus_school_requests FOR EACH ROW EXECUTE FUNCTION public.campus_v4_mark_professional();
CREATE OR REPLACE FUNCTION public.campus_v4_today() RETURNS date LANGUAGE sql STABLE SET search_path='' AS $$ SELECT (now() AT TIME ZONE 'Africa/Casablanca')::date $$;
CREATE OR REPLACE FUNCTION public.campus_v4_status(s uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT jsonb_build_object('state',CASE WHEN NOT c.active OR b.enabled IS FALSE THEN 'suspended' WHEN b.school_id IS NULL THEN 'unconfigured' WHEN public.campus_v4_today()<b.starts_on THEN 'scheduled' WHEN public.campus_v4_today()<=b.ends_on THEN CASE WHEN b.ends_on-public.campus_v4_today()<=30 THEN 'warning' ELSE 'active' END WHEN NOT b.trial AND public.campus_v4_today()<=b.ends_on+30 THEN 'grace' ELSE 'expired' END,'days_left',b.ends_on-public.campus_v4_today(),'grace_left',CASE WHEN NOT b.trial THEN greatest(0,b.ends_on+30-public.campus_v4_today()) ELSE 0 END,'trial',coalesce(b.trial,false)) FROM public.campus_schools c LEFT JOIN public.campus_subscriptions b ON b.school_id=c.id WHERE c.id=s
$$;
CREATE OR REPLACE FUNCTION public.campus_contract_active(s uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$ SELECT coalesce(public.campus_v4_status(s)->>'state' IN ('active','warning','grace'),false) $$;
-- Existing student_limit retained solely for old schema compatibility; no enrollment cap.
UPDATE public.campus_subscriptions SET student_limit=2147483647;
CREATE OR REPLACE FUNCTION public.campus_capacity_guard() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF TG_OP='UPDATE' THEN
 IF NEW.school_id<>OLD.school_id THEN RAISE EXCEPTION 'École immuable'; END IF;
 IF NEW.class_id IS DISTINCT FROM OLD.class_id OR NEW.user_id IS DISTINCT FROM OLD.user_id OR NEW.active IS DISTINCT FROM OLD.active THEN NEW.cohort_since:=now(); END IF;
 END IF;
 IF NEW.user_id IS NOT NULL AND public.campus_v4_professional(NEW.user_id) AND (TG_OP='INSERT' OR NEW.user_id IS DISTINCT FROM OLD.user_id) THEN RAISE EXCEPTION 'Compte professionnel non éligible comme étudiant'; END IF;
 PERFORM 1 FROM public.campus_schools WHERE id=NEW.school_id FOR UPDATE;
 RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.campus_v4_sync(s uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE lim integer; avail integer; BEGIN
 PERFORM 1 FROM public.campus_schools WHERE id=s FOR UPDATE;
 IF NOT FOUND THEN RETURN; END IF;
 UPDATE public.campus_pro_licenses l SET revoked_at=now() WHERE l.school_id=s AND l.revoked_at IS NULL AND NOT EXISTS(SELECT 1 FROM public.campus_students x WHERE x.school_id=s AND x.id=l.student_id AND x.active AND x.user_id IS NOT NULL AND NOT public.campus_v4_professional(x.user_id));
 SELECT pro_limit INTO lim FROM public.campus_subscriptions WHERE school_id=s;
 IF NOT FOUND THEN RETURN; END IF;
 UPDATE public.campus_pro_licenses SET revoked_at=now() WHERE school_id=s AND revoked_at IS NULL AND student_id IN (SELECT student_id FROM public.campus_pro_licenses WHERE school_id=s AND revoked_at IS NULL ORDER BY assigned_at,student_id OFFSET lim);
 IF NOT public.campus_contract_active(s) THEN RETURN; END IF;
 SELECT greatest(0,lim-count(*)::integer) INTO avail FROM public.campus_pro_licenses WHERE school_id=s AND revoked_at IS NULL;
 INSERT INTO public.campus_pro_licenses(school_id,student_id,assigned_at,revoked_at,manual_hold)
 SELECT s,x.id,now(),NULL,false FROM public.campus_students x LEFT JOIN public.campus_pro_licenses l ON l.school_id=x.school_id AND l.student_id=x.id WHERE x.school_id=s AND x.active AND x.user_id IS NOT NULL AND NOT public.campus_v4_professional(x.user_id) AND (l.student_id IS NULL OR (l.revoked_at IS NOT NULL AND NOT l.manual_hold)) ORDER BY x.created_at,x.id LIMIT avail
 ON CONFLICT(school_id,student_id) DO UPDATE SET assigned_at=excluded.assigned_at,revoked_at=NULL;
END $$;
CREATE OR REPLACE FUNCTION public.campus_v4_student_sync() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ BEGIN PERFORM public.campus_v4_sync(NEW.school_id); RETURN NEW; END $$;
CREATE TRIGGER campus_v4_student_sync AFTER INSERT OR UPDATE OF user_id,active ON public.campus_students FOR EACH ROW EXECUTE FUNCTION public.campus_v4_student_sync();
CREATE OR REPLACE FUNCTION public.campus_my_license_until() RETURNS date LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT max(b.ends_on+CASE WHEN b.trial THEN 0 ELSE 30 END) FROM public.campus_students x JOIN public.campus_pro_licenses l ON l.school_id=x.school_id AND l.student_id=x.id JOIN public.campus_subscriptions b ON b.school_id=x.school_id WHERE x.user_id=auth.uid() AND x.active AND l.revoked_at IS NULL AND NOT public.campus_v4_professional(auth.uid()) AND public.campus_contract_active(x.school_id)
$$;
CREATE OR REPLACE FUNCTION public.campus_v4_access() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT jsonb_build_object('professional',public.campus_v4_professional(auth.uid()),'affiliated',EXISTS(SELECT 1 FROM public.campus_students x JOIN public.campus_schools s ON s.id=x.school_id WHERE x.user_id=auth.uid() AND x.active AND s.active),'campus_pro',public.campus_my_license_until() IS NOT NULL,'personal_pro',EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND is_pro AND pro_until>now()),'effective_pro',NOT public.campus_v4_professional(auth.uid()) AND (public.campus_my_license_until() IS NOT NULL OR EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND is_pro AND pro_until>now())))
$$;
CREATE OR REPLACE FUNCTION public.campus_v4_is_pro() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$ SELECT coalesce((public.campus_v4_access()->>'effective_pro')::boolean,false) $$;
CREATE OR REPLACE FUNCTION public.campus_v4_professional_ids() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$ BEGIN
 IF auth.uid() IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND role='admin') OR public.admin_my_access() IS NULL THEN RAISE EXCEPTION 'Accès administration requis' USING ERRCODE='42501'; END IF;
 RETURN coalesce((SELECT jsonb_agg(id) FROM public.profiles WHERE role='student' AND public.campus_v4_professional(id)),'[]'); END $$;
CREATE OR REPLACE FUNCTION public.campus_v4_school_status(p_school uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$ BEGIN
 IF auth.uid() IS NULL OR NOT EXISTS(SELECT 1 FROM public.campus_schools c WHERE c.id=p_school AND (c.owner_id=auth.uid() OR EXISTS(SELECT 1 FROM public.campus_staff m WHERE m.school_id=c.id AND m.user_id=auth.uid()))) THEN RAISE EXCEPTION 'Accès Campus refusé' USING ERRCODE='42501'; END IF;
 RETURN public.campus_v4_status(p_school); END $$;
-- Prevent writes after grace even if called directly through old RPCs. Reads remain available.
ALTER FUNCTION public.campus_action(uuid,text,jsonb) RENAME TO campus_v4_action_internal;
REVOKE ALL ON FUNCTION public.campus_v4_action_internal(uuid,text,jsonb) FROM PUBLIC,anon,authenticated;
CREATE FUNCTION public.campus_action(p_school uuid,p_action text,p_data jsonb DEFAULT '{}') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ BEGIN
 PERFORM 1 FROM public.campus_schools WHERE id=p_school FOR UPDATE;
 IF NOT public.campus_contract_active(p_school) THEN RAISE EXCEPTION 'Abonnement Campus non actif. Régularisez votre situation.'; END IF;
 PERFORM public.campus_v4_action_internal(p_school,p_action,p_data); END $$;
ALTER FUNCTION public.campus_respond(uuid,boolean) RENAME TO campus_v4_respond_internal;
REVOKE ALL ON FUNCTION public.campus_v4_respond_internal(uuid,boolean) FROM PUBLIC,anon,authenticated;
CREATE FUNCTION public.campus_respond(p_invite uuid,p_accept boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE s uuid; BEGIN
 SELECT school_id INTO s FROM public.campus_invites WHERE id=p_invite AND email=public.campus_verified_email();
 IF NOT FOUND THEN RAISE EXCEPTION 'Invitation indisponible'; END IF;
 PERFORM 1 FROM public.campus_schools WHERE id=s FOR UPDATE;
 IF p_accept AND NOT public.campus_contract_active(s) THEN RAISE EXCEPTION 'Abonnement Campus non actif'; END IF;
 PERFORM public.campus_v4_respond_internal(p_invite,p_accept); END $$;
-- Financial history is independent of student records. One activation records payment atomically.
CREATE OR REPLACE FUNCTION public.campus_v4_detail(p_school uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE c public.campus_schools%ROWTYPE; b public.campus_subscriptions%ROWTYPE; BEGIN
 IF NOT public.campus_is_platform_owner() THEN RAISE EXCEPTION 'Accès propriétaire principal requis' USING ERRCODE='42501'; END IF;
 SELECT * INTO c FROM public.campus_schools WHERE id=p_school; IF NOT FOUND THEN RAISE EXCEPTION 'Établissement introuvable'; END IF;
 SELECT * INTO b FROM public.campus_subscriptions WHERE school_id=p_school;
 RETURN jsonb_build_object('school',to_jsonb(c),'email',(SELECT email FROM auth.users WHERE id=c.owner_id),'request',(SELECT details FROM public.campus_school_requests WHERE school_id=p_school),'contract',CASE WHEN b.school_id IS NOT NULL THEN to_jsonb(b) END,'status',public.campus_v4_status(p_school),'staff',(SELECT count(*) FROM public.campus_staff WHERE school_id=p_school),'classes',(SELECT count(*) FROM public.campus_classes WHERE school_id=p_school),'students',coalesce((SELECT jsonb_agg(jsonb_build_object('id',x.id,'name',x.name,'active',x.active,'linked',x.user_id IS NOT NULL,'level',k.level,'created_at',x.created_at,'reserved',l.student_id IS NOT NULL,'campus_pro',l.student_id IS NOT NULL AND x.active AND x.user_id IS NOT NULL AND NOT public.campus_v4_professional(x.user_id) AND public.campus_contract_active(p_school),'personal_pro',coalesce(f.is_pro AND f.pro_until>now() AND NOT public.campus_v4_professional(x.user_id),false)) ORDER BY x.created_at) FROM public.campus_students x LEFT JOIN public.campus_classes k ON k.school_id=x.school_id AND k.id=x.class_id LEFT JOIN public.profiles f ON f.id=x.user_id LEFT JOIN public.campus_pro_licenses l ON l.school_id=x.school_id AND l.student_id=x.id AND l.revoked_at IS NULL WHERE x.school_id=p_school),'[]'::jsonb),'payments',coalesce((SELECT jsonb_agg(to_jsonb(p) ORDER BY p.paid_on DESC,p.created_at DESC) FROM public.campus_partner_payments p WHERE school_id=p_school),'[]'::jsonb),'history',coalesce((SELECT jsonb_agg(to_jsonb(h) ORDER BY h.created_at DESC) FROM public.campus_v4_history h WHERE school_id=p_school),'[]'::jsonb),'audit',coalesce((SELECT jsonb_agg(to_jsonb(a) ORDER BY a.at DESC) FROM public.campus_audit a WHERE school_id=p_school),'[]'::jsonb)); END $$;
CREATE OR REPLACE FUNCTION public.campus_v4_admin(p_school uuid,p_action text,p_data jsonb DEFAULT '{}') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE c public.campus_schools%ROWTYPE; b public.campus_subscriptions%ROWTYPE; d integer; q integer; amt numeric; m text; finish date; start_date date; is_trial boolean; old jsonb; new_data jsonb; rid uuid; BEGIN
 IF NOT public.campus_is_platform_owner() THEN RAISE EXCEPTION 'Accès propriétaire principal requis' USING ERRCODE='42501'; END IF;
 SELECT * INTO c FROM public.campus_schools WHERE id=p_school FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Établissement introuvable'; END IF;
 SELECT * INTO b FROM public.campus_subscriptions WHERE school_id=p_school; old:=to_jsonb(b);
 IF p_action IN ('activate','trial') THEN
  IF NOT c.active THEN RAISE EXCEPTION 'Réactivez d’abord l’établissement'; END IF;
  is_trial:=p_action='trial';
  IF is_trial THEN IF c.trial_used OR b.school_id IS NOT NULL OR EXISTS(SELECT 1 FROM public.campus_partner_payments WHERE school_id=p_school) THEN RAISE EXCEPTION 'Essai réservé aux nouveaux établissements sans contrat'; END IF; d:=30;q:=10;amt:=0;m:='other';
  ELSE d:=(p_data->>'days')::integer;q:=(p_data->>'quota')::integer;amt:=(p_data->>'price')::numeric;m:=p_data->>'method'; END IF;
  IF d IS NULL OR d NOT BETWEEN 1 AND 3650 OR q IS NULL OR q NOT BETWEEN 0 AND 100000 OR amt IS NULL OR amt<0 OR amt='NaN'::numeric OR m IS NULL OR m NOT IN ('cash','transfer','cheque','card','other') THEN RAISE EXCEPTION 'Pack invalide'; END IF;
  IF NOT is_trial AND amt>0 AND coalesce((p_data->>'received')::boolean,false) IS NOT TRUE THEN RAISE EXCEPTION 'Confirmez la réception effective du paiement'; END IF;
  -- Request UUID prevents accidental duplicate encashment on retry.
  rid:=(p_data->>'request_id')::uuid; IF rid IS NULL THEN RAISE EXCEPTION 'Référence opération requise'; END IF;
  IF EXISTS(SELECT 1 FROM public.campus_v4_history WHERE id=rid AND school_id=p_school) THEN RETURN public.campus_v4_detail(p_school); END IF;
  start_date:=CASE WHEN b.school_id IS NOT NULL AND b.enabled AND b.ends_on>=public.campus_v4_today() AND b.starts_on<=public.campus_v4_today() THEN b.starts_on ELSE public.campus_v4_today() END;
  finish:=greatest(public.campus_v4_today()-1,CASE WHEN b.enabled AND b.starts_on<=public.campus_v4_today() THEN b.ends_on ELSE NULL END)+d;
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
CREATE OR REPLACE FUNCTION public.campus_v4_finance() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$ BEGIN
 IF NOT public.campus_is_platform_owner() THEN RAISE EXCEPTION 'Accès propriétaire principal requis' USING ERRCODE='42501'; END IF;
 RETURN coalesce((SELECT jsonb_agg(to_jsonb(p)||jsonb_build_object('school_name',s.name) ORDER BY p.paid_on DESC,p.created_at DESC) FROM public.campus_partner_payments p JOIN public.campus_schools s ON s.id=p.school_id),'[]'); END $$;

CREATE OR REPLACE FUNCTION public.campus_v3_platform(p_action text DEFAULT 'list',p_data jsonb DEFAULT '{}') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r public.campus_school_requests%ROWTYPE; s uuid; tok text; em text; BEGIN
 IF NOT public.campus_is_platform_owner() THEN RAISE EXCEPTION 'Accès propriétaire principal requis' USING ERRCODE='42501'; END IF;
 IF p_action='create' THEN
  em:=lower(btrim(p_data->>'email'));
  IF em IS NULL OR length(em)>254 OR em !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' THEN RAISE EXCEPTION 'E-mail invalide'; END IF;
  tok:=replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-','');
  INSERT INTO public.campus_school_requests(token_hash,invited_email,created_by) VALUES(pg_catalog.sha256(pg_catalog.convert_to(tok,'UTF8')),em,auth.uid());
  RETURN jsonb_build_object('token',tok);
 ELSIF p_action IN ('approve','refuse','revoke','welcome_info','welcome_sent') THEN
  SELECT * INTO r FROM public.campus_school_requests WHERE id=(p_data->>'id')::uuid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Demande introuvable'; END IF;
  IF p_action='approve' THEN
   IF r.state<>'pending' OR r.applicant_id IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=r.applicant_id AND lower(email)=r.invited_email AND email_confirmed_at IS NOT NULL) THEN RAISE EXCEPTION 'Demande non valide'; END IF;
   INSERT INTO public.campus_schools(name,owner_id,theme) VALUES(r.details->>'name',r.applicant_id,'emerald') RETURNING id INTO s;
   -- Contract and school creation are atomic. Any invalid quota rolls everything back.
   -- V4.4: contract is activated separately from approval.
   UPDATE public.campus_school_requests SET state='approved',school_id=s,reviewed_at=now(),reviewed_by=auth.uid() WHERE id=r.id;
   INSERT INTO public.campus_audit(school_id,actor,action,target) VALUES(s,auth.uid(),'v3_approve_school',s);
  ELSIF p_action IN ('refuse','revoke') THEN
   IF (p_action='refuse' AND r.state<>'pending') OR (p_action='revoke' AND r.state<>'invited') THEN RAISE EXCEPTION 'Action indisponible'; END IF;
   UPDATE public.campus_school_requests SET state=CASE WHEN p_action='refuse' THEN 'refused' ELSE 'revoked' END,reviewed_at=now(),reviewed_by=auth.uid() WHERE id=r.id;
  ELSE
   IF r.state<>'approved' THEN RAISE EXCEPTION 'École non approuvée'; END IF;
   IF p_action='welcome_info' THEN
    RETURN jsonb_build_object('email',r.invited_email,'name',r.details->>'name','owner_name',r.details->>'owner_name','sent',r.welcome_sent_at IS NOT NULL);
   END IF;
   IF length(coalesce(p_data->>'provider_id','')) NOT BETWEEN 1 AND 200 THEN RAISE EXCEPTION 'Identifiant envoi invalide'; END IF;
   UPDATE public.campus_school_requests SET welcome_sent_at=coalesce(welcome_sent_at,now()),welcome_provider_id=coalesce(welcome_provider_id,p_data->>'provider_id') WHERE id=r.id;
  END IF;
 ELSIF p_action<>'list' THEN RAISE EXCEPTION 'Action inconnue'; END IF;
 RETURN coalesce((SELECT jsonb_agg(to_jsonb(x)-'token_hash' ORDER BY x.created_at DESC) FROM public.campus_school_requests x),'[]');
END $$;
CREATE OR REPLACE FUNCTION public.campus_v2_platform(p_school uuid,p_action text DEFAULT 'get',p_data jsonb DEFAULT '{}') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE n integer; q integer; BEGIN
 IF NOT public.campus_is_platform_owner() THEN RAISE EXCEPTION 'Accès propriétaire principal requis' USING ERRCODE='42501'; END IF;
 PERFORM 1 FROM public.campus_schools WHERE id=p_school FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'École introuvable'; END IF;
 IF p_action<>'get' THEN RAISE EXCEPTION 'Utilisez la fiche établissement V4.4 pour activer ou enregistrer un contrat'; END IF;
 RETURN jsonb_build_object('contract',(SELECT to_jsonb(b) FROM public.campus_subscriptions b WHERE school_id=p_school),'active',public.campus_contract_active(p_school),'students',(SELECT count(*) FROM public.campus_students WHERE school_id=p_school AND active),'used',(SELECT count(*) FROM public.campus_pro_licenses WHERE school_id=p_school AND revoked_at IS NULL),'payments',coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY paid_on DESC,created_at DESC) FROM public.campus_partner_payments x WHERE school_id=p_school),'[]'));
END $$;
CREATE OR REPLACE FUNCTION public.campus_v2_school(p_school uuid,p_action text DEFAULT 'get',p_data jsonb DEFAULT '{}') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE c public.campus_schools%ROWTYPE; t uuid; lim integer; BEGIN
 SELECT * INTO c FROM public.campus_schools WHERE id=p_school AND active FOR UPDATE;
 IF auth.uid() IS NULL OR NOT FOUND OR c.owner_id<>auth.uid() THEN RAISE EXCEPTION 'Réservé au propriétaire de cette école' USING ERRCODE='42501'; END IF;
 IF p_action<>'get' AND NOT public.campus_contract_active(p_school) THEN RAISE EXCEPTION 'Abonnement Campus non actif'; END IF;
 IF p_action='assign' THEN
  IF NOT public.campus_contract_active(p_school) THEN RAISE EXCEPTION 'Contrat non actif'; END IF;
  t:=(p_data->>'student_id')::uuid;
  IF NOT EXISTS(SELECT 1 FROM public.campus_students WHERE school_id=p_school AND id=t AND user_id IS NOT NULL AND active AND NOT public.campus_v4_professional(user_id)) THEN RAISE EXCEPTION 'Compte étudiant associé et actif requis'; END IF;
  IF EXISTS(SELECT 1 FROM public.campus_pro_licenses WHERE school_id=p_school AND student_id=t AND revoked_at IS NULL) THEN RAISE EXCEPTION 'Place déjà attribuée'; END IF;
  SELECT pro_limit INTO lim FROM public.campus_subscriptions WHERE school_id=p_school;
  IF (SELECT count(*) FROM public.campus_pro_licenses WHERE school_id=p_school AND revoked_at IS NULL)>=lim THEN RAISE EXCEPTION 'Quota PRO atteint'; END IF;
  INSERT INTO public.campus_pro_licenses(school_id,student_id) VALUES(p_school,t) ON CONFLICT(school_id,student_id) DO UPDATE SET assigned_at=now(),revoked_at=NULL,manual_hold=false;
 ELSIF p_action='revoke' THEN
  t:=(p_data->>'student_id')::uuid; UPDATE public.campus_pro_licenses SET revoked_at=now(),manual_hold=true WHERE school_id=p_school AND student_id=t AND revoked_at IS NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'Place indisponible'; END IF;
 ELSIF p_action='logo' THEN
  UPDATE public.campus_schools SET logo_png=nullif(p_data->>'logo','') WHERE id=p_school;
 ELSIF p_action<>'get' THEN RAISE EXCEPTION 'Action inconnue'; END IF;
 IF p_action IN ('assign','revoke') THEN PERFORM public.campus_v4_sync(p_school); END IF;
 IF p_action<>'get' THEN INSERT INTO public.campus_audit(school_id,actor,action,target) VALUES(p_school,auth.uid(),'v2_'||p_action,coalesce(t,p_school)); END IF;
 RETURN jsonb_build_object('school',c.name,'theme',c.theme,'logo',(SELECT logo_png FROM public.campus_schools WHERE id=p_school),'contract',(SELECT to_jsonb(b) FROM public.campus_subscriptions b WHERE school_id=p_school),'active',public.campus_contract_active(p_school),'used',(SELECT count(*) FROM public.campus_pro_licenses WHERE school_id=p_school AND revoked_at IS NULL),'students',coalesce((SELECT jsonb_agg(jsonb_build_object('id',x.id,'name',x.name,'linked',x.user_id IS NOT NULL,'active',x.active,'reserved',l.student_id IS NOT NULL) ORDER BY x.name) FROM public.campus_students x LEFT JOIN public.campus_pro_licenses l ON l.school_id=x.school_id AND l.student_id=x.id AND l.revoked_at IS NULL WHERE x.school_id=p_school),'[]'));
END $$;

CREATE OR REPLACE FUNCTION public.campus_v4_school_changed() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ BEGIN IF NEW.active THEN PERFORM public.campus_v4_sync(NEW.id); END IF; RETURN NEW; END $$;
CREATE TRIGGER campus_v4_school_changed AFTER UPDATE OF active ON public.campus_schools FOR EACH ROW EXECUTE FUNCTION public.campus_v4_school_changed();
-- Legacy accounts and records: backfill only available places, retain all existing payments.
DO $$ DECLARE s uuid; BEGIN FOR s IN SELECT id FROM public.campus_schools LOOP PERFORM public.campus_v4_sync(s); END LOOP; END $$;
-- Professional restriction for directly accessed student tables where present. Existing policies remain intact.
CREATE OR REPLACE FUNCTION public.campus_v4_student_allowed() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$ SELECT auth.uid() IS NOT NULL AND NOT public.campus_v4_professional(auth.uid()) $$;
DO $$ DECLARE t text; BEGIN FOREACH t IN ARRAY ARRAY['grammar_attempts','grammar_ubung_attempts','grammar_exercise_attempts','grammar_progress','student_presence','league_members'] LOOP
 IF EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relname=t AND c.relrowsecurity) THEN
 EXECUTE format('CREATE POLICY campus_v4_no_professional ON public.%I AS RESTRICTIVE FOR ALL TO authenticated USING (public.campus_v4_student_allowed()) WITH CHECK (public.campus_v4_student_allowed())',t);
 END IF; END LOOP; END $$;
-- Hide professional accounts from the general league without deleting their points.
UPDATE public.league_members SET participating=false WHERE public.campus_v4_professional(student_id);
-- Restrict internal helpers; only checked entrypoints exposed.
REVOKE ALL ON FUNCTION public.campus_v4_professional(uuid),public.campus_v4_mark_professional(),public.campus_v4_status(uuid),public.campus_v4_today(),public.campus_v4_sync(uuid),public.campus_v4_student_sync(),public.campus_v4_school_changed() FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.campus_v4_access(),public.campus_v4_is_pro(),public.campus_v4_student_allowed(),public.campus_v4_professional_ids(),public.campus_v4_school_status(uuid),public.campus_v4_detail(uuid),public.campus_v4_admin(uuid,text,jsonb),public.campus_v4_finance(),public.campus_action(uuid,text,jsonb),public.campus_respond(uuid,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.campus_v4_access(),public.campus_v4_is_pro(),public.campus_v4_student_allowed(),public.campus_v4_professional_ids(),public.campus_v4_school_status(uuid),public.campus_v4_detail(uuid),public.campus_v4_admin(uuid,text,jsonb),public.campus_v4_finance(),public.campus_action(uuid,text,jsonb),public.campus_respond(uuid,boolean) TO authenticated;
CREATE OR REPLACE FUNCTION public.campus_v4_directory() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$ BEGIN
 IF NOT public.campus_is_platform_owner() THEN RAISE EXCEPTION 'Accès propriétaire principal requis' USING ERRCODE='42501'; END IF;
 RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id',s.id,'name',s.name,'status',public.campus_v4_status(s.id),'quota',coalesce(b.pro_limit,0),'used',(SELECT count(*) FROM public.campus_pro_licenses l WHERE l.school_id=s.id AND l.revoked_at IS NULL),'students',(SELECT count(*) FROM public.campus_students x WHERE x.school_id=s.id AND x.active)) ORDER BY s.name) FROM public.campus_schools s LEFT JOIN public.campus_subscriptions b ON b.school_id=s.id),'[]'::jsonb); END $$;
REVOKE ALL ON FUNCTION public.campus_v4_directory() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.campus_v4_directory() TO authenticated;
-- Prevent professional accounts joining the student League via a direct legacy RPC.
CREATE FUNCTION public.campus_v4_league_guard() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ BEGIN IF public.campus_v4_professional(NEW.student_id) THEN NEW.participating:=false; END IF; RETURN NEW; END $$;
CREATE TRIGGER campus_v4_league_guard BEFORE INSERT OR UPDATE ON public.league_members FOR EACH ROW EXECUTE FUNCTION public.campus_v4_league_guard();
REVOKE ALL ON FUNCTION public.campus_v4_league_guard() FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION public.campus_v4_mark_professional() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid; s uuid; BEGIN
 u:=CASE TG_TABLE_NAME WHEN 'campus_schools' THEN (to_jsonb(NEW)->>'owner_id')::uuid WHEN 'campus_staff' THEN (to_jsonb(NEW)->>'user_id')::uuid ELSE (to_jsonb(NEW)->>'applicant_id')::uuid END;
 IF u IS NOT NULL THEN INSERT INTO public.campus_v4_professionals(user_id) VALUES(u) ON CONFLICT DO NOTHING; IF public.campus_v4_professional(u) THEN UPDATE public.league_members SET participating=false WHERE student_id=u; FOR s IN SELECT school_id FROM public.campus_students WHERE user_id=u LOOP PERFORM public.campus_v4_sync(s); END LOOP; END IF; END IF; RETURN NEW;
END $$;
-- No notifications/actions that mutate school data after grace.
CREATE OR REPLACE FUNCTION public.campus_require(s uuid,p text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ BEGIN
 IF auth.uid() IS NULL OR NOT (p=ANY(public.campus_permissions(s))) THEN RAISE EXCEPTION 'Accès Campus non autorisé' USING ERRCODE='42501'; END IF;
 IF NOT public.campus_contract_active(s) THEN RAISE EXCEPTION 'Abonnement Campus non actif. Régularisez votre situation.'; END IF;
END $$;
-- Ensure existing contract snapshot is available in the commercial history, without fabricating an old payment.
INSERT INTO public.campus_v4_history(school_id,school_name,action,after_data) SELECT b.school_id,c.name,'import_contract_snapshot',to_jsonb(b) FROM public.campus_subscriptions b JOIN public.campus_schools c ON c.id=b.school_id;


-- Licence history (including automatic assignments and returns).
CREATE OR REPLACE FUNCTION public.campus_v4_license_history() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ BEGIN
 IF TG_OP='UPDATE' AND NEW.revoked_at IS NOT DISTINCT FROM OLD.revoked_at AND NEW.manual_hold IS NOT DISTINCT FROM OLD.manual_hold THEN RETURN NEW; END IF;
 INSERT INTO public.campus_v4_history(school_id,school_name,actor,action,before_data,after_data) SELECT NEW.school_id,c.name,auth.uid(),CASE WHEN NEW.revoked_at IS NULL THEN 'license_assign' ELSE 'license_revoke' END,CASE WHEN TG_OP='UPDATE' THEN to_jsonb(OLD) ELSE NULL END,to_jsonb(NEW) FROM public.campus_schools c WHERE c.id=NEW.school_id;
 RETURN NEW;
END $$;
CREATE TRIGGER campus_v4_license_history AFTER INSERT OR UPDATE ON public.campus_pro_licenses FOR EACH ROW EXECUTE FUNCTION public.campus_v4_license_history();
REVOKE ALL ON FUNCTION public.campus_v4_license_history() FROM PUBLIC,anon,authenticated;
-- Activity is based on last recorded student presence, not a claimed login history.
CREATE OR REPLACE FUNCTION public.campus_v4_activity(p_school uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$ BEGIN
 IF NOT public.campus_is_platform_owner() THEN RAISE EXCEPTION 'Accès propriétaire principal requis' USING ERRCODE='42501'; END IF;
 RETURN jsonb_build_object('active7',(SELECT count(DISTINCT x.user_id) FROM public.campus_students x JOIN public.student_presence p ON p.user_id=x.user_id WHERE x.school_id=p_school AND x.active AND NOT public.campus_v4_professional(x.user_id) AND p.last_seen_at>=now()-interval '7 days'),'active30',(SELECT count(DISTINCT x.user_id) FROM public.campus_students x JOIN public.student_presence p ON p.user_id=x.user_id WHERE x.school_id=p_school AND x.active AND NOT public.campus_v4_professional(x.user_id) AND p.last_seen_at>=now()-interval '30 days'),'last_seen',(SELECT max(p.last_seen_at) FROM public.campus_students x JOIN public.student_presence p ON p.user_id=x.user_id WHERE x.school_id=p_school AND x.active),'xp_mean',(SELECT coalesce(round(avg(t.xp),1),0) FROM (SELECT x.user_id,10*(SELECT count(*) FROM (SELECT a.chapter_id,a.exercise_set_id FROM public.grammar_exercise_attempts a WHERE a.student_id=x.user_id AND a.score>=80 AND a.total_questions>0 GROUP BY a.chapter_id,a.exercise_set_id) z) AS xp FROM public.campus_students x WHERE x.school_id=p_school AND x.active AND x.user_id IS NOT NULL AND NOT public.campus_v4_professional(x.user_id)) t)); END $$;
REVOKE ALL ON FUNCTION public.campus_v4_activity(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.campus_v4_activity(uuid) TO authenticated;
CREATE OR REPLACE FUNCTION public.campus_v4_totals() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$ BEGIN
 IF NOT public.campus_is_platform_owner() THEN RAISE EXCEPTION 'Accès propriétaire principal requis' USING ERRCODE='42501'; END IF;
 RETURN jsonb_build_object('campus',coalesce((SELECT sum(amount) FROM public.campus_partner_payments WHERE voided_at IS NULL),0),'individual',coalesce((SELECT sum(amount_dh) FROM public.pro_payments WHERE cancelled_at IS NULL),0)); END $$;
REVOKE ALL ON FUNCTION public.campus_v4_totals() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.campus_v4_totals() TO authenticated;

CREATE TABLE public.campus_v4_documents(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),school_id uuid NOT NULL,school_name text NOT NULL,name text NOT NULL CHECK(length(name) BETWEEN 1 AND 150),content bytea NOT NULL CHECK(octet_length(content) BETWEEN 5 AND 2097152),created_by uuid NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),archived_at timestamptz);
ALTER TABLE public.campus_v4_documents ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.campus_v4_documents FROM PUBLIC,anon,authenticated;
CREATE FUNCTION public.campus_v4_documents_action(p_school uuid,p_action text DEFAULT 'list',p_data jsonb DEFAULT '{}') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE n text; b bytea; doc uuid; school_name_value text; BEGIN
 IF NOT public.campus_is_platform_owner() THEN RAISE EXCEPTION 'Accès propriétaire principal requis' USING ERRCODE='42501'; END IF;
 SELECT name INTO school_name_value FROM public.campus_schools WHERE id=p_school;
 IF NOT FOUND THEN RAISE EXCEPTION 'Établissement introuvable'; END IF;
 IF p_action='upload' THEN
  n:=btrim(p_data->>'name'); IF length(coalesce(n,'')) NOT BETWEEN 1 AND 150 OR length(coalesce(p_data->>'base64',''))>2796204 THEN RAISE EXCEPTION 'Document invalide (PDF 2 Mo maximum)'; END IF;
  b:=decode(p_data->>'base64','base64'); IF b IS NULL OR octet_length(b)>2097152 OR substring(b from 1 for 5)<>decode('255044462d','hex') THEN RAISE EXCEPTION 'PDF invalide'; END IF;
  INSERT INTO public.campus_v4_documents(school_id,school_name,name,content,created_by) VALUES(p_school,school_name_value,n,b,auth.uid()) RETURNING id INTO doc;
  INSERT INTO public.campus_v4_history(school_id,school_name,actor,action,after_data) VALUES(p_school,school_name_value,auth.uid(),'document_upload',jsonb_build_object('id',doc,'name',n));
 ELSIF p_action='download' THEN
  SELECT name,content INTO n,b FROM public.campus_v4_documents WHERE school_id=p_school AND id=(p_data->>'id')::uuid;
  IF NOT FOUND THEN RAISE EXCEPTION 'Document introuvable'; END IF;
  RETURN jsonb_build_object('name',n,'base64',encode(b,'base64'));
 ELSIF p_action='archive' THEN
  UPDATE public.campus_v4_documents SET archived_at=now() WHERE school_id=p_school AND id=(p_data->>'id')::uuid AND archived_at IS NULL RETURNING id,name INTO doc,n;
  IF NOT FOUND THEN RAISE EXCEPTION 'Document indisponible'; END IF;
  INSERT INTO public.campus_v4_history(school_id,school_name,actor,action,after_data) VALUES(p_school,school_name_value,auth.uid(),'document_archive',jsonb_build_object('id',doc,'name',n));
 ELSIF p_action<>'list' THEN RAISE EXCEPTION 'Action inconnue'; END IF;
 RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id',d.id,'name',d.name,'size',octet_length(d.content),'created_at',d.created_at,'archived_at',d.archived_at) ORDER BY d.created_at DESC) FROM public.campus_v4_documents d WHERE d.school_id=p_school),'[]'::jsonb);
END $$;
REVOKE ALL ON FUNCTION public.campus_v4_documents_action(uuid,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.campus_v4_documents_action(uuid,text,jsonb) TO authenticated;
-- Keep documents accessible: existing deletion is refused for schools with archived or active contracts/documents.
CREATE FUNCTION public.campus_v4_guard_school_delete() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ BEGIN
 IF EXISTS(SELECT 1 FROM public.campus_v4_documents WHERE school_id=OLD.id) THEN RAISE EXCEPTION 'Conservez cet établissement suspendu : documents contractuels archivés.'; END IF; RETURN OLD;
END $$;
CREATE TRIGGER campus_v4_guard_school_delete BEFORE DELETE ON public.campus_schools FOR EACH ROW EXECUTE FUNCTION public.campus_v4_guard_school_delete();
REVOKE ALL ON FUNCTION public.campus_v4_guard_school_delete() FROM PUBLIC,anon,authenticated;

CREATE FUNCTION public.campus_v4_network() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$ BEGIN
 IF NOT public.campus_is_platform_owner() THEN RAISE EXCEPTION 'Accès propriétaire principal requis' USING ERRCODE='42501'; END IF;
 RETURN jsonb_build_object('schools',public.campus_v4_directory(),'renewals',(SELECT count(*) FROM public.campus_v4_history WHERE action='activate' AND before_data IS NOT NULL AND (before_data->>'price')::numeric>0 AND (after_data->>'price')::numeric>0),'paid_schools',(SELECT count(DISTINCT school_id) FROM public.campus_v4_history WHERE action='activate' AND (after_data->>'price')::numeric>0)); END $$;
REVOKE ALL ON FUNCTION public.campus_v4_network() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.campus_v4_network() TO authenticated;
COMMIT;
