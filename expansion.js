// Expansión NÉMESIS (2026-12-24): elementos, bestiario ampliado, jefes,
// compañeros jugables, progresión y combate. Capa reversible: si se retira
// de index.html, el juego vuelve a v19 (los campos nuevos de state quedan
// dormidos en la partida y no rompen nada).
// Decisión de UI: FF6 (ventanas azules, cursor, cajas de grupo) porque el
// combate es por turnos; Zenonia exigiría rehacerlo a acción.

// ---------- Estado nuevo con defectos para partidas antiguas ----------
state.seen3 = state.seen3 || {};
state.bossesDone = state.bossesDone || {};
state.bossesSeen = state.bossesSeen || {};
state.killElem = state.killElem || {};
state.killZone = state.killZone || {};
state.skillElement = state.skillElement || {};
state.armor = state.armor || 0;
state.side = state.side || {};
state.party = state.party || {};
state.azureXp = state.azureXp || 0;
state.storyFlags = state.storyFlags || {};
if(state.fenrirDown) state.bossesDone.fenrir = 1;
if(state.quest && state.quest.fragments && state.quest.fragments.includes(2)) state.bossesDone.hidra = 1;

// ---------- Elementos y afinidades (8) ----------
const ELEM = {
  fuego:{n:"Fuego", icon:"▲", hue:-35, strong:["hielo","tierra"], skill:"Llama"},
  hielo:{n:"Hielo", icon:"◆", hue:95, strong:["viento","agua"], skill:"Escarcha"},
  rayo:{n:"Rayo", icon:"▶", hue:45, strong:["agua","viento"], skill:"Centella"},
  tierra:{n:"Tierra", icon:"●", hue:25, strong:["rayo","fuego"], skill:"Terremoto"},
  agua:{n:"Agua", icon:"▼", hue:150, strong:["fuego","tierra"], skill:"Marea"},
  viento:{n:"Viento", icon:"◀", hue:70, strong:["tierra","hielo"], skill:"Vendaval"},
  luz:{n:"Luz/Luna", icon:"★", hue:55, strong:["sombra"], skill:"Resplandor lunar"},
  sombra:{n:"Sombra/Vacío", icon:"✓", hue:190, strong:["luz"], skill:"Devorar sombras"},
};
const ELEM_KEYS = Object.keys(ELEM);
function elemMult(atkEl, defEl){
  if(!atkEl || !defEl || !ELEM[atkEl] || !ELEM[defEl]) return 1;
  if(ELEM[atkEl].strong.includes(defEl)) return 1.5;
  if(ELEM[defEl].strong.includes(atkEl)) return .6;
  return 1;
}
const FX_ELEM = {veneno:"tierra", fuego:"fuego", hielo:"hielo", drenaje:"sombra", luna:"luz"};
function elementForSkill(skill){
  if(state.skillElement[skill]) return state.skillElement[skill];
  const t = String(skill || "").toLowerCase();
  for(const [el, words] of [["fuego",/fuego|ígneo|llama|brasa/],["hielo",/hielo|helado|escarcha|glacial/],
      ["rayo",/rayo|centella|tormenta|trueno/],["agua",/agua|marea|abisal|ola/],
      ["viento",/viento|vendaval|espectral|ala/],["tierra",/tierra|veneno|roca|terremoto/],
      ["luz",/luna|luz|resplandor|aullido/],["sombra",/sombra|vacío|drenaje|devora|lamento/]])
    if(words.test(t)) return el;
  return FX_ELEM[fxFor("", skill)] || "sombra";
}
for(const s of state.skills || []) if(!state.skillElement[s]) state.skillElement[s] = elementForSkill(s);

// ---------- Zonas: nivel recomendado, elemento afín, entrada ----------
const ZONE_INFO = {
  forest:{min:1, max:4, el:"tierra", entry:[300,645]},
  village:{min:1, max:3, el:"viento", entry:[500,470], safe:true},
  inn:{min:1, max:3, el:"luz", entry:[763,620], safe:true},
  jade:{min:4, max:7, el:"viento", entry:[650,665]},
  ruins:{min:5, max:8, el:"tierra", entry:[650,665]},
  sol:{min:6, max:9, el:"fuego", entry:[500,470], safe:true},
  city:{min:7, max:10, el:"luz", entry:[300,590], safe:true},
  mines:{min:8, max:11, el:"tierra", entry:[830,640]},
  desert:{min:9, max:12, el:"fuego", entry:[180,470]},
  lago:{min:11, max:14, el:"agua", entry:[460,610]},
  castle:{min:12, max:15, el:"sombra", entry:[670,620]},
  ice:{min:13, max:16, el:"hielo", entry:[260,620]},
  arena:{min:12, max:16, el:"luz", entry:[672,700]},
  aridas:{min:15, max:18, el:"fuego", entry:[250,590]},
  cordillera:{min:17, max:20, el:"rayo", entry:[830,640]},
  sombras:{min:21, max:26, el:"sombra", entry:[670,620]},
  ancestral:{min:25, max:30, el:"luz", entry:[672,700]},
};
const zoneRec = k => ZONE_INFO[k] ? `Nv. ${ZONE_INFO[k].min}–${ZONE_INFO[k].max}` : "";

// ---------- Bestiario ampliado: 200 especies x (base + 1 linaje) = 400 ----------
// 50 especies clásicas (monsters.webp) + 150 nuevas con sprite único propio
// (sprites-nuevos.js, 6 hojas 5x5). Los linajes reutilizan sprite con tinte.
const LINAJES = [
  {suf:"ígneo", el:"fuego"}, {suf:"glacial", el:"hielo"},
  {suf:"de tormenta", el:"rayo"}, {suf:"abisal", el:"agua"},
  {suf:"lunar", el:"luz"}, {suf:"corrupto", el:"sombra"},
  {suf:"ancestral", el:"tierra"}, {suf:"espectral", el:"viento"},
];
const BASE_ELEM = ["luz","viento","tierra","tierra","luz","agua","tierra","viento","fuego","tierra",
  "fuego","agua","sombra","sombra","luz","agua","viento","viento","agua","viento",
  "tierra","tierra","tierra","hielo","tierra","viento","luz","agua","fuego","tierra",
  "agua","tierra","agua","tierra","sombra","sombra","tierra","tierra","sombra","agua",
  "luz","sombra","tierra","tierra","luz","sombra","tierra","fuego","hielo","fuego"];
