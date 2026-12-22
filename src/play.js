function sparks(x, y, c, n = 8) {
  for (let i = 0; i < n; i++)
    fx.push({
      x,
      y,
      c,
      vx: Math.random() * 120 - 60,
      vy: Math.random() * 120 - 60,
      life: 0.15 + Math.random() * 0.28,
    });
}
function bullet(arr, o, a, v, d, c, size = 3, life = 2) {
  if(arr===bad)v*=1.10+.055*run.z+(hard?.09:0)
  let b = {
    x: o.x,
    y: o.y,
    vx: v * Math.cos(a),
    vy: v * Math.sin(a),
    d,
    c,
    size,
    life,
    through: 0,
    bounce: 0,
    touched: new Set(),
  };
  arr.push(b);
  return b;
}
function ring(e, n, a, v = 80) {
  for (let j = 0; j < n; j++) bullet(bad, e, a + (T * j) / n, v, 1, red, 4, 5);
}
function spawn(k, x, y) {
  let boss = k === 6,
    z = run.z,
    h =
      (boss
        ? 190 + z * 85 + z * z * 29
        : rivals[k][0] * (1.09 + z * .39)) * (hard ? 1.24 : 1);
  r.mobs.push({
    x,
    y,
    k,
    size: boss ? 24 : k === 2 ? 14 : 10,
    hp: h,
    max: h,
    seed: Math.random() * 6,
    fire: .45 + Math.random()*.48,
    phase: 0,
    flash: 0,
    dash: 0,
    tell: 0,
    age: 0,
  });
}
function wave() {
  r.pending = false;
  r.wave++;p.chain=0;p.finishBonus=false;p.waveHit=false;
  const allowed=roster()
  if (r.kind === "boss") spawn(6, 320, p.y < 160 ? 255 : 121);
  else
    for (
      let j = 0;
      j <
      3 +
        Math.floor(run.z * .75)+(run.z===1?1:0) +
        (r.kind === "trial" ? 1 : 0) +
        (hard ? 1 : 0);
      j++
    ) {
      let x, y;
      do {
        x = 65 + Math.random() * 510;
        y = 92 + Math.random() * 204;
      } while (solid(x,y,17)||dist(p, { x, y }) < 132);
      const [type]=allowed.splice(Math.floor(Math.random()*allowed.length),1)
      spawn(type,x,y);
      sparks(x, y, red);
    }
  tone(125, 0.35, "triangle", 0.12, 48);
}
function nearest(o, except) {
  let n = null,
    d = 9999;
  for (let e of r.mobs || [])
    if (e.hp > 0 && !blocked(o,e) && e !== except && dist(e, o) < d) {
      n = e;
      d = dist(e, o);
    }
  return n;
}
function hurt() {
  if (p.inv > 0 || p.dash > 0 || state !== "play") return;
  if (p.shield > 0) p.shield--;
  else {
    p.hp--;p.waveHit=true;
    r.hit = true;
    run.floorHit = true;
  }
  p.safeDash=0
  if(has(66)&&!p.decoy){p.decoy=true;p.smoke={x:p.x,y:p.y,life:3}}
  p.inv = .96+.5*has(25)+(linked("Indumentaria")?.3:0);
  if(has(33))spray(10,6);
  shake = 5;
  tone(165, 0.24, "sawtooth", 0.06, 44);
  sparks(p.x, p.y, red, 16);
  if (p.hp <= 0) {
    if (p.revives < has(16)) {
      p.revives++;
      heal(3);
      p.inv = 3;
      toast("Cuenta secundaria activada");
    } else finish(false);
  }
}
function hit(e, d, dashKill=false) {
  if (e.hp <= 0 || e.gate > 0) return;
  if(e.photo>0)d*=1.3
  if(hero!==facu)p.power = Math.min(100, p.power + d * (e.k===6?.095:.16));
  e.hp -= e.exposed>0?d*1.5:d;
  if (e.k === 6 && !e.awake && e.hp <= e.max / 2) {
    e.awake = true;
    e.gate = 0.85;
    bad = [];
    e.hp = e.max * 0.49;
    shake = 5;
    toast(run.alt?["¡Saltó el chimichurri!","¡Agua viva!","¡Horas extra!","Conexión inestable","Último intento"][run.z]:
      [
        "Se prendió la grasa",
        "Sin paradas hasta Solymar",
        "Segunda entrevista",
        "Fahrmut activó el micrófono",
        "También las cuentas asociadas",
      ][run.z],
    );
  }
  e.flash = 0.085;
  sparks(e.x, e.y, gold, 3);
  if (e.hp <= 0) {
    sparks(e.x, e.y, red, 16);
    if(e.k===3&&!e.pup&&!dashKill)splitBat(e)
    run.score += e.k === 6 ? 500 : e.pup ? 5 : 25;
    p.kills++;if(has(71))p.meal=true
    if(linked("Gaming")&&++p.gameKills%10===0)p.money++
    tone(90, 0.09, "triangle", 0.06, 280);
  }
}
function spray(n,d){
  for(let i=0;i<n;i++)bullet(shots,p,i*T/n,280,d,gold,4,1)
}
function fire(a,charge=0) {
  if(hero===facu&&shots.some(b=>b.ball))return
  p.shots++;
  if(p.manual)p.focused=(p.focused+1)%3;
  const precision=p.manual&&p.focused===0;
  p.kick=.065;
  const count=hero===1?2:1,odds=Math.min(.6,.08+.08*has(11)+p.dice)
  let crit=Math.random()<odds
  if(!crit&&has(64)&&!p.dm){
    p.dm=true;crit=!!has(38)||Math.random()<odds
  }
  const boom=has(8)&&p.shots%5===0,breaking=linked('Hodor')
  const base=[3.6,2.5,5,4.4,3.4,3.7,3.65,3.6,3.75,8][hero]*
    (1+.20*has(3))*(has(39)&&p.hp<=2?1.5:1)*(has(55)?1.18:1)*
    (p.whey>0?1.4:1)*(breaking?1.15:1)*(1+.04*p.streak)
  // La barra mide tiempo. El último tramo aporta más potencia.
  const power=charge*(.6+.4*charge)
  const damage=base*(hero===facu?.625+2.875*power:1)*(crit?2:1)*(precision?1.75:1)
  const volley={hit:false,a,crits:new Set(),remaining:count}
  const origin={x:p.x,y:p.y}
  const wide=linked('Fede C')&&p.aimTime>=1
  if(wide)p.aimTime=0
  for(let i=0;i<count;i++){
    const dir=a+(i-(count-1)/2)*.15
    const b=bullet(shots,p,dir,precision?510:385,damage,boom||precision?gold:crit?white:teal,
                 (boom||precision?4.5:3)*(wide?1.3:1),1.55)
    Object.assign(b,{crit,boom,origin,base,volley,breaking,remainingTurn:p.rgb>0&&p.manual?pi/6:0,
      through:has(7)+has(30)+(hero===5&&p.shots%4===0?2:0)+(precision?2:0)+(p.safeDash>0?1:0),
      bounce:has(6),main:true})
    if(hero===facu){
     const speed=(260+500*power)*(1+.2*has(2))*(p.solo>0?1.25:1)*(p.riposte>0?1.4:1)
     Object.assign(b,{ball:true,roll:0,altitude:0,vz:60+charge*66,elapsed:0,speed,range:135+245*power,charge,vx:speed*Math.cos(dir),vy:speed*Math.sin(dir),size:wide?8:6,life:1.3})
     p.kick=.16;p.face=Math.cos(a)<0?-1:1
    }
    if(p.quest>0)bullet(shots,{x:p.x-10*Math.sin(dir),y:p.y+10*Math.cos(dir)},dir,precision?510:385,damage*.55,ice)
  }
  p.safeDash=0;p.echoDamage=damage*.5
  if(has(67)&&!p.vented&&p.fan>=3){pushAway(100,false);p.vented=true}
  if(has(67))p.fanRest=1
  if(combo(0)&&p.shots%3===0)for(const side of [-1,1]){
    const b=bullet(shots,p,a+side*.38,310,4,"#7ceafd",7,2.8)
    Object.assign(b,{bounce:4,through:5,wave:true})
  }
  if(has(35)&&precision){
    if(combo(2))spray(10,5)
    else for(const side of [-1,1])bullet(shots,{x:p.x-side*10*Math.sin(a),y:p.y+side*10*Math.cos(a)},a,375,6,"#e099ff")
  }
  if(has(51)&&p.shots%6===0){
    for(const side of [-1,1])bullet(shots,p,a+side*.55,330,3,ice,4,1.4).seek=true
  }
  if(has(42)&&p.shots%4===0)bullet(shots,p,a,550,10,gold,5).through=5
  if(hero===facu){
    tone(125+power*85,.09+.09*power,'triangle',.045+.055*power,48)
    if(charge===1){
      shake=Math.max(shake,2)
      sparks(p.x+10*Math.cos(a),p.y+10*Math.sin(a),gold,8)
    }
  }else tone(precision?735:415, 0.056, "triangle", 0.019, 170);
}
function dashCD(){return 1.05*(1-.10*has(0))*(linked("Transporte")?.85:1)}
function dash() {
  if(state!=="play"||memoOpen)return
  if(p.dc>0){if(p.dc<.125)p.buffered=.13;return}
  let {x,y}=walk(),a=x||y?Math.atan2(y,x):aim&&!touch?angle(p,aim):p.face<0?pi:0
  p.dx=Math.cos(a);p.dy=Math.sin(a);p.buffered=0
  if(has(72)&&!r.clear)p.boots=true
  p.dash=.135*(has(32)?1.25:1);p.dc=dashCD();p.countered=false
  p.inv=Math.max(p.inv,.23)
  tone(100,.13,"triangle",.065,450)
  if(has(12)&&!r.clear)itemArea(p,73,5,gold)
}
function donutRing(){
 for(let i=0;i<8;i++){
   const icing=i%2?'#59e3ff':'#ff77c0'
   bullet(shots,p,T*i/8,235,4,icing,6,.85).donut=true
 }
}
function counter(){
 if(p.countered)return
 if(has(52))donutRing()
 if(linked("Chat"))for(const b of bad)if(dist(b,p)<60)b.muted=true
 p.countered=true;p.dc *= has(48) ? .45 : .9;p.pulse=.32;p.riposte=.85*(has(44)?2:1);p.power=Math.min(100,p.power+10)
 tone(550,.22,"triangle",.07,1200);sparks(p.x,p.y,gold,13)
 run.counters=(run.counters||0)+1
 if(run.counters===10)award(17)
 if(has(43)&&++p.enterCount%2===0&&p.shield<2)p.shield++
 let e=nearest(p)
 if(e)for(let i=-1;i<=1;i++)bullet(shots,p,angle(p,e)+i*.16,415,4+run.z,gold,4,.9)
}
function walk(){
 const v=sticks.left
 if(!v)return {x:+!!keys.d-!!keys.a,y:+!!keys.s-!!keys.w}
 const x=v.x-v.a,y=v.y-v.b,n=Math.hypot(x,y)
 if(n<=3)return {x:0,y:0}
 const scale=Math.min(1,(n-3)/19)/n
 return {x:x*scale,y:y*scale}
}
function player(dt){
 let {x,y}=walk(),l=Math.hypot(x,y),speed=140*Math.min(1.3,1+.08*has(0)+.15*has(53))*Math.min(1,l)
 p.kick=Math.max(0,p.kick-dt)
 if(hero===facu){p.power=Math.min(100,p.power+100*dt/recallDelay);p.recall=recallDelay*(1-p.power/100)}
 p.shutter=Math.max(0,p.shutter-dt)
 p.special=Math.max(0,(p.special||0)-dt)
 p.cd-=dt;p.inv-=dt;p.dc-=dt;p.pulse-=dt;p.riposte-=dt
 if(p.buffered>0){p.buffered-=dt;if(p.dc<=0)dash()}
 if(p.dash>0&&p.dash<=dt&&linked("Mautone"))p.safeDash=2
 p.dash=Math.max(0,p.dash-dt)
 let ox=p.x,oy=p.y
 if(p.dash>0){
   if(l){
     let turn=Math.atan2(p.dx*y-p.dy*x,p.dx*x+p.dy*y)
     let a=Math.atan2(p.dy,p.dx)+clamp(turn,-dt*11,dt*11)
     p.dx=Math.cos(a);p.dy=Math.sin(a)
   }
   x=p.dx;y=p.dy;l=1;speed=380+345*p.dash/.135
   sparks(p.x,p.y,teal,1)
 }
 if(l){
   slide(p,clamp(p.x+dt*speed*x/l,42,598),clamp(p.y+dt*speed*y/l,81,310),8)
   if(inHub()){
     p.x=clamp(p.x,72,543)
     if(p.y<187&&oy<187)p.x=clamp(p.x,264,370)
     p.y=Math.max(p.y,p.x>263&&p.x<371?148:187)
   }
   if(Math.abs(x)>.08)p.face=Math.sign(x)
   const moved=Math.hypot(p.x-ox,p.y-oy)
   if(!r.clear&&linked("Odella"))p.walkCharge=Math.min(200,p.walkCharge+moved)
   p.stride+=moved/13
    if (p.deal === 1) {
      p.steps += Math.hypot(p.x - ox, p.y - oy);
      if (p.steps >= 1600) {
        p.deal = 2;
        p.max++;
        heal(4);
        award(1);
        toast("¡Hamburguesa! +1 vida máxima · +4 vidas");
      }
    }
  }
  // La IA observa la marcha normal, sin seguir el salto de un dash.
  if(!p.dash&&dt>0){
    p.vx=(p.x-ox)/dt;p.vy=(p.y-oy)/dt
  }
  p.move=Math.hypot(ox-p.x,oy-p.y)>.001;
  if (r.clear) return;
  let ax = +!!keys.arrowright - !!keys.arrowleft,
    ay = +!!keys.arrowdown - !!keys.arrowup,
    v = sticks.right;
  if (v&&Math.hypot(v.x-v.a,v.y-v.b)>4) {
    ax = v.x - v.a;
    ay = v.y - v.b;
  }
  p.manual=!!(ax||ay||(held&&aim));
  let n = nearest(p),
    a =
      ax || ay
        ? Math.atan2(ay, ax)
        : held && aim
          ? angle(p, aim)
          : n
            ? angle(p, n)
            : null;
  if(a!=null&&p.sight!=null&&Math.cos(a-p.sight)>.98)p.aimTime+=dt
  else p.aimTime=0
  if(hero===facu){
    if(p.manual||v){
      prepareKick(a)
      if(p.kickAim!=null){
        chargeKick(dt)
        p.face=Math.cos(p.kickAim)<0?-1:1
      }
      p.sight=p.kickAim
      return
    }
    a=p.kickAim
    p.manual=a!=null
    p.kickAim=null
  }
  p.sight=a
  if(has(67)&&a!=null&&!r.pending)p.fan+=dt
  if (p.burst > 0 && (p.burst -= dt) <= 0) bullet(shots,p,p.ba,385,p.echoDamage,teal);
  if (a !== null && p.cd <= 0 && !r.pending && !(hero===facu&&shots.some(b=>b.ball))) {
    fire(a,hero===facu?p.charge:0);p.charge=0
    // Conservar la fracción de cuadro sobrante en las ráfagas de la M4.
    const carry=hero!==facu&&has(73)&&p.cd> -dt?p.cd:0
    p.cd = carry +
      ((p.special > 0 ? 0.42 : p.riposte>0 ? .63 : 1) * (hero === 2 ? 0.29 : 0.216)) /
      ((1+.20*has(2))*(p.solo>0?1.25:1)*(hero===facu?1:airsoftRate()));
    if (has(21)) {
      p.burst = 0.06;
      p.ba = a;
    }
  }
}
function companionX(j){
 const social=['home','shop','friend'].includes(r.kind)&&!inHub()
 const side=p.x<146?1:p.x>494?-1:social?(p.x>320?1:-1):-p.face
 return p.x+side*((inHub()?44:30)+j*(inHub()?36:24))
}
function friends(dt) {
  pets.forEach((q, j) => {
    if (q.love > 0) {
      q.love -= dt;
      if (r.clear) {
        const dx=p.x+(p.x>555?-1:1)*(inHub()?42:25)-q.x,dy=p.y+4-q.y
        const factor=Math.min(1,dt*185/Math.max(.01,Math.hypot(dx,dy)))
        travel(q,dx*factor,dy*factor,inHub()?38:22,dt,null,true)
        q.x+=dx*factor;q.y+=dy*factor
        return;
      }
    }
    let o = {
        x: r.clear ? companionX(j) : p.x-(23+j*15)*p.face,
        y: p.y + 10 + 4 * Math.sin(j * 4),
      },
      n = nearest(q);
    if (q.id === 2 && n) o = n;
    if (!n) {
      o.x = clamp(o.x, 40, 595);
      o.y = clamp(o.y, 80, 315);
    }
    let a = angle(q, o),
      v = Math.min(dt * 168, dist(q, o));
    travel(q,v*Math.cos(a),v*Math.sin(a),inHub()?38:22,dt,null,true);
    if(q.walk&&Math.abs(Math.cos(a))>.2) q.facing=Math.sign(Math.cos(a));
    q.x += v * Math.cos(a);
    q.y += v * Math.sin(a);
    q.cd -= dt;
    if (n && q.cd <= 0) {
      q.cd = [0.78, 1.6, 0.84][q.id] / Math.min(2.5,1+.75*has(18)+.5*has(40)+(hero===4?.45:0));
      if(combo(1))bad=bad.filter(b=>dist(q,b)>65);
      if (q.id === 2) {
        if (dist(q, n) < 36) {
          hit(n, 7);
          sparks(n.x, n.y, gold);
        }
      } else if (q.id === 1) {
        for (let i = -2; i <= 2; i++)
          bullet(shots, q, angle(q, n) + i * 0.16, 228, 2, "#ffbd77");
        bad = bad.filter((b) => dist(q, b) > 55);
      } else bullet(shots, q, angle(q, n), 268, 3, "#e3e6fc");
    }
  });
}
const chargeSpeed=450,chargeTime=.44
function chargeLength(e){
  const dx=Math.cos(e.a),dy=Math.sin(e.a)
  let length=chargeSpeed*chargeTime
  if(dx)length=Math.min(length,((dx>0?588:52)-e.x)/dx)
  if(dy)length=Math.min(length,((dy>0?302:89)-e.y)/dy)
  // El aviso y el movimiento usan el mismo límite, incluso en las esquinas.
  for(let i=1;i<length;i++)if(solid(e.x+i*dx,e.y+i*dy,e.size))return i-1
  return Math.max(0,length)
}
function brain(e, dt) {
  const ox=e.x,oy=e.y;
  if(e.exposed>0)e.exposed-=dt
  if (e.gate > 0) {
    e.gate -= dt;
    if (e.gate <= 0) ring(e, 9 + run.z, angle(e, p) + 0.22, 78);
    return;
  }
  e.flash-=dt;
  if (e.stun > 0) {
    e.stun -= dt;
    return;
  }
  if (e.hp <= 0) return;
  const prey=e.k!==6&&p.smoke?p.smoke:p
  let a = angle(e, prey),
    d = dist(e, prey),
    k = e.k,
    z = run.z,
    boss = k === 6,
    low = e.hp < e.max * 0.5;

  // Los tiempos de inmunidad y aturdimiento siguen en segundos reales.
  if(p.remote>0&&!boss)return
  dt*=Math.min(p.glue>0?(boss?.65:.4):1,p.remote>0?.7:1,
    p.zone&&dist(p.zone,e)<48?.8:1,p.puddle&&dist(p.puddle,e)<62?.65:1)
  e.age += dt;
  e.fire -= dt;
  advanceAttack(e,dt)
  if(boss&&e.volley>0){
    e.volley-=dt
    if(e.volley<=0){
      const count=6+z+(hard?2:0)
      ring(e,count,e.volleyAngle,132)
    }
  }
  if (e.tell > 0) {
    e.tell -= dt;
    if (e.tell <= 0){
      e.dash = e.range/chargeSpeed
      if(!e.dash)e.stun=.45
    }
  } else if (e.dash > 0) {
    const step=Math.min(dt,e.dash)*chargeSpeed
    e.dash -= dt;
    e.x += Math.cos(e.a) * step;
    e.y += Math.sin(e.a) * step;
    if(e.dash<=0){
      if(k===7&&!e.returning){e.returning=true;e.a+=pi;e.dash=e.travel/chargeSpeed}
      else if(k===7){e.returning=false;e.stun=.37}
      else if(e.shortCharge){e.stun=.78;sparks(e.x,e.y,sun)}
    }
  } else {
    let v =
        [62,39,32,83,46,35,35,76,44,48,55,39,34][k] * (hard ? 1.23 : 1.06) * (1 + z * .075),
      m = a;
    if ([1,4,5,8,10,11,12].includes(k)) m += d < 121 ? pi : d < 207 ? 1.45 : 0;
    if(k===7)m+=Math.sin(e.age*9)*1.15
    if(k===10&&d<207)m=a+1.3*Math.sign(Math.cos(e.age*2))
    if(k===9&&e.fire<.5)v*=1.8
    if (k === 3) m += 0.87 * Math.sin(e.age * 6);
    if (boss && d < 124) m += 1.4;
    if(k===0&&d<145&&e.fire<.32)v*=1.9;
    const target=steer(e,prey)
    if(target!==p)m=angle(e,target)
    else if(k===0)m+=.62*Math.sin(e.seed+e.age*3)
    if(e.pup)v*=1.18
    if(e.pup&&e.age<.3){m=e.a;v=101}
    if(e.burst>0||e.spin>0||e.lock>0)v=0
    e.x += Math.cos(m) * v * dt;
    e.y += Math.sin(m) * v * dt;
    if (e.fire <= 0 && !blocked(e,p)) {
      e.phase++;
      let j = e.phase;
      e.fire = (boss ? (low ? .58 : .82) : 1.30) * (hard ? .82 : 1)/(1+.067*z);
      // Los tiradores alternan entre tu posición actual y el punto de intercepción.
      if(prey===p&&(k===11||k===8||boss||k===4||k===1)&&j%2===0&&d>82){
        const lead=Math.min(.38,d/340)*(hard?1:.8)
        a=angle(e,{x:clamp(p.x+lead*(p.vx||0),42,598),y:clamp(p.y+lead*(p.vy||0),81,310)})
      }
      let fan = (n, s = 0.22, v = 110) => {
          for (let i = 0; i < n; i++)
            bullet(bad, e, a + (i - (n - 1) / 2) * s, v, 1, "#ff596a", 4, 6);
        },
        charge = () => {
          e.a = a;
          e.tell = e.warning = k===9?.72:k===7?.43:.53;
          e.fire = 1.8;
        };
      if(!boss)newAttack(e,a,d,charge,fan)
      // El pulso de la segunda fase se anuncia antes de liberar sus proyectiles.
      if(boss&&low&&j%2===1){
        e.volley=.58
        e.volleyAngle=a+.24
      }
      if(boss&&run.alt){
        if(z===0){ring(e,low?10:7,j*.53,115);if(j%3===0)charge()}
        if(z===1){fan(2,.65,165);fan(low?5:3,.19,85)}
        if(z===2){ring(e,4,j*pi/4,155);if(j%3===0&&r.mobs.length<4)spawn(7,320,270);if(low)fan(2)}
        if(z===3){for(let side of [-1,1])for(let n=0;n<(low?6:4);n++)
          bullet(bad,e,a+side*(.13+n*.21),95+n*14,1,red,4,5)
          if(j%4===0)charge()}
        if(z===4){ring(e,8,j*.4,146);ring(e,8,-j*.4,77);if(low)fan(3,.19,157);if(j%5===0)charge()}
      }else if (boss) {
        tone(120, 0.16, "triangle", 0.05, 80);
        if (z === 0) {
          if (j % 3) fan(low ? 7 : 5, 0.25,135);
          else ring(e, 12, j);
        }
        if (z === 1) {
          if (j % 2) charge();
          else {
            ring(e, 14, j * 0.12);
            if (low) fan(3);
          }
        }
        if (z === 2) {
          fan(5);
          if (j % 3 === 0 && r.mobs.length < 6) {
            spawn(3, 196, 95);
            spawn(1, 444, 277);
          }
        }
        if (z === 3) {
          ring(e, low ? 16 : 12, j * 0.31, 92);
          if (j % 2 === 0) ring(e, 11, -j * 0.31, 62);
        }
        if (z === 4) {
          if (j % 4 === 0) charge();
          else if (j % 4 === 1) {
            ring(e, 16, a, 88);
            fan(3, 0.22, 143);
          } else {
            fan(7, 0.21, 128);
            if (low) ring(e, 12, j * 0.4);
          }
        }
      }
    }
  }
  const nx=clamp(e.x,52,588),ny=clamp(e.y,89,302)
  e.x=ox;e.y=oy
  if(slide(e,nx,ny,e.size)&&e.dash>0){e.dash=0;e.stun=.55;sparks(e.x,e.y,sun)}
  if(e.tell>0&&e.range==null){
    e.range=chargeLength(e)
    if(e.k===7){e.range=Math.min(e.range,148);e.travel=e.range;e.returning=false}
    e.shortCharge=e.range<chargeSpeed*chargeTime
  }
  if(e.tell<=0)e.range=null
  if(p.dash>0&&dist(e,p)<e.size+9&&!p.countered){hit(e,7+run.z,true);counter()}
  if (dist(e, p) < e.size + 6) hurt();
}
function orbit(i) {
  let a = t * 3 + (T * i) / has(14);
  return { x: p.x + 37 * Math.cos(a), y: p.y + 37 * Math.sin(a) };
}
function yarnBall(i){
  const a=T*i/3-p.yarn*4
  return {x:p.x+31*Math.cos(a),y:p.y+31*Math.sin(a)}
}
function endBullet(b){
  if(b.main&&--b.volley.remaining===0&&!b.volley.hit)p.streak=p.chain=0
}
function projectiles(dt) {
  bad = bad.filter((b) => {
    if(b.muted)return false
    moveHostile(b,dt)
    b.life -= dt;
    if(solid(b.x,b.y,b.size))return false;
    if(p.yarn>0)for(let j=0;j<3;j++)if(dist(b,yarnBall(j))<9+b.size){
      sparks(b.x,b.y,ice,5)
      return false
    }
    for (let i = 0; i < has(14); i++) if (dist(b, orbit(i)) < 10) return false;
    if (dist(b, p) < (p.dash > 0 ? 16 : 10)) {
      if(has(50)&&!r.soaked&&p.inv<=0&&p.dash<=0){
        r.soaked=true
        p.inv=.35
        sparks(p.x,p.y,gold,14)
        if(combo(3)){
          donutRing()
          toast("Doble abrigo · ¡Van 8 donas!")
        }else toast("La bata absorbió el tiro")
        return false
      }
      if (p.dash > 0) counter();
      if(p.dash<=0&&p.inv<=0&&(p.guard||p.ball)){
        if(p.guard)p.guard=false;else p.ball=false
        sparks(p.x,p.y,ice);return false
      }
      hurt();
      return false;
    }
    return b.life > 0 && b.x > 28 && b.x < 612 && b.y > 60 && b.y < 329;
  });
  if(linked("Chat"))bad=bad.filter(b=>!b.muted)
  const slices=shots.some(b=>b.ball)?Math.ceil(dt/.008)||1:1
  for(let i=0;i<slices;i++)moveFriendly(dt/slices)
}
function moveFriendly(dt){
  let old = shots;
  shots = [];
  for (let b of old) {
    if(b.ball&&!moveKick(b,dt))continue
    if(b.wallPass){
     if(dist(p,b)<10)continue
     b.vx=460*Math.cos(angle(b,p));b.vy=460*Math.sin(angle(b,p))
    }
    if(!b.back&&b.main&&(b.breaking?dist(b.origin,b)>=48:b.remainingTurn>0))guide(b,dt)
    if (b.seek) {
      let q = nearest(b);
      if (q) {
        let a = angle(b, q),
          f = Math.min(1, dt * 10);
        b.vx += (385 * Math.cos(a) - b.vx) * f;
        b.vy += (385 * Math.sin(a) - b.vy) * f;
      }
    }
    const bx=b.x,by=b.y;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
    if(b.ball&&!b.back&&b.bounce>0&&(solid(b.x,b.y,b.size)||b.x<28||b.x>612||b.y<58||b.y>330))b.ricochet=true
    if(!b.back&&solid(b.x,b.y,b.size)){
      if(b.ball&&b.bounce<=0){b.x=bx;b.y=by;returnKick(b);shots.push(b);continue}
      if(b.bounce--<=0){sparks(b.x,b.y,b.c,2);endBullet(b);continue}
      if(solid(b.x,by,b.size))b.vx*=-1;else b.vy*=-1
      b.x=bx;b.y=by
    }
    if (!b.back&&(b.x < 28 || b.x > 612 || b.y < 58 || b.y > 330)) {
      if(b.ball&&b.bounce<=0){b.x=bx;b.y=by;returnKick(b);shots.push(b);continue}
      if (b.bounce-- <= 0){endBullet(b);continue}
      if (b.x < 28 || b.x > 612) b.vx *= -1;
      if (b.y < 58 || b.y > 330) b.vy *= -1;
      b.x=bx;b.y=by;
    }
    for (let e of r.mobs || [])
      if (!b.high && e.hp > 0 && !b.touched.has(e) && dist(b, e) < b.size + e.size) {
        b.touched.add(e);
        const distance=b.main?dist(b.origin,e):0
        const valid=!(e.gate>0)
        const boost=valid&&b.main?(p.meal?1.3:1)*(p.boots?1.25:1):1
        if(valid&&b.main)p.meal=p.boots=false
        const d=boost*rangedDamage(e,b)*(b.main&&has(37)&&distance>175?1.4:1)*
          (b.main&&has(23)&&distance<94?1.45:1)*(b.main&&has(69)&&e.hp>e.max/2?1.25:1)
        hit(e,d)
        if(valid&&b.main)mainImpact(b,e,d,e.hp<=0)
        if(b.ball){
          if(!b.back&&b.through--<=0&&!b.turnAt)b.turnAt=b.elapsed+(e.size+b.size)/b.speed
          continue
        }
        if (b.through-- <= 0) {
          b.life = 0;
          break;
        }
      }
    if (b.life > 0)shots.push(b)
    else endBullet(b)
  }
}
function clearRoom() {
  p.kickAim=null;p.charge=0;finishItems();p.yarn=p.glue=0
  r.clear = true;
  r.traps=[]
  bad = [];
  shots = [];
  run.score += 100;
  p.money += 3 + has(13) * 2;
  award(0);
  tone(440, 0.35, "triangle", 0.08, 880);
  if (r.kind === "boss") {
    if(run.z===3)award(10)
    db.bosses=(db.bosses||0)|(1<<(run.z+(run.alt?5:0)))
    if(db.bosses===1023)award(18)
    if (!r.hit) award(2);
    if (!run.floorHit) award(7);
    db.memories |= 1 << run.z;
    r.paid = true;
    toast("¡Jefe derrotado! · Cruzá el portal");
  } else if (r.kind === "trial") {
    r.paid = true;

    run.trials=(run.trials||0)+1
    if(run.trials===3)award(12)
    draft("trial");
  } else if (Math.random() < (hard?.10:.20)) heal(1);
  if (state === "play") checkpoint();
}
function update(dt) {
  if (state !== "play" || memoOpen) return;
  run.time += dt;itemTick(dt)
  shake = Math.max(0, shake - dt * 15);
  if(p.glue>0)p.glue-=dt
  if(p.yarn>0)p.yarn-=dt
  const fromX=p.x,fromY=p.y
  player(dt);
  travel(p,p.x-fromX,p.y-fromY,actorHeight()*(p.whey>0?1.3:1),dt,
    !r.clear&&p.sight!=null&&(p.manual||hero!==facu)?p.sight:null)
  p.idleAge=(!p.walk&&!p.dash&&r.clear)?(p.idleAge||0)+dt:0
  updateColo(dt,hero===5&&r.clear&&!p.move&&!p.dash&&!held&&!sticks.right&&(!speaker()||r.paid))
  friends(dt);
  fx = fx.filter((q) => {
    if (q.vx !== undefined) {
      q.x += dt * q.vx;
      q.y += dt * q.vy;
    }
    return (q.life -= dt) > 0;
  });
  if (!r.clear) {
    hazard(dt);
    updateTraps(dt);
    if (state !== "play" || memoOpen) return;
    if (r.pending && (r.delay -= dt) <= 0) wave();
    for (let e of r.mobs){if(e.photo>0)e.photo-=dt;brain(e,dt)}
    projectiles(dt);
    if (state !== "play" || memoOpen) return;
    r.mobs = r.mobs.filter((e) => e.hp > 0);
    if (!r.pending && !r.mobs.length) {
      p.kickAim=null;p.charge=0
      if(linked("Belén")&&!p.waveHit)p.ball=true
      if (r.wave < (r.kind === "trial" ? 3 : r.kind === "fight" ? 2 : 1)) {
        r.pending = true;
        r.delay = .58;
        toast("Oleada " + (r.wave + 1) + " / " + (r.kind === "trial" ? 3 : 2));
      } else clearRoom();
    }
  } else {
    if (inHub()) {
      if (p.y <= 153 && p.x > 263 && p.x < 371) {
        let i = r.links.findIndex((j) => j >= 0);
        enter(r.links[i], i);
      }
      return;
    }
    for (let i = 0; i < 4; i++) {
      let [x, y] = gates[i];
      if (
        r.links[i] >= 0 &&
        Math.abs(x - p.x) < (i % 2 ? 31 : 15) &&
        Math.abs(y - p.y) < (i % 2 ? 25 : 30)
      ) {
        enter(r.links[i], i);
        return;
      }
    }
    if (r.kind === "boss") {
      if (dist(p, { x: 320, y: 184 }) > 34) r.portal = true;
      if (r.portal && dist(p, { x: 320, y: 184 }) < 26) nextFloor();
    }
  }
}

