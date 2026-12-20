"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCommunityBySlug, getMembership, isCommunityStaff, isCommunityMember } from "@/lib/data/community";
import {
  getTimelineWindow,
  getTagExtent,
  getFocusExtent,
  getTimelineEventBySlug,
  searchTimelineEvents,
  searchTimelineSources,
  countClaimsPerSource,
  getEventRevisions,
  markTimelineEventSeen,
  type TimelineFilters,
  type TimelineEventWithClaims,
} from "@/lib/data/timeline";
import { communityHasTimeline, timelinePath } from "@/lib/timeline/availability";

import { STARTER_TRACKS } from "@/lib/timeline/taxonomy";
import {
  SHOWCASE_CLAIMS,
  SHOWCASE_EVENT,
  SHOWCASE_EVENT_SLUG,
  SHOWCASE_SOURCES,
  showcaseNeedsPictures,
} from "@/lib/timeline/showcase-event";
import {
  PICTURE_BUDGET_PER_RUN,
  bringEventPicturesIn,
  bringImageIn,
  hotlinkedPicturesToBringIn,
  pictureBudget,
  pictureName,
  pictureTopUp,
  resolveCredits,
  withBroughtInPictures,
} from "@/lib/timeline/bring-in-image";
import { claimPositionKey, matchStoredClaim, seedClaimsByPosition } from "@/lib/timeline/reconcile-claims";
import {
  fieldsEditedByAPerson,
  reconcileEventText,
  reconcileSeededPictures,
  type EventRevision,
} from "@/lib/timeline/reconcile-seeded-event";

/**
 * A picture as it comes back out of `timeline_events.media`, which is a jsonb
 * column and so arrives untyped. Written once because both top-up paths need
 * it and one of them having a narrower idea of the shape is how they drifted
 * apart in the first place.
 */
type StoredPicture = {
  url: string;
  caption?: string;
  credit?: string;
  kind?: string;
  shows?: string;
};
import { checkPictures, type PictureCheck } from "@/lib/timeline/check-pictures";
import { HANNIBAL_EVENTS, HANNIBAL_SOURCES, HANNIBAL_TRACK } from "@/lib/timeline/hannibal-seed";
import { DEEP_TIME_EVENTS, DEEP_TIME_SOURCES, DEEP_TIME_TRACK } from "@/lib/timeline/deep-time-seed";
import {
  EARLY_SAPIENS_EVENTS,
  EARLY_SAPIENS_SOURCES,
  EARLY_SAPIENS_TRACK,
} from "@/lib/timeline/early-sapiens-seed";
import type { SeedEvent, SeedEventLink, SeedSource, SeedTrack } from "@/lib/timeline/seed-types";
import { SACRED_TREES_EVENTS, SACRED_TREES_SOURCES, SACRED_TREES_TRACK } from "@/lib/timeline/sacred-trees-seed";
import { OKOMILO_EVENTS, OKOMILO_LINKS, OKOMILO_SOURCES, OKOMILO_TRACK } from "@/lib/timeline/okomilo-avhianwu-benin-seed";
import { MOORS_EVENTS, MOORS_LINKS, MOORS_SOURCES, MOORS_TRACK } from "@/lib/timeline/moors-origins-seed";
import {
  HUMAN_MIGRATION_ALSO_IN_TRACK,
  HUMAN_MIGRATION_EVENTS,
  HUMAN_MIGRATION_LINKS,
  HUMAN_MIGRATION_SEED_SOURCES,
  HUMAN_MIGRATION_TRACK,
  HUMAN_ORIGINS_ALSO_IN_TRACK,
  HUMAN_ORIGINS_EVENTS,
  HUMAN_ORIGINS_LINKS,
  HUMAN_ORIGINS_SEED_SOURCES,
  HUMAN_ORIGINS_TRACK,
} from "@/lib/timeline/human-origins-seed";
import {
  SERPENT_CIVILIZATIONS_TRACK,
  SERPENT_EVENTS,
  SERPENT_LINKS,
  SERPENT_SOURCES,
} from "@/lib/timeline/serpent-civilizations-seed";
import { BENIN_DEEP_PAST_EVENTS, BENIN_DEEP_PAST_LINKS, BENIN_DEEP_PAST_SOURCES, BENIN_DEEP_PAST_TRACK } from "@/lib/timeline/benin-deep-past-seed";
import { BENIN_DAHOMEY_EVENTS, BENIN_DAHOMEY_LINKS, BENIN_DAHOMEY_SOURCES, BENIN_DAHOMEY_TRACK } from "@/lib/timeline/benin-dahomey-seed";
import { BENIN_VODUN_EVENTS, BENIN_VODUN_LINKS, BENIN_VODUN_SOURCES, BENIN_VODUN_TRACK } from "@/lib/timeline/benin-vodun-seed";
import { BENIN_ATLANTIC_EVENTS, BENIN_ATLANTIC_LINKS, BENIN_ATLANTIC_SOURCES, BENIN_ATLANTIC_TRACK } from "@/lib/timeline/benin-atlantic-seed";
import { VODUN_DIASPORA_DATASETS } from "@/lib/timeline/vodun-diaspora-seed";
import { PERIODS, PERIOD_LINKS, PERIOD_SOURCES, PERIODS_ANCHOR_SLUG } from "@/lib/timeline/period-seed";
import { ATLANTIS_EVENTS, ATLANTIS_LINKS, ATLANTIS_SOURCES, ATLANTIS_TRACK } from "@/lib/timeline/atlantis-seed";
import { LEMURIA_EVENTS, LEMURIA_LINKS, LEMURIA_SOURCES, LEMURIA_TRACK } from "@/lib/timeline/lemuria-seed";
import { COSMOLOGY_EVENTS, COSMOLOGY_LINKS, COSMOLOGY_SOURCES, COSMOLOGY_TRACK } from "@/lib/timeline/cosmology-seed";
import {
  FLOOD_REGIONS_EVENTS,
  FLOOD_REGIONS_LINKS,
  FLOOD_REGIONS_SOURCES,
  FLOOD_REGIONS_TRACK,
} from "@/lib/timeline/flood-regions-seed";
import {
  ANCIENT_SITES_EVENTS,
  ANCIENT_SITES_LINKS,
  ANCIENT_SITES_SOURCES,
  ANCIENT_SITES_TRACK,
} from "@/lib/timeline/ancient-sites-seed";
import { suggestPictures, type PictureCandidate } from "@/lib/timeline/suggest-pictures";
import {
  EARLY_AUSTRALIA_EVENTS,
  EARLY_AUSTRALIA_LINKS,
  EARLY_AUSTRALIA_SOURCES,
  EARLY_AUSTRALIA_TRACK,
} from "@/lib/timeline/early-australia-seed";
import {
  ANCIENT_SITES_AMERICAS_EVENTS,
  ANCIENT_SITES_AMERICAS_LINKS,
  ANCIENT_SITES_AMERICAS_SOURCES,
  ANCIENT_SITES_AMERICAS_TRACK,
} from "@/lib/timeline/ancient-sites-americas-seed";
import {
  ANCIENT_SITES_ARTEFACTS_EVENTS,
  ANCIENT_SITES_ARTEFACTS_LINKS,
  ANCIENT_SITES_ARTEFACTS_SOURCES,
  ANCIENT_SITES_ARTEFACTS_TRACK,
} from "@/lib/timeline/ancient-sites-artefacts-seed";
import {
  ANCIENT_SITES_SUBMERGED_EVENTS,
  ANCIENT_SITES_SUBMERGED_LINKS,
  ANCIENT_SITES_SUBMERGED_SOURCES,
  ANCIENT_SITES_SUBMERGED_TRACK,
} from "@/lib/timeline/ancient-sites-submerged-seed";
import {
  ANCIENT_SITES_WORKED_STONE_EVENTS,
  ANCIENT_SITES_WORKED_STONE_LINKS,
  ANCIENT_SITES_WORKED_STONE_SOURCES,
  ANCIENT_SITES_WORKED_STONE_TRACK,
} from "@/lib/timeline/ancient-sites-worked-stone-seed";
import {
  ANCIENT_SITES_ACCEPTED_EVENTS,
  ANCIENT_SITES_ACCEPTED_LINKS,
  ANCIENT_SITES_ACCEPTED_SOURCES,
  ANCIENT_SITES_ACCEPTED_TRACK,
} from "@/lib/timeline/ancient-sites-accepted-surprise-seed";
import {
  ANCIENT_SITES_EXCAVATED_EVENTS,
  ANCIENT_SITES_EXCAVATED_LINKS,
  ANCIENT_SITES_EXCAVATED_SOURCES,
  ANCIENT_SITES_EXCAVATED_TRACK,
} from "@/lib/timeline/ancient-sites-excavated-seed";
import {
  GIANTS_HEBREW_EVENTS,
  GIANTS_HEBREW_LINKS,
  GIANTS_HEBREW_SOURCES,
  GIANTS_HEBREW_TRACK,
} from "@/lib/timeline/giants-hebrew-seed";
import {
  GIANTS_GREEK_EVENTS,
  GIANTS_GREEK_LINKS,
  GIANTS_GREEK_SOURCES,
  GIANTS_GREEK_TRACK,
} from "@/lib/timeline/giants-greek-seed";
import {
  GIANTS_MESOPOTAMIA_EVENTS,
  GIANTS_MESOPOTAMIA_LINKS,
  GIANTS_MESOPOTAMIA_SOURCES,
  GIANTS_MESOPOTAMIA_TRACK,
} from "@/lib/timeline/giants-mesopotamia-seed";
import {
  THIRTY_THREE_VEDIC_EVENTS,
  THIRTY_THREE_VEDIC_LINKS,
  THIRTY_THREE_VEDIC_SOURCES,
  THIRTY_THREE_TRACK,
} from "@/lib/timeline/thirty-three-vedic-seed";
import {
  HORUS_CLAIMS_EVENTS,
  HORUS_CLAIMS_SOURCES,
  HORUS_CLAIMS_TRACK,
} from "@/lib/timeline/horus-claims-seed";
import {
  SERPENT_KUNDALINI_EVENTS,
  SERPENT_KUNDALINI_LINKS,
  SERPENT_KUNDALINI_SOURCES,
  SERPENT_KUNDALINI_TRACK,
} from "@/lib/timeline/serpent-kundalini-seed";
import {
  SET_SUTEKH_EVENTS,
  SET_SUTEKH_SOURCES,
  SET_SUTEKH_TRACK,
} from "@/lib/timeline/set-sutekh-seed";
import {
  BRUTUS_ALBION_EVENTS,
  BRUTUS_ALBION_LINKS,
  BRUTUS_ALBION_SOURCES,
  BRUTUS_ALBION_TRACK,
} from "@/lib/timeline/brutus-albion-seed";
import {
  FLOOD_AMERICAS_EVENTS,
  FLOOD_AMERICAS_LINKS,
  FLOOD_AMERICAS_SOURCES,
  FLOOD_AMERICAS_TRACK,
} from "@/lib/timeline/flood-americas-seed";
import {
  FLOOD_SUBMERGED_EVENTS,
  FLOOD_SUBMERGED_LINKS,
  FLOOD_SUBMERGED_SOURCES,
  FLOOD_SUBMERGED_TRACK,
} from "@/lib/timeline/flood-submerged-seed";
import {
  FLOOD_CHINA_EVENTS,
  FLOOD_CHINA_LINKS,
  FLOOD_CHINA_SOURCES,
  FLOOD_CHINA_TRACK,
} from "@/lib/timeline/flood-china-seed";
import {
  FLOOD_EURASIA_EVENTS,
  FLOOD_EURASIA_LINKS,
  FLOOD_EURASIA_SOURCES,
  FLOOD_EURASIA_TRACK,
} from "@/lib/timeline/flood-eurasia-seed";
import {
  FLOOD_MESOPOTAMIA_EVENTS,
  FLOOD_MESOPOTAMIA_LINKS,
  FLOOD_MESOPOTAMIA_SOURCES,
  FLOOD_MESOPOTAMIA_TRACK,
} from "@/lib/timeline/flood-mesopotamia-seed";
import {
  FLOOD_PHYSICAL_EVENTS,
  FLOOD_PHYSICAL_LINKS,
  FLOOD_PHYSICAL_SOURCES,
  FLOOD_PHYSICAL_TRACK,
} from "@/lib/timeline/flood-physical-seed";
import {
  REWRITING_ACTORS,
  REWRITING_EVENTS,
  REWRITING_LINKS,
  REWRITING_SOURCES,
  REWRITING_SUBJECTS,
  REWRITING_TRACK,
  rewritingPath,
} from "@/lib/timeline/rewriting-history-seed";
import { installHistorySubjects, type HistoryInstallResult } from "@/lib/timeline/rewriting-history/install";
import {
  claimDraftSchema,
  eventDraftSchema,
  resolveDateInput,
  resolveUncertaintyYears,
  sourceDraftSchema,
  type ClaimDraft,
  type SourceDraft,
} from "@/lib/timeline/draft";
import { slugify, normalizeUrl } from "@/lib/utils";
import { readSourceLink, type LinkReadResult } from "@/lib/timeline/source-link";
import { isFocusKind, type FocusChoice } from "@/lib/timeline/focus";
import type { Community, CommunityMembership, TimelineSource, TimelineRevision } from "@/types/database";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export type TimelineFormState = { error: string } | { ok: true; slug: string } | undefined;

// Everything here re-resolves the community and the viewer's membership from
// the session rather than trusting anything the form sent. RLS would stop a
// forged community_id on its own, but a server action that checks first turns
// "permission denied" into a sentence a person can act on.
async function requireTimelineWriter(communitySlug: string): Promise<
  | { error: string }
  | {
      supabase: SupabaseClient<Database>;
      community: Community;
      membership: CommunityMembership | null;
      userId: string;
      isStaff: boolean;
    }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You need to be signed in." };

  const community = await getCommunityBySlug(supabase, communitySlug);
  if (!community) return { error: "That community no longer exists." };
  if (!communityHasTimeline(community)) return { error: "This community doesn't have a timeline." };

  const membership = await getMembership(supabase, community.id, user.id);
  if (!isCommunityMember(community, membership, user.id)) {
    return { error: "Join this community to add to its timeline." };
  }

  return {
    supabase,
    community,
    membership,
    userId: user.id,
    isStaff: isCommunityStaff(community, membership, user.id),
  };
}

/** A slug nobody else in this community is using. */
async function uniqueEventSlug(
  supabase: SupabaseClient<Database>,
  communityId: string,
  title: string
): Promise<string> {
  const root = slugify(title) || "event";
  const { data } = await supabase
    .from("timeline_events")
    .select("slug")
    .eq("community_id", communityId)
    .like("slug", `${root}%`);

  const taken = new Set((data ?? []).map((row) => row.slug));
  if (!taken.has(root)) return root;
  for (let i = 2; i < 200; i++) {
    const candidate = `${root}-${i}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `${root}-${Date.now()}`;
}

/** A source id, but only if it belongs to this community — otherwise null. */
async function sameCommunitySourceId(
  supabase: SupabaseClient<Database>,
  communityId: string,
  sourceId: string | null | undefined
): Promise<string | null> {
  if (!sourceId) return null;
  const { data } = await supabase
    .from("timeline_sources")
    .select("id")
    .eq("id", sourceId)
    .eq("community_id", communityId)
    .maybeSingle();
  return data?.id ?? null;
}

/**
 * Add a source, or reuse one already cited in this community.
 *
 * The source's own date is written to its own columns, never to the claim's —
 * keeping "when the Anglo-Saxon Chronicle was compiled" and "when the Battle of
 * Hastings happened" as the two different facts they are (§8 of the brief).
 */
async function resolveSourceId(
  supabase: SupabaseClient<Database>,
  communityId: string,
  userId: string,
  // Only the two fields that answer "which source?" — so the underlying-source
  // action can reuse this without inventing a claim it doesn't have.
  claim: Pick<ClaimDraft, "source_id" | "new_source">
): Promise<string | null> {
  if (claim.source_id) return claim.source_id;
  const draft: SourceDraft | null | undefined = claim.new_source;
  if (!draft || !draft.title.trim()) return null;

  const published = resolveDateInput(draft.published);

  const { data, error } = await supabase
    .from("timeline_sources")
    .insert({
      community_id: communityId,
      created_by: userId,
      title: draft.title.trim(),
      author: draft.author?.trim() || null,
      publisher: draft.publisher?.trim() || null,
      work_title: draft.work_title?.trim() || null,
      reference: draft.reference?.trim() || null,
      url: draft.url?.trim() ? normalizeUrl(draft.url) : null,
      file_url: draft.file_url?.trim() || null,
      source_type: draft.source_type || "other",
      notes: draft.notes?.trim() || null,
      // When somebody looked at it — the fact that makes a citation to an
      // editable page checkable by the next reader.
      accessed_on: draft.accessed_on?.trim() || null,
      quotation: draft.quotation?.trim() || null,
      // The source this one was found THROUGH. Only ever a source in the same
      // community: RLS would refuse a foreign id, but checking here turns a
      // permission error into nothing at all, which is what a broken chain
      // should cost.
      cited_by_source_id: (await sameCommunitySourceId(supabase, communityId, draft.cited_by_source_id)) ?? null,
      published_year: published?.year ?? null,
      published_month: published?.month ?? null,
      published_day: published?.day ?? null,
      published_is_approximate: draft.published_is_approximate ?? false,
      published_display: draft.published_display?.trim() || "",
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);
  return data.id;
}

type ClaimRow = Database["public"]["Tables"]["timeline_date_claims"]["Insert"];

function claimRow(
  claim: ClaimDraft,
  eventId: string,
  communityId: string,
  userId: string,
  sourceId: string | null
): ClaimRow | null {
  const start = resolveDateInput(claim.start);
  if (!start) return null;
  const end = resolveDateInput(claim.end);
  // Typed in the claim's own unit ("± 0.021" beside "13.799 billion"), stored
  // in years so every comparison is a subtraction.
  const uncertainty = resolveUncertaintyYears(claim);

  return {
    event_id: eventId,
    community_id: communityId,
    created_by: userId,
    source_id: sourceId,
    start_year: start.year,
    start_month: start.month,
    start_day: start.day,
    end_year: end?.year ?? null,
    end_month: end?.month ?? null,
    end_day: end?.day ?? null,
    date_precision: claim.date_precision || "year",
    precision_decimals: claim.precision_decimals ?? 0,
    is_approximate: claim.is_approximate ?? false,
    uncertainty_plus: uncertainty.plus,
    uncertainty_minus: uncertainty.minus,
    // Verbatim, and the one field normalisation is never allowed to touch.
    original_date_text: claim.original_date_text?.trim() || "",
    dating_method: claim.dating_method || null,
    chronology: claim.chronology || null,
    evidence: claim.evidence?.trim() || null,
    notes: claim.notes?.trim() || null,
  };
}

/**
 * The whole "Add event" flow, in one submission: the event, every proposed
 * date, and any source added along the way.
 *
 * Staff publish straight away; anyone else's entry lands as 'pending' and is
 * invisible to the community until staff approve it — the moderation pattern
 * business claims and crop proposals already use. RLS forces that status
 * independently, so this is the message, not the gate.
 */
export async function createTimelineEvent(
  _prevState: TimelineFormState,
  formData: FormData
): Promise<TimelineFormState> {
  const communitySlug = String(formData.get("community_slug") ?? "");
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;

  let payload: unknown;
  try {
    payload = JSON.parse(String(formData.get("draft") ?? "{}"));
  } catch {
    return { error: "Something went wrong reading the form. Please try again." };
  }

  const parsed = eventDraftSchema.safeParse(payload);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { error: first ? `${first.path.join(".") || "That"} isn't right: ${first.message}` : "Please check the form." };
  }
  const draft = parsed.data;

  if (!draft.claims.some((claim) => resolveDateInput(claim.start))) {
    return { error: "Add at least one proposed date — an event needs somewhere to sit on the timeline." };
  }

  const slug = await uniqueEventSlug(supabase, community.id, draft.title);

  const { data: event, error: eventError } = await supabase
    .from("timeline_events")
    .insert({
      community_id: community.id,
      created_by: userId,
      slug,
      title: draft.title,
      summary: draft.summary ?? "",
      description: draft.description ?? "",
      category: draft.category || "other",
      subcategory: draft.subcategory?.trim() || null,
      event_type: draft.event_type?.trim() || null,
      event_type_note: draft.event_type_note?.trim() || null,
      tags: draft.tags ?? [],
      people: draft.people ?? [],
      civilisations: draft.civilisations ?? [],
      location_name: draft.location_name?.trim() || null,
      lat: draft.lat ?? null,
      lng: draft.lng ?? null,
      image_url: draft.image_url?.trim() || null,
      // Stored as given. The pictures a person adds are already in this
      // community's own storage — they came through the uploader — so there is
      // nothing to bring in and nothing to fetch a credit for.
      media: (draft.media ?? []).map((item) => ({
        url: item.url,
        ...(item.caption ? { caption: item.caption } : {}),
        ...(item.credit ? { credit: item.credit } : {}),
        ...(item.shows ? { shows: item.shows } : {}),
        kind: "image",
      })),
      status: isStaff ? "published" : "pending",
    })
    .select("id, slug")
    .single();

  if (eventError) return { error: eventError.message };

  const rows: ClaimRow[] = [];
  try {
    for (const claim of draft.claims) {
      const sourceId = await resolveSourceId(supabase, community.id, userId, claim);
      const row = claimRow(claim, event.id, community.id, userId, sourceId);
      if (row) rows.push(row);
    }
  } catch (error) {
    // The event exists but has no date yet, which would leave an entry that can
    // never be drawn. Take it back out rather than leave that behind.
    await supabase.from("timeline_events").delete().eq("id", event.id);
    return { error: error instanceof Error ? error.message : "Couldn't save the source." };
  }

  if (rows.length === 0) {
    await supabase.from("timeline_events").delete().eq("id", event.id);
    return { error: "Add at least one proposed date — an event needs somewhere to sit on the timeline." };
  }

  const { error: claimError } = await supabase.from("timeline_date_claims").insert(rows);
  if (claimError) {
    await supabase.from("timeline_events").delete().eq("id", event.id);
    return { error: claimError.message };
  }

  if (draft.track_ids.length > 0) {
    // Filing into a lane is a nicety, not the entry — a lane that has since been
    // deleted shouldn't cost somebody their event.
    await supabase.from("timeline_event_tracks").insert(
      draft.track_ids.map((trackId) => ({ event_id: event.id, track_id: trackId, community_id: community.id }))
    );
  }

  revalidatePath(timelinePath(community.slug));
  return { ok: true, slug: event.slug };
}

