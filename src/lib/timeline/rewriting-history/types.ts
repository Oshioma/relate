// THE SHAPE OF A "REWRITING OF HISTORY" SUBJECT, AS WRITTEN IN THIS REPOSITORY.
//
// A subject owns no dates. Every step of its story is an ordinary timeline
// record (a SeedEvent, seeded by the same seeder as every other dataset) with
// its own sourced date claims, and `steps` says which records make up the story
// and what part each plays. A step may name a record that ANOTHER dataset owns
// — the Vodun records, the Moors track — so a subject never duplicates one.
//
// Everything else here is about the story itself: the accounts that can be
// compared, the individual claims, who did what, how a people was depicted, and
// what is still not known. Each cites sources by key, exactly as a date claim
// does, and a test fails if a key does not resolve.

import type { SeedEvent, SeedSource } from "../seed-types";
import type {
  ActorRoleKey,
  ActorTypeKey,
  ClaimKindKey,
  DepictionCautionKey,
  DepictionKindKey,
  EvidenceClassKey,
  HistoryCategoryKey,
  HistoryPatternKey,
  NarrativeKindKey,
  StoryStageKey,
} from "./taxonomy";

export type SeedHistoryCitation = {
  sourceKey: string;
  relation: "supports" | "disputes" | "context";
  /** Page, chapter, line, figure — whatever locates the passage. */
  reference?: string;
  /** What this source does for THIS statement. */
  note: string;
};

export type SeedHistoryStep = {
  /** The record's slug — in this subject's own events, or anywhere else on the timeline. */
  event: string;
  stage: StoryStageKey;
  /** One line on what this step contributes to the story. */
  note: string;
  patterns?: HistoryPatternKey[];
};

export type SeedHistoryNarrative = {
  /** Stable within the subject; makes re-seeding idempotent. */
  key: string;
  kind: NarrativeKindKey;
  title: string;
  /** The account, in plain words. Quotations only where they were read in the source. */
  summary: string;
  author?: string;
  institution?: string;
  publishedDisplay?: string;
  publishedYear?: number;
  originalLanguage?: string;
  /** When, where, for whom and why it was written. */
  context?: string;
  primaryEvidence?: string;
  supportingEvidence?: string;
  contradictoryEvidence?: string;
  limitations?: string;
  evidenceClass: EvidenceClassKey;
  citations: SeedHistoryCitation[];
};

export type SeedHistoryClaim = {
  key: string;
  statement: string;
  claimKind: ClaimKindKey;
  evidenceClass: EvidenceClassKey;
  /** Why the classification is that one. */
  reasoning: string;
  /** What counts against it, stated as strongly as it deserves. */
  contradicting?: string;
  /** What finding would change the assessment. */
  whatWouldChange?: string;
  /** The record this claim is about, where it is about one. */
  event?: string;
  citations: SeedHistoryCitation[];
};

export type SeedHistoryActor = {
  slug: string;
  name: string;
  actorType: ActorTypeKey;
  activeDisplay?: string;
  country?: string;
  description: string;
};

export type SeedHistoryRole = {
  key: string;
  actor: string;
  role: ActorRoleKey;
  event?: string;
  /** What they did, in a sentence, and what that does NOT establish. */
  note: string;
  evidenceClass: EvidenceClassKey;
  citations: SeedHistoryCitation[];
};

export type SeedHistoryDepiction = {
  key: string;
  /** Who or what is depicted. */
  depicts: string;
  kind: DepictionKindKey;
  /** A Wikimedia Special:FilePath URL or another stable image address. */
  imageUrl: string;
  /** The holding site's own page for the file. */
  sourceUrl: string;
  /** Exact file name at the holding site, where it has one. */
  fileName?: string;
  /**
   * What the image shows, in plain words. Starts with "UNVERIFIED —" where
   * identificationStatus is "unverified" (AGENTS.md); a test holds the two together.
   */
  caption: string;
  credit: string;
  createdDisplay: string;
  createdYear?: number;
  subjectDisplay?: string;
  subjectYear?: number;
  artist?: string;
  commissioner?: string;
  country?: string;
  institution?: string;
  licence: string;
  material?: string;
  restoration?: string;
  colours: "original" | "restored" | "lost" | "modern" | "unknown" | "not_applicable";
  timing: "contemporary" | "retrospective" | "unknown";
  modernInterpretation: boolean;
  aiInvolved: "no" | "yes" | "unknown";
  identificationStatus: "secure" | "probable" | "possible" | "disputed" | "unverified";
  cautions: DepictionCautionKey[];
  citations?: SeedHistoryCitation[];
};

export type SeedHistoryQuestion = {
  key: string;
  question: string;
  whyOpen: string;
  /**
   * false makes it a RESEARCH TASK: something that could not be verified,
   * visible to staff only, instead of an unsourced statement in a record.
   */
  published: boolean;
};

export type SeedHistoryTaught = {
  /** What people were taught — about a NAMED source. */
  taught: string;
  /** The textbook, curriculum, guide or publication. Required. */
  sourceKey: string;
  earliestRecords: string;
  evidenceShows: string;
  whatChanged: string;
  whyItMattered: string;
};

export type SeedHistorySubject = {
  slug: string;
  title: string;
  summary: string;
  region: string;
  civilisations: string[];
  categories: HistoryCategoryKey[];
  patterns: HistoryPatternKey[];
  heroImage?: { url: string; caption: string; credit: string; sourceUrl: string };
  taught?: SeedHistoryTaught;
  steps: SeedHistoryStep[];
  narratives: SeedHistoryNarrative[];
  claims: SeedHistoryClaim[];
  roles: SeedHistoryRole[];
  depictions: SeedHistoryDepiction[];
  questions: SeedHistoryQuestion[];
};

export type SeedHistoryLink = {
  from: string;
  to: string;
  relation: "documented_relationship" | "comparable_pattern";
  pattern?: HistoryPatternKey;
  note: string;
  /** Required for a documented relationship: what documents it. */
  sourceKey?: string;
};

/** One subject's file: its own records and sources, and the story laid over them. */
export type HistorySubjectModule = {
  sources: SeedSource[];
  events: SeedEvent[];
  actors: SeedHistoryActor[];
  subject: SeedHistorySubject;
};
