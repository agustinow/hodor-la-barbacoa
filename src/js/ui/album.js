function drawAlbum() {
  const songs = album(),
    classic = !!db.classicAudio,
    pitch = 246 / songs.length
  pageHead('Banda sonora', 'Hodor   /   ' + (classic ? 'Seis temas originales' : 'Siete temas'), () =>
    mode('settings'),
  )
  btn('Nueva', 278, 24, 117, 26, () => setClassic(false), !classic, ice)
  btn('Clásica', 402, 24, 117, 26, () => setClassic(true), classic, ice)
  songs.forEach((song, i) => {
    const [title, bpm, meter] = song,
      y = 88 + i * pitch,
      h = pitch - 5,
      on = hot(26, y, 337, h, () => playSong(i)),
      selected = i === listening
    plate(26, y, 337, h, selected ? '#193639' : '#19152c', on ? cream : selected ? ice : edge)
    head(num(i + 1), 38, y + h / 2, 15, selected ? ice : dim)
    head(title, 67, y + h / 2 - 5, 13, selected ? ice : cream)
    const place = !i ? 'Menú principal' : i === duelSong ? 'Las Caras · ' + duelist.name : zones[i - 1].name
    label(place, 67, y + h / 2 + 8, 10, dim)
    label(bpm + ' BPM   /   ' + meter, 350, y + h / 2, 11, selected ? ice : dim, 'right')
  })
  const active = playing?.song === songs[listening],
    vol = db.musicLevel ?? 4
  const duration = active ? playing.source.buffer.duration : 1
  const elapsed = active ? (audio.currentTime - playing.start) % duration : 0
  plate(378, 88, 236, 241, '#151124f5', edge)
  if (listening) creature(true, listening === duelSong ? duelArt : listening - 1, 496, 149, 98)
  else actor(0, 496, 201, 104)
  const message =
    !db.sound || !vol
      ? 'En silencio'
      : unavailable
        ? 'Tocá el tema para reintentar'
        : active
          ? 'Sonando'
          : 'Cargando'
  tag(message, 496, 215, ice, 'center', 210)
  stat(396, 228, 200, elapsed / duration, ice)
  label('Volumen de música', 496, 248, 12, cream, 'center')
  btn('−', 395, 262, 39, 33, () => setLevel(-1))
  btn('+', 558, 262, 39, 33, () => setLevel(1))
  for (let j = 0; j < 6; j++)
    rect(445 + j * 18, 275 - j * 2, 13, 12 + j * 2, db.sound && j < vol ? sun : edge)
  const note = classic ? 'Música y efectos de antes' : 'Con sonidos de rivales y jefes'
  label(note, 496, 313, 11, dim, 'center', 210)
}
