// DISPUTED DISCOVERIES AND ALTERNATIVE HYPOTHESES — claims the field argues
// about, claims it has rejected, and one famous scripture-based date, each
// shown with what it rests on and where opinion stands. Nothing here is mocked
// and nothing is endorsed: the strength label on each claim does the work.

import type { SeedEvent, SeedEventLink } from "../seed-types";
import { specimenSlug } from "./discoveries";
import { ms } from "./milestones";
import { mg } from "./migration";
import { claim, milestoneRecord, yearClaim, type Section } from "./shared";
import { sp } from "./species";

export const ds = (name: string): string => `disputed-${name}`;

const graecopithecus = milestoneRecord({
  slug: ds("graecopithecus"),
  title: "Graecopithecus: a European origin for the human line?",
  summary: "A 7.2-million-year-old jaw from Greece proposed as an early hominin — which would move the human–chimpanzee split to Europe.",
  description:
    "Graecopithecus freybergi ('El Graeco') is known from a lower jaw from Pyrgos, near Athens, and a tooth from Bulgaria. In 2017 Fuss and colleagues argued that the fused roots of its premolars resemble hominins rather than apes, and proposed that the human lineage began in the eastern Mediterranean rather than Africa.\n\n" +
    "WHERE OPINION STANDS: most specialists do not accept it. Tooth roots vary a lot, the evidence is one jaw and one tooth, and the African record (Sahelanthropus, Orrorin, Ardipithecus) remains far stronger.",
  lane: "disputed",
  eventType: "disputed",
  eventTypeNote: "A minority proposal based on tooth roots; not widely accepted.",
  tags: ["Europe", "alternative hypothesis"],
  locationName: "Pyrgos Vasilissis, Greece",
  lat: 38.06,
  lng: 23.75,
  claims: [
    claim({
      sourceKey: "fuss2017",
      from: 7_200_000,
      text: "Graecopithecus: about 7.2 million years ago",
      method: "palaeomagnetism",
      evidence: "WHAT WAS DATED: the sediments at Pyrgos and Azmaka, by magnetic reversals and the animals found with them. The age is accepted; the hominin identification is the disputed part.",
      chronology: "hypothesis",
      strength: "speculative",
      kind: "fossil",
      whatIsDated: "The Graecopithecus jaw's sediments",
    }),
  ],
  profile: { topic: "Graecopithecus", kidSummary: "A few scientists think a 7-million-year-old jaw from Greece might belong to the human family. Most scientists disagree, because almost all the evidence points to Africa." },
});

const danuvius = milestoneRecord({
  slug: ds("danuvius"),
  title: "Danuvius: an upright-walking ape in Bavaria?",
  summary: "An 11.6-million-year-old ape from Germany proposed to walk upright on branches — long before the human line began.",
  description:
    "Danuvius guggenmosi, from the Hammerschmiede clay pit in Bavaria, was described in 2019 as an ape that combined climbing with walking upright along branches, suggesting upright posture began in the common ancestor of great apes and humans. Williams and colleagues replied in 2020 that the bones do not show bipedal walking; the debate continues.",
  lane: "disputed",
  eventType: "disputed",
  eventTypeNote: "The fossil and its age are secure; how it moved is argued.",
  tags: ["Europe", "bipedalism", "alternative hypothesis"],
  locationName: "Hammerschmiede, Bavaria, Germany",
  lat: 47.92,
  lng: 10.59,
  claims: [
    claim({
      sourceKey: "bohme2019",
      citations: [{ sourceKey: "williams2020", relation: "disputes", note: "Argues the bones do not show bipedalism." }],
      from: 11_620_000,
      text: "Danuvius: about 11.62 million years ago",
      method: "palaeomagnetism",
      evidence: "WHAT WAS DATED: the clay-pit sediments, by magnetic reversals and the animals found with them.",
      chronology: "hypothesis",
      strength: "under_debate",
      kind: "fossil",
      whatIsDated: "The Danuvius skeleton's sediments",
    }),
  ],
  profile: { topic: "Danuvius", kidSummary: "Scientists found a 11.6-million-year-old ape in Germany. Some think it could stand up on branches; others say it couldn't." },
});

