import {
  Landmark,
  FlaskConical,
  Church,
  Crown,
  Users,
  Cpu,
  Leaf,
  Shovel,
  Palette,
  Compass,
  Rocket,
  Circle,
  Footprints,
  type LucideIcon,
} from "lucide-react";

// The vocabularies the timeline files things under.
//
// Code lists rather than tables, for the same reason location_type and
// business categories are: a community adds an event far more often than the
// platform adds a category, and a list in code is one edit rather than a
// migration plus a seed plus a backfill. Every column that reads from these is
// plain `text`, NOT an enum — so a community that files something under a word
// we didn't think of gets to keep it, and the UI falls back to showing the raw
// value rather than dropping it.

export type TimelineCategoryKey =
  | "history"
  | "science"
  | "religion"
  | "civilisation"
  | "people"
  | "technology"
  | "nature"
  | "archaeology"
  | "culture"
  | "exploration"
  | "future"
  | "human_origins"
  | "other";

// `string & {}` keeps autocomplete for the built-ins while letting a custom
// value through — the same trick BusinessCategory uses.
export type TimelineCategory = TimelineCategoryKey | (string & {});

export interface TimelineCategoryMeta {
  key: TimelineCategoryKey;
  label: string;
  icon: LucideIcon;
  /** Tailwind classes for the dot and chip. Distinct hues, all readable in both themes. */
  dotClass: string;
  chipClass: string;
}

export const TIMELINE_CATEGORIES: TimelineCategoryMeta[] = [
  { key: "history", label: "History", icon: Landmark, dotClass: "bg-amber-500", chipClass: "bg-amber-500/12 text-amber-700 dark:text-amber-300" },
  { key: "science", label: "Science", icon: FlaskConical, dotClass: "bg-sky-500", chipClass: "bg-sky-500/12 text-sky-700 dark:text-sky-300" },
  { key: "religion", label: "Religion", icon: Church, dotClass: "bg-violet-500", chipClass: "bg-violet-500/12 text-violet-700 dark:text-violet-300" },
  { key: "civilisation", label: "Civilisation", icon: Crown, dotClass: "bg-orange-500", chipClass: "bg-orange-500/12 text-orange-700 dark:text-orange-300" },
  { key: "people", label: "People", icon: Users, dotClass: "bg-rose-500", chipClass: "bg-rose-500/12 text-rose-700 dark:text-rose-300" },
  { key: "technology", label: "Technology", icon: Cpu, dotClass: "bg-cyan-500", chipClass: "bg-cyan-500/12 text-cyan-700 dark:text-cyan-300" },
  { key: "nature", label: "Nature", icon: Leaf, dotClass: "bg-emerald-500", chipClass: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" },
  { key: "archaeology", label: "Archaeology", icon: Shovel, dotClass: "bg-stone-500", chipClass: "bg-stone-500/12 text-stone-700 dark:text-stone-300" },
  { key: "culture", label: "Culture", icon: Palette, dotClass: "bg-pink-500", chipClass: "bg-pink-500/12 text-pink-700 dark:text-pink-300" },
  { key: "exploration", label: "Exploration", icon: Compass, dotClass: "bg-teal-500", chipClass: "bg-teal-500/12 text-teal-700 dark:text-teal-300" },
  { key: "future", label: "Future", icon: Rocket, dotClass: "bg-indigo-500", chipClass: "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300" },
  // HUMAN ORIGINS & EVOLUTION. Its own category rather than "science" or
  // "archaeology", because it is where fossil, genetic and archaeological
  // evidence meet, and readers asked to be able to open it by itself.
  { key: "human_origins", label: "Human Origins & Evolution", icon: Footprints, dotClass: "bg-yellow-700", chipClass: "bg-yellow-700/12 text-yellow-800 dark:text-yellow-300" },
  { key: "other", label: "Other", icon: Circle, dotClass: "bg-slate-400", chipClass: "bg-slate-500/12 text-slate-700 dark:text-slate-300" },
];

const CATEGORY_BY_KEY = new Map(TIMELINE_CATEGORIES.map((c) => [c.key as string, c]));

export function timelineCategory(key: string | null | undefined): TimelineCategoryMeta {
  return CATEGORY_BY_KEY.get(key ?? "") ?? TIMELINE_CATEGORIES[TIMELINE_CATEGORIES.length - 1];
}

/** A category a community invented keeps its own wording rather than becoming "Other". */
export function timelineCategoryLabel(key: string | null | undefined): string {
  if (!key) return "Other";
  const known = CATEGORY_BY_KEY.get(key);
  if (known) return known.label;
  return key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, " ");
}

// ---------------------------------------------------------------------------
// Sources
// ---------------------------------------------------------------------------

// WHERE THE INFORMATION CAME FROM.
//
// A source type answers "what kind of thing is this?" — an excavation report, a
// peer-reviewed paper, a documentary, an encyclopedia entry. It is not a
// viewpoint (see CLAIM_VIEWPOINTS) and it is not a score. A religious text can
// be cited for a conventional date and an academic paper can argue an
// alternative one; keeping the two axes apart is what lets a learner see that.
//
// `tier` is the standard primary / secondary / tertiary distinction taught in
// every research-skills lesson, and it is a FACT ABOUT THE KIND OF DOCUMENT,
// not a ranking of quality. A primary source can be wrong and a tertiary one
// can be excellent. It is surfaced so a learner can notice how far they are
// from the evidence — which is the question this whole feature is built to make
// askable.
export const SOURCE_TIERS = {
  primary: "Primary source",
  secondary: "Secondary source",
  tertiary: "Tertiary / reference source",
} as const;

export type SourceTier = keyof typeof SOURCE_TIERS;

export const TIMELINE_SOURCE_TYPES = [
  { key: "primary", label: "Primary source", tier: "primary", hint: "Made at the time by someone who was there." },
  { key: "archaeological", label: "Archaeological evidence", tier: "primary", hint: "Excavation reports, site records, dated finds." },
  { key: "historical_document", label: "Historical document", tier: "primary", hint: "Charters, chronicles, letters, inscriptions." },
  { key: "religious_text", label: "Religious or sacred text", tier: "primary", hint: "Scripture and commentary." },
  { key: "oral_tradition", label: "Oral tradition or testimony", tier: "primary", hint: "Knowledge carried by telling rather than writing." },
  { key: "government", label: "Government or official record", tier: "primary", hint: "Censuses, registries, state archives, official statistics." },
  { key: "interview", label: "Interview", tier: "primary", hint: "Somebody questioned directly, on the record." },

  { key: "academic_paper", label: "Academic / peer-reviewed", tier: "secondary", hint: "Research that other specialists have checked before publication." },
  { key: "academic_book", label: "Academic book", tier: "secondary", hint: "A scholarly book or monograph." },
  { key: "scientific_study", label: "Scientific study", tier: "secondary", hint: "Dating, measurement or modelling." },
  { key: "book", label: "Book", tier: "secondary", hint: "A published book for a general reader." },
  { key: "documentary", label: "Documentary", tier: "secondary", hint: "A film or series made about the subject." },
  { key: "video", label: "Video or recorded talk", tier: "secondary", hint: "A lecture, a channel, a recorded talk." },
  { key: "newspaper", label: "Newspaper or journalism", tier: "secondary", hint: "Reporting, in print or online." },
  { key: "museum", label: "Museum or institution", tier: "secondary", hint: "A collection, catalogue entry or exhibit." },
  { key: "secondary", label: "Secondary source", tier: "secondary", hint: "Written later, about the event." },
  { key: "modern_interpretation", label: "Modern interpretation", tier: "secondary", hint: "Somebody's reading of the evidence." },

  { key: "wikipedia", label: "Wikipedia", tier: "tertiary", hint: "An encyclopedia anyone can edit. A good place to start and a poor place to stop — follow its references." },
  { key: "encyclopedia", label: "Encyclopedia or reference work", tier: "tertiary", hint: "Britannica, a dictionary, a handbook — a summary of other people's work." },
  { key: "website", label: "Website", tier: "tertiary", hint: "An online article or reference page." },
  { key: "ai_chat", label: "Chat or AI conversation", tier: "tertiary", hint: "A transcript of a conversation with an AI assistant. It is a record of what was said, not evidence for what happened — whatever it pointed you at is the better source." },

  { key: "other", label: "Other", tier: null, hint: "" },
] as const;

export type TimelineSourceType = (typeof TIMELINE_SOURCE_TYPES)[number]["key"];

/** The one type with a form of its own — see the Wikipedia fields in the source panel. */
export const WIKIPEDIA_SOURCE_TYPE = "wikipedia";

/** A shared AI conversation, whose transcript is the whole of the source. */
export const AI_CHAT_SOURCE_TYPE = "ai_chat";

const SOURCE_TYPE_BY_KEY = new Map(TIMELINE_SOURCE_TYPES.map((type) => [type.key as string, type]));

/**
 * Primary, secondary or tertiary — a fact about the kind of document, never a
 * verdict on it. Null for "Other" and for anything a community invented, where
 * asserting a tier would be a guess.
 */
export function sourceTier(key: string | null | undefined): SourceTier | null {
  return (SOURCE_TYPE_BY_KEY.get(key ?? "")?.tier as SourceTier | null) ?? null;
}

export function sourceTierLabel(key: string | null | undefined): string | null {
  const tier = sourceTier(key);
  return tier ? SOURCE_TIERS[tier] : null;
}

// Kinds of source that live at a URL and can be edited after you have cited
// them. For these the access date is not bookkeeping — it is the only thing
// that tells the next reader WHICH version of the page the claim came from.
const WANTS_ACCESS_DATE = new Set(["wikipedia", "encyclopedia", "website", "ai_chat", "video", "newspaper", "documentary"]);

export function sourceTypeWantsAccessDate(key: string | null | undefined): boolean {
  return WANTS_ACCESS_DATE.has(key ?? "");
}

export function sourceTypeHint(key: string | null | undefined): string {
  return SOURCE_TYPE_BY_KEY.get(key ?? "")?.hint ?? "";
}

export function sourceTypeLabel(key: string | null | undefined): string {
  return SOURCE_TYPE_BY_KEY.get(key ?? "")?.label ?? "Other";
}

// ---------------------------------------------------------------------------
// How a date was arrived at
// ---------------------------------------------------------------------------

export const DATING_METHODS = [
  { key: "historical_record", label: "Written contemporary record", hint: "Somebody writing at the time named the date." },
  { key: "regnal_chronology", label: "Regnal chronology", hint: "Counted through a list of kings, reigns or dynasties." },
  { key: "genealogy", label: "Genealogy", hint: "Counted through generations of a family line." },
  { key: "textual_interpretation", label: "Textual interpretation", hint: "Worked out by reading and interpreting a text." },
  { key: "archaeological", label: "Archaeological context", hint: "Where the find sat, and what it sat with." },
  { key: "stratigraphic", label: "Stratigraphy", hint: "Which layer it was in, and what lies above and below." },
  { key: "radiocarbon", label: "Radiocarbon dating", hint: "Carbon-14 decay in organic material." },
  { key: "radiometric", label: "Radiometric dating", hint: "Decay of longer-lived isotopes in rock." },
  {
    key: "uranium_series",
    label: "Uranium-series dating",
    hint:
      "Uranium and thorium decay, usually in carbonate, bone or shell. On BONE it is an open system — uranium moves in " +
      "and out after death — so a bone date is a model, and which model was used changes the answer.",
  },
  {
    key: "amino_acid_racemisation",
    label: "Amino acid racemisation",
    hint:
      "How far the amino acids in a shell or bone have converted from one mirror-image form to the other. It is a " +
      "rate that depends on temperature, so it dates well against a local reference and poorly on its own.",
  },
  {
    key: "fission_track",
    label: "Fission-track dating",
    hint:
      "Counting the damage trails left in a crystal by uranium decaying inside it. Useful on volcanic ash, and it " +
      "carries wide errors — a fission-track age is often quoted with a tolerance as large as half the age itself.",
  },
  {
    key: "luminescence",
    label: "Luminescence (OSL / TL)",
    hint: "How long since a grain of sediment last saw daylight, or a burnt stone was last heated.",
  },
  {
    key: "palaeomagnetism",
    label: "Palaeomagnetism",
    hint: "Matching the magnetic direction locked into rock or sediment against the known record of the field's reversals.",
  },
  {
    key: "sea_level_reconstruction",
    label: "Sea-level reconstruction",
    hint:
      "When a place now underwater was last dry. It dates the DROWNING, which is the latest a thing standing there " +
      "could have been built — never the building of it.",
  },
  {
    key: "stylistic_comparison",
    label: "Stylistic comparison",
    hint: "Dated by resemblance to something else already dated. It inherits every uncertainty of the thing compared to.",
  },
  {
    key: "claimant_inference",
    label: "The claimant's own inference",
    hint:
      "A date reasoned to by the person proposing it, from evidence that does not itself carry that date. Not a " +
      "measurement of anything — which is not the same as being wrong, and is the thing worth being able to see.",
  },
  { key: "dendrochronology", label: "Dendrochronology (tree rings)", hint: "Counting and matching growth rings." },
  { key: "geological", label: "Geological dating", hint: "The rock record, and how long it takes to form." },
  { key: "astronomical", label: "Astronomical calculation", hint: "Eclipses and other sky events that can be calculated backwards." },
  { key: "genetic", label: "Genetic", hint: "Molecular clocks and population genetics." },
  { key: "oral_tradition", label: "Oral tradition", hint: "Generations counted or remembered and passed on by telling." },
  { key: "source_assertion", label: "The source simply states it", hint: "No working is given — the source asserts the date." },
  { key: "estimate", label: "Scholarly estimate", hint: "An informed judgement, not a measurement." },
  { key: "other", label: "Other", hint: "" },
] as const;

