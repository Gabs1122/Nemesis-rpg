const BASE = {
  level: 1, xp: 0, xpNext: 100, hp: 100, maxHp: 100, essence: 30,
  souls: 0, kills: 0, azureLevel: 1, azureHp: 80, azureMaxHp: 80,
  enemy: {name:"Goblin carroñero", hp:45, maxHp:45, attack:8, description:"Una criatura oportunista armada con una hoja oxidada."},
  log: ["Un goblin bloquea el sendero. Azure espera tu señal."]
};
let state = load();
const $ = id => document.getElementById(id);
function load(){ try { return {...BASE,...JSON.parse(localStorage.getItem("nemesis-save")||"{}")}; } catch { return structuredClone(BASE); } }
function save(){ localStorage.setItem("nemesis-save",JSON.stringify(state)); toast("Partida guardada en este dispositivo."); }
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),1900);}
function log(msg,type="SISTEMA"){state.log.unshift({msg,type});state.log=state.log.slice(0,8);renderLog();}
function renderLog(){ $("log").innerHTML=state.log.map(x=>typeof x==="string"?`<p><span class="log-time">SISTEMA</span>${x}</p>`:`<p><span class="log-time">${escapeHtml(x.type)}</span>${escapeHtml(x.msg)}</p>`).join("");}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
const FOES=[
 {name:"Goblin carroñero",icon:"👺",maxHp:60,attack:9,skill:"Puñalada sucia"},
 {name:"Lobo de ceniza",icon:"🐺",maxHp:75,attack:11,skill:"Mordisco ígneo"},
 {name:"Espectro de las ruinas",icon:"👻",maxHp:95,attack:13,skill:"Lamento helado"}];
