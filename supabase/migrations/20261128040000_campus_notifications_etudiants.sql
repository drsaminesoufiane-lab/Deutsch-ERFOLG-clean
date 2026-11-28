BEGIN;
-- Own invitation history: match the authenticated actor, not just a reused email.
CREATE OR REPLACE FUNCTION public.campus_student_invitation_history() RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT coalesce(jsonb_agg(to_jsonb(h) ORDER BY h.at DESC),'[]'::jsonb) FROM (
 SELECT i.id,s.name AS school,i.status,a.at FROM public.campus_audit a
 JOIN public.campus_invites i ON i.id=a.target AND i.school_id=a.school_id
 JOIN public.campus_schools s ON s.id=i.school_id
 WHERE a.actor=auth.uid() AND i.kind='student' AND a.action IN ('invite_accepted','invite_refused') AND i.status IN ('accepted','refused') ORDER BY a.at DESC LIMIT 100
 ) h;
$$;
REVOKE ALL ON FUNCTION public.campus_student_invitation_history() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.campus_student_invitation_history() TO authenticated;
ALTER TABLE public.campus_invites ADD COLUMN IF NOT EXISTS mail_attempted_at timestamptz, ADD COLUMN IF NOT EXISTS mail_sent_at timestamptz;
-- The server calls this under the sender's JWT. Only staff with students permission can claim an invitation.
CREATE OR REPLACE FUNCTION public.campus_student_invite_mail(p_school uuid,p_invite uuid,p_sent boolean DEFAULT false) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE i public.campus_invites%ROWTYPE; n text;
BEGIN
 PERFORM public.campus_require(p_school,'students');
 SELECT * INTO i FROM public.campus_invites WHERE id=p_invite AND school_id=p_school AND kind='student' FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Invitation indisponible'; END IF;
 IF p_sent THEN
  IF i.mail_attempted_at IS NULL THEN RAISE EXCEPTION 'Envoi non initié'; END IF;
  UPDATE public.campus_invites SET mail_sent_at=coalesce(mail_sent_at,now()) WHERE id=i.id;
  RETURN jsonb_build_object('sent',true);
 END IF;
 IF i.status<>'pending' OR i.expires_at<=now() THEN RAISE EXCEPTION 'Invitation indisponible'; END IF;
 IF i.mail_sent_at IS NOT NULL THEN RETURN jsonb_build_object('sent',true); END IF;
 IF i.mail_attempted_at>now()-interval '5 minutes' THEN RAISE EXCEPTION 'Réessayez dans cinq minutes'; END IF;
 UPDATE public.campus_invites SET mail_attempted_at=now() WHERE id=i.id;
 SELECT name INTO n FROM public.campus_schools WHERE id=p_school;
 RETURN jsonb_build_object('sent',false,'email',i.email,'school',n);
END $$;
REVOKE ALL ON FUNCTION public.campus_student_invite_mail(uuid,uuid,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.campus_student_invite_mail(uuid,uuid,boolean) TO authenticated;
COMMIT;
