import { cn } from "@/lib/utils";
import {
  EVIDENCE_TONE_CLASSES,
  evidenceTone,
  historyHint,
  historyLabel,
} from "@/lib/timeline/rewriting-history/taxonomy";
import type { Citation, CitedSource } from "@/lib/data/rewriting-history";
import { sourceTypeLabel } from "@/lib/timeline/taxonomy";

// SMALL SHARED PIECES OF THE REWRITING OF HISTORY PAGES.
//
// The evidence badge and the claim-kind badge are deliberately two different
// shapes: a rounded, coloured pill for how strong the evidence is, a square,
// outlined tag for what kind of claim it is. Side by side they cannot be read
// as one scale.

export function EvidenceBadge({ evidenceClass, className }: { evidenceClass: string; className?: string }) {
  return (
    <span
      title={historyHint("evidence", evidenceClass)}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        EVIDENCE_TONE_CLASSES[evidenceTone(evidenceClass)],
        className
      )}
    >
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {historyLabel("evidence", evidenceClass)}
    </span>
  );
}

export function ClaimKindBadge({ claimKind }: { claimKind: string }) {
  return (
    <span
      title={historyHint("claimKind", claimKind)}
      className="inline-flex items-center rounded border border-foreground/20 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-foreground/70"
    >
      {historyLabel("claimKind", claimKind)}
    </span>
  );
}

export function SourceLine({ source, reference }: { source: CitedSource; reference?: string | null }) {
  const parts = [source.author, source.published_display || (source.published_year ? String(source.published_year) : null)].filter(Boolean);
  return (
    <span>
      {source.url ? (
        <a href={source.url} target="_blank" rel="noopener noreferrer" className="font-medium text-foreground underline decoration-foreground/20 underline-offset-2 hover:decoration-foreground">
          {source.title}
        </a>
      ) : (
        <span className="font-medium text-foreground">{source.title}</span>
      )}
      {parts.length > 0 && <span className="text-muted-foreground"> — {parts.join(", ")}</span>}
      {source.work_title && <span className="text-muted-foreground">, {source.work_title}</span>}
      {(reference || source.reference) && <span className="text-muted-foreground">. {reference || source.reference}</span>}
      <span className="ml-1.5 rounded bg-muted px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
        {sourceTypeLabel(source.source_type)}
      </span>
    </span>
  );
}

const RELATION_LABEL: Record<string, string> = { supports: "Supports", disputes: "Disputes", context: "Context" };

export function CitationList({ citations, compact = false }: { citations: Citation[]; compact?: boolean }) {
  if (!citations.length) {
    return <p className="text-xs italic text-muted-foreground">No source attached.</p>;
  }
  return (
    <ul className={cn("space-y-1.5", compact ? "text-xs" : "text-sm")}>
      {citations.map((citation) =>
        citation.source ? (
          <li key={citation.id} className="flex gap-2">
            <span
              className={cn(
                "mt-0.5 shrink-0 rounded px-1.5 text-[10px] font-semibold uppercase leading-5 tracking-wide",
                citation.relation === "disputes"
                  ? "bg-rose-600/10 text-rose-700 dark:text-rose-300"
                  : citation.relation === "context"
                    ? "bg-muted text-muted-foreground"
                    : "bg-emerald-600/10 text-emerald-700 dark:text-emerald-300"
              )}
            >
              {RELATION_LABEL[citation.relation] ?? citation.relation}
            </span>
            <span className="min-w-0">
              <SourceLine source={citation.source} reference={citation.reference} />
              {citation.note && !compact && <span className="block text-muted-foreground">{citation.note}</span>}
            </span>
          </li>
        ) : null
      )}
    </ul>
  );
}

export function SectionHeading({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div id={id} className="scroll-mt-24">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-800/80 dark:text-amber-300/80">{eyebrow}</p>
      <h2 className="mt-1 font-serif text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
      {children && <div className="mt-2 max-w-3xl text-muted-foreground">{children}</div>}
    </div>
  );
}

/** The paper-and-ink panel used for the archive feel, without conspiracy styling. */
export function Panel({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("rounded-2xl border bg-card p-5 shadow-sm sm:p-6", className)}>{children}</div>;
}
