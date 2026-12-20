import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Database,
  TimelineDateClaim,
  TimelineHistoryActor,
  TimelineHistoryActorRole,
  TimelineHistoryCitation,
  TimelineHistoryClaim,
  TimelineHistoryDepiction,
  TimelineHistoryNarrative,
  TimelineHistoryQuestion,
  TimelineHistorySubject,
  TimelineHistorySubjectLink,
  TimelineHistorySubmission,
  TimelineSource,
  TimelineTextLayer,
  TimelineTextPassage,
} from "@/types/database";

// READING "THE REWRITING OF HISTORY" FOR ITS PAGES.
//
// Row level security decides what each reader sees — published subjects for
// members and guests, everything for staff, research tasks for staff only —
// so these functions ask for everything and let the database refuse. A table
// that does not exist yet (the migration not deployed) reads as empty, so the
// pages show "not added yet" instead of failing.

type Client = SupabaseClient<Database>;

export type StoryEvent = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  image_url: string | null;
  location_name: string | null;
  claims: TimelineDateClaim[];
};

export type StoryStep = {
  id: string;
  stage: string;
  position: number;
  note: string;
  patterns: string[];
  event: StoryEvent;
};

export type CitedSource = Pick<TimelineSource, "id" | "title" | "author" | "publisher" | "work_title" | "reference" | "url" | "source_type" | "published_display" | "published_year" | "notes">;

export type Citation = TimelineHistoryCitation & { source: CitedSource | null };

export type RoleWithActor = TimelineHistoryActorRole & { actor: TimelineHistoryActor | null; citations: Citation[] };

export type DocumentPassage = TimelineTextPassage & { layers: (TimelineTextLayer & { source: CitedSource | null })[]; eventSlug: string; eventTitle: string };

export type HistorySubjectPage = {
  subject: TimelineHistorySubject;
  taughtSource: CitedSource | null;
  steps: StoryStep[];
  narratives: (TimelineHistoryNarrative & { citations: Citation[] })[];
  claims: (TimelineHistoryClaim & { citations: Citation[] })[];
  roles: RoleWithActor[];
  depictions: (TimelineHistoryDepiction & { citations: Citation[] })[];
  questions: TimelineHistoryQuestion[];
  documents: DocumentPassage[];
  related: { link: TimelineHistorySubjectLink; subject: Pick<TimelineHistorySubject, "id" | "slug" | "title"> }[];
  saved: boolean;
  isStaff: boolean;
  submissions: TimelineHistorySubmission[];
};

export type HistorySubjectCard = TimelineHistorySubject & { steps: StoryStep[] };

const SOURCE_COLUMNS = "id, title, author, publisher, work_title, reference, url, source_type, published_display, published_year, notes";
const EVENT_COLUMNS = "id, slug, title, summary, image_url, location_name";

function missingTable(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === "42P01" || error.code === "PGRST205" || /does not exist|schema cache/i.test(error.message ?? "");
}

async function loadSteps(supabase: Client, subjectIds: string[]): Promise<Map<string, StoryStep[]>> {
  const bySubject = new Map<string, StoryStep[]>();
  if (!subjectIds.length) return bySubject;
  const { data: rows } = await supabase
    .from("timeline_history_subject_events")
    .select(`id, subject_id, stage, position, note, patterns, event:event_id (${EVENT_COLUMNS})`)
    .in("subject_id", subjectIds)
    .order("position");
  const steps = (rows ?? []).filter((row) => row.event) as unknown as (Omit<StoryStep, "event"> & {
    subject_id: string;
    event: Omit<StoryEvent, "claims">;
  })[];
  const eventIds = [...new Set(steps.map((step) => step.event.id))];
  const claimsByEvent = new Map<string, TimelineDateClaim[]>();
  for (let start = 0; start < eventIds.length; start += 200) {
    const { data: claims } = await supabase
      .from("timeline_date_claims")
      .select("*")
      .in("event_id", eventIds.slice(start, start + 200));
    for (const claim of claims ?? []) {
      if (!claim.event_id) continue;
      const list = claimsByEvent.get(claim.event_id) ?? [];
      list.push(claim);
      claimsByEvent.set(claim.event_id, list);
    }
  }
  for (const step of steps) {
    const list = bySubject.get(step.subject_id) ?? [];
    list.push({
      id: step.id,
      stage: step.stage,
      position: step.position,
      note: step.note,
      patterns: step.patterns ?? [],
      event: { ...step.event, claims: claimsByEvent.get(step.event.id) ?? [] },
    });
    bySubject.set(step.subject_id, list);
  }
  return bySubject;
}

