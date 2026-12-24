import { shareSheet } from './share'
import { TOUCH } from './touch'

/**
 * Saves what is on the screen as a PNG, the page with its dialogs and the 3D table, or one element. html-to-image is loaded only when a
 * player takes one.
 */
export async function saveScreenshot(name: string, el = document.body): Promise<void> {
  const { toPng } = await import('html-to-image')
  const url = await toPng(el, {
    ...(el === document.body && { width: window.innerWidth, height: window.innerHeight }),
    pixelRatio: Math.min(2, window.devicePixelRatio || 1),
    backgroundColor: getComputedStyle(el).backgroundColor,
    // every card picture is /img?u=..., without the query they would all be taken for the first one
    includeQueryParams: true,
  })
  // a phone's own sheet sends the picture on, or saves it to the photos
  if (TOUCH && (await shareSheet({ files: [new File([await (await fetch(url)).blob()], name, { type: 'image/png' })] }))) return
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
}

/** Saves the result card as a picture: a copy without its buttons, whole whatever the screen's size, with the winner's or loser's face. */
export async function saveResult(card: HTMLElement, face: string, name: string): Promise<void> {
  const box = document.createElement('div')
  box.className = `${card.parentElement?.className.replace(/modal-backdrop|aside/g, '') ?? 'end-card'} share-card`
  const copy = card.cloneNode(true) as HTMLElement
  copy.querySelectorAll('.modal-foot, .modal-head button').forEach((el) => el.remove())
  const portrait = new Image()
  portrait.src = face
  copy.querySelector('.modal-head')?.prepend(portrait)
  const brand = document.createElement('p')
  brand.className = 'share-brand'
  brand.textContent = 'XMage Prism'
  copy.append(brand)
  box.append(copy)
  document.body.append(box)
  try {
    await saveScreenshot(name, copy)
  } finally {
    box.remove()
  }
}

/** xmage-turn-7-2026-11-20-1530.png */
export function screenshotName(turn: number | undefined, now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`
  return `xmage-${turn ? `turn-${turn}-` : ''}${stamp}.png`
}
