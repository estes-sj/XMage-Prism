import { lazy, Suspense, useEffect, useState } from 'react'
import { GameScreen } from '../components/game/GameScreen'
import type { Game, Prompt } from '../protocol/messages'
import { useStore } from '../state/store'

interface Fixture {
  name: string
  game: Game
  prompt: Prompt | null
}

// proposed screens drawn over the board, see demo/mock/Mock.tsx
const Mock = lazy(() => import('./mock/Mock').then((m) => ({ default: m.Mock })))
const Trial = lazy(() => import('./Trial').then((m) => ({ default: m.Trial })))
const dressGame = () => import('./mock/cards').then((m) => m.dressGame)
const stageMotion = () => import('./mock/motion/stage').then((m) => m.stageMotion)

const loaders = import.meta.glob<Fixture>('../fixtures/*.json', { import: 'default' })

export function fixtureNames(): string[] {
  return Object.keys(loaders).map((p) => /\/([^/]+)\.json$/.exec(p)![1])
}

/**
 * The game screen on a saved game from a real server, no connection needed:  /#/demo/swarm
 * `?noprompt` hides the pending prompt, `?hand=n` keeps only n cards in hand, `?players=3` to `6` copies the opponent into
 * more seats, to see how a bigger table is laid out (the copies take no turns). `?mock=<name>` draws a proposed screen over it.
 * `?trial` tries out the high-detail effects, see Trial.tsx.
 */
export function Demo({ name }: { name: string }) {
  const loadFixture = useStore((s) => s.loadFixture)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loader = loaders[`../fixtures/${name}.json`]
    if (!loader) {
      setError(`No fixture called "${name}". Available: ${fixtureNames().join(', ')}`)
      return
    }
    void loader().then((fixture) => {
      const params = new URLSearchParams(location.hash.split('?')[1] ?? '')
      let game = fixture.game
      const hand = Number(params.get('hand'))
      if (hand > 0) game = { ...game, hand: game.hand.slice(0, hand) }
      const players = Math.min(6, Number(params.get('players')))
      if (players > game.players.length) game = { ...game, players: [...game.players, ...copiesOfOpponent(game, players - game.players.length)] }
      const prompt = params.has('noprompt') ? null : fixture.prompt
      const mock = params.get('mock') ?? ''
      if (mock.startsWith('m-')) void Promise.all([dressGame(), stageMotion()]).then(([dress, stage]) => loadFixture(stage(dress(game)), prompt))
      else if (mock) void dressGame().then((dress) => loadFixture(dress(game), prompt))
      else loadFixture(game, prompt)
    })
  }, [name, loadFixture])

  if (error) return <div className="center bad">{error}</div>
  const params = new URLSearchParams(location.hash.split('?')[1] ?? '')
  const mock = params.get('mock')
  return (
    <>
      <GameScreen />
      {params.has('trial') && <Suspense fallback={null}><Trial /></Suspense>}
      {mock && (
        <Suspense fallback={null}>
          <Mock name={mock} />
        </Suspense>
      )}
    </>
  )
}

/** Copies of the first opponent with new ids, for `?players=`. */
export function copiesOfOpponent(game: Game, count: number): Game['players'] {
  const opponent = game.players.find((p) => !p.you)
  if (!opponent) return []
  return Array.from({ length: count }, (_, k) => {
    const id = (old: string) => `${old.slice(0, -2)}${String(k + 10).slice(-2)}`
    const cards = (list: typeof opponent.battlefield) => list.map((c) => ({ ...c, id: id(c.id) }))
    return { ...opponent, id: id(opponent.id), name: `${opponent.name} ${k + 2}`, active: false, hasPriority: false, battlefield: cards(opponent.battlefield), graveyard: cards(opponent.graveyard), exile: cards(opponent.exile), command: cards(opponent.command) }
  })
}
