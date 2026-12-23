import type { EffectSound } from './effects'

/** The effects' sounds, made one at a time in a worker and kept; one asked for now goes before the rest. */
const made = new Map<EffectSound, AudioBuffer>()
const waiting = new Map<EffectSound, ((b: AudioBuffer, late: boolean) => void)[]>()
let queue: EffectSound[] = []
let worker: Worker | null = null
let making: EffectSound | null = null

function next() {
  const key = making ? undefined : queue.shift()
  if (!key || !worker) return
  making = key
  worker.postMessage(key)
}

/** Has a sound made, before the others when it is wanted `now`. */
function ask(key: EffectSound, now: boolean) {
  if (made.has(key) || making === key || typeof Worker === 'undefined') return
  queue = queue.filter((k) => k !== key)
  queue[now ? 'unshift' : 'push'](key)
  if (!worker) {
    worker = new Worker(new URL('./effects.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = ({ data: [l, r, sampleRate] }: MessageEvent<[Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>, number]>) => {
      const buffer = new AudioBuffer({ numberOfChannels: 2, length: l.length, sampleRate })
      buffer.copyToChannel(l, 0)
      buffer.copyToChannel(r, 1)
      made.set(making!, buffer)
      waiting.get(making!)?.forEach((f) => f(buffer, true))
      waiting.delete(making!)
      making = null
      next()
    }
  }
  next()
}

export const warm = (keys: readonly EffectSound[]) => keys.forEach((k) => ask(k, false))

/** calls `f` with the sound: at once when it is made, else as soon as it is (`late`) */
export function whenMade(key: EffectSound, f: (b: AudioBuffer, late: boolean) => void) {
  const buffer = made.get(key)
  if (buffer) return f(buffer, false)
  waiting.set(key, [...(waiting.get(key) ?? []), f])
  ask(key, true)
}
