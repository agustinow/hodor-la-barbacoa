// La elección del escenario es independiente del jefe. El desvío del segundo piso
// se crea al ganar y conserva el portal de la sala anterior.
for (const variant of [false, true])
  for (const alt of [false, true]) {
    hero = HERO.fedeC
    beginRun(1, alt, true, variant)
    check(zoneName() === (variant ? 'Fortín' : 'Ciudad de la Costa') && run.alt === alt, 'ambiente y jefe')
    check(run.rooms.length === 8, 'sin acceso temprano')
    wave()
    const boss = r.mobs[0]
    hit(boss, 9999)
    boss.gate = 0
    hit(boss, 9999)
    update(0.01)
    check(
      r.clear && !p.money && r.coins.length === 3 && run.rooms.length === 9,
      'desvío abierto y oro del jefe',
    )
    Object.assign(p, portal)
    for (let i = 0; i < 99; i++) update(0.01)
    act()
    draw()
    check(run.z === 1 && !exitsOpen() && over(portal) < 0, 'portal bloqueado por tecla y toque')
    update(0.01)
    draw()
    check(run.z === 1 && exitsOpen() && over(portal) >= 0, 'portal disponible sin arrastrar al jugador')
    check(r.links.some(newFaces) && hint().includes('Las Caras'), 'aviso de la puerta nueva')
    walkTo(8)
    check(
      r.kind === 'faces' &&
        !r.mobs.length &&
        !speaker() &&
        walls.length === 2 &&
        walls[0].fountain &&
        canDuel(),
      'la fuente y el escritorio',
    )
    resume()
    check(run.variant === variant && r.kind === 'faces' && run.rooms.length === 9, 'reanudar sin duplicar')
    walkTo(3)
    check(!r.links.some(newFaces), 'el aviso termina al visitarla')
    check(r.clear && !p.money && r.coins.length === 3, 'volver sin cobrar')
    p.x = boss.x
    p.y = boss.y
    collectCoins(0.4)
    check(p.money === 3 && !r.coins.length, 'recoger a la vuelta')
    Object.assign(p, portal)
    act()
    check(run.z === 2 && run.rooms.length === 8, 'portal al piso 3')
  }
