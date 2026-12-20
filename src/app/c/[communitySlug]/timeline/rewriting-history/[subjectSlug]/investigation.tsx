"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import Link from "@/components/ui/link";
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CornerUpLeft,
  ExternalLink,
  History as HistoryIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ShareMenu } from "@/components/ui/share-menu";
import { formatYear } from "@/lib/timeline/time";
import {
  anchorLabel,
  gapBetween,
  neighbours,
  orderStory,
  storySpan,
} from "@/lib/timeline/rewriting-history/story";
import {
  ACTOR_ROLES,
  NOT_RESPONSIBILITY_ROLES,
  historyHint,
  historyLabel,
} from "@/lib/timeline/rewriting-history/taxonomy";
import type { HistorySubjectPage, StoryStep } from "@/lib/data/rewriting-history";
import type { TimelineHistoryRevision } from "@/types/database";
import { loadHistoryRevisions, toggleSavedSubject } from "../actions";
import { CitationList, ClaimKindBadge, EvidenceBadge, Panel, SectionHeading, SourceLine } from "../ui";
import { CompareNarratives } from "./compare-narratives";
import { Depictions } from "./depictions";
import { Documents } from "./documents";
import { Contribute } from "./contribute";

export function Investigation({
  communitySlug,
  page,
  isMember,
  startStep,
}: {
  communitySlug: string;
  page: HistorySubjectPage;
  isMember: boolean;
  startStep: string | null;
}) {
  const { subject } = page;
  const base = `/c/${communitySlug}/timeline/rewriting-history`;
  const steps = useMemo(
    () => orderStory(page.steps.map((step) => ({ ...step, claims: step.event.claims }))),
    [page.steps]
  );
  const span = storySpan(steps);
  const publishedQuestions = page.questions.filter((question) => question.published);
  const researchTasks = page.questions.filter((question) => !question.published);

  const sections = [
    { id: "follow-the-story", label: "Follow the story", show: steps.length > 0 },
    { id: "what-were-we-taught", label: "What were we taught?", show: Boolean(subject.taught || subject.evidence_shows) },
    { id: "compare-the-narratives", label: "Compare the narratives", show: page.narratives.length > 0 },
    { id: "claims", label: "Claims and evidence", show: page.claims.length > 0 },
    { id: "who-changed-history", label: "Who changed history?", show: page.roles.length > 0 },
    { id: "how-they-were-depicted", label: "How they were depicted", show: page.depictions.length > 0 },
    { id: "original-documents", label: "Original documents", show: page.documents.length > 0 },
    { id: "still-unknown", label: "What remains unknown", show: publishedQuestions.length > 0 || (page.isStaff && researchTasks.length > 0) },
    { id: "contribute", label: "Contribute", show: true },
  ].filter((section) => section.show);

  return (
    <div className="pb-20">
      {/* ---- Title --------------------------------------------------------- */}
      <header className="relative isolate overflow-hidden bg-stone-950 text-stone-50">
        {subject.hero_image && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={subject.hero_image.url} alt={subject.hero_image.caption} className="absolute inset-0 -z-10 h-full w-full object-cover opacity-40" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-stone-950 via-stone-950/75 to-stone-950/30" />
          </>
        )}
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-6 sm:px-6 sm:pb-14">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-stone-300">
            <Link href={base} className="inline-flex items-center gap-1.5 hover:text-white">
              <ArrowLeft className="h-4 w-4" />
              The Rewriting of History
            </Link>
            <Link href={`/c/${communitySlug}/timeline`} className="hover:text-white">
              Timeline
            </Link>
          </div>
          <p className="mt-10 text-xs font-semibold uppercase tracking-[0.28em] text-amber-200/80">
            Investigation{span ? ` · ${formatYear(Math.round(span.from), { compact: true })} → ${formatYear(Math.round(span.to), { compact: true })}` : ""}
            {subject.region ? ` · ${subject.region}` : ""}
          </p>
          <h1 className="mt-3 max-w-4xl font-serif text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">{subject.title}</h1>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-stone-200 sm:text-lg">{subject.summary}</p>
          <div className="mt-6 flex flex-wrap gap-1.5">
            {subject.categories.map((key) => (
              <Link
                key={key}
                href={`${base}#subjects`}
                title={historyHint("category", key)}
                className="rounded-full border border-white/20 px-2.5 py-0.5 text-xs text-stone-200 hover:bg-white/10"
              >
                {historyLabel("category", key)}
              </Link>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {isMember && <SaveButton communitySlug={communitySlug} subjectId={subject.id} initial={page.saved} />}
            <span className="[&_button]:border-white/30 [&_button]:text-stone-100">
              <ShareMenu title={subject.title} text={subject.summary} />
            </span>
          </div>
          {subject.hero_image && (
            <p className="mt-8 text-xs text-stone-400">
              {subject.hero_image.caption}{" "}
              <a href={subject.hero_image.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
                {subject.hero_image.credit}
              </a>
            </p>
          )}
        </div>
      </header>

      {/* ---- Section navigation ------------------------------------------- */}
      <nav aria-label="Sections" className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 py-2 sm:px-6">
          {sections.map((section) => (
            <a key={section.id} href={`#${section.id}`} className="shrink-0 rounded-full px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">
              {section.label}
            </a>
          ))}
        </div>
      </nav>

      <div className="mx-auto max-w-6xl space-y-16 px-4 pt-10 sm:px-6">
        {subject.status !== "published" && (
          <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
            This investigation is <strong>{subject.status}</strong> and is visible only to staff and its author.
          </p>
        )}

        {steps.length > 0 && <FollowTheStory communitySlug={communitySlug} steps={steps} startStep={startStep} />}

        {(subject.taught || subject.evidence_shows) && <WhatWereWeTaught page={page} />}

        {page.narratives.length > 0 && (
          <section className="space-y-6">
            <SectionHeading id="compare-the-narratives" eyebrow="Side by side" title="Compare the narratives">
              Choose any of the accounts below and read them next to each other. Each says who made it, when, in what language and
              context, what it rested on, what contradicts it and how strong its evidence is. Only accounts that exist are offered.
            </SectionHeading>
            <CompareNarratives narratives={page.narratives} />
          </section>
        )}

        {page.claims.length > 0 && <Claims page={page} />}

        {page.roles.length > 0 && <WhoChangedHistory communitySlug={communitySlug} page={page} />}

        {page.depictions.length > 0 && (
          <section className="space-y-6">
            <SectionHeading id="how-they-were-depicted" eyebrow="Visual history" title="How they were depicted">
              The same subject as different people pictured it, in the order the pictures were made. Each says when it was made, how
              long after its subject lived, by whom, for whom, and what — stone, bronze, lost paint, restoration, lighting, convention —
              could mislead the eye. Nothing here infers ancestry from a face.
            </SectionHeading>
            <Depictions depictions={page.depictions} title={subject.title} />
          </section>
        )}

        {page.documents.length > 0 && (
          <section className="space-y-6">
            <SectionHeading id="original-documents" eyebrow="Primary sources" title="Original documents">
              The words themselves, in the original language where it can be shown, with each translation credited to its translator.
              Pick two translations to see exactly where they part company. The date of the original is kept apart from the dates of its
              translations.
            </SectionHeading>
            <Documents communitySlug={communitySlug} documents={page.documents} />
          </section>
        )}

        {(publishedQuestions.length > 0 || (page.isStaff && researchTasks.length > 0)) && (
          <section className="space-y-6">
            <SectionHeading id="still-unknown" eyebrow="Open questions" title="What remains unknown">
              Questions the evidence does not settle, and — for staff — the research tasks that stand in for anything that could not be
              verified, so nothing unchecked is presented as fact.
            </SectionHeading>
            <div className="grid gap-4 lg:grid-cols-2">
              {publishedQuestions.map((question) => (
                <Panel key={question.id}>
                  <p className="font-serif text-lg font-semibold">{question.question}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{question.why_open}</p>
                </Panel>
              ))}
              {page.isStaff &&
                researchTasks.map((question) => (
                  <div key={question.id} className="rounded-2xl border border-dashed border-sky-600/40 bg-sky-600/5 p-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-sky-800 dark:text-sky-300">Research task · staff only</p>
                    <p className="mt-1 font-medium">{question.question}</p>
                    <p className="mt-2 text-sm text-muted-foreground">{question.why_open}</p>
                  </div>
                ))}
            </div>
          </section>
        )}

        {page.related.length > 0 && (
          <section className="space-y-4">
            <SectionHeading id="related" eyebrow="Connections" title="Related investigations" />
            <ul className="grid gap-3 sm:grid-cols-2">
              {page.related.map(({ link, subject: other }) => (
                <li key={link.id} className="rounded-xl border bg-card p-4">
                  <span
                    className={cn(
                      "rounded px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
                      link.relation === "documented_relationship" ? "bg-emerald-600/10 text-emerald-800 dark:text-emerald-300" : "bg-muted text-muted-foreground"
                    )}
                  >
                    {link.relation === "documented_relationship" ? "Documented relationship" : "Comparable pattern — not evidence of a connection"}
                  </span>
                  <Link href={`${base}/${other.slug}`} className="mt-2 block font-medium hover:underline">
                    {other.title}
                  </Link>
                  <p className="mt-1 text-sm text-muted-foreground">{link.note}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="space-y-6">
          <SectionHeading id="contribute" eyebrow="Research together" title="Contribute">
            Suggest a correction, a missing event, a document, an image, a translation or contradictory evidence. Every contribution needs
            a source — or is marked as an unsourced research question — and is checked before anything changes.
          </SectionHeading>
          <Contribute communitySlug={communitySlug} subjectId={subject.id} isMember={isMember} submissions={page.submissions} />
        </section>

        {page.isStaff && <ChangeHistory communitySlug={communitySlug} page={page} />}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Follow the story
// ---------------------------------------------------------------------------

function FollowTheStory({
  communitySlug,
  steps,
  startStep,
}: {
  communitySlug: string;
  steps: (StoryStep & { claims: StoryStep["event"]["claims"] })[];
  startStep: string | null;
}) {
  const initial = Math.max(0, startStep ? steps.findIndex((step) => step.event.slug === startStep) : 0);
  const [index, setIndex] = useState(initial);
  const current = steps[index];
  const { previous, next } = neighbours(steps.length, index);
  const origin = startStep && steps.some((step) => step.event.slug === startStep) ? startStep : null;

  const go = useCallback((to: number | null) => {
    if (to == null) return;
    setIndex(to);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (!document.getElementById("follow-the-story")?.matches(":hover, :focus-within")) return;
      if (event.key === "ArrowRight") go(next);
      if (event.key === "ArrowLeft") go(previous);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, next, previous]);

  const timelineHref = (slug: string) => `/c/${communitySlug}/timeline?focus=${encodeURIComponent(slug)}`;

  return (
    <section id="follow-the-story" className="scroll-mt-20 space-y-6">
      <SectionHeading id="follow-the-story-heading" eyebrow="The chain of interpretation" title="Follow the story">
        Every development in order, each at the date it happened — the original event, the first accounts, who changed the telling, the
        evidence that emerged and how it is understood now. Step through it with the arrows.
      </SectionHeading>

      {/* The strip: every step, connected, the current one lit. */}
      <ol className="relative flex gap-0 overflow-x-auto pb-2" aria-label="Steps of the story">
        {steps.map((step, i) => (
          <li key={step.id} className="relative flex min-w-[8.5rem] flex-1 flex-col items-center">
            {i > 0 && <span aria-hidden className="absolute left-0 right-1/2 top-[0.6rem] h-px bg-amber-800/30" />}
            {i < steps.length - 1 && <span aria-hidden className="absolute left-1/2 right-0 top-[0.6rem] h-px bg-amber-800/30" />}
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-current={i === index ? "step" : undefined}
              className="group relative z-[1] flex flex-col items-center px-2 text-center"
            >
              <span
                className={cn(
                  "h-5 w-5 rounded-full border-2 transition-colors",
                  i === index ? "border-amber-700 bg-amber-600" : "border-amber-800/40 bg-background group-hover:bg-amber-100"
                )}
              />
              <span className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-amber-900/80 dark:text-amber-200/80">
                {anchorLabel(step.claims) ?? "Undated"}
              </span>
              <span className={cn("mt-0.5 line-clamp-2 text-xs", i === index ? "font-medium text-foreground" : "text-muted-foreground")}>
                {historyLabel("stage", step.stage)}
              </span>
            </button>
          </li>
        ))}
      </ol>

      {current && (
        <div className="grid gap-6 rounded-2xl border bg-card p-5 shadow-sm sm:p-7 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-800 dark:text-amber-300">
              Step {index + 1} of {steps.length} · {historyLabel("stage", current.stage)}
            </p>
            <p className="mt-1 font-serif text-lg text-muted-foreground">{anchorLabel(current.claims) ?? "Undated"}</p>
            <h3 className="mt-2 font-serif text-2xl font-semibold leading-snug">{current.event.title}</h3>
            {current.note && <p className="mt-3 border-l-2 border-amber-600 pl-3 text-sm italic">{current.note}</p>}
            <p className="mt-4 leading-relaxed">{current.event.summary}</p>
            {previous != null && (
              <p className="mt-4 text-sm text-muted-foreground">
                {gapBetween(steps[previous].claims, current.claims) ?? "Undated"} than the previous step.
              </p>
            )}
            <div className="mt-5 flex flex-wrap gap-2 text-sm">
              <Link href={`/c/${communitySlug}/timeline/${current.event.slug}`} className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 font-medium hover:bg-border">
                Open the full record, its sources and dates
              </Link>
              <Link href={timelineHref(current.event.slug)} className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 font-medium hover:bg-border">
                Show it on the timeline
              </Link>
            </div>
          </div>
          {current.event.image_url && (
            <figure className="min-w-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={current.event.image_url} alt={current.event.title} className="aspect-[4/3] w-full rounded-xl object-cover" />
              <figcaption className="mt-2 text-xs text-muted-foreground">Picture from the record; its caption and credit are on the record page.</figcaption>
            </figure>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4 lg:col-span-2">
            <div className="flex gap-2">
              <button type="button" onClick={() => go(previous)} disabled={previous == null} className="inline-flex items-center gap-1 rounded-full border px-4 py-2 text-sm font-medium disabled:opacity-40">
                <ChevronLeft className="h-4 w-4" />
                Earlier
              </button>
              <button type="button" onClick={() => go(next)} disabled={next == null} className="inline-flex items-center gap-1 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-40">
                Later
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <Link
              href={origin ? timelineHref(origin) : `/c/${communitySlug}/timeline`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              <CornerUpLeft className="h-4 w-4" />
              {origin ? "Back to where I was on the timeline" : "Back to the timeline"}
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// What were we taught?
// ---------------------------------------------------------------------------

function WhatWereWeTaught({ page }: { page: HistorySubjectPage }) {
  const { subject } = page;
  const promoters = page.roles.filter((role) => role.role === "author" || role.role === "promoted_by" || role.role === "commissioner");
  const revisionEvents = new Set(page.steps.filter((step) => step.stage === "revision" || step.stage === "first_account").map((step) => step.event.id));
  const earlierPromoters = promoters.filter((role) => role.event_id && revisionEvents.has(role.event_id));
  const unknown = page.questions.filter((question) => question.published);

  const panels: { title: string; body: React.ReactNode; tone: string }[] = [];
  if (subject.taught) {
    panels.push({
      title: "What we were taught",
      tone: "border-t-stone-500",
      body: (
        <>
          <p>{subject.taught}</p>
          {page.taughtSource && (
            <p className="mt-3 text-xs text-muted-foreground">
              Source: <SourceLine source={page.taughtSource} />
            </p>
          )}
        </>
      ),
    });
  }
  if (subject.earliest_records) panels.push({ title: "What the earliest records say", tone: "border-t-amber-700", body: <p>{subject.earliest_records}</p> });
  if (subject.evidence_shows) panels.push({ title: "What the evidence shows", tone: "border-t-emerald-700", body: <p>{subject.evidence_shows}</p> });
  if (subject.what_changed) panels.push({ title: "What has changed", tone: "border-t-sky-700", body: <p>{subject.what_changed}</p> });
  if (unknown.length) {
    panels.push({
      title: "What is still unknown",
      tone: "border-t-violet-700",
      body: (
        <ul className="list-disc space-y-1 pl-4">
          {unknown.map((question) => (
            <li key={question.id}>{question.question}</li>
          ))}
        </ul>
      ),
    });
  }

  return (
    <section className="space-y-6">
      <SectionHeading id="what-were-we-taught" eyebrow="Then and now" title="What were we taught?">
        A claim about what people were taught has to name the textbook, curriculum, guide or publication that taught it. This panel is
        only filled where one is named.
      </SectionHeading>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {panels.map((panel) => (
          <div key={panel.title} className={cn("rounded-2xl border border-t-4 bg-card p-5 shadow-sm", panel.tone)}>
            <h3 className="font-serif text-lg font-semibold">{panel.title}</h3>
            <div className="mt-2 text-sm leading-relaxed">{panel.body}</div>
          </div>
        ))}
      </div>
      {(earlierPromoters.length > 0 || subject.why_it_mattered) && (
        <div className="grid gap-4 lg:grid-cols-2">
          {earlierPromoters.length > 0 && (
            <Panel>
              <h3 className="font-serif text-lg font-semibold">Who promoted the earlier interpretation</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {earlierPromoters.map((role) => (
                  <li key={role.id}>
                    <span className="font-medium">{role.actor?.name}</span>{" "}
                    <span className="text-muted-foreground">({historyLabel("role", role.role).toLowerCase()})</span> — {role.note}
                  </li>
                ))}
              </ul>
            </Panel>
          )}
          {subject.why_it_mattered && (
            <Panel>
              <h3 className="font-serif text-lg font-semibold">Why it mattered</h3>
              <p className="mt-2 text-sm leading-relaxed">{subject.why_it_mattered}</p>
            </Panel>
          )}
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Claims and evidence
// ---------------------------------------------------------------------------

function Claims({ page }: { page: HistorySubjectPage }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section className="space-y-6">
      <SectionHeading id="claims" eyebrow="Evidence" title="Claims and evidence">
        Each claim is labelled twice: what kind of claim it is (square tag) and how strong its evidence is (round badge). Open a claim for
        the reasoning, what counts against it, and what would change the assessment.
      </SectionHeading>
      <ul className="space-y-3">
        {page.claims.map((claim) => {
          const isOpen = open === claim.id;
          return (
            <li key={claim.id} className="rounded-2xl border bg-card shadow-sm">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : claim.id)}
                aria-expanded={isOpen}
                className="flex w-full items-start justify-between gap-4 p-5 text-left"
              >
                <span className="min-w-0">
                  <span className="flex flex-wrap gap-2">
                    <ClaimKindBadge claimKind={claim.claim_kind} />
                    <EvidenceBadge evidenceClass={claim.evidence_class} />
                  </span>
                  <span className="mt-2 block font-serif text-lg font-medium leading-snug">{claim.statement}</span>
                </span>
                <ChevronDown className={cn("mt-1 h-5 w-5 shrink-0 transition-transform", isOpen && "rotate-180")} />
              </button>
              {isOpen && (
                <div className="grid gap-5 border-t px-5 pb-5 pt-4 text-sm md:grid-cols-2">
                  <div>
                    <h4 className="font-semibold">Why this classification</h4>
                    <p className="mt-1 text-muted-foreground">{claim.reasoning}</p>
                    {claim.contradicting && (
                      <>
                        <h4 className="mt-4 font-semibold">What counts against it</h4>
                        <p className="mt-1 text-muted-foreground">{claim.contradicting}</p>
                      </>
                    )}
                    {claim.what_would_change && (
                      <>
                        <h4 className="mt-4 font-semibold">What would change this</h4>
                        <p className="mt-1 text-muted-foreground">{claim.what_would_change}</p>
                      </>
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold">Sources</h4>
                    <div className="mt-2">
                      <CitationList citations={claim.citations} />
                    </div>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Who changed history?
// ---------------------------------------------------------------------------

function WhoChangedHistory({ communitySlug, page }: { communitySlug: string; page: HistorySubjectPage }) {
  const eventTitle = new Map(page.steps.map((step) => [step.event.id, step.event.title]));
  const groups = ACTOR_ROLES.map((role) => ({ role, items: page.roles.filter((item) => item.role === role.key) })).filter(
    (group) => group.items.length > 0
  );
  return (
    <section className="space-y-6">
      <SectionHeading id="who-changed-history" eyebrow="People and institutions" title="Who changed history?">
        The documented relationship of each person and institution to this story. Benefiting from a version of history, or being alleged
        to have been involved, is never treated as proof of responsibility or coordination.
      </SectionHeading>
      <div className="grid gap-4 md:grid-cols-2">
        {groups.map(({ role, items }) => {
          const caution = NOT_RESPONSIBILITY_ROLES.includes(role.key);
          return (
            <Panel key={role.key} className={caution ? "border-dashed" : undefined}>
              <h3 className="flex items-center gap-2 font-serif text-lg font-semibold">
                {role.label}
                {caution && <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden />}
              </h3>
              <p className={cn("text-xs", caution ? "font-medium text-amber-800 dark:text-amber-300" : "text-muted-foreground")}>{role.hint}</p>
              <ul className="mt-3 space-y-3">
                {items.map((item) => (
                  <li key={item.id} className="text-sm">
                    <Link href={`/c/${communitySlug}/timeline/rewriting-history/people#${item.actor?.slug ?? ""}`} className="font-medium hover:underline">
                      {item.actor?.name ?? "Unknown"}
                    </Link>
                    {item.actor?.actor_type && <span className="text-muted-foreground"> · {historyLabel("actorType", item.actor.actor_type)}</span>}
                    {item.event_id && eventTitle.get(item.event_id) && (
                      <span className="block text-xs text-muted-foreground">in: {eventTitle.get(item.event_id)}</span>
                    )}
                    <span className="mt-1 block">{item.note}</span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-2">
                      <EvidenceBadge evidenceClass={item.evidence_class} />
                    </span>
                    {item.citations.length > 0 && (
                      <div className="mt-2">
                        <CitationList citations={item.citations} compact />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </Panel>
          );
        })}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Bookmark and change history
// ---------------------------------------------------------------------------

function SaveButton({ communitySlug, subjectId, initial }: { communitySlug: string; subjectId: string; initial: boolean }) {
  const [saved, setSaved] = useState(initial);
  const [busy, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      <button
        type="button"
        disabled={busy}
        onClick={() =>
          startTransition(async () => {
            const result = await toggleSavedSubject(communitySlug, subjectId, !saved);
            if ("error" in result) setError(result.error);
            else setSaved(result.saved);
          })
        }
        aria-pressed={saved}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium",
          saved ? "border-amber-300 bg-amber-200 text-stone-950" : "border-white/30 text-stone-100 hover:bg-white/10"
        )}
      >
        {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
        {saved ? "In my research collection" : "Save to my research collection"}
      </button>
      {error && <span className="text-sm text-rose-300">{error}</span>}
    </>
  );
}

function ChangeHistory({ communitySlug, page }: { communitySlug: string; page: HistorySubjectPage }) {
  const [revisions, setRevisions] = useState<TimelineHistoryRevision[] | null>(null);
  const [busy, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const ids = [
    page.subject.id,
    ...page.narratives.map((row) => row.id),
    ...page.claims.map((row) => row.id),
    ...page.roles.map((row) => row.id),
    ...page.depictions.map((row) => row.id),
    ...page.questions.map((row) => row.id),
    ...page.submissions.map((row) => row.id),
  ];
  return (
    <section className="rounded-2xl border border-dashed p-5">
      <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        <HistoryIcon className="h-4 w-4" /> Change history (staff)
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Every edit and removal of this investigation&apos;s text keeps the previous version. Record edits are in each record&apos;s own history.
      </p>
      {revisions === null ? (
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            startTransition(async () => {
              const result = await loadHistoryRevisions(communitySlug, ids);
              if ("error" in result) setError(result.error);
              else setRevisions(result.revisions);
            })
          }
          className="mt-3 rounded-full bg-muted px-4 py-1.5 text-sm font-medium"
        >
          {busy ? "Loading…" : "Show the change history"}
        </button>
      ) : revisions.length === 0 ? (
        <p className="mt-3 text-sm">No changes since it was added.</p>
      ) : (
        <ul className="mt-3 space-y-2 text-sm">
          {revisions.map((revision) => (
            <li key={revision.id} className="rounded-lg bg-muted/50 p-3">
              <span className="font-medium">
                {revision.entity} {revision.action}
              </span>{" "}
              <span className="text-muted-foreground">{new Date(revision.created_at).toLocaleString()}</span>
              <details className="mt-1">
                <summary className="cursor-pointer text-xs text-muted-foreground">Previous version</summary>
                <pre className="mt-1 max-h-60 overflow-auto whitespace-pre-wrap text-xs">{JSON.stringify(revision.old_row, null, 2)}</pre>
              </details>
            </li>
          ))}
        </ul>
      )}
      {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
      <p className="mt-3 text-xs text-muted-foreground">
        <ExternalLink className="mr-1 inline h-3 w-3" />
        To change the text itself, edit it through the database or ask for an update in the next batch; contributions above are the route for readers.
      </p>
    </section>
  );
}