/** "Add another proposed date" on an event that already exists. */
export async function addDateClaim(
  _prevState: TimelineFormState,
  formData: FormData
): Promise<TimelineFormState> {
  const communitySlug = String(formData.get("community_slug") ?? "");
  const eventId = String(formData.get("event_id") ?? "");
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId } = context;

  let payload: unknown;
  try {
    payload = JSON.parse(String(formData.get("claim") ?? "{}"));
  } catch {
    return { error: "Something went wrong reading the form. Please try again." };
  }

  const parsed = eventDraftSchema.shape.claims.element.safeParse(payload);
  if (!parsed.success) return { error: "Please check the date you entered." };

  const { data: event, error: lookupError } = await supabase
    .from("timeline_events")
    .select("id, slug, community_id")
    .eq("id", eventId)
    .eq("community_id", community.id)
    .maybeSingle();
  if (lookupError) return { error: lookupError.message };
  if (!event) return { error: "That event no longer exists." };

  let sourceId: string | null = null;
  try {
    sourceId = await resolveSourceId(supabase, community.id, userId, parsed.data);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Couldn't save the source." };
  }

  const row = claimRow(parsed.data, event.id, community.id, userId, sourceId);
  if (!row) return { error: "That date isn't complete." };

  const { error } = await supabase.from("timeline_date_claims").insert(row);
  if (error) return { error: error.message };

  revalidatePath(timelinePath(community.slug));
  revalidatePath(`${timelinePath(community.slug)}/${event.slug}`);
  return { ok: true, slug: event.slug };
}

// ---------------------------------------------------------------------------
// Editing
//
// WHO MAY EDIT, AND WHAT IT COSTS
//
// Staff edit anything, and it stays published — approving something and then
// fixing a typo in it should not queue it behind themselves.
//
// A contributor may keep editing their OWN entry. While it is pending that is
// free. Once staff have published it, editing it sends it back for approval:
// otherwise "add an event, wait for approval, then rewrite it" is a way past
// moderation, and the whole queue is theatre. The UI says this before they
// start, not after they save.
//
// This is enforced three times over, which is deliberate: the events table's
// RLS with-check refuses a member writing a published row at all, the trigger
// in …_timeline_v1_hardening.sql catches a member editing the DATES of a
// published event, and the code below is what turns either into a sentence
// somebody can act on rather than "permission denied".
//
// Nothing here deletes and recreates. An edit keeps the event's id, its slug,
// its claims, its sources and its lanes — see updateTimelineEvent on why the
// slug in particular is left alone.
// ---------------------------------------------------------------------------

/** Whether this edit puts the event back in the moderation queue, and why. */
type EditVerdict = { returnsToQueue: boolean };

function editVerdict(status: string, isStaff: boolean): EditVerdict {
  return { returnsToQueue: !isStaff && status === "published" };
}

export type TimelineEditState = { error: string } | { ok: true; slug: string; returnedToQueue: boolean } | undefined;

export async function updateTimelineEvent(
  _prevState: TimelineEditState,
  formData: FormData
): Promise<TimelineEditState> {
  const communitySlug = String(formData.get("community_slug") ?? "");
  const eventId = String(formData.get("event_id") ?? "");
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;

  let payload: unknown;
  try {
    payload = JSON.parse(String(formData.get("draft") ?? "{}"));
  } catch {
    return { error: "Something went wrong reading the form. Please try again." };
  }

  // The claims are edited one at a time by their own actions, so the event form
  // validates against everything except them.
  const parsed = eventDraftSchema.omit({ claims: true }).safeParse(payload);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { error: first ? `${first.path.join(".") || "That"} isn't right: ${first.message}` : "Please check the form." };
  }
  const draft = parsed.data;

  const { data: current, error: lookupError } = await supabase
    .from("timeline_events")
    .select("id, slug, status, created_by")
    .eq("id", eventId)
    .eq("community_id", community.id)
    .maybeSingle();
  if (lookupError) return { error: lookupError.message };
  if (!current) return { error: "That event no longer exists." };

  if (!isStaff && current.created_by !== userId) {
    return { error: "Only the person who added this event, or the community's teachers, can edit it." };
  }

  const verdict = editVerdict(current.status, isStaff);

  const { error } = await supabase
    .from("timeline_events")
    .update({
      // SLUG DELIBERATELY ABSENT. Renaming an event must not break a link
      // somebody bookmarked, shared or put in a lesson — and Relate already
      // works this way: updateSpace renames a space and never touches its slug.
      title: draft.title,
      summary: draft.summary ?? "",
      description: draft.description ?? "",
      category: draft.category || "other",
      subcategory: draft.subcategory?.trim() || null,
      event_type: draft.event_type?.trim() || null,
      event_type_note: draft.event_type_note?.trim() || null,
      tags: draft.tags ?? [],
      people: draft.people ?? [],
      civilisations: draft.civilisations ?? [],
      location_name: draft.location_name?.trim() || null,
      lat: draft.lat ?? null,
      lng: draft.lng ?? null,
      image_url: draft.image_url?.trim() || null,
      // Stored as given. The pictures a person adds are already in this
      // community's own storage — they came through the uploader — so there is
      // nothing to bring in and nothing to fetch a credit for.
      media: (draft.media ?? []).map((item) => ({
        url: item.url,
        ...(item.caption ? { caption: item.caption } : {}),
        ...(item.credit ? { credit: item.credit } : {}),
        ...(item.shows ? { shows: item.shows } : {}),
        kind: "image",
      })),
      ...(verdict.returnsToQueue ? { status: "pending" as const, reviewed_by: null, reviewed_at: null } : {}),
    })
    .eq("id", eventId);

  if (error) return { error: error.message };

  const trackResult = await setEventTracks(eventId, communitySlug, draft.track_ids ?? []);
  if (trackResult && "error" in trackResult) return { error: trackResult.error };

  revalidatePath(timelinePath(community.slug));
  revalidatePath(`${timelinePath(community.slug)}/${current.slug}`);
  return { ok: true, slug: current.slug, returnedToQueue: verdict.returnsToQueue };
}

/**
 * Edit one proposed date, in place.
 *
 * In place matters: the claim keeps its id, so its revision history stays
 * attached to it and "the date was changed from X to Y" survives as one thread
 * rather than becoming a deletion next to an unrelated addition.
 *
 * The source may be swapped for another the community already has, or a new one
 * added here. Detaching it entirely is allowed too — a claim whose source turned
 * out to be wrong is better shown as unsourced than as sourced to the wrong
 * thing.
 */
export async function updateDateClaim(
  _prevState: TimelineEditState,
  formData: FormData
): Promise<TimelineEditState> {
  const communitySlug = String(formData.get("community_slug") ?? "");
  const claimId = String(formData.get("claim_id") ?? "");
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;

  let payload: unknown;
  try {
    payload = JSON.parse(String(formData.get("claim") ?? "{}"));
  } catch {
    return { error: "Something went wrong reading the form. Please try again." };
  }

  const parsed = claimDraftSchema.safeParse(payload);
  if (!parsed.success) return { error: "Please check the date you entered." };

  const { data: existing, error: lookupError } = await supabase
    .from("timeline_date_claims")
    .select("id, event_id, created_by")
    .eq("id", claimId)
    .eq("community_id", community.id)
    .maybeSingle();
  if (lookupError) return { error: lookupError.message };
  if (!existing) return { error: "That proposed date no longer exists." };
  // A claim now belongs to either an event or a PERIOD, and this form edits an
  // event's dates. A period boundary reaching it would mean the wrong id was
  // posted, not that the period should be edited through the event flow.
  if (!existing.event_id) return { error: "That date belongs to a time period, not to an event." };
  const existingEventId = existing.event_id;

  const { data: event } = await supabase
    .from("timeline_events")
    .select("id, slug, status, created_by")
    .eq("id", existingEventId)
    .maybeSingle();
  if (!event) return { error: "That event no longer exists." };

  if (!isStaff && existing.created_by !== userId && event.created_by !== userId) {
    return { error: "Only the person who proposed this date, or the community's teachers, can change it." };
  }

  let sourceId: string | null;
  try {
    sourceId = await resolveSourceId(supabase, community.id, userId, parsed.data);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Couldn't save the source." };
  }

  const row = claimRow(parsed.data, existingEventId, community.id, userId, sourceId);
  if (!row) return { error: "That date isn't complete." };

  // created_by, event_id and community_id are deliberately not in this update.
  // An edit is recorded as a revision with its own actor; overwriting created_by
  // here would quietly reassign the claim to whoever last touched it, and the
  // other two would let a malformed payload move a claim between events or
  // communities.
  const changes = {
    source_id: row.source_id,
    start_year: row.start_year,
    start_month: row.start_month,
    start_day: row.start_day,
    end_year: row.end_year,
    end_month: row.end_month,
    end_day: row.end_day,
    date_precision: row.date_precision,
    precision_decimals: row.precision_decimals,
    is_approximate: row.is_approximate,
    uncertainty_plus: row.uncertainty_plus,
    uncertainty_minus: row.uncertainty_minus,
    original_date_text: row.original_date_text,
    dating_method: row.dating_method,
    chronology: row.chronology,
    evidence: row.evidence,
    notes: row.notes,
  };

  const verdict = editVerdict(event.status, isStaff);

  const { error } = await supabase.from("timeline_date_claims").update(changes).eq("id", claimId);
  if (error) return { error: error.message };

  revalidatePath(timelinePath(community.slug));
  revalidatePath(`${timelinePath(community.slug)}/${event.slug}`);
  return { ok: true, slug: event.slug, returnedToQueue: verdict.returnsToQueue };
}

/**
 * Read a pasted link into source fields.
 *
 * Gated on being able to write to this community's timeline, and not because
 * the result is sensitive: an action that fetches any URL a stranger names is a
 * fetch proxy pointed at our network, and the cheapest way not to run one is to
 * ask who is calling. isPublicHttpUrl covers the rest.
 *
 * Failure is never fatal here. A site that refuses a server-side request has
 * cost the contributor nothing but a moment — the link is still a good source,
 * it just has to be typed, and the message says so.
 */
export async function importSourceFromLink(communitySlug: string, url: string): Promise<LinkReadResult> {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return { ok: false, error: context.error };
  return readSourceLink(url);
}

/**
 * "+ Add underlying source" — the source a Wikipedia article (or anything else)
 * led somebody to.
 *
 * This is the whole point of the chain: an encyclopedia entry is a summary of
 * other people's work, that work is listed at the bottom of it, and following
 * the list is the research habit worth teaching. The new source is a full
 * source in its own right — citable by any other date in the community — that
 * additionally records the route somebody took to reach it.
 *
 * Membership is required and RLS enforces it a second time. The citing source
 * is re-checked against the community rather than trusted from the form.
 */
export async function addUnderlyingSource(
  communitySlug: string,
  citedBySourceId: string,
  draft: unknown
): Promise<{ ok: true; source: TimelineSource } | { ok: false; error: string }> {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return { ok: false, error: context.error };
  const { supabase, community, userId } = context;

  const parsed = sourceDraftSchema.safeParse(draft);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the source details." };
  }

  const citing = await sameCommunitySourceId(supabase, community.id, citedBySourceId);
  if (!citing) return { ok: false, error: "That source is no longer here." };

  const id = await resolveSourceId(supabase, community.id, userId, {
    source_id: null,
    new_source: { ...parsed.data, cited_by_source_id: citing },
  });
  if (!id) return { ok: false, error: "Give the source a title." };

  const { data, error } = await supabase.from("timeline_sources").select("*").eq("id", id).single();
  if (error) return { ok: false, error: error.message };

  revalidatePath(timelinePath(community.slug));
  return { ok: true, source: data };
}

/** Sources this community already has, for the autocomplete in the claim form. */
export async function findTimelineSources(
  communitySlug: string,
  term: string
): Promise<(TimelineSource & { useCount: number })[]> {
  const supabase = await createClient();
  const community = await getCommunityBySlug(supabase, communitySlug);
  if (!community || !communityHasTimeline(community)) return [];

  const sources = await searchTimelineSources(supabase, community.id, term);
  // "Used by 4 dates" is what tells a contributor this is the record their
  // community actually cites, rather than one of three near-identical rows.
  const counts = await countClaimsPerSource(supabase, community.id, sources.map((source) => source.id));
  return sources.map((source) => ({ ...source, useCount: counts.get(source.id) ?? 0 }));
}

/** What has been changed on this event. Staff only — RLS says so as well. */
export async function loadEventRevisions(
  communitySlug: string,
  eventId: string
): Promise<(TimelineRevision & { actor: { username: string | null; full_name: string | null } | null })[]> {
  const supabase = await createClient();
  const community = await getCommunityBySlug(supabase, communitySlug);
  if (!community || !communityHasTimeline(community)) return [];
  return getEventRevisions(supabase, eventId);
}

/**
 * Remove one proposed date.
 *
 * Refused when it is the last one: an event with no date claims cannot be
 * placed on the axis at all, so it would vanish from the timeline while still
 * existing in the database — a record nobody can find and nobody can fix.
 * Deleting the event is the honest way to do that, and says so.
 */
export async function deleteDateClaim(claimId: string, communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community } = context;

  const { data: claim, error: lookupError } = await supabase
    .from("timeline_date_claims")
    .select("id, event_id")
    .eq("id", claimId)
    .eq("community_id", community.id)
    .maybeSingle();
  if (lookupError) return { error: lookupError.message };
  if (!claim) return { ok: true };
  // See updateDateClaim: this removes a date from an EVENT. A period's
  // boundaries are managed with the period.
  if (!claim.event_id) return { error: "That date belongs to a time period, not to an event." };

  const { count, error: countError } = await supabase
    .from("timeline_date_claims")
    .select("id", { count: "exact", head: true })
    .eq("event_id", claim.event_id);
  if (countError) return { error: countError.message };
  if ((count ?? 0) <= 1) {
    return { error: "This is the only proposed date on this event — remove the event itself, or add another date first." };
  }

  const { error } = await supabase.from("timeline_date_claims").delete().eq("id", claimId);
  if (error) return { error: error.message };
  revalidatePath(timelinePath(community.slug));
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Moderation — staff only, enforced by RLS as well as by these checks
// ---------------------------------------------------------------------------

export async function reviewTimelineEvent(
  eventId: string,
  communitySlug: string,
  decision: "published" | "rejected"
) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can approve timeline entries." };

  const { error } = await supabase
    .from("timeline_events")
    .update({ status: decision, reviewed_by: userId, reviewed_at: new Date().toISOString() })
    .eq("id", eventId)
    .eq("community_id", community.id);

  if (error) return { error: error.message };
  revalidatePath(timelinePath(community.slug));
  return { ok: true };
}

/**
 * How prominent a record is when zoomed out — landmark, notable, detail, or
 * null to let the app score it. Staff only: it decides what every reader sees
 * first, which is an editorial call, not a contributor's.
 */
export async function setEventProminence(eventId: string, communitySlug: string, prominence: 1 | 2 | 3 | null) {
  if (prominence !== null && ![1, 2, 3].includes(prominence)) return { error: "That isn't a prominence level." };
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, isStaff } = context;
  if (!isStaff) return { error: "Only staff can decide what shows when zoomed out." };

  const { error } = await supabase
    .from("timeline_events")
    .update({ prominence })
    .eq("id", eventId)
    .eq("community_id", community.id);

  if (error) return { error: error.message };
  revalidatePath(timelinePath(community.slug));
  return { ok: true };
}

export async function deleteTimelineEvent(eventId: string, communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community } = context;

  // Claims and track links cascade with the event.
  const { error } = await supabase.from("timeline_events").delete().eq("id", eventId).eq("community_id", community.id);
  if (error) return { error: error.message };
  revalidatePath(timelinePath(community.slug));
  return { ok: true };
}

