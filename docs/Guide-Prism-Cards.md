---
title: "Prism cards"
nav_order: 6
---

# Prism cards

Open the deck editor and select **◆ Prism cards** beside the set picker.
Clear the other filters to see every card in this category. The purple diamond
means Prism supplies the rules implementation for an officially printed card.
Keep the real name and set code when sharing decks.

## Active implementations

Prism implements **201 cards**.

The **Engine patch** column links the patches in `patches/` that a card needs beyond its own source, each with a few words on what it is for. Most cards need none (—). A card that lists one only works with those engine changes applied, so keep them when updating upstream.

The text-changing cards (Sleight of Mind, Magical Hack and the rest) change the color words, basic land types or creature types in a card's printed abilities, its type line and the rules text you see. A card whose own code checks a color, such as Throne of Bone's "black spell", keeps its old meaning, and so does a token an ability makes ("create a 2/2 black Zombie token" still makes a black Zombie).

Ghostly Flame makes black and red sources deal colorless damage for protection only. A shield that prevents damage from a source of a chosen color, such as Circle of Protection: Red, still sees the source's color. Whippoorwill stops damage from being redirected by most redirection effects, but not by a few cards that move damage in their own way, such as Palisade Giant. Shaman's Trance gives no permission by itself: with flashback, Yawgmoth's Will and other cards that let you play from your graveyard, it lets you use other players' graveyards too. A creature cast face down with Illusionary Mask turns face up at the start of combat damage when it is attacking or blocking, and its spell is logged as cast using Morph.

