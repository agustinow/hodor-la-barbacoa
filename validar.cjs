const fs=require('fs'),vm=require('vm');
const ctx=new Proxy({},{get:(obj,k)=>obj[k]??(()=>ctx)});
global.document={createElement:()=>({getContext:()=>ctx}),fonts:{load(){},ready:Promise.resolve()},querySelector:()=>({getContext:()=>ctx})};
global.window=global;global.localStorage={getItem(){return null},setItem(){}};global.matchMedia=()=>({matches:false});global.Image=class{naturalWidth=1;complete=true};global.requestAnimationFrame=()=>{};
for(let k of ['loot','world','luz','art','sprites','patio','cuadros','motion','salas','enemies','play','actions','combat','music','plano','casa','ui'])vm.runInThisContext(fs.readFileSync('src/'+k+'.js','utf8'));
vm.runInThisContext('draw();start();choose(0);for(let s of ["heroes","book","settings","album","help","win","dead","choice","deal","pause","confirm","play"]){mode(s);draw()}for(let i=0;i<5;i++){run.z=i;floor();for(let j=0;j<8;j++){enter(j);if(!r.clear)wave();draw()}}')
for(let i=0;i<3;i++)console.log(vm.runInThisContext('('+fs.readFileSync('prueba.js','utf8')+')()'))
vm.runInThisContext(`{
 for(const id of [1,2]){
   const phases=new Set(),old=g.drawImage
   try{
    g.drawImage=(art,u,v,...args)=>{
      if(art!==walkArt[id])throw Error('Sprite incorrecto')
      phases.add(u);old(art,u,v,...args)
    }
    for(let k=0;k<6;k++)actor(heroSprite(id),150,200,80,1,true,{walk:true,bearing:0,cycle:(k+.5)/6},true)
    if(phases.size!==6)throw Error('Ciclo incompleto')
   }finally{g.drawImage=old}
 }
}`)
vm.runInThisContext(`{
 start();choose(0);mode('play');r.clear=true
 pets=[0,1,2].map(id=>({id,x:100+id*40,y:150,cd:1}))
 for(let id of [0,1,2,0]){
   pet();if(pets.filter(q=>q.love>0).length!==1||pets[id].love!==2)throw Error('Rotación')
 }
 pet(pets[2]);if(!pets[2].love)throw Error('Caricia directa')
 for(let id of [1,2])for(let frame of [0,1,2])kitty(100,100,id,42,1,frame)
 r.kind='shop';draw();r.paid=true;draw()
}`)
vm.runInThisContext(`{
 db.dialogues={}
 for(const [name,pool] of Object.entries(lines)){
   let prev=-1
   for(let round=0;round<50;round++){
     let seen=new Set()
     for(let i=0;i<pool.length;i++){
       const id=rollLine(name)
       if(seen.has(id)||(pool.length>1&&id===prev))throw Error(name)
       if(!round&&!i&&name==='Guille'&&id!==0)throw Error('Guille')
       seen.add(id);prev=id
     }
   }
 }
 start();choose(0);let phrase=dialogue()[0];checkpoint();resume()
 if(dialogue()[0]!==phrase)throw Error('Continuar')
 for(let i=0;i<lines.Odella.length;i++){
   r.line=i;mode('deal');draw()
   if(dialogue().length!==5)throw Error('Trato')
 }
}`)
vm.runInThisContext(`{
 const check=(b,m)=>{if(!b)throw Error(m)}
 const orig=JSON.stringify(db)
 mode('title')
 for(let j=0;j<5;j++)debugTap()
 check(normalProfile&&unlock(2)&&db.memories===31&&activeIds.every(i=>db.seen[i]),'debug')
 hero=2;start();choose(0);checkpoint()
 for(let j=0;j<5;j++)debugTap()
 check(!normalProfile&&JSON.stringify(db)===orig,'aislamiento')
 start();choose(0);enter(1)
 for(let i=0;i<layouts.length;i++)for(let mirror of [true,false]){
  r.layout=i;r.mirror=mirror;layoutRoom()
  const todo=[[320,192]],seen=new Set()
  while(todo.length){
   const [x,y]=todo.pop(),key=x+640*y
   if(x<42||x>598||y<81||y>310||seen.has(key)||solid(x,y,8))continue
   seen.add(key)
   todo.push([x+4,y],[x-4,y],[x,y+4],[x,y-4])
  }
  for(const [x,y] of [[68,192],[568,192],[320,96],[320,280],[320,228]])check(seen.has(x+640*y),'paso '+i)
  for(let j=0;j<5;j++){r.mobs=[];wave();check(r.mobs.every(e=>!solid(e.x,e.y,e.size)),'spawn')}
  draw()
 }
 r.layout=2;r.mirror=false;layoutRoom()
 const test={x:144,y:154};slide(test,151,162,8)
 check(test.x===151&&test.y===160,'deslizamiento')
 bad=[];shots=[];r.mobs=[];bullet(bad,{x:180,y:164},pi/2,300,1,red);projectiles(.01)
 check(!bad.length,'cobertura')
 p.x=320;p.y=192;p.dc=0;p.bag={};p.inv=0;keys={d:true};dash()
 keys={s:true};for(let i=0;i<6;i++)player(.01)
 check(p.y>198&&p.x>338,'giro')
 spawn(0,320,120);bullet(bad,p,0,80,1,red);projectiles(.01)
 check(p.pulse>0&&shots.length===3,'contra')
 p.manual=true;p.focused=0;shots=[];hero=0;fire(0);fire(0);fire(0)
 check(shots[2].through===2,'precisión')
 sticks.left={a:10,b:10,x:11,y:11};check(walk().x===0,'zona muerta')
 sticks.left.x=22;check(walk().x>0&&walk().x<1,'analógico')
}`)
global.legacyJSON=fs.readFileSync('perfil-v1.json','utf8')
vm.runInThisContext(fs.readFileSync('expansion.js','utf8'),{filename:'expansion.js'})
// Simula APIs nativas y la alternativa para Safari en iPhone.
;(async()=>{
 const check=(v,k)=>{if(!v)throw Error(k)}
 let locked=false,hint={}
 global.screen={orientation:{lock:async v=>{locked=v==='landscape'}}}
 document.documentElement={requestFullscreen:async function(opts){
   check(opts.navigationUI==='hide','barras del navegador')
   document.fullscreenElement=this
 }}
 document.exitFullscreen=async()=>{document.fullscreenElement=null}
 vm.runInThisContext('touch=true')
 await fullscreen()
 check(isFull()&&locked&&screenLabel().startsWith('Salir'),'pantalla completa')
 await fullscreen()
 check(!isFull(),'salir')
 document.documentElement={webkitRequestFullscreen(){document.webkitFullscreenElement=this}}
 delete document.exitFullscreen
 document.webkitExitFullscreen=()=>document.webkitFullscreenElement=null
 await fullscreen()
 check(isFull(),'WebKit')
 await fullscreen()
 check(!isFull(),'salir WebKit')
 document.documentElement={}
 document.getElementById=()=>hint
 Object.defineProperty(global,'navigator',{value:{userAgent:'iPhone'},configurable:true})
 await fullscreen()
 vm.runInThisContext('clearTimeout(hintTimer)')
 check(hint.textContent.includes('Safari'),'acceso en iPhone')
 console.log('OK · pantalla completa, salida, orientación y alternativa iPhone con APIs simuladas')
})().catch(error=>{console.error(error);process.exitCode=1})
vm.runInThisContext(`{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 hero=0;hard=false;start();choose(0);run.z=2;floor()
 const oldActor=actor
 for(const kind of ['home','friend','shop']){
   enter(run.rooms.findIndex(q=>q.kind===kind))
   const heights=[]
   actor=(id,x,y,h)=>heights.push(h)
   draw()
   check(heights.length===2&&heights[0]===heights[1],'escala '+kind)
   check(p.x>360&&pets.every(q=>q.x>p.x),'posición '+kind)
 }
 actor=oldActor
 enter(3);wave();p.hp=5;p.inv=0;p.shield=0;r.timer=0
 hazard(.01);check(r.hazard.cross&&p.hp===5,'aviso previo')
 hazardFX()
 p.x+=16;p.y+=16;hazard(1.15)
 check(p.hp===5,'borde seguro')
 p.x-=1;hazard(.01);check(p.hp===4,'alcance de la cruz')
 hazard(.24);check(!r.hazard,'fin del ataque')
 enter(1);r.layout=2;r.mirror=false;layoutRoom()
 let e={x:70,y:190,a:0,size:14}
 check(chargeLength(e)===64,'carga frenada por cobertura')
 e.a=pi;check(chargeLength(e)===18,'carga al borde')
 enter(3);wave();let king=r.mobs[0];king.hp=king.max*.4;king.fire=0
 brain(king,.01);drawEnemy(king)
 check(king.volley>0,'anuncio de pulso')
 const count=bad.length;king.fire=2
 for(let i=0;i<60;i++)brain(king,.01)
 check(bad.length===count+8,'pulso de segunda fase')
 console.log('OK · escala de visitantes, cruz, cobertura, cargas y pulso de jefe')
}`)
vm.runInThisContext(`{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 hero=0;start();choose(0)
 const friend=()=>enter(run.rooms.findIndex(room=>room.kind==='friend'))
 friend();const phrase=dialogue()[0];resume()
 check(speaker()==='Fede C'&&dialogue()[0]===phrase,'encuentro de Fede C')
 delete r.guest;r.line=1;checkpoint();resume()
 check(speaker()==='Mautone'&&dialogue()[0]===lines.Mautone[1][0],'amigo anterior')
 hero=6;start();choose(0);friend();check(speaker()==='Mautone','duplicado')
 enter(1);resume();check(hero===6&&heroSprite(hero)===8&&unlock(6),'continuar como Fede C')
 wave();const target=r.mobs[0],hp=target.hp;special()
 check(target.stun>0&&target.exposed===3.5,'marca')
 hit(target,2);check(target.hp===hp-3,'daño de Flash')
 p.inv=999;for(let i=0;i<351;i++)brain(target,.01)
 hit(target,2);check(target.hp===hp-5,'fin de marca')
 const frames=new Set(),oldLayer=layer
 layer=(a,b)=>{check(a===fedec,'sprite de Fede C');frames.add(b)}
 for(p.stride=0;p.stride<4;p.stride++)actor(8,100,100,43,1,true)
 layer=oldLayer
 check(frames.size===4,'ciclo de Fede C')
 delete db.ach[17];finish(true);check(!db.ach[17],'sin logro falso por victoria')
 console.log('OK · Fede C, animación, diálogos, guardado anterior y Flash')
}`)
vm.runInThisContext(`{
 mode('heroes');draw()
 hero=0;openHouse()
 for(const q of residents()){
  walkHome(q.x,q.y,q)
  for(let j=0;j<3000&&casa.route.length;j++)updateHome(.01)
  if(casa.route.length||!closeEnough(q)||(q.cat?q.love<=0:casa.talk!==q))throw Error('Ruta a '+q.name)
  casa.talk=null
 }
 greet(casa.people[photographer]);for(let j=0;j<3000&&casa.route.length;j++)updateHome(.01);swapHome()
 if(hero!==photographer)throw Error('Elegir a Fede C')
}`)
vm.runInThisContext(fs.readFileSync('probar-enemigos.js','utf8'),{filename:'probar-enemigos.js'})
vm.runInThisContext(`{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 hero=4;start();choose(0);run.z=1;floor()
 check(heroes[4][0]==='Fede S'&&speaker()==='Fede S','nombre de Fede S')
 db.dialogues.Fede={size:lines[speaker()].length,left:[2],last:1}
 check(rollLine(speaker())===2,'historial anterior de Fede')
 const frames=new Set(),oldLayer=layer
 layer=(a,b)=>{check(a===fedes,'sprite de Fede S');frames.add(b)}
 for(p.stride=0;p.stride<4;p.stride++)actor(heroSprite(hero),100,100,43,1,true)
 layer=oldLayer
 check(frames.size===4,'ciclo de Fede S')
 console.log('OK · Fede S, anfitrión, historial y animación')
}`)

