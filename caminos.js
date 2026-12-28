// Caminos retrazados sobre las imágenes actuales. Cargar después de movimiento.js y antes de cerrar la página.
(function(){
const NEW={
lago:["650,720 640,640 500,650 300,640 180,590 100,480 100,320 200,210 330,140","640,640 760,610 830,540 890,470 895,380 870,280 820,200 720,150 660,90","895,380 1000,340 1100,340 1220,330"],
city:["100,420 300,420 600,430 830,420 1050,430 1220,420","300,420 300,240 500,235 830,235 1100,240 1200,250","830,420 830,235 830,185","600,430 520,520 510,650"],
castle:["120,660 250,640 350,575 520,495 600,420 670,370 670,320","670,370 850,420 1000,430 1150,400","600,420 400,420 250,380 120,350"],
desert:["60,480 180,470 150,380 150,300 200,235 300,240 450,265 560,300 650,380 700,450 850,470 1000,500 1150,430 1250,470","650,380 750,300 900,250 1000,200 1000,100","1150,430 1130,300"]};
const near=(m,x,y,ok)=>{let best=null,min=1e9;for(const[[ax,ay],[bx,by]]of m.seg)for(let t=0;t<=1;t+=.02){const px=ax+(bx-ax)*t,py=ay+(by-ay)*t,d=Math.hypot(px-x,py-y);if(d<min&&(!ok||ok(px,py))){min=d;best=[Math.round(px),Math.round(py)];}}return best;};
for(const[k,paths]of Object.entries(NEW)){const m=MAPS[k];if(!m)continue;m.paths=paths;m.r=28;
 m.seg=paths.flatMap(p=>{const q=p.split(" ").map(s=>s.split(",").map(Number));return q.slice(1).map((b,i)=>[q[i],b]);});
 for(const e of m.exits||[])[e.x,e.y]=near(m,e.x,e.y);
 if(m.exits)EXITS[k]=m.exits.map(e=>[e.x,e.y,NAMES_M[e.to]||e.to]);
 if(typeof NPCS!=="undefined")for(const n of NPCS)if(n[2]===k)[n[3],n[4]]=near(m,n[3],n[4]);
 if(typeof BOSSES!=="undefined")for(const b of BOSSES)if(b.zone===k)[b.x,b.y]=near(m,b.x,b.y);}
// toda llegada cae sobre un camino y lejos de las salidas
for(const s of Object.values(MAPS))for(const e of s.exits||[]){const d=MAPS[e.to];if(!d||!(NEW[e.to]||!walkable(d,e.ax,e.ay)))continue;
 const p=near(d,e.ax,e.ay,(x,y)=>!(d.exits||[]).some(o=>Math.hypot(x-o.x,y-o.y)<60));if(p)[e.ax,e.ay]=p;}
const w=state.w;if(NEW[w.map]&&!walkable(MAPS[w.map],w.x,w.y))[w.x,w.y]=near(MAPS[w.map],w.x,w.y);
})();
const fixCss=document.createElement("style");fixCss.textContent=`#sheet#sheet .map-grid{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important}#sheet#sheet .map-grid button{min-width:0!important;width:100%!important;padding-left:8px!important}
html .battle #partyBox .prow{display:flex!important;flex-wrap:wrap!important;justify-content:space-between!important;gap:4px 8px!important}
/* Menú principal entero sin scroll (v96/v97): GUARDAR y TIEMPO/ORO
   quedaban fuera de vista y había que desplazar dentro del menú. Solo el
   menú principal (el que lleva .head) se compacta y se ensancha: retratos
   y cajas más bajos y comandos en 2 columnas sin partir palabras (en v96
   iban en 3 dentro de la columna derecha estrecha y el texto se partía
   por sílabas: «OB/JET/OS»). El resto de paneles no cambia. */
#sheet:has(>.head){width:min(94vw,680px)!important}
#sheet:has(>.head) .ff6-layout{grid-template-columns:1.1fr 1fr!important}
#sheet:has(>.head) .box{padding:6px 8px!important;margin-bottom:6px!important}
#sheet:has(>.head) .face{width:54px!important;height:68px!important}
#sheet:has(>.head) .cmds{grid-template-columns:1fr 1fr!important}
#sheet:has(>.head) .cmds button{min-height:38px!important;padding:6px 4px 6px 16px!important;font-size:12px!important;white-space:nowrap!important;overflow:hidden!important}
#sheet:has(>.head) .foot2{flex-wrap:nowrap!important}
#sheet:has(>.head) .foot2 span{white-space:nowrap!important}
@media (max-height:560px){
 #sheet:has(>.head){padding:10px!important}
 #sheet:has(>.head) .face{width:44px!important;height:56px!important}
 #sheet:has(>.head) .cmds button{min-height:30px!important;font-size:12px!important}
}`;document.head.append(fixCss);
const fixToast=document.createElement("style");fixToast.textContent=`html body .toast{white-space:normal!important;width:max-content;max-width:90vw;text-align:center}`;document.head.append(fixToast);

