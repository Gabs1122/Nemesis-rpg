// Zodiaco y pulido (2026-12-24): mazmorra secreta de 12 jefes, armas
// definitivas, 2 jugables permanentes más, 12 temporales de historia,
// joystick analógico, colisiones más permisivas y sprites de batalla nítidos.
// Capa reversible tras historia.js; no borra nada y respeta partidas v21.

state.zodiac = state.zodiac || {discovered:false, weapons:false};
state.weapons = state.weapons || {owned:{}, equipped:{}};
state.weapons.owned = state.weapons.owned || {};
state.weapons.equipped = state.weapons.equipped || {};
state.tempParty = state.tempParty || {};

// ---------- Sprites: recorte con margen seguro y aspecto intacto ----------
// Causa de que se vieran mal: styles.css tenía reglas contradictorias para
// .foe img y la última forzaba image-rendering:auto al escalar celdas pequeñas
// (borroso), sin límite de alto ni sombra de suelo: quedaba un rectángulo
// oscuro pegado sobre el fondo. Además el recorte tocaba los bordes de celda.
const zodSheetImgs = (typeof SPRITES_ZODIACO !== "undefined" ? SPRITES_ZODIACO : [])
  .map(src => { const im = new Image(); im.src = src; return im; });
const zodCropCache = {};
function cropSheet(im, cols, rows, cell, key, inset){
  if(zodCropCache[key]) return zodCropCache[key];
  if(!im || !im.complete || !im.naturalWidth) return "";
  const cw = im.naturalWidth / cols, ch = im.naturalHeight / rows;
  const mx = Math.round(cw * inset), my = Math.round(ch * inset);
  const c = document.createElement("canvas");
  c.width = Math.round(cw - mx * 2); c.height = Math.round(ch - my * 2);
  c.getContext("2d").drawImage(im,
    (cell % cols) * cw + mx, Math.floor(cell / cols) * ch + my,
    cw - mx * 2, ch - my * 2, 0, 0, c.width, c.height);
  return zodCropCache[key] = c.toDataURL();
}
const zodPrevNewSprite = newSprite;
newSprite = function(sheet, cell){
  return cropSheet(sheetImgs[sheet], 5, 5, cell, "n" + sheet + "-" + cell, .035)
    || zodPrevNewSprite(sheet, cell);
};
const zodPrevBossSprite = bossSprite;
bossSprite = function(sheet, cell){
  const grid = BOSS_GRID[sheet] || [1,1];
  return cropSheet(bossSheetImgs[sheet], grid[0], grid[1], cell,
    "b" + sheet + "-" + cell, sheet === 2 ? .01 : .03)
    || zodPrevBossSprite(sheet, cell);
};
const zodPrevSprite = sprite;
sprite = function(i, v){
  if(!atlas.complete || !atlas.naturalWidth) return zodPrevSprite(i, v);
  const key = "m" + i + "-" + v;
  if(zodCropCache[key]) return zodCropCache[key];
  const c = document.createElement("canvas");
  c.width = 164; c.height = 92;
  c.getContext("2d").drawImage(atlas, v * 180 + 8, i * 104 + 6, 164, 92, 0, 0, 164, 92);
  return zodCropCache[key] = c.toDataURL();
};
function zodiacSprite(cell){ return cropSheet(zodSheetImgs[0], 4, 3, cell, "z" + cell, .025); }
function characterSprite(cell){ return cropSheet(zodSheetImgs[1], 4, 2, cell, "c" + cell, .03); }


// ---------- Nombres de habilidades de Gula: únicos y evocadores ----------
// Antes casi todo era «[elemento] de [criatura]». Ahora el nombre combina
// sustantivo según efecto (colmillo, aliento, lamento, manto, juicio,
// hambre, eco, garra, velo, corona…), adjetivo del elemento y el rasgo de la
// criatura, con 8 plantillas rotando por especie/linaje: suena único y se
// entiende qué hace. Las habilidades ya aprendidas se migran al nombre nuevo
// conservando elemento y efecto, sin duplicarse.
const GULA_NOUNS = {
  veneno:["Colmillo","Velo","Raíz","Beso","Ponzoña","Aguja"],
  fuego:["Aliento","Corona","Brasa","Lengua","Corazón","Ceniza"],
  hielo:["Manto","Lamento","Espejo","Garra","Sueño","Aguja"],
  drenaje:["Hambre","Eco","Juicio","Boca","Diezmo","Sed"],
  luna:["Aullido","Corona","Velo","Eco","Marea","Ojo"],
};
const GULA_ADJ = {
  fuego:["ígneo","ígnea"], hielo:["glacial","glacial"], rayo:["de tormenta","de tormenta"],
  tierra:["venenoso","venenosa"], agua:["abisal","abisal"], viento:["espectral","espectral"],
  luz:["lunar","lunar"], sombra:["devorador","devoradora"],
};
const GULA_FEM = new Set(["Raíz","Ponzoña","Aguja","Corona","Brasa","Lengua","Ceniza",
  "Marea","Boca","Sed","Hambre"]);
const GULA_EPITHET = {
  fuego:"la brasa viva", hielo:"el invierno quieto", rayo:"la tormenta breve",
  tierra:"la raíz amarga", agua:"la marea negra", viento:"el ala invisible",
  luz:"la luna partida", sombra:"el hambre antigua",
};
function gulaFxForElement(el, idx){
  return {fuego:"fuego", hielo:"hielo", luz:"luna", sombra:"drenaje", tierra:"veneno"}[el]
    || ["veneno","fuego","hielo","drenaje","luna"][idx % 5];
}
function speciesShort(name){
  const words = name.split(/\s+/).filter(w => !/^(de|del|la|el|los|las)$/i.test(w));
  return words[words.length - 1] || name;
}
function gulaSkillName(entry){
  const idx = entry.species, el = entry.element;
  const fx = gulaFxForElement(el, idx);
  const nouns = GULA_NOUNS[fx];
  const hash = idx * 7 + (entry.lineage ? 3 : 0) + ELEM_KEYS.indexOf(el);
  const noun = nouns[hash % nouns.length];
  const adj = GULA_ADJ[el][GULA_FEM.has(noun) ? 1 : 0];
  const epithet = GULA_EPITHET[el].startsWith('el ')
    ? 'del ' + GULA_EPITHET[el].slice(3) : 'de ' + GULA_EPITHET[el];
  const full = entry.name, short = speciesShort(SPECIES[idx].name);
  const templates = [
    `${noun} de ${full}`,
    `${noun} ${adj} de ${short}`,
    `Eco de ${full}: ${noun.toLowerCase()} ${adj}`,
    `${short}, ${noun.toLowerCase()} ${adj}`,
    `${noun} ${epithet}, ${short}`,
    `Juicio ${adj} de ${full}`,
    `${noun} y hambre de ${short}`,
    `Velo ${adj} de ${full}`,
  ];
  return templates[hash % templates.length];
}
{
  const seenNames = new Map();
  for(const e of BESTIARIO){
    let name = gulaSkillName(e);
    if(seenNames.has(name)) name += " de " + GULA_EPITHET[e.element];
    if(seenNames.has(name)) name += " " + (e.lineage || ELEM[e.element].n);
    seenNames.set(name, e.id);
    e.skill = name;
  }
  // Migración de partidas guardadas: «Llama de X» / «Furia de X» -> nombre nuevo.
  const OLD_PREFIX_EL = {"Llama":"fuego","Escarcha":"hielo","Centella":"rayo",
    "Terremoto":"tierra","Marea":"agua","Vendaval":"viento",
    "Resplandor lunar":"luz","Devorar sombras":"sombra"};
  const migrateSkill = skill => {
    const m = String(skill).match(/^(Llama|Escarcha|Centella|Terremoto|Marea|Vendaval|Resplandor lunar|Devorar sombras|Furia) de (.+)$/);
    if(!m) return skill;
    const idx = SPECIES.findIndex(sp => sp.name === m[2]);
    if(idx < 0) return skill;
    const el = OLD_PREFIX_EL[m[1]] || SPECIES[idx].element;
    const entry = BESTIARIO.find(e => e.species === idx && e.element === el)
      || BESTIARIO[idx * 2];
    return entry ? entry.skill : skill;
  };
  const migrated = [];
  for(const skill of state.skills || []){
    const name = migrateSkill(skill);
    if(name !== skill){
      if(state.skillFx[skill] && !state.skillFx[name]) state.skillFx[name] = state.skillFx[skill];
      if(state.skillElement[skill] && !state.skillElement[name])
        state.skillElement[name] = state.skillElement[skill];
      delete state.skillFx[skill];
      delete state.skillElement[skill];
    }
    if(!migrated.includes(name)) migrated.push(name);
  }
  state.skills = migrated;
  if(state.enemy && state.enemy.skill) state.enemy.skill = migrateSkill(state.enemy.skill);
}

