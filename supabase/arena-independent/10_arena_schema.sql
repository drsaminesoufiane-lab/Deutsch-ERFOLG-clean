-- LOCAL INSTALLER FOR AN ISOLATED DE ARENA PROJECT.
-- Reconstructed from the supplied 45-relation catalog and 46-function export.
-- Review and test in a disposable Arena project before approval.
begin;
create extension if not exists pgcrypto;
create table if not exists public.de_arena_school_refs (id uuid primary key, display_name text not null, active boolean not null default true, synced_at timestamptz not null default now());
create table if not exists public.de_arena_player_context_v1 (
  id uuid primary key, level text not null default 'A1' check(level in ('A1','A2','B1','B2')),
  role text not null default 'student' check(role in ('student','admin')),
  is_pro boolean not null default false, pro_until timestamptz,
  tier text not null check(tier in ('free','pro','campus','admin')),
  pseudonym text, joined_at timestamptz not null default now(), participating boolean not null default false, chosen boolean not null default false,
  campus_school_id uuid references public.de_arena_school_refs(id) on delete set null, campus_active boolean not null default false,
  avatar text not null default 'student', reward_badge text, is_admin boolean not null default false, valid_until timestamptz not null, synced_at timestamptz not null default now()
);
create table if not exists public.de_arena_rewards_v74 (match_id uuid not null, student_id uuid not null, earned_at timestamptz not null default clock_timestamp(), xp integer not null check(xp>=0), coins integer not null check(coins>=0), primary key(match_id,student_id));
create table if not exists public.de_arena_reward_receipts_v844 (source text not null check(source in ('solo','battle','championship','campus')), game_id uuid not null, student_id uuid not null, mode text not null, level text not null, earned_at timestamptz not null, reward_day date not null, xp integer not null check(xp between 0 and 100), coins integer not null check(coins between 0 and 20), primary key(source,game_id,student_id));
create table if not exists public.de_arena_reward_config_v844 (singleton boolean primary key default true check(singleton), activated_at timestamptz not null default now());
create table if not exists public.de_finale_config_v849 (singleton boolean primary key default true check(singleton), activated_at timestamptz not null default now());
insert into public.de_arena_reward_config_v844(singleton) values(true) on conflict do nothing;
insert into public.de_finale_config_v849(singleton) values(true) on conflict do nothing;
create table if not exists public.de_arena_reward_outbox_v1 (
  award_key text primary key, source text not null check(source in ('duel','solo','battle','championship','campus')),
  game_id uuid not null, student_id uuid not null, level text not null, mode text not null, requested_xp integer not null default 0 check(requested_xp>=0), requested_coins integer not null default 0 check(requested_coins>=0),
  result jsonb not null default '{}'::jsonb, status text not null default 'pending' check(status in ('pending','processing','delivered','failed')),
  attempts integer not null default 0, available_at timestamptz not null default now(), locked_until timestamptz, primary_receipt jsonb, created_at timestamptz not null default now(), delivered_at timestamptz,
  unique(source,game_id,student_id)
);
create or replace view public.profiles as
 select id, pseudonym as full_name, null::text as email, level, role, is_pro, case when is_pro then 'paid' else null end::text as pro_type, pro_until
 from public.de_arena_player_context_v1 where valid_until > now();
create or replace view public.league_members as
 select id as student_id, pseudonym, joined_at, chosen, participating
 from public.de_arena_player_context_v1 where valid_until > now();
create or replace view public.campus_students as
 select id, id as user_id, campus_school_id as school_id, campus_active as active
 from public.de_arena_player_context_v1 where campus_school_id is not null and valid_until > now();
create or replace view public.campus_schools as
 select id, display_name as name, active from public.de_arena_school_refs;
create or replace view public.de_rewards_profile_v73 as
 select id as user_id, avatar, reward_badge from public.de_arena_player_context_v1 where valid_until > now();
create index if not exists de_arena_player_context_tier_idx on public.de_arena_player_context_v1(tier,valid_until);
create index if not exists de_arena_reward_outbox_pending_v1 on public.de_arena_reward_outbox_v1(available_at) where status in ('pending','failed');
-- User UUIDs are logical references to the principal identity. No auth.users are copied and no cross-project user FK is possible.

