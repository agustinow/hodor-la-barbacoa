function itemText(i, x, y, w, who = hero) {
  let s = textFor(i, who),
    words = s.split(' '),
    a = '',
    b = ''
  if (s.length <= 30) {
    label(s, x, y + 5, 11, cream, 'center', w)
    return
  }
  for (let word of words) {
    if (b || a.length + word.length > Math.ceil(s.length / 2) + 2) b += ' ' + word
    else a += ' ' + word
  }
  label(a.trim(), x, y, 11, cream, 'center', w)
  label(b.trim(), x, y + 14, 11, cream, 'center', w)
}

function linkPreview(id) {
  const q = loot[id]
  if (q.kind === 'Consumible') return [q.type + (q.owner === '—' ? '' : ' · ' + q.owner), 'Uso único']
  const prev = q.kind === 'Activable' ? loot[slot(q.kind)] : null,
    owned = equipment().includes(id)
  const changes = []
  for (const key of Object.keys(bonuses)) {
    const matches = v => v && (v.owner === key || v.type === key)
    const before = p.links[key] || 0
    const gain = matches(q) && !owned ? 1 : 0
    const after = before + gain - (matches(prev) && prev.id !== id ? 1 : 0)
    if (before >= 3 && after < 3) changes.push('Perdés ' + bonuses[key][0])
    else if (before < 3 && after >= 3) changes.push('Activa ' + bonuses[key][0])
  }
  const fields = [q.type, q.owner]
    .filter(k => k !== '—')
    .map(k => {
      if (!bonuses[k]) return k
      const n = p.links[k] || 0
      const next =
        n + (owned ? 0 : 1) - (prev && prev.id !== id && [prev.owner, prev.type].includes(k) ? 1 : 0)
      return k + ' ' + Math.min(n, 3) + (next !== n && n < 3 ? ' > ' + Math.min(next, 3) : '') + '/3'
    })
  return [fields.join('   ·   '), changes.join('  /  ')]
}

// Precio con moneda, centrado en `x`. En rojo si no alcanza.
function priceTag(text, cost, x, y, size, color) {
  g.font = size + 'px Head,sans-serif'
  const before = text ? g.measureText(text.toUpperCase()).width + 9 : 0,
    coin = size * 0.95,
    left = x - (before + coin + 4 + g.measureText(String(cost)).width) / 2
  if (text) head(text, left, y, size, color)
  coinIcon(left + before + coin / 2, y - 0.5, coin / 12)
  head(String(cost), left + before + coin + 4, y, size, color)
}

// Lo que tenés, y cómo quedarías con lo que estás mirando.
function drawWallet(cost) {
  const after = p.money - cost
  plate(452, 14, 162, 54, '#2a1c14f7', gold, 7)
  glow(482, 41, 34, '#ffb84a40')
  coinIcon(482, 40, 2.6)
  head(String(p.money), 505, 41, 34, gold, 'left', 38)
  const wide = p.money > 9 ? 541 : 526
  tag('Tus monedas', wide, 33, cream, 'left', 606 - wide)
  if (cost == null) return
  const poor = after < 0
  head(
    poor ? 'Te faltan ' + -after : 'Te quedan ' + after,
    wide,
    50,
    13,
    poor ? red : ice,
    'left',
    606 - wide,
  )
}

// Botiquín y reroll. Se usa uno solo por piso y no gasta la compra.
function drawServices(x) {
  if (r.service) {
    const used = r.service === 'heal' ? 'Botiquín usado' : 'Oferta renovada'
    return head(used + '   ·   Elegí un objeto', x, 326, 14, ice, 'left', 300)
  }
  const cost = serviceCost(),
    poor = p.money < cost,
    full = p.hp >= p.max
  tag('Un servicio por piso   ·   Vida ' + p.hp + ' / ' + p.max, x, 305, dim)
  for (const [text, kind, at, w, symbol, blocked] of [
    [full ? 'Vida completa' : 'Botiquín +2', 'heal', x, 158, medkitIcon, full],
    ['Otra oferta', 'roll', x + 166, 142, rerollIcon, false],
  ]) {
    const on = hot(at, 313, w, 30, () => shopService(kind)),
      off = poor || blocked
    if (on && !blocked) shopFocus = cost
    plate(at, 313, w, 30, '#211933f9', off ? (on ? red : edge) : on ? cream : gold, 5)
    g.save()
    if (off) g.globalAlpha = 0.45
    symbol(at + 18, 328, cream)
    g.restore()
    if (blocked) head(text, at + 34 + (w - 40) / 2, 328, 12.5, dim, 'center', w - 44)
    else priceTag(text, cost, at + 34 + (w - 40) / 2, 328, 12.5, poor ? red : cream)
  }
}

let shopFocus = null

// Los premios aparecen de golpe. Este segundo evita elegir sin querer lo que quedó bajo el dedo.
const pickDelay = 1.14

