import type { Settings } from '../protocol/messages'
import { choose } from './ask'
import { TOUCH } from './touch'
import { DEFAULT_ENGINE, DEFAULT_UI, useSettings, type UiSettings } from './useSettings'
import { useUi } from './useUi'

/**
 * The settings of a registered player, kept in the account so they are the same in every browser. The browser's own copy
 * stays, for guests and for the time before the sign-in. `ui` and `engine` are shared by every device; the layout, the graphics and the
 * sound are kept once for touch screens and once for computers with a mouse.
 */
export type Saved = Partial<Record<'ui' | 'engine' | 'touch' | 'mouse', Record<string, unknown>>>
type Part = keyof Saved

const PER_DEVICE: (keyof UiSettings)[] = [
  'battlefieldScale', 'boardSplit', 'handScale', 'handView', 'rowSharing', 'boardRows', 'artifactRow', 'cardLook', 'boardLayout', 'view', 'logFolded', 'roomLogFolded', 'textSize',
  // what a phone can draw says nothing about a computer
  'highDetail', 'detailAsked', 'showFps', 'cardTint', 'cameraLock', 'roomFollows', 'roomLife',
  'sound', 'volume', 'sfxVolume', 'uiVolume', 'voiceVolume', 'musicInLobby', 'roomSongs', 'musicVolume', 'roomVolume', 'vibrate',
]
/** the browser asks for this permission itself, so it cannot come from elsewhere */
const HERE_ONLY: (keyof UiSettings)[] = ['notify']
const DEVICE: Part = TOUCH ? 'touch' : 'mouse'

const DONE_KEY = 'xmage.setupDone'
const SYNCED_KEY = 'xmage.accountSettings'
const WAIT_MS = 1000

export const setupDone = () => {
  try {
    return localStorage.getItem(DONE_KEY) === '1'
  } catch {
    return true
  }
}

/** The first-time setup is over in this browser: from now its settings are worth keeping. */
export function finishSetup() {
  try {
    localStorage.setItem(DONE_KEY, '1')
  } catch {
    // storage blocked, the setup asks again next time
  }
  later()
}

/** These settings as the account keeps them. */
export function toSaved(ui: UiSettings, engine: Settings): Saved {
  const shared: Record<string, unknown> = {}
  const device: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(ui) as [keyof UiSettings, unknown][]) {
    if (!HERE_ONLY.includes(k)) (PER_DEVICE.includes(k) ? device : shared)[k] = v
  }
  return { ui: shared, engine: { ...engine }, [DEVICE]: device }
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** The values of `now` that `then` has not, or has otherwise; with `known`, only of settings `then` has at all. */
export function changed(now: Saved, then: Saved, known = false): Saved {
  const out: Saved = {}
  for (const part of Object.keys(now) as Part[]) {
    const old = then[part] ?? {}
    const diff = Object.entries(now[part]!).filter(([k, v]) => (k in old ? !same(v, old[k]) : !known))
    if (diff.length) out[part] = Object.fromEntries(diff)
  }
  return out
}

const over = (base: Saved, top: Saved): Saved => {
  const out: Saved = { ...base }
  for (const part of Object.keys(top) as Part[]) out[part] = { ...base[part], ...top[part] }
  return out
}

const none = (s: Saved) => !Object.keys(s).length

/** The saved values this page knows, of the right kind. */
const fitting = <T extends object>(values: Record<string, unknown> | undefined, like: T): Partial<T> =>
  Object.fromEntries(
    Object.entries(values ?? {}).filter(([k, v]) => {
      const d = (like as Record<string, unknown>)[k]
      return Object.hasOwn(like, k) && v !== null && typeof v === typeof d && Array.isArray(v) === Array.isArray(d)
    }),
  ) as Partial<T>

const here = () => toSaved(useSettings.getState().ui, useSettings.getState().engine)

/** Puts the account's values in place in this browser. */
function putInPlace(saved: Saved) {
  const { ui, engine, setUi, setEngine } = useSettings.getState()
  const known = toSaved(DEFAULT_UI, DEFAULT_ENGINE)
  const patch = { ...fitting(saved.ui, known.ui!), ...fitting(saved[DEVICE], known[DEVICE]!) } as Partial<UiSettings>
  if (!none(changed(toSaved({ ...ui, ...patch }, engine), toSaved(ui, engine)))) setUi({ detailAsked: ui.detailAsked, ...patch }) // an account from before High detail chose nothing
  const next = { ...engine, ...fitting(saved.engine, DEFAULT_ENGINE) }
  if (same(next, engine)) return
  setEngine(next)
  account?.skips(next)
}