// ---------- Dos jugables permanentes más: Selene y Kael ----------
Object.assign(COMPANIONS, {
  selene:{name:"Selene", role:"Arquera lunar · daño preciso", element:"luz", npc:-1,
    zone:"lago", spriteCell:0, skill:"Flecha de luna", skill2:"Lluvia de estrellas", dps:true,
    cond:() => state.visited.lago && state.level >= 13,
    condText:"Habla con Selene junto al Lago de la Luna (Nv. 13).",
    line:"«La luna me enseñó a no fallar. Tú enséñame a quién apuntar, Nero.»"},
  kael:{name:"Kael", role:"Lancero de tormenta · filo eléctrico", element:"rayo", npc:-1,
    zone:"cordillera", spriteCell:1, skill:"Lanza centella", skill2:"Juicio de la tormenta", dps:true,
    cond:() => state.visited.cordillera && state.level >= 17,
    condText:"Habla con Kael en la Cordillera Ancestral (Nv. 17).",
    line:"«La tormenta no espera a nadie. Por eso voy contigo: tú tampoco esperas.»"},
});
for(const id of ["selene","kael"]){
  state.party[id] = Object.assign(
    {level:Math.max(1, state.level - 1), xp:0, hp:90, maxHp:90, bond:0, recruited:false, active:false},
    state.party[id] || {});
}
NPCS.push(
  [11,"Selene, arquera lunar","lago",650,560,"La luna se refleja dos veces en este lago. Una de ellas eres tú, Azure."],
  [1,"Kael, lancero de tormenta","cordillera",600,530,"La Tejedora hila ahí arriba. Mi lanza corta hilos."]
);
const zodPrevCompanionImg = companionImg;
companionImg = function(id){
  const c = COMPANIONS[id];
  if(c && c.spriteCell !== undefined) return characterSprite(c.spriteCell) || zodPrevCompanionImg(id);
  return zodPrevCompanionImg(id);
};

// ---------- 12 temporales que acompañan por tramos de historia ----------
// [id, nombre, rol, elemento, celdaPersonaje|null, pasoInicio, pasoFin, une, marcha]
const TEMPORARIES = [
  ["oren","Anciano Oren","Mentor · luz serena","luz",null,0,1,
   "«Te acompaño hasta que Gula despierte, muchacho.»","«Hasta aquí llega un viejo. La luna te guarda.»"],
  ["recolectora","Recolectora de moras","Guía del bosque","viento",null,2,3,
   "«Conozco cada sendero del bosque. Sígueme.»","«Mi cesta está llena y mi casa cerca. Cuidaos.»"],
  ["nina-sol","Niña Sol","Chispa valiente","fuego",null,4,5,
   "«¡Yo también quiero ser guerrera! ¡Mira, mira!»","«Mamá me llama… pero volveré a verte, ¿vale?»"],
  ["teo","Guardia Teo","Escudo del clan","tierra",null,6,7,
   "«El clan me manda contigo hasta el castillo.»","«Mi puesto está en la puerta. Buena caza, Nero.»"],
  ["mireia","Mireia","Alquimista de sombra","sombra",2,8,9,
   "«Tus fragmentos serían un reactivo fascinante. Te acompaño.»","«Necesito destilar esto. No te mueras sin mí.»"],
  ["ondina","Ondina","Cantora del agua","agua",6,10,10,
   "«El lago canta tu nombre, Segador. Cantaré contigo.»","«Mi canción se queda en el agua. Tú sigue.»"],
  ["bram","Bram","Herrero de hielo","hielo",3,11,11,
   "«Esa katana necesita frío de verdad. Voy contigo.»","«La fragua me reclama. Tu filo ya canta.»"],
  ["alba","Alba","Paladín del alba","luz",4,12,12,
   "«El amanecer también lucha, Nero. A tu lado.»","«Mi juramento me llama a otra puerta. Luz contigo.»"],
  ["ren","Ren","Ladrón temporal","rayo",5,13,13,
   "«Robé tres segundos de mañana. Te los presto.»","«Se me acaban los segundos prestados. ¡Nos vemos ayer!»"],
  ["garrick","Garrick","Domador de tierra","tierra",7,14,14,
   "«Mi gólem y yo conocemos la cordillera. Vamos.»","«La montaña ya te conoce. No me necesitas.»"],
  ["huerfano","Huérfano","Muñeco guerrero","sombra",null,15,15,
   "«Mi muñeco también quiere ser guerrero. Y yo.»","«Cuando crezca, devoraré sombras como tú.»"],
  ["pescadora","Pescadora del Lago","Red de mareas","agua",null,16,16,
   "«Pesqué algo que no era un pez. Mejor voy contigo.»","«El lago me espera. Que el Vacío no te pesque a ti.»"],
].map(([id,name,role,element,cell,from,to,joinLine,leaveLine]) =>
  ({id,name,role,element,cell,from,to,joinLine,leaveLine}));
