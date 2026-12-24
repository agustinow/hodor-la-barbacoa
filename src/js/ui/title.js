function title() {
  coverScene(false)
  gradient(0, 140, 252, 210, '#0b041ace', '#0b041a00')
  slash(35, 33)
  tag('Ciudad de la Costa     /     04:45', 58, 29, ice)
  g.save()
  g.translate(35, 97)
  g.transform(1, -0.05, -0.1, 1, 0, 0)
  for (let [dy, c] of [
    [6, '#4b1034'],
    [3, '#eb5026'],
    [0, cream],
  ])
    label('HODOR', 0, dy, 100, c, 'left', 249, 'Cover', -0.7)
  poly(
    [
      [1, 32],
      [229, 32],
      [222, 53],
      [0, 53],
    ],
    sun,
  )
  label('LA BARBACOA', 114, 42, 15, night, 'center', 211, 'Head', 4)
  g.restore()
  let y = db.save ? 165 : 178,
    order = 0
  function opt(s, fn) {
    const k = outCubic((anim.screen - 0.06 * order++) / 0.32)
    let on = hot(33, y, 187, 28, fn)
    g.save()
    g.globalAlpha = k
    g.translate(-46 * (1 - k), 0)
    if (on) {
      poly(
        [
          [33, y],
          [219, y],
          [209, y + 26],
          [33, y + 26],
        ],
        sun,
      )
      slash(215, y + 25, 2)
    } else gradient(33, y, 165, 26, '#10051ebf', '#10051e00')
    if (on)
      poly(
        [
          [42, y + 8],
          [48, y + 13],
          [42, y + 18],
        ],
        night,
      )
    head(s, on ? 55 : 42, y + 13, 15, on ? night : cream, 'left', 158)
    g.restore()
    y += db.save ? 28 : 31
  }
  if (db.save) opt('Continuar · Piso ' + (db.save.z + 1), resume)
  opt('Nueva partida', () => {
    hero = 0
    hard = false
    mode('heroes')
  })
  opt('Inicio Rápido', openQuick)
  opt('Archivo', () => {
    page = 0
    filters = {}
    filterField = null
    inspect = sheet = 0
    mode('book')
  })
  opt('Cómo jugar', () => {
    back = 'title'
    mode('help')
  })
  opt('Ajustes', () => {
    back = 'title'
    mode('settings')
  })
  tag('Récord   ' + db.best + '     /     Victorias   ' + db.wins, 35, 339, dim)
  if (!storageOK) tag('Sin guardado local', 603, 339, red, 'right')
}
