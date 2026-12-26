import { useFrame, useThree } from '@react-three/fiber'
import { useMetal, useView } from './view'
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { Color, Vector3, type Group, type Mesh, type Object3D, type PerspectiveCamera, type Texture } from 'three'
import { canvasTexture, drawLabel, drawZoneMark } from './textures'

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
  const camera = useThree((s) => s.camera)
  const size = useView()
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


/** true while a line of this size is less than `px` pixels high on the screen */
function useFar(at: RefObject<Object3D | null>, line: number, px: number) {
  const [far, setFar] = useState(false)
  const camera = useThree((s) => s.camera)
  const size = useView()
  useFrame(() => {
    if (!at.current) return
    const now = linePx(camera as PerspectiveCamera, at.current, size.height, line)
    // two limits, so it does not flicker between the two at one distance
    if (now < px !== far && Math.abs(now - px) > 1) setFar(now < px)
  })
  return far
}

/**
 * The name and count under a pile. From far the words are a smear, so there it becomes a large count: G for the graveyard, E for exile.
 */
export function ZoneLabel({ name, count, x, z, turn, onClick  }: { name: string; count?: number; x: number; z: number; turn: number; onClick?: () => void }) {
  const at = useRef<Group>(null)
  const far = useFar(at, 0.26, 13)
  return (
    <group ref={at} position={[x, 0, z]}>
      {!far ? <Label lines={[count === undefined ? name : `${name} ${count}`]} x={0} z={0} w={1.05} h={0.26} turn={turn} onClick={onClick} /> : count !== undefined && <Label lines={[name === 'Library' ? `${count}` : `${name[0]}${count}`]} x={0} z={0.25} w={1.15} h={0.8} turn={turn} onClick={onClick} />}
    </group>
  )
}

const SIGN_FONT = '700 92px "Xm Display"'
/** true once the heading font can be drawn on a canvas */
function useSignFont() {
  const [ready, setReady] = useState(() => document.fonts?.check(SIGN_FONT) ?? true)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    if (ready) return
    let on = true
    document.fonts.load(SIGN_FONT).then(() => on && (setReady(true), invalidate()), () => undefined)
    return () => void (on = false)
  }, [ready, invalidate])
  return ready
}

/** An engraved plate at the foot of a pile (high detail): the zone's name, and under it its mark and its count, large enough to read from your seat. From far the name is a smear, so there mark and count fill the plate. */
export function PileSign({ name, count, x, z, turn, onClick }: { name: string; count?: number; x: number; z: number; turn: number; onClick?: () => void }) {
  const cursor = useCursor()
  const metal = useMetal()
  const font = useSignFont()
  const at = useRef<Mesh>(null)
  const far = useFar(at, 0.22, 13) && count !== undefined
  const h = count === undefined ? 0.4 : 0.86
  const texture = useMemo(() => {
    const made = canvasTexture((g, w, high) => {
      const pale = `#${new Color(metal.hi).lerp(new Color('#fff'), 0.55).getHexString()}`
      const plate = (inset: number, r: number, paint: string | CanvasGradient) => {
        g.fillStyle = paint
        g.beginPath()
        g.roundRect(inset, inset, w - inset * 2, high - inset * 2, r)
        g.fill()
      }
      // a rim of the room's metal, lit from above, around a dark face
      const rim = g.createLinearGradient(0, 0, 0, high)
      rim.addColorStop(0, metal.hi)
      rim.addColorStop(1, metal.lo)
      plate(0, 34, rim)
      plate(9, 27, '#050404')
      const face = g.createLinearGradient(0, 0, 0, high)
      face.addColorStop(0, '#2a2420')
      face.addColorStop(1, '#120f0d')
      plate(13, 24, face)
      g.textBaseline = 'middle'
      if (!far) {
        g.textAlign = 'center'
        g.fillStyle = pale
        g.font = `${SIGN_FONT}, serif`
        g.fillText(name, w / 2, count === undefined ? high / 2 : 66, w - 64)
        // a rule that thins out to both sides
        const rule = g.createLinearGradient(40, 0, w - 40, 0)
        rule.addColorStop(0, `${metal.hi}00`)
        rule.addColorStop(0.5, metal.hi)
        rule.addColorStop(1, `${metal.hi}00`)
        g.fillStyle = rule
        if (count !== undefined) g.fillRect(40, 118, w - 80, 4)
      }
      if (count === undefined) return
      // mark and count stand in the middle together
      const [mark, tall, mid] = far ? [165, 270, high / 2] : [130, 184, 122 + (high - 13 - 122) / 2]
      g.font = `800 ${tall}px "Xm Text", sans-serif`
      const text = String(count)
      const wide = Math.min(g.measureText(text).width, w - 68 - mark)
      const left = (w - mark - 20 - wide) / 2
      drawZoneMark(g, name, left + mark / 2, mid, mark, metal.hi)
      g.textAlign = 'left'
      g.fillStyle = count ? '#fff' : '#a79f95'
      g.fillText(text, left + mark + 20, mid + tall * 0.045, wide)
    }, 512, Math.round(h * 420))
    made.anisotropy = 16
    return made
    // drawn again when the font has come
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, count, h, metal, font, far])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <mesh ref={at} position={[x, 0.03, z]} rotation={[FLAT, 0, turn]} onClick={onClick ? (e) => (e.stopPropagation(), e.delta < DRAGGED && onClick()) : undefined} onPointerOver={onClick ? () => cursor(true) : undefined} onPointerOut={onClick ? () => cursor(false) : undefined}>
      <planeGeometry args={[1.22, h]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} />
    </mesh>
  )
}
