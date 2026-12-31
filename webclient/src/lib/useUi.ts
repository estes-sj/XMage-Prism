import { create } from 'zustand'
import type { SavedDeck } from '../protocol/dto'
import type { FocusPick } from './boardFocus'

/** Which player's zone is open in a viewer. */
export interface ZoneView {
  playerId: string
  zone: 'library' | 'graveyard' | 'sideboard' | 'exile' | 'command' | 'hand' | 'revealed' | 'lookedAt' | 'exileZone' | 'deck' | 'mana'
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
  /** 0 closed; each opening counts up, so opening it again brings a folded window back */
  handWindow: number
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
  inboxOpen: boolean
  /** the window where the people who run the server answer feedback */
  answersOpen: boolean
  logTab: 'log' | 'chat' | 'commander' | 'rules'
  /** the game whose result dialog was put away to look at the table */
  resultHiddenFor: string | null
  /** the game whose result was asked for while its last effects played: its ending starts at the card */
  resultNowFor: string | null
  /** a quick start asked for from another page: a table for a friend, or a computer now */
  playAsk: 'friend' | 'computer' | null
  /** games finished this session whose replay was not looked at yet: a count on the lobby's Replays */
  newReplays: number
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
  /** the step the setup starts on; null for the first */
  setupAt: string | null
  setSetupOpen: (open: boolean) => void
  /** the stack entry under the pointer: its arrows and targets light up */
  hoverStack: string | null
  /** the creature last clicked or dragged while declaring attackers, and the player it was dropped on */
  attackPick: { attacker: string; defender: string | null } | null
  /** the high-detail 3D table keeps the player panels folded away: the one that is open, or all */
  panel3d: string | null
  /** a shift-clicked pile: its other attackers, declared one per prompt, and the defender picked for the first */
  attackQueue: { ids: string[]; defender: string | null } | null
  /** creatures gathered with Ctrl and a click while declaring, to drag onto a player together */
  attackGroup: string[]
  /** All on the stack: pass priority until the stack is down to this size, through new triggers. Null when not running */
  resolveUntil: number | null
  /** how many target prompts in a row the next picked target answers, a number or every one until the stack is empty */
  repeatCount: number | 'all'
  /** a target answering the same prompt again: the prompt's text, the target, how many answers are left */
  repeatTarget: RepeatTarget | null
  /** why a repeat target stopped, shown until the next answer */
  repeatStopped: string | null
  /** ends All and any repeat target */
  stopChain: () => void
}

export interface RepeatTarget {
  message: string
  /** the trigger it answers, see triggerKey */
  trigger: string
  id: string
  name: string
  left: number | 'all'
}

export const useUi = create<UiStore>((set) => ({
  resolveUntil: null,
  repeatCount: 1,
  repeatTarget: null,
  repeatStopped: null,
  stopChain: () => set({ resolveUntil: null, repeatTarget: null, repeatStopped: null }),
  handFilter: { playable: false, types: [], text: '' },
  handWindow: 0,
  handOpen: false,
  handLift: 0,
  setHandFilter: (patch) => set((s) => ({ handFilter: { ...s.handFilter, ...patch } })),
  setHandWindow: (open) => set((s) => ({ handWindow: open ? s.handWindow + 1 : 0 })),
  zone: null,
  settingsOpen: false,
  deckEditorOpen: false,
  editing: null,
  helpOpen: false,
  holdPriority: false,
  aboutOpen: false,
  feedbackOpen: false,
  inboxOpen: false,
  answersOpen: false,
  logTab: 'log',
  resultHiddenFor: null,
  resultNowFor: null,
  newReplays: 0,
  playAsk: null,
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
  setupAt: null,
  hoverStack: null,
  attackPick: null,
  panel3d: null,
  attackQueue: null,
  attackGroup: [],
  setSetupOpen: (setupOpen) => set({ setupOpen }),
  setLogExpanded: (logExpanded) => set({ logExpanded }),
  hiddenHands: [],
  setHandHidden: (name, hidden) => set((s) => ({ hiddenHands: hidden ? [...new Set([...s.hiddenHands, name])] : s.hiddenHands.filter((n) => n !== name) })),
}))
