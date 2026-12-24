// Botones, táctil, recargas, sinergias perdidas y filtros del Archivo.
{
  const ok = check
  hero = 9
  start()
  choices = [71]
  choose(0)
  enter(1)
  wave()
  walls = []
  p.max = 9
  p.hp = 8
  p.shield = 2
  p.bag[72] = p.bag[60] = 1
  refreshLinks()
  ok(linkPreview(56)[1].includes('Activa Pared'), 'Vista previa 3/3')
  give(56)
  ok(linkPreview(4)[1].includes('Perdés Pared'), 'Aviso de pérdida')
  const tap = (x, y) => {
    draw()
    const i = over({ x, y })
    ok(i >= 0, 'Falta botón ' + x + ',' + y)
    wait = 0
    click(i)
  }
  for (touch of [false, true]) {
    draw()
    for (let i = 0; i < buttons.length; i++)
      for (const b of buttons.slice(i + 1)) {
        const a = buttons[i]
        ok(a.x + a.w < b.x || b.x + b.w < a.x || a.y + a.h < b.y || b.y + b.h < a.y, 'Botones superpuestos')
      }
    tap(521, 23)
    ok(state === 'pause' && tab === 1, 'Mapa')
    mode('play')
    tap(608, 23)
    ok(state === 'pause' && tab === 0, 'Pausa')
    mode('play')
  }
  tap(437, 326)
  ok(p.whey > 0 && !has(60), 'Consumir')
  tap(493, 326)
  ok(p.cool[56] > 0, 'Activable')
  p.dc = 0
  tap(600, 268)
  ok(p.dc > 0, 'Dash')
  p.power = 100
  fire(0)
  tap(554, 323)
  ok(
    shots.some(b => b.recall),
    'Llamada táctil',
  )
  moveShots(0.6)
  ok(!shots.some(b => b.ball), 'Llamar')
  ok(hudDanger(p.x, p.y), 'Transparencia')
  give(4)
  ok(p.lastLost === 'Facu', 'Sinergia perdida')
  stopGame()
  give(ITEM.camara)
  give(ITEM.denver)
  give(ITEM.smashBurger)
  tap(540, 110)
  ok(tab === 2 && inspect === 0, 'Abrir Sinergias desde Equipo')
  const text = []
  const previous = g.fillText
  g.fillText = s => text.push(s)
  for (let i = 0; i < 3; i++) {
    ok(inspect === i, 'Página de sinergias')
    tap(540, 110)
  }
  g.fillText = previous
  ok(inspect === 0, 'Volver a la primera página')
  ok(text.includes('PERDIDA · 2/3') && text.includes('ACTIVA') && text.includes('1/3'), 'Estados de sinergia')
  ok(!text.some(s => /^(Equipado|Te faltan) ·/.test(s)), 'Sin listas de objetos')
  for (const [, effect] of Object.values(bonuses))
    ok(text.filter(s => s === effect).length === 1, 'Efecto visible una vez · ' + effect)
  mode('settings')
  const prev = db.showTime
  tap(535, 104)
  ok(db.showTime !== prev, 'Reloj')
  tap(535, 104)
  mode('book')
  page = 0
  sheet = 0
  for (const key in facets)
    for (const value of new Set(activeIds.map(i => loot[i][key]))) {
      filters = { [key]: value }
      draw()
      ok(filteredIds().includes(inspect) && loot[inspect][key] === value, 'Filtro ' + key)
    }
  filters = { kind: 'Activable', owner: 'Facu', tier: 'Raro', type: 'Comida' }
  ok(filteredIds().join() === '56', 'Cuatro filtros')
  filters.owner = 'Odella'
  draw()
  ok(!filteredIds().length, 'Sin coincidencias')
  tap(576, 130)
  ok(filteredIds().length === 76, 'Limpiar')
  mode('play')
  r.mobs = [
    { k: 6, hp: 50, max: 100 },
    { k: 6, hp: 1, max: 10 },
  ]
  hud()
}

// El crítico del HUD es el que usan los ataques, con su tope y el golpe seguro de Shunpo.
{
  const drawHead = head
  let texts = []
  head = s => texts.push(String(s))
  const shown = () => {
    texts = []
    critHUD()
    return texts.find(s => s.endsWith('%'))
  }
  hero = 0
  beginRun(0)
  p.bag = {}
  p.dice = 0
  p.shunpo = false
  check(shown() === '8%', 'crítico de base')
  p.bag[ITEM.ubicacion] = 1
  check(shown() === '16%', 'crítico con Ubicación')
  p.dice = 0.35
  check(shown() === '51%', 'crítico con dados')
  p.dice = 0.9
  check(shown() === '60%', 'tope de crítico')
  p.shunpo = true
  check(shown() === '100%', 'crítico seguro')
  const random = Math.random
  p.shunpo = false
  p.dice = 0
  for (const [luck, crit] of [
    [0.159, true],
    [0.161, false],
  ]) {
    Math.random = () => luck
    check(rollCrit() === crit, 'la tirada usa lo que muestra el HUD')
  }
  Math.random = random
  head = drawHead
}
