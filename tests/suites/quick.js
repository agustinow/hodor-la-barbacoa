start()
choose(0)
checkpoint()
const stored = JSON.stringify(db)
let writes = 0
localStorage.setItem = () => writes++
enterTitle()
openQuick()
draw()
check(state === 'title' && !buttons.some(b => b.fn === openQuick), 'acceso exclusivo de debug')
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
toggle()
draw()
wait = 0
click(buttons.findIndex(b => b.fn === openQuick))
check(state === 'quick', 'botón de debug')
tap(296, 223)
tap(395, 153)
tap(560, 236)
tap(396, 258)
check(!quick.alt && quick.z === 4 && quick.id === HERO.facu, 'limpiar jefe incompatible')
tap(562, 316)
check(state === 'play' && bossArt() === 4 && hero === HERO.facu, 'jefe final')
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
tap(395, 149)
tap(560, 236)
tap(390, 317)
check(state === 'choice' && r.kind === 'home', 'base con objeto inicial')
choose(0)
enter(run.rooms.findIndex(q => q.kind === 'boss'))
check(floorBoss() === zones[1].alt, 'desde la base no cambia el encuentro')
enterTitle()
toggle()
draw()
check(
  !buttons.some(b => b.fn === openQuick) && !writes && JSON.stringify(db) === stored,
  'perfil real intacto',
)
