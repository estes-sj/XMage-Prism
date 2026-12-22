import { describe, expect, it } from 'vitest'
import { cardByRef, clockTime, readLogLine, storyLog } from './logLine'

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

describe('storyLog', () => {
  it('keeps one line per event, with the life of a turn only when it moved', () => {
    const log = [
      'TURN 1 for Ann (40 - 40)', 'Ann skips Draw step', 'Ann puts 2 charge counters on Vivid Crag [1c8] as it enters the battlefield, remaining 2', 'Ann puts Vivid Crag [1c8] from hand onto the Battlefield', 'Ann plays Vivid Crag [1c8]', 'Ann skips attack',
      'TURN 2 for Bo (40 - 40)', 'Bo draws a card', 'Bo casts Warchief Giant [7ca] from hand', 'Bo puts Warchief Giant [7ca] from stack onto the Battlefield', 'Bo draws a card',
      'TURN 3 (extra) for Bo (40 - 37)',
    ]
    const story = storyLog(log)
    expect(story.map((l) => l.at)).toEqual([0, 4, 6, 8, 10, 11])
    expect(story.filter((l) => l.turn).map((l) => l.turn!.life)).toEqual(['', '', '40 · 37'])
    expect(story[5].turn).toMatchObject({ n: '3', extra: true, who: 'Bo' })
  })
  it('keeps a card put onto the battlefield without being played', () => {
    expect(storyLog(['Ann puts Forest [aa6] from hand onto the Battlefield', 'Ann plays Swamp [bb1]'])).toHaveLength(2)
  })
})
