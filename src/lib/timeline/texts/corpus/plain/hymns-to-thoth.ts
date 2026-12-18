// THE HYMNS AND PRAYERS TO THOTH, IN PLAIN WORDS: a close paraphrase of each
// of the four pieces addressed to Thoth in Aylward M. Blackman's English
// (1927) of Adolf Erman's The Literature of the Ancient Egyptians. Thoth is
// the Egyptian god of writing, wisdom and the Moon, shown as an ibis or a
// baboon, whose city was Hermopolis. Where Erman summarises or introduces in
// his own words (he prints those passages in italic), the paraphrase says so.
// Every paraphrase says that this is what the text says, and that what it
// says of Thoth is the hymn's religious claim, not a fact.

const CLAIM = "This is the hymn's religious claim, not a fact.";

const HYMNS: Record<number, string> = {
  1: "The text says, in a daily hymn of praise written as a school exercise, that the gods of heaven and earth and of every direction should come and see Thoth shining in the crown that the two lords of Hermopolis (Horus and Seth, Erman notes) placed on him, so that he can rule over people; they should rejoice, praise him and honour him as the kind lord and leader of everyone. Erman then sums up the rest in his own words: Thoth will provide shrines and altars for the gods who praise him, and the writer asks Thoth for a house, possessions and food, to be loved and protected by everyone, and for his enemies to be defeated.",
  2: "The text says a scribe calls on Thoth, the noble ibis, longed for by his city Hermopolis and the letter-writer of the gods, to come and guide him and make him skilled in his profession, the finest of all, which makes people great and brings them to the highest offices; that Thoth looks after the poor and has food to give; that the scribe is his servant and will tell of his great deeds everywhere; and that people will bring their children to be marked for Thoth's service.",
  3: "The text says a scribe asks Thoth to place him in Hermopolis, Thoth's city, to give him bread and beer and to guard what he says; he wishes Thoth would stand behind him when he comes before the Lords of Truth, so that he is found in the right (Erman reads this as the judgement after death); and he calls Thoth a tall palm whose fruit holds water and a sweet well in the desert, which stays closed to the one who talks and opens for the one who keeps quiet.",
  4: "The text says, as Erman introduces it, that a scribe has set up a small stone statue of Thoth as a squatting ape in his house and greets it: he praises the white-haired ape, made of sehret-stone with red jasper on its head and quartz, who opens his mouth to give life; he says his house has prospered since the god came into it, calls his neighbours and family to rejoice, and asks Thoth to protect him so that he need not fear 'the eye' (Erman thinks this means Thoth's healing of the eye of Horus, the moon; Blackman, that the image guards against the evil eye).",
};

export const PLAIN_HYMNS_TO_THOTH: Record<string, string> = Object.fromEntries(
  Object.entries(HYMNS).map(([n, words]) => [`egy.thoth-hymns.${n}`, `${words} ${CLAIM}`])
);
