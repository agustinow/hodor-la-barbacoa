// El equipo se conserva entre pruebas en esta pestaña, fuera del perfil y del guardado.
const gearCatalog = [...activeIds].sort((a, b) => loot[a].name.localeCompare(loot[b].name, 'es'))
const gearFilters = ['Todos', 'Pasivo', 'Activable', 'Consumible', 'Instantáneo', 'Elegidos']
const gearPicker = { filter: 'Todos', page: 0, id: gearCatalog[0] }
const gearPerPage = 16

function openQuickGear() {
  mode('quickGear')
  showGearPage('Todos', 0)
}

function gearList(filter) {
  if (filter === 'Todos') return gearCatalog
  if (filter === 'Elegidos') return gearCatalog.filter(id => quick.gear.includes(id))
  return gearCatalog.filter(id => loot[id].kind === filter)
}

function showGearPage(filter, page) {
  const ids = gearList(filter)
  const last = Math.max(0, Math.ceil(ids.length / gearPerPage) - 1)
  page = clamp(page, 0, last)
  Object.assign(gearPicker, { filter, page, id: ids[page * gearPerPage] })
  cursor = gearFilters.indexOf(filter)
}

function gearReplacement(id) {
  const kind = loot[id].kind
  if (kind in slotIds) return quick.gear.find(other => loot[other].kind === kind && other !== id)
}

function setQuickGear(id, count) {
  const prev = gearReplacement(id)
  quick.gear = quick.gear.filter(other => other !== id && other !== prev)
  const limit = stackable.includes(id) ? 2 : 1
  for (let n = 0; n < Math.min(count, limit); n++) quick.gear.push(id)
  if (!count && gearPicker.filter === 'Elegidos') showGearPage('Elegidos', gearPicker.page)
}

function quickGearScreen() {
  const { filter, page, id } = gearPicker
  const ids = gearList(filter)
  const pages = Math.max(1, Math.ceil(ids.length / gearPerPage))
  pageHead('Objetos iniciales', 'Inicio rápido    /    ' + heroes[quick.id].name)
  label(
    quick.gear.length
      ? 'Este equipo reemplaza el sorteo inicial.'
      : 'Sin selección, se mantiene el inicio habitual.',
    613,
    63,
    11,
    dim,
    'right',
  )
  gearFilters.forEach((kind, i) => {
    const title =
      kind === 'Elegidos' ? 'Elegidos · ' + quick.gear.length : kind === 'Todos' ? kind : kind + 's'
    btn(title, 26 + 99 * i, 85, 93, 26, () => showGearPage(kind, 0), filter === kind, ice)
  })
  const start = page * gearPerPage
  ids.slice(start, start + gearPerPage).forEach((key, j) => {
    const x = 26 + (j % 4) * 92,
      y = 120 + Math.floor(j / 4) * 47,
      selected = id === key,
      copies = quick.gear.filter(other => other === key).length,
      focus = hot(x, y, 86, 43, () => (gearPicker.id = key))
    plate(
      x,
      y,
      86,
      43,
      selected ? '#493129' : copies ? '#14373c' : '#19152c',
      focus ? cream : selected ? sun : copies ? ice : edge,
    )
    if (selected) rect(x + 5, y, 81, 2, sun)
    icon(key, x + 43, y + 16, 28)
    head(loot[key].name, x + 43, y + 35, 10.5, selected ? sun : cream, 'center', 79)
    if (copies) {
      plate(x + 62, y + 4, 20, 14, ice, ice, 3)
      head('×' + copies, x + 72, y + 11, 10.5, night, 'center')
    }
  })
  if (pages > 1) {
    btn('‹   Anterior', 26, 312, 97, 25, () => showGearPage(filter, (page + pages - 1) % pages))
    tag(page + 1 + '  /  ' + pages, 207, 325, cream, 'center')
    btn('Siguiente   ›', 291, 312, 97, 25, () => showGearPage(filter, (page + 1) % pages))
  }
  if (id == null) {
    head('Todavía no elegiste objetos', 207, 199, 17, cream, 'center')
    label('Usá las pestañas para armar tu equipo.', 207, 222, 12, dim, 'center')
  } else quickGearDetail(id)
  btn('Limpiar', 406, 24, 88, 27, () => {
    quick.gear = []
    showGearPage('Todos', 0)
  })
  btn('Listo  ·  ' + quick.gear.length, 504, 24, 110, 27, openQuick, true)
  cursor = Math.min(cursor, buttons.length - 1)
}

function quickGearDetail(id) {
  const q = loot[id],
    c = tiers[q.tier].color,
    count = quick.gear.filter(other => other === id).length,
    prev = gearReplacement(id)
  plate(399, 120, 215, 217)
  tag(q.tier + ' · ' + q.kind, 506, 136, c, 'center', 196)
  glow(506, 171, 39, c + '44')
  icon(id, 506, 171, 53)
  head(q.name, 506, 210, 18, cream, 'center', 196)
  label([q.type, q.owner].filter(name => name !== '—').join('  ·  '), 506, 228, 11, c, 'center', 195)
  itemText(id, 506, 247, 193, quick.id)
  const hint =
    prev != null
      ? 'Reemplaza a ' + loot[prev].name
      : id === ITEM.espermatrago
        ? 'Se consume al arrancar'
        : count
          ? 'En tu equipo  ×' + count
          : ''
  label(hint, 506, 282, 11, ice, 'center', 191)
  const stack = stackable.includes(id)
  btn(
    count ? 'Quitar' : 'Equipar',
    411,
    297,
    stack ? 90 : 191,
    29,
    () => setQuickGear(id, count ? 0 : 1),
    !count,
    ice,
  )
  if (stack)
    btn(
      count === 2 ? 'Dejar uno' : 'Equipar ×2',
      508,
      297,
      94,
      29,
      () => setQuickGear(id, count === 2 ? 1 : 2),
      count < 2,
    )
}
