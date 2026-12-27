import { CHANGES } from '../changelog'
import { TOUCH } from './touch'
import { useSettings } from './useSettings'

/** What the server counts of a page, in totals for the day and without the name: which version, on what and how it is shown. */
export function pageFacts() {
  const { view, highDetail, sound, roomSongs } = useSettings.getState().ui
  return { version: CHANGES[0]?.version ?? '', touch: TOUCH, table3d: view === '3d', highDetail, songs: sound && roomSongs }
}
