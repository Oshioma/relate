// THE HUMAN ORIGINS EXPLORER'S ARITHMETIC — pure, so node tests can hold it.
//
// What the explorer draws comes from the database (the community's own copy
// of the records, which staff may have edited), never from the seed files.
// These functions turn those rows into duration bars, an overlap list, a
// family-tree layout and the deep-time jumps.

import { astronomicalFromYearsAgo, yearsAgoOf } from "../time";
import { SPECIES_RANGE_DATED, asSpeciesProfile, type SpeciesProfile } from "./profile";

/** A date claim as the explorer needs it — a subset of timeline_date_claims. */
export type ExplorerClaim = {
  startYear: number | null;
  endYear: number | null;
  isOngoing: boolean;
  whatIsDated: string | null;
  originalDateText: string;
  chronology: string | null;
  evidenceStrength: string | null;
  evidenceKind: string | null;
};

export type ExplorerRecord = {
  eventId: string;
  slug: string;
  title: string;
  summary: string;
  kind: string;
  data: Record<string, unknown>;
  claims: ExplorerClaim[];
  pictures: { url: string; caption: string; credit: string; shows: string }[];
};

export type ExplorerLink = { from: string; to: string; relation: string; viewpoint: string | null; note: string };

export type SpeciesSpan = {
  record: ExplorerRecord;
  profile: SpeciesProfile;
  /** Years ago (BP), oldest first: from > to. */
  from: number;
  to: number;
  ongoing: boolean;
  /** The claim the bar is drawn from. */
  claim: ExplorerClaim;
  /** Every other positioned claim, for the markers beside the bar. */
  others: ExplorerClaim[];
};

/** Years ago (BP) of a claim's start and end. A point claim spans nothing. */
export function claimSpan(claim: ExplorerClaim): { from: number; to: number } | null {
  if (claim.startYear === null) return null;
  const from = yearsAgoOf(claim.startYear);
  const to = claim.isOngoing ? 0 : claim.endYear !== null ? yearsAgoOf(claim.endYear) : from;
  return { from: Math.max(from, to), to: Math.max(0, Math.min(from, to)) };
}

/**
 * Which claim draws the bar: the one labelled as the species' known range,
 * otherwise (a record reused from another dataset) the first conventional
 * claim with a span, otherwise the first claim with any position.
 */
export function rangeClaimOf(claims: ExplorerClaim[]): ExplorerClaim | null {
  const positioned = claims.filter((claim) => claim.startYear !== null);
  return (
    positioned.find((claim) => claim.whatIsDated === SPECIES_RANGE_DATED) ??
    positioned.find((claim) => (claim.chronology ?? "conventional") === "conventional" && (claim.endYear !== null || claim.isOngoing)) ??
    positioned[0] ??
    null
  );
}

export function speciesSpans(records: ExplorerRecord[]): SpeciesSpan[] {
  const spans: SpeciesSpan[] = [];
  for (const record of records) {
    const profile = asSpeciesProfile(record.kind, record.data);
    if (!profile) continue;
    const claim = rangeClaimOf(record.claims);
    const span = claim ? claimSpan(claim) : null;
    if (!claim || !span) continue;
    spans.push({
      record,
      profile,
      from: span.from,
      to: span.to,
      ongoing: claim.isOngoing,
      claim,
      others: record.claims.filter((other) => other !== claim && other.startYear !== null),
    });
  }
  // Oldest first, then by tree column so contemporaries keep a stable order.
  return spans.sort((a, b) => b.from - a.from || a.profile.tree.column - b.profile.tree.column);
}

/** Who was alive at a moment (years ago), by known fossil range. */
export function aliveAt(spans: SpeciesSpan[], yearsAgo: number): SpeciesSpan[] {
  return spans.filter((span) => span.from >= yearsAgo && span.to <= yearsAgo);
}

