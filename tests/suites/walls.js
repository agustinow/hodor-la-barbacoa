// El dibujo de cada bloque coincide con donde se detienen los pies, en las 16 salas.
hero = 0
start()
choose(0)
enter(1)
const feet = 14
for (let i = 0; i < layouts.length; i++)
  for (const mirror of [false, true]) {
    Object.assign(r, { layout: i, mirror })
    layoutRoom()
    for (const w of walls) {
      const box = wallBox(w),
        x = w.x + w.w / 2,
        where = `sala ${i}, bloque ${walls.indexOf(w)}`
      const push = (from, to) => {
        const o = { x: from.x, y: from.y }
        for (let k = 0; k < 60; k++) slide(o, o.x + (to.x - from.x) / 60, o.y + (to.y - from.y) / 60, 8)
        return o
      }
      if (w.y > 95) {
        const behind = push({ x, y: w.y - 14 }, { x, y: w.y + 40 }).y + feet
        check(behind > box.top && behind - box.top <= 9, 'pies por detrás en ' + where)
        check(behind < box.foot, 'orden por detrás en ' + where)
      }
      if (w.y + w.h < 300) {
        const front = push({ x, y: w.y + w.h + 14 }, { x, y: w.y + w.h - 40 }).y + feet
        check(front >= box.bottom && front - box.bottom <= 5, 'pies por delante en ' + where)
        check(front > box.foot, 'orden por delante en ' + where)
      }
      check(box.bottom <= 334, 'bloque fuera de la sala ' + i)
    }
  }
// Un gato encima de un bloque no desaparece debajo.
const [w] = walls
check(petDepth({ x: w.x + w.w / 2, y: w.y + w.h / 2 }) > wallBox(w).foot, 'gato sobre un bloque')

// Los objetos cubren el lugar que ocupan en todos los ambientes, sin deformarse de más.
check(blockFrames.length === 9 && blockFrames.every(row => row.length === 4), 'dos objetos por ambiente')
for (const z of zones.keys())
  for (const variant of variants[z] ? [false, true] : [false]) {
    run.z = z
    run.variant = variant
    for (let i = 0; i < layouts.length; i++) {
      Object.assign(r, { layout: i, mirror: false })
      layoutRoom()
      for (const w of walls)
        for (const prop of [0, 1]) {
          const { frame, wide, tall, behind } = blockShape({ ...w, prop }),
            where = doorIndex() + '/' + prop + ' de ' + w.w + '×' + w.h,
            bend = wide / tall / (frame[2] / frame[3])
          check(wide >= w.w - 2 && wide <= w.w + 6.01, 'ancho del objeto ' + where)
          check(tall + behind >= w.h + 13.99 && tall <= 62.01, 'alto del objeto ' + where)
          check(bend > 0.75 && bend < 1.35, 'objeto deformado ' + where + ' ' + bend)
        }
    }
  }

// Se sortean por sala, se conservan al reanudar y las partidas viejas también los reciben.
hero = 0
start()
choose(0)
{
  const seen = new Set()
  for (let i = 0; i < 40; i++) {
    delete r.props
    r.layout = 5
    layoutRoom()
    seen.add(walls.map(w => w.prop).join(''))
  }
  check(seen.size > 6, 'combinaciones distintas')
  enter(1)
  const before = JSON.stringify(walls.map(w => [w.prop, w.flip]))
  checkpoint()
  resume()
  check(JSON.stringify(walls.map(w => [w.prop, w.flip])) === before, 'objetos conservados')
}
