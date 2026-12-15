"""Stage 33: the hymns and prayers to Thoth in Adolf Erman, The Literature
of the Ancient Egyptians, translated into English by Aylward M. Blackman
(London: Methuen & Co., 1927; New York: E. P. Dutton, 1927).

Writes src/lib/timeline/texts/corpus/hymns-to-thoth-text.ts: the four
pieces Erman gives to Thoth, each with its pages, Erman's footnotes to it,
and the words the print sets in italic.

    python3 -I scripts/texts/erman-hymns-to-thoth.py OCR_DIR \
        > src/lib/timeline/texts/corpus/hymns-to-thoth-text.ts

Everything was fetched with the User-Agent
"relate-archive-research (repo Oshioma/relate)".

THE SET. Everything in the book addressed to Thoth, and nothing else:
  1. "3. To Thoth" (p. 140), in "Religious Poems" of Part II, "From the
     Older Period": a hymn from a writing-board in the British Museum
     ("Brit. Mus., 5656"), with Erman's summary of how it goes on.
  2. "[Prayer to Thoth.]" (p. 305), Pap. Anastasi V, 9. 2 ff.
  3. "[Prayer to Thoth.]" (pp. 305-306), Pap. Sallier I, 8. 2 ff.
  4. "[To an image of Thoth.]" (pp. 306-307), Pap. Anastasi III, 4. 12 ff.
  Nos. 2-4 open "6. Shorter Hymns and Prayers" of Part III, "From the New
  Kingdom" (pp. 305 ff.), whose headnote (kept as HEADNOTE) says Erman
  gives first place to the poems addressed to Thoth. The prayers that follow
  them (to Re and to Amun) are not addressed to Thoth and are not taken; a
  prayer to Amun on p. 307 names Thoth once ("in front of Thoth, thy (scribe
  ? of) Truth") and is not taken either.

THE WITNESSES (archive.org OCR, the plain-text djvu.txt, saved in OCR_DIR
under these names). All six are scans of the one 1927 printing ("First
Published in 1927", "Printed in Great Britain"); B, C, D and A carry the
Methuen title page, E and F the Dutton one. The pages and the line breaks
are the same in all six for every page used here (pp. 140, 305-307).
  A  A.txt  https://archive.org/details/literatureofanci0000adol
            Methuen, from the library of Canterbury Cathedral. The copy
            text; its page images (https://archive.org/download/
            literatureofanci0000adol/page/nN.jpg, N = 187 for p. 140, 352-354
            for pp. 305-307, 14 for p. xi) were read for every decision below.
  B  B.txt  https://archive.org/details/literatureofanci0000unse_q0r2
            Methuen, from St Deiniol's Library, Hawarden.
  C  C.txt  https://archive.org/details/literatureofanci0000adol_d8q3
            Methuen (Graduate Theological Union).
  D  D.txt  https://archive.org/details/bwb_KV-235-674
            Methuen (Better World Books).
  E  E.txt  https://archive.org/details/literatureofanci0000adol_p1f5
            Dutton, New York.
  F  F.txt  https://archive.org/details/literatureofanci0000adol_j0d7
            Dutton, New York.
  A seventh copy, https://archive.org/details/in.ernet.dli.2015.532519
  (Digital Library of India), lacks these pages and was not used.

METHOD
  1. regions(): in each witness the lines of p. 140 from the line after the
     heading "3. TO THOTH" (which F's OCR misreads; the heading is given
     from the page image) to
     "4. HYMNS TO OSIRIS", the footnotes of p. 140, and pp. 305-307 from
     "6. SHORTER HYMNS AND PRAYERS" to the next heading ("[PRAYER TO RE.]"),
     with the end of the last footnote, which runs over to p. 307, are cut
     out by their first and last words. Running heads, page numbers and the
     signature "20" are dropped. Footnotes are kept apart from the text.
  2. vote(): the copy text A is aligned word by word (difflib, on lower-case
     letters, or on the marks of a token that has no letters) with each of
     B-F. At every word of A the six readings are counted, and a reading
     that more witnesses give than give A's is taken. Every change is
     printed to stderr; places where three or more of B-F have words that A
     lacks are printed too, and each is decided in INSERTS (none was needed).
  3. FIXES: every other correction, by hand from the page images of A: the
     footnote figures, which the OCR reads as "?", "®", "*", "§", "!" or a
     digit run into the word, are taken out (the place of each note is kept
     in NOTES); the long vowels the print marks (Thōth, Kēb, Sēth) and "dôm"
     are restored; OCR misreadings the vote does not settle.
  4. The lines are joined into paragraphs at the paragraph starts read on
     the page images (PARAGRAPHS); a word broken at a line end is joined
     without its hyphen ("col-league", "wilder-ness"); the printer's spaces
     before ! ? ; : and inside quotation marks are closed up, and the
     quotation marks are curled.
  5. ITALIC: Erman's preface (p. xi) says: "In my translations I have
     indicated free renderings of passages and other interpolations by
     italics; brackets denote restorations." The words set in italic in
     these four pieces were read on the page images and are listed with each
     piece, so that Erman's own words can be told from his renderings; the
     text itself is plain. The headings in square brackets ("[Prayer to
     Thoth.]") are Erman's, not the papyri's, by the same preface; their
     small capitals are given as ordinary letters.
  6. NOTES: Erman's footnotes (one by Blackman, marked "[Translator]") are
     given apart, each with the words its figure follows. The italic of the
     papyrus names in the notes ("Pap. Anastasi") is not marked.
"""

