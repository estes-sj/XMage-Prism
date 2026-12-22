const MARGIN = 8

/**
 * Brings a dropdown that sticks out past a side of the screen back in, and lets one taller than the room below it
 * scroll. It moves left/right (not translate, which the menu-in animation owns). Call it when the menu opens;
 * the place its owner gave it stays unless it sticks out.
 */
export function fitInView(el: HTMLElement | null) {
  if (!el) return
  el.style.maxHeight = ''
  const r = el.getBoundingClientRect()
  const w = document.documentElement.clientWidth
  const dx = r.left < MARGIN ? MARGIN - r.left : r.right > w - MARGIN ? Math.max(MARGIN - r.left, w - MARGIN - r.right) : 0
  if (dx) {
    // the used left, also for a fixed menu inside a transformed dialog, where offsetLeft measures from elsewhere
    el.style.left = `${parseFloat(getComputedStyle(el).left) + dx}px`
    el.style.right = 'auto'
  }
  if (r.bottom > innerHeight - MARGIN) {
    el.style.maxHeight = `${Math.max(120, innerHeight - MARGIN - r.top)}px`
    el.style.overflowY = 'auto'
  }
}
