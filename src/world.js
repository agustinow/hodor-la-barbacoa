let memoOpen=false;
"use strict";
const cv = document.querySelector("canvas"),
  g = cv.getContext("2d"),
  pi = Math.PI,
  T = 2 * pi,
  clamp = (a, b, c) => Math.min(c, Math.max(b, a)),
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x),
  pick = (a) => a[Math.floor(Math.random() * a.length)],
  gold = "#ffcb77",
  white = "#fff0d6",
  teal = "#63edd4",
  red = "#ff6677",
  ink = "#100e20";
let t = 0,
  state = "title",
  run,
  p,
  r,
  shots = [],
  bad = [],
  fx = [],
  pets = [],
  keys = {},
  aim = null,
  held = false,
  buttons = [],
  cursor = 0,
  shake = 0,
  notice = "",
  ttl = 0,
  wait = 0,
  choices = [],
  eventType = "",
  back = "title",
  page = 0,
  hero = 0,
  hard = false,
  touch = false,
  sticks = {},
  audio;
const zones = [
  ["La barbacoa", "#332b43", "#51415a", "#ff9859", "El Parrillero"],
  ["Ciudad de la Costa", "#173643", "#285868", "#56ead9", "El Último Bondi"],
  ["Recursos Humanos", "#302947", "#52426d", "#c49aff", "La Vacante Junior"],
  ["Mafia", "#18264c", "#364e7e", "#79c7ff", "El Eco de Fahrmut"],
  ["El tribunal", "#412132", "#6e3041", "#ff5d59", "El Ban Permanente"],
];
const heroes = [
  ["Hodor", "6 vidas · Julio César · Flameo", "#4375ac"],
  ["Odella", "5 vidas · Disparo doble", "#579681"],
  ["Mautone", "7 vidas · Tiros pesados", "#a84c45"],
];
heroes.push(
 ["Fahrmut","4 vidas · Grito","#b94b79"],
 ["Fede S","6 vidas · Discord","#7560d2"],
 ["Colo","5 vidas · Combo","#ed8743"],
 ["Fede C","5 vidas · Flash","#46b8c4"],
 ["Andy","6 vidas · Pegamento industrial","#be455d"],
 ["Belén","5 vidas · Crochet","#bf72de"],
 ["Facu","6 vidas · Llamar pelota","#73db96"]
)
const photographer=6,andy=7,belen=8,facu=9
// Los sprites 6 y 7 siguen siendo Guille y Facu.
const guestGuille=6,vendorFacu=7
const heroSprite=id=>id>=photographer?id+2:id
const heroBySprite=Object.fromEntries(heroes.map((_,id)=>[heroSprite(id),id]))
const lives=[6,5,7,4,6,5,5,6,5,6]
const startingCats=id=>id===0?[0]:[]
const powers=["Flameo","Solo","Duelo","Grito","Discord","Combo","Flash","Pegamento industrial","Crochet","Llamar pelota"]
const alternatives=["El Chori Cósmico","La Medusa del Pinar","El Reloj Marcador","El Router Poseído","El Candado Eterno"]
function bossName(){return run.alt?alternatives[run.z]:zones[run.z][4]}
function bossArt(awake=false){return run.alt?6+run.z:run.z===4&&awake?5:run.z}
const gambleId=54
const combos=[
 [[5,2,12],"Prueba de sonido","Cada tercer tiro lanza ondas que rebotan."],
 [[40,18],"Zarpazo","Los gatos destruyen balas cercanas al atacar."],
 [[35,7],"Doble página","La precisión arroja tinta en círculo."],
 [[50,52],"Doble abrigo","Al absorber un balazo, lanzás 8 donas."]
]
function combo(i){return combos[i][0].every(has)}
const goals = [
  ["Bienvenido", "Limpiá tu primera sala.", "Desbloquea Doble tilde"],
  [
    "Cardio por contrato",
    "Aceptá la caminata y cumplí la cuota.",
    "Desbloquea Cable auxiliar",
  ],
  [
    "Sin tocar",
    "Ganale a un jefe sin recibir daño.",
    "Desbloquea Púa de Odella",
  ],
  ["La banda", "Reuní a los tres gatos.", "Final especial disponible"],
  ["Sin antecedentes", "Derrotá al tribunal.", "Odella y modo Pesadilla"],
  ["Una más y cierro", "Ganale al tribunal con Odella.", "Mautone"],
  ["El emperador", "Ganale con los tres gatos.", "Final de Julio César"],
  ["No hit", "Completá un piso sin perder vida.", "Insignia dorada"],
  ["Perma", "Ganale al tribunal en Pesadilla.", "Final Pesadilla"],
  ["Coleccionista", "Descubrí los 22 objetos originales.", "Colección clásica"],
];
goals.push(
 ["Te escucho","Ganale al jefe de Mafia.","Fahrmut"],
 ["Admin","Comprá en tres pisos de una partida.","Fede S"],
 ["Guía completa","Superá tres desafíos en una partida.","Colo"],
 ["De rebote","Activá una sinergia.","Insignia de sinergia"],
 ["Sin filtro","Ganá con Fahrmut.","Insignia de Fahrmut"],
 ["Servidor estable","Ganá con Fede S.","Insignia de admin"],
 ["Créditos","Ganá con Colo.","Insignia de experto"],
 ["Pedí el VAR","Hacé diez contras en una partida.","Insignia de reflejos"],
 ["Doble turno","Vencé a los diez jefes.","Insignia del tribunal"],
 ["Inventario lleno",`Descubrí los ${activeIds.length} objetos.`,"Archivo completo"]
)
const locks={21:0,22:1,23:2}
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
  },
  storageOK = true;
