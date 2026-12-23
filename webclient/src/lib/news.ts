import type { Game } from '../protocol/messages'

/** What a screen reader says after an update: whose turn begins, and every life total that changed. */
export function news(prev: Pick<Game, 'turn' | 'activePlayerId' | 'players'> | null, next: Pick<Game, 'turn' | 'activePlayerId' | 'players'> | null): string {
  if (!prev || !next || prev === next) return ''
  const out: string[] = []
  const active = next.players.find((p) => p.id === next.activePlayerId)
  if (active && (prev.turn !== next.turn || prev.activePlayerId !== next.activePlayerId)) out.push(`Turn ${next.turn}, ${active.you ? 'your turn' : `${active.name}’s turn`}.`)
  for (const p of next.players) {
    const before = prev.players.find((o) => o.id === p.id)?.life ?? p.life
    if (before !== p.life) out.push(`${p.you ? 'You have' : `${p.name} has`} ${p.life} life, ${Math.abs(p.life - before)} ${p.life < before ? 'less' : 'more'}.`)
  }
  return out.join(' ')
}
