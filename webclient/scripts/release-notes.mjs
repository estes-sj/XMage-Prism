// Prints the notes of a release from What's Changed: node webclient/scripts/release-notes.mjs v0.9.5
// The release build puts them on the GitHub release. A rehearsal like v0.9.5-rc.1 gets those of its version.
import { CHANGES } from '../src/changelog.ts'

const version = (process.argv[2] ?? '').replace(/^v/, '').replace(/-.*/, '')
const change = CHANGES.find((c) => c.version === version)
if (!change) throw new Error(`What's Changed has no version "${version}"`)

const list = (title, lines) => (lines.length ? [`## ${title}`, '', ...lines.map((l) => `- ${l}`), ''] : [])
const of = (kind) => change.items.filter((i) => i.kind === kind).map((i) => i.text)
const highlights = (change.highlights ?? []).map((h) => `**${h.title}.** ${h.text}`)
const summary = (change.summary ?? []).map((s) => `**${s.title}.** ${s.text}`)
console.log([...list('Highlights', highlights), ...list('In short', summary), ...list('New', of('feature')), ...list('Fixed', of('fix'))].join('\n'))
