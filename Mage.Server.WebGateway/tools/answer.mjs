// Puts an answer to feedback into a player's inbox, see InboxStore.java: node answer.mjs <container> <registered name, or a guest's number> <title of the feedback> <answer>
// A guest's number, guest-0123456789abcdef, is in the Discord post under Inbox.
// The player finds it at the next sign-in or reload. FEEDBACK_NAMES does the same in the lobby.
import { execFileSync } from 'node:child_process'

const [box, name, about, text] = process.argv.slice(2)
if (!text?.trim() || text.length > 2000) throw new Error('node answer.mjs <container> <registered name> <title> <answer, 2000 characters at most>')
const guest = /^guest-[0-9a-f]{16}$/.test(name)
const hex = Buffer.from(name).toString('hex')
const sh = (script, input) => execFileSync('docker', ['exec', '-i', box, 'sh', '-c', script], { input, encoding: 'utf8' })
if (guest && !sh(`ls saved/inbox/${name}.json 2>/dev/null || true`).trim()) throw new Error(`${name} is gone: a guest's inbox ends 30 days after the last feedback or answer`)
// a guest's name can be anyone's tomorrow; both files exist for accounts only, under the name's exact letters
if (!guest && !sh(`ls saved/recovery/${hex}.txt saved/seen/${hex}.json 2>/dev/null || true`).trim()) throw new Error(`${name} is not a registered name here (capital letters count)`)
const file = `saved/inbox/${guest ? name : hex}.json`
const list = JSON.parse(sh(`cat ${file} 2>/dev/null || echo '[]'`))
list.push({ feedback: '', about, text: text.trim(), at: Date.now(), read: false })
sh(`mkdir -p saved/inbox && cat > ${file}.tmp && mv ${file}.tmp ${file}`, JSON.stringify(list.slice(-50)))
console.log(`${name} has ${list.filter((m) => !m.read).length} unread`)
