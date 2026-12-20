# The Rewriting of History — Stage 1 audit and implementation plan

_A research layer on the existing Relate timeline. It documents how the way an
event, people or civilisation is remembered was changed, by whom, when, and on
what evidence. It is built on the timeline that exists; it is not a second
timeline engine._

## 1. What already exists (audit)

The timeline (`src/app/c/[communitySlug]/timeline`, `src/lib/timeline`,
migrations `2026091*_timeline_*.sql` onwards) already carries most of the
machinery this layer needs. The plan reuses it rather than duplicating it.

| Need in the brief | What exists today | Reuse |
| --- | --- | --- |
| Records on a timeline | `timeline_events`; an event has **no date of its own** | Every step of a story is an ordinary event |
| Uncertain dates, ranges, competing dates | `timeline_date_claims` (precision, ranges, ± error, `chronology` viewpoint, `whatIsDated`) | Each chain step keeps its own claims, so a 13th-century building and a 1971 censorship order sit at their own dates |
| Sources and citations | `timeline_sources`, `timeline_claim_sources` (supports / disputes / context), source chain (`cited_by_source_id`) | New citations point at the same `timeline_sources` rows |
| Tracks / lanes | `timeline_tracks`, `timeline_event_tracks`; lanes as subcategory + tag (Moors, Serpent tracks) | New track `the-rewriting-of-history`; each category is a tag, so an event can be in many |
| Filters | category, track, viewpoint, source type, person, civilisation, tag, disputed, pending (`url-state.ts`) | Category filter = the existing tag filter |
| Relationships | `timeline_event_links` (relation + viewpoint + source + note) | Event-to-event edges in the knowledge graph |
| Original texts + several translations | `timeline_text_passages` / `timeline_text_layers` (evidence layers: object → transcription → translation → interpretation), texts archive reader and compare view | Original documents are passages on chain events; the new page adds a word-level translation difference view |
| Claim chains ("who repeated what") | `timeline_claim_genealogies` / `timeline_genealogy_links` | Used for how a claim travelled |
| Picture provenance | `SeedPicture` (creator, institution, licence, three dates, `shows`, identification status, duplicates), photo viewer, picture comparison panel | Depictions reuse the same provenance fields, the shared photo viewer and pictures copied into own storage |
| Moderation | `status` published / pending / rejected; members' entries go to the queue; staff review | Same model for submissions |
| Version history | `timeline_revisions` trigger on events and claims | Same idea, one generic revisions table for the new tables |
| Seeding | `seedDataset` (idempotent, never overwrites a record a person edited, staff button per dataset) | Story events seed through it; subject data seeds with insert-if-absent keys |

What does **not** exist: a "subject" that ties several events into one story,
narrative-vs-narrative comparison, people/institution profiles with typed roles,
a classification for claims about *revision* (intent vs outcome vs motive),
depiction metadata (colours original? contemporary or retrospective? AI?),
submissions of non-event material, and personal bookmarks.

## 2. Data model (Stage 2)

One migration, idempotent (`create table if not exists`, `drop policy if
exists`). All tables are prefixed `timeline_history_` and carry `community_id`.

- **`timeline_history_subjects`** — one historical subject (Great Zimbabwe).
  slug, title, summary, region, civilisations[], categories[], patterns[],
  "What were we taught?" fields (`taught`, `taught_source_id` — required when
  `taught` is set), earliest records, evidence shows, what changed, why it
  mattered; status (published / pending / rejected), origin (seed / member).
- **`timeline_history_subject_events`** — the chain: subject × event × **stage**
  (original event, earliest surviving evidence, first recorded account,
  revision, suppression, evidence discovery, correction, publication, modern
  interpretation), position, note, patterns[]. Dates stay on the event's claims.
- **`timeline_history_narratives`** — "Compare the narratives": kind (earliest
  surviving account, later account, official institutional, indigenous,
  religious, modern academic, alternative, archaeological evidence, genetic
  evidence, what we were taught), author / institution, publication date,
  original language, context, primary / supporting / contradictory evidence,
  known limitations, evidence class.
- **`timeline_history_claims`** — individual claims, each with a **claim kind**
  (documented intent, observable outcome, inferred motive, alleged coordination,
  proven coordination, factual statement) kept apart from its **evidence class**
  (the twelve classes in the brief), the reasoning, what contradicts it and
  what would change the assessment.
- **`timeline_history_actors`** + **`timeline_history_actor_roles`** — "Who
  changed history?": people and institutions, typed (government, museum,
  archaeologist…); roles per subject/event: author, commissioner, funded by,
  promoted by, censored by, legally enforced by, challenged by, corrected by,
  benefited from, alleged involvement. "Benefited from" and "alleged
  involvement" are flagged in the UI as not evidence of responsibility.
- **`timeline_history_depictions`** — "How they were depicted": image +
  creation date, date of subject, artist, commissioner, country, holding
  institution, source URL, licence, material, restoration, colours original?,
  contemporary or retrospective, modern interpretation?, AI involved?,
  interpretation cautions.
- **`timeline_history_citations`** — one citation table for narratives, claims,
  actor roles and depictions, each row pointing at a `timeline_sources` row
  with supports / disputes / context and a page reference.
- **`timeline_history_questions`** — what remains unknown. `published = false`
  rows are **research tasks**: visible to staff only. Anything that could not be
  verified goes here instead of into a record.
- **`timeline_history_subject_links`** — subject to subject, either
  `documented_relationship` (with a source) or `comparable_pattern`. The two
  are drawn differently and never merged.
