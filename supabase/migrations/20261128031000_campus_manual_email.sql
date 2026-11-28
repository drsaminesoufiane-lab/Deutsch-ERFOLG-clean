BEGIN;
-- Campus V3.1: manual confirmation only for accounts created from a private invitation.
CREATE OR REPLACE FUNCTION public.campus_v3_manual_signup_invite(p_token text,p_email text)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT r.id FROM public.campus_school_requests r
 WHERE p_token ~ '^[a-f0-9]{64}$' AND r.token_hash=pg_catalog.sha256(pg_catalog.convert_to(p_token,'UTF8'))
 AND r.invited_email=lower(btrim(p_email)) AND r.state='invited' AND r.expires_at>now()
$$;
REVOKE ALL ON FUNCTION public.campus_v3_manual_signup_invite(text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.campus_v3_manual_signup_invite(text,text) TO service_role;
CREATE OR REPLACE FUNCTION public.campus_v3_manual_email_targets(p_id uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF NOT public.campus_is_platform_owner() THEN RAISE EXCEPTION 'Accès propriétaire principal requis' USING ERRCODE='42501'; END IF;
 RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id',r.id,'email',r.invited_email,
 'user_id',CASE WHEN u.raw_app_meta_data->>'campus_signup_invite'=r.id::text THEN u.id ELSE NULL END,
 'status',CASE WHEN u.id IS NULL THEN 'missing' WHEN u.email_confirmed_at IS NOT NULL THEN 'confirmed'
 WHEN u.raw_app_meta_data->>'campus_signup_invite'=r.id::text THEN 'waiting' ELSE 'legacy' END))
 FROM public.campus_school_requests r LEFT JOIN auth.users u ON lower(u.email)=r.invited_email
 WHERE r.state='invited' AND r.expires_at>now() AND (p_id IS NULL OR r.id=p_id)),'[]'::jsonb);
END $$;
REVOKE ALL ON FUNCTION public.campus_v3_manual_email_targets(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.campus_v3_manual_email_targets(uuid) TO authenticated;
COMMIT;
