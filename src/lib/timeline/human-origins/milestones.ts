// EARLY ACHIEVEMENTS — the firsts the brief asked for, each one record with
// SEVERAL claims: the earliest proposed evidence, the earliest widely accepted
// evidence, and the corrections between them. "First" in prehistory always
// means "earliest evidence found so far", and the strength label on each claim
// says how far the field accepts it.
//
// Where another dataset already tells part of the story (shell beads, ochre,
// the Qafzeh burials, the Acheulean, Göbekli Tepe) the record links to it
// instead of repeating it.

import type { SeedEvent, SeedEventLink } from "../seed-types";
import { specimenSlug } from "./discoveries";
import { claim, milestoneRecord, type Section } from "./shared";
import { sp } from "./species";

export const ms = (name: string): string => `milestone-${name}`;

const walking = milestoneRecord({
  slug: ms("walking-upright"),
  title: "Walking upright on two legs",
  summary: "The first change that set our ancestors apart — millions of years before big brains or stone tools.",
  description:
    "Walking on two legs (bipedalism) is the oldest feature that marks the human side of the family tree. It changed the spine, pelvis, knees and feet, and freed the hands.\n\n" +
    "THE EVIDENCE, OLDEST FIRST: a skull from Chad (7 million years) whose spinal opening may point to upright posture; thigh bones from Kenya (6 million years) that independent studies read as bipedal; Ardi (4.4 million years), who walked upright but still had a grasping big toe; and the Laetoli footprints (3.66 million years), which show a fully upright stride beyond doubt.\n\n" +
    "WHAT IS ARGUED: how early it began and why. Early walkers still climbed trees, and walking probably evolved in wooded settings rather than on open grassland, as once thought.",
  lane: "ancestors",
  tags: ["achievement", "bipedalism"],
  claims: [
    claim({
      sourceKey: "daver2022",
      citations: [{ sourceKey: "macchiarelli2020", relation: "disputes", note: "Argues the Toumaï femur does not show bipedalism." }],
      from: 7_000_000,
      text: "possibly by 7 million years ago (Sahelanthropus)",
      method: "geological",
      evidence: "WHAT THE EVIDENCE IS: the forward position of the foramen magnum in the Toumaï skull and a femur and ulnae from the same site. Daver and colleagues read them as habitual bipedalism with climbing; Macchiarelli and colleagues say they do not show it.",
      strength: "under_debate",
      kind: "fossil",
      whatIsDated: "The Toumaï skull and limb bones",
    }),
    claim({
      sourceKey: "richmond2008",
      citations: [{ sourceKey: "senut2001", relation: "supports", note: "The original description of the femora." }],
      from: 6_000_000,
      text: "by about 6 million years ago (Orrorin femur)",
      method: "radiometric",
      evidence: "WHAT THE EVIDENCE IS: the shape of the Orrorin thigh bone's neck and its internal bone, consistent with walking on two legs in an independent analysis.",
      strength: "widely_accepted",
      kind: "fossil",
      whatIsDated: "The Orrorin thigh bones",
    }),
    claim({
      sourceKey: "white2009",
      from: 4_400_000,
      text: "by 4.4 million years ago (Ardi)",
      method: "radiometric",
      evidence: "WHAT THE EVIDENCE IS: Ardi's pelvis and foot — a pelvis reorganised for upright walking with a big toe still able to grasp.",
      strength: "widely_accepted",
      kind: "fossil",
      whatIsDated: "Ardi's skeleton",
    }),
    claim({
      sourceKey: "leakey1979",
      from: 3_660_000,
      text: "certainly by 3.66 million years ago (Laetoli footprints)",
      method: "radiometric",
      evidence: "WHAT THE EVIDENCE IS: footprints with heel strike, an arch and an in-line big toe — a human-like stride, preserved in dated volcanic ash.",
      strength: "well_established",
      kind: "fossil",
      whatIsDated: "The Laetoli footprint trail",
    }),
  ],
  profile: { topic: "Walking upright", kidSummary: "Long before they made tools or had big brains, our ancestors started walking on two legs. The oldest footprints are 3.66 million years old, and bones suggest it began even earlier." },
});

const stoneTools = milestoneRecord({
  slug: ms("stone-tools"),
  title: "The first stone tools",
  summary: "Knapped stone tools go back at least 2.6 million years, and perhaps 3.3 million — older than our genus.",
  description:
    "Striking flakes off a stone to make a sharp edge is the oldest technology we can see. The Oldowan tradition (named after Olduvai Gorge) of simple cores and sharp flakes is securely known from about 2.6 million years ago, and new sites keep pushing it back.\n\n" +
    "WHO MADE THEM? The oldest tools are older than the oldest Homo fossil, or about as old, and at Nyayanga in Kenya they were found with Paranthropus teeth. Toolmaking may not have been limited to our own lineage.\n\n" +
    "THE OUTLIER: Lomekwi 3 in Kenya, at 3.3 million years, is much older and its tools are larger and cruder. Many archaeologists accept it; others question whether the tools really came from the dated layer.",
  lane: "technology",
  tags: ["achievement", "Oldowan", "stone tools"],
  claims: [
    claim({
      sourceKey: "harmand2015",
      from: 3_300_000,
      text: "about 3.3 million years ago (Lomekwi 3)",
      method: "radiometric",
      evidence: "WHAT WAS DATED: volcanic ash layers and magnetic reversals in the sediments the tools were found in and on. Some were picked up from the surface, which is why their age is questioned.",
      strength: "under_debate",
      kind: "archaeological",
      whatIsDated: "Sediments holding the Lomekwi tools",
    }),
    claim({
      sourceKey: "plummer2023",
      from: 3_000_000,
      to: 2_600_000,
      text: "about 3.0–2.6 million years ago (Nyayanga)",
      method: "radiometric",
      evidence: "WHAT WAS DATED: volcanic ash, magnetic reversals and uranium-series on the sediments at Nyayanga, on the shore of Lake Victoria, Kenya.",
      strength: "widely_accepted",
      kind: "archaeological",
      whatIsDated: "Oldowan tools at Nyayanga",
    }),
    claim({
      sourceKey: "braun2019",
      from: 2_580_000,
      text: "more than 2.58 million years ago (Bokol Dora 1, Ledi-Geraru)",
      method: "radiometric",
      evidence: "WHAT WAS DATED: a volcanic ash directly below the tools, by argon-argon, with magnetic stratigraphy.",
      strength: "well_established",
      kind: "archaeological",
      whatIsDated: "Oldowan tools at Bokol Dora 1",
    }),
    claim({
      sourceKey: "semaw1997",
      from: 2_600_000,
      to: 2_500_000,
      text: "about 2.6–2.5 million years ago (Gona)",
      method: "radiometric",
      evidence: "WHAT WAS DATED: volcanic ash and magnetic reversals around the Gona tool layers — long the oldest accepted stone tools.",
      strength: "well_established",
      kind: "archaeological",
      whatIsDated: "Oldowan tools at Gona",
    }),
    claim({
      sourceKey: "braun2025",
      from: 2_750_000,
      to: 2_440_000,
      text: "kept up for 300,000 years from about 2.75 million years ago (Namorotukunan)",
      method: "radiometric",
      evidence: "WHAT WAS DATED: volcanic ash and magnetic reversals through a long sequence of tool layers, showing the same toolmaking skills persisting through changing environments.",
      strength: "widely_accepted",
      kind: "archaeological",
      whatIsDated: "A sequence of Oldowan tool layers",
    }),
  ],
  profile: { topic: "Stone tools", kidSummary: "Our ancestors started chipping stones into sharp tools at least 2.6 million years ago. Some tools might be 3.3 million years old — older than any human fossil of our own group." },
});

