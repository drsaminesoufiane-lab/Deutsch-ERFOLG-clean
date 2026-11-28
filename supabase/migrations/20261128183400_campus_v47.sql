BEGIN;
-- Separate analytics permission, owner-managed; existing finance rights unchanged.
CREATE TABLE IF NOT EXISTS public.campus_v47_stats_grants(
 school_id uuid NOT NULL, user_id uuid NOT NULL, granted_at timestamptz NOT NULL DEFAULT now(), granted_by uuid NOT NULL REFERENCES auth.users(id),
 PRIMARY KEY(school_id,user_id), FOREIGN KEY(school_id,user_id) REFERENCES public.campus_staff(school_id,user_id) ON DELETE CASCADE
);
ALTER TABLE public.campus_v47_stats_grants ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.campus_v47_stats_grants FROM PUBLIC,anon,authenticated;
ALTER TABLE public.campus_schools DROP CONSTRAINT IF EXISTS campus_schools_theme_check;
ALTER TABLE public.campus_schools ADD CONSTRAINT campus_schools_theme_check CHECK(theme IN ('navy','burgundy','emerald','purple','ocean','black','terracotta','slate','sapphire','forest','plum','copper','petrol','indigo','graphite','rosewood'));
CREATE OR REPLACE FUNCTION public.campus_v47_can_stats(p_school uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT auth.uid() IS NOT NULL AND EXISTS(SELECT 1 FROM public.campus_schools c WHERE c.id=p_school AND c.active AND (c.owner_id=auth.uid() OR EXISTS(SELECT 1 FROM public.campus_v47_stats_grants g JOIN public.campus_staff m ON m.school_id=g.school_id AND m.user_id=g.user_id WHERE g.school_id=c.id AND g.user_id=auth.uid())))
$$;
CREATE OR REPLACE FUNCTION public.campus_v47_stats_access(p_school uuid,p_user uuid DEFAULT NULL,p_allow boolean DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT EXISTS(SELECT 1 FROM public.campus_schools c WHERE c.id=p_school AND c.active AND c.owner_id=auth.uid()) THEN RAISE EXCEPTION 'Réservé au propriétaire' USING ERRCODE='42501'; END IF;
 IF p_user IS NOT NULL THEN
  IF p_allow IS NULL THEN RAISE EXCEPTION 'Autorisation manquante'; END IF;
  PERFORM 1 FROM public.campus_staff WHERE school_id=p_school AND user_id=p_user FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Membre introuvable'; END IF;
  IF p_allow THEN INSERT INTO public.campus_v47_stats_grants(school_id,user_id,granted_by) VALUES(p_school,p_user,auth.uid()) ON CONFLICT DO NOTHING;
  ELSE DELETE FROM public.campus_v47_stats_grants WHERE school_id=p_school AND user_id=p_user; END IF;
  INSERT INTO public.campus_audit(school_id,actor,action,target) VALUES(p_school,auth.uid(),CASE WHEN p_allow THEN 'stats_grant' ELSE 'stats_revoke' END,p_user);
 END IF;
 RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id',m.user_id,'name',coalesce(nullif(p.full_name,''),'Membre'),'role',m.role_name,'allowed',g.user_id IS NOT NULL) ORDER BY p.full_name,m.user_id) FROM public.campus_staff m LEFT JOIN public.profiles p ON p.id=m.user_id LEFT JOIN public.campus_v47_stats_grants g ON g.school_id=m.school_id AND g.user_id=m.user_id WHERE m.school_id=p_school),'[]'::jsonb);
END $$;
CREATE OR REPLACE FUNCTION public.campus_v47_statistics(p_school uuid,p_months integer DEFAULT 6) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE m date:=date_trunc('month',public.campus_v4_today())::date; start_m date; result jsonb;
BEGIN
 IF NOT public.campus_v47_can_stats(p_school) THEN RAISE EXCEPTION 'Autorisation statistiques requise' USING ERRCODE='42501'; END IF;
 IF p_months IS NULL OR p_months NOT IN (3,6,12,36,0) THEN RAISE EXCEPTION 'Période invalide'; END IF;
 start_m:=CASE WHEN p_months=0 THEN date '2000-01-01' ELSE (m-make_interval(months=>p_months-1))::date END;
 WITH students AS (
  SELECT x.*, coalesce(k.level,'Non classé') AS lvl,
   (x.active AND x.user_id IS NOT NULL AND NOT public.campus_v4_professional(x.user_id) AND public.campus_contract_active(p_school) AND EXISTS(SELECT 1 FROM public.campus_pro_licenses l WHERE l.school_id=p_school AND l.student_id=x.id AND l.revoked_at IS NULL)) AS pro
  FROM public.campus_students x LEFT JOIN public.campus_classes k ON k.school_id=x.school_id AND k.id=x.class_id WHERE x.school_id=p_school
 ), receipts AS (SELECT amount,paid_at,voided_at FROM public.campus_monthly_receipts WHERE school_id=p_school),
 history AS (SELECT action,created_at FROM public.campus_v4_history WHERE school_id=p_school AND action IN ('license_assign','license_revoke')),
 months AS (SELECT generate_series(greatest(start_m,(m-interval '35 months')::date),m,interval '1 month')::date AS month),
 evolution AS (SELECT z.month,
   (SELECT count(*) FROM students x WHERE (x.created_at AT TIME ZONE 'Africa/Casablanca')::date>=z.month AND (x.created_at AT TIME ZONE 'Africa/Casablanca')::date<z.month+interval '1 month') AS registrations,
   (SELECT coalesce(sum(r.amount),0) FROM receipts r WHERE r.voided_at IS NULL AND (r.paid_at AT TIME ZONE 'Africa/Casablanca')::date>=z.month AND (r.paid_at AT TIME ZONE 'Africa/Casablanca')::date<z.month+interval '1 month') AS revenue,
   (SELECT count(*) FROM history h WHERE h.action='license_assign' AND (h.created_at AT TIME ZONE 'Africa/Casablanca')::date>=z.month AND (h.created_at AT TIME ZONE 'Africa/Casablanca')::date<z.month+interval '1 month') AS activations FROM months z),
 fees AS (SELECT * FROM public.campus_v45_rows(p_school,m)),
 period_receipts AS (SELECT * FROM receipts r WHERE (r.paid_at AT TIME ZONE 'Africa/Casablanca')::date>=start_m AND (r.paid_at AT TIME ZONE 'Africa/Casablanca')::date<=public.campus_v4_today())
 SELECT jsonb_build_object(
 'total',(SELECT count(*) FROM students),'active',(SELECT count(*) FROM students WHERE active),'archived',(SELECT count(*) FROM students WHERE NOT active),'linked',(SELECT count(*) FROM students WHERE active AND user_id IS NOT NULL),'pro',(SELECT count(*) FROM students WHERE pro),'free',(SELECT count(*) FROM students WHERE active AND user_id IS NOT NULL AND NOT pro),'unlinked',(SELECT count(*) FROM students WHERE active AND user_id IS NULL),
 'registrations',(SELECT count(*) FROM students WHERE (created_at AT TIME ZONE 'Africa/Casablanca')::date>=start_m),'registrations_month',(SELECT count(*) FROM students WHERE (created_at AT TIME ZONE 'Africa/Casablanca')::date>=m),
 'classes',(SELECT count(*) FROM public.campus_classes WHERE school_id=p_school),'staff',(SELECT count(*) FROM public.campus_staff WHERE school_id=p_school),
 'revenue',(SELECT coalesce(sum(amount),0) FROM period_receipts WHERE voided_at IS NULL),'payments',(SELECT count(*) FROM period_receipts WHERE voided_at IS NULL),'cancelled',(SELECT count(*) FROM period_receipts WHERE voided_at IS NOT NULL),'average',(SELECT coalesce(avg(amount),0) FROM period_receipts WHERE voided_at IS NULL),
 'revenue_month',(SELECT coalesce(sum(amount),0) FROM receipts WHERE voided_at IS NULL AND (paid_at AT TIME ZONE 'Africa/Casablanca')::date>=m),'revenue_previous',(SELECT coalesce(sum(amount),0) FROM receipts WHERE voided_at IS NULL AND (paid_at AT TIME ZONE 'Africa/Casablanca')::date>=(m-interval '1 month')::date AND (paid_at AT TIME ZONE 'Africa/Casablanca')::date<m),
 'paid',(SELECT count(*) FROM fees WHERE status='paid'),'late',(SELECT count(*) FROM fees WHERE status='late'),'pending',(SELECT count(*) FROM fees WHERE status='pending'),'unconfigured',(SELECT count(*) FROM fees WHERE status='unconfigured'),'outstanding',(SELECT coalesce(sum(amount),0) FROM fees WHERE status IN ('late','pending')),
 'activations',(SELECT count(*) FROM history WHERE action='license_assign' AND (created_at AT TIME ZONE 'Africa/Casablanca')::date>=start_m),'revocations',(SELECT count(*) FROM history WHERE action='license_revoke' AND (created_at AT TIME ZONE 'Africa/Casablanca')::date>=start_m),
 'levels',(SELECT coalesce(jsonb_agg(to_jsonb(q) ORDER BY q.level),'[]'::jsonb) FROM (SELECT lvl AS level,count(*) AS value FROM students WHERE active GROUP BY lvl) q),
 'evolution',(SELECT coalesce(jsonb_agg(to_jsonb(e) ORDER BY e.month),'[]'::jsonb) FROM evolution e),
 'contract',(SELECT jsonb_build_object('plan',b.plan,'trial',b.trial,'quota',b.pro_limit,'status',public.campus_v4_status(p_school)->>'state') FROM public.campus_subscriptions b WHERE b.school_id=p_school),
 'legacy_revenue',(SELECT coalesce(sum(amount),0) FROM public.campus_payments WHERE school_id=p_school AND voided_at IS NULL)
 ) INTO result;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.campus_v47_can_stats(uuid),public.campus_v47_stats_access(uuid,uuid,boolean),public.campus_v47_statistics(uuid,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.campus_v47_can_stats(uuid),public.campus_v47_stats_access(uuid,uuid,boolean),public.campus_v47_statistics(uuid,integer) TO authenticated;
COMMIT;
