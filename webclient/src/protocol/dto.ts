/* eslint-disable */

export interface AbilityOption {
    id: string;
    text: string;
}

export interface Card {
    prismImplemented?: boolean;
    id: string;
    name: string;
    setCode: string;
    number: string;
    manaCost: string;
    manaValue: number;
    types: string[];
    subtypes: string[];
    supertypes: string[];
    colors: string[];
    rules: string[];
    power: string;
    toughness: string;
    loyalty: string;
    defense: string;
    faceDown: boolean;
    token: boolean;
    ability: boolean;
    commander: boolean;
    commanderInfo: CommanderInfo;
    playable: boolean;
    canAttack: boolean;
    canBlock: boolean;
    zone: string;
    counters: Counter[];
    permanent: PermanentState;
    targets: string[];
    abilityId: string;
    abilityRule: string;
    imageFileName: string;
    imageNumber: number;
    source: Card;
    /** a modal double-faced card played or cast as its second face */
    backFace?: boolean;
    /** a transforming or modal double-faced card: it has a picture of each face */
    twoFaced?: boolean;
}

export interface CardGroup {
    name: string;
    cards: Card[];
}

export interface CardQuery {
    text: string;
    inNames: boolean;
    inTypes: boolean;
    inRules: boolean;
    colors: string;
    types: string[];
    rarities: string[];
    sets: string[];
    manaValueMin: number;
    manaValueMax: number;
    unique: boolean;
    prismOnly?: boolean;
    offset: number;
    limit: number;
    /** names of commanders: only cards within their color identity; may be missing */
    fits?: string[];
}

export interface CardResult {
    prismImplemented?: boolean;
    name: string;
    setCode: string;
    number: string;
    manaCost: string;
    manaValue: number;
    types: string[];
    subtypes: string[];
    supertypes: string[];
    colors: string;
    rarity: string;
    power: string;
    toughness: string;
    loyalty: string;
    rules: string[];
    /** how many printings of this name the card database holds, more than 1 shows the print picker */
    prints?: number;
}

export interface CardSearchResult {
    cards: CardResult[];
    more: boolean;
}

export interface Chat {
    username: string;
    time: number;
    message: string;
    color: string;
    messageType: string;
    turnInfo: string;
}

export interface Choice {
    message: string;
    subMessage: string;
    required: boolean;
    options: { [index: string]: string };
}

export interface CombatGroup {
    defenderId: string;
    defenderName: string;
    blocked: boolean;
    attackers: string[];
    blockers: string[];
}

export interface CommanderInfo {
    castCount: number;
    tax: number;
    damage: { [index: string]: number };
}

export interface Counter {
    name: string;
    count: number;
}

export interface DeckEntry {
    name: string;
    setCode: string;
    number: string;
    count: number;
    card: CardResult;
}

export interface DeckPreview {
    main: DeckEntry[];
    sideboard: DeckEntry[];
    errors: string[];
    validationErrors: string[];
    valid: boolean;
    /** lines whose card is not in this XMage version */
    missing?: Missing[];
    /** the token art chosen in the deck editor, from the deck's TOKEN: lines */
    tokens?: TokenPrint[];
    /** the cards kept beside the deck, from its MAYBE: lines */
    maybe?: DeckEntry[];
}

/** One printing of a token, as XMage's token list has it: the image is the set's `imageNumber`th token of that name. */
export interface TokenPrint {
    name: string;
    setCode: string;
    imageNumber: number;
    /** in a printing list, that printing's power/toughness ("3/3", null for a noncreature); on a deck, the tokens of that name the choice is for (null: all) */
    pt?: string | null;
}

/** A token picture a player uploaded; decks pick it as the set CUSTOM with `id` as the image number. */
export interface TokenArt {
    id: number;
    name: string;
    created: number;
}

export interface Missing {
    name: string;
    line: number;
    count: number;
}

export interface ScryfallCard {
    oracleId?: string;
    printing?: string;
    name: string;
    manaCost: string;
    typeLine: string;
    oracleText: string;
    image: string;
    uri: string;
}

export interface CardSuggestion {
    card: ScryfallCard | null;
    suggestions: CardResult[];
    misspelled: boolean;
    note: string;
}

export interface DeckRequest {
    tableId: string;
    parentTableId: string;
    time: number;
    construct: boolean;
    name: string;
    main: DeckEntry[];
    sideboard: DeckEntry[];
}

export interface FinishedMatch {
    id: string;
    tableId: string;
    name: string;
    gameType: string;
    deckType: string;
    players: string;
    result: string;
    started: number;
    ended: number;
    games: string[];
    replayAvailable: boolean;
    tournament: boolean;
    rated: boolean;
    /** the turn the last game reached, 0 when unknown */
    turns?: number;
    /** each player's commander, by player name */
    commanders?: { [index: string]: string } | null;
}

