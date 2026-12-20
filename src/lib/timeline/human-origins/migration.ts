// HUMAN MIGRATION — its own track, as the brief asked: how human relatives
// spread across Africa and out of it, and how Homo sapiens reached every
// inhabited continent. Each region is one record with the competing dates as
// separate claims, so "when did people reach the Americas?" shows the accepted
// answer and the contested older ones side by side, each labelled.
//
// Australia and New Guinea (Sahul) are already told by the Early Australia
// track; those records are filed into this track by slug (alsoInTrack in the
// assembler) instead of being written twice.

import type { SeedEvent, SeedEventLink } from "../seed-types";
import { specimenSlug } from "./discoveries";
import { ms } from "./milestones";
import { claim, migrationRecord, yearClaim, type Section } from "./shared";
import { sp } from "./species";

export const mg = (name: string): string => `migration-${name}`;

/** Existing records from other datasets that belong in the migration track too. */
export const MIGRATION_ALSO_IN_TRACK = ["first-arrival-in-sahul", "madjedbebe-early-occupation"];

const acrossAfrica = migrationRecord({
  slug: mg("hominins-across-africa"),
  title: "Human relatives spread across Africa",
  summary: "Long before anyone left Africa, hominins lived from Chad to Ethiopia to South Africa — and by 2.4 million years ago in Algeria.",
  description:
    "The early human story is often told as East African, because the Rift Valley's eroding sediments and datable volcanic ash make fossils easy to find and date there. But the evidence shows human relatives across much of Africa early on: Sahelanthropus and Australopithecus bahrelghazali in Chad, australopiths in South African caves, and stone tools with butchered bones at Ain Boucherit in Algeria about 2.4 million years ago.\n\n" +
    "Africa remained the centre of human evolution throughout: Homo sapiens itself emerged from populations spread across the continent (see Jebel Irhoud, Omo Kibish and Herto).",
  lane: "migration",
  tags: ["Africa"],
  locationName: "Africa",
  claims: [
    claim({
      sourceKey: "brunet1995",
      from: 3_500_000,
      text: "australopiths in Chad by about 3.5 million years ago",
      method: "geological",
      evidence: "WHAT WAS DATED: the Koro Toro jaw, by the animals fossilised with it and later cosmogenic dating. It showed australopiths lived 2,500 km west of the Rift Valley.",
      strength: "widely_accepted",
      kind: "fossil",
      whatIsDated: "The Koro Toro australopith jaw",
    }),
    claim({
      sourceKey: "sahnouni2018",
      from: 2_400_000,
      text: "toolmakers in North Africa by about 2.4 million years ago (Ain Boucherit)",
      method: "palaeomagnetism",
      evidence: "WHAT WAS DATED: the sediments, by magnetic reversals, ESR and the animals found with the tools.",
      strength: "widely_accepted",
      kind: "archaeological",
      whatIsDated: "Oldowan tools and cut-marked bones in Algeria",
    }),
  ],
  profile: { region: "Africa", kidSummary: "For millions of years, all of our relatives lived in Africa — not just in one place, but all across it, from Chad to South Africa to Algeria." },
});

