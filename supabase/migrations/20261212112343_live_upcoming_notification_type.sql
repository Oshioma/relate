-- =============================================================================
-- Relate — 'live_upcoming' notification type
--
-- Upcoming live events now send reminders 7 days, 1 day and 20 minutes before
-- they start (see 20261212112344_recurring_live_events_and_reminders.sql):
--   * 'live_reminder' goes to members who said they're attending (emailed by
--     default, as before);
--   * 'live_upcoming' goes to members who haven't answered yet, asking whether
--     they're coming. It shows in the bell and as a push notification; its
--     email copy is off by default so a daily event doesn't fill inboxes.
--
-- Its own migration because a new enum value can't be used in the same
-- transaction that adds it. Safe to re-run.
-- =============================================================================

alter type public.notification_type add value if not exists 'live_upcoming';
