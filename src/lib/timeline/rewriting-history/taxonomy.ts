// THE WORDS OF "THE REWRITING OF HISTORY", IN ONE PLACE.
//
// Every list here is also a CHECK constraint in the migration
// 20261219234313_rewriting_of_history.sql (or, for categories and patterns, a
// test over the data). A test reads the migration and fails if the two drift,
// so a new key cannot be offered by the interface and refused by the database.
//
// TWO THINGS ARE KEPT APART ON PURPOSE, AND THE INTERFACE KEEPS THEM APART:
//
//   CLAIM KIND      what sort of statement this is: a documented intention, an
//                   outcome anybody can observe, a motive somebody inferred, a
//                   coordination somebody alleged, a coordination proven.
//   EVIDENCE CLASS  how well the evidence supports it.
//
// "The Rhodesian government wanted Great Zimbabwe credited to foreigners" and
// "Foreign-builder theories helped settler politics" are different KINDS of
// claim before anyone asks how strong either is. And a widely accepted reading
// is not right because it is widely accepted, nor an alternative one wrong
// because it is alternative: both are assessed against the same standard.
//
// There are no percentages anywhere. A number would look like a measurement,
// and none was taken.

export type HistoryOption = { key: string; label: string; hint: string };

function byKey<T extends { key: string }>(list: readonly T[]): Map<string, T> {
  return new Map(list.map((item) => [item.key, item]));
}

// ---------------------------------------------------------------------------
// The twenty categories. A subject and its records can be in several.
// ---------------------------------------------------------------------------

export const HISTORY_CATEGORIES = [
  { key: "racial_whitewashing", label: "Racial whitewashing", hint: "People or achievements re-presented as belonging to another, usually lighter-skinned, group." },
  { key: "cultural_erasure", label: "Cultural erasure", hint: "A culture's presence written out of the record or the landscape." },
  { key: "colonial_revision", label: "Colonial historical revision", hint: "A colonial power re-telling the past of the people it ruled." },
  { key: "religious_revision", label: "Religious revision", hint: "Texts, figures or histories re-shaped by or for a religious institution." },
  { key: "record_destruction", label: "Destruction of historical records", hint: "Archives, manuscripts or books destroyed." },
  { key: "indigenous_knowledge", label: "Suppression of indigenous knowledge", hint: "Indigenous learning, belief or practice forbidden or devalued." },
  { key: "educational_manipulation", label: "Educational manipulation", hint: "What schools taught, shaped for a purpose other than accuracy." },
  { key: "archaeological_censorship", label: "Archaeological censorship", hint: "Findings or archaeologists restricted for what the findings showed." },
  { key: "propaganda", label: "Historical propaganda", hint: "History presented to win support for a cause." },
  { key: "renaming", label: "Renaming of peoples and territories", hint: "Names imposed on, or taken from, peoples and places." },
  { key: "artistic_reinterpretation", label: "Artistic reinterpretation", hint: "How art re-made the appearance or meaning of a person or people." },
  { key: "translation", label: "Translation and mistranslation", hint: "Meaning changed, or argued over, in translation." },
  { key: "figure_removal", label: "Removal of historical figures", hint: "People removed from photographs, records or memory." },
  { key: "monument_destruction", label: "Destruction of monuments", hint: "Monuments and sacred sites destroyed or repurposed." },
  { key: "appropriation", label: "Appropriation of inventions and achievements", hint: "Achievements credited to people who did not make them." },
  { key: "scientific_racism", label: "Scientific racism", hint: "Racial hierarchies presented as science." },
  { key: "language_suppression", label: "Suppression of languages", hint: "Languages forbidden or punished." },
  { key: "discoveries_corrections", label: "Historical discoveries and corrections", hint: "Evidence that changed what was believed." },
  { key: "repatriation", label: "Repatriation of cultural artefacts", hint: "Objects returned to the people they were taken from." },
  { key: "unresolved", label: "Unresolved historical controversies", hint: "Questions the evidence does not yet settle." },
] as const satisfies readonly HistoryOption[];

export type HistoryCategoryKey = (typeof HISTORY_CATEGORIES)[number]["key"];
const CATEGORY_BY_KEY = byKey(HISTORY_CATEGORIES);

