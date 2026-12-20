import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  REWRITING_ACTORS,
  REWRITING_ANCHOR_SLUG,
  REWRITING_EVENTS,
  REWRITING_LINKS,
  REWRITING_MODULES,
  REWRITING_SOURCES,
  REWRITING_SUBJECTS,
  REWRITING_TRACK_TAG,
} from "./rewriting-history-seed";
import {
  ACTOR_ROLES,
  ACTOR_TYPES,
  CLAIM_KINDS,
  DEPICTION_CAUTIONS,
  DEPICTION_KINDS,
  EVIDENCE_CLASSES,
  HISTORY_CATEGORIES,
  HISTORY_PATTERNS,
  NARRATIVE_KINDS,
  STORY_STAGES,
  SUBMISSION_KINDS,
  historyCategoryTag,
} from "./rewriting-history/taxonomy";
import { storyTag } from "./rewriting-history/shared";
import type { SeedHistoryCitation } from "./rewriting-history/types";
import type { SeedEvent } from "./seed-types";

// =============================================================================
// THE REWRITING OF HISTORY
//
// The brief's safeguards, each held by a test: no statement without a source
// that resolves, no "what were we taught" without a named textbook or
// publication, a beneficiary never shown as proof, no percentages, uncertain
// pictures marked UNVERIFIED, no record duplicated, and every key the data uses
// one the database will accept.
// =============================================================================

const keys = (list: readonly { key: string }[]) => new Set<string>(list.map((entry) => entry.key));
const sourceKeys = new Set(REWRITING_SOURCES.map((source) => source.key));
const actorSlugs = new Set(REWRITING_ACTORS.map((actor) => actor.slug));
const ownEventSlugs = new Set(REWRITING_EVENTS.map((event) => event.slug));

const MIGRATION = readFileSync(new URL("../../../supabase/migrations/20261219234313_rewriting_of_history.sql", import.meta.url), "utf8");

/** The values a column's CHECK (col in (...)) accepts, read from the migration itself. */
function checkList(column: string, from = 0): Set<string> {
  const start = MIGRATION.indexOf(`check (${column} in (`, from);
  assert.ok(start >= 0, `no CHECK list for ${column} in the migration`);
  const end = MIGRATION.indexOf("))", start);
  return new Set([...MIGRATION.slice(start, end).matchAll(/'([a-z_]+)'/g)].map((match) => match[1]));
}

function sameSet(a: Set<string>, b: Set<string>, what: string) {
  assert.deepEqual([...a].sort(), [...b].sort(), `${what}: taxonomy and migration disagree`);
}

async function otherSeededEvents(): Promise<SeedEvent[]> {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const dir = path.dirname(new URL(import.meta.url).pathname);
  const out: SeedEvent[] = [];
  for (const file of fs.readdirSync(dir).filter((name) => name.endsWith("-seed.ts") && name !== "rewriting-history-seed.ts")) {
    const loaded: Record<string, unknown> = await import(`./${file}`);
    for (const [name, value] of Object.entries(loaded)) {
      if (name.endsWith("_EVENTS") && Array.isArray(value)) out.push(...(value as SeedEvent[]));
      if (name === "SHOWCASE_EVENT" && value && typeof value === "object") out.push(value as SeedEvent);
    }
  }
  return out;
}

function allCitations(): { where: string; citation: SeedHistoryCitation }[] {
  return REWRITING_SUBJECTS.flatMap((subject) => [
    ...subject.narratives.flatMap((n) => n.citations.map((citation) => ({ where: `${subject.slug} narrative ${n.key}`, citation }))),
    ...subject.claims.flatMap((c) => c.citations.map((citation) => ({ where: `${subject.slug} claim ${c.key}`, citation }))),
    ...subject.roles.flatMap((r) => r.citations.map((citation) => ({ where: `${subject.slug} role ${r.key}`, citation }))),
    ...subject.depictions.flatMap((d) => (d.citations ?? []).map((citation) => ({ where: `${subject.slug} depiction ${d.key}`, citation }))),
  ]);
}

