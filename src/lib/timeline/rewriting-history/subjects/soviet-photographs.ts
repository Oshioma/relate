// THE VANISHING COMMISSARS — people removed from Soviet photographs.
//
// The question is not whether Soviet photographs were retouched to remove
// people (they were, and the before-and-after prints survive) but how a
// reader can tell a documented removal from a claimed one. The worked case is
// Lenin's speech of 5 May 1920: two prints from the same negative, one with
// Trotsky and Kamenev on the steps of the platform and one without, both
// held in the same Dutch archive.
//
// WHAT IS NOT HERE, AND WHY. When the retouched print was first published,
// and on whose order, could not be established from anything read here; the
// archive's caption says Stalin ordered it, and that is recorded as the
// archive's statement, not as fact. The Yezhov "canal" photograph is a
// research task: no openly licensed copy of both versions was found.

import type { SeedEvent, SeedSource } from "../../seed-types";
import type { HistorySubjectModule, SeedHistoryActor, SeedHistorySubject } from "../types";
import { commonsPicture, storyTags } from "../shared";
import type { HistoryCategoryKey } from "../taxonomy";

const SLUG = "soviet-photographs-vanishing-commissars";
const CATEGORIES: HistoryCategoryKey[] = ["figure_removal", "propaganda", "record_destruction", "discoveries_corrections"];
const tags = (...own: string[]) => storyTags(SLUG, CATEGORIES, "soviet-union", "photo-retouching", ...own);

const SPAARNESTAD_ORIGINAL = "Lenin houdt een speech, naast hem staat Trotski, SFA001018177.jpg";
const SPAARNESTAD_RETOUCHED = "Lenin houdt een speech, vlakbij stond Trotski maar die is weg -geretoucheerd, SFA001018178.jpg";
const commonsPath = (fileName: string) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName.replace(/ /g, "_"))}`;
const commonsPage = (fileName: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(fileName.replace(/ /g, "_"))}`;

// ---------------------------------------------------------------------------
// Sources
// ---------------------------------------------------------------------------

const sources: SeedSource[] = [
  {
    key: "rh_sv_lenin_1920",
    title: "Speech to Men of the Red Army Leaving for the Polish Front, May 5, 1920",
    author: "V. I. Lenin; Julius Katzer (trans.)",
    publisher: "Progress Publishers, Moscow (Collected Works, 4th English edition, 1965)",
    workTitle: "Lenin, Collected Works, vol. 31",
    reference: "pp. 127–128, with the editor's note 1",
    url: "https://www.marxists.org/archive/lenin/works/1920/may/05.htm",
    sourceType: "primary",
    publishedYear: 1965,
    publishedDisplay: "speech 5 May 1920; English edition 1965",
    notes:
      "The newspaper report of the speech, read in the Marxists Internet Archive transcription. The editor's note: 'This speech was made by V. I. Lenin on May 5, 1920, in Teatralnaya Square (now Sverdlov Square), where a parade of the Moscow garrison troops took place.' Says nothing about who stood beside him.",
  },
  {
    key: "rh_sv_spaarnestad",
    title: "Spaarnestad Photo captions SFA001018177 and SFA001018178",
    author: "Spaarnestad Photo (Nationaal Archief), Haarlem",
    publisher: "Spaarnestad Photo, via Wikimedia Commons",
    reference: "SFA001018177 (with Trotsky); SFA001018178 (retouched)",
    url: "https://commons.wikimedia.org/wiki/Category:Grigori_Petrowitsch_Goldstein",
    sourceType: "museum",
    publishedDisplay: "archive captions, undated",
    notes:
      "Two prints in the same Dutch photo archive, read in the captions copied to their Wikimedia Commons file pages. SFA001018177: 'Lenin houdt een speech, naast hem staat Trotski … Stalin gaf later opdracht om Trotski uit het beeld weg te retoucheren. Moskou, 5 mei 1920' (Lenin gives a speech, Trotsky stands beside him … Stalin later ordered Trotsky to be retouched out). SFA001018178: 'vlakbij stond Trotski maar die is weg -geretoucheerd … Moskou, 1 mei 1920' (Trotsky stood nearby but has been retouched away … 1 May 1920). The two captions give different days. The photographs are attributed elsewhere on Commons to Grigory Goldstein (died 1941).",
  },
  {
    key: "rh_sv_trotsky_1927",
    title: "Letter to the Bureau of Party History (Part 3), in The Stalin School of Falsification",
    author: "Leon Trotsky; Max Shachtman (trans.)",
    publisher: "Pioneer Publishers, New York, 1937",
    reference: "Letter dated 21 October 1927",
    url: "https://www.marxists.org/archive/trotsky/1937/ssf/sf06.htm",
    sourceType: "primary",
    publishedYear: 1937,
    publishedDisplay: "letter 21 October 1927; English edition 1937",
    notes:
      "Read in the Marxists Internet Archive transcription. Trotsky, writing to the party's history bureau in 1927: 'You can suppress, conceal and burn up historic documents. You can extend your censorship even to photographic and moving-picture records of revolutionary events. All these things Stalin is doing.' An accusation by the man being written out, made at the time; not an independent record.",
  },
  {
    key: "rh_sv_king_1997",
    title: "The Commissar Vanishes: The Falsification of Photographs and Art in Stalin's Russia",
    author: "David King; preface by Stephen F. Cohen",
    publisher: "Metropolitan Books, Henry Holt and Company, New York",
    reference: "192 pp.; ISBN 9780805052947",
    url: "https://cca.qc.ca/en/search/details/library/publication/36883899",
    sourceType: "book",
    publishedYear: 1997,
    publishedDisplay: "1997",
    notes:
      "The standard collection of before-and-after Soviet photographs, drawn from King's own archive. Its bibliographic record was checked (Canadian Centre for Architecture library); the book itself was not read for this collection, so it is cited for its existence and scope only.",
  },
  {
    key: "rh_sv_commons_dispute",
    title: "File:Soviet censorship with Stalin2.jpg — 'Fact disputed' notice",
    author: "Wikimedia Commons contributors",
    publisher: "Wikimedia Commons",
    url: "https://commons.wikimedia.org/wiki/File:Soviet_censorship_with_Stalin2.jpg",
    sourceType: "secondary",
    publishedDisplay: "notice on the file page (read 2026)",
    notes:
      "A widely shared composite shows Stalin with Antipov, Kirov, Shvernik and Komarov, then with fewer of them, then alone, captioned as each man being removed 'as they fell out of favor'. The Commons file carries a 'Fact disputed' notice: 'Neither Kirov nor Shvernik \"fell out of favor\", while the version with only Stalin is clearly a painting, not a photo.' Cited as an example of an over-claimed removal, not as a historical authority.",
  },
];

