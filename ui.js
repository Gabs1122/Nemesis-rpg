// Interfaz a pantalla completa, estadísticas, pueblo y tiendas
const css=document.createElement("style");css.textContent=`
.topbar,.hero-panel,.companion-card,.inventory-section,.bottom-nav,#world .section-heading,#hint{display:none!important}
#world{position:fixed;inset:0;margin:0;background:#0b0912}#map{width:100%;height:100%;border:0;border-radius:0;box-shadow:none}
#world .pad{position:absolute;left:12px;bottom:calc(16px + env(safe-area-inset-bottom));grid-template-columns:repeat(3,52px);opacity:.65}#world .pad button{height:48px}
#menuBtn{position:fixed;z-index:6;right:12px;top:calc(12px + env(safe-area-inset-top));padding:10px 16px;color:#fff;background:#17131edd;border:2px solid #8a6fd0;border-radius:10px}`;
document.body.append(css);
state.st=state.st||{fue:8,int:8,vit:8,agi:8,sue:8,spent:0};state.gold=state.gold??100;state.weapon=state.weapon||0;
const NAMES_ST={fue:"Fuerza",int:"Inteligencia",vit:"Vitalidad",agi:"Agilidad",sue:"Suerte"};
const val=k=>state.st[k]+state.level-1,points=()=>(state.level-1)*3-state.st.spent;
const uiHit=hit;hit=function(d,s){
 if(!s.startsWith("Azure")){
  const phys=s.startsWith("Tu ");d*=1+((phys?val("fue")+state.weapon*3:val("int"))-8)*.03;
  if(Math.random()<val("sue")/150){d*=1.6;log("¡Golpe crítico!","SUERTE");}
  if(phys)s="Tu katana corta";
 }
 const alive=state.enemy.hp>0;uiHit(Math.round(d),s);
 if(alive&&!state.enemy.hp){const g=Math.round(state.enemy.maxHp/4*(1+val("sue")*.01));state.gold+=g;log(`Ganas ${g} de oro.`,"BOTÍN");}
};
enemyTurn=function(){
 const e=state.enemy;if(!e.hp)return;
 const ally=state.azureHp&&Math.random()<.3;
 if(!ally&&Math.random()<Math.min(.3,(val("agi")-8)*.015)){log("Esquivas el ataque.","AGILIDAD");return;}
 const d=Math.max(1,e.attack-(ally?0:Math.floor((val("vit")-8)*.4)));
 if(ally){state.azureHp=Math.max(0,state.azureHp-d);flash("ally");}else{state.hp=Math.max(0,state.hp-d);flash("hero");}
 log(`${e.name} hiere a ${ally?"Azure":"Nero"}: ${d}.`,"DAÑO");
};
// ventana con botones propios
function panel(html,acts={}){
 sheet.innerHTML=html+`<button data-x="close">Cerrar</button>`;
 sheet.querySelectorAll("button").forEach(b=>b.onclick=()=>b.dataset.x==="close"?sheet.close():acts[b.dataset.x]());
 if(!sheet.open)sheet.showModal();
}
const btn=(x,t,off)=>`<button data-x="${x}" ${off?"disabled":""}>${t}</button>`;
const uiStatus=openStatus;openStatus=function(){
 uiStatus();
 const div=document.createElement("div");
 div.innerHTML=`<h3>Atributos (puntos libres: ${points()})</h3>`+Object.entries(NAMES_ST).map(([k,n])=>`<button data-k="${k}" ${points()>0?"":"disabled"}>${n}: ${val(k)} ＋</button>`).join("")+`<p>Ataque ${14+state.level*2+state.weapon*3} · Defensa ${Math.floor((val("vit")-8)*.4)} · Crítico ${Math.round(val("sue")/1.5)}%<br>Oro: ${state.gold}</p>`;
 sheet.append(div);
 div.querySelectorAll("button").forEach(b=>b.onclick=()=>{const k=b.dataset.k;state.st[k]++;state.st.spent++;if(k==="vit"){state.maxHp+=6;state.hp+=6;}render();saveQuiet();openStatus();});
};
const menu2=document.createElement("button");menu2.id="menuBtn";menu2.textContent="◆ Menú"; // v134: antes un glifo de menu que salia □ sin fuente de simbolos
document.body.append(menu2);
const row=(img,n,lv,hp,max,extra)=>`<div class="who"><img src="${img}" alt=""><div><b>${n}</b> <small>Nv ${lv}</small>${bar("HP",hp,max,"hp")}${extra}</div></div>`;
menu2.onclick=()=>panel(`<div class="ff"><div>${row(pic(0,state.heroForm),HERO,state.level,state.hp,state.maxHp,bar("MP",state.essence,maxMp(),"mp")+bar("EXP",state.xp,state.xpNext,""))}${row(azPic(),"Azure",state.azureLevel,state.azureHp,state.azureMaxHp,"")}</div><nav>${btn("i","Objetos")}${btn("s","Estado")}${btn("b","Bestiario")}${btn("g","Guardar")}</nav></div><p class="foot">Oro ${state.gold} · Almas ${state.souls}</p>`,{s:openStatus,i:openItems,b:openBestiary,g:()=>{save();sheet.close();}});
const win=document.createElement("style");win.textContent=`
#sheet,#menuBtn{background:linear-gradient(#2a3a9c,#0c1248);border:3px solid #e6e6f5;border-radius:10px;box-shadow:inset 0 0 0 2px #6a6a9a}
#sheet{width:96vw;max-width:520px;max-height:92vh;padding:12px;text-shadow:1px 2px 0 #000}#sheet button{background:transparent;border:0;border-bottom:1px solid #ffffff33;text-align:left;font-size:15px}#sheet button:active{background:#ffffff22}
.ff{display:grid;grid-template-columns:1fr 104px;gap:10px}.ff nav{border-left:2px solid #e6e6f5;padding-left:8px}.who{display:flex;gap:8px;margin-bottom:14px}.who img{width:58px;height:78px;object-fit:contain}.who>div{flex:1;min-width:0}#sheet .stat-line{color:#fff;margin:3px 0}#sheet p.foot{text-align:right;color:#ffe08a}`;
document.body.append(win);
// Registro compartido de etiquetas del mapa (v95): carteles de salida,
// nombres de NPC, indicadores de borde y nombres de jefe se dibujan en
// capas distintas y se pisaban entre sí (Guardia/Aldea Minera,
// Mercader/Kappa, Marinero/Carpintera) o se cortaban en el borde derecho.
// Cada etiqueta se apunta aquí y la siguiente busca hueco sin solapar,
// entera en pantalla y fuera del HUD superior y de los botones A/B.
let labelBoxes=[];
let labelQueue=[];
// v123: máximo 4 nombres de vecino/jefe a la vez (máx. 3 vecinos, para
// que un jefe cercano no quede fuera) y registro de carteles ya
// dibujados, para que el indicador de borde de zodiaco.js no repita el
// mismo destino (salían dos «Bosque de Ceniza · Sur»).
let labelShown=0,labelNpc=0;
const signLabels=new Set();
function labelReset(){labelBoxes=[];labelQueue=[];labelShown=0;labelNpc=0;signLabels.clear();}
function claimLabel(kind){
 if(labelShown>=4||(kind==="npc"&&labelNpc>=3))return false;
 labelShown++;if(kind==="npc")labelNpc++;return true;}
