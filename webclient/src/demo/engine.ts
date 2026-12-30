import type { Card, Game, GameEnd, GameEvent, Player, Prompt } from '../protocol/messages'

/**
 * A small stand-in for the game server, so the demo can be played with no connection. It answers the same commands
 * the real gateway does and returns the same shapes, which means the whole screen is exercised, but it is NOT the rules
 * engine: costs are paid by tapping any untapped sources (colours are not checked), activated abilities do nothing,
 * the opponent just takes empty turns and blocks with whatever it has, and only a few spell effects are understood
 * (damage, destroy, +1/+1 counters, drain). Refreshing the page starts over.
 */

/** What a lesson adds to a saved game, see demo/lessons.ts. */
export interface Script {
  /** the spells on the stack that are the opponent's, by id */
  foeSpells?: string[]
  /** the spell on the stack is still to be paid for */
  paying?: boolean
  /** the table plays by itself: what the player clicks changes nothing */
  plays?: boolean
}

export interface Update {
  state: Game
  prompt: Prompt | null
  info: string | null
  /** lines added to the game log by this action */
  log: string[]
  over: boolean
  end: GameEnd | null
}

const STEPS = ['UNTAP', 'UPKEEP', 'DRAW', 'PRECOMBAT_MAIN', 'BEGIN_COMBAT', 'DECLARE_ATTACKERS', 'DECLARE_BLOCKERS', 'COMBAT_DAMAGE', 'END_COMBAT', 'POSTCOMBAT_MAIN', 'END_TURN'] as const
type Step = (typeof STEPS)[number]

const num = (s: string | null | undefined) => parseInt(s ?? '', 10) || 0
const isLand = (c: Card) => c.types.includes('Land')
const isCreature = (c: Card) => c.types.includes('Creature')
const isInstant = (c: Card) => c.types.includes('Instant') || c.rules.some((r) => /\bflash\b/i.test(r))
const power = (c: Card) => num(c.power)
const toughness = (c: Card) => num(c.toughness)

export function event(game: Game, message: string, extra: Partial<GameEvent> = {}): GameEvent {
  return {
    game,
    message,
    flag: null as never,
    targets: null as never,
    cards: [],
    cards2: [],
    min: null as never,
    max: null as never,
    options: null as never,
    choice: null as never,
    abilities: [],
    amountLabels: null as never,
    specialButton: null as never,
    ...extra,
  }
}

let serial = 0
const freshId = () => `demo-${++serial}-${Math.random().toString(36).slice(2, 8)}`

export class DemoEngine {
  private g: Game
  private script: Script
  /** abilities waiting to go on the stack, in the order they are asked for */
  private triggers: Card[] = []
  /** a spell waiting for its target */
  private casting: Card | null = null
  /** what is still to pay for the spell on the stack, and the lands tapped for it so far */
  private owed: { symbols: string[]; tapped: Card[] } | null = null
  private landsPlayed = 0
  private lines: string[] = []
  private over = false
  private end: GameEnd | null = null
  private drawn = 0
  /** creatures a spell made larger until the turn ends */
  private pumped: { card: Card; power: number; toughness: number }[] = []