vm.runInThisContext(`{
 const oldRandom=Math.random
 for(const roll of [.49999,.5]){
  hero=0;start();choices=[3];choose(0)
  enter(run.rooms.findIndex(room=>room.kind==='shop'))
  p.money=10;r.stock=[gambleId,2,4];act()
  try{Math.random=()=>roll;choose(0)}finally{Math.random=oldRandom}
  const result=JSON.stringify(p.bag)
  if(Object.values(p.bag).reduce((a,b)=>a+b,0)!==(roll<.5?3:0)||has(gambleId)||!db.seen[gambleId])throw Error('Resultado del trago')
  resume()
  if(result!==JSON.stringify(p.bag)||!r.paid||p.money!==5)throw Error('Guardado del trago')
 }
 console.log('OK · Espermatrago, compra, resultado y reanudación en ambas ramas')
}`)

vm.runInThisContext(`{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 for(const id of [andy,belen]){
  hero=0;mode('heroes')
  const q=casa.people[id]
  walkHome(q.x,q.y,q)
  for(let j=0;j<2400&&casa.route.length;j++)updateHome(.01)
  check(casa.talk===q,'ruta')
  const phrases=new Set()
  for(let j=0;j<greetings[id].length;j++){phrases.add(q.line);homeKey('r');draw()}
  check(phrases.size===greetings[id].length,'rotación')
  homeKey('escape');homeKey('e')
  check(casa.talk===q,'interacción por teclado')
  homeKey('enter');check(hero===id,'cambio')
  start();choices=[3];choose(0);resume()
  check(hero===id&&p.cats.length===0,'guardado')
  enter(1);r.pending=false;r.mobs=[];walls=[];p.x=320;p.y=195
  spawn(0,135,150);special()
  const e=r.mobs[0]
  if(id===andy){
   const age=e.age;brain(e,.01)
   check(p.glue===5&&Math.abs(e.age-age-.004)<.00001,'pegamento')
  }else{
   check(p.yarn===6,'crochet')
   bullet(bad,yarnBall(0),0,0,1,red)
   bullet(bad,{x:465,y:200},0,0,1,red)
   projectiles(0);check(bad.length===1&&bad[0].x===465,'bloqueo de ovillo')
  }
  fire(0);check(shots.length>0&&Number.isFinite(shots[0].d),'daño base')
  const original=layer,frames=new Set()
  layer=(a,b)=>{if(a===newDuo)frames.add(b)}
  for(p.stride=0;p.stride<4;p.stride++)actor(heroSprite(id),100,100,43,1,true)
  layer=original;check(frames.size===4,'animación')
 }
 console.log('OK · Andy y Belén, diálogos, cambio, guardado, sprites, pegamento y crochet')
}`)
vm.runInThisContext(`{
 for(let id=0;id<heroes.length;id++){
  hero=id;start();choices=[3];choose(0)
  const expected=id===0?[0]:[]
  const checkCats=()=>{
   if(JSON.stringify(p.cats)!==JSON.stringify(expected)||JSON.stringify(pets.map(q=>q.id))!==JSON.stringify(expected))throw Error('Compañeros de '+heroes[id][0])
  }
  checkCats();pet();draw()
  for(let z=0;expected.length<3;z++){
   if(z){run.z=z;floor()}
   enter(run.rooms.findIndex(room=>room.kind==='friend'));act()
   expected.push(expected.length)
   checkCats();resume();checkCats()
  }
 }
 hero=1;start();choices=[3];choose(0);p.cats=[1];checkpoint();resume()
 if(p.cats.length!==1||pets[0].id!==1)throw Error('Compañero de guardado anterior')
 console.log('OK · gatos iniciales, reclutamiento y reanudación de los diez personajes')
}`)
vm.runInThisContext(fs.readFileSync('fase1.js','utf8'),{filename:'fase1.js'})
vm.runInThisContext(fs.readFileSync('patio-test.js','utf8'),{filename:'patio-test.js'})
vm.runInThisContext(fs.readFileSync('hud-test.js','utf8'),{filename:'hud-test.js'})
vm.runInThisContext(fs.readFileSync('motion-test.js','utf8'),{filename:'motion-test.js'})
vm.runInThisContext(fs.readFileSync('airsoft-test.js','utf8'),{filename:'airsoft-test.js'})
