import type { Metadata } from "next";
import { getHistoryActors } from "@/lib/data/rewriting-history";
import { loadHistoryCommunity } from "../load";
import { PeopleDirectory } from "./people-directory";

// WHO CHANGED HISTORY? — every person and institution in the collection, with
// each documented role they played, its evidence class and its story.

export const metadata: Metadata = {
  title: "Who changed history? · The Rewriting of History",
  description: "The people and institutions behind each account, and what the evidence shows they did.",
};

export default async function PeoplePage({ params }: { params: Promise<{ communitySlug: string }> }) {
  const { communitySlug } = await params;
  const { supabase, community } = await loadHistoryCommunity(communitySlug);
  const actors = (await getHistoryActors(supabase, community.id)) ?? [];
  return <PeopleDirectory communitySlug={community.slug} actors={actors} />;
}