for(const t of TEMPORARIES){
  state.tempParty[t.id] = Object.assign(
    {joined:false, done:false, met:false, level:1, hp:80, maxHp:80},
    state.tempParty[t.id] || {});
}
function activeTemporary(){
  const step = state.quest.step;
  return TEMPORARIES.find(t => step >= t.from && step <= t.to
    && state.tempParty[t.id].joined && !state.tempParty[t.id].done) || null;
}
function syncTemporaries(announce){
  const step = state.quest.step;
  for(const t of TEMPORARIES){
    const p = state.tempParty[t.id];
    if(step > t.to && !p.done){
      if(p.joined && announce){
        log(`${t.name} se marcha del grupo. ${t.leaveLine}`, "GRUPO");
        toast("☽ " + t.name + " se marcha");
      }
      p.joined = false; p.done = true; p.met = true;
    } else if(step >= t.from && step <= t.to && !p.joined && !p.done){
      p.joined = true; p.met = true;
      p.level = Math.max(1, state.level - 1);
      p.maxHp = 75 + p.level * 10; p.hp = p.maxHp;
      if(announce){
        log(`${t.name} se une temporalmente al grupo. ${t.joinLine}`, "GRUPO");
        toast("☽ " + t.name + " acompaña al grupo");
      }
    }
  }
}
function temporaryImg(t){ return t.cell === null ? "" : characterSprite(t.cell); }
function temporaryTurn(){
  const t = activeTemporary();
  if(!t || !state.enemy.hp) return;
  const p = state.tempParty[t.id];
  if(p.hp <= 0) return;
  if((t.element === "luz" || t.element === "agua") && state.hp < state.maxHp * .45){
    const heal = 18 + p.level * 2;
    state.hp = Math.min(state.maxHp, state.hp + heal);
    log(`${t.name} te sostiene: +${heal} PV.`, "GRUPO");
    return;
  }
  if(t.element === "tierra" && !state.guard){
    state.guard = 1;
    log(`${t.name} se interpone: «Detrás de mí.»`, "GRUPO");
  }
  pendingElement = t.element;
  hit(Math.round(9 + p.level * 2.2), `${t.name} ataca`);
}
const zodPrevAct = act;
act = function(fn){
  zodPrevAct(fn);
  setTimeout(() => { temporaryTurn(); render(); }, 900);
};
const zodPrevPartyTargets = partyTargets;
partyTargets = function(){
  const list = zodPrevPartyTargets();
  const t = activeTemporary();
  if(t && state.tempParty[t.id].hp > 0)
    list.push({kind:"temp", id:t.id, name:t.name, el:t.element,
      hp:state.tempParty[t.id].hp, w:2});
  return list;
};
const zodPrevHurtTarget = hurtTarget;
hurtTarget = function(t, rawDmg, el, sourceLabel){
  if(t.kind !== "temp") return zodPrevHurtTarget(t, rawDmg, el, sourceLabel);
  const mult = elemMult(el, t.el);
  const d = Math.max(1, Math.round(rawDmg * mult));
  const p = state.tempParty[t.id];
  p.hp = Math.max(0, p.hp - d);
  log(`${sourceLabel} hiere a ${t.name}: ${d}.${mult > 1 ? " ¡Es muy eficaz!" : mult < 1 ? " No es muy eficaz…" : ""}`, "DAÑO");
  if(p.hp <= 0) log(`${t.name} cae… pero su historia no termina aquí.`, "GRUPO");
  return d;
};
const zodPrevLeave = leave;
leave = function(){
  const t = activeTemporary();
  if(t && state.tempParty[t.id].hp <= 0) state.tempParty[t.id].hp = 1;
  zodPrevLeave();
};
const zodPrevCheckQuest = checkQuest;
checkQuest = function(){ zodPrevCheckQuest(); syncTemporaries(true); saveQuiet(); };
const zodPrevTravel = travel;
travel = function(to, name){
  zodPrevTravel(to, name);
  setTimeout(() => syncTemporaries(true), 1300);
};

// ---------- Mazmorra secreta del Zodiaco ----------
NAMES_M.zodiaco = "Cámara del Zodiaco";
ZONE_INFO.zodiaco = {min:30, max:42, el:"luz", entry:[120,620], safe:true};
const zodRooms = Array.from({length:12}, (_, i) =>
  [190 + i * 88, i % 2 ? 455 : 300]);
MAPS.zodiaco = {
  img:"arena.webp", r:52, tint:"rgba(80,60,200,.28)",
  paths:["90,620 150,540 " + zodRooms.map(p => p.join(",")).join(" ") + " 1230,300",
         "90,620 300,620 620,620 950,620 1230,620 1230,300"],
  exits:[{x:90, y:620, to:"ancestral", ax:672, ay:665}],
  image:new Image(),
};
MAPS.zodiaco.image.src = MAPS.zodiaco.img;
MAPS.zodiaco.seg = MAPS.zodiaco.paths.flatMap(p => {
  const q = p.split(" ").map(s => s.split(",").map(Number));
  return q.slice(1).map((b, i) => [q[i], b]);
});
EXITS.zodiaco = [[90,620,"Santuario Ancestral"],[1230,300,"Cámara de armas"]];
const ZODIAC_DATA = [
  ["aries","Aries, Carnero Ígneo","fuego","Cuernos de magma","furia"],
  ["tauro","Tauro, Gólem de Esmeralda","tierra","Pisotón sísmico","escudo"],
  ["geminis","Géminis, Gemelos del Umbral","viento","Doble filo espectral","estallido"],
  ["cancer","Cáncer, Reina Abisal","agua","Marea de pinzas","regen"],
  ["leo","Leo, Emperador Solar","fuego","Melena de llamas","furia"],
  ["virgo","Virgo, Oráculo de la Cosecha","tierra","Guadaña de trigo","regen"],
  ["libra","Libra, Justicia Ciega","luz","Balanza del juicio","escudo"],
  ["escorpio","Escorpio, Asesino de Cristal","sombra","Aguijón de veneno estelar","furia"],
  ["sagitario","Sagitario, Arquero de Constelaciones","viento","Flecha de estrellas","estallido"],
  ["capricornio","Capricornio, Rey Cabra Marina","hielo","Cuernos del abismo","escudo"],
  ["acuario","Acuario, Portadora de la Galaxia","agua","Cántaro de estrellas","regen"],
  ["piscis","Piscis, Koi Celestiales","luz","Danza de dos lunas","estallido"],
];
ZODIAC_DATA.forEach(([sign,name,element,skill,pattern], i) => {
  const level = 30 + i;
  BOSSES.push({
    id:"zodiaco-" + sign, name, kind:"zodiaco", zone:"zodiaco", level, element,
    spr:"z" + i, skill, pattern, fragment:0, sign, order:i,
    x:zodRooms[i][0], y:zodRooms[i][1],
    hp:Math.round(700 + level * 34), attack:Math.round(12 + level * 1.8),
    exp:Math.round(420 + level * 26), gold:Math.round(350 + level * 20),
    hue:ELEM[element].hue,
  });
});
const zodiacBosses = () => BOSSES.filter(b => b.kind === "zodiaco");
const zodiacDone = () => zodiacBosses().filter(b => state.bossesDone[b.id]).length;
const zodiacUnlocked = () => state.quest.fragments.length >= 5;
const zodPrevBossUnlocked = bossUnlocked;
bossUnlocked = function(b){
  if(b.kind !== "zodiaco") return zodPrevBossUnlocked(b);
  return zodiacUnlocked() && zodiacDone() >= b.order;
};
const zodPrevBossLockReason = bossLockReason;
bossLockReason = function(b){
  if(b.kind !== "zodiaco") return zodPrevBossLockReason(b);
  if(!zodiacUnlocked()) return "La Cámara del Zodiaco duerme tras la estatua de Chronos. Reúne 5 fragmentos.";
  return "Derrota antes al signo anterior de la Cámara.";
};
const zodPrevBossImg = bossImg;
bossImg = function(b){
  if(b.kind === "zodiaco") return zodiacSprite(b.order);
  return zodPrevBossImg(b);
};
const zodPrevStartBoss = startBoss;
startBoss = function(id){
  const b = bossById(id);
  if(b && b.kind === "zodiaco" && !bossUnlocked(b)){
    toast("Sellado: " + bossLockReason(b)); return false;
  }
  const ok = zodPrevStartBoss(id);
  if(ok && b && b.kind === "zodiaco")
    log(`Sala ${b.order + 1} de 12 de la Cámara del Zodiaco. Azure: «Doce puertas, doce cielos. Vamos, Nero.»`, "ZODIACO");
  return ok;
};