const meat = milestoneRecord({
  slug: ms("meat-processing"),
  title: "Cutting meat from bones",
  summary: "Cut-marked bones show early humans butchering animals by 2.6 million years ago — and perhaps by 3.4 million.",
  description:
    "Marks left by stone edges on animal bones show meat being cut off and bones being broken for marrow. Butchering large animals gave early humans energy-rich food.\n\n" +
    "THE OLDEST CLAIM: two bones from Dikika, Ethiopia, older than 3.39 million years, with marks read as cutting and hammering. Critics argue trampling can make similar marks. Secure butchery evidence, with the tools that did it, comes from Nyayanga in Kenya (hippopotamus butchery, about 3.0–2.6 million years) and later Oldowan sites.",
  lane: "technology",
  tags: ["achievement", "diet", "butchery"],
  claims: [
    claim({
      sourceKey: "mcpherron2010",
      citations: [{ sourceKey: "dominguez2010", relation: "disputes", note: "Argues the marks could be from trampling." }],
      from: 3_390_000,
      text: "before 3.39 million years ago (Dikika cut marks)",
      method: "radiometric",
      evidence: "WHAT WAS DATED: a volcanic ash above the layer the bones came from, by argon-argon — a minimum age. The marks' cause is the disputed part.",
      strength: "under_debate",
      kind: "archaeological",
      whatIsDated: "Two marked animal bones from Dikika",
    }),
    claim({
      sourceKey: "plummer2023",
      from: 2_900_000,
      to: 2_600_000,
      text: "about 2.9–2.6 million years ago (Nyayanga hippo butchery)",
      method: "radiometric",
      evidence: "WHAT WAS DATED: the layers holding a butchered hippopotamus with Oldowan tools nearby; wear on the tools shows cutting of meat and pounding of plants.",
      strength: "widely_accepted",
      kind: "archaeological",
      whatIsDated: "Butchered animal bones with Oldowan tools",
    }),
  ],
  profile: { topic: "Meat processing", kidSummary: "Scratches on old animal bones show that early humans used sharp stones to cut meat. The oldest certain marks are about 2.6 million years old." },
});

const fire = milestoneRecord({
  slug: ms("controlled-fire"),
  title: "Using and making fire",
  summary: "Burned bone and ash inside a South African cave show fire in use a million years ago; the oldest evidence of making fire is 400,000 years old.",
  description:
    "Fire gave warmth, light, protection and cooked food. But natural fires are common, so archaeologists look for burning in places lightning cannot reach, or in repeated hearths.\n\n" +
    "THE EVIDENCE: Wonderwerk Cave, South Africa, about a million years ago — burned bone and plant ash deep inside a cave, with Acheulean tools. Gesher Benot Ya'aqov, Israel, about 790,000 years ago — clusters of burned flint and seeds, repeated over many layers. Barnham, England, about 400,000 years ago — heated clay and fire-cracked flint with iron pyrite, a mineral that makes sparks when struck against flint: the oldest evidence of fire being made, not only collected.\n\n" +
    "OLDER CLAIMS: reddened earth at East African sites of about 1.5 million years has been proposed as fire, but could be natural.",
  lane: "technology",
  tags: ["achievement", "fire"],
  claims: [
    claim({
      sourceKey: "berna2012",
      from: 1_000_000,
      text: "about 1 million years ago (Wonderwerk Cave)",
      method: "palaeomagnetism",
      evidence: "WHAT WAS DATED: the cave sediments, by magnetic reversals and cosmogenic burial dating; the burning itself was identified under the microscope.",
      strength: "widely_accepted",
      kind: "archaeological",
      whatIsDated: "Burned bone and plant ash inside Wonderwerk Cave",
    }),
    claim({
      sourceKey: "goreninbar2004",
      from: 790_000,
      text: "about 790,000 years ago (Gesher Benot Ya'aqov)",
      method: "palaeomagnetism",
      evidence: "WHAT WAS DATED: lake sediments with the Brunhes–Matuyama magnetic reversal (about 780,000 years) running through them; burned flint clustered in the same spots layer after layer suggests hearths.",
      strength: "widely_accepted",
      kind: "archaeological",
      whatIsDated: "Clusters of burned flint, wood and seeds",
    }),
    claim({
      sourceKey: "davis2025",
      from: 400_000,
      text: "fire-making by about 400,000 years ago (Barnham)",
      method: "luminescence",
      evidence: "WHAT WAS DATED: the sediments around a patch of heated clay, by luminescence and their position in the Ice Age sequence. Iron pyrite, which does not occur naturally there, suggests people brought it to strike sparks.",
      strength: "preliminary",
      kind: "archaeological",
      whatIsDated: "A hearth area with heated clay and pyrite",
    }),
  ],
  profile: { topic: "Fire", kidSummary: "People were using fire inside a cave in South Africa about a million years ago. The oldest sign of people starting a fire themselves is about 400,000 years old, in England." },
});

