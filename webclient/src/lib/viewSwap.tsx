import { flushSync } from 'react-dom'

/**
 * The page changes at once when its transition is cut off, for example by turning the phone: nothing to report.
 * An error in the change itself still comes out, through `finished`.
 */
export const quiet = (t: ViewTransition) => (t.ready.catch(() => {}), t)

/**
 * Runs a state change as a view transition when the player's motion setting is on: the parts named in shell.css
 * glide, resize or slide instead of jumping. `back` reverses the slide, for a step or tab earlier in its row. `part`
 * keeps the page still and moves only the parts shell.css names for it (`:root[data-vt='<part>']`).
 */
export function viewSwap(update: () => void, back = false, part = 'inner') {
  const root = document.documentElement
  if (!('startViewTransition' in document) || root.dataset.motion !== 'on') return update()
  root.dataset.dir = back ? 'back' : 'fwd'
  // the screen itself stays put: only the named parts move (the root fade is for changing screens, see base.css)
  root.dataset.vt = part
  quiet(document.startViewTransition(() => flushSync(update))).finished.finally(() => delete root.dataset.vt)
}

/** Whether `to` sits before `from` in a row of choices, so the slide runs backwards. */
export const isBack = <T,>(row: readonly T[], from: T, to: T) => row.indexOf(to) < row.indexOf(from)

/**
 * The highlight behind the chosen item of a nav, tab row or step list. One per row, each with its own name, so a
 * view transition moves it from the old item to the new one. Empty and hidden from assistive tech: it must not add
 * to the item's accessible name.
 */
export function Pill({ name }: { name: string }) {
  return <span className="pill-hl" aria-hidden="true" style={{ viewTransitionName: name }} />
}
