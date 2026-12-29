// Objetos de NÉMESIS: consumibles, materiales de monstruo y tesoros.
// Con 400 criaturas, el botín tiene que dar para mucho: cada elemento y
// cada zona sueltan lo suyo, y todo sirve para algo.
const ITEMS = {
  // Curación y PM
  pocion:{n:"Poción",icon:"🧪",d:"+60 PV a Nero",use:()=>{state.hp=Math.min(state.maxHp,state.hp+60);}},
  pocion_mayor:{n:"Poción mayor",icon:"🍶",d:"+160 PV a Nero",use:()=>{state.hp=Math.min(state.maxHp,state.hp+160);}},
  elixir_lunar:{n:"Elixir lunar",icon:"🌙",d:"PV y PM completos",use:()=>{state.hp=state.maxHp;state.essence=maxMp();}},
  eter:{n:"Éter",icon:"💧",d:"+35 PM",use:()=>{state.essence=Math.min(maxMp(),state.essence+35);}},
  eter_mayor:{n:"Éter mayor",icon:"🌊",d:"PM completos",use:()=>{state.essence=maxMp();}},
  baya_ceniza:{n:"Baya de ceniza",icon:"🫐",d:"+30 PV y +10 PM",use:()=>{state.hp=Math.min(state.maxHp,state.hp+30);state.essence=Math.min(maxMp(),state.essence+10);}},
  miel_jade:{n:"Miel de jade",icon:"🍯",d:"Cura a todo el grupo +50 PV",use:()=>{state.hp=Math.min(state.maxHp,state.hp+50);state.azureHp=Math.min(state.azureMaxHp,state.azureHp+50);}},
  // Estados y apoyo
  antidoto:{n:"Antídoto",icon:"🌿",d:"Cura veneno",use:()=>{if(state.status)state.status.poison=0;}},
  panacea:{n:"Panacea",icon:"✨",d:"Cura todos los estados",use:()=>{state.status={};}},
  pluma_fenix:{n:"Pluma de fénix",icon:"🪶",d:"Revive a Azure con mitad de PV",use:()=>{if(!state.azureHp)state.azureHp=Math.round(state.azureMaxHp/2);}},
  humo_escape:{n:"Bomba de humo",icon:"💨",d:"Huye de la pelea",use:()=>{if(state.inBattle)leave();}},
  talisman_luna:{n:"Talismán lunar",icon:"☽",d:"Vínculo con Azure +5",use:()=>{state.bond=Math.min(100,(state.bond||0)+5);}},
  incienso:{n:"Incienso de santuario",icon:"🕯️",d:"Aleja encuentros un rato",use:()=>{state.safe=Math.max(state.safe||0,40);}},
  // Materiales por elemento
  colmillo:{n:"Colmillo sombrío",icon:"🦷",d:"Material de sombra · venta 40 oro",sell:40},
  escama:{n:"Escama abisal",icon:"🐚",d:"Material de agua · venta 40 oro",sell:40},
  pluma_tormenta:{n:"Pluma de tormenta",icon:"⚡",d:"Material de rayo · venta 45 oro",sell:45},
  corazon_brasa:{n:"Corazón de brasa",icon:"🔥",d:"Material de fuego · venta 45 oro",sell:45},
  cristal_hielo:{n:"Cristal de hielo",icon:"❄️",d:"Material de hielo · venta 45 oro",sell:45},
  semilla_jade:{n:"Semilla de jade",icon:"🌱",d:"Material de tierra · venta 40 oro",sell:40},
  velo_viento:{n:"Velo de viento",icon:"🍃",d:"Material de viento · venta 40 oro",sell:40},
  lagrima_luz:{n:"Lágrima de luz",icon:"💎",d:"Material de luz · venta 60 oro",sell:60},
  // Tesoros raros
  fragmento_esencia:{n:"Fragmento de esencia",icon:"✦",d:"+20 PM y un alma",use:()=>{state.essence=Math.min(maxMp(),state.essence+20);state.souls++;}},
  ojo_ouroboros:{n:"Ojo de Ouroboros",icon:"👁️",d:"Tesoros del ciclo · venta 500 oro",sell:500},
  corona_zodiaco:{n:"Corona del zodiaco",icon:"👑",d:"Tesoros celestial · venta 800 oro",sell:800},
  reloj_roto:{n:"Reloj roto",icon:"🕰️",d:"Un instante detenido · venta 300 oro",sell:300},
  seda_arana:{n:"Seda de araña",icon:"🕸️",d:"Hilo casi irrompible · venta 55 oro",sell:55},
  escama_dragon:{n:"Escama de dragón",icon:"🐲",d:"Dura como acero · venta 120 oro",sell:120},
  colmillo_lobo:{n:"Colmillo de lobo lunar",icon:"🐺",d:"Brilla con la luna · venta 70 oro",sell:70},
  cuerno:{n:"Cuerno ancestral",icon:"🦄",d:"Material noble · venta 90 oro",sell:90},
  ojo_bestia:{n:"Ojo de bestia",icon:"👁️",d:"Ingrediente alquímico · venta 65 oro",sell:65},
  hueso:{n:"Hueso antiguo",icon:"🦴",d:"Material de hueso · venta 35 oro",sell:35},
  garra:{n:"Garra afilada",icon:"🐾",d:"Material de garra · venta 50 oro",sell:50},
  perla:{n:"Perla del lago",icon:"🦪",d:"Tesoro acuático · venta 150 oro",sell:150},
};
const ELEM_DROP = {sombra:"colmillo",agua:"escama",rayo:"pluma_tormenta",fuego:"corazon_brasa",
  hielo:"cristal_hielo",tierra:"semilla_jade",viento:"velo_viento",luz:"lagrima_luz"};
