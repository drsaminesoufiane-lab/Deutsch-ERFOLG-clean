BEGIN;
-- V2 commercial, brand and private leagues. No changes to personal PRO fields.
ALTER TABLE public.campus_schools ADD COLUMN logo_png text CHECK(logo_png IS NULL OR (length(logo_png)<=350000 AND logo_png ~ '^data:image/png;base64,[A-Za-z0-9+/]+={0,2}$'));
ALTER TABLE public.campus_students ADD COLUMN cohort_since timestamptz NOT NULL DEFAULT now();
CREATE TABLE public.campus_subscriptions (
 school_id uuid PRIMARY KEY REFERENCES public.campus_schools(id), plan text NOT NULL CHECK(length(plan) BETWEEN 1 AND 100),
 student_limit integer NOT NULL CHECK(student_limit>=0), pro_limit integer NOT NULL CHECK(pro_limit BETWEEN 0 AND student_limit),
 price numeric(12,2) NOT NULL CHECK(price>=0 AND price<>'NaN'::numeric), billing text NOT NULL CHECK(billing IN ('monthly','quarterly','yearly','oneoff')),
 starts_on date NOT NULL, ends_on date NOT NULL CHECK(ends_on>=starts_on), enabled boolean NOT NULL DEFAULT true
);
CREATE TABLE public.campus_pro_licenses (
 school_id uuid NOT NULL, student_id uuid NOT NULL, assigned_at timestamptz NOT NULL DEFAULT now(), revoked_at timestamptz,
 PRIMARY KEY(school_id,student_id), FOREIGN KEY(school_id,student_id) REFERENCES public.campus_students(school_id,id)
);
CREATE TABLE public.campus_partner_payments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), school_id uuid NOT NULL REFERENCES public.campus_schools(id),
 amount numeric(12,2) NOT NULL CHECK(amount>0 AND amount<>'NaN'::numeric), label text NOT NULL CHECK(length(label) BETWEEN 1 AND 150),
 paid_on date NOT NULL, actor uuid NOT NULL REFERENCES auth.users(id), created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.campus_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campus_pro_licenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campus_partner_payments ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.campus_subscriptions,public.campus_pro_licenses,public.campus_partner_payments FROM PUBLIC,anon,authenticated;
