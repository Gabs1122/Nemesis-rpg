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

// Cordillera Ancestral sobre sus terrazas dibujadas (v103): la rejilla
// genérica cruzaba el desfiladero, los acantilados y el río (x=672 e
// y=450/250 sobre el vacío), Kael vivía a 72px del camino sobre la roca,
// el cofre de la pluma de tormenta y la llegada de viaje rápido caían
// sobre el puente bajo y la llegada desde Áridas sobre el acantilado
// oeste. Se retraza sobre el arte de CORDILLERA_BASE: camino bajo con
// sus dos puentes, escalera central a la terraza media, escalera y
// escalerilla a la terraza alta, puente alto a la cueva del cofre y
// ladera este a la terraza de los troncos. Radio 26, como Puerto del Sol.
(function(){
 const m=MAPS.cordillera;if(!m)return;
 m.paths=[
  "120,625 260,618 380,628 470,642 570,640 645,622 730,608 820,608 910,608 1005,602 1120,600 1240,612",
  "730,608 695,555 678,495 678,435 665,390 600,365 540,348 455,355 425,338",
  "435,338 435,275 435,228",
  "175,218 320,212 470,205 600,195 720,202 830,220 905,222 975,232 1045,228",
  "600,195 565,245 540,300 520,345",
  "1045,228 1090,205 1145,182 1215,178",
  "1120,600 1135,530 1150,472 1150,455 1080,450",
  "1150,455 1245,462"];
 m.r=26;
 m.seg=m.paths.flatMap(p=>{const q=p.split(" ").map(s=>s.split(",").map(Number));return q.slice(1).map((b,i)=>[q[i],b]);});
 const move=(from,to,x,y,ax,ay)=>{
  const e=((MAPS[from]||{}).exits||[]).find(e=>e.to===to);
  if(e){e.x=x;e.y=y;e.ax=ax;e.ay=ay;}
 };
 move("cordillera","mines",120,625,1200,394);
 move("mines","cordillera",1260,450,250,620);
 move("cordillera","sombras",1240,612,300,650);
 move("sombras","cordillera",100,650,1120,600);
 move("aridas","cordillera",1180,300,480,352);
 if(typeof EXITS!=="undefined"&&typeof NAMES_M!=="undefined")
  EXITS.cordillera=(m.exits||[]).map(e=>[e.x,e.y,NAMES_M[e.to]||e.to]);
 if(typeof NPCS!=="undefined")for(const n of NPCS){
  if(n[2]==="cordillera"&&n[1]==="Minero de la Cordillera"){n[3]=760;n[4]=600;}
  if(n[2]==="cordillera"&&n[1]==="Kael, lancero de tormenta"){n[3]=625;n[4]=355;}
 }
 if(typeof BOSSES!=="undefined"){
  const home={"Asura de la Cordillera":[330,200],
   "Tejedora del Destino":[715,190],
   "Dragón de la Cordillera Ancestral":[1130,185],
   "Impundulu de la Tormenta":[470,342],
   "Pájaro de Trueno":[1210,450]};
  for(const b of BOSSES)if(b.zone==="cordillera"&&home[b.name]){[b.x,b.y]=home[b.name];}
 }
 if(typeof HIDDEN!=="undefined"&&HIDDEN.cordillera)
  HIDDEN.cordillera=[[1245,190,"pluma_tormenta"],[175,218,"pluma_fenix"]];
 if(typeof ZONE_INFO!=="undefined"&&ZONE_INFO.cordillera)
  ZONE_INFO.cordillera.entry=[700,615];
 const w=state.w;
 if(w.map==="cordillera"&&!walkable(m,w.x,w.y)&&typeof nearestPathPoint==="function"){
  const p=nearestPathPoint(m,w.x,w.y);if(p){w.x=Math.round(p.x);w.y=Math.round(p.y);}}
})();

