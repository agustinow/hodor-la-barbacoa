// La herramienta comparte el sorteo y el precio de los dorados.
const tierName = q => (q.id === ITEM.herramienta ? 'Legendario' : q.tier)
const toolModes = [
  { name: 'Tijera', detail: 'Tijera · Dos fragmentos al 50 % en el primer impacto.' },
  { name: 'Tornillo', detail: 'Tornillo · Atravesá un enemigo para golpear al siguiente.' },
  { name: 'Pinza', detail: 'Pinza · Cada impacto empuja un poco al rival.' },
]

function gearImpact(b, e, damage, killed) {
  if (!killed && has(ITEM.gotita)) e.glue = 1.5
  if (b.tool == null) return
  const a = Math.atan2(b.vy, b.vx)
  // Ni los fragmentos, ni los otros blancos de un mismo arco vuelven a dividirlo.
  if (b.tool === 0 && !b.split) {
    b.split = true
    for (const side of [-1, 1]) {
      const piece = bullet(shots, e, a + side * 0.43, 318, damage / 2, ice, 2.3, 0.65)
      piece.touched.add(e)
    }
  } else if (b.tool === 2 && !killed && !e.gate) {
    const d = e.k === FOE.jefe ? 4 : 14
    e.push = { x: d * Math.cos(a), y: d * Math.sin(a), left: 0.1 }
  }
}

function movePush(e, dt) {
  const q = e.push,
    step = Math.min(dt, q.left)
  const fraction = (q.left ** 2 - (q.left - step) ** 2) / 0.01
  slide(e, clamp(e.x + q.x * fraction, 52, 588), clamp(e.y + q.y * fraction, 89, 302), e.size)
  q.left -= step
  if (q.left < 1e-9) e.push = null
}

const lampRange = 175,
  lampHalf = pi / 6
function updateLamp() {
  if (!has(ITEM.linterna)) {
    p.lamp = null
    return
  }
  const a =
    p.sight != null
      ? shotPath()
      : ((p.walk ? p.bearing : null) ?? p.lamp?.a ?? (p.face < 0 ? (3 * pi) / 4 : pi / 4))
  p.lamp = { x: p.x, y: p.y, a, range: lampRange }
}

function litByLamp(target) {
  const lamp = p.lamp
  if (!lamp || dist(lamp, target) > lamp.range) return false
  return Math.cos(angle(lamp, target) - lamp.a) >= Math.cos(lampHalf) && !blocked(lamp, target, 0)
}

const coinHop = 0.32,
  coinReach = 40

function dropCoins(e) {
  const boss = e.k === FOE.jefe
  if (!boss && Math.random() >= 3 / (waveSize() * wavesIn[r.kind])) return
  for (let i = 0; i < (boss ? 3 : 1); i++) {
    r.coins.push({ x: e.x, y: e.y, age: 0, dx: boss ? (i - 1) * 17 : 0 })
  }
}

function collectCoins(dt) {
  const before = r.coins.length
  if (!before) return
  r.coins = r.coins.filter(coin => {
    if (coin.dx && coin.age < coinHop) {
      const step = Math.min(dt, coinHop - coin.age)
      slide(coin, clamp(coin.x + (coin.dx * step) / coinHop, 43, 597), coin.y, 5)
    }
    coin.age += dt
    return coin.age < coinHop || dist(coin, p) > coinReach || blocked(coin, p, 0)
  })
  const collected = before - r.coins.length
  if (!collected) return
  p.money += collected
  tone(940, 0.058, 'triangle', 0.015, 1370)
  if (r.clear) checkpoint()
}