// ---------- Armas definitivas de cada jugable permanente ----------
const ULTIMATE_WEAPONS = {
  nero:{name:"Guadaña del Zodiaco", element:"sombra", bonus:.35,
    desc:"+35% de daño de Nero y drena el 15% del daño como PV."},
  azure:{name:"Garras de Luna Primigenia", element:"luz", bonus:.30,
    desc:"+30% de daño de Azure; al herir, Nero recupera 4 PV."},
  yuna:{name:"Báculo de Virgo", element:"luz", bonus:.30,
    desc:"+30% de daño de Yuna; tras su turno, Nero recupera 5 PV."},
  rurik:{name:"Martillo de Tauro", element:"tierra", bonus:.30,
    desc:"+30% de daño de Rurik y levanta guardia para Nero."},
  noa:{name:"Filos de Géminis", element:"viento", bonus:.30,
    desc:"+30% de daño de Noa y 25% de golpe doble crítico."},
  selene:{name:"Arco de Sagitario", element:"luz", bonus:.40,
    desc:"+40% de daño de Selene, siempre a la debilidad si la hay."},
  kael:{name:"Lanza de Acuario", element:"rayo", bonus:.30,
    desc:"+30% de daño de Kael y puede congelar al enemigo."},
};
const weaponEquipped = id => !!(state.weapons.owned[id] && state.weapons.equipped[id]);
function grantUltimateWeapons(){
  if(state.zodiac.weapons) return false;
  if(zodiacDone() < 12) return false;
  state.zodiac.weapons = true;
  for(const id of Object.keys(ULTIMATE_WEAPONS)){
    state.weapons.owned[id] = 1;
    state.weapons.equipped[id] = 1;
  }
  log("La Cámara de armas se abre: cada jugable recibe su arma definitiva.", "ZODIACO");
  for(const [id, w] of Object.entries(ULTIMATE_WEAPONS))
    log(`${id === "nero" ? "Nero" : id === "azure" ? "Azure" : COMPANIONS[id].name}: ${w.name}. ${w.desc}`, "ARMA");
  toast("☽ Armas definitivas obtenidas");
  saveQuiet(); render();
  return true;
}
const zodPrevHit = hit;
hit = function(d, s){
  const e = state.enemy;
  let owner = null;
  if(s){
    if(s.startsWith("Azure")) owner = "azure";
    else for(const [id, c] of Object.entries(COMPANIONS))
      if(s.startsWith(c.name)) owner = id;
    if(!owner && (s.startsWith("Tu ") || s.startsWith("Gula")
        || state.skills.includes(s) || s === "Ciclo Eterno")) owner = "nero";
  }
  const w = owner && weaponEquipped(owner) ? ULTIMATE_WEAPONS[owner] : null;
  if(w && e && e.hp > 0){
    d = Math.round(d * (1 + w.bonus));
    if(owner === "noa" && Math.random() < .25){
      d = Math.round(d * 1.6);
      log("¡Filos de Géminis: golpe doble crítico!", "ARMA");
    }
    if(owner === "selene") pendingElement =
      ELEM_KEYS.find(el => ELEM[el].strong.includes(e.element)) || w.element;
    else if(owner !== "nero" || s !== "Ciclo Eterno") pendingElement = pendingElement || w.element;
  }
  const foeBefore = e ? e.hp : 0;
  zodPrevHit(d, s);
  if(w && foeBefore > 0){
    const dealt = foeBefore - Math.max(0, state.enemy.hp);
    if(owner === "nero" && dealt > 0)
      state.hp = Math.min(state.maxHp, state.hp + Math.max(1, Math.round(dealt * .15)));
    if(owner === "azure" && dealt > 0)
      state.hp = Math.min(state.maxHp, state.hp + 4);
    if(owner === "rurik" && state.enemy.hp > 0) state.guard = 1;
    if(owner === "kael" && state.enemy.hp > 0 && Math.random() < .3){
      state.enemyStatus.chill = 2;
      log("Lanza de Acuario: el enemigo queda congelado.", "ARMA");
    }
  }
  if(e && e.kind === "zodiaco" || (e && e.bossKind === "zodiaco")){
    if(!state.enemy.hp && zodiacDone() >= 12 && !state.zodiac.weapons)
      log("Piscis cae. Al fondo, la Cámara de armas se ilumina: acércate y pulsa A.", "ZODIACO");
  }
};
const zodPrevCompanionTurn = companionTurn;
companionTurn = function(id){
  zodPrevCompanionTurn(id);
  if(id === "yuna" && weaponEquipped("yuna") && state.hp > 0)
    state.hp = Math.min(state.maxHp, state.hp + 5);
};