const firstOut = migrationRecord({
  slug: mg("first-out-of-africa"),
  title: "The first humans outside Africa",
  summary: "Stone tools in China 2.1 million years ago and fossils in Georgia 1.8 million years ago show early Homo left Africa very early.",
  description:
    "The first people to leave Africa were not Homo sapiens but early Homo, nearly two million years earlier. The oldest fossils outside Africa are at Dmanisi in Georgia (about 1.77 million years). Stone tools are older still: about 2.1 million years at Shangchen on the Chinese Loess Plateau.\n\n" +
    "DISPUTED: stone tools in the Zarqa Valley of Jordan proposed to be up to 2.48 million years old — older than any Homo fossil outside Ethiopia. Who made the earliest tools outside Africa is unknown; it may not have been Homo erectus.",
  lane: "migration",
  tags: ["out of Africa", "Eurasia"],
  locationName: "Western Asia and China",
  claims: [
    claim({
      sourceKey: "scardia2019",
      from: 2_480_000,
      text: "possibly by 2.48 million years ago (Zarqa Valley, Jordan)",
      method: "palaeomagnetism",
      evidence: "WHAT IS CLAIMED: stone artefacts in river gravels dated by magnetic reversals and argon-argon on lava. Whether all are artefacts, and whether they are in place, is debated.",
      chronology: "disputed",
      strength: "under_debate",
      kind: "archaeological",
      whatIsDated: "Proposed stone tools in Jordan",
    }),
    claim({
      sourceKey: "zhu2018",
      from: 2_120_000,
      text: "by about 2.12 million years ago (Shangchen, China)",
      method: "palaeomagnetism",
      evidence: "WHAT WAS DATED: the loess and soil layers holding the tools, by magnetic reversals matched to the global timescale.",
      strength: "widely_accepted",
      kind: "archaeological",
      whatIsDated: "Stone tools on the Chinese Loess Plateau",
    }),
    claim({
      sourceKey: "ferring2011",
      from: 1_850_000,
      to: 1_770_000,
      text: "by about 1.85–1.77 million years ago (Dmanisi, Georgia)",
      method: "radiometric",
      evidence: "WHAT WAS DATED: the basalt under the site and the ash and magnetic reversals in the sediments with the fossils.",
      strength: "well_established",
      kind: "fossil",
      whatIsDated: "Human fossils and tools at Dmanisi",
    }),
  ],
  profile: { region: "Out of Africa (first)", kidSummary: "Almost two million years ago, early humans walked out of Africa into Asia. Their tools have been found in China and their skulls in Georgia." },
});

const eurasia = migrationRecord({
  slug: mg("archaic-humans-across-eurasia"),
  title: "Archaic humans across Europe and Asia",
  summary: "Homo erectus reached Java and China; the first Europeans arrived in Spain about 1.2 million years ago.",
  description:
    "After the first dispersal, different human populations lived across Eurasia for over a million years: Homo erectus in China and Java (until about 110,000 years ago at Ngandong), the first Europeans at Atapuerca in Spain, then Neanderthals in the west and Denisovans in the east, with the small island humans of Flores and Luzon in the south-east.",
  lane: "migration",
  tags: ["Eurasia", "Europe", "Asia"],
  locationName: "Europe and Asia",
  claims: [
    claim({
      sourceKey: "carbonell2008",
      from: 1_200_000,
      to: 1_100_000,
      text: "first humans in Europe about 1.2–1.1 million years ago (Sima del Elefante)",
      method: "palaeomagnetism",
      evidence: "WHAT WAS DATED: the cave sediments, by magnetic reversals, cosmogenic burial dating and the animals found with the jaw.",
      strength: "widely_accepted",
      kind: "fossil",
      whatIsDated: "A human jaw at Sima del Elefante, Spain",
    }),
    claim({
      sourceKey: "rizal2020",
      from: 117_000,
      to: 108_000,
      text: "Homo erectus still on Java until about 117,000–108,000 years ago",
      method: "uranium_series",
      evidence: "WHAT WAS DATED: the Ngandong bone bed and the river terrace holding it, by uranium-series, luminescence and argon-argon.",
      strength: "widely_accepted",
      kind: "fossil",
      whatIsDated: "The last known Homo erectus",
    }),
  ],
  profile: { region: "Eurasia (archaic humans)", kidSummary: "For over a million years, different kinds of humans lived across Europe and Asia — like Homo erectus in Java and the first Europeans in Spain." },
});

