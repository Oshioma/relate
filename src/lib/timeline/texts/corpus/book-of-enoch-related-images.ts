// PICTURES FOR THE BOOK OF ENOCH (1 ENOCH).
//
// The order of preference is the archive's (AGENTS.md, "Timeline research
// image policy"). The Commons category "Book of Enoch" was read (December
// 2026) and each file page used was read through its raw wikitext; every
// picture was looked at, as a 960-pixel thumbnail, before it was added.
// - First, the book in its Geʽez form: the opening leaf of 1 Enoch in British
//   Library Or. 485 (sixteenth century), one of the manuscripts Charles's
//   edition of 1906 used (Wikipedia lists it as his 'g'). The file page names
//   the shelfmark and folio; the folio number '102' is written in the corner,
//   and the red opening line includes the words 'ዘሄኖክ' ('of Enoch') and
//   'ባረከ' ('he blessed'), as i. 1 begins. Secure.
// - Related ancient evidence: a leaf of the Chester Beatty papyrus XII
//   (fourth century, Greek), with the end of the Epistle of Enoch (cvi), the
//   title ΕΠΙΣΤΟΛΗ ΕΝΩΧ legible, and the start of Melito's homily. It is the
//   same book but not the Book of the Watchers, and is labelled so.
// - The printed history: the title page of the third edition (1838) of
//   Richard Laurence's English, the first English translation (first
//   published 1821), and the title page of the copy of Charles's SPCK book
//   whose page images this import was proofread against (the impression of
//   1962 of the 1917 book).
// - Context, UNVERIFIED: a photograph of an open Ethiopic manuscript in a
//   showcase, which its file name calls an eighteenth-century Book of Enoch in
//   the Bibliothèque nationale de France, while its description says
//   'Collections of the Louvre Abu Dhabi'; the text was not read.
// Considered and left out: another leaf of the Chester Beatty papyrus
// (University of Michigan, leaf 3 verso), whose thumbnail Commons refused
// (HTTP 429) and which would add no new kind of evidence; the cover art of a
// Finnish translation (a modern design); the scanned Russian, Hebrew and
// Amharic books in the category. No photograph of the Qumran fragments of
// Enoch (4Q201 and the rest) was found in the category; the existing timeline
// record already carries a photograph of another Cave 4 fragment, labelled as
// not being Enoch.

import type { Placed } from "./budge-underworld";

const COMMONS = "https://upload.wikimedia.org/wikipedia/commons";
const FILE = "https://commons.wikimedia.org/wiki/File:";

const CHARLES_PDF = "The_book_of_Enoch._Robert_Charles._1917_%28IA_bookofenoch0000unse%29.pdf";
const LAURENCE_PDF =
  "The_book_of_Enoch_the_prophet-_an_apocryphal_production%2C_supposed_for_ages_to_have_been_lost%2C_but_discovered_at_the_close_of_the_last_century_in_Abyssinia_%28IA_b28747859%29.pdf";