import difflib
import json
import re
import sys
from collections import Counter

WITNESSES = ["A", "B", "C", "D", "E", "F"]
BASE = "A"

TH = r"Th[^\s]{0,3}th"

# (name, first line, last line, inclusive of the last?), searched in this
# order, each after the end of the one before.
REGIONS = [
    ("p140", r"^In\s+the\s+form\s+of\s+a\s+schoolboy", r"^4\.\s*HYMNS\s+TO\s+OSIRIS", False),
    ("p140n", r"Brit\.\s*Mus", r"practical\s+applications\s+may\s+be\s+later", True),
    ("p305", r"^6\.\s*SHORTER\s+HYMNS", r"^\[PRAYER\s+TO\s+R", False),
    ("p307n", r"^that\s+the\s+image\s+of\s+" + TH, r"Translator\]", True),
]

DROP = [
    r"^(\d{3}|[S8]0\d)\s+EGYPTIAN\s+LITERATURE\s*$",
    r"^FROM\s+THE\s+(NEW\s+KINGDOM|OLDER\s+PERIOD)\s+\d+\s*$",
    r"^20\s*$",
]

# Within p305, the footnotes of p. 305 run from the first line to the line
# before the running head of p. 306, and those of p. 306 from "In view of
# what follows" to the end of the region.
NOTE_BLOCKS = [
    (r"Pap\.\s*Anastas\w*,\s*v\.", r"EGYPTIAN\s+LITERATURE"),
    (r"^\W{0,3}\d?\s*In\s+view\s+of\s+what\s+follows", None),
]


def read(path):
    with open(path, encoding="utf-8") as f:
        return [l.rstrip() for l in f]


def cut(lines, first, last, inclusive, start=0):
    """The lines from the first match of `first` at or after `start` to the
    next match of `last`; and the index after the region."""
    for i in range(start, len(lines)):
        if re.search(first, lines[i]):
            for j in range(i + 1, len(lines)):
                if re.search(last, lines[j]):
                    return (lines[i : j + 1] if inclusive else lines[i:j]), j
            raise SystemExit(f"no end {last!r}")
    raise SystemExit(f"no start {first!r}")


def regions(path):
    lines = read(path)
    out = {}
    pos = 0
    for name, first, last, inc in REGIONS:
        region, pos = cut(lines, first, last, inc, pos)
        out[name] = [l for l in region if l.strip()]
    body, notes305, notes306 = [], [], []
    mode = "body"
    for l in out["p305"]:
        if mode == "body" and re.search(NOTE_BLOCKS[0][0], l):
            mode = "n305"
        elif mode == "n305" and re.search(NOTE_BLOCKS[0][1], l):
            mode = "body"
        elif mode == "body" and re.search(NOTE_BLOCKS[1][0], l):
            mode = "n306"
        (body if mode == "body" else notes305 if mode == "n305" else notes306).append(l)
    out["p305"] = body
    out["p305n"] = notes305
    out["p306n"] = notes306
    for k in out:
        out[k] = [l for l in out[k] if not any(re.search(d, l) for d in DROP)]
    return out


