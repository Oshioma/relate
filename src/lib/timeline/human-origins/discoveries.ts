// THE FOSSIL DISCOVERIES — the famous finds, each as TWO linked records:
//
//   specimen-<name>   how old the fossil (or footprint, or site) is, in deep
//                     time, with its own dating claims and "Why this date?";
//   discovery-<name>  when, where and by whom it was found in modern times.
//
// They are joined by a "discovery_of" link (discovery → specimen), and each
// specimen by a "specimen_of" link to its species where one is assigned. Two
// records, not one with two dates, because a timeline that puts Lucy at 1974
// AND 3.2 million years ago on one marker would be lying about one of them.
//
// Jebel Irhoud already exists (the opening of the Origins of the Moors track);
// it is reused by slug as its specimen record, with a specimen profile added,
// rather than duplicated.

import { PREHISTORY } from "../moors-origins/prehistory";
import type { SeedClaim, SeedEvent, SeedEventLink } from "../seed-types";
import type { DiscoveryProfile, SpecimenProfile } from "./profile";
import { claim, discoveryRecord, specimenRecord, yearClaim, type Section } from "./shared";
import { sp } from "./species";

type Find = {
  /** The shared part of both slugs: specimen-<key>, discovery-<key>. */
  key: string;
  name: string;
  specimen: {
    title: string;
    summary: string;
    description: string;
    claims: SeedClaim[];
    profile: Omit<SpecimenProfile, "discoverySlug" | "site" | "country" | "lat" | "lng">;
    eventType?: string;
    eventTypeNote?: string;
    tags?: string[];
  };
  discovery: {
    title: string;
    summary: string;
    description: string;
    claims: SeedClaim[];
    profile: Omit<DiscoveryProfile, "specimenSlug" | "site" | "country" | "lat" | "lng">;
    people?: string[];
  };
  site: string;
  country: string;
  lat: number;
  lng: number;
};

export const specimenSlug = (key: string): string => `specimen-${key}`;
export const discoverySlug = (key: string): string => `discovery-${key}`;

function pair(find: Find): { specimen: SeedEvent; discovery: SeedEvent; links: SeedEventLink[] } {
  const where = { site: find.site, country: find.country, lat: find.lat, lng: find.lng };
  const specimen = specimenRecord({
    slug: specimenSlug(find.key),
    title: find.specimen.title,
    summary: find.specimen.summary,
    description: find.specimen.description,
    lane: "discoveries",
    eventType: find.specimen.eventType,
    eventTypeNote: find.specimen.eventTypeNote,
    tags: ["fossil", "specimen", ...(find.specimen.tags ?? [])],
    locationName: `${find.site}, ${find.country}`,
    claims: find.specimen.claims,
    profile: { ...find.specimen.profile, ...where, discoverySlug: discoverySlug(find.key) },
  });
  const discovery = discoveryRecord({
    slug: discoverySlug(find.key),
    title: find.discovery.title,
    summary: find.discovery.summary,
    description: find.discovery.description,
    lane: "discoveries",
    tags: ["discovery", "history of science"],
    locationName: `${find.site}, ${find.country}`,
    people: find.discovery.people,
    claims: find.discovery.claims,
    profile: { ...find.discovery.profile, ...where, specimenSlug: specimenSlug(find.key) },
  });
  const links: SeedEventLink[] = [
    {
      from: discovery.slug,
      to: specimen.slug,
      relation: "discovery_of",
      viewpoint: "conventional",
      note: `When ${find.name} was found, and how old it is, are two different dates on two linked records.`,
    },
  ];
  if (find.specimen.profile.speciesSlug) {
    links.push({
      from: specimen.slug,
      to: find.specimen.profile.speciesSlug,
      relation: "specimen_of",
      viewpoint: "conventional",
      note: `${find.name} is assigned to this species.`,
    });
  }
  return { specimen, discovery, links };
}

// ---------------------------------------------------------------------------
// The finds, oldest first
// ---------------------------------------------------------------------------