// [nombre, elemento, nivel base] en orden de celda de cada hoja 5x5.
const ESPECIES_NUEVAS = [
  // Hoja 0: Asia
  ["Tanuki","tierra",3],["Kappa","agua",4],["Tengu","viento",6],["Oni","fuego",9],["Yuki-onna","hielo",10],
  ["Rokurokubi","sombra",7],["Nurarihyon","sombra",14],["Jorogumo","tierra",11],["Tsuchigumo","tierra",13],["Nue","rayo",15],
  ["Raiju","rayo",12],["Qilin de jade","luz",16],["Fenghuang","fuego",17],["Bai Ze","luz",15],["Pixiu","tierra",14],
  ["Taotie","sombra",18],["Jiangshi","sombra",12],["Huli Jing","viento",13],["Imugi","agua",16],["Haetae","fuego",14],
  ["Dokkaebi","fuego",11],["Gumiho","luz",15],["Bulgasari","tierra",17],["Samjoko","luz",13],["Bakeneko","sombra",8],
  // Hoja 1: Egipto / Mesoamérica / India / África
  ["Anubis","sombra",18],["Bastet","luz",12],["Sobek","agua",14],["Ammit del Nilo","sombra",17],["Grifo solar","viento",13],
  ["Fénix renacido","fuego",16],["Quetzalcóatl","viento",19],["Xólotl","fuego",16],["Ah Puch","sombra",19],["Camazotz","sombra",15],
  ["Cipactli","agua",17],["Ahuizotl","agua",11],["Nagual","sombra",13],["Garuda","viento",18],["Naga","agua",15],
  ["Rakshasa","sombra",17],["Asura","fuego",20],["Yaksha","tierra",14],["Makara","agua",16],["Anansi","tierra",12],
  ["Mokele-mbembe","agua",15],["Adze","fuego",13],["Tokoloshe","sombra",12],["Impundulu","rayo",16],["Aswang","sombra",14],

  // Hoja 2: Persia / Mesopotamia / Arabia / Filipinas
  ["Simurgh persa","viento",17],["Div","fuego",13],["Peri","luz",10],["Huma","viento",12],["Shahmaran","tierra",14],
  ["Azi Dahaka","fuego",19],["Anzu mesopotámico","rayo",15],["Pazuzu","viento",16],["Lamassu","tierra",15],["Humbaba","tierra",17],
  ["Tiamat","agua",21],["Djinn","viento",14],["Ifrit","fuego",17],["Marid","agua",16],["Ghul","sombra",12],
  ["Nasnas","sombra",11],["Bahamut","agua",20],["Roc de Arabia","viento",18],["Qareen","sombra",13],["Si'lat","sombra",14],
  ["Tikbalang","tierra",10],["Kapre","tierra",12],["Manananggal","sombra",13],["Sigbin","sombra",11],["Bakunawa","agua",18],
  // Hoja 3: Oceanía / Australia
  ["Taniwha","agua",15],["Pouakai","viento",14],["Bunyip","agua",10],["Serpiente Arcoíris","agua",17],["Mimi","tierra",8],
  ["Namorrodo","sombra",11],["Yara-ma-yha-who","tierra",9],["Tiddalik","agua",12],["Luz Min Min","luz",11],["Wulgaru","sombra",13],
  ["Kanaloa","agua",18],["Pele","fuego",18],["Kamapua'a","tierra",15],["Nanaue","agua",14],["Mo'o","agua",13],
  ["Guerrero Nocturno","sombra",16],["Menehune","tierra",7],["Tupua","sombra",14],["Kumi","tierra",12],["Adnoartina","tierra",11],
  ["Kurdaitcha","sombra",15],["Wati Kutjara","tierra",13],["Burrunjor","tierra",16],["Yowie","tierra",10],["Drop Bear","tierra",6],
  // Hoja 4: Ártico / América / Caribe / Brasil
  ["Qalupalik","hielo",12],["Akhlut","hielo",14],["Amarok","hielo",13],["Ijiraq","hielo",11],["Adlet","hielo",10],
  ["Tizheruk","agua",13],["Keelut","hielo",12],["Pájaro de Trueno","rayo",18],["Serpiente Cornuda","agua",16],["Mishipeshu","agua",15],["Ogopogo","agua",13],
  ["Sasquatch","tierra",11],["Chupacabra nocturno","sombra",12],["La Llorona","agua",13],["Duende","tierra",7],["Soucouyant","fuego",13],
  ["Lagahoo","sombra",12],["Papa Bois","tierra",14],["Mama Dlo","agua",14],["Douen","sombra",9],["Jumbie","sombra",12],
  ["Becerro Rodante","fuego",11],["Cuca","sombra",13],["Boitatá","fuego",15],["Mapinguari","tierra",17],
  // Hoja 5: Bestiarios medievales / Europa
  ["Wyvern medieval","viento",13],["Lindworm","tierra",14],["Tatzelwurm","tierra",12],["Wolpertinger","viento",6],["Jackalope","viento",5],
  ["Unicornio","luz",14],["Almiraj","rayo",9],["Carbunclo","luz",11],["Catoblepas de Etiopía","tierra",13],["Anfisbena bicéfala","tierra",12],
  ["Yale","tierra",12],["Bonnacon","fuego",11],["Leucrota","sombra",12],["Eale","tierra",13],["Caladrio","luz",12],
  ["Barometz","tierra",8],["Aspidochelone","agua",16],["Hafgufa","agua",17],["Lyngbakr","agua",16],["Margygr","agua",14],
  ["Fossegrim","agua",12],["Huldra","tierra",11],["Nisse","tierra",6],["Tomte","tierra",6],["Mare","sombra",12],
];
const SPECIES = NAMES.map((name, i) => ({name, element:BASE_ELEM[i],
    level:2 + Math.round(i / (NAMES.length - 1) * 20), sheet:-1, cell:i}))
  .concat(ESPECIES_NUEVAS.map(([name, element, level], i) =>
    ({name, element, level, sheet:Math.floor(i / 25), cell:i % 25})));
const sheetImgs = (typeof SPRITES_NUEVOS !== "undefined" ? SPRITES_NUEVOS : [])
  .map(src => { const im = new Image(); im.src = src; return im; });
