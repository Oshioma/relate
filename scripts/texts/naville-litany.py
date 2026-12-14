"""Stage 31: the Litany of Ra (the Litany of Re, "the book of the worship of
Ra in the Ament"), in Edouard Naville's English, "The Litany of Ra", Records
of the Past vol. VIII (London: Samuel Bagster and Sons, [1876]), pp. 103-128,
translated from the royal tombs at Thebes with the tomb of Seti I as his
standard text.

Writes src/lib/timeline/texts/corpus/litany-of-re-text.ts: Naville's numbered
paragraphs (the title of chapter I, its paragraphs 1-79, chapter II 1-17,
chapter III 1-15, and chapter IV in three sections, 1-8, 1-9 and 1-2), each
with the pages it runs over, and his footnotes (all 69, keyed by page and
number, with the paragraph each belongs to).

    python3 -I scripts/texts/naville-litany.py OCR_DIR \
        > src/lib/timeline/texts/corpus/litany-of-re-text.ts

Everything was fetched with the User-Agent
"relate-archive-research (repo Oshioma/relate)".

THE WITNESSES (archive.org OCR, djvu.txt, saved in OCR_DIR under these names)
  P  P.txt  https://archive.org/details/recordsofpastbei08unse
            Princeton Theological Seminary Library copy of vol. VIII.
            The copy text (its OCR keeps the small capitals as capital and
            lower case, and is the cleanest of the four).
  R  R.txt  https://archive.org/details/recordsofthepast08unknuoft
            Trinity College, University of Toronto copy. Its page images
            (pp. 103-128, fetched as
            https://archive.org/download/recordsofthepast08unknuoft/page/nN.jpg
            with N = page + 11) were used for all the proofreading below.
  C  C.txt  https://archive.org/details/recordsofpastbei08sociiala
            University of California Libraries copy.
  V  V.txt  https://archive.org/details/RecordsOfThePastBeingEnglishTranslationsOfTheAssyrianAndEgyptianMonumentsVol081876
            An upload without a stated library or scanner (in archive.org's
            "masonic_library" collection), titled "Vol 08 1876".
  All four are the one printing: the same contents, the same pages (the
  Litany on pp. 103-128) and the same line breaks; the preface to the volume
  is dated "26th November, 1876" in P, C and R. The title pages carry no
  date. (A fifth file found by the search, archive.org cu31924027761893,
  is a later volume that only lists vol. VIII's contents; it was not used.)

METHOD
  1. extract(): each OCR is cut from "CHAPTER I." (p. 105) to "completely."
     (p. 128). Naville's introduction (pp. 103-104) is not imported (it is
     read and cited). Running heads ("THE LITANY OF RA.", "RECORDS OF THE
     PAST.", each one the start of a new page), page numbers and the
     signature lines ("VOL. VIII." and "9", "9*") are dropped, and so are the
     footnotes: on each page, the run of lines at its foot whose letters
     match that page's footnotes (FOOTNOTES, read on the page images).
  2. Paragraphs: a line begins a paragraph when it begins with a short run
     of figures or figure-like letters (the OCR reads "10" as "io", "11" as
     "n", "12" as "is") followed by a capital; the paragraphs must come out
     in Naville's numbers, chapter by chapter (EXPECTED), or the script
     stops. Chapter and section headings divide the chapters.
  3. The copy text is P's lines, with the paragraph numerals taken off,
     corrected by FIXES (every hand correction, each checked on the page
     images of R): footnote numbers and marks the OCR read into the line,
     OCR misreadings, and the rows of dots that mark Naville's lacunae, which
     no OCR reads correctly (their dots counted on the page images). The
     footnote figures glued to a word ("Ament,1", "Temt4") are taken off by
     one rule (strip_note_figures), listed in the script; anything left over
     is a FIX.
  4. The lines of each paragraph are joined into one paragraph. A word
     broken at a line end ("in-" / "telligent") is joined without its
     hyphen, except the compounds listed in KEEP_HYPHEN, which Naville
     hyphenates elsewhere too.
  5. vote(): the copy text is aligned word by word (difflib) with each of
     the other three OCRs. Words and stops are compared in lower case, with
     figures and quote marks taken off (so that small capitals, which C, R
     and V read as capitals, and the footnote figures do not count).
     Wherever two of the three agree on a reading other than the copy
     text's (a different word or stop, or a word the copy text lacks), the
     place is flagged.
  6. Every flag was looked at on the page images of R and has an entry in
     DECISIONS: "print" (the other OCRs read the print correctly and their
     reading is taken, by a FIX) or "copy" (the copy text stands). The
     script stops if a flag has no decision or a decision is not used.
  7. The footnotes in FOOTNOTES are checked the same way: each must be found,
     letters only, in at least three of the four OCRs, unless listed in
     NOTE_OCR_EXCEPTIONS with the reason.

LAYOUT
  - Each paragraph is one line of text. Naville's paragraph numbers are not
    in the text; they are the units' keys.
  - Small capitals (RA, OSIRIS, TEMT, TONEN, ...) are given as ordinary
    capitals and lower case; italics (urshi, nems, hik, urer, phagros, the
    Book of the Dead) are not marked.
  - Naville's rows of dots marking lacunae are kept, with as many dots as
    the page images show, spaced (". . . . . ."). Footnote figures are not
    reproduced.
  - Printer's errors are kept as printed and listed in MISPRINTS ("pnson"
    for "prison", p. 108); the corpus file notes them.

PROOFREADING AID (not a witness)
  The reprint of the Litany in Egyptian Literature (New York: Colonial Press,
  1901; archive.org egyptianliteratu00newyuoft, pp. 366-385) is a later,
  edited resetting ("O" for "Oh", American spellings, "seventy-five" for
  "75"), so it was not used in the vote. Its OCR was compared word by word
  with the result to catch misreadings that all four 1876 OCRs might share;
  every difference was looked at, and none showed an error in the result
  (the differences are the reprint's own changes or its OCR's errors).

RESULT
  131 paragraphs (title + 79 in chapter I, 17, 15, and 8 + 9 + 2 in chapter
  IV), on pp. 105-128, and 69 footnotes. 43 FIXES: 14 (marked "vote")
  correct places where two or more of the other OCRs read the print better
  than P; the rest take off footnote figures and stray marks, set the rows
  of dots, restore the ligatures (uraeus and phoenix with ae and oe) and
  correct misreadings the vote does not flag, among them "Greatest" for
  "createst" (p. 113), which all four OCRs share. With the FIXES applied
  the vote flags 15 places, all decided "copy" in DECISIONS (the small
  capitals SEB and the word "createst", which the other OCRs misread,
  footnote figures read as letters, a semicolon, and the rows of dots).
"""

