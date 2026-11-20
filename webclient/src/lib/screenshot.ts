/**
 * Saves what is on the screen as a PNG, the page with its dialogs and the 3D table. html-to-image is loaded only when a
 * player takes one.
 */
export async function saveScreenshot(name: string): Promise<void> {
  const { toPng } = await import('html-to-image')
  const url = await toPng(document.body, {
    width: window.innerWidth,
    height: window.innerHeight,
    pixelRatio: Math.min(2, window.devicePixelRatio || 1),
    backgroundColor: getComputedStyle(document.body).backgroundColor,
    // every card picture is /img?u=..., without the query they would all be taken for the first one
    includeQueryParams: true,
  })
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
}

/** xmage-turn-7-2026-11-20-1530.png */
export function screenshotName(turn: number | undefined, now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`
  return `xmage-${turn ? `turn-${turn}-` : ''}${stamp}.png`
}