def key(tok):
    k = re.sub(r"[^a-z]", "", tok.lower())
    return k or tok


CHANGES = []
INSERT_FLAGS = []


def vote(name, wit):
    """wit: {siglum: [lines]}. Returns A's lines with the majority readings."""
    base = [(i, t) for i, l in enumerate(wit[BASE]) for t in l.split()]
    readings = [Counter({t: 1}) for _, t in base]
    inserts = Counter()
    for w in WITNESSES:
        if w == BASE:
            continue
        toks = [t for l in wit[w] for t in l.split()]
        sm = difflib.SequenceMatcher(None, [key(t) for _, t in base], [key(t) for t in toks], autojunk=False)
        for op, a1, a2, b1, b2 in sm.get_opcodes():
            if op in ("equal", "replace") and a2 - a1 == b2 - b1:
                for k in range(a2 - a1):
                    readings[a1 + k][toks[b1 + k]] += 1
            elif op == "insert":
                inserts[(a1, " ".join(toks[b1:b2]))] += 1
    for (pos, words), n in inserts.items():
        if n >= 3:
            INSERT_FLAGS.append((name, pos, words, n))
    lines = [[] for _ in wit[BASE]]
    for (li, t), c in zip(base, readings):
        best, n = c.most_common(1)[0]
        if best != t and n > c[t]:
            CHANGES.append((name, t, best, dict(c)))
            t = best
        lines[li].append(t)
    return [" ".join(l) for l in lines]


# Hand corrections, read on the page images of A: (region, old, new). Each
# old string must occur exactly once in the voted text of its region (lines
# joined with "\n"). The footnote figures are taken out here; where the vote
# has already dropped one (it is a separate token in some OCRs), nothing is
# needed. Thoth's name is set right afterwards, everywhere (THOTH below).
FIXES = [
    # p. 140
    ("p140", "Dynasty,! but", "Dynasty, but"),                 # figure 1
    ("p140", "(on earth) !", "(on earth)!"),
    ("p140", "lords? in", "lords in"),                         # figure 2
    ("p140", "Kéb", "Kēb"),                                    # macron in the print
    ("p140", "promise® ® that", "promise that"),               # figure 3, read twice
    # The notes of p. 140. A note begins "N|".
    ("p140n", "1 Brit. Mus., 5656; cf. TURAJEFF, Zeitschr. fiiy dgypt. Sprache, xxxiii.\np. 120.",
     "1| Brit. Mus., 5656; cf. Turajeff, Zeitschr. für ägypt. Sprache, xxxiii. p. 120."),
    ("p140n", "2 Horus and Séth.", "2| Horus and Sēth."),
    ("p140n", "3 These practical", "3| These practical"),
    # pp. 305-306
    ("p305", "6. SHORTER HYMNS AND PRAYERS\n", ""),            # the heading, given as SECTION
    ("p305", "[PRAYER TO THOTH.]\nCome to me", "[Prayer to Thoth.]\nCome to me"),  # figure 1 dropped by the vote
    ("p305", "ibis,? thou", "ibis, thou"),                     # figure 2
    ("p305", "hath no... Fate", "hath no . . . Fate"),          # the print spaces the dots
    ("p305", "with thee.®", "with thee."),                     # figure 5
    # INSERT FLAG at p305 204: B-F print an opening quote here as a token of
    # its own; A's OCR joined it to "Great", and the vote then took B-F's
    # "Great". The print has the quote.
    ("p305", "say: Great", "say: “Great"),
    ("p305", "brand ® them", "brand them"),                    # figure 6
    ("p305", "[PRAYER TO THOTH.] ”\nO Thoth", "[Prayer to Thoth.]\nO Thoth"),  # figure 7
    ("p305", "pleasant! ® Thou", "pleasant! Thou"),            # figure 8
    ("p305", "to-morrow! *® Come", "to-morrow! Come"),         # figure 9
    ("p305", "dém-palm", "dôm-palm"),                          # circumflex in the print
    ("p305", "silent one.?", "silent one."),                   # p. 306, figure 2
    ("p305", "(choked ?).?", "(choked ?)."),                   # figure 3
    ("p305", "[To AN IMAGE OF THOTH.] 4", "[To an image of Thoth.]"),  # figure 4
    ("p305", "quartz.®", "quartz."),                           # figure 5
    ("p305", "life.®", "life."),                               # figure 6
    ("p305", "maketh? me", "maketh me"),                       # figure 7
    ("p305", "the eye.§", "the eye."),                         # figure 8
    # The notes of p. 305. Four of the six OCRs read "Anastast"; the print
    # has "Anastasi" (the vote's change is undone here).
    ("p305n", "1 Pap. Anastast, v. 9. 2 ff.", "1| Pap. Anastasi, v. 9. 2 ff."),
    ("p305n", "2 Thoth is", "2| Thoth is"),
    ("p305n", "3 This also", "3| This also"),
    ("p305n", "4 The highest officials. 5 I.e. thou hast sustenance.", "4| The highest officials.\n5| I.e. thou hast sustenance."),
    ("p305n", "6 Like cattle or slaves. ? Pap. Sallier, i. 8. 2 ff.", "6| Like cattle or slaves.\n7| Pap. Sallier, i. 8. 2 ff."),
    ("p305n", "8 Does he", "8| Does he"),
    ("p305n", "® I.e. may he", "9| I.e. may he"),
    # The notes of p. 306.
    ("p306n", "1 In view", "1| In view"),
    ("p306n", "2 The humble", "2| The humble"),
    ("p306n", "8 The water-holes", "3| The water-holes"),
    ("p306n", "4 Pap. Anastast, iii.", "4| Pap. Anastasi, iii."),
    ("p306n", "° The figure", "5| The figure"),
    ("p306n", "® Here again", "6| Here again"),
    ("p306n", "7 I.e. gives", "7| I.e. gives"),
    ("p306n", "* Meaning, perhaps:", "8| Meaning, perhaps:"),
]

