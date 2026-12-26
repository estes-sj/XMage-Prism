import { useEffect, useRef, useState } from 'react'
import { calmOn, motionOn } from '../../lib/fx/useFx'
import { playKey } from '../../lib/sounds'
import { useSettings } from '../../lib/useSettings'
import type { Game } from '../../protocol/dto'
import { useStore } from '../../state/store'

const COMBAT = new Set(['BEGIN_COMBAT', 'DECLARE_ATTACKERS', 'DECLARE_BLOCKERS', 'FIRST_COMBAT_DAMAGE', 'COMBAT_DAMAGE', 'END_COMBAT'])

/** Whose combat begins with this update: null when none does, or when nobody there could attack. */
export function combatBegins(before: Game | null | undefined, now: Game | null | undefined): { id: string; you: boolean; name: string } | null {
  if (!before || !now || !COMBAT.has(now.step ?? '') || now.step === 'END_COMBAT') return null
  if (before.turn === now.turn && COMBAT.has(before.step ?? '') && before.step !== 'END_COMBAT') return null
  const p = now.players.find((x) => x.id === now.activePlayerId)
  if (!p?.battlefield.some((c) => c.canAttack || (c.types.includes('Creature') && !c.permanent?.tapped && !c.permanent?.summoningSick))) return null
  return { id: p.id, you: p.you, name: p.name }
}

const Sword = ({ side }: { side: 'left' | 'right' }) => (
  <g className={`cc-sword ${side}`}>
    <g transform={side === 'left' ? 'rotate(45)' : 'rotate(-45)'}>
      <path d="M-7 46V-96L0-116 7-96V46Z" fill="url(#cc-steel)" stroke="#1a1d22" strokeWidth="1.5" />
      <path d="M0-108V46" stroke="#6d7986" strokeWidth="2.5" />
      <path d="M-34 46q17 7 34 3 17 4 34-3l3 9q-18 8-37 4-19 4-37-4Z" fill="url(#cc-gold)" stroke="#3a2608" strokeWidth="1.2" />
      <path d="M-5 58H5V88H-5Z" fill="#4a2417" stroke="#1d0c06" />
      <path d="M-5 65 5 61M-5 73 5 69M-5 81 5 77" stroke="#8d5a35" strokeWidth="1.5" />
      <circle cy="95" r="9" fill="url(#cc-gold)" stroke="#3a2608" strokeWidth="1.2" />
      <circle cy="95" r="3.5" fill="#9c1f1a" />
    </g>
  </g>
)

/** Two swords cross over the table as a combat begins: large on your turn, when you may attack, small on another's. It takes no clicks. */
export function CombatCall() {
  const state = useStore((s) => s.game?.state)
  const mine = useStore((s) => !s.game?.watching && !s.game?.replay)
  const speed = useSettings((s) => s.ui.animSpeed) || 1
  const last = useRef(state)
  const [call, setCall] = useState<{ n: number; you: boolean; name: string } | null>(null)
  useEffect(() => {
    const begins = combatBegins(last.current, state)
    last.current = state
    if (!begins || document.hidden) return
    const you = begins.you && mine
    if (you) playKey('first_strike', 260 / speed, 0, 0.6)
    if (motionOn()) setCall((c) => ({ n: (c?.n ?? 0) + 1, you, name: begins.name }))
  }, [state, mine, speed])
  const n = call?.n
  useEffect(() => {
    if (!n) return
    const t = setTimeout(() => setCall(null), (call?.you ? 2100 : 1300) / speed)
    return () => clearTimeout(t)
  }, [n, speed])
  if (!call) return null
  return (
    <div key={call.n} className={`combat-call ${call.you ? 'you' : ''} ${calmOn() ? 'calm' : ''}`} style={{ '--t': `${(call.you ? 2100 : 1300) / speed}ms` } as React.CSSProperties} aria-hidden="true" data-testid="combat-call">
      <svg viewBox="-130 -100 260 200">
        <defs>
          <linearGradient id="cc-steel"><stop offset="0" stopColor="#f3f6fa" /><stop offset=".48" stopColor="#b9c4cf" /><stop offset=".52" stopColor="#7f8b98" /><stop offset="1" stopColor="#d5dde6" /></linearGradient>
          <linearGradient id="cc-gold" x2="0" y2="1"><stop offset="0" stopColor="#ffe7a3" /><stop offset=".5" stopColor="#c9912f" /><stop offset="1" stopColor="#7a4d12" /></linearGradient>
        </defs>
        <Sword side="left" />
        <Sword side="right" />
      </svg>
      <span>
        <b>{call.you ? 'Combat' : `${call.name}: combat`}</b>
        {call.you && <small>{state?.step === 'DECLARE_ATTACKERS' ? 'Choose your attackers' : 'Your attack is next'}</small>}
      </span>
    </div>
  )
}
