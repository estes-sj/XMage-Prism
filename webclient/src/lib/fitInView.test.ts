import { describe, expect, it, vi } from 'vitest'
import { fitInView } from './fitInView'

// a 400 x 300 screen and a stub menu: only what fitInView reads and writes
vi.stubGlobal('document', { documentElement: { clientWidth: 400 } })
vi.stubGlobal('innerHeight', 300)
vi.stubGlobal('getComputedStyle', (el: { left: number }) => ({ left: `${el.left}px` }))
const menu = (left: number, width: number, top = 10, height = 50) =>
  ({ left, style: {} as Record<string, string>, getBoundingClientRect: () => ({ left, right: left + width, top, bottom: top + height }) }) as unknown as HTMLElement

describe('fitInView', () => {
  it('moves a menu that sticks out on the left back in', () => {
    const el = menu(-200, 300)
    fitInView(el)
    expect(el.style.left).toBe('8px')
  })
  it('moves a menu that sticks out on the right back in', () => {
    const el = menu(300, 200)
    fitInView(el)
    expect(el.style.left).toBe('192px')
  })
  it('keeps the place a menu was given', () => {
    const el = menu(120, 100)
    el.style.left = '120px'
    fitInView(el)
    expect(el.style.left).toBe('120px')
  })
  it('leaves a menu that fits alone, and lets a tall one scroll', () => {
    const el = menu(20, 100, 10, 400)
    fitInView(el)
    expect(el.style.left).toBeUndefined()
    expect(el.style.maxHeight).toBe('282px')
  })
})
