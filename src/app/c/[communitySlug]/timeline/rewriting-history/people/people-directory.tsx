"use client";

import { useMemo, useState } from "react";
import Link from "@/components/ui/link";
import { ArrowLeft, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { ACTOR_TYPES, NOT_RESPONSIBILITY_ROLES, historyHint, historyLabel } from "@/lib/timeline/rewriting-history/taxonomy";
import { matchesSearch } from "@/lib/timeline/rewriting-history/story";
import { rewritingPath } from "@/lib/timeline/rewriting-history/shared";
import type { ActorProfile } from "@/lib/data/rewriting-history";
import { EvidenceBadge } from "../ui";

export function PeopleDirectory({ communitySlug, actors }: { communitySlug: string; actors: ActorProfile[] }) {
  const base = rewritingPath(communitySlug);
  const [query, setQuery] = useState("");
  const [type, setType] = useState<string>("");
  const types = useMemo(() => ACTOR_TYPES.filter((option) => actors.some((actor) => actor.actor_type === option.key)), [actors]);
  const shown = actors.filter(
    (actor) =>
      (!type || actor.actor_type === type) &&
      matchesSearch([actor.name, actor.description, actor.country, actor.active_display, ...actor.roles.map((role) => role.subject?.title)], query)
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link href={base} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> The Rewriting of History
      </Link>
      <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Who changed history?</h1>
      <p className="mt-2 max-w-3xl text-muted-foreground">
        People and institutions, and exactly what each is documented to have done. Benefiting from an account, or being said to be
        involved, is shown — and marked — but is never treated as proof of responsibility.
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <span className="sr-only">Search people and institutions</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, place or story"
            className="w-full rounded-lg border bg-background py-2 pl-9 pr-3"
          />
        </label>
        <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Kind of actor" className="rounded-lg border bg-background px-3 py-2">
          <option value="">Every kind</option>
          {types.map((option) => (
            <option key={option.key} value={option.key}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {actors.length === 0 && <p className="mt-8 text-muted-foreground">No people have been added yet.</p>}
      <ul className="mt-6 space-y-4">
        {shown.map((actor) => (
          <li key={actor.id} id={actor.slug} className="scroll-mt-24 rounded-2xl border bg-card p-5 shadow-sm target:ring-2 target:ring-amber-600/50">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="font-serif text-xl font-semibold">{actor.name}</h2>
              <span className="text-xs uppercase tracking-wide text-muted-foreground">
                {[historyLabel("actorType", actor.actor_type), actor.active_display, actor.country].filter(Boolean).join(" · ")}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed">{actor.description}</p>
            {actor.roles.length > 0 && (
              <ul className="mt-3 space-y-2">
                {actor.roles.map((role) => {
                  const caution = (NOT_RESPONSIBILITY_ROLES as readonly string[]).includes(role.role);
                  return (
                    <li key={role.id} className={cn("rounded-lg border p-3 text-sm", caution && "border-dashed bg-muted/40")}>
                      <div className="flex flex-wrap items-center gap-2">
                        <span title={historyHint("role", role.role)} className="font-semibold">
                          {historyLabel("role", role.role)}
                        </span>
                        {role.subject && (
                          <Link href={`${base}/${role.subject.slug}#who-changed-history`} className="underline underline-offset-2">
                            {role.subject.title}
                          </Link>
                        )}
                        <EvidenceBadge evidenceClass={role.evidence_class} />
                      </div>
                      <p className="mt-1 text-muted-foreground">{role.note}</p>
                      {caution && <p className="mt-1 text-xs font-medium text-amber-800 dark:text-amber-300">{historyHint("role", role.role)}</p>}
                    </li>
                  );
                })}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
