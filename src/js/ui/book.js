let inspect = 0
let sheet = 0
let filterField = null
let filters = {}
const facets = { tier: 'Rareza', type: 'Tema', kind: 'Uso', owner: 'Afinidad' }
function filteredIds() {
  return activeIds.filter(i => Object.entries(filters).every(([k, v]) => loot[i][k] === v))
}

function libraryFilters() {
  if (filterField) {
    const k = filterField,
      values = [null, ...new Set(activeIds.map(id => loot[id][k]))]
    head('Filtrar por ' + facets[k], 26, 144, 16, gold)
    btn('Cancelar', 504, 128, 110, 26, () => (filterField = null))
    values.forEach((v, j) =>
      btn(
        v === null ? 'Todos' : v === '—' ? 'Sin afinidad' : v,
        26 + (j % 4) * 148,
        165 + Math.floor(j / 4) * 36,
        140,
        31,
        () => {
          if (v === null) delete filters[k]
          else filters[k] = v
          filterField = null
          sheet = 0
          inspect = filteredIds()[0]
        },
        (filters[k] ?? null) === v,
        ice,
      ),
    )
    return
  }
  Object.entries(facets).forEach(([k, title], j) =>
    btn(
      filters[k] === '—' ? 'Sin afinidad' : filters[k] || title + '  +',
      26 + j * 124,
      119,
      117,
      27,
      () => (filterField = k),
      !!filters[k],
      ice,
    ),
  )
  btn('Limpiar', 523, 119, 91, 27, () => {
    filters = {}
    sheet = 0
    inspect = 0
  })
}

function book() {
  pageHead('Archivo', 'La barbacoa', enterTitle)
  btn('Bestiario', 409, 24, 112, 26, () => openBestiary('book'), true, ice)
  ;['Objetos', 'Logros', 'Mensajes'].forEach((s, i) =>
    btn(
      s,
      26 + i * 128,
      85,
      121,
      25,
      () => {
        page = i
        filterField = null
        sheet = 0
        inspect = i ? 0 : filteredIds()[0]
      },
      page === i,
    ),
  )
  const ids = filteredIds()
  if (page === 1 || (!page && !filterField)) {
    const size = page ? 10 : 18,
      total = Math.max(1, Math.ceil((page ? goals : ids).length / size))
    btn(sheet + 1 + ' / ' + total + '   ›', 413, 85, 87, 25, () => {
      sheet = (sheet + 1) % total
      inspect = page ? sheet * size : ids[sheet * size]
    })
  }
  if (!page) {
    libraryFilters()
    if (filterField) return
    tag(ids.filter(i => db.seen[i]).length + ' / ' + ids.length + ' vistos', 613, 98, ice, 'right')
    if (!ids.length) {
      head('Sin coincidencias', 320, 225, 21, cream, 'center')
      label('Cambiá un filtro o tocá Limpiar.', 320, 251, 12, dim, 'center')
      return
    }
    if (!ids.includes(inspect)) inspect = ids[0]
    ids.slice(sheet * 18, sheet * 18 + 18).forEach((i, j) => {
      let x = 26 + (j % 6) * 56,
        y = 158 + Math.floor(j / 6) * 60,
        seen = allItems || db.seen[i],
        on = hot(x, y, 51, 54, () => (inspect = i))
      plate(x, y, 51, 54, on ? '#342747' : '#19152c', inspect === i ? gold : edge)
      if (seen) {
        icon(i, x + 25, y + 25, 40)
        rect(x + 10, y + 49, 31, 2, tiers[loot[i].tier].color)
      } else head('?', x + 25, y + 26, 21, dim, 'center')
    })
    plate(376, 158, 238, 174)
    const known = allItems || db.seen[inspect],
      q = loot[inspect],
      c = tiers[q.tier].color
    if (known) {
      tag(q.tier + ' · ' + q.kind, 495, 174, c, 'center', 211)
      glow(495, 213, 44, c + '44')
      icon(inspect, 495, 213, 60)
      head(q.name, 495, 255, 19, cream, 'center', 211)
      label(q.type + (q.owner === '—' ? '' : ' · ' + q.owner), 495, 274, 11, c, 'center', 211)
      itemText(inspect, 495, 297, 209, null)
    } else {
      head('?', 495, 212, 56, edge, 'center')
      head('Sin descubrir', 495, 260, 20, gold, 'center')
      label(
        inspect in locks ? goals[locks[inspect]].task : 'Encontralo durante una partida.',
        495,
        291,
        11,
        dim,
        'center',
        209,
      )
    }
  } else if (page === 1) {
    tag(Object.keys(db.ach).length + ' / ' + goals.length + ' logros', 613, 98, ice, 'right')
    goals.forEach(({ name, task, reward }, i) => {
      if (Math.floor(i / 10) !== sheet) return
      let x = 26 + Math.floor((i % 10) / 5) * 299,
        y = 122 + (i % 5) * 44
      let ok = db.ach[i]
      plate(x, y, 288, 40, ok ? '#1c2930' : '#171326', ok ? '#39645a' : edge, 4)
      head(ok ? '✓' : num(i + 1), x + 18, y + 20, 15, ok ? ice : dim, 'center')
      head(name, x + 37, y + 12, 12, ok ? ice : cream, 'left', 138)
      label(reward, x + 277, y + 12, 9, ok ? gold : dim, 'right', 96)
      label(task, x + 37, y + 28, 10, dim, 'left', 236)
    })
  } else {
    memories.forEach(([s], i) =>
      btn(i + 1 + '   /   ' + s, 26, 124 + i * 43, 158, 35, () => (inspect = i), i === inspect),
    )
    plate(197, 124, 417, 207)
    if (db.memories & (1 << inspect)) chat(inspect, 211, 140, 385)
    else {
      creature(true, inspect, 402, 195, 104)
      const rival = zones[inspect].alt ? 'a cualquiera de los dos jefes' : 'al jefe'
      head('Vencé ' + rival + ' del piso ' + (inspect + 1), 404, 274, 16, gold, 'center', 370)
      label('Recuperá los mensajes de ese piso.', 404, 299, 11, dim, 'center')
    }
  }
}

function chat(i, x, y, w) {
  tag(memories[i][0], x, y + 1)
  memories[i].slice(1).forEach((s, j) => {
    let k = s.indexOf(' '),
      yy = y + 25 + j * 25
    head(s.slice(0, k), x, yy, 11, s.startsWith('Hodor') ? ice : gold)
    label(s.slice(k).trim(), x + 49, yy, 11.3, cream, 'left', w - 48)
  })
}
