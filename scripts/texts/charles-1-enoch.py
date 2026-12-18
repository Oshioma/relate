"""Stage 34: the Book of Enoch (1 Enoch), chapters i-xxxvi, the Book of the
Watchers, in R. H. Charles's English: The Book of Enoch, with an introduction
by W. O. E. Oesterley (London: SPCK, 1917; Translations of Early Documents,
Series I), pp. 31-55. The editors' note in the book says the translation is
reprinted from Charles's second edition (Oxford, 1912) by permission.
Public domain: Charles lived 1855-1931 (archive.org catalogue records
cu31924067146773 and bookofenochor1en00char).

Writes src/lib/timeline/texts/corpus/book-of-enoch-text.ts:

    python3 -I scripts/texts/charles-1-enoch.py OCR_DIR \
        > src/lib/timeline/texts/corpus/book-of-enoch-text.ts

Everything was fetched with the User-Agent
"relate-archive-research (repo Oshioma/relate)".

THE WITNESSES (archive.org OCR, saved in OCR_DIR under these names). All
three are scans of the SPCK book; pp. 31-55 carry the same text.
  A  A.xml  https://archive.org/details/bookofenoch0000unse
            (bookofenoch0000unse_djvu.xml) The tenth impression, 1962
            ("First published in 1917 / Tenth impression, 1962"), the
            Claremont School of Theology copy. The copy text: its page
            images (https://archive.org/download/bookofenoch0000unse/page/
            nN.jpg, N = page + 1; the key to the signs is p. xxx) were read
            for every page imported and decided every place below.
  C  C.txt  https://archive.org/details/bookofenoch0000rhch_s7m3
            (djvu.txt) An SPCK printing catalogued as 1925 (St Deiniol's
            Library, Hawarden); its title-page date is not legible in the OCR.
  D  D.txt  https://archive.org/details/bwb_T5-CVM-300
            (djvu.txt) SPCK and Macmillan, "First Published 1917",
            "Printed in Great Britain 1929" (General Theological Seminary).
  A fourth copy, bwb_S0-ASY-742 (1935), is lent only and was not used.
  As an independent check after proofreading (not voted): B, the OCR of a
  2013 Global Grey e-book of the same translation ("ORIGINALLY PUBLISHED IN
  1917"), https://archive.org/details/book-of-enoch_1917. It is a
  transcription, not a scan of the print. Compared word by word with the
  output: about 130 differences in some 7,800 words, every one looked at;
  all were B's errors, its loss of Charles's signs and columns, or OCR noise,
  and in every place where B differs in a word (e.g. "glowing" iv. 1, "grace"
  v. 7a, "and all things Thou seest" ix. 5, "hath" xiv. 3, "gat" xiv. 13,
  "counsellor" xiv. 22, "marvelled" xxvi. 6) the page image confirms the
  reading here.
  Not reachable, so not used: the Wikisource transcription "The Book of
  Enoch (Charles)" (HTTP 429 on every request) and sacred-texts.com
  (HTTP 403). Commons holds a PDF of A whose Wikisource Index page was not
  read.

METHOD
  1. a_lines(): the lines of A from the heading "I-V. Parable of Enoch" to
     "THE PARABLES" (p. 56), with the running heads, page numbers and
     signature letters dropped. Each line is classed by its indent from the
     page's leftmost line: Charles sets the poetical passages as verse, and a
     line that begins a line of verse becomes a new line in the output.
  2. vote(): A's words aligned (difflib, on their letters) with C's and D's;
     where C and D agree against A, their letters are taken, A's marks kept.
     Verse numbers are never voted (the page image decides). The vote took 14
     words; it is printed to stderr. Two of them were wrong and are put right
     in FIXES ("shall" -> "shail", "XXXII." -> "XXXIII.").
  3. FIXES: every other correction, by hand, page by page, from the page
     images of A (176 in all: sign 112, ocr 40, heading 14, column 7,
     layout 3; the kinds are explained above the list). Above all the OCR
     cannot read Charles's signs (p. xxx): his half brackets, angle brackets
     and daggers, and the thick type of his emendations, which is marked
     { } and taken out into each verse's `emended` list. Every accented
     name (vi. 7, viii. 3, x. 4, xiii. 9 ...) was read on the image.
  4. build_units(): the proofread pages are split into Charles's chapters
     (roman numerals) and verses (arabic), in sequence; his italic headings
     go with the chapter they stand before. Where Charles prints the
     Ethiopic (E) and the Akhmim Greek (Gg) in two columns (xxii. 2, 5-6,
     8-14; the end of xxvii. 2 and xxvii. 3; xxxii. 1, 3), each column is
     split on its own and the verse is written "E: ...\n\nGᵍ: ...".
     Chapters iii, iv and xxxv have no verse numbers and are one verse each.
     v. 6-7, whose lines Charles rearranges and letters 6a, b, c, 7c, 6d, e,
     f, g, i, j, 7a, b, is one unit, its labels kept. xv. 10 is printed
     "[10. ...]": the number goes and the bracket stays.
  5. check_units(): chapters 1-36, every verse in sequence, brackets paired.
     The one warning, an unclosed ⌜⌜ in iii. 1, is as printed.

AS PRINTED, AND KEPT: the heading "XVII-XXXVII. Enoch's Journeys through
the Earth and Sheol." (the Book of the Watchers ends at xxxvi); verses that
begin in mid-sentence (ix. 7, xviii. 10); daggers round single words
(xii. 5-6 "they", "their").

NOT IMPORTED, and listed in the work: chapters xxxvii-cviii (pp. 56-154:
the Parables, the Heavenly Luminaries, the Dream-Visions, the Epistle, the
Birth of Noah and cviii); Oesterley's Introduction (pp. vii-xxix, cited for
the dates); Charles's key to the signs (p. xxx, summarised on each verse).
"""

import difflib
import html
import json
import re
import sys
from collections import Counter


def log(*a):
    print(*a, file=sys.stderr)


FIRST_PAGE, LAST_PAGE = 31, 56  # the Watchers end on p. 55; a_lines() stops at "THE PARABLES" (p. 56)
LEAF_OFFSET = 1  # leaf (0-based, as in the djvu.xml and /page/nN.jpg) = page + 1

# ---------------------------------------------------------------------------
# THE COPY TEXT, A: lines with their indentation, page by page
# ---------------------------------------------------------------------------

HEAD = re.compile(r"^(\d+\s+)?THE\s+BOOK\s+OF\s+ENOCH(\s+\d+)?$|^[IVXLCl\d]{1,4}$|^[A-Z]$")


def a_lines(path):
    """[(page, kind, text)] for the Book of the Watchers in A, kind being
    "|" for a line that begins a printed line of verse (a new line in the
    output) and "" for a line that runs on from the one before."""
    x = open(path, encoding="utf-8").read()
    objs = re.findall(r"<OBJECT.*?</OBJECT>", x, re.S)
    out = []
    started = False
    for pg in range(FIRST_PAGE, LAST_PAGE + 1):
        rows = []
        for ln in re.findall(r"<LINE>(.*?)</LINE>", objs[pg + LEAF_OFFSET], re.S):
            ws = re.findall(r'<WORD coords="(\d+),(\d+),(\d+),(\d+)"[^>]*>(.*?)</WORD>', ln, re.S)
            text = " ".join(html.unescape(w[4]).strip() for w in ws).strip()
            if not text or HEAD.match(text):
                continue
            rows.append([int(ws[0][0]), int(ws[0][1]), text])
        # the left margin of the page: its leftmost line (prose is set full
        # out; a verse number opens a paragraph about 50 pixels in, a line
        # of verse about 100, and a verse line runs on about 150 in)
        left = min(r[0] for r in rows)
        dxs = [r[0] - left for r in rows]
        for i, (r, dx) in enumerate(zip(rows, dxs)):
            if not started:
                if re.match(r"^I\s*[-–]\s*V\.\s*Parable", r[2]):
                    started = True
                else:
                    continue
            if re.match(r"^THE\s+PARABLES", r[2]):
                return out
            nxt = dxs[i + 1] if i + 1 < len(rows) else 0
            kind = "|" if 75 <= dx < 135 or (25 <= dx < 75 and nxt >= 75) else ""
            out.append((pg, kind, r[2]))
    return out


def other_tokens(path):
    lines = open(path, encoding="utf-8").read().split("\n")
    s = next(i for i, l in enumerate(lines) if re.match(r"^I\s*[-–]\s*V\.\s*Parable of Enoch", l))
    e = next(i for i, l in enumerate(lines) if re.match(r"^XXXVII\.\s*1\.\s*The second vision", l))
    toks = []
    for l in lines[s:e]:
        l = l.strip()
        if not l or HEAD.match(l) or re.match(r"^THE\s+PARABLES|^XXXVII\s*[-–]", l):
            continue
        toks.extend(l.replace("—", " — ").split())
    # a word broken over two lines with a hyphen
    out = []
    for t in toks:
        if out and re.search(r"[a-z]-$", out[-1]) and re.match(r"[a-z]", t):
            out[-1] = out[-1][:-1] + t
        else:
            out.append(t)
    return out


def key(word):
    w = word.lower()
    for a, b in (("àáâäãā", "a"), ("èéêëē", "e"), ("ìíîïī", "i"), ("òóôöõō", "o"), ("ùúûüū", "u")):
        w = re.sub(f"[{a}]", b, w)
    k = re.sub(r"[^a-z]", "", w)
    return k or re.sub(r"[^0-9]", "", w) or w


TAKEN = []