const newSpriteCache = {};
function newSprite(sheet, cell){
  const key = sheet + "-" + cell;
  if(newSpriteCache[key]) return newSpriteCache[key];
  const im = sheetImgs[sheet];
  if(!im || !im.complete || !im.naturalWidth) return "";
  const c = document.createElement("canvas");
  const cellPx = Math.floor(im.naturalWidth / 5);
  c.width = cellPx; c.height = cellPx;
  c.getContext("2d").drawImage(im, (cell % 5) * cellPx, Math.floor(cell / 5) * cellPx,
    cellPx, cellPx, 0, 0, cellPx, cellPx);
  return newSpriteCache[key] = c.toDataURL();
}
function homeZone(lvl, el){
  let best = "forest", bestScore = 1e9;
  for(const [k, z] of Object.entries(ZONE_INFO)){
    if(z.safe) continue;
    const mid = (z.min + z.max) / 2;
    const score = Math.abs(mid - lvl) * 2 - (z.el === el ? 3 : 0);
    if(score < bestScore){ bestScore = score; best = k; }
  }
  return best;
}
const BESTIARIO = [];
SPECIES.forEach((sp, idx) => {
  const lineages = LINAJES.filter(l => l.el !== sp.element);
  const mk = (j, lin) => {
    const el = lin ? lin.el : sp.element;
    const lvl = sp.level + (lin ? (j + 1) * 3 : 0);
    return {
      id: lin ? `s${idx}l${j}` : `s${idx}`,
      name: lin ? `${sp.name} ${lin.suf}` : sp.name,
      species: idx, sheet: sp.sheet, cell: sp.cell,
      variant: (idx + j) % 3, lineage: lin ? lin.suf : null,
      element: el, level: lvl,
      hp: Math.round((42 + lvl * 15) * (1 + (idx % 5) * .06)),
      attack: Math.round(6 + lvl * 1.55),
      skill: `${ELEM[el].skill} de ${sp.name}`,
      exp: 16 + lvl * 7, gold: 8 + lvl * 4,
      loot: ["potion","ether","elixir"][(idx + j) % 3],
      lootChance: .1 + j * .04,
      zone: homeZone(lvl, el),
      hue: ELEM[el].hue + (lin ? j * 14 : 0),
    };
  };
  BESTIARIO.push(mk(0, null));
  BESTIARIO.push(mk(0, lineages[(idx * 3) % lineages.length]));
});
// Partidas antiguas: lo visto en el bestiario de variantes marca la base.
for(const k of Object.keys(state.seen2 || {})){
  const i = +k.split("-")[0];
  if(BESTIARIO[i * 2]) state.seen3[BESTIARIO[i * 2].id] = 1;
}
function zonePool(zone, rare){
  const z = ZONE_INFO[zone] || ZONE_INFO.forest;
  const lo = z.min - 1, hi = rare ? z.max + 1 : z.max;
  let pool = BESTIARIO.filter(e => e.level >= lo && e.level <= hi && (!rare || e.level > z.max + 1));
  if(pool.length < 14) // zonas altas: ensancha hacia abajo para no repetir siempre las mismas
    pool = BESTIARIO.filter(e => e.level >= lo - 5 && e.level <= hi && (!rare || e.level > z.max + 1));
  if(!pool.length) pool = BESTIARIO.filter(e => e.level <= z.max + 2);
  const weighted = [];
  for(const e of pool){ weighted.push(e); if(e.element === z.el) weighted.push(e, e); }
  return weighted;
}
function entryImg(e){
  return e.sheet >= 0 ? newSprite(e.sheet, e.cell) : sprite(e.cell, e.variant);
}
newFoe = function(){
  const zone = (state.w && state.w.map) || "forest";
  const rare = Math.random() < .06;
  const pool = zonePool(zone, rare);
  const e = pool[Math.floor(Math.random() * pool.length)];
  const img = entryImg(e);
  state.seen3[e.id] = 1;
  // Nivel del encuentro justo: dentro del rango de la zona y cerca del
  // nivel del jugador (±1; los raros ★, +1 extra como mucho). Nada de
  // monstruos de nivel 6 contra un jugador de nivel 1 en el bosque inicial.
  const z = ZONE_INFO[zone] || ZONE_INFO.forest;
  const swing = Math.floor(Math.random() * 3) - 1; // -1, 0 o +1
  const target = state.level + swing + (rare ? 1 : 0);
  const lvl = Math.max(z.min, Math.min(z.max + (rare ? 1 : 0), target, state.level + 2));
  const hp = Math.round((42 + lvl * 15) * (1 + (e.species % 5) * .06));
  state.enemy = {
    name: (rare ? "★ " : "") + e.name, icon: img ? "" : "👾", img,
    hp: Math.round(hp * (rare ? 1.5 : 1)), maxHp: Math.round(hp * (rare ? 1.5 : 1)),
    attack: Math.round((6 + lvl * 1.55) * (rare ? 1.25 : 1)), skill: e.skill,
    element: e.element, level: lvl, entryId: e.id, hue: e.hue,
    exp: Math.round((16 + lvl * 7) * (1 + (e.species % 7) * .12) * (rare ? 2.5 : 1)),
    gold: Math.round((8 + lvl * 4) * (1 + (e.species % 5) * .15) * (rare ? 2.5 : 1)),
    loot: e.loot, lootChance: rare ? .8 : e.lootChance, rare: !!rare, zone,
  };
};

