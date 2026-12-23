import { RATE, renderEffect, type EffectSound } from './effects'

const self = globalThis as unknown as { onmessage: (e: MessageEvent<EffectSound>) => void; postMessage: (data: unknown, transfer: Transferable[]) => void }
self.onmessage = ({ data }) => {
  const [l, r] = renderEffect(data)
  self.postMessage([l, r, RATE], [l.buffer, r.buffer])
}