const trachilos = milestoneRecord({
  slug: ds("trachilos-footprints"),
  title: "Trachilos footprints, Crete",
  summary: "Footprints on Crete about 5.7–6 million years old proposed as made by an upright-walking hominin — far outside Africa.",
  description:
    "Footprints in a former beach at Trachilos, western Crete, were described in 2017 as having a big toe in line with the others, like human feet, and proposed as hominin tracks. Critics argue they could have been made by other animals, or are not footprints at all. If they are hominin, they would challenge the view that the earliest hominins lived only in Africa.",
  lane: "disputed",
  eventType: "disputed",
  eventTypeNote: "Who or what made the prints is argued.",
  tags: ["footprints", "Europe", "alternative hypothesis"],
  locationName: "Trachilos, Crete, Greece",
  lat: 35.49,
  lng: 23.6,
  claims: [
    claim({
      sourceKey: "gierlinski2017",
      from: 5_700_000,
      text: "Trachilos footprints: about 5.7 million years ago",
      method: "palaeomagnetism",
      evidence: "WHAT WAS DATED: the rock layers by microfossils (foraminifera) and their position below the salt deposits of the Messinian crisis. A later study revised the age to about 6.05 million years.",
      chronology: "hypothesis",
      strength: "under_debate",
      kind: "fossil",
      whatIsDated: "The footprint layer at Trachilos",
    }),
  ],
  profile: { topic: "Trachilos footprints", kidSummary: "Some old footprints on the island of Crete look a bit like human feet. Scientists argue about who made them." },
});

const cerutti = milestoneRecord({
  slug: ds("cerutti-mastodon"),
  title: "Cerutti Mastodon: humans in California 130,000 years ago?",
  summary: "Broken mastodon bones and stones near San Diego proposed as evidence of people 130,000 years ago — over 100,000 years before other evidence.",
  description:
    "At the Cerutti Mastodon site, uncovered during roadworks in 1992, mastodon bones appear to have been broken with stone hammers on stone anvils. In 2017 the bones were dated by uranium-series to about 130,000 years, and Holen and colleagues proposed an unknown human species had broken them for marrow.\n\n" +
    "WHERE OPINION STANDS: most archaeologists reject it. There are no stone tools, no butchery marks and no human remains, and heavy machinery and natural processes could break bones the same way.",
  lane: "disputed",
  eventType: "disputed",
  eventTypeNote: "A widely rejected claim; the dates are accepted, the human role is not.",
  tags: ["Americas", "alternative hypothesis"],
  locationName: "Cerutti Mastodon site, San Diego, California",
  lat: 32.71,
  lng: -117.05,
  claims: [
    claim({
      sourceKey: "holen2017",
      citations: [{ sourceKey: "braje2017", relation: "disputes", note: "Argues the breakage needs no humans." }],
      from: 130_000,
      text: "Cerutti Mastodon: about 130,000 years ago",
      method: "uranium_series",
      evidence: "WHAT WAS DATED: the mastodon bones themselves, by uranium-series. The date is not the disputed part; whether people were involved is.",
      chronology: "disputed",
      strength: "speculative",
      kind: "archaeological",
      whatIsDated: "Broken mastodon bones",
    }),
  ],
  profile: { topic: "Cerutti Mastodon", kidSummary: "Some scientists think people broke mastodon bones in California 130,000 years ago. Most say there's no proof people were there." },
});

const piltdown = milestoneRecord({
  slug: ds("piltdown-man"),
  title: "Piltdown Man: the great forgery (1912–1953)",
  summary: "A 'missing link' announced in England in 1912 was exposed in 1953 as a forgery made from a medieval human skull and an orangutan jaw.",
  description:
    "In 1912 the amateur collector Charles Dawson and Arthur Smith Woodward of the British Museum (Natural History) announced skull fragments and a jaw from a gravel pit at Piltdown, Sussex, as a very early human with a large brain and an ape-like jaw. It fitted what many expected — big brains first — and for decades it was used to dismiss genuine finds such as the Taung Child.\n\n" +
    "In 1953 Kenneth Oakley, Joseph Weiner and Wilfrid Le Gros Clark showed by fluorine dating and close study that the jaw was an orangutan's with filed teeth, stained to look old, and the skull medieval. A 2016 study using DNA and CT scans concluded the forgeries were made by a single hoaxer, most likely Dawson.\n\n" +
    "WHY IT IS HERE: as a lesson in how expectations can blind scientists — and how science corrected itself.",
  lane: "disputed",
  eventType: "disputed",
  eventTypeNote: "A proven forgery.",
  tags: ["forgery", "history of science"],
  locationName: "Piltdown, Sussex, England",
  lat: 50.98,
  lng: 0.06,
  people: ["Charles Dawson", "Arthur Smith Woodward", "Kenneth Oakley", "Joseph Weiner", "Wilfrid Le Gros Clark"],
  claims: [
    yearClaim({
      sourceKey: "degroote2016",
      year: 1912,
      text: "announced as an early human in December 1912",
      evidence: "Dawson and Woodward presented the finds to the Geological Society of London in December 1912.",
      whatIsDated: "The announcement of the forgery as a fossil",
      strength: "discredited",
      kind: "fossil",
    }),
    yearClaim({
      sourceKey: "degroote2016",
      year: 1953,
      text: "exposed as a forgery in 1953",
      evidence: "Weiner, Oakley and Le Gros Clark published the proof of forgery in November 1953.",
      whatIsDated: "The exposure of the forgery",
      strength: "well_established",
      kind: "fossil",
    }),
  ],
  profile: { topic: "Piltdown Man", kidSummary: "In 1912 someone faked a fossil by mixing a human skull with an orangutan's jaw. It fooled scientists for 40 years before they proved it was a fake." },
});

