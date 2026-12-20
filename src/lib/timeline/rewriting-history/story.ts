// PURE HELPERS FOR "THE REWRITING OF HISTORY": ordering a story, measuring the
// gaps in it, comparing two translations word by word, building the
// connection graph and the pattern lanes. No database, no React — tested in
// story.test.ts.

import {
  claimSpan,
  eventDateLabel,
  formatDuration,
  positionedClaims,
  type ClaimTimeParts,
} from "../time";

// ---------------------------------------------------------------------------
// Ordering a story
// ---------------------------------------------------------------------------

/** Viewpoints whose dates should not place a record in its story when others exist. */
const NON_ANCHOR_VIEWPOINTS = new Set(["alternative", "disputed", "hypothesis"]);

type ClaimWithViewpoint = ClaimTimeParts & { chronology?: string | null };

/**
 * The claims that place a record IN ITS STORY.
 *
 * A record can carry competing dates — Great Zimbabwe has the radiocarbon
 * chronology and Bent's 1894 guess of 2000 BC. Both stay on the record. But a
 * story told in order has to put the walls somewhere, and it puts them where
 * the non-alternative claims do, falling back to every claim only when that is
 * all there is.
 */
export function anchorClaims<T extends ClaimWithViewpoint>(claims: T[]): T[] {
  const placed = positionedClaims(claims) as T[];
  const preferred = placed.filter((claim) => !NON_ANCHOR_VIEWPOINTS.has(claim.chronology ?? ""));
  return preferred.length ? preferred : placed;
}

/** Where a record sits in its story: the earliest point its anchor claims reach. */
export function anchorYear(claims: ClaimWithViewpoint[]): number | null {
  const spans = anchorClaims(claims)
    .map((claim) => claimSpan(claim))
    .filter((span): span is NonNullable<typeof span> => span != null);
  if (!spans.length) return null;
  return Math.min(...spans.map((span) => span.from));
}

/** The date written on a step, from its anchor claims only. */
export function anchorLabel(claims: ClaimWithViewpoint[]): string | null {
  return eventDateLabel(anchorClaims(claims));
}

export type StoryStepLike = {
  position: number;
  claims: ClaimWithViewpoint[];
};

/**
 * Steps in the order things happened. Ties (and steps with no date) keep the
 * order the subject's author wrote them in, so two steps in the same year read
 * as the author intended, and an undated step stays where it was put.
 */
export function orderStory<T extends StoryStepLike>(steps: T[]): T[] {
  return [...steps]
    .map((step) => ({ step, year: anchorYear(step.claims) }))
    .sort((a, b) => {
      if (a.year != null && b.year != null && a.year !== b.year) return a.year - b.year;
      if (a.year == null && b.year != null) return a.step.position - b.step.position || 1;
      if (a.year != null && b.year == null) return a.step.position - b.step.position || -1;
      return a.step.position - b.step.position;
    })
    .map(({ step }) => step);
}

/**
 * "412 years later", between two steps — the distance the brief asks to see
 * between an event and its re-telling. Null when either end is undated.
 */
export function gapBetween(earlier: ClaimWithViewpoint[], later: ClaimWithViewpoint[]): string | null {
  const a = anchorYear(earlier);
  const b = anchorYear(later);
  if (a == null || b == null) return null;
  const years = Math.round(b - a);
  if (years <= 0) return "the same year";
  return `${formatDuration(years, 1)} later`;
}

/** Index of the previous and next step, for the story's back and forward buttons. */
export function neighbours(length: number, index: number): { previous: number | null; next: number | null } {
  return {
    previous: index > 0 ? index - 1 : null,
    next: index < length - 1 ? index + 1 : null,
  };
}

/** The year span a whole story covers — "from about 1180 to 2026". */
export function storySpan(steps: StoryStepLike[]): { from: number; to: number } | null {
  const years = steps.flatMap((step) => {
    const spans = anchorClaims(step.claims)
      .map((claim) => claimSpan(claim))
      .filter((span): span is NonNullable<typeof span> => span != null);
    return spans.flatMap((span) => [span.from, span.to]);
  });
  if (!years.length) return null;
  return { from: Math.min(...years), to: Math.max(...years) };
}

// ---------------------------------------------------------------------------
// Two translations, word by word
// ---------------------------------------------------------------------------

export type DiffToken = { text: string; kind: "same" | "removed" | "added" };

const MAX_DIFF_WORDS = 1500;

function words(text: string): string[] {
  return text.split(/(\s+)/).filter((token) => token.length > 0);
}