// ---------- Jefes: 14 principales + 24 minijefes + 6 ocultos + 1 final ----------
// [id, nombre, tipo, zona, nivel, elemento, sprite, habilidad, patrón, fragmento]
// sprite: "b<i>" = bestiario clásico, "n<i>" = especie nueva (0-49).
const BOSS_DATA = [
  // Principales con sprite original creado desde la historia (sprites-jefes.js,
  // hoja 0) + Fenrir e hidra existentes. Fragmento = número de Chronos.
  ["fenrir","Fenrir Ancestral","jefe","arena",12,"luz","b0","Aullido dorado","furia",1],
  ["hidra","Hidra de Chronos","jefe","ruins",14,"tierra","b21","Veneno de las nueve cabezas","regen",2],
  ["arana-monstruosa","Araña Monstruosa del Bosque de Ceniza","jefe","forest",7,"sombra","j0-3","Red de fases lunares","regen",0],
  ["raiz-origen","Raíz del Origen","jefe","jade",11,"tierra","j0-4","Corazón de savia dorada","regen",0],
  ["eco-chronos","Eco de Chronos","jefe","ruins",15,"luz","j0-1","Reloj que se muerde la cola","estallido",0],
  ["rey-nunca","Rey Sin Nombre del Castillo","jefe","castle",16,"sombra","j0-8","Decreto borrado","escudo",0],
  ["guardian-umbral","Guardián del Umbral","jefe","castle",17,"sombra","j0-2","Puerta de estrellas","escudo",3],
  ["custodio-instante","Custodio del Instante","jefe","desert",18,"rayo","j0-0","Arena que cae hacia arriba","furia",4],
  ["leviatan-luna","Leviatán del Lago de la Luna","jefe","lago",17,"agua","j0-10","Marea de luna llena","estallido",0],
  ["sacerdotisa-luna","Sacerdotisa de la Luna","jefe","ice",20,"luz","j0-5","Guadaña creciente","furia",5],
  ["tejedora-destino","Tejedora del Destino","jefe","cordillera",24,"sombra","j0-3","Hilos de lo que será","estallido",6],
  ["dragon-cordillera","Dragón de la Cordillera Ancestral","jefe","cordillera",25,"hielo","j0-11","Espinas de cristal","furia",0],
  ["devorador-nexo","Devorador del Nexo","jefe","sombras",28,"sombra","j0-6","Fauces de almas","estallido",7],
  ["general-vacio","General del Vacío","jefe","sombras",29,"sombra","j0-7","Capa de nada","escudo",0],
  // Minijefes: las mejores criaturas mitológicas nuevas, guardianes/cacerías.
  ["mini-tanuki","Tanuki Tramposo","mini","forest",4,"tierra","n0","Engaño de hojas","furia",0],
  ["mini-kappa","Kappa del Puente","mini","village",5,"agua","n1","Agarre del río","regen",0],
  ["mini-oni","Oni del Puerto","mini","sol",10,"fuego","n3","Garrote ígneo","furia",0],
  ["mini-yuki","Yuki-onna del Paso","mini","mines",12,"hielo","n4","Aliento de ventisca","estallido",0],
  ["mini-gumiho","Gumiho de Nueve Colas","mini","jade",16,"luz","n21","Fuego de zorro","estallido",0],
  ["mini-anubis","Anubis del Desierto","mini","desert",18,"sombra","n25","Juicio del corazón","furia",0],
  ["mini-quetzalcoatl","Quetzalcóatl de Jade","mini","jade",19,"viento","n31","Serpiente emplumada","estallido",0],
  ["mini-ahpuch","Ah Puch del Reino","mini","sombras",22,"sombra","n33","Aliento de muerte","furia",0],
  ["mini-camazotz","Camazotz de la Gruta","mini","ice",17,"sombra","n34","Ala de obsidiana","furia",0],
  ["mini-garuda","Garuda del Puerto del Sol","mini","sol",18,"viento","n38","Garra del amanecer","furia",0],
  ["mini-naga","Naga del Lago Profundo","mini","lago",18,"agua","n39","Espiral de mareas","regen",0],
  ["mini-rakshasa","Rakshasa del Reino","mini","sombras",22,"sombra","n40","Ilusión carnívora","furia",0],
  ["mini-asura","Asura de la Cordillera","mini","cordillera",23,"fuego","n41","Seis brazos de guerra","estallido",0],
  ["mini-impundulu","Impundulu de la Tormenta","mini","cordillera",19,"rayo","n48","Pájaro relámpago","estallido",0],
  ["mini-azi","Azi Dahaka de las Áridas","mini","aridas",20,"fuego","n55","Tres cabezas de mentira","furia",0],
  ["mini-tiamat","Tiamat de las Tierras Áridas","mini","aridas",22,"agua","n60","Madre de monstruos","regen",0],
  ["mini-bakunawa","Bakunawa Devorador de Lunas","mini","lago",20,"agua","n74","Bocado a la luna","estallido",0],
  ["mini-kanaloa","Kanaloa del Puerto del Sol","mini","sol",19,"agua","n85","Tentáculos del abismo","regen",0],
  ["mini-pele","Pele del Volcán Dormido","mini","aridas",19,"fuego","n86","Cabello de lava","estallido",0],
  ["mini-amarok","Amarok de la Gruta","mini","ice",16,"hielo","n102","Caza solitaria","furia",0],
  ["mini-trueno","Pájaro de Trueno","mini","cordillera",20,"rayo","n106","Trueno de alas","estallido",0],
  ["mini-mishipeshu","Mishipeshu del Lago","mini","lago",18,"agua","n108","Pantera de las aguas","furia",0],
  ["mini-boitata","Boitatá del Bosque","mini","forest",8,"fuego","n123","Serpiente de fuego","furia",0],
  ["mini-mapinguari","Mapinguari de Jade","mini","jade",18,"tierra","n124","Boca en el vientre","escudo",0],
  // Ocultos originales (hoja 1): condición secreta con pista en el diario.
  ["oculto-chronos","Chronos Roto","oculto","ancestral",31,"luz","j1-1","Arena de dios","regen",0],
  ["oculto-azure","Azure Primigenia","oculto","lago",29,"luz","j1-2","Aullido galaxia","estallido",0],
  ["oculto-nero","Nero Sellado","oculto","ancestral",30,"sombra","j1-3","Tu propia guadaña","furia",0],
  ["oculto-nucleo","Núcleo Ancestral","oculto","ancestral",33,"sombra","j1-4","Corazón de antes del tiempo","escudo",0],
  ["oculto-gula","Gula Primordial","oculto","sombras",32,"sombra","j1-5","Fauces de estrellas","estallido",0],
  // Sexto oculto: Ouroboros, el ciclo anterior a Chronos (hoja 2, sprite propio).
  // Secreto: derrotar a El Vacío y volver al Bosque de Ceniza, donde todo empezó.
  ["oculto-ouroboros","Ouroboros, el Ciclo Eterno","oculto","forest",34,"luz","j2-0","Ciclo que se devora","ciclo",0],
  // Final original (hoja 1, celda 0).
  ["vacio","El Vacío, Rey del Último Instante","final","sombras",32,"sombra","j1-0","El Último Instante","estallido",0],
];
const FRAGMENT_NAMES = {1:"Luna",2:"Eco",3:"Umbral",4:"Instante",5:"Origen",6:"Destino",7:"Nexo"};
const FRAGMENT_POWER = {
  1:"Gula hace +25% de daño", 2:"tus estados duran +1 turno y Azure cura más",
  3:"Umbral: +15% de esquiva", 4:"Instante: las habilidades cuestan 3 MP menos",
  5:"Origen: recuperas 4 MP por turno", 6:"Destino: Azure hiere y cura +25%",
  7:"Nexo: compañeros +20% de daño y el vínculo crece el doble",
};
const HIDDEN_HINTS = {
  "oculto-chronos":"En el Santuario Ancestral, un dios de mármol agrietado espera a que reúnas los 7 fragmentos.",
  "oculto-azure":"Dicen que Azure tiene una forma primigenia que solo se muestra a quien la ama de verdad. (Vínculo con Azure muy alto, junto al Lago de la Luna.)",
  "oculto-nero":"En el Santuario Ancestral, tu yo sellado espera a que reúnas casi todos los fragmentos.",
  "oculto-nucleo":"Tras caer El Vacío, algo más antiguo que Chronos late bajo el Santuario Ancestral.",
  "oculto-gula":"Gula existía antes que Chronos. Si devoras suficientes almas, su forma primordial vendrá a reclamarte. (Muchas almas absorbidas, en el Reino de las Sombras.)",
  "oculto-ouroboros":"Cuando el final sea también el principio, vuelve al Bosque de Ceniza donde todo empezó: algo eterno se muerde la cola entre la ceniza.",
};
function hiddenUnlocked(id){
  switch(id){
    case "oculto-chronos": return state.quest.fragments.length >= 7;
    case "oculto-azure": return state.bond >= 80;
    case "oculto-nero": return state.quest.fragments.length >= 6;
    case "oculto-nucleo": return !!state.bossesDone.vacio;
    case "oculto-gula": return state.souls >= 60;
    case "oculto-ouroboros": return !!state.bossesDone.vacio;
    default: return true;
  }
}
// Un punto propio por jefe, sobre un camino de su zona y separado de los
// demás jefes, salidas y NPC: antes había 1-2 puntos por zona y los jefes
// se apilaban en el mismo sitio (solo se podía desafiar al primero).
// El orden dentro de cada zona es el de aparición en BOSS_DATA.
const BOSS_SPOTS = {
  forest:[[812,390],[995,440],[240,268],[390,500]], village:[[500,540]],
  jade:[[450,450],[300,250],[1050,250],[1150,450]],
  ruins:[[670,450],[500,560]], sol:[[672,450],[300,250],[1050,250]],
  city:[[600,450],[940,470]], mines:[[670,560]],
  desert:[[850,470],[1000,380]], // el Custodio no sobre Noa (580,430): se tapaban
  lago:[[672,450],[300,250],[1050,250],[1150,450],[800,650]],
  castle:[[670,340],[480,540]], ice:[[655,375],[200,310],[520,195]],
  arena:[[672,330]], aridas:[[620,300],[1000,300],[800,400]],
  cordillera:[[672,250],[1050,250],[300,250],[450,450],[1150,450]],
  sombras:[[672,450],[1050,250],[300,250],[1150,450],[450,650],[672,250]],
  ancestral:[[510,330],[835,330],[672,590]],
};
const BOSSES = BOSS_DATA.map(([id,name,kind,zone,level,element,spr,skill,pattern,fragment], i) => {
  const spots = BOSS_SPOTS[zone] || [[672,400]];
  const spot = id === "oculto-ouroboros" ? [390,500]
    : spots[BOSS_DATA.slice(0,i).filter(b => b[3] === zone).length % spots.length];
  const hpBase = kind === "final" ? 1100 : kind === "jefe" ? 420 : kind === "oculto" ? 380 : 220;
  return {id, name, kind, zone, level, element, spr, skill, pattern, fragment,
    x:spot[0], y:spot[1],
    hp: Math.round(hpBase + level * (kind === "mini" ? 18 : 30)),
    attack: Math.round(10 + level * (kind === "mini" ? 1.5 : 1.9)),
    exp: Math.round(((kind === "final" ? 900 : kind === "jefe" ? 320 : kind === "oculto" ? 260 : 140) + level * 22) / 2), // EXP de jefes a la mitad (Gabriel, 2026-12-27)
    gold: Math.round((kind === "final" ? 1200 : kind === "jefe" ? 420 : 200) + level * 16),
    hue: ELEM[element].hue};
});
const bossById = id => BOSSES.find(b => b.id === id);
function bossUnlocked(b){
  if(b.kind === "oculto") return hiddenUnlocked(b.id);
  if(b.kind === "final") return state.quest.fragments.length >= 7;
  if(b.fragment > 2) return state.quest.fragments.length >= b.fragment - 1;
  return true;
}
function bossLockReason(b){
  if(b.kind === "final") return "Reúne los 7 fragmentos de Chronos.";
  if(b.fragment > 2) return `Necesitas el fragmento ${b.fragment - 1} antes.`;
  if(b.kind === "oculto") return HIDDEN_HINTS[b.id] || "Condición secreta.";
  return "";
}
const bossSheetImgs = (typeof SPRITES_JEFES !== "undefined" ? SPRITES_JEFES : [])
  .map(src => { const im = new Image(); im.src = src; return im; });