/** Every record in a category carries this tag, so the existing tag filter opens it. */
export function historyCategoryTag(key: HistoryCategoryKey): string {
  const label = CATEGORY_BY_KEY.get(key)?.label ?? key;
  return `rewriting: ${label.toLowerCase()}`;
}

// ---------------------------------------------------------------------------
// The stages of a story. Each step of the chain is an ordinary timeline record
// at its own dates; the stage says what part it plays in the story.
// ---------------------------------------------------------------------------

export const STORY_STAGES = [
  { key: "original_event", label: "What originally happened", hint: "The event, building, people or person the story is about." },
  { key: "earliest_evidence", label: "Earliest surviving evidence", hint: "The oldest object, site or document that survives." },
  { key: "first_account", label: "First recorded account", hint: "The first written or recorded telling we have." },
  { key: "revision", label: "The story changed", hint: "A new telling that replaced or contradicted the earlier one." },
  { key: "removal", label: "Taken away", hint: "Objects, records or people removed." },
  { key: "suppression", label: "Suppressed", hint: "A telling, a finding or a people restricted, censored or punished." },
  { key: "evidence_discovery", label: "New evidence", hint: "Evidence found or published that bears on the story." },
  { key: "correction", label: "Corrected", hint: "An earlier telling publicly corrected." },
  { key: "return", label: "Returned", hint: "Objects or remains given back." },
  { key: "publication", label: "Published", hint: "A publication that changed who could read the evidence." },
  { key: "modern_interpretation", label: "Modern understanding", hint: "How the evidence is read today, and by whom." },
] as const satisfies readonly HistoryOption[];

export type StoryStageKey = (typeof STORY_STAGES)[number]["key"];

// ---------------------------------------------------------------------------
// Narratives — the accounts a reader can put side by side
// ---------------------------------------------------------------------------

export const NARRATIVE_KINDS = [
  { key: "taught", label: "What people were taught", hint: "A named textbook, curriculum, guide or publication — never 'people believed'." },
  { key: "earliest_account", label: "Earliest surviving account", hint: "The oldest telling that survives." },
  { key: "later_account", label: "Later historical account", hint: "A telling from a later period." },
  { key: "official", label: "Official institutional account", hint: "What a government, church, museum or other institution said." },
  { key: "indigenous", label: "Indigenous account", hint: "The account of the people whose history it is, in their own words or scholarship." },
  { key: "religious", label: "Religious account", hint: "A religious tradition's telling." },
  { key: "academic", label: "Modern academic interpretation", hint: "Current scholarship." },
  { key: "alternative", label: "Alternative interpretation", hint: "A reading outside the current academic consensus, assessed on the same terms." },
  { key: "archaeological", label: "Current archaeological evidence", hint: "What excavation and dating show." },
  { key: "genetic", label: "Current genetic evidence", hint: "What ancient or modern DNA shows, and does not show." },
] as const satisfies readonly HistoryOption[];

export type NarrativeKindKey = (typeof NARRATIVE_KINDS)[number]["key"];

// ---------------------------------------------------------------------------
// Claims: the KIND of claim, separate from the strength of its evidence
// ---------------------------------------------------------------------------

export const CLAIM_KINDS = [
  { key: "factual", label: "Statement of fact", hint: "Something that happened or exists, independent of anyone's intentions." },
  { key: "documented_intent", label: "Documented intent", hint: "Somebody's purpose, stated in their own words or orders." },
  { key: "observable_outcome", label: "Observable outcome", hint: "A result anybody can see, whatever was intended." },
  { key: "inferred_motive", label: "Inferred motive", hint: "A reason somebody worked out from circumstances. Not a documented intention." },
  { key: "alleged_coordination", label: "Alleged coordination", hint: "Somebody says these actors acted together. Not proof that they did." },
  { key: "proven_coordination", label: "Proven coordination", hint: "Documents show the actors acted together." },
] as const satisfies readonly HistoryOption[];

export type ClaimKindKey = (typeof CLAIM_KINDS)[number]["key"];

export type EvidenceTone = "documented" | "strong" | "contested" | "weak" | "against" | "tradition" | "open";

