-- HUMAN ORIGINS & EVOLUTION: STRUCTURED PROFILES, EVIDENCE STRENGTH, EVIDENCE TYPE.
--
-- Backward compatible: one new table and two new NULLABLE columns. Nothing
-- existing is altered, renamed, backfilled or dropped, and every existing row
-- reads exactly as it did (null = "nobody has said").
--
-- WHY A TABLE AND NOT A COLUMN ON timeline_events. A species record carries a
-- great deal of structured detail (brain size, height, diet, specimens, who
-- coexisted with whom). The main timeline strip fetches up to 400 events per
-- window with an explicit column list; putting a several-kilobyte jsonb on
-- every event would make every pan of the strip heavier for every community.
-- A side table keyed by event is fetched only by the pages that use it (the
-- Human Origins explorer and the record page).
--
-- DATES ARE NOT HERE. A profile never stores a date: earliest and latest known
-- dates stay date claims in timeline_date_claims, with their sources, methods
-- and "Why this date?" text, exactly as every other record. The explorer reads
-- the duration bars from those claims.

-- ---------------------------------------------------------------------------
-- 1. Profiles
-- ---------------------------------------------------------------------------

create table if not exists public.timeline_event_profiles (
  event_id uuid primary key references public.timeline_events (id) on delete cascade,
  community_id uuid not null references public.communities (id) on delete cascade,
  created_by uuid not null references public.profiles (id) on delete cascade,
  -- species | specimen | discovery | milestone | migration
  -- Plain text checked against a short list, like the other vocabularies.
  kind text not null,
  -- The structured detail. Its shape is defined by HumanOriginsProfile in
  -- src/lib/timeline/human-origins/profile.ts. Unknown values are OMITTED,
  -- never guessed: an absent field means "not supported by evidence".
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint timeline_event_profiles_kind check (
    kind in ('species', 'specimen', 'discovery', 'milestone', 'migration')
  ),
  constraint timeline_event_profiles_data_object check (jsonb_typeof(data) = 'object')
);

comment on table public.timeline_event_profiles is
  'Structured detail for a timeline record — a species profile (anatomy, diet, specimens), a fossil discovery, a milestone. One row per event at most. Never holds dates: those stay claims.';

create index if not exists idx_timeline_event_profiles_community
  on public.timeline_event_profiles (community_id, kind);

drop trigger if exists set_updated_at on public.timeline_event_profiles;
create trigger set_updated_at before update on public.timeline_event_profiles
  for each row execute function public.set_updated_at();

-- The event must belong to the community the row claims to be in — the same
-- hole the link and citation tables close the same way.
create or replace function public.timeline_event_profile_same_community()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.timeline_events e
    where e.id = new.event_id and e.community_id = new.community_id
  ) then
    raise exception 'That record belongs to a different community'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

drop trigger if exists timeline_event_profiles_same_community on public.timeline_event_profiles;
create trigger timeline_event_profiles_same_community
  before insert or update of event_id, community_id
  on public.timeline_event_profiles
  for each row
  execute function public.timeline_event_profile_same_community();

grant all on public.timeline_event_profiles to anon, authenticated, service_role;

alter table public.timeline_event_profiles enable row level security;

-- Readable by whoever can read the event it belongs to (the event's own RLS
-- decides), like measurements and links.
drop policy if exists "timeline_event_profiles_select" on public.timeline_event_profiles;
create policy "timeline_event_profiles_select" on public.timeline_event_profiles
  for select to authenticated
  using (
    exists (select 1 from public.timeline_events e where e.id = timeline_event_profiles.event_id)
  );

drop policy if exists "timeline_event_profiles_select_anon" on public.timeline_event_profiles;
create policy "timeline_event_profiles_select_anon" on public.timeline_event_profiles
  for select to anon
  using (
    exists (select 1 from public.timeline_events e where e.id = timeline_event_profiles.event_id)
  );

-- Written by staff only: a profile is curated research, seeded by the staff
-- "Add Human Origins & Evolution" button.
drop policy if exists "timeline_event_profiles_insert_staff" on public.timeline_event_profiles;
create policy "timeline_event_profiles_insert_staff" on public.timeline_event_profiles
  for insert to authenticated
  with check (
    created_by = auth.uid()
    and public.community_has_timeline(community_id)
    and public.is_community_staff(community_id, auth.uid())
  );

drop policy if exists "timeline_event_profiles_update_staff" on public.timeline_event_profiles;
create policy "timeline_event_profiles_update_staff" on public.timeline_event_profiles
  for update to authenticated
  using (public.is_community_staff(community_id, auth.uid()))
  with check (public.is_community_staff(community_id, auth.uid()));

drop policy if exists "timeline_event_profiles_delete_staff" on public.timeline_event_profiles;
create policy "timeline_event_profiles_delete_staff" on public.timeline_event_profiles
  for delete to authenticated
  using (public.is_community_staff(community_id, auth.uid()));

-- ---------------------------------------------------------------------------
-- 2. How strong the evidence for a date claim is, and what kind it is
--
-- evidence_strength is NOT a confidence score and is never computed: it is a
-- label a researcher assigns, from a fixed vocabulary, describing where the
-- scientific community stands on the claim. Null on every existing claim.
--
-- evidence_kind says what the claim rests on — a fossil, a genome, an
-- archaeological find, a geological measurement, or an oral or religious
-- tradition — so a reader can filter them independently.
-- ---------------------------------------------------------------------------

alter table public.timeline_date_claims
  add column if not exists evidence_strength text,
  add column if not exists evidence_kind text;

alter table public.timeline_date_claims
  drop constraint if exists timeline_date_claims_evidence_strength_check;
alter table public.timeline_date_claims
  add constraint timeline_date_claims_evidence_strength_check check (
    evidence_strength is null or evidence_strength in (
      'well_established', 'widely_accepted', 'under_debate', 'preliminary', 'speculative', 'discredited'
    )
  );

alter table public.timeline_date_claims
  drop constraint if exists timeline_date_claims_evidence_kind_check;
alter table public.timeline_date_claims
  add constraint timeline_date_claims_evidence_kind_check check (
    evidence_kind is null or evidence_kind in (
      'fossil', 'genetic', 'archaeological', 'geological', 'oral_religious'
    )
  );

comment on column public.timeline_date_claims.evidence_strength is
  'Where scientific opinion stands on this claim: well_established, widely_accepted, under_debate, preliminary, speculative, discredited. A label a researcher assigns, never a computed score. Null = not stated.';
comment on column public.timeline_date_claims.evidence_kind is
  'What the claim rests on: fossil, genetic, archaeological, geological, oral_religious. Lets readers filter evidence types independently. Null = not stated.';
