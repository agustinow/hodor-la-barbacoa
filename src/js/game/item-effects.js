const cancelUse = text => {
  toast(text)
  return false
}

// `use` devuelve false si no se gasta, o un texto para reemplazar el nombre en el aviso.
const itemUses = {
  [ITEM.herramienta]: {
    seconds: 1,
    use() {
      p.tool = (p.tool + 1) % toolModes.length
      return toolModes[p.tool].detail
    },
  },
  [ITEM.lamen]: { heals: true, use: () => heal(3) },
  [ITEM.metaQuest]: { combat: true, use: () => void (p.quest = 6) },
  [ITEM.muteAll]: { combat: true, cooldown: 2, use: () => void p.shield++ },
  [ITEM.mouseRgb]: { combat: true, use: () => void (p.rgb = 5) },
  [ITEM.pirateria]: {
    use() {
      const k = pick(copies())
      if (k == null) return cancelUse('Sin pasivos para duplicar')
      equip(k)
      return items[ITEM.pirateria][0] + ' · ' + items[k][0]
    },
  },
  [ITEM.mate]: { use: () => (p.power >= 100 ? cancelUse('Energía completa') : gainPower(40)) },
  [ITEM.bizcochos]: { heals: true, use: () => heal(r.kind === 'trial' && r.clear ? 2 : 1) },
  [ITEM.controlRemoto]: { combat: true, use: () => void (p.remote = 1.5) },
  [ITEM.dados]: {
    combat: true,
    cooldown: 2,
    use() {
      const n = 1 + Math.floor(Math.random() * 20)
      p.dice = n === 20 ? 0.35 : n > 10 ? 0.2 : 0.1
      return 'd20 · ' + n + '  /  +' + Math.round(p.dice * 100) + '% crítico'
    },
  },
  [ITEM.barrita]: {
    use() {
      p.bar = true
      p.max++
      heal(1)
    },
  },
  [ITEM.maple]: { heals: true, cooldown: 4, use: () => void (r.egg = { x: p.x, y: p.y }) },
  [ITEM.espadaEspiral]: {
    combat: true,
    use(a) {
      const at = { x: p.x + 48 * Math.cos(a), y: p.y + 48 * Math.sin(a) },
        free = !blocked(p, at) && !solid(at.x, at.y, 5)
      p.sword = { ...(free ? at : { x: p.x, y: p.y }), left: 3, next: 0 }
    },
  },
  [ITEM.whey]: { use: () => void (p.whey = 15) },
  [ITEM.camara]: {
    combat: true,
    use() {
      p.shutter = 0.28
      for (const e of r.mobs) {
        if (e.hp <= 0) continue
        e.frozen = freezeTime(e)
        sparks(e.x, e.y, ice, 5)
      }
      tone(1380, 0.065, 'square', 0.022, 220)
      return 'Flash · Enemigos congelados 3 s · Jefes 1 s'
    },
  },
}

function useItem(consumable = false) {
  if (state !== 'play' || memoOpen) return
  const id = slot(consumable ? 'Consumible' : 'Activable')
  if (id == null) return
  if (id === ITEM.munchkin) return toast('Usá Munchkin al elegir una recompensa')
  const { heals, combat, cooldown = 3, seconds, use } = itemUses[id]
  if (seconds && p.toolWait > 0) return
  if (!consumable && p.cool[id]) return toast('Recarga · ' + p.cool[id] + ' salas')
  if (heals && p.hp >= p.max) return toast('Vida completa')
  if (combat && (r.clear || r.pending)) return toast('Usalo durante el combate')
  const message = use(p.aimed ?? frontAngle())
  if (message === false) return
  if (consumable) {
    delete p.bag[id]
    refreshLinks()
  } else if (seconds) p.toolWait = seconds
  else p.cool[id] = cooldown - (linked('Tecnología') ? 1 : 0)
  tone(690, 0.15)
  toast(message || items[id][0])
  if (r.clear) checkpoint()
}

// Los disparos derivados nunca vuelven a disparar efectos de impacto principal.
function itemArea(o, radius, damage, color, skip) {
  for (const e of r.mobs) if (e !== skip && dist(o, e) < radius && !blocked(o, e)) hit(e, damage)
  for (let j = 0; j < 16; j++)
    sparks(o.x + radius * Math.cos((T * j) / 16), o.y + radius * Math.sin((T * j) / 16), color, 1)
}

