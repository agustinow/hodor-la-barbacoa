enterTitle()
draw()
check(!db.save && buttons.some(b => b.fn === openQuick), 'visible desde la primera visita')
tap(100, 220)
check(state === 'quick' && !normalProfile, 'abrir sin activar debug')
goBack()
check(state === 'title' && !db.save && !beforePractice, 'cancelar sin comenzar')
start()
choose(0)
checkpoint()
const stored = JSON.stringify(db)
let writes = 0
localStorage.setItem = () => writes++
enterTitle()
const toggle = () => {
  for (let n = 0; n < 5; n++) debugTap()
}
function tap(x, y) {
  draw()
  wait = 0
  const index = over({ x, y })
  check(index >= 0, 'control ausente')
  click(index)
}
tap(100, 238)
check(state === 'quick' && !normalProfile && JSON.stringify(db) === stored, 'con partida guardada')
check(quick.fair && quick.variant === null, 'justo y ambiente al azar de entrada')
quick.fair = false
tap(182, 232)
tap(315, 155)
tap(560, 236)
tap(400, 257)
check(!quick.alt && quick.z === 4 && quick.id === HERO.facu, 'limpiar jefe incompatible')
tap(559, 319)
check(state === 'play' && bossArt() === 4 && hero === HERO.facu, 'jefe final')
check(!normalProfile && beforePractice && !unlock(HERO.mautone), 'sin desbloqueos de debug')
stopGame()
openPauseTab(4)
check(state === 'title' && JSON.stringify(db) === stored && !writes, 'salir desde pausa')
resume()
check(p.hero === 0 && run.z === 0 && r.kind === 'home', 'continuar partida original')
enterTitle()
for (const [id, who] of heroes.entries()) {
  for (const [z, zone] of zones.entries()) {
    for (const alt of zone.alt ? [false, true] : [false]) {
      openQuick()
      Object.assign(quick, { id, z, alt })
      launchQuick(true)
      check(p.hero === id && p.hp === who.lives && r.kind === 'boss' && run.z === z, 'prueba directa')
      check(floorBoss() === (alt ? zone.alt : zone.boss) && !run.offer, 'jefe elegido')
      resume()
      check(run.alt === alt && r.kind === 'boss', 'conservar el encuentro')
      wave()
      check(r.mobs[0].armor === floorBoss().armor, 'armadura del encuentro')
      clearRoom()
    }
  }
}
openQuick()
tap(315, 155)
tap(560, 236)
tap(441, 319)
check(state === 'choice' && r.kind === 'home', 'base con objeto inicial')
choose(0)
enter(run.rooms.findIndex(q => q.kind === 'boss'))
check(floorBoss() === zones[1].alt, 'desde la base no cambia el encuentro')
finish(true)
goBack()
check(state === 'title' && !writes && JSON.stringify(db) === stored, 'victoria sin alterar el perfil')

openQuick()
quick.id = HERO.mautone
launchQuick(true)
finish(false)
mode('heroes')
check(hero === 0 && !unlock(HERO.mautone) && JSON.stringify(db) === stored, 'otra partida desde la derrota')
enterTitle()
openQuick()
Object.assign(quick, { id: HERO.hodor, z: 1, alt: true, variant: true })
tap(270, 331)
check(state === 'quickGear' && gearList('Todos').length === activeIds.length, 'catálogo completo')
function pickGear(id, twice = false) {
  const index = gearList('Todos').indexOf(id)
  while (gearPicker.page !== Math.floor(index / 16)) tap(335, 324)
  const j = index % 16
  tap(56 + (j % 4) * 92, 138 + Math.floor(j / 4) * 47)
  check(gearPicker.id === id, 'ficha del objeto')
  tap(twice ? 554 : 448, 310)
}
pickGear(ITEM.mouseRgb)
pickGear(ITEM.linterna)
pickGear(ITEM.metaQuest)
pickGear(ITEM.herramienta)
pickGear(ITEM.lamen)
pickGear(ITEM.mate)
pickGear(ITEM.corteVikingo, true)
pickGear(ITEM.entradaCine)
tap(556, 95)
check(gearPicker.filter === 'Elegidos' && gearList('Elegidos').length === 6, 'equipo sin duplicar fichas')
tap(555, 37)
check(state === 'quick' && quick.alt && quick.variant && quick.gear.length === 7, 'mantener ajustes y copias')
tap(559, 319)
check(r.kind === 'boss' && p.shield === 1 && p.lamp && has(ITEM.mouseRgb), 'efectos desde la entrada')
check(has(ITEM.corteVikingo) === 2 && linked('Tecnología'), 'dos copias y sinergia')
check(slot('Activable') === ITEM.herramienta && slot('Consumible') === ITEM.mate, 'ranuras elegidas')
check(!has(ITEM.metaQuest) && !has(ITEM.lamen), 'reemplazos')
enterTitle()
openQuick()
tap(441, 319)
check(state === 'play' && r.kind === 'home' && !run.offer && p.lamp, 'equipo desde la base sin sorteo')
openQuick()
tap(270, 331)
tap(454, 38)
check(!quick.gear.length, 'limpiar equipo')
pickGear(ITEM.espermatrago)
goBack()
launchQuick(true)
check(p.tasted && !has(ITEM.espermatrago), 'consumo al arrancar')
enterTitle()
check(!writes && JSON.stringify(db) === stored, 'equipo de práctica aislado')
openQuick()
openQuickGear()
tap(454, 38)
goBack()
launchQuick(false)
check(state === 'choice' && !equipment().length, 'volver al inicio habitual')
enterTitle()
toggle()
draw()
wait = 0
click(buttons.findIndex(b => b.fn === openQuick))
check(state === 'quick' && normalProfile, 'acceso en debug')
launchQuick(true)
check(!beforePractice && unlock(HERO.mautone), 'debug conserva su propio perfil')
enterTitle()
toggle()
draw()
check(
  buttons.some(b => b.fn === openQuick) && !writes && JSON.stringify(db) === stored,
  'perfil real intacto',
)