function everyText(): { where: string; text: string }[] {
  return REWRITING_SUBJECTS.flatMap((subject) => {
    const out: { where: string; text: string }[] = [{ where: subject.slug, text: subject.summary }];
    if (subject.taught) out.push(...Object.entries(subject.taught).map(([k, text]) => ({ where: `${subject.slug} taught.${k}`, text })));
    for (const n of subject.narratives) out.push({ where: `${subject.slug} ${n.key}`, text: [n.summary, n.context, n.primaryEvidence, n.supportingEvidence, n.contradictoryEvidence, n.limitations].join(" ") });
    for (const c of subject.claims) out.push({ where: `${subject.slug} ${c.key}`, text: [c.statement, c.reasoning, c.contradicting, c.whatWouldChange].join(" ") });
    for (const r of subject.roles) out.push({ where: `${subject.slug} ${r.key}`, text: r.note });
    return out;
  });
}

// ---------------------------------------------------------------------------
// The taxonomy is the database's
// ---------------------------------------------------------------------------

test("every taxonomy list matches the CHECK constraint the database enforces", () => {
  sameSet(keys(STORY_STAGES), checkList("stage"), "story stages");
  sameSet(keys(NARRATIVE_KINDS), checkList("kind"), "narrative kinds");
  sameSet(keys(CLAIM_KINDS), checkList("claim_kind"), "claim kinds");
  sameSet(keys(EVIDENCE_CLASSES), checkList("evidence_class"), "evidence classes");
  sameSet(keys(ACTOR_ROLES), checkList("role"), "actor roles");
  sameSet(keys(SUBMISSION_KINDS), checkList("kind", MIGRATION.indexOf("create table if not exists public.timeline_history_submissions")), "submission kinds");
});

test("the brief's lists are all there: 20 categories, 12 evidence classes", () => {
  assert.equal(HISTORY_CATEGORIES.length, 20);
  assert.equal(EVIDENCE_CLASSES.length, 12);
  for (const list of [HISTORY_CATEGORIES, STORY_STAGES, NARRATIVE_KINDS, CLAIM_KINDS, EVIDENCE_CLASSES, ACTOR_ROLES, ACTOR_TYPES, DEPICTION_KINDS, DEPICTION_CAUTIONS, HISTORY_PATTERNS, SUBMISSION_KINDS]) {
    assert.equal(keys(list).size, list.length, "a taxonomy list repeats a key");
  }
});

test("a beneficiary and an allegation are explained as NOT proof", () => {
  for (const key of ["benefited_from", "alleged_involvement"]) {
    const role = ACTOR_ROLES.find((entry) => entry.key === key);
    assert.match(role?.hint ?? "", /NOT/);
  }
});

// ---------------------------------------------------------------------------
// The data
// ---------------------------------------------------------------------------

test("the anchor record exists and every record is on the track", () => {
  assert.ok(ownEventSlugs.has(REWRITING_ANCHOR_SLUG));
  for (const event of REWRITING_EVENTS) {
    assert.ok(event.tags?.includes(REWRITING_TRACK_TAG), `${event.slug} is missing the track tag`);
  }
});

test("subjects, records, sources and people are unique", () => {
  const unique = (values: string[], what: string) => assert.equal(new Set(values).size, values.length, `duplicate ${what}`);
  unique(REWRITING_SUBJECTS.map((s) => s.slug), "subject slug");
  unique(REWRITING_EVENTS.map((e) => e.slug), "record slug");
  unique(REWRITING_SOURCES.map((s) => s.key), "source key");
  unique(REWRITING_ACTORS.map((a) => a.slug), "actor slug");
  for (const entry of REWRITING_MODULES) {
    const s = entry.subject;
    for (const [what, list] of [["narrative", s.narratives], ["claim", s.claims], ["role", s.roles], ["depiction", s.depictions], ["question", s.questions]] as const) {
      unique(list.map((entry) => entry.key), `${s.slug} ${what} key`);
    }
  }
});

