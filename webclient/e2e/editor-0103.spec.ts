import { expect, test } from './test'
import { login, uniqueName } from './helpers'

// the card search of 0.10.3: by mana value, a range too, and in the commander's colors
test('cards are found by mana value and in the colors of the commander', async ({ page }) => {
  await login(page, uniqueName('mana'))
  const ask = (query: object) =>
    page.evaluate(
      (q) =>
        (globalThis as any).__xmageStore
          .getState()
          .rpc('cardSearch', { query: { text: '', inNames: true, inTypes: false, inRules: false, colors: '', types: [], rarities: [], sets: [], manaValueMin: null, manaValueMax: null, unique: true, offset: 0, limit: 200, ...q } })
          .then((r: any) => r.result.cards.map((c: any) => ({ name: c.name, mv: c.manaValue, colors: c.colors }))),
      query,
    )
  const cheap = await ask({ manaValueMin: 2, manaValueMax: 3 })
  expect(new Set(cheap.map((c: any) => c.mv))).toEqual(new Set([2, 3]))
  expect((await ask({ manaValueMin: 7 })).every((c: any) => c.mv >= 7)).toBe(true)
  const red = await ask({ fits: ['Krenko, Mob Boss'] })
  expect(red.length).toBe(200)
  expect(red.every((c: any) => ['', 'R'].includes(c.colors))).toBe(true)
  // a color in the text or on the back counts, reminder text does not
  const names = async (text: string, commander: string) => (await ask({ text, fits: [commander] })).map((c: any) => c.name)
  expect(await names('daybreak ranger', 'Krenko, Mob Boss')).toEqual([])
  expect(await names('daybreak ranger', 'Ezuri, Renegade Leader')).toEqual([])
  expect(await names('delver of secrets', 'Talrand, Sky Summoner')).toEqual(['Delver of Secrets'])
  expect(await names('blind obedience', 'Heliod, God of the Sun')).toEqual(['Blind Obedience'])
  expect(await names('sacred foundry', 'Heliod, God of the Sun')).toEqual([])

  await page.getByTestId('open-editor').click()
  const browser = page.getByTestId('card-browser')
  const value = (n: string) => browser.getByRole('group', { name: 'Mana value' }).getByRole('button', { name: n, exact: true })
  await value('5').click()
  await value('3').click()
  for (const [n, on] of [['2', 'false'], ['3', 'true'], ['4', 'true'], ['5', 'true'], ['6', 'false']]) await expect(value(n)).toHaveAttribute('aria-pressed', on)
  // no commander yet, nothing to fit
  await expect(browser.getByRole('button', { name: 'Fits my commander' })).toHaveCount(0)
  await browser.getByRole('button', { name: 'Clear' }).click()
  await expect(value('4')).toHaveAttribute('aria-pressed', 'false')
})
