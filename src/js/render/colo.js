// Colo en las salas: sus datos de Dark Souls y la mesa del D20.
// `person` es la x de quien no hay que tapar cuando el globo se abre hacia abajo.
function coloBubble(x, y, person = null) {
  if (!coloIdle.left) return
  const words = coloFacts[coloIdle.last][0].split(' '),
    lines = ['']
  for (const w of words) {
    let j = lines.length - 1
    if (lines[j].length + w.length > 33) lines.push(w)
    else lines[j] += (lines[j] ? ' ' : '') + w
  }
  const h = 23 + lines.length * 13,
    w = 209,
    below = y - h < 43,
    top = below ? y + 90 : y - h
  let l = x - w / 2
  if (below && person != null) l = x < person ? Math.min(l, person - 24 - w) : Math.max(l, person + 24)
  l = clamp(l, 6, 634 - w)
  const tip = clamp(x, l + 12, l + w - 12),
    base = below ? top : top + h
  plate(l, top, w, h, '#130e20f7', '#e29f57', 6)
  poly(
    [
      [tip - 6, base],
      [tip + 6, base],
      [tip, base + (below ? -6 : 6)],
    ],
    gold,
  )
  tag('Colo   /   Dark Souls', l + 11, top + 10, gold)
  lines.forEach((s, i) => label(s, l + 11, top + 24 + i * 13, 11, cream, 'left', w - 22))
}

function drawDiceTable() {
  const { x, y } = diceTable
  glow(x, y - 18, 48, '#ffc35748')
  if (hero !== HERO.colo) actor(heroSprite(HERO.colo), x - 29, y, actorHeight(), -1)
  plate(x - 14, y - 19, 46, 21, '#402238', gold, 4)
  icon(ITEM.dados, x + 9, y - 25 + Math.sin(t * 3) * 2, 32)
}

function drawDiceButton() {
  const { x, y } = diceTable
  const key = !touch && (r.paid || dist(p, diceTable) < 65) ? 'E  /  ' : ''
  btn(key + 'D20  ·  ' + dicePrice + ' monedas', x - 69, y + 6, 134, 26, openDice, true, gold)
}