export function datingMethodLabel(key: string | null | undefined): string {
  return DATING_METHODS.find((m) => m.key === key)?.label ?? (key ? key.replace(/_/g, " ") : "Not stated");
}

export function datingMethodHint(key: string | null | undefined): string {
  return DATING_METHODS.find((m) => m.key === key)?.hint ?? "";
}

// ---------------------------------------------------------------------------
// Whose chronology this is
//
// A viewpoint labels the FRAMEWORK a date is calculated within — conventional
// Egyptology, a geological timescale, a biblical chronology, an alternative
// one. It is not a ranking and the UI must never render it as one: naming a
// framework says where a number comes from, not whether Relate agrees with it.
//
// Kept separate from source type on purpose. "Academic paper" and "Religious
// text" describe the KIND OF DOCUMENT a claim came from; "Conventional" and
// "Biblical" describe the SYSTEM OF RECKONING it was calculated in. An academic
// paper can argue an alternative chronology and a religious text can be cited
// for a conventional date, so collapsing the two would lose information a
// student needs to compare them.
// ---------------------------------------------------------------------------

// WHOSE ACCOUNT THIS IS.
//
// A viewpoint describes the CLAIM: which body of thought a date comes out of.
// It is not a source type (that describes the document) and it is emphatically
// not a score. Naming a viewpoint says where a number comes from, never whether
// Relate agrees with it — and the UI must keep saying so, because a list with
// "Mainstream" at the top of it is exactly the sort of thing a reader will
// mistake for a ranking if nobody tells them otherwise.
//
// "Mainstream / established view" is the relabelling of what used to be called
// "Conventional". It is the same idea under a clearer name, so every date
// already filed as conventional reads correctly without a backfill — and a
// second, near-identical entry beside it would have been a trap.
//
// The order is editorial, not a hierarchy: the viewpoints most claims will use
// come first so the dropdown is quick, and the comparison panel renders groups
// in this order for the same reason.
export const CLAIM_VIEWPOINTS = [
  {
    key: "conventional",
    label: "Mainstream / established view",
    hint:
      "The generally accepted account in current scholarship — academic research, archaeology, science, textbooks, museums, universities. " +
      "This does NOT mean the claim is unquestionably true. It means this is the broadly accepted interpretation today.",
    blurb: "Where the weight of current scholarship sits today. Not a verdict that it is true, and not permanent.",
    mainstream: true,
  },
  {
    key: "alternative_widespread",
    label: "Widely-held alternative view",
    hint:
      "An alternative reading that a great many people hold, and that most readers will have met before — Atlantis as a real place, " +
      "a young earth counted from scripture. THIS SAYS HOW WIDELY THE IDEA IS HELD AND NOTHING ELSE: a popular alternative and an " +
      "obscure one can be equally unsupported, and being widely believed is not evidence. It is here because \"outside the mainstream\" " +
      "covers both an idea taught in millions of homes and one proposed once in a pamphlet, and a reader deserves to know which they " +
      "are looking at.",
    blurb:
      "Outside the mainstream and held by a great many people. That is about reach, not support — being widely believed is not evidence.",
  },
  {
    key: "alternative",
    label: "Alternative interpretation",
    hint:
      "A reading put forward outside the mainstream account. Naming it alternative says where it sits, not that it is wrong — " +
      "the evidence and the reasoning are shown so a reader can weigh it themselves.",
    blurb: "Put forward outside the mainstream account. That says where it sits, not that it is wrong.",
  },
  { key: "disputed", label: "Disputed / contested claim", hint: "Specialists actively disagree about this one." },
  { key: "historical", label: "Historical account", hint: "As given in the written historical record." },
  { key: "archaeological", label: "Archaeological", hint: "Worked out from physical evidence and site sequences.", mainstream: true },
  { key: "scientific", label: "Scientific", hint: "From measurement, dating or modelling.", mainstream: true },
  { key: "hypothesis", label: "Scientific hypothesis", hint: "Proposed and testable, not yet established." },
  { key: "geological", label: "Geological", hint: "From the rock record and its timescale.", mainstream: true },
  { key: "traditional", label: "Traditional account", hint: "Carried by a tradition or a people's own telling." },
  { key: "oral_tradition", label: "Oral tradition", hint: "Passed on by telling rather than by writing." },
  { key: "indigenous", label: "Indigenous knowledge", hint: "The knowledge of a people about their own history and country." },
  { key: "religious", label: "Religious / sacred tradition", hint: "As held within a religious tradition." },
  { key: "biblical", label: "Biblical chronology", hint: "Calculated from dates given in the Bible." },
  { key: "islamic", label: "Islamic chronology", hint: "Calculated within the Islamic calendar and tradition." },
  { key: "hindu", label: "Hindu chronology", hint: "Calculated within Hindu cosmology and tradition." },
  { key: "community", label: "Personal / community claim", hint: "Somebody's own account, or this community's own reading." },
  { key: "other", label: "Other", hint: "" },
] as const;

export type ClaimViewpoint = (typeof CLAIM_VIEWPOINTS)[number]["key"];

/**
 * The old export name. `chronology` is still the column, and plenty of the code
 * reads better saying "viewpoint", so both names point at one list rather than
 * two lists drifting apart.
 */
export const CHRONOLOGIES = CLAIM_VIEWPOINTS;

const VIEWPOINT_BY_KEY = new Map(CLAIM_VIEWPOINTS.map((viewpoint) => [viewpoint.key as string, viewpoint]));

/** Where a viewpoint sits in the dropdown, so comparison groups render in the same order. */
export function viewpointOrder(key: string | null | undefined): number {
  const index = CLAIM_VIEWPOINTS.findIndex((viewpoint) => viewpoint.key === key);
  return index === -1 ? CLAIM_VIEWPOINTS.length : index;
}

export function viewpointHint(key: string | null | undefined): string {
  return VIEWPOINT_BY_KEY.get(key ?? "")?.hint ?? "";
}

/**
 * The one-line version, for places that show a viewpoint as a column heading.
 *
 * `hint` is written for the editor's dropdown, where somebody is choosing and
 * a full explanation is what they need. The comparison panel prints the same
 * text as a subtitle in a narrow column, and a hint long enough to be useful
 * in a dropdown is long enough there to bury the dates underneath it — the
 * widely-held-alternative column ran to eleven lines of subtitle above a
 * single claim, which reads as a warning notice rather than a label.
 *
 * So: `blurb` where the long form does not fit, and the long form everywhere
 * it still does. Nothing needs a blurb it does not have.
 */
export function viewpointBlurb(key: string | null | undefined): string {
  const entry = VIEWPOINT_BY_KEY.get(key ?? "");
  if (entry && "blurb" in entry && entry.blurb) return entry.blurb;
  return entry?.hint ?? "";
}

/**
 * IS THIS THE CURRENT MAINSTREAM ACADEMIC POSITION?
 *
 * Four viewpoints are: the general mainstream reading, and the three that name
 * the disciplines producing it — scientific, archaeological, geological. Those
 * three are marked because on this timeline they are used for the established
 * finding rather than for a method: a radiometric date on a flood deposit is
 * where current scholarship sits.
 *
 * WHAT IT DELIBERATELY EXCLUDES, and why each:
 *
 *   hypothesis   — proposed and testable, not established. The cyclic
 *                  cosmologies and the Younger Dryas impact hypothesis live
 *                  here, and marking them mainstream would be the single most
 *                  misleading thing this function could do.
 *   historical   — "as given in the written record", which is a kind of source
 *                  rather than a position. The Steady State model uses it, and
 *                  it is emphatically not the current mainstream.
 *   disputed     — specialists actively disagree, so there is no single
 *                  mainstream answer to mark.
 *
 * AND WHAT THE MARK MEANS. Where the weight of current scholarship sits — not
 * that the claim is true, not that the others are wrong, and not permanently.
 * The Steady State model was mainstream once. The UI prints that caveat beside
 * every mark rather than leaving it to be inferred.
 */
export function isMainstreamViewpoint(key: string | null | undefined): boolean {
  const viewpoint = VIEWPOINT_BY_KEY.get(key ?? "");
  return viewpoint != null && "mainstream" in viewpoint && viewpoint.mainstream === true;
}

/**
 * IS THIS EXPLICITLY AN ALTERNATIVE TO THE MAINSTREAM ACCOUNT?
 *
 * The counterpart to isMainstreamViewpoint, and it exists so that marking one
 * pole does not silently demote everything else. A page where only the
 * mainstream claim is boxed tells a reader that everything unboxed is lesser
 * and unexamined; a page where both poles are marked tells them there are two
 * named positions and invites the comparison.
 *
 * Only "alternative" qualifies. A hypothesis is a proposal INSIDE current
 * science rather than an alternative to it, a disputed claim has specialists
 * on both sides, and a traditional or religious account is not competing for
 * the same job — marking any of them as "the alternative" would flatten three
 * different relationships into one.
 */
export function isAlternativeViewpoint(key: string | null | undefined): boolean {
  return key === "alternative" || key === "alternative_widespread";
}

/**
 * Is this an alternative that most readers will already have met?
 *
 * A distinction of REACH, not of merit, and the wording everywhere is chosen so
 * it cannot be read as the second. "Outside the mainstream" currently covers
 * both an idea taught in millions of homes and one proposed once in a pamphlet;
 * a reader deserves to know which is in front of them, and that is a fact about
 * how many people hold the idea rather than about how well supported it is.
 *
 * Being widely believed is not evidence, and the hint says so in as many words.
 */
export function isWidespreadAlternative(key: string | null | undefined): boolean {
  return key === "alternative_widespread";
}

export function chronologyLabel(key: string | null | undefined): string {
  return VIEWPOINT_BY_KEY.get(key ?? "")?.label ?? (key ? key.replace(/_/g, " ") : "Not stated");
}

// ---------------------------------------------------------------------------
// What KIND of record an event is
//
// Not how credible it is. "Religious account" and "Scientific model" describe
// where a record comes from and what sort of claim it makes; neither is a mark
// out of ten, and the UI must never render them as one. A reader who knows they
// are looking at a traditional account rather than an excavation report can
// weigh it themselves — which is the entire point, and is something a
// credibility badge actively prevents.
//
// Nothing sets this automatically. Null means nobody has said.
// ---------------------------------------------------------------------------

export const TIMELINE_EVENT_TYPES = [
  {
    key: "mainstream",
    label: "Mainstream / established view",
    hint:
      "The generally accepted account in current scholarship — research, archaeology, science, textbooks, museums. " +
      "Not a declaration that it is unquestionably true; it is what is broadly accepted today, shown so it can be compared with the rest.",
  },
  { key: "historical", label: "Historical event", hint: "Something recorded as having happened." },
  { key: "scientific_model", label: "Scientific model or event", hint: "An event as described by a scientific model." },
  { key: "traditional_account", label: "Traditional account", hint: "Carried by a tradition or a people's own telling." },
  { key: "religious_account", label: "Religious account", hint: "As given in a religious tradition or text." },
  { key: "archaeological_interpretation", label: "Archaeological interpretation", hint: "A reading of physical evidence." },
  { key: "alternative", label: "Alternative interpretation", hint: "A reading put forward outside the mainstream account." },
  { key: "disputed", label: "Disputed or contested", hint: "Specialists actively disagree about this." },
  { key: "hypothesised", label: "Proposed or hypothesised", hint: "Put forward, not established." },
  { key: "future_prediction", label: "Future prediction", hint: "Expected, calculated or forecast." },
  { key: "planned_future", label: "Planned future event", hint: "Scheduled by someone — a launch, a trip, an anniversary." },
  { key: "other", label: "Other", hint: "" },
] as const;

export type TimelineEventType = (typeof TIMELINE_EVENT_TYPES)[number]["key"];

export function eventTypeHint(key: string | null | undefined): string {
  return TIMELINE_EVENT_TYPES.find((type) => type.key === key)?.hint ?? "";
}