async function loadCitations(
  supabase: Client,
  column: "narrative_id" | "claim_id" | "actor_role_id" | "depiction_id",
  ids: string[]
): Promise<Map<string, Citation[]>> {
  const byParent = new Map<string, Citation[]>();
  if (!ids.length) return byParent;
  const { data } = await supabase
    .from("timeline_history_citations")
    .select(`*, source:source_id (${SOURCE_COLUMNS})`)
    .in(column, ids);
  for (const row of (data ?? []) as unknown as Citation[]) {
    const parent = row[column];
    if (!parent) continue;
    const list = byParent.get(parent) ?? [];
    list.push(row);
    byParent.set(parent, list);
  }
  return byParent;
}

/** The collection page: every subject the reader can see, with its chain for dates. */
export async function getHistoryCollection(supabase: Client, communityId: string): Promise<HistorySubjectCard[] | null> {
  const { data: subjects, error } = await supabase
    .from("timeline_history_subjects")
    .select("*")
    .eq("community_id", communityId)
    .order("created_at");
  if (missingTable(error)) return null;
  const list = subjects ?? [];
  const steps = await loadSteps(supabase, list.map((subject) => subject.id));
  return list.map((subject) => ({ ...subject, steps: steps.get(subject.id) ?? [] }));
}

/** One investigation page. */
export async function getHistorySubject(
  supabase: Client,
  communityId: string,
  slug: string,
  viewer: { userId: string | null; isStaff: boolean }
): Promise<HistorySubjectPage | null> {
  const { data: subject, error } = await supabase
    .from("timeline_history_subjects")
    .select("*")
    .eq("community_id", communityId)
    .eq("slug", slug)
    .maybeSingle();
  if (error || !subject) return null;

  const [stepsBySubject, narrativesRes, claimsRes, rolesRes, depictionsRes, questionsRes, linksRes] = await Promise.all([
    loadSteps(supabase, [subject.id]),
    supabase.from("timeline_history_narratives").select("*").eq("subject_id", subject.id).order("position"),
    supabase.from("timeline_history_claims").select("*").eq("subject_id", subject.id).order("position"),
    supabase.from("timeline_history_actor_roles").select("*, actor:actor_id (*)").eq("subject_id", subject.id),
    supabase.from("timeline_history_depictions").select("*").eq("subject_id", subject.id).order("position"),
    supabase.from("timeline_history_questions").select("*").eq("subject_id", subject.id).order("position"),
    supabase
      .from("timeline_history_subject_links")
      .select("*")
      .or(`from_subject_id.eq.${subject.id},to_subject_id.eq.${subject.id}`),
  ]);

  const steps = stepsBySubject.get(subject.id) ?? [];
  const narratives = narrativesRes.data ?? [];
  const claims = claimsRes.data ?? [];
  const roles = (rolesRes.data ?? []) as unknown as (TimelineHistoryActorRole & { actor: TimelineHistoryActor | null })[];
  const depictions = depictionsRes.data ?? [];

  const [narrativeCites, claimCites, roleCites, depictionCites] = await Promise.all([
    loadCitations(supabase, "narrative_id", narratives.map((row) => row.id)),
    loadCitations(supabase, "claim_id", claims.map((row) => row.id)),
    loadCitations(supabase, "actor_role_id", roles.map((row) => row.id)),
    loadCitations(supabase, "depiction_id", depictions.map((row) => row.id)),
  ]);

  // Original documents: the passages and their translations on the story's records.
  const eventIds = steps.map((step) => step.event.id);
  let documents: DocumentPassage[] = [];
  if (eventIds.length) {
    const { data: passages } = await supabase
      .from("timeline_text_passages")
      .select("*")
      .in("event_id", eventIds)
      .is("work_id", null)
      .order("sort_order");
    const passageIds = (passages ?? []).map((passage) => passage.id);
    const { data: layers } = passageIds.length
      ? await supabase
          .from("timeline_text_layers")
          .select(`*, source:source_id (${SOURCE_COLUMNS})`)
          .in("passage_id", passageIds)
          .order("sort_order")
      : { data: [] };
    const eventById = new Map(steps.map((step) => [step.event.id, step.event]));
    documents = (passages ?? []).map((passage) => ({
      ...passage,
      eventSlug: eventById.get(passage.event_id)?.slug ?? "",
      eventTitle: eventById.get(passage.event_id)?.title ?? "",
      layers: ((layers ?? []) as unknown as (TimelineTextLayer & { source: CitedSource | null })[]).filter(
        (layer) => layer.passage_id === passage.id
      ),
    }));
  }

  // Related subjects.
  const links = linksRes.data ?? [];
  const otherIds = [...new Set(links.map((link) => (link.from_subject_id === subject.id ? link.to_subject_id : link.from_subject_id)))];
  const { data: others } = otherIds.length
    ? await supabase.from("timeline_history_subjects").select("id, slug, title").in("id", otherIds)
    : { data: [] };
  const otherById = new Map((others ?? []).map((row) => [row.id, row]));
  const related = links.flatMap((link) => {
    const other = otherById.get(link.from_subject_id === subject.id ? link.to_subject_id : link.from_subject_id);
    return other ? [{ link, subject: other }] : [];
  });

  let taughtSource: CitedSource | null = null;
  if (subject.taught_source_id) {
    const { data } = await supabase.from("timeline_sources").select(SOURCE_COLUMNS).eq("id", subject.taught_source_id).maybeSingle();
    taughtSource = (data as CitedSource | null) ?? null;
  }

  let saved = false;
  if (viewer.userId) {
    const { data } = await supabase
      .from("timeline_history_saves")
      .select("subject_id")
      .eq("user_id", viewer.userId)
      .eq("subject_id", subject.id)
      .limit(1);
    saved = Boolean(data?.length);
  }

  let submissions: TimelineHistorySubmission[] = [];
  if (viewer.userId) {
    // RLS returns the reader's own; staff get every one for this subject.
    const { data } = await supabase
      .from("timeline_history_submissions")
      .select("*")
      .eq("subject_id", subject.id)
      .order("created_at", { ascending: false });
    submissions = data ?? [];
  }

  return {
    subject,
    taughtSource,
    steps,
    narratives: narratives.map((row) => ({ ...row, citations: narrativeCites.get(row.id) ?? [] })),
    claims: claims.map((row) => ({ ...row, citations: claimCites.get(row.id) ?? [] })),
    roles: roles.map((row) => ({ ...row, citations: roleCites.get(row.id) ?? [] })),
    depictions: depictions.map((row) => ({ ...row, citations: depictionCites.get(row.id) ?? [] })),
    questions: questionsRes.data ?? [],
    documents,
    related,
    saved,
    isStaff: viewer.isStaff,
    submissions,
  };
}

