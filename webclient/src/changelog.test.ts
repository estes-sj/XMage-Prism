import { describe, expect, it } from 'vitest'
import { CHANGES } from './changelog'
import pkg from '../package.json'

const parts = (v: string) => v.split('.').map(Number)
const newer = (a: string, b: string) => {
  const [x, y] = [parts(a), parts(b)]
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]
}

describe('changelog', () => {
  it('lists versions newest first, each once, all below 1.0.0', () => {
    for (const v of CHANGES) expect(v.version).toMatch(/^0\.\d+\.\d+$/)
    for (let i = 1; i < CHANGES.length; i++) expect(newer(CHANGES[i - 1].version, CHANGES[i].version), CHANGES[i].version).toBeGreaterThan(0)
  })

  it('dates never go up from one version to the next older one', () => {
    for (const v of CHANGES) expect(v.date).toMatch(/^\d{4}-\d\d-\d\d$/)
    for (let i = 1; i < CHANGES.length; i++) expect(CHANGES[i - 1].date >= CHANGES[i].date, CHANGES[i].version).toBe(true)
  })

  it('the top version is the client package version', () => {
    expect(CHANGES[0].version).toBe(pkg.version)
  })

  it('sums up every version from 0.6.0 on, with three pictures that exist', () => {
    const pictures = Object.keys(import.meta.glob('../public/news/*.webp')).map((p) => p.split('/').pop())
    for (const v of CHANGES)
      // 0.9.6 only follows XMage and 0.10.4 is a few small changes: their short lists need no pictures
      if (newer(v.version, '0.6.0') >= 0 && !['0.9.6', '0.10.4'].includes(v.version)) {
        expect(v.summary?.length, v.version).toBeGreaterThan(0)
        expect(v.highlights?.length, v.version).toBe(3)
        for (const h of v.highlights!) expect(pictures, v.version).toContain(h.image)
      }
  })

  it('marks every change as a bug fix or a new feature', () => {
    for (const v of CHANGES) for (const c of v.items) expect(['fix', 'feature'], c.text).toContain(c.kind)
  })
})
