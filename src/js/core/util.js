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
