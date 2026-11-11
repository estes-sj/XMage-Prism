/* eslint-disable */

export interface AbilityOption {
    id: string;
    text: string;
}

export interface Card {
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
}

export interface DeckPreview {
    main: DeckEntry[];
    sideboard: DeckEntry[];
    errors: string[];
    validationErrors: string[];
    valid: boolean;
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
}

export interface GameEnd {
    gameInfo: string;
    matchInfo: string;
    additionalInfo: string;
    won: boolean;
    wins: number;
    loses: number;
    winsNeeded: number;
}

export interface GameEvent {
    game: Game;
    message: string;
    flag: boolean;
    targets: string[];
    cards: Card[];
    min: number;
    max: number;
    options: { [index: string]: string };
    choice: Choice;
    abilities: AbilityOption[];
    amountLabels: string[];
    specialButton: string;
}

export interface ManaPool {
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
}

export interface Player {
    id: string;
    name: string;
    you: boolean;
    human: boolean;
    life: number;
    libraryCount: number;
    handCount: number;
    active: boolean;
    hasPriority: boolean;
    left: boolean;
    monarch: boolean;
    initiative: boolean;
    wins: number;
    winsNeeded: number;
    counters: Counter[];
    mana: ManaPool;
    battlefield: Card[];
    graveyard: Card[];
    exile: Card[];
    command: Card[];
}

export interface Seat {
    playerId: string;
    name: string;
    playerType: string;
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
}

export interface TableEvent {
    roomId: string;
    tableId: string;
    parentTableId: string;
    gameId: string;
    playerId: string;
    flag: boolean;
}