def vote(a, others):
    """A's lines with each word replaced where both C and D agree against it
    (by letters). Returns [(page, kind, text)]."""
    atoks = []  # (line index, token)
    for li, (_pg, _k, text) in enumerate(a):
        for t in text.replace("—", " — ").split():
            atoks.append([li, t])
    # join a word broken over two lines in A (the second half moves up)
    for i in range(len(atoks) - 1):
        if atoks[i][1] is None or atoks[i + 1][1] is None:
            continue
        if atoks[i][0] != atoks[i + 1][0] and re.search(r"[a-z]-$", atoks[i][1]) and re.match(r"[a-z]", atoks[i + 1][1]):
            atoks[i][1] = atoks[i][1][:-1] + atoks[i + 1][1]
            atoks[i + 1][1] = None
    atoks = [t for t in atoks if t[1] is not None]
    ak = [key(t[1]) for t in atoks]
    aligned = []
    for ot in others:
        ok = [key(t) for t in ot]
        sm = difflib.SequenceMatcher(None, ak, ok, autojunk=False)
        m = {}
        for op, i1, i2, j1, j2 in sm.get_opcodes():
            if op in ("equal", "replace") and i2 - i1 == j2 - j1:
                for d in range(i2 - i1):
                    m[i1 + d] = ot[j1 + d]
        aligned.append(m)
    for i, (li, t) in enumerate(atoks):
        c, d = aligned[0].get(i), aligned[1].get(i)
        if re.fullmatch(r"\W*[0-9xrgIlo]{1,3}[a-g]?\.", t):
            continue  # a verse number: the page image decides
        if c and d and key(c) == key(d) and key(c) != key(t):
            # take the core letters of C, keeping A's marks around them
            core_a = re.search(r"[A-Za-zÀ-ÿ].*[A-Za-zÀ-ÿ]|[A-Za-zÀ-ÿ0-9]", t)
            core_c = re.search(r"[A-Za-zÀ-ÿ].*[A-Za-zÀ-ÿ]|[A-Za-zÀ-ÿ0-9]", c)
            new = (t[: core_a.start()] + core_c.group(0) + t[core_a.end() :]) if core_a and core_c else c
            TAKEN.append((a[li][0], t, new))
            atoks[i][1] = new
    out = []
    for li, (pg, kind, _t) in enumerate(a):
        words = [t for l2, t in atoks if l2 == li]
        out.append((pg, kind, " ".join(words).replace(" — ", "—").replace(" —", "—").replace("— ", "—")))
    return out


# ---------------------------------------------------------------------------
# THE PROOFREAD PAGES INTO CHAPTERS AND VERSES
# ---------------------------------------------------------------------------
#
# The proofread page text (the voted text with FIXES applied) is written one
# printed line to a line, each line with a two-character prefix:
#   "  "  a line that runs on from the one before (prose, or a verse line
#         that runs over);
#   "| "  a line that begins a printed line of verse (Charles sets the
#         poetical passages as verse): it becomes a new line, "\n";
#   "# "  a line of one of Charles's headings (set in italic, between
#         sections); a heading that begins with a roman numeral, or after a
#         line of text, starts a new heading;
#   "@E " / "@G "  the two columns, headed "E" and "Gg", in which Charles
#         prints the Ethiopic and the Akhmim Greek side by side (xxii. 2,
#         5-6, 8-14; xxvii. 2-3; xxxii. 1, 3): each column of a page on one
#         line, its verse numbers kept; a column runs on over the page.
# Inside the text: ⌜ ⌝ and ⌜⌜ ⌝⌝ are Charles's single and double half
# brackets, ⟨ ⟩ his angle brackets, [ ] and ( ) his square and round
# brackets, † † his daggers, as printed; { } mark the words he sets in thick
# type (they are taken out of the text and listed with the verse).

ROMAN_VALUES = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100}


def roman_value(s):
    total = 0
    for i, c in enumerate(s):
        v = ROMAN_VALUES[c]
        total += -v if i + 1 < len(s) and ROMAN_VALUES[s[i + 1]] > v else v
    return total


