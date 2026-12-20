"use client";

import { useMemo, useState } from "react";
import Link from "@/components/ui/link";
import { ArrowLeft, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { matchesSearch, neighbourhood, relationCounts, type Graph, type GraphNode } from "@/lib/timeline/rewriting-history/story";
import { rewritingPath } from "@/lib/timeline/rewriting-history/shared";

const KIND_LABEL: Record<GraphNode["kind"], string> = {
  subject: "Investigation",
  event: "Timeline record",
  actor: "Person or institution",
  source: "Source",
  narrative: "Account",
  claim: "Claim",
  depiction: "Depiction",
};

const KIND_FILL: Record<GraphNode["kind"], string> = {
  subject: "fill-amber-700",
  event: "fill-stone-500",
  actor: "fill-sky-700",
  source: "fill-emerald-700",
  narrative: "fill-violet-700",
  claim: "fill-rose-700",
  depiction: "fill-orange-600",
};

export function ConnectionExplorer({ communitySlug, graph }: { communitySlug: string; graph: Graph }) {
  const base = rewritingPath(communitySlug);
  const firstSubject = graph.nodes.find((node) => node.kind === "subject");
  const [focus, setFocus] = useState(firstSubject?.id ?? graph.nodes[0]?.id ?? "");
  const [relations, setRelations] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState("");
  const byId = useMemo(() => new Map(graph.nodes.map((node) => [node.id, node])), [graph]);
  const counts = useMemo(() => relationCounts(graph), [graph]);
  const local = neighbourhood(graph, focus, relations);
  const focusNode = byId.get(focus);
  const others = local.edges.map((edge) => ({ edge, node: byId.get(edge.from === focus ? edge.to : edge.from) })).filter((row) => row.node);
  const matches = query.trim() ? graph.nodes.filter((node) => matchesSearch([node.label], query)).slice(0, 12) : [];

  function toggleRelation(relation: string) {
    setRelations((current) => {
      const next = new Set(current);
      if (next.has(relation)) next.delete(relation);
      else next.add(relation);
      return next;
    });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link href={base} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> The Rewriting of History
      </Link>
      <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Connections</h1>
      <p className="mt-2 max-w-3xl text-muted-foreground">
        Pick anything — an investigation, a person, a record, a source — to see what it is joined to. Every line is a recorded step,
        role, citation or link; nothing is inferred. A &ldquo;comparable pattern&rdquo; line is a resemblance, not a connection.
      </p>

      {graph.nodes.length === 0 ? (
        <p className="mt-8 text-muted-foreground">Nothing has been added yet.</p>
      ) : (
        <>
          <label className="relative mt-6 block max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <span className="sr-only">Find something to focus on</span>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a person, record or source" className="w-full rounded-lg border bg-background py-2 pl-9 pr-3" />
          </label>
          {matches.length > 0 && (
            <ul className="mt-2 flex max-w-3xl flex-wrap gap-2">
              {matches.map((node) => (
                <li key={node.id}>
                  <button type="button" onClick={() => { setFocus(node.id); setQuery(""); }} className="rounded-lg border px-2.5 py-1 text-sm hover:bg-muted">
                    <span className="text-xs text-muted-foreground">{KIND_LABEL[node.kind]}:</span> {node.label}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div role="group" aria-label="Kinds of connection" className="mt-4 flex flex-wrap gap-2">
            {counts.map(({ relation, label, count }) => (
              <button
                key={relation}
                type="button"
                aria-pressed={relations.has(relation)}
                onClick={() => toggleRelation(relation)}
                className={cn("rounded-full border px-3 py-1 text-sm", relations.has(relation) ? "bg-foreground text-background" : "hover:bg-muted")}
              >
                {label} <span className="opacity-60">{count}</span>
              </button>
            ))}
            {relations.size > 0 && (
              <button type="button" onClick={() => setRelations(new Set())} className="px-2 text-sm underline underline-offset-2">
                Show every kind
              </button>
            )}
          </div>

          {focusNode && (
            <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
              <Radial focus={focusNode} others={others.map((row) => ({ node: row.node!, relation: row.edge.label }))} onPick={setFocus} />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{KIND_LABEL[focusNode.kind]}</p>
                <h2 className="font-serif text-2xl font-semibold">{focusNode.label}</h2>
                {focusNode.href && (
                  <Link href={focusNode.href} className="text-sm underline underline-offset-2">
                    Open
                  </Link>
                )}
                <ul className="mt-4 space-y-2">
                  {others.map(({ edge, node }) => (
                    <li key={`${edge.from}-${edge.to}-${edge.relation}`} className="flex flex-wrap items-baseline gap-2 rounded-lg border p-2.5 text-sm">
                      <span className="text-xs text-muted-foreground">{edge.label}</span>
                      <button type="button" onClick={() => setFocus(node!.id)} className="text-left font-medium hover:underline">
                        {node!.label}
                      </button>
                      <span className="text-xs text-muted-foreground">({KIND_LABEL[node!.kind]})</span>
                    </li>
                  ))}
                  {others.length === 0 && <li className="text-sm text-muted-foreground">No connections of the chosen kinds.</li>}
                </ul>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/** One hop around the focus, drawn as a wheel. Tap a dot to move the focus there. */
function Radial({ focus, others, onPick }: { focus: GraphNode; others: { node: GraphNode; relation: string }[]; onPick: (id: string) => void }) {
  const size = 420;
  const centre = size / 2;
  const radius = 160;
  const shown = others.slice(0, 40);
  return (
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Connections of ${focus.label}`} className="w-full max-w-[520px] rounded-2xl border bg-card">
      {shown.map(({ node }, index) => {
        const angle = (index / Math.max(1, shown.length)) * Math.PI * 2 - Math.PI / 2;
        const x = centre + Math.cos(angle) * radius;
        const y = centre + Math.sin(angle) * radius;
        return (
          <g key={node.id}>
            <line x1={centre} y1={centre} x2={x} y2={y} className="stroke-foreground/15" strokeWidth={1} />
            <circle cx={x} cy={y} r={8} className={cn(KIND_FILL[node.kind], "cursor-pointer")} onClick={() => onPick(node.id)}>
              <title>{node.label}</title>
            </circle>
          </g>
        );
      })}
      <circle cx={centre} cy={centre} r={14} className={KIND_FILL[focus.kind]} />
      <text x={centre} y={centre + 32} textAnchor="middle" className="fill-foreground text-[12px] font-semibold">
        {focus.label.length > 48 ? `${focus.label.slice(0, 46)}…` : focus.label}
      </text>
    </svg>
  );
}