export const EVIDENCE_CLASSES = [
  { key: "documented_deliberate_revision", label: "Documented deliberate revision", tone: "documented", hint: "Records show the narrative was changed on purpose." },
  { key: "documented_coordinated_suppression", label: "Documented coordinated suppression", tone: "documented", hint: "Records show organised suppression." },
  { key: "documented_cultural_assimilation", label: "Documented cultural assimilation", tone: "documented", hint: "Records show a policy of absorbing one culture into another." },
  { key: "documented_artistic_reinterpretation", label: "Documented artistic reinterpretation", tone: "documented", hint: "The works themselves show the change in depiction." },
  { key: "established_correction", label: "Established historical correction", tone: "documented", hint: "An earlier view has been corrected and the correction is well supported." },
  { key: "strong_support", label: "Strong supporting evidence", tone: "strong", hint: "Several independent lines of evidence agree." },
  { key: "disputed", label: "Disputed interpretation", tone: "contested", hint: "Informed people read the same evidence differently." },
  { key: "plausible_hypothesis", label: "Plausible hypothesis", tone: "contested", hint: "Consistent with the evidence, not established by it." },
  { key: "insufficient_evidence", label: "Insufficient evidence", tone: "weak", hint: "Too little evidence to judge either way." },
  { key: "contradicted", label: "Contradicted by available evidence", tone: "against", hint: "The evidence that exists points the other way." },
  { key: "traditional_account", label: "Traditional or mythological account", tone: "tradition", hint: "A telling carried by tradition; its value is not the same as a dated record's." },
  { key: "unresolved", label: "Unresolved", tone: "open", hint: "The question is open." },
] as const satisfies readonly (HistoryOption & { tone: EvidenceTone })[];

export type EvidenceClassKey = (typeof EVIDENCE_CLASSES)[number]["key"];

/**
 * Calm colours, always with a text label beside them — colour alone never
 * carries the meaning. No red-for-alternative: "contradicted" is the only class
 * drawn in a warning colour, and it applies to any claim the evidence is
 * against, mainstream or not.
 */
export const EVIDENCE_TONE_CLASSES: Record<EvidenceTone, string> = {
  documented: "border-emerald-600/30 bg-emerald-600/10 text-emerald-800 dark:text-emerald-300",
  strong: "border-teal-600/30 bg-teal-600/10 text-teal-800 dark:text-teal-300",
  contested: "border-amber-600/30 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  weak: "border-slate-500/30 bg-slate-500/10 text-slate-700 dark:text-slate-300",
  against: "border-rose-600/30 bg-rose-600/10 text-rose-800 dark:text-rose-300",
  tradition: "border-violet-600/30 bg-violet-600/10 text-violet-800 dark:text-violet-300",
  open: "border-sky-600/30 bg-sky-600/10 text-sky-800 dark:text-sky-300",
};

// ---------------------------------------------------------------------------
// Who changed history? Roles, and the kinds of actor
// ---------------------------------------------------------------------------

export const ACTOR_ROLES = [
  { key: "author", label: "Author", hint: "Wrote or made the account." },
  { key: "commissioner", label: "Commissioner", hint: "Asked for the work to be done." },
  { key: "funded_by", label: "Funded", hint: "Paid for the work." },
  { key: "promoted_by", label: "Promoted", hint: "Spread or endorsed the account." },
  { key: "censored_by", label: "Censored", hint: "Restricted what could be said or shown." },
  { key: "legally_enforced_by", label: "Enforced by law", hint: "Made the account or the suppression a legal requirement." },
  { key: "removed_by", label: "Removed", hint: "Took objects, records or people away." },
  { key: "challenged_by", label: "Challenged", hint: "Disputed the account in public." },
  { key: "corrected_by", label: "Corrected", hint: "Produced the evidence or argument that corrected it." },
  { key: "returned_by", label: "Returned", hint: "Gave objects or remains back." },
  { key: "benefited_from", label: "Benefited", hint: "Gained from the account. NOT evidence of responsibility." },
  { key: "alleged_involvement", label: "Alleged involvement", hint: "Somebody says they were involved. NOT proof." },
] as const satisfies readonly HistoryOption[];

export type ActorRoleKey = (typeof ACTOR_ROLES)[number]["key"];

/** Roles that must never be read as responsibility; the interface marks them. */
export const NOT_RESPONSIBILITY_ROLES: readonly ActorRoleKey[] = ["benefited_from", "alleged_involvement"];