/** Create the starter lanes for Compare mode. Once created they are the community's own to rename or delete. */
export async function seedStarterTracks(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can set up the compare lanes." };

  const { data: existing } = await supabase
    .from("timeline_tracks")
    .select("slug")
    .eq("community_id", community.id);
  const taken = new Set((existing ?? []).map((row) => row.slug));

  const rows = STARTER_TRACKS.filter((track) => !taken.has(track.slug)).map((track, index) => ({
    community_id: community.id,
    created_by: userId,
    name: track.name,
    slug: track.slug,
    kind: track.kind,
    color: track.color,
    sort_order: index,
  }));
  if (rows.length === 0) return { ok: true };

  const { error } = await supabase.from("timeline_tracks").insert(rows);
  if (error) return { error: error.message };
  revalidatePath(timelinePath(community.slug));
  return { ok: true };
}

/** Put an event into (or take it out of) a lane. */
/**
 * Seed the Great Pyramid worked example into this community's timeline.
 *
 * The same shape as seedStarterTracks above — staff only, in-app, idempotent —
 * because that is how this feature already seeds things and a second mechanism
 * would be a second thing to keep working. Nothing is written into a community
 * that has not asked for it.
 *
 * IDEMPOTENT BY SLUG AND TITLE. Run twice and the second run is a no-op: the
 * event is matched on its slug within the community, and each source on its
 * title. That matters more than usual here, because the alternative to a
 * no-op is five duplicate claims on a showcase event.
 */
export async function seedShowcaseEvent(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add the worked example." };

  // Already here? Then there is nothing to do, and saying so is better than
  // quietly making a second copy.
  const { data: existing } = await supabase
    .from("timeline_events")
    .select("id, slug, image_url, media")
    .eq("community_id", community.id)
    .eq("slug", SHOWCASE_EVENT_SLUG)
    .maybeSingle();
  if (existing) {
    // Already here, so this is not a seed — it is a repair, and there are two
    // different things to repair.
    //
    // A copy taken before the photographs were part of the worked example has
    // NONE: seeding is a no-op once the event exists, so #430's pictures never
    // reached the communities that took it after #429. Those get the worked
    // example's own photographs, added now.
    //
    // A copy taken after that has them as links to Wikimedia, which is the
    // arrangement that shows empty grey boxes. Those get brought in.
    //
    // Either way it repairs the event in place. A second copy of the Great
    // Pyramid is not what anybody is asking for.
    if (!showcaseNeedsPictures(existing)) return { ok: true as const, slug: existing.slug, broughtIn: 0 };

    const ownMedia = existing.media ?? [];
    const hadNone = ownMedia.length === 0 && !existing.image_url;
    const { pictures, broughtIn, reason } = await bringEventPicturesIn(supabase, {
      // A community that has added its own pictures keeps them; only one that
      // has none at all is given the worked example's.
      pictures: hadNone
        ? { imageUrl: SHOWCASE_EVENT.imageUrl, media: [...SHOWCASE_EVENT.media] }
        : { imageUrl: existing.image_url, media: ownMedia },
      userId,
      slug: SHOWCASE_EVENT_SLUG,
    });

    if (broughtIn > 0 || hadNone) {
      const { error: repairError } = await supabase
        .from("timeline_events")
        .update({ image_url: pictures.imageUrl, media: pictures.media })
        .eq("id", existing.id);
      if (repairError) return { error: repairError.message };
      revalidatePath(timelinePath(community.slug));
    }
    // Logged as well as returned: the reason is worth having in the server log
    // even when the person who pressed the button has already moved on.
    if (reason) console.error("Bringing the worked example's pictures in:", reason);
    return { ok: true as const, slug: existing.slug, broughtIn, reason };
  }

  // Sources first: the claims need their ids. Reuse a source the community
  // already has under the same title rather than adding a near-duplicate —
  // the same rule the source picker teaches contributors.
  const { data: known } = await supabase
    .from("timeline_sources")
    .select("id, title")
    .eq("community_id", community.id);
  const byTitle = new Map((known ?? []).map((row) => [row.title, row.id]));
  const sourceIds = new Map<string, string>();

  for (const source of SHOWCASE_SOURCES) {
    const already = byTitle.get(source.title);
    if (already) {
      sourceIds.set(source.key, already);
      continue;
    }
    const { data, error } = await supabase
      .from("timeline_sources")
      .insert({
        community_id: community.id,
        created_by: userId,
        title: source.title,
        author: source.author ?? null,
        publisher: source.publisher ?? null,
        work_title: source.workTitle ?? null,
        reference: source.reference ?? null,
        url: source.url ?? null,
        source_type: source.sourceType,
        notes: source.notes,
        published_year: source.publishedYear ?? null,
        published_display: source.publishedDisplay ?? "",
        published_is_approximate: false,
      })
      .select("id")
      .single();
    if (error) return { error: error.message };
    sourceIds.set(source.key, data.id);
  }

  // The citation chain, wired once every source has an id. Only where the
  // relationship is genuinely true — Wikipedia really does cite these papers.
  for (const source of SHOWCASE_SOURCES) {
    if (!source.citedBy) continue;
    const child = sourceIds.get(source.key);
    const parent = sourceIds.get(source.citedBy);
    if (!child || !parent) continue;
    await supabase.from("timeline_sources").update({ cited_by_source_id: parent }).eq("id", child);
  }

  // The photographs, copied into this community's own storage before the event
  // is written, so the event never carries a URL that points somewhere we do
  // not control. Anything that cannot be copied keeps its original URL, which
  // is no worse than the behaviour this replaces.
  const { pictures: seedPictures, broughtIn: seedBroughtIn, reason: seedReason } = await bringEventPicturesIn(supabase, {
    pictures: { imageUrl: SHOWCASE_EVENT.imageUrl, media: [...SHOWCASE_EVENT.media] },
    userId,
    slug: SHOWCASE_EVENT_SLUG,
  });

  const { data: event, error: eventError } = await supabase
    .from("timeline_events")
    .insert({
      community_id: community.id,
      created_by: userId,
      slug: SHOWCASE_EVENT.slug,
      title: SHOWCASE_EVENT.title,
      summary: SHOWCASE_EVENT.summary,
      description: SHOWCASE_EVENT.description,
      category: SHOWCASE_EVENT.category,
      subcategory: SHOWCASE_EVENT.subcategory,
      event_type: SHOWCASE_EVENT.eventType,
      event_type_note: SHOWCASE_EVENT.eventTypeNote,
      tags: SHOWCASE_EVENT.tags,
      people: SHOWCASE_EVENT.people,
      civilisations: SHOWCASE_EVENT.civilisations,
      location_name: SHOWCASE_EVENT.locationName,
      lat: SHOWCASE_EVENT.lat,
      lng: SHOWCASE_EVENT.lng,
      image_url: seedPictures.imageUrl,
      media: seedPictures.media,
      // Staff are seeding it, so it goes straight in — the same as anything
      // else staff add. RLS allows this only because isStaff was checked above.
      status: "published",
    })
    .select("id, slug")
    .single();
  if (eventError) return { error: eventError.message };

  const rows = SHOWCASE_CLAIMS.map((claim) => ({
    event_id: event.id,
    community_id: community.id,
    created_by: userId,
    source_id: claim.sourceKey ? sourceIds.get(claim.sourceKey) ?? null : null,
    start_year: claim.startYear ?? null,
    end_year: claim.endYear ?? null,
    date_precision: claim.datePrecision,
    is_approximate: claim.isApproximate,
    original_date_text: claim.originalDateText,
    dating_method: claim.datingMethod,
    chronology: claim.chronology,
    evidence: claim.evidence,
    notes: claim.notes ?? null,
  }));

  const { data: insertedClaims, error: claimError } = await supabase
    .from("timeline_date_claims")
    .insert(rows)
    .select("id, original_date_text");
  if (claimError) {
    // An event with no dates cannot be drawn. Take it back out rather than
    // leave a showcase entry that the timeline cannot show.
    await supabase.from("timeline_events").delete().eq("id", event.id);
    return { error: claimError.message };
  }

  // The further sources on each claim — the supporting evidence, the published
  // criticism, the context. Matched back to the claim by its date text, which
  // is unique within this seed and is what the insert returned.
  const claimIdByText = new Map<string, string>(
    (insertedClaims ?? []).map((row) => [row.original_date_text, row.id])
  );
  const citationRows = SHOWCASE_CLAIMS.flatMap((claim) => {
    const claimId = claimIdByText.get(claim.originalDateText);
    if (!claimId) return [];
    return (claim.citations ?? []).flatMap((citation, index) => {
      const sourceId = sourceIds.get(citation.sourceKey);
      if (!sourceId) return [];
      return [{
        claim_id: claimId,
        source_id: sourceId,
        community_id: community.id,
        created_by: userId,
        relation: citation.relation,
        note: citation.note,
        sort_order: index,
      }];
    });
  });

  if (citationRows.length > 0) {
    const { error: citationError } = await supabase.from("timeline_claim_sources").insert(citationRows);
    // Not fatal: the event and its claims are the entry, and an entry missing
    // its further reading is worth far more than no entry at all.
    // Logged whole: the first time this failed, `.message` was undefined and
    // the log said "Showcase citations: undefined", which told nobody anything.
    if (citationError) console.error("Showcase citations failed:", JSON.stringify(citationError));
  }

  // File it into the Ancient Egypt lane where the community has one, so the
  // event shows up in Compare rather than only on the main strip. Best-effort:
  // a community that never seeded the starter lanes still gets the event.
  const { data: track } = await supabase
    .from("timeline_tracks")
    .select("id")
    .eq("community_id", community.id)
    .eq("slug", SHOWCASE_EVENT.trackSlug)
    .maybeSingle();
  if (track) {
    await supabase
      .from("timeline_event_tracks")
      .insert({ event_id: event.id, track_id: track.id, community_id: community.id });
  }

  revalidatePath(timelinePath(community.slug));
  if (seedReason) console.error("Bringing the worked example's pictures in:", seedReason);
  return { ok: true as const, slug: event.slug, broughtIn: seedBroughtIn, reason: seedReason };
}

/**
 * Seed a prepared dataset into this community's timeline.
 *
 * One function for both of them — the Great Pyramid's neighbours, Hannibal,
 * and the Middle Pleistocene — because they are the same operation over
 * different data, and two copies of this would be two things to keep correct.
 *
 * IDEMPOTENT PER EVENT, NOT PER DATASET. An event already present under its
 * slug is skipped whole: its claims are not touched, its citations are not
 * re-added, and anything a community has edited stays edited. Run it twice and
 * the second run adds nothing; run it after a community has deleted three of
 * seventeen and only those three come back.
 *
 * SOURCES ARE MATCHED ON TITLE AND AUTHOR. This dataset cites two different
 * books both called "Hannibal" — Lancel's and Hunt's. Keyed on title alone the
 * second would silently reuse the first, and a claim about the Col du Clapier
 * would end up attributed to a book that never mentions it. Attribution is the
 * whole point of this feature, so the key includes the author.
 *
 * PARTIAL FAILURE DOES NOT ROLL THE WHOLE THING BACK. If one event fails to
 * insert, the ones already added stay and the count comes back honest. An
 * event whose CLAIMS fail is removed again, because an event with no dates
 * cannot be drawn on a timeline.
 */
/**
 * Insert this dataset's sources, reusing any the community already has.
 *
 * Split out of seedDataset because the time periods need exactly this and none
 * of the rest of it: a period is not an event, has no pictures and no lane, but
 * its boundary claims cite the same kind of source in the same table. Two
 * copies of this loop would have been two places for "have we already got this
 * one?" to be answered differently.
 *
 * Returns the seed key → source id map the claims are written against.
 */
async function resolveSeedSources(
  supabase: SupabaseClient<Database>,
  community: Community,
  userId: string,
  seedSources: SeedSource[]
): Promise<{ error: string } | { ok: true; sourceIds: Map<string, string> }> {
  // TITLE AND AUTHOR, NOT TITLE. Two books called "Hannibal" by two people are
  // two sources, and keying on the title alone silently merged them.
  const sourceKeyOf = (title: string, author: string | null | undefined) =>
    `${title.trim().toLowerCase()}|${(author ?? "").trim().toLowerCase()}`;

  const { data: known } = await supabase
    .from("timeline_sources")
    .select("id, title, author")
    .eq("community_id", community.id);
  const byTitle = new Map((known ?? []).map((row) => [sourceKeyOf(row.title, row.author), row.id]));
  const sourceIds = new Map<string, string>();

  for (const source of seedSources) {
    const already = byTitle.get(sourceKeyOf(source.title, source.author));
    if (already) {
      sourceIds.set(source.key, already);
      continue;
    }
    const { data, error } = await supabase
      .from("timeline_sources")
      .insert({
        community_id: community.id,
        created_by: userId,
        title: source.title,
        author: source.author ?? null,
        publisher: source.publisher ?? null,
        work_title: source.workTitle ?? null,
        reference: source.reference ?? null,
        url: source.url ?? null,
        source_type: source.sourceType,
        notes: source.notes,
        published_year: source.publishedYear ?? null,
        published_display: source.publishedDisplay ?? "",
        published_is_approximate: false,
      })
      .select("id")
      .single();
    if (error) return { error: error.message };
    sourceIds.set(source.key, data.id);
    // Added to the map as well as the list: two entries in one file that are
    // the same work would otherwise be inserted twice in a single run.
    byTitle.set(sourceKeyOf(source.title, source.author), data.id);
  }

  // The citation chain, wired once every source has an id.
  for (const source of seedSources) {
    if (!source.citedBy) continue;
    const child = sourceIds.get(source.key);
    const parent = sourceIds.get(source.citedBy);
    if (!child || !parent) continue;
    await supabase.from("timeline_sources").update({ cited_by_source_id: parent }).eq("id", child);
  }

  return { ok: true, sourceIds };
}

async function seedDataset(
  supabase: SupabaseClient<Database>,
  community: Community,
  userId: string,
  dataset: {
    events: SeedEvent[];
    sources: SeedSource[];
    track: SeedTrack;
    label: string;
    links?: SeedEventLink[];
    /**
     * Write the records with their pictures still at Commons (credits fetched
     * as usual) and leave the copying to "Bring hotlinked pictures in", which
     * works to a time budget. For a dataset with hundreds of pictures, copying
     * them all inside this one request would outlast it.
     */
    copyPicturesLater?: boolean;
    /** Slugs of records other datasets seeded, to be filed in this lane too. Never duplicated. */
    alsoInTrack?: string[];
  }
): Promise<
  { error: string } | { ok: true; added: number; skipped: number; failed: number; repaired: number; linked: number }
