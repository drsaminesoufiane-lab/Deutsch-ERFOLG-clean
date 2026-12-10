begin;
CREATE OR REPLACE FUNCTION public.de_arena_award_v74(p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE m public.de_arena_matches_v74%ROWTYPE; u uuid; sa integer; sb integer; ca integer; cb integer; x integer; c integer; factor numeric; pl text; d date; used_x bigint; used_c bigint; won boolean; perfect boolean;
BEGIN
 SELECT * INTO m FROM public.de_arena_matches_v74 WHERE id=p_id AND state='finished'; IF NOT FOUND THEN RETURN; END IF;
 IF EXISTS(SELECT 1 FROM public.de_arena_rewards_v74 WHERE match_id=p_id) THEN RETURN; END IF;
 SELECT coalesce(sum(points) FILTER(WHERE player=m.a),0),coalesce(sum(points) FILTER(WHERE player=m.b),0),count(*) FILTER(WHERE player=m.a),count(*) FILTER(WHERE player=m.b) INTO sa,sb,ca,cb FROM public.de_arena_answers_v74 WHERE match_id=p_id;
 d:=(m.finished_at AT TIME ZONE 'Africa/Casablanca')::date;
 IF ca<ceil(m.question_count*0.8) OR cb<ceil(m.question_count*0.8) OR EXISTS(SELECT 1 FROM public.de_arena_rewards_v74 r JOIN public.de_arena_matches_v74 old ON old.id=r.match_id WHERE (old.a=m.a AND old.b=m.b OR old.a=m.b AND old.b=m.a) AND (r.earned_at AT TIME ZONE 'Africa/Casablanca')::date=d) THEN RETURN; END IF;
 -- Serialize only these two student reward rows; the primary wallet is updated later by the idempotent bridge.
 FOR u IN SELECT v FROM unnest(ARRAY[m.a,m.b]) v ORDER BY v LOOP
  IF public.de_coin_tier_v59(u) IS NULL THEN CONTINUE; END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('de-coin-v59:'||u::text,0));
  SELECT upper(level::text) INTO pl FROM public.profiles WHERE id=u;
  factor:=CASE coalesce(array_position(ARRAY['A1','A2','B1','B2'],m.level)-array_position(ARRAY['A1','A2','B1','B2'],pl),0) WHEN -3 THEN .25 WHEN -2 THEN .25 WHEN -1 THEN .5 WHEN 0 THEN 1 ELSE 1.25 END;
  IF m.forfeit_by IS NOT NULL AND u=m.forfeit_by THEN CONTINUE; END IF;
  won:=CASE WHEN m.forfeit_by IS NOT NULL THEN u<>m.forfeit_by ELSE (u=m.a AND sa>sb OR u=m.b AND sb>sa) END;
  SELECT count(*)=m.question_count INTO perfect FROM public.de_arena_answers_v74 WHERE match_id=p_id AND player=u AND correct;
  -- At least one correct answer to receive XP; winner and perfect bonuses.
  IF NOT EXISTS(SELECT 1 FROM public.de_arena_answers_v74 WHERE match_id=p_id AND player=u AND correct) THEN CONTINUE; END IF;
  x:=floor((5+CASE WHEN won THEN 20 ELSE 0 END+CASE WHEN perfect THEN 10 ELSE 0 END)*factor*m.question_count/10.0);
  c:=floor((CASE WHEN won THEN 5 ELSE 0 END+CASE WHEN perfect THEN 5 ELSE 0 END)*factor*m.question_count/10.0);
  SELECT coalesce(sum(xp),0),coalesce(sum(coins),0) INTO used_x,used_c FROM public.de_arena_rewards_v74 WHERE student_id=u AND (earned_at AT TIME ZONE 'Africa/Casablanca')::date=d;
  x:=greatest(0,least(x,60-used_x)); c:=greatest(0,least(c,15-used_c)); IF public.de_coin_tier_v59(u)='admin' THEN c:=0; END IF;
  INSERT INTO public.de_arena_rewards_v74(match_id,student_id,xp,coins,earned_at) VALUES(p_id,u,x,c,m.finished_at);
  INSERT INTO public.de_arena_reward_outbox_v1(award_key,source,game_id,student_id,level,mode,requested_xp,requested_coins,result) VALUES('de-arena:v1:duel:'||p_id::text||':'||u::text,'duel',p_id,u,m.level,m.question_count::text,x,c,jsonb_build_object('score_a',sa,'score_b',sb,'forfeit_by',m.forfeit_by)) ON CONFLICT(source,game_id,student_id) DO NOTHING;
 END LOOP;
END $function$;

create or replace function public.de_coin_tier_v59(p_user uuid) returns text language sql stable security definer set search_path='' as $f$
 select case when c.valid_until<=clock_timestamp() then null when c.role='admin' or c.is_admin then 'admin' when c.role<>'student' then null when c.is_pro and (c.pro_until is null or c.pro_until>clock_timestamp()) then 'pro' when c.campus_active then 'campus' else 'free' end from public.de_arena_player_context_v1 c where c.id=p_user;
$f$;
revoke all on function public.de_coin_tier_v59(uuid) from public,anon,authenticated; grant execute on function public.de_coin_tier_v59(uuid) to service_role;
-- Source RPC port from DE_Arena_46_fonctions.json. Installs only in the Arena project.
create index if not exists de_battle_expiry_v83 on public.de_battle_rooms_v83(expires_at) where state in ('lobby','question','review');

create or replace function public.de_arena_identity_v1(p_names text[])
returns jsonb language plpgsql stable security definer set search_path='' as $function$
declare result jsonb;
begin
 if auth.uid() is null or p_names is null or cardinality(p_names)>100 then raise exception 'account_not_allowed' using errcode='42501'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('pseudonym',c.pseudonym,'avatar',coalesce(c.avatar,'student'),'rank_key',coalesce(c.reward_badge,'none'))),'[]'::jsonb) into result from public.de_arena_player_context_v1 c where c.valid_until>clock_timestamp() and c.tier in ('free','pro','campus','admin') and c.chosen and c.participating and c.pseudonym=any(p_names);
 return result;
end
$function$;
revoke all on function public.de_arena_identity_v1(text[]) from public,anon,authenticated; grant execute on function public.de_arena_identity_v1(text[]) to service_role;