def roman_numeral(n):
    out = ""
    for v, r in ((50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")):
        while n >= v:
            out += r
            n -= v
    return out


# Chapter v. 6-7: Charles rearranges the lines of verses 6 and 7, labelling
# them 6a-g, i, j, 7a-b and 7c (as printed: 6a, b, c, 7c, 6d, e, f, g, i, j,
# 7a, b); they are taken as one verse, "6-7", with the labels kept.
VERSE_GROUPS = {(5, 6): ("6–7", 8)}


def page_stream(pages):
    """[(page, prefix, text)] over all the pages, in order."""
    out = []
    for pg in sorted(pages):
        for line in pages[pg]:
            if line.startswith("@E ") or line.startswith("@G "):
                out.append((pg, line[:2], line[3:].strip()))
            else:
                out.append((pg, line[:2], line[2:].rstrip()))
    return out


def join_text(parts):
    """Join (prefix, text) lines: "| " opens a new line, "  " runs on; a word
    broken over two lines with a hyphen is joined without it."""
    s = ""
    for prefix, text in parts:
        if not text:
            continue
        if prefix == "| " and s:
            s = s.rstrip() + "\n" + text
        elif s and re.search(r"[a-zâêîôû]-$", s) and re.match(r"[a-zâêîôû]", text):
            s = s[:-1] + text
        else:
            s = (s + " " + text) if s else text
    return s


TOKEN = re.compile(
    r"(?P<chap>(?<![\w’'])(?P<roman>[IVXL]+)\.\s+)"
    r"|(?P<verse>(?<![\w’'⟨(])(?P<open>\[?)(?P<num>\d+)(?P<sub>[a-j]?)\.\s+)"
)


def split_text(text, state, on_unit):
    """Walk text, calling on_unit(chapter, verse, piece) for every stretch of
    it; state = {"chapter": int, "verse": str, "next": int} carries the
    expected next chapter and verse."""
    pos = 0
    for m in TOKEN.finditer(text):
        if m.group("chap"):
            n = roman_value(m.group("roman"))
            if n != state["chapter"] + 1:
                continue
            on_unit(state["chapter"], state["verse"], text[pos : m.start()])
            state.update(chapter=n, verse="1", next=2)
            pos = m.end()
            # a chapter without verse numbers (iii, iv, xxxv) is verse 1;
            # one that opens "1." has it read by the next match
            if re.match(r"1\.\s", text[pos:]):
                pos += len(re.match(r"1\.\s+", text[pos:]).group(0))
            continue
        num = int(m.group("num"))
        if num != state["next"]:
            continue
        on_unit(state["chapter"], state["verse"], text[pos : m.start()])
        group = VERSE_GROUPS.get((state["chapter"], num))
        if group:
            state.update(verse=group[0], next=group[1])
        else:
            state.update(verse=str(num), next=num + 1)
        pos = m.start() + len(m.group("open")) if m.group("open") else m.end()
        if group:
            pos = m.start()  # the label ("6a.") is kept in the text
        if m.group("open"):
            # "[10. As for ..." : the bracket stays with the verse, the
            # number goes
            text = text[: pos] + text[m.end() :]
            # re-run on the shortened text from here
            return split_text_tail(text, pos, state, on_unit, "[")
    on_unit(state["chapter"], state["verse"], text[pos:])


def split_text_tail(text, pos, state, on_unit, lead):
    rest = text[pos:]
    on_first = [True]

    def wrapped(ch, v, piece):
        if on_first[0]:
            piece = lead + piece
            on_first[0] = False
        on_unit(ch, v, piece)

    split_text(rest, state, wrapped)


def emended_words(text):
    return [re.sub(r"\s+", " ", w).replace("-\n", "").strip() for w in re.findall(r"\{(.*?)\}", text, re.S)]


def piece_pages(piece, current):
    """The pages a piece of text runs over, given the page in effect where it
    begins; page markers (\x00N\x00) inside it move to a new page. Returns
    (first, last). A piece that opens with a marker begins on that page."""
    marks = [int(p) for p in re.findall(r"\x00(\d+)\x00", piece)]
    first = marks[0] if marks and re.match(r"\s*\x00", piece) else current
    last = marks[-1] if marks else current
    return first, last


def mark_pages(parts):
    """Put a page marker before the first line of each page."""
    out = []
    last_pg = None
    for p, pre, t in parts:
        if p != last_pg:
            t = f"\x00{p}\x00" + t
            last_pg = p
        out.append((pre, t))
    return out


def build_units(pages):
    """The chapters and verses: [{chapter, verse, firstPage, lastPage,
    heading?, text, emended?, parallel?}]."""
    stream = page_stream(pages)
    units = {}
    order = []
    headings_pending = []
    state = {"chapter": 0, "verse": "0", "next": 1}
    running = {"page": FIRST_PAGE}

    def unit(ch, v):
        k = (ch, v)
        if k not in units:
            units[k] = {"pieces": [], "E": [], "G": [], "pages": []}
            order.append(k)
        return units[k]

    def collector(slot, run):
        def on_unit(ch, v, piece):
            if not re.sub(r"\x00\d+\x00", "", piece).strip():
                run["page"] = piece_pages(piece, run["page"])[1]
                return
            first, last = piece_pages(piece, run["page"])
            run["page"] = last
            u = unit(ch, v)
            u[slot].append(piece)
            u["pages"] += [first, last]
        return on_unit

    i = 0
    while i < len(stream):
        pg, prefix, text = stream[i]
        if prefix == "# ":
            if not headings_pending or re.match(r"[IVXL]+[.–]", text) or stream[i - 1][1] != "# ":
                headings_pending.append(text)
            else:
                headings_pending[-1] = join_text([("  ", headings_pending[-1]), ("  ", text)])
            running["page"] = pg
            i += 1
            continue
        if prefix in ("@E", "@G"):
            cols = {"@E": [], "@G": []}
            while i < len(stream) and stream[i][1] in ("@E", "@G"):
                cols[stream[i][1]].append((stream[i][0], "  ", stream[i][2]))
                i += 1
            start = dict(state)
            end_state = None
            for col, slot in (("@E", "E"), ("@G", "G")):
                st = dict(start)
                run = {"page": cols[col][0][0]}
                text_ = join_text(mark_pages(cols[col]))
                split_text(text_, st, collector(slot, run))
                end_state = st
            running["page"] = max(p for c in cols.values() for p, _, _ in c)
            state.update(end_state)
            continue
        run_lines = []
        while i < len(stream) and stream[i][1] in ("  ", "| "):
            run_lines.append(stream[i])
            i += 1
        joined = join_text(mark_pages(run_lines))
        before = state["chapter"]
        split_text(joined, state, collector("pieces", running))
        if headings_pending:
            # Charles's headings stand before the chapter that follows them
            for k in order:
                if k[0] > before and k[1] == "1" and "heading" not in units[k]:
                    units[k]["heading"] = "\n".join(headings_pending)
                    headings_pending = []
                    break

    def clean(t):
        t = re.sub(r"\x00\d+\x00", "", t)
        t = re.sub(r"[ \t]+", " ", t)
        return re.sub(r" *\n *", "\n", t).strip()

    out = []
    for k in order:
        if k[0] == 0:
            continue
        u = units[k]
        text = clean(" ".join(u["pieces"]))
        parallel = bool(u["E"] or u["G"])
        if parallel:
            e = clean(" ".join(u["E"]))
            g = clean(" ".join(u["G"]))
            text = ((text + "\n\n") if text else "") + "E: " + e + "\n\nGᵍ: " + g
        emended = emended_words(text)
        text = text.replace("{", "").replace("}", "")
        rec = {"chapter": str(k[0]), "verse": k[1], "firstPage": str(min(u["pages"])), "lastPage": str(max(u["pages"]))}
        if "heading" in u:
            rec["heading"] = u["heading"].replace("{", "").replace("}", "")
        rec["text"] = text
        if emended:
            rec["emended"] = emended
        if parallel:
            rec["parallel"] = True
        out.append(rec)
    return out


def check_units(units):
    """Every chapter i-xxxvi present, its verses in order with none missing."""
    chapters = {}
    for u in units:
        chapters.setdefault(int(u["chapter"]), []).append(u["verse"])
    assert sorted(chapters) == list(range(1, 37)), sorted(chapters)
    for ch, vs in chapters.items():
        n = 1
        for v in vs:
            first = int(v.split("–")[0])
            assert first == n, (ch, vs)
            n = int(v.split("–")[-1]) + 1
    for u in units:
        t = u["text"]
        for a, b in (("⌜", "⌝"), ("⟨", "⟩"), ("(", ")")):
            if t.count(a) != t.count(b):
                log(f"  unbalanced {a}{b} in {u['chapter']}.{u['verse']}")
        if t.count("†") % 2:
            log(f"  odd number of daggers in {u['chapter']}.{u['verse']}")


# ---------------------------------------------------------------------------
# FIXES: every correction made by hand, from the page images of A
# ---------------------------------------------------------------------------
#
# (page, index, old lines, new lines, kind): on that page of the voted text
# (one printed line to a line, prefixed "| " or "  " as a_lines() classed it),
# the lines from index on that read `old` are replaced by `new`. Indexes are
# those of the voted page before any fix. The kinds:
#   heading  a line of one of Charles's italic headings marked "# " (and its
#            dash or letters corrected);
#   column   the two printed columns (E and Gg) put one to a line, "@E "/"@G ";
#   layout   only the prefix changed (a verse line the indent test missed, or
#            a run-on taken for one);
#   sign     Charles's signs restored: the OCR reads his half brackets as
#            quotation marks, "r", "1", "!" or nothing, his angle brackets as
#            < > or ( ), his daggers as "t" or "+"; the words he sets in
#            thick type are marked { }; any OCR misreading on the same line is
#            put right with them;
#   ocr      a misreading of letters, accents or verse numbers that the vote
#            did not settle (or that it got wrong: "shail", "XXXIII").
FIXES = [
    (31, 0, ['  I-V. Parable of Enoch on the Future Lot of the Wicked', '  and the Righteous.'], ['# I–V. Parable of Enoch on the Future Lot of the Wicked', '# and the Righteous.'], 'heading'),
    (31, 3, ['  he blessed the elect "and" righteous, who will'], ['  he blessed the elect ⌜⌜and⌝⌝ righteous, who will'], 'sign'),
    (31, 5, ['  wicked "and godless" are to be removed. 2. And'], ['  wicked ⌜⌜and godless⌝⌝ are to be removed. 2. And'], 'sign'),
    (31, 8, ['  of the Holy One in the heavens, ‘which’ the angels'], ['  of the Holy One in the heavens, ⌜which⌝ the angels'], 'sign'),
    (31, 13, ['  parable concerning them :'], ['  parable concerning them:'], 'ocr'),
    (31, 20, ['  the heaven ‘of heavens!.'], ['  the heaven ⌜of heavens⌝.'], 'sign'),
    (31, 27, ['| And shail melt like wax before the flame'], ['| And shall melt like wax before the flame'], 'ocr'),
    (32, 0, ['| 7. And the earth shall be "wholly? rent in sunder,'], ['| 7. And the earth shall be ⌜wholly⌝ rent in sunder,'], 'sign'),
    (32, 8, ['| And they shall all’ be blessed.', "| 'And He will help them all),"], ['| And they shall ⌜all⌝ be blessed.', '| ⌜And He will help them all⌝,'], 'sign'),
    (32, 11, ["| 'And He will make peace with them’,", '| g. And behold! He cometh with ten thousands', '  of "His! holy ones'], ['| ⌜And He will make peace with them⌝.', '| 9. And behold! He cometh with ten thousands', '  of ⌜His⌝ holy ones'], 'sign'),
    (32, 15, ['| And to destroy ‘all’ the ungodly :'], ['| And to destroy ⌜all⌝ the ungodly:'], 'sign'),
    (32, 17, ['| Of all the works of their ungodliness? which they'], ['| Of all the works ⌜of their ungodliness⌝ which they'], 'sign'),
    (32, 19, ['| "And of all the hard things which? ungodly', '  sinners ‘have spoken’ against Him.'], ['| ⌜And of all the hard things which⌝ ungodly', '  sinners ⌜have spoken⌝ against Him.'], 'sign'),
    (32, 23, ['  ‘and! the luminaries which are in the heaven, how'], ['  ⌜and⌝ the luminaries which are in the heaven, how'], 'sign'),
    (32, 27, ['  take place upon it from first to last, "how steadfast', '  they are’, how ‘none of the things upon earth’', '  change, but? all the works of God appear ‘to you),', '  3. Behold the summer and the winter, "how the'], ['  take place upon it from first to last, ⌜how {steadfast}', '  they are⌝, how ⌜none of the things upon earth⌝', '  change, ⌜but⌝ all the works of God appear ⌜to you⌝.', '  3. Behold the summer and the winter, ⌜⌜how the'], 'sign'),
    (32, 32, ['  and rain lie upon it?,'], ['  and rain lie upon it⌝⌝.'], 'sign'),
    (32, 34, ['  trees "seem as though they had withered and shed'], ['  trees ⌜⌜seem as though they had withered and shed'], 'sign'),
    (33, 6, ['  V. 1. Observe Tye™ how the trees cover themselves', '  with green leaves and bear fruit : wherefore give ye', '  heed ‘and know! with regard to all "His works’,'], ['  V. 1. Observe ⌜⌜ye⌝⌝ how the trees cover themselves', '  with green leaves and bear fruit: wherefore give ye', '  heed ⌜and know⌝ with regard to all ⌜His works⌝,'], 'sign'),
    (33, 11, ['  2. And ‘all’ His works go on ‘thus’ from year', "  to year ‘for ever', and all the tasks 'which’ they", '  accomplish for Him, and ‘their tasks’ change not,', '  but according as "God" hath ordained so is it done.'], ['  2. And ⌜all⌝ His works go on ⌜thus⌝ from year', '  to year ⌜for ever⌝, and all the tasks ⌜which⌝ they', '  accomplish for Him, and ⌜their tasks⌝ change not,', '  but according as ⌜⌜God⌝⌝ hath ordained so is it done.'], 'sign'),
    (33, 16, ['  manner accomplish ‘and change not’ their tasks', '  "from His commandments’.'], ['  manner accomplish ⌜and change not⌝ their tasks', '  ⌜from His commandments⌝.'], 'sign'),
    (33, 26, ["| And 'the years of your destruction’ shall be"], ['| And ⌜the years of your destruction⌝ shall be'], 'sign'),
    (33, 29, ['  6a. In those days ye shall make your names an'], ['| 6a. In those days ye shall make your names an'], 'layout'),
    (33, 31, ['  b. And by you shall all’ who curse, curse.', '| c. ‘And all! the sinners ‘and godless’ shall imprecate'], ['| b. And by you shall ⌜all⌝ who curse, curse.', '| c. ⌜And all⌝ the sinners ⌜and godless⌝ shall imprecate'], 'sign'),
    (33, 34, ['  7c. And for you, the godless, there shall be a curse.', '  6d. ‘And all the . . . shall rejoice,', '  e. And there shall be forgiveness of sins,', '  f. And every mercy and peace and forbearance:'], ['| 7c. And for you, the godless, there shall be a curse.', '| 6d. ⌜And all the . . . shall rejoice,', '| e. And there shall be forgiveness of sins,', '| f. And every mercy and peace and forbearance:'], 'sign'),
    (34, 2, ['| 2. And for all of you sinners there shall be no salvation,'], ['| i. And for all of you sinners there shall be no salvation,'], 'ocr'),
    (34, 4, ['  7. But on you all shall abide a curse’.'], ['| j. But on you all shall abide a curse⌝.'], 'sign'),
    (34, 7, ['  b. And they shall inherit the earth.'], ['| b. And they shall inherit the earth.'], 'layout'),
    (34, 11, ['| Either through ungodliness or through pride ;'], ['| Either through ungodliness or through pride;'], 'ocr'),
    (34, 13, ['| g. And they shall not again transgress,'], ['| 9. And they shall not again transgress,'], 'ocr'),
    (34, 22, ['  VI-XI. The Fall of the Angels: the Demoralisation', '| of Mankind: the Intercession of the Angels on', '| behalf of Mankind. The Dooms pronounced by', '| God on the Angels: the Messianic Kingdom (a', '  Noah fragment).', '  VI. x. And it came to pass when the children of'], ['# VI–XI. The Fall of the Angels: the Demoralisation', '# of Mankind: the Intercession of the Angels on', '# behalf of Mankind. The Dooms pronounced by', '# God on the Angels: the Messianic Kingdom (a', '# Noah fragment).', '  VI. 1. And it came to pass when the children of'], 'heading'),
    (34, 31, ['  after them, and said to one another : ‘ Come, let us'], ['  after them, and said to one another: ‘Come, let us'], 'ocr'),
    (34, 33, ['  beget us children.” 3. And Semjaza, who was their'], ['  beget us children.’ 3. And Semjâzâ, who was their'], 'ocr'),
    (34, 36, ['  the penalty of a great sin.” 4. And they all answered'], ['  the penalty of a great sin.’ 4. And they all answered'], 'ocr'),
    (35, 0, ['  him and said: ‘ Let us all swear an oath, and all bind'], ['  him and said: ‘Let us all swear an oath, and all bind'], 'ocr'),
    (35, 4, ['  upon it. 6. And they were in all two hundred ;', '  who descended ‘in the days! of Jared on the summit'], ['  upon it. 6. And they were in all two hundred;', '  who descended ⌜in the days⌝ of {Jared} on the summit'], 'sign'),
    (35, 9, ['  names of their leaders: Sémiaz4z, their leader,', '  Arakiba, Raméél, Kékabiél, Tamiél, Ramiél, Danél,', '  Ezéqéél, Baraqijal, Asaél, Armarés, Batarél, Ananél,', '  Zaqiél, Samsapéél, Satarél, Tairél, Jémjaél, Sariél.'], ['  names of their leaders: Sêmîazâz, their leader,', '  Arâkîba, Râmêêl, Kôkabîêl, Tâmîêl, Râmîêl, Dânêl,', '  Êzêqêêl, Barâqîjâl, Asâêl, Armârôs, Batârêl, Anânêl,', '  Zaqîêl, Samsâpêêl, Satarêl, Tûrêl, Jômjâêl, {Sariêl}.'], 'sign'),
    (35, 29, ['  VIII. 1. And Azazél taught men to make swords,'], ['  VIII. 1. And Azâzêl taught men to make swords,'], 'ocr'),
    (35, 31, ['  known to them the metals (of the earth) and the art'], ['  known to them {the metals} ⟨of the earth⟩ and the art'], 'sign'),
    (35, 37, ['  led astray, and became corrupt in all their ways. ©', '  3. Semjaza taught enchantments, and root-cuttings,', '  Armarés the resolving of enchantments, Baragijal,'], ['  led astray, and became corrupt in all their ways.', '  3. Semjâzâ taught enchantments, and root-cuttings,', '  Armârôs the resolving of enchantments, Barâqîjâl,'], 'ocr'),
    (36, 0, ['  (taught) astrology, Kékabél the constellations, Ezé-', '  qéél the knowledge of the clouds, (Araqiél the', '  signs of the earth, Shamsiél the signs of the sun),', '  and Sariél the course of the moon. 4. And as'], ['  (taught) astrology, Kôkabêl the constellations, {Ezê-', '  qêêl the knowledge of the clouds}, ⟨Araqiêl the', '  signs of the earth, Shamsiêl the signs of the sun⟩,', '  and Sariêl the course of the moon. 4. And as'], 'sign'),
    (36, 5, ['  heaven. 2".'], ['  heaven. . . .'], 'ocr'),
    (36, 10, ['  to another: ‘The earth, made twithout inhabitant,', '  cries the voice of their cryingt up to the gates of', '  heaven. 3. "And now to you, the holy ones of', '  heaven", the souls of men make their suit, saying,', '  “ Bring our cause before the Most High’’.’ 4. And', '  they said to the Lord of the ages: ‘ Lord of lords,', '  God of gods, King of kings (and God of the ages),'], ['  to another: ‘The earth, made †without inhabitant,', '  cries the voice of their crying† up to the gates of', '  heaven. 3. ⌜⌜And now to you, the holy ones of', '  heaven⌝⌝, the souls of men make their suit, saying,', '  “Bring our cause before the Most High”.’ 4. And', '  they said to the Lord {of the ages}: ‘Lord of lords,', '  God of gods, King of kings ⟨and God of the ages⟩,'], 'sign'),
    (36, 23, ['  itself from Thee. 6. Thou seest what Azazél hath'], ['  itself from Thee. 6. Thou seest what Azâzêl hath'], 'ocr'),
    (36, 26, ['  in heaven, which men were striving tolearn: 7. And', '  Semjaza, to whom Thou hast given authority to'], ['  in heaven, which men were striving to {learn}: 7. And', '  Semjâzâ, to whom Thou hast given authority to'], 'sign'),
    (36, 37, ['  and cannot cease because of the lawless', '  deeds which are wrought on theearth. rz. And Thou'], ['  and cannot {cease} because of the lawless', '  deeds which are wrought on the earth. 11. And Thou'], 'sign'),
    (37, 1, ['  and Thou dost not say to us ‘what we are to do to'], ['  and Thou dost not say to us what we are to do to'], 'ocr'),
    (37, 4, ['  Great One spake, and sent Uriel to the son of Lamech,', '  and said to him: 2. ‘ Te to Noah and) tell him in', '  my name “ Hide thyself!’’, and reveal to him the'], ['  Great One spake, and sent {Uriel} to the son of Lamech,', '  and said to him: 2. ‘⟨Go to Noah and⟩ tell him in', '  my name “Hide thyself!”, and reveal to him the'], 'sign'),
    (37, 13, ['  ‘Bind Azazél hand and foot, and cast him into the', '  darkness : and make an opening in the desert, which', '  is in Didaél, and cast him therein. 5. And place'], ['  ‘Bind Azâzêl hand and foot, and cast him into the', '  darkness: and make an opening in the desert, which', '  is in Dûdâêl, and cast him therein. 5. And place'], 'ocr'),
    (37, 24, ['  secret things that the Watchers have disclosed and'], ['  secret things that the Watchers have {disclosed} and'], 'sign'),
    (37, 27, ['  by Azazél : to him ascribe all sin.’ 9. And to Gabriel', '  said the Lord: ‘ Proceed against the bastards and'], ['  by Azâzêl: to him ascribe all sin.’ 9. And to Gabriel', '  said the Lord: ‘Proceed against the bastards and'], 'ocr'),
    (37, 31, ['  the children of the Watchers from amongst men :', '  {and cause them to go forth] : send them one against', '  the other that they may destroy each other in battle :', '  for length of days shall they not have. ro. And no', '  request that they (¢.e. their fathers) make of thee'], ['  the children of the Watchers from amongst men:', '  [and cause them to go forth]: send them one against', '  the other that they may destroy each other in battle:', '  for length of days shall they not have. 10. And no', '  request that they (i.e. their fathers) make of thee'], 'sign'),
    (37, 37, ['  for they hope to live an eternal life, and that each |', '  one of them will live five hundred years.’ 1. And', '  the Lord said unto Michael : ‘Go, bind Semjaza and'], ['  for they hope to live an eternal life, and that each', '  one of them will live five hundred years.’ 11. And', '  the Lord said unto Michael: ‘Go, {bind} Semjâzâ and'], 'sign'),
    (38, 5, ['  seventy generations in the valleys of the earth, till'], ['  seventy generations in the {valleys} of the earth, till'], 'sign'),
    (38, 9, ['  off to the abyss of fire: (and) to the torment and'], ['  off to the abyss of fire: ⟨and⟩ to the torment and'], 'sign'),
    (38, 11, ['  14. And whosoever shall be condemned and destroyed'], ['  14. And whosoever shall be {condemned} and destroyed'], 'sign'),
    (38, 17, ['  let every evil work come to an end : and let the plant', '  of righteousness and truth appear: ‘and it shall'], ['  let every evil work come to an end: and let the plant', '  of righteousness and truth appear: ⌜and it shall'], 'sign'),
    (38, 20, ['  truth’ shall be planted in truth and joy for evermore.'], ['  truth⌝ shall be planted in truth and joy for evermore.'], 'sign'),
    (38, 24, ['| And all the days of their youth and their old', '  age shall they complete in peace.'], ['| And all the days of their youth and their {old', '  age} shall they complete in peace.'], 'sign'),
    (38, 28, ['  full of blessing. 1g. And all desirable trees shall be', '  planted on it, and they shall plant vines on it : and'], ['  full of blessing. 19. And all desirable trees shall be', '  planted on it, and they shall plant vines on it: and'], 'ocr'),
    (38, 38, ['  from off the earth. 21. And all the children of', '  men shall become righteous’, and all nations shall'], ['  from off the earth. 21. ⌜And all the children of', '  men shall become righteous⌝, and all nations shall'], 'sign'),
    (39, 8, ['  to send them down ‘upon the earth! over the work'], ['  to send them down ⌜upon the earth⌝ over the work'], 'sign'),
    (39, 12, ['  of men.’', '  XII-XVI. Dream Vision of Enoch: his intercession', '| for Azazél and the fallen Angels: and his announcement', '| to them of their first and final doom.'], ['  {of men}.’', '# XII–XVI. Dream Vision of Enoch: his intercession', '# for Azâzêl and the fallen Angels: and his announcement', '# to them of their first and final doom.'], 'heading'),
    (39, 21, ['  3. And I, Enoch, was blessing the Lord of majesty'], ['  3. And I, Enoch, was blessing the Lord of {majesty}'], 'sign'),
    (39, 24, ['  4. ‘ Enoch, thou scribe of righteousness, go, fdeclaret'], ['  4. ‘Enoch, thou scribe of righteousness, go, †declare†'], 'sign'),
    (39, 29, ['  wives: “‘ Ye have wrought great destruction on the'], ['  wives: “Ye have wrought great destruction on the'], 'ocr'),
    (39, 31, ['  of sin: and inasmuch as ftheyf delight themselves', '  in ftheirf children, 6. The murder of ftheirt', '  beloved ones shall tthey{ see, and over the destruction', '  of ftheirt children shall ttheyt lament, and', '  shall make supplication unto eternity, but mercy and ©', '  peace shall ye not attain.” ’', '  XIII. 1. And Enoch went and said: ‘ Azazél,'], ['  of sin: and inasmuch as †they† delight themselves', '  in †their† children, 6. The murder of †their†', '  beloved ones shall †they† see, and over the destruction', '  of †their† children shall †they† lament, and', '  shall make supplication unto eternity, but mercy and', '  peace shall ye not attain.”’', '  XIII. 1. And Enoch went and said: ‘Azâzêl,'], 'sign'),
    (40, 0, ['  thou shalt have no peace : a severe sentence has gone'], ['  thou shalt have no peace: a severe sentence has gone'], 'ocr'),
    (40, 2, ['  thou shalt not have toleration nor trequestt granted'], ['  thou shalt not have toleration nor †request† granted'], 'sign'),
    (40, 15, ['  petition, and the prayer fin regard to their spirits'], ['  petition, and the prayer †in regard to their spirits'], 'sign'),
    (40, 18, ['  (of days)t. 7. And I went off and sat down at the'], ['  ⟨of days⟩†. 7. And I went off and sat down at the'], 'sign'),
    (40, 23, ['  chastisement, ‘and a voice came bidding (me)! to'], ['  chastisement, ⌜and a voice came bidding (me)⌝ to'], 'sign'),
    (40, 25, ['  g. And when I awaked, I came unto them, and'], ['  9. And when I awaked, I came unto them, and'], 'ocr'),
    (40, 27, ['  ’Abelsjail, which is between Lebanon and Sénésér,'], ['  ’Abelsjâîl, which is between Lebanon and Sênêsêr,'], 'ocr'),
    (40, 39, ['  the heart. 3. As He hath created and given "to man'], ['  the heart. 3. As He hath created and given ⌜⌜to man'], 'sign'),
    (41, 1, ['  hath He created me also and given” me the power of'], ['  hath He created me also and given⌝⌝ me the power of'], 'sign'),
    (41, 5, ['  unto you "throughout all the days of eternity, and'], ['  unto you ⌜⌜throughout all the days of eternity, and'], 'sign'),
    (41, 7, ['  yea (your petition) will not be granted unto you",'], ['  yea (your petition) will not be granted unto you⌝⌝.'], 'sign'),
    (41, 9, ['  heaven unto all eternity, and ‘in bonds! of the earth'], ['  heaven unto all eternity, and ⌜in bonds⌝ of the earth'], 'sign'),
    (41, 16, ['  even though you weep and pray and speak all the', '  words contained in the writing which I have written.'], ['  even though you weep and pray and {speak all the', '  words} contained in the writing which I have written.'], 'sign'),
    (41, 21, ['  sped and hastened me, and the winds in the vision'], ['  sped and {hastened} me, and the winds in the vision'], 'sign'),
    (41, 23, ['  into heaven. g. And.I went in till I drew nigh to a'], ['  into heaven. 9. And I went in till I drew nigh to a'], 'ocr'),
    (41, 25, ['  tongues of fire : andit began toaffright me. 10. And'], ['  tongues of fire: and it began to affright me. 10. And'], 'ocr'),
    (41, 35, ['  hot as fire and cold as ice : there were no delights of', '  life therein : fear covered me, and trembling gat hold', '  upon me. 14. And asI quaked and trembled, I fell'], ['  hot as fire and cold as ice: there were no delights of', '  life therein: fear covered me, and trembling gat hold', '  upon me. 14. And as I quaked and trembled, I fell'], 'ocr'),
    (41, 39, ['  lo ! there was a second house, greater than the former,'], ['  lo! there was a second house, greater than the former,'], 'ocr'),
    (42, 1, ['  built of flames of fire. 316. And in every respect it'], ['  built of flames of fire. 16. And in every respect it'], 'ocr'),
    (42, 7, ['  saw "therein a lofty throne : its appearance was as -'], ['  saw ⌜⌜therein⌝⌝ a lofty throne: its appearance was as'], 'sign'),
    (42, 9, ['  and there was the vision of cherubim. 19. And'], ['  and there was the {vision} of cherubim. 19. And'], 'sign'),
    (42, 25, ['  “Come hither, Enoch, and hear my word.’ 25. "And', '  one of the holy ones came to me and waked me’,'], ['  ‘Come hither, Enoch, and hear my word.’ 25. ⌜And', '  one of the holy ones came to me and waked me⌝,'], 'sign'),
    (42, 30, ['  heard His voice: ‘ Fear not, Enoch, thou righteous'], ['  heard His voice: ‘Fear not, Enoch, thou righteous'], 'ocr'),
    (42, 32, ['  and hear my voice. 2. And go, say to "the Watchers', '  of heaven", who have sent thee to intercede "for', '  them: ‘‘ You should intercede” for men, and not'], ['  and hear my voice. 2. And go, say to ⌜⌜the Watchers', '  of heaven⌝⌝, who have sent thee to intercede ⌜⌜for', '  them: “You should intercede⌝⌝ for men, and not'], 'sign'),
    (43, 3, ['  of flesh, and, as the children of men, have lusted', '  after flesh and blood as those ‘also’ do who die and'], ['  of flesh, and, {as the children} of men, have lusted', '  after flesh and blood as those ⌜also⌝ do who die and'], 'sign'),
    (43, 8, ['  them onearth. 6. But you were! formerly’ spiritual,'], ['  them on earth. 6. But you were ⌜formerly⌝ spiritual,'], 'sign'),
    (43, 17, ['  born from men, "and" from the holy Watchers is their', '  beginning and primal origin; ‘they shall be evil spirits', "  on earth, and' evil spirits shall they be called. [10. As"], ['  born from {men}, ⌜⌜and⌝⌝ from the holy Watchers is their', '  beginning and primal origin; ⌜they shall be evil spirits', '  on earth, and⌝ evil spirits shall they be called. [10. As'], 'sign'),
    (43, 23, ['  dwelling.) 11. And the spirits of the giants afflict,'], ['  dwelling.] 11. And the spirits of the giants {afflict},'], 'sign'),
    (43, 25, ['  on the earth, and cause trouble : they take', '  no food, ‘but nevertheless hunger’ and thirst, and'], ['  on the earth, and cause trouble: they take', '  no food, ⌜but nevertheless hunger⌝ and thirst, and'], 'sign'),
    (43, 29, ['  because they have proceeded "from them’.'], ['  because they have proceeded ⌜from them⌝.'], 'sign'),
    (43, 31, ["  and death 'of the giants’, from the souls of"], ['  and death ⌜of the giants⌝, from the souls of'], 'sign'),
    (43, 35, ["  the great 'judgement!in which the age shall be consummated"], ['  the great ⌜judgement⌝ in which the age shall be consummated'], 'sign'),
    (43, 39, ['  them, who had been "aforetime™ in heaven, (say to'], ['  them, who had been ⌜⌜aforetime⌝⌝ in heaven, (say to'], 'sign'),
    (44, 0, ['  them): 3. ‘“‘ You have been in heaven, but Tall)'], ['  them): 3. “You have been in heaven, but ⌜all⌝'], 'sign'),
    (44, 6, ['  “You have no peace.”’’', '  XVII-XXXVII. Enoch’s Journeys through the Earth', '  and Sheol.', '  XVII-XIX. The First Journey.', '  XVII. 1. And they took ‘and’ brought me to a'], ['  “You have no peace.”’', '# XVII–XXXVII. Enoch’s Journeys through the Earth', '# and Sheol.', '# XVII–XIX. The First Journey.', '  XVII. 1. And they took ⌜and⌝ brought me to a'], 'heading'),
    (44, 16, ['  fand the treasuries of the stars! and of the thunder,', '  ‘and’ in the uttermost depths, where were a fiery', '  bow and arrows and their quiver, "and a fiery sword'], ['  ⌜and the treasuries of the stars⌝ and of the thunder,', '  ⌜and⌝ in the {uttermost depths}, where were a fiery', '  bow and arrows and their quiver, ⌜⌜and a fiery sword⌝⌝'], 'sign'),
    (44, 24, ['  6. I saw the great rivers and came to the great river', '  and to the great’ darkness, and went to the place'], ['  6. I saw the great rivers and came to the great ⌜river', '  and to the great⌝ darkness, and went to the place'], 'sign'),
    (44, 35, ['  of the heaven. 3. "And I saw how the winds', '  stretch out the vaults of heaven", and have their', '  station between heaven and earth: "these are the'], ['  of the heaven. 3. ⌜⌜And I saw how the winds', '  stretch out the vaults of heaven⌝⌝, and have their', '  station between heaven and earth: ⌜⌜these are the'], 'sign'),
    (45, 0, ['  pillars of the heaven". 4. I saw the winds of heaven'], ['  pillars of the heaven⌝⌝. 4. I saw the winds of heaven'], 'sign'),
    (45, 3, ['  on the earth carrying the clouds : I saw "the paths of', '  the angels : I saw” at the end of the earth the firmament'], ['  on the earth carrying the clouds: I saw ⌜⌜the paths of', '  the angels: I saw⌝⌝ at the end of the earth the firmament'], 'sign'),
    (45, 9, ['  7. And as for those towards the east (one) was of', '  coloured stone, and one of pearl, and one of jacinth,'], ['  7. And as for those towards the east ⟨one⟩ was of', '  coloured stone, and one of pearl, and one of {jacinth},'], 'sign'),
    (45, 17, ['  1x. And Isawa deep abyss, with columns "of heavenly', '  fire, and among them I saw columns" of fire fall, which'], ['  11. And I saw a deep abyss, with columns ⌜⌜of heavenly', '  fire, and among them I saw columns⌝⌝ of fire fall, which'], 'sign'),
    (45, 22, ['  above, and no firmly founded earth beneath it : there'], ['  above, and no firmly founded earth beneath it: there'], 'ocr'),
    (45, 34, ['  their guilt should be consummated (even) ‘for ten', '  thousand years.’', '  XIX. 1. And Uriel said to me: ‘ Here shall stand'], ['  their guilt should be consummated (even) ⌜for ten', '  thousand years⌝.’', '  XIX. 1. And Uriel said to me: ‘Here shall stand'], 'sign'),
    (46, 0, ['  into sacrificing to demons "as gods", (here shall they', '  stand), till "the day of" the great judgement in which'], ['  into sacrificing to demons ⌜⌜as gods⌝⌝, (here shall they', '  stand), till ⌜⌜the day of⌝⌝ the great judgement in which'], 'sign'),
    (46, 5, ['  the vision, the ends of all things : and no man shall'], ['  the vision, the ends of all things: and no man shall'], 'ocr'),
    (46, 7, ['| XX. Names and Functions of the Seven Archangels.'], ['# XX. Names and Functions of the Seven Archangels.'], 'heading'),
    (46, 12, ['  4. Raguel, one of the holy angels who ftakes vengeance', '  onf the world of the luminaries. 5. Michael,'], ['  4. Raguel, one of the holy angels who †takes vengeance', '  on† the world of the luminaries. 5. Michael,'], 'sign'),
    (46, 15, ['  best part of mankind "and" overchaos. 6. Saraqaél,'], ['  best part of mankind ⌜⌜and⌝⌝ over chaos. 6. Saraqâêl,'], 'sign'),
    (46, 21, ['  XXI-XXXVI. The Second Journey of Enoch.', '  XXI. Preliminary and final place of punishment of the fallen', '  angels (stars).'], ['# XXI–XXXVI. The Second Journey of Enoch.', '# XXI. Preliminary and final place of punishment of the fallen', '# angels (stars).'], 'heading'),
    (46, 30, ['  I said: ‘ For what sin are they bound, and on what'], ['  I said: ‘For what sin are they bound, and on what'], 'ocr'),
    (46, 33, ['  and was chief over them, and said : ‘ Enoch, why dost'], ['  and was chief over them, and said: ‘Enoch, why dost'], 'ocr'),
    (46, 35, ['  6. These are of the number of the stars "of heaven?'], ['  6. These are of the number of the stars ⌜of heaven⌝'], 'sign'),
    (47, 6, ['  being full of great descending columns of fire : neither'], ['  being full of great descending columns of fire: neither'], 'ocr'),
    (47, 8, ['  8. Then I said: ‘ How fearful is the place', '  and how terrible to look upon!’ 9g. Then Uriel'], ['  8. Then I said: ‘How fearful is the place', '  and how terrible to look upon!’ 9. Then Uriel'], 'ocr'),
    (47, 11, ['  and said unto me: ‘ Enoch, why hast thou such fear', '  and affright?’ And I answered : ‘ Because of this'], ['  and said unto me: ‘Enoch, why hast thou such fear', '  and affright?’ And I answered: ‘Because of this'], 'ocr'),
    (47, 14, ['  pain.” 10. And he said "unto me": ‘ This place is'], ['  pain.’ 10. And he said ⌜⌜unto me⌝⌝: ‘This place is'], 'sign'),
    (47, 17, ['  XXII. Sheol, or the Underworld.', '  XXII. 1, And thence I went to another place, and', '  he showed me in the west ‘another! great and high'], ['# XXII. Sheol, or the Underworld.', '  XXII. 1. And thence I went to another place, and', '  he showed me in the west ⌜another⌝ great and high'], 'heading'),
    (47, 21, ['  2. And there was in it', '  ffourt hollow places,', '  deep and wide and very', '  smooth. ftHowt smooth', '  Ge', '  z. And there were', '  tfourf hollow places in it,', '  deep and very smooth:', '  {threet of them were dark', '  are the hollow places', '  and deep and dark to', '  look at.', '  and one bright ; and there', '  was a fountain of water in', '  its midst. And I said:', '  ‘ tHowt smooth are these', '  hollow places, and deep', '  and dark to view.’'], ['@E 2. And there was in it †four† {hollow} places, deep and wide and very smooth. †How† smooth are {the hollow places} and deep and dark to look at.', '@G 2. And there were †four† hollow places in it, deep and very smooth: †three† of them were dark and one bright; and there was a fountain of water in its midst. And I said: ‘†How† smooth are these hollow places, and deep and dark to view.’'], 'column'),
    (47, 40, ['  who was with me, and said unto me: ‘ These hollow'], ['  who was with me, and said unto me: ‘These hollow'], 'ocr'),
    (47, 44, ['  should assemble here. 4. And these places have'], ['  should assemble here. 4. And these places {have'], 'sign'),
    (48, 0, ['  been made to receive them till the day of their judgement'], ['  been made} to receive them till the day of their judgement'], 'sign'),
    (48, 4, ['  5. I saw the spirits of', '  the children of men who', '  were dead, and their voice', '  went forth to heaven and', '  made suit. 6.Then I', '  asked Raphael the angel', '  who was with me, and', '  I said unto him: ‘ This', '  spirit—whose is it whose', '  voice goeth forth and', '  maketh suit?’', '  Gs', '  5. I saw (the spirit of)', '  a dead man making suit, ©', '  and his voice went forth', '  to heaven and made suit.', '  6. And I asked Raphael', '  the angel who was with', '  me, and J said unto him:', '  ‘ This spirit which maketh', '  suit, whose is it, whose', '  voice goeth forth and', '  maketh suit to heaven? ’', '  7. And he answered me saying : ‘ This is the spirit'], ['@E 5. I saw the spirits of the children of men who were dead, and their voice went forth to heaven and made suit. 6. Then I asked Raphael the angel who was with me, and I said unto him: ‘This spirit—whose is it whose voice goeth forth and maketh suit?’', '@G 5. I saw ⟨the spirit of⟩ {a dead man} making suit, and his voice went forth to heaven and made suit. 6. And I asked Raphael the angel who was with me, and I said unto him: ‘This spirit which maketh suit, whose is it, whose voice goeth forth and maketh suit to heaven?’', '  7. And he answered me saying: ‘This is the spirit'], 'column'),
    (48, 31, ['  8. Then I asked regarding', '  it, and regarding all', '  the hollow places: ‘Why', '  is one separated from the', '  other?’', '  g. And he answered', '  me and said unto me:', '  “These three have been', '  made that the spirits', '  of the dead might be', '  separated. And such a', '  division has been made', '  (for) the spirits of the', '  righteous, in which there', '  is the bright spring of', '  water. 10. Andsuch has', '  Gs', '  8. Then I asked regarding', '  all the hollow', '  places: ‘Why is one', '  separated from the', '  other ? ’', '  g. And he answered', '  me saying: ‘ These three', '  have been made that', '  the spirits of the dead', '  might beseparated. And', '  this division has been', '  made for the spirits', '  of the righteous, in which', '  there is the bright spring', '  of water. ro. And this', '  has been made for sinners'], ['  is annihilated from amongst the seed of men.’', '@E 8. Then I asked regarding it, and regarding all the {hollow places}: ‘Why is one separated from the other?’ 9. And he answered me and said unto me: ‘These three have been made that the spirits of the dead might be separated. And such a division has been made ⟨for⟩ the spirits of the righteous, in which there is the {bright} spring of water. 10. {And} such has', '@G 8. Then I asked regarding all the {hollow places}: ‘Why is one separated from the other?’ 9. And he answered me saying: ‘These three have been made that the spirits of the dead might be separated. And {this} division has been made for the spirits of the righteous, in which there is the bright spring of water. 10. And {this} has been made for sinners'], 'column'),
    (49, 0, ['  THE BOOK', '  been made for sinners', '  when they die and are', '  buried in the earth and', '  judgement has not been', '  executed on them in', '  their lifetime. x1. Here', '  their spirits shall be set', '  apart in this great pain', '  till the great day of', '  judgement and punishment', '  and torment of', '  those who f curse ¢ for', '  ever, and retribution for', '  their spirits. There He', '  shall bind them for ever.', '  1z. And such a division', '  has been made for the', '  spirits of those who make', '  their suit, who make disclosures', '  concerning their', '  destruction, when they', '  were slain in the days', '  of the sinners. 13. Such', '  has been made for the', '  spirits of men who were', '  not righteous but sinners,', '  who were complete in', '  transgression, and of the', '  transgressors they shall', '  be companions: but', '  their spirits shall not', '  be slain in the day of', '  judgement nor shall they', '  be raised from thence.’', '  14. Then I blessed the', '  Lord of glory and said:', '  ‘Blessed be my Lord,', '  the Lord of righteousness,', '  who ruleth for ever.’', '  OF ENOCH', '  , GF', '  when they die and are', '  buried in the earth and', '  judgement has not been', '  executed upon them in', '  their lifetime. 11. Here', '  their spirits shall be set', '  apart in this great pain,', '  till the great day of', '  judgement, _scourgings,', '  and torments of the accursed', '  for ever, so that', '  (there may be) retribution', '  for their spirits.', '  There He shall bind them', '  for ever. 12. And this', '  division has been made', '  for the spirits of those', '  who make their suit,', '  who make disclosures', '  concerning their destruction,', '  when they were', '  slain in the days of the', '  sinners. 13. And this', '  has been made for the', '  spirits of men who shall', '  not be righteous but sinners,', '  who are godless,', '  and of the lawless they', '  shall be companions : but', '  their spirits shall not be', '  punished in the day of', '  judgement nor shall they', '  be raised from thence.’', '  14. Then I blessed the', '  Lord of Glory and said:', '  ‘ Blessed art Thou, Lord', '  of righteousness, who', '  rulest over the world.’ -', '  2]'], ['@E been made for sinners when they die and are buried in the earth and judgement has not been executed on them in their lifetime. 11. Here their spirits shall be set apart in this great pain till the great day of judgement and punishment and torment of those who †curse† for ever, and retribution for their spirits. There He shall bind them for ever. 12. And such a division has been made for the spirits of those who make their suit, who make disclosures concerning their destruction, when they were slain in the days of the sinners. 13. Such has been made for the spirits of men who were not righteous but sinners, who were complete in transgression, and of the transgressors they shall be companions: but their spirits shall not be slain in the day of judgement nor shall they be raised from thence.’ 14. Then I blessed the Lord of glory and said: ‘Blessed be my Lord, the Lord of righteousness, who ruleth for ever.’', '@G when they die and are buried in the earth and judgement has not been executed upon them in their lifetime. 11. Here their spirits shall be set apart in this great pain, till the great day of judgement, scourgings, and torments of the accursed for ever, {so that} (there may be) retribution for their spirits. There He shall bind them for ever. 12. And {this} division has been made for the spirits of those who make their suit, who make disclosures concerning their destruction, when they were slain in the days of the sinners. 13. And {this} has been made for the spirits of men who shall not be righteous but sinners, who are godless, and of the lawless they shall be companions: but their spirits shall not be punished in the day of judgement nor shall they be raised from thence.’ 14. Then I blessed the Lord of Glory and said: ‘Blessed art Thou, Lord of righteousness, who rulest over the world.’'], 'column'),
    (50, 0, ['  XXIII. The Five that deals with the Luminaries of Heaven.'], ['# XXIII. The Fire that deals with the Luminaries of Heaven.'], 'heading'),
    (50, 3, ['  a "burning" fire which ran without resting, and paused'], ['  a ⌜⌜burning⌝⌝ fire which ran without resting, and paused'], 'sign'),
    (50, 5, ['  3. And I asked saying: ‘ What is this which rests', '  not?’ 4. Then Raguel, one of the holy angels who |', '  was with me, answered me "and said unto me@:', '  ‘This course ‘of fire’ "which thou hast seen” is the', '  fire in the west which tpersecutesf all the luminaries'], ['  3. And I asked saying: ‘What is this which rests', '  not?’ 4. Then Raguel, one of the holy angels who', '  was with me, answered me ⌜⌜and said unto me⌝⌝:', '  ‘This course ⌜of fire⌝ ⌜⌜which thou hast seen⌝⌝ is the', '  fire in the west which †persecutes† all the luminaries'], 'sign'),
    (50, 11, ['  XXIV. XXV. The Seven Mountains in the North-West and', '  the Tree of Life.', '  XXIV. 1. "And from thence I went to another', '  place of the earth", and he showed me a mountain', '  range of fire which burnt "day and™ night. 2. And'], ['# XXIV. XXV. The Seven Mountains in the North-West and', '# the Tree of Life.', '  XXIV. 1. ⌜⌜And from thence I went to another', '  place of the earth⌝⌝, and he showed me a mountain', '  range of fire which burnt ⌜⌜day and⌝⌝ night. 2. And'], 'heading'),
    (50, 17, ['  all differing each from.the other, and the stones'], ['  all differing each from the other, and the stones'], 'ocr'),
    (50, 20, ['  "three towards" the east, one” founded on the other,', '  and three towards the south, "one™ upon the other,'], ['  ⌜⌜three towards⌝⌝ the east, ⌜⌜one⌝⌝ founded on the other,', '  and three towards the south, ⌜⌜one⌝⌝ upon the other,'], 'sign'),
    (50, 25, ['  the seat of athrone : and fragrant trees encircled'], ['  the seat of a throne: and fragrant trees encircled'], 'ocr'),
    (50, 28, ['  them nor were others like it : it had a fragrance beyond'], ['  them nor were others like it: it had a fragrance beyond'], 'ocr'),
    (50, 30, ['  wither not forever: and its fruit "is beautiful, and', '  its fruit" resembles the dates of a palm. 5. Then I', "  said: ‘'How! beautiful is this tree, and fragrant,", '  and its leaves are fair, and its blooms "very" delightful'], ['  wither not for ever: and its fruit ⌜⌜is beautiful, and', '  its fruit⌝⌝ resembles the dates of a palm. 5. Then I', '  said: ‘⌜How⌝ beautiful is this tree, and fragrant,', '  and its leaves are fair, and its blooms ⌜⌜very⌝⌝ delightful'], 'sign'),
    (50, 35, ['  of the holy "and honoured” angels who was with me,'], ['  of the holy ⌜⌜and honoured⌝⌝ angels who was with me,'], 'sign'),
    (50, 37, ['  XXV. 1. And he said unto me: ‘ Enoch, why dost'], ['  XXV. 1. And he said unto me: ‘Enoch, why dost'], 'ocr'),
    (51, 1, ['  ‘why’ dost thou wish to learn the truth?’ 2. Then', '  I answered him, "saying™: ‘I wish to know about'], ['  ⌜why⌝ dost thou wish to learn the truth?’ 2. Then', '  I answered him, ⌜⌜saying⌝⌝: ‘I wish to know about'], 'sign'),
    (51, 4, ['  he answered, saying: ‘This high mountain "which', '  thou hast seen”, whose summit is like the throne of'], ['  he answered, saying: ‘This high mountain ⌜⌜which', '  thou hast seen⌝⌝, whose summit is like the throne of'], 'sign'),
    (51, 13, ['  to the righteous and holy. 5. Its fruit shall be for', '  food to the elect : it shall be transplanted to the holy'], ['  to the righteous and holy. 5. Its fruit {shall be} for', '  food to the elect: it shall be transplanted to the holy'], 'sign'),
    (51, 21, ['| And in their days shall no "sorrow or™ plague'], ['| And in their days shall no ⌜⌜sorrow or⌝⌝ plague'], 'sign'),
    (51, 26, ['| Jevusalem and the Mountains, Ravines, and Streams.'], ['# Jerusalem and the Mountains, Ravines, and Streams.'], 'heading'),
    (51, 28, ['  of the earth, and I saw a blessed place "in which there', '  were trees! with branches abiding and blooming'], ['  of the earth, and I saw a blessed place ⌜in which there', '  were trees⌝ with branches abiding and blooming'], 'sign'),
    (51, 31, ['  mountain, "and" underneath the mountain to the'], ['  mountain, ⌜⌜and⌝⌝ underneath the mountain to the'], 'sign'),
    (51, 35, ['  and narrow ravine: in it also ran a stream underneath’'], ['  and narrow ravine: in it also ran a stream ⌜underneath⌝'], 'sign'),
    (51, 38, ['  and of small elevation, and a ravine "deep and dry?'], ['  and of small elevation, and a ravine ⌜deep and dry⌝'], 'sign'),
    (52, 1, ['  was at the extremities of the three ‘mountains?.', '  5. And all the ravines were deep "and narrow?,'], ['  was at the extremities of the three ⌜mountains⌝.', '  5. And all the ravines were deep ⌜⌜and narrow⌝⌝,'], 'sign'),
    (52, 4, ['  upon them. 6. And I marvelled "at the rocks, and', '  I marvelled™ at the ravine, yea, I marvelled very'], ['  upon them. 6. And I marvelled ⌜⌜at the rocks, and', '  I marvelled⌝⌝ at the ravine, yea, I marvelled very'], 'sign'),
    (52, 7, ['  XXVII. The Purpose of the Accursed Valley.', '  XXVII. 1. Then said I: ‘ For what object is this'], ['# XXVII. The Purpose of the Accursed Valley.', '  XXVII. 1. Then said I: ‘For what object is this'], 'heading'),
    (52, 10, ['  this accursed valley "between?" 2. "Then Uriel,'], ['  this accursed valley ⌜⌜between?⌝⌝ 2. ⌜⌜Then Uriel,'], 'sign'),
    (52, 12, ['  and said: ‘ This" accursed valley is for those who are', '  accursed for ever: here shall all ‘the accursed’ be'], ['  and said: ‘This⌝⌝ accursed valley is for those who are', '  accursed for ever: here shall all ⌜the accursed⌝ be'], 'sign'),
    (52, 16, ['  things. i', '  Here shall they be', '  gathered together, and', '  here shall be their place', '  of judgement. 3. In the', '  last days there shall be', '  upon them the spectacle', '  of righteous judgement', '  in the presence of the', '  righteous for ever: here', '  shall the merciful bless', '  the Lord of Glory, the', '  Eternal King.', '  Here shall they be', '  gathered together, and', '  here shall be the place of', '  their habitation. 3. In', '  the last times, in the', '  days of the true judgement', '  in the presence of', '  the righteous for ever:', '  here shall the godly bless', '  the Lord of Glory, the', '  Eternal King.'], ['  things.', '@E Here shall they be gathered together, and here shall be their place of judgement. 3. In the last days there shall be upon them the spectacle of righteous judgement in the presence of the righteous for ever: here shall the merciful bless the Lord of Glory, the Eternal King.', '@G Here shall they be gathered together, and here shall be the place of their habitation. 3. In the last times, in the days of the true judgement in the presence of the righteous for ever: here shall the {godly} bless the Lord of Glory, the Eternal King.'], 'column'),
    (52, 43, ['  blessed the Lord of Glory and set forth His "glory?'], ['  blessed the Lord of Glory and set forth His ⌜glory⌝'], 'sign'),
    (52, 45, ['  XXVITI-XXXIII. Further Journey to the East.', '  XXVIII. 1. And thence I went "towards the east”,', '  into the midst "of the mountain range” of the desert,'], ['# XXVIII–XXXIII. Further Journey to the East.', '  XXVIII. 1. And thence I went ⌜⌜towards the east⌝⌝,', '  into the midst ⌜⌜of the mountain range⌝⌝ of the desert,'], 'heading'),
    (53, 0, ['  and I saw a wilderness and it. was solitary, full of', '  trees and plants. 2. "And" water gushed forth'], ['  and I saw a wilderness and it was solitary, full of', '  trees {and plants}. 2. ⌜⌜And⌝⌝ water gushed forth'], 'sign'),
    (53, 4, ['| clouds and dew to ascend on every side.', '| XXIX. 1. And thence I went to another place'], ['  {clouds} and dew to ascend on every side.', '  XXIX. 1. And thence I went to another place'], 'sign'),
    (53, 7, ['  mountain range. 2. And "there™ I saw aromatic'], ['  mountain range. 2. And ⌜⌜there⌝⌝ I saw {aromatic}'], 'sign'),
    (53, 10, ['| tree.', '| XXX. 1. And beyond these, I went afar to the'], ['  tree.', '  XXX. 1. And beyond these, I went afar to the'], 'layout'),
    (53, 13, ['  2. And ‘therein there was’ a tree, the colour (?) of'], ['  2. And ⌜therein there was⌝ a tree, the colour (?) of'], 'sign'),
    (53, 16, ['| beyond these I proceeded to the east.', '| XXXI. 1. And I saw other mountains, and', '  amongst them were ‘groves of! trees, and there'], ['  beyond these I proceeded to the east.', '  XXXI. 1. And I saw other mountains, and', '  amongst them were ⌜groves of⌝ trees, and there'], 'sign'),
    (53, 21, ['  I saw another mountain ‘to the east of the ends of', '  ~ the earth’, "whereon were aloe trees, and all the', '  trees were full of stacte, being like almond trees.', '  3. And when one burnt it, it smelt sweeter than any', '| fragrant odour.', '| XXXII. 1. And after', '  these fragrant odours, as', '  I looked towards the', '  north over the mountains', '  I saw seven mountains', '  full of choice nard and', '  fragrant trees and cinnamon', '  and pepper.', '  Gs', '  ALLS Dis 1 On.the', '  north-east I beheld seven', '  mountains full of choice', '  nard and mastic and', '  cinnamon and pepper.', '  2. And thence I went over the summits of ‘all7', '  these mountains, far towards the east ‘of the earth’,'], ['  I saw another mountain ⌜to the east of the ends of', '  the earth⌝, ⌜⌜whereon were aloe trees⌝⌝, and all the', '  trees were full {of stacte}, being like almond trees.', '  3. And when one {burnt} it, it smelt sweeter than any', '  fragrant odour.', '@E XXXII. 1. And after these fragrant odours, as I looked towards the north over the mountains I saw seven mountains full of choice nard and fragrant trees and cinnamon and pepper.', '@G XXXII. 1. To the north-east I beheld seven mountains full of choice nard and mastic and cinnamon and pepper.', '  2. And thence I went over the summits of ⌜all⌝', '  these mountains, far towards the east ⌜of the earth⌝,'], 'column'),
    (53, 43, ['  from it, and passed over "the angel” Zotiél.'], ['  from it, and passed over ⌜⌜the angel⌝⌝ Zotîêl.'], 'sign'),
    (54, 0, ['  THE BOOK', '  3. And I came to the', '  Garden of Righteousness,', '  and saw beyond those', '  trees many large trees', '  growing there and of', '  goodly fragrance, large,', '  very beautiful and glorious,', '  and the tree of wisdom', '  whereof they eat', '  and know great wisdom.', '  OF ENOCH', '  GF', '  3. And I came to the', '  Garden of Righteousness,', '  and from afar off trees', '  more numerous. than', '  these trees and great—', '  {twoft trees there, very', '  great, beautiful, and', '  glorious, and magnificent,', '  and the tree of knowledge,', '  whose holy fruit', '  they eat and know great', '  wisdom.', '  4. ‘That tree is in height like the fir, and its leaves', '  are’ like (those of) the Carob tree: and its fruit is'], ['@E 3. And I came to the Garden of Righteousness, and saw beyond those trees many large trees growing there and of goodly fragrance, large, very beautiful and glorious, and the tree of wisdom whereof they eat and know great wisdom.', '@G 3. And I came to the Garden of Righteousness, and from afar off trees more numerous than these trees and great—†two† trees there, very great, beautiful, and glorious, and magnificent, and the tree of knowledge, whose holy fruit they eat and know great wisdom.', '  4. ⌜That tree is in height like the fir, and its leaves', '  are⌝ like (those of) the Carob tree: and its fruit is'], 'column'),
    (54, 29, ['  said: ‘How! beautiful is the tree, and how attractive', '  is its look!’ 6, Then Raphael, the holy angel', '  who was with me, answered me "and said™: ‘ This'], ['  said: ‘⌜How⌝ beautiful is the tree, and how attractive', '  is its look!’ 6. Then Raphael, the holy angel', '  who was with me, answered me ⌜⌜and said⌝⌝: ‘This'], 'sign'),
    (55, 2, ['| XXXIV. XXXV. Enoch’s Journey to the North.'], ['# XXXIV. XXXV. Enoch’s Journey to the North.'], 'heading'),
    (55, 11, ['  other two portals, tit is with violence and affliction', '  on the earth, and they blow with violence. +'], ['  other two portals, †it is with violence and affliction', '  on the earth, and they blow with violence.†'], 'sign'),
    (55, 15, ['  of the heaven open such as I had seen in the feastf,'], ['  of the heaven open such as I had seen in the †east†,'], 'sign'),
    (55, 18, ['  XXXVI. The Journey to the South.'], ['# XXXVI. The Journey to the South.'], 'heading'),
    (55, 22, ['  rain, fand wind}. 2. And from thence I went to'], ['  rain, †and wind†. 2. And from thence I went to'], 'sign'),
    (55, 27, ['  west on the path whichisshowntothem. 4. Andas'], ['  west on the path which is shown to them. 4. And as'], 'ocr'),
    (55, 31, ['  His work to the angels and to spirits and to men,', '  that they might praise His work and all His creation :'], ['  His work to the angels and to {spirits} and to men,', '  that they might praise His work and all His creation:'], 'sign'),
]


def apply_fixes(pages):
    """Apply FIXES to {page: [line]} (in place, last fix first on each page,
    so the indexes stay those of the voted page); every `old` must be found."""
    by_page = {}
    for fx in FIXES:
        by_page.setdefault(fx[0], []).append(fx)
    counts = Counter()
    for pg, fixes in by_page.items():
        for _pg, i, old, new, kind in sorted(fixes, key=lambda f: f[1], reverse=True):
            got = pages[pg][i : i + len(old)]
            assert got == old, (pg, i, got, old)
            pages[pg][i : i + len(old)] = new
            counts[kind] += 1
    return counts


# ---------------------------------------------------------------------------
# OUTPUT
# ---------------------------------------------------------------------------


def write(units):
    w = sys.stdout.write
    w("// GENERATED by scripts/texts/charles-1-enoch.py from the archive.org OCR of\n")
    w("// three scans of R. H. Charles, The Book of Enoch (London: SPCK, 1917,\n")
    w("// Translations of Early Documents), voted and then read against the page\n")
    w("// images of the 1962 impression. Do not edit by hand: correct the generator\n")
    w("// (its FIXES list holds every correction made by hand) and run it again.\n\n")
    w("export type BookOfEnochUnit = {\n")
    w("  /** Charles's chapter, '1' to '36' (his I. to XXXVI.): the Book of the Watchers. */\n")
    w("  chapter: string;\n")
    w("  /** Charles's verse; iii, iv and xxxv, printed without verse numbers, are one verse, '1'; v. 6-7, whose lines he rearranges, is one verse, '6–7'. */\n")
    w("  verse: string;\n")
    w("  /** The printed pages of Charles (1917) the verse runs over. */\n")
    w("  firstPage: string;\n")
    w("  lastPage: string;\n")
    w("  /** Charles's italic heading printed before this chapter, when there is one (lines joined with \\n). */\n")
    w("  heading?: string;\n")
    w("  /** The verse as printed, with Charles's signs kept (⌜ ⌝, ⌜⌜ ⌝⌝, ⟨ ⟩, [ ], ( ), † †, . . .); a line of his verse setting is a new line; for a parallel verse, \"E: …\" and \"Gᵍ: …\". */\n")
    w("  text: string;\n")
    w("  /** The words Charles sets in thick type (his emendations), in order. */\n")
    w("  emended?: string[];\n")
    w("  /** Charles prints the Ethiopic (E) and the Akhmim Greek (Gᵍ) side by side here. */\n")
    w("  parallel?: true;\n")
    w("};\n\n")
    w("export const BOOK_OF_ENOCH_UNITS: BookOfEnochUnit[] = [\n")
    for u in units:
        parts = [f"chapter: {json.dumps(u['chapter'])}", f"verse: {json.dumps(u['verse'], ensure_ascii=False)}",
                 f"firstPage: {json.dumps(u['firstPage'])}", f"lastPage: {json.dumps(u['lastPage'])}"]
        if "heading" in u:
            parts.append(f"heading: {json.dumps(u['heading'], ensure_ascii=False)}")
        parts.append(f"text: {json.dumps(u['text'], ensure_ascii=False)}")
        if "emended" in u:
            parts.append(f"emended: {json.dumps(u['emended'], ensure_ascii=False)}")
        if u.get("parallel"):
            parts.append("parallel: true")
        w("  { " + ", ".join(parts) + " },\n")
    w("];\n")


def main():
    d = sys.argv[1]
    a = a_lines(d + "/A.xml")
    voted = vote(a, [other_tokens(d + "/C.txt"), other_tokens(d + "/D.txt")])
    for pg, old, new in TAKEN:
        log(f"  vote p. {pg}: {old!r} -> {new!r}")
    log(f"{len(TAKEN)} words taken by the vote")
    pages = {}
    for pg, kind, text in voted:
        pages.setdefault(pg, []).append(("| " if kind else "  ") + text)
    counts = apply_fixes(pages)
    log(f"{sum(counts.values())} fixes: " + ", ".join(f"{k} {n}" for k, n in sorted(counts.items())))
    units = build_units(pages)
    check_units(units)
    log(f"{len(units)} verses, {sum(1 for u in units if u.get('parallel'))} parallel")
    write(units)


if __name__ == "__main__":
    main()