export const ACTOR_TYPES = [
  { key: "government", label: "Government", hint: "" },
  { key: "monarchy", label: "Monarchy", hint: "" },
  { key: "religious_institution", label: "Religious institution", hint: "" },
  { key: "colonial_administration", label: "Colonial administration", hint: "" },
  { key: "company", label: "Chartered or trading company", hint: "" },
  { key: "university", label: "University", hint: "" },
  { key: "learned_society", label: "Learned society", hint: "" },
  { key: "museum", label: "Museum", hint: "" },
  { key: "archaeologist", label: "Archaeologist", hint: "" },
  { key: "historian", label: "Historian", hint: "" },
  { key: "publisher", label: "Publisher", hint: "" },
  { key: "educational_board", label: "Educational board", hint: "" },
  { key: "political_organisation", label: "Political organisation", hint: "" },
  { key: "intelligence_agency", label: "Intelligence agency", hint: "" },
  { key: "missionary_organisation", label: "Missionary organisation", hint: "" },
  { key: "military", label: "Military force", hint: "" },
  { key: "indigenous_historian", label: "Indigenous historian", hint: "" },
  { key: "whistleblower", label: "Whistleblower", hint: "" },
  { key: "researcher", label: "Researcher", hint: "" },
  { key: "person", label: "Person", hint: "" },
] as const satisfies readonly HistoryOption[];

export type ActorTypeKey = (typeof ACTOR_TYPES)[number]["key"];

// ---------------------------------------------------------------------------
// How they were depicted
// ---------------------------------------------------------------------------

export const DEPICTION_KINDS = [
  { key: "contemporary_portrait", label: "Contemporary portrait", hint: "" },
  { key: "ancient_statue", label: "Ancient statue", hint: "" },
  { key: "coin", label: "Coin", hint: "" },
  { key: "wall_painting", label: "Wall painting", hint: "" },
  { key: "religious_artwork", label: "Religious artwork", hint: "" },
  { key: "relief", label: "Relief or plaque", hint: "" },
  { key: "medieval_illustration", label: "Medieval illustration", hint: "" },
  { key: "colonial_painting", label: "Colonial-era image", hint: "" },
  { key: "early_photograph", label: "Early photograph", hint: "" },
  { key: "altered_photograph", label: "Altered photograph", hint: "" },
  { key: "museum_reconstruction", label: "Museum reconstruction", hint: "" },
  { key: "dna_reconstruction", label: "DNA-informed reconstruction", hint: "" },
  { key: "textbook_illustration", label: "Textbook illustration", hint: "" },
  { key: "popular_culture", label: "Popular culture", hint: "" },
  { key: "document", label: "Document", hint: "" },
  { key: "site_photograph", label: "Site photograph", hint: "" },
  { key: "map_or_plan", label: "Map or plan", hint: "" },
] as const satisfies readonly HistoryOption[];

export type DepictionKindKey = (typeof DEPICTION_KINDS)[number]["key"];

export const DEPICTION_COLOURS = [
  { key: "original", label: "Original colours", hint: "" },
  { key: "restored", label: "Colours restored", hint: "" },
  { key: "lost", label: "Original colours lost", hint: "" },
  { key: "modern", label: "Colours added later", hint: "" },
  { key: "unknown", label: "Not known whether colours are original", hint: "" },
  { key: "not_applicable", label: "Black and white / no colour", hint: "" },
] as const satisfies readonly HistoryOption[];

export const DEPICTION_TIMINGS = [
  { key: "contemporary", label: "Made in the subject's lifetime", hint: "" },
  { key: "retrospective", label: "Made after the subject's lifetime", hint: "" },
  { key: "unknown", label: "Timing not known", hint: "" },
] as const satisfies readonly HistoryOption[];

/**
 * What can make a depiction misleading, named so a caption can SAY so rather
 * than leave a reader to infer ancestry from a face. The interface shows the
 * hint, not just the label.
 */
export const DEPICTION_CAUTIONS = [
  { key: "stone_colour", label: "Stone colour", hint: "The colour of stone says nothing about the skin of the person carved in it." },
  { key: "bronze_patina", label: "Bronze and patina", hint: "Metal darkens or greens with age; the colour is the metal's, not the sitter's." },
  { key: "lost_paint", label: "Lost paint", hint: "Many statues were painted. What is left is the bare material." },
  { key: "restoration", label: "Restoration", hint: "Later repairers changed parts of it." },
  { key: "lighting", label: "Lighting and photography", hint: "Lighting, film and printing change apparent colour." },
  { key: "artistic_convention", label: "Artistic convention", hint: "Workshops followed conventions for how a type of figure should look." },
  { key: "idealisation", label: "Idealisation", hint: "Made to show an ideal, not a likeness." },
  { key: "retouching", label: "Retouching", hint: "The image itself was altered after it was made." },
  { key: "no_likeness", label: "No likeness survives", hint: "Nobody who made this had seen the person." },
] as const satisfies readonly HistoryOption[];

