"""Stage 32: the Book of Opening the Mouth, in E. A. Wallis Budge's English,
The Book of Opening the Mouth: The Egyptian Texts with English Translations,
vol. I (Books on Egypt and Chaldaea, vol. XXVI; London: Kegan Paul, Trench,
Trubner & Co., 1909), pp. 148-195: "The Making of the Opening of the Mouth
of the Statue in the House of Gold. I. From the Tomb of Seti I."

Writes src/lib/timeline/texts/corpus/opening-of-the-mouth-text.ts: Budge's
forty-seven numbered scenes (I-XLVII) of the version in the tomb of Seti I,
each with the pages it runs over, and his footnotes to them.

    python3 -I scripts/texts/budge-opening-of-the-mouth.py OCR_DIR \
        > src/lib/timeline/texts/corpus/opening-of-the-mouth-text.ts

Everything was fetched with the User-Agent
"relate-archive-research (repo Oshioma/relate)".

THE WITNESSES (archive.org OCR with word positions, djvu.xml, saved in
OCR_DIR under these names). All three are scans of vol. I of the 1909
printing: the same title page (vol. XXVI of the series, Kegan Paul, 1909),
the same pages and the same line breaks. Page 148 is the 173rd page image of
A and B and the 168th of C; the running heads and page numbers were checked
on every page from 148 to 195.
  A  A.xml  https://archive.org/details/in.gov.ignca.28193
            Indira Gandhi National Centre for the Arts copy (file 28193_djvu.xml).
  B  B.xml  https://archive.org/details/in.ernet.dli.2015.105319
            Digital Library of India copy (Central Archaeological Library, New
            Delhi, stamp on the title page); the copy text, and its page
            images (https://archive.org/download/in.ernet.dli.2015.105319/
            page/nN.jpg with N = page + 24) were used for all the
            proofreading below.
  C  C.xml  https://archive.org/details/in.ernet.dli.2015.282027
            A second Digital Library of India copy. Its OCR of pp. 174 and 186
            is empty.

METHOD
  1. pages(): each witness is read page by page from its djvu.xml, with the
     left edge of each line. Running heads, page numbers and the signature
     lines ("VOL. II." and a letter) are dropped.
  2. english(): Budge prints the hieroglyphic text of each scene above his
     English, and the OCR turns the hieroglyphs into strings of marks. A line
     is kept as English when it contains a word that occurs six or more times
     in the three OCRs, and, if it is long, when a line of one of the other
     two witnesses on the same page matches it (75% of its letters, in
     order) or most of its words are such common words. The labels of the
     hieroglyphic lines ("XXIII. 100.") are dropped. The filter's mistakes
     in the copy text (strings of marks it kept, English lines it lost) are
     put right in FIXES, each checked on the page images.
  3. Paragraphs: a line begins a paragraph when it is indented (its left edge
     40 pixels or more to the right of the page's text margin), as Budge
     begins each scene, each speech and each new utterance. Where the OCR's
     margins mislead the test (all of p. 160, and single lines elsewhere)
     FIXES set or remove the mark.
  4. vote(): the copy text is aligned word by word (difflib, on lower-case
     letters only) with the English of A and of C. Where A and C agree on the
     letters of a word and B does not, theirs is taken; so too for the stop
     after a word (not quotation marks). REJECT lists the places where A and C
     misread the print alike (checked on the page images). Every change is
     printed to stderr. Where A and C agree on words that B lacks, the place
     is printed; each is decided in INSERTS.
  5. FIXES: every other correction, made by hand from the page images of B:
     OCR misreadings that the vote does not settle, the marks of Budge's
     diacritics (below), the hieroglyphs Budge prints inside his English
     (given as "[hieroglyphs]"), and stray marks.
  6. Quotation marks: the OCR's marks ('' " ‘‘ ’’ and the rest) are set as
     curled quotes by position (quotes()). Budge repeats the opening mark at
     the head of every line of a speech; a mark at the head of a line that
     does not begin a paragraph is dropped when a quotation is open or the
     line before also began with one, and kept otherwise (where a quotation
     really begins at the head of a line, as "His son who loveth him").
     Budge's spaced punctuation ("say : --") is closed up ("say:--").
  7. The lines of each paragraph are joined; a word broken at a line end is
     joined without its hyphen unless it is a compound Budge hyphenates
     (KEEP_HYPHEN, or a part beginning with a capital: "Men-" / "Maat-Ra").
  8. Scenes: a paragraph beginning with Budge's roman numeral and "Vignette",
     "Text" or "[And" begins a scene; the scenes must come out I to XLVII in
     order, or the script stops.

LAYOUT
  - Each scene is one string, its paragraphs separated by a blank line.
  - Budge's figures for the lines of the Egyptian text ("4.", "33-35.") are
    kept where he prints them inside his English.
  - Small capitals (the titles of the priests, SMER, KHER HEB, SEM, AM
    KHENT, and the names of instruments) are given as ordinary capitals and
    lower case. Italics are not marked. Budge's long-vowel marks and the dots
    under letters (Ra with a macron, Maat, Hetchet, Kher heb with a dot under
    the h) are not reproduced, as in the archive's other Budge texts.
  - Hieroglyphs printed inside the English are given as "[hieroglyphs]".
  - Square brackets and round brackets are Budge's (scene XLII opens "[Text:"
    and he never closes the bracket). In scene XLII Budge prints the words
    "in his thehen garment, and hath trodden the earth like a prince" in a
    brace beside lines 193-196; they are given after those lines as a
    paragraph beginning "}".
  - Budge's footnotes are given apart (MOUTH_NOTES), with the words their
    figure follows; the note on p. 187 stands against line 181 of the
    Egyptian text, which Budge does not translate (lines 178-181 hold Seti
    I's names and titles; he prints "[Contains names and titles of Seti I.
    only]" against line 178), and is attached to scene XXXVIII.
  - The heading on p. 148 is given as MOUTH_TITLE and MOUTH_SUBTITLE.
  - The text ends with scene XLVII on p. 195; Budge's introduction to the
    "Ritual of the Divine Cult" which follows is not part of this work.
"""

