// runs in the page: window.__clip = { base(), scenes: { id: [before, act] } }
(() => {
  const S = () => window.__xmageStore.getState()
  const st = () => S().game.state
  const me = (g) => g.players.find((p) => p.you), them = (g) => g.players.find((p) => !p.you)
  const push = (...e) => window.__useFx.getState().push(e)
  const ch = (f, log) => S().demoChange(f, log)
  const line = (...l) => ch(() => {}, l)
  let nr = 0, proto = null
  const C = (name, more = {}) => {
    const c = window.__cards[name]
    return { ...structuredClone(proto), ...c, colors: [...(c.colors || '')], id: `c${++nr}`, name, permanent: null, counters: [], targets: [], commander: false, commanderInfo: null, playable: false, canAttack: false, canBlock: false, faceDown: false, token: false, ability: false, source: null, abilityId: null, abilityRule: '', imageFileName: '', ...more }
  }
  const P = (name, more = {}, perm = {}) => { const c = C(name, more); c.permanent = { ...structuredClone(window.__perm), tapped: false, damage: 0, attachments: [], attachedTo: '', summoningSick: false, ...perm }; return c }
  const find = (g, name) => g.players.flatMap((p) => p.battlefield).find((c) => c.name === name)
  const id = (name) => find(st(), name).id
  const nm = (p) => `<font color='#20B2AA'>${p.name}</font>`
  const obj = (c) => `<font object_id='${c.id}'>${c.name}</font>`
  const sign = (what, o = {}) => push({ kind: 'sign', what, ids: [], playerId: me(st()).id, ...o })
  const arrive = (name) => [null, () => { const c = C(name); ch((g) => g.stack.push(c)); setTimeout(() => ch((g) => { g.stack = []; const p = P(name); p.id = c.id; me(g).battlefield.push(p) }), 900) }]
  const add = (who, name, more, perm) => (g) => (who === 'me' ? me(g) : them(g)).battlefield.push(P(name, more, perm))
  const spell = (name, rule) => { const c = C(name, rule ? { rules: [rule] } : {}); return c }
  let hold = null
  // for the high detail comparison: the big effects of today
  const wipeBy = (col, rule, to) => [(g) => g.stack.push(C('Lightning Bolt', { id: 'wb' + ++nr, name: 'Board wipe', colors: [col], rules: [rule] })), () => ch((g) => {
    const sp = g.stack.pop(); me(g).graveyard.push(sp)
    for (const p of g.players) { const gone = p.battlefield.filter((c) => c.types.includes('Creature')); p.battlefield = p.battlefield.filter((c) => !c.types.includes('Creature')); (to === 'exile' ? p.exile : p.graveyard).push(...gone.map((c) => ({ ...c, permanent: null }))) } })]
  const spellAt = (name, f, log) => [(g) => { const c = C(name); c.id = 'sp' + ++nr; c.targets = [find(g, 'Colossal Dreadmaw').id]; g.stack.push(c) }, () => ch((g) => { const sp = g.stack.pop(); me(g).graveyard.push(sp); f(g) }, log)]
  const lose = (g, name, to) => { const p = them(g), i = p.battlefield.findIndex((c) => c.name === name); p[to].push({ ...p.battlefield.splice(i, 1)[0], permanent: null }) }
  window.__clip = {
    base() {
      const s = S(), g = structuredClone(st())
      if (!proto) { const any = g.players.flatMap((p) => p.battlefield).find((c) => c.types.includes('Creature')); proto = structuredClone(any); window.__perm = structuredClone(any.permanent) }
      for (const p of g.players) { p.battlefield = []; p.graveyard = []; p.exile = []; p.command = []; p.counters = []; p.life = 20; p.libraryCount = 40; p.designations = []; p.monarch = p.initiative = false }
      g.stack = []; g.combat = []; g.revealed = []; g.dayNight = null; g.turn = 7; g.activePlayerId = me(g).id; for (const p of g.players) p.active = p.you
      const m = me(g), t = them(g)
      for (const n of ['Hill Giant', 'Grizzly Bears', 'Serra Angel']) m.battlefield.push(P(n))
      for (const n of ['Mountain', 'Island', 'Plains', 'Forest']) m.battlefield.push(P(n), P(n))
      for (const n of ['Colossal Dreadmaw', 'Llanowar Elves', 'Merfolk Branchwalker']) t.battlefield.push(P(n))
      for (const n of ['Forest', 'Forest', 'Swamp', 'Swamp']) t.battlefield.push(P(n))
      g.hand = ['Lightning Bolt', 'Opt', 'Counterspell', 'Brainstorm', 'Mountain'].map((n) => C(n)); m.handCount = 5; t.handCount = 5
      m.graveyard = ['Raise Dead', 'Tragic Slip', 'Faithless Looting'].map((n) => C(n)); t.graveyard = [C('Grapeshot')]
      window.__xmageStore.setState({ game: { ...s.game, state: g, prompt: null, log: [], logAt: [] } })
    },
    scenes: {
      // everyday moments
      attack: [null, () => ch((g) => { const a = ['Hill Giant', 'Serra Angel'].map((n) => find(g, n)); a.forEach((c) => (c.permanent.tapped = true)); g.combat = [{ defenderId: them(g).id, defenderName: them(g).name, attackers: a.map((c) => c.id), blockers: [], blocked: false }] })],
      block: [(g) => { const c = find(g, 'Hill Giant'); c.permanent.tapped = true; g.combat = [{ defenderId: them(g).id, defenderName: them(g).name, attackers: [c.id], blockers: [], blocked: false }] }, () => ch((g) => { g.combat = [{ ...g.combat[0], blockers: [find(g, 'Colossal Dreadmaw').id], blocked: true }] })],
      hitCreature: [null, () => push({ kind: 'strike', first: false, hits: [{ attacker: id('Colossal Dreadmaw'), target: id('Hill Giant') }], cards: {} })],
      hitPlayer: [null, () => { push({ kind: 'strike', first: false, hits: [{ attacker: id('Hill Giant'), target: them(st()).id }], cards: {} }); ch((g) => (them(g).life = 17)) }],
      hitFlying: [null, () => push({ kind: 'strike', first: false, hits: [{ attacker: id('Serra Angel'), target: them(st()).id }], cards: {}, styles: { [id('Serra Angel')]: 'flying' } })],
      hitDeadly: [null, () => push({ kind: 'strike', first: true, hits: [{ attacker: id('Grizzly Bears'), target: id('Colossal Dreadmaw') }], cards: {}, how: { [id('Grizzly Bears')]: { first: true, deathtouch: true } } })],
      castW: [null, () => ch((g) => g.stack.push(C('Cloudshift')))], castU: [null, () => ch((g) => g.stack.push(C('Opt')))], castB: [null, () => ch((g) => g.stack.push(C('Demonic Tutor')))], castR: [null, () => ch((g) => g.stack.push(C('Lava Axe')))], castG: [null, () => ch((g) => g.stack.push(C('Giant Growth')))],
      mana: [null, () => push({ kind: 'mana', playerId: me(st()).id, pips: ['Mountain', 'Island', 'Plains', 'Forest'].map((n, i) => ({ id: id(n), sym: 'RUWG'[i], pooled: true })) })],
      untap: [null, () => push({ kind: 'untap', playerId: me(st()).id, ids: me(st()).battlefield.map((c) => c.id) })],
      draw: [null, () => ch((g) => { g.hand.push(C('Goblin Ringleader')); me(g).handCount++; me(g).libraryCount-- })],
      discard: [null, () => ch((g) => { const c = g.hand.shift(); me(g).handCount--; me(g).graveyard.push({ ...c, id: 'di' + ++nr }) })],
      mill: [null, () => push({ kind: 'mill', playerId: them(st()).id, cards: ['Grapeshot', 'Opt', 'Clone'].map((n) => C(n)) })],
      shuffle: [null, () => push({ kind: 'shuffle', playerId: me(st()).id })],
      lifeUp: [null, () => ch((g) => (me(g).life += 5))], lifeDown: [null, () => ch((g) => (me(g).life -= 5))],
      drain: [null, () => ch((g) => { me(g).life += 3; them(g).life -= 3 })],
      counters: [null, () => ch((g) => (find(g, 'Grizzly Bears').counters = [{ name: '+1/+1', count: 2 }]))],
      weaken: [null, () => ch((g) => (find(g, 'Colossal Dreadmaw').counters = [{ name: '-1/-1', count: 2 }]))],
      loyalty: [add('me', 'Chandra, Torch of Defiance', { loyalty: '4', counters: [{ name: 'loyalty', count: 4 }] }), () => push({ kind: 'counter', target: id('Chandra, Torch of Defiance'), name: 'loyalty', delta: 1, count: 5 })],
      grow: [null, () => push({ kind: 'size', changes: [{ id: id('Grizzly Bears'), delta: 6 }] })], shrink: [null, () => push({ kind: 'size', changes: [{ id: id('Colossal Dreadmaw'), delta: -6 }] })],
      hold: [null, () => push({ kind: 'hold', ids: [id('Hill Giant')] })], wake: [null, () => push({ kind: 'wake', ids: [id('Hill Giant'), id('Grizzly Bears')] })],
      equip: [add('me', 'Bonesplitter'), () => ch((g) => { const b = find(g, 'Bonesplitter'), h = find(g, 'Grizzly Bears'); b.permanent.attachedTo = h.id; h.permanent.attachments = [b.id] })],
      tokens: [null, () => ch((g) => { for (let i = 0; i < 3; i++) me(g).battlefield.push(P('Goblin Guide', { name: 'Goblin', token: true, types: ['Creature'], subtypes: ['Goblin'] })) })],
      turnOver: [null, () => push({ kind: 'transform', id: id('Grizzly Bears'), card: find(st(), 'Grizzly Bears'), playerId: me(st()).id })],
      // spells
      burn: spellAt('Fireball', (g) => lose(g, 'Colossal Dreadmaw', 'graveyard')),
      ...Object.fromEntries([['ice', 'U'], ['thorns', 'G'], ['shadow', 'B'], ['light', 'W']].map(([k, col]) => [k, [(g) => { const c = C('Lava Axe', { name: 'Blast', colors: [col], rules: ['Blast deals 5 damage to target creature.'] }); c.targets = [find(g, 'Colossal Dreadmaw').id]; g.stack.push(c) }, () => ch((g) => { me(g).graveyard.push(g.stack.pop()); lose(g, 'Colossal Dreadmaw', 'graveyard') })]])),
      destroy: spellAt('Doom Blade', (g) => lose(g, 'Colossal Dreadmaw', 'graveyard')),
      bounce: [null, () => ch((g) => { lose(g, 'Colossal Dreadmaw', 'graveyard'); them(g).graveyard.pop(); them(g).handCount++ })],
      pump: [(g) => { const c = C('Giant Growth'); c.targets = [find(g, 'Grizzly Bears').id]; g.stack.push(c) }, () => ch((g) => me(g).graveyard.push(g.stack.pop()))],
      drawSpell: [(g) => g.stack.push(C('Brainstorm', { rules: ['Draw three cards.'] })), () => ch((g) => { me(g).graveyard.push(g.stack.pop()); for (const n of ['Opt', 'Island', 'Clone']) g.hand.push(C(n)); me(g).handCount += 3; me(g).libraryCount -= 3 })],
      fizzle: [(g) => { const c = C('Lava Axe'); c.id = 'fz'; g.stack.push(c) }, () => { const c = st().stack[0]; push({ kind: 'countered', id: 'fz', card: c, how: 'fizzled' }); ch((g) => me(g).graveyard.push(g.stack.pop())) }],
      fight: [(g) => { const c = C('Giant Growth', { name: 'Prey Upon', rules: ['Target creature you control fights target creature you don\'t control.'] }); c.targets = [find(g, 'Hill Giant').id, find(g, 'Colossal Dreadmaw').id]; g.stack.push(c) }, () => ch((g) => me(g).graveyard.push(g.stack.pop()))],
      wheel: [(g) => g.stack.push(C('Lava Axe', { name: 'Wheel', rules: ['Each player discards their hand, then draws seven cards.'] })), () => ch((g) => { me(g).graveyard.push(g.stack.pop()) })],
      cascade: [null, () => push({ kind: 'cascade', playerId: me(st()).id, cards: ['Mountain', 'Forest', 'Lightning Bolt'].map((n) => C(n)) })],
      wave: wipeBy('U', "Return all creatures to their owners' hands.", 'graveyard'),
      sacrifice: [null, () => push({ kind: 'leave', id: id('Grizzly Bears'), card: find(st(), 'Grizzly Bears'), playerId: me(st()).id, to: 'graveyard', sacrificed: true }) || ch((g) => { const m = me(g), i = m.battlefield.findIndex((c) => c.name === 'Grizzly Bears'); m.battlefield.splice(i, 1) })],
      // arrivals
      undead: arrive('Vampire Nighthawk'), sea: arrive('Kraken Hatchling'), machine: arrive('Steel Overseer'), eldrazi: arrive('Emrakul, the Promised End'), walker: arrive('Liliana of the Veil'),
      auraChain: arrive('Pacifism'), auraWild: arrive('Rancor'), auraWings: arrive('Spectral Flight'), crew: [add('me', "Smuggler's Copter"), () => push({ kind: 'crew', id: id("Smuggler's Copter"), by: [id('Hill Giant')] })],
      // players
      monarch: [null, () => push({ kind: 'crown', what: 'monarch', from: null, to: me(st()).id })], initiative: [null, () => push({ kind: 'crown', what: 'initiative', from: null, to: me(st()).id })],
      night: [(g) => (g.dayNight = 'day'), () => ch((g) => (g.dayNight = 'night'))],
      out: [null, () => push({ kind: 'out', playerId: them(st()).id, name: them(st()).name, place: 4, of: 4, turn: 7 })], poison: [null, () => push({ kind: 'lost', playerId: them(st()).id, how: 'poison' })], decked: [null, () => push({ kind: 'lost', playerId: them(st()).id, how: 'decked' })],
      hdFire: wipeBy('R', 'Board wipe deals 13 damage to each creature.', 'graveyard'),
      hdJudge: wipeBy('W', 'Destroy all creatures.', 'graveyard'),
      hdVoid: wipeBy('B', 'Exile all creatures.', 'exile'),
      hdBolt: spellAt('Lightning Bolt', (g) => lose(g, 'Colossal Dreadmaw', 'graveyard')),
      hdCounter: [(g) => { const c = C('Demonic Tutor'); c.id = 'ct'; g.stack.push(c) }, () => ch((g) => { const c = g.stack.pop(); them(g).graveyard.push(c) }, ['Demonic Tutor is countered by Counterspell'])],
      hdDeath: [null, () => { const c = find(st(), 'Colossal Dreadmaw'), F = window.__useFx; push({ kind: 'leave', id: c.id, card: c, playerId: them(st()).id, to: 'graveyard', cause: 'blade' }); ch((g) => lose(g, 'Colossal Dreadmaw', 'graveyard')); F.setState({ queue: F.getState().queue.filter((q) => q.event.kind !== 'leave' || q.event.cause) }) }],
      hdExile: [null, () => ch((g) => lose(g, 'Colossal Dreadmaw', 'exile'))],
      hdDragon: [null, () => ch((g) => me(g).battlefield.push(P('Glorybringer')))],
      hdAngel: [(g) => { me(g).battlefield = me(g).battlefield.filter((c) => c.name !== 'Serra Angel') }, () => ch((g) => me(g).battlefield.push(P('Serra Angel')))],
      steal: [null, () => ch((g) => { const t = them(g), i = t.battlefield.findIndex((c) => c.name === 'Colossal Dreadmaw'); me(g).battlefield.push(...t.battlefield.splice(i, 1)) })],
      scry: [null, () => line(`${nm(me(st()))} scries 2 (source: Opt)`)],
      dig: [null, () => push({ kind: 'scry', playerId: me(st()).id, count: 3, surveil: false, dig: true })],
      tutor: [null, () => ch((g) => { g.hand.push(C('Goblin Ringleader')); me(g).handCount++; me(g).libraryCount-- }, [`${nm(me(st()))} searches their library (source: Demonic Tutor)`])],
      ring: [null, () => push({ kind: 'command', playerId: me(st()).id, card: C('Sol Ring', { name: 'The Ring' }), what: 'ring', fresh: true, room: null })],
      ultimate: [(g) => add('me', 'Chandra, Torch of Defiance', { loyalty: '7' })(g), () => { const c = find(st(), 'Chandra, Torch of Defiance'); push({ kind: 'ultimate', id: c.id, card: c }) }],
      low: [(g) => (me(g).life = 9), () => ch((g) => (me(g).life = 4))],
      extra: [null, () => ch((g) => g.turn++)],
      asleep: [(g) => { const c = find(g, 'Colossal Dreadmaw'); c.permanent.tapped = true }, () => push({ kind: 'frost', ids: [id('Colossal Dreadmaw')] })],
      dawn: [(g) => (g.dayNight = 'night'), () => ch((g) => (g.dayNight = 'day'))],
      cmd: [(g) => add('me', 'Krenko, Mob Boss', { commander: true, commanderInfo: { castCount: 1, damage: { [them(g).name]: 7, [them(g).id]: 7 } } })(g), () => { ch((g) => { const d = find(g, 'Krenko, Mob Boss').commanderInfo.damage; for (const k in d) d[k] = 12 }); push({ kind: 'cmdDamage', id: id('Krenko, Mob Boss'), name: 'Krenko, Mob Boss', to: them(st()).id, delta: 5, total: 12 }) }],
      prolif: [(g) => { for (const n of ['Hill Giant', 'Grizzly Bears']) find(g, n).counters = [{ name: '+1/+1', count: 2 }] }, () => push({ kind: 'proliferate', ids: [id('Hill Giant'), id('Grizzly Bears')] })],
      storm: [(g) => g.stack.push(spell('Grapeshot')), () => push({ kind: 'storm', name: 'Grapeshot', copies: 5 })],
      station: [add('me', 'Sol Ring'), () => push({ kind: 'station', id: id('Sol Ring'), by: [id('Hill Giant')], from: 4, to: 8, goal: 8, ready: true })],
      beast: arrive('Thragtusk'), elf: arrive('Llanowar Elves'), wizard: arrive('Snapcaster Mage'), spirit: arrive('Mausoleum Wanderer'), goblin: arrive('Goblin Guide'),
      phaseOut: [null, () => ch((g) => (find(g, 'Serra Angel').permanent.phasedIn = false))],
      phaseIn: [(g) => (find(g, 'Serra Angel').permanent.phasedIn = false), () => ch((g) => (find(g, 'Serra Angel').permanent.phasedIn = true))],
      goad: [null, () => sign('goad', { ids: [id('Colossal Dreadmaw')], playerId: them(st()).id })],
      blessing: [null, () => sign('blessing')], speed: [null, () => sign('speed', { n: 4 })],
      door: [add('me', 'Bottomless Pool'), () => sign('door', { ids: [id('Bottomless Pool')] })],
      graveCast: [null, () => ch((g) => { const c = me(g).graveyard.pop(); g.stack.push({ ...c, id: 'gc' + ++nr }) })],
      explore: [null, () => sign('explore', { ids: [id('Grizzly Bears')] })],
      glint: [null, () => ch((g) => me(g).battlefield.push(P('Sol Ring', { name: 'Treasure', token: true, types: ['Artifact'], subtypes: ['Treasure'], setCode: 'XLN', number: '7' })))],
      copy: [null, () => ch((g) => { const o = find(g, 'Serra Angel'), c = structuredClone(o); c.id = 'cp' + ++nr; c.permanent.copy = true; c.token = true; me(g).battlefield.push(c) })],
      saga: [add('me', 'The Eldest Reborn', { counters: [{ name: 'lore', count: 1 }] }), () => ch((g) => (find(g, 'The Eldest Reborn').counters = [{ name: 'lore', count: 2 }]))],
      room: [null, () => push({ kind: 'command', playerId: me(st()).id, card: C('Swamp', { name: 'Undercity' }), what: 'dungeon', fresh: false, room: 'Secret Entrance' })],
      prevent: [null, () => sign('prevent', { ids: [id('Grizzly Bears')], playerId: undefined, n: 3 })],
      combat: [null, () => sign('combat')],
      ninja: [add('me', 'Ingenious Infiltrator'), () => sign('ninja', { ids: [id('Ingenious Infiltrator')] })],
      stun: [null, () => ch((g) => (find(g, 'Colossal Dreadmaw').counters = [{ name: 'stun', count: 2 }]))],
      level: [add('me', 'Student of Warfare'), () => sign('level', { ids: [id('Student of Warfare')], n: 2 })],
      suspend: [null, () => sign('suspend', { n: 3, card: C('Ancestral Vision') })],
      cycle: [null, () => sign('cycle', { card: C('Lonely Sandbar') })],
      convoke: [null, () => sign('convoke', { ids: [id('Hill Giant'), id('Grizzly Bears'), id('Serra Angel')] })],
      rad: [null, () => ch((g) => (them(g).counters = [{ name: 'rad', count: 3 }]))],
      skip: [null, () => sign('skip')], rewind: [null, () => sign('rewind', { n: 5 })],
      regrow: [null, () => ch((g) => { g.hand.push(me(g).graveyard.shift()); me(g).handCount++ })],
      graveExiled: [null, () => ch((g) => { const m = me(g); m.exile.push(...m.graveyard.splice(0)) })],
      tuck: [null, () => ch((g) => { const m = me(g), i = m.battlefield.findIndex((c) => c.name === 'Serra Angel'); m.battlefield.splice(i, 1); m.libraryCount++ })],
      home: [(g) => add('me', 'Krenko, Mob Boss', { commander: true, commanderInfo: { castCount: 1, damage: {} } })(g), () => ch((g) => { const m = me(g), i = m.battlefield.findIndex((c) => c.name.startsWith('Krenko')); const c = m.battlefield.splice(i, 1)[0]; m.command.push({ ...c, permanent: null }) })],
      target: [null, () => sign('target', { ids: [id('Colossal Dreadmaw')], playerId: undefined })],
      impulse: [null, () => sign('impulse', { card: C('Lightning Bolt'), n: 1 })],
      portal: [(g) => me(g).exile.push(C('Rift Bolt', { id: 'exd' })), () => ch((g) => { const c = me(g).exile.pop(); g.stack.push({ ...c, id: 'px' + ++nr }) })],
      handLibrary: [null, () => ch((g) => { g.hand.splice(0, 2); const m = me(g); m.handCount -= 2; m.libraryCount += 2 })],
      handExile: [null, () => ch((g) => { const c = g.hand.splice(2, 1)[0], m = me(g); m.handCount--; m.exile.push(c) })],
      graveLibrary: [null, () => ch((g) => { const m = me(g); m.graveyard = []; m.libraryCount += 3 })],
      blink: [null, () => sign('blink', { ids: [id('Serra Angel')] })],
      animate: [add('me', "Mishra's Factory"), () => ch((g) => { const c = find(g, "Mishra's Factory"); c.types.push('Artifact', 'Creature'); c.power = c.toughness = '2' })],
      become: [add('me', "Thespian's Stage"), () => ch((g) => { const m = me(g), c = find(g, "Thespian's Stage"); Object.assign(c, { ...C('Plains'), id: c.id, permanent: c.permanent, name: 'Plains' }) })],
      cloak: [null, () => ch((g) => me(g).battlefield.push(P('Grizzly Bears', { name: '', faceDown: true, rules: [], setCode: '', number: '' })))],
      falloff: [(g) => { const b = find(g, 'Grizzly Bears'); add('me', 'Bonesplitter', {}, { attachedTo: b.id })(g); b.permanent.attachments = [find(g, 'Bonesplitter').id] }, () => ch((g) => { find(g, 'Bonesplitter').permanent.attachedTo = ''; find(g, 'Grizzly Bears').permanent.attachments = [] })],
      regen: [add('me', 'Drudge Skeletons'), () => sign('regen', { ids: [id('Drudge Skeletons')] })],
      mark: [add('me', 'Repeat Offender'), () => sign('mark', { ids: [id('Repeat Offender')], text: 'Suspected' })],
      chosen: [null, () => sign('mark', { ids: [id('Hill Giant')], text: 'Goblin' })],
      reveal: [null, () => ch((g) => (g.revealed = [{ name: 'Goblin Ringleader', cards: [C('Goblin Guide'), C('Krenko, Mob Boss')] }]))],
      emblem: [null, () => push({ kind: 'command', playerId: me(st()).id, card: C('Chandra, Torch of Defiance', { name: 'Emblem Chandra' }), what: 'emblem', fresh: true, room: null })],
      vote: [null, () => line('Vote results:<br> -win- Grace: 3<br> -lose- Condemnation: 1')],
      thin: [(g) => (me(g).libraryCount = 6), () => ch((g) => { me(g).libraryCount = 5; g.hand.push(C('Swamp')); me(g).handCount++ })],
      away: [null, () => { window.__signal('away'); const p = them(st()); sign('away', { playerId: p.id, text: `${p.name} lost the connection` }) }],
      back: [null, () => { window.__signal('backAgain'); const p = them(st()); sign('back', { playerId: p.id, text: `${p.name} is back` }) }],
      solved: [null, () => sign('solved')],
      puppet: [null, () => sign('puppet', { playerId: them(st()).id, text: `Played by ${me(st()).name}` })],
      myTurn: [(g) => { g.activePlayerId = them(g).id; for (const p of g.players) p.active = !p.you }, () => ch((g) => { g.turn++; g.activePlayerId = me(g).id; for (const p of g.players) p.active = p.you })],
      danger: [(g) => { me(g).life = 5; g.activePlayerId = them(g).id }, () => ch((g) => { const d = find(g, 'Colossal Dreadmaw'); d.permanent.tapped = true; g.combat = [{ defenderId: me(g).id, defenderName: me(g).name, attackers: [d.id], blockers: [], blocked: false }] })],
      nope: [null, () => { window.__signal('nope'); document.querySelector('.hand .card-tile')?.animate([0, -7, 6, -4, 3, 0].map((x) => ({ translate: `${x}px 0` })), 340) }],
    },
  }
})()