- **`timeline_history_submissions`** — contributions (alternative
  interpretation, missing event, original document, image, correction,
  contradictory evidence, translation, archival discovery). A check constraint
  requires a source **or** the "unsourced research question" flag. Always
  inserted as pending; only staff approve.
- **`timeline_history_saves`** — a reader's bookmarks / research collections.
  Private to the reader.
- **`timeline_history_revisions`** — a trigger stores the old and new row on
  every update and delete of the tables above, so nothing a person wrote is
  lost and the change history is transparent.

**Security.** Mirrors the timeline: published rows readable by members and
(where the community allows) guests; staff read everything; children readable
when their subject is; writes to curated tables are staff only; members write
only submissions (their own, pending) and their own saves; revisions readable by
staff.

**Idempotent seeding.** Story events go through the existing `seedDataset`
(skips present records, never touches one a person edited). Subject children
carry a `seed_key` with a unique index, inserted with "ignore duplicates", so
running the install again adds what is missing and overwrites nothing. Chain
steps can point at records **already in other datasets** (e.g. the Vodun
colonial-rule record), so no subject is duplicated.

## 3. Interface (Stages 3–7, 9)

- **Main timeline.** A new track and twenty category tags (filterable through
  the existing tag filter); a staff button "Add The Rewriting of History"; a
  pill linking to the collection; on any event that belongs to a story, a
  **Follow the story** button.
- **`/c/<slug>/timeline/rewriting-history`** — collection home with the title,
  subtitle and introduction from the brief, "Explore the Timeline" and "Compare
  the Evidence", category filters, search, evidence legend, subject cards.
- **`…/rewriting-history/<subject>`** — the shareable investigation page:
  - _Follow the story_: the chain in date order with previous / next, stage
    labels, the gap in years between steps, and "Back to where I was" (returns
    to `?focus=<event>` on the main timeline).
  - _What were we taught?_: the five-panel component, only with a named source.
  - _Compare the narratives_: pick any two (or more) accounts side by side;
    only kinds that have content are offered.
  - _Claims and evidence_: claim kind and evidence class as two separate badges.
  - _Who changed history?_: roles grouped by type.
  - _How they were depicted_: chronological gallery, before/after slider, zoom
    (shared photo viewer), the gap between the subject's lifetime and the image,
    and cautions about stone, bronze, pigment, lighting and restoration.
  - _Original documents_: passages from chain events with their translations,
    with a word-level difference view between two translations.
  - _What remains unknown_, _Related subjects_, save / bookmark, share.
- **`…/rewriting-history/people`** — searchable profiles of people and institutions.
- **`…/rewriting-history/patterns`** — pick several subjects; parallel lanes by
  pattern; "comparable pattern" vs "documented relationship" stated explicitly.
- **`…/rewriting-history/connections`** — knowledge graph explorer: choose a
  node (subject, person, event, source, image, account), filter by relation type.
- **Contributions** — "Suggest a correction or source" on each subject page;
  staff moderation list on the collection page; revision history for staff.

Design: the existing Relate look (Tailwind tokens, cards, muted text), full-width
imagery from the records' own pictures, no "conspiracy" styling; evidence
classes use calm colours with text labels (never colour alone) and no
percentages.

## 4. Research standard (Stage 8)

- Each subject is investigated on its own; deliberate rewriting is not assumed.
- Every claim cites a source that was opened and checked for that claim.
  Quotations are only included when read in the source.
- What could not be verified becomes an unpublished research task.
- Pictures follow AGENTS.md: direct evidence first, then related, then context;
  `UNVERIFIED —` captions where the identification cannot be checked.
- Institutional authority is recorded with its context and conflicts of
  interest; it is not treated as conclusive alone.

**Batches.** The brief lists about 80 subjects. They will be researched in
batches, each its own PR, so each can be checked before the next:

1. Batch 1 (with the layer itself): Great Zimbabwe (worked example), Benin
   1897 and the Bronzes, the Nazi "Dejudaisation" Institute, the United
   Daughters of the Confederacy / Rutherford 1919, Soviet removal of people
   from photographs, the Maya codices and Landa, Nazi book burnings 1933,
   colonial ID classifications in Rwanda, Timbuktu manuscripts, Canadian
   residential schools, the Buddha's complexion in MN 36.
2. Batch 2: Africa (Hamitic hypothesis, Kush and the 25th Dynasty, Egypt
   ancestry debates, Ife/Mali/Ghana/Songhai, Swahili coast, Kilwa, Zanzibar
   and Pemba, Indian Ocean trade, Moors via the existing Moors track).
3. Batch 3: Religion (historical Jesus images, Buddha images, canons,
   translations, missionary suppression, Vodun/Ifa via existing Vodun records).
4. Batch 4: Japan and East Asia.
5. Batch 5: South Asia.
6. Batch 6: Europe and the Americas, remaining items, further international
   examples.

## 5. Testing (Stage 10)

- Node tests over the seed data: every citation key resolves, every subject's
  chain is in date order, "taught" panels name a source, no claim kind
  "proven coordination" without a documented class, no numerical confidence,
  every picture has provenance and `shows`, UNVERIFIED captions match their
  status, no duplicate slugs against the rest of the timeline.
- Pure helpers (story ordering, year gaps, translation diff, graph building,
  pattern lanes) tested in isolation.
- `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- Screenshots of the new pages at phone and desktop widths for review.
