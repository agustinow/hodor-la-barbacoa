let beast = 0
function help() {
  pageHead('Cómo jugar', 'Manual de supervivencia', () => mode(back))
  btn('Bestiario', 409, 24, 112, 26, () => openBestiary('help'), true, ice)
  let guides = [
    ['Movimiento', 'W A S D', 'Arrastrá a la izquierda.'],
    ['Disparo', 'Flechas / clic', 'Arrastrá a la derecha.'],
    ['Esquive', 'Espacio', 'Atravesá disparos.'],
    ['Poder', 'Q', 'Activá con la barra llena.'],
    ['Interactuar', 'E', 'Hablá o comprá.'],
    ['Acariciar', 'C', 'También podés tocar al gato.'],
    ['Objetos', 'R / X', 'Activar / consumir.'],
    ['Reiniciar', 'R sostenida', 'Empezá otra partida.'],
    ['Pausa y mapa', 'P / Esc', 'Consultá las rutas y el equipo.'],
  ]
  guides.forEach(([n, k, d], i) => {
    let y = 98 + i * 28
    line(26, y + 14, 351, y + 14, edge, 0.6)
    head(n, 26, y, 12)
    label(k, 130, y, 11, gold)
    label(d, 212, y, 10, dim, 'left', 140)
  })
  plate(371, 88, 243, 246)
  tag('Objetivo', 390, 108)
  head('Recuperá tu cuenta', 390, 131, 20)
  ;[
    '360° con mouse o palanca táctil.',
    '8 direcciones con flechas.',
    ...(hero === HERO.facu
      ? ['Mantené y soltá para patear.', 'Recogé la pelota o llamala con Q.']
      : ['Cada tercer tiro perfora y pega más.']),
    'Un crítico hace el doble de daño.',
    'Atravesá balas o enemigos con el dash.',
    'La contra te protege durante 0,6 s.',
    'Las paredes frenan los disparos.',
    'Acercate para juntar las monedas.',
    'Vencé a los jefes de los cinco pisos.',
    'Sumá gatos en las salas de amigos.',
    'Tus logros se guardan entre partidas.',
  ].forEach((s, j) => label(s, 390, 156 + j * 15, 11, cream, 'left', 207))
}

let bestiaryBack = 'help'
let bossTab = false
function openBestiary(from) {
  bestiaryBack = from
  bossTab = false
  beast = 0
  mode('bestiary')
}

function bestiary() {
  const source = bestiaryBack === 'book' ? 'Archivo' : 'Cómo jugar'
  pageHead('Bestiario', source + '    /    La barbacoa', () => mode(bestiaryBack))
  ;['Enemigos   ' + (rivals.length - 1), 'Jefes   ' + (bossGuide.length + 1)].forEach((title, i) =>
    btn(
      title,
      278 + i * 124,
      24,
      117,
      26,
      () => {
        bossTab = !!i
        beast = 0
      },
      bossTab === !!i,
      ice,
    ),
  )
  const ids = bossTab
    ? [0, 5, 1, 6, 2, 7, 3, 8, 4, duelArt]
    : rivals.map((_, k) => k).filter(k => k !== FOE.jefe)
  const columns = 4
  const width = 320 / columns
  const entry = k =>
    k === duelArt && bossTab ? duelist : bossTab ? zones[k % 5][k >= 5 ? 'alt' : 'boss'] : rivals[k]
  ids.forEach((k, i) => {
    const x = 26 + (i % columns) * width,
      cx = x + (width - 6) / 2,
      y = 89 + Math.floor(i / columns) * 82
    const hover = hot(x, y, width - 6, 76, () => (beast = k))
    plate(
      x,
      y,
      width - 6,
      76,
      k === beast ? '#382338' : '#161226',
      k === beast ? gold : hover ? cream : edge,
      6,
    )
    creature(bossTab, k, cx, y + 31, 46)
    head(entry(k).name, cx, y + 64, 11, k === beast ? gold : cream, 'center', width - 12)
  })
  const { name } = entry(beast)
  const [attack, tactic] =
    bossTab && beast !== duelArt ? bossGuide[beast] : [entry(beast).attack, entry(beast).tactic]
  plate(354, 89, 260, 240, '#151124fa', edge)
  glow(484, 138, 62, '#ff685331')
  if (bossTab) tag(beast === duelArt ? kinds.faces : 'Piso ' + (1 + (beast % 5)), 366, 104, ice)
  const art = bossTab && beast === 4 && t % 5 > 2.5 ? 9 : beast
  creature(bossTab, art, 484, 136, 80)
  head(name, 484, 191, 21, gold, 'center', 242)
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
  wrapHint(attack, 214, cream)
  tag('Cómo enfrentarlo', 484, 265, ice, 'center')
  wrapHint(tactic, 282, cream)
}