let view="main",busy=false,mapReady=false;
state.skills=state.skills||[];state.items=state.items||{potion:3,ether:2};state.foe=state.foe||0;
if(!state.enemy.icon&&!state.enemy.img)newFoe();
function newFoe(){const f=FOES[state.foe%FOES.length];state.enemy={...f,hp:f.maxHp};}
function render(){
 const e=state.enemy;
 $("level").textContent=state.level;$("xpText").textContent=`${state.xp} / ${state.xpNext}`;$("xpBar").style.width=`${100*state.xp/state.xpNext}%`;
 $("hpText").textContent=`${state.hp} / ${state.maxHp}`;$("hpBar").style.width=`${100*state.hp/state.maxHp}%`;$("essenceText").textContent=state.essence;$("essenceInventory").textContent=state.essence;
 $("azureLevel").textContent=`Nv. ${state.azureLevel}`;$("azureHp").textContent=`${state.azureHp} PV`;$("soulCount").textContent=`${state.souls} almas`;
 $("enemyName").textContent=e.name;$("foeIcon").textContent=e.icon;if(e.img)$("foeIcon").innerHTML=`<img src="${e.img}" alt="${e.name}">`;$("enemyHpText").textContent=`${e.hp} / ${e.maxHp} PV`;$("enemyHpBar").style.width=`${100*e.hp/e.maxHp}%`;
 $("foe").style.opacity=e.hp?1:.3;$("hero").style.opacity=state.hp?1:.3;$("ally").style.opacity=state.azureHp?1:.3;
 $("turn").textContent=!state.hp?"Derrota":!e.hp?"Victoria":busy?"Espera…":"Tu turno";
 menu();renderLog();if(mapReady)drawMap();
}
function menu(){
 let list;
 if(!state.hp)list=[["Levantarse",()=>{state.hp=state.maxHp;state.essence=Math.max(state.essence,30);state.pos=null;leave();}]];
 else if(!state.enemy.hp)list=[["Volver al mapa",leave]];
 else if(view==="skill")list=[["Gula (15 MP)",gula,state.essence<15],...state.skills.map(s=>[`${s} (10)`,()=>act(()=>{state.essence-=10;hit(30+state.level*3,s);}),state.essence<10]),["Volver",()=>go("main")]];
 else if(view==="item")list=[[`Poción: +40 PV (${state.items.potion})`,()=>act(()=>{state.items.potion--;state.hp=Math.min(state.maxHp,state.hp+40);log("Usas una poción.","OBJETO");}),!state.items.potion],[`Éter: +25 MP (${state.items.ether})`,()=>act(()=>{state.items.ether--;state.essence+=25;log("Usas un éter.","OBJETO");}),!state.items.ether],["Volver",()=>go("main")]];
 else list=[["⚔ Atacar",()=>act(()=>{state.essence+=3;hit(14+state.level*2,"Tu guadaña corta");})],["◉ Habilidad",()=>go("skill")],["✚ Objeto",()=>go("item")],["↩ Huir",()=>{log("Huyes del combate.");leave();}]];
 $("menu").replaceChildren(...list.map(([text,fn,off])=>{const b=document.createElement("button");b.className="action";b.textContent=text;b.disabled=busy||!!off;b.onclick=fn;return b;}));
}
function go(v){view=v;render();}
function finish(){view="main";busy=false;render();saveQuiet();}
function flash(id){const el=$(id);el.classList.remove("hit");void el.offsetWidth;el.classList.add("hit");}
function hit(dmg,source){
 const e=state.enemy,d=Math.min(dmg,e.hp);if(!d)return;e.hp-=d;flash("foe");log(`${source}: ${d} de daño.`,"COMBATE");
 if(!e.hp){if(e.boss){state.fenrirDown=true;state.items.potion+=3;log("El santuario queda libre.","VICTORIA");}const xp=35+10*(state.foe%FOES.length);state.xp+=xp;state.souls++;state.kills++;state.essence+=5;log(`${e.name} cae. +${xp} EXP.`,"VICTORIA");if(state.kills%3===0){state.items.potion++;log("Encuentras una poción.","BOTÍN");}levelCheck();}
}
function gula(){act(()=>{state.essence-=15;const s=state.enemy.skill;hit(24+state.level*3,"Gula devora");if(!state.enemy.hp){state.essence+=12;if(!state.skills.includes(s)){state.skills.push(s);log(`Gula aprende «${s}».`,"GULA");}}});}
function azureTurn(){
 if(!state.enemy.hp||!state.azureHp)return;
 if(state.hp<state.maxHp*.4){state.hp=Math.min(state.maxHp,state.hp+18+state.azureLevel*2);log("Azure decide curarte.","AZURE");}
 else hit(7+state.azureLevel*2,"Azure ataca por decisión propia");
 if(!state.enemy.hp){state.azureLevel++;log(`Azure sube al nivel ${state.azureLevel}.`,"AZURE");}
}
function enemyTurn(){
 const e=state.enemy;if(!e.hp)return;
 if(state.azureHp&&Math.random()<.3){state.azureHp=Math.max(0,state.azureHp-e.attack);flash("ally");log(`${e.name} hiere a Azure: ${e.attack}.`,"DAÑO");}
 else{state.hp=Math.max(0,state.hp-e.attack);flash("hero");log(`${e.name} te hiere: ${e.attack}.`,"DAÑO");}
}
function act(fn){
 if(busy)return;busy=true;view="main";fn();render();
 setTimeout(()=>{azureTurn();render();setTimeout(()=>{enemyTurn();finish();},600);},600);
}
function saveQuiet(){localStorage.setItem("nemesis-save",JSON.stringify(state));}
$("saveBtn").onclick=save;
$("characterBtn").onclick=()=>toast(`Nekomata · Segador de Almas · Nivel ${state.level}`);
$("journalBtn").onclick=()=>toast(`${state.kills} enemigos derrotados · ${state.souls} almas absorbidas`);
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}

