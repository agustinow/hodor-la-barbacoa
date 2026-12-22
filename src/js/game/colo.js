const coloIdle = { deck: [], last: -1, age: 0, left: 0, wait: 4 }
function updateColo(dt, allowed) {
  const q = coloIdle
  if (!allowed) {
    q.age = q.left = 0
    q.wait = 4
    return
  }
  if (q.left > 0) {
    q.left = Math.max(0, q.left - dt)
    return
  }
  q.age += dt
  if (q.age < q.wait) return
  if (!q.deck.length) q.deck = coloFacts.map((_, i) => i)
  const id = pick(q.deck.filter(i => i !== q.last))
  q.deck.splice(q.deck.indexOf(id), 1)
  q.last = id
  q.left = 6
  q.age = 0
  q.wait = 12
}