const cooking = milestoneRecord({
  slug: ms("cooking"),
  title: "Cooking food",
  summary: "Fish teeth heated at cooking temperatures 780,000 years ago, and roasted roots 170,000 years ago, are the oldest direct evidence of cooking.",
  description:
    "Cooking makes food softer and releases more energy from it. Some scientists argue cooking must be very old because it explains the smaller teeth and guts of Homo erectus, but direct evidence is much rarer than evidence for fire.\n\n" +
    "THE EVIDENCE: at Gesher Benot Ya'aqov, Israel, the crystal structure of fish teeth shows they were heated to the low temperatures of cooking rather than burned. At Border Cave, South Africa, charred starchy rhizomes of a wild plant (Hypoxis) lie in hearths about 170,000 years old — roasted vegetables.",
  lane: "technology",
  tags: ["achievement", "fire", "diet"],
  claims: [
    claim({
      sourceKey: "zohar2022",
      from: 780_000,
      text: "about 780,000 years ago (cooked fish, Gesher Benot Ya'aqov)",
      method: "palaeomagnetism",
      evidence: "WHAT WAS DATED: the lake sediments by the magnetic reversal running through them. The heating was measured in the fish teeth's enamel crystals.",
      strength: "preliminary",
      kind: "archaeological",
      whatIsDated: "Heated fish teeth",
    }),
    claim({
      sourceKey: "wadley2020",
      from: 170_000,
      text: "about 170,000 years ago (roasted roots, Border Cave)",
      method: "luminescence",
      evidence: "WHAT WAS DATED: the hearth layers, by electron spin resonance and luminescence in the cave's long sequence.",
      strength: "widely_accepted",
      kind: "archaeological",
      whatIsDated: "Charred starchy rhizomes in hearths",
    }),
  ],
  profile: { topic: "Cooking", kidSummary: "People were cooking fish in Israel about 780,000 years ago, and roasting vegetables in South Africa 170,000 years ago." },
});

const hunting = milestoneRecord({
  slug: ms("hunting-weapons"),
  title: "Hunting weapons",
  summary: "Stone spear tips half a million years old, and wooden throwing spears now re-dated to about 200,000 years.",
  description:
    "Spears let people hunt large animals from a distance. Stone points fixed to wooden shafts (hafting) are a sign of planning several steps ahead.\n\n" +
    "THE EVIDENCE: at Kathu Pan 1, South Africa, stone points about 500,000 years old have damage at the tips like that of spear points. At Schöningen, Germany, ten wooden throwing spears were found in 1994–1998 with butchered horses — first dated to 400,000 years, then to about 300,000, and in 2025 re-dated to about 200,000 years, which makes them the work of early Neanderthals.",
  lane: "technology",
  tags: ["achievement", "hunting", "spears"],
  claims: [
    claim({
      sourceKey: "wilkins2012",
      from: 500_000,
      text: "about 500,000 years ago (hafted stone points, Kathu Pan 1)",
      method: "luminescence",
      evidence: "WHAT WAS DATED: the sediments by luminescence and a tooth by combined uranium-series/ESR. The damage pattern on the points is what suggests spears.",
      strength: "under_debate",
      kind: "archaeological",
      whatIsDated: "Stone points with impact damage",
    }),
    claim({
      sourceKey: "hutson2025",
      citations: [{ sourceKey: "thieme1997", relation: "context", note: "The original find and the earlier 400,000-year estimate." }],
      from: 200_000,
      text: "about 200,000 years ago (Schöningen spears, 2025 re-dating)",
      method: "luminescence",
      evidence: "WHAT WAS DATED: the lake sediments holding the spears, by new luminescence and amino-acid dating that place the layer in a later warm period than previously thought.",
      strength: "widely_accepted",
      kind: "archaeological",
      whatIsDated: "Wooden spears with butchered horses",
    }),
    claim({
      sourceKey: "thieme1997",
      from: 400_000,
      text: "about 400,000 years ago (Schöningen spears, original estimate)",
      method: "stratigraphic",
      evidence: "WHAT WAS DATED: the Ice Age position of the deposits; superseded by direct dating of the sediments.",
      chronology: "disputed",
      strength: "discredited",
      kind: "archaeological",
      whatIsDated: "Wooden spears with butchered horses",
    }),
  ],
  profile: { topic: "Hunting weapons", kidSummary: "Half a million years ago, people in South Africa were putting stone tips on spears. Wooden spears from Germany show hunters chasing horses about 200,000 years ago." },
});

const wood = milestoneRecord({
  slug: ms("wooden-tools-and-structures"),
  title: "Wooden tools and the first building",
  summary: "Two logs joined by a cut notch at Kalambo Falls, Zambia, at least 476,000 years old — the oldest woodworking structure known.",
  description:
    "Wood rots, so wooden tools are rarely preserved, and early woodworking is probably much older than the evidence. At Kalambo Falls, waterlogged sediments preserved a digging stick, a wedge, a cut log and two logs locked together by a deliberately cut notch — perhaps part of a platform or walkway — made before Homo sapiens existed.",
  lane: "technology",
  tags: ["achievement", "wood", "shelter"],
  claims: [
    claim({
      sourceKey: "barham2023",
      from: 476_000,
      text: "at least 476,000 years ago (Kalambo Falls)",
      method: "luminescence",
      evidence: "WHAT WAS DATED: the sand burying the wood, by luminescence. It is a minimum age for the structure.",
      strength: "widely_accepted",
      kind: "archaeological",
      whatIsDated: "Notched logs and wooden tools",
    }),
  ],
  profile: { topic: "Wooden tools", kidSummary: "Almost half a million years ago, someone in Zambia cut a notch in a log to fit another log into it — the oldest wooden building work ever found." },
});

