// opens the finished file on a desktop and a phone size, plays one full and several upgraded effects
const { chromium } = require(__dirname + '/../../webclient/node_modules/@playwright/test'), n = process.argv[2], ids = process.argv[3].split(','), [width, height] = n === 'desk' ? [1360, 900] : [390, 844]
;(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width, height } })
  p.on('pageerror', (e) => console.log(n, 'ERR', e.message)); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|fonts|ERR_/.test(m.text()) && console.log(n, m.type(), m.text().slice(0, 300)))
  await p.goto('file://' + __dirname + '/high-detail.html'); await p.waitForTimeout(2500); await p.screenshot({ path: `shots/${n}-0.png` })
  for (const id of ids) { await p.evaluate((id) => __hd.play(id, true), id); await p.waitForTimeout(id === 'death' ? 5000 : 3500); console.log(n, id, JSON.stringify(await p.evaluate(() => ({ say: say.textContent, fps: fps.textContent, t: +vid.currentTime.toFixed(2), vw: vid.videoWidth, err: vid.error?.message, warn: warn.hidden || warn.textContent, cw: cv.width, over: document.documentElement.scrollWidth - innerWidth })))); await p.screenshot({ path: `shots/${n}-${id}.png` }) }
  await p.click('#again'); await p.waitForTimeout(4000); console.log(n, 'again', await p.evaluate(() => vid.currentTime.toFixed(2) + ' ' + fps.textContent))
  await p.click('[data-pick=death][data-v=Keep]'); await p.click('[data-all="Combat"]'); await p.click('[data-pick=attack][data-v=Skip]'); await p.click('[data-show=Large]')
  console.log(n, await p.evaluate(() => document.getElementById('count').textContent + ' | shown ' + document.querySelectorAll('.grid li:not([hidden])').length + ' | small targets ' + [...document.querySelectorAll('button')].filter((b) => b.offsetHeight && b.offsetHeight < 44).length + ' | broken pictures ' + [...document.images].filter((i) => i.complete && !i.naturalWidth).length))
  await p.evaluate(() => document.getElementById('list').scrollIntoView()); await p.waitForTimeout(500); await p.screenshot({ path: `shots/${n}-1.png` }); await b.close()
})()