const sapiensOut = migrationRecord({
  slug: mg("early-sapiens-out-of-africa"),
  title: "Early Homo sapiens leave Africa",
  summary: "Our species was in the Levant by about 194,000–177,000 years ago — but these early groups left little trace in people today.",
  description:
    "Homo sapiens left Africa more than once. Early groups reached the Levant (Misliya Cave, about 194,000–177,000 years ago; Qafzeh and Skhul, about 120,000–90,000) and perhaps Greece. Genetic evidence shows that almost all the ancestry of people outside Africa today comes from a later, main dispersal, roughly 60,000–50,000 years ago — so most earlier groups either died out or were absorbed.\n\n" +
    "DISPUTED: a skull fragment from Apidima Cave, Greece, argued to be Homo sapiens about 210,000 years old.",
  lane: "migration",
  tags: ["out of Africa", "Levant", "Homo sapiens"],
  locationName: "The Levant",
  claims: [
    claim({
      sourceKey: "harvati2019",
      from: 210_000,
      text: "possibly by 210,000 years ago (Apidima, Greece)",
      method: "uranium_series",
      evidence: "WHAT IS CLAIMED: a partial skull dated by uranium-series, identified as Homo sapiens from the shape of its back. The identification is disputed because the face is missing.",
      chronology: "disputed",
      strength: "under_debate",
      kind: "fossil",
      whatIsDated: "The Apidima 1 skull fragment",
    }),
    claim({
      sourceKey: "hershkovitz2018",
      from: 194_000,
      to: 177_000,
      text: "by about 194,000–177,000 years ago (Misliya Cave, Israel)",
      method: "uranium_series",
      evidence: "WHAT WAS DATED: the jaw itself (uranium-series and ESR on its tooth) and burnt flints from the same layer (thermoluminescence).",
      strength: "widely_accepted",
      kind: "fossil",
      whatIsDated: "A Homo sapiens upper jaw",
    }),
  ],
  profile: { region: "Out of Africa (Homo sapiens)", kidSummary: "People like us first walked out of Africa almost 200,000 years ago. But most people outside Africa today come from a later group that left about 60,000–50,000 years ago." },
});

const arabia = migrationRecord({
  slug: mg("arabia"),
  title: "Homo sapiens in Arabia",
  summary: "A finger bone shows our species in Arabia by about 88,000 years ago, when the desert was green with lakes.",
  description:
    "During wetter periods the Arabian Peninsula had lakes and grasslands, opening routes out of Africa across the Bab-el-Mandeb strait or through Sinai. A Homo sapiens finger bone from Al Wusta, Saudi Arabia, is about 88,000–86,000 years old. Stone tools at Jebel Faya in the United Arab Emirates, about 125,000 years old, have been proposed as the work of modern humans too, but no bones were found with them.",
  lane: "migration",
  tags: ["Arabia", "southern route"],
  locationName: "Arabian Peninsula",
  claims: [
    claim({
      sourceKey: "armitage2011",
      from: 125_000,
      text: "possibly by about 125,000 years ago (Jebel Faya tools)",
      method: "luminescence",
      evidence: "WHAT WAS DATED: sediments with the tools, by luminescence. Without fossils, who made them is inferred from the tools' style.",
      strength: "under_debate",
      kind: "archaeological",
      whatIsDated: "Stone tools at Jebel Faya",
    }),
    claim({
      sourceKey: "groucutt2018",
      from: 88_000,
      to: 86_000,
      text: "by about 88,000–86,000 years ago (Al Wusta finger bone)",
      method: "uranium_series",
      evidence: "WHAT WAS DATED: the finger bone itself, by uranium-series, with luminescence on the lake sediments.",
      strength: "widely_accepted",
      kind: "fossil",
      whatIsDated: "A Homo sapiens finger bone",
    }),
  ],
  profile: { region: "Arabia", kidSummary: "About 88,000 years ago, when Arabia had lakes and grass instead of desert, people like us lived there." },
});

