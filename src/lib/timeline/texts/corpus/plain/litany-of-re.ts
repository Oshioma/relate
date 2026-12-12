// THE LITANY OF RE, IN PLAIN WORDS: a close paraphrase of each of the 131
// numbered paragraphs of Edouard Naville's English, "The Litany of Ra"
// (Records of the Past VIII, 1876), from the tomb of Seti I. The text hails
// the sun god Ra in seventy-five forms and then prays for the dead king,
// whom it calls "the royal Osiris", saying that he is Ra and Osiris. Every
// paraphrase says that this is what the text says, and that what it says of
// the gods and the king is a religious claim, not a fact. Naville's "the
// Ament" (the West, the land of the dead) is given as "the West"; his
// "empyrean" (his word for a region of the sky or the world below) is kept.
// His footnotes are used only where they say what a word means.

const CLAIM = "This is the text's religious claim, not a fact.";

/** The seventy-five invocations of chapter I: what each hails Ra as, in modern words. */
const INVOCATIONS: Record<number, string> = {
  1: "master of the hidden spheres, who makes the first principles arise, lives in darkness and is born as the universe that surrounds everything",
  2: "the beetle that folds its wings and rests in the sky, and is born as its own son",
  3: "Tonen (the earth, Naville notes), who produces his own members (the gods, in Naville's note), shapes what is inside him and is born within his own sphere",
  4: "the one who uncovers the earth and lights up the West, whose inner principle has become his visible form, born as the god with the great disk",
  5: "the speaking soul that rests on its high place and creates the hidden minds that grow within it",
  6: "the only one, the brave one, who shapes his own body and calls his gods to life when he reaches his hidden sphere",
  7: "the one who speaks to his eye and to his head (to himself, Naville notes) and gives the breath of life to the souls in their places, who take it and grow",
  8: "the spirit that walks, destroys its enemies and sends pain to the rebels",
  9: "the one who shines in his sphere, sends his darkness into it and hides what it holds",
  10: "the one who lights up the bodies on the horizon and enters his sphere",
  11: "the one who goes down into the spheres of the West; it says this form is Tum",
  12: "the one who goes down into the mysteries of Anubis; it says this form is Chepra (Atmu)",
  13: "the one whose body is so great that it hides his shape; it says this form is Shu",
  14: "the one who leads Ra into his own members; it says this form is Tefnut",
  15: "the one who sends out the plants in their season; it says this form is Seb",
  16: "the great one who rules what is inside him; it says this form is Nut",
  17: "the one who always goes towards the one in front of him; it says this form is Isis",
  18: "the one whose head shines more than the one in front of him; it says this form is Nephthys",
  19: "the urn (or bowl) of all creatures, the only one, who joins the substances that make life; it says this form is Horus",
  20: "the bright one who shines in the waters of the Nile flood; it says this form is Nun",
  21: "the one who creates the water that comes out of him; it says this form is Remi (the weeper, Naville notes)",
  22: "the two vipers that carry their two feathers; it says this form is 'the impure one'",
  23: "the one who goes in and out of his most mysterious cave; it says this form is At (a fish, Naville thinks, linked with the flood)",
  24: "the spirit that makes himself disappear; it says this form is Netert (the divine eye, Naville notes)",
  25: "the spirit who raises up those he has made and creates his descendants; it says this form is Ntuti, a name whose meaning Naville calls doubtful",
  26: "the one who raises his head and lifts his brow, the ram, the greatest of creatures",
  27: "the light in the regions below; it says this form is Ament, the West",
  28: "the piercing spirit in the West; it says this form is Kerti (the god of the spheres, Naville notes)",
  29: "the timid one who weeps; it says this form is 'the afflicted'",
  30: "the one who raises his hand and glorifies his eye (himself, Naville notes); it says this form is the god with the hidden body",
  31: "the spirit raised up on the two mysterious horizons; it says this form is Chentament ('he who resides in the West', a title of Osiris, Naville notes)",
  32: "the god of many shapes in the holy dwelling; it says this form is the beetle",
  33: "the one who shuts his enemies in their prison (the 1876 print has the misprint 'pnson'); it says this form is the lion",
  34: "the ray of light in his coffin; it says this form is 'the progenitor', the ancestor",
  35: "the covering of the body, which makes the lungs grow; it says this form is Teb-ati (perhaps 'the covering of the air', Naville suggests)",
  36: "the one who calls the bodies up into the sky so that they grow, and destroys their poison; it says this form is 'the transformer'",
  37: "the being with the mysterious face, who makes the divine eye move; it says this form is Shai",
  38: "the supremely great one who embraces the sky; it says this form is 'the spirit who embraces (space)'",
  39: "the one who hides his body inside himself; it says this form is the god with the hidden body",
  40: "the one braver than those around him, who sends fire into the place of destruction; it says this form is 'the burning one'",
  41: "the one who sends destruction and makes his body grow in the sky; it says this form is 'the inhabitant of the empyrean'",
  42: "the wonderful one who lives in his eye (the sun's disk, Naville notes) and lights up the coffin; it says this form is Shepi ('the splendid one')",
  43: "the one who joins the substances together and gives a body to Amto; it says this form is 'one who joins substances'",
  44: "the one who creates secret things and begets bodies; it says this form is the invisible ancestor",
  45: "the one who gives the dwellers in the sky their funeral goods when he enters the hidden spheres; it says this form is Aperto (perhaps Anubis, Naville thinks)",
  46: "the blessed spirit who enters him, whose members rejoice to see his body; it says this form is 'the joyful one'",
  47: "the grown one who opens wide his eyeball and fills his eye (the sun's disk, Naville notes); it says this form is 'the adult'",
  48: "the one who makes the roads in the sky and opens paths in the coffin; it says this form is the god who makes the roads",
  49: "the moving spirit who makes his legs move; it says this form is 'the moving one'",
  50: "the one who sends out the stars and lights up the night in the sphere of hidden beings; it says this form is 'the shining one'",
  51: "the one who makes the spheres and creates bodies: from Ra's own person, coming out of itself alone, came 'those who are and those who are not', the dead, the gods and the minds; it says this form is 'creator of bodies'",
  52: "the mysterious, hidden one, whom the spirits follow as he leads them and sets their pace; it says this form is Ameni",
  53: "the horn, the pillar of the West, the lock of hair that shines in (a gap follows); it says this form is 'the horn'",
  54: "the eternal being who goes into the sky and praises the spirits in their spheres; it says this form is 'the eternal essence'",
  55: "the one at whose coming into the good West the spirits of the sky rejoice; it says this form is 'the old man'",
  56: "the great lion who creates the gods and weighs words, the chief of the powers in the holy sphere; it says this form is 'the great lion'",
  57: "the one at whose words to his own eye (to himself, Naville notes) the bodies weep; it says this form is the being who speaks to his eye",
  58: "the one who raises his soul and hides his body, shines and sees his mysteries; it says this form is Herba ('he who raises his soul')",
  59: "the high spirit who hunts his enemies and sends fire on the rebels; it says this form is Kaba ('the high spirit')",
  60: "the substance that hides the inner organs and holds the mind and the limbs; it says this form is Auai ('flesh', Naville notes)",
  61: "the great eldest in the sky, Chepri who becomes two children; it says this form is 'the two children'",
  62: "the great walker who goes over the same course, the spirit who anoints the body, Senekher ('the shining face', Naville notes); it says this form is Senekher",
  63: "the one who creates his body and separates his members by the holy flame of Amto; it says this form is 'the flame of Amto'",
  64: "the master of the hooks who fights his enemies, the only one, master of the monkeys; it says this form is Anteti, a name Naville calls doubtful",
  65: "the one who sends flames into his furnaces and cuts off the heads of those in the regions below; it says this form is 'the god of the furnace'",
  66: "the parent who destroys his children, the only one who names (creates, Naville notes) the earth by his mind; it says this form is Tonen",
  67: "the one who sets the urshi (the spirits of the watches of the night, Naville notes) on their foundations, whose mysteries no one sees; it says this form is the urshi",
  68: "the vessel of heaven, the door of the sky, who makes the mummy come out; it says this form is Besi",
  69: "the monkey (a gap follows in the text), the being in his nature; it says this form is 'the monkey of the empyrean'",
  70: "the one who opens the earth and shows its inside, the speaking spirit who names his members; it says this form is Smato ('he who opens the earth')",
  71: "the one armed with teeth who eats his enemies, the flame that lights the wick; it says this form is Nehi ('he who is armed with teeth')",
  72: "the walker, the moving light, who makes darkness follow his light; it says this form is 'the walker'",
  73: "the master of souls who is in his obelisk, the chief of the shut-in gods; it says this form is 'the master of souls'",
  74: "the double light, the double obelisk, the great god who raises his two eyes; it says this form is 'the double luminary'",
  75: "the master of light, who reveals hidden things, the spirit who speaks to the gods in their spheres; it says this form is 'the master of the light'",
};