CREATE FUNCTION public.campus_contract_active(s uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT EXISTS(SELECT 1 FROM public.campus_subscriptions b JOIN public.campus_schools c ON c.id=b.school_id WHERE b.school_id=s AND c.active AND b.enabled AND (now() AT TIME ZONE 'Africa/Casablanca')::date BETWEEN b.starts_on AND b.ends_on)
$$;
-- Serialize all capacity changes with the school row. Existing schools without a contract keep V1 behavior.
CREATE FUNCTION public.campus_capacity_guard() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE lim integer; BEGIN
 IF TG_OP='UPDATE' THEN
  IF NEW.school_id<>OLD.school_id THEN RAISE EXCEPTION 'École immuable'; END IF;
  IF NEW.class_id IS DISTINCT FROM OLD.class_id OR NEW.user_id IS DISTINCT FROM OLD.user_id OR NEW.active IS DISTINCT FROM OLD.active THEN NEW.cohort_since:=now(); END IF;
  IF NOT NEW.active OR OLD.active THEN RETURN NEW; END IF;
 ELSIF NOT NEW.active THEN RETURN NEW; END IF;
 PERFORM 1 FROM public.campus_schools WHERE id=NEW.school_id FOR UPDATE;
 SELECT student_limit INTO lim FROM public.campus_subscriptions WHERE school_id=NEW.school_id;
 IF FOUND AND (SELECT count(*) FROM public.campus_students WHERE school_id=NEW.school_id AND active)>=lim THEN RAISE EXCEPTION 'Quota étudiants atteint'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER campus_capacity_guard BEFORE INSERT OR UPDATE ON public.campus_students FOR EACH ROW EXECUTE FUNCTION public.campus_capacity_guard();
CREATE FUNCTION public.campus_v2_platform(p_school uuid,p_action text DEFAULT 'get',p_data jsonb DEFAULT '{}') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE n integer; q integer; BEGIN
 IF NOT public.campus_is_platform_owner() THEN RAISE EXCEPTION 'Accès propriétaire principal requis' USING ERRCODE='42501'; END IF;
 PERFORM 1 FROM public.campus_schools WHERE id=p_school FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'École introuvable'; END IF;
 IF p_action='contract' THEN
  n:=(p_data->>'student_limit')::integer; q:=(p_data->>'pro_limit')::integer;
  IF n<(SELECT count(*) FROM public.campus_students WHERE school_id=p_school AND active) OR q<(SELECT count(*) FROM public.campus_pro_licenses WHERE school_id=p_school AND revoked_at IS NULL) THEN RAISE EXCEPTION 'Quota inférieur aux places utilisées'; END IF;
  INSERT INTO public.campus_subscriptions VALUES(p_school,btrim(p_data->>'plan'),n,q,(p_data->>'price')::numeric,p_data->>'billing',(p_data->>'starts_on')::date,(p_data->>'ends_on')::date,(p_data->>'enabled')::boolean)
  ON CONFLICT(school_id) DO UPDATE SET plan=excluded.plan,student_limit=excluded.student_limit,pro_limit=excluded.pro_limit,price=excluded.price,billing=excluded.billing,starts_on=excluded.starts_on,ends_on=excluded.ends_on,enabled=excluded.enabled;
 ELSIF p_action='payment' THEN
  INSERT INTO public.campus_partner_payments(school_id,amount,label,paid_on,actor) VALUES(p_school,(p_data->>'amount')::numeric,btrim(p_data->>'label'),(p_data->>'paid_on')::date,auth.uid());
 ELSIF p_action<>'get' THEN RAISE EXCEPTION 'Action inconnue'; END IF;
 IF p_action<>'get' THEN INSERT INTO public.campus_audit(school_id,actor,action,target) VALUES(p_school,auth.uid(),'v2_'||p_action,p_school); END IF;
 RETURN jsonb_build_object('contract',(SELECT to_jsonb(b) FROM public.campus_subscriptions b WHERE school_id=p_school),'active',public.campus_contract_active(p_school),'students',(SELECT count(*) FROM public.campus_students WHERE school_id=p_school AND active),'used',(SELECT count(*) FROM public.campus_pro_licenses WHERE school_id=p_school AND revoked_at IS NULL),'payments',coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY paid_on DESC,created_at DESC) FROM public.campus_partner_payments x WHERE school_id=p_school),'[]'));