import difflib
import json
import re
import sys
import xml.etree.ElementTree as ET
from collections import Counter

WITNESSES = ["A", "B", "C"]
BASE = "B"
FIRST, LAST = 148, 195

ROMAN = [
    "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X",
    "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX",
    "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI", "XXVII", "XXVIII", "XXIX", "XXX",
    "XXXI", "XXXII", "XXXIII", "XXXIV", "XXXV", "XXXVI", "XXXVII", "XXXVIII", "XXXIX", "XL",
    "XLI", "XLII", "XLIII", "XLIV", "XLV", "XLVI", "XLVII",
]

# Footnotes, as printed (read on the page images of B): (page, number, the
# words the note's figure follows in the corrected text, the note).
FOOTNOTES = [
    (157, 1, "covered him (i.e., the deceased) with a net.”",
     "At the bottom of this line are the words, [hieroglyphs], which seem to indicate that Horus laid a snare in the form of a beetle of some kind."),
    # Its figure stands at the end of line 181 of the Egyptian text, which
    # Budge does not translate (see scene XXXVIII).
    (187, 1, None,
     "This text forms no part of the Book of Opening the Mouth. The first part of it contains the names and titles of Seti I., and the second states that the ceremonies were performed and the formulae of that work said for him through the care of his Queen Sat-Ra."),
    (194, 1, "are the purifications of the Mas;",
     "The Mas and the Khabu are parts of a crown."),
]

# The vote's changes that are wrong because A and C misread the print alike:
# (B's word, the word A and C agree on), letters only, lower case.
REJECT = [
    ("behind", "beliind"),      # p. 158
    ("existeth", "stop:."),     # p. 158: "he existeth--49."
    ("he", "lie"),              # p. 162: "he hath embraced the father"
]

# Words that A and C both have and B lacks: (the words, the words before
# them in B, lower-case letters only) -> the text to insert after those
# words (FIXES do the inserting) or "" when the place was checked and B is
# right.
INSERTS = {
    ("in", "thee the heart which was"): "in",   # p. 166, inserted by a FIX
}

# OCR confusions of this typeface that are never a reading here, applied to
# the letters of every word of all three witnesses before the vote (so that
# A's and C's shared misreadings of them do not outvote B): h read as "li",
# "us" read as "ns" or "ms", Budge's Ra (with a long-vowel mark) read as "Ea",
# and the titles in small capitals read with "ii" or "ee" for "h" and "r".
# Each word was looked for in Budge's English on the page images: none of
# them occurs there as printed.
NORMALIZE = {
    "Horns": "Horus", "Homs": "Horus", "Hoims": "Horus", "Horiis": "Horus", "TIorus": "Horus",
    "Ea": "Ra", "Eii": "Ra", "Efi": "Ra", "Eu": "Ra", "Iia": "Ra",
    "tlie": "the", "Tlie": "The", "tliy": "thy", "Tliy": "Thy", "tliou": "thou", "Tliou": "Thou", "witli": "with",
    "liis": "his", "liave": "have", "liiive": "have", "sliall": "shall", "slialt": "shalt", "moutli": "mouth",
    "hatli": "hath", "liatli": "hath", "cometli": "cometh", "weepetli": "weepeth", "taketli": "taketh",
    "tlierein": "therein", "wliicli": "which", "tlirougli": "through", "througli": "through",
    "Kiier": "Kher", "Khee": "Kher", "Kher": "Kher", "Khbr": "Kher", "Kheu": "Kher", "Kiiee": "Kher", "iieb": "heb", "iibb": "heb",
    "Kiient": "Khent", "Kiientu": "Khentu",
    "0": "O", "Tern": "Tem", "month": "mouth", "Meu": "Men", "Meskiia": "Meskha",
}

# Compounds that keep their hyphen when broken at a line end.
KEEP_HYPHEN = ["ever-"]

