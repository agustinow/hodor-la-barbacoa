function overCover(dialog) {
  coverScene()
  rect(0, 0, 640, 360, '#080519bd')
  plate(92, 77, 456, 211, night, '#b89467', 12)
  dialog()
}

function confirmDialog() {
  tag('Partida guardada', 119, 106)
  head('¿Empezar de nuevo?', 119, 142, 29)
  label('Se pierde la partida en curso. Conservás el archivo y los logros.', 119, 182, 12, dim, 'left', 403)
  btn('Cancelar', 119, 225, 158, 35, () => mode('heroes'))
  btn('Nueva partida', 290, 225, 230, 35, start, true)
}

function dealDialog() {
  const [, offer, terms, accept, thanks] = dialogue(),
    english = hero === HERO.belen
  const agree = () => {
    p.deal = 1
    r.paid = true
    checkpoint()
    mode('play')
    toast(english ? 'You owe me a burger!' : thanks)
  }
  if (hero === HERO.odella) icon(ITEM.burgerVilas, 167, 182, 95)
  else actor(heroSprite(HERO.odella), 167, 260, 154)
  tag(speaker() + '    /    Trato opcional', 241, 105)
  head('Cardio por contrato', 241, 132, 23)
  label('«' + offer, 241, 160, 13, cream, 'left', 279)
  label(terms + '»', 241, 177, 13, cream, 'left', 279)
  label('Hamburguesa al terminar · +1 vida máx. y curás 4', 241, 205, 11, ice, 'left', 283)
  btn(english ? 'Deal!' : accept, 241, 230, 138, 32, agree, true)
  btn(english ? 'Maybe later' : 'Después veo', 387, 230, 137, 32, () => mode('play'))
}

const fallTime = 1.15

// La sala se apaga alrededor del personaje antes de mostrar el resumen.
function fall() {
  const k = clamp(anim.screen / fallTime, 0, 1)
  drawWorld()
  g.save()
  g.globalAlpha = 0.85 * easePose(k * 1.4)
  rect(0, 0, 640, 360, night)
  g.restore()
  glow(p.x, p.y, 80 * (1 - k * 0.5), '#ff324630')
  drawPlayer(footY(), playerHeight())
}

function ending() {
  if (state === 'dead' && anim.screen < fallTime) return fall()
  let win = state === 'win',
    all = p.cats.length === 3,
    cl = win ? gold : red
  if (win) {
    nocturna()
    gradient(0, 0, 465, 360, '#0a0319ff', '#0a071b55')
    actor(heroSprite(hero), 455, 298, 141, -1)
    p.cats.forEach((id, i) => kitty(391 + i * 58, 305, id, 51, i ? -1 : 1))
  } else {
    field(run.z)
    rect(0, 0, 640, 360, '#0b041dca')
    glow(473, 171, 170, '#ff323652')
    creature(true, bossArt(), 466, 178, 244)
    motes(red)
  }
  tag(
    win ? 'Apelación aceptada   /   Final ' + (hard ? 'III' : all ? 'II' : 'I') : 'Se terminó la partida',
    35,
    57,
    cl,
  )
  head(
    win ? (hard ? 'Sin apelación' : all ? 'El emperador' : 'Una más y cierro') : 'Cuenta suspendida',
    34,
    100,
    37,
    cream,
    'left',
    332,
  )
  let copy = win
    ? hard
      ? ['El tribunal te pide que moderes el servidor.', 'Fahrmut abandonó Mafia.']
      : all
        ? ['Julio César pisa Enter.', 'Se archivan todas las denuncias.']
        : ['Te devuelven la cuenta. Odella ya está en Mafia.', '«Nos jugamos al menos un lolcito»']
    : ['«¿Probaste con otra cuenta?»', '«Me banearon las cuentas asociadas a ese mail»']
  copy.forEach((s, i) => label(s, 36, 148 + 20 * i, 13, i ? ice : cream, 'left', 314))
  line(36, 199, 329, 199, edge)
  ;[
    ['Piso', run.z + 1],
    ['Bajas', p.kills],
    ['Tiempo', clock()],
    ['Puntos', run.score],
  ].forEach(([s, n], i) => {
    tag(s, 36 + 76 * i, 218, dim)
    head(String(n), 36 + 76 * i, 239, 19)
  })
  btn('Otra partida', 35, 280, 164, 35, () => mode('heroes'), true)
  btn('Menú', 209, 280, 109, 35, enterTitle)
}

// Por ahora es solo la pantalla. Después sigue el final de siempre.
function secretEnding() {
  rect(0, 0, 640, 360, '#04030a')
  glow(320, 142, 150 + 8 * Math.sin(t * 1.4), '#2f8f4a55')
  icon(ITEM.cuadro, 320, 142, 190)
  tag('Final secreto', 320, 262, ice, 'center')
  head('No era solo un cuadro', 320, 284, 24, cream, 'center')
  btn('Continuar', 253, 312, 134, 30, () => mode('win'), true)
}

function diceDialog() {
  tag('Sala de amigo    /    Una tirada', 116, 101, ice)
  head('Dados del Colo', 116, 126, 24)
  const rolling = r.roll && anim.screen < 0.88
  if (!rolling) head(p.money + ' monedas', 522, 120, 15, gold, 'right')
  const value = rolling ? 1 + ((Math.floor(anim.screen * 30) * 7) % 20) : r.roll
  glow(171, 188, 70, '#ffc35738')
  if (!value) icon(ITEM.dados, 171, 187, 72)
  else {
    g.save()
    g.translate(171, 187 - (rolling ? 5 * Math.abs(Math.sin(anim.screen * 16)) : 0))
    if (rolling) g.rotate(0.22 * Math.sin(anim.screen * 23))
    const pts = Array.from({ length: 6 }, (_, i) => [40 * Math.sin((i * T) / 6), 40 * Math.cos((i * T) / 6)])
    poly(pts, '#392357', gold, 2)
    for (let i = 0; i < 6; i++) line(...pts[i], ...pts[(i + 2) % 6], '#875582', 1)
    head(String(value), 0, 1, 25, cream, 'center')
    g.restore()
  }
  if (!r.roll || rolling) {
    const rules = [
      ['1', 'Pifia · Perdés hasta 2 monedas extra'],
      ['2–7', 'Sin premio'],
      ['8–12', '+1 vida o reembolso si estás al máximo'],
      ['13–16', '+8 monedas'],
      ['17–19', 'Pasivo épico'],
      ['20', 'Crítico · Pasivo legendario'],
    ]
    rules.forEach(([n, desc], i) => {
      head(n, 236, 149 + i * 15, 12, gold)
      label(desc, 280, 149 + i * 15, 11, cream, 'left', 245)
    })
    if (rolling) return
    const rich = p.money >= dicePrice
    btn(rich ? 'Tirar   ·   ' + dicePrice + ' monedas' : 'Faltan monedas', 116, 240, 218, 30, rollD20, rich)
    btn('Volver', 345, 240, 179, 30, () => mode('play'))
  } else {
    if (r.prize != null) icon(r.prize, 375, 163, 41)
    head(r.result, 375, 195, 17, gold, 'center', 292)
    if (r.prize != null) label(loot[r.prize].text, 375, 217, 11, cream, 'center', 290)
    btn('Continuar', 230, 240, 180, 30, () => mode('play'), true)
  }
}
