function settings() {
  pageHead('Ajustes', 'Preferencias', () => mode(back))
  for (let [j, [a, b, k]] of [
    ['Reloj en partida', 'Mostrá el tiempo transcurrido junto al mapa', 'showTime'],
    ['Música y efectos', 'M para silenciar en cualquier momento', 'sound'],
    ['Movimiento de cámara', 'Sacudidas al recibir daño o activar el poder', 'shake'],
    ['Ayuda en pantalla', 'Muestra los controles durante la partida', 'tips'],
  ].entries()) {
    let y = 84 + j * 51
    plate(26, y, 588, 46)
    head(a, 42, y + 14, 15)
    label(b, 42, y + 32, 11, dim)
    btn(
      db[k] === false ? 'Apagado' : 'Prendido',
      477,
      y + 7,
      122,
      32,
      () => {
        db[k] = db[k] === false
        save()
      },
      db[k] !== false,
      ice,
    )
  }
  btn(screenLabel(), 26, 298, 179, 32, fullscreen)
  btn('Banda sonora', 216, 298, 141, 32, showAlbum, true, ice)
  label(
    storageOK ? 'Guardado automático local' : 'El navegador no permite guardar',
    614,
    315,
    11,
    dim,
    'right',
  )
}
