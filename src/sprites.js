// Miniaturas sobre una cuadrícula de 32 unidades. Contorno oscuro y luz arriba a la izquierda.
function miniature(x,y,s,f,paint){
 g.save();g.translate(x,y);g.scale(f*s/32,s/32);g.translate(-16,-16)
 g.lineJoin='round';g.lineCap='round'
 function enamel(c,x,y,w,h){
   const fill=g.createLinearGradient(x,y,x+w*.3,y+h)
   for(const [offset,value] of [[0,cream],[.12,c],[.52,c],[.94,wine],[1,c]])fill.addColorStop(offset,value)
   return fill
 }
 const box=(x,y,w,h,c)=>{plate(x,y,w,h,enamel(c,x,y,w,h),'#0a0516',Math.min(2,h/3));rect(x+1,y+1,w-2,1,'#fff5bdab');rect(x+1,y+h-3,w-2,2,'#21072c66')}
 const orb=(x,y,r,c)=>{dot(x,y,r+1,ink);dot(x,y,r,enamel(c,x-r,y-r,r*2,r*2));dot(x-r*.33,y-r*.45,r*.24,'#fff9dcad');g.beginPath();g.arc(x,y,r*.82,.28,2.3);g.strokeStyle='#26072366';g.lineWidth=r*.32;g.stroke()}
 const stroke=(x,y,u,v,c,w=2)=>{line(x,y,u,v,ink,w+2);line(x,y,u,v,c,w)}
 paint(box,orb,stroke)
 g.restore()
}
function extraIcon(i,x,y,s){
 miniature(x,y,s,1,(B,O,L)=>{
 const rust='#c25837',blue='#597ce8',violet='#a354dd',mint='#58d890',steel='#abbddd'
 switch(i){
 case 24:L(15,17,24,3,steel);O(14,20,9,rust);B(5,11,18,5,gold);rect(8,12,12,2,'#568c32');break
 case 25:O(16,15,13,red);B(11,12,19,9,night);line(14,14,25,14,ice,2);B(18,22,12,6,rust);break
 case 26:O(16,15,12,sun);B(3,22,26,6,sun);B(2,17,28,6,rust);B(3,14,26,4,gold);B(2,11,28,4,mint);for(let x of [10,16,20])dot(x,7,1,white);break
 case 27:B(2,6,28,20,violet);B(5,9,22,12,white);for(let x of [10,22])O(x,15,4,edge);B(9,22,14,4,ink);break
 case 28:L(6,28,19,3,rust,3);L(10,29,27,6,gold,3);break
 case 29:for(let [a,b] of [[11,11],[21,12],[15,22]]){O(a,b,7,sun);for(let j=-2;j<4;j+=3)line(a+j-2,b-3,a+j+1,b+2,rust,2)}break
 case 30:B(9,2,14,28,edge);dot(14,7,2,red);O(16,15,4,blue);for(let x of [13,19])for(let y of [22,25])rect(x-1,y,3,1,white);break
 case 31:B(6,3,20,26,blue);B(8,5,16,19,ink);dot(16,14,6,ice);line(12,17,20,11,night,2);dot(16,27,1,cream);break
 case 32:B(17,4,9,11,rust);B(5,6,7,5,gold);B(4,10,24,19,red);L(10,15,22,24,white);L(10,24,22,15,white);break
 case 33:L(8,26,20,13,steel,6);O(21,11,8,violet);for(let j of [8,11,14])line(16,j,26,j,night);dot(10,23,1,ice);break
 case 34:B(2,8,28,16,sun);for(let y=9;y<23;y+=4)rect(21,y,1,2,ink);poly([[9,11],[17,16],[9,21]],rust);for(let x of [2,30])dot(x,16,3,night);break
 case 35:B(5,4,21,26,cream);B(7,2,21,25,violet);rect(9,4,2,21,night);O(19,16,6,gold);poly([[13,14],[15,7],[19,10],[25,7],[24,15]],ink);dot(21,16,1,ink);break
 case 36:B(3,3,26,26,blue);B(10,3,14,10,steel);rect(18,5,4,6,ink);B(7,16,18,13,white);for(let y of [20,23])line(10,y,22,y,edge);break
 case 37:B(8,2,16,28,red);B(10,5,12,19,teal);poly([[13,5],[18,13],[13,15],[21,23],[16,15],[21,13]],night);dot(16,27,1,cream);break
 case 38:for(let [x,y,c] of [[3,4,white],[13,13,red]]){B(x,y,16,16,c);for(let j of [4,8,12])dot(x+j,y+j,1.6,night)}break
 case 39:glow(16,16,16,red);poly([[3,13],[3,8],[8,4],[13,4],[16,8],[20,4],[25,4],[29,8],[29,14],[16,28]],'#b02972','#ff819d',2);line(8,13,22,13,white,2);line(15,9,15,19,white,2);break
 case 40:B(3,9,26,17,blue);B(3,6,26,6,steel);O(16,8,2,ink);dot(15,18,5,gold);poly([[18,18],[24,14],[24,22]],gold);dot(13,17,1,night);break
 case 41:for(let x of [7,25])O(x,23,5,edge);L(23,22,19,6,steel);L(16,6,22,6,white);B(3,13,12,8,red);L(10,21,20,21,red,3);O(22,10,3,gold);break
 case 42:O(11,13,6,blue);O(18,10,8,steel);B(3,12,26,7,blue);poly([[16,14],[10,23],[16,22],[13,31],[23,19],[18,19],[21,14]],gold,rust);break
 case 43:B(2,7,28,19,violet);B(4,6,24,16,blue);line(22,10,22,16,white,2);line(22,16,10,16,white,2);poly([[13,11],[7,16],[13,20]],white);break
 case 44:B(10,1,12,30,rust);O(16,16,11,sun);O(16,16,8,white);line(16,16,16,10,edge,2);line(16,16,21,18,red,2);break
 case 45:O(16,19,11,rust);B(6,9,20,5,gold);for(let x of [13,19])O(x,7,3,gold);O(16,21,5,sun);rect(15,18,2,6,white);break
 case 46:for(let j of [13,9,5]){g.beginPath();g.arc(16,22,j*1.35,-2.34,-.8);g.strokeStyle=ice;g.lineWidth=3;g.stroke()}O(16,25,3,gold);break
 case 47:B(4,22,24,7,red);B(6,17,20,6,gold);B(12,8,8,11,rust);O(16,8,6,red);break
 }
 })
}
function extraMonster(boss,k,x,y,s,f){
 miniature(x,y,s,f,(B,O,L)=>{
 const fire='#f54829',metal='#7f86c3',plum='#962fa6',sea='#20bbc7'
 const eyes=(y,c=gold)=>{
  for(let d of [-1,1]){
   poly([[16+9*d,y-3],[16+d,y],[16+3*d,y+3],[16+7*d,y+2]],c,ink,1)
   dot(16+d*5,y,1,white)
  }
 }
 const sides=fn=>{for(let d of [-1,1])fn(d)}
 if(boss){
   // Resplandor en dos capas detrás de cada silueta.
   const aura=[sun,ice,gold,'#c580ff',red][k-6]
   glow(16,16,16,aura+'88')
   for(let i=0;i<12;i++){
      const a=i*T/12+t*.33
      dot(16+14*Math.cos(a),16+14*Math.sin(a),i%2?.28:.5,aura)
   }
 }
 if(boss)switch(k){
 case 6: // Chori con tenedores y brasas
   sides(d=>{L(16+6*d,20,16+13*d,9,metal);for(let j of [-2,0,2])L(16+13*d+j,10,16+13*d+j,5,cream,1)})
   poly([[7,18],[5,6],[11,9],[14,1],[20,8],[25,4],[24,21]],sun,fire,2)
   O(16,19,11,sun);B(5,11,22,15,fire);eyes(16)
   for(let j=0;j<3;j++)line(10+j*4,23,13+j*4,20,'#591534',2)
   break
 case 7:
   for(let j=-2;j<=2;j++){
     let x=16+j*4,u=x+3*Math.sin(t*5+j)
     L(x,16,u,23,plum,3);L(u,23,x,28-Math.abs(j),ice)
   }
   O(16,13,11,sea);B(2,13,28,7,plum);eyes(14,ice)
   for(let j of [-1,0,1])dot(16+j*4,7,1.4,cream)
   break
 case 8:
   sides(d=>{O(16+d*10,6,5,fire);L(16+6*d,22,16+11*d,29,metal,4)})
   O(16,16,13,sun);O(16,16,10,wine)
   for(let j=0;j<12;j++)dot(16+9*Math.cos(j*pi/6),16+9*Math.sin(j*pi/6),.8,white)
   L(16,16,16+8*Math.cos(t*3),16+8*Math.sin(t*3),red);eyes(15)
   break
 case 9:
   sides(d=>{L(16+d*10,18,16+d*13,4,metal,3);O(16+d*13,4,2,ice)
     for(let j of [0,4])L(16+d*(6+j),23,16+d*(8+j),28,plum)})
   for(let i of [0,4,8])L(16-i,4+i,16+i,4+i,ice)
   B(2,13,28,12,plum);eyes(17,teal)
   for(let j=0;j<5;j++)rect(10+j*3,22,2,1,j%2?red:ice)
   break
 case 10:
   sides(d=>{for(let i=0;i<3;i++)poly([[16+d*7,13+i*3],[16+d*16,4+i*6],[16+d*13,16+i*5],[16+d*6,22]],plum,gold,.7)})
   O(16,10,9,gold);O(16,10,5,night);B(6,11,20,18,'#a02046')
   for(const d of [-1,1]){
     for(let j=0;j<3;j++)line(16+9*d,16+j*3,16+13*d,13+j*4,sun,.55)
     for(let j of [13,26])dot(16+8*d,j,.8,gold)
     line(16+7*d,20,16+4*d,26,'#ff709c',.7)
   }
   eyes(16)
   O(16,22,2,gold);rect(15,22,2,5,gold)
   break
 }else{
   switch(k){
    case 7:sides(d=>O(16+10*d,10,5,teal));poly([[10,16],[22,16],[16,31]],sun,ink);O(16,15,9,sun);break
    case 8:for(let i of [7,25])O(i,20,6,metal);B(5,6,22,14,plum);break
    case 9:sides(d=>L(16+7*d,17,16+13*d,4,gold,5));O(16,17,11,fire);B(9,20,14,6,metal);break
    case 10:L(16,2,16,27,gold,4);O(16,18,10,sea);break
    case 11:poly([[1,25],[16,2],[31,25]],plum,ink);O(16,15,8,red);O(16,15,4,gold);dot(16,15,2,ink);return
    case 12:for(let j=0;j<6;j++)L(16,16,16+13*Math.cos(j*pi/3+t),16+13*Math.sin(j*pi/3+t),metal,4);O(16,16,9,plum);break
   }
   eyes(15)
 }
 })
}

