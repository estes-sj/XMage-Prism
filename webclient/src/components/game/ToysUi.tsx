import { useState, type MouseEvent } from 'react'
import { create } from 'zustand'
import type { Card, Player, Toy } from '../../protocol/messages'
import { rollText, toysOf } from '../../lib/toys'
import { isCardRoll } from '../../lib/cardRolls'
import { useStore } from '../../state/store'
import { Modal } from './Modal'

/** The text dialog for a note or a counter's name, opened from the 3D table or a player panel. */
interface ToyEdit {
  title: string
  initial: string
  max: number
  multiline: boolean
  save: (text: string) => void
}

export const useToyEdit = create<{ editing: ToyEdit | null; open: (edit: ToyEdit) => void; close: () => void }>((set) => ({
  editing: null,
  open: (editing) => set({ editing }),
  close: () => set({ editing: null }),
}))

export function ToyEditor() {
  const editing = useToyEdit((s) => s.editing)
  const close = useToyEdit((s) => s.close)
  const [text, setText] = useState('')
  const [shown, setShown] = useState<ToyEdit | null>(null)
  // a newly opened dialog starts from its own text
  if (editing !== shown) {
    setShown(editing)
    setText(editing?.initial ?? '')
  }
  if (!editing) return null
  const save = () => {
    editing.save(text.trim())
    close()
  }
  const props = { value: text, maxLength: editing.max, autoFocus: true, 'data-testid': 'toy-text', onChange: (e: { target: { value: string } }) => setText(e.target.value) }
  return (
    <Modal
      title={editing.title}
      onClose={close}
      testId="toy-editor"
      footer={
        <button className="primary" onClick={save} data-testid="toy-save">
          Save
        </button>
      }
    >
      {editing.multiline ? <textarea rows={4} {...props} /> : <input {...props} onKeyDown={(e) => e.key === 'Enter' && save()} />}
      <p className="muted small-text">Everyone at the table sees it. Table toys are not part of the game: the engine does not know about them.</p>
    </Modal>
  )
}

/** What a toy says, the same on the 3D table and in a player panel. */
export function toyText(toy: Toy): string {
  if (toy.kind === 'die') return toy.sides === 2 ? `Coin: ${rollText(toy)}` : `d${toy.sides}: ${toy.value}`
  if (toy.kind === 'counter') return `${toy.text || 'Counter'}: ${toy.value}`
  return toy.text || 'Note'
}

/**
 * What clicking a toy does: shift removes it, a die rolls, a counter goes up one (right click: down one), a note opens
 * for editing. Spectators only look.
 */
export function useToyActions() {
  const toy = useStore((s) => s.toy)
  const canEdit = useStore((s) => !!s.game && !s.game.watching && !s.game.replay)
  const open = useToyEdit((s) => s.open)
  const click = (t: Toy, shift: boolean) => {
    if (!canEdit || isCardRoll(t)) return
    if (shift) return void toy('toyRemove', { id: t.id })
    if (t.kind === 'die') return void toy('diceRoll', { id: t.id })
    if (t.kind === 'counter') return void toy('toyUpdate', { id: t.id, value: t.value + 1 })
    open({ title: 'Edit the note', initial: t.text, max: 200, multiline: true, save: (text) => void toy('toyUpdate', { id: t.id, text }) })
  }
  const secondary = (t: Toy) => {
    if (canEdit && !isCardRoll(t) && t.kind === 'counter') void toy('toyUpdate', { id: t.id, value: t.value - 1 })
  }
  return { canEdit, click, secondary }
}

/** A player's toys in their 2D panel: the ones on the player and on their permanents. */
export function ToyChips({ player }: { player: Player }) {
  const toys = useStore((s) => s.game?.toys)
  const everyone = useStore((s) => s.game?.state?.players)
  const { canEdit, click, secondary } = useToyActions()
  if (!toys?.length || !everyone) return null
  const cards = new Map<string, Card>(player.battlefield.map((c) => [c.id, c]))
  const mine = toysOf(toys, player, everyone)
  if (!mine.length) return null
  const onClick = (t: Toy) => (e: MouseEvent) => {
    e.stopPropagation()
    click(t, e.shiftKey)
  }
  const onContext = (t: Toy) => (e: MouseEvent) => {
    e.preventDefault()
    secondary(t)
  }
  return (
    <div className="toy-chips" data-testid="toy-chips">
      {mine.map((t) => (
        <button
          key={t.id}
          data-toy-id={t.id}
          className={`toy-chip ${t.kind}`}
          disabled={!canEdit}
          title={`${cards.get(t.on)?.name ? `On ${cards.get(t.on)!.name}. ` : ''}Put there by ${t.owner}. ${canEdit ? 'Click to use, shift-click to remove.' : ''}`}
          onClick={onClick(t)}
          onContextMenu={onContext(t)}
        >
          {toyText(t)}
        </button>
      ))}
    </div>
  )
}

/**
 * On the flat board the dice and coins a card rolled show large in the middle of the table for a few seconds; the 3D
 * table lays them on the table instead. The engine decided each result, see lib/cardRolls.
 */
export function CardRolls() {
  const rolls = useStore((s) => s.game?.cardRolls)
  if (!rolls?.length) return null
  return (
    <div className="card-rolls" data-testid="card-rolls" aria-live="polite">
      {rolls.map((t) => (
        <div key={t.id} className={`card-roll-toy ${t.sides === 2 ? 'roll-coin' : 'roll-die'}`} data-testid="card-roll" title={`${t.owner}'s card rolled this`}>
          <b>{t.sides === 2 ? rollText(t) : t.value}</b>
          <small>
            {t.owner} · {t.sides === 2 ? 'coin' : `d${t.sides}`}
          </small>
        </div>
      ))}
    </div>
  )
}
