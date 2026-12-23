function roster() {
  const types = [FOE.diablito, FOE.monitor, FOE.blindado, FOE.avispa, FOE.gemelo, FOE.ariete]
  if (run.z >= 1) types.push(FOE.murcielago, FOE.pendulo)
  if (run.z >= 2) types.push(FOE.interferencia, FOE.francotirador)
  if (run.z >= 3) types.push(FOE.vigia, FOE.helice)
  return types
}

function spawn(k, x, y) {
  const isBoss = k === FOE.jefe,
    z = run.z,
    hp =
      (isBoss ? (190 + z * 85 + z * z * 29) * (isDuel() ? 1.15 : 1) : rivals[k].hp * (1.09 + z * 0.39)) *
      (hard ? 1.24 : 1)
  r.mobs.push({
    x,
    y,
    k,
    size: isBoss ? 24 : k === FOE.blindado ? 14 : 10,
    armor: isBoss ? floorBoss().armor : rivals[k].armor,
    hp,
    max: hp,
    seed: Math.random() * 6,
    fire: 0.45 + Math.random() * 0.48,
    phase: 0,
    flash: 0,
    dash: 0,
    tell: 0,
    age: 0,
  })
}

function waveSize() {
  return 3 + Math.floor(run.z * 0.75) + (run.z === 1) + (r.kind === 'trial') + hard
}

function wave() {
  r.pending = false
  r.wave++
  p.chain = 0
  p.finishBonus = false
  p.waveHit = false
  const first = r.mobs.length
  // El del duelo se levanta de la silla.
  if (isDuel()) spawn(FOE.jefe, 200, 138)
  else if (r.kind === 'boss') spawn(FOE.jefe, 320, p.y < 160 ? 255 : 121)
  else {
    const allowed = roster(),
      count = waveSize()
    for (let j = 0; j < count; j++) {
      const at = {}
      do {
        at.x = 65 + Math.random() * 510
        at.y = 92 + Math.random() * 204
      } while (solid(at.x, at.y, 17) || dist(p, at) < 132)
      const [type] = allowed.splice(Math.floor(Math.random() * allowed.length), 1)
      spawn(type, at.x, at.y)
      sparks(at.x, at.y, red)
    }
  }
  // Las crías e invocaciones usan spawn fuera de la oleada.
  for (let i = first; i < r.mobs.length; i++) r.mobs[i].original = true
  tone(125, 0.35, 'triangle', 0.12, 48)
}

// El daño de referencia ya incluye la armadura base del blanco. Compensarla
// antes de reducir por la restante mantiene el balance exacto sin penetración.
function armorDamage(damage, armor, pen) {
  if (!(pen > 0 && armor > 0)) return damage
  return (damage * (100 + armor)) / (100 + Math.max(0, armor - pen))
}

// Puntos fijos más la parte que ignora la Chumbera.
const armorPenetration = e => p.armorPen + (has(ITEM.chumbera) ? 0.75 * e.armor : 0)

function hit(e, d, dashKill = false) {
  if (e.hp <= 0 || e.gate > 0) return
  if (e.marked > 0) d *= markBoost
  if (hero !== HERO.facu && hero !== HERO.enzo)
    p.power = Math.min(100, p.power + (d * (e.k === FOE.jefe ? 0.095 : 0.16)) / heroes[hero].cost)
  e.hp -= armorDamage(d, e.armor, armorPenetration(e))
  if (e.k === FOE.jefe && !e.awake && e.hp <= e.max / 2) enrage(e)
  e.flash = 0.085
  sparks(e.x, e.y, gold, 3)
  if (e.hp <= 0) {
    sparks(e.x, e.y, red, 16)
    spreadCurse(e)
    if (e.k === FOE.murcielago && !e.pup && !dashKill) splitBat(e)
    run.score += e.k === FOE.jefe ? 500 : e.pup ? 5 : 25
    p.kills++
    if (e.original) dropCoins(e)
    if (has(ITEM.pechuga)) p.meal = true
    if (has(ITEM.daga)) p.dc = 0
    if (linked('Gaming') && ++p.gameKills % 10 === 0) p.money++
    tone(90, 0.09, 'triangle', 0.06, 280)
  }
}

function splitBat(e) {
  for (const side of [-1, 1]) {
    spawn(FOE.murcielago, e.x, e.y)
    const q = r.mobs[r.mobs.length - 1]
    q.size = 7
    q.hp = q.max = e.max * 0.24
    q.pup = true
    q.a = angle(q, p) + (side * pi) / 2
  }
}

function shieldLink(e) {
  if (e.k !== FOE.interferencia || e.stun > 0 || e.hp <= 0) return null
  let target = null
  for (const q of r.mobs) {
    if (q.k === FOE.interferencia || q.k === FOE.jefe || q.hp <= 0 || dist(e, q) > 158 || blocked(e, q))
      continue
    if (!target || q.hp > target.hp) target = q
  }
  return target
}

function rangedDamage(e, b) {
  let scale = 1
  if (e.k === FOE.blindado) {
    if (e.stun > 0) scale = 1.75
    else if ((e.tell > 0 || e.dash > 0) && b.vx * Math.cos(e.a) + b.vy * Math.sin(e.a) < 0) scale = 0.3
  }
  if (r.mobs.some(q => q.k === FOE.interferencia && shieldLink(q) === e)) scale *= 0.48
  return b.d * scale
}
