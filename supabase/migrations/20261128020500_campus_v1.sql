BEGIN;
-- Campus V1: all table access denied to API roles; only checked RPCs exposed.
CREATE TABLE public.campus_schools (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL CHECK(length(name) BETWEEN 1 AND 150),
 owner_id uuid NOT NULL REFERENCES auth.users(id), theme text NOT NULL DEFAULT 'navy' CHECK(theme IN ('navy','burgundy','emerald','purple','ocean','black','terracotta','slate')),
 active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.campus_staff (
 school_id uuid REFERENCES public.campus_schools(id), user_id uuid REFERENCES auth.users(id),
 role_name text NOT NULL, permissions text[] NOT NULL DEFAULT '{}', PRIMARY KEY(school_id,user_id)
);
CREATE TABLE public.campus_classes (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), school_id uuid NOT NULL REFERENCES public.campus_schools(id),
 name text NOT NULL CHECK(length(name) BETWEEN 1 AND 120), level text NOT NULL CHECK(level IN ('A1','A2','B1','B2','C1','C2')),
 teacher_id uuid, schedule text NOT NULL DEFAULT '', UNIQUE(school_id,id), FOREIGN KEY(school_id,teacher_id) REFERENCES public.campus_staff(school_id,user_id)
);
CREATE TABLE public.campus_packs (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), school_id uuid NOT NULL REFERENCES public.campus_schools(id),
 name text NOT NULL CHECK(length(name) BETWEEN 1 AND 120), price numeric(12,2) NOT NULL CHECK(price>=0 AND price<>'NaN'::numeric), UNIQUE(school_id,id)
);
CREATE TABLE public.campus_students (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), school_id uuid NOT NULL REFERENCES public.campus_schools(id),
 user_id uuid REFERENCES auth.users(id), name text NOT NULL CHECK(length(name) BETWEEN 1 AND 150), email text, phone text,
 class_id uuid, pack_id uuid, agreed_price numeric(12,2) NOT NULL DEFAULT 0 CHECK(agreed_price>=0 AND agreed_price<>'NaN'::numeric), active boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(school_id,id), UNIQUE(school_id,user_id),
 FOREIGN KEY(school_id,class_id) REFERENCES public.campus_classes(school_id,id), FOREIGN KEY(school_id,pack_id) REFERENCES public.campus_packs(school_id,id)
);
CREATE TABLE public.campus_invoices (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), school_id uuid NOT NULL REFERENCES public.campus_schools(id), student_id uuid NOT NULL,
 label text NOT NULL CHECK(length(label) BETWEEN 1 AND 150), amount numeric(12,2) NOT NULL CHECK(amount>0 AND amount<>'NaN'::numeric), due_date date NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(school_id,id), FOREIGN KEY(school_id,student_id) REFERENCES public.campus_students(school_id,id)
);
CREATE TABLE public.campus_payments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), school_id uuid NOT NULL REFERENCES public.campus_schools(id), invoice_id uuid NOT NULL,
 amount numeric(12,2) NOT NULL CHECK(amount>0 AND amount<>'NaN'::numeric), method text NOT NULL CHECK(method IN ('cash','transfer','cheque','other')),
 received_at timestamptz NOT NULL DEFAULT now(), recorded_by uuid NOT NULL REFERENCES auth.users(id), voided_at timestamptz, void_reason text,
 FOREIGN KEY(school_id,invoice_id) REFERENCES public.campus_invoices(school_id,id)
);
CREATE TABLE public.campus_invites (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), school_id uuid NOT NULL REFERENCES public.campus_schools(id), email text NOT NULL,
 kind text NOT NULL CHECK(kind IN ('student','staff')), student_id uuid, role_name text, permissions text[] NOT NULL DEFAULT '{}',
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','refused','revoked')), created_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL DEFAULT now()+interval '14 days',
 FOREIGN KEY(school_id,student_id) REFERENCES public.campus_students(school_id,id)
);
CREATE UNIQUE INDEX campus_pending_invite ON public.campus_invites(school_id,email,kind) WHERE status='pending';
CREATE INDEX campus_invites_email ON public.campus_invites(email,status);
CREATE INDEX campus_students_school ON public.campus_students(school_id);
CREATE INDEX campus_payments_invoice ON public.campus_payments(school_id,invoice_id);
CREATE TABLE public.campus_audit (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, school_id uuid NOT NULL REFERENCES public.campus_schools(id), actor uuid NOT NULL REFERENCES auth.users(id), action text NOT NULL, target uuid, at timestamptz NOT NULL DEFAULT now()
);
DO $$ DECLARE t text; BEGIN FOREACH t IN ARRAY ARRAY['schools','staff','classes','packs','students','invoices','payments','invites','audit'] LOOP
 EXECUTE format('ALTER TABLE public.campus_%I ENABLE ROW LEVEL SECURITY',t);
 EXECUTE format('REVOKE ALL ON TABLE public.campus_%I FROM PUBLIC, anon, authenticated',t);
