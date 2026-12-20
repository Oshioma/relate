import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCommunityBySlug } from "@/lib/data/community";
import { communityHasTimeline } from "@/lib/timeline/availability";

/** The community behind a Rewriting of History page, or a 404. */
export async function loadHistoryCommunity(communitySlug: string) {
  const supabase = await createClient();
  const community = await getCommunityBySlug(supabase, communitySlug);
  if (!community || !communityHasTimeline(community)) notFound();
  return { supabase, community };
}
