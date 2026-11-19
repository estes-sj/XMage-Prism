/**
 * The engine describes each row of a "distribute" prompt in its label: "Name [id], P/T: 2/7 - from 0 to 4 - default 4".
 * The limits are read back from that text, they are what the engine checks the answer against.
 */
export interface AmountLimits {
  min: number
  max: number
  value: number
}

export function parseAmountLabel(label: string): AmountLimits {
  const text = label.replace(/<[^>]*>/g, '')
  const range = /from (-?\d+) to (-?\d+)/.exec(text)
  const min = range ? Number(range[1]) : 0
  const max = range ? Number(range[2]) : Number.MAX_SAFE_INTEGER
  const given = /default (-?\d+)/.exec(text)
  const value = given ? Number(given[1]) : min
  return { min, max, value: Math.min(max, Math.max(min, value)) }
}

/** The engine splits the answer on spaces, a comma makes it one number and the answer is refused. */
export const amountAnswer = (values: number[]) => values.join(' ')
