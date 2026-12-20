import type { Metadata } from "next";
import { getHistoryAtlas } from "@/lib/data/rewriting-history";
import { buildHistoryGraph } from "@/lib/timeline/rewriting-history/graph";
import { rewritingPath } from "@/lib/timeline/rewriting-history/shared";
import { loadHistoryCommunity } from "../load";
import { ConnectionExplorer } from "./connection-explorer";

// THE CONNECTION EXPLORER — subjects, timeline records, people and sources,
// joined only by rows the database records.

export const metadata: Metadata = {
  title: "Connections · The Rewriting of History",
  description: "How the subjects, people, records and sources in the collection connect.",
};

export default async function ConnectionsPage({ params }: { params: Promise<{ communitySlug: string }> }) {
  const { communitySlug } = await params;
  const { supabase, community } = await loadHistoryCommunity(communitySlug);
  const atlas = await getHistoryAtlas(supabase, community.id);
  const graph = atlas ? buildHistoryGraph(atlas, rewritingPath(community.slug)) : { nodes: [], edges: [] };
  return <ConnectionExplorer communitySlug={community.slug} graph={graph} />;
}