> {
  const {
    events: seedEvents,
    sources: seedSources,
    track,
    label,
    links: seedLinks = [],
    copyPicturesLater = false,
    alsoInTrack = [],
  } = dataset;

  // --- The lane -------------------------------------------------------------
  const { data: existingTrack } = await supabase
    .from("timeline_tracks")
    .select("id")
    .eq("community_id", community.id)
    .eq("slug", track.slug)
    .maybeSingle();

  let trackId = existingTrack?.id ?? null;
  if (!trackId) {
    const { data: newTrack } = await supabase
      .from("timeline_tracks")
      .insert({
        community_id: community.id,
        created_by: userId,
        name: track.name,
        slug: track.slug,
        kind: track.kind,
        color: track.color,
        sort_order: 50,
      })
      .select("id")
      .single();
    trackId = newTrack?.id ?? null;
  }

  // --- The sources ----------------------------------------------------------
  const resolved = await resolveSeedSources(supabase, community, userId, seedSources);
  if ("error" in resolved) return resolved;
  const { sourceIds } = resolved;

  // --- The events -----------------------------------------------------------
  const { data: presentRows } = await supabase
    .from("timeline_events")
    .select("slug")
    .eq("community_id", community.id)
    .in("slug", seedEvents.map((event) => event.slug));
  const present = new Set((presentRows ?? []).map((row) => row.slug));

  let added = 0;
  const skipped: string[] = [];
  const failed: string[] = [];

  let repaired = 0;

  for (const seed of seedEvents) {
    if (present.has(seed.slug)) {
      skipped.push(seed.slug);
      // ALREADY HERE — BUT PERHAPS WITHOUT ALL OF ITS PICTURES.
      //
      // A community that took this dataset before the pictures were part of it
      // has events that were never offered any, and skipping the event skips
      // them for ever. This used to top up only an event with NO pictures at
      // all — which left a worse case untouched: an event seeded when the
      // dataset offered ONE picture stayed at one for ever, however many were
      // added afterwards. Göbekli Tepe carries four and was showing one.
      //
      // So what is missing is worked out picture by picture, BY CAPTION. A
      // caption is stored exactly as the seed wrote it (only the credit is
      // added, and that goes in its own field), so it identifies a seeded
      // picture reliably — and anything a community added itself has a caption
      // no seed claims, so it is never matched, never replaced, and never
      // reordered. Missing pictures are appended; nothing is ever removed.
      if (seed.imageUrl || seed.media?.length) {
        const { data: existing } = await supabase
          .from("timeline_events")
          .select("id, image_url, media")
          .eq("community_id", community.id)
          .eq("slug", seed.slug)
          .maybeSingle();
        if (existing) {
          const have = (existing.media ?? []) as StoredPicture[];
          const { missing, needsCover, count } = pictureTopUp(
            { image_url: existing.image_url, media: have },
            { imageUrl: seed.imageUrl, media: seed.media }
          );
          if (count > 0) {
            const { pictures, broughtIn } = await bringEventPicturesIn(supabase, {
              pictures: { imageUrl: needsCover ? seed.imageUrl ?? null : null, media: [...missing] },
              userId,
              slug: seed.slug,
            });
            await supabase
              .from("timeline_events")
              .update({
                image_url: existing.image_url ?? pictures.imageUrl,
                media: [...have, ...pictures.media],
              })
              .eq("id", existing.id);
            if (broughtIn > 0) repaired++;
          }
        }
      }
      continue;
    }

    // Copied into the community's own storage before the event is written, so
    // it never carries an address pointing somewhere we do not control —
    // unless the dataset is too large for that, in which case only the credits
    // are fetched now and the hotlinked-pictures pass does the copying.
    const seedPictures = { imageUrl: seed.imageUrl ?? null, media: [...(seed.media ?? [])] };
    const { pictures } = copyPicturesLater
      ? { pictures: { imageUrl: seedPictures.imageUrl, media: (await resolveCredits(seedPictures)).media } }
      : await bringEventPicturesIn(supabase, { pictures: seedPictures, userId, slug: seed.slug });

    const { data: event, error: eventError } = await supabase
      .from("timeline_events")
      .insert({
        community_id: community.id,
        created_by: userId,
        slug: seed.slug,
        title: seed.title,
        summary: seed.summary,
        description: seed.description,
        category: seed.category,
        subcategory: seed.subcategory ?? null,
        event_type: seed.eventType,
        event_type_note: seed.eventTypeNote ?? null,
        tags: seed.tags,
        people: seed.people ?? [],
        civilisations: seed.civilisations ?? [],
        motifs: seed.motifs ?? [],
        location_name: seed.locationName ?? null,
        lat: seed.lat ?? null,
        lng: seed.lng ?? null,
        image_url: pictures.imageUrl,
        media: pictures.media,
        status: "published",
      })
      .select("id, slug")
      .single();
    if (eventError || !event) {
      failed.push(seed.slug);
      continue;
    }

    const claimRows = seed.claims.map((claim) => ({
      event_id: event.id,
      community_id: community.id,
      created_by: userId,
      source_id: claim.sourceKey ? sourceIds.get(claim.sourceKey) ?? null : null,
      // Undefined becomes null: a claim that places nothing on the axis, which
      // the database accepts only alongside a positionless temporal type.
      start_year: claim.startYear ?? null,
      start_month: claim.startMonth ?? null,
      start_day: claim.startDay ?? null,
      end_year: claim.endYear ?? null,
      date_precision: claim.datePrecision,
      precision_decimals: claim.precisionDecimals ?? 0,
      temporal_claim_type: claim.temporalClaimType ?? null,
      duration_years: claim.durationYears ?? null,
      what_is_dated: claim.whatIsDated ?? null,
      date_convention: claim.dateConvention ?? null,
      convention_reference_year: claim.conventionReferenceYear ?? null,
      // A stated measurement error, kept as one. See SeedClaim: a tolerance is
      // never folded into end_year, because "609 ± 40 ka" and "700–500 ka" are
      // different assertions about different things.
      uncertainty_plus: claim.uncertaintyPlus ?? null,
      uncertainty_minus: claim.uncertaintyMinus ?? null,
      is_approximate: claim.isApproximate,
      original_date_text: claim.originalDateText,
      dating_method: claim.datingMethod,
      chronology: claim.chronology,
      evidence: claim.evidence,
      notes: claim.notes ?? null,
      // Only sent when the seed sets them, so a dataset written before these
      // columns existed sends exactly the row it always did.
      ...(claim.evidenceStrength ? { evidence_strength: claim.evidenceStrength } : {}),
      ...(claim.evidenceKind ? { evidence_kind: claim.evidenceKind } : {}),
    }));

    const { data: insertedClaims, error: claimError } = await supabase
      .from("timeline_date_claims")
      .insert(claimRows)
      .select("id, original_date_text");
    if (claimError) {
      // An event with no dates cannot be drawn. Take it back out rather than
      // leave an entry the timeline cannot place.
      await supabase.from("timeline_events").delete().eq("id", event.id);
      failed.push(seed.slug);
      continue;
    }

    // MEASUREMENTS. Optional, and absent from every dataset before the
    // tallest-humans one, so a seed with none behaves exactly as it always did.
    //
    // Deliberately NOT fatal. A missing date leaves an event that cannot be
    // drawn, so the event is taken back out above; a missing measurement leaves
    // a record that is merely less complete, and deleting a person because one
    // height failed to insert would be the wrong trade.
    if (seed.measurements?.length) {
      const measurementRows = seed.measurements.map((m) => ({
        event_id: event.id,
        source_id: m.sourceKey ? sourceIds.get(m.sourceKey) ?? null : null,
        what_is_measured: m.whatIsMeasured,
        // Undefined becomes null: a claim with no figure, which the database
        // accepts only alongside a stated reason for having none.
        value_cm: m.valueCm ?? null,
        value_absent_reason: m.valueAbsentReason ?? null,
        original_value_text: m.originalValueText,
        value_low_cm: m.valueLowCm ?? null,
        value_high_cm: m.valueHighCm ?? null,
        measurement_kind: m.measurementKind,
        measurement_method: m.measurementMethod,
        evidence_status: m.evidenceStatus,
        directly_measured: m.directlyMeasured ?? false,
        measured_on: m.measuredOn ?? null,
        measured_by: m.measuredBy ?? null,
        evidence: m.evidence,
        notes: m.notes ?? null,
      }));
      await supabase.from("timeline_measurement_claims").insert(measurementRows);
    }

    // THE INTERPRETIVE CHAIN. Optional, and absent from every dataset written
    // before this one, so a seed with no passages behaves exactly as it did.
    //
    // Two inserts rather than one, because a layer hangs off a passage and
    // needs its id. Passages go in together so the ids come back in one round
    // trip, then every layer in the event is written in a second.
    //
    // Deliberately NOT fatal, for the same reason measurements are not: a
    // missing date leaves an event that cannot be drawn and is taken back out
    // above, while a missing passage leaves a record that is merely less
    // complete. Deleting a record of the Contendings because one transliteration
    // failed to insert would be the wrong trade.
    if (seed.passages?.length) {
      const passageRows = seed.passages.map((passage, index) => ({
        event_id: event.id,
        community_id: community.id,
        created_by: userId,
        source_id: passage.sourceKey ? sourceIds.get(passage.sourceKey) ?? null : null,
        label: passage.label,
        reference: passage.reference ?? null,
        object_name: passage.objectName ?? null,
        holding_institution: passage.holdingInstitution ?? null,
        accession_number: passage.accessionNumber ?? null,
        notes: passage.notes ?? null,
        sort_order: index,
      }));

      const { data: insertedPassages, error: passageError } = await supabase
        .from("timeline_text_passages")
        .insert(passageRows)
        .select("id, label");

      if (passageError) {
        console.error(`${label} passages failed:`, JSON.stringify(passageError));
      } else {
        // Matched back by label — unique within an event for exactly this
        // reason, the same contract original_date_text carries for claims.
        const passageIdByLabel = new Map<string, string>(
          (insertedPassages ?? []).map((row) => [row.label, row.id])
        );
        const layerRows = seed.passages.flatMap((passage) => {
          const passageId = passageIdByLabel.get(passage.label);
          if (!passageId) return [];
          return passage.layers.map((textLayer, index) => ({
            passage_id: passageId,
            community_id: community.id,
            created_by: userId,
            source_id: textLayer.sourceKey ? sourceIds.get(textLayer.sourceKey) ?? null : null,
            layer: textLayer.layer,
            // Undefined becomes null: a layer with no text, which the database
            // accepts only alongside a stated reason for having none — the
            // copyrighted-translation case.
            content: textLayer.content ?? null,
            content_absent_reason: textLayer.contentAbsentReason ?? null,
            language: textLayer.language ?? null,
            script: textLayer.script ?? null,
            viewpoint: textLayer.viewpoint ?? null,
            evidence: textLayer.evidence,
            notes: textLayer.notes ?? null,
            sort_order: index,
          }));
        });
        if (layerRows.length > 0) {
          const { error: layerError } = await supabase.from("timeline_text_layers").insert(layerRows);
          if (layerError) console.error(`${label} text layers failed:`, JSON.stringify(layerError));
        }
      }
    }

    // CLAIM GENEALOGY. The chain that runs the other way: forwards, through
    // the people who repeated a claim. Optional and non-fatal for the same
    // reason passages are — a record missing a genealogy is less complete, not
    // undrawable.
    //
    // Same two-insert shape as passages, and the links are matched back to
    // their genealogy by the claim text, which is unique within an event for
    // exactly that reason.
    if (seed.genealogies?.length) {
      const genealogyRows = seed.genealogies.map((genealogy, index) => ({
        event_id: event.id,
        community_id: community.id,
        created_by: userId,
        claim: genealogy.claim,
        verdict: genealogy.verdict,
        verdict_evidence: genealogy.verdictEvidence,
        what_would_change_this: genealogy.whatWouldChangeThis,
        sort_order: index,
      }));

      const { data: insertedGenealogies, error: genealogyError } = await supabase
        .from("timeline_claim_genealogies")
        .insert(genealogyRows)
        .select("id, claim");

      if (genealogyError) {
        console.error(`${label} genealogies failed:`, JSON.stringify(genealogyError));
      } else {
        const genealogyIdByClaim = new Map<string, string>(
          (insertedGenealogies ?? []).map((row) => [row.claim, row.id])
        );
        const linkRows = seed.genealogies.flatMap((genealogy) => {
          const genealogyId = genealogyIdByClaim.get(genealogy.claim);
          if (!genealogyId) return [];
          return genealogy.links.map((genealogyLink, index) => ({
            genealogy_id: genealogyId,
            community_id: community.id,
            created_by: userId,
            source_id: genealogyLink.sourceKey ? sourceIds.get(genealogyLink.sourceKey) ?? null : null,
            stage: genealogyLink.stage,
            who: genealogyLink.who,
            year: genealogyLink.year ?? null,
            reference: genealogyLink.reference ?? null,
            // A link nobody has opened is written as one, which the database
            // accepts only alongside a stated reason. That row is worth more
            // than a row repeating what the NEXT link claims it says.
            says: genealogyLink.says ?? null,
            says_absent_reason: genealogyLink.saysAbsentReason ?? null,
            adds: genealogyLink.adds ?? null,
            citation_status: genealogyLink.citationStatus ?? null,
            notes: genealogyLink.notes ?? null,
            sort_order: index,
          }));
        });
        if (linkRows.length > 0) {
          const { error: linkError } = await supabase.from("timeline_genealogy_links").insert(linkRows);
          if (linkError) console.error(`${label} genealogy links failed:`, JSON.stringify(linkError));
        }
      }
    }

    // Citations, matched back to their claim by its date text — unique within
    // each event for exactly this reason.
    const claimIdByText = new Map<string, string>(
      (insertedClaims ?? []).map((row) => [row.original_date_text, row.id])
    );
    const citationRows = seed.claims.flatMap((claim) => {
      const claimId = claimIdByText.get(claim.originalDateText);
      if (!claimId) return [];
      return (claim.citations ?? []).flatMap((citation, index) => {
        const sourceId = sourceIds.get(citation.sourceKey);
        if (!sourceId) return [];
        return [{
          claim_id: claimId,
          source_id: sourceId,
          community_id: community.id,
          created_by: userId,
          relation: citation.relation,
          note: citation.note,
          sort_order: index,
        }];
      });
    });
    if (citationRows.length > 0) {
      const { error: citationError } = await supabase.from("timeline_claim_sources").insert(citationRows);
      // Not fatal, for the same reason as the worked example: an entry missing
      // its further reading is worth far more than no entry at all.
      if (citationError) console.error(`${label} citations failed:`, JSON.stringify(citationError));
    }

    // STRUCTURED PROFILE (Human Origins). Optional and non-fatal, like
    // measurements: a record missing its profile is less complete, not
    // undrawable, and its dates are claims either way.
    if (seed.profile) {
      const { error: profileError } = await supabase.from("timeline_event_profiles").upsert(
        {
          event_id: event.id,
          community_id: community.id,
          created_by: userId,
          kind: seed.profile.kind,
          data: seed.profile.data,
        },
        { onConflict: "event_id", ignoreDuplicates: true }
      );
      if (profileError) console.error(`${label} profile failed:`, JSON.stringify(profileError));
    }

    if (trackId) {
      await supabase
        .from("timeline_event_tracks")
        .insert({ event_id: event.id, track_id: trackId, community_id: community.id });
    }

    added++;
  }

  // --- Profiles for records that were already here ----------------------------
  //
  // A record reused from another dataset (Homo heidelbergensis from Deep time,
  // Jebel Irhoud from the Moors) is skipped above because it exists — but this
  // dataset brings it a structured profile, which is added if it has none.
  // Never overwritten: ignoreDuplicates leaves any existing profile alone.
  const presentWithProfile = seedEvents.filter((seed) => present.has(seed.slug) && seed.profile);
  if (presentWithProfile.length > 0) {
    const { data: presentIds } = await supabase
      .from("timeline_events")
      .select("id, slug")
      .eq("community_id", community.id)
      .in("slug", presentWithProfile.map((seed) => seed.slug));
    const idBySlug = new Map((presentIds ?? []).map((row) => [row.slug, row.id]));
    const profileRows = presentWithProfile.flatMap((seed) => {
      const eventId = idBySlug.get(seed.slug);
      return eventId && seed.profile
        ? [{ event_id: eventId, community_id: community.id, created_by: userId, kind: seed.profile.kind, data: seed.profile.data }]
        : [];
    });
    if (profileRows.length > 0) {
      const { error: profileError } = await supabase
        .from("timeline_event_profiles")
        .upsert(profileRows, { onConflict: "event_id", ignoreDuplicates: true });
      if (profileError) console.error(`${label} profiles for present records failed:`, JSON.stringify(profileError));
    }
  }

  // --- Records another dataset already seeded, filed in this lane too -------
  //
  // A record that exists already (Jebel Irhoud from the Moors track, the
  // first arrival in Sahul from Early Australia) is NOT written a second time.
  // It is added to this lane as well, so the lane reads whole without a
  // duplicate. Absent records are skipped; nothing is ever removed.
  if (trackId && alsoInTrack.length > 0) {
    const { data: shared } = await supabase
      .from("timeline_events")
      .select("id")
      .eq("community_id", community.id)
      .in("slug", alsoInTrack);
    const sharedIds = (shared ?? []).map((row) => row.id);
    if (sharedIds.length > 0) {
      const { data: already } = await supabase
        .from("timeline_event_tracks")
        .select("event_id")
        .eq("track_id", trackId)
        .in("event_id", sharedIds);
      const have = new Set((already ?? []).map((row) => row.event_id));
      const rows = sharedIds
        .filter((id) => !have.has(id))
        .map((id) => ({ event_id: id, track_id: trackId!, community_id: community.id }));
      if (rows.length > 0) await supabase.from("timeline_event_tracks").insert(rows);
    }
  }

  // --- The relationships ----------------------------------------------------
  //
  // Written last, because an edge can point forwards to a record that had not
  // been inserted when its own turn came round.
  const linked = await syncSeedLinks(supabase, community.id, userId, seedLinks, sourceIds, label);

  return { ok: true as const, added, skipped: skipped.length, failed: failed.length, repaired, linked };
}

/**
 * Insert the edges of a seeded dataset that this community does not have yet.
 *
 * SHARED BY THE SEEDER AND THE REFRESH, and that is the point. Relationships
 * arrived after both datasets had already been taken, so every community that
 * had Atlantis or Lemuria would otherwise have kept a version of them with no
 * cross-references at all — which is most of what there is to know about
 * Lemuria. The refresh exists for exactly that situation, so it runs this too.
 *
 * IDEMPOTENT BY READING WHAT IS THERE rather than by upserting: the uniqueness
 * rule is an expression index over coalesce(viewpoint, ''), and an upsert
 * cannot name an expression index.
 *
 * IT ONLY EVER ADDS. An edge already present is left exactly as it is, note and
 * all — somebody may have rewritten it, and a maintenance job that overwrites a
 * person's words is worse than one that does nothing. The same rule the claim
 * refresh follows, arrived at more cheaply here because an edge has no dates to
 * reconcile: its identity IS its (pair, relation, viewpoint).
 */
async function syncSeedLinks(
  supabase: SupabaseClient<Database>,
  communityId: string,
  userId: string,
  seedLinks: SeedEventLink[],
  sourceIds: Map<string, string>,
  label: string
): Promise<number> {
  if (seedLinks.length === 0) return 0;

  const slugs = [...new Set(seedLinks.flatMap((link) => [link.from, link.to]))];
  const { data: linkedEvents } = await supabase
    .from("timeline_events")
    .select("id, slug")
    .eq("community_id", communityId)
    .in("slug", slugs);
  const idBySlug = new Map((linkedEvents ?? []).map((row) => [row.slug, row.id]));

  const { data: existingLinks } = await supabase
    .from("timeline_event_links")
    .select("from_event_id, to_event_id, relation, viewpoint")
    .eq("community_id", communityId);
  const already = new Set(
    (existingLinks ?? []).map((row) => `${row.from_event_id}|${row.to_event_id}|${row.relation}|${row.viewpoint ?? ""}`)
  );

  const linkRows = seedLinks.flatMap((link, index) => {
    const from = idBySlug.get(link.from);
    const to = idBySlug.get(link.to);
    // A record the community never took, or took and deleted. The edge is
    // simply not written — half an edge is not a thing.
    if (!from || !to || from === to) return [];
    const key = `${from}|${to}|${link.relation}|${link.viewpoint ?? ""}`;
    if (already.has(key)) return [];
    already.add(key);
    return [{
      community_id: communityId,
      created_by: userId,
      from_event_id: from,
      to_event_id: to,
      relation: link.relation,
      viewpoint: link.viewpoint ?? null,
      source_id: link.sourceKey ? sourceIds.get(link.sourceKey) ?? null : null,
      note: link.note,
      sort_order: index,
    }];
  });

  if (linkRows.length === 0) return 0;

  const { error } = await supabase.from("timeline_event_links").insert(linkRows);
  // Not fatal, for the same reason citations are not: records without their
  // cross-references are worth far more than no records at all.
  if (error) {
    console.error(`${label} links failed:`, JSON.stringify(error));
    return 0;
  }
  return linkRows.length;
}

/**
 * The fifteen time periods, and their boundary claims. See period-seed.ts.
 *
 * IDEMPOTENT BY SLUG, like every other seeder here: a period already present is
 * left exactly as it is, including any edits the community has made to it. A
 * second run adds what is missing and touches nothing else, which matters more
 * for periods than for events — a period is the frame everything else is read
 * against, and silently rewriting one would change the meaning of every event
 * inside it.
 *
 * Staff only, matching the RLS on the table. A period is not a contribution.
 */