  constructor(game: Game, prompt: Prompt | null, script: Script = {}) {
    this.script = script
    this.g = structuredClone(game)
    // the real engine has steps this demo folds into its stops
    if (this.g.step === 'FIRST_COMBAT_DAMAGE') this.g.step = 'COMBAT_DAMAGE'
    if (this.g.step === 'CLEANUP') this.g.step = 'END_TURN'
    if (prompt?.type === 'GAME_TARGET' && prompt.event.cards?.length) {
      // a captured trigger-ordering prompt: the abilities start out unordered and fill the stack as they are chosen
      this.triggers = structuredClone(prompt.event.cards)
      this.g.stack = []
    }
    if (script.paying) this.owed = { symbols: [...this.g.stack[0].manaCost.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]), tapped: [] }
    this.refresh()
  }

  snapshot(): Update {
    return this.update()
  }

  // ---- commands, the same names the gateway has ----

  dispatch(type: string, payload: Record<string, unknown>): Update {
    if (this.over) return this.update()
    switch (type) {
      case 'playerUUID':
        this.answerUuid((payload.value as string | null) ?? null)
        break
      case 'playerBoolean':
        this.answerBoolean(!!payload.value)
        break
      case 'playerString':
        if (payload.value === 'special') this.attackWithAll()
        break
      case 'playerMana':
      case 'playerInteger':
        break
      case 'playerAction':
        this.action(String(payload.action), payload.data as string | null | undefined)
        break
    }
    return this.update()
  }

  // ---- answers ----

  private answerUuid(id: string | null) {
    if (this.triggers.length) return this.pickTrigger(id)
    if (this.casting) return this.pickTarget(id)
    if (!id) return
    if (this.owed) return this.payWith(id)
    const inHand = this.g.hand.find((c) => c.id === id)
    if (inHand) return this.playFromHand(inHand)
    if (this.g.step === 'DECLARE_ATTACKERS') {
      const mine = this.myPlayer().battlefield.find((c) => c.id === id)
      if (mine && (this.canAttack(mine) || this.isAttacking(mine))) return this.toggleAttack(mine)
    }
    if (this.g.step === 'DECLARE_BLOCKERS' && this.foesTurn()) {
      const mine = this.myPlayer().battlefield.find((c) => c.id === id)
      if (mine && this.canBlock(mine)) return this.toggleBlock(mine)
    }
    this.log('Activated abilities are not simulated in the demo.')
  }

  private answerBoolean(value: boolean) {
    if (this.owed) {
      if (value) return
      for (const c of this.owed.tapped) c.permanent!.tapped = false
      const spell = this.g.stack.shift()!
      this.g.hand.push({ ...spell, zone: 'HAND' })
      this.owed = null
      return this.log(`You take ${spell.name} back.`)
    }
    if (this.casting) {
      // Done or Cancel while choosing a target: the spell is not cast
      this.log(`You cancel ${this.casting.name}.`)
      this.casting = null
      return
    }
    if (value) this.pass()
  }

  // ---- playing cards ----

  private playFromHand(card: Card) {
    const mainPhase = this.g.step === 'PRECOMBAT_MAIN' || this.g.step === 'POSTCOMBAT_MAIN'
    if (isLand(card)) {
      if (!mainPhase || this.g.stack.length || this.landsPlayed >= 1) return this.log('You cannot play a land now.')
      this.g.hand = this.g.hand.filter((c) => c.id !== card.id)
      card.zone = 'BATTLEFIELD'
      card.permanent = this.newPermanent(card)
      card.permanent.summoningSick = false
      this.myPlayer().battlefield.push(card)
      this.landsPlayed++
      return this.log(`You play ${card.name}.`)
    }
    const timing = isInstant(card) || (mainPhase && this.g.stack.length === 0)
    if (!timing) return this.log(`${card.name} can only be cast in your main phase with an empty stack.`)
    if (this.available() < card.manaValue) return this.log(`Not enough mana for ${card.name}.`)
    const options = this.targetsFor(card)
    if (options.length) {
      this.casting = card
      return
    }
    this.cast(card, [])
  }

  private pickTarget(id: string | null) {
    const card = this.casting!
    if (!id || !this.targetsFor(card).includes(id)) return
    this.casting = null
    this.cast(card, [id])
  }

  private cast(card: Card, targets: string[]) {
    this.pay(card.manaValue)
    this.g.hand = this.g.hand.filter((c) => c.id !== card.id)
    card.zone = 'STACK'
    card.targets = targets
    card.playable = false
    this.g.stack.unshift(card)
    const at = targets.length ? ` targeting ${this.nameOf(targets[0])}` : ''
    this.log(`You cast ${card.name}${at}.`)
  }

  /** The ids a spell can target, from its text. Spells that do not say "target" have none. */
  private targetsFor(card: Card): string[] {
    const text = card.rules.join(' ')
    const players = this.g.players.map((p) => p.id)
    const creatures = this.g.players.flatMap((p) => p.battlefield.filter(isCreature).map((c) => c.id))
    if (/any target/i.test(text)) return [...players, ...creatures]
    if (/target (creature or planeswalker|creature|nonartifact creature)/i.test(text)) return creatures
    if (/target (player|opponent)/i.test(text)) return players
    return []
  }

  private pickTrigger(id: string | null) {
    if (!id) return // "refresh the list", nothing to change
    const at = this.triggers.findIndex((c) => c.id === id)
    if (at < 0) return
    const [picked] = this.triggers.splice(at, 1)
    picked.zone = 'STACK'
    this.g.stack.unshift(picked) // the first one chosen goes on first, so it resolves last
  }

  // ---- mana ----

  private sources(): { card: Card; amount: number }[] {
    const out: { card: Card; amount: number }[] = []
    for (const c of this.myPlayer().battlefield) {
      if (c.permanent?.tapped) continue
      if (isCreature(c) && c.permanent?.summoningSick) continue
      let amount = 0
      for (const rule of c.rules) {
        const add = /\{T\}[^:]*:\s*Add\s+([^.]*)/i.exec(rule.replace(/<[^>]*>/g, ''))?.[1]
        if (!add) continue
        const symbols = add.match(/\{[WUBRGC]\}/g)?.length ?? 0
        amount = Math.max(amount, /any color|any type/i.test(add) ? 1 : symbols)
      }
      if (amount > 0) out.push({ card: c, amount })
    }
    return out.sort((a, b) => Number(isLand(b.card)) - Number(isLand(a.card)))
  }

  /** One land for the cost: its color if that is asked for, else one of the generic mana. */
  private payWith(id: string) {
    const { symbols, tapped } = this.owed!
    const land = this.myPlayer().battlefield.find((c) => c.id === id && isLand(c) && !c.permanent?.tapped)
    const color = land && /\{T\}: Add \{([WUBRGC])\}/.exec(land.rules.join(' ').replace(/<[^>]*>/g, ''))?.[1]
    if (!land || !color) return
    const own = symbols.indexOf(color)
    const at = own >= 0 ? own : symbols.findIndex((s) => /^\d+$/.test(s))
    if (at < 0) return
    land.permanent!.tapped = true
    tapped.push(land)
    if (own < 0 && num(symbols[at]) > 1) symbols[at] = String(num(symbols[at]) - 1)
    else symbols.splice(at, 1)
    if (symbols.length) return
    this.owed = null
    this.log(`You cast ${this.g.stack[0].name}.`)
  }

  private available(): number {
    return this.sources().reduce((n, s) => n + s.amount, 0)
  }

  private pay(cost: number) {
    let paid = 0
    for (const s of this.sources()) {
      if (paid >= cost) break
      s.card.permanent!.tapped = true
      paid += s.amount
    }
  }

  // ---- passing priority ----

  private pass() {
    if (this.g.stack.length) return this.resolveTop()
    this.advance()
  }

  /** One stop forward. Steps with nothing to do are skipped, like the engine does with default stops. */
  private advance() {
    for (;;) {
      const next = STEPS[STEPS.indexOf(this.g.step as Step) + 1]
      if (this.foesTurn() && (!next || next === 'END_TURN')) return this.myTurn()
      if (!next) return this.opponentTurn()
      this.enter(next)
      switch (next) {
        case 'PRECOMBAT_MAIN':
        case 'POSTCOMBAT_MAIN':
          return
        case 'DECLARE_ATTACKERS':
          if (!this.foesTurn() && this.myPlayer().battlefield.some((c) => this.canAttack(c))) return
          break
        case 'DECLARE_BLOCKERS':
          if (this.g.combat.length) {
            this.opponentBlocks()
            return
          }
          break
        case 'COMBAT_DAMAGE':
          if (this.g.combat.length) {
            this.dealCombatDamage()
            return
          }
          break
        case 'END_COMBAT':
          this.g.combat = []
          this.clearAttackMarks()
          break
        case 'END_TURN':
          return this.opponentTurn()
      }
    }
  }

  private enter(step: Step) {
    this.g.step = step
    this.g.phase = step
  }

  private resolveTop() {
    const item = this.g.stack.shift()!
    const text = item.rules.join(' ').replace(/<[^>]*>/g, '')
    const name = item.source?.name ?? item.name
    const isSpell = !!item.setCode

    if (isSpell && (item.types.includes('Instant') || item.types.includes('Sorcery'))) {
      this.log(`${name} resolves.`)
      this.applyEffect(item, text, item.targets[0])
      item.zone = 'GRAVEYARD'
      item.targets = []
      const foes = this.script.foeSpells?.includes(item.id)
      ;(foes ? this.foe() : this.myPlayer()).graveyard.push(item)
    } else if (isSpell) {
      item.zone = 'BATTLEFIELD'
      item.targets = []
      item.permanent = this.newPermanent(item)
      this.myPlayer().battlefield.push(item)
      this.log(`${name} enters the battlefield.`)
    } else {
      this.log(`${name}'s ability resolves.`)
      this.applyTrigger(item, text)
    }
    this.checkDeaths()
  }

  private applyEffect(item: Card, text: string, target: string | undefined) {
    const damage = /deals (\d+) damage/i.exec(text)
    const destroy = /destroy target/i.test(text)
    const pump = /gets \+(\d+)\/\+(\d+) until end of turn/i.exec(text)
    if (!target) return
    const player = this.g.players.find((p) => p.id === target)
    if (damage) {
      const n = Number(damage[1])
      if (player) {
        player.life -= n
        this.log(`${item.name} deals ${n} damage to ${player.name}.`)
      } else {
        const hit = this.findPermanent(target)
        if (hit) {
          hit.permanent!.damage += n
          this.log(`${item.name} deals ${n} damage to ${hit.name}.`)
        }
      }
    } else if (destroy) {
      const hit = this.findPermanent(target)
      if (hit) this.die(hit, 'is destroyed')
    } else if (pump) {
      const grown = this.findPermanent(target)
      if (!grown) return
      this.grow(grown, Number(pump[1]), Number(pump[2]))
      this.pumped.push({ card: grown, power: Number(pump[1]), toughness: Number(pump[2]) })
      this.log(`${grown.name} gets +${pump[1]}/+${pump[2]} until end of turn.`)
    } else {
      this.log(`${item.name} has no effect in the demo.`)
    }
  }

  private applyTrigger(item: Card, text: string) {
    const source = item.source ? this.findPermanent(item.source.id) : undefined
    if (/put a \+1\/\+1 counter on/i.test(text) && source) {
      const counter = source.counters.find((c) => c.name === '+1/+1')
      if (counter) counter.count++
      else source.counters.push({ name: '+1/+1', count: 1 })
      source.power = String(power(source) + 1)
      source.toughness = String(toughness(source) + 1)
    }
    const drain = /each opponent loses (\d+) life and you gain (\d+) life/i.exec(text)
    if (drain) {
      this.foe().life -= Number(drain[1])
      this.myPlayer().life += Number(drain[2])
    }
  }

  private grow(c: Card, p: number, t: number) {
    c.power = String(power(c) + p)
    c.toughness = String(toughness(c) + t)
  }

  // ---- combat ----

  private foesTurn(): boolean {
    return this.g.activePlayerId === this.foe().id
  }

  private canBlock(c: Card): boolean {
    return isCreature(c) && !c.permanent?.tapped
  }

  /** Your creature blocks the first attacker nobody blocks yet, or stops blocking. */
  private toggleBlock(c: Card) {
    const at = this.g.combat.find((grp) => grp.blockers.includes(c.id))
    if (at) {
      at.blockers = at.blockers.filter((id) => id !== c.id)
      at.blocked = at.blockers.length > 0
      return
    }
    const group = this.g.combat.find((grp) => !grp.blocked)
    if (!group) return this.log('Every attacker is blocked already.')
    group.blockers = [c.id]
    group.blocked = true
    this.log(`${c.name} blocks ${this.nameOf(group.attackers[0])}.`)
  }

  private canAttack(c: Card): boolean {
    return isCreature(c) && !c.permanent?.tapped && !c.permanent?.summoningSick && !c.permanent?.attachedTo
  }

  private isAttacking(c: Card): boolean {
    return this.g.combat.some((grp) => grp.attackers.includes(c.id))
  }

  private toggleAttack(c: Card) {
    const foe = this.foe()
    const at = this.g.combat.findIndex((grp) => grp.attackers.includes(c.id))
    if (at >= 0) {
      this.g.combat.splice(at, 1)
      c.permanent!.tapped = false
      return
    }
    c.permanent!.tapped = true
    this.g.combat.push({ defenderId: foe.id, defenderName: foe.name, blocked: false, attackers: [c.id], blockers: [] })
    this.log(`${c.name} attacks.`)
  }

  private attackWithAll() {
    if (this.g.step !== 'DECLARE_ATTACKERS') return
    for (const c of this.myPlayer().battlefield) {
      if (this.canAttack(c) && !this.g.combat.some((grp) => grp.attackers.includes(c.id))) this.toggleAttack(c)
    }
  }

  private clearAttackMarks() {
    this.g.combat = []
  }

  /** The opponent blocks each attacker with one untapped creature, strongest first. */
  private opponentBlocks() {
    const free = this.foe()
      .battlefield.filter((c) => isCreature(c) && !c.permanent?.tapped)
      .sort((a, b) => power(b) + toughness(b) - (power(a) + toughness(a)))
    for (const group of this.g.combat) {
      const blocker = free.shift()
      if (!blocker) break
      group.blockers = [blocker.id]
      group.blocked = true
      this.log(`${blocker.name} blocks ${this.nameOf(group.attackers[0])}.`)
    }
  }

  private dealCombatDamage() {
    for (const group of this.g.combat) {
      const attacker = this.findPermanent(group.attackers[0])
      if (!attacker) continue
      const blocker = group.blockers[0] ? this.findPermanent(group.blockers[0]) : undefined
      if (blocker) {
        blocker.permanent!.damage += power(attacker)
        attacker.permanent!.damage += power(blocker)
        this.log(`${attacker.name} and ${blocker.name} deal damage to each other.`)
      } else {
        const foe = this.g.players.find((p) => p.id === group.defenderId) ?? this.foe()
        foe.life -= power(attacker)
        this.log(`${attacker.name} deals ${power(attacker)} damage to ${foe.name}.`)
        if (attacker.commanderInfo) {
          const dealt = attacker.commanderInfo.damage[foe.name] ?? 0
          attacker.commanderInfo = { ...attacker.commanderInfo, damage: { ...attacker.commanderInfo.damage, [foe.name]: dealt + power(attacker) } }
        }
      }
    }
    this.checkDeaths()
  }

  // ---- turns ----

  /** The opponent does nothing, then it is your turn again. */
  private opponentTurn() {
    const foe = this.foe()
    this.g.turn++
    this.g.activePlayerId = foe.id
    this.log(`TURN ${this.g.turn} for ${foe.name}`)
    for (const c of foe.battlefield) {
      if (c.permanent) {
        c.permanent.tapped = false
        c.permanent.damage = 0
        c.permanent.summoningSick = false
      }
    }
    this.log(`${foe.name} passes the turn.`)
    this.myTurn()
  }

  private myTurn() {
    const me = this.myPlayer()
    for (const p of this.pumped) this.grow(p.card, -p.power, -p.toughness)
    this.pumped = []
    this.g.turn++
    this.g.activePlayerId = me.id
    this.log(`TURN ${this.g.turn} for ${me.name}`)
    for (const c of me.battlefield) {
      if (c.permanent) {
        c.permanent.tapped = false
        c.permanent.damage = 0
        c.permanent.summoningSick = false
      }
    }
    this.landsPlayed = 0
    this.g.combat = []
    // there is no library behind the demo: draw a copy of one of the cards in hand
    const model = this.g.hand[this.drawn++ % Math.max(1, this.g.hand.length)] ?? me.battlefield.find(isLand)
    if (model) {
      const copy: Card = { ...structuredClone(model), id: freshId(), zone: 'HAND', playable: false, permanent: null as never }
      this.g.hand.push(copy)
      me.libraryCount = Math.max(0, me.libraryCount - 1)
      this.log(`You draw ${copy.name}.`)
    }
    this.enter('PRECOMBAT_MAIN')
  }

  // ---- skipping ----

  private action(action: string, data: string | null | undefined) {
    switch (action) {
      case 'CONCEDE':
        return this.finish(false, 'You conceded the game.')
      case 'PASS_PRIORITY_UNTIL_STACK_RESOLVED':
        while (this.g.stack.length) this.resolveTop()
        return
      case 'PASS_PRIORITY_UNTIL_TURN_END_STEP':
        while (this.g.stack.length) this.resolveTop()
        if (this.g.step !== 'END_TURN') {
          this.clearAttackMarks()
          this.enter('END_TURN')
        }
        return
      case 'PASS_PRIORITY_UNTIL_NEXT_MAIN_PHASE': {
        while (this.g.stack.length) this.resolveTop()
        const before = this.g.turn
        do this.advance()
        while (this.g.turn === before && this.g.step !== 'POSTCOMBAT_MAIN' && !this.over)
        return
      }
      case 'PASS_PRIORITY_UNTIL_NEXT_TURN':
      case 'PASS_PRIORITY_UNTIL_MY_NEXT_TURN':
      case 'PASS_PRIORITY_UNTIL_END_STEP_BEFORE_MY_NEXT_TURN':
        while (this.g.stack.length) this.resolveTop()
        this.clearAttackMarks()
        return this.opponentTurn()
      case 'TRIGGER_AUTO_ORDER_ABILITY_FIRST':
      case 'TRIGGER_AUTO_ORDER_NAME_FIRST':
        return this.autoOrder(action, data, 'first')
      case 'TRIGGER_AUTO_ORDER_ABILITY_LAST':
      case 'TRIGGER_AUTO_ORDER_NAME_LAST':
        return this.autoOrder(action, data, 'last')
      default:
        return // cancel skip, reset ordering and the like have nothing to undo here
    }
  }

  /** Orders every pending ability like the chosen one: now, or after the others. */
  private autoOrder(action: string, data: string | null | undefined, where: 'first' | 'last') {
    const like = (c: Card) => (action.includes('NAME') ? c.abilityRule === data : c.abilityId === data || c.id === data)
    const same = this.triggers.filter(like)
    if (where === 'first') {
      for (const c of same) this.pickTrigger(c.id)
    } else {
      this.triggers = [...this.triggers.filter((c) => !like(c)), ...same]
    }
  }

  // ---- end of game ----

  private checkDeaths() {
    for (const p of this.g.players) {
      for (const c of [...p.battlefield]) {
        if (isCreature(c) && toughness(c) > 0 && c.permanent!.damage >= toughness(c)) this.die(c, 'dies')
      }
    }
    if (this.foe().life <= 0) this.finish(true, `${this.foe().name} lost the game.`)
    else if (this.myPlayer().life <= 0) this.finish(false, 'You lost the game.')
  }

  private die(c: Card, how: string) {
    for (const p of this.g.players) {
      const at = p.battlefield.findIndex((x) => x.id === c.id)
      if (at < 0) continue
      p.battlefield.splice(at, 1)
      this.g.combat = this.g.combat
        .map((grp) => ({ ...grp, attackers: grp.attackers.filter((id) => id !== c.id), blockers: grp.blockers.filter((id) => id !== c.id) }))
        .filter((grp) => grp.attackers.length > 0)
      if (!c.token) {
        c.zone = 'GRAVEYARD'
        c.permanent = null as never
        p.graveyard.push(c)
      }
      this.log(`${c.name} ${how}.`)
    }
  }

  private finish(won: boolean, info: string) {
    this.over = true
    this.log(info)
    this.end = {
      gameInfo: won ? `You won the game on turn ${this.g.turn}.` : info,
      matchInfo: won ? 'You won the match!' : 'The computer won the match!',
      additionalInfo: 'This was the offline demo.',
      won,
      wins: won ? 1 : 0,
      loses: won ? 0 : 1,
      winsNeeded: 1,
      players: structuredClone(this.g.players),
    }
  }

  // ---- state helpers ----

  private myPlayer(): Player {
    return this.g.players.find((p) => p.you) ?? this.g.players[0]
  }

  private foe(): Player {
    return this.g.players.find((p) => !p.you) ?? this.g.players[1]
  }

  private nameOf(id: string): string {
    const player = this.g.players.find((p) => p.id === id)
    return player?.name ?? this.findPermanent(id)?.name ?? 'a target'
  }

  private findPermanent(id: string): Card | undefined {
    for (const p of this.g.players) {
      const found = p.battlefield.find((c) => c.id === id)
      if (found) return found
    }
    return undefined
  }

  private newPermanent(card: Card): NonNullable<Card['permanent']> {
    return {
      tapped: false,
      damage: 0,
      summoningSick: isCreature(card),
      phasedIn: true,
      copy: false,
      flipped: false,
      transformed: false,
      controller: this.myPlayer().name,
      attachments: [],
      attachedTo: null as never,
    }
  }

  private log(line: string) {
    this.lines.push(line)
  }

  /** Recomputes everything that depends on the state: who can do what, counts, priority. */
  private refresh() {
    const me = this.myPlayer()
    const foe = this.foe()
    const main = this.g.step === 'PRECOMBAT_MAIN' || this.g.step === 'POSTCOMBAT_MAIN'
    const free = main && !this.foesTurn() && this.g.stack.length === 0 && !this.triggers.length && !this.casting
    const mana = this.available()
    for (const c of this.g.hand) {
      const castable = isLand(c) ? free && this.landsPlayed < 1 : (isInstant(c) || free) && mana >= c.manaValue && !this.triggers.length && !this.casting
      c.playable = !this.over && castable
    }
    const attacking = this.g.step === 'DECLARE_ATTACKERS'
    for (const c of me.battlefield) {
      // an attacker stays clickable, clicking it again takes it out of the attack
      c.canAttack = !this.over && attacking && (this.canAttack(c) || this.isAttacking(c))
      c.canBlock = !this.over && this.g.step === 'DECLARE_BLOCKERS' && this.foesTurn() && this.canBlock(c)
    }
    for (const c of foe.battlefield) {
      c.canAttack = false
      c.canBlock = false
    }
    me.handCount = this.g.hand.length
    me.hasPriority = !this.over
    foe.hasPriority = false
    for (const p of this.g.players) p.active = p.id === this.g.activePlayerId
    this.g.priorityPlayerName = me.name
    this.g.myPlayerId = me.id
  }

  private message(): string {
    switch (this.g.step) {
      case 'PRECOMBAT_MAIN':
      case 'POSTCOMBAT_MAIN':
        return 'Play spells and abilities'
      case 'DECLARE_ATTACKERS':
        return 'Select attackers'
      case 'DECLARE_BLOCKERS':
        return this.foesTurn() ? 'Select blockers' : 'Play instants and activated abilities'
      default:
        return 'Play instants and activated abilities'
    }
  }

  private update(): Update {
    this.refresh()
    const state = structuredClone(this.g)
    let prompt: Prompt | null = null
    if (!this.over) {
      if (this.triggers.length) {
        prompt = { type: 'GAME_TARGET', event: event(state, 'Pick triggered ability (goes to the stack first)', { cards: structuredClone(this.triggers), flag: true as never }) }
      } else if (this.owed) {
        prompt = { type: 'GAME_PLAY_MANA', event: event(state, `Pay ${this.owed.symbols.map((s) => `{${s}}`).join('')}`) }
      } else if (this.casting) {
        prompt = { type: 'GAME_TARGET', event: event(state, `Select target for ${this.casting.name}`, { targets: this.targetsFor(this.casting), flag: false as never }) }
      } else {
        const attack = this.g.step === 'DECLARE_ATTACKERS'
        const ids = this.myPlayer().battlefield.filter(isCreature).map((c) => c.id).join(',')
        prompt = {
          type: 'GAME_SELECT',
          event: event(state, this.message(), {
            flag: false as never,
            specialButton: (attack ? 'All attack' : null) as never,
            options: (attack ? { possibleAttackers: ids } : this.message() === 'Select blockers' ? { possibleBlockers: ids } : null) as never,
          }),
        }
      }
    }
    const log = this.lines
    this.lines = []
    return { state, prompt, info: this.over ? null : `${this.message()} - Waiting for you`, log, over: this.over, end: this.end }
  }
}
