let walls = []
let nodes = []
function layoutRoom() {
  // Dos bits por bloque: cuál de los dos objetos del ambiente va y si se da vuelta.
  if (layouts[r.layout]) r.props ??= Math.floor(Math.random() * 65536)
  walls = (layouts[r.layout] || []).map(([x, y, w, h], i) => ({
    x: r.mirror ? 640 - x - w : x,
    y,
    w,
    h,
    prop: (r.props >> (2 * i)) & 1,
    flip: (r.props >> (2 * i + 1)) & 1,
  }))
  if (r.kind === 'faces')
    walls = [
      { x: 294, y: 171, w: 52, h: 28, fountain: true },
      { x: 108, y: 62, w: 68, h: 50, desk: true },
    ]
  nodes = []
  for (const { x, y, w, h } of walls)
    for (const u of [x - 17, x + w + 17])
      for (const v of [y - 17, y + h + 17])
        if (u >= 52 && u <= 588 && v >= 89 && v <= 302 && !solid(u, v, 15)) nodes.push({ x: u, y: v })
  for (const a of nodes) a.links = nodes.filter(b => a !== b && !blocked(a, b, 14))
}

function solid(x, y, pad) {
  for (const b of walls)
    if (x > b.x - pad && x < b.x + b.w + pad && y > b.y - pad && y < b.y + b.h + pad) return b
}

function blocked(a, b, pad = 2) {
  const dx = b.x - a.x,
    dy = b.y - a.y
  for (const w of walls) {
    const l = w.x - pad,
      r = w.x + w.w + pad,
      u = w.y - pad,
      d = w.y + w.h + pad
    if (
      Math.max(a.x, b.x) <= l ||
      Math.min(a.x, b.x) >= r ||
      Math.max(a.y, b.y) <= u ||
      Math.min(a.y, b.y) >= d
    )
      continue
    if (!dx || !dy) return true
    const x1 = (l - a.x) / dx,
      x2 = (r - a.x) / dx,
      y1 = (u - a.y) / dy,
      y2 = (d - a.y) / dy
    if (Math.max(0, Math.min(x1, x2), Math.min(y1, y2)) < Math.min(1, Math.max(x1, x2), Math.max(y1, y2)))
      return true
  }
  return false
}

// Próximo punto para llegar a `target` rodeando paredes, o el propio `target` si hay paso.
function steer(e, target = p) {
  const pad = e.size - 0.1
  if (!walls.length || !blocked(e, target, pad)) return target
  if (e.turn && dist(e, e.turn) <= 4) e.passed = e.turn
  else if (e.turn && e.age < e.until) return e.turn
  // Volver a la esquina recién alcanzada dejaba al enemigo yendo y viniendo.
  const open = nodes
      .filter(n => n !== e.passed && !blocked(e, n, pad))
      .map(n => ({ n, first: n, c: dist(n, e) })),
    seen = new Set()
  while (open.length) {
    open.sort((a, b) => b.c - a.c)
    const { n, first, c } = open.pop()
    if (seen.has(n)) continue
    seen.add(n)
    if (!blocked(n, target, pad) || (!blocked(n, target, 7.9) && dist(n, e) > 4)) {
      e.until = e.age + 0.32
      e.turn = first
      return first
    }
    for (const m of n.links) if (!seen.has(m)) open.push({ n: m, first, c: c + dist(n, m) })
  }
  e.passed = null
  return target
}

function slide(o, x, y, s) {
  const a = solid(x, o.y, s)
  if (a) x = x > o.x ? a.x - s : a.x + a.w + s
  const b = solid(x, y, s)
  if (b) y = y > o.y ? b.y - s : b.y + b.h + s
  o.x = x
  o.y = y
  return !!(a || b)
}

// Intersección del rayo con las paredes y los límites de la sala.
function frameReach(frame, a) {
  const dx = Math.cos(a) || 1e-12,
    dy = Math.sin(a) || 1e-12
  let length = Math.min(
    frame.range,
    ((dx > 0 ? 606 : 34) - frame.x) / dx,
    ((dy > 0 ? 321 : 66) - frame.y) / dy,
  )
  for (const w of walls) {
    const x1 = (w.x - frame.x) / dx,
      x2 = (w.x + w.w - frame.x) / dx,
      y1 = (w.y - frame.y) / dy,
      y2 = (w.y + w.h - frame.y) / dy,
      near = Math.max(0, Math.min(x1, x2), Math.min(y1, y2)),
      far = Math.min(length, Math.max(x1, x2), Math.max(y1, y2))
    if (near < far) length = near
  }
  return length
}