END $$;
CREATE FUNCTION public.campus_v2_school(p_school uuid,p_action text DEFAULT 'get',p_data jsonb DEFAULT '{}') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE c public.campus_schools%ROWTYPE; t uuid; lim integer; BEGIN
 SELECT * INTO c FROM public.campus_schools WHERE id=p_school AND active FOR UPDATE;
 IF auth.uid() IS NULL OR NOT FOUND OR c.owner_id<>auth.uid() THEN RAISE EXCEPTION 'Réservé au propriétaire de cette école' USING ERRCODE='42501'; END IF;
 IF p_action='assign' THEN
  IF NOT public.campus_contract_active(p_school) THEN RAISE EXCEPTION 'Contrat non actif'; END IF;
  t:=(p_data->>'student_id')::uuid;
  IF NOT EXISTS(SELECT 1 FROM public.campus_students WHERE school_id=p_school AND id=t AND user_id IS NOT NULL AND active) THEN RAISE EXCEPTION 'Compte étudiant associé et actif requis'; END IF;
  IF EXISTS(SELECT 1 FROM public.campus_pro_licenses WHERE school_id=p_school AND student_id=t AND revoked_at IS NULL) THEN RAISE EXCEPTION 'Place déjà attribuée'; END IF;
  SELECT pro_limit INTO lim FROM public.campus_subscriptions WHERE school_id=p_school;
  IF (SELECT count(*) FROM public.campus_pro_licenses WHERE school_id=p_school AND revoked_at IS NULL)>=lim THEN RAISE EXCEPTION 'Quota PRO atteint'; END IF;
  INSERT INTO public.campus_pro_licenses(school_id,student_id) VALUES(p_school,t) ON CONFLICT(school_id,student_id) DO UPDATE SET assigned_at=now(),revoked_at=NULL;
 ELSIF p_action='revoke' THEN
  t:=(p_data->>'student_id')::uuid; UPDATE public.campus_pro_licenses SET revoked_at=now() WHERE school_id=p_school AND student_id=t AND revoked_at IS NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'Place indisponible'; END IF;
 ELSIF p_action='logo' THEN
  UPDATE public.campus_schools SET logo_png=nullif(p_data->>'logo','') WHERE id=p_school;
 ELSIF p_action<>'get' THEN RAISE EXCEPTION 'Action inconnue'; END IF;
 IF p_action<>'get' THEN INSERT INTO public.campus_audit(school_id,actor,action,target) VALUES(p_school,auth.uid(),'v2_'||p_action,coalesce(t,p_school)); END IF;
 RETURN jsonb_build_object('school',c.name,'theme',c.theme,'logo',(SELECT logo_png FROM public.campus_schools WHERE id=p_school),'contract',(SELECT to_jsonb(b) FROM public.campus_subscriptions b WHERE school_id=p_school),'active',public.campus_contract_active(p_school),'used',(SELECT count(*) FROM public.campus_pro_licenses WHERE school_id=p_school AND revoked_at IS NULL),'students',coalesce((SELECT jsonb_agg(jsonb_build_object('id',x.id,'name',x.name,'linked',x.user_id IS NOT NULL,'active',x.active,'reserved',l.student_id IS NOT NULL) ORDER BY x.name) FROM public.campus_students x LEFT JOIN public.campus_pro_licenses l ON l.school_id=x.school_id AND l.student_id=x.id AND l.revoked_at IS NULL WHERE x.school_id=p_school),'[]'));