// Colisiones sólidas (v91): el radio de camino se inflaba en varias capas
// (controles ×1,55, zodiaco ×1,18+3, capas genéricas r=90), así que en Jade,
// Puerto del Sol, Cordillera y Sombras se caminaba casi por todo el mapa
// (agua, barcos, tejados) y en Bosque/Posada/Arena/Áridas/Ancestral el radio
// era 54-74. Las zonas ya probadas juegan bien con r=28; aquí se normaliza el
// resto a 34-44 (interiores y rejillas genéricas un poco más anchos para no
// atascarse). Auditoría local: con estos radios toda salida, NPC, jefe y
// cofre sigue alcanzable con A y toda llegada cae sobre un camino.
(function(){
const R={forest:34,arena:44,inn:42,jade:42,sol:42,cordillera:42,sombras:42,aridas:38,ancestral:38,zodiaco:44};
for(const[k,v]of Object.entries(R))if(MAPS[k])MAPS[k].r=v;
// Si una partida guardada quedó fuera del radio nuevo, vuelve al camino
// más cercano en vez de quedarse pegada sin poder moverse.
const w=state.w,m=MAPS[w.map];
if(m&&!walkable(m,w.x,w.y)&&typeof nearestPathPoint==="function"){const p=nearestPathPoint(m,w.x,w.y);if(p){w.x=Math.round(p.x);w.y=Math.round(p.y);}}
})();

// Puerto Lunaria sin tejados transitables (v93/v94): la calle norte cruzaba las
// casas azules y la iglesia (870,450 -> 960,370 -> 1000,280) y varios vecinos
// vivían sobre tejados o sobre el agua (Mercader rebelde en la casa roja,
// Marinero viejo en el tejado azul, Vendedor de mapas junto a la iglesia,
// Niño del puerto en la dársena). Se retraza la calle norte por el adoquín
// dibujado al oeste de las casas, se añade el ramal al muelle este y cada
// vecino baja a la plaza o al muelle. Salidas y llegadas no cambian de sitio:
// Bosque/Sol 130,90, Posada 500,540, Minas 1025,50, Jade 1070,560.
(function(){
 const m=MAPS.village;if(!m)return;
 m.paths=[
  "130,90 150,180 230,235 330,275 430,300 500,340 420,390 370,440 420,485 470,545 540,555 660,500 740,455 870,450 930,485 990,520 1070,560",
  "870,450 905,395 925,330 955,270 1000,225 1025,150 1025,50",
  "930,485 900,555"];
 m.r=24;
 m.seg=m.paths.flatMap(p=>{const q=p.split(" ").map(s=>s.split(",").map(Number));return q.slice(1).map((b,i)=>[q[i],b]);});
 const home={"Mercader rebelde":[545,545],"Marinero viejo":[1045,545],
  "Vendedor de mapas":[935,360],"Niño del puerto":[900,555]};
 if(typeof NPCS!=="undefined")for(const n of NPCS)
  if(n[2]==="village"&&home[n[1]])[n[3],n[4]]=home[n[1]];
 // Llegada desde la Posada sobre el camino nuevo y Kappa/Forjador en la
 // plaza (el Kappa caía sobre el puesto del mercado).
 for(const e of (MAPS.inn&&MAPS.inn.exits)||[])
  if(e.to==="village"){e.ax=545;e.ay=540;}
 if(typeof BOSSES!=="undefined"){const k=BOSSES.find(b=>b.id==="mini-kappa");
  if(k){k.x=610;k.y=535;}}
 if(typeof NPCS!=="undefined")for(const n of NPCS)
  if(n[2]==="village"&&n[1]==="Forjador de almas"){n[3]=675;n[4]=485;}
 const w=state.w;
 if(w.map==="village"&&!walkable(m,w.x,w.y)&&typeof nearestPathPoint==="function"){
  const p=nearestPathPoint(m,w.x,w.y);if(p){w.x=Math.round(p.x);w.y=Math.round(p.y);}}
})();