export type ActorProfile = TimelineHistoryActor & {
  roles: (TimelineHistoryActorRole & {
    subject: Pick<TimelineHistorySubject, "slug" | "title"> | null;
    event: { slug: string; title: string } | null;
  })[];
};

/** Who changed history? Every person and institution with their documented roles. */
export async function getHistoryActors(supabase: Client, communityId: string): Promise<ActorProfile[] | null> {
  const { data: actors, error } = await supabase
    .from("timeline_history_actors")
    .select("*")
    .eq("community_id", communityId)
    .order("name");
  if (missingTable(error)) return null;
  const ids = (actors ?? []).map((actor) => actor.id);
  if (!ids.length) return [];
  const { data: roles } = await supabase
    .from("timeline_history_actor_roles")
    .select("*, subject:subject_id (slug, title), event:event_id (slug, title)")
    .in("actor_id", ids);
  const byActor = new Map<string, ActorProfile["roles"]>();
  for (const role of (roles ?? []) as unknown as ActorProfile["roles"]) {
    const list = byActor.get(role.actor_id) ?? [];
    list.push(role);
    byActor.set(role.actor_id, list);
  }
  return (actors ?? []).map((actor) => ({ ...actor, roles: byActor.get(actor.id) ?? [] }));
}

export type HistoryAtlas = {
  subjects: HistorySubjectCard[];
  actors: ActorProfile[];
  narratives: Pick<TimelineHistoryNarrative, "id" | "subject_id" | "kind" | "title">[];
  claims: Pick<TimelineHistoryClaim, "id" | "subject_id" | "event_id" | "statement" | "evidence_class">[];
  depictions: Pick<TimelineHistoryDepiction, "id" | "subject_id" | "depicts" | "kind">[];
  citations: (Pick<TimelineHistoryCitation, "source_id" | "narrative_id" | "claim_id" | "actor_role_id" | "depiction_id" | "relation"> & {
    source: Pick<TimelineSource, "id" | "title" | "author"> | null;
  })[];
  links: TimelineHistorySubjectLink[];
};