END $$;
CREATE FUNCTION public.campus_student_brand() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT coalesce(jsonb_agg(jsonb_build_object('id',c.id,'name',c.name,'logo',c.logo_png,'theme',c.theme,'class',k.name,'level',k.level,'teacher',f.full_name) ORDER BY c.name),'[]') FROM public.campus_students x JOIN public.campus_schools c ON c.id=x.school_id LEFT JOIN public.campus_classes k ON k.school_id=x.school_id AND k.id=x.class_id LEFT JOIN public.profiles f ON f.id=k.teacher_id WHERE x.user_id=auth.uid() AND x.active AND c.active
$$;
-- Future access integration: do not overwrite profiles.is_pro or profiles.pro_until.
CREATE FUNCTION public.campus_my_license_until() RETURNS date LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT max(b.ends_on) FROM public.campus_students x JOIN public.campus_pro_licenses l ON l.school_id=x.school_id AND l.student_id=x.id JOIN public.campus_subscriptions b ON b.school_id=x.school_id WHERE x.user_id=auth.uid() AND x.active AND l.revoked_at IS NULL AND public.campus_contract_active(x.school_id)
$$;
CREATE FUNCTION public.campus_league(p_school uuid,p_scope text DEFAULT 'class',p_period text DEFAULT 'week') RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE me public.campus_students%ROWTYPE; lvl text; since timestamptz; result jsonb; BEGIN
 SELECT x.* INTO me FROM public.campus_students x JOIN public.campus_schools c ON c.id=x.school_id WHERE x.school_id=p_school AND x.user_id=auth.uid() AND x.active AND c.active;
 IF NOT FOUND THEN RAISE EXCEPTION 'Affiliation requise' USING ERRCODE='42501'; END IF;
 IF p_scope IS NULL OR p_scope NOT IN ('class','level','school','groups') OR p_period IS NULL OR p_period NOT IN ('week','month','all') THEN RAISE EXCEPTION 'Filtre invalide'; END IF;
 SELECT level INTO lvl FROM public.campus_classes WHERE school_id=p_school AND id=me.class_id;
 since:=CASE p_period WHEN 'week' THEN date_trunc('week',now() AT TIME ZONE 'Africa/Casablanca') AT TIME ZONE 'Africa/Casablanca' WHEN 'month' THEN date_trunc('month',now() AT TIME ZONE 'Africa/Casablanca') AT TIME ZONE 'Africa/Casablanca' ELSE '-infinity'::timestamptz END;
 IF NOT EXISTS(SELECT 1 FROM public.league_members WHERE student_id=auth.uid() AND chosen AND participating) THEN RETURN jsonb_build_object('participating',false,'entries','[]'::jsonb); END IF;
 WITH roster AS (SELECT x.user_id,x.class_id,x.cohort_since,k.name AS class_name,m.pseudonym FROM public.campus_students x LEFT JOIN public.campus_classes k ON k.school_id=x.school_id AND k.id=x.class_id LEFT JOIN public.league_members m ON m.student_id=x.user_id AND m.chosen AND m.participating WHERE x.school_id=p_school AND x.active AND (p_scope='school' OR (p_scope='class' AND x.class_id=me.class_id) OR (p_scope IN ('level','groups') AND k.level=lvl))),
 first_success AS (SELECT a.student_id,a.chapter_id,a.exercise_set_id,min(a.created_at) AS first_at FROM public.grammar_exercise_attempts a JOIN roster r ON r.user_id=a.student_id AND r.pseudonym IS NOT NULL WHERE a.score>=80 AND a.total_questions>0 GROUP BY a.student_id,a.chapter_id,a.exercise_set_id),
 scores AS (SELECT r.user_id,r.class_id,r.class_name,r.pseudonym,count(f.first_at)*10 AS xp FROM roster r LEFT JOIN first_success f ON f.student_id=r.user_id AND f.first_at>=greatest(since,r.cohort_since) GROUP BY r.user_id,r.class_id,r.class_name,r.pseudonym,r.cohort_since),
 -- scores per linked user, with unlinked students counted individually in the group denominator below.
 items AS (SELECT pseudonym AS name,xp::numeric AS xp,user_id=auth.uid() AS is_me FROM scores WHERE p_scope<>'groups' AND pseudonym IS NOT NULL UNION ALL SELECT k.name,round(coalesce((SELECT sum(s.xp) FROM scores s WHERE s.class_id=k.id),0)/(SELECT count(*) FROM roster r WHERE r.class_id=k.id),1),k.id=me.class_id FROM public.campus_classes k WHERE p_scope='groups' AND k.school_id=p_school AND k.level=lvl AND EXISTS(SELECT 1 FROM roster r WHERE r.class_id=k.id)),
 ranked AS (SELECT name,xp,is_me,rank() OVER(ORDER BY xp DESC) AS position FROM items)
 SELECT jsonb_build_object('participating',true,'entries',coalesce((SELECT jsonb_agg(to_jsonb(t) ORDER BY position,name) FROM (SELECT * FROM ranked ORDER BY position,name LIMIT 100) t),'[]'),'me',(SELECT to_jsonb(r) FROM ranked r WHERE is_me LIMIT 1),'total',(SELECT count(*) FROM ranked)) INTO result;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.campus_contract_active(uuid),public.campus_capacity_guard(),public.campus_v2_platform(uuid,text,jsonb),public.campus_v2_school(uuid,text,jsonb),public.campus_student_brand(),public.campus_my_license_until(),public.campus_league(uuid,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.campus_v2_platform(uuid,text,jsonb),public.campus_v2_school(uuid,text,jsonb),public.campus_student_brand(),public.campus_my_license_until(),public.campus_league(uuid,text,text) TO authenticated;
COMMIT;
