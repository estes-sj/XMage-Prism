/**
 * Card sleeves and playmats, drawn here so there is nothing to license: a ground, a rosette of turned ellipses and an
 * emblem, in eight moods. The server only passes the id on, so everyone at the table draws the same picture.
 */
export const SEAT_ART = [
  { id: 'prism', name: 'Prism', dark: '#0f1318', light: '#28323f', line: '#e3b866', petals: 12, squash: 0.34, emblem: 'M0-44 40 30H-40ZM0-44 0 30M-58-6-14-18M14-14 60-26M14-4 62 2M12 8 58 26' },
  { id: 'ember', name: 'Ember', dark: '#1d0a07', light: '#5a1d12', line: '#ff9a5c', petals: 9, squash: 0.5, emblem: 'M0 46C-34 40-38 8-16-12-14 2-6 4-4-4-8-24 0-40 14-50 10-28 36-18 32 14 30 34 16 44 0 46ZM0 40C-12 34-12 20 0 8 12 20 12 34 0 40Z' },
  { id: 'tide', name: 'Tide', dark: '#07121f', light: '#17405f', line: '#8fc7ec', petals: 16, squash: 0.62, emblem: 'M-50-16q12.5-16 25 0t25 0 25 0 25 0M-50 4q12.5-16 25 0t25 0 25 0 25 0M-50 24q12.5-16 25 0t25 0 25 0 25 0' },
  { id: 'grove', name: 'Grove', dark: '#0a160e', light: '#22482c', line: '#a7d98f', petals: 7, squash: 0.44, emblem: 'M0 48V-46M0-46C-36-30-40 8 0 26 40 8 36-30 0-46ZM0-22-16-32M0-22 16-32M0-2-24-14M0-2 24-14M0 16-18 4M0 16 18 4' },
  { id: 'dusk', name: 'Dusk', dark: '#110c1e', light: '#3a2a5c', line: '#c9b0f2', petals: 10, squash: 0.28, emblem: 'M16-44A46 46 0 1 0 44 18 36 36 0 0 1 16-44ZM30-26l4 8 8 4-8 4-4 8-4-8-8-4 8-4Z' },
  { id: 'dawn', name: 'Dawn', dark: '#2a2013', light: '#8a6c35', line: '#ffe6ae', petals: 18, squash: 0.2, emblem: 'M-24 0A24 24 0 1 0 24 0 24 24 0 1 0-24 0ZM0-34V-52M0 34V52M-34 0H-52M34 0H52M-24-24-37-37M24-24 37-37M-24 24-37 37M24 24 37 37' },
  { id: 'forge', name: 'Forge', dark: '#141516', light: '#43474c', line: '#d2c7b4', petals: 6, squash: 0.7, emblem: 'M-46-20H34C34-4 20 4 8 6V22H22V34H-22V22H-8V6C-26 4-42-4-46-20ZM-20-34H20' },
  { id: 'frost', name: 'Frost', dark: '#0d1a20', light: '#3a6573', line: '#dff4fb', petals: 6, squash: 0.16, emblem: 'M0-50V50M-43-25 43 25M43-25-43 25M-10-42 0-32 10-42M-10 42 0 32 10 42M-41-12-28-16-31-29M41 12 28 16 31 29M41-12 28-16 31-29M-41 12-28 16-31 29' },
] as const

type Art = (typeof SEAT_ART)[number]
const artOf = (id: string | null | undefined): Art | undefined => SEAT_ART.find((a) => a.id === id)

const rosette = (a: Art, r: number) =>
  Array.from({ length: a.petals }, (_, i) => `<ellipse rx="${r}" ry="${Math.round(r * a.squash)}" transform="rotate(${(180 / a.petals) * i})"/>`).join('')

const cache = new Map<string, string>()
function drawn(key: string, make: () => string): string {
  let url = cache.get(key)
  if (!url) cache.set(key, (url = `data:image/svg+xml,${encodeURIComponent(make())}`))
  return url
}

/** The back of this seat's cards as a picture address, or '' for the usual Magic back. */
export function sleeveUrl(id: string | null | undefined): string {
  const a = artOf(id)
  if (!a) return ''
  return drawn(
    `s-${a.id}`,
    () => `<svg xmlns="http://www.w3.org/2000/svg" width="250" height="350" viewBox="-125 -175 250 350"><defs><radialGradient id="g"><stop stop-color="${a.light}"/><stop offset="1" stop-color="${a.dark}"/></radialGradient></defs><rect x="-125" y="-175" width="250" height="350" rx="11" fill="${a.dark}"/><rect x="-113" y="-163" width="226" height="326" rx="7" fill="url(#g)" stroke="${a.line}" stroke-width="2.5"/><rect x="-105" y="-155" width="210" height="310" rx="4" fill="none" stroke="${a.line}" stroke-opacity=".45"/><g fill="none" stroke="${a.line}" stroke-opacity=".42" stroke-width="1.1">${rosette(a, 96)}<circle r="100"/></g><circle r="66" fill="${a.dark}" stroke="${a.line}" stroke-width="2"/><path d="${a.emblem}" fill="none" stroke="${a.line}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" transform="scale(.86)"/><g fill="${a.line}">${[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => `<path d="M${x * 105} ${y * 155}h${-x * 24}q${x * 4} ${-y * 20} ${x * 24} ${-y * 24}z" opacity=".8"/>`).join('')}</g></svg>`,
  )
}

/** The mat under this seat's cards, or '' for none: dark and low in contrast, so the cards stay what you read. */
export function matUrl(id: string | null | undefined): string {
  const a = artOf(id)
  if (!a) return ''
  return drawn(
    `m-${a.id}`,
    () => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="480" viewBox="-600 -240 1200 480" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="g" r=".75"><stop stop-color="${a.light}"/><stop offset="1" stop-color="${a.dark}"/></radialGradient></defs><rect x="-600" y="-240" width="1200" height="480" fill="url(#g)"/><g fill="none" stroke="${a.line}" stroke-opacity=".13" stroke-width="1.6">${rosette(a, 420)}<g transform="translate(-600 0)">${rosette(a, 170)}</g><g transform="translate(600 0)">${rosette(a, 170)}</g></g><path d="${a.emblem}" fill="none" stroke="${a.line}" stroke-opacity=".3" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="scale(1.7)"/></svg>`,
  )
}
