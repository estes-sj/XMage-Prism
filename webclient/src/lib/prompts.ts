import { useStore } from '../state/store'

/** The questions the page asks by itself, such as one after signing in, by the name they are counted under. A new one needs only a line here and `answered` in its buttons. */
export const PROMPTS = { highDetail: 'Switch to High detail?' }

/** Tells the server how one of them was answered, a word such as "yes" or "no". It counts the answer for the day, without the name. */
export function answered(prompt: keyof typeof PROMPTS, answer: string) {
  const { demo, remote, rpc } = useStore.getState()
  if (!demo && !remote) void rpc('promptAnswered', { prompt, answer }).catch(() => undefined)
}
