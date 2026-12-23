import { useStore } from '../state/store'
import { askText } from './ask'

/** Asks what happened and sends it to the people who run this server. The gateway adds the chat lines itself. */
export async function reportPlayer(name: string) {
  let said = ''
  let problem = ''
  for (;;) {
    const text = await askText(`Report ${name}`, problem || `Goes to the people who run this server, with the latest chat between you and ${name}. ${name} is not told.`, { label: 'What happened?', value: said, ok: 'Send report' })
    if (text === null) return
    said = text
    try {
      if (!said.trim()) throw new Error('Write in a few words what happened.')
      await useStore.getState().rpc('feedback', { type: 'Player Report', title: name, message: said })
      useStore.setState({ notice: { text: `Your report about ${name} was sent.`, ok: true, at: Date.now() } })
      return
    } catch (e) {
      // the question opens again with the text still in it
      problem = e instanceof Error ? e.message : String(e)
    }
  }
}