const shelters = milestoneRecord({
  slug: ms("shelters"),
  title: "Shelters and huts",
  summary: "The oldest well-preserved huts, with grass bedding, are 23,000 years old; much older shelters are proposed but harder to prove.",
  description:
    "Caves and rock overhangs were used as shelters for hundreds of thousands of years, but built shelters leave faint traces. At Ohalo II, on the Sea of Galilee, six brush huts burned and flooded about 23,000 years ago, preserving their floors with beds of grass. Earlier structures — the Kalambo Falls logs, for example — may have been part of shelters, but their purpose is unknown.",
  lane: "technology",
  tags: ["achievement", "shelter"],
  claims: [
    claim({
      sourceKey: "nadel2004",
      from: 23_000,
      text: "about 23,000 years ago (Ohalo II huts)",
      method: "radiocarbon",
      evidence: "WHAT WAS DATED: charred plant remains on the hut floors, by radiocarbon (calibrated).",
      strength: "well_established",
      kind: "archaeological",
      whatIsDated: "Hut floors with grass bedding",
    }),
  ],
  profile: { topic: "Shelters", kidSummary: "About 23,000 years ago, people by a lake in Israel built huts from branches and slept on beds of grass." },
});

const clothing = milestoneRecord({
  slug: ms("clothing"),
  title: "Clothing",
  summary: "Clothes do not survive, but lice DNA and skin-working tools suggest people wore them by about 120,000–90,000 years ago.",
  description:
    "Clothes made from skins or plants almost never survive, so their age is worked out indirectly.\n\n" +
    "THE CLUES: clothing lice, which live only in clothes, split from head lice at least 83,000 and possibly 170,000 years ago (a genetic estimate). At Contrebandiers Cave in Morocco, bone tools shaped for scraping hides, and carnivore bones with skinning marks, show skins and furs being prepared 120,000–90,000 years ago. Sewing needles appear much later, about 40,000 years ago.",
  lane: "technology",
  tags: ["achievement", "clothing"],
  claims: [
    claim({
      sourceKey: "toups2011",
      from: 170_000,
      to: 83_000,
      text: "between about 170,000 and 83,000 years ago (clothing lice)",
      method: "genetic",
      evidence: "WHAT WAS DATED: the split between head and clothing lice, from the number of DNA differences between them and an assumed mutation rate.",
      strength: "preliminary",
      kind: "genetic",
      whatIsDated: "The origin of clothing lice",
    }),
    claim({
      sourceKey: "hallett2021",
      from: 120_000,
      to: 90_000,
      text: "about 120,000–90,000 years ago (hide-working tools, Contrebandiers Cave)",
      method: "luminescence",
      evidence: "WHAT WAS DATED: the cave layers by luminescence. The tool shapes and skinning marks are the evidence of skin preparation.",
      strength: "widely_accepted",
      kind: "archaeological",
      whatIsDated: "Bone tools for working hides",
    }),
  ],
  profile: { topic: "Clothing", kidSummary: "Clothes rot away, but scientists found tools for cleaning animal skins in Morocco that are over 90,000 years old. Even the DNA of clothes lice helps tell the story." },
});

const pigments = milestoneRecord({
  slug: ms("pigments"),
  title: "Using colour: ochre and pigments",
  summary: "Red and black pigment rocks carried to Olorgesailie, Kenya, about 320,000 years ago.",
  description:
    "Ochre — red and yellow iron-rich earth — was ground into powder for colouring bodies, objects or hides, or for glue and sunscreen. Its use is one of the oldest signs of behaviour beyond survival.\n\n" +
    "At Olorgesailie, Kenya, around 320,000–305,000 years ago, people brought red and black pigment rocks to the site and ground them. Ochre use became widespread in Africa after about 160,000 years ago (see the linked record from the Early Homo sapiens track).",
  lane: "modern",
  tags: ["achievement", "pigment", "ochre", "symbolic behaviour"],
  claims: [
    claim({
      sourceKey: "brooks2018",
      from: 320_000,
      to: 305_000,
      text: "about 320,000–305,000 years ago (Olorgesailie)",
      method: "radiometric",
      evidence: "WHAT WAS DATED: volcanic ash in the Olorgesailie sediments, by argon-argon, with uranium-series.",
      strength: "widely_accepted",
      kind: "archaeological",
      whatIsDated: "Ground pigment rocks",
    }),
  ],
  profile: { topic: "Pigments", kidSummary: "More than 300,000 years ago, people in Kenya collected red and black rocks and ground them into coloured powder." },
});

const jewellery = milestoneRecord({
  slug: ms("jewellery"),
  title: "Jewellery and ornaments",
  summary: "Shell beads at least 142,000 years old in Morocco, and eagle-talon jewellery made by Neanderthals 130,000 years ago.",
  description:
    "Beads and pendants say something about the wearer — group, status, identity — which makes them strong evidence of symbolic thinking.\n\n" +
    "THE EVIDENCE: at Bizmoune Cave, Morocco, perforated sea-snail shells at least 142,000 years old, many with ochre and wear from stringing — the oldest beads known. At Krapina, Croatia, white-tailed eagle talons with cut marks and polish about 130,000 years old show Neanderthals made ornaments too.",
  lane: "modern",
  tags: ["achievement", "ornaments", "symbolic behaviour"],
  claims: [
    claim({
      sourceKey: "sehasseh2021",
      from: 142_000,
      text: "at least 142,000 years ago (Bizmoune Cave beads)",
      method: "uranium_series",
      evidence: "WHAT WAS DATED: mineral crusts on the layers above the beads, by uranium-thorium — a minimum age.",
      strength: "widely_accepted",
      kind: "archaeological",
      whatIsDated: "Perforated shell beads",
    }),
    claim({
      sourceKey: "radovcic2015",
      from: 130_000,
      text: "about 130,000 years ago (Krapina eagle talons, Neanderthal)",
      method: "uranium_series",
      evidence: "WHAT WAS DATED: Neanderthal teeth from the same layers, by uranium-series and ESR. The cut marks and polish are the evidence of use as jewellery.",
      strength: "widely_accepted",
      kind: "archaeological",
      whatIsDated: "Cut and polished eagle talons",
    }),
  ],
  profile: { topic: "Jewellery", kidSummary: "People in Morocco made necklaces from shells at least 142,000 years ago. Neanderthals in Croatia wore eagle claws." },
});