-- Source relation: public.de_arena_matches_v74.
create table if not exists public.de_arena_matches_v74 (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  a uuid NOT NULL,
  b uuid,
  name_a text NOT NULL,
  name_b text,
  level text NOT NULL,
  state text NOT NULL,
  created_at timestamp with time zone DEFAULT clock_timestamp() NOT NULL,
  expires_at timestamp with time zone NOT NULL,
  ready_a timestamp with time zone,
  ready_b timestamp with time zone,
  question_ids text[],
  idx integer DEFAULT 1 NOT NULL,
  starts_at timestamp with time zone,
  deadline timestamp with time zone,
  finished_at timestamp with time zone,
  version integer DEFAULT 74 NOT NULL,
  seen_a timestamp with time zone,
  seen_b timestamp with time zone,
  pause_by uuid,
  pause_request_until timestamp with time zone,
  paused_at timestamp with time zone,
  pause_until timestamp with time zone,
  pause_count integer DEFAULT 0 NOT NULL,
  forfeit_by uuid,
  finish_reason text,
  question_count integer DEFAULT 10 NOT NULL,
  constraint de_arena_matches_v74_check CHECK (a <> b),
  constraint de_arena_matches_v74_level_check CHECK (level = ANY (ARRAY['A1'::text, 'A2'::text, 'B1'::text, 'B2'::text])),
  constraint de_arena_matches_v74_pkey PRIMARY KEY (id),
  constraint de_arena_matches_v74_state_check CHECK (state = ANY (ARRAY['queue'::text, 'invited'::text, 'accepted'::text, 'question'::text, 'review'::text, 'finished'::text, 'cancelled'::text])),
  constraint de_arena_v76_count_check CHECK (question_count = ANY (ARRAY[5, 10, 20])),
  constraint de_arena_v76_idx_check CHECK (idx >= 1 AND idx <= question_count)
);
CREATE INDEX IF NOT EXISTS de_arena_match_a ON public.de_arena_matches_v74 USING btree (a, created_at DESC);
CREATE INDEX IF NOT EXISTS de_arena_match_b ON public.de_arena_matches_v74 USING btree (b, created_at DESC);
CREATE INDEX IF NOT EXISTS de_arena_v76_queue ON public.de_arena_matches_v74 USING btree (level, question_count, created_at) WHERE (state = 'queue'::text);

-- Source relation: public.de_arena_questions_v74.
create table if not exists public.de_arena_questions_v74 (
  id text NOT NULL,
  level text NOT NULL,
  prompt text NOT NULL,
  options text[] NOT NULL,
  correct integer NOT NULL,
  explanation text NOT NULL,
  kind text DEFAULT 'choice'::text NOT NULL,
  seconds integer DEFAULT 20 NOT NULL,
  accepted jsonb NOT NULL,
  extra jsonb DEFAULT '{}'::jsonb NOT NULL,
  family text NOT NULL,
  constraint de_arena_questions_v74_correct_check CHECK (correct >= 0 AND correct <= 3),
  constraint de_arena_questions_v74_level_check CHECK (level = ANY (ARRAY['A1'::text, 'A2'::text, 'B1'::text, 'B2'::text])),
  constraint de_arena_questions_v74_pkey PRIMARY KEY (id),
  constraint de_arena_v75_kind_check CHECK ((kind = ANY (ARRAY['choice'::text, 'boolean'::text, 'fill'::text, 'order'::text, 'match'::text, 'reading'::text])) AND seconds >= 10 AND seconds <= 90 AND jsonb_typeof(accepted) = 'array'::text AND jsonb_array_length(accepted) > 0),
  constraint de_arena_v75_options_check CHECK (cardinality(options) >= 2 AND cardinality(options) <= 16)
);

-- Source relation: public.de_arena_answers_v74.
create table if not exists public.de_arena_answers_v74 (
  match_id uuid NOT NULL,
  player uuid NOT NULL,
  idx integer NOT NULL,
  choice integer NOT NULL,
  correct boolean NOT NULL,
  ms integer NOT NULL,
  points integer NOT NULL,
  answer jsonb,
  constraint de_arena_answers_v74_choice_check CHECK (choice >= 0 AND choice <= 3),
  constraint de_arena_answers_v74_match_id_fkey FOREIGN KEY (match_id) REFERENCES public.de_arena_matches_v74(id) ON DELETE CASCADE,
  constraint de_arena_answers_v74_pkey PRIMARY KEY (match_id, player, idx),
  constraint de_arena_answers_v74_points_check CHECK (points >= 0 AND points <= 115),
  constraint de_arena_v75_ms_check CHECK (ms >= 0 AND ms <= 90000)
);

-- Source relation: public.de_arena_sanctions_v75.
create table if not exists public.de_arena_sanctions_v75 (
  student_id uuid NOT NULL,
  blocked_until timestamp with time zone,
  reset_at timestamp with time zone DEFAULT '-infinity'::timestamp with time zone NOT NULL,
  released_at timestamp with time zone,
  constraint de_arena_sanctions_v75_pkey PRIMARY KEY (student_id)
);

