import { motionOn } from './fx/useFx'

/**
 * Play against computers only: the page dims and the deck's art lifts off it into a medallion while the server makes the
 * table, then flies into your seal as the opening animation draws it. Returns the call that takes it away on an error.
 */
export function liftDeckArt(what: string): () => void {
  const deck = document.querySelector<HTMLElement>('.ps-deck')
  const art = deck && getComputedStyle(deck.querySelector('.ps-art') ?? deck).getPropertyValue('--deck-art').trim()
  if (!deck || !art || art === 'none' || !motionOn()) return () => {}
  const r = deck.getBoundingClientRect()
  const m = document.createElement('div')
  m.className = 'deck-lift'
  m.style.backgroundImage = art
  // the button says the same to a screen reader
  const veil = Object.assign(document.createElement('div'), { className: 'deck-veil', ariaHidden: 'true' })
  veil.append(Object.assign(document.createElement('b'), { textContent: 'Creating your game' }), Object.assign(document.createElement('span'), { textContent: what }))
  document.body.append(veil, m)
  const unveil = () => {
    if (veil.dataset.off) return
    veil.dataset.off = '1'
    veil.animate({ opacity: 0 }, { duration: 350, fill: 'forwards' }).onfinish = () => veil.remove()
  }
  const S = 168
  const box = (x: number, y: number, w: number, h: number) => ({ left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` })
  let mid = box(innerWidth / 2 - S / 2, innerHeight / 2 - S / 2 - 70, S, S)
  m.animate([{ ...box(r.left, r.top, r.width, r.height), borderRadius: '14px' }, { ...mid, borderRadius: '50%' }], { duration: 650, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'forwards' })

  let done = false
  const fade = (to: Keyframe) => {
    if (done) return
    done = true
    unveil()
    m.animate([{ ...mid, opacity: 1 }, { ...to, opacity: 0 }], { duration: 600, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }).onfinish = () => m.remove()
  }
  const until = performance.now() + 20000
  let gameAt = 0
  let settled = false
  const watch = () => {
    if (done) return
    // the wait for the table has words where it hangs: it takes the place of the shuffling cards above them
    const cards = settled ? null : document.querySelector('.deal-shuffle')?.getBoundingClientRect()
    if (cards?.height) {
      settled = true
      unveil()
      const from = mid
      mid = box(cards.left + (cards.width - cards.height) / 2, cards.top, cards.height, cards.height)
      m.animate([from, mid], { duration: 250, easing: 'ease-out', fill: 'forwards' })
    }
    // your seal is the first in the opening's roll call: it flies in once the seal has risen onto the ring
    const seal = document.querySelector<HTMLElement>('.gi-seal[data-i="0"]')
    const t = seal && Number(seal.style.opacity) >= 0.99 ? seal.querySelector('.fr')?.getBoundingClientRect() : null
    if (t?.width) return fade(box(t.left, t.top, t.width, t.height))
    // no opening (turned off), or no game after all: it fades where it is; the opening draws the seals a moment in
    if (document.querySelector('.game')) {
      gameAt ||= performance.now()
      m.classList.add('there')
      unveil()
    }
    // left while it was loading: neither the wait nor the game is there any more
    else if ((settled || gameAt) && !document.querySelector('.deal-shuffle')) return fade({ ...mid, scale: '0.8' })
    const wait = document.querySelector('.game-intro') ? 6000 : 800
    if ((gameAt && performance.now() - gameAt > wait) || performance.now() > until) return fade({ ...mid, scale: '0.8' })
    requestAnimationFrame(watch)
  }
  setTimeout(watch, 650)
  return () => fade({ ...mid, scale: '0.8' })
}
