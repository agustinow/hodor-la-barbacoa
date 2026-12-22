let beast = 0
function help() {
  pageHead('Cómo jugar', 'Manual de supervivencia', () => mode(back))
  btn(
    'Bestiario',
    409,
    24,
    112,
    26,
    () => {
      beast = 0
      mode('bestiary')
    },
    true,
    ice,
  )
  let guides = [
    ['Movimiento', 'W A S D', 'Arrastrá a la izquierda.'],
    ['Disparo', 'Flechas / clic', 'Arrastrá a la derecha.'],
    ['Esquive', 'Espacio', 'Atravesá disparos.'],
    ['Poder', 'Q', 'Activá con la barra llena.'],
    ['Interactuar', 'E', 'Hablá o comprá.'],
    ['Acariciar', 'C', 'También podés tocar al gato.'],
    ['Objetos', 'R / X', 'Activar / consumir.'],
    ['Pausa y mapa', 'P / Esc', 'Consultá las rutas y el equipo.'],
  ]
  guides.forEach(([n, k, d], i) => {
    let y = 99 + i * 31
    line(26, y + 16, 351, y + 16, edge, 0.6)
    head(n, 26, y, 12)
    label(k, 130, y, 11, gold)
    label(d, 212, y, 10, dim, 'left', 140)
  })
  plate(371, 88, 243, 246)
  tag('Objetivo', 390, 108)
  head('Recuperá tu cuenta', 390, 131, 20)
  ;[
    ...(hero === HERO.facu
      ? ['Mantené y soltá para patear.', 'Recogé la pelota o llamala con Q.']
      : ['Disparás en cuatro ejes. Cada tercer', 'tiro perfora y pega más fuerte.']),
    '',
    'Pasá por una bala o un enemigo con',
    'el dash para devolver una ráfaga.',
    'Las paredes frenan los disparos.',
    '',
    'Vencé a los jefes de los cinco pisos.',
    'Sumá gatos en las salas de amigos.',
    'Tus logros se guardan entre partidas.',
  ].forEach((s, j) => label(s, 390, 158 + j * 16, 11, cream, 'left', 207))
}

function bestiary() {
  pageHead('Bestiario', 'Cómo jugar    /    Enemigos comunes', () => mode('help'))
  const ids = rivals.map((_, k) => k).filter(k => k !== 6)
  ids.forEach((k, i) => {
    const x = 26 + (i % 4) * 80,
      y = 89 + Math.floor(i / 4) * 82
    const hover = hot(x, y, 74, 76, () => (beast = k))
    plate(x, y, 74, 76, k === beast ? '#382338' : '#161226', k === beast ? gold : hover ? cream : edge, 6)
    creature(false, k, x + 37, y + 30, 46)
    head(rivals[k].name, x + 37, y + 63, 11, k === beast ? gold : cream, 'center', 68)
  })
  const { name, attack, tactic } = rivals[beast]
  plate(354, 89, 260, 240, '#151124fa', edge)
  glow(484, 138, 62, '#ff685331')
  creature(false, beast, 484, 136, 80)
  head(name, 484, 191, 21, gold, 'center')
  function wrapHint(text, y, color) {
    const words = text.split(' ')
    let row = ''
    for (const word of words) {
      if ((row + word).length > 37) {
        label(row.trim(), 484, y, 12, color, 'center', 236)
        y += 15
        row = ''
      }
      row += word + ' '
    }
    label(row.trim(), 484, y, 12, color, 'center', 236)
  }
  wrapHint(attack, 219, cream)
  tag('Cómo enfrentarlo', 484, 265, ice, 'center')
  wrapHint(tactic, 285, cream)
}