import difflib
import json
import re
import sys
from collections import Counter

WITNESSES = ["P", "R", "C", "V"]
BASE = "P"

# The 69 footnotes, as printed (read on the page images of R): (page, number,
# the words the note's figure follows in the corrected text, the note).
# Curly quotes as printed. A note whose figure stands twice in the text
# (p. 122 n. 4, p. 125 n. 2) is anchored at its first place; the second place
# is given in NOTE_SECOND_ANCHORS.
FOOTNOTES = [
    (105, 1, "of the worship of Ra in the Ament,", "The heavenly region."),
    (105, 2, "of the worship of Temt", "The universal being."),
    (105, 3, "who is born as", "Under the form of."),
    (105, 4, "Supreme power, Tonen", "The earth."),
    (105, 5, "who produces his members,", "Gods."),
    (106, 1, "who speaks to his head,", "Who speaks to himself."),
    (107, 1, "the urn", "Crater."),
    (107, 2, "his form is that of Remi.", "The weeper."),
    (107, 3, "his form is that of At.", "A fish, most likely the phagros, the appearance of which was connected with the inundation."),
    (107, 4, "his form is that of Netert.", "The divine eye."),
    (107, 5, "(those whom he has created), that creates", "Vivifies."),
    (107, 6, "his form is that of Ntuti.", "The meaning of this name is doubtful."),
    (108, 1, "his form is that of Kerti.", "The god of the spheres."),
    (108, 2, "who glorifies his eye,", "Glorifies himself."),
    (108, 3, "his form is that of Chentament.", "A title of Osiris, literally “He who resides in the West.”"),
    (108, 4, "its form is that of Teb-ati.", "The covering of Ati, the air(?)."),
    (109, 1, "who dwells in his eye,", "Solar disk."),
    (109, 2, "his form is that of Shepi.", "The splendid one."),
    (109, 3, "who founds", "Gives a body to."),
    (109, 4, "he who invents", "Creates."),
    (109, 5, "his form is that of Aperto.", "Perhaps Anubis."),
    (109, 6, "and who fills his eye,", "Solar disk."),
    (110, 1, "the lock of hair that shines in . . . . . .", "Lacuna."),
    (110, 2, "the being who speaks to his eye.", "Who speaks to himself."),
    (111, 1, "his form is that of Herba.", "“He who raises his soul.”"),
    (111, 2, "his form is that of Kaba.", "“The high spirit.”"),
    (111, 3, "its form is that of Auai.", "Flesh, or substance."),
    (111, 4, "his form is that of Senekher.", "Literally, “the shining face.”"),
    (111, 5, "his form is that of the flame of Amto.", "“He who is on the ground.”"),
    (111, 6, "his form is that of Anteti.", "Doubtful meaning."),
    (111, 7, "the only one who names", "Creates, fashions."),
    (112, 1, "he who sets up the urshi", "The genii of the watches of the night."),
    (112, 2, "the monkey . . . . . .", "Lacuna."),
    (112, 3, "his form is that of Smato.", "He who opens the earth."),
    (112, 4, "his form is that of Nehi.", "He who is armed with teeth."),
    (112, 5, "They sing praises to the spirit Keschi,", "Doubtful meaning."),
    (113, 1, "he has completed the journey from Chepri.", "Ra under the form of a scarab."),
    (114, 1, "the door of the empyrean . . . . . .", "Lacuna."),
    (115, 1, "perfect gods . . . . . . .", "Lacunae."),
    (115, 2, "you make the universal covering", "Teb Temt."),
    (115, 3, "for he has struck Apap;", "Apophis, the great serpent of evil."),
    (116, 1, "makes the blessed servants of Ra come forth. He", "The royal Osiris."),
    (116, 2, "thou rulest the royal Osiris like Chuti", "The god of the two horizons."),
    (117, 1, "he calls (to life) the body of Kat;", "Unknown constellation."),
    (117, 2, "these latter make the god An", "The moon."),
    (119, 1, "The rays of Aten", "The solar disk."),
    (120, 1, "Oh, Ra who art in the Ament . . . . .", "Lacunae."),
    (120, 2, "because he is like the spirit of Hu and Sa", "Hu, the creative life; Sa, the intelligence."),
    (121, 1, "Ra comes forth from the cow Mehur,", "The water of the East."),
    (121, 2, "he sets in Netur;", "The water of the West."),
    (121, 3, "the name of Ra, Ammehur,", "He who comes forth from Mehur."),
    (121, 4, "it is his setting, Amnetur.", "He who is in Netur."),
    (121, 5, "the two goddesses that appears in Heset,", "One of the halls of the empyrean, which is here personified as a goddess."),
    (122, 1, "dwelling of the Akher;", "The lower region."),
    (122, 2, "he puts the veil nems", "The striped headdress generally worn on the statues of the kings."),
    (122, 3, "for he is the Horus of the two horizons.", "The planet Mars."),
    (122, 4, "that is the dwelling of Ra in the heavens;", "Thoth."),
    (123, 1, "the lord of years", "The eternal being."),
    (123, 2, "his two hands are the god Secheni;", "He who embraces."),
    (123, 3, "his spleen is the god Fenti;", "The god of the nose. Each part of the body of the deceased becomes a god. The same is found in the funereal texts, and especially in the Book of the Dead, ch. xlii."),
    (123, 4, "the god with the mysterious names;", "Osiris."),
    (123, 5, "his phallus is Tonen;", "The Osiris is a hermaphrodite being."),
    (123, 6, "his phallus is Tonen; . . . .", "Lacunae."),
    (124, 1, "he speaks to what is born of him,", "His own form."),
    (124, 2, "who holdest the sceptre hik,", "The sceptre which has the form of a hook, and commonly held in the hand of Osiris."),
    (125, 1, "great Prince crowned with the urer,", "The white and red crown, which is the emblem of dominion over both Upper and Lower Egypt."),
    (125, 2, "the great star who creates his names,", "His existences."),
    (125, 3, "they stretch out their hands towards him, the . . . . . .", "Tonen."),
    (126, 1, "make him like him who destroys his forms;", "Tonen."),
]