### Reality Fracture (FRA): 4 cards

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Seasoned Cryomancer](https://scryfall.com/card/fra/38/seasoned-cryomancer) | FRA 38 | Creature — Human Wizard | — |
| [Extrapolate the Impossible](https://scryfall.com/card/fra/55/extrapolate-the-impossible) | FRA 55 | Sorcery | — |
| [Null Summoner](https://scryfall.com/card/fra/142/null-summoner) | FRA 142 | Creature — Human Warlock | — |
| [Loot, the Anomaly](https://scryfall.com/card/fra/232/loot-the-anomaly) | FRA 232 | Legendary Creature — Beast Horror | [`AssignsCombatDamageAsThoughPowerPositiveAbility.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/AssignsCombatDamageAsThoughPowerPositiveAbility.patch) negative power marker<br>[`CombatGroup.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/CombatGroup.patch) damage despite negative power |

### Star Trek (TRK): 63 cards

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Brad Boimler, Eager Ensign](https://scryfall.com/card/trk/5) | TRK 5 | Legendary Creature — Human Officer | — |
| [Captain Benjamin Sisko](https://scryfall.com/card/trk/6) | TRK 6 | Legendary Creature — Human Officer | [`GameEvent.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/GameEvent.patch) dilemma event<br>[`AbilityImpl.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/AbilityImpl.patch) fires dilemma event<br>[`FacedDilemmaTriggeredAbility.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/FacedDilemmaTriggeredAbility.patch) dilemma trigger<br>[`FacedDilemmaWatcher.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/FacedDilemmaWatcher.patch) counts dilemmas |
| [Dr. McCoy, Surly Surgeon](https://scryfall.com/card/trk/14) | TRK 14 | Legendary Creature — Human Doctor | — |
| [The Measure of a Man](https://scryfall.com/card/trk/23) | TRK 23 | Enchantment — Saga | — |
| [Miles O'Brien, Transporter Ops](https://scryfall.com/card/trk/24) | TRK 24 | Legendary Creature — Human Artificer | — |
| [The Needs of the Many](https://scryfall.com/card/trk/25) | TRK 25 | Instant | — |
| [Peace in Our Time](https://scryfall.com/card/trk/27) | TRK 27 | Enchantment | — |
| [Rutherford, Upgraded Ensign](https://scryfall.com/card/trk/32) | TRK 32 | Legendary Creature — Human Artificer | — |
| [Sulu, Space Swashbuckler](https://scryfall.com/card/trk/37) | TRK 37 | Legendary Creature — Human Pilot | — |
| [The Caretaker](https://scryfall.com/card/trk/47) | TRK 47 | Legendary Creature — Elemental | [`GameEvent.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/GameEvent.patch) dilemma event<br>[`AbilityImpl.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/AbilityImpl.patch) fires dilemma event<br>[`FacedDilemmaTriggeredAbility.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/FacedDilemmaTriggeredAbility.patch) dilemma trigger<br>[`FacedDilemmaWatcher.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/FacedDilemmaWatcher.patch) counts dilemmas |
| [Dominion Saboteur](https://scryfall.com/card/trk/54) | TRK 54 | Creature — Shapeshifter | — |
| [Ensign Pavel Chekov](https://scryfall.com/card/trk/57) | TRK 57 | Legendary Creature — Human Pilot | — |
| [Gwyndala, the Progeny](https://scryfall.com/card/trk/61) | TRK 61 | Legendary Creature — Vau-N'Akat Advisor | — |
| [H.M.S. Bounty, Unlikely Timeship](https://scryfall.com/card/trk/63) | TRK 63 | Legendary Artifact — Spacecraft | — |
| [Jett Reno, Problem Solver](https://scryfall.com/card/trk/67) | TRK 67 | Legendary Creature — Human Artificer | [`GameEvent.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/GameEvent.patch) dilemma event<br>[`AbilityImpl.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/AbilityImpl.patch) fires dilemma event<br>[`FacedDilemmaTriggeredAbility.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/FacedDilemmaTriggeredAbility.patch) dilemma trigger |
| [Lt. Cmdr. Geordi La Forge](https://scryfall.com/card/trk/70) | TRK 70 | Legendary Creature — Human Artificer | — |
| [Marooned](https://scryfall.com/card/trk/72) | TRK 72 | Enchantment — Aura | [`BeamMeUpAbility.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/BeamMeUpAbility.patch) filtered beam me up<br>[`CantBeBeamedUpAbility.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/CantBeBeamedUpAbility.patch) can't be beamed up |
| [Melkotian Adjudicator](https://scryfall.com/card/trk/73) | TRK 73 | Creature — Melkotian Advisor | [`GameEvent.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/GameEvent.patch) dilemma event<br>[`AbilityImpl.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/AbilityImpl.patch) fires dilemma event<br>[`FacedDilemmaTriggeredAbility.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/FacedDilemmaTriggeredAbility.patch) dilemma trigger |
| [Nyota Uhura, Communications](https://scryfall.com/card/trk/75) | TRK 75 | Legendary Creature — Human Officer | — |
| [Rules of Acquisition](https://scryfall.com/card/trk/78) | TRK 78 | Sorcery | — |
| [Scotty, Miracle Worker](https://scryfall.com/card/trk/79) | TRK 79 | Legendary Creature — Human Artificer | [`BeamMeUpAbility.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/BeamMeUpAbility.patch) filtered beam me up<br>[`CantBeBeamedUpAbility.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/CantBeBeamedUpAbility.patch) can't be beamed up |
| [Those Old Scientists](https://scryfall.com/card/trk/86) | TRK 86 | Enchantment — Saga | — |
| [Vulcan Mind-Meld](https://scryfall.com/card/trk/88) | TRK 88 | Sorcery | — |
| [Zefram Cochrane, Warp Pioneer](https://scryfall.com/card/trk/90) | TRK 90 | Legendary Creature — Human Pilot | — |
| [Blastoneuron](https://scryfall.com/card/trk/96) | TRK 96 | Creature — Jellyfish Leech | — |
| [Elim Garak, Simple Tailor](https://scryfall.com/card/trk/106) | TRK 106 | Legendary Creature — Cardassian Rogue | [`GameEvent.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/GameEvent.patch) dilemma event<br>[`AbilityImpl.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/AbilityImpl.patch) fires dilemma event<br>[`FacedDilemmaTriggeredAbility.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/FacedDilemmaTriggeredAbility.patch) dilemma trigger |
| [Gabriel Lorca, Mirror Menace](https://scryfall.com/card/trk/108) | TRK 108 | Legendary Creature — Human Rogue Officer | [`GameEvent.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/GameEvent.patch) dilemma event<br>[`AbilityImpl.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/AbilityImpl.patch) fires dilemma event<br>[`FacedDilemmaTriggeredAbility.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/FacedDilemmaTriggeredAbility.patch) dilemma trigger |
| [Gul Dukat, Colonial Prefect](https://scryfall.com/card/trk/113) | TRK 113 | Legendary Creature — Cardassian Rogue | — |
| [Kai Winn, Faithless Leader](https://scryfall.com/card/trk/118) | TRK 118 | Legendary Creature — Bajoran Cleric | — |
| [Khan, Vengeful Heart](https://scryfall.com/card/trk/119) | TRK 119 | Legendary Creature — Human Warrior | — |
| [Obsidian Order Operative](https://scryfall.com/card/trk/120) | TRK 120 | Creature — Cardassian Officer Spy | [`GameEvent.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/GameEvent.patch) dilemma event<br>[`AbilityImpl.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/AbilityImpl.patch) fires dilemma event<br>[`FacedDilemmaTriggeredAbility.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/FacedDilemmaTriggeredAbility.patch) dilemma trigger |
| [Overflow Submatrix](https://scryfall.com/card/trk/122) | TRK 122 | Artifact Creature — Borg | — |
| [Tell Me What You See](https://scryfall.com/card/trk/132) | TRK 132 | Enchantment | [`GameEvent.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/GameEvent.patch) dilemma event<br>[`AbilityImpl.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/AbilityImpl.patch) fires dilemma event<br>[`FacedDilemmaTriggeredAbility.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/FacedDilemmaTriggeredAbility.patch) dilemma trigger |
| [Brazen Bluff](https://scryfall.com/card/trk/140) | TRK 140 | Instant | — |
| [Dominion Infiltration](https://scryfall.com/card/trk/147) | TRK 147 | Sorcery | — |
| [Erica Ortegas, Plucky Pilot](https://scryfall.com/card/trk/149) | TRK 149 | Legendary Creature — Human Pilot | — |
| [Exploratory Mission](https://scryfall.com/card/trk/150) | TRK 150 | Enchantment | — |
| [Lwaxana Troi, Charming Guest](https://scryfall.com/card/trk/157) | TRK 157 | Legendary Creature — Betazoid Advisor | — |
| [Q, Stacking the Deck](https://scryfall.com/card/trk/165) | TRK 165 | Legendary Creature — Q | — |
| [Quark, Humble Proprietor](https://scryfall.com/card/trk/166) | TRK 166 | Legendary Creature — Ferengi Rogue | — |
| [Targ Wrangler](https://scryfall.com/card/trk/175) | TRK 175 | Creature — Klingon Warrior | — |
| [Tasha Yar, Out of Time](https://scryfall.com/card/trk/176) | TRK 176 | Legendary Creature — Human Officer | — |
| [Will Riker, First in the Field](https://scryfall.com/card/trk/179) | TRK 179 | Legendary Creature — Human Officer | — |
| [Worf, Intelligence Contractor](https://scryfall.com/card/trk/180) | TRK 180 | Legendary Creature — Klingon Warrior Spy | — |
| [The Wrath of Khan](https://scryfall.com/card/trk/181) | TRK 181 | Enchantment — Saga | — |
| [Branching Timeline](https://scryfall.com/card/trk/185) | TRK 185 | Sorcery | — |
| [Dr. Leonard "Bones" McCoy](https://scryfall.com/card/trk/197) | TRK 197 | Legendary Creature — Human Doctor | — |
| [First Contact](https://scryfall.com/card/trk/199) | TRK 199 | Instant | — |
| [Genesis Device](https://scryfall.com/card/trk/200) | TRK 200 | Legendary Artifact | — |
| [Holo-Engineer](https://scryfall.com/card/trk/201) | TRK 201 | Creature — Human Artificer | — |
| [Jadzia Dax, Living Legacy](https://scryfall.com/card/trk/204) | TRK 204 | Legendary Creature — Trill Scientist | — |
| [Species 8472](https://scryfall.com/card/trk/214) | TRK 214 | Creature — Insect Beast | — |
| [Temporal Conqueror](https://scryfall.com/card/trk/219) | TRK 219 | Creature — Na'kuhl Warrior | — |
| [All Good Things...](https://scryfall.com/card/trk/226) | TRK 226 | Enchantment — Saga | — |
| [Dathon, His Heart Open](https://scryfall.com/card/trk/233) | TRK 233 | Legendary Creature — Tamarian Officer | — |
| [Gowron, Eager for Battle](https://scryfall.com/card/trk/237) | TRK 237 | Legendary Creature — Klingon Warrior | — |
| [Gray and Adira, Forever Joined](https://scryfall.com/card/trk/238) | TRK 238 | Legendary Creature — Trill Human Officer | — |
| [The Inner Light](https://scryfall.com/card/trk/241) | TRK 241 | Enchantment — Saga | — |
| [Mirror Universe Intrusion](https://scryfall.com/card/trk/248) | TRK 248 | Sorcery | — |
| [Seven of Nine](https://scryfall.com/card/trk/252) | TRK 252 | Legendary Artifact Creature — Human Scientist | [`GameEvent.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/GameEvent.patch) dilemma event<br>[`AbilityImpl.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/AbilityImpl.patch) fires dilemma event<br>[`FacedDilemmaTriggeredAbility.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/FacedDilemmaTriggeredAbility.patch) dilemma trigger |
| [Combadge](https://scryfall.com/card/trk/260) | TRK 260 | Artifact — Communicator Equipment | — |
| [The Holodeck](https://scryfall.com/card/trk/265) | TRK 265 | Legendary Artifact | — |
| [Isolinear Processor](https://scryfall.com/card/trk/266) | TRK 266 | Artifact | — |

### Star Trek Commander (TRC): 39 cards

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Ambassador K'Ehleyr](https://scryfall.com/card/trc/9) | TRC 9 | Legendary Creature — Klingon Human Advisor | — |
| [Ensign Harry Kim, Operations](https://scryfall.com/card/trc/15) | TRC 15 | Legendary Creature — Human Officer | — |
| [Ezri Dax, Newly Joined](https://scryfall.com/card/trc/16) | TRC 16 | Legendary Creature — Trill Advisor | — |
| [Julian Bashir, Frontier Doctor](https://scryfall.com/card/trc/21) | TRC 21 | Legendary Creature — Human Doctor | — |
| [Merciful Mandate](https://scryfall.com/card/trc/25) | TRC 25 | Instant | — |
| [Right of Vengeance](https://scryfall.com/card/trc/27) | TRC 27 | Instant | — |
| [Colossal Clone Master](https://scryfall.com/card/trc/38) | TRC 38 | Creature — Giant | — |
| [Kes, Evolving Telepath](https://scryfall.com/card/trc/45) | TRC 45 | Legendary Creature — Ocampa Advisor | — |
| [Lieutenant Nyota Uhura](https://scryfall.com/card/trc/46) | TRC 46 | Legendary Creature — Human Officer | — |
| [Seven of Nine, Tertiary Adjunct](https://scryfall.com/card/trc/50) | TRC 50 | Legendary Artifact Creature — Borg | — |
| [Tuvok, Chief Tactical Officer](https://scryfall.com/card/trc/53) | TRC 53 | Legendary Creature — Vulcan Officer | — |
| [Võx, Child of the Collective](https://scryfall.com/card/trc/54) | TRC 54 | Legendary Artifact Creature — Borg | — |
| [Extraction Integrant](https://scryfall.com/card/trc/59) | TRC 59 | Artifact Creature — Borg | — |
| [The Promise of Kahless](https://scryfall.com/card/trc/61) | TRC 61 | Sorcery | — |
| [Grilka, Widowed Warrior](https://scryfall.com/card/trc/70) | TRC 70 | Legendary Creature — Klingon Warrior | — |
| [Kang, Suspicious Captain](https://scryfall.com/card/trc/71) | TRC 71 | Legendary Creature — Klingon Warrior Officer | — |
| [Qo'noS Quartermaster](https://scryfall.com/card/trc/74) | TRC 74 | Creature — Klingon Warrior | — |
| [Janice Rand, Essential Aide](https://scryfall.com/card/trc/79) | TRC 79 | Legendary Creature — Human Advisor | — |
| [Alexander, Ship's Fool](https://scryfall.com/card/trc/81) | TRC 81 | Legendary Creature — Klingon Human | — |
| [B'Elanna Torres, Scrapper](https://scryfall.com/card/trc/82) | TRC 82 | Legendary Creature — Klingon Human Artificer | — |
| [Chief Montgomery Scott](https://scryfall.com/card/trc/88) | TRC 88 | Legendary Creature — Human Artificer | — |
| [Cmdr. Troi, Outgoing Empath](https://scryfall.com/card/trc/89) | TRC 89 | Legendary Creature — Betazoid Human Advisor | — |
| [Lt. Arex, Ever-Adapting](https://scryfall.com/card/trc/98) | TRC 98 | Legendary Creature — Edosian Officer | — |
| [Pavel Chekov, First Posting](https://scryfall.com/card/trc/101) | TRC 101 | Legendary Creature — Human Pilot | — |
| [Reg Barclay, Fidgety Fantasist](https://scryfall.com/card/trc/102) | TRC 102 | Legendary Creature — Human Artificer | — |
| [Sins of the Father](https://scryfall.com/card/trc/104) | TRC 104 | Enchantment — Saga | — |
| [T'Pring, Never Parted](https://scryfall.com/card/trc/106) | TRC 106 | Legendary Creature — Vulcan Citizen | — |
| [Unification](https://scryfall.com/card/trc/107) | TRC 107 | Enchantment — Saga | — |
| [The Guardian of Forever](https://scryfall.com/card/trc/112) | TRC 112 | Legendary Artifact Creature — Construct | — |
| [Planet Killer](https://scryfall.com/card/trc/117) | TRC 117 | Artifact Creature — Construct | — |
| [S.S. Botany Bay](https://scryfall.com/card/trc/120) | TRC 120 | Legendary Artifact — Spacecraft | — |
| [U.S.S. Enterprise-C, Time-Tossed](https://scryfall.com/card/trc/126) | TRC 126 | Legendary Artifact — Spacecraft | — |
| [U.S.S. Farragut, Bold Explorer](https://scryfall.com/card/trc/127) | TRC 127 | Legendary Artifact — Spacecraft | — |
| [U.S.S. Stargazer, Here and There](https://scryfall.com/card/trc/129) | TRC 129 | Legendary Artifact — Spacecraft | — |
| [Spock, Voice of Reason](https://scryfall.com/card/trc/181) | TRC 181 | Legendary Creature — Vulcan Human Scientist | — |
| [Chekov and McCoy](https://scryfall.com/card/trc/183) | TRC 183 | Legendary Creature — Human Pilot Doctor | — |
| [Sulu, Heroic Helmsman](https://scryfall.com/card/trc/185) | TRC 185 | Legendary Creature — Human Pilot | [`CrewAbility.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/CrewAbility.patch) tripled crew power<br>[`CrewTripledPowerAbility.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/CrewTripledPowerAbility.patch) tripled crew ability |
| [Q, Your Illustrious Host](https://scryfall.com/card/trc/187) | TRC 187 | Legendary Creature — Q | — |
| [La Forge, Thoughtful as Ever](https://scryfall.com/card/trc/188) | TRC 188 | Legendary Creature — Human Artificer | — |

### Mystery Booster Commander Edition (MBC): 21 cards

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Yume, Chronicler of Valor](https://scryfall.com/card/mbc/6) | MBC 6 | Legendary Creature — Human Druid | — |
| [Gustha Ebbasdotter](https://scryfall.com/card/mbc/10) | MBC 10 | Legendary Creature — Human Wizard | — |
| [Sash and Waistcoat, Unmen](https://scryfall.com/card/mbc/11) | MBC 11 | Legendary Creature — Insect Rogue | — |
| [Kuroki, Thief of Talents](https://scryfall.com/card/mbc/15) | MBC 15 | Legendary Creature — Spirit | — |
| [Miss Highwater](https://scryfall.com/card/mbc/16) | MBC 16 | Legendary Creature — Demon Advisor | — |
| [Olinda the Oblivious](https://scryfall.com/card/mbc/17) | MBC 17 | Legendary Creature — Skunk Rogue | — |
| [Sahir, Visitor in Darkness](https://scryfall.com/card/mbc/18) | MBC 18 | Legendary Creature — Human Wizard | — |
| [Thomil, the Destroyer](https://scryfall.com/card/mbc/19) | MBC 19 | Legendary Planeswalker — Thomil | [`SubType.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/SubType.patch) Thomil type |
| [Chira, All In](https://scryfall.com/card/mbc/21) | MBC 21 | Legendary Creature — Human Rogue | [`GameEvent.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/GameEvent.patch) coin flip event<br>[`PlayerImpl.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/PlayerImpl.patch) coin flip, random discard<br>[`Modes.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/Modes.patch) random mode flag |
| [Dragon's Smile](https://scryfall.com/card/mbc/22) | MBC 22 | Legendary Artifact — Vehicle | — |
| [Jabs, Mistress of Mockery](https://scryfall.com/card/mbc/23) | MBC 23 | Legendary Creature — Human Rogue | — |
| [Matoc, Lavamancer](https://scryfall.com/card/mbc/25) | MBC 25 | Legendary Creature — Human Barbarian Wizard | — |
| [The Unluckiest Planeswalker](https://scryfall.com/card/mbc/26) | MBC 26 | Legendary Planeswalker | — |
| [Glava, Five-Advents Mage](https://scryfall.com/card/mbc/29) | MBC 29 | Legendary Creature — Human Wizard | — |
| [Itazura, Lingering Wick](https://scryfall.com/card/mbc/41) | MBC 41 | Legendary Creature — Spirit | — |
| [The Madcap Jester](https://scryfall.com/card/mbc/44) | MBC 44 | Legendary Creature — Clown Wizard | — |
| [Massimo, the Magician](https://scryfall.com/card/mbc/45) | MBC 45 | Legendary Creature — Cat Wizard | — |
| [The Muckslinger Gang](https://scryfall.com/card/mbc/46) | MBC 46 | Legendary Creature — Goblin Lizard Beast | [`GameState.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/GameState.patch) boosts outside battlefield |
| [Tresserhorn's Lord, Returned](https://scryfall.com/card/mbc/52) | MBC 52 | Legendary Creature — Zombie Noble | — |
| [Venser, Visionary Traveler](https://scryfall.com/card/mbc/55) | MBC 55 | Legendary Planeswalker — Venser | — |
| [The Weaver King](https://scryfall.com/card/mbc/56) | MBC 56 | Legendary Creature — Horror Wizard | — |

### The Hobbit (HOB): 9 cards

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Roads Go Ever, Ever On](https://scryfall.com/card/hob/25/roads-go-ever-ever-on) | HOB 25 | Enchantment — Saga | — |
| [Old Fat Spider Can't See Me](https://scryfall.com/card/hob/50/old-fat-spider-cant-see-me) | HOB 50 | Enchantment — Saga | — |
| [Uncover the Moon-Letters](https://scryfall.com/card/hob/57/uncover-the-moon-letters) | HOB 57 | Enchantment | — |
| [Gollum, Riddle Master](https://scryfall.com/card/hob/70/gollum-riddle-master) | HOB 70 | Legendary Creature — Halfling Horror | — |
| [Rhovanion Rampager](https://scryfall.com/card/hob/82/rhovanion-rampager) | HOB 82 | Creature — Wolf | — |
| [Supper for Spiders](https://scryfall.com/card/hob/86/supper-for-spiders) | HOB 86 | Instant | — |
| [Galion, Elvenking's Butler](https://scryfall.com/card/hob/125/galion-elvenkings-butler) | HOB 125 | Legendary Creature — Elf Advisor | — |
| [Bifur, Melodic Rider](https://scryfall.com/card/hob/147/bifur-melodic-rider) | HOB 147 | Legendary Creature — Dwarf Bard | — |
| [Silvan Reveler](https://scryfall.com/card/hob/163/silvan-reveler) | HOB 163 | Creature — Elf Citizen | — |

### Marvel Super Heroes Commander (MSC): 24 cards

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Heroic Sacrifice](https://scryfall.com/card/msc/18/heroic-sacrifice) | MSC 18 | Instant | — |
| [Helmut Zemo, Mastermind](https://scryfall.com/card/msc/32/helmut-zemo-mastermind) | MSC 32 | Legendary Creature — Human Noble Villain | — |
| [Lockjaw, Slobbering Teleporter](https://scryfall.com/card/msc/36/lockjaw-slobbering-teleporter) | MSC 36 | Legendary Creature — Inhuman Dog Hero | — |
| [Klaw, Master of Sound](https://scryfall.com/card/msc/46/klaw-master-of-sound) | MSC 46 | Legendary Creature — Elemental Rogue Villain | — |
| [Puppet Master, String Puller](https://scryfall.com/card/msc/59/puppet-master-string-puller) | MSC 59 | Legendary Creature — Human Artificer Villain | — |
| [Cosmic Crucible](https://scryfall.com/card/msc/79/cosmic-crucible) | MSC 79 | Enchantment | — |
| [Dragon Man, Reformed Robot](https://scryfall.com/card/msc/82/dragon-man-reformed-robot) | MSC 82 | Legendary Artifact Creature — Dragon Robot | — |
| [First Family](https://scryfall.com/card/msc/83/first-family) | MSC 83 | Instant | — |
| [Hawkeye, Avenging Archer](https://scryfall.com/card/msc/84/hawkeye-avenging-archer) | MSC 84 | Legendary Creature — Human Archer Hero | — |
| [Love on the Battlefield](https://scryfall.com/card/msc/87/love-on-the-battlefield) | MSC 87 | Enchantment | — |
| [Power Pack](https://scryfall.com/card/msc/90/power-pack) | MSC 90 | Legendary Creature — Human Hero | — |
| [Willie Lumpkin, Postman](https://scryfall.com/card/msc/101/willie-lumpkin-postman) | MSC 101 | Legendary Creature — Human Citizen | — |
| [Negative Zone Portal](https://scryfall.com/card/msc/111/negative-zone-portal) | MSC 111 | Artifact | — |
| [Nick Fury, Spymaster](https://scryfall.com/card/msc/603/nick-fury-spymaster) | MSC 603 | Legendary Creature — Human Spy Hero | — |
| [Strategic Intervention](https://scryfall.com/card/msc/609/strategic-intervention) | MSC 609 | Enchantment | — |
| [Impossible Man](https://scryfall.com/card/msc/625/impossible-man) | MSC 625 | Legendary Creature — Alien Shapeshifter | — |
| [Loki, Lord of Misrule](https://scryfall.com/card/msc/628/loki-lord-of-misrule) | MSC 628 | Legendary Creature — God Sorcerer Villain | — |
| [Quantum Reduction](https://scryfall.com/card/msc/635/quantum-reduction) | MSC 635 | Enchantment — Aura | — |
| [Silver Surfer, Cosmic Voyager](https://scryfall.com/card/msc/639/silver-surfer-cosmic-voyager) | MSC 639 | Legendary Creature — Alien Hero | — |
| [Virtual Assistant](https://scryfall.com/card/msc/643/virtual-assistant) | MSC 643 | Artifact Creature — Illusion Advisor | — |
| [Hulkling, Young Avenger](https://scryfall.com/card/msc/689/hulkling-young-avenger) | MSC 689 | Legendary Creature — Kree Skrull Hero | — |
| [Molten Lavamancer](https://scryfall.com/card/msc/699/molten-lavamancer) | MSC 699 | Creature — Elemental Warlock Villain | — |
| [Pick Up the Pace](https://scryfall.com/card/msc/702/pick-up-the-pace) | MSC 702 | Enchantment | — |
| [Whirlwind, Killer Cyclone](https://scryfall.com/card/msc/709/whirlwind-killer-cyclone) | MSC 709 | Legendary Creature — Mutant Villain | — |

### Marvel Super Heroes (MSH): 1 card

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Kid Loki](https://scryfall.com/card/msh/63/kid-loki) | MSH 63 | Legendary Creature — God Hero Villain | — |

### Avatar: The Last Airbender (TLA): 1 card

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Secret of Bloodbending](https://scryfall.com/card/tla/69/secret-of-bloodbending) | TLA 69 | Sorcery — Lesson | — |

### Duskmourn: House of Horror Commander (DSC): 1 card

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Winter, Cynical Opportunist](https://scryfall.com/card/dsc/7/winter-cynical-opportunist) | DSC 7 | Legendary Creature — Human Warlock | — |

### Bloomburrow Commander (BLC): 1 card

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Zinnia, Valley's Voice](https://scryfall.com/card/blc/4/zinnia-valleys-voice) | BLC 4 | Legendary Creature — Bird Bard | — |

### Modern Horizons 3 Commander (M3C): 1 card

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Desert Warfare](https://scryfall.com/card/m3c/64/desert-warfare) | M3C 64 | Enchantment | — |

### Double Masters 2022 (2X2): 1 card

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Cryptic Spires](https://scryfall.com/card/2x2/332/cryptic-spires) | 2X2 332 | Land | [`DeckCreationChoice.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/DeckCreationChoice.patch) deck-building choice marker<br>[`GameImpl.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/GameImpl.patch) asks deck-building choices at game start |

### Conspiracy (CNS): 1 card

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Grenzo's Rebuttal](https://scryfall.com/card/cns/33/grenzos-rebuttal) | CNS 33 | Sorcery | — |

### Dragon's Maze (DGM): 1 card

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Trait Doctoring](https://scryfall.com/card/dgm/18/trait-doctoring) | DGM 18 | Sorcery | [`TextChange.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/TextChange.patch) swaps a word in an ability<br>[`ChangeTextTargetEffect.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/ChangeTextTargetEffect.patch) text-changing effect |

### Eventide (EVE): 1 card

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Glamerdye](https://scryfall.com/card/eve/21/glamerdye) | EVE 21 | Instant | [`TextChange.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/TextChange.patch) swaps a word in an ability<br>[`ChangeTextTargetEffect.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/ChangeTextTargetEffect.patch) text-changing effect |

### Champions of Kamigawa (CHK): 1 card

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Swirl the Mists](https://scryfall.com/card/chk/94/swirl-the-mists) | CHK 94 | Enchantment | [`TextChange.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/TextChange.patch) swaps a word in an ability<br>[`ChangeTextTargetEffect.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/ChangeTextTargetEffect.patch) text-changing effect |

### Fifth Dawn (5DN): 1 card

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Spectral Shift](https://scryfall.com/card/5dn/37/spectral-shift) | 5DN 37 | Instant | [`TextChange.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/TextChange.patch) swaps a word in an ability<br>[`ChangeTextTargetEffect.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/ChangeTextTargetEffect.patch) text-changing effect |

### Onslaught (ONS): 1 card

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Artificial Evolution](https://scryfall.com/card/ons/67/artificial-evolution) | ONS 67 | Instant | [`TextChange.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/TextChange.patch) swaps a word in an ability<br>[`ChangeTextTargetEffect.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/ChangeTextTargetEffect.patch) text-changing effect |

### Judgment (JUD): 1 card

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Shaman's Trance](https://scryfall.com/card/jud/98/shamans-trance) | JUD 98 | Instant | [`OtherGraveyards.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/OtherGraveyards.patch) other graveyards count as yours<br>[`SpellAbility.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/SpellAbility.patch) flashback from them<br>[`PlayFromGraveyardControllerEffect.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/PlayFromGraveyardControllerEffect.patch) Yawgmoth's Will from them |

### Torment (TOR): 1 card

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Alter Reality](https://scryfall.com/card/tor/22/alter-reality) | TOR 22 | Instant | [`TextChange.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/TextChange.patch) swaps a word in an ability<br>[`ChangeTextTargetEffect.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/ChangeTextTargetEffect.patch) text-changing effect |

### Invasion (INV): 1 card

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Crystal Spray](https://scryfall.com/card/inv/50/crystal-spray) | INV 50 | Instant | [`TextChange.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/TextChange.patch) swaps a word in an ability<br>[`ChangeTextTargetEffect.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/ChangeTextTargetEffect.patch) text-changing effect |

### Tempest (TMP): 3 cards

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Ertai's Meddling](https://scryfall.com/card/tmp/61/ertais-meddling) | TMP 61 | Instant | — |
| [Magnetic Web](https://scryfall.com/card/tmp/295/magnetic-web) | TMP 295 | Artifact | — |
| [Whim of Volrath](https://scryfall.com/card/tmp/102/whim-of-volrath) | TMP 102 | Instant | [`TextChange.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/TextChange.patch) swaps a word in an ability<br>[`ChangeTextTargetEffect.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/ChangeTextTargetEffect.patch) text-changing effect |

### Visions (VIS): 1 card

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Ogre Enforcer](https://scryfall.com/card/vis/89/ogre-enforcer) | VIS 89 | Creature — Ogre | — |

### Mirage (MIR): 1 card

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Mind Bend](https://scryfall.com/card/mir/77/mind-bend) | MIR 77 | Instant | [`TextChange.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/TextChange.patch) swaps a word in an ability<br>[`ChangeTextTargetEffect.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/ChangeTextTargetEffect.patch) text-changing effect |

### Alliances (ALL): 4 cards

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Primitive Justice](https://scryfall.com/card/all/77/primitive-justice) | ALL 77 | Sorcery | — |
| [Suffocation](https://scryfall.com/card/all/38/suffocation) | ALL 38 | Instant | — |
| [Taste of Paradise](https://scryfall.com/card/all/100a/taste-of-paradise) | ALL 100a | Sorcery | — |
| [Undergrowth](https://scryfall.com/card/all/102a/undergrowth) | ALL 102a | Instant | — |

### Ice Age (ICE): 6 cards

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Arcum's Whistle](https://scryfall.com/card/ice/311/arcums-whistle) | ICE 311 | Artifact | — |
| [Balduvian Shaman](https://scryfall.com/card/ice/59/balduvian-shaman) | ICE 59 | Creature — Human Cleric Shaman | [`TextChange.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/TextChange.patch) swaps a word in an ability<br>[`ChangeTextTargetEffect.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/ChangeTextTargetEffect.patch) text-changing effect |
| [Barbarian Guides](https://scryfall.com/card/ice/174/barbarian-guides) | ICE 174 | Creature — Human Barbarian | — |
| [Chromatic Armor](https://scryfall.com/card/ice/283/chromatic-armor) | ICE 283 | Enchantment — Aura | — |
| [Ghostly Flame](https://scryfall.com/card/ice/292/ghostly-flame) | ICE 292 | Enchantment | [`ColorlessDamageSources.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/ColorlessDamageSources.patch) colorless damage marker<br>[`PermanentImpl.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/PermanentImpl.patch) protection check<br>[`PlayerImpl.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/PlayerImpl.patch) protection check |
| [Winter's Chill](https://scryfall.com/card/ice/107/winters-chill) | ICE 107 | Instant | — |

### The Dark (DRK): 3 cards

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Frankenstein's Monster](https://scryfall.com/card/drk/45/frankensteins-monster) | DRK 45 | Creature — Zombie | — |
| [Reflecting Mirror](https://scryfall.com/card/drk/106/reflecting-mirror) | DRK 106 | Artifact | — |
| [Whippoorwill](https://scryfall.com/card/drk/91/whippoorwill) | DRK 91 | Creature — Bird | [`GameEvent.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/GameEvent.patch) redirect event<br>[`RedirectionEffect.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/RedirectionEffect.patch) fires redirect event |

### Legends (LEG): 5 cards

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Backdraft](https://scryfall.com/card/leg/132/backdraft) | LEG 132 | Instant | — |
| [Equinox](https://scryfall.com/card/leg/13/equinox) | LEG 13 | Enchantment — Aura | — |
| [North Star](https://scryfall.com/card/leg/288/north-star) | LEG 288 | Artifact | — |
| [Quarum Trench Gnomes](https://scryfall.com/card/leg/162/quarum-trench-gnomes) | LEG 162 | Creature — Gnome | — |
| [Silhouette](https://scryfall.com/card/leg/77/silhouette) | LEG 77 | Instant | — |

### Limited Edition Alpha (LEA): 3 cards

| Card | Printing | Type | Engine patch |
| --- | --- | --- | --- |
| [Illusionary Mask](https://scryfall.com/card/lea/249/illusionary-mask) | LEA 249 | Artifact | — |
| [Magical Hack](https://scryfall.com/card/lea/63/magical-hack) | LEA 63 | Instant | [`TextChange.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/TextChange.patch) swaps a word in an ability<br>[`ChangeTextTargetEffect.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/ChangeTextTargetEffect.patch) text-changing effect |
| [Sleight of Mind](https://scryfall.com/card/lea/78/sleight-of-mind) | LEA 78 | Instant | [`TextChange.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/TextChange.patch) swaps a word in an ability<br>[`ChangeTextTargetEffect.patch`](https://github.com/estes-sj/xmage-prism/blob/master/patches/ChangeTextTargetEffect.patch) text-changing effect |

## Set progress

Work goes from the newest set back. **Missing** counts the printed, Commander-legal cards that neither
upstream XMage master nor a Prism bundle implements. Un-sets, tokens, playtest cards and digital-only
cards are left out. Refresh the counts with
`python3 .agents/skills/xmage-card/scripts/coverage.py` (add `--names` for the card names), then
keep the **Status** column by hand. A finished set shows `0 (X of Y added)`: Prism added X of its Y
cards, and upstream XMage has the rest.

Nauctis: The Sunken Realm (NAU, NAC) is still in preview and releases on 2027-02-05. Upstream adds
those cards during previews, so wait for release before starting it.

| Set | Code | Released | Missing | Status |
| --- | --- | --- | --- | --- |
| Star Trek | TRK | 2026-11-13 | 0 (63 of 311 added) | Done |
| Star Trek Commander | TRC | 2026-11-13 | 0 (39 of 336 added) | Done |
| Mystery Booster Commander Edition | MBC | 2026-10-19 | 0 (21 of 70 added) | Done |
| Reality Fracture | FRA | 2026-10-02 | 0 (4 of 285 added) | Done |
| Reality Fracture Promos | PFRA | 2026-10-02 | 0 (3 of 90 added) | Done |
| The Hobbit | HOB | 2026-08-14 | 0 (9 of 193 added) | Done |
| Marvel Super Heroes Commander | MSC | 2026-06-26 | 0 (24 of 616 added) | Done |
| Marvel Super Heroes | MSH | 2026-06-26 | 0 (1 of 281 added) | Done |
| MagicFest 2026 | PF26 | 2026-01-01 | 0 (1 of 16 added) | Done |
| Avatar: The Last Airbender | TLA | 2025-11-21 | 0 (1 of 286 added) | Done |
| Avatar: The Last Airbender Promos | PTLA | 2025-11-21 | 0 (1 of 80 added) | Done |
| Duskmourn: House of Horror Commander | DSC | 2024-09-27 | 0 (1 of 306 added) | Done |
| Bloomburrow Commander | BLC | 2024-08-02 | 0 (1 of 312 added) | Done |
| Modern Horizons 3 Commander | M3C | 2024-06-14 | 0 (1 of 320 added) | Done |
| Double Masters 2022 | 2X2 | 2022-07-08 | 0 (1 of 332 added) | Done |
| The List | PLST | 2020-09-26 | 6 of 5307 | Blocked: Exchange of Words, Space Beleren (Unfinity card); Hymn of the Wilds, Iterative Analysis (conspiracy); Regicide (draft card); Spy Kit (all-names card) |
| Secret Lair Drop | SLD | 2019-12-02 | 0 (2 of 1780 added) | Done |
| Conspiracy: Take the Crown | CN2 | 2016-08-26 | 25 of 221 | Blocked: 12 conspiracies; 12 draft cards; Spy Kit (all-names card) |
| Conspiracy | CNS | 2014-06-06 | 18 of 210 | Blocked: 13 conspiracies; 5 draft cards |
| Dragon's Maze | DGM | 2013-05-03 | 0 (1 of 156 added) | Done |
| Eventide | EVE | 2008-07-25 | 0 (1 of 180 added) | Done |
| Tenth Edition | 10E | 2007-07-13 | 0 (1 of 368 added) | Done |
| Ninth Edition | 9ED | 2005-07-29 | 0 (1 of 344 added) | Done |
| Champions of Kamigawa | CHK | 2004-10-01 | 0 (1 of 291 added) | Done |
| Fifth Dawn | 5DN | 2004-06-04 | 0 (1 of 165 added) | Done |
| Eighth Edition | 8ED | 2003-07-28 | 0 (1 of 342 added) | Done |
| Onslaught | ONS | 2002-10-07 | 0 (1 of 335 added) | Done |
| Judgment | JUD | 2002-05-27 | 0 (1 of 143 added) | Done |
| Torment | TOR | 2002-02-04 | 0 (1 of 143 added) | Done |
| Invasion | INV | 2000-10-02 | 0 (1 of 335 added) | Done |
| Tempest | TMP | 1997-10-14 | 0 (3 of 335 added) | Done |
| Fifth Edition | 5ED | 1997-03-24 | 0 (2 of 434 added) | Done |
| Visions | VIS | 1997-02-03 | 0 (1 of 167 added) | Done |
| Mirage | MIR | 1996-10-08 | 0 (1 of 335 added) | Done |
| Alliances | ALL | 1996-06-10 | 0 (4 of 144 added) | Done |
| Homelands | HML | 1995-10-01 | 1 of 115 | Blocked: Timmerian Fiends (ante card) |
| Ice Age | ICE | 1995-06-03 | 1 of 373 | Blocked: Amulet of Quoz (ante card) |
| Fourth Edition Foreign Black Border | 4BB | 1995-04-01 | 0 (2 of 368 added) | Done |
| Fourth Edition | 4ED | 1995-04-01 | 0 (2 of 368 added) | Done |
| The Dark | DRK | 1994-08-01 | 0 (3 of 119 added) | Done |
| Summer Magic / Edgar | SUM | 1994-06-21 | 3 of 296 | Blocked: 3 ante cards |
| Legends | LEG | 1994-06-01 | 1 of 310 | Blocked: Falling Star (dexterity card) |
| Foreign Black Border | FBB | 1994-04-11 | 3 of 296 | Blocked: 3 ante cards |
| Revised Edition | 3ED | 1994-04-11 | 3 of 296 | Blocked: 3 ante cards |
| Arabian Nights | ARN | 1993-12-17 | 1 of 78 | Blocked: Shahrazad (subgame card) |
| Unlimited Edition | 2ED | 1993-12-01 | 3 of 292 | Blocked: 3 ante cards |
| Limited Edition Beta | LEB | 1993-10-04 | 3 of 292 | Blocked: 3 ante cards |
| Limited Edition Alpha | LEA | 1993-08-05 | 3 of 290 | Blocked: 3 ante cards |

## Request a card

Import a deck and select **Request card** for a missing card, or choose
**Send feedback → Card** in the lobby. Check the exact name before sending.

## How Bounty gets added

A maintainer invokes `$xmage-card H.M.S. Bounty, Unlikely Timeship` from the Prism
checkout. The skill checks for duplicates, reviews the release notes, finds similar
abilities in XMage and prepares a Java implementation with regression tests.
Running it again finds the existing bundle in `patches/cards/hms-bounty-unlikely-timeship/`.

Bounty can find a Whale when it enters. At eight charge counters it becomes a
3/4 flyer. Hitting a player draws a card. With a Whale in play you also get an
extra turn if you haven't begun one this game. A skipped extra turn doesn't count.

A maintainer reviews the bundle before release. When upstream supports the same
printing and passes the gameplay and deck import tests, Prism retires the local
implementation and removes the badge. Your saved deck keeps the same card.
