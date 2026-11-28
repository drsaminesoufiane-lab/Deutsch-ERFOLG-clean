BEGIN;
ALTER TABLE public.campus_classes ADD COLUMN IF NOT EXISTS room text NOT NULL DEFAULT '', ADD COLUMN IF NOT EXISTS starts_at time, ADD COLUMN IF NOT EXISTS ends_at time;
CREATE TABLE IF NOT EXISTS public.campus_monthly_plans (
 school_id uuid NOT NULL, student_id uuid NOT NULL, effective_month date NOT NULL, first_due date NOT NULL, amount numeric(12,2) NOT NULL CHECK(amount>0 AND amount<>'NaN'::numeric),
 PRIMARY KEY(school_id,student_id,effective_month), FOREIGN KEY(school_id,student_id) REFERENCES public.campus_students(school_id,id), CHECK(extract(day from effective_month)=1), CHECK(effective_month>=date_trunc('month',first_due)::date));
CREATE TABLE IF NOT EXISTS public.campus_monthly_receipts (
 school_id uuid NOT NULL, student_id uuid NOT NULL, month date NOT NULL, due_date date NOT NULL, amount numeric(12,2) NOT NULL CHECK(amount>0), paid_at timestamptz NOT NULL DEFAULT now(), actor uuid NOT NULL REFERENCES auth.users(id), voided_at timestamptz,
 PRIMARY KEY(school_id,student_id,month), FOREIGN KEY(school_id,student_id) REFERENCES public.campus_students(school_id,id));
ALTER TABLE public.campus_monthly_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campus_monthly_receipts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.campus_monthly_plans,public.campus_monthly_receipts FROM PUBLIC,anon,authenticated;
-- One row per student and month; clamp 29/30/31 to last calendar day.
CREATE OR REPLACE FUNCTION public.campus_v45_rows(s uuid,m date) RETURNS TABLE(student_id uuid,name text,active boolean,amount numeric,due_date date,paid_at timestamptz,status text,first_due date) LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT x.id,x.name,x.active,coalesce(r.amount,p.amount),coalesce(r.due_date,d.due),r.paid_at,
 CASE WHEN r.paid_at IS NOT NULL THEN 'paid' WHEN NOT x.active THEN 'inactive' WHEN p.amount IS NULL THEN 'unconfigured' WHEN d.due<public.campus_v4_today() THEN 'late' ELSE 'pending' END,p.first_due
 FROM public.campus_students x
 LEFT JOIN LATERAL (SELECT y.* FROM public.campus_monthly_plans y WHERE y.school_id=s AND y.student_id=x.id AND y.effective_month<=m ORDER BY y.effective_month DESC LIMIT 1) p ON true
 LEFT JOIN LATERAL (SELECT m+(least(extract(day from p.first_due)::int,extract(day from (m+interval '1 month -1 day'))::int)-1) AS due WHERE p.first_due IS NOT NULL) d ON true
 LEFT JOIN public.campus_monthly_receipts r ON r.school_id=s AND r.student_id=x.id AND r.month=m AND r.voided_at IS NULL
 WHERE x.school_id=s AND (x.active OR r.paid_at IS NOT NULL);
$$;
CREATE OR REPLACE FUNCTION public.campus_v45_month(p_school uuid,p_month date) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$ BEGIN
 IF auth.uid() IS NULL OR NOT ('finance'=ANY(public.campus_permissions(p_school))) THEN RAISE EXCEPTION 'Accès finances requis' USING ERRCODE='42501'; END IF;
 IF p_month IS NULL OR extract(day from p_month)<>1 OR p_month<date '2000-01-01' OR p_month>date_trunc('month',public.campus_v4_today())::date+interval '1 year' THEN RAISE EXCEPTION 'Mois invalide'; END IF;
 RETURN coalesce((SELECT jsonb_agg(to_jsonb(r) ORDER BY r.name) FROM public.campus_v45_rows(p_school,p_month) r),'[]'); END $$;
