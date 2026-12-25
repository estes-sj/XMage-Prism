import fs from 'fs'
const d = JSON.parse(fs.readFileSync('/opt/xmage-web-hd/design/high-detail/clips/cards.json'))
const want = { angel: 'Serra Angel', bears: 'Grizzly Bears', elves: 'Llanowar Elves', thrag: 'Thragtusk', hawk: 'Vampire Nighthawk', ring: 'Sol Ring', plains: 'Plains', forest: 'Forest', shivan: 'Shivan Dragon', guide: 'Goblin Guide', titan: 'Frost Titan', bone: 'Bonesplitter', mountain: 'Mountain', island: 'Island', bolt: 'Lightning Bolt', counter: 'Counterspell', wrath: 'Wrath of God', atraxa: "Atraxa, Praetors' Voice", tutor: 'Demonic Tutor', fireball: 'Fireball', growth: 'Giant Growth', blade: 'Doom Blade', opt: 'Opt' }
for (const [k, n] of Object.entries(want)) {
  const c = d[n], a = `https://api.scryfall.com/cards/${c.setCode.toLowerCase()}/${c.number}/en?format=image&version=normal`
  const r = await fetch('http://localhost:18081/img?u=' + encodeURIComponent(a)); console.log(k, c.setCode, c.number, r.status); if (r.ok) fs.writeFileSync(`c/${k}.jpg`, Buffer.from(await r.arrayBuffer()))
}
const r = await fetch('http://localhost:18081/img?u=' + encodeURIComponent('https://backs.scryfall.io/normal/0/a/0aeebaf5-8c7d-4636-9e82-8c27447861f7.jpg')); fs.writeFileSync('c/back.jpg', Buffer.from(await r.arrayBuffer()))
