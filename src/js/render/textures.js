// El segundo número es el tamaño respecto del original: menor para lo que se dibuja chico, mayor
// para lo que amplía tools/upscale.cjs.
// tools/images.cjs lo lee de acá.
const cover = texture('assets/img/portada.webp')
const grill = texture('assets/img/parrilla.webp')
const fiends = texture('assets/img/enemigos.webp')
const fiends2 = texture('assets/img/enemigos2.webp')
// Un archivo por jefe. Al empezar alcanza con los dos del primer piso.
const chiefs = [
  'assets/img/jefe0.webp',
  'assets/img/jefe1.webp',
  'assets/img/jefe2.webp',
  'assets/img/jefe3.webp',
  'assets/img/jefe4.webp',
  'assets/img/jefe5.webp',
  'assets/img/jefe6.webp',
  'assets/img/jefe7.webp',
  'assets/img/jefe8.webp',
  'assets/img/jefe9.webp',
  'assets/img/jefe10.webp',
].map((src, i) => (i === 0 || i === 5 ? texture(src) : lateTexture(src)))
const joystickArt = texture('assets/img/joysticks.webp')
const deskArt = lateTexture('assets/img/escritorio.webp')
const party = texture('assets/img/amigos.webp')
const specials = texture('assets/img/especiales.webp')
const objects = texture('assets/img/items.webp', 1.5)
const donutRobe = texture('assets/img/bata.webp', 1 / 4)
const sandals = texture('assets/img/chancletas.webp', 1 / 4)
const mafiaItems = texture('assets/img/mafia.webp', 1 / 2)
const kitSheet = texture('assets/img/equipo.webp')
const salon = texture('assets/img/barbacoa.webp')
// Un fondo por piso. Los que no se ven al empezar se bajan después de abrir el menú.
const floorArt = [
  grill,
  ...[
    'assets/img/fondo1.webp',
    'assets/img/fondo2.webp',
    'assets/img/fondo3.webp',
    'assets/img/fondo4.webp',
  ].map(lateTexture),
]
const variantArt = [
  'assets/img/patio.webp',
  'assets/img/fortin.webp',
  'assets/img/deposito.webp',
  'assets/img/ciber.webp',
].map(lateTexture)
const doorArt = texture('assets/img/puertas.webp')
const blockArt = texture('assets/img/obstaculos.webp')
const sideDoorArt = texture('assets/img/puertas-lado.webp')
const newItemsArt = texture('assets/img/objetos38.webp')
const photoArt = texture('assets/img/objetos42.webp')
const enzoItems = texture('assets/img/objetos43.webp')
const crew = texture('assets/img/gatos.webp', 1 / 2)
const banda = texture('assets/img/banda.webp')
// Cinco vistas ilustradas. Las diagonales izquierdas usan la pareja derecha.
const walkArt = [
  'assets/img/andar0.webp',
  'assets/img/andar1.webp',
  'assets/img/andar2.webp',
  'assets/img/andar3.webp',
  'assets/img/andar4.webp',
  'assets/img/andar5.webp',
  'assets/img/andar6.webp',
  'assets/img/andar7.webp',
  'assets/img/andar8.webp',
  'assets/img/andar9.webp',
  'assets/img/andar11.webp',
  'assets/img/andar10.webp',
].map(src => texture(src))
// Los gatos van después del último personaje.
const catWalk = walkArt.length - 1
const noteArt = texture('assets/img/notas.webp')
const bottleArt = texture('assets/img/botellas.webp')
const cardArt = texture('assets/img/cartas.webp')
const rifleArt = texture('assets/img/m4.webp')
const standingArt = texture('assets/img/reposo.webp', 2)
const enzoStanding = texture('assets/img/enzo-reposo.webp', 2)
const kickArt = texture('assets/img/facu.webp')
// La casa va en seis partes, de a dos por fila: entera no entra en la memoria de un celular.
const houseArt = [
  'assets/img/casa-0.webp',
  'assets/img/casa-1.webp',
  'assets/img/casa-2.webp',
  'assets/img/casa-3.webp',
  'assets/img/casa-4.webp',
  'assets/img/casa-5.webp',
].map(src => texture(src))