// Bosque de Jade sobre sus senderos dibujados (v103): la rejilla genérica
// cruzaba el estanque y el río — se caminaba dentro del agua, la Raíz del
// Origen vivía dentro del río, la llegada desde el Bosque de Ceniza caía
// sobre la copa de un árbol y las pantallas nuevas (que espejan estos
// caminos en mapas-grandes.js) heredaban el mismo defecto: llegada a Este
// dentro del estanque y NPC dentro del río o de una copa. Se retraza
// sobre JADE_BASE: camino sur con el puente, escaleras del oeste a la
// terraza de la estatua, sendero norte sobre la cascada, orilla norte del
// estanque, orilla este y bajada del este. Radio 26, como Puerto del Sol.
(function(){
 const m=MAPS.jade;if(!m)return;
 m.paths=[
  "150,600 300,600 450,590 540,565 600,545 680,600 850,625 1050,610 1200,650",
  "300,600 340,545 380,450 400,380 430,320 500,285 600,270",
  "430,320 380,260 420,200 520,165 620,150 720,155 850,170 1000,190 1120,230",
  "1120,230 1160,320 1150,430 1180,540 1200,650",
  "600,270 760,285 900,300 1020,340 1150,430",
  "500,285 575,365 635,435 640,500 600,545",
  "680,600 760,545 880,530 1000,500 1150,440"];
 m.r=26;
 m.seg=m.paths.flatMap(p=>{const q=p.split(" ").map(s=>s.split(",").map(Number));return q.slice(1).map((b,i)=>[q[i],b]);});
 const move=(from,to,x,y,ax,ay)=>{
  const e=((MAPS[from]||{}).exits||[]).find(e=>e.to===to);
  if(e){e.x=x;e.y=y;e.ax=ax;e.ay=ay;}
 };
 move("jade","village",150,600,930,470);
 move("village","jade",1070,560,300,600);
 move("jade","lago",1200,650,300,640);
 move("lago","jade",180,590,1080,618);
 move("jade","forest",685,612,590,612);
 move("forest","jade",705,545,450,590);
 if(typeof EXITS!=="undefined"&&typeof NAMES_M!=="undefined")
  EXITS.jade=(m.exits||[]).map(e=>[e.x,e.y,NAMES_M[e.to]||e.to]);
 if(typeof NPCS!=="undefined")for(const n of NPCS)
  if(n[2]==="jade"&&n[1]==="Guardiana de Jade"){n[3]=625;n[4]=505;}
 if(typeof BOSSES!=="undefined"){
  const home={"Raíz del Origen":[620,440],
   "Gumiho de Nueve Colas":[420,255],
   "Quetzalcóatl de Jade":[1020,215],
   "Mapinguari de Jade":[1165,505]};
  for(const b of BOSSES)if(b.zone==="jade"&&home[b.name]){[b.x,b.y]=home[b.name];}
 }
 if(typeof HIDDEN!=="undefined"&&HIDDEN.jade)
  HIDDEN.jade=[[470,265,"miel_jade"],[1000,500,"semilla_jade"]];
 if(typeof ZONE_INFO!=="undefined"&&ZONE_INFO.jade)
  ZONE_INFO.jade.entry=[720,606];
 const w=state.w;
 if(w.map==="jade"&&!walkable(m,w.x,w.y)&&typeof nearestPathPoint==="function"){
  const p=nearestPathPoint(m,w.x,w.y);if(p){w.x=Math.round(p.x);w.y=Math.round(p.y);}}
})();