/** A saved game as a line: how many states it has, the first state of every step, and its big moments. */
export interface ReplayTimeline {
    size: number;
    steps: ReplayStep[];
    moments: ReplayMoment[];
}

/** The first state of a step; player is whose turn it is. */
export interface ReplayStep {
    index: number;
    turn: number;
    step: string;
    player: string;
}

/** kind is hit, out, wipe or commander. */
export interface ReplayMoment {
    index: number;
    turn: number;
    kind: string;
    text: string;
}

/** A finished game on a player's own record. */
export interface PlayedGame {
    gameId: string;
    at: number;
    result: 'won' | 'lost' | 'draw';
    gameType: string;
    deck: string;
    colors: string;
    opponents: Opponent[];
    turns: number;
    hit: number;
    how: string;
}

export interface Opponent {
    name: string;
    human: boolean;
}

/** A ready-made deck players may pick: a Commander deck, or with bracket 0 a 60 card deck and the card that stands for it. */
export interface Precon {
    name: string;
    commander: string;
    colors: string;
    bracket: number;
}

/** How a seat looks to everyone at the table: ids from SLEEVES and MATS in lib/looks.ts. */
export interface SeatLook {
    sleeve: string;
    mat: string;
    frame?: string;
}

export interface Game {
    turn: number;
    phase: string;
    step: string;
    activePlayerId: string;
    priorityPlayerName: string;
    myPlayerId: string;
    players: Player[];
    hand: Card[];
    stack: Card[];
    combat: CombatGroup[];
    revealed: CardGroup[];
    lookedAt: CardGroup[];
    /** companions still outside the game, by owner */
    companions?: CardGroup[];
    /** ids of everything this player can use now; a looked-at card (Realmwalker) comes without the question that lets it be played */
    playable?: string[];
    exileZones: CardGroup[];
    otherHands: CardGroup[];
    /** set by the gateway once a card has made it day or night */
    dayNight?: 'day' | 'night' | null;
}

export interface GameEnd {
    gameInfo: string;
    matchInfo: string;
    additionalInfo: string;
    won: boolean;
    wins: number;
    loses: number;
    winsNeeded: number;
    players: Player[];
}

export interface GameEvent {
    game: Game;
    message: string;
    flag: boolean;
    targets: string[];
    cards: Card[];
    cards2: Card[];
    min: number;
    max: number;
    options: { [index: string]: string };
    choice: Choice;
    abilities: AbilityOption[];
    amountLabels: string[];
    specialButton: string;
}

export interface GenOptions {
    colors: string;
    format: string;
    size: number;
    singleton: boolean;
    artifacts: boolean;
    nonBasicLands: boolean;
    colorless: boolean;
    commander: boolean;
    customDistribution: boolean;
    creaturePercent: number;
    nonCreaturePercent: number;
    landPercent: number;
    curve: string;
}

export interface GeneratedDeck {
    main: DeckEntry[];
    sideboard: DeckEntry[];
    notes: string[];
}

/**
 * The Commander bracket a card list shows: 2 for 1-2, 3, or 4 for 4-5, and the cards that set it.
 */
export interface Bracket {
    bracket: number;
    why: string;
    gameChangers: string[];
    landDenial: string[];
    extraTurns: string[];
}

/**
 * A computer's deck made ahead, to look at: a precon or a tuned deck, its text to send back with the table, and its bracket.
 */
export interface BotDeck {
    name: string;
    text: string;
    bracket: Bracket;
    main: DeckEntry[];
    sideboard: DeckEntry[];
}

export interface Legality {
    deckType: string;
    valid: boolean;
    errors: string[];
}

export interface ManaPool {
    white: number;
    blue: number;
    black: number;
    red: number;
    green: number;
    colorless: number;
    /** the parts of the totals that can only pay for some things, with the rule saying what */
    restricted?: RestrictedMana[];
}

export interface RestrictedMana {
    text: string;
    white: number;
    blue: number;
    black: number;
    red: number;
    green: number;
    colorless: number;
}

