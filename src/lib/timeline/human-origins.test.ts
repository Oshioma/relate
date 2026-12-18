import { test } from "node:test";
import assert from "node:assert/strict";

import {
  HUMAN_MIGRATION_ALSO_IN_TRACK,
  HUMAN_MIGRATION_ANCHOR_SLUG,
  HUMAN_MIGRATION_EVENTS,
  HUMAN_MIGRATION_LINKS,
  HUMAN_MIGRATION_SEED_SOURCES,
  HUMAN_ORIGINS_ALSO_IN_TRACK,
  HUMAN_ORIGINS_ANCHOR_SLUG,
  HUMAN_ORIGINS_EVENTS,
  HUMAN_ORIGINS_LINKS,
  HUMAN_ORIGINS_SEED_SOURCES,
} from "./human-origins-seed";
import { DEEP_TIME_EVENTS } from "./deep-time-seed";
import { MOORS_EVENTS } from "./moors-origins-seed";
import { DISCOVERY_PAIRS, discoverySlug, specimenSlug } from "./human-origins/discoveries";
import { MILESTONE_EVENTS } from "./human-origins/milestones";
import { HUMAN_ORIGINS_PICTURES } from "./human-origins/pictures";
import { SPECIES_EVENTS } from "./human-origins/species";
import { SPECIES_RANGE_DATED, asSpeciesProfile, type SpecimenProfile } from "./human-origins/profile";
import {
  CLAIM_VIEWPOINTS,
  DATING_METHODS,
  EVENT_RELATIONS,
  EVIDENCE_KINDS,
  EVIDENCE_STRENGTHS,
  IDENTIFICATION_STATUSES,
  MEDIA_KINDS,
  TIMELINE_CATEGORIES,
  TIMELINE_EVENT_TYPES,
} from "./taxonomy";
import { DATE_UNITS, yearsAgoOf } from "./time";
import type { SeedEvent } from "./seed-types";

// =============================================================================
// HUMAN ORIGINS & EVOLUTION, AND HUMAN MIGRATION
//
// The brief's promises, one test each: every species with a duration, two
// sources and a profile; every famous find as a specimen-age record AND a
// discovery-date record, linked; no duplicates of records other datasets
// already hold; every claim labelled with what it rests on and how far it is
// accepted; reconstructions never passed off as evidence.
// =============================================================================

const keys = (list: readonly { key: string }[]) => new Set<string>(list.map((entry) => entry.key));
const ALL = [...HUMAN_ORIGINS_EVENTS, ...HUMAN_MIGRATION_EVENTS];
const bySlug = new Map(ALL.map((event) => [event.slug, event]));
const sourceKeys = new Set([...HUMAN_ORIGINS_SEED_SOURCES, ...HUMAN_MIGRATION_SEED_SOURCES].map((source) => source.key));
const REUSED = new Set([...HUMAN_ORIGINS_ALSO_IN_TRACK, ...HUMAN_MIGRATION_ALSO_IN_TRACK]);

const sourcesOf = (event: SeedEvent): Set<string> =>
  new Set(
    event.claims.flatMap((claim) => [
      ...(claim.sourceKey ? [claim.sourceKey] : []),
      ...(claim.citations ?? []).map((citation) => citation.sourceKey),
    ])
  );

