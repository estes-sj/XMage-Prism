import { useTableArena } from '../../lib/tableArena'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useSeatColor } from '../../lib/seats'
import { plain, Rich, RulesLine } from '../../lib/richText'
import { isRoom, nameColor } from '../../lib/looks'
import { GLOSSARY } from '../../lib/keywords'
import { cardByRef, clockTime, readLogLine, storyLog, type LogKind, type StoryLine } from '../../lib/logLine'
import { motionOn } from '../../lib/fx/useFx'
import { useMuted } from '../../lib/reactions'
import { stableKeys } from '../../lib/stableKeys'
import { useCardIndex } from '../../lib/useCardIndex'
import { useSettings } from '../../lib/useSettings'
import { useUi } from '../../lib/useUi'
import { useDock } from '../../lib/seatLook'
import { useStore } from '../../state/store'
import type { Player } from '../../protocol/messages'
import { MenuButton } from '../MenuButton'
import { useTightColumn } from '../../lib/useShortScreen'
import { CollapseIcon, ExpandIcon } from '../icons'
import { ChatText } from '../ChatText'
import { PlayerName } from '../PlayerName'

type Tab = 'log' | 'chat' | 'commander' | 'rules'

// one empty list each, as a new one on every read would redraw the panel forever
const NO_TIMES: number[] = []
const NO_PLAYERS: Player[] = []

// a small picture for each kind of log line, in a 24×24 box
const GLYPH: Record<LogKind, string> = {
  turn: 'M12 3a9 9 0 109 9M12 7v5l3 3M21 3v6h-6',
  cast: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.3 6L12 16.4 6.6 19.4l1.3-6L3.4 9.3l6-.7z',
  land: 'M3 19l6-9 4 5 3-4 5 8z',
  enter: 'M4 12h12M11 6l6 6-6 6M20 4v16',
  attack: 'M14 4h6v6L9 21l-3-3zM5 15l4 4',
  block: 'M12 3l7 4v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7z',
  damage: 'M13 2L4 14h7l-1 8 9-12h-7z',
  death: 'M12 3a8 8 0 00-5 14v3h10v-3a8 8 0 00-5-14zM9 12h.01M15 12h.01',
  gain: 'M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z',
  loss: 'M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10zM9 11h6',
  draw: 'M7 3h10v18H7zM10 7h4',
  exile: 'M12 3v18M3 12h18M6 6l12 12M18 6L6 18',
  counter: 'M12 5v14M5 12h14',
  trigger: 'M12 2v6M12 16v6M4.9 4.9l4.2 4.2M14.9 14.9l4.2 4.2M2 12h6M16 12h6',
  result: 'M8 21h8M12 17v4M6 3h12v5a6 6 0 01-12 0z',
  info: 'M12 8h.01M11 12h1v5h1',
}

const tabsPlace = (tabs: HTMLElement | null) => useDock.setState({ tabs })
const bodyPlace = (body: HTMLElement | null) => useDock.setState({ body })

const QUICK_REPLIES = ['Good game!', 'gg', 'One moment', 'Thinking…', 'Nice play', 'Good luck, have fun']

/** The game log, chat, commander damage and a rules glossary, in tabs; the log as icons and card links, or as text. */
/** how many lines a folded log keeps: one in its box, all of them in a room (room.css) */
const LAST = 4

