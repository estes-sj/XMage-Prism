import { create } from 'zustand'
import type { SavedDeck } from '../protocol/dto'
import type { FocusPick } from './boardFocus'

/** Which player's zone is open in a viewer. */
export interface ZoneView {
  playerId: string
  zone: 'graveyard' | 'sideboard' | 'exile' | 'command' | 'revealed' | 'lookedAt' | 'exileZone'
  /** the name of a revealed set, a looked-at set or a named exile zone */
  name?: string
}

/** What the hand's filters keep bright; the other cards are greyed out. */
export interface HandFilter {
  playable: boolean
  types: string[]
  text: string
}

interface UiStore {
  handFilter: HandFilter
  handWindow: boolean
  /** the Peek and open hand view: the whole hand is up, and how far it and the action bar rose (px) */
  handOpen: boolean
  handLift: number
  setHandFilter: (patch: Partial<HandFilter>) => void
  setHandWindow: (open: boolean) => void
  zone: ZoneView | null
  settingsOpen: boolean
  deckEditorOpen: boolean
  /** the saved deck the editor opens on, else it opens on the lobby's deck */
  editing: SavedDeck | null
  helpOpen: boolean
  /** the player holds priority: the engine does not pass for them until they let go */
  holdPriority: boolean
  aboutOpen: boolean
  feedbackOpen: boolean
  logTab: 'log' | 'chat' | 'commander' | 'rules'
  /** the game whose result dialog was put away to look at the table */
  resultHiddenFor: string | null
  openZone: (zone: ZoneView | null) => void
  setSettingsOpen: (open: boolean) => void
  setDeckEditorOpen: (open: boolean) => void
  editDeck: (deck: SavedDeck) => void
  setHelpOpen: (open: boolean) => void
  setHoldPriority: (hold: boolean) => void
  setAboutOpen: (open: boolean) => void
  setFeedbackOpen: (open: boolean) => void
  setLogTab: (tab: 'log' | 'chat' | 'commander' | 'rules') => void
  setResultHiddenFor: (gameId: string | null) => void
  /** names of players whose shared hand this player stopped looking at */
  hiddenHands: string[]
  setHandHidden: (name: string, hidden: boolean) => void
  /** the log and chat take the whole side column, the card viewer and the stack put away */
  logExpanded: boolean
  setLogExpanded: (open: boolean) => void
  /** the board picked for the Focus layout, for the rest of its turn */
  focusPick: FocusPick | null
  /** the board the Focus layout showed last, where it stays when nothing says otherwise */
  focusLast: string | null
  setFocusPick: (pick: FocusPick | null) => void
  /** the first-time setup is open: after the first sign-in, or from Settings */
  setupOpen: boolean
  setSetupOpen: (open: boolean) => void
  /** the stack entry under the pointer: its arrows and targets light up */
  hoverStack: string | null
  /** the creature last clicked or dragged while declaring attackers, and the player it was dropped on */
  attackPick: { attacker: string; defender: string | null } | null
}

export const useUi = create<UiStore>((set) => ({
  handFilter: { playable: false, types: [], text: '' },
  handWindow: false,
  handOpen: false,
  handLift: 0,
  setHandFilter: (patch) => set((s) => ({ handFilter: { ...s.handFilter, ...patch } })),
  setHandWindow: (handWindow) => set({ handWindow }),
  zone: null,
  settingsOpen: false,
  deckEditorOpen: false,
  editing: null,
  helpOpen: false,
  holdPriority: false,
  aboutOpen: false,
  feedbackOpen: false,
  logTab: 'log',
  resultHiddenFor: null,
  setResultHiddenFor: (resultHiddenFor) => set({ resultHiddenFor }),
  openZone: (zone) => set({ zone }),
  setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
  setDeckEditorOpen: (deckEditorOpen) => set({ deckEditorOpen, editing: null }),
  editDeck: (editing) => set({ deckEditorOpen: true, editing }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setHoldPriority: (holdPriority) => set({ holdPriority }),
  setAboutOpen: (aboutOpen) => set({ aboutOpen }),
  setFeedbackOpen: (feedbackOpen) => set({ feedbackOpen }),
  setLogTab: (logTab) => set({ logTab }),
  logExpanded: false,
  focusPick: null,
  focusLast: null,
  setFocusPick: (focusPick) => set({ focusPick }),
  setupOpen: false,
  hoverStack: null,
  attackPick: null,
  setSetupOpen: (setupOpen) => set({ setupOpen }),
  setLogExpanded: (logExpanded) => set({ logExpanded }),
  hiddenHands: [],
  setHandHidden: (name, hidden) => set((s) => ({ hiddenHands: hidden ? [...new Set([...s.hiddenHands, name])] : s.hiddenHands.filter((n) => n !== name) })),
}))
