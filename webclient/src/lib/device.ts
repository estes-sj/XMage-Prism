import { CHANGES } from '../changelog'
import { TOUCH } from './touch'
import { useSettings } from './useSettings'

interface Hints {
  model?: string
  platform?: string
  platformVersion?: string
}

const SYSTEMS: [RegExp, string][] = [[/iPhone|iPod/, 'iOS'], [/iPad/, 'iPadOS'], [/Android/, 'Android'], [/CrOS/, 'ChromeOS'], [/Windows/, 'Windows'], [/Macintosh/, 'macOS'], [/Linux|X11/, 'Linux']]
// most browsers also name Chrome or Safari, so those two come last
const BROWSERS: [RegExp, string][] = [[/Edg(e|A|iOS)?\//, 'Edge'], [/OPR\/|OPT\/|OPiOS/, 'Opera'], [/SamsungBrowser/, 'Samsung Internet'], [/Vivaldi/, 'Vivaldi'], [/DuckDuckGo|Ddg\//, 'DuckDuckGo'], [/Firefox|FxiOS/, 'Firefox'], [/Chrome|CriOS|Chromium/, 'Chrome'], [/AppleWebKit/, 'Safari']]

/** What the page runs on, in the words the server counts (DEVICE in Metrics.java). An Android tablet that asks for desktop pages says Linux. */
export function deviceOf(ua: string, touchPoints: number, brave = false) {
  const named = (list: [RegExp, string][]) => list.find(([known]) => known.test(ua))?.[1] ?? 'Other'
  const system = named(SYSTEMS) === 'macOS' && touchPoints > 1 ? 'iPadOS' : named(SYSTEMS) // an iPad says Macintosh
  const device = system === 'iOS' || (system === 'Android' && /Mobile/.test(ua)) ? 'Phone' : system === 'iPadOS' || system === 'Android' ? 'Tablet' : 'Computer'
  return { device, system, browser: brave ? 'Brave' : named(BROWSERS) }
}

/** Opened from the home screen or as an installed app, without the browser's bars. */
export const asApp = () => typeof matchMedia !== 'undefined' && (matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || (navigator as { standalone?: boolean }).standalone === true)

/** The browser, the device and the layout, sent along with feedback: enough to see the page as the player does. */
export async function aboutDevice(): Promise<string> {
  // only Chromium browsers name the device; the browser's own line gives the rest as far as it tells
  const data = (navigator as { userAgentData?: { getHighEntropyValues: (keys: string[]) => Promise<Hints> } }).userAgentData
  const hints = await data?.getHighEntropyValues(['model', 'platformVersion']).catch(() => undefined)
  const { view, boardLayout, highDetail, handView } = useSettings.getState().ui
  return [
    [hints?.model, hints?.platform, hints?.platformVersion].filter(Boolean).join(' '),
    `window ${innerWidth}×${innerHeight}, screen ${screen.width}×${screen.height}, scale ${Math.round(devicePixelRatio * 100) / 100}`,
    TOUCH ? 'touch' : 'mouse',
    `${view.toUpperCase()}, ${highDetail ? 'High detail' : 'Regular'}, layout ${boardLayout}, hand ${handView}`,
    `version ${CHANGES[0].version}`,
    navigator.userAgent,
  ].filter(Boolean).join('\n').slice(0, 600)
}
