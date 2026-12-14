import { test } from "node:test";
import assert from "node:assert/strict";
import {
  weekdaysLabel,
  cleanReminderMinutes,
  splitLocalDateTime,
  isValidTimeZone,
  formatEventTime,
  googleCalendarUrl,
  icsFile,
  icsFileName,
} from "./live-calendar";

test("repeating days read in plain words", () => {
  assert.equal(weekdaysLabel([1, 2, 3, 4, 5]), "every weekday (Mon–Fri)");
  assert.equal(weekdaysLabel([0, 1, 2, 3, 4, 5, 6]), "every day");
  assert.equal(weekdaysLabel([6, 0]), "every weekend");
  assert.equal(weekdaysLabel([5, 1, 3]), "every Mon, Wed, Fri");
  assert.equal(weekdaysLabel([0, 1]), "every Mon, Sun");
  assert.equal(weekdaysLabel([]), "");
});

test("only the offered reminder times are kept, largest first", () => {
  assert.deepEqual(cleanReminderMinutes(["20", 10080, "1440", 20, 5, "x"]), [10080, 1440, 20]);
  assert.deepEqual(cleanReminderMinutes([]), []);
});

test("a datetime-local value splits into date and time", () => {
  assert.deepEqual(splitLocalDateTime("2026-12-14T07:30"), { date: "2026-12-14", time: "07:30" });
  assert.equal(splitLocalDateTime("nope"), null);
});

test("time zones are checked", () => {
  assert.equal(isValidTimeZone("Europe/London"), true);
  assert.equal(isValidTimeZone("Not/AZone"), false);
  assert.equal(isValidTimeZone(""), false);
});

test("event times show in the reader's own zone", () => {
  // 07:30 London in winter is 07:30 UTC and 10:30 in Zanzibar.
  assert.equal(
    formatEventTime("2026-12-14T07:30:00Z", "2026-12-14T08:00:00Z", "Africa/Dar_es_Salaam"),
    "Mon 14 Dec, 10:30–11:00 (Africa/Dar_es_Salaam)"
  );
  assert.equal(formatEventTime("2026-12-14T07:30:00Z", null, "Bad/Zone"), "Mon 14 Dec, 07:30 (UTC)");
});

const EVENT = {
  id: "abc",
  title: "Morning meditation, with Niko; all welcome",
  description: "Bring a cushion.",
  start: "2026-12-14T07:30:00.000Z",
  end: null,
  url: "https://relate.click/c/escape-space/spaces/live?join=1",
};

test("the Google Calendar link carries the title, times and join link", () => {
  const url = new URL(googleCalendarUrl(EVENT));
  assert.equal(url.hostname, "calendar.google.com");
  assert.equal(url.searchParams.get("text"), EVENT.title);
  assert.equal(url.searchParams.get("dates"), "20261214T073000Z/20261214T083000Z");
  assert.match(url.searchParams.get("details") ?? "", /Join here: https:\/\/relate\.click/);
});

test("the .ics file is valid-looking, escaped and folded", () => {
  const ics = icsFile(EVENT, new Date("2026-12-12T00:00:00Z"));
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.match(ics, /DTSTART:20261214T073000Z\r\n/);
  assert.match(ics, /DTEND:20261214T083000Z\r\n/);
  assert.match(ics, /SUMMARY:Morning meditation\\, with Niko\\; all welcome\r\n/);
  assert.match(ics, /TRIGGER:-PT20M/);
  for (const line of ics.split("\r\n")) assert.ok(line.length <= 75, `line too long: ${line}`);
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
});

test("the .ics file name is tidy", () => {
  assert.equal(icsFileName("Morning Meditation — 7:30"), "morning-meditation-7-30.ics");
  assert.equal(icsFileName("!!!"), "event.ics");
});
