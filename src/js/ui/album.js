function drawAlbum() {
  pageHead('Banda sonora', 'Hodor   /   Seis temas originales', () => mode('settings'))
  album.forEach(([title, bpm, meter], i) => {
    const y = 88 + i * 41,
      on = hot(26, y, 337, 36, () => playSong(i)),
      selected = i === listening
    plate(26, y, 337, 36, selected ? '#193639' : '#19152c', on ? cream : selected ? ice : edge)
    head(num(i + 1), 38, y + 18, 15, selected ? ice : dim)
    head(title, 67, y + 13, 13, selected ? ice : cream)
    label(i ? zones[i - 1].name : 'Menú principal', 67, y + 26, 10, dim)
    label(bpm + ' BPM   /   ' + meter, 350, y + 18, 11, selected ? ice : dim, 'right')
  })
  const active = playing?.index === listening,
    vol = db.musicLevel ?? 4
  const duration = active ? playing.source.buffer.duration : 1
  const elapsed = active ? (audio.currentTime - playing.start) % duration : 0
  plate(378, 88, 236, 241, '#151124f5', edge)
  if (listening) creature(true, listening - 1, 496, 154, 102)
  else actor(0, 496, 207, 108)
  const message =
    !db.sound || !vol
      ? 'En silencio'
      : unavailable
        ? 'Tocá el tema para reintentar'
        : active
          ? 'Sonando'
          : 'Cargando'
  tag(message, 496, 222, ice, 'center', 210)
  stat(396, 237, 200, elapsed / duration, ice)
  label('Volumen de música', 496, 260, 12, cream, 'center')
  btn('−', 395, 277, 39, 33, () => setLevel(-1))
  btn('+', 558, 277, 39, 33, () => setLevel(1))
  for (let j = 0; j < 6; j++)
    rect(445 + j * 18, 290 - j * 2, 13, 12 + j * 2, db.sound && j < vol ? sun : edge)
}