// ---------------------------------------------------------------------------
// Records
// ---------------------------------------------------------------------------

const events: SeedEvent[] = [
  {
    slug: "soviet-lenin-speech-may-1920",
    title: "Lenin addresses troops leaving for the Polish front, with Trotsky and Kamenev beside the platform",
    summary:
      "On 5 May 1920 Lenin speaks to Red Army troops in Teatralnaya (later Sverdlov) Square, Moscow. A photograph of the speech shows Trotsky and Kamenev on the steps of the platform; a later print from the same image shows the steps empty.",
    description:
      "WHAT HAPPENED. Lenin addressed a parade of the Moscow garrison and Petrograd Communists leaving for the war with Poland. The newspaper report of his speech survives in his Collected Works.\n\n" +
      "THE TWO PRINTS. The Dutch photo archive Spaarnestad holds two prints of the scene. In one, Trotsky and Kamenev stand on the steps beside the platform. In the other, the steps are empty. The archive's caption for the first says Stalin later ordered Trotsky to be retouched out.\n\n" +
      "WHAT IS NOT SETTLED HERE. When the retouched print was first published, and who ordered the change, were not established from anything read for this record. The archive's two captions also disagree on the day (5 May and 1 May). The speech itself is dated 5 May by the Collected Works.",
    category: "history",
    subcategory: "The Rewriting of History",
    eventType: "historical",
    tags: tags("lenin", "trotsky", "kamenev", "polish-soviet-war"),
    people: ["Vladimir Lenin", "Leon Trotsky", "Lev Kamenev", "Grigory Goldstein"],
    civilisations: ["Soviet Russia"],
    locationName: "Teatralnaya (Sverdlov) Square, Moscow",
    lat: 55.759,
    lng: 37.62,
    identificationStatus: "secure",
    media: [
      commonsPicture({
        fileName: SPAARNESTAD_ORIGINAL,
        caption:
          "Lenin speaking, with Trotsky and Kamenev standing on the steps beside the platform (Spaarnestad Photo SFA001018177). The archive dates it 5 May 1920.",
        shows: "evidence_photograph",
        identificationStatus: "secure",
        licence: "Public domain (anonymous work, more than 70 years old; PD in the US)",
        institution: "Spaarnestad Photo (Nationaal Archief)",
        accessionNumber: "SFA001018177",
        objectDate: "May 1920",
      }),
      commonsPicture({
        fileName: SPAARNESTAD_RETOUCHED,
        caption:
          "The same scene with the steps empty: Trotsky and Kamenev have been retouched out (Spaarnestad Photo SFA001018178). When and where this version was first published is not established here.",
        shows: "evidence_photograph",
        identificationStatus: "secure",
        licence: "Public domain (anonymous work, more than 70 years old; PD in the US)",
        institution: "Spaarnestad Photo (Nationaal Archief)",
        accessionNumber: "SFA001018178",
        objectDate: "image of May 1920; retouching date unknown",
      }),
    ],
    claims: [
      {
        sourceKey: "rh_sv_lenin_1920",
        startYear: 1920,
        startMonth: 5,
        startDay: 5,
        datePrecision: "day",
        isApproximate: false,
        originalDateText: "'This speech was made by V. I. Lenin on May 5, 1920, in Teatralnaya Square'",
        datingMethod: "historical_record",
        chronology: "historical",
        temporalClaimType: "explicit_date",
        whatIsDated: "the speech",
        evidence: "The editor's note to the Collected Works text.",
      },
      {
        sourceKey: "rh_sv_spaarnestad",
        startYear: 1920,
        startMonth: 5,
        startDay: 1,
        datePrecision: "day",
        isApproximate: false,
        originalDateText: "'Moskou, 1 mei 1920' (caption of SFA001018178)",
        datingMethod: "source_assertion",
        chronology: "disputed",
        temporalClaimType: "explicit_date",
        whatIsDated: "the photograph, according to one archive caption",
        evidence: "The retouched print's caption gives 1 May; the same archive's caption for the unretouched print gives 5 May, which matches the Collected Works. Kept because it is what the archive says.",
      },
    ],
  },
  {
    slug: "soviet-trotsky-letter-1927",
    title: "Trotsky accuses Stalin of censoring 'photographic and moving-picture records'",
    summary:
      "On 21 October 1927, weeks before his expulsion from the party, Trotsky writes to the Bureau of Party History that Stalin is suppressing documents and extending censorship 'even to photographic and moving-picture records of revolutionary events'.",
    description:
      "WHAT HAPPENED. Asked to fill in a questionnaire for the party's official history, Trotsky answered with a long letter accusing the party leadership of falsifying the history of the revolution. It was published in English in 1937 in The Stalin School of Falsification.\n\n" +
      "WHAT IT SHOWS. That the removal of people from the visual record was already being alleged in 1927, by someone who was himself being written out.\n\n" +
      "WHAT IT DOES NOT SHOW. Which photographs he meant. The letter names none, and it is the accusation of an interested party.",
    category: "history",
    subcategory: "The Rewriting of History",
    eventType: "historical",
    tags: tags("trotsky", "stalin-school-of-falsification"),
    people: ["Leon Trotsky", "Joseph Stalin"],
    civilisations: ["Soviet Union"],
    locationName: "Moscow",
    lat: 55.75,
    lng: 37.62,
    identificationStatus: "secure",
    claims: [
      {
        sourceKey: "rh_sv_trotsky_1927",
        startYear: 1927,
        startMonth: 10,
        startDay: 21,
        datePrecision: "day",
        isApproximate: false,
        originalDateText: "'October 21, 1927'",
        datingMethod: "historical_record",
        chronology: "historical",
        temporalClaimType: "explicit_date",
        whatIsDated: "the letter",
        evidence: "The date at the end of the letter.",
      },
    ],
  },
  {
    slug: "soviet-commissar-vanishes-1997",
    title: "David King publishes 'The Commissar Vanishes'",
    summary:
      "In 1997 the designer and collector David King publishes 'The Commissar Vanishes', pairing original Soviet photographs with their retouched versions from his own collection.",
    description:
      "WHAT HAPPENED. King spent decades collecting Soviet photographs, posters and publications. His 1997 book set original prints beside their altered versions, so readers could see the removals for themselves.\n\n" +
      "LIMITS OF THIS RECORD. Only the book's bibliographic record was checked; its contents were not read for this collection.",
    category: "history",
    subcategory: "The Rewriting of History",
    eventType: "historical",
    tags: tags("david-king"),
    people: ["David King", "Stephen F. Cohen"],
    civilisations: ["Soviet Union"],
    locationName: "New York",
    lat: 40.71,
    lng: -74.0,
    identificationStatus: "secure",
    claims: [
      {
        sourceKey: "rh_sv_king_1997",
        startYear: 1997,
        datePrecision: "year",
        isApproximate: false,
        originalDateText: "First edition, 1997",
        datingMethod: "historical_record",
        chronology: "historical",
        temporalClaimType: "explicit_date",
        whatIsDated: "first publication",
        evidence: "Library catalogue record.",
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// People and institutions
// ---------------------------------------------------------------------------

const actors: SeedHistoryActor[] = [
  { slug: "leon-trotsky", name: "Leon Trotsky", actorType: "person", activeDisplay: "1879–1940", country: "Russia / Soviet Union", description: "Bolshevik leader and commander of the Red Army; expelled from the party in 1927, exiled in 1929, killed in Mexico in 1940." },
  { slug: "joseph-stalin", name: "Joseph Stalin", actorType: "person", activeDisplay: "1878–1953", country: "Soviet Union", description: "General Secretary of the Soviet Communist Party from 1922 and leader of the Soviet Union until 1953." },
  { slug: "david-king-designer", name: "David King", actorType: "researcher", activeDisplay: "1943–2016", country: "United Kingdom", description: "Designer, writer and collector of Soviet visual material; author of The Commissar Vanishes (1997)." },
  { slug: "spaarnestad-photo", name: "Spaarnestad Photo (Nationaal Archief)", actorType: "museum", country: "Netherlands", description: "Dutch press-photo archive holding both the original and the retouched print of Lenin's May 1920 speech." },
];

// ---------------------------------------------------------------------------
// The story
// ---------------------------------------------------------------------------

const subject: SeedHistorySubject = {
  slug: SLUG,
  title: "The vanishing commissars: people removed from Soviet photographs",
  summary:
    "In Stalin's Soviet Union, people who fell from power could also disappear from photographs. The clearest case here is Lenin's speech of May 1920: one print shows Trotsky and Kamenev on the steps of the platform, another shows the steps empty, and both survive in the same archive. This investigation also shows the opposite mistake, a famous 'removal' sequence that does not hold up.",
  region: "Eastern Europe and Russia",
  civilisations: ["Soviet Union"],
  categories: CATEGORIES,
  patterns: ["records_removed", "appearance_changed"],
  steps: [
    { event: "soviet-lenin-speech-may-1920", stage: "original_event", note: "Lenin speaks; Trotsky and Kamenev stand on the steps. A later print removes them.", patterns: ["records_removed"] },
    { event: "soviet-trotsky-letter-1927", stage: "suppression", note: "Trotsky accuses Stalin of censoring 'photographic and moving-picture records'.", patterns: ["records_removed"] },
    { event: "soviet-commissar-vanishes-1997", stage: "publication", note: "King publishes the originals beside the altered prints." },
  ],
  narratives: [
    {
      key: "archive-pair",
      kind: "archaeological",
      title: "Two prints of one moment",
      summary:
        "The same archive holds a print with Trotsky and Kamenev on the steps and a print without them. The image is the evidence: nothing has to be taken on trust except the archive's catalogue.",
      institution: "Spaarnestad Photo (Nationaal Archief)",
      publishedDisplay: "archive captions, undated",
      originalLanguage: "Dutch",
      context: "A press-photo archive that collected prints in circulation; it did not make either version.",
      primaryEvidence: "The two prints themselves.",
      supportingEvidence: "The Collected Works date the speech to 5 May 1920 and place it in Teatralnaya Square.",
      contradictoryEvidence: "None to the removal itself. The archive's two captions disagree on the day.",
      limitations: "The archive does not say when or where the retouched print was first published. Its statement that Stalin ordered the change is unsourced in the caption.",
      evidenceClass: "documented_deliberate_revision",
      citations: [
        { sourceKey: "rh_sv_spaarnestad", relation: "supports", note: "Both captions and both prints." },
        { sourceKey: "rh_sv_lenin_1920", relation: "context", note: "Date and place of the speech." },
      ],
    },
    {
      key: "trotsky-1927",
      kind: "earliest_account",
      title: "'Even to photographic and moving-picture records'",
      summary: "Trotsky accused Stalin in 1927 of suppressing documents and extending censorship to photographs and film of the revolution.",
      author: "Leon Trotsky",
      publishedDisplay: "21 October 1927; English 1937",
      publishedYear: 1927,
      originalLanguage: "Russian (read in English translation)",
      context: "Written while Trotsky was losing his struggle with Stalin, weeks before his expulsion from the party.",
      primaryEvidence: "His own experience as a party leader; no photographs are named.",
      contradictoryEvidence: "None read here. It is a partisan account and names no examples.",
      limitations: "The accusation of an interested party, made without examples.",
      evidenceClass: "plausible_hypothesis",
      citations: [{ sourceKey: "rh_sv_trotsky_1927", relation: "supports", note: "The sentence quoted in the record." }],
    },
    {
      key: "viral-sequence",
      kind: "alternative",
      title: "The 'each comrade removed' sequence",
      summary:
        "A widely shared four-panel image shows Stalin with four men, then three, then two, then alone, captioned as each man being removed 'as they fell out of favor'.",
      publishedDisplay: "circulating online since at least 2012",
      originalLanguage: "English",
      context: "An online composite built from a book cover. It is often shared as the archetypal example of Soviet retouching.",
      primaryEvidence: "The panels themselves.",
      contradictoryEvidence:
        "A notice on the Commons file says Kirov and Shvernik did not 'fall out of favor', and that the final panel is a painting, not a photograph. A cropped photograph is not necessarily a political removal.",
      limitations: "Some panels may be genuine retouchings; the caption's story is what fails.",
      evidenceClass: "disputed",
      citations: [{ sourceKey: "rh_sv_commons_dispute", relation: "disputes", note: "The 'Fact disputed' notice." }],
    },
  ],
  claims: [
    {
      key: "trotsky-kamenev-removed",
      statement: "Trotsky and Kamenev were retouched out of a photograph of Lenin's 5 May 1920 speech.",
      claimKind: "observable_outcome",
      evidenceClass: "documented_deliberate_revision",
      reasoning: "Both prints survive in the same archive, and the difference between them can be seen.",
      contradicting: "None. Only the date and the author of the retouching are open.",
      whatWouldChange: "Evidence that the empty-steps print came from a different negative taken moments apart.",
      event: "soviet-lenin-speech-may-1920",
      citations: [{ sourceKey: "rh_sv_spaarnestad", relation: "supports", note: "The two prints." }],
    },
    {
      key: "stalin-ordered",
      statement: "Stalin personally ordered Trotsky removed from the photograph.",
      claimKind: "alleged_coordination",
      evidenceClass: "insufficient_evidence",
      reasoning: "This is said in an archive caption that gives no source. No order was read for this collection.",
      contradicting: "Retouching could be ordered by editors or officials anticipating what was wanted. The caption doesn't separate these.",
      whatWouldChange: "A documented instruction, or a dated first publication tied to a named editor or office.",
      event: "soviet-lenin-speech-may-1920",
      citations: [{ sourceKey: "rh_sv_spaarnestad", relation: "supports", note: "'Stalin gaf later opdracht…' — the caption's statement." }],
    },
    {
      key: "alleged-in-1927",
      statement: "Removal of people from the visual record was being alleged at the time, by 1927.",
      claimKind: "documented_intent",
      evidenceClass: "strong_support",
      reasoning: "Trotsky's dated letter says so in terms. This classifies the existence of the allegation, not its truth for any particular photograph.",
      event: "soviet-trotsky-letter-1927",
      citations: [{ sourceKey: "rh_sv_trotsky_1927", relation: "supports", note: "Letter of 21 October 1927." }],
    },
    {
      key: "viral-overclaim",
      statement: "The popular four-panel 'Stalin's comrades vanish' image overstates what it shows.",
      claimKind: "factual",
      evidenceClass: "disputed",
      reasoning: "Two of the men it says fell from favour did not, and its last panel is a painting. Treating every crop as a purge is the mirror image of denying retouching happened.",
      whatWouldChange: "Dated publications of each panel tied to each man's fall.",
      citations: [{ sourceKey: "rh_sv_commons_dispute", relation: "supports", note: "The Commons notice." }],
    },
  ],
  roles: [
    { key: "trotsky-challenged", actor: "leon-trotsky", role: "challenged_by", event: "soviet-trotsky-letter-1927", note: "Accused Stalin of censoring the record in 1927.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_sv_trotsky_1927", relation: "supports", note: "His letter." }] },
    { key: "stalin-alleged", actor: "joseph-stalin", role: "alleged_involvement", event: "soviet-lenin-speech-may-1920", note: "Named by an archive caption as having ordered the retouching. The caption gives no source; this is not proof.", evidenceClass: "insufficient_evidence", citations: [{ sourceKey: "rh_sv_spaarnestad", relation: "supports", note: "Caption of SFA001018177." }] },
    { key: "king-corrected", actor: "david-king-designer", role: "corrected_by", event: "soviet-commissar-vanishes-1997", note: "Collected and published original prints beside altered ones.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_sv_king_1997", relation: "supports", note: "The book's catalogue record." }] },
    { key: "spaarnestad-kept", actor: "spaarnestad-photo", role: "corrected_by", event: "soviet-lenin-speech-may-1920", note: "Keeps both prints, which is what lets anyone see the difference.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_sv_spaarnestad", relation: "supports", note: "Both catalogue entries." }] },
  ],
  depictions: [
    {
      key: "lenin-1920-original",
      depicts: "Lenin's speech of May 1920, with Trotsky and Kamenev",
      kind: "early_photograph",
      imageUrl: commonsPath(SPAARNESTAD_ORIGINAL),
      sourceUrl: commonsPage(SPAARNESTAD_ORIGINAL),
      fileName: SPAARNESTAD_ORIGINAL,
      caption: "The unretouched print: Trotsky and Kamenev stand on the steps beside Lenin's platform (Spaarnestad SFA001018177).",
      credit: "Spaarnestad Photo / Nationaal Archief, public domain, via Wikimedia Commons",
      createdDisplay: "May 1920",
      createdYear: 1920,
      subjectDisplay: "5 May 1920",
      subjectYear: 1920,
      artist: "Attributed to Grigory Goldstein",
      country: "Soviet Russia",
      institution: "Spaarnestad Photo (Nationaal Archief), Haarlem",
      licence: "Public domain",
      colours: "not_applicable",
      timing: "contemporary",
      modernInterpretation: false,
      aiInvolved: "no",
      identificationStatus: "secure",
      cautions: [],
      citations: [{ sourceKey: "rh_sv_spaarnestad", relation: "supports", note: "Catalogue caption." }],
    },
    {
      key: "lenin-1920-retouched",
      depicts: "Lenin's speech of May 1920, with the steps emptied",
      kind: "altered_photograph",
      imageUrl: commonsPath(SPAARNESTAD_RETOUCHED),
      sourceUrl: commonsPage(SPAARNESTAD_RETOUCHED),
      fileName: SPAARNESTAD_RETOUCHED,
      caption: "The retouched print: the steps are empty (Spaarnestad SFA001018178). Compare it with the unretouched print using the slider.",
      credit: "Spaarnestad Photo / Nationaal Archief, public domain, via Wikimedia Commons",
      createdDisplay: "retouched at an unknown date",
      subjectDisplay: "5 May 1920",
      subjectYear: 1920,
      country: "Soviet Union",
      institution: "Spaarnestad Photo (Nationaal Archief), Haarlem",
      licence: "Public domain",
      restoration: "People painted out of the image after it was taken.",
      colours: "not_applicable",
      timing: "retrospective",
      modernInterpretation: false,
      aiInvolved: "no",
      identificationStatus: "secure",
      cautions: ["retouching"],
      citations: [{ sourceKey: "rh_sv_spaarnestad", relation: "supports", note: "Catalogue caption." }],
    },
  ],
  questions: [
    { key: "first-publication", question: "When and where was the retouched print of Lenin's May 1920 speech first published?", whyOpen: "Nothing read here dates it, and without a date the retouching can't be tied to Trotsky's fall (1927–29) or to Kamenev's (1936).", published: true },
    { key: "who-retouched", question: "Who ordered and who carried out Soviet photo retouching, and how was it organised?", whyOpen: "Popular accounts say Stalin's censors did it. A documented account of the offices and orders involved has not been read here.", published: true },
    { key: "read-king", question: "Read King, The Commissar Vanishes (1997), on the May 1920 pair and on the Yezhov canal photograph.", whyOpen: "The standard source was not available to read; it is cited for its existence only.", published: false },
    { key: "yezhov", question: "Find openly licensed copies of both versions of the Stalin–Yezhov canal photograph, with their dates of publication.", whyOpen: "It is the best-known case, but no openly licensed pair was found, and popular sources disagree on its date.", published: false },
  ],
};

export const SOVIET_PHOTOGRAPHS: HistorySubjectModule = { sources, events, actors, subject };