CREATE OR REPLACE FUNCTION public.de_arena_blocked_v75(p_user uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 SELECT EXISTS(SELECT 1 FROM public.de_arena_sanctions_v75 WHERE student_id=p_user AND blocked_until>now())
$function$;

CREATE OR REPLACE FUNCTION public.de_arena_grade_v75(p_kind text, p_accepted jsonb, p_answer jsonb)
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 SELECT CASE WHEN p_answer IS NULL THEN false
 WHEN p_kind='fill' THEN CASE WHEN jsonb_typeof(p_answer)='string' THEN EXISTS(SELECT 1 FROM jsonb_array_elements_text(p_accepted) v WHERE regexp_replace(btrim(v),'[[:space:]]+',' ','g')=regexp_replace(btrim(p_answer #>> '{}'),'[[:space:]]+',' ','g')) ELSE false END
 ELSE EXISTS(SELECT 1 FROM jsonb_array_elements(p_accepted) v WHERE v=p_answer) END
$function$;

CREATE OR REPLACE FUNCTION public.de_arena_sanction_status_v75(p_user uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 SELECT jsonb_build_object('blocked_until',(SELECT blocked_until FROM public.de_arena_sanctions_v75 WHERE student_id=p_user AND blocked_until>now()),'released_at',(SELECT released_at FROM public.de_arena_sanctions_v75 WHERE student_id=p_user),'abandons',(SELECT count(*) FROM public.de_arena_sanction_log_v75 WHERE student_id=p_user AND action='abandon' AND at>greatest(now()-interval '7 days',coalesce((SELECT reset_at FROM public.de_arena_sanctions_v75 WHERE student_id=p_user),'-infinity'::timestamptz))))
$function$;

CREATE OR REPLACE FUNCTION public.de_arena_tick_v74(p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE m public.de_arena_matches_v74%ROWTYPE; stamp timestamptz:=clock_timestamp(); duration integer; missing_a boolean; missing_b boolean; resume_at timestamptz;
BEGIN
 SELECT * INTO m FROM public.de_arena_matches_v74 WHERE id=p_id FOR UPDATE; IF NOT FOUND THEN RETURN; END IF;
 IF m.state IN ('queue','invited','accepted') AND m.expires_at<=stamp THEN UPDATE public.de_arena_matches_v74 SET state='cancelled' WHERE id=p_id; RETURN; END IF;
 IF m.state NOT IN ('question','review') THEN RETURN; END IF;
 IF m.version=75 THEN
  missing_a:=m.seen_a IS NULL OR m.seen_a<=stamp-interval '60 seconds'; missing_b:=m.seen_b IS NULL OR m.seen_b<=stamp-interval '60 seconds';
  IF missing_a AND missing_b THEN UPDATE public.de_arena_matches_v74 SET state='cancelled',finish_reason='both_disconnected',finished_at=stamp WHERE id=p_id; RETURN;
  ELSIF missing_a OR missing_b THEN UPDATE public.de_arena_matches_v74 SET state='finished',finished_at=stamp,forfeit_by=CASE WHEN missing_a THEN m.a ELSE m.b END,finish_reason='disconnected',paused_at=NULL WHERE id=p_id; PERFORM public.de_arena_award_v74(p_id); RETURN; END IF;
 END IF;
 IF m.expires_at<=stamp THEN UPDATE public.de_arena_matches_v74 SET state='cancelled',finish_reason='expired' WHERE id=p_id; RETURN; END IF;
 IF m.pause_request_until<=stamp THEN UPDATE public.de_arena_matches_v74 SET pause_by=NULL,pause_request_until=NULL WHERE id=p_id; END IF;
 IF m.paused_at IS NOT NULL THEN
  IF stamp<m.pause_until THEN RETURN; END IF;
  resume_at:=m.pause_until;
  UPDATE public.de_arena_matches_v74 SET starts_at=starts_at+(resume_at-m.paused_at),deadline=deadline+(resume_at-m.paused_at),paused_at=NULL,pause_until=NULL WHERE id=p_id;
  SELECT * INTO m FROM public.de_arena_matches_v74 WHERE id=p_id;
 END IF;
 IF m.state='question' AND (stamp>=m.deadline OR (SELECT count(*) FROM public.de_arena_answers_v74 WHERE match_id=p_id AND idx=m.idx)=2) THEN
  UPDATE public.de_arena_matches_v74 SET state='review',deadline=stamp+interval '5 seconds',pause_by=NULL,pause_request_until=NULL WHERE id=p_id;
 ELSIF m.state='review' AND stamp>=m.deadline THEN
  IF m.idx>=m.question_count THEN UPDATE public.de_arena_matches_v74 SET state='finished',finished_at=stamp,finish_reason='completed' WHERE id=p_id; PERFORM public.de_arena_award_v74(p_id);
  ELSE SELECT seconds INTO duration FROM public.de_arena_questions_v74 WHERE id=m.question_ids[m.idx+1];
   UPDATE public.de_arena_matches_v74 SET state='question',idx=idx+1,starts_at=stamp,deadline=stamp+make_interval(secs=>coalesce(duration,20)) WHERE id=p_id;
  END IF;
 END IF;
END $function$;

CREATE OR REPLACE FUNCTION public.de_arena_v76(p_action text DEFAULT 'home'::text, p_id uuid DEFAULT NULL::uuid, p_level text DEFAULT NULL::text, p_name text DEFAULT NULL::text, p_choice integer DEFAULT NULL::integer, p_idx integer DEFAULT NULL::integer, p_answer jsonb DEFAULT NULL::jsonb, p_count integer DEFAULT 10)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE u uuid:=auth.uid(); me text; opponent uuid; oname text; m public.de_arena_matches_v74%ROWTYPE; q public.de_arena_questions_v74%ROWTYPE; stamp timestamptz; tier text; campus boolean; profile_level text; ids text[]; is_a boolean; pts integer; elapsed integer; streak integer; result jsonb; arr jsonb; sa integer; sb integer; reward jsonb; duration integer; supplied jsonb; ok boolean; legacy_choice integer;
BEGIN
 IF u IS NULL THEN RAISE EXCEPTION 'authentication_required'; END IF;
 tier:=public.de_coin_tier_v59(u); IF tier IS NULL THEN RAISE EXCEPTION 'account_not_allowed'; END IF;
 SELECT upper(level::text) INTO profile_level FROM public.profiles WHERE id=u;
 SELECT EXISTS(SELECT 1 FROM public.campus_students WHERE user_id=u AND active) INTO campus;
 SELECT pseudonym INTO me FROM public.league_members WHERE student_id=u AND chosen AND participating;
 IF p_action='home' THEN
  FOR m IN SELECT * FROM public.de_arena_matches_v74 WHERE (a=u OR b=u) AND state IN ('question','review') AND (expires_at<=clock_timestamp() OR seen_a<=clock_timestamp()-interval '60 seconds' OR seen_b<=clock_timestamp()-interval '60 seconds') LOOP
   PERFORM public.de_arena_tick_v74(m.id);
  END LOOP;
  SELECT coalesce(jsonb_agg(z ORDER BY z->>'created_at' DESC),'[]'::jsonb) INTO arr FROM (SELECT jsonb_build_object('id',id,'name',CASE WHEN a=u THEN name_b ELSE name_a END,'level',level,'question_count',question_count,'state',state,'incoming',b=u,'created_at',created_at) z FROM public.de_arena_matches_v74 WHERE (a=u OR b=u) AND (state IN ('question','review') AND expires_at>clock_timestamp() OR state IN ('queue','invited','accepted') AND expires_at>clock_timestamp() OR state IN ('finished','cancelled') AND created_at>clock_timestamp()-interval '24 hours') ORDER BY created_at DESC LIMIT 20) t;
  RETURN jsonb_build_object('name',me,'level',coalesce(profile_level,'A1'),'pro',tier IN ('pro','campus','admin'),'campus',campus,'matches',arr,'sanction',public.de_arena_sanction_status_v75(u));
 END IF;
 IF me IS NULL THEN RAISE EXCEPTION 'pseudonym_required'; END IF;
 IF p_action IN ('players','invite','quick','accept','ready') AND public.de_arena_blocked_v75(u) THEN RAISE EXCEPTION 'arena_suspended'; END IF;
 IF p_action='players' THEN
  IF length(trim(coalesce(p_name,'')))<2 THEN RETURN '[]'::jsonb; END IF;
  SELECT coalesce(jsonb_agg(z),'[]'::jsonb) INTO arr FROM (SELECT jsonb_build_object('name',l.pseudonym,'avatar',coalesce(r.avatar,'student'),'rank',coalesce(r.reward_badge,'')) z FROM public.league_members l LEFT JOIN public.de_rewards_profile_v73 r ON r.user_id=l.student_id WHERE l.student_id<>u AND l.chosen AND l.participating AND left(lower(l.pseudonym),length(trim(p_name)))=lower(trim(p_name)) AND public.de_coin_tier_v59(l.student_id) IS NOT NULL AND NOT public.de_arena_blocked_v75(l.student_id) ORDER BY l.pseudonym LIMIT 15) t;
  RETURN arr;
 END IF;
 IF p_action NOT IN ('state','home','players') THEN PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('de-arena-player:'||u::text,0)); END IF; stamp:=clock_timestamp();
 IF p_action IN ('invite','quick','accept','ready') AND public.de_arena_blocked_v75(u) THEN RAISE EXCEPTION 'arena_suspended'; END IF;
 IF p_action IN ('invite','quick') THEN
  IF p_count IS NULL OR p_count NOT IN (5,10,20) THEN RAISE EXCEPTION 'invalid_format'; END IF;
  IF p_level IS NULL OR p_level NOT IN ('A1','A2','B1','B2') THEN RAISE EXCEPTION 'invalid_level'; END IF;
  IF EXISTS(SELECT 1 FROM public.de_arena_matches_v74 WHERE (a=u OR b=u) AND state IN ('queue','accepted','question','review') AND expires_at>stamp) THEN RAISE EXCEPTION 'active_match'; END IF;
  IF (SELECT count(*) FROM public.de_arena_matches_v74 WHERE a=u AND created_at>stamp-interval '1 hour')>=12 THEN RAISE EXCEPTION 'rate_limit'; END IF;
  IF p_action='quick' THEN
   SELECT * INTO m FROM public.de_arena_matches_v74 k WHERE k.state='queue' AND k.level=p_level AND k.question_count=p_count AND k.a<>u AND k.expires_at>stamp AND EXISTS(SELECT 1 FROM public.league_members l WHERE l.student_id=k.a AND l.chosen AND l.participating) AND public.de_coin_tier_v59(k.a) IS NOT NULL AND NOT public.de_arena_blocked_v75(k.a) ORDER BY k.created_at LIMIT 1 FOR UPDATE;
   IF FOUND THEN UPDATE public.de_arena_matches_v74 SET b=u,name_b=me,state='accepted',expires_at=stamp+interval '24 hours' WHERE id=m.id RETURNING * INTO m;
   ELSE INSERT INTO public.de_arena_matches_v74(a,name_a,level,question_count,state,expires_at) VALUES(u,me,p_level,p_count,'queue',stamp+interval '10 minutes') RETURNING * INTO m; END IF;
  ELSE
   SELECT student_id,pseudonym INTO opponent,oname FROM public.league_members WHERE lower(pseudonym)=lower(trim(p_name)) AND chosen AND participating AND student_id<>u;
   IF opponent IS NULL OR public.de_coin_tier_v59(opponent) IS NULL OR public.de_arena_blocked_v75(opponent) THEN RAISE EXCEPTION 'player_unavailable'; END IF;

    SELECT * INTO m
    FROM public.de_arena_matches_v74
    WHERE state IN ('invited','accepted')
      AND expires_at > stamp
      AND (
        (a=u AND b=opponent)
        OR (a=opponent AND b=u)
      )
    ORDER BY created_at DESC
    LIMIT 1;

    IF FOUND THEN
        RETURN jsonb_build_object('id',m.id);
    END IF;

   INSERT INTO public.de_arena_matches_v74(a,b,name_a,name_b,level,question_count,state,expires_at) VALUES(u,opponent,me,oname,p_level,p_count,'invited',stamp+interval '24 hours') RETURNING * INTO m;
  END IF;
  RETURN jsonb_build_object('id',m.id);
 END IF;
 IF p_action='state' THEN
  SELECT * INTO m FROM public.de_arena_matches_v74 WHERE id=p_id AND (a=u OR b=u);
 ELSE
  SELECT * INTO m FROM public.de_arena_matches_v74 WHERE id=p_id AND (a=u OR b=u) FOR UPDATE;
 END IF;
 IF NOT FOUND THEN RAISE EXCEPTION 'match_not_found'; END IF;
 IF p_action<>'state' THEN PERFORM public.de_arena_tick_v74(p_id); SELECT * INTO m FROM public.de_arena_matches_v74 WHERE id=p_id; END IF;
 stamp:=clock_timestamp();
 IF p_action='state' AND m.state IN ('queue','invited','accepted','question','review') AND (m.expires_at<=stamp OR (m.state IN ('question','review') AND (m.deadline<=stamp OR m.seen_a IS NULL OR m.seen_b IS NULL OR m.seen_a<=stamp-interval '60 seconds' OR m.seen_b<=stamp-interval '60 seconds'))) THEN
  PERFORM public.de_arena_tick_v74(p_id);
  SELECT * INTO m FROM public.de_arena_matches_v74 WHERE id=p_id;
 END IF;
 is_a:=m.a=u; stamp:=clock_timestamp();
 IF p_action='state' AND m.state IN ('question','review') THEN
  IF is_a AND (m.seen_a IS NULL OR m.seen_a<=stamp-interval '15 seconds') THEN UPDATE public.de_arena_matches_v74 SET seen_a=stamp WHERE id=p_id AND (seen_a IS NULL OR seen_a<=stamp-interval '15 seconds');
  ELSIF NOT is_a AND (m.seen_b IS NULL OR m.seen_b<=stamp-interval '15 seconds') THEN UPDATE public.de_arena_matches_v74 SET seen_b=stamp WHERE id=p_id AND (seen_b IS NULL OR seen_b<=stamp-interval '15 seconds'); END IF;
  SELECT * INTO m FROM public.de_arena_matches_v74 WHERE id=p_id;
 END IF;
 -- Terminal state must be returned even if a queued UI action arrives late.
 IF m.state IN ('finished','cancelled') THEN p_action:='state'; END IF;
 IF p_action IN ('accept','ready') AND (public.de_arena_blocked_v75(m.a) OR public.de_arena_blocked_v75(m.b)) THEN RAISE EXCEPTION 'arena_suspended'; END IF;
 IF p_action='accept' THEN
  IF m.state<>'invited' OR is_a THEN RAISE EXCEPTION 'invalid_action'; END IF;
  IF EXISTS(SELECT 1 FROM public.de_arena_matches_v74 WHERE id<>p_id AND (a IN (m.a,m.b) OR b IN (m.a,m.b)) AND state IN ('queue','accepted','question','review') AND expires_at>stamp) THEN RAISE EXCEPTION 'active_match'; END IF;
  UPDATE public.de_arena_matches_v74 SET state='accepted' WHERE id=p_id;
 ELSIF p_action='cancel' THEN
  IF m.state NOT IN ('queue','invited','accepted') THEN RAISE EXCEPTION 'invalid_action'; END IF;
  UPDATE public.de_arena_matches_v74 SET state='cancelled' WHERE id=p_id;
 ELSIF p_action='ready' THEN
  IF m.state<>'accepted' THEN RAISE EXCEPTION 'invalid_action'; END IF;
  IF public.de_coin_tier_v59(m.a) IS NULL OR public.de_coin_tier_v59(m.b) IS NULL OR (SELECT count(*) FROM public.league_members WHERE student_id IN (m.a,m.b) AND chosen AND participating)<>2 THEN RAISE EXCEPTION 'player_unavailable'; END IF;
  IF is_a THEN UPDATE public.de_arena_matches_v74 SET ready_a=stamp WHERE id=p_id; ELSE UPDATE public.de_arena_matches_v74 SET ready_b=stamp WHERE id=p_id; END IF;
  SELECT * INTO m FROM public.de_arena_matches_v74 WHERE id=p_id;
  IF m.ready_a>stamp-interval '30 seconds' AND m.ready_b>stamp-interval '30 seconds' THEN
   WITH numbered AS (SELECT id,kind,family,row_number() OVER(PARTITION BY family ORDER BY random()) rn FROM public.de_arena_questions_v74 WHERE level=m.level),
       unique_families AS (SELECT id,kind FROM numbered WHERE rn=1),
       diversified AS (SELECT id,row_number() OVER(PARTITION BY kind ORDER BY random()) priority FROM unique_families),
       chosen AS (SELECT id FROM diversified ORDER BY priority,random() LIMIT m.question_count)
   SELECT array_agg(id ORDER BY random()) INTO ids FROM chosen;
   IF coalesce(cardinality(ids),0)<>m.question_count THEN RAISE EXCEPTION 'question_bank_empty'; END IF;
   SELECT seconds INTO duration FROM public.de_arena_questions_v74 WHERE id=ids[1];
   UPDATE public.de_arena_matches_v74 SET version=75,state='question',question_ids=ids,starts_at=stamp+interval '3 seconds',deadline=stamp+make_interval(secs=>3+duration),expires_at=stamp+make_interval(mins=>CASE WHEN m.question_count=20 THEN 45 ELSE 30 END),seen_a=stamp,seen_b=stamp WHERE id=p_id;
  END IF;
 ELSIF p_action='forfeit' THEN
  IF m.state NOT IN ('question','review') THEN RAISE EXCEPTION 'invalid_action'; END IF;
  UPDATE public.de_arena_matches_v74 SET state='finished',finished_at=stamp,forfeit_by=u,finish_reason='forfeit',paused_at=NULL,pause_until=NULL,pause_by=NULL,pause_request_until=NULL WHERE id=p_id;
  PERFORM public.de_arena_award_v74(p_id);
 ELSIF p_action='pause_request' THEN
  IF m.state='question' AND stamp>=m.starts_at AND m.paused_at IS NULL AND m.pause_count<2 AND (m.pause_request_until IS NULL OR m.pause_request_until<=stamp) AND m.deadline>stamp+interval '3 seconds' THEN
   UPDATE public.de_arena_matches_v74 SET pause_by=u,pause_request_until=stamp+interval '15 seconds' WHERE id=p_id;
  END IF;
 ELSIF p_action IN ('pause_accept','pause_decline') THEN
  IF m.state='question' AND m.pause_by IS NOT NULL AND m.pause_by<>u AND m.pause_request_until>stamp AND m.paused_at IS NULL THEN
   IF p_action='pause_accept' AND m.pause_count<2 AND stamp<m.deadline THEN
    UPDATE public.de_arena_matches_v74 SET paused_at=stamp,pause_until=stamp+interval '90 seconds',pause_count=pause_count+1,pause_by=NULL,pause_request_until=NULL WHERE id=p_id;
   ELSE UPDATE public.de_arena_matches_v74 SET pause_by=NULL,pause_request_until=NULL WHERE id=p_id; END IF;
  END IF;
 ELSIF p_action='resume' THEN
  IF m.state='question' AND m.paused_at IS NOT NULL THEN
   UPDATE public.de_arena_matches_v74 SET starts_at=starts_at+(stamp-m.paused_at),deadline=deadline+(stamp-m.paused_at),paused_at=NULL,pause_until=NULL WHERE id=p_id;
  END IF;
 ELSIF p_action='answer' THEN
  IF m.state='question' AND p_idx=m.idx AND stamp>=m.starts_at AND stamp<m.deadline AND m.paused_at IS NULL THEN
   SELECT * INTO q FROM public.de_arena_questions_v74 WHERE id=m.question_ids[m.idx]; duration:=q.seconds*1000;
   supplied:=coalesce(p_answer,to_jsonb(p_choice));
   IF supplied IS NULL OR octet_length(supplied::text)>1024 THEN RAISE EXCEPTION 'invalid_answer'; END IF;
   IF q.kind IN ('choice','boolean','reading') AND NOT EXISTS(SELECT 1 FROM generate_series(0,cardinality(q.options)-1) z(i) WHERE to_jsonb(z.i)=supplied) THEN RAISE EXCEPTION 'invalid_answer'; END IF;
   IF q.kind='fill' AND (jsonb_typeof(supplied)<>'string' OR length(supplied #>> '{}')>160) THEN RAISE EXCEPTION 'invalid_answer'; END IF;
   IF q.kind IN ('order','match') THEN
    IF jsonb_typeof(supplied)<>'array' THEN RAISE EXCEPTION 'invalid_answer'; END IF;
    IF jsonb_array_length(supplied)<>cardinality(q.options) OR EXISTS(SELECT 1 FROM jsonb_array_elements(supplied) z WHERE NOT EXISTS(SELECT 1 FROM generate_series(0,cardinality(q.options)-1) i WHERE to_jsonb(i)=z)) OR (SELECT count(DISTINCT z) FROM jsonb_array_elements(supplied) z)<>cardinality(q.options) THEN RAISE EXCEPTION 'invalid_answer'; END IF;
   END IF;
   elapsed:=greatest(0,least(duration,floor(extract(epoch FROM stamp-m.starts_at)*1000)::integer));
   SELECT count(*) INTO streak FROM public.de_arena_answers_v74 WHERE match_id=p_id AND player=u AND correct AND idx BETWEEN m.idx-2 AND m.idx-1;
   ok:=public.de_arena_grade_v75(q.kind,q.accepted,supplied);
   pts:=CASE WHEN ok THEN 80+floor((duration-elapsed)*20.0/duration)::integer+CASE WHEN streak=2 THEN 15 ELSE 0 END ELSE 0 END;
   legacy_choice:=CASE WHEN q.kind IN ('choice','boolean','reading') THEN (supplied #>> '{}')::integer ELSE 0 END;
   INSERT INTO public.de_arena_answers_v74(match_id,player,idx,choice,correct,ms,points,answer) VALUES(p_id,u,m.idx,legacy_choice,ok,elapsed,pts,supplied) ON CONFLICT DO NOTHING;
   PERFORM public.de_arena_tick_v74(p_id);
  END IF;
 ELSIF p_action<>'state' THEN RAISE EXCEPTION 'invalid_action'; END IF;
 SELECT * INTO m FROM public.de_arena_matches_v74 WHERE id=p_id;
 -- No scores for the current question before it is closed.
 SELECT coalesce(sum(points) FILTER(WHERE player=m.a),0),coalesce(sum(points) FILTER(WHERE player=m.b),0) INTO sa,sb FROM public.de_arena_answers_v74 WHERE match_id=p_id AND (m.state IN ('review','finished') OR idx<m.idx);
 result:=jsonb_build_object('id',m.id,'level',m.level,'question_count',m.question_count,'state',m.state,'a',m.name_a,'b',m.name_b,'mine',CASE WHEN is_a THEN 'a' ELSE 'b' END,'idx',m.idx,'score_a',sa,'score_b',sb,'starts_at',m.starts_at,'deadline',m.deadline,'server_now',clock_timestamp(),'ready_a',coalesce(m.ready_a>stamp-interval '30 seconds',false),'ready_b',coalesce(m.ready_b>stamp-interval '30 seconds',false),'answered',EXISTS(SELECT 1 FROM public.de_arena_answers_v74 WHERE match_id=p_id AND player=u AND idx=m.idx),
 'paused_at',m.paused_at,'pause_until',m.pause_until,'pause_count',m.pause_count,'pause_request_until',m.pause_request_until,
 'pause_request',CASE WHEN m.pause_by IS NULL THEN NULL WHEN m.pause_by=u THEN 'mine' ELSE 'opponent' END,
 'opponent_seen',CASE WHEN is_a THEN m.seen_b ELSE m.seen_a END,'finish_reason',m.finish_reason,
 'winner',CASE WHEN m.state<>'finished' THEN NULL WHEN m.forfeit_by=m.a THEN 'b' WHEN m.forfeit_by=m.b THEN 'a' WHEN sa>sb THEN 'a' WHEN sb>sa THEN 'b' ELSE 'draw' END);
 IF m.state IN ('question','review') THEN
  SELECT * INTO q FROM public.de_arena_questions_v74 WHERE id=m.question_ids[m.idx];
  IF m.state='review' OR (clock_timestamp()>=m.starts_at AND m.paused_at IS NULL) THEN result:=result||jsonb_build_object('question',jsonb_build_object('prompt',q.prompt,'options',q.options,'kind',q.kind,'seconds',q.seconds,'extra',q.extra)); END IF;
 END IF;
 IF m.state IN ('review','finished') THEN
  SELECT coalesce(jsonb_agg(jsonb_build_object('idx',z.i,'prompt',qq.prompt,'options',qq.options,'correct',qq.correct,'accepted',qq.accepted,'kind',qq.kind,'seconds',qq.seconds,'extra',qq.extra,'explanation',qq.explanation,'a_choice',aa.choice,'b_choice',bb.choice,'a_answer',coalesce(aa.answer,to_jsonb(aa.choice)),'b_answer',coalesce(bb.answer,to_jsonb(bb.choice)),'a_ok',coalesce(aa.correct,false),'b_ok',coalesce(bb.correct,false),'a_ms',aa.ms,'b_ms',bb.ms,'a_points',coalesce(aa.points,0),'b_points',coalesce(bb.points,0)) ORDER BY z.i),'[]'::jsonb) INTO arr FROM generate_series(1,m.question_count) z(i) JOIN public.de_arena_questions_v74 qq ON qq.id=m.question_ids[z.i] LEFT JOIN public.de_arena_answers_v74 aa ON aa.match_id=m.id AND aa.player=m.a AND aa.idx=z.i LEFT JOIN public.de_arena_answers_v74 bb ON bb.match_id=m.id AND bb.player=m.b AND bb.idx=z.i WHERE (m.state='finished' AND (z.i<m.idx OR z.i=m.idx AND (m.forfeit_by IS NULL OR m.starts_at<=m.finished_at))) OR (m.state='review' AND z.i=m.idx);
  result:=result||jsonb_build_object('review',arr);
 END IF;
 IF m.state='finished' THEN SELECT jsonb_build_object('xp',xp,'coins',coins) INTO reward FROM public.de_arena_rewards_v74 WHERE match_id=p_id AND student_id=u; result:=result||jsonb_build_object('reward',coalesce(reward,jsonb_build_object('xp',0,'coins',0))); END IF;
 RETURN result;
END $function$;

CREATE OR REPLACE FUNCTION public.de_arena_v75(p_action text DEFAULT 'home'::text, p_id uuid DEFAULT NULL::uuid, p_level text DEFAULT NULL::text, p_name text DEFAULT NULL::text, p_choice integer DEFAULT NULL::integer, p_idx integer DEFAULT NULL::integer, p_answer jsonb DEFAULT NULL::jsonb)
 RETURNS jsonb
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
 SELECT public.de_arena_v76(p_action,p_id,p_level,p_name,p_choice,p_idx,p_answer,10)
$function$;


CREATE OR REPLACE FUNCTION public.de_arena_inbox_v79()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE u uuid:=auth.uid(); result jsonb;
BEGIN
 IF u IS NULL OR public.de_coin_tier_v59(u) IS NULL THEN
  RAISE EXCEPTION 'account_not_allowed' USING ERRCODE='42501';
 END IF;
 SELECT coalesce(jsonb_agg(jsonb_build_object('id',m.id,'name',m.name_a,'level',m.level,'question_count',m.question_count,'state',m.state,'incoming',true,'created_at',m.created_at) ORDER BY m.created_at DESC),'[]'::jsonb)
 INTO result FROM public.de_arena_matches_v74 m
 WHERE m.b=u AND m.state='invited' AND m.expires_at>now();
 RETURN result;
END $function$;

CREATE OR REPLACE FUNCTION public.de_arena_rematch_v791(p_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    u uuid := auth.uid();
    old_match public.de_arena_matches_v74%ROWTYPE;
    new_match public.de_arena_matches_v74%ROWTYPE;
    opponent uuid;
    nickname text;
    reply jsonb;
BEGIN
    IF u IS NULL OR public.de_coin_tier_v59(u) IS NULL THEN
        RAISE EXCEPTION 'account_not_allowed'
        USING ERRCODE = '42501';
    END IF;

    PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('de-arena-player:' || u::text, 0));

    SELECT * INTO old_match
    FROM public.de_arena_matches_v74
    WHERE id = p_id
      AND (a = u OR b = u)
      AND state = 'finished'
      AND b IS NOT NULL;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'match_not_found';
    END IF;

    opponent := CASE
        WHEN old_match.a = u THEN old_match.b
        ELSE old_match.a
    END;

    SELECT pseudonym INTO nickname
    FROM public.league_members
    WHERE student_id = opponent
      AND chosen
      AND participating;

    IF nickname IS NULL THEN
        RAISE EXCEPTION 'player_unavailable';
    END IF;

    reply := public.de_arena_v76(
        p_action => 'invite',
        p_level => old_match.level,
        p_name => nickname,
        p_count => old_match.question_count
    );

    SELECT * INTO new_match
    FROM public.de_arena_matches_v74
    WHERE id = (reply->>'id')::uuid
      AND (
          (a = u AND b = opponent)
          OR (a = opponent AND b = u)
      );

    IF NOT FOUND
       OR new_match.level IS DISTINCT FROM old_match.level
       OR new_match.question_count
          IS DISTINCT FROM old_match.question_count
       OR new_match.state NOT IN ('invited', 'accepted')
    THEN
        RAISE EXCEPTION 'rematch_pending_other_format';
    END IF;

    RETURN jsonb_build_object('id', new_match.id);
END;
$function$;

CREATE OR REPLACE FUNCTION public.de_arena_event_notices_v848()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE u uuid:=auth.uid(); t timestamptz:=clock_timestamp(); result jsonb;
BEGIN
 IF u IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=u) THEN RAISE EXCEPTION 'authentication_required'; END IF;
 IF public.de_arena_blocked_v75(u) AND coalesce(public.de_coin_tier_v59(u),'')<>'admin' THEN RETURN '[]'::jsonb; END IF;
 WITH events AS (
  SELECT e.id, 'championship'::text AS category,e.title,e.level,e.starts_at,e.cancelled,
    (x.student_id IS NOT NULL) AS joined, (x.confirmed_at IS NOT NULL) AS confirmed,
    ((SELECT count(*) FROM public.de_champ_entries_v845 z WHERE z.event_id=e.id)<e.capacity) AS available
  FROM public.de_champ_events_v845 e LEFT JOIN public.de_champ_entries_v845 x ON x.event_id=e.id AND x.student_id=u
  WHERE e.starts_at BETWEEN t-interval '7 days' AND t+interval '168 hours'
  UNION ALL
  SELECT e.id,'campus'::text,e.title,e.level,e.starts_at,e.cancelled,
    (x.student_id IS NOT NULL),coalesce(x.confirmed,false),
    EXISTS(SELECT 1 FROM public.campus_students s JOIN public.campus_schools sc ON sc.id=s.school_id WHERE s.user_id=u AND s.active AND sc.active AND s.school_id IN(e.school_a,e.school_b) AND (SELECT count(*) FROM public.de_campus_entries_v847 z WHERE z.event_id=e.id AND z.school_id=s.school_id)<3)
  FROM public.de_campus_events_v847 e LEFT JOIN public.de_campus_entries_v847 x ON x.event_id=e.id AND x.student_id=u
  WHERE e.starts_at BETWEEN t-interval '7 days' AND t+interval '168 hours'
    AND (x.student_id IS NOT NULL OR EXISTS(SELECT 1 FROM public.campus_students s JOIN public.campus_schools sc ON sc.id=s.school_id WHERE s.user_id=u AND s.active AND sc.active AND s.school_id IN(e.school_a,e.school_b)))
 ), stages AS (
  SELECT id,category,title,level,starts_at,
   CASE
    WHEN cancelled AND joined THEN 'cancelled'
    WHEN cancelled THEN NULL
    WHEN joined AND confirmed AND t>=starts_at-interval '15 minutes' AND t<starts_at+interval '10 minutes' THEN 'ready'
    WHEN joined AND NOT confirmed AND t>=starts_at-interval '24 hours' AND t<starts_at-interval '15 minutes' THEN 'confirm'
    WHEN NOT joined AND available AND t>=starts_at-interval '72 hours' AND t<starts_at-interval '15 minutes' THEN 'reminder'
    WHEN NOT joined AND available AND t<starts_at-interval '72 hours' THEN 'announcement'
    ELSE NULL END AS stage
  FROM events
 )
 SELECT coalesce(jsonb_agg(to_jsonb(z) ORDER BY z.starts_at,z.id),'[]'::jsonb) INTO result
 FROM (SELECT * FROM stages WHERE stage IS NOT NULL ORDER BY starts_at,id LIMIT 100) z;
 RETURN result;
END;
$function$;

CREATE OR REPLACE FUNCTION public.de_battle_tick_v83(p_room uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE r public.de_battle_rooms_v83%ROWTYPE; stamp timestamptz:=clock_timestamp(); n integer;
BEGIN
 SELECT * INTO r FROM public.de_battle_rooms_v83 WHERE id=p_room FOR UPDATE;
 IF NOT FOUND OR r.state IN ('finished','cancelled') THEN RETURN; END IF;
 IF r.expires_at<=stamp THEN UPDATE public.de_battle_rooms_v83 SET state='cancelled',finished_at=stamp WHERE id=p_room; RETURN; END IF;
 IF r.state='question' AND (stamp>=r.deadline OR NOT EXISTS(SELECT 1 FROM public.de_battle_players_v83 p WHERE p.room_id=p_room AND p.eliminated_at IS NULL AND NOT EXISTS(SELECT 1 FROM public.de_battle_answers_v83 a WHERE a.room_id=p_room AND a.player=p.player AND a.idx=r.idx))) THEN
  IF r.mode='royale' AND r.idx IN (3,6) THEN
   SELECT count(*) INTO n FROM public.de_battle_players_v83 WHERE room_id=p_room AND eliminated_at IS NULL;
   IF n>2 THEN
    UPDATE public.de_battle_players_v83 p SET eliminated_at=r.idx WHERE p.room_id=p_room AND p.player IN (SELECT player FROM public.de_battle_players_v83 WHERE room_id=p_room AND eliminated_at IS NULL ORDER BY score DESC,correct_count DESC,elapsed ASC,joined_at ASC,player OFFSET greatest(2,(n+1)/2));
   END IF;
  END IF;
  UPDATE public.de_battle_rooms_v83 SET state='review',deadline=stamp+interval '5 seconds' WHERE id=p_room;
 ELSIF r.state='review' AND stamp>=r.deadline THEN
  IF r.idx=cardinality(r.question_ids) THEN UPDATE public.de_battle_rooms_v83 SET state='finished',finished_at=stamp,deadline=NULL WHERE id=p_room;
  ELSE UPDATE public.de_battle_rooms_v83 SET state='question',idx=idx+1,starts_at=stamp,deadline=stamp+interval '20 seconds' WHERE id=p_room; END IF;
 END IF;
END $function$;

CREATE OR REPLACE FUNCTION public.de_battle_v83(p_action text DEFAULT 'home'::text, p_room uuid DEFAULT NULL::uuid, p_level text DEFAULT NULL::text, p_idx integer DEFAULT NULL::integer, p_choice integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE u uuid:=auth.uid(); me text; tier text; stamp timestamptz; r public.de_battle_rooms_v83%ROWTYPE; q public.de_arena_questions_v74%ROWTYPE; ids text[]; n integer; ok boolean; pts integer; ms integer; result jsonb; own uuid; chosen integer;
BEGIN
 IF u IS NULL THEN RAISE EXCEPTION 'authentication_required'; END IF;
 tier:=public.de_coin_tier_v59(u);
 IF tier IS NULL THEN RAISE EXCEPTION 'account_not_allowed'; END IF;
 IF public.de_arena_blocked_v75(u) THEN RAISE EXCEPTION 'arena_suspended'; END IF;
 SELECT pseudonym INTO me FROM public.league_members WHERE student_id=u AND league_members.chosen AND participating LIMIT 1;
 IF me IS NULL THEN RAISE EXCEPTION 'pseudonym_required'; END IF;
 -- State reads do not take the player mutation lock. Timed transitions lock only their room row.
 IF p_action NOT IN ('home','state') THEN PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('de-battle-player:'||u::text,0)); END IF; stamp:=clock_timestamp();
 IF p_action='home' THEN
  SELECT rr.id INTO own FROM public.de_battle_rooms_v83 rr JOIN public.de_battle_players_v83 pp ON pp.room_id=rr.id WHERE pp.player=u AND rr.state IN ('lobby','question','review') ORDER BY rr.created_at DESC LIMIT 1;
  IF own IS NOT NULL AND EXISTS(SELECT 1 FROM public.de_battle_rooms_v83 x WHERE x.id=own AND (x.expires_at<=stamp OR x.deadline<=stamp)) THEN PERFORM public.de_battle_tick_v83(own); END IF;
  SELECT rr.id INTO own FROM public.de_battle_rooms_v83 rr JOIN public.de_battle_players_v83 pp ON pp.room_id=rr.id WHERE pp.player=u AND rr.state IN ('lobby','question','review') AND rr.expires_at>stamp ORDER BY rr.created_at DESC LIMIT 1;
  RETURN jsonb_build_object('active',own,'rooms',coalesce((SELECT jsonb_agg(to_jsonb(z)) FROM (SELECT rr.id,rr.level,rr.mode,pp.name AS host_name,(SELECT count(*) FROM public.de_battle_players_v83 p WHERE p.room_id=rr.id) AS count FROM public.de_battle_rooms_v83 rr JOIN public.de_battle_players_v83 pp ON pp.room_id=rr.id AND pp.player=rr.host WHERE rr.state='lobby' AND rr.expires_at>stamp ORDER BY rr.created_at DESC LIMIT 30) z),'[]'::jsonb),'recent',coalesce((SELECT jsonb_agg(to_jsonb(z)) FROM (SELECT rr.id,rr.level,pp.score,rr.state FROM public.de_battle_rooms_v83 rr JOIN public.de_battle_players_v83 pp ON pp.room_id=rr.id WHERE pp.player=u AND rr.state IN ('finished','cancelled') ORDER BY rr.created_at DESC LIMIT 10) z),'[]'::jsonb));
 END IF;
 IF p_action IN ('create','join') THEN
  IF EXISTS(SELECT 1 FROM public.de_battle_players_v83 p JOIN public.de_battle_rooms_v83 rr ON rr.id=p.room_id WHERE p.player=u AND rr.state IN ('lobby','question','review')) THEN RAISE EXCEPTION 'active_battle'; END IF;
  IF p_action='create' THEN
   IF p_level IS NULL OR p_level NOT IN ('A1','A2','B1','B2') THEN RAISE EXCEPTION 'invalid_level'; END IF;
   IF (SELECT count(*) FROM public.de_battle_rooms_v83 WHERE host=u AND created_at>stamp-interval '1 hour')>=6 THEN RAISE EXCEPTION 'rate_limit'; END IF;
   IF p_choice IS NOT NULL AND p_choice NOT IN (0,1) THEN RAISE EXCEPTION 'invalid_mode'; END IF;
   INSERT INTO public.de_battle_rooms_v83(host,level,mode) VALUES(u,p_level,CASE WHEN p_choice=1 THEN 'royale' ELSE 'classic' END) RETURNING * INTO r;
  ELSE
   SELECT * INTO r FROM public.de_battle_rooms_v83 WHERE id=p_room AND state='lobby' FOR UPDATE;
   IF NOT FOUND THEN RAISE EXCEPTION 'room_closed'; END IF;
   IF (SELECT count(*) FROM public.de_battle_players_v83 WHERE room_id=r.id)>=8 THEN RAISE EXCEPTION 'room_full'; END IF;
  END IF;
  INSERT INTO public.de_battle_players_v83(room_id,player,name) VALUES(r.id,u,me); p_room:=r.id; p_action:='state';
 END IF;
 IF p_action='state' THEN
  SELECT * INTO r FROM public.de_battle_rooms_v83 WHERE id=p_room;
 ELSE
  SELECT * INTO r FROM public.de_battle_rooms_v83 WHERE id=p_room FOR UPDATE;
 END IF;
 IF NOT FOUND OR NOT EXISTS(SELECT 1 FROM public.de_battle_players_v83 WHERE room_id=p_room AND player=u) THEN RAISE EXCEPTION 'room_not_found'; END IF;
 stamp:=clock_timestamp();
 IF p_action='state' AND r.state IN ('lobby','question','review') AND (r.expires_at<=stamp OR r.deadline<=stamp) THEN PERFORM public.de_battle_tick_v83(p_room); END IF;
 IF p_action<>'state' THEN PERFORM public.de_battle_tick_v83(p_room); END IF;
 SELECT * INTO r FROM public.de_battle_rooms_v83 WHERE id=p_room;
 stamp:=clock_timestamp();
 IF p_action='leave' THEN
  IF r.state<>'lobby' THEN RAISE EXCEPTION 'battle_started'; END IF;
  DELETE FROM public.de_battle_players_v83 WHERE room_id=p_room AND player=u;
  IF r.host=u THEN
   SELECT player INTO own FROM public.de_battle_players_v83 WHERE room_id=p_room ORDER BY joined_at,player LIMIT 1;
   IF own IS NULL THEN UPDATE public.de_battle_rooms_v83 SET state='cancelled',finished_at=stamp WHERE id=p_room;
   ELSE UPDATE public.de_battle_rooms_v83 SET host=own WHERE id=p_room; END IF;
  END IF;
  RETURN jsonb_build_object('left',true);
 ELSIF p_action='start' THEN
  IF r.state<>'lobby' OR r.host<>u THEN RAISE EXCEPTION 'host_required'; END IF;
  -- Recheck current eligibility of everyone before the game starts.
  DELETE FROM public.de_battle_players_v83 p WHERE p.room_id=p_room AND p.player<>u AND (public.de_coin_tier_v59(p.player) IS NULL OR public.de_arena_blocked_v75(p.player) OR NOT EXISTS(SELECT 1 FROM public.league_members l WHERE l.student_id=p.player AND l.chosen AND l.participating));
  SELECT count(*) INTO n FROM public.de_battle_players_v83 WHERE room_id=p_room;
  IF n<3 THEN RAISE EXCEPTION 'minimum_three'; END IF;
  SELECT array_agg(id ORDER BY random()) INTO ids FROM (SELECT DISTINCT ON (family) id FROM public.de_arena_questions_v74 WHERE level=r.level AND kind='choice' AND cardinality(options) BETWEEN 2 AND 4 ORDER BY family,random()) q1;
  n:=CASE WHEN r.mode='classic' THEN 10 ELSE 9 END;
  IF coalesce(cardinality(ids),0)<n THEN RAISE EXCEPTION 'not_enough_questions'; END IF;
  UPDATE public.de_battle_rooms_v83 SET question_ids=ids[1:n],state='question',idx=1,starts_at=stamp,deadline=stamp+interval '20 seconds',expires_at=stamp+interval '20 minutes' WHERE id=p_room;
 ELSIF p_action='answer' THEN
  IF r.state='question' AND p_idx=r.idx AND stamp<r.deadline AND EXISTS(SELECT 1 FROM public.de_battle_players_v83 WHERE room_id=p_room AND player=u AND eliminated_at IS NULL) THEN
   SELECT * INTO q FROM public.de_arena_questions_v74 WHERE id=r.question_ids[r.idx];
   IF p_choice IS NULL OR p_choice<0 OR p_choice>=cardinality(q.options) THEN RAISE EXCEPTION 'invalid_answer'; END IF;
   ok:=public.de_arena_grade_v75(q.kind,q.accepted,to_jsonb(p_choice)); ms:=greatest(0,least(20000,floor(extract(epoch FROM stamp-r.starts_at)*1000)::integer)); pts:=CASE WHEN ok THEN 100+floor((20000-ms)/1000.0)::integer ELSE 0 END;
   INSERT INTO public.de_battle_answers_v83(room_id,player,idx,choice,correct,ms,points) VALUES(p_room,u,r.idx,p_choice,ok,ms,pts) ON CONFLICT DO NOTHING;
   IF FOUND THEN UPDATE public.de_battle_players_v83 SET score=score+pts,correct_count=correct_count+CASE WHEN ok THEN 1 ELSE 0 END,elapsed=elapsed+CASE WHEN ok THEN ms ELSE 0 END WHERE room_id=p_room AND player=u; END IF;
   PERFORM public.de_battle_tick_v83(p_room);
  END IF;
 ELSIF p_action<>'state' THEN RAISE EXCEPTION 'invalid_action'; END IF;
 SELECT * INTO r FROM public.de_battle_rooms_v83 WHERE id=p_room;
 result:=jsonb_build_object('id',r.id,'level',r.level,'mode',r.mode,'total',CASE WHEN r.mode='classic' THEN 10 ELSE 9 END,'state',r.state,'idx',r.idx,'host',r.host=u,'deadline',r.deadline,'server_time',clock_timestamp(),'players',(SELECT coalesce(jsonb_agg(jsonb_build_object('name',name,'me',player=u,'host',player=r.host,'score',score,'correct',correct_count,'eliminated',eliminated_at) ORDER BY eliminated_at DESC NULLS FIRST,score DESC,correct_count DESC,elapsed,joined_at,player),'[]'::jsonb) FROM public.de_battle_players_v83 WHERE room_id=p_room));
 IF r.state IN ('question','review') AND r.idx>0 THEN
  SELECT * INTO q FROM public.de_arena_questions_v74 WHERE id=r.question_ids[r.idx];
  SELECT choice INTO chosen FROM public.de_battle_answers_v83 WHERE room_id=p_room AND player=u AND idx=r.idx;
  result:=result||jsonb_build_object('question',jsonb_build_object('prompt',q.prompt,'options',q.options),'choice',chosen);
  IF r.state='review' THEN result:=result||jsonb_build_object('correct_options',q.accepted,'explanation',q.explanation); END IF;
 END IF;
 RETURN result;
END $function$;

CREATE OR REPLACE FUNCTION public.de_campus_battle_v847(p_action text DEFAULT 'list'::text, p_id uuid DEFAULT NULL::uuid, p_data jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE u uuid:=auth.uid(); adm boolean; t timestamptz; e public.de_campus_events_v847%ROWTYPE; s uuid; sa uuid; sb uuid; ts timestamptz; qs jsonb; q jsonb; a jsonb; b jsonb; mine public.de_campus_entries_v847%ROWTYPE; qi integer; elapsed numeric; answer integer; pts integer; ready boolean; st text; already boolean;
BEGIN
 IF u IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=u) THEN RAISE EXCEPTION 'authentication_required'; END IF;
 adm:=coalesce(public.de_coin_tier_v59(u)='admin',false);
 IF NOT adm AND public.de_arena_blocked_v75(u) THEN RAISE EXCEPTION 'arena_suspended'; END IF;
 t:=clock_timestamp();
 IF p_action='list' THEN
   SELECT coalesce(jsonb_agg(to_jsonb(z) ORDER BY z.starts_at),'[]'::jsonb) INTO a FROM (
     SELECT ev.id,ev.title,ev.level,ev.starts_at,ev.cancelled,ca.name AS name_a,cb.name AS name_b,
     (SELECT count(*) FROM public.de_campus_entries_v847 x WHERE x.event_id=ev.id AND x.school_id=ev.school_a) AS count_a,
     (SELECT count(*) FROM public.de_campus_entries_v847 x WHERE x.event_id=ev.id AND x.school_id=ev.school_b) AS count_b,
     EXISTS(SELECT 1 FROM public.de_campus_entries_v847 x WHERE x.event_id=ev.id AND x.student_id=u) AS joined,
     EXISTS(SELECT 1 FROM public.de_campus_entries_v847 x WHERE x.event_id=ev.id AND x.student_id=u AND x.confirmed) AS confirmed,
     ARRAY(SELECT DISTINCT cs.school_id FROM public.campus_students cs JOIN public.campus_schools sc ON sc.id=cs.school_id WHERE cs.user_id=u AND cs.active AND sc.active AND cs.school_id IN(ev.school_a,ev.school_b)) AS eligible,
     ev.school_a,ev.school_b
     FROM public.de_campus_events_v847 ev JOIN public.campus_schools ca ON ca.id=ev.school_a JOIN public.campus_schools cb ON cb.id=ev.school_b
     WHERE adm OR (t>=ev.starts_at-interval '168 hours' AND (t<ev.starts_at+interval '7 days' OR EXISTS(SELECT 1 FROM public.de_campus_entries_v847 x WHERE x.event_id=ev.id AND x.student_id=u)))
   ) z;
   SELECT coalesce(jsonb_agg(jsonb_build_object('id',id,'name',name) ORDER BY name),'[]'::jsonb) INTO b FROM public.campus_schools WHERE active AND adm;
   RETURN jsonb_build_object('events',a,'schools',b,'admin',adm,'server_time',t);
 END IF;
 IF p_action='create' THEN
   IF NOT adm THEN RAISE EXCEPTION 'admin_required'; END IF;
   sa:=(p_data->>'school_a')::uuid; sb:=(p_data->>'school_b')::uuid;
   IF sa IS NULL OR sb IS NULL OR sa=sb OR (SELECT count(*) FROM public.campus_schools WHERE active AND id IN(sa,sb))<>2 THEN RAISE EXCEPTION 'invalid_schools'; END IF;
   IF coalesce(p_data->>'starts_at','') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}$' THEN RAISE EXCEPTION 'invalid_date'; END IF;
   ts:=(p_data->>'starts_at')::timestamp AT TIME ZONE 'Africa/Casablanca';
   IF ts<t+interval '168 hours' THEN RAISE EXCEPTION 'schedule_at_least_7_days_ahead'; END IF;
   SELECT jsonb_agg(to_jsonb(z)) INTO qs FROM (SELECT f.prompt,f.options,f.accepted FROM (SELECT DISTINCT ON(family) prompt,options,accepted FROM public.de_arena_questions_v74 WHERE level=p_data->>'level' AND kind='choice' AND cardinality(options) BETWEEN 2 AND 4 ORDER BY family,random()) f ORDER BY random() LIMIT 10) z;
   IF coalesce(jsonb_array_length(qs),0)<>10 THEN RAISE EXCEPTION 'not_enough_questions'; END IF;
   INSERT INTO public.de_campus_events_v847(title,level,school_a,school_b,starts_at,questions,created_by) VALUES(btrim(p_data->>'title'),p_data->>'level',sa,sb,ts,qs,u) RETURNING id INTO p_id;
   RETURN jsonb_build_object('id',p_id);
 END IF;
 IF p_action IS NULL OR p_action NOT IN ('join','confirm','withdraw','cancel','state','answer') THEN RAISE EXCEPTION 'invalid_action'; END IF;
 SELECT * INTO e FROM public.de_campus_events_v847 WHERE id=p_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'event_not_found'; END IF;
 t:=clock_timestamp();
 IF NOT adm AND t<e.starts_at-interval '168 hours' THEN RAISE EXCEPTION 'event_not_found'; END IF;
 IF p_action='cancel' THEN
   IF NOT adm OR t>=e.starts_at THEN RAISE EXCEPTION 'cannot_cancel'; END IF;
   UPDATE public.de_campus_events_v847 SET cancelled=true WHERE id=e.id;
   RETURN jsonb_build_object('ok',true);
 END IF;
 SELECT * INTO mine FROM public.de_campus_entries_v847 WHERE event_id=e.id AND student_id=u;
 IF p_action IN ('join','confirm','withdraw') THEN
   IF e.cancelled OR t<e.starts_at-interval '168 hours' OR t>=e.starts_at-interval '15 minutes' THEN RAISE EXCEPTION 'registration_closed'; END IF;
   IF p_action='join' THEN
     IF p_data->'accept_rules' IS DISTINCT FROM 'true'::jsonb THEN RAISE EXCEPTION 'accept_rules_required'; END IF;
     IF mine.student_id IS NOT NULL THEN RETURN jsonb_build_object('ok',true); END IF;
     s:=(p_data->>'school_id')::uuid;
     IF s IS NULL OR s NOT IN(e.school_a,e.school_b) OR NOT EXISTS(SELECT 1 FROM public.campus_students cs JOIN public.campus_schools sc ON sc.id=cs.school_id WHERE cs.school_id=s AND cs.user_id=u AND cs.active AND sc.active) THEN RAISE EXCEPTION 'school_membership_required'; END IF;
     IF (SELECT count(*) FROM public.de_campus_entries_v847 WHERE event_id=e.id AND school_id=s)>=3 THEN RAISE EXCEPTION 'team_full'; END IF;
     INSERT INTO public.de_campus_entries_v847(event_id,student_id,school_id) VALUES(e.id,u,s);
   ELSIF p_action='confirm' THEN
     IF t<e.starts_at-interval '24 hours' THEN RAISE EXCEPTION 'confirmation_not_open'; END IF;
     IF mine.student_id IS NULL OR NOT EXISTS(SELECT 1 FROM public.campus_students cs JOIN public.campus_schools sc ON sc.id=cs.school_id WHERE cs.school_id=mine.school_id AND cs.user_id=u AND cs.active AND sc.active) THEN RAISE EXCEPTION 'school_membership_required'; END IF;
     UPDATE public.de_campus_entries_v847 SET confirmed=true WHERE event_id=e.id AND student_id=u;
   ELSE DELETE FROM public.de_campus_entries_v847 WHERE event_id=e.id AND student_id=u; END IF;
   RETURN jsonb_build_object('ok',true);
 END IF;
 ready:=(SELECT count(*) FROM public.de_campus_entries_v847 WHERE event_id=e.id AND school_id=e.school_a AND confirmed)=3 AND (SELECT count(*) FROM public.de_campus_entries_v847 WHERE event_id=e.id AND school_id=e.school_b AND confirmed)=3;
 elapsed:=extract(epoch FROM t-e.starts_at);
 st:=CASE WHEN e.cancelled THEN 'cancelled' WHEN elapsed<0 THEN 'waiting' WHEN NOT ready THEN 'cancelled' WHEN elapsed>=200 THEN 'finished' ELSE 'running' END;
 IF st='running' THEN qi:=floor(elapsed/20)::integer+1; q:=e.questions->(qi-1); END IF;
 IF p_action='answer' THEN
   IF st<>'running' OR mine.student_id IS NULL OR NOT mine.confirmed OR NOT EXISTS(SELECT 1 FROM public.campus_students cs JOIN public.campus_schools sc ON sc.id=cs.school_id WHERE cs.school_id=mine.school_id AND cs.user_id=u AND cs.active AND sc.active) THEN RAISE EXCEPTION 'not_playing'; END IF;
   IF (p_data->>'idx')::integer IS DISTINCT FROM qi THEN RAISE EXCEPTION 'question_expired'; END IF;
   answer:=(p_data->>'choice')::integer;
   IF answer IS NULL OR answer<0 OR answer>=jsonb_array_length(q->'options') THEN RAISE EXCEPTION 'invalid_answer'; END IF;
   pts:=CASE WHEN public.de_arena_grade_v75('choice',q->'accepted',to_jsonb(answer)) THEN 100+greatest(0,20-floor(elapsed-(qi-1)*20)::integer) ELSE 0 END;
   INSERT INTO public.de_campus_answers_v847(event_id,student_id,idx,points) VALUES(e.id,u,qi,pts) ON CONFLICT DO NOTHING;
 END IF;
 SELECT jsonb_agg(to_jsonb(z) ORDER BY z.score DESC,z.name) INTO a FROM (
   SELECT sc.id,sc.name,coalesce((SELECT sum(an.points) FROM public.de_campus_answers_v847 an JOIN public.de_campus_entries_v847 en USING(event_id,student_id) WHERE an.event_id=e.id AND en.school_id=sc.id),0) AS score FROM public.campus_schools sc WHERE sc.id IN(e.school_a,e.school_b)
 ) z;
 b:=jsonb_build_object('status',st,'server_time',t,'starts_at',e.starts_at,'idx',qi,'teams',a,'title',e.title,'level',e.level);
 IF st='running' AND mine.student_id IS NOT NULL AND mine.confirmed AND EXISTS(SELECT 1 FROM public.campus_students cs JOIN public.campus_schools sc ON sc.id=cs.school_id WHERE cs.school_id=mine.school_id AND cs.user_id=u AND cs.active AND sc.active) THEN
   already:=EXISTS(SELECT 1 FROM public.de_campus_answers_v847 WHERE event_id=e.id AND student_id=u AND idx=qi);
   b:=b||jsonb_build_object('question',jsonb_build_object('prompt',q->'prompt','options',q->'options'),'answered',already,'deadline',e.starts_at+qi*interval '20 seconds');
 END IF;
 RETURN b;
END $function$;

CREATE OR REPLACE FUNCTION public.de_campus_league_v853(p_level text DEFAULT 'B1'::text, p_period text DEFAULT 'month'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
 u uuid:=auth.uid(); t timestamptz:=now(); month_start timestamptz; month_end timestamptz; result jsonb;
BEGIN
 IF u IS NULL OR NOT EXISTS (SELECT 1 FROM public.profiles WHERE id=u) THEN RAISE EXCEPTION 'authentication_required'; END IF;
 IF public.de_arena_blocked_v75(u) THEN RAISE EXCEPTION 'arena_suspended'; END IF;
 IF p_level IS NULL OR p_level NOT IN ('all','A1','A2','B1','B2') OR p_period IS NULL OR p_period NOT IN ('month','all') THEN RAISE EXCEPTION 'invalid_filter'; END IF;
 month_start:=date_trunc('month',t AT TIME ZONE 'Africa/Casablanca') AT TIME ZONE 'Africa/Casablanca';
 month_end:=(date_trunc('month',t AT TIME ZONE 'Africa/Casablanca')+interval '1 month') AT TIME ZONE 'Africa/Casablanca';
 WITH events AS (
   SELECT e.id,e.school_a,e.school_b
   FROM public.de_campus_events_v847 e
   WHERE NOT e.cancelled AND e.starts_at+interval '200 seconds'<=t
   AND (p_level='all' OR e.level=p_level)
   AND (p_period='all' OR (e.starts_at+interval '200 seconds'>=month_start AND e.starts_at+interval '200 seconds'<month_end))
 ), per_player AS (
   SELECT en.event_id,en.school_id,en.student_id,count(an.idx) AS answered,coalesce(sum(an.points),0) AS score
   FROM events e JOIN public.de_campus_entries_v847 en ON en.event_id=e.id AND en.confirmed AND en.school_id IN(e.school_a,e.school_b)
   LEFT JOIN public.de_campus_answers_v847 an ON an.event_id=en.event_id AND an.student_id=en.student_id
   GROUP BY en.event_id,en.school_id,en.student_id
 ), teams AS (
   SELECT event_id,school_id,sum(score) AS score
   FROM per_player GROUP BY event_id,school_id
   HAVING count(*)=3 AND min(answered)>=8
 ), games AS (
   SELECT e.id,e.school_a,e.school_b,a.score AS score_a,b.score AS score_b
   FROM events e JOIN teams a ON a.event_id=e.id AND a.school_id=e.school_a
   JOIN teams b ON b.event_id=e.id AND b.school_id=e.school_b
   WHERE a.score+b.score>0
 ), sides AS (
   SELECT school_a AS school_id,score_a AS scored,score_b AS conceded FROM games
   UNION ALL SELECT school_b,score_b,score_a FROM games
 ), stats AS (
   SELECT school_id,count(*) AS played,count(*) FILTER(WHERE scored>conceded) AS wins,
   count(*) FILTER(WHERE scored=conceded) AS draws,count(*) FILTER(WHERE scored<conceded) AS losses,
   sum(scored) AS scored,sum(conceded) AS conceded
   FROM sides GROUP BY school_id
 ), ranked AS (
   SELECT sc.name,s.school_id,s.played,s.wins,s.draws,s.losses,s.scored,s.conceded,
   3*s.wins+s.draws AS points,s.scored-s.conceded AS difference,
   dense_rank() OVER(ORDER BY 3*s.wins+s.draws DESC,s.scored-s.conceded DESC,s.wins DESC) AS rank
   FROM stats s JOIN public.campus_schools sc ON sc.id=s.school_id AND sc.active
 ), leaders AS (
   SELECT * FROM ranked ORDER BY rank,name,school_id LIMIT 100
 )
 SELECT jsonb_build_object('schools',(SELECT count(*) FROM ranked),'matches',(SELECT count(*) FROM games),
   'month',to_char(month_start AT TIME ZONE 'Africa/Casablanca','YYYY-MM'),
   'rows',coalesce((SELECT jsonb_agg(to_jsonb(l)-'school_id' ORDER BY l.rank,l.name,l.school_id) FROM leaders l),'[]'::jsonb)) INTO result;
 RETURN result;
END $function$;

CREATE OR REPLACE FUNCTION public.de_champ_play_v846(p_id uuid, p_action text DEFAULT 'state'::text, p_idx integer DEFAULT NULL::integer, p_choice integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
 u uuid:=auth.uid(); e public.de_champ_events_v845%ROWTYPE; g public.de_champ_tournaments_v846%ROWTYPE; q public.de_champ_questions_v846%ROWTYPE;
 t timestamptz; begin_at timestamptz; end_at timestamptz; deadline timestamptz;
 n integer; qi integer; first_idx integer; ms integer; ok boolean; pts integer; my_choice integer;
 ranked jsonb; bracket jsonb; payload jsonb; champion text; player_in_round boolean; eligible boolean;
BEGIN
 IF u IS NULL OR public.de_coin_tier_v59(u) IS NULL THEN RAISE EXCEPTION 'authentication_required'; END IF;
 IF public.de_arena_blocked_v75(u) THEN RAISE EXCEPTION 'arena_suspended'; END IF;
 IF p_action IS NULL OR p_action NOT IN ('state','answer') THEN RAISE EXCEPTION 'invalid_action'; END IF;
 SELECT * INTO e FROM public.de_champ_events_v845 WHERE id=p_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'event_not_found'; END IF;
 t:=clock_timestamp();
 IF t<e.starts_at-interval '168 hours' AND public.de_coin_tier_v59(u)<>'admin' THEN RAISE EXCEPTION 'event_not_found'; END IF;
 payload:=jsonb_build_object('title',e.title,'level',e.level,'starts_at',e.starts_at,'server_time',t);
 IF e.cancelled THEN RETURN payload||jsonb_build_object('status','cancelled'); END IF;
 IF NOT e.tournament_v846 THEN RETURN payload||jsonb_build_object('status','legacy'); END IF;
 IF t<e.starts_at THEN RETURN payload||jsonb_build_object('status','waiting'); END IF;
 SELECT * INTO g FROM public.de_champ_tournaments_v846 WHERE event_id=p_id;
 IF NOT FOUND THEN
   INSERT INTO public.de_champ_tournaments_v846(event_id) VALUES(p_id);
   INSERT INTO public.de_champ_players_v846(event_id,stage,slot,player,name)
   SELECT p_id,1,row_number() OVER(ORDER BY x.joined_at,x.student_id)::integer,x.student_id,l.pseudonym
   FROM public.de_champ_entries_v845 x
   CROSS JOIN LATERAL (SELECT lm.pseudonym FROM public.league_members lm WHERE lm.student_id=x.student_id AND lm.chosen AND lm.participating AND lm.pseudonym IS NOT NULL ORDER BY lm.pseudonym LIMIT 1) l
   WHERE x.event_id=p_id AND x.confirmed_at IS NOT NULL AND public.de_coin_tier_v59(x.student_id) IS NOT NULL AND NOT public.de_arena_blocked_v75(x.student_id);
   GET DIAGNOSTICS n=ROW_COUNT;
   IF n<8 THEN
     UPDATE public.de_champ_tournaments_v846 SET status='insufficient_players',finished_at=t WHERE event_id=p_id;
   ELSE
     INSERT INTO public.de_champ_questions_v846(event_id,idx,prompt,options,accepted)
     SELECT p_id,row_number() OVER(ORDER BY random())::integer,z.prompt,z.options,z.accepted
     FROM (SELECT f.* FROM (SELECT DISTINCT ON (family) prompt,options,accepted FROM public.de_arena_questions_v74 WHERE level=e.level AND kind='choice' AND cardinality(options) BETWEEN 2 AND 4 ORDER BY family,random()) f ORDER BY random() LIMIT 25) z;
     GET DIAGNOSTICS n=ROW_COUNT;
     IF n<25 THEN UPDATE public.de_champ_tournaments_v846 SET status='insufficient_questions',finished_at=t WHERE event_id=p_id; END IF;
   END IF;
 END IF;
 -- Catch up completed stages under the event row lock. No cron required.
 LOOP
   SELECT * INTO g FROM public.de_champ_tournaments_v846 WHERE event_id=p_id;
   EXIT WHEN g.status<>'running';
   begin_at:=e.starts_at+make_interval(secs=> (ARRAY[0,230,360,490])[g.stage]);
   n:=CASE WHEN g.stage=1 THEN 10 ELSE 5 END;
   end_at:=begin_at+make_interval(secs=>n*20);
   EXIT WHEN t<end_at;
   IF g.stage=1 THEN
     SELECT count(*) INTO n FROM public.de_champ_rank_v846(p_id,1) r WHERE r.answered>0;
     IF n<8 THEN UPDATE public.de_champ_tournaments_v846 SET status='insufficient_players',finished_at=t WHERE event_id=p_id; EXIT; END IF;
     INSERT INTO public.de_champ_players_v846(event_id,stage,slot,player,name,seed)
     SELECT p_id,2,(ARRAY[1,5,7,3,4,8,6,2])[z.rnk],z.player,z.name,z.rnk
     FROM (SELECT r.*,row_number() OVER(ORDER BY r.score DESC,r.correct_count DESC,r.elapsed,r.slot)::integer AS rnk FROM public.de_champ_rank_v846(p_id,1) r WHERE r.answered>0) z WHERE z.rnk<=8;
   ELSIF g.stage<4 THEN
     INSERT INTO public.de_champ_players_v846(event_id,stage,slot,player,name,seed)
     SELECT p_id,g.stage+1,z.pair,z.player,z.name,z.seed
     FROM (SELECT DISTINCT ON ((r.slot+1)/2) (r.slot+1)/2 AS pair,r.player,r.name,r.seed FROM public.de_champ_rank_v846(p_id,g.stage) r WHERE r.answered>0 ORDER BY (r.slot+1)/2,r.score DESC,r.correct_count DESC,r.elapsed,r.seed) z;
   ELSE
     SELECT r.slot INTO n FROM public.de_champ_rank_v846(p_id,4) r WHERE r.answered>0 ORDER BY r.score DESC,r.correct_count DESC,r.elapsed,r.seed LIMIT 1;
     UPDATE public.de_champ_tournaments_v846 SET status=CASE WHEN n IS NULL THEN 'insufficient_players' ELSE 'finished' END,winner_slot=n,finished_at=t WHERE event_id=p_id;
     EXIT;
   END IF;
   UPDATE public.de_champ_tournaments_v846 SET stage=stage+1 WHERE event_id=p_id;
 END LOOP;
 SELECT * INTO g FROM public.de_champ_tournaments_v846 WHERE event_id=p_id;
 begin_at:=e.starts_at+make_interval(secs=>(ARRAY[0,230,360,490])[g.stage]);
 n:=CASE WHEN g.stage=1 THEN 10 ELSE 5 END;
 first_idx:=CASE WHEN g.stage=1 THEN 1 ELSE 11+(g.stage-2)*5 END;
 qi:=NULL; deadline:=begin_at;
 player_in_round:=EXISTS(SELECT 1 FROM public.de_champ_players_v846 p WHERE p.event_id=p_id AND p.stage=g.stage AND p.player=u);
 IF g.status='running' AND t>=begin_at THEN
   qi:=first_idx+floor(extract(epoch FROM t-begin_at)/20)::integer;
   deadline:=begin_at+make_interval(secs=>(qi-first_idx+1)*20);
   IF player_in_round THEN
     SELECT * INTO q FROM public.de_champ_questions_v846 WHERE event_id=p_id AND idx=qi;
     IF NOT FOUND THEN RAISE EXCEPTION 'question_missing'; END IF;
     IF p_action='answer' AND p_idx=qi AND t<deadline THEN
       IF p_choice IS NULL OR p_choice<0 OR p_choice>=cardinality(q.options) THEN RAISE EXCEPTION 'invalid_answer'; END IF;
       ms:=greatest(0,least(20000,floor(extract(epoch FROM t-(deadline-interval '20 seconds'))*1000)::integer));
       ok:=public.de_arena_grade_v75('choice',q.accepted,to_jsonb(p_choice));
       pts:=CASE WHEN ok THEN 100+floor((20000-ms)/1000.0)::integer ELSE 0 END;
       INSERT INTO public.de_champ_answers_v846(event_id,stage,player,idx,choice,correct,ms,points) VALUES(p_id,g.stage,u,qi,p_choice,ok,ms,pts) ON CONFLICT DO NOTHING;
     END IF;
     SELECT a.choice INTO my_choice FROM public.de_champ_answers_v846 a WHERE a.event_id=p_id AND a.player=u AND a.idx=qi;
   END IF;
 END IF;
 SELECT coalesce(jsonb_agg(jsonb_build_object('slot',r.slot,'name',r.name,'me',r.player=u,'score',r.score,'correct',r.correct_count,'answered',r.answered,'seed',r.seed) ORDER BY (r.answered>0) DESC,r.score DESC,r.correct_count DESC,r.elapsed,CASE WHEN r.seed=0 THEN r.slot ELSE r.seed END),'[]'::jsonb) INTO ranked FROM public.de_champ_rank_v846(p_id,g.stage) r;
 SELECT coalesce(jsonb_agg(jsonb_build_object('stage',p.stage,'slot',p.slot,'name',p.name,'me',p.player=u) ORDER BY p.stage,p.slot),'[]'::jsonb) INTO bracket FROM public.de_champ_players_v846 p WHERE p.event_id=p_id AND p.stage>1;
 SELECT p.name INTO champion FROM public.de_champ_players_v846 p WHERE p.event_id=p_id AND p.stage=4 AND p.slot=g.winner_slot;
 eligible:=EXISTS(SELECT 1 FROM public.de_champ_players_v846 p WHERE p.event_id=p_id AND p.stage=1 AND p.player=u);
 payload:=payload||jsonb_build_object('status',g.status,'stage',g.stage,'players',ranked,'bracket',bracket,'eligible',eligible,'playing',player_in_round,'index',qi,'number',qi-first_idx+1,'total',n,'deadline',deadline,'server_time',clock_timestamp(),'choice',my_choice,'champion',champion);
 IF qi IS NOT NULL AND player_in_round AND g.status='running' THEN payload:=payload||jsonb_build_object('question',jsonb_build_object('prompt',q.prompt,'options',q.options)); END IF;
 RETURN payload;
END; $function$;

CREATE OR REPLACE FUNCTION public.de_champ_rank_v846(p_id uuid, p_stage integer)
 RETURNS TABLE(player uuid, slot integer, name text, seed integer, score bigint, correct_count bigint, answered bigint, elapsed bigint)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 SELECT p.player,p.slot,p.name,p.seed,coalesce(sum(a.points),0)::bigint,count(a.idx) FILTER(WHERE a.correct),count(a.idx),coalesce(sum(a.ms) FILTER(WHERE a.correct),0)::bigint
 FROM public.de_champ_players_v846 p LEFT JOIN public.de_champ_answers_v846 a ON a.event_id=p.event_id AND a.stage=p.stage AND a.player=p.player
 WHERE p.event_id=p_id AND p.stage=p_stage GROUP BY p.player,p.slot,p.name,p.seed
$function$;

CREATE OR REPLACE FUNCTION public.de_champ_v845(p_action text DEFAULT 'list'::text, p_id uuid DEFAULT NULL::uuid, p_data jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
 u uuid:=auth.uid(); admin boolean; t timestamptz; e public.de_champ_events_v845%ROWTYPE;
 starts timestamptz; result jsonb; total integer;
BEGIN
 IF u IS NULL OR public.de_coin_tier_v59(u) IS NULL THEN RAISE EXCEPTION 'authentication_required'; END IF;
 admin:=coalesce(public.de_coin_tier_v59(u)='admin',false);
 IF NOT admin AND public.de_arena_blocked_v75(u) THEN RAISE EXCEPTION 'arena_suspended'; END IF;
 t:=clock_timestamp();
 IF p_action='list' OR p_action='admin_list' THEN
   IF p_action='admin_list' AND NOT admin THEN RAISE EXCEPTION 'admin_required'; END IF;
   SELECT coalesce(jsonb_agg(to_jsonb(z) ORDER BY z.starts_at),'[]'::jsonb) INTO result FROM (
     SELECT ev.id,ev.title,ev.level,ev.starts_at,ev.capacity,ev.rules,ev.cancelled,ev.tournament_v846,
       ev.starts_at-interval '168 hours' AS opens_at,
       ev.starts_at-interval '24 hours' AS confirms_at,
       ev.starts_at-interval '15 minutes' AS closes_at,
       (SELECT count(*) FROM public.de_champ_entries_v845 x WHERE x.event_id=ev.id) AS registered,
       (SELECT count(*) FROM public.de_champ_entries_v845 x WHERE x.event_id=ev.id AND x.confirmed_at IS NOT NULL) AS confirmed,
       EXISTS(SELECT 1 FROM public.de_champ_entries_v845 x WHERE x.event_id=ev.id AND x.student_id=u) AS joined,
       EXISTS(SELECT 1 FROM public.de_champ_entries_v845 x WHERE x.event_id=ev.id AND x.student_id=u AND x.confirmed_at IS NOT NULL) AS my_confirmed
     FROM public.de_champ_events_v845 ev
     WHERE p_action='admin_list' OR (ev.starts_at-interval '168 hours'<=t AND (ev.starts_at>=t-interval '7 days' OR EXISTS(SELECT 1 FROM public.de_champ_entries_v845 x WHERE x.event_id=ev.id AND x.student_id=u)))
   ) z;
   RETURN jsonb_build_object('admin',admin,'events',result,'server_time',t);
 END IF;
 IF p_action='create' THEN
   IF NOT admin THEN RAISE EXCEPTION 'admin_required'; END IF;
   IF coalesce(p_data->>'starts_at','') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}$' THEN RAISE EXCEPTION 'invalid_date'; END IF;
   starts:=(p_data->>'starts_at')::timestamp AT TIME ZONE 'Africa/Casablanca';
   IF starts<t+interval '168 hours' THEN RAISE EXCEPTION 'schedule_at_least_7_days_ahead'; END IF;
   INSERT INTO public.de_champ_events_v845(title,level,starts_at,capacity,rules,created_by)
   VALUES(btrim(p_data->>'title'),p_data->>'level',starts,(p_data->>'capacity')::integer,btrim(p_data->>'rules'),u)
   RETURNING id INTO p_id;
   RETURN jsonb_build_object('id',p_id);
 END IF;
 IF p_action NOT IN ('join','confirm','withdraw','cancel') OR p_action IS NULL THEN RAISE EXCEPTION 'invalid_action'; END IF;
 SELECT * INTO e FROM public.de_champ_events_v845 WHERE id=p_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'event_not_found'; END IF;
 t:=clock_timestamp();
 IF p_action='cancel' THEN
   IF NOT admin THEN RAISE EXCEPTION 'admin_required'; END IF;
   UPDATE public.de_champ_events_v845 SET cancelled=true WHERE id=e.id;
   RETURN jsonb_build_object('ok',true);
 END IF;
 IF e.cancelled OR t>=e.starts_at-interval '15 minutes' OR t<e.starts_at-interval '168 hours' THEN RAISE EXCEPTION 'registration_closed'; END IF;
 IF p_action='join' THEN
   IF e.tournament_v846 AND NOT EXISTS(SELECT 1 FROM public.league_members lm WHERE lm.student_id=u AND lm.chosen AND lm.participating AND lm.pseudonym IS NOT NULL) THEN RAISE EXCEPTION 'pseudonym_required'; END IF;
   IF p_data->'accept_rules' IS DISTINCT FROM 'true'::jsonb THEN RAISE EXCEPTION 'accept_rules_required'; END IF;
   IF EXISTS(SELECT 1 FROM public.de_champ_entries_v845 WHERE event_id=e.id AND student_id=u) THEN RETURN jsonb_build_object('ok',true); END IF;
   SELECT count(*) INTO total FROM public.de_champ_entries_v845 WHERE event_id=e.id;
   IF total>=e.capacity THEN RAISE EXCEPTION 'event_full'; END IF;
   INSERT INTO public.de_champ_entries_v845(event_id,student_id) VALUES(e.id,u);
 ELSIF p_action='confirm' THEN
   IF t<e.starts_at-interval '24 hours' THEN RAISE EXCEPTION 'confirmation_not_open'; END IF;
   UPDATE public.de_champ_entries_v845 SET confirmed_at=coalesce(confirmed_at,t) WHERE event_id=e.id AND student_id=u;
   IF NOT FOUND THEN RAISE EXCEPTION 'not_registered'; END IF;
 ELSE
   DELETE FROM public.de_champ_entries_v845 WHERE event_id=e.id AND student_id=u;
 END IF;
 RETURN jsonb_build_object('ok',true);
END;
$function$;

CREATE OR REPLACE FUNCTION public.de_hall_v851(p_source text DEFAULT 'duel'::text, p_level text DEFAULT 'B1'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE u uuid:=auth.uid(); month_start timestamptz; month_end timestamptz; result jsonb;
BEGIN
 IF u IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=u) OR public.de_arena_blocked_v75(u) THEN RAISE EXCEPTION 'account_not_allowed'; END IF;
 IF p_source IS NULL OR p_source NOT IN ('duel','battle','championship','campus') OR p_level IS NULL OR p_level NOT IN ('A1','A2','B1','B2') THEN RAISE EXCEPTION 'invalid_filter'; END IF;
 month_start:=date_trunc('month',now() AT TIME ZONE 'Africa/Casablanca') AT TIME ZONE 'Africa/Casablanca';
 month_end:=(date_trunc('month',now() AT TIME ZONE 'Africa/Casablanca')+interval '1 month') AT TIME ZONE 'Africa/Casablanca';
 WITH mine AS MATERIALIZED (SELECT * FROM public.de_hall_results_v851 WHERE player=u),
 stats AS (SELECT count(*) games,count(*) FILTER(WHERE outcome='win' AND eligible) wins,count(*) FILTER(WHERE source='championship' AND outcome='win' AND eligible) championships,count(*) FILTER(WHERE source='campus' AND outcome='win' AND eligible) campus_wins,count(*) FILTER(WHERE source='battle' AND outcome='win' AND eligible) battle_wins,count(*) FILTER(WHERE source='duel' AND outcome='win' AND eligible) duel_wins,count(*) FILTER(WHERE source='solo' AND mode='perfect' AND outcome='perfect') perfect_runs,count(*) FILTER(WHERE source='solo' AND mode='daily' AND outcome='perfect') perfect_daily FROM mine),
 streaks AS (SELECT outcome,eligible,count(*) FILTER(WHERE outcome<>'win' OR NOT eligible) OVER(ORDER BY finished_at DESC,game_id DESC) breaks FROM mine WHERE source=p_source AND level=p_level),
 monthly AS (SELECT r.player,count(*) FILTER(WHERE r.outcome='win') wins,count(*) games FROM public.de_hall_results_v851 r WHERE r.source=p_source AND r.level=p_level AND r.eligible AND r.finished_at>=month_start AND r.finished_at<month_end GROUP BY r.player),
 ranked AS (SELECT l.pseudonym name,m.wins,m.games,dense_rank() OVER(ORDER BY m.wins DESC) rank FROM monthly m JOIN public.league_members l ON l.student_id=m.player AND l.chosen AND l.participating WHERE m.wins>0 AND nullif(btrim(l.pseudonym),'') IS NOT NULL AND NOT public.de_arena_blocked_v75(m.player)),
 leaders AS (SELECT * FROM ranked ORDER BY rank,name LIMIT 30),
 history AS (SELECT source,mode,level,finished_at,score,correct,outcome,eligible FROM mine ORDER BY finished_at DESC,game_id DESC LIMIT 30),
 records AS (SELECT mode,level,max(score) score,max(correct) correct,count(*) games FROM mine WHERE source='solo' GROUP BY mode,level)
 SELECT jsonb_build_object('stats',(SELECT to_jsonb(s) FROM stats s),'streak',(SELECT count(*) FROM streaks WHERE breaks=0 AND outcome='win' AND eligible),'month',(month_start AT TIME ZONE 'Africa/Casablanca')::date,'leaders',coalesce((SELECT jsonb_agg(to_jsonb(l) ORDER BY rank,name) FROM leaders l),'[]'::jsonb),'history',coalesce((SELECT jsonb_agg(to_jsonb(h) ORDER BY finished_at DESC) FROM history h),'[]'::jsonb),'records',coalesce((SELECT jsonb_agg(to_jsonb(r) ORDER BY level,mode) FROM records r),'[]'::jsonb)) INTO result;
 RETURN result;
END;
$function$;

CREATE OR REPLACE FUNCTION public.de_rank_v852(p_level text DEFAULT 'B1'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE u uuid:=auth.uid(); pts bigint; games bigint; wins bigint; counted bigint; tier integer; floors integer[]:=ARRAY[0,150,400,800,1500,3000];
BEGIN
 IF u IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=u) OR public.de_arena_blocked_v75(u) THEN RAISE EXCEPTION 'account_not_allowed'; END IF;
 IF p_level IS NULL OR p_level NOT IN ('A1','A2','B1','B2') THEN RAISE EXCEPTION 'invalid_level'; END IF;
 WITH eligible AS MATERIALIZED (
  SELECT r.game_id,r.source,r.finished_at,r.outcome,
   CASE r.source
    WHEN 'duel' THEN CASE r.outcome WHEN 'win' THEN 20 WHEN 'draw' THEN 10 WHEN 'loss' THEN 5 ELSE 0 END
    WHEN 'battle' THEN CASE r.outcome WHEN 'win' THEN 35 WHEN 'podium' THEN 20 WHEN 'loss' THEN 5 ELSE 0 END
    WHEN 'championship' THEN CASE r.outcome WHEN 'win' THEN 100 WHEN 'finalist' THEN 60 WHEN 'semifinal' THEN 30 WHEN 'completed' THEN 10 ELSE 0 END
    WHEN 'campus' THEN CASE r.outcome WHEN 'win' THEN 40 WHEN 'draw' THEN 20 WHEN 'loss' THEN 10 ELSE 0 END
    ELSE 0 END AS rp
  FROM public.de_hall_results_v851 r
  WHERE r.player=u AND r.level=p_level AND r.eligible AND r.source IN ('duel','battle','championship','campus') AND r.finished_at<=now()
 ), numbered AS (
  SELECT e.*,row_number() OVER(PARTITION BY (e.finished_at AT TIME ZONE 'Africa/Casablanca')::date ORDER BY e.rp DESC,e.finished_at,e.source,e.game_id) AS rn FROM eligible e
 )
 SELECT coalesce(sum(rp) FILTER(WHERE rn<=3),0),count(*),count(*) FILTER(WHERE outcome='win'),count(*) FILTER(WHERE rn<=3 AND rp>0)
 INTO pts,games,wins,counted FROM numbered;
 tier:=CASE WHEN pts>=3000 THEN 6 WHEN pts>=1500 THEN 5 WHEN pts>=800 THEN 4 WHEN pts>=400 THEN 3 WHEN pts>=150 THEN 2 ELSE 1 END;
 RETURN jsonb_build_object('level',p_level,'points',pts,'games',games,'wins',wins,'counted',counted,'tier',tier,'floor',floors[tier],'next',CASE WHEN tier<6 THEN floors[tier+1] ELSE NULL END,'daily_limit',3);
END;
$function$;

CREATE OR REPLACE FUNCTION public.de_seasons_v854(p_month text DEFAULT NULL::text, p_source text DEFAULT 'duel'::text, p_level text DEFAULT 'B1'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE u uuid:=auth.uid(); current_month date; selected_month date; month_start timestamptz; month_end timestamptz; months jsonb; podium jsonb; total bigint;
BEGIN
 IF u IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=u) OR public.de_arena_blocked_v75(u) THEN RAISE EXCEPTION 'account_not_allowed'; END IF;
 IF p_source IS NULL OR p_source NOT IN ('duel','battle','championship','campus','schools') OR p_level IS NULL OR p_level NOT IN ('A1','A2','B1','B2') THEN RAISE EXCEPTION 'invalid_filter'; END IF;
 current_month:=date_trunc('month',now() AT TIME ZONE 'Africa/Casablanca')::date;
 IF p_month IS NULL THEN selected_month:=(current_month-interval '1 month')::date;
 ELSE
  IF p_month !~ '^[0-9]{4}-(0[1-9]|1[0-2])$' THEN RAISE EXCEPTION 'invalid_month'; END IF;
  selected_month:=make_date(substring(p_month,1,4)::integer,substring(p_month,6,2)::integer,1);
 END IF;
 IF selected_month>=current_month OR selected_month<(current_month-interval '12 months')::date THEN RAISE EXCEPTION 'month_not_available'; END IF;
 month_start:=selected_month::timestamp AT TIME ZONE 'Africa/Casablanca';
 month_end:=(selected_month+interval '1 month') AT TIME ZONE 'Africa/Casablanca';
 SELECT jsonb_agg(to_char(current_month-i*interval '1 month','YYYY-MM') ORDER BY i) INTO months FROM generate_series(1,12) AS g(i);
 IF p_source='schools' THEN
 WITH events AS (
   SELECT e.id,e.school_a,e.school_b
   FROM public.de_campus_events_v847 e
   WHERE NOT e.cancelled AND e.starts_at+interval '200 seconds'<=now()
   AND e.level=p_level
   AND (e.starts_at+interval '200 seconds'>=month_start AND e.starts_at+interval '200 seconds'<month_end)
 ), per_player AS (
   SELECT en.event_id,en.school_id,en.student_id,count(an.idx) AS answered,coalesce(sum(an.points),0) AS score
   FROM events e JOIN public.de_campus_entries_v847 en ON en.event_id=e.id AND en.confirmed AND en.school_id IN(e.school_a,e.school_b)
   LEFT JOIN public.de_campus_answers_v847 an ON an.event_id=en.event_id AND an.student_id=en.student_id
   GROUP BY en.event_id,en.school_id,en.student_id
 ), teams AS (
   SELECT event_id,school_id,sum(score) AS score
   FROM per_player GROUP BY event_id,school_id
   HAVING count(*)=3 AND min(answered)>=8
 ), games AS (
   SELECT e.id,e.school_a,e.school_b,a.score AS score_a,b.score AS score_b
   FROM events e JOIN teams a ON a.event_id=e.id AND a.school_id=e.school_a
   JOIN teams b ON b.event_id=e.id AND b.school_id=e.school_b
   WHERE a.score+b.score>0
 ), sides AS (
   SELECT school_a AS school_id,score_a AS scored,score_b AS conceded FROM games
   UNION ALL SELECT school_b,score_b,score_a FROM games
 ), stats AS (
   SELECT school_id,count(*) AS played,count(*) FILTER(WHERE scored>conceded) AS wins,
   count(*) FILTER(WHERE scored=conceded) AS draws,count(*) FILTER(WHERE scored<conceded) AS losses,
   sum(scored) AS scored,sum(conceded) AS conceded
   FROM sides GROUP BY school_id
 ), ranked AS (
   SELECT sc.name,s.school_id,s.played,s.wins,s.draws,s.losses,s.scored,s.conceded,
   3*s.wins+s.draws AS points,s.scored-s.conceded AS difference,
   dense_rank() OVER(ORDER BY 3*s.wins+s.draws DESC,s.scored-s.conceded DESC,s.wins DESC) AS rank
   FROM stats s JOIN public.campus_schools sc ON sc.id=s.school_id AND sc.active

 )
 SELECT count(*),coalesce(jsonb_agg(jsonb_build_object('name',name,'rank',rank,'wins',wins,'played',played,'points',points) ORDER BY rank,name,school_id) FILTER(WHERE rank<=3),'[]'::jsonb) INTO total,podium FROM ranked;
 ELSE
  WITH monthly AS (
   SELECT r.player,count(*) FILTER(WHERE r.outcome='win') wins,count(*) played
   FROM public.de_hall_results_v851 r WHERE r.source=p_source AND r.level=p_level AND r.eligible AND r.finished_at>=month_start AND r.finished_at<month_end GROUP BY r.player
  ), ranked AS (
   SELECT l.pseudonym name,m.wins,m.played,dense_rank() OVER(ORDER BY m.wins DESC) rank
   FROM monthly m JOIN public.league_members l ON l.student_id=m.player AND l.chosen AND l.participating
   WHERE m.wins>0 AND nullif(btrim(l.pseudonym),'') IS NOT NULL AND NOT public.de_arena_blocked_v75(m.player)
  )
  SELECT count(*),coalesce(jsonb_agg(jsonb_build_object('name',name,'rank',rank,'wins',wins,'played',played,'points',wins) ORDER BY rank,name) FILTER(WHERE rank<=3),'[]'::jsonb) INTO total,podium FROM ranked;
 END IF;
 RETURN jsonb_build_object('month',to_char(selected_month,'YYYY-MM'),'months',months,'podium',podium,'total',total);
END;
$function$;

CREATE OR REPLACE FUNCTION public.de_solo_v843(p_action text DEFAULT 'home'::text, p_id uuid DEFAULT NULL::uuid, p_mode text DEFAULT NULL::text, p_level text DEFAULT 'B1'::text, p_idx integer DEFAULT NULL::integer, p_choice integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    u uuid := auth.uid();

    t timestamptz;
    d date;

    r public.de_solo_runs_v843%ROWTYPE;
    q public.de_arena_questions_v74%ROWTYPE;

    ids text[];

    n integer;
    min_questions integer;

    ok boolean;
    ms integer;
    expired boolean;
    done boolean;

    a jsonb;
    rank_rows jsonb;

BEGIN

    -- AUTHENTICATION

    IF u IS NULL OR NOT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = u
    ) THEN
        RAISE EXCEPTION 'authentication_required';
    END IF;

    IF public.de_arena_blocked_v75(u) THEN
        RAISE EXCEPTION 'arena_suspended';
    END IF;

    IF p_action IS NULL
       OR p_action NOT IN (
           'home',
           'start',
           'state',
           'answer',
           'leave'
       )
    THEN
        RAISE EXCEPTION 'invalid_action';
    END IF;

    -- SESSION LOCK

    PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(
            'de-solo-v843:' || u::text,
            0
        )
    );

    t := clock_timestamp();

    d := (
        t AT TIME ZONE 'Africa/Casablanca'
    )::date;

    -- EXPIRED SESSIONS

    UPDATE public.de_solo_runs_v843
    SET
        state = CASE
            WHEN mode = 'speed'
                THEN 'finished'
            ELSE 'abandoned'
        END,
        finished_at = t
    WHERE player = u
      AND state = 'playing'
      AND expires_at <= t;

    -- LEVEL VALIDATION

    IF p_action IN ('home','start')
       AND (
           p_level IS NULL
           OR p_level NOT IN ('A1','A2','B1','B2')
       )
    THEN
        RAISE EXCEPTION 'invalid_level';
    END IF;

    -- ==============================================
    -- HOME / RECORDS / DAILY RANKING
    -- ==============================================

    IF p_action = 'home' THEN

        SELECT COALESCE(
            jsonb_agg(
                jsonb_build_object(
                    'mode', z.mode,
                    'score', z.best,
                    'correct', z.best_correct
                )
            ),
            '[]'::jsonb
        )
        INTO a
        FROM (
            SELECT
                mode,
                max(score) AS best,
                max(correct_count) AS best_correct
            FROM public.de_solo_runs_v843
            WHERE player = u
              AND level = p_level
              AND state = 'finished'
            GROUP BY mode
        ) z;

        SELECT COALESCE(
            jsonb_agg(
                to_jsonb(z)
                ORDER BY z.rank
            ),
            '[]'::jsonb
        )
        INTO rank_rows
        FROM (

            SELECT
                row_number() OVER (
                    ORDER BY
                        s.score DESC,
                        s.elapsed ASC,
                        s.finished_at ASC,
                        s.id
                ) AS rank,

                COALESCE(
                    (
                        SELECT l.pseudonym
                        FROM public.league_members l
                        WHERE l.student_id = s.player
                          AND l.chosen
                          AND l.participating
                        LIMIT 1
                    ),
                    '—'
                ) AS name,

                s.player = u AS me,
                s.score

            FROM public.de_solo_runs_v843 s

            WHERE s.mode = 'daily'
              AND s.day = d
              AND s.level = p_level
              AND s.state = 'finished'

            ORDER BY
                s.score DESC,
                s.elapsed ASC,
                s.finished_at ASC,
                s.id

            LIMIT 20

        ) z;

        RETURN jsonb_build_object(

            'active', (
                SELECT id
                FROM public.de_solo_runs_v843
                WHERE player = u
                  AND state = 'playing'
            ),

            'records', a,

            'daily', rank_rows,

            'daily_used', EXISTS (
                SELECT 1
                FROM public.de_solo_runs_v843
                WHERE player = u
                  AND mode = 'daily'
                  AND day = d
                  AND level = p_level
            )

        );

    END IF;

    -- ==============================================
    -- START NEW GAME
    -- ==============================================

    IF p_action = 'start' THEN

        IF p_mode IS NULL
           OR p_mode NOT IN (
               'speed',
               'survival',
               'perfect',
               'daily'
           )
        THEN
            RAISE EXCEPTION 'invalid_mode';
        END IF;

        IF EXISTS (
            SELECT 1
            FROM public.de_solo_runs_v843
            WHERE player = u
              AND state = 'playing'
        ) THEN
            RAISE EXCEPTION 'active_solo';
        END IF;

        -- ANTI-SPAM

        IF (
            SELECT count(*)
            FROM public.de_solo_runs_v843
            WHERE player = u
              AND started_at >
                  t - interval '1 minute'
        ) >= 6
        THEN
            RAISE EXCEPTION 'rate_limit';
        END IF;

        -- ONE DAILY CHALLENGE PER LEVEL

        IF p_mode = 'daily'
           AND EXISTS (
               SELECT 1
               FROM public.de_solo_runs_v843
               WHERE player = u
                 AND mode = 'daily'
                 AND day = d
                 AND level = p_level
           )
        THEN
            RAISE EXCEPTION 'daily_used';
        END IF;

        -- QUESTION COUNT

        n := CASE p_mode
            WHEN 'daily' THEN 10
            WHEN 'perfect' THEN 20
            WHEN 'speed' THEN 40
            ELSE 50
        END;

        -- CORRECTED MINIMUM QUESTION COUNT

        min_questions := CASE p_mode
            WHEN 'daily' THEN 10
            WHEN 'perfect' THEN 20
            ELSE 10
        END;

        -- EXISTING DAILY QUESTIONS

        IF p_mode = 'daily' THEN

            SELECT x.ids
            INTO ids
            FROM public.de_solo_daily_v843 x
            WHERE x.day = d
              AND x.level = p_level;

        END IF;

        -- SELECT QUESTIONS

        IF ids IS NULL THEN

            SELECT array_agg(
                z.id ORDER BY z.ord
            )
            INTO ids
            FROM (

                SELECT
                    f.id,

                    CASE
                        WHEN p_mode = 'daily'
                        THEN md5(
                            d::text ||
                            p_level ||
                            f.id
                        )
                        ELSE md5(
                            random()::text ||
                            f.id
                        )
                    END AS ord

                FROM (

                    SELECT DISTINCT ON (family)
                        id

                    FROM public.de_arena_questions_v74

                    WHERE level = p_level
                      AND kind = 'choice'
                      AND cardinality(options)
                          BETWEEN 2 AND 4

                    ORDER BY family, id

                ) f

                ORDER BY ord

                LIMIT n

            ) z;

            -- FIX FOR ERROR 42601

            IF COALESCE(
                cardinality(ids),
                0
            ) < min_questions
            THEN
                RAISE EXCEPTION 'not_enough_questions';
            END IF;

            -- SAVE DAILY QUESTION SET

            IF p_mode = 'daily' THEN

                INSERT INTO public.de_solo_daily_v843(
                    day,
                    level,
                    ids
                )
                VALUES (
                    d,
                    p_level,
                    ids
                )
                ON CONFLICT (day, level)
                DO NOTHING;

                SELECT x.ids
                INTO ids
                FROM public.de_solo_daily_v843 x
                WHERE x.day = d
                  AND x.level = p_level;

            END IF;

        END IF;

        t := clock_timestamp();

        -- CREATE GAME SESSION

        INSERT INTO public.de_solo_runs_v843 (
            player,
            mode,
            level,
            day,
            ids,
            started_at,
            question_at,
            deadline,
            expires_at
        )

        VALUES (
            u,
            p_mode,
            p_level,
            d,
            ids,
            t,
            t,

            t + (
                CASE
                    WHEN p_mode = 'speed'
                    THEN interval '60 seconds'
                    ELSE interval '20 seconds'
                END
            ),

            t + (
                CASE
                    WHEN p_mode = 'speed'
                    THEN interval '60 seconds'
                    ELSE interval '25 minutes'
                END
            )
        )

        RETURNING * INTO r;

        p_id := r.id;
        p_action := 'state';

    END IF;

    -- ==============================================
    -- LOAD SESSION
    -- ==============================================

    SELECT *
    INTO r
    FROM public.de_solo_runs_v843
    WHERE id = p_id
      AND player = u
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'solo_not_found';
    END IF;

    -- ==============================================
    -- ABANDON GAME
    -- ==============================================

    IF r.state = 'playing'
       AND p_action = 'leave'
    THEN

        UPDATE public.de_solo_runs_v843
        SET
            state = 'abandoned',
            finished_at = t
        WHERE id = r.id;

    -- ==============================================
    -- PROCESS ANSWER
    -- ==============================================

    ELSIF r.state = 'playing' THEN

        expired := t >= r.deadline;

        IF expired
           OR (
               p_action = 'answer'
               AND p_idx = r.idx
           )
        THEN

            SELECT *
            INTO q
            FROM public.de_arena_questions_v74
            WHERE id = r.ids[r.idx];

            IF NOT FOUND THEN
                RAISE EXCEPTION 'question_missing';
            END IF;

            -- VALIDATE ANSWER

            IF NOT expired
               AND (
                   p_choice IS NULL
                   OR p_choice < 0
                   OR p_choice >= cardinality(q.options)
               )
            THEN
                RAISE EXCEPTION 'invalid_answer';
            END IF;

            -- SERVER SIDE CORRECTION

            ok := NOT expired
                AND public.de_arena_grade_v75(
                    q.kind,
                    q.accepted,
                    to_jsonb(p_choice)
                );

            -- RESPONSE TIME

            ms := greatest(
                0,
                least(
                    60000,
                    floor(
                        extract(
                            epoch FROM t - r.question_at
                        ) * 1000
                    )::integer
                )
            );

            -- END CONDITIONS

            done := (
                r.idx >= cardinality(r.ids)
            )
            OR (
                r.mode = 'perfect'
                AND NOT ok
            )
            OR (
                r.mode = 'survival'
                AND NOT ok
                AND r.mistakes >= 2
            );

            -- UPDATE SCORE AND PROGRESSION

            UPDATE public.de_solo_runs_v843

            SET

                score = score + (
                    CASE
                        WHEN ok THEN 100
                        ELSE 0
                    END
                ),

                correct_count = correct_count + (
                    CASE
                        WHEN ok THEN 1
                        ELSE 0
                    END
                ),

                mistakes = mistakes + (
                    CASE
                        WHEN ok THEN 0
                        ELSE 1
                    END
                ),

                elapsed = elapsed + ms,

                last_ok = ok,

                last_explanation = CASE
                    WHEN r.mode = 'daily'
                    THEN NULL
                    ELSE q.explanation
                END,

                idx = CASE
                    WHEN done THEN idx
                    ELSE idx + 1
                END,

                question_at = t,

                deadline = CASE

                    WHEN r.mode = 'speed'
                    THEN r.expires_at

                    ELSE least(
                        t + interval '20 seconds',
                        r.expires_at
                    )

                END,

                state = CASE
                    WHEN done THEN 'finished'
                    ELSE 'playing'
                END,

                finished_at = CASE
                    WHEN done THEN t
                    ELSE NULL
                END

            WHERE id = r.id;

        END IF;

    END IF;

    -- ==============================================
    -- RETURN UPDATED GAME
    -- ==============================================

    SELECT *
    INTO r
    FROM public.de_solo_runs_v843
    WHERE id = p_id
      AND player = u;

    a := jsonb_build_object(

        'id', r.id,
        'mode', r.mode,
        'level', r.level,
        'state', r.state,
        'idx', r.idx,
        'total', cardinality(r.ids),
        'score', r.score,
        'correct', r.correct_count,
        'mistakes', r.mistakes,
        'last_ok', r.last_ok,
        'explanation', r.last_explanation,
        'deadline', r.deadline,
        'server_time', clock_timestamp()

    );

    -- RETURN QUESTION WITHOUT CORRECT ANSWER

    IF r.state = 'playing' THEN

        SELECT *
        INTO q
        FROM public.de_arena_questions_v74
        WHERE id = r.ids[r.idx];

        a := a || jsonb_build_object(

            'question',

            jsonb_build_object(
                'prompt', q.prompt,
                'options', q.options
            )

        );

    END IF;

    RETURN a;

END;
$function$;

CREATE OR REPLACE FUNCTION public.de_arena_claim_v844(p_source text, p_game uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
 u uuid:=auth.uid(); tier text; pl text; activated timestamptz; t timestamptz;
 d date; m text; lv text; x integer:=0; c integer:=0; used_x bigint; used_c bigint;
 s public.de_solo_runs_v843%ROWTYPE; b public.de_battle_rooms_v83%ROWTYPE;
 receipt public.de_arena_reward_receipts_v844%ROWTYPE;
 pos bigint; eligible integer; correct_n integer; answered integer; expected integer;
BEGIN
 IF u IS NULL OR p_game IS NULL OR p_source IS NULL OR p_source NOT IN ('solo','battle') THEN RAISE EXCEPTION 'invalid_request'; END IF;
 IF public.de_arena_blocked_v75(u) THEN RAISE EXCEPTION 'arena_suspended'; END IF;
 tier:=public.de_coin_tier_v59(u);
 IF tier IS NULL THEN RAISE EXCEPTION 'account_not_allowed'; END IF;
 -- Serialize claims per student and use the existing wallet lock.
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('de-coin-v59:'||u::text,0));
 SELECT * INTO receipt FROM public.de_arena_reward_receipts_v844 WHERE source=p_source AND game_id=p_game AND student_id=u;
 IF FOUND THEN RETURN jsonb_build_object('xp',receipt.xp,'coins',receipt.coins,'fresh',false); END IF;
 t:=clock_timestamp();
 SELECT activated_at INTO activated FROM public.de_arena_reward_config_v844 WHERE singleton;
 SELECT upper(level::text) INTO pl FROM public.profiles WHERE id=u;
 IF p_source='solo' THEN
  SELECT * INTO s FROM public.de_solo_runs_v843 WHERE id=p_game AND player=u AND state='finished';
  IF NOT FOUND THEN RAISE EXCEPTION 'finished_game_required'; END IF;
  IF s.started_at<activated OR s.finished_at IS NULL OR s.finished_at<t-interval '24 hours' THEN RETURN jsonb_build_object('xp',0,'coins',0,'fresh',false); END IF;
  m:=s.mode; lv:=s.level;
  IF m='speed' OR m='survival' THEN
   IF s.correct_count>=20 THEN x:=40;c:=8; ELSIF s.correct_count>=10 THEN x:=25;c:=5; ELSIF s.correct_count>=5 THEN x:=10;c:=2; END IF;
  ELSIF m='perfect' THEN
   IF s.correct_count=20 AND s.mistakes=0 THEN x:=40;c:=8; END IF;
  ELSIF m='daily' THEN
   IF s.correct_count=10 THEN x:=40;c:=8; ELSIF s.correct_count>=8 THEN x:=25;c:=5; ELSIF s.correct_count>=5 THEN x:=10;c:=2; END IF;
  END IF;
 ELSE
  SELECT * INTO b FROM public.de_battle_rooms_v83 WHERE id=p_game AND state='finished';
  IF NOT FOUND OR NOT EXISTS(SELECT 1 FROM public.de_battle_players_v83 WHERE room_id=p_game AND player=u) THEN RAISE EXCEPTION 'finished_game_required'; END IF;
  IF b.created_at<activated OR b.finished_at IS NULL OR b.finished_at<t-interval '24 hours' THEN RETURN jsonb_build_object('xp',0,'coins',0,'fresh',false); END IF;
  m:=b.mode; lv:=b.level;
  SELECT z.place,z.correct_count,z.answered,z.expected INTO pos,correct_n,answered,expected FROM (
   SELECT p.player,p.correct_count,row_number() OVER(ORDER BY p.eliminated_at DESC NULLS FIRST,p.score DESC,p.correct_count DESC,p.elapsed,p.joined_at,p.player) AS place,
    (SELECT count(*)::integer FROM public.de_battle_answers_v83 a WHERE a.room_id=p.room_id AND a.player=p.player) AS answered,
    coalesce(p.eliminated_at,cardinality(b.question_ids)) AS expected
   FROM public.de_battle_players_v83 p WHERE p.room_id=p_game
  ) z WHERE z.player=u;
  -- At least three actually participating players, and >=80% answers from claimant.
  SELECT count(*)::integer INTO eligible FROM public.de_battle_players_v83 p WHERE p.room_id=p_game AND p.correct_count>=1 AND (SELECT count(*) FROM public.de_battle_answers_v83 a WHERE a.room_id=p.room_id AND a.player=p.player)>=ceil(coalesce(p.eliminated_at,cardinality(b.question_ids))*0.8);
  IF eligible>=3 AND correct_n>=1 AND answered>=ceil(expected*0.8) THEN
   IF pos=1 THEN x:=50;c:=10; ELSIF pos=2 THEN x:=30;c:=6; ELSIF pos=3 THEN x:=20;c:=3; ELSE x:=10;c:=0; END IF;
  END IF;
 END IF;
 -- No farming lower levels; maximum one positive reward per mode and day.
 d:=(t AT TIME ZONE 'Africa/Casablanca')::date;
 IF pl IS NULL OR array_position(ARRAY['A1','A2','B1','B2'],pl) IS NULL OR array_position(ARRAY['A1','A2','B1','B2'],lv)<array_position(ARRAY['A1','A2','B1','B2'],pl) THEN x:=0;c:=0; END IF;
 IF EXISTS(SELECT 1 FROM public.de_arena_reward_receipts_v844 WHERE student_id=u AND reward_day=d AND source=p_source AND mode=m AND (xp>0 OR coins>0)) THEN x:=0;c:=0; END IF;
 SELECT coalesce(sum(xp),0),coalesce(sum(coins),0) INTO used_x,used_c FROM public.de_arena_reward_receipts_v844 WHERE student_id=u AND reward_day=d;
 x:=greatest(0,least(x,100-used_x)); c:=greatest(0,least(c,20-used_c));
 IF tier='admin' THEN c:=0; END IF;
 INSERT INTO public.de_arena_reward_receipts_v844(source,game_id,student_id,mode,level,earned_at,reward_day,xp,coins)
 VALUES(p_source,p_game,u,m,lv,t,d,x,c);
 RETURN jsonb_build_object('xp',x,'coins',c,'fresh',true);
END $function$;

CREATE OR REPLACE FUNCTION public.de_finale_claim_v849(p_source text, p_game uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
 u uuid:=auth.uid(); t timestamptz:=clock_timestamp(); act timestamptz; tier text; lv text; pl text; d date;
 outcome text:='none'; x integer:=0; c integer:=0; ux bigint; uc bigint; n integer; good integer; st integer; own_school uuid; a bigint; b bigint;
 ce public.de_champ_events_v845%ROWTYPE; g public.de_champ_tournaments_v846%ROWTYPE; e public.de_campus_events_v847%ROWTYPE; r public.de_arena_reward_receipts_v844%ROWTYPE;
BEGIN
 IF u IS NULL OR p_game IS NULL OR p_source IS NULL OR p_source NOT IN ('championship','campus') THEN RAISE EXCEPTION 'invalid_request'; END IF;
 tier:=public.de_coin_tier_v59(u);
 IF tier IS NULL OR public.de_arena_blocked_v75(u) THEN RAISE EXCEPTION 'account_not_allowed'; END IF;
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('de-coin-v59:'||u::text,0));
 SELECT activated_at INTO act FROM public.de_finale_config_v849 WHERE singleton;
 IF p_source='championship' THEN
   SELECT * INTO ce FROM public.de_champ_events_v845 WHERE id=p_game;
   SELECT * INTO g FROM public.de_champ_tournaments_v846 WHERE event_id=p_game;
   IF ce.id IS NULL OR ce.cancelled OR g.status IS DISTINCT FROM 'finished' OR ce.created_at<act THEN RETURN jsonb_build_object('xp',0,'coins',0,'outcome','none','fresh',false); END IF;
   lv:=ce.level;
   SELECT count(*),count(*) FILTER(WHERE correct) INTO n,good FROM public.de_champ_answers_v846 WHERE event_id=p_game AND player=u AND stage=1;
   SELECT max(stage) INTO st FROM public.de_champ_players_v846 WHERE event_id=p_game AND player=u;
   IF st IS NULL OR n<8 OR good<1 THEN RETURN jsonb_build_object('xp',0,'coins',0,'outcome','none','fresh',false); END IF;
   outcome:='participant';x:=15;c:=3;
   IF st>=3 AND EXISTS(SELECT 1 FROM public.de_champ_answers_v846 WHERE event_id=p_game AND player=u AND stage=3 GROUP BY player HAVING count(*)>=4 AND bool_or(correct)) THEN outcome:='semifinal';x:=30;c:=6; END IF;
   IF st=4 AND EXISTS(SELECT 1 FROM public.de_champ_answers_v846 WHERE event_id=p_game AND player=u AND stage=4 GROUP BY player HAVING count(*)>=4 AND bool_or(correct)) THEN
     outcome:='finalist';x:=60;c:=12;
     IF EXISTS(SELECT 1 FROM public.de_champ_players_v846 WHERE event_id=p_game AND player=u AND stage=4 AND slot=g.winner_slot) THEN outcome:='victory';x:=100;c:=20; END IF;
   END IF;
 ELSIF p_source='campus' THEN
   SELECT * INTO e FROM public.de_campus_events_v847 WHERE id=p_game;
   IF e.id IS NULL OR e.cancelled OR e.created_at IS NULL OR e.created_at<act OR t<e.starts_at+interval '200 seconds' THEN RETURN jsonb_build_object('xp',0,'coins',0,'outcome','none','fresh',false); END IF;
   lv:=e.level;
   SELECT school_id INTO own_school FROM public.de_campus_entries_v847 WHERE event_id=p_game AND student_id=u AND confirmed;
   IF own_school IS NULL THEN RETURN jsonb_build_object('xp',0,'coins',0,'outcome','none','fresh',false); END IF;
   SELECT count(*) INTO n FROM public.de_campus_entries_v847 en WHERE en.event_id=p_game AND en.confirmed AND en.school_id=e.school_a AND (SELECT count(*) FROM public.de_campus_answers_v847 z WHERE z.event_id=p_game AND z.student_id=en.student_id)>=8;
   IF n<>3 THEN RETURN jsonb_build_object('xp',0,'coins',0,'outcome','none','fresh',false); END IF;
   SELECT count(*) INTO n FROM public.de_campus_entries_v847 en WHERE en.event_id=p_game AND en.confirmed AND en.school_id=e.school_b AND (SELECT count(*) FROM public.de_campus_answers_v847 z WHERE z.event_id=p_game AND z.student_id=en.student_id)>=8;
   IF n<>3 OR NOT EXISTS(SELECT 1 FROM public.de_campus_answers_v847 WHERE event_id=p_game AND student_id=u AND points>=100) THEN RETURN jsonb_build_object('xp',0,'coins',0,'outcome','none','fresh',false); END IF;
   SELECT coalesce(sum(z.points) FILTER(WHERE en.school_id=own_school),0),coalesce(sum(z.points) FILTER(WHERE en.school_id<>own_school),0) INTO a,b FROM public.de_campus_answers_v847 z JOIN public.de_campus_entries_v847 en USING(event_id,student_id) WHERE z.event_id=p_game AND en.confirmed;
   IF a>b THEN outcome:='victory';x:=50;c:=10; ELSIF a=b THEN outcome:='draw';x:=30;c:=6; ELSE outcome:='defeat';x:=20;c:=4; END IF;
 END IF;
 SELECT * INTO r FROM public.de_arena_reward_receipts_v844 WHERE source=p_source AND game_id=p_game AND student_id=u;
 IF FOUND THEN RETURN jsonb_build_object('xp',r.xp,'coins',r.coins,'outcome',outcome,'fresh',false); END IF;
 IF (p_source='championship' AND (g.finished_at IS NULL OR t>g.finished_at+interval '24 hours')) OR (p_source='campus' AND t>e.starts_at+interval '24 hours 200 seconds') THEN RETURN jsonb_build_object('xp',0,'coins',0,'outcome',outcome,'fresh',false); END IF;
 SELECT upper(level::text) INTO pl FROM public.profiles WHERE id=u;
 IF array_position(ARRAY['A1','A2','B1','B2'],pl) IS NULL OR array_position(ARRAY['A1','A2','B1','B2'],lv)<array_position(ARRAY['A1','A2','B1','B2'],pl) THEN x:=0;c:=0; END IF;
 d:=(t AT TIME ZONE 'Africa/Casablanca')::date;
 SELECT coalesce(sum(xp),0),coalesce(sum(coins),0) INTO ux,uc FROM public.de_arena_reward_receipts_v844 WHERE student_id=u AND reward_day=d;
 x:=greatest(0,least(x,100-ux));c:=greatest(0,least(c,20-uc));
 IF tier='admin' THEN c:=0; END IF;
 INSERT INTO public.de_arena_reward_receipts_v844(source,game_id,student_id,mode,level,earned_at,reward_day,xp,coins) VALUES(p_source,p_game,u,p_source,lv,t,d,x,c);
 RETURN jsonb_build_object('xp',x,'coins',c,'outcome',outcome,'fresh',true);
END $function$;

do $acl$ declare r record; begin
 for r in select p.oid::regprocedure as sig from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname=any(array[
  'de_coin_tier_v59','de_arena_identity_v1','de_arena_award_v74','de_arena_blocked_v75','de_arena_grade_v75','de_arena_sanction_status_v75','de_arena_tick_v74','de_arena_v75','de_arena_v76','de_arena_inbox_v79','de_arena_rematch_v791','de_arena_event_notices_v848','de_battle_tick_v83','de_battle_v83','de_campus_battle_v847','de_campus_league_v853','de_champ_play_v846','de_champ_rank_v846','de_champ_v845','de_hall_v851','de_rank_v852','de_seasons_v854','de_solo_v843','de_arena_claim_v844','de_finale_claim_v849'
 ]) loop execute format('revoke all on function %s from public,anon,authenticated',r.sig); execute format('grant execute on function %s to service_role',r.sig); end loop;
end $acl$;
commit;
