import { describe, expect, it } from 'vitest'
import { cardByRef, clockTime, readLogLine } from './logLine'

describe('readLogLine', () => {
  it('reads what real engine lines are about', () => {
    expect(readLogLine('TURN 1 for cheat300v1 (20 - 20)').kind).toBe('turn')
    expect(readLogLine('cheat300v1 casts Lightning Bolt [a21] targeting Zaradine').kind).toBe('cast')
    expect(readLogLine('cheat300v1 plays Mountain [1f2]').kind).toBe('land')
    expect(readLogLine('Attacker: Lightning Elemental [613] (4/1) blocked by Grizzly Bears [eb8] (2/2)').kind).toBe('attack')
    expect(readLogLine('Grizzly Bears [eb8] deals 2 damage to Lightning Elemental [613]').kind).toBe('damage')
    expect(readLogLine('Lightning Elemental [613] died').kind).toBe('death')
    expect(readLogLine('Zaradine draws seven cards').kind).toBe('draw')
    expect(readLogLine('cheat300v1 keeps hand').kind).toBe('info')
  })

  it('finds life gained and lost for the chip', () => {
    expect(readLogLine('cheat300v1 gains 1 life')).toEqual({ kind: 'gain', life: 1 })
    expect(readLogLine('Zaradine loses 3 life')).toEqual({ kind: 'loss', life: -3 })
  })
})

describe('cardByRef and clockTime', () => {
  it('finds a card by the start of its id', () => {
    expect(cardByRef('eb8', ['a21-x', 'eb83c1f0-1'])).toBe('eb83c1f0-1')
    expect(cardByRef('fff', ['a21-x'])).toBeNull()
  })
  it('writes hours and minutes', () => {
    expect(clockTime(new Date(2026, 0, 1, 9, 5).getTime())).toBe('9:05')
  })
})