const lbDown = milestoneRecord({
  slug: ds("hobbit-down-syndrome"),
  title: "Was the 'hobbit' a modern human with a disorder?",
  summary: "A minority argument that LB1 from Flores was a modern human with Down syndrome, not a new species — rejected by most specialists.",
  description:
    "Since 2004 a small group of researchers have argued that LB1 was a modern human with a growth disorder — microcephaly, a hormone condition, or (in 2014) Down syndrome. Most specialists reject this: other individuals from Liang Bua share LB1's small size and unusual wrists, feet and jaws, the bones are 100,000–60,000 years old, and the Mata Menge fossils show small humans on Flores 700,000 years ago.",
  lane: "disputed",
  eventType: "disputed",
  eventTypeNote: "A rejected reinterpretation.",
  tags: ["Flores", "alternative hypothesis"],
  locationName: "Liang Bua, Flores, Indonesia",
  lat: -8.534,
  lng: 120.461,
  claims: [
    yearClaim({
      sourceKey: "henneberg2014",
      year: 2014,
      text: "the Down syndrome argument, published 2014",
      evidence: "Henneberg and colleagues (PNAS, 2014). Rejected by most specialists on the evidence of the other Liang Bua individuals and the re-dating.",
      whatIsDated: "A rejected reinterpretation of LB1",
      strength: "discredited",
      kind: "fossil",
    }),
  ],
  profile: { topic: "The hobbit debate", kidSummary: "A few scientists thought the 'hobbit' was just an unwell modern person. Most scientists disagree, because they found many small people with the same body shape." },
});

const naledi = milestoneRecord({
  slug: ds("homo-naledi-burial"),
  title: "Did Homo naledi bury its dead?",
  summary: "The Rising Star team argues small-brained Homo naledi dug graves and engraved cave walls; many researchers say the case is not proven.",
  description:
    "In 2023 Lee Berger and colleagues argued that Homo naledi bodies were placed in dug pits in the Rising Star caves, and that cross-hatched marks on the cave walls were made by naledi. If true, burial and symbolic marks would not require a large brain. The peer reviewers of the published version (eLife, 2025) judged the evidence 'incomplete', and Martinón-Torres and colleagues argued in 2024 that there is no scientific evidence for either claim. The engravings have not been dated.",
  lane: "disputed",
  eventType: "disputed",
  eventTypeNote: "Argued in print; not widely accepted.",
  tags: ["burial", "symbolic behaviour"],
  locationName: "Rising Star Cave system, South Africa",
  lat: -26.016,
  lng: 27.712,
  claims: [
    claim({
      sourceKey: "berger2025burial",
      citations: [{ sourceKey: "martinon2024", relation: "disputes", note: "No scientific evidence for burial or rock art." }],
      from: 335_000,
      to: 236_000,
      text: "proposed graves within the Homo naledi range, about 335,000–236,000 years ago",
      method: "uranium_series",
      evidence: "WHAT WAS DATED: Homo naledi teeth and flowstones in the cave, not the proposed graves themselves.",
      chronology: "disputed",
      strength: "under_debate",
      kind: "archaeological",
      whatIsDated: "The Homo naledi remains, not the graves",
    }),
  ],
  profile: { topic: "Homo naledi burial", kidSummary: "Some scientists think Homo naledi, with a brain smaller than ours, buried their dead. Other scientists say there isn't enough proof." },
});