const southAsia = migrationRecord({
  slug: mg("south-asia"),
  title: "Homo sapiens in South Asia",
  summary: "Tools in India around the Toba super-eruption 74,000 years ago may be modern humans'; by 45,000 years ago people hunted in Sri Lanka's rainforest.",
  description:
    "At Jwalapuram in southern India, Middle Palaeolithic tools lie below and above the ash of the Toba super-eruption of about 74,000 years ago. Their excavators argue modern humans made them; without fossils this is debated. Firm evidence of Homo sapiens comes from Sri Lanka, where people at Fa-Hien Lena cave hunted monkeys and squirrels in the rainforest about 45,000 years ago.",
  lane: "migration",
  tags: ["South Asia", "India", "Sri Lanka"],
  locationName: "South Asia",
  claims: [
    claim({
      sourceKey: "petraglia2007",
      from: 77_000,
      to: 74_000,
      text: "possibly before and after about 74,000 years ago (Jwalapuram)",
      method: "luminescence",
      evidence: "WHAT WAS DATED: sediments below and above the Toba ash, by luminescence. The makers of the tools are not known from bones.",
      strength: "under_debate",
      kind: "archaeological",
      whatIsDated: "Stone tools around the Toba ash",
    }),
    claim({
      sourceKey: "wedage2019",
      from: 45_000,
      text: "by about 45,000 years ago (Fa-Hien Lena, Sri Lanka)",
      method: "radiocarbon",
      evidence: "WHAT WAS DATED: charcoal and bone in the cave's layers, by radiocarbon, with Homo sapiens remains and bone tools.",
      strength: "well_established",
      kind: "archaeological",
      whatIsDated: "Rainforest hunting camps",
    }),
  ],
  profile: { region: "South Asia", kidSummary: "People like us reached India and Sri Lanka tens of thousands of years ago. By 45,000 years ago they were hunting monkeys in the rainforest." },
});

const eastAsia = migrationRecord({
  slug: mg("east-asia"),
  title: "Homo sapiens in East Asia",
  summary: "Teeth from a Chinese cave were claimed at 120,000–80,000 years old; firmly dated early modern humans in China are about 40,000 years old.",
  description:
    "When modern humans reached China is contested. Forty-seven teeth from Fuyan Cave, Daoxian, were dated in 2015 by the flowstones around them to 120,000–80,000 years. In 2021 direct dating and DNA from teeth at several southern Chinese caves found them far younger, undermining such early claims. The Tianyuan man near Beijing, about 40,000 years old, is securely dated and his DNA links him to the ancestors of present-day East Asians and Native Americans.",
  lane: "migration",
  tags: ["East Asia", "China"],
  locationName: "China",
  claims: [
    claim({
      sourceKey: "liu2015",
      citations: [{ sourceKey: "sun2021", relation: "disputes", note: "Direct dating found similar teeth far younger." }],
      from: 120_000,
      to: 80_000,
      text: "claimed 120,000–80,000 years ago (Fuyan Cave)",
      method: "uranium_series",
      evidence: "WHAT WAS DATED: flowstones above and animal fossils around the teeth, not the teeth themselves.",
      chronology: "disputed",
      strength: "under_debate",
      kind: "fossil",
      whatIsDated: "Flowstones around human teeth",
    }),
    claim({
      sourceKey: "fu2013",
      from: 40_000,
      text: "by about 40,000 years ago (Tianyuan Cave)",
      method: "radiocarbon",
      evidence: "WHAT WAS DATED: the human bones themselves, by radiocarbon; their DNA was sequenced.",
      strength: "well_established",
      kind: "fossil",
      whatIsDated: "The Tianyuan man's bones",
    }),
  ],
  profile: { region: "East Asia", kidSummary: "Scientists argue about when people like us first reached China. The oldest bones everyone agrees on are about 40,000 years old." },
});