NOTE_SECOND_ANCHORS = {
    (122, 4): "the dwelling of Ra of the horizon.",
    (125, 2): "thou permittest him to shine like An of the heavens, the great star who creates his names,",
}

# The paragraphs Naville numbers, chapter by chapter: the key of each
# division and its numbers. Chapter I has an unnumbered title first.
EXPECTED = [
    ("1", ["title"] + [str(n) for n in range(1, 80)]),
    ("2", [str(n) for n in range(1, 18)]),
    ("3", [str(n) for n in range(1, 16)]),
    ("4.1", [str(n) for n in range(1, 9)]),
    ("4.2", [str(n) for n in range(1, 10)]),
    ("4.3", [str(n) for n in range(1, 3)]),
]
HEADINGS = {"CHAPTER II.": "2", "CHAPTER III.": "3", "SECTION I.": "4.1", "SECTION II.": "4.2", "SECTION III.": "4.3"}

# Words hyphenated at a line end that keep the hyphen: compounds Naville
# hyphenates inside the line too.
KEEP_HYPHEN = []

# Printer's errors kept as printed: (the printed word, the words before it,
# what is meant).
MISPRINTS = [
    ("pnson", "who puts his enemies into their", "prison"),
]

# Hand corrections to P's lines (paragraph numerals already off, footnote
# figures glued to words already stripped), applied in order as plain
# replacements on the whole text (lines joined by "\n"); each must apply
# exactly once. Each was checked on the page images of R.
FIXES = [
    # Footnote figures and marks the OCR reads into the line as letters or
    # stray marks (the print has superior figures, which are not reproduced).
    ("the Ament, * of the worship", "the Ament, of the worship"),
    ("of Remi.s", "of Remi."),
    ("and they develop, who destroys j", "and they develop, who destroys"),
    ("that of Shepi.j", "that of Shepi."),
    ("who names' the", "who names the"),
    ("the urshi 1 themselves", "the urshi themselves"),
    ("the god An'\n", "the god An\n"),
    ("The rays of Aten \u2018", "The rays of Aten"),
    ("cow Mehur,' he sets", "cow Mehur, he sets"),
    ("the shades of the dead ; ' when", "the shades of the dead ; when"),
    ("nans 2 upon his head", "nems upon his head"),
    ("is Tonen ;s . . . , the goddess", "is Tonen ; . . . . the goddess"),
    ("creates his names, 2 who knows", "creates his names, who knows"),
    ("the sceptre Aik , King", "the sceptre hik, King"),
    ("the urerf great god", "the urer, great god"),
    # Naville's rows of dots marking lacunae, which the OCR drops or reads as
    # figures and marks; the dots counted on the page images of R.
    ("the lock of hair that shines in\n'its form", "the lock of hair that shines in\n. . . . . . its form"),
    ("the monkey\n2 the being", "the monkey\n. . . . . . the being"),
    ("door of the empyrean 1 this book", "door of the empyrean . . . . . . this book"),
    ("perfect\ngods ' the enemies", "perfect\ngods . . . . . . . the enemies"),
    ("covering grow 1 you worship", "covering grow . . . . . . . . you worship"),
    ("in his disk 1 thou commandest", "in his disk . . . . . . . . thou commandest"),
    ("Oh, Ra who art in the Ament 1 who art", "Oh, Ra who art in the Ament . . . . . who art"),
    ("the mysterious\nbodies 1 they say", "the mysterious\nbodies . . . . . they say"),
    # OCR misreadings in P, against the page images of R. Those marked
    # "vote" were flagged by the vote (two or more of the other three OCRs
    # read the print); the rest are readings all four OCRs share or that
    # only P gets wrong without a flag, found in proofreading.
    ("his fonn is that", "his form is that", "vote"),
    ("thou Greatest the royal Osiris", "thou createst the royal Osiris", "all four OCRs read Greatest"),
    ("and who rnakest thy body", "and who makest thy body", "vote"),
    ("good Ament Such as thou art", "good Ament. Such as thou art", "vote"),
    ("like ChutT and the", "like Chuti and the", "vote"),
    ("from the place of destruction,\n", "from the place of destruction.\n", "vote"),
    ("which comes forth from the opening,", "which comes forth from the opening.", "vote"),
    ("the body of Kat he places", "the body of Kat; he places", "vote"),
    ("come to the King !. truly.", "come to the King ! truly.", "vote"),
    ("appears in\nH eset,", "appears in\nHeset,"),
    ("Plere is Osiris", "Here is Osiris", "vote"),
    ("that of Cpientament,", "that of Chentament,", "vote"),
    ("fixes\nthe ciown upon", "fixes\nthe crown upon", "vote"),
    ("like Sailu with", "like Sahu with", "vote"),
    ("tecting, 0I mysterious", "tecting, oh mysterious", "vote"),
    ("worships thee ; he-\naddresses", "worships thee ; he\naddresses"),
    ("and Tf.b Temt", "and Teb Temt"),
    # The ligatures of the print, which the OCR resolves.
    ("are uroeus.", "are uræus."),
    ("the mysterious phoenix,", "the mysterious phœnix,"),
    # The printer's error "pnson" (p. 108), which P's OCR silently corrects;
    # kept as printed (see MISPRINTS).
    ("enemies into their prison,", "enemies into their pnson,", "vote"),
]

