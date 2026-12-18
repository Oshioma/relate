// PICTURES OF THE HYMNS AND PRAYERS TO THOTH.
//
// The order of preference is the archive's (AGENTS.md, "Timeline research
// image policy"). No picture of the four sources themselves (the writing-board
// "Brit. Mus., 5656" and the papyri Anastasi III, Anastasi V and Sallier I)
// could be found and checked: the Wikimedia Commons search refused most of
// this session's requests (HTTP 429), and no file page naming one of them was
// read. So the pictures are, first, the god's own city: a colossal statue of
// Thoth as a baboon at Hermopolis, from its Commons file page (read in
// December 2026 through its raw wikitext; marked UNVERIFIED and saying
// exactly what is not verified); then related evidence, each labelled as such,
// from the Metropolitan Museum's own records (read through its public
// collection API in December 2026), which mark them public domain under its
// Open Access policy (CC0): a Ramesside statuette of a scribe with Thoth's
// baboon, a red jasper baboon amulet of the same period, a small marble
// baboon, a scribe's palette with its reed pens, and an inlay of Thoth as an
// ibis.
//
// Every picture was looked at before it was added. Left out: a Walters Art
// Museum bronze baboon on Commons (54.2143), whose licence template could not
// be read; many Late Period faience amulets of Thoth in the Met, which repeat
// what the pictures here show.

import type { Placed } from "./budge-underworld";

const MET_CREDIT = "The Metropolitan Museum of Art, New York (Open Access)";
const MET_LICENCE = "Public domain (CC0 1.0), as the Met's Open Access collection record marks it";