// v122: las etiquetas se encolan y se pintan al final del frame (tras el
// primer plano de copas/tejados de tiles.js), para que ninguna copa ni
// tejado tape un nombre. El hueco se reserva al encolar, en orden.
function queueLabel(fn){labelQueue.push(fn);}
function flushLabels(){const q=labelQueue;labelQueue=[];for(const fn of q)fn();}
// ¿Cabe esta caja sin pisar otra etiqueta ya reservada? Si no cabe, la
// etiqueta se omite en vez de desplazarse lejos de su sprite (v122).
function labelFree(cx,cy,halfW,halfH,k){
 return !labelBoxes.some(p=>Math.abs(p[0]-cx)<p[2]+halfW+2*k&&Math.abs(p[1]-cy)<p[3]+halfH+2*k);}
// v130: sprites en pantalla como obstáculos de etiqueta. La caja azul
// de destino tapaba sprites (playtest v129): ahora el cartel es solo
// texto con contorno y placeLabel busca hueco que no pise a Nero,
// Azure, vecinos ni jefes; los nombres de vecino/jefe se omiten si
// caerían sobre otro sprite (el propio se excluye por nombre).
function spriteRects(k){
 const w=state.w,rects=[];
 const ox=Math.max(0,Math.min(1344-vw,w.x-vw/2)),oy=Math.max(0,Math.min(756-vh,w.y-vh/2));
 const hero=(p,name)=>{if(!p)return;const h=(34+p.y*.032)*k;
  // v134: rectangulo algo mas ancho (el sprite visible es .75h): con
  // .28h el rotulo rozaba el borde del sprite de Nero/Azure.
  rects.push([(p.x-ox)*k,(p.y-oy)*k-h/2,h*.34,h/2,name]);};
 hero(w,"Nero");
 if(typeof azurePos!=="undefined"&&azurePos)hero(azurePos,"Azure");
 if(typeof NPCS!=="undefined")for(const n of NPCS){
  if(n[2]!==w.map)continue;const h=(42+n[4]*.045)*k,W=h*160/220;
  // v134: W*.42 (antes .32): el nombre del Mercader caia sobre las
  // piernas/yunque del Forjador porque el obstaculo era mas estrecho
  // que el sprite visible.
  rects.push([(n[3]-ox)*k,(n[4]-oy)*k-h/2,W*.42,h/2,n[1]]);}
 if(typeof BOSSES!=="undefined")for(const b of BOSSES){
  if(b.zone!==w.map)continue;const h=64*k;
  rects.push([(b.x-ox)*k,(b.y-oy)*k-h/2,h*.36,h/2,b.name]);}
 return rects;}
