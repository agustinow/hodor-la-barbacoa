// Escucha la partida y le pone sonido. Como `anim`, solo observa: las reglas no dependen de esto.
const foeMaterial = {
  flesh: [FOE.diablito, FOE.murcielago, FOE.avispa, FOE.gemelo, FOE.ariete],
  metal: [FOE.blindado, FOE.vigia, FOE.pendulo, FOE.helice],
  screen: [FOE.monitor, FOE.interferencia, FOE.francotirador],
}
// Tiro, movimiento propio y material de cada jefe, en el orden de `bossFrames`.
const bossSounds = [
  ['flames', 'poker', 'flesh'],
  ['backfire', 'horn', 'metal'],
  ['paper', 'stamp', 'flesh'],
  ['echo', 'feedback', 'screen'],
  ['gavel', 'verdict', 'metal'],
  ['sizzle', 'boing', 'flesh'],
  ['hiss', 'slither', 'flesh'],
  ['stapler', 'phone', 'flesh'],
  ['zap', 'punch', 'flesh'],
  ['glitch', 'wings', 'screen'],
  ['keyboard', 'swing', 'flesh'],
]
// Los que embisten avisan con su segundo sonido. El resto lo usa cada tres ataques.
const chargers = [1, 4, 5, 8, 9, duelArt]
const itemSounds = {
  [ITEM.herramienta]: 'ratchet',
  [ITEM.lamen]: 'slurp',
  [ITEM.mate]: 'slurp',
  [ITEM.metaQuest]: 'visor',
  [ITEM.muteAll]: 'mute',
  [ITEM.pirateria]: 'copy',
  [ITEM.bizcochos]: 'crunch',
  [ITEM.barrita]: 'crunch',
  [ITEM.controlRemoto]: 'rewind',
  [ITEM.dados]: 'dice',
  [ITEM.maple]: 'egg',
  [ITEM.espadaEspiral]: 'blade',
  [ITEM.whey]: 'shake',
  [ITEM.camara]: 'shutter',
}

const materialOf = e =>
  e.k === FOE.jefe
    ? bossSounds[bossArt(e.awake)][2]
    : Object.keys(foeMaterial).find(k => foeMaterial[k].includes(e.k))

function attackSound(e) {
  if (e.k !== FOE.jefe) return rivals[e.k].key
  const art = bossArt(e.awake),
    [shot, move] = bossSounds[art]
  return (chargers.includes(art) ? e.tell > 0 : e.phase % 3 === 0) ? move : shot
}

let ears = new WeakMap()
let heard = {}
const foeMarks = e => ({
  phase: e.phase,
  hp: e.hp,
  burst: e.burst || 0,
  lock: e.lock || 0,
  side: e.sideTime || 0,
  dash: e.dash > 0,
  stun: e.stun > 0,
  gate: e.gate > 0,
  volley: e.volley > 0,
  lag: !!e.lag,
  link: !!shieldLink(e),
})

function listenFoe(e) {
  const old = ears.get(e),
    now = foeMarks(e),
    boss = e.k === FOE.jefe
  ears.set(e, now)
  if (!old) return sfx(boss ? 'bossIn' : e.pup ? 'split' : 'appear', e)
  if (now.phase > old.phase && !e.pup) sfx(attackSound(e), e)
  if (now.burst < old.burst) sfx('monitor', e, 1.12)
  if (old.lock > 0 && !(now.lock > 0) && !now.stun) sfx('sniper', e)
  if (now.dash && now.side > old.side) sfx('cannon', e)
  if (now.dash && !old.dash) sfx('rush', e, boss ? 0.8 : 1.15)
  if (old.dash && now.stun && e.k !== FOE.avispa) sfx('crash', e, boss ? 0.8 : 1.1)
  if (now.hp < old.hp) sfx(materialOf(e), e, boss ? 0.78 : 1)
  if (now.gate && !old.gate) sfx('rage', e)
  if (now.volley && !old.volley) sfx('volley', e)
  if ((old.gate && !now.gate) || (old.volley && !now.volley)) sfx('burst', e)
  if (now.lag !== old.lag) sfx(now.lag ? 'lag' : 'snap', e)
  if (now.link && !old.link) sfx('link', e)
}

function deathSound(e) {
  if (e.k === FOE.jefe) sfx('bossDown', e)
  else sfx(materialOf(e) + 'Down', e, e.pup ? 1.6 : 1)
}

function listenRoom(old) {
  if (r.hazard && r.hazard !== old.hazard) sfx('warn', r.hazard)
  if (r.hazard?.delay < 0 && old.hazard === r.hazard && !(old.delay < 0)) sfx('bolt', r.hazard)
  if (r.chat && !old.chat) sfx('chat')
  if (!r.chat && old.chat && !r.clear) sfx('gust')
  for (const q of r.traps || []) {
    const left = ears.get(q)
    ears.set(q, q.left)
    if (q.kind === 'mine') {
      if (q.left < 0.55 && !(left < 0.55)) sfx('mine', q)
    } else if (q.left <= 0 && !(left <= 0)) sfx('ignite', q)
  }
  for (const q of old.traps) if (q.kind === 'mine' && !r.traps?.includes(q) && !r.clear) sfx('boom', q)
  if ((r.coins?.length || 0) > old.coins) sfx('coin', r.coins.at(-1), 0.85)
  if (exitsOpen() && !old.open) sfx('doorOpen')
}

