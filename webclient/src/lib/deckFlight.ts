/** A card picked in the deck editor's browser flies into the pile it joins. The browser marks where it left from; the pile flies it in. */
let launch: { name: string; rect: DOMRect; src: string; at: number } | null = null

/** Remembers the picture of `name` inside `from` (a browser result) as the start of its flight. */
export function markLaunch(name: string, from: Element | null) {
  const img = from?.querySelector('img')
  launch = img ? { name, rect: img.getBoundingClientRect(), src: img.currentSrc || img.src, at: performance.now() } : null
}

/** Flies `el`, just drawn in its pile, in from where `name` left a moment ago; calls `landed` when it arrives. False when there is no flight. */
export function flyIn(name: string, el: HTMLElement, landed: () => void): boolean {
  const from = launch
  if (!from || from.name !== name || performance.now() - from.at > 800 || document.documentElement.dataset.motion !== 'on') return false
  launch = null
  const to = el.getBoundingClientRect()
  if (!to.width || !from.rect.width) return false
  const card = Object.assign(document.createElement('img'), { src: from.src, alt: '', className: 'deck-flight' })
  Object.assign(card.style, { left: `${from.rect.left}px`, top: `${from.rect.top}px`, width: `${from.rect.width}px`, height: `${from.rect.height}px` })
  document.body.append(card)
  el.style.opacity = '0'
  const [dx, dy, s] = [to.left - from.rect.left, to.top - from.rect.top, to.width / from.rect.width]
  const flight = card.animate(
    [
      { transform: 'none' },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 120}px) scale(${(1 + s) / 2 + 0.08}) rotate(-4deg)`, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(${s})` },
    ],
    { duration: 620, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' },
  )
  const done = () => {
    card.remove()
    el.style.opacity = ''
    landed()
  }
  flight.onfinish = done
  flight.oncancel = done
  return true
}
