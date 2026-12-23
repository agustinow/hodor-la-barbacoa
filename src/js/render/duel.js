// El rival de Las Caras: sentado en su escritorio, y sus avisos durante el duelo.
const deskFrames = { seated: [2, 2, 560, 507], empty: [566, 2, 519, 437] }
const deskScale = 0.125

function drawDesk() {
  const seated = !isDuel() || r.pending,
    [u, v, w, h] = deskFrames[seated && !(r.exitDelay > 0) ? 'seated' : 'empty'],
    right = duelDesk.x + 35,
    foot = duelDesk.y - 6
  glow(right - 14, foot - 34, 40 + 2 * Math.sin(t * 5), '#8a5cff40')
  // Las dos vistas comparten la esquina del escritorio.
  drawPart(deskArt, u, v, w, h, right - w * deskScale, foot - h * deskScale, w * deskScale, h * deskScale)
}

function drawDuelButton() {
  const key = !touch && dist(p, duelDesk) < 65 ? 'E  /  ' : ''
  btn(key + 'Hablar', duelDesk.x + 42, duelDesk.y - 50, 84, 22, talkDuelist, true, gold)
}

// Marca a dónde vuelve cuando se corta el lag.
function lagFX(e) {
  const { x, y, left } = e.lag,
    k = 1 - left / lagTime
  g.save()
  g.globalAlpha = 0.28 + 0.14 * Math.sin(t * 26)
  creature(true, bossArt(), x, y, 77, bossFace(e))
  g.restore()
  ringAt(x, y, 32, night, 4)
  ringAt(x, y, 32, ice, 2, k)
  tag('Lag', x, y - 46, ice, 'center')
}

function chatFX() {
  const c = r.chat
  if (!c || r.clear) return
  const k = 1 - c.delay / chatWarning,
    x = c.side > 0 ? 36 : 604
  g.save()
  g.globalAlpha = 0.35 + 0.65 * k
  for (let y = 84; y <= 308; y += 16)
    if (Math.abs(y - c.gap) > chatGap) plate(x - 11, y - 6, 22, 12, '#3a1231', flare, 3)
  g.globalAlpha = 0.16 + 0.1 * Math.sin(t * 14)
  rect(34, c.gap - 24, 572, 48, '#37f5b4')
  g.restore()
  for (const y of [c.gap - 24, c.gap + 24]) line(34, y, 606, y, '#37f5b4aa', 1)
}

function chatShot(b) {
  const w = 30,
    back = b.vx > 0 ? -w + 5 : -5
  plate(b.x + back, b.y - 6.5, w, 13, '#2b1140', danger, 3)
  label(b.chat, b.x + back + w / 2, b.y + 0.5, 8.5, cream, 'center', w - 5, 'Head')
}

function duelDialog() {
  const [first, second, third] = duelLine()
  creature(true, bossArt(true), 168, 184, 158)
  tag('Las Caras    /    Duelo opcional', 241, 105)
  head(duelist.name, 241, 131, 23)
  label('«' + first, 241, 158, 13, cream, 'left', 290)
  label(second, 241, 175, 13, cream, 'left', 290)
  label(third + '»', 241, 192, 13, cream, 'left', 290)
  label('Si ganás, elegís un objeto entre dos.', 241, 213, 11, ice, 'left', 290)
  btn('Desafiarlo', 241, 233, 138, 32, startDuel, true)
  btn('Dejarlo jugar', 387, 233, 137, 32, () => mode('play'))
}
