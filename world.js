// Mapas 2,5D: caminos transitables (coordenadas de la imagen)
const MAPS={
 forest:{img:"forest.webp",r:25,paths:["200,650 330,645 460,628 590,612 655,578 705,545 760,528","330,645 390,590 390,500 425,465 465,430 482,395 480,310 470,250 466,215 466,160","385,178 548,178","115,238 150,258 240,268 330,268 470,250 600,266 690,240 755,195 798,165","760,528 800,495 802,440 812,390 815,335 790,295 740,268 690,240","760,528 850,500 905,500 960,470 995,440 1040,400 1100,388 1150,370 1190,320 1205,275 1228,232","995,440 940,425 870,440 802,440","905,500 940,570 1000,630 1100,662 1200,645"]},
 arena:{img:"arena.webp",r:36,paths:["672,735 672,590 672,470 672,400","510,330 835,330","560,270 785,270","560,390 785,390","672,240 672,400","672,610 450,575 320,500 270,390","672,610 895,575 1025,500 1075,390"]}};
for(const m of Object.values(MAPS)){m.image=new Image();m.image.src=m.img;m.seg=m.paths.flatMap(p=>{const q=p.split(" ").map(s=>s.split(",").map(Number));return q.slice(1).map((b,i)=>[q[i],b]);});}
const HOME={map:"forest",x:300,y:645};
const SPOTS=[["chest",115,235],["chest",1226,232],["b",150,260],["b",372,268],["b",598,266],["b",850,500],["b",1105,388],["b",200,650],["altar",798,165]];
state.w=state.w||{...HOME};state.found=state.found||{};
function walkable(m,x,y){
 return m.seg.some(([[ax,ay],[bx,by]])=>{const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));return Math.hypot(x-ax-t*dx,y-ay-t*dy)<=m.r;});
}
const cv=$("map");let vw=440,vh=525;
function size(){const a=(window.innerWidth||400)/(window.innerHeight||800);vh=a<1?600:440;vw=vh*a;cv.width=Math.min(1200,Math.round(vw*2.6));cv.height=Math.round(cv.width/a);}
size();cv.style.touchAction="none";
let face=1,dir=null,target=null,walked=0,trail=[],last=0,saved=0;
let azurePos=null; // v123: dónde se dibuja Azure este frame (tiles.js lo usa para el primer plano)
let azureMap=null,azureT=0; // v132: seguimiento suavizado (zona y reloj)
// v124: hueco donde se dibuja Azure. Candidatos transitables alrededor de
// la estela; veto duro a menos de 42px de una salida/puerta (al salir de
// la Posada tapaba la puerta) y lejos de Nero. Si ninguno vale, la estela
// (suelo que Nero ya pisó). La posición devuelta es la que se dibuja, sin
// desplazamiento extra: v123 elegía hueco seguro pero al pintar restaba
// otros 30px al oeste sin comprobar, y Azure caía en agua/tejados/puerta
// y el primer plano la recortaba donde no estaba.
function azureSpot(m,w,azBase){
 // v125: veto a salidas/puertas más ancho y franja sur de la puerta de
 // la Posada (Azure quedaba justo debajo de Nero frente a la puerta).
 const blocked=(px,py)=>(m.exits||[]).some(e=>
  Math.hypot(px-e.x,py-e.y)<54 ||
  (e.to==="inn"&&Math.abs(px-e.x)<36&&py>e.y-12&&py<e.y+76));
 // v131: si la estela quedo lejos (atasco en paso estrecho/arboles),
 // Azure alcanza a Nero en vez de quedarse rezagada o aparecer lejos.
 if(Math.hypot(azBase.x-w.x,azBase.y-w.y)>150||!walkable(m,azBase.x,azBase.y))azBase=w;
 // v132: tras un alero/poste Azure se leía recortada/mancha
 // (playtest v131). Si el hueco queda justo al norte de tejado/copa,
 // el primer plano le tapará las piernas: se penaliza para preferir
 // un hueco lateral legible cuando lo hay (detrás de la Posada todos
 // quedan tras el alero y sigue valiendo el de siempre).
 const occluded=(px,py)=>{
  if(!m.tileGrid)return false;
  const i=Math.floor(px/48),j=Math.floor((py+40)/48);
  return i>=0&&j>=0&&i<28&&j<16&&"RCHTN".includes(m.tileGrid[j][i]);};
 let az=null,bestScore=-1e9;
 // v135: anillo completo de candidatos (16 direcciones x 3 radios)
 // ademas de los offsets de siempre. Con solo 20 offsets, en la plaza
 // de Puerto todos caian en salidas/tejados y Azure nacia en el
 // anillo ancho de rescate a 73px (apelotonada/rezagada al inicio,
 // playtest v134); con el anillo casi siempre hay hueco a 36-52px.
 const cands=[[-30,6],[30,6],[0,22],[-36,-14],[36,-14],[0,-24],[-20,18],[20,18],[-48,10],[48,10],[0,36],[-48,-20],[48,-20],[-24,4],[24,4],[0,16],[-18,-12],[18,-12],[-40,22],[40,22]];
 for(const r of[36,44,52])for(let q=0;q<16;q++)
  cands.push([Math.round(Math.cos(q/16*6.283)*r),Math.round(Math.sin(q/16*6.283)*r)]);
 for(const[dx,dy]of cands){
  const px=azBase.x+dx,py=azBase.y+dy;
  if(!walkable(m,px,py))continue;
  if(blocked(px,py))continue;
  let score=-Math.hypot(dx+30,dy-6)*.6;
  if(dy>8&&Math.abs(dx)<28)score-=30; // no justo debajo de Nero en una salida
  const distW=Math.hypot(px-w.x,py-w.y);
  score-=Math.max(0,34-distW)*2;
  // v131/v132: nunca justo delante en la direccion de marcha
  // (bloqueaba el avance oeste tras la Posada); detras o al lado si.
  // Veto casi duro: solo gana un hueco delante si no hay otro.
  if(dir){const fx=px-w.x,fy=py-w.y,along=fx*dir[0]+fy*dir[1],side=Math.abs(fx*dir[1]-fy*dir[0]);
   if(along>12&&side<34)score-=240;}
  // v132: menos rezago en pasos estrechos: penaliza alejarse de Nero
  // desde 64px (antes 90) y prefiere huecos legibles sin alero encima.
  score-=Math.max(0,distW-64)*1.3;
  if(occluded(px,py))score-=26;
  // v133: histéresis (no saltar de lado a lado de Nero en pasos
  // estrechos) y no apelotonarse con un vecino (Mercader en el paso
  // este de la Posada, playtest v132).
  if(azurePos)score-=Math.hypot(px-azurePos.x,py-azurePos.y)*.22;
  // v134: parado en paso estrecho Azure se apelotonaba y tapaba a Nero
  // (plaza, farola del muelle, playtest v133). Hueco legible: a 40-58px,
  // no justo al sur pegada (se dibuja despues y lo tapa) y nunca entre
  // Nero y un vecino/salida cercano.
  // v138: hueco legible a 44-62px y veto casi duro a <34 (solapes
  // Azure/Nero en llegada/puentes del playtest v137).
  if(distW<34)score-=(34-distW)*6;
  if(distW<44)score-=(44-distW)*1.2;
  if(distW>62)score-=(distW-62)*.8;
  if(py>w.y+12&&Math.abs(px-w.x)<32)score-=34;
  const between=(tx,ty)=>{const vx=tx-w.x,vy=ty-w.y,d=Math.hypot(vx,vy);
   if(d<24||d>140)return false;
   const t=((px-w.x)*vx+(py-w.y)*vy)/(d*d);
   return t>.2&&t<.95&&Math.abs((px-w.x)*vy-(py-w.y)*vx)/d<34;};
  if(typeof NPCS!=="undefined")for(const n of NPCS)
   if(n[2]===w.map&&between(n[3],n[4]))score-=46;
  for(const e of m.exits||[])if(between(e.x,e.y))score-=420; // v137: veto casi duro, no entre Nero y la puerta/salida
  if(typeof NPCS!=="undefined")for(const n of NPCS)
   if(n[2]===w.map)score-=Math.max(0,42-Math.hypot(px-n[3],py-n[4]))*2; // v136: menos solape con vecinos
  if(score>bestScore){bestScore=score;az={x:px,y:py};}
 }
 if(az)return az;
 // Sin hueco cerca (p. ej. estela pegada a una puerta): anillo más ancho
 // alrededor de Nero antes de quedarse en la estela tapando la salida.
 let ring=null,ringScore=-1e9;
 for(let r=40;r<=104;r+=16)for(let q=0;q<16;q++){
  const px=w.x+Math.cos(q/16*6.283)*r,py=w.y+Math.sin(q/16*6.283)*r;
  if(!walkable(m,px,py)||blocked(px,py))continue;
  let score=-r;
  if(dir&&(px-w.x)*dir[0]+(py-w.y)*dir[1]>12)score-=240; // v132: no delante
  for(const e of m.exits||[]){const vx=e.x-w.x,vy=e.y-w.y,d=Math.hypot(vx,vy);
   if(d>=24&&d<=140){const t=((px-w.x)*vx+(py-w.y)*vy)/(d*d);
    if(t>.2&&t<.95&&Math.abs((px-w.x)*vy-(py-w.y)*vx)/d<34)score-=420;}} // v137 corredor puerta
  if(occluded(px,py))score-=26;
  if(score>ringScore){ringScore=score;ring={x:Math.round(px),y:Math.round(py)};}}
 if(ring)return ring;
 return azBase;
}
// v132: Azure camina hacia su hueco en vez de saltar a él cada frame.
// v133: corriendo al norte se rezagaba >150px y reaparecía de golpe
// (simulación v132: distMax 157, salto 151, incluso andando). Causa:
// el hueco elegido quedaba al otro lado de casas/árboles y la
// colisión por ejes la dejaba atascada mientras Nero seguía; su paso
// (.21+dist*.0016) además era menor que Nero corriendo (.30, zodiaco.js;
// .19 andando). Ahora el objetivo sale de la estela real de Nero
// (azureDesired: punto 36px detrás sobre su ruta, suelo ya pisado) y
// el paso es .34+dist*.005 (tope .85), siempre por encima de Nero
// corriendo, con subpasos de <=4px y colisión por ejes: alcanza sin
// teletransporte. Solo salta al cambiar de zona o en cinemática.
// v135: ruta por casillas para Azure. Causa raiz del rezago en
// Puerto (playtest v134, simulacion v135: dist 467-589px sin
// recuperarse): Azure perseguia el objetivo en linea recta con
// colision por ejes; si el hueco/objetivo quedaba al otro lado de
// una casa (nacia al sur de una fachada y Nero subia al norte), se
// quedaba oscilando contra el muro para siempre, sin teletransporte
// que la rescatara. En el Bosque casi nunca pasaba (sin casas).
// Ahora, si esta lejos (>56px) o atascada, busca ruta BFS por la
// rejilla de tiles (centros caminables, evitando vecinos) hasta el
// objetivo y la sigue casilla a casilla con el mismo paso y disco;
// cerca, sigue en linea recta como siempre. Sin saltos.
let azurePath=[],azurePathGoal=null;
function azureBfs(m,w,from,to){
 if(!m.tileGrid)return null;
 // Rejilla fina de 24px: los centros de casilla de 48px quedan
 // desconectados por los margenes de tejado/copa (medido v135:
 // BFS por centros devolvia null en Puerto) y la ruta no existia.
 const CS=24,GW2=56,GH2=32;
 const cell=(x,y)=>[Math.max(0,Math.min(GW2-1,Math.floor(x/CS))),
  Math.max(0,Math.min(GH2-1,Math.floor(y/CS)))];
 const S=cell(from.x,from.y),T=cell(to.x,to.y);
 const ok=(i,j)=>{
  if((i===S[0]&&j===S[1])||(i===T[0]&&j===T[1]))return true;
  const cx=i*CS+CS/2,cy=j*CS+CS/2;
  if(!walkable(m,cx,cy))return false;
  if(typeof NPCS!=="undefined")for(const n of NPCS)
   if(n[2]===w.map&&Math.hypot(cx-n[3],cy-n[4])<28)return false;
  return true;};
 const prev=new Map(),q=[S],key=(i,j)=>j*GW2+i;
 prev.set(key(S[0],S[1]),null);
 while(q.length){
  const[i,j]=q.shift();
  if(i===T[0]&&j===T[1])break;
  for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){
   const ni=i+di,nj=j+dj;
   if(ni<0||nj<0||ni>=GW2||nj>=GH2||prev.has(key(ni,nj))||!ok(ni,nj))continue;
   prev.set(key(ni,nj),[i,j]);q.push([ni,nj]);}}
 if(!prev.has(key(T[0],T[1])))return null;
 const pts=[];let cur=T;
 while(cur&&!(cur[0]===S[0]&&cur[1]===S[1])){
  pts.push({x:cur[0]*CS+CS/2,y:cur[1]*CS+CS/2});cur=prev.get(key(cur[0],cur[1]));}
 pts.reverse();
 if(pts.length)pts[pts.length-1]={x:to.x,y:to.y};
 return pts.length?pts:null;
}
function azureFollow(m,w,desired,dtMs){
 const cine=typeof cineActive!=="undefined"&&cineActive;
 if(!azurePos||azureMap!==w.map||cine){
  azurePos={x:desired.x,y:desired.y};azureMap=w.map;azurePath=[];return azurePos;}
 let goal=desired;
 const distGoal=Math.hypot(desired.x-azurePos.x,desired.y-azurePos.y);
 if(distGoal>56&&m.tileGrid){
  if(!azurePathGoal
     ||Math.hypot(azurePathGoal.x-desired.x,azurePathGoal.y-desired.y)>56){
   azurePath=azureBfs(m,w,azurePos,desired)||[];
   azurePathGoal={x:desired.x,y:desired.y};}
  while(azurePath.length>1
     &&Math.hypot(azurePath[0].x-azurePos.x,azurePath[0].y-azurePos.y)<10)
   azurePath.shift();
  if(azurePath.length)goal=azurePath[0];
 }else azurePath=[];
 const dx=goal.x-azurePos.x,dy=goal.y-azurePos.y;
 const dist=Math.hypot(dx,dy);
 if(dist<1)return azurePos;
 const dt=Math.max(0,Math.min(50,dtMs||16));
 // v135: el ritmo de alcance mira la distancia total al objetivo,
 // no a la casilla inmediata de la ruta (si no, rodeando una casa
 // avanzaba a paso corto y el rezago duraba el doble).
 const step=Math.min(dist,dt*Math.min(.90,.38+distGoal*.007)); // v136: alcanza antes (rezago 70-110 en v135)
 const n=Math.max(1,Math.ceil(step/4));
 const mx=dx/dist*step/n,my=dy/dist*step/n;
 // v134: no cruzar por encima de un vecino ni de Nero al alcanzar el
 // objetivo (pasaba a 2-3px de la Lavandera/Nino y se apelotonaba con
 // Nero al girar). Disco blando: bloquea el eje que acerca mas, pero
 // deja salir si ya esta dentro; desliza por el otro eje.
 const disc=(px,py)=>{
  // v135: ya no se apaga lejos del objetivo (cruzaba vecinos a 8px
  // en la calle y312); la ruta BFS rodea a los vecinos.
  if(Math.hypot(px-w.x,py-w.y)<30
     &&Math.hypot(px-w.x,py-w.y)<Math.hypot(azurePos.x-w.x,azurePos.y-w.y))
   return true;
  if(typeof NPCS!=="undefined")for(const nn of NPCS){
   if(nn[2]!==w.map)continue;
   const d=Math.hypot(px-nn[3],py-nn[4]);
   if(d<26&&d<Math.hypot(azurePos.x-nn[3],azurePos.y-nn[4]))return true;}
  return false;};
 const startX=azurePos.x,startY=azurePos.y;
 for(let i=0;i<n;i++){
  // Ejes por separado: desliza junto a muros/copas sin atravesarlos.
  if(walkable(m,azurePos.x+mx,azurePos.y)&&!disc(azurePos.x+mx,azurePos.y))azurePos.x+=mx;
  if(walkable(m,azurePos.x,azurePos.y+my)&&!disc(azurePos.x,azurePos.y+my))azurePos.y+=my;
 }
 // v134: si el disco/muro la deja clavada con el objetivo al otro lado
 // (vecino en mitad de la calle), rodea por el lateral libre en vez de
 // quedarse atras y luego cruzar por encima del vecino.
 if(dist>12&&Math.hypot(azurePos.x-startX,azurePos.y-startY)<.1){
  // v135: atascada contra un muro: ruta nueva por casillas; el
  // rodeo lateral de abajo queda como ultimo recurso sin rejilla.
  if(m.tileGrid){const p=azureBfs(m,w,azurePos,desired);
   if(p&&p.length>1){azurePath=p;azurePathGoal={x:desired.x,y:desired.y};}}
  let best=null,bestD=1e9;
  for(const[ux,uy]of[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[.7,-.7],[-.7,.7],[-.7,-.7]]){
   const cx=azurePos.x+ux*5,cy=azurePos.y+uy*5;
   if(!walkable(m,cx,cy)||disc(cx,cy))continue;
   const d=Math.hypot(desired.x-cx,desired.y-cy);
   if(d<bestD){bestD=d;best=[cx,cy];}}
  if(best){azurePos.x=best[0];azurePos.y=best[1];}
 }
 return azurePos;
}
// v133: estela de ruta de Nero para Azure. Se guardan sus posiciones
// cada >8px (y al girar); el objetivo en marcha es el punto 36px
// detrás sobre esa ruta: detrás, nunca delante bloqueando, sobre
// suelo que Nero ya pisó (no agua/tejado/copa) y sin atajo a través
// de casas. Parado, el hueco de azureSpot (veto puerta/salidas, no
// delante) desde ese mismo punto. Si el objetivo cae junto a un
// vecino se aparta de él si hay suelo firme.
let azureQueue=[],azureQMap=null,azureQDir="";
function azureDesired(m,w){
 const last=azureQueue[azureQueue.length-1];
 if(azureQMap!==w.map||!last||Math.hypot(w.x-last.x,w.y-last.y)>140){
  azureQueue=[{x:w.x,y:w.y}];azureQMap=w.map;azurePos=null;azureQDir="";
  azurePath=[];azurePathGoal=null; // v135: ruta de otra zona no vale
 }else{
  const dk=dir?dir[0]+","+dir[1]:"";
  const moved=Math.hypot(w.x-last.x,w.y-last.y);
  if(moved>8||(dk&&dk!==azureQDir&&moved>3))
   azureQueue.push({x:w.x,y:w.y});
  if(dk)azureQDir=dk;
  // Solo los últimos ~110px de ruta: basta para seguir y alcanzar.
  let acc=0;
  for(let i=azureQueue.length-1;i>0;i--){
   acc+=Math.hypot(azureQueue[i].x-azureQueue[i-1].x,
    azureQueue[i].y-azureQueue[i-1].y);
   if(acc>110){azureQueue.splice(0,i-1);break;}}
 }
 // Punto 44px detrás de Nero sobre su ruta (v138: 36 dejaba los
 // sprites tocandose y al girar se solapaban, playtest v137).
 let need=44,px=w.x,py=w.y;
 for(let i=azureQueue.length-1;i>=0;i--){
  const q=azureQueue[i],d=Math.hypot(px-q.x,py-q.y);
  if(d>=need){const t=d?need/d:0;px+=(q.x-px)*t;py+=(q.y-py)*t;break;}
  need-=d;px=q.x;py=q.y;
 }
 const cine=typeof cineActive!=="undefined"&&cineActive;
 if(cine||(!dir&&!target))return azureSpot(m,w,{x:px,y:py});
 let desired={x:px,y:py};
 // v134: al girar 180 la estela queda DELANTE de Nero y Azure venia de
 // frente tapandolo/bloqueando el paso estrecho (simulacion v134:
 // solape <30px en 14-28 frames por giro). Si el objetivo cae delante,
 // se aparta a un lateral con suelo firme (el lado con mas sitio, con
 // histeresis hacia donde ya esta) y deja pasar a Nero; sin teletransporte.
 if(dir){
  const along=(desired.x-w.x)*dir[0]+(desired.y-w.y)*dir[1];
  if(along>6){
   let best=null,bestScore=-1e9;
   for(const side of[1,-1])for(const off of[36,48,60]){
    const cx=w.x-dir[1]*side*off-dir[0]*8,cy=w.y+dir[0]*side*off-dir[1]*8;
    if(!walkable(m,cx,cy))continue;
    let score=-off;
    if(azurePos)score-=Math.hypot(cx-azurePos.x,cy-azurePos.y)*.5;
    if(score>bestScore){bestScore=score;best={x:cx,y:cy};}}
   if(best)desired=best;
   else{ // v141: paso estrecho sin lateral firme (muelle sur de
    // Puerto, ancho util 48px): quedarse en la estela la dejaba
    // delante bloqueando el carril al girar 180. Se adelanta en la
    // direccion de Nero hasta el ensanche y le deja el paso libre.
    const lx=w.x+dir[0]*84,ly=w.y+dir[1]*84;
    if(walkable(m,lx,ly))desired={x:lx,y:ly};}
  }
  // Separacion minima legible en marcha (arranque/giro: la estela nace
  // sobre Nero y se apelotonaban).
  const dx0=desired.x-w.x,dy0=desired.y-w.y,d0=Math.hypot(dx0,dy0);
  if(d0<38){ // v138: separacion minima en marcha 38, objetivo a 42
   const bx=d0>4?dx0/d0:-dir[0],by=d0>4?dy0/d0:-dir[1];
   for(const[ux,uy]of[[bx,by],[-dir[1],dir[0]],[dir[1],-dir[0]],[-dir[0],-dir[1]]]){
    const cx=w.x+ux*42,cy=w.y+uy*42;
    if(walkable(m,cx,cy)){desired={x:cx,y:cy};break;}}
  }
 }
 // v134: empuje de vecinos a 40px (antes 32: pasaba a 3-7px de la
 // Lavandera/Nino en la simulacion) y tambien de salidas/puertas.
 const push=(tx,ty,r)=>{
  const dx=desired.x-tx,dy=desired.y-ty,d=Math.hypot(dx,dy);
  if(d<r&&d>0){
   // v135: el empuje de un vecino/salida no puede dejar el objetivo
   // encima de otro (pasaba a 3px del Huerfano en el muelle); si el
   // punto recto no vale, se prueba girando el empuje.
   for(const rot of[0,.7,-.7,1.4,-1.4]){
    const ux=dx/d,uy=dy/d,cs=Math.cos(rot),sn=Math.sin(rot);
    const nx=tx+(ux*cs-uy*sn)*r,ny=ty+(ux*sn+uy*cs)*r;
    const clear=typeof NPCS==="undefined"||!NPCS.some(n=>
     n[2]===w.map&&Math.hypot(nx-n[3],ny-n[4])<32);
    if(clear&&walkable(m,nx,ny)){desired={x:nx,y:ny};break;}}}};
 if(typeof NPCS!=="undefined")for(const n of NPCS)
  if(n[2]===w.map)push(n[3],n[4],44); // v138
 for(const e of m.exits||[])push(e.x,e.y,52); // v136: lejos de puerta Posada
 // v137: en marcha el objetivo salia de la estela y podia quedar en
 // el corredor Nero->puerta/salida cercana (playtest v136: Azure
 // entre Nero y la puerta de la Posada al aproximarse, hubo que
 // rodearla; el veto de corredor solo existia parado en azureSpot).
 // Si el objetivo cae en ese corredor, se aparta a un lateral firme
 // perpendicular al corredor, con histeresis hacia donde ya esta.
 for(const e of m.exits||[]){
  const vx=e.x-w.x,vy=e.y-w.y,d=Math.hypot(vx,vy);
  if(d<24||d>140)continue;
  // Solo si Nero se dirige a esa salida: alejandose, Azure detras
  // queda "entre" Nero y la salida sin bloquear nada (seguirle).
  if(dir&&(dir[0]*vx+dir[1]*vy)/d<.2)continue;
  const t=((desired.x-w.x)*vx+(desired.y-w.y)*vy)/(d*d);
  const perp=Math.abs((desired.x-w.x)*vy-(desired.y-w.y)*vx)/d;
  if(t<=.15||t>=.95||perp>=32)continue;
  let best=null,bestScore=-1e9;
  for(const side of[1,-1])for(const off of[40,52,64]){
   const cx=w.x+vx*t-vy/d*side*off,cy=w.y+vy*t+vx/d*side*off;
   if(!walkable(m,cx,cy))continue;
   if(Math.hypot(cx-w.x,cy-w.y)<34)continue;
   let score=-off;
   if(azurePos)score-=Math.hypot(cx-azurePos.x,cy-azurePos.y)*.5;
   if(score>bestScore){bestScore=score;best={x:cx,y:cy};}}
  if(best)desired=best;
 }
 return desired;
}
function draw(){
 if(state.pos===null){state.w={...HOME};delete state.pos;trail=[];}
 const w=state.w,m=MAPS[w.map],c=cv.getContext("2d"),k=cv.width/vw;
 const ox=Math.max(0,Math.min(1344-vw,w.x-vw/2)),oy=Math.max(0,Math.min(756-vh,w.y-vh/2));
 if(!m||!m.image.complete)return;
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";
 c.drawImage(m.image,ox,oy,vw,vh,0,0,cv.width,cv.height);
 if(w.map==="forest")for(const[t,x,y]of SPOTS){if(state.found[x]&&t!=="altar")continue;c.fillStyle=t==="chest"?"#ffd45a":t==="altar"?"#fff":"#d060ff";c.shadowColor=c.fillStyle;c.shadowBlur=12;c.beginPath();c.arc((x-ox)*k,(y-oy-8)*k,12,0,7);c.fill();c.shadowBlur=0;}
 // v123: Azure se dibujaba siempre 30px al oeste de la estela, sin mirar
 // el suelo: caía sobre tejados, el pozo, agua y copas, y tapaba la
 // puerta de la Posada al salir. Ahora se elige el hueco transitable
 // más parecido al de siempre, lejos de salidas/puertas y de Nero; si
 // ninguno vale, se queda en la estela (suelo que Nero ya pisó).
 const azDesired=azureDesired(m,w); // v133: objetivo desde la estela de Nero
 const nowMs=typeof performance!=="undefined"?performance.now():0;
 const az=azureFollow(m,w,azDesired,azureT?nowMs-azureT:16);
 azureT=nowMs;
 [[az,1],[w,0]].sort((a,b)=>a[0].y-b[0].y).forEach(([p,ally])=>{
  // cuanto más al fondo, más pequeño; coordenadas a píxel entero para que
  // el sprite no tiemble ni se parta al moverse
  const lift=Math.max(0,1-Math.hypot(p.x-760,p.y-528)/110)*18, h=Math.round((34+p.y*.032)*k),x=Math.round((p.x-ox)*k),y=Math.round((p.y-oy-lift)*k); // v124: sin offset extra; azureSpot ya da el sitio exacto de Azure
  c.fillStyle="#0008";c.beginPath();c.ellipse(x,y,Math.round(h*.28),Math.round(h*.09),0,0,7);c.fill();
  if(typeof art!=="undefined"&&art.naturalWidth){
   // Sprite entero, nunca troceado: la hoja no tiene frames de caminar.
   // Balanceo sutil ligado a la distancia recorrida, parada neutra.
   const moving=!!(dir||target),phase=walked/16+ally*1.6;
   const sx=(ally?state.azForm:state.heroForm)*240,sy=(ally?(state.azWolf?2:1):0)*320,W=Math.round(h*.75);
   const bob=moving?Math.round(Math.abs(Math.sin(phase))*h*.035):0;
   const sway=moving?Math.sin(phase)*.018:0;
   c.save();c.translate(x,y);c.scale(face,1);c.rotate(sway);
   c.imageSmoothingEnabled=false;
   c.drawImage(art,sx,sy,240,320,Math.round(-W/2),-h-bob,W,h);
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";
   c.restore();
  }
 });
 // Profundidad: copas y barandillas por delante cuando pasas detrás,
 // y el puente te eleva un poco al cruzarlo.
 const bridge = Math.hypot(w.x-760, w.y-528) < 90;
 if(bridge){ c.fillStyle="#0006"; c.beginPath();
   c.ellipse((w.x-ox)*k,(w.y-oy)*k,26*k,7*k,0,0,7); c.fill(); }
 // Profundidad con el propio mapa: la franja inferior y las copas
 // superiores se redibujan por delante, sin otra imagen superpuesta.
 // En mapas de tiles (v111+) la profundidad la hace tiles.js; estas
 // franjas del mapa-imagen tapaban a Nero entero en el borde sur (v121).
 if(!m.tileGrid){c.save();c.globalAlpha=.88;
 c.drawImage(m.image,ox,oy+vh*.82,vw,vh*.18,0,cv.height*.82,cv.width,cv.height*.18);
 c.globalAlpha=.45;
 c.drawImage(m.image,ox,oy,vw,vh*.16,0,0,cv.width,cv.height*.16);
 c.restore();}
 const vg=c.createRadialGradient(cv.width/2,cv.height/2,cv.height*.35,cv.width/2,cv.height/2,cv.height*.85);
 vg.addColorStop(0,"#0000");vg.addColorStop(1,"#0007");c.fillStyle=vg;c.fillRect(0,0,cv.width,cv.height);
}
drawMap=draw;
function use(){
 const w=state.w;
 if(w.map==="aldea"&&w.x>1210&&w.y>600){travel({map:"sol",x:150,y:650},"Puerto del Sol");return;}
 if(w.map==="sol"&&w.x<130&&w.y>600){travel({map:"aldea",x:1200,y:650},"Aldea Minera");return;}
 if(w.map==="sombras"&&w.x>1210&&w.y>600){travel({map:"aldea",x:150,y:650},"Aldea Minera");return;}
 if(w.map==="aldea"&&w.x<130&&w.y>600){travel({map:"sombras",x:1200,y:650},"Reino de las Sombras");return;}
 if(w.map==="cordillera"&&w.x>1210&&w.y>600){travel({map:"sombras",x:150,y:650},"Reino de las Sombras");return;}
 if(w.map==="sombras"&&w.x<130&&w.y>600){travel({map:"cordillera",x:1200,y:650},"Cordillera Ancestral");return;}
 if(w.map==="ciudadela"&&w.x>1210&&w.y>600){travel({map:"cordillera",x:150,y:650},"Cordillera Ancestral");return;}
 if(w.map==="cordillera"&&w.x<130&&w.y>600){travel({map:"ciudadela",x:1200,y:650},"Ciudadela");return;}
 if(w.map==="desierto"&&w.x>1210&&w.y>600){travel({map:"ciudadela",x:150,y:650},"Ciudadela");return;}
 if(w.map==="ciudadela"&&w.x<130&&w.y>600){travel({map:"desierto",x:1200,y:650},"Desierto Rojo");return;}
 if(w.map==="lago"&&w.x>1210&&w.y>600){travel({map:"desierto",x:150,y:650},"Desierto Rojo");return;}
 if(w.map==="desierto"&&w.x<130&&w.y>600){travel({map:"lago",x:1200,y:650},"Lago de la Luna");return;}
 if(w.map==="jade"&&w.x>1210&&w.y>600){travel({map:"lago",x:150,y:650},"Lago de la Luna");return;}
 if(w.map==="lago"&&w.x<130&&w.y>600){travel({map:"jade",x:1200,y:650},"Bosque de Jade");return;}
 if(w.map==="forest"){
  if(w.y<168&&w.x>430&&w.x<505){travel({map:"arena",x:672,y:700},"Santuario de Fenrir");return;}
  if(w.x>1210&&w.y<300){travel({map:"village",x:150,y:650},"Puerto Lunaria");return;}
  for(const[t,x,y]of SPOTS){
   if(Math.hypot(w.x-x,w.y-y)>24||state.found[x])continue;
   state.found[x]=1;
   if(t==="b"){state.hp=Math.min(state.maxHp,state.hp+25);state.essence+=8;toast("Moras: +25 HP y +8 MP");}
   else if(t==="chest"){state.items.potion+=2;state.items.ether++;state.items.elixir++;toast("Cofre: 2 pociones, 1 éter y 1 elixir");}
   else{state.hp=state.maxHp;state.azureHp=state.azureMaxHp;state.essence=50+state.level*10;toast("El altar restaura tus fuerzas");}
   render();
  }
  if(walked>2600&&Math.random()<.005){walked=0;target=dir=null;state.found={...state.found};for(const[t,x]of SPOTS)if(t!=="chest"&&Math.random()<.4)delete state.found[x];fight(false);}
 }else if(w.map==="village"){
  if(w.x<130&&w.y>600){travel({map:"forest",x:1200,y:260},"Bosque de Ceniza");}
  if(w.x>1210&&w.y>600){travel({map:"jade",x:150,y:650},"Bosque de Jade");}
 }else if(w.map==="jade"){
  if(w.x<130&&w.y>600){travel({map:"village",x:1200,y:650},"Puerto Lunaria");}
 }else{
  if(w.y>728){travel({map:"forest",x:466,y:215},"Bosque de Ceniza");}
  else if(!state.fenrirDown&&Math.hypot(w.x-672,w.y-330)<60){state.w.y=450;trail=[];target=dir=null;fight(true);}
 }
}
function loop(now){
 const dt=Math.min(40,now-last);last=now;
 if(!state.inBattle&&!loading&&MAPS[state.w.map]&&!sheet.open){
  const w=state.w,m=MAPS[w.map];let dx=0,dy=0;
  if(dir)[dx,dy]=dir;
  else if(target){dx=target.x-w.x;dy=target.y-w.y;const d=Math.hypot(dx,dy);if(d<6)dx=dy=0;else{dx/=d;dy/=d;}}
  if(Math.abs(dx)>.3)face=dx<0?-1:1;
  if(dx||dy){
   const s=dt*.13,nx=w.x+dx*s,ny=w.y+dy*s*.85;let moved=true;
   if(walkable(m,nx,ny)){w.x=nx;w.y=ny;}else if(dx&&walkable(m,nx,w.y))w.x=nx;else if(dy&&walkable(m,w.x,ny))w.y=ny;else moved=false;
   if(moved){walked+=s;trail.push({x:w.x,y:w.y});if(trail.length>7)trail.shift();use();if(now-saved>1000){saved=now;saveQuiet();}}
  }
  draw();
 }
 requestAnimationFrame(loop);
}
document.querySelectorAll(".pad button").forEach(b=>{
 b.onclick=null;b.style.touchAction="none";
 b.onpointerdown=()=>{dir=b.dataset.d.split(",").map(Number);target=null;};
 b.onpointerup=b.onpointercancel=b.onpointerleave=()=>{dir=null;};
});
const aim=e=>{const r=cv.getBoundingClientRect(),w=state.w;target={x:Math.max(0,Math.min(1344-vw,w.x-vw/2))+(e.clientX-r.left)/r.width*vw,y:Math.max(0,Math.min(756-vh,w.y-vh/2))+(e.clientY-r.top)/r.height*vh};};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);aim(e);};cv.onpointermove=e=>{if(target)aim(e);};cv.onpointerup=cv.onpointercancel=()=>{target=null;};
$("hint").textContent="Mantén el dedo sobre el mapa o usa las flechas. El templo del norte lleva a Fenrir.";
requestAnimationFrame(loop);

