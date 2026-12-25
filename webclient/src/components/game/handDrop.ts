import type { DragEvent } from 'react'
import { create } from 'zustand'
import { useStore } from '../../state/store'
import { playMade } from '../../lib/sounds'
import { motionOn } from '../../lib/fx/useFx'
import { DRAG_TYPE } from './table3d/seats'

/**
 * A hand card dragged onto your battlefield plays it, on the flat board and on the 3D table: the drop sends the same
 * answer as a click. Only a hand card lights the battlefield up; an attacker dragged over it carries another type.
 */

/** a hand card is being dragged over the table: your battlefield lights up where dropping it plays it */
export const useDropHint = create<{ on: boolean }>(() => ({ on: false }))

export const dragOver = (e: DragEvent) => {
  if (!e.dataTransfer.types.includes(DRAG_TYPE)) return
  e.preventDefault()
  if (!useDropHint.getState().on) useDropHint.setState({ on: true })
}
// leaving the table for one of its own children is not leaving it
export const dragLeave = (e: DragEvent) => {
  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) useDropHint.setState({ on: false })
}
export const drop = (e: DragEvent) => {
  useDropHint.setState({ on: false })
  const uuid = e.dataTransfer.getData(DRAG_TYPE)
  if (!uuid) return
  e.preventDefault()
  landed = true
  playMade('cardDown', 0, 0.7)
  void useStore.getState().answerUuid(uuid)
}

let landed = false
const EMPTY = typeof Image === 'undefined' ? null : Object.assign(new Image(), { src: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=' })

/**
 * Starts dragging a hand card: with motion on, the card itself follows the pointer, leaning the way it moves, instead
 * of the browser's faded picture. Firefox gives the drag event no position, so the page's dragover moves it.
 */
export function startHandDrag(e: DragEvent<HTMLElement>) {
  const img = e.currentTarget.querySelector('img')
  if (!motionOn() || !img || !EMPTY) return
  e.dataTransfer.setDragImage(EMPTY, 0, 0)
  const tile = e.currentTarget
  const r = img.getBoundingClientRect()
  const W = Math.max(130, r.width)
  const H = W * 1.4
  const ghost = Object.assign(document.createElement('img'), { src: img.currentSrc || img.src, className: 'hand-ghost', alt: '' })
  Object.assign(ghost.style, { width: `${W}px`, height: `${H}px` })
  document.body.append(ghost)
  tile.classList.add('dragging')
  landed = false
  let x = e.clientX
  let y = e.clientY
  let lean = 0
  const place = () => (ghost.style.transform = `translate(${x - W / 2}px, ${y - H / 2}px) rotate(${lean.toFixed(1)}deg)`)
  place()
  const move = (m: globalThis.DragEvent) => {
    if (!m.clientX && !m.clientY) return
    lean = Math.max(-12, Math.min(12, lean * 0.6 + (m.clientX - x) * 0.5))
    x = m.clientX
    y = m.clientY
    place()
  }
  const end = () => {
    document.removeEventListener('dragover', move)
    tile.classList.remove('dragging')
    useDropHint.setState({ on: false })
    // played: the card settles where it was let go, and the cast flight takes over; else it glides back to the hand
    const back = tile.getBoundingClientRect()
    const to = landed ? `translate(${x - W / 2}px, ${y - H / 2}px) scale(.8)` : `translate(${back.left}px, ${back.top}px) scale(${back.width / W})`
    ghost.animate([{ transform: ghost.style.transform }, { transform: to, opacity: landed ? 0 : 1 }], { duration: landed ? 260 : 300, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'forwards' }).onfinish = () => ghost.remove()
  }
  document.addEventListener('dragover', move)
  tile.addEventListener('dragend', end, { once: true })
}
