import { expect, test } from 'vitest'
import { isWaiting } from './TablesPanel'

test('a table whose start failed holds nobody back', () => {
  const at = (state: string, tournament = false) => isWaiting({ state, tournament })
  expect([at('WAITING'), at('READY_TO_START'), at('STARTING'), at('DUELING'), at('WAITING', true)]).toEqual([true, true, false, false, false])
})
