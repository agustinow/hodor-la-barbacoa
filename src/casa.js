// El mapa usa las coordenadas del croquis. Los IDs de gatos son los del guardado.
const houseArt=texture("casa.png")
const homeSpots=[[510,536],[403,618],[210,455],[320,286],[479,248],[580,479],[637,872],[566,283],[455,491],[144,560]]
const greetings=[
 '¿Me pasás el mando? Prometo no escribir en el chat.',
 'Si salís conmigo, a la vuelta metemos hamburguesa. ¿Dale?',
 'Ya terminé el GTA. ¿Me dejás manejar esta partida?',
 'Una carrera más y cierro el Uma. ¿Entro yo?',
 'Ya estoy en Mafia. ¿Querés que agarre yo?',
 'Tengo un combo en mente. ¿Me hacés lugar?',
 'Traje un lente de Japón. ¿Me dejás probar el flash?',
 ['Ingeniero. ¿Me das el mando?',
  'Pegamento industrial. Con eso te arreglo la run.',
  'Cualquiera puede hacer una bomba atómica. ¿Entro yo?',
  'Terminé de modear el Skyrim. Ahora falta abrirlo.',
  'Me pasé el Elden Ring. ¿Me dejás este jefe?',
  'Me pasé el Silksong y todavía salto cuando veo una aguja.'],
 ["I hit Platinum in League! Wanna swap?",
  "I'm playing ARK: Survival Evolved. Have you seen my raptor?",
  "One more row of crochet and I'm ready. My turn?",
  "I crocheted a tiny hat for Chihiro. She hates it."],
 ['¿Entrás vos o me dejás jugar un rato?', 'Tocámela y picá. Te la devuelvo de primera.', 'Dejé la caja abierta. Si falta plata, sé quién fue.']]