function pushAway(radius, interrupt) {
  for (const e of r.mobs || [])
    if (e.k !== FOE.jefe && dist(p, e) < radius && !blocked(p, e)) {
      const a = angle(p, e)
      for (let j = 0; j < 8; j++)
        if (slide(e, clamp(e.x + Math.cos(a) * 4, 52, 588), clamp(e.y + Math.sin(a) * 4, 89, 302), e.size))
          break
      if (interrupt) {
        e.tell = e.burst = e.lock = e.spin = 0
        e.stun = 0.4
      }
      sparks(e.x, e.y, ice)
    }
}

function itemTick(dt) {
  if (p.toolWait > 0) p.toolWait = p.toolWait - dt < 1e-9 ? 0 : p.toolWait - dt
  if (r.egg && p.hp < p.max && dist(r.egg, p) < 16) {
    heal(1)
    delete r.egg
    sparks(p.x, p.y, gold)
    if (r.clear) checkpoint()
  }
  if (r.clear || r.pending) return
  for (const k of ['quest', 'rgb', 'remote', 'solo', 'whey', 'safeDash'])
    if (p[k] > 0) p[k] = Math.max(0, p[k] - dt)
  for (const k of ['zone', 'puddle', 'smoke']) if (p[k] && (p[k].life -= dt) <= 0) p[k] = null
  if (p.sword && (p.sword.next -= dt) <= 0) {
    itemArea(p.sword, 62, 8, sun)
    p.sword.next = 0.55
    if (!--p.sword.left) p.sword = null
  }
  if (has(ITEM.oguri) && !p.oguri && r.mobs.filter(e => e.hp > 0).length === 1) {
    p.oguri = true
    p.solo = 6
    sparks(p.x, p.y, gold)
  }
  if (p.fanRest > 0 && (p.fanRest -= dt) <= 0) {
    p.fan = 0
    p.vented = false
  }
}

function finishItems() {
  for (const key in p.cool) if (p.cool[key] > 0) p.cool[key]--
  if (linked('Bebida')) gainPower(15)
  if (has(ITEM.fernet) && !p.powered) p.fernet = true
  if (r.kind === 'boss' && linked('Comida')) heal(1)
  p.sword = p.zone = p.puddle = p.smoke = null
  p.quest = p.remote = p.rgb = p.solo = p.dice = 0
}

function mainImpact(b, e, base, killed) {
  gearImpact(b, e, base, killed)
  if (linked('Facu') && ++p.wallCount % 4 === 0) {
    const back = bullet(shots, e, angle(e, p), 460, base * 0.5, ice, 4, 1.2)
    back.touched.add(e)
    back.wallPass = true
  }
  const group = b.volley
  if (!group.hit) {
    group.hit = true
    if (has(ITEM.joystickTryhard)) p.streak = Math.min(5, p.streak + 1)
    if (linked('Fede S') && !p.finishBonus && ++p.chain >= 3) {
      p.finishBonus = true
      gainPower(8)
    }
    if (has(ITEM.pipas) && ++p.seeds % 5 === 0) {
      for (const sign of [-1, 1])
        bullet(shots, e, group.a + (sign * pi) / 2, 330, b.base * 0.5, gold).touched.add(e)
    }
    if (has(ITEM.camisaFloreada) && b.boom) itemArea(e, 65, 8, gold)
    if (linked('Odella') && p.walkCharge >= 200) {
      itemArea(e, 75, 5, ice)
      p.walkCharge = 0
    }
  }
  if (b.crit && linked('Colo') && !p.rolled) p.guard = p.rolled = true
  if (linked('Andy') && ++p.hitCount % 4 === 0) p.zone = { x: e.x, y: e.y, life: 1.5 }
  if (linked('Musical') && ++p.echo % 3 === 0) bullet(shots, b.origin, group.a, 420, b.d * 0.5, ice)
  if (has(ITEM.smashBurger) && killed) itemArea(e, 55, b.base * 0.6, sun, e)
  if (has(ITEM.palillos) && !b.boosted) {
    b.d *= 1.4
    b.boosted = true
  }
  if (b.crit && has(ITEM.cableAuxiliar) && !group.crits.has(e)) {
    group.crits.add(e)
    if (++p.crits % 12 === 0) heal(1)
  }
  if (has(ITEM.guitarra) && !b.jumped) {
    const q = nearest(e, e)
    if (q && dist(e, q) < 180) {
      b.jumped = true
      hit(q, 3)
      fx.push({ x: e.x, y: e.y, u: q.x, v: q.y, life: 0.13, c: teal })
    }
  }
  if (has(ITEM.joystickAzul))
    for (const sign of [-1, 1])
      bullet(shots, e, Math.atan2(b.vy, b.vx) + (sign * pi) / 2, 238, base * 0.4, white, 2, 0.75).touched.add(
        e,
      )
}
