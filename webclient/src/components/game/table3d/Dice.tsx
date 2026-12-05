import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { MeshStandardMaterial, Quaternion, Vector3, type Group, type Material } from 'three'
import type { Toy } from '../../../protocol/messages'
import { D20_COLS, D20_ROWS, landing, shapeOf, type Shape } from './diceShapes'
import { FLAT } from './parts'
import { canvasTexture } from './textures'

const ROLL_MS = 1100
const TOSS = 0.9

const PIPS: Record<number, [number, number][]> = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
  6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
}

/** A face with rounded-looking edges: lighter in the middle, darker towards the rim. */
function body(ctx: CanvasRenderingContext2D, w: number, h: number, light: string, dark: string) {
  const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.75)
  g.addColorStop(0, light)
  g.addColorStop(1, dark)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
}

function sixFace(value: number) {
  return canvasTexture((ctx, w) => {
    body(ctx, w, w, '#fbf8ef', '#cfc8b6')
    ctx.fillStyle = value === 1 ? '#a3151b' : '#15120c'
    for (const [x, y] of PIPS[value]) {
      ctx.beginPath()
      ctx.arc(w * (0.25 + x * 0.25), w * (0.25 + y * 0.25), w * (value === 1 ? 0.12 : 0.085), 0, Math.PI * 2)
      ctx.fill()
    }
  }, 128, 128)
}

function twentyFaces(values: number[]) {
  const cw = 128
  const ch = 111 // an equilateral triangle 128 wide
  return canvasTexture(
    (ctx, w, h) => {
      body(ctx, w, h, '#2b4f9c', '#14285a')
      ctx.fillStyle = '#f5ecd2'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = 'bold 56px "Xm Display", Georgia, serif'
      values.forEach((value, i) => {
        const x = (i % D20_COLS) * cw + cw / 2
        const y = Math.floor(i / D20_COLS) * ch + ch * 0.66
        ctx.fillText(String(value), x, y)
        // 6 and 9 are underlined, as on a real die
        if (value === 6 || value === 9) ctx.fillRect(x - 14, y + 24, 28, 4)
      })
    },
    cw * D20_COLS,
    ch * D20_ROWS,
  )
}

function coinFace(letter: string) {
  return canvasTexture((ctx, w) => {
    body(ctx, w, w, '#f1cf72', '#a87a24')
    ctx.strokeStyle = '#7a5514'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.arc(w / 2, w / 2, w * 0.4, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#5a3d0c'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `bold ${w * 0.45}px "Xm Display", Georgia, serif`
    ctx.fillText(letter, w / 2, w / 2 + 4)
  }, 128, 128)
}

const materials = new Map<number, Material[]>()
/** The materials of a die's faces, made once and shared by every die with that many sides. */
function materialsOf(sides: number, shape: Shape): Material[] {
  if (!materials.has(sides)) {
    const lit = (map?: ReturnType<typeof canvasTexture>, color = '#fff') => new MeshStandardMaterial({ map, color, roughness: 0.35, metalness: sides === 2 ? 0.5 : 0 })
    materials.set(
      sides,
      sides === 6 ? shape.faces.map((f) => lit(sixFace(f.value))) : sides === 20 ? [lit(twentyFaces(shape.faces.map((f) => f.value)))] : [lit(undefined, '#c9a04a'), lit(coinFace('H')), lit(coinFace('T'))],
    )
  }
  return materials.get(sides)!
}

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * A real-looking d6, d20 or coin lying on the table, `floor` below the toy's origin. Each new roll (toy.rolls going up)
 * tosses it: it spins, bounces and settles with the gateway's number on top, upright for the seat it lies at.
 */
export function Die({ toy, turn, floor }: { toy: Toy; turn: number; floor: number }) {
  const shape = shapeOf(toy.sides)!
  const ref = useRef<Group>(null)
  const invalidate = useThree((s) => s.invalidate)
  const roll = useRef<{ start: number; axis: Vector3; spin: number } | null>(null)
  const seen = useRef(toy.rolls)
  // upright for the seat, like the labels, with a little slant so it looks thrown
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const slant = useMemo(() => (Math.random() - 0.5) * 0.5, [toy.rolls])
  const target = useMemo(() => {
    const t = turn + slant
    return landing(shape.faces.find((f) => f.value === toy.value) ?? shape.faces[0], new Vector3(-Math.sin(t), 0, -Math.cos(t)))
  }, [shape, toy.value, turn, slant])

  useEffect(() => {
    if (toy.rolls === seen.current) return
    seen.current = toy.rolls
    if (reduced()) return invalidate()
    roll.current = { start: performance.now(), axis: new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(), spin: Math.PI * 2 * (3 + Math.random() * 2) }
    invalidate()
  }, [toy.rolls, invalidate])

  useFrame(() => {
    const g = ref.current
    if (!g) return
    const r = roll.current
    const t = r ? Math.min(1, (performance.now() - r.start) / ROLL_MS) : 1
    const left = (1 - t) ** 2
    // a big toss, then one small bounce
    const hop = t < 0.6 ? TOSS * Math.sin((Math.PI * t) / 0.6) : t < 0.85 ? TOSS * 0.2 * Math.sin((Math.PI * (t - 0.6)) / 0.25) : 0
    g.quaternion.copy(r ? new Quaternion().setFromAxisAngle(r.axis, r.spin * left).multiply(target) : target)
    // a tumbling die stands on a corner, so it is lifted to keep it out of the table
    g.position.y = floor + shape.rest + hop + (shape.reach - shape.rest) * Math.min(1, left * 3)
    g.userData.rolling = !!r && t < 1
    if (r && t < 1) invalidate()
    else roll.current = null
  })

  // the d20 has one texture for all faces and no material groups
  const faces = materialsOf(toy.sides, shape)
  return (
    <>
      <group ref={ref} name="die-body" userData={{ sides: toy.sides }}>
        <mesh geometry={shape.geometry} material={faces.length === 1 ? faces[0] : faces} />
      </group>
      <mesh rotation-x={FLAT} position-y={floor + 0.02} raycast={() => null}>
        <circleGeometry args={[shape.reach * 0.9, 24]} />
        <meshBasicMaterial color="#000" transparent opacity={0.35} depthWrite={false} />
      </mesh>
    </>
  )
}