function levelCheck(){while(state.xp>=state.xpNext){state.xp-=state.xpNext;state.level++;state.xpNext=Math.round(state.xpNext*1.35);state.maxHp+=12;state.hp=state.maxHp;state.essence+=8;log(`¡Has alcanzado el nivel ${state.level}!`,"NIVEL");}}

// Mapa: T árbol, . hierba, p sendero, b moras, c cofre, r ruina, f suelo del santuario, B jefe
const N=36,S=32,VIEW=11,START={x:18,y:33};
const grid=[...Array(N)].map((_,y)=>[...Array(N)].map((_,x)=>x<2||y<2||x>N-3||y>N-3||(x*37+y*91+x*y*13)%11<4?"T":"."));
function box(x1,y1,x2,y2,t){for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++)grid[y][x]=t;}
[[17,26,19,33],[6,26,19,27],[6,17,7,27],[6,17,17,18],[17,10,18,18],[19,26,30,27],[29,14,30,27],[18,14,30,15],[4,8,5,18],[4,8,9,9],[26,5,27,14]].forEach(r=>box(...r,"p"));
box(10,2,25,11,"r");box(11,3,24,10,"f");box(17,11,18,11,"f");
[[14,5],[21,5],[14,8],[21,8]].forEach(([x,y])=>grid[y][x]="r");
[[16,29],[20,31],[8,25],[5,19],[13,16],[31,20],[28,25],[22,16],[3,11],[9,7],[28,8],[16,23]].forEach(([x,y])=>grid[y][x]="b");
[[9,8],[27,5],[31,27]].forEach(([x,y])=>grid[y][x]="c");
grid[4][17]="B";
state.got=state.got||{};state.inBattle=state.inBattle||false;
const at=(x,y)=>state.got[x+","+y];
function screen(){$("world").hidden=state.inBattle;document.querySelector(".battle").hidden=!state.inBattle;}
function leave(){state.inBattle=false;state.azureHp=state.azureMaxHp;screen();finish();}
function fight(boss){
 if(boss)state.enemy={name:"Fenrir Ancestral",icon:"",img:"fenrir.jpg",hp:260,maxHp:260,attack:17,skill:"Aullido dorado",boss:true};
 else{state.foe=Math.floor(Math.random()*3);newFoe();}
 state.inBattle=true;state.safe=5;log(`Aparece: ${state.enemy.name}.`);screen();finish();$("turn").scrollIntoView({block:"start"});
}
function step(dx,dy){
 if(state.inBattle)return;
 if(!state.hp){state.hp=state.maxHp;}
 const p=state.pos||{...START},x=p.x+dx,y=p.y+dy,t=grid[y][x],k=x+","+y;
 if(t==="T"||t==="r")return;
 if(t==="b"){if(!at(x,y)){state.got[k]=1;state.hp=Math.min(state.maxHp,state.hp+25);state.essence+=8;toast("Moras: +25 PV y +8 esencia");render();saveQuiet();}return;}
 if(t==="c"){if(!at(x,y)){state.got[k]=1;state.items.potion+=2;state.items.ether++;state.items.elixir++;toast("Cofre: 2 pociones, 1 éter y 1 elixir");render();saveQuiet();}return;}
 if(t==="B"&&!state.fenrirDown){fight(true);return;}
 state.pos={x,y};state.safe=(state.safe||0)-1;
 if(state.safe<=0&&t!=="f"&&Math.random()<.004){fight(false);return;}
 if(state.safe<-40){for(const i in state.got){const[a,b]=i.split(",");if(grid[b][a]==="b")delete state.got[i];}state.safe=0;}
 render();saveQuiet();
}
function drawMap(){
 const c=$("map").getContext("2d"),p=state.pos||START,cam=v=>Math.max(0,Math.min(N-VIEW,v-5)),ox=cam(p.x),oy=cam(p.y);
 const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill();};
 const icon=(e,x,y)=>{c.font="24px serif";c.textAlign="center";c.textBaseline="middle";c.fillStyle="#fff";c.fillText(e,x+16,y+18);};
 for(let j=0;j<VIEW;j++)for(let i=0;i<VIEW;i++){
  const gx=i+ox,gy=j+oy,t=grid[gy][gx],x=i*S,y=j*S;
  c.fillStyle=t==="p"?"#2a2138":t==="r"?"#4a4458":t==="f"||t==="B"?"#211d2c":"#141022";c.fillRect(x,y,S,S);
  if(t==="T"){dot(x+16,y+15,15,"#0f1b45");dot(x+11,y+11,9,"#1b2c66");dot(x+20,y+9,6,"#263b7c");}
  if(t==="r"){c.strokeStyle="#6c6480";c.strokeRect(x+2,y+2,S-4,S-4);}
  if(t==="."&&(gx*7+gy*5)%13===0){dot(x+16,y+16,14,"#8a4fd022");dot(x+16,y+16,7,"#a870ee44");dot(x+16,y+16,2,"#d9b8ff");}
  if(t==="b"){dot(x+16,y+18,12,"#1d3b3a");if(!at(gx,gy))[[10,14],[19,12],[15,21],[23,20]].forEach(([a,b])=>dot(x+a,y+b,3.5,"#b04ad0"));}
  if(t==="c")icon(at(gx,gy)?"📭":"🎁",x,y);
  if(t==="B"&&!state.fenrirDown){dot(x+16,y+16,16,"#ffcc4477");icon("🐺",x,y);}
 }
 const x=(p.x-ox)*S,y=(p.y-oy)*S;dot(x+16,y+16,14,"#c9a0ff55");if(typeof art!=="undefined"&&art.naturalWidth)c.drawImage(art,(state.heroForm||0)*240,0,240,320,x+1,y-9,30,40);else icon("🐈‍⬛",x,y);
}
document.querySelectorAll(".pad button").forEach(b=>b.onclick=()=>step(...b.dataset.d.split(",").map(Number)));
mapReady=true;screen();render();

