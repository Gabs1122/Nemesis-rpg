// NPC: [dibujo, nombre, mapa, x, y, frase o acción]
const NPCS=[
[3,"Mercader rebelde","village",470,470,0],[5,"Forjador de almas","village",640,475,1],
[2,"Anciano mentor","village",500,335,"El lobo dorado despierta en el santuario del norte."],
[1,"Guardia del clan","village",1025,200,"El camino del norte lleva a la aldea minera. Ve preparado."],
[9,"Huérfano","village",870,450,"Mi muñeco también quiere ser guerrero."],
[11,"Recolectora de moras","village",370,440,"Las moras moradas curan heridas. Las encontrarás en el bosque."],
[8,"Tabernero","inn",920,600,null],
[0,"Aldeano sombrío","city",600,450,"De noche oímos aullidos junto al castillo."],
[4,"Aprendiz","city",940,470,"Algún día manejaré la katana como tú."],
[7,"Sacerdotisa kitsune","city",450,310,"Los espíritus te observan, guerrero. No devores sin pensar."],
[6,"Explorador","desert",580,430,"Al este hay columnas más antiguas que el reino."],
[10,"Guerrero herido","mines",600,530,"Algo salió de la gruta de hielo... no entres sin pociones."],
[1,"Guardia real","castle",340,340,"El trono lleva años esperando."],
[0,"Pescadora","village",430,300,"El río trae peces de luna cuando cae la noche."],
[4,"Niño del puerto","village",705,545,"¡Vi un lobo blanco junto al puente!"],
[7,"Herborista","village",740,455,"Si te duele el alma, té de moras. Si te duele el cuerpo, también."],
[2,"Marinero viejo","village",915,410,"El Puerto del Sol queda lejos, pero el viento sabe el camino."],
[5,"Carpintera","village",990,520,"Reparo barcas y, si hace falta, corazones rotos."],
[9,"Mendiga sabia","village",330,275,"Devorar es fácil, muchacho. Recordar es lo difícil."],
[3,"Vendedor de mapas","village",960,370,"Mapas de todo Aethelia. Algunos hasta son verdad."],
[11,"Lavandera","village",230,235,"El agua del puerto guarda los secretos de todos."]];
const npcArt=new Image();npcArt.src="npcs.webp";
// v123: caja visible (alfa) de cada celda 160x220 de npcs.webp, medida
// fuera del juego. Las celdas traen mucho transparente arriba (hasta
// 98px) y el personaje descentrado: la etiqueta centrada sobre la celda
// quedaba ~1 casilla al norte de la cabeza visible. La etiqueta se
// ancla ahora a la cabeza visible, no a la celda.
const NPC_BBOX=[[16,19,126,219],[0,98,160,220],[19,25,158,220],[0,67,118,218],
[4,13,125,218],[0,13,160,220],[0,50,160,220],[0,47,87,220],[1,48,132,216],
[1,95,129,220],[4,95,160,220],[0,57,159,220]];
PEOPLE.length=0;
let talking=null;
function npcFace(i){const c=document.createElement("canvas");c.width=160;c.height=220;c.getContext("2d").drawImage(npcArt,i*160,0,160,220,0,0,160,220);return c.toDataURL();}
const npcUse=use;use=function(){
 const w=state.w,n=NPCS.find(n=>n[2]===w.map&&n[5]!==null&&Math.hypot(w.x-n[3],w.y-n[4])<34);
 if(n&&n!==talking){talking=n;dir=target=null;if(typeof n[5]==="number")talk[n[5]]();else panel(`<img class="portrait" src="${npcFace(n[0])}" alt=""><h2>${n[1]}</h2><p>«${n[5]}»</p>`);return;}
 talking=n||null;npcUse();
};
const npcDraw=draw;draw=function(){
 npcDraw();const w=state.w,c=cv.getContext("2d"),k=cv.width/vw,ox=Math.max(0,Math.min(1344-vw,w.x-vw/2)),oy=Math.max(0,Math.min(756-vh,w.y-vh/2));
 if(!npcArt.naturalWidth)return;
 // Solo NPC en pantalla: antes el nombre de uno lejano se pegaba al borde
 // (arriba, bajo el HUD) aunque su sprite no se viera.
 const vis=[];
 for(const[i,name,map,x,y]of NPCS){
  if(map!==w.map)continue;
  const h=(42+y*.045)*k,a=(x-ox)*k,b=(y-oy)*k,W=h*160/220;
  if(a<-W||a>cv.width+W||b<-h||b>cv.height+h)continue;
  vis.push({i,name,a,b,h,W});
 }
 vis.sort((p,q)=>p.b-q.b);
 for(const n of vis){
  c.fillStyle="#0007";c.beginPath();c.ellipse(n.a,n.b,n.h*.25,n.h*.08,0,0,7);c.fill();
  c.drawImage(npcArt,n.i*160,0,160,220,n.a-n.W/2,n.b-n.h+3,n.W,n.h);
 }
 // Nombres enteros, fuera del HUD y sin pisarse con carteles ni entre
 // vecinos (registro compartido de ui.js, v95).
 c.textAlign="center";c.textBaseline="alphabetic";
 // v119: el nombre solo cerca de Nero; con todos los vecinos en
 // pantalla las etiquetas se desplazaban y quedaban a los pies o
 // lejos del sprite. Cerca, quedan centradas sobre la cabeza.
 // v123: nombre solo cerca de Nero (<150 del mundo, máx. 3 vecinos),
 // anclado a la cabeza visible (NPC_BBOX). v122: centrado de verdad
 // sobre el sprite y sin desplazarlo buscando hueco: si pisaría otra
 // etiqueta, si no cabe entero en pantalla o si caería bajo el HUD, se
 // omite. El más cercano manda. Se pinta tras el primer plano (cola).
 const near=vis.filter(n=>Math.hypot(n.a-(w.x-ox)*k,n.b-(w.y-oy)*k)<=150*k)
  .sort((p,q)=>Math.hypot(p.a-(w.x-ox)*k,p.b-(w.y-oy)*k)-Math.hypot(q.a-(w.x-ox)*k,q.b-(w.y-oy)*k));
 for(const n of near){
  labelFont(c,n.name,10,k);
  const nw=c.measureText(n.name).width/2+6*k;
  const bb=NPC_BBOX[n.i]||[0,0,160,220];
  const tx=n.a+(((bb[0]+bb[2])/2-80)/160)*n.W;
  const ty=(n.b-n.h+3)+(bb[1]/220)*n.h-6*k; // pegada a la cabeza visible
  if(tx-nw<2*k||tx+nw>cv.width-2*k||ty<84*k||ty>cv.height-70*k)continue;
  if(!labelFree(tx,ty,nw,7*k,k))continue;
  if(!claimLabel("npc"))continue;
  labelBoxes.push([tx,ty,nw,7*k]);
  queueLabel(()=>{labelFont(c,n.name,10,k);c.textAlign="center";c.textBaseline="alphabetic";
   c.fillStyle="#0009";c.fillRect(tx-nw,ty-10*k,nw*2,14*k);
   c.fillStyle="#fff";c.fillText(n.name,tx,ty);});
 }
};
drawMap=draw;npcArt.onload=draw;
