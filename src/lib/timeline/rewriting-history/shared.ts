// SHARED PIECES OF "THE REWRITING OF HISTORY".
//
// The track every story record lives in, the tag that marks the whole layer,
// and the small helpers every subject file writes its records with. A subject's
// records are otherwise ordinary SeedEvents: dates on claims, sources by key,
// pictures with their provenance.

import type { SeedTrack } from "../seed-types";
import { historyCategoryTag, type HistoryCategoryKey } from "./taxonomy";

export { commonsPicture } from "../moors-origins/shared";

export const REWRITING_TRACK: SeedTrack = {
  name: "The Rewriting of History",
  slug: "the-rewriting-of-history",
  kind: "theme",
  color: "#6b5b45",
};

/** Every record seeded by this layer carries it, so the whole layer is one tag too. */
export const REWRITING_TRACK_TAG = "the-rewriting-of-history";

/** The record the staff offer checks for: if it is present the layer has been added. */
export const REWRITING_ANCHOR_SLUG = "great-zimbabwe-built-and-occupied";

/** Where the collection lives, under a community's timeline. */
export function rewritingPath(communitySlug: string, subjectSlug?: string): string {
  const base = `/c/${communitySlug}/timeline/rewriting-history`;
  return subjectSlug ? `${base}/${subjectSlug}` : base;
}

/** The story tag a record carries for each subject it belongs to. */
export function storyTag(subjectSlug: string): string {
  return `story: ${subjectSlug}`;
}

/** Tags for a record: the layer, its story, its categories, then its own. */
export function storyTags(subjectSlug: string, categories: HistoryCategoryKey[], ...own: string[]): string[] {
  return [REWRITING_TRACK_TAG, storyTag(subjectSlug), ...categories.map(historyCategoryTag), ...own];
}

/** A calendar year BCE → astronomical year (1 BCE = 0). */
export const bce = (year: number): number => 1 - year;
