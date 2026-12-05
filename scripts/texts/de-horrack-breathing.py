"""Stage 30: the (First) Book of Breathing, "The Book of the Respirations", in
P. J. de Horrack's English, Records of the Past vol. IV (London: Samuel
Bagster and Sons, [1875]), pp. 119-128, from the Louvre papyrus no. 3284.

Writes src/lib/timeline/texts/corpus/books-of-breathing-text.ts: de Horrack's
fifteen numbered sections (1-10, 11a, 11b, 12-14) with the pages each runs
over, his line divisions, and his footnotes (all 22, keyed by page and number,
with the section each belongs to).

    python3 -I scripts/texts/de-horrack-breathing.py OCR_DIR \
        > src/lib/timeline/texts/corpus/books-of-breathing-text.ts

Everything was fetched with the User-Agent
"relate-archive-research (repo Oshioma/relate)".

THE WITNESSES (archive.org OCR, djvu.txt, saved in OCR_DIR under these names)
  P  P.txt  https://archive.org/details/recordsofpastbei04unse
            Princeton Theological Seminary Library copy of vol. IV.
            The copy text (its OCR is the cleanest of the five).
  T  T.txt  https://archive.org/details/recordsofpastbei04sociuoft
            University of Toronto (Robarts) copy, "Goldwin Smith" on the
            flyleaf. Its page images (pp. 119-128, fetched as
            https://archive.org/download/recordsofpastbei04sociuoft/page/N.jpg)
            were used for all the proofreading below.
  C  C.txt  https://archive.org/details/recordsofpastbei04sociiala
            University of California Libraries copy.
  R  R.txt  https://archive.org/details/recordsofthepast04unknuoft
            Trinity College, University of Toronto copy.
  B  B.txt  https://archive.org/details/recordsofpastbei04lond
            Brigham Young University copy, vols. II and IV bound together
            (vol. IV's preface, the Book of Respirations and its pages are
            the same).
  All five are the one printing: Birch's preface to the volume is dated
  "1st July, 1875" in P, T, C and R, and the text has the same pages (119-128)
  and the same line breaks in all five.

  Not used for the vote: the reprint in Egyptian Literature (New York: Colonial
  Press, 1901; archive.org egyptianliteratu00newyuoft), which was found by a
  full-text search but is a later resetting; sacred-texts.com, which refused
  the request (HTTP 403).

METHOD
  1. extract(): each OCR is cut from the line that begins the text
     ("Commencement of the Book of Respirations") to "It is finished.".
     Running heads and page numbers are dropped (the page numbers kept to
     date each line to its page), and so are the footnotes: a line is a
     footnote line when its letters are a run of the letters of the 22
     footnotes (FOOTNOTES, read on the page images) taken in order. A space
     before ; : ! ? (the 1875 printer's spacing) is closed up.
  2. The copy text is P's lines, corrected by FIXES (every hand correction:
     note numbers, section numerals and OCR misreadings, each checked on the
     page images of T) and by LINE_FIXES (lines the OCR split or joined).
  3. vote(): the copy text is aligned word by word (difflib) with each of
     the other four OCRs. Words are compared in lower case with digits and
     stray marks taken off (so that small capitals, which T, C and R read as
     capitals, and the footnote numbers do not count) and with section
     numerals ignored. Wherever three of the four agree on a reading other
     than the copy text's (a different word or stop, or a word the copy text
     lacks), the place is flagged.
  4. Every flag was looked at on the page images of T and has an entry in
     DECISIONS: "print" (the four OCRs read the print correctly and their
     reading is taken; none was needed) or "copy" (the copy text stands).
     The script stops if a flag has no decision or a decision is not used.
  5. The footnotes in FOOTNOTES are checked the same way: each must be found,
     letters only, in at least three of the five OCRs.
  6. TURNOVERS joins the lines the printer turned over (set indented under
     the line they finish, on the page images) to the line they finish, so
     that each printed line of the translation is one line here.

LAYOUT
  - Each section's text keeps de Horrack's line divisions, one printed line a
    line ("\n"); the rule he prints on p. 128 before the closing rubric of
    section 14 ("He is towed (like) Osiris ...") is kept as a blank line, and
    his row of eight dots after "evenly with his heart;" as ". . . . . . . .".
  - Small capitals (OSIRIS, AMMON-RA, ASAR-AAU, ...) are given as ordinary
    capitals and lower case, as P's OCR reads them; italics (Bat, persea, hak,
    aket, Hotep, "He is received") are not marked.
  - The section numerals, which de Horrack prints in the margin, are not in
    the text; they are the units' keys. Footnote numbers are not reproduced.

RESULT (run with --report to list also the places where only two of the four
other OCRs agree against the copy text)
  8 flags, all the row of dots on p. 128, all decided "copy"; no printed
  reading taken against P. Two of four: "(osmis)" for "(Osiris)" (T, C; R and
  B agree with P) and "secret" for "Sechet" (T, C; R and B agree with P), both
  OCR misreadings: the page image of T reads "(Osiris)" and "Sechet".

WHAT IS NOT IMPORTED (listed in the corpus file)
  De Horrack's introduction (pp. 119-120), which is read and cited for the
  papyrus's number, its probable Ptolemaic date and its script, and footnote
  4 on p. 125 (his account of the passage and his thanks to Chabas).
"""