const southeastAsia = migrationRecord({
  slug: mg("southeast-asia"),
  title: "Homo sapiens in South-East Asia",
  summary: "Modern human bones in Laos and Sumatra date to about 86,000–63,000 years ago, on the way to Australia.",
  description:
    "On the route towards Australia, Homo sapiens fossils at Tam Pà Ling in northern Laos are about 86,000–68,000 years old, and teeth from Lida Ajer in Sumatra about 73,000–63,000 years old. Here modern humans entered lands where Homo erectus had lived, near the small humans of Flores and Luzon, and met Denisovans, whose DNA is carried today by people in the Philippines, New Guinea and Australia.",
  lane: "migration",
  tags: ["South-East Asia", "Laos", "Sumatra"],
  locationName: "South-East Asia",
  claims: [
    claim({
      sourceKey: "freidline2023",
      from: 86_000,
      to: 68_000,
      text: "by about 86,000–68,000 years ago (Tam Pà Ling, Laos)",
      method: "luminescence",
      evidence: "WHAT WAS DATED: the cave sediments by luminescence, with uranium-series on the bones and ESR.",
      strength: "widely_accepted",
      kind: "fossil",
      whatIsDated: "Homo sapiens skull and jaw fragments",
    }),
    claim({
      sourceKey: "westaway2017",
      from: 73_000,
      to: 63_000,
      text: "by about 73,000–63,000 years ago (Lida Ajer, Sumatra)",
      method: "luminescence",
      evidence: "WHAT WAS DATED: the cave sediments and flowstones, by luminescence and uranium-series.",
      strength: "widely_accepted",
      kind: "fossil",
      whatIsDated: "Modern human teeth",
    }),
  ],
  profile: { region: "South-East Asia", kidSummary: "On their way towards Australia, people like us lived in Laos and Sumatra between about 86,000 and 63,000 years ago." },
});

const europe = migrationRecord({
  slug: mg("europe"),
  title: "Homo sapiens in Europe",
  summary: "A brief early visit about 54,000 years ago, then lasting settlement from about 47,000–45,000 years ago — while Neanderthals were still there.",
  description:
    "Modern humans arrived in a Europe already home to Neanderthals. A child's tooth and distinctive tools at Grotte Mandrin, France, sandwiched between Neanderthal layers, suggest a short-lived incursion about 54,000 years ago. Lasting settlement followed: Homo sapiens bones at Bacho Kiro, Bulgaria (about 46,000–44,000 years) and Ranis, Germany (about 47,000–45,000 years). The two groups overlapped for several thousand years before Neanderthals disappeared.",
  lane: "migration",
  tags: ["Europe"],
  locationName: "Europe",
  claims: [
    claim({
      sourceKey: "slimak2022",
      from: 54_000,
      text: "a brief incursion about 54,000 years ago (Grotte Mandrin)",
      method: "luminescence",
      evidence: "WHAT WAS DATED: the cave layers, by luminescence and radiocarbon, and the soot deposits on the walls counted like tree rings.",
      strength: "under_debate",
      kind: "fossil",
      whatIsDated: "A modern human tooth with Neronian tools",
    }),
    claim({
      sourceKey: "banks2024",
      from: 47_000,
      to: 45_000,
      text: "about 47,000–45,000 years ago (Ranis, Germany)",
      method: "radiocarbon",
      evidence: "WHAT WAS DATED: the human bones themselves, by radiocarbon; their DNA identified them as Homo sapiens.",
      strength: "widely_accepted",
      kind: "fossil",
      whatIsDated: "Homo sapiens bones at Ranis",
    }),
    claim({
      sourceKey: "hublin2020",
      from: 46_000,
      to: 44_000,
      text: "about 46,000–44,000 years ago (Bacho Kiro, Bulgaria)",
      method: "radiocarbon",
      evidence: "WHAT WAS DATED: the human bones themselves, by radiocarbon.",
      strength: "well_established",
      kind: "fossil",
      whatIsDated: "Homo sapiens bones at Bacho Kiro",
    }),
  ],
  profile: { region: "Europe", kidSummary: "People like us reached Europe about 47,000 years ago, where Neanderthals already lived. For a few thousand years, both lived there at the same time." },
});