// Pantalla de carga entre zonas
let loading=false;
const veil=document.createElement("div");veil.style.cssText="position:fixed;inset:0;z-index:20;display:none;flex-direction:column;justify-content:center;align-items:center;gap:16px;background:#0b0912 center/cover;font:600 24px Cinzel,serif;text-shadow:0 2px 8px #000";document.body.append(veil);
function travel(to,name){
 loading=true;target=dir=null;
 veil.style.backgroundImage=`linear-gradient(#0b0912aa,#0b0912dd),url(${MAPS[to.map].img})`;
 veil.innerHTML=`<span>${name}</span><small>Cargando…</small>`;veil.style.display="flex";
 setTimeout(()=>{if(to.map==="arena")state.fenrirDown=false;state.w=to;trail=[];loading=false;veil.style.display="none";draw();saveQuiet();},1200);
}
// Fondos de batalla según el lugar
const worldRender=render;render=function(){
 worldRender();
 const s=document.querySelector(".stage").style,boss=state.enemy.boss;
 s.backgroundImage=`linear-gradient(#0b091233,#0b091277),url(${boss?"arena.webp":"forest.webp"})`;
 s.backgroundSize=boss?"cover":"260%";s.backgroundPosition=boss?"50% 45%":"35% 75%";s.minHeight="260px";
};
render();
// Fenrir recortado: sin marco, y corrige partidas guardadas con la imagen antigua
const fenrirRender=render;render=function(){
 fenrirRender();
 const f=document.querySelector("#foeIcon img");if(f)f.style.boxShadow=state.enemy.boss?"none":"";
};
render();
