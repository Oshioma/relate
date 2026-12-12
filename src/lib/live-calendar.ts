// Helpers for live events: repeating-day wording, the reminder choices, and
// "add to calendar" links (Google Calendar link + an .ics file for Apple,
// Outlook and everything else). Pure functions, so the browser, the server
// actions and the tests all share them.

// Days of the week as Postgres numbers them (extract(dow)): 0 = Sunday.
export const WEEKDAYS: { value: number; short: string; letter: string }[] = [
  { value: 1, short: "Mon", letter: "M" },
  { value: 2, short: "Tue", letter: "T" },
  { value: 3, short: "Wed", letter: "W" },
  { value: 4, short: "Thu", letter: "T" },
  { value: 5, short: "Fri", letter: "F" },
  { value: 6, short: "Sat", letter: "S" },
  { value: 0, short: "Sun", letter: "S" },
];

// Keeps the same words as live_weekdays_label() in SQL.
export function weekdaysLabel(days: number[]): string {
  const set = new Set(days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6));
  if (set.size === 0) return "";
  const has = (list: number[]) => list.every((d) => set.has(d));
  const hasAny = (list: number[]) => list.some((d) => set.has(d));
  if (set.size === 7) return "every day";
  if (has([1, 2, 3, 4, 5]) && !hasAny([0, 6])) return "every weekday (Mon–Fri)";
  if (has([0, 6]) && !hasAny([1, 2, 3, 4, 5])) return "every weekend";
  return "every " + WEEKDAYS.filter((d) => set.has(d.value)).map((d) => d.short).join(", ");
}

// The reminder choices a host ticks when scheduling. "When it starts" is not
// a reminder offset but the auto_start switch (open the room + "starting now").
export const REMINDER_CHOICES: { minutes: number; label: string }[] = [
  { minutes: 10080, label: "7 days before" },
  { minutes: 1440, label: "1 day before" },
  { minutes: 20, label: "20 minutes before" },
];

export const DEFAULT_REMINDER_MINUTES = REMINDER_CHOICES.map((c) => c.minutes);

// Only the offered choices get through, de-duplicated, largest first.
export function cleanReminderMinutes(values: unknown[]): number[] {
  const allowed = new Set(DEFAULT_REMINDER_MINUTES);
  const picked = new Set<number>();
  for (const v of values) {
    const n = Number(v);
    if (allowed.has(n)) picked.add(n);
  }
  return Array.from(picked).sort((a, b) => b - a);
}

// "2026-12-14T07:30" (a datetime-local value) -> its date and time parts.
export function splitLocalDateTime(value: string): { date: string; time: string } | null {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(value);
  return m ? { date: m[1], time: m[2] } : null;
}

// Is this a time zone name the runtime knows (e.g. "Europe/London")?
export function isValidTimeZone(tz: string | null | undefined): tz is string {
  if (!tz) return false;
  try {
    new Intl.DateTimeFormat("en-GB", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

// "Mon 14 Dec, 07:30–08:00 (Europe/London)" in the given zone.
export function formatEventTime(startIso: string, endIso: string | null, timeZone: string): string {
  const tz = isValidTimeZone(timeZone) ? timeZone : "UTC";
  const start = new Date(startIso);
  const day = new Intl.DateTimeFormat("en-GB", { timeZone: tz, weekday: "short", day: "numeric", month: "short" }).format(start);
  const time = (d: Date) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false }).format(d);
  let text = `${day}, ${time(start)}`;
  if (endIso) {
    const end = new Date(endIso);
    const endDay = new Intl.DateTimeFormat("en-GB", { timeZone: tz, weekday: "short", day: "numeric", month: "short" }).format(end);
    text += endDay === day ? `–${time(end)}` : ` – ${endDay}, ${time(end)}`;
  }
  return `${text} (${tz})`;
}

export type CalendarEvent = {
  id: string;
  title: string;
  description?: string | null;
  start: string; // ISO
  end?: string | null; // ISO; defaults to an hour after the start
  url: string; // where to join
};

const DEFAULT_LENGTH_MS = 60 * 60 * 1000;

function endOf(event: CalendarEvent): Date {
  const start = new Date(event.start);
  const end = event.end ? new Date(event.end) : null;
  return end && end.getTime() > start.getTime() ? end : new Date(start.getTime() + DEFAULT_LENGTH_MS);
}

// 2026-12-14T07:30:00.000Z -> 20261214T073000Z
function calendarStamp(d: Date): string {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function detailsText(event: CalendarEvent): string {
  const parts = [event.description?.trim(), `Join here: ${event.url}`].filter(Boolean);
  return parts.join("\n\n");
}

export function googleCalendarUrl(event: CalendarEvent): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${calendarStamp(new Date(event.start))}/${calendarStamp(endOf(event))}`,
    details: detailsText(event),
    location: event.url,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

// RFC 5545 text escaping.
function icsEscape(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

// Lines longer than 75 characters continue on the next line after a space.
function icsFold(line: string): string {
  if (line.length <= 75) return line;
  const chunks: string[] = [];
  let rest = line;
  chunks.push(rest.slice(0, 75));
  rest = rest.slice(75);
  while (rest.length > 0) {
    chunks.push(" " + rest.slice(0, 74));
    rest = rest.slice(74);
  }
  return chunks.join("\r\n");
}

// A one-event calendar file with a 20-minute alarm.
export function icsFile(event: CalendarEvent, now: Date = new Date()): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Relate//Live events//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${event.id}@relate.click`,
    `DTSTAMP:${calendarStamp(now)}`,
    `DTSTART:${calendarStamp(new Date(event.start))}`,
    `DTEND:${calendarStamp(endOf(event))}`,
    `SUMMARY:${icsEscape(event.title)}`,
    `DESCRIPTION:${icsEscape(detailsText(event))}`,
    `LOCATION:${icsEscape(event.url)}`,
    `URL:${event.url}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${icsEscape(event.title)}`,
    "TRIGGER:-PT20M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(icsFold).join("\r\n") + "\r\n";
}

// A safe file name for the .ics download.
export function icsFileName(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "event"}.ics`;
}
