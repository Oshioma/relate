// SHARED PIECES OF HUMAN ORIGINS & EVOLUTION.
//
// The dataset is written in sections (species, fossil discoveries, early
// achievements, migration, disputed claims), one file each, assembled in
// ../human-origins-seed.ts. What the sections must agree on — the tracks, the
// lanes, how a deep-time claim is written — lives here so the agreement is a
// type, not a habit.
//
// THE CONVENTIONS, ONCE.
//
//   * Every figure is "years ago" counted from 1950 (BP), converted by ka()
//     and ma() — never hand-subtracted into a BCE year.
//   * A species' main claim spans its earliest to latest known fossil and is
//     labelled SPECIES_RANGE_DATED, so the explorer can draw its duration bar.
//   * Every claim says what it rests on (evidenceKind: fossil, genetic,
//     archaeological, geological, oral_religious) and where scientific opinion
//     stands (evidenceStrength: well established … discredited). Neither is a
//     score; both are labels a reader can filter by.
//   * Reconstructions are pictures OF AN IDEA. Every one is marked
//     shows: "reconstruction" and its caption says what is evidence (the
//     skull's shape) and what is the artist's choice (skin, hair, eyes).

import type { SeedClaim, SeedCitation, SeedEvent, SeedEventLink, SeedSource, SeedTrack } from "../seed-types";
import { astronomicalFromYearsAgo, BP_REFERENCE_YEAR } from "../time";
import type {
  DiscoveryProfile,
  MigrationProfile,
  MilestoneProfile,
  SpecimenProfile,
  SpeciesProfile,
} from "./profile";
import { SPECIES_RANGE_DATED } from "./profile";

export { commonsPicture } from "../moors-origins/shared";

export const HUMAN_ORIGINS_TRACK: SeedTrack = {
  name: "Human Origins & Evolution",
  slug: "human-origins-evolution",
  kind: "theme",
  color: "#8a6b2f",
};

export const HUMAN_MIGRATION_TRACK: SeedTrack = {
  name: "Human Migration",
  slug: "human-migration",
  kind: "theme",
  color: "#2f7fa8",
};

/** The records the staff offer checks for: if present, that part has been taken. */
export const HUMAN_ORIGINS_ANCHOR_SLUG = "species-sahelanthropus-tchadensis";
export const HUMAN_MIGRATION_ANCHOR_SLUG = "migration-pacific-islands";

/** The category every record is filed under (taxonomy.ts). */
export const HUMAN_ORIGINS_CATEGORY = "human_origins";

/** The subcategories asked for, each also a tag so "Show on its own" can open it. */
export const HUMAN_ORIGINS_LANES = {
  ancestors: "Early human ancestors",
  australopiths: "Australopithecines",
  earlyHomo: "Early Homo species",
  archaic: "Archaic humans",
  modern: "Modern humans",
  discoveries: "Archaeological discoveries",
  migration: "Human migration",
  technology: "Early technology",
  disputed: "Disputed discoveries and alternative hypotheses",
} as const;

export type HumanOriginsLane = keyof typeof HUMAN_ORIGINS_LANES;

export const HUMAN_ORIGINS_TRACK_TAG = "human-origins-evolution";

export function laneTag(lane: HumanOriginsLane): string {
  return `human origins: ${HUMAN_ORIGINS_LANES[lane].toLowerCase()}`;
}

export function laneTags(lane: HumanOriginsLane, ...own: string[]): string[] {
  return [HUMAN_ORIGINS_TRACK_TAG, laneTag(lane), ...own];
}

/** Thousands of years ago (BP) → astronomical year. */
export const ka = (thousands: number): number => astronomicalFromYearsAgo(thousands * 1000);
/** Millions of years ago (BP) → astronomical year. */
export const ma = (millions: number): number => astronomicalFromYearsAgo(millions * 1_000_000);

export type Section = {
  sources: SeedSource[];
  events: SeedEvent[];
  links?: SeedEventLink[];
};

// ---------------------------------------------------------------------------
// Claims
// ---------------------------------------------------------------------------

type ClaimInput = {
  sourceKey: string | null;
  citations?: SeedCitation[];
  /** Years ago (BP). For a point claim, give only `from`. */
  from: number;
  to?: number;
  /** Runs to the present (Homo sapiens). */
  ongoing?: boolean;
  /** The figure as the source states it. Must be unique within the record. */
  text: string;
  method: string;
  evidence: string;
  notes?: string;
  chronology?: string;
  strength: "well_established" | "widely_accepted" | "under_debate" | "preliminary" | "speculative" | "discredited";
  /** What the evidence is; "fossil" when not said (most claims date bones). */
  kind?: "fossil" | "genetic" | "archaeological" | "geological" | "oral_religious";
  whatIsDated?: string;
  /** ± tolerance in years, where the source gives one. */
  plusMinus?: number;
};

/** The unit and decimals a years-ago figure is naturally written in. */
function unitFor(yearsAgo: number): { datePrecision: string; precisionDecimals: number } {
  if (yearsAgo >= 1_000_000) {
    const millions = yearsAgo / 1_000_000;
    const decimals = Number.isInteger(millions) ? 0 : Number.isInteger(millions * 10) ? 1 : Number.isInteger(millions * 100) ? 2 : 3;
    return { datePrecision: "million_years", precisionDecimals: decimals };
  }
  const thousands = yearsAgo / 1000;
  const decimals = Number.isInteger(thousands) ? 0 : 1;
  return { datePrecision: "thousand_years", precisionDecimals: decimals };
}