export function LogPanel({ dock }: { /** the side column's own: windows open here as tabs */ dock?: boolean }) {
  const docked = useDock((s) => (dock ? s.shown : null))
  const others = useDock((s) => (dock ? s.open.length : 0))
  const log = useStore((s) => s.game?.log ?? [])
  const logAt = useStore((s) => s.game?.logAt ?? NO_TIMES)
  const players = useStore((s) => s.game?.state?.players ?? NO_PLAYERS)
  const allChat = useStore((s) => s.chat)
  const muted = useMuted((s) => s.names)
  const chat = useMemo(() => allChat.filter((m) => !muted.includes(m.username ?? '')), [allChat, muted])
  const canChat = useStore((s) => !!s.game?.chatId)
  const sendChat = useStore((s) => s.sendChat)
  const tab = useUi((s) => s.logTab)
  const setTab = useUi((s) => s.setLogTab)
  const expanded = useUi((s) => s.logExpanded)
  const setExpanded = useUi((s) => s.setLogExpanded)
  const style = useSettings((s) => s.ui.logStyle)
  // in a room the log keeps out of its way until it is opened there
  const fold = isRoom(useTableArena()) ? 'roomLogFolded' : 'logFolded'
  // only the side column folds: a phone opens the whole panel, or not at all
  const small = useSettings((s) => s.ui[fold]) && !!dock
  // folded, it takes no windows: they float over the table instead of pushing the column open
  const folded = small && !docked
  const setUi = useSettings((s) => s.setUi)
  const index = useCardIndex()
  const color = useSeatColor()
  const [text, setText] = useState('')
  const [find, setFind] = useState('')
  const box = useRef<HTMLDivElement>(null)
  // reading back up the log: new lines do not pull it down, a pill counts them instead
  const pinned = useRef(true)
  const lastTop = useRef(0)
  const [missed, setMissed] = useState(0)
  const lastCount = useRef(0)
  const lastChat = useRef(chat.length)
  const [unread, setUnread] = useState(0)

  const commanders = players.some((p) => [...p.command, ...p.battlefield].some((c) => c.commander))
  const tabs: [Tab, string][] = [['log', 'Log'], ['chat', 'Chat'], ...(commanders ? [['commander', 'Damage'] as [Tab, string]] : []), ['rules', 'Rules']]
  const shown: Tab = tabs.some(([t]) => t === tab) ? tab : 'log'

  const count = shown === 'log' ? log.length : shown === 'chat' ? chat.length : 0
  const toEnd = (smooth = false) => {
    if (box.current) box.current.scrollTo({ top: box.current.scrollHeight, behavior: smooth && motionOn() ? 'smooth' : 'auto' })
    pinned.current = true
    setMissed(0)
  }
  useEffect(() => {
    const added = count - lastCount.current
    lastCount.current = count
    if (shown !== 'log' && shown !== 'chat') return
    if (pinned.current || folded || added <= 0) toEnd(added > 0 && added < 4)
    else setMissed((n) => n + added)
  }, [count, shown, folded])
  // a new tab or a fold starts at the newest line
  useEffect(() => toEnd(), [shown, folded])
  // the box shrinks when the panels around it change: keep the newest line in view
  useEffect(() => {
    const el = box.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const watch = new ResizeObserver(() => {
      if (pinned.current) el.scrollTop = el.scrollHeight
    })
    watch.observe(el)
    return () => watch.disconnect()
  }, [])

  useEffect(() => {
    if (chat.length > lastChat.current && shown !== 'chat') setUnread((n) => n + chat.length - lastChat.current)
    lastChat.current = chat.length
  }, [chat.length, shown])

  const cards = (ref: string) => cardByRef(ref, index.keys())
  // the times line up from the end: both lists are trimmed alike, but the times may have started later
  const timeOf = (i: number) => logAt[logAt.length - (log.length - i)]
  // a key that survives the list being trimmed from the front, so only a new line mounts
  const keys = stableKeys(log, (h, i) => `${timeOf(i) ?? 0}|${h}`)
  // the story keeps one line per event; the Text view shows the engine's own lines
  const story = useMemo(() => (style === 'text' ? null : storyLog(log.map(plain))), [log, style])
  const line = (html: string, i: number, turn?: StoryLine['turn']) => {
    const isTurn = /^turn \d+/i.test(plain(html).trim())
    if (style === 'text') {
      return (
        <div key={keys[i]} className={`log-line ${isTurn ? 'turn' : ''}`}>
          <Rich html={html} />
        </div>
      )
    }
    if (turn) {
      const owner = players.find((p) => p.name === turn.who)
      return (
        <div key={keys[i]} className="log-line visual turn" style={owner ? ({ '--seat': color(owner.id) } as CSSProperties) : undefined}>
          <span className="log-turn">
            Turn {turn.n} <b>{turn.who}</b>
            {turn.extra && ' · extra'}
          </span>
          {turn.life && <span className="log-life" title="Life totals">{turn.life}</span>}
        </div>
      )
    }
    const text = plain(html)
    const info = readLogLine(text)
    const at = timeOf(i)
    // the longest name first, so "Ann" does not take the lines of "Annie"
    const who = [...players].sort((a, b) => b.name.length - a.name.length).find((p) => text.startsWith(`${p.name} `))
    return (
      <div key={keys[i]} className={`log-line visual k-${info.kind} ${isTurn ? 'turn' : ''} ${who ? 'seated' : ''}`} style={who ? ({ '--seat': color(who.id) } as CSSProperties) : undefined}>
        <svg className="log-glyph" viewBox="0 0 24 24" aria-hidden>
          <path d={GLYPH[info.kind]} />
        </svg>
        <span className="log-text">
          <Rich html={html} cards={cards} />
          {info.life !== null && <span className={`life-chip ${info.life > 0 ? 'gain' : 'loss'}`}>{info.life > 0 ? `+${info.life}` : `−${-info.life}`}</span>}
        </span>
        <time className="log-time">{at ? clockTime(at) : ''}</time>
      </div>
    )
  }

  // four tabs fill a narrow column: the panel's own buttons share one
  const squeezed = (useTightColumn() && tabs.length > 3) || others > 0

  const chatKeys = stableKeys(chat, (m) => `${m.time}|${m.username}|${m.message}`)
  let body: ReactNode = null
  if (shown === 'log' && !log.length)
    body = <p className="log-empty">No actions yet</p>
  else if (shown === 'log') {
    const all = story ?? log.map((_, at): StoryLine => ({ at }))
    body = (folded ? all.slice(-LAST) : all).map((l) => line(log[l.at], l.at, l.turn))
  }
  else if (shown === 'chat')
    body = (folded ? chat.slice(-LAST) : chat).map((m, i) => (
      <div key={chatKeys[folded ? Math.max(0, chat.length - LAST) + i : i]} className="chat-line">
        {m.username && (
          <PlayerName name={m.username}>
            <strong style={{ color: nameColor(m.username) }}>{m.username}: </strong>
          </PlayerName>
        )}
        <ChatText html={m.message ?? ''} />
      </div>
    ))
  else if (shown === 'commander') body = <CommanderDamage />
  else
    body = (
      <>
        <input className="glossary-find" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find a rule or keyword…" aria-label="Find a rule or keyword" />
        {GLOSSARY.filter((g) => !find || `${g.name} ${g.text}`.toLowerCase().includes(find.toLowerCase())).map((g) => (
          <div key={g.name} className="glossary-entry">
            <b>
              <RulesLine text={g.name} size={12} />
            </b>
            <p>
              <RulesLine text={g.text} size={12} />
            </p>
          </div>
        ))}
      </>
    )

  return (
    <section className={`log-panel ${folded ? 'folded' : ''}`} data-testid="log-panel">
      <header className="tabs">
        <div className="side-tabs" role="tablist" aria-label="Side panels">
        {tabs.map(([t, label], at) => (
          <button
            key={t}
            role="tab"
            aria-selected={shown === t && !docked}
            tabIndex={shown === t ? 0 : -1}
            className={shown === t && !docked ? 'on' : ''}
            onClick={() => {
              useDock.setState({ shown: null })
              setTab(t)
              if (t === 'chat') setUnread(0)
            }}
            onKeyDown={(e) => {
              // the arrow keys move along the tabs
              if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
              const next = (at + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length
              useDock.setState({ shown: null })
              setTab(tabs[next][0])
              e.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role=tab]')[next]?.focus()
            }}
            data-testid={`side-tab-${t}`}
          >
            {label}
            {t === 'chat' && unread > 0 && <span className="count">{unread}</span>}
          </button>
        ))}
        {dock && <span className="dock-tabs" ref={small ? undefined : tabsPlace} />}
        </div>
        {squeezed ? (
          <MenuButton className="icon-btn log-more" label="More" testId="log-more" face="⋯">
            {(close) => (
              <>
                {shown === 'log' && (
                  <button role="menuitem" onClick={() => (close(), setUi({ logStyle: style === 'visual' ? 'text' : 'visual' }))}>
                    {style === 'visual' ? 'Show the log as the engine writes it' : 'Show the log with icons'}
                  </button>
                )}
                <button role="menuitem" onClick={() => (close(), setExpanded(!expanded))}>
                  {expanded ? 'Give the stack its place back' : 'Let the log take the whole column'}
                </button>
                <button role="menuitem" onClick={() => (close(), setUi({ [fold]: !folded }))}>
                  {folded ? 'Open the log' : 'Fold the log'}
                </button>
              </>
            )}
          </MenuButton>
        ) : (
          <>
        {shown === 'log' && (
          <button className="log-style" onClick={() => setUi({ logStyle: style === 'visual' ? 'text' : 'visual' })} title={style === 'visual' ? 'Show the log as the engine writes it' : 'Show the log with icons, card links and times'} data-testid="log-style">
            {style === 'visual' ? 'Text' : 'Visual'}
          </button>
        )}
        <button
          className="icon-btn log-expand"
          onClick={() => setExpanded(!expanded)}
          aria-pressed={expanded}
          title={expanded ? 'Give the stack its place back' : 'Let the log take the whole column'}
          aria-label={expanded ? 'Shrink the log' : 'Expand the log'}
          data-testid="log-expand"
        >
          {expanded ? <CollapseIcon size={15} /> : <ExpandIcon size={15} />}
        </button>
        <button
          className={`icon-btn log-fold ${folded ? 'on' : ''}`}
          onClick={() => setUi({ [fold]: !folded })}
          aria-pressed={folded}
          title={folded ? 'Open the log and chat again' : 'Fold the log and chat small, so the stack has the column'}
          aria-label={folded ? 'Open the log' : 'Fold the log'}
          data-testid="log-fold"
        >
          <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden>
            <path d={folded ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} />
          </svg>
        </button>
          </>
        )}
      </header>
      {dock && <div className="dock-body" ref={small ? undefined : bodyPlace} hidden={!docked} tabIndex={0} />}
      <div
        hidden={!!docked}
        className="log-lines"
        role="tabpanel"
        data-testid={shown === 'log' ? 'log' : shown}
        ref={box}
        onScroll={(e) => {
          const el = e.currentTarget
          const atEnd = el.scrollHeight - el.scrollTop - el.clientHeight < 24
          // only a scroll up lets go: the smooth scroll to a new line passes through spots short of the end
          if (atEnd) pinned.current = true
          else if (el.scrollTop < lastTop.current - 1) pinned.current = false
          lastTop.current = el.scrollTop
          if (pinned.current && missed) setMissed(0)
        }}
      >
        {body}
        {missed > 0 && (
          <button className="log-new" onClick={() => toEnd()} data-testid="log-new">
            {missed} new {missed === 1 ? 'line' : 'lines'} ↓
          </button>
        )}
      </div>
      {shown === 'chat' && !folded && !docked && canChat && (
        // typing is slow on a phone: the common lines in one tap (shown on the phone table only, phone.css)
        <div className="quick-replies" role="group" aria-label="Quick replies">
          {QUICK_REPLIES.map((q) => (
            <button key={q} type="button" className="small" onClick={(e) => (e.currentTarget.blur(), void sendChat(q))}>
              {q}
            </button>
          ))}
        </div>
      )}
      {shown === 'chat' && !folded && !docked && (
        <form
          className="chat-form"
          onSubmit={(e) => {
            e.preventDefault()
            void sendChat(text)
            setText('')
          }}
        >
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder={canChat ? 'Say something…' : 'Chat unavailable'} disabled={!canChat} />
        </form>
      )}
    </section>
  )
}