export function eventTypeLabel(key: string | null | undefined): string | null {
  if (!key) return null;
  return (
    TIMELINE_EVENT_TYPES.find((type) => type.key === key)?.label ??
    key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, " ")
  );
}

// ---------------------------------------------------------------------------
// How one record relates to another
//
// A relationship is a claim. "Mu is Lemuria" is something particular writers
// asserted at a particular time, not a fact the database knows — so an edge
// carries a source and a viewpoint the way a date claim does, and the wording
// below is chosen so that no relation reads as a verdict.
//
// The distinction that earned this list its existence is between `associated`
// and `identified`. Later writers TREAT Mu and Lemuria as one thing; that is a
// fact about the literature. Whether they ARE one thing is not established by
// anybody, and an edge that could not tell those apart would have settled it.
// ---------------------------------------------------------------------------

export const EVENT_RELATIONS = [
  {
    key: "precedes",
    label: "Comes before",
    inverse: "Comes after",
    hint: "In this tradition's ordering, this record comes before that one. An ordering claim, which is a real claim even without dates attached.",
  },
  {
    key: "associated",
    label: "Often associated with",
    inverse: "Often associated with",
    hint:
      "Later writers treat these together, or as the same thing. A fact about the literature — NOT a finding that they are the same, which is a different claim that needs its own source.",
  },
  {
    key: "identified",
    label: "Identified with, by a named source",
    inverse: "Identified with, by a named source",
    hint: "A particular source explicitly says these are the same. The source is on the edge, so a reader can see who made the identification rather than meeting it as settled.",
  },
  {
    key: "responds_to",
    label: "Answers or reworks",
    inverse: "Answered or reworked by",
    hint: "This record is a response to that one — an answer to its question, a reworking of its material, or a correction of it.",
  },
  {
    key: "relevant",
    label: "Relevant to, without being evidence for",
    inverse: "Relevant to, without being evidence for",
    hint:
      "Connected by subject or geography and nothing more. The relation exists so that genuinely relevant things can be linked WITHOUT the link being read as support.",
  },
  {
    key: "evidence_for",
    label: "Offered as evidence for",
    inverse: "Has this offered as evidence",
    hint: "Somebody puts this forward as evidence for that. Who does, and on what grounds, is on the edge.",
  },
  {
    key: "source_of",
    label: "Supplied the material for",
    inverse: "Draws its material from",
    hint: "This record is where the other one's material comes from — a text, a testimony, an excavation.",
  },
  { key: "related", label: "Worth reading alongside", inverse: "Worth reading alongside", hint: "A pointer, in no particular direction." },
  // KINSHIP AND MEMBERSHIP, added for the Okomilo / Avhianwu genealogy, which
  // could not be stated with the keys above without either inflating
  // "associated" into descent or losing the descent altogether.
  //
  // Neither key says the relationship is PROVEN. Whose claim it is lives on the
  // edge's viewpoint — "community" for family testimony, "oral_tradition" for a
  // community genealogy — and a gap in the documented line is a missing edge,
  // never an edge marked uncertain.
  {
    key: "child_of",
    label: "Child of, according to",
    inverse: "Parent of, according to",
    hint:
      "A parent–child relationship as a named source states it — family testimony, a register, or a traditional genealogy. The viewpoint says which; an oral genealogy is not a birth record.",
  },
  {
    key: "part_of",
    label: "Part of",
    inverse: "Includes",
    hint: "A family within a quarter, a quarter within a village, a village within a clan — as the cited source describes the structure.",
  },
  // HUMAN ORIGINS. Evolutionary relationships are hypotheses, so every one of
  // these is a claim with a source and a viewpoint on the edge. The family
  // tree draws an edge whose viewpoint is mainstream ("conventional") as a
  // SOLID line, and anything else ("hypothesis", "disputed") as DASHED.
  {
    key: "possible_ancestor_of",
    label: "Possibly ancestral to",
    inverse: "Possibly descended from",
    hint:
      "A proposed ancestor–descendant relationship between two populations or species, as the cited research argues it. Fossils almost never prove direct descent; the viewpoint says how widely the proposal is accepted.",
  },
  {
    key: "shares_ancestor_with",
    label: "Shares a common ancestor with",
    inverse: "Shares a common ancestor with",
    hint: "Two branches that split from one ancestral population, neither descended from the other — sister lineages.",
  },
  {
    key: "interbred_with",
    label: "Interbred with",
    inverse: "Interbred with",
    hint: "Genetic evidence (DNA in fossils or in living people) shows the two populations had children together.",
  },
  {
    key: "specimen_of",
    label: "A fossil assigned to",
    inverse: "Has this fossil assigned to it",
    hint: "This specimen has been attributed to that species by the researchers named. Attributions can be argued over and changed.",
  },
  {
    key: "discovery_of",
    label: "The modern discovery of",
    inverse: "Discovered in modern times",
    hint: "Links the date something was found (or recognised) to the record of how old it is. Two different dates, one object.",
  },
] as const;

export type EventRelationKey = (typeof EVENT_RELATIONS)[number]["key"];
export type EventRelation = EventRelationKey | (string & {});

const RELATION_BY_KEY = new Map(EVENT_RELATIONS.map((relation) => [relation.key as string, relation]));

/** How this edge reads from the record it points AT, rather than from the one it starts at. */
export function relationLabel(key: string | null | undefined, direction: "from" | "to" = "from"): string {
  const known = RELATION_BY_KEY.get(key ?? "");
  if (known) return direction === "from" ? known.label : known.inverse;
  if (!key) return "Related to";
  return key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, " ");
}

export function relationHint(key: string | null | undefined): string {
  return RELATION_BY_KEY.get(key ?? "")?.hint ?? "";
}

// ---------------------------------------------------------------------------
// WHAT KIND OF CLAIM ABOUT TIME THIS IS
//
// The timeline has always been able to say WHEN a source puts something and
// WHOSE framework that belongs to. What it could not say is what kind of
// temporal assertion is being made at all — and on the age of the universe
// that is the whole argument rather than a detail.
//
// "13.8 billion years ago" and "4004 BCE" are both numbers on the same axis,
// and they are not the same kind of statement: one is a parameter fitted to
// observations and revised when the observations improve, the other is the
// output of an addition somebody performed on genealogies. A reader who cannot
// tell those apart has been taught that all dating is one activity.
//
// And the last four are the reason the column exists. A model asserting that
// the universe has no first moment is making a claim about time — a strong one,
// argued for in named papers — not failing to supply a date. Everything above
// is POSITIONED; everything below asserts something a position cannot express.
// ---------------------------------------------------------------------------

export const TEMPORAL_CLAIM_TYPES = [
  {
    key: "absolute_date",
    label: "A date",
    positioned: true,
    hint: "A specific date, given as such — 14 October 1066. What most records on a timeline are.",
  },
  {
    key: "approximate_date",
    label: "An approximate date",
    positioned: true,
    hint: "A date the source itself hedges — “c. 2560 BCE”. The hedge belongs to the source, not to us.",
  },
  {
    key: "date_range",
    label: "A range",
    positioned: true,
    hint: "Somewhere between two dates, with the source declining to narrow it further.",
  },
  {
    key: "years_ago",
    label: "Counted back from now",
    positioned: true,
    hint:
      "Stated as an age rather than as a calendar year — “about 12,000 years ago”. The calendar date is then arithmetic, " +
      "and it moves as the year the source was written recedes.",
  },
  {
    key: "calculated_date",
    label: "A calculated date",
    positioned: true,
    hint:
      "Derived by somebody's reckoning from other material rather than measured or recorded — Ussher's 4004 BCE, added up " +
      "from genealogies. The calculation is the claim, and whose it is matters.",
  },
  {
    key: "relative_date",
    label: "Fixed against another event",
    positioned: true,
    hint: "Dated by its distance from something else rather than against a calendar.",
  },
  { key: "before_event", label: "Before another event", positioned: true, hint: "Known only to be earlier than something else." },
  { key: "after_event", label: "After another event", positioned: true, hint: "Known only to be later than something else." },
  {
    key: "explicit_date",
    label: "A date the source states",
    positioned: true,
    hint: "The source names the date itself, in its own words, rather than leaving it to be worked out.",
  },
  {
    key: "traditional_date",
    label: "A date the tradition gives",
    positioned: true,
    hint:
      "Carried by a tradition rather than measured or calculated — the date the tradition itself places the event at. " +
      "How it was arrived at is usually not recoverable, and saying so is more honest than assigning a method.",
  },
  {
    key: "genealogical_date",
    label: "Counted through generations",
    positioned: true,
    hint:
      "Reached by adding up a line of descent — so many generations, at so many years each. The result is only as firm as " +
      "the genealogy and the assumed generation length, and different chronologists reach different years from the same list.",
  },
  {
    key: "archaeological_date",
    label: "From excavation",
    positioned: true,
    hint: "Dated from what was dug up and the layers it sat in. It dates the DEPOSIT, which is not automatically the event a story describes.",
  },
  {
    key: "geological_date",
    label: "From the rock and sediment record",
    positioned: true,
    hint: "Dated from physical traces — sediments, cores, landforms, shorelines. Establishes that something physical happened, not what anybody later said about it.",
  },
  {
    key: "radiometric_date",
    label: "Radiometrically dated",
    positioned: true,
    hint: "From the decay of isotopes in the material itself. Carries a stated laboratory uncertainty, which belongs on the claim rather than being rounded away.",
  },
  {
    key: "estimated_range",
    label: "An estimated range",
    positioned: true,
    hint: "A span somebody proposes as the likely window, without narrowing it further. The width is part of the claim.",
  },
  {
    key: "proposed_correlation",
    label: "A proposed correlation",
    positioned: true,
    hint:
      "Somebody has suggested this record lines up with a dated event elsewhere. A PROPOSAL ABOUT A RELATIONSHIP, not a dating of the " +
      "record itself — the correlation is the claim, and who made it is the interesting part.",
  },
  {
    key: "date_of_first_known_record",
    label: "When it was first written down",
    positioned: true,
    hint:
      "The earliest surviving version, which is a fact about the manuscript rather than about the event. A story recorded in 650 CE " +
      "may be far older; the record date is what can actually be checked.",
  },

  // --- Nothing below here goes on the axis ---------------------------------
  {
    key: "cyclic",
    label: "A repeating cycle",
    positioned: false,
    hint:
      "Time as a cycle rather than a line: the span repeats, and asking which one we are in is a different question from " +
      "when it started. A length within such a cycle has no position either.",
  },
  {
    key: "eternal",
    label: "Eternal",
    positioned: false,
    hint: "Asserted to have always existed and to have no end. Not a date anybody has failed to find.",
  },
  {
    key: "no_beginning",
    label: "No finite beginning",
    positioned: false,
    hint:
      "Asserted to have no first moment. A positive claim about time — the classical Steady State model argues for it — and " +
      "not a gap in the record. It has no place on the axis because it claims none.",
  },
  {
    key: "primordial",
    label: "In the first times",
    positioned: false,
    hint:
      "Placed in an originating age before ordinary reckoning — the beginning of the world, the time of the ancestors, a previous " +
      "creation. Giving it a BCE year would answer a question the tradition does not ask.",
  },
  {
    key: "previous_world",
    label: "In a previous world or age",
    positioned: false,
    hint:
      "The account places the event in an earlier world that ended, within a sequence of such worlds. Its position is relative to the " +
      "other ages, not to a calendar.",
  },
  {
    key: "unknown",
    label: "Explicitly not known",
    positioned: false,
    hint: "The source says the date is not known, which is different from nobody having filled it in.",
  },
] as const;

export type TemporalClaimTypeKey = (typeof TEMPORAL_CLAIM_TYPES)[number]["key"];
export type TemporalClaimType = TemporalClaimTypeKey | (string & {});

const TEMPORAL_TYPE_BY_KEY = new Map(TEMPORAL_CLAIM_TYPES.map((type) => [type.key as string, type]));

export function temporalTypeLabel(key: string | null | undefined): string | null {
  if (!key) return null;
  return TEMPORAL_TYPE_BY_KEY.get(key)?.label ?? key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, " ");
}

export function temporalTypeHint(key: string | null | undefined): string {
  return TEMPORAL_TYPE_BY_KEY.get(key ?? "")?.hint ?? "";
}

/**
 * Does a claim of this kind belong on the axis?
 *
 * The database asks the same question in a CHECK constraint, and the two lists
 * must agree: these four are exactly the types permitted a null start_year.
 * Unknown keys are treated as positioned, which is the safe direction — a claim
 * WITH a date whose type we do not recognise still draws correctly.
 */
export function temporalTypeIsPositioned(key: string | null | undefined): boolean {
  const known = TEMPORAL_TYPE_BY_KEY.get(key ?? "");
  return known ? known.positioned : true;
}

