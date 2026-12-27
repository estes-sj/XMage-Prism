import { expect, it, vi } from 'vitest'

const { calls, answer } = vi.hoisted(() => ({ calls: [] as [string, unknown][], answer: { yes: true } }))
vi.mock('../lib/ask', async (real) => ({ ...(await real<object>()), confirmBox: async () => answer.yes }))
vi.mock('../net/gateway', async (real) => ({
  ...(await real<object>()),
  GatewayClient: class {
    async call(type: string, payload?: { seats?: unknown }) {
      calls.push([type, payload])
      if (type === 'lobby') return { tables: [], bots: [] }
      return type === 'rematch' && !payload?.seats ? { seats: ['BOT:OxideV2', 'HUMAN'] } : {}
    }
  },
}))
const { useStore } = await import('./store')

const seatsSent = () => calls.filter(([type]) => type === 'rematch').map(([, p]) => (p as { seats?: unknown }).seats)

it('asks for the computer when the bot of a rematch is not free, and makes no table after a no', async () => {
  useStore.setState({ serverState: { bots: ['OxideV2'] } as never })
  answer.yes = false
  await useStore.getState().rematch('t')
  expect(seatsSent()).toEqual([undefined])
  answer.yes = true
  await useStore.getState().rematch('t')
  expect(seatsSent()).toEqual([undefined, undefined, ['COMPUTER_MAD', 'HUMAN']])
})