const burial = milestoneRecord({
  slug: ms("burial"),
  title: "Burying the dead",
  summary: "The oldest secure burials are about 120,000–90,000 years old in the Levant; the oldest in Africa is a child buried 78,000 years ago.",
  description:
    "A deliberate burial — a dug pit, a body placed with care — shows people treating the dead in a special way.\n\n" +
    "THE EVIDENCE: at Qafzeh and Skhul in Israel, early Homo sapiens were buried about 120,000–90,000 years ago, some with ochre and shells (see the linked record). At Panga ya Saidi in Kenya, a child about three years old ('Mtoto') was laid in a pit on their side, head apparently on a pillow, about 78,000 years ago. Neanderthals also buried some of their dead.\n\n" +
    "DISPUTED: the claim that small-brained Homo naledi buried its dead about 300,000–240,000 years ago (see the disputed claims).",
  lane: "modern",
  tags: ["achievement", "burial", "symbolic behaviour"],
  claims: [
    claim({
      sourceKey: "martinon2021",
      from: 78_000,
      text: "about 78,000 years ago (Mtoto, Panga ya Saidi)",
      method: "luminescence",
      evidence: "WHAT WAS DATED: the sediment filling the grave pit, by luminescence. The pit's shape and the body's position are the evidence of burial.",
      strength: "well_established",
      kind: "archaeological",
      whatIsDated: "The child's burial pit",
    }),
    claim({
      sourceKey: "berger2025burial",
      citations: [{ sourceKey: "martinon2024", relation: "disputes", note: "The case against." }],
      from: 300_000,
      to: 236_000,
      text: "about 300,000–236,000 years ago (Homo naledi, disputed)",
      method: "uranium_series",
      evidence: "WHAT IS CLAIMED: oval pits with articulated bodies in the Rising Star caves, read as graves. Reviewers judged the evidence incomplete.",
      chronology: "disputed",
      strength: "under_debate",
      kind: "archaeological",
      whatIsDated: "Proposed graves in the Rising Star caves",
    }),
  ],
  profile: { topic: "Burial", kidSummary: "About 78,000 years ago, a small child in Kenya was carefully laid in a grave, as if asleep. Some people were burying their dead even earlier, in Israel." },
});

const symbolic = milestoneRecord({
  slug: ms("symbolic-engraving"),
  title: "Symbolic marks and engraving",
  summary: "A zigzag scratched on a shell by Homo erectus half a million years ago; cross-hatched ochre at Blombos Cave 100,000–75,000 years ago.",
  description:
    "Abstract patterns are hard to explain as anything but deliberate marks — perhaps symbols.\n\n" +
    "THE EVIDENCE: on Java, a freshwater mussel shell collected in the 1890s at Trinil, the site of the first Homo erectus, carries an engraved zigzag about 540,000–430,000 years old. At Blombos Cave, South Africa, pieces of ochre were engraved with cross-hatching about 100,000–75,000 years ago. Whether the Trinil zigzag was meant as a symbol cannot be known.",
  lane: "modern",
  tags: ["achievement", "engraving", "symbolic behaviour"],
  claims: [
    claim({
      sourceKey: "joordens2015",
      from: 540_000,
      to: 430_000,
      text: "about 540,000–430,000 years ago (Trinil shell, Homo erectus)",
      method: "radiometric",
      evidence: "WHAT WAS DATED: sediment inside the shells (argon-argon) and the shells themselves (luminescence).",
      strength: "preliminary",
      kind: "archaeological",
      whatIsDated: "An engraved freshwater shell",
    }),
    claim({
      sourceKey: "henshilwood2009",
      from: 100_000,
      to: 75_000,
      text: "about 100,000–75,000 years ago (Blombos engraved ochre)",
      method: "luminescence",
      evidence: "WHAT WAS DATED: the cave layers, by luminescence and thermoluminescence on burnt stone.",
      strength: "well_established",
      kind: "archaeological",
      whatIsDated: "Engraved ochre pieces",
    }),
  ],
  profile: { topic: "Symbolic behaviour", kidSummary: "Half a million years ago, someone scratched a zigzag on a shell. About 100,000 years ago, people in South Africa carved criss-cross patterns into red rocks." },
});