/** Who overlapped a species at any time, and for how long. */
export function contemporariesOf(spans: SpeciesSpan[], slug: string): { span: SpeciesSpan; overlap: { from: number; to: number } }[] {
  const self = spans.find((span) => span.record.slug === slug);
  if (!self) return [];
  return spans
    .filter((span) => span.record.slug !== slug)
    .map((span) => ({ span, overlap: { from: Math.min(self.from, span.from), to: Math.max(self.to, span.to) } }))
    .filter(({ overlap }) => overlap.from > overlap.to || (overlap.from === overlap.to && self.from === self.to));
}

// ---------------------------------------------------------------------------
// The time axis
// ---------------------------------------------------------------------------

/**
 * A log axis over years ago, so 7 million years and 50,000 years can share one
 * picture. `floor` stands in for "today" (log of zero has no position): the
 * present is drawn at the floor.
 */
export function makeLogAxis(oldest: number, floor: number, width: number) {
  const top = Math.log10(oldest);
  const bottom = Math.log10(floor);
  const x = (yearsAgo: number): number => {
    const clamped = Math.min(Math.max(yearsAgo, floor), oldest);
    return ((top - Math.log10(clamped)) / (top - bottom)) * width;
  };
  const invert = (px: number): number => 10 ** (top - (Math.min(Math.max(px, 0), width) / width) * (top - bottom));
  return { x, invert };
}

/** "7 million years ago", "300,000 years ago", "today" — no false precision. */
export function formatYearsAgo(yearsAgo: number): string {
  if (yearsAgo < 1) return "today";
  if (yearsAgo >= 1_000_000) {
    const millions = yearsAgo / 1_000_000;
    const shown = millions >= 10 ? Math.round(millions) : Math.round(millions * 10) / 10;
    return `${shown.toLocaleString("en-GB")} million years ago`;
  }
  const step = yearsAgo >= 10_000 ? 1_000 : yearsAgo >= 1000 ? 100 : 10;
  return `${(Math.round(yearsAgo / step) * step).toLocaleString("en-GB")} years ago`;
}

/** A short span label: "7–6 million years ago", "315,000 years ago – today". */
export function formatSpan(from: number, to: number, ongoing: boolean): string {
  if (ongoing) return `${formatYearsAgo(from)} – today`;
  if (from === to || formatYearsAgo(from) === formatYearsAgo(to)) return formatYearsAgo(from);
  if (from >= 1_000_000 && to >= 1_000_000) {
    const a = formatYearsAgo(from).replace(" million years ago", "");
    return `${a}–${formatYearsAgo(to)}`;
  }
  return `${formatYearsAgo(from).replace(" years ago", "")} – ${formatYearsAgo(to)}`;
}

// ---------------------------------------------------------------------------
// Deep-time jumps
// ---------------------------------------------------------------------------

/**
 * The quick-navigation buttons the brief asked for. Each opens the main
 * timeline on its log scale, from that moment to the present, so the
 * existing strip — not a copy of it — does the drawing. "Recorded history"
 * opens the last 5,500 years, from the first writing.
 */
export const DEEP_TIME_JUMPS: { label: string; yearsAgo: number; hint: string }[] = [
  { label: "4.54 billion years", yearsAgo: 4_540_000_000, hint: "The Earth forms" },
  { label: "1 billion years", yearsAgo: 1_000_000_000, hint: "Simple many-celled life" },
  { label: "100 million years", yearsAgo: 100_000_000, hint: "The age of dinosaurs" },
  { label: "10 million years", yearsAgo: 10_000_000, hint: "Before the human and chimpanzee lines split" },
  { label: "7 million years", yearsAgo: 7_000_000, hint: "The oldest possible human relative" },
  { label: "5 million years", yearsAgo: 5_000_000, hint: "Ardipithecus" },
  { label: "2 million years", yearsAgo: 2_000_000, hint: "Early Homo and the first journeys out of Africa" },
  { label: "1 million years", yearsAgo: 1_000_000, hint: "Fire in Wonderwerk Cave" },
  { label: "500,000 years", yearsAgo: 500_000, hint: "Spear points and wooden building" },
  { label: "300,000 years", yearsAgo: 300_000, hint: "The first Homo sapiens" },
  { label: "100,000 years", yearsAgo: 100_000, hint: "Several human species at once" },
  { label: "50,000 years", yearsAgo: 50_000, hint: "The last Neanderthals and Denisovans" },
  { label: "10,000 years", yearsAgo: 10_000, hint: "The first farmers" },
  { label: "Recorded history", yearsAgo: 5_500, hint: "From the first writing" },
];

