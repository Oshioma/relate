import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import type { ExplorerLink, ExplorerRecord } from "@/lib/timeline/human-origins/explorer";

type Client = SupabaseClient<Database>;

/**
 * Everything the Human Origins explorer draws, from THIS community's records.
 *
 * Read from the database rather than the seed files, so a correction staff
 * make to a date or a profile shows up here too. Starts from the profiles
 * table (one row per species, find, achievement or migration record), then
 * fetches those events, their positioned claims and the links between them —
 * four small queries, whatever the size of the rest of the timeline.
 */
export async function getHumanOriginsExplorer(
  supabase: Client,
  communityId: string
): Promise<{ records: ExplorerRecord[]; links: ExplorerLink[] }> {
  const { data: profiles, error: profileError } = await supabase
    .from("timeline_event_profiles")
    .select("event_id, kind, data")
    .eq("community_id", communityId);
  if (profileError) throw profileError;
  if (!profiles || profiles.length === 0) return { records: [], links: [] };

  const ids = profiles.map((profile) => profile.event_id);
  const [{ data: events, error: eventError }, { data: claims, error: claimError }, { data: links, error: linkError }] =
    await Promise.all([
      supabase
        .from("timeline_events")
        .select("id, slug, title, summary, image_url, media")
        .eq("community_id", communityId)
        .eq("status", "published")
        .in("id", ids),
      supabase
        .from("timeline_date_claims")
        .select("event_id, start_year, end_year, is_ongoing, what_is_dated, original_date_text, chronology, evidence_strength, evidence_kind")
        .eq("community_id", communityId)
        .in("event_id", ids),
      supabase
        .from("timeline_event_links")
        .select("from_event_id, to_event_id, relation, viewpoint, note")
        .eq("community_id", communityId)
        .in("from_event_id", ids),
    ]);
  if (eventError) throw eventError;
  if (claimError) throw claimError;
  if (linkError) throw linkError;

  const slugById = new Map((events ?? []).map((event) => [event.id, event.slug]));
  const profileById = new Map(profiles.map((profile) => [profile.event_id, profile]));
  const records: ExplorerRecord[] = (events ?? []).map((event) => {
    const profile = profileById.get(event.id)!;
    const media = (event.media ?? []) as { url: string; caption?: string; credit?: string; shows?: string }[];
    return {
      eventId: event.id,
      slug: event.slug,
      title: event.title,
      summary: event.summary,
      kind: profile.kind,
      data: (profile.data ?? {}) as Record<string, unknown>,
      claims: (claims ?? [])
        .filter((claim) => claim.event_id === event.id)
        .map((claim) => ({
          startYear: claim.start_year,
          endYear: claim.end_year,
          isOngoing: claim.is_ongoing,
          whatIsDated: claim.what_is_dated,
          originalDateText: claim.original_date_text,
          chronology: claim.chronology,
          evidenceStrength: claim.evidence_strength ?? null,
          evidenceKind: claim.evidence_kind ?? null,
        })),
      pictures: media.map((picture) => ({
        url: picture.url,
        caption: picture.caption ?? event.title,
        credit: picture.credit ?? "",
        shows: picture.shows ?? "",
      })),
    };
  });

  return {
    records,
    links: (links ?? []).flatMap((link) => {
      const from = slugById.get(link.from_event_id);
      const to = slugById.get(link.to_event_id);
      return from && to ? [{ from, to, relation: link.relation, viewpoint: link.viewpoint, note: link.note }] : [];
    }),
  };
}