const yunxian = milestoneRecord({
  slug: ds("yunxian-early-split"),
  title: "Yunxian: a much older split between us and Denisovans?",
  summary: "A 2025 reconstruction of a million-year-old Chinese skull argues our lineage split from the Denisovans' over a million years ago — far earlier than DNA suggests.",
  description:
    "The Yunxian 2 cranium from Hubei, China, about a million years old, is badly crushed. Feng and colleagues (2025) reconstructed it digitally and placed it at the base of the 'Homo longi' group (Harbin and the Denisovans). Their family tree implies the lineages leading to Homo sapiens, Neanderthals and Denisovans had split by over a million years ago — several hundred thousand years before genetic estimates. Many researchers are cautious, because reconstructed crushed skulls and tree methods based on shape can mislead.",
  lane: "disputed",
  eventType: "disputed",
  eventTypeNote: "A new proposal, not yet tested by others.",
  tags: ["Denisovans", "China", "alternative hypothesis"],
  locationName: "Yunxian, Hubei, China",
  lat: 32.83,
  lng: 110.8,
  claims: [
    claim({
      sourceKey: "feng2025",
      from: 1_000_000,
      text: "sapiens and Denisovan lineages split over 1 million years ago (Yunxian argument)",
      method: "estimate",
      evidence: "WHAT IS ARGUED: a split date inferred from a shape-based family tree that includes the reconstructed Yunxian skull. Genetic studies put the split at roughly 700,000–500,000 years.",
      chronology: "hypothesis",
      strength: "preliminary",
      kind: "fossil",
      whatIsDated: "The proposed split of the human lineages",
    }),
  ],
  profile: { topic: "Yunxian", kidSummary: "A squashed skull from China has made some scientists think our family split from the Denisovans more than a million years ago. Others want more evidence." },
});

const ussher = milestoneRecord({
  slug: ds("ussher-creation-4004-bce"),
  title: "Human beginnings in 4004 BC: Archbishop Ussher's chronology",
  summary: "A scripture-based date: in 1650 James Ussher calculated from the Hebrew Bible that the world, and Adam and Eve, were created in 4004 BC.",
  description:
    "James Ussher, Archbishop of Armagh, added up the genealogies, reigns and other data in the Hebrew Bible and placed the creation of the world — and of the first humans — in 4004 BC. Printed in the margins of many English Bibles, it became the best-known religious date for human beginnings.\n\n" +
    "HOW IT RELATES TO THE PHYSICAL EVIDENCE: every physical dating method — radiocarbon, argon-argon, luminescence, uranium-series, genetics — shows humans and their ancestors existing for hundreds of thousands to millions of years. As a scientific date it is discredited. As part of religious tradition, many believers read the Genesis account as theological rather than chronological. It is shown here, labelled as oral and religious evidence, because the brief asks for such dates to be filterable alongside the others.",
  lane: "disputed",
  eventType: "religious_account",
  eventTypeNote: "A scripture-based chronology, not a scientific date.",
  tags: ["religious chronology", "Bible"],
  people: ["James Ussher"],
  claims: [
    yearClaim({
      sourceKey: "ussher1650",
      year: -4003,
      text: "4004 BC (Ussher's chronology)",
      method: "textual_interpretation",
      chronology: "biblical",
      evidence: "WHAT IS DATED: nothing physical. The figure is calculated from the ages and reigns given in the Hebrew Bible.",
      whatIsDated: "Creation of the world and the first humans, by Biblical chronology",
      strength: "discredited",
      kind: "oral_religious",
    }),
  ],
  profile: { topic: "Religious chronology", kidSummary: "In 1650 an archbishop used the Bible to calculate that the first people lived about 6,000 years ago. Scientists have since found human fossils millions of years old." },
});

export const DISPUTED_EVENTS: SeedEvent[] = [graecopithecus, danuvius, trachilos, cerutti, piltdown, lbDown, naledi, yunxian, ussher];

const rel = (from: string, to: string, note: string): SeedEventLink => ({ from, to, relation: "related", note });

export const DISPUTED_LINKS: SeedEventLink[] = [
  rel(ds("graecopithecus"), sp("sahelanthropus-tchadensis"), "The African rival for the oldest hominin, of about the same age."),
  rel(ds("danuvius"), ms("walking-upright"), "Danuvius is part of the debate over where upright walking began."),
  rel(ds("trachilos-footprints"), specimenSlug("laetoli-footprints"), "The undisputed early hominin footprints, for comparison."),
  rel(ds("cerutti-mastodon"), mg("americas"), "The accepted evidence for the first Americans."),
  rel(ds("piltdown-man"), specimenSlug("taung-child"), "Piltdown's influence delayed acceptance of the genuine Taung Child."),
  rel(ds("hobbit-down-syndrome"), specimenSlug("liang-bua"), "The LB1 skeleton at the centre of the debate."),
  rel(ds("hobbit-down-syndrome"), sp("homo-floresiensis"), "The species the argument tried to dissolve."),
  rel(ds("homo-naledi-burial"), sp("homo-naledi"), "The species at the centre of the claim."),
  rel(ds("homo-naledi-burial"), ms("burial"), "The accepted history of burial."),
  rel(ds("yunxian-early-split"), sp("denisovans"), "The Denisovans' place on the tree."),
  rel(ds("ussher-creation-4004-bce"), "ussher-annals-published", "The publication of Ussher's Annals, from the Cosmology track."),
];

export const DISPUTED_SECTION: Section = { sources: [], events: DISPUTED_EVENTS, links: DISPUTED_LINKS };
