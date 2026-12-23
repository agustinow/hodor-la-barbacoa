const screens = {
  title,
  quick: quickScreen,
  quickGear: quickGearScreen,
  heroes: drawHome,
  play: arena,
  choice: reward,
  deal: () => overCover(dealDialog),
  dice: () => overCover(diceDialog),
  duel: () => overCover(duelDialog),
  confirm: () => overCover(confirmDialog),
  pause,
  book,
  help,
  bestiary,
  settings,
  album: drawAlbum,
  dead: ending,
  win: ending,
  secret: secretEnding,
}

function mode(s) {
  if (s === 'title' || s === 'heroes' || s === 'quick') endPractice()
  if (s === 'heroes' && (state !== 'confirm' || !casa)) openHouse()
  updateColo(0, false)
  swapId = null
  state = s
  cursor = s === 'heroes' ? -1 : 0
  wait = 0.14
  buttons = []
  releaseInput()
  if (p) {
    p.charge = 0
    p.kickAim = p.diagonal = p.pendingAim = null
  }
}

function releaseInput() {
  keys = {}
  sticks = {}
  held = false
  aim = null
}

function enterTitle() {
  mode('title')
}

function draw() {
  syncScreen()
  buttons = []
  screens[state]()
  if (normalProfile && state === 'title') tag('Debug   /   sin guardado', 611, 340, gold, 'right')
  if (ttl > 0 && showsNotice()) drawNotice()
  veil()
}

// Cada pantalla entra desde la oscuridad.
function veil() {
  const age = anim.screen - (state === 'dead' ? fallTime : 0),
    k = 1 - age / (state === 'play' ? 0.14 : 0.2)
  if (k <= 0 || age < 0) return
  g.save()
  g.globalAlpha = k * 0.85
  rect(0, 0, 640, 360, night)
  g.restore()
}

// Durante el combate no se repite lo que ya dice el cartel central.
function showsNotice() {
  if (state !== 'play') return ['heroes', 'choice', 'title'].includes(state)
  if (r.clear) return r.kind !== 'boss'
  return !r.pending && !/^(Eliminá|Oleada)/.test(notice) && notice !== bossName()
}

function drawNotice() {
  const fighting = state === 'play' && !r.clear,
    y = state !== 'play' ? 2 : fighting ? 46 : inHub() ? 278 : 280,
    w = fighting ? 276 : 352
  g.save()
  const k = outCubic(anim.notice / 0.22)
  g.globalAlpha = Math.min(k, ttl * 3)
  g.translate(0, (state === 'play' ? 12 : -12) * (1 - k))
  plate(320 - w / 2, y, w, 21, '#0e0b1af2', '#725378')
  label(notice, 320, y + 10, 10.5, cream, 'center', w - 15)
  g.restore()
}
