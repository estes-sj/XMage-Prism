import { useEffect, useState } from 'react'
import { useStore } from '../../state/store'
import { Rich } from '../../lib/richText'

/** The server's message of the day, under the header like the original's bottom bar. Several messages page with "Next". */
export function Motd() {
  const rpc = useStore((s) => s.rpc)
  const [messages, setMessages] = useState<string[]>([])
  const [i, setI] = useState(0)
  useEffect(() => {
    void rpc<{ messages: string[] }>('serverMessages').then((r) => setMessages(r.messages), () => {})
  }, [rpc])
  if (messages.length === 0) return null
  return (
    <div className="motd arrive" data-testid="motd">
      <strong>Message of the day: </strong>
      <Rich html={messages[i % messages.length]} />
      {messages.length > 1 && (
        <button className="small" onClick={() => setI(i + 1)}>
          Next message
        </button>
      )}
    </div>
  )
}