END LOOP; END $$;
CREATE FUNCTION public.campus_is_platform_owner() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT auth.uid() IS NOT NULL AND coalesce((to_jsonb(public.admin_my_access())->>'owner')::boolean,false)
$$;
CREATE FUNCTION public.campus_permissions(s uuid) RETURNS text[] LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT coalesce((SELECT CASE WHEN c.owner_id=auth.uid() THEN ARRAY['students','classes','finance','settings','team'] ELSE m.permissions END FROM public.campus_schools c LEFT JOIN public.campus_staff m ON m.school_id=c.id AND m.user_id=auth.uid() WHERE c.id=s AND c.active),ARRAY[]::text[])
$$;
CREATE FUNCTION public.campus_require(s uuid,p text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ BEGIN
 IF auth.uid() IS NULL OR NOT (p=ANY(public.campus_permissions(s))) THEN RAISE EXCEPTION 'Accès Campus non autorisé' USING ERRCODE='42501'; END IF;
END $$;
CREATE FUNCTION public.campus_verified_email() RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT lower(email) FROM auth.users WHERE id=auth.uid() AND email_confirmed_at IS NOT NULL
$$;
CREATE FUNCTION public.campus_platform(p_action text DEFAULT 'list', p_data jsonb DEFAULT '{}') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE s uuid; u uuid; BEGIN
 IF NOT public.campus_is_platform_owner() THEN RAISE EXCEPTION 'Accès propriétaire principal requis' USING ERRCODE='42501'; END IF;
 IF p_action='create' THEN
 SELECT id INTO u FROM auth.users WHERE lower(email)=lower(btrim(p_data->>'email')) AND email_confirmed_at IS NOT NULL;
 IF u IS NULL THEN RAISE EXCEPTION 'Le propriétaire doit avoir un compte Deutsch Erfolg confirmé'; END IF;
 INSERT INTO public.campus_schools(name,owner_id) VALUES(btrim(p_data->>'name'),u) RETURNING id INTO s;
 ELSIF p_action='status' THEN
 s:=(p_data->>'school_id')::uuid; UPDATE public.campus_schools SET active=(p_data->>'active')::boolean WHERE id=s;
 ELSIF p_action<>'list' THEN RAISE EXCEPTION 'Action inconnue'; END IF;
 IF s IS NOT NULL THEN INSERT INTO public.campus_audit(school_id,actor,action,target) VALUES(s,auth.uid(),'platform_'||p_action,s); END IF;
 RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id',c.id,'name',c.name,'active',c.active,'theme',c.theme,'owner_email',u.email,'students',(SELECT count(*) FROM public.campus_students x WHERE x.school_id=c.id AND x.active)) ORDER BY c.created_at DESC) FROM public.campus_schools c JOIN auth.users u ON u.id=c.owner_id),'[]');
END $$;
CREATE FUNCTION public.campus_context() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT jsonb_build_object('schools',coalesce((SELECT jsonb_agg(jsonb_build_object('id',c.id,'name',c.name,'theme',c.theme,'owner',c.owner_id=auth.uid(),'permissions',public.campus_permissions(c.id)) ORDER BY c.name) FROM public.campus_schools c WHERE c.active AND (c.owner_id=auth.uid() OR EXISTS(SELECT 1 FROM public.campus_staff m WHERE m.school_id=c.id AND m.user_id=auth.uid()))),'[]'), 'invitations',coalesce((SELECT jsonb_agg(jsonb_build_object('id',i.id,'school',c.name,'kind',i.kind,'role_name',i.role_name,'expires_at',i.expires_at)) FROM public.campus_invites i JOIN public.campus_schools c ON c.id=i.school_id WHERE c.active AND i.email=public.campus_verified_email() AND i.status='pending' AND i.expires_at>now()),'[]'), 'student_schools',coalesce((SELECT jsonb_agg(jsonb_build_object('id',c.id,'name',c.name,'class',k.name,'level',k.level,'schedule',k.schedule,'theme',c.theme)) FROM public.campus_students x JOIN public.campus_schools c ON c.id=x.school_id LEFT JOIN public.campus_classes k ON k.id=x.class_id AND k.school_id=x.school_id WHERE x.user_id=auth.uid() AND x.active AND c.active),'[]'))
$$;
CREATE FUNCTION public.campus_respond(p_invite uuid,p_accept boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE i public.campus_invites%ROWTYPE; n text; BEGIN
 SELECT v.* INTO i FROM public.campus_invites v JOIN public.campus_schools c ON c.id=v.school_id WHERE v.id=p_invite AND v.email=public.campus_verified_email() AND v.status='pending' AND v.expires_at>now() AND c.active FOR UPDATE OF v;
 IF NOT FOUND OR p_accept IS NULL THEN RAISE EXCEPTION 'Invitation indisponible'; END IF;
 IF p_accept THEN
 IF i.kind='staff' THEN
 INSERT INTO public.campus_staff(school_id,user_id,role_name,permissions) VALUES(i.school_id,auth.uid(),i.role_name,i.permissions) ON CONFLICT(school_id,user_id) DO NOTHING;
 ELSE
 IF EXISTS(SELECT 1 FROM public.campus_students WHERE school_id=i.school_id AND user_id=auth.uid()) THEN RAISE EXCEPTION 'Ce compte est déjà affilié'; END IF;
 IF i.student_id IS NOT NULL THEN
 UPDATE public.campus_students SET user_id=auth.uid(),email=i.email WHERE school_id=i.school_id AND id=i.student_id AND user_id IS NULL AND active;
 IF NOT FOUND THEN RAISE EXCEPTION 'Dossier non disponible'; END IF;
 ELSE
 SELECT coalesce(nullif(btrim(full_name),''),i.email) INTO n FROM public.profiles WHERE id=auth.uid();
 INSERT INTO public.campus_students(school_id,user_id,name,email) VALUES(i.school_id,auth.uid(),left(coalesce(n,i.email),150),i.email);
 END IF; END IF; END IF;
 UPDATE public.campus_invites SET status=CASE WHEN p_accept THEN 'accepted' ELSE 'refused' END WHERE id=i.id;
 INSERT INTO public.campus_audit(school_id,actor,action,target) VALUES(i.school_id,auth.uid(),CASE WHEN p_accept THEN 'invite_accepted' ELSE 'invite_refused' END,i.id);
END $$;
CREATE FUNCTION public.campus_data(p_school uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE p text[]:=public.campus_permissions(p_school); j jsonb; BEGIN
 IF auth.uid() IS NULL OR NOT EXISTS(SELECT 1 FROM public.campus_schools c WHERE c.id=p_school AND c.active AND (c.owner_id=auth.uid() OR EXISTS(SELECT 1 FROM public.campus_staff m WHERE m.school_id=c.id AND m.user_id=auth.uid()))) THEN RAISE EXCEPTION 'Accès Campus non autorisé' USING ERRCODE='42501'; END IF;
 RETURN jsonb_build_object('school',(SELECT jsonb_build_object('id',id,'name',name,'theme',theme,'owner',owner_id=auth.uid()) FROM public.campus_schools WHERE id=p_school),'permissions',p,
 'students',CASE WHEN 'students'=ANY(p) OR 'finance'=ANY(p) THEN coalesce((SELECT jsonb_agg(CASE WHEN 'finance'=ANY(p) AND 'students'=ANY(p) THEN to_jsonb(x) WHEN 'students'=ANY(p) THEN to_jsonb(x)-'agreed_price'-'pack_id' ELSE jsonb_build_object('id',x.id,'name',x.name) END ORDER BY x.name) FROM public.campus_students x WHERE x.school_id=p_school),'[]') ELSE '[]' END,
 'classes',CASE WHEN 'classes'=ANY(p) OR 'students'=ANY(p) THEN coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.name) FROM public.campus_classes x WHERE x.school_id=p_school),'[]') ELSE '[]' END,
 'packs',CASE WHEN 'finance'=ANY(p) THEN coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.name) FROM public.campus_packs x WHERE x.school_id=p_school),'[]') ELSE '[]' END,
 'staff',CASE WHEN 'team'=ANY(p) OR 'classes'=ANY(p) THEN coalesce((SELECT jsonb_agg(jsonb_build_object('user_id',m.user_id,'name',coalesce(nullif(f.full_name,''),'Membre'),'role_name',m.role_name,'permissions',CASE WHEN 'team'=ANY(p) THEN to_jsonb(m.permissions) ELSE '[]'::jsonb END) ORDER BY f.full_name) FROM public.campus_staff m LEFT JOIN public.profiles f ON f.id=m.user_id WHERE m.school_id=p_school),'[]') ELSE '[]' END,
 'invoices',CASE WHEN 'finance'=ANY(p) THEN coalesce((SELECT jsonb_agg(to_jsonb(x)||jsonb_build_object('paid',coalesce((SELECT sum(y.amount) FROM public.campus_payments y WHERE y.school_id=p_school AND y.invoice_id=x.id AND y.voided_at IS NULL),0)) ORDER BY x.due_date) FROM public.campus_invoices x WHERE x.school_id=p_school),'[]') ELSE '[]' END,
 'payments',CASE WHEN 'finance'=ANY(p) THEN coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.received_at DESC) FROM public.campus_payments x WHERE x.school_id=p_school),'[]') ELSE '[]' END,
 'invites',coalesce((SELECT jsonb_agg(to_jsonb(x)-'permissions' ORDER BY x.created_at DESC) FROM public.campus_invites x WHERE x.school_id=p_school AND ((x.kind='student' AND 'students'=ANY(p)) OR (x.kind='staff' AND 'team'=ANY(p)))),'[]'),
 'audit',CASE WHEN 'team'=ANY(p) THEN coalesce((SELECT jsonb_agg(to_jsonb(a)) FROM (SELECT * FROM public.campus_audit WHERE school_id=p_school ORDER BY id DESC LIMIT 100) a),'[]') ELSE '[]' END);