# Hand corrections, read on the page images of B, applied in order after the
# vote: (page, old, new), a plain replacement in the text of that page (its
# lines joined by "\n", paragraph starts marked by "¶"); each must apply
# there exactly once. They also drop the lines that are not Budge's English
# (running heads the filter kept, strings of marks from the hieroglyphs,
# labels of Egyptian lines), add the lines the OCR lost, and mark the
# paragraphs the indent test missed.
FIXES = [
    # p. 148: the heading (kept apart as TITLE), the hieroglyph Budge prints
    # for the "oval", and his row of dots after "South".
    (148, "¶THE MAKING OF THE OPENING OF THE\n¶MOUTH OP THE STATUE IN THE\n¶HOUSE OF GOLD.\n¶I. Feom the Tomb of Seti I., b.c. 1370.\n", ""),
    (148, "oval, CO, which", "oval, [hieroglyphs], which"),
    (148, "¶Text ; 2, First", "¶Text: “2. First"),
    (148, "towards the South\n", "towards the South . . . . .\n"),
    (148, "‘^3. on the earth", "“3. on the earth"),
    (148, "\n¶apparel. 4.", "\napparel. 4."),
    (149, "{ncines)", "(nemes)"),
    (149, "The Smek walks", "The Smer walks"),
    (149, "a ^lemes vase", "a nemes vase"),
    (150, "{tesheo^)", "(tesher)"),
    (150, "The Smeu walks", "The Smer walks"),
    (150, "a Usher vase", "a tesher vase"),
    (150, "''Usher vases", "''tesher vases"),
    (150, "¶^‘Thy purifications", "¶“Thy purifications"),
    (150, "\"12, may not", "\"12. may not"),
    (151, "¶ll 1® iTi M 1 ™ (ii^\n", ""),
    (151, "the Smek pre-", "the Smer pre-"),
    (151, "grains of qemd incense of Nekheb, @ ®\n^ -J ©’ dissolved,", "grains of qema incense of Nekheb, [hieroglyphs],\nhave been dissolved,"),
    (151, "the semdn, 14. pure is the se7ndn which", "the seman, 14. pure is the seman which"),
    (151, "is the se^ndii, [an outflow", "is the seman, [an outflow"),
    (151, "of Set is the semdn^ 16.", "of Set is the seman,] 16."),
    (151, "the semdn of thy mouth", "the seman of thy mouth"),
    (152, "Horus.'^", "Horus.”"),
    (152, "of Shetpet, ®\n", "of Shetpet, [hieroglyphs],\n"),
    (153, "¶Art/WNA\n", ""),
    (153, "born.'", "born.”"),
    (153, "the SMEii, who", "the Smer, who"),
    (153, "grains of sentrd\nincense,\n¶and behind him is the\n", "grains of sentra\nincense, [hieroglyphs], and behind him is the\n"),
    (153, "¶\"Thy ceiisings", "¶\"Thy censings"),
    (154, "¶BOOK OF OBENiNG THE MOUTit\n(M=l¥(aiE]^Xi »•\n", ""),
    (154, "Men-Mafit-Ra", "Men-Maat-Ra"),
    (154, "filled therewith.\n", "filled therewith.\n“ Pet, twice.”\n"),
    (155, "¶VIII. Vignette : The Am Khent,\n¶and the\nKher heb, /h Jj ) going", "¶VIII. Vignette : The Am Khent, [hieroglyphs], and the\nKher heb, [hieroglyphs], going"),
    (156, "¶© II □ ®\n", ""),
    (156, "¶Text : 37, One", "¶Text: “37. One"),
    (156, "say : —\n¶My father", "say : —\n¶“My father"),
    (156, "¶My father, my father !\n¶40.", "¶“My father, my father !\n¶“40."),
    (157, "the Sbm,", "the Sem,"),
    (157, "with a net.” ^", "with a net.”"),
    (158, "¶47. I have seen", "¶“47. I have seen"),
    (158, "be earned away", "be carried away"),
    (158, "word hhaibit, \" shadow,'", "word khaibit, “shadow,”"),
    (159, "¶1 ^ Jj /wwvs 1\nmimstrants wlip are now described as Mesbntiu,\nH ^ ““’tizans,” and in front",
          "ministrants who are now described as Mesentiu,\n[hieroglyphs], i.e., “sculptors,” or “artizans,” and in front"),
    (159, "taken oif", "taken off"),
    (159, "The QENA is", "The qena is"),
    (159, "a QENA garment", "a qena garment"),
    # p. 160: the OCR's margins are wrong on this page; every line that
    # begins a paragraph here is marked by hand from the page image.
    (160, "“54,55. and I have provided him with a large\n“ image.”\nAt the end of lines 51 — 55 are the words : —\n“ 51. Horus loveth those who love him.\n“52. A figure (or, statue) of the god.\n“53, The Mesentiu\n“ 54, 55. smite",
          "¶“54, 55. and I have provided him with a large\n“ image.”\n¶At the end of lines 51 — 55 are the words : —\n¶“ 51. Horus loveth those who love him.\n¶“52. A figure (or, statue) of the god.\n¶“53. The Mesentiu\n¶“ 54, 55. smite"),
    (160, "\nXII. Vignette : As in XI.\nText: 56.", "\n¶XII. Vignette : As in XI.\n¶Text: 56."),
    (160, "\n“ 57. Behold", "\n¶“ 57. Behold"),
    (160, "\n“58. Let strike", "\n¶“58. Let strike"),
    (160, "\n“ 59. Behold", "\n¶“ 59. Behold"),
    (161, "¶PRESSING THE MOUTH l6l\n", ""),
    (161, "¶60. O Osiris", "¶“60. O Osiris"),
    (161, "'' rner-en-Ptah", "'' mer-en-Ptah"),
    (161, "beloved.''", "beloved.”"),
    (161, "¶64. It is", "¶“64. It is"),
    (162, "“ GG. king", "“ 66. king"),
    (162, "And the Ajimu Ivhent .shall say", "And the Ammu Khent shall say"),
    # p. 163: "80. [blank]" is the label of an empty line of the Egyptian
    # text, printed among the hieroglyphs.
    (163, "¶XVI II. 77.\n¶80, [blank]\n", ""),
    (163, "“ the hidden\nland,’ and at the bottom of line 72 one seket vase.”", "“the hidden\nland,” and at the bottom of line 72 “one seket vase.”"),
    (163, "¶Text; 73, 74. And the Kher heb shall say—", "¶Text: 73, 74. And the Kher heb shall say:—"),
    (163, "¶75. Pass on", "¶“75. Pass on"),
    (163, "¶“70. Then shall the Sem take off the qena. garment", "¶“76. Then shall the Sem take off the qena garment"),
    (163, "“ 7n. I have cut off the kJiqjcsh", "“ 79. I have cut off the khepesh"),
    (164, "“ S3, thy soul", "“ 83. thy soul"),
    (164, "84. 1 have seized them for thee, and 1 have brought", "84. I have seized them for thee, and I have brought"),
    (165, "head. 1 have", "head. I have"),
    (165, "there shall 1)0", "there shall be"),
    (165, "of the hull to the", "of the bull to the"),
    (166, "Jj I AAAMA K\\|\n", ""),
    (166, "giver of life! 1 [And they shall say : — ]\n¶I have presented", "giver of life! [And they shall say : — ]\n¶“I have presented"),
    (166, "¶91. I have brought unto thee the heart which was\n¶him. and", "¶“91. I have brought unto thee the heart which was\n“in him, and"),
    (166, "¶‘^93. with", "¶“93. with"),
    (166, "¶XXI L Vignette", "¶XXII. Vignette"),
    (167, "¶ii “\n", ""),
    (167, "[Then shall the Skm] say", "[Then shall the Sem] say"),
    (167, "the king Men-Mafit-LTi, giver", "the king Men-Maat-Ra, giver"),
    (167, "¶96. thy beloved", "¶“96. thy beloved"),
    (167, "¶Thy mother smiteth", "¶“Thy mother smiteth"),
    (167, "¶97. Those who", "¶“97. Those who"),
    (167, "Horus.’'", "Horus.”"),
    (168, "(il\n", ""),
    (168, "ments, . Behind", "ments, [hieroglyphs]. Behind"),
    (168, "¶Text : 100. Thy", "¶Text: “100. Thy"),
    (168, "\n¶living. 103.", "\n“living. 103."),
    (168, "two eyes.''", "two eyes.”"),
    (169, "¶TriK THIGH OF IRON\n", ""),
    (169, "with the 105, instrument", "with the 105. instrument"),
    (169, "(i.e., \"thigh”)", "(i.e., “thigh”)"),
    (169, "king Men-Maat\"Ea, 108. son of Pia,", "king Men-Maat-Ra, 108. son of Ra,"),
    (170, "cometh forfcli from", "cometh forth from"),
    (170, "\n¶of iron wherewith", "\n“of iron wherewith"),
    (170, "shall be .opened", "shall be opened"),
    (170, "MemMaat-Ra", "Men-Maat-Ra"),
    (170, "my father! 1\n", "my father!\n"),
    (171, "ment TTk-heka, ^ I U . Behind", "ment Ur-heka, [hieroglyphs]. Behind"),
    (171, "Seti*mer-en-Ptah", "Seti-mer-en-Ptah"),
    (171, "Behold, &Set hath", "Behold, Set hath"),
    (171, "(i.e.. Nut)", "(i.e., Nut)"),
    (172, "Jj VvWAA I\n¶Hi).\n¶III II\n¶[words of power], they recite them for thee, 119. they\n¶make thee", "“[words of power], they recite them for thee, 119. they\n“make thee"),
    (172, "120. [a.nd life]", "120. [and life]"),
    (172, "Thou art lU’otectecl,", "Thou art protected,"),
    (172, "King of the Korth.", "King of the North."),
    (173, "and M’ith the PIr-iiekau instrument,", "and with the Ur-hekau instrument,"),
    (174, "¶132. [blank]\n", ""),
    (174, "¶Text: “129. His mother smiteth [him] — m the\n“ Rouse of gold,", "¶Text: “129. His mother smiteth [him] — in the\n“ House of gold,"),
    (174, "[also] —", "[also] —\n“ in the House of incense.”"),
    (175, "¶138. [blank]\n", ""),
    (175, "¶XXYIL Vignette", "¶XXVII. Vignette"),
    (175, "the Heru kiiet\nor follower of Horus,'’ who", "the Heru khet\nor “follower of Horus,” who"),
    (175, "¶Text : 183. O Isis", "¶Text: “133. O Isis"),
    (175, "'' hidden lalaee,", "'' hidden place,"),
    (175, "embraced the father ,” — One sekct", "embraced the father.” — One seket"),
    (176, "styled '' Sa-f-mer-f,'' i.e.,\n“His son who loveth him.’'", "styled “Sa-f-mer-f,” i.e.,\n“His son who loveth him.”"),
    (176, "at the door.”", "at the door.” [hieroglyphs]."),
    (176, "giver of\nit\n¶life.”", "giver of\n“ life.” [hieroglyphs]."),
    (176, "\n¶loved, and", "\n“loved, and"),
    (177, "are the Kher her\n", "are the Kher heb\n"),
    (177, "\nMETCHETFET to the face", "\nmetchetfet to the face"),
    (177, "’■ and the second", "“ and the second"),
    (177, "silver-gold.”\nthe statue\n¶stands the Sem", "silver-gold.” [hieroglyphs]. Behind\nthe statue stands the Sem"),
    (177, "loving son,” a^vaaa (||| . And", "loving son,” [hieroglyphs]. And"),
    (178, "“ teeth.’\n", "“ teeth.”\n"),
    (178, "little finger,” \"V) (I § /h 11", "little finger,” [hieroglyphs]."),
    (179, "‘'Ra, 151, thy mouth hath been made firm,. 152.", "‘'Ra, 151. thy mouth hath been made firm. 152."),
    (179, "constituted).'’ — Two", "constituted).” — Two"),
    (179, "rubbed — sch (i.e.,", "rubbed — sek (i.e.,\n“ rubbing)."),
    (180, "¶[blank] 1 ^ 157.\n¶O II M, mtm u t\n159. [blank]\n", ""),
    (180, "¶156. His mouth", "¶“156. His mouth"),
    (180, "¶158. and the eyes", "¶“158. and the eyes"),
    (180, "— An ahct offering.", "— An abet offering."),
    (181, "¶XXXV’'. Vignette", "¶XXXV. Vignette"),
    (181, "\nHEB tells", "\nheb tells"),
    (181, "cutting oft’ one", "cutting off one"),
    (181, "represents Xephthys.", "represents Nephthys."),
    (181, "— with four ahet ;", "— with four abet ;"),
    (181, "[of the king ]", "[of the king]"),
    (182, "¶Jj idi T /wwv\n", ""),
    (182, "thy inoutli aud thy two eyes", "thy mouth and thy two eyes"),
    (182, "with four Cibct,", "with four abet,"),
    (182, "constituted — ml) his mouth", "constituted — rub his mouth.”"),
    (182, "the Kiieij\nijEB.", "the Kher\nheb."),
    (183, "¶SEB-UR AND TUN-lNU 1 83\n¶=^iU4[iii r°iS°i v\n", ""),
    (183, "with the Micjocsh (i.e.,", "with the khepesh (i.e.,"),
    (183, "Horus.’’", "Horus.”"),
    (183, "¶XKXVll. Vignette", "¶XXXVII. Vignette"),
    (183, "Seb-uu, — s 5 and Tun-anu, And", "Seb-ur, [hieroglyphs], and Tun-anu, [hieroglyphs]. And"),
    (183, "Men-Maab-Ra", "Men-Maat-Ra"),
    (183, "Men-Maat-Ra, 1\n", "Men-Maat-Ra, I\n"),
    (184, "¶XXXVII r. 174. I 11-=.\n¶'Tl “\n¶JJ T AAAW\n", ""),
    (184, "\n¶mouth. I have opened", "\n“mouth. I have opened"),
    (184, "“ lly father, my father I", "“ My father, my father!"),
    (185, "¶176. With the iron", "¶“176. With the iron"),
    (185, "of ^the gods", "of the gods"),
    (185, "the Ueerit Crown", "the Urerit Crown"),
    # p. 186: "178. [Contains names and titles of Seti I. only]" is printed
    # among the hieroglyphs (see the note to scene XXXVIII).
    (186, "II I ^ [STarM;]\n", ""),
    (186, "instrument Seb-ue, and with", "instrument Seb-ur, and with"),
    (186, "instrument Tun-Inu, wherewith", "instrument Tun-anu, wherewith"),
    (188, "¶ra\n¶“ cjometli to the backbone of the Osiris. The\n¶“Men-ur cometh, the ]\\Ien--tje cometh. The member\n¶“ which proeeedetli from Osiris cometh.",
          "“. . . . . . cometh to the backbone of the Osiris. The\n“Men-ur cometh, the Men-ur cometh. The member\n“ which proceedeth from Osiris cometh."),
    (188, "\n¶“ Osiris, king Men-Maat-Ra, thou art shrouded", "\n“ Osiris, king Men-Maat-Ra, thou art shrouded"),
    (188, "\n¶Eye of Horus, thou art censed", "\n“Eye of Horus, thou art censed"),
    (188, "filled with the 186. Eye", "filled with the 185. Eye"),
    (188, "\n¶filled with it", "\n“filled with it"),
    (188, "the jSTemes bandlet, and says:", "the Nemes bandlet, and says:—"),
    (189, "¶Text ; “ 187.", "¶Text: “ 187."),
    (189, "Thon art arrayed", "Thou art arrayed"),
    (189, "‘ White One of Nekheb.’ ”", "‘White One of Nekheb.’”"),
    (189, "with Metcliet", "with Metchet"),
    # p. 190: the lines of the speech are rebuilt from the page image (the
    # OCR lost one line and the words in a brace beside lines 193-196,
    # which are given as a paragraph of their own beginning "}").
    (190, "¶-<12>- j *- — -[ Xi\n", ""),
    (190, "¶[Text : Eeceive thou, receive thou, receive thou thy\n¶'' Receive thou thy two eyes.\n¶^‘Receive thou this bandlet which is the Eye of\n¶Horus, the White One, which cometh forth from the\n“ city of Nekhehet.\n¶Thou hast risen like the sun in it. Thou art endued\n¶with strength in it, in its name of ' Atetnu,^ like\n",
          "¶[Text: “Receive thou, receive thou, receive thou thy\n“ beauties.\n¶“Receive thou thy two eyes.\n¶“Receive thou this bandlet which is the Eye of\n“Horus, the White One, which cometh forth from the\n“ city of Nekhebet.\n¶“Thou hast risen like the sun in it. Thou art endued\n“with strength in it, in its name of ‘Atemu,’ like . . . .”\n"),
    (190, "¶''193. Horus hath arrayed himself / J 'jf *5 ^ ^\n¶\" 194. Set hath arrayed himself j 3 ^ ^ ^ ^\n¶\" 195. Thoth hath arrayed himself | .g ^\n¶“196. Sep hath arrayed himself { ^ S) § -§ I\n",
          "¶“193. Horus hath arrayed himself\n¶“194. Set hath arrayed himself\n¶“195. Thoth hath arrayed himself\n¶“196. Sep hath arrayed himself\n¶} in his thehen garment, and hath trodden the earth like a prince.\n"),
    (191, "¶IS ^”^4.,l (°i°l\n", ""),
    (191, "“ thy fathers.\n", "“ thy fathers.”\n"),
    (191, "two-fold strength and thou rulest", "two-fold strength . . . . . and thou rulest"),
    (191, "Men-Maat-Ra.’'", "Men-Maat-Ra.”"),
    (192, "¶Text: '\"202. Unite", "¶Text: “202. Unite"),
    (192, "\n¶of Horus, the Hetchet mace, the smiter of the Eekhit", "\n“of Horus, the Hetchet mace, the smiter of the Rekhit"),
    (192, "called 'Horus taketh", "called ‘Horus taketh"),
    (192, "following of Set.'", "following of Set.’"),
    (192, "“ever!''", "“ever!”"),
    (193, "¶\"‘^206. O statue", "¶“206. O statue"),
    (193, "\n¶giver of life, like Ra", "\n“giver of life, like Ra"),
    (193, "\n¶Eye of Horus hath been presented", "\n“Eye of Horus hath been presented"),
    (193, "thereof is to thee.’’", "thereof is to thee.”"),
    (193, "¶Text : 208. Censings of purification to the goddess\n", "¶Text: “208. Censings of purification to the goddess\n“ Urt-hekat.\n"),
    (193, "Sekhit-Neseiit-lTatchit", "Sekhit-Neserit-Uatchit"),
    (194, "¶And to Unnit-Menhit\" 209. Nut-slie (?) of Het~ur.", "¶“And to Unnit-Menhit- 209. Nut-she (?) of Het-ur."),
    (194, "¶^'And to Eesenit, Melienit,", "¶“And to Resenit, Mehenit,"),
    (194, "and ISTebt-Hetepit.", "and Nebt-Hetepit."),
    (194, "of the Mas ; ^", "of the Mas ;"),
    (194, "\"theAT^a&ii being", "\"the Khabu being"),
    (195, "\n¶O ye goddesses", "\n“O ye goddesses"),
    (195, "through Ur-liekat, through Sekliit,", "through Ur-hekat, through Sekhit,"),
    (195, "through ISTeserit, through", "through Neserit, through"),
    (195, "happy on this day.\n¶During the XVIIIth and XlXth Dynasties, when\nthe version of the Book of Opening the Mouth printed\nin the preceding pages was current, a most instructive\nand important set of ceremonies were performed daily", "happy on this day.”"),
]


