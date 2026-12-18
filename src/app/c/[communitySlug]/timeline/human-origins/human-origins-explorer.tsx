"use client";

import { useMemo, useState } from "react";
import Link from "@/components/ui/link";
import { cn } from "@/lib/utils";
import { PhotoGallery, PhotoOpener, type ViewerPhoto } from "@/components/editorial-guide/photo-viewer";
import { timelineEventPath, timelinePath } from "@/lib/timeline/availability";
import { EVIDENCE_KINDS, EVIDENCE_STRENGTHS, evidenceKind, evidenceStrength } from "@/lib/timeline/taxonomy";
import { HUMAN_MIGRATION_TRACK, HUMAN_ORIGINS_TRACK } from "@/lib/timeline/human-origins/shared";
import { SPECIES_GROUPS, formatRange, type DiscoveryProfile, type SpecimenProfile } from "@/lib/timeline/human-origins/profile";
import { ORIGINS_QUESTIONS } from "@/lib/timeline/human-origins/questions";
import {
  DEEP_TIME_JUMPS,
  aliveAt,
  claimPasses,
  claimSpan,
  contemporariesOf,
  formatSpan,
  formatYearsAgo,
  jumpHref,
  layoutTree,
  makeLogAxis,
  speciesSpans,
  todayHref,
  type ExplorerClaim,
  type ExplorerLink,
  type ExplorerRecord,
  type SpeciesSpan,
} from "@/lib/timeline/human-origins/explorer";

const OLDEST = 8_000_000;
const FLOOR = 10_000;
const CHART_WIDTH = 1000;
const LABEL_WIDTH = 230;
const ROW = 24;
const TICKS = [7_000_000, 5_000_000, 3_000_000, 2_000_000, 1_000_000, 500_000, 300_000, 100_000, 50_000, 20_000];

const groupColor = (group: string): string => SPECIES_GROUPS[group as keyof typeof SPECIES_GROUPS]?.color ?? "#888";

type Props = { communitySlug: string; records: ExplorerRecord[]; links: ExplorerLink[] };