export type DepictionCautionKey = (typeof DEPICTION_CAUTIONS)[number]["key"];

// ---------------------------------------------------------------------------
// Patterns across civilisations
// ---------------------------------------------------------------------------

export const HISTORY_PATTERNS = [
  { key: "renamed_peoples", label: "Peoples or places renamed", hint: "" },
  { key: "attributed_to_outsiders", label: "Local achievements credited to outsiders", hint: "" },
  { key: "religion_demonised", label: "Traditional religion demonised", hint: "" },
  { key: "language_prohibited", label: "Language prohibited", hint: "" },
  { key: "appearance_changed", label: "Appearance changed in depictions", hint: "" },
  { key: "sacred_sites_destroyed", label: "Sacred sites destroyed or repurposed", hint: "" },
  { key: "curricula_controlled", label: "School curricula controlled", hint: "" },
  { key: "records_removed", label: "Records or people removed", hint: "" },
  { key: "archaeology_challenged", label: "Archaeology challenged the story", hint: "" },
  { key: "objects_taken", label: "Objects taken and later claimed back", hint: "" },
] as const satisfies readonly HistoryOption[];

export type HistoryPatternKey = (typeof HISTORY_PATTERNS)[number]["key"];

// ---------------------------------------------------------------------------
// Contributions
// ---------------------------------------------------------------------------

export const SUBMISSION_KINDS = [
  { key: "alternative_interpretation", label: "An alternative interpretation", hint: "A different reading of the evidence, with what supports it." },
  { key: "missing_event", label: "A missing event", hint: "Something that happened and is not here." },
  { key: "original_document", label: "An original document", hint: "A manuscript, order, letter, report or inscription." },
  { key: "image", label: "A historical image", hint: "With who made it, when, and where it is held." },
  { key: "correction", label: "A correction", hint: "Something here that is wrong." },
  { key: "contradictory_evidence", label: "Contradictory evidence", hint: "Evidence against something stated here." },
  { key: "translation", label: "Another translation", hint: "A translation of a passage, with who made it." },
  { key: "archival_discovery", label: "An archival discovery", hint: "Something found in an archive." },
] as const satisfies readonly HistoryOption[];

export type SubmissionKindKey = (typeof SUBMISSION_KINDS)[number]["key"];

// ---------------------------------------------------------------------------
// Lookups
// ---------------------------------------------------------------------------

const LOOKUPS = {
  category: byKey(HISTORY_CATEGORIES),
  stage: byKey(STORY_STAGES),
  narrative: byKey(NARRATIVE_KINDS),
  claimKind: byKey(CLAIM_KINDS),
  evidence: byKey(EVIDENCE_CLASSES),
  role: byKey(ACTOR_ROLES),
  actorType: byKey(ACTOR_TYPES),
  depiction: byKey(DEPICTION_KINDS),
  colours: byKey(DEPICTION_COLOURS),
  timing: byKey(DEPICTION_TIMINGS),
  caution: byKey(DEPICTION_CAUTIONS),
  pattern: byKey(HISTORY_PATTERNS),
  submission: byKey(SUBMISSION_KINDS),
} as const;

export type HistoryLookup = keyof typeof LOOKUPS;

export function historyLabel(list: HistoryLookup, key: string | null | undefined): string {
  if (!key) return "";
  return LOOKUPS[list].get(key)?.label ?? key;
}

export function historyHint(list: HistoryLookup, key: string | null | undefined): string {
  if (!key) return "";
  return LOOKUPS[list].get(key)?.hint ?? "";
}

export function isHistoryKey(list: HistoryLookup, key: string | null | undefined): boolean {
  return Boolean(key) && LOOKUPS[list].has(key as string);
}

export function evidenceTone(key: string | null | undefined): EvidenceTone {
  const found = EVIDENCE_CLASSES.find((item) => item.key === key);
  return found?.tone ?? "open";
}