const art = milestoneRecord({
  slug: ms("art"),
  title: "Drawing and cave art",
  summary: "A crayon drawing 73,000 years old; hand stencils in Indonesia nearly 68,000 years old; painted stories 51,200 years old.",
  description:
    "THE EVIDENCE: at Blombos Cave, a cross-hatched pattern drawn with an ochre crayon on a stone flake about 73,000 years ago — the oldest known drawing. In Sulawesi and Muna, Indonesia, hand stencils and paintings have been dated by uranium-series on mineral crusts formed over them: a hand stencil at least 67,800 years old on Muna, and a scene of people and a pig at least 51,200 years old at Leang Karampuang — the oldest known story told in pictures.\n\n" +
    "DISPUTED: red marks in three Spanish caves dated to over 64,000 years, before modern humans reached Europe, would make Neanderthals the artists; other researchers dispute the dates.",
  lane: "modern",
  tags: ["achievement", "art", "rock art", "symbolic behaviour"],
  claims: [
    claim({
      sourceKey: "henshilwood2018",
      from: 73_000,
      text: "about 73,000 years ago (Blombos drawing)",
      method: "luminescence",
      evidence: "WHAT WAS DATED: the cave layer the flake came from, by luminescence.",
      strength: "well_established",
      kind: "archaeological",
      whatIsDated: "An ochre drawing on a stone flake",
    }),
    claim({
      sourceKey: "natgeo_muna2026",
      from: 67_800,
      text: "at least 67,800 years ago (Muna hand stencil)",
      method: "uranium_series",
      evidence: "WHAT WAS DATED: a mineral crust formed over the stencil, by laser-ablation uranium-series — a minimum age. Announced in January 2026; its dating has since been challenged.",
      strength: "preliminary",
      kind: "archaeological",
      whatIsDated: "Mineral crust over a hand stencil",
    }),
    claim({
      sourceKey: "oktaviana2024",
      from: 51_200,
      text: "at least 51,200 years ago (Leang Karampuang narrative scene)",
      method: "uranium_series",
      evidence: "WHAT WAS DATED: mineral crusts over the painting, by laser-ablation uranium-series — a minimum age.",
      strength: "widely_accepted",
      kind: "archaeological",
      whatIsDated: "Mineral crust over a painted scene",
    }),
    claim({
      sourceKey: "hoffmann2018",
      citations: [{ sourceKey: "white2020", relation: "disputes", note: "Disputes the dates and the attribution." }],
      from: 64_000,
      text: "over 64,000 years ago (Spanish cave marks, attributed to Neanderthals)",
      method: "uranium_series",
      evidence: "WHAT WAS DATED: carbonate crusts over red marks in La Pasiega, Maltravieso and Ardales caves. Critics argue the method can overestimate ages.",
      chronology: "disputed",
      strength: "under_debate",
      kind: "archaeological",
      whatIsDated: "Crusts over red cave marks",
    }),
  ],
  profile: { topic: "Art", kidSummary: "The oldest drawing is a pattern made with a red crayon 73,000 years ago. In Indonesia, people painted hand outlines and hunting stories on cave walls over 50,000 years ago." },
});

const music = milestoneRecord({
  slug: ms("music"),
  title: "Music: the first instruments",
  summary: "Bird-bone and ivory flutes from German caves, about 43,000–40,000 years old, are the oldest known musical instruments.",
  description:
    "Singing and drumming leave no trace, so the oldest evidence of music is instruments. Flutes made from a griffon vulture's wing bone and from mammoth ivory come from Hohle Fels and Geißenklösterle in the Swabian Jura, from layers made by early modern humans.\n\n" +
    "DISPUTED: a cave-bear bone with holes from Divje Babe, Slovenia, about 50,000–60,000 years old, has been proposed as a Neanderthal flute; others argue the holes were bitten by carnivores.",
  lane: "modern",
  tags: ["achievement", "music"],
  claims: [
    claim({
      sourceKey: "higham2012",
      citations: [{ sourceKey: "conard2009", relation: "supports", note: "The Hohle Fels vulture-bone flute." }],
      from: 43_000,
      to: 42_000,
      text: "about 43,000–42,000 years ago (Geißenklösterle flutes)",
      method: "radiocarbon",
      evidence: "WHAT WAS DATED: bones from the flute layers, by radiocarbon (calibrated).",
      strength: "well_established",
      kind: "archaeological",
      whatIsDated: "Layers holding bone and ivory flutes",
    }),
    claim({
      sourceKey: "derrico1998",
      from: 55_000,
      text: "about 55,000 years ago (Divje Babe 'flute', disputed)",
      method: "estimate",
      evidence: "WHAT IS CLAIMED: a perforated cave-bear femur in a Neanderthal layer. D'Errico and colleagues argue carnivore teeth made the holes.",
      chronology: "disputed",
      strength: "under_debate",
      kind: "archaeological",
      whatIsDated: "A cave-bear bone with holes",
    }),
  ],
  profile: { topic: "Music", kidSummary: "The oldest musical instruments are flutes made from bird bones and mammoth tusks, played in German caves over 40,000 years ago." },
});

const water = milestoneRecord({
  slug: ms("water-crossings"),
  title: "Crossing the sea",
  summary: "Stone tools on Flores a million years ago mean someone crossed open sea; modern humans reached Australia by boat about 65,000–47,000 years ago.",
  description:
    "Some islands were never joined to the mainland, even when sea levels were lowest. Finding human traces on them means people crossed open water — on purpose or by accident on rafts of vegetation.\n\n" +
    "THE EVIDENCE: on Flores, Indonesia, stone tools at Wolo Sege about a million years old, before Homo floresiensis. Reaching Australia and New Guinea (Sahul) needed several sea crossings of up to 90 km: Madjedbebe's luminescence dates say about 65,000 years ago; other researchers say the reliable evidence begins about 50,000–47,000 years ago.\n\n" +
    "DISPUTED: handaxe-like tools on Crete in deposits proposed to be at least 130,000 years old.",
  lane: "technology",
  tags: ["achievement", "seafaring", "islands"],
  claims: [
    claim({
      sourceKey: "brumm2010",
      from: 1_000_000,
      text: "about 1 million years ago (Wolo Sege, Flores)",
      method: "radiometric",
      evidence: "WHAT WAS DATED: volcanic ash above the tools, by argon-argon. Flores was never connected to Asia, so its first toolmakers crossed the sea.",
      strength: "widely_accepted",
      kind: "archaeological",
      whatIsDated: "Stone tools on Flores",
    }),
    claim({
      sourceKey: "clarkson2017",
      citations: [{ sourceKey: "oconnell2018", relation: "disputes", note: "Argues for about 50,000–47,000 years." }],
      from: 65_000,
      text: "about 65,000 years ago (Madjedbebe, Australia)",
      method: "luminescence",
      evidence: "WHAT WAS DATED: sand grains around the lowest artefacts at Madjedbebe, by single-grain luminescence. Critics argue artefacts may have moved down through the sand.",
      strength: "under_debate",
      kind: "archaeological",
      whatIsDated: "The lowest artefacts at Madjedbebe",
    }),
    claim({
      sourceKey: "strasser2010",
      from: 130_000,
      text: "at least 130,000 years ago (Crete, disputed)",
      method: "stratigraphic",
      evidence: "WHAT IS CLAIMED: stone tools in soils on Crete, an island since long before humans existed. The age is estimated from the soils, and is debated.",
      chronology: "disputed",
      strength: "under_debate",
      kind: "archaeological",
      whatIsDated: "Stone tools in old soils on Crete",
    }),
  ],
  profile: { topic: "Sea crossings", kidSummary: "A million years ago, early humans somehow crossed the sea to the island of Flores. Modern humans paddled or sailed to Australia over 47,000 years ago." },
});