const americas = migrationRecord({
  slug: mg("americas"),
  title: "The first people in the Americas",
  summary: "Footprints at White Sands show people in North America by about 23,000–21,000 years ago; older claims are disputed.",
  description:
    "People reached the Americas from north-east Asia, across the land bridge of Beringia or along its coast. For decades the Clovis culture (about 13,100–12,800 years ago) was thought to be first. Monte Verde in Chile (about 14,500 years ago) overturned that, and footprints at White Sands, New Mexico, dated by seeds, pollen and quartz to about 23,000–21,000 years ago, pushed the date back to the height of the last Ice Age.\n\n" +
    "DISPUTED: stone pieces at Chiquihuite Cave, Mexico (about 33,000–31,000 years) and broken mastodon bones at the Cerutti site, California (130,000 years — see disputed claims).",
  lane: "migration",
  tags: ["Americas", "Beringia"],
  locationName: "North and South America",
  claims: [
    claim({
      sourceKey: "ardelean2020",
      from: 33_000,
      to: 31_000,
      text: "possibly about 33,000–31,000 years ago (Chiquihuite Cave)",
      method: "radiocarbon",
      evidence: "WHAT IS CLAIMED: stone pieces in dated cave layers. Many archaeologists doubt that they were made by people.",
      chronology: "disputed",
      strength: "under_debate",
      kind: "archaeological",
      whatIsDated: "Proposed stone artefacts",
    }),
    claim({
      sourceKey: "bennett2021",
      citations: [{ sourceKey: "pigati2023", relation: "supports", note: "Independent pollen and quartz dates confirm the age." }],
      from: 23_000,
      to: 21_000,
      text: "by about 23,000–21,000 years ago (White Sands footprints)",
      method: "radiocarbon",
      evidence: "WHAT WAS DATED: seeds of a water plant above and below the footprints (radiocarbon), then conifer pollen and quartz grains by independent methods.",
      strength: "widely_accepted",
      kind: "archaeological",
      whatIsDated: "Human footprints at White Sands",
    }),
    claim({
      sourceKey: "dillehay2015",
      from: 14_500,
      text: "by about 14,500 years ago (Monte Verde, Chile)",
      method: "radiocarbon",
      evidence: "WHAT WAS DATED: wood, bone and plant remains from the camp, by radiocarbon.",
      strength: "well_established",
      kind: "archaeological",
      whatIsDated: "Camp remains at Monte Verde",
    }),
    claim({
      sourceKey: "waters2007",
      from: 13_100,
      to: 12_800,
      text: "Clovis culture about 13,100–12,800 years ago",
      method: "radiocarbon",
      evidence: "WHAT WAS DATED: bone and charcoal from Clovis sites, by radiocarbon (calibrated). Once thought the first Americans; now known to be later.",
      strength: "well_established",
      kind: "archaeological",
      whatIsDated: "Clovis sites",
    }),
  ],
  profile: { region: "The Americas", kidSummary: "Footprints in New Mexico show people were in America at least 21,000 years ago. They came from Asia, probably walking across land or travelling along the coast." },
});

const pacific = migrationRecord({
  slug: mg("pacific-islands"),
  title: "The remote Pacific islands",
  summary: "The last great migration: Lapita voyagers reached Tonga about 2,840 years ago, and East Polynesia and New Zealand were settled about 1025–1290 CE.",
  description:
    "Remote Oceania — the islands beyond the Solomons — was the last part of the habitable world reached by people, by deliberate voyaging in outrigger and double-hulled canoes against the prevailing winds. The Lapita people, whose DNA traces to East Asia via Taiwan and the Philippines, reached Vanuatu, Fiji and Tonga about 3,000–2,800 years ago. After a long pause, East Polynesia was settled quickly: the Society Islands about 1025–1120 CE, and the remote islands including Hawaiʻi, Rapa Nui and Aotearoa New Zealand by about 1190–1290 CE.",
  lane: "migration",
  tags: ["Pacific", "Polynesia", "seafaring"],
  locationName: "Pacific Ocean",
  claims: [
    claim({
      sourceKey: "burley2012",
      citations: [{ sourceKey: "skoglund2016", relation: "context", note: "Ancient DNA of Lapita-associated people." }],
      from: 2_838,
      plusMinus: 8,
      text: "Tonga settled about 2,838 ± 8 years ago (Nukuleka)",
      method: "uranium_series",
      evidence: "WHAT WAS DATED: coral files used as tools at the first settlement, by uranium-thorium.",
      strength: "well_established",
      kind: "archaeological",
      whatIsDated: "Coral tools at Tonga's first settlement",
    }),
    yearClaim({
      sourceKey: "wilmshurst2011",
      year: 1025,
      endYear: 1120,
      text: "Society Islands settled about 1025–1120 CE",
      method: "radiocarbon",
      evidence: "WHAT WAS DATED: short-lived plant remains and seeds from the earliest sites, by high-precision radiocarbon, after excluding unreliable samples.",
      kind: "archaeological",
      strength: "widely_accepted",
      whatIsDated: "Earliest settlement of the Society Islands",
    }),
    yearClaim({
      sourceKey: "wilmshurst2011",
      year: 1190,
      endYear: 1290,
      text: "remote East Polynesia, including New Zealand, settled about 1190–1290 CE",
      method: "radiocarbon",
      evidence: "WHAT WAS DATED: short-lived plant remains and seeds from the earliest sites on the remote islands, by high-precision radiocarbon.",
      kind: "archaeological",
      strength: "widely_accepted",
      whatIsDated: "Earliest settlement of remote East Polynesia",
    }),
  ],
  profile: { region: "Pacific islands", kidSummary: "The very last places people reached were the far-off islands of the Pacific. Brilliant sailors found them in canoes, reaching New Zealand less than 800 years ago." },
});

