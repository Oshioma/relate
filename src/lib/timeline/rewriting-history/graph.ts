import type { HistoryAtlas } from "@/lib/data/rewriting-history";
import type { Graph, GraphEdge, GraphNode } from "./story";
import { historyLabel } from "./taxonomy";

// THE CONNECTION GRAPH, built from what the database already records.
//
// Every edge is a row somebody can check: a step that puts a record in a
// story, a role an actor played (with its evidence class), a citation of a
// source, or a link between two subjects. Nothing is inferred — two subjects
// that share an actor are joined THROUGH that actor, never directly.

export function buildHistoryGraph(atlas: HistoryAtlas, base: string): Graph {
  const nodes = new Map<string, GraphNode>();
  const edges: GraphEdge[] = [];
  const seenEdge = new Set<string>();
  const add = (node: GraphNode) => {
    if (!nodes.has(node.id)) nodes.set(node.id, node);
  };
  const connect = (edge: GraphEdge) => {
    const key = `${edge.from}|${edge.to}|${edge.relation}`;
    if (seenEdge.has(key)) return;
    seenEdge.add(key);
    edges.push(edge);
  };

  const subjectById = new Map(atlas.subjects.map((subject) => [subject.id, subject]));
  for (const subject of atlas.subjects) {
    add({ id: `subject:${subject.id}`, kind: "subject", label: subject.title, href: `${base}/${subject.slug}` });
    for (const step of subject.steps) {
      add({ id: `event:${step.event.id}`, kind: "event", label: step.event.title, href: `${base}/${subject.slug}?step=${step.event.slug}#follow-the-story` });
      connect({ from: `subject:${subject.id}`, to: `event:${step.event.id}`, relation: "story_step", label: "Step in the story" });
    }
  }

  const roleSubject = new Map<string, string>();
  for (const actor of atlas.actors) {
    for (const role of actor.roles) {
      roleSubject.set(role.id, role.subject_id);
      if (!subjectById.has(role.subject_id)) continue;
      add({ id: `actor:${actor.id}`, kind: "actor", label: actor.name, href: `${base}/people#${actor.slug}` });
      connect({ from: `actor:${actor.id}`, to: `subject:${role.subject_id}`, relation: `role:${role.role}`, label: historyLabel("role", role.role) });
    }
  }

  const parentSubject = new Map<string, string>();
  for (const row of atlas.narratives) parentSubject.set(row.id, row.subject_id);
  for (const row of atlas.claims) parentSubject.set(row.id, row.subject_id);
  for (const row of atlas.depictions) parentSubject.set(row.id, row.subject_id);
  for (const citation of atlas.citations) {
    if (!citation.source) continue;
    const parent = citation.narrative_id ?? citation.claim_id ?? citation.depiction_id;
    const subjectId = parent ? parentSubject.get(parent) : citation.actor_role_id ? roleSubject.get(citation.actor_role_id) : undefined;
    if (!subjectId || !subjectById.has(subjectId)) continue;
    add({
      id: `source:${citation.source.id}`,
      kind: "source",
      label: citation.source.author ? `${citation.source.author} — ${citation.source.title}` : citation.source.title,
    });
    connect({ from: `source:${citation.source.id}`, to: `subject:${subjectId}`, relation: "cited", label: "Cited as a source" });
  }

  for (const link of atlas.links) {
    if (!subjectById.has(link.from_subject_id) || !subjectById.has(link.to_subject_id)) continue;
    connect({
      from: `subject:${link.from_subject_id}`,
      to: `subject:${link.to_subject_id}`,
      relation: link.relation,
      label: link.relation === "documented_relationship" ? "Documented relationship" : "Comparable pattern (not a connection)",
    });
  }

  return { nodes: [...nodes.values()], edges };
}
