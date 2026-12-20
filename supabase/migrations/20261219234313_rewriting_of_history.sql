-- THE REWRITING OF HISTORY — a research layer on the existing timeline.
--
-- This is not a second timeline. Every step of a story ("the walls were
-- built", "a 1905 survey said Africans built them", "the Rhodesian government
-- leaned on its own archaeologists") is an ordinary timeline_events row, dated
-- by its own timeline_date_claims and cited through timeline_sources. What the
-- timeline could not say before is that those records are ONE story, told
-- and retold, and these tables say that and nothing more:
--
--   subjects            one historical subject, e.g. Great Zimbabwe
--   subject_events      the chain: which records, at which STAGE of the story
--   narratives          the accounts that can be compared side by side
--   claims              individual claims, with the KIND of claim kept apart
--                       from the STRENGTH of its evidence
--   actors / roles      who changed history, and their documented relationship
--   depictions          how a person or people was depicted, with provenance
--   citations           one citation table for all of the above
--   questions           what remains unknown; unpublished rows are research tasks
--   subject_links       documented relationships vs merely comparable patterns
--   submissions         contributions from members, always moderated
--   saves               a reader's own bookmarks / research collections
--   revisions           old and new row on every change, so nothing is lost
--
-- Idempotent throughout: create ... if not exists, drop policy if exists.
-- Security mirrors the timeline: published rows are readable by members (and
-- guests where the community allows it); staff read and curate everything;
-- members write only their own submissions and their own saves.

-- ---------------------------------------------------------------------------
-- Subjects
-- ---------------------------------------------------------------------------

create table if not exists public.timeline_history_subjects (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  slug text not null,
  title text not null,
  summary text not null default '',
  region text,
  civilisations text[] not null default '{}',
  categories text[] not null default '{}',
  patterns text[] not null default '{}',
  hero_image jsonb,
  -- "WHAT WERE WE TAUGHT?" A claim about what people were taught needs a named
  -- textbook, curriculum or publication, so the panel cannot be filled without one.
  taught text,
  taught_source_id uuid references public.timeline_sources(id) on delete set null,
  earliest_records text,
  evidence_shows text,
  what_changed text,
  why_it_mattered text,
  status text not null default 'published' check (status in ('published', 'pending', 'rejected')),
  origin text not null default 'seed' check (origin in ('seed', 'member')),
  created_by uuid references public.profiles(id) on delete set null,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint timeline_history_subjects_slug_unique unique (community_id, slug),
  constraint timeline_history_subjects_taught_needs_source check (taught is null or taught_source_id is not null)
);

create index if not exists idx_timeline_history_subjects_community
  on public.timeline_history_subjects (community_id, status);
create index if not exists idx_timeline_history_subjects_categories
  on public.timeline_history_subjects using gin (categories);
create index if not exists idx_timeline_history_subjects_patterns
  on public.timeline_history_subjects using gin (patterns);

-- ---------------------------------------------------------------------------
-- The chain: records of the timeline, each at a stage of the story
-- ---------------------------------------------------------------------------

create table if not exists public.timeline_history_subject_events (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.timeline_history_subjects(id) on delete cascade,
  event_id uuid not null references public.timeline_events(id) on delete cascade,
  stage text not null check (stage in (
    'original_event', 'earliest_evidence', 'first_account', 'revision', 'suppression',
    'evidence_discovery', 'correction', 'publication', 'modern_interpretation', 'removal', 'return'
  )),
  position integer not null default 0,
  note text not null default '',
  patterns text[] not null default '{}',
  created_at timestamptz not null default now(),
  constraint timeline_history_subject_events_unique unique (subject_id, event_id, stage)
);

create index if not exists idx_timeline_history_subject_events_event
  on public.timeline_history_subject_events (event_id);
create index if not exists idx_timeline_history_subject_events_subject
  on public.timeline_history_subject_events (subject_id, position);

-- ---------------------------------------------------------------------------
-- Narratives — the accounts compared side by side
-- ---------------------------------------------------------------------------

create table if not exists public.timeline_history_narratives (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.timeline_history_subjects(id) on delete cascade,
  seed_key text,
  kind text not null check (kind in (
    'taught', 'earliest_account', 'later_account', 'official', 'indigenous', 'religious',
    'academic', 'alternative', 'archaeological', 'genetic'
  )),
  title text not null,
  summary text not null,
  author text,
  institution text,
  published_display text,
  published_year integer,
  original_language text,
  context text,
  primary_evidence text,
  supporting_evidence text,
  contradictory_evidence text,
  limitations text,
  evidence_class text not null,
  position integer not null default 0,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_timeline_history_narratives_seed
  on public.timeline_history_narratives (subject_id, seed_key) where seed_key is not null;

-- ---------------------------------------------------------------------------
-- Claims — the kind of claim and the strength of its evidence, kept apart
-- ---------------------------------------------------------------------------

create table if not exists public.timeline_history_claims (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.timeline_history_subjects(id) on delete cascade,
  event_id uuid references public.timeline_events(id) on delete set null,
  seed_key text,
  statement text not null,
  claim_kind text not null check (claim_kind in (
    'factual', 'documented_intent', 'observable_outcome', 'inferred_motive',
    'alleged_coordination', 'proven_coordination'
  )),
  evidence_class text not null check (evidence_class in (
    'documented_deliberate_revision', 'documented_coordinated_suppression', 'documented_cultural_assimilation',
    'documented_artistic_reinterpretation', 'established_correction', 'strong_support', 'disputed',
    'plausible_hypothesis', 'insufficient_evidence', 'contradicted', 'traditional_account', 'unresolved'
  )),
  reasoning text not null,
  contradicting text,
  what_would_change text,
  position integer not null default 0,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_timeline_history_claims_seed
  on public.timeline_history_claims (subject_id, seed_key) where seed_key is not null;

-- Narratives use the same twelve classes; added as a named constraint so it can
-- be found and widened in one place.
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'timeline_history_narratives_evidence_class_check'
  ) then
    alter table public.timeline_history_narratives
      add constraint timeline_history_narratives_evidence_class_check check (evidence_class in (
        'documented_deliberate_revision', 'documented_coordinated_suppression', 'documented_cultural_assimilation',
        'documented_artistic_reinterpretation', 'established_correction', 'strong_support', 'disputed',
        'plausible_hypothesis', 'insufficient_evidence', 'contradicted', 'traditional_account', 'unresolved'
      ));
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Who changed history? People and institutions, and their documented roles
-- ---------------------------------------------------------------------------

create table if not exists public.timeline_history_actors (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  slug text not null,
  name text not null,
  actor_type text not null,
  active_display text,
  country text,
  description text not null default '',
  status text not null default 'published' check (status in ('published', 'pending', 'rejected')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint timeline_history_actors_slug_unique unique (community_id, slug)
);

create index if not exists idx_timeline_history_actors_name
  on public.timeline_history_actors (community_id, lower(name));

create table if not exists public.timeline_history_actor_roles (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.timeline_history_actors(id) on delete cascade,
  subject_id uuid not null references public.timeline_history_subjects(id) on delete cascade,
  event_id uuid references public.timeline_events(id) on delete set null,
  seed_key text,
  role text not null check (role in (
    'author', 'commissioner', 'funded_by', 'promoted_by', 'censored_by', 'legally_enforced_by',
    'challenged_by', 'corrected_by', 'benefited_from', 'alleged_involvement', 'removed_by', 'returned_by'
  )),
  note text not null,
  evidence_class text not null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_timeline_history_actor_roles_seed
  on public.timeline_history_actor_roles (subject_id, seed_key) where seed_key is not null;
create index if not exists idx_timeline_history_actor_roles_actor
  on public.timeline_history_actor_roles (actor_id);

-- ---------------------------------------------------------------------------
-- How they were depicted
-- ---------------------------------------------------------------------------

create table if not exists public.timeline_history_depictions (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.timeline_history_subjects(id) on delete cascade,
  seed_key text,
  depicts text not null,
  kind text not null,
  image_url text not null,
  original_url text,
  caption text not null,
  credit text,
  created_display text not null,
  created_year integer,
  subject_display text,
  subject_year integer,
  artist text,
  commissioner text,
  country text,
  institution text,
  source_url text,
  licence text,
  material text,
  restoration text,
  colours text not null default 'unknown' check (colours in ('original', 'restored', 'lost', 'modern', 'unknown', 'not_applicable')),
  timing text not null default 'retrospective' check (timing in ('contemporary', 'retrospective', 'unknown')),
  modern_interpretation boolean not null default false,
  ai_involved text not null default 'no' check (ai_involved in ('no', 'yes', 'unknown')),
  identification_status text not null default 'secure',
  cautions text[] not null default '{}',
  position integer not null default 0,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_timeline_history_depictions_seed
  on public.timeline_history_depictions (subject_id, seed_key) where seed_key is not null;

-- ---------------------------------------------------------------------------
-- Citations — one table, pointing at the timeline's own sources
-- ---------------------------------------------------------------------------

create table if not exists public.timeline_history_citations (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  source_id uuid not null references public.timeline_sources(id) on delete cascade,
  narrative_id uuid references public.timeline_history_narratives(id) on delete cascade,
  claim_id uuid references public.timeline_history_claims(id) on delete cascade,
  actor_role_id uuid references public.timeline_history_actor_roles(id) on delete cascade,
  depiction_id uuid references public.timeline_history_depictions(id) on delete cascade,
  relation text not null default 'supports' check (relation in ('supports', 'disputes', 'context')),
  reference text,
  note text not null default '',
  created_at timestamptz not null default now(),
  constraint timeline_history_citations_one_parent check (
    num_nonnulls(narrative_id, claim_id, actor_role_id, depiction_id) = 1
  )
);

create unique index if not exists idx_timeline_history_citations_unique
  on public.timeline_history_citations (
    source_id,
    coalesce(narrative_id, claim_id, actor_role_id, depiction_id),
    relation
  );

-- ---------------------------------------------------------------------------
-- What remains unknown; unpublished rows are research tasks for staff
-- ---------------------------------------------------------------------------

create table if not exists public.timeline_history_questions (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.timeline_history_subjects(id) on delete cascade,
  seed_key text,
  question text not null,
  why_open text not null default '',
  published boolean not null default true,
  position integer not null default 0,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_timeline_history_questions_seed
  on public.timeline_history_questions (subject_id, seed_key) where seed_key is not null;

-- ---------------------------------------------------------------------------
-- Subject to subject: a documented relationship is not a comparable pattern
-- ---------------------------------------------------------------------------

create table if not exists public.timeline_history_subject_links (
  id uuid primary key default gen_random_uuid(),
  from_subject_id uuid not null references public.timeline_history_subjects(id) on delete cascade,
  to_subject_id uuid not null references public.timeline_history_subjects(id) on delete cascade,
  relation text not null check (relation in ('documented_relationship', 'comparable_pattern')),
  pattern text,
  note text not null,
  source_id uuid references public.timeline_sources(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint timeline_history_subject_links_unique unique (from_subject_id, to_subject_id, relation),
  constraint timeline_history_subject_links_not_self check (from_subject_id <> to_subject_id),
  -- A documented relationship has to name the document.
  constraint timeline_history_subject_links_documented_needs_source check (
    relation <> 'documented_relationship' or source_id is not null
  )
);

-- ---------------------------------------------------------------------------
-- Contributions — every one sourced, or marked as an unsourced question
-- ---------------------------------------------------------------------------

create table if not exists public.timeline_history_submissions (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  subject_id uuid references public.timeline_history_subjects(id) on delete set null,
  kind text not null check (kind in (
    'alternative_interpretation', 'missing_event', 'original_document', 'image', 'correction',
    'contradictory_evidence', 'translation', 'archival_discovery'
  )),
  title text not null,
  body text not null,
  source_citation text,
  source_url text,
  is_unsourced_question boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  review_note text,
  created_by uuid not null references public.profiles(id) on delete cascade,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint timeline_history_submissions_sourced check (
    is_unsourced_question
    or coalesce(btrim(source_citation), '') <> ''
    or coalesce(btrim(source_url), '') <> ''
  )
);

create index if not exists idx_timeline_history_submissions_queue
  on public.timeline_history_submissions (community_id, status, created_at desc);

-- ---------------------------------------------------------------------------
-- A reader's own research collection
-- ---------------------------------------------------------------------------

create table if not exists public.timeline_history_saves (
  user_id uuid not null references public.profiles(id) on delete cascade,
  community_id uuid not null references public.communities(id) on delete cascade,
  subject_id uuid not null references public.timeline_history_subjects(id) on delete cascade,
  collection text not null default 'My research',
  note text not null default '',
  created_at timestamptz not null default now(),
  primary key (user_id, subject_id, collection)
);

-- ---------------------------------------------------------------------------
-- Revisions — the old and the new row, on every update and delete
-- ---------------------------------------------------------------------------

create table if not exists public.timeline_history_revisions (
  id uuid primary key default gen_random_uuid(),
  community_id uuid,
  entity text not null,
  row_id uuid,
  action text not null check (action in ('updated', 'deleted')),
  actor_id uuid,
  old_row jsonb,
  new_row jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_timeline_history_revisions_row
  on public.timeline_history_revisions (row_id, created_at desc);
create index if not exists idx_timeline_history_revisions_community
  on public.timeline_history_revisions (community_id, created_at desc);

create or replace function public.timeline_history_record_revision()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_old jsonb := to_jsonb(old);
  v_new jsonb := case when tg_op = 'UPDATE' then to_jsonb(new) else null end;
  v_community uuid;
begin
  -- An update that changes nothing but the timestamp is not a revision.
  if tg_op = 'UPDATE' and (v_old - 'updated_at') = (v_new - 'updated_at') then
    return new;
  end if;

  v_community := coalesce(
    (v_old ->> 'community_id')::uuid,
    (select s.community_id from public.timeline_history_subjects s where s.id = (v_old ->> 'subject_id')::uuid)
  );

  insert into public.timeline_history_revisions (community_id, entity, row_id, action, actor_id, old_row, new_row)
  values (
    v_community,
    tg_argv[0],
    (v_old ->> 'id')::uuid,
    case when tg_op = 'UPDATE' then 'updated' else 'deleted' end,
    auth.uid(),
    v_old,
    v_new
  );

  if tg_op = 'UPDATE' then
    return new;
  end if;
  return old;
end;
$$;

do $$
declare
  t record;
begin
  for t in
    select * from (values
      ('timeline_history_subjects', 'subject'),
      ('timeline_history_narratives', 'narrative'),
      ('timeline_history_claims', 'claim'),
      ('timeline_history_actors', 'actor'),
      ('timeline_history_actor_roles', 'actor_role'),
      ('timeline_history_depictions', 'depiction'),
      ('timeline_history_questions', 'question'),
      ('timeline_history_submissions', 'submission')
    ) as v(tbl, entity)
  loop
    execute format('drop trigger if exists %I on public.%I', t.tbl || '_revision', t.tbl);
    execute format(
      'create trigger %I before update or delete on public.%I for each row execute function public.timeline_history_record_revision(%L)',
      t.tbl || '_revision', t.tbl, t.entity
    );
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------

alter table public.timeline_history_subjects enable row level security;
alter table public.timeline_history_subject_events enable row level security;
alter table public.timeline_history_narratives enable row level security;
alter table public.timeline_history_claims enable row level security;
alter table public.timeline_history_actors enable row level security;
alter table public.timeline_history_actor_roles enable row level security;
alter table public.timeline_history_depictions enable row level security;
alter table public.timeline_history_citations enable row level security;
alter table public.timeline_history_questions enable row level security;
alter table public.timeline_history_subject_links enable row level security;
alter table public.timeline_history_submissions enable row level security;
alter table public.timeline_history_saves enable row level security;
alter table public.timeline_history_revisions enable row level security;

-- Subjects: the same rule as timeline_events.
drop policy if exists "timeline_history_subjects_select" on public.timeline_history_subjects;
create policy "timeline_history_subjects_select" on public.timeline_history_subjects
  for select to authenticated
  using (
    (
      status = 'published'
      and (
        public.is_community_member(community_id, auth.uid())
        or public.is_community_guest_readable(community_id)
      )
    )
    or created_by = auth.uid()
    or public.is_community_staff(community_id, auth.uid())
  );

drop policy if exists "timeline_history_subjects_select_anon" on public.timeline_history_subjects;
create policy "timeline_history_subjects_select_anon" on public.timeline_history_subjects
  for select to anon
  using (status = 'published' and public.is_community_guest_readable(community_id));

drop policy if exists "timeline_history_subjects_write_staff" on public.timeline_history_subjects;
create policy "timeline_history_subjects_write_staff" on public.timeline_history_subjects
  for all to authenticated
  using (public.is_community_staff(community_id, auth.uid()))
  with check (public.is_community_staff(community_id, auth.uid()) and public.community_has_timeline(community_id));

-- Actors: readable when published (or by staff); curated by staff.
drop policy if exists "timeline_history_actors_select" on public.timeline_history_actors;
create policy "timeline_history_actors_select" on public.timeline_history_actors
  for select to authenticated
  using (
    (
      status = 'published'
      and (
        public.is_community_member(community_id, auth.uid())
        or public.is_community_guest_readable(community_id)
      )
    )
    or public.is_community_staff(community_id, auth.uid())
  );

drop policy if exists "timeline_history_actors_select_anon" on public.timeline_history_actors;
create policy "timeline_history_actors_select_anon" on public.timeline_history_actors
  for select to anon
  using (status = 'published' and public.is_community_guest_readable(community_id));

drop policy if exists "timeline_history_actors_write_staff" on public.timeline_history_actors;
create policy "timeline_history_actors_write_staff" on public.timeline_history_actors
  for all to authenticated
  using (public.is_community_staff(community_id, auth.uid()))
  with check (public.is_community_staff(community_id, auth.uid()));

-- Children of a subject: readable exactly when the subject is (an exists() on
-- the subject, so the two rules can never drift); written by staff.
do $$
declare
  t text;
begin
  foreach t in array array[
    'timeline_history_subject_events',
    'timeline_history_narratives',
    'timeline_history_claims',
    'timeline_history_actor_roles',
    'timeline_history_depictions'
  ]
  loop
    execute format('drop policy if exists %I on public.%I', t || '_select', t);
    execute format(
      'create policy %I on public.%I for select to authenticated, anon using (
         exists (select 1 from public.timeline_history_subjects s where s.id = %I.subject_id)
       )',
      t || '_select', t, t
    );
    execute format('drop policy if exists %I on public.%I', t || '_write_staff', t);
    execute format(
      'create policy %I on public.%I for all to authenticated
         using (exists (select 1 from public.timeline_history_subjects s
                        where s.id = %I.subject_id and public.is_community_staff(s.community_id, auth.uid())))
         with check (exists (select 1 from public.timeline_history_subjects s
                        where s.id = %I.subject_id and public.is_community_staff(s.community_id, auth.uid())))',
      t || '_write_staff', t, t, t
    );
  end loop;
end $$;

-- Questions: published ones with the subject; research tasks to staff only.
drop policy if exists "timeline_history_questions_select" on public.timeline_history_questions;
create policy "timeline_history_questions_select" on public.timeline_history_questions
  for select to authenticated, anon
  using (
    exists (
      select 1 from public.timeline_history_subjects s
      where s.id = timeline_history_questions.subject_id
        and (
          timeline_history_questions.published
          or public.is_community_staff(s.community_id, auth.uid())
        )
    )
  );

drop policy if exists "timeline_history_questions_write_staff" on public.timeline_history_questions;
create policy "timeline_history_questions_write_staff" on public.timeline_history_questions
  for all to authenticated
  using (exists (select 1 from public.timeline_history_subjects s
                 where s.id = timeline_history_questions.subject_id
                   and public.is_community_staff(s.community_id, auth.uid())))
  with check (exists (select 1 from public.timeline_history_subjects s
                 where s.id = timeline_history_questions.subject_id
                   and public.is_community_staff(s.community_id, auth.uid())));

-- Subject links: readable when both ends are; staff write.
drop policy if exists "timeline_history_subject_links_select" on public.timeline_history_subject_links;
create policy "timeline_history_subject_links_select" on public.timeline_history_subject_links
  for select to authenticated, anon
  using (
    exists (select 1 from public.timeline_history_subjects s where s.id = timeline_history_subject_links.from_subject_id)
    and exists (select 1 from public.timeline_history_subjects s where s.id = timeline_history_subject_links.to_subject_id)
  );

drop policy if exists "timeline_history_subject_links_write_staff" on public.timeline_history_subject_links;
create policy "timeline_history_subject_links_write_staff" on public.timeline_history_subject_links
  for all to authenticated
  using (exists (select 1 from public.timeline_history_subjects s
                 where s.id = timeline_history_subject_links.from_subject_id
                   and public.is_community_staff(s.community_id, auth.uid())))
  with check (exists (select 1 from public.timeline_history_subjects s
                 where s.id = timeline_history_subject_links.from_subject_id
                   and public.is_community_staff(s.community_id, auth.uid())));

-- Citations: readable when their source is (sources carry the community rule).
drop policy if exists "timeline_history_citations_select" on public.timeline_history_citations;
create policy "timeline_history_citations_select" on public.timeline_history_citations
  for select to authenticated, anon
  using (exists (select 1 from public.timeline_sources src where src.id = timeline_history_citations.source_id));

drop policy if exists "timeline_history_citations_write_staff" on public.timeline_history_citations;
create policy "timeline_history_citations_write_staff" on public.timeline_history_citations
  for all to authenticated
  using (public.is_community_staff(community_id, auth.uid()))
  with check (public.is_community_staff(community_id, auth.uid()));

-- Submissions: members add their own, always pending; they can read and edit
-- their own while pending; staff read everything and are the only ones who can
-- approve or reject.
drop policy if exists "timeline_history_submissions_select" on public.timeline_history_submissions;
create policy "timeline_history_submissions_select" on public.timeline_history_submissions
  for select to authenticated
  using (created_by = auth.uid() or public.is_community_staff(community_id, auth.uid()));

drop policy if exists "timeline_history_submissions_insert_member" on public.timeline_history_submissions;
create policy "timeline_history_submissions_insert_member" on public.timeline_history_submissions
  for insert to authenticated
  with check (
    created_by = auth.uid()
    and status = 'pending'
    and public.community_has_timeline(community_id)
    and public.is_community_member(community_id, auth.uid())
  );

drop policy if exists "timeline_history_submissions_update" on public.timeline_history_submissions;
create policy "timeline_history_submissions_update" on public.timeline_history_submissions
  for update to authenticated
  using (
    public.is_community_staff(community_id, auth.uid())
    or (created_by = auth.uid() and status = 'pending')
  )
  with check (
    public.is_community_staff(community_id, auth.uid())
    or (created_by = auth.uid() and status = 'pending')
  );

-- Contributions are never deleted by their authors once sent: the history of
-- what was suggested is part of the record. Staff may remove spam.
drop policy if exists "timeline_history_submissions_delete_staff" on public.timeline_history_submissions;
create policy "timeline_history_submissions_delete_staff" on public.timeline_history_submissions
  for delete to authenticated
  using (public.is_community_staff(community_id, auth.uid()));

-- Saves: private to the reader.
drop policy if exists "timeline_history_saves_own" on public.timeline_history_saves;
create policy "timeline_history_saves_own" on public.timeline_history_saves
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and public.is_community_member(community_id, auth.uid()));

-- Revisions: staff read; only the trigger writes.
drop policy if exists "timeline_history_revisions_select_staff" on public.timeline_history_revisions;
create policy "timeline_history_revisions_select_staff" on public.timeline_history_revisions
  for select to authenticated
  using (community_id is not null and public.is_community_staff(community_id, auth.uid()));
