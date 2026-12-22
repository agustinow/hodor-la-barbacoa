// El índice 6 sigue reservado para los jefes. Vida base, nombre, ataque y respuesta.
const rivals=[
 [17,'Diablito','Prende fuego el piso bajo tus pies.','Salí del círculo antes de que se cierre.'],
 [19,'Monitor','Graba tu posición y dispara tres veces.','Cambiá de carril al primer disparo.'],
 [29,'Blindado','Levanta un escudo frontal al cargar.','Provocá un choque y disparale mientras está aturdido.'],
 [13,'Murciélago','Al morir se divide en dos crías.','Rematalo con el dash para que no se divida.'],
 [20,'Interferencia','Protege a un aliado con un enlace violeta.','Cortá la línea con una pared o bajá primero al emisor.'],
 [24,'Vigía','Deja minas que estallan en seis balas.','Cruzá la mina con el dash para desactivarla.'],
 null,
 [14,'Avispa','Se lanza en línea recta y vuelve a su origen.','Esquivá de costado y esperala donde arrancó.'],
 [18,'Gemelo','Lanza dos proyectiles que vuelven sobre sus pasos.','Pasá por el medio y cuidá la espalda.'],
 [22,'Ariete','Dispara hacia los costados mientras carga.','Salí de la trayectoria y buscá un hueco entre las ráfagas.'],
 [16,'Péndulo','Alterna el sentido de sus tiros curvos.','Mirá la estela y movete hacia el lado abierto.'],
 [18,'Francotirador','Fija la mira y dispara un tiro veloz.','Salí del rayo o cubrite antes del disparo.'],
 [22,'Hélice','Gira y suelta dos espirales opuestas.','Seguí el giro entre dos brazos de la espiral.']
]
function roster(){
 const types=[0,1,2,7,8,9]
 if(run.z>=1)types.push(3,10)
 if(run.z>=2)types.push(4,11)
 if(run.z>=3)types.push(5,12)
 return types
}
function trap(e,kind){
 const mine=kind==='mine'
 const timing=mine?1.65:.91
 r.traps??=[]
 r.traps.push({kind,x:p.x,y:p.y,radius:mine?13:34,angle:angle(e,p),left:timing,timing})
}
function updateTraps(dt){
 if(!r.traps?.length)return
 r.traps=r.traps.filter(q=>{
   q.left-=dt
   if(q.kind==='mine'){
     if(p.dash>0&&dist(p,q)<q.radius+6){
       sparks(q.x,q.y,teal);counter();return false
     }
     if(q.left<=0){ring(q,6,q.angle,114);return false}
     return true
   }
   if(q.left<=0&&dist(p,q)<q.radius)hurt()
   return q.left>-.38
 })
}
function shieldLink(e){
 if(e.k!==4||e.stun>0||e.hp<=0)return null
 let target=null
 for(const q of r.mobs){
   if(q.k===4||q.k===6||q.hp<=0||dist(e,q)>158||blocked(e,q))continue
   if(!target||q.hp>target.hp)target=q
 }
 return target
}
function rangedDamage(e,b){
 let scale=1
 if(e.k===2){
   if(e.stun>0)scale=1.75
   else if((e.tell>0||e.dash>0)&&b.vx*Math.cos(e.a)+b.vy*Math.sin(e.a)<0)scale=.3
 }
 if(r.mobs.some(q=>q.k===4&&shieldLink(q)===e))scale*=.48
 return b.d*scale
}
function newAttack(e,a,d,charge,fan){
 const fire=(theta,v)=>bullet(bad,e,theta,v,1,red,4,4)
 switch(e.k){
  case 0:trap(e,'fire');e.fire=2.15;break
  case 1:
   e.aim=a;e.burst=2;e.gap=.15
   fire(a,145);break
  case 2:charge();break
  case 3:if(!e.pup&&d>70)fan(2,.5,123);break
  case 4:fan(shieldLink(e)?1:3,.29,128);break
  case 5:trap(e,'mine');e.fire=2.25;break
  case 7:
   charge();e.fire=2.06;break
  case 8:
   for(const side of [-1,1])fire(a+side*.24,161).reverse=.84
   break
  case 9:charge();e.sideTime=.09;break
  case 10:
   for(const side of [-1,1]){
    const sign=e.phase%2?1:-1
    fire(a+side*.16-sign*.49,135).curve=sign*1.15
   }
   e.fire=1.14;break
  case 11:e.lock=.72;e.aim=a;e.fire=2.1;break
  case 12:e.spin=7;e.aim=a;e.gap=.04;e.fire=2.45;break
 }
}
function advanceAttack(e,dt){
 if(e.burst>0&&(e.gap-=dt)<=0){
   e.gap=.15;e.burst--
   bullet(bad,e,e.aim,145,1,red,4,4)
 }
 if(e.lock>0&&(e.lock-=dt)<=0)bullet(bad,e,e.aim,305,1,red,4,3)
 if(e.spin>0&&(e.gap-=dt)<=0){
   ring(e,2,e.aim,115)
   e.aim+=.38;e.gap=.12;e.spin--
 }
 if(e.k===9&&e.dash>0&&(e.sideTime-=dt)<=0){
   ring(e,2,e.a+pi/2,121);e.sideTime=.16
 }
}
function moveHostile(b,dt){
 if(b.reverse>0&&(b.reverse-=dt)<=0){b.vx*=-1;b.vy*=-1}
 if(b.curve){
  const x=b.vx,c=Math.cos(b.curve*dt),s=Math.sin(b.curve*dt)
  b.vx=x*c-b.vy*s;b.vy=x*s+b.vy*c
 }
 b.x+=b.vx*dt;b.y+=b.vy*dt
}
function splitBat(e){
 for(const side of [-1,1]){
   spawn(3,e.x,e.y)
   const q=r.mobs[r.mobs.length-1]
   q.size=7;q.hp=q.max=e.max*.24;q.pup=true
   q.a=angle(q,p)+side*pi/2
 }
}