export function HumanOriginsExplorer({ communitySlug, records, links }: Props) {
  const [forKids, setForKids] = useState(false);
  const [strengths, setStrengths] = useState<Set<string>>(() => new Set(EVIDENCE_STRENGTHS.map((s) => s.key)));
  const [kinds, setKinds] = useState<Set<string>>(() => new Set(EVIDENCE_KINDS.map((k) => k.key)));
  const [moment, setMoment] = useState(100_000);
  const [selected, setSelected] = useState<string | null>(null);
  const [compare, setCompare] = useState<string[]>([
    "species-australopithecus-afarensis",
    "species-homo-erectus",
    "species-homo-neanderthalensis",
    "species-homo-sapiens",
  ]);

  const spans = useMemo(() => speciesSpans(records), [records]);
  const bySlug = useMemo(() => new Map(records.map((record) => [record.slug, record])), [records]);
  const axis = useMemo(() => makeLogAxis(OLDEST, FLOOR, CHART_WIDTH - LABEL_WIDTH - 20), []);
  const href = (slug: string) => timelineEventPath(communitySlug, slug);
  const timelineHref = timelinePath(communitySlug);

  const alive = aliveAt(spans, moment);
  const selectedSpan = spans.find((span) => span.record.slug === selected) ?? null;
  const contemporaries = selected ? contemporariesOf(spans, selected) : [];

  const toggle = (set: Set<string>, key: string, apply: (next: Set<string>) => void) => {
    const next = new Set(set);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    apply(next);
  };

  return (
    <div className="mt-6 space-y-10">
      {/* ---- Reading level and deep-time jumps ---------------------------- */}
      <section aria-labelledby="ho-jumps" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="ho-jumps" className="text-lg font-semibold">Jump through deep time</h2>
          <div className="inline-flex rounded-full bg-muted p-1 text-sm" role="group" aria-label="Reading level">
            <button
              type="button"
              onClick={() => setForKids(false)}
              aria-pressed={!forKids}
              className={cn("rounded-full px-3 py-1", !forKids && "bg-background shadow-sm")}
            >
              Full explanation
            </button>
            <button
              type="button"
              onClick={() => setForKids(true)}
              aria-pressed={forKids}
              className={cn("rounded-full px-3 py-1", forKids && "bg-background shadow-sm")}
            >
              For younger readers
            </button>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Each button opens the main timeline on its log scale, from that moment to today, so a billion years and the last
          ten thousand can be read on one strip.
        </p>
        <div className="flex flex-wrap gap-2">
          {DEEP_TIME_JUMPS.map((jump) => (
            <Link
              key={jump.label}
              href={jumpHref(timelineHref, jump.yearsAgo, jump.yearsAgo <= 8_000_000 && jump.yearsAgo >= 10_000 ? HUMAN_ORIGINS_TRACK.slug : undefined)}
              title={jump.hint}
              className="rounded-full border px-3 py-1.5 text-sm hover:bg-muted"
            >
              {jump.label}
            </Link>
          ))}
          <Link href={todayHref(timelineHref)} className="rounded-full border px-3 py-1.5 text-sm hover:bg-muted">
            Today
          </Link>
          <Link
            href={jumpHref(timelineHref, 2_500_000, HUMAN_MIGRATION_TRACK.slug)}
            className="rounded-full border border-sky-600/40 px-3 py-1.5 text-sm text-sky-800 hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-sky-950"
          >
            Human Migration track
          </Link>
        </div>
      </section>

      {/* ---- Evidence filters --------------------------------------------- */}
      <section aria-labelledby="ho-filters" className="space-y-3 rounded-xl border p-4">
        <h2 id="ho-filters" className="text-base font-semibold">Which evidence to show</h2>
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm text-muted-foreground">How far it is accepted:</span>
          {EVIDENCE_STRENGTHS.map((strength) => (
            <button
              key={strength.key}
              type="button"
              title={strength.hint}
              aria-pressed={strengths.has(strength.key)}
              onClick={() => toggle(strengths, strength.key, setStrengths)}
              className={cn(
                "rounded-full px-2.5 py-1 text-xs font-medium",
                strengths.has(strength.key) ? strength.chipClass : "bg-muted text-muted-foreground line-through opacity-60"
              )}
            >
              {strength.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm text-muted-foreground">What it rests on:</span>
          {EVIDENCE_KINDS.map((kind) => (
            <button
              key={kind.key}
              type="button"
              title={kind.hint}
              aria-pressed={kinds.has(kind.key)}
              onClick={() => toggle(kinds, kind.key, setKinds)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-xs font-medium",
                kinds.has(kind.key) ? "bg-background" : "bg-muted text-muted-foreground line-through opacity-60"
              )}
            >
              {kind.label}
            </button>
          ))}
        </div>
      </section>

      {/* ---- Duration bars and "Who else was alive?" ----------------------- */}
      <section aria-labelledby="ho-bars" className="space-y-4">
        <div>
          <h2 id="ho-bars" className="text-lg font-semibold">When each species lived</h2>
          <p className="text-sm text-muted-foreground">
            Each bar runs from the oldest to the youngest fossil we have — a species probably lived a little longer than its
            bar. The scale is logarithmic: each step left is ten times further back. Dots are other proposed dates, coloured
            by how far they are accepted. A dashed outline means scientists argue whether it is a separate species at all.
            Click a bar to see who else was alive with it.
          </p>
        </div>
        <div className="overflow-x-auto rounded-xl border bg-card">
          <svg
            viewBox={`0 0 ${CHART_WIDTH} ${spans.length * ROW + 56}`}
            className="block w-full min-w-[720px]"
            role="img"
            aria-label="Duration bars for each human species on a logarithmic time axis"
          >
            {TICKS.map((tick) => (
              <g key={tick} transform={`translate(${LABEL_WIDTH + axis.x(tick)},0)`}>
                <line y1={22} y2={spans.length * ROW + 30} className="stroke-border" strokeDasharray="2 4" />
                <text y={14} textAnchor="middle" className="fill-muted-foreground text-[10px]">
                  {tick >= 1_000_000 ? `${tick / 1_000_000} Ma` : `${tick / 1000} ka`}
                </text>
              </g>
            ))}
            <line
              x1={LABEL_WIDTH + axis.x(moment)}
              x2={LABEL_WIDTH + axis.x(moment)}
              y1={20}
              y2={spans.length * ROW + 32}
              className="stroke-rose-600"
              strokeWidth={1.5}
            />
            {spans.map((span, index) => (
              <SpeciesBar
                key={span.record.slug}
                span={span}
                y={28 + index * ROW}
                x={(yearsAgo) => LABEL_WIDTH + axis.x(yearsAgo)}
                selected={span.record.slug === selected}
                visible={claimPasses(span.claim, strengths, kinds)}
                others={span.others.filter((claim) => claimPasses(claim, strengths, kinds))}
                onSelect={() => setSelected(span.record.slug === selected ? null : span.record.slug)}
              />
            ))}
            <text x={LABEL_WIDTH + axis.x(FLOOR)} y={spans.length * ROW + 50} textAnchor="end" className="fill-muted-foreground text-[10px]">
              today →
            </text>
          </svg>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border p-4">
            <h3 className="font-semibold">Who else was alive?</h3>
            <label className="mt-2 block text-sm text-muted-foreground" htmlFor="ho-moment">
              Slide to a moment: <strong className="text-foreground">{formatYearsAgo(moment)}</strong>
            </label>
            <input
              id="ho-moment"
              type="range"
              min={0}
              max={1000}
              value={Math.round(1000 - ((Math.log10(moment) - Math.log10(FLOOR)) / (Math.log10(OLDEST) - Math.log10(FLOOR))) * 1000)}
              onChange={(event) => {
                const t = Number(event.target.value) / 1000;
                setMoment(Math.round(10 ** (Math.log10(OLDEST) - t * (Math.log10(OLDEST) - Math.log10(FLOOR)))));
              }}
              className="mt-2 w-full accent-rose-600"
            />
            {alive.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No human relative is known from fossils of exactly this age.</p>
            ) : (
              <ul className="mt-3 space-y-1.5 text-sm">
                {alive.map((span) => (
                  <li key={span.record.slug} className="flex items-baseline gap-2">
                    <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: groupColor(span.profile.tree.group) }} />
                    <Link href={href(span.record.slug)} className="font-medium hover:underline">
                      {span.record.title}
                    </Link>
                    <span className="text-muted-foreground">— {span.profile.geography.split(/[.;]/)[0]}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-xs text-muted-foreground">
              Living at the same time is not the same as meeting: many of these lived on different continents.
            </p>
          </div>

          <div className="rounded-xl border p-4">
            <h3 className="font-semibold">{selectedSpan ? `Who lived alongside ${selectedSpan.record.title}?` : "Pick a species"}</h3>
            {!selectedSpan ? (
              <p className="mt-2 text-sm text-muted-foreground">Click any bar in the chart to list the species whose time overlapped with it.</p>
            ) : (
              <>
                <p className="mt-1 text-sm text-muted-foreground">
                  {formatSpan(selectedSpan.from, selectedSpan.to, selectedSpan.ongoing)} · {selectedSpan.profile.countries.join(", ")}
                </p>
                <p className="mt-2 text-sm">{forKids ? selectedSpan.profile.kidSummary : selectedSpan.record.summary}</p>
                {contemporaries.length === 0 ? (
                  <p className="mt-3 text-sm text-muted-foreground">No other known species overlaps its fossil range.</p>
                ) : (
                  <ul className="mt-3 space-y-1 text-sm">
                    {contemporaries.map(({ span, overlap }) => (
                      <li key={span.record.slug}>
                        <Link href={href(span.record.slug)} className="font-medium hover:underline">
                          {span.record.title}
                        </Link>{" "}
                        <span className="text-muted-foreground">— overlapping {formatSpan(overlap.from, overlap.to, overlap.to === 0)}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-3 flex gap-3 text-sm">
                  <Link href={href(selectedSpan.record.slug)} className="text-primary hover:underline">
                    Open the record
                  </Link>
                  {!compare.includes(selectedSpan.record.slug) && (
                    <button
                      type="button"
                      className="text-primary hover:underline"
                      onClick={() => setCompare((list) => [...list.slice(-3), selectedSpan.record.slug])}
                    >
                      Add to Compare humans
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ---- Compare humans ------------------------------------------------ */}
      <CompareHumans
        spans={spans}
        chosen={compare}
        setChosen={setCompare}
        forKids={forKids}
        href={href}
      />

      {/* ---- Family tree --------------------------------------------------- */}
      <FamilyTree spans={spans} links={links} href={href} />

      {/* ---- Famous finds -------------------------------------------------- */}
      <FamousFinds records={records} bySlug={bySlug} forKids={forKids} href={href} strengths={strengths} kinds={kinds} />

      {/* ---- Firsts -------------------------------------------------------- */}
      <Firsts records={records} forKids={forKids} href={href} strengths={strengths} kinds={kinds} />

      {/* ---- Big questions ------------------------------------------------- */}
      <section aria-labelledby="ho-questions" className="space-y-3">
        <h2 id="ho-questions" className="text-lg font-semibold">Big questions</h2>
        <div className="divide-y rounded-xl border">
          {ORIGINS_QUESTIONS.map((question) => (
            <details key={question.key} className="group p-4">
              <summary className="cursor-pointer list-none font-medium">
                <span className="mr-2 inline-block transition group-open:rotate-90">›</span>
                {question.question}
              </summary>
              <p className="mt-2 text-sm">{forKids ? question.kid : question.adult}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {question.links
                  .filter((slug) => bySlug.has(slug))
                  .map((slug) => (
                    <Link key={slug} href={href(slug)} className="rounded-full bg-muted px-2.5 py-1 text-xs hover:bg-muted/70">
                      {bySlug.get(slug)!.title}
                    </Link>
                  ))}
              </div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------

function SpeciesBar({
  span,
  y,
  x,
  selected,
  visible,
  others,
  onSelect,
}: {
  span: SpeciesSpan;
  y: number;
  x: (yearsAgo: number) => number;
  selected: boolean;
  visible: boolean;
  others: ExplorerClaim[];
  onSelect: () => void;
}) {
  const color = groupColor(span.profile.tree.group);
  const left = x(span.from);
  const right = Math.max(x(span.to), left + 4);
  const label = span.record.title.replace(/\s*\(.*\)$/, "");
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`${span.record.title}: ${formatSpan(span.from, span.to, span.ongoing)}`}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect();
        }
      }}
      className="cursor-pointer outline-none focus-visible:[&>rect]:stroke-foreground"
      opacity={visible ? 1 : 0.25}
    >
      <rect x={0} y={y - 3} width={CHART_WIDTH} height={ROW} className={selected ? "fill-muted" : "fill-transparent"} />
      <text x={8} y={y + 12} className={cn("text-[12px]", selected ? "fill-foreground font-semibold" : "fill-foreground")}>
        {label.length > 32 ? `${label.slice(0, 31)}…` : label}
      </text>
      <rect
        x={left}
        y={y + 2}
        width={right - left}
        height={13}
        rx={4}
        fill={color}
        fillOpacity={0.85}
        stroke={span.profile.taxonStatus === "debated" ? "currentColor" : color}
        strokeDasharray={span.profile.taxonStatus === "debated" ? "3 2" : undefined}
        className="text-foreground"
      >
        <title>{`${span.record.title} — ${formatSpan(span.from, span.to, span.ongoing)}`}</title>
      </rect>
      {others.map((claim) => {
        const position = claimSpan(claim);
        if (!position) return null;
        const strength = evidenceStrength(claim.evidenceStrength);
        return (
          <circle
            key={claim.originalDateText}
            cx={x(position.from)}
            cy={y + 8.5}
            r={3.5}
            className={strength?.dotClass ?? "fill-muted-foreground"}
            stroke="white"
            strokeWidth={1}
          >
            <title>{`${claim.originalDateText}${strength ? ` — ${strength.label}` : ""}`}</title>
          </circle>
        );
      })}
    </g>
  );
}

// ---------------------------------------------------------------------------

function CompareHumans({
  spans,
  chosen,
  setChosen,
  forKids,
  href,
}: {
  spans: SpeciesSpan[];
  chosen: string[];
  setChosen: (update: (list: string[]) => string[]) => void;
  forKids: boolean;
  href: (slug: string) => string;
}) {
  const columns = chosen.map((slug) => spans.find((span) => span.record.slug === slug)).filter((span): span is SpeciesSpan => Boolean(span));
  const photos: ViewerPhoto[] = columns.flatMap((span) =>
    span.record.pictures.slice(0, 1).map((picture) => ({
      src: picture.url,
      alt: picture.caption,
      caption: picture.caption,
      credit: picture.credit,
      licence: "",
      sourceUrl: picture.url,
      identificationStatus: "secure" as const,
    }))
  );
  const photoIndex = new Map<string, number>();
  let n = 0;
  for (const span of columns) if (span.record.pictures.length > 0) photoIndex.set(span.record.slug, n++);

  const rows: { label: string; value: (span: SpeciesSpan) => string }[] = [
    { label: "When", value: (span) => formatSpan(span.from, span.to, span.ongoing) },
    { label: "Where", value: (span) => span.profile.countries.join(", ") },
    { label: "Height", value: (span) => formatRange(span.profile.heightCm, "cm") },
    { label: "Weight", value: (span) => formatRange(span.profile.weightKg, "kg") },
    { label: "Brain size", value: (span) => formatRange(span.profile.brainCc, "cc") },
    { label: "Walking", value: (span) => span.profile.locomotion },
    { label: "Food", value: (span) => span.profile.diet },
    { label: "Tools", value: (span) => span.profile.tools },
    { label: "Is it a separate species?", value: (span) => (span.profile.taxonStatus === "accepted" ? "Generally accepted" : span.profile.taxonNote ?? "Debated") },
  ];

  return (
    <section aria-labelledby="ho-compare" className="space-y-3">
      <h2 id="ho-compare" className="text-lg font-semibold">Compare humans</h2>
      <p className="text-sm text-muted-foreground">
        Choose up to four. &ldquo;Unknown&rdquo; means nobody has the bones to measure — it is never filled with a guess. For
        modern humans today, brain size averages about 1,350 cc.
      </p>
      <div className="flex flex-wrap gap-1.5">
        {spans.map((span) => {
          const on = chosen.includes(span.record.slug);
          return (
            <button
              key={span.record.slug}
              type="button"
              aria-pressed={on}
              onClick={() =>
                setChosen((list) => (on ? list.filter((slug) => slug !== span.record.slug) : [...list.slice(-3), span.record.slug]))
              }
              className={cn("rounded-full border px-2.5 py-1 text-xs", on ? "border-foreground bg-foreground text-background" : "hover:bg-muted")}
            >
              {span.record.title.replace(/\s*\(.*\)$/, "")}
            </button>
          );
        })}
      </div>
      {columns.length > 0 && (
        <PhotoGallery photos={photos} title="Compare humans">
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b bg-muted/40 align-top">
                  <th className="w-36 p-3 text-left font-medium text-muted-foreground" />
                  {columns.map((span) => {
                    const picture = span.record.pictures[0];
                    const index = photoIndex.get(span.record.slug);
                    return (
                      <th key={span.record.slug} className="p-3 text-left font-semibold">
                        {picture && index !== undefined && (
                          <div className="relative mb-2 aspect-[4/3] overflow-hidden rounded-lg bg-muted">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={picture.url} alt={picture.caption} loading="lazy" className="h-full w-full object-cover" />
                            <PhotoOpener index={index} alt={picture.caption} />
                          </div>
                        )}
                        <Link href={href(span.record.slug)} className="hover:underline">
                          {span.record.title}
                        </Link>
                        <p className="mt-1 text-xs font-normal text-muted-foreground">{forKids ? span.profile.kidSummary : span.record.summary}</p>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label} className="border-b last:border-0 align-top">
                    <th scope="row" className="p-3 text-left font-medium text-muted-foreground">
                      {row.label}
                    </th>
                    {columns.map((span) => (
                      <td key={span.record.slug} className="p-3">
                        {row.value(span)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </PhotoGallery>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------

function FamilyTree({ spans, links, href }: { spans: SpeciesSpan[]; links: ExplorerLink[]; href: (slug: string) => string }) {
  const size = { width: 1000, rowHeight: 30, padding: 30 };
  const { nodes, edges, height } = layoutTree(spans, links, size);
  const at = new Map(nodes.map((node) => [node.slug, node]));
  return (
    <section aria-labelledby="ho-tree" className="space-y-3">
      <h2 id="ho-tree" className="text-lg font-semibold">The family tree</h2>
      <p className="text-sm text-muted-foreground">
        Older species at the top, one row each, with the age of their oldest fossil. A <strong>solid line</strong> is a relationship most scientists accept; a{" "}
        <strong>dashed line</strong> is a proposal that is argued over; a <strong>purple line</strong> means the two groups
        had children together, shown by ancient DNA. Most early links are dashed — honestly so: with few fossils, nobody
        can be sure who descends from whom. Hover over a line for its reason.
      </p>
      <div className="overflow-x-auto rounded-xl border bg-card">
        <svg viewBox={`0 0 ${size.width} ${height}`} className="block w-full min-w-[720px]" role="img" aria-label="Family tree of human species">
          <defs>
            <marker id="ho-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-muted-foreground" />
            </marker>
          </defs>
          {edges.map((edge) => {
            const a = at.get(edge.from)!;
            const b = at.get(edge.to)!;
            const interbred = edge.relation === "interbred_with";
            const sibling = edge.relation === "shares_ancestor_with";
            return (
              <path
                key={`${edge.from}-${edge.to}-${edge.relation}`}
                d={`M ${a.x} ${a.y} C ${a.x} ${(a.y + b.y) / 2}, ${b.x} ${(a.y + b.y) / 2}, ${b.x} ${b.y}`}
                fill="none"
                strokeWidth={interbred ? 2 : 1.5}
                strokeDasharray={edge.solid ? undefined : "5 4"}
                className={interbred ? "stroke-purple-500" : sibling ? "stroke-muted-foreground/60" : "stroke-muted-foreground"}
                markerEnd={edge.relation === "possible_ancestor_of" ? "url(#ho-arrow)" : undefined}
              >
                <title>{edge.note}</title>
              </path>
            );
          })}
          {nodes.map((node) => (
            <a key={node.slug} href={href(node.slug)}>
              <circle cx={node.x} cy={node.y} r={6} fill={groupColor(node.group)} stroke="white" strokeWidth={1.5} strokeDasharray={node.debated ? "2 1.5" : undefined} />
              <text
                x={node.labelLeft ? node.x - 10 : node.x + 10}
                y={node.y + 4}
                textAnchor={node.labelLeft ? "end" : "start"}
                className="fill-foreground text-[12px] hover:underline"
              >
                {node.title}
                <tspan className="fill-muted-foreground text-[10px]"> · {formatYearsAgo(node.from).replace(" years ago", "")}</tspan>
              </text>
            </a>
          ))}
        </svg>
      </div>
      <ul className="flex flex-wrap gap-3 text-xs text-muted-foreground">
        {Object.entries(SPECIES_GROUPS).map(([key, group]) => (
          <li key={key} className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: group.color }} />
            {group.label}
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---------------------------------------------------------------------------

function FamousFinds({
  records,
  bySlug,
  forKids,
  href,
  strengths,
  kinds,
}: {
  records: ExplorerRecord[];
  bySlug: Map<string, ExplorerRecord>;
  forKids: boolean;
  href: (slug: string) => string;
  strengths: Set<string>;
  kinds: Set<string>;
}) {
  const finds = records
    .filter((record) => record.kind === "specimen")
    .map((record) => {
      const profile = record.data as unknown as SpecimenProfile;
      const discovery = profile.discoverySlug ? bySlug.get(profile.discoverySlug) : undefined;
      const age = record.claims.filter((claim) => claimPasses(claim, strengths, kinds)).map(claimSpan).find(Boolean) ?? null;
      return { record, profile, discovery, age };
    })
    .sort((a, b) => (b.age?.from ?? 0) - (a.age?.from ?? 0));
  if (finds.length === 0) return null;
  return (
    <section aria-labelledby="ho-finds" className="space-y-3">
      <h2 id="ho-finds" className="text-lg font-semibold">Famous finds — how old they are, and when they were found</h2>
      <p className="text-sm text-muted-foreground">
        Each find is two records on the timeline: one in deep time, at the fossil&apos;s age, and one in modern history, when
        it was discovered.
      </p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {finds.map(({ record, profile, discovery, age }) => {
          const found = discovery ? (discovery.data as unknown as DiscoveryProfile) : null;
          return (
            <article key={record.slug} className="rounded-xl border p-4">
              <h3 className="font-semibold">
                <Link href={href(record.slug)} className="hover:underline">
                  {profile.nickname ? profile.nickname : record.title}
                </Link>
              </h3>
              <p className="text-xs text-muted-foreground">
                {profile.site}, {profile.country}
              </p>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                <dt className="text-muted-foreground">Age</dt>
                <dd>{age ? formatSpan(age.from, age.to, false) : "Not shown with these filters"}</dd>
                <dt className="text-muted-foreground">Found</dt>
                <dd>
                  {discovery && found ? (
                    <Link href={href(discovery.slug)} className="hover:underline">
                      {found.year} — {found.discoverers}
                    </Link>
                  ) : (
                    "—"
                  )}
                </dd>
              </dl>
              <p className="mt-2 text-sm">{forKids ? profile.kidSummary : record.summary}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------

function Firsts({
  records,
  forKids,
  href,
  strengths,
  kinds,
}: {
  records: ExplorerRecord[];
  forKids: boolean;
  href: (slug: string) => string;
  strengths: Set<string>;
  kinds: Set<string>;
}) {
  const firsts = records
    .filter((record) => record.kind === "milestone" && record.slug.startsWith("milestone-"))
    .map((record) => {
      const claims = record.claims
        .filter((claim) => claim.startYear !== null && claimPasses(claim, strengths, kinds))
        .map((claim) => ({ claim, span: claimSpan(claim)! }))
        .sort((a, b) => b.span.from - a.span.from);
      return { record, claims };
    })
    .sort((a, b) => (b.claims[0]?.span.from ?? 0) - (a.claims[0]?.span.from ?? 0));
  if (firsts.length === 0) return null;
  return (
    <section aria-labelledby="ho-firsts" className="space-y-3">
      <h2 id="ho-firsts" className="text-lg font-semibold">Firsts — the earliest evidence found so far</h2>
      <p className="text-sm text-muted-foreground">
        &ldquo;First&rdquo; in prehistory always means the oldest evidence found yet. Where claims compete, all of them are
        listed with how far each is accepted.
      </p>
      <div className="divide-y rounded-xl border">
        {firsts.map(({ record, claims }) => (
          <div key={record.slug} className="grid gap-2 p-4 md:grid-cols-[14rem_1fr]">
            <div>
              <Link href={href(record.slug)} className="font-medium hover:underline">
                {record.title}
              </Link>
              {forKids && <p className="mt-1 text-sm text-muted-foreground">{String((record.data as { kidSummary?: string }).kidSummary ?? "")}</p>}
            </div>
            <ul className="space-y-1 text-sm">
              {claims.map(({ claim }) => {
                const strength = evidenceStrength(claim.evidenceStrength);
                const kind = evidenceKind(claim.evidenceKind);
                return (
                  <li key={claim.originalDateText} className="flex flex-wrap items-baseline gap-2">
                    <span>{claim.originalDateText}</span>
                    {strength && <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-medium", strength.chipClass)}>{strength.label}</span>}
                    {kind && <span className="text-[11px] text-muted-foreground">{kind.label}</span>}
                  </li>
                );
              })}
              {claims.length === 0 && <li className="text-muted-foreground">No claims with the chosen evidence.</li>}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
