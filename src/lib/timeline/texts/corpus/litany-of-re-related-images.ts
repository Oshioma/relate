// PICTURES OF THE LITANY OF RE.
//
// The order of preference is the archive's (AGENTS.md, "Timeline research
// image policy"). First the copies of the text itself, as their Wikimedia
// Commons file pages identify them: the opening scene in the tomb of Seti I
// (KV17), Naville's standard text; the figures of the Litany on the pillars of
// the burial chamber of Thutmose III (KV34), one of the two earliest copies,
// in Paul Bucher's photographs of 1932 and in a colour photograph of 2002;
// and later papyrus copies made for members of the Theban priestly families
// of the Third Intermediate Period. The identifications rest on the file
// pages (read in December 2026 through their raw wikitext, the Commons API
// refusing requests), so all are UNVERIFIED and say exactly what is not
// verified. Then related evidence, each labelled as such, from the
// Metropolitan Museum's own records (read through its public collection API
// in December 2026), which mark them public domain under its Open Access
// policy (CC0): a shabti of Seti I from his tomb, a ram-headed god and a stela
// of Re-Harakhty.
//
// Every picture was looked at before it was added. Two Commons files in the
// category "Litany of Re" ("Litany of Re Example 1.jpg" and "Example 2.jpg")
// were left out: their file pages give only a tour website as the source,
// and name neither the tomb nor the papyrus they show.

import type { Placed } from "./budge-underworld";

const MET_CREDIT = "The Metropolitan Museum of Art, New York (Open Access)";
const MET_LICENCE = "Public domain (CC0 1.0), as the Met's Open Access collection record marks it";

const BUCHER_LICENCE =
  "Public domain in the United States, Canada and Egypt, as the file page states (PD-scan; it names Paul Bucher, 1887–1966, as the author of the 1932 publication); not public domain in countries that count seventy years from the author's death";

