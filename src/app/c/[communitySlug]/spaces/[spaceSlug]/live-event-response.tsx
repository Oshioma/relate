"use client";

import { useEffect, useState, useSyncExternalStore, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarPlus, Check, Download, PartyPopper, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatEventTime, googleCalendarUrl, icsFile, icsFileName, type CalendarEvent } from "@/lib/live-calendar";
import type { LiveRsvpResponse } from "@/types/database";
import { respondToLiveSession } from "./live-events-actions";

export type ResponseSession = {
  id: string;
  title: string;
  description: string | null;
  scheduled_start: string | null;
  scheduled_end: string | null;
};

// The browser's time zone, or null while rendering on the server (so the
// first paint matches and the local time appears straight after).
function subscribeNever() {
  return () => {};
}
export function useBrowserTimeZone(): string | null {
  return useSyncExternalStore(
    subscribeNever,
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    () => null
  );
}

// The start (and end) in the reader's own time zone, e.g.
// "Mon 14 Dec, 10:30–11:00 (Africa/Dar_es_Salaam)".
export function LocalEventTime({ start, end, className }: { start: string; end: string | null; className?: string }) {
  const timeZone = useBrowserTimeZone();
  if (!timeZone) return <span className={className}>&nbsp;</span>;
  return <span className={className}>{formatEventTime(start, end, timeZone)}</span>;
}

// Attending / Can't make it for one upcoming live event. Attending opens a
// pop-up with the start time and add-to-calendar buttons, and the server
// emails the same. Can't make it stops the reminders for that date.
export function LiveEventResponse({
  session,
  communitySlug,
  spaceSlug,
  initialResponse,
  size = "md",
}: {
  session: ResponseSession;
  communitySlug: string;
  spaceSlug: string;
  initialResponse: LiveRsvpResponse | null;
  size?: "sm" | "md";
}) {
  const router = useRouter();
  const [response, setResponse] = useState<LiveRsvpResponse | null>(initialResponse);
  const [prevInitial, setPrevInitial] = useState(initialResponse);
  if (prevInitial !== initialResponse) {
    setPrevInitial(initialResponse);
    setResponse(initialResponse);
  }
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [popup, setPopup] = useState<{ emailed: boolean } | null>(null);

  function answer(next: LiveRsvpResponse | null) {
    setError(null);
    startTransition(async () => {
      const res = await respondToLiveSession({
        sessionId: session.id,
        communitySlug,
        spaceSlug,
        response: next,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
      if (res.error !== null) {
        setError(res.error);
        return;
      }
      setResponse(res.response);
      if (res.response === "going") setPopup({ emailed: res.emailed });
      router.refresh();
    });
  }

  const buttonSize = size === "sm" ? "sm" : undefined;

  return (
    <div className="flex flex-col items-start gap-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size={buttonSize}
          variant={response === "going" ? "secondary" : "primary"}
          onClick={() => answer(response === "going" ? null : "going")}
          disabled={pending}
          aria-pressed={response === "going"}
        >
          {response === "going" && <Check className="h-4 w-4" />} Attending
        </Button>
        <Button
          type="button"
          size={buttonSize}
          variant="secondary"
          onClick={() => answer(response === "declined" ? null : "declined")}
          disabled={pending}
          aria-pressed={response === "declined"}
          className={cn(response === "declined" && "text-danger")}
        >
          <X className="h-4 w-4" /> {response === "declined" ? "Not coming" : "Can't make it"}
        </Button>
      </div>
      {response === "declined" && (
        <p className="text-xs text-muted-foreground">Got it. We won&apos;t send you reminders for this one.</p>
      )}
      {error && <p className="text-xs text-danger">{error}</p>}

      {popup && session.scheduled_start && (
        <AttendingPopup
          session={{ ...session, scheduled_start: session.scheduled_start }}
          communitySlug={communitySlug}
          spaceSlug={spaceSlug}
          emailed={popup.emailed}
          onClose={() => setPopup(null)}
        />
      )}
    </div>
  );
}

function AttendingPopup({
  session,
  communitySlug,
  spaceSlug,
  emailed,
  onClose,
}: {
  session: ResponseSession & { scheduled_start: string };
  communitySlug: string;
  spaceSlug: string;
  emailed: boolean;
  onClose: () => void;
}) {
  const origin = typeof window === "undefined" ? "" : window.location.origin;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const calendarEvent: CalendarEvent = {
    id: session.id,
    title: session.title,
    description: session.description,
    start: session.scheduled_start,
    end: session.scheduled_end,
    url: `${origin}/c/${communitySlug}/spaces/${spaceSlug}?join=1`,
  };

  function downloadIcs() {
    const blob = new Blob([icsFile(calendarEvent)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = icsFileName(session.title);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`attending-${session.id}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-2xl bg-card p-6 shadow-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-accent/15 text-accent">
            <PartyPopper className="h-5 w-5" />
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <h2 id={`attending-${session.id}`} className="mt-3 text-lg font-semibold text-foreground">
          You&apos;re attending
        </h2>
        <p className="mt-1 text-sm font-medium text-foreground">{session.title}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Starts <LocalEventTime start={session.scheduled_start} end={session.scheduled_end} />
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          {emailed ? "We've emailed you the details. " : ""}
          We&apos;ll remind you before it starts, and the &ldquo;starting now&rdquo; notification takes you straight into the
          meeting.
        </p>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <a
            href={googleCalendarUrl(calendarEvent)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90"
          >
            <CalendarPlus className="h-4 w-4" /> Google Calendar
          </a>
          <button
            type="button"
            onClick={downloadIcs}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
          >
            <Download className="h-4 w-4" /> Apple / Outlook
          </button>
        </div>
        <Button type="button" variant="ghost" onClick={onClose} className="mt-3 w-full">
          Done
        </Button>
      </div>
    </div>
  );
}
