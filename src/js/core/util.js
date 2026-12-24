const pi = Math.PI
const T = 2 * pi
const clamp = (a, b, c) => Math.min(c, Math.max(b, a))
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x)
const pick = a => a[Math.floor(Math.random() * a.length)]
const num = n => String(n).padStart(2, '0')
const easePose = x => {
  x = clamp(x, 0, 1)
  return x * x * (3 - 2 * x)
}
// Giro más corto para ir de un ángulo a otro.
const turnBetween = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from))
const shuffled = list =>
  list
    .map(value => ({ value, luck: Math.random() }))
    .sort((a, b) => a.luck - b.luck)
    .map(q => q.value)
