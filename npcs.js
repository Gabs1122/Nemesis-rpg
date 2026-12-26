// NPC: [dibujo, nombre, mapa, x, y, frase o acción]
const NPCS=[
[3,"Mercader rebelde","village",470,470,0],[5,"Forjador de almas","village",640,475,1],
[2,"Anciano mentor","village",500,335,"El lobo dorado despierta en el santuario del norte."],
[1,"Guardia del clan","village",975,335,"El camino del norte lleva a la aldea minera. Ve preparado."],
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
[4,"Niño del puerto","village",600,480,"¡Vi un lobo blanco junto al puente!"],
[7,"Herborista","village",740,455,"Si te duele el alma, té de moras. Si te duele el cuerpo, también."],
[2,"Marinero viejo","village",870,450,"El Puerto del Sol queda lejos, pero el viento sabe el camino."],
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
 for(const[i,name,map,x,y]of NPCS){
  if(map!==w.map||!npcArt.naturalWidth)continue;
  const h=(42+y*.045)*k,a=(x-ox)*k,b=(y-oy)*k,W=h*160/220;
  c.fillStyle="#0007";c.beginPath();c.ellipse(a,b,h*.25,h*.08,0,0,7);c.fill();
  c.drawImage(npcArt,i*160,0,160,220,a-W/2,b-h+3,W,h);
  c.font=`bold ${10*k}px serif`;c.textAlign="center";c.fillStyle="#fff";c.shadowColor="#000";c.shadowBlur=6;
  const nw=c.measureText(name).width/2+4*k;
  c.fillText(name,Math.max(nw,Math.min(cv.width-nw,a)),Math.max(12*k,b-h-6*k));c.shadowBlur=0;
 }
};
drawMap=draw;npcArt.onload=draw;