# The flags of the vote that remain once FIXES are applied, decided on the
# page images of R: (the copy text's word, the reading two or more OCRs
# agree on, the words before it in the copy text) -> ("copy", why). Every
# place where the other OCRs read the print better was corrected by a FIX
# marked "vote", so no "print" decision is left.
DECISIONS = {
    # "Seb", in small capitals, which C, R and V read "SEE" (pp. 106, 125, 128).
    ("seb", "see", "his form is that of"): ("copy", "the page image reads SEB, in small capitals"),
    ("seb", "see", "he offers his casket to"): ("copy", "the page image reads SEB"),
    ("seb", "see", "is upon the earth like"): ("copy", "the page image reads SEB"),
    ("seb", "see", "seated upon the throne of"): ("copy", "the page image reads SEB"),
    # "createst", which C, R and V read "greatest" (pp. 113, 114); P reads
    # the third "Greatest" too (a FIX).
    ("createst", "greatest", "like thy spirit , thou"): ("copy", "the page image reads createst"),
    ("createst", "greatest", "thou createst them , thou"): ("copy", "the page image reads createst"),
    ("createst", "greatest", ", universal covering , who"): ("copy", "the page image reads createst"),
    # Footnote figures that the other OCRs read as an "s" glued to the word.
    ("", "s", "is that of aperto ."): ("copy", "the page image has the figure 5, a footnote figure"),
    ("", "s", "the flame of amto ."): ("copy", "the page image has the figure 5, a footnote figure"),
    ("", "s", "that appears in heset ,"): ("copy", "the page image has the figure 5, a footnote figure"),
    # "Osiris Temt ; four times." (p. 115): no full stop after the semicolon.
    ("", ".", "enemies , osiris temt ;"): ("copy", "the page image reads 'Temt ; four times.'"),
    # Rows of dots that some OCRs read, in part, as dots or a colon; the
    # dots are set from the page images (FIXES), so these stand.
    ("", ":", "the door of the empyrean"): ("copy", "the page image has six dots and the figure 1, no colon"),
    ("", ". . . .", "the goddess of cher ;"): ("copy", "the four dots are in the text, set from the page image"),
    ("", ". . . . . .", "hands towards him , the"): ("copy", "the six dots are in the text, set from the page image"),
    # "the two horizons ;" (p. 116), which two OCRs read with a colon.
    (";", ":", "spirit of the two horizons"): ("copy", "the page image has a semicolon"),
}

