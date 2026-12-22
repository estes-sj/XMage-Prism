import type { Game, GameEnd } from '../protocol/messages'

/** What is worth telling about a game once it is over, gathered as it goes. */
export interface Story {
  /** the turn the game was on last */
  turn: number
  /** the most life one player lost at once */
  hit: { name: string; amount: number; turn: number } | null
  /** who had the most life last, and since which turn */
  leader: { name: string; turn: number } | null
}

const EMPTY: Story = { turn: 0, hit: null, leader: null }

/** Whether life can have been lost or gained yet: a gauntlet game sets yours before anyone has played a card. */
export const begun = (g: Pick<Game, 'players' | 'stack'>) => !!g.stack?.length || g.players.some((p) => (p.battlefield?.length ?? 1) > 0)

/** The story after one more update. */
export function tell(story: Story = EMPTY, prev: Game | null, next: Game | null): Story {
  if (!prev || !next || prev === next) return story
  let { hit, leader } = story
  for (const p of next.players) {
    if (!begun(prev)) break
    const lost = (prev.players.find((o) => o.id === p.id)?.life ?? p.life) - p.life
    if (lost > (hit?.amount ?? 0)) hit = { name: p.name, amount: lost, turn: next.turn }
  }
  const [first, second] = next.players.filter((p) => !p.left).sort((a, b) => b.life - a.life)
  // a tie leaves the lead where it was, and the last one left did not take it by life
  if (second && first.life > second.life && first.name !== leader?.name) leader = { name: first.name, turn: next.turn }
  return hit === story.hit && leader === story.leader && next.turn === story.turn ? story : { turn: next.turn, hit, leader }
}

/** The lines on the result card: the turn the winner took the lead for good, the biggest hit, the most commander damage. */
export function storyLines(story: Story | undefined, end: Pick<GameEnd, 'players'>, winner: string | null): { label: string; text: string }[] {
  const out: { label: string; text: string }[] = []
  if (story?.leader && winner && story.leader.name === winner) out.push({ label: 'Turning point', text: `turn ${story.leader.turn}, ${winner} took the lead for good` })
  if (story?.hit) out.push({ label: 'Biggest hit', text: `${story.hit.amount} to ${story.hit.name} on turn ${story.hit.turn}` })
  const dealt = end.players
    .flatMap((p) => [...p.command, ...p.battlefield, ...p.graveyard, ...p.exile])
    .flatMap((c) => Object.entries(c.commanderInfo?.damage ?? {}).map(([to, n]) => ({ name: c.name, to, n })))
    .sort((a, b) => b.n - a.n)[0]
  if (dealt?.n) out.push({ label: 'Commander damage', text: `${dealt.n} from ${dealt.name} to ${dealt.to}` })
  return out
}
