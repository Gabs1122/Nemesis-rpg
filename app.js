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
function render(){
 $("level").textContent=state.level;$("xpText").textContent=`${state.xp} / ${state.xpNext}`;$("xpBar").style.width=`${100*state.xp/state.xpNext}%`;
 $("hpText").textContent=`${state.hp} / ${state.maxHp}`;$("hpBar").style.width=`${100*state.hp/state.maxHp}%`;$("essenceText").textContent=state.essence;$("essenceInventory").textContent=state.essence;
 $("azureLevel").textContent=`Nv. ${state.azureLevel}`;$("azureHp").textContent=`${state.azureHp} PV`;$("soulCount").textContent=`${state.souls} almas`;
 $("enemyName").textContent=state.enemy.name;$("enemyHpText").textContent=`${state.enemy.hp} / ${state.enemy.maxHp}`;$("enemyHpBar").style.width=`${100*state.enemy.hp/state.enemy.maxHp}%`;
 $("enemyDescription").textContent=state.enemy.description;$("enemyState").textContent=state.enemy.hp>0?"HOSTIL":"DERROTADO";
 $("attackBtn").disabled=state.enemy.hp<=0;$("gulaBtn").disabled=state.enemy.hp<=0||state.essence<15;$("azureBtn").disabled=state.enemy.hp<=0||state.azureHp<=0;
 renderLog();
}
function enemyTurn(){
 if(state.enemy.hp<=0)return;
 const dmg=state.enemy.attack;state.hp=Math.max(0,state.hp-dmg);log(`El ${state.enemy.name.toLowerCase()} te alcanza y causa ${dmg} de daño.`,"DAÑO");
 if(state.hp===0){log("Has caído. Concéntrate para recuperar fuerzas antes de volver a luchar.","SISTEMA");}
}
function damageEnemy(dmg,source){
 const dealt=Math.min(dmg,state.enemy.hp);state.enemy.hp-=dealt;log(`${source}: ${dealt} de daño.`,"COMBATE");
 if(state.enemy.hp<=0){log(`El enemigo ha sido derrotado. Obtienes 35 EXP y 1 fragmento de esencia.`,"VICTORIA");state.xp+=35;state.essence+=1;state.souls+=1;state.kills++;levelCheck();}
}
function levelCheck(){while(state.xp>=state.xpNext){state.xp-=state.xpNext;state.level++;state.xpNext=Math.round(state.xpNext*1.35);state.maxHp+=12;state.hp=state.maxHp;state.essence+=8;log(`¡Has alcanzado el nivel ${state.level}! Tu vitalidad máxima aumenta.`,"NIVEL");}}
function playerAction(fn){if(state.hp<=0){toast("Necesitas recuperarte primero.");return;}fn();if(state.enemy.hp>0)enemyTurn();render();saveQuiet();}
$("attackBtn").onclick=()=>playerAction(()=>damageEnemy(16+state.level*2,"Tu guadaña espiritual corta cuerpo y alma"));
$("gulaBtn").onclick=()=>playerAction(()=>{if(state.essence<15)return;state.essence-=15;damageEnemy(27+state.level*3,"Gula devora una porción de esencia");if(state.enemy.hp<=0){state.essence+=12;log("Gula absorbe la esencia residual: +12 esencia.","GULA");}});
$("azureBtn").onclick=()=>playerAction(()=>{const dmg=12+state.azureLevel*2;damageEnemy(dmg,"Azure ejecuta un ataque coordinado");});
$("restBtn").onclick=()=>{const before=state.essence;state.essence=Math.min(60,state.essence+10);if(state.hp<state.maxHp)state.hp=Math.min(state.maxHp,state.hp+5);log(`Te concentras. Recuperas ${state.essence-before} de esencia y hasta 5 PV.`,"DESCANSO");render();saveQuiet();};
function saveQuiet(){localStorage.setItem("nemesis-save",JSON.stringify(state));}
$("saveBtn").onclick=save;
$("characterBtn").onclick=()=>toast(`Nekomata · Segador de Almas · Nivel ${state.level}`);
$("journalBtn").onclick=()=>toast(`${state.kills} enemigos derrotados · ${state.souls} almas absorbidas`);
render();
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
