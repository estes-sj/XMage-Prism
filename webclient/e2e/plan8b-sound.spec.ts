import { type Page } from '@playwright/test'
import { login, uniqueName } from './helpers'
import { expect, test } from './test'

// What the page sends to the loudspeaker (test plan 8, B5.5): every sound is counted where the browser starts it.

async function setup(page: Page, ui: Record<string, unknown>) {
  await page.addInitScript((ui) => {
    if (location.protocol === 'about:') return
    const s = JSON.parse(localStorage.getItem('xmage.settings.v1') ?? '{}')
    localStorage.setItem('xmage.settings.v1', JSON.stringify({ ...s, ui: { ...s.ui, sound: true, soundPack: 'modern', animations: true, animSpeed: 1, ...ui } }))
    const heard = ((window as any).__heard = { started: 0, live: 0, pans: [] as number[], gains: [] as number[], contexts: [] as AudioContext[], bad: [] as string[], tapped: false })
    // asked of the pointer, not of the browser: to it Playwright's own calls are taps
    for (const t of ['pointerdown', 'keydown']) window.addEventListener(t, () => (heard.tapped = true), true)
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...a: any[]) {
      heard.started++
      heard.live++
      this.addEventListener('ended', () => heard.live--)
      const d = this.buffer?.getChannelData(0)
      if (!d?.length) heard.bad.push('an empty sound')
      else for (let i = 0; i < d.length; i += 7) if (!(Math.abs(d[i]) <= 1.001)) { heard.bad.push(`a sample of ${d[i]}`); break }
      return start.apply(this, a as [])
    }
    const tone = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (...a: any[]) {
      heard.started++
      heard.live++
      this.addEventListener('ended', () => heard.live--)
      return tone.apply(this, a as [])
    }
    const pan = AudioContext.prototype.createStereoPanner
    AudioContext.prototype.createStereoPanner = function () {
      const node = pan.call(this)
      queueMicrotask(() => heard.pans.push(node.pan.value))
      return node
    }
    window.AudioContext = new Proxy(AudioContext, { construct: (T, a) => { const c = new T(...(a as []))
      heard.contexts.push(c)
      // as people's browsers have it, where Playwright's own start at once: no sound before a tap or a key
      if (!heard.tapped) {
        void c.suspend()
        Object.defineProperty(c, 'state', { configurable: true, get: () => 'suspended' })
        const resume = c.resume.bind(c)
        c.resume = () => (heard.tapped ? (delete (c as any).state, resume()) : Promise.reject(new Error('no tap yet')))
      }
      return c
    } })
  }, ui)
}
async function open(page: Page, ui: Record<string, unknown> = {}) {
  await setup(page, ui)
  await page.goto('/#/demo/board?noprompt')
  await expect(page.locator('.battlefield .card-tile').first()).toBeVisible({ timeout: 15_000 })
}
const heard = (page: Page) => page.evaluate(() => { const h = (window as any).__heard; return { started: h.started as number, live: h.live as number, pans: h.pans as number[], bad: h.bad as string[], contexts: h.contexts.length as number, states: h.contexts.map((c: AudioContext) => c.state) as string[] } })
const change = (page: Page, body: string) => page.evaluate((body) => (window as any).__xmageStore.getState().demoChange(new Function('g', body)), body)
const ROUND = [
  'g.players.find((p) => !p.you).life -= 3',
  'const me = g.players.find((p) => p.you); const m = me.battlefield[0]; for (let i = 0; i < 4; i++) me.battlefield.push({ ...structuredClone(m), id: "tk-" + Math.random(), name: "Soldier", types: ["Creature"], power: "1", toughness: "1", token: true })',
  'const me = g.players.find((p) => p.you); me.life += 2; me.battlefield = me.battlefield.filter((c) => !c.token)',
  'g.hand.push({ ...structuredClone(g.hand[0]), id: "dr-" + Math.random() })',
  'g.turn += 1; g.activePlayerId = g.players.find((p) => p.id !== g.activePlayerId).id',
]

test('nothing is heard before the first tap; then sounds come from both sides, clean, and none stays behind', async ({ page }) => {
  await open(page, { roomSongs: false }) // a song goes on, on purpose
  for (const step of ROUND) {
    await change(page, step)
    await page.waitForTimeout(300)
  }
  const before = await heard(page)
  expect(before.states).not.toContain('running')
  expect(before.started, 'sounds that wait for the first tap, to burst out together').toBe(0)
  await page.locator('.seat.mine .player-panel, .ph-me .player-panel').first().click()
  for (let i = 0; i < 12; i++) for (const step of ROUND) {
    await change(page, step)
    await page.waitForTimeout(120)
  }
  const during = await heard(page)
  if (!during.states.includes('running')) {
    // only the half second in which the audio may still wake
    expect(during.started).toBeLessThan(12)
    test.skip(true, 'no loudspeaker here')
  }
  console.log('SOUND', JSON.stringify({ ...during, pans: [Math.min(...during.pans), Math.max(...during.pans)] }))
  expect(during.bad).toEqual([])
  expect(during.started).toBeGreaterThan(20)
  expect(during.contexts, 'one audio context for the page').toBeLessThanOrEqual(1)
  expect(Math.max(...during.pans.map(Math.abs))).toBeLessThanOrEqual(0.71)
  await expect.poll(async () => (await heard(page)).live, { timeout: 30_000 }).toBe(0)
})

test('with sound off nothing starts; switched off in the middle, no new sound comes', async ({ page }) => {
  await open(page, { sound: false })
  await page.locator('.seat.mine .player-panel').first().click()
  for (const step of ROUND) {
    await change(page, step)
    await page.waitForTimeout(150)
  }
  expect((await heard(page)).started).toBe(0)
})

test('a song plays in the lobby when asked for, and stops with the sound', async ({ page }) => {
  test.skip(!(await (await page.request.get('/config.json')).json()).musicUrl, 'this server has no songs (MUSIC_URL)')
  await setup(page, { musicInLobby: true, musicVolume: 0.25 })
  const songs: string[] = []
  page.on('request', (r) => r.url().endsWith('.mp3') && songs.push(r.url()))
  await login(page, uniqueName('mus'))
  await page.waitForTimeout(3000)
  test.skip(!(await heard(page)).states.includes('running'), 'no loudspeaker here')
  await expect.poll(() => songs.length, { timeout: 20_000 }).toBeGreaterThan(0)
  await expect.poll(async () => (await heard(page)).live, { timeout: 20_000 }).toBeGreaterThan(0)
  await page.getByTestId('settings-button').click()
  await page.getByRole('button', { name: 'Sound & motion' }).click()
  await page.getByTestId('sound-on').uncheck()
  await page.keyboard.press('Escape')
  await expect.poll(async () => (await heard(page)).live, { timeout: 30_000 }).toBe(0)
  const { started } = await heard(page)
  await page.waitForTimeout(4000)
  expect((await heard(page)).started).toBe(started)
})