# Footnotes that fewer than three OCRs read whole, with the reason.
NOTE_OCR_EXCEPTIONS = {
    (107, 3): "C and R read 'phagros', as the page image does (in italic); P reads 'fhagros' and V 'fihagros'",
}


def letters(s):
    return re.sub(r"[^a-z]", "", s.lower())


def page_notes_letters():
    out = {}
    for page, _, _, text in FOOTNOTES:
        out[page] = out.get(page, "") + letters(text)
    return out


NOTE_LETTERS = page_notes_letters()
HEAD = re.compile(r"(THE\s+LITANY\s+OF\s+RA|RECORDS\s+OF\s+THE\s+PAST)", re.I)


def is_note_line(line, page):
    ls = letters(re.sub(r"^\W*\w?\W+", "", line)) or letters(line)
    pool = NOTE_LETTERS.get(page, "")
    if len(ls) < 3 or not pool:
        return False
    sm = difflib.SequenceMatcher(None, ls, pool, autojunk=False)
    longest = sm.find_longest_match(0, len(ls), 0, len(pool)).size
    return longest >= 0.5 * len(ls) and sum(b.size for b in sm.get_matching_blocks()) >= 0.8 * len(ls)


def extract(path):
    raw = open(path, encoding="utf-8").read().splitlines()
    start = next(i for i, l in enumerate(raw) if re.match(r"^\W*CHAPTER\s+I\.\s*$", l))
    end = next(i for i in range(start, len(raw)) if "completely." in raw[i])
    page = 105
    pages = {page: []}
    for l in raw[start : end + 1]:
        s = re.sub(r"\s+", " ", l.replace("’", "'").replace("“", '"').replace("”", '"')).strip()
        if not s:
            continue
        if HEAD.search(s) and len(s) < 34:
            page += 1
            pages[page] = []
            continue
        if re.fullmatch(r"[\dIilonT\"'*.\s]{1,6}", s) or re.match(r"^VOL\.", s):
            continue
        pages[page].append(s)
    out = []
    for p, seg in pages.items():
        while seg and (is_note_line(seg[-1], p) or len(letters(seg[-1])) < 2):
            DROPPED.append((path, p, seg.pop()))
        out.extend((p, s) for s in seg)
    out = [(p, re.sub(r"^\W*(CHAPTER I\.)$", r"\1", s)) for p, s in out]
    return out