# The vote's changes undone: none beyond the "Anastast" of p. 305, n. 1
# (undone in FIXES). The changes among the spellings of "Thoth" do not matter
# (THOTH sets them all).
INSERTS = ["p305 204 “ (see FIXES)"]

# The print spells the god "Thōth", with a macron, in the text, the headings
# and the notes alike; the OCRs give Thoth, Théth, Thoéth, Thdth, Thith.
THOTH = re.compile(r"\bTh(?:o|ó|é|ō|ö|oé|d|i)th\b")

SECTION = "6. Shorter Hymns and Prayers"

# Erman's headings, with the pages and the footnote that names the source.
UNITS = [
    {"number": 1, "heading": "3. To Thōth", "firstPage": 140, "lastPage": 140},
    {"number": 2, "heading": "[Prayer to Thōth.]", "firstPage": 305, "lastPage": 305},
    {"number": 3, "heading": "[Prayer to Thōth.]", "firstPage": 305, "lastPage": 306},
    {"number": 4, "heading": "[To an image of Thōth.]", "firstPage": 306, "lastPage": 306},
]

# Where each paragraph begins, read on the page images: the opening words
# of the line.
PARAGRAPHS = {
    1: ["In the form of", "Daily adoration", "O ye gods", "Then follow"],
    2: ["Come to me, Thōth", "Come to me, that", "It is found", "They are strong", "Come to me and", "So will the multitude", "A goodly calling"],
    3: ["O Thōth, place me", "Would that I had", "Thou great dôm-palm", "Thou who bringest", "Thōth, thou sweet"],
    4: ["The scribe has set up", "Praise to thee", "He is of sehret", "His love leapeth", "Mine house is happy", "Be happy, ye people", "O Thōth, if thou"],
    "headnote": ["These short poems"],
}

# The words set in italic, read on the page images (see ITALIC above).
ITALIC = {
    1: [
        "Then follow a promise that for all gods and goddesses who will thus praise him",
        "and a prayer of the writer that Thōth may give him",
        "and sustenance; he is to cause that he",
        "with all people, and that his enemies be overthrown.",
    ],
    2: [],
    3: [],
    4: ["The scribe has set up a small statue of Thōth, the patron divinity of the learned, in his house, and now greets this image. It portrays the god, as is often the case, as a squatting ape."],
}

