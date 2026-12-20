import { test } from "node:test";
import assert from "node:assert/strict";

import {
  anchorYear,
  depictionGap,
  diffWords,
  gapBetween,
  lanesExtent,
  matchesSearch,
  neighbourhood,
  neighbours,
  orderStory,
  patternLanes,
  relationCounts,
  sharedWordCount,
  type Graph,
  type PatternStep,
} from "./story";

const claim = (start: number, end: number | null = null, chronology: string | null = null) => ({
  start_year: start,
  start_month: null,
  start_day: null,
  end_year: end,
  end_month: null,
  end_day: null,
  date_precision: "year",
  precision_decimals: 0,
  is_approximate: false,
  uncertainty_plus: null,
  uncertainty_minus: null,
  original_date_text: String(start),
  chronology,
});

test("a story is placed by its mainstream dates, not by an alternative claim", () => {
  // Great Zimbabwe: radiocarbon c. 1180 AD and Bent's 2000 BC both stay on the record.
  assert.equal(anchorYear([claim(1180, 1650), claim(-1999, null, "alternative")]), 1180);
  assert.equal(anchorYear([claim(-1999, null, "alternative")]), -1999, "falls back when that is all there is");
});

test("steps run in date order; ties keep the author's order", () => {
  const steps = [
    { position: 0, claims: [claim(1980)], name: "named" },
    { position: 1, claims: [claim(1180)], name: "built" },
    { position: 2, claims: [claim(1980)], name: "also 1980" },
  ];
  assert.deepEqual(orderStory(steps).map((s) => s.name), ["built", "named", "also 1980"]);
});

test("gaps and neighbours", () => {
  assert.equal(gapBetween([claim(1891)], [claim(1905)]), "14 years later");
  assert.equal(gapBetween([claim(1891)], []), null);
  assert.deepEqual(neighbours(3, 0), { previous: null, next: 1 });
  assert.deepEqual(neighbours(3, 2), { previous: 1, next: null });
});

test("two translations are compared word by word, ignoring punctuation and capitals", () => {
  const tokens = diffWords("The ascetic Gotama ate little.", "the Ascetic Gotama ate nothing");
  assert.deepEqual(
    tokens.filter((t) => t.kind !== "same").map((t) => [t.kind, t.text.trim()]),
    [
      ["removed", "little."],
      ["added", "nothing"],
    ]
  );
  const counts = sharedWordCount(tokens);
  assert.equal(counts.same, 4);
  assert.equal(counts.changed, 2);
});

test("the graph shows one hop, filtered by relation", () => {
  const graph: Graph = {
    nodes: [
      { id: "s", kind: "subject", label: "S" },
      { id: "a", kind: "actor", label: "A" },
      { id: "x", kind: "source", label: "X" },
      { id: "far", kind: "event", label: "Far" },
    ],
    edges: [
      { from: "a", to: "s", relation: "role:author", label: "Author" },
      { from: "x", to: "s", relation: "cited", label: "Cited" },
      { from: "a", to: "far", relation: "role:author", label: "Author" },
    ],
  };
  assert.equal(neighbourhood(graph, "s").nodes.length, 3);
  assert.deepEqual(neighbourhood(graph, "s", new Set(["cited"])).nodes.map((n) => n.id).sort(), ["s", "x"]);
  assert.deepEqual(relationCounts(graph)[0], { relation: "role:author", label: "Author", count: 2 });
});

test("pattern lanes are parallel and share one axis", () => {
  const steps: PatternStep[] = [
    { subjectSlug: "a", subjectTitle: "A", eventSlug: "a1", title: "a1", patterns: ["renamed_peoples"], year: 1900, dateLabel: null },
    { subjectSlug: "a", subjectTitle: "A", eventSlug: "a2", title: "a2", patterns: ["objects_taken"], year: 1800, dateLabel: null },
    { subjectSlug: "b", subjectTitle: "B", eventSlug: "b1", title: "b1", patterns: ["renamed_peoples"], year: 1500, dateLabel: null },
  ];
  const lanes = patternLanes(steps, ["a", "b"], "renamed_peoples");
  assert.deepEqual(lanes.map((lane) => lane.steps.map((s) => s.eventSlug)), [["a1"], ["b1"]]);
  assert.deepEqual(lanesExtent(lanes), { from: 1500, to: 1900 });
  assert.deepEqual(patternLanes(steps, ["a"], null)[0].steps.map((s) => s.eventSlug), ["a2", "a1"]);
});

test("a depiction's distance from its subject's lifetime", () => {
  assert.equal(depictionGap(-500, 100), "made 600 years after");
  assert.equal(depictionGap(null, 100), null);
});

test("search matches every word, in any field", () => {
  assert.ok(matchesSearch(["Great Zimbabwe", "Shona"], "zimbabwe shona"));
  assert.ok(!matchesSearch(["Great Zimbabwe"], "zimbabwe benin"));
});
