// PICTURES FOR HUMAN ORIGINS & EVOLUTION.
//
// Every file was looked up on the Wikimedia Commons API on 18 December 2026:
// its licence and author as recorded below, and its own description, which is
// what each caption is written from. Casts are called casts; reconstructions
// say which parts are evidence and which are the artist's choices. The seeder
// fetches the credit again and the pictures are copied into the community's own
// storage by "Bring hotlinked pictures in".

import type { SeedPicture } from "../seed-types";
import { commonsPicture } from "./shared";

const pic = (fileName: string, shows: string, identificationStatus: string, licence: string, creator: string, caption: string): SeedPicture =>
  commonsPicture({ fileName, shows, identificationStatus, licence, creator: creator || undefined, caption });

/** Pictures by record slug, cover first. */
export const HUMAN_ORIGINS_PICTURES: Record<string, SeedPicture[]> = {
  "species-sahelanthropus-tchadensis": [
    pic("Sahelanthropus tchadensis - TM 266-01-060-1.jpg", "replica", "secure", "CC BY-SA 4.0", "Didier Descouens", "Cast of the Toumaï skull (TM 266-01-060-1), the type specimen of Sahelanthropus tchadensis, seen from the front and side. A cast, not the original fossil, which is held in N'Djamena."),
  ],
  "species-orrorin-tugenensis": [
    pic("Orrorin NMNH.jpg", "replica", "secure", "CC BY-SA 4.0", "Jonathan Chen", "Cast of the Orrorin thigh bone BAR 1002'00, on display at the Smithsonian's National Museum of Natural History. The shape of its neck is the main evidence for upright walking."),
  ],
  "species-ardipithecus-kadabba": [
    pic("Ardipithecus kadabba specimens.jpg", "scientific_figure", "secure", "CC BY-SA 3.0", "Chartep", "A chart listing the known Ardipithecus kadabba specimens — teeth, jaw fragments and a few bones from the Middle Awash, Ethiopia."),
  ],
  "species-ardipithecus-ramidus": [
    pic("Ardipithecus ramidus 6547.JPG", "replica", "probable", "CC BY-SA 4.0", "Ghedoghedo", "Ardipithecus ramidus skeleton as displayed at the Royal Belgian Institute of Natural Sciences, Brussels — a reconstruction cast of Ardi, not the fragile original bones."),
    pic("Ardi and Lucy Reconstruction Comparison.png", "reconstruction", "modern_interpretation", "CC BY-SA 4.0", "Keith Chan", "3D models comparing the skeletons of Ardi (Ardipithecus ramidus) and Lucy (Australopithecus afarensis). RECONSTRUCTION: the proportions follow the fossils; missing bones are filled in by the modeller."),
  ],
  "species-australopithecus-anamensis": [
    pic("Australopithecus anamensis skull.png", "evidence_photograph", "secure", "CC0", "Dale Omori", "The MRD cranium from Woranso-Mille, Ethiopia — the most complete skull of Australopithecus anamensis, about 3.8 million years old."),
  ],
  "species-australopithecus-afarensis": [
    pic("Australopithecus afarensis („Lucy\") Rekonstruktion mit Mädchen.jpg", "reconstruction", "modern_interpretation", "CC BY-SA 4.0", "Neanderthal-Museum, Mettmann", "Life-size reconstruction of Lucy (Australopithecus afarensis) at the Neanderthal Museum, with a girl for scale. RECONSTRUCTION: body size and posture follow the skeleton; skin, hair, eyes and expression are the artist's choices."),
  ],
  "species-kenyanthropus-platyops": [
    pic("Kenyanthropus platyops IMG 2945.JPG", "replica", "probable", "Public domain", "Rama", "The flat-faced Kenyanthropus platyops skull (KNM-WT 40000) as displayed in a museum — a cast. Its flat face may partly result from distortion in the ground."),
  ],
  "species-australopithecus-bahrelghazali": [
    pic("Koro-Toro.jpg", "map", "secure", "CC BY-SA 4.0", "Chartep", "Map of Koro Toro in Chad, where the Australopithecus bahrelghazali jaw was found, with the inferred extent of ancient Lake Chad."),
  ],
  "species-australopithecus-deyiremeda": [
    pic("Australopithecus deyiremeda.png", "scientific_figure", "secure", "CC0", "A. C. Tatarinov", "Jaws and teeth of Australopithecus deyiremeda from Woranso-Mille, Ethiopia (BRT-VP-3/1 and BRT-VP-3/14)."),
  ],
  "species-australopithecus-africanus": [
    pic("Mrs Ples Face.jpg", "evidence_photograph", "secure", "CC BY-SA 4.0", "José Braga; Didier Descouens", "The original 'Mrs Ples' skull (Sts 5) of Australopithecus africanus from Sterkfontein, South Africa."),
  ],
  "species-australopithecus-garhi": [
    pic("Musée national d'Ethiopie-Australopithecus garhi (2).jpg", "museum_specimen", "probable", "CC BY-SA 3.0", "Ji-Elle", "Reconstructed skull of Australopithecus garhi from Bouri, Middle Awash, as displayed at the National Museum of Ethiopia, Addis Ababa."),
  ],
  "species-australopithecus-sediba": [
    pic("Australopithecus sediba.JPG", "evidence_photograph", "secure", "CC BY-SA 4.0", "Brett Eloff, courtesy of Lee Berger", "The skull of Karabo (MH1), a juvenile male and the type specimen of Australopithecus sediba, from Malapa, South Africa."),
  ],
  "species-paranthropus-aethiopicus": [
    pic("Paranthropus aethiopicus fossil (1).jpg", "museum_specimen", "probable", "CC BY-SA 4.0", "Anup Sadi", "Paranthropus aethiopicus skull (the 'Black Skull' type) as displayed at the Nairobi National Museum."),
  ],
  "species-paranthropus-boisei": [
    pic("Paranthropus-boisei-Nairobi.JPG", "museum_specimen", "secure", "CC BY-SA 3.0", "Bjørn Christian Tørrissen", "The Paranthropus boisei skull KNM-ER 406 from Koobi Fora, photographed at the Nairobi National Museum."),
  ],
  "species-paranthropus-robustus": [
    pic("Original of Paranthropus robustus Face.jpg", "evidence_photograph", "secure", "CC BY-SA 4.0", "Ditsong National Museum of Natural History", "The original skull SK 48 of Paranthropus robustus from Swartkrans, South Africa."),
  ],
  "species-homo-habilis": [
    pic("Twiggy - MCN 4144 (cropped).jpg", "replica", "secure", "CC BY-SA 4.0", "GuillaumeG", "Cast of the Homo habilis skull OH 24 ('Twiggy') from Olduvai Gorge, at the Musée des Civilisations Noires, Dakar."),
  ],
  "species-homo-rudolfensis": [
    pic("Homo rudolfensis (KNM-ER 1470 cast) at Göteborgs Naturhistoriska Museum 8559.jpg", "replica", "secure", "CC BY-SA 4.0", "Gunnar Creutz", "Cast of KNM-ER 1470, the key skull of Homo rudolfensis, at the Gothenburg Natural History Museum."),
  ],
  "species-homo-erectus": [
    pic("Hexian Homo erectus IVPP.jpg", "replica", "secure", "CC BY 4.0", "Jonathan Chen", "Cast of the Homo erectus skull from Hexian, China, at the Paleozoological Museum of China, Beijing."),
    pic("Homo erectus artistic reconstruction.jpg", "reconstruction", "modern_interpretation", "CC0", "Tales from the Workshop", "A pencil reconstruction of a male Homo erectus. RECONSTRUCTION: the skull shape follows the fossils; skin, hair, eyes and expression are the artist's choices."),
  ],
  "species-homo-ergaster": [
    pic("Homo ergaster skull replica, World Museum Liverpool.jpg", "replica", "secure", "CC BY 3.0", "Reptonix", "Replica of a Homo ergaster skull from Koobi Fora, Kenya (about 1.75 million years), at World Museum Liverpool."),
  ],
  "species-homo-antecessor": [
    pic("Homo antecessor child cast Natural History Museum London.jpg", "replica", "secure", "CC0", "Velatrix", "Cast of the face of a Homo antecessor child from Gran Dolina, Atapuerca, at the Natural History Museum, London."),
  ],
  "homo-heidelbergensis-populations": [
    pic("Homo heidelbergensis (Mauer 1 cast) at Göteborgs Naturhistoriska Museum 8733.jpg", "replica", "secure", "CC BY-SA 4.0", "Gunnar Creutz", "Cast of the Mauer 1 jaw, the type specimen of Homo heidelbergensis, found near Heidelberg in 1907."),
  ],
  "species-homo-neanderthalensis": [
    pic("Homo sapiens neanderthalensis skull cast, World Museum Liverpool.JPG", "replica", "secure", "CC BY-SA 3.0", "Rept0n1x", "Cast of a Neanderthal skull at World Museum Liverpool."),
    pic("Skull5 complete front Sima de los Huesos.jpg", "museum_specimen", "probable", "CC BY-SA 4.0", "UtaUtaNapishtim", "Skull 5 ('Miguelón') from the Sima de los Huesos, Atapuerca — 430,000 years old and already on the Neanderthal side of the family."),
    pic("Neanderthal man reconstruction, Natural History Museum, London.jpg", "reconstruction", "modern_interpretation", "CC BY-SA 2.0", "Werner Ustorf", "Reconstruction of a Neanderthal man at the Natural History Museum, London. RECONSTRUCTION: the face is built on a real skull; skin, hair and eye colour are the artist's choices (ancient DNA suggests some Neanderthals had pale skin and red hair, but not all)."),
  ],
  "species-denisovans": [
    pic("Denisova Molar.jpg", "replica", "secure", "CC BY-SA 3.0", "Thilo Parg", "Replica of a Denisovan molar found in Denisova Cave in 2000, at the Museum of Natural Sciences, Brussels. Denisovan teeth are very large."),
    pic("Harbin cranium profile.png", "diagram", "modern_interpretation", "CC BY-SA 4.0", "Clumsystiggy", "Drawing of the Harbin skull in profile. In 2025 proteins and DNA from it identified it as a Denisovan, giving the group its first face."),
  ],
  "species-homo-naledi": [
    pic("Homo naledi skeletal specimens.jpg", "scientific_figure", "secure", "CC BY 4.0", "Lee Roger Berger research team", "The Homo naledi bones from the Dinaledi Chamber laid out as a skeleton — the material used to name the species in 2015."),
    pic("Homo naledi facial reconstruction.jpg", "reconstruction", "modern_interpretation", "CC BY 4.0", "Cicero Moraes (Arc-Team) et al.", "Digital facial reconstruction of Homo naledi. RECONSTRUCTION: built from the skull; skin, hair and eyes are the artist's choices."),
  ],
  "species-homo-sapiens": [
    pic("Homo sapiens sapiens (Cro-Magnon Man), World Museum Liverpool (1).JPG", "replica", "secure", "CC BY-SA 3.0", "Rept0n1x", "Cast of the Cro-Magnon 1 skull, an early modern human from France about 30,000 years old, at World Museum Liverpool."),
  ],
  "species-homo-floresiensis": [
    pic("LB1 skull.jpg", "replica", "probable", "CC BY-SA 2.0", "Ray from Queens, USA", "A cast of the LB1 ('hobbit') skull of Homo floresiensis, shown at a human evolution symposium."),
    pic("Homo floresiensis - facial approximation - color 2.jpg", "reconstruction", "modern_interpretation", "CC BY-SA 4.0", "Cicero Moraes", "Digital facial approximation of Homo floresiensis from the LB1 skull. RECONSTRUCTION: skin, hair and eyes are the artist's choices."),
  ],
  "species-homo-luzonensis": [
    pic("Homo luzonensis teeth and foot bones diagram.jpg", "scientific_figure", "secure", "CC BY-SA 4.0", "User:Homo schollensis", "The teeth (CCH6) and a toe bone (CCH4) of Homo luzonensis, compared with Australopithecus afarensis and Homo sapiens."),
  ],
  "specimen-toumai": [
    pic("Sahelanthropus tchadensis - TM 266-01-060-1.jpg", "replica", "secure", "CC BY-SA 4.0", "Didier Descouens", "Cast of the Toumaï skull (TM 266-01-060-1), seen from the front and side."),
  ],
  "specimen-millennium-man": [
    pic("Orrorin NMNH.jpg", "replica", "secure", "CC BY-SA 4.0", "Jonathan Chen", "Cast of the Orrorin thigh bone BAR 1002'00 at the Smithsonian."),
  ],
  "specimen-ardi": [
    pic("Ardipithecus ramidus 6547.JPG", "replica", "probable", "CC BY-SA 4.0", "Ghedoghedo", "Ardi as displayed at the Royal Belgian Institute of Natural Sciences — a cast reconstruction."),
  ],
  "specimen-laetoli-footprints": [
    pic("Laetoli footprints replica.jpg", "replica", "secure", "CC BY-SA 3.0", "Momotarou2012", "Replica of the Laetoli footprint trail at the National Museum of Nature and Science, Tokyo."),
    pic("Laetoli Footprints Site A (1).jpg", "evidence_photograph", "secure", "CC BY 4.0", "Ellison J. McNutt, Kevin G. Hatala and colleagues", "Five footprints of an unknown hominin at Laetoli Site A, re-excavated and described in 2021."),
  ],
  "specimen-little-foot": [
    pic("Litte Foot, Skull.JPG", "evidence_photograph", "secure", "CC BY 4.0", "Wits University", "The skull of Little Foot (StW 573), freed from the cave rock."),
  ],
  "specimen-lucy": [
    pic("Reconstruction of the fossil skeleton of \"Lucy\" the Australopithecus afarensis.jpg", "replica", "secure", "CC BY 2.5", "120", "Cast of Lucy's skeleton (AL 288-1) at the Muséum national d'histoire naturelle, Paris. The bones that were found are shown; the rest is left out."),
  ],
  "specimen-selam": [
    pic("Resti di australopithecus afarensis detto selam, di tre anni circa, da dikika (afar), 3,3 milioni di anni fa.jpg", "museum_specimen", "probable", "CC BY 3.0", "Sailko", "Selam, the Dikika child, as displayed at the National Museum of Ethiopia, Addis Ababa."),
  ],
  "specimen-taung-child": [
    pic("Em - Australopithecus africanus, Taung Child - 2.jpg", "replica", "probable", "CC BY-SA 4.0", "Emőke Dénes", "The Taung Child skull as displayed at the Natural History Museum, London. The original is held at the University of the Witwatersrand, so this is a cast."),
  ],
  "specimen-ledi-geraru-jaw": [
    pic("LD 350-1 mandible.jpg", "scientific_figure", "secure", "CC BY 4.0", "Brian Villmoare", "The Ledi-Geraru jaw LD 350-1 from the side (a) and from above (b)."),
  ],
  "specimen-olduvai-gorge": [
    pic("Olduvai-Schlucht Mike Krüger 110126 1.jpg", "site", "secure", "CC BY-SA 4.0", "Mike Krüger", "Olduvai Gorge, Tanzania, in 2011. The layered walls are the sediments, with volcanic ash between them, that hold two million years of fossils and tools."),
    pic("Zinjanthropus - MCN 4135.jpg", "replica", "secure", "CC BY-SA 4.0", "GuillaumeG", "Cast of the OH 5 'Zinj' skull (Paranthropus boisei), at the Musée des Civilisations Noires, Dakar."),
  ],
  "specimen-turkana-boy": [
    pic("Turkana Boy.jpg", "replica", "probable", "CC BY-SA 2.0", "Claire Houck", "Turkana Boy's skeleton (KNM-WT 15000) as displayed in a museum — a cast; the original is in Nairobi."),
  ],
  "specimen-dmanisi": [
    pic("Dmanisi fossils D4500 + D2600.jpg", "evidence_photograph", "secure", "CC BY-SA 4.0", "Gerbil", "The original Dmanisi Skull 5: cranium D4500 and lower jaw D2600."),
    pic("Skull in dmanisi archaeological site.JPG", "excavation_context", "secure", "CC BY-SA 3.0", "Guy Bar-Oz", "Skull 5 (D4500) in the ground at the Dmanisi excavation."),
  ],
  "specimen-kabwe-skull": [
    pic("Broken Hill skull 02.jpg", "museum_specimen", "secure", "CC BY-SA 3.0", "Jonathan Cardy", "The Kabwe (Broken Hill) skull on display at the Natural History Museum, London."),
  ],
  "specimen-ndutu-skull": [
    pic("Ndutu.Smithsionian.jpg", "replica", "probable", "CC BY-SA 2.0", "Ryan Somma", "Cast of the Ndutu skull at the Smithsonian's Hall of Human Origins."),
    pic("Ndutu digital reconstruction.jpg", "reconstruction", "modern_interpretation", "CC BY-SA 4.0", "Gustavo Montiel and Carlos Lorenzo", "Updated digital reconstruction of the Ndutu skull (Montiel and Lorenzo, 2023). RECONSTRUCTION: missing parts are filled in by mirroring and comparison."),
  ],
  "specimen-rising-star": [
    pic("Homo naledi skeletal specimens.jpg", "scientific_figure", "secure", "CC BY 4.0", "Lee Roger Berger research team", "Homo naledi bones from the Dinaledi Chamber, laid out as a skeleton."),
    pic("Rising star cave exploration (14054047275).jpg", "site", "secure", "CC BY 2.0", "Simon Fraser University", "The command centre at the entrance to the Rising Star cave during the 2013 expedition."),
  ],
  "specimen-omo-kibish": [
    pic("Omo Kibish - MCN 4152 (cropped).jpg", "replica", "secure", "CC BY-SA 4.0", "GuillaumeG", "Cast of the Omo Kibish skull, at the Musée des Civilisations Noires, Dakar."),
    pic("Kibish formation area of archaeology dig.jpg", "site", "secure", "Public domain", "John Fleagle", "The Kibish Formation along the Omo River, Ethiopia, where Omo I and II were found."),
  ],
  "specimen-herto": [
    pic("Homo Sapiens Idaltu -fossils of skull of man and child.JPG", "museum_specimen", "probable", "CC BY-SA 3.0", "Alessandrosmerilli", "The Herto skulls of an adult and a child (Homo sapiens idaltu). The child's skull shows cut marks and polish made after death."),
  ],
  "specimen-liang-bua": [
    pic("20160328122708 - The inside of the Liang Bua hobbit cave (homo floresiensis) (26066080056).jpg", "site", "secure", "CC BY 2.0", "Felix Dance", "Inside Liang Bua cave on Flores, where the Homo floresiensis bones were excavated."),
    pic("LB1 skull.jpg", "replica", "probable", "CC BY-SA 2.0", "Ray from Queens, USA", "A cast of the LB1 skull, the Homo floresiensis type specimen found in Liang Bua in 2003."),
  ],
  "specimen-callao-cave": [
    pic("Callao Cave.jpg", "site", "secure", "CC BY-SA 4.0", "Ervin Malicdem", "The first chamber of Callao Cave, Peñablanca, Cagayan, Philippines."),
  ],
  "specimen-denisova-cave": [
    pic("Denisova cave 02.jpg", "site", "secure", "CC BY-SA 3.0", "Yuriy59", "Denisova Cave in the Altai Mountains, Siberia."),
    pic("Denisova-11.jpg", "evidence_photograph", "secure", "CC BY-SA 4.0", "Michael Buckley, Anatoly Derevianko and colleagues", "The 2-cm bone fragment Denisova 11 ('Denny'), the child of a Neanderthal mother and a Denisovan father."),
  ],
  "specimen-neander-valley": [
    pic("Homo neanderthalensis (cast of Neanderthal 1 skullcap) at Göteborgs Naturhistoriska Museum 8790.jpg", "replica", "secure", "CC BY-SA 4.0", "Gunnar Creutz", "Cast of the Neanderthal 1 (Feldhofer 1) skullcap, at the Gothenburg Natural History Museum."),
    pic("Kleine Feldhofer Grotte.jpg", "historical_document", "secure", "Public domain", "", "Old cross-section of the Kleine Feldhofer Grotte, the cave in the Neander Valley where the bones were found in 1856. The cave was later quarried away."),
  ],
  "jebel-irhoud-early-homo-sapiens": [
    pic("Jebel Irhoud-1 NMNH.jpg", "replica", "secure", "CC BY-SA 4.0", "Jonathan Chen", "Cast of the Jebel Irhoud 1 skull at the Smithsonian's National Museum of Natural History."),
  ],
  "milestone-walking-upright": [
    pic("Laetoli footprints replica.jpg", "replica", "secure", "CC BY-SA 3.0", "Momotarou2012", "Replica of the Laetoli footprints, Tokyo — the clearest early evidence of upright walking."),
  ],
  "milestone-stone-tools": [
    pic("Oldowan tradition chopper.jpg", "artefact", "probable", "CC BY-SA 2.5", "José-Manuel Benito Álvarez", "An Oldowan chopper — a stone with flakes struck off one edge."),
    pic("Hand-axe from Sulaymaniyah, Iraq. Acheulean period, c. 250,000 years ago. Sulaymaniyah Museum, Iraq.jpg", "artefact", "secure", "CC BY-SA 4.0", "Osama Shukir Muhammed Amin", "A later Acheulean hand-axe from Sulaymaniyah, Iraq, about 250,000 years old, for comparison with the first simple tools."),
  ],
  "milestone-wooden-tools-and-structures": [
    pic("Shaping marks on the upper surfaces of object 1033 and on the underlying treetrunk.webp", "scientific_figure", "secure", "CC BY 4.0", "L. Barham, G. A. T. Duller and colleagues", "Chop and cut marks on the notched Kalambo Falls logs, at least 476,000 years old."),
  ],
  "milestone-jewellery": [
    pic("BBC-shell-beads.jpg", "artefact", "probable", "CC BY 2.5", "Chris Henshilwood and Francesco d'Errico", "Perforated shell beads from Blombos Cave, South Africa, about 75,000 years old."),
  ],
  "milestone-symbolic-engraving": [
    pic("Blombo.jpg", "artefact", "secure", "CC BY-SA 4.0", "Chris S. Henshilwood", "An engraved piece of ochre from Blombos Cave, South Africa."),
  ],
  "milestone-art": [
    pic("Oldest painting in the world in Leang Karampuang.jpg", "evidence_photograph", "secure", "CC BY 4.0", "Oktaviana et al.", "The painted scene of people and a pig at Leang Karampuang, Sulawesi, at least 51,200 years old."),
  ],
  "milestone-music": [
    pic("Flöte aus Gänsegeierknochen vom Hohle Fels im urmu.jpg", "artefact", "secure", "CC BY-SA 4.0", "Tomatenpflanze", "The vulture-bone flute from Hohle Fels, at the Museum of Prehistory, Blaubeuren."),
  ],
  "milestone-language": [
    pic("Zungenbein Homo neanderthalensis Kebara a.jpg", "replica", "probable", "CC BY-SA 4.0", "Thilo Parg", "The Kebara Neanderthal hyoid (throat) bone, about 60,000 years old, as shown at the Neanderthal Museum (the original is in the Rockefeller Museum, Jerusalem)."),
  ],
  "milestone-burial": [
    pic("Panga ya Saidi archaeological site.jpg", "excavation_context", "secure", "CC BY-SA 4.0", "Ceri Shipton", "Excavations at Panga ya Saidi, Kenya, where the child 'Mtoto' was found buried."),
  ],
  "milestone-permanent-settlements": [
    pic("Natufian-SupportingWall-Elwad.jpg", "site", "probable", "CC BY-SA 2.5", "", "A Natufian stone wall at el-Wad cave, Mount Carmel, Israel."),
  ],
  "migration-hominins-across-africa": [
    pic("Map of the fossil sites of the early hominids (4.4-1M BP).svg", "map", "modern_interpretation", "CC BY-SA 3.0", "Sting; Kameraad Pjotr", "Map of australopith and Paranthropus fossil sites in Africa, 4.3 to 1 million years ago."),
  ],
  "migration-early-sapiens-out-of-africa": [
    pic("Spreading homo sapiens la.svg", "map", "modern_interpretation", "Public domain", "NordNordWest", "Map of the spread of Homo sapiens. MAP OF A MODEL: the routes and dates are simplified and some are debated; see the claims on each migration record."),
    pic("Qafzeh 9-Homo sapiens.jpg", "replica", "probable", "CC BY-SA 2.0", "Ryan Somma", "Cast of the Qafzeh 9 skull, an early Homo sapiens from Israel, at the Smithsonian."),
  ],
  "migration-europe": [
    pic("Spreading homo sapiens la.svg", "map", "modern_interpretation", "Public domain", "NordNordWest", "Map of the spread of Homo sapiens (simplified; routes and dates debated)."),
  ],
  "migration-americas": [
    pic("Human fossil tracks at White Sands New Mexico.jpg", "evidence_photograph", "secure", "Public domain", "US Geological Survey", "Human footprints at White Sands, New Mexico, about 23,000–21,000 years old."),
  ],
  "migration-pacific-islands": [
    pic("Decorated piece of Lapita pottery from the Bourewa site in Fiji.jpg", "artefact", "secure", "CC BY-SA 4.0", "Patrick Nunn", "Part of a 3,000-year-old Lapita pot rim, dentate-stamped, from Bourewa, probably Fiji's earliest settlement."),
  ],
  "migration-interbreeding": [
    pic("Denisova-11.jpg", "evidence_photograph", "secure", "CC BY-SA 4.0", "Michael Buckley, Anatoly Derevianko and colleagues", "The bone of 'Denny' (Denisova 11), whose genome showed a Neanderthal mother and a Denisovan father."),
  ],
  "disputed-piltdown-man": [
    pic("Piltdown Man - McGregor reconstruction.jpg", "hoax_object", "secure", "Public domain", "James Howard McGregor", "J. H. McGregor's reconstruction of the 'Piltdown skull' — a reconstruction of a forgery, made before the hoax was exposed."),
  ],
  "disputed-ussher-creation-4004-bce": [
    pic("Annales Veteris Testamenti - title page.jpg", "historical_document", "secure", "Public domain", "James Ussher", "Title page of Ussher's Annales Veteris Testamenti (1650)."),
  ],
  "disputed-hobbit-down-syndrome": [
    pic("LB1 skull.jpg", "replica", "probable", "CC BY-SA 2.0", "Ray from Queens, USA", "A cast of the LB1 skull, at the centre of the debate."),
  ],
  "disputed-homo-naledi-burial": [
    pic("Homo naledi skeletal specimens.jpg", "scientific_figure", "secure", "CC BY 4.0", "Lee Roger Berger research team", "Homo naledi bones from the Rising Star caves."),
  ],
};
