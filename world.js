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
function draw(){
 if(state.pos===null){state.w={...HOME};delete state.pos;trail=[];}
 const w=state.w,m=MAPS[w.map],c=cv.getContext("2d"),k=cv.width/vw;
 const ox=Math.max(0,Math.min(1344-vw,w.x-vw/2)),oy=Math.max(0,Math.min(756-vh,w.y-vh/2));
 if(!m||!m.image.complete)return;
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";
 c.drawImage(m.image,ox,oy,vw,vh,0,0,cv.width,cv.height);
 if(w.map==="forest")for(const[t,x,y]of SPOTS){if(state.found[x]&&t!=="altar")continue;c.fillStyle=t==="chest"?"#ffd45a":t==="altar"?"#fff":"#d060ff";c.shadowColor=c.fillStyle;c.shadowBlur=12;c.beginPath();c.arc((x-ox)*k,(y-oy-8)*k,12,0,7);c.fill();c.shadowBlur=0;}
 const az=trail[0]||{x:w.x-30,y:w.y+8};
 [[az,1],[w,0]].sort((a,b)=>a[0].y-b[0].y).forEach(([p,ally])=>{
  // cuanto más al fondo, más pequeño
  const h=(48+p.y*.05)*k,x=(p.x-ox)*k,y=(p.y-oy)*k,bob=dir||target?Math.sin(Date.now()/80+ally*2)*1.5:0;
  c.fillStyle="#0008";c.beginPath();c.ellipse(x,y,h*.28,h*.09,0,0,7);c.fill();
  if(typeof art!=="undefined"&&art.naturalWidth){
   // paso: las piernas se levantan por turnos y el cuerpo se balancea
   const moving=!!(dir||target),t=Date.now()/95+ally*1.6,step=moving?Math.sin(t):0,lift=h*.07;
   const sx=(ally?state.azForm:state.heroForm)*240,sy=(ally?(state.azWolf?2:1):0)*320,W=h*.75,up=moving?Math.abs(Math.cos(t))*h*.03:Math.sin(Date.now()/500+ally)*h*.008;
   c.save();c.translate(x,y+4);c.scale(face,1);c.rotate(moving?.04+step*.025:0);
   c.drawImage(art,sx,sy+220,120,100,-W/2+step*h*.03,-h*.3125-Math.max(0,step)*lift,W/2,h*.3125);
   c.drawImage(art,sx+120,sy+220,120,100,-step*h*.03,-h*.3125-Math.max(0,-step)*lift,W/2,h*.3125);
   c.drawImage(art,sx,sy,240,224,-W/2,-h-up,W,h*.7);
   c.restore();
  }
 });
}
drawMap=draw;
function use(){
 const w=state.w;
 if(w.map==="forest"){
  if(w.y<168&&w.x>430&&w.x<505){travel({map:"arena",x:672,y:700},"Santuario de Fenrir");return;}
  for(const[t,x,y]of SPOTS){
   if(Math.hypot(w.x-x,w.y-y)>24||state.found[x])continue;
   state.found[x]=1;
   if(t==="b"){state.hp=Math.min(state.maxHp,state.hp+25);state.essence+=8;toast("Moras: +25 HP y +8 MP");}
   else if(t==="chest"){state.items.potion+=2;state.items.ether++;state.items.elixir++;toast("Cofre: 2 pociones, 1 éter y 1 elixir");}
   else{state.hp=state.maxHp;state.azureHp=state.azureMaxHp;state.essence=50+state.level*10;toast("El altar restaura tus fuerzas");}
   render();
  }
  if(walked>260&&Math.random()<.02){walked=0;target=dir=null;state.found={...state.found};for(const[t,x]of SPOTS)if(t!=="chest"&&Math.random()<.4)delete state.found[x];fight(false);}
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
   if(moved){walked+=s;trail.push({x:w.x,y:w.y});if(trail.length>16)trail.shift();use();if(now-saved>1000){saved=now;saveQuiet();}}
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
 if(state.enemy.boss)state.enemy.img="fenrir.webp";
 fenrirRender();
 const f=document.querySelector("#foeIcon img");if(f)f.style.boxShadow=state.enemy.boss?"none":"";
};
render();