const interbreeding = migrationRecord({
  slug: mg("interbreeding"),
  title: "Interbreeding: Homo sapiens, Neanderthals and Denisovans",
  summary: "Ancient DNA shows our ancestors had children with Neanderthals and Denisovans — and people today still carry their DNA.",
  description:
    "Ancient genomes have shown that human groups who met had children together:\n\n" +
    "• NEANDERTHALS AND US: everyone outside Africa carries about 1–2 per cent Neanderthal DNA, mostly from one long period of mixing centred about 47,000 years ago. The Oase 1 man from Romania, about 40,000 years old, had a Neanderthal ancestor only four to six generations back.\n" +
    "• DENISOVANS AND US: people in New Guinea, Australia and the Philippines carry several per cent Denisovan DNA; Tibetans carry a Denisovan gene variant (EPAS1) that helps them live at high altitude.\n" +
    "• NEANDERTHALS AND DENISOVANS: 'Denny', a girl who lived about 90,000 years ago at Denisova Cave, had a Neanderthal mother and a Denisovan father.\n\n" +
    "Some of this inherited DNA still affects immunity, skin and other traits today.",
  lane: "migration",
  tags: ["ancient DNA", "interbreeding", "Neanderthals", "Denisovans"],
  locationName: "Eurasia",
  claims: [
    claim({
      sourceKey: "slon2018",
      from: 90_000,
      text: "Denny, a Neanderthal–Denisovan child, about 90,000 years ago",
      method: "genetic",
      evidence: "WHAT WAS DATED: the bone fragment (Denisova 11), by radiocarbon limits and its DNA; the genome shows one parent of each group.",
      strength: "well_established",
      kind: "genetic",
      whatIsDated: "Denisova 11's bone and genome",
    }),
    claim({
      sourceKey: "iasi2024",
      citations: [{ sourceKey: "green2010", relation: "context", note: "The first Neanderthal genome, which showed the mixing." }],
      from: 50_500,
      to: 43_500,
      text: "Neanderthal and modern-human mixing about 50,500–43,500 years ago, centred near 47,000",
      method: "genetic",
      evidence: "WHAT WAS DATED: the length of Neanderthal DNA segments in ancient and present-day genomes, which shorten with each generation since mixing, calibrated by directly dated ancient genomes.",
      strength: "widely_accepted",
      kind: "genetic",
      whatIsDated: "The main period of Neanderthal gene flow",
    }),
    claim({
      sourceKey: "fu2015",
      from: 40_000,
      text: "Oase 1 had a Neanderthal ancestor 4–6 generations back, about 40,000 years ago",
      method: "radiocarbon",
      evidence: "WHAT WAS DATED: the Oase 1 jaw itself, by radiocarbon; its genome holds long unbroken Neanderthal segments.",
      strength: "well_established",
      kind: "genetic",
      whatIsDated: "The Oase 1 jaw and genome",
    }),
  ],
  profile: { region: "Interbreeding", kidSummary: "When people like us met Neanderthals and Denisovans, some of them had babies together. That's why many people today still have a little Neanderthal or Denisovan DNA." },
});

