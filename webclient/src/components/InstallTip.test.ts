import { describe, expect, it } from 'vitest'
import { installKind } from './InstallTip'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
const IPAD = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15'
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'

describe('installKind', () => {
  it('tells an iPhone, an iPad that says Macintosh, and Android apart', () => {
    expect(installKind(IPHONE, 5, false, true)).toBe('ios')
    expect(installKind(IPAD, 5, false, true)).toBe('ios')
    expect(installKind(ANDROID, 5, false, true)).toBe('android')
  })
  it('says nothing once it is an app, on a big screen, or on a Mac without touch', () => {
    expect(installKind(IPHONE, 5, true, true)).toBeNull()
    expect(installKind(ANDROID, 5, false, false)).toBeNull()
    expect(installKind(IPAD, 0, false, true)).toBeNull()
  })
})