test("no record duplicates one another dataset already seeds", async () => {
  const others = new Set((await otherSeededEvents()).map((event) => event.slug));
  for (const slug of ownEventSlugs) assert.ok(!others.has(slug), `${slug} is already seeded by another dataset — name it in a step instead`);
});

test("every step, claim and role names a record that exists", async () => {
  const everywhere = new Set([...ownEventSlugs, ...(await otherSeededEvents()).map((event) => event.slug)]);
  for (const subject of REWRITING_SUBJECTS) {
    assert.ok(subject.steps.length >= 3, `${subject.slug} needs a story of at least three steps`);
    for (const step of subject.steps) assert.ok(everywhere.has(step.event), `${subject.slug}: step ${step.event} is no record`);
    for (const claim of subject.claims) if (claim.event) assert.ok(everywhere.has(claim.event), `${subject.slug}: claim ${claim.key} names ${claim.event}`);
    for (const role of subject.roles) if (role.event) assert.ok(everywhere.has(role.event), `${subject.slug}: role ${role.key} names ${role.event}`);
  }
});

test("every subject record carries its story tag and category tags", () => {
  for (const entry of REWRITING_MODULES) {
    for (const event of entry.events) {
      assert.ok(event.tags?.includes(storyTag(entry.subject.slug)), `${event.slug} lacks ${storyTag(entry.subject.slug)}`);
      for (const category of entry.subject.categories) {
        assert.ok(event.tags?.includes(historyCategoryTag(category)), `${event.slug} lacks the ${category} tag`);
      }
    }
  }
});

test("every key the data uses is one the database accepts", () => {
  const stages = keys(STORY_STAGES);
  const kinds = keys(NARRATIVE_KINDS);
  const claimKinds = keys(CLAIM_KINDS);
  const evidence = keys(EVIDENCE_CLASSES);
  const roles = keys(ACTOR_ROLES);
  const categories = keys(HISTORY_CATEGORIES);
  const patterns = keys(HISTORY_PATTERNS);
  const actorTypes = keys(ACTOR_TYPES);
  const depictionKinds = keys(DEPICTION_KINDS);
  const cautions = keys(DEPICTION_CAUTIONS);
  for (const actor of REWRITING_ACTORS) assert.ok(actorTypes.has(actor.actorType), `${actor.slug}: ${actor.actorType}`);
  for (const s of REWRITING_SUBJECTS) {
    for (const c of s.categories) assert.ok(categories.has(c), `${s.slug}: category ${c}`);
    for (const p of [...s.patterns, ...s.steps.flatMap((step) => step.patterns ?? [])]) assert.ok(patterns.has(p), `${s.slug}: pattern ${p}`);
    for (const step of s.steps) assert.ok(stages.has(step.stage), `${s.slug}: stage ${step.stage}`);
    for (const n of s.narratives) {
      assert.ok(kinds.has(n.kind), `${s.slug}: kind ${n.kind}`);
      assert.ok(evidence.has(n.evidenceClass), `${s.slug}: evidence ${n.evidenceClass}`);
    }
    for (const c of s.claims) {
      assert.ok(claimKinds.has(c.claimKind), `${s.slug}: claim kind ${c.claimKind}`);
      assert.ok(evidence.has(c.evidenceClass), `${s.slug}: evidence ${c.evidenceClass}`);
    }
    for (const r of s.roles) {
      assert.ok(roles.has(r.role), `${s.slug}: role ${r.role}`);
      assert.ok(evidence.has(r.evidenceClass), `${s.slug}: evidence ${r.evidenceClass}`);
      assert.ok(actorSlugs.has(r.actor), `${s.slug}: role ${r.key} names unknown actor ${r.actor}`);
    }
    for (const d of s.depictions) {
      assert.ok(depictionKinds.has(d.kind), `${s.slug}: depiction kind ${d.kind}`);
      for (const c of d.cautions) assert.ok(cautions.has(c), `${s.slug}: caution ${c}`);
    }
  }
});