const OTHERS: Record<string, string> = {
  "egy.litany.1.title":
    `The text gives its title: the beginning of the book of the worship of Ra in the West, and of the worship of Temt (the universal being, Naville notes) in the West. It says that whenever the book is read, the 'porcelain figures' are set on the ground at sunset, the hour when Ra triumphs over his enemies in the West, and that whoever is wise on earth is wise after death too. ${CLAIM}`,
  "egy.litany.1.76":
    `The text says the spheres sing the praise of Ra Keschi, 'four times', in his seventy-five forms in his seventy-five spheres. It says the dead king knows all of them by name and knows their hidden natures; he speaks to them and they open their hidden doors to him, because Ra creates him as he creates them and he is one of Ra's companions. He has arrived, following Ra, and has finished the journey from Chepri (Ra as the scarab, Naville notes). ${CLAIM}`,
  "egy.litany.1.77":
    `The text asks Ra of the West, who created the earth and lights up the gods, to guide the king on the road to the West, to the hidden spirits, and down to Nun, the deep waters. It says the king is Nun, and is Ra himself, 'and reciprocally': Ra's spirit is Osiris's, his course is the king's, his mind is the king's, and the hidden gods tell each other so. It ends in praise of the spirit Keschi, four times. ${CLAIM}`,
  "egy.litany.1.78":
    `The text hails 'the universal covering', which creates its own soul and makes its body grow. It says the king passes through the most secret sphere and explores its mysteries, speaks to the god like Ra and is like the god, moving by himself; and that the all-surrounding universe says, four times, 'guide him into my sphere'. ${CLAIM}`,
  "egy.litany.1.79":
    `The text says this chapter is spoken to the most mysterious god, and that its words are written like those on the two sides of the door of the sky (a gap follows), and that the book is read every day, properly, as is the custom. ${CLAIM}`,
  "egy.litany.2.1":
    `The text gives the heading 'Worship of the Spheric Gods, when Ra sets in life' and hails the gods of the spheres in the West, with gaps in the text: they make 'the universal covering' grow and worship the god in his disk. It says four times that the great god on the horizon commands his enemies, and four times that Osiris Temt does. ${CLAIM}`,
  "egy.litany.2.2":
    `The text says the dead king commands his enemies in heaven and on earth with the authority of all the gods and of Osiris who lives in the West, because the king is Ra himself; he is pure, everything in him is pure, and he rules the two worlds. ${CLAIM}`,
  "egy.litany.2.3":
    `The text says Ra is powerful in the sky and crosses it with joy because he has struck Apap (the great serpent of evil, Naville notes). It rejoices with Osiris, king of the West, and with Tesherti, the red spirit who opens the West; Ra and Osiris give each other their hands and the gods rejoice. It says Ra and Teb Temt rule because Apap is struck, and that the spirit of the two horizons and Teb Temt worship each other. ${CLAIM}`,
  "egy.litany.2.4":
    `The text says the king receives power over his enemies from the mysterious avenger, who reveals the hidden sky, scatters the darkness, drives off the rain and sends out Ra's blessed servants. The king sees the god's body when the god takes forms with secret names, shines in the dark and passes through the hidden spheres, giving their gods eyes, so that they see him and are blessed. ${CLAIM}`,
  "egy.litany.2.5": `The text asks Ra to give the king eyes, divine eyeballs to guide him, and a heart, so that he passes over the earth and through the world as Ra does. ${CLAIM}`,
  "egy.litany.2.6": `The text says Ra makes whatever he commands come into being, and rules the king like Chuti (the god of the two horizons, Naville notes), and the king honours and glorifies him. ${CLAIM}`,
  "egy.litany.2.7": `The text says Ra commands the king, as Osiris, to be like Khuti, the bright triangle that appears in the shining place. ${CLAIM}`,
  "egy.litany.2.8": `The text says Ra commands the king, as Osiris, to be like the mysterious spirit that comes out of the mysterious place. ${CLAIM}`,
  "egy.litany.2.9": `The text says Ra commands the king, as Osiris, to be like the blessed spirit that comes out of the blessed place. ${CLAIM}`,
  "egy.litany.2.10": `The text says Ra commands the king, as Osiris, to be like the destroying spirit that comes out of the place of destruction. ${CLAIM}`,
  "egy.litany.2.11": `The text says Ra commands the king, as Osiris, to be like the revealing spirit that comes out of the opening. ${CLAIM}`,
  "egy.litany.2.12": `The text says Ra commands the king, as Osiris, to be like the raised spirit that comes out of the high place. ${CLAIM}`,
  "egy.litany.2.13": `The text says Ra commands the king, as Osiris, to be like the hidden spirit that comes out of the West. ${CLAIM}`,
  "egy.litany.2.14":
    `The text asks Ra to save the king from the crocodiles that frighten the spirits like geese, from the gods armed with swords, from their furnaces and their nets. It says his spirit flies up into the sky and comes back into the world below, because he knows its mysteries and the secret forms of Osiris, which none of Osiris's servants know. ${CLAIM}`,
  "egy.litany.2.15":
    `The text asks Ra to save the king from the swift demons with legs and the cruel gods who tear out hearts and throw them into their furnaces, because the king, as Osiris, is Ra and Ra is he: his soul is the one in the sun's disk, his body is among the hidden gods, and he and they make each other rule. ${CLAIM}`,
  "egy.litany.2.16":
    `The text says Ra's soul shines and his body rests amid the prayers made to him; he enters his white disk, lights up the sky and keeps souls in their bodies, and the gods who open the doors acclaim him. He calls to life the body of Kat (an unknown constellation, Naville notes) and sets the star gods on their legs, who bring the god An (the moon, Naville notes) at their hours; the two sisters adorn his head. ${CLAIM}`,
  "egy.litany.2.17":
    `The text asks Ra to put the king in his following: the king is the divine key that opens his hiding places and knows how to win the great victory over his enemies; his journeys are Ra's, and each makes the other rule over his enemies. They cry to Ra, 'Bull of the land of the dead, you are Ra; your body rests in peace'. ${CLAIM}`,
  "egy.litany.4.1.1":
    `The text says Ra gives birth to the king and makes him exist like himself: the king's birth, life and growth as Osiris are Ra's birth, life and growth, in the West and in heaven, and the other way round. Ra conceived him and Tum bore him, the young Chepra; Nut brings him into the world and feeds him as she fed Ra's soul. ${CLAIM}`,
  "egy.litany.4.1.2":
    `The text asks Ra to save the king from the beings who separate souls from bodies and from the places of torture, their altars and their snares, so that he never trembles in the land of the condemned or is lost in the West. It says he walks as the sun walks; he is called Hu and Sa (creative life and intelligence, Naville notes). Ra sets as Osiris and Osiris as Ra; Ra rises from the cow Mehur and sets in Netur (the waters of the East and the West, Naville notes), and so does the king, whose name is Ra's name. ${CLAIM}`,
  "egy.litany.4.1.3":
    `The text says the gods of the sky bless the king and the hidden gods rejoice over him, saying that he is the god of the land of the dead and that his form is Teb Temt; they greet him as come out of Tonen, with an essence, spirit and shadow that no one destroys. He knows the natures of the first beings and the mysterious flames of the sky. ${CLAIM}`,
  "egy.litany.4.1.4":
    `The text says the gods rejoice to see the king and say 'This is one of us'. Heset (a hall of the sky, here a goddess, Naville notes) pleads with the guardians of the doors, who swallow souls and the shades of the dead and lead them to destruction, to let this holy spirit into the dwelling of the Akher (the lower region, Naville notes), for he is like Ra and glorious like Osiris. ${CLAIM}`,
  "egy.litany.4.1.5":
    `The text asks Heset to bring and guide the king and open the sky and its doors to him; he puts on the striped nems headdress in the West. It says his club strikes the enemies and his lance destroys the rebels, his throne is Ra's throne, and he is the Horus of the two horizons (the planet Mars, Naville's note suggests). ${CLAIM}`,
  "egy.litany.4.1.6":
    `The text says the two great gods rejoice over the king, praise his strength, protect him and give him their spirit of life: he shines like the spirit of the horizon, opens the door of heaven and earth like his father Ra, and rests in the mysterious dwelling. It says the king is Ra and Ra is he, and that he is the spirit of Osiris. ${CLAIM}`,
  "egy.litany.4.1.7":
    `The text says the king reaches the gods of the pyramid, who praise him as Ra of the horizon; they are told to carry him into the hidden sanctuary of Osiris, the lord of years, the burial place in the West, to open their arms and take off their veils before him, because Ra and Osiris, king of the West, send him. ${CLAIM}`,
  "egy.litany.4.1.8":
    `The text gives each part of the king's body to a god: his diadem is a vulture, his face a hawk, his head Ra, his eyes the two sisters, his nose Horus, his mouth the king of the West, his body Chepra, his heart Horus the creator, and so on down to his shins, with two gaps in the list. 'No one of his members is without a god': he is a god throughout, his members give him birth and he gives them birth, and his birth is Ra's birth in the West. Naville notes that the Book of the Dead, chapter 42, does the same. ${CLAIM}`,
  "egy.litany.4.2.1":
    `The text asks Ra to open to the king's spirit, because the king knows what is in the sky: he is the great mummy, Osiris, king of the West, perfect and blessed like him, with the club of Osiris, the sword of the lord of the West and the sceptre of Sahou; he is the first one, who knows the mysteries. ${CLAIM}`,
  "egy.litany.4.2.2": `The text hails the god who lives in the sky: the weeping gods cut their hair for him, clap their hands, revere him and weep before him; his spirit delights in their awe and his body is blessed. ${CLAIM}`,
  "egy.litany.4.2.3":
    `The text hails the god who lives in the sky, seated on his throne with the hook sceptre (hik), king of the sky, prince of the Aker, crowned with the white and red crown of Upper and Lower Egypt (the urer, Naville notes), lord of wisdom and chief of the powers. ${CLAIM}`,
  "egy.litany.4.2.4":
    `The text says that as the god's son Horus shines like An, the great star, so does the king, his son; the blessed are told to praise and lift the king like Ra and Osiris, for he gives them their offerings as Ra commanded. It says the king crowns Osiris, gives his casket to Seb, the sceptre to Sah and the royal diadem to Ammon. ${CLAIM}`,
  "egy.litany.4.2.5": `The text asks the blessed to look on the king, give him a perfect mind and save him from the gods of the pillory who tie the dead to their posts, so that he is never put in the place of destruction, because he is Osiris's descendant. ${CLAIM}`,
  "egy.litany.4.2.6": `The text says Ra's spirit is sublime in the West and the spirits rejoice before Ra's soul and Teb Temt; it hails the spirit of Ra, the spirit of the king like Temt, the king who is Ra, and Temt who is Ra, each 'and reciprocally'. ${CLAIM}`,
  "egy.litany.4.2.7":
    `The text says the king is one of the gods: he gives them birth and their names and is their creator. It asks them to look at him, raise him up, show his spirit the way, set him on their pedestals, show him his home in the earth, open their doors and draw back the bolt. ${CLAIM}`,
  "egy.litany.4.2.8":
    `The text asks Ra and Teb-Temt to guide the king along the course of the gods. It says he guards his doors and sets the gods in their places, is Ra's beloved and 'the mysterious phœnix', has his throne in heaven and crosses the horizons in Ra's following, with his share in the fields of Aalu; he is wise like Thoth and becomes two gods like Sahu; what Ra makes, the king makes. ${CLAIM}`,
  "egy.litany.4.2.9": `The text asks the gods and blessed ones who go before Ra to do for the king what they do for Ra, and tow him with them as they tow Ra and the two sailing gods across the sky, because the king is Ra himself. ${CLAIM}`,
  "egy.litany.4.3.1":
    `The text calls on the West (Ament) as good, strong, powerful, protecting and mysterious: the king knows its form and its companions' names. It asks it to hide his corpse and his body, to let him rest, to open its arms and its secret doors to him. It says his home is in heaven like Ra's and his throne on earth like Seb's; his spirit rests in the sky and his body goes down among the gods of the earth; he walks with Ra and lives as the West lives, in truth. ${CLAIM}`,
  "egy.litany.4.3.2": `The text gives its closing rule: whoever reads this book purifies himself at the hour when Ra sets and rests in the West, among hidden things. ${CLAIM}`,
};

