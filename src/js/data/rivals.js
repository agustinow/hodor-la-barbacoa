// El índice 6 sigue reservado para los jefes. `leads` anticipa tu movimiento
// y `keepsAway` toma distancia.
// prettier-ignore
const rivals = [
  { key: 'diablito', hp: 17, armor: 12, speed: 62, name: 'Diablito', attack: 'Prende fuego el piso bajo tus pies.', tactic: 'Salí del círculo antes de que se cierre.' },
  { key: 'monitor', hp: 19, armor: 16, speed: 39, keepsAway: true, leads: true, name: 'Monitor', attack: 'Graba tu posición y dispara tres veces.', tactic: 'Cambiá de carril al primer disparo.' },
  { key: 'blindado', hp: 29, armor: 40, speed: 32, name: 'Blindado', attack: 'Levanta un escudo frontal al cargar.', tactic: 'Provocá un choque y disparale mientras está aturdido.' },
  { key: 'murcielago', hp: 13, armor: 6, speed: 83, name: 'Murciélago', attack: 'Al morir se divide en dos crías.', tactic: 'Rematalo con el dash para que no se divida.' },
  { key: 'interferencia', hp: 20, armor: 18, speed: 46, keepsAway: true, leads: true, name: 'Interferencia', attack: 'Protege a un aliado con un enlace violeta.', tactic: 'Cortá la línea con una pared o bajá primero al emisor.' },
  { key: 'vigia', hp: 24, armor: 24, speed: 35, keepsAway: true, name: 'Vigía', attack: 'Deja minas que estallan en seis balas.', tactic: 'Cruzá la mina con el dash para desactivarla.' },
  { key: 'jefe', speed: 35, leads: true },
  { key: 'avispa', hp: 14, armor: 8, speed: 76, name: 'Avispa', attack: 'Se lanza en línea recta y vuelve a su origen.', tactic: 'Esquivá de costado y esperala donde arrancó.' },
  { key: 'gemelo', hp: 18, armor: 14, speed: 44, keepsAway: true, leads: true, name: 'Gemelo', attack: 'Lanza dos proyectiles que vuelven sobre sus pasos.', tactic: 'Pasá por el medio y cuidá la espalda.' },
  { key: 'ariete', hp: 22, armor: 32, speed: 48, name: 'Ariete', attack: 'Dispara hacia los costados mientras carga.', tactic: 'Salí de la trayectoria y buscá un hueco entre las ráfagas.' },
  { key: 'pendulo', hp: 16, armor: 12, speed: 55, keepsAway: true, name: 'Péndulo', attack: 'Alterna el sentido de sus tiros curvos.', tactic: 'Mirá la estela y movete hacia el lado abierto.' },
  { key: 'francotirador', hp: 18, armor: 10, speed: 39, keepsAway: true, leads: true, name: 'Francotirador', attack: 'Fija la mira y dispara un tiro veloz.', tactic: 'Salí del rayo o cubrite antes del disparo.' },
  { key: 'helice', hp: 22, armor: 20, speed: 34, keepsAway: true, name: 'Hélice', attack: 'Gira y suelta dos espirales opuestas.', tactic: 'Seguí el giro entre dos brazos de la espiral.' },
]
const FOE = Object.fromEntries(rivals.map((q, k) => [q.key, k]))
