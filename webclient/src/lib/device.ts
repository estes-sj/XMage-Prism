import { CHANGES } from '../changelog'
import { TOUCH } from './touch'
import { useSettings } from './useSettings'

interface Hints {
  model?: string
  platform?: string
  platformVersion?: string
}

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