// Ruta principal sobre lo dibujado y caminos anchos (v107): Nero reportó
// que se anda mal, que los caminos dibujados no son transitables y que las
// zonas nuevas son sosas/pequeñas. Causa comprobada superponiendo los
// corredores al arte: en Puerto y Jade la línea transitables cruzaba
// bosque, casas y copas mientras el sendero de tierra/adoquín dibujado
// quedaba fuera, y el radio era 24-26 (corredor de ~50px para un sprite
// de ~50px: atasco constante en bordes). Aquí la ruta Bosque de Ceniza
// <-> Puerto Lunaria <-> Bosque de Jade se retraza sobre los senderos
// que el arte realmente dibuja y se ensancha (42/36/40). Sin expansión.
(function(){
 const set=(k,paths,r)=>{
  const m=MAPS[k];if(!m)return null;
  m.paths=paths;m.r=r;
  m.seg=paths.flatMap(p=>{const q=p.split(" ").map(s=>s.split(",").map(Number));return q.slice(1).map((b,i)=>[q[i],b]);});
  return m;
 };
 const move=(from,to,x,y,ax,ay)=>{
  const e=((MAPS[from]||{}).exits||[]).find(e=>e.to===to);
  if(e){e.x=x;e.y=y;if(ax!==undefined){e.ax=ax;e.ay=ay;}}
 };
 const npc=(zone,home)=>{if(typeof NPCS!=="undefined")for(const n of NPCS)
  if(n[2]===zone&&home[n[1]])[n[3],n[4]]=home[n[1]];};
 const boss=(zone,home)=>{if(typeof BOSSES!=="undefined")for(const b of BOSSES)
  if(b.zone===zone&&home[b.name])[b.x,b.y]=home[b.name];};

 // Bosque de Ceniza: la red de piedra/tierra dibujada, con los ramales
 // del sur y suroeste que se veían pero no se podían pisar.
 set("forest",[
  "130,625 250,620 330,645 460,635 590,618 660,580 720,545 800,515 880,540 960,600 1060,615 1160,610",
  "330,645 385,575 405,510 450,450 478,390 472,320 466,250 466,185",
  "385,185 466,185 548,185",
  "115,240 230,262 360,258 466,242 600,258 690,238 760,205 800,172",
  "800,515 835,455 820,390 812,325 800,260 800,200",
  "812,325 900,270 1000,245 1100,238 1228,235",
  "880,540 905,475 960,445 1040,420 1120,400 1190,340 1228,275",
  "590,618 615,675 650,725",
  "250,620 210,565 180,510"],42);

 // Puerto Lunaria: sendero de tierra de la cueva al puente norte, bajada
 // a la plaza oeste, puente sur y plaza este de adoquín, calle norte a
 // la Aldea Minera y muelle. Nada de cruzar bosque ni tejados.
 set("village",[
  "135,90 165,140 205,185 190,235 250,278 345,308 440,332 530,328 605,302 660,275 712,248 765,258 845,272 925,302 968,355 988,425 960,485 930,470",
  "345,308 335,372 365,432 425,478 475,522 548,545 645,522 745,472 872,458 960,488 1075,532 1180,545",
  "365,432 292,458 218,478",
  "925,302 962,242 1002,208 1028,152 1038,82 1045,45",
  "872,458 952,432 1032,452 1115,482 1180,545",
  "930,488 908,542"],36);
 npc("village",{"Mercader rebelde":[548,532],"Forjador de almas":[662,502],
  "Anciano mentor":[530,332],"Guardia del clan":[1002,212],
  "Huérfano":[872,462],"Recolectora de moras":[408,492],
  "Pescadora":[440,338],"Niño del puerto":[908,542],
  "Herborista":[800,462],"Marinero viejo":[1045,545],
  "Carpintera":[990,522],"Mendiga sabia":[345,312],
  "Vendedor de mapas":[968,360],"Lavandera":[288,268]});
 boss("village",{"Kappa del Puente":[645,512]});
 move("village","jade",1205,560,300,600);
 move("forest","village",200,650,408,492);
 move("village","forest",135,90,250,628);

 // Bosque de Jade: senderos dibujados (puente de madera oeste, escaleras,
 // orilla norte del estanque, puente de piedra, camino sur y bajada este),
 // sin corredores sobre copas ni dentro del agua.
 set("jade",[
  "150,600 300,598 435,585 545,565 625,545 700,598 850,605 985,580 1085,545 1160,520",
  "300,598 345,505 300,452 245,405 175,428 120,448",
  "175,428 230,375 300,345 420,330 540,345 640,400 645,470 625,545",
  "120,155 200,168 275,182 340,188 430,180 525,190 600,215 600,275 588,345 620,400",
  "600,215 612,140 620,60",
  "640,400 735,362 845,348 950,362 1015,405 1085,470 1160,520",
  "950,362 985,300 1052,262 1122,205 1185,150",
  "985,580 925,600 880,578 855,605"],40);
 npc("jade",{"Guardiana de Jade":[645,505]});
 boss("jade",{"Raíz del Origen":[628,452],"Gumiho de Nueve Colas":[430,205],
  "Quetzalcóatl de Jade":[1052,268],"Mapinguari de Jade":[1152,505]});
 if(typeof HIDDEN!=="undefined"&&HIDDEN.jade)
  HIDDEN.jade=[[500,195,"miel_jade"],[1085,548,"semilla_jade"]];
 move("jade","village",150,600,930,470);
 move("jade","lago",1160,520,300,640);
 move("lago","jade",180,590,1085,552);
 move("jade","forest",700,598,590,612);
 move("forest","jade",720,545,450,590);

 for(const k of ["forest","village","jade"])
  if(typeof EXITS!=="undefined"&&typeof NAMES_M!=="undefined"&&MAPS[k])
   EXITS[k]=(MAPS[k].exits||[]).map(e=>[e.x,e.y,NAMES_M[e.to]||e.to]);
 const w=state.w,m=MAPS[w.map];
 if(m&&["forest","village","jade"].includes(w.map)&&!walkable(m,w.x,w.y)
    &&typeof nearestPathPoint==="function"){
  const p=nearestPathPoint(m,w.x,w.y);if(p){w.x=Math.round(p.x);w.y=Math.round(p.y);}}
})();

