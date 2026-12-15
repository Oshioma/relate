// THE OPENING OF THE MOUTH, IN PLAIN WORDS: a close paraphrase of each of the
// forty-seven scenes of E. A. Wallis Budge's English of the version in the
// tomb of Seti I (The Book of Opening the Mouth, vol. I, 1909). In each scene
// priests act on the statue of the dead king, Seti I, and speak to it. Every
// paraphrase says that this is what the text says, and that what it says of
// the gods, the statue and the king is the ritual's religious claim, not a
// fact. Budge's names for the priests are kept and explained where they first
// come: the Sem (the chief officiant), the Kher heb (the lector, who reads the
// words), the Smer (a courtier-priest), the Am As and the Am Khent (tomb
// attendants), the Mesentiu (the craftsmen). Where the text speaks of "the
// Eye of Horus", the offering itself is meant, as in the text.

const CLAIM = "This is the ritual's religious claim, not a fact.";

const SCENES: Record<number, string> = {
  1: "The text says the statue of the king is set on a heap of sand in the 'House of gold', facing south, on the day it is dressed, and that a priest says four times, 'You are pure, you are pure', naming the king as Osiris.",
  2: "The text says the Smer, a courtier-priest, walks four times round the statue pouring water from a nemes vase, saying that its purifications are those of the gods Horus, Set, Thoth and Sep, and theirs are its; that it has received its head, and its bones have been brought to it before the god Seb.",
  3: "The text says the Smer goes round the statue again with a tesher vase: the statue is pure; what is in the two Eyes of Horus is given to it, and the two vases of Thoth purify it so that no destruction can be in it.",
  4: "The text says the statue is sprinkled with water in which five grains of incense from Nekheb are dissolved; that the seman (a cleansing substance) is pure and opens the king's mouth; that he is to taste it; and that it flows from Horus and from Set and purifies the gods.",
  5: "The text says the statue is censed with natron (a natural salt) and incense, as the gods Horus, Set, Thoth and Sep are, and that it is established among the gods: its mouth is the mouth of a sucking calf on the day it is born.",
  6: "The text says the Smer goes four times round the statue with incense, the Kher heb (the lector priest) behind him: the king is pure, king of the South and the North; his Ka (his vital double), his head, his mouth and his bones are purified; no destruction shall be his; and he is given the Eye of Horus, which fills his face.",
  7: "The text says the Smer goes once round the statue with burning incense and says that he has given the king the Eye of Horus, whose scent comes to him.",
  8: "The text says two priests, the Am Khent and the Kher heb, go into the tomb to see the statue.",
  9: "The text says that in the burial chamber, the 'House of gold', the Sem (the chief priest) lies asleep on a couch wrapped in a hide, watched by the Am As; he says someone touched him and woke him; the Am As cries 'My father, my father!' four times; and the Sem sits up and finds the priests at the door.",
  10: "The text says the Sem tells the priests he has seen the father in every form; they ask whether his father is not there with him; he answers that the one whose face was covered with a net has covered him with a net; and they say that he is protected, that he exists and shall not be taken away. Budge adds that the signs at the ends of the lines may show a praying mantis, hornets or bees, and a 'shadow'; that is his reading.",
  11: "The text says the three attendants are now the Mesentiu, the craftsmen, and that the Sem, in a breast-garment and holding a staff, says: 'I love my father. I have made my father. I have made an image of my father, a large image.' The words written beside the lines say that Horus loves those who love him and that the craftsmen strike the statue.",
  12: "The text says the Sem tells the craftsmen to see what displeases his father and to let one of them strike his head: one of them shall strike their father.",
  13: "The text says the Sem, without his breast-garment, embraces the statue and says to the king: 'I have come to embrace you. I am Horus. I have pressed your mouth together for you. I am your son, your beloved.'",
  14: "The text says the Sem tells the three craftsmen to strike his father: it is a praiseworthy thing to strike this statue of the king.",
  15: "The text says the Sem, as Horus, tells one of the craftsmen that he will not let him make his father's head shine.",
  16: "The text says the priests call out: 'Isis, Horus has passed on; he has embraced the father.' The words 'the hidden land' and 'one seket vase' are written beside the lines.",
  17: "The text says the Kher heb tells the Sem to pass on and look at the father, and that the Sem then takes off his breast-garment, lays down his staff and puts on a panther's skin.",
  18: "The text says the Sem, in the panther's skin, says he has rescued his Eye from the enemy's mouth and has cut off the leg (the khepesh, leg or thigh).",
  19: "The text says to the king that he has cut off his Eye and that his soul is in it.",
  20: "The text says a bull is bound and a leg cut off it; a woman who plays Isis tells the king that his lips are made for him and his mouth is cut open; the Sem brings two gazelles and a goose with their heads cut off; and a priest says he has caught and killed them for the king as his enemies, so that no one shall stand against this god.",
  21: "The text says the butcher gives the bull's leg and heart to the priests, who lay them before the statue, saying that the leg is the Eye of Horus and the heart was in the bull, and that a gazelle and a goose have been brought with their heads cut off.",
  22: "The text says the Sem brings the leg to the statue and says to the king: 'I have come to embrace you. I am Horus. I have pressed your mouth. I am your son. I have opened your mouth'; that his mother and Isis and Nephthys beat their breasts and weep for him; that his mouth is made firm and fitted to his teeth; and that it is opened with the leg, the Eye of Horus.",
  23: "The text says the Sem touches the statue's mouth and eyes with two instruments, saying that he has made the mouth firm, fitted it to the teeth and opened the mouth and the two eyes.",
  24: "The text says the Sem opens the king's mouth with the instrument of Anpu (Anubis), the iron 'meskha', with which the mouths of the gods were opened, as Horus opened the mouth of his father Osiris, with the iron that came from Set; that the king shall walk and talk, be with the company of the gods in Annu (Heliopolis) and take the crown; and that the Am As cries 'My father!' four times.",
  25: "The text says the Sem opens the mouth and eyes with the Ur-heka instrument, and that the sky-goddess Nut lifts up the king's head; Horus and Set take the crown and the 'words of power', and all the gods bring the words of power and recite them so that the king lives; he shall not die, he takes forms among the doubles of the gods, he rises as king of the South and of the North, the god Shu raises him to heaven, and Horus has opened his mouth and his eyes.",
  26: "The text says the Kher heb, with the dead king's heir behind the statue, says that his mother beats her breast and weeps for him, and those bound to him too; the words 'in the House of gold' and 'in the House of incense' are written beside the lines.",
  27: "The text says the 'follower of Horus' calls: 'Isis, Horus has passed, and he has embraced the father', with 'in the hidden place' and 'one seket vase' written beside the lines.",
  28: "The text says the Smer, as Horus, tells the man who stands for the craftsmen that he will not let him make the father's head shine.",
  29: "The text says the dead king's son, called 'his son who loves him', is found at the door and brought into the hall of the tomb, and the Sem tells the statue that he has brought him its beloved son, who will open its mouth.",
  30: "The text says the son is told to open the mouth and the eyes, first with an iron instrument, the metchetfet, then with a finger of gold mixed with silver; he says he has pressed the mouth apart in the name of the god Sekri; and that Horus has opened the mouth and the eyes and set them in the statue.",
  31: "The text says the Sem opens the statue's mouth and eyes with the little finger of his right hand, saying that the mouth is made firm and fitted to the teeth, as the mouth of every god of the South was opened.",
  32: "The text says the Sem rubs the mouth and eyes with a red substance from a little bag, and that the mouth is rubbed, warmed and set right, and the eyes established.",
  33: "The text says the Kher heb tells the son that he has come and purified his father, with an offering.",
  34: "The text says that the son has rubbed the king's mouth for him.",
  35: "The text says a second bull is killed, with a woman who plays Nephthys, who tells the king that his lips are made and his mouth slit open; the leg and the heart are presented; and the son opens the mouth and eyes and rubs them with four abet (objects not explained in the text).",
  36: "The text says the Sem presents the leg and says to the king: 'I am Horus; I have pressed your mouth apart; I am your son'; that his mother weeps for him in grief; and that his mouth is opened with the leg, the Eye of Horus.",
  37: "The text says the Sem opens the mouth and eyes with two instruments, the Seb-ur and the Tun-anu, saying that he is the king's son and beloved, and that a priest cries 'My father!' four times.",
  38: "The text says the king's mouth is opened with the iron instrument of Anubis, as Horus opened the mouths of his father and of Osiris with the iron that came from Set; that the king now has the power of speech, his body is with the company of the gods in Annu, and he takes the crown; and that Horus has opened his mouth and eyes with the Seb-ur and the Tun-anu.",
  39: "The text says the Sem offers burning incense and says that the king's Ka is pure, his head wrapped in sweet incense and the dew of the god on his limbs; that the great gods Horus and Set purify him; and that he is wrapped, censed and filled with the Eye of Horus.",
  40: "The text says the Sem brings the nemes headcloth, 'the White One', the Eye of Horus, and that the gods dress the king in it in its name 'White One of Nekheb'.",
  41: "The text says the Kher heb offers a vessel of ointment and says he has filled the king's eye with it.",
  42: "The text says the Sem lays strips of cloth on the statue, telling the king to receive his beauties, his two eyes and this cloth, the Eye of Horus, in which he has risen like the sun; that the gods Horus, Set, Thoth and Sep have dressed themselves and walked the earth like princes, and so has the king; and that he is established by Horus and honoured before his fathers.",
  43: "The text says a priest gives the statue a sceptre of wood, the striker of rebels and the power that rules the Two Lands, and that Horus gives the king power to rule the earth.",
  44: "The text says a priest gives the statue a mace, the Eye of Horus, called 'Horus takes vengeance on the followers of Set', and that the king takes vengeance on his enemies, leads them away captive and shall live for ever.",
  45: "The text says the Sem kneels before the statue with a round object in each hand and says four times: 'Horus, here are the pupils of your eyes' (Budge marks 'pupils' as uncertain).",
  46: "The text says the Sem offers burning incense and tells the king, who is like Ra for ever, that the Eye of Horus is given to him and its scent is his.",
  47: "The text says a priest censes a cobra on a standard and many goddesses by name, says that the king's purifications are those of the parts of a crown, that Horus has purified him and Set censed him, that all the gods and goddesses are purified and receive an offering, and that the king is happy on this day.",
};

export const PLAIN_OPENING_OF_THE_MOUTH: Record<string, string> = Object.fromEntries(
  Object.entries(SCENES).map(([n, words]) => [`egy.mouth.${n}`, `${words} ${CLAIM}`])
);
