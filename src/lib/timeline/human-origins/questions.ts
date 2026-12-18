// THE BIG QUESTIONS — the brief's ten, each answered in plain words for a
// child and more fully for an adult, and each linked to the records that hold
// the evidence. Answers say what is known, and where knowledge stops.

import { discoverySlug, specimenSlug } from "./discoveries";
import { ms } from "./milestones";
import { mg } from "./migration";
import { sp } from "./species";

export type OriginsQuestion = {
  key: string;
  question: string;
  kid: string;
  adult: string;
  /** Records to open, by slug. */
  links: string[];
};

export const ORIGINS_QUESTIONS: OriginsQuestion[] = [
  {
    key: "only-humans",
    question: "Were we ever the only humans?",
    kid: "Not for most of history! Until about 40,000 years ago there were several kinds of humans alive at the same time. Today we are the only one left.",
    adult:
      "For most of the last two million years several human species lived at once. Around 100,000 years ago there were at least five or six: Homo sapiens in Africa, Neanderthals in western Eurasia, Denisovans in Asia, Homo floresiensis on Flores, Homo luzonensis on Luzon, and possibly late Homo erectus on Java. We have been alone only since roughly 40,000–50,000 years ago.",
    links: [sp("homo-sapiens"), sp("homo-neanderthalensis"), sp("denisovans"), sp("homo-floresiensis"), sp("homo-luzonensis")],
  },
  {
    key: "met",
    question: "Could different human species have met?",
    kid: "Yes — and we know they did, because some of them had babies together. Many people today have a little Neanderthal DNA.",
    adult:
      "Ancient DNA proves meetings: modern humans interbred with Neanderthals (mostly around 47,000 years ago) and with Denisovans, and a Neanderthal mother and Denisovan father had a daughter, Denny, about 90,000 years ago. Whether Homo sapiens met Homo floresiensis or Homo luzonensis is unknown; their known ranges come close.",
    links: [mg("interbreeding"), specimenSlug("denisova-cave"), mg("europe")],
  },
  {
    key: "tanzania",
    question: "Which humans lived in Tanzania?",
    kid: "Lots! Lucy's relatives left footprints at Laetoli, and Olduvai Gorge holds 'Nutcracker Man' and Homo habilis. Later humans lived by Lake Ndutu.",
    adult:
      "Tanzania holds some of the richest evidence anywhere: the Laetoli footprints (3.66 million years, probably Australopithecus afarensis); at Olduvai Gorge, Paranthropus boisei and Homo habilis side by side about 1.8 million years ago, then Homo erectus; the Ndutu skull, a Middle Pleistocene human; and stone tools through every period since.",
    links: [specimenSlug("laetoli-footprints"), specimenSlug("olduvai-gorge"), specimenSlug("ndutu-skull"), sp("paranthropus-boisei"), sp("homo-habilis")],
  },
  {
    key: "fire",
    question: "When did people first use fire?",
    kid: "At least a million years ago, inside a cave in South Africa. Making fire on purpose is known from about 400,000 years ago.",
    adult:
      "The oldest secure evidence is burned bone and plant ash inside Wonderwerk Cave about a million years ago, then repeated hearths at Gesher Benot Ya'aqov about 790,000 years ago. The oldest evidence of making fire, rather than collecting it from wildfires, is about 400,000 years old at Barnham, England. Older claims around 1.5 million years ago remain unproven.",
    links: [ms("controlled-fire"), ms("cooking")],
  },
  {
    key: "dating",
    question: "How do scientists know how old bones are?",
    kid: "They measure tiny changes in the rocks and minerals around the bones, which happen at a steady speed, like a slow clock.",
    adult:
      "Fossils are rarely dated directly. Most are dated by the volcanic ash above and below them (argon-argon), by the last time sand grains saw sunlight (luminescence), by uranium in cave crusts, teeth or bones (uranium-series, ESR), by radiocarbon for the last 50,000 years, by reversals of Earth's magnetic field recorded in rock, and by the animals buried with them. Every record here says which method was used and what exactly was dated — open 'Why this date?' on any claim.",
    links: [specimenSlug("lucy"), specimenSlug("little-foot"), specimenSlug("liang-bua")],
  },
  {
    key: "looks",
    question: "What did early humans look like?",
    kid: "Their bones tell us how tall they were and the shape of their faces. Skin colour and hair are usually guesses by artists.",
    adult:
      "Skeletons give height, build, brain size and face shape reliably. Soft tissue does not fossilise, so skin, hair, eyes, lips and ears in reconstructions are informed choices by artists — except where ancient DNA helps (some Neanderthals, recent Homo sapiens). Every reconstruction here is labelled as one, and its caption says which parts are evidence.",
    links: [sp("australopithecus-afarensis"), sp("homo-neanderthalensis"), sp("homo-naledi"), sp("homo-floresiensis")],
  },
  {
    key: "disappear",
    question: "Why did the other humans disappear?",
    kid: "Nobody knows for sure. Climate changes, small groups and competition with our species probably all played a part.",
    adult:
      "There is no single answer. Neanderthals were few, spread thin and genetically low in diversity; they disappeared around 41,000–39,000 years ago as modern humans spread, during unstable climate. Some of their DNA lives on in us, so part of the answer is absorption. For the island species and the Denisovans, the evidence is too thin to say.",
    links: [sp("homo-neanderthalensis"), mg("europe"), mg("interbreeding")],
  },
  {
    key: "dna",
    question: "Do we carry DNA from extinct humans?",
    kid: "Yes! Most people whose families come from outside Africa have a little Neanderthal DNA, and some have Denisovan DNA too.",
    adult:
      "People outside Africa carry about 1–2 per cent Neanderthal DNA; people in New Guinea, Australia and the Philippines carry several per cent Denisovan DNA; Tibetans carry a Denisovan gene variant that helps at high altitude. African populations carry some Neanderthal DNA too, from later back-migration, and possibly traces of other, unidentified archaic groups.",
    links: [mg("interbreeding"), sp("denisovans"), sp("homo-neanderthalensis")],
  },
  {
    key: "intelligence",
    question: "What is the oldest evidence of human intelligence?",
    kid: "Stone tools from over 2.6 million years ago show planning. Patterns scratched on shells and red rocks show people thinking in symbols.",
    adult:
      "It depends what counts. Stone tools (at least 2.6, perhaps 3.3 million years) show planning and skill; long-distance transport of obsidian and pigments at Olorgesailie (320,000 years) suggests networks; an engraved zigzag on a shell by Homo erectus (about 500,000 years) and engraved ochre at Blombos (100,000–75,000 years) suggest symbols; shell beads (142,000 years) show identity and display.",
    links: [ms("stone-tools"), ms("symbolic-engraving"), ms("jewellery"), ms("pigments"), ms("art")],
  },
  {
    key: "undiscovered",
    question: "Could there be older human relatives still undiscovered?",
    kid: "Almost certainly. Fossils only survive in a few lucky places, and huge parts of Africa and Asia have hardly been searched.",
    adult:
      "Very likely. Fossils survive only where sediments buried and preserved them, and most finds come from a few regions (the East African Rift, South African caves). Denisovans were found from DNA before anyone knew their bones; Homo naledi and Homo luzonensis were named only in 2015 and 2019. Genetic studies hint at further 'ghost' populations not yet seen as fossils.",
    links: [sp("denisovans"), sp("homo-naledi"), sp("homo-luzonensis"), discoverySlug("denisova-cave")],
  },
];