# Footnotes: (unit, page, number, the words the figure follows in the final
# text, or None when it stands on the heading).
NOTES = [
    (1, 140, 1, "of the Eighteenth Dynasty,"),
    (1, 140, 2, "the two lords"),
    (1, 140, 3, "Then follow a promise"),
    (2, 305, 1, None),
    (2, 305, 2, "thou lordly ibis,"),
    (2, 305, 3, "great one in Unu."),
    (2, 305, 4, "the Council of the Thirty."),
    (2, 305, 5, "Harvest-goddess are with thee."),
    (2, 305, 6, "in order to brand"),
    (3, 305, 7, None),
    (3, 305, 8, "where life is pleasant!"),
    (3, 305, 9, "behind me to-morrow!"),
    (3, 306, 1, "water is in the stones."),
    (3, 306, 2, "deliver me, the silent one."),
    (3, 306, 3, "thou art (choked?)."),
    (4, 306, 4, None),
    (4, 306, 5, "his phallus is of quartz."),
    (4, 306, 6, "openeth his mouth to bestow life."),
    (4, 306, 7, "my lord it is that maketh"),
    (4, 306, 8, "I will fear not for the eye."),
]


def apply_fixes(name, text):
    for region, old, new in FIXES:
        if region != name:
            continue
        n = text.count(old)
        if n != 1:
            raise SystemExit(f"FIX {region} {old!r}: found {n} times")
        text = text.replace(old, new)
    return THOTH.sub("Thōth", text)


def quotes(s):
    s = re.sub(r"“\s+", "“", s)
    s = re.sub(r"\s+”", "”", s)
    return s.replace("'", "’")


def spacing(s):
    """The printer's spaces before ! ? ; : closed up."""
    s = re.sub(r" +([;:!?])", r"\1", s)
    return quotes(s)


JOINS = []


def paragraphs(lines, starts):
    """Lines joined into paragraphs at the given starts; words broken at a
    line end joined without the hyphen."""
    paras = []
    want = list(starts)
    for line in lines:
        if want and line.startswith(want[0]):
            want.pop(0)
            paras.append(line)
            continue
        if not paras:
            raise SystemExit(f"text before the first paragraph: {line!r}")
        prev = paras[-1]
        if re.search(r"[a-z]-$", prev):
            JOINS.append(prev.split()[-1] + line.split()[0])
            paras[-1] = prev[:-1] + line
        else:
            paras[-1] = prev + " " + line
    if want:
        raise SystemExit(f"paragraph starts not found: {want}")
    return [spacing(p) for p in paras]


def split_notes(text):
    out = {}
    cur = None
    for line in text.split("\n"):
        m = re.match(r"^(\d+)\| (.*)$", line)
        if m:
            cur = int(m.group(1))
            out[cur] = m.group(2)
        elif cur is None:
            raise SystemExit(f"note text before a note: {line!r}")
        else:
            out[cur] += " " + line
    return {k: spacing(v) for k, v in out.items()}


def build(voted):
    body = voted["p305"].split("\n")
    heads = [i for i, l in enumerate(body) if l.startswith("[Prayer to Thōth.]") or l.startswith("[To an image of Thōth.]")]
    if len(heads) != 3:
        raise SystemExit(f"headings: {heads}")
    pieces = {
        1: voted["p140"].split("\n"),
        2: body[heads[0] + 1 : heads[1]],
        3: body[heads[1] + 1 : heads[2]],
        4: body[heads[2] + 1 :],
    }
    headnote = paragraphs(body[: heads[0]], PARAGRAPHS["headnote"])
    n140 = split_notes(voted["p140n"])
    n305 = split_notes(voted["p305n"])
    n306 = split_notes(voted["p306n"])
    n306[8] += " " + spacing(" ".join(voted["p307n"].split("\n")))
    pages = {140: n140, 305: n305, 306: n306}
    if sorted(n140) != [1, 2, 3] or sorted(n305) != list(range(1, 10)) or sorted(n306) != list(range(1, 9)):
        raise SystemExit(f"notes: {sorted(n140)} {sorted(n305)} {sorted(n306)}")
    units = []
    for u in UNITS:
        n = u["number"]
        paras = paragraphs(pieces[n], PARAGRAPHS[n])
        text = "\n\n".join(paras)
        for it in ITALIC[n]:
            if text.count(it) != 1:
                raise SystemExit(f"italic not found once in {n}: {it!r}")
        notes = []
        for unit, page, number, after in NOTES:
            if unit != n:
                continue
            if after is not None and text.count(after) != 1:
                raise SystemExit(f"note anchor not found once in {n}: {after!r}")
            notes.append({"page": page, "number": number, "after": after, "text": pages[page][number]})
        units.append({**u, "text": text, "italic": ITALIC[n], "notes": notes})
    used = {(p, k) for _, p, k, _ in NOTES}
    if used != {(p, k) for p, d in pages.items() for k in d}:
        raise SystemExit("a note is not placed")
    return headnote, units