export const BOOK_OF_ENOCH_IMAGES: Placed[] = [
  {
    key: "1en-bl-or-485-f102r",
    passageKey: "gnostic.1en.book",
    url: `${COMMONS}/thumb/a/a7/BL_Or_485_f._102r.png/960px-BL_Or_485_f._102r.png`,
    sourcePageUrl: `${FILE}BL_Or_485_f._102r.png`,
    institution: "British Library, London",
    accessionNumber: "Or. 485, f. 102r",
    objectDate: "Sixteenth century (the file page; Wikipedia's list of the manuscripts gives the same)",
    caption:
      "A parchment leaf in two columns of Geʽez script in black and red: the start of the Ethiopic Book of Enoch in British Library Or. 485, folio 102 recto, as the file page says. The folio number 102 is written in the top corner; three short lines in a smaller hand stand above the columns, and the first line of the left column, in red, includes the words 'ዘሄኖክ' ('of Enoch') and 'ባረከ' ('he blessed'), as chapter i. 1 begins ('The words of the blessing of Enoch, wherewith he blessed'). The book survives complete only in Geʽez; Wikipedia lists this manuscript (with Jubilees) among those Charles used for his edition of 1906.",
    creator: "Unknown Ethiopian scribe",
    credit: "British Library, Public domain, via Wikimedia Commons",
    licence: "Public domain (PD-Art), as the file page states",
    licenceStatus: "open",
    shows: "manuscript",
    identificationStatus: "secure",
    verificationStatus: "unverified",
  },
  {
    key: "1en-chester-beatty-xii-f13v",
    passageKey: "gnostic.1en.book",
    url: `${COMMONS}/thumb/7/7b/Enoch_106.8-18%3B_Melito%27s_Homily_1-4_%28CBL_BP_XII%2C_f.13v%29.jpg/960px-Enoch_106.8-18%3B_Melito%27s_Homily_1-4_%28CBL_BP_XII%2C_f.13v%29.jpg`,
    sourcePageUrl: `${FILE}Enoch_106.8-18;_Melito's_Homily_1-4_(CBL_BP_XII,_f.13v).jpg`,
    institution: "Chester Beatty Library, Dublin",
    accessionNumber: "BP XII, f. 13v",
    objectDate: "Fourth century (the file page)",
    caption:
      "A ragged papyrus leaf in a frame, written in Greek capitals: above, the last lines of a text; in the middle, between two decorative flourishes, the title ΕΠΙΣΤΟΛΗ ΕΝΩΧ ('Epistle of Enoch') with a leafy line beneath it and the name ΜΕΛΙΤΩΝ; below, the start of the next work. The frame is labelled 'Enoch' and 'Melito 1-4'. The file page: 'Enoch 106.8-18; Melito's Homily 1-4', the end of the Epistle of Enoch and the beginning of Melito of Sardis's Passion homily, Egypt, fourth century. Related evidence: a Greek copy of the same book, older than any Geʽez manuscript, but of its last part (cvi), not the Book of the Watchers imported here.",
    creator: "Unknown scribe",
    credit: "Chester Beatty Library, Public domain, via Wikimedia Commons (Google Arts & Culture)",
    licence: "Public domain (PD-old-100-1923), as the file page states",
    licenceStatus: "open",
    shows: "manuscript",
    identificationStatus: "secure",
    verificationStatus: "unverified",
  },
  {
    key: "1en-laurence-1838-title-page",
    passageKey: "gnostic.1en.book",
    url: `${COMMONS}/thumb/0/07/${LAURENCE_PDF}/page5-960px-${LAURENCE_PDF}.jpg`,
    sourcePageUrl: `${FILE}The_book_of_Enoch_the_prophet-_an_apocryphal_production,_supposed_for_ages_to_have_been_lost,_but_discovered_at_the_close_of_the_last_century_in_Abyssinia_(IA_b28747859).pdf?page=5`,
    institution: "Wellcome Library (the scanned copy, via the Internet Archive)",
    accessionNumber: "Internet Archive b28747859",
    objectDate: "1838 (MDCCCXXXVIII, printed on the title page)",
    caption:
      "The title page of the third edition of the first English translation of 1 Enoch, headed by its Geʽez title: 'The Book of Enoch the Prophet: an apocryphal production, supposed for ages to have been lost; but discovered at the close of the last century in Abyssinia; now first translated from an Ethiopic MS. in the Bodleian Library. By Richard Laurence, LL.D., Archbishop of Cashel ... Third edition, revised and enlarged. Oxford ... MDCCCXXXVIII.' The first edition appeared in 1821 (as Wikipedia reports); this is the 1838 edition, not the first.",
    creator: "Richard Laurence (translator); printed by S. Collingwood for John Henry Parker, Oxford",
    credit: "Wellcome Library, scanned by the Internet Archive (b28747859), Public domain, via Wikimedia Commons",
    licence: "Public domain (PD-old-100-expired) and Public Domain Mark, as the file page states",
    licenceStatus: "open",
    shows: "historical_document",
    identificationStatus: "secure",
    verificationStatus: "unverified",
  },
  {
    key: "1en-charles-1917-title-page",
    passageKey: "gnostic.1en.book",
    url: `${COMMONS}/thumb/c/c9/${CHARLES_PDF}/page5-960px-${CHARLES_PDF}.jpg`,
    sourcePageUrl: `${FILE}The_book_of_Enoch._Robert_Charles._1917_(IA_bookofenoch0000unse).pdf?page=5`,
    institution: "Claremont School of Theology Library (the scanned copy, via the Internet Archive)",
    accessionNumber: "Internet Archive bookofenoch0000unse",
    objectDate: "1962 (printed on the title page); the book was first published in 1917",
    caption:
      "The title page of the copy of Charles's SPCK book whose page images this archive's text was proofread against: 'The Book of Enoch by R. H. Charles, D.Litt., D.D., with an introduction by the Rev. W. O. E. Oesterley, D.D. London S·P·C·K 1962', the tenth impression ('First published in 1917') of the book whose English is imported; a library stamp shows faintly through from the back of the leaf.",
    creator: "R. H. Charles (translator), W. O. E. Oesterley (introduction); SPCK, London (publisher)",
    credit: "Claremont School of Theology Library, scanned by the Internet Archive (bookofenoch0000unse), via Wikimedia Commons",
    licence: "PD-scan, as the file page states: a faithful scan of the printed page",
    licenceStatus: "open",
    shows: "historical_document",
    identificationStatus: "secure",
    verificationStatus: "unverified",
  },
  {
    key: "1en-ethiopic-manuscript-showcase",
    passageKey: "gnostic.1en.book",
    url: `${COMMONS}/thumb/d/d8/Etiopia%2C_libro_di_enoch_%28in_ge%27ez%29%2C_xviii_secolo_%28bnf%29.jpg/960px-Etiopia%2C_libro_di_enoch_%28in_ge%27ez%29%2C_xviii_secolo_%28bnf%29.jpg`,
    sourcePageUrl: `${FILE}Etiopia,_libro_di_enoch_(in_ge'ez),_xviii_secolo_(bnf).jpg`,
    institution: "Bibliothèque nationale de France, as the file name says; the description says 'Collections of the Louvre Abu Dhabi'",
    objectDate: "Eighteenth century, as the file name says",
    imageDate: "Photographed 14 November 2023, as the file page states",
    caption:
      "UNVERIFIED — An open bound manuscript in a glass showcase: the left page blank, the right page written in two columns of Geʽez script in black, with lines in orange-red and a band of blue at the head; a label below is unreadable in the photograph. The file name calls it 'Etiopia, libro di enoch (in ge'ez), xviii secolo (bnf)', an eighteenth-century Ethiopic Book of Enoch in the Bibliothèque nationale de France. Context: what a later Geʽez manuscript of the kind that preserved the whole book looks like.",
    whatIsUnverified:
      "That the manuscript is the Book of Enoch, that it is of the eighteenth century and that it belongs to the BnF all rest on the file name alone: the page shown was not read, no shelfmark is given, and the file's own description ('Collections of the Louvre Abu Dhabi') names a different place.",
    creator: "Unknown Ethiopian scribe; photograph by Francesco Bini (Sailko), as the file page states",
    credit: "Sailko (Francesco Bini), CC BY-SA 4.0, via Wikimedia Commons",
    licence: "CC BY-SA 4.0, as the file page states (the photographer's own work)",
    licenceStatus: "share_alike",
    shows: "manuscript",
    identificationStatus: "unverified",
    verificationStatus: "unverified",
  },
];