function labelHitsSprite(cx,cy,halfW,halfH,k,exclude){
 return spriteRects(k).some(r=>r[4]!==exclude
  &&Math.abs(r[0]-cx)<r[2]+halfW&&Math.abs(r[1]-cy)<r[3]+halfH);}
function labelFont(c,text,base,k){
 let px=base*k;c.font=`bold ${px}px serif`;
 const max=cv.width*.94;
 while(px>7*k&&c.measureText(text).width>max){px*=.92;c.font=`bold ${px}px serif`;}
 return px;
}
function placeLabel(cx,cy,halfW,halfH,k,top,bottom,anchored){
 const minX=Math.min(halfW+3*k,cv.width/2),maxX=Math.max(cv.width-halfW-3*k,cv.width/2);
 cx=Math.max(minX,Math.min(maxX,cx));
 const clampY=y=>Math.max(top,Math.min(bottom,y));
 // v130: hueco libre de otras etiquetas y de sprites (Nero/Azure/
 // vecinos/jefes); primero hacia arriba, donde un cartel de destino
 // no tapa el cuerpo de quien pasa junto a la salida.
 const free=(x,y)=>labelFree(x,y,halfW,halfH,k)
  &&!labelHitsSprite(x,y,halfW,halfH,k);
 const step=halfH*2+6*k;let best=null;
 // v131: cartel anclado a su poste/puerta: solo un paso arriba/abajo,
 // nunca desplazado sobre tejados lejos del destino; si no cabe, se
 // omite este frame en vez de alejarse (playtest v130).
 const dys=anchored?[0,-step,-2*step,step]:[0,-step,step,-2*step,2*step,-3*step,3*step];
 for(const dy of dys){
  const y=clampY(cy+dy);if(free(cx,y)){best=[cx,y];break;}
 }
 if(!best&&anchored)return null;
 if(!best)for(const dx of[halfW+24*k,-halfW-24*k]){
  for(const dy of[0,-step,step,-2*step,2*step,-3*step,3*step]){
   const x=Math.max(minX,Math.min(maxX,cx+dx)),y=clampY(cy+dy);
   if(free(x,y)){best=[x,y];break;}
  }
  if(best)break;
 }
 if(!best)best=[cx,clampY(cy)];
 labelBoxes.push([best[0],best[1],halfW,halfH]);
 return best;
}
// Carteles de salida visibles en cada zona
const EXITS={forest:[[215,645,"◀ Pueblo"],[466,170,"▲ Santuario"]],village:[[1270,430,"Bosque ▶"]],arena:[[672,700,"▼ Salir"]]};
const uiDraw=draw;draw=function(){
 uiDraw();const w=state.w,c=cv.getContext("2d"),k=cv.width/vw;
 const ox=Math.max(0,Math.min(1344-vw,w.x-vw/2)),oy=Math.max(0,Math.min(756-vh,w.y-vh/2));
 c.textAlign="center";c.textBaseline="middle";
 labelReset(); // los carteles de salida son la primera etiqueta del frame
 for(const[x,y,label]of EXITS[w.map]||[]){
  if(signLabels.has(label))continue; // v123: un destino, un cartel
  if(x-ox<-50||x-ox>vw+50||y-oy<-50||y-oy>vh+50)continue; // fuera de vista: no traerlo al borde
  signLabels.add(label);
  labelFont(c,label,13,k);
  const wide=c.measureText(label).width+8*k;
  // v130: sin caja azul opaca (tapaba sprites): solo texto con
  // contorno, como el nombre de jefe de v128. Cartel entero en
  // pantalla, fuera del HUD/botones, sin pisar otra etiqueta ni
  // ningún sprite (placeLabel con obstáculos).
  const placed=placeLabel((x-ox)*k,(y-oy-34)*k,wide/2,9*k,k,84*k,cv.height-108*k,true);
  if(!placed)continue;const[px,py]=placed;
  queueLabel(()=>{labelFont(c,label,13,k);c.textAlign="center";c.textBaseline="middle";
   c.lineWidth=3*k;c.strokeStyle="#000c";c.lineJoin="round";
   c.strokeText(label,px,py);
   c.fillStyle="#ffe08a";c.fillText(label,px,py);});
 }
};
drawMap=draw;
// Pueblo de Lunaria (dibujado con código)
const town=document.createElement("canvas");town.width=1344;town.height=756;town.complete=true;
const t=town.getContext("2d");
const R=(x,y,w,h,c)=>{t.fillStyle=c;t.fillRect(x,y,w,h);},O=(x,y,r,c)=>{t.fillStyle=c;t.beginPath();t.arc(x,y,r,0,7);t.fill();};
R(0,0,1344,756,"#16213f");for(let i=0;i<1400;i++)R(i*97%1344,i*53%756,5,3,i%3?"#22325a":"#2c2450");
R(150,390,1194,80,"#5a4a52");R(630,190,80,450,"#5a4a52");O(670,430,110,"#6a6270");
for(let i=0;i<500;i++)R(150+i*71%1180,394+i*29%70,14,8,"#75657066");
const PEOPLE=[["Mira, tendera",330,400,"#c06090"],["Borin, herrero",1000,400,"#b07040"],["Posadera Nela",670,230,"#60a080"],["Anciano Oren",610,470,"#909090"],["Niña Sol",790,455,"#e0c050"],["Guardia Teo",1210,440,"#5070c0"]];
for(const[x,label]of[[240,"OBJETOS"],[910,"ARMAS"],[580,"POSADA"]]){
 const y=label==="POSADA"?70:240;R(x,y+50,180,90,"#6b6675");
 t.fillStyle="#4a2d6e";t.beginPath();t.moveTo(x-20,y+55);t.lineTo(x+90,y-15);t.lineTo(x+200,y+55);t.fill();
 R(x+72,y+90,36,50,"#2a1c24");R(x+20,y+80,30,28,"#ffd27a");R(x+130,y+80,30,28,"#ffd27a");
 t.fillStyle="#fff";t.font="bold 22px serif";t.textAlign="center";t.fillText(label,x+90,y+74);
}
for(let i=0;i<46;i++){const x=i*137%1340,y=i%2?560+i*31%180:30+i*47%130;if(x>540&&x<800&&y<300)continue;R(x-5,y,10,30,"#4a2c38");O(x,y-8,30,"#14245a");O(x-10,y-18,18,"#253d82");O(x+18,y+20,5,"#a050d0");}
for(const x of[540,800,200,1150]){R(x,350,8,40,"#4a4458");O(x+4,344,20,"#b060ff44");O(x+4,344,8,"#e0b0ff");}
for(const[n,x,y,c]of PEOPLE){O(x,y+2,14,"#0006");R(x-10,y-28,20,30,c);O(x,y-36,11,"#e8c0a0");R(x-11,y-50,22,10,"#3a2630");}
MAPS.village={img:town.toDataURL(),image:town,r:38,paths:["160,430 1330,430","670,230 670,620"]};
MAPS.village.seg=MAPS.village.paths.flatMap(p=>{const q=p.split(" ").map(a=>a.split(",").map(Number));return [[q[0],q[1]]];});
const talk={
 0:()=>shop("Mercader rebelde: «¡Pociones frescas!»",[["potion","Poción",30],["ether","Éter",45],["elixir","Elixir",150]]),
 1:()=>panel(`<h2>Forjador de almas</h2><p>«Puedo templar tu katana.» Oro: ${state.gold}</p>`+btn("u",`Mejorar (+3 fuerza): ${80*(state.weapon+1)} oro`,state.gold<80*(state.weapon+1)),{u:()=>{state.gold-=80*++state.weapon;saveQuiet();talk[1]();}}),
 2:()=>panel(`<h2>Posadera Nela</h2><p>«Una cama caliente son 20 de oro.»</p>`+btn("r","Descansar",state.gold<20),{r:()=>{state.gold-=20;state.hp=state.maxHp;state.azureHp=state.azureMaxHp;state.essence=maxMp();render();saveQuiet();sheet.close();toast("Has descansado.");}}),
 3:()=>panel("<h2>Anciano Oren</h2><p>«El lobo dorado despierta en el santuario del norte. Sus cadenas ya no aguantan.»</p>"),
 4:()=>panel("<h2>Niña Sol</h2><p>«¿Esa loba es tuya? ¿Puedo acariciarla?»</p>"),
 5:()=>panel("<h2>Guardia Teo</h2><p>«El Bosque de Ceniza queda al este. No vayas sin pociones.»</p>")
};
function shop(title,list){panel(`<h2>${title}</h2><p>Oro: ${state.gold}</p>`+list.map(([k,n,c])=>btn(k,`${n}: ${c} oro (tienes ${state.items[k]})`,state.gold<c)).join(""),Object.fromEntries(list.map(([k,n,c])=>[k,()=>{state.gold-=c;state.items[k]++;saveQuiet();shop(title,list);}])));}
let near=-1;
const uiUse=use;use=function(){
 const w=state.w;
 if(w.map==="village"){
  if(w.x>1300){travel({map:"forest",x:240,y:645},"Bosque de Ceniza");return;}
  const i=PEOPLE.findIndex(([,x,y])=>Math.hypot(w.x-x,w.y-y)<50);
  if(i>=0&&i!==near){dir=target=null;talk[i]();}near=i;return;
 }
 if(w.map==="forest"&&w.x<215&&w.y>625){travel({map:"village",x:1260,y:430},"Pueblo de Lunaria");return;}
 uiUse();
};
addEventListener("resize",()=>{size();draw();});
render();
