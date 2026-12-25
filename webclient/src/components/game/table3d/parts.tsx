import { useFrame, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { Vector3, type Group, type Mesh, type Object3D, type PerspectiveCamera, type Texture } from 'three'
import { canvasTexture, drawLabel } from './textures'

/** turns a plane, which faces the viewer, to lie on the table */
export const FLAT = -Math.PI / 2
/** a press that moved this many pixels was a drag of the camera, not a click */
export const DRAGGED = 6

/** A text label drawn on a canvas, rebuilt only when its text or colours change. */
export function useLabel(lines: string[], bg: string, fg: string, border: string | undefined, w: number, h: number): Texture {
  const key = JSON.stringify([lines, bg, fg, border, w, h])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const texture = useMemo(() => canvasTexture(drawLabel(lines, bg, fg, border), w, h), [key])
  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

export function useCursor() {
  const get = useThree((s) => s.get)
  return (on: boolean) => void (get().gl.domElement.style.cursor = on ? 'pointer' : '')
}

/**
 * Stops the camera while a piece is held. A piece that leaves the table, or a touch the browser takes back, sends no
 * pointer-up: the camera is let go here then, and `drop` puts the piece back.
 */
export function useHeldCamera(drop: () => void) {
  const get = useThree((s) => s.get)
  const held = useRef(false)
  const last = useRef(drop)
  last.current = drop
  const camera = useCallback(
    (on: boolean) => {
      held.current = !on
      const controls = get().controls as unknown as { enabled: boolean } | null
      if (controls) controls.enabled = on
    },
    [get],
  )
  useEffect(() => {
    const cancel = () => {
      if (!held.current) return
      camera(true)
      last.current()
    }
    window.addEventListener('pointercancel', cancel)
    return () => {
      window.removeEventListener('pointercancel', cancel)
      if (held.current) camera(true)
    }
  }, [camera])
  return camera
}

/** the height a line of a label should have on screen, in pixels */
const LINE_PX = 20
const spot = new Vector3()
/** how many pixels high a line of this size is, seen from the camera */
function linePx(camera: PerspectiveCamera, at: Object3D, screen: number, line: number) {
  return (line * screen) / (2 * Math.tan(((camera.fov ?? 40) * Math.PI) / 360) * camera.position.distanceTo(at.getWorldPosition(spot)))
}
const growth = (camera: PerspectiveCamera, mesh: Mesh, screen: number, line: number, most: number) => Math.min(most, Math.max(1, LINE_PX / linePx(camera, mesh, screen, line)))

export function Label({ lines, x, z, y = 0.03, w, h, bg = '#10161be6', fg = '#e5e9ee', border, turn = 0, follow, name, onClick, grows = 1 }: { /** seen from far it is drawn larger, at most this many times, so its text stays readable */ grows?: number;  /** the group this label rides on: while it turns (a card tapping), the text turns back with it */ follow?: RefObject<Object3D | null>; name?: string; lines: string[]; x: number; z: number; y?: number; w: number; h: number; bg?: string; fg?: string; border?: string; turn?: number; onClick?: () => void }) {
  const texture = useLabel(lines, bg, fg, border, Math.round(w * 200), Math.round(h * 200))
  const cursor = useCursor()
  const { camera, size } = useThree()
  const mesh = useRef<Mesh>(null)
  useFrame(() => {
    if (follow?.current && mesh.current) mesh.current.rotation.z = turn - follow.current.rotation.y
    if (grows > 1 && mesh.current) mesh.current.scale.setScalar(growth(camera as PerspectiveCamera, mesh.current, size.height, h / lines.length, grows))
  })
  return (
    <mesh
      ref={mesh}
      name={name}
      position={[x, y, z]}
      rotation={[FLAT, 0, turn]}
      onClick={onClick ? (e) => (e.stopPropagation(), e.delta < DRAGGED && onClick()) : undefined}
      onPointerOver={onClick ? () => cursor(true) : undefined}
      onPointerOut={onClick ? () => cursor(false) : undefined}
    >
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} />
    </mesh>
  )
}


/**
 * The name and count under a pile. From far the words are a smear, so there it becomes a large count: G for the graveyard, E for exile.
 */
export function ZoneLabel({ name, count, x, z, turn, onClick  }: { name: string; count?: number; x: number; z: number; turn: number; onClick?: () => void }) {
  const [far, setFar] = useState(false)
  const at = useRef<Group>(null)
  const { camera, size } = useThree()
  useFrame(() => {
    if (!at.current) return
    const px = linePx(camera as PerspectiveCamera, at.current, size.height, 0.26)
    // two limits, so it does not flicker between the two at one distance
    if (px < 13 !== far && (px < 12 || px > 14)) setFar(px < 13)
  })
  return (
    <group ref={at} position={[x, 0, z]}>
      {!far ? <Label lines={[count === undefined ? name : `${name} ${count}`]} x={0} z={0} w={1.05} h={0.26} turn={turn} onClick={onClick} /> : count !== undefined && <Label lines={[name === 'Library' ? `${count}` : `${name[0]}${count}`]} x={0} z={0.25} w={1.15} h={0.8} turn={turn} onClick={onClick} />}
    </group>
  )
}

/** A brass sign at the foot of a pile (high detail): its count, large enough to read from your seat, under its name. */
export function PileSign({ name, count, x, z, turn, onClick }: { name: string; count?: number; x: number; z: number; turn: number; onClick?: () => void }) {
  const cursor = useCursor()
  const h = count === undefined ? 0.4 : 0.86
  const texture = useMemo(
    () =>
      canvasTexture((g, w, high) => {
        g.fillStyle = '#f0d183'
        g.beginPath()
        g.roundRect(0, 0, w, high, 26)
        g.fill()
        g.fillStyle = '#c99b4a'
        g.beginPath()
        g.roundRect(6, 6, w - 12, high - 12, 21)
        g.fill()
        g.fillStyle = '#1c1002'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.font = '700 60px "Xm Text", sans-serif'
        g.fillText(name, w / 2, 42, w - 22)
        if (count === undefined) return
        g.font = '800 98px "Xm Text", sans-serif'
        g.fillText(String(count), w / 2, 118, w - 22)
      }, 244, Math.round(h * 200)),
    [name, count, h],
  )
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <mesh position={[x, 0.03, z]} rotation={[FLAT, 0, turn]} onClick={onClick ? (e) => (e.stopPropagation(), e.delta < DRAGGED && onClick()) : undefined} onPointerOver={onClick ? () => cursor(true) : undefined} onPointerOut={onClick ? () => cursor(false) : undefined}>
      <planeGeometry args={[1.22, h]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} />
    </mesh>
  )
}