import difflib
import json
import re
import sys
from collections import Counter

WITNESSES = ["P", "T", "C", "R", "B"]
BASE = "P"

# The 22 footnotes, as printed (read on the page images of T): (page, number,
# text). Curly quotes as printed.
FOOTNOTES = [
    (121, 1, "Nut personified the Upper Hemisphere of Heaven."),
    (121, 2, "Here was written the name of the deceased."),
    (122, 1, "Probably a substance used for purifying and perfuming."),
    (122, 2, "The earth."),
    (122, 3, "Heaven."),
    (122, 4, "The setting sun."),
    (122, 5, "The solar barque."),
    (123, 1, "Osiris."),
    (124, 1, "Another version: uniteth itself (to) the breath of thy nostrils."),
    (125, 1, "Another version: by thy Lord, Ra."),
    (125, 2, "Osiris."),
    (125, 3, "Those of the mummy."),
    (125, 4, "This is the acknowledgment of the resurrection effected by the ceremonies of the mummification. I am indebted to the friendly aid of M. Chabas for the translation of this and one or two other passages."),
    (126, 1, "Corrupted passage restored by means of the manuscripts of the Louvre."),
    (126, 2, "Another version: “thou art received.”"),
    (126, 3, "Corrupted passage: translation uncertain."),
    (127, 1, "Heliopolis."),
    (127, 2, "Hermopolis."),
    (128, 1, "Another version: “the living.”"),
    (128, 2, "Literally: “the Westerners.”"),
    (128, 3, "Illegible passage restored by means of the manuscripts of the Louvre."),
    (128, 4, "Another version: “this volume of the Book of Respirations is made for him and the souls of the gods.”"),
]

# Where each footnote's number stands in the text: (page, number) -> the words
# it follows (in the corrected text). Note 2 on p. 122 ("The earth.") has no
# number in the text on the page image; it glosses Seb, the first "Hall of
# Seb", and is placed there.
NOTE_ANCHORS = {
    (121, 1): "on the bosom of Nu-t;",
    (121, 2): "Hail to the Osiris N! thou art pure;",
    (122, 1): "thy middle is in Bat",
    (122, 2): "made to thee in the Hall of Seb.",
    (122, 3): "purified in the Hall of Shu.",
    (122, 4): "(as) Atum",
    (122, 5): "in the barque Neshem",
    (123, 1): "the members of the great god.",
    (124, 1): "respiratory organs with soft breath.",
    (125, 1): "by the Lord of Sati",
    (125, 2): "and by the great god.",
    (125, 3): "Strengthened by thine ornaments",
    (125, 4): "thou walkest, thou breathest everywhere.",
    (126, 1): "Thou art a divine soul in Tattu.",
    (126, 2): "He is received",
    (126, 3): "He is rewarded.",
    (127, 1): "Oh Strider, coming out of An,",
    (127, 2): "Oh Nostril, coming out of Sesennu,",
    (128, 1): "He is favoured among the faithful,",
    (128, 2): "like (the inhabitants) of the West;",
    (128, 3): "When he has retaken possession of his heart",
    (128, 4): "with the souls of the gods for ever and ever.",
}

