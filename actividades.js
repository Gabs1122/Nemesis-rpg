// Actividades estilo clásico de mundo abierto: pesca, cocina, caza,
// maestros que enseñan técnicas y forma verdadera de Nero.
state.fish = state.fish || 0;
state.cooked = state.cooked || 0;
state.masters = state.masters || {};
const FISH = [
  {n:"Pez lunar",icon:"🐟",gold:25},{n:"Trucha de jade",icon:"🐠",gold:45},
  {n:"Anguila eléctrica",icon:"⚡",gold:80},{n:"Pez abisal",icon:"🦑",gold:150},
  {n:"Carpa dorada",icon:"✨",gold:300},
];
const RECIPES = [
  {id:"sopa_luna",need:["pescado_lago","baya_ceniza"],n:"Sopa de luna"},
  {id:"carne_ceniza",need:["pan_puerto","corazon_brasa"],n:"Carne a la ceniza"},
  {id:"te_jade",need:["miel_jade","semilla_jade"],n:"Té de jade"},
  {id:"elixir_lunar",need:["lagrima_luz","fragmento_esencia"],n:"Elixir lunar"},
];
const MASTERS = [
  {id:"oren",n:"Anciano Oren",d:"Enseña Guardia firme: DEF +3 permanente",cost:300,apply:()=>{state.masterDef=(state.masterDef||0)+3;}},
  {id:"mireia",n:"Mireia la cazadora",d:"Enseña Ojo certero: ATQ +4 permanente",cost:500,apply:()=>{state.masterAtk=(state.masterAtk||0)+4;}},
  {id:"ondina",n:"Ondina del lago",d:"Enseña Respiración lunar: PM +20 permanente",cost:600,apply:()=>{state.masterPm=(state.masterPm||0)+20;}},
];
window.openActivities = function(){
  const acts = {
    fish: () => {
      toast("🎣 Lanzas el sedal… el agua se mueve…");
      setTimeout(() => {
      const f = FISH[Math.min(FISH.length-1, Math.floor(Math.pow(Math.random(),1.6)*FISH.length))];
      state.fish++; state.gold += f.gold;
      if(Math.random() < .3) grantItem("pescado_lago");
      toast(`${f.icon} ¡${f.n}! +${f.gold} oro · Peces: ${state.fish}`);
      render(); saveQuiet(); openActivities();
      }, 1400);
    },
    hunt: () => {
      const loot = ["carne_ceniza","pan_puerto","baya_ceniza","colmillo_lobo"][Math.floor(Math.random()*4)];
      grantItem(loot); render(); saveQuiet(); openActivities();
    },
    form: () => {
      state.trueForm = !state.trueForm;
      toast(state.trueForm ? "🐈‍⬛ ¡Forma verdadera Nekomata! ATQ y DEF suben" : "Vuelves a forma humana");
      render(); saveQuiet(); openActivities();
    },
    back: () => openItems(),
  };
  for(const r of RECIPES) acts["cook:"+r.id] = () => {
    if(r.need.some(id => !(state.bag[id] > 0))){ toast("Te faltan ingredientes"); return; }
    r.need.forEach(id => state.bag[id]--);
    grantItem(r.id); state.cooked++; render(); saveQuiet(); openActivities();
  };
  for(const m of MASTERS) acts["master:"+m.id] = () => {
    if(state.masters[m.id]){ toast("Ya aprendiste de este maestro"); return; }
    if(state.gold < m.cost){ toast("No tienes oro suficiente"); return; }
    state.gold -= m.cost; state.masters[m.id] = 1; m.apply();
    toast(`🎓 ${m.n} te enseña su técnica`); render(); saveQuiet(); openActivities();
  };
  const cookRows = RECIPES.map(r =>
    `<div class="item"><div><b>🍳 ${r.n}</b><small>Ingredientes: ${r.need.map(id=>ITEMS[id].n).join(" + ")}</small></div>`
    + btn("cook:"+r.id,"Cocinar") + `</div>`).join("");
  const masterRows = MASTERS.map(m =>
    `<div class="item"><div><b>🎓 ${m.n}${state.masters[m.id]?" ✓":""}</b><small>${m.d} · ${m.cost} oro</small></div>`
    + btn("master:"+m.id, state.masters[m.id] ? "Aprendido" : "Aprender") + `</div>`).join("");
  panel(`<h2>🎣 Actividades de Aethelia</h2>`
    + `<p>Peces: ${state.fish} · Platos cocinados: ${state.cooked} · Forma: ${state.trueForm ? "Nekomata 🐈‍⬛" : "Humana"}</p>`
    + btn("fish","🎣 Pescar") + btn("hunt","🏹 Cazar") + btn("form","🐈‍⬛ Forma verdadera")
    + `<h3>🍳 Cocina</h3>${cookRows}<h3>🎓 Maestros</h3>${masterRows}`
    + btn("back","← Inventario"), acts);
};
// La forma verdadera y los maestros golpean de verdad.
const prevHitAct = hit;
hit = function(dmg, source){
  const bonus = (state.masterAtk || 0) + (state.trueForm ? 12 : 0);
  return prevHitAct(dmg + bonus, source);
};
const prevOpenItemsAct = openItems;
openItems = function(){
  prevOpenItemsAct();
  const b = document.createElement("button");
  b.textContent = "🎣 Actividades"; b.onclick = () => openActivities();
  sheet.prepend(b);
};
