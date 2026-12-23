let tab = 0
const pauseTabs = ['Equipo', 'Mapa', 'Ayuda', 'Ajustes', 'Menú principal']

function stopGame() {
  tab = 0
  inspect = 0
  mode('pause')
}

function openPauseTab(i) {
  if (i < 2) {
    tab = i
    inspect = 0
  } else if (i === 4) enterTitle()
  else {
    back = 'pause'
    mode(i === 2 ? 'help' : 'settings')
  }
}

function pause() {
  pageHead('En pausa', zoneName() + '   /   ' + clock())
  btn('Continuar', 465, 25, 148, 31, () => mode('play'), true)
  btn(screenLabel(), 265, 25, 185, 31, fullscreen)
  pauseTabs.forEach((s, i) =>
    btn(s, 26, 90 + i * 41, 132, 34, () => openPauseTab(i), i === (tab === 2 ? 0 : tab), ice),
  )
  label('Puntaje   ' + run.score, 26, 311, 11, dim)
  label('Bajas   ' + p.kills, 26, 329, 11, dim)
  plate(171, 90, 443, 242)
  ;[gearTab, mapTab, bonusTab][tab]()
}

function mapTab() {
  mapView(190, 101, 400, 163, true)
  if (has(ITEM.ubicacion)) label('Jefe detectado · ' + bossName(), 390, 282, 11, gold, 'center')
  else if (!run.rooms.every(onMap))
    label('Las salas aparecen al llegar a una vecina', 390, 282, 11, dim, 'center')
  tag('Tu posición', 195, 305, ice)
  tag('Jefe', 310, 305, red)
  tag('Visitada', 386, 305, dim)
  tag('Especial', 500, 305, gold)
}

function bonusTab() {
  const lost = k => k === p.lastLost,
    groups = Object.keys(bonuses).sort((a, b) => lost(b) - lost(a) || (p.links[b] || 0) - (p.links[a] || 0)),
    perPage = 7,
    pages = Math.ceil(groups.length / perPage)
  if (inspect >= pages) inspect = 0
  head('Sinergias', 189, 110, 18)
  label('Tres piezas distintas', 295, 110, 11, dim)
  btn(inspect + 1 + ' / ' + pages + '   ›', 502, 98, 94, 25, () => (inspect = (inspect + 1) % pages))
  const start = inspect * perPage
  groups.slice(start, start + perPage).forEach((k, i, rows) => {
    const y = 134 + i * 28.5,
      active = linked(k),
      count = active ? 'Activa' : (lost(k) ? 'Perdida · ' : '') + (p.links[k] || 0) + '/3'
    head(k + '   /   ' + bonuses[k][0], 189, y, 13, active ? ice : gold, 'left', 302)
    head(count, 593, y, 12, active ? ice : lost(k) ? red : cream, 'right')
    label(bonusText(k), 189, y + 13, 10.5, cream, 'left', 403)
    if (i + 1 < rows.length) line(189, y + 21, 594, y + 21, edge, 0.6)
  })
}

const gearPage = 24
function gearTab() {
  const list = equipment()
  if (inspect >= list.length) inspect = 0
  const current = Math.floor(inspect / gearPage),
    next = (current + 1) * gearPage
  head(heroes[hero].name, 189, 112, 18)
  const openBonuses = () => {
    tab = 2
    inspect = 0
  }
  btn('Sinergias  ›', 499, 98, 98, 25, openBonuses, false, ice)
  label(p.cats.map(k => cats[k]).join(' + '), 486, 112, 10, ice, 'right', 125)
  if (list.length > gearPage)
    btn('Página ' + (1 + current), 281, 98, 74, 25, () => (inspect = next >= list.length ? 0 : next))
  list.forEach((id, j) => {
    if (Math.floor(j / gearPage) !== current) return
    const x = 189 + (j % 8) * 51,
      y = 132 + Math.floor((j % gearPage) / 8) * 46,
      on = hot(x, y, 45, 42, () => (inspect = j))
    plate(x, y, 45, 42, '#271f3e', inspect === j ? gold : on ? ice : tiers[loot[id].tier].color)
    icon(id, x + 22, y + 20, 32)
    if (has(id) > 1) label('×' + has(id), x + 43, y + 35, 10, white, 'right')
  })
  if (list.length) gearDetail(list[inspect])
}

function gearDetail(id) {
  const q = loot[id],
    c = tiers[q.tier].color,
    use = id === ITEM.espermatrago ? 'Marca' : q.kind,
    left = q.kind === 'Activable' ? slotWait(id) : 0
  head(q.name, 190, 282, 15, c, 'left', 195)
  label(q.tier + ' · ' + q.type + ' · ' + use, 597, 282, 10, c, 'right', 201)
  label(
    id === ITEM.herramienta ? toolModes[p.tool].detail : textFor(id),
    190,
    300,
    11,
    white,
    'left',
    left ? 314 : 405,
  )
  if (left) {
    const text =
      id === ITEM.herramienta
        ? left + ' s'
        : left === 'PISO'
          ? 'Próximo piso'
          : left + ' sala' + (left === 1 ? '' : 's')
    head(text, 595, 300, 11, gold, 'right')
  }
  const details = [q.owner, q.type]
    .filter(k => bonuses[k] && q.kind !== 'Consumible')
    .map(k => k + ' ' + Math.min(3, p.links[k] || 0) + '/3' + (linked(k) ? ' · ' + bonuses[k][0] : ''))
  const match = Object.values(combos).find(({ ids }) => ids.includes(id))
  if (match) details.push(match.name + ' ' + match.ids.filter(has).length + '/' + match.ids.length)
  label(details.join('    /    ') || (q.owner !== '—' ? q.owner : ''), 190, 318, 11, ice, 'left', 407)
}
