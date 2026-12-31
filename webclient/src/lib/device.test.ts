import { expect, test } from 'vitest'
import { deviceOf } from './device'

const chrome = (system: string, rest = '') => `Mozilla/5.0 (${system}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 ${rest}Safari/537.36`
const apple = (system: string, rest: string) => `Mozilla/5.0 (${system}) AppleWebKit/605.1.15 (KHTML, like Gecko) ${rest} Safari/604.1`

test('the device, the system and the browser come out of the browser’s own line', () => {
  const told = (ua: string, touchPoints = 0, brave = false) => Object.values(deviceOf(ua, touchPoints, brave)).join(', ')
  expect(told(chrome('Windows NT 10.0; Win64; x64'), 10)).toBe('Computer, Windows, Chrome') // a laptop with a touch screen
  expect(told(`${chrome('Windows NT 10.0; Win64; x64')} Edg/143.0`)).toBe('Computer, Windows, Edge')
  expect(told(chrome('X11; Linux x86_64'), 0, true)).toBe('Computer, Linux, Brave')
  expect(told('Mozilla/5.0 (X11; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0')).toBe('Computer, Linux, Firefox')
  expect(told(apple('Macintosh; Intel Mac OS X 10_15_7', 'Version/18.0'))).toBe('Computer, macOS, Safari')
  expect(told(apple('Macintosh; Intel Mac OS X 10_15_7', 'Version/18.0'), 5)).toBe('Tablet, iPadOS, Safari')
  expect(told(apple('iPhone; CPU iPhone OS 18_0 like Mac OS X', 'CriOS/143.0 Mobile/15E148'), 5)).toBe('Phone, iOS, Chrome')
  expect(told(chrome('Linux; Android 14; Pixel 8', 'Mobile '), 5)).toBe('Phone, Android, Chrome')
  expect(told(chrome('Linux; Android 14; SM-X910', 'SamsungBrowser/28.0 '), 5)).toBe('Tablet, Android, Samsung Internet')
  expect(told('something new')).toBe('Computer, Other, Other')
})
