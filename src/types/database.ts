import type * as TC from "@/lib/true-calendar/research/model";
// Hand-written types mirroring supabase/schema.sql.
// If the schema changes, update these alongside it.
//
// NOTE: these must be `type` aliases, not `interface`s. Interfaces don't
// structurally satisfy `Record<string, unknown>` in TypeScript's `extends`
// checks (they support declaration merging, so the compiler can't assume a
// closed shape), which breaks the `GenericTable` constraint that
// @supabase/postgrest-js uses to type `.insert()` / `.update()` — every
// table's Row/Insert/Update silently degrades to `never`.

export type MembershipRole = "owner" | "admin" | "moderator" | "member";
// 'requested' is a pending join request on a private community: the row
// exists but grants nothing — it is not 'active', so it consumes no plan
// seat, appears in no member list and unlocks no content. Staff approve it
// into 'active' or decline it, which deletes the row.
export type MembershipStatus = "active" | "invited" | "banned" | "requested";
export type CommunityPrivacy = "public" | "private" | "invite_only";
// How people join, separate from whether the community is listed. Null on a
// community means "follow privacy". See src/lib/join-policy.ts.
export type JoinPolicy = "open" | "approval" | "invite";
export type SpaceVisibility = "public" | "members" | "private";
export type SpaceType =
  | "discussion"
  | "journal"
  | "gallery"
  | "resources"
  | "directory"
  | "challenges"
  | "growth_journey"
  | "qa"
  | "custom"
  | "map"
  | "marketplace"
  | "business_directory"
  | "guides"
  | "clubs"
  | "volunteer_hub"
  | "jobs"
  | "accommodation"
  | "recommendations"
  | "course"
  | "crop_guides"
  | "plant_scanner"
  | "my_crops"
  | "plant_id"
  | "live"
  | "meetups"
  | "lessons"
  | "guided_journey"
  | "books_media"
  | "arts_board"
  | "true_calendar";
export type PostType = "discussion" | "announcement" | "resource";
// The activity kinds the community feed can carry a smile or a comment on.
// Discussion posts are absent on purpose: they keep using post_reactions and
// comments, so their counts match the post's own page.
export type FeedItemType =
  | "member"
  | "business"
  | "event"
  | "listing"
  | "job"
  | "stay"
  | "recommendation"
  | "club"
  | "volunteer"
  | "meetup"
  | "review"
  | "course"
  | "guide"
  | "editorial_guide";
export type ResourceType = "link" | "file" | "video" | "document";
export type BuiltInBusinessCategory = "restaurant" | "cafe" | "shop" | "accommodation" | "service" | "health" | "fitness" | "coworking" | "activity" | "taxi" | "other";
// Stored as text: a built-in value above, or the slug of a per-space custom
// category (business_custom_categories) staff added — e.g. "fundi". The
// `string & {}` keeps built-in autocomplete while allowing any slug.
export type BusinessCategory = BuiltInBusinessCategory | (string & {});
export type MarketplaceListingType = "goods" | "services" | "property" | "vehicles" | "jobs" | "free" | "wanted" | "experiences" | "tickets";
export type MarketplaceListingStatus = "active" | "sold" | "expired";
export type JobType = "full_time" | "part_time" | "volunteer" | "remote" | "internship" | "seasonal";
export type JobListingStatus = "open" | "closed";
export type AccommodationType = "hotel" | "hostel" | "guesthouse" | "holiday_rental" | "long_term_rental" | "house_share" | "camping";
export type AccommodationStatus = "available" | "unavailable";
export type AccommodationPriceUnit = "per_night" | "per_week" | "per_month";
export type RecommendationCategory = "restaurant" | "cafe" | "activity" | "service" | "professional" | "walk" | "viewpoint" | "contractor" | "other";
export type VolunteerProjectStatus = "open" | "in_progress" | "completed";

export type Profile = {
  id: string;
  full_name: string | null;
  username: string;
  avatar_url: string | null;
  bio: string | null;
  profession: string | null;
  company: string | null;
  website: string | null;
  social_links: Record<string, string>;
  contribution_score: number;
  last_active_at: string | null;
  hide_profile: boolean;
  hide_online_status: boolean;
  hide_communities: boolean;
  hide_social_links: boolean;
  hide_business_profile: boolean;
  is_discoverable: boolean;
  is_super_admin: boolean;
  // IANA timezone captured from the browser (e.g. "Africa/Nairobi"), used to
  // localize server-generated notification times. Null until first captured.
  timezone: string | null;
  // Where this account came from, captured at signup by the auth.users trigger
  // (see the auth_events migration). signup_community_id is the community the
  // signup was attributed to — an invite link, a /c/<slug> page, or the
  // community's own domain — and is null for a plain platform signup or an
  // account created before this was recorded. signup_source mirrors
  // AuthEventSource.
  signup_community_id: string | null;
  signup_source: string | null;
  created_at: string;
  updated_at: string;
};

// --- Auth & membership event log --------------------------------------------
// One append-only row per thing that happened to an account: signups, sign-ins,
// email confirmations, and every membership change. Powers the platform-admin
// "Signups & logins" tab, which reads it with the service-role client so
// private communities are included. Written only by DB triggers and the
// record_auth_event RPC — never inserted from client code.
export type AuthEventType = "signup" | "login" | "email_confirmed" | "join" | "invited" | "leave";

// Where a signup or sign-in happened, which is how it gets attributed to a
// community. Membership events carry the membership role here instead.
export type AuthEventSource =
  | "invite" // followed an /invite/<code> link
  | "community_page" // was on /c/<slug> when they signed up or in
  | "custom_domain" // on the community's own verified domain
  | "subdomain" // on <slug>.<platform-apex>
  | "platform" // the main site, no community context
  | "backfill"; // synthesised from existing rows when the log was introduced

export type AuthEvent = {
  id: string;
  event_type: AuthEventType;
  // Null once the account or community has been deleted — the event stays so
  // historical counts don't move. community_slug keeps the label readable.
  user_id: string | null;
  community_id: string | null;
  community_slug: string | null;
  source: string | null;
  path: string | null;
  host: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
};

// One row per person per community per UTC day, upserted as they browse (see
// the member_activity_presence migration). This is what makes "active today"
// a real number rather than an inference from sign-ins: a member who returns
// daily on a live session never signs in again, but still shows up here.
// community_id is null for time spent outside any community.
export type MemberActivityDay = {
  id: string;
  user_id: string;
  community_id: string | null;
  day: string; // YYYY-MM-DD, UTC
  // Whether they were an active member of that community at the time — "12
  // members active today" vs "12 people looked at it".
  is_member: boolean;
  first_seen_at: string;
  last_seen_at: string;
  // Throttled touches, not page views.
  hits: number;
};

// location_type/location_name back the Place-Based Community blueprint's
// "what kind of place is this?" wizard step (see src/lib/community-templates.ts).
// Both are free text rather than a DB enum: location_type is validated
// against PLACE_LOCATION_TYPES at the application layer, which keeps adding
// new place kinds a code-only change. Both stay null for every non-place
// template.
// avatarUrl: optional uploaded photo of the person. memberId: optional linked
// member, whose own profile photo shows instead (and follows their changes).
// Initials from the name show when neither gives a photo.
export type CommunityTestimonial = { quote: string; name: string; avatarUrl?: string | null; memberId?: string | null };

export type Community = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  // House rules / code of conduct, written by the owner or an admin in the
  // community admin page and shown at /c/<slug>/guidelines. Sanitised HTML or
  // Markdown, rendered through <RichText>. Null = none set yet.
  guidelines: string | null;
  // Whether the guidelines link shows in the sidebar and mobile menu. False
  // keeps the page live (reachable by its link) but out of the nav.
  guidelines_show_in_nav: boolean;
  // Contact details the owner shows above their community's contact form
  // (/c/<slug>/contact) — phone, hours, address, etc. Sanitised HTML/Markdown
  // rendered through <RichText>. Null = nothing shown above the form.
  contact_info: string | null;
  logo_url: string | null;
  cover_image_url: string | null;
  // Optional per-community accent, as '#rrggbb' (a DB check constraint enforces
  // the shape). Null = inherit the platform accent from globals.css. Applied to
  // the community shell by communityAccentStyle in src/lib/accent-color.ts.
  accent_color: string | null;
  // The community's own line under the Pay button on its Stripe Checkout
  // pages (Admin -> Payments -> Checkout page). Null = our default line.
  checkout_message: string | null;
  // Which part of cover_image_url to keep when it's cropped to the feed
  // header's band: 'top' | 'center' | 'bottom' (see src/lib/cover-position.ts).
  // Null = 'center'.
  cover_position: string | null;
  // The same choice for a phone, where the header is roughly square and the
  // photo is usually cut at the sides rather than top and bottom — so this is a
  // focal point ('top-left' … 'bottom-right'), not a vertical position. Null =
  // use cover_position at every width, which is how it behaved before.
  cover_position_mobile: string | null;
  // Show the member / event / business / post counts in the community header.
  // Defaults false — a small community is usually better off not advertising
  // its size.
  show_stats: boolean;
  // Feed hero (see the community_landing_hero migration): the big headline
  // over the cover (null = show the name), an optional "Watch video" link, and
  // a space promoted in the feed sidebar's photo card.
  tagline: string | null;
  // Place communities: whether the weekly Supabase cron run adds new events
  // found by AI discovery (migration weekly_event_discovery).
  weekly_event_discovery: boolean;
  hero_video_url: string | null;
  // Muted looping clip behind the hero headline (desktop only; the cover is
  // its poster and fallback).
  hero_background_video_url: string | null;
  // The same, for the signed-out landing page (/welcome/<slug>).
  landing_background_video_url: string | null;
  // Quotes from members shown on the signed-out landing page, in order
  // (migration community_testimonials). Empty = no testimonials section.
  testimonials: CommunityTestimonial[];
  featured_space_id: string | null;
  owner_id: string;
  privacy: CommunityPrivacy;
  // How people join: null = follow privacy (public open, private approval,
  // invite_only invite). Ignored for invite_only. See the
  // community_join_policy migration and src/lib/join-policy.ts.
  join_policy: JoinPolicy | null;
  // Who can see the Members list/page — independent of `privacy` above.
  // The page always requires a signed-in user regardless of this setting.
  // 'public' = any signed-in visitor (incl. guests who haven't joined),
  // 'members' = active members only, 'private' = staff only.
  members_visibility: SpaceVisibility;
  // The wizard template this community was created from (COMMUNITY_TEMPLATES
  // key), or null for older communities. Gates type-specific features such as
  // AI event discovery (place only).
  // Letters for the lettered logo, shown when a community has no logo image.
  // Null = derive them from the name. See the community_logo_initials
  // migration.
  logo_initials: string | null;
  template_key: string | null;
  location_type: string | null;
  location_name: string | null;
  // Musician / Artist template only: which mode was picked at setup — 'fan'
  // (around one artist) or 'collective' (a community of artists). Validated
  // against ARTIST_MODES at the application layer, same as location_type. Null
  // for every other template (and for older artist communities created before
  // this column existed).
  artist_mode: string | null;
  // Activity template only: which activity this community is built around —
  // 'hiking', 'running', 'cycling', … Validated against ACTIVITY_KINDS at the
  // application layer, same as location_type. Null for every other template.
  activity_kind: string | null;
  // School template only: what kind of school this is — 'primary',
  // 'secondary', 'homeschool', … Validated against SCHOOL_KINDS at the
  // application layer, same as location_type. Null for every other template.
  school_kind: string | null;
  // Craft & Makers template only: which craft this community is built around —
  // 'baking', 'pottery', 'woodwork', … Validated against CRAFT_KINDS at the
  // application layer, same as location_type. Null for every other template.
  craft_kind: string | null;
  // Custom-domain trio (supabase/custom-domains.sql). Only writable through
  // the service-role client — a DB trigger rejects anon/authenticated writes
  // to these columns, so include them in an Update payload only from the
  // owner-checked server actions in the community admin page.
  custom_domain: string | null;
  custom_domain_token: string | null;
  custom_domain_verified_at: string | null;
  // Generated column: `is_public = (privacy = 'public')`. Read-only — Postgres
  // rejects any insert/update that sets it directly. Write `privacy` instead.
  is_public: boolean;
  // Admin opt-in: show this community's events to signed-out visitors. Only
  // takes effect for a community guests can already reach (is_public).
  events_public: boolean;
  // Uploaded cover for the Events page; null shows the default event photo.
  events_cover_url: string | null;
  // Lets signed-out visitors read the feed of a community that isn't public.
  // Privacy answers "is this community listed"; this answers "may a stranger
  // read it" — they used to be the same answer. Ignored for invite_only, in the
  // database as well as the form (see is_community_guest_readable).
  feed_public: boolean;
  // Owner opt-in: may non-owner admins change the role of / remove other staff
  // (admins & moderators)? Default false — admins manage regular members only,
  // the owner manages everyone. Enforced in RLS (see the migration) and in the
  // member server actions.
  admins_can_manage_staff: boolean;
  // Stripe Connect Express: the owner's connected account, and whether it can
  // take charges yet (mirrors the account's charges_enabled). Written only by
  // the admin billing actions and the service-role webhook. See
  // 20260729185900_space_paywall.sql.
  stripe_account_id: string | null;
  stripe_charges_enabled: boolean;
  // The one currency every price in the community is charged in (Stripe's
  // lowercase ISO code). See 20261024205624_community_currency.sql.
  currency: string;
  // Platform plan (the platform charging the owner). plan_status 'none' = free.
  // All plan_* columns are written only by the Stripe webhook — a DB trigger
  // rejects anon/authenticated writes. See 20260729233000_platform_plans.sql.
  plan_id: string | null;
  plan_status: string;
  plan_current_period_end: string | null;
  plan_stripe_customer_id: string | null;
  plan_stripe_subscription_id: string | null;
  // Community Owner Agreement acceptance, recorded when the owner ticks the
  // mandatory checkbox in the creation wizard. accepted_at is the moment they
  // agreed; version is the Agreement's "last updated" date (see
  // OWNER_AGREEMENT_VERSION). Both null for communities created before this
  // requirement existed.
  owner_agreement_accepted_at: string | null;
  owner_agreement_version: string | null;
  // Non-null = a super admin picked this community for the marketing
  // homepage's showcase strip, and the timestamp orders it (most recent pick
  // first). Written only by the platform admin actions through the
  // service-role client — a DB trigger rejects anon/authenticated writes, so a
  // community's own owner can't promote themselves onto the homepage. See
  // 20260822115253_community_featured_on_homepage.sql.
  featured_at: string | null;
  created_at: string;
  updated_at: string;
};

// A platform subscription tier, defined by the super admin. `features` is the
// set of premium capability keys the plan grants (the entitlement source of
// truth); `limits` holds numeric caps like {"members":200,"admins":1}.
export type PlatformPlan = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  price_cents: number;
  currency: string;
  stripe_price_id: string | null;
  features: string[];
  limits: Record<string, number>;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

// A feature marketplace pack (Layer 2). Maps to space types the community can
// add once the pack is installed (free) or subscribed to (paid).
export type FeaturePack = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  price_cents: number;
  currency: string;
  stripe_price_id: string | null;
  space_types: string[];
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

// A community's installed/purchased pack. Paid rows are written only by the
// Stripe webhook; free installs by the admin action via the service-role client.
export type CommunityFeatureAddon = {
  id: string;
  community_id: string;
  pack_id: string;
  status: string;
  stripe_subscription_id: string | null;
  stripe_customer_id: string | null;
  current_period_end: string | null;
  created_at: string;
  updated_at: string;
};

// A member's paid subscription to a single paid space. Rows are written only by
// the Stripe webhook (service role) — never by the browser. `status` mirrors
// the Stripe subscription status; access is granted while it's active/trialing
// and the period hasn't lapsed.
export type SpaceSubscription = {
  id: string;
  space_id: string;
  community_id: string;
  user_id: string;
  stripe_subscription_id: string | null;
  stripe_customer_id: string | null;
  status: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  created_at: string;
  updated_at: string;
};

// A community membership tier: a recurring-priced membership that unlocks a set
// of spaces (via TierSpace). Coexists with per-space prices — access is granted
// by either. See supabase/migrations/*_membership_tiers.sql.
export type CommunityTier = {
  id: string;
  community_id: string;
  name: string;
  description: string | null;
  price_cents: number;
  currency: string;
  sort_order: number;
  // Archived tiers stop accepting new subscribers but keep granting access to
  // existing subscribers. Null = active.
  archived_at: string | null;
  // The tier's own Stripe Checkout look (Admin -> Payments -> Checkout page):
  // a line under the Pay button and a picture beside the product. Null = the
  // community's line / cover photo. Absent until migration 20261030195412.
  checkout_message?: string | null;
  checkout_image_url?: string | null;
  created_at: string;
};

// Join row: which spaces a tier unlocks.
export type TierSpace = {
  tier_id: string;
  space_id: string;
  created_at: string;
};

// Join row: which paid courses a tier includes for free. Kept apart from
// TierSpace because a tier'd space is closed to everyone else, and one-off
// buyers still need to open the course.
export type TierCourse = {
  tier_id: string;
  course_id: string;
  community_id: string;
  created_at: string;
};

// One row per (tier, member). Written only by the Stripe webhook (service role);
// mirrors SpaceSubscription.
export type TierSubscription = {
  id: string;
  tier_id: string;
  community_id: string;
  user_id: string;
  stripe_subscription_id: string | null;
  stripe_customer_id: string | null;
  status: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  created_at: string;
  updated_at: string;
};

export type CommunityMembership = {
  id: string;
  user_id: string;
  community_id: string;
  role: MembershipRole;
  status: MembershipStatus;
  created_at: string;
};

export type Space = {
  id: string;
  community_id: string;
  name: string;
  slug: string;
  description: string | null;
  visibility: SpaceVisibility;
  space_type: SpaceType;
  sort_order: number;
  show_in_nav: boolean;
  // Whether the space gets a photo card on the community feed — set
  // separately from show_in_nav (see the space_show_as_card migration).
  show_as_card: boolean;
  // Sidebar section: a key from this community's community_nav_groups, or
  // null for ungrouped. A community where every space is null renders the
  // flat nav it always had. See src/lib/nav-groups.ts.
  nav_group: string | null;
  // Optional cover image (community-assets bucket URL), surfaced on the mobile
  // Explore strip and the Spaces grid. Null = fall back to the type icon.
  // See 20260731214352_add_space_image_url.sql.
  image_url: string | null;
  // A one-way / broadcast space: when true, only community staff can create
  // posts here — and comment, unless allow_member_comments re-opens comments.
  // Members always read and react. See
  // supabase/migrations/*_staff_post_only_spaces.sql and
  // *_staff_post_only_comments.sql.
  staff_post_only: boolean;
  // Only meaningful when staff_post_only is true: re-opens commenting to
  // members while posting stays staff-only. See
  // supabase/migrations/*_space_allow_member_comments.sql.
  allow_member_comments: boolean;
  // Overrides the community's location_name for this space's live data
  // (today: the Tides & Weather panel). Null = use the community's location.
  // See supabase/space-location.sql.
  location_name: string | null;
  // Per-space paywall. price_cents 0 = free (unchanged behaviour); > 0 makes
  // the space paid — members need an active subscription to see its content
  // (enforced by has_space_access() in RLS). currency is a lowercase ISO-4217
  // code. See 20260729185900_space_paywall.sql.
  price_cents: number;
  currency: string;
  // What someone who can't open the space sees of it. null = today's rule
  // (members see it locked, visitors don't see it); 'teaser' = visitors also
  // see its name, description and cover, locked. Read by visitors through
  // space_teasers(), never through the spaces table. See
  // 20261022090133_space_locked_teaser.sql.
  when_locked: SpaceWhenLocked | null;
  created_at: string;
};

export type SpaceWhenLocked = "teaser";

// A post can optionally be pinned to a place on the community's Explore Map
// (a beach, a landmark, a neighbourhood) — the start of the "Living Map":
// the map isn't a separate page, it's another way to browse anything that
// has a location. Both lat and lng are set together, or both are null.
export type Post = {
  id: string;
  community_id: string;
  space_id: string;
  author_id: string;
  title: string;
  body: string | null;
  media_url: string | null;
  // Photos after the first (media_url stays the lead item), at most 3.
  extra_media_urls: string[];
  // Short topic tags shown as chips, at most 5.
  tags: string[];
  post_type: PostType;
  is_pinned: boolean;
  lat: number | null;
  lng: number | null;
  location_label: string | null;
  created_at: string;
  updated_at: string;
};

export type Comment = {
  id: string;
  post_id: string;
  author_id: string;
  body: string;
  created_at: string;
  updated_at: string;
};

export type PostReaction = {
  id: string;
  post_id: string;
  user_id: string;
  emoji: string;
  created_at: string;
};

// A reaction on a non-post feed card, addressed polymorphically by
// (item_type, item_id). community_id is what the RLS policies read.
export type FeedReaction = {
  id: string;
  community_id: string;
  item_type: FeedItemType;
  item_id: string;
  user_id: string;
  emoji: string;
  created_at: string;
};

export type FeedComment = {
  id: string;
  community_id: string;
  item_type: FeedItemType;
  item_id: string;
  author_id: string;
  body: string;
  created_at: string;
  updated_at: string;
};

// `location` remains the free-text venue name/address; lat/lng/location_label
// are the optional map pin — an event appears on the Explore Map at its venue
// without requiring the venue to exist as a separate Landmark/Place record.
export type Event = {
  id: string;
  community_id: string;
  title: string;
  description: string | null;
  start_time: string;
  end_time: string | null;
  location: string | null;
  online_url: string | null;
  lat: number | null;
  lng: number | null;
  location_label: string | null;
  image_url: string | null;
  // Places available; null = unlimited. RSVPs past it are refused by a
  // trigger (see the event_capacity migration).
  capacity: number | null;
  created_by: string;
  created_at: string;
};