// ---------------------------------------------------------------------------
// HOW THE SOURCE EXPRESSED THE DATE
//
// Storage is always an astronomical year. This says what frame it came out of,
// and it exists because "14,600 years ago" and "14,600 BCE" differ by 1,950
// years — enough to move a tradition from the end of the Younger Dryas to
// nowhere near it, and to manufacture a correlation that is pure arithmetic.
//
// Keeping the frame means the claim can be re-derived, and means the UI can
// say "12,000 years ago, counted from 1926" instead of presenting our own
// subtraction as the source's words.
// ---------------------------------------------------------------------------

export const DATE_CONVENTIONS = [
  {
    key: "calendar",
    label: "A calendar year",
    needsReference: false,
    hint: "The source names a year — 4004 BC, 1650. It counts from nothing, so there is no reference year.",
  },
  {
    key: "before_present",
    label: "Before present (BP)",
    needsReference: true,
    hint:
      "The scientific convention, where “present” is fixed at 1950 — radiocarbon's zero, held still so a published date does not " +
      "drift as the years pass. 14,600 BP is about 12,650 BCE, not 14,600 BCE.",
  },
  {
    key: "years_ago",
    label: "“Years ago”, from the source's own time",
    needsReference: true,
    hint:
      "The source says “about 12,000 years ago” and means ago from when IT was written. Churchward writing in 1926 counts from 1926. " +
      "The reference year is part of the claim, not a detail.",
  },
  {
    key: "relative",
    label: "Counted from another event",
    needsReference: false,
    hint: "“Nine thousand years before Solon.” The figure is an interval, and turning it into a year requires dating the other end.",
  },
  { key: "unknown", label: "Not recorded", needsReference: false, hint: "The convention behind the figure is not known." },
] as const;

export type DateConventionKey = (typeof DATE_CONVENTIONS)[number]["key"];

const CONVENTION_BY_KEY = new Map(DATE_CONVENTIONS.map((convention) => [convention.key as string, convention]));

export function dateConventionLabel(key: string | null | undefined): string | null {
  if (!key) return null;
  return CONVENTION_BY_KEY.get(key)?.label ?? key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, " ");
}

export function dateConventionHint(key: string | null | undefined): string {
  return CONVENTION_BY_KEY.get(key ?? "")?.hint ?? "";
}

/** Does "ago" mean anything for this convention? The database asks the same question. */
export function conventionNeedsReferenceYear(key: string | null | undefined): boolean {
  return CONVENTION_BY_KEY.get(key ?? "")?.needsReference ?? false;
}

// ---------------------------------------------------------------------------
// WHAT THE STORY CONTAINS
//
// Most flood traditions have no date, and the ones that do got it from a later
// chronographer. So dates are the wrong axis for comparing them — and
// comparison is the whole educational point. What CAN be compared is
// structure: a warning, a vessel, a mountain, birds released, a sign after.
//
// THE RULE, and it is the only thing that makes the comparison worth anything:
// a motif is recorded ONLY where the cited source contains it. An unmarked
// motif means "not found in the source", never "absent from the tradition".
// A grid filled in from memory would invent the parallels it exists to test,
// which is exactly how "all flood myths are the same story" gets manufactured.
// ---------------------------------------------------------------------------

export const NARRATIVE_MOTIFS = [
  // How it begins
  { key: "divine_warning", label: "Warned by a god or spirit", group: "Warning" },
  { key: "human_warning", label: "Warned by a person", group: "Warning" },
  { key: "animal_warning", label: "Warned by an animal", group: "Warning" },
  { key: "no_warning", label: "No warning given", group: "Warning" },

  // Why it happens
  { key: "divine_punishment", label: "Sent as punishment", group: "Cause" },
  { key: "human_behaviour", label: "Caused by how people behaved", group: "Cause" },
  { key: "natural_catastrophe", label: "A natural catastrophe, not a judgement", group: "Cause" },
  { key: "conflict_of_powers", label: "A struggle between powers or beings", group: "Cause" },
  { key: "unknown_mechanism", label: "Mechanism not given", group: "Cause" },

  // What the water does
  { key: "prolonged_rain", label: "Prolonged rain", group: "Mechanism" },
  { key: "rising_sea", label: "The sea rises", group: "Mechanism" },
  { key: "tsunami_wave", label: "A single great wave", group: "Mechanism" },
  { key: "river_flood", label: "A river floods", group: "Mechanism" },
  { key: "waters_from_below", label: "Water comes up from below", group: "Mechanism" },
  { key: "glacial_flood", label: "Ice or meltwater", group: "Mechanism" },
  { key: "deadly_winter", label: "A killing winter rather than water", group: "Mechanism" },
  { key: "fire_and_flood", label: "Fire as well as water", group: "Mechanism" },

  // Who and what comes through
  { key: "chosen_survivor", label: "One chosen survivor", group: "Survival" },
  { key: "family_survives", label: "A family survives", group: "Survival" },
  { key: "few_survive", label: "A few people survive", group: "Survival" },
  { key: "animals_preserved", label: "Animals preserved", group: "Survival" },
  { key: "plants_preserved", label: "Plants or seeds preserved", group: "Survival" },

  // How
  { key: "boat", label: "A boat or ark", group: "Refuge" },
  { key: "raft", label: "A raft", group: "Refuge" },
  { key: "container", label: "A chest, gourd or drum", group: "Refuge" },
  { key: "mountain_refuge", label: "High ground or a mountain", group: "Refuge" },
  { key: "underground_refuge", label: "Underground", group: "Refuge" },
  { key: "enclosure", label: "A built enclosure", group: "Refuge" },
  { key: "tree_refuge", label: "A tree", group: "Refuge" },
  { key: "carried_by_animal", label: "Carried or saved by an animal", group: "Refuge" },

  // Afterwards
  { key: "birds_released", label: "Birds released to find land", group: "Afterwards" },
  { key: "waters_recede", label: "The waters go down", group: "Afterwards" },
  { key: "sacrifice_after", label: "A sacrifice or offering after", group: "Afterwards" },
  { key: "sign_given", label: "A sign or promise afterwards", group: "Afterwards" },
  { key: "repopulation", label: "The world is repeopled", group: "Afterwards" },
  { key: "humanity_remade", label: "Humanity is made again, differently", group: "Afterwards" },
  { key: "earth_diver", label: "Earth brought up from under the water", group: "Afterwards" },
  { key: "land_drained", label: "Someone drains the water away", group: "Afterwards" },

  // Shape of the account
  { key: "previous_world_destroyed", label: "An earlier world ended", group: "Shape" },
  { key: "multiple_floods", label: "More than one flood", group: "Shape" },
] as const;

export type NarrativeMotifKey = (typeof NARRATIVE_MOTIFS)[number]["key"];

const MOTIF_BY_KEY = new Map(NARRATIVE_MOTIFS.map((motif) => [motif.key as string, motif]));

export function motifLabel(key: string | null | undefined): string {
  if (!key) return "";
  return MOTIF_BY_KEY.get(key)?.label ?? key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, " ");
}

export function motifGroup(key: string | null | undefined): string | null {
  return MOTIF_BY_KEY.get(key ?? "")?.group ?? null;
}

/** The motif groups in reading order, each with the motifs present in the given set. */
export function groupMotifs(keys: string[]): { group: string; motifs: { key: string; label: string }[] }[] {
  const order: string[] = [];
  const byGroup = new Map<string, { key: string; label: string }[]>();
  for (const motif of NARRATIVE_MOTIFS) {
    if (!keys.includes(motif.key)) continue;
    if (!byGroup.has(motif.group)) {
      byGroup.set(motif.group, []);
      order.push(motif.group);
    }
    byGroup.get(motif.group)!.push({ key: motif.key, label: motif.label });
  }
  return order.map((group) => ({ group, motifs: byGroup.get(group)! }));
}

// ---------------------------------------------------------------------------
// WHAT KIND OF PICTURE THIS IS
//
// A photograph of a flood deposit and a Victorian painting of Noah are both
// images attached to a record, and they are not the same kind of thing at all.
// One shows the evidence. The other shows how somebody imagined the story
// eighteen centuries after anybody wrote it down.
//
// Pictures are the most persuasive thing on a page and the least examined. A
// reader who scrolls past a dramatic painting of the Deluge has been given an
// impression of certainty that no claim on the record supports, and captions
// alone do not fix it: a caption is read as a label for the picture, not as a
// statement about its evidential status.
//
// So every picture says what KIND it is, and the hint says what it is and is
// not evidence of. This is the same move the record makes everywhere else —
// "relevant to, without being evidence for" — applied to images.
//
// THE ORDER IS DELIBERATE: closest to the evidence first, furthest last.
// ---------------------------------------------------------------------------

export const MEDIA_KINDS = [
  {
    key: "evidence_photograph",
    label: "Photograph of the evidence",
    hint: "A photograph of the thing itself — the deposit, the excavation, the specimen. As close to the evidence as a picture gets.",
  },
  {
    key: "manuscript",
    label: "The text itself",
    hint:
      "A photograph of the manuscript, tablet or inscription. It shows what actually survives, which is usually far less and far later than the story it carries.",
  },
  {
    key: "artefact",
    label: "The object",
    hint: "A photograph of an object held in a collection. It shows the object; what the object means is an interpretation and belongs in the text.",
  },
  {
    key: "site",
    label: "The place",
    hint: "A photograph of the location. Places look the same whether or not the events attached to them happened.",
  },
  {
    key: "scientific_figure",
    label: "Figure from a study",
    hint: "A chart, core, section or map published as part of the research. Read it with the paper it came from, not on its own.",
  },
  {
    key: "map",
    label: "Map",
    hint: "A map. Worth checking what it shows as established and what it shows as proposed, because maps rarely distinguish the two.",
  },
  {
    key: "diagram",
    label: "Diagram",
    hint: "An explanatory diagram, made to teach rather than to record.",
  },
  {
    key: "portrait",
    label: "Portrait",
    hint: "A picture of a person who made or recorded a claim. Evidence about them, not about what they claimed.",
  },
  {
    key: "reconstruction",
    label: "Reconstruction",
    hint:
      "Somebody's informed reconstruction. The parts resting on evidence and the parts filled in by inference look identical once drawn, which is what makes a reconstruction persuasive well beyond its warrant.",
  },
  {
    key: "later_artwork",
    label: "Later artwork",
    hint:
      "Made long after the events it shows, by somebody picturing a tradition rather than witnessing anything. A record of how the story has been imagined — never evidence about what happened.",
  },
  // -------------------------------------------------------------------------
  // HUMAN REMAINS AND THE THINGS MISTAKEN FOR THEM.
  //
  // Added for the tallest-humans dataset, where the single most important
  // question a reader can ask of a picture is "is that a person, a body, or
  // somebody's idea of one?" A photograph of a living man, a photograph of his
  // articulated skeleton, an 1842 drawing of the museum that held it and a
  // bronze statue outside a shop in Alton are four different kinds of evidence
  // and they are routinely reproduced as though they were one.
  // -------------------------------------------------------------------------
  {
    key: "human_remains",
    label: "Photograph of human remains",
    hint:
      "A photograph of an actual body, skeleton or bone. The strongest evidence this kind of record can carry, and the kind most often faked — check that the identification of WHOSE remains they are rests on something other than the caption.",
  },
  {
    key: "museum_specimen",
    label: "Museum specimen",
    hint:
      "A photograph of remains or an object as held in a collection, ideally with an accession number. The number is what makes the claim checkable by somebody who was not there.",
  },
  {
    key: "excavation_context",
    label: "Excavation photograph",
    hint:
      "Remains photographed where they were found. Shows the context that a specimen on a museum shelf has already lost — and is also where scale is most easily misrepresented.",
  },
  {
    key: "personal_artefact",
    label: "Something that belonged to them",
    hint:
      "A shoe, a ring, a chair, a walking stick. Evidence about a body without being the body, and often the only physical trace left when remains do not survive. A shoe is evidence of a foot, not of a height.",
  },
  {
    key: "replica",
    label: "Replica or memorial",
    hint:
      "A cast, model, waxwork or statue. It may be accurate and it is still not the thing — a life-size bronze is a sculptor's reading of measurements, and photographs of it circulate as photographs of the person.",
  },
  {
    key: "unverified_image",
    label: "Unverified image",
    hint:
      "Circulates with a claim attached that nobody here has been able to trace to a source. Kept so the claim can be examined rather than quietly dropped, and marked so it is never mistaken for evidence.",
  },
  {
    key: "known_manipulation",
    label: "Known manipulation",
    hint:
      "Demonstrably altered, composited, miscaptioned or generated, and shown ONLY as an example of the alteration. Where the untouched original is known it belongs beside this one, because the pair teaches more than either alone.",
  },
  {
    key: "hoax_object",
    label: "Photograph of a manufactured object",
    hint:
      "A real photograph of a real object that was made to be taken for something it is not — the Cardiff Giant being the case this exists for. The photograph is genuine evidence; what it is evidence OF is a carving, not a body. The distinction is the whole point and it is never left to the caption.",
  },
  {
    key: "historical_document",
    label: "Historical document",
    hint:
      "A show bill, advertisement, newspaper page, broadside or catalogue entry, photographed or scanned. Evidence of what was CLAIMED at the time, which is a different thing from evidence of what was true — and a poster's figure is a selling point before it is a measurement.",
  },
  {
    key: "comparison_chart",
    label: "Height or size comparison graphic",
    hint:
      "A figure drawn to put bodies side by side, whether in an 1890s newspaper or a modern infographic. It inherits every error of the numbers it was drawn from and adds the authority of a picture. Never a source for a measurement.",
  },
  {
    key: "engraving",
    label: "Engraving, etching or print from life",
    hint:
      "A print made from observation while the subject was alive. Not a photograph and not a later artwork: it is contemporary testimony passed through an engraver's hand, and the hand is part of what you are looking at.",
  },
] as const;

