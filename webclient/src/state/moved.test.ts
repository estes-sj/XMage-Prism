import { expect, it, vi } from 'vitest'

const line = vi.hoisted(() => ({ status: (() => {}) as (status: string, code?: number) => void, drop: (() => {}) as () => void, hold: false }))
vi.mock('../net/gateway', async (real) => ({
  ...(await real<object>()),
  GatewayClient: class {
    constructor(_: unknown, status: typeof line.status) {
      line.status = status
    }
    async connect() {}
    close() {}
    call(type: string) {
      if (line.hold) return new Promise((_, no) => (line.drop = () => no(new Error('Connection closed'))))
      return Promise.resolve(type === 'connect' ? { connected: true, userName: 'Sam' } : type === 'lobby' ? { tables: [], bots: [] } : {})
    }
  },
}))
const { useStore, MOVED } = await import('./store')

it('says that the player went on elsewhere, also with a request still open', async () => {
  expect(await useStore.getState().connect('ws://x', 'Sam')).toBe(true)
  line.hold = true
  const asked = useStore.getState().startReplay('g')
  line.status('closed', 4002)
  line.drop()
  await asked
  await Promise.resolve()
  expect(useStore.getState().error).toBe(MOVED)
})