// Suelo libre tipo FF en la ruta principal (v107, aclaración de Nero):
// el arte está bien, se juega mal con corredores estrechos obligatorios.
// En Bosque de Ceniza, Puerto Lunaria y Bosque de Jade se camina libre
// por hierba, suelo y plaza; solo bloquean agua, casas, árboles grandes
// y bordes. Los puentes son excepción transitable sobre el agua. Los
// caminos de arriba quedan como referencia (llegadas, espejos de las
// pantallas nuevas y vuelta al suelo si una partida vieja quedó en agua).
(function(){
 const C=(x,y,r)=>({c:[x,y,r]}), R=(a,b,c,d)=>({r:[a,b,c,d]}),
       P=pts=>({p:pts}), B=(a,b,c,d,r)=>({b:[a,b,c,d,r]});
 // Desierto Rojo y Tierras Áridas (v110) comparten arte (desert.webp,
 // Áridas con tinte): mismo suelo libre para las dos. Lago oeste con su
 // isla del templo bloqueado entero (no hay paso dibujado a la isla),
 // río sur bajo el puente, agua NE, acantilados del norte, las dos
 // mesetas centrales, caras de la meseta NE (su cima solo por la
 // escalera dibujada, como bridge), columnas de las ruinas, garganta y
 // canal SE, casas del pueblo SE, monumento y árboles grandes del SO.
 // Libres: orilla este y sendero dibujado, hierba SO, puente sur, arena
 // central/este, ruinas por su base, plaza del pueblo y cima NE.
 const DESERT={bounds:[40,45,1305,720],obs:[
   P([[0,60],[95,18],[175,32],[265,22],[365,28],[435,52],[472,102],
      [525,150],[548,208],[545,265],[552,322],[552,385],[525,445],
      [475,495],[402,532],[362,548],[300,562],[262,538],[208,492],
      [148,442],[88,408],[0,388]]),
   P([[298,580],[432,580],[448,655],[432,756],[252,756],[272,662],[285,605]]),
   P([[1155,0],[1344,0],[1344,62],[1248,58],[1185,38],[1160,20]]),
   P([[552,0],[1008,0],[1012,92],[960,105],[860,110],[760,105],
      [690,88],[630,70],[580,45],[555,25]]),
   P([[975,40],[1052,40],[1052,88],[1050,185],[1032,278],[998,288],[982,195]]),
   P([[1052,88],[1252,88],[1252,185],[1205,218],[1085,218],[1050,185]]),
   P([[1242,140],[1344,130],[1344,412],[1292,405],[1262,300],[1248,215]]),
   P([[640,210],[665,160],[720,138],[800,138],[840,165],[855,205],
      [875,172],[908,178],[922,240],[908,332],[855,340],[852,368],
      [775,382],[718,362],[660,335],[638,275]]),
   P([[535,560],[560,500],[600,445],[655,418],[730,410],[775,438],
      [798,500],[795,570],[760,612],[685,625],[610,618],[555,600]]),
   P([[845,535],[905,490],[955,455],[978,492],[948,562],[928,652],
      [918,756],[792,756],[818,665],[852,592]]),
   R(1012,478,1108,648),R(1110,515,1182,595),R(1180,440,1260,550),
   R(1205,515,1320,625),R(1080,600,1155,680),R(1185,585,1275,675),
   R(0,438,58,550),
   ...[[1062,252,26],[1135,260,30],[1222,242,24],[1038,302,20],
       [1198,332,22],[1138,348,16],[965,285,18],[128,512,18],
       [45,668,44],[128,652,38],[192,678,34],[248,658,26]].map(a=>C(...a))],
  bridges:[B(288,558,444,558,30),B(1160,78,1160,232,26)]};
 const FREE={
  desert:DESERT, aridas:DESERT,
  forest:{bounds:[45,55,1300,725],obs:[
   P([[555,405],[650,385],[705,455],[770,545],[830,640],[875,756],[715,756],[655,645],[600,545],[560,470]]),
   ...[[150,130,45],[330,150,40],[790,120,45],[1010,130,45],[1210,140,45],
       [270,330,45],[520,330,40],[700,320,45],[930,320,50],[1150,330,50],
       [300,520,45],[555,500,40],[1080,520,50],[760,675,45],[1010,690,40],
       [140,430,40]].map(a=>C(...a))],
   bridges:[B(660,580,850,495,56)]},
  village:{bounds:[40,45,1305,720],obs:[
   P([[430,605],[650,590],[760,545],[880,588],[1050,608],[1240,598],[1344,540],[1344,756],[0,756],[0,668],[200,640],[360,622]]),
   P([[1215,170],[1344,110],[1344,560],[1240,598],[1248,478],[1225,330]]),
   P([[505,0],[590,0],[640,120],[700,210],[790,300],[800,420],[740,470],[690,400],[650,300],[590,200],[540,90]]),
   P([[700,472],[885,472],[900,562],[760,562],[705,542]]),
   R(425,425,520,525),R(520,395,605,490),R(600,385,690,485),
   R(935,355,1025,460),R(1035,375,1120,475),R(1085,255,1185,390),
   R(985,445,1075,535),R(1075,475,1175,555),
   ...[[210,120,45],[330,150,50],[450,180,45],[250,300,45],[380,285,40],
       [180,430,45],[300,500,45],[760,150,45],[900,140,45],[1050,120,40],
       [820,300,35]].map(a=>C(...a))],
   bridges:[B(660,275,770,240,42),B(720,472,900,458,40),
            B(560,578,662,642,30),B(905,548,1012,628,30)]},
  jade:{bounds:[40,45,1305,725],obs:[
   {e:[868,455,212,96]},
   P([[238,0],[348,0],[372,140],[400,280],[470,400],[600,470],[620,522],[500,522],[410,430],[340,320],[300,180],[260,60]]),
   P([[845,562],[950,562],[960,756],[850,756]]),
   ...[[140,90,45],[470,110,40],[720,140,50],[950,120,45],[300,300,45],
       [560,320,45],[870,270,45],[1230,330,45],[240,490,45],[820,520,45],
       [1120,490,50],[390,640,45],[640,660,45],[1080,640,45],
       [1240,600,40]].map(a=>C(...a))],
   bridges:[B(585,472,688,428,42),B(852,602,948,572,36),B(282,202,378,172,38)]},
  // Lago de la Luna (v108): orillas libres, agua del lago y del canal
  // este bloqueada; isla de ruinas transitable por las piedras y puente
  // de piedra sobre el canal. Sus pantallas espejo heredan los bloqueos.
  lago:{bounds:[40,45,1305,720],obs:[
   P([[270,205],[420,190],[580,198],[680,225],[745,285],[772,380],[750,480],[680,560],[610,600],[520,608],[440,612],[355,612],[265,560],[225,470],[212,380],[228,290]]),
   P([[790,318],[900,330],[1050,322],[1200,330],[1344,318],[1344,392],[1180,385],[1030,392],[920,385],[815,378],[778,350]]),
   R(945,285,1155,335),R(995,498,1115,578),
   ...[[45,285,40],[215,360,46],[55,450,44],[150,640,42],[775,478,48],
       [1015,478,48],[855,118,46],[760,70,44],[1120,75,44],[1245,140,44],
       [330,85,44],[520,80,44],[90,120,44],[880,665,48],[1010,690,46],
       [1180,655,48],[640,700,44],[420,705,44]].map(a=>C(...a))],
   clear:[P([[345,480],[380,425],[470,410],[540,440],[550,500],[490,550],[400,552],[352,520]])],
   bridges:[B(260,588,365,525,30),B(883,320,883,470,38),B(1185,285,1185,400,30)]},
  // Puerto del Sol (v108): plaza, calles, playa y muelles libres; mar y
  // casas bloqueados, muelles de madera y del faro transitables.
  sol:{bounds:[40,45,1305,720],obs:[
   P([[1060,0],[1344,0],[1344,756],[700,756],[720,650],[800,610],[900,585],[1010,555],[1080,520],[1120,470],[1085,420],[1035,380],[1015,300],[1045,200],[1050,90]]),
   P([[0,600],[780,600],[760,756],[0,756]]),
   R(0,100,255,195),
   ...[[430,55,525,175],[590,15,700,185],[700,70,800,185],[880,150,975,265],
       [65,235,195,345],[345,225,465,345],[540,310,665,435],[695,255,800,375],
       [800,255,905,375],[905,260,985,370],[255,385,430,535],
       [1175,395,1245,545]].map(a=>R(...a)),
   ...[[35,255,30],[95,480,32],[705,305,28],[40,60,36],[320,300,26]].map(a=>C(...a))],
   bridges:[B(975,215,1120,215,26),B(975,290,1110,290,26),
            B(990,460,1195,520,42),B(865,605,1005,525,26),
            B(870,650,1070,580,30),B(435,585,435,695,32)]},
 };
 for(const[k,f]of Object.entries(FREE))if(MAPS[k])MAPS[k].free=f;
 const segD=(x,y,a,b,c,d)=>{const dx=c-a,dy=d-b,
   t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
   return Math.hypot(x-a-t*dx,y-b-t*dy);};
 const inPoly=(x,y,p)=>{let inside=false;
   for(let i=0,j=p.length-1;i<p.length;j=i++){
     const[xi,yi]=p[i],[xj,yj]=p[j];
     if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside;}
   return inside;};
 const blocked=(f,x,y)=>f.obs.some(o=>
   o.c?Math.hypot(x-o.c[0],y-o.c[1])<o.c[2]
   :o.r?x>o.r[0]&&x<o.r[2]&&y>o.r[1]&&y<o.r[3]
   :o.e?((x-o.e[0])/o.e[2])**2+((y-o.e[1])/o.e[3])**2<1
   :inPoly(x,y,o.p));
 const prevWalkable=walkable;
 walkable=function(m,x,y){
   if(!m||!m.free)return prevWalkable(m,x,y);
   const f=m.free,[x1,y1,x2,y2]=f.bounds;
   if(x<x1||x>x2||y<y1||y>y2)return false;
   if(f.bridges.some(b=>segD(x,y,b.b[0],b.b[1],b.b[2],b.b[3])<=b.b[4]))return true;
   if((f.clear||[]).some(o=>blocked({obs:[o]},x,y)))return true;
   return !blocked(f,x,y);
 };
 // Entidades que caían dentro de una casa/árbol con el suelo libre.
 const npc=(zone,home)=>{if(typeof NPCS!=="undefined")for(const n of NPCS)
  if(n[2]===zone&&home[n[1]])[n[3],n[4]]=home[n[1]];};
 npc("village",{"Recolectora de moras":[412,502],"Vendedor de mapas":[928,382],
  "Carpintera":[972,556],"Marinero viejo":[1045,562]});
 if(typeof BOSSES!=="undefined")for(const b of BOSSES)
  if(b.zone==="jade"&&b.name==="Mapinguari de Jade"){b.x=1100;b.y=548;}
 const e=((MAPS.jade||{}).exits||[]).find(e=>e.to==="lago");
 if(e){e.x=1185;e.y=545;}
 if(typeof EXITS!=="undefined"&&typeof NAMES_M!=="undefined"&&MAPS.jade)
  EXITS.jade=(MAPS.jade.exits||[]).map(e=>[e.x,e.y,NAMES_M[e.to]||e.to]);
 // v108: jefes/salidas de Lago y Sol que caían en el agua con suelo libre.
 if(typeof BOSSES!=="undefined")for(const b of BOSSES){
  if(b.zone==="lago"&&b.name==="Bakunawa Devorador de Lunas"){b.x=1040;b.y=262;}
  if(b.zone==="lago"&&b.name==="Mishipeshu del Lago"){b.x=1130;b.y=425;}}
 const mv=(from,to,x,y,ax,ay)=>{const q=((MAPS[from]||{}).exits||[])
  .find(q=>q.to===to);if(q){q.x=x;q.y=y;if(ax!==undefined){q.ax=ax;q.ay=ay;}}};
 mv("lago","sol",1235,415);
 mv("sol","aridas",1000,85);
 const ice=((MAPS.ice||{}).exits||[]).find(q=>q.to==="lago");
 if(ice){ice.ax=1000;ice.ay=430;}
 const ar=((MAPS.aridas||{}).exits||[]).find(q=>q.to==="sol");
 if(ar){ar.ax=995;ar.ay=150;}
 if(typeof HIDDEN!=="undefined"&&HIDDEN.lago)
  HIDDEN.lago=HIDDEN.lago.map(h=>h[2]==="perla"?[460,632,h[2]]:h);
 for(const k of ["lago","sol"])
  if(typeof EXITS!=="undefined"&&typeof NAMES_M!=="undefined"&&MAPS[k])
   EXITS[k]=(MAPS[k].exits||[]).map(e=>[e.x,e.y,NAMES_M[e.to]||e.to]);
 // v110: salidas/NPC/jefes/cofres de Desierto y Áridas que caían en el
 // lago, la isla del templo, las mesetas o los tejados con suelo libre.
 // Los caminos de referencia se retraza sobre suelo firme (llegadas,
 // espejos y rescate de partidas viejas); las pantallas espejo y las
 // salidas del centro al anillo se ajustan en mapas-grandes.js.
 for(const k of ["desert","aridas"]){
  const m=MAPS[k];if(!m)continue;
  m.paths=[
   "95,430 120,480 180,520 255,560 365,558 460,560 520,490 558,410 570,320 580,230 600,150 605,85",
   "558,410 700,398 850,402 1000,388 1150,388 1285,470",
   "1000,388 1090,320 1160,232 1160,95 1090,85",
   "850,402 975,505 985,600 1045,685 1168,700"];
  m.seg=m.paths.flatMap(p=>{const q=p.split(" ").map(t=>t.split(",").map(Number));
   return q.slice(1).map((b,i)=>[q[i],b]);});
 }
 mv("desert","city",60,520);
 mv("desert","aridas",1210,395,1020,360);
 mv("aridas","desert",60,620,1140,368);
 mv("aridas","sol",1280,445);
 mv("aridas","cordillera",1090,85);
 const ax=(from,to,x,y)=>{const q=((MAPS[from]||{}).exits||[])
  .find(q=>q.to===to);if(q){q.ax=x;q.ay=y;}};
 ax("city","desert",185,500);
 ax("sol","aridas",950,420);
 ax("cordillera","aridas",1185,75);
 npc("desert",{"Noa, exploradora":[585,360]});
 if(typeof BOSSES!=="undefined")for(const b of BOSSES)
  if(b.zone==="desert"&&b.name==="Anubis del Desierto"){b.x=990;b.y=515;}
 if(typeof HIDDEN!=="undefined"&&HIDDEN.desert)
  HIDDEN.desert=[[150,565,"corazon_brasa"],[660,92,"eter_mayor"]];
 for(const k of ["desert","aridas"])
  if(typeof EXITS!=="undefined"&&typeof NAMES_M!=="undefined"&&MAPS[k])
   EXITS[k]=(MAPS[k].exits||[]).map(e=>[e.x,e.y,NAMES_M[e.to]||e.to]);
 // Deslizamiento contra obstáculos: sin tirón al camino (eso pegaba al
 // personaje a la línea vieja al rozar un árbol o una casa).
 const prevTryMove=tryMove;
 tryMove=function(m,w,dx,dy,s){
   if(!m||!m.free)return prevTryMove(m,w,dx,dy,s);
   if(!walkable(m,w.x,w.y)){
     // Si una partida vieja o un borde te deja dentro de un bloqueo,
     // salir siempre es posible: nunca quedarse atrapado sobre un NPC.
     const esc=[[dx,dy],[dx,0],[0,dy],[-dx,-dy],[0,-dy],[-dx,0],[-dy,dx],[dy,-dx]];
     for(const[tx,ty]of esc){if(!tx&&!ty)continue;
       const nx=w.x+tx*s,ny=w.y+ty*s*.92;
       if(walkable(m,nx,ny)){w.x=nx;w.y=ny;return true;}}
     if(typeof nearestPathPoint==="function"){
       const p=nearestPathPoint(m,w.x,w.y);
       if(p){const gx=p.x-w.x,gy=p.y-w.y,gd=Math.hypot(gx,gy);
         if(gd>.5){w.x+=gx/gd*Math.min(s,gd);w.y+=gy/gd*Math.min(s,gd);return true;}}}
     return false;
   }
   const tries=[[dx,dy],[dx,0],[0,dy],[-dy,dx],[dy,-dx],
                [dx,dy*.4],[dx*.4,dy],[-dy*.6,dx*.6],[dy*.6,-dx*.6]];
   for(const[tx,ty]of tries){
     if(!tx&&!ty)continue;
     const nx=w.x+tx*s,ny=w.y+ty*s*.92;
     if(walkable(m,nx,ny)){w.x=nx;w.y=ny;return true;}
   }
   return false;
 };
 const w=state.w,m=MAPS[w.map];
 if(m&&m.free&&!walkable(m,w.x,w.y)){
  // En Desierto/Áridas una partida vieja podía quedar en la isla del
  // templo o en una meseta: vuelta a la entrada de la zona, no al
  // camino más cercano (que también podía caer en el lago).
  if(w.map==="desert"){w.x=180;w.y=470;}
  else if(w.map==="aridas"){w.x=250;w.y=590;}
  else if(typeof nearestPathPoint==="function"){
   const p=nearestPathPoint(m,w.x,w.y);
   if(p){w.x=Math.round(p.x);w.y=Math.round(p.y);}}}
})();
