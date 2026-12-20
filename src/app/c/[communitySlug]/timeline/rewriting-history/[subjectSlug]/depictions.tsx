"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { PhotoGallery, PhotoOpener, type ViewerPhoto } from "@/components/editorial-guide/photo-viewer";
import { historyHint, historyLabel } from "@/lib/timeline/rewriting-history/taxonomy";
import { depictionGap } from "@/lib/timeline/rewriting-history/story";
import type { HistorySubjectPage } from "@/lib/data/rewriting-history";
import { CitationList } from "../ui";

// HOW THEY WERE DEPICTED — a chronological gallery (oldest picture first),
// every picture opening in the shared full-screen viewer for zooming and
// stepping through, and a before/after slider for any two of them.
//
// Each card says when it was made and how long after its subject lived, and
// names what could mislead the eye. Nothing here is generated or retouched:
// the pictures are shown as their holders publish them, and a picture whose
// identification is uncertain says so first, in its caption.

type Depiction = HistorySubjectPage["depictions"][number];

function chronological(depictions: Depiction[]): Depiction[] {
  return [...depictions].sort((a, b) => {
    const ay = a.created_year ?? Number.POSITIVE_INFINITY;
    const by = b.created_year ?? Number.POSITIVE_INFINITY;
    return ay - by || a.position - b.position;
  });
}

function toPhoto(depiction: Depiction): ViewerPhoto {
  return {
    src: depiction.image_url,
    alt: depiction.depicts,
    caption: depiction.caption,
    credit: depiction.credit || depiction.artist || "Unknown maker",
    licence: depiction.licence || "See source",
    sourceUrl: depiction.source_url || depiction.original_url || depiction.image_url,
    identificationStatus: depiction.identification_status === "unverified" ? "unverified" : "secure",
  };
}

export function Depictions({ depictions, title }: { depictions: Depiction[]; title: string }) {
  const ordered = useMemo(() => chronological(depictions), [depictions]);
  const photos = useMemo(() => ordered.map(toPhoto), [ordered]);
  const [left, setLeft] = useState(ordered[0]?.id ?? "");
  const [right, setRight] = useState(ordered[ordered.length - 1]?.id ?? "");
  const leftDepiction = ordered.find((d) => d.id === left) ?? ordered[0];
  const rightDepiction = ordered.find((d) => d.id === right) ?? ordered[ordered.length - 1];

  return (
    <div className="space-y-8">
      <PhotoGallery photos={photos} title={`How ${title} was depicted`}>
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ordered.map((depiction, index) => (
            <DepictionCard key={depiction.id} depiction={depiction} index={index} />
          ))}
        </ol>
      </PhotoGallery>

      {ordered.length > 1 && leftDepiction && rightDepiction && (
        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <h3 className="font-serif text-xl font-semibold">Compare two depictions</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Drag the handle to slide one picture over the other. Differences in colour can come from the material, the light or the
            camera, not the person.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <DepictionPicker label="Left" value={leftDepiction.id} onChange={setLeft} depictions={ordered} />
            <DepictionPicker label="Right" value={rightDepiction.id} onChange={setRight} depictions={ordered} />
          </div>
          <CompareSlider left={leftDepiction} right={rightDepiction} />
        </div>
      )}
    </div>
  );
}

function DepictionCard({ depiction, index }: { depiction: Depiction; index: number }) {
  const gap = depiction.timing === "contemporary" ? "made in the subject's lifetime" : depictionGap(depiction.subject_year, depiction.created_year);
  const unverified = depiction.identification_status === "unverified";
  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm">
      <div className="relative aspect-[4/3] bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={depiction.image_url} alt={depiction.depicts} loading="lazy" className="h-full w-full object-contain" />
        <PhotoOpener index={index} alt={depiction.depicts} />
        {depiction.modern_interpretation && (
          <span className="absolute left-2 top-2 rounded bg-black/70 px-2 py-0.5 text-[11px] font-semibold text-white">Modern interpretation</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4 text-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-amber-800/80 dark:text-amber-300/80">
          {depiction.created_display} · {historyLabel("depiction", depiction.kind)}
        </p>
        <p className={cn("leading-relaxed", unverified && "text-amber-900 dark:text-amber-200")}>{depiction.caption}</p>
        {gap && <p className="font-medium">{gap.charAt(0).toUpperCase() + gap.slice(1)}{depiction.subject_display ? ` (subject: ${depiction.subject_display})` : ""}</p>}
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-xs">
          {depiction.artist && (<><dt className="text-muted-foreground">Made by</dt><dd>{depiction.artist}</dd></>)}
          {depiction.commissioner && (<><dt className="text-muted-foreground">For</dt><dd>{depiction.commissioner}</dd></>)}
          {depiction.country && (<><dt className="text-muted-foreground">Where</dt><dd>{depiction.country}</dd></>)}
          {depiction.institution && (<><dt className="text-muted-foreground">Held by</dt><dd>{depiction.institution}</dd></>)}
          {depiction.material && (<><dt className="text-muted-foreground">Material</dt><dd>{depiction.material}</dd></>)}
          {depiction.restoration && (<><dt className="text-muted-foreground">Restoration</dt><dd>{depiction.restoration}</dd></>)}
          <dt className="text-muted-foreground">Colour</dt>
          <dd>{historyLabel("colours", depiction.colours)}</dd>
          <dt className="text-muted-foreground">AI used</dt>
          <dd>{depiction.ai_involved === "yes" ? "Yes — see caption" : depiction.ai_involved === "unknown" ? "Not known" : "No"}</dd>
          {depiction.licence && (<><dt className="text-muted-foreground">Licence</dt><dd>{depiction.licence}</dd></>)}
        </dl>
        {depiction.cautions.length > 0 && (
          <ul className="space-y-1 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
            {depiction.cautions.map((caution) => (
              <li key={caution}>
                <span className="font-semibold">{historyLabel("caution", caution)}:</span> {historyHint("caution", caution)}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex flex-wrap gap-x-3 gap-y-1 pt-1 text-xs">
          {depiction.credit && <span className="text-muted-foreground">{depiction.credit}</span>}
          {depiction.source_url && (
            <a href={depiction.source_url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
              Where this picture comes from
            </a>
          )}
        </div>
        {depiction.citations.length > 0 && <CitationList citations={depiction.citations} compact />}
      </div>
    </li>
  );
}

function DepictionPicker({ label, value, onChange, depictions }: { label: string; value: string; onChange: (id: string) => void; depictions: Depiction[] }) {
  return (
    <label className="text-sm">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg border bg-background px-3 py-2">
        {depictions.map((depiction) => (
          <option key={depiction.id} value={depiction.id}>
            {depiction.created_display} — {depiction.depicts}
          </option>
        ))}
      </select>
    </label>
  );
}

function CompareSlider({ left, right }: { left: Depiction; right: Depiction }) {
  const [split, setSplit] = useState(50);
  return (
    <div className="mt-4">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={right.image_url} alt={right.depicts} className="absolute inset-0 h-full w-full object-contain" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={left.image_url} alt={left.depicts} className="h-full w-full bg-muted object-contain" />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow" style={{ left: `${split}%` }} />
        <span className="absolute bottom-2 left-2 rounded bg-black/70 px-2 py-0.5 text-[11px] text-white">{left.created_display}</span>
        <span className="absolute bottom-2 right-2 rounded bg-black/70 px-2 py-0.5 text-[11px] text-white">{right.created_display}</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={split}
        onChange={(e) => setSplit(Number(e.target.value))}
        aria-label="Slide between the two pictures"
        className="mt-3 w-full accent-amber-700"
      />
    </div>
  );
}