export interface PermanentState {
    tapped: boolean;
    damage: number;
    summoningSick: boolean;
    phasedIn: boolean;
    copy: boolean;
    flipped: boolean;
    transformed: boolean;
    controller: string;
    attachments: string[];
    attachedTo: string;
    /** indexes into the card's rules of abilities the printed card does not have */
    gainedRules?: number[];
    /** printed abilities the permanent has lost */
    lostRules?: string[];
    /** what the permanent can't do because of another card or a temporary effect, with the source's name */
    restrictions?: string[];
    /** what each effect adds to or takes from the power and toughness, with the card it comes from */
    ptChanges?: PtChange[];
    /** the printed power and toughness, null when there is nothing to compare against (face down, a copy) */
    printedPower?: string | null;
    printedToughness?: string | null;
    /** the owner's name when another player controls the permanent */
    owner?: string | null;
    /** each text change on the permanent (Sleight of Mind): Text changed: "white" is now "black". */
    textChanges?: string[];
}

export interface PtChange {
    source: string;
    label: string;
    power: number;
    toughness: number;
    thisTurn: boolean;
}

export interface Player {
    id: string;
    name: string;
    you: boolean;
    human: boolean;
    life: number;
    libraryCount: number;
    /** the top card of the library while it is played revealed (Oracle of Mul Daya) */
    topCard?: Card | null;
    handCount: number;
    active: boolean;
    hasPriority: boolean;
    left: boolean;
    monarch: boolean;
    initiative: boolean;
    wins: number;
    winsNeeded: number;
    timeLeftSeconds: number;
    timerActive: boolean;
    designations: string[];
    counters: Counter[];
    mana: ManaPool;
    battlefield: Card[];
    graveyard: Card[];
    exile: Card[];
    command: Card[];
    statesSaved: number;
    sideboard: Card[];
    /** the skip the player has switched on, as a PlayerAction name */
    passed?: string | null;
}

export interface RequestButton {
    text: string;
    action: string;
}

export interface RoomUser {
    name: string;
    flag: string;
    matchHistory: string;
    matchQuitRatio: number;
    infoGames: string;
    infoPing: string;
    generalRating: number;
    constructedRating: number;
    limitedRating: number;
    idleSecs: number;
}

export interface SavedDeck {
    name: string;
    text: string;
    cards: number;
    updated: number;
}

/**
 * A saved game setup against the computer: `data` is the page's own JSON for it.
 */
export interface Preset {
    name: string;
    data: string;
    updated: number;
}

export interface Seat {
    playerId: string;
    name: string;
    playerType: string;
}

export interface SetInfo {
    code: string;
    name: string;
    type: string;
    block: string;
    released: string;
}

export interface Settings {
    autoPayMana: boolean;
    autoPayOnlyWhenOneChoice: boolean;
    passAfterCast: boolean;
    passAfterActivation: boolean;
    autoOrderTriggers: boolean;
    autoTargetLevel: number;
    confirmEmptyManaPool: boolean;
    useFirstManaAbility: boolean;
    allowRequestShowHand: boolean;
    stops: Stops;
}

export interface StepStops {
    upkeep: boolean;
    draw: boolean;
    main1: boolean;
    beforeCombat: boolean;
    endOfCombat: boolean;
    main2: boolean;
    endOfTurn: boolean;
}

export interface Stops {
    yourTurn: StepStops;
    opponentTurn: StepStops;
    declareAttackers: boolean;
    blockersWithAnyPermanents: boolean;
    blockersWithZeroPermanents: boolean;
    allMainPhases: boolean;
    allEndPhases: boolean;
    newStackObjects: boolean;
}

export interface Table {
    id: string;
    name: string;
    owner: string;
    owned: boolean;
    gameType: string;
    deckType: string;
    state: string;
    seatsInfo: string;
    tournament: boolean;
    passworded: boolean;
    created: number;
    seats: Seat[];
    skillLevel: string;
    rated: boolean;
    spectatorsAllowed: boolean;
    limited: boolean;
    quitRatio: string;
    minimumRating: string;
    /** the brackets a Commander table allows (2 for 1-2, 3, 4 for 4-5), null for any */
    brackets?: number[] | null;
    /** its maker's commander, for the picture; null when it has none or was not made here */
    commander?: string | null;
    /** the turn its game is on, 0 before it starts */
    turn?: number;
}

/** A registered player's friends, and the names that wait for an answer. */
export interface Friends {
    friends: string[];
    asks: string[];
}

export interface TableEvent {
    roomId: string;
    tableId: string;
    parentTableId: string;
    gameId: string;
    playerId: string;
    flag: boolean;
}

export interface Toy {
    id: string;
    kind: string;
    on: string;
    x: number;
    z: number;
    sides: number;
    value: number;
    text: string;
    owner: string;
    rolls: number;
}

export interface Toys {
    gameId: string;
    toys: Toy[];
}

export interface UserRequest {
    title: string;
    message: string;
    relatedUserId: string;
    relatedUserName: string;
    gameId: string;
    tableId: string;
    roomId: string;
    buttons: RequestButton[];
}