def check(units):
    for u in units:
        bad = re.findall(r"[^A-Za-z0-9 ,.;:!?()\-—“”‘’ōēôä\n]", u["text"])
        if bad:
            raise SystemExit(f"unit {u['number']}: stray marks {sorted(set(bad))}")
        for n in u["notes"]:
            bad = re.findall(r"[^A-Za-z0-9 ,.;:!?()\[\]\-—“”‘’ōēôäü]", n["text"])
            if bad:
                raise SystemExit(f"unit {u['number']} note {n['number']}: stray marks {sorted(set(bad))}")


def ts(headnote, units):
    def q(x):
        return json.dumps(x, ensure_ascii=False)
    o = []
    o.append("// Generated by scripts/texts/erman-hymns-to-thoth.py -- do not edit by hand.")
    o.append("// Adolf Erman, The Literature of the Ancient Egyptians, translated by Aylward M.")
    o.append("// Blackman (London: Methuen, 1927), pp. 140 and 305-307: the hymns and prayers")
    o.append("// to Thoth. Public domain in the United States (published 1927).")
    o.append("")
    o.append("export type ThothHymnNote = {")
    o.append("  page: number;")
    o.append("  number: number;")
    o.append("  /** The words the note's figure follows, or null when it stands on the heading. */")
    o.append("  after: string | null;")
    o.append("  text: string;")
    o.append("};")
    o.append("")
    o.append("export type ThothHymn = {")
    o.append("  number: number;")
    o.append("  /** Erman's heading; the square brackets are his. */")
    o.append("  heading: string;")
    o.append("  firstPage: number;")
    o.append("  lastPage: number;")
    o.append("  /** The English as printed; paragraphs separated by a blank line. */")
    o.append("  text: string;")
    o.append("  /** The words printed in italic: Erman's free renderings and interpolations. */")
    o.append("  italic: string[];")
    o.append("  notes: ThothHymnNote[];")
    o.append("};")
    o.append("")
    o.append(f"export const THOTH_HYMNS_SECTION = {q(SECTION)};")
    o.append(f"export const THOTH_HYMNS_HEADNOTE = {q(headnote[0])};")
    o.append("")
    o.append("export const THOTH_HYMNS: ThothHymn[] = [")
    for u in units:
        o.append("  {")
        o.append(f"    number: {u['number']},")
        o.append(f"    heading: {q(u['heading'])},")
        o.append(f"    firstPage: {u['firstPage']},")
        o.append(f"    lastPage: {u['lastPage']},")
        o.append("    text: [")
        for p in u["text"].split("\n\n"):
            o.append(f"      {q(p)},")
        o.append('    ].join("\\n\\n"),')
        o.append(f"    italic: {q(u['italic'])},")
        o.append("    notes: [")
        for n in u["notes"]:
            o.append(f"      {{ page: {n['page']}, number: {n['number']}, after: {q(n['after'])}, text: {q(n['text'])} }},")
        o.append("    ],")
        o.append("  },")
    o.append("];")
    return "\n".join(o) + "\n"


def main():
    src = sys.argv[1]
    wit = {w: regions(f"{src}/{w}.txt") for w in WITNESSES}
    voted = {}
    for name in ["p140", "p140n", "p305", "p305n", "p306n", "p307n"]:
        counts = {w: len(wit[w][name]) for w in WITNESSES}
        if len(set(counts.values())) != 1:
            print(f"LINES {name}: {counts}", file=sys.stderr)
        voted[name] = apply_fixes(name, "\n".join(vote(name, {w: wit[w][name] for w in WITNESSES})))
    for c in CHANGES:
        print("VOTE", c, file=sys.stderr)
    for f in INSERT_FLAGS:
        print("INSERT FLAG", f, file=sys.stderr)
    if "--voted" in sys.argv:
        for name, t in voted.items():
            print(f"=== {name}")
            print(t)
        return
    headnote, units = build(voted)
    for j in JOINS:
        print("JOIN", j, file=sys.stderr)
    check(units)
    sys.stdout.write(ts(headnote, units))


if __name__ == "__main__":
    main()
