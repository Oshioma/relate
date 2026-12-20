"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "@/components/ui/link";
import { ArrowLeft, ArrowRight, Bookmark, Check, ChevronDown, Network, Scale, Search, Users, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatYear } from "@/lib/timeline/time";
import { storySpan, matchesSearch } from "@/lib/timeline/rewriting-history/story";
import {
  CLAIM_KINDS,
  EVIDENCE_CLASSES,
  HISTORY_CATEGORIES,
  historyLabel,
} from "@/lib/timeline/rewriting-history/taxonomy";
import { REWRITING_TRACK_TAG } from "@/lib/timeline/rewriting-history/shared";
import type { HistorySubjectCard } from "@/lib/data/rewriting-history";
import type { TimelineHistorySubmission } from "@/types/database";
import { useFormDraft } from "@/lib/use-form-draft";
import { seedRewritingOfHistoryDataset } from "../actions";
import { reviewHistorySubmission } from "./actions";
import { EvidenceBadge, ClaimKindBadge } from "./ui";

export function CollectionHome({
  communitySlug,
  subjects,
  isStaff,
  isMember,
  pending,
  savedIds,
}: {
  communitySlug: string;
  subjects: HistorySubjectCard[] | null;
  isStaff: boolean;
  isMember: boolean;
  pending: TimelineHistorySubmission[];
  savedIds: string[];
}) {
  const base = `/c/${communitySlug}/timeline/rewriting-history`;
  const [query, setQuery] = useState("");
  const [categories, setCategories] = useState<Set<string>>(new Set());
  const [savedOnly, setSavedOnly] = useState(false);
  const saved = useMemo(() => new Set(savedIds), [savedIds]);

  const list = useMemo(() => subjects ?? [], [subjects]);
  const hero = list.find((subject) => subject.hero_image)?.hero_image ?? null;

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const subject of list) for (const key of subject.categories) map.set(key, (map.get(key) ?? 0) + 1);
    return map;
  }, [list]);

  const shown = list.filter(
    (subject) =>
      (!savedOnly || saved.has(subject.id)) &&
      [...categories].every((key) => subject.categories.includes(key)) &&
      matchesSearch(
        [subject.title, subject.summary, subject.region, ...subject.civilisations, ...subject.steps.map((step) => step.event.title)],
        query
      )
  );

  const toggle = (key: string) =>
    setCategories((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const firstSubject = list[0];

  return (
    <div className="pb-16">
      {/* ---- Introduction --------------------------------------------------- */}
      <section className="relative isolate overflow-hidden bg-stone-950 text-stone-50">
        {hero && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero.url} alt={hero.caption} className="absolute inset-0 -z-10 h-full w-full object-cover opacity-45" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-stone-950 via-stone-950/70 to-stone-950/30" />
          </>
        )}
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-6 sm:px-6 sm:pb-20">
          <Link href={`/c/${communitySlug}/timeline`} className="inline-flex items-center gap-1.5 text-sm text-stone-300 hover:text-white">
            <ArrowLeft className="h-4 w-4" />
            Back to the timeline
          </Link>
          <p className="mt-10 text-xs font-semibold uppercase tracking-[0.3em] text-amber-200/80">A research collection</p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">The Rewriting of History</h1>
          <p className="mt-3 font-serif text-xl italic text-amber-100/90 sm:text-2xl">History has a history of its own.</p>
          <div className="mt-8 max-w-2xl space-y-4 text-base leading-relaxed text-stone-200 sm:text-lg">
            <p>
              What happens when the people who record history are also the people who conquer, govern, educate or control its
              publication?
            </p>
            <p>
              Explore how historical narratives have changed across thousands of years. Compare original records, archaeological
              discoveries, religious texts, artistic representations and modern research.
            </p>
            <p>
              Discover who told the story, who challenged it, what evidence survived and what questions remain unanswered.
            </p>
            <p className="font-medium text-white">Look at the evidence. Explore different perspectives. Reach your own conclusions.</p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/c/${communitySlug}/timeline?tag=${encodeURIComponent(REWRITING_TRACK_TAG)}`}
              className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-5 py-2.5 text-sm font-semibold text-stone-950 hover:bg-white"
            >
              Explore the Timeline
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={firstSubject ? `${base}/${firstSubject.slug}#compare-the-narratives` : `${base}/patterns`}
              className="inline-flex items-center gap-2 rounded-full border border-amber-100/40 px-5 py-2.5 text-sm font-semibold text-amber-50 hover:bg-white/10"
            >
              <Scale className="h-4 w-4" />
              Compare the Evidence
            </Link>
          </div>
          {hero && <p className="mt-10 text-xs text-stone-400">{hero.caption} {hero.credit}</p>}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* ---- Ways in ------------------------------------------------------- */}
        <nav aria-label="Parts of the collection" className="relative z-10 -mt-6 flex flex-wrap gap-2">
          <a href="#subjects" className="inline-flex items-center gap-1.5 rounded-full border bg-card px-4 py-2 text-sm font-medium shadow-sm hover:bg-muted">
            Subjects ({list.length})
          </a>
          <Link href={`${base}/people`} className="inline-flex items-center gap-1.5 rounded-full border bg-card px-4 py-2 text-sm font-medium shadow-sm hover:bg-muted">
            <Users className="h-4 w-4" />
            Who changed history?
          </Link>
          <Link href={`${base}/patterns`} className="inline-flex items-center gap-1.5 rounded-full border bg-card px-4 py-2 text-sm font-medium shadow-sm hover:bg-muted">
            <Scale className="h-4 w-4" />
            Patterns across civilisations
          </Link>
          <Link href={`${base}/connections`} className="inline-flex items-center gap-1.5 rounded-full border bg-card px-4 py-2 text-sm font-medium shadow-sm hover:bg-muted">
            <Network className="h-4 w-4" />
            Connections
          </Link>
        </nav>

        {isStaff && <StaffPanel communitySlug={communitySlug} pending={pending} subjects={list} migrated={subjects !== null} />}

        <EvidenceGuide />

        {/* ---- Subjects ------------------------------------------------------ */}
        <section id="subjects" className="mt-12 scroll-mt-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl">Investigations</h2>
              <p className="mt-1 text-muted-foreground">
                Each one follows a single subject through every telling, at the date each telling was made.
              </p>
            </div>
            <label className="relative w-full sm:w-72">
              <span className="sr-only">Search the collection</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search subjects, places, people…"
                className="w-full rounded-full border bg-card py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
          </div>

          <div className="mt-5 flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
            {HISTORY_CATEGORIES.map((category) => {
              const count = counts.get(category.key) ?? 0;
              const on = categories.has(category.key);
              return (
                <button
                  key={category.key}
                  type="button"
                  onClick={() => toggle(category.key)}
                  aria-pressed={on}
                  title={category.hint}
                  disabled={count === 0 && !on}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-colors disabled:opacity-40",
                    on ? "border-foreground bg-foreground text-background" : "bg-card text-muted-foreground hover:text-foreground"
                  )}
                >
                  {category.label}
                  {count > 0 && <span className="ml-1 opacity-60">{count}</span>}
                </button>
              );
            })}
            {isMember && (
              <button
                type="button"
                onClick={() => setSavedOnly((value) => !value)}
                aria-pressed={savedOnly}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium",
                  savedOnly ? "border-amber-700 bg-amber-700 text-white" : "bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                <Bookmark className="h-3 w-3" />
                My research collection
              </button>
            )}
            {(categories.size > 0 || savedOnly || query) && (
              <button
                type="button"
                onClick={() => {
                  setCategories(new Set());
                  setSavedOnly(false);
                  setQuery("");
                }}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" />
                Clear
              </button>
            )}
          </div>

          {subjects === null ? (
            <p className="mt-8 rounded-xl border border-dashed p-6 text-muted-foreground">
              The collection&apos;s tables are not on this site yet. They arrive with the next database update.
            </p>
          ) : list.length === 0 ? (
            <p className="mt-8 rounded-xl border border-dashed p-6 text-muted-foreground">
              No investigations have been added yet.{" "}
              {isStaff ? "Use “Add or update the collection” above." : "A staff member can add them."}
            </p>
          ) : shown.length === 0 ? (
            <p className="mt-8 text-muted-foreground">Nothing matches those filters.</p>
          ) : (
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((subject) => (
                <SubjectCard key={subject.id} subject={subject} href={`${base}/${subject.slug}`} saved={saved.has(subject.id)} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function SubjectCard({ subject, href, saved }: { subject: HistorySubjectCard; href: string; saved: boolean }) {
  const span = storySpan(subject.steps.map((step) => ({ position: step.position, claims: step.event.claims })));
  const image = subject.hero_image?.url ?? subject.steps.find((step) => step.event.image_url)?.event.image_url ?? null;
  return (
    <li className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-[16/9] bg-stone-200 dark:bg-stone-800">
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" className="h-full w-full object-cover" loading="lazy" />
        )}
        {subject.status !== "published" && (
          <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-2 py-0.5 text-xs font-semibold text-black">{subject.status}</span>
        )}
        {saved && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white">
            <Bookmark className="h-3 w-3" /> Saved
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        {span && (
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-800/80 dark:text-amber-300/80">
            {formatYear(Math.round(span.from), { compact: true })} → {formatYear(Math.round(span.to), { compact: true })} · {subject.steps.length} steps
          </p>
        )}
        <h3 className="mt-2 font-serif text-xl font-semibold leading-snug">
          <Link href={href} className="after:absolute after:inset-0">
            {subject.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-4 text-sm text-muted-foreground">{subject.summary}</p>
        <div className="mt-auto flex flex-wrap gap-1 pt-4">
          {subject.categories.slice(0, 4).map((key) => (
            <span key={key} className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
              {historyLabel("category", key)}
            </span>
          ))}
          {subject.categories.length > 4 && (
            <span className="rounded-full px-2 py-0.5 text-[11px] text-muted-foreground">+{subject.categories.length - 4}</span>
          )}
        </div>
      </div>
    </li>
  );
}

function EvidenceGuide() {
  const [open, setOpen] = useState(false);
  return (
    <section className="mt-10 rounded-2xl border bg-card p-5 sm:p-6">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 text-left"
      >
        <span>
          <span className="block font-serif text-lg font-semibold">How the evidence is classified</span>
          <span className="block text-sm text-muted-foreground">
            Two separate labels on every claim: what kind of claim it is, and how well the evidence supports it. No percentages.
          </span>
        </span>
        <ChevronDown className={cn("h-5 w-5 shrink-0 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold">Strength of evidence</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              A widely accepted interpretation is not automatically correct, and an alternative one is not automatically false. Both are
              measured against the same standard.
            </p>
            <ul className="mt-3 space-y-2">
              {EVIDENCE_CLASSES.map((item) => (
                <li key={item.key} className="flex flex-wrap items-baseline gap-2 text-sm">
                  <EvidenceBadge evidenceClass={item.key} />
                  <span className="text-muted-foreground">{item.hint}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold">Kind of claim</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Who benefited from something is not evidence of who did it, and an alleged coordination is not a proven one.
            </p>
            <ul className="mt-3 space-y-2">
              {CLAIM_KINDS.map((item) => (
                <li key={item.key} className="flex flex-wrap items-baseline gap-2 text-sm">
                  <ClaimKindBadge claimKind={item.key} />
                  <span className="text-muted-foreground">{item.hint}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}

function StaffPanel({
  communitySlug,
  pending,
  subjects,
  migrated,
}: {
  communitySlug: string;
  pending: TimelineHistorySubmission[];
  subjects: HistorySubjectCard[];
  migrated: boolean;
}) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const titles = new Map(subjects.map((subject) => [subject.id, subject.title]));

  const install = () =>
    startTransition(async () => {
      setMessage(null);
      const result = await seedRewritingOfHistoryDataset(communitySlug);
      if ("error" in result) {
        setMessage(result.error);
        return;
      }
      const h = result.history;
      const parts = [
        `${result.added} records added`,
        `${h.subjectsAdded} subjects`,
        `${h.stepsAdded} story steps`,
        `${h.rowsAdded} accounts, claims, roles, depictions and questions`,
        `${h.citationsAdded} citations`,
        `${h.actorsAdded} people and institutions`,
      ];
      if (h.stepsMissingRecord.length) parts.push(`${h.stepsMissingRecord.length} steps wait for records not on this timeline yet`);
      if (h.errors.length) parts.push(`problems: ${h.errors.slice(0, 3).join("; ")}`);
      setMessage(parts.join(" · ") + ". Then press “Bring hotlinked pictures in” on the timeline.");
      router.refresh();
    });

  return (
    <section className="mt-8 rounded-2xl border border-amber-700/30 bg-amber-50/70 p-5 dark:bg-amber-950/20">
      <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-amber-900 dark:text-amber-200">For staff</h2>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={install}
          disabled={busy || !migrated}
          className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-50"
        >
          {busy ? "Adding…" : "Add or update the collection"}
        </button>
        <span className="text-sm text-muted-foreground">
          Adds any subject, record, account or source not yet here. Never changes or removes anything already present.
        </span>
      </div>
      {message && <p className="mt-3 text-sm">{message}</p>}

      <h3 className="mt-6 text-sm font-semibold">Contributions waiting for review ({pending.length})</h3>
      {pending.length === 0 ? (
        <p className="mt-1 text-sm text-muted-foreground">Nothing waiting.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {pending.map((submission) => (
            <PendingItem
              key={submission.id}
              communitySlug={communitySlug}
              submission={submission}
              subjectTitle={submission.subject_id ? titles.get(submission.subject_id) ?? null : null}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

function PendingItem({
  communitySlug,
  submission,
  subjectTitle,
}: {
  communitySlug: string;
  submission: TimelineHistorySubmission;
  subjectTitle: string | null;
}) {
  const router = useRouter();
  const { formRef, clearDraft } = useFormDraft(`history-review:${submission.id}`);
  const [busy, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const decide = (decision: "approved" | "rejected") =>
    startTransition(async () => {
      const note = String(new FormData(formRef.current ?? undefined).get("review_note") ?? "");
      const result = await reviewHistorySubmission(communitySlug, submission.id, decision, note);
      if ("error" in result) setError(result.error);
      else {
        clearDraft();
        router.refresh();
      }
    });
  return (
    <li className="rounded-xl border bg-card p-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">
        {historyLabel("submission", submission.kind)}
        {subjectTitle && <> · {subjectTitle}</>} · {new Date(submission.created_at).toLocaleDateString()}
      </p>
      <p className="mt-1 font-medium">{submission.title}</p>
      <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">{submission.body}</p>
      <p className="mt-2 text-sm">
        {submission.is_unsourced_question ? (
          <span className="rounded bg-sky-600/10 px-1.5 py-0.5 text-xs font-medium text-sky-800 dark:text-sky-300">Unsourced research question</span>
        ) : (
          <>
            <span className="text-muted-foreground">Source: </span>
            {submission.source_citation}
            {submission.source_url && (
              <>
                {" "}
                <a href={submission.source_url} target="_blank" rel="noopener noreferrer" className="underline">
                  {submission.source_url}
                </a>
              </>
            )}
          </>
        )}
      </p>
      <form ref={formRef} onSubmit={(event) => event.preventDefault()} className="mt-3 flex flex-wrap items-center gap-2">
        <input
          name="review_note"
          defaultValue=""
          placeholder="Note to the contributor (optional)"
          className="min-w-0 flex-1 rounded-md border bg-background px-3 py-1.5 text-sm"
        />
        <button type="button" disabled={busy} onClick={() => decide("approved")} className="inline-flex items-center gap-1 rounded-md bg-emerald-700 px-3 py-1.5 text-sm text-white disabled:opacity-50">
          <Check className="h-4 w-4" /> Approve
        </button>
        <button type="button" disabled={busy} onClick={() => decide("rejected")} className="inline-flex items-center gap-1 rounded-md bg-muted px-3 py-1.5 text-sm disabled:opacity-50">
          <X className="h-4 w-4" /> Decline
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
    </li>
  );
}
