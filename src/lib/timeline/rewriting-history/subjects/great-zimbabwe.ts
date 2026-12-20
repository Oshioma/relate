// GREAT ZIMBABWE — the worked example.
//
// The question this subject investigates is not "who built Great Zimbabwe?",
// which archaeology answered more than a century ago, but how a city built by
// African communities came to be credited to foreigners, who kept that
// attribution alive, what it cost the archaeologists who contradicted it, and
// how the correction became the name of a country.
//
// EVERY STEP IS A RECORD AT ITS OWN DATE. The walls (12th–15th centuries), a
// German geologist's notebook (1871), a travel book (1892, preface of 1894), a
// government-sponsored clearance (1902–04), two British Association
// expeditions (1905, 1929), an archaeologist's departure under political
// pressure (1970), a country's name (1980), a World Heritage listing (1986),
// and the return of the stone birds (1981, 2003, 2026).
//
// WHAT IS NOT HERE, AND WHY. The Portuguese reports of the 1500s (Vicente
// Pegado, João de Barros) are the earliest written mentions, but neither text
// was read for this file; they are a research task below, not a record.
// Shona and Karanga oral accounts of the site belong in the indigenous account
// and are likewise a research task until a published source is read.

import type { SeedEvent, SeedSource } from "../../seed-types";
import type { HistorySubjectModule, SeedHistoryActor, SeedHistorySubject } from "../types";
import { commonsPicture, storyTags } from "../shared";
import type { HistoryCategoryKey } from "../taxonomy";

const SLUG = "great-zimbabwe";
const CATEGORIES: HistoryCategoryKey[] = [
  "racial_whitewashing",
  "colonial_revision",
  "archaeological_censorship",
  "appropriation",
  "discoveries_corrections",
  "repatriation",
];
const tags = (...own: string[]) => storyTags(SLUG, CATEGORIES, "great-zimbabwe", ...own);
const PEOPLE_BUILT = ["Shona", "Karanga"];

// ---------------------------------------------------------------------------
// Sources
// ---------------------------------------------------------------------------

const sources: SeedSource[] = [
  {
    key: "rh_gz_bent",
    title: "The Ruined Cities of Mashonaland: being a record of excavation and exploration in 1891 (new edition)",
    author: "J. Theodore Bent",
    publisher: "Longmans, Green and Co.",
    reference: "Preface to the Third Edition, signed 13 Great Cumberland Place, 31 October 1894",
    url: "https://www.gutenberg.org/ebooks/69067",
    sourceType: "primary",
    publishedYear: 1895,
    publishedDisplay: "1892; new edition 1895",
    notes:
      "Bent excavated at Great Zimbabwe in 1891. Cited for his own words in the Preface to the Third Edition (1894), read in the Project Gutenberg text made from the 1895 edition: the builders were 'of a Semitic race and of Arabian origin', and the evidence 'quite excludes the possibility of any negroid race having had more to do with their construction than as the slaves of a race of higher cultivation'. Also cited for his estimate of 'about 2000 B.C.' from the orientation of a temple, which he himself called impossible to measure accurately.",
  },
  {
    key: "rh_gz_mauch",
    title: "The Journals of Carl Mauch: his travels in the Transvaal and Rhodesia, 1869–1872",
    author: "Carl Mauch; E. E. Burke (ed.); F. O. Bernhard (trans.)",
    publisher: "National Archives of Rhodesia, Salisbury",
    sourceType: "historical_document",
    publishedYear: 1969,
    publishedDisplay: "1969 (journals written 1869–1872)",
    notes:
      "Mauch's own journals, transcribed from the manuscripts then at the Linden-Museum, Stuttgart, translated and published in 1969. They contain the first written description of the ruins in their modern form, from his visit of 1871. Cited for the fact and date of the visit; the edition itself was not read for this record, so no words are quoted from it.",
  },
  {
    key: "rh_gz_randall_maciver_gj",
    title: "The Rhodesia Ruins: Their Probable Origin and Significance",
    author: "David Randall-MacIver",
    workTitle: "The Geographical Journal",
    reference: "vol. 27, no. 4 (April 1906), pp. 325–336; discussion pp. 336ff. DOI 10.2307/1776233",
    url: "https://doi.org/10.2307/1776233",
    sourceType: "academic_paper",
    publishedYear: 1906,
    notes:
      "Randall-MacIver's paper to the Royal Geographical Society on his 1905 investigations, made at the request of the British Association and the Rhodes Trustees, the year his book Mediaeval Rhodesia appeared. The printed discussion that follows (DOI 10.2307/1776234) includes R. N. Hall among the speakers. Bibliographic record checked through Crossref; cited for the date and the argument that the ruins were African and medieval.",
  },
  {
    key: "rh_gz_spectator_1929",
    title: "The final verdict on Zimbabwe in Rhodesia is given",
    workTitle: "The Spectator",
    reference: "21 December 1929, p. 20",
    url: "https://archive.spectator.co.uk/article/21st-december-1929/20/the-fmal-verdict-on-zimbabwe-in-rhodesia-is-given-",
    sourceType: "newspaper",
    publishedYear: 1929,
    notes:
      "A contemporary report of Gertrude Caton-Thompson's 1929 excavations for the British Association. Read in excerpt: her excavations show the oldest ruins 'cannot be placed earlier than the tenth century'; every detail, save imported beads, porcelain and the like, is 'typically African Bantu'; and Randall-MacIver had reached the same conclusion in 1905.",
  },
  {
    key: "rh_gz_caton_thompson",
    title: "The Zimbabwe Culture: Ruins and Reactions",
    author: "Gertrude Caton-Thompson",
    publisher: "Clarendon Press, Oxford",
    sourceType: "academic_book",
    publishedYear: 1931,
    notes:
      "The full report of the 1929 British Association excavations (2nd edition, Frank Cass, 1971, with a new introduction by the author). Not read for this record: its conclusion is taken here from the 1929 Spectator report and from later reviews, and is cited as the work in which the conclusion was published.",
  },
  {
    key: "rh_gz_garlake_1982",
    title: "Prehistory and Ideology in Zimbabwe",
    author: "Peter S. Garlake",
    workTitle: "Africa: Journal of the International African Institute",
    reference: "vol. 52, no. 3 (1982), pp. 1–19. DOI 10.2307/1160522",
    url: "https://doi.org/10.2307/1160522",
    sourceType: "academic_paper",
    publishedYear: 1982,
    notes:
      "Garlake's own analysis, written after independence, of how settler politics shaped the interpretation of Great Zimbabwe. Its opening, read here, notes that Zimbabwe adopted the name of the Shona state centred on the city, and that after the British South Africa Company occupied the country in 1890 the monument became the subject of considerable settler polemic. Garlake was a participant, not a bystander: read with that in mind.",
  },
  {
    key: "rh_gz_pikirayi_2012",
    title: "Peter Garlake (1934–2011), Great Zimbabwe and the politics of the past in Zimbabwe",
    author: "Innocent Pikirayi",
    workTitle: "Azania: Archaeological Research in Africa",
    reference: "vol. 47, no. 2 (2012), pp. 223–225. DOI 10.1080/0067270X.2012.682779",
    url: "https://doi.org/10.1080/0067270X.2012.682779",
    sourceType: "academic_paper",
    publishedYear: 2012,
    notes:
      "An obituary by a Zimbabwean archaeologist, read in the University of Pretoria postprint. Cited for: Garlake was Inspector of Monuments from 1964; attributed the monuments to ancestors of the Karanga; this was 'unacceptable to the white settler community in Rhodesia, especially the government of Ian Smith'; Smith 'went on to hire pseudo-archaeologists' to challenge him (naming the works of Bruwer 1965, Gayre 1972 and Mallows 1986); and 'the repressive Ian Smith government forced Garlake into exile in 1970'. An obituary is a tribute as well as a record.",
  },
  {
    key: "rh_gz_standard_2011",
    title: "Obituary: Peter Garlake, 1934–2011",
    workTitle: "The Standard (Zimbabwe)",
    reference: "31 December 2011",
    url: "https://www.thestandard.co.zw/2011/12/31/obituary-peter-garlake-1934-2011",
    sourceType: "newspaper",
    publishedYear: 2011,
    notes:
      "Read in excerpt. Says Garlake resigned as Inspector of Monuments in 1970 when it was demanded, in the Rhodesian Parliament, that he give an 'equal' platform to the 'theory' that Great Zimbabwe was built by 'light skinned people'. It describes a resignation under pressure where Pikirayi describes exile; both are kept.",
  },
  {
    key: "rh_gz_chirikure_2013",
    title: "A Bayesian chronology for Great Zimbabwe: re-threading the sequence of a vandalised monument",
    author: "Shadreck Chirikure, Mark Pollard, Munyaradzi Manyanga, Foreman Bandama",
    workTitle: "Antiquity",
    reference: "vol. 87, no. 337 (2013), pp. 854–872. DOI 10.1017/S0003598X00049516",
    url: "https://doi.org/10.1017/S0003598X00049516",
    sourceType: "academic_paper",
    publishedYear: 2013,
    notes:
      "Combines radiocarbon dates with the limited stratigraphic information that survives and with datable imports. Cited (abstract) for wall construction beginning around the end of the 12th or start of the 13th century AD, peaking in the 14th and 15th, with occupation into at least the 16th and probably the 17th century; and, by its title, for the site having been vandalised.",
  },
  {
    key: "rh_gz_unesco",
    title: "Great Zimbabwe National Monument (World Heritage List no. 364)",
    publisher: "UNESCO World Heritage Centre",
    url: "https://whc.unesco.org/en/list/364/",
    sourceType: "museum",
    publishedYear: 1986,
    notes: "The World Heritage listing, inscribed in 1986. Cited for the date of inscription.",
  },
  {
    key: "rh_gz_sahra_2026",
    title: "Zimbabwe Soapstone Bird",
    publisher: "South African Heritage Resources Agency (SAHRA)",
    url: "https://www.sahra.org.za/?p=14782",
    sourceType: "government",
    publishedYear: 2026,
    notes:
      "SAHRA's own notice: on 14 April 2026 the Minister of Sport, Arts and Culture, Gayton McKenzie, handed over the soapstone bird from the Groote Schuur Estate Collection, with ancestral human remains, at the Iziko South African Museum; President Emmerson Mnangagwa received them at State House, Harare, the next day. South Africa approved the relocation pending legislative processes.",
  },
  {
    key: "rh_gz_bbc_2026",
    title: "Zimbabwe's iconic stone birds were taken by colonialists. Finally, they're all back home",
    workTitle: "BBC News, as republished by The Zimbabwean",
    reference: "18 April 2026",
    url: "https://www.thezimbabwean.co/2026/04/zimbabwes-iconic-stone-birds-were-taken-by-colonialists-finally-theyre-all-back-home/",
    sourceType: "newspaper",
    publishedYear: 2026,
    notes:
      "Cited for: eight birds are known; a hunter came upon them in 1889 and took the 'best specimen', which was sold to Cecil Rhodes; the British South Africa Company commissioned Theodore Bent, who took four birds to a South African museum; South Africa released four birds in 1981 in exchange for an insect collection belonging to Zimbabwe's Natural History Museum; Germany returned a soapstone pedestal fragment in 2003; and the last bird came home in April 2026.",
  },
];

