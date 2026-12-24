import { TOUCH } from './touch'

/** Hands something to the phone's own share sheet. False where there is none, or it was refused: copy or save it instead. */
export async function shareSheet(what: ShareData): Promise<boolean> {
  if (!TOUCH || !navigator.share || (what.files && !navigator.canShare?.(what))) return false
  try {
    await navigator.share(what)
    return true
  } catch (e) {
    // closed without sharing is an answer too
    return e instanceof DOMException && e.name === 'AbortError'
  }
}