# De Horrack's sections, by the words each begins with in the corrected text
# (his numerals are in the margin; 3 and 4 are read on the page image of
# p. 122, which P's OCR drops).
SECTIONS = [
    ("1", "Commencement of the Book of Respirations"),
    ("2", "Words spoken:\nHail to the Osiris N! thou art pure;"),
    ("3", "Hail to the Osiris N!\nThou, being very pure"),
    ("4", "Hail to the Osiris N!\nThine individuality"),
    ("5", "Thy soul maketh thee offerings"),
    ("6", "Hail to the Osiris N!\nAmmon is with thee"),
    ("7", "Hail to the Osiris N!\nThy soul doth breathe in the place"),
    ("8", "Hail to the Osiris N!\nThe gods of all Egypt"),
    ("9", "Hail to the Osiris N!\nSechet prevaileth"),
    ("10", "Hail to the Osiris N!\nThy soul liveth by the Book"),
    ("11a", "Words spoken by the gods who accompany"),
    ("11b", "Words spoken by the gods who dwell"),
    ("12", "Royal offering to Osiris"),
    ("13", "Oh Strider"),
    ("14", "Oh ye gods who dwell"),
]

# Hand corrections to P's lines, applied in order as plain replacements on the
# whole text (lines joined by "\n"); each must apply exactly once unless a
# count is given. Each was checked on the page images of T.
FIXES = [
    # Section numerals in the margin, which P's OCR reads into the line.
    ("1 Commencement of", "Commencement of"),
    ("2 Words spoken:", "Words spoken:"),
    ("5 Thy soul maketh", "Thy soul maketh"),
    ("6 Hail to the Osiris N!", "Hail to the Osiris N!"),
    ("7 Hail to the Osiris N!", "Hail to the Osiris N!"),
    ("8 Hail to the Osiris N!", "Hail to the Osiris N!"),
    ("9 Hail to the Osiris N!", "Hail to the Osiris N!"),
    ("io Hail to the Osiris N!", "Hail to the Osiris N!"),
    ("i ia Words spoken", "Words spoken"),
    ("nb Words spoken", "Words spoken"),
    ("1 2 Royal offering", "Royal offering"),
    ("13 Oh Strider", "Oh Strider"),
    ("14 Oh ye gods", "Oh ye gods"),
    # Footnote numbers read into the text (the print has superior figures).
    ("of Nu-t;l", "of Nu-t;"),
    ("Osiris N P thou art pure;", "Osiris N! thou art pure;"),
    ("in Bat 1 * and natron", "in Bat and natron"),
    ("Hall of Shu.3", "Hall of Shu."),
    ("(as) Atum4 in", "(as) Atum in"),
    ("barque Neshem5 with", "barque Neshem with"),
    ("of the great god. 1", "of the great god."),
    ("with soft\nbreath.1", "with soft\nbreath."),
    ("Lord of Sati '", "Lord of Sati"),
    ("by the great god.2", "by the great god."),
    ("thine ornaments3", "thine ornaments"),
    ("breathest everywhere.4", "breathest everywhere."),
    ("in Tattu.1", "in Tattu."),
    ("He is received 2 in", "He is received in"),
    ("He is rewarded.3", "He is rewarded."),
    ("coming out of An,1 t", "coming out of An,"),
    ("out of Sesennu,3", "out of Sesennu,"),
    ("among the faithful,1", "among the faithful,"),
    ("possession of his heart3", "possession of his heart"),
    ("for ever and ever.4", "for ever and ever."),
    # OCR misreadings in P, against the page image.
    ("great thy name among the elect,", "great thy name among the elect."),
    ("Thy heart is thine j", "Thy heart is thine;"),
    ("the sacred per sea in An.", "the sacred persea in An."),
    # The semicolon and note number after "West" (p. 128): P's OCR has
    # neither.
    ("like (the inhabitants) of the West\n", "like (the inhabitants) of the West;\n"),
    # The row of eight dots after "evenly with his heart;" (p. 128), which no
    # OCR reads.
    ("evenly with his heart;\n", "evenly with his heart; . . . . . . . .\n"),
    # The rule before the closing rubric (p. 128): a blank line.
    ("living on the earth for ever and ever.\nHe is towed", "living on the earth for ever and ever.\n\nHe is towed"),
]

