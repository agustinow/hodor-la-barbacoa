function point(e) {
  let b = cv.getBoundingClientRect()
  return { x: ((e.clientX - b.left) * 640) / b.width, y: ((e.clientY - b.top) * 360) / b.height }
}

function over(o) {
  return buttons.findIndex(b => o.x >= b.x && o.y >= b.y && o.x <= b.x + b.w && o.y <= b.y + b.h)
}

function click(i) {
  if (wait > 0 || !buttons[i]) return
  tone(385, 0.085)
  buttons[i].fn()
}

let screenPointer = null
cv.onpointerdown = e => {
  e.preventDefault()
  wake()
  if (e.pointerType === 'mouse') cv.focus({ preventScroll: true })
  cv.setPointerCapture(e.pointerId)
  if (e.pointerType !== 'mouse') touch = true
  let o = point(e),
    i = over(o)
  if (state === 'title' && o.x > 28 && o.x < 293 && o.y > 42 && o.y < 150) {
    debugTap()
    return
  }
  if (i >= 0) {
    if (buttons[i].fn === fullscreen && e.pointerType !== 'mouse') {
      if (wait <= 0) screenPointer = e.pointerId
    } else click(i)
    return
  }
  if (state === 'heroes') {
    if (wait <= 0 && !casa.list && !casa.talk) {
      walkHome(casa.cx + (o.x - 320) / 1.2, casa.cy + (o.y - 187) / 1.2)
      if (e.pointerType !== 'mouse') sticks.left = { id: e.pointerId, ...o, a: o.x, b: o.y }
    }
    return
  }
  if (state !== 'play') return
  if (r.clear) {
    let nearestPet,
      limit = inHub() ? 24 : 17
    for (let q of pets) {
      let d = Math.hypot(o.x - q.x, o.y - q.y + (inHub() ? 17 : 10))
      if (d < limit) {
        nearestPet = q
        limit = d
      }
    }
    if (nearestPet) {
      pet(nearestPet)
      return
    }
  }
  if (e.pointerType !== 'mouse')
    sticks[o.x < 320 ? 'left' : 'right'] = { id: e.pointerId, ...o, a: o.x, b: o.y }
  else {
    aim = o
    held = true
  }
  if (e.pointerType === 'mouse' || o.x >= 320) prepareKick(e.pointerType === 'mouse' ? angle(p, o) : null)
}
cv.onpointermove = e => {
  const o = point(e)
  if (e.pointerType === 'mouse') {
    const i = over(o)
    if (i >= 0 && state !== 'play') cursor = i
    cv.style.cursor = i >= 0 ? 'pointer' : state === 'play' ? 'crosshair' : 'default'
  }
  aim = o
  for (let s of Object.values(sticks))
    if (s.id === e.pointerId) {
      Object.assign(s, o)
      const dx = o.x - s.a,
        dy = o.y - s.b,
        l = Math.hypot(dx, dy)
      if (l > 28) {
        s.a = o.x - (dx * 28) / l
        s.b = o.y - (dy * 28) / l
      }
    }
}
cv.onpointerup = cv.onpointercancel = e => {
  if (e.type === 'pointerup' && e.pointerType !== 'mouse') wake()
  if (e.pointerId === screenPointer) {
    screenPointer = null
    if (e.type === 'pointerup' && buttons[over(point(e))]?.fn === fullscreen) fullscreen()
  }
  if (
    e.type === 'pointerup' &&
    e.pointerType === 'mouse' &&
    held &&
    state === 'play' &&
    hero === HERO.facu &&
    p.kickAim != null
  ) {
    p.kickAim = angle(p, point(e))
  }
  if (e.type === 'pointercancel' && state === 'play' && (held || sticks.right?.id === e.pointerId)) {
    p.kickAim = null
    p.charge = p.chord = 0
    p.holding = false
  }
  held = false
  for (let k in sticks) if (sticks[k].id === e.pointerId) delete sticks[k]
}
window.onkeydown = e => {
  const k = e.key.toLowerCase(),
    confirms = k === 'enter' || k === ' '
  if (e.ctrlKey || e.metaKey || e.altKey) return
  if (confirms || k.startsWith('arrow') || (k === 'tab' && ['heroes', 'play'].includes(state)))
    e.preventDefault()
  if (e.target === wide && confirms) return wide.click()
  if (e.repeat) return
  keys[k] = true
  wake()
  if (k === 'f') return fullscreen()
  if (k === 'm') return sound()
  if (state === 'heroes') return homeKey(k)
  if (state === 'play') return playKey(k)
  if (state === 'choice' && k === 'r') return reroll()
  if (k === 'escape' || k === 'p') return goBack()
  if (state === 'choice' && ['1', '2', '3'].includes(k)) click(+k - 1)
  if (confirms) click(cursor)
  if (buttons.length && k.startsWith('arrow'))
    cursor = (cursor + buttons.length + (k === 'arrowdown' || k === 'arrowright' ? 1 : -1)) % buttons.length
}

function playKey(k) {
  if (k.startsWith('arrow')) {
    prepareKick(Math.atan2(+!!keys.arrowdown - !!keys.arrowup, +!!keys.arrowright - !!keys.arrowleft))
  } else if (k === ' ') dash()
  else if (k === 'e') act()
  else if (k === 'c') pet()
  else if (k === 'q') special()
  else if (k === 'r' || k === 'x') useItem(k === 'x')
  else if (k === 'p' || k === 'escape') {
    if (memoOpen) memoOpen = false
    else stopGame()
  } else if (k === 'tab') {
    stopGame()
    tab = 1
  }
}

// Un toque de R usa el objeto. Sostenida reinicia la partida.
const restartTime = 1.1
let restartHold = 0
function holdRestart(dt) {
  const running = ['play', 'choice', 'pause', 'dead'].includes(state)
  restartHold = keys.r && running ? restartHold + dt : 0
  if (restartHold < restartTime) return
  restartHold = 0
  restartRun()
}

function goBack() {
  if (state === 'quickGear') return openQuick()
  if (state === 'choice') {
    if (swapId != null) {
      swapId = null
      ttl = 0
    } else if (eventType === 'shop') leaveOffer()
    return
  }
  const parent = {
    dice: 'play',
    duel: 'play',
    pause: 'play',
    deal: 'play',
    help: back,
    settings: back,
    album: 'settings',
  }
  mode({ ...parent, bestiary: bestiaryBack, confirm: 'heroes' }[state] || 'title')
}
window.onkeyup = e => (keys[e.key.toLowerCase()] = false)
document.addEventListener?.('visibilitychange', () => {
  if (document.hidden && state === 'play') stopGame()
  music()
})
window.onblur = () => {
  releaseInput()
  if (state === 'play') stopGame()
}