const trade = milestoneRecord({
  slug: ms("long-distance-exchange"),
  title: "Carrying materials long distances",
  summary: "Obsidian moved 25–95 km to Olorgesailie, Kenya, about 320,000 years ago — perhaps the first sign of exchange between groups.",
  description:
    "Finding stone that came from far away is evidence of travel or of exchange between groups. At Olorgesailie, obsidian (volcanic glass) for small tools came from sources 25 to 95 km away, around 320,000–305,000 years ago, much further than earlier toolmakers carried stone. Whether it was traded or collected on long journeys cannot be told from the stones alone.",
  lane: "technology",
  tags: ["achievement", "exchange", "obsidian"],
  claims: [
    claim({
      sourceKey: "brooks2018",
      from: 320_000,
      to: 305_000,
      text: "about 320,000–305,000 years ago (Olorgesailie obsidian)",
      method: "radiometric",
      evidence: "WHAT WAS DATED: volcanic ash in the sediments, by argon-argon. The obsidian's sources were identified by its chemistry.",
      strength: "widely_accepted",
      kind: "archaeological",
      whatIsDated: "Obsidian tools from distant sources",
    }),
  ],
  profile: { topic: "Long-distance exchange", kidSummary: "About 320,000 years ago, people in Kenya used shiny black volcanic glass brought from up to 95 km away. They may have swapped it with other groups." },
});

const language = milestoneRecord({
  slug: ms("language"),
  title: "Language",
  summary: "Words leave no fossils. Clues from throat bones, genes and the spread of symbols suggest language by at least 135,000 years ago — perhaps much earlier.",
  description:
    "No-one knows when people began to speak. The evidence is indirect:\n\n" +
    "• ANATOMY: a Neanderthal hyoid (throat) bone from Kebara Cave, Israel, about 60,000 years old, is shaped like ours, so Neanderthals may have had the physical ability to speak.\n" +
    "• GENES: the FOXP2 gene, involved in speech, has the human version in Neanderthals and Denisovans too; its timing proved more complicated than first thought.\n" +
    "• POPULATIONS: all living humans have language, and the deepest split among living populations is about 135,000 years old, so the capacity must be at least that old (Miyagawa and colleagues 2025).\n\n" +
    "Many researchers think some form of language is much older; others link it to the spread of symbols after about 100,000 years. It remains one of the great open questions.",
  lane: "modern",
  tags: ["achievement", "language"],
  claims: [
    claim({
      sourceKey: "miyagawa2025",
      from: 135_000,
      text: "capacity for language by at least 135,000 years ago",
      method: "genetic",
      evidence: "WHAT IS ARGUED: every living population has language, and genetic studies place the first split among living populations at about 135,000 years; so the capacity existed before that split.",
      strength: "speculative",
      kind: "genetic",
      whatIsDated: "The earliest population split among living humans",
    }),
    claim({
      sourceKey: "arensburg1989",
      from: 60_000,
      text: "about 60,000 years ago (Kebara Neanderthal hyoid)",
      method: "luminescence",
      evidence: "WHAT WAS DATED: the Kebara Cave layers, by thermoluminescence. A modern-shaped hyoid shows the anatomy for speech was possible, not that it was used.",
      strength: "speculative",
      kind: "fossil",
      whatIsDated: "A Neanderthal throat bone",
    }),
  ],
  profile: { topic: "Language", kidSummary: "Nobody knows exactly when people first talked, because words don't leave fossils. Clues from bones and genes suggest it was at least 135,000 years ago." },
});

const agriculture = milestoneRecord({
  slug: ms("agriculture"),
  title: "Farming",
  summary: "Farming began independently in several regions from about 11,500 years ago; trial cultivation may go back 23,000 years.",
  description:
    "Farming — sowing and harvesting crops and keeping animals — began separately in at least several places: the Fertile Crescent of south-west Asia (wheat, barley, lentils, sheep, goats) from about 11,500 years ago; Mexico (squash from about 10,000 years ago, later maize); China (rice and millet); New Guinea (taro, bananas); and parts of Africa and South America.\n\n" +
    "OLDER CLUES: at Ohalo II, Israel, about 23,000 years ago, weeds of cultivated fields grew among wild cereals people were gathering, suggesting small-scale trial cultivation long before farming took hold.",
  lane: "modern",
  tags: ["achievement", "farming", "Neolithic"],
  claims: [
    claim({
      sourceKey: "snir2015",
      from: 23_000,
      text: "trial cultivation about 23,000 years ago (Ohalo II)",
      method: "radiocarbon",
      evidence: "WHAT WAS DATED: charred plant remains at Ohalo II, by radiocarbon. The weed species are the evidence of cultivated plots.",
      strength: "preliminary",
      kind: "archaeological",
      whatIsDated: "Seeds of cultivation weeds",
    }),
    claim({
      sourceKey: "zeder2011",
      from: 11_500,
      text: "about 11,500 years ago (Fertile Crescent)",
      method: "radiocarbon",
      evidence: "WHAT WAS DATED: domesticated seeds and animal bones from early farming villages, by radiocarbon.",
      strength: "well_established",
      kind: "archaeological",
      whatIsDated: "Domesticated plants and animals",
    }),
    claim({
      sourceKey: "smith1997",
      from: 10_000,
      text: "about 10,000 years ago (squash, Mexico)",
      method: "radiocarbon",
      evidence: "WHAT WAS DATED: domesticated squash seeds from Guilá Naquitz cave, by accelerator radiocarbon.",
      strength: "well_established",
      kind: "archaeological",
      whatIsDated: "Domesticated squash seeds",
    }),
    claim({
      sourceKey: "denham2003",
      from: 7_000,
      text: "about 7,000 years ago (Kuk Swamp, New Guinea)",
      method: "radiocarbon",
      evidence: "WHAT WAS DATED: planting mounds and plant remains at Kuk Swamp, by radiocarbon; earlier plant management there goes back further.",
      strength: "widely_accepted",
      kind: "archaeological",
      whatIsDated: "Cultivation mounds and crops",
    }),
  ],
  profile: { topic: "Farming", kidSummary: "People started farming in several different parts of the world on their own, starting about 11,500 years ago in the Middle East." },
});