const BOSS_GRID = [[4,3],[3,2],[1,1]]; // [columnas, filas] por hoja
const bossSpriteCache = {};
function bossSprite(sheet, cell){
  const key = sheet + "-" + cell;
  if(bossSpriteCache[key]) return bossSpriteCache[key];
  const im = bossSheetImgs[sheet];
  if(!im || !im.complete || !im.naturalWidth) return "";
  const [cols, rows] = BOSS_GRID[sheet];
  const cw = Math.floor(im.naturalWidth / cols), ch = Math.floor(im.naturalHeight / rows);
  const c = document.createElement("canvas");
  c.width = cw; c.height = ch;
  c.getContext("2d").drawImage(im, (cell % cols) * cw, Math.floor(cell / cols) * ch,
    cw, ch, 0, 0, cw, ch);
  return bossSpriteCache[key] = c.toDataURL();
}
function bossImg(b){
  if(b.id === "fenrir") return "fenrir.jpg";
  if(b.spr[0] === "j"){
    const [sheet, cell] = b.spr.slice(1).split("-").map(Number);
    return bossSprite(sheet, cell);
  }
  const n = +b.spr.slice(1);
  return b.spr[0] === "n"
    ? newSprite(Math.floor(n / 25), n % 25)
    : sprite(n, b.kind === "mini" ? 1 : 2);
}
function startBoss(id){
  const b = bossById(id);
  if(!b || state.inBattle) return false;
  if(!bossUnlocked(b)){ toast("Sellado: " + bossLockReason(b)); return false; }
  const img = bossImg(b);
  state.bossesSeen[b.id] = 1;
  state.enemy = {name:b.name, icon:img ? "" : "👹", img, hp:b.hp, maxHp:b.hp,
    attack:b.attack, skill:b.skill, element:b.element, level:b.level,
    boss:true, bossId:b.id, bossKind:b.kind, pattern:b.pattern, fragment:b.fragment,
    exp:b.exp, gold:b.gold, hue:b.hue, zone:b.zone, chronosBoss:b.id === "hidra",
    cycleTurns:0, cycleBroken:false};
  state.inBattle = true; state.enemyStatus = {}; enemyTurns = 0; state.bossPhase = 0;
  log(b.kind === "final"
    ? "El Vacío se levanta: «Si nada cambia, nada muere. Déjame salvarte de perder.»"
    : b.id === "oculto-ouroboros"
    ? "Azure se eriza: «Nero… eso no es un monstruo. Es el principio mordiendo al final. Sus siete gemas son los fragmentos antes de romperse.»"
    : `⚔ ${b.name} (Nv. ${b.level} · ${ELEM[b.element].n}) te cierra el paso.`, "JEFE");
  if(b.id === "oculto-ouroboros")
    log("Ouroboros rota de elemento cada 3 turnos y se regenera al cerrar el ciclo, salvo que lo interrumpas con Gula o con su debilidad actual.", "JEFE");
  screen(); finish(); $("turn").scrollIntoView({block:"start"});
  return true;
}
// La hidra de la misión clásica es el jefe del catálogo, sin duplicar.
startHydra = function(){ return startBoss("hidra"); };

// ---------- Compañeros jugables: Azure + Yuna, Rurik y Noa ----------
const COMPANIONS = {
  yuna:{name:"Yuna", role:"Sacerdotisa kitsune · sanadora", element:"luz", npc:7, zone:"city",
    skill:"Bendición de la luna", skill2:"Fuego de zorro sagrado", heal:true,
    cond:() => state.quest.fragments.length >= 1 || state.level >= 5,
    condText:"Habla con la sacerdotisa kitsune en la Ciudadela tras el primer fragmento (o Nv. 5).",
    line:"«Los espíritus dicen que devoras sin pensar. Quiero verlo con mis propios ojos, Nero.»"},
  rurik:{name:"Rurik", role:"Guerrero de la mina · muro", element:"tierra", npc:10, zone:"mines",
    skill:"Golpe de veta", skill2:"Muro de granito", tank:true,
    cond:() => state.level >= 8 || state.weapon >= 2,
    condText:"Habla con el guerrero herido en la Aldea Minera (Nv. 8 o katana +2).",
    line:"«Me sacaste de la gruta en espíritu, chico. Mi escudo es tuyo hasta que caiga el Vacío.»"},
  noa:{name:"Noa", role:"Exploradora del desierto · filo veloz", element:"viento", npc:6, zone:"desert",
    skill:"Danza de arena", skill2:"Centella del oasis", dps:true,
    cond:() => state.visited.desert && state.level >= 9,
    condText:"Habla con la exploradora en el Desierto Rojo (Nv. 9).",
    line:"«Conozco cada columna del desierto. Y quiero ver qué hay tras la última, Nero.»"},
};
for(const [id, c] of Object.entries(COMPANIONS)){
  state.party[id] = Object.assign(
    {level:Math.max(1, state.level - 1), xp:0, hp:90, maxHp:90, bond:0, recruited:false, active:false},
    state.party[id] || {});
}
function activeCompanions(){
  return Object.keys(COMPANIONS).filter(id => state.party[id].recruited && state.party[id].active);
}
// Grupo activo: Nero + hasta 2 compañeros (Azure cuenta como una).
function partySlotsUsed(){ return 1 + activeCompanions().length; } // Azure + activos
function recruitCompanion(id){
  const c = COMPANIONS[id], p = state.party[id];
  if(!c || p.recruited) return false;
  p.recruited = true;
  p.level = Math.max(p.level, state.level - 1);
  p.maxHp = 80 + p.level * 11; p.hp = p.maxHp;
  if(partySlotsUsed() < 2) p.active = true;
  log(`${c.name} se une al grupo. ${c.line}`, "GRUPO");
  log("Azure la observa… y asiente. «Si ella viene, yo sigo mandando en la luna.»", "AZURE");
  toast("☽ " + c.name + " se ha unido al grupo");
  saveQuiet(); render();
  return true;
}
function companionImg(id){ return npcFace(COMPANIONS[id].npc); }