// ---------- Interacción A: entrada, fuente, cámara de armas, reclutas ----------
const zodPrevInteract = nearestInteractable;
nearestInteractable = function(){
  const base = zodPrevInteract();
  if(state.inBattle || loading || sheet.open) return base;
  const w = state.w, candidates = [];
  if(base) candidates.push(base);
  const add = (label, x, y, radius, bonus, actFn) => {
    const d = Math.hypot(w.x - x, w.y - y);
    if(d < radius) candidates.push({kind:"zodiaco", label, d:d - bonus, act:actFn});
  };
  if(w.map === "ancestral"){
    add(zodiacUnlocked() ? "Entrar: Cámara del Zodiaco" : "🔒 Estatua de Chronos",
      672, 400, 76, 30, () => {
        if(!zodiacUnlocked()){
          toast("☽ La estatua llora arena. Reúne 5 fragmentos para abrir la Cámara del Zodiaco.");
          return;
        }
        state.zodiac.discovered = true;
        dir = target = null;
        travel({map:"zodiaco", x:120, y:620}, "Cámara del Zodiaco");
      });
  }
  if(w.map === "zodiaco"){
    add("Fuente de estrellas (curar grupo)", 150, 620, 70, 20, () => {
      state.hp = state.maxHp; state.azureHp = state.azureMaxHp;
      state.essence = maxMp();
      for(const id of Object.keys(COMPANIONS))
        if(state.party[id].recruited) state.party[id].hp = state.party[id].maxHp;
      const t = activeTemporary();
      if(t) state.tempParty[t.id].hp = state.tempParty[t.id].maxHp;
      toast("La fuente restaura al grupo"); render(); saveQuiet();
    });
    if(zodiacDone() >= 12 && !state.zodiac.weapons)
      add("Abrir la Cámara de armas", 1230, 300, 84, 30, () => { grantUltimateWeapons(); });
    else if(state.zodiac.weapons)
      add("Cámara de armas (ya vacía)", 1230, 300, 70, 0,
        () => toast("Las armas definitivas ya están con el grupo"));
  }
  candidates.sort((a, b) => a.d - b.d);
  return candidates[0] || null;
};

// ---------- Diario, grupo y equipo ampliados ----------
const zodPrevOpenJournal = openJournal;
openJournal = function(view){
  zodPrevOpenJournal(view || "main");
  const div = document.createElement("div");
  if(view === "boss"){
    const discovered = state.zodiac.discovered || zodiacDone() > 0;
    let html = `<h3>Cámara del Zodiaco ${zodiacDone()}/12</h3>`;
    if(!discovered){
      html += `<p><small>??? — Tras la estatua de Chronos del Santuario Ancestral duerme una cámara de doce cielos. Reúne 5 fragmentos y pulsa A junto a la estatua.</small></p>`;
    } else {
      html += zodiacBosses().map(b =>
        `<p>${state.bossesDone[b.id] ? "✓" : "·"} <b>${escapeHtml(b.name)}</b>`
        + `<br><small>Sala ${b.order + 1}/12 · Nv. ${b.level} · ${ELEM[b.element].icon} ${ELEM[b.element].n} · Patrón: ${b.pattern}`
        + `${!bossUnlocked(b) && !state.bossesDone[b.id] ? "<br>🔒 " + escapeHtml(bossLockReason(b)) : ""}</small></p>`
        + (state.w.map === "zodiaco" && bossUnlocked(b) && !state.inBattle
          ? btn("zboss:" + b.id, "⚔ Desafiar: " + b.name) : "")).join("");
    }
    div.innerHTML = html;
    sheet.append(div);
    div.querySelectorAll("button").forEach(b => b.onclick = () => {
      sheet.close(); startBoss(b.dataset.x.slice(6));
    });
  } else if(!view || view === "main"){
    div.innerHTML = `<h3>Compañeros temporales</h3>`
      + TEMPORARIES.map(t => {
        const p = state.tempParty[t.id];
        const st = activeTemporary() && activeTemporary().id === t.id ? "▶"
          : p.done ? "✓" : "·";
        return `<p>${st} <b>${escapeHtml(t.name)}</b> <small>${escapeHtml(t.role)} · ${ELEM[t.element].icon} ${ELEM[t.element].n}`
          + `${p.done ? " · ya te acompañó" : p.joined ? " · en el grupo ahora" : " · aparecerá en la historia"}</small></p>`;
      }).join("");
    sheet.append(div);
  }
};
const zodPrevOpenParty = openParty;
openParty = function(){
  zodPrevOpenParty();
  const div = document.createElement("div");
  const t = activeTemporary();
  div.innerHTML = `<div class="box"><p><small>Jugables permanentes: Nero, Azure, Yuna, Rurik, Noa, Selene y Kael (7). `
    + `Grupo activo: Nero + Azure + 1 elegible`
    + `${t ? ` + ${escapeHtml(t.name)} (temporal en este tramo)` : ""}.</small></p>`
    + (t ? `<p>▶ <b>${escapeHtml(t.name)}</b> — ${escapeHtml(t.role)} · ${ELEM[t.element].icon} ${ELEM[t.element].n}`
      + `<br><small>PV ${state.tempParty[t.id].hp}/${state.tempParty[t.id].maxHp} · se marchará al avanzar la historia.</small></p>` : "")
    + `</div>`;
  sheet.append(div);
};
const zodPrevOpenEquipment = openEquipment;
openEquipment = function(){
  zodPrevOpenEquipment();
  const div = document.createElement("div");
  let html = `<h3>Armas definitivas del Zodiaco</h3>`;
  if(!state.zodiac.weapons){
    html += `<p><small>Al final de la Cámara del Zodiaco duerme el arma definitiva de cada jugable. `
      + `Signos derrotados: ${zodiacDone()}/12.</small></p>`;
  } else {
    html += Object.entries(ULTIMATE_WEAPONS).map(([id, w]) =>
      `<p><b>${id === "nero" ? "Nero" : id === "azure" ? "Azure" : COMPANIONS[id].name}</b>: ${escapeHtml(w.name)}`
      + `<br><small>${ELEM[w.element].icon} ${ELEM[w.element].n} · ${escapeHtml(w.desc)}</small></p>`
      + btn("uw:" + id, weaponEquipped(id) ? `▶ Equipada: ${w.name} (quitar)` : `Equipar: ${w.name}`)).join("");
  }
  div.innerHTML = html;
  sheet.append(div);
  div.querySelectorAll("button").forEach(b => b.onclick = () => {
    const id = b.dataset.x.slice(3);
    state.weapons.equipped[id] = state.weapons.equipped[id] ? 0 : 1;
    saveQuiet(); openEquipment();
  });
};
const zodPrevObjectiveText = objectiveText;
objectiveText = function(){
  if(state.w.map === "zodiaco"){
    const next = zodiacBosses().find(b => !state.bossesDone[b.id]);
    return next ? `★ Cámara del Zodiaco · Sala ${next.order + 1}/12: ${next.name} · Nv. rec. ${next.level}`
      : state.zodiac.weapons ? "★ Cámara del Zodiaco completada"
      : "★ Abre la Cámara de armas al fondo (A)";
  }
  return zodPrevObjectiveText();
};