/** A deep-time claim, counted back from 1950, written the one way. */
export function claim(input: ClaimInput): SeedClaim {
  const unit = unitFor(input.from);
  return {
    sourceKey: input.sourceKey,
    citations: input.citations,
    startYear: astronomicalFromYearsAgo(input.from),
    ...(input.to !== undefined && !input.ongoing ? { endYear: astronomicalFromYearsAgo(input.to) } : {}),
    ...(input.ongoing ? { isOngoing: true } : {}),
    ...(input.plusMinus ? { uncertaintyPlus: input.plusMinus, uncertaintyMinus: input.plusMinus } : {}),
    datePrecision: unit.datePrecision,
    precisionDecimals: unit.precisionDecimals,
    isApproximate: true,
    originalDateText: input.text,
    datingMethod: input.method,
    chronology: input.chronology ?? "conventional",
    evidence: input.evidence,
    notes: input.notes,
    dateConvention: "before_present",
    conventionReferenceYear: BP_REFERENCE_YEAR,
    whatIsDated: input.whatIsDated,
    evidenceStrength: input.strength,
    evidenceKind: input.kind ?? "fossil",
  };
}

/** A calendar-year claim (a modern discovery, or a CE/BCE date). */
export function yearClaim(input: {
  sourceKey: string | null;
  citations?: SeedCitation[];
  year: number;
  endYear?: number;
  text: string;
  evidence: string;
  notes?: string;
  method?: string;
  kind?: NonNullable<ClaimInput["kind"]>;
  strength?: ClaimInput["strength"];
  whatIsDated?: string;
  /** A CLAIM_VIEWPOINTS key; "historical" by default. */
  chronology?: string;
}): SeedClaim {
  return {
    sourceKey: input.sourceKey,
    citations: input.citations,
    startYear: input.year,
    ...(input.endYear !== undefined ? { endYear: input.endYear } : {}),
    datePrecision: "year",
    isApproximate: false,
    originalDateText: input.text,
    datingMethod: input.method ?? "historical_record",
    chronology: input.chronology ?? "historical",
    evidence: input.evidence,
    notes: input.notes,
    whatIsDated: input.whatIsDated ?? "The modern discovery",
    evidenceStrength: input.strength ?? "well_established",
    evidenceKind: input.kind ?? "archaeological",
  };
}

// ---------------------------------------------------------------------------
// Records
// ---------------------------------------------------------------------------

type CommonRecord = {
  slug: string;
  title: string;
  summary: string;
  /** The adult explanation. */
  description: string;
  lane: HumanOriginsLane;
  tags?: string[];
  eventType?: string;
  eventTypeNote?: string;
  locationName?: string;
  lat?: number;
  lng?: number;
  claims: SeedClaim[];
  people?: string[];
};

function baseEvent(record: CommonRecord): Omit<SeedEvent, "profile"> {
  return {
    slug: record.slug,
    title: record.title,
    summary: record.summary,
    description: record.description,
    category: HUMAN_ORIGINS_CATEGORY,
    subcategory: HUMAN_ORIGINS_LANES[record.lane],
    eventType: record.eventType ?? "mainstream",
    eventTypeNote: record.eventTypeNote ?? null,
    tags: laneTags(record.lane, ...(record.tags ?? [])),
    people: record.people ?? [],
    civilisations: [],
    locationName: record.locationName ?? null,
    lat: record.lat ?? null,
    lng: record.lng ?? null,
    claims: record.claims,
  };
}

export function speciesRecord(record: CommonRecord & { profile: SpeciesProfile }): SeedEvent {
  const hasRange = record.claims.some((c) => c.whatIsDated === SPECIES_RANGE_DATED);
  if (!hasRange) throw new Error(`${record.slug}: a species needs a claim dated as SPECIES_RANGE_DATED`);
  return {
    ...baseEvent({ ...record, people: [record.profile.scientificName, ...record.profile.commonNames] }),
    profile: { kind: "species", data: record.profile as unknown as Record<string, unknown> },
  };
}

export function specimenRecord(record: CommonRecord & { profile: SpecimenProfile }): SeedEvent {
  return {
    ...baseEvent({ ...record, lat: record.lat ?? record.profile.lat, lng: record.lng ?? record.profile.lng }),
    profile: { kind: "specimen", data: record.profile as unknown as Record<string, unknown> },
  };
}

export function discoveryRecord(record: CommonRecord & { profile: DiscoveryProfile }): SeedEvent {
  return {
    ...baseEvent({ ...record, lat: record.lat ?? record.profile.lat, lng: record.lng ?? record.profile.lng }),
    profile: { kind: "discovery", data: record.profile as unknown as Record<string, unknown> },
  };
}

export function milestoneRecord(record: CommonRecord & { profile: MilestoneProfile }): SeedEvent {
  return { ...baseEvent(record), profile: { kind: "milestone", data: record.profile as unknown as Record<string, unknown> } };
}

export function migrationRecord(record: CommonRecord & { profile: MigrationProfile }): SeedEvent {
  return { ...baseEvent(record), profile: { kind: "migration", data: record.profile as unknown as Record<string, unknown> } };
}

/** The range claim every species carries. */
export function rangeClaim(input: Omit<ClaimInput, "whatIsDated" | "kind"> & { kind?: ClaimInput["kind"] }): SeedClaim {
  return claim({ ...input, kind: input.kind ?? "fossil", whatIsDated: SPECIES_RANGE_DATED });
}
