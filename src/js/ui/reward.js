function itemText(i, x, y, w) {
  let s = items[i][1],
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
    shop
      ? 'Tienda    /    ' + p.money + ' monedas'
      : starter
        ? 'Cuenta suspendida    ·    Apelación'
        : 'Botín    /    Piso ' + (run.z + 1),
  )
  const canRoll = has(ITEM.munchkin) && p.reroll !== run.z
  choices.forEach((id, i) => {
    const q = loot[id],
      tier = tiers[q.tier],
      cost = price(id)
    const rise = (anim.cards - i * 0.07) / 0.34
    g.save()
    g.globalAlpha = clamp(rise * 2, 0, 1)
    g.translate(0, 70 * (1 - outBack(rise)))
    let x = 26 + i * 199,
      c = tier.color,
      on = hot(x, 89, 189, 208, () => choose(i)),
      y = on ? 85 : 89
    plate(x, y, 189, 208, '#17132b', on ? c : edge, 9)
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
    plate(x + 12, y + 174, 165, 25, on ? c : '#2d2644', c, 4)
    head(
      swapId === id
        ? 'Confirmar cambio' + (shop ? ' · ' + cost : '')
        : shop
          ? 'Comprar   /   ' + cost + ' monedas'
          : id === ITEM.espermatrago
            ? 'Probar suerte'
            : q.kind === 'Consumible'
              ? 'Guardar'
              : has(id)
                ? 'Potenciar ×2'
                : 'Equipar',
      cx,
      y + 186,
      12,
      on ? night : c,
      'center',
    )
    g.restore()
  })
  if (shop) {
    tag('Vida   ' + p.hp + ' / ' + p.max, 610, 22, cream, 'right')
    if (r.service) {
      const used = r.service === 'heal' ? 'Botiquín usado' : 'Oferta renovada'
      head(used + '   ·   Elegí un objeto', 613, 52, 15, ice, 'right')
    } else {
      tag('Opcional   /   Un servicio por piso', 306, 22, gold)
      const servicePrice = serviceCost(),
        rich = p.money >= servicePrice
      btn(
        'Botiquín  +2 vida   ·   ' + servicePrice,
        306,
        37,
        157,
        29,
        () => shopService('heal'),
        rich && p.hp < p.max,
        ice,
        medkitIcon,
      )
      btn('Reroll   ·   ' + servicePrice, 471, 37, 143, 29, () => shopService('roll'), rich, gold, rerollIcon)
    }
  }
  if (canRoll) btn('R  /  Munchkin', 26, 311, 132, 30, reroll, true, ice)
  if (shop) btn('Salir', 480, 311, 134, 29, leaveOffer)
  else if (!starter) btn('Dejar', 501, 311, 113, 29, leaveOffer)
  const hint =
    swapId != null
      ? 'Reemplazás ' + items[slot(loot[swapId].kind)][0]
      : shop
        ? '«' + dialogue()[1] + '»'
        : starter
          ? 'Tres objetos distintos del mismo personaje activan su sinergia.'
          : 'Los consumibles se guardan en la ranura X.'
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
