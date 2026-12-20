// BENIN 1897 AND THE BRONZES.
//
// The question here is not whether the castings are Edo work, which nobody who
// has studied them doubts, but how they were TOLD about once they reached
// Europe: as loot from a "city of blood", as art that "no doubt" owed itself
// to the Portuguese, as objects whose makers could give "little or no
// account" of them — and how that telling has been undone, by laboratory work
// on the metal and by museums handing ownership back.
//
// WHAT IS REUSED. The sack of Benin City (February 1897) and the royal
// ancestral altars are records the Okomilo–Avhianwu track already seeds; the
// story names them and does not copy them.
//
// WHAT IS NOT HERE, AND WHY. Edo oral history of the brass-casters' guild
// (Igun Eronmwon) and the British Museum's own statements were not readable
// from this sandbox; both are research tasks below rather than unsourced
// lines in a record. Dan Hicks's The Brutish Museums (2020) and Barnaby
// Phillips's Loot (2021) were not read and are not cited.

import type { SeedEvent, SeedSource } from "../../seed-types";
import type { HistorySubjectModule, SeedHistoryActor, SeedHistorySubject } from "../types";
import { commonsPicture, storyTags } from "../shared";
import type { HistoryCategoryKey } from "../taxonomy";

const SLUG = "benin-1897-and-the-bronzes";
const CATEGORIES: HistoryCategoryKey[] = [
  "colonial_revision",
  "appropriation",
  "indigenous_knowledge",
  "propaganda",
  "discoveries_corrections",
  "repatriation",
];
const tags = (...own: string[]) => storyTags(SLUG, CATEGORIES, "kingdom-of-benin", "benin-bronzes", "nigeria", ...own);
const BENIN = "Kingdom of Benin";
const BENIN_CITY = { locationName: "Benin City, Edo State, Nigeria", lat: 6.335, lng: 5.627 };

// ---------------------------------------------------------------------------
// Sources
// ---------------------------------------------------------------------------

const sources: SeedSource[] = [
  {
    key: "rh_bn_pitt_rivers_1900",
    title: "Antique Works of Art from Benin, collected by Lieutenant-General Pitt Rivers",
    author: "Augustus Henry Lane-Fox Pitt-Rivers",
    publisher: "Printed privately (Harrison and Sons, London)",
    reference: "Introduction, signed 'A. P. R., Rushmore, Salisbury, April, 1900'",
    url: "https://www.gutenberg.org/ebooks/44014",
    sourceType: "primary",
    publishedYear: 1900,
    publishedDisplay: "1900",
    notes:
      "A catalogue of the Benin objects in Pitt-Rivers's own museum at Farnham, Dorset, 'obtained by the punitive expedition in 1897'. Read in the Project Gutenberg text. Cited for its own words: the city 'recognised as the \"city of blood\"'; the objects 'brought away by the members of the punitive expedition and sold in London and elsewhere'; 'Little or no account of them could be given by the natives'; and 'no doubt we cannot be far wrong in attributing it to European influence, probably that of the Portuguese some time in the sixteenth century'. It dates the taking of the city to '18th January, 1897' and the ambushed mission to 1896; the conventional dates are 18 February 1897 and 4 January 1897.",
  },
  {
    key: "rh_bn_skowronek_2023",
    title: "German brass for Benin Bronzes: Geochemical analysis insights into the early Atlantic trade",
    author: "Tobias B. Skowronek, Christopher R. DeCorse, Rolf Denk, Stefan D. Birr, Sean Kingsley, Gregory D. Cook and others",
    publisher: "PLOS ONE",
    workTitle: "PLOS ONE 18(4): e0283415",
    reference: "doi:10.1371/journal.pone.0283415",
    url: "https://doi.org/10.1371/journal.pone.0283415",
    sourceType: "scientific_study",
    publishedYear: 2023,
    publishedDisplay: "5 April 2023",
    notes:
      "Trace-element and lead-isotope analysis of 67 manillas (brass rings traded to West Africa) from five Atlantic shipwrecks and three land sites. Concludes the Rhineland was the principal source of the manillas used in the West African trade from the 15th to the 18th centuries, and that their composition closely matches the Benin castings made before the 18th century. Says the Bronzes were produced by the Edo people, that 'Edo metalsmiths were likely well aware of the better casting qualities' of one manilla type, that Portuguese manillas were probably not the only metal source, and that 'the vast majority of Benin pieces in European and United States museums derive from the infamous British expedition of 1897'.",
  },
  {
    key: "rh_bn_horniman_2022",
    title: "Six objects to return to Nigeria as Horniman formally transfers ownership of 'Benin Bronzes'",
    author: "Horniman Museum and Gardens",
    publisher: "Horniman Museum and Gardens (press release)",
    url: "https://www.horniman.ac.uk/story/six-objects-to-return-to-nigeria-as-horniman-formally-transfers-ownership-of-benin-bronzes/",
    sourceType: "museum",
    publishedYear: 2022,
    publishedDisplay: "28 November 2022",
    notes:
      "The museum's own announcement: the transfer of ownership of 72 items 'taken by force from Benin City in 1897', at a ceremony on Monday 28 November 2022, following a request from Nigeria's National Commission for Museums and Monuments; the trustees judged the transfer the 'moral and appropriate' response. Six objects travelled; the rest stay in London on loan for now.",
  },
  {
    key: "rh_bn_smithsonian_2022",
    title: "The Smithsonian returns 29 Benin Bronzes to Nigeria",
    author: "Jacquelyne Germain",
    publisher: "Smithsonian Magazine",
    url: "https://www.smithsonianmag.com/smithsonian-institution/benin-bronzes-going-back-to-nigeria-180980917/",
    sourceType: "newspaper",
    publishedYear: 2022,
    publishedDisplay: "11 October 2022",
    notes:
      "The Smithsonian's own magazine on the ceremony of 11 October 2022: 29 objects from the National Museum of African Art (and one from the National Gallery of Art), which 'British soldiers stole in 1897'; 20 to go to Nigeria's National Commission for Museums and Monuments and nine to stay on loan in Washington.",
  },
  {
    key: "rh_bn_artnews_germany_2022",
    title: "Germany kicks off major Benin Bronze restitution with return of 20 artefacts to Nigeria",
    author: "Gareth Harris",
    publisher: "The Art Newspaper",
    url: "https://www.theartnewspaper.com/2022/12/22/germany-kicks-off-major-benin-bronze-restitution-with-return-of-20-artefacts-to-nigeria",
    sourceType: "newspaper",
    publishedYear: 2022,
    publishedDisplay: "22 December 2022",
    notes:
      "Reports the handover of 20 objects at the Nigerian foreign ministry in Abuja on 20 December 2022, under an agreement the two countries signed in July 2022 covering about 1,100 objects in German museums. Other outlets count 21 or 22 objects; the count is the newspaper's.",
  },
  {
    key: "rh_bn_artnews_gazette_2023",
    title: "Who will museums partner with over Benin Bronzes now? Eyebrows raised as latest Nigerian government announcement makes Oba owner of artefacts",
    author: "Gareth Harris",
    publisher: "The Art Newspaper",
    url: "https://www.theartnewspaper.com/2023/04/26/who-will-museums-partner-with-over-benin-bronzes-now-eyebrows-raised-as-latest-nigerian-government-announcement-makes-oba-owner-of-artefacts",
    sourceType: "newspaper",
    publishedYear: 2023,
    publishedDisplay: "26 April 2023",
    notes:
      "Reports a presidential notice, issued on 23 March 2023 and published in the official gazette, recognising Oba Ewuare II as owner and custodian of the looted Benin artefacts, returned and yet to be returned; quotes Barnaby Phillips that European museums were now asking 'who is our partner?'. Other reports date the gazette 28 March; the gazette itself was not read.",
  },
];