export async function seedTimePeriods(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add the time periods." };

  const resolved = await resolveSeedSources(supabase, community, userId, PERIOD_SOURCES);
  if ("error" in resolved) return resolved;
  const { sourceIds } = resolved;

  const { data: presentRows } = await supabase
    .from("timeline_periods")
    .select("id, slug")
    .eq("community_id", community.id)
    .in("slug", PERIODS.map((period) => period.slug));
  const idBySlug = new Map((presentRows ?? []).map((row) => [row.slug, row.id]));

  let added = 0;
  let skipped = 0;
  let failed = 0;

  for (const seed of PERIODS) {
    if (idBySlug.has(seed.slug)) {
      skipped++;
      continue;
    }

    // Copied into the community's own storage, and the credits resolved from
    // each picture's own source, before the period is written — the same call
    // an event makes, so a period picture cannot end up on a different footing
    // from an event one.
    const { pictures } = await bringEventPicturesIn(supabase, {
      pictures: { imageUrl: seed.imageUrl ?? null, media: [...(seed.media ?? [])] },
      userId,
      slug: seed.slug,
    });

    const { data: period, error: periodError } = await supabase
      .from("timeline_periods")
      .insert({
        community_id: community.id,
        created_by: userId,
        slug: seed.slug,
        name: seed.name,
        aliases: seed.aliases ?? [],
        summary: seed.summary,
        description: seed.description,
        period_type: seed.periodType,
        framework: seed.framework ?? null,
        defining_criteria: seed.definingCriteria ?? null,
        evidence: seed.evidence ?? null,
        interpretation: seed.interpretation ?? null,
        region: seed.region ?? null,
        display_priority: seed.displayPriority ?? 0,
        image_url: pictures.imageUrl,
        media: pictures.media,
        status: "published",
      })
      .select("id, slug")
      .single();
    if (periodError || !period) {
      failed++;
      continue;
    }

    const claimRows = seed.claims.map((claim) => ({
      period_id: period.id,
      community_id: community.id,
      created_by: userId,
      source_id: claim.sourceKey ? sourceIds.get(claim.sourceKey) ?? null : null,
      start_year: claim.startYear,
      start_month: claim.startMonth ?? null,
      start_day: claim.startDay ?? null,
      end_year: claim.endYear ?? null,
      date_precision: claim.datePrecision,
      precision_decimals: claim.precisionDecimals ?? 0,
      uncertainty_plus: claim.uncertaintyPlus ?? null,
      uncertainty_minus: claim.uncertaintyMinus ?? null,
      is_approximate: claim.isApproximate,
      // The two columns a boundary needs that an event's date does not.
      region: claim.region ?? null,
      is_ongoing: claim.isOngoing ?? false,
      original_date_text: claim.originalDateText,
      dating_method: claim.datingMethod,
      chronology: claim.chronology,
      evidence: claim.evidence,
      notes: claim.notes ?? null,
      // Only sent when the seed sets them, so a dataset written before these
      // columns existed sends exactly the row it always did.
      ...(claim.evidenceStrength ? { evidence_strength: claim.evidenceStrength } : {}),
      ...(claim.evidenceKind ? { evidence_kind: claim.evidenceKind } : {}),
    }));

    const { data: insertedClaims, error: claimError } = await supabase
      .from("timeline_date_claims")
      .insert(claimRows)
      .select("id, original_date_text");
    if (claimError) {
      // A period with no boundaries cannot be drawn and cannot be reasoned
      // about. Take it back out rather than leave a band with no extent.
      await supabase.from("timeline_periods").delete().eq("id", period.id);
      failed++;
      continue;
    }

    const claimIdByText = new Map<string, string>(
      (insertedClaims ?? []).map((row) => [row.original_date_text, row.id])
    );
    const citationRows = seed.claims.flatMap((claim) => {
      const claimId = claimIdByText.get(claim.originalDateText);
      if (!claimId) return [];
      return (claim.citations ?? []).flatMap((citation, index) => {
        const sourceId = sourceIds.get(citation.sourceKey);
        if (!sourceId) return [];
        return [{
          claim_id: claimId,
          source_id: sourceId,
          community_id: community.id,
          created_by: userId,
          relation: citation.relation,
          note: citation.note,
          sort_order: index,
        }];
      });
    });
    if (citationRows.length > 0) {
      const { error: citationError } = await supabase.from("timeline_claim_sources").insert(citationRows);
      // Not fatal: a boundary missing its published dispute is worth more than
      // no boundary at all.
      if (citationError) console.error("Period citations failed:", JSON.stringify(citationError));
    }

    idBySlug.set(period.slug, period.id);
    added++;
  }

  // The edges, once every period has an id. Written after the loop because a
  // link can point forwards to a period that had not been inserted yet.
  const linkRows = PERIOD_LINKS.flatMap((link) => {
    const from = idBySlug.get(link.from);
    const to = idBySlug.get(link.to);
    if (!from || !to) return [];
    return [{ community_id: community.id, from_period_id: from, to_period_id: to, relation: link.relation }];
  });
  if (linkRows.length > 0) {
    // Idempotent: the primary key is (from, to, relation), so a second run
    // conflicts on every row and changes nothing.
    const { error: linkError } = await supabase
      .from("timeline_period_links")
      .upsert(linkRows, { onConflict: "from_period_id,to_period_id,relation", ignoreDuplicates: true });
    if (linkError) console.error("Period links failed:", JSON.stringify(linkError));
  }

  revalidatePath(timelinePath(community.slug));
  return { ok: true as const, added, skipped, failed, anchor: PERIODS_ANCHOR_SLUG };
}

/** Seventeen events from the Second Punic War. See hannibal-seed.ts. */
export async function seedHannibalDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add the Hannibal dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: HANNIBAL_EVENTS,
    sources: HANNIBAL_SOURCES,
    track: HANNIBAL_TRACK,
    label: "Hannibal",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/** Five records from around a hundred thousand years ago. See early-sapiens-seed.ts. */
export async function seedEarlySapiensDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add the early Homo sapiens dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: EARLY_SAPIENS_EVENTS,
    sources: EARLY_SAPIENS_SOURCES,
    track: EARLY_SAPIENS_TRACK,
    label: "Early Homo sapiens",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * Atlantis, and the two records that let a reader take its dates apart.
 * See atlantis-seed.ts.
 */
export async function seedAtlantisDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add the Atlantis dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: ATLANTIS_EVENTS,
    sources: ATLANTIS_SOURCES,
    track: ATLANTIS_TRACK,
    links: ATLANTIS_LINKS,
    label: "Atlantis",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

// ---------------------------------------------------------------------------
// BRINGING AN ALREADY-SEEDED DATASET UP TO DATE
//
// The seeders are idempotent by slug: an event already present is skipped
// entirely, which is what makes running one twice harmless. It also means a
// correction to a seed file never reaches a community that took the dataset
// before the correction was made.
//
// That is a real problem rather than a theoretical one. The Atlantis dataset
// shipped with Rudolf Steiner's 7227 BC filed as a date he states; research
// afterwards established that he states no such thing — the figure is counted
// back from an epoch boundary he does give — so the claim's method, its
// evidence, its source and its wording all changed. A community that took the
// dataset the day before would still be showing a reader the wrong account of
// where that number comes from, for ever, with no way to find out.
//
// So: one button that reconciles what is stored against what the seed files now
// say. It is deliberately conservative.
//
//   IT NEVER TOUCHES ANYTHING A PERSON HAS EDITED. Every edit in this feature
//   is recorded in timeline_revisions by a trigger, so "has a human changed
//   this?" is a question with an actual answer rather than a guess. A row with
//   an 'updated' revision against it is left exactly as the community left it,
//   and reported as skipped.
//
//   IT NEVER ADDS OR REMOVES CLAIMS. Only the editorial fields of a claim
//   already there — what it says and where it came from — and only where the
//   match is unambiguous.
//
//   IT NEVER GUESSES. A claim is matched by its date, and where two claims on
//   one event share a date (Plato and Donnelly both sit at ~9600 BCE) it must
//   also match on the source's own wording, or it is skipped and counted.
// ---------------------------------------------------------------------------

type SeedDatasetSpec = {
  label: string;
  events: SeedEvent[];
  sources: SeedSource[];
  links?: SeedEventLink[];
  /**
   * The lane these records live in. Needed because this registry is no longer
   * only walked to CORRECT records — it is also walked to put back ones that
   * have gone missing, and a restored record has to land in the same lane the
   * dedicated seeder would have put it in.
   *
   * The worked example has none: it is a single record that belongs to no lane.
   */
  track?: SeedTrack;
};

/** Every dataset this file can seed, for the refresh to walk. */
const SEEDED_DATASETS: SeedDatasetSpec[] = [
  { label: "Okomilo family, Ogbona and Avhianwu (Kingdom of Benin, Nigeria)", track: OKOMILO_TRACK, events: OKOMILO_EVENTS, sources: OKOMILO_SOURCES, links: OKOMILO_LINKS },
  { label: "Origins of the Moors", track: MOORS_TRACK, events: MOORS_EVENTS, sources: MOORS_SOURCES, links: MOORS_LINKS },
  { label: "Human Origins & Evolution", track: HUMAN_ORIGINS_TRACK, events: HUMAN_ORIGINS_EVENTS, sources: HUMAN_ORIGINS_SEED_SOURCES, links: HUMAN_ORIGINS_LINKS },
  { label: "Human Migration", track: HUMAN_MIGRATION_TRACK, events: HUMAN_MIGRATION_EVENTS, sources: HUMAN_MIGRATION_SEED_SOURCES, links: HUMAN_MIGRATION_LINKS },
  { label: "B\u00e9nin before the kingdoms: archaeology, environment, peoples", track: BENIN_DEEP_PAST_TRACK, events: BENIN_DEEP_PAST_EVENTS, sources: BENIN_DEEP_PAST_SOURCES, links: BENIN_DEEP_PAST_LINKS },
  { label: "Dahomey: rulers, Abomey, the Agojie and the wars", track: BENIN_DAHOMEY_TRACK, events: BENIN_DAHOMEY_EVENTS, sources: BENIN_DAHOMEY_SOURCES, links: BENIN_DAHOMEY_LINKS },
  { label: "Vodun: cosmology, ritual, Fa, and the Atlantic", track: BENIN_VODUN_TRACK, events: BENIN_VODUN_EVENTS, sources: BENIN_VODUN_SOURCES, links: BENIN_VODUN_LINKS },
  { label: "Ouidah, the Atlantic, colonial rule and modern B\u00e9nin", track: BENIN_ATLANTIC_TRACK, events: BENIN_ATLANTIC_EVENTS, sources: BENIN_ATLANTIC_SOURCES, links: BENIN_ATLANTIC_LINKS },
  ...VODUN_DIASPORA_DATASETS.map(({ label, track, events, sources, links }) => ({ label, track, events, sources, links })),
  { label: "The Serpent Across Civilizations", track: SERPENT_CIVILIZATIONS_TRACK, events: SERPENT_EVENTS, sources: SERPENT_SOURCES, links: SERPENT_LINKS },
  { label: "The Rewriting of History", track: REWRITING_TRACK, events: REWRITING_EVENTS, sources: REWRITING_SOURCES },
  { label: "Sacred trees and sefirotic diagrams", track: SACRED_TREES_TRACK, events: SACRED_TREES_EVENTS, sources: SACRED_TREES_SOURCES },
  { label: "The Great Pyramid worked example", events: [{ ...SHOWCASE_EVENT, claims: SHOWCASE_CLAIMS }], sources: SHOWCASE_SOURCES },
  { label: "Hannibal", track: HANNIBAL_TRACK, events: HANNIBAL_EVENTS, sources: HANNIBAL_SOURCES },
  { label: "Deep time",
    track: DEEP_TIME_TRACK, events: DEEP_TIME_EVENTS, sources: DEEP_TIME_SOURCES },
  { label: "Early Homo sapiens", track: EARLY_SAPIENS_TRACK, events: EARLY_SAPIENS_EVENTS, sources: EARLY_SAPIENS_SOURCES },
  { label: "Atlantis", track: ATLANTIS_TRACK, events: ATLANTIS_EVENTS, sources: ATLANTIS_SOURCES, links: ATLANTIS_LINKS },
  { label: "Lemuria",
    track: LEMURIA_TRACK, events: LEMURIA_EVENTS, sources: LEMURIA_SOURCES, links: LEMURIA_LINKS },
  { label: "Beginning of the universe",
    track: COSMOLOGY_TRACK, events: COSMOLOGY_EVENTS, sources: COSMOLOGY_SOURCES, links: COSMOLOGY_LINKS },
  { label: "Ice age floods and sea level",
    track: FLOOD_PHYSICAL_TRACK, events: FLOOD_PHYSICAL_EVENTS, sources: FLOOD_PHYSICAL_SOURCES, links: FLOOD_PHYSICAL_LINKS },
  {
    label: "Flood traditions: North America, the Pacific, northern Europe",
    track: FLOOD_REGIONS_TRACK,
    events: FLOOD_REGIONS_EVENTS,
    sources: FLOOD_REGIONS_SOURCES,
    links: FLOOD_REGIONS_LINKS,
  },
  {
    label: "Ancient sites: where the proposed dates disagree",
    track: ANCIENT_SITES_TRACK,
    events: ANCIENT_SITES_EVENTS,
    sources: ANCIENT_SITES_SOURCES,
    links: ANCIENT_SITES_LINKS,
  },
  {
    label: "Early human presence in Australia and Sahul",
    track: EARLY_AUSTRALIA_TRACK,
    events: EARLY_AUSTRALIA_EVENTS,
    sources: EARLY_AUSTRALIA_SOURCES,
    links: EARLY_AUSTRALIA_LINKS,
  },
  {
    label: "Ancient sites: the Andes and the early Americas",
    track: ANCIENT_SITES_AMERICAS_TRACK,
    events: ANCIENT_SITES_AMERICAS_EVENTS,
    sources: ANCIENT_SITES_AMERICAS_SOURCES,
    links: ANCIENT_SITES_AMERICAS_LINKS,
  },
  {
    label: "Anomalous artefacts: objects said to have come out of old rock",
    track: ANCIENT_SITES_ARTEFACTS_TRACK,
    events: ANCIENT_SITES_ARTEFACTS_EVENTS,
    sources: ANCIENT_SITES_ARTEFACTS_SOURCES,
    links: ANCIENT_SITES_ARTEFACTS_LINKS,
  },
  {
    label: "Under water: drowned coasts, and what submergence dates",
    track: ANCIENT_SITES_SUBMERGED_TRACK,
    events: ANCIENT_SITES_SUBMERGED_EVENTS,
    sources: ANCIENT_SITES_SUBMERGED_SOURCES,
    links: ANCIENT_SITES_SUBMERGED_LINKS,
  },
  {
    label: "Worked stone: who cut it, and how anybody knows",
    track: ANCIENT_SITES_WORKED_STONE_TRACK,
    events: ANCIENT_SITES_WORKED_STONE_EVENTS,
    sources: ANCIENT_SITES_WORKED_STONE_SOURCES,
    links: ANCIENT_SITES_WORKED_STONE_LINKS,
  },
  {
    label: "When the accepted date is the surprising one",
    track: ANCIENT_SITES_ACCEPTED_TRACK,
    events: ANCIENT_SITES_ACCEPTED_EVENTS,
    sources: ANCIENT_SITES_ACCEPTED_SOURCES,
    links: ANCIENT_SITES_ACCEPTED_LINKS,
  },
  {
    label: "Excavated, or not: two kinds of extraordinary claim",
    track: ANCIENT_SITES_EXCAVATED_TRACK,
    events: ANCIENT_SITES_EXCAVATED_EVENTS,
    sources: ANCIENT_SITES_EXCAVATED_SOURCES,
    links: ANCIENT_SITES_EXCAVATED_LINKS,
  },
  {
    label: "Giants: the claim, the claimant, and the kind of record",
    track: GIANTS_HEBREW_TRACK,
    events: GIANTS_HEBREW_EVENTS,
    sources: GIANTS_HEBREW_SOURCES,
    links: GIANTS_HEBREW_LINKS,
  },
  {
    label: "Giants: where the bones were actually dug up",
    track: GIANTS_GREEK_TRACK,
    events: GIANTS_GREEK_EVENTS,
    sources: GIANTS_GREEK_SOURCES,
    links: GIANTS_GREEK_LINKS,
  },
  {
    label: "Giants: measured heroes, and a word that grew in translation",
    track: GIANTS_MESOPOTAMIA_TRACK,
    events: GIANTS_MESOPOTAMIA_EVENTS,
    sources: GIANTS_MESOPOTAMIA_SOURCES,
    links: GIANTS_MESOPOTAMIA_LINKS,
  },
  {
    label: "Flood traditions: Mesoamerica and the Andes",
    track: FLOOD_AMERICAS_TRACK,
    events: FLOOD_AMERICAS_EVENTS,
    sources: FLOOD_AMERICAS_SOURCES,
    links: FLOOD_AMERICAS_LINKS,
  },
  {
    label: "Drowned lands, and the coasts people remember",
    track: FLOOD_SUBMERGED_TRACK,
    events: FLOOD_SUBMERGED_EVENTS,
    sources: FLOOD_SUBMERGED_SOURCES,
    links: FLOOD_SUBMERGED_LINKS,
  },
  {
    label: "Flood traditions: China",
    track: FLOOD_CHINA_TRACK,
    events: FLOOD_CHINA_EVENTS,
    sources: FLOOD_CHINA_SOURCES,
    links: FLOOD_CHINA_LINKS,
  },
  {
    label: "Flood traditions: Greece, India, Iran",
    track: FLOOD_EURASIA_TRACK,
    events: FLOOD_EURASIA_EVENTS,
    sources: FLOOD_EURASIA_SOURCES,
    links: FLOOD_EURASIA_LINKS,
  },
  {
    label: "Mesopotamian flood traditions",
    track: FLOOD_MESOPOTAMIA_TRACK,
    events: FLOOD_MESOPOTAMIA_EVENTS,
    sources: FLOOD_MESOPOTAMIA_SOURCES,
    links: FLOOD_MESOPOTAMIA_LINKS,
  },
  {
    label: "The number 33: the oldest chain",
    track: THIRTY_THREE_TRACK,
    events: THIRTY_THREE_VEDIC_EVENTS,
    sources: THIRTY_THREE_VEDIC_SOURCES,
    links: THIRTY_THREE_VEDIC_LINKS,
  },
  {
    label: "Brutus, Albion and the giants: the textual spine",
    track: BRUTUS_ALBION_TRACK,
    events: BRUTUS_ALBION_EVENTS,
    sources: BRUTUS_ALBION_SOURCES,
    links: BRUTUS_ALBION_LINKS,
  },
  {
    label: "Set, Seth, Sutekh: how one god changed",
    track: SET_SUTEKH_TRACK,
    events: SET_SUTEKH_EVENTS,
    sources: SET_SUTEKH_SOURCES,
  },
  {
    label: "The serpent, Kundalini and sacred ascent",
    track: SERPENT_KUNDALINI_TRACK,
    events: SERPENT_KUNDALINI_EVENTS,
    sources: SERPENT_KUNDALINI_SOURCES,
    links: SERPENT_KUNDALINI_LINKS,
  },
  {
    label: "Four claims about Horus, and where they came from",
    track: HORUS_CLAIMS_TRACK,
    events: HORUS_CLAIMS_EVENTS,
    sources: HORUS_CLAIMS_SOURCES,
  },
];

/**
 * Which of these claims A PERSON has edited — as opposed to a previous run of
 * this same refresh, or a backfill.
 *
 * Two tests, and both are needed:
 *
 *   actor_id is not null — a write from the SQL console, a migration or a
 *   service-role job is not somebody's editorial decision and must not freeze
 *   the row.
 *
 *   the change set does not mention seed_synced_at — the refresh stamps that
 *   column in the same UPDATE as the correction, so its own revisions always
 *   carry the key and a person's never do. Without this the feature would work
 *   exactly once per claim and then silently refuse for ever, because its own
 *   first correction would look like an edit to protect.
 */
// How many ids go in one `.in(...)` filter. Each is a 36-character uuid in the
// request URL; 100 keeps the URL comfortably short.
const ID_SLICE = 100;

type StoredClaimRow = Pick<
  Database["public"]["Tables"]["timeline_date_claims"]["Row"],
  | "id"
  | "event_id"
  | "start_year"
  | "end_year"
  | "original_date_text"
  | "dating_method"
  | "chronology"
  | "evidence"
  | "notes"
  | "source_id"
  | "temporal_claim_type"
  | "duration_years"
  | "what_is_dated"
>;

async function editedByAPerson(
  supabase: SupabaseClient<Database>,
  communityId: string,
  claimIds: string[]
): Promise<Set<string>> {
  const edited = new Set<string>();
  // A whole dataset's claims arrive at once now, so the ids go in slices: each
  // one rides in the request URL, and a few hundred of them is too long a URL.
  for (let i = 0; i < claimIds.length; i += ID_SLICE) {
    const { data } = await supabase
      .from("timeline_revisions")
      .select("claim_id, actor_id, changes")
      .eq("community_id", communityId)
      .eq("entity", "claim")
      .eq("action", "updated")
      .in("claim_id", claimIds.slice(i, i + ID_SLICE));

    for (const row of data ?? []) {
      if (!row.claim_id || !row.actor_id) continue;
      if (row.changes && Object.prototype.hasOwnProperty.call(row.changes, "seed_synced_at")) continue;
      edited.add(row.claim_id);
    }
  }
  return edited;
}