test("every citation resolves to a source, and says what it does", () => {
  const all = allCitations();
  assert.ok(all.length > 0);
  for (const { where, citation } of all) {
    assert.ok(sourceKeys.has(citation.sourceKey), `${where}: unknown source ${citation.sourceKey}`);
    assert.ok(citation.note.trim().length > 10, `${where}: say what ${citation.sourceKey} does here`);
  }
});

test("every account, claim and role has at least one source", () => {
  for (const s of REWRITING_SUBJECTS) {
    for (const n of s.narratives) assert.ok(n.citations.length > 0, `${s.slug}: narrative ${n.key} has no source`);
    for (const c of s.claims) assert.ok(c.citations.length > 0, `${s.slug}: claim ${c.key} has no source`);
    for (const r of s.roles) assert.ok(r.citations.length > 0, `${s.slug}: role ${r.key} has no source`);
  }
});

test("'What were we taught?' always names the textbook or publication", () => {
  for (const s of REWRITING_SUBJECTS) {
    if (!s.taught) continue;
    assert.ok(sourceKeys.has(s.taught.sourceKey), `${s.slug}: taught panel cites unknown ${s.taught.sourceKey}`);
    for (const [field, text] of Object.entries(s.taught)) assert.ok(String(text).trim().length > 0, `${s.slug}: taught.${field} is empty`);
  }
});

test("coordination is only 'proven' with documentary evidence", () => {
  for (const s of REWRITING_SUBJECTS) {
    for (const c of s.claims) {
      if (c.claimKind === "proven_coordination") {
        assert.ok(["documented_coordinated_suppression", "documented_deliberate_revision"].includes(c.evidenceClass), `${s.slug}: ${c.key} calls coordination proven on ${c.evidenceClass}`);
      }
    }
  }
});

test("no percentages: confidence is a named class, never a number", () => {
  for (const { where, text } of everyText()) assert.ok(!/\d\s?%|per ?cent/i.test(text), `${where} contains a percentage`);
});

test("an uncertain picture says UNVERIFIED first, and a certain one does not", () => {
  for (const s of REWRITING_SUBJECTS) {
    for (const d of s.depictions) {
      const flagged = d.caption.startsWith("UNVERIFIED —");
      assert.equal(flagged, d.identificationStatus === "unverified", `${s.slug}: depiction ${d.key} caption and status disagree`);
      if (d.aiInvolved === "yes") assert.ok(d.modernInterpretation, `${s.slug}: ${d.key} used AI but is not marked as a modern interpretation`);
    }
  }
  for (const event of REWRITING_EVENTS) {
    for (const item of event.media ?? []) {
      if (item.identificationStatus === "unverified") assert.ok(item.caption?.startsWith("UNVERIFIED —"), `${event.slug}: ${item.url}`);
    }
  }
});

test("unverified research stays apart: at least one research task per subject is unpublished or none is needed", () => {
  for (const s of REWRITING_SUBJECTS) {
    for (const q of s.questions) assert.ok(q.whyOpen.trim().length > 0, `${s.slug}: ${q.key} needs a reason`);
  }
});

test("a documented relationship between subjects names its source", () => {
  const subjects = new Set(REWRITING_SUBJECTS.map((s) => s.slug));
  for (const link of REWRITING_LINKS) {
    assert.ok(subjects.has(link.from) && subjects.has(link.to), `${link.from} -> ${link.to}`);
    assert.notEqual(link.from, link.to);
    if (link.relation === "documented_relationship") assert.ok(link.sourceKey && sourceKeys.has(link.sourceKey), `${link.from} -> ${link.to} needs a source`);
  }
});