function listenPlayer(old) {
  if (p.hp > old.hp) sfx('heal', p)
  const cover = coverCount()
  if (cover > old.cover) sfx('shield', p)
  if (cover < old.cover || (r.soaked && !old.soaked)) sfx('block', p)
  if (p.power >= 100 && old.power < 100) sfx('ready')
  if (p.hp === 1 && !r.clear && t - (heard.beat || 0) > 1.15) {
    heard.beat = t
    sfx('heartbeat')
  }
  const step = footstep()
  if (step >= 0 && step !== old.step) sfx('step', p, step % 2 ? 1 : 1.12)
  if (p.money < old.money) sfx('buy')
  pets.forEach((q, i) => {
    if (q.cd > (old.cats[i] ?? 9) + 0.05) sfx(q.id === 2 ? 'claw' : 'meow', q, [1.15, 0.8, 1][q.id])
  })
}
const coverCount = () => (p.shield || 0) + !!p.guard + !!p.ball

// Cada pantalla y cada aviso.
const denied =
  /^(Te faltan|Recarga|Usalo|Usá Munchkin|Vida completa|Energía completa|Sin pasivos|No hay|Ya tenés)/
function listenScreen(old) {
  if (state !== old.state) {
    const name = {
      play: ['pause', 'deal', 'dice', 'duel', 'choice'].includes(old.state) && 'close',
      choice: 'cards',
      duel: 'voice',
      secret: 'portal',
      win: 'jackpot',
      dead: 'fumble',
    }[state]
    if (name ?? 'open') sfx(name ?? 'open', null, state === 'duel' ? 0.82 : 1)
  } else if (state !== 'play' && cursor !== old.cursor && buttons[cursor]) sfx('hover')
  if (ttl > old.ttl) {
    if (notice.startsWith('★')) sfx('fanfare')
    else if (denied.test(notice)) sfx('deny')
  }
  if (state === 'dice' && r.roll) {
    if (!old.roll) sfx('dice')
    if (anim.screen >= 0.88 && !heard.rolled) sfx(r.roll >= 17 ? 'jackpot' : r.roll === 1 ? 'fumble' : 'egg')
    heard.rolled = anim.screen >= 0.88
  }
  if (state === 'heroes' && casa) {
    const step = casa.moving ? Math.floor(casa.steps / 3.2) : -1
    if (step >= 0 && step !== old.home) sfx('step')
    heard.home = step
  }
}

// La voz de cada anfitrión sale de su nombre.
const voiceOf = name => 0.85 + (([...name].reduce((n, c) => n + c.charCodeAt(0), 0) % 9) * 0.55) / 9

function arrive() {
  if (heard.z != null && run.z !== heard.z) sfx('portal')
  else if (!r.clear) sfx('doorShut')
  const who = r.clear && !r.paid && speaker()
  if (who && who !== 'Autoservicio') sfx('voice', { x: 320 }, voiceOf(who))
}

let water
function ambience() {
  const near = state === 'play' && r?.kind === 'faces' && modernAudio() && db.sound && !document.hidden
  if (!audio || (!near && !water)) return
  if (!water) {
    const data = renderSound([{ w: 'noise', bp: 1500, d: 3, v: 1, flat: true, trem: [5, 0.35] }], 22050),
      source = audio.createBufferSource()
    source.buffer = audio.createBuffer(1, data.length, 22050)
    source.buffer.getChannelData(0).set(data)
    source.loop = true
    water = audio.createGain()
    water.gain.value = 0
    source.connect(water).connect(audio.destination)
    source.start()
  }
  const level = near ? 0.03 * clamp(1.25 - dist(p, { x: 320, y: 185 }) / 320, 0.25, 1) : 0
  water.gain.setTargetAtTime(level, audio.currentTime, 0.2)
}

function listen() {
  const old = heard
  ambience()
  if (old.state != null) listenScreen(old)
  if (state === 'play') {
    if (old.r !== r || old.p !== p) {
      ears = new WeakMap()
      arrive()
    } else {
      listenRoom(old)
      listenPlayer(old)
    }
    for (const e of r.mobs || []) listenFoe(e)
  }
  Object.assign(heard, { state, cursor, ttl, roll: r?.roll })
  if (state !== 'play') return
  Object.assign(heard, { r, p, z: run.z, hp: p.hp, power: p.power, money: p.money, step: footstep() })
  Object.assign(heard, {
    cover: coverCount(),
    soaked: r.soaked,
    cats: pets.map(q => q.cd),
    open: exitsOpen(),
  })
  Object.assign(heard, {
    hazard: r.hazard,
    delay: r.hazard?.delay,
    chat: r.chat,
    coins: r.coins?.length || 0,
  })
  heard.traps = r.traps || []
}
