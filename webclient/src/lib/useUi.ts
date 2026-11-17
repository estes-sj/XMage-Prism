import { create } from 'zustand'

/** Which player's zone is open in a viewer. */
export interface ZoneView {
  playerId: string
  zone: 'graveyard' | 'exile' | 'command' | 'revealed' | 'lookedAt' | 'exileZone'
  /** the name of a revealed set, a looked-at set or a named exile zone */
  name?: string
}

interface UiStore {
  zone: ZoneView | null
  settingsOpen: boolean
  deckEditorOpen: boolean
  helpOpen: boolean
  logTab: 'log' | 'chat'
  openZone: (zone: ZoneView | null) => void
  setSettingsOpen: (open: boolean) => void
  setDeckEditorOpen: (open: boolean) => void
  setHelpOpen: (open: boolean) => void
  setLogTab: (tab: 'log' | 'chat') => void
}

export const useUi = create<UiStore>((set) => ({
  zone: null,
  settingsOpen: false,
  deckEditorOpen: false,
  helpOpen: false,
  logTab: 'log',
  openZone: (zone) => set({ zone }),
  setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
  setDeckEditorOpen: (deckEditorOpen) => set({ deckEditorOpen }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setLogTab: (logTab) => set({ logTab }),
}))