/**
 * Reconcile the seeded records this community already has against what the seed
 * files say now. Staff only, and safe to run at any time: a community with
 * nothing out of date gets "nothing needed changing".
 */
/**
 * WHICH SEEDED DATASETS ARE ONLY PARTLY HERE.
 *
 * A dataset's offer card is hidden as soon as ONE anchor record exists, which
 * is the right test for "have they taken this" and says nothing about whether
 * all of it arrived. A seeding run that fails partway — a timeout, a dropped
 * connection — inserts some records including the anchor and then stops. The
 * card withdraws, the rest never come, and the timeline looks complete.
 *
 * Until now nothing anywhere said so. The repair button could fix it, but only
 * if you already suspected there was something to fix and pressed it blind;
 * somebody who watched a card disappear had no way to find out what they were
 * missing, or even that they were missing anything.
 *
 * So: count them, and let the page say it out loud. One query for every
 * dataset at once rather than one per dataset.
 *
 * A dataset with NOTHING present is not a gap — it is a dataset this community
 * has not taken, and offering it is the dataset card's job.
 */
export async function seededDatasetGaps(communitySlug: string): Promise<{
  datasets: { label: string; have: number; total: number }[];
  /**
   * PICTURES this community's records are short of — not records with none.
   *
   * It used to count records with no picture at all, which reported zero while
   * a hundred and thirty records sat at one picture each and the datasets
   * defined two or three for them. A count that only notices the empty case
   * cannot report the case that was actually happening, so the banner said
   * everything was fine and the timeline showed one picture a record.
   *
   * This is the question "did the images actually come in", answered before
   * anybody has to press anything.
   */
  recordsMissingPictures: number;
}> {
  const empty = { datasets: [], recordsMissingPictures: 0 };
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return empty;
  const { supabase, community, isStaff } = context;
  // Only staff can act on this, so only staff are told about it.
  if (!isStaff) return empty;

  const { data } = await supabase
    .from("timeline_events")
    .select("slug, image_url, media")
    .eq("community_id", community.id)
    .in("slug", SEEDED_DATASETS.flatMap((dataset) => dataset.events.map((event) => event.slug)));
  const rows = new Map((data ?? []).map((row) => [row.slug, row]));

  let recordsMissingPictures = 0;
  for (const dataset of SEEDED_DATASETS) {
    for (const event of dataset.events) {
      if (!event.imageUrl && !event.media?.length) continue;
      const row = rows.get(event.slug);
      if (!row) continue;
      // The same question both top-up paths ask, so the number on the banner is
      // the number the button will act on rather than a different count that
      // happens to be near it.
      recordsMissingPictures += pictureTopUp(
        { image_url: row.image_url, media: (row.media ?? []) as StoredPicture[] },
        { imageUrl: event.imageUrl, media: event.media }
      ).count;
    }
  }

  return {
    datasets: SEEDED_DATASETS.map((dataset) => ({
      label: dataset.label,
      have: dataset.events.filter((event) => rows.has(event.slug)).length,
      total: dataset.events.length,
    })).filter((dataset) => dataset.have > 0 && dataset.have < dataset.total),
    recordsMissingPictures,
  };
}


export async function refreshSeededDatasets(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can bring the seeded datasets up to date." };

  let updated = 0;
  let keptBecauseEdited = 0;
  let skippedAmbiguous = 0;
  // Edges the dataset has gained since this community took it. Counted apart
  // from corrected claims because they are a different kind of repair: nothing
  // was wrong, something was missing.
  let linked = 0;
  // Pictures that gained a "what this shows" classification. Counted apart
  // again: nothing was wrong with them, they simply predate the field — the
  // same shape of gap the relationship backfill closed.
  let classified = 0;
  // Records whose title, summary or description was brought into line, and
  // those left alone because a person here had written over the seed's text.
  let retexted = 0;
  let textKeptBecauseEdited = 0;
  // Pictures the dataset dropped or replaced, and pictures whose details
  // (caption, accession number, provenance) it corrected. Records whose
  // pictures a person has edited are left alone and counted.
  let picturesRemoved = 0;
  let picturesCorrected = 0;
  let picturesKeptBecauseEdited = 0;
  // RECORDS THIS COMMUNITY ONCE HAD AND NO LONGER DOES.
  //
  // The per-dataset offers ("Add the Chinese flood records") are gated on ONE
  // anchor slug being present, which is the right test for "have they taken
  // this dataset" and the wrong one for "do they still have all of it". Delete
  // any record that is not the anchor and the offer stays hidden — so there was
  // no route anywhere in the app to get that record back. Not a hard one, not a
  // slow one: none.
  //
  // This is that route. It is deliberately on the repair button rather than
  // running by itself, because a community may have removed a record ON
  // PURPOSE and putting it back unasked would be overriding them. Pressing a
  // button called "Check for corrections" is asking; and what came back is
  // named in the result, so a deliberate deletion can be seen and repeated.
  let restored = 0;
  const restoredTitles: string[] = [];
  // Pictures added to a record that had none. Counted apart from `classified`,
  // which only labels pictures that were already there.
  let pictured = 0;
  // Left for the next press, because this run hit its budget.
  let picturesStillMissing = 0;
  // STARTED WHEN THE FIRST PICTURE IS ACTUALLY ATTEMPTED, which is not the same
  // as the top of the run — and the difference was a button that did nothing.
  //
  // This clock used to start here. But the loop below visits each dataset and
  // does its DATE corrections before its pictures, so on a community with many
  // datasets the whole budget was spent checking dates before the first picture
  // was reached. Every record then failed `Date.now() >= pictureDeadline`, all
  // of them were counted as still waiting, and none was fetched.
  //
  // The symptom was a press that reported "61 more pictures are still waiting"
  // with no "Added" line beside it, and reported exactly the same thing on the
  // next press, and the next. Deterministic, because nothing about it varied.
  //
  // Starting the clock at the first ATTEMPT guarantees the one property this
  // loop actually needs: every press makes progress. A run can still stop early
  // and say so — that was always the design — but it can no longer stop before
  // it has begun.
  let pictureClockStartedAt: number | null = null;
  // What the picture step wrote, so the classify step below reads the new media
  // rather than the snapshot taken before it ran.
  const pictureWrites = new Map<string, { url: string; caption?: string; kind?: string; shows?: string }[]>();
  const changed: string[] = [];

  for (const dataset of SEEDED_DATASETS) {
    // Which of this dataset's events the community actually has.
    // ONE QUERY, NOT THREE PER EVENT. The three loops below each used to fetch
    // the row they were about to change, one round trip at a time. Across
    // fourteen datasets that is several hundred sequential queries before any
    // work happens, and it is why this button could appear to hang.
    const { data: presentRows } = await supabase
      .from("timeline_events")
      .select("id, slug, title, summary, description, image_url, media")
      .eq("community_id", community.id)
      .in("slug", dataset.events.map((event) => event.slug));
    const present = presentRows ?? [];
    const storedBySlug = new Map(present.map((row) => [row.slug, row]));
    // Never touched this dataset at all — not a gap, just a dataset they have
    // not taken. Offering it is the per-dataset card's job, not this one's.
    if (present.length === 0) continue;

    // Anything of this dataset's that is missing is put back, with its claims,
    // its sources and its pictures, by the same path that seeded it in the
    // first place — so a restored record is identical to a freshly seeded one
    // rather than a thinner copy of it.
    const presentSlugs = new Set(present.map((row) => row.slug));
    const missing = dataset.events.filter((event) => !presentSlugs.has(event.slug));
    // seedDataset is the same function the dedicated offers call, and it skips
    // what is already there — so handing it the WHOLE dataset restores exactly
    // the gap and touches nothing else. Reusing it rather than writing a
    // restore-shaped copy is the point: a restored record gets its claims, its
    // sources, its citations, its links and its pictures by the identical path
    // a freshly seeded one does, so the two cannot drift apart.
    if (missing.length > 0 && dataset.track) {
      const result = await seedDataset(supabase, community, userId, {
        events: dataset.events,
        sources: dataset.sources,
        track: dataset.track,
        label: dataset.label,
        links: dataset.links,
      });
      if ("ok" in result) {
        restored += result.added;
        for (const event of missing) restoredTitles.push(event.title);
      }
    }

    // Sources first: a corrected claim often cites something the community has
    // never had — the two Steiner lectures did not exist in the dataset when it
    // first shipped. This inserts what is missing and reuses what is there.
    const resolved = await resolveSeedSources(supabase, community, userId, dataset.sources);
    if ("error" in resolved) return resolved;
    const { sourceIds } = resolved;

    const idBySlug = new Map(present.map((row) => [row.slug, row.id]));

    // THE DATASET'S CLAIMS AND THEIR HISTORY, READ ONCE.
    //
    // This used to be two queries per event — its claims, then their revisions
    // — so one press on a community holding every dataset was ~560 requests,
    // and each request is a line in Supabase's billed log ingestion. Read them
    // for the whole dataset here and hand each event its share below.
    const claimsByEvent = new Map<string, StoredClaimRow[]>();
    const eventIds = [...idBySlug.values()];
    for (let i = 0; i < eventIds.length; i += ID_SLICE) {
      const { data: claimRows } = await supabase
        .from("timeline_date_claims")
        .select(
          "id, event_id, start_year, end_year, original_date_text, dating_method, chronology, evidence, notes, source_id, temporal_claim_type, duration_years, what_is_dated"
        )
        .in("event_id", eventIds.slice(i, i + ID_SLICE));
      for (const row of claimRows ?? []) {
        if (!row.event_id) continue;
        const list = claimsByEvent.get(row.event_id) ?? [];
        list.push(row);
        claimsByEvent.set(row.event_id, list);
      }
    }
    const editedInDataset = await editedByAPerson(
      supabase,
      community.id,
      [...claimsByEvent.values()].flat().map((claim) => claim.id)
    );

    for (const seed of dataset.events) {
      const eventId = idBySlug.get(seed.slug);
      if (!eventId) continue;

      const stored = claimsByEvent.get(eventId) ?? [];
      if (stored.length === 0) continue;


      // A STORED ROW BELONGS TO AT MOST ONE SEEDED CLAIM. Without these two,
      // several seeded claims at the same position all matched the same row and
      // overwrote each other on every run — see reconcile-claims.ts, which is
      // where the matching is now done and tested.
      const seedAtPosition = seedClaimsByPosition(seed.claims);
      const claimedRows = new Set<string>();

      for (const seedClaim of seed.claims) {
        const match = matchStoredClaim(seedClaim, stored, {
          seedClaimsAtThisPosition: seedAtPosition.get(claimPositionKey(seedClaim)) ?? 1,
          alreadyClaimed: claimedRows,
        });
        if (!match) {
          // Either the date moved (a different claim now) or the match is
          // ambiguous. Either way this is not a row to guess at.
          skippedAmbiguous++;
          continue;
        }
        claimedRows.add(match.id);
        if (editedInDataset.has(match.id)) {
          keptBecauseEdited++;
          continue;
        }

        const wantSource = seedClaim.sourceKey ? sourceIds.get(seedClaim.sourceKey) ?? null : null;
        const next = {
          original_date_text: seedClaim.originalDateText,
          dating_method: seedClaim.datingMethod,
          chronology: seedClaim.chronology,
          evidence: seedClaim.evidence,
          notes: seedClaim.notes ?? null,
          source_id: wantSource,
          // The three columns the cosmology work added. A community holding an
          // older copy of a dataset has them null, and they are exactly the
          // fields that stop its claims being read as rival figures — so the
          // refresh carries them in rather than leaving them to a re-seed that
          // idempotence would skip.
          temporal_claim_type: seedClaim.temporalClaimType ?? null,
          duration_years: seedClaim.durationYears ?? null,
          what_is_dated: seedClaim.whatIsDated ?? null,
        };
        const alreadyRight =
          match.original_date_text === next.original_date_text &&
          match.dating_method === next.dating_method &&
          match.chronology === next.chronology &&
          match.evidence === next.evidence &&
          (match.notes ?? null) === next.notes &&
          (match.source_id ?? null) === next.source_id &&
          (match.temporal_claim_type ?? null) === next.temporal_claim_type &&
          (match.duration_years ?? null) === next.duration_years &&
          (match.what_is_dated ?? null) === next.what_is_dated;
        if (alreadyRight) continue;

        // seed_synced_at rides along in the SAME update, so the revision the
        // trigger writes carries the key that marks this as the refresh's work
        // rather than a person's. See editedByAPerson.
        const { error } = await supabase
          .from("timeline_date_claims")
          .update({ ...next, seed_synced_at: new Date().toISOString() })
          .eq("id", match.id);
        if (error) continue;
        updated++;
        if (!changed.includes(seed.title)) changed.push(seed.title);
      }
    }

    // THE TEXT AND PICTURES A LATER CORRECTION CHANGED.
    //
    // Everything above fixes dates; the top-up below only ever ADDS pictures.
    // So a dataset change that rewrote a description, dropped a picture or
    // corrected a caption reached a community only halfway, and the rest had to
    // be done by hand in the database.
    //
    // Here the record is brought into line — but only the fields no person
    // here has edited, read from the record's own history. The rules, and how
    // a person's edit is told apart from the machine's, are in
    // reconcile-seeded-event.ts, where they are tested.
    {
      const ids = present.map((row) => row.id);
      const { data: revisionRows } = await supabase
        .from("timeline_revisions")
        .select("event_id, actor_id, changes")
        .eq("community_id", community.id)
        .eq("entity", "event")
        .eq("action", "updated")
        .in("event_id", ids);
      const revisionsByEvent = new Map<string, EventRevision[]>();
      for (const row of revisionRows ?? []) {
        if (!row.event_id) continue;
        const list = revisionsByEvent.get(row.event_id) ?? [];
        list.push({ actor_id: row.actor_id, changes: row.changes as EventRevision["changes"] });
        revisionsByEvent.set(row.event_id, list);
      }

      for (const seed of dataset.events) {
        const row = storedBySlug.get(seed.slug);
        if (!row) continue;
        const edited = fieldsEditedByAPerson(revisionsByEvent.get(row.id) ?? [], seed.slug);

        const { patch, kept } = reconcileEventText(row, seed, edited);
        if (kept.length > 0) textKeptBecauseEdited++;

        const pictures = reconcileSeededPictures({
          slug: seed.slug,
          stored: { image_url: row.image_url, media: (row.media ?? []) as StoredPicture[] },
          seed: { imageUrl: seed.imageUrl, media: seed.media },
        });
        // A person has arranged these pictures themselves: say so, touch nothing.
        const picturesEdited = edited.has("media") || edited.has("image_url");
        if (picturesEdited && pictures.changed) picturesKeptBecauseEdited++;

        const textChanged = Object.keys(patch).length > 0;
        const picturesChanged = pictures.changed && !picturesEdited;
        if (!textChanged && !picturesChanged) continue;

        // seed_synced_at rides along in the SAME update, so the revision the
        // trigger writes carries the key that marks this as the refresh's work.
        const { error } = await supabase
          .from("timeline_events")
          .update({
            ...patch,
            ...(picturesChanged
              ? { image_url: pictures.image_url, media: pictures.media as StoredPicture[] }
              : {}),
            seed_synced_at: new Date().toISOString(),
          })
          .eq("id", row.id);
        if (error) continue;

        if (textChanged) retexted++;
        if (picturesChanged) {
          picturesRemoved += pictures.removed;
          picturesCorrected += pictures.corrected;
          // The top-up and the classifier below read this snapshot.
          row.image_url = pictures.image_url;
          row.media = pictures.media as StoredPicture[];
        }
        if (!changed.includes(seed.title)) changed.push(seed.title);
      }
    }

    // THE PICTURES THAT NEVER ARRIVED.
    //
    // Pictures were added to these datasets long after most communities took
    // them, and there was no way to get them. The dataset's own card tops up a
    // record — but that card is hidden once the dataset is seeded, so the path
    // existed and could not be reached.
    //
    // AND THEN THIS LOOP ASKED THE WRONG QUESTION. It skipped any record that
    // already had a picture, so it only ever helped records with none. A record
    // that arrived carrying one stayed at one for ever, however many the
    // dataset gained afterwards — which is most of them, because the datasets
    // went from a hundred and ten pictures to over three hundred. The report
    // said nothing was missing, and the timeline showed one picture a record.
    //
    // Now it asks pictureTopUp, the same question the card asks. Missing
    // pictures are APPENDED and nothing is ever removed or reordered, so
    // anything a community added, replaced or deleted itself is untouched.
    for (const seed of dataset.events) {
      const eventId = idBySlug.get(seed.slug);
      if (!eventId) continue;
      if (!seed.imageUrl && !seed.media?.length) continue;

      const stored = storedBySlug.get(seed.slug);
      if (!stored) continue;

      const have = (stored.media ?? []) as StoredPicture[];
      const { missing, needsCover, count } = pictureTopUp(
        { image_url: stored.image_url, media: have },
        { imageUrl: seed.imageUrl, media: seed.media }
      );
      if (count === 0) continue;

      // A BUDGET, because this is the one step that leaves the database.
      //
      // Bringing a picture in means fetching it from somebody else's server
      // and uploading it to ours, and the fetch alone allows twenty seconds.
      // A community short of two hundred pictures is therefore an hour of work
      // in one request — past any serverless timeout, which from the outside is
      // a button that hangs for ever rather than one that is busy.
      //
      // So each run does a fixed number of PICTURES — not records, which is
      // what it used to count and why "3 more records are waiting" could mean
      // forty photographs. The rest are reported and wait for the next press.
      // The first record that actually needs pictures starts the clock, so the
      // budget measures picture work rather than everything that preceded it.
      // See pictureBudget, which is where this decision is tested.
      const budget = pictureBudget({ pictured, startedAt: pictureClockStartedAt, now: Date.now() });
      pictureClockStartedAt = budget.startedAt;
      if (budget.exhausted) {
        picturesStillMissing += count;
        continue;
      }
      const take = missing.slice(0, PICTURE_BUDGET_PER_RUN - pictured);
      // What this run will not get to. The cover, when one is wanted, is
      // normally the first gallery picture and so is inside `take`.
      picturesStillMissing += missing.length - take.length;

      const { pictures, broughtIn } = await bringEventPicturesIn(supabase, {
        pictures: { imageUrl: needsCover ? seed.imageUrl ?? null : null, media: [...take] },
        userId,
        slug: seed.slug,
      });
      const next = [...have, ...pictures.media];
      const { error } = await supabase
        .from("timeline_events")
        .update({ image_url: stored.image_url ?? pictures.imageUrl, media: next })
        .eq("id", eventId);
      if (error) continue;
      // Counted as the number of pictures the record gained, not the number
      // whose bytes were copied: a picture left pointing at its original
      // address because the copy failed is still a picture that appeared.
      pictured += pictures.media.length + (!stored.image_url && pictures.imageUrl ? 1 : 0);
      pictureWrites.set(seed.slug, next);
      if (broughtIn > 0 && !changed.includes(seed.title)) changed.push(seed.title);
    }

    // THE PICTURES THAT NEVER SAID WHAT THEY SHOW.
    //
    // A later artwork that does not declare itself reads as a photograph of
    // the event, and every community that took a dataset before the field
    // existed has exactly that. Matched by URL and only ever ADDED: a picture
    // that already carries a classification is left alone, because somebody
    // may have corrected it.
    for (const seed of dataset.events) {
      const eventId = idBySlug.get(seed.slug);
      if (!eventId || !seed.media || seed.media.length === 0) continue;

      // The row fetched once at the top of this dataset. NOTE: the picture
      // step above may just have written to it, so re-read from the result of
      // that write rather than from this snapshot where it applies.
      const storedMedia = pictureWrites.get(seed.slug) ?? storedBySlug.get(seed.slug)?.media ?? [];
      if (storedMedia.length === 0) continue;

      const showsByUrl = new Map(seed.media.filter((item) => item.shows).map((item) => [item.url, item.shows!]));
      let touched = false;
      const next = storedMedia.map((item) => {
        if (item.shows || !item.url) return item;
        // The seeder copies pictures into the community's own storage, so the
        // stored URL is not the seed's. Fall back to matching on the filename,
        // which survives the copy.
        const direct = showsByUrl.get(item.url);
        const byName =
          direct ??
          [...showsByUrl.entries()].find(([url]) => {
            const seedName = decodeURIComponent(url.split("/").pop() ?? "").split("?")[0];
            const storedName = decodeURIComponent(item.url.split("/").pop() ?? "").split("?")[0];
            return seedName.length > 0 && seedName === storedName;
          })?.[1];
        if (!byName) return item;
        touched = true;
        return { ...item, shows: byName };
      });

      if (!touched) continue;
      const { error } = await supabase.from("timeline_events").update({ media: next }).eq("id", eventId);
      if (error) continue;
      classified += next.filter((item, index) => item.shows && !storedMedia[index]?.shows).length;
      if (!changed.includes(seed.title)) changed.push(seed.title);
    }

    // THE EDGES THIS COMMUNITY NEVER GOT. Relationships were added to the
    // datasets after both had shipped, so a community that took Lemuria early
    // has thirteen records and no line drawn between any of them — Mu sitting
    // beside Lemuria with nothing saying who put them together. Adds what is
    // missing and never touches what is there.
    if (dataset.links && dataset.links.length > 0) {
      const added = await syncSeedLinks(supabase, community.id, userId, dataset.links, sourceIds, dataset.label);
      if (added > 0) {
        linked += added;
        if (!changed.includes(dataset.label)) changed.push(dataset.label);
      }
    }
  }

  revalidatePath(timelinePath(community.slug));
  return {
    ok: true as const,
    updated,
    keptBecauseEdited,
    skippedAmbiguous,
    linked,
    classified,
    retexted,
    textKeptBecauseEdited,
    picturesRemoved,
    picturesCorrected,
    picturesKeptBecauseEdited,
    pictured,
    picturesStillMissing,
    restored,
    restoredTitles,
    changed,
  };
}