const FINDS: Find[] = [
  {
    key: "toumai",
    name: "Toumaï",
    site: "Toros-Ménalla, Djurab Desert",
    country: "Chad",
    lat: 16.25,
    lng: 17.5,
    specimen: {
      title: "Toumaï skull (Sahelanthropus tchadensis)",
      summary: "A crushed but nearly complete skull, about 7 million years old — the oldest fossil proposed as a member of the human family.",
      description:
        "TM 266-01-060-1, nicknamed Toumaï, is a cranium distorted by burial and by the sand that buried it, later reconstructed digitally. It is the type specimen of Sahelanthropus tchadensis.\n\n" +
        "WHAT IT SHOWS: a small brain, a heavy brow, a fairly flat lower face and small, blunt canines. Whether the position of the hole for the spinal cord means it walked upright is argued (see the species record).",
      claims: [
        claim({
          sourceKey: "lebatard2008",
          citations: [{ sourceKey: "brunet2002", relation: "supports", note: "The first estimate, from the animals fossilised with it: 6–7 million years." }],
          from: 7_200_000,
          to: 6_800_000,
          text: "Toumaï: about 7.2–6.8 million years old",
          method: "radiometric",
          evidence:
            "WHAT WAS DATED: the sediment the skull lay in, by cosmogenic beryllium burial dating, checked against the known ages of the elephants, pigs and antelopes found with it. There is no volcanic ash at the site to date directly.",
          strength: "widely_accepted",
          kind: "geological",
          whatIsDated: "The sandstone layer the skull was found in",
        }),
      ],
      profile: {
        specimenId: "TM 266-01-060-1",
        nickname: "Toumaï",
        speciesSlug: sp("sahelanthropus-tchadensis"),
        whatWasFound: "A nearly complete but crushed cranium, with jaw fragments and teeth from the same locality.",
        heldAt: "Centre National d'Appui à la Recherche, N'Djamena, Chad",
        kidSummary: "Toumaï is a squashed skull found in the Sahara Desert. It is about 7 million years old — older than any other fossil that might belong to the human family.",
      },
    },
    discovery: {
      title: "Toumaï found in the Djurab Desert, Chad (2001)",
      summary: "In July 2001 Ahounta Djimdoumalbaye of the French–Chadian mission found the Toumaï skull in the sand of northern Chad.",
      description:
        "The Mission Paléoanthropologique Franco-Tchadienne, led by Michel Brunet, had been searching the Djurab Desert since 1994 — 2,500 km west of the East African Rift, where most early hominins had been found. On 19 July 2001 the Chadian student Ahounta Djimdoumalbaye found the skull lying on the surface. It was announced in Nature in July 2002.\n\n" +
        "The name Toumaï, 'hope of life' in the Daza language, is given to children born just before the dry season.",
      claims: [
        yearClaim({
          sourceKey: "brunet2002",
          year: 2001,
          text: "found in July 2001",
          evidence: "The naming paper (Nature, July 2002) gives the 2001 field season at Toros-Ménalla locality TM 266.",
        }),
      ],
      people: ["Ahounta Djimdoumalbaye", "Michel Brunet"],
      profile: {
        year: 2001,
        discoverers: "Ahounta Djimdoumalbaye, Mission Paléoanthropologique Franco-Tchadienne (led by Michel Brunet)",
        story: "Found on the desert surface in July 2001 after seven years of searching west of the Rift Valley; published in 2002.",
        kidSummary: "A student called Ahounta found Toumaï lying in the desert sand in 2001.",
      },
    },
  },
  {
    key: "millennium-man",
    name: "Millennium Man",
    site: "Lukeino Formation, Tugen Hills",
    country: "Kenya",
    lat: 0.68,
    lng: 35.9,
    specimen: {
      title: "Millennium Man fossils (Orrorin tugenensis)",
      summary: "Thigh bones, arm and finger bones, jaws and teeth about 6 million years old — some of the oldest evidence of upright walking.",
      description:
        "About a dozen fossils from at least five individuals, from four localities in the Lukeino Formation. The thigh bones (BAR 1002'00 and BAR 1003'00) are the key finds: their long necks and internal bone structure are best explained by walking on two legs.",
      claims: [
        claim({
          sourceKey: "senut2001",
          citations: [{ sourceKey: "si_orrorin", relation: "supports", note: "The museum summary: about 6 million years ago." }],
          from: 6_000_000,
          to: 5_700_000,
          text: "Millennium Man fossils: about 6.0–5.7 million years old",
          method: "radiometric",
          evidence: "WHAT WAS DATED: volcanic layers above and below the Lukeino Formation sediments, by argon methods, with magnetic reversals in the rock.",
          strength: "widely_accepted",
          kind: "geological",
          whatIsDated: "The Lukeino Formation sediments the bones lay in",
        }),
      ],
      profile: {
        specimenId: "BAR 1000'00 (type); BAR 1002'00 and BAR 1003'00 (femora)",
        nickname: "Millennium Man",
        speciesSlug: sp("orrorin-tugenensis"),
        whatWasFound: "Parts of thigh bones, an upper arm bone, a finger bone, jaw fragments and teeth.",
        heldAt: "Community Museums of Kenya (Orrorin Community Organisation), Kipsaraman",
        kidSummary: "These are pieces of legs and arms about 6 million years old. The thigh bones suggest their owner could walk on two legs.",
      },
    },
    discovery: {
      title: "Millennium Man found in the Tugen Hills, Kenya (2000)",
      summary: "The Kenya Palaeontology Expedition, led by Brigitte Senut and Martin Pickford, found the first Orrorin fossils in October 2000.",
      description:
        "The team's finds in the autumn of 2000 were announced in December 2000 and named in 2001; the nickname 'Millennium Man' comes from the year. The fossils became the subject of a long dispute in Kenya over research permits, since resolved.",
      claims: [
        yearClaim({
          sourceKey: "senut2001",
          year: 2000,
          text: "found in 2000",
          evidence: "The naming paper describes fossils recovered in the 2000 field season.",
        }),
      ],
      people: ["Brigitte Senut", "Martin Pickford"],
      profile: {
        year: 2000,
        discoverers: "Kenya Palaeontology Expedition, led by Brigitte Senut and Martin Pickford",
        story: "Found in the 2000 field season and named in 2001; the year gave it its nickname.",
        kidSummary: "A team of French and Kenyan scientists found these bones in the year 2000, so they called their owner 'Millennium Man'.",
      },
    },
  },
  {
    key: "ardi",
    name: "Ardi",
    site: "Aramis, Middle Awash",
    country: "Ethiopia",
    lat: 10.48,
    lng: 40.43,
    specimen: {
      title: "Ardi skeleton (Ardipithecus ramidus)",
      summary: "A partial female skeleton 4.4 million years old, with a grasping big toe and a pelvis for upright walking.",
      description:
        "ARA-VP-6/500 is a partial skeleton of an adult female: much of the skull, teeth, pelvis, hands and feet. The bones were so fragile that it took fifteen years to excavate, scan and reconstruct them.\n\n" +
        "WHAT IT SHOWS: an opposable big toe for grasping branches, together with a pelvis and lower back reorganised for walking upright on the ground — a mosaic no-one had predicted.",
      claims: [
        claim({
          sourceKey: "white2009",
          citations: [{ sourceKey: "white1994", relation: "context", note: "The first Ardipithecus ramidus fossils from the same layers." }],
          from: 4_400_000,
          text: "Ardi: about 4.4 million years old",
          method: "radiometric",
          evidence: "WHAT WAS DATED: two volcanic ash layers (the Gaala and Daam Aatu tuffs) that sandwich the fossil-bearing sediment, both about 4.4 million years old by argon-argon dating.",
          strength: "well_established",
          kind: "geological",
          whatIsDated: "The volcanic ash layers above and below the skeleton",
        }),
      ],
      profile: {
        specimenId: "ARA-VP-6/500",
        nickname: "Ardi",
        speciesSlug: sp("ardipithecus-ramidus"),
        whatWasFound: "A partial adult female skeleton: skull, teeth, arms, hands, pelvis, legs and feet.",
        heldAt: "National Museum of Ethiopia, Addis Ababa",
        kidSummary: "Ardi lived 4.4 million years ago. Her feet could grab branches like hands, but she could also walk on two legs.",
      },
    },
    discovery: {
      title: "Ardi found at Aramis, Ethiopia (1994; announced 2009)",
      summary: "In November 1994 Yohannes Haile-Selassie spotted a hand bone that led to Ardi; she was revealed to the world only in October 2009.",
      description:
        "The Middle Awash research team, led by Tim White, Berhane Asfaw and Gen Suwa, had found the first teeth of Ardipithecus ramidus at Aramis in 1992. In November 1994 Yohannes Haile-Selassie found two bones of a hand, and the team spent the next three seasons excavating the crumbling skeleton around them. Eleven papers in Science described her in October 2009.",
      claims: [
        yearClaim({
          sourceKey: "white2009",
          year: 1994,
          text: "first bones found in November 1994",
          evidence: "White and colleagues (2009) describe the 1994 discovery and the excavations of 1995–1997.",
        }),
        yearClaim({
          sourceKey: "white2009",
          year: 2009,
          text: "published in Science, October 2009",
          evidence: "The skeleton was described in a set of papers in Science on 2 October 2009.",
          whatIsDated: "The publication of the skeleton",
        }),
      ],
      people: ["Yohannes Haile-Selassie", "Tim White", "Berhane Asfaw", "Gen Suwa"],
      profile: {
        year: 1994,
        discoverers: "Yohannes Haile-Selassie, Middle Awash research team (Tim White, Berhane Asfaw, Gen Suwa)",
        story: "A hand bone found in 1994 led to three seasons of excavation; the skeleton was published fifteen years later, in 2009.",
        kidSummary: "Scientists found Ardi's hand bone in 1994, then spent fifteen years carefully digging out and studying her fragile bones.",
      },
    },
  },
  {
    key: "laetoli-footprints",
    name: "the Laetoli footprints",
    site: "Laetoli, Ngorongoro Conservation Area",
    country: "Tanzania",
    lat: -3.22,
    lng: 35.19,
    specimen: {
      title: "Laetoli footprints: walking upright 3.66 million years ago",
      summary: "Footprints of upright walkers pressed into wet volcanic ash in northern Tanzania — the oldest certain trackway of human relatives.",
      description:
        "A trail of about 70 footprints over 27 metres at Site G, made by two or three individuals walking across fresh ash from the volcano Sadiman, which was then wetted by rain and hardened. A second trail at Site A, first thought to be a bear's, was re-excavated in 2019 and shown to be from another hominin.\n\n" +
        "WHAT THEY SHOW: a big toe in line with the others (not grasping), a heel strike and an arch — a fully upright stride. They are usually attributed to Australopithecus afarensis, whose fossils are found in the same beds.",
      claims: [
        claim({
          sourceKey: "leakey1979",
          from: 3_660_000,
          text: "Laetoli footprints: about 3.66 million years old",
          method: "radiometric",
          evidence: "WHAT WAS DATED: the volcanic ash (Tuff 7 of the Laetolil Beds) the prints were pressed into, and the ash layers around it, by potassium-argon and later argon-argon dating.",
          strength: "well_established",
          kind: "geological",
          whatIsDated: "The volcanic ash the footprints were made in",
        }),
      ],
      profile: {
        specimenId: "Laetoli Site G (G1, G2/G3 trails) and Site A",
        speciesSlug: sp("australopithecus-afarensis"),
        whatWasFound: "Trails of hominin footprints in hardened volcanic ash, with thousands of animal and raindrop prints.",
        kidSummary: "About 3.66 million years ago, two or three people-like creatures walked across wet volcanic ash in Tanzania. Their footprints hardened and are still there today.",
      },
      tags: ["footprints", "Tanzania"],
    },
    discovery: {
      title: "Laetoli footprints found in Tanzania (1978)",
      summary: "In 1978 Paul Abell, working with Mary Leakey's team, spotted the first hominin footprint at Laetoli; the full trail was excavated in 1978–79.",
      description:
        "Animal footprints in the Laetoli ash were first noticed in 1976 (the story goes that Andrew Hill spotted them while ducking elephant dung thrown in play). In 1978 the geochemist Paul Abell noticed a hominin print at Site G, and Mary Leakey's team uncovered the trail. It was reburied to protect it and was re-excavated and conserved in the 1990s with the Getty Conservation Institute and Tanzania's Department of Antiquities.",
      claims: [
        yearClaim({
          sourceKey: "leakey1979",
          year: 1978,
          text: "hominin trail found in 1978",
          evidence: "Leakey and Hay (1979) report the 1978 discovery and excavation of the hominin trail at Site G.",
        }),
      ],
      people: ["Mary Leakey", "Paul Abell"],
      profile: {
        year: 1978,
        discoverers: "Paul Abell, with Mary Leakey's Laetoli team",
        story: "Animal tracks were noticed in 1976; the hominin trail was found and excavated in 1978–79, reburied, and conserved in the 1990s.",
        kidSummary: "In 1978 a scientist working with Mary Leakey noticed a human-like footprint in the rock. The team then uncovered the whole trail.",
      },
    },
  },
  {
    key: "little-foot",
    name: "Little Foot",
    site: "Sterkfontein Caves",
    country: "South Africa",
    lat: -26.016,
    lng: 27.734,
    specimen: {
      title: "Little Foot skeleton (StW 573)",
      summary: "The most complete australopith skeleton ever found — but whether it is 3.67 or about 2.2–2.6 million years old is disputed.",
      description:
        "StW 573 is about 90 per cent complete, including the skull. It took Ron Clarke and his team some twenty years to free it from the hard cave breccia. Clarke assigns it to Australopithecus prometheus, a name most researchers do not accept; many treat it as Australopithecus africanus or leave it unassigned.\n\n" +
        "THE DATING DISPUTE: cosmogenic burial dating of the sediment around it gave 3.67 million years. Others argue the skeleton fell into an older layer, or that the flowstones above and below it, dated by uranium-lead to about 2.2–2.6 million years, give its real age.",
      eventType: "disputed",
      eventTypeNote: "The skeleton is secure; its age is argued between two methods a million years apart.",
      claims: [
        claim({
          sourceKey: "granger2015",
          citations: [{ sourceKey: "clarke2019", relation: "supports", note: "Clarke and Kuman's description accepts the older date." }],
          from: 3_670_000,
          text: "Little Foot: 3.67 ± 0.16 million years old (cosmogenic burial dating)",
          plusMinus: 160_000,
          method: "radiometric",
          evidence: "WHAT WAS DATED: quartz grains in the breccia around the skeleton, by the ratio of aluminium-26 to beryllium-10 made by cosmic rays before burial.",
          strength: "under_debate",
          kind: "geological",
          whatIsDated: "The cave sediment surrounding the skeleton",
        }),
        claim({
          sourceKey: "pickering2011",
          from: 2_600_000,
          to: 2_200_000,
          text: "Little Foot: about 2.6–2.2 million years old (flowstone dates)",
          method: "uranium_series",
          evidence: "WHAT WAS DATED: calcite flowstones in the cave, by uranium-lead dating. If the flowstones lie below and above the skeleton undisturbed, they bracket its age; the older-date team argues they filled later voids instead.",
          chronology: "disputed",
          strength: "under_debate",
          kind: "geological",
          whatIsDated: "Flowstones in the Silberberg Grotto",
        }),
      ],
      profile: {
        specimenId: "StW 573",
        nickname: "Little Foot",
        speciesSlug: sp("australopithecus-africanus"),
        whatWasFound: "A nearly complete skeleton, including the skull, embedded in cave rock.",
        heldAt: "University of the Witwatersrand, Johannesburg",
        kidSummary: "Little Foot is the most complete skeleton of an early human relative ever found. Scientists still argue about whether it is about 2 or nearly 4 million years old.",
      },
    },
    discovery: {
      title: "Little Foot found at Sterkfontein (1994–1997)",
      summary: "Ron Clarke spotted its foot bones in museum boxes in 1994; in 1997 Stephen Motsumi and Nkwane Molefe found the rest in the cave wall.",
      description:
        "In 1994 Ron Clarke, sorting boxes of animal bones blasted out of Sterkfontein by lime miners decades earlier, recognised four hominin foot bones. In 1997 he gave a cast of a broken shin bone to his assistants Stephen Motsumi and Nkwane Molefe, who searched the dark Silberberg Grotto with lamps and, within two days, found the matching broken end sticking out of the rock. Excavation took until 2017.",
      claims: [
        yearClaim({
          sourceKey: "clarke2019",
          year: 1997,
          text: "skeleton located in the cave in 1997",
          evidence: "Clarke's account: foot bones recognised in 1994, skeleton located in the Silberberg Grotto in 1997, fully excavated by 2017.",
        }),
      ],
      people: ["Ron Clarke", "Stephen Motsumi", "Nkwane Molefe"],
      profile: {
        year: 1997,
        discoverers: "Ron Clarke (foot bones, 1994); Stephen Motsumi and Nkwane Molefe (skeleton, 1997)",
        story: "Foot bones in old boxes (1994) led to a search in the cave that found the rest of the skeleton (1997); freeing it took twenty years.",
        kidSummary: "A scientist found some little foot bones in a box. Years later, two of his helpers found the rest of the skeleton stuck in a cave wall.",
      },
    },
  },
  {
    key: "lucy",
    name: "Lucy",
    site: "Hadar, Afar region",
    country: "Ethiopia",
    lat: 11.1,
    lng: 40.58,
    specimen: {
      title: "Lucy skeleton (Australopithecus afarensis)",
      summary: "About 40 per cent of one skeleton, 3.2 million years old — proof that upright walking came long before big brains.",
      description:
        "AL 288-1 is a small adult female, about 1.1 metres tall and perhaps 29 kg. Her knee, pelvis and thigh show upright walking; her skull fragments show a brain little larger than a chimpanzee's. For twenty years she was the oldest and most complete hominin skeleton known.",
      claims: [
        claim({
          sourceKey: "kimbel2009",
          citations: [{ sourceKey: "johanson1976", relation: "context", note: "The first report of the Hadar finds." }],
          from: 3_180_000,
          text: "Lucy: about 3.18 million years old",
          method: "radiometric",
          evidence: "WHAT WAS DATED: volcanic ash layers in the Hadar Formation just below and above the Lucy locality, by argon-argon dating.",
          strength: "well_established",
          kind: "geological",
          whatIsDated: "Volcanic ash layers bracketing the skeleton",
        }),
      ],
      profile: {
        specimenId: "AL 288-1",
        nickname: "Lucy (Dinkinesh in Amharic)",
        speciesSlug: sp("australopithecus-afarensis"),
        whatWasFound: "About 40 per cent of one skeleton: arm, leg, pelvis, ribs, vertebrae, jaw and skull fragments.",
        heldAt: "National Museum of Ethiopia, Addis Ababa",
        kidSummary: "Lucy lived 3.2 million years ago in Ethiopia. She was small, walked on two legs, and had a brain about the size of a chimpanzee's.",
      },
    },
    discovery: {
      title: "Lucy found at Hadar, Ethiopia (24 November 1974)",
      summary: "Donald Johanson and Tom Gray spotted an arm bone on a slope at Hadar on 24 November 1974; the skeleton was named after a Beatles song.",
      description:
        "Working with the International Afar Research Expedition (Maurice Taieb, Yves Coppens and Donald Johanson), Johanson and his student Tom Gray saw an elbow bone on a gully slope at locality 288. Over the next weeks the team recovered several hundred pieces of bone. That night the camp played 'Lucy in the Sky with Diamonds', and the name stuck. In Ethiopia she is Dinkinesh, 'you are marvellous'.",
      claims: [
        yearClaim({
          sourceKey: "johanson1976",
          year: 1974,
          text: "found on 24 November 1974",
          evidence: "Johanson and Taieb (1976) report the 1974 field season at Hadar, including locality 288.",
        }),
      ],
      people: ["Donald Johanson", "Tom Gray", "Maurice Taieb", "Yves Coppens"],
      profile: {
        year: 1974,
        discoverers: "Donald Johanson and Tom Gray, International Afar Research Expedition",
        story: "An elbow bone spotted on a slope on 24 November 1974 led to several hundred pieces of one skeleton.",
        kidSummary: "In 1974 two scientists spotted a tiny arm bone on a hillside. It belonged to Lucy, named after a Beatles song playing in camp that night.",
      },
    },
  },
  {
    key: "selam",
    name: "Selam",
    site: "Dikika, Afar region",
    country: "Ethiopia",
    lat: 11.08,
    lng: 40.75,
    specimen: {
      title: "Selam, the Dikika child (Australopithecus afarensis)",
      summary: "The skeleton of a three-year-old girl, 3.3 million years old — the most complete early hominin child known.",
      description:
        "DIK-1-1 is a child of about three, with skull, face, torso and limbs. Her shoulder blades and curved fingers suggest climbing; her legs show upright walking. A preserved hyoid (throat) bone is ape-like, and her brain was still growing slowly, as in humans.",
      claims: [
        claim({
          sourceKey: "alemseged2006",
          from: 3_300_000,
          text: "Selam: about 3.3 million years old",
          method: "radiometric",
          evidence: "WHAT WAS DATED: volcanic ash layers in the Hadar Formation sediments at Dikika, by argon-argon dating, with magnetic stratigraphy.",
          strength: "well_established",
          kind: "geological",
          whatIsDated: "Volcanic ash layers in the sediments around the skeleton",
        }),
      ],
      profile: {
        specimenId: "DIK-1-1",
        nickname: "Selam ('peace' in Amharic)",
        speciesSlug: sp("australopithecus-afarensis"),
        whatWasFound: "A partial skeleton of a child about three years old, with skull, jaw, torso, arms and legs.",
        heldAt: "National Museum of Ethiopia, Addis Ababa",
        kidSummary: "Selam was a little girl about three years old who lived 3.3 million years ago. Her skeleton is the most complete of any child that old.",
      },
    },
    discovery: {
      title: "Selam found at Dikika, Ethiopia (2000; announced 2006)",
      summary: "Zeresenay Alemseged's Dikika Research Project found the child's face in a sandstone block in December 2000; freeing it took years.",
      description:
        "The Dikika Research Project, led by the Ethiopian palaeoanthropologist Zeresenay Alemseged, spotted the face peeking from a sandstone block across the Awash River from Hadar in December 2000. Removing the sandstone grain by grain took about five years, and the find was published in Nature in September 2006.",
      claims: [
        yearClaim({
          sourceKey: "alemseged2006",
          year: 2000,
          text: "found in December 2000",
          evidence: "Alemseged and colleagues (2006) give the discovery in December 2000 and the years of preparation that followed.",
        }),
      ],
      people: ["Zeresenay Alemseged"],
      profile: {
        year: 2000,
        discoverers: "The Dikika Research Project, led by Zeresenay Alemseged",
        story: "Found in December 2000 encased in sandstone; about five years of preparation; published 2006.",
        kidSummary: "Scientists found Selam's tiny face poking out of a rock in the year 2000, then spent years cleaning the rock away.",
      },
    },
  },
  {
    key: "taung-child",
    name: "the Taung Child",
    site: "Buxton Limeworks, Taung",
    country: "South Africa",
    lat: -27.62,
    lng: 24.64,
    specimen: {
      title: "Taung Child skull (Australopithecus africanus)",
      summary: "The face, jaw and natural brain cast of a child about three years old — the first australopith ever found.",
      description:
        "The Taung skull has a face, lower jaw and a natural stone cast of the inside of the braincase. Its forward-placed spinal opening and small canines led Raymond Dart to argue it was a human ancestor. Eagle-talon marks around its eye sockets show it was probably killed by a large bird of prey.\n\n" +
        "HOW OLD: it has never been dated directly. The limestone quarry that produced it was largely mined away, so its age is estimated from the species' range and from comparisons with other South African cave sites.",
      claims: [
        claim({
          sourceKey: "si_africanus",
          from: 3_000_000,
          to: 2_000_000,
          text: "Taung Child: not directly dated; roughly 3 to 2 million years ago, from its species",
          method: "estimate",
          evidence:
            "WHY NO EXACT DATE: the cave deposit was blasted away by lime miners before modern dating methods existed, and the little that remains has been dated in different ways. Its age is estimated from its species and from comparison with Sterkfontein and Makapansgat, roughly 3 to 2 million years ago.",
          strength: "under_debate",
          kind: "fossil",
          whatIsDated: "The range its species is known from — not the skull itself",
        }),
      ],
      profile: {
        nickname: "Taung Child",
        speciesSlug: sp("australopithecus-africanus"),
        whatWasFound: "Face, lower jaw and a natural cast of the brain of a child about three years old.",
        heldAt: "University of the Witwatersrand, Johannesburg",
        kidSummary: "The Taung Child was a young child who lived around 2 to 3 million years ago in South Africa. A huge eagle probably caught them.",
      },
    },
    discovery: {
      title: "Taung Child found and named by Raymond Dart (1924–1925)",
      summary: "Lime miners at Taung blasted out the skull in 1924; Raymond Dart recognised it and named Australopithecus africanus in Nature in 1925.",
      description:
        "Fossils blasted out at the Buxton Limeworks were sent to Raymond Dart, anatomy professor in Johannesburg, in late 1924. He spent weeks chipping the face free (partly with his wife's knitting needles) and in February 1925 named a new genus, Australopithecus, 'southern ape', arguing it walked upright and was close to human ancestry. Most scientists rejected the claim for two decades, partly because of the forged Piltdown Man, until Robert Broom's adult finds at Sterkfontein supported him.",
      claims: [
        yearClaim({
          sourceKey: "dart1925",
          year: 1924,
          text: "found in 1924",
          evidence: "The skull reached Dart from the Taung lime quarry in 1924.",
        }),
        yearClaim({
          sourceKey: "dart1925",
          year: 1925,
          text: "named in Nature, February 1925",
          evidence: "Dart's paper 'Australopithecus africanus: the man-ape of South Africa', Nature, 7 February 1925.",
          whatIsDated: "The publication naming the species",
        }),
      ],
      people: ["Raymond Dart"],
      profile: {
        year: 1924,
        discoverers: "Lime-quarry workers at Buxton Limeworks; recognised and named by Raymond Dart",
        story: "Blasted out by miners in 1924, cleaned and named by Dart in 1925, and widely disbelieved until the late 1940s.",
        kidSummary: "Miners blasting rock found this skull in 1924. A professor called Raymond Dart said it was a human relative — and most people didn't believe him for 20 years.",
      },
    },
  },
  {
    key: "ledi-geraru-jaw",
    name: "the Ledi-Geraru jaw",
    site: "Ledi-Geraru, Afar region",
    country: "Ethiopia",
    lat: 11.48,
    lng: 40.98,
    specimen: {
      title: "Ledi-Geraru jaw: the oldest known Homo",
      summary: "Half a lower jaw with teeth, 2.8 million years old — the earliest fossil assigned to our own genus, Homo.",
      description:
        "LD 350-1 is the left side of a lower jaw with five teeth. Its slim jawbone and tooth shapes resemble later Homo, while its chin region is primitive. It is assigned to Homo without naming a species.\n\n" +
        "WHY IT MATTERS: it is about 400,000 years older than any other Homo fossil, close to the end of Lucy's species, and the Ledi-Geraru team has since found Australopithecus teeth there from 2.6–2.5 million years — so the two lived side by side.",
      claims: [
        claim({
          sourceKey: "villmoare2015",
          citations: [{ sourceKey: "villmoare2025", relation: "context", note: "Later finds at Ledi-Geraru of both Homo and Australopithecus teeth." }],
          from: 2_800_000,
          to: 2_750_000,
          text: "Ledi-Geraru jaw: about 2.80–2.75 million years old",
          method: "radiometric",
          evidence: "WHAT WAS DATED: volcanic ash layers above and below the jaw, by argon-argon dating: 2.82 million years below and 2.67 above, narrowed by sedimentation rates to 2.80–2.75 million years.",
          strength: "widely_accepted",
          kind: "geological",
          whatIsDated: "Volcanic ash layers above and below the jaw",
        }),
      ],
      profile: {
        specimenId: "LD 350-1",
        whatWasFound: "The left half of a lower jaw with five teeth.",
        heldAt: "National Museum of Ethiopia, Addis Ababa",
        kidSummary: "This jawbone is 2.8 million years old. It is the oldest fossil of our own group, Homo, that anyone has found.",
      },
      tags: ["early Homo"],
    },
    discovery: {
      title: "Ledi-Geraru jaw found in Ethiopia (2013)",
      summary: "In January 2013 Chalachew Seyoum, an Ethiopian graduate student, spotted the jaw on a hillside in the Afar.",
      description:
        "The Ledi-Geraru Research Project (Arizona State University and Ethiopian colleagues) had been surveying since 2002. On 29 January 2013 Chalachew Seyoum noticed a premolar tooth and the rest of the jaw weathering out of the slope. It was published in Science in March 2015.",
      claims: [
        yearClaim({
          sourceKey: "villmoare2015",
          year: 2013,
          text: "found in January 2013",
          evidence: "Villmoare and colleagues (2015) report the jaw's recovery in the 2013 field season.",
        }),
      ],
      people: ["Chalachew Seyoum"],
      profile: {
        year: 2013,
        discoverers: "Chalachew Seyoum, Ledi-Geraru Research Project",
        story: "Spotted on the surface in January 2013 and published in 2015.",
        kidSummary: "In 2013 a student called Chalachew spotted a tooth sticking out of the ground. It belonged to the oldest jawbone of our group ever found.",
      },
    },
  },
  {
    key: "olduvai-gorge",
    name: "Olduvai Gorge",
    site: "Olduvai Gorge, Ngorongoro Conservation Area",
    country: "Tanzania",
    lat: -2.99,
    lng: 35.35,
    specimen: {
      title: "Olduvai Gorge Bed I: 'Zinj' and the first Homo habilis",
      summary: "The lowest beds of Olduvai Gorge, about 1.8 million years old, holding Paranthropus boisei, Homo habilis and Oldowan stone tools together.",
      description:
        "Olduvai Gorge cuts through about 100 metres of lake and river sediments with volcanic ash between them, spanning roughly the last two million years. Bed I yielded the skull OH 5 ('Zinj', Paranthropus boisei) in 1959 and OH 7, the type specimen of Homo habilis, in 1960 — two kinds of hominin living at the same time and place, with the stone tools the gorge gave its name to (Oldowan).\n\n" +
        "WHY IT MATTERS FOR DATING: Bed I was among the first places anywhere dated by potassium-argon (1961). The result, about 1.75 million years, roughly doubled what scientists then thought was the length of human prehistory.",
      claims: [
        claim({
          sourceKey: "leakey1961",
          from: 1_750_000,
          text: "Olduvai Bed I (the Zinj level): about 1.75 million years old",
          method: "radiometric",
          evidence: "WHAT WAS DATED: volcanic minerals in the ash layers of Bed I, by potassium-argon — one of the first uses of the method on a human-fossil site. Later argon-argon work places the base of Bed I nearer 2 million years.",
          strength: "well_established",
          kind: "geological",
          whatIsDated: "Volcanic ash layers in Bed I",
        }),
      ],
      profile: {
        specimenId: "OH 5 (Paranthropus boisei); OH 7 (Homo habilis type)",
        nickname: "Zinj ('Nutcracker Man'); Jonny's Child (OH 7)",
        speciesSlug: sp("paranthropus-boisei"),
        whatWasFound: "Hominin skulls, jaws and hand bones, thousands of stone tools, and butchered animal bones.",
        heldAt: "National Museum of Tanzania, Dar es Salaam",
        kidSummary: "Olduvai Gorge is a canyon in Tanzania full of fossils and stone tools. Around 1.8 million years ago, two different kinds of human relatives lived there at the same time.",
      },
      tags: ["Tanzania", "Oldowan"],
    },
    discovery: {
      title: "Mary Leakey finds 'Zinj' at Olduvai Gorge (17 July 1959)",
      summary: "After decades of searching the gorge, Mary Leakey found the Zinj skull in July 1959, making Olduvai famous.",
      description:
        "Fossils at Olduvai were first collected by the entomologist Wilhelm Kattwinkel in 1911, and Hans Reck excavated there from 1913. Louis and Mary Leakey worked in the gorge from 1931, finding many stone tools but no hominin skull until 17 July 1959, when Mary saw a piece of skull and teeth at site FLK. Louis named it Zinjanthropus boisei; it is now Paranthropus boisei. Their son Jonathan found OH 7 in 1960.",
      claims: [
        yearClaim({
          sourceKey: "leakey1959",
          year: 1959,
          text: "Zinj found on 17 July 1959",
          evidence: "Louis Leakey's naming paper in Nature (August 1959) describes the skull found at FLK in July 1959.",
        }),
      ],
      people: ["Mary Leakey", "Louis Leakey", "Jonathan Leakey"],
      profile: {
        year: 1959,
        discoverers: "Mary Leakey (OH 5, 1959); Jonathan Leakey (OH 7, 1960)",
        story: "Explored from 1911, excavated by the Leakeys from 1931; the 1959 skull made it world-famous and the 1960 finds named Homo habilis.",
        kidSummary: "Mary Leakey searched Olduvai Gorge for almost 30 years before she found a skull there in 1959. It had huge teeth for chewing tough food.",
      },
    },
  },
  {
    key: "turkana-boy",
    name: "Turkana Boy",
    site: "Nariokotome, west of Lake Turkana",
    country: "Kenya",
    lat: 4.04,
    lng: 35.9,
    specimen: {
      title: "Turkana Boy skeleton (Homo erectus / ergaster)",
      summary: "The most complete early Homo skeleton, about 1.5 million years old — a tall youth with a modern body shape.",
      description:
        "KNM-WT 15000 is a young male, probably 8 to 12 years old by tooth growth (which ran faster than ours), with almost every bone except the hands and feet. He was already about 1.6 metres tall, with long legs and a narrow body built for walking and heat — the body plan of later humans, with a brain of about 880 cc.",
      claims: [
        claim({
          sourceKey: "brown1985",
          from: 1_500_000,
          text: "Turkana Boy: about 1.5 million years old",
          method: "radiometric",
          evidence: "WHAT WAS DATED: volcanic ash layers in the Nachukui Formation around the skeleton, correlated with dated tuffs across the Turkana Basin. The original paper said about 1.6 million years; later work refined it to about 1.5.",
          strength: "well_established",
          kind: "geological",
          whatIsDated: "Volcanic ash layers bracketing the skeleton",
        }),
      ],
      profile: {
        specimenId: "KNM-WT 15000",
        nickname: "Turkana Boy (Nariokotome Boy)",
        speciesSlug: sp("homo-erectus"),
        whatWasFound: "A nearly complete skeleton of a youth, missing most of the hands and feet.",
        heldAt: "National Museums of Kenya, Nairobi",
        kidSummary: "Turkana Boy lived 1.5 million years ago in Kenya. He was still a child but already tall, with long legs like ours.",
      },
    },
    discovery: {
      title: "Turkana Boy found by Kamoya Kimeu (1984)",
      summary: "In August 1984 the famous fossil hunter Kamoya Kimeu spotted a small skull fragment by a dry riverbed at Nariokotome.",
      description:
        "Kamoya Kimeu, leader of Richard Leakey's and Alan Walker's field crew and one of the most successful fossil finders in history, noticed a matchbox-sized piece of skull on a slope near the Nariokotome River on 22 August 1984. Excavations over the next five years recovered the skeleton. It was published in Nature in 1985.",
      claims: [
        yearClaim({
          sourceKey: "brown1985",
          year: 1984,
          text: "found in August 1984",
          evidence: "Brown and colleagues (1985) report the 1984 discovery and excavation at Nariokotome III.",
        }),
      ],
      people: ["Kamoya Kimeu", "Richard Leakey", "Alan Walker"],
      profile: {
        year: 1984,
        discoverers: "Kamoya Kimeu, with Richard Leakey and Alan Walker's team",
        story: "A small skull fragment spotted in August 1984 led to years of excavation and the most complete early Homo skeleton.",
        kidSummary: "In 1984 a fossil hunter called Kamoya Kimeu spotted a tiny piece of skull. It led to almost a whole skeleton.",
      },
    },
  },
  {
    key: "dmanisi",
    name: "the Dmanisi fossils",
    site: "Dmanisi, Kvemo Kartli",
    country: "Georgia",
    lat: 41.34,
    lng: 44.34,
    specimen: {
      title: "Dmanisi skulls: the earliest humans outside Africa",
      summary: "Five skulls and many bones, about 1.77 million years old, under a medieval town in Georgia — the oldest human fossils outside Africa.",
      description:
        "Dmanisi has produced five skulls, jaws and parts of skeletons, with simple Oldowan-style stone tools. The individuals are small-brained (about 546–730 cc) and short. Skull 5, the most complete early Homo skull ever found, has a tiny brain on a large face.\n\n" +
        "WHAT IS ARGUED: the skulls differ so much that they might have been named as several species if found apart; their describers argue they show one variable population of early Homo erectus.",
      claims: [
        claim({
          sourceKey: "ferring2011",
          citations: [{ sourceKey: "lordkipanidze2013", relation: "supports", note: "Skull 5 and the single-population argument." }],
          from: 1_850_000,
          to: 1_770_000,
          text: "Dmanisi fossils: about 1.85–1.77 million years old",
          method: "radiometric",
          evidence: "WHAT WAS DATED: the volcanic basalt the site rests on (argon-argon, about 1.85 million years) and volcanic ash and magnetic reversals in the sediments above it; the skulls lie in layers about 1.77 million years old.",
          strength: "well_established",
          kind: "geological",
          whatIsDated: "Basalt and ash layers under and around the fossils",
        }),
      ],
      profile: {
        specimenId: "D2280, D2700, D3444, D4500 (Skull 5) and others; D211 (first jaw)",
        speciesSlug: sp("homo-erectus"),
        whatWasFound: "Five skulls, several jaws, parts of skeletons, stone tools and animal bones.",
        heldAt: "Georgian National Museum, Tbilisi",
        kidSummary: "About 1.8 million years ago, people with small brains lived in Georgia, between Europe and Asia. They are the oldest human fossils found outside Africa.",
      },
      tags: ["out of Africa"],
    },
    discovery: {
      title: "First human fossil found at Dmanisi, Georgia (1991)",
      summary: "In 1991 the Georgian–German team found a human jaw under the ruins of medieval Dmanisi; the skulls followed from 1999.",
      description:
        "Archaeologists excavating the medieval town of Dmanisi in 1983 found bones of extinct animals in pits under the cellars, and in 1984 stone tools. On 24 September 1991 the Georgian–German team (Georgian Academy of Sciences and the Römisch-Germanisches Zentralmuseum, Mainz) found a human lower jaw. Skulls followed in 1999, 2001 and 2005; Skull 5 was published in 2013.",
      claims: [
        yearClaim({
          sourceKey: "gabunia1995",
          year: 1991,
          text: "first jaw found in 1991",
          evidence: "Gabunia and Vekua (1995) describe the D211 jaw found in 1991.",
        }),
      ],
      people: ["Leo Gabunia", "Abesalom Vekua", "David Lordkipanidze"],
      profile: {
        year: 1991,
        discoverers: "Georgian–German excavation team (Leo Gabunia, Abesalom Vekua; later led by David Lordkipanidze)",
        story: "Animal bones under a medieval town (1983) led to a human jaw (1991) and five skulls (1999–2005).",
        kidSummary: "Archaeologists digging up an old medieval town found something much older underneath: human fossils almost 2 million years old.",
      },
    },
  },
  {
    key: "kabwe-skull",
    name: "the Kabwe skull",
    site: "Broken Hill mine, Kabwe",
    country: "Zambia",
    lat: -14.45,
    lng: 28.44,
    specimen: {
      title: "Kabwe 1 skull (Broken Hill skull)",
      summary: "A massive-browed skull about 300,000 years old, showing archaic humans lived alongside the first Homo sapiens.",
      description:
        "Kabwe 1 is an almost complete cranium of an adult with a large face and huge brow ridge, and a brain of about 1,230–1,300 cc. Its upper teeth are riddled with cavities and it has a healed abscess. It is the type specimen of Homo rhodesiensis, often grouped with Homo heidelbergensis.\n\n" +
        "WHY ITS AGE MATTERS: once thought half a million years old or more, direct dating in 2020 gave about 299,000 years — so this archaic-looking human lived at the same time as early Homo sapiens at Jebel Irhoud and Homo naledi in South Africa.",
      claims: [
        claim({
          sourceKey: "grun2020",
          from: 299_000,
          plusMinus: 25_000,
          text: "Kabwe 1: about 299,000 ± 25,000 years old",
          method: "uranium_series",
          evidence: "WHAT WAS DATED: the skull itself and teeth from the site, by uranium-series dating of bone and combined uranium-series/ESR dating of a tooth. The cave was destroyed by mining, so there are no layers to date.",
          strength: "widely_accepted",
          kind: "fossil",
          whatIsDated: "The skull itself (uranium-series)",
        }),
      ],
      profile: {
        specimenId: "Kabwe 1 (E 686)",
        nickname: "Broken Hill skull; Rhodesian Man",
        speciesSlug: "homo-heidelbergensis-populations",
        whatWasFound: "A nearly complete cranium, with other human bones from the same cave.",
        heldAt: "Natural History Museum, London (Zambia has asked for its return)",
        kidSummary: "This big-browed skull is about 300,000 years old. Its owner had terrible toothache — and lived at the same time as the first people like us.",
      },
    },
    discovery: {
      title: "Kabwe skull found at Broken Hill mine (17 June 1921)",
      summary: "The Swiss miner Tom Zwiglaar found the skull in a cave being mined for lead and zinc in Northern Rhodesia (now Zambia).",
      description:
        "On 17 June 1921 Tom Zwiglaar, working in the Broken Hill mine, found the skull in a cave filling as the ore body was mined away. It was taken to Britain and described by Arthur Smith Woodward later that year. It was the first important early human fossil found in Africa. Zambia has asked the Natural History Museum in London to return it.",
      claims: [
        yearClaim({
          sourceKey: "grun2020",
          year: 1921,
          text: "found on 17 June 1921",
          evidence: "Grün and colleagues (2020) recount the skull's discovery in the Broken Hill mine in 1921.",
        }),
      ],
      people: ["Tom Zwiglaar", "Arthur Smith Woodward"],
      profile: {
        year: 1921,
        discoverers: "Tom Zwiglaar, a miner at Broken Hill",
        story: "Found in a cave filling during mining in 1921 and taken to London; the cave itself was later mined away.",
        kidSummary: "A miner digging for metal found this skull in 1921. It was the first old human skull found in Africa.",
      },
    },
  },
  {
    key: "ndutu-skull",
    name: "the Ndutu skull",
    site: "Lake Ndutu, Serengeti–Ngorongoro",
    country: "Tanzania",
    lat: -3.0,
    lng: 34.99,
    specimen: {
      title: "Ndutu skull: an archaic human from northern Tanzania",
      summary: "A partial skull from beside Lake Ndutu, roughly 400,000–200,000 years old, mixing older and more modern features.",
      description:
        "The Ndutu cranium is the back and side of a braincase with part of the face, of a fairly small adult. Its describers saw a mix of Homo erectus-like and Homo sapiens-like features and placed it among the African Middle Pleistocene humans that may lead to us.\n\n" +
        "HOW OLD: not directly dated. The lake sediments it came from are estimated from their position and correlations with Olduvai Gorge, between about 400,000 and 200,000 years ago.",
      claims: [
        claim({
          sourceKey: "rightmire1983",
          from: 400_000,
          to: 200_000,
          text: "Ndutu skull: very roughly 400,000–200,000 years old",
          method: "stratigraphic",
          evidence: "WHAT WAS DATED: nothing directly. The age is estimated from the lake beds' position and correlation with Olduvai's dated sequence; no volcanic ash or direct date on the bone has been published.",
          strength: "under_debate",
          kind: "geological",
          whatIsDated: "The lake-bed sediments, by correlation",
        }),
      ],
      profile: {
        nickname: "Ndutu skull",
        speciesSlug: "homo-heidelbergensis-populations",
        whatWasFound: "A partial cranium (braincase and part of the face).",
        heldAt: "National Museum of Tanzania, Dar es Salaam",
        kidSummary: "This skull was found by a lake in Tanzania. Its owner lived a few hundred thousand years ago and looked partly like us and partly like older humans.",
      },
      tags: ["Tanzania"],
    },
    discovery: {
      title: "Ndutu skull found by Amini Mturi (1973)",
      summary: "The Tanzanian archaeologist Amini Mturi found the skull beside Lake Ndutu in 1973.",
      description:
        "Amini Aza Mturi, then Director of Antiquities of Tanzania, recovered the skull on the shore of Lake Ndutu, at the edge of the Serengeti, in 1973. It was described by Philip Rightmire in 1983 and by Ronald Clarke in 1990.",
      claims: [
        yearClaim({
          sourceKey: "rightmire1983",
          year: 1973,
          text: "found in 1973",
          evidence: "Rightmire (1983) describes the cranium recovered by A. A. Mturi at Lake Ndutu in 1973.",
        }),
      ],
      people: ["Amini Mturi", "Philip Rightmire"],
      profile: {
        year: 1973,
        discoverers: "Amini Aza Mturi, Tanzania's Director of Antiquities",
        story: "Recovered on the lakeshore in 1973 and described ten years later.",
        kidSummary: "A Tanzanian archaeologist called Amini Mturi found this skull by a lake in 1973.",
      },
    },
  },
  {
    key: "rising-star",
    name: "the Rising Star fossils",
    site: "Rising Star Cave system, Cradle of Humankind",
    country: "South Africa",
    lat: -26.016,
    lng: 27.712,
    specimen: {
      title: "Rising Star Cave fossils (Homo naledi)",
      summary: "Over 1,500 bones of at least 15 individuals in a deep, hard-to-reach chamber, about 335,000–236,000 years old.",
      description:
        "The Dinaledi Chamber, reached only through an 18-centimetre-wide squeeze, held the largest collection of a single hominin species found in Africa; a second chamber (Lesedi) held more. Homo naledi combined a small brain (about 465–610 cc) with human-like hands and feet.\n\n" +
        "WHAT IS ARGUED: how the bodies got there. The discoverers argue they were deliberately placed or buried; many other researchers say the case is not proven (see the disputed claims).",
      claims: [
        claim({
          sourceKey: "dirks2017",
          from: 335_000,
          to: 236_000,
          text: "Rising Star fossils: about 335,000–236,000 years old",
          method: "uranium_series",
          evidence: "WHAT WAS DATED: teeth of Homo naledi themselves (uranium-series and ESR) and flowstones above the bones (uranium-thorium), with luminescence on the sediments; the methods agree.",
          strength: "well_established",
          kind: "fossil",
          whatIsDated: "Homo naledi teeth and the flowstones over them",
        }),
      ],
      profile: {
        specimenId: "Dinaledi and Lesedi chamber assemblages (DH1–DH5, LES1 'Neo')",
        speciesSlug: sp("homo-naledi"),
        whatWasFound: "Over 1,500 bones and teeth of at least 15 individuals of all ages, plus more from the Lesedi Chamber.",
        heldAt: "University of the Witwatersrand, Johannesburg",
        kidSummary: "Deep inside a South African cave, explorers found the bones of a small-brained human relative called Homo naledi. They lived around 300,000 years ago.",
      },
    },
    discovery: {
      title: "Rising Star fossils found by cavers (2013)",
      summary: "In September 2013 the cavers Steven Tucker and Rick Hunter squeezed into the Dinaledi Chamber and found bones on the floor.",
      description:
        "Lee Berger of the University of the Witwatersrand had asked cavers to look for fossils. On 13 September 2013 Steven Tucker and Rick Hunter photographed bones in a chamber 30 metres underground. Because the way in was so narrow, Berger advertised on social media for slim scientists with caving experience; six women — the 'underground astronauts' — carried out the excavation in November 2013. The species was named in 2015.",
      claims: [
        yearClaim({
          sourceKey: "berger2015",
          year: 2013,
          text: "found in September 2013",
          evidence: "Berger and colleagues (2015) report the 2013 discovery by cavers and the excavation that followed.",
        }),
      ],
      people: ["Steven Tucker", "Rick Hunter", "Lee Berger"],
      profile: {
        year: 2013,
        discoverers: "Cavers Steven Tucker and Rick Hunter; expedition led by Lee Berger",
        story: "Found by cavers in September 2013, excavated by a team of six slim specialist scientists in November 2013, and named in 2015.",
        kidSummary: "Two cavers squeezed through a tiny gap in 2013 and found a room full of bones. Scientists small enough to fit then went in to dig them out.",
      },
    },
  },
  {
    key: "omo-kibish",
    name: "the Omo Kibish skulls",
    site: "Kibish Formation, Omo River valley",
    country: "Ethiopia",
    lat: 5.4,
    lng: 35.93,
    specimen: {
      title: "Omo I and Omo II: among the oldest Homo sapiens",
      summary: "Two skulls from the Omo valley, at least 233,000 years old — among the oldest fossils of our own species.",
      description:
        "Omo I is a partial skeleton with a skull that looks modern; Omo II is a braincase with more archaic features. Both come from the Kibish Formation. Their age was long given as about 195,000 years; a volcanic ash beneath them was later matched to an eruption of the Shala volcano about 233,000 years ago, which makes them at least that old.",
      claims: [
        claim({
          sourceKey: "vidal2022",
          citations: [{ sourceKey: "mcdougall2005", relation: "context", note: "The earlier estimate of about 195,000 years." }],
          from: 233_000,
          plusMinus: 22_000,
          text: "Omo I: at least 233,000 ± 22,000 years old",
          method: "radiometric",
          evidence: "WHAT WAS DATED: a volcanic ash below the fossils, chemically fingerprinted to an eruption of the Shala volcano dated by argon-argon. This is a minimum age — the fossils are younger than the ash under them only if they were not dug into it.",
          strength: "widely_accepted",
          kind: "geological",
          whatIsDated: "The volcanic ash beneath the fossils (a minimum age)",
        }),
        claim({
          sourceKey: "mcdougall2005",
          from: 195_000,
          plusMinus: 5_000,
          text: "Omo I and II: about 195,000 ± 5,000 years old (2005 estimate)",
          method: "radiometric",
          evidence: "WHAT WAS DATED: volcanic ash and feldspar crystals in the Kibish Formation, by argon-argon. Superseded as a minimum by the 2022 Shala correlation.",
          chronology: "disputed",
          strength: "under_debate",
          kind: "geological",
          whatIsDated: "Volcanic layers in the Kibish Formation",
        }),
      ],
      profile: {
        specimenId: "Omo I (KHS), Omo II (PHS)",
        speciesSlug: sp("homo-sapiens"),
        whatWasFound: "A partial skeleton with skull (Omo I) and a braincase (Omo II).",
        heldAt: "National Museum of Ethiopia, Addis Ababa",
        kidSummary: "These two skulls from Ethiopia are among the oldest belonging to people like us — at least 233,000 years old.",
      },
    },
    discovery: {
      title: "Omo skulls found by Richard Leakey's team (1967)",
      summary: "Richard Leakey's expedition found Omo I and Omo II in the Omo River valley, south-western Ethiopia, in 1967.",
      description:
        "As part of the International Omo Research Expedition, a Kenyan team led by the young Richard Leakey found the two skulls at sites on either side of the Omo River in 1967. Their age remained uncertain for decades until new dating in 2005 and 2022.",
      claims: [
        yearClaim({
          sourceKey: "mcdougall2005",
          year: 1967,
          text: "found in 1967",
          evidence: "McDougall and colleagues (2005) recount the 1967 discoveries by Richard Leakey's team.",
        }),
      ],
      people: ["Richard Leakey"],
      profile: {
        year: 1967,
        discoverers: "Richard Leakey's team, International Omo Research Expedition",
        story: "Found in 1967; their age stayed uncertain until 2005 and was pushed back again in 2022.",
        kidSummary: "Richard Leakey's team found these skulls by the Omo River in 1967. It took scientists over 50 years to work out how old they really are.",
      },
    },
  },
  {
    key: "herto",
    name: "the Herto skulls",
    site: "Herto Bouri, Middle Awash",
    country: "Ethiopia",
    lat: 10.29,
    lng: 40.53,
    specimen: {
      title: "Herto skulls (Homo sapiens idaltu)",
      summary: "Three skulls about 160,000–154,000 years old, with cut marks suggesting the dead were handled after death.",
      description:
        "Two adults and a child, the most complete early Homo sapiens skulls of their age. They are large and slightly archaic; their describers named a subspecies, Homo sapiens idaltu ('elder'). Cut marks and polish on the skulls suggest the flesh was removed and the skulls handled after death — perhaps an early mortuary practice.",
      claims: [
        claim({
          sourceKey: "clark2003",
          citations: [{ sourceKey: "white2003herto", relation: "supports", note: "Description of the skulls." }],
          from: 160_000,
          to: 154_000,
          text: "Herto skulls: about 160,000–154,000 years old",
          method: "radiometric",
          evidence: "WHAT WAS DATED: volcanic ash and pumice layers below and above the skulls, by argon-argon dating.",
          strength: "well_established",
          kind: "geological",
          whatIsDated: "Volcanic layers bracketing the skulls",
        }),
      ],
      profile: {
        specimenId: "BOU-VP-16/1, 16/2, 16/5",
        nickname: "Herto Man; Homo sapiens idaltu",
        speciesSlug: sp("homo-sapiens"),
        whatWasFound: "Three skulls (two adults and a child) with stone tools and butchered hippopotamus bones.",
        heldAt: "National Museum of Ethiopia, Addis Ababa",
        kidSummary: "These skulls of two grown-ups and a child are about 160,000 years old. Marks on them suggest people cared for their dead.",
      },
    },
    discovery: {
      title: "Herto skulls found in Ethiopia (1997)",
      summary: "The Middle Awash research team found the Herto skulls in November 1997; they were published in 2003.",
      description:
        "The team led by Tim White, Berhane Asfaw and Giday WoldeGabriel found the first skull weathering out after rains near the village of Herto in 1997. The fragments were painstakingly reassembled and published in Nature in June 2003.",
      claims: [
        yearClaim({
          sourceKey: "white2003herto",
          year: 1997,
          text: "found in 1997",
          evidence: "White and colleagues (2003) report the 1997 discoveries at Herto.",
        }),
      ],
      people: ["Tim White", "Berhane Asfaw", "Giday WoldeGabriel"],
      profile: {
        year: 1997,
        discoverers: "Middle Awash research team (Tim White, Berhane Asfaw, Giday WoldeGabriel)",
        story: "Found in 1997, reassembled from hundreds of fragments, published in 2003.",
        kidSummary: "Scientists found these skulls in Ethiopia in 1997 and spent years fitting the broken pieces back together.",
      },
    },
  },
  {
    key: "liang-bua",
    name: "the Liang Bua fossils",
    site: "Liang Bua cave, Flores",
    country: "Indonesia",
    lat: -8.534,
    lng: 120.461,
    specimen: {
      title: "LB1, the 'hobbit' (Homo floresiensis)",
      summary: "The skeleton of a tiny adult, about a metre tall, from a cave on Flores — 100,000 to 60,000 years old.",
      description:
        "LB1 is a partial skeleton of an adult about 1.06 metres tall with a brain of about 426 cc, found with the bones of at least a dozen other individuals, stone tools, and the remains of dwarf elephants (Stegodon) and giant rats.\n\n" +
        "A FAMOUS CORRECTION: the bones were first dated to as recent as 18,000 years ago. Re-examination of the cave's layers in 2016 showed the bones were 100,000–60,000 years old; the younger dates came from a different, later deposit.",
      claims: [
        claim({
          sourceKey: "sutikna2016",
          from: 100_000,
          to: 60_000,
          text: "Liang Bua skeletal remains: about 100,000–60,000 years old",
          method: "uranium_series",
          evidence: "WHAT WAS DATED: the bones themselves (uranium-series) and the sediments around them (luminescence and argon-argon on volcanic ash), after the cave's layers were remapped.",
          strength: "well_established",
          kind: "fossil",
          whatIsDated: "The hobbit bones and the sediment layers that hold them",
        }),
        claim({
          sourceKey: "morwood2004",
          from: 18_000,
          text: "LB1: about 18,000 years old (2004 estimate, since withdrawn)",
          method: "radiocarbon",
          evidence: "WHAT WENT WRONG: charcoal from a younger deposit that had filled in next to the bones was used to date them. The original team corrected it themselves in 2016.",
          chronology: "disputed",
          strength: "discredited",
          kind: "geological",
          whatIsDated: "Charcoal from a younger deposit beside the bones",
        }),
      ],
      profile: {
        specimenId: "LB1",
        nickname: "The hobbit",
        speciesSlug: sp("homo-floresiensis"),
        whatWasFound: "A partial adult skeleton with skull, plus bones of other individuals, stone tools and animal remains.",
        heldAt: "National Research and Innovation Agency (BRIN), Jakarta",
        kidSummary: "On an island in Indonesia, scientists found the skeleton of a grown-up only about a metre tall. People nicknamed them the 'hobbit'.",
      },
    },
    discovery: {
      title: "The 'hobbit' found in Liang Bua cave, Flores (2003)",
      summary: "An Indonesian–Australian team found the LB1 skeleton six metres down in Liang Bua cave in September 2003.",
      description:
        "Excavations led by Mike Morwood (University of New England) and R. P. Soejono (Indonesian National Research Centre for Archaeology) reached the skeleton in September 2003; the Indonesian archaeologist Wahyu Saptomo and his team excavated it. It was announced in Nature in October 2004 and named Homo floresiensis.",
      claims: [
        yearClaim({
          sourceKey: "brown2004",
          year: 2003,
          text: "found in September 2003",
          evidence: "Brown and colleagues (2004) describe LB1, excavated in 2003.",
        }),
      ],
      people: ["Mike Morwood", "R. P. Soejono", "Wahyu Saptomo", "Peter Brown"],
      profile: {
        year: 2003,
        discoverers: "Indonesian–Australian team led by Mike Morwood and R. P. Soejono; excavated by Wahyu Saptomo's team",
        story: "Found in September 2003, published in 2004, re-dated in 2016.",
        kidSummary: "In 2003 diggers in a cave in Indonesia found the skeleton of a tiny adult, unlike any human seen before.",
      },
    },
  },
  {
    key: "callao-cave",
    name: "the Callao Cave fossils",
    site: "Callao Cave, Cagayan, Luzon",
    country: "Philippines",
    lat: 17.7,
    lng: 121.82,
    specimen: {
      title: "Callao Cave fossils (Homo luzonensis)",
      summary: "A foot bone and teeth at least 67,000 years old — evidence of a small, previously unknown human species on Luzon.",
      description:
        "The first find, a foot bone (Callao 1), could not be assigned to a species. Further teeth, finger and toe bones from at least three individuals, found in 2011 and 2015, showed a mix of very primitive and more modern features, and the new species Homo luzonensis was named in 2019. Its curved finger and toe bones suggest climbing.",
      claims: [
        claim({
          sourceKey: "mijares2010",
          citations: [{ sourceKey: "detroit2019", relation: "supports", note: "Further dating of a tooth to at least 50,000 years." }],
          from: 67_000,
          text: "Callao 1 foot bone: at least 67,000 years old",
          method: "uranium_series",
          evidence: "WHAT WAS DATED: the foot bone itself, by uranium-series dating, which gives a minimum age because bone takes up uranium after burial.",
          strength: "widely_accepted",
          kind: "fossil",
          whatIsDated: "The foot bone itself (a minimum age)",
        }),
      ],
      profile: {
        specimenId: "Callao 1 (CCH1, third metatarsal); CCH6 (type, teeth)",
        speciesSlug: sp("homo-luzonensis"),
        whatWasFound: "A foot bone, then teeth, finger and toe bones and part of a thigh bone of at least three individuals.",
        heldAt: "National Museum of the Philippines, Manila",
        kidSummary: "In a cave in the Philippines, scientists found teeth and little bones from a small human relative nobody had known about before.",
      },
    },
    discovery: {
      title: "First Callao Cave fossil found (2007)",
      summary: "Armand Mijares's team found a human foot bone in Callao Cave in 2007; the species was named in 2019.",
      description:
        "Armand Salvador Mijares of the University of the Philippines, re-excavating Callao Cave below layers already dug, found the foot bone among animal bones in 2007. It was published in 2010. More bones came in 2011 and 2015, and the species Homo luzonensis was announced in Nature in April 2019.",
      claims: [
        yearClaim({
          sourceKey: "mijares2010",
          year: 2007,
          text: "foot bone found in 2007",
          evidence: "Mijares and colleagues (2010) report the 2007 discovery of the Callao 1 metatarsal.",
        }),
        yearClaim({
          sourceKey: "detroit2019",
          year: 2019,
          text: "species named in April 2019",
          evidence: "Détroit and colleagues (2019) named Homo luzonensis in Nature.",
          whatIsDated: "The publication naming the species",
        }),
      ],
      people: ["Armand Salvador Mijares", "Florent Détroit"],
      profile: {
        year: 2007,
        discoverers: "Armand Salvador Mijares and team, University of the Philippines",
        story: "A foot bone (2007) and later teeth and bones (2011, 2015) led to a new species in 2019.",
        kidSummary: "In 2007 a scientist found a small foot bone in a cave. Twelve years later, enough bones had been found to name a whole new kind of human.",
      },
    },
  },
  {
    key: "denisova-cave",
    name: "the Denisova finger bone",
    site: "Denisova Cave, Altai Mountains",
    country: "Russia",
    lat: 51.397,
    lng: 84.676,
    specimen: {
      title: "Denisova 3 finger bone: a human group known first from DNA",
      summary: "A girl's finger-bone fragment about 76,000–52,000 years old whose DNA revealed a whole new group of humans — the Denisovans.",
      description:
        "Denisova 3 is the tip of a little finger of a girl. It is too small to show what species she was, but its DNA did: neither Neanderthal nor modern human, but a third group, named Denisovans after the cave. The cave has also produced Neanderthal bones and 'Denny' (Denisova 11), the daughter of a Neanderthal mother and a Denisovan father.",
      claims: [
        claim({
          sourceKey: "douka2019",
          citations: [{ sourceKey: "jacobs2019", relation: "supports", note: "Luminescence dating of the cave's layers." }],
          from: 76_000,
          to: 52_000,
          text: "Denisova 3: about 76,000–52,000 years old",
          method: "luminescence",
          evidence: "WHAT WAS DATED: the layers of the cave by luminescence and radiocarbon, combined in a statistical model with the genetic 'age' of the DNA (how many mutations it lacks compared with today).",
          strength: "widely_accepted",
          kind: "genetic",
          whatIsDated: "The finger bone, from cave layers and its DNA",
        }),
      ],
      profile: {
        specimenId: "Denisova 3",
        speciesSlug: sp("denisovans"),
        whatWasFound: "The tip of a girl's little finger, plus teeth of other Denisovans from the same cave.",
        heldAt: "Institute of Archaeology and Ethnography, Novosibirsk (DNA work at the Max Planck Institute for Evolutionary Anthropology, Leipzig)",
        kidSummary: "A tiny piece of a girl's finger bone was found in a Russian cave. Its DNA showed she belonged to a kind of human nobody knew existed.",
      },
      tags: ["ancient DNA"],
    },
    discovery: {
      title: "Denisova finger found (2008) and its DNA read (2010)",
      summary: "Russian archaeologists found the finger bone in 2008; in 2010 Svante Pääbo's team showed its DNA came from an unknown human group.",
      description:
        "Excavations led by Anatoly Derevianko and Michael Shunkov of the Russian Academy of Sciences found the fragment in 2008. It was sent to Svante Pääbo's laboratory in Leipzig, whose mitochondrial DNA result (Krause et al., March 2010) and nuclear genome (Reich et al., December 2010) revealed the Denisovans — the first human group ever identified from DNA rather than from fossils. Pääbo received the 2022 Nobel Prize in Physiology or Medicine for this work and the Neanderthal genome.",
      claims: [
        yearClaim({
          sourceKey: "krause2010",
          year: 2008,
          text: "finger bone found in 2008",
          evidence: "Krause and colleagues (2010) describe the bone excavated in 2008.",
        }),
        yearClaim({
          sourceKey: "reich2010",
          year: 2010,
          text: "identified as a new human group by DNA in 2010",
          evidence: "Krause et al. (Nature, March 2010) and Reich et al. (Nature, December 2010).",
          kind: "genetic",
          whatIsDated: "The DNA results that identified the Denisovans",
        }),
      ],
      people: ["Anatoly Derevianko", "Michael Shunkov", "Svante Pääbo", "Johannes Krause"],
      profile: {
        year: 2008,
        discoverers: "Excavation led by Anatoly Derevianko and Michael Shunkov; DNA by Svante Pääbo's laboratory",
        story: "Excavated in 2008; its DNA revealed an unknown human group in 2010.",
        kidSummary: "Archaeologists found the finger bone in 2008. Two years later, scientists reading its DNA got a big surprise: it was a new kind of human.",
      },
    },
  },
  {
    key: "neander-valley",
    name: "the Neander Valley skeleton",
    site: "Kleine Feldhofer Grotte, Neander Valley, near Düsseldorf",
    country: "Germany",
    lat: 51.227,
    lng: 6.948,
    specimen: {
      title: "Neanderthal 1 (Feldhofer skeleton)",
      summary: "A skullcap and bones about 40,000 years old — the fossil that gave the Neanderthals their name.",
      description:
        "Neanderthal 1 is a skullcap with a heavy brow and parts of the skeleton of an adult male. In 1997 it became the first Neanderthal whose DNA was read (mitochondrial DNA by Svante Pääbo's team). Excavations in 1997–2000 relocated the quarry spoil and found more fragments that fit onto the original bones, which allowed direct radiocarbon dating.",
      claims: [
        claim({
          sourceKey: "schmitz2002",
          from: 40_000,
          text: "Neanderthal 1: about 40,000 years old",
          method: "radiocarbon",
          evidence: "WHAT WAS DATED: the bones themselves, by radiocarbon (about 39,900 radiocarbon years), on pieces that fit onto the 1856 skeleton.",
          strength: "well_established",
          kind: "fossil",
          whatIsDated: "The bones themselves (radiocarbon)",
        }),
      ],
      profile: {
        specimenId: "Neanderthal 1 (Feldhofer 1)",
        speciesSlug: sp("homo-neanderthalensis"),
        whatWasFound: "A skullcap and 15 other bones of an adult male; more fragments found in 1997–2000.",
        heldAt: "LVR-LandesMuseum Bonn",
        kidSummary: "Workers found this skull and some bones in a German valley in 1856. They gave the Neanderthals their name.",
      },
    },
    discovery: {
      title: "Bones found in the Neander Valley, Germany (August 1856)",
      summary: "Quarry workers found bones in Feldhofer Cave in August 1856; the teacher Johann Carl Fuhlrott recognised them as ancient.",
      description:
        "Limestone quarrymen clearing the small Feldhofer cave in the Neander Valley threw out bones they took for a cave bear's. The quarry owner passed them to Johann Carl Fuhlrott, a local teacher and naturalist, who saw they were human but unusual and, with the anatomist Hermann Schaaffhausen, presented them as an ancient race in 1857. The species Homo neanderthalensis was named by William King in 1864 — the first extinct human species ever named. The cave itself was quarried away.",
      claims: [
        yearClaim({
          sourceKey: "schmitz2002",
          year: 1856,
          text: "found in August 1856",
          evidence: "Schmitz and colleagues (2002) recount the 1856 discovery and their relocation of the quarry spoil.",
        }),
      ],
      people: ["Johann Carl Fuhlrott", "Hermann Schaaffhausen", "William King"],
      profile: {
        year: 1856,
        discoverers: "Limestone quarry workers; recognised by Johann Carl Fuhlrott",
        story: "Thrown out by quarrymen in 1856, recognised by a local teacher, and named as a species in 1864.",
        kidSummary: "In 1856 quarry workers in Germany found some old bones. A teacher realised they were from an ancient kind of human — the Neanderthals.",
      },
    },
  },
];

