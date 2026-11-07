import { useEffect, useRef, useState } from 'react'
import { plainText, useStore } from '../state/store'

export function ChatPanel() {
  const chat = useStore((s) => s.chat)
  const log = useStore((s) => s.game?.log ?? [])
  const canChat = useStore((s) => !!s.game?.chatId)
  const sendChat = useStore((s) => s.sendChat)
  const [text, setText] = useState('')
  const end = useRef<HTMLDivElement>(null)

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' })
  }, [chat.length, log.length])

  return (
    <div className="chat">
      <div className="chat-lines">
        {log.slice(-30).map((l, i) => (
          <div key={`l${i}`} className="log-line">
            {l}
          </div>
        ))}
        {chat.map((m, i) => (
          <div key={`c${i}`} className="chat-line">
            {m.username && <strong>{m.username}: </strong>}
            {plainText(m.message)}
          </div>
        ))}
        <div ref={end} />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void sendChat(text)
          setText('')
        }}
      >
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={canChat ? 'Say something…' : 'Chat unavailable'} disabled={!canChat} />
      </form>
    </div>
  )
}
