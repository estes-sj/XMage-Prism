import { useEffect, useState } from 'react'
import { GameScreen } from '../components/game/GameScreen'
import type { Game, Prompt } from '../protocol/messages'
import { useStore } from '../state/store'

interface Fixture {
  name: string
  game: Game
  prompt: Prompt | null
}

const loaders = import.meta.glob<Fixture>('../fixtures/*.json', { import: 'default' })

export function fixtureNames(): string[] {
  return Object.keys(loaders).map((p) => /\/([^/]+)\.json$/.exec(p)![1])
}

/**
 * The game screen on a saved game from a real server, no connection needed:  /#/demo/swarm
 * `?noprompt` hides the pending prompt, `?hand=n` keeps only n cards in hand.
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
      const prompt = params.has('noprompt') ? null : fixture.prompt
      loadFixture(game, prompt && prompt.type === 'GAME_SELECT' ? prompt : prompt)
    })
  }, [name, loadFixture])

  if (error) return <div className="center bad">{error}</div>
  return <GameScreen />
}
