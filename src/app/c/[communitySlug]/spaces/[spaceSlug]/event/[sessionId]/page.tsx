import { notFound, redirect } from "next/navigation";
import { CalendarClock, Repeat, Video } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/data/profile";
import { getCommunityBySlug, getMembership } from "@/lib/data/community";
import { Card, CardContent } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/button";
import { weekdaysLabel } from "@/lib/live-calendar";
import type { LiveRsvpResponse } from "@/types/database";
import { LiveEventResponse, LocalEventTime } from "../../live-event-response";

// One upcoming live event, where reminder and "new event" notifications land.
// Members press Attending (pop-up + email with add-to-calendar) or Can't make
// it (no more reminders for this date). If it has already started, they go
// straight into the meeting.
export default async function LiveEventPage({
  params,
}: {
  params: Promise<{ communitySlug: string; spaceSlug: string; sessionId: string }>;
}) {
  const { communitySlug, spaceSlug, sessionId } = await params;
  const here = `/c/${communitySlug}/spaces/${spaceSlug}/event/${sessionId}`;
  const spaceHref = `/c/${communitySlug}/spaces/${spaceSlug}`;

  const supabase = await createClient();
  const user = await getCurrentUser(supabase);
  if (!user) redirect(`/login?next=${encodeURIComponent(here)}`);

  const community = await getCommunityBySlug(supabase, communitySlug);
  if (!community) notFound();

  // RLS (live_sessions_select → can_view_space): someone who can't see the
  // space gets nothing, same as a bad id.
  const { data: session } = await supabase
    .from("live_sessions")
    .select("id, title, description, image_url, status, scheduled_start, scheduled_end, community_id, series_id")
    .eq("id", sessionId)
    .eq("community_id", community.id)
    .maybeSingle();
  if (!session) notFound();

  const membership = await getMembership(supabase, community.id, user.id);
  const isMember = membership?.status === "active";

  // Started already: straight into the meeting.
  if (session.status === "live" && isMember) redirect(`${spaceHref}?join=1`);

  let repeats: string | null = null;
  if (session.series_id) {
    const { data: series } = await supabase
      .from("live_session_series")
      .select("weekdays")
      .eq("id", session.series_id)
      .maybeSingle();
    repeats = series ? weekdaysLabel(series.weekdays) : null;
  }

  const { data: rsvp } = await supabase
    .from("live_session_rsvps")
    .select("response")
    .eq("session_id", session.id)
    .eq("user_id", user.id)
    .maybeSingle();
  const myResponse = (rsvp?.response ?? null) as LiveRsvpResponse | null;

  const { count: goingCount } = await supabase
    .from("live_session_rsvps")
    .select("id", { count: "exact", head: true })
    .eq("session_id", session.id)
    .eq("response", "going");

  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:py-16">
      <Card className="overflow-hidden">
        {session.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={session.image_url} alt="" className="h-44 w-full object-cover" />
        )}
        <CardContent className="space-y-4 py-6">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <CalendarClock className="h-3.5 w-3.5" /> Live event · {community.name}
            </p>
            <h1 className="mt-1 text-xl font-semibold text-foreground">{session.title}</h1>
            {session.scheduled_start && (
              <p className="mt-1 text-sm text-foreground">
                <LocalEventTime start={session.scheduled_start} end={session.scheduled_end} />
              </p>
            )}
            {repeats && (
              <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Repeat className="h-3.5 w-3.5" /> Repeats {repeats}
              </p>
            )}
            {session.description && (
              <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">{session.description}</p>
            )}
          </div>

          {session.status === "scheduled" ? (
            isMember ? (
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">Are you coming?</p>
                <LiveEventResponse
                  session={session}
                  communitySlug={communitySlug}
                  spaceSlug={spaceSlug}
                  initialResponse={myResponse}
                />
                {(goingCount ?? 0) > 0 && (
                  <p className="text-xs text-muted-foreground">{goingCount} attending so far.</p>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Join this community to take part.</p>
            )
          ) : session.status === "live" ? (
            <p className="text-sm text-muted-foreground">This event is live now. Join the community to take part.</p>
          ) : (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Video className="h-4 w-4" /> This event has finished.
            </p>
          )}

          <LinkButton href={spaceHref} variant="secondary" size="sm">
            See all events
          </LinkButton>
        </CardContent>
      </Card>
    </div>
  );
}
