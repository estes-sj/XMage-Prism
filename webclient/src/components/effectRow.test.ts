import { describe, expect, it } from 'vitest'
import { effectRow } from './CardDetails'

describe('effectRow', () => {
  it('splits the source and the end of turn off a restriction line', () => {
    expect(effectRow("Can't be blocked this turn (Hraesvelgr of the First Brood)")).toEqual({ text: "Can't be blocked", source: 'Hraesvelgr of the First Brood', thisTurn: true })
    expect(effectRow("Can't attack or block (Pacifism)")).toEqual({ text: "Can't attack or block", source: 'Pacifism', thisTurn: false })
    expect(effectRow("Can't block")).toEqual({ text: "Can't block", source: '', thisTurn: false })
  })
})