// ---------- Movimiento cómodo: joystick, colisión generosa, indicadores ----------
for(const m of Object.values(MAPS)) m.r = Math.round((m.r || 44) * 1.18) + 3;
const zodPrevTryMove = tryMove;
tryMove = function(m, w, dx, dy, s){
  if(zodPrevTryMove(m, w, dx, dy, s)) return true;
  // Deslizamiento perpendicular y tirón al camino más generoso.
  const tries = [[-dy, dx], [dy, -dx], [dx * .25, dy], [dx, dy * .25]];
  for(const [tx, ty] of tries){
    const nx = w.x + tx * s, ny = w.y + ty * s * .92;
    if(walkable(m, nx, ny)){ w.x = nx; w.y = ny; return true; }
  }
  const near = nearestPathPoint(m, w.x + dx * s * 2, w.y + dy * s * 2);
  if(near && near.d <= m.r + s * 2.5){
    const gx = near.x - w.x, gy = near.y - w.y, gd = Math.hypot(gx, gy);
    if(gd > .5){
      const step = Math.min(s, gd);
      const nx = w.x + gx / gd * step, ny = w.y + gy / gd * step;
      if(walkable(m, nx, ny)){ w.x = nx; w.y = ny; return true; }
    }
  }
  return false;
};
const zodStyle = document.createElement("style");
zodStyle.textContent = `
#joystick{position:fixed;z-index:7;left:16px;bottom:calc(18px + env(safe-area-inset-bottom));
 width:132px;height:132px;border-radius:50%;touch-action:none;user-select:none;-webkit-user-select:none;
 background:radial-gradient(circle,#2b3fa855 0 42%,#0b144877 43% 68%,transparent 69%);
 border:2px solid #b8bcd899;box-shadow:inset 0 0 24px #0009}
#joyKnob{position:absolute;left:50%;top:50%;width:56px;height:56px;border-radius:50%;
 transform:translate(-50%,-50%);background:linear-gradient(180deg,#7a3ad0dd,#2a0c5cdd);
 border:3px solid #e8e8f8;box-shadow:0 4px 14px #000a;pointer-events:none}
#btnA{width:84px!important;height:84px!important;font-size:29px!important}
#btnB{width:68px!important;height:68px!important;font-size:23px!important}
@media(pointer:coarse){#world .pad{display:none!important}}
#world .pad{left:164px!important} /* v136: la cruceta quedaba bajo el joystick y el boton de abajo no recibia el toque */
#sheet{font-size:16px;line-height:1.45}
#sheet button{min-height:48px;font-size:16px}
.battle .menu button{min-height:54px;font-size:16px}
.combat-log{font-size:13px;line-height:1.45;max-height:132px}
.stage{position:relative;overflow:hidden;min-height:300px;align-items:flex-end!important;
 padding:18px 12px 26px!important}
.foe{width:58%;display:grid;justify-items:center;position:relative;z-index:2}
#foeIcon{display:grid;justify-items:center;position:relative;width:100%}
#foeIcon::after{content:"";position:absolute;left:18%;right:18%;bottom:2px;height:22px;
 border-radius:50%;background:radial-gradient(ellipse,#000c 0%,transparent 70%);z-index:-1}
.foe img,.fighter img{image-rendering:pixelated!important;object-fit:contain!important;
 background:transparent!important;border:0!important;box-shadow:none!important;
 filter:drop-shadow(0 10px 10px #000a)}
.foe img{width:min(58vw,300px)!important;height:min(42vh,300px)!important;max-width:300px!important;
 animation:zodBreath 2.6s ease-in-out infinite}
.foe img.boss-sprite{width:min(66vw,360px)!important;height:min(48vh,360px)!important;max-width:360px!important}
.fighter img{width:86px!important;height:112px!important}
.party{gap:8px}
@keyframes zodBreath{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-5px) scale(1.015)}}
@media(prefers-reduced-motion:reduce){.foe img{animation:none}}
#partyBox{font-size:14px}
#objectiveHud{max-width:56vw;font-size:13px}
#interactHint{font-size:14px;bottom:calc(132px + env(safe-area-inset-bottom))!important}
.beast-row img{width:96px;height:80px;image-rendering:pixelated;object-fit:contain}`;
document.body.append(zodStyle);
const joystick = document.createElement("div");
joystick.id = "joystick";
joystick.innerHTML = `<div id="joyKnob"></div>`;
joystick.setAttribute("aria-label", "Joystick de movimiento");
document.body.append(joystick);
const joyKnob = document.getElementById("joyKnob");
let joyVector = null, joyPointer = null;
function setJoy(e){
  const r = joystick.getBoundingClientRect();
  let dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
  let dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
  const mag = Math.hypot(dx, dy);
  if(mag > 1){ dx /= mag; dy /= mag; }
  const clamped = Math.min(1, mag);
  joyKnob.style.transform =
    `translate(calc(-50% + ${dx * 38}px), calc(-50% + ${dy * 38}px))`;
  if(clamped < .18){ joyVector = null; return; }
  // v136: 4 direcciones (eleccion de Nero, FF clasico) con magnitud
  // analogica para velocidad; la diagonal del joystick se atascaba
  // en puntos de Puerto donde la flecha pura si movia.
  const angle = Math.round(Math.atan2(dy, dx) / (Math.PI / 2)) * (Math.PI / 2);
  joyVector = [Math.cos(angle), Math.sin(angle), .45 + clamped * .55];
  target = null;
}
// v137: joystick hacia abajo no respondia con raton en apaisado
// (playtest v136, 3 arrastres). La matematica de setJoy era correcta
// (abajo = [0,1]); el fallo era de entrega de eventos: move/up solo
// se escuchaban en el propio circulo y hacia abajo el arrastre sale
// del elemento enseguida (centro a 84px del borde inferior, borde
// del circulo a 18px), asi que si la captura de puntero fallaba o
// el primer move ya caia fuera, el vector nunca se fijaba. Ahora
// move/up/cancel se escuchan en window (raton y toque), la captura
// va protegida y perderla limpia el vector.
joystick.addEventListener("pointerdown", e => {
  e.preventDefault(); e.stopPropagation();
  joyPointer = e.pointerId;
  try{ joystick.setPointerCapture(e.pointerId); }catch(err){}
  setJoy(e);
});
addEventListener("pointermove", e => {
  if(joyPointer !== null && e.pointerId === joyPointer) setJoy(e);
});
for(const ev of ["pointerup","pointercancel"]){
  addEventListener(ev, e => {
    if(e.pointerId !== joyPointer) return;
    joyPointer = null; joyVector = null;
    joyKnob.style.transform = "translate(-50%,-50%)";
  });
}
joystick.addEventListener("lostpointercapture", () => {
  joyPointer = null; joyVector = null;
  joyKnob.style.transform = "translate(-50%,-50%)";
});
const zodPrevInputVector = inputVector;
inputVector = function(){
  if(joyVector) return joyVector;
  const v = zodPrevInputVector();
  return v ? [v[0], v[1], 1] : null;
};
// Bucle con magnitud del joystick y velocidad un poco más viva.
loop = function(now){
  const dt = Math.min(40, now - last); last = now;
  if(!state.inBattle && !loading && MAPS[state.w.map] && !sheet.open){
    const w = state.w, m = MAPS[w.map];
    let dx = 0, dy = 0, mag = 1;
    const iv = inputVector();
    if(iv){ [dx, dy, mag] = iv; dir = [dx, dy]; }
    else if(target){
      dx = target.x - w.x; dy = target.y - w.y;
      const d = Math.hypot(dx, dy);
      if(d < 7){ dx = dy = 0; target = null; dir = null; }
      else if(Math.abs(dx) >= Math.abs(dy)){ dx = Math.sign(dx); dy = 0; dir = [dx, dy]; } // v136: 4 direcciones
      else { dy = Math.sign(dy); dx = 0; dir = [dx, dy]; }
    } else dir = null;
    if(Math.abs(dx) > .45) face = dx < 0 ? -1 : 1; // histéresis: giro estable en diagonal
    if(dx || dy){
      const s = dt * (running ? .30 : .19) * (mag || 1);
      if(tryMove(m, w, dx, dy, s)){
        walked += s;
        trail.push({x:w.x, y:w.y});
        if(trail.length > 16) trail.shift();
        tickEncounters();
        if(now - saved > 1000){ saved = now; saveQuiet(); }
      } else if(target && !iv){
        const near = nearestPathPoint(m, w.x, w.y);
        if(!near || Math.hypot(target.x - w.x, target.y - w.y) < m.r) target = null;
      }
    }
    draw();
  }
  joystick.style.display = state.inBattle ? "none" : "block";
  updateHint();
  requestAnimationFrame(loop);
};
// Indicadores de salida/objetivo fuera de vista y marcas zodiacales ordenadas.
// v132: hueco para el indicador de borde. Prueba candidatos cerca del
// borde (subir/bajar y apartarse hacia el centro) y exige: entero en
// pantalla, fuera del HUD, sin pisar etiqueta ni sprite, sin caer
// sobre tejado/copa (incluido el alero al norte del tejado) y fuera
// de la zona de los botones A/B (abajo a la derecha, en píxeles CSS
// reales). Si ninguno vale devuelve null y el indicador se omite ese
// frame en vez de pintarse sobre un tejado o junto al botón A
// («Bosque de Jade» sobre la casa sureste, playtest v131).
function edgeLabelSpot(m, ox, oy, sx, sy, half, k){
  const wantY = Math.max(98 * k, Math.min(cv.height - 78 * k, sy + 20 * k));
  const rect = cv.getBoundingClientRect ? cv.getBoundingClientRect() : null;
  const abX = rect && rect.width ? cv.width - 176 * cv.width / rect.width
    : cv.width - 150 * k;
  const abY = rect && rect.height ? cv.height - 142 * cv.height / rect.height
    : cv.height - 112 * k;
  const overTall = (cx2, cy2) => {
    if (!m.tileGrid) return false;
    for (let a = -1; a <= 1; a += .5) for (let b = -1; b <= 1; b++) {
      const wx = ox + (cx2 + a * half) / k, wy = oy + (cy2 + b * 21 * k) / k;
      for (const dy of [0, 42]) {
        const i = Math.floor(wx / 48), j = Math.floor((wy + dy) / 48);
        if (i < 0 || j < 0 || i >= 28 || j >= 16) continue;
        const ch = m.tileGrid[j][i];
        if ("RCHTN".includes(ch)) return true; // dy=42: alero/copa al sur
      }
    }
    return false;
  };
  const baseX = Math.max(half + 3 * k, Math.min(cv.width - half - 3 * k, sx));
  const baseY = Math.max(85 * k, Math.min(cv.height - 112 * k, wantY - 13 * k));
  const toward = sx > cv.width / 2 ? -1 : 1;
  const cands = [];
  for (let up = 0; up <= 9; up++) for (let side = 0; side <= 5; side++)
    cands.push([side * 44 * k, -up * 26 * k, up * 26 + side * 52]);
  for (let down = 1; down <= 5; down++) for (let side = 0; side <= 5; side++)
    cands.push([side * 44 * k, down * 26 * k, down * 26 + side * 52 + 8]);
  cands.sort((a, b) => a[2] - b[2]);
  for (const [dxc, dyc] of cands) {
    const cx2 = baseX + toward * dxc, cy2 = baseY + dyc;
    if (cx2 - half < 2 * k || cx2 + half > cv.width - 2 * k) continue;
    if (cy2 < 85 * k || cy2 > cv.height - 112 * k) continue;
    if (cx2 + half > abX && cy2 + 21 * k > abY) continue; // botones A/B
    if (!labelFree(cx2, cy2, half, 21 * k, k)) continue;
    if (labelHitsSprite(cx2, cy2, half, 21 * k, k)) continue;
    if (overTall(cx2, cy2)) continue;
    labelBoxes.push([cx2, cy2, half, 21 * k]);
    return [cx2, cy2];
  }
  return null;
}
const zodPrevDraw = draw;
draw = function(){
  const hidden = [];
  for(const b of zodiacBosses()){
    if(state.w.map === "zodiaco" && !state.bossesDone[b.id] && zodiacDone() < b.order){
      hidden.push(b); b.zone = "__zodiaco_oculto";
    }
  }
  zodPrevDraw();
  for(const b of hidden) b.zone = "zodiaco";
  const w = state.w, m = MAPS[w.map];
  if(!m) return;
  const c = cv.getContext("2d"), k = cv.width / vw;
  const ox = Math.max(0, Math.min(1344 - vw, w.x - vw / 2));
  const oy = Math.max(0, Math.min(756 - vh, w.y - vh / 2));
  const points = (m.exits || []).map(e => ({x:e.x, y:e.y, label:NAMES_M[e.to]}));
  if(w.map === "zodiaco"){
    const next = zodiacBosses().find(b => !state.bossesDone[b.id]);
    if(next) points.push({x:next.x, y:next.y, label:next.name.split(",")[0]});
    else if(!state.zodiac.weapons) points.push({x:1230, y:300, label:"Armas"});
  }
  c.textAlign = "center"; c.textBaseline = "middle";
  const seenEdge = new Set();
  for(const p of points){
    if(seenEdge.has(p.label)) continue; // v123: un destino, un indicador
    seenEdge.add(p.label);
    const sx = (p.x - ox) * k, sy = (p.y - oy) * k;
    // Si la salida ya se ve (su cartel con caja de ui.js está en pantalla),
    // no duplicar el nombre con el indicador de borde: se solapaban.
    // v123: mismo criterio en coordenadas del mundo que ui.js (con el
    // lienzo capado, cv.width !== vw*k y salían dos carteles iguales,
    // p. ej. «Bosque de Ceniza · Sur») y respeto al registro de carteles.
    if(typeof signLabels !== "undefined" && signLabels.has(p.label)) continue;
    if(p.x - ox >= -50 && p.x - ox <= vw + 50
       && p.y - oy >= -50 && p.y - oy <= vh + 50) continue;
    // La etiqueta entera dentro de pantalla y sin pisar carteles ni
    // nombres (registro compartido de ui.js, v95). La flecha va sobre ella
    // y se reserva junto con el nombre en una sola caja (v96): antes solo
    // se reservaba el nombre y el triángulo amarillo tapaba parte del
    // nombre de vecinos como Guardia del clan o Mendiga sabia.
    labelFont(c, p.label, 13, k);
    const half = Math.max(c.measureText(p.label).width / 2 + 6 * k, 16 * k);
    const placedEdge = edgeLabelSpot(m, ox, oy, sx, sy, half, k);
    if (!placedEdge) continue; // sin hueco fuera de tejados/A: se omite
    const [cx, mid] = placedEdge;
    const ly = mid + 13 * k;
    const cy = ly - 20 * k;
    const angle = Math.atan2(sy - cy, sx - cx);
    c.save();
    c.translate(cx, cy); c.rotate(angle);
    c.fillStyle = "#ffe08a"; c.shadowColor = "#000"; c.shadowBlur = 6;
    c.beginPath(); c.moveTo(14 * k, 0); c.lineTo(-8 * k, -8 * k); c.lineTo(-8 * k, 8 * k);
    c.closePath(); c.fill();
    c.restore();
    c.fillStyle = "#fff"; c.shadowColor = "#000"; c.shadowBlur = 6;
    c.fillText(p.label, cx, ly);
    c.shadowBlur = 0;
  }
};
drawMap = draw;
// Render de batalla: sprite grande, nítido, sin deformar y con suelo.
const zodPrevRender = render;
render = function(){
  zodPrevRender();
  const img = document.querySelector("#foeIcon img");
  if(img && state.enemy){
    img.classList.toggle("boss-sprite", !!state.enemy.boss);
    img.style.imageRendering = "pixelated";
    img.style.objectFit = "contain";
    if(state.enemy.boss || state.enemy.bossKind === "zodiaco") img.style.filter = "";
    else if(state.enemy.hue !== undefined)
      img.style.filter = `hue-rotate(${state.enemy.hue}deg) saturate(1.25) drop-shadow(0 10px 10px #000a)`;
  }
  const t = activeTemporary();
  const ally = $("ally");
  if(ally && state.inBattle && t){
    const imgT = temporaryImg(t);
    ally.innerHTML = (imgT ? `<img src="${imgT}" alt="">` : `<span>☽</span>`)
      + `<b>Azure + ${escapeHtml(t.name)}</b>`;
  }
  joystick.style.display = state.inBattle ? "none" : "block";
};

