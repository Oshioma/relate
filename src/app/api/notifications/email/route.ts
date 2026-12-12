import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isResendConfigured, sendCommunityTemplateEmail, sendNotificationEmail } from "@/lib/email";
import { firstNameOf, isOwnJoinNotificationTitle, renderCommunityEmail } from "@/lib/email-templates";

// Webhook target for the notifications-table trigger (see
// 20260728095459_email_on_notification_insert.sql). The DB posts the id of a
// freshly-inserted notification here; we look up the recipient's address and
// the row's content and send the email counterpart of the bell notification.
//
// Authenticated by a shared secret (NOTIFICATION_EMAIL_WEBHOOK_SECRET) rather
// than a user session — the caller is Postgres, not a signed-in browser, and
// the middleware exempts /api from its auth redirect. We reload the row from
// the database by id instead of trusting the posted body.

// Per-type call-to-action; falls back for any future type.
const CTA_LABEL: Record<string, string> = {
  comment: "View the discussion",
  post: "Read the post",
  membership: "Go to the community",
  claim: "Review the claim",
  live_event: "View the event",
  live_started: "Join now",
  live_reminder: "View the event",
  live_upcoming: "Are you coming?",
  live_invite: "View the invite",
  member_message: "Open in Relate",
  contact: "View the message",
  contact_reply: "Visit the community",
  direct_message: "Open the conversation",
  meetup: "See who's going",
  meetup_join: "See who's going",
  journey_request: "Review the request",
  journey_request_response: "Open your journey",
  journey_update: "Open the journey",
  journey_completed: "Celebrate together",
  journey_report: "Review the report",
  journey_mentor_available: "See who could help",
};

export async function POST(request: NextRequest) {
  const secret = process.env.NOTIFICATION_EMAIL_WEBHOOK_SECRET;
  if (!secret || request.headers.get("x-notification-secret") !== secret) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  // No mailer configured — acknowledge so pg_net doesn't record a failure.
  if (!isResendConfigured()) {
    return NextResponse.json({ ok: true, skipped: "resend-not-configured" });
  }

  let id: string | undefined;
  try {
    id = ((await request.json()) as { id?: string }).id;
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }
  if (!id) return NextResponse.json({ error: "missing id" }, { status: 400 });

  const admin = createAdminClient();

  const { data: notification, error } = await admin
    .from("notifications")
    .select("user_id, community_id, type, title, body, link")
    .eq("id", id)
    .maybeSingle();
  if (error || !notification) {
    return NextResponse.json({ error: "notification not found" }, { status: 404 });
  }

  // The recipient's email lives in auth.users (profiles has no email column).
  const { data: userData } = await admin.auth.admin.getUserById(notification.user_id);
  const to = userData.user?.email;
  if (!to) return NextResponse.json({ ok: true, skipped: "no-email" });

  let communityName: string | null = null;
  let communityLogoUrl: string | null = null;
  if (notification.community_id) {
    const { data: community } = await admin
      .from("communities")
      .select("name, logo_url")
      .eq("id", notification.community_id)
      .maybeSingle();
    communityName = community?.name ?? null;
    communityLogoUrl = community?.logo_url ?? null;
  }

  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const link = notification.link ?? "/notifications";
  const ctaUrl = link.startsWith("http") ? link : `${base}${link}`;

  // A member's own "You joined …" row: when the community has written a
  // welcome email (Admin → Emails) and left it switched on, that goes out in
  // place of the plain notification email.
  if (
    notification.type === "membership" &&
    notification.community_id &&
    communityName &&
    isOwnJoinNotificationTitle(notification.title)
  ) {
    const { data: welcome } = await admin
      .from("community_email_templates")
      .select("*")
      .eq("community_id", notification.community_id)
      .eq("kind", "welcome")
      .maybeSingle();
    if (welcome?.enabled) {
      const { data: profile } = await admin
        .from("profiles")
        .select("full_name, username")
        .eq("id", notification.user_id)
        .maybeSingle();
      const email = renderCommunityEmail({
        template: welcome,
        communityName,
        communityLogoUrl,
        values: { firstName: firstNameOf(profile?.full_name) ?? profile?.username ?? null },
        buttonUrl: ctaUrl,
      });
      const sentWelcome = await sendCommunityTemplateEmail({
        to,
        communityId: notification.community_id,
        communityName,
        subject: email.subject,
        html: email.html,
      });
      if (!sentWelcome.ok) {
        console.warn("[notifications/email] welcome send failed:", sentWelcome.reason);
        return NextResponse.json({ ok: false, reason: sentWelcome.reason }, { status: 502 });
      }
      return NextResponse.json({ ok: true, sent: "welcome" });
    }
  }

  const sent = await sendNotificationEmail({
    to,
    subject: notification.title,
    heading: notification.title,
    body: notification.body,
    ctaLabel: CTA_LABEL[notification.type] ?? "Open in Relate",
    ctaUrl,
    communityName,
    unsubscribe: { kind: "notification", userId: notification.user_id, type: notification.type },
  });

  if (!sent.ok) {
    console.warn("[notifications/email] send failed:", sent.reason);
    return NextResponse.json({ ok: false, reason: sent.reason }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