# ---------------------------------------------------------------------------

def pages(path):
    """{page: [(x, text), ...]} for pp. FIRST-LAST of one witness."""
    root = ET.parse(path).getroot()
    objs = []
    for obj in root.iter("OBJECT"):
        lines = []
        for ln in obj.iter("LINE"):
            words = list(ln.iter("WORD"))
            if not words:
                continue
            x = int(words[0].get("coords").split(",")[0])
            lines.append((x, " ".join((w.text or "") for w in words)))
        objs.append(lines)
    start = next(i for i, p in enumerate(objs) if any("MAKING" in t and "OPENING" in t for _, t in p))
    return {FIRST + i - start: objs[i] for i in range(start, start + LAST - FIRST + 1)}


def letters(s):
    return re.sub(r"[^a-z]", "", s.lower())


HEAD = re.compile(
    r"BOOK.{0,4}O[FPB].{0,3}OPEN|^\W*\(?\s*[\dIlSsio]{2,4}\s*\)?\W*$|PURIFICATIONS|CENSINGS?|RISING FROM|SHADOW|PRESSING THE|"
    r"CUTTING OFF|LK\(|LEG OF|BALANCING|THIGH OF|UR-H|ARTIZANS|METCHET|COLOURING|FOUR ABET|SEB-UR|MESKHA OF|THE NEMES|AMES SCEPTRE|"
    r"GODDESSES|ALL THE GODS|IIICART|HEART AND"
)


