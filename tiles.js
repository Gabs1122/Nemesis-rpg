// Mapas de tiles cenitales de cero (v111, pedido de Nero 2026-12-29):
// el arte anterior de Bosque de Ceniza y Puerto Lunaria se bloquea y se
// sustituye por mapas sencillos tipo FF clásico, vista desde arriba,
// dibujados tile a tile por código con arte propio. Lo que se ve es lo
// que bloquea: hierba, caminos, plaza y puentes se caminan; árboles,
// agua, casas y rocas no. Sin imagen anterior debajo ni superpuesta.
// Las pantallas del Bosque usan el mismo mapa de tiles volteado, con su
// colisión volteada igual, para que tampoco quede arte viejo en el anillo.
(function(){
 const TS=48, GW=28, GH=16;
 const FOREST=[
 "TTTTTTTTTsTTTTTTTTTTTTTTTTTT",
 "T......ssassTTTTT..........T",
 "T.TTTT.sssssTTTTT...TTTTT..T",
 "T.TTTT.sspss.f......TTTTT..T",
 "T...p....p.....~~.......p..T",
 "p...pppfpppppppppppfppppp..p",
 "T.TTp....pTT...~~....TTTp..T",
 "T.TTp...mpTT...~~....TTTp..T",
 "T.TTp....p.....==.......p..T",
 "T...p~~..p.....~~.....sops.T",
 "T...pm~..pppppppppmppppppo.T",
 "T..TpT...p..f.====.....TpT.T",
 "T..TpTf..pTTT..~~...f..TpT.T",
 "T.ppppppppppppp==ppppppppp.T",
 "T..............~~.TTTT.....T",
 "TTTTpTTTTTTTTTTTTTpTTTTTpTTT"];
 const VILLAGE=[
 "TTpTTTTTTTTTTTTTTTTTTpTTTTTT",
 "T.....T........T.....p.....T",
 "p.pppppppppppppppppppp.....T",
 "T.p.RRRR..p.RRRR.....p.CCC.T",
 "T.p.HHDH..p.HHDHRRR..p.HDH.T",
 "T.p....T..p...f.HDH..p.....T",
 "T.ppplppppppppppppppfppppT.T",
 "T.p...fPPlpPPPPPPb...p.....T",
 "T.p.RRRPPPpPPWPPPP..RRRR...T",
 "T.p.HDHPPPpPPPPPPP..HHDH...T",
 "T.pT...RbRRPPPPPlP...pb...TT",
 "T.p....HHHDPPPPPPP==.p..pppp",
 "T.p###......~==~~~==.......T",
 "~~~~~~~~~~~~~~~~~~==~~~~~~~~",
 "~~~~~~~~~~~~~~~~~~==~~~~~~~~",
 "~~~~~~~~~~~~~~~~~~~~~~~~~~~~"];
 const SOLID=new Set("T~HRCWob#".split(""));
 const hash=(i,j)=>((i*37+j*61)%13)/13;

 function paintTile(c,ch,i,j,zone){
  const x=i*TS,y=j*TS,h=hash(i,j);
  const grass=zone==="village"?"#4a8a44":"#3d7040";
  const grass2=zone==="village"?"#3f7d3c":"#345f38";
  c.fillStyle=(i+j)%2?grass:grass2;c.fillRect(x,y,TS,TS);
  if(h>.55){c.fillStyle="#00000018";c.fillRect(x+6+h*20,y+30,14,4);}
  if(h<.3){c.fillStyle="#ffffff14";c.fillRect(x+8,y+8+h*24,10,3);}
  const dirt=()=>{c.fillStyle="#9a7a4e";c.fillRect(x,y,TS,TS);
    c.fillStyle="#8a6a42";c.fillRect(x,y+TS-6,TS,6);
    c.fillStyle="#b08c5c";for(let n=0;n<4;n++)c.fillRect(x+6+((i*13+n*17)%34),y+7+((j*11+n*19)%32),5,4);};
  switch(ch){
   case ".":break;
   case "f":c.fillStyle="#e8e4f2";for(let n=0;n<5;n++)c.fillRect(x+8+(n*9)%32,y+10+(n*13)%28,4,4);
     c.fillStyle="#e06a9a";for(let n=0;n<3;n++)c.fillRect(x+14+(n*11)%24,y+16+(n*7)%20,4,4);break;
   case "m":c.fillStyle="#7a4a8a";c.beginPath();c.arc(x+18,y+26,9,Math.PI,0);c.fill();
     c.fillStyle="#d8c8e8";c.fillRect(x+15,y+26,6,10);break;
   case "p":dirt();break;
   case "P":c.fillStyle=(i+j)%2?"#8d8fa3":"#7d7f93";c.fillRect(x,y,TS,TS);
     c.strokeStyle="#5d5f73";c.lineWidth=2;c.strokeRect(x+1,y+1,TS-2,TS-2);
     c.beginPath();c.moveTo(x+TS/2,y);c.lineTo(x+TS/2,y+TS);c.stroke();break;
   case "s":c.fillStyle=(i+j)%2?"#6d7186":"#5f6378";c.fillRect(x,y,TS,TS);
     c.strokeStyle="#43465a";c.lineWidth=2;c.strokeRect(x+2,y+2,TS-4,TS-4);break;
   case "a":c.fillStyle="#5f6378";c.fillRect(x,y,TS,TS);
     c.fillStyle="#cfd6ea";c.fillRect(x+14,y+16,20,16);
     c.fillStyle="#8fd0ff";c.beginPath();c.arc(x+24,y+14,7,0,7);c.fill();break;
   case "~":c.fillStyle="#1d4e7a";c.fillRect(x,y,TS,TS);
     c.fillStyle="#2a6a9e";c.fillRect(x,y,TS,10);
     c.strokeStyle="#7fc4e8";c.lineWidth=2;c.beginPath();
     c.moveTo(x+6,y+18+h*14);c.lineTo(x+20,y+18+h*14);
     c.moveTo(x+26,y+32-h*10);c.lineTo(x+42,y+32-h*10);c.stroke();break;
   case "=":c.fillStyle="#8a5f36";c.fillRect(x,y,TS,TS);
     c.fillStyle="#a3743f";for(let n=0;n<4;n++)c.fillRect(x,y+n*12+2,TS,8);
     c.fillStyle="#5f3f20";c.fillRect(x,y,4,TS);c.fillRect(x+TS-4,y,4,TS);break;
   case "T":c.fillStyle="#4a3220";c.fillRect(x+20,y+30,8,16);
     c.fillStyle=zone==="village"?"#2c5f2e":"#274a34";
     c.beginPath();c.arc(x+24,y+22,21,0,7);c.fill();
     c.fillStyle=zone==="village"?"#37753a":"#315c40";
     c.beginPath();c.arc(x+16,y+16,13,0,7);c.arc(x+32,y+14,12,0,7);c.fill();
     if(zone!=="village"&&h>.5){c.fillStyle="#9aa0a8";
       c.beginPath();c.arc(x+24,y+10,9,0,7);c.fill();}break;
   case "o":c.fillStyle="#6d7186";c.beginPath();
     c.moveTo(x+8,y+40);c.lineTo(x+16,y+16);c.lineTo(x+34,y+12);
     c.lineTo(x+42,y+40);c.closePath();c.fill();
     c.fillStyle="#8d91a6";c.fillRect(x+16,y+16,10,6);break;
   case "R":case "C":c.fillStyle=ch==="C"?"#3a5a9e":"#9e3a34";c.fillRect(x,y,TS,TS);
     c.fillStyle=ch==="C"?"#2c467c":"#7c2c28";
     for(let n=0;n<4;n++)c.fillRect(x,y+n*12+8,TS,4);
     if(ch==="C"){c.fillStyle="#e8e4d2";c.fillRect(x+21,y+10,6,22);
       c.fillRect(x+15,y+17,18,6);}break;
   case "H":case "D":c.fillStyle="#d8c8a8";c.fillRect(x,y,TS,TS);
     c.fillStyle="#b8a482";c.fillRect(x,y+TS-8,TS,8);
     if(ch==="D"){c.fillStyle="#4a3220";c.fillRect(x+14,y+10,20,TS-10);
       c.fillStyle="#ffd45a";c.fillRect(x+29,y+28,4,4);}
     else{c.fillStyle="#7fc4e8";c.fillRect(x+14,y+14,20,16);
       c.strokeStyle="#4a3220";c.lineWidth=3;c.strokeRect(x+14,y+14,20,16);}break;
   case "W":c.fillStyle="#6d7186";c.beginPath();c.arc(x+24,y+28,16,0,7);c.fill();
     c.fillStyle="#1d4e7a";c.beginPath();c.arc(x+24,y+28,10,0,7);c.fill();
     c.fillStyle="#8a5f36";c.fillRect(x+8,y+6,5,18);c.fillRect(x+35,y+6,5,18);
     c.fillStyle="#9e3a34";c.fillRect(x+5,y,38,8);break;
   case "b":c.fillStyle="#8a5f36";c.fillRect(x+10,y+14,28,28);
     c.strokeStyle="#5f3f20";c.lineWidth=3;c.strokeRect(x+10,y+14,28,28);
     c.beginPath();c.moveTo(x+10,y+14);c.lineTo(x+38,y+42);c.stroke();break;
   case "l":c.fillStyle="#3a3a44";c.fillRect(x+22,y+16,4,28);
     c.fillStyle="#ffd45a";c.beginPath();c.arc(x+24,y+12,7,0,7);c.fill();break;
   case "#":c.fillStyle="#8a5f36";c.fillRect(x,y+20,TS,5);c.fillRect(x,y+32,TS,5);
     c.fillRect(x+6,y+14,6,28);c.fillRect(x+36,y+14,6,28);break;
  }
 }
 function render(grid,zone,tint){
  const cv2=document.createElement("canvas");
  cv2.width=GW*TS;cv2.height=GH*TS;
  const c=cv2.getContext("2d");
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)paintTile(c,grid[j][i],i,j,zone);
  if(tint){c.fillStyle=tint;c.fillRect(0,0,cv2.width,cv2.height);}
  cv2.complete=true;cv2.naturalWidth=cv2.width;cv2.naturalHeight=cv2.height;
  return cv2;
 }
 const mirror=(grid,mode)=>{
   let g=grid.slice();
   if(mode.includes("y"))g=g.reverse();
   if(mode.includes("x"))g=g.map(r=>r.split("").reverse().join(""));
   return g;};

 const ROUTES={
  forest:["216,648 456,648 456,264 216,264","456,648 456,168","216,504 1176,504 1176,264","696,648 696,552"],
  village:["120,96 120,624 456,624","120,312 1248,312","504,552 504,360 1008,360 1008,72","888,552 1200,552"]};
 const segOf=paths=>paths.flatMap(p=>{const q=p.split(" ")
   .map(s=>s.split(",").map(Number));return q.slice(1).map((b,i)=>[q[i],b]);});

 function apply(zone,grid,paintZone,tint){
  const m=MAPS[zone];if(!m)return;
  m.tileGrid=grid;
  const img=render(grid,paintZone,tint);
  m.image=img;
  try{m.img=img.toDataURL();}catch(e){}
 }
 apply("forest",FOREST,"forest");
 apply("village",VILLAGE,"village");
 // Pantallas del anillo del Bosque: mismo mapa de tiles volteado.
 const SCREENS={forest_noroeste:["x","rgba(70,40,110,.10)"],
   forest_noreste:["y","rgba(30,80,60,.10)"],
   forest_sur:["xy","rgba(90,50,20,.10)"]};
 for(const[zone,[mode,tint]]of Object.entries(SCREENS))
   apply(zone,mirror(FOREST,mode),"forest",tint);
 for(const[zone,paths]of Object.entries(ROUTES)){
   MAPS[zone].paths=paths;MAPS[zone].seg=segOf(paths);}
 for(const[zone,[mode]]of Object.entries(SCREENS)){
   const f=([x,y])=>[mode.includes("x")?1344-x:x,mode.includes("y")?756-y:y];
   MAPS[zone].seg=MAPS.forest.seg.map(([a,b])=>[f(a),f(b)]);
   MAPS[zone].paths=MAPS[zone].seg.map(([a,b])=>a.join(",")+ " "+b.join(","));}

 const tileWalk=(m,x,y)=>{
   const g=m.tileGrid;
   for(const[px,py]of[[x-10,y-4],[x+10,y-4],[x-10,y+5],[x+10,y+5]]){
     const i=Math.floor(px/TS),j=Math.floor(py/TS);
     if(i<0||j<0||i>=GW||j>=GH||SOLID.has(g[j][i]))return false;}
   return true;};
 const prevWalkable=walkable;
 walkable=function(m,x,y){
   if(m&&m.tileGrid)return tileWalk(m,x,y);
   return prevWalkable(m,x,y);};

 // Todo lo que caiga en un tile sólido con el mapa nuevo se recoloca en
 // el suelo firme más cercano: vecinos, jefes, cofres, salidas, llegadas
 // desde otras zonas y la posición guardada. Nada se borra.
 const snap=(zone,x,y)=>{
   const m=MAPS[zone];if(!m||!m.tileGrid||tileWalk(m,x,y))return[x,y];
   let best=null,bd=1e9;
   for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){
     const cx=i*TS+TS/2,cy=j*TS+TS/2;
     if(!tileWalk(m,cx,cy))continue;
     const d=Math.hypot(cx-x,cy-y);if(d<bd){bd=d;best=[cx,cy];}}
   return best||[x,y];};
 const TILE_ZONES=["forest","village",...Object.keys(SCREENS)];
 for(const zone of TILE_ZONES){
   if(typeof NPCS!=="undefined")for(const n of NPCS)
     if(n[2]===zone)[n[3],n[4]]=snap(zone,n[3],n[4]);
   if(typeof BOSSES!=="undefined")for(const b of BOSSES)
     if(b.zone===zone)[b.x,b.y]=snap(zone,b.x,b.y);
   if(typeof HIDDEN!=="undefined"&&HIDDEN[zone])
     HIDDEN[zone]=HIDDEN[zone].map(h=>[...snap(zone,h[0],h[1]),h[2]]);
   for(const e of MAPS[zone].exits||[])[e.x,e.y]=snap(zone,e.x,e.y);
   if(typeof EXITS!=="undefined"&&typeof NAMES_M!=="undefined")
     EXITS[zone]=(MAPS[zone].exits||[]).map(e=>[e.x,e.y,NAMES_M[e.to]||e.to]);
 }
 for(const m of Object.values(MAPS))for(const e of m.exits||[])
   if(TILE_ZONES.includes(e.to))[e.ax,e.ay]=snap(e.to,e.ax,e.ay);
 if(typeof SPOTS!=="undefined")for(const s of SPOTS){
   if(s[0]==="altar"){s[1]=456;s[2]=84;}
   else[s[1],s[2]]=snap("forest",s[1],s[2]);}
 // Recolectora vivía donde ahora está el tejado de la Posada.
 if(typeof NPCS!=="undefined")for(const n of NPCS)
   if(n[2]==="village"&&n[1]==="Recolectora de moras"){n[3]=320;n[4]=500;}
 if(typeof EXITS!=="undefined"&&EXITS.forest)
   EXITS.forest.push([466,168,"▲ Santuario"]);
 const w=state.w;
 if(TILE_ZONES.includes(w.map))[w.x,w.y]=snap(w.map,w.x,w.y);
})();