// ---------- Progresión: curva de EXP, habilidades por nivel, equipo ----------
const xpForLevel = lv => Math.round(45 + lv * 35 + lv * lv * 2);
state.xpNext = xpForLevel(state.level);
state.xp = Math.min(state.xp, state.xpNext - 1);
const NERO_SKILLS = [
  [3,"Corte sombrío","sombra"],[6,"Luna creciente","luz"],[10,"Garra de viento","viento"],
  [15,"Filo ígneo","fuego"],[20,"Marea abisal","agua"],[26,"Juicio lunar","luz"],
  [34,"Devorar estrellas","sombra"],[45,"Guadaña del Nexo","sombra"],
];
function unlockNeroSkills(announce){
  for(const [lv, name, el] of NERO_SKILLS){
    if(state.level >= lv && !state.skills.includes(name)){
      state.skills.push(name); state.skillElement[name] = el;
      state.skillFx[name] = el === "luz" ? "luna" : el === "sombra" ? "drenaje"
        : el === "fuego" ? "fuego" : el === "hielo" ? "hielo" : "veneno";
      if(announce) log(`Nero aprende «${name}» (${ELEM[el].n}).`, "NIVEL");
    }
  }
}
unlockNeroSkills(false);
levelCheck = function(){
  while(state.level < 99 && state.xp >= state.xpNext){
    state.xp -= state.xpNext; state.level++;
    state.xpNext = xpForLevel(state.level);
    state.maxHp += 10 + Math.floor(val("vit") / 4);
    state.hp = Math.min(state.maxHp, state.hp + Math.round(state.maxHp * .5));
    state.essence = maxMp();
    log(`¡Nero alcanza el nivel ${state.level}! +3 puntos de atributo.`, "NIVEL");
    unlockNeroSkills(true);
  }
  if(state.level >= 99){ state.level = 99; state.xp = Math.min(state.xp, state.xpNext - 1); }
};
function gainPartyXp(amount){
  // Azure y compañeros ganan EXP con la misma curva; sin muros de farmeo.
  state.azureXp += Math.round(amount * .9);
  while(state.azureLevel < 99 && state.azureXp >= xpForLevel(state.azureLevel)){
    state.azureXp -= xpForLevel(state.azureLevel); state.azureLevel++;
    state.azureMaxHp += 9; state.azureHp = Math.min(state.azureMaxHp, state.azureHp + 30);
    log(`Azure sube al nivel ${state.azureLevel}.`, "AZURE");
  }
  for(const id of activeCompanions()){
    const p = state.party[id];
    p.xp += Math.round(amount * .9);
    while(p.level < 99 && p.xp >= xpForLevel(p.level)){
      p.xp -= xpForLevel(p.level); p.level++;
      p.maxHp += 11; p.hp = Math.min(p.maxHp, p.hp + 30);
      log(`${COMPANIONS[id].name} sube al nivel ${p.level}.`, "GRUPO");
    }
    p.bond = Math.min(100, p.bond + 1);
  }
}
const WEAPON_TIERS = ["Katana espiritual","Katana templada","Katana de almas","Katana lunar",
  "Katana de Chronos","Guadaña sombría","Guadaña del Nexo"];
const weaponName = () => WEAPON_TIERS[Math.min(state.weapon, WEAPON_TIERS.length - 1)]
  + (state.weapon >= WEAPON_TIERS.length ? " +" + (state.weapon - WEAPON_TIERS.length + 1) : "");
const ARMOR_TIERS = [
  ["Ropas del clan",0,0],["Cuero sombrío",300,2],["Malla de la Ciudadela",800,4],
  ["Armadura de obsidiana",1800,7],["Armadura lunar",3500,10],["Armadura del Nexo",7000,14],
];