function comparable(token: string): string {
  return token.toLowerCase().replace(/[.,;:!?'"“”‘’()[\]—–-]/g, "");
}

/**
 * A word-level difference between two renderings of the same passage, so a
 * reader can see exactly where two translators part company. Punctuation and
 * capitals are ignored when deciding what is "the same word"; the words are
 * shown as each translator wrote them.
 *
 * Longest common subsequence over words. Passages longer than MAX_DIFF_WORDS
 * are not diffed (returned as one removed and one added block) rather than
 * locking a phone up.
 */
export function diffWords(left: string, right: string): DiffToken[] {
  const a = words(left);
  const b = words(right);
  if (a.length > MAX_DIFF_WORDS || b.length > MAX_DIFF_WORDS) {
    return [
      { text: left, kind: "removed" },
      { text: right, kind: "added" },
    ];
  }
  const ka = a.map(comparable);
  const kb = b.map(comparable);
  const rows = a.length + 1;
  const cols = b.length + 1;
  const table = new Uint16Array(rows * cols);
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      table[i * cols + j] =
        ka[i] === kb[j] ? table[(i + 1) * cols + j + 1] + 1 : Math.max(table[(i + 1) * cols + j], table[i * cols + j + 1]);
    }
  }
  const out: DiffToken[] = [];
  const push = (text: string, kind: DiffToken["kind"]) => {
    const last = out[out.length - 1];
    if (last && last.kind === kind) last.text += text;
    else out.push({ text, kind });
  };
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (ka[i] === kb[j]) {
      push(b[j], "same");
      i++;
      j++;
    } else if (table[(i + 1) * cols + j] >= table[i * cols + j + 1]) {
      push(a[i], "removed");
      i++;
    } else {
      push(b[j], "added");
      j++;
    }
  }
  while (i < a.length) push(a[i++], "removed");
  while (j < b.length) push(b[j++], "added");
  return out;
}

/** How much two renderings share, as words — never shown as a percentage. */
export function sharedWordCount(tokens: DiffToken[]): { same: number; changed: number } {
  let same = 0;
  let changed = 0;
  for (const token of tokens) {
    const count = token.text.split(/\s+/).filter(Boolean).length;
    if (token.kind === "same") same += count;
    else changed += count;
  }
  return { same, changed };
}

// ---------------------------------------------------------------------------
// The connection graph
// ---------------------------------------------------------------------------

export type GraphNodeKind = "subject" | "event" | "actor" | "source" | "narrative" | "claim" | "depiction";

export type GraphNode = { id: string; kind: GraphNodeKind; label: string; href?: string };
export type GraphEdge = { from: string; to: string; relation: string; label: string };
export type Graph = { nodes: GraphNode[]; edges: GraphEdge[] };

/** Everything one hop from `focus`, optionally only along the given relations. */
export function neighbourhood(graph: Graph, focus: string, relations?: Set<string>): Graph {
  const edges = graph.edges.filter(
    (edge) => (edge.from === focus || edge.to === focus) && (!relations || relations.size === 0 || relations.has(edge.relation))
  );
  const ids = new Set([focus, ...edges.flatMap((edge) => [edge.from, edge.to])]);
  return { nodes: graph.nodes.filter((node) => ids.has(node.id)), edges };
}

/** The relation types present in a graph, with how many edges each has. */
export function relationCounts(graph: Graph): { relation: string; label: string; count: number }[] {
  const counts = new Map<string, { label: string; count: number }>();
  for (const edge of graph.edges) {
    const entry = counts.get(edge.relation) ?? { label: edge.label, count: 0 };
    entry.count += 1;
    counts.set(edge.relation, entry);
  }
  return [...counts.entries()]
    .map(([relation, { label, count }]) => ({ relation, label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

// ---------------------------------------------------------------------------
// Patterns across civilisations
// ---------------------------------------------------------------------------

export type PatternStep = {
  subjectSlug: string;
  subjectTitle: string;
  eventSlug: string;
  title: string;
  patterns: string[];
  year: number | null;
  dateLabel: string | null;
};

export type PatternLane = {
  subjectSlug: string;
  subjectTitle: string;
  steps: PatternStep[];
};

/**
 * One lane per chosen subject, holding only the steps marked with the chosen
 * pattern, in date order. Lanes are PARALLEL: nothing here joins a step in one
 * lane to a step in another, because two histories resembling each other is
 * not evidence that they were connected.
 */
export function patternLanes(steps: PatternStep[], subjects: string[], pattern: string | null): PatternLane[] {
  return subjects.map((slug) => {
    const own = steps.filter((step) => step.subjectSlug === slug && (!pattern || step.patterns.includes(pattern)));
    own.sort((a, b) => (a.year ?? Infinity) - (b.year ?? Infinity));
    return {
      subjectSlug: slug,
      subjectTitle: own[0]?.subjectTitle ?? steps.find((step) => step.subjectSlug === slug)?.subjectTitle ?? slug,
      steps: own,
    };
  });
}

/** The span every lane is drawn against, so lanes share one axis. */
export function lanesExtent(lanes: PatternLane[]): { from: number; to: number } | null {
  const years = lanes.flatMap((lane) => lane.steps.map((step) => step.year)).filter((year): year is number => year != null);
  if (!years.length) return null;
  const from = Math.min(...years);
  const to = Math.max(...years);
  return from === to ? { from: from - 50, to: to + 50 } : { from, to };
}

// ---------------------------------------------------------------------------
// Depictions
// ---------------------------------------------------------------------------

/**
 * The distance between a person's lifetime and an image of them — "made 600
 * years after", "made in their lifetime". Null where either date is unknown.
 */
export function depictionGap(subjectYear: number | null, createdYear: number | null): string | null {
  if (subjectYear == null || createdYear == null) return null;
  const years = Math.round(createdYear - subjectYear);
  if (Math.abs(years) < 1) return "made the same year";
  if (years < 0) return `made ${formatDuration(-years, 1)} before`;
  return `made ${formatDuration(years, 1)} after`;
}

/** Search across subjects, people and categories by plain words. */
export function matchesSearch(haystack: (string | null | undefined)[], query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const text = haystack.filter(Boolean).join(" ").toLowerCase();
  return needle.split(/\s+/).every((word) => text.includes(word));
}
