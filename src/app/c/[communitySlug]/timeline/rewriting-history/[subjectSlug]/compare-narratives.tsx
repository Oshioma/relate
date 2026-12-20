"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { historyHint, historyLabel } from "@/lib/timeline/rewriting-history/taxonomy";
import type { HistorySubjectPage } from "@/lib/data/rewriting-history";
import { CitationList, EvidenceBadge } from "../ui";

// COMPARE THE NARRATIVES — any two (or three) accounts of the same subject in
// columns, field by field, so the reader sees what each one rested on rather
// than which one sounds more confident. Only accounts that exist are offered:
// there is never an empty "indigenous account" placeholder.

type Narrative = HistorySubjectPage["narratives"][number];

const FIELDS: { key: keyof Narrative; label: string }[] = [
  { key: "context", label: "Context" },
  { key: "primary_evidence", label: "Primary evidence" },
  { key: "supporting_evidence", label: "Supporting evidence" },
  { key: "contradictory_evidence", label: "What contradicts it" },
  { key: "limitations", label: "Limitations" },
];

export function CompareNarratives({ narratives }: { narratives: Narrative[] }) {
  const [chosen, setChosen] = useState<string[]>(() => narratives.slice(0, 2).map((narrative) => narrative.id));
  const shown = narratives.filter((narrative) => chosen.includes(narrative.id));

  function toggle(id: string) {
    setChosen((current) => {
      if (current.includes(id)) return current.length > 1 ? current.filter((value) => value !== id) : current;
      // Three columns is the most that still reads side by side on a laptop.
      const next = [...current, id];
      return next.length > 3 ? next.slice(next.length - 3) : next;
    });
  }

  return (
    <div className="space-y-5">
      <div role="group" aria-label="Choose accounts to compare" className="flex flex-wrap gap-2">
        {narratives.map((narrative) => {
          const on = chosen.includes(narrative.id);
          return (
            <button
              key={narrative.id}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(narrative.id)}
              title={historyHint("narrative", narrative.kind)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-left text-sm transition-colors",
                on ? "border-amber-700/50 bg-amber-50 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100" : "hover:bg-muted"
              )}
            >
              <span className="block text-[10px] font-semibold uppercase tracking-wide opacity-70">
                {historyLabel("narrative", narrative.kind)}
              </span>
              {narrative.title}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground">Pick up to three. Tap a chosen account again to take it out.</p>

      <div className={cn("grid gap-4", shown.length === 2 && "lg:grid-cols-2", shown.length >= 3 && "lg:grid-cols-3")}>
        {shown.map((narrative) => (
          <article key={narrative.id} className="flex flex-col rounded-2xl border bg-card p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-800/80 dark:text-amber-300/80">
              {historyLabel("narrative", narrative.kind)}
            </p>
            <h3 className="mt-1 font-serif text-xl font-semibold leading-snug">{narrative.title}</h3>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
              {narrative.author && (
                <>
                  <dt className="text-muted-foreground">By</dt>
                  <dd>{narrative.author}</dd>
                </>
              )}
              {narrative.institution && (
                <>
                  <dt className="text-muted-foreground">Institution</dt>
                  <dd>{narrative.institution}</dd>
                </>
              )}
              {(narrative.published_display || narrative.published_year != null) && (
                <>
                  <dt className="text-muted-foreground">When</dt>
                  <dd>{narrative.published_display || narrative.published_year}</dd>
                </>
              )}
              {narrative.original_language && (
                <>
                  <dt className="text-muted-foreground">Language</dt>
                  <dd>{narrative.original_language}</dd>
                </>
              )}
            </dl>
            <div className="mt-3">
              <EvidenceBadge evidenceClass={narrative.evidence_class} />
            </div>
            <p className="mt-4 text-[15px] leading-relaxed">{narrative.summary}</p>
            <div className="mt-4 space-y-3">
              {FIELDS.map(({ key, label }) => {
                const value = narrative[key];
                if (typeof value !== "string" || !value.trim()) return null;
                return (
                  <div key={key}>
                    <h4 className={cn("text-xs font-semibold uppercase tracking-wide", key === "contradictory_evidence" ? "text-rose-800 dark:text-rose-300" : "text-muted-foreground")}>
                      {label}
                    </h4>
                    <p className="mt-0.5 text-sm leading-relaxed">{value}</p>
                  </div>
                );
              })}
            </div>
            <div className="mt-auto border-t pt-4">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Sources</h4>
              <CitationList citations={narrative.citations} compact />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