DROPPED = []  # (witness, page, line): the footnote lines taken off, for --dropped

NUMERAL_TOKEN = re.compile(r"^(\d{1,2}(\.\d)?|[ilIto]|io|is|n)$")
# How the OCR misreads the figures of the paragraph numbers: "io" for 10,
# "is" for 12, "n" for 11, "t 5" for 15.
FIGURE_MISREADS = {"i": "1", "l": "1", "I": "1", "t": "1", "o": "0", "s": "2", "n": "11"}


def numeral_value(tokens):
    figures = "".join(FIGURE_MISREADS.get(c, c) for c in "".join(tokens) if c != ".")
    return int(figures) if figures.isdigit() else None


def split_paragraphs(pairs):
    """Returns [(division, number, [(page, line), ...])] in order."""
    divisions = dict(EXPECTED)
    out = []
    div = "1"
    want = list(divisions[div])
    cur = None
    for p, s in pairs:
        if s in ("CHAPTER I.", "CHAPTER IV."):
            continue
        key = s.upper().replace("SECTION HI.", "SECTION III.")
        if key in HEADINGS:
            if want:
                raise SystemExit(f"division {div}: paragraphs {want} not found")
            div = HEADINGS[key]
            want = list(divisions[div])
            cur = None
            continue
        if want and want[0] == "title" and s.startswith("Title."):
            cur = (div, "title", [(p, s[len("Title.") :].strip())])
            out.append(cur)
            want.pop(0)
            continue
        words = s.split()
        k = 0
        while k < len(words) - 1 and k < 2 and NUMERAL_TOKEN.match(words[k]):
            k += 1
        if k and want and words[k][:1].isupper() and numeral_value(words[:k]) == int(want[0]):
            cur = (div, want.pop(0), [(p, " ".join(words[k:]))])
            out.append(cur)
            continue
        if cur is None:
            raise SystemExit(f"text before the first paragraph of {div}: {s!r}")
        cur[2].append((p, s))
    if want:
        raise SystemExit(f"division {div}: paragraphs {want} not found")
    return out


def strip_note_figures(line):
    """Takes off the footnote figures and marks the OCR glues to a word or a
    stop: 'Ament,1' -> 'Ament,', 'Temt4' -> 'Temt', 'as3' -> 'as'."""
    line = re.sub(r"(?<=[A-Za-z.,;:!)])(\d)(?=\s|$|[ ,;.])", "", line)
    return line


def apply_fixes(text):
    for old, new, *_ in FIXES:
        n = text.count(old)
        if n != 1:
            raise SystemExit(f"FIX applies {n} times: {old!r}")
        text = text.replace(old, new)
    return text


def join_lines(lines):
    out = ""
    for l in lines:
        if not out:
            out = l
        elif out.endswith("-") and not out.endswith(" -"):
            word = re.search(r"(\S+)$", out).group(1) + l.split()[0]
            if any(word.startswith(k) for k in KEEP_HYPHEN):
                out += l
            else:
                out = out[:-1] + l
        else:
            out += " " + l
    return out


def norm_tokens(text):
    t = text.lower().replace("’", "'").replace("“", '"').replace("”", '"')
    t = re.sub(r"[\d*\"`^|™■‘']", " ", t)
    return re.findall(r"[a-z\-]+|[.,;:!?()]", t)


