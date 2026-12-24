const wavesIn = { trial: 3, fight: 2, boss: 1, faces: 1 }

function update(dt) {
  if (state !== 'play') return
  run.time += dt
  itemTick(dt)
  shake = Math.max(0, shake - dt * 15)
  if (p.yarn > 0) p.yarn -= dt
  const fromX = p.x,
    fromY = p.y
  player(dt)
  travel(p, p.x - fromX, p.y - fromY, playerHeight(), dt)
  updateLamp()
  collectCoins(dt)
  const shooting = p.sight != null || ballInPlay()
  p.idleAge = !p.walk && !p.dash && r.clear && !shooting ? (p.idleAge || 0) + dt : 0
  const resting = r.clear && !p.move && !p.dash && !held && !sticks.right && !shooting
  updateColo(dt, hero === HERO.colo && resting && (!speaker() || r.paid))
  friends(dt)
  fx = fx.filter(q => {
    if (q.vx !== undefined) {
      q.x += dt * q.vx
      q.y += dt * q.vy
    }
    return (q.life -= dt) > 0
  })
  if (!r.clear) return updateCombat(dt)
  moveShots(dt)
  if (r.exitDelay > 0) {
    r.exitDelay -= dt
    if (r.exitDelay > 1e-9) return
    delete r.exitDelay
    p.waitingAt = gateAtPlayer()
    if (r.kind === 'trial') return draft('trial')
    if (r.duel) return duelPrize()
    checkpoint()
  }
  checkExits()
}

function updateCombat(dt) {
  hazard(dt)
  updateTraps(dt)
  if (state !== 'play') return
  if (r.pending && (r.delay -= dt) <= 0) wave()
  for (const e of r.mobs) brain(e, dt)
  projectiles(dt)
  if (state !== 'play') return
  r.mobs.filter(e => e.hp <= 0).forEach(farewell)
  r.mobs = r.mobs.filter(e => e.hp > 0)
  if (r.pending || r.mobs.length) return
  if (linked('Belén') && !p.waveHit) p.ball = true
  const total = wavesIn[r.kind]
  if (r.wave >= total) return clearRoom()
  r.pending = true
  r.delay = 0.58
  toast('Oleada ' + (r.wave + 1) + ' / ' + total)
}

function gateAtPlayer() {
  return gates.findIndex(([x, y], i) => {
    const w = i % 2 ? 31 : 15,
      h = i % 2 ? 25 : 30
    return r.links[i] >= 0 && Math.abs(x - p.x) < w && Math.abs(y - p.y) < h
  })
}

function checkExits() {
  if (!exitsOpen()) return
  if (inHub()) {
    if (p.y > 153 || p.x <= 263 || p.x >= 371) return
    const i = r.links.findIndex(j => j >= 0)
    return enter(r.links[i], i)
  }
  const i = gateAtPlayer()
  if (i >= 0) {
    // Si la puerta se abrió debajo del jugador, esperar a que avance hacia ella.
    if (p.waitingAt === i) {
      const { x, y } = walk()
      if (x * dirs[i][0] + y * dirs[i][1] <= 0) return
    }
    return enter(r.links[i], i)
  }
  p.waitingAt = null
  if (r.kind !== 'boss') return
  // Como en The Binding of Isaac: si quedaste en el centro, el portal espera a que te alejes.
  const d = dist(p, portal)
  if (d > 46) r.portal = true
  if (r.portal && d < 26) nextFloor()
}