# Lines the printer turned over (indented under the line they finish on the
# page images), each joined to the line before it: the opening words of the
# turned-over line, as they stand after FIXES.
TURNOVERS = [
    "of Nu-t;",
    "of the gods,\nProphet of Khem",
    "justified.\nConceal",
    "World.\nHe liveth",
    "Sanehem-u.",
    "great Hall.",
    "condiments.",
    "thee.\nHe writeth",
    "fingers.",
    "breath.\nHail",
    "West.\nThy person",
    "barque.\nThou art as",
    "to the Osiris N:\nThou dost follow Ra.",
    "Heaven (like) Osiris of the West",
    "aket, of bread Hotep,",
    "of hardness of heart (?)",
    "the gods.\nLet him enter",
]

# The flags of the vote, decided on the page images of T: (the copy text's
# word, the reading three or more OCRs agree on, the words before it in the
# copy text) -> ("copy" | "print", why).
DECISIONS = {
    # The row of eight dots after "evenly with his heart;" (p. 128) is on the
    # page image of T; none of the OCRs reads it (see FIXES).
    (".", "", "evenly with his heart;"): ("copy", "the dots are printed"),
    (".", "", "with his heart; ."): ("copy", "the dots are printed"),
    (".", "", "his heart; . ."): ("copy", "the dots are printed"),
    (".", "", "heart; . . ."): ("copy", "the dots are printed"),
    (".", "", ". . . ."): ("copy", "the dots are printed"),
}

NUMERAL = re.compile(r"^(\d{1,2}[ab]?|io|ia|ib|nb|i|I\.?|l)$")


def letters(s):
    return re.sub(r"[^a-z]", "", s.lower())


ALL_NOTE_LETTERS = "".join(letters(t) for _, _, t in FOOTNOTES)


def page_of(line):
    """A page number line, or a running head with one; returns the page or 0."""
    s = line.strip()
    m = re.fullmatch(r"(?:(\S+)\s+)?(?:RECORDS\s+OF\s+THE\s+PAST|BOOK\s+OF\s+RESPIRATIONS)\.?(?:\s+(\S+))?", s)
    if m:
        num = m.group(1) or m.group(2) or ""
    elif re.fullmatch(r"[\dIl ]{3,7}", s) and len(re.sub(r"\D", "", s.replace("I", "1").replace("l", "1"))) == 3:
        num = s
    else:
        return -1 if m is None else 0
    n = re.sub(r"\D", "", num.replace("I", "1").replace("l", "1"))
    return int(n) if n and 119 <= int(n) <= 129 else 0


def extract(path):
    raw = open(path, encoding="utf-8").read().splitlines()
    start = next(i for i, l in enumerate(raw) if re.search(r"commencement\s+of\s+the\s+book\s+of\s+respirations", l, re.I))
    end = next(i for i in range(start, len(raw)) if re.search(r"It\s+is\s+finished\.", raw[i]))
    page = 121
    segments = [[]]  # the lines of each page, between running heads
    pages = [page]
    for l in raw[start : end + 1]:
        s = re.sub(r"\s+", " ", l.replace("\u2019", "'").replace("\u201c", '"').replace("\u201d", '"')).strip()
        if not s:
            continue
        p = page_of(s)
        if p != -1:
            if segments[-1]:
                segments.append([])
                pages.append(page)
            if p:
                page = p
                pages[-1] = p
            continue
        segments[-1].append(s)
    out = []  # (page, line)
    for p, seg in zip(pages, segments):
        # The footnotes stand at the foot of the page: drop the run of lines
        # at the end of the page made of footnote letters.
        # (and any specks the OCR read there).
        while seg and (is_note(seg[-1]) or len(letters(seg[-1])) < 3):
            seg.pop()
        for s in seg:
            out.append((p, re.sub(r"\s+([;:!?])", r"\1", s)))
    return out


def is_note(line):
    words = line.split()
    while words and len(re.sub(r"[^A-Za-z]", "", words[0])) <= 1 and len(words) > 1:
        words = words[1:]
    ls = letters(" ".join(words))
    return len(ls) >= 3 and ls in ALL_NOTE_LETTERS


def apply_fixes(text):
    for old, new in FIXES:
        n = text.count(old)
        if n != 1:
            raise SystemExit(f"FIX applies {n} times: {old!r}")
        text = text.replace(old, new)
    return text


def norm(tok):
    t = tok.lower().replace("’", "'").replace("“", '"').replace("”", '"')
    t = re.sub(r"[\d*'\"`^|™]", "", t)
    return t


