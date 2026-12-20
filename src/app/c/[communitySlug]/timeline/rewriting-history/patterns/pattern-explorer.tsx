"use client";

import { useMemo, useState } from "react";
import Link from "@/components/ui/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatYear } from "@/lib/timeline/time";
import { HISTORY_PATTERNS } from "@/lib/timeline/rewriting-history/taxonomy";
import { lanesExtent, patternLanes, type PatternStep } from "@/lib/timeline/rewriting-history/story";
import { rewritingPath } from "@/lib/timeline/rewriting-history/shared";

type SubjectOption = { slug: string; title: string; patterns: string[] };

export function PatternExplorer({ communitySlug, subjects, steps }: { communitySlug: string; subjects: SubjectOption[]; steps: PatternStep[] }) {
  const base = rewritingPath(communitySlug);
  const patterns = useMemo(() => HISTORY_PATTERNS.filter((option) => steps.some((step) => step.patterns.includes(option.key))), [steps]);
  const [pattern, setPattern] = useState<string | null>(patterns[0]?.key ?? null);
  const [chosen, setChosen] = useState<string[]>(() => subjects.slice(0, 4).map((subject) => subject.slug));
  const lanes = patternLanes(steps, chosen, pattern);
  const extent = lanesExtent(lanes);
  const position = (year: number | null) =>
    extent && year != null ? ((year - extent.from) / Math.max(1, extent.to - extent.from)) * 100 : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link href={base} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> The Rewriting of History
      </Link>
      <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Patterns across civilisations</h1>
      <p className="mt-2 max-w-3xl text-muted-foreground">
        The same kind of change, in different places and centuries, laid out in parallel lanes on one time axis.
      </p>
      <p className="mt-3 max-w-3xl rounded-xl border border-amber-700/30 bg-amber-50 p-3 text-sm text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
        <strong>Comparable is not connected.</strong> Lanes are never joined. Two histories that look alike are a pattern worth
        studying, not evidence that one caused or copied the other. A documented relationship is only shown where a source records it,
        on the subject&apos;s own page.
      </p>

      <div className="mt-6 space-y-3">
        <div role="group" aria-label="Pattern" className="flex flex-wrap gap-2">
          <PatternChip on={pattern === null} onClick={() => setPattern(null)} label="Every step" />
          {patterns.map((option) => (
            <PatternChip key={option.key} on={pattern === option.key} onClick={() => setPattern(option.key)} label={option.label} />
          ))}
        </div>
        <div role="group" aria-label="Subjects" className="flex flex-wrap gap-2">
          {subjects.map((subject) => {
            const on = chosen.includes(subject.slug);
            return (
              <button
                key={subject.slug}
                type="button"
                aria-pressed={on}
                onClick={() => setChosen((current) => (on ? current.filter((slug) => slug !== subject.slug) : [...current, subject.slug]))}
                className={cn("rounded-lg border px-2.5 py-1 text-sm", on ? "bg-foreground text-background" : "hover:bg-muted")}
              >
                {subject.title}
              </button>
            );
          })}
        </div>
      </div>

      {extent && (
        <div className="mt-6 flex justify-between text-xs text-muted-foreground">
          <span>{formatYear(extent.from)}</span>
          <span>{formatYear(extent.to)}</span>
        </div>
      )}
      <div className="mt-2 space-y-4">
        {lanes.map((lane) => (
          <section key={lane.subjectSlug} className="rounded-2xl border bg-card p-4">
            <Link href={`${base}/${lane.subjectSlug}`} className="font-serif text-lg font-semibold hover:underline">
              {lane.subjectTitle}
            </Link>
            {lane.steps.length === 0 ? (
              <p className="mt-1 text-sm text-muted-foreground">No steps marked with this pattern.</p>
            ) : (
              <>
                <div aria-hidden className="relative mt-3 hidden h-3 rounded-full bg-muted sm:block">
                  {lane.steps.map((step) => {
                    const left = position(step.year);
                    return left == null ? null : (
                      <span key={step.eventSlug} className="absolute top-0 h-3 w-3 -translate-x-1/2 rounded-full bg-amber-700" style={{ left: `${left}%` }} title={step.title} />
                    );
                  })}
                </div>
                <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {lane.steps.map((step) => (
                    <li key={step.eventSlug} className="rounded-lg border p-2.5 text-sm">
                      <span className="block text-xs text-muted-foreground">{step.dateLabel ?? "Date not settled"}</span>
                      <Link href={`${base}/${lane.subjectSlug}?step=${step.eventSlug}#follow-the-story`} className="font-medium hover:underline">
                        {step.title}
                      </Link>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}

function PatternChip({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn("rounded-full border px-3 py-1 text-sm", on ? "border-amber-700/50 bg-amber-50 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100" : "hover:bg-muted")}
    >
      {label}
    </button>
  );
}
