// PICTURES OF THE OPENING OF THE MOUTH.
//
// The order of preference is the archive's (AGENTS.md, "Timeline research
// image policy"). No picture of the ritual's scenes in the tomb of Seti I
// (KV17), Budge's source, could be found and checked: the Wikimedia Commons
// search refused this session's requests, and no file page naming the
// chamber was read. So the pictures are, first, the best-known painting of
// the ritual, the dead Tutankhamun opened by his successor Ay on the wall of
// KV62, as its Commons file page identifies it (read in December 2026
// through its raw wikitext; marked UNVERIFIED and saying exactly what is not
// verified); then related evidence, each labelled as such, from the
// Metropolitan Museum's own records (read through its public collection API
// in December 2026), which mark them public domain under its Open Access
// policy (CC0): the Met's model set of "Opening of the Mouth" equipment of the
// Old Kingdom, a model of the meskhetyu implement from the foundation deposit
// of Hatshepsut's tomb, and an "Opening of the Mouth" vessel of Perneb. Last, an
// inscribed ostracon in LACMA that the museum titles as the ritual, from its
// Commons file page (read through its raw wikitext; marked UNVERIFIED).
//
// Every picture was looked at before it was added. The Hunefer papyrus
// painting of the ritual (British Museum EA 9901) is shown elsewhere in the
// archive and is not repeated; a Met ivory amulet catalogued as a peseshkef
// tool amulet (59.100.16) was left out because its photograph does not show
// clearly the shape the title names.

import type { Placed } from "./budge-underworld";

const MET_CREDIT = "The Metropolitan Museum of Art, New York (Open Access)";
const MET_LICENCE = "Public domain (CC0 1.0), as the Met's Open Access collection record marks it";

