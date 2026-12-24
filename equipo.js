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

// Catálogo completo para todo el juego: tiendas, cofres y jefes.
Object.assign(EQUIP, {
  daga_puerto:{n:"Daga del puerto",icon:"🔪",slot:"arma",atk:9,price:180,d:"Tienda de Puerto Lunaria"},
  hacha_minera:{n:"Hacha minera",icon:"🪓",slot:"arma",atk:14,price:420,d:"Tienda de Aldea Minera"},
  arco_luna:{n:"Arco de la luna",icon:"🏹",slot:"arma",atk:18,price:800,d:"Tienda del Lago de la Luna"},
  baston_santuario:{n:"Bastón del santuario",icon:"🪄",slot:"arma",atk:15,pm:20,price:750,d:"Tienda del Santuario"},
  espada_sol:{n:"Espada del sol",icon:"☀️",slot:"arma",atk:26,price:2400,d:"Tienda de Puerto del Sol"},
  guadaña_vacio:{n:"Guadaña del Vacío",icon:"🕳️",slot:"arma",atk:40,d:"Solo la suelta El Vacío"},
  colmillo_fenrir:{n:"Colmillo de Fenrir",icon:"🐺",slot:"arma",atk:22,d:"Solo lo suelta Fenrir"},
  aguijon_hidra:{n:"Aguijón de hidra",icon:"🐍",slot:"arma",atk:19,d:"Solo lo suelta la Hidra"},
  tela_arana:{n:"Manto de seda arácnida",icon:"🕸️",slot:"armadura",def:9,d:"Solo lo suelta la Araña Monstruosa"},
  escamas_leviatan:{n:"Escamas de Leviatán",icon:"🌊",slot:"armadura",def:18,d:"Solo lo suelta el Leviatán"},
  coraza_tauro:{n:"Coraza de Tauro",icon:"♉",slot:"armadura",def:22,d:"Cámara del Zodiaco"},
  botas_puerto:{n:"Botas del puerto",icon:"🥾",slot:"armadura",def:5,price:220,d:"Tienda de Puerto Lunaria"},
  peto_minero:{n:"Peto minero",icon:"⛏️",slot:"armadura",def:8,price:500,d:"Tienda de Aldea Minera"},
  velo_lago:{n:"Velo del lago",icon:"💧",slot:"armadura",def:10,pm:10,price:900,d:"Tienda del Lago"},
  anillo_fuego:{n:"Anillo de fuego",icon:"🔥",slot:"accesorio",atk:6,price:600,d:"Tienda del Desierto Rojo"},
  anillo_hielo:{n:"Anillo de hielo",icon:"❄️",slot:"accesorio",def:6,price:600,d:"Tienda de la Cordillera"},
  colgante_eco:{n:"Colgante del Eco",icon:"🔔",slot:"accesorio",pm:25,d:"Cofre oculto de las Ruinas"},
  broche_umbral:{n:"Broche del Umbral",icon:"🚪",slot:"accesorio",atk:10,def:4,d:"Cofre oculto de Sombras"},
  corona_aries:{n:"Corona de Aries",icon:"♈",slot:"accesorio",atk:14,d:"Solo la suelta Aries"},
  perla_piscis:{n:"Perla de Piscis",icon:"♓",slot:"accesorio",pm:30,def:6,d:"Solo la suelta Piscis"},
});
const BOSS_DROP = {"Fenrir":"colmillo_fenrir","Hidra":"aguijon_hidra","El Vacío":"guadaña_vacio",
  "Araña":"tela_arana","Leviatán":"escamas_leviatan","Aries":"corona_aries","Piscis":"perla_piscis"};
let bossLootFor = null;
setInterval(() => {
  if(state.inBattle && state.enemy && state.enemy.hp <= 0 && bossLootFor !== state.enemy){
    bossLootFor = state.enemy;
    for(const [name,id] of Object.entries(BOSS_DROP))
      if(state.enemy.name.includes(name) && !state.gear.includes(id)){
        state.gear.push(id); toast(`${EQUIP[id].icon} ¡Botín de jefe: ${EQUIP[id].n}!`); saveQuiet();
      }
  }
  if(!state.inBattle) bossLootFor = null;
}, 460);
// Tienda dentro del inventario: comprar equipo y consumibles con oro.
const SHOP = [...Object.entries(EQUIP).filter(([,g]) => g.price).map(([id,g]) => ({id,g,price:g.price})),
  {id:"pocion",price:30},{id:"eter",price:40},{id:"pocion_mayor",price:120},
  {id:"elixir_lunar",price:400},{id:"pluma_fenix",price:250},{id:"panacea",price:150}];
window.openShop = function(){
  const rows = SHOP.map(({id,g,price}) => {
    const owned = g && state.gear.includes(id);
    const name = g ? `${g.icon} ${g.n}` : `${ITEMS[id].icon} ${ITEMS[id].n}`;
    const desc = g ? g.d : ITEMS[id].d;
    return `<div class="item"><div><b>${name}</b><small>${desc}</small></div>`
      + (owned ? btn("noop","Tuyo") : btn("buy:"+id, `${price} oro`)) + `</div>`;
  }).join("");
  const acts = {noop:()=>{}, back:()=>openItems()};
  for(const {id,g,price} of SHOP) acts["buy:"+id] = () => {
    if(state.gold < price){ toast("No tienes oro suficiente"); return; }
    state.gold -= price;
    if(g) state.gear.push(id); else state.bag[id] = (state.bag[id]||0) + 1;
    toast("🛒 Compra realizada"); render(); saveQuiet(); openShop();
  };
  panel(`<h2>🛒 Tienda</h2><p>Oro: ${state.gold}</p>${rows}` + btn("back","← Inventario"), acts);
};
// Botón de tienda al abrir inventario.
const prevOpenItemsShop = openItems;
openItems = function(){
  prevOpenItemsShop();
  const b = document.createElement("button");
  b.textContent = "🛒 Tienda"; b.onclick = () => openShop();
  sheet.prepend(b);
};
// Cofres ocultos con equipo.
const GEAR_HIDDEN = {ruins:[[600,250,"colgante_eco"]], sombras:[[900,300,"broche_umbral"]],
  zodiaco:[[300,300,"coraza_tauro"]]};
setInterval(() => {
  if(state.inBattle || !state.w) return;
  for(const [x,y,id] of GEAR_HIDDEN[state.w.map] || []){
    const key = "gear:" + state.w.map + ":" + x + "," + y;
    if(state.hiddenFound[key]) continue;
    if(Math.hypot(state.w.x - x, state.w.y - y) < 42){
      state.hiddenFound[key] = 1;
      if(!state.gear.includes(id)) state.gear.push(id);
      toast(`✦ ¡Cofre oculto! ${EQUIP[id].icon} ${EQUIP[id].n}`);
      saveQuiet();
    }
  }
}, 520);