-- Source relation: public.de_arena_sanction_log_v75.
create table if not exists public.de_arena_sanction_log_v75 (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  student_id uuid NOT NULL,
  match_id uuid,
  action text NOT NULL,
  at timestamp with time zone DEFAULT clock_timestamp() NOT NULL,
  actor uuid,
  reason text NOT NULL,
  constraint de_arena_sanction_log_v75_action_check CHECK (action = ANY (ARRAY['abandon'::text, 'block'::text, 'release'::text])),
  constraint de_arena_sanction_log_v75_match_id_fkey FOREIGN KEY (match_id) REFERENCES public.de_arena_matches_v74(id) ON DELETE SET NULL,
  constraint de_arena_sanction_log_v75_match_id_student_id_action_key UNIQUE (match_id, student_id, action),
  constraint de_arena_sanction_log_v75_pkey PRIMARY KEY (id)
);
CREATE INDEX IF NOT EXISTS de_arena_sanction_log_user_v75 ON public.de_arena_sanction_log_v75 USING btree (student_id, at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS de_arena_sanction_log_v75_match_id_student_id_action_key ON public.de_arena_sanction_log_v75 USING btree (match_id, student_id, action);

-- Source relation: public.de_battle_rooms_v83.
create table if not exists public.de_battle_rooms_v83 (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  host uuid NOT NULL,
  level text NOT NULL,
  state text DEFAULT 'lobby'::text NOT NULL,
  created_at timestamp with time zone DEFAULT clock_timestamp() NOT NULL,
  expires_at timestamp with time zone DEFAULT (clock_timestamp() + '00:15:00'::interval) NOT NULL,
  question_ids text[],
  idx integer DEFAULT 0 NOT NULL,
  starts_at timestamp with time zone,
  deadline timestamp with time zone,
  finished_at timestamp with time zone,
  mode text DEFAULT 'classic'::text NOT NULL,
  constraint de_battle_rooms_v83_idx_check CHECK (idx >= 0 AND idx <= 10),
  constraint de_battle_rooms_v83_level_check CHECK (level = ANY (ARRAY['A1'::text, 'A2'::text, 'B1'::text, 'B2'::text])),
  constraint de_battle_rooms_v83_mode_check CHECK (mode = ANY (ARRAY['classic'::text, 'royale'::text])),
  constraint de_battle_rooms_v83_pkey PRIMARY KEY (id),
  constraint de_battle_rooms_v83_state_check CHECK (state = ANY (ARRAY['lobby'::text, 'question'::text, 'review'::text, 'finished'::text, 'cancelled'::text]))
);
CREATE INDEX IF NOT EXISTS de_battle_lobby_v83 ON public.de_battle_rooms_v83 USING btree (state, level, expires_at);

-- Source relation: public.de_battle_players_v83.
create table if not exists public.de_battle_players_v83 (
  room_id uuid NOT NULL,
  player uuid NOT NULL,
  name text NOT NULL,
  joined_at timestamp with time zone DEFAULT clock_timestamp() NOT NULL,
  score integer DEFAULT 0 NOT NULL,
  correct_count integer DEFAULT 0 NOT NULL,
  elapsed bigint DEFAULT 0 NOT NULL,
  eliminated_at integer,
  constraint de_battle_players_v83_pkey PRIMARY KEY (room_id, player),
  constraint de_battle_players_v83_room_id_fkey FOREIGN KEY (room_id) REFERENCES public.de_battle_rooms_v83(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS de_battle_player_v83 ON public.de_battle_players_v83 USING btree (player, room_id);

-- Source relation: public.de_battle_answers_v83.
create table if not exists public.de_battle_answers_v83 (
  room_id uuid NOT NULL,
  player uuid NOT NULL,
  idx integer NOT NULL,
  choice integer NOT NULL,
  correct boolean NOT NULL,
  ms integer NOT NULL,
  points integer NOT NULL,
  constraint de_battle_answers_v83_choice_check CHECK (choice >= 0),
  constraint de_battle_answers_v83_idx_check CHECK (idx >= 1 AND idx <= 10),
  constraint de_battle_answers_v83_ms_check CHECK (ms >= 0 AND ms <= 20000),
  constraint de_battle_answers_v83_pkey PRIMARY KEY (room_id, player, idx),
  constraint de_battle_answers_v83_points_check CHECK (points >= 0 AND points <= 120),
  constraint de_battle_answers_v83_room_id_player_fkey FOREIGN KEY (room_id, player) REFERENCES public.de_battle_players_v83(room_id, player) ON DELETE CASCADE
);

-- Source relation: public.de_champ_events_v845.
create table if not exists public.de_champ_events_v845 (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  title text NOT NULL,
  level text NOT NULL,
  starts_at timestamp with time zone NOT NULL,
  capacity integer NOT NULL,
  rules text NOT NULL,
  cancelled boolean DEFAULT false NOT NULL,
  created_by uuid,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  tournament_v846 boolean DEFAULT true NOT NULL,
  constraint de_champ_events_v845_capacity_check CHECK (capacity = ANY (ARRAY[8, 16, 32])),
  constraint de_champ_events_v845_level_check CHECK (level = ANY (ARRAY['A1'::text, 'A2'::text, 'B1'::text, 'B2'::text])),
  constraint de_champ_events_v845_pkey PRIMARY KEY (id),
  constraint de_champ_events_v845_rules_check CHECK (char_length(rules) >= 20 AND char_length(rules) <= 12000),
  constraint de_champ_events_v845_title_check CHECK (char_length(title) >= 3 AND char_length(title) <= 100)
);

-- Source relation: public.de_champ_entries_v845.
create table if not exists public.de_champ_entries_v845 (
  event_id uuid NOT NULL,
  student_id uuid NOT NULL,
  joined_at timestamp with time zone DEFAULT now() NOT NULL,
  confirmed_at timestamp with time zone,
  constraint de_champ_entries_v845_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.de_champ_events_v845(id) ON DELETE CASCADE,
  constraint de_champ_entries_v845_pkey PRIMARY KEY (event_id, student_id)
);

-- Source relation: public.de_champ_tournaments_v846.
create table if not exists public.de_champ_tournaments_v846 (
  event_id uuid NOT NULL,
  stage integer DEFAULT 1 NOT NULL,
  status text DEFAULT 'running'::text NOT NULL,
  winner_slot integer,
  finished_at timestamp with time zone,
  constraint de_champ_tournaments_v846_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.de_champ_events_v845(id) ON DELETE CASCADE,
  constraint de_champ_tournaments_v846_pkey PRIMARY KEY (event_id),
  constraint de_champ_tournaments_v846_stage_check CHECK (stage >= 1 AND stage <= 4),
  constraint de_champ_tournaments_v846_status_check CHECK (status = ANY (ARRAY['running'::text, 'finished'::text, 'insufficient_players'::text, 'insufficient_questions'::text]))
);

-- Source relation: public.de_champ_players_v846.
create table if not exists public.de_champ_players_v846 (
  event_id uuid NOT NULL,
  stage integer NOT NULL,
  slot integer NOT NULL,
  player uuid NOT NULL,
  name text NOT NULL,
  seed integer DEFAULT 0 NOT NULL,
  constraint de_champ_players_v846_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.de_champ_tournaments_v846(event_id) ON DELETE CASCADE,
  constraint de_champ_players_v846_event_id_stage_slot_key UNIQUE (event_id, stage, slot),
  constraint de_champ_players_v846_pkey PRIMARY KEY (event_id, stage, player),
  constraint de_champ_players_v846_slot_check CHECK (slot >= 1 AND slot <= 32),
  constraint de_champ_players_v846_stage_check CHECK (stage >= 1 AND stage <= 4)
);
CREATE UNIQUE INDEX IF NOT EXISTS de_champ_players_v846_event_id_stage_slot_key ON public.de_champ_players_v846 USING btree (event_id, stage, slot);

-- Source relation: public.de_champ_questions_v846.
create table if not exists public.de_champ_questions_v846 (
  event_id uuid NOT NULL,
  idx integer NOT NULL,
  prompt text NOT NULL,
  options text[] NOT NULL,
  accepted jsonb NOT NULL,
  constraint de_champ_questions_v846_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.de_champ_tournaments_v846(event_id) ON DELETE CASCADE,
  constraint de_champ_questions_v846_idx_check CHECK (idx >= 1 AND idx <= 25),
  constraint de_champ_questions_v846_pkey PRIMARY KEY (event_id, idx)
);

-- Source relation: public.de_champ_answers_v846.
create table if not exists public.de_champ_answers_v846 (
  event_id uuid NOT NULL,
  stage integer NOT NULL,
  player uuid NOT NULL,
  idx integer NOT NULL,
  choice integer NOT NULL,
  correct boolean NOT NULL,
  ms integer NOT NULL,
  points integer NOT NULL,
  constraint de_champ_answers_v846_event_id_stage_player_fkey FOREIGN KEY (event_id, stage, player) REFERENCES public.de_champ_players_v846(event_id, stage, player) ON DELETE CASCADE,
  constraint de_champ_answers_v846_idx_check CHECK (idx >= 1 AND idx <= 25),
  constraint de_champ_answers_v846_ms_check CHECK (ms >= 0 AND ms <= 20000),
  constraint de_champ_answers_v846_pkey PRIMARY KEY (event_id, player, idx),
  constraint de_champ_answers_v846_points_check CHECK (points >= 0 AND points <= 120)
);

-- Source relation: public.de_campus_events_v847.
create table if not exists public.de_campus_events_v847 (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  title text NOT NULL,
  level text NOT NULL,
  school_a uuid NOT NULL,
  school_b uuid NOT NULL,
  starts_at timestamp with time zone NOT NULL,
  cancelled boolean DEFAULT false NOT NULL,
  questions jsonb NOT NULL,
  created_by uuid,
  created_at timestamp with time zone DEFAULT clock_timestamp(),
  constraint de_campus_events_v847_check CHECK (school_a <> school_b),
  constraint de_campus_events_v847_level_check CHECK (level = ANY (ARRAY['A1'::text, 'A2'::text, 'B1'::text, 'B2'::text])),
  constraint de_campus_events_v847_pkey PRIMARY KEY (id),
  constraint de_campus_events_v847_questions_check CHECK (jsonb_array_length(questions) = 10),
  constraint de_campus_events_v847_school_a_fkey FOREIGN KEY (school_a) REFERENCES public.de_arena_school_refs(id),
  constraint de_campus_events_v847_school_b_fkey FOREIGN KEY (school_b) REFERENCES public.de_arena_school_refs(id),
  constraint de_campus_events_v847_title_check CHECK (char_length(title) >= 3 AND char_length(title) <= 100)
);

-- Source relation: public.de_campus_entries_v847.
create table if not exists public.de_campus_entries_v847 (
  event_id uuid NOT NULL,
  student_id uuid NOT NULL,
  school_id uuid NOT NULL,
  confirmed boolean DEFAULT false NOT NULL,
  constraint de_campus_entries_v847_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.de_campus_events_v847(id) ON DELETE CASCADE,
  constraint de_campus_entries_v847_pkey PRIMARY KEY (event_id, student_id),
  constraint de_campus_entries_v847_school_id_fkey FOREIGN KEY (school_id) REFERENCES public.de_arena_school_refs(id)
);

-- Source relation: public.de_campus_answers_v847.
create table if not exists public.de_campus_answers_v847 (
  event_id uuid NOT NULL,
  student_id uuid NOT NULL,
  idx integer NOT NULL,
  points integer NOT NULL,
  constraint de_campus_answers_v847_event_id_student_id_fkey FOREIGN KEY (event_id, student_id) REFERENCES public.de_campus_entries_v847(event_id, student_id) ON DELETE CASCADE,
  constraint de_campus_answers_v847_idx_check CHECK (idx >= 1 AND idx <= 10),
  constraint de_campus_answers_v847_pkey PRIMARY KEY (event_id, student_id, idx),
  constraint de_campus_answers_v847_points_check CHECK (points >= 0 AND points <= 120)
);

-- Source relation: public.de_solo_daily_v843.
create table if not exists public.de_solo_daily_v843 (
  day date NOT NULL,
  level text NOT NULL,
  ids text[] NOT NULL,
  constraint de_solo_daily_v843_ids_check CHECK (cardinality(ids) = 10),
  constraint de_solo_daily_v843_level_check CHECK (level = ANY (ARRAY['A1'::text, 'A2'::text, 'B1'::text, 'B2'::text])),
  constraint de_solo_daily_v843_pkey PRIMARY KEY (day, level)
);

-- Source relation: public.de_solo_runs_v843.
create table if not exists public.de_solo_runs_v843 (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  player uuid NOT NULL,
  mode text NOT NULL,
  level text NOT NULL,
  day date NOT NULL,
  state text DEFAULT 'playing'::text NOT NULL,
  ids text[] NOT NULL,
  idx integer DEFAULT 1 NOT NULL,
  score integer DEFAULT 0 NOT NULL,
  correct_count integer DEFAULT 0 NOT NULL,
  mistakes integer DEFAULT 0 NOT NULL,
  elapsed integer DEFAULT 0 NOT NULL,
  started_at timestamp with time zone NOT NULL,
  question_at timestamp with time zone NOT NULL,
  deadline timestamp with time zone NOT NULL,
  expires_at timestamp with time zone NOT NULL,
  finished_at timestamp with time zone,
  last_ok boolean,
  last_explanation text,
  constraint de_solo_runs_v843_level_check CHECK (level = ANY (ARRAY['A1'::text, 'A2'::text, 'B1'::text, 'B2'::text])),
  constraint de_solo_runs_v843_mode_check CHECK (mode = ANY (ARRAY['speed'::text, 'survival'::text, 'perfect'::text, 'daily'::text])),
  constraint de_solo_runs_v843_pkey PRIMARY KEY (id),
  constraint de_solo_runs_v843_state_check CHECK (state = ANY (ARRAY['playing'::text, 'finished'::text, 'abandoned'::text]))
);
CREATE UNIQUE INDEX IF NOT EXISTS de_solo_active_v843 ON public.de_solo_runs_v843 USING btree (player) WHERE (state = 'playing'::text);
CREATE UNIQUE INDEX IF NOT EXISTS de_solo_daily_once_v843 ON public.de_solo_runs_v843 USING btree (player, day, level) WHERE (mode = 'daily'::text);
CREATE INDEX IF NOT EXISTS de_solo_daily_rank_v843 ON public.de_solo_runs_v843 USING btree (day, level, score DESC, elapsed) WHERE ((mode = 'daily'::text) AND (state = 'finished'::text));
CREATE INDEX IF NOT EXISTS de_solo_records_v843 ON public.de_solo_runs_v843 USING btree (player, level, mode, state);

revoke all on public.profiles,public.league_members,public.campus_schools,public.campus_students,public.de_rewards_profile_v73 from anon,authenticated;

create or replace function public.de_arena_tier_v1(p_user uuid) returns text language sql stable security definer set search_path = '' as $$ select tier from public.de_arena_player_context_v1 where id=p_user and valid_until>clock_timestamp() $$;
revoke all on function public.de_arena_tier_v1(uuid) from public,anon,authenticated; grant execute on function public.de_arena_tier_v1(uuid) to service_role;

CREATE OR REPLACE FUNCTION public.de_arena_record_abandon_v75()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE n integer; u uuid:=NEW.forfeit_by; stamp timestamptz:=clock_timestamp();
BEGIN
 IF NEW.state<>'finished' OR OLD.state='finished' OR u IS NULL OR NEW.version<>75 THEN RETURN NEW; END IF;
 INSERT INTO public.de_arena_sanction_log_v75(student_id,match_id,action,at,reason) VALUES(u,NEW.id,'abandon',stamp,coalesce(NEW.finish_reason,'forfeit')) ON CONFLICT DO NOTHING;
 IF NOT FOUND THEN RETURN NEW; END IF;
 INSERT INTO public.de_arena_sanctions_v75(student_id) VALUES(u) ON CONFLICT DO NOTHING;
 SELECT count(*) INTO n FROM public.de_arena_sanction_log_v75 l JOIN public.de_arena_sanctions_v75 s ON s.student_id=l.student_id WHERE l.student_id=u AND l.action='abandon' AND l.at>greatest(stamp-interval '7 days',s.reset_at);
 IF n>=3 AND NOT public.de_arena_blocked_v75(u) THEN
  UPDATE public.de_arena_sanctions_v75 SET blocked_until=stamp+interval '7 days',released_at=NULL WHERE student_id=u;
  INSERT INTO public.de_arena_sanction_log_v75(student_id,match_id,action,at,reason) VALUES(u,NEW.id,'block',stamp,'3 abandons en 7 jours');
  UPDATE public.de_arena_matches_v74 SET state='cancelled' WHERE (a=u OR b=u) AND state IN ('queue','invited','accepted');
 END IF;
 RETURN NEW;
END $function$
;
drop trigger if exists de_arena_record_abandon_v75 on public.de_arena_matches_v74;
revoke all on function public.de_arena_record_abandon_v75() from public,anon,authenticated;
CREATE TRIGGER de_arena_record_abandon_v75 AFTER UPDATE OF state ON public.de_arena_matches_v74 FOR EACH ROW WHEN (old.state IS DISTINCT FROM new.state AND new.state = 'finished'::text) EXECUTE FUNCTION public.de_arena_record_abandon_v75();

create or replace view public.de_hall_results_v851 as
WITH duel_scores AS (
         SELECT m.id,
            m.level,
            m.finished_at,
            m.a,
            m.b,
            m.forfeit_by,
            m.question_count,
            COALESCE(sum(z.points) FILTER (WHERE z.player = m.a), 0::bigint) AS sa,
            COALESCE(sum(z.points) FILTER (WHERE z.player = m.b), 0::bigint) AS sb,
            count(z.idx) FILTER (WHERE z.player = m.a) AS na,
            count(z.idx) FILTER (WHERE z.player = m.b) AS nb,
            count(z.idx) FILTER (WHERE z.player = m.a AND z.correct) AS ca,
            count(z.idx) FILTER (WHERE z.player = m.b AND z.correct) AS cb
           FROM de_arena_matches_v74 m
             LEFT JOIN de_arena_answers_v74 z ON z.match_id = m.id
          WHERE m.state = 'finished'::text AND m.finished_at IS NOT NULL AND m.b IS NOT NULL
          GROUP BY m.id
        ), battle_players AS (
         SELECT r.id,
            r.level,
            r.mode,
            r.finished_at,
            p.player,
            p.score::bigint AS score,
            p.correct_count::bigint AS correct,
            row_number() OVER (PARTITION BY r.id ORDER BY p.eliminated_at DESC, p.score DESC, p.correct_count DESC, p.elapsed, p.joined_at, p.player) AS pos,
            p.correct_count > 0 AND (( SELECT count(*) AS count
                   FROM de_battle_answers_v83 a
                  WHERE a.room_id = r.id AND a.player = p.player))::numeric >= ceil(COALESCE(p.eliminated_at, cardinality(r.question_ids))::numeric * 0.8) AS eligible
           FROM de_battle_rooms_v83 r
             JOIN de_battle_players_v83 p ON p.room_id = r.id
          WHERE r.state = 'finished'::text AND r.finished_at IS NOT NULL
        ), battle AS (
         SELECT b.id,
            b.level,
            b.mode,
            b.finished_at,
            b.player,
            b.score,
            b.correct,
            b.pos,
            b.eligible,
            count(*) FILTER (WHERE b.eligible) OVER (PARTITION BY b.id) AS eligible_count
           FROM battle_players b
        ), championship AS (
         SELECT e.id,
            e.level,
            g.finished_at,
            p.player,
            max(p.stage) AS stage,
            (EXISTS ( SELECT 1
                   FROM de_champ_players_v846 f
                  WHERE f.event_id = e.id AND f.player = p.player AND f.stage = 4 AND f.slot = g.winner_slot)) AS won,
            ( SELECT COALESCE(sum(a.points), 0::bigint) AS "coalesce"
                   FROM de_champ_answers_v846 a
                  WHERE a.event_id = e.id AND a.player = p.player) AS score,
            ( SELECT count(*) AS count
                   FROM de_champ_answers_v846 a
                  WHERE a.event_id = e.id AND a.player = p.player AND a.correct) AS correct,
            ( SELECT count(*) >= 8 AND COALESCE(bool_or(a.correct), false)
                   FROM de_champ_answers_v846 a
                  WHERE a.event_id = e.id AND a.player = p.player AND a.stage = 1) AS eligible
           FROM de_champ_events_v845 e
             JOIN de_champ_tournaments_v846 g ON g.event_id = e.id
             JOIN de_champ_players_v846 p ON p.event_id = e.id
          WHERE NOT e.cancelled AND g.status = 'finished'::text AND g.finished_at IS NOT NULL
          GROUP BY e.id, g.event_id, p.player
        ), campus_players AS (
         SELECT e.id,
            e.level,
            e.starts_at + '00:03:20'::interval AS finished_at,
            e.school_a,
            e.school_b,
            en.school_id,
            en.student_id AS player,
            COALESCE(sum(a.points), 0::bigint) AS score,
            count(a.idx) FILTER (WHERE a.points >= 100) AS correct,
            count(a.idx) AS answered
           FROM de_campus_events_v847 e
             JOIN de_campus_entries_v847 en ON en.event_id = e.id AND en.confirmed
             LEFT JOIN de_campus_answers_v847 a ON a.event_id = e.id AND a.student_id = en.student_id
          WHERE NOT e.cancelled AND (e.starts_at + '00:03:20'::interval) <= now()
          GROUP BY e.id, en.school_id, en.student_id
        ), campus AS (
         SELECT p.id,
            p.level,
            p.finished_at,
            p.school_a,
            p.school_b,
            p.school_id,
            p.player,
            p.score,
            p.correct,
            p.answered,
            sum(p.score) OVER (PARTITION BY p.id, p.school_id) AS team_score,
            sum(p.score) OVER (PARTITION BY p.id) AS total_score,
            count(*) FILTER (WHERE p.school_id = p.school_a AND p.answered >= 8) OVER (PARTITION BY p.id) AS ca,
            count(*) FILTER (WHERE p.school_id = p.school_b AND p.answered >= 8) OVER (PARTITION BY p.id) AS cb,
            count(*) OVER (PARTITION BY p.id, p.school_id) AS team_count,
            count(*) FILTER (WHERE p.school_id = p.school_a) OVER (PARTITION BY p.id) AS confirmed_a,
            count(*) FILTER (WHERE p.school_id = p.school_b) OVER (PARTITION BY p.id) AS confirmed_b
           FROM campus_players p
        )
 SELECT d.id AS game_id,
    v.player,
    'duel'::text AS source,
    d.question_count::text AS mode,
    d.level,
    d.finished_at,
    v.score,
    v.correct,
        CASE
            WHEN d.forfeit_by IS NOT NULL THEN
            CASE
                WHEN v.player = d.forfeit_by THEN 'loss'::text
                ELSE 'win'::text
            END
            WHEN v.score > v.other_score THEN 'win'::text
            WHEN v.score = v.other_score THEN 'draw'::text
            ELSE 'loss'::text
        END AS outcome,
    d.forfeit_by IS NULL AND d.na::numeric >= ceil(d.question_count::numeric * 0.8) AND d.nb::numeric >= ceil(d.question_count::numeric * 0.8) AND v.correct > 0 AS eligible
   FROM duel_scores d
     CROSS JOIN LATERAL ( VALUES (d.a,d.sa,d.sb,d.ca), (d.b,d.sb,d.sa,d.cb)) v(player, score, other_score, correct)
UNION ALL
 SELECT battle.id AS game_id,
    battle.player,
    'battle'::text AS source,
    battle.mode,
    battle.level,
    battle.finished_at,
    battle.score,
    battle.correct,
        CASE
            WHEN battle.pos = 1 THEN 'win'::text
            WHEN battle.pos <= 3 THEN 'podium'::text
            ELSE 'loss'::text
        END AS outcome,
    battle.eligible AND battle.eligible_count >= 3 AS eligible
   FROM battle
UNION ALL
 SELECT de_solo_runs_v843.id AS game_id,
    de_solo_runs_v843.player,
    'solo'::text AS source,
    de_solo_runs_v843.mode,
    de_solo_runs_v843.level,
    de_solo_runs_v843.finished_at,
    de_solo_runs_v843.score::bigint AS score,
    de_solo_runs_v843.correct_count::bigint AS correct,
        CASE
            WHEN de_solo_runs_v843.mode = 'perfect'::text AND de_solo_runs_v843.correct_count >= 20 OR de_solo_runs_v843.mode = 'daily'::text AND de_solo_runs_v843.correct_count = 10 THEN 'perfect'::text
            ELSE 'completed'::text
        END AS outcome,
    true AS eligible
   FROM de_solo_runs_v843
  WHERE de_solo_runs_v843.state = 'finished'::text AND de_solo_runs_v843.finished_at IS NOT NULL
UNION ALL
 SELECT championship.id AS game_id,
    championship.player,
    'championship'::text AS source,
    'championship'::text AS mode,
    championship.level,
    championship.finished_at,
    championship.score,
    championship.correct,
        CASE
            WHEN championship.won THEN 'win'::text
            WHEN championship.stage = 4 THEN 'finalist'::text
            WHEN championship.stage = 3 THEN 'semifinal'::text
            ELSE 'completed'::text
        END AS outcome,
    championship.eligible AND (NOT championship.won OR (EXISTS ( SELECT 1
           FROM de_champ_answers_v846 a
          WHERE a.event_id = championship.id AND a.player = championship.player AND a.stage = 4
          GROUP BY a.player
         HAVING count(*) >= 4 AND bool_or(a.correct)))) AS eligible
   FROM championship
UNION ALL
 SELECT campus.id AS game_id,
    campus.player,
    'campus'::text AS source,
    'campus'::text AS mode,
    campus.level,
    campus.finished_at,
    campus.score,
    campus.correct,
        CASE
            WHEN (campus.team_score * 2::numeric) > campus.total_score THEN 'win'::text
            WHEN (campus.team_score * 2::numeric) = campus.total_score THEN 'draw'::text
            ELSE 'loss'::text
        END AS outcome,
    campus.ca = 3 AND campus.cb = 3 AND campus.team_count = 3 AND campus.answered >= 8 AND campus.correct > 0 AS eligible
   FROM campus
  WHERE campus.confirmed_a = 3 AND campus.confirmed_b = 3;
grant select on public.profiles,public.league_members,public.campus_schools,public.campus_students,public.de_rewards_profile_v73,public.de_hall_results_v851 to service_role;

do $$ declare t text; begin foreach t in array array['de_arena_matches_v74','de_arena_questions_v74','de_arena_answers_v74','de_arena_sanctions_v75','de_arena_sanction_log_v75','de_battle_rooms_v83','de_battle_players_v83','de_battle_answers_v83','de_champ_events_v845','de_champ_entries_v845','de_champ_tournaments_v846','de_champ_players_v846','de_champ_questions_v846','de_champ_answers_v846','de_campus_events_v847','de_campus_entries_v847','de_campus_answers_v847','de_solo_daily_v843','de_solo_runs_v843','de_arena_school_refs','de_arena_player_context_v1','de_arena_reward_outbox_v1','de_arena_rewards_v74','de_arena_reward_receipts_v844','de_arena_reward_config_v844','de_finale_config_v849'] loop execute format('alter table public.%I enable row level security',t); execute format('alter table public.%I force row level security',t); execute format('revoke all on public.%I from anon,authenticated',t); execute format('grant select,insert,update,delete on public.%I to service_role',t); end loop; end $$;
grant usage,select on all sequences in schema public to service_role;
alter default privileges in schema public revoke all on tables from anon,authenticated;
alter default privileges in schema public revoke all on sequences from anon,authenticated;
commit;