function special() {
  if(state!=="play"||r.clear||memoOpen)return
  if(hero===facu){
    const b=shots.find(q=>q.ball)
    if(!b||p.power<100)return
    if(!b.loose)endBullet(b)
    shots=shots.filter(q=>q!==b)
    p.recall=recallDelay;p.cd=0;p.kick=0
    sparks(b.x,b.y,gold,5);sparks(p.x,p.y,ice,6);tone(660,.1,'triangle',.04,950)
  }else if(p.power<100||r.pending)return
  p.power=0;p.powered=true
  if(linked('Fahrmut'))pushAway(85,true)
  if(has(61)&&p.fernet){p.fernet=false;p.puddle={x:p.x,y:p.y,life:4}}
  if(hero===facu)return
  if(hero===andy){
    p.glue=5
    toast("Pegamento industrial · Enemigos más lentos durante 5 s")
  }
  if(hero===belen){
    p.yarn=6
    toast("Crochet · Three yarn balls block shots for 6 seconds")
  }
  if(hero===photographer){
    p.shutter=.32
    for(const e of r.mobs){
      e.exposed=3.5
      e.stun=Math.max(e.stun||0,e.k===6?.55:1.35)
    }
    tone(1400,.065,"square",.025,220)
    toast("FLASH · +50% de daño a los marcados por 3,5 s")
  }
  if(hero===3){
    for(const e of r.mobs)if(dist(p,e)<150)hit(e,45)
    spray(16,7);toast("¡CARAJO! · Grito a corta distancia")
  }
  if(hero===4){
    p.shield+=2;for(const q of pets)q.cd=0
    toast("DISCORD · Dos escudos y ataque felino")
  }
  if(hero===5){
    for(let j=0;j<12;j++){
      const b=bullet(shots,p,T*j/12,345,9,gold,5,3)
      b.bounce=4;b.through=3
    }
    toast("COMBO · Doce tiros que rebotan")
  }
  bad = [];
  sparks(p.x, p.y, teal, 30);
  shake = 4;
  tone(110, 0.5, "sawtooth", 0.035, 660);
  if (hero === 0) {
    p.special = 3;
    toast("FLAMEO · 3 segundos de furia");
  }
  if (hero === 1) {
    for (let e of r.mobs) {
      hit(e, 12);
      e.stun = 2;
    }
    toast("¡AFUERA! · Ministerio del Lag eliminado");
  }
  if (hero === 2) {
    p.inv = 4;
    toast("DUELO · Intocable durante 4 segundos");
  }
}
function hazard(dt) {
  if ((!run.z&&!hard&&r.kind!=="boss") || (r.pending&&!r.hazard)) return;
  r.timer -= dt;
  if (r.timer <= 0) {
    r.timer = 4.25-run.z*.33-(hard?.45:0);
    r.strikes=(r.strikes||0)+1
    const vertical=(run.z+r.strikes)%2===1
    const cross=(run.z>=2||hard)&&(r.strikes%2===0||r.kind==='boss')
    const warning=cross?1.15:1.04
    r.hazard = { x:p.x,y:p.y,vertical,cross,warning,delay:warning };
  }
  const h=r.hazard
  if(!h)return
  h.delay-=dt
  const dx=Math.abs(h.x-p.x),dy=Math.abs(h.y-p.y)
  if(h.delay<=0&&(h.cross?Math.min(dx,dy):h.vertical?dx:dy)<16)hurt()
  if(h.delay<-.23)r.hazard=null
}
