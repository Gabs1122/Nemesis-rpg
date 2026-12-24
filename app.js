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
let view="main",busy=false;
state.skills=state.skills||[];state.items=state.items||{potion:3,ether:2};state.foe=state.foe||0;
if(!state.enemy.icon)newFoe();
function newFoe(){const f=FOES[state.foe%FOES.length];state.enemy={...f,hp:f.maxHp};}
function render(){
 const e=state.enemy;
 $("level").textContent=state.level;$("xpText").textContent=`${state.xp} / ${state.xpNext}`;$("xpBar").style.width=`${100*state.xp/state.xpNext}%`;
 $("hpText").textContent=`${state.hp} / ${state.maxHp}`;$("hpBar").style.width=`${100*state.hp/state.maxHp}%`;$("essenceText").textContent=state.essence;$("essenceInventory").textContent=state.essence;
 $("azureLevel").textContent=`Nv. ${state.azureLevel}`;$("azureHp").textContent=`${state.azureHp} PV`;$("soulCount").textContent=`${state.souls} almas`;
 $("enemyName").textContent=e.name;$("foeIcon").textContent=e.icon;$("enemyHpText").textContent=`${e.hp} / ${e.maxHp} PV`;$("enemyHpBar").style.width=`${100*e.hp/e.maxHp}%`;
 $("foe").style.opacity=e.hp?1:.3;$("hero").style.opacity=state.hp?1:.3;$("ally").style.opacity=state.azureHp?1:.3;
 $("turn").textContent=!state.hp?"Derrota":!e.hp?"Victoria":busy?"Espera…":"Tu turno";
 menu();renderLog();
}
function menu(){
 let list;
 if(!state.hp)list=[["Levantarse",()=>{state.hp=state.maxHp;state.azureHp=state.azureMaxHp;state.essence=Math.max(state.essence,30);newFoe();finish();}]];
 else if(!state.enemy.hp)list=[["Siguiente combate",()=>{state.foe++;newFoe();state.azureHp=state.azureMaxHp;log(`Aparece: ${state.enemy.name}.`);finish();}]];
 else if(view==="skill")list=[["Gula (15 esencia)",gula,state.essence<15],...state.skills.map(s=>[`${s} (10)`,()=>act(()=>{state.essence-=10;hit(30+state.level*3,s);}),state.essence<10]),["Volver",()=>go("main")]];
 else if(view==="item")list=[[`Poción: +40 PV (${state.items.potion})`,()=>act(()=>{state.items.potion--;state.hp=Math.min(state.maxHp,state.hp+40);log("Usas una poción.","OBJETO");}),!state.items.potion],[`Éter: +25 esencia (${state.items.ether})`,()=>act(()=>{state.items.ether--;state.essence+=25;log("Usas un éter.","OBJETO");}),!state.items.ether],["Volver",()=>go("main")]];
 else list=[["⚔ Atacar",()=>act(()=>{state.essence+=3;hit(14+state.level*2,"Tu guadaña corta");})],["◉ Habilidad",()=>go("skill")],["✚ Objeto",()=>go("item")],["↩ Huir",()=>{state.foe++;newFoe();log("Huyes. Otro enemigo te sale al paso.");finish();}]];
 $("menu").replaceChildren(...list.map(([text,fn,off])=>{const b=document.createElement("button");b.className="action";b.textContent=text;b.disabled=busy||!!off;b.onclick=fn;return b;}));
}
function go(v){view=v;render();}
function finish(){view="main";busy=false;render();saveQuiet();}
function flash(id){const el=$(id);el.classList.remove("hit");void el.offsetWidth;el.classList.add("hit");}
function hit(dmg,source){
 const e=state.enemy,d=Math.min(dmg,e.hp);if(!d)return;e.hp-=d;flash("foe");log(`${source}: ${d} de daño.`,"COMBATE");
 if(!e.hp){const xp=35+10*(state.foe%FOES.length);state.xp+=xp;state.souls++;state.kills++;state.essence+=5;log(`${e.name} cae. +${xp} EXP.`,"VICTORIA");if(state.kills%3===0){state.items.potion++;log("Encuentras una poción.","BOTÍN");}levelCheck();}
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
render();
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}

function levelCheck(){while(state.xp>=state.xpNext){state.xp-=state.xpNext;state.level++;state.xpNext=Math.round(state.xpNext*1.35);state.maxHp+=12;state.hp=state.maxHp;state.essence+=8;log(`¡Has alcanzado el nivel ${state.level}!`,"NIVEL");}}