function reward() {
  let shop = eventType === 'shop',
    starter = eventType === 'starter'
  pageHead(
    shop
      ? hero === HERO.facu
        ? 'Autoservicio'
        : 'El puesto de Facu'
      : starter
        ? 'Elegí tu primer objeto'
        : eventType === 'trial'
          ? 'Desafío superado'
          : eventType === 'duel'
            ? 'Le ganaste el duelo'
            : 'Un regalo de los gurises',
    shop ? 'Tienda' : starter ? 'Cuenta suspendida    ·    Apelación' : 'Botín    /    Piso ' + (run.z + 1),
  )
  const locked = !shop && wait > 0
  const canRoll = has(ITEM.munchkin) && p.reroll !== run.z
  shopFocus = null
  choices.forEach((id, i) => {
    const q = loot[id],
      tier = tiers[q.tier],
      cost = price(id),
      missing = shop ? cost - p.money : 0,
      poor = missing > 0
    const rise = (anim.cards - i * 0.07) / 0.34
    g.save()
    g.globalAlpha = clamp(rise * 2, 0, 1)
    g.translate(0, 70 * (1 - outBack(rise)))
    let x = 26 + i * 199,
      c = tier.color,
      on = hot(x, 89, 189, 208, () => choose(i)) && !locked,
      y = on && !poor ? 85 : 89
    if (on) shopFocus = cost
    plate(x, y, 189, 208, poor ? '#12101f' : '#17132b', on ? (poor ? red : c) : edge, 9)
    g.save()
    g.clip()
    gradient(x, y, 189, 130, c + '2c', c + '00', true)
    for (let n = 0; n < tier.marks; n++) {
      const dx = x + 12 + 8 * n
      poly(
        [
          [dx, y + 10],
          [dx + 3, y + 14],
          [dx, y + 18],
          [dx - 3, y + 14],
        ],
        c,
      )
    }
    tag(q.tier, x + 14 + tier.marks * 8, y + 14, c, 'left', 60)
    head(q.kind, x + 179, y + 14, 11, c, 'right', 77)
    let cx = x + 94,
      cy = y + 49
    glow(cx, cy, 53, c + '49')
    for (let j = 0; j < 8; j++) {
      let a = t * 0.14 + (j * pi) / 4
      dot(cx + Math.cos(a) * 36, cy + Math.sin(a) * 27, 1, c)
    }
    icon(id, cx, cy + Math.sin(2 * t + i) * 2, 61)
    g.restore()
    head(q.name, cx, y + 91, 18, cream, 'center', 174)
    itemText(id, cx, y + 111, 171)
    const [traits, change] = linkPreview(id)
    line(x + 18, y + 135, x + 171, y + 135, edge, 0.7)
    label(traits, cx, y + (change ? 145 : 152), 11, c, 'center', 172)
    if (change) head(change, cx, y + 160, 11, change.includes('Perdés') ? red : ice, 'center', 174)
    if (poor) {
      // Se apaga la carta, pero el precio y lo que falta quedan a la vista.
      plate(x + 1, y + 1, 187, 170, '#0d0a1878', '#0d0a1800', 9)
      plate(x + 12, y + 174, 165, 25, '#33131f', red, 4)
      priceTag('Te faltan ' + missing + '   ·', cost, cx, y + 186.5, 13, '#ff9aa2')
    } else {
      plate(x + 12, y + 174, 165, 25, on ? c : '#2d2644', locked ? edge : c, 4)
      if (locked) rect(x + 16, y + 196, 157 * (1 - wait / pickDelay), 2, c)
      const verb =
        swapId === id
          ? shop
            ? 'Confirmar'
            : 'Confirmar cambio'
          : shop
            ? 'Comprar'
            : id === ITEM.espermatrago
              ? 'Probar suerte'
              : q.kind === 'Consumible'
                ? 'Guardar'
                : has(id)
                  ? 'Potenciar ×2'
                  : 'Equipar'
      if (shop) priceTag(verb, cost, cx, y + 186.5, 14, on ? night : c)
      else head(verb, cx, y + 186, 12, locked ? dim : on ? night : c, 'center')
    }
    g.restore()
  })
  if (shop) {
    drawServices(canRoll ? 166 : 26)
    drawWallet(shopFocus)
  }
  if (canRoll) btn('R  /  Munchkin', 26, 311, 132, 30, reroll, true, ice)
  if (shop) btn('Salir', 516, 311, 98, 32, leaveOffer)
  else if (!starter) btn('Dejar', 501, 311, 113, 29, leaveOffer)
  // En la tienda, la frase de Facu va junto al título.
  const hint =
    swapId != null
      ? 'Reemplazás ' + items[slot(loot[swapId].kind)][0]
      : shop
        ? '«' + dialogue()[1] + '»'
        : starter
          ? 'Tres objetos distintos del mismo personaje activan su sinergia.'
          : 'Los consumibles se guardan en la ranura X.'
  if (shop) return label(hint, 92, 25, 11, swapId != null ? gold : dim, 'left', 345)
  label(
    hint,
    canRoll ? 319 : starter ? 320 : 249,
    325,
    11,
    dim,
    'center',
    canRoll ? 300 : starter ? 564 : 438,
  )
}
