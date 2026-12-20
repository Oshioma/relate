// THE SHAPE OF A HUMAN ORIGINS PROFILE.
//
// Stored in timeline_event_profiles.data (jsonb), one row per record. It holds
// the structured detail that prose cannot be compared by — brain size, height,
// diet, where the fossils were found — so the explorer can draw duration bars,
// line species up side by side and build the family tree.
//
// TWO RULES.
//
//   1. NO DATES HERE. Earliest and latest known dates are date claims, with a
//      source, a dating method and "Why this date?" text, exactly like every
//      other record on the timeline. The explorer reads them from the claims.
//
//   2. UNKNOWN IS OMITTED, NEVER GUESSED. A missing brainCc means nobody has a
//      skull to measure, and the interface says "Unknown". Filling a gap with
//      a plausible number would be the most persuasive kind of wrong.
//
// Pure data and pure functions: imported by server code, the explorer, and
// node tests alike.

/** A measured or estimated span, low to high, in the stated unit. */
export type ProfileRange = { low: number; high: number; note?: string };

export type SpeciesProfile = {
  scientificName: string;
  /** Nicknames and common names; empty when there are none. */
  commonNames: string[];
  /**
   * Is the species itself generally recognised? "debated" means specialists
   * argue in print over whether these fossils are a separate species at all.
   */
  taxonStatus: "accepted" | "debated";
  taxonNote?: string;
  /** Plain-words description of where they lived. */
  geography: string;
  /** Modern countries with fossils (or, where stated, with genetic traces). */
  countries: string[];
  /** Where the type specimen (or the first key fossil) was found. */
  typeSite?: { name: string; country: string; lat?: number; lng?: number };
  discoveryYear?: number;
  discoveredBy?: string;
  physical: string;
  heightCm?: ProfileRange;
  weightKg?: ProfileRange;
  brainCc?: ProfileRange;
  diet: string;
  locomotion: string;
  tools: string;
  behaviour: string;
  specimens: string[];
  ancestorsDescendants: string;
  datingWhy: string;
  datingMethods: string[];
  disagreements: string;
  unknowns: string;
  /** For an eight-year-old: two or three short sentences. */
  kidSummary: string;
  /**
   * Placement in the family tree: a column (left to right) and a group colour.
   * Presentation only — the RELATIONSHIPS are links in timeline_event_links,
   * each with a source and a viewpoint.
   */
  tree: { column: number; group: SpeciesGroup };
};

export const SPECIES_GROUPS = {
  earliest: { label: "Earliest possible hominins", color: "#8c6d46" },
  australopith: { label: "Australopithecines", color: "#b0793a" },
  paranthropus: { label: "Robust australopithecines (Paranthropus)", color: "#7d8f3a" },
  early_homo: { label: "Early Homo", color: "#3f7f8c" },
  archaic: { label: "Archaic humans", color: "#5b62a8" },
  modern: { label: "Modern humans", color: "#a8456b" },
} as const;

export type SpeciesGroup = keyof typeof SPECIES_GROUPS;

export type SpecimenProfile = {
  /** The catalogue number — "AL 288-1", "KNM-WT 15000". */
  specimenId?: string;
  nickname?: string;
  /** Slug of the species record it is assigned to, if any. */
  speciesSlug?: string;
  site: string;
  country: string;
  lat?: number;
  lng?: number;
  whatWasFound: string;
  heldAt?: string;
  /** Slug of the record for its modern discovery. */
  discoverySlug?: string;
  kidSummary: string;
};

export type DiscoveryProfile = {
  year: number;
  discoverers: string;
  site: string;
  country: string;
  lat?: number;
  lng?: number;
  story: string;
  /** Slug of the record for how old the find is. */
  specimenSlug?: string;
  kidSummary: string;
};

export type MilestoneProfile = {
  topic: string;
  kidSummary: string;
};

export type MigrationProfile = {
  region: string;
  kidSummary: string;
};

export type ProfileKind = "species" | "specimen" | "discovery" | "milestone" | "migration";

export type ProfileByKind = {
  species: SpeciesProfile;
  specimen: SpecimenProfile;
  discovery: DiscoveryProfile;
  milestone: MilestoneProfile;
  migration: MigrationProfile;
};

/** What every species' main range claim says it dates, so the explorer can find it. */
export const SPECIES_RANGE_DATED = "Known range of the species, earliest to latest fossil";

/** Narrow a stored row's data to a species profile, or null if it is not one. */
export function asSpeciesProfile(kind: string, data: unknown): SpeciesProfile | null {
  if (kind !== "species" || !data || typeof data !== "object") return null;
  const candidate = data as Partial<SpeciesProfile>;
  return typeof candidate.scientificName === "string" && candidate.tree ? (candidate as SpeciesProfile) : null;
}

/** "1,100–1,400 cc" / "about 360 cc" / "Unknown". */
export function formatRange(range: ProfileRange | undefined, unit: string): string {
  if (!range) return "Unknown";
  const fmt = (value: number) => value.toLocaleString("en-GB");
  const body = range.low === range.high ? `about ${fmt(range.low)}` : `${fmt(range.low)}–${fmt(range.high)}`;
  return `${body} ${unit}`;
}
