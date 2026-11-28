BEGIN;
-- Preference/branding data already stored on schools. Expose only to school staff.
CREATE OR REPLACE FUNCTION public.campus_v46_logo(p_school uuid) RETURNS text LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT EXISTS(SELECT 1 FROM public.campus_schools s WHERE s.id=p_school AND s.active AND (s.owner_id=auth.uid() OR EXISTS(SELECT 1 FROM public.campus_staff m WHERE m.school_id=s.id AND m.user_id=auth.uid()))) THEN RAISE EXCEPTION 'Accès Campus refusé' USING ERRCODE='42501'; END IF;
 RETURN (SELECT logo_png FROM public.campus_schools WHERE id=p_school);
END $$;
-- Independent permission, off by default, automatically deleted on revocation of admin role.
CREATE TABLE IF NOT EXISTS public.admin_v46_learning_grants(user_id uuid PRIMARY KEY REFERENCES public.admin_access(user_id) ON DELETE CASCADE, granted_by uuid REFERENCES auth.users(id) ON DELETE SET NULL, granted_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.admin_v46_learning_grants ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.admin_v46_learning_grants FROM PUBLIC,anon,authenticated;
CREATE TABLE IF NOT EXISTS public.admin_v46_learning_audit(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),actor uuid NOT NULL,target uuid NOT NULL,allowed boolean NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.admin_v46_learning_audit ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.admin_v46_learning_audit FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION public.admin_v46_learning_allowed() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT coalesce((SELECT CASE WHEN p.role='student' THEN true WHEN p.role='admin' THEN EXISTS(SELECT 1 FROM public.admin_access a WHERE a.user_id=p.id AND (a.is_owner OR EXISTS(SELECT 1 FROM public.admin_v46_learning_grants g WHERE g.user_id=a.user_id))) ELSE false END FROM public.profiles p WHERE p.id=auth.uid()),false)
$$;
CREATE OR REPLACE FUNCTION public.admin_v46_learning_list() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.admin_access a JOIN public.profiles p ON p.id=a.user_id WHERE a.user_id=auth.uid() AND a.is_owner AND p.role='admin') THEN RAISE EXCEPTION 'Réservé au propriétaire principal' USING ERRCODE='42501'; END IF;
 RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object('id',a.user_id,'name',coalesce(nullif(p.full_name,''),p.email),'email',p.email,'owner',a.is_owner,'allowed',a.is_owner OR g.user_id IS NOT NULL) ORDER BY a.is_owner DESC,p.full_name),'[]'::jsonb) FROM public.admin_access a JOIN public.profiles p ON p.id=a.user_id LEFT JOIN public.admin_v46_learning_grants g ON g.user_id=a.user_id WHERE p.role='admin');
END $$;
CREATE OR REPLACE FUNCTION public.admin_v46_learning_set(p_target uuid,p_allowed boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 PERFORM pg_advisory_xact_lock(71462026);
 IF NOT EXISTS(SELECT 1 FROM public.admin_access a JOIN public.profiles p ON p.id=a.user_id WHERE a.user_id=auth.uid() AND a.is_owner AND p.role='admin') THEN RAISE EXCEPTION 'Réservé au propriétaire principal' USING ERRCODE='42501'; END IF;
 IF p_allowed IS NULL OR NOT EXISTS(SELECT 1 FROM public.admin_access a JOIN public.profiles p ON p.id=a.user_id WHERE a.user_id=p_target AND NOT a.is_owner AND p.role='admin') THEN RAISE EXCEPTION 'Membre non éligible' USING ERRCODE='42501'; END IF;
 IF p_allowed THEN INSERT INTO public.admin_v46_learning_grants(user_id,granted_by) VALUES(p_target,auth.uid()) ON CONFLICT(user_id) DO NOTHING; ELSE DELETE FROM public.admin_v46_learning_grants WHERE user_id=p_target; END IF;
 INSERT INTO public.admin_v46_learning_audit(actor,target,allowed) VALUES(auth.uid(),p_target,p_allowed);
END $$;
REVOKE ALL ON FUNCTION public.campus_v46_logo(uuid),public.admin_v46_learning_allowed(),public.admin_v46_learning_list(),public.admin_v46_learning_set(uuid,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.campus_v46_logo(uuid),public.admin_v46_learning_allowed(),public.admin_v46_learning_list(),public.admin_v46_learning_set(uuid,boolean) TO authenticated;
COMMIT;
