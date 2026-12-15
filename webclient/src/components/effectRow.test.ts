import { describe, expect, it } from 'vitest'
import { effectRow, nowRows } from './CardDetails'

describe('effectRow', () => {
  it('splits the source and the end of turn off a restriction line', () => {
    expect(effectRow("Can't be blocked this turn (Hraesvelgr of the First Brood)")).toEqual({ text: "Can't be blocked", source: 'Hraesvelgr of the First Brood', thisTurn: true })
    expect(effectRow("Can't attack or block (Pacifism)")).toEqual({ text: "Can't attack or block", source: 'Pacifism', thisTurn: false })
    expect(effectRow("Can't block")).toEqual({ text: "Can't block", source: '', thisTurn: false })
  })
})

describe('nowRows', () => {
  it('puts a card that restricts and boosts on one row, and a boost alone on its own', () => {
    const rows = nowRows({
      restrictions: ["Can't be blocked this turn (Hraesvelgr of the First Brood)"],
      ptChanges: [
        { source: 'Hraesvelgr of the First Brood', label: "Shiva's Aid", power: 1, toughness: 0, thisTurn: true },
        { source: 'Eris, Roar of the Storm', label: 'Prowess', power: 1, toughness: 1, thisTurn: true },
        { source: 'Eris, Roar of the Storm', label: 'Prowess', power: 1, toughness: 1, thisTurn: true },
        { source: 'Tragic Slip', label: '', power: -13, toughness: -13, thisTurn: true },
      ],
    } as never)
    expect(rows).toEqual([
      { source: 'Hraesvelgr of the First Brood', text: "Can't be blocked", pt: '+1/+0', thisTurn: true },
      { source: 'Eris, Roar of the Storm', text: 'Prowess', pt: '+2/+2', thisTurn: true },
      { source: 'Tragic Slip', text: 'Tragic Slip', pt: '-13/-13', thisTurn: true },
    ])
  })
})
