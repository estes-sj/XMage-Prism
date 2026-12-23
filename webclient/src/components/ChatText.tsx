import { memo } from 'react'
import { cleanText } from '../lib/cleanText'
import { Rich } from '../lib/richText'
import { useSettings } from '../lib/useSettings'

/** What somebody wrote in a chat, without swear words unless Settings lets them through. Kept, as typing redraws the whole chat. */
export const ChatText = memo(function ChatText({ html }: { html: string }) {
  const clean = useSettings((s) => s.ui.cleanChat)
  return <Rich html={html} clean={clean ? cleanText : undefined} />
})
