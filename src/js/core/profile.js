let db = {
  wins: 0,
  deaths: 0,
  ach: {},
  seen: {},
  memories: 0,
  sound: true,
  showTime: false,
  best: 0,
  save: null,
}
let storageOK = true
try {
  Object.assign(db, JSON.parse(localStorage.getItem('barbacoa.v1')))
} catch {
  storageOK = false
}
if (db.save?.lootVersion !== 2) db.save = null
let normalProfile = null
let titleTaps = 0
let tapTime = -10
function debugTap() {
  if (t - tapTime > 0.9) titleTaps = 0
  tapTime = t
  if (++titleTaps < 5) return
  titleTaps = 0
  if (normalProfile) {
    db = normalProfile
    normalProfile = null
    hero = 0
    hard = false
    toast('Volviste a tu partida')
  } else {
    normalProfile = db
    db = JSON.parse(JSON.stringify(db))
    db.memories = 31
    db.save = null
    goals.forEach((_, i) => (db.ach[i] = 1))
    activeIds.forEach(i => (db.seen[i] = 1))
    toast('Debug · Todo desbloqueado')
  }
  tone(normalProfile ? 800 : 330)
}

// Debug ya usa una copia. Desde la portada normal, aislar solo la partida
// rápida, sin activar los desbloqueos de debug ni reemplazar «Continuar».
let beforePractice = null
function beginPractice() {
  if (normalProfile || beforePractice) return
  beforePractice = db
  db = JSON.parse(JSON.stringify({ ...db, save: null }))
}

function endPractice() {
  if (!beforePractice) return
  db = beforePractice
  beforePractice = null
  hero = 0
  hard = false
  ttl = 0
}

function save() {
  if (normalProfile || beforePractice) return
  try {
    localStorage.setItem('barbacoa.v1', JSON.stringify(db))
  } catch {
    storageOK = false
  }
}

function toast(s) {
  notice = s
  ttl = 2.7
}

function award(i) {
  if (!db.ach[i]) {
    db.ach[i] = 1
    toast('★ Logro «' + goals[i].name + '»  ·  ' + goals[i].reward)
    tone(660, 0.24)
    save()
  }
}