state.bag = state.bag || {pocion:3, eter:2, baya_ceniza:2, antidoto:1};
function grantItem(id, qty){
  if(!ITEMS[id]) return;
  state.bag[id] = (state.bag[id] || 0) + (qty || 1);
  if(state.enemy) state.enemy.loot = ITEMS[id].n;
  toast(`${ITEMS[id].icon} Obtienes: ${ITEMS[id].n}`);
}
// Botín al vencer: material del elemento del enemigo y, a veces, consumible.
let lootFor = null;
setInterval(() => {
  if(state.inBattle && state.enemy && state.enemy.hp <= 0 && lootFor !== state.enemy){
    lootFor = state.enemy;
    const e = state.enemy;
    const nameDrop = /araña|jorogumo|tsuchigumo/i.test(e.name) ? "seda_arana"
      : /dragón|wyvern|lindworm|quetzal/i.test(e.name) ? "escama_dragon"
      : /fenrir|lobo|amarok|barghest/i.test(e.name) ? "colmillo_lobo"
      : /kirin|qilin|unicornio|almiraj/i.test(e.name) ? "cuerno"
      : /kraken|leviatán|serpiente|hidra/i.test(e.name) ? "perla"
      : /esqueleto|gashadokuro|hueso/i.test(e.name) ? "hueso"
      : /tigre|león|garra|manticora|mantícora/i.test(e.name) ? "garra"
      : /ojo|beholder|carbunc/i.test(e.name) ? "ojo_bestia" : null;
    if(nameDrop && Math.random() < .7) grantItem(nameDrop);
    else if(Math.random() < .55 && ELEM_DROP[e.element]) grantItem(ELEM_DROP[e.element]);
    if(Math.random() < .3) grantItem(["pocion","eter","baya_ceniza","antidoto"][Math.floor(Math.random()*4)]);
    if(e.rare && Math.random() < .5) grantItem("fragmento_esencia");
    saveQuiet();
  }
  if(!state.inBattle) lootFor = null;
}, 400);
// Panel de objetos con uso directo.
const prevOpenItems = openItems;
openItems = function(){
  const rows = Object.entries(state.bag).filter(([,q]) => q > 0).map(([id,q]) => {
    const it = ITEMS[id]; if(!it) return "";
    return `<div class="item"><span>${it.icon}</span><div><b>${it.n} × ${q}</b>`
      + `<small>${it.d}</small></div>`
      + (it.use ? btn("use:"+id, "Usar") : btn("sell:"+id, `Vender ${it.sell}`)) + `</div>`;
  }).join("");
  const acts = {};
  for(const id of Object.keys(state.bag)){
    acts["use:"+id] = () => { if(state.bag[id] > 0){
      if((id==="pocion"||id==="pocion_mayor"||id==="baya_ceniza") && state.hp>=state.maxHp){ toast("PV ya están completos"); return; }
      state.bag[id]--; ITEMS[id].use(); toast(`${ITEMS[id].icon} ${ITEMS[id].n} usado · PV ${state.hp}/${state.maxHp}`);
      render(); saveQuiet(); openItems(); } };
    acts["sell:"+id] = () => { if(state.bag[id] > 0){ state.bag[id]--; state.gold += ITEMS[id].sell; render(); saveQuiet(); openItems(); } };
  }
  panel(`<h2>🎒 Objetos</h2><p>Oro: ${state.gold} · Almas: ${state.souls}</p>`
    + (rows || "<p>La mochila está vacía. Caza criaturas para conseguir botín.</p>"), acts);
};