// Puerto del Sol sobre sus calles dibujadas (v102): la rejilla genérica de
// capas-bosque.js cruzaba casas, muelles y mar (y=650 era agua, x=672
// atravesaba tejados); la salida al Lago caía en la orilla sur y la de
// Áridas en el mar junto al faro, el Mercader vivía a 90px del camino y
// Kanaloa sobre un barco. Se retraza sobre el adoquín de SOL_BASE con
// rejilla de coordenadas: plaza baja y muelle de madera, calle media y
// plaza este, escaleras a la calle alta, muelle del faro y camino norte
// de playa. Salidas: Lago por la playa oeste, Áridas por el camino norte.
(function(){
 const m=MAPS.sol;if(!m)return;
 m.paths=[
  "110,540 200,535 280,525 450,520 600,510 665,465 720,425 880,410 1000,400 1005,300 990,215 1005,130 1020,70",
  "430,520 430,645",
  "880,410 960,445 1040,505 1130,540 1205,545",
  "565,505 520,475 465,435 430,385 300,375 185,370 150,335",
  "430,385 500,360 560,300 625,240 700,205 830,195 920,210 990,215",
  "625,240 520,195 420,180 360,150 320,110 300,60",
  "420,180 350,230 290,270 255,320 230,370"];
 m.r=26;
 m.seg=m.paths.flatMap(p=>{const q=p.split(" ").map(s=>s.split(",").map(Number));return q.slice(1).map((b,i)=>[q[i],b]);});
 const move=(from,to,x,y,ax,ay)=>{
  const e=((MAPS[from]||{}).exits||[]).find(e=>e.to===to);
  if(e){e.x=x;e.y=y;e.ax=ax;e.ay=ay;}
 };
 move("sol","lago",110,540,300,640);
 move("lago","sol",1174,334,185,537);
 move("sol","aridas",1020,70,1000,300);
 move("aridas","sol",1200,520,1008,140);
 if(typeof EXITS!=="undefined"&&typeof NAMES_M!=="undefined")
  EXITS.sol=(m.exits||[]).map(e=>[e.x,e.y,NAMES_M[e.to]||e.to]);
 if(typeof NPCS!=="undefined")for(const n of NPCS)
  if(n[2]==="sol"&&n[1]==="Mercader del Sol"){n[3]=565;n[4]=500;}
 if(typeof BOSSES!=="undefined"){
  const home={"Oni del Puerto":[925,385],"Garuda del Puerto del Sol":[470,185],
   "Kanaloa del Puerto del Sol":[1130,540]};
  for(const b of BOSSES)if(b.zone==="sol"&&home[b.name]){[b.x,b.y]=home[b.name];}
 }
 const w=state.w;
 if(w.map==="sol"&&!walkable(m,w.x,w.y)&&typeof nearestPathPoint==="function"){
  const p=nearestPathPoint(m,w.x,w.y);if(p){w.x=Math.round(p.x);w.y=Math.round(p.y);}}
})();
