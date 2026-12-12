// PICTURES OF THE BOOKS OF BREATHING.
//
// The order of preference is the archive's (AGENTS.md, "Timeline research
// image policy"). No picture of the Louvre papyrus no. 3284, the copy de
// Horrack translates, could be reached: the Louvre's collection site refused
// automated requests. First come three papyri that their Wikimedia Commons
// file pages call Books of Breathing (Turin, Berlin, and the papyrus of Hôr
// among the Joseph Smith Papyri). Their identifications rest on the file pages
// alone, so all three are UNVERIFIED and say exactly what is not verified.
// Then related evidence, each labelled as such, from the Metropolitan
// Museum's own records (read through its public collection API in December
// 2026), which mark them public domain under its Open Access policy (CC0): a
// Ptolemaic Book of the Dead, the book the Books of Breathing draw on, and
// Ptolemaic liturgies for Osiris, both made for one priest; and a
// Roman-period shroud that shows the dead as Osiris, as the text addresses its
// owner ("the Osiris N"), from the century of the latest Books of Breathing.
//
// Every picture was looked at before it was added. Wikimedia Commons refused
// requests (HTTP 429) for over an hour before the file pages could be read
// through its API; a fourth Commons file, a modern partial reconstruction of
// Hôr's papyrus, was found and left out.

import type { Placed } from "./budge-underworld";

const MET_CREDIT = "The Metropolitan Museum of Art, New York (Open Access)";
const MET_LICENCE = "Public domain (CC0 1.0), as the Met's Open Access collection record marks it";

