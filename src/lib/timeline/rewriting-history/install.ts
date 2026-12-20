// INSTALLING A "REWRITING OF HISTORY" SUBJECT INTO A COMMUNITY.
//
// Runs after the ordinary seeder has written the records and sources. It is
// idempotent and it never overwrites:
//
//   - a subject or a person already present (by slug) is left exactly as it is,
//     whoever last edited it;
//   - every narrative, claim, role, depiction and question carries a seed key,
//     and only keys not yet present for that subject are inserted;
//   - citations are written only for rows this run inserted;
//   - a step whose record is not on this timeline is skipped and counted, so a
//     subject can name a record from a dataset the community has not taken yet
//     and pick it up on a later run.
//
// Nothing here deletes.

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import type {
  SeedHistoryActor,
  SeedHistoryCitation,
  SeedHistoryLink,
  SeedHistorySubject,
} from "./types";

type Client = SupabaseClient<Database>;

export type HistoryInstallResult = {
  subjectsAdded: number;
  actorsAdded: number;
  stepsAdded: number;
  stepsMissingRecord: string[];
  rowsAdded: number;
  citationsAdded: number;
  linksAdded: number;
  errors: string[];
};

type CitationParent = "narrative_id" | "claim_id" | "actor_role_id" | "depiction_id";