def english(wit, w, common):
    """[(page, x, line)] of one witness's English, in order."""
    out = []
    others = [o for o in WITNESSES if o != w]
    for p in range(FIRST, LAST + 1):
        for i, (x, l) in enumerate(wit[w][p]):
            s = re.sub(r"\s+", " ", l).strip()
            if i < 3 and HEAD.search(s) and (s.isupper() or len(letters(s)) < 6 or "BOOK" in s.upper()):
                continue
            if re.match(r"^\W*VOL\.", s):
                continue
            if re.match(r"^\W*[IVXLZ]+[.,_]?\s*\d+", s) or re.fullmatch(r"\W*[IVXLZ]+[.,]?\s*", s):
                continue
            ws = re.findall(r"[A-Za-z]{2,}", s)
            if not any(common[x.lower()] >= 6 and not re.fullmatch(r"[aAwWvV]+", x) for x in ws):
                continue
            if len(letters(s)) > 12 and sum(common[x.lower()] >= 6 for x in ws) < 0.7 * len(ws):
                near = [t for o in others for t in [t for _, t in wit[o].get(p, [])] + [t for _, t in wit[o].get(p - 1, [])[-3:]] + [t for _, t in wit[o].get(p + 1, [])[:3]]]
                a = letters(s)
                if max((difflib.SequenceMatcher(None, a, letters(t), autojunk=False).ratio() for t in near if letters(t)), default=0) < 0.75:
                    continue
            out.append((p, x, s))
    return out


