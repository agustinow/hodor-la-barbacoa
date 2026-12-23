function companionX(j) {
  const social = isCalm() && !inHub()
  const side = p.x < 146 ? 1 : p.x > 494 ? -1 : social ? (p.x > 320 ? 1 : -1) : -p.face
  return p.x + side * ((inHub() ? 44 : 30) + j * (inHub() ? 36 : 24))
}

function friends(dt) {
  pets.forEach((q, j) => {
    if (q.love > 0) {
      q.love -= dt
      if (r.clear) {
        const dx = p.x + (p.x > 555 ? -1 : 1) * (inHub() ? 42 : 25) - q.x,
          dy = p.y + 4 - q.y
        const factor = Math.min(1, (dt * 185) / Math.max(0.01, Math.hypot(dx, dy)))
        travel(q, dx * factor, dy * factor, inHub() ? 38 : 22, dt, true)
        q.x += dx * factor
        q.y += dy * factor
        return
      }
    }
    let o = {
        x: r.clear ? companionX(j) : p.x - (23 + j * 15) * p.face,
        y: p.y + 10 + 4 * Math.sin(j * 4),
      },
      n = nearest(q)
    if (q.id === 2 && n) o = n
    if (!n) {
      o.x = clamp(o.x, 40, 595)
      o.y = clamp(o.y, 80, 315)
    }
    let a = angle(q, o),
      v = Math.min(dt * 168, dist(q, o))
    travel(q, v * Math.cos(a), v * Math.sin(a), inHub() ? 38 : 22, dt, true)
    if (q.walk && Math.abs(Math.cos(a)) > 0.2) q.facing = Math.sign(Math.cos(a))
    q.x += v * Math.cos(a)
    q.y += v * Math.sin(a)
    q.cd -= dt
    if (n && q.cd <= 0) {
      q.cd =
        [0.78, 1.6, 0.84][q.id] /
        Math.min(2.5, 1 + 0.75 * has(ITEM.garra) + 0.5 * has(ITEM.atun) + (hero === HERO.sheppard ? 0.45 : 0))
      if (combo('zarpazo')) bad = bad.filter(b => dist(q, b) > 65)
      if (q.id === 2) {
        if (dist(q, n) < 36) {
          hit(n, 7)
          sparks(n.x, n.y, gold)
        }
      } else if (q.id === 1) {
        for (let i = -2; i <= 2; i++) bullet(shots, q, angle(q, n) + i * 0.16, 228, 2, '#ffbd77')
        bad = bad.filter(b => dist(q, b) > 55)
      } else bullet(shots, q, angle(q, n), 268, 3, '#e3e6fc')
    }
  })
}

function pet(q = pets[((pets.lastPet ?? -1) + 1) % pets.length]) {
  if (!q || !r.clear) return
  pets.lastPet = pets.indexOf(q)
  for (let other of pets) other.love = 0
  q.love = 2
  tone(82, 0.7, 'triangle', 0.09, 58)
  toast(cats[q.id] + ' · prrrrrrr')
}