/** The main timeline's URL for a jump: log scale, from that moment to today. */
export function jumpHref(timelineHref: string, yearsAgo: number, track?: string): string {
  const from = Math.round(astronomicalFromYearsAgo(yearsAgo));
  const to = new Date().getUTCFullYear() + 1;
  const params = new URLSearchParams({ scale: "log", from: String(from), to: String(to) });
  if (track) params.set("track", track);
  return `${timelineHref}?${params.toString()}`;
}

/** "Today" button: the last century. */
export function todayHref(timelineHref: string): string {
  const year = new Date().getUTCFullYear();
  return `${timelineHref}?from=${year - 100}&to=${year + 1}`;
}

// ---------------------------------------------------------------------------
// Filters
// ---------------------------------------------------------------------------

/** A claim passes when its labels are in both chosen sets (an unlabelled claim always passes). */
export function claimPasses(claim: ExplorerClaim, strengths: Set<string>, kinds: Set<string>): boolean {
  if (claim.evidenceStrength && !strengths.has(claim.evidenceStrength)) return false;
  if (claim.evidenceKind && !kinds.has(claim.evidenceKind)) return false;
  return true;
}

// ---------------------------------------------------------------------------
// The family tree
// ---------------------------------------------------------------------------

export type TreeNode = {
  slug: string;
  title: string;
  x: number;
  y: number;
  /** Near the right edge the name goes on the left of its dot. */
  labelLeft: boolean;
  /** Oldest fossil date, years ago. */
  from: number;
  group: string;
  debated: boolean;
};
export type TreeEdge = { from: string; to: string; relation: string; solid: boolean; note: string };

/**
 * Lay the species out: across by their tree column, down in order of when
 * they first appear (one row each, oldest at the top). Edges are the stored links
 * between species; a link is drawn solid only when its viewpoint is
 * "conventional" (widely accepted), dashed otherwise.
 */
export function layoutTree(
  spans: SpeciesSpan[],
  links: ExplorerLink[],
  size: { width: number; rowHeight: number; padding: number }
): { nodes: TreeNode[]; edges: TreeEdge[]; height: number } {
  if (spans.length === 0) return { nodes: [], edges: [], height: size.padding * 2 };
  const columns = Math.max(...spans.map((span) => span.profile.tree.column));
  const usable = size.width - size.padding * 2;
  // One row per species, oldest first: a log-time axis crowds the many early
  // species into a few pixels, so rows keep every name readable and the
  // order still runs from oldest (top) to youngest (bottom).
  const ordered = [...spans].sort((a, b) => b.from - a.from || a.record.title.localeCompare(b.record.title));
  const nodes = ordered.map((span, row) => {
    const x = size.padding + ((span.profile.tree.column - 1) / Math.max(1, columns - 1)) * usable;
    return {
      slug: span.record.slug,
      title: span.record.title.replace(/\s*\(.*\)$/, ""),
      x,
      y: size.padding + row * size.rowHeight,
      labelLeft: x > size.padding + usable * 0.7,
      from: span.from,
      group: span.profile.tree.group,
      debated: span.profile.taxonStatus === "debated",
    };
  });
  const height = size.padding * 2 + (nodes.length - 1) * size.rowHeight;
  const present = new Set(nodes.map((node) => node.slug));
  const treeRelations = new Set(["possible_ancestor_of", "shares_ancestor_with", "interbred_with"]);
  const edges = links
    .filter((link) => treeRelations.has(link.relation) && present.has(link.from) && present.has(link.to))
    .map((link) => ({
      from: link.from,
      to: link.to,
      relation: link.relation,
      solid: (link.viewpoint ?? "") === "conventional",
      note: link.note,
    }));
  return { nodes, edges, height };
}
