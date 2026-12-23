// Ataques por piso. `j` cuenta los ataques y `low` marca la segunda fase.
const bossPatterns = [
  {
    boss({ e, j, low, fan }) {
      if (j % 3) fan(low ? 7 : 5, 0.25, 135)
      else ring(e, 12, j)
    },
    alt({ e, j, low, charge }) {
      ring(e, low ? 10 : 7, j * 0.53, 115)
      if (j % 3 === 0) charge()
    },
  },
  {
    boss({ e, j, low, fan, charge }) {
      if (j % 2) return charge()
      ring(e, 14, j * 0.12)
      if (low) fan(3)
    },
    alt({ low, fan }) {
      fan(2, 0.65, 165)
      fan(low ? 5 : 3, 0.19, 85)
    },
  },
  {
    boss({ j, fan }) {
      fan(5)
      if (j % 3 || r.mobs.length >= 6) return
      spawn(FOE.murcielago, 196, 95)
      spawn(FOE.monitor, 444, 277)
    },
    alt({ e, j, low, fan }) {
      ring(e, 4, (j * pi) / 4, 155)
      if (j % 3 === 0 && r.mobs.length < 4) spawn(FOE.avispa, 320, 270)
      if (low) fan(2)
    },
  },
  {
    boss({ e, j, low }) {
      ring(e, low ? 16 : 12, j * 0.31, 92)
      if (j % 2 === 0) ring(e, 11, -j * 0.31, 62)
    },
    alt({ e, a, j, low, charge }) {
      for (const side of [-1, 1])
        for (let n = 0; n < (low ? 6 : 4); n++)
          bullet(bad, e, a + side * (0.13 + n * 0.21), 95 + n * 14, 1, red, 4, 5)
      if (j % 4 === 0) charge()
    },
  },
  {
    boss({ e, a, j, low, fan, charge }) {
      if (j % 4 === 0) return charge()
      if (j % 4 === 1) {
        ring(e, 16, a, 88)
        fan(3, 0.22, 143)
      } else {
        fan(7, 0.21, 128)
        if (low) ring(e, 12, j * 0.4)
      }
    },
  },
]

function bossAttack(attack) {
  if (isDuel()) return duelAttack(attack)
  const { e, a, j, low } = attack
  // El pulso de la segunda fase se anuncia antes de liberar sus proyectiles.
  if (low && j % 2 === 1) {
    e.volley = 0.58
    e.volleyAngle = a + 0.24
  }
  if (!run.alt && !modernAudio()) tone(120, 0.16, 'triangle', 0.05, 80)
  bossPatterns[run.z][run.alt ? 'alt' : 'boss'](attack)
}
const volleySize = () => 6 + run.z + (hard ? 2 : 0)

function enrage(e) {
  e.awake = true
  e.gate = 0.85
  e.hp = e.max * 0.49
  bad = []
  shake = 5
  toast(floorBoss().rage)
}
