-- =============================================================================
-- Relate — recurring live events, attending / can't make it, and reminders
--
-- Built for Escape Space's daily live meditations ("7:30 every Monday to
-- Friday"), but works in any Live space.
--
-- 1. Repeating events: live_session_series holds the pattern (days of the
--    week, local start time, the host's time zone, optional end date). A
--    Supabase cron job turns it into ordinary scheduled live_sessions rows for
--    the next 14 days, one per date, each with its own meeting room. Members
--    see and answer each date on its own. Cancelling or moving one date is
--    remembered (skipped_starts) so it isn't put back.
--
-- 2. Answers: live_session_rsvps gains a response — 'going' (attending, as
--    before) or 'declined' (can't make it). Declining one date stops every
--    reminder for that date, including "starting now".
--
-- 3. Reminders: each scheduled session lists when to remind (reminder_minutes,
--    by default 7 days, 1 day and 20 minutes before). A cron job every minute
--    sends them to every member who can see the space and hasn't declined:
--    'live_reminder' to those attending (emailed by default), 'live_upcoming'
--    to those who haven't answered (bell + push; email off by default). They
--    link to the event's own page, where members press Attending or Can't
--    make it. live_session_reminders_sent stops a reminder going twice.
--
-- 4. Starting now: at the start time the same job opens the room by itself
--    (auto_start) and everyone who hasn't declined gets "starting now", which
--    links straight into the meeting (?join=1). Nobody joining? The existing
--    end-stale-live-sessions job closes it 15 minutes later.
--
-- All scheduling runs on Supabase (pg_cron), never on Vercel. Safe to re-run.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Repeating events
-- -----------------------------------------------------------------------------

create table if not exists public.live_session_series (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces (id) on delete cascade,
  community_id uuid not null references public.communities (id) on delete cascade,
  created_by uuid references public.profiles (id) on delete set null,
  title text not null,
  description text,
  image_url text,
  -- Days it runs on: 0 = Sunday … 6 = Saturday (Postgres' extract(dow)).
  weekdays smallint[] not null,
  -- Local start time in `timezone` (the host's), e.g. 07:30 Europe/London.
  -- Each date is worked out in that zone, so it stays at 07:30 local across
  -- clock changes; members see it in their own time.
  start_time time not null,
  duration_minutes integer,
  timezone text not null default 'UTC',
  starts_on date not null,
  ends_on date,
  -- Copied onto every date it creates.
  reminder_minutes integer[] not null default '{10080,1440,20}',
  auto_start boolean not null default true,
  -- Dates a host cancelled or moved, so the generator doesn't recreate them.
  skipped_starts timestamptz[] not null default '{}',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint live_series_weekdays_check
    check (cardinality(weekdays) between 1 and 7 and weekdays <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[]),
  constraint live_series_duration_check
    check (duration_minutes is null or duration_minutes between 1 and 1440),
  constraint live_series_ends_after_start
    check (ends_on is null or ends_on >= starts_on),
  constraint live_series_description_length
    check (description is null or char_length(description) <= 2000),
  constraint live_series_reminders_check
    check (cardinality(reminder_minutes) <= 6)
);

create index if not exists idx_live_session_series_space on public.live_session_series (space_id, created_at desc);

alter table public.live_session_series enable row level security;

drop policy if exists "live_session_series_select" on public.live_session_series;
create policy "live_session_series_select" on public.live_session_series
  for select to authenticated
  using (public.can_view_space(space_id, auth.uid()));

drop policy if exists "live_session_series_manage_staff" on public.live_session_series;
create policy "live_session_series_manage_staff" on public.live_session_series
  for all to authenticated
  using (public.is_community_staff(community_id, auth.uid()))
  with check (public.is_community_staff(community_id, auth.uid()));

alter table public.live_sessions
  add column if not exists series_id uuid references public.live_session_series (id) on delete set null,
  add column if not exists reminder_minutes integer[] not null default '{10080,1440,20}',
  add column if not exists auto_start boolean not null default true;

-- One session per series per start time: the generator relies on this to be
-- re-runnable without making duplicates.
create unique index if not exists uniq_live_sessions_series_start
  on public.live_sessions (series_id, scheduled_start)
  where series_id is not null;

-- -----------------------------------------------------------------------------
-- Attending / can't make it
-- -----------------------------------------------------------------------------

alter table public.live_session_rsvps
  add column if not exists response text not null default 'going';

alter table public.live_session_rsvps drop constraint if exists live_session_rsvps_response_check;
alter table public.live_session_rsvps add constraint live_session_rsvps_response_check
  check (response in ('going', 'declined'));

-- Members change their own answer (attending <-> can't make it).
drop policy if exists "live_session_rsvps_update_self" on public.live_session_rsvps;
create policy "live_session_rsvps_update_self" on public.live_session_rsvps
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and public.is_community_member(community_id, auth.uid()));

-- -----------------------------------------------------------------------------
-- Reminder bookkeeping
-- -----------------------------------------------------------------------------

-- One row per (session, reminder) once sent. Server-only: RLS on, no policies.
create table if not exists public.live_session_reminders_sent (
  session_id uuid not null references public.live_sessions (id) on delete cascade,
  minutes_before integer not null,
  sent_at timestamptz not null default now(),
  primary key (session_id, minutes_before)
);

alter table public.live_session_reminders_sent enable row level security;

-- When a date is moved: its reminders start again for the new time, and a
-- repeating event remembers the old slot so it isn't recreated. When a
-- scheduled date of a repeating event is cancelled, the same.
create or replace function public.live_session_schedule_changed()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if TG_OP = 'DELETE' then
    if old.series_id is not null and old.status = 'scheduled' and old.scheduled_start is not null then
      update public.live_session_series
      set skipped_starts = array_append(skipped_starts, old.scheduled_start)
      where id = old.series_id
        and not (old.scheduled_start = any (skipped_starts));
    end if;
    return old;
  end if;

  if new.scheduled_start is distinct from old.scheduled_start then
    delete from public.live_session_reminders_sent where session_id = new.id;
    if old.series_id is not null and old.scheduled_start is not null then
      update public.live_session_series
      set skipped_starts = array_append(skipped_starts, old.scheduled_start)
      where id = old.series_id
        and not (old.scheduled_start = any (skipped_starts));
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_live_session_schedule_changed on public.live_sessions;
create trigger trg_live_session_schedule_changed
  before update or delete on public.live_sessions
  for each row execute function public.live_session_schedule_changed();

-- -----------------------------------------------------------------------------
-- Wording helpers
-- -----------------------------------------------------------------------------

-- "every day", "every weekday (Mon–Fri)", "every weekend", "every Mon, Wed, Fri".
create or replace function public.live_weekdays_label(days smallint[])
returns text
language sql
immutable
set search_path = public
as $$
  select case
    when days @> array[0, 1, 2, 3, 4, 5, 6]::smallint[] then 'every day'
    when days @> array[1, 2, 3, 4, 5]::smallint[] and not (days && array[0, 6]::smallint[]) then 'every weekday (Mon–Fri)'
    when days @> array[0, 6]::smallint[] and not (days && array[1, 2, 3, 4, 5]::smallint[]) then 'every weekend'
    else 'every ' || (
      select string_agg((array['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])[d + 1], ', ' order by case when d = 0 then 7 else d end)
      from unnest(days) as d
    )
  end;
$$;

-- How far off a reminder is, in words: "in 7 days", "tomorrow", "in 20 minutes".
create or replace function public.live_reminder_when(minutes integer)
returns text
language sql
immutable
set search_path = public
as $$
  select case
    when minutes = 1440 then 'tomorrow'
    when minutes % 1440 = 0 then 'in ' || (minutes / 1440) || ' days'
    when minutes = 60 then 'in 1 hour'
    when minutes % 60 = 0 then 'in ' || (minutes / 60) || ' hours'
    else 'in ' || minutes || ' minutes'
  end;
$$;

-- -----------------------------------------------------------------------------
-- Turn repeating events into dated sessions (next 14 days)
-- -----------------------------------------------------------------------------

create or replace function public.generate_live_series_sessions(p_series_id uuid default null)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  insert into public.live_sessions (
    space_id, community_id, started_by, title, room_name, status,
    scheduled_start, scheduled_end, description, image_url,
    series_id, reminder_minutes, auto_start
  )
  select
    s.space_id,
    s.community_id,
    s.created_by,
    s.title,
    -- Same shape as newRoomName() in live-events-actions.ts: long and
    -- unguessable, since the room name is the join secret.
    'relate-' || left(s.community_id::text, 8) || '-' || gen_random_uuid()::text,
    'scheduled',
    occ.start_at,
    case when s.duration_minutes is not null then occ.start_at + make_interval(mins => s.duration_minutes) end,
    s.description,
    s.image_url,
    s.id,
    s.reminder_minutes,
    s.auto_start
  from public.live_session_series s
  cross join lateral (
    select (d::date + s.start_time) at time zone s.timezone as start_at
    from generate_series(
      greatest(s.starts_on, (now() at time zone s.timezone)::date)::timestamp,
      least(coalesce(s.ends_on, 'infinity'::date), (now() at time zone s.timezone)::date + 14)::timestamp,
      interval '1 day'
    ) as d
    where extract(dow from d)::smallint = any (s.weekdays)
  ) occ
  where s.active
    and (p_series_id is null or s.id = p_series_id)
    and occ.start_at > now()
    and not (occ.start_at = any (s.skipped_starts))
  on conflict (series_id, scheduled_start) where series_id is not null do nothing;

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- -----------------------------------------------------------------------------
-- Notifications when events are created / go live
-- -----------------------------------------------------------------------------

-- A new repeating event: make its first dates now and tell members once
-- (rather than once per date).
create or replace function public.notify_live_session_series()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_first public.live_sessions%rowtype;
  v_community_slug text;
  v_space_slug text;
begin
  perform public.generate_live_series_sessions(new.id);

  select * into v_first
  from public.live_sessions
  where series_id = new.id and status = 'scheduled'
  order by scheduled_start
  limit 1;

  select slug into v_community_slug from public.communities where id = new.community_id;
  select slug into v_space_slug from public.spaces where id = new.space_id;

  insert into public.notifications (user_id, community_id, type, title, body, link, actor_id)
  select
    m.user_id,
    new.community_id,
    'live_event',
    'New live event: ' || new.title,
    'Repeats ' || public.live_weekdays_label(new.weekdays)
      || case
           when v_first.id is not null
             then '. First one ' || public.format_local_time_range(v_first.scheduled_start, v_first.scheduled_end, pr.timezone)
           else ''
         end,
    '/c/' || v_community_slug || '/spaces/' || v_space_slug
      || case when v_first.id is not null then '/event/' || v_first.id::text else '' end,
    new.created_by
  from public.community_memberships m
  join public.profiles pr on pr.id = m.user_id
  where m.community_id = new.community_id
    and m.status = 'active'
    and m.user_id is distinct from new.created_by
    and public.can_view_space(new.space_id, m.user_id);

  return new;
end;
$$;

drop trigger if exists trg_notify_live_session_series on public.live_session_series;
create trigger trg_notify_live_session_series
  after insert on public.live_session_series
  for each row execute function public.notify_live_session_series();

-- Same as 20261022133439_live_sessions_end_description_image, except:
--   * dates made by a repeating event don't each announce themselves (the
--     series announced itself once);
--   * "New live event" links to the event's page (Attending / Can't make it);
--   * "live now" skips members who said they can't make it, links straight
--     into the meeting (?join=1), and — when the room opened by itself at the
--     start time — also tells the host.
create or replace function public.notify_live_session()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_community_slug text;
  v_space_slug text;
  v_link text;
  v_became_live boolean;
  v_became_scheduled boolean;
  v_auto boolean;
begin
  v_became_scheduled := (TG_OP = 'INSERT' and new.status = 'scheduled' and new.series_id is null);
  v_became_live := (new.status = 'live' and (TG_OP = 'INSERT' or old.status is distinct from 'live'));

  if not (v_became_scheduled or v_became_live) then
    return new;
  end if;

  v_auto := coalesce(current_setting('relate.live_auto_start', true), '') = 'on';

  select slug into v_community_slug from public.communities where id = new.community_id;
  select slug into v_space_slug from public.spaces where id = new.space_id;
  v_link := '/c/' || v_community_slug || '/spaces/' || v_space_slug;

  if v_became_scheduled then
    insert into public.notifications (user_id, community_id, type, title, body, link, actor_id)
    select
      m.user_id,
      new.community_id,
      'live_event',
      'New live event: ' || new.title,
      case
        when new.scheduled_start is not null
          then 'Starts ' || public.format_local_time_range(new.scheduled_start, new.scheduled_end, pr.timezone) || '. Are you coming?'
        else null
      end,
      v_link || '/event/' || new.id::text,
      new.started_by
    from public.community_memberships m
    join public.profiles pr on pr.id = m.user_id
    where m.community_id = new.community_id
      and m.status = 'active'
      and m.user_id is distinct from new.started_by
      and public.can_view_space(new.space_id, m.user_id);
  end if;

  if v_became_live then
    insert into public.notifications (user_id, community_id, type, title, body, link, actor_id)
    select
      m.user_id,
      new.community_id,
      'live_started',
      new.title || ' is starting now — tap to join',
      null,
      v_link || '?join=1',
      new.started_by
    from public.community_memberships m
    where m.community_id = new.community_id
      and m.status = 'active'
      and (v_auto or m.user_id is distinct from new.started_by)
      and public.can_view_space(new.space_id, m.user_id)
      and not exists (
        select 1 from public.live_session_rsvps r
        where r.session_id = new.id and r.user_id = m.user_id and r.response = 'declined'
      );
  end if;

  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Reminders (7 days, 1 day, 20 minutes before — or whatever the event lists)
-- -----------------------------------------------------------------------------

-- Replaces the old "10 minutes before, RSVPs only" job. A reminder is due
-- from its moment until a short grace window after (5–60 minutes, scaled to
-- how far ahead it is), so an event created 2 days ahead never gets a late
-- "in 7 days" reminder.
create or replace function public.send_live_event_reminders()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  for r in
    select
      s.id,
      s.community_id,
      s.space_id,
      s.title,
      s.scheduled_start,
      s.scheduled_end,
      s.started_by,
      c.slug as community_slug,
      sp.slug as space_slug,
      rm.minutes
    from public.live_sessions s
    join public.communities c on c.id = s.community_id
    join public.spaces sp on sp.id = s.space_id
    cross join lateral unnest(s.reminder_minutes) as rm(minutes)
    where s.status = 'scheduled'
      and s.scheduled_start is not null
      and rm.minutes > 0
      and now() >= s.scheduled_start - make_interval(mins => rm.minutes)
      and now() < s.scheduled_start - make_interval(mins => rm.minutes)
                  + make_interval(mins => greatest(5, least(60, rm.minutes / 4)))
      and not exists (
        select 1 from public.live_session_reminders_sent x
        where x.session_id = s.id and x.minutes_before = rm.minutes
      )
  loop
    insert into public.live_session_reminders_sent (session_id, minutes_before)
    values (r.id, r.minutes)
    on conflict do nothing;
    if not found then
      continue;
    end if;

    insert into public.notifications (user_id, community_id, type, title, body, link, actor_id)
    select
      m.user_id,
      r.community_id,
      (case when rs.response = 'going' then 'live_reminder' else 'live_upcoming' end)::public.notification_type,
      r.title || ' starts ' || public.live_reminder_when(r.minutes),
      'Starts ' || public.format_local_time_range(r.scheduled_start, r.scheduled_end, pr.timezone)
        || case when rs.response = 'going' then '. See you there!' else '. Are you coming?' end,
      '/c/' || r.community_slug || '/spaces/' || r.space_slug || '/event/' || r.id::text,
      r.started_by
    from public.community_memberships m
    join public.profiles pr on pr.id = m.user_id
    left join public.live_session_rsvps rs on rs.session_id = r.id and rs.user_id = m.user_id
    where m.community_id = r.community_id
      and m.status = 'active'
      and rs.response is distinct from 'declined'
      and public.can_view_space(r.space_id, m.user_id);
  end loop;
end;
$$;

-- -----------------------------------------------------------------------------
-- Open the room at the start time
-- -----------------------------------------------------------------------------

-- Takes due scheduled sessions live (status -> 'live'), which fires the
-- "starting now" notification through notify_live_session. Skips a session
-- whose space already has one running (one live room per space) and anything
-- more than 30 minutes overdue.
create or replace function public.start_due_live_sessions()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
  v_count integer := 0;
begin
  for r in
    select id
    from public.live_sessions
    where status = 'scheduled'
      and auto_start
      and scheduled_start is not null
      and scheduled_start <= now()
      and scheduled_start > now() - interval '30 minutes'
    order by scheduled_start
  loop
    begin
      perform set_config('relate.live_auto_start', 'on', true);
      update public.live_sessions
      set status = 'live', started_at = now()
      where id = r.id and status = 'scheduled';
      if found then
        v_count := v_count + 1;
      end if;
    exception when unique_violation then
      null;
    end;
  end loop;
  perform set_config('relate.live_auto_start', 'off', true);
  return v_count;
end;
$$;

-- These run from cron only.
revoke all on function public.generate_live_series_sessions(uuid) from public, anon, authenticated;
revoke all on function public.send_live_event_reminders() from public, anon, authenticated;
revoke all on function public.start_due_live_sessions() from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- Email copies: 'live_upcoming' is opt-in (bell + push only by default)
-- -----------------------------------------------------------------------------

-- Same as 20260728101016_default_post_email_off, with 'live_upcoming' joining
-- 'post' as off unless the member turns it on in Settings. Push is unchanged
-- (push_notification() still defaults every type but 'post' to on).
create or replace function public.email_notification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_base_url text;
  v_secret text;
  v_enabled boolean;
  v_default boolean;
begin
  v_default := (new.type::text not in ('post', 'live_upcoming'));
  select enabled into v_enabled
  from public.notification_email_preferences
  where user_id = new.user_id and type = new.type;

  if not coalesce(v_enabled, v_default) then
    return new;
  end if;

  select value into v_base_url from public.app_config where key = 'site_url';
  select value into v_secret from public.app_config where key = 'notification_email_webhook_secret';

  if v_base_url is null or v_secret is null then
    return new;
  end if;

  perform net.http_post(
    url := v_base_url || '/api/notifications/email',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-notification-secret', v_secret
    ),
    body := jsonb_build_object('id', new.id::text)
  );

  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Supabase cron
-- -----------------------------------------------------------------------------

-- Every minute: open rooms that are due, then send due reminders (minute
-- precision matters for "20 minutes before" and "starting now"). Every hour:
-- top up repeating events to 14 days ahead. Best-effort like the other live
-- jobs: without pg_cron the block is skipped with a notice.
do $$
begin
  execute 'create extension if not exists pg_cron';

  begin
    perform cron.unschedule('live-event-reminders');
  exception when others then null;
  end;
  perform cron.schedule(
    'live-event-reminders',
    '* * * * *',
    'select public.start_due_live_sessions(); select public.send_live_event_reminders();'
  );

  begin
    perform cron.unschedule('live-series-generate');
  exception when others then null;
  end;
  perform cron.schedule('live-series-generate', '7 * * * *', 'select public.generate_live_series_sessions();');
exception when others then
  raise notice 'pg_cron unavailable; live event reminders and repeating events not scheduled (%)', sqlerrm;
end $$;
