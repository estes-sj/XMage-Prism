const { chromium } = require('/opt/xmage-web-claude-main/webclient/node_modules/@playwright/test')
const jobs = JSON.parse(process.argv[2])
;(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  for (const j of jobs) {
    const p = await b.newPage({ viewport: { width: j.w ?? 1440, height: j.h ?? 860 } })
    await p.addInitScript((ui) => { localStorage.setItem('xmage.force3d', '1'); localStorage.setItem('xmage.setupDone', '1'); localStorage.setItem('xmage.settings.v1', JSON.stringify({ ui: { view: '3d', animations: false, tips: false, ...ui } })) }, j.ui ?? {})
    await p.goto(`http://localhost:18096/#/demo/${j.f}`)
    await p.waitForFunction(() => window.__table3d, null, { timeout: 40000 }).catch(() => console.log(j.o, 'no table'))
    await p.waitForTimeout(6000)
    for (const k of j.keys ?? []) { await p.keyboard.press(k); await p.waitForTimeout(2500) }
    await p.screenshot({ path: `/opt/xmage-tmp/v3d/${j.o}.png` }); await p.close(); console.log(j.o)
  }
  await b.close()
})()