// Inicio justo: lo que reparte es lo que anuncia el menú, distinto cada vez.
const total = () => Object.values(p.bag).reduce((sum, n) => sum + n, 0)
Object.assign(quick, { fair: true, gear: [ITEM.mouseRgb], alt: false, variant: null })
for (const id of [HERO.hodor, HERO.enzo])
  for (const z of zones.keys())
    for (const direct of [false, true]) {
      openQuick()
      Object.assign(quick, { id, z, alt: false })
      launchQuick(direct)
      const { items: count, coins, cats: friends } = fairStart(z, direct, id)
      check(
        total() === count && p.money === coins && p.cats.join() === friends.join(),
        'reparto del piso ' + z,
      )
      check((state === 'choice') === (!z && !direct), 'sorteo inicial solo en el primer piso')
      for (const kind in slotIds) check(slotIds[kind].filter(has).length <= 1, 'una sola pieza por ranura')
      check(!p.tasted && new Set(p.cats).size === p.cats.length && p.hp === p.max, 'reparto sano')
      check(count < 3 || Object.keys(p.links).length, 'afinidades contadas')
    }
check(fairStart(1, false).items === 3 && fairStart(4, true).items === 11, 'cantidades')
check(
  fairStart(0, false, HERO.hodor).cats.join() === '0' && fairStart(4, false, HERO.enzo).cats.length === 3,
  'gatos',
)
{
  const bags = new Set()
  openQuick()
  Object.assign(quick, { id: HERO.odella, z: 3 })
  launchQuick(false)
  for (let i = 0; i < 4; i++) {
    bags.add(JSON.stringify(p.bag))
    restartRun()
    check(total() === 7 && p.money === 16 && run.z === 3, 'reiniciar reparte de nuevo')
  }
  check(bags.size > 2, 'objetos distintos cada vez')
}

// El ambiente es parte del piso y el número lo deja al azar.
openQuick()
tap(460, 189)
check(quick.z === 2 && quick.variant === true, 'elegir Depósito')
tap(560, 236)
tap(370, 189)
check(quick.z === 2 && quick.variant === false && quick.alt, 'cambiar de ambiente conserva el jefe')
launchQuick(true)
check(run.variant === false && zoneName() === 'Recursos Humanos', 'ambiente elegido')
openQuick()
tap(460, 121)
check(quick.z === 0 && quick.variant === true && !quick.alt, 'otro piso reinicia el jefe')
tap(315, 121)
check(quick.z === 0 && quick.variant === null, 'el número lo deja al azar')
tap(415, 257)
check(quick.z === 4 && quick.variant === null, 'El tribunal tiene uno solo')

// El casillero misterioso se ve, pero no se elige.
draw()
check(over({ x: 272, y: 232 }) < 0 && buttons.length >= heroes.length, 'casillero misterioso')
tap(270, 307)
check(quick.fair && state === 'quick', 'volver a Justo')
enterTitle()
check(!writes && JSON.stringify(db) === stored, 'el inicio justo no toca el perfil')
