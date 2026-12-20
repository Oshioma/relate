import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCommunityBySlug, getMembership, isCommunityMember, isCommunityStaff } from "@/lib/data/community";
import { getHistorySubject } from "@/lib/data/rewriting-history";
import { communityHasTimeline } from "@/lib/timeline/availability";
import { Investigation } from "./investigation";

// ONE INVESTIGATION — a shareable page for a single subject of The Rewriting
// of History. ?step=<record slug> opens "Follow the story" at that record,
// which is how the button on the main timeline arrives here; "Back to where I
// was" then returns to that record on the timeline.

type Props = {
  params: Promise<{ communitySlug: string; subjectSlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { communitySlug, subjectSlug } = await params;
  const supabase = await createClient();
  const community = await getCommunityBySlug(supabase, communitySlug);
  if (!community) return { title: "The Rewriting of History" };
  const { data } = await supabase
    .from("timeline_history_subjects")
    .select("title, summary")
    .eq("community_id", community.id)
    .eq("slug", subjectSlug)
    .maybeSingle();
  return data
    ? { title: `${data.title} — The Rewriting of History`, description: data.summary.slice(0, 300) }
    : { title: "The Rewriting of History" };
}

export default async function InvestigationPage({ params, searchParams }: Props) {
  const { communitySlug, subjectSlug } = await params;
  const query = await searchParams;
  const supabase = await createClient();
  const community = await getCommunityBySlug(supabase, communitySlug);
  if (!community || !communityHasTimeline(community)) notFound();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const membership = user ? await getMembership(supabase, community.id, user.id) : null;
  const isStaff = user ? isCommunityStaff(community, membership, user.id) : false;
  const isMember = user ? isCommunityMember(community, membership, user.id) : false;

  const page = await getHistorySubject(supabase, community.id, subjectSlug, { userId: user?.id ?? null, isStaff });
  if (!page) notFound();

  const step = typeof query.step === "string" ? query.step : null;

  return <Investigation communitySlug={community.slug} page={page} isMember={isMember} startStep={step} />;
}