/**
 * Lemuria, Mu, and the geology that answers the question they came from.
 * See lemuria-seed.ts.
 */
export async function seedLemuriaDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add the Lemuria dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: LEMURIA_EVENTS,
    sources: LEMURIA_SOURCES,
    track: LEMURIA_TRACK,
    links: LEMURIA_LINKS,
    label: "Lemuria",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * Ask every picture in this community whether it actually loads.
 *
 * READ-ONLY. It changes nothing, which is the point: a picture added by
 * writing a URL into a seed file is unverifiable until somebody opens the
 * record, and a broken one is silent — the page renders, the layout holds,
 * and there is a grey box where a photograph should be.
 *
 * Staff only, because it makes the server fetch URLs that members supplied.
 * The guard on which URLs may be fetched lives in check-pictures.ts and is the
 * most important part of this feature; read it before changing anything here.
 */
export async function checkTimelinePictures(communitySlug: string): Promise<
  { error: string } | { ok: true; checked: number; problems: PictureCheck[] }
> {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, isStaff } = context;
  if (!isStaff) return { error: "Only staff can check the pictures." };

  const { data, error } = await supabase
    .from("timeline_events")
    .select("slug, title, image_url, media")
    .eq("community_id", community.id);
  if (error) return { error: error.message };

  const records = (data ?? []).filter((record) => record.image_url || (record.media ?? []).length > 0);
  const results = await checkPictures(records);
  return { ok: true as const, checked: results.length, problems: results.filter((result) => result.outcome !== "ok") };
}

/**
 * COPY THE PICTURES THAT ARE STILL HOTLINKED INTO THIS COMMUNITY'S STORAGE.
 *
 * Seeding copies every picture in, and a copy that fails keeps the original
 * address — so a picture that could not be fetched on the day stays pointing
 * at Wikimedia for good, and every reader's browser asks Wikimedia for it.
 * This tries them again.
 *
 * Which pictures qualify, and how a record changes, is decided in
 * bring-in-image.ts (hotlinkedPicturesToBringIn / withBroughtInPictures) where
 * it is tested: listed sources only, provenance kept, the cover follows its
 * gallery twin. Only addresses change; nothing is removed or reordered.
 *
 * Budgeted like the corrections pass: a fixed number of pictures and a
 * deadline per press, with the remainder reported for the next press.
 */
export async function bringHotlinkedPicturesIn(communitySlug: string): Promise<
  | { error: string }
  | {
      ok: true;
      broughtIn: number;
      recordsUpdated: number;
      stillWaiting: number;
      leftAlone: number;
      failures: { slug: string; title: string; reason: string }[];
    }
> {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can bring pictures in." };

  const { data, error } = await supabase
    .from("timeline_events")
    .select("id, slug, title, image_url, media")
    .eq("community_id", community.id)
    .order("slug");
  if (error) return { error: error.message };

  let broughtIn = 0;
  let attempted = 0;
  let recordsUpdated = 0;
  let stillWaiting = 0;
  let leftAlone = 0;
  let clockStartedAt: number | null = null;
  const failures: { slug: string; title: string; reason: string }[] = [];

  for (const record of data ?? []) {
    const media = (record.media ?? []) as StoredPicture[];
    const plan = hotlinkedPicturesToBringIn({ image_url: record.image_url, media });
    leftAlone += plan.leftAlone;
    if (plan.urls.length === 0) continue;

    const copied = new Map<string, string>();
    for (const url of plan.urls) {
      const budget = pictureBudget({ pictured: attempted, startedAt: clockStartedAt, now: Date.now() });
      clockStartedAt = budget.startedAt;
      if (budget.exhausted) {
        stillWaiting++;
        continue;
      }
      attempted++;
      const result = await bringImageIn(supabase, { url, userId, name: pictureName(record.slug, url) });
      if ("url" in result && result.url !== url) {
        copied.set(url, result.url);
        broughtIn++;
      } else if ("reason" in result) {
        failures.push({ slug: record.slug, title: record.title, reason: result.reason });
      }
    }
    if (copied.size === 0) continue;

    const next = withBroughtInPictures({ image_url: record.image_url, media }, copied);
    const { error: updateError } = await supabase
      .from("timeline_events")
      .update({ image_url: next.image_url, media: next.media })
      .eq("id", record.id);
    if (updateError) {
      failures.push({ slug: record.slug, title: record.title, reason: `the record could not be saved: ${updateError.message}` });
      broughtIn -= copied.size;
    } else {
      recordsUpdated++;
    }
  }

  if (recordsUpdated > 0) revalidatePath(timelinePath(community.slug));
  return { ok: true as const, broughtIn, recordsUpdated, stillWaiting, leftAlone, failures };
}

/**
 * The Chinese Great Flood, and the geological flood proposed as its origin.
 * See flood-china-seed.ts.
 */
export async function seedFloodChinaDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add the flood traditions dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: FLOOD_CHINA_EVENTS,
    sources: FLOOD_CHINA_SOURCES,
    track: FLOOD_CHINA_TRACK,
    links: FLOOD_CHINA_LINKS,
    label: "Flood traditions: China",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * North American, Pacific and northern European traditions, plus the record
 * about where these traditions were collected. See flood-regions-seed.ts.
 */
export async function seedFloodRegionsDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: FLOOD_REGIONS_EVENTS,
    sources: FLOOD_REGIONS_SOURCES,
    track: FLOOD_REGIONS_TRACK,
    links: FLOOD_REGIONS_LINKS,
    label: "Flood traditions: North America, the Pacific, northern Europe",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * CANDIDATE PICTURES FOR A RECORD SOMEBODY WROTE THEMSELVES.
 *
 * Searches Wikimedia Commons from the record's own place, people and title and
 * hands back candidates for a person to choose between. It attaches nothing:
 * the caller gets addresses and descriptions, and a human picks.
 *
 * Runs on the server because Commons should be asked once per request from one
 * place, not once per reader from a browser — and because the allowlist that
 * decides what may be fetched lives here.
 *
 * See suggest-pictures.ts for why this is built the way it is.
 */
/**
 * THE SAME SEARCH, FOR A RECORD THAT IS NOT SAVED YET.
 *
 * Suggestions were only available once a record existed, because the search
 * terms were read out of the database row. So the moment somebody is most
 * likely to want a picture — while they are writing the record — was the one
 * moment they could not ask for one, and the panel told them to save first and
 * come back. Adding a record and then editing it to do the part you were
 * already doing is not a workflow.
 *
 * The terms only ever become a query STRING on Commons' own API endpoint (see
 * commonsSearchUrl), never a host or a path, so taking them from an unsaved
 * form is no more dangerous than taking them from a row. The writer check is
 * the same one.
 */
export async function suggestPicturesForDraft(
  communitySlug: string,
  draft: { title: string; locationName?: string | null; people?: string[]; civilisations?: string[] }
): Promise<{ error: string } | { candidates: PictureCandidate[]; searched: string[]; failed: string[] }> {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;

  const result = await suggestPictures({
    title: draft.title,
    locationName: draft.locationName ?? null,
    people: draft.people ?? [],
    civilisations: draft.civilisations ?? [],
  });

  return {
    candidates: result.candidates,
    searched: result.searched.map((term) => term.value),
    failed: result.failed.map((term) => term.value),
  };
}

export async function suggestPicturesForEvent(
  communitySlug: string,
  eventId: string
): Promise<{ error: string } | { candidates: PictureCandidate[]; searched: string[]; failed: string[] }> {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community } = context;

  const { data: event, error } = await supabase
    .from("timeline_events")
    .select("title, location_name, people, civilisations")
    .eq("community_id", community.id)
    .eq("id", eventId)
    .maybeSingle();
  if (error) return { error: error.message };
  if (!event) return { error: "That record is not in this community." };

  const result = await suggestPictures({
    title: event.title,
    locationName: event.location_name,
    people: event.people,
    civilisations: event.civilisations,
  });

  return {
    candidates: result.candidates,
    searched: result.searched.map((term) => term.value),
    failed: result.failed.map((term) => term.value),
  };
}

/**
 * Sites where somebody has proposed a date substantially different from the
 * mainstream archaeological one — with every date kept as a separate claim
 * saying what it is a date FOR. See ancient-sites-seed.ts.
 */
export async function seedAncientSitesDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: ANCIENT_SITES_EVENTS,
    sources: ANCIENT_SITES_SOURCES,
    track: ANCIENT_SITES_TRACK,
    links: ANCIENT_SITES_LINKS,
    label: "Ancient sites: where the proposed dates disagree",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * Tiwanaku, the Pumapunku, and three sites where the argument is not how old
 * the deposit is but whether the stone in it was struck by a person.
 * See ancient-sites-americas-seed.ts.
 */
export async function seedAncientSitesAmericasDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: ANCIENT_SITES_AMERICAS_EVENTS,
    sources: ANCIENT_SITES_AMERICAS_SOURCES,
    track: ANCIENT_SITES_AMERICAS_TRACK,
    links: ANCIENT_SITES_AMERICAS_LINKS,
    label: "Ancient sites: the Andes and the early Americas",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * The Dorchester object, the Morrisonville chain, the Macoupin notice and
 * Whitney's Californian mortars. Every record here dates a report and dates the
 * host rock, and nothing here dates an object by measuring it — because nobody
 * ever has. See ancient-sites-artefacts-seed.ts.
 */
export async function seedAncientSitesArtefactsDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: ANCIENT_SITES_ARTEFACTS_EVENTS,
    sources: ANCIENT_SITES_ARTEFACTS_SOURCES,
    track: ANCIENT_SITES_ARTEFACTS_TRACK,
    links: ANCIENT_SITES_ARTEFACTS_LINKS,
    label: "Anomalous artefacts: objects said to have come out of old rock",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * Yonaguni, Pantelleria, Bimini, the Gulf of Khambhat and Dwarka. A sea-level
 * date dates a drowning, and it is a floor for a structure only if the thing
 * was made and is still where it was made — so on each record the claims show
 * which of those links is the one being argued about.
 * See ancient-sites-submerged-seed.ts.
 */
export async function seedAncientSitesSubmergedDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: ANCIENT_SITES_SUBMERGED_EVENTS,
    sources: ANCIENT_SITES_SUBMERGED_SOURCES,
    track: ANCIENT_SITES_SUBMERGED_TRACK,
    links: ANCIENT_SITES_SUBMERGED_LINKS,
    label: "Under water: drowned coasts, and what submergence dates",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * Baalbek, the Osireion and Giza. Three sites where nobody doubts the stone was
 * cut by people, so the argument is about attribution — and each record is a
 * study in where a date for worked stone can actually come from: a quarry, an
 * inscription, charcoal in mortar, or an alignment.
 * See ancient-sites-worked-stone-seed.ts.
 */
export async function seedAncientSitesWorkedStoneDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: ANCIENT_SITES_WORKED_STONE_EVENTS,
    sources: ANCIENT_SITES_WORKED_STONE_SOURCES,
    track: ANCIENT_SITES_WORKED_STONE_TRACK,
    links: ANCIENT_SITES_WORKED_STONE_LINKS,
    label: "Worked stone: who cut it, and how anybody knows",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * Malta, Nan Madol and Rapa Nui. Three accepted chronologies that are more
 * surprising than the alternative accounts attached to them — and one of them,
 * Rapa Nui, is where the mainstream date moved LATER, which is the half of
 * revision a reader rarely meets.
 * See ancient-sites-accepted-surprise-seed.ts.
 */
export async function seedAncientSitesAcceptedDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: ANCIENT_SITES_ACCEPTED_EVENTS,
    sources: ANCIENT_SITES_ACCEPTED_SOURCES,
    track: ANCIENT_SITES_ACCEPTED_TRACK,
    links: ANCIENT_SITES_ACCEPTED_LINKS,
    label: "When the accepted date is the surprising one",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * Karahan Tepe, Tell Qaramel, Nabta Playa, Visočica and Gornaya Shoria. The
 * tranche that answers the question the rest of the dataset raises: what
 * separates an extraordinary claim that became accepted from one that did not is
 * whether anybody dug, measured and published — not how strange it sounded.
 * See ancient-sites-excavated-seed.ts.
 */
export async function seedAncientSitesExcavatedDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: ANCIENT_SITES_EXCAVATED_EVENTS,
    sources: ANCIENT_SITES_EXCAVATED_SOURCES,
    track: ANCIENT_SITES_EXCAVATED_TRACK,
    links: ANCIENT_SITES_EXCAVATED_LINKS,
    label: "Excavated, or not: two kinds of extraordinary claim",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * Giants, first tranche: Gigantopithecus, the Nephilim, the Watchers, the Book
 * of Giants and Goliath. One fossil with physical remains, and four texts —
 * which is the comparison the group is built on. Every claim says which of the
 * four questions it answers: where the story sits, when the text was composed,
 * when the surviving copy was written, or when an animal actually lived.
 * See giants-hebrew-seed.ts.
 */
export async function seedGiantsHebrewDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: GIANTS_HEBREW_EVENTS,
    sources: GIANTS_HEBREW_SOURCES,
    track: GIANTS_HEBREW_TRACK,
    links: GIANTS_HEBREW_LINKS,
    label: "Giants: the claim, the claimant, and the kind of record",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * Giants, second tranche: the Gigantes, the Cyclopes, and the three occasions
 * when somebody in the ancient world dug up enormous bones and wrote down what
 * they found — Orestes at Tegea, Theseus on Skyros, Antaeus at Tingis — with
 * the Greek fossil beds as the record that makes them measurable. The fossil
 * explanation is deliberately NOT applied to Skyros, where the coffin came with
 * a bronze spear. See giants-greek-seed.ts.
 */
export async function seedGiantsGreekDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: GIANTS_GREEK_EVENTS,
    sources: GIANTS_GREEK_SOURCES,
    track: GIANTS_GREEK_TRACK,
    links: GIANTS_GREEK_LINKS,
    label: "Giants: where the bones were actually dug up",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * Giants, third tranche: Mesopotamia and Anatolia. Four records answering one
 * question — when a source calls something a giant, which of these is
 * happening? The text gives a measurement (Gilgamesh), the text describes
 * something enormous (Ullikummi), the text describes a monster and never
 * mentions size (Humbaba), or a translator supplied the word (Nimrod).
 * See giants-mesopotamia-seed.ts.
 */
export async function seedGiantsMesopotamiaDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: GIANTS_MESOPOTAMIA_EVENTS,
    sources: GIANTS_MESOPOTAMIA_SOURCES,
    track: GIANTS_MESOPOTAMIA_TRACK,
    links: GIANTS_MESOPOTAMIA_LINKS,
    label: "Giants: measured heroes, and a word that grew in translation",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * The number 33, first tranche: the Vedic hymns that address thirty-three gods,
 * the later sorting of them into classes, the Upanisadic dialogue that counts
 * past thirty-three to one, and the Buddhist Heaven of the Thirty-Three that
 * inherits the name.
 *
 * AND TWO NEGATIVE RECORDS, which are the reason the tranche is worth having:
 * the Avestan thirty-three that is asserted everywhere and could not be found,
 * and the 330 million gods that are very probably one mistranslated word.
 *
 * BUILT WITHOUT ACCESS TO THE PRIMARY TEXTS — the network policy blocked every
 * host they live on — so most of its claims carry NEEDS SOURCE VERIFICATION
 * naming exactly what somebody with the books open should check. That is
 * visible to anyone who opens a record, deliberately.
 * See thirty-three-vedic-seed.ts and docs/timeline-research-briefs.md.
 */
export async function seedThirtyThreeVedicDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: THIRTY_THREE_VEDIC_EVENTS,
    sources: THIRTY_THREE_VEDIC_SOURCES,
    track: THIRTY_THREE_TRACK,
    links: THIRTY_THREE_VEDIC_LINKS,
    label: "The number 33: the oldest chain",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * Brutus of Troy, first tranche: the textual spine. What the texts say, when
 * they first say it, and what changed between versions.
 *
 * THE FINDING THE TRANCHE IS BUILT AROUND is the growth. The Historia Brittonum
 * of about 829 has Brutus and the Trojan descent and NOT the giants, the
 * wrestling or New Troy — all of which first appear in Geoffrey, three hundred
 * years later. And between the traditional landing date and that earliest text
 * lies a documentary gap of roughly nineteen centuries, which has its own
 * record so it cannot be read as a footnote.
 *
 * "MYTH" IS NOT A TERMINAL LABEL HERE, and neither is "history". Tests enforce
 * both halves: the anchor may not assert that Brutus was real, and may not
 * assert that the story is worthless.
 *
 * BUILT WITHOUT THE PRIMARY TEXTS OPEN, like the 33 tranche, and flagged the
 * same way. See brutus-albion-seed.ts and docs/timeline-research-briefs.md.
 */