try {
  Object.assign(db, JSON.parse(localStorage.getItem("barbacoa.v1")));
} catch {
  storageOK = false;
}
if(db.save?.lootVersion!==2)db.save=null
let normalProfile=null, titleTaps=0, tapTime=-10
function debugTap(){
 if(t-tapTime>.9)titleTaps=0
 tapTime=t
 if(++titleTaps<5)return
 titleTaps=0
 if(normalProfile){db=normalProfile;normalProfile=null;hero=0;hard=false;toast("Volviste a tu partida")}
 else{
  normalProfile=db
  db=JSON.parse(JSON.stringify(db))
  db.memories=31;db.save=null
  goals.forEach((_,i)=>db.ach[i]=1)
  activeIds.forEach(i=>db.seen[i]=1)
  toast("Debug · Todo desbloqueado")
 }
 tone(normalProfile?800:330)
}
function save() {
  if(normalProfile)return
  try {
    localStorage.setItem("barbacoa.v1", JSON.stringify(db));
  } catch {
    storageOK = false;
  }
}
function toast(s) {
  notice = s;
  ttl = 2.7;
}
function award(i) {
  if (!db.ach[i]) {
    db.ach[i] = 1;
    toast("★ " + goals[i][0] + "  ·  " + goals[i][2]);
    tone(660, 0.24);
    save();
  }
}
function wake() {
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended" || audio.state === "interrupted") audio.resume();
  } catch {}
}
function tone(f, d = 0.1, type = "triangle", v = 0.05, end = f) {
  if (!audio || !db.sound) return;
  let a = audio,
    o = a.createOscillator(),
    h = a.createGain(),
    u = a.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(f, u);
  o.frequency.exponentialRampToValueAtTime(end, u + d);
  h.gain.setValueAtTime(0.0001, u);
  h.gain.exponentialRampToValueAtTime(v, u + 0.006);
  h.gain.exponentialRampToValueAtTime(0.0001, u + d);
  o.connect(h).connect(a.destination);
  o.start();
  o.stop(u + d + 0.02);
}
function mode(s) {
  if(s==='heroes' && (state!=='confirm'||!casa))openHouse()
  updateColo(0,false);swapId=null;state = s;
  cursor = s==="heroes"?-1:0;
  buttons = [];
  keys = {};
  held = false;
  if(p){p.charge=0;p.kickAim=null}
  aim = null;
  sticks = {};
  wait = 0.14;
}
function unlock(i) {
  return !i || i===facu || i===andy || i===belen || i===photographer || db.ach[[null,4,5,10,11,12][i]];
}
function heal(n) {
  p.hp = Math.min(p.max, p.hp + n);
}
function start() {
  let hp = lives[hero];
  p = {
    hero,
    hp,
    max: hp,
    money: 0,
    bag: {},cool:{},links:{},gameKills:0,enterCount:0,whey:0,
    cats: startingCats(hero),
    kills: 0,
    power: 100,
    steps: 0,
    deal: 0,
    shots: 0,
    crits: 0,
    revives: 0,
  };
  run = { lootVersion:2,p, z: 0, hard, time: 0, score: 0, flags: [], floorHit: false };
  floor();
  mode("play");
  draft("starter");
}
const dirs = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ],
  gates = [
    [610, 192],
    [320, 326],
    [30, 192],
    [320, 58],
  ];