def witness_text(pairs):
    """A whole witness as one string for the vote: headings, "Title." and
    the paragraph numerals at line starts off, lines joined (hyphens taken
    off at line ends). The other witnesses are not divided into paragraphs:
    the vote runs over the whole text."""
    lines = []
    for _, s in pairs:
        if re.fullmatch(r"(CHAPTER|SECTION) [IVXHiv]+\.", s, re.I):
            continue
        s = re.sub(r"^Title\.\s*", "", s)
        words = s.split()
        k = 0
        while k < len(words) - 1 and k < 2 and re.fullmatch(r"[\d\\*]{1,2}(\.\d)?|[ilIto]|io|n", words[k]):
            k += 1
        if k and words[k][:1].isupper():
            words = words[k:]
        lines.append(" ".join(words))
    return join_lines(lines)


def vote(base_text, others):
    # Naville's rows of dots are set from the page images (no OCR reads
    # them), so they are left out of the vote.
    bt = norm_tokens(re.sub(r"(?:\. ){2,}\.", " ", base_text))
    readings = [dict() for _ in bt]
    inserts = Counter()
    for w, text in others.items():
        toks = norm_tokens(text)
        sm = difflib.SequenceMatcher(None, bt, toks, autojunk=False)
        for op, i1, i2, j1, j2 in sm.get_opcodes():
            if op == "equal" or (op == "replace" and i2 - i1 == j2 - j1):
                for k in range(i2 - i1):
                    readings[i1 + k][w] = toks[j1 + k]
            elif op == "insert":
                inserts[(i1, " ".join(toks[j1:j2]))] += 1
            elif op == "delete":
                for k in range(i1, i2):
                    readings[k][w] = ""
            else:
                for k in range(i1, i2):
                    readings[k][w] = "?" + w
    flags = []
    for i, r in enumerate(readings):
        for reading, n in Counter(r.values()).items():
            if n >= 2 and reading != bt[i] and not reading.startswith("?"):
                flags.append((bt[i], reading, " ".join(bt[max(0, i - 5) : i])))
    for (i, seq), n in inserts.items():
        if n >= 2:
            flags.append(("", seq, " ".join(bt[max(0, i - 5) : i])))
    return flags


def main():
    src = sys.argv[1]
    wit = {w: extract(f"{src}/{w}.txt") for w in WITNESSES}
    if "--dump" in sys.argv:
        for p, l in wit[sys.argv[3]]:
            print(p, l)
        return
    if "--dropped" in sys.argv:
        for w, p, l in DROPPED:
            print(w[-5:], p, l)
        return
    paras = split_paragraphs(wit[BASE])
    # The copy text: paragraphs joined by a blank line, their lines by "\n".
    marker = "\n\n"
    text = marker.join("\n".join(strip_note_figures(s) for _, s in lines) for _, _, lines in paras)
    text = apply_fixes(text)
    blocks = text.split(marker)
    assert len(blocks) == len(paras)
    units = []
    for (div, num, lines), block in zip(paras, blocks):
        ls = block.split("\n")
        pg = [p for p, _ in lines]
        # The printer sets a space before ; : ! ? (French style); it is closed up.
        joined = re.sub(r"\s+([;:!?])", r"\1", join_lines(ls))
        units.append({"division": div, "number": num, "firstPage": pg[0], "lastPage": pg[-1], "text": joined})
    if "--units" in sys.argv:
        for u in units:
            print(u["division"], u["number"], u["firstPage"], u["text"])
        return
    base_text = " ".join(u["text"] for u in units)
    others = {}
    for w in WITNESSES:
        if w == BASE:
            continue
        others[w] = witness_text(wit[w])
    flags = vote(base_text, others)
    used = set()
    undecided = []
    for f in flags:
        if f in DECISIONS:
            used.add(f)
        else:
            undecided.append(f)
            print(f"UNDECIDED FLAG: {f!r}", file=sys.stderr)
    unused = [k for k in DECISIONS if k not in used]
    for k in unused:
        print(f"UNUSED DECISION: {k!r}", file=sys.stderr)
    if undecided or unused:
        raise SystemExit(f"{len(undecided)} flags undecided, {len(unused)} decisions unused")
    taken = [f for f in FIXES if f[2:] == ("vote",)]
    print(f"vote: {len(flags)} flags left, all decided 'copy'; {len(taken)} earlier flags corrected by FIXES; {len(FIXES)} FIXES in all", file=sys.stderr)

    # Footnotes: found, letters only, in three or more of the OCRs.
    whole = {w: letters(open(f"{src}/{w}.txt", encoding="utf-8").read()) for w in WITNESSES}
    for page, n, _, t in FOOTNOTES:
        hits = sum(1 for w in WITNESSES if letters(t) in whole[w])
        if hits < 3 and (page, n) not in NOTE_OCR_EXCEPTIONS:
            raise SystemExit(f"footnote {page}.{n} found in only {hits} OCRs")

    notes = []
    for page, n, anchor, t in FOOTNOTES:
        where = [u for u in units if anchor in u["text"]]
        if len(where) != 1:
            raise SystemExit(f"note {page}.{n}: anchor in {len(where)} paragraphs: {anchor!r}")
        u = where[0]
        if not (u["firstPage"] <= page <= u["lastPage"]):
            raise SystemExit(f"note {page}.{n}: paragraph {u['division']}.{u['number']} is not on p. {page}")
        notes.append({"page": page, "number": n, "paragraph": f"{u['division']}.{u['number']}", "after": anchor, "text": t})
    for (page, n), anchor in NOTE_SECOND_ANCHORS.items():
        if sum(anchor in u["text"] for u in units) != 1:
            raise SystemExit(f"second anchor of {page}.{n} not found once")
    for word, before, _ in MISPRINTS:
        if sum(f"{before} {word}" in u["text"] for u in units) != 1:
            raise SystemExit(f"misprint {word!r} not found once")
    check(units)
    write(units, notes)


