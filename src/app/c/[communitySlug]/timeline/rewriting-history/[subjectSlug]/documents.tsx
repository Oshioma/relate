"use client";

import { useMemo, useState } from "react";
import Link from "@/components/ui/link";
import { cn } from "@/lib/utils";
import { evidenceLayerLabel } from "@/lib/timeline/taxonomy";
import { diffWords, sharedWordCount } from "@/lib/timeline/rewriting-history/story";
import type { DocumentPassage } from "@/lib/data/rewriting-history";
import { SourceLine } from "../ui";

// ORIGINAL DOCUMENTS — each passage with its renderings (original text,
// transliteration, translations), each credited to whoever made it. Pick two
// renderings to see word by word where they differ. The passage's own date
// lives on its timeline record; each translation's date lives on its source.

type Layer = DocumentPassage["layers"][number];

export function Documents({ communitySlug, documents }: { communitySlug: string; documents: DocumentPassage[] }) {
  return (
    <div className="space-y-6">
      {documents.map((passage) => (
        <PassageCard key={passage.id} communitySlug={communitySlug} passage={passage} />
      ))}
    </div>
  );
}

function layerName(layer: Layer): string {
  const who = layer.source?.author || layer.source?.title;
  const kind = evidenceLayerLabel(layer.layer) ?? layer.layer;
  return who ? `${kind} — ${who}` : kind;
}

function PassageCard({ communitySlug, passage }: { communitySlug: string; passage: DocumentPassage }) {
  const withText = passage.layers.filter((layer) => layer.content);
  const [left, setLeft] = useState(withText[0]?.id ?? "");
  const [right, setRight] = useState(withText[1]?.id ?? "");
  const [comparing, setComparing] = useState(false);
  const leftLayer = withText.find((layer) => layer.id === left);
  const rightLayer = withText.find((layer) => layer.id === right);
  const tokens = useMemo(
    () => (comparing && leftLayer?.content && rightLayer?.content ? diffWords(leftLayer.content, rightLayer.content) : []),
    [comparing, leftLayer, rightLayer]
  );
  const counts = sharedWordCount(tokens);

  return (
    <article className="rounded-2xl border bg-card p-5 shadow-sm">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="font-serif text-xl font-semibold">{passage.label}</h3>
          <p className="text-sm text-muted-foreground">
            {[passage.reference, passage.object_name, passage.holding_institution, passage.accession_number].filter(Boolean).join(" · ")}
          </p>
        </div>
        <Link href={`/c/${communitySlug}/timeline?focus=${passage.eventSlug}`} className="text-sm underline underline-offset-2">
          On the timeline: {passage.eventTitle}
        </Link>
      </header>

      <div className="mt-4 space-y-4">
        {passage.layers.map((layer) => (
          <section key={layer.id} className="border-l-2 border-amber-700/30 pl-4">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {evidenceLayerLabel(layer.layer) ?? layer.layer}
              {layer.language && ` · ${layer.language}`}
              {layer.script && ` (${layer.script})`}
            </h4>
            {layer.content ? (
              <p className="mt-1 whitespace-pre-line text-[15px] leading-relaxed" lang={undefined}>
                {layer.content}
              </p>
            ) : (
              <p className="mt-1 text-sm italic text-muted-foreground">{layer.content_absent_reason}</p>
            )}
            {layer.source && (
              <p className="mt-1 text-xs">
                <SourceLine source={layer.source} />
              </p>
            )}
            {layer.notes && <p className="mt-1 text-xs text-muted-foreground">{layer.notes}</p>}
          </section>
        ))}
      </div>

      {withText.length > 1 && (
        <div className="mt-5 rounded-xl bg-muted/50 p-4">
          <h4 className="font-medium">Where two renderings differ</h4>
          <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <LayerPicker label="From" value={left} onChange={setLeft} layers={withText} />
            <LayerPicker label="To" value={right} onChange={setRight} layers={withText} />
            <button
              type="button"
              onClick={() => setComparing((value) => !value)}
              disabled={!leftLayer || !rightLayer || left === right}
              className="rounded-lg bg-foreground px-3 py-2 text-sm font-medium text-background disabled:opacity-40"
            >
              {comparing ? "Hide differences" : "Show differences"}
            </button>
          </div>
          {comparing && tokens.length > 0 && (
            <>
              <p className="mt-3 text-xs text-muted-foreground">
                {counts.same} words in common, {counts.changed} differ. <span className="rounded bg-rose-500/15 px-1 line-through">Struck</span>{" "}
                words are only in the first; <span className="rounded bg-emerald-500/15 px-1">highlighted</span> words only in the second.
              </p>
              <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed">
                {tokens.map((token, index) => (
                  <span
                    key={index}
                    className={cn(
                      token.kind === "removed" && "rounded bg-rose-500/15 text-rose-900 line-through dark:text-rose-200",
                      token.kind === "added" && "rounded bg-emerald-500/15 text-emerald-900 dark:text-emerald-200"
                    )}
                  >
                    {token.text}
                  </span>
                ))}
              </p>
            </>
          )}
        </div>
      )}
    </article>
  );
}

function LayerPicker({ label, value, onChange, layers }: { label: string; value: string; onChange: (id: string) => void; layers: Layer[] }) {
  return (
    <label className="text-sm">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg border bg-background px-3 py-2">
        {layers.map((layer) => (
          <option key={layer.id} value={layer.id}>
            {layerName(layer)}
          </option>
        ))}
      </select>
    </label>
  );
}