export const OPENING_OF_THE_MOUTH_IMAGES: Placed[] = [
  {
    key: "mouth-kv62-ay-opens-tutankhamun",
    passageKey: "egy.mouth.book",
    url: "https://upload.wikimedia.org/wikipedia/commons/4/40/Opening_of_the_Mouth_-_Tutankhamun_and_Aja.jpg",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Opening_of_the_Mouth_-_Tutankhamun_and_Aja.jpg",
    institution: "In situ, burial chamber of the tomb of Tutankhamun (KV62), Valley of the Kings, as the file page states",
    objectDate: "About 1323 BC, as the file page gives it (the burial of Tutankhamun)",
    caption:
      "UNVERIFIED — A wall painting on a yellow ground: on the left a mummiform king in white with the tall white crown, a broad collar and crossed hands; on the right a man in a leopard skin over a white kilt, wearing a blue crown, who holds a long hooked instrument up to the first figure's face; between them a table with a second hooked instrument and other small objects, and cartouches above both. The Commons file page identifies it as the Opening of the Mouth of the dead Tutankhamun by his successor Ay, in the burial chamber of KV62. Context, not Budge's source: it is not the tomb of Seti I, and the priest here is the new king himself, in the leopard skin that Budge's scenes give the Sem.",
    whatIsUnverified:
      "The tomb, the wall and the names rest on the file page; the cartouches were not read here, and no publication of the tomb was checked. That the hooked instrument is the one Budge's English calls the meskha or the Ur-heka is not established here.",
    creator: "Unknown Egyptian painter; photograph from aegyptenprojekte.de, as the file page states",
    credit: "Wikimedia Commons (public domain)",
    licence: "Public domain: a faithful photograph of a two-dimensional work more than 3,000 years old, as the file page states (PD-Art, PD-old-100)",
    licenceStatus: "open",
    shows: "artefact",
    identificationStatus: "unverified",
    verificationStatus: "unverified",
  },
  {
    key: "mouth-met-model-ritual-equipment",
    passageKey: "egy.mouth.book",
    url: "https://images.metmuseum.org/CRDImages/eg/original/DP112576.jpg",
    sourcePageUrl: "https://www.metmuseum.org/art/collection/search/543920",
    institution: "Metropolitan Museum of Art, New York",
    accessionNumber: "07.228.117a–h",
    objectDate: "Old Kingdom, Dynasty 5–6, ca. 2465–2150 BCE (the Met's record)",
    caption:
      "A small limestone tray cut with hollows that hold a forked blade in the middle and, on either side, a tall jar and two small cups, those on the left of dark stone, those on the right of white travertine. The Met calls it a 'Model of the \"Opening of the Mouth\" ritual equipment'. Related evidence: an Old Kingdom set of the ritual's implements, more than a thousand years older than the version in the tomb of Seti I that Budge translates; Budge (1909, pp. 3–4) dates the use of the 'Kef-pesesh' and two axes from the end of the Fifth Dynasty and says they were later superseded by the instruments Seb-ur and Tun-anu of scene XXXVII (his reading of 1909); whether the forked blade here is his 'Kef-pesesh' rests on the Met's title.",
    creator: "Unknown Egyptian craftsman",
    credit: MET_CREDIT,
    licence: MET_LICENCE,
    licenceStatus: "open",
    shows: "artefact",
    identificationStatus: "secure",
    verificationStatus: "unverified",
  },
  {
    key: "mouth-met-model-meskhetyu",
    passageKey: "egy.mouth.24",
    url: "https://images.metmuseum.org/CRDImages/eg/original/30.8.8.jpg",
    sourcePageUrl: "https://www.metmuseum.org/art/collection/search/573657",
    institution: "Metropolitan Museum of Art, New York",
    accessionNumber: "30.8.8",
    objectDate: "New Kingdom, Dynasty 18, joint reign of Hatshepsut and Thutmose III, ca. 1473–1458 BCE (the Met's record)",
    caption:
      "A flat wooden model of a hooked implement: a long curved arm ending in a point, set at right angles into a squared head. The Met's record calls it a model meskhetyu implement from the foundation deposit of Hatshepsut's tomb in the Valley of the Kings (Davis and Carter excavations, 1903–04). Related evidence: a model of the kind of instrument the speeches name; the Pyramid Texts in the archive (Mercer's Utterance 21) open the mouth 'with the mśḫtiw-hook of copper (or, iron)'. Whether Budge's 'meskha of iron' in this scene renders the same Egyptian word is not checked here.",
    creator: "Unknown Egyptian craftsman",
    credit: MET_CREDIT,
    licence: MET_LICENCE,
    licenceStatus: "open",
    shows: "artefact",
    identificationStatus: "secure",
    verificationStatus: "unverified",
  },
  {
    key: "mouth-met-vessel-of-perneb",
    passageKey: "egy.mouth.2",
    url: "https://images.metmuseum.org/CRDImages/eg/original/14.7.30_EGDP021585.jpg",
    sourcePageUrl: "https://www.metmuseum.org/art/collection/search/547080",
    institution: "Metropolitan Museum of Art, New York",
    accessionNumber: "14.7.30",
    objectDate: "Old Kingdom, Dynasty 5, reign of Isesi–Unis, ca. 2381–2323 BCE (the Met's record)",
    caption:
      "A small jar of white travertine with a round body, a narrow neck and a flaring rim. The Met calls it an '\"Opening of the Mouth\" vessel of Perneb', from the main burial chamber of his tomb at Saqqara (the Met's excavations of 1913–14). Related evidence: an Old Kingdom vessel of the ritual, of the kind of vase with which the Smer pours water over the statue in Budge's scenes II and III; it is not from the tomb of Seti I.",
    creator: "Unknown Egyptian craftsman",
    credit: MET_CREDIT,
    licence: MET_LICENCE,
    licenceStatus: "open",
    shows: "artefact",
    identificationStatus: "secure",
    verificationStatus: "unverified",
  },
  {
    key: "mouth-lacma-ostracon",
    passageKey: "egy.mouth.book",
    url: "https://upload.wikimedia.org/wikipedia/commons/c/c8/Ostracon_Inscribed_with_the_Opening_of_the_Mouth_Ritual_LACMA_M.80.203.188.jpg",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Ostracon_Inscribed_with_the_Opening_of_the_Mouth_Ritual_LACMA_M.80.203.188.jpg",
    institution: "Los Angeles County Museum of Art (M.80.203.188), as the file page states",
    accessionNumber: "M.80.203.188",
    objectDate: "New Kingdom, Dynasties 19–20, 1315–1081 B.C., as the file page gives LACMA's date",
    caption:
      "UNVERIFIED — A roughly square flake of pale limestone (about 19 by 19 cm, as the file page gives it) written over in black ink with about a dozen lines of cursive Egyptian script, with small red dots among the lines and a line in red near the bottom edge; the upper lines are faded and the right edge is damaged. The Commons file page, from LACMA's record, titles it 'Ostracon Inscribed with the Opening of the Mouth Ritual'. Related evidence of the period of Seti I's tomb: an inscribed stone flake of the New Kingdom, not the tomb's own text.",
    whatIsUnverified:
      "That the ink text is the Opening of the Mouth rests on the museum's title as the file page repeats it; the script was not read here, and which scenes (if any) of Budge's numbering it holds is not known.",
    creator: "Unknown Egyptian scribe",
    credit: "Los Angeles County Museum of Art, via Wikimedia Commons",
    licence: "Public domain, as the Commons file page marks it (PD-LACMA: released by LACMA as public domain)",
    licenceStatus: "open",
    shows: "artefact",
    identificationStatus: "unverified",
    verificationStatus: "unverified",
  },
];