// Piezas de inventario, también usadas por los botones táctiles.
function lootIcon(i,x,y,s){
 miniature(x,y,s,1,(B,O,L)=>{
  const steel='#b8c7e5',blue='#5078d8',rust='#ad503e',mint='#62e2be',violet='#a369e7'
  const text=(str,x,y,h,c)=>head(str,x,y,h,c,'center',26)
  switch(i){
   case 73:{
    // Silueta diagonal con punta naranja de airsoft y cargador curvo.
    g.translate(16,16);g.rotate(-.59);g.translate(-16,-14)
    B(-1,11,8,3,steel)
    poly([[-1,10],[5,10],[5,14],[0,18],[-1,18]],'#53637b',ink,1.5)
    L(9,15,7,20,rust,2.5)
    L(11,16,15,16,steel,1)
    L(16,15,17,19,blue,3);L(17,19,19,22,blue,3)
    B(6,9,13,6,'#586481');B(10,6,6,3,steel)
    B(19,10,8,4,steel)
    for(let j=20;j<27;j+=2)rect(j,11,1,2,ink)
    B(26,11,6,2,'#59647b');B(30,10,3,4,'#ff772d')
    rect(8,11,4,1,mint);rect(25,8,1,3,ink)
    break
   }
   case 13:
    B(2,4,28,21,steel);B(4,6,24,15,night);L(16,25,16,29,steel,3);L(9,29,23,29,steel,2)
    text('PS6',16,14,10,ice);break
   case 33:
    poly([[2,4],[30,4],[30,23],[16,23],[7,30],[8,23],[2,23]],'#293251',ink,2)
    line(4,6,28,6,ice,1);text('/all',16,14,12,gold);break
   case 55:
    B(5,6,22,24,blue);B(4,2,24,6,ink);B(5,11,22,13,cream)
    text('CREA',16,17,8,night);for(let j=7;j<27;j+=3)rect(j,4,1,3,dim);break
   case 56:
    for(let j=0;j<3;j++){
     for(let k=0;k<4;k++)O(6+6*k+j,7+7*j,4,cream)
     B(2+j,9+7*j,26,6,'#bc9067')
     for(let k=0;k<4;k++)rect(4+j+6*k,11+7*j,3,2,'#79503d')
    }break
   case 57:
    B(2,7,18,23,rust);B(10,3,19,25,cream);B(12,5,15,20,'#d89049')
    poly([[13,10],[17,12],[20,7],[22,12],[26,10],[24,17],[15,17]],gold,ink,1)
    text('+1',20,21,7,night);break
   case 58:
    L(9,26,23,4,steel,3);L(17,4,27,10,gold,2)
    for(let j=0;j<4;j++)L(11+2*j,19-3*j,16+2*j,21-3*j,rust,1)
    L(6,29,27,24,rust,3);L(5,24,23,29,'#784936',3)
    for(let j=0;j<3;j++)O(7+6*j,23-j%2*2,3,sun);break
   case 59:
    poly([[3,1],[29,1],[27,15],[29,31],[4,31],[5,16]],'#201e29',ink,2)
    line(4,4,28,4,dim,1);text('PIPAS',16,11,10,'#ffdf19');text('GIGANTES',16,17,4.6,gold)
    for(let j=0;j<4;j++){L(6+j*5,23,10+j*5,28,dim,2);line(6+j*5,22,10+j*5,27,cream,.7)}break
   case 60:
    L(16,20,30,8,blue,4);B(2,13,19,15,blue);O(11,13,8,cream);B(2,14,19,5,ice)
    for(let j=0;j<3;j++)dot(22+j*3,25-j%2*4,1,cream);break
   case 61:
    poly([[4,4],[28,4],[24,30],[8,30]],'#798aa5',ink,2)
    poly([[7,13],[25,13],[22,28],[10,28]],'#522534')
    L(15,19,23,2,mint,1.5);B(4,4,24,4,steel)
    for(let [a,b] of [[10,14],[17,16]])B(a,b,6,6,'#c2e8f7')
    line(7,9,10,25,cream,1);break
   case 62:
    for(const sign of [-1,1]){
     const u=16+sign*8
     poly([[u-4,10],[u+sign*2,1],[u+4,10]],steel,ink,1.5)
     O(u,26,5,white)
    }
    B(9,19,14,11,blue);B(11,19,10,6,cream)
    O(16,13,11,steel);B(6,9,20,12,'#ffdec3')
    for(const u of [10,16,22])poly([[u-3,7],[u,4],[u+3,7],[u,10]],gold,ink,1)
    for(const u of [11,21]){B(u-2,12,4,5,violet);line(u-3,12,u+2,12,ink,1.5)}
    O(16,22,2,red);break
   case 63:
    L(9,12,5,25,night,7);L(23,12,27,25,night,7);B(3,7,26,13,'#453760')
    for(const u of [10,21]){O(u,18,4,mint);dot(u,18,2,ink)}
    line(6,11,12,11,white,2);line(9,8,9,14,white,2)
    for(const u of [21,25])dot(u,11,1.5,red);break
   case 64:
    B(5,4,22,24,'#fcd696');B(2,2,28,5,cream);B(2,25,28,5,cream)
    text('DM',16,14,11,night);line(8,21,19,21,rust,1);O(23,23,5,red);text('20',23,23,5,white);break
   case 65:
    poly([[16,1],[29,8],[29,23],[16,31],[3,23],[3,8]],'#ee8c2b',ink,2)
    B(7,7,18,17,night);text('N+',16,15,12,cream);line(11,25,21,25,gold,2);break
   case 66:
    for(let j=0;j<5;j++)dot(20+3*Math.sin(j*2),12-j*2,2+j/3,'#cab3faad')
    L(5,27,25,14,cream,5);L(5,27,11,23,'#cca376',5);O(25,14,3,red);dot(25,13,1.7,gold);break
   case 67:
    for(const v of [17,10])poly([[6,v],[30,v],[26,v+8],[2,v+8]],'#46405b',ink,2)
    poly([[6,9],[11,5],[30,5],[29,9]],'#77728c',ink,1)
    line(6,17,24,17,ice,1);line(15,6,12,15,night,1);text('4',21,11,7,cream);break
   case 68:
    B(9,4,13,8,night);B(2,8,28,18,'#4d4864');B(3,10,6,14,ink)
    O(17,17,10,steel);O(17,17,8,night);O(17,17,5,blue);dot(15,15,2,ice);rect(24,10,4,2,cream);break
   case 69:
    poly([[2,10],[10,5],[25,6],[30,15],[24,25],[11,27],[3,22]],'#ffba87',ink,2)
    poly([[4,11],[12,7],[24,8],[28,15],[22,23],[10,24],[5,21]],'#cf5747')
    for(let u=7;u<20;u+=5)line(u,11,u+5,21,'#722939',2)
    line(11,8,22,9,cream,1);break
   case 71:
    poly([[2,18],[5,9],[14,5],[22,8],[30,22],[24,28],[8,26]],'#ffc073',ink,2)
    for(let u=7;u<=19;u+=4)L(u,12,u+5,21,rust,1.5)
    L(18,10,25,5,mint,1);L(21,5,23,11,mint,1);break
   case 72:
    for(let j of [1,8]){
     B(j,6+j,10,12,blue);B(j,13+j,22,7,mint)
     for(let a=2;a<21;a+=6)rect(j+a,20+j,3,2,cream)
     for(let a=7;a<14;a+=3)line(j+a,j+12,j+a+2,j+16,white,1)
    }break
   case 70:
    O(16,15,12,'#ec9643');B(3,21,26,6,sun);B(1,17,30,6,'#92452f')
    poly([[2,15],[29,14],[23,21],[15,18],[8,21]],gold,ink,1)
    B(2,12,28,5,rust);B(3,9,26,5,sun)
    for(let j=0;j<4;j++)dot(10+4*j,7+j%2,1,cream);break
  }
 })
}