export const MIGRATION_EVENTS: SeedEvent[] = [
  acrossAfrica,
  firstOut,
  eurasia,
  sapiensOut,
  arabia,
  southAsia,
  eastAsia,
  southeastAsia,
  europe,
  americas,
  pacific,
  interbreeding,
];

const rel = (from: string, to: string, note: string): SeedEventLink => ({ from, to, relation: "related", note });
const before = (from: string, to: string, note: string): SeedEventLink => ({ from, to, relation: "precedes", note });

export const MIGRATION_LINKS: SeedEventLink[] = [
  before(mg("hominins-across-africa"), mg("first-out-of-africa"), "Hominins spread across Africa before any left it."),
  before(mg("first-out-of-africa"), mg("archaic-humans-across-eurasia"), "After the first dispersal, archaic humans spread across Eurasia."),
  before(mg("early-sapiens-out-of-africa"), mg("arabia"), "Early Homo sapiens moved into western Asia and Arabia."),
  before(mg("arabia"), mg("south-asia"), "Arabia is on the southern route towards South Asia."),
  before(mg("south-asia"), mg("southeast-asia"), "On towards South-East Asia."),
  before(mg("southeast-asia"), "first-arrival-in-sahul", "From South-East Asia across the sea to Sahul."),
  before(mg("east-asia"), mg("americas"), "The first Americans came from north-east Asia; Tianyuan man is related to their ancestors."),
  before(mg("southeast-asia"), mg("pacific-islands"), "Lapita ancestry traces back through Island South-East Asia."),
  rel(mg("hominins-across-africa"), sp("australopithecus-bahrelghazali"), "The Chad australopith."),
  rel(mg("hominins-across-africa"), sp("sahelanthropus-tchadensis"), "Toumaï, also from Chad."),
  rel(mg("first-out-of-africa"), specimenSlug("dmanisi"), "The oldest human fossils outside Africa."),
  rel(mg("first-out-of-africa"), sp("homo-erectus"), "Homo erectus is the species usually linked with the first dispersal."),
  rel(mg("archaic-humans-across-eurasia"), sp("homo-antecessor"), "Early Europeans at Atapuerca."),
  rel(mg("archaic-humans-across-eurasia"), sp("homo-neanderthalensis"), "Neanderthals in western Eurasia."),
  rel(mg("archaic-humans-across-eurasia"), sp("denisovans"), "Denisovans in eastern Eurasia."),
  rel(mg("early-sapiens-out-of-africa"), "qafzeh-early-homo-sapiens", "Early Homo sapiens at Qafzeh, from the Early Homo sapiens track."),
  rel(mg("early-sapiens-out-of-africa"), sp("homo-sapiens"), "These early groups were Homo sapiens, our own species."),
  rel(mg("southeast-asia"), sp("homo-floresiensis"), "Modern humans arrived near the Flores 'hobbits'."),
  rel(mg("southeast-asia"), sp("homo-luzonensis"), "And near Homo luzonensis."),
  rel(mg("europe"), sp("homo-neanderthalensis"), "Modern humans and Neanderthals overlapped in Europe."),
  rel(mg("europe"), mg("interbreeding"), "Mixing with Neanderthals happened as modern humans spread through Eurasia."),
  rel(mg("americas"), ms("water-crossings"), "The first Americans may have travelled down the coast by boat."),
  rel(mg("pacific-islands"), ms("water-crossings"), "The greatest feats of open-ocean voyaging."),
  rel(mg("interbreeding"), sp("homo-neanderthalensis"), "Neanderthal DNA in living people."),
  rel(mg("interbreeding"), sp("denisovans"), "Denisovan DNA in living people."),
  rel(mg("interbreeding"), specimenSlug("denisova-cave"), "Denny was found at Denisova Cave."),
];

export const MIGRATION_SECTION: Section = { sources: [], events: MIGRATION_EVENTS, links: MIGRATION_LINKS };