export type MediaKindKey = (typeof MEDIA_KINDS)[number]["key"];

const MEDIA_KIND_BY_KEY = new Map(MEDIA_KINDS.map((kind) => [kind.key as string, kind]));

export function mediaKindLabel(key: string | null | undefined): string | null {
  if (!key) return null;
  return MEDIA_KIND_BY_KEY.get(key)?.label ?? key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, " ");
}

export function mediaKindHint(key: string | null | undefined): string {
  return MEDIA_KIND_BY_KEY.get(key ?? "")?.hint ?? "";
}

/**
 * Is a picture of this kind liable to be mistaken for evidence about the event?
 *
 * Only two kinds are, and they are the two that most often illustrate a
 * tradition. Their hint is printed in full rather than tucked behind a tooltip.
 */
export function mediaKindNeedsWarning(key: string | null | undefined): boolean {
  // Anything that is not a record of the thing itself has to say so on its
  // face. "Replica" joins the original two because a photograph of a statue of
  // a man is the most persuasive kind of wrong this dataset can be; the last
  // two because an image with no provenance, and an image known to be altered,
  // must never be able to sit silently in a gallery next to evidence.
  return (
    key === "later_artwork" ||
    key === "reconstruction" ||
    key === "replica" ||
    key === "unverified_image" ||
    key === "known_manipulation" ||
    // A photograph of the Cardiff Giant is a real photograph of a real thing,
    // which is exactly why it needs the warning: everything about it reads as
    // evidence except what it is evidence of.
    key === "hoax_object" ||
    // Both of these are pictures of CLAIMS. A show bill and a comparison chart
    // look like documentation and are advertising and arithmetic respectively.
    key === "historical_document" ||
    key === "comparison_chart"
  );
}

/**
 * IS THIS A PHOTOGRAPH?
 *
 * A predicate rather than a stored boolean, because a stored `is_photograph`
 * can disagree with `shows`, and then there are two answers to one question.
 *
 * An engraving of a person is not a photograph of them. For anybody who died
 * before photography, the engraving is the only likeness there is — so filing
 * it as a photograph does not merely mislabel a file, it invents a kind of
 * record that never existed for that person.
 */
export function mediaKindIsPhotograph(key: string | null | undefined): boolean {
  return (
    key === "evidence_photograph" ||
    key === "human_remains" ||
    key === "museum_specimen" ||
    key === "excavation_context" ||
    key === "hoax_object" ||
    key === "artefact" ||
    key === "site" ||
    key === "personal_artefact"
  );
}

/** Drawn, engraved, printed or diagrammed rather than exposed to light. */
export function mediaKindIsIllustration(key: string | null | undefined): boolean {
  return (
    key === "engraving" ||
    key === "later_artwork" ||
    key === "reconstruction" ||
    key === "diagram" ||
    key === "comparison_chart" ||
    key === "map"
  );
}

/**
 * Does this picture show something manufactured to be mistaken for a body?
 *
 * Separate from mediaKindIsPhotograph, and deliberately so: the Cardiff Giant
 * photographs are BOTH. It is a real photograph AND the thing photographed is
 * a carving. A schema that forced a choice between those two would lose the
 * fact that makes the case interesting.
 */
export function mediaKindIsFabricatedSubject(key: string | null | undefined): boolean {
  return key === "hoax_object";
}

// ---------------------------------------------------------------------------
// What KIND of periodisation a time period is
//
// The most useful single fact about a named stretch of time, and the one a
// timeline normally hides. "Mesozoic" and "Bronze Age" look alike on a strip
// and are not alike at all: one has a base defined by a marker in a named rock
// section that a standards body ratified, and the other is a convention that
// begins at different times in different places and that no body has ever
// ratified or could. A reader who cannot tell them apart has been taught that
// all chronology is the same kind of knowledge.
// ---------------------------------------------------------------------------

export const PERIOD_TYPES = [
  {
    key: "formal_scientific",
    label: "Formal scientific period",
    hint:
      "Defined and ratified by a standards body — for geological time, the International Commission on Stratigraphy. " +
      "Its base is a marker in a named rock section, and its dates are revised as that marker is re-dated.",
  },
  {
    key: "archaeological",
    label: "Archaeological convention",
    hint:
      "A periodisation archaeologists use for a material or technological pattern. It begins and ends at different times " +
      "in different regions, and different regional traditions draw it differently. Nobody ratifies it.",
  },
  {
    key: "historical",
    label: "Historical convention",
    hint:
      "A convention of historians, usually with an origin in one region's history. Useful, argued over, and not a description " +
      "of anything that happened everywhere at once.",
  },
  {
    key: "educational",
    label: "Teaching umbrella",
    hint:
      "A span grouped together to make it teachable — not a unit any discipline formally recognises. " +
      "Shown as one so a reader knows the difference.",
  },
] as const;

export type PeriodTypeKey = (typeof PERIOD_TYPES)[number]["key"];
export type PeriodType = PeriodTypeKey | (string & {});

const PERIOD_TYPE_BY_KEY = new Map(PERIOD_TYPES.map((type) => [type.key as string, type]));

export function periodTypeLabel(key: string | null | undefined): string {
  if (!key) return "Period";
  return PERIOD_TYPE_BY_KEY.get(key)?.label ?? key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, " ");
}

export function periodTypeHint(key: string | null | undefined): string {
  return PERIOD_TYPE_BY_KEY.get(key ?? "")?.hint ?? "";
}

// ---------------------------------------------------------------------------
// The lanes Compare mode reads
//
// Only ever used to SEED a community's timeline_tracks on request — once
// created they are the community's own rows, renameable and deletable. Nothing
// reads this list at render time, so a community that deletes "Europe" doesn't
// get it back on the next deploy.
// ---------------------------------------------------------------------------

export const STARTER_TRACKS: { name: string; slug: string; kind: "region" | "theme"; color: string }[] = [
  { name: "Ancient Egypt", slug: "ancient-egypt", kind: "region", color: "#c98a2e" },
  { name: "Mesopotamia", slug: "mesopotamia", kind: "region", color: "#b4603a" },
  { name: "China", slug: "china", kind: "region", color: "#b23b3b" },
  { name: "India", slug: "india", kind: "region", color: "#c2632f" },
  { name: "The Americas", slug: "the-americas", kind: "region", color: "#2f8f6b" },
  { name: "Africa", slug: "africa", kind: "region", color: "#8a6b2f" },
  { name: "Europe", slug: "europe", kind: "region", color: "#3f6fa8" },
  { name: "Science", slug: "science", kind: "theme", color: "#2f7fa8" },
  { name: "Religion", slug: "religion", kind: "theme", color: "#7a52a8" },
  { name: "Technology", slug: "technology", kind: "theme", color: "#2f8fa0" },
];

// The palette a lane falls back to when nobody has picked it a colour.
export const TRACK_PALETTE = ["#4d6a52", "#b4603a", "#3f6fa8", "#8a6b2f", "#7a52a8", "#2f8f6b", "#b23b3b", "#2f7fa8", "#c98a2e", "#5a6b7a"];

export function trackColor(color: string | null | undefined, index: number): string {
  return color ?? TRACK_PALETTE[index % TRACK_PALETTE.length];
}

// ---------------------------------------------------------------------------
// HOW GOOD IS THE EVIDENCE THAT THESE REMAINS EXISTED AND MEASURED WHAT IS
// CLAIMED?
//
// This is deliberately NOT a scale from good to bad, and it is not a score.
// Each key names a DIFFERENT SITUATION a reader can reason about. "Historical
// report, remains lost" is not a polite way of saying "probably false" — an
// 1885 newspaper is genuine evidence that a claim was made, and sometimes that
// a digging happened, and no evidence at all about what a bone measured. The
// point of the vocabulary is to let somebody see which situation they are in.
//
// The ordering below runs from what can be checked today to what cannot, and
// two keys at the end are about the claim rather than the bones.
// ---------------------------------------------------------------------------

export const EVIDENCE_STATUSES = [
  {
    key: "verified_physical_remains",
    label: "Verified physical remains",
    hint:
      "The remains exist, are held somewhere nameable, and have been examined. An accession number and a modern measurement is as strong as this dataset gets.",
  },
  {
    key: "strongly_documented",
    label: "Strongly documented",
    hint:
      "No remains to examine, but contemporary documentation is abundant and independent — medical records, official measurements, photographs with scale, multiple witnesses who did not copy each other.",
  },
  {
    key: "historical_report_remains_lost",
    label: "Historical report — remains lost",
    hint:
      "A report survives and the bones do not. The report is real evidence that a claim was made, and tells you nothing reliable about what was measured. Most nineteenth-century finds are here.",
  },
  {
    key: "disputed",
    label: "Disputed",
    hint: "Specialists disagree, in print, on grounds a reader can follow. The disagreement is the finding.",
  },
  {
    key: "misidentified",
    label: "Misidentified",
    hint:
      "Something was genuinely found and it was not what was claimed — animal bone, a disturbed multiple burial, a cast. The discovery is real; the identification failed.",
  },
  {
    key: "known_hoax",
    label: "Known hoax",
    hint:
      "Demonstrated fabrication, with the demonstration cited. Kept on the record, because deleting hoaxes is how they get rediscovered.",
  },
  {
    key: "unresolved",
    label: "Unresolved",
    hint:
      "Nobody has established what this was, including this dataset. Distinct from disputed: there is no argument in progress, only an unanswered question.",
  },
] as const;

export type EvidenceStatusKey = (typeof EVIDENCE_STATUSES)[number]["key"];

const EVIDENCE_STATUS_BY_KEY = new Map(EVIDENCE_STATUSES.map((s) => [s.key as string, s]));

export function evidenceStatusLabel(key: string | null | undefined): string | null {
  if (!key) return null;
  return EVIDENCE_STATUS_BY_KEY.get(key)?.label ?? key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, " ");
}

export function evidenceStatusHint(key: string | null | undefined): string | null {
  if (!key) return null;
  return EVIDENCE_STATUS_BY_KEY.get(key)?.hint ?? null;
}

/** Statuses where no examinable remains underlie the figure. */
export function evidenceStatusLacksRemains(key: string | null | undefined): boolean {
  return (
    key === "historical_report_remains_lost" ||
    key === "disputed" ||
    key === "misidentified" ||
    key === "known_hoax" ||
    key === "unresolved"
  );
}

// ---------------------------------------------------------------------------
// WHAT QUANTITY IS BEING REPORTED?
//
// The distinction this dataset turns on. John Carroll's measured standing
// height and his height with the spinal curvature corrected for differ by
// roughly a foot, and both get printed as "his height". Jane Bunford's mounted
// skeleton is about 223 cm and she was substantially taller alive. Charles
// Byrne's skeleton is shorter than Charles Byrne was. These are not competing
// estimates of one number; they are different numbers.
// ---------------------------------------------------------------------------

export const MEASUREMENT_KINDS = [
  {
    key: "standing_height_living",
    label: "Standing height, measured alive",
    hint: "What a rule against the living body gave. The plainest figure, and only as good as the occasion it was taken on.",
  },
  {
    key: "corrected_living_height",
    label: "Height corrected for curvature",
    hint:
      "An estimate of what the person would have measured standing straight, where a spinal condition meant they could not. A reconstruction, and always larger than the measured figure.",
  },
  {
    key: "skeletal_height",
    label: "Height of the mounted skeleton",
    hint:
      "What the articulated bones measure. Systematically SHORTER than the living person: cartilage, discs and soft tissue are gone, and how the mount was assembled changes the answer.",
  },
  {
    key: "estimated_from_bone",
    label: "Estimated from a long bone",
    hint:
      "Stature calculated from a femur or tibia by regression formula. A real method with real error bars, and the formula used should be named, because different formulae disagree.",
  },
  {
    key: "advertised_height",
    label: "Advertised height",
    hint:
      "What a poster, playbill or manager claimed. Evidence about the show business of the period. Routinely inflated by several inches and occasionally by a foot.",
  },
  {
    key: "posthumous_report",
    label: "Reported at or after death",
    hint: "A figure from an obituary, coffin, grave marker or exhumation account, where the body is no longer available to check.",
  },
  {
    key: "reported_unspecified",
    label: "Reported, method unstated",
    hint:
      "A number in circulation whose origin nobody records. Extremely common, and the reason so many famous heights cannot be checked at all.",
  },
  {
    key: "fabricated_object",
    label: "Dimensions of an object, not a body",
    hint:
      "The measurement of a carving, cast or composite that was presented as a human being. Often precise, often taken carefully, and not a statement about any person who ever lived. Kept as its own kind so the category error is impossible to make silently.",
  },
] as const;