export const HYMNS_TO_THOTH_IMAGES: Placed[] = [
  {
    key: "thoth-hymns-hermopolis-colossal-baboon",
    passageKey: "egy.thoth-hymns.set",
    url: "https://upload.wikimedia.org/wikipedia/commons/d/d2/Thot_Hermopolis.JPG",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Thot_Hermopolis.JPG",
    institution: "Open-air museum at el-Ashmunein (Hermopolis), as the file page's categories state",
    objectDate: "The file page says 'Temp. Amenhotep III, 18th Dynasty'",
    imageDate: "Photographed 18 September 2006, as the file page states",
    caption:
      "UNVERIFIED — A colossal statue of a seated baboon in pale brown stone, seen from the front against a blue sky: a heavy mane falls over the shoulders, a broad collar of several rows is carved on the chest, the hands rest on the knees, and the face is broken away; there is a carved inscription on the chest and along the base, and other statues and blocks stand on plinths behind. The Commons file page calls it a 'Colossal Statue of Thoth from Hermopolis' of the time of Amenhotep III. Context for the hymns: the god as a baboon in his own city, Hermopolis, where the second prayer asks to be placed; the Wikipedia article 'Hermopolis' says two such statues stand in the site's open-air museum.",
    whatIsUnverified:
      "The identification as Thoth, the find-place and the date in the reign of Amenhotep III rest on the file page; the inscriptions were not read here, and no publication of the statue was checked. Which of the two statues Wikipedia mentions this is was not established.",
    creator: "Unknown Egyptian sculptor; photograph by Einsamer Schütze, as the file page states",
    credit: "Einsamer Schütze, CC BY-SA 3.0, via Wikimedia Commons",
    licence: "GFDL or CC BY-SA 3.0, 2.5, 2.0 or 1.0, at the user's choice, as the file page states (the photographer's own work)",
    licenceStatus: "open",
    shows: "artefact",
    identificationStatus: "unverified",
    verificationStatus: "unverified",
  },
  {
    key: "thoth-hymns-met-scribal-palette",
    passageKey: "egy.thoth-hymns.1",
    url: "https://images.metmuseum.org/CRDImages/eg/original/16.10.298a_c_15.3.1112e_i_k_EGDP020550.jpg",
    sourcePageUrl: "https://www.metmuseum.org/art/collection/search/546931",
    institution: "Metropolitan Museum of Art, New York",
    accessionNumber: "16.10.298",
    objectDate: "Second Intermediate Period to early New Kingdom, Dynasty 17 to early Dynasty 18, ca. 1580–1458 BCE (the Met's record)",
    caption:
      "A long, narrow wooden scribe's palette with a slot down the middle for pens and, at one end, a small ivory piece; three thin reed pens lie beside it. The Met's record: 'Scribal Palette', wood, ivory and ink, from its excavations of 1915–16 (Courtyard CC 41, Tomb R 3). Related evidence: the kind of equipment a scribe of the early Eighteenth Dynasty, the date Erman gives the writing-board with this hymn, wrote with; it is not that board.",
    creator: "Unknown Egyptian craftsman",
    credit: MET_CREDIT,
    licence: MET_LICENCE,
    licenceStatus: "open",
    shows: "artefact",
    identificationStatus: "secure",
    verificationStatus: "unverified",
  },
  {
    key: "thoth-hymns-met-scribe-with-baboon",
    passageKey: "egy.thoth-hymns.2",
    url: "https://images.metmuseum.org/CRDImages/eg/original/DP240477.jpg",
    sourcePageUrl: "https://www.metmuseum.org/art/collection/search/544748",
    institution: "Metropolitan Museum of Art, New York",
    accessionNumber: "29.2.16",
    objectDate: "New Kingdom, Ramesside Period, Dynasty 19–20, ca. 1300–1080 BCE (the Met's record)",
    caption:
      "A small dark granodiorite statuette of a man in a wig seated cross-legged with an open roll or tablet across his lap, his hands resting on it; a baboon sits on the back of his head and shoulders. The Met's record: 'Statue of a scribe with a baboon', 22.3 cm high. Related evidence of the same period as the school papyri: a scribe at work under Thoth's animal, the god to whom the prayer asks for skill in 'thy calling'; it does not name the papyrus or its writer.",
    creator: "Unknown Egyptian sculptor",
    credit: MET_CREDIT,
    licence: MET_LICENCE,
    licenceStatus: "open",
    shows: "artefact",
    identificationStatus: "secure",
    verificationStatus: "unverified",
  },
  {
    key: "thoth-hymns-met-ibis-maat-inlay",
    passageKey: "egy.thoth-hymns.2",
    url: "https://images.metmuseum.org/CRDImages/eg/original/DP234740.jpg",
    sourcePageUrl: "https://www.metmuseum.org/art/collection/search/544093",
    institution: "Metropolitan Museum of Art, New York",
    accessionNumber: "26.7.992",
    objectDate: "Late Period, Dynasty 30, probably reign of Nectanebo II, 360–343 BCE (the Met's record)",
    caption:
      "A faience inlay of a striding ibis in pale blue-green with a dark head and long curved bill, standing on a low base with a tall feather in front of it. The Met's record: 'Inlay depicting Thoth as the ibis with a Maat feather'. Related evidence: Thoth as the 'lordly ibis' the prayer calls on, about a thousand years later than the papyrus; the feather is the Met's Maat.",
    creator: "Unknown Egyptian craftsman",
    credit: MET_CREDIT,
    licence: MET_LICENCE,
    licenceStatus: "open",
    shows: "artefact",
    identificationStatus: "secure",
    verificationStatus: "unverified",
  },
  {
    key: "thoth-hymns-met-red-jasper-baboon",
    passageKey: "egy.thoth-hymns.4",
    url: "https://images.metmuseum.org/CRDImages/eg/original/LC-10_130_1933_EGDP025839.jpg",
    sourcePageUrl: "https://www.metmuseum.org/art/collection/search/549266",
    institution: "Metropolitan Museum of Art, New York",
    accessionNumber: "10.130.1933",
    objectDate: "New Kingdom, Ramesside, ca. 1300–1080 BCE (the Met's record)",
    caption:
      "A tiny squatting baboon carved in polished red stone, 2.3 cm high, its forepaws on its knees, with a rounded mass rising behind its head; a museum number is inked on the base. The Met's record: 'Cynocephalus Amulet', red jasper. Related evidence of the period of the papyrus: Thoth's baboon in red jasper, one of the stones the scribe names in his image of the god ('That which is upon his head is of red jasper'); it is not that image.",
    creator: "Unknown Egyptian craftsman",
    credit: MET_CREDIT,
    licence: MET_LICENCE,
    licenceStatus: "open",
    shows: "artefact",
    identificationStatus: "secure",
    verificationStatus: "unverified",
  },
  {
    key: "thoth-hymns-met-marble-baboon",
    passageKey: "egy.thoth-hymns.4",
    url: "https://images.metmuseum.org/CRDImages/eg/original/89.2.223_acc.jpg",
    sourcePageUrl: "https://www.metmuseum.org/art/collection/search/552743",
    institution: "Metropolitan Museum of Art, New York",
    accessionNumber: "89.2.223",
    objectDate: "Late Period (Saite), Dynasty 26, 664–525 BCE (the Met's record)",
    caption:
      "A black-and-white photograph of a small stone baboon squatting on a low base, its mane falling in a heavy cape over its shoulders and its forepaws on its knees, set on a modern block. The Met's record: 'Figure of a Baboon', marble, 6 cm high. Related evidence: a small stone figure of the squatting ape of the kind Erman says the scribe set up in his house; it is later than the papyrus and is not that image.",
    creator: "Unknown Egyptian craftsman",
    credit: MET_CREDIT,
    licence: MET_LICENCE,
    licenceStatus: "open",
    shows: "artefact",
    identificationStatus: "secure",
    verificationStatus: "unverified",
  },
];