CREATE OR REPLACE FUNCTION public.campus_v45_identity(p_school uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$ BEGIN
 IF auth.uid() IS NULL OR NOT EXISTS(SELECT 1 FROM public.campus_schools s WHERE s.id=p_school AND s.active AND (s.owner_id=auth.uid() OR EXISTS(SELECT 1 FROM public.campus_staff m WHERE m.school_id=s.id AND m.user_id=auth.uid()))) THEN RAISE EXCEPTION 'Accès refusé' USING ERRCODE='42501'; END IF;
 RETURN (SELECT jsonb_build_object('name',coalesce(nullif(p.full_name,''),u.email),'role',CASE WHEN s.owner_id=u.id THEN 'Directeur / Propriétaire' ELSE m.role_name END) FROM auth.users u JOIN public.campus_schools s ON s.id=p_school LEFT JOIN public.profiles p ON p.id=u.id LEFT JOIN public.campus_staff m ON m.school_id=s.id AND m.user_id=u.id WHERE u.id=auth.uid()); END $$;
CREATE OR REPLACE FUNCTION public.campus_v45_action(p_school uuid,p_action text,p_data jsonb DEFAULT '{}') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE t uuid; m date; f date; a numeric; r record; st time; en time; nm text; lvl text; room_name text; teacher uuid; BEGIN
 PERFORM 1 FROM public.campus_schools WHERE id=p_school FOR UPDATE;
 IF p_action='remove' THEN
  IF auth.uid() IS NULL OR NOT ('students'=ANY(public.campus_permissions(p_school))) THEN RAISE EXCEPTION 'Accès dossiers requis' USING ERRCODE='42501'; END IF;
  t:=(p_data->>'id')::uuid;
  UPDATE public.campus_invites SET status='revoked' WHERE school_id=p_school AND kind='student' AND status='pending' AND (student_id=t OR email IN (SELECT lower(email) FROM public.campus_students WHERE school_id=p_school AND id=t));
  UPDATE public.campus_students SET active=false,class_id=NULL WHERE school_id=p_school AND id=t AND active;
  IF NOT FOUND THEN RAISE EXCEPTION 'Dossier actif introuvable'; END IF;
  PERFORM public.campus_v4_sync(p_school);
 ELSIF p_action IN ('class_add','class_update') THEN
  PERFORM public.campus_require(p_school,'classes');
  st:=nullif(p_data->>'starts_at','')::time; en:=nullif(p_data->>'ends_at','')::time;
  IF (st IS NULL)<>(en IS NULL) OR (st IS NOT NULL AND en<=st) THEN RAISE EXCEPTION 'Choisir une heure de fin après le début'; END IF;
  nm:=btrim(p_data->>'name');lvl:=p_data->>'level';room_name:=left(coalesce(p_data->>'room',''),120);teacher:=nullif(p_data->>'teacher_id','')::uuid;
  IF p_action='class_add' THEN INSERT INTO public.campus_classes(school_id,name,level,teacher_id,room,starts_at,ends_at,schedule) VALUES(p_school,nm,lvl,teacher,room_name,st,en,coalesce(to_char(st,'HH24:MI')||' – '||to_char(en,'HH24:MI'),'')) RETURNING id INTO t;
  ELSE t:=(p_data->>'id')::uuid; UPDATE public.campus_classes SET name=nm,level=lvl,teacher_id=teacher,room=room_name,starts_at=st,ends_at=en,schedule=coalesce(to_char(st,'HH24:MI')||' – '||to_char(en,'HH24:MI'),schedule) WHERE school_id=p_school AND id=t; IF NOT FOUND THEN RAISE EXCEPTION 'Classe introuvable'; END IF; END IF;
 ELSIF p_action IN ('plan','paid','unpay') THEN
  PERFORM public.campus_require(p_school,'finance');t:=(p_data->>'id')::uuid;
  IF NOT EXISTS(SELECT 1 FROM public.campus_students WHERE id=t AND school_id=p_school AND active) THEN RAISE EXCEPTION 'Étudiant actif introuvable'; END IF;
  IF p_action='plan' THEN
   f:=(p_data->>'first_due')::date;a:=(p_data->>'amount')::numeric;
   IF f IS NULL OR f<public.campus_v4_today()-366 OR f>public.campus_v4_today()+366 OR a IS NULL OR a<=0 OR a='NaN'::numeric THEN RAISE EXCEPTION 'Date ou montant invalide'; END IF;
   m:=date_trunc('month',f)::date;
   IF EXISTS(SELECT 1 FROM public.campus_monthly_plans WHERE school_id=p_school AND student_id=t) AND m<date_trunc('month',public.campus_v4_today())::date THEN RAISE EXCEPTION 'Modification possible à partir du mois courant'; END IF;
   INSERT INTO public.campus_monthly_plans VALUES(p_school,t,m,f,a) ON CONFLICT(school_id,student_id,effective_month) DO UPDATE SET first_due=excluded.first_due,amount=excluded.amount;
  ELSE
   m:=(p_data->>'month')::date;
   IF m IS NULL OR extract(day from m)<>1 OR m>date_trunc('month',public.campus_v4_today())::date THEN RAISE EXCEPTION 'Mois invalide ou futur'; END IF;
   IF p_action='paid' THEN
    SELECT * INTO r FROM public.campus_v45_rows(p_school,m) WHERE student_id=t;
    IF r.amount IS NULL OR r.due_date IS NULL THEN RAISE EXCEPTION 'Configurer la mensualité avant paiement'; END IF;
    INSERT INTO public.campus_monthly_receipts(school_id,student_id,month,due_date,amount,actor) VALUES(p_school,t,m,r.due_date,r.amount,auth.uid()) ON CONFLICT(school_id,student_id,month) DO UPDATE SET paid_at=now(),actor=auth.uid(),voided_at=NULL,amount=excluded.amount,due_date=excluded.due_date WHERE campus_monthly_receipts.voided_at IS NOT NULL;
   ELSE
    UPDATE public.campus_monthly_receipts SET voided_at=now() WHERE school_id=p_school AND student_id=t AND month=m AND voided_at IS NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'Paiement introuvable'; END IF;
   END IF;
  END IF;
 ELSE RAISE EXCEPTION 'Action inconnue'; END IF;
 INSERT INTO public.campus_audit(school_id,actor,action,target) VALUES(p_school,auth.uid(),'v45_'||p_action,t);
END $$;
-- Reminders calculated when opening the student account. No cron or email required.
CREATE OR REPLACE FUNCTION public.campus_v45_reminders() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT coalesce(jsonb_agg(jsonb_build_object('school',c.name,'student_id',x.id,'month',m::date,'amount',p.amount,'due_date',d.due) ORDER BY d.due),'[]')
 FROM public.campus_students x JOIN public.campus_schools c ON c.id=x.school_id AND c.active
 CROSS JOIN LATERAL generate_series((SELECT min(effective_month) FROM public.campus_monthly_plans WHERE school_id=x.school_id AND student_id=x.id)::timestamp,date_trunc('month',public.campus_v4_today()+3)::timestamp,interval '1 month') m
 JOIN LATERAL (SELECT y.* FROM public.campus_monthly_plans y WHERE y.school_id=x.school_id AND y.student_id=x.id AND y.effective_month<=m::date ORDER BY y.effective_month DESC LIMIT 1) p ON true
 CROSS JOIN LATERAL (SELECT m::date+(least(extract(day from p.first_due)::int,extract(day from (m+interval '1 month -1 day'))::int)-1) AS due) d
 WHERE auth.uid() IS NOT NULL AND x.user_id=auth.uid() AND x.active AND d.due<=public.campus_v4_today()+3 AND NOT EXISTS(SELECT 1 FROM public.campus_monthly_receipts r WHERE r.school_id=x.school_id AND r.student_id=x.id AND r.month=m::date AND r.voided_at IS NULL);
$$;
REVOKE ALL ON FUNCTION public.campus_v45_rows(uuid,date),public.campus_v45_month(uuid,date),public.campus_v45_identity(uuid),public.campus_v45_action(uuid,text,jsonb),public.campus_v45_reminders() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.campus_v45_month(uuid,date),public.campus_v45_identity(uuid),public.campus_v45_action(uuid,text,jsonb),public.campus_v45_reminders() TO authenticated;
COMMIT;