function floor() {
  let rooms = [],
    add = (x, y, kind) =>
      rooms.push({ x, y, kind, clear: false, paid: false, seen: false });
  add(0, 0, "home");
  add(1, 0, "fight");
  add(2, 0, "fight");
  add(3, 0, "boss");
  let s = pick([-1, 1]);
  add(1, s, "shop");
  add(2, -s, "trial");
  add(1, -s, "fight");
  add(2, s, "friend");
  if (Math.random() < 0.5)
    [rooms[4].kind, rooms[7].kind] = [rooms[7].kind, rooms[4].kind];
  if (Math.random() < 0.5)
    [rooms[5].kind, rooms[6].kind] = [rooms[6].kind, rooms[5].kind];
  if (Math.random() < 0.5) rooms.forEach((a) => (a.x = -a.x));
  if (Math.random() < 0.5) rooms.forEach((a) => ([a.x, a.y] = [a.y, a.x]));
  rooms.forEach(
    (a) =>
      (a.links = dirs.map(([x, y]) =>
        rooms.findIndex((q) => q.x === a.x + x && q.y === a.y + y),
      )),
  );
  const available=layouts.map((_,i)=>i);
  for(const room of rooms)if(["fight","trial"].includes(room.kind)){
    room.layout=available.splice(Math.floor(Math.random()*available.length),1)[0];
    room.mirror=Math.random()<.5;
  }else if(room.kind==="boss")room.layout=1;
  const friend=rooms.find(q=>q.kind==="friend")
  friend.guest=hero!==photographer&&run.z%2===0?"Fede C":"Mautone"
  run.alt=Math.random()<.5;
  run.rooms = rooms;
  run.floorHit = false;
  enter(0);
}
function checkpoint() {
  db.save = JSON.parse(JSON.stringify(run));
  save();
}
function resume() {
  if(db.save?.lootVersion!==2){db.save=null;return mode("title")}
  run = JSON.parse(JSON.stringify(db.save));

  p = run.p;
  hard = run.hard;
  hero = p.hero;
  mode("play");
  enter(run.idx, -1, true);
  // En v19 la creatina podía estar en la mochila o en uso.
  if ('creatine' in p) {
    if (p.creatine > 0) p.bag[55] = 1;
    delete p.creatine;
    refreshLinks();
    checkpoint();
  }
  if(run.offer){choices=run.offer.ids;eventType=run.offer.type;mode("choice")}
}
function enter(i, dir = -1, loading = false) {
  updateColo(0,false);memoOpen=false;ttl=0;
  run.idx = i;
  r = run.rooms[i];
  layoutRoom();
  r.seen = true;
  const who=speaker();
  if(who&&!r.paid&&(!lines[who][r.line])){
    r.line=rollLine(who);
    if(loading) checkpoint();
  }
  shots = [];
  bad = [];
  fx = [];
  shake = 0;
  let [x, y] =
    dir < 0
      ? [320, 227]
      : gates[(dir + 2) % 4].map((v, j) => v - dirs[dir][j] * -39);
  if (inHub()) {
    x = 310;
    y = 265;
  }
  const visiting=!!who&&!inHub()
  if(visiting&&dir<0){x=393;y=197}
  Object.assign(p, {
    x,
    y,
    inv: 1,
    cd: 0,
    dc: 0,
    yarn:0,glue:0,shutter:0,vx:0,vy:0,kick:0,sight:null,buffered:0, riposte:0, focused:0, stride:0, pulse:0, manual:false,
    dash: 0,
    face: visiting&&x>320?-1:1,
    rage: 0,
    shield: r.kind==="boss"?has(34):0,
    cycle:0,blend:0,bearing:null,look:null,charge:0,kickAim:null,recall:p.recall||0,meal:false,boots:false,wallCount:0,quest:0,rgb:0,remote:0,dice:0,sword:null,zone:null,smoke:null,puddle:null,
    dm:false,powered:false,decoy:false,solo:0,oguri:false,streak:0,
    aimTime:0,fan:0,fanRest:0,walkCharge:0,safeDash:0,guard:false,rolled:false,
    seeds:0,hitCount:0,echo:0,
    special: 0,
    burst: 0,
    move: 0,
  });
  pets = p.cats.map((id, k) => ({
    x: visiting?x+(x>320?1:-1)*(30+24*k):x-22+k*22,
    y: y + 12,
    id,
    cd: 0.4,
  }));
  if (["home", "friend", "shop"].includes(r.kind)) r.clear = true;
  if (!r.clear) {
    r.hazard = null;
    r.traps=[];
    r.strikes=0;
    r.timer = r.kind==="boss"?2.75:3.15;
    r.hit = false;
    r.wave = 0;
    r.delay = r.kind==="boss"?1.55:0.8;
    r.mobs = [];
    r.pending = true;
    toast(
      r.kind === "boss"
        ? bossName()
        : r.kind === "trial"
          ? "DESAFÍO  ·  Tres oleadas"
          : "Eliminá a todos para abrir las puertas",
    );
  }
  if (!loading && !(i === 0 && !run.z && !Object.keys(p.bag).length))
    checkpoint();
  else if(loading) toast("Partida retomada · inicio de sala");
}
function finish(win) {
  mode(win ? "win" : "dead");
  db.save = null;
  db.best = Math.max(db.best, run.score);
  if (win) {
    db.wins++;
    award(4);
    if (hero === 1) award(5);
    if(hero>=3&&hero<=5)award(11+hero);
    if (p.cats.length === 3) award(6);
    if (hard) award(8);
  } else db.deaths++;
  save();
  tone(win ? 220 : 170, 1, "triangle", 0.11, win ? 880 : 35);
}
function nextFloor() {
  if (run.z === 4) return finish(true);
  run.z++;p.ball=false;
  heal(1);
  floor();
  toast(zones[run.z][0] + " · +1 vida");
}