export async function seedBrutusAlbionDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: BRUTUS_ALBION_EVENTS,
    sources: BRUTUS_ALBION_SOURCES,
    track: BRUTUS_ALBION_TRACK,
    links: BRUTUS_ALBION_LINKS,
    label: "Brutus, Albion and the giants: the textual spine",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * Set, Seth, Sutekh, from Predynastic Egypt to the present. Every record keeps
 * two questions apart that popular writing merges: WHEN is this from, and WHY
 * do we think it is Set? A sherd can be securely dated and only possibly Set,
 * which is why events carry identificationStatus as well as claims.
 */
export async function seedSetSutekhDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: SET_SUTEKH_EVENTS,
    sources: SET_SUTEKH_SOURCES,
    track: SET_SUTEKH_TRACK,
    label: "Set, Seth, Sutekh: how one god changed",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * The serpent, Kundalini and sacred ascent. Two fields do the work here that
 * prose cannot be trusted with: what a record CLAIMS about its relation to
 * Kundalini, and whether anything is actually shown to have TRAVELLED. A
 * resemblance between cultures that demonstrably met is an honest position and
 * needs both fields to state. See serpent-kundalini-seed.ts.
 */
/**
 * The Okomilo family of Innih, Ogbona and Avhianwu, and the Kingdom of Benin
 * (NIGERIA — not the Republic of Benin) from which Avhianwu tradition derives
 * its founder. Family testimony and community oral tradition are kept in one
 * track and never joined: a record states where the documented line stops.
 * See okomilo-avhianwu-benin-seed.ts and docs/okomilo-avhianwu-research-report.md.
 */
export async function seedOkomiloDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };
  const result = await seedDataset(supabase, community, userId, {
    events: OKOMILO_EVENTS,
    sources: OKOMILO_SOURCES,
    track: OKOMILO_TRACK,
    links: OKOMILO_LINKS,
    label: "Okomilo family, Ogbona and Avhianwu (Kingdom of Benin, Nigeria)",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * The Origins of the Moors, from Jebel Irhoud about 315,000 years ago to Tariq
 * ibn Ziyad's crossing into Iberia in 711. The opening is the opening of this
 * track, not of the timeline; no record before the name existed calls anyone a
 * Moor. See moors-origins-seed.ts and docs/moors-origins-plan.md.
 */
export async function seedMoorsOriginsDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };
  const result = await seedDataset(supabase, community, userId, {
    events: MOORS_EVENTS,
    sources: MOORS_SOURCES,
    track: MOORS_TRACK,
    links: MOORS_LINKS,
    label: "Origins of the Moors",
    // 278 pictures: staff press "Bring hotlinked pictures in" afterwards.
    copyPicturesLater: true,
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * Human Origins & Evolution and Human Migration: 27 species, 22 fossil finds
 * (each a specimen-age record and a discovery-date record), 20 early
 * achievements, disputed claims, and the spread of humans across the world.
 * Two tracks, seeded one after the other. Records other datasets already hold
 * are reused, never duplicated. See human-origins-seed.ts.
 */
export async function seedHumanOriginsDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };
  const origins = await seedDataset(supabase, community, userId, {
    events: HUMAN_ORIGINS_EVENTS,
    sources: HUMAN_ORIGINS_SEED_SOURCES,
    track: HUMAN_ORIGINS_TRACK,
    links: HUMAN_ORIGINS_LINKS,
    label: "Human Origins & Evolution",
    alsoInTrack: HUMAN_ORIGINS_ALSO_IN_TRACK,
    // Over 80 pictures: staff press "Bring hotlinked pictures in" afterwards.
    copyPicturesLater: true,
  });
  if ("error" in origins) return origins;
  const migration = await seedDataset(supabase, community, userId, {
    events: HUMAN_MIGRATION_EVENTS,
    sources: HUMAN_MIGRATION_SEED_SOURCES,
    track: HUMAN_MIGRATION_TRACK,
    links: HUMAN_MIGRATION_LINKS,
    label: "Human Migration",
    alsoInTrack: HUMAN_MIGRATION_ALSO_IN_TRACK,
    copyPicturesLater: true,
  });
  revalidatePath(timelinePath(community.slug));
  if ("error" in migration) return migration;
  return {
    ok: true as const,
    added: origins.added + migration.added,
    skipped: origins.skipped + migration.skipped,
    failed: origins.failed + migration.failed,
    repaired: origins.repaired + migration.repaired,
    linked: origins.linked + migration.linked,
  };
}

/**
 * THE REWRITING OF HISTORY. Two steps: the story records and their sources go
 * through the ordinary seeder (skips records already present, never touches
 * one a person has edited), then the layer's own installer adds the subjects,
 * the chains, the accounts, the claims, the people and the open questions —
 * inserting only what is missing and overwriting nothing. Safe to press again
 * whenever a new batch of subjects has been merged. See rewriting-history-seed.ts.
 */
export async function seedRewritingOfHistoryDataset(
  communitySlug: string
): Promise<{ error: string } | { ok: true; added: number; skipped: number; failed: number; history: HistoryInstallResult }> {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this collection." };
  const seeded = await seedDataset(supabase, community, userId, {
    events: REWRITING_EVENTS,
    sources: REWRITING_SOURCES,
    track: REWRITING_TRACK,
    label: "The Rewriting of History",
    copyPicturesLater: true,
  });
  if ("error" in seeded) return seeded;
  const resolved = await resolveSeedSources(supabase, community, userId, REWRITING_SOURCES);
  if ("error" in resolved) return resolved;
  const history = await installHistorySubjects(supabase, {
    communityId: community.id,
    userId,
    sourceIds: resolved.sourceIds,
    subjects: REWRITING_SUBJECTS,
    actors: REWRITING_ACTORS,
    links: REWRITING_LINKS,
  });
  revalidatePath(timelinePath(community.slug));
  revalidatePath(rewritingPath(community.slug));
  return { ok: true, added: seeded.added, skipped: seeded.skipped, failed: seeded.failed, history };
}

/**
 * The Serpent Across Civilizations: the tribe of Dan, Egyptian and Kushite
 * serpent religion, and the Dan and Dangbé traditions of the Gbe coast, with
 * the comparisons and the evidence assessment. It links into the Bénin, Vodun,
 * Set and serpent collections, so it is best taken after them; links to
 * records not yet present are added later by "Bring the seeded datasets back
 * up to date". See serpent-civilizations-seed.ts.
 */
export async function seedSerpentCivilizationsDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };
  const result = await seedDataset(supabase, community, userId, {
    events: SERPENT_EVENTS,
    sources: SERPENT_SOURCES,
    track: SERPENT_CIVILIZATIONS_TRACK,
    links: SERPENT_LINKS,
    label: "The Serpent Across Civilizations",
    // Too many pictures to copy in one request: staff press "Bring hotlinked pictures in" afterwards.
    copyPicturesLater: true,
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * THE FOUR B\u00c9NIN DATASETS, and why they are four rather than one.
 *
 * They are separate tracks because they are separate ARGUMENTS, and a reader
 * should be able to take one without the others:
 *
 *   benin-deep-past  the territory before the kingdoms \u2014 lithics, a rainforest
 *                    that is no longer there, an iron-producing settlement two
 *                    thousand years before Abomey, and the peoples' own accounts
 *                    of where they came from
 *   benin-dahomey    the kingdom, its rulers, its army and its memory
 *   benin-vodun      a religion whose first written word is 1658 and whose
 *                    beginning has no date at all
 *   benin-atlantic   Ouidah, the trade, the colony, the republic, the returns
 *
 * Taking all four gives the sequence the whole thing exists to show: that the
 * history of this ground did not begin with Dahomey and did not begin with
 * European contact.
 */
export async function seedBeninDeepPastDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: BENIN_DEEP_PAST_EVENTS,
    sources: BENIN_DEEP_PAST_SOURCES,
    track: BENIN_DEEP_PAST_TRACK,
    links: BENIN_DEEP_PAST_LINKS,
    label: "B\u00e9nin before the kingdoms: archaeology, environment, peoples",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

export async function seedBeninDahomeyDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: BENIN_DAHOMEY_EVENTS,
    sources: BENIN_DAHOMEY_SOURCES,
    track: BENIN_DAHOMEY_TRACK,
    links: BENIN_DAHOMEY_LINKS,
    label: "Dahomey: rulers, Abomey, the Agojie and the wars",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

export async function seedBeninVodunDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: BENIN_VODUN_EVENTS,
    sources: BENIN_VODUN_SOURCES,
    track: BENIN_VODUN_TRACK,
    links: BENIN_VODUN_LINKS,
    label: "Vodun: cosmology, ritual, Fa, and the Atlantic",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

export async function seedBeninAtlanticDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: BENIN_ATLANTIC_EVENTS,
    sources: BENIN_ATLANTIC_SOURCES,
    track: BENIN_ATLANTIC_TRACK,
    links: BENIN_ATLANTIC_LINKS,
    label: "Ouidah, the Atlantic, colonial rule and modern B\u00e9nin",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * THE VODUN, VODOU AND VOODOO EXPANSION: six tracks, taken one per call.
 *
 * One call per track rather than one for all six, because a hundred and
 * seventy records with their claims, citations and edges is more than one
 * request should be asked to carry. The page calls this once for each track
 * the community does not have yet, in reading order, so every edge is written
 * as soon as both its ends exist (see vodun-diaspora-seed.ts). Pictures are
 * copied in afterwards by "Bring hotlinked pictures in".
 */
export async function seedVodunDiasporaDataset(communitySlug: string, key: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };
  const dataset = VODUN_DIASPORA_DATASETS.find((candidate) => candidate.key === key);
  if (!dataset) return { error: "There is no such Vodun track." };

  const result = await seedDataset(supabase, community, userId, {
    events: dataset.events,
    sources: dataset.sources,
    track: dataset.track,
    links: dataset.links,
    label: dataset.label,
    copyPicturesLater: true,
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

export async function seedSacredTreesDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };
  const result = await seedDataset(supabase, community, userId, {
    events: SACRED_TREES_EVENTS,
    sources: SACRED_TREES_SOURCES,
    track: SACRED_TREES_TRACK,
    label: "Sacred trees and sefirotic diagrams",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

export async function seedSerpentKundaliniDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: SERPENT_KUNDALINI_EVENTS,
    sources: SERPENT_KUNDALINI_SOURCES,
    links: SERPENT_KUNDALINI_LINKS,
    track: SERPENT_KUNDALINI_TRACK,
    label: "The serpent, Kundalini and sacred ascent",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * Four claims about Horus — virgin birth, December 25, twelve disciples,
 * crucifixion — traced backwards through the people who made them until the
 * chain reaches an Egyptian source or stops. Built as genealogies rather than
 * as true/false records, because the true/false question destroys the
 * interesting part in both directions. See horus-claims-seed.ts.
 */
export async function seedHorusClaimsDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: HORUS_CLAIMS_EVENTS,
    sources: HORUS_CLAIMS_SOURCES,
    track: HORUS_CLAIMS_TRACK,
    label: "Four claims about Horus, and where they came from",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * Moyjil, Madjedbebe, and arrival in Sahul — kept as three records because an
 * occupation date, a disputed interpretation and a date of arrival are three
 * different things. See early-australia-seed.ts.
 */
export async function seedEarlyAustraliaDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add this dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: EARLY_AUSTRALIA_EVENTS,
    sources: EARLY_AUSTRALIA_SOURCES,
    track: EARLY_AUSTRALIA_TRACK,
    links: EARLY_AUSTRALIA_LINKS,
    label: "Early human presence in Australia and Sahul",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * Mesoamerican and Andean flood traditions.
 * See flood-americas-seed.ts.
 */
export async function seedFloodAmericasDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add the Mesoamerican and Andean dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: FLOOD_AMERICAS_EVENTS,
    sources: FLOOD_AMERICAS_SOURCES,
    track: FLOOD_AMERICAS_TRACK,
    links: FLOOD_AMERICAS_LINKS,
    label: "Flood traditions: Mesoamerica and the Andes",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * The drowned landscapes, and the Australian coastal traditions.
 * See flood-submerged-seed.ts.
 */
export async function seedFloodSubmergedDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add the drowned lands dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: FLOOD_SUBMERGED_EVENTS,
    sources: FLOOD_SUBMERGED_SOURCES,
    track: FLOOD_SUBMERGED_TRACK,
    links: FLOOD_SUBMERGED_LINKS,
    label: "Drowned lands, and the coasts people remember",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * Greek, Indian and Iranian flood and catastrophe traditions.
 * See flood-eurasia-seed.ts.
 */
export async function seedFloodEurasiaDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add the flood traditions dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: FLOOD_EURASIA_EVENTS,
    sources: FLOOD_EURASIA_SOURCES,
    track: FLOOD_EURASIA_TRACK,
    links: FLOOD_EURASIA_LINKS,
    label: "Flood traditions: Greece, India, Iran",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * The Mesopotamian flood traditions, the flood deposits, and the competing
 * Biblical chronologies. See flood-mesopotamia-seed.ts.
 */
export async function seedFloodMesopotamiaDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add the flood traditions dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: FLOOD_MESOPOTAMIA_EVENTS,
    sources: FLOOD_MESOPOTAMIA_SOURCES,
    track: FLOOD_MESOPOTAMIA_TRACK,
    links: FLOOD_MESOPOTAMIA_LINKS,
    label: "Mesopotamian flood traditions",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * The physical floods and sea-level changes — Part A of the flood material.
 * Seeded before any tradition, on purpose. See flood-physical-seed.ts.
 */
export async function seedFloodPhysicalDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add the ice age floods dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: FLOOD_PHYSICAL_EVENTS,
    sources: FLOOD_PHYSICAL_SOURCES,
    track: FLOOD_PHYSICAL_TRACK,
    links: FLOOD_PHYSICAL_LINKS,
    label: "Ice age floods and sea level",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/**
 * The beginning and age of the universe — and the claim that it has neither.
 * See cosmology-seed.ts.
 */
export async function seedCosmologyDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add the cosmology dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: COSMOLOGY_EVENTS,
    sources: COSMOLOGY_SOURCES,
    track: COSMOLOGY_TRACK,
    links: COSMOLOGY_LINKS,
    label: "Beginning of the universe",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

/** Ten records from the Middle Pleistocene. See deep-time-seed.ts. */
export async function seedDeepTimeDataset(communitySlug: string) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community, userId, isStaff } = context;
  if (!isStaff) return { error: "Only staff can add the deep time dataset." };

  const result = await seedDataset(supabase, community, userId, {
    events: DEEP_TIME_EVENTS,
    sources: DEEP_TIME_SOURCES,
    track: DEEP_TIME_TRACK,
    label: "Deep time",
  });
  revalidatePath(timelinePath(community.slug));
  return result;
}

export async function setEventTracks(eventId: string, communitySlug: string, trackIds: string[]) {
  const context = await requireTimelineWriter(communitySlug);
  if ("error" in context) return context;
  const { supabase, community } = context;

  const { error: clearError } = await supabase.from("timeline_event_tracks").delete().eq("event_id", eventId);
  if (clearError) return { error: clearError.message };

  if (trackIds.length > 0) {
    const { error } = await supabase
      .from("timeline_event_tracks")
      .insert(trackIds.map((trackId) => ({ event_id: eventId, track_id: trackId, community_id: community.id })));
    if (error) return { error: error.message };
  }
  revalidatePath(timelinePath(community.slug));
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Reads the client asks for as it moves
// ---------------------------------------------------------------------------

export type TimelineWindowPayload = {
  events: TimelineEventWithClaims[];
  total: number;
  truncated: boolean;
};

/**
 * The events in a window — what the canvas calls (debounced) as the reader pans
 * and zooms. Bounded server-side; the browser never holds the whole timeline.
 */
export async function loadTimelineWindow(
  communitySlug: string,
  from: number,
  to: number,
  filters: TimelineFilters = {}
): Promise<TimelineWindowPayload> {
  const supabase = await createClient();
  const community = await getCommunityBySlug(supabase, communitySlug);
  if (!community || !communityHasTimeline(community)) return { events: [], total: 0, truncated: false };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  return getTimelineWindow(supabase, community.id, from, to, {
    ...filters,
    // Not a widening: RLS decides what a pending row is visible TO. Staff see
    // the queue; a contributor sees the entry they just submitted sitting there
    // marked "Pending", which is far better than watching it vanish. Everyone
    // else's query returns published rows either way.
    includePending: Boolean(user),
  });
}

/** Where the records carrying a tag sit in time, for framing the timeline on all of them. */
export async function loadTagExtent(
  communitySlug: string,
  tag: string
): Promise<{ from: number; to: number; count: number } | null> {
  const trimmed = tag.trim();
  if (!trimmed) return null;
  const supabase = await createClient();
  const community = await getCommunityBySlug(supabase, communitySlug);
  if (!community || !communityHasTimeline(community)) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  // The same widening as the window: RLS, not this flag, decides what is visible.
  return getTagExtent(supabase, community.id, trimmed, Boolean(user));
}

/** Where the records filed under one topic sit in time, for "show on its own". */
export async function loadFocusExtent(
  communitySlug: string,
  choice: FocusChoice
): Promise<{ from: number; to: number; count: number } | null> {
  const value = typeof choice?.value === "string" ? choice.value.trim() : "";
  if (!isFocusKind(choice?.kind) || !value) return null;
  const supabase = await createClient();
  const community = await getCommunityBySlug(supabase, communitySlug);
  if (!community || !communityHasTimeline(community)) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  return getFocusExtent(supabase, community.id, { kind: choice.kind, value }, Boolean(user));
}

/** One event by slug, for framing the timeline on something just added or shared. */
export async function loadTimelineEvent(
  communitySlug: string,
  slug: string
): Promise<TimelineEventWithClaims | null> {
  const supabase = await createClient();
  const community = await getCommunityBySlug(supabase, communitySlug);
  if (!community || !communityHasTimeline(community)) return null;
  return getTimelineEventBySlug(supabase, community.id, slug);
}

/**
 * Remember that the signed-in member opened this record, so cluster cards lead
 * with records they have not seen yet. Silent for a signed-out visitor, who has
 * no history to keep. Fire-and-forget from the client: a failure costs only
 * which record leads a card.
 */
export async function markEventSeen(eventId: string): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;
  await markTimelineEventSeen(supabase, user.id, eventId);
}

export async function searchTimeline(communitySlug: string, term: string): Promise<TimelineEventWithClaims[]> {
  const supabase = await createClient();
  const community = await getCommunityBySlug(supabase, communitySlug);
  if (!community || !communityHasTimeline(community)) return [];
  return searchTimelineEvents(supabase, community.id, term);
}
