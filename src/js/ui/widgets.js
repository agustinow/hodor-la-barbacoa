function hot(x, y, w, h, fn) {
  let i = buttons.length
  buttons.push({ x, y, w, h, fn })
  return state !== 'play' && cursor === i
}

function btn(s, x, y, w, h, fn, primary = false, c = sun, symbol = null) {
  let on = hot(x, y, w, h, fn),
    active = primary || on
  plate(x, y, w, h, on ? cream : primary ? c : '#211933f9', on ? cream : primary ? c : '#756082', 5)
  const color = active ? night : cream
  if (symbol) {
    symbol(x + 18, y + h / 2, color)
    x += 26
    w -= 26
  }
  head(s, x + w / 2, y + h / 2 - 0.3, 12.5, color, 'center', w - 12)
}

function pageHead(title, small, homeFn) {
  coverScene()
  slash(27, 29)
  tag(small, 49, 25)
  head(title, 25, 52, 31)
  line(26, 76, 614, 76, edge, 0.7)
  if (homeFn) btn('Volver', 532, 24, 81, 26, homeFn)
}

function stat(x, y, w, value, c) {
  rect(x, y, w, 3, '#433651')
  rect(x, y, w * clamp(value, 0, 1), 3, c)
}