export async function installHistorySubjects(
  supabase: Client,
  input: {
    communityId: string;
    userId: string;
    sourceIds: Map<string, string>;
    subjects: SeedHistorySubject[];
    actors: SeedHistoryActor[];
    links: SeedHistoryLink[];
  }
): Promise<HistoryInstallResult> {
  const { communityId, userId, sourceIds } = input;
  const result: HistoryInstallResult = {
    subjectsAdded: 0,
    actorsAdded: 0,
    stepsAdded: 0,
    stepsMissingRecord: [],
    rowsAdded: 0,
    citationsAdded: 0,
    linksAdded: 0,
    errors: [],
  };

  // --- People and institutions -------------------------------------------
  const { data: knownActors } = await supabase
    .from("timeline_history_actors")
    .select("id, slug")
    .eq("community_id", communityId);
  const actorIds = new Map((knownActors ?? []).map((row) => [row.slug, row.id]));
  for (const actor of input.actors) {
    if (actorIds.has(actor.slug)) continue;
    const { data, error } = await supabase
      .from("timeline_history_actors")
      .insert({
        community_id: communityId,
        created_by: userId,
        slug: actor.slug,
        name: actor.name,
        actor_type: actor.actorType,
        active_display: actor.activeDisplay ?? null,
        country: actor.country ?? null,
        description: actor.description,
      })
      .select("id")
      .single();
    if (error) {
      result.errors.push(`${actor.slug}: ${error.message}`);
      continue;
    }
    actorIds.set(actor.slug, data.id);
    result.actorsAdded += 1;
  }

  // --- Records the steps point at ------------------------------------------
  const eventSlugs = [
    ...new Set(
      input.subjects.flatMap((subject) => [
        ...subject.steps.map((step) => step.event),
        ...subject.claims.flatMap((claim) => (claim.event ? [claim.event] : [])),
        ...subject.roles.flatMap((role) => (role.event ? [role.event] : [])),
      ])
    ),
  ];
  const eventIds = new Map<string, string>();
  for (let start = 0; start < eventSlugs.length; start += 200) {
    const { data } = await supabase
      .from("timeline_events")
      .select("id, slug")
      .eq("community_id", communityId)
      .in("slug", eventSlugs.slice(start, start + 200));
    for (const row of data ?? []) eventIds.set(row.slug, row.id);
  }

  const subjectIds = new Map<string, string>();

  for (const subject of input.subjects) {
    // --- The subject itself ------------------------------------------------
    const { data: existing } = await supabase
      .from("timeline_history_subjects")
      .select("id")
      .eq("community_id", communityId)
      .eq("slug", subject.slug)
      .maybeSingle();
    let subjectId = existing?.id ?? null;
    if (!subjectId) {
      const taughtSource = subject.taught ? sourceIds.get(subject.taught.sourceKey) ?? null : null;
      const { data, error } = await supabase
        .from("timeline_history_subjects")
        .insert({
          community_id: communityId,
          created_by: userId,
          slug: subject.slug,
          title: subject.title,
          summary: subject.summary,
          region: subject.region,
          civilisations: subject.civilisations,
          categories: subject.categories,
          patterns: subject.patterns,
          hero_image: subject.heroImage ?? null,
          // The panel is only written when its named source resolved: the
          // database refuses "what we were taught" without one, and so do we.
          taught: taughtSource ? subject.taught!.taught : null,
          taught_source_id: taughtSource,
          earliest_records: subject.taught?.earliestRecords ?? null,
          evidence_shows: subject.taught?.evidenceShows ?? null,
          what_changed: subject.taught?.whatChanged ?? null,
          why_it_mattered: subject.taught?.whyItMattered ?? null,
          status: "published",
          origin: "seed",
        })
        .select("id")
        .single();
      if (error) {
        result.errors.push(`${subject.slug}: ${error.message}`);
        continue;
      }
      subjectId = data.id;
      result.subjectsAdded += 1;
    }
    subjectIds.set(subject.slug, subjectId);

    // --- The chain ---------------------------------------------------------
    const { data: presentSteps } = await supabase
      .from("timeline_history_subject_events")
      .select("event_id, stage")
      .eq("subject_id", subjectId);
    const stepKey = (eventId: string, stage: string) => `${eventId}|${stage}`;
    const haveSteps = new Set((presentSteps ?? []).map((row) => stepKey(row.event_id, row.stage)));
    const newSteps = [];
    for (const [position, step] of subject.steps.entries()) {
      const eventId = eventIds.get(step.event);
      if (!eventId) {
        result.stepsMissingRecord.push(`${subject.slug} → ${step.event}`);
        continue;
      }
      if (haveSteps.has(stepKey(eventId, step.stage))) continue;
      newSteps.push({
        subject_id: subjectId,
        event_id: eventId,
        stage: step.stage,
        position,
        note: step.note,
        patterns: step.patterns ?? [],
      });
    }
    if (newSteps.length) {
      const { error } = await supabase.from("timeline_history_subject_events").insert(newSteps);
      if (error) result.errors.push(`${subject.slug} steps: ${error.message}`);
      else result.stepsAdded += newSteps.length;
    }

    // --- Keyed children ----------------------------------------------------
    const citationsToWrite: { parent: CitationParent; id: string; citations: SeedHistoryCitation[] }[] = [];

    const insertKeyed = async <Row extends { seed_key: string }>(
      table:
        | "timeline_history_narratives"
        | "timeline_history_claims"
        | "timeline_history_actor_roles"
        | "timeline_history_depictions"
        | "timeline_history_questions",
      rows: { row: Row; citations?: SeedHistoryCitation[] }[],
      parent: CitationParent | null
    ) => {
      if (!rows.length) return;
      const { data: present } = await supabase.from(table).select("seed_key").eq("subject_id", subjectId!);
      const have = new Set((present ?? []).map((row) => row.seed_key));
      const missing = rows.filter(({ row }) => !have.has(row.seed_key));
      if (!missing.length) return;
      const { data, error } = await supabase
        .from(table)
        // The table union makes the row type a union too; each call passes rows of its own table.
        .insert(missing.map(({ row }) => row) as never)
        .select("id, seed_key");
      if (error) {
        result.errors.push(`${subject.slug} ${table}: ${error.message}`);
        return;
      }
      result.rowsAdded += data?.length ?? 0;
      if (!parent) return;
      const byKey = new Map((data ?? []).map((row) => [row.seed_key, row.id]));
      for (const { row, citations } of missing) {
        const id = byKey.get(row.seed_key);
        if (id && citations?.length) citationsToWrite.push({ parent, id, citations });
      }
    };

    await insertKeyed(
      "timeline_history_narratives",
      subject.narratives.map((narrative, position) => ({
        row: {
          subject_id: subjectId!,
          seed_key: narrative.key,
          created_by: userId,
          kind: narrative.kind,
          title: narrative.title,
          summary: narrative.summary,
          author: narrative.author ?? null,
          institution: narrative.institution ?? null,
          published_display: narrative.publishedDisplay ?? null,
          published_year: narrative.publishedYear ?? null,
          original_language: narrative.originalLanguage ?? null,
          context: narrative.context ?? null,
          primary_evidence: narrative.primaryEvidence ?? null,
          supporting_evidence: narrative.supportingEvidence ?? null,
          contradictory_evidence: narrative.contradictoryEvidence ?? null,
          limitations: narrative.limitations ?? null,
          evidence_class: narrative.evidenceClass,
          position,
        },
        citations: narrative.citations,
      })),
      "narrative_id"
    );

    await insertKeyed(
      "timeline_history_claims",
      subject.claims.map((claim, position) => ({
        row: {
          subject_id: subjectId!,
          seed_key: claim.key,
          created_by: userId,
          event_id: claim.event ? eventIds.get(claim.event) ?? null : null,
          statement: claim.statement,
          claim_kind: claim.claimKind,
          evidence_class: claim.evidenceClass,
          reasoning: claim.reasoning,
          contradicting: claim.contradicting ?? null,
          what_would_change: claim.whatWouldChange ?? null,
          position,
        },
        citations: claim.citations,
      })),
      "claim_id"
    );

    await insertKeyed(
      "timeline_history_actor_roles",
      subject.roles.flatMap((role) => {
        const actorId = actorIds.get(role.actor);
        if (!actorId) {
          result.errors.push(`${subject.slug}: no person or institution "${role.actor}"`);
          return [];
        }
        return [
          {
            row: {
              subject_id: subjectId!,
              seed_key: role.key,
              created_by: userId,
              actor_id: actorId,
              event_id: role.event ? eventIds.get(role.event) ?? null : null,
              role: role.role,
              note: role.note,
              evidence_class: role.evidenceClass,
            },
            citations: role.citations,
          },
        ];
      }),
      "actor_role_id"
    );

    await insertKeyed(
      "timeline_history_depictions",
      subject.depictions.map((depiction, position) => ({
        row: {
          subject_id: subjectId!,
          seed_key: depiction.key,
          created_by: userId,
          depicts: depiction.depicts,
          kind: depiction.kind,
          image_url: depiction.imageUrl,
          original_url: null,
          caption: depiction.caption,
          credit: depiction.credit,
          created_display: depiction.createdDisplay,
          created_year: depiction.createdYear ?? null,
          subject_display: depiction.subjectDisplay ?? null,
          subject_year: depiction.subjectYear ?? null,
          artist: depiction.artist ?? null,
          commissioner: depiction.commissioner ?? null,
          country: depiction.country ?? null,
          institution: depiction.institution ?? null,
          source_url: depiction.sourceUrl,
          licence: depiction.licence,
          material: depiction.material ?? null,
          restoration: depiction.restoration ?? null,
          colours: depiction.colours,
          timing: depiction.timing,
          modern_interpretation: depiction.modernInterpretation,
          ai_involved: depiction.aiInvolved,
          identification_status: depiction.identificationStatus,
          cautions: depiction.cautions,
          position,
        },
        citations: depiction.citations,
      })),
      "depiction_id"
    );

    await insertKeyed(
      "timeline_history_questions",
      subject.questions.map((question, position) => ({
        row: {
          subject_id: subjectId!,
          seed_key: question.key,
          created_by: userId,
          question: question.question,
          why_open: question.whyOpen,
          published: question.published,
          position,
        },
      })),
      null
    );

    // --- Citations for the rows written this run ---------------------------
    const citationRows = citationsToWrite.flatMap(({ parent, id, citations }) =>
      citations.flatMap((citation) => {
        const sourceId = sourceIds.get(citation.sourceKey);
        if (!sourceId) {
          result.errors.push(`${subject.slug}: unknown source "${citation.sourceKey}"`);
          return [];
        }
        return [
          {
            community_id: communityId,
            source_id: sourceId,
            narrative_id: parent === "narrative_id" ? id : null,
            claim_id: parent === "claim_id" ? id : null,
            actor_role_id: parent === "actor_role_id" ? id : null,
            depiction_id: parent === "depiction_id" ? id : null,
            relation: citation.relation,
            reference: citation.reference ?? null,
            note: citation.note,
          },
        ];
      })
    );
    // The same source can be cited twice for one row with the same relation
    // only by mistake; the unique index would refuse the batch, so drop repeats.
    const seen = new Set<string>();
    const uniqueCitations = citationRows.filter((row) => {
      const key = `${row.source_id}|${row.narrative_id ?? row.claim_id ?? row.actor_role_id ?? row.depiction_id}|${row.relation}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    if (uniqueCitations.length) {
      const { error } = await supabase.from("timeline_history_citations").insert(uniqueCitations);
      if (error) result.errors.push(`${subject.slug} citations: ${error.message}`);
      else result.citationsAdded += uniqueCitations.length;
    }
  }

  // --- Subject to subject --------------------------------------------------
  for (const link of input.links) {
    const from = subjectIds.get(link.from);
    const to = subjectIds.get(link.to);
    if (!from || !to) continue;
    const sourceId = link.sourceKey ? sourceIds.get(link.sourceKey) ?? null : null;
    if (link.relation === "documented_relationship" && !sourceId) {
      result.errors.push(`${link.from} → ${link.to}: a documented relationship needs a source`);
      continue;
    }
    const { error } = await supabase.from("timeline_history_subject_links").upsert(
      {
        from_subject_id: from,
        to_subject_id: to,
        relation: link.relation,
        pattern: link.pattern ?? null,
        note: link.note,
        source_id: sourceId,
      },
      { onConflict: "from_subject_id,to_subject_id,relation", ignoreDuplicates: true }
    );
    if (error) result.errors.push(`${link.from} → ${link.to}: ${error.message}`);
    else result.linksAdded += 1;
  }

  return result;
}
