import { useEffect, useState } from 'react'
import { useStore } from '../../state/store'
import { Rich } from '../../lib/richText'

/** The server's messages, asked again each minute, as often as the server reads its file. Lines that start with "!" are alerts. `released` is a version that came out in the last hours. */
export function useServerMessages(on = true) {
  const rpc = useStore((s) => s.rpc)
  const [messages, setMessages] = useState<string[]>([])
  const [released, setReleased] = useState('')
  useEffect(() => {
    if (!on) return
    const load = () => void rpc<{ messages: string[]; released?: string }>('serverMessages').then((r) => (setMessages(r.messages), setReleased(r.released ?? '')), () => {})
    load()
    const timer = setInterval(load, 60_000)
    return () => clearInterval(timer)
  }, [rpc, on])
  return { alerts: messages.filter((m) => m.startsWith('!')).map((m) => m.slice(1)), motd: messages.filter((m) => !m.startsWith('!')), released }
}

/** The server's message of the day, under the header like the original's bottom bar. Several messages page with "Next". */
export function Motd({ messages }: { messages: string[] }) {
  const [i, setI] = useState(0)
  if (messages.length === 0) return null
  return (
    <div className="motd arrive" data-testid="motd">
      <strong>Message of the day</strong>
      <Rich html={messages[i % messages.length]} />
      {messages.length > 1 && (
        <button className="small" onClick={() => setI(i + 1)}>
          Next message
        </button>
      )}
    </div>
  )
}
