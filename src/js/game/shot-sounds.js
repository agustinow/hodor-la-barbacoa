const weaponSounds = {
  [HERO.hodor]: 'finger',
  [HERO.odella]: 'bottle',
  [HERO.mautone]: 'airsoft',
  [HERO.fahrmut]: 'shout',
  [HERO.sheppard]: 'card',
  [HERO.colo]: 'toss',
  [HERO.fede]: 'click',
  [HERO.andy]: 'whip',
  [HERO.belen]: 'yarn',
  [HERO.facu]: 'kick',
}

// El tiro de precisión suena más agudo y fuerte, y la patada según su carga. Si las grabaciones
// todavía no cargaron, quedan los tonos de la clásica.
function weaponSound(precision, power, chord) {
  if (hero === HERO.enzo) return guitarSound(precision, chord)
  if (!modernAudio() || !recording) return classicShot(precision, power)
  if (hero === HERO.facu) return sfx('kick', p, 1.12 - 0.24 * power, 0.7 + 0.5 * power)
  if (hero === HERO.andy && precision) return sfx('lash', p)
  if (hero === HERO.mautone && p.special > 0) return sfx('rifle', p)
  if (hero === HERO.fahrmut) {
    const full = p.special > 0
    return sfx(precision ? 'hey' : 'shout', p, full ? 0.88 : 1, full ? 1.25 : 1)
  }
  if (hero === HERO.fede && p.snapshot.charge > 0.25)
    return sfx('photo', p, 1, 0.75 + 0.45 * p.snapshot.charge)
  sfx(weaponSounds[hero], p, precision ? 1.07 : 1, precision ? 1.25 : 1)
}

function classicShot(precision, power) {
  if (hero === HERO.fede) return tone(1200, 0.045, 'square', 0.012, 110)
  if (hero === HERO.fahrmut) return tone(160, 0.17, 'sawtooth', 0.028, 62)
  if (hero === HERO.andy) return tone(420, 0.095, 'triangle', 0.026, 72)
  if (hero === HERO.mautone && p.special > 0) return tone(148, 0.085, 'square', 0.03, 48)
  if (hero !== HERO.facu) return tone(precision ? 735 : 415, 0.056, 'triangle', 0.019, 170)
  tone(125 + power * 85, 0.09 + 0.09 * power, 'triangle', 0.045 + 0.055 * power, 48)
}
