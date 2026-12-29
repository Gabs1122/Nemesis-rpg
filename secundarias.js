// Mundo abierto: encargos, cacerías, recolección y actividades además
// de la historia principal. Siempre hay algo que hacer en Aethelia.
const ENCARGOS_MUNDO = [
  {id:"caza_lobos",n:"Cacería: lobos del bosque",d:"Derrota 5 criaturas en el Bosque de Ceniza",goal:5,type:"kills",zone:"forest",reward:{gold:200,item:"pocion_mayor"}},
  {id:"caza_jade",n:"Cacería: bestias de jade",d:"Derrota 5 criaturas en el Bosque de Jade",goal:5,type:"kills",zone:"jade",reward:{gold:350,item:"miel_jade"}},
  {id:"caza_desierto",n:"Cacería: calor rojo",d:"Derrota 6 criaturas en el Desierto Rojo",goal:6,type:"kills",zone:"desert",reward:{gold:500,item:"anillo_fuego"}},
  {id:"caza_lago",n:"Cacería: aguas quietas",d:"Derrota 5 criaturas en el Lago de la Luna",goal:5,type:"kills",zone:"lago",reward:{gold:450,item:"perla"}},
  {id:"almas10",n:"Almas para Gula",d:"Absorbe 10 almas",goal:10,type:"souls",reward:{gold:300,item:"fragmento_esencia"}},
  {id:"almas30",n:"Banquete de Gula",d:"Absorbe 30 almas",goal:30,type:"souls",reward:{gold:900,item:"elixir_lunar"}},
  {id:"cofres",n:"Cazatesoros",d:"Encuentra 3 cofres ocultos",goal:3,type:"chests",reward:{gold:600,item:"mapa_tesoro"}},
  {id:"vinculo",n:"Vínculo lunar",d:"Sube el vínculo con Azure a 50",goal:50,type:"bond",reward:{gold:400,item:"talisman_luna"}},
  {id:"nivel10",n:"Segador en alza",d:"Alcanza el nivel 10",goal:10,type:"level",reward:{gold:700,item:"eter_mayor"}},
  {id:"nivel20",n:"Leyenda de Aethelia",d:"Alcanza el nivel 20",goal:20,type:"level",reward:{gold:1800,item:"ojo_chronos"}},
  {id:"oro",n:"Bolsillo lleno",d:"Ten 2000 de oro a la vez",goal:2000,type:"gold",reward:{item:"corona_zodiaco"}},
  {id:"explorador",n:"Explorador de Aethelia",d:"Visita 8 zonas distintas",goal:8,type:"zones",reward:{gold:800,item:"cuerda_escape"}},
];
state.side = state.side || {};
function encargoProgress(q){
  if(q.type === "kills") return Math.min(q.goal, (state.sideKills||{})[q.zone] || 0);
  if(q.type === "souls") return Math.min(q.goal, state.souls);
  if(q.type === "chests") return Math.min(q.goal, Object.keys(state.hiddenFound||{}).length);
  if(q.type === "bond") return Math.min(q.goal, state.bond || 0);
  if(q.type === "level") return Math.min(q.goal, state.level);
  if(q.type === "gold") return Math.min(q.goal, state.gold);
  if(q.type === "zones") return Math.min(q.goal, (state.visited||[]).length);
  return 0;
}
// Contar cacerías por zona al vencer.
let sideKillFor = null;
setInterval(() => {
  if(state.inBattle && state.enemy && state.enemy.hp <= 0 && sideKillFor !== state.enemy){
    sideKillFor = state.enemy;
    state.sideKills = state.sideKills || {};
    const z = ((state.w && state.w.map) || "").replace(/^(forest|jade|lago|desert|aridas)_.+/, "$1"); // pantallas nuevas cuentan para su zona madre
    if(z) state.sideKills[z] = (state.sideKills[z] || 0) + 1;
    saveQuiet();
  }
  if(!state.inBattle) sideKillFor = null;
}, 470);
window.openSideQuests = function(){
  const rows = ENCARGOS_MUNDO.map(q => {
    const done = state.side[q.id] === "done";
    const p = encargoProgress(q);
    const ready = !done && p >= q.goal;
    const rew = [q.reward.gold ? q.reward.gold + " oro" : "", q.reward.item ? (ITEMS[q.reward.item]?.n || EQUIP[q.reward.item]?.n || q.reward.item) : ""].filter(Boolean).join(" + ");
    return `<div class="item"><div><b>${done ? "✓ " : ""}${q.n}</b>`
      + `<small>${q.d} · ${p}/${q.goal} · Recompensa: ${rew}</small></div>`
      + (ready ? btn("claim:"+q.id,"Cobrar") : btn("noop", done ? "Hecha" : "En curso")) + `</div>`;
  }).join("");
  const acts = {noop:()=>{}};
  for(const q of ENCARGOS_MUNDO) acts["claim:"+q.id] = () => {
    if(state.side[q.id] === "done" || encargoProgress(q) < q.goal) return;
    state.side[q.id] = "done";
    if(q.reward.gold) state.gold += q.reward.gold;
    if(q.reward.item){
      if(ITEMS[q.reward.item]) grantItem(q.reward.item);
      else if(EQUIP[q.reward.item] && !state.gear.includes(q.reward.item)) state.gear.push(q.reward.item);
    }
    toast(`🏆 Encargo completado: ${q.n}`);
    render(); saveQuiet(); openSideQuests();
  };
  panel(`<h2>🌍 Encargos de Aethelia</h2><p>Mundo abierto: cacerías, almas, cofres, vínculo y exploración además de la historia.</p>${rows}`, acts);
};
// Acceso desde el inventario y el diario.
const prevOpenItemsSide = openItems;
openItems = function(){
  prevOpenItemsSide();
  const b = document.createElement("button");
  b.textContent = "🌍 Encargos"; b.onclick = () => openSideQuests();
  sheet.prepend(b);
};
