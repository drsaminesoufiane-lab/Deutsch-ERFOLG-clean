BEGIN;
-- V3: private enrollment, approval, welcome mail state. No changes to personal PRO.
ALTER TABLE public.campus_schools ALTER COLUMN theme SET DEFAULT 'emerald';
CREATE TABLE public.campus_school_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), token_hash bytea UNIQUE NOT NULL,
 invited_email text NOT NULL CHECK(length(invited_email) BETWEEN 3 AND 254),
 created_by uuid NOT NULL REFERENCES auth.users(id), created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL DEFAULT now()+interval '14 days',
 state text NOT NULL DEFAULT 'invited' CHECK(state IN ('invited','pending','approved','refused','revoked')),
 applicant_id uuid REFERENCES auth.users(id), details jsonb, submitted_at timestamptz,
 school_id uuid UNIQUE REFERENCES public.campus_schools(id), reviewed_at timestamptz, reviewed_by uuid REFERENCES auth.users(id),
 welcome_sent_at timestamptz, welcome_provider_id text
);
ALTER TABLE public.campus_school_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.campus_school_requests FROM PUBLIC,anon,authenticated;
-- No direct table policies: checked RPCs only.
CREATE FUNCTION public.campus_v3_invite_check(p_token text,p_email text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT length(p_token)=64 AND EXISTS(SELECT 1 FROM public.campus_school_requests r WHERE r.token_hash=pg_catalog.sha256(pg_catalog.convert_to(p_token,'UTF8')) AND r.invited_email=lower(btrim(p_email)) AND r.state='invited' AND r.expires_at>now())
$$;
CREATE FUNCTION public.campus_v3_apply(p_token text,p_details jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r public.campus_school_requests%ROWTYPE; k text; v text; d jsonb:='{}'; em text; BEGIN
 em:=public.campus_verified_email();
 IF auth.uid() IS NULL OR em IS NULL THEN RAISE EXCEPTION 'Compte et e-mail confirmé requis' USING ERRCODE='42501'; END IF;
 IF length(p_token) IS DISTINCT FROM 64 THEN RAISE EXCEPTION 'Invitation indisponible'; END IF;
 SELECT * INTO r FROM public.campus_school_requests WHERE token_hash=pg_catalog.sha256(pg_catalog.convert_to(p_token,'UTF8')) AND invited_email=em AND state='invited' AND expires_at>now() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Invitation indisponible ou adresse incorrecte'; END IF;
 FOREACH k IN ARRAY ARRAY['name','owner_name','phone','country','city','address','student_count','website'] LOOP
  v:=btrim(coalesce(p_details->>k,''));
  IF length(v)>300 OR (k NOT IN ('website','address') AND length(v)<1) THEN RAISE EXCEPTION 'Champ invalide: %',k; END IF;
  IF k='name' AND length(v)>150 THEN RAISE EXCEPTION 'Nom trop long'; END IF;
  IF k='student_count' AND v !~ '^[0-9]{1,7}$' THEN RAISE EXCEPTION 'Nombre d’étudiants invalide'; END IF;
  d:=d||jsonb_build_object(k,v);
 END LOOP;
 UPDATE public.campus_school_requests SET applicant_id=auth.uid(),details=d,submitted_at=now(),state='pending' WHERE id=r.id;
 RETURN r.id;
END $$;
CREATE FUNCTION public.campus_v3_my_requests() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT coalesce(jsonb_agg(jsonb_build_object('id',r.id,'state',r.state,'name',r.details->>'name','submitted_at',r.submitted_at,'school_id',r.school_id) ORDER BY r.created_at DESC),'[]') FROM public.campus_school_requests r WHERE r.applicant_id=auth.uid()
$$;
CREATE FUNCTION public.campus_v3_platform(p_action text DEFAULT 'list',p_data jsonb DEFAULT '{}') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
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
   PERFORM public.campus_v2_platform(s,'contract',p_data);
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
REVOKE ALL ON FUNCTION public.campus_v3_invite_check(text,text),public.campus_v3_apply(text,jsonb),public.campus_v3_my_requests(),public.campus_v3_platform(text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.campus_v3_invite_check(text,text) TO anon,authenticated;
GRANT EXECUTE ON FUNCTION public.campus_v3_apply(text,jsonb),public.campus_v3_my_requests(),public.campus_v3_platform(text,jsonb) TO authenticated;
COMMIT;