// ---------- Combate: elementos, recompensas, patrones de jefe ----------
let pendingElement = null;
function sourceElement(s){
  if(pendingElement) return pendingElement;
  if(!s) return null;
  if(s.startsWith("Azure")) return "luz";
  for(const [id, c] of Object.entries(COMPANIONS)) if(s.startsWith(c.name)) return c.element;
  if(s.startsWith("Gula") || s.startsWith("Tu ")) return "sombra";
  if(s.startsWith("El veneno")) return "tierra";
  if(s.startsWith("Las llamas")) return "fuego";
  return elementForSkill(s);
}
const expHit = hit;
hit = function(d, s){
  const e = state.enemy;
  if(!e || !e.hp) return;
  const el = sourceElement(s);
  pendingElement = null;
  const mult = elemMult(el, e.element);
  if(mult !== 1) d = Math.max(1, Math.round(d * mult));
  if(e.pattern === "ciclo" && e.hp > 0 && !e.cycleBroken
      && (mult > 1 || s === "Ciclo Eterno" || (s && s.startsWith("Gula")))){
    e.cycleBroken = true;
    log("¡El ciclo se rompe! Ouroboros no podrá regenerarse al cerrarlo.", "JEFE");
  }
  if(e.pattern === "escudo" && e.hp > e.maxHp * .5 && d > 1){
    d = Math.max(1, Math.round(d * .55));
    log(`${e.name} amortigua el golpe con su escudo.`, "JEFE");
  }
  const snap = {xp:state.xp, level:state.level, xpNext:state.xpNext, maxHp:state.maxHp,
    hp:state.hp, gold:state.gold, fenrirDown:state.fenrirDown};
  const foe = {...e};
  expHit(d, s);
  if(mult > 1 && foe.hp > 0) log(`¡Es muy eficaz! (${ELEM[el].n} contra ${ELEM[foe.element].n})`, "ELEMENTO");
  else if(mult < 1 && foe.hp > 0) log(`No es muy eficaz… (${ELEM[el].n} contra ${ELEM[foe.element].n})`, "ELEMENTO");
  if(foe.hp > 0 && !state.enemy.hp){
    // Recompensas propias de la expansión (corrige las genéricas de capas viejas).
    if(foe.bossId !== "fenrir") state.fenrirDown = snap.fenrirDown;
    const repeat = foe.bossId && state.bossesDone[foe.bossId];
    const expGain = Math.round((foe.exp || 25) * (repeat ? .3 : 1));
    const goldGain = Math.round((foe.gold || 10) * (repeat ? .3 : 1));
    state.xp = snap.xp; state.level = snap.level; state.xpNext = snap.xpNext;
    state.maxHp = snap.maxHp; state.hp = Math.min(snap.hp, state.maxHp);
    state.gold = snap.gold + goldGain;
    state.xp += expGain;
    log(`+${expGain} EXP · +${goldGain} de oro.`, "BOTÍN");
    if(foe.loot && Math.random() < (foe.lootChance || .1)){
      state.items[foe.loot]++;
      log(`Botín: ${{potion:"poción",ether:"éter",elixir:"elixir"}[foe.loot]}.`, "BOTÍN");
    }
    if(foe.element) state.killElem[foe.element] = (state.killElem[foe.element] || 0) + 1;
    const zone = (foe.zone || (state.w && state.w.map) || "").replace(/^(forest|jade|lago|desert|aridas)_.+/, "$1"); // pantallas nuevas cuentan para su zona madre
    if(zone) state.killZone[zone] = (state.killZone[zone] || 0) + 1;
    if(foe.entryId) state.seen3[foe.entryId] = 1;
    if(foe.bossId){
      const first = !state.bossesDone[foe.bossId];
      state.bossesDone[foe.bossId] = 1;
      if(first){
        state.items.elixir++;
        log(`🏆 Jefe derrotado: ${foe.name}. Recompensa única: 1 elixir.`, "JEFE");
        if(foe.fragment > 2 && !state.quest.fragments.includes(foe.fragment)){
          state.quest.fragments.push(foe.fragment);
          log(`Gula devora el fragmento ${foe.fragment} de Chronos, ${FRAGMENT_NAMES[foe.fragment]}: ${FRAGMENT_POWER[foe.fragment]}.`, "GULA");
          toast("☽ Fragmento de Chronos: " + FRAGMENT_NAMES[foe.fragment]);
        }
        if(foe.bossId === "oculto-ouroboros"){
          if(!state.skills.includes("Ciclo Eterno")) state.skills.push("Ciclo Eterno");
          state.skillFx["Ciclo Eterno"] = "drenaje";
          state.skillElement["Ciclo Eterno"] = "luz";
          log("Azure mira el anillo abierto: «Se ha soltado la cola. Por primera vez en eones, el ciclo puede elegir no repetirse.»", "AZURE");
          log("🏆 Recompensa única: Nero aprende «Ciclo Eterno» (golpea siempre a la debilidad del enemigo y drena PV).", "JEFE");
        }
        if(foe.bossId === "vacio"){
          state.storyFlags.vacioDown = 1;
          log("El Vacío se deshace en instantes que por fin pueden pasar. Chronos susurra: «Devorador… gracias. Y perdón.»", "HISTORIA");
        }
      }
    }
    if(hasFragment(7)) addBond(2);
    gainPartyXp(expGain);
    levelCheck();
    checkQuest();
    if(typeof checkSideQuests === "function") checkSideQuests();
  }
};
const expGula = gula;
gula = function(){
  const e = state.enemy, skill = e && e.skill, el = e && e.element;
  pendingElement = "sombra";
  expGula();
  if(skill && state.skills.includes(skill) && el){
    state.skillElement[skill] = el;
    log(`«${skill}» queda grabada como habilidad de ${ELEM[el].n}.`, "GULA");
  }
};
const expApplySkillFx = applySkillFx;
applySkillFx = function(skill){
  pendingElement = skill === "Ciclo Eterno" && state.enemy && state.enemy.element
    ? (ELEM_KEYS.find(el => ELEM[el].strong.includes(state.enemy.element)) || "luz")
    : elementForSkill(skill);
  expApplySkillFx(skill);
};
// Fragmento IV (Instante): habilidades 3 MP más baratas. Se ajusta el menú.
const expMenu = menu;
menu = function(){
  expMenu();
  const buttons = [...$("menu").children];
  for(const b of buttons){
    if(b.textContent.startsWith("↩ Huir")) b.onclick = tryFlee;
  }
  if(view === "skill"){
    state.skills.forEach((s, i) => {
      const b = buttons[i + 1];
      if(!b) return;
      const cost = hasFragment(4) ? 7 : 10;
      b.textContent = `${s} · ${ELEM[elementForSkill(s)].icon} ${FX_LABEL[state.skillFx[s] || "drenaje"]} (${cost})`;
      b.disabled = busy || state.essence < cost;
      b.onclick = () => act(() => { state.essence -= cost; applySkillFx(s); });
    });
  }
};
function tryFlee(){
  if(busy) return;
  if(state.enemy.boss){ log("No puedes huir de un jefe. Azure: «Ni lo intentes.»", "COMBATE"); render(); return; }
  const chance = hasFragment(3) ? 1 : Math.min(.95, .7 + val("agi") * .01);
  if(Math.random() < chance){ log("Huyes del combate.", "COMBATE"); leave(); }
  else{
    busy = true; log("¡No logras escapar!", "COMBATE"); render();
    setTimeout(() => { enemyTurn(); finish(); }, 600);
  }
}
// Azure: sin subida de nivel automática antigua (ahora gana EXP) y con Destino.
const expAzureTurn = azureTurn;
azureTurn = function(){
  const lvBefore = state.azureLevel, hpBefore = state.hp, foeHp = state.enemy.hp;
  pendingElement = "luz";
  expAzureTurn();
  pendingElement = null;
  state.azureLevel = lvBefore;
  if(hasFragment(6)){
    if(state.hp > hpBefore && state.hp < state.maxHp)
      state.hp = Math.min(state.maxHp, state.hp + 8);
    else if(state.enemy.hp > 0 && state.enemy.hp < foeHp && state.azureHp){
      pendingElement = "luz";
      hit(6 + bondLevel(), "Azure (Destino)");
    }
  }
};
function companionTurn(id){
  const c = COMPANIONS[id], p = state.party[id];
  if(!state.enemy.hp || p.hp <= 0) return;
  const nexo = hasFragment(7) ? 1.2 : 1;
  if(c.heal){
    const targets = [["Nero", state.hp / state.maxHp], ["Azure", state.azureHp / state.azureMaxHp],
      [c.name, p.hp / p.maxHp]].sort((a, b) => a[1] - b[1]);
    if(targets[0][1] < .5){
      const heal = Math.round((24 + p.level * 2.4) * nexo);
      if(targets[0][0] === "Nero") state.hp = Math.min(state.maxHp, state.hp + heal);
      else if(targets[0][0] === "Azure") state.azureHp = Math.min(state.azureMaxHp, state.azureHp + heal);
      else p.hp = Math.min(p.maxHp, p.hp + heal);
      log(`${c.name} usa «${c.skill}»: cura a ${targets[0][0]} ${heal} PV.`, "GRUPO");
      return;
    }
  }
  if(c.tank && !state.guard){
    state.guard = 1;
    log(`${c.name} levanta el escudo: «Detrás de mí, Nero.»`, "GRUPO");
  }
  const big = p.level >= 15 && Math.random() < .35;
  let dmg = Math.round((11 + p.level * 2.5) * (big ? 1.5 : 1) * nexo);
  if(c.dps && Math.random() < .25){ dmg = Math.round(dmg * 1.6); log(`¡${c.name} acierta un punto vital!`, "GRUPO"); }
  pendingElement = c.element;
  hit(dmg, `${c.name} usa «${big ? c.skill2 : c.skill}»`);
}
act = function(fn){
  if(busy) return;
  busy = true; view = "main"; fn();
  if(hasFragment(5) && state.enemy.hp) state.essence = Math.min(maxMp(), state.essence + 4);
  render();
  setTimeout(() => {
    azureTurn();
    for(const id of activeCompanions()) companionTurn(id);
    render();
    setTimeout(() => { enemyTurn(); finish(); }, 600);
  }, 600);
};