// Cofres y objetos ocultos por los mapas, como en los clásicos: brillos
// discretos en rincones; al acercarte, se abren una sola vez.
const HIDDEN = {
  forest:[[115,235,"pocion_mayor"],[1226,232,"elixir_lunar"],[598,266,"talisman_luna"]],
  jade:[[300,300,"miel_jade"],[1000,500,"semilla_jade"]],
  ruins:[[400,300,"reloj_roto"],[900,450,"pocion_mayor"]],
  lago:[[460,610,"perla"],[800,300,"lagrima_luz"]],
  desert:[[300,240,"corazon_brasa"],[900,250,"eter_mayor"]], // v105: sobre el sendero (antes fuera de camino)
  mines:[[830,640,"cristal_hielo"],[400,400,"ojo_bestia"]],
  sombras:[[670,620,"colmillo"],[300,300,"panacea"]],
  cordillera:[[830,640,"pluma_tormenta"],[350,350,"pluma_fenix"]],
  zodiaco:[[1230,300,"corona_zodiaco"]],
};
state.hiddenFound = state.hiddenFound || {};
setInterval(() => {
  if(state.inBattle || !state.w) return;
  for(const [x,y,id] of HIDDEN[state.w.map] || []){
    const key = state.w.map + ":" + x + "," + y;
    if(state.hiddenFound[key]) continue;
    if(Math.hypot(state.w.x - x, state.w.y - y) < 42){
      state.hiddenFound[key] = 1;
      toast("✦ ¡Cofre oculto!");
      grantItem(id);
      saveQuiet();
    }
  }
}, 500);

// Items útiles y comida: cada uno con su uso claro.
Object.assign(ITEMS, {
  pan_puerto:{n:"Pan del puerto",icon:"🍞",d:"Comida · +40 PV",use:()=>{state.hp=Math.min(state.maxHp,state.hp+40);}},
  sopa_luna:{n:"Sopa de luna",icon:"🍲",d:"Comida · +80 PV y +20 PM",use:()=>{state.hp=Math.min(state.maxHp,state.hp+80);state.essence=Math.min(maxMp(),state.essence+20);}},
  pescado_lago:{n:"Pescado del lago",icon:"🐟",d:"Comida · grupo +60 PV",use:()=>{state.hp=Math.min(state.maxHp,state.hp+60);state.azureHp=Math.min(state.azureMaxHp,state.azureHp+60);}},
  carne_ceniza:{n:"Carne a la ceniza",icon:"🍖",d:"Comida · PV completos",use:()=>{state.hp=state.maxHp;}},
  te_jade:{n:"Té de jade",icon:"🍵",d:"Bebida · PM completos y cura estados",use:()=>{state.essence=maxMp();state.status={};}},
  tienda_campana:{n:"Tienda de campaña",icon:"⛺",d:"Descanso · grupo al completo fuera de pelea",use:()=>{if(!state.inBattle){state.hp=state.maxHp;state.azureHp=state.azureMaxHp;state.essence=maxMp();}else toast("No puedes acampar en pelea");}},
  cuerda_escape:{n:"Cuerda de escape",icon:"🪢",d:"Vuelve a Puerto Lunaria",use:()=>{if(state.w){state.w.map="puerto";state.w.x=670;state.w.y=600;if(typeof draw==="function")draw();}}},
  repelente:{n:"Repelente lunar",icon:"🌙",d:"Aleja encuentros un buen rato",use:()=>{state.safe=Math.max(state.safe||0,120);}},
  cebo:{n:"Cebo de almas",icon:"🪤",d:"Atrae criaturas raras",use:()=>{state.lure=(state.lure||0)+1;toast("Las criaturas raras se acercan…");}},
  llave_bronce:{n:"Llave de bronce",icon:"🗝️",d:"Abre cofres sellados",sell:100},
  llave_luna:{n:"Llave lunar",icon:"🔑",d:"Abre puertas de la Cámara",sell:500},
  mapa_tesoro:{n:"Mapa del tesoro",icon:"🗺️",d:"Marca cofres ocultos cercanos",use:()=>{toast("✦ El mapa vibra cerca de un cofre…");}},
  cristal_guardado:{n:"Cristal de guardado",icon:"💠",d:"Guarda la partida al instante",use:()=>{saveQuiet();toast("Partida guardada");}},
});
state.bag.pan_puerto = state.bag.pan_puerto || 2;
state.bag.tienda_campana = state.bag.tienda_campana || 1;