export type Resource = {
  id: string;
  community_id: string;
  space_id: string;
  title: string;
  description: string | null;
  url: string;
  resource_type: ResourceType;
  created_by: string;
  created_at: string;
};

export type CommunityInvite = {
  id: string;
  community_id: string;
  code: string;
  role: Extract<MembershipRole, "member" | "moderator" | "admin">;
  max_uses: number | null;
  uses_count: number;
  expires_at: string | null;
  revoked: boolean;
  created_by: string;
  created_at: string;
  email: string | null;
};

// A community's own wording for one of its emails. No row = the built-in
// email. See 20261020221900_community_email_templates.sql and
// src/lib/email-templates.ts.
export type CommunityEmailTemplateKind = "invite_new" | "invite_existing" | "welcome" | "migration_inactive" | "migration_active";

// A "we've moved" email's single-use activation link for one member. See
// 20261110063211_community_migration_emails.sql.
export type CommunityActivationKind = "migration_inactive" | "migration_active";
export type CommunityActivation = {
  id: string;
  token: string;
  community_id: string;
  user_id: string;
  kind: CommunityActivationKind;
  free_tier_ids: string[];
  created_by: string | null;
  created_at: string;
  expires_at: string;
  used_at: string | null;
};
export type CommunityEmailTemplate = {
  community_id: string;
  kind: CommunityEmailTemplateKind;
  enabled: boolean;
  subject: string;
  body_html: string;
  footer_html: string;
  button_label: string;
  logo_url: string | null;
  banner_url: string | null;
  updated_at: string;
  updated_by: string | null;
};