// ---------------------------------------------------------------------------
// Jebel Irhoud — reused, not duplicated
// ---------------------------------------------------------------------------

const JEBEL_IRHOUD_SLUG = "jebel-irhoud-early-homo-sapiens";
const jebelIrhoudExisting = PREHISTORY.events.find((event) => event.slug === JEBEL_IRHOUD_SLUG);
if (!jebelIrhoudExisting) throw new Error(`Origins of the Moors no longer has ${JEBEL_IRHOUD_SLUG}`);

const jebelIrhoudSpecimen: SeedEvent = {
  ...jebelIrhoudExisting,
  profile: {
    kind: "specimen",
    data: {
      specimenId: "Irhoud 1–5, 10, 11 and others",
      speciesSlug: sp("homo-sapiens"),
      site: "Jebel Irhoud",
      country: "Morocco",
      lat: 31.85,
      lng: -8.87,
      whatWasFound: "Skulls, jaws, teeth and limb bones of at least five individuals, with stone tools and burnt flints.",
      heldAt: "Institut National des Sciences de l'Archéologie et du Patrimoine, Rabat",
      discoverySlug: discoverySlug("jebel-irhoud"),
      kidSummary: "These are the oldest known fossils of people like us — about 315,000 years old, from Morocco in North Africa.",
    } satisfies SpecimenProfile as unknown as Record<string, unknown>,
  },
};