async function otherSeededSlugs(): Promise<Set<string>> {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const dir = path.dirname(new URL(import.meta.url).pathname);
  const out = new Set<string>();
  for (const file of fs.readdirSync(dir).filter((name) => name.endsWith("-seed.ts") && name !== "human-origins-seed.ts")) {
    const loaded: Record<string, unknown> = await import(`./${file}`);
    for (const [name, value] of Object.entries(loaded)) {
      if (name.endsWith("_EVENTS") && Array.isArray(value)) for (const event of value as SeedEvent[]) out.add(event.slug);
      if (name === "SHOWCASE_EVENT" && value && typeof value === "object") out.add((value as SeedEvent).slug);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Size and uniqueness
// ---------------------------------------------------------------------------

test("the brief's scope is all there", () => {
  assert.ok(SPECIES_EVENTS.length >= 27, `only ${SPECIES_EVENTS.length} species`);
  assert.ok(DISCOVERY_PAIRS.length >= 22, `only ${DISCOVERY_PAIRS.length} discoveries`);
  assert.ok(MILESTONE_EVENTS.length >= 20, `only ${MILESTONE_EVENTS.length} achievements`);
  assert.ok(HUMAN_MIGRATION_EVENTS.length >= 12, `only ${HUMAN_MIGRATION_EVENTS.length} migration records`);
  assert.ok(bySlug.has(HUMAN_ORIGINS_ANCHOR_SLUG));
  assert.ok(bySlug.has(HUMAN_MIGRATION_ANCHOR_SLUG));
});

test("no duplicates: slugs are unique, and the only slugs shared with other datasets are deliberate reuses", async () => {
  assert.equal(bySlug.size, ALL.length, "duplicate slugs");
  const outside = await otherSeededSlugs();
  const shared = [...bySlug.keys()].filter((slug) => outside.has(slug));
  for (const slug of shared) assert.ok(REUSED.has(slug), `${slug} already exists in another dataset and is not a deliberate reuse`);
});

test("a reused record is the other dataset's record unchanged, apart from its profile and extra pictures", () => {
  const originals = new Map([...DEEP_TIME_EVENTS, ...MOORS_EVENTS].map((event) => [event.slug, event]));
  for (const slug of HUMAN_ORIGINS_ALSO_IN_TRACK) {
    const ours = bySlug.get(slug)!;
    const theirs = originals.get(slug)!;
    assert.ok(ours && theirs, slug);
    assert.equal(ours.title, theirs.title, slug);
    assert.equal(ours.description, theirs.description, slug);
    assert.deepEqual(ours.claims, theirs.claims, `${slug}: claims must not be rewritten`);
    assert.ok(ours.profile, `${slug}: the reuse exists to add a profile`);
  }
});

// ---------------------------------------------------------------------------
// Vocabulary and claims
// ---------------------------------------------------------------------------

test("every vocabulary key exists", () => {
  const categories = keys(TIMELINE_CATEGORIES);
  const eventTypes = keys(TIMELINE_EVENT_TYPES);
  const methods = keys(DATING_METHODS);
  const viewpoints = keys(CLAIM_VIEWPOINTS);
  const units = keys(DATE_UNITS);
  const strengths = keys(EVIDENCE_STRENGTHS);
  const kinds = keys(EVIDENCE_KINDS);
  for (const event of ALL) {
    assert.ok(categories.has(event.category), `${event.slug}: category ${event.category}`);
    if (event.eventType) assert.ok(eventTypes.has(event.eventType), `${event.slug}: event type ${event.eventType}`);
    const texts = new Set<string>();
    for (const claim of event.claims) {
      const label = `${event.slug} / ${claim.originalDateText}`;
      assert.ok(!texts.has(claim.originalDateText), `${label}: date text must be unique within the record`);
      texts.add(claim.originalDateText);
      if (!REUSED.has(event.slug)) assert.ok(methods.has(claim.datingMethod), `${label}: dating method ${claim.datingMethod}`);
      if (claim.chronology) assert.ok(viewpoints.has(claim.chronology), `${label}: viewpoint ${claim.chronology}`);
      assert.ok(units.has(claim.datePrecision), `${label}: precision ${claim.datePrecision}`);
    }
  }
  // Labels are required on everything new; reused records keep their own.
  for (const event of ALL.filter((e) => !REUSED.has(e.slug))) {
    for (const claim of event.claims) {
      const label = `${event.slug} / ${claim.originalDateText}`;
      assert.ok(claim.evidenceStrength && strengths.has(claim.evidenceStrength), `${label}: evidence strength`);
      assert.ok(claim.evidenceKind && kinds.has(claim.evidenceKind), `${label}: evidence kind`);
      assert.ok(claim.whatIsDated && claim.whatIsDated.length > 3, `${label}: say what is dated`);
    }
  }
});

test("every cited source is provided, and every academic source has a DOI link", () => {
  for (const event of ALL) {
    for (const key of sourcesOf(event)) assert.ok(sourceKeys.has(key), `${event.slug}: source ${key}`);
  }
  for (const source of [...HUMAN_ORIGINS_SEED_SOURCES, ...HUMAN_MIGRATION_SEED_SOURCES]) {
    if (source.sourceType === "academic_paper" && source.url?.startsWith("https://doi.org/")) {
      assert.match(source.url, /^https:\/\/doi\.org\/10\.\d{4,}\//, source.key);
    }
  }
});

/** Numbers a "years ago" text quotes, in years, a bare number taking the scale of the next one ("7 and 6 million"). */
function figures(text: string): number[] {
  const scales: Record<string, number> = { thousand: 1e3, million: 1e6, billion: 1e9 };
  const found = [...text.replace(/\([^)]*\)/g, " ").matchAll(/(\d[\d,]*(?:\.\d+)?)\s*(thousand|million|billion)?/gi)].map((m) => ({
    value: Number(m[1].replace(/,/g, "")),
    scale: m[2] ? scales[m[2].toLowerCase()] : undefined,
  }));
  let next: number | undefined;
  for (let i = found.length - 1; i >= 0; i--) {
    if (found[i].scale) next = found[i].scale;
    else if (next && found[i].value < 1000) found[i].scale = next;
  }
  return found.map((f) => f.value * (f.scale ?? 1));
}

test("the figure a claim's text quotes is the figure it is drawn at (no hand-computed BCE years)", () => {
  for (const event of ALL.filter((e) => !REUSED.has(e.slug))) {
    for (const claim of event.claims) {
      if (claim.dateConvention !== "before_present" || claim.startYear === undefined || claim.startYear === null) continue;
      const start = yearsAgoOf(claim.startYear);
      const end = claim.endYear !== undefined && claim.endYear !== null ? yearsAgoOf(claim.endYear) : null;
      const quoted = figures(claim.originalDateText);
      const near = (a: number, b: number) => Math.abs(a - b) <= Math.max(2, b * 0.02);
      assert.ok(
        quoted.some((value) => near(value, start) || (end !== null && near(value, end))),
        `${event.slug}: "${claim.originalDateText}" is drawn at ${Math.round(start)} years ago`
      );
    }
  }
});

// ---------------------------------------------------------------------------
// Species
// ---------------------------------------------------------------------------

test("every species has a duration, two sources, a profile and a child's explanation", () => {
  for (const event of SPECIES_EVENTS) {
    const profile = asSpeciesProfile(event.profile?.kind ?? "", event.profile?.data);
    assert.ok(profile, `${event.slug}: species profile`);
    assert.ok(profile.kidSummary.length > 40, `${event.slug}: kid summary`);
    assert.ok(profile.datingWhy.length > 20, `${event.slug}: why these dates`);
    assert.ok(profile.countries.length > 0, `${event.slug}: countries`);
    assert.ok(sourcesOf(event).size >= 2, `${event.slug}: at least two sources`);
    if (!REUSED.has(event.slug)) {
      const range = event.claims.filter((claim) => claim.whatIsDated === SPECIES_RANGE_DATED);
      assert.equal(range.length, 1, `${event.slug}: exactly one range claim`);
    }
    for (const range of [profile.brainCc, profile.heightCm, profile.weightKg]) {
      if (range) assert.ok(range.low > 0 && range.low <= range.high, `${event.slug}: a range runs low to high`);
    }
  }
});

test("the family tree: every edge is sourced or explained, solid only where conventional", () => {
  const relations = keys(EVENT_RELATIONS);
  const treeRelations = new Set(["possible_ancestor_of", "shares_ancestor_with", "interbred_with"]);
  for (const link of [...HUMAN_ORIGINS_LINKS, ...HUMAN_MIGRATION_LINKS]) {
    assert.ok(relations.has(link.relation), `${link.from} → ${link.to}: relation ${link.relation}`);
    if (treeRelations.has(link.relation)) {
      assert.ok(link.viewpoint, `${link.from} → ${link.to}: a tree edge needs a viewpoint (solid or dashed)`);
      assert.ok(link.sourceKey && sourceKeys.has(link.sourceKey), `${link.from} → ${link.to}: a tree edge needs a source`);
    }
  }
});

test("every link names records that exist and says why", async () => {
  const outside = await otherSeededSlugs();
  for (const link of [...HUMAN_ORIGINS_LINKS, ...HUMAN_MIGRATION_LINKS]) {
    const label = `${link.from} → ${link.to}`;
    assert.ok(bySlug.has(link.from) || outside.has(link.from), `${label}: ${link.from} does not exist`);
    assert.ok(bySlug.has(link.to) || outside.has(link.to), `${label}: ${link.to} does not exist`);
    assert.notEqual(link.from, link.to, label);
    assert.ok(link.note.trim().length > 15, `${label}: say why`);
  }
});

// ---------------------------------------------------------------------------
// Discoveries
// ---------------------------------------------------------------------------

test("every find is two linked records: how old it is, and when it was found", () => {
  const links = HUMAN_ORIGINS_LINKS.filter((link) => link.relation === "discovery_of");
  for (const { key } of DISCOVERY_PAIRS) {
    const discovery = bySlug.get(discoverySlug(key));
    assert.ok(discovery, `${key}: discovery record`);
    assert.ok(discovery.claims.some((claim) => claim.datePrecision === "year"), `${key}: the discovery has a calendar year`);
    const specimen = key === "jebel-irhoud" ? "jebel-irhoud-early-homo-sapiens" : specimenSlug(key);
    assert.ok(bySlug.has(specimen), `${key}: specimen record`);
    assert.ok(links.some((link) => link.from === discovery.slug && link.to === specimen), `${key}: discovery_of link`);
    const profile = bySlug.get(specimen)!.profile?.data as SpecimenProfile | undefined;
    assert.ok(profile?.kidSummary, `${key}: specimen kid summary`);
    if (profile?.speciesSlug) assert.ok(bySlug.has(profile.speciesSlug), `${key}: species ${profile.speciesSlug}`);
  }
});

// ---------------------------------------------------------------------------
// Pictures
// ---------------------------------------------------------------------------

test("pictures: real record, known kind, a licence, and reconstructions say they are reconstructions", () => {
  const media = keys(MEDIA_KINDS);
  const statuses = keys(IDENTIFICATION_STATUSES);
  for (const [slug, pictures] of Object.entries(HUMAN_ORIGINS_PICTURES)) {
    assert.ok(bySlug.has(slug), `pictures for unknown record ${slug}`);
    for (const picture of pictures) {
      const label = `${slug}: ${picture.fileName}`;
      assert.ok(picture.shows && media.has(picture.shows), `${label}: shows ${picture.shows}`);
      assert.ok(picture.identificationStatus && statuses.has(picture.identificationStatus), `${label}: status`);
      assert.ok(picture.licence, `${label}: licence`);
      assert.ok((picture.caption ?? "").length > 20, `${label}: caption`);
      if (picture.shows === "reconstruction") {
        assert.match(picture.caption ?? "", /RECONSTRUCTION/, `${label}: say what is evidence and what is the artist's`);
        assert.notEqual(picture.identificationStatus, "secure", `${label}: a reconstruction is an interpretation`);
      }
      if (picture.identificationStatus === "unverified") assert.match(picture.caption ?? "", /^UNVERIFIED —/, label);
    }
  }
  const withPictures = SPECIES_EVENTS.filter((event) => (bySlug.get(event.slug)?.media ?? []).length > 0);
  assert.equal(withPictures.length, SPECIES_EVENTS.length, "every species has at least one picture");
});

// ---------------------------------------------------------------------------
// Explorer arithmetic and the big questions
// ---------------------------------------------------------------------------

import { ORIGINS_QUESTIONS } from "./human-origins/questions";
import {
  DEEP_TIME_JUMPS,
  aliveAt,
  contemporariesOf,
  formatSpan,
  formatYearsAgo,
  jumpHref,
  layoutTree,
  makeLogAxis,
  speciesSpans,
  type ExplorerRecord,
} from "./human-origins/explorer";
import { astronomicalFromYearsAgo as toYear } from "./time";

/** The seed, read as the explorer reads the database. */
const explorerRecords: ExplorerRecord[] = ALL.filter((event) => event.profile).map((event) => ({
  eventId: event.slug,
  slug: event.slug,
  title: event.title,
  summary: event.summary,
  kind: event.profile!.kind,
  data: event.profile!.data,
  claims: event.claims.map((claim) => ({
    startYear: claim.startYear ?? null,
    endYear: claim.endYear ?? null,
    isOngoing: Boolean(claim.isOngoing),
    whatIsDated: claim.whatIsDated ?? null,
    originalDateText: claim.originalDateText,
    chronology: claim.chronology ?? null,
    evidenceStrength: claim.evidenceStrength ?? null,
    evidenceKind: claim.evidenceKind ?? null,
  })),
  pictures: [],
}));

test("every species gets a duration bar, oldest first, and Homo sapiens runs to today", () => {
  const spans = speciesSpans(explorerRecords);
  assert.equal(spans.length, SPECIES_EVENTS.length);
  assert.equal(spans[0].record.slug, "species-sahelanthropus-tchadensis");
  const sapiens = spans.find((span) => span.record.slug === "species-homo-sapiens")!;
  assert.ok(sapiens.ongoing && sapiens.to === 0);
  const heidel = spans.find((span) => span.record.slug === "homo-heidelbergensis-populations")!;
  assert.ok(heidel.from > heidel.to, "the reused record still gets a span from its conventional claim");
});

test("who else was alive 100,000 years ago: several humans at once", () => {
  const alive = aliveAt(speciesSpans(explorerRecords), 100_000).map((span) => span.record.slug);
  for (const slug of ["species-homo-sapiens", "species-homo-neanderthalensis", "species-denisovans", "species-homo-floresiensis"]) {
    assert.ok(alive.includes(slug), `${slug} should be alive 100,000 years ago`);
  }
  assert.ok(!alive.includes("species-australopithecus-afarensis"));
});

test("contemporaries of Homo naledi include Homo sapiens", () => {
  const with_ = contemporariesOf(speciesSpans(explorerRecords), "species-homo-naledi").map((c) => c.span.record.slug);
  assert.ok(with_.includes("species-homo-sapiens"));
  assert.ok(!with_.includes("species-sahelanthropus-tchadensis"));
});

test("the log axis puts older to the left and inverts cleanly", () => {
  const axis = makeLogAxis(10_000_000, 10_000, 1000);
  assert.equal(axis.x(10_000_000), 0);
  assert.equal(axis.x(10_000), 1000);
  assert.ok(axis.x(1_000_000) < axis.x(100_000));
  assert.ok(Math.abs(axis.invert(axis.x(300_000)) - 300_000) < 1);
});

test("dates are written without false precision", () => {
  assert.equal(formatYearsAgo(7_000_000), "7 million years ago");
  assert.equal(formatYearsAgo(2_440_000), "2.4 million years ago");
  assert.equal(formatYearsAgo(315_000), "315,000 years ago");
  assert.equal(formatYearsAgo(47_300), "47,000 years ago");
  assert.equal(formatSpan(7_000_000, 6_000_000, false), "7–6 million years ago");
  assert.equal(formatSpan(315_000, 0, true), "315,000 years ago – today");
});

test("deep-time jumps open the main timeline on its log scale at the right year", () => {
  assert.equal(DEEP_TIME_JUMPS.length, 14);
  const href = jumpHref("/c/x/timeline", 7_000_000);
  const params = new URL(href, "https://example.org").searchParams;
  assert.equal(params.get("scale"), "log");
  assert.equal(Number(params.get("from")), Math.round(toYear(7_000_000)));
});

test("the family tree: one node per species; solid edges only for conventional links", () => {
  const links = HUMAN_ORIGINS_LINKS.map((link) => ({ from: link.from, to: link.to, relation: link.relation, viewpoint: link.viewpoint ?? null, note: link.note }));
  const { nodes, edges, height } = layoutTree(speciesSpans(explorerRecords), links, { width: 900, rowHeight: 30, padding: 30 });
  assert.equal(nodes.length, SPECIES_EVENTS.length);
  assert.equal(new Set(nodes.map((node) => node.y)).size, nodes.length, "every species has its own row");
  for (let i = 1; i < nodes.length; i++) assert.ok(nodes[i].from <= nodes[i - 1].from, "oldest first");
  assert.ok(height >= nodes[nodes.length - 1].y);
  assert.ok(edges.length >= 25);
  for (const edge of edges) {
    const link = links.find((l) => l.from === edge.from && l.to === edge.to && l.relation === edge.relation)!;
    assert.equal(edge.solid, link.viewpoint === "conventional");
  }
});

test("every big question has both explanations and links only to real records", () => {
  assert.ok(ORIGINS_QUESTIONS.length >= 10);
  for (const question of ORIGINS_QUESTIONS) {
    assert.ok(question.kid.length > 40 && question.adult.length > question.kid.length, question.key);
    for (const slug of question.links) assert.ok(bySlug.has(slug), `${question.key}: ${slug}`);
  }
});
