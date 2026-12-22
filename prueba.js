// Prueba en un perfil temporal. Ejecutar en la página del juego.
()=>{
db.sound=false;
function assert(ok,s){if(!ok)throw Error(s)}
function take(){
 const i=choices.findIndex(id=>eventType!=='shop'||p.money>=price(id))
 if(i<0)return leaveOffer()
 choose(i)
 if(swapId!=null)choose(i)
 assert(state==='play','oferta resuelta')
}
function route(i){
 let d=r.links.indexOf(i);assert(d>=0,'ruta '+run.idx+' '+i);
 [p.x,p.y]=inHub()?[320,149]:gates[d];update(.01);assert(run.idx===i,'puerta '+i)
}
function battle(){
 let k=0;
 while(!r.clear&&state==='play'&&k<9000){
 let a=k*.015;
 keys={a:Math.cos(a)<-.25,d:Math.cos(a)>.25,w:Math.sin(a)<-.25,s:Math.sin(a)>.25};
 if(k>1200&&r.mobs.length){const q=steer({...p,size:8,age:k*.01},r.mobs[0]);keys={a:q.x<p.x-1,d:q.x>p.x+1,w:q.y<p.y-1,s:q.y>p.y+1}}
 if(hero===facu){aim=nearest(p);held=!!aim&&p.charge<.69}
 if(p.power>=100)special();
 if(!r.pending&&k%30===0){
  if(slot('Activable')!=null&&!has(57)&&!p.cool[slot('Activable')])useItem()
  if(slot('Consumible')!=null)useItem(true)
 }
 if(r.hazard?.delay<.15||bad.some(b=>dist(b,p)<22)||r.mobs.some(e=>dist(e,p)<29))dash();
 update(.01);k++;
 }
 keys={};held=false;aim=null;if(state!=='dead')assert(r.clear,'bloqueo '+JSON.stringify([hero,r.layout,r.mirror,p.x,p.y,r.mobs.map(e=>[e.k,e.x,e.y,e.hp]),p.bag]));if(state==='choice')take()
}
let wins=[];
for(let h=0;h<heroes.length;h++){
 hero=h;hard=h===2;start();take();
 act();draw();buttons[0].fn();
 let result=[];
 for(let z=0;z<5;z++){
 assert(run.z===z,'piso');if(z){act();take()}
 route(1);if(z===1){resume();assert(run.idx===1,'guardado')}
 battle();if(state==='dead')break;
 route(4);if(r.kind==='shop'||h){act();if(state==='choice'){take()}}
 route(1);route(2);battle();if(state==='dead')break;
 if(h!==0){route(7);act();if(state==='choice'){take()}route(2)}
 route(5);battle();if(state==='dead')break;
 route(2);route(3);battle();if(state==='dead')break;
 result.push(p.hp);p.x=320;p.y=184;act();
 }
 draw();wins.push([state,result,p.cats.length,p.kills,run.time])
}
start();take();route(1);p.hp=1;p.inv=0;p.bag={};p.shield=1;hurt();assert(p.hp===1&&p.shield===0,"escudo");p.inv=0;hurt();assert(state==='dead'&&!db.save,'derrota');
return wins
}