/** Combat damage each player has taken from each commander, 21 from one is lethal. */
function CommanderDamage() {
  const players = useStore((s) => s.game?.state?.players ?? NO_PLAYERS)
  const rows = useMemo(() => {
    const out: { commander: string; owner: string; taken: { name: string; damage: number }[] }[] = []
    for (const p of players) {
      for (const c of [...p.command, ...p.battlefield, ...p.graveyard, ...p.exile]) {
        if (!c.commander) continue
        out.push({ commander: c.name, owner: p.name, taken: players.filter((o) => o !== p).map((o) => ({ name: o.name, damage: c.commanderInfo?.damage[o.name] ?? 0 })) })
      }
    }
    return out
  }, [players])
  return (
    <div className="cmdr-table" data-testid="commander-damage">
      {rows.map((r) => (
        <div key={`${r.owner}-${r.commander}`} className="cmdr-row">
          <b>{r.commander}</b>
          <small style={{ color: nameColor(r.owner) }}>{r.owner}</small>
          <div className="cmdr-taken">
            {r.taken.map((t) => (
              <span key={t.name} className={`chip ${t.damage >= 18 ? 'danger' : ''}`} title={`${t.name} has taken ${t.damage} from ${r.commander}`}>
                {t.name}: {t.damage}/21
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
