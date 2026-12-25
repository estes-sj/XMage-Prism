import { useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { create } from 'zustand'
import type { PerspectiveCamera } from 'three'
import { isRoom } from '../../../lib/looks'
import { useSettings } from '../../../lib/useSettings'

interface Box { left: number; top: number; width: number; height: number }

/** the part of the canvas the table is fitted to, when the room fills the whole screen; null when that is all of it */
const useWindow = create<{ box: Box | null }>(() => ({ box: null }))

/** The size of the view the camera and the hand are fitted to. */
export function useView(): { width: number; height: number } {
  const size = useThree((s) => s.size)
  return useWindow((s) => s.box) ?? size
}

/** where that view is on the page */
export function viewRect(canvas: HTMLCanvasElement): Box {
  const r = canvas.getBoundingClientRect()
  const b = useWindow.getState().box
  return b ? { left: r.left + b.left, top: r.top + b.top, width: b.width, height: b.height } : r
}

/** Lets the room run on behind the panels: the camera is set up for the table's own place, and draws past its edges. */
export function Overscan() {
  const gl = useThree((s) => s.gl)
  const camera = useThree((s) => s.camera) as PerspectiveCamera & { manual?: boolean }
  const size = useThree((s) => s.size)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    const place = gl.domElement.closest('.table3d')
    if (!place) return
    const fit = () => {
      const c = gl.domElement.getBoundingClientRect()
      const r = place.getBoundingClientRect()
      if (!r.width || !r.height) return
      const box = { left: r.left - c.left, top: r.top - c.top, width: r.width, height: r.height }
      camera.manual = true
      camera.aspect = box.width / box.height
      camera.setViewOffset(box.width, box.height, -box.left, -box.top, size.width, size.height)
      const was = useWindow.getState().box
      if (!was || (Object.keys(box) as (keyof Box)[]).some((k) => was[k] !== box[k])) useWindow.setState({ box })
      invalidate()
    }
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(place)
    return () => watch.disconnect()
  }, [gl, camera, size, invalidate])
  useEffect(() => () => {
    camera.manual = false
    camera.clearViewOffset()
    useWindow.setState({ box: null })
  }, [camera])
  return null
}

const BRASS = { hi: '#f0d183', lo: '#c99b4a' }
/** the metal or wood of the room's panels (styles/room.css), for the same things on the table */
export function useMetal(): { hi: string; lo: string } {
  const canvas = useThree((s) => s.gl.domElement)
  const arena = useSettings((s) => s.ui.arena)
  return useMemo(() => {
    const board = isRoom(arena) && canvas.closest('.in-room')
    if (!board) return BRASS
    const css = getComputedStyle(board)
    return { hi: css.getPropertyValue('--edge-hi').trim() || BRASS.hi, lo: css.getPropertyValue('--edge').trim() || BRASS.lo }
  }, [canvas, arena])
}