// ---------- Interfaz JRPG clásica: diseño original del género ----------
// Solo convenciones genéricas de JRPG (ventanas azules, cursor, cajas de
// estado, ATB, comandos): ningún asset, texto, nombre, música ni arte de
// terceros. Diseño propio de NÉMESIS, legible de un vistazo en vertical.
const zodUiStyle = document.createElement("style");
zodUiStyle.textContent = `
#sheet,#menuBtn,#objectiveHud,#interactHint,.battle,#partyBox{
 font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
#sheet h2,#sheet h3,.battle .section-heading h2{
 font-family:Georgia,"Times New Roman",serif;letter-spacing:.06em}
#sheet,.battle,#partyBox{
 background:linear-gradient(180deg,#2e46b8 0%,#182a7d 52%,#0b174f 100%)!important;
 border:3px solid #f2f2ff!important;outline:2px solid #7d86c9;outline-offset:-7px;
 border-radius:10px;box-shadow:inset 0 0 0 2px #0a123f,0 10px 34px #000c;
 color:#fff;text-shadow:1px 2px 0 #000}
#sheet .box{background:linear-gradient(180deg,#263d9e,#101f63)!important;
 border:2px solid #e6e8ff!important;outline:1px solid #7d86c9;outline-offset:-5px;
 border-radius:8px;padding:10px}
#sheet button,.battle .menu button{position:relative;text-align:left;
 padding:11px 10px 11px 30px!important;border-radius:7px}
#sheet button:hover,#sheet button:focus,.battle .menu button:hover,.battle .menu button:focus{
 background:#ffffff26!important;outline:2px solid #ffe08a;outline-offset:-2px}
#sheet button:hover::before,#sheet button:focus::before,
.battle .menu button:hover::before,.battle .menu button:focus::before{
 content:"▶";position:absolute;left:7px;color:#ffe08a;font-weight:900}
.battle{display:flex;flex-direction:column;gap:8px}
.battle .section-heading{order:1}.battle .stage{order:2}
.battle #partyBox{order:3}.battle .menu{order:4}.battle .combat-log{order:5}
.battle .stage{display:flex;flex-direction:row;justify-content:space-between;
 align-items:flex-end;gap:10px}
.battle .party{display:grid;gap:6px;justify-items:center;min-width:96px}
.battle .menu{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0;
 padding:8px;background:linear-gradient(180deg,#263d9e,#101f63);
 border:2px solid #e6e8ff;outline:1px solid #7d86c9;outline-offset:-5px;border-radius:8px}
.battle .menu button{background:transparent!important;border:0!important;
 border-bottom:1px solid #ffffff30!important;color:#fff;font-weight:700}
#partyBox{gap:6px;padding:9px}
#partyBox .prow{grid-template-columns:82px 1fr 58px;font-weight:700}
#partyBox .bar{height:10px;border:1px solid #0009;border-radius:3px;background:#101838}
#partyBox .atb{height:7px;margin-top:3px}
#partyBox .atb i{background:linear-gradient(90deg,#ffb52e,#fff3a6)}
.ff6-layout{display:grid;grid-template-columns:1.35fr .85fr;gap:8px;align-items:start}
.ff6-layout .cmds{display:grid;grid-template-columns:1fr!important}
.ff6-layout .card{margin-bottom:8px}
@media(max-width:430px){.ff6-layout{grid-template-columns:1.25fr .9fr;gap:6px}
 #partyBox .prow{grid-template-columns:70px 1fr 50px;font-size:13px}}
`;
document.body.append(zodUiStyle);
// Ventana de comandos clásica con nombres claros.
const zodPrevMenu = menu;
menu = function(){
  zodPrevMenu();
  for(const b of $("menu").children){
    if(b.textContent.startsWith("● Habilidad")) b.textContent = "● Habilidades · Gula";
    else if(b.textContent.startsWith("✚ Objeto")) b.textContent = "✚ Objetos";
    else if(b.textContent.startsWith("⚔ Atacar")) b.textContent = "⚔ Atacar";
    else if(b.textContent.startsWith("↩ Huir")) b.textContent = "↩ Huir";
  }
};
// Menú principal: grupo a la izquierda, opciones a la derecha.
const zodPrevMenu2 = menu2.onclick;
menu2.onclick = function(){
  zodPrevMenu2();
  const nodes = [...sheet.children];
  const head = nodes.find(n => n.className && n.className.includes("head"));
  const close = nodes.find(n => n.dataset && n.dataset.x === "close");
  const cards = nodes.filter(n => n.className && n.className.includes("card"));
  const rest = nodes.filter(n => n !== head && n !== close && !cards.includes(n));
  if(!cards.length || !rest.length) return;
  const layout = document.createElement("div");
  layout.className = "ff6-layout";
  const left = document.createElement("div");
  const right = document.createElement("div");
  left.append(...cards);
  right.append(...rest);
  layout.append(left, right);
  sheet.append(layout);
  if(close) sheet.append(close);
};

syncTemporaries(false);
draw();
render();
updateHint(true);