// ---------------------------------------------------------------------------
// The records — each at its own date
// ---------------------------------------------------------------------------

const events: SeedEvent[] = [
  {
    slug: "great-zimbabwe-built-and-occupied",
    title: "Great Zimbabwe is built and lived in",
    summary:
      "African communities ancestral to the Shona build the stone-walled city of Great Zimbabwe in the Zimbabwe plateau, from about the end of the 12th century; building peaks in the 14th and 15th centuries.",
    description:
      "WHAT IT IS. Great Zimbabwe is a city of dry-stone walls, without mortar, on and below a granite hill near modern Masvingo. Its largest building, the Great Enclosure, has an outer wall of about eleven metres at its highest. It was the capital of a state that traded gold and ivory to the Swahili coast and received glass beads and Chinese and Persian ceramics in return.\n\n" +
      "WHEN. A Bayesian analysis of the radiocarbon dates, combined with the stratigraphy that survives and with datable imports, places the start of wall building around the end of the 12th or start of the 13th century AD, a peak in the 14th and 15th, and occupation into at least the 16th century and probably the 17th (Chirikure et al. 2013).\n\n" +
      "WHO. Every excavation since 1905 has found the material culture of the region's own African population and no sign of a foreign builder (Randall-MacIver 1906; Caton-Thompson 1931). The modern country took its name from the city at independence in 1980.\n\n" +
      "WHY THE DATES HAVE COMPETITORS. The claims below include J. Theodore Bent's 1894 orientation estimate of 'about 2000 B.C.' — kept because it is part of the history of how the site was misread, and marked as contradicted.",
    category: "civilisation",
    subcategory: "The Rewriting of History",
    eventType: "archaeological_interpretation",
    tags: tags("shona", "zimbabwe-plateau", "stone-architecture"),
    people: PEOPLE_BUILT,
    civilisations: ["Kingdom of Zimbabwe", "Shona"],
    locationName: "Great Zimbabwe, near Masvingo, Zimbabwe",
    lat: -20.27,
    lng: 30.93,
    identificationStatus: "secure",
    media: [
      commonsPicture({
        fileName: "Great Zimbabwe - aerial view.jpg",
        caption: "Aerial view of Great Zimbabwe, photographed in 2015, with the Great Enclosure's curved outer wall.",
        shows: "site",
        identificationStatus: "secure",
        licence: "CC BY-SA 2.0",
        creator: "Avi Alpert",
        objectDate: "12th–15th centuries (the walls); photograph 2015",
        pixelWidth: 960,
        pixelHeight: 720,
      }),
      commonsPicture({
        fileName: "The Great Zimbabwe, ancient ruins LCCN89714067.jpg",
        caption:
          "A commercial photographic print titled 'The Great Zimbabwe, ancient ruins', made between about 1890 and 1925 (Library of Congress, Frank and Frances Carpenter Collection). The title is the photographer's: the walls are medieval, not ancient.",
        shows: "evidence_photograph",
        identificationStatus: "secure",
        licence: "Public domain (published before 1923; Library of Congress: no known restrictions)",
        creator: "Smart & Copley (copyright holder named on the print)",
        institution: "Library of Congress",
        accessionNumber: "cph.3b43923",
        objectDate: "between 1890 and 1925",
        pixelWidth: 960,
        pixelHeight: 646,
      }),
    ],
    claims: [
      {
        sourceKey: "rh_gz_chirikure_2013",
        startYear: 1180,
        endYear: 1650,
        datePrecision: "century",
        isApproximate: true,
        originalDateText: "wall construction from the end of the 12th or start of the 13th century AD, occupation into at least the 16th and probably the 17th",
        datingMethod: "radiocarbon",
        chronology: "archaeological",
        temporalClaimType: "archaeological_date",
        whatIsDated: "the building and occupation of the stone-walled city",
        evidence:
          "Radiocarbon dates modelled with the limited stratigraphy that survives the early clearances, and with datable imported goods. The range is the paper's summary, rounded to centuries.",
      },
      {
        sourceKey: "rh_gz_spectator_1929",
        citations: [{ sourceKey: "rh_gz_caton_thompson", relation: "supports", note: "The full report of the excavations the Spectator summarised." }],
        startYear: 900,
        endYear: 1600,
        datePrecision: "century",
        isApproximate: true,
        originalDateText: "the oldest ruins 'cannot be placed earlier than the tenth century'; the latest possibly as late as the sixteenth",
        datingMethod: "archaeological",
        chronology: "historical",
        temporalClaimType: "estimated_range",
        whatIsDated: "the building and occupation of the stone-walled city",
        evidence:
          "Caton-Thompson's 1929 dating, before radiocarbon existed, from stratified finds and imported beads and ceramics. It is a lower bound ('not earlier than'), and it agrees in substance with the later radiocarbon chronology.",
      },
      {
        sourceKey: "rh_gz_bent",
        startYear: -1999,
        datePrecision: "millennium",
        isApproximate: true,
        originalDateText: "'I made an attempt, and arrived at about 2000 B.C.'",
        datingMethod: "other",
        chronology: "alternative",
        temporalClaimType: "calculated_date",
        whatIsDated: "the building of a temple at the site, by orientation",
        evidence:
          "Bent's attempt to date a building from the angle of its doorways to the midwinter sunrise. In the same breath he wrote that it is 'really impossible to measure with sufficient accuracy to arrive at anything definite by this method'. Every excavation since has contradicted it; it is kept as part of the history of the misreading.",
      },
    ],
  },
  {
    slug: "great-zimbabwe-mauch-visit-1871",
    title: "Carl Mauch reaches Great Zimbabwe and writes the first description of the ruins",
    summary:
      "In 1871 the German geologist Carl Mauch reaches the ruins and records them in his journals, the first written description of the site in its modern form. He did not believe local people had built them.",
    description:
      "WHAT HAPPENED. Mauch, travelling north of the Limpopo looking for gold and for the biblical land of Ophir, reached the ruins in 1871 and described and sketched them in his journals. His notes survive and were published in English in 1969.\n\n" +
      "THE FIRST FOREIGN ATTRIBUTION OF THE MODERN ERA. Later writers summarise his view as linking the ruins to the Queen of Sheba and Solomon's Ophir. That attribution is reported here as it is reported in the secondary literature: the 1969 edition was not read for this record, and quoting it is a research task.\n\n" +
      "WHAT IT DOES NOT SHOW. A visitor's belief about who built a place is evidence about the visitor. Mauch excavated nothing systematically.",
    category: "history",
    subcategory: "The Rewriting of History",
    eventType: "historical",
    tags: tags("carl-mauch", "ophir"),
    people: ["Carl Mauch"],
    civilisations: ["Shona"],
    locationName: "Great Zimbabwe, near Masvingo, Zimbabwe",
    lat: -20.27,
    lng: 30.93,
    identificationStatus: "secure",
    media: [
      commonsPicture({
        fileName: "Mauch Ruinen.jpg",
        caption:
          "A page of Carl Mauch's own notes with sketches, photographed in 2009 (the Commons file names Mauch as author; the notebook is dated only to the 19th century). Which page and which journal entry it is has not been checked against the 1969 edition.",
        shows: "manuscript",
        identificationStatus: "probable",
        licence: "Public domain (PD-old)",
        creator: "Carl Mauch (notes); photograph 2009",
        objectDate: "19th century (notes); photograph 2009",
        pixelWidth: 500,
        pixelHeight: 606,
      }),
      commonsPicture({
        fileName: "Zimbabwe wooden lintel.jpg",
        caption:
          "A wooden lintel at Great Zimbabwe, photographed in 1983. Wooden lintels like this one figured in early arguments about the builders; which lintel this is, and its relation to any sample Mauch took, have not been checked.",
        shows: "artefact",
        identificationStatus: "secure",
        licence: "Public domain (released by the photographer)",
        creator: "Ulamm (Wikimedia Commons user)",
        objectDate: "photograph 1983",
      }),
    ],
    claims: [
      {
        sourceKey: "rh_gz_mauch",
        startYear: 1871,
        datePrecision: "year",
        isApproximate: false,
        originalDateText: "Mauch's visit to the ruins, 1871",
        datingMethod: "historical_record",
        chronology: "historical",
        whatIsDated: "Mauch's visit and first description",
        evidence: "From the dated journals of his 1869–1872 travels.",
      },
    ],
  },
  {
    slug: "great-zimbabwe-bird-taken-1889",
    title: "The first soapstone bird is taken from Great Zimbabwe and sold to Cecil Rhodes",
    summary:
      "In 1889 a hunter, Willi Posselt, takes the best-preserved of the carved soapstone birds from Great Zimbabwe; it is sold to Cecil Rhodes and kept at his Cape Town house, Groote Schuur.",
    description:
      "WHAT HAPPENED. Eight carved soapstone birds on tall columns are known from Great Zimbabwe. In 1889 a hunter came upon them and chose the 'best specimen', which was later sold to Cecil Rhodes and kept at Groote Schuur, his house in Cape Town. Over the following years further birds were removed: the British South Africa Company commissioned Theodore Bent, who took four to a South African museum (BBC 2026).\n\n" +
      "WHY IT MATTERS TO THE STORY. The birds are the most distinctive sculpture from the site and are now Zimbabwe's national emblem, on its flag and coat of arms. Their removal put the site's most identifiable objects in the hands of the men who were promoting a foreign origin for it.\n\n" +
      "WHAT IT DOES NOT SHOW. Buying an object is not, by itself, evidence of a view about who made it.",
    category: "history",
    subcategory: "The Rewriting of History",
    eventType: "historical",
    tags: tags("zimbabwe-birds", "cecil-rhodes", "willi-posselt"),
    people: ["Willi Posselt", "Cecil Rhodes"],
    civilisations: ["Shona"],
    locationName: "Great Zimbabwe; Groote Schuur, Cape Town",
    identificationStatus: "secure",
    claims: [
      {
        sourceKey: "rh_gz_bbc_2026",
        startYear: 1889,
        datePrecision: "year",
        isApproximate: false,
        originalDateText: "a hunter 'happened upon the birds in 1889' and took the 'best specimen'",
        datingMethod: "historical_record",
        chronology: "historical",
        whatIsDated: "the removal of the first bird",
        evidence: "As reported by the BBC in 2026, at the bird's return.",
      },
    ],
  },
  {
    slug: "great-zimbabwe-bent-arabian-builders",
    title: "Theodore Bent publishes the claim that Great Zimbabwe was built by a 'Semitic race… of Arabian origin'",
    summary:
      "After digging at the site in 1891, J. Theodore Bent publishes The Ruined Cities of Mashonaland (1892). In the preface to the third edition (1894) he writes that the builders were 'of a Semitic race and of Arabian origin' and that Africans could have been involved only 'as the slaves of a race of higher cultivation'.",
    description:
      "WHAT HE WROTE. Bent's book, the most widely read account of the ruins in the 1890s, argued for foreign builders from the start. The preface to its third edition, dated 31 October 1894, puts it in his own words: the evidence 'is, however, very valuable confirmatory evidence when taken with the other points, that the builders were of a Semitic race and of Arabian origin, and quite excludes the possibility of any negroid race having had more to do with their construction than as the slaves of a race of higher cultivation; for it is a well-accepted fact that the negroid brain never could be capable of taking the initiative in work of such intricate nature.'\n\n" +
      "WHAT IT RESTED ON. Not on excavated evidence of foreign builders — there was none — but on comparisons of curves and orientations with South Arabian temples, and on a racial assumption he stated as 'a well-accepted fact'. The 'fact' is the premise, not a finding.\n\n" +
      "WHO PAID. Bent's 1891 expedition was commissioned by the British South Africa Company, which had occupied Mashonaland the year before; Cecil Rhodes, he records, 'also had another excavation done'.",
    category: "history",
    subcategory: "The Rewriting of History",
    eventType: "historical",
    tags: tags("theodore-bent", "foreign-builder-theory", "scientific-racism"),
    people: ["J. Theodore Bent", "Cecil Rhodes", "R. M. W. Swan"],
    civilisations: ["Shona"],
    locationName: "London (published); Great Zimbabwe (excavated)",
    identificationStatus: "secure",
    media: [
      commonsPicture({
        fileName: "Die Gartenlaube (1896) b 0405 1.jpg",
        caption:
          "'Plan of the lower part of the ruin of Zimbabye', an illustration in the German family magazine Die Gartenlaube in 1896 — an example of how the foreign-builder story reached European readers in the years after Bent's book.",
        shows: "historical_document",
        identificationStatus: "secure",
        licence: "Public domain",
        institution: "Die Gartenlaube (Leipzig), 1896, p. 405",
        objectDate: "1896",
        pixelWidth: 850,
        pixelHeight: 977,
      }),
    ],
    claims: [
      {
        sourceKey: "rh_gz_bent",
        startYear: 1892,
        datePrecision: "year",
        isApproximate: false,
        originalDateText: "first edition, November 1892",
        datingMethod: "historical_record",
        chronology: "historical",
        whatIsDated: "first publication of Bent's account",
        evidence: "The bibliographic note in the 1895 edition gives the first edition as November 1892.",
      },
      {
        sourceKey: "rh_gz_bent",
        startYear: 1894,
        startMonth: 10,
        startDay: 31,
        datePrecision: "day",
        isApproximate: false,
        originalDateText: "Preface to the Third Edition, 'October 31, 1894'",
        datingMethod: "historical_record",
        chronology: "historical",
        whatIsDated: "the preface containing the 'Semitic race' passage",
        evidence: "The preface is signed and dated by Bent.",
      },
    ],
  },
  {
    slug: "great-zimbabwe-hall-clearance-1902",
    title: "R. N. Hall clears deposits at Great Zimbabwe and argues for ancient foreign builders",
    summary:
      "Between 1902 and 1904 the journalist Richard Nicklin Hall, appointed curator, clears large quantities of deposit from inside the Great Enclosure while arguing for ancient foreign builders. The clearance destroyed much of the stratigraphy later archaeologists needed.",
    description:
      "WHAT HAPPENED. Hall, a journalist appointed to look after the ruins, removed deposits from within the walls in 1902–04 — the layers in which the site's history was stored — and published Great Zimbabwe (1905) arguing for an ancient, non-African origin. He spoke against Randall-MacIver at the Royal Geographical Society in 1906 (the printed discussion is cited).\n\n" +
      "WHAT IT COST. Archaeologists since have had to date the site from 'limited stratigraphic information' (Chirikure et al. 2013), whose title calls Great Zimbabwe 'a vandalised monument'. That the clearance destroyed evidence is an observable outcome; whether Hall intended to remove evidence of African building is not documented here and is not claimed.\n\n" +
      "TO CHECK. Hall's own 1905 book and the terms of his appointment were not read for this record; they are a research task.",
    category: "archaeology",
    subcategory: "The Rewriting of History",
    eventType: "historical",
    tags: tags("richard-nicklin-hall", "foreign-builder-theory", "destruction-of-evidence"),
    people: ["Richard Nicklin Hall"],
    civilisations: ["Shona"],
    locationName: "Great Zimbabwe, near Masvingo, Zimbabwe",
    identificationStatus: "secure",
    media: [
      commonsPicture({
        fileName: "Huge conical tower now 7 meters shorter destroyed by treasure hunters Great Zimbabwe.jpg",
        caption:
          "The conical tower inside the Great Enclosure, photographed in 2016. The photographer's title says the tower is now '7 meters shorter', 'destroyed by treasure hunters'; that is the photographer's statement and has not been checked here.",
        shows: "site",
        identificationStatus: "secure",
        licence: "CC BY 2.0",
        creator: "amanderson2 (Flickr)",
        objectDate: "photograph 2016",
      }),
    ],
    claims: [
      {
        sourceKey: "rh_gz_chirikure_2013",
        startYear: 1902,
        endYear: 1904,
        datePrecision: "year",
        isApproximate: false,
        originalDateText: "Hall's clearance work, 1902–1904",
        datingMethod: "historical_record",
        chronology: "historical",
        whatIsDated: "Hall's clearance of deposits",
        evidence:
          "The years of Hall's work at the site as given in the title of his 1905 book. Chirikure et al. are cited for its consequence for the stratigraphy, not for the dates.",
      },
    ],
  },
  {
    slug: "great-zimbabwe-randall-maciver-1905",
    title: "David Randall-MacIver concludes Great Zimbabwe is African and medieval",
    summary:
      "Excavating in 1905 at the request of the British Association and the Rhodes Trustees, the archaeologist David Randall-MacIver finds nothing of foreign origin in the building and concludes the ruins are African and medieval. He publishes Mediaeval Rhodesia (1906).",
    description:
      "WHAT HE FOUND. Randall-MacIver, trained in Egypt under Flinders Petrie, dug at Great Zimbabwe and other stone sites in 1905. He found the material culture of the region's own people and no artefacts of foreign manufacture other than traded goods, and argued the buildings were African and dated to the medieval period, not antiquity. He presented the argument to the Royal Geographical Society in April 1906, with Hall among the speakers in the discussion.\n\n" +
      "WHY IT DID NOT END THE ARGUMENT. The conclusion was published in a learned journal and a book; the foreign-builder story continued in popular writing and settler politics for another seventy years.",
    category: "archaeology",
    subcategory: "The Rewriting of History",
    eventType: "archaeological_interpretation",
    tags: tags("randall-maciver", "british-association"),
    people: ["David Randall-MacIver", "Richard Nicklin Hall"],
    civilisations: ["Shona"],
    locationName: "Great Zimbabwe, near Masvingo, Zimbabwe",
    identificationStatus: "secure",
    media: [
      commonsPicture({
        fileName: "Exterior of great enclosure,G.Zimbabwe.JPG",
        caption: "The south-east wall of the Great Enclosure, photographed by David Randall-MacIver for Mediaeval Rhodesia (1906).",
        shows: "evidence_photograph",
        identificationStatus: "secure",
        licence: "Public domain (PD-old)",
        creator: "David Randall-MacIver",
        objectDate: "1905–1906",
      }),
    ],
    claims: [
      {
        sourceKey: "rh_gz_randall_maciver_gj",
        startYear: 1905,
        datePrecision: "year",
        isApproximate: false,
        originalDateText: "investigations undertaken in 1905",
        datingMethod: "historical_record",
        chronology: "historical",
        whatIsDated: "Randall-MacIver's excavations",
        evidence: "The year of the fieldwork reported to the Royal Geographical Society in April 1906.",
      },
    ],
  },
  {
    slug: "great-zimbabwe-caton-thompson-1929",
    title: "Gertrude Caton-Thompson's excavations confirm African builders",
    summary:
      "In 1929 the British Association sends the archaeologist Gertrude Caton-Thompson to Great Zimbabwe. Her stratified excavations date the site to no earlier than the tenth century and find every detail, apart from traded imports, 'typically African Bantu'. She publishes The Zimbabwe Culture (1931).",
    description:
      "WHAT SHE DID. Caton-Thompson dug where earlier clearances had left deposits intact, recording the layers and what lay in them. Her conclusion, reported at the time, was that the oldest ruins 'cannot be placed earlier than the tenth century' and that every detail, save imported beads, porcelain and the like, was 'typically African Bantu' — the same conclusion Randall-MacIver had reached in 1905 (Spectator, 21 December 1929).\n\n" +
      "HOW SHE DESCRIBED THE BUILDERS. Accepting African authorship did not make her view free of the prejudices of her time; later scholars quote her characterising the site as the product of an 'infantile mind'. That phrase was not read in her book for this record and is not quoted as hers here — it is a research task.\n\n" +
      "WHY IT DID NOT END THE ARGUMENT. Settler writers rejected the finding; it remained politically unwelcome in Rhodesia.",
    category: "archaeology",
    subcategory: "The Rewriting of History",
    eventType: "archaeological_interpretation",
    tags: tags("caton-thompson", "british-association"),
    people: ["Gertrude Caton-Thompson"],
    civilisations: ["Shona"],
    locationName: "Great Zimbabwe, near Masvingo, Zimbabwe",
    identificationStatus: "secure",
    claims: [
      {
        sourceKey: "rh_gz_spectator_1929",
        citations: [{ sourceKey: "rh_gz_caton_thompson", relation: "supports", note: "The full report, 1931." }],
        startYear: 1929,
        datePrecision: "year",
        isApproximate: false,
        originalDateText: "excavations of 1929, reported December 1929",
        datingMethod: "historical_record",
        chronology: "historical",
        whatIsDated: "Caton-Thompson's excavations and their announced conclusion",
        evidence: "Reported in the press the same year; published in full in 1931.",
      },
    ],
  },
  {
    slug: "great-zimbabwe-garlake-leaves-1970",
    title: "Peter Garlake leaves Rhodesia under political pressure over who built Great Zimbabwe",
    summary:
      "In 1970 Peter Garlake, Rhodesia's Inspector of Monuments, who attributed Great Zimbabwe to ancestors of the Karanga, leaves his post and the country. Accounts differ on the wording — 'forced into exile' (Pikirayi) or 'resigned' when Parliament demanded equal time for the 'light skinned people' theory (The Standard).",
    description:
      "WHAT HAPPENED. Garlake was Inspector of Monuments from 1964 and excavated at Great Zimbabwe. His conclusion that the monuments were built by ancestors of the Karanga was, in Innocent Pikirayi's words, 'unacceptable to the white settler community in Rhodesia, especially the government of Ian Smith', which had declared independence from Britain in 1965. Pikirayi writes that Smith 'went on to hire pseudo-archaeologists' to challenge Garlake's conclusions and that the government 'forced Garlake into exile in 1970'.\n\n" +
      "A DIFFERENT WORDING. The Standard's obituary says Garlake resigned in 1970 when it was demanded in the Rhodesian Parliament that he give an 'equal' platform to the 'theory' that the city was built by 'light skinned people'. Both accounts agree on the pressure; they differ on whether to call the departure a resignation or an exile. Both are kept, and the government's own records were not consulted.\n\n" +
      "AFTERWARDS. Garlake worked at the University of Ife (1971–73) and University College London, and returned to Zimbabwe in 1981. His Great Zimbabwe (1973) remains the core reference on the site.",
    category: "history",
    subcategory: "The Rewriting of History",
    eventType: "historical",
    tags: tags("peter-garlake", "rhodesia", "ian-smith", "censorship"),
    people: ["Peter Garlake", "Ian Smith"],
    civilisations: ["Rhodesia"],
    locationName: "Salisbury (Harare), Rhodesia",
    identificationStatus: "secure",
    claims: [
      {
        sourceKey: "rh_gz_pikirayi_2012",
        citations: [
          { sourceKey: "rh_gz_standard_2011", relation: "supports", note: "Gives the same year, describing a resignation under parliamentary pressure." },
        ],
        startYear: 1970,
        datePrecision: "year",
        isApproximate: false,
        originalDateText: "'forced Garlake into exile in 1970'",
        datingMethod: "historical_record",
        chronology: "historical",
        whatIsDated: "Garlake's departure",
        evidence: "Both obituaries give 1970.",
      },
    ],
  },
  {
    slug: "zimbabwe-named-after-great-zimbabwe-1980",
    title: "Zimbabwe becomes independent under the name of the medieval city",
    summary:
      "On 18 April 1980 Rhodesia becomes independent as Zimbabwe, taking the name of the Shona state centred on Great Zimbabwe; the soapstone bird becomes a national emblem.",
    description:
      "WHAT HAPPENED. At independence the new state took the name of the medieval city whose African authorship the settler state had resisted. Peter Garlake opened his 1982 article with exactly that point: Zimbabwe 'has adopted the name of the Shona state, centred on the city of Great Zimbabwe'.\n\n" +
      "A CAUTION AGAINST A NEW MYTH. Garlake's article also warns that the past can be bent in a new direction once the politics change; a nationalist history is still a history to be checked against the evidence.",
    category: "history",
    subcategory: "The Rewriting of History",
    eventType: "historical",
    tags: tags("independence", "national-symbols"),
    people: [],
    civilisations: ["Zimbabwe"],
    locationName: "Zimbabwe",
    identificationStatus: "secure",
    claims: [
      {
        sourceKey: "rh_gz_garlake_1982",
        startYear: 1980,
        startMonth: 4,
        startDay: 18,
        datePrecision: "day",
        isApproximate: false,
        originalDateText: "independence, 18 April 1980",
        datingMethod: "historical_record",
        chronology: "historical",
        whatIsDated: "independence and the adoption of the name Zimbabwe",
        evidence: "The date of independence; Garlake (1982) is cited for the name being taken from the Shona state of Great Zimbabwe.",
      },
    ],
  },
  {
    slug: "great-zimbabwe-world-heritage-1986",
    title: "Great Zimbabwe is inscribed on the World Heritage List",
    summary: "In 1986 UNESCO inscribes Great Zimbabwe National Monument on the World Heritage List.",
    description:
      "WHAT HAPPENED. The listing put the site's African history in an international register. An institution's recognition is not itself evidence for who built the city — that rests on the excavations — but it marks the point at which the correction was officially accepted far beyond Zimbabwe.",
    category: "culture",
    subcategory: "The Rewriting of History",
    eventType: "historical",
    tags: tags("unesco", "world-heritage"),
    people: [],
    civilisations: ["Zimbabwe"],
    locationName: "Great Zimbabwe, near Masvingo, Zimbabwe",
    identificationStatus: "secure",
    claims: [
      {
        sourceKey: "rh_gz_unesco",
        startYear: 1986,
        datePrecision: "year",
        isApproximate: false,
        originalDateText: "inscribed 1986",
        datingMethod: "historical_record",
        chronology: "historical",
        whatIsDated: "World Heritage inscription",
        evidence: "The year of inscription as given by the World Heritage Centre.",
      },
    ],
  },
  {
    slug: "great-zimbabwe-birds-returned",
    title: "The soapstone birds come home: 1981, 2003 and 2026",
    summary:
      "South Africa returns four birds in 1981 in exchange for an insect collection; Germany returns a pedestal fragment in 2003; and on 14 April 2026 the last bird, Rhodes's bird from Groote Schuur, is handed over and arrives in Harare the next day.",
    description:
      "1981. The year after independence, South Africa agreed to release the four birds held in a South African museum, in exchange for a large collection of bees, wasps and ants belonging to Zimbabwe's Natural History Museum (BBC 2026).\n\n" +
      "2003. Germany returned a soapstone pedestal fragment that had been taken by a missionary and sold to Berlin's Ethnological Museum, which President Mugabe described as having spent almost a hundred years in exile.\n\n" +
      "2026. On 14 April 2026 South Africa's Minister of Sport, Arts and Culture, Gayton McKenzie, handed over the bird from the Groote Schuur Estate Collection, with ancestral human remains, at the Iziko South African Museum; President Emmerson Mnangagwa received them at State House, Harare, the next day (SAHRA). The relocation was approved pending legislative processes.",
    category: "culture",
    subcategory: "The Rewriting of History",
    eventType: "historical",
    tags: tags("zimbabwe-birds", "repatriation", "groote-schuur"),
    people: ["Gayton McKenzie", "Emmerson Mnangagwa", "Robert Mugabe"],
    civilisations: ["Zimbabwe"],
    locationName: "Cape Town; Harare",
    identificationStatus: "secure",
    claims: [
      {
        sourceKey: "rh_gz_bbc_2026",
        startYear: 1981,
        datePrecision: "year",
        isApproximate: false,
        originalDateText: "South Africa released four birds in 1981",
        datingMethod: "historical_record",
        chronology: "historical",
        whatIsDated: "the first return",
        evidence: "As reported by the BBC in 2026.",
      },
      {
        sourceKey: "rh_gz_bbc_2026",
        startYear: 2003,
        datePrecision: "year",
        isApproximate: false,
        originalDateText: "Germany returned the soapstone pedestal in 2003",
        datingMethod: "historical_record",
        chronology: "historical",
        whatIsDated: "the return of the pedestal fragment from Berlin",
        evidence: "As reported by the BBC in 2026.",
      },
      {
        sourceKey: "rh_gz_sahra_2026",
        citations: [{ sourceKey: "rh_gz_bbc_2026", relation: "supports", note: "Reports the same return, 'after 137 years away'." }],
        startYear: 2026,
        startMonth: 4,
        startDay: 14,
        datePrecision: "day",
        isApproximate: false,
        originalDateText: "handed over on 14 April 2026",
        datingMethod: "historical_record",
        chronology: "historical",
        whatIsDated: "the return of the Groote Schuur bird",
        evidence: "SAHRA's own notice of the ceremony.",
      },
    ],
  },
  {
    slug: "great-zimbabwe-bayesian-chronology-2013",
    title: "A new chronology re-threads the history of a 'vandalised monument'",
    summary:
      "In 2013 Shadreck Chirikure and colleagues publish a Bayesian chronology of Great Zimbabwe, working around the stratigraphy lost to early clearances, and date wall building from about 1200 to its 14th–15th-century peak.",
    description:
      "WHAT IT IS. Zimbabwean and British archaeologists modelled the site's radiocarbon dates with what stratigraphy survives and with datable imports. The result refines, rather than overturns, the 1905 and 1929 conclusions: an African city built from around 1200, at its height in the 14th and 15th centuries, lived in into the 16th or 17th.\n\n" +
      "WHY IT BELONGS IN THIS STORY. Its subtitle — 're-threading the sequence of a vandalised monument' — is a modern archaeologist's verdict on what the clearances of the colonial period did to the evidence.",
    category: "archaeology",
    subcategory: "The Rewriting of History",
    eventType: "archaeological_interpretation",
    tags: tags("chirikure", "radiocarbon"),
    people: ["Shadreck Chirikure", "Mark Pollard", "Munyaradzi Manyanga", "Foreman Bandama"],
    civilisations: ["Shona"],
    locationName: "Great Zimbabwe, near Masvingo, Zimbabwe",
    identificationStatus: "secure",
    claims: [
      {
        sourceKey: "rh_gz_chirikure_2013",
        startYear: 2013,
        datePrecision: "year",
        isApproximate: false,
        originalDateText: "Antiquity 87 (2013)",
        datingMethod: "historical_record",
        chronology: "historical",
        whatIsDated: "publication of the chronology",
        evidence: "Publication year.",
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Who changed history
// ---------------------------------------------------------------------------

const actors: SeedHistoryActor[] = [
  { slug: "theodore-bent", name: "J. Theodore Bent", actorType: "archaeologist", activeDisplay: "1852–1897", country: "United Kingdom", description: "British traveller and antiquarian who excavated at Great Zimbabwe in 1891 for the British South Africa Company and argued for Arabian builders." },
  { slug: "british-south-africa-company", name: "British South Africa Company", actorType: "company", activeDisplay: "chartered 1889", country: "United Kingdom / southern Africa", description: "Cecil Rhodes's chartered company, which occupied Mashonaland in 1890 and administered Southern Rhodesia until 1923." },
  { slug: "cecil-rhodes", name: "Cecil Rhodes", actorType: "person", activeDisplay: "1853–1902", country: "United Kingdom / Cape Colony", description: "Founder of the British South Africa Company and Prime Minister of the Cape Colony; bought the first soapstone bird taken from Great Zimbabwe." },
  { slug: "carl-mauch", name: "Carl Mauch", actorType: "person", activeDisplay: "1837–1875", country: "Germany", description: "German geologist and explorer who wrote the first description of the ruins in 1871." },
  { slug: "willi-posselt", name: "Willi Posselt", actorType: "person", activeDisplay: "fl. 1889", description: "Hunter who removed the first soapstone bird from Great Zimbabwe in 1889." },
  { slug: "richard-nicklin-hall", name: "Richard Nicklin Hall", actorType: "historian", activeDisplay: "1853–1914", country: "Rhodesia", description: "Journalist appointed to the ruins in 1902; cleared deposits and argued for ancient foreign builders." },
  { slug: "david-randall-maciver", name: "David Randall-MacIver", actorType: "archaeologist", activeDisplay: "1873–1945", country: "United Kingdom", description: "Archaeologist whose 1905 excavations concluded the ruins were African and medieval." },
  { slug: "british-association", name: "British Association for the Advancement of Science", actorType: "learned_society", activeDisplay: "founded 1831", country: "United Kingdom", description: "Requested the 1905 and 1929 investigations of the ruins." },
  { slug: "gertrude-caton-thompson", name: "Gertrude Caton-Thompson", actorType: "archaeologist", activeDisplay: "1888–1985", country: "United Kingdom", description: "Archaeologist whose 1929 stratified excavations confirmed African builders and a medieval date." },
  { slug: "peter-garlake", name: "Peter Garlake", actorType: "archaeologist", activeDisplay: "1934–2011", country: "Rhodesia / Zimbabwe / United Kingdom", description: "Inspector of Monuments in Rhodesia 1964–1970; attributed the monuments to ancestors of the Karanga and left the country in 1970 under political pressure." },
  { slug: "rhodesian-front-government", name: "Government of Rhodesia under Ian Smith", actorType: "government", activeDisplay: "1964–1979", country: "Rhodesia", description: "The settler government that declared independence from Britain in 1965." },
  { slug: "innocent-pikirayi", name: "Innocent Pikirayi", actorType: "researcher", country: "Zimbabwe / South Africa", description: "Zimbabwean archaeologist, author of The Zimbabwe Culture (2001) and Garlake's obituary." },
  { slug: "shadreck-chirikure", name: "Shadreck Chirikure", actorType: "archaeologist", country: "Zimbabwe", description: "Zimbabwean archaeologist, lead author of the 2013 Bayesian chronology of Great Zimbabwe." },
  { slug: "south-african-government-2026", name: "Government of South Africa (Department of Sport, Arts and Culture)", actorType: "government", country: "South Africa", description: "Handed over the Groote Schuur bird in April 2026." },
];

// ---------------------------------------------------------------------------
// The story
// ---------------------------------------------------------------------------

const subject: SeedHistorySubject = {
  slug: SLUG,
  title: "Great Zimbabwe and the denial of African authorship",
  summary:
    "A medieval African city whose builders were, for most of a century, credited to Arabians, Phoenicians and other outsiders — by travellers, a chartered company's commissioned excavator, a curator who cleared away its layers, and a settler government that pressed its own archaeologists. Archaeology corrected the record in 1905 and again in 1929; the correction became politically safe only with independence in 1980.",
  region: "Southern Africa",
  civilisations: ["Shona", "Karanga", "Kingdom of Zimbabwe", "Rhodesia", "Zimbabwe"],
  categories: CATEGORIES,
  patterns: ["attributed_to_outsiders", "archaeology_challenged", "objects_taken", "renamed_peoples"],
  heroImage: {
    url: "https://commons.wikimedia.org/wiki/Special:FilePath/Great_Zimbabwe_-_aerial_view.jpg?width=1600",
    caption: "Great Zimbabwe from the air, 2015.",
    credit: "Avi Alpert, CC BY-SA 2.0, via Wikimedia Commons",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Great_Zimbabwe_-_aerial_view.jpg",
  },
  taught: {
    taught:
      "The most widely read book on the ruins in the 1890s told its readers that the builders were 'of a Semitic race and of Arabian origin', and that Africans could have taken part only 'as the slaves of a race of higher cultivation'.",
    sourceKey: "rh_gz_bent",
    earliestRecords:
      "The first written description of the ruins in their modern form is Carl Mauch's journal of 1871 — a visitor's account, not evidence of who built them. Earlier Portuguese reports of the 1500s exist but have not yet been read for this collection.",
    evidenceShows:
      "Every excavation since 1905 has found the material culture of the region's own African people, and radiocarbon dating places the building of the walls from about 1200, at its height in the 14th and 15th centuries.",
    whatChanged:
      "Randall-MacIver (1905) and Caton-Thompson (1929) corrected the record in learned publications, but the foreign-builder story survived in popular writing and settler politics until the 1970s. In 1980 the country itself took the city's name.",
    whyItMattered:
      "A city built by Africans contradicted the claim, used to justify colonial rule, that Africans had no history of building states. Bent stated the racial premise openly; Garlake and Pikirayi describe a settler government in the 1960s and 1970s that found African authorship politically unacceptable.",
  },
  steps: [
    { event: "great-zimbabwe-built-and-occupied", stage: "original_event", note: "The walls are built from about 1200 by the region's own people." },
    { event: "great-zimbabwe-mauch-visit-1871", stage: "first_account", note: "The first written description of the ruins in their modern form — and a foreign attribution.", patterns: ["attributed_to_outsiders"] },
    { event: "great-zimbabwe-bird-taken-1889", stage: "removal", note: "The best-preserved soapstone bird is taken and sold to Cecil Rhodes.", patterns: ["objects_taken"] },
    { event: "great-zimbabwe-bent-arabian-builders", stage: "revision", note: "A company-commissioned excavator publishes 'a Semitic race… of Arabian origin'.", patterns: ["attributed_to_outsiders"] },
    { event: "great-zimbabwe-hall-clearance-1902", stage: "revision", note: "The curator clears the layers that held the site's history, arguing for ancient foreigners.", patterns: ["attributed_to_outsiders", "records_removed"] },
    { event: "great-zimbabwe-randall-maciver-1905", stage: "evidence_discovery", note: "Excavation finds the builders were African and the walls medieval.", patterns: ["archaeology_challenged"] },
    { event: "great-zimbabwe-caton-thompson-1929", stage: "correction", note: "Stratified excavation confirms it: 'typically African Bantu'.", patterns: ["archaeology_challenged"] },
    { event: "great-zimbabwe-garlake-leaves-1970", stage: "suppression", note: "The Inspector of Monuments who said so leaves the country under political pressure." },
    { event: "zimbabwe-named-after-great-zimbabwe-1980", stage: "publication", note: "Independence: the country takes the city's name.", patterns: ["renamed_peoples"] },
    { event: "great-zimbabwe-birds-returned", stage: "return", note: "Four birds return in 1981, a pedestal in 2003, the last bird in 2026.", patterns: ["objects_taken"] },
    { event: "great-zimbabwe-world-heritage-1986", stage: "modern_interpretation", note: "International recognition of the site as African heritage." },
    { event: "great-zimbabwe-bayesian-chronology-2013", stage: "modern_interpretation", note: "A modern chronology works around the evidence the clearances destroyed." },
  ],
  narratives: [
    {
      key: "bent-1894",
      kind: "later_account",
      title: "Builders 'of a Semitic race and of Arabian origin'",
      summary:
        "Bent argued that the curves and orientations of the walls matched South Arabian temples, and that the builders were Arabians — Phoenician, Sabaean or Minaean — with Africans involved, if at all, as slaves.",
      author: "J. Theodore Bent",
      institution: "Commissioned by the British South Africa Company",
      publishedDisplay: "1892; preface to the third edition 31 October 1894",
      publishedYear: 1894,
      originalLanguage: "English",
      context:
        "Written two years after the British South Africa Company occupied Mashonaland, by the excavator the Company commissioned, for a British readership.",
      primaryEvidence: "Measurements of wall curves and doorway orientations; comparison with descriptions of South Arabian buildings.",
      supportingEvidence: "None from excavation: no object of Arabian manufacture dating to the building of the walls was found.",
      contradictoryEvidence:
        "Every later excavation (1905, 1929, and since) found African material culture throughout and dated the walls from about 1200 AD — three thousand years after Bent's orientation date.",
      limitations: "Rests on a racial premise Bent stated as 'a well-accepted fact'; he admitted his astronomical method could not measure accurately.",
      evidenceClass: "contradicted",
      citations: [{ sourceKey: "rh_gz_bent", relation: "supports", reference: "Preface to the Third Edition (1894)", note: "His own words." }],
    },
    {
      key: "rhodesian-state",
      kind: "official",
      title: "The settler government's position (1960s–1970s)",
      summary:
        "Under Ian Smith, African authorship of Great Zimbabwe was treated as politically unacceptable; the government is described as backing writers who challenged it and as pressing for 'equal' treatment of the theory that it was built by 'light skinned people'.",
      institution: "Government of Rhodesia under Ian Smith",
      publishedDisplay: "1965–1979",
      originalLanguage: "English",
      context: "A settler government that had declared independence from Britain in 1965, facing an African nationalist movement that used Great Zimbabwe as a symbol.",
      primaryEvidence: "Not consulted here. The accounts come from archaeologists who worked under it (Garlake) or wrote about it later (Pikirayi), and a newspaper obituary.",
      supportingEvidence: "Garlake 1982; Pikirayi 2012; The Standard 2011.",
      contradictoryEvidence: "No account defending the government's conduct was found in this research; that absence is not evidence of anything.",
      limitations: "Built from accounts by those it affected; government records were not consulted.",
      evidenceClass: "strong_support",
      citations: [
        { sourceKey: "rh_gz_pikirayi_2012", relation: "supports", note: "'unacceptable to the white settler community… especially the government of Ian Smith'." },
        { sourceKey: "rh_gz_standard_2011", relation: "supports", note: "The parliamentary demand for an 'equal' platform." },
        { sourceKey: "rh_gz_garlake_1982", relation: "supports", note: "Garlake's own analysis of settler polemic over the monument." },
      ],
    },
    {
      key: "archaeology-1905-1929",
      kind: "academic",
      title: "African and medieval (1905, 1929)",
      summary:
        "Two British Association expeditions concluded that the builders were the region's own African population and that the walls were medieval, not ancient.",
      author: "David Randall-MacIver; Gertrude Caton-Thompson",
      institution: "British Association for the Advancement of Science",
      publishedDisplay: "1906; 1931",
      publishedYear: 1906,
      originalLanguage: "English",
      context: "Commissioned by a British learned society (and, in 1905, the Rhodes Trustees) to settle a public controversy.",
      primaryEvidence: "Excavated artefacts and stratigraphy; the absence of any foreign-made object other than traded goods.",
      supportingEvidence: "Later radiocarbon dating (Chirikure et al. 2013).",
      contradictoryEvidence: "None from excavation. Settler writers rejected the conclusion without new evidence.",
      limitations: "Neither excavator was free of the racial attitudes of their time; Caton-Thompson's language about the builders is criticised by later scholars.",
      evidenceClass: "established_correction",
      citations: [
        { sourceKey: "rh_gz_randall_maciver_gj", relation: "supports", note: "The 1906 paper." },
        { sourceKey: "rh_gz_spectator_1929", relation: "supports", note: "Contemporary report of Caton-Thompson's conclusion." },
        { sourceKey: "rh_gz_caton_thompson", relation: "supports", note: "The full report." },
      ],
    },
    {
      key: "chronology-2013",
      kind: "archaeological",
      title: "What excavation and dating show today",
      summary:
        "Wall building began around the end of the 12th or start of the 13th century AD, peaked in the 14th and 15th, and the city was lived in into the 16th and probably the 17th century.",
      author: "Shadreck Chirikure, Mark Pollard, Munyaradzi Manyanga, Foreman Bandama",
      institution: "Universities of Cape Town, Oxford, Zimbabwe",
      publishedDisplay: "2013",
      publishedYear: 2013,
      originalLanguage: "English",
      context: "Written by Zimbabwean and British archaeologists after independence, using methods unavailable in 1905 or 1929.",
      primaryEvidence: "Radiocarbon dates, surviving stratigraphy, datable imports.",
      supportingEvidence: "Consistent with the 1905 and 1929 conclusions.",
      contradictoryEvidence: "None that supports a foreign builder.",
      limitations: "The early clearances removed much of the stratigraphy, so the model rests on 'limited stratigraphic information'.",
      evidenceClass: "strong_support",
      citations: [{ sourceKey: "rh_gz_chirikure_2013", relation: "supports", note: "Abstract: the Bayesian chronology and its limits." }],
    },
    {
      key: "foreign-builder-revivals",
      kind: "alternative",
      title: "Later foreign-builder theories (1965–1986)",
      summary:
        "Writers in the 1960s–80s — Bruwer (1965), Gayre (1972), Mallows (1986), and Hromnik (1981), who argued for a Dravidian presence — revived non-African origins for the stone buildings.",
      publishedDisplay: "1965–1986",
      originalLanguage: "English",
      context: "Pikirayi says these works 'must be read in this context' — that of a settler government that wanted the monuments to be the work of 'a mysterious, alien civilisation'.",
      primaryEvidence: "None from excavation was found in this research.",
      supportingEvidence: "—",
      contradictoryEvidence: "The excavated material culture and the radiocarbon chronology.",
      limitations:
        "The works themselves were not read for this record; they are described from Pikirayi's account. Assessed against the same evidence as the academic reading, they are contradicted by it — not dismissed because they are alternative.",
      evidenceClass: "contradicted",
      citations: [{ sourceKey: "rh_gz_pikirayi_2012", relation: "context", note: "Names these works and places them in political context." }],
    },
  ],
  claims: [
    {
      key: "builders-african",
      statement: "Great Zimbabwe was built by African communities ancestral to the Shona.",
      claimKind: "factual",
      evidenceClass: "established_correction",
      reasoning:
        "Independent excavations in 1905, 1929 and since find the region's own material culture throughout and no evidence of foreign builders; radiocarbon dating agrees.",
      contradicting: "None from excavated evidence. Foreign-builder arguments rest on comparisons of architecture and on racial premises, not on finds.",
      whatWouldChange: "Excavated evidence of a non-African building population contemporary with the walls.",
      event: "great-zimbabwe-built-and-occupied",
      citations: [
        { sourceKey: "rh_gz_randall_maciver_gj", relation: "supports", note: "1905 excavations." },
        { sourceKey: "rh_gz_spectator_1929", relation: "supports", note: "1929 excavations." },
        { sourceKey: "rh_gz_chirikure_2013", relation: "supports", note: "Radiocarbon chronology." },
      ],
    },
    {
      key: "bent-racial-premise",
      statement: "Bent's attribution to Arabian builders rested on an explicitly racial premise, not on excavated evidence.",
      claimKind: "documented_intent",
      evidenceClass: "strong_support",
      reasoning:
        "Bent states the premise himself — 'it is a well-accepted fact that the negroid brain never could be capable of taking the initiative in work of such intricate nature' — in the same passage as his conclusion.",
      whatWouldChange: "Nothing about what he wrote; the words are his.",
      event: "great-zimbabwe-bent-arabian-builders",
      citations: [{ sourceKey: "rh_gz_bent", relation: "supports", reference: "Preface to the Third Edition", note: "Quoted from the 1895 edition." }],
    },
    {
      key: "hall-destroyed-stratigraphy",
      statement: "Early 20th-century clearances removed much of the stratigraphy needed to date the site.",
      claimKind: "observable_outcome",
      evidenceClass: "strong_support",
      reasoning: "Modern dating has to rely on 'limited stratigraphic information', and its authors call the site 'a vandalised monument'.",
      contradicting: "Whether the clearances were intended to remove evidence of African building is NOT established here and is not claimed.",
      whatWouldChange: "Records showing the clearance left the key deposits intact.",
      event: "great-zimbabwe-hall-clearance-1902",
      citations: [{ sourceKey: "rh_gz_chirikure_2013", relation: "supports", note: "Title and abstract." }],
    },
    {
      key: "smith-government-pressure",
      statement: "The Rhodesian government under Ian Smith pressed against the conclusion that Africans built Great Zimbabwe.",
      claimKind: "documented_intent",
      evidenceClass: "strong_support",
      reasoning:
        "Pikirayi's obituary and The Standard independently describe the pressure, including a demand in Parliament for an 'equal' platform for the 'light skinned people' theory; Garlake's own 1982 article analyses it.",
      contradicting: "The accounts come from archaeologists and a newspaper, not from government records, which were not consulted.",
      whatWouldChange: "Government or parliamentary records showing a different position.",
      event: "great-zimbabwe-garlake-leaves-1970",
      citations: [
        { sourceKey: "rh_gz_pikirayi_2012", relation: "supports", note: "Obituary describing the government pressure on Garlake." },
        { sourceKey: "rh_gz_standard_2011", relation: "supports", note: "Reports the demand in Parliament for an 'equal' platform." },
        { sourceKey: "rh_gz_garlake_1982", relation: "supports", note: "Garlake's own analysis of the politics of the site." },
      ],
    },
    {
      key: "garlake-exiled-or-resigned",
      statement: "Garlake was forced into exile in 1970.",
      claimKind: "observable_outcome",
      evidenceClass: "disputed",
      reasoning:
        "Pikirayi says 'forced into exile'; The Standard says he resigned when Parliament demanded equal time for the 'light skinned people' theory. Both agree he left under political pressure; they differ on the words.",
      whatWouldChange: "Garlake's own account of his departure, or the records of the post.",
      event: "great-zimbabwe-garlake-leaves-1970",
      citations: [
        { sourceKey: "rh_gz_pikirayi_2012", relation: "supports", note: "'forced Garlake into exile'." },
        { sourceKey: "rh_gz_standard_2011", relation: "disputes", note: "Describes a resignation." },
      ],
    },
    {
      key: "settler-motive",
      statement: "The foreign-builder theory was kept alive because African authorship undermined settler claims to rule.",
      claimKind: "inferred_motive",
      evidenceClass: "strong_support",
      reasoning:
        "Inferred, not documented as a stated policy aim: Garlake and Pikirayi argue it from the timing, the parliamentary demand, and the government's backing of alternative writers. It is a motive scholars infer, and the classification is of that inference's support.",
      contradicting: "Some who held the theory may have believed it sincerely; belief and political use are not the same thing.",
      whatWouldChange: "Documents showing the theory was promoted without political purpose, or the opposite — a written policy statement.",
      citations: [
        { sourceKey: "rh_gz_garlake_1982", relation: "supports", note: "Argues the political use of the foreign-builder theory." },
        { sourceKey: "rh_gz_pikirayi_2012", relation: "supports", note: "Places the later foreign-builder writers in the settler political context." },
      ],
    },
    {
      key: "bent-2000bc",
      statement: "A temple at the site was built about 2000 BC.",
      claimKind: "factual",
      evidenceClass: "contradicted",
      reasoning: "Bent's own estimate from orientation, which he said could not be measured accurately; radiocarbon dating places wall building from about 1200 AD.",
      event: "great-zimbabwe-built-and-occupied",
      citations: [
        { sourceKey: "rh_gz_bent", relation: "supports", note: "The estimate." },
        { sourceKey: "rh_gz_chirikure_2013", relation: "disputes", note: "The radiocarbon chronology." },
      ],
    },
  ],
  roles: [
    { key: "mauch-first-account", actor: "carl-mauch", role: "author", event: "great-zimbabwe-mauch-visit-1871", note: "Wrote the first description of the ruins in their modern form.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_gz_mauch", relation: "supports", note: "His own journal of the 1871 visit, in the 1969 edition." }] },
    { key: "posselt-removed", actor: "willi-posselt", role: "removed_by", event: "great-zimbabwe-bird-taken-1889", note: "Took the best-preserved bird in 1889.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_gz_bbc_2026", relation: "supports", note: "Names 'a hunter'; Posselt is the hunter usually named." }] },
    { key: "rhodes-bought-bird", actor: "cecil-rhodes", role: "benefited_from", event: "great-zimbabwe-bird-taken-1889", note: "Bought the bird and kept it at Groote Schuur. Owning it is not evidence of any view about who made it.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_gz_bbc_2026", relation: "supports", note: "Reports the purchase and where the bird was kept." }] },
    { key: "bent-author", actor: "theodore-bent", role: "author", event: "great-zimbabwe-bent-arabian-builders", note: "Wrote and published the Arabian-builder account.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_gz_bent", relation: "supports", note: "The book itself, in the 1895 edition." }] },
    { key: "bsac-commissioned-bent", actor: "british-south-africa-company", role: "commissioner", event: "great-zimbabwe-bent-arabian-builders", note: "Commissioned Bent's expedition. Commissioning an excavation is not the same as dictating its conclusion; no instruction to Bent was found.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_gz_bbc_2026", relation: "supports", note: "Reports who commissioned the 1891 expedition." }] },
    { key: "bsac-removed-birds", actor: "theodore-bent", role: "removed_by", event: "great-zimbabwe-bird-taken-1889", note: "Took four birds to a South African museum.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_gz_bbc_2026", relation: "supports", note: "Reports the removal of the birds." }] },
    { key: "hall-promoted", actor: "richard-nicklin-hall", role: "promoted_by", event: "great-zimbabwe-hall-clearance-1902", note: "Argued for ancient foreign builders and spoke against Randall-MacIver at the Royal Geographical Society in 1906.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_gz_randall_maciver_gj", relation: "context", note: "Hall among the speakers in the printed discussion." }] },
    { key: "maciver-corrected", actor: "david-randall-maciver", role: "corrected_by", event: "great-zimbabwe-randall-maciver-1905", note: "Excavation showed African builders and a medieval date.", evidenceClass: "established_correction", citations: [{ sourceKey: "rh_gz_randall_maciver_gj", relation: "supports", note: "His 1906 report of the 1905 excavations." }] },
    { key: "ba-commissioned", actor: "british-association", role: "commissioner", event: "great-zimbabwe-caton-thompson-1929", note: "Requested both the 1905 and the 1929 investigations.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_gz_spectator_1929", relation: "supports", note: "Reports the British Association invitation of 1929." }] },
    { key: "caton-thompson-corrected", actor: "gertrude-caton-thompson", role: "corrected_by", event: "great-zimbabwe-caton-thompson-1929", note: "Stratified excavation confirmed African builders.", evidenceClass: "established_correction", citations: [{ sourceKey: "rh_gz_spectator_1929", relation: "supports", note: "Reports her 1929 findings." }] },
    { key: "smith-censored", actor: "rhodesian-front-government", role: "censored_by", event: "great-zimbabwe-garlake-leaves-1970", note: "Described as pressing its Inspector of Monuments over his conclusions and backing writers who contradicted him.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_gz_pikirayi_2012", relation: "supports", note: "Obituary describing the government pressure." }, { sourceKey: "rh_gz_standard_2011", relation: "supports", note: "Reports the parliamentary demand and the resignation." }] },
    { key: "garlake-challenged", actor: "peter-garlake", role: "challenged_by", event: "great-zimbabwe-garlake-leaves-1970", note: "Maintained African (Karanga) authorship against government pressure.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_gz_pikirayi_2012", relation: "supports", note: "Obituary describing his position." }] },
    { key: "pikirayi-documented", actor: "innocent-pikirayi", role: "corrected_by", event: "great-zimbabwe-garlake-leaves-1970", note: "Documented the politics of the past in Zimbabwe after independence.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_gz_pikirayi_2012", relation: "supports", note: "His own article on the politics of the past." }] },
    { key: "chirikure-chronology", actor: "shadreck-chirikure", role: "corrected_by", event: "great-zimbabwe-bayesian-chronology-2013", note: "Led the modern chronology.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_gz_chirikure_2013", relation: "supports", note: "The 2013 chronology he led." }] },
    { key: "sa-returned", actor: "south-african-government-2026", role: "returned_by", event: "great-zimbabwe-birds-returned", note: "Handed over the Groote Schuur bird on 14 April 2026.", evidenceClass: "strong_support", citations: [{ sourceKey: "rh_gz_sahra_2026", relation: "supports", note: "Official notice of the handover." }] },
  ],
  depictions: [],
  questions: [
    { key: "who-were-the-builders-politically", question: "How was the state centred on Great Zimbabwe organised, and why was the city abandoned?", whyOpen: "Archaeologists still debate the political structure and the reasons for its decline in the 15th–16th centuries (trade shifting north, environmental strain, or both).", published: true },
    { key: "oral-accounts", question: "What do Shona and Karanga oral accounts say about Great Zimbabwe?", whyOpen: "An indigenous account belongs beside the others, but no published oral-history source has yet been read for this collection.", published: false },
    { key: "portuguese-reports", question: "Read and quote the 16th-century Portuguese reports (Vicente Pegado 1531; João de Barros, Da Ásia, 1552).", whyOpen: "They are the earliest written mentions, and secondary sources say de Barros already linked the building to the Queen of Sheba. Neither text has been read for this collection.", published: false },
    { key: "mauch-words", question: "Quote Mauch's own journal entry linking the ruins to the Queen of Sheba or Ophir (Burke ed. 1969).", whyOpen: "The attribution is widely reported second-hand; his own words have not been read here.", published: false },
    { key: "hall-terms", question: "Read Hall's Great Zimbabwe (1905) and the terms of his appointment by the Rhodesian administration.", whyOpen: "Needed before saying who commissioned the 1902–04 clearance and what Hall was asked to do.", published: false },
    { key: "caton-thompson-phrase", question: "Check the phrase 'product of an infantile mind' in Caton-Thompson (1931).", whyOpen: "It is quoted by later writers; it has not been read in her book for this collection.", published: false },
    { key: "de-baets", question: "Read De Baets, Censorship of Historical Thought (2002), pp. 621–625, and Frederikse, None But Ourselves (1982), on Rhodesian censorship of guidebooks and broadcasts.", whyOpen: "These are cited elsewhere for the specific forms the censorship took; they have not been read here.", published: false },
  ],
};

export const GREAT_ZIMBABWE: HistorySubjectModule = { sources, events, actors, subject };
