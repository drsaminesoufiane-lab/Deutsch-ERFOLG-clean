-- PREPARED ONLY. Execute on the primary project during the approved cutover window.
-- The shared advisory gate lets simultaneous starts proceed concurrently; enabling drain
-- takes the matching exclusive lock once, waits for in-flight starts, then blocks new ones.
begin;

create table if not exists public.de_arena_cutover_control_v1 (
  singleton boolean primary key default true check(singleton),
  pause_new_games boolean not null default false,
  drain_started_at timestamptz,
  changed_at timestamptz not null default clock_timestamp(),
  changed_by text not null default current_user
);
insert into public.de_arena_cutover_control_v1(singleton) values(true)
on conflict(singleton) do nothing;
alter table public.de_arena_cutover_control_v1 enable row level security;
alter table public.de_arena_cutover_control_v1 force row level security;
revoke all on public.de_arena_cutover_control_v1 from public, anon, authenticated;
grant select, update on public.de_arena_cutover_control_v1 to service_role;

create or replace function public.de_arena_cutover_guard_v1()
returns trigger
language plpgsql
security definer
set search_path = ''
as $guard$
declare
  paused boolean;
  drained_at timestamptz;
  may_start boolean := false;
  old_state text;
  new_state text;
  event_start timestamptz;
begin
  old_state:=to_jsonb(old)->>'state';
  new_state:=to_jsonb(new)->>'state';
  may_start :=
    (tg_op='INSERT' and tg_table_name in ('de_arena_matches_v74','de_battle_rooms_v83','de_solo_runs_v843',
      'de_champ_events_v845','de_campus_events_v847','de_champ_tournaments_v846','de_battle_players_v83',
      'de_champ_entries_v845','de_campus_entries_v847','de_campus_answers_v847'))
    or (tg_op='UPDATE' and tg_table_name='de_arena_matches_v74' and old_state in ('queue','invited','accepted') and new_state='question')
    or (tg_op='UPDATE' and tg_table_name='de_battle_rooms_v83' and old_state='lobby' and new_state='question');
  -- Ordinary polling, answers, and active-game transitions return without a global lock.
  if not may_start then return new; end if;
  -- Shared locks are compatible; the one-time exclusive drain flip waits for in-flight starts.
  perform pg_catalog.pg_advisory_xact_lock_shared(pg_catalog.hashtextextended('de-arena-cutover-v1',0));
  select pause_new_games,drain_started_at into paused,drained_at
  from public.de_arena_cutover_control_v1 where singleton;
  if not coalesce(paused,false) then return new; end if;

  if tg_table_name in ('de_arena_matches_v74','de_battle_rooms_v83','de_solo_runs_v843',
                       'de_champ_events_v845','de_campus_events_v847') and tg_op='INSERT' then
    raise exception 'arena_draining' using errcode='55000';
  end if;
  if tg_table_name='de_arena_matches_v74' and tg_op='UPDATE'
     and old_state in ('queue','invited','accepted') and new_state='question' then
    raise exception 'arena_draining' using errcode='55000';
  end if;
  if tg_table_name='de_battle_rooms_v83' and tg_op='UPDATE'
     and old_state='lobby' and new_state='question' then
    raise exception 'arena_draining' using errcode='55000';
  end if;
  if tg_table_name='de_champ_tournaments_v846' and tg_op='INSERT' then
    raise exception 'arena_draining' using errcode='55000';
  end if;
  if tg_table_name in ('de_battle_players_v83','de_champ_entries_v845','de_campus_entries_v847') and tg_op='INSERT' then
    raise exception 'arena_draining' using errcode='55000';
  end if;
  if tg_table_name='de_campus_answers_v847' and tg_op='INSERT' then
    select starts_at into event_start from public.de_campus_events_v847
    where id=(to_jsonb(new)->>'event_id')::uuid;
    if event_start is null or event_start>=drained_at then
      raise exception 'arena_draining' using errcode='55000';
    end if;
  end if;
  return new;
end
$guard$;
revoke all on function public.de_arena_cutover_guard_v1() from public,anon,authenticated;

create trigger de_arena_cutover_guard_v1 before insert or update on public.de_arena_matches_v74
for each row execute function public.de_arena_cutover_guard_v1();
create trigger de_arena_cutover_guard_v1 before insert or update on public.de_battle_rooms_v83
for each row execute function public.de_arena_cutover_guard_v1();
create trigger de_arena_cutover_guard_v1 before insert on public.de_solo_runs_v843
for each row execute function public.de_arena_cutover_guard_v1();
create trigger de_arena_cutover_guard_v1 before insert on public.de_champ_events_v845
for each row execute function public.de_arena_cutover_guard_v1();
create trigger de_arena_cutover_guard_v1 before insert on public.de_campus_events_v847
for each row execute function public.de_arena_cutover_guard_v1();
create trigger de_arena_cutover_guard_v1 before insert on public.de_champ_tournaments_v846
for each row execute function public.de_arena_cutover_guard_v1();
create trigger de_arena_cutover_guard_v1 before insert on public.de_battle_players_v83
for each row execute function public.de_arena_cutover_guard_v1();
create trigger de_arena_cutover_guard_v1 before insert on public.de_champ_entries_v845
for each row execute function public.de_arena_cutover_guard_v1();
create trigger de_arena_cutover_guard_v1 before insert on public.de_campus_entries_v847
for each row execute function public.de_arena_cutover_guard_v1();
create trigger de_arena_cutover_guard_v1 before insert on public.de_campus_answers_v847
for each row execute function public.de_arena_cutover_guard_v1();

commit;
