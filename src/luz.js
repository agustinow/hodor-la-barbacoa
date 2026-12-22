g.scale(2.5, 2.5);
function texture(name) {
  let a = new Image();
  a.src = name;
  return a;
}
const salon = texture("barbacoa.png"),
  jedi = texture("hodor.png"),
  crew = texture("gatos.png");
function inHub() {
  return run?.z === 0 && r?.kind === "home";
}
function nocturna() {
  if (!salon.naturalWidth) return false;
  g.drawImage(salon, 0, 0, 640, 360);
  g.save();
  g.globalCompositeOperation = "lighter";
  glow(
    74,
    115,
    63,
    "rgba(255,87,10," +
      (0.11 + 0.055 * Math.sin(t * 9) + 0.023 * Math.sin(23 * t)) +
      ")",
  );
  glow(
    488,
    103,
    65,
    "rgba(27,130,241," + (0.09 + 0.035 * Math.sin(t * 3)) + ")",
  );
  for (let i = 0; i < 16; i++) {
    let b = (t * 0.41 + i * 0.39) % 1;
    rect(
      52 + ((i * 13) % 43) + 3 * Math.sin(b * 7 + i),
      119 - b * 45,
      1,
      1.3,
      "rgba(255,168,46," + (1 - b) + ")",
    );
  }
  g.restore();
  return true;
}
// Fracción de altura que ocupa la cabeza, desde el pelo hasta el mentón.
// La marcha y las poses originales tienen encuadres distintos.
const idleHead=[.30,.19,.17,.26,.20,.21,.25,.24,.26,.20]
const walkingHead=[.316,.20,.18,.26,.208,.21,.25,.232,.26,.207]
function drawFigure(a,u,v,w,l,anchor,h,head){
 const target=.207
 const scale=h/l
 if(!head||Math.abs(head-target)<.008){
   g.drawImage(a,u,v,w,l,-anchor*scale,-h,w*scale,h);return
 }
 // Anclar los pies y ajustar la escala de forma uniforme hasta el cuello.
 // La transición termina en los hombros.
 const neck=head*l, shoulder=neck+l*.08
 const ratio=target/head, body=(1-target)/(1-head)
 function band(start,end,width){
   const y=start===0?0:h*target+(start-neck)*scale*body
   const bottom=end===l?h:h*target+(end-neck)*scale*body
   g.drawImage(a,u,v+start,w,end-start,-anchor*scale*width,y-h,w*scale*width,bottom-y)
 }
 band(0,neck,ratio)
 for(let n=0;n<4;n++)band(neck+l*.02*n,neck+l*.02*(n+1),ratio+(1-ratio)*(n+.5)/4)
 band(shoulder,l,1)
}
function layer(a, bounds, h, x, y, face, id) {
  let [u, v, w, l] = bounds;
  g.save();
  g.translate(x, y);
  g.scale(face, 1);
  drawFigure(a,u,v,w,l,w/2,h,idleHead[id]);
  g.restore();
}
function hod(x, y, h, f, move) {
  shadow(x, y, h * 0.19);
  let j = move ? [1, 2, 3, 0][Math.floor((state==='heroes'?casa.steps:p.stride)||0) % 4] : 0;
  layer(
    jedi,
    [
      [100, 12, 335, 698],
      [610, 12, 386, 698],
      [1177, 12, 359, 698],
      [1660, 12, 441, 698],
    ][j],
    h,
    x,
    y + (move ? j % 2 : 0),
    f,0,
  );
}
const banda=texture("banda.png");
const poses=[
 [[71,3,234,480],[477,3,260,480],[836,3,398,480]],
 [[54,832,224,410],[331,878,512,332],[866,854,362,381]],
 [[40,489,262,333],[389,502,448,305],[844,511,409,302]]
];
function kitty(x, y, id, h, f, pose=0) {
  if(id===1||id===2){
    shadow(x,y,h*(pose?.48:.31));
    let size=h*[[1,.77,.90],[1,.87,.79]][id-1][pose];
    layer(banda,poses[id][pose],size,x,y,pose===2&&id===1?-f:f);
    return;
  }
  shadow(x, y, h * 0.35);
  layer(crew, [id * 724 + 120, 50, 535, 590], h, x, y, f);
}
