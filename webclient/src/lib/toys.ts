import type { Player, Toy } from '../protocol/messages'

/** The commands that change table toys, the same names the gateway takes. */
export type ToyCommand = 'toyAdd' | 'toyMove' | 'toyUpdate' | 'toyRemove' | 'diceRoll'

export interface ToyPayload {
  id?: string
  kind?: Toy['kind']
  on?: string
  x?: number
  z?: number
  sides?: number
  value?: number
  text?: string
}

/** Text for a die's result, as the gateway writes it in the chat. */
export function rollText(toy: Pick<Toy, 'sides' | 'value'>): string {
  return toy.sides === 2 ? (toy.value === 1 ? 'Heads' : 'Tails') : String(toy.value)
}

/**
 * The offline demo's stand-in for the gateway's TableToys: applies one command to the list. In a real game the gateway
 * does this and sends the new list to everyone.
 */
export function applyToy(toys: Toy[], command: ToyCommand, p: ToyPayload, owner: string, random = Math.random): Toy[] {
  const roll = (sides: number) => 1 + Math.floor(random() * sides)
  const change = (fn: (t: Toy) => Toy) => toys.map((t) => (t.id === p.id ? fn(t) : t))
  switch (command) {
    case 'toyAdd': {
      const kind = p.kind ?? 'note'
      const sides = kind === 'die' ? (p.sides ?? 6) : 0
      const value = kind === 'die' ? roll(sides) : kind === 'counter' ? (p.value ?? 0) : 0
      return [...toys, { id: `${Date.now()}-${toys.length}`, kind, on: p.on ?? '', x: p.x ?? 0, z: p.z ?? 0, sides, value, text: p.text ?? '', owner, rolls: 0 }]
    }
    case 'toyMove':
      return change((t) => ({ ...t, on: p.on ?? t.on, x: p.x ?? t.x, z: p.z ?? t.z }))
    case 'toyUpdate':
      return change((t) => ({ ...t, value: t.kind === 'counter' ? (p.value ?? t.value) : t.value, text: p.text ?? t.text }))
    case 'toyRemove':
      return toys.filter((t) => t.id !== p.id)
    case 'diceRoll':
      return change((t) => (t.kind === 'die' ? { ...t, value: roll(t.sides), rolls: t.rolls + 1 } : t))
  }
}

/**
 * The toys shown with a player: those on the player, on their permanents, and the toys they put on a card that has left
 * the battlefield since, so a toy never becomes invisible while it still counts on the table.
 */
export function toysOf(toys: Toy[], player: Player, everyone: Player[]): Toy[] {
  const own = new Set(player.battlefield.map((c) => c.id))
  const anchors = new Set(everyone.flatMap((p) => [p.id, ...p.battlefield.map((c) => c.id)]))
  return toys.filter((t) => t.on === player.id || own.has(t.on) || (!anchors.has(t.on) && t.owner === player.name))
}