export type MeasurementKindKey = (typeof MEASUREMENT_KINDS)[number]["key"];

const MEASUREMENT_KIND_BY_KEY = new Map(MEASUREMENT_KINDS.map((k) => [k.key as string, k]));

export function measurementKindLabel(key: string | null | undefined): string | null {
  if (!key) return null;
  return MEASUREMENT_KIND_BY_KEY.get(key)?.label ?? key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, " ");
}

export function measurementKindHint(key: string | null | undefined): string | null {
  if (!key) return null;
  return MEASUREMENT_KIND_BY_KEY.get(key)?.hint ?? null;
}

/** Kinds that are inferences rather than readings off a body or a bone. */
export function measurementKindIsEstimate(key: string | null | undefined): boolean {
  return key === "corrected_living_height" || key === "estimated_from_bone";
}

/**
 * Does this figure describe a human body at all?
 *
 * The Cardiff Giant is ten feet long and has been measured carefully by people
 * with no reason to lie. It is a block of carved gypsum. A chart that plots it
 * beside Robert Wadlow is not showing two tall men, and this is the predicate
 * that stops it happening.
 */
export function measurementKindIsOfABody(key: string | null | undefined): boolean {
  return key !== "fabricated_object";
}

// ---------------------------------------------------------------------------
// HOW WAS THE FIGURE ARRIVED AT?
//
// Kept separate from the KIND, because the same quantity can be obtained well
// or badly. A standing height can come from a physician with a stadiometer or
// from a promoter with an interest in the answer.
// ---------------------------------------------------------------------------

export const MEASUREMENT_METHODS = [
  { key: "medical_examination", label: "Medical examination", hint: "Measured by clinicians, usually with the record surviving." },
  { key: "official_records_body", label: "Official measurement", hint: "Taken by a records body or similar authority under a stated procedure." },
  { key: "osteological", label: "Osteological measurement", hint: "Bones measured directly, normally on an osteometric board." },
  { key: "regression_from_bone", label: "Regression from bone length", hint: "Calculated from a long bone by a published formula, which should be named." },
  { key: "mounted_skeleton", label: "Measured on the mount", hint: "The articulated skeleton measured as it stands, assembly and all." },
  { key: "coffin_or_grave", label: "Coffin or grave evidence", hint: "Inferred from a coffin, plate or grave. An upper bound on a body, not a height." },
  { key: "photographic_comparison", label: "Compared in a photograph", hint: "Estimated against a person or object of known size. Weak, and sensitive to where the camera stood." },
  { key: "promotional", label: "Promotional claim", hint: "Asserted by a show, manager or poster." },
  { key: "press_report", label: "Press report", hint: "Printed in a newspaper, source of the figure unstated." },
  { key: "unstated", label: "Method not stated", hint: "The figure survives and how it was obtained does not." },
] as const;

export type MeasurementMethodKey = (typeof MEASUREMENT_METHODS)[number]["key"];

const MEASUREMENT_METHOD_BY_KEY = new Map(MEASUREMENT_METHODS.map((m) => [m.key as string, m]));

export function measurementMethodLabel(key: string | null | undefined): string | null {
  if (!key) return null;
  return MEASUREMENT_METHOD_BY_KEY.get(key)?.label ?? key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, " ");
}

export function measurementMethodHint(key: string | null | undefined): string | null {
  if (!key) return null;
  return MEASUREMENT_METHOD_BY_KEY.get(key)?.hint ?? null;
}

/** cm → feet and inches, for display beside the metric figure. */
export function cmToFeetInches(cm: number): string {
  const totalInches = cm / 2.54;
  let feet = Math.floor(totalInches / 12);
  let inches = totalInches - feet * 12;
  // Round to one decimal, and carry if rounding pushes inches to 12.
  inches = Math.round(inches * 10) / 10;
  if (inches >= 12) {
    feet += 1;
    inches -= 12;
  }
  return `${feet} ft ${inches % 1 === 0 ? inches.toFixed(0) : inches.toFixed(1)} in`;
}

// ---------------------------------------------------------------------------
// IS THAT ACTUALLY THE THING IT IS SAID TO BE?
//
// Built for the Set/Sutekh dataset, where the central question is not "when is
// this from" but "why do we think this animal is Set?" — and where the honest
// answer changes completely between a Naqada I potsherd and a Second Dynasty
// serekh with the creature standing over a king's name.
//
// This is NOT a confidence scale and carries no numbers. Each key names a
// DIFFERENT EVIDENTIAL SITUATION. "Possible" is not 40% and "probable" is not
// 75%: possible means the reading is available and nothing compels it, while
// probable means specific features point that way and a specialist would
// defend it. A reader should be able to see which situation they are in and
// why, which is what the accompanying reasoning field is for.
//
// The last key is the one that stops a modern occult emblem being filed beside
// a Predynastic sherd as though they were the same kind of claim.
// ---------------------------------------------------------------------------

export const IDENTIFICATION_STATUSES = [
  {
    key: "secure",
    label: "Secure identification",
    hint:
      "Named in an accompanying inscription, or in a context that admits no other reading — a creature standing over a royal serekh where the falcon belongs. The identification does not depend on how the animal looks.",
  },
  {
    key: "probable",
    label: "Probable",
    hint:
      "Specific diagnostic features are present and a specialist would defend the reading, but nothing names it. The argument is from form and context rather than from a caption.",
  },
  {
    key: "possible",
    label: "Possible",
    hint:
      "The reading is available and nothing compels it. Often a strange quadruped that could be the Set animal, could be another creature, and could be a convention nobody has decoded. Not a weak version of probable — a different situation.",
  },
  {
    key: "disputed",
    label: "Disputed",
    hint: "Specialists have argued about this object in print, on grounds a reader can follow. The disagreement is the finding and belongs in front of the reader rather than resolved for them.",
  },
  {
    key: "rejected",
    label: "Rejected or misidentified",
    hint:
      "Was identified as Set and is now generally thought not to be. Kept, because the history of an identification is evidence about how the subject has been studied.",
  },
  {
    key: "modern_interpretation",
    label: "Modern interpretation",
    hint:
      "A modern reading, emblem or reconstruction. It may be careful, scholarly and interesting, and it is not ancient evidence. Anything made after roughly 1800 belongs here unless it is a photograph of something older.",
  },
  {
    key: "unverified",
    label: "UNVERIFIED",
    hint:
      "Relevant visual material whose exact image-to-object, image-to-claim, attribution or identification has not been verified. The caption must say what is uncertain and must not present the image as direct evidence.",
  },
] as const;

export type IdentificationStatusKey = (typeof IDENTIFICATION_STATUSES)[number]["key"];

const IDENTIFICATION_STATUS_BY_KEY = new Map(IDENTIFICATION_STATUSES.map((s) => [s.key as string, s]));

export function identificationStatusLabel(key: string | null | undefined): string | null {
  if (!key) return null;
  return IDENTIFICATION_STATUS_BY_KEY.get(key)?.label ?? key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, " ");
}

export function identificationStatusHint(key: string | null | undefined): string | null {
  if (!key) return null;
  return IDENTIFICATION_STATUS_BY_KEY.get(key)?.hint ?? null;
}

/**
 * Should a reader be warned before treating this as evidence about antiquity?
 *
 * True for anything that is not an ancient object securely or probably
 * identified — which includes the honest maybes as well as the moderns. A
 * Naqada I sherd that MIGHT show a Set animal is not evidence that Set existed
 * in Naqada I, and the interface must not let it quietly become so.
 */
export function identificationNeedsCaution(key: string | null | undefined): boolean {
  return key === "possible" || key === "disputed" || key === "rejected" || key === "modern_interpretation" || key === "unverified";
}

// ---------------------------------------------------------------------------
// HOW MUCH OF A PICTURE'S PROVENANCE HAS ACTUALLY BEEN CHECKED
//
// Every other field on a picture says what its provenance IS. This one says
// who says so, which turns out to be the field that matters most.
//
// It exists because of a specific and ordinary situation: a dataset can be
// handed a precise, accurate list of filenames, licences and dimensions by
// somebody who read the file pages, and be unable to open those pages itself.
// Recording that metadata as though it had been verified here would be a lie
// of exactly one word. Discarding it would throw away good information.
//
// So the metadata is kept AND the checking is recorded separately, and the
// interface can show the difference. This is the same move the whole timeline
// makes with dates: the claim and who makes it are two fields.
//
// THERE IS NO SCORE HERE. "as_supplied" is not 70% verified. It means a named
// human read the file page and this codebase did not.
// ---------------------------------------------------------------------------

export const PROVENANCE_STATUSES = [
  {
    key: "verified",
    label: "Checked against the source",
    hint: "The holding institution's own record was opened and the fields below match it.",
  },
  {
    key: "as_supplied",
    label: "As supplied, not independently checked",
    hint:
      "Someone read the file page and passed on what it said; this codebase has not opened it. Usually accurate, and not the same as verified.",
  },
  {
    key: "resolved_at_seed",
    label: "Fetched from the file page when seeded",
    hint:
      "Left blank on purpose so the licence and attribution are read from the file's OWN page at the moment it is imported, rather than typed from memory months earlier. The most trustworthy option available, and the one to prefer.",
  },
  {
    key: "unverified",
    label: "Not checked by anyone",
    hint: "A filename and nothing more. It must not be displayed as though its provenance were known.",
  },
  {
    key: "contested",
    label: "Something about it does not add up",
    hint:
      "The stated provenance contains a problem a reader should be told about — a date that cannot be right, an 'own work' claim for a photograph nobody living could have taken, a file filed under a person it cannot depict.",
  },
] as const;

export type ProvenanceStatusKey = (typeof PROVENANCE_STATUSES)[number]["key"];

const PROVENANCE_STATUS_BY_KEY = new Map(PROVENANCE_STATUSES.map((s) => [s.key as string, s]));

export function provenanceStatusLabel(key: string | null | undefined): string | null {
  if (!key) return null;
  return PROVENANCE_STATUS_BY_KEY.get(key)?.label ?? null;
}

export function provenanceStatusHint(key: string | null | undefined): string {
  return PROVENANCE_STATUS_BY_KEY.get(key ?? "")?.hint ?? "";
}

/**
 * Should the interface warn about this picture's provenance?
 *
 * Note what is NOT in here: "as_supplied" and "resolved_at_seed". Neither is a
 * problem. The first is ordinary good information with its origin recorded;
 * the second is better than anything typed by hand. Warning about them would
 * train readers to ignore the warning.
 */
export function provenanceNeedsWarning(key: string | null | undefined): boolean {
  return key === "unverified" || key === "contested";
}

// ---------------------------------------------------------------------------
// HOW FAR FROM THE SURVIVING EVIDENCE IS THIS SENTENCE?
//
// Between a roll of papyrus and a sentence on a timeline there are six or
// seven separate human acts. Somebody photographed the object. Somebody read
// the hieratic and wrote it out in hieroglyphs. Somebody rendered the
// consonants in Latin letters. Somebody translated it, and somebody else
// translated it differently. Somebody summarised the translation. Somebody
// said what it means.
//
// Every one of those acts can be disagreed with, and a page that prints the
// last of them in the same voice as the first has taught a reader that the
// papyrus said it. It did not: a scholar did, in 1976, and another scholar
// reading the same lines said something else.
//
// So the chain is stored in pieces, one row per act, each pointing at whoever
// performed it — see timeline_text_layers. This vocabulary names the pieces.
//
// THE ORDER IS DELIBERATE and it runs from the object outwards, exactly as
// MEDIA_KINDS runs from the evidence outwards. It is READING ORDER, not a
// ranking: a transliteration is not "better" than an interpretation. They are
// answers to different questions, and the order is the order in which one was
// derived from another. There are no numbers here and there is no score.
//
// WHAT IS DELIBERATELY NOT IN THIS LIST:
//
//   alternative_interpretation
//     Not a layer. A competing reading is a SECOND ROW at `interpretation`,
//     with its own source and its own viewpoint. Giving it a layer of its own
//     would mean one reading is the interpretation and the other is the
//     alternative, which is a ranking dressed as a schema — and it would cap
//     the count at two when the Year 400 question alone has three.
//
//   date_claim, source, image, location, evidence_status
//     All real requirements, and all of them already have somewhere better to
//     live: timeline_date_claims, timeline_sources, SeedPicture, the event's
//     locationName, EVIDENCE_STATUSES. Duplicating them here would give each
//     one two homes that could disagree.
// ---------------------------------------------------------------------------

