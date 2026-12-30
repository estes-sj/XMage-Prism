import { beforeEach, expect, it, vi } from 'vitest'

const { calls, answer } = vi.hoisted(() => ({ calls: [] as [string, unknown][], answer: { is: 'back' as string | null } }))
vi.mock('../lib/ask', async (real) => ({ ...(await real<object>()), choose: async () => answer.is }))
vi.mock('../net/gateway', async (real) => ({
  ...(await real<object>()),
  GatewayClient: class {
    async call(type: string, payload?: { concede?: boolean }) {
      calls.push([type, payload])
      if (type === 'lobby') return { tables: [], bots: [] }
      if (type === 'botGame') return payload?.concede ? {} : { gameId: 'old', others: ['Vorrik'] }
      return type === 'createTable' ? { table: { id: 't' } } : { chatId: null }
    }
  },
}))
const { useStore } = await import('./store')

const asked = () => calls.map(([type]) => type)
const start = (seat: string) => useStore.getState().createTable({ seats: [seat, 'HUMAN'] } as never)
beforeEach(() => void (calls.length = 0))

it('goes back to the running game with computers and makes no table', async () => {
  answer.is = 'back'
  expect(await start('COMPUTER_MAD')).toBe(false)
  expect(calls).toEqual([['botGame', undefined], ['botGame', { back: true }]])
})

it('makes no table when the question is closed', async () => {
  answer.is = null
  expect(await start('COMPUTER_MAD')).toBe(false)
  expect(asked()).toEqual(['botGame'])
})

it('concedes the old game before the new table', async () => {
  answer.is = 'concede'
  expect(await start('COMPUTER_MAD')).toBe(true)
  expect(asked().slice(0, 3)).toEqual(['botGame', 'botGame', 'createTable'])
})

it('asks nothing for a table of people', async () => {
  await start('HUMAN')
  expect(asked()).not.toContain('botGame')
})