def tokens(lines):
    toks = []
    for t in " ".join(lines).split():
        if NUMERAL.match(t):
            continue
        n = norm(t)
        if n:
            toks.append(n)
    return toks


def vote(base_lines, others):
    base = []
    for li, line in enumerate(base_lines):
        for t in line.split():
            base.append((li, t, norm(t)))
    bn = [b[2] for b in base]
    readings = [dict() for _ in base]  # i -> {witness: reading}
    inserts = Counter()  # (i, seq) -> count
    for w, toks in others.items():
        sm = difflib.SequenceMatcher(None, bn, toks, autojunk=False)
        for op, i1, i2, j1, j2 in sm.get_opcodes():
            if op == "equal" or (op == "replace" and i2 - i1 == j2 - j1):
                for k in range(i2 - i1):
                    readings[i1 + k][w] = toks[j1 + k]
            elif op == "insert":
                inserts[(i1, " ".join(toks[j1:j2]))] += 1
            elif op == "delete":
                for k in range(i1, i2):
                    readings[k][w] = ""
    flags = []
    for i, r in enumerate(readings):
        c = Counter(r.values())
        for reading, n in c.items():
            if n == 2 and reading != bn[i] and "--report" in sys.argv:
                print(f"  2 of 4 read {reading!r} for {base[i][1]!r}: {r}", file=sys.stderr)
            if n >= 3 and reading != bn[i]:
                ctx = " ".join(b[1] for b in base[max(0, i - 4) : i])
                flags.append((base[i][1], reading, ctx))
    for (i, seq), n in inserts.items():
        if n >= 3:
            ctx = " ".join(b[1] for b in base[max(0, i - 4) : i])
            flags.append(("", seq, ctx))
    return flags


def main():
    src = sys.argv[1]
    wit = {w: extract(f"{src}/{w}.txt") for w in WITNESSES}
    if "--dump" in sys.argv:  # --dump W: print one witness's extracted lines
        for p, l in wit[sys.argv[3]]:
            print(p, l)
        return

    # The copy text, with each line's page.
    base_pairs = wit[BASE]
    text = apply_fixes("\n".join(l for _, l in base_pairs))
    # Pages: carry each original line's page through the fixes by matching
    # lines back in order (the fixes change lines but do not reorder them).
    lines = text.split("\n")
    pages = []
    j = 0
    for line in lines:
        if line == "":
            pages.append(pages[-1])
            continue
        best = None
        for k in range(j, min(j + 3, len(base_pairs))):
            if difflib.SequenceMatcher(None, letters(line), letters(base_pairs[k][1])).ratio() > 0.6:
                best = k
                break
        if best is None:
            raise SystemExit(f"cannot place line on a page: {line!r}")
        pages.append(base_pairs[best][0])
        j = best + 1

    # The vote.
    others = {w: tokens([l for _, l in wit[w]]) for w in WITNESSES if w != BASE}
    flags = vote(lines, others)
    used = set()
    for word, reading, ctx in flags:
        key = (word, reading, ctx)
        if key not in DECISIONS:
            print(f"UNDECIDED FLAG: {key!r}", file=sys.stderr)
            continue
        used.add(key)
    missing = [f for f in flags if f not in DECISIONS]
    unused = [k for k in DECISIONS if k not in used]
    if missing or unused:
        for k in unused:
            print(f"UNUSED DECISION: {k!r}", file=sys.stderr)
        raise SystemExit(f"{len(missing)} flags undecided, {len(unused)} decisions unused")
    taken = [k for k in used if DECISIONS[k][0] == "print"]
    print(f"vote: {len(flags)} flags, {len(taken)} printed readings taken", file=sys.stderr)

    # Footnotes: each found, letters only, in three or more of the OCRs.
    for page, n, t in FOOTNOTES:
        lt = letters(t)
        hits = sum(1 for w in WITNESSES if lt in letters(open(f"{src}/{w}.txt", encoding="utf-8").read()))
        if hits < 3:
            raise SystemExit(f"footnote {page}.{n} found in only {hits} OCRs")

    # Turnovers.
    joined = "\n".join(lines)
    page_by_line = list(pages)
    for t in TURNOVERS:
        k = joined.count("\n" + t)
        if k != 1:
            raise SystemExit(f"TURNOVER found {k} times: {t!r}")
        idx = joined.index("\n" + t)
        line_no = joined[:idx].count("\n") + 1
        del page_by_line[line_no]
        # A word broken at the turn ("Nether-" / "World.") keeps its hyphen,
        # as the same word has it elsewhere ("Nether-World", p. 126).
        joined = joined[:idx] + ("" if joined[idx - 1] == "-" else " ") + joined[idx + 1 :]
    lines = joined.split("\n")
    assert len(lines) == len(page_by_line)

    # Sections.
    starts = []
    for key, words in SECTIONS:
        first = words.split("\n")[0]
        cands = [i for i, l in enumerate(lines) if l.startswith(first) and "\n".join(lines[i:]).startswith(words)]
        after = [i for i in cands if not starts or i > starts[-1][1]]
        if not after:
            raise SystemExit(f"section {key} not found")
        starts.append((key, after[0]))
    units = []
    for n, (key, i) in enumerate(starts):
        j = starts[n + 1][1] if n + 1 < len(starts) else len(lines)
        body = lines[i:j]
        pg = [p for p, l in zip(page_by_line[i:j], body) if l]
        txt = "\n".join(body).strip("\n")
        units.append({"section": key, "firstPage": pg[0], "lastPage": pg[-1], "text": txt})

    # Notes into their sections.
    notes = []
    for page, n, t in FOOTNOTES:
        anchor = NOTE_ANCHORS[(page, n)]
        flat = [u["text"].replace("\n", " ") for u in units]
        where = [u["section"] for u, f in zip(units, flat) if anchor in f]
        if len(where) != 1 and anchor.startswith("Hail to the Osiris N! thou art pure"):
            where = ["2"]
        if len(where) != 1:
            raise SystemExit(f"note {page}.{n}: anchor in {len(where)} sections: {anchor!r}")
        notes.append({"page": page, "number": n, "section": where[0], "after": anchor, "text": t})

    check(units)
    write(units, notes)