export const EVIDENCE_LAYERS = [
  {
    key: "primary_object",
    label: "The object itself",
    short: "Object",
    hint:
      "The physical thing that survives — the papyrus roll, the stela, the temple wall. Everything below is somebody's reading of it, and this is the only line in the chain that is not.",
  },
  {
    key: "primary_text",
    label: "The text as it stands on the object",
    short: "Original",
    hint:
      "What is actually written there, in the script it is written in — hieratic on a papyrus, hieroglyphs cut into stone. Usually damaged, usually incomplete, and the thing every later line is accountable to.",
  },
  {
    key: "transcription",
    label: "Modern transcription",
    short: "Transcription",
    hint:
      "A scholar's rendering of the original script into a regularised printed form — Gardiner setting a hieratic papyrus in hieroglyphic type. Already an act of reading: where the original is broken or ambiguous, the transcription has decided something.",
  },
  {
    key: "transliteration",
    label: "Transliteration",
    short: "Transliteration",
    hint:
      "The sounds or consonants written in another alphabet, with its own conventions and diacritics. It is not a translation and carries no meaning — it is what lets a reader who does not know the script follow the argument about what the words are.",
  },
  {
    key: "translation",
    label: "Translation",
    short: "Translation",
    hint:
      "Into a modern language, by a named translator, in a named year. EXPECT MORE THAN ONE. Where translations differ that difference is the most instructive thing on the page, and each belongs in its own row rather than being resolved into a house version.",
  },
  {
    key: "modern_summary",
    label: "In plain words",
    short: "Plain words",
    hint:
      "A close paraphrase of what the passage says, written to be readable. Still reporting the text rather than explaining it — the moment it starts saying why the text says this, it has become an interpretation and belongs in the next row down.",
  },
  {
    key: "interpretation",
    label: "What it is taken to mean",
    short: "Meaning",
    hint:
      "Somebody's account of the significance of the passage. This is where scholarship argues, and where competing readings sit side by side as separate rows with their sources attached. Never the ancient text's own voice, however old the reading is.",
  },
] as const;

export type EvidenceLayerKey = (typeof EVIDENCE_LAYERS)[number]["key"];
export type EvidenceLayer = EvidenceLayerKey | (string & {});

const EVIDENCE_LAYER_BY_KEY = new Map(EVIDENCE_LAYERS.map((layer) => [layer.key as string, layer]));

export function evidenceLayerLabel(key: string | null | undefined): string | null {
  if (!key) return null;
  return EVIDENCE_LAYER_BY_KEY.get(key)?.label ?? key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, " ");
}

/** The short form, for a toggle or a column heading where the full label will not fit. */
export function evidenceLayerShortLabel(key: string | null | undefined): string | null {
  const known = EVIDENCE_LAYER_BY_KEY.get(key ?? "");
  if (known) return known.short;
  return evidenceLayerLabel(key);
}

export function evidenceLayerHint(key: string | null | undefined): string {
  return EVIDENCE_LAYER_BY_KEY.get(key ?? "")?.hint ?? "";
}

/**
 * Position in the chain, counted from the object.
 *
 * READING ORDER, NOT A RANKING — the same thing viewpointOrder() is for. It
 * exists so that layers render in the order they were derived in rather than
 * in whatever order they were entered, and so a reader moving back towards the
 * evidence is moving in a consistent direction.
 *
 * An unknown key sorts to the end rather than to the front: a vocabulary word
 * a community invented should not be able to insert itself between the object
 * and the text on it.
 */
export function evidenceLayerOrder(key: string | null | undefined): number {
  const index = EVIDENCE_LAYERS.findIndex((layer) => layer.key === key);
  return index === -1 ? EVIDENCE_LAYERS.length : index;
}

/**
 * IS THIS THE SOURCE'S VOICE, OR OURS?
 *
 * The single most important question a reader can ask of any sentence on the
 * page, and the one a collapsed `description` column makes unaskable.
 *
 * Everything from the object down to the translation is a report of what
 * survives: damaged, contested, rendered by a named scholar, and still
 * answerable to the thing itself. A summary and an interpretation are not.
 * They are written by whoever wrote them, and no amount of care makes them
 * testimony.
 *
 * The line falls after `translation` on purpose. A translation is an act of
 * judgement and translations disagree — but a translator is still constrained
 * word by word by a text that is there, and can be shown to have got a word
 * wrong. Nobody can be shown to have got a meaning wrong in that way.
 */
export function evidenceLayerIsWitness(key: string | null | undefined): boolean {
  return (
    key === "primary_object" ||
    key === "primary_text" ||
    key === "transcription" ||
    key === "transliteration" ||
    key === "translation"
  );
}

/**
 * The counterpart: written by us or by a modern commentator, about the text.
 *
 * Deliberately NOT simply `!evidenceLayerIsWitness()`. An unrecognised key —
 * a layer a community invented — is neither, and claiming it as our own voice
 * would be as wrong as claiming it as the papyrus's. Both predicates answer
 * false for it, and the interface says it does not know.
 */
export function evidenceLayerIsOurVoice(key: string | null | undefined): boolean {
  return key === "modern_summary" || key === "interpretation";
}

/**
 * Is this a layer where more than one row is the NORMAL case?
 *
 * Translations differ and interpretations differ, and on both the interface
 * must show the rows side by side rather than picking one. A passage with one
 * translation is not finished; it is a passage with one translation, and the
 * UI is entitled to say so.
 *
 * Transcription is not here, though transcriptions do occasionally differ.
 * Where they do, the second row is a genuine finding about a damaged text and
 * should be presented as the exception it is — not as the expected furniture
 * of every passage.
 */
export function evidenceLayerExpectsMultiple(key: string | null | undefined): boolean {
  return key === "translation" || key === "interpretation";
}

/**
 * The layers present in a set, in chain order, with duplicates preserved.
 *
 * What a reader's toggle bar is built from: it must offer exactly the layers
 * this passage actually has, in the order they were derived, and it must not
 * offer a toggle for a layer nobody has written. An empty result means there
 * is nothing to show, which is a truthful thing for a passage to say.
 */
export function orderEvidenceLayers<T extends { layer: string }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => {
    const byLayer = evidenceLayerOrder(a.layer) - evidenceLayerOrder(b.layer);
    if (byLayer !== 0) return byLayer;
    // Within a layer the order is whatever the caller gave, which for three
    // translations is the order they were entered. Stable, so Gardiner does
    // not swap places with Lichtheim between renders.
    return 0;
  });
}

// ---------------------------------------------------------------------------
// HOW A RECORD RELATES TO KUṆḌALINĪ
//
// Serpent imagery is close to universal. So is vertical-axis imagery. It is
// therefore very easy to assemble a hundred objects that "look remarkably
// similar" and let the accumulation do the arguing — which is the failure mode
// the serpent collection was commissioned to avoid rather than commit.
//
// This vocabulary exists to make the difference between the following two
// sentences a STORED FIELD rather than a matter of tone:
//
//   "This is an early form of the same idea."
//   "This looks like it and nothing connects them."
//
// THE LINE THAT MATTERS runs between `historical_precursor` and
// `cross_cultural_parallel`. Everything above it claims a connection somebody
// can be asked to demonstrate. Everything below it claims a resemblance and
// says so. A record that cannot say which side it is on is not finished.
//
// THIS IS NOT A CONFIDENCE SCALE AND CARRIES NO NUMBERS. "Cross-cultural
// parallel" is not 30% Kundalini. It is a different KIND of statement from
// "historical precursor", not a weaker degree of the same one — and the
// database rejects a confidence score here exactly as it does everywhere else.
// ---------------------------------------------------------------------------

export const KUNDALINI_RELATIONS = [
  {
    key: "explicit_kundalini",
    label: "Explicitly Kuṇḍalinī",
    hint:
      "The source itself concerns Kuṇḍalinī by name, or an identified practice nobody disputes is that practice. The narrowest category, and the one a reader should be able to count.",
  },
  {
    key: "historical_precursor",
    label: "Historical precursor",
    hint:
      "An earlier idea WITHIN the relevant Indian tradition that demonstrably fed into, or closely precedes, later subtle-body systems. The claim is transmission, and somebody can be asked to show it.",
  },
  {
    key: "related_tradition",
    label: "Related tradition",
    hint:
      "A historically connected Tantric, yogic or subtle-body system that is not necessarily called Kundalini. Connected, and not the same thing — Buddhist caṇḍālī is not a synonym.",
  },
  {
    key: "cross_cultural_parallel",
    label: "Cross-cultural parallel",
    hint:
      "A real structural or visual similarity with NO demonstrated historical connection. The resemblance may be striking and the record still makes no claim that anything travelled. Most of the non-Indian material in this collection is here, and that is not a demotion.",
  },
  {
    key: "speculative_esoteric",
    label: "Speculative or esoteric interpretation",
    hint:
      "A comparison requiring assumptions the surviving evidence does not establish. Kept rather than dropped — an unusual correspondence is not refuted by lacking a mechanism — and labelled so nobody mistakes it for a finding.",
  },
  {
    key: "modern_development",
    label: "Modern development",
    hint:
      "A nineteenth-, twentieth- or twenty-first-century formulation: a translation, a synthesis, a new system. Modern is not a criticism. Presenting a modern system as an ancient one is.",
  },
] as const;

export type KundaliniRelationKey = (typeof KUNDALINI_RELATIONS)[number]["key"];

const KUNDALINI_RELATION_BY_KEY = new Map(KUNDALINI_RELATIONS.map((r) => [r.key as string, r]));

export function kundaliniRelationLabel(key: string | null | undefined): string | null {
  if (!key) return null;
  return KUNDALINI_RELATION_BY_KEY.get(key)?.label ?? null;
}

export function kundaliniRelationHint(key: string | null | undefined): string {
  return KUNDALINI_RELATION_BY_KEY.get(key ?? "")?.hint ?? "";
}

/**
 * Does this record claim a historical connection, as opposed to a resemblance?
 *
 * The one question the collection is built to keep answerable. A record that
 * claims connection can be asked for its evidence of transmission; a record
 * that claims resemblance cannot be, and must not be read as though it could.
 */
export function relationClaimsConnection(key: string | null | undefined): boolean {
  return key === "explicit_kundalini" || key === "historical_precursor" || key === "related_tradition";
}

/** Should the interface warn that resemblance is not descent? */
export function relationNeedsParallelWarning(key: string | null | undefined): boolean {
  return key === "cross_cultural_parallel" || key === "speculative_esoteric";
}

// ---------------------------------------------------------------------------
// WHETHER ANYTHING ACTUALLY TRAVELLED
//
// Separate from the relation above, and deliberately so. "Contact was
// possible" and "this idea moved" are two statements, and the second does not
// follow from the first. Trade routes between Mesopotamia and the Indus are
// well evidenced; that is not evidence that a doctrine about the human body
// went along them.
//
// A record may therefore be a cross-cultural parallel WITH documented contact
// between the two cultures, and still make no claim that the motif itself was
// transmitted. Without two fields that position cannot be stated at all, and
// it is the position most of this collection is actually in.
// ---------------------------------------------------------------------------

export const TRANSMISSION_STATUSES = [
  {
    key: "demonstrated",
    label: "Transmission demonstrated",
    hint: "Specialists argue, from evidence, that this specific motif or idea moved between these cultures. Name them.",
  },
  {
    key: "contact_documented",
    label: "Contact documented, transmission not shown",
    hint:
      "The cultures demonstrably met — trade, conquest, administration, travellers. Whether THIS travelled is a separate question nobody has answered. The commonest honest position in this collection.",
  },
  {
    key: "contact_possible",
    label: "Contact possible, undocumented",
    hint: "Geography and chronology allow it. Nothing shows it happened.",
  },
  {
    key: "no_contact_known",
    label: "No contact known",
    hint: "Separated by distance, time or both, with nothing between them. A resemblance here is a resemblance and nothing more.",
  },
  {
    key: "transmission_disputed",
    label: "Transmission argued and contested",
    hint: "Somebody has argued the case and somebody has answered it. Both belong on the record, as separate claims.",
  },
  {
    key: "not_applicable",
    label: "Not applicable",
    hint: "The record is within one tradition, so there is no crossing to evidence.",
  },
] as const;

export type TransmissionStatusKey = (typeof TRANSMISSION_STATUSES)[number]["key"];

const TRANSMISSION_BY_KEY = new Map(TRANSMISSION_STATUSES.map((t) => [t.key as string, t]));

export function transmissionStatusLabel(key: string | null | undefined): string | null {
  if (!key) return null;
  return TRANSMISSION_BY_KEY.get(key)?.label ?? null;
}

export function transmissionStatusHint(key: string | null | undefined): string {
  return TRANSMISSION_BY_KEY.get(key ?? "")?.hint ?? "";
}