// Pantalla de estado y objetos (botón Personaje)
const sheet=document.createElement("dialog");sheet.id="sheet";document.body.append(sheet);
function openSheet(){
 const s=state,no=s.inBattle||!s.hp;
 sheet.innerHTML=`<h2>Estado</h2>
 <h3>Nekomata, Segador de Almas</h3>
 <p>Nivel ${s.level} · EXP ${s.xp}/${s.xpNext}<br>PV ${s.hp}/${s.maxHp}<br>Esencia ${s.essence}<br>Ataque ${14+s.level*2} · Gula ${24+s.level*3}<br>Almas devoradas: ${s.souls}</p>
 <h3>Azure</h3><p>Nivel ${s.azureLevel} · PV ${s.azureHp}/${s.azureMaxHp}<br>Ataque ${7+s.azureLevel*2}</p>
 <h3>Habilidades</h3><p>${["Gula",...s.skills].map(escapeHtml).join(", ")}</p>
 <h3>Objetos</h3>
 <button data-i="potion" ${no||!s.items.potion||s.hp>=s.maxHp?"disabled":""}>Usar poción (+40 PV): quedan ${s.items.potion}</button>
 <button data-i="ether" ${no||!s.items.ether?"disabled":""}>Usar éter (+25 esencia): quedan ${s.items.ether}</button>
 ${s.inBattle?"<p>En batalla, usa el botón Objeto.</p>":""}
 <button data-i="close">Cerrar</button>`;
 sheet.querySelectorAll("button").forEach(b=>b.onclick=()=>{
  const i=b.dataset.i;if(i==="close")return sheet.close();
  s.items[i]--;if(i==="potion")s.hp=Math.min(s.maxHp,s.hp+40);else s.essence+=25;
  render();saveQuiet();openSheet();
 });
 if(!sheet.open)sheet.showModal();
}
$("characterBtn").onclick=openSheet;
