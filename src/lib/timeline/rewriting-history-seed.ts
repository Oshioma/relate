// THE REWRITING OF HISTORY — the assembled layer.
//
// Each subject is one file in ./rewriting-history/subjects/, owning its own
// records, sources and people, and the story laid over them. This file joins
// them: the records and sources go to the ordinary seeder (the same one every
// other dataset uses, so a record a person has edited is never touched), and
// the subjects, people and links go to the layer's own installer.
//
// Records may be shared: a subject's steps can name a record another subject
// or another dataset owns. A record is written once, by whichever file owns it.

import type { SeedEvent, SeedSource } from "./seed-types";
import type { HistorySubjectModule, SeedHistoryActor, SeedHistoryLink, SeedHistorySubject } from "./rewriting-history/types";
import { GREAT_ZIMBABWE } from "./rewriting-history/subjects/great-zimbabwe";

export {
  REWRITING_ANCHOR_SLUG,
  REWRITING_TRACK,
  REWRITING_TRACK_TAG,
  rewritingPath,
  storyTag,
} from "./rewriting-history/shared";

/** In reading order: the order the collection page lists them in. */
export const REWRITING_MODULES: HistorySubjectModule[] = [GREAT_ZIMBABWE];

export const REWRITING_SUBJECTS: SeedHistorySubject[] = REWRITING_MODULES.map((module) => module.subject);

/** A record's cover is its first picture unless it chose one. */
export const REWRITING_EVENTS: SeedEvent[] = REWRITING_MODULES.flatMap((module) => module.events).map((event) =>
  event.imageUrl || !event.media?.length ? event : { ...event, imageUrl: event.media[0].url }
);

/** One entry per source key; a work cited by two subjects is written with the same key in both. */
export const REWRITING_SOURCES: SeedSource[] = (() => {
  const byKey = new Map<string, SeedSource>();
  for (const source of REWRITING_MODULES.flatMap((module) => module.sources)) {
    if (!byKey.has(source.key)) byKey.set(source.key, source);
  }
  return [...byKey.values()];
})();

/** One entry per actor slug; the same institution in two subjects is one profile. */
export const REWRITING_ACTORS: SeedHistoryActor[] = (() => {
  const bySlug = new Map<string, SeedHistoryActor>();
  for (const actor of REWRITING_MODULES.flatMap((module) => module.actors)) {
    if (!bySlug.has(actor.slug)) bySlug.set(actor.slug, actor);
  }
  return [...bySlug.values()];
})();

/**
 * Subject to subject. A documented relationship names its source; a comparable
 * pattern says only that two histories resemble each other, and the interface
 * says so in words. Resemblance is never offered as evidence of coordination.
 */
export const REWRITING_LINKS: SeedHistoryLink[] = [];
