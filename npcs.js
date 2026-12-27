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
[5,"Carpintera","village",500,540,"Reparo barcas y, si hace falta, corazones rotos."],
[9,"Mendiga sabia","village",330,275,"Devorar es fácil, muchacho. Recordar es lo difícil."],
[3,"Vendedor de mapas","village",960,370,"Mapas de todo Aethelia. Algunos hasta son verdad."],
[11,"Lavandera","village",230,235,"El agua del puerto guarda los secretos de todos."]];
const npcArt=new Image();npcArt.src="npcs.webp";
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
 // Nombres enteros, fuera del HUD y sin pisarse: si dos vecinos están
 // juntos, el segundo nombre baja o sube un escalón.
 const placed=[];
 c.font=`bold ${10*k}px serif`;c.textAlign="center";
 for(const n of vis){
  const nw=c.measureText(n.name).width/2+6*k;
  const tx=Math.max(nw+2*k,Math.min(cv.width-nw-2*k,n.a));
  let ty=n.b-n.h-6*k;
  if(ty<72*k)ty=n.b+16*k; // arriba viven objetivo y Menú: bajo los pies
  const fits=y=>y>=72*k&&y<=cv.height-8*k
    &&!placed.some(p=>Math.abs(p[0]-tx)<p[2]+nw&&Math.abs(p[1]-y)<15*k);
  if(!fits(ty)){
   for(const off of[15,-15,30,-30,45,-45,60,-60]){
    if(fits(ty+off*k)){ty+=off*k;break;}
   }
  }
  ty=Math.max(72*k,Math.min(cv.height-8*k,ty));
  placed.push([tx,ty,nw]);
  c.fillStyle="#0009";c.fillRect(tx-nw,ty-10*k,nw*2,14*k);
  c.fillStyle="#fff";c.fillText(n.name,tx,ty);
 }
};
drawMap=draw;npcArt.onload=draw;
