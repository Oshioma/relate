import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCommunityBySlug, getMembership, isCommunityMember, isCommunityStaff } from "@/lib/data/community";
import { getHistoryCollection, getPendingHistorySubmissions, getSavedHistorySubjects } from "@/lib/data/rewriting-history";
import { communityHasTimeline } from "@/lib/timeline/availability";
import { CollectionHome } from "./collection-home";

// THE REWRITING OF HISTORY — the collection's front page.
//
// Every subject is a story laid across the existing timeline at its own dates.
// This page introduces the collection, lets a reader filter and search the
// subjects, and gives staff the button that adds (or tops up) the collection
// and the queue of contributions waiting for review.

export const metadata: Metadata = {
  title: "The Rewriting of History",
  description: "History has a history of its own.",
};

export default async function RewritingHistoryPage({ params }: { params: Promise<{ communitySlug: string }> }) {
  const { communitySlug } = await params;
  const supabase = await createClient();
  const community = await getCommunityBySlug(supabase, communitySlug);
  if (!community || !communityHasTimeline(community)) notFound();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const membership = user ? await getMembership(supabase, community.id, user.id) : null;
  const isStaff = user ? isCommunityStaff(community, membership, user.id) : false;
  const isMember = user ? isCommunityMember(community, membership, user.id) : false;

  const [subjects, pending, saved] = await Promise.all([
    getHistoryCollection(supabase, community.id),
    isStaff ? getPendingHistorySubmissions(supabase, community.id) : Promise.resolve([]),
    user && isMember ? getSavedHistorySubjects(supabase, community.id, user.id) : Promise.resolve([]),
  ]);

  return (
    <CollectionHome
      communitySlug={community.slug}
      subjects={subjects}
      isStaff={isStaff}
      isMember={isMember}
      pending={pending}
      savedIds={saved.map((row) => row.subject_id)}
    />
  );
}