// ---------------------------------------------------------------------------
// Records
// ---------------------------------------------------------------------------

const events: SeedEvent[] = [
  {
    slug: "benin-pitt-rivers-catalogue-1900",
    title: "A collector's catalogue calls Benin the 'city of blood' and credits its art to the Portuguese",
    summary:
      "In 1900 General Pitt-Rivers privately prints a catalogue of the Benin objects in his museum. It calls the city the 'city of blood', says the people could give 'little or no account' of the objects, and attributes the art to 'European influence, probably that of the Portuguese'.",
    description:
      "WHAT HAPPENED. Augustus Pitt-Rivers bought Benin objects as they were sold off after the 1897 expedition and in 1900 printed a catalogue of them, with an introduction that set out how they should be understood.\n\n" +
      "WHAT HE WROTE. That the city had 'long been recognised as the \"city of blood\"'; that the objects 'were brought away by the members of the punitive expedition and sold in London and elsewhere'; that 'little or no account of them could be given by the natives', the expedition having no 'scientific explorer' with it; and that 'no doubt we cannot be far wrong in attributing it to European influence, probably that of the Portuguese some time in the sixteenth century'.\n\n" +
      "WHAT IT DOES NOT SHOW. Nobody asked the casters. Benin's brass-casters' guild was working in the palace when the city was taken, and its members could have given an account. The catalogue's own dates are also wrong: it puts the ambush of the British mission in 1896 and the capture of the city on 18 January 1897; both happened in 1897, on 4 January and 18 February.",
    category: "history",
    subcategory: "The Rewriting of History",
    eventType: "historical",
    tags: tags("pitt-rivers", "city-of-blood", "portuguese-influence"),
    people: ["Augustus Pitt-Rivers"],
    civilisations: [BENIN, "British Empire"],
    locationName: "Rushmore, Wiltshire, England",
    lat: 50.97,
    lng: -2.07,
    identificationStatus: "secure",
    claims: [
      {
        sourceKey: "rh_bn_pitt_rivers_1900",
        startYear: 1900,
        startMonth: 4,
        datePrecision: "month",
        isApproximate: false,
        originalDateText: "'Rushmore, Salisbury, April, 1900'",
        datingMethod: "historical_record",
        chronology: "historical",
        temporalClaimType: "explicit_date",
        whatIsDated: "the signing of the catalogue's introduction",
        evidence: "The date under the author's initials at the end of the introduction.",
      },
    ],
  },
  {
    slug: "benin-brass-manillas-study-2023",
    title: "Laboratory study traces the Bronzes' metal to Rhineland brass, cast by Edo metalsmiths",
    summary:
      "A 2023 geochemical study matches the metal of pre-18th-century Benin castings to brass manillas made from Rhineland ores and traded by the Portuguese. The metal was imported; the casting was Edo work.",
    description:
      "WHAT HAPPENED. Fourteen archaeologists and geochemists compared the trace elements and lead isotopes of 67 manillas — brass rings used as currency in the Atlantic trade, recovered from five shipwrecks and three land sites — with published analyses of Benin castings.\n\n" +
      "WHAT IT FOUND. Most manillas traded to West Africa from the 15th to the 18th centuries were made of Rhineland brass, and their composition closely matches the Benin castings made before the 18th century. The paper calls the Bronzes the work of the Edo people and says Edo metalsmiths chose between manilla types for their casting qualities.\n\n" +
      "WHY IT MATTERS HERE. It separates two things the 1900 catalogue ran together. Where the metal came from is a question of trade, and the answer is partly European. Who made the art is a different question. The study treats the casters as Edo throughout, and nothing in it supports 'European influence' on the art.\n\n" +
      "LIMITS. The authors say Portuguese manillas were probably not the only source of metal. The study is about metal, not style or workshop history.",
    category: "science",
    subcategory: "The Rewriting of History",
    eventType: "archaeological_interpretation",
    tags: tags("manillas", "lead-isotopes", "geochemistry"),
    civilisations: [BENIN, "Portuguese Empire"],
    ...BENIN_CITY,
    identificationStatus: "secure",
    claims: [
      {
        sourceKey: "rh_bn_skowronek_2023",
        startYear: 2023,
        startMonth: 4,
        startDay: 5,
        datePrecision: "day",
        isApproximate: false,
        originalDateText: "Published April 5, 2023",
        datingMethod: "historical_record",
        chronology: "historical",
        temporalClaimType: "explicit_date",
        whatIsDated: "publication of the study",
        evidence: "The journal's publication date.",
      },
    ],
  },
  {
    slug: "benin-smithsonian-transfer-2022",
    title: "The Smithsonian transfers ownership of 29 Benin Bronzes to Nigeria",
    summary:
      "On 11 October 2022 the Smithsonian's National Museum of African Art transfers ownership of 29 objects taken in 1897 to Nigeria's National Commission for Museums and Monuments. Twenty go to Nigeria and nine stay in Washington on loan.",
    description:
      "WHAT HAPPENED. At a ceremony in Washington the Smithsonian handed over ownership of 29 Benin objects, and the National Gallery of Art handed over one more. Smithsonian Magazine described them as objects 'British soldiers stole in 1897'.\n\n" +
      "WHAT CHANGED. Ownership moved to Nigeria. Physical return was partial: 20 objects went to Nigeria and nine stayed in Washington on loan.",
    category: "history",
    subcategory: "The Rewriting of History",
    eventType: "historical",
    tags: tags("restitution", "smithsonian"),
    civilisations: [BENIN, "Nigeria", "United States"],
    locationName: "National Museum of African Art, Washington, D.C.",
    lat: 38.888,
    lng: -77.025,
    identificationStatus: "secure",
    claims: [
      {
        sourceKey: "rh_bn_smithsonian_2022",
        startYear: 2022,
        startMonth: 10,
        startDay: 11,
        datePrecision: "day",
        isApproximate: false,
        originalDateText: "'a joint ceremony today' (article dated October 11, 2022)",
        datingMethod: "historical_record",
        chronology: "historical",
        temporalClaimType: "explicit_date",
        whatIsDated: "the ownership transfer ceremony",
        evidence: "Reported on the day by the Smithsonian's own magazine.",
      },
    ],
  },
  {
    slug: "benin-horniman-transfer-2022",
    title: "The Horniman Museum transfers ownership of 72 objects taken from Benin City",
    summary:
      "On 28 November 2022 the Horniman Museum in London transfers ownership of 72 items 'taken by force from Benin City in 1897' to Nigeria. Six objects travel to Nigeria; the rest stay in London on loan for now.",
    description:
      "WHAT HAPPENED. Nigeria's National Commission for Museums and Monuments asked for the objects back. The Horniman's trustees agreed in 2022, calling the transfer the 'moral and appropriate' response, and ownership passed at a ceremony on 28 November 2022.\n\n" +
      "WHAT TRAVELLED. Six objects went to Nigeria: two brass plaques (one of Oba Orhogbua), a brass hip ornament, an ivory staff, an ivory arm cuff and a carved wooden box frame. The rest stay in London on loan for now.\n\n" +
      "THE WORDING. The museum's own description of how the objects left Benin, 'taken by force', is the reverse of the 1900 catalogue's 'brought away'.",
    category: "history",
    subcategory: "The Rewriting of History",
    eventType: "historical",
    tags: tags("restitution", "horniman"),
    civilisations: [BENIN, "Nigeria", "United Kingdom"],
    locationName: "Horniman Museum, London",
    lat: 51.441,
    lng: -0.061,
    identificationStatus: "secure",
    media: [
      commonsPicture({
        fileName: "Benin Bronzes, Horniman Museum 1.jpg",
        caption:
          "Benin objects on display at the Horniman Museum, photographed in 2010, twelve years before their ownership was transferred to Nigeria. The photograph does not identify which of these objects were among the six sent back in 2022.",
        shows: "museum_specimen",
        identificationStatus: "secure",
        licence: "CC BY-SA 4.0",
        creator: "Mike Peel",
        institution: "Horniman Museum and Gardens",
        objectDate: "photograph 2010",
      }),
    ],
    claims: [
      {
        sourceKey: "rh_bn_horniman_2022",
        startYear: 2022,
        startMonth: 11,
        startDay: 28,
        datePrecision: "day",
        isApproximate: false,
        originalDateText: "'this evening (Monday, 28 November 2022)'",
        datingMethod: "historical_record",
        chronology: "historical",
        temporalClaimType: "explicit_date",
        whatIsDated: "the transfer of ownership ceremony",
        evidence: "The museum's own press release, issued on the day.",
      },
    ],
  },
  {
    slug: "benin-germany-handover-2022",
    title: "Germany hands over the first Benin Bronzes under a 2022 ownership agreement",
    summary:
      "In July 2022 Germany and Nigeria sign an agreement covering about 1,100 Benin objects in German museums. On 20 December 2022 the first 20 are handed over in Abuja.",
    description:
      "WHAT HAPPENED. The two governments signed an agreement in July 2022 transferring ownership of the Benin objects in German public collections. Germany's foreign minister and its culture minister handed over the first objects at the Nigerian foreign ministry in Abuja on 20 December 2022.\n\n" +
      "THE COUNT. The Art Newspaper and the German Foreign Office give 20 objects; other reports give 21 or 22. Under the agreement many objects stay in German museums on loan.",
    category: "history",
    subcategory: "The Rewriting of History",
    eventType: "historical",
    tags: tags("restitution", "germany"),
    civilisations: [BENIN, "Nigeria", "Germany"],
    locationName: "Abuja, Nigeria",
    lat: 9.06,
    lng: 7.49,
    identificationStatus: "secure",
    claims: [
      {
        sourceKey: "rh_bn_artnews_germany_2022",
        startYear: 2022,
        startMonth: 12,
        startDay: 20,
        datePrecision: "day",
        isApproximate: false,
        originalDateText: "'in a ceremony held at the Nigerian foreign ministry in Abuja on 20 December'",
        datingMethod: "historical_record",
        chronology: "historical",
        temporalClaimType: "explicit_date",
        whatIsDated: "the first handover",
        evidence: "Reported two days later.",
      },
    ],
  },
  {
    slug: "benin-oba-ownership-gazette-2023",
    title: "Nigeria's president recognises the Oba of Benin as owner of the looted objects",
    summary:
      "In March 2023 a presidential notice in Nigeria's official gazette recognises Oba Ewuare II as owner and custodian of the Benin objects looted in 1897, returned or not. Some museums pause their returns to find out who their partner now is.",
    description:
      "WHAT HAPPENED. A 'Notice of Presidential Declaration on the Recognition of Ownership and an Order Vesting Custody and Management' of the repatriated Benin artefacts named the Oba of Benin as their owner and custodian. Until then the federal National Commission for Museums and Monuments had led negotiations with foreign museums.\n\n" +
      "WHY IT IS HERE. The question of who the objects go back to is part of the story of their return. The Art Newspaper quotes Barnaby Phillips: 'who is our partner?'\n\n" +
      "DATES. The Art Newspaper says the notice was issued on 23 March 2023; other reports give 28 March as the gazette's date. The gazette itself was not read.",
    category: "history",
    subcategory: "The Rewriting of History",
    eventType: "historical",
    tags: tags("restitution", "oba-ewuare-ii"),
    people: ["Ewuare II", "Muhammadu Buhari"],
    civilisations: [BENIN, "Nigeria"],
    ...BENIN_CITY,
    identificationStatus: "secure",
    claims: [
      {
        sourceKey: "rh_bn_artnews_gazette_2023",
        startYear: 2023,
        startMonth: 3,
        startDay: 23,
        datePrecision: "day",
        isApproximate: false,
        originalDateText: "issued on 23 March",
        datingMethod: "historical_record",
        chronology: "historical",
        temporalClaimType: "explicit_date",
        whatIsDated: "the presidential notice",
        evidence: "The Art Newspaper's date. Reuters and others give 28 March for the gazette; kept as one claim, with the difference stated.",
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// People and institutions
// ---------------------------------------------------------------------------

const actors: SeedHistoryActor[] = [
  { slug: "augustus-pitt-rivers", name: "Augustus Pitt-Rivers", actorType: "person", activeDisplay: "1827–1900", country: "United Kingdom", description: "British army officer, archaeologist and collector; bought Benin objects after 1897 and printed a catalogue of them in 1900." },
  { slug: "tobias-skowronek", name: "Tobias B. Skowronek", actorType: "researcher", country: "Germany", description: "Geochemist, lead author of the 2023 study of brass manillas and the Benin castings." },
  { slug: "horniman-museum", name: "Horniman Museum and Gardens", actorType: "museum", country: "United Kingdom", description: "London museum that transferred ownership of 72 Benin objects to Nigeria in 2022." },
  { slug: "smithsonian-nmafa", name: "Smithsonian National Museum of African Art", actorType: "museum", country: "United States", description: "Washington museum that transferred ownership of 29 Benin objects to Nigeria in October 2022." },
  { slug: "government-of-germany-2022", name: "Federal Government of Germany", actorType: "government", country: "Germany", description: "Signed the 2022 agreement transferring ownership of the Benin objects in German public collections." },
  { slug: "ncmm-nigeria", name: "National Commission for Museums and Monuments (Nigeria)", actorType: "government", country: "Nigeria", description: "Nigeria's federal museums body; requested and received the returns of 2022." },
  { slug: "oba-ewuare-ii", name: "Oba Ewuare II of Benin", actorType: "monarchy", activeDisplay: "Oba since 2016", country: "Nigeria", description: "The Oba of Benin, recognised by the Nigerian president in 2023 as owner and custodian of the looted objects." },
];

// ---------------------------------------------------------------------------
// The story
// ---------------------------------------------------------------------------

const subject: SeedHistorySubject = {
  slug: SLUG,
  title: "Benin 1897: loot, a 'city of blood', and the return of the Bronzes",
  summary:
    "In February 1897 a British force took Benin City and carried off thousands of brass, ivory and wood objects from the palace and its altars. In Britain the objects were catalogued as relics of a 'city of blood', and their art was credited to 'European influence, probably that of the Portuguese'. A century later, laboratory work traced the metal to traded brass and confirmed that the casting was Edo work, and museums began handing ownership back.",
  region: "West Africa",
  civilisations: [BENIN, "Edo", "British Empire", "Nigeria"],
  categories: CATEGORIES,
  patterns: ["objects_taken", "attributed_to_outsiders", "religion_demonised", "archaeology_challenged"],
  taught: {
    taught:
      "The first catalogue of a British collection of Benin objects told its readers that the city had long been the 'city of blood', that its people could give 'little or no account' of the objects, and that their art should be credited to 'European influence, probably that of the Portuguese'.",
    sourceKey: "rh_bn_pitt_rivers_1900",
    earliestRecords:
      "The objects themselves: brass heads, plaques and figures made for the Obas' palace and royal ancestral altars. One of those altars was photographed by Cyril Punch in 1891, six years before the city was taken.",
    evidenceShows:
      "A 2023 geochemical study confirms that the castings are the work of Edo metalsmiths. They made them largely from brass manillas traded by the Portuguese, which were made from Rhineland ores. The metal was imported; the art was not.",
    whatChanged:
      "Museums now describe the objects as 'taken by force' and 'stolen', where the 1900 catalogue said 'brought away'. Since 2022 the Smithsonian, the Horniman Museum and German museums have transferred ownership to Nigeria. In 2023 Nigeria's president recognised the Oba of Benin as owner of the objects.",
    whyItMattered:
      "Calling Benin a 'city of blood' justified the expedition after the event. Crediting the art to Europeans removed its makers from it. Together they turned objects taken from a royal court into evidence that Britain had been right to take them.",
  },
  steps: [
    { event: "okomilo-benin-royal-ancestral-altars", stage: "original_event", note: "The castings stand on the royal ancestral altars of the Obas' palace; Cyril Punch photographs one in 1891." },
    { event: "okomilo-benin-1897-expedition", stage: "removal", note: "A British force takes and burns Benin City and carries off thousands of objects.", patterns: ["objects_taken"] },
    { event: "benin-pitt-rivers-catalogue-1900", stage: "revision", note: "A collector's catalogue: a 'city of blood', and art 'no doubt' owed to the Portuguese.", patterns: ["attributed_to_outsiders", "religion_demonised"] },
    { event: "benin-smithsonian-transfer-2022", stage: "return", note: "The Smithsonian transfers ownership of 29 objects.", patterns: ["objects_taken"] },
    { event: "benin-horniman-transfer-2022", stage: "return", note: "The Horniman transfers 72 objects 'taken by force'.", patterns: ["objects_taken"] },
    { event: "benin-germany-handover-2022", stage: "return", note: "Germany hands over the first objects under a 1,100-object agreement.", patterns: ["objects_taken"] },
    { event: "benin-oba-ownership-gazette-2023", stage: "modern_interpretation", note: "Nigeria recognises the Oba of Benin as owner of the looted objects." },
    { event: "benin-brass-manillas-study-2023", stage: "evidence_discovery", note: "The metal is traced to traded Rhineland brass; the casters were Edo.", patterns: ["archaeology_challenged"] },
  ],
  narratives: [
    {
      key: "pitt-rivers-1900",
      kind: "later_account",
      title: "A 'city of blood', and art owed to the Portuguese",
      summary:
        "The catalogue presents the objects as relics of a city 'saturated with the blood of human sacrifices', found 'buried and covered with blood', about which the people could give no account, and whose art 'no doubt' owed itself to Portuguese influence in the 16th century.",
      author: "Augustus Pitt-Rivers",
      institution: "His private museum at Farnham, Dorset",
      publishedDisplay: "April 1900",
      publishedYear: 1900,
      originalLanguage: "English",
      context: "Written three years after the expedition by a buyer of its loot, for a privately printed catalogue of his own collection.",
      primaryEvidence: "Dutch travel accounts of the 1700s, as he summarised them, and the reports of the expedition. He did no fieldwork in Benin.",
      supportingEvidence: "None for the Portuguese attribution beyond his own 'no doubt'.",
      contradictoryEvidence:
        "The 2023 metal study treats the castings as Edo work throughout. His own text says 'no reliable information' was gathered, because nobody on the expedition asked. His dates for the ambush and the capture of the city are wrong.",
      limitations: "He wrote the account to introduce objects he owned, and it rests on what others reported to him.",
      evidenceClass: "contradicted",
      citations: [{ sourceKey: "rh_bn_pitt_rivers_1900", relation: "supports", reference: "Introduction", note: "His own words, read in the Gutenberg text." }],
    },
    {
      key: "metal-study-2023",
      kind: "academic",
      title: "Rhineland brass, cast by Edo metalsmiths",
      summary:
        "Most of the brass reached Benin as manillas made from Rhineland ores and traded by the Portuguese, and Edo metalsmiths cast it. They knew which manilla types cast best.",
      author: "Tobias B. Skowronek and 13 co-authors",
      institution: "PLOS ONE",
      publishedDisplay: "5 April 2023",
      publishedYear: 2023,
      originalLanguage: "English",
      context: "Archaeometry: tracing where trade metal came from, using samples from shipwrecks and land sites.",
      primaryEvidence: "Trace-element and lead-isotope measurements of 67 manillas, compared with published analyses of Benin castings.",
      supportingEvidence: "Ore-field comparisons pointing to the German Rhineland.",
      contradictoryEvidence: "None found here that credits the art to Europeans.",
      limitations: "It deals with the metal, not the makers' training or style, and says Portuguese manillas were probably not the only source.",
      evidenceClass: "strong_support",
      citations: [{ sourceKey: "rh_bn_skowronek_2023", relation: "supports", note: "Abstract, discussion and the paragraph on Edo metalsmiths." }],
    },
    {
      key: "museums-now",
      kind: "official",
      title: "'Taken by force' and 'stolen': museums return ownership",
      summary:
        "Since 2022 several museums in Britain, the United States and Germany have described the objects as taken by force in 1897 and transferred their ownership to Nigeria. Many objects stay where they are on loan.",
      institution: "Horniman Museum; Smithsonian; German federal government",
      publishedDisplay: "2022",
      publishedYear: 2022,
      originalLanguage: "English; German",
      context: "Returns made after formal requests from Nigeria's National Commission for Museums and Monuments.",
      primaryEvidence: "The institutions' own announcements and the agreements behind them.",
      contradictoryEvidence: "Not every holder has returned objects. The British Museum's position was not read for this collection.",
      limitations: "These are institutions describing their own decisions.",
      evidenceClass: "established_correction",
      citations: [
        { sourceKey: "rh_bn_horniman_2022", relation: "supports", note: "'taken by force from Benin City in 1897'." },
        { sourceKey: "rh_bn_smithsonian_2022", relation: "supports", note: "'British soldiers stole in 1897'." },
        { sourceKey: "rh_bn_artnews_germany_2022", relation: "supports", note: "The German agreement and first handover." },
      ],
    },
  ],
  claims: [
    {
      key: "edo-made",
      statement: "The Benin castings were made by Edo metalsmiths, not under 'European influence'.",
      claimKind: "factual",
      evidenceClass: "established_correction",
      reasoning: "The 2023 study, the most recent laboratory work on the metal, treats the casters as Edo throughout and separates the origin of the metal from the making of the art. No source read here supports the 1900 attribution.",
      contradicting: "Some of the brass came from Europe through trade. That is a fact about the material, not the art.",
      whatWouldChange: "Evidence of European workshops or casters working in Benin.",
      event: "benin-brass-manillas-study-2023",
      citations: [
        { sourceKey: "rh_bn_skowronek_2023", relation: "supports", note: "Calls the Bronzes the work of the Edo people." },
        { sourceKey: "rh_bn_pitt_rivers_1900", relation: "disputes", note: "The 1900 attribution to Portuguese influence, made with no evidence offered." },
      ],
    },
    {
      key: "metal-imported",
      statement: "Much of the brass in the pre-18th-century castings came from Rhineland manillas traded by the Portuguese.",
      claimKind: "factual",
      evidenceClass: "strong_support",
      reasoning: "The trace elements and lead isotopes match closely. The authors stop short of saying these manillas were the only source.",
      whatWouldChange: "Analyses of more castings that point to other ore sources.",
      event: "benin-brass-manillas-study-2023",
      citations: [{ sourceKey: "rh_bn_skowronek_2023", relation: "supports", note: "Main finding." }],
    },
    {
      key: "city-of-blood-framing",
      statement: "The 1900 catalogue framed the objects as relics of a 'city of blood'.",
      claimKind: "documented_intent",
      evidenceClass: "documented_deliberate_revision",
      reasoning: "The words are in the text. The objects are introduced through human sacrifice and bloodshed, and their removal is called being 'brought away'.",
      whatWouldChange: "Nothing about what was written; the words are his.",
      event: "benin-pitt-rivers-catalogue-1900",
      citations: [{ sourceKey: "rh_bn_pitt_rivers_1900", relation: "supports", reference: "Introduction", note: "Quoted from the Gutenberg text." }],
    },
    {
      key: "no-account-asked",
      statement: "The claim that the people could give 'little or no account' of the objects reflects that nobody asked, not that there was nothing to tell.",
      claimKind: "inferred_motive",
      evidenceClass: "plausible_hypothesis",
      reasoning: "Pitt-Rivers himself says the expedition had no one charged with inquiry and so 'no reliable information' was gathered. That the casters' guild could have given an account is inferred; a published source on the guild has not yet been read here.",
      contradicting: "Until an account of the guild in 1897 is read, the second half rests on inference.",
      whatWouldChange: "A published history of the Igun Eronmwon guild in the 1890s.",
      event: "benin-pitt-rivers-catalogue-1900",
      citations: [{ sourceKey: "rh_bn_pitt_rivers_1900", relation: "supports", note: "His admission that no inquiry was made." }],
    },
    {
      key: "most-museum-pieces-1897",
      statement: "The great majority of Benin objects in European and American museums came from the 1897 expedition.",
      claimKind: "observable_outcome",
      evidenceClass: "strong_support",
      reasoning: "Stated by the 2023 study's authors as common ground. The museums returning objects describe the same provenance for their own pieces.",
      whatWouldChange: "Collection-by-collection provenance showing large numbers acquired before 1897.",
      citations: [
        { sourceKey: "rh_bn_skowronek_2023", relation: "supports", note: "'the vast majority … derive from the infamous British expedition of 1897'." },
        { sourceKey: "rh_bn_horniman_2022", relation: "supports", note: "The Horniman's own 72 objects." },
      ],
    },
  ],
  roles: [
    { key: "pitt-rivers-author", actor: "augustus-pitt-rivers", role: "author", event: "benin-pitt-rivers-catalogue-1900", note: "Wrote the 1900 catalogue's introduction.", evidenceClass: "documented_deliberate_revision", citations: [{ sourceKey: "rh_bn_pitt_rivers_1900", relation: "supports", note: "Signed 'A. P. R.', April 1900." }] },
    { key: "pitt-rivers-benefited", actor: "augustus-pitt-rivers", role: "benefited_from", event: "okomilo-benin-1897-expedition", note: "Bought objects taken in 1897 for his own museum. Buying them is not evidence of any part in the expedition.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_bn_pitt_rivers_1900", relation: "supports", note: "The catalogue's title page and introduction." }] },
    { key: "skowronek-corrected", actor: "tobias-skowronek", role: "corrected_by", event: "benin-brass-manillas-study-2023", note: "Led the study that separated the metal's origin from the makers.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_bn_skowronek_2023", relation: "supports", note: "Lead author." }] },
    { key: "smithsonian-returned", actor: "smithsonian-nmafa", role: "returned_by", event: "benin-smithsonian-transfer-2022", note: "Transferred ownership of 29 objects.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_bn_smithsonian_2022", relation: "supports", note: "Report of the ceremony." }] },
    { key: "horniman-returned", actor: "horniman-museum", role: "returned_by", event: "benin-horniman-transfer-2022", note: "Transferred ownership of 72 objects.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_bn_horniman_2022", relation: "supports", note: "The museum's own announcement." }] },
    { key: "germany-returned", actor: "government-of-germany-2022", role: "returned_by", event: "benin-germany-handover-2022", note: "Signed the 2022 agreement and handed over the first objects.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_bn_artnews_germany_2022", relation: "supports", note: "Report of the handover." }] },
    { key: "ncmm-challenged", actor: "ncmm-nigeria", role: "challenged_by", event: "benin-horniman-transfer-2022", note: "Formally requested the objects' return.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_bn_horniman_2022", relation: "supports", note: "Names the Commission's request." }] },
  ],
  depictions: [
    {
      key: "seated-portuguese-met",
      depicts: "A Portuguese man, as an Edo caster made him",
      kind: "ancient_statue",
      imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Figure-_Seated_Portuguese_Male_MET_1991.17.31.jpeg",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Figure-_Seated_Portuguese_Male_MET_1991.17.31.jpeg",
      fileName: "Figure- Seated Portuguese Male MET 1991.17.31.jpeg",
      caption:
        "A small brass figure of a seated Portuguese man, made by Edo casters in the 18th century (Metropolitan Museum of Art, 1991.17.31). It turns the 1900 catalogue around: here the Portuguese are the subject of Benin art, not its authors.",
      credit: "Metropolitan Museum of Art, CC0, via Wikimedia Commons",
      createdDisplay: "18th century",
      createdYear: 1750,
      artist: "Edo brass casters (unnamed)",
      country: "Kingdom of Benin (Nigeria)",
      institution: "Metropolitan Museum of Art, New York (1991.17.31)",
      licence: "CC0",
      material: "Brass",
      colours: "lost",
      timing: "unknown",
      modernInterpretation: false,
      aiInvolved: "no",
      identificationStatus: "secure",
      cautions: ["bronze_patina", "artistic_convention"],
    },
    {
      key: "portuguese-soldier-bm",
      depicts: "A Portuguese soldier, as an Edo caster made him",
      kind: "ancient_statue",
      imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Bronze_Figure_of_Portuguese_Soldier.jpg",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Bronze_Figure_of_Portuguese_Soldier.jpg",
      fileName: "Bronze Figure of Portuguese Soldier.jpg",
      caption:
        "UNVERIFIED — a cast figure of a European soldier in a morion helmet with a gun, photographed in the British Museum in 2012. The photographer dates it to the 15th century; that date, and the museum's catalogue number, have not been checked against the British Museum's records.",
      credit: "Sonia Murillo Perales, CC BY-SA 3.0, via Wikimedia Commons",
      createdDisplay: "date not verified (photographer: 15th century)",
      artist: "Edo brass casters (unnamed)",
      country: "Kingdom of Benin (Nigeria)",
      institution: "British Museum, London (per the photographer)",
      licence: "CC BY-SA 3.0",
      material: "Brass or bronze",
      colours: "lost",
      timing: "unknown",
      modernInterpretation: false,
      aiInvolved: "no",
      identificationStatus: "unverified",
      cautions: ["bronze_patina", "lighting"],
    },
    {
      key: "idia-ai-restored",
      depicts: "Iyoba (queen mother) Idia, in a modern AI-generated restoration",
      kind: "museum_reconstruction",
      imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/AI-Restored_Bronze_Head,_Queen_Idia.png",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:AI-Restored_Bronze_Head,_Queen_Idia.png",
      fileName: "AI-Restored Bronze Head, Queen Idia.png",
      caption:
        "A 2022 artwork, not a photograph of an object: the artist Minne Atairu used DALL·E 2 to generate 'visually plausible restorations' of damage to a Benin head of Queen Idia, here the missing borders of its stand. Shown because the brief asks that generated images are never mistaken for evidence; this one says so.",
      credit: "Minne Atairu, AI-Restored Benin Bronzes (from a Berlin Ethnologisches Museum object), CC BY-SA 4.0, via Wikimedia Commons",
      createdDisplay: "2022",
      createdYear: 2022,
      subjectDisplay: "Idia, queen mother of Oba Esigie, early 16th century",
      subjectYear: 1510,
      artist: "Minne Atairu",
      country: "United States",
      licence: "CC BY-SA 4.0",
      colours: "modern",
      timing: "retrospective",
      modernInterpretation: true,
      aiInvolved: "yes",
      identificationStatus: "secure",
      cautions: ["restoration", "no_likeness"],
    },
  ],
  questions: [
    { key: "who-holds-what", question: "How many Benin objects taken in 1897 are still held outside Nigeria, and by whom?", whyOpen: "Collections are still publishing their provenance research, and the figures vary from source to source.", published: true },
    { key: "guild-history", question: "Read a published history of the Igun Eronmwon brass-casters' guild and its oral account of its origins.", whyOpen: "The Edo account of who made the castings belongs beside the others. Secondary summaries mention an origin around 1280 under Oba Oguola and disagree with each other; no source was read here.", published: false },
    { key: "british-museum", question: "Read and quote the British Museum's current statement on the Benin objects and the British Museum Act 1963.", whyOpen: "The largest holder's own position has to be here, but its pages refused this sandbox.", published: false },
    { key: "read-dalton", question: "Read Read and Dalton, Antiquities from the City of Benin (British Museum, 1899), on where the art came from.", whyOpen: "The museum's own first catalogue may frame the art differently from Pitt-Rivers; it was not read.", published: false },
    { key: "gazette-text", question: "Read the March 2023 gazette itself and settle its date (23 or 28 March).", whyOpen: "Only newspaper accounts of it were read.", published: false },
    { key: "phillips-mission", question: "Add the January 1897 ambush of the Phillips mission as a sourced record.", whyOpen: "It is the event the expedition was said to punish. The only text read here, Pitt-Rivers, gets its date wrong.", published: false },
  ],
};

export const BENIN_1897: HistorySubjectModule = { sources, events, actors, subject };