def check(units):
    assert len(units) == sum(len(v) for _, v in EXPECTED)
    for u in units:
        t = re.sub(r" ?(?:\. ){2,}\.", " DOTS", u["text"].replace("75 forms", "forms").replace("75 spheres", "spheres"))
        bad = re.findall(r"[0-9*|™■\"_{}]|  | [,;.:](?! \.)|[a-z][A-Z]{2,}|\b(?!DOTS)[A-Z]{3,}\b", t)
        if bad:
            raise SystemExit(f"paragraph {u['division']}.{u['number']}: stray marks {bad!r}: {t[:80]!r}")
    assert units[0]["firstPage"] == 105 and units[-1]["lastPage"] == 128


def write(units, notes):
    o = sys.stdout
    o.write("// GENERATED by scripts/texts/naville-litany.py from the archive.org OCR\n")
    o.write("// of four copies of Records of the Past vol. VIII (London: Bagster,\n")
    o.write("// [1876]), 'The Litany of Ra', translated by Edouard Naville, pp. 105-128.\n")
    o.write("// Do not edit by hand: correct the generator (its FIXES and DECISIONS\n")
    o.write("// hold every decision made by hand) and run it again.\n\n")
    o.write("export type LitanyParagraph = {\n")
    o.write("  /** Naville's chapter ('1', '2', '3'), or chapter IV's section ('4.1', '4.2', '4.3'). */\n")
    o.write("  division: string;\n")
    o.write("  /** Naville's paragraph number in that division, or 'title' (chapter I's title). */\n")
    o.write("  number: string;\n")
    o.write("  /** The pages of Records of the Past vol. VIII the paragraph runs over. */\n")
    o.write("  firstPage: number;\n  lastPage: number;\n")
    o.write("  /** Naville's English, as one paragraph. */\n")
    o.write("  text: string;\n};\n\n")
    o.write("export type LitanyNote = {\n")
    o.write("  /** The page and the number printed there (he numbers his notes page by page). */\n")
    o.write("  page: number;\n  number: number;\n")
    o.write("  /** The paragraph whose text carries the note's figure: division and number. */\n")
    o.write("  paragraph: string;\n")
    o.write("  /** The words the note's figure follows. */\n")
    o.write("  after: string;\n  text: string;\n};\n\n")
    o.write("export const LITANY_PARAGRAPHS: LitanyParagraph[] = [\n")
    for u in units:
        o.write("  " + json.dumps(u, ensure_ascii=False) + ",\n")
    o.write("];\n\n")
    o.write("export const LITANY_NOTES: LitanyNote[] = [\n")
    for n in notes:
        o.write("  " + json.dumps(n, ensure_ascii=False) + ",\n")
    o.write("];\n")


if __name__ == "__main__":
    main()
