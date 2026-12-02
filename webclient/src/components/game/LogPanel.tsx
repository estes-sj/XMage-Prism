import { useEffect, useRef, useState } from 'react'
import { Rich } from '../../lib/richText'
import { nameColor } from '../../lib/looks'
import { useUi } from '../../lib/useUi'
import { useStore } from '../../state/store'
import { CollapseIcon, ExpandIcon } from '../icons'

/** The game log and the chat, in tabs, newest at the bottom. */
export function LogPanel() {
  const log = useStore((s) => s.game?.log ?? [])
  const chat = useStore((s) => s.chat)
  const canChat = useStore((s) => !!s.game?.chatId)
  const sendChat = useStore((s) => s.sendChat)
  const tab = useUi((s) => s.logTab)
  const setTab = useUi((s) => s.setLogTab)
  const expanded = useUi((s) => s.logExpanded)
  const setExpanded = useUi((s) => s.setLogExpanded)
  const [text, setText] = useState('')
  const end = useRef<HTMLDivElement>(null)
  const lastChat = useRef(chat.length)
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' })
  }, [log.length, chat.length, tab])

  useEffect(() => {
    if (chat.length > lastChat.current && tab !== 'chat') setUnread((n) => n + chat.length - lastChat.current)
    lastChat.current = chat.length
  }, [chat.length, tab])

  return (
    <section className="log-panel" data-testid="log-panel">
      <header className="tabs">
        <button className={tab === 'log' ? 'on' : ''} onClick={() => setTab('log')}>
          Log
        </button>
        <button
          className={tab === 'chat' ? 'on' : ''}
          onClick={() => {
            setTab('chat')
            setUnread(0)
          }}
        >
          Chat{unread > 0 && <span className="count">{unread}</span>}
        </button>
        <button
          className="icon-btn log-expand"
          onClick={() => setExpanded(!expanded)}
          aria-pressed={expanded}
          title={expanded ? 'Give the card viewer and the stack their place back' : 'Let the log take the whole column'}
          aria-label={expanded ? 'Shrink the log' : 'Expand the log'}
          data-testid="log-expand"
        >
          {expanded ? <CollapseIcon size={15} /> : <ExpandIcon size={15} />}
        </button>
      </header>
      <div className="log-lines" data-testid={tab === 'log' ? 'log' : 'chat'}>
        {tab === 'log' &&
          log.map((line, i) => (
            <div key={i} className={`log-line ${/^turn \d+/i.test(line.replace(/<[^>]*>/g, '').trim()) ? 'turn' : ''}`}>
              <Rich html={line} />
            </div>
          ))}
        {tab === 'chat' &&
          chat.map((m, i) => (
            <div key={i} className="chat-line">
              {m.username && <strong style={{ color: nameColor(m.username) }}>{m.username}: </strong>}
              <Rich html={m.message ?? ''} />
            </div>
          ))}
        <div ref={end} />
      </div>
      {tab === 'chat' && (
        <form
          className="chat-form"
          onSubmit={(e) => {
            e.preventDefault()
            void sendChat(text)
            setText('')
          }}
        >
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={canChat ? 'Say something…' : 'Chat unavailable'} disabled={!canChat} />
        </form>
      )}
    </section>
  )
}