// Turno enemigo v2: objetivos del grupo, elementos, patrones de jefe.
function partyTargets(){
  const list = [{kind:"nero", name:"Nero", el:"sombra", hp:state.hp, w:5}];
  if(state.azureHp) list.push({kind:"azure", name:"Azure", el:"luz", hp:state.azureHp, w:3});
  for(const id of activeCompanions())
    if(state.party[id].hp > 0)
      list.push({kind:"comp", id, name:COMPANIONS[id].name, el:COMPANIONS[id].element,
        hp:state.party[id].hp, w:COMPANIONS[id].tank ? 4 : 2});
  return list.filter(t => t.hp > 0);
}
function hurtTarget(t, rawDmg, el, sourceLabel){
  const mult = elemMult(el, t.el);
  let d = Math.max(1, Math.round(rawDmg * mult));
  if(t.kind === "nero"){
    d = Math.max(1, d - Math.floor((val("vit") - 8) * .4) - (ARMOR_TIERS[state.armor] || [0,0,0])[2]);
    if(state.guard){ d = Math.max(1, Math.round(d * .65)); }
    state.hp = Math.max(0, state.hp - d); flash("hero"); vibrate();
  } else if(t.kind === "azure"){
    state.azureHp = Math.max(0, state.azureHp - d); flash("ally");
  } else {
    const p = state.party[t.id];
    p.hp = Math.max(0, p.hp - d);
    if(p.hp <= 0) log(`${t.name} cae… Azure aúlla su nombre.`, "GRUPO");
  }
  log(`${sourceLabel} hiere a ${t.name}: ${d}.${mult > 1 ? " ¡Es muy eficaz!" : mult < 1 ? " No es muy eficaz…" : ""}`, "DAÑO");
  return d;
}
enemyTurn = function(){
  const e = state.enemy;
  if(!e.hp) return;
  for(const [key, label] of [["poison","El veneno"],["burn","Las llamas"]]){
    if(state.status[key] > 0 && state.hp > 0){
      state.status[key]--;
      const d = Math.max(1, Math.round(state.maxHp * (key === "poison" ? .04 : .05)));
      state.hp = Math.max(0, state.hp - d); flash("hero"); vibrate();
      log(`${label} te hiere: ${d}.`, "ESTADO");
    }
  }
  if(!state.hp) return;
  for(const [key, label] of [["poison","El veneno"],["burn","Las llamas"]]){
    if(state.enemyStatus[key] > 0 && e.hp > 0){
      state.enemyStatus[key]--;
      pendingElement = key === "poison" ? "tierra" : "fuego";
      hit(Math.max(2, Math.round(e.maxHp * .04)), label + " de Gula");
    }
  }
  if(!e.hp) return;
  if(e.pattern === "regen" && e.hp < e.maxHp){
    const heal = Math.round(e.maxHp * .03);
    e.hp = Math.min(e.maxHp, e.hp + heal);
    log(`${e.name} se regenera: +${heal} PV.`, "JEFE");
  }
  if(e.pattern === "ciclo"){
    e.cycleTurns = (e.cycleTurns || 0) + 1;
    if(!state.bossPhase && e.hp < e.maxHp * .4){
      state.bossPhase = 1; e.attack = Math.round(e.attack * 1.25);
      log("¡Ouroboros se muerde con más fuerza! Su ataque crece. Azure: «¡Cuidado, Nero!»", "JEFE");
    }
    if(e.cycleTurns % 3 === 0){
      if(e.cycleBroken){
        log("El ciclo se cierra roto: Ouroboros no se regenera.", "JEFE");
      } else if(e.hp < e.maxHp){
        const heal = Math.round(e.maxHp * .06);
        e.hp = Math.min(e.maxHp, e.hp + heal);
        log(`El ciclo se cierra y Ouroboros se regenera: +${heal} PV.`, "JEFE");
      }
      e.cycleBroken = false;
      e.element = ELEM_KEYS[(ELEM_KEYS.indexOf(e.element) + 1) % ELEM_KEYS.length];
      e.hue = ELEM[e.element].hue;
      const weak = ELEM_KEYS.find(el => ELEM[el].strong.includes(e.element));
      log(`Ouroboros rota: ahora es de ${ELEM[e.element].icon} ${ELEM[e.element].n}`
        + (weak ? ` (débil a ${ELEM[weak].n}).` : "."), "JEFE");
    }
  }
  if(e.pattern === "furia" && !state.bossPhase && e.hp < e.maxHp * .5){
    state.bossPhase = 1; e.attack = Math.round(e.attack * 1.25);
    log(`¡${e.name} entra en furia! Su ataque crece.`, "JEFE");
  }
  if(state.enemyStatus.chill > 0){
    state.enemyStatus.chill--;
    if(Math.random() < .4){ log(`${e.name} está congelado y pierde su turno.`, "ESTADO"); state.guard = 0; return; }
  }
  enemyTurns++;
  const dodgeChance = Math.min(.45, Math.max(0, (val("agi") - 8) * .015) + (hasFragment(3) ? .15 : 0));
  const targets = partyTargets();
  const pick = () => {
    let total = targets.reduce((a, t) => a + t.w, 0), r = Math.random() * total;
    for(const t of targets){ r -= t.w; if(r <= 0) return t; }
    return targets[0];
  };
  const useSkill = e.skill && (enemyTurns % 3 === 0 || (e.boss && e.hp < e.maxHp * .4 && enemyTurns % 2 === 0));
  if(e.pattern === "estallido" && enemyTurns % 4 === 0){
    log(`${e.name} desata «${e.skill}» sobre todo el grupo.`, "JEFE");
    for(const t of targets) hurtTarget(t, e.attack * .6, e.element, e.name);
    state.guard = 0;
    return;
  }
  if(useSkill){
    const fx = fxFor(e.name, e.skill);
    const t = pick();
    if(t.kind === "nero" && Math.random() < dodgeChance){
      log(`Esquivas «${e.skill}».`, "AGILIDAD"); state.guard = 0; return;
    }
    if(fx === "hielo" && state.azureHp && Math.random() < .6){
      hurtTarget({kind:"azure", name:"Azure", el:"luz"}, e.attack * .8, e.element,
        `${e.name} usa «${e.skill}» y`);
      state.azureChill = true;
      log("Azure queda congelada.", "ESTADO");
      state.guard = 0;
      return;
    }
    const d = hurtTarget(t, e.attack * (fx === "fuego" ? 1.35 : fx === "luna" ? 1.2 : fx === "veneno" ? .65 : 1),
      e.element, `${e.name} usa «${e.skill}» y`);
    if(t.kind === "nero" && fx === "veneno"){ state.status.poison = 3; log("Quedas envenenado.", "ESTADO"); }
    else if(t.kind === "nero" && fx === "fuego"){ state.status.burn = 2; log("Estás ardiendo.", "ESTADO"); }
    else if(fx === "drenaje" && e.hp > 0){
      const heal = Math.round(d / 2);
      e.hp = Math.min(e.maxHp, e.hp + heal);
      log(`${e.name} drena esencia y recupera ${heal} PV.`, "HABILIDAD");
    } else if(fx === "luna" && state.azureHp && t.kind !== "azure"){
      hurtTarget({kind:"azure", name:"Azure", el:"luz"}, d / 2, e.element, "El aullido también alcanza a");
    }
    state.guard = 0;
    return;
  }
  const t = pick();
  if(t.kind === "nero" && Math.random() < dodgeChance){
    log("Esquivas el ataque.", "AGILIDAD"); state.guard = 0; return;
  }
  hurtTarget(t, e.attack, null, e.name);
  state.guard = 0;
};
// Fenrir por el catálogo (mismo jefe, sin duplicar) y encuentros por zona.
const expFight = fight;
fight = function(boss){
  if(boss){ startBoss("fenrir"); return; }
  enemyTurns = 0; state.enemyStatus = {}; state.bossPhase = 0;
  newFoe();
  state.inBattle = true; state.safe = 5;
  log(`Aparece ${state.enemy.name} (Nv. ${state.enemy.level} · ${ELEM[state.enemy.element].n}).`);
  screen(); finish(); $("turn").scrollIntoView({block:"start"});
};
// Encuentros en todas las zonas no seguras, incluidas las nuevas.
tickEncounters = function(){
  const z = ZONE_INFO[state.w.map];
  if(!z || z.safe || state.w.map === "arena") return;
  if(walked > 3000 && Math.random() < .005){
    walked = 0; target = dir = null;
    if(state.w.map === "forest"){
      state.found = {...state.found};
      for(const [t, x] of SPOTS) if(t !== "chest" && Math.random() < .4) delete state.found[x];
    }
    fight(false);
  }
};
// Al salir del combate, los compañeros caídos se levantan con 1 PV.
const expLeave = leave;
leave = function(){
  for(const id of Object.keys(COMPANIONS))
    if(state.party[id].recruited && state.party[id].hp <= 0) state.party[id].hp = 1;
  expLeave();
};