END $$;
CREATE FUNCTION public.campus_action(p_school uuid,p_action text,p_data jsonb DEFAULT '{}') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE t uuid; c uuid; u uuid; a numeric; remaining numeric; em text; k text; r text; ps text[]; is_owner boolean; BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Connexion requise'; END IF;
 SELECT owner_id=auth.uid() INTO is_owner FROM public.campus_schools WHERE id=p_school AND active;
 IF p_action IN ('invite_staff','staff_update','staff_remove','revoke_staff_invite') THEN
  IF is_owner IS DISTINCT FROM true THEN RAISE EXCEPTION 'Réservé au propriétaire' USING ERRCODE='42501'; END IF;
 ELSIF p_action IN ('student_add','student_update','invite_student','revoke_student_invite') THEN PERFORM public.campus_require(p_school,'students');
 ELSIF p_action='class_add' THEN PERFORM public.campus_require(p_school,'classes');
 ELSIF p_action IN ('pack_add','invoice_add','payment_add','payment_void','student_price') THEN PERFORM public.campus_require(p_school,'finance');
 ELSIF p_action='theme' THEN PERFORM public.campus_require(p_school,'settings');
 ELSE RAISE EXCEPTION 'Action inconnue'; END IF;
 IF p_action='student_add' THEN
 INSERT INTO public.campus_students(school_id,name,email,phone,class_id) VALUES(p_school,btrim(p_data->>'name'),nullif(lower(btrim(p_data->>'email')),''),nullif(btrim(p_data->>'phone'),''),nullif(p_data->>'class_id','')::uuid) RETURNING id INTO t;
 ELSIF p_action='student_update' THEN
 t:=(p_data->>'id')::uuid; UPDATE public.campus_students SET name=btrim(p_data->>'name'),phone=nullif(btrim(p_data->>'phone'),''),class_id=nullif(p_data->>'class_id','')::uuid WHERE school_id=p_school AND id=t;
 IF NOT FOUND THEN RAISE EXCEPTION 'Dossier introuvable'; END IF;
 ELSIF p_action='student_price' THEN
 t:=(p_data->>'id')::uuid; UPDATE public.campus_students SET agreed_price=(p_data->>'price')::numeric,pack_id=nullif(p_data->>'pack_id','')::uuid WHERE school_id=p_school AND id=t;
 IF NOT FOUND THEN RAISE EXCEPTION 'Dossier introuvable'; END IF;
 ELSIF p_action='class_add' THEN
 INSERT INTO public.campus_classes(school_id,name,level,teacher_id,schedule) VALUES(p_school,btrim(p_data->>'name'),p_data->>'level',nullif(p_data->>'teacher_id','')::uuid,coalesce(p_data->>'schedule','')) RETURNING id INTO t;
 ELSIF p_action='pack_add' THEN
 INSERT INTO public.campus_packs(school_id,name,price) VALUES(p_school,btrim(p_data->>'name'),(p_data->>'price')::numeric) RETURNING id INTO t;
 ELSIF p_action='invoice_add' THEN
 INSERT INTO public.campus_invoices(school_id,student_id,label,amount,due_date) VALUES(p_school,(p_data->>'student_id')::uuid,btrim(p_data->>'label'),(p_data->>'amount')::numeric,(p_data->>'due_date')::date) RETURNING id INTO t;
 ELSIF p_action='payment_add' THEN
 c:=(p_data->>'invoice_id')::uuid; a:=(p_data->>'amount')::numeric(12,2);
 PERFORM 1 FROM public.campus_invoices WHERE school_id=p_school AND id=c FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Échéance introuvable'; END IF;
 SELECT x.amount-coalesce((SELECT sum(y.amount) FROM public.campus_payments y WHERE y.school_id=p_school AND y.invoice_id=c AND y.voided_at IS NULL),0) INTO remaining FROM public.campus_invoices x WHERE x.school_id=p_school AND x.id=c;
 IF a IS NULL OR a='NaN'::numeric OR a<=0 OR a>remaining THEN RAISE EXCEPTION 'Montant supérieur au solde ou invalide'; END IF;
 INSERT INTO public.campus_payments(school_id,invoice_id,amount,method,recorded_by) VALUES(p_school,c,a,p_data->>'method',auth.uid()) RETURNING id INTO t;
 ELSIF p_action='payment_void' THEN
 t:=(p_data->>'id')::uuid; IF length(coalesce(btrim(p_data->>'reason'),''))<3 THEN RAISE EXCEPTION 'Motif obligatoire'; END IF;
 SELECT invoice_id INTO c FROM public.campus_payments WHERE school_id=p_school AND id=t; PERFORM 1 FROM public.campus_invoices WHERE school_id=p_school AND id=c FOR UPDATE;
 UPDATE public.campus_payments SET voided_at=now(),void_reason=btrim(p_data->>'reason') WHERE school_id=p_school AND id=t AND voided_at IS NULL;
 IF NOT FOUND THEN RAISE EXCEPTION 'Paiement indisponible'; END IF;
 ELSIF p_action='theme' THEN UPDATE public.campus_schools SET theme=p_data->>'theme' WHERE id=p_school; t:=p_school;
 ELSIF p_action IN ('invite_student','invite_staff') THEN
 PERFORM 1 FROM public.campus_schools WHERE id=p_school FOR UPDATE;
 k:=CASE WHEN p_action='invite_student' THEN 'student' ELSE 'staff' END; em:=lower(btrim(p_data->>'email'));
 IF em IS NULL OR length(em)>254 OR em !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' THEN RAISE EXCEPTION 'Adresse e-mail invalide'; END IF;
 IF (SELECT count(*) FROM public.campus_invites WHERE school_id=p_school AND created_at>now()-interval '1 hour')>=60 THEN RAISE EXCEPTION 'Limite horaire atteinte'; END IF;
 IF k='student' THEN c:=nullif(p_data->>'student_id','')::uuid; IF c IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.campus_students WHERE school_id=p_school AND id=c AND user_id IS NULL AND active) THEN RAISE EXCEPTION 'Dossier indisponible'; END IF; ps:='{}';
 ELSE r:=btrim(p_data->>'role_name'); IF coalesce(length(r),0) NOT BETWEEN 1 AND 60 THEN RAISE EXCEPTION 'Rôle invalide'; END IF;
 SELECT coalesce(array_agg(DISTINCT v),'{}') INTO ps FROM jsonb_array_elements_text(coalesce(p_data->'permissions','[]')) v WHERE v IN ('students','classes','finance','settings'); END IF;
 UPDATE public.campus_invites SET status='revoked' WHERE school_id=p_school AND email=em AND kind=k AND status='pending' AND expires_at<=now();
 INSERT INTO public.campus_invites(school_id,email,kind,student_id,role_name,permissions) VALUES(p_school,em,k,c,r,ps) RETURNING id INTO t;
 ELSIF p_action IN ('revoke_staff_invite','revoke_student_invite') THEN
 t:=(p_data->>'id')::uuid; UPDATE public.campus_invites SET status='revoked' WHERE school_id=p_school AND id=t AND status='pending' AND kind=CASE WHEN p_action='revoke_staff_invite' THEN 'staff' ELSE 'student' END; IF NOT FOUND THEN RAISE EXCEPTION 'Invitation indisponible'; END IF;
 ELSIF p_action='staff_update' THEN
 t:=(p_data->>'id')::uuid; r:=btrim(p_data->>'role_name'); IF coalesce(length(r),0) NOT BETWEEN 1 AND 60 THEN RAISE EXCEPTION 'Rôle invalide'; END IF;
 SELECT coalesce(array_agg(DISTINCT v),'{}') INTO ps FROM jsonb_array_elements_text(coalesce(p_data->'permissions','[]')) v WHERE v IN ('students','classes','finance','settings');
 UPDATE public.campus_staff SET role_name=r,permissions=ps WHERE school_id=p_school AND user_id=t; IF NOT FOUND THEN RAISE EXCEPTION 'Membre introuvable'; END IF;
 ELSIF p_action='staff_remove' THEN
 t:=(p_data->>'id')::uuid; UPDATE public.campus_classes SET teacher_id=NULL WHERE school_id=p_school AND teacher_id=t; DELETE FROM public.campus_staff WHERE school_id=p_school AND user_id=t; IF NOT FOUND THEN RAISE EXCEPTION 'Membre introuvable'; END IF;
 END IF;
 INSERT INTO public.campus_audit(school_id,actor,action,target) VALUES(p_school,auth.uid(),p_action,t);
END $$;
-- No default EXECUTE privileges on security-definer helpers.
REVOKE ALL ON FUNCTION public.campus_is_platform_owner(),public.campus_permissions(uuid),public.campus_require(uuid,text),public.campus_verified_email(),public.campus_platform(text,jsonb),public.campus_context(),public.campus_respond(uuid,boolean),public.campus_data(uuid),public.campus_action(uuid,text,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.campus_platform(text,jsonb),public.campus_context(),public.campus_respond(uuid,boolean),public.campus_data(uuid),public.campus_action(uuid,text,jsonb) TO authenticated;
COMMIT;