export const BOOKS_OF_BREATHING_IMAGES: Placed[] = [
  {
    key: "breath-turin-c-1986",
    passageKey: "egy.breath.book",
    url: "https://upload.wikimedia.org/wikipedia/commons/1/1e/Book_of_Breathing_written_in_hieratic%2C_papyurs_-_Museo_Egizio%2C_Turin_C_1986_p01.jpg",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Book_of_Breathing_written_in_hieratic,_papyurs_-_Museo_Egizio,_Turin_C_1986_p01.jpg",
    institution: "Museo Egizio, Turin, as the file page states",
    accessionNumber: "C 1986 (the file page's number)",
    objectDate: "Roman Egypt, 1–200 CE, as the file page dates it",
    caption:
      "UNVERIFIED — A tall sheet of papyrus written in twenty-odd horizontal lines of hieratic, with holes and losses, which its file page, credited to the Museo Egizio, Turin, names a Book of Breathing (Turin C 1986) of the Roman period, 1–200 CE. If so, it is one of the late copies, of the period the texts were last written in.",
    whatIsUnverified:
      "That it is a Book of Breathing, its number and its date rest on the Commons file page alone; the Museo Egizio's own catalogue record was not read, and the hieratic was not read here. Which Book of Breathing it is (the First, translated here, or another) is not stated and not known here.",
    creator: "Unknown Egyptian scribe; photograph by the Museo Egizio, as the file page credits it",
    credit: "Museo Egizio, Turin, CC0, via Wikimedia Commons",
    licence: "CC0 1.0 (Creative Commons Zero, Public Domain Dedication), as the file page states",
    licenceStatus: "open",
    shows: "manuscript",
    identificationStatus: "unverified",
    verificationStatus: "unverified",
  },
  {
    key: "breath-berlin-neues-museum-shukir",
    passageKey: "egy.breath.book",
    url: "https://upload.wikimedia.org/wikipedia/commons/2/23/Part_of_the_Book_of_Breathing%2C_Hieratic_papyrus%2C_probably_from_Thebes%2C_Egypt._Ptolemaic_period%2C_323-30_BCE._Neues_Museum%2C_Berlin.jpg",
    sourcePageUrl:
      "https://commons.wikimedia.org/wiki/File:Part_of_the_Book_of_Breathing,_Hieratic_papyrus,_probably_from_Thebes,_Egypt._Ptolemaic_period,_323-30_BCE._Neues_Museum,_Berlin.jpg",
    institution: "Neues Museum, Berlin (Ägyptisches Museum und Papyrussammlung), as the file page states",
    objectDate: "Ptolemaic period, 323–30 BCE, as the file page dates it",
    imageDate: "22 July 2019",
    caption:
      "UNVERIFIED — A papyrus on display in the Neues Museum, Berlin, which its file page describes as 'Part of the Book of Breathing, hieratic papyrus. Probably from Thebes, Egypt. Ptolemaic period': a sheet with horizontal lines of signs, many of them recognisable hieroglyphs (birds, the eye, the ankh, a scarab) in cursive outline.",
    whatIsUnverified:
      "The identification, findspot and date come from the photographer's file page, not from the museum's record, which was not read, and no inventory number is given. The signs in the photograph look like cursive hieroglyphs rather than hieratic, so the file page's description is not reliable in every detail. Whether it is the First Book of Breathing, or the Berlin copy Brugsch published in 1851, is not known here.",
    creator: "Photograph by Osama Shukir Muhammed Amin FRCP(Glasg)",
    credit: "Osama Shukir Muhammed Amin FRCP(Glasg), CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0, as the file page states (attribution required)",
    licenceStatus: "share_alike",
    shows: "manuscript",
    identificationStatus: "unverified",
    verificationStatus: "unverified",
  },
  {
    key: "breath-jsp-fragment-i-hor",
    manuscriptKey: "jsp-hor",
    url: "https://upload.wikimedia.org/wikipedia/commons/5/5b/JSP_Papyri_Fragment_I.jpg",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:JSP_Papyri_Fragment_I.jpg",
    institution: "The Church of Jesus Christ of Latter-day Saints, as Wikipedia reports the owner of the fragments",
    objectDate: "Late Ptolemaic or early Roman (Baer), or first half of the 2nd century BCE (Quaegebeur), as Wikipedia reports them",
    caption:
      "UNVERIFIED — The fragment of the Joseph Smith Papyri known as JSP I, as its file page names it: a vignette of a figure lying on a lion-shaped bier with a second figure beside it, four jars beneath, and a crocodile below, between columns of hieroglyphs; the papyrus is pasted on paper, and pencil lines on the paper fill in parts of the figures that are lost. Wikipedia reports that JSP I comes from the Book of Breathing made for the Theban priest Hôr, and that Joseph Smith published its scene as Facsimile No. 1 of the Book of Abraham.",
    whatIsUnverified:
      "That the photograph is of JSP I rests on the file page, which gives no photographer or source that was checked; that JSP I belongs to Hôr's Book of Breathing is reported by Wikipedia from Egyptologists (Baer, Ritner) who were not read. Who drew the pencil lines, and when, is not established here.",
    creator: "Unknown Egyptian scribe and artist; photographer not stated on the file page",
    credit: "Via Wikimedia Commons (public domain, as the file page states)",
    licence: "Public domain, as the file page states",
    licenceStatus: "open",
    shows: "manuscript",
    identificationStatus: "unverified",
    verificationStatus: "unverified",
  },
  {
    key: "breath-met-book-of-the-dead-of-imhotep",
    passageKey: "egy.breath.book",
    url: "https://images.metmuseum.org/CRDImages/eg/original/2-35.9.20a%E2%80%93w_EGDP014589-4594.jpg",
    sourcePageUrl: "https://www.metmuseum.org/art/collection/search/551786",
    institution: "Metropolitan Museum of Art, New York",
    accessionNumber: "35.9.20a–w",
    objectDate: "Early Ptolemaic Period, about 332–200 BCE (the Met's record)",
    caption:
      "Part of the Book of the Dead of the priest of Horus Imhotep (Imuthes), early Ptolemaic, probably from Meir in Middle Egypt (the Met's record): columns of cursive hieroglyphic text under a frieze of small figures, with a vignette of a winged figure above seated figures. Related evidence, not a Book of Breathing: a Book of the Dead of the same period as the earlier Books of Breathing, which draw on that book and partly take its place.",
    creator: "Unknown Egyptian scribes",
    credit: MET_CREDIT,
    licence: MET_LICENCE,
    licenceStatus: "open",
    shows: "manuscript",
    identificationStatus: "secure",
    verificationStatus: "unverified",
  },
  {
    key: "breath-met-osiris-liturgies-imhotep",
    passageKey: "egy.breath.book",
    url: "https://images.metmuseum.org/CRDImages/eg/original/35.9.21a_o_Text1.jpg",
    sourcePageUrl: "https://www.metmuseum.org/art/collection/search/551976",
    institution: "Metropolitan Museum of Art, New York",
    accessionNumber: "35.9.21a–o",
    objectDate: "Early Ptolemaic Period, about 332–200 BCE (the Met's record)",
    caption:
      "A papyrus inscribed with six 'Osiris Liturgies', early Ptolemaic, probably from the south part of the necropolis of Meir (the Met's record), made for the same priest Imhotep as the Book of the Dead beside it: a long roll written in columns of hieratic. Related evidence, not a Book of Breathing: late funerary texts of Osiris, in the same script and period as the earlier Books of Breathing. Which liturgies the roll holds is not checked here.",
    creator: "Unknown Egyptian scribes",
    credit: MET_CREDIT,
    licence: MET_LICENCE,
    licenceStatus: "open",
    shows: "manuscript",
    identificationStatus: "secure",
    verificationStatus: "unverified",
  },
  {
    key: "breath-met-roman-osiris-shroud",
    passageKey: "egy.breath.1",
    url: "https://images.metmuseum.org/CRDImages/eg/original/DP360481.jpg",
    sourcePageUrl: "https://www.metmuseum.org/art/collection/search/548243",
    institution: "Metropolitan Museum of Art, New York",
    accessionNumber: "25.184.20",
    objectDate: "Roman Period, about 125 CE (the Met's record)",
    caption:
      "An 'Osiris shroud' of painted linen from Roman Egypt, about 125 CE (the Met's record): the dead person in the form of Osiris, crowned, with crook and flail, under a winged sun disk, between panels of gods. Related evidence: the dead shown as an Osiris, as the Book of Breathing addresses its owner ('the Osiris N'), in the century of the latest Books of Breathing; whether this burial had a Book of Breathing is not known here.",
    creator: "Unknown Egyptian painter",
    credit: MET_CREDIT,
    licence: MET_LICENCE,
    licenceStatus: "open",
    shows: "artefact",
    identificationStatus: "secure",
    verificationStatus: "unverified",
  },
];
