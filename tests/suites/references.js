// Un nombre mal escrito como ITEM.x daría undefined sin avisar.
const tables = { ITEM, HERO, FOE, GOAL }
for (const file of scripts)
  for (const [, table, key] of readText(file).matchAll(/\b(ITEM|HERO|FOE|GOAL)\.(\w+)/g))
    check(key in tables[table], `${table}.${key} no existe en ${file}`)
for (const id of activeIds.filter(id => ['Activable', 'Consumible'].includes(loot[id].kind)))
  check(itemUses[id] || id === ITEM.munchkin, 'sin uso ' + loot[id].name)
for (const id of heroes.keys())
  check(powers[id] || [HERO.facu, HERO.enzo].includes(id), 'sin poder ' + heroes[id].name)

// Cada imagen, sonido y script nombrado tiene que existir.
const named = [...scripts, 'src/index.html', 'src/style.css', 'src/game.webmanifest'].flatMap(file =>
  [...readText(file).matchAll(/assets\/[\w./-]+\.\w+/g)].map(m => 'src/' + m[0]),
)
for (const file of new Set(named)) check(fileExists(file), 'falta ' + file)
check(named.length > 35, 'referencias')