const settlements = milestoneRecord({
  slug: ms("permanent-settlements"),
  title: "Living in villages all year round",
  summary: "The Natufians of the Levant built stone-founded houses and lived in villages from about 15,000 years ago — before farming.",
  description:
    "For most of human history people moved with the seasons. The Natufians of the eastern Mediterranean built round houses with stone foundations, stored food, buried their dead beneath their homes, and lived in the same places year-round from about 15,000 years ago — while still hunting and gathering. Monumental sites such as Göbekli Tepe (linked) followed, built by people who had not yet fully become farmers.",
  lane: "modern",
  tags: ["achievement", "villages", "Natufian"],
  claims: [
    claim({
      sourceKey: "baryosef1998",
      from: 15_000,
      text: "about 15,000 years ago (Natufian villages)",
      method: "radiocarbon",
      evidence: "WHAT WAS DATED: charcoal and bone from Natufian houses, by radiocarbon (calibrated).",
      strength: "well_established",
      kind: "archaeological",
      whatIsDated: "Natufian house floors",
    }),
  ],
  profile: { topic: "Settlements", kidSummary: "About 15,000 years ago, people in the Middle East started living in the same village all year, in round stone houses." },
});

export const MILESTONE_EVENTS: SeedEvent[] = [
  walking,
  stoneTools,
  meat,
  fire,
  cooking,
  hunting,
  wood,
  shelters,
  clothing,
  pigments,
  jewellery,
  burial,
  symbolic,
  art,
  music,
  water,
  trade,
  language,
  agriculture,
  settlements,
];

const rel = (from: string, to: string, note: string): SeedEventLink => ({ from, to, relation: "related", note });

export const MILESTONE_LINKS: SeedEventLink[] = [
  rel(ms("walking-upright"), specimenSlug("laetoli-footprints"), "The footprints are the clearest evidence of upright walking."),
  rel(ms("walking-upright"), specimenSlug("ardi"), "Ardi combines upright walking with a grasping big toe."),
  rel(ms("walking-upright"), sp("sahelanthropus-tchadensis"), "Whether Toumaï walked upright is argued."),
  rel(ms("walking-upright"), sp("orrorin-tugenensis"), "The Orrorin thigh bones suggest bipedalism 6 million years ago."),
  rel(ms("stone-tools"), specimenSlug("ledi-geraru-jaw"), "The oldest Homo jaw and some of the oldest Oldowan tools come from the same area."),
  rel(ms("stone-tools"), specimenSlug("olduvai-gorge"), "Olduvai Gorge gave the Oldowan tradition its name."),
  rel(ms("stone-tools"), sp("paranthropus-boisei"), "Paranthropus teeth lie with the Nyayanga tools; who made them is open."),
  rel(ms("stone-tools"), "acheulean-technology-established", "The next great stone-tool tradition: handaxes, from about 1.76 million years ago."),
  rel(ms("meat-processing"), ms("stone-tools"), "Butchery and stone tools appear together."),
  rel(ms("meat-processing"), "middle-pleistocene-hunting-and-butchery", "Later evidence of organised hunting and butchery."),
  rel(ms("controlled-fire"), ms("cooking"), "Cooking needs fire; the evidence for fire is older than direct evidence for cooking."),
  rel(ms("hunting-weapons"), "middle-pleistocene-hunting-and-butchery", "Middle Pleistocene hunting, from the Deep time track."),
  rel(ms("hunting-weapons"), sp("homo-neanderthalensis"), "The re-dated Schöningen spears were made by early Neanderthals."),
  rel(ms("wooden-tools-and-structures"), ms("shelters"), "The Kalambo logs may have been part of a structure."),
  rel(ms("pigments"), "middle-palaeolithic-ochre-use", "Widespread ochre use, from the Early Homo sapiens track."),
  rel(ms("pigments"), ms("long-distance-exchange"), "Pigments and obsidian appear together at Olorgesailie."),
  rel(ms("jewellery"), "early-shell-beads-and-ornaments", "Early shell beads across Africa and the Levant, from the Early Homo sapiens track."),
  rel(ms("burial"), "qafzeh-and-skhul-burials", "The Qafzeh and Skhul burials, from the Early Homo sapiens track."),
  rel(ms("burial"), specimenSlug("rising-star"), "The disputed Homo naledi burial claim."),
  rel(ms("symbolic-engraving"), sp("homo-erectus"), "The Trinil shell was engraved by Homo erectus."),
  rel(ms("symbolic-engraving"), ms("art"), "Engraving leads to drawing and painting."),
  rel(ms("art"), sp("homo-neanderthalensis"), "The disputed Spanish cave art would be Neanderthal."),
  rel(ms("water-crossings"), sp("homo-floresiensis"), "The Flores toolmakers' descendants may have been Homo floresiensis."),
  rel(ms("water-crossings"), "first-arrival-in-sahul", "The first arrival in Australia and New Guinea, from the Early Australia track."),
  rel(ms("language"), sp("homo-neanderthalensis"), "The Kebara hyoid is a Neanderthal's."),
  rel(ms("agriculture"), ms("permanent-settlements"), "Villages came before farming in the Levant."),
  rel(ms("permanent-settlements"), "gobekli-tepe-enclosures", "Göbekli Tepe, built by people on the threshold of farming."),
];

export const MILESTONES_SECTION: Section = { sources: [], events: MILESTONE_EVENTS, links: MILESTONE_LINKS };
