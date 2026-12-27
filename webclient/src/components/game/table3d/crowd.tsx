import { useEffect, useMemo } from 'react'
import { DoubleSide, GLSL3, type IUniform, InstancedBufferAttribute, InstancedBufferGeometry, BufferAttribute, InterleavedBuffer, InterleavedBufferAttribute, RawShaderMaterial } from 'three'
import { CROWD, figure, seats, STRIDE } from '../arena/crowd'

/** The people on the tiers of the Colosseum, see arena/crowd.ts. `clear` hides who sits between the camera and the table, as the walls are hidden. */
export function Crowd({ uniforms, clear }: { uniforms: Record<string, IUniform>; clear: string }) {
  const made = useMemo(() => {
    const { points, index } = figure(), who = seats(true)
    const g = new InstancedBufferGeometry(), all = new InterleavedBuffer(points, STRIDE)
    for (const [name, size, at] of [['seated', 3, 0], ['standing', 3, 3], ['out_', 3, 6], ['part', 2, 9]] as const) g.setAttribute(name, new InterleavedBufferAttribute(all, size, at))
    g.setAttribute('seat', new InstancedBufferAttribute(new Float32Array(who.filter((_, i) => i % 6 < 4)), 4))
    g.setAttribute('look', new InstancedBufferAttribute(new Float32Array(who.filter((_, i) => i % 6 > 3)), 2))
    g.setIndex(new BufferAttribute(index, 1))
    g.instanceCount = who.length / 6
    const look = new RawShaderMaterial({
      glslVersion: GLSL3, uniforms, side: DoubleSide,
      vertexShader: `precision highp float; uniform mat4 modelViewMatrix, projectionMatrix; flat out float whole; ${CROWD}
void main() { vec3 p = person(); whole = -(modelViewMatrix * vec4(seat.x, seat.z, -seat.y, 1.)).z; gl_Position = projectionMatrix * modelViewMatrix * vec4(p.x, p.z, -p.y, 1.); }`,
      fragmentShader: `precision highp float; in vec3 paint, lit; flat in float whole; out vec4 o; uniform float dim, flare, reach; uniform vec3 wash;
void main() { const float far = 0.; const vec3 at = vec3(0.); ${clear} vec3 c = paint * lit * (1. + .4 * flare); float w = max(wash.r, max(wash.g, wash.b)); c = mix(c, dot(c, vec3(.3, .5, .2)) * wash * 2.4, .72 * w);
  c = clamp(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), 0., 1.); o = vec4(pow(c, vec3(1. / 2.2)) * dim, there); }`,
    })
    return { g, look }
  }, [uniforms, clear])
  useEffect(() => () => (made.g.dispose(), made.look.dispose()), [made])
  return <mesh geometry={made.g} material={made.look} frustumCulled={false} renderOrder={-3} raycast={() => null} />
}