function nextGreeting(q){
 const lines=greetings[q.id]
 if(!Array.isArray(lines)){q.line=lines;return}
 q.line=lines[q.turn||0]
 q.turn=((q.turn||0)+1)%lines.length
}
const requirements=['','Ganá con Hodor','Ganá con Odella','Vencé al jefe de Mafia','Comprá en 3 pisos','Ganá 3 desafíos','']
const houseBlocks=furnishings.concat([[218,206,124,43],[160,267,63,55],[472,381,55,46],[361,837,90,30],[386,386,22,41]])
let casa,homeGrid
function openHouse(){
 const people=homeSpots.map(([x,y],id)=>({x,y,id,name:heroes[id][0]}))
 const kittens=[[514,646,460,646],[389,288,454,288],[629,511,695,511]].map(([x,y,end,b],id)=>({x,y,id,cat:true,name:cats[id],a:x,b:end,face:Math.sign(end-x),rest:1+id,love:0}))
 casa={people,kittens,body:people[hero],route:[],face:1,moving:false,steps:0}
 cursor=-1
}
function freeHome(x,y){
 const inside=(a,b,c,d)=>x>=a&&y>=b&&x<=c&&y<=d
 const floor=(inside(84,144,589,365)&&y>Math.max(326-x*.56,290-x*.31,237-x*.19))
 ||inside(181,359,227,400)||inside(86,395,270,1020)||inside(264,592,304,654)
 ||inside(300,395,710,718)&&!(x>457&&x<483&&y<454)
 ||inside(483,715,551,902)||inside(300,747,456,860)||inside(451,781,580,814)
 ||inside(300,889,551,1020)||inside(579,747,710,1020)
 return floor&&!houseBlocks.some(([a,b,w,h])=>inside(a-8,b-4,a+w+8,b+h+9))
}
// Caminos cortos por las puertas, incluso al tocar un personaje desde otra habitación.
function walkHome(x,y,target=null){
 if(!homeGrid){
  homeGrid=new Set()
  for(let j=14;j<130;j++)for(let i=10;i<91;i++)if(freeHome(i*8,j*8))homeGrid.add(j*100+i)
 }
 const me=casa.body,queue=[],from=new Map()
 const pt=k=>({x:k%100*8,y:Math.floor(k/100)*8})
 let first,best=Infinity
 for(const k of homeGrid){let n=dist(pt(k),me);if(n<best){best=n;first=k}}
 queue.push(first);from.set(first,null)
 let end=first;best=Infinity
 for(let i=0;i<queue.length;i++){
  let k=queue[i],d=dist(pt(k),{x,y})
  if(d<best){best=d;end=k}
  if(best<5)break
  for(let n of [k-1,k+1,k-100,k+100])if(homeGrid.has(n)&&!from.has(n)){from.set(n,k);queue.push(n)}
 }
 const route=[]
 for(let k=end;k!==null;k=from.get(k))route.unshift(pt(k))
 if(target){
  const stop=route.findIndex(pos=>dist(pos,target)<=45&&closeEnough(target,pos))
  if(stop>=0)route.length=stop+1
 }
 casa.route=route;casa.target=target;casa.list=false
}
function residents(){return [...casa.people.filter(q=>q!==casa.body),...casa.kittens]}
function closeEnough(q,a=casa.body){
 if(dist(a,q)>60)return false
 for(let j=1;j<10;j++)if(!freeHome(a.x+(q.x-a.x)*j/10,a.y+(q.y-a.y)*j/10))return false
 return true
}
function nearby(){return residents().filter(q=>closeEnough(q)).sort((a,b)=>dist(casa.body,a)-dist(casa.body,b))[0]}
function greet(q){
 if(!q)return
 if(!closeEnough(q))return walkHome(q.x,q.y,q)
 casa.route=[];casa.target=null;casa.list=false;sticks={}
 if(q.cat){q.love=2;q.rest=3;tone(535);toast(q.name+' ronronea.');return}
 nextGreeting(q);casa.talk=q;cursor=-1
}
function swapHome(){
 const q=casa.talk
 if(!q||!unlock(q.id))return
 hero=q.id;casa.body=q;casa.talk=null;casa.face=1;tone(432)
}
function updateHome(dt){
 const h=casa,a=h.body
 h.moving=false
 const colo=h.people[5]
 updateColo(dt,!h.list&&!h.talk&&!h.movingLast&&dist(a,colo)<185&&!h.route.length)
 if(h.talk||h.list){a.walk=false;a.blend=a.cycle=0;delete a.drop;return}
 for(const q of h.kittens){
  const prev=q.x
  q.love-=dt;q.rest-=dt
  if(q.rest<=0&&h.target!==q){
   q.x+=q.face*18*dt
   if(Math.abs(q.x-q.b)<.4){q.x=q.b;[q.a,q.b]=[q.b,q.a];q.face*=-1;q.rest=3+q.id}
  }
  travel(q,q.x-prev,0,24,dt,null,true)
 }
 let dx=+(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0),dy=+(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0)
 let stick=sticks.left
 if(stick&&Math.hypot(stick.x-stick.a,stick.y-stick.b)>4){dx=stick.x-stick.a;dy=stick.y-stick.b}
 if(dx||dy){h.route=[];h.target=null}
 let step=dt*145
 if(h.route.length){
  const b=h.route[0];dx=b.x-a.x;dy=b.y-a.y
  if(Math.hypot(dx,dy)<=step){step=Math.hypot(dx,dy);h.route.shift()}
 }
 const oldX=a.x,oldY=a.y
 const len=Math.hypot(dx,dy)
 if(len){
  const x=a.x+step*dx/len,y=a.y+step*dy/len
  if(freeHome(x,a.y))a.x=x
  if(freeHome(a.x,y))a.y=y
  if(dx)h.face=Math.sign(dx)
  h.steps+=dt*10;h.moving=a.x!==oldX||a.y!==oldY
 }
 travel(a,a.x-oldX,a.y-oldY,53,dt)
 for(const person of h.people){
   person.idleAge=person===a&&h.moving?0:(person.idleAge||0)+dt
 }
 h.movingLast=h.moving
 if(h.moving)updateColo(0,false)
 if(h.target&&!h.route.length){const q=h.target;h.target=null;if(closeEnough(q))greet(q)}
}
function goRun(){if(db.save)mode('confirm');else start()}
function homeKey(k){
 const h=casa
 if(k==='escape'||k==='p'){if(h.talk||h.list){h.talk=null;h.list=false}else enterTitle();return}
 if(h.list){
  if(k.startsWith('arrow'))cursor=(Math.max(cursor,0)+buttons.length+(['arrowdown','arrowright'].includes(k)?1:-1))%buttons.length
  if(k==='enter'||k===' ')click(Math.max(0,cursor))
  return
 }
 if(h.talk){if(k==='r')nextGreeting(h.talk);if(['e','enter',' '].includes(k)){if(unlock(h.talk.id))swapHome();else h.talk=null}return}
 if(k==='e'||k==='c')greet(k==='c'?h.kittens.find(q=>closeEnough(q)):nearby())
 if(k==='tab'){h.list=true;cursor=0;sticks={}}
 if(k==='enter')goRun()
 if(k==='n'){if(db.ach[4])hard=!hard;else toast('Ganale al tribunal para abrir Pesadilla.')}
}
function drawHome(){
 const h=casa,a=h.body
 rect(0,0,640,360,'#110d20')
 h.cx=clamp(a.x,275,525);h.cy=clamp(a.y+13,224,935)
 g.save();g.translate(320,187);g.scale(1.2,1.2);g.translate(-h.cx,-h.cy)
 g.drawImage(houseArt,0,0,800,1120)
 for(let j=0;j<8;j++)glow(412-j*4,218+j*14,13+Math.sin(t*2+j)*4,j<4?'#40ffaf50':'#a775ff70')
 for(let j=0;j<h.route.length;j+=3)rect(h.route[j].x-1,h.route[j].y-1,3,3,ice)
 const near=nearby()
 for(const q of [...h.people,...h.kittens].sort((u,v)=>u.y-v.y)){
  const {x,y,id}=q,me=q===a
  if(q.cat){
   catPose(q,24,q.love>0)
   if(q.love>0)heart(x,y-32+Math.sin(t*6)*2,red)
  }else{
   if(me)glow(x,y-18,39,'#ffbe4840')
   actor(heroSprite(id),x,y,53,me?h.face:x<a.x?1:-1,me&&h.moving,me?q:{idleAge:q.idleAge},me)
   if(me)poly([[x-5,y-65],[x+5,y-65],[x,y-59]],gold)
  }
  if(!me&&!h.talk){
   let yy=y-(q.cat?31:65)
   if(q===near||dist(a,q)<130){
   plate(x-32,yy-7,64,14,'#100d21eb',q===near?gold:edge)
   head(q.name,x,yy,10.5,q.cat?ice:unlock(id)?cream:dim,'center',60)
   }
   if(!h.talk&&!h.list&&187+(yy-h.cy)*1.2>46&&187+(yy-h.cy)*1.2<299)hot(320+(x-h.cx)*1.2-35,187+(yy-h.cy)*1.2-10,70,Math.min(q.cat?54:87,125-(yy-h.cy)*1.2),()=>greet(q))
  }
 }
 g.restore()
 if(h.list){
  rect(0,0,640,360,'#0d0919ea')
  head('¿A quién buscás?',320,42,25,gold,'center')
  residents().forEach((q,i)=>btn((q.cat?'Acariciar a ':'Hablar con ')+q.name,56+(i%3)*180,76+Math.floor(i/3)*54,168,42,()=>walkHome(q.x,q.y,q)))

  btn('Volver',257,294,126,35,()=>h.list=false);return
 }
 if(h.talk){
  let q=h.talk,i=q.id,ok=unlock(i)
  rect(0,0,640,360,'#0c081568');plate(42,202,556,144,'#120d21fa',gold)
  actor(heroSprite(i),91,327,102);head(q.name,144,228,21,gold)
  label(q.line,144,253,13,cream,'left',434)
  label(heroes[i][1]+(ok?'':'   ·   '+requirements[i]),144,277,12,ice,'left',430)
  if(ok)btn('Jugar con '+q.name,144,297,188,34,swapHome,true)
  btn(ok?'Ahora no':'Volver',347,297,104,34,()=>h.talk=null)
  if(Array.isArray(greetings[i]))btn('Otra frase',463,297,114,34,()=>nextGreeting(q))
  return
 }
 const colo=h.people[5],cx=320+(colo.x-h.cx)*1.2,cy=187+(colo.y-h.cy)*1.2
 if(cx>20&&cx<620&&cy>80&&cy<298)coloBubble(cx,cy-90)
 const s=sticks.left
 if(s){glow(s.a,s.b,34,'#53ebdb90');rect(s.x-5,s.y-5,10,10,cream)}
 btn('Menú',9,9,65,27,enterTitle)
 btn('Buscar',82,9,76,27,()=>{h.list=true;cursor=-1;sticks={}})
 btn(hard?'Pesadilla':'Normal',540,9,90,27,()=>homeKey('n'))
 gradient(0,296,640,64,'#0e071900','#0e0719f9',true)
 head(heroes[hero][0],15,317,18,gold)
 label(lives[hero]+' vidas · '+powers[hero]+startingCats(hero).map(id=>' · '+cats[id]).join(''),15,340,11,cream,'left',210)
 if(near)btn((near.cat?'Acariciar':'Hablar')+' · '+near.name,234,311,168,36,()=>greet(near))
 else label(touch?'Tocá el piso para caminar':'WASD · E para hablar · Tab para buscar',322,330,11,cream,'center',201)
 btn('Empezar con '+heroes[hero][0],433,308,197,40,goRun,true)
}
