// HUMAN ORIGINS & EVOLUTION, AND HUMAN MIGRATION.
//
// Two tracks from one body of research:
//
//   * "Human Origins & Evolution" — the species, the famous fossil finds (each
//     as a specimen-age record and a discovery-date record, linked), the early
//     achievements, and the disputed and discredited claims;
//   * "Human Migration" — how human relatives spread across Africa and out of
//     it, how Homo sapiens reached every continent, and who interbred with
//     whom.
//
// HOW IT IS BUILT. Section files in ./human-origins/, assembled here. Records
// other datasets already hold (Homo heidelbergensis from Deep time, Jebel
// Irhoud from the Origins of the Moors, the first arrival in Sahul from Early
// Australia) are reused by slug — never duplicated — and filed into these
// tracks with `alsoInTrack`. The structured detail the explorer compares
// (brain size, height, diet …) lives in timeline_event_profiles; dates are
// date claims, exactly like every other record on the timeline.

import type { SeedEvent, SeedEventLink, SeedSource } from "./seed-types";
import { DEEP_TIME_SOURCES } from "./deep-time-seed";
import { PREHISTORY } from "./moors-origins/prehistory";
import { DISCOVERIES_SECTION } from "./human-origins/discoveries";
import { DISPUTED_SECTION } from "./human-origins/disputed";
import { MIGRATION_ALSO_IN_TRACK, MIGRATION_SECTION } from "./human-origins/migration";
import { MILESTONES_SECTION } from "./human-origins/milestones";
import { HUMAN_ORIGINS_PICTURES } from "./human-origins/pictures";
import { HUMAN_ORIGINS_SOURCES } from "./human-origins/sources";
import { SPECIES_SECTION } from "./human-origins/species";
import type { Section } from "./human-origins/shared";

export {
  HUMAN_MIGRATION_ANCHOR_SLUG,
  HUMAN_MIGRATION_TRACK,
  HUMAN_ORIGINS_ANCHOR_SLUG,
  HUMAN_ORIGINS_LANES,
  HUMAN_ORIGINS_TRACK,
  HUMAN_ORIGINS_TRACK_TAG,
} from "./human-origins/shared";

/** Records reused from other datasets that belong in the Human Origins track. */
export const HUMAN_ORIGINS_ALSO_IN_TRACK = ["homo-heidelbergensis-populations", "jebel-irhoud-early-homo-sapiens"];
export const HUMAN_MIGRATION_ALSO_IN_TRACK = MIGRATION_ALSO_IN_TRACK;

/** Pictures are kept in their own file and attached here, by slug. */
function withPictures(event: SeedEvent): SeedEvent {
  const media = HUMAN_ORIGINS_PICTURES[event.slug];
  if (!media?.length) return event;
  // A reused record keeps the pictures its own dataset gave it, first.
  const own = event.media ?? [];
  const all = [...own, ...media.filter((picture) => !own.some((mine) => mine.url === picture.url))];
  return { ...event, media: all, imageUrl: event.imageUrl ?? all[0]?.url };
}

/** Every edge, once, whichever end wrote it. */
function uniqueLinks(sections: Section[]): SeedEventLink[] {
  const seen = new Set<string>();
  return sections
    .flatMap((section) => section.links ?? [])
    .filter((link) => {
      const pair = [link.from, link.to].sort().join("|") + `|${link.relation}|${link.viewpoint ?? ""}`;
      if (seen.has(pair)) return false;
      seen.add(pair);
      return true;
    });
}

/**
 * Only the sources something actually cites, from this research and from the
 * datasets whose records are reused. A key nothing provides is a bug, and
 * throws at import — so a test run catches it before a seeder ever does.
 */
function sourcesFor(events: SeedEvent[], links: SeedEventLink[]): SeedSource[] {
  const pool = new Map<string, SeedSource>();
  for (const source of [...HUMAN_ORIGINS_SOURCES, ...DEEP_TIME_SOURCES, ...PREHISTORY.sources]) {
    if (!pool.has(source.key)) pool.set(source.key, source);
  }
  const wanted = new Set<string>();
  const text = JSON.stringify([events, links]);
  for (const match of text.matchAll(/"sourceKey":"([^"]+)"/g)) wanted.add(match[1]);
  const missing = [...wanted].filter((key) => !pool.has(key));
  if (missing.length > 0) throw new Error(`Human origins cites sources nobody provides: ${missing.join(", ")}`);
  return [...wanted].sort().map((key) => pool.get(key)!);
}

const originsSections: Section[] = [SPECIES_SECTION, DISCOVERIES_SECTION, MILESTONES_SECTION, DISPUTED_SECTION];

export const HUMAN_ORIGINS_EVENTS: SeedEvent[] = originsSections.flatMap((section) => section.events).map(withPictures);
export const HUMAN_ORIGINS_LINKS: SeedEventLink[] = uniqueLinks(originsSections);
export const HUMAN_ORIGINS_SEED_SOURCES: SeedSource[] = sourcesFor(HUMAN_ORIGINS_EVENTS, HUMAN_ORIGINS_LINKS);

export const HUMAN_MIGRATION_EVENTS: SeedEvent[] = MIGRATION_SECTION.events.map(withPictures);
export const HUMAN_MIGRATION_LINKS: SeedEventLink[] = uniqueLinks([MIGRATION_SECTION]);
export const HUMAN_MIGRATION_SEED_SOURCES: SeedSource[] = sourcesFor(HUMAN_MIGRATION_EVENTS, HUMAN_MIGRATION_LINKS);