def paragraph_starts(lines):
    """Marks each line that begins a paragraph (indented from the margin)."""
    margin = {}
    for p, x, s in lines:
        if len(letters(s)) >= 25:
            margin[p] = min(margin.get(p, 10**6), x)
    return [(p, s, x - margin.get(p, x) >= 40) for p, x, s in lines]


def note_line_pool():
    out = {}
    for page, _, _, text in FOOTNOTES:
        out[page] = out.get(page, "") + letters(text)
    return out


def is_note_line(line, page, pool):
    ls = letters(re.sub(r"^\W*\w?\W+", "", line)) or letters(line)
    if len(ls) < 3 or not pool.get(page):
        return False
    sm = difflib.SequenceMatcher(None, ls, pool[page], autojunk=False)
    return sum(b.size for b in sm.get_matching_blocks()) >= 0.85 * len(ls) and sm.find_longest_match(0, len(ls), 0, len(pool[page])).size >= 0.5 * len(ls)


def drop_notes(lines):
    pool = note_line_pool()
    out = []
    for p, s, para in lines:
        if is_note_line(s, p, pool):
            DROPPED.append((p, s))
            continue
        out.append((p, s, para))
    return out


DROPPED = []
CHANGES = []


def tokens(text):
    """[(start, end, word)] of the whitespace-separated words of a text."""
    return [(m.start(), m.end(), m.group()) for m in re.finditer(r"\S+", text)]


def core(word):
    m = re.match(r"^([^A-Za-z0-9]*)(.*?)([^A-Za-z0-9]*)$", word)
    return m.group(1), m.group(2), m.group(3)


def stop(word):
    """The stop after a word: its trailing marks without quotation marks (a
    hyphen at a line end is not a stop)."""
    return re.sub(r"[\"'“”‘’^/`*\-]", "", core(word)[2])


def normalize_word(word):
    pre, mid, post = core(word)
    parts = re.split(r"(-)", mid)
    return pre + "".join(NORMALIZE.get(x, x) for x in parts) + post


def normalize(text):
    return re.sub(r"\S+", lambda m: normalize_word(m.group()), text)


def witness_words(lines):
    """A witness as a list of words (normalized), for the vote. Words broken
    at a line end stay two words, as in the copy text."""
    return " ".join(normalize(s) for _, _, s in lines)


def stops(text):
    """[(start, end, word, stop)] of the words of a text that have letters,
    where stop is the marks after the word (its own trailing marks and any
    following tokens of marks alone), without quotation marks, dashes, the
    paragraph mark and spaces; and whether those marks stand apart."""
    raw = tokens(text)
    out = []
    for i, (s, e, w) in enumerate(raw):
        if not letters(w):
            continue
        tail = core(w)[2]
        apart = ""
        j = i + 1
        while j < len(raw) and not letters(raw[j][2]) and not re.search(r"\d", raw[j][2]):
            apart += raw[j][2]
            j += 1
        clean = lambda m: re.sub(r"[\"'“”‘’^/`*\-—–\u00b6\s]", "", m)
        out.append((s, e, w, clean(tail + apart), bool(clean(apart))))
    return out


