import type { Chat } from '../protocol/messages'

/** The engine's words for a door: ChatSession and DisconnectReason. */
const DOOR = /^(?:<[^>]*>)*\s*(\S+)(?:<[^>]*>)*\s+(has joined|has lost connection|has left XMage.*|session expired|disconnected by another user intance)(?:<[^>]*>)*\s*$/

const list = (names: string[]) => (names.length < 3 ? names.join(' and ') : `${names.length} people`)

/** The chat with each run of comings and goings folded into one quiet line, dated by the last of them. */
export function foldDoors(chat: Chat[]): Chat[] {
  const out: Chat[] = []
  let run: { came: Set<string>; went: Set<string>; last: Chat } | null = null
  const close = () => {
    if (!run) return
    const { came, went, last } = run
    const names = [...new Set([...came, ...went])]
    const what = came.size && went.size ? 'came and went' : came.size ? 'came in' : 'left'
    out.push({ ...last, username: '', message: `${list(names)} ${what}`, messageType: 'STATUS' })
    run = null
  }
  for (const m of chat) {
    const door = m.username ? null : DOOR.exec(m.message ?? '')
    if (!door) {
      close()
      out.push(m)
      continue
    }
    run ??= { came: new Set(), went: new Set(), last: m }
    run.last = m
    ;(door[2] === 'has joined' ? run.came : run.went).add(door[1])
  }
  close()
  return out
}
