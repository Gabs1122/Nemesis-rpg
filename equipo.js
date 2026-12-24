// Equipo de NÉMESIS: armas, armaduras y accesorios en el inventario.
// Cada pieza se puede equipar y cambia de verdad el combate.
const EQUIP = {
  // Armas de Nero
  katana_sombra:{n:"Katana sombría",icon:"🗡️",slot:"arma",atk:6,d:"Arma inicial del Segador"},
  guadaña_lunar:{n:"Guadaña lunar",icon:"🌙",slot:"arma",atk:12,d:"Corta con luz de luna"},
  filo_ceniza:{n:"Filo de ceniza",icon:"🔥",slot:"arma",atk:16,d:"Arde sin quemar a su dueño"},
  espada_jade:{n:"Espada de jade",icon:"💚",slot:"arma",atk:20,d:"Forjada en el Bosque de Jade"},
  lanza_tormenta:{n:"Lanza de tormenta",icon:"⚡",slot:"arma",atk:24,d:"Crepita antes de golpear"},
  guadaña_zodiaco:{n:"Guadaña del Zodiaco",icon:"♓",slot:"arma",atk:35,d:"Arma definitiva de la Cámara"},
  // Armaduras
  manto_viajero:{n:"Manto de viajero",icon:"🧥",slot:"armadura",def:3,d:"Ligero y resistente"},
  cota_sombras:{n:"Cota de sombras",icon:"🌑",slot:"armadura",def:7,d:"Tejida con noche sólida"},
  armadura_jade:{n:"Armadura de jade",icon:"🛡️",slot:"armadura",def:11,d:"Placas verdes ancestrales"},
  coraza_dragon:{n:"Coraza de dragón",icon:"🐲",slot:"armadura",def:16,d:"Escamas imposibles de perforar"},
  manto_ouroboros:{n:"Manto de Ouroboros",icon:"🐍",slot:"armadura",def:20,d:"El ciclo te protege"},
  // Accesorios
  amuleto_luna:{n:"Amuleto lunar",icon:"☽",slot:"accesorio",pm:15,d:"+15 PM máximos"},
  anillo_almas:{n:"Anillo de almas",icon:"💍",slot:"accesorio",atk:4,d:"+4 ataque"},
  botas_viento:{n:"Botas de viento",icon:"🍃",slot:"accesorio",def:2,pm:5,d:"+2 defensa, +5 PM"},
  ojo_chronos:{n:"Ojo de Chronos",icon:"👁️",slot:"accesorio",atk:8,pm:10,d:"+8 ataque, +10 PM"},
  collar_azure:{n:"Collar de Azure",icon:"🐺",slot:"accesorio",def:5,d:"+5 defensa, vínculo firme"},
};
state.equip = state.equip || {arma:"katana_sombra", armadura:"manto_viajero", accesorio:"amuleto_luna"};
state.gear = state.gear || ["katana_sombra","manto_viajero","amuleto_luna","guadaña_lunar","cota_sombras"];
function equipBonus(key){
  return Object.values(state.equip).reduce((s,id) => s + ((EQUIP[id]||{})[key] || 0), 0);
}
// El ataque equipado golpea de verdad.
const prevHitEquip = hit;
hit = function(dmg, source){
  return prevHitEquip(Math.round(dmg * (1 + equipBonus("atk") / 100)) + Math.floor(equipBonus("atk") / 2), source);
};
// Botín de equipo al vencer jefes y a veces criaturas raras.
let gearLootFor = null;
setInterval(() => {
  if(state.inBattle && state.enemy && state.enemy.hp <= 0 && gearLootFor !== state.enemy){
    gearLootFor = state.enemy;
    const pool = Object.keys(EQUIP).filter(id => !state.gear.includes(id));
    if(pool.length && (state.enemy.boss || (state.enemy.rare && Math.random() < .4))){
      const id = pool[Math.floor(Math.random() * pool.length)];
      state.gear.push(id);
      toast(`${EQUIP[id].icon} ¡Equipo nuevo: ${EQUIP[id].n}!`);
      saveQuiet();
    }
  }
  if(!state.inBattle) gearLootFor = null;
}, 450);
// Inventario completo: objetos, materiales y equipo equipable.
const prevOpenItemsEquip = openItems;
openItems = function(){
  const itemRows = Object.entries(state.bag).filter(([,q]) => q > 0).map(([id,q]) => {
    const it = ITEMS[id]; if(!it) return "";
    return `<div class="item"><span>${it.icon}</span><div><b>${it.n} × ${q}</b><small>${it.d}</small></div>`
      + (it.use ? btn("use:"+id,"Usar") : btn("sell:"+id,`Vender ${it.sell}`)) + `</div>`;
  }).join("");
  const gearRows = state.gear.map(id => {
    const g = EQUIP[id]; if(!g) return "";
    const on = state.equip[g.slot] === id;
    const stats = [g.atk?`ATQ +${g.atk}`:"", g.def?`DEF +${g.def}`:"", g.pm?`PM +${g.pm}`:""].filter(Boolean).join(" · ");
    return `<div class="item"><span>${g.icon}</span><div><b>${g.n}${on?" ✓":""}</b>`
      + `<small>${g.slot} · ${stats} — ${g.d}</small></div>`
      + (on ? btn("noop","Equipado") : btn("equip:"+id,"Equipar")) + `</div>`;
  }).join("");
  const acts = {noop:()=>{}};
  for(const id of Object.keys(state.bag)){
    acts["use:"+id] = () => { if(state.bag[id] > 0){
      if((id==="pocion"||id==="pocion_mayor"||id==="baya_ceniza") && state.hp>=state.maxHp){ toast("PV ya están completos"); return; }
      state.bag[id]--; ITEMS[id].use(); toast(`${ITEMS[id].icon} ${ITEMS[id].n} usado · PV ${state.hp}/${state.maxHp}`);
      render(); saveQuiet(); openItems(); } };
    acts["sell:"+id] = () => { if(state.bag[id] > 0){ state.bag[id]--; state.gold += ITEMS[id].sell; render(); saveQuiet(); openItems(); } };
  }
  for(const id of state.gear)
    acts["equip:"+id] = () => { state.equip[EQUIP[id].slot] = id; toast(`${EQUIP[id].icon} Equipado: ${EQUIP[id].n}`); render(); saveQuiet(); openItems(); };
  panel(`<h2>🎒 Inventario</h2><p>Oro: ${state.gold} · Almas: ${state.souls} · ATQ equipo +${equipBonus("atk")} · DEF +${equipBonus("def")}</p>`
    + `<h3>⚔️ Equipo</h3>${gearRows || "<p>Sin equipo todavía.</p>"}`
    + `<h3>🧪 Objetos y materiales</h3>${itemRows || "<p>La mochila está vacía.</p>"}`, acts);
};