def vote(text, others):
    toks = stops(text)
    keys = [letters(t[2]) for t in toks]
    readings = [dict() for _ in toks]
    inserts = Counter()
    for w, other in others.items():
        ot = stops(other)
        ok = [letters(t[2]) for t in ot]
        sm = difflib.SequenceMatcher(None, keys, ok, autojunk=False)
        for op, i1, i2, j1, j2 in sm.get_opcodes():
            if op == "equal" or (op == "replace" and i2 - i1 == j2 - j1):
                for k in range(i2 - i1):
                    readings[i1 + k][w] = ot[j1 + k]
            elif op == "insert":
                inserts[(i1, " ".join(ok[j1:j2]))] += 1
    edits = []
    for i, r in enumerate(readings):
        if len(r) < 2:
            continue
        a, c = (r[w] for w in sorted(r))
        start, end, word, bstop, bapart = toks[i]
        pre, mid, post = core(word)
        new = word
        if letters(a[2]) == letters(c[2]) and letters(a[2]) != keys[i] and (keys[i], letters(a[2])) not in REJECT:
            amid = core(a[2])[1] if re.search(r"[A-Za-z]", core(a[2])[1]) else core(c[2])[1]
            new = pre + amid + post
        if a[3] == c[3] and a[3] != bstop and (keys[i], "stop:" + a[3]) not in REJECT:
            if bapart:
                STOP_FLAGS.append((word, a[3], " ".join(keys[max(0, i - 5):i])))
            else:
                p2, m2, q2 = core(new)
                keep = re.sub(r"[^\"'“”‘’\-—–]", "", q2)
                new = p2 + m2 + a[3] + keep
        if new != word:
            edits.append((start, end, new))
            CHANGES.append((word, new, " ".join(keys[max(0, i - 5):i])))
    for start, end, new in reversed(edits):
        text = text[:start] + new + text[end:]
    flags = []
    for (i, seq), n in inserts.items():
        if n >= 2:
            flags.append((seq, " ".join(keys[max(0, i - 5):i])))
    return text, flags


STOP_FLAGS = []


def apply_fixes(lines):
    """FIXES on [(page, line)]: each is a plain replacement in the text of
    one page (its lines joined by "\n", paragraph starts marked by "¶") and
    must apply there exactly once."""
    for page, old, new in FIXES:
        own = [l for p, l in lines if p == page]
        text = "\n".join(own)
        n = text.count(old)
        if n != 1:
            raise SystemExit(f"FIX on p. {page} applies {n} times: {old!r}")
        text = text.replace(old, new)
        at = next(i for i, (p, _) in enumerate(lines) if p == page)
        lines[at:at + len(own)] = [(page, l) for l in (text.split("\n") if text else [])]
    return lines


TITLE = "The Making of the Opening of the Mouth of the Statue in the House of Gold"
SUBTITLE = "I. From the Tomb of Seti I., B.C. 1370."

QUOTE = re.compile(r"[\"'“”‘’^]+")


def quotes(line):
    """Sets the quotation marks of one line as curled quotes: a run of marks
    with two marks in it (or a double mark) is a double quote, a lone single
    mark a single quote (or apostrophe); it opens when it stands at the
    head of the line or after a space or bracket and before a word, and
    closes otherwise. A stray "^" (the OCR's footnote figures) is dropped."""
    out = []
    pos = 0
    for m in QUOTE.finditer(line):
        out.append(line[pos:m.start()])
        pos = m.end()
        run = m.group().replace("^", "")
        if not run:
            continue
        if run == "’”":
            out.append(run)
            continue
        double = len(run) >= 2 or any(c in "\"“”" for c in run)
        before = line[:m.start()].rstrip()
        after = line[m.end():].lstrip()
        opens = (not before or line[m.start() - 1] in " ([—" or before[-1] in "([—") and after and (after[0].isalnum() or after[0] in "[(.‘—")
        if double:
            out.append("“" if opens else "”")
        else:
            out.append("‘" if opens and line[m.start() - 1:m.start()] in ("", " ", "—") else "’")
    out.append(line[pos:])
    s = "".join(out)
    s = re.sub(r"([“‘]) +", r"\1", s)
    s = re.sub(r" +([”’])", r"\1", s)
    return s


def spacing(s):
    """Budge's spaced punctuation closed up: "say : —" to "say:—"."""
    s = re.sub(r"\s*—\s*", "—", s)
    s = re.sub(r" +([;:!?,])", r"\1", s)
    s = re.sub(r"\[ +", "[", s)
    s = re.sub(r" +\]", "]", s)
    return s


def paragraphs(lines):
    """[(first page, last page, paragraph)]: the lines joined, the repeated
    opening quotes at the heads of lines dropped (6 above), and words broken
    at a line end joined (7 above)."""
    paras = []
    open_quote = False
    marked = False
    for page, raw in lines:
        para = raw.startswith("¶")
        line = quotes(raw.lstrip("¶").strip())
        starts = line[:1] in "“‘"
        if not para and paras and (open_quote or marked) and starts:
            line = line[1:].lstrip()
        marked = starts
        for c in line:
            if c == "“":
                open_quote = True
            elif c == "”":
                open_quote = False
        if para or not paras:
            paras.append([page, page, line])
            continue
        last = paras[-1]
        last[1] = page
        prev = last[2]
        m = re.search(r"(\S+)-$", prev)
        if m and not prev.endswith("—"):
            head = m.group(1)
            keep = any(prev.endswith(k) for k in KEEP_HYPHEN) or bool(re.match(r"^[“‘(\[]?[A-Z]", head)) or line[:1].isupper()
            JOINS.append((head + "-" + line.split(" ")[0], keep))
            last[2] = prev + line if keep else prev[:-1] + line
        else:
            last[2] = prev + " " + line
    return [(a, b, spacing(t)) for a, b, t in paras]