const jebelIrhoudDiscovery = discoveryRecord({
  slug: discoverySlug("jebel-irhoud"),
  title: "Jebel Irhoud skull found by miners in Morocco (1961)",
  summary: "Barite miners exposed a skull at Jebel Irhoud in 1961; new excavations from 2004 led to the 2017 announcement of the oldest Homo sapiens.",
  description:
    "Miners cutting into a cave filling for the mineral barite found the first skull (Irhoud 1) in 1961, and more remains were recovered in the 1960s under Émile Ennouchi, who first took them for North African Neanderthals. From 2004 a team led by Jean-Jacques Hublin (Max Planck Institute for Evolutionary Anthropology) and Abdelouahed Ben-Ncer (INSAP, Rabat) re-excavated the site, found new fossils and burnt flints, and in June 2017 published dates of about 315,000 years — over 100,000 years older than any Homo sapiens fossil then known.",
  lane: "discoveries",
  tags: ["discovery", "history of science"],
  locationName: "Jebel Irhoud, Morocco",
  people: ["Émile Ennouchi", "Jean-Jacques Hublin", "Abdelouahed Ben-Ncer"],
  claims: [
    yearClaim({
      sourceKey: "hublin2017",
      year: 1961,
      text: "first skull found by miners in 1961",
      evidence: "Hublin and colleagues (2017) recount the 1961 discovery during barite mining.",
    }),
    yearClaim({
      sourceKey: "richter2017",
      year: 2017,
      text: "announced as the oldest Homo sapiens in June 2017",
      evidence: "Hublin et al. and Richter et al., Nature, 8 June 2017.",
      whatIsDated: "The publication of the new fossils and dates",
    }),
  ],
  profile: {
    year: 1961,
    discoverers: "Barite miners (1961); Émile Ennouchi (1960s); Jean-Jacques Hublin and Abdelouahed Ben-Ncer (from 2004)",
    site: "Jebel Irhoud",
    country: "Morocco",
    lat: 31.85,
    lng: -8.87,
    story: "Found by miners in 1961, re-excavated from 2004, and re-dated to about 315,000 years in 2017.",
    specimenSlug: JEBEL_IRHOUD_SLUG,
    kidSummary: "Miners found a skull in Morocco in 1961. Many years later, scientists worked out it was from one of the oldest people like us ever found.",
  },
});