/** Everything the connection explorer and the pattern lanes are drawn from. */
export async function getHistoryAtlas(supabase: Client, communityId: string): Promise<HistoryAtlas | null> {
  const subjects = await getHistoryCollection(supabase, communityId);
  if (subjects === null) return null;
  const actors = (await getHistoryActors(supabase, communityId)) ?? [];
  const ids = subjects.map((subject) => subject.id);
  if (!ids.length) return { subjects, actors, narratives: [], claims: [], depictions: [], citations: [], links: [] };
  const [narratives, claims, depictions, links] = await Promise.all([
    supabase.from("timeline_history_narratives").select("id, subject_id, kind, title").in("subject_id", ids),
    supabase.from("timeline_history_claims").select("id, subject_id, event_id, statement, evidence_class").in("subject_id", ids),
    supabase.from("timeline_history_depictions").select("id, subject_id, depicts, kind").in("subject_id", ids),
    supabase.from("timeline_history_subject_links").select("*").in("from_subject_id", ids),
  ]);
  const { data: citations } = await supabase
    .from("timeline_history_citations")
    .select("source_id, narrative_id, claim_id, actor_role_id, depiction_id, relation, source:source_id (id, title, author)")
    .eq("community_id", communityId);
  return {
    subjects,
    actors,
    narratives: narratives.data ?? [],
    claims: claims.data ?? [],
    depictions: depictions.data ?? [],
    citations: (citations ?? []) as unknown as HistoryAtlas["citations"],
    links: links.data ?? [],
  };
}

/** The stories a timeline record belongs to — for its "Follow the story" button. */
export async function getStoriesForEvent(
  supabase: Client,
  eventId: string
): Promise<{ slug: string; title: string; stage: string }[]> {
  const { data, error } = await supabase
    .from("timeline_history_subject_events")
    .select("stage, subject:subject_id (slug, title)")
    .eq("event_id", eventId);
  if (error) return [];
  const seen = new Set<string>();
  return ((data ?? []) as unknown as { stage: string; subject: { slug: string; title: string } | null }[]).flatMap((row) => {
    if (!row.subject || seen.has(row.subject.slug)) return [];
    seen.add(row.subject.slug);
    return [{ slug: row.subject.slug, title: row.subject.title, stage: row.stage }];
  });
}

/** Staff moderation queue for the whole collection. */
export async function getPendingHistorySubmissions(supabase: Client, communityId: string): Promise<TimelineHistorySubmission[]> {
  const { data } = await supabase
    .from("timeline_history_submissions")
    .select("*")
    .eq("community_id", communityId)
    .eq("status", "pending")
    .order("created_at");
  return data ?? [];
}

/** A reader's research collection. */
export async function getSavedHistorySubjects(
  supabase: Client,
  communityId: string,
  userId: string
): Promise<{ subject_id: string; collection: string; note: string }[]> {
  const { data } = await supabase
    .from("timeline_history_saves")
    .select("subject_id, collection, note")
    .eq("community_id", communityId)
    .eq("user_id", userId);
  return data ?? [];
}
