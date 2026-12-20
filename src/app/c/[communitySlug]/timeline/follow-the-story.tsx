"use client";

import { useEffect, useState } from "react";
import Link from "@/components/ui/link";
import { Route } from "lucide-react";
import { loadStoriesForEvent } from "./rewriting-history/actions";
import { historyLabel } from "@/lib/timeline/rewriting-history/taxonomy";

// "FOLLOW THE STORY", on any record that is a step in one of the Rewriting of
// History stories. Asks once per record which stories it belongs to and draws
// nothing at all when the answer is none, so every other record is unchanged.
//
// The link carries the record's slug, so the story opens at this step and its
// "Back to where I was" returns to this record on the timeline.
export function FollowTheStory({ communitySlug, eventId, eventSlug }: { communitySlug: string; eventId: string; eventSlug: string }) {
  const [stories, setStories] = useState<{ slug: string; title: string; stage: string }[]>([]);

  useEffect(() => {
    let live = true;
    loadStoriesForEvent(eventId)
      .then((found) => {
        if (live) setStories(found);
      })
      .catch(() => {
        if (live) setStories([]);
      });
    return () => {
      live = false;
    };
  }, [eventId]);

  if (!stories.length) return null;

  return (
    <div className="mt-6 rounded-xl border border-amber-700/20 bg-amber-50/60 p-4 dark:bg-amber-950/20">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-amber-900/80 dark:text-amber-200/80">
        Part of The Rewriting of History
      </p>
      <ul className="mt-2 space-y-2">
        {stories.map((story) => (
          <li key={story.slug} className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm">
              <span className="font-medium">{story.title}</span>
              <span className="text-muted-foreground"> — this record: {historyLabel("stage", story.stage).toLowerCase()}</span>
            </span>
            <Link
              href={`/c/${communitySlug}/timeline/rewriting-history/${story.slug}?step=${encodeURIComponent(eventSlug)}#follow-the-story`}
              className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-1.5 text-sm font-medium text-background hover:opacity-90"
            >
              <Route className="h-4 w-4" />
              Follow the story
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
