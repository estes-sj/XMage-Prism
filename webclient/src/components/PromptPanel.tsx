import { useState } from 'react'
import { plainText, useStore } from '../state/store'
import { CardView } from './Card'

const QUICK_PASSES: [string, string][] = [
  ['PASS_PRIORITY_UNTIL_STACK_RESOLVED', 'Resolve stack'],
  ['PASS_PRIORITY_UNTIL_TURN_END_STEP', 'To end step'],
  ['PASS_PRIORITY_UNTIL_NEXT_MAIN_PHASE', 'To next main'],
  ['PASS_PRIORITY_UNTIL_MY_NEXT_TURN', 'To my turn'],
]

function NumberAnswer({ min, max, label, onSubmit }: { min: number; max: number; label: string; onSubmit: (n: number) => void }) {
  const [value, setValue] = useState(min)
  return (
    <div className="row">
      <label>
        {label}
        <input type="number" min={min} max={max} value={value} onChange={(e) => setValue(Number(e.target.value))} />
      </label>
      <button className="primary" disabled={value < min || value > max || Number.isNaN(value)} onClick={() => onSubmit(value)}>
        OK
      </button>
    </div>
  )
}

function MultiAmount({ labels, min, max, onSubmit }: { labels: string[]; min: number; max: number; onSubmit: (v: string) => void }) {
  const [values, setValues] = useState<number[]>(() => labels.map(() => 0))
  const total = values.reduce((a, b) => a + b, 0)
  return (
    <div className="col">
      {labels.map((l, i) => (
        <label key={i}>
          {plainText(l)}
          <input type="number" min={0} value={values[i]} onChange={(e) => setValues(values.map((v, j) => (j === i ? Number(e.target.value) : v)))} />
        </label>
      ))}
      <div className="muted">
        Total {total} (needs {min}–{max})
      </div>
      <button className="primary" disabled={total < min || total > max} onClick={() => onSubmit(values.join(','))}>
        OK
      </button>
    </div>
  )
}

export function PromptPanel() {
  const game = useStore((s) => s.game)
  const answerBoolean = useStore((s) => s.answerBoolean)
  const answerUuid = useStore((s) => s.answerUuid)
  const answerInteger = useStore((s) => s.answerInteger)
  const answerString = useStore((s) => s.answerString)
  const playerAction = useStore((s) => s.playerAction)
  const [filter, setFilter] = useState('')

  if (!game) return null
  const prompt = game.prompt
  if (!prompt) {
    return (
      <div className="prompt waiting">
        <div className="prompt-msg">{game.over ? 'The game is over.' : 'Waiting for the other player…'}</div>
        {game.info && <div className="muted">{game.info}</div>}
      </div>
    )
  }

  const e = prompt.event
  const message = plainText(e.message)

  return (
    <div className="prompt" data-prompt={prompt.type}>
      <div className="prompt-msg">{message || prompt.type}</div>

      {prompt.type === 'GAME_SELECT' && (
        <div className="col">
          <button className="primary" onClick={() => void answerBoolean(true)}>
            Pass / Done
          </button>
          {e.specialButton && (
            <button onClick={() => void answerString('special')}>{e.specialButton}</button>
          )}
          <div className="row wrap">
            {QUICK_PASSES.map(([action, label]) => (
              <button key={action} className="small" onClick={() => void playerAction(action)}>
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {prompt.type === 'GAME_ASK' && (
        <div className="row">
          <button className="primary" onClick={() => void answerBoolean(true)}>
            Yes
          </button>
          <button onClick={() => void answerBoolean(false)}>No</button>
        </div>
      )}

      {prompt.type === 'GAME_TARGET' && (
        <div className="col">
          {e.cards && e.cards.length > 0 && (
            <div className="zone-cards">
              {e.cards.map((c) => (
                <CardView key={c.id} card={c} small highlight={e.targets?.includes(c.id) ? 'target' : null} onClick={e.targets?.includes(c.id) ? () => void answerUuid(c.id) : undefined} />
              ))}
            </div>
          )}
          {!e.cards?.length && <div className="muted">Click a highlighted card or player.</div>}
          <div className="row">
            {e.flag === false && (
              <button className="primary" onClick={() => void answerBoolean(true)}>
                Done
              </button>
            )}
            {e.flag === false && <button onClick={() => void answerBoolean(false)}>Cancel</button>}
          </div>
        </div>
      )}

      {prompt.type === 'GAME_PLAY_MANA' && (
        <div className="col">
          <div className="muted">Click untapped lands, or the mana pool above.</div>
          <button onClick={() => void answerBoolean(false)}>Cancel</button>
        </div>
      )}

      {prompt.type === 'GAME_PLAY_XMANA' && <NumberAnswer min={0} max={99} label="X =" onSubmit={(n) => void answerInteger(n)} />}

      {prompt.type === 'GAME_GET_AMOUNT' && <NumberAnswer min={e.min ?? 0} max={e.max ?? 99} label="Amount" onSubmit={(n) => void answerInteger(n)} />}

      {prompt.type === 'GAME_GET_MULTI_AMOUNT' && (
        <MultiAmount labels={e.amountLabels ?? []} min={e.min ?? 0} max={e.max ?? 99} onSubmit={(v) => void answerString(v)} />
      )}

      {prompt.type === 'GAME_CHOOSE_CHOICE' && e.choice && (
        <div className="col">
          {Object.keys(e.choice.options).length > 12 && <input placeholder="Filter…" value={filter} onChange={(ev) => setFilter(ev.target.value)} />}
          <div className="choices">
            {Object.entries(e.choice.options)
              .filter(([, label]) => label.toLowerCase().includes(filter.toLowerCase()))
              .map(([key, label]) => (
                <button key={key} onClick={() => void answerString(key)}>
                  {plainText(label)}
                </button>
              ))}
          </div>
          {!e.choice.required && <button onClick={() => void answerBoolean(false)}>Cancel</button>}
        </div>
      )}

      {prompt.type === 'GAME_CHOOSE_ABILITY' && (
        <div className="choices">
          {(e.abilities ?? []).map((a) => (
            <button key={a.id} onClick={() => void answerUuid(a.id)}>
              {plainText(a.text)}
            </button>
          ))}
        </div>
      )}

      {prompt.type === 'GAME_CHOOSE_PILE' && (
        <div className="row">
          <button onClick={() => void answerBoolean(true)}>Pile 1</button>
          <button onClick={() => void answerBoolean(false)}>Pile 2</button>
        </div>
      )}
    </div>
  )
}