/**
 * THE CHECK THAT STOPS THE COLLECTION ARGUING BY ACCUMULATION.
 *
 * A record may not claim a historical connection while recording that nothing
 * shows the cultures ever met. That combination is how a gallery of
 * resemblances turns into a lineage, one reasonable-looking record at a time.
 */
export function relationContradictsTransmission(
  relation: string | null | undefined,
  transmission: string | null | undefined
): boolean {
  if (!relationClaimsConnection(relation)) return false;
  return transmission === "no_contact_known" || transmission === "contact_possible";
}

// ---------------------------------------------------------------------------
// CLAIM GENEALOGY: HOW A CLAIM GOT HERE
//
// The evidence chain already in this timeline runs DOWNWARDS, from a statement
// to the object it rests on: primary object, text, transcription,
// transliteration, translation, summary, interpretation.
//
// This runs the other way. It follows a claim FORWARDS through the people who
// repeated it — an ancient object, an early translation, a nineteenth-century
// reading, a twentieth-century book, a film, a meme — and asks at each step:
// what does THIS link actually say, and what did it ADD that the link before
// it did not contain?
//
// WHY IT EXISTS. Some claims cannot be usefully handled as true or false.
// "Horus was crucified" is the standard case: a reader is normally offered a
// choice between accepting it and being told it is invented, and both answers
// destroy the interesting part. What is actually there is a real Egyptian
// object, a real nineteenth-century writer who read it a particular way, a
// real chain of books that repeated him, and a modern claim that no longer
// resembles the object. That chain is more revealing than either verdict, and
// it is a thing a database can hold.
//
// THE FIELD THAT MATTERS MOST IS `adds`. A claim rarely arrives in one piece.
// It accumulates: one writer supplies an object, the next supplies an
// interpretation, the next drops the hedge, the next adds a detail nobody
// before them had. Recording what each link contributed is what turns a
// bibliography into an explanation.
//
// AND THE SECOND IS `citationStatus`. A chain that ends in a source nobody can
// find is not a chain, and saying so is a finding — not a reason to repeat the
// citation as though it had been checked.
//
// NOTHING HERE IS A TRUE/FALSE FLAG, and the verdicts below are deliberately
// six rather than two.
// ---------------------------------------------------------------------------

export const GENEALOGY_STAGES = [
  {
    key: "ancient_primary",
    label: "Ancient primary evidence",
    hint: "An object or text from the culture itself. What actually survives, before anybody interpreted it.",
  },
  {
    key: "later_antiquity",
    label: "Later antiquity",
    hint:
      "A source from a later ancient culture describing the first — Plutarch on Egypt, a Greek writer on Persia. Evidence about the reporter as much as the reported.",
  },
  // ORAL AND COLONIAL LINKS, added for the Avhianwu genealogy. A migration
  // tradition does not start with an object: it starts with elders speaking,
  // is first written down by an administrator, and only later reaches a book.
  // Filing the administrator under "early scholarship" would hide that the
  // evidence underneath the report is testimony, which is the whole point.
  {
    key: "oral_testimony",
    label: "Oral testimony",
    hint:
      "What elders or family members said, as far as it can be reached — usually only through whoever recorded it. Its date is when it was recorded, not how old the tradition is.",
  },
  {
    key: "colonial_record",
    label: "Colonial or official record",
    hint:
      "An intelligence report, assessment, gazette, annual report or court record written by an administration. Frequently built on oral testimony it does not always name.",
  },
  {
    key: "early_scholarship",
    label: "Early scholarly interpretation",
    hint:
      "The first modern academic reading, usually nineteenth- or early twentieth-century. Frequently superseded, and frequently still in circulation because it is out of copyright and easy to find.",
  },
  {
    key: "alternative_interpretation",
    label: "Alternative or esoteric interpretation",
    hint:
      "A reading put forward outside the academic mainstream, usually with its own framework. Recorded with its author and date like any other link, because it is a real historical event that a claim happened here.",
  },
  {
    key: "community_history",
    label: "Community history",
    hint:
      "A history written by or for the community it describes — a clan history, a town union's book, a community website. Often the fullest written account and often the hardest to trace back to its own sources.",
  },
  {
    key: "popular_claim",
    label: "Popular claim",
    hint:
      "The form the claim takes in general circulation — a book for a wide readership, a film, a documentary, a meme. Usually the only version most people meet.",
  },
  {
    key: "current_scholarship",
    label: "Current scholarly position",
    hint: "What specialists in the field say now, including where they say the question is open.",
  },
] as const;

export type GenealogyStageKey = (typeof GENEALOGY_STAGES)[number]["key"];

/**
 * WHAT A CLAIM'S RELATION TO THE PRIMARY EVIDENCE IS.
 *
 * Six values, and the count is the point. A true/false flag on a claim like
 * "Horus was born of a virgin" forces a choice between two wrong answers: the
 * Egyptian conception story is genuinely extraordinary AND it is not a virginal
 * conception in the Christian sense. "Related ancient tradition exists" is the
 * true statement, and a boolean cannot hold it.
 */
export const CLAIM_VERDICTS = [
  {
    key: "directly_attested",
    label: "Directly attested",
    hint: "A primary source says this, in these terms. Cite it.",
  },
  {
    key: "partially_attested",
    label: "Partially attested",
    hint: "A primary source supports part of the claim, and the rest is addition. Say which part.",
  },
  {
    key: "related_tradition_exists",
    label: "A related ancient tradition exists",
    hint:
      "Something real is behind it, and it is not what the claim says. The most interesting verdict available and the one a true/false flag destroys.",
  },
  {
    key: "later_interpretation",
    label: "A later interpretation of ancient material",
    hint:
      "The ancient object or text is real; the reading is modern and belongs to a named person at a datable moment. Both are recorded.",
  },
  {
    key: "no_primary_evidence_located",
    label: "No primary evidence located",
    hint:
      "Looked for and not found. NOT the same as 'disproved' — it is a statement about what searching has turned up, and it names who searched and where.",
  },
  {
    key: "source_disputed",
    label: "The source itself is disputed",
    hint: "Specialists disagree about what the cited evidence is, says, or dates to.",
  },
] as const;

export type ClaimVerdictKey = (typeof CLAIM_VERDICTS)[number]["key"];

/** Can the citation at this link be followed? */
export const CITATION_STATUSES = [
  { key: "verified", label: "Verified", hint: "The cited source was opened and says what it is said to say." },
  { key: "unverified", label: "Not checked", hint: "The citation exists and nobody here has followed it." },
  {
    key: "broken",
    label: "Broken chain",
    hint:
      "The citation leads to a source that cannot be located, or to a passage that is not there. THE CHAIN ENDS HERE, and everything downstream of it rests on nothing. Marking it is the whole point of tracing a claim backwards.",
  },
  {
    key: "misattributed",
    label: "Misattributed",
    hint: "The source exists and does not say this, or says it about something else.",
  },
  { key: "no_citation_given", label: "No citation given", hint: "The claim is made without a source at all." },
] as const;

export type CitationStatusKey = (typeof CITATION_STATUSES)[number]["key"];

const STAGE_BY_KEY = new Map(GENEALOGY_STAGES.map((x) => [x.key as string, x]));
const VERDICT_BY_KEY = new Map(CLAIM_VERDICTS.map((x) => [x.key as string, x]));
const CITATION_BY_KEY = new Map(CITATION_STATUSES.map((x) => [x.key as string, x]));

export function genealogyStageLabel(key: string | null | undefined): string | null {
  return key ? (STAGE_BY_KEY.get(key)?.label ?? null) : null;
}
export function genealogyStageHint(key: string | null | undefined): string {
  return STAGE_BY_KEY.get(key ?? "")?.hint ?? "";
}
export function claimVerdictLabel(key: string | null | undefined): string | null {
  return key ? (VERDICT_BY_KEY.get(key)?.label ?? null) : null;
}
export function claimVerdictHint(key: string | null | undefined): string {
  return VERDICT_BY_KEY.get(key ?? "")?.hint ?? "";
}
export function citationStatusLabel(key: string | null | undefined): string | null {
  return key ? (CITATION_BY_KEY.get(key)?.label ?? null) : null;
}
export function citationStatusHint(key: string | null | undefined): string {
  return CITATION_BY_KEY.get(key ?? "")?.hint ?? "";
}

/** The order links should be shown in, oldest stage first. */
export function genealogyStageOrder(key: string | null | undefined): number {
  const index = GENEALOGY_STAGES.findIndex((s) => s.key === key);
  return index === -1 ? GENEALOGY_STAGES.length : index;
}

/**
 * Does this link break the chain?
 *
 * A broken or misattributed citation is not a weak link. It is the END of the
 * evidence, and everything later that rests on it rests on nothing.
 */
export function citationBreaksChain(key: string | null | undefined): boolean {
  return key === "broken" || key === "misattributed";
}

/**
 * Is there any ancient evidence at the bottom of this genealogy at all?
 *
 * The one question a reader most wants answered about a claim of this kind,
 * and the one a list of books does not answer on its face.
 */
export function genealogyHasAncientBase(stages: (string | null | undefined)[]): boolean {
  return stages.some((s) => s === "ancient_primary" || s === "later_antiquity");
}

// ---------------------------------------------------------------------------
// HOW FIRMLY A CLAIM IS HELD, AND WHAT IT RESTS ON
//
// Added for Human Origins & Evolution, and usable by any record.
//
// EVIDENCE_STRENGTHS is NOT a confidence score and nothing computes it. It is
// a label a researcher assigns from this fixed list, describing where the
// scientific community stands — and it can change when the evidence does.
// The list is ordered from settled to rejected, and "discredited" claims are
// kept on the record rather than deleted, so a reader can see why they fell.
//
// EVIDENCE_KINDS says what a claim rests on. Fossils, genomes, archaeological
// finds and oral or religious traditions are different kinds of knowledge,
// and readers can filter each independently.
// ---------------------------------------------------------------------------

export const EVIDENCE_STRENGTHS = [
  {
    key: "well_established",
    label: "Well established",
    hint: "Supported by many independent lines of evidence and methods; specialists do not seriously dispute it.",
    chipClass: "bg-emerald-600/12 text-emerald-800 dark:text-emerald-300",
    dotClass: "fill-emerald-600",
  },
  {
    key: "widely_accepted",
    label: "Widely accepted",
    hint: "Most specialists accept it, though it rests on fewer finds or methods and some details are still argued.",
    chipClass: "bg-teal-600/12 text-teal-800 dark:text-teal-300",
    dotClass: "fill-teal-600",
  },
  {
    key: "under_debate",
    label: "Under scientific debate",
    hint: "Published specialists actively disagree, on grounds a reader can follow. The disagreement is part of the finding.",
    chipClass: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
    dotClass: "fill-amber-500",
  },
  {
    key: "preliminary",
    label: "Preliminary evidence",
    hint: "Recently published or resting on a single site or sample; not yet tested by other teams.",
    chipClass: "bg-sky-600/12 text-sky-800 dark:text-sky-300",
    dotClass: "fill-sky-600",
  },
  {
    key: "speculative",
    label: "Speculative",
    hint: "A reasonable idea that the evidence allows but does not show. Worth knowing; not a finding.",
    chipClass: "bg-violet-600/12 text-violet-800 dark:text-violet-300",
    dotClass: "fill-violet-600",
  },
  {
    key: "discredited",
    label: "Discredited",
    hint: "Shown to be wrong by later evidence — a misdated layer, a misidentified bone, a hoax. Kept so readers can see why.",
    chipClass: "bg-rose-600/12 text-rose-800 dark:text-rose-300",
    dotClass: "fill-rose-600",
  },
] as const;

export type EvidenceStrengthKey = (typeof EVIDENCE_STRENGTHS)[number]["key"];

export function evidenceStrength(key: string | null | undefined) {
  return EVIDENCE_STRENGTHS.find((strength) => strength.key === key) ?? null;
}

export const EVIDENCE_KINDS = [
  { key: "fossil", label: "Fossil evidence", hint: "Bones, teeth or footprints of the creatures themselves." },
  { key: "genetic", label: "Genetic evidence", hint: "Ancient DNA or proteins, or what the DNA of living people implies." },
  { key: "archaeological", label: "Archaeological evidence", hint: "Things made or used: tools, hearths, beads, art, structures." },
  { key: "geological", label: "Geological evidence", hint: "The rocks, ash layers and sediments that date the finds or the world they lived in." },
  {
    key: "oral_religious",
    label: "Oral or religious tradition",
    hint: "What a people's own tellings or sacred texts say. A different kind of knowledge from a measurement, shown alongside it rather than ranked against it.",
  },
] as const;

export type EvidenceKindKey = (typeof EVIDENCE_KINDS)[number]["key"];

export function evidenceKind(key: string | null | undefined) {
  return EVIDENCE_KINDS.find((kind) => kind.key === key) ?? null;
}