export const LITANY_OF_RE_IMAGES: Placed[] = [
  {
    key: "litany-kv17-corridor-b-sun-disk",
    passageKey: "egy.litany.1.title",
    url: "https://upload.wikimedia.org/wikipedia/commons/b/b5/KV17%2C_the_tomb_of_Pharaoh_Seti_I_of_the_Nineteenth_Dynasty%2C_Corridor_B%2C_solar_disk_descending_into_the_netherworld_inside_which_a_scarab_beetle_and_a_ram-headed_god_are_depicted%2C_Litany_of_Re%2C_Valley_of_the_Kings%2C_Egypt_%2849849611772%29.jpg",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:KV17,_the_tomb_of_Pharaoh_Seti_I_of_the_Nineteenth_Dynasty,_Corridor_B,_solar_disk_descending_into_the_netherworld_inside_which_a_scarab_beetle_and_a_ram-headed_god_are_depicted,_Litany_of_Re,_Valley_of_the_Kings,_Egypt_(49849611772).jpg",
    institution: "In situ, tomb of Seti I (KV17), Valley of the Kings, as the file page states",
    objectDate: "Reign of Seti I, 1290–1279 BC (Wikipedia, 'Seti I')",
    imageDate: "11 February 2020",
    caption:
      "UNVERIFIED — A large disk carved in raised relief on a tomb wall, holding a scarab beetle and, beside it, a standing ram-headed god; the stone is scratched with travellers' names, one of them dated 1836. The photographer's file page calls it the opening scene of the Litany of Re in corridor B of the tomb of Seti I (KV17), the sun disk going down into the world below with the beetle and the ram-headed god, the sun's morning and evening forms, in it. If so, this is the picture that heads the text in Naville's standard copy.",
    whatIsUnverified:
      "That the relief is in corridor B of KV17 and that it is the opening scene of the Litany rest on the photographer's description alone; no plan of the tomb or publication of its decoration was checked, and Naville's English describes no picture.",
    creator: "Photograph by Carole Raddato",
    credit: "Carole Raddato, CC BY-SA 2.0, via Wikimedia Commons",
    licence: "CC BY-SA 2.0, as the file page states (attribution required)",
    licenceStatus: "share_alike",
    shows: "manuscript",
    identificationStatus: "unverified",
    verificationStatus: "unverified",
  },
  {
    key: "litany-kv34-pillar-1b-bucher-1932",
    passageKey: "egy.litany.1.76",
    url: "https://upload.wikimedia.org/wikipedia/commons/9/92/KV34_decoration_1932_Litany_of_Ra_Pillar_1B.jpg",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:KV34_decoration_1932_Litany_of_Ra_Pillar_1B.jpg",
    institution: "In situ, burial chamber of the tomb of Thutmose III (KV34), Valley of the Kings, as the file page and Wikipedia's 'KV34' state",
    objectDate: "Reign of Thutmose III, 1479–1425 BC (Wikipedia, 'Thutmose III')",
    imageDate: "Published 1932",
    caption:
      "UNVERIFIED — A black-and-white photograph of one face of a pillar, painted in four registers with rows of standing mummiform figures, most with human or animal heads drawn in black outline, a few with a scarab, a sun disk, a ram's horns or an eye beside them, each with a short label of signs above it. The file page, which takes the photograph from Paul Bucher's publication of the tombs of Thutmose III and Amenhotep II (1932), and the Wikipedia article 'KV34' identify it as the Litany of Re on a pillar of the burial chamber of Thutmose III: the forms of Ra that the seventy-five invocations name, among the earliest known copies of the text.",
    whatIsUnverified:
      "The tomb, the pillar and the identification as the Litany rest on the file page and Wikipedia; Bucher's publication was not read, and the labels were not read here, so which invocations these figures belong to is not known.",
    creator: "Photograph published by Paul Bucher (1932)",
    credit: "Paul Bucher, Les textes des tombes de Thoutmosis III et d'Aménophis II (1932), via Wikimedia Commons",
    licence: BUCHER_LICENCE,
    licenceStatus: "open",
    shows: "manuscript",
    identificationStatus: "unverified",
    verificationStatus: "unverified",
  },
  {
    key: "litany-kv34-pillar-colour-2002",
    manuscriptKey: "kv34",
    url: "https://upload.wikimedia.org/wikipedia/commons/c/cf/Egypt.KV34.03.jpg",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Egypt.KV34.03.jpg",
    institution: "In situ, tomb of Thutmose III (KV34), Valley of the Kings, as the file page states",
    objectDate: "Reign of Thutmose III, 1479–1425 BC (Wikipedia, 'Thutmose III')",
    imageDate: "December 2002",
    caption:
      "UNVERIFIED — A colour photograph of a painted pillar in a tomb, with a ceiling of stars behind it: four registers of standing mummiform figures in black outline, some with red sun disks, behind glass. It shows the same pillar face as Bucher's photograph of 1932 (the same figures in the same order), in its colours and in place. The file page says only 'Tomb KV34 (Thutmose III)'; it is filed under 'Litany of Re', and the Wikipedia article 'Litany of Re' captions it 'Litany of Re as depicted in KV34'.",
    whatIsUnverified:
      "That it shows the Litany rests on the Commons category and the Wikipedia caption; the file page itself names only the tomb. That it is the same face as Bucher's 'Pillar 1B' is this archive's comparison of the two photographs, not a published identification.",
    creator: "Photograph by Hajor",
    credit: "Hajor, CC BY-SA 2.0 (also GFDL), via Wikimedia Commons",
    licence: "CC BY-SA 2.0, or the GNU Free Documentation License, as the file page states (attribution required)",
    licenceStatus: "share_alike",
    shows: "manuscript",
    identificationStatus: "unverified",
    verificationStatus: "unverified",
  },
  {
    key: "litany-kv34-pillar-2a-bucher-1932",
    manuscriptKey: "kv34",
    url: "https://upload.wikimedia.org/wikipedia/commons/3/35/KV34_decoration_1932_Litany_of_Ra_Pillar_2A.jpg",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:KV34_decoration_1932_Litany_of_Ra_Pillar_2A.jpg",
    institution: "In situ, burial chamber of the tomb of Thutmose III (KV34), Valley of the Kings, as the file page states",
    objectDate: "Reign of Thutmose III, 1479–1425 BC (Wikipedia, 'Thutmose III')",
    imageDate: "Published 1932",
    caption:
      "UNVERIFIED — A black-and-white photograph of a pillar face: a row of six standing mummiform figures (one inside an oval frame) with short labels, above some twenty-five horizontal lines of cursive hieroglyphs. The file page, from Paul Bucher's publication of 1932, calls the figures 'Figures from the Litany of Re, with the beginning of the Short Version of the Amduat underneath': the two books written together on the pillars of the burial chamber of Thutmose III.",
    whatIsUnverified: "The identification of the figures and of the text below rests on the file page; Bucher's publication was not read and the hieroglyphs were not read here.",
    creator: "Photograph published by Paul Bucher (1932)",
    credit: "Paul Bucher, Les textes des tombes de Thoutmosis III et d'Aménophis II (1932), via Wikimedia Commons",
    licence: BUCHER_LICENCE,
    licenceStatus: "open",
    shows: "manuscript",
    identificationStatus: "unverified",
    verificationStatus: "unverified",
  },
  {
    key: "litany-papyrus-nany-deities",
    passageKey: "egy.litany.book",
    url: "https://upload.wikimedia.org/wikipedia/commons/7/7b/Deities_in_the_Litany_of_Ra.jpg",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Deities_in_the_Litany_of_Ra.jpg",
    objectDate: "Eleventh century BC (early Third Intermediate Period), as the file page dates it",
    caption:
      "UNVERIFIED — A detail of a painted papyrus: a row of eight standing mummiform figures in coloured collars, some with human faces and some with heads or emblems in place of a head (a ram's horns, a scarab, a cobra, a falcon, a stack of rings), under columns of hieroglyphs and beside a seated animal, a mummy in an oval frame and an eye. The file page, citing Forman and Quirke, Hieroglyphs and the Afterlife in Ancient Egypt (1996), says it is an illustration of the Litany of Ra from a papyrus of Nany, a Theban noblewoman of the eleventh century BC, and that these deities are forms of the sun god Ra.",
    whatIsUnverified:
      "The papyrus, its owner, its date and the identification as the Litany rest on the file page, which cites a book that was not read; where the papyrus is now is not stated there. The Metropolitan Museum holds a funerary papyrus of a Nauny of the same period (30.3.32), which its record calls an Amduat; whether this picture is from that papyrus or another is not known here.",
    creator: "Unknown Egyptian painter; photograph as published by Forman and Quirke (1996), as the file page states",
    credit: "Via Wikimedia Commons (from W. Forman and S. Quirke, Hieroglyphs and the Afterlife in Ancient Egypt, 1996)",
    licence: "Public domain (PD-Art: a faithful photograph of a two-dimensional work whose author died more than seventy years ago; PD-US-expired), as the file page states",
    licenceStatus: "open",
    shows: "manuscript",
    identificationStatus: "unverified",
    verificationStatus: "unverified",
  },
  {
    key: "litany-papyrus-tjanefer-gem-15148",
    passageKey: "egy.litany.book",
    url: "https://upload.wikimedia.org/wikipedia/commons/1/18/GEM15148-Cairo_33.jpg",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:GEM15148-Cairo_33.jpg",
    institution: "Grand Egyptian Museum, Giza, as the file page states",
    accessionNumber: "GEM 15148 / Cairo 33 (the file page's numbers)",
    objectDate: "Twenty-first Dynasty, as the file page dates it",
    caption:
      "UNVERIFIED — A long, low papyrus seen whole: a row of some two dozen standing mummiform figures separated by columns of text, with a standing figure, perhaps the owner, at the right-hand end. Its file page calls it the 'Litany of Re papyrus of Tjanefer', of the Twenty-first Dynasty, found at Bab el-Gasus, Deir el-Bahari, now GEM 15148 / Cairo 33: a later copy of the figures of the Litany made on papyrus for a Theban priest.",
    whatIsUnverified:
      "The owner, date, findspot, numbers and identification rest on the file page, which takes the photograph from a collector's website; the museum's record was not read. At this size the figures and text cannot be checked against the Litany.",
    creator: "Unknown Egyptian scribe; photograph from the website the file page names",
    credit: "Via Wikimedia Commons",
    licence: "Public domain (PD-Art, PD-old-100), as the file page states",
    licenceStatus: "open",
    shows: "manuscript",
    identificationStatus: "unverified",
    verificationStatus: "unverified",
  },
  {
    key: "litany-met-shabti-seti-i",
    manuscriptKey: "kv17",
    url: "https://images.metmuseum.org/CRDImages/eg/original/DP-14646-001.jpg",
    sourcePageUrl: "https://www.metmuseum.org/art/collection/search/544763",
    institution: "Metropolitan Museum of Art, New York",
    accessionNumber: "26.7.919",
    objectDate: "New Kingdom, Dynasty 19, reign of Seti I, ca. 1299–1290 BCE (the Met's record)",
    caption:
      "A shabti of Seti I in bright blue faience, the king wrapped as a mummy with crossed arms, wearing the striped nems headcloth, his body inscribed with bands of text; the Met's record gives it as from the tomb of Seti I (KV 17). Related evidence: an object from the tomb that holds Naville's standard text of the Litany, made for the king the text calls 'the royal Osiris'. The Litany's title speaks of 'porcelain figures' set on the ground when the book is read; whether figures like this one are meant is not established here. The Met dates the reign ca. 1299–1290 BCE, a different chronology from Wikipedia's 1290–1279 BC.",
    creator: "Unknown Egyptian craftsman",
    credit: MET_CREDIT,
    licence: MET_LICENCE,
    licenceStatus: "open",
    shows: "artefact",
    identificationStatus: "secure",
    verificationStatus: "unverified",
  },
  {
    key: "litany-met-ram-headed-god",
    passageKey: "egy.litany.1.26",
    url: "https://images.metmuseum.org/CRDImages/eg/original/DP-37109-001.jpg",
    sourcePageUrl: "https://www.metmuseum.org/art/collection/search/552738",
    institution: "Metropolitan Museum of Art, New York",
    accessionNumber: "30.8.256",
    objectDate: "Late Period, Saite Period, Dynasty 26, 664–525 BCE (the Met's record)",
    caption:
      "A small faience figure of a seated god with a ram's head and a corroded metal headdress, which the Met's record calls a 'Seated ram-headed god, possibly Amun-Re'. Related evidence, far later than the Litany: the ram-headed form of a sun god, as the twenty-sixth invocation hails Ra as 'the ram, the greatest of the creatures'. It is not connected with the Litany or the royal tombs.",
    creator: "Unknown Egyptian craftsman",
    credit: MET_CREDIT,
    licence: MET_LICENCE,
    licenceStatus: "open",
    shows: "artefact",
    identificationStatus: "secure",
    verificationStatus: "unverified",
  },
  {
    key: "litany-met-stela-re-harakhty",
    passageKey: "egy.litany.4.1.1",
    url: "https://images.metmuseum.org/CRDImages/eg/original/3A_38.jpg",
    sourcePageUrl: "https://www.metmuseum.org/art/collection/search/553114",
    institution: "Metropolitan Museum of Art, New York",
    accessionNumber: "14.1.418",
    objectDate: "Third Intermediate Period, ca. 1080–721 BCE (the Met's record)",
    caption:
      "A painted wooden stela, cracked across, from the Met's excavations at Thebes in 1913–14 (the Met's record): a falcon-headed god crowned with a sun disk sits on a throne before an offering stand with a lotus, under lines of hieroglyphs. The Met names the god Re-Harakhty. Related evidence: a falcon-headed form of the sun god, some centuries after the royal copies of the Litany, which joins the king's birth to Ra's as 'god of the two horizons'; whether the Met's Re-Harakhty is the god Naville renders by that phrase is not checked here, and the stela does not carry the Litany.",
    creator: "Unknown Egyptian painter",
    credit: MET_CREDIT,
    licence: MET_LICENCE,
    licenceStatus: "open",
    shows: "artefact",
    identificationStatus: "secure",
    verificationStatus: "unverified",
  },
];