// ---------------------------------------------------------------------------
// Assembled
// ---------------------------------------------------------------------------

const pairs = FINDS.map(pair);

export const DISCOVERY_EVENTS: SeedEvent[] = [
  ...pairs.flatMap((p) => [p.specimen, p.discovery]),
  jebelIrhoudSpecimen,
  jebelIrhoudDiscovery,
];

export const DISCOVERY_LINKS: SeedEventLink[] = [
  ...pairs.flatMap((p) => p.links),
  { from: jebelIrhoudDiscovery.slug, to: JEBEL_IRHOUD_SLUG, relation: "discovery_of", viewpoint: "conventional", note: "When the Jebel Irhoud fossils were found, and how old they are, are two linked records." },
  { from: JEBEL_IRHOUD_SLUG, to: sp("homo-sapiens"), relation: "specimen_of", viewpoint: "conventional", note: "The Jebel Irhoud fossils are assigned to early Homo sapiens." },
  // Finds that lived at the same time and place.
  { from: specimenSlug("lucy"), to: specimenSlug("selam"), relation: "related", note: "Same species, same region: Selam lived about 100,000 years before Lucy, a few kilometres away." },
  { from: specimenSlug("laetoli-footprints"), to: specimenSlug("lucy"), relation: "related", note: "The footprints are usually attributed to Lucy's species." },
  { from: specimenSlug("kabwe-skull"), to: JEBEL_IRHOUD_SLUG, relation: "related", note: "An archaic human in Zambia and early Homo sapiens in Morocco lived at about the same time." },
  { from: specimenSlug("kabwe-skull"), to: specimenSlug("rising-star"), relation: "related", note: "Three kinds of human in Africa around 300,000 years ago: Kabwe, Homo naledi and early Homo sapiens." },
  { from: specimenSlug("liang-bua"), to: specimenSlug("callao-cave"), relation: "related", note: "Two small island humans in South-East Asia at about the same time." },
];

/** Every specimen slug, so the explorer can tell finds from species. */
export const DISCOVERY_PAIRS = [...FINDS.map((f) => ({ key: f.key, name: f.name })), { key: "jebel-irhoud", name: "Jebel Irhoud" }];

export const DISCOVERIES_SECTION: Section = { sources: [], events: DISCOVERY_EVENTS, links: DISCOVERY_LINKS };
