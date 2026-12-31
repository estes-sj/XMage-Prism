import { create } from 'zustand'

export interface AskButton<T extends string = string> {
  label: string
  value: T
  kind?: 'primary' | 'danger'
}

export interface AskRequest {
  title: string
  text?: string
  buttons: AskButton[]
  /** one text field; its value comes back with the button */
  input?: { label: string; type?: 'text' | 'password'; value?: string; maxLength?: number }
  /** the button Enter presses, by value; the first primary one if left out */
  enter?: string
}

interface Open extends AskRequest {
  id: number
  done: (answer: { value: string; text: string } | null) => void
}

/** Our own confirm and prompt: window.confirm shows nothing in a desktop shell or a tab that blocks dialogs, and answers no. */
export const useAsk = create<{ open: Open | null; queue: Open[] }>(() => ({ open: null, queue: [] }))

let ids = 0

function push(req: AskRequest): Promise<{ value: string; text: string } | null> {
  return new Promise((resolve) => {
    const item: Open = {
      ...req,
      id: ++ids,
      done: (answer) => {
        const [next, ...rest] = useAsk.getState().queue
        useAsk.setState({ open: next ?? null, queue: rest })
        resolve(answer)
      },
    }
    const s = useAsk.getState()
    if (s.open) useAsk.setState({ queue: [...s.queue, item] })
    else useAsk.setState({ open: item })
  })
}

/** Several buttons; the value of the one pressed, or null when closed with Escape or the ✕. */
export async function choose<T extends string>(title: string, text: string, buttons: AskButton<T>[]): Promise<T | null> {
  return ((await push({ title, text, buttons }))?.value ?? null) as T | null
}

/** Yes or Cancel. `danger` paints the yes button red, for what cannot be undone. */
export async function confirmBox(title: string, text: string, yes: string, opts: { danger?: boolean; no?: string } = {}): Promise<boolean> {
  const answer = await push({ title, text, buttons: [{ label: opts.no ?? 'Cancel', value: 'no' }, { label: yes, value: 'yes', kind: opts.danger ? 'danger' : 'primary' }], enter: 'yes' })
  return answer?.value === 'yes'
}

/** One text field. The text (maybe empty), or null when cancelled. */
export async function askText(title: string, text: string, field: { label: string; type?: 'text' | 'password'; value?: string; maxLength?: number; ok?: string }): Promise<string | null> {
  const answer = await push({ title, text, input: field, buttons: [{ label: 'Cancel', value: 'no' }, { label: field.ok ?? 'OK', value: 'ok', kind: 'primary' }], enter: 'ok' })
  return answer?.value === 'ok' ? answer.text : null
}