JOINS = []
SCENE = re.compile(r"^([IVXL]+)\. (Vignette|Text|\[And)")


def scenes(paras):
    out = []
    for first, last, text in paras:
        m = SCENE.match(text)
        if m:
            n = len(out) + 1
            if m.group(1) != ROMAN[n - 1]:
                raise SystemExit(f"scene {ROMAN[n - 1]} expected, found {text[:40]!r}")
            out.append({"number": n, "roman": ROMAN[n - 1], "firstPage": first, "lastPage": last, "paragraphs": [text]})
        else:
            if not out:
                raise SystemExit(f"text before scene I: {text[:40]!r}")
            out[-1]["lastPage"] = last
            out[-1]["paragraphs"].append(text)
    if len(out) != len(ROMAN):
        raise SystemExit(f"{len(out)} scenes")
    return out


def notes(sc):
    out = []
    for page, number, after, text in FOOTNOTES:
        if after is None:
            scene = 38
        else:
            hits = [s["number"] for s in sc if any(after in p for p in s["paragraphs"])]
            if len(hits) != 1:
                raise SystemExit(f"note anchor {after!r} found in {hits}")
            scene = hits[0]
        out.append({"page": page, "number": number, "scene": scene, "after": after, "text": text})
    return out


def check(sc):
    for s in sc:
        t = "\n\n".join(s["paragraphs"])
        bad = re.findall(r"[^A-Za-z0-9 ,.;:!?()\[\]\-—“”‘’&}\n]", t)
        if bad:
            raise SystemExit(f"scene {s['roman']}: stray marks {sorted(set(bad))}")
        if t.count("[") != t.count("]") + (1 if s["roman"] in ("XLII",) else 0):
            print(f"BRACKETS: scene {s['roman']}", file=sys.stderr)


def ts(sc, nt):
    def q(x):
        return json.dumps(x, ensure_ascii=False)
    o = []
    o.append("// Generated by scripts/texts/budge-opening-of-the-mouth.py -- do not edit by hand.")
    o.append("// E. A. Wallis Budge, The Book of Opening the Mouth, vol. I (London: Kegan Paul,")
    o.append("// Trench, Trubner & Co., 1909), pp. 148-195: the version in the tomb of Seti I.")
    o.append("// Public domain (published 1909; Budge died in 1934).")
    o.append("")
    o.append("export type MouthScene = {")
    o.append("  number: number;")
    o.append("  roman: string;")
    o.append("  firstPage: number;")
    o.append("  lastPage: number;")
    o.append("  /** Budge's English; paragraphs separated by a blank line. */")
    o.append("  text: string;")
    o.append("};")
    o.append("")
    o.append("export type MouthNote = {")
    o.append("  page: number;")
    o.append("  number: number;")
    o.append("  scene: number;")
    o.append("  /** The words the note's figure follows, or null when it stands in the hieroglyphic text. */")
    o.append("  after: string | null;")
    o.append("  text: string;")
    o.append("};")
    o.append("")
    o.append(f"export const MOUTH_TITLE = {q(TITLE)};")
    o.append(f"export const MOUTH_SUBTITLE = {q(SUBTITLE)};")
    o.append("")
    o.append("export const MOUTH_SCENES: MouthScene[] = [")
    for s in sc:
        o.append("  {")
        o.append(f"    number: {s['number']},")
        o.append(f"    roman: {q(s['roman'])},")
        o.append(f"    firstPage: {s['firstPage']},")
        o.append(f"    lastPage: {s['lastPage']},")
        o.append("    text: [")
        for p in s["paragraphs"]:
            o.append(f"      {q(p)},")
        o.append('    ].join("\\n\\n"),')
        o.append("  },")
    o.append("];")
    o.append("")
    o.append("export const MOUTH_NOTES: MouthNote[] = [")
    for n in nt:
        o.append(f"  {{ page: {n['page']}, number: {n['number']}, scene: {n['scene']}, after: {q(n['after'])}, text: {q(n['text'])} }},")
    o.append("];")
    return "\n".join(o) + "\n"


def main():
    src = sys.argv[1]
    wit = {w: pages(f"{src}/{w}.xml") for w in WITNESSES}
    common = Counter()
    for w in WITNESSES:
        for p in wit[w].values():
            for _, l in p:
                common.update(re.findall(r"[a-z]{2,}", l.lower()))
    eng = {w: english(wit, w, common) for w in WITNESSES}
    if "--lines" in sys.argv:
        for p, x, s in eng[sys.argv[sys.argv.index("--lines") + 1]]:
            print(p, x, s)
        return
    base = drop_notes(paragraph_starts(eng[BASE]))
    PARA = "¶"
    text = "\n".join((PARA if para else "") + normalize(s) for _, s, para in base)
    others = {w: witness_words(eng[w]) for w in WITNESSES if w != BASE}
    text, flags = vote(text, others)
    for old, new, before in CHANGES:
        print(f"VOTE: {old!r} -> {new!r}  after: {before}", file=sys.stderr)
    for f in STOP_FLAGS:
        print(f"STOP FLAG: {f!r}", file=sys.stderr)
    for f in flags:
        if f not in INSERTS:
            print(f"INSERT FLAG: {f!r}", file=sys.stderr)
    pg = [p for p, _, _ in base]
    lines = apply_fixes(list(zip(pg, text.split("\n"))))
    if "--text" in sys.argv:
        for p, line in lines:
            print(p, line)
        return
    paras = paragraphs(lines)
    if "--paras" in sys.argv:
        for a, b, t in paras:
            print(a, b, t)
            print()
        for j in JOINS:
            print("JOIN", j, file=sys.stderr)
        return
    sc = scenes(paras)
    check(sc)
    sys.stdout.write(ts(sc, notes(sc)))


if __name__ == "__main__":
    main()