/** what the account had when this browser last spoke with it: a difference from it is a change made here and not yet saved */
interface Synced {
  name: string
  saved: Saved
}
const synced = (): Synced | null => {
  try {
    return JSON.parse(localStorage.getItem(SYNCED_KEY) ?? 'null') as Synced | null
  } catch {
    return null
  }
}
function keepSynced(name: string, saved: Saved) {
  last = { name, saved }
  try {
    localStorage.setItem(SYNCED_KEY, JSON.stringify(last))
  } catch {
    // storage blocked: known for this visit only
  }
}
let last: Synced | null = synced()

interface Account {
  name: string
  save: (changes: Saved) => Promise<unknown>
  /** the server plays by these skips and stops from now on */
  skips: (engine: Settings) => void
}
let account: Account | null = null
let asking = false
let timer: ReturnType<typeof setTimeout> | undefined

/** Saves what changed here since the account was last spoken to. A failure is tried again with the next change or sign-in. */
export async function saveNow(): Promise<void> {
  clearTimeout(timer)
  if (!account || asking || !setupDone()) return
  const { name, save } = account
  const before = last?.name === name ? last.saved : {}
  const diff = changed(here(), before)
  if (none(diff)) return
  try {
    await save(diff)
    keepSynced(name, over(last?.name === name ? last.saved : {}, diff))
  } catch {
    // no connection, or the server has no room: this browser still has them
  }
}

function later() {
  clearTimeout(timer)
  if (account) timer = setTimeout(() => void saveNow(), WAIT_MS)
}
useSettings.subscribe(later)

/**
 * A registered player signed in, or came back after a lost connection. `saved` is what the account has, null when it has
 * nothing yet: then this browser's settings move into it, once its first-time setup is done.
 */
export function openAccount(who: Account, saved: Saved | null) {
  const { name } = who
  account = who
  if (!saved) {
    last = null
    return void saveNow()
  }
  if (asking) return
  const mine = here()
  // a browser that never kept settings in an account may hold choices made over months: they are not replaced unasked
  if (!last && setupDone() && !none(changed(mine, saved, true)) && !none(changed(mine, toSaved(DEFAULT_UI, DEFAULT_ENGINE)))) {
    asking = true
    void choose('Which settings do you want?', 'Your account has settings from another browser, and this browser has its own. The ones you choose are used in both.', [
      { label: 'This browser’s', value: 'here' },
      { label: 'My account’s', value: 'account', kind: 'primary' },
    ]).then((answer) => {
      asking = false
      // signed out meanwhile, or closed without an answer: asked again at the next sign-in
      if (account?.name !== name) return
      if (!answer) return void (account = null)
      if (answer === 'account') putInPlace(saved)
      keepSynced(name, saved)
      void saveNow()
    })
    return
  }
  // changes made here while there was no connection stay
  const unsaved = last?.name === name ? changed(mine, last.saved, true) : {}
  putInPlace(over(saved, unsaved))
  keepSynced(name, saved)
  finishSetup()
  void saveNow()
}

/** An account was created in a browser with settings, maybe those of another player: it has them now, or starts over with the setup. */
export async function askNewAccount() {
  const name = account?.name
  if (!name || !setupDone()) return
  const answer = await choose('Which settings do you want?', 'This browser already has settings, maybe from another player. Keep them for your new account, or start fresh with the setup?', [
    { label: 'Keep these', value: 'keep' },
    { label: 'Start the setup', value: 'fresh', kind: 'primary' },
  ])
  if (answer !== 'fresh' || account?.name !== name) return
  try {
    localStorage.removeItem(DONE_KEY)
  } catch {
    // storage blocked, the setup opens all the same
  }
  const { ui, setUi, setEngine } = useSettings.getState()
  setUi({ ...DEFAULT_UI, notify: ui.notify })
  setEngine(DEFAULT_ENGINE)
  account.skips(DEFAULT_ENGINE)
  useUi.getState().setSetupOpen(true)
}

/** Signing out: what is still waiting is sent before the connection closes. */
export function closeAccount() {
  void saveNow()
  account = null
  clearTimeout(timer)
}
