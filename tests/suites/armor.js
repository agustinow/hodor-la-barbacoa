start()
choose(0)
enter(1)
check(!p.armorPen, 'penetración inicial')
for (const [k, type] of rivals.entries()) {
  if (k === FOE.jefe) continue
  spawn(k, 200, 100)
  const e = r.mobs.at(-1)
  check(e.armor === type.armor && e.armor > 0, 'armadura de ' + type.name)
  p.power = 0
  const hp = e.hp
  hit(e, 3.71)
  check(e.hp === hp - 3.71 && p.power === (3.71 * 0.16) / heroes[hero].cost, 'daño de referencia')
  if (k === FOE.murcielago) {
    hit(e, 100)
    check(
      r.mobs.slice(-2).every(q => q.pup && q.armor === e.armor),
      'armadura de las crías',
    )
  }
}
check(armorDamage(10, 20, 10) === 1200 / 110, 'penetración parcial')
check(armorDamage(10, 20, 80) === 12 && armorDamage(10, 20, -1) === 10, 'límites')
p.armorPen = 20
const guard = r.mobs.find(q => q.k === FOE.blindado)
hit(guard, 10)
check(guard.hp === guard.max - 3.71 - armorDamage(10, guard.armor, 20), 'penetración aplicada')
for (const zone of zones)
  for (const boss of [zone.boss, zone.alt].filter(Boolean)) check(boss.armor > 0, boss.name)