const CHAPTER_III: Record<number, string> = {
  1: "and cries 'highly glorious Teb Temt'",
  2: "and says that Ra makes his own soul young again and gives birth to his body",
  3: "and asks him to lead the king into the holy dwelling",
  4: "and asks him to guide the king on the good ways",
  5: "and asks him to guide the king on the roads of Nun",
  6: "and asks him to guide the king on the roads of Nut",
  7: "and says that the king restores the body of Osiris",
  8: "and says that the king sets the corpse on its foundation, in a place no one knows",
  9: "and says that the king calls his body Osiris",
  10: "and says that the king sees the one in the coffin",
  11: "and says that the rays of Aten (the sun's disk, Naville notes) are on him",
  12: "and says that the king has taken the good ways",
  13: "and says that the king worships Ra's soul on the horizon",
  14: "and says that Ra speaks to him as to the god on the ground",
  15: "and says that the king is one of Ra's Nine Gods",
};

function invocation(n: number): string {
  return `The text hails Ra, 'supreme power', as ${INVOCATIONS[n]}. ${CLAIM}`;
}

export const PLAIN_LITANY_OF_RE: Record<string, string> = {
  ...Object.fromEntries(Object.keys(INVOCATIONS).map((n) => [`egy.litany.1.${n}`, invocation(Number(n))])),
  ...Object.fromEntries(Object.entries(CHAPTER_III).map(([n, words]) => [`egy.litany.3.${n}`, `The text asks Ra to come to the king, 'truly', ${words}. ${CLAIM}`])),
  ...OTHERS,
};