def check(units):
    keys = [u["section"] for u in units]
    assert keys == [k for k, _ in SECTIONS], keys
    for u in units:
        t = u["text"].replace("; . . . . . . . .", ";")
        assert u["firstPage"] <= u["lastPage"]
        bad = re.findall(r"[0-9*|™\"']|  | [;:!?,.]|\n\n\n", t)
        if bad:
            raise SystemExit(f"section {u['section']}: stray marks {bad!r}")
    assert units[0]["firstPage"] == 121 and units[-1]["lastPage"] == 128


def write(units, notes):
    o = sys.stdout
    o.write("// GENERATED by scripts/texts/de-horrack-breathing.py from the archive.org\n")
    o.write("// OCR of five copies of Records of the Past vol. IV (London: Bagster,\n")
    o.write("// [1875]), 'The Book of Respirations', translated by P. J. de Horrack,\n")
    o.write("// pp. 121-128. Do not edit by hand: correct the generator (its FIXES,\n")
    o.write("// TURNOVERS and DECISIONS hold every decision made by hand) and run it\n")
    o.write("// again.\n\n")
    o.write("export type BreathingSection = {\n")
    o.write("  /** De Horrack's marginal numeral: '1' to '10', '11a', '11b', '12' to '14'. */\n")
    o.write("  section: string;\n")
    o.write("  /** The pages of Records of the Past vol. IV the section runs over. */\n")
    o.write("  firstPage: number;\n  lastPage: number;\n")
    o.write("  /** De Horrack's English, one printed line a line. */\n")
    o.write("  text: string;\n};\n\n")
    o.write("export type BreathingNote = {\n")
    o.write("  /** The page and the number printed there (he numbers his notes page by page). */\n")
    o.write("  page: number;\n  number: number;\n")
    o.write("  /** The section whose text carries the note's number. */\n")
    o.write("  section: string;\n")
    o.write("  /** The words the note's number follows. */\n")
    o.write("  after: string;\n  text: string;\n};\n\n")
    o.write("export const BREATHING_SECTIONS: BreathingSection[] = [\n")
    for u in units:
        o.write("  " + json.dumps(u, ensure_ascii=False) + ",\n")
    o.write("];\n\n")
    o.write("export const BREATHING_NOTES: BreathingNote[] = [\n")
    for n in notes:
        o.write("  " + json.dumps(n, ensure_ascii=False) + ",\n")
    o.write("];\n")


if __name__ == "__main__":
    main()
