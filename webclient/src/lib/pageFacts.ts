import { CHANGES } from '../changelog'
import type { Settings } from '../protocol/messages'
import { asApp, deviceOf } from './device'
import { TOUCH } from './touch'
import { DEFAULT_ENGINE, DEFAULT_UI, useSettings, type UiSettings } from './useSettings'

/** picks of your own, such as card names and keys: only that there are any is told, not which */
const OWN = new Set(['avatar', 'sleeve', 'mat', 'frame', 'foils', 'keys'])

/** Settings as one flat list of words: `stops.yourTurn.upkeep` is "false". Sliders go in steps of 0.05. */
export function flat(settings: object, under = ''): Record<string, string> {
  return Object.fromEntries(
    Object.entries(settings).flatMap(([key, value]) => {
      if (OWN.has(key)) return [[key, Object.keys(value ?? '').length ? 'own' : 'none']]
      if (value && typeof value === 'object') return Object.entries(flat(value, `${under}${key}.`))
      return [[under + key, String(typeof value === 'number' ? Number((Math.round(value * 20) / 20).toFixed(2)) : value)]]
    }),
  )
}

/** The settings that are not as they come, with their values. */
export function changed(ui: UiSettings, engine: Settings): Record<string, string> {
  const usual = flat({ ...DEFAULT_UI, ...DEFAULT_ENGINE })
  // detailAsked is a note of the page, not a setting
  return Object.fromEntries(Object.entries(flat({ ...ui, ...engine })).filter(([key, value]) => key in usual && value !== usual[key] && key !== 'detailAsked'))
}

/** What the server counts of a page, in totals for the day and without the name: which version, on what and how it is shown, and which settings were changed. The device also counts in each game played. */
export function pageFacts() {
  const { ui, engine } = useSettings.getState()
  const { view, highDetail, sound, roomSongs } = ui
  return { version: CHANGES[0]?.version ?? '', ...deviceOf(navigator.userAgent, navigator.maxTouchPoints, 'brave' in navigator), app: asApp() || 'ReactNativeWebView' in globalThis, touch: TOUCH, table3d: view === '3d', highDetail, songs: sound && roomSongs, changed: changed(ui, engine) }
}
