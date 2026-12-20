import type { Metadata } from "next";
import Link from "@/components/ui/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCommunityBySlug } from "@/lib/data/community";
import { getHumanOriginsExplorer } from "@/lib/data/human-origins";
import { communityHasTimeline, timelinePath } from "@/lib/timeline/availability";
import { HumanOriginsExplorer } from "./human-origins-explorer";

// HUMAN ORIGINS & EVOLUTION — the explorer.
//
// The main timeline shows each species as a record at its dates. What a strip
// of markers cannot show is DURATION side by side — that Homo erectus lasted
// nearly two million years, that five kinds of human were alive 100,000 years
// ago — or how they are related. This page draws those from the same records:
// duration bars on a log time axis, "Who else was alive?", "Compare humans",
// and the family tree, with solid lines only where the relationship is widely
// accepted.

export const metadata: Metadata = {
  title: "Human origins & evolution",
};

export default async function HumanOriginsPage({ params }: { params: Promise<{ communitySlug: string }> }) {
  const { communitySlug } = await params;
  const supabase = await createClient();
  const community = await getCommunityBySlug(supabase, communitySlug);
  if (!community || !communityHasTimeline(community)) notFound();

  const { records, links } = await getHumanOriginsExplorer(supabase, community.id);

  return (
    <div className="mx-auto w-full min-w-0 max-w-[90rem] px-4 py-6 sm:px-6 sm:py-8">
      <Link
        href={timelinePath(community.slug)}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to the timeline
      </Link>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">Human origins &amp; evolution</h1>
      <p className="mt-2 max-w-3xl text-muted-foreground">
        Every human species we know of, from the first possible relatives seven million years ago to us — when each lived,
        who lived at the same time, how they compare, and how scientists think they are related. Every date opens the
        record it comes from, with its sources and &ldquo;Why this date?&rdquo;.
      </p>
      {records.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed p-6 text-muted-foreground">
          The human origins records have not been added to this timeline yet. A staff member can add them from the
          timeline page with &ldquo;Add Human Origins &amp; Evolution&rdquo;.
        </div>
      ) : (
        <HumanOriginsExplorer communitySlug={community.slug} records={records} links={links} />
      )}
    </div>
  );
}
