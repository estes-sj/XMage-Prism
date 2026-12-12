import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import type { Mesh, Object3D, Texture } from 'three'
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

export function Label({ lines, x, z, y = 0.03, w, h, bg = '#10161be6', fg = '#e5e9ee', border, turn = 0, follow, name, onClick }: { /** the group this label rides on: while it turns (a card tapping), the text turns back with it */ follow?: RefObject<Object3D | null>; name?: string; lines: string[]; x: number; z: number; y?: number; w: number; h: number; bg?: string; fg?: string; border?: string; turn?: number; onClick?: () => void }) {
  const texture = useLabel(lines, bg, fg, border, Math.round(w * 200), Math.round(h * 200))
  const cursor = useCursor()
  const mesh = useRef<Mesh>(null)
  useFrame(() => {
    if (follow?.current && mesh.current) mesh.current.rotation.z = turn - follow.current.rotation.y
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