// A sidebar section in one community. spaces.nav_group holds its key. See
// src/lib/nav-groups.ts and 20261009143443_community_nav_groups.sql.
export type CommunityNavGroup = {
  id: string;
  community_id: string;
  key: string;
  label: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type CommunityNavLink = {
  id: string;
  community_id: string;
  label: string;
  url: string;
  sort_order: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

// Built-in, optional nav features a platform super admin can turn on/off —
// see src/lib/features.ts for the labeled list shown in /platform-admin.
export type FeatureKey = "events" | "concierge";

// The feature state new communities start with, and the fallback for any
// community without an explicit community_features override.
export type FeatureDefault = {
  feature_key: FeatureKey;
  enabled: boolean;
  updated_at: string;
};

// Per-community override of a feature_defaults value. Set by the super
// admin — the "availability" layer deciding which features a community may
// use.
export type CommunityFeature = {
  community_id: string;
  feature_key: FeatureKey;
  enabled: boolean;
  updated_at: string;
};

// A community owner's own on/off preference for a feature, within what the
// super admin has made available. A missing row means "on".
export type CommunityFeaturePref = {
  community_id: string;
  feature_key: FeatureKey;
  enabled: boolean;
  updated_at: string;
};

// Per-community position of a built-in nav item (Events, Search) within the
// sidebar, interleaved with the spaces' own sort_order. A missing row means
// "unpositioned" — the layout sorts it after the spaces by default. item_key
// mirrors FeatureKey. See supabase migration community_nav_item_order.
export type CommunityNavItemOrder = {
  community_id: string;
  item_key: FeatureKey;
  sort_order: number;
  show_in_nav: boolean;
  updated_at: string;
};

// The platform-wide default pool: whether a space type is available for new
// (and un-overridden) communities to add. A missing row means "allowed".
// Set by the super admin at /platform-admin.
export type SpaceTypeDefault = {
  space_type: SpaceType;
  enabled: boolean;
  updated_at: string;
};

// Per-community override of the default pool, set by the super admin. Decides
// whether this community's admins may add spaces of the given type. A missing
// row falls back to space_type_defaults, then to "allowed".
export type CommunitySpaceType = {
  community_id: string;
  space_type: SpaceType;
  enabled: boolean;
  updated_at: string;
};

// A default item for a community type (template), editable by a super admin at
// /platform-admin. Usually a space (space_type set, builtin_key null); when
// builtin_key is 'events'/'concierge' it's a built-in nav feature shown in the
// list so it can be ordered like a space. The creation wizard seeds a new
// community's spaces from these. See the template_default_spaces migration.
export type TemplateDefaultSpace = {
  id: string;
  template_key: string;
  name: string;
  description: string;
  space_type: SpaceType;
  builtin_key: FeatureKey | null;
  show_in_nav: boolean;
  sort_order: number;
  updated_at: string;
};

// A review snippet cached from Google Places (businesses.google_reviews).
// Always rendered with Google attribution — see supabase/business-google-places.sql.
export type BusinessGoogleReview = {
  author: string;
  author_photo_url: string | null;
  rating: number;
  text: string;
  relative_time: string;
};

// A listing in a 'business_directory' space (see space-types.ts). Distinct
// from BusinessProfile below, which is a member's own business profile page —
// a Business here is scoped to one place community's directory, addable by
// any member regardless of who (if anyone) owns it.
// The thing itself, independent of how any one space presents it: a hotel, a
// restaurant, a hotel that is also a restaurant. Directory listings and stay
// listings are facets of a place — a place can have several of each — and this
// row is what they agree on. See the places_shared_identity migration.
// A review of a place, shared by every facet of it: the same conversation and
// the same rating whether you reach it through the directory or through
// Accommodation. Replaces the per-facet business_reviews / accommodation_reviews.
export type PlaceReview = {
  id: string;
  place_id: string;
  author_id: string;
  rating: number;
  body: string | null;
  created_at: string;
  updated_at: string;
};

export type PlaceReviewReply = {
  id: string;
  review_id: string;
  place_id: string;
  author_id: string;
  body: string;
  created_at: string;
  updated_at: string;
};

export type Place = {
  id: string;
  community_id: string;
  name: string;
  description: string | null;
  address: string | null;
  location_label: string | null;
  website: string | null;
  phone: string | null;
  lat: number | null;
  lng: number | null;
  cover_url: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type Business = {
  id: string;
  space_id: string;
  community_id: string;
  created_by: string;
  name: string;
  // Human-readable, per-space-unique handle derived from the name and assigned
  // on insert (see the business_listing_slugs migration). The listing route
  // resolves either this or the UUID and canonicalizes to the slug. Nullable
  // only defensively — every row is backfilled.
  slug: string | null;
  category: BusinessCategory;
  // Cross-cutting flag, independent of category: a locally owned/run business.
  // A Restaurant can be local too, so this composes with category rather than
  // replacing it — the directory offers a "Local" filter on top of the chips.
  is_local: boolean;
  description: string | null;
  website: string | null;
  phone: string | null;
  address: string | null;
  opening_hours: string | null;
  lat: number | null;
  lng: number | null;
  location_label: string | null;
  image_url: string | null;
  image_position: string | null;
  // The listing's owner, set once staff approve a member's claim. This — not
  // created_by (which is just who added the listing) — is who owns the business.
  // Null while unclaimed. Owners manage the listing and reply to reviews.
  claimed_by: string | null;
  // Optional per-day schedule powering a reliable "Open now"; keyed "0".."6"
  // (Sun..Sat). opening_hours (text) stays the human-readable display value.
  opening_hours_structured: BusinessHoursSchedule | null;
  google_place_id: string | null;
  google_rating: number | null;
  google_review_count: number | null;
  google_reviews: BusinessGoogleReview[] | null;
  google_maps_url: string | null;
  google_synced_at: string | null;
  // The place this listing is a facet of. Nullable while the model is being
  // rolled out; every row created since the places migration has one.
  place_id: string | null;
  verified: boolean;
  featured: boolean;
  created_at: string;
  updated_at: string;
};

// A business category staff have featured for a directory space — surfaced as
// a sub-link under that space in the left nav, deep-linking to the directory
// pre-filtered to the category.
export type FeaturedBusinessCategory = {
  id: string;
  space_id: string;
  community_id: string;
  category: BusinessCategory;
  // Position among a directory space's nav sub-links; staff drag to reorder.
  sort_order: number;
  created_at: string;
};

// One day's opening hours in a structured schedule. A single open–close range
// per day (kept simple; free-text opening_hours covers anything more elaborate).
export type BusinessDayHours = {
  closed: boolean;
  open: string; // "HH:MM"
  close: string; // "HH:MM"
};

// Per-day schedule keyed by day-of-week "0".."6" (Sun..Sat), matching Date.getDay().
export type BusinessHoursSchedule = Record<string, BusinessDayHours>;

// A member's request to be recognised as a listing's owner, resolved by staff.
export type BusinessClaim = {
  id: string;
  business_id: string;
  community_id: string;
  claimant_id: string;
  message: string | null;
  status: "pending" | "approved" | "rejected";
  resolved_by: string | null;
  resolved_at: string | null;
  created_at: string;
};

// A gallery photo for a directory listing. The full set is the source of
// truth for a listing's photos; businesses.image_url mirrors the first one
// (sort_order 0) as a denormalised cover for cards, the feed and map popups.
export type BusinessImage = {
  id: string;
  business_id: string;
  url: string;
  // CSS object-position ("50% 25%") for this photo's crop framing.
  position: string | null;
  sort_order: number;
  created_by: string;
  created_at: string;
};

// One member's review of a listing — a 1-5 star rating with optional text,
// one per member per business. Combines what guides split across guide_ratings
// and guide_comments into a single row the reviewer owns and can edit.
export type BusinessReview = {
  id: string;
  business_id: string;
  author_id: string;
  rating: number;
  body: string | null;
  created_at: string;
  updated_at: string;
};

// A public reply to a review on the listing's behalf — from whoever manages it
// (owner, or the adder while unclaimed, or staff) — one per review, like a
// Google Business response.
export type BusinessReviewReply = {
  id: string;
  review_id: string;
  business_id: string;
  author_id: string;
  body: string;
  created_at: string;
  updated_at: string;
};

// A member's bookmark of a listing. Visible only to the member who saved it,
// so the directory's "Saved" filter reflects that viewer alone.
export type BusinessSave = {
  id: string;
  business_id: string;
  user_id: string;
  created_at: string;
};

// A category staff added to a directory space beyond the built-ins ("Fundi",
// "Boda Boda", …). slug is what businesses.category stores; label is what
// renders. Deleting one folds its listings back into 'other' (see
// supabase/business-custom-categories.sql).
export type BusinessCustomCategory = {
  id: string;
  space_id: string;
  community_id: string;
  created_by: string;
  slug: string;
  label: string;
  created_at: string;
};

// A per-space relabelling of a BUILT-IN business category — e.g. showing
// "Activities" as "Experiences". `category` is the built-in value (unchanged
// on the businesses themselves); `label` is what the nav sub-links, chips and
// headings render. Custom categories rename via their own `label` instead, so
// they never appear here (see supabase/business-category-label-overrides.sql).
export type BusinessCategoryLabelOverride = {
  id: string;
  space_id: string;
  community_id: string;
  category: BusinessCategory;
  label: string;
  created_at: string;
  updated_at: string;
};

// A togglable layer on a community's Explore Map (Restaurants, Beaches, …).
// Community-scoped rather than space-scoped — one community has one shared
// map, same reasoning as community_profile_fields. Seeded from a place
// community's chosen location type (see recommendPlaceSetup's mapLayers in
// community-templates.ts) but freely editable afterward.
export type MapCategory = {
  id: string;
  community_id: string;
  name: string;
  icon: string | null;
  enabled: boolean;
  sort_order: number;
  created_at: string;
};

// A pin a member adds directly to a 'map' space — a beach, a viewpoint, a
// trailhead, anything that isn't already a Business (businesses with
// lat/lng set appear on the same map without being duplicated here).
export type Landmark = {
  id: string;
  space_id: string;
  community_id: string;
  category_id: string | null;
  created_by: string;
  name: string;
  description: string | null;
  lat: number;
  lng: number;
  location_label: string | null;
  created_at: string;
  updated_at: string;
};

// One listing in a 'marketplace' space (see space-types.ts). photo_url is a
// single external URL (same reasoning as Avatar's src — arbitrary
// user-supplied hosts, no fixed remotePatterns to allowlist ahead of time),
// not a Storage upload — that's follow-up work.
export type MarketplaceListing = {
  id: string;
  space_id: string;
  community_id: string;
  seller_id: string;
  listing_type: MarketplaceListingType;
  title: string;
  description: string | null;
  price: number | null;
  currency: string | null;
  photo_url: string | null;
  status: MarketplaceListingStatus;
  lat: number | null;
  lng: number | null;
  location_label: string | null;
  created_at: string;
  updated_at: string;
};

// One posting in a 'jobs' space (see space-types.ts). business_id is
// optional — a posting can link to an existing Business Directory listing
// (the employer) or stand alone. salary is free text (not numeric): real
// postings say "negotiable" or "$18-22/hr" as often as a clean number.
export type JobListing = {
  id: string;
  space_id: string;
  community_id: string;
  posted_by: string;
  business_id: string | null;
  title: string;
  description: string;
  job_type: JobType;
  salary: string | null;
  location_label: string | null;
  lat: number | null;
  lng: number | null;
  apply_url: string | null;
  status: JobListingStatus;
  created_at: string;
  updated_at: string;
};

// One listing in an 'accommodation' space (see space-types.ts). business_id
// is optional, same reasoning as JobListing — a hotel already in the
// Business Directory can link here instead of duplicating its details.
export type AccommodationListing = {
  id: string;
  space_id: string;
  community_id: string;
  // Who added the stay — attribution. Once someone else's claim is approved
  // they take over; listing a stay isn't ownership on its own.
  listed_by: string;
  // The stay's host: the member whose ownership claim staff approved. Null
  // until then, which is what makes a stay claimable.
  claimed_by: string | null;
  business_id: string | null;
  // The place this stay is a facet of; shared with any directory listing for
  // the same place. Nullable while the model is being rolled out.
  place_id: string | null;
  name: string;
  // Human-readable, per-space-unique handle derived from the name and assigned
  // on insert (see the accommodation_listing_slugs migration). The stay route
  // resolves either this or the UUID and canonicalizes to the slug. Nullable
  // only defensively — every row is backfilled.
  slug: string | null;
  accommodation_type: AccommodationType;
  description: string | null;
  // Denormalised cover (kept in sync with photo_urls[0]) so the feed and map
  // popups don't need the gallery. photo_urls is the full ordered gallery.
  // The photo gallery; photo_urls[0] is the cover. (The old denormalised
  // photo_url column was dropped once every reader moved to photo_urls[0].)
  photo_urls: string[];
  price_per_night: number | null;
  currency: string | null;
  // How price_per_night should read — per night (default), per week or per
  // month — so long-term rentals aren't shown as nightly rates.
  price_unit: AccommodationPriceUnit;
  booking_url: string | null;
  location_label: string | null;
  // The full street address, and how to reach the host directly — the same
  // three a directory listing carries. All optional; a camping spot may have
  // none of them.
  address: string | null;
  website: string | null;
  phone: string | null;
  lat: number | null;
  lng: number | null;
  status: AccommodationStatus;
  // Structured facts guests filter on. All optional — a camping spot may set
  // none of them.
  bedrooms: number | null;
  bathrooms: number | null;
  max_guests: number | null;
  // Amenity slugs from ACCOMMODATION_AMENITIES (e.g. "wifi", "kitchen").
  amenities: string[];
  // Optional availability window; both null means "ask the host".
  available_from: string | null;
  available_to: string | null;
  created_at: string;
  updated_at: string;
};

// One member's review of a stay — a 1-5 star rating with optional text, one per
// member per listing. Mirrors BusinessReview.
export type AccommodationReview = {
  id: string;
  listing_id: string;
  author_id: string;
  rating: number;
  body: string | null;
  created_at: string;
  updated_at: string;
};

// A public reply to a review from the host (listed_by) or staff — one per
// review, like a Google Business response. Mirrors BusinessReviewReply.
export type AccommodationReviewReply = {
  id: string;
  review_id: string;
  listing_id: string;
  author_id: string;
  body: string;
  created_at: string;
  updated_at: string;
};

// A request to be recognised as a stay's host, resolved by community staff.
// Approving one sets accommodation_listings.claimed_by. Mirrors BusinessClaim.
export type AccommodationClaim = {
  id: string;
  listing_id: string;
  community_id: string;
  claimant_id: string;
  message: string | null;
  status: "pending" | "approved" | "rejected";
  resolved_by: string | null;
  resolved_at: string | null;
  created_at: string;
};

// A member's bookmark of a stay. Visible only to the member who saved it, so
// the accommodation view's "Saved" filter reflects that viewer alone.
export type AccommodationSave = {
  id: string;
  listing_id: string;
  user_id: string;
  created_at: string;
};

// A member's recommendation in a 'recommendations' space (see
// space-types.ts). business_id/landmark_id optionally link to an existing
// Business Directory listing or Explore Map pin; both stay null for a
// recommendation that isn't tied to either (a walk, a general tip).
export type Recommendation = {
  id: string;
  space_id: string;
  community_id: string;
  recommended_by: string;
  category: RecommendationCategory;
  title: string;
  note: string | null;
  business_id: string | null;
  landmark_id: string | null;
  location_label: string | null;
  lat: number | null;
  lng: number | null;
  created_at: string;
  updated_at: string;
};

export type RecommendationVote = {
  id: string;
  recommendation_id: string;
  user_id: string;
  created_at: string;
};

// A club/group in a 'clubs' space (see space-types.ts). Unlike the brief's
// "full community-within-a-community" description, this mirrors
// space_challenges/space_challenge_participants — a club is something
// members join (ClubMember), not its own nested discussion feed. category
// is free text: a club's topic is genuinely unbounded, unlike a bounded set
// like BusinessCategory.
export type Club = {
  id: string;
  space_id: string;
  community_id: string;
  created_by: string;
  name: string;
  category: string | null;
  description: string | null;
  location_label: string | null;
  lat: number | null;
  lng: number | null;
  created_at: string;
  updated_at: string;
};

export type ClubMember = {
  id: string;
  club_id: string;
  user_id: string;
  joined_at: string;
};

// A member-posted invitation to do the community's activity together, right
// now-ish: a time, a meeting point, a pace and a number of spots. See
// supabase/migrations/*_meetups_tables.sql for why this isn't the Events
// calendar.
export type MeetupStatus = "open" | "cancelled";

export type Meetup = {
  id: string;
  space_id: string;
  community_id: string;
  created_by: string;
  title: string;
  description: string | null;
  activity: string | null;
  meeting_point: string | null;
  lat: number | null;
  lng: number | null;
  starts_at: string;
  duration_minutes: number | null;
  pace: string | null;
  distance_km: number | null;
  capacity: number | null;
  status: MeetupStatus;
  created_at: string;
  updated_at: string;
};

// A lesson in a Lessons space. `lesson` holds the written document (shape:
// StoredLesson in src/lib/school/lesson-types.ts) as jsonb; title, subject and
// age_band are denormalised out of it so the library can filter and group
// without reading every document. See 20260904181544_space_lessons.sql.
export type SpaceLesson = {
  id: string;
  space_id: string;
  community_id: string;
  created_by: string;
  age_band: string;
  title: string;
  subject: string;
  source_text: string;
  lesson: unknown;
  // False = visible only to its author and community staff. Enforced in RLS,
  // not just filtered in the UI. See the lesson_visibility migration.
  is_public: boolean;
  // What a child would be DOING, alongside the formal subject. A closed set of
  // eight, constrained in the database too. See the lesson_discovery_and_duration
  // migration.
  discovery_categories: string[];
  // Real minutes for one sitting, so "we have half an hour" is a range query.
  // Null on a lesson nobody has timed.
  duration_minutes: number | null;
  // True when the lesson was written in "go deeper" mode, so it contains
  // material the pasted source did not. Shown as a badge, because a lesson
  // like this cannot be checked against its source.
  // See 20260906091301_lesson_beyond_source.sql.
  beyond_source: boolean;
  // The system prompt as actually sent, recorded at generation time. Null on
  // lessons written before this existed — the rules panel then rebuilds it
  // from the age band and says on screen that it did.
  prompt_used: string | null;
  // Where the material came from, when it was read in from a link. Null for
  // pasted material, which is most lessons.
  source_url: string | null;
  source_title: string | null;
  // When true, the source material and reference show to anyone who can see
  // the lesson. The system prompt stays staff-only either way.
  source_public: boolean;
  // A video shown at the top of the lesson, when it was written from one.
  // Part of the lesson rather than its private provenance, so it is not
  // redacted with source_url. See 20260930145354_lesson_video_jobs.sql.
  video_url: string | null;
  // The part of that video the lesson plays, when it was written from only
  // part of a long one. Null: from the start / to the end.
  // See 20261018105400_lesson_video_clips.sql.
  video_start_seconds?: number | null;
  video_end_seconds?: number | null;
  // An uploaded video or audio file to play at the top of the lesson: an
  // object path in the public 'uploads' bucket, and which player it needs.
  // See 20261001092236_lesson_media_uploads.sql.
  media_path: string | null;
  media_type: LessonMediaType | null;
  // Every level written from the same source shares one, and they show on one
  // page, youngest first. A lesson on its own is a family of one.
  // See 20261001061018_lesson_families_and_adult_band.sql.
  family_id: string;
  // What writing it cost, in Claude's billing units: the model that answered,
  // every billed input token (cache creation and reads folded in) and output
  // tokens. Null on lessons written before usage was recorded — the cost panel
  // estimates those from text lengths. See 20261001092142_lesson_usage_costs.sql.
  ai_model: string | null;
  // Written through the Message Batches API: billed at half the token price.
  ai_batch: boolean;
  ai_input_tokens: number | null;
  ai_output_tokens: number | null;
  created_at: string;
  updated_at: string;
};

// A Books & Media space's shelf: one row per reviewed book, video or other
// piece of media. See 20261010113029_space_media_items.sql and
// src/lib/media/media-types.ts for the vocabularies the text columns use.
export type MediaKind = "book" | "video" | "audio" | "game" | "app" | "website" | "other";
export type MediaVerdict = "suitable" | "caution" | "not_suitable";
export type MediaProfanity = "none" | "mild" | "moderate" | "strong" | "unknown";
export type MediaConcern = { category: string; level: "none" | "mild" | "moderate" | "strong"; note: string };
// One family's tick and note on a shelf item. See the media_item_marks
// migration: visible to whoever can see the item, written only by its own
// family.
export type MediaItemMark = {
  id: string;
  item_id: string;
  user_id: string;
  done: boolean;
  note: string | null;
  created_at: string;
  updated_at: string;
};
// One family's done tick and note on one of the 64 arts, on one board. See
// the arts_board_marks migration: read and written only by that family.
export type ArtsBoardMark = {
  id: string;
  space_id: string;
  user_id: string;
  art_number: number;
  done: boolean;
  note: string | null;
  // Up to four photos of what the family made (see the
  // arts_board_marks_photos_and_share migration).
  photo_urls: string[];
  // Up to six videos: the member's own uploads or embeddable links (see the
  // arts_board_marks_videos migration).
  video_urls: string[];
  // The community post made when the family shared this square, if any.
  shared_post_id: string | null;
  created_at: string;
  updated_at: string;
};
export type SpaceMediaItem = {
  id: string;
  space_id: string;
  community_id: string;
  created_by: string;
  url: string;
  link_key: string;
  kind: MediaKind;
  title: string;
  creator: string | null;
  description: string;
  image_url: string | null;
  age_min: number | null;
  age_max: number | null;
  verdict: MediaVerdict;
  reason: string | null;
  profanity: MediaProfanity;
  concerns: MediaConcern[];
  themes: string[];
  ai_analysis: unknown;
  ai_model: string | null;
  ai_input_tokens: number | null;
  ai_output_tokens: number | null;
  share_with_other_communities: boolean;
  imported_from: string | null;
  created_at: string;
  updated_at: string;
};

export type LessonVideoJobStatus = "queued" | "downloading" | "transcribing" | "done" | "error";

// 'link' a video link fetched by the worker; 'file' an upload kept in Storage;
// 'direct' an upload too big for Storage, sent straight to the worker and not
// kept. See 20261001092236_lesson_media_uploads.sql.
export type LessonVideoJobKind = "link" | "file" | "direct";

export type LessonMediaType = "video" | "audio";

// One request to download and transcribe a video for the lesson composer.
// Private to whoever made it. See 20260930145354_lesson_video_jobs.sql.
// One paid AI call, priced at list rates when it happened. Service-role only.
// See 20261001120904_ai_spend_ledger.sql.
export type AiSpend = {
  id: string;
  community_id: string;
  user_id: string | null;
  // "lesson", "video", or another AI feature's name (see ai-meter.ts).
  kind: string;
  amount_usd: number;
  ref: string;
  created_at: string;
};

// A lesson that was written but whose insert failed, parked so it can be saved
// later without paying for it again. Service-role only.
// See 20261001122856_unsaved_lessons.sql.
export type UnsavedLesson = {
  id: string;
  space_id: string;
  community_id: string;
  created_by: string;
  row: Record<string, unknown>;
  error: string | null;
  created_at: string;
};

// A background job writing a lesson's missing ages at half price, one level
// after another. Service-role only. See 20261001135949_lesson_batch_jobs.sql.
export type LessonBatchJob = {
  id: string;
  space_id: string;
  community_id: string;
  created_by: string;
  family_id: string;
  source_lesson_id: string | null;
  pending_bands: string[];
  current_band: string | null;
  batch_id: string | null;
  lesson_ids: string[];
  status: "running" | "done" | "error" | "cancelled";
  error: string | null;
  created_at: string;
  updated_at: string;
};

export type LessonVideoJob = {
  id: string;
  space_id: string;
  community_id: string;
  created_by: string;
  kind: LessonVideoJobKind;
  // The link as given. Null for an upload, which has none.
  source_url: string | null;
  // The file's name on the uploader's computer, for an upload.
  file_name: string | null;
  // 'file' jobs: the kept object in the 'uploads' bucket.
  storage_path: string | null;
  status: LessonVideoJobStatus;
  progress: number;
  message: string | null;
  title: string | null;
  duration_seconds: number | null;
  method: "captions" | "whisper" | null;
  transcript: string | null;
  error: string | null;
  // What the job used of the paid services, as the worker reports it: seconds
  // of audio sent to Whisper (0/null for captions), bytes downloaded (what a
  // per-GB proxy bills), and whether it went through the proxy. Null on jobs
  // from before the worker reported them.
  // See 20261001092142_lesson_usage_costs.sql.
  audio_seconds: number | null;
  download_bytes: number | null;
  proxied: boolean | null;
  // The part of the video to transcribe: what was asked for, then what the
  // worker actually used. Null end: to the end.
  // See 20261018105400_lesson_video_clips.sql.
  clip_start_seconds?: number | null;
  clip_end_seconds?: number | null;
  created_at: string;
  updated_at: string;
};

// A lesson someone means to come back to. Private to its owner.
export type LessonSave = {
  id: string;
  lesson_id: string;
  user_id: string;
  created_at: string;
};

/** A timeline record a member has opened. Private to that member. */
export type TimelineEventView = {
  id: string;
  event_id: string;
  user_id: string;
  created_at: string;
};

export type MeetupParticipant = {
  id: string;
  meetup_id: string;
  user_id: string;
  joined_at: string;
};

// A wiki-style document in a 'guides' space (see space-types.ts). Any
// active member can edit it — not just the creator or staff — which is
// what "contributors" (GuideContributor) means: everyone who's ever saved
// an edit. GuideRevision snapshots the previous title/body before each
// edit, so there's a real revision history.
export type EditorialGuideStatus = "draft" | "published";

// A community's curated long-form guide (src/lib/guides/…). `content` holds
// the admins' overrides of the guide's built-in copy; see
// src/lib/guides/where-to-stay/content.ts for its shape.
export type EditorialGuide = {
  id: string;
  community_id: string;
  slug: string;
  title: string;
  status: EditorialGuideStatus;
  content: unknown;
  last_reviewed_on: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
};

export type EditorialGuideUpdateKind = "restaurant" | "beach_access" | "accommodation" | "seasonal" | "event" | "road" | "other";

export type EditorialGuideUpdate = {
  id: string;
  guide_id: string;
  community_id: string;
  destination_key: string | null;
  kind: EditorialGuideUpdateKind;
  body: string;
  noted_on: string;
  expires_on: string | null;
  created_by: string | null;
  created_at: string;
};

export type Guide = {
  id: string;
  space_id: string;
  community_id: string;
  created_by: string;
  title: string;
  body: string;
  featured: boolean;
  created_at: string;
  updated_at: string;
};

export type GuideContributor = {
  id: string;
  guide_id: string;
  user_id: string;
  first_contributed_at: string;
};

export type GuideRevision = {
  id: string;
  guide_id: string;
  title: string;
  body: string;
  edited_by: string | null;
  created_at: string;
};

export type GuideRating = {
  id: string;
  guide_id: string;
  user_id: string;
  rating: number;
  created_at: string;
  updated_at: string;
};

export type GuideComment = {
  id: string;
  guide_id: string;
  author_id: string;
  body: string;
  created_at: string;
  updated_at: string;
};

// A project/cause in a 'volunteer_hub' space (see space-types.ts). category
// is free text, same reasoning as Club — the set of causes (beach cleanups,
// fundraising, tree planting, animal rescue, …) is unbounded.
// volunteer_signups is "volunteer matching": who's signed up to help.
export type VolunteerProject = {
  id: string;
  space_id: string;
  community_id: string;
  organiser_id: string;
  title: string;
  category: string | null;
  description: string;
  status: VolunteerProjectStatus;
  volunteers_needed: number | null;
  location_label: string | null;
  lat: number | null;
  lng: number | null;
  created_at: string;
  updated_at: string;
};

export type VolunteerSignup = {
  id: string;
  project_id: string;
  user_id: string;
  signed_up_at: string;
};

export type LiveSessionStatus = "scheduled" | "live" | "ended";

// A live video session in a 'live' space (Live Events). One row per session —
// no content hierarchy, unlike Course. Staff start it (status 'live') and end
// it (status 'ended'); members who can view the space join a meeting keyed by
// room_name. room_name is a long unguessable string generated server-side and
// handed to the video provider (meet.jit.si) — at the video layer it's the
// join secret, so it's never user-supplied.
export type LiveSession = {
  id: string;
  space_id: string;
  community_id: string;
  started_by: string | null;
  title: string;
  room_name: string;
  status: LiveSessionStatus;
  // Set when the session was scheduled ahead of time; null for ad-hoc
  // "go live now" sessions.
  scheduled_start: string | null;
  // When a scheduled session is planned to finish (after scheduled_start), or
  // null. The real started_at / ended_at are stamped by Go live / End.
  scheduled_end: string | null;
  // What the session is about, and a cover image — both optional.
  description: string | null;
  image_url: string | null;
  // A still taken from the meeting while it ran (see saveLiveSessionSnapshot),
  // shown on the Past sessions card; null when none was captured.
  thumbnail_url: string | null;
  // Stamped by the reminder job once a scheduled session's pre-start reminder
  // has been sent, so it fires at most once.
  reminder_sent_at: string | null;
  // Stamped about once a minute while someone has the meeting open
  // (touch_live_session); a cron job ends sessions left unstamped.
  last_seen_at: string | null;
  // The repeating event this date belongs to, or null for a one-off.
  series_id: string | null;
  // When to remind members, in minutes before the start (e.g. 7 days, 1 day,
  // 20 minutes). Sent by the live-event-reminders Supabase cron job.
  reminder_minutes: number[];
  // Open the room by itself at the start time and tell everyone it's starting.
  auto_start: boolean;
  started_at: string;
  ended_at: string | null;
  created_at: string;
};

// A repeating live event ("07:30 every Monday to Friday"). A Supabase cron job
// turns it into dated live_sessions rows for the next 14 days.
export type LiveSessionSeries = {
  id: string;
  space_id: string;
  community_id: string;
  created_by: string | null;
  title: string;
  description: string | null;
  image_url: string | null;
  // 0 = Sunday … 6 = Saturday.
  weekdays: number[];
  // "07:30:00", local time in `timezone`.
  start_time: string;
  duration_minutes: number | null;
  timezone: string;
  starts_on: string;
  ends_on: string | null;
  reminder_minutes: number[];
  auto_start: boolean;
  skipped_starts: string[];
  active: boolean;
  created_at: string;
};

export type LiveRsvpResponse = "going" | "declined";

// A member's RSVP to a scheduled live session — presence = attending, mirroring
// EventRsvp.
export type LiveSessionRsvp = {
  id: string;
  session_id: string;
  community_id: string;
  user_id: string;
  // 'going' = attending; 'declined' = can't make it (no reminders for it).
  response: LiveRsvpResponse;
  created_at: string;
};

// A specific member a host hand-picked to invite to a live session (as opposed
// to the space-wide broadcast every session already sends).
export type LiveSessionInvite = {
  id: string;
  session_id: string;
  community_id: string;
  user_id: string;
  invited_by: string | null;
  created_at: string;
};

export type CourseStatus = "draft" | "published";

// A course in a 'course' space (see space-types.ts). Deeper than
// Challenges/Clubs: a course owns a content hierarchy (CourseModule ->
// CourseLesson) and per-learner progress (LessonCompletion), and has a
// draft/published status so staff can build it before members see it.
// instructor_id defaults to the creator (no separate picker in the MVP).
export type Course = {
  id: string;
  space_id: string;
  community_id: string;
  created_by: string | null;
  instructor_id: string | null;
  title: string;
  summary: string | null;
  cover_image_url: string | null;
  status: CourseStatus;
  // v2: offer a completion certificate to learners who finish every lesson.
  certificate_enabled: boolean;
  // v3 pricing: price_cents 0 = free (self-enrollable). Paid courses require a
  // staff grant or a payment flow.
  price_cents: number;
  currency: string;
  // Whether a one-off purchase also lets the buyer join the live lessons, or
  // only watch their playbacks. Tier members always get both.
  live_included_with_purchase: boolean;
  // An instalment plan offered next to the one-off price, e.g. 4 payments of
  // 4000 (£40 a month for 4 months). 0/0 means none. See lib/courses/instalments.
  instalment_count: number;
  instalment_price_cents: number;
  created_at: string;
  updated_at: string;
};

export type CourseModule = {
  id: string;
  course_id: string;
  community_id: string;
  title: string;
  sort_order: number;
  // v2 drip: the module (and its lessons) unlock on/after this time. Null means
  // available immediately. Enforced softly in the player, not RLS.
  available_at: string | null;
  created_at: string;
  updated_at: string;
};

export type CourseLesson = {
  id: string;
  module_id: string;
  course_id: string;
  community_id: string;
  title: string;
  body: string | null;
  // 'video' plays video_url; 'live' runs a live room at live_starts_at and
  // afterwards plays its recording from video_url.
  lesson_type: CourseLessonType;
  video_url: string | null;
  live_starts_at: string | null;
  live_ends_at: string | null;
  duration_minutes: number | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type CourseLessonType = "text" | "video" | "live";

// Which lesson a JaaS room belongs to (service role only).
export type CourseLiveRoom = {
  room_name: string;
  lesson_id: string;
  created_at: string;
};

// A recording of a live lesson, as JaaS reported it and the app copied it.
export type CourseLessonRecording = {
  id: string;
  lesson_id: string;
  course_id: string;
  community_id: string;
  idempotency_key: string;
  jaas_session_id: string | null;
  status: "copying" | "saved" | "failed";
  storage_path: string | null;
  source_url: string | null;
  error: string | null;
  duration_seconds: number | null;
  recorded_at: string | null;
  created_at: string;
  updated_at: string;
};

export type CourseEnrollment = {
  id: string;
  course_id: string;
  user_id: string;
  enrolled_at: string;
  // v3: whether this enrolment was paid for (bought, or granted by the team)
  // vs a free or tier-included enrolment. Only paid ones open a paid course.
  paid: boolean;
  // The Stripe Checkout that bought it, when it was bought.
  stripe_checkout_session_id: string | null;
  // How it was bought, and for instalments where the plan stands. Only the
  // Stripe webhook writes these.
  payment_plan: "one_off" | "instalments" | null;
  stripe_subscription_id: string | null;
  instalments_paid: number;
  instalments_total: number;
  instalment_status: "active" | "past_due" | "completed" | "canceled" | null;
};

// One learner has finished one lesson. course_id/community_id are denormalised
// (see the courses migration) so progress and staff-visibility checks stay
// single-hop.
export type LessonCompletion = {
  id: string;
  lesson_id: string;
  course_id: string;
  community_id: string;
  user_id: string;
  completed_at: string;
};

// v2: per-lesson Q&A/discussion.
export type LessonComment = {
  id: string;
  lesson_id: string;
  course_id: string;
  community_id: string;
  author_id: string;
  body: string;
  created_at: string;
  updated_at: string;
};

// v2: a staff broadcast pinned to the top of a course.
export type CourseAnnouncement = {
  id: string;
  course_id: string;
  community_id: string;
  author_id: string | null;
  title: string;
  body: string | null;
  created_at: string;
  updated_at: string;
};

// v3: a course this course requires be completed first.
export type CoursePrerequisite = {
  id: string;
  course_id: string;
  prerequisite_course_id: string;
  community_id: string;
  created_at: string;
};

// v3: one quiz per lesson. Correct answers live in quiz_options.is_correct,
// which is never exposed to learners (see the courses_v3 migration).
export type CourseQuiz = {
  id: string;
  lesson_id: string;
  course_id: string;
  community_id: string;
  title: string;
  pass_percent: number;
  created_at: string;
  updated_at: string;
};

export type QuizQuestion = {
  id: string;
  quiz_id: string;
  community_id: string;
  prompt: string;
  sort_order: number;
  created_at: string;
};

export type QuizOption = {
  id: string;
  question_id: string;
  community_id: string;
  label: string;
  is_correct: boolean;
  sort_order: number;
  created_at: string;
};

export type QuizAttempt = {
  id: string;
  quiz_id: string;
  course_id: string;
  community_id: string;
  user_id: string;
  score_percent: number;
  passed: boolean;
  answers: string[];
  created_at: string;
};

export type NotificationType = "comment" | "post" | "membership" | "claim" | "live_event" | "live_started" | "live_reminder" | "live_upcoming" | "live_invite" | "member_message" | "contact" | "contact_reply" | "direct_message" | "meetup" | "meetup_join" | "journey_request" | "journey_request_response" | "journey_update" | "journey_completed" | "journey_report" | "journey_mentor_available";

export type Notification = {
  id: string;
  user_id: string;
  community_id: string | null;
  type: NotificationType;
  title: string;
  body: string | null;
  link: string | null;
  actor_id: string | null;
  read: boolean;
  created_at: string;
};

export type NotificationEmailPreference = {
  user_id: string;
  type: NotificationType;
  enabled: boolean;
};

// Someone who pressed "Unsubscribe" on a community's emails (onboarding,
// invites, welcome, "we've moved"). Keyed by lower-cased address, because
// invitees often have no account yet. Read and written only by the server.
export type CommunityEmailUnsubscribe = {
  community_id: string;
  email: string;
  created_at: string;
};

// A Web Push subscription for one member device. See
// supabase/migrations/*_push_notifications.sql.
export type PushSubscription = {
  id: string;
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  created_at: string;
};

export type ConciergeQuery = {
  id: string;
  community_id: string;
  user_id: string | null;
  query: string;
  result_count: number;
  had_answer: boolean;
  created_at: string;
};

export type EventRsvp = {
  id: string;
  event_id: string;
  user_id: string;
  created_at: string;
};

export type BusinessProfile = {
  id: string;
  profile_id: string;
  business_name: string;
  logo_url: string | null;
  description: string | null;
  website: string | null;
  industry: string | null;
  services: string[];
  products: string[];
  location: string | null;
  contact_links: Record<string, string>;
  social_links: Record<string, string>;
  created_at: string;
  updated_at: string;
};

export type MemberInterest = {
  id: string;
  profile_id: string;
  interest: string;
  created_at: string;
};

export type MemberSkill = {
  id: string;
  profile_id: string;
  skill: string;
  created_at: string;
};

export type HelpRequestKind = "needs_help" | "can_help";

export type MemberHelpRequest = {
  id: string;
  profile_id: string;
  kind: HelpRequestKind;
  topic: string;
  created_at: string;
};

export type MemberLocation = {
  id: string;
  profile_id: string;
  city: string | null;
  region: string | null;
  country: string | null;
  is_visible: boolean;
  updated_at: string;
};

export type ProfileFieldType = "text" | "textarea" | "number" | "date" | "dropdown" | "multiselect" | "checkbox" | "url";

export type CommunityProfileField = {
  id: string;
  community_id: string;
  label: string;
  field_type: ProfileFieldType;
  options: string[];
  is_required: boolean;
  sort_order: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type CommunityProfileValue = {
  id: string;
  field_id: string;
  profile_id: string;
  community_id: string;
  value: string | number | boolean | string[] | null;
  created_at: string;
  updated_at: string;
};

export type SpaceJournalField = {
  id: string;
  space_id: string;
  label: string;
  field_type: ProfileFieldType;
  options: string[];
  is_required: boolean;
  sort_order: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type SpaceJournalEntryData = Record<string, string | number | boolean | string[] | null>;

export type SpaceJournalEntry = {
  id: string;
  space_id: string;
  community_id: string;
  author_id: string;
  data: SpaceJournalEntryData;
  created_at: string;
  updated_at: string;
};

export type Challenge = {
  id: string;
  space_id: string;
  community_id: string;
  title: string;
  description: string | null;
  start_date: string;
  end_date: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ChallengeParticipant = {
  id: string;
  challenge_id: string;
  user_id: string;
  joined_at: string;
};

export type MemberContributionScore = {
  id: string;
  profile_id: string;
  points: number;
  reason: string;
  source_type: string | null;
  source_id: string | null;
  created_at: string;
};

export type MemberBlock = {
  id: string;
  blocker_id: string;
  blocked_id: string;
  created_at: string;
};

export type Conversation = {
  id: string;
  user_one_id: string;
  user_two_id: string;
  last_message_at: string | null;
  // When each participant last opened the thread — used to suppress the
  // direct-message email while a recipient is actively reading.
  user_one_last_read_at: string | null;
  user_two_last_read_at: string | null;
  created_at: string;
};

// An ordinary chat message, or a video-call invite card ("call").
export type DirectMessageKind = "text" | "call";
// Call lifecycle: joinable now / scheduled for later / called off.
export type DirectMessageCallStatus = "active" | "scheduled" | "cancelled";

export type DirectMessage = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  read: boolean;
  created_at: string;
  kind: DirectMessageKind;
  // Video-call fields — set only when kind === "call".
  call_room: string | null;
  call_scheduled_at: string | null;
  call_status: DirectMessageCallStatus | null;
};

export type ConnectionStatus = "pending" | "accepted" | "declined";

export type MemberConnection = {
  id: string;
  requester_id: string;
  addressee_id: string;
  status: ConnectionStatus;
  created_at: string;
  updated_at: string;
};

// Crop Guides — a platform-global, organic-first crop record. Not community
// scoped: every community's Crop Guides space browses the same published
// library. The narrative sections (soil/sowing/watering/feeding/harvest) are
// flat label -> value maps rendered as blocks by the crop page.
export type CropStatus = "draft" | "published";
export type CropSection = Record<string, string>;

export type Crop = {
  id: string;
  slug: string;
  common_name: string;
  scientific_name: string | null;
  family: string | null;
  category: string;
  difficulty: string | null;
  lifecycle: string | null;
  beginner_friendly: boolean;
  time_to_maturity_days: number | null;
  average_yield: string | null;
  preferred_climate: string | null;
  usda_zones: string | null;
  tropical_suitable: boolean;
  pollination_type: string | null;
  sun: string | null;
  water_need: string | null;
  drought_tolerant: boolean;
  pollinator_friendly: boolean;
  nitrogen_fixer: boolean;
  organic_favourite: boolean;
  edible_part: string | null;
  image_url: string | null;
  overview: string | null;
  soil: CropSection;
  sowing: CropSection;
  watering: CropSection;
  feeding: CropSection;
  harvest: CropSection;
  pruning: CropSection;
  pollination: CropSection;
  task_timeline: CropSection;
  troubleshooting: CropSection;
  biodiversity: CropSection;
  status: CropStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type CropVariety = {
  id: string;
  crop_id: string;
  name: string;
  image_url: string | null;
  description: string | null;
  growth_habit: string | null;
  time_to_harvest: string | null;
  yield: string | null;
  disease_resistance: string | null;
  best_climates: string | null;
  flavour: string | null;
  uses: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type CompanionRelationship = "excellent" | "neutral" | "avoid";

export type CropCompanion = {
  id: string;
  crop_id: string;
  companion_crop_id: string | null;
  companion_name: string;
  relationship: CompanionRelationship;
  reason: string | null;
  sort_order: number;
  created_at: string;
};

// crop_pests / crop_diseases carry organic guidance only — there is no
// chemical-control field by design (see the sections migration).
export type CropPest = {
  id: string;
  crop_id: string;
  name: string;
  photo_url: string | null;
  symptoms: string | null;
  life_cycle: string | null;
  damage: string | null;
  organic_treatments: string | null;
  natural_predators: string | null;
  prevention: string | null;
  severity: string | null;
  sort_order: number;
  created_at: string;
};

export type CropDisease = {
  id: string;
  crop_id: string;
  name: string;
  photo_url: string | null;
  symptoms: string | null;
  causes: string | null;
  organic_control: string | null;
  prevention: string | null;
  early_signs: string | null;
  sort_order: number;
  created_at: string;
};

// Region-aware planting calendars.
export type CropRegionKind = "climate" | "geographic";
export type Hemisphere = "north" | "south";
export type CropCalendarActivity = "sow_indoors" | "direct_sow" | "transplant" | "harvest" | "avoid";

export type CropRegion = {
  id: string;
  slug: string;
  name: string;
  kind: CropRegionKind;
  hemisphere: Hemisphere | null;
  sort_order: number;
  created_at: string;
};

export type CropCalendar = {
  id: string;
  crop_id: string;
  region_id: string;
  month: number;
  activity: CropCalendarActivity;
  created_at: string;
};

export type CommunityCropRegion = {
  id: string;
  community_id: string;
  name: string;
  base_region_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

// Community power: growing journals, regional tips, saved crops. Field shapes on
// the journal mirror the shamba.online farm app for future import.
export type CropGrowingJournal = {
  id: string;
  crop_id: string;
  community_id: string;
  user_id: string;
  variety: string | null;
  planted_on: string | null;
  harvested_on: string | null;
  climate: string | null;
  location: string | null;
  yield_kg: number | null;
  problems: string | null;
  solutions: string | null;
  weather: string | null;
  success_rating: number | null;
  photos: string[];
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type CropCommunityTip = {
  id: string;
  crop_id: string;
  community_id: string;
  created_by: string;
  region: string | null;
  body: string;
  approved: boolean;
  created_at: string;
  updated_at: string;
};

export type CropSave = {
  id: string;
  user_id: string;
  crop_id: string;
  community_id: string | null;
  created_at: string;
};

// Community propose-a-crop flow — members submit, staff approve → promoted into
// the global crops library.
export type CropProposalStatus = "pending" | "approved" | "rejected";

export type CropProposal = {
  id: string;
  community_id: string;
  created_by: string;
  common_name: string;
  scientific_name: string | null;
  family: string | null;
  category: string;
  difficulty: string | null;
  lifecycle: string | null;
  overview: string | null;
  preferred_climate: string | null;
  sun: string | null;
  water_need: string | null;
  edible_part: string | null;
  time_to_maturity_days: number | null;
  beginner_friendly: boolean;
  pollinator_friendly: boolean;
  nitrogen_fixer: boolean;
  drought_tolerant: boolean;
  organic_favourite: boolean;
  image_url: string | null;
  status: CropProposalStatus;
  reviewer_note: string | null;
  crop_id: string | null;
  created_at: string;
  updated_at: string;
};

// Community medicinal-use log — member-authored, staff-moderated, searchable by
// ailment. Traditional knowledge, not medical advice.
export type CropMedicinalUse = {
  id: string;
  crop_id: string;
  community_id: string;
  created_by: string;
  ailment: string;
  part_used: string | null;
  preparation: string | null;
  description: string | null;
  approved: boolean;
  created_at: string;
  updated_at: string;
};

// Opt-in sharing of a member's shamba.online farm on the "My Crops" page. When
// is_public, other members can browse this member's crops. farm_email is a
// server-only snapshot used to query the farm bridge — RLS keeps it to the
// owner's own row (see supabase/migrations/*_farm_shares_public_farms.sql).
export type FarmShare = {
  profile_id: string;
  is_public: boolean;
  farm_email: string | null;
  created_at: string;
  updated_at: string;
};

// Platform-wide legal documents, a one-row singleton (id = 1) edited by the
// super admin at /platform-admin and shown at /terms and /privacy. Content is
// sanitised HTML/Markdown rendered through <RichText>.
// A community creator's quote on the platform homepage (Platform admin →
// Homepage). See src/lib/creator-testimonials.ts.
export type CreatorTestimonial = { quote: string; name: string; role: string };

export type PlatformSettings = {
  id: number;
  terms: string | null;
  privacy: string | null;
  // Creator quotes for the homepage, in order (migration
  // platform_creator_testimonials). Empty = only member quotes are shown.
  creator_testimonials: CreatorTestimonial[];
  // Homepage photos picked in Platform admin → Homepage (migration
  // homepage_photo_settings). Null = chosen from the featured communities.
  hero_community_id: string | null;
  why_photo_url: string | null;
  closing_photo_url: string | null;
  updated_at: string;
};

// A message left through the public /contact form. Written only by the contact
// server action via the service-role client; readable by the super admin.
export type ContactMessage = {
  id: string;
  user_id: string | null;
  // Set when the message came from a community's own contact page; null for a
  // platform (marketing) /contact submission.
  community_id: string | null;
  name: string;
  email: string;
  message: string;
  handled: boolean;
  created_at: string;
};

// A staff reply to a contact-form message, written from the community inbox.
// See supabase/migrations/*_contact_message_replies.sql.
export type ContactMessageReply = {
  id: string;
  message_id: string;
  community_id: string | null;
  author_id: string | null;
  body: string;
  created_at: string;
};

// ---------------------------------------------------------------------------
// The Interactive Learning Timeline (homeschool communities today — see
// src/lib/timeline/availability.ts). Mirrors …_timeline_core.sql.
//
// The shape that matters: an event has NO date. A date is always a CLAIM, made
// by a source, with a method and a viewpoint behind it — because showing that
// sources disagree is the point of the feature, not a footnote to it.
// ---------------------------------------------------------------------------

// A source of a claim — a book, a paper, an excavation report, an oral
// tradition. Community-scoped and shared: one source can be cited by many
// claims across many events.
// A source attached to a date claim BEYOND the one that asserts it: the further
// evidence, the published criticism, the context. `relation` is a fact about
// what the source does to the claim, never a rating of the claim.
export type TimelineClaimSource = {
  id: string;
  claim_id: string;
  source_id: string;
  community_id: string;
  created_by: string;
  relation: "supports" | "disputes" | "context";
  note: string | null;
  sort_order: number;
  created_at: string;
};

export type TimelineSource = {
  id: string;
  community_id: string;
  created_by: string;
  title: string;
  author: string | null;
  publisher: string | null;
  work_title: string | null;
  reference: string | null;
  url: string | null;
  file_url: string | null;
  // TIMELINE_SOURCE_TYPES in src/lib/timeline/taxonomy.ts.
  source_type: string;
  notes: string | null;
  // WHEN THE SOURCE WAS MADE — a different fact from when the event it
  // describes happened, and kept apart from it on purpose. Astronomical year,
  // same representation as a claim's (see src/lib/timeline/time.ts).
  published_year: number | null;
  published_month: number | null;
  published_day: number | null;
  published_is_approximate: boolean;
  published_display: string;
  // When somebody last looked at it. A web page is not a fixed object — the
  // Wikipedia article cited today is not the one cited last year — so a
  // citation without an access date cannot be checked.
  accessed_on: string | null;
  // The passage the claim actually rests on, in the source's own words.
  quotation: string | null;
  // THE CITATION CHAIN. The source that cites this one: an academic book found
  // through a Wikipedia article points at that article. Wikipedia → book →
  // excavation report is the research habit this is here to teach.
  cited_by_source_id: string | null;
  created_at: string;
  updated_at: string;
};

// A lane in Compare mode — "Ancient Egypt", "China", "Science".
export type TimelineTrack = {
  id: string;
  community_id: string;
  created_by: string | null;
  name: string;
  slug: string;
  kind: "region" | "theme";
  color: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type TimelineEventStatus = "published" | "pending" | "rejected";

export type TimelineEvent = {
  id: string;
  community_id: string;
  created_by: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  // TIMELINE_CATEGORIES in src/lib/timeline/taxonomy.ts. Plain text, so a
  // community can file something under a word we didn't think of.
  category: string;
  subcategory: string | null;
  // What KIND of record this is (TIMELINE_EVENT_TYPES) — historical event,
  // scientific model, religious account, planned future event. Describes the
  // claim, never rates it, and nothing sets it automatically. Null = unstated.
  event_type: string | null;
  event_type_note: string | null;
  tags: string[];
  location_name: string | null;
  lat: number | null;
  lng: number | null;
  image_url: string | null;
  // `kind` is the MEDIA TYPE — image, video. `shows` is what the picture is a
  // picture OF, from MEDIA_KINDS: a photograph of the evidence, a map, a
  // nineteenth-century painting of the tradition. The second is the one that
  // stops a dramatic illustration being read as a record of the event.
  // `credit` is who made the picture and under what terms. It is kept apart
  // from `caption` because the caption is also the alt text, and a licence
  // read aloud with the URL spelled out is not a description of a photograph.
  media: { url: string; caption?: string; credit?: string; kind?: string; shows?: string }[];
  people: string[];
  civilisations: string[];
  // WHAT THE STORY CONTAINS — NARRATIVE_MOTIFS keys, for comparing traditions
  // that share no dates. Recorded only where the cited source contains the
  // motif: an absent one means "not found in the source", never "absent from
  // the tradition". A grid filled in from memory would invent the parallels it
  // exists to test.
  motifs: string[];
  // HOW PROMINENT WHEN ZOOMED OUT — 1 landmark, 2 notable, 3 detail, null for
  // "score it from what it has". Semantic zoom shows the most prominent records
  // that fit. See src/lib/timeline/prominence.ts and
  // 20261001220248_timeline_event_prominence.sql.
  prominence: 1 | 2 | 3 | null;
  // Members contribute as 'pending' and staff approve — the same moderation
  // pattern business claims and crop proposals use. RLS forces it; this is not
  // merely a default.
  status: TimelineEventStatus;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
};

// WHAT KIND OF PERIODISATION A PERIOD IS — the single most useful thing to know
// about one, and the thing a timeline normally hides. See PERIOD_TYPES in
// src/lib/timeline/taxonomy.ts. Stored as plain text there and here for the
// same reason category is: a community may need a word we didn't think of.
export type TimelinePeriodType = "formal_scientific" | "archaeological" | "historical" | "educational";

// A NAMED STRETCH OF TIME — Mesozoic, Bronze Age, Middle Palaeolithic.
//
// Deliberately has no start_year and no end_year. A period with its own date
// columns becomes a period with an ANSWER, and the boundary claims underneath
// it become decoration on a number the UI already trusts. Its boundaries are
// rows in timeline_date_claims carrying period_id, one per region or discipline
// that places them differently, and the band's extent is computed from them.
export type TimelinePeriod = {
  id: string;
  community_id: string;
  created_by: string;
  slug: string;
  name: string;
  // "Age of Dinosaurs" is the Mesozoic under another name, not a second period.
  // Searched alongside the name; shown beside it on the card.
  aliases: string[];
  summary: string;
  description: string;
  period_type: string;
  // Whose framework this is — "Mainstream palaeontology and geology". The point
  // of the column: a description of the Mesozoic is a reading of the fossil
  // record BY a discipline, and naming the discipline is the difference between
  // reporting a consensus and asserting a fact.
  framework: string | null;
  // The three questions the card answers separately, because collapsing them is
  // how a reconstruction turns into a fact: what makes this period this period,
  // what has actually been dug up or measured, and what that is taken to mean.
  defining_criteria: string | null;
  evidence: string | null;
  interpretation: string | null;
  // Set only for a period that IS regional. A period whose BOUNDARIES merely
  // differ by region is one period with regional boundary claims.
  region: string | null;
  // Orders what semantic zoom has already chosen. Not a visibility switch and
  // not a ranking of importance.
  display_priority: number;
  // PICTURES, THE SAME TWO COLUMNS EVENTS USE. Deliberately the same names, so
  // the copy-into-storage path, the credit resolver, the picture check and the
  // media renderer all work on a period without a second implementation.
  //
  // A period picture carries a risk an event picture does not: a photograph of
  // one bronze object printed across a band covering two thousand years and
  // several continents reads as a portrait of the whole span. Nothing in the
  // type can stop that — `shows` and the caption are what do.
  image_url: string | null;
  media: { url: string; caption?: string; credit?: string; kind?: string; shows?: string }[];
  status: TimelineEventStatus;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
};

// An edge between two periods. 'contains' is hierarchy — Mesozoic contains
// Jurassic; 'related' is a pointer worth following. An edge table rather than a
// parent_id because geological, archaeological and historical periodisations
// overlap without nesting inside one another, and a single parent pointer would
// have forced a winner.
export type TimelinePeriodLink = {
  community_id: string;
  from_period_id: string;
  to_period_id: string;
  relation: "contains" | "related";
  created_at: string;
};

// WHEN A SOURCE SAYS IT HAPPENED. An event may have any number of these, and
// two of them disagreeing is data, not an error.
//
// Also what a PERIOD BOUNDARY is: exactly one of event_id and period_id is set.
// The Iron Age starting c. 1200 BCE in the Near East and c. 800 BCE in Britain
// is two rows here, not two periods — which is the whole reason boundaries were
// not given their own table.
export type TimelineDateClaim = {
  id: string;
  event_id: string | null;
  period_id: string | null;
  community_id: string;
  created_by: string;
  source_id: string | null;
  // Astronomical year: 1 CE = 1, 1 BCE = 0, 2 BCE = -1, Big Bang ≈ -1.38e10.
  //
  // NULL MEANS THE CLAIM ASSERTS NO POSITION — the Steady State universe has no
  // finite beginning, a kalpa is a length that starts nowhere. Not a gap in the
  // record: a claim about time that is not a claim about a moment. The database
  // permits it only for the positionless temporal_claim_types.
  start_year: number | null;
  start_month: number | null;
  start_day: number | null;
  // Set for a span ("2600–2500 BCE"); null for a point claim.
  end_year: number | null;
  end_month: number | null;
  end_day: number | null;
  // Generated columns — year+month+day folded into the number the axis draws
  // against, and the era the year implies. Read-only: Postgres computes them.
  // Null exactly when start_year is: a claim with no position is not drawn on
  // the axis and is not returned by the window query, which is the correct
  // behaviour rather than a limitation.
  start_position: number | null;
  end_position: number | null;
  start_era: "BCE" | "CE" | null;
  end_era: "BCE" | "CE" | null;
  // PRECISION AS THE SOURCE GAVE IT. date_precision is the UNIT it counted in
  // (a DATE_UNITS key in src/lib/timeline/time.ts) and precision_decimals is
  // how many places it gave in that unit — so "66.043 million years ago" is
  // ('million_years', 3) and stays three places, while "c. 300,000 years ago"
  // is ('thousand_years', 0) and never acquires one. Neither is ever inferred
  // from how old the thing is.
  date_precision: string;
  precision_decimals: number;
  is_approximate: boolean;
  // WHICH REGION THIS CLAIM DESCRIBES — "Near East", "Britain", "West Africa".
  // Null when it isn't regional, which is every claim on an ordinary event.
  region: string | null;
  // THIS SPAN HAS NO END: it runs to the present. A flag rather than
  // end_year = this year, which would be a boundary nobody claimed.
  is_ongoing: boolean;
  // WHEN THE SEEDED-DATASET REFRESH LAST RECONCILED THIS CLAIM. Its real job is
  // to appear in the revision the trigger writes, which is how the refresh's own
  // edits are told apart from a person's — see the migration. Null = never.
  seed_synced_at: string | null;
  // SOURCE-STATED TOLERANCE, IN YEARS. "13.799 ± 0.021 Ga" stores 21,000,000
  // in both. A different fact from end_year, which is a proposed RANGE: a
  // tolerance is one moment measured with an error bar, a range is "somewhere
  // in here". Asymmetric because some sources publish +x / −y.
  uncertainty_plus: number | null;
  uncertainty_minus: number | null;
  // THE SOURCE'S OWN WORDS — "c. 2560 BCE", "10 AH", "the third year of the
  // reign of Darius". Verbatim, never derived, never overwritten by
  // normalisation, so a calendar-conversion feature can be added later without
  // the input having been thrown away. Blank = the source gave nothing to quote.
  original_date_text: string;
  dating_method: string | null;
  chronology: string | null;
  // WHAT KIND OF CLAIM ABOUT TIME THIS IS — a TEMPORAL_CLAIM_TYPES key in
  // src/lib/timeline/taxonomy.ts. The difference between a date somebody
  // measured, a date somebody calculated from genealogies, and an assertion
  // that there is no first moment at all. Null on every claim written before
  // the column existed, which correctly means "nobody has said".
  temporal_claim_type: string | null;
  // WHICH PROPOSITION this date is a date FOR. Two claims on one record are not
  // necessarily rival answers to one question — "the expansion of the
  // observable universe" and "the creation of the world" are different
  // subjects that happen to share a record. Null = it dates the record itself.
  what_is_dated: string | null;
  // HOW THE SOURCE EXPRESSED THE DATE — a DATE_CONVENTIONS key. Storage is
  // always an astronomical year; this keeps the frame it came out of, because
  // "14,600 years ago" and "14,600 BCE" differ by 1,950 years and nothing else
  // in the row records which was meant. Null = not recorded.
  date_convention: string | null;
  // What "ago" counts back from: 1950 for a scientific before-present figure,
  // the year of writing for a source that means ago from itself. Null for a
  // calendar date, which counts from nothing.
  convention_reference_year: number | null;
  // A LENGTH OF TIME WITH NO POSITION, in years — 4,320,000 for a mahayuga.
  // Not a range: end_year is the far end of something that starts at
  // start_year, and a row may not carry both.
  duration_years: number | null;
  // What "Why this date?" leads with. With confidence ratings removed, this is
  // the field carrying the educational weight.
  evidence: string | null;
  notes: string | null;
  // EVIDENCE_STRENGTHS key (well_established … discredited): where scientific
  // opinion stands on this claim. A label a researcher assigns, never a score.
  // Optional on the type because claims created before the column existed are
  // read through selects that may not name it. Null = not stated.
  evidence_strength?: string | null;
  // EVIDENCE_KINDS key: fossil, genetic, archaeological, geological,
  // oral_religious. Null = not stated.
  evidence_kind?: string | null;
  created_at: string;
  updated_at: string;
};

// STRUCTURED DETAIL FOR A RECORD — a species profile, a fossil discovery, a
// milestone. One row per event at most, kept off timeline_events so the strip
// never pays for it. Never holds dates. See HumanOriginsProfile in
// src/lib/timeline/human-origins/profile.ts for the shape of `data`.
export type TimelineEventProfile = {
  event_id: string;
  community_id: string;
  created_by: string;
  kind: "species" | "specimen" | "discovery" | "milestone" | "migration";
  data: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

// One recorded change to an event or one of its date claims. Written only by
// the database triggers in …_timeline_v1_hardening.sql, so an edit cannot reach
// the row without reaching the record of the edit. Readable by staff.
export type TimelineRevision = {
  id: string;
  community_id: string;
  // Exactly one of these two identifies what was changed — an event and its
  // date claims, or a period and its boundary claims.
  event_id: string | null;
  period_id: string | null;
  // Set when the change was to a claim rather than to the event itself.
  // Deliberately not a foreign key — a claim's deletion is exactly when its
  // history matters most.
  claim_id: string | null;
  entity: "event" | "claim" | "period";
  action: "created" | "updated" | "deleted";
  // Null when the write came from a service-role job rather than a person.
  actor_id: string | null;
  // { "<column>": { "from": <old>, "to": <new> } } for the columns that changed.
  changes: Record<string, { from: unknown; to: unknown }>;
  created_at: string;
};

// AN ASSERTED RELATIONSHIP BETWEEN TWO RECORDS.
//
// Carries a source and a viewpoint because a relationship is a claim somebody
// makes, not a fact the database knows: "Mu is Lemuria" is something particular
// writers said, and an unattributed edge would state it as though it were
// settled. Stored once, from → to; the UI inverts the wording when showing it
// on the other record.
/**
 * A located piece of surviving evidence. The addressable unit of the
 * interpretive chain — see the migration header and SeedPassage.
 */
export type TimelineTextPassage = {
  id: string;
  event_id: string;
  community_id: string;
  created_by: string;
  /** The edition this passage is located in, which is not the object itself. */
  source_id: string | null;
  /** A heading for a reader. Never a summary — the content lives in the layers. */
  label: string;
  /** Page and line, utterance number, register. What makes the passage checkable. */
  reference: string | null;
  /** The physical thing, kept apart from the book about it. */
  object_name: string | null;
  holding_institution: string | null;
  accession_number: string | null;
  notes: string | null;
  sort_order: number;
  created_at: string;
  // THE TEXT ARCHIVE (20261016225210). Null on passages written before it.
  work_id: string | null;
  version_id: string | null;
  parent_id: string | null;
  /** Permanent ID, e.g. 'greek.tim.24e'. Unique per community. */
  passage_key: string | null;
  /** A TEXT_DIVISION_KINDS key in src/lib/timeline/texts/taxonomy.ts. */
  division_kind: string | null;
  /** Reading order within the work. */
  ordinal: number | null;
  summary: string | null;
  /** A PASSAGE_VERIFICATION_STATUSES key. */
  verification_status: string;
  content_hash: string | null;
};

/**
 * One act of rendering, by one named party. Three translations of a passage
 * are three rows, because the difference between them is the finding.
 */
/**
 * A CLAIM, AND THE ROUTE IT TOOK TO GET HERE.
 *
 * timeline_text_passages runs downwards, from a statement to the object under
 * it. This runs forwards, through the people who repeated a claim. It exists
 * for claims where true-or-false is the wrong question — and the verdict
 * vocabulary therefore has six values and no boolean.
 */
export type TimelineClaimGenealogy = {
  id: string;
  event_id: string;
  community_id: string;
  created_by: string;
  /** The claim in the words people actually use, not a tidied version. */
  claim: string;
  /** A CLAIM_VERDICTS key in src/lib/timeline/taxonomy.ts. Never a boolean. */
  verdict: string;
  /** Why that verdict, and — as important — what it does NOT say. */
  verdict_evidence: string;
  /** Required: a verdict nobody can state the conditions for overturning is an opinion. */
  what_would_change_this: string;
  notes: string | null;
  sort_order: number;
  created_at: string;
};

/**
 * ONE LINK: one party, at one remove, saying one thing.
 *
 * `says` is what THIS link states, not what the link after it reports it as
 * stating. `adds` is what it contributed that its predecessor did not contain,
 * and is the column the table exists for.
 */
export type TimelineGenealogyLink = {
  id: string;
  genealogy_id: string;
  community_id: string;
  created_by: string;
  /** Null for a link with no bibliographic record here — a film, a meme. */
  source_id: string | null;
  /** A GENEALOGY_STAGES key: how far from the evidence this link stands. */
  stage: string;
  who: string;
  /** Null for an ancient object, or a stage spanning decades. */
  year: number | null;
  reference: string | null;
  /** Null where nobody has opened it — which is common for the links that
   *  matter most, and then says_absent_reason must say so. The database
   *  enforces the pair. */
  says: string | null;
  says_absent_reason: string | null;
  /** What this link ADDED that the one before it did not contain. */
  adds: string | null;
  /** A CITATION_STATUSES key. 'broken' means everything after it rests on nothing. */
  citation_status: string | null;
  notes: string | null;
  sort_order: number;
  created_at: string;
};

export type TimelineTextLayer = {
  id: string;
  passage_id: string;
  community_id: string;
  created_by: string;
  /** WHO MADE THIS RENDERING — not which edition the passage is published in. */
  source_id: string | null;
  /** An EVIDENCE_LAYERS key in src/lib/timeline/taxonomy.ts. */
  layer: string;
  /** Null where the text cannot be reproduced — a translation still in
   *  copyright is a citation with no text, and then content_absent_reason
   *  must say so. The database enforces the pair. */
  content: string | null;
  content_absent_reason: string | null;
  /** Two fields: "Egyptian" does not say whether this is hieratic, a
   *  hieroglyphic transcription of it, or consonants in Latin letters. */
  language: string | null;
  script: string | null;
  /** A CLAIM_VIEWPOINTS key. Set on an interpretation, unset on a transliteration. */
  viewpoint: string | null;
  evidence: string;
  notes: string | null;
  sort_order: number;
  created_at: string;
  /** Set on layers an archive import wrote, so a re-import updates them in place. */
  import_key: string | null;
  /** A LAYER_LICENCES key. */
  licence: string | null;
};

// ---------------------------------------------------------------------------
// THE TEXT ARCHIVE (migration 20261016225210). See src/lib/timeline/texts/.
// ---------------------------------------------------------------------------

export type TimelineTextWork = {
  id: string;
  community_id: string;
  created_by: string;
  event_id: string | null;
  work_key: string;
  title: string;
  alternative_titles: string[];
  corpus_group: string;
  tradition_class: string;
  civilisation: string | null;
  geographical_origin: string | null;
  original_language: string | null;
  attribution: string | null;
  attribution_note: string | null;
  summary: string | null;
  reference_edition: string | null;
  expected_units: number | null;
  unit_label: string | null;
  inventory_basis: string | null;
  inventory_verified: boolean;
  completeness_status: string;
  copyright_summary: string | null;
  research_sources: string | null;
  notes: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type TimelineTextVersion = {
  id: string;
  community_id: string;
  created_by: string;
  work_id: string;
  version_key: string;
  label: string;
  language: string | null;
  description: string | null;
  sort_order: number;
  created_at: string;
};

export type TimelineTextManuscript = {
  id: string;
  community_id: string;
  created_by: string;
  work_id: string | null;
  manuscript_key: string;
  siglum: string | null;
  name: string;
  object_kind: string | null;
  holding_institution: string | null;
  accession_number: string | null;
  findspot: string | null;
  start_year: number | null;
  end_year: number | null;
  date_precision: string | null;
  is_approximate: boolean;
  original_date_text: string | null;
  dating_evidence: string | null;
  catalogue_url: string | null;
  source_id: string | null;
  notes: string | null;
  sort_order: number;
  created_at: string;
};

export type TimelinePassageWitness = {
  id: string;
  community_id: string;
  created_by: string;
  passage_id: string;
  manuscript_id: string;
  locus: string | null;
  variant_note: string | null;
  sort_order: number;
  created_at: string;
};

export type TimelinePassageDate = {
  id: string;
  community_id: string;
  created_by: string;
  passage_id: string;
  import_key: string | null;
  /** A PASSAGE_DATE_ROLES key. */
  date_role: string;
  start_year: number | null;
  end_year: number | null;
  date_precision: string;
  is_approximate: boolean;
  original_date_text: string;
  evidence: string;
  source_id: string | null;
  created_at: string;
};

export type TimelinePassageImage = {
  id: string;
  community_id: string;
  created_by: string;
  passage_id: string | null;
  manuscript_id: string | null;
  work_id: string | null;
  import_key: string;
  url: string;
  source_page_url: string | null;
  institution: string | null;
  accession_number: string | null;
  object_date: string | null;
  image_date: string | null;
  caption: string;
  creator: string | null;
  credit: string | null;
  licence: string | null;
  licence_status: string;
  shows: string;
  identification_status: string;
  what_is_unverified: string | null;
  verification_status: string;
  duplicate_of: string | null;
  sort_order: number;
  created_at: string;
};

export type TimelinePassageLink = {
  id: string;
  community_id: string;
  created_by: string;
  import_key: string;
  from_passage_key: string;
  to_passage_key: string;
  /** A PASSAGE_CONNECTION_CLASSES key. */
  connection_class: string;
  similarities: string;
  differences: string;
  wording_comparable: string;
  meaning_comparable: string;
  transmission_evidence: string;
  earlier_note: string | null;
  common_source_note: string | null;
  contradiction_note: string | null;
  scholarly_view: string | null;
  alternative_view: string | null;
  source_id: string | null;
  review_status: string;
  created_at: string;
};

export type TimelineTheme = {
  id: string;
  community_id: string;
  created_by: string;
  theme_key: string;
  label: string;
  description: string | null;
  sort_order: number;
  created_at: string;
};

export type TimelinePassageTheme = {
  id: string;
  community_id: string;
  created_by: string;
  passage_id: string;
  theme_id: string;
  note: string;
  created_at: string;
};

export type TimelineTextImportRun = {
  id: string;
  community_id: string;
  created_by: string;
  work_key: string;
  file_hash: string;
  status: string;
  cursor: number;
  total: number;
  inserted: number;
  updated: number;
  unchanged: number;
  rejected: number;
  errors: unknown[];
  started_at: string;
  finished_at: string | null;
};

export type TimelineMeasurementClaim = {
  id: string;
  event_id: string;
  source_id: string | null;
  /** What quantity this row reports. Standing height, mounted skeleton and a
   *  curvature-corrected estimate are different things, not rival estimates. */
  what_is_measured: string;
  /** Null where a report survives with no figure in it — legitimate, and then
   *  value_absent_reason must say why. The database enforces the pair. */
  value_cm: number | null;
  value_absent_reason: string | null;
  /** What the source said, before anyone converted it. */
  original_value_text: string;
  value_low_cm: number | null;
  value_high_cm: number | null;
  /** A MEASUREMENT_KINDS key in src/lib/timeline/taxonomy.ts. */
  measurement_kind: string;
  /** A MEASUREMENT_METHODS key. */
  measurement_method: string;
  /** An EVIDENCE_STATUSES key. */
  evidence_status: string;
  /** Was the body or the remains actually put against a rule by somebody whose
   *  account we have? Separates most of the evidence here from most of the noise. */
  directly_measured: boolean;
  measured_on: string | null;
  measured_by: string | null;
  evidence: string;
  notes: string | null;
  created_at: string;
};

export type TimelineEventLink = {
  id: string;
  community_id: string;
  created_by: string;
  from_event_id: string;
  to_event_id: string;
  /** An EVENT_RELATIONS key in src/lib/timeline/taxonomy.ts. */
  relation: string;
  /** Whose framework this relationship belongs to — the CLAIM_VIEWPOINTS vocabulary. */
  viewpoint: string | null;
  source_id: string | null;
  note: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type TimelineEventTrack = {
  event_id: string;
  track_id: string;
  community_id: string;
  created_at: string;
};


// --- Guided Journey spaces ("Adopt a Beginner") ------------------------------
// See supabase/migrations/20261008191453_guided_journey_tables.sql and
// src/lib/guided-journey/. One reusable space type: everything that makes a
// space about gardening, sailing or cooking lives in its config, not in code.
export type GuidedJourneySpace = {
  space_id: string;
  preset_key: string;
  // Partial overrides of the preset; validated by parseConfigOverrides.
  config: Record<string, unknown>;
  accepting_mentors: boolean;
  accepting_beginners: boolean;
  created_at: string;
  updated_at: string;
};

export type JourneyMilestoneSeed = { title: string; description?: string | null };

export type JourneyTemplate = {
  id: string;
  space_id: string;
  title: string;
  subject: string | null;
  summary: string | null;
  cover_image_url: string | null;
  duration_label: string | null;
  expected_weeks: number | null;
  milestones: JourneyMilestoneSeed[];
  is_active: boolean;
  sort_order: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type JourneyHelpMode = "online" | "local" | "either";
export type MentorLevel = "experienced" | "community" | "first_harvest";

export type JourneyMentorProfile = {
  id: string;
  space_id: string;
  user_id: string;
  level: MentorLevel;
  is_verified: boolean;
  verified_note: string | null;
  experience: string[];
  preferred_topics: string[];
  country: string | null;
  region: string | null;
  climate: string | null;
  years_experience: number | null;
  languages: string[];
  help_mode: JourneyHelpMode;
  capacity: number;
  group_mentoring: boolean;
  availability: string | null;
  intro: string | null;
  photos: string[];
  is_paused: boolean;
  status: "active" | "suspended";
  adult_confirmed_at: string;
  created_at: string;
  updated_at: string;
};

export type JourneyBeginnerProfile = {
  id: string;
  space_id: string;
  user_id: string;
  country: string | null;
  region: string | null;
  approx_location: string | null;
  setting: string[];
  interests: string[];
  experience: string | null;
  help_mode: JourneyHelpMode;
  languages: string[];
  space_photo_url: string | null;
  notes: string | null;
  // Opt-in to the waiting list mentors and staff see (and can offer from).
  listed_for_offers: boolean;
  adult_confirmed_at: string;
  created_at: string;
  updated_at: string;
};

export type MentorshipRequestStatus = "pending" | "accepted" | "declined" | "withdrawn";

export type MentorshipRequest = {
  id: string;
  space_id: string;
  beginner_id: string;
  mentor_id: string;
  template_id: string | null;
  requested_journey_id: string | null;
  // Who started it: a beginner asking, or a mentor offering. The other
  // person is always the one who accepts or declines.
  initiated_by: "beginner" | "mentor";
  message: string | null;
  status: MentorshipRequestStatus;
  response_message: string | null;
  journey_id: string | null;
  created_at: string;
  responded_at: string | null;
};

export type JourneyStatus = "active" | "completed" | "ended";

export type Journey = {
  id: string;
  space_id: string;
  template_id: string | null;
  mentor_id: string;
  title: string;
  subject: string | null;
  cover_image_url: string | null;
  duration_label: string | null;
  expected_weeks: number | null;
  update_frequency: string;
  is_group: boolean;
  max_beginners: number | null;
  status: JourneyStatus;
  mentor_acknowledgement: string | null;
  started_at: string;
  completed_at: string | null;
  ended_at: string | null;
  ended_by: string | null;
  end_reason: string | null;
  created_at: string;
  updated_at: string;
};

export type JourneyParticipant = {
  id: string;
  journey_id: string;
  user_id: string;
  role: "mentor" | "beginner";
  joined_at: string;
  left_at: string | null;
  in_person_ok: boolean;
  reflection: string | null;
};

export type JourneyMilestone = {
  id: string;
  journey_id: string;
  position: number;
  title: string;
  description: string | null;
  status: "pending" | "done";
  completed_at: string | null;
  completed_by: string | null;
  created_at: string;
};

export type JourneyUpdate = {
  id: string;
  journey_id: string;
  author_id: string;
  parent_id: string | null;
  body: string | null;
  question: string | null;
  problems: string | null;
  milestone_id: string | null;
  photos: string[];
  is_hidden: boolean;
  created_at: string;
  edited_at: string | null;
};

export type JourneyStoryStatus = "draft" | "published" | "hidden";

export type JourneyStory = {
  id: string;
  journey_id: string;
  space_id: string;
  author_id: string;
  mentor_id: string | null;
  title: string;
  subject: string | null;
  region: string | null;
  climate: string | null;
  method: string | null;
  conditions: string | null;
  problems: string | null;
  solutions: string | null;
  lessons: string | null;
  results: string | null;
  before_photo_url: string | null;
  after_photo_url: string | null;
  photos: string[];
  duration_weeks: number | null;
  show_mentor: boolean;
  mentor_acknowledgement: string | null;
  status: JourneyStoryStatus;
  hidden_reason: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type JourneyReportReason = "harassment" | "unsafe" | "inappropriate" | "spam" | "misleading_advice" | "other";

export type JourneyReport = {
  id: string;
  space_id: string;
  reporter_id: string;
  reported_user_id: string | null;
  journey_id: string | null;
  update_id: string | null;
  story_id: string | null;
  reason: JourneyReportReason;
  details: string | null;
  status: "open" | "resolved" | "dismissed";
  staff_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
};

// The True Calendar's research tables (true_calendar_research migration). Row
// shapes come from the import schemas in src/lib/true-calendar/research/model.ts.
type CalendarResearchTable<R> = {
  Row: TC.Stored<R>;
  Insert: Partial<TC.Stored<R>> & { key: string };
  Update: Partial<TC.Stored<R>>;
  Relationships: [];
};


// ---------------------------------------------------------------------------
// The Rewriting of History (migration 20261219234313_rewriting_of_history.sql).
// Keys are the vocabularies in src/lib/timeline/rewriting-history/taxonomy.ts.
// ---------------------------------------------------------------------------

export type HistoryStatus = "published" | "pending" | "rejected";

export type TimelineHistorySubject = {
  id: string;
  community_id: string;
  slug: string;
  title: string;
  summary: string;
  region: string | null;
  civilisations: string[];
  categories: string[];
  patterns: string[];
  hero_image: { url: string; caption: string; credit: string; sourceUrl: string } | null;
  taught: string | null;
  taught_source_id: string | null;
  earliest_records: string | null;
  evidence_shows: string | null;
  what_changed: string | null;
  why_it_mattered: string | null;
  status: HistoryStatus;
  origin: "seed" | "member";
  created_by: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type TimelineHistorySubjectEvent = {
  id: string;
  subject_id: string;
  event_id: string;
  stage: string;
  position: number;
  note: string;
  patterns: string[];
  created_at: string;
};

export type TimelineHistoryNarrative = {
  id: string;
  subject_id: string;
  seed_key: string | null;
  kind: string;
  title: string;
  summary: string;
  author: string | null;
  institution: string | null;
  published_display: string | null;
  published_year: number | null;
  original_language: string | null;
  context: string | null;
  primary_evidence: string | null;
  supporting_evidence: string | null;
  contradictory_evidence: string | null;
  limitations: string | null;
  evidence_class: string;
  position: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type TimelineHistoryClaim = {
  id: string;
  subject_id: string;
  event_id: string | null;
  seed_key: string | null;
  statement: string;
  claim_kind: string;
  evidence_class: string;
  reasoning: string;
  contradicting: string | null;
  what_would_change: string | null;
  position: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type TimelineHistoryActor = {
  id: string;
  community_id: string;
  slug: string;
  name: string;
  actor_type: string;
  active_display: string | null;
  country: string | null;
  description: string;
  status: HistoryStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type TimelineHistoryActorRole = {
  id: string;
  actor_id: string;
  subject_id: string;
  event_id: string | null;
  seed_key: string | null;
  role: string;
  note: string;
  evidence_class: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type TimelineHistoryDepiction = {
  id: string;
  subject_id: string;
  seed_key: string | null;
  depicts: string;
  kind: string;
  image_url: string;
  original_url: string | null;
  caption: string;
  credit: string | null;
  created_display: string;
  created_year: number | null;
  subject_display: string | null;
  subject_year: number | null;
  artist: string | null;
  commissioner: string | null;
  country: string | null;
  institution: string | null;
  source_url: string | null;
  licence: string | null;
  material: string | null;
  restoration: string | null;
  colours: string;
  timing: string;
  modern_interpretation: boolean;
  ai_involved: string;
  identification_status: string;
  cautions: string[];
  position: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type TimelineHistoryCitation = {
  id: string;
  community_id: string;
  source_id: string;
  narrative_id: string | null;
  claim_id: string | null;
  actor_role_id: string | null;
  depiction_id: string | null;
  relation: "supports" | "disputes" | "context";
  reference: string | null;
  note: string;
  created_at: string;
};

export type TimelineHistoryQuestion = {
  id: string;
  subject_id: string;
  seed_key: string | null;
  question: string;
  why_open: string;
  published: boolean;
  position: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type TimelineHistorySubjectLink = {
  id: string;
  from_subject_id: string;
  to_subject_id: string;
  relation: "documented_relationship" | "comparable_pattern";
  pattern: string | null;
  note: string;
  source_id: string | null;
  created_at: string;
};

export type TimelineHistorySubmission = {
  id: string;
  community_id: string;
  subject_id: string | null;
  kind: string;
  title: string;
  body: string;
  source_citation: string | null;
  source_url: string | null;
  is_unsourced_question: boolean;
  status: "pending" | "approved" | "rejected";
  review_note: string | null;
  created_by: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type TimelineHistorySave = {
  user_id: string;
  community_id: string;
  subject_id: string;
  collection: string;
  note: string;
  created_at: string;
};

export type TimelineHistoryRevision = {
  id: string;
  community_id: string | null;
  entity: string;
  row_id: string | null;
  action: "updated" | "deleted";
  actor_id: string | null;
  old_row: Record<string, unknown> | null;
  new_row: Record<string, unknown> | null;
  created_at: string;
};

type FKey<Col extends string, Referenced extends string> = {
  foreignKeyName: string;
  columns: [Col];
  isOneToOne: boolean;
  referencedRelation: Referenced;
  referencedColumns: ["id"];
};

type NoRel = { Relationships: [] };

// Only the foreign keys actually embedded via `.select("foo:bar_id (*)")`
// in src/lib/data/*.ts need an entry here — the select-query-parser used by
// @supabase/postgrest-js needs them to type embedded resource selects.
export type Database = {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Partial<Profile> & { id: string }; Update: Partial<Profile> } & NoRel;
      member_activity_days: {
        Row: MemberActivityDay;
        Insert: Partial<MemberActivityDay> & { user_id: string };
        Update: Partial<MemberActivityDay>;
        Relationships: [FKey<"user_id", "profiles">, FKey<"community_id", "communities">];
      };
      auth_events: {
        Row: AuthEvent;
        Insert: Partial<AuthEvent> & { event_type: AuthEventType };
        Update: Partial<AuthEvent>;
        Relationships: [FKey<"user_id", "profiles">, FKey<"community_id", "communities">];
      };
      communities: {
        Row: Community;
        // is_public is a generated column (derived from privacy) — omitted
        // here so TypeScript itself rejects any attempt to set it directly,
        // not just convention.
        Insert: Partial<Omit<Community, "is_public">> & { name: string; slug: string; owner_id: string };
        Update: Partial<Omit<Community, "is_public">>;
      } & NoRel;
      community_memberships: {
        Row: CommunityMembership;
        Insert: Partial<CommunityMembership> & { user_id: string; community_id: string };
        Update: Partial<CommunityMembership>;
        Relationships: [FKey<"community_id", "communities">, FKey<"user_id", "profiles">];
      };
      spaces: { Row: Space; Insert: Partial<Space> & { community_id: string; name: string; slug: string }; Update: Partial<Space> } & NoRel;
      space_subscriptions: {
        Row: SpaceSubscription;
        Insert: Partial<SpaceSubscription> & { space_id: string; community_id: string; user_id: string };
        Update: Partial<SpaceSubscription>;
        Relationships: [FKey<"space_id", "spaces">, FKey<"community_id", "communities">, FKey<"user_id", "profiles">];
      };
      community_tiers: {
        Row: CommunityTier;
        Insert: Partial<CommunityTier> & { community_id: string; name: string };
        Update: Partial<CommunityTier>;
        Relationships: [FKey<"community_id", "communities">];
      };
      course_live_rooms: {
        Row: CourseLiveRoom;
        Insert: Partial<CourseLiveRoom> & { room_name: string; lesson_id: string };
        Update: Partial<CourseLiveRoom>;
        Relationships: [FKey<"lesson_id", "course_lessons">];
      };
      course_lesson_recordings: {
        Row: CourseLessonRecording;
        Insert: Partial<CourseLessonRecording> & {
          lesson_id: string;
          course_id: string;
          community_id: string;
          idempotency_key: string;
        };
        Update: Partial<CourseLessonRecording>;
        Relationships: [FKey<"lesson_id", "course_lessons">, FKey<"course_id", "courses">];
      };
      tier_courses: {
        Row: TierCourse;
        Insert: Partial<TierCourse> & { tier_id: string; course_id: string; community_id: string };
        Update: Partial<TierCourse>;
        Relationships: [FKey<"tier_id", "community_tiers">, FKey<"course_id", "courses">];
      };
      tier_spaces: {
        Row: TierSpace;
        Insert: Partial<TierSpace> & { tier_id: string; space_id: string };
        Update: Partial<TierSpace>;
        Relationships: [FKey<"tier_id", "community_tiers">, FKey<"space_id", "spaces">];
      };
      tier_subscriptions: {
        Row: TierSubscription;
        Insert: Partial<TierSubscription> & { tier_id: string; community_id: string; user_id: string };
        Update: Partial<TierSubscription>;
        Relationships: [FKey<"tier_id", "community_tiers">, FKey<"community_id", "communities">, FKey<"user_id", "profiles">];
      };
      platform_plans: {
        Row: PlatformPlan;
        Insert: Partial<PlatformPlan> & { slug: string; name: string };
        Update: Partial<PlatformPlan>;
      } & NoRel;
      platform_settings: {
        Row: PlatformSettings;
        Insert: Partial<PlatformSettings>;
        Update: Partial<PlatformSettings>;
      } & NoRel;
      contact_messages: {
        Row: ContactMessage;
        Insert: Partial<ContactMessage> & { name: string; email: string; message: string };
        Update: Partial<ContactMessage>;
        Relationships: [FKey<"user_id", "profiles">];
      };
      contact_message_replies: {
        Row: ContactMessageReply;
        Insert: Partial<ContactMessageReply> & { message_id: string; body: string };
        Update: Partial<ContactMessageReply>;
        Relationships: [FKey<"message_id", "contact_messages">, FKey<"author_id", "profiles">];
      };
      feature_packs: {
        Row: FeaturePack;
        Insert: Partial<FeaturePack> & { slug: string; name: string };
        Update: Partial<FeaturePack>;
      } & NoRel;
      community_feature_addons: {
        Row: CommunityFeatureAddon;
        Insert: Partial<CommunityFeatureAddon> & { community_id: string; pack_id: string };
        Update: Partial<CommunityFeatureAddon>;
        Relationships: [FKey<"community_id", "communities">, FKey<"pack_id", "feature_packs">];
      };
      posts: {
        Row: Post;
        Insert: Partial<Post> & { community_id: string; space_id: string; author_id: string; title: string };
        Update: Partial<Post>;
        Relationships: [FKey<"author_id", "profiles">, FKey<"space_id", "spaces">];
      };
      comments: {
        Row: Comment;
        Insert: Partial<Comment> & { post_id: string; author_id: string; body: string };
        Update: Partial<Comment>;
        Relationships: [FKey<"author_id", "profiles">, FKey<"post_id", "posts">];
      };
      post_reactions: {
        Row: PostReaction;
        Insert: Partial<PostReaction> & { post_id: string; user_id: string };
        Update: Partial<PostReaction>;
        Relationships: [FKey<"post_id", "posts">, FKey<"user_id", "profiles">];
      };
      feed_reactions: {
        Row: FeedReaction;
        Insert: Partial<FeedReaction> & { community_id: string; item_type: FeedItemType; item_id: string; user_id: string };
        Update: Partial<FeedReaction>;
        Relationships: [FKey<"user_id", "profiles">];
      };
      feed_comments: {
        Row: FeedComment;
        Insert: Partial<FeedComment> & { community_id: string; item_type: FeedItemType; item_id: string; author_id: string; body: string };
        Update: Partial<FeedComment>;
        Relationships: [FKey<"author_id", "profiles">];
      };
      events: { Row: Event; Insert: Partial<Event> & { community_id: string; title: string; start_time: string; created_by: string }; Update: Partial<Event> } & NoRel;
      resources: { Row: Resource; Insert: Partial<Resource> & { community_id: string; space_id: string; title: string; url: string; created_by: string }; Update: Partial<Resource> } & NoRel;
      community_invites: {
        Row: CommunityInvite;
        Insert: Partial<CommunityInvite> & { community_id: string; code: string; created_by: string };
        Update: Partial<CommunityInvite>;
      } & NoRel;
      community_activations: {
        Row: CommunityActivation;
        Insert: Partial<CommunityActivation> & { token: string; community_id: string; user_id: string; kind: CommunityActivationKind };
        Update: Partial<CommunityActivation>;
      } & NoRel;
      community_email_templates: {
        Row: CommunityEmailTemplate;
        Insert: Partial<CommunityEmailTemplate> & { community_id: string; kind: CommunityEmailTemplateKind };
        Update: Partial<CommunityEmailTemplate>;
      } & NoRel;
      community_nav_groups: {
        Row: CommunityNavGroup;
        Insert: Partial<CommunityNavGroup> & { community_id: string; key: string; label: string };
        Update: Partial<CommunityNavGroup>;
      } & NoRel;
      community_nav_links: {
        Row: CommunityNavLink;
        Insert: Partial<CommunityNavLink> & { community_id: string; label: string; url: string };
        Update: Partial<CommunityNavLink>;
      } & NoRel;
      feature_defaults: {
        Row: FeatureDefault;
        Insert: Partial<FeatureDefault> & { feature_key: FeatureKey };
        Update: Partial<FeatureDefault>;
      } & NoRel;
      community_features: {
        Row: CommunityFeature;
        Insert: Partial<CommunityFeature> & { community_id: string; feature_key: FeatureKey };
        Update: Partial<CommunityFeature>;
      } & NoRel;
      community_feature_prefs: {
        Row: CommunityFeaturePref;
        Insert: Partial<CommunityFeaturePref> & { community_id: string; feature_key: FeatureKey };
        Update: Partial<CommunityFeaturePref>;
      } & NoRel;
      community_nav_item_order: {
        Row: CommunityNavItemOrder;
        Insert: Partial<CommunityNavItemOrder> & { community_id: string; item_key: FeatureKey; sort_order: number };
        Update: Partial<CommunityNavItemOrder>;
      } & NoRel;
      template_default_spaces: {
        Row: TemplateDefaultSpace;
        Insert: Partial<TemplateDefaultSpace> & { template_key: string; name: string };
        Update: Partial<TemplateDefaultSpace>;
      } & NoRel;
      space_type_defaults: {
        Row: SpaceTypeDefault;
        Insert: Partial<SpaceTypeDefault> & { space_type: SpaceType };
        Update: Partial<SpaceTypeDefault>;
      } & NoRel;
      community_space_types: {
        Row: CommunitySpaceType;
        Insert: Partial<CommunitySpaceType> & { community_id: string; space_type: SpaceType };
        Update: Partial<CommunitySpaceType>;
      } & NoRel;
      notifications: {
        Row: Notification;
        Insert: Partial<Notification> & { user_id: string; type: NotificationType; title: string };
        Update: Partial<Notification>;
        Relationships: [FKey<"actor_id", "profiles">];
      };
      notification_email_preferences: {
        Row: NotificationEmailPreference;
        Insert: Partial<NotificationEmailPreference> & { user_id: string; type: NotificationType };
        Update: Partial<NotificationEmailPreference>;
        Relationships: [FKey<"user_id", "profiles">];
      };
      community_email_unsubscribes: {
        Row: CommunityEmailUnsubscribe;
        Insert: Partial<CommunityEmailUnsubscribe> & { community_id: string; email: string };
        Update: Partial<CommunityEmailUnsubscribe>;
        Relationships: [FKey<"community_id", "communities">];
      };
      push_subscriptions: {
        Row: PushSubscription;
        Insert: Partial<PushSubscription> & { user_id: string; endpoint: string; p256dh: string; auth: string };
        Update: Partial<PushSubscription>;
        Relationships: [FKey<"user_id", "profiles">];
      };
      event_rsvps: {
        Row: EventRsvp;
        Insert: Partial<EventRsvp> & { event_id: string; user_id: string };
        Update: Partial<EventRsvp>;
        Relationships: [FKey<"user_id", "profiles">, FKey<"event_id", "events">];
      };
      business_profiles: {
        Row: BusinessProfile;
        Insert: Partial<BusinessProfile> & { profile_id: string; business_name: string };
        Update: Partial<BusinessProfile>;
      } & NoRel;
      place_reviews: {
        Row: PlaceReview;
        Insert: Partial<PlaceReview> & { place_id: string; author_id: string; rating: number };
        Update: Partial<PlaceReview>;
        Relationships: [FKey<"author_id", "profiles">, FKey<"place_id", "places">];
      };
      place_review_replies: {
        Row: PlaceReviewReply;
        Insert: Partial<PlaceReviewReply> & { review_id: string; place_id: string; author_id: string; body: string };
        Update: Partial<PlaceReviewReply>;
        Relationships: [FKey<"author_id", "profiles">, FKey<"place_id", "places">];
      };
      places: {
        Row: Place;
        Insert: Partial<Place> & { community_id: string; name: string };
        Update: Partial<Place>;
        Relationships: [FKey<"created_by", "profiles">];
      };
      businesses: {
        Row: Business;
        Insert: Partial<Business> & { space_id: string; community_id: string; created_by: string; name: string };
        Update: Partial<Business>;
        Relationships: [FKey<"space_id", "spaces">, FKey<"created_by", "profiles">];
      };
      business_images: {
        Row: BusinessImage;
        Insert: Partial<BusinessImage> & { business_id: string; url: string; created_by: string };
        Update: Partial<BusinessImage>;
        Relationships: [FKey<"business_id", "businesses">, FKey<"created_by", "profiles">];
      };
      business_reviews: {
        Row: BusinessReview;
        Insert: Partial<BusinessReview> & { business_id: string; author_id: string; rating: number };
        Update: Partial<BusinessReview>;
        Relationships: [FKey<"business_id", "businesses">, FKey<"author_id", "profiles">];
      };
      business_review_replies: {
        Row: BusinessReviewReply;
        Insert: Partial<BusinessReviewReply> & { review_id: string; business_id: string; author_id: string; body: string };
        Update: Partial<BusinessReviewReply>;
        Relationships: [FKey<"review_id", "business_reviews">, FKey<"business_id", "businesses">, FKey<"author_id", "profiles">];
      };
      business_saves: {
        Row: BusinessSave;
        Insert: Partial<BusinessSave> & { business_id: string; user_id: string };
        Update: Partial<BusinessSave>;
        Relationships: [FKey<"business_id", "businesses">, FKey<"user_id", "profiles">];
      };
      business_claims: {
        Row: BusinessClaim;
        Insert: Partial<BusinessClaim> & { business_id: string; community_id: string; claimant_id: string };
        Update: Partial<BusinessClaim>;
        Relationships: [FKey<"business_id", "businesses">, FKey<"community_id", "communities">, FKey<"claimant_id", "profiles">, FKey<"resolved_by", "profiles">];
      };
      featured_business_categories: {
        Row: FeaturedBusinessCategory;
        Insert: Partial<FeaturedBusinessCategory> & { space_id: string; community_id: string; category: BusinessCategory };
        Update: Partial<FeaturedBusinessCategory>;
        Relationships: [FKey<"space_id", "spaces">];
      };
      business_custom_categories: {
        Row: BusinessCustomCategory;
        Insert: Partial<BusinessCustomCategory> & { space_id: string; community_id: string; created_by: string; slug: string; label: string };
        Update: Partial<BusinessCustomCategory>;
        Relationships: [FKey<"space_id", "spaces">];
      };
      business_category_label_overrides: {
        Row: BusinessCategoryLabelOverride;
        Insert: Partial<BusinessCategoryLabelOverride> & { space_id: string; community_id: string; category: BusinessCategory; label: string };
        Update: Partial<BusinessCategoryLabelOverride>;
        Relationships: [FKey<"space_id", "spaces">];
      };
      map_categories: {
        Row: MapCategory;
        Insert: Partial<MapCategory> & { community_id: string; name: string };
        Update: Partial<MapCategory>;
        Relationships: [FKey<"community_id", "communities">];
      };
      landmarks: {
        Row: Landmark;
        Insert: Partial<Landmark> & { space_id: string; community_id: string; created_by: string; name: string; lat: number; lng: number };
        Update: Partial<Landmark>;
        Relationships: [FKey<"space_id", "spaces">, FKey<"category_id", "map_categories">, FKey<"created_by", "profiles">];
      };
      marketplace_listings: {
        Row: MarketplaceListing;
        Insert: Partial<MarketplaceListing> & { space_id: string; community_id: string; seller_id: string; title: string };
        Update: Partial<MarketplaceListing>;
        Relationships: [FKey<"space_id", "spaces">, FKey<"seller_id", "profiles">];
      };
      job_listings: {
        Row: JobListing;
        Insert: Partial<JobListing> & { space_id: string; community_id: string; posted_by: string; title: string; description: string };
        Update: Partial<JobListing>;
        Relationships: [FKey<"space_id", "spaces">, FKey<"posted_by", "profiles">, FKey<"business_id", "businesses">];
      };
      accommodation_listings: {
        Row: AccommodationListing;
        Insert: Partial<AccommodationListing> & { space_id: string; community_id: string; listed_by: string; name: string };
        Update: Partial<AccommodationListing>;
        Relationships: [FKey<"space_id", "spaces">, FKey<"listed_by", "profiles">, FKey<"claimed_by", "profiles">, FKey<"business_id", "businesses">];
      };
      accommodation_claims: {
        Row: AccommodationClaim;
        Insert: Partial<AccommodationClaim> & { listing_id: string; community_id: string; claimant_id: string };
        Update: Partial<AccommodationClaim>;
        Relationships: [FKey<"listing_id", "accommodation_listings">, FKey<"community_id", "communities">, FKey<"claimant_id", "profiles">, FKey<"resolved_by", "profiles">];
      };
      accommodation_reviews: {
        Row: AccommodationReview;
        Insert: Partial<AccommodationReview> & { listing_id: string; author_id: string; rating: number };
        Update: Partial<AccommodationReview>;
        Relationships: [FKey<"listing_id", "accommodation_listings">, FKey<"author_id", "profiles">];
      };
      accommodation_review_replies: {
        Row: AccommodationReviewReply;
        Insert: Partial<AccommodationReviewReply> & { review_id: string; listing_id: string; author_id: string; body: string };
        Update: Partial<AccommodationReviewReply>;
        Relationships: [FKey<"review_id", "accommodation_reviews">, FKey<"listing_id", "accommodation_listings">, FKey<"author_id", "profiles">];
      };
      accommodation_saves: {
        Row: AccommodationSave;
        Insert: Partial<AccommodationSave> & { listing_id: string; user_id: string };
        Update: Partial<AccommodationSave>;
        Relationships: [FKey<"listing_id", "accommodation_listings">, FKey<"user_id", "profiles">];
      };
      recommendations: {
        Row: Recommendation;
        Insert: Partial<Recommendation> & { space_id: string; community_id: string; recommended_by: string; title: string };
        Update: Partial<Recommendation>;
        Relationships: [FKey<"space_id", "spaces">, FKey<"recommended_by", "profiles">, FKey<"business_id", "businesses">, FKey<"landmark_id", "landmarks">];
      };
      recommendation_votes: {
        Row: RecommendationVote;
        Insert: Partial<RecommendationVote> & { recommendation_id: string; user_id: string };
        Update: Partial<RecommendationVote>;
        Relationships: [FKey<"recommendation_id", "recommendations">, FKey<"user_id", "profiles">];
      };
      clubs: {
        Row: Club;
        Insert: Partial<Club> & { space_id: string; community_id: string; created_by: string; name: string };
        Update: Partial<Club>;
        Relationships: [FKey<"space_id", "spaces">, FKey<"created_by", "profiles">];
      };
      club_members: {
        Row: ClubMember;
        Insert: Partial<ClubMember> & { club_id: string; user_id: string };
        Update: Partial<ClubMember>;
        Relationships: [FKey<"club_id", "clubs">, FKey<"user_id", "profiles">];
      };
      meetups: {
        Row: Meetup;
        Insert: Partial<Meetup> & { space_id: string; community_id: string; created_by: string; title: string; starts_at: string };
        Update: Partial<Meetup>;
        Relationships: [FKey<"space_id", "spaces">, FKey<"created_by", "profiles">];
      };
      lesson_saves: {
        Row: LessonSave;
        Insert: Partial<LessonSave> & { lesson_id: string; user_id: string };
        Update: Partial<LessonSave>;
        Relationships: [FKey<"lesson_id", "space_lessons">, FKey<"user_id", "profiles">];
      };
      space_lessons: {
        Row: SpaceLesson;
        Insert: Partial<SpaceLesson> & { space_id: string; community_id: string; created_by: string };
        Update: Partial<SpaceLesson>;
        Relationships: [FKey<"space_id", "spaces">, FKey<"created_by", "profiles">];
      };
      space_media_items: {
        Row: SpaceMediaItem;
        Insert: Partial<SpaceMediaItem> & { space_id: string; community_id: string; created_by: string; url: string; link_key: string; title: string };
        Update: Partial<SpaceMediaItem>;
        Relationships: [FKey<"space_id", "spaces">, FKey<"created_by", "profiles">];
      };
      media_item_marks: {
        Row: MediaItemMark;
        Insert: Partial<MediaItemMark> & { item_id: string; user_id: string };
        Update: Partial<MediaItemMark>;
        Relationships: [FKey<"item_id", "space_media_items">, FKey<"user_id", "profiles">];
      };
      arts_board_marks: {
        Row: ArtsBoardMark;
        Insert: Partial<ArtsBoardMark> & { space_id: string; user_id: string; art_number: number };
        Update: Partial<ArtsBoardMark>;
        Relationships: [FKey<"space_id", "spaces">, FKey<"user_id", "profiles">, FKey<"shared_post_id", "posts">];
      };
      lesson_video_jobs: {
        Row: LessonVideoJob;
        Insert: Partial<LessonVideoJob> & {
          space_id: string;
          community_id: string;
          created_by: string;
        };
        Update: Partial<LessonVideoJob>;
        Relationships: [FKey<"space_id", "spaces">, FKey<"created_by", "profiles">];
      };
      unsaved_lessons: {
        Row: UnsavedLesson;
        Insert: Omit<UnsavedLesson, "id" | "created_at" | "error"> & {
          id?: string;
          created_at?: string;
          error?: string | null;
        };
        Update: Partial<UnsavedLesson>;
        Relationships: [FKey<"space_id", "spaces">, FKey<"created_by", "profiles">];
      };
      calendar_sources: CalendarResearchTable<TC.SourceRecord>;
      calendar_cultures: CalendarResearchTable<TC.CultureRecord>;
      calendar_systems: CalendarResearchTable<TC.SystemRecord>;
      calendar_cycles: CalendarResearchTable<TC.CycleRecord>;
      calendar_cycle_positions: CalendarResearchTable<TC.CyclePositionRecord>;
      calendar_months: CalendarResearchTable<TC.MonthRecord>;
      calendar_lunar_days: CalendarResearchTable<TC.LunarDayRecord>;
      calendar_observances: CalendarResearchTable<TC.ObservanceRecord>;
      calendar_meanings: CalendarResearchTable<TC.MeaningRecord>;
      calendar_recommendations: CalendarResearchTable<TC.RecommendationRecord>;
      calendar_date_correspondences: CalendarResearchTable<TC.CorrespondenceRecord>;
      calendar_daily_notes: CalendarResearchTable<TC.DailyNoteRecord>;
      calendar_claim_sources: {
        Row: TC.CalendarClaimSource;
        Insert: Partial<TC.CalendarClaimSource> & { claim_table: string; claim_key: string; source_key: string };
        Update: Partial<TC.CalendarClaimSource>;
        Relationships: [];
      };
      calendar_import_runs: {
        Row: TC.CalendarImportRun;
        Insert: Partial<TC.CalendarImportRun> & { format_version: string; dry_run: boolean };
        Update: Partial<TC.CalendarImportRun>;
        Relationships: [];
      };
      calendar_research_reviews: {
        Row: TC.CalendarResearchReview;
        Insert: Partial<TC.CalendarResearchReview> & { claim_table: string; claim_key: string; status: string };
        Update: Partial<TC.CalendarResearchReview>;
        Relationships: [];
      };
      calendar_researchers: {
        Row: TC.CalendarResearcher;
        Insert: Partial<TC.CalendarResearcher> & { user_id: string };
        Update: Partial<TC.CalendarResearcher>;
        Relationships: [];
      };
      calendar_user_bookmarks: {
        Row: TC.CalendarBookmark;
        Insert: Partial<TC.CalendarBookmark> & { user_id: string; space_id: string; kind: "date" | "culture" };
        Update: Partial<TC.CalendarBookmark>;
        Relationships: [];
      };
      calendar_birth_profiles: {
        Row: TC.CalendarBirthProfile;
        Insert: Partial<TC.CalendarBirthProfile> & { user_id: string; birth_date: string };
        Update: Partial<TC.CalendarBirthProfile>;
        Relationships: [];
      };
      lesson_batch_jobs: {
        Row: LessonBatchJob;
        Insert: Partial<LessonBatchJob> & {
          space_id: string;
          community_id: string;
          created_by: string;
          family_id: string;
        };
        Update: Partial<LessonBatchJob>;
        Relationships: [FKey<"space_id", "spaces">, FKey<"created_by", "profiles">];
      };
      ai_spend: {
        Row: AiSpend;
        Insert: Omit<AiSpend, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<AiSpend>;
        Relationships: [FKey<"community_id", "communities">];
      };
      meetup_participants: {
        Row: MeetupParticipant;
        Insert: Partial<MeetupParticipant> & { meetup_id: string; user_id: string };
        Update: Partial<MeetupParticipant>;
        Relationships: [FKey<"meetup_id", "meetups">, FKey<"user_id", "profiles">];
      };
      editorial_guides: {
        Row: EditorialGuide;
        Insert: Partial<EditorialGuide> & { community_id: string; slug: string; title: string };
        Update: Partial<EditorialGuide>;
        Relationships: [FKey<"community_id", "communities">, FKey<"updated_by", "profiles">];
      };
      editorial_guide_updates: {
        Row: EditorialGuideUpdate;
        Insert: Partial<EditorialGuideUpdate> & { guide_id: string; community_id: string; body: string };
        Update: Partial<EditorialGuideUpdate>;
        Relationships: [FKey<"guide_id", "editorial_guides">, FKey<"created_by", "profiles">];
      };
      guides: {
        Row: Guide;
        Insert: Partial<Guide> & { space_id: string; community_id: string; created_by: string; title: string; body: string };
        Update: Partial<Guide>;
        Relationships: [FKey<"space_id", "spaces">, FKey<"created_by", "profiles">];
      };
      guide_contributors: {
        Row: GuideContributor;
        Insert: Partial<GuideContributor> & { guide_id: string; user_id: string };
        Update: Partial<GuideContributor>;
        Relationships: [FKey<"guide_id", "guides">, FKey<"user_id", "profiles">];
      };
      guide_revisions: {
        Row: GuideRevision;
        Insert: Partial<GuideRevision> & { guide_id: string; title: string; body: string };
        Update: Partial<GuideRevision>;
        Relationships: [FKey<"guide_id", "guides">, FKey<"edited_by", "profiles">];
      };
      guide_ratings: {
        Row: GuideRating;
        Insert: Partial<GuideRating> & { guide_id: string; user_id: string; rating: number };
        Update: Partial<GuideRating>;
        Relationships: [FKey<"guide_id", "guides">, FKey<"user_id", "profiles">];
      };
      guide_comments: {
        Row: GuideComment;
        Insert: Partial<GuideComment> & { guide_id: string; author_id: string; body: string };
        Update: Partial<GuideComment>;
        Relationships: [FKey<"guide_id", "guides">, FKey<"author_id", "profiles">];
      };
      volunteer_projects: {
        Row: VolunteerProject;
        Insert: Partial<VolunteerProject> & { space_id: string; community_id: string; organiser_id: string; title: string; description: string };
        Update: Partial<VolunteerProject>;
        Relationships: [FKey<"space_id", "spaces">, FKey<"organiser_id", "profiles">];
      };
      volunteer_signups: {
        Row: VolunteerSignup;
        Insert: Partial<VolunteerSignup> & { project_id: string; user_id: string };
        Update: Partial<VolunteerSignup>;
        Relationships: [FKey<"project_id", "volunteer_projects">, FKey<"user_id", "profiles">];
      };
      courses: {
        Row: Course;
        Insert: Partial<Course> & { space_id: string; community_id: string; title: string };
        Update: Partial<Course>;
        Relationships: [FKey<"space_id", "spaces">, FKey<"created_by", "profiles">, FKey<"instructor_id", "profiles">];
      };
      live_sessions: {
        Row: LiveSession;
        Insert: Partial<LiveSession> & { space_id: string; community_id: string; title: string; room_name: string };
        Update: Partial<LiveSession>;
        Relationships: [FKey<"space_id", "spaces">, FKey<"started_by", "profiles">];
      };
      live_session_series: {
        Row: LiveSessionSeries;
        Insert: Partial<LiveSessionSeries> & {
          space_id: string;
          community_id: string;
          title: string;
          weekdays: number[];
          start_time: string;
          starts_on: string;
        };
        Update: Partial<LiveSessionSeries>;
        Relationships: [FKey<"space_id", "spaces">, FKey<"created_by", "profiles">];
      };
      live_session_rsvps: {
        Row: LiveSessionRsvp;
        Insert: Partial<LiveSessionRsvp> & { session_id: string; community_id: string; user_id: string };
        Update: Partial<LiveSessionRsvp>;
        Relationships: [FKey<"session_id", "live_sessions">, FKey<"user_id", "profiles">];
      };
      live_session_invites: {
        Row: LiveSessionInvite;
        Insert: Partial<LiveSessionInvite> & { session_id: string; community_id: string; user_id: string };
        Update: Partial<LiveSessionInvite>;
        Relationships: [FKey<"session_id", "live_sessions">, FKey<"user_id", "profiles">, FKey<"invited_by", "profiles">];
      };
      course_modules: {
        Row: CourseModule;
        Insert: Partial<CourseModule> & { course_id: string; community_id: string; title: string };
        Update: Partial<CourseModule>;
        Relationships: [FKey<"course_id", "courses">];
      };
      course_lessons: {
        Row: CourseLesson;
        Insert: Partial<CourseLesson> & { module_id: string; course_id: string; community_id: string; title: string };
        Update: Partial<CourseLesson>;
        Relationships: [FKey<"module_id", "course_modules">, FKey<"course_id", "courses">];
      };
      course_enrollments: {
        Row: CourseEnrollment;
        Insert: Partial<CourseEnrollment> & { course_id: string; user_id: string };
        Update: Partial<CourseEnrollment>;
        Relationships: [FKey<"course_id", "courses">, FKey<"user_id", "profiles">];
      };
      lesson_completions: {
        Row: LessonCompletion;
        Insert: Partial<LessonCompletion> & { lesson_id: string; course_id: string; community_id: string; user_id: string };
        Update: Partial<LessonCompletion>;
        Relationships: [FKey<"lesson_id", "course_lessons">, FKey<"course_id", "courses">, FKey<"user_id", "profiles">];
      };
      lesson_comments: {
        Row: LessonComment;
        Insert: Partial<LessonComment> & { lesson_id: string; course_id: string; community_id: string; author_id: string; body: string };
        Update: Partial<LessonComment>;
        Relationships: [FKey<"lesson_id", "course_lessons">, FKey<"course_id", "courses">, FKey<"author_id", "profiles">];
      };
      course_announcements: {
        Row: CourseAnnouncement;
        Insert: Partial<CourseAnnouncement> & { course_id: string; community_id: string; title: string };
        Update: Partial<CourseAnnouncement>;
        Relationships: [FKey<"course_id", "courses">, FKey<"author_id", "profiles">];
      };
      course_prerequisites: {
        Row: CoursePrerequisite;
        Insert: Partial<CoursePrerequisite> & { course_id: string; prerequisite_course_id: string; community_id: string };
        Update: Partial<CoursePrerequisite>;
        Relationships: [FKey<"course_id", "courses">, FKey<"prerequisite_course_id", "courses">];
      };
      course_quizzes: {
        Row: CourseQuiz;
        Insert: Partial<CourseQuiz> & { lesson_id: string; course_id: string; community_id: string };
        Update: Partial<CourseQuiz>;
        Relationships: [FKey<"lesson_id", "course_lessons">, FKey<"course_id", "courses">];
      };
      quiz_questions: {
        Row: QuizQuestion;
        Insert: Partial<QuizQuestion> & { quiz_id: string; community_id: string; prompt: string };
        Update: Partial<QuizQuestion>;
        Relationships: [FKey<"quiz_id", "course_quizzes">];
      };
      quiz_options: {
        Row: QuizOption;
        Insert: Partial<QuizOption> & { question_id: string; community_id: string; label: string };
        Update: Partial<QuizOption>;
        Relationships: [FKey<"question_id", "quiz_questions">];
      };
      quiz_attempts: {
        Row: QuizAttempt;
        Insert: Partial<QuizAttempt> & { quiz_id: string; course_id: string; community_id: string; user_id: string; score_percent: number; passed: boolean };
        Update: Partial<QuizAttempt>;
        Relationships: [FKey<"quiz_id", "course_quizzes">, FKey<"user_id", "profiles">];
      };
      concierge_queries: {
        Row: ConciergeQuery;
        Insert: Partial<ConciergeQuery> & { community_id: string; query: string };
        Update: Partial<ConciergeQuery>;
        Relationships: [FKey<"user_id", "profiles">];
      };
      member_interests: {
        Row: MemberInterest;
        Insert: Partial<MemberInterest> & { profile_id: string; interest: string };
        Update: Partial<MemberInterest>;
      } & NoRel;
      member_skills: {
        Row: MemberSkill;
        Insert: Partial<MemberSkill> & { profile_id: string; skill: string };
        Update: Partial<MemberSkill>;
      } & NoRel;
      member_help_requests: {
        Row: MemberHelpRequest;
        Insert: Partial<MemberHelpRequest> & { profile_id: string; kind: HelpRequestKind; topic: string };
        Update: Partial<MemberHelpRequest>;
      } & NoRel;
      member_locations: {
        Row: MemberLocation;
        Insert: Partial<MemberLocation> & { profile_id: string };
        Update: Partial<MemberLocation>;
      } & NoRel;
      community_profile_fields: {
        Row: CommunityProfileField;
        Insert: Partial<CommunityProfileField> & { community_id: string; label: string };
        Update: Partial<CommunityProfileField>;
      } & NoRel;
      community_profile_values: {
        Row: CommunityProfileValue;
        Insert: Partial<CommunityProfileValue> & { field_id: string; profile_id: string; community_id: string };
        Update: Partial<CommunityProfileValue>;
        Relationships: [FKey<"field_id", "community_profile_fields">];
      };
      space_journal_fields: {
        Row: SpaceJournalField;
        Insert: Partial<SpaceJournalField> & { space_id: string; label: string };
        Update: Partial<SpaceJournalField>;
        Relationships: [FKey<"space_id", "spaces">];
      };
      space_journal_entries: {
        Row: SpaceJournalEntry;
        Insert: Partial<SpaceJournalEntry> & { space_id: string; community_id: string; author_id: string };
        Update: Partial<SpaceJournalEntry>;
        Relationships: [FKey<"space_id", "spaces">, FKey<"author_id", "profiles">];
      };
      // Named space_challenges/space_challenge_participants (not challenges/
      // challenge_participants) — a `challenges` table with an unrelated
      // shape already exists in this database, leftover from an earlier
      // migration on a different codebase.
      space_challenges: {
        Row: Challenge;
        Insert: Partial<Challenge> & { space_id: string; community_id: string; title: string; start_date: string; end_date: string };
        Update: Partial<Challenge>;
        Relationships: [FKey<"space_id", "spaces">];
      };
      space_challenge_participants: {
        Row: ChallengeParticipant;
        Insert: Partial<ChallengeParticipant> & { challenge_id: string; user_id: string };
        Update: Partial<ChallengeParticipant>;
        Relationships: [FKey<"challenge_id", "space_challenges">, FKey<"user_id", "profiles">];
      };
      member_contribution_scores: {
        Row: MemberContributionScore;
        Insert: Partial<MemberContributionScore> & { profile_id: string; points: number; reason: string };
        Update: Partial<MemberContributionScore>;
      } & NoRel;
      member_blocks: {
        Row: MemberBlock;
        Insert: Partial<MemberBlock> & { blocker_id: string; blocked_id: string };
        Update: Partial<MemberBlock>;
        Relationships: [FKey<"blocked_id", "profiles">];
      };
      conversations: {
        Row: Conversation;
        Insert: Partial<Conversation> & { user_one_id: string; user_two_id: string };
        Update: Partial<Conversation>;
        Relationships: [FKey<"user_one_id", "profiles">, FKey<"user_two_id", "profiles">];
      };
      direct_messages: {
        Row: DirectMessage;
        Insert: Partial<DirectMessage> & { conversation_id: string; sender_id: string; body: string };
        Update: Partial<DirectMessage>;
        Relationships: [FKey<"sender_id", "profiles">];
      };
      member_connections: {
        Row: MemberConnection;
        Insert: Partial<MemberConnection> & { requester_id: string; addressee_id: string };
        Update: Partial<MemberConnection>;
      } & NoRel;
      crops: {
        Row: Crop;
        Insert: Partial<Crop> & { slug: string; common_name: string };
        Update: Partial<Crop>;
      } & NoRel;
      crop_varieties: {
        Row: CropVariety;
        Insert: Partial<CropVariety> & { crop_id: string; name: string };
        Update: Partial<CropVariety>;
      } & NoRel;
      crop_companions: {
        Row: CropCompanion;
        Insert: Partial<CropCompanion> & { crop_id: string; companion_name: string };
        Update: Partial<CropCompanion>;
        Relationships: [FKey<"crop_id", "crops">, FKey<"companion_crop_id", "crops">];
      };
      crop_pests: {
        Row: CropPest;
        Insert: Partial<CropPest> & { crop_id: string; name: string };
        Update: Partial<CropPest>;
      } & NoRel;
      crop_diseases: {
        Row: CropDisease;
        Insert: Partial<CropDisease> & { crop_id: string; name: string };
        Update: Partial<CropDisease>;
      } & NoRel;
      crop_regions: {
        Row: CropRegion;
        Insert: Partial<CropRegion> & { slug: string; name: string };
        Update: Partial<CropRegion>;
      } & NoRel;
      crop_calendars: {
        Row: CropCalendar;
        Insert: Partial<CropCalendar> & { crop_id: string; region_id: string; month: number; activity: CropCalendarActivity };
        Update: Partial<CropCalendar>;
      } & NoRel;
      community_crop_regions: {
        Row: CommunityCropRegion;
        Insert: Partial<CommunityCropRegion> & { community_id: string; name: string };
        Update: Partial<CommunityCropRegion>;
      } & NoRel;
      crop_growing_journals: {
        Row: CropGrowingJournal;
        Insert: Partial<CropGrowingJournal> & { crop_id: string; community_id: string; user_id: string };
        Update: Partial<CropGrowingJournal>;
        Relationships: [FKey<"user_id", "profiles">, FKey<"crop_id", "crops">];
      };
      crop_community_tips: {
        Row: CropCommunityTip;
        Insert: Partial<CropCommunityTip> & { crop_id: string; community_id: string; created_by: string; body: string };
        Update: Partial<CropCommunityTip>;
        Relationships: [FKey<"created_by", "profiles">, FKey<"crop_id", "crops">];
      };
      crop_saves: {
        Row: CropSave;
        Insert: Partial<CropSave> & { user_id: string; crop_id: string };
        Update: Partial<CropSave>;
      } & NoRel;
      crop_medicinal_uses: {
        Row: CropMedicinalUse;
        Insert: Partial<CropMedicinalUse> & { crop_id: string; community_id: string; created_by: string; ailment: string };
        Update: Partial<CropMedicinalUse>;
        Relationships: [FKey<"created_by", "profiles">, FKey<"crop_id", "crops">];
      };
      crop_proposals: {
        Row: CropProposal;
        Insert: Partial<CropProposal> & { community_id: string; created_by: string; common_name: string };
        Update: Partial<CropProposal>;
        Relationships: [FKey<"created_by", "profiles">];
      };
      farm_shares: {
        Row: FarmShare;
        Insert: Partial<FarmShare> & { profile_id: string };
        Update: Partial<FarmShare>;
      } & NoRel;
      timeline_sources: {
        Row: TimelineSource;
        Insert: Partial<TimelineSource> & { community_id: string; created_by: string; title: string };
        Update: Partial<TimelineSource>;
        Relationships: [FKey<"created_by", "profiles">];
      };
      timeline_claim_sources: {
        Row: TimelineClaimSource;
        Insert: Partial<TimelineClaimSource> & {
          claim_id: string;
          source_id: string;
          community_id: string;
          created_by: string;
        };
        Update: Partial<TimelineClaimSource>;
        Relationships: [FKey<"source_id", "timeline_sources">, FKey<"claim_id", "timeline_date_claims">];
      };
      timeline_tracks: {
        Row: TimelineTrack;
        Insert: Partial<TimelineTrack> & { community_id: string; name: string; slug: string };
        Update: Partial<TimelineTrack>;
      } & NoRel;
      timeline_events: {
        Row: TimelineEvent;
        Insert: Partial<TimelineEvent> & { community_id: string; created_by: string; slug: string; title: string };
        // seed_synced_at is WRITE-ONLY: the seeded-dataset refresh sets it so its
        // revisions can be told apart from a person's, and nothing reads it. It is
        // kept off the Row so no page ever selects it — see
        // 20261013200025_event_seed_sync_marker.sql.
        Update: Partial<TimelineEvent> & { seed_synced_at?: string | null };
        Relationships: [FKey<"created_by", "profiles">];
      };
      timeline_date_claims: {
        // start_position / end_position / start_era / end_era are generated by
        // Postgres, so they are Row-only — an Insert that set them would be
        // rejected. Omit rather than Partial for exactly that reason.
        Row: TimelineDateClaim;
        // event_id is not required here because a boundary claim carries
        // period_id instead. The database enforces that exactly one is set —
        // a check constraint, not a convention.
        // start_year is NOT required: a claim asserting no finite beginning has
        // none, and the database permits that for the positionless
        // temporal_claim_types. The CHECK constraint is what enforces the rule,
        // because it is the only place that can see both columns at once.
        Insert: Omit<Partial<TimelineDateClaim>, "start_position" | "end_position" | "start_era" | "end_era"> & {
          community_id: string;
          created_by: string;
        };
        Update: Omit<Partial<TimelineDateClaim>, "start_position" | "end_position" | "start_era" | "end_era">;
        Relationships: [
          FKey<"created_by", "profiles">,
          FKey<"source_id", "timeline_sources">,
          FKey<"event_id", "timeline_events">,
          FKey<"period_id", "timeline_periods">,
        ];
      };
      timeline_periods: {
        Row: TimelinePeriod;
        Insert: Partial<TimelinePeriod> & { community_id: string; created_by: string; slug: string; name: string };
        Update: Partial<TimelinePeriod>;
        Relationships: [FKey<"created_by", "profiles">];
      };
      timeline_period_links: {
        Row: TimelinePeriodLink;
        Insert: Partial<TimelinePeriodLink> & {
          community_id: string;
          from_period_id: string;
          to_period_id: string;
        };
        Update: Partial<TimelinePeriodLink>;
        Relationships: [FKey<"from_period_id", "timeline_periods">, FKey<"to_period_id", "timeline_periods">];
      };
      timeline_revisions: {
        // Insert-only through triggers; the app never writes here, and RLS has
        // no insert policy at all.
        Row: TimelineRevision;
        Insert: Partial<TimelineRevision> & { community_id: string; entity: string; action: string };
        Update: Partial<TimelineRevision>;
        Relationships: [FKey<"actor_id", "profiles">];
      };
      timeline_event_views: {
        Row: TimelineEventView;
        Insert: Partial<TimelineEventView> & { event_id: string; user_id: string };
        Update: Partial<TimelineEventView>;
        Relationships: [FKey<"event_id", "timeline_events">, FKey<"user_id", "profiles">];
      };
      timeline_event_links: {
        Row: TimelineEventLink;
        Insert: Partial<TimelineEventLink> & {
          community_id: string;
          created_by: string;
          from_event_id: string;
          to_event_id: string;
          relation: string;
        };
        Update: Partial<TimelineEventLink>;
        Relationships: [
          FKey<"from_event_id", "timeline_events">,
          FKey<"to_event_id", "timeline_events">,
          FKey<"source_id", "timeline_sources">,
        ];
      };
      timeline_text_passages: {
        Row: TimelineTextPassage;
        Insert: Partial<TimelineTextPassage> & {
          event_id: string;
          community_id: string;
          created_by: string;
          label: string;
        };
        Update: Partial<TimelineTextPassage>;
        Relationships: [FKey<"event_id", "timeline_events">, FKey<"source_id", "timeline_sources">];
      };
      timeline_claim_genealogies: {
        Row: TimelineClaimGenealogy;
        Insert: Partial<TimelineClaimGenealogy> & {
          event_id: string;
          community_id: string;
          created_by: string;
          claim: string;
          verdict: string;
          verdict_evidence: string;
          what_would_change_this: string;
        };
        Update: Partial<TimelineClaimGenealogy>;
        Relationships: [FKey<"event_id", "timeline_events">];
      };
      timeline_genealogy_links: {
        Row: TimelineGenealogyLink;
        Insert: Partial<TimelineGenealogyLink> & {
          genealogy_id: string;
          community_id: string;
          created_by: string;
          stage: string;
          who: string;
        };
        Update: Partial<TimelineGenealogyLink>;
        Relationships: [FKey<"genealogy_id", "timeline_claim_genealogies">, FKey<"source_id", "timeline_sources">];
      };
      timeline_text_layers: {
        Row: TimelineTextLayer;
        Insert: Partial<TimelineTextLayer> & {
          passage_id: string;
          community_id: string;
          created_by: string;
          layer: string;
          evidence: string;
        };
        Update: Partial<TimelineTextLayer>;
        Relationships: [FKey<"passage_id", "timeline_text_passages">, FKey<"source_id", "timeline_sources">];
      };
      timeline_text_works: {
        Row: TimelineTextWork;
        Insert: Partial<TimelineTextWork> & {
          community_id: string;
          created_by: string;
          work_key: string;
          title: string;
          corpus_group: string;
          tradition_class: string;
        };
        Update: Partial<TimelineTextWork>;
        Relationships: [FKey<"event_id", "timeline_events">];
      };
      timeline_text_versions: {
        Row: TimelineTextVersion;
        Insert: Partial<TimelineTextVersion> & {
          community_id: string;
          created_by: string;
          work_id: string;
          version_key: string;
          label: string;
        };
        Update: Partial<TimelineTextVersion>;
        Relationships: [FKey<"work_id", "timeline_text_works">];
      };
      timeline_text_manuscripts: {
        Row: TimelineTextManuscript;
        Insert: Partial<TimelineTextManuscript> & {
          community_id: string;
          created_by: string;
          manuscript_key: string;
          name: string;
        };
        Update: Partial<TimelineTextManuscript>;
        Relationships: [FKey<"work_id", "timeline_text_works">, FKey<"source_id", "timeline_sources">];
      };
      timeline_passage_witnesses: {
        Row: TimelinePassageWitness;
        Insert: Partial<TimelinePassageWitness> & {
          community_id: string;
          created_by: string;
          passage_id: string;
          manuscript_id: string;
        };
        Update: Partial<TimelinePassageWitness>;
        Relationships: [FKey<"passage_id", "timeline_text_passages">, FKey<"manuscript_id", "timeline_text_manuscripts">];
      };
      timeline_passage_dates: {
        Row: TimelinePassageDate;
        Insert: Partial<TimelinePassageDate> & {
          community_id: string;
          created_by: string;
          passage_id: string;
          date_role: string;
          date_precision: string;
          original_date_text: string;
          evidence: string;
        };
        Update: Partial<TimelinePassageDate>;
        Relationships: [FKey<"passage_id", "timeline_text_passages">, FKey<"source_id", "timeline_sources">];
      };
      timeline_passage_images: {
        Row: TimelinePassageImage;
        Insert: Partial<TimelinePassageImage> & {
          community_id: string;
          created_by: string;
          import_key: string;
          url: string;
          caption: string;
          shows: string;
          identification_status: string;
        };
        Update: Partial<TimelinePassageImage>;
        Relationships: [FKey<"passage_id", "timeline_text_passages">, FKey<"manuscript_id", "timeline_text_manuscripts">, FKey<"work_id", "timeline_text_works">];
      };
      timeline_passage_links: {
        Row: TimelinePassageLink;
        Insert: Partial<TimelinePassageLink> & {
          community_id: string;
          created_by: string;
          import_key: string;
          from_passage_key: string;
          to_passage_key: string;
          connection_class: string;
          similarities: string;
          differences: string;
          transmission_evidence: string;
        };
        Update: Partial<TimelinePassageLink>;
        Relationships: [FKey<"source_id", "timeline_sources">];
      };
      timeline_themes: {
        Row: TimelineTheme;
        Insert: Partial<TimelineTheme> & {
          community_id: string;
          created_by: string;
          theme_key: string;
          label: string;
        };
        Update: Partial<TimelineTheme>;
        Relationships: [];
      };
      timeline_passage_themes: {
        Row: TimelinePassageTheme;
        Insert: Partial<TimelinePassageTheme> & {
          community_id: string;
          created_by: string;
          passage_id: string;
          theme_id: string;
          note: string;
        };
        Update: Partial<TimelinePassageTheme>;
        Relationships: [FKey<"passage_id", "timeline_text_passages">, FKey<"theme_id", "timeline_themes">];
      };
      timeline_text_import_runs: {
        Row: TimelineTextImportRun;
        Insert: Partial<TimelineTextImportRun> & {
          community_id: string;
          created_by: string;
          work_key: string;
          file_hash: string;
        };
        Update: Partial<TimelineTextImportRun>;
        Relationships: [];
      };
      timeline_event_profiles: {
        Row: TimelineEventProfile;
        Insert: Partial<TimelineEventProfile> & {
          event_id: string;
          community_id: string;
          created_by: string;
          kind: TimelineEventProfile["kind"];
        };
        Update: Partial<TimelineEventProfile>;
        Relationships: [FKey<"event_id", "timeline_events">, FKey<"created_by", "profiles">];
      };
      timeline_measurement_claims: {
        Row: TimelineMeasurementClaim;
        Insert: Partial<TimelineMeasurementClaim> & {
          event_id: string;
          what_is_measured: string;
          original_value_text: string;
          measurement_kind: string;
          measurement_method: string;
          evidence_status: string;
          evidence: string;
        };
        Update: Partial<TimelineMeasurementClaim>;
        Relationships: [FKey<"event_id", "timeline_events">, FKey<"source_id", "timeline_sources">];
      };
      timeline_event_tracks: {
        Row: TimelineEventTrack;
        Insert: Partial<TimelineEventTrack> & { event_id: string; track_id: string; community_id: string };
        Update: Partial<TimelineEventTrack>;
        Relationships: [FKey<"track_id", "timeline_tracks">, FKey<"event_id", "timeline_events">];
      };
      guided_journey_spaces: {
        Row: GuidedJourneySpace;
        Insert: Partial<GuidedJourneySpace> & { space_id: string };
        Update: Partial<GuidedJourneySpace>;
        Relationships: [FKey<"space_id", "spaces">];
      };
      journey_templates: {
        Row: JourneyTemplate;
        Insert: Partial<JourneyTemplate> & { space_id: string; title: string };
        Update: Partial<JourneyTemplate>;
        Relationships: [FKey<"space_id", "spaces">];
      };
      journey_mentor_profiles: {
        Row: JourneyMentorProfile;
        Insert: Partial<JourneyMentorProfile> & { space_id: string; user_id: string; adult_confirmed_at: string };
        Update: Partial<JourneyMentorProfile>;
        Relationships: [FKey<"user_id", "profiles">, FKey<"space_id", "spaces">];
      };
      journey_beginner_profiles: {
        Row: JourneyBeginnerProfile;
        Insert: Partial<JourneyBeginnerProfile> & { space_id: string; user_id: string; adult_confirmed_at: string };
        Update: Partial<JourneyBeginnerProfile>;
        Relationships: [FKey<"user_id", "profiles">, FKey<"space_id", "spaces">];
      };
      mentorship_requests: {
        Row: MentorshipRequest;
        Insert: Partial<MentorshipRequest> & { space_id: string; beginner_id: string; mentor_id: string };
        Update: Partial<MentorshipRequest>;
        Relationships: [
          FKey<"beginner_id", "profiles">,
          FKey<"mentor_id", "profiles">,
          FKey<"template_id", "journey_templates">,
          FKey<"journey_id", "journeys">,
          FKey<"requested_journey_id", "journeys">,
        ];
      };
      journeys: {
        Row: Journey;
        Insert: Partial<Journey> & { space_id: string; mentor_id: string; title: string };
        Update: Partial<Journey>;
        Relationships: [FKey<"mentor_id", "profiles">, FKey<"space_id", "spaces">, FKey<"template_id", "journey_templates">];
      };
      journey_participants: {
        Row: JourneyParticipant;
        Insert: Partial<JourneyParticipant> & { journey_id: string; user_id: string; role: "mentor" | "beginner" };
        Update: Partial<JourneyParticipant>;
        Relationships: [FKey<"journey_id", "journeys">, FKey<"user_id", "profiles">];
      };
      journey_milestones: {
        Row: JourneyMilestone;
        Insert: Partial<JourneyMilestone> & { journey_id: string; title: string };
        Update: Partial<JourneyMilestone>;
        Relationships: [FKey<"journey_id", "journeys">];
      };
      journey_updates: {
        Row: JourneyUpdate;
        Insert: Partial<JourneyUpdate> & { journey_id: string; author_id: string };
        Update: Partial<JourneyUpdate>;
        Relationships: [FKey<"journey_id", "journeys">, FKey<"author_id", "profiles">, FKey<"milestone_id", "journey_milestones">];
      };
      journey_stories: {
        Row: JourneyStory;
        Insert: Partial<JourneyStory> & { journey_id: string; space_id: string; author_id: string; title: string };
        Update: Partial<JourneyStory>;
        Relationships: [FKey<"author_id", "profiles">, FKey<"mentor_id", "profiles">, FKey<"journey_id", "journeys">];
      };
      journey_reports: {
        Row: JourneyReport;
        Insert: Partial<JourneyReport> & { space_id: string; reporter_id: string; reason: JourneyReportReason };
        Update: Partial<JourneyReport>;
        Relationships: [FKey<"reporter_id", "profiles">, FKey<"reported_user_id", "profiles">, FKey<"journey_id", "journeys">];
      };
      timeline_history_subjects: {
        Row: TimelineHistorySubject;
        Insert: Partial<TimelineHistorySubject> & { community_id: string; slug: string; title: string };
        Update: Partial<TimelineHistorySubject>;
        Relationships: [FKey<"community_id", "communities">, FKey<"taught_source_id", "timeline_sources">];
      };
      timeline_history_subject_events: {
        Row: TimelineHistorySubjectEvent;
        Insert: Partial<TimelineHistorySubjectEvent> & { subject_id: string; event_id: string; stage: string };
        Update: Partial<TimelineHistorySubjectEvent>;
        Relationships: [FKey<"subject_id", "timeline_history_subjects">, FKey<"event_id", "timeline_events">];
      };
      timeline_history_narratives: {
        Row: TimelineHistoryNarrative;
        Insert: Partial<TimelineHistoryNarrative> & { subject_id: string; kind: string; title: string; summary: string; evidence_class: string };
        Update: Partial<TimelineHistoryNarrative>;
        Relationships: [FKey<"subject_id", "timeline_history_subjects">];
      };
      timeline_history_claims: {
        Row: TimelineHistoryClaim;
        Insert: Partial<TimelineHistoryClaim> & { subject_id: string; statement: string; claim_kind: string; evidence_class: string; reasoning: string };
        Update: Partial<TimelineHistoryClaim>;
        Relationships: [FKey<"subject_id", "timeline_history_subjects">, FKey<"event_id", "timeline_events">];
      };
      timeline_history_actors: {
        Row: TimelineHistoryActor;
        Insert: Partial<TimelineHistoryActor> & { community_id: string; slug: string; name: string; actor_type: string };
        Update: Partial<TimelineHistoryActor>;
        Relationships: [FKey<"community_id", "communities">];
      };
      timeline_history_actor_roles: {
        Row: TimelineHistoryActorRole;
        Insert: Partial<TimelineHistoryActorRole> & { actor_id: string; subject_id: string; role: string; note: string; evidence_class: string };
        Update: Partial<TimelineHistoryActorRole>;
        Relationships: [FKey<"actor_id", "timeline_history_actors">, FKey<"subject_id", "timeline_history_subjects">, FKey<"event_id", "timeline_events">];
      };
      timeline_history_depictions: {
        Row: TimelineHistoryDepiction;
        Insert: Partial<TimelineHistoryDepiction> & { subject_id: string; depicts: string; kind: string; image_url: string; caption: string; created_display: string };
        Update: Partial<TimelineHistoryDepiction>;
        Relationships: [FKey<"subject_id", "timeline_history_subjects">];
      };
      timeline_history_citations: {
        Row: TimelineHistoryCitation;
        Insert: Partial<TimelineHistoryCitation> & { community_id: string; source_id: string };
        Update: Partial<TimelineHistoryCitation>;
        Relationships: [
          FKey<"source_id", "timeline_sources">,
          FKey<"narrative_id", "timeline_history_narratives">,
          FKey<"claim_id", "timeline_history_claims">,
          FKey<"actor_role_id", "timeline_history_actor_roles">,
          FKey<"depiction_id", "timeline_history_depictions">,
        ];
      };
      timeline_history_questions: {
        Row: TimelineHistoryQuestion;
        Insert: Partial<TimelineHistoryQuestion> & { subject_id: string; question: string };
        Update: Partial<TimelineHistoryQuestion>;
        Relationships: [FKey<"subject_id", "timeline_history_subjects">];
      };
      timeline_history_subject_links: {
        Row: TimelineHistorySubjectLink;
        Insert: Partial<TimelineHistorySubjectLink> & { from_subject_id: string; to_subject_id: string; relation: "documented_relationship" | "comparable_pattern"; note: string };
        Update: Partial<TimelineHistorySubjectLink>;
        Relationships: [FKey<"from_subject_id", "timeline_history_subjects">, FKey<"to_subject_id", "timeline_history_subjects">, FKey<"source_id", "timeline_sources">];
      };
      timeline_history_submissions: {
        Row: TimelineHistorySubmission;
        Insert: Partial<TimelineHistorySubmission> & { community_id: string; kind: string; title: string; body: string; created_by: string };
        Update: Partial<TimelineHistorySubmission>;
        Relationships: [FKey<"subject_id", "timeline_history_subjects">, FKey<"created_by", "profiles">];
      };
      timeline_history_saves: {
        Row: TimelineHistorySave;
        Insert: Partial<TimelineHistorySave> & { user_id: string; community_id: string; subject_id: string };
        Update: Partial<TimelineHistorySave>;
        Relationships: [FKey<"subject_id", "timeline_history_subjects">];
      };
      timeline_history_revisions: {
        Row: TimelineHistoryRevision;
        Insert: Partial<TimelineHistoryRevision> & { entity: string; action: "updated" | "deleted" };
        Update: Partial<TimelineHistoryRevision>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      respond_to_mentorship_request: {
        Args: {
          p_request_id: string;
          p_accept: boolean;
          p_message?: string | null;
          p_group_journey_id?: string | null;
          p_milestones?: JourneyMilestoneSeed[] | null;
          p_default_title?: string | null;
        };
        Returns: string | null;
      };
      withdraw_mentorship_request: {
        Args: { p_request_id: string };
        Returns: void;
      };
      create_group_journey: {
        Args: { p_space_id: string; p_template_id: string | null; p_title: string; p_max_beginners: number; p_milestones?: JourneyMilestoneSeed[] | null };
        Returns: string;
      };
      complete_journey: {
        Args: { p_journey_id: string; p_acknowledgement?: string | null };
        Returns: void;
      };
      end_journey: {
        Args: { p_journey_id: string; p_reason?: string | null };
        Returns: void;
      };
      waiting_beginners: {
        Args: { p_space_id: string };
        Returns: {
          user_id: string;
          full_name: string | null;
          username: string;
          avatar_url: string | null;
          country: string | null;
          region: string | null;
          setting: string[];
          interests: string[];
          experience: string | null;
          help_mode: string;
          languages: string[];
          waiting_since: string;
        }[];
      };
      mentor_journey_stats: {
        Args: { p_space_id: string };
        Returns: { mentor_id: string; active_beginners: number; completed_journeys: number }[];
      };
      mentor_active_beginner_count: {
        Args: { p_space_id: string; p_mentor_id: string };
        Returns: number;
      };
      lesson_usage_rows: {
        Args: { p_since: string | null; p_limit: number };
        Returns: {
          community_id: string;
          ai_model: string | null;
          ai_input_tokens: number | null;
          ai_output_tokens: number | null;
          ai_batch: boolean;
          source_chars: number | null;
          lesson_chars: number | null;
        }[];
      };
      approve_crop_proposal: {
        Args: { p_proposal_id: string };
        Returns: string;
      };
      community_plan_limit: {
        Args: { p_community_id: string; p_key: string };
        Returns: number | null;
      };
      community_plan_grace_until: {
        Args: { p_community_id: string };
        Returns: string | null;
      };
      has_active_tier_for_course: {
        Args: { p_course_id: string; p_user_id: string };
        Returns: boolean;
      };
      community_can_charge: {
        Args: { p_community_id: string };
        Returns: boolean;
      };
      community_analytics: {
        Args: { p_community_id: string; p_days?: number };
        // jsonb — parsed and typed in src/lib/data/community-analytics.ts.
        Returns: unknown;
      };
      touch_live_session: {
        Args: { p_session_id: string };
        Returns: undefined;
      };
      record_editorial_guide_view: {
        Args: { p_guide_id: string; p_visitor_id: string };
        Returns: undefined;
      };
      editorial_guide_view_stats: {
        Args: { p_community_id: string };
        Returns: { guide_id: string; today: number; last_7_days: number; last_30_days: number; all_time: number; readers_30_days: number }[];
      };
      community_has_feature: {
        Args: { p_community_id: string; p_feature: string };
        Returns: boolean;
      };
      community_has_timeline: {
        Args: { p_community_id: string };
        Returns: boolean;
      };
      community_purchased_space_types: {
        Args: { p_community_id: string };
        Returns: string[];
      };
      shared_media_items_from_other_communities: {
        Args: { p_community_id: string; p_limit?: number };
        Returns: {
          id: string;
          community_id: string;
          community_name: string | null;
          community_slug: string | null;
          url: string;
          kind: string;
          title: string;
          creator: string | null;
          description: string;
          image_url: string | null;
          age_min: number | null;
          age_max: number | null;
          verdict: string;
          reason: string | null;
          profanity: string;
          concerns: unknown;
          themes: string[];
          created_at: string;
        }[];
      };
      consume_ai_quota: {
        Args: { p_bucket: string; p_identity: string; p_limit: number };
        Returns: boolean;
      };
      get_invite_preview: {
        Args: { p_code: string };
        Returns: {
          community_name: string | null;
          community_slug: string | null;
          community_logo_url: string | null;
          community_cover_image_url: string | null;
          community_is_public: boolean | null;
          invite_email: string | null;
          valid: boolean;
          reason: string | null;
        }[];
      };
      redeem_invite: {
        Args: { p_code: string };
        Returns: { community_slug: string | null; error: string | null }[];
      };
      user_emails_for_ids: {
        Args: { p_user_ids: string[] };
        Returns: { user_id: string; email: string | null }[];
      };
      find_user_id_by_email: {
        Args: { p_email: string };
        Returns: string | null;
      };
      auth_user_confirmation_state: {
        Args: { p_email: string };
        Returns: {
          user_id: string;
          confirmed: boolean;
        }[];
      };
      event_rsvp_counts: {
        Args: { p_event_ids: string[] };
        Returns: { event_id: string; going: number }[];
      };
      community_slug_for_domain: {
        Args: { p_domain: string };
        Returns: string | null;
      };
      // Admin-only yes/no facts about one person and one space; see
      // src/lib/access/check.ts for the shape and how it's explained.
      access_check: {
        Args: { p_space_id: string; p_user_id: string | null };
        Returns: unknown;
      };
      // A members space marked as a teaser, as a visitor may see it: name,
      // short description, cover and where it sits. Nothing inside it.
      space_teasers: {
        Args: { p_community_id: string };
        Returns: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          image_url: string | null;
          space_type: string;
          sort_order: number;
          show_in_nav: boolean;
          show_as_card: boolean;
          nav_group: string | null;
          gated: boolean;
        }[];
      };
      course_lesson_outline: {
        Args: { p_course_ids: string[] };
        Returns: {
          id: string;
          module_id: string;
          course_id: string;
          community_id: string;
          title: string;
          duration_minutes: number | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
          lesson_type: CourseLessonType;
          live_starts_at: string | null;
          live_ends_at: string | null;
        }[];
      };
      course_quiz_data: {
        Args: { p_course_id: string };
        Returns: {
          quiz_id: string;
          lesson_id: string;
          quiz_title: string;
          pass_percent: number;
          question_id: string | null;
          question_prompt: string | null;
          question_sort: number | null;
          option_id: string | null;
          option_label: string | null;
          option_sort: number | null;
        }[];
      };
      record_member_activity: {
        Args: { p_community_slug?: string | null };
        Returns: void;
      };
      record_auth_event: {
        Args: {
          p_event_type: string;
          p_source?: string | null;
          p_path?: string | null;
          p_host?: string | null;
          p_community_slug?: string | null;
          p_invite_code?: string | null;
        };
        Returns: void;
      };
      grade_quiz: {
        Args: { p_quiz_id: string; p_selected: string[] };
        Returns: { score_percent: number; passed: boolean }[];
      };
    };
  };
};
