import type { Metadata } from "next";
import { getHistoryCollection } from "@/lib/data/rewriting-history";
import { anchorLabel, anchorYear, type PatternStep } from "@/lib/timeline/rewriting-history/story";
import { loadHistoryCommunity } from "../load";
import { PatternExplorer } from "./pattern-explorer";

// PATTERNS ACROSS CIVILISATIONS — the same kind of change in different places,
// drawn as parallel lanes on one time axis. Lanes are never joined: looking
// alike is not evidence of a connection.

export const metadata: Metadata = {
  title: "Patterns across civilisations · The Rewriting of History",
  description: "Comparable patterns, side by side — and why comparable is not the same as connected.",
};

export default async function PatternsPage({ params }: { params: Promise<{ communitySlug: string }> }) {
  const { communitySlug } = await params;
  const { supabase, community } = await loadHistoryCommunity(communitySlug);
  const subjects = (await getHistoryCollection(supabase, community.id)) ?? [];
  const steps: PatternStep[] = subjects.flatMap((subject) =>
    subject.steps.map((step) => ({
      subjectSlug: subject.slug,
      subjectTitle: subject.title,
      eventSlug: step.event.slug,
      title: step.event.title,
      patterns: step.patterns,
      year: anchorYear(step.event.claims),
      dateLabel: anchorLabel(step.event.claims),
    }))
  );
  return (
    <PatternExplorer
      communitySlug={community.slug}
      subjects={subjects.map((subject) => ({ slug: subject.slug, title: subject.title, patterns: subject.patterns }))}
      steps={steps}
    />
  );
}
