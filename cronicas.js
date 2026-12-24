// Crónicas de Chronos: misiones, combate con estados, vínculo con Azure y ajustes.
// Capa de Snow sobre las de Claude: se carga la última y parchea guardando lo anterior.

// ---------- Estado nuevo (con valores por defecto para partidas antiguas) ----------
const questWasNew = !state.quest;
state.quest = state.quest || {step:0, mark:0, talked:!!state.fenrirDown, fragments:[], done:{},
  legacy:!!(state.kills || state.fenrirDown)};
state.quest.fragments = state.quest.fragments || [];
state.quest.done = state.quest.done || {};
state.visited = state.visited || {};
state.visited.forest = 1;
if(state.w && state.w.map) state.visited[state.w.map] = 1;
if(state.fenrirDown){ state.visited.arena = 1; state.quest.talked = true; }
state.bond = Math.min(100, state.bond || 0);
state.skillFx = state.skillFx || {};
state.status = state.status || {};
state.enemyStatus = state.enemyStatus || {};
state.settings = state.settings || {vibrate:true};
if(state.settings.vibrate === undefined) state.settings.vibrate = true;
state.level = Math.min(99, state.level || 1);
state.azureLevel = Math.min(99, state.azureLevel || 1);

// ---------- Efectos de habilidad según la criatura ----------
const FX_LABEL = {veneno:"Veneno", fuego:"Fuego", hielo:"Hielo", drenaje:"Drenaje", luna:"Luna"};
function fxFor(name, skill){
  const t = ((name||"") + " " + (skill||"")).toLowerCase();
  if(/fenrir|aullido|luna|lobo/.test(t)) return "luna";
  if(/hidra|basilisco|escorp|anfisbena|cocatriz|veneno|araña|mantícora|quimera/.test(t)) return "veneno";
  if(/hielo|helado|kirin|sleipnir|ajolote|kraken|caribdis|kujira/.test(t)) return "hielo";
  if(/fuego|ígneo|fénix|dragón|roc|behemoth|gárgola|troll/.test(t)) return "fuego";
  if(/espectro|pesadilla|cthulhu|gashadokuro|sombra|lamento|ammit|barghest|wendigo/.test(t)) return "drenaje";
  const all = ["veneno","fuego","hielo","drenaje"];
  let h = 0; for(const c of t) h = (h*31 + c.charCodeAt(0)) >>> 0;
  return all[h % all.length];
}
for(const s of state.skills || []) if(!state.skillFx[s]) state.skillFx[s] = fxFor(s.replace(/^Furia de /,""), s);
const bondLevel = () => Math.floor(state.bond / 20);
const hasFragment = n => state.quest.fragments.includes(n);
function addBond(n, why){
  const before = bondLevel();
  state.bond = Math.min(100, state.bond + n);
  if(bondLevel() > before) log(`El vínculo con Azure crece (nivel ${bondLevel()}). ${why||""}`.trim(), "VÍNCULO");
}
function vibrate(){ if(state.settings.vibrate && navigator.vibrate) navigator.vibrate(60); }

// ---------- Misiones: fragmentos de Chronos ----------
const QUESTS = [
 {id:"mentor", title:"La voz del mentor",
  desc:"Viaja a Puerto Lunaria (al oeste del bosque) y escucha al Anciano Oren o al Anciano mentor.",
  azure:"«Ese anciano huele a luna vieja. Escúchalo.»",
  check:() => state.quest.talked,
  reward:() => { state.gold += 30; state.items.potion++; return "+30 de oro y 1 poción"; }},
 {id:"almas", title:"Almas del bosque",
  desc:"Derrota 3 criaturas para que Gula despierte del todo.",
  progress:() => Math.min(3, state.kills - state.quest.mark) + " / 3 criaturas",
  azure:"«Gula tiene hambre. Yo también.»",
  check:() => state.kills - state.quest.mark >= 3,
  reward:() => { state.gold += 40; state.items.ether++; return "+40 de oro y 1 éter"; }},
 {id:"fenrir", title:"El santuario del norte",
  desc:"Entra en el santuario al norte del Bosque de Ceniza, derrota a Fenrir Ancestral y devora el primer fragmento de Chronos.",
  azure:"«El lobo dorado nos espera. No pienso dejarte solo con él.»",
  check:() => state.fenrirDown || hasFragment(1),
  reward:() => { if(!hasFragment(1)) state.quest.fragments.push(1); state.gold += 150; state.items.elixir++;
    return "Fragmento de Chronos I, Aullido: Gula hace +25% de daño. +150 de oro y 1 elixir"; }},
 {id:"ruinas", title:"Ruinas que recuerdan",
  desc:"Explora las Ruinas Verdes (al este del bosque) y llega a la Ciudadela.",
  progress:() => (state.visited.ruins ? "Ruinas ✓" : "Ruinas …") + " · " + (state.visited.city ? "Ciudadela ✓" : "Ciudadela …"),
  azure:"«Estas piedras recuerdan algo. Yo también, pero no sé qué.»",
  check:() => state.visited.ruins && state.visited.city,
  reward:() => { state.gold += 80; state.items.potion += 2; return "+80 de oro y 2 pociones"; }},
 {id:"continente", title:"Arena, mina y hielo",
  desc:"Recorre el Desierto Rojo, la Aldea Minera y la Gruta de Hielo, y derrota 5 criaturas en el camino.",
  progress:() => ["desert","mines","ice"].map(k => NAMES_M[k] + (state.visited[k] ? " ✓" : " …")).join(" · ")
    + " · " + Math.min(5, state.kills - state.quest.mark) + " / 5 criaturas",
  azure:"«El fragmento canta más fuerte cuando nos alejamos. Sigamos.»",
  check:() => state.visited.desert && state.visited.mines && state.visited.ice && state.kills - state.quest.mark >= 5,
  reward:() => { state.gold += 120; state.items.ether += 2; return "+120 de oro y 2 éteres"; }},
 {id:"hidra", title:"La hidra de Chronos",
  desc:"Vuelve a las Ruinas Verdes: una hidra guarda el segundo fragmento. Derrótala y devóralo.",
  azure:"«Nueve cabezas y un solo corazón. Apunta al corazón.»",
  check:() => hasFragment(2),
  reward:() => { state.gold += 200; state.items.elixir++;
    return "Fragmento de Chronos II, Sangre: tus estados duran +1 turno y Azure cura más. +200 de oro y 1 elixir"; }},
 {id:"cronica", title:"Crónica abierta",
  desc:"Visita el Castillo y derrota 8 criaturas más. Aethelia aún guarda fragmentos…",
  progress:() => (state.visited.castle ? "Castillo ✓" : "Castillo …") + " · "
    + Math.min(8, state.kills - state.quest.mark) + " / 8 criaturas",
  azure:"«Donde vayas, voy. Eso no ha cambiado.»",
  check:() => state.visited.castle && state.kills - state.quest.mark >= 8,
  reward:() => { state.gold += 250; state.items.elixir += 2; addBond(10);
    return "+250 de oro, 2 elixires y vínculo con Azure. Continuará…"; }},
];
let questChecking = false;
function currentQuest(){ return QUESTS[state.quest.step] || null; }
function checkQuest(){
  if(questChecking) return;
  questChecking = true;
  const legacySweep = !!state.quest.legacy;
  try{
    let q;
    while((q = currentQuest()) && q.check()){
      state.quest.done[q.id] = 1;
      const prize = q.reward();
      log(`Misión completada: ${q.title}. ${prize}.`, "MISIÓN");
      toast("☽ Misión completada: " + q.title);
      state.quest.step++;
      if(!legacySweep) state.quest.mark = state.kills;
      const next = currentQuest();
      if(next){ log(`Nueva misión: ${next.title}. ${next.azure}`, "MISIÓN"); }
      else log("Has completado las crónicas de esta actualización. Azure se tumba a tu lado, tranquila por primera vez.", "MISIÓN");
      addBond(3);
      levelCheck();
    }
  } finally { questChecking = false; delete state.quest.legacy; }
  updateObjective();
  saveQuiet();
}
function objectiveText(){
  const q = currentQuest();
  if(!q) return "☽ Crónicas completadas · Fragmentos de Chronos: " + state.quest.fragments.length;
  return "☽ " + q.title + (q.progress ? " · " + q.progress() : "");
}
// Objetivo visible sin tapar el mapa: píldora pequeña arriba a la izquierda.
const objectiveHud = document.createElement("div");
objectiveHud.id = "objectiveHud";
objectiveHud.style.cssText = "position:fixed;z-index:6;left:12px;top:calc(12px + env(safe-area-inset-top));max-width:58vw;padding:8px 11px;color:#fff;background:linear-gradient(#2a3a9ccc,#0c1248cc);border:2px solid #b8bcd8;border-radius:10px;font-size:12px;line-height:1.35;pointer-events:none;text-shadow:1px 1px 0 #000";
document.body.append(objectiveHud);
function updateObjective(){ objectiveHud.textContent = objectiveText(); }
function openJournal(){
  const rows = QUESTS.map((q,i) => {
    const st = state.quest.done[q.id] ? "✓" : i === state.quest.step ? "☞" : "·";
    const detail = i <= state.quest.step ? `<br><small>${escapeHtml(q.desc)}${q.progress && i === state.quest.step ? "<br>" + escapeHtml(q.progress()) : ""}</small>` : "";
    return `<p>${st} <b>${escapeHtml(q.title)}</b>${detail}</p>`;
  }).join("");
  const inRuins = state.w && state.w.map === "ruins" && currentQuest() && currentQuest().id === "hidra" && !state.inBattle;
  panel(`<div class="box"><h2>Diario de crónicas</h2>
    <p>Fragmentos de Chronos: ${state.quest.fragments.length} · Vínculo con Azure: ${state.bond} (nivel ${bondLevel()})</p>
    ${rows}</div>` + (inRuins ? btn("hydra","⚔ Buscar a la hidra") : "") + btn("m","◀ Menú"),
    {m:() => menu2.onclick(), hydra:() => { sheet.close(); startHydra(); }});
}
function startHydra(){
  if(state.inBattle) return;
  const img = sprite(NAMES.indexOf("Hidra"), 1);
  const hp = 320 + state.level * 18;
  state.enemy = {name:"Hidra de Chronos", icon:img ? "" : "🐍", img, hp, maxHp:hp,
    attack:17 + state.level, skill:"Veneno de las nueve cabezas", boss:true, chronosBoss:true};
  state.inBattle = true; state.enemyStatus = {}; enemyTurns = 0;
  log("La hidra surge entre las ruinas. Un fragmento de Chronos late en su corazón.", "MISIÓN");
  screen(); finish(); $("turn").scrollIntoView({block:"start"});
}

// ---------- Combate: estados, habilidades enemigas, Gula con efecto, vínculo ----------
let enemyTurns = 0;
const cronHit = hit;
hit = function(d, s){
  const e = state.enemy, wasAlive = e && e.hp > 0;
  const snap = wasAlive ? {name:e.name, boss:e.boss, chronosBoss:e.chronosBoss, fenrirDown:state.fenrirDown} : null;
  if(hasFragment(1) && s && s.startsWith("Gula")) d = Math.round(d * 1.25);
  cronHit(d, s);
  if(snap && !state.enemy.hp){
    if(snap.chronosBoss){
      state.fenrirDown = snap.fenrirDown;
      if(!hasFragment(2)) state.quest.fragments.push(2);
      log("Gula devora el segundo fragmento de Chronos. Sabe a veneno y a tiempo.", "GULA");
    }
    addBond(2);
    checkQuest();
  }
};
const cronGula = gula;
gula = function(){
  const e = state.enemy, skill = e && e.skill, fx = fxFor(e && e.name, skill);
  cronGula();
  if(skill && state.skills.includes(skill) && state.skillFx[skill] !== fx){
    state.skillFx[skill] = fx;
    log(`«${skill}» es de tipo ${FX_LABEL[fx]}: al usarla aplicará su efecto.`, "GULA");
  }
};
function applySkillFx(skill){
  const fx = state.skillFx[skill] || fxFor(skill.replace(/^Furia de /,""), skill);
  const before = state.enemy.hp;
  hit(30 + state.level * 3, skill);
  const dealt = before - state.enemy.hp;
  const extra = hasFragment(2) ? 1 : 0;
  if(state.enemy.hp > 0){
    if(fx === "veneno"){ state.enemyStatus.poison = 3 + extra; log(`${state.enemy.name} queda envenenado.`, "ESTADO"); }
    else if(fx === "fuego"){ state.enemyStatus.burn = 2 + extra; log(`${state.enemy.name} arde.`, "ESTADO"); }
    else if(fx === "hielo"){ state.enemyStatus.chill = 2 + extra; log(`${state.enemy.name} se congela y se mueve torpe.`, "ESTADO"); }
    else if(fx === "drenaje" && dealt > 0){ const heal = Math.round(dealt / 2);
      state.hp = Math.min(state.maxHp, state.hp + heal); log(`Drenas ${heal} PV de ${state.enemy.name}.`, "ESTADO"); }
    else if(fx === "luna"){ state.essence = Math.min(maxMp(), state.essence + 15); addBond(1);
      log("El aullido lunar te devuelve 15 MP. Azure responde desde lejos.", "ESTADO"); }
  }
}
// Las habilidades aprendidas aplican su efecto (se reescribe su botón en el menú).
const cronMenu = menu;
menu = function(){
  cronMenu();
  if(view !== "skill" || !state.hp || !state.enemy.hp) return;
  const buttons = $("menu").children;
  state.skills.forEach((s, i) => {
    const b = buttons[i + 1];
    if(!b) return;
    const fx = state.skillFx[s] || fxFor(s.replace(/^Furia de /,""), s);
    b.textContent = `${s} · ${FX_LABEL[fx]} (10)`;
    b.onclick = () => act(() => { state.essence -= 10; applySkillFx(s); });
  });
};
const cronAzureTurn = azureTurn;
azureTurn = function(){
  if(state.azureChill && state.enemy.hp && state.azureHp){
    state.azureChill = false;
    log("Azure sacude el hielo de su pelaje y pierde su turno.", "AZURE");
    return;
  }
  const hpBefore = state.hp;
  cronAzureTurn();
  if(state.hp > hpBefore){
    addBond(1);
    const bonus = bondLevel() * 2 + (hasFragment(2) ? 10 : 0);
    if(bonus && state.hp < state.maxHp){
      state.hp = Math.min(state.maxHp, state.hp + bonus);
      log(`El vínculo refuerza su curación: +${bonus} PV.`, "VÍNCULO");
    }
  } else if(state.enemy.hp > 0 && bondLevel() > 0 && state.azureHp){
    hit(bondLevel(), "Azure (vínculo)");
  }
  state.azureLevel = Math.min(99, state.azureLevel);
};
enemyTurn = function(){
  const e = state.enemy;
  if(!e.hp) return;
  // Estados sobre el jugador al empezar el turno enemigo.
  for(const [key, label] of [["poison","El veneno"], ["burn","Las llamas"]]){
    if(state.status[key] > 0 && state.hp > 0){
      state.status[key]--;
      const d = Math.max(1, Math.round(state.maxHp * (key === "poison" ? .04 : .05)));
      state.hp = Math.max(0, state.hp - d); flash("hero"); vibrate();
      log(`${label} te hiere: ${d}.`, "ESTADO");
    }
  }
  if(!state.hp) return;
  // Estados sobre el enemigo.
  for(const [key, label] of [["poison","El veneno"], ["burn","Las llamas"]]){
    if(state.enemyStatus[key] > 0 && e.hp > 0){
      state.enemyStatus[key]--;
      hit(Math.max(2, Math.round(e.maxHp * .04)), label + " de Gula");
    }
  }
  if(!e.hp) return;
  if(state.enemyStatus.chill > 0){
    state.enemyStatus.chill--;
    if(Math.random() < .4){ log(`${e.name} está congelado y pierde su turno.`, "ESTADO"); return; }
  }
  enemyTurns++;
  const useSkill = e.skill && (enemyTurns % 3 === 0 || (e.boss && e.hp < e.maxHp * .4 && enemyTurns % 2 === 0));
  const dodge = () => Math.random() < Math.min(.3, Math.max(0, (val("agi") - 8) * .015));
  if(useSkill){
    const fx = fxFor(e.name, e.skill);
    if(dodge()){ log(`Esquivas «${e.skill}».`, "AGILIDAD"); return; }
    if(fx === "hielo" && state.azureHp){
      const d = Math.max(1, Math.round(e.attack * .8));
      state.azureHp = Math.max(0, state.azureHp - d); state.azureChill = true; flash("ally");
      log(`${e.name} usa «${e.skill}»: hiere a Azure ${d} y la congela.`, "HABILIDAD");
      return;
    }
    let d = Math.max(1, Math.round(e.attack * (fx === "fuego" ? 1.4 : fx === "luna" ? 1.2 : fx === "veneno" ? .6 : 1))
      - Math.floor((val("vit") - 8) * .4));
    state.hp = Math.max(0, state.hp - d); flash("hero"); vibrate();
    log(`${e.name} usa «${e.skill}»: te hiere ${d}.`, "HABILIDAD");
    if(fx === "veneno"){ state.status.poison = 3; log("Quedas envenenado.", "ESTADO"); }
    else if(fx === "fuego"){ state.status.burn = 2; log("Estás ardiendo.", "ESTADO"); }
    else if(fx === "drenaje" && e.hp > 0){ const heal = Math.round(d / 2);
      e.hp = Math.min(e.maxHp, e.hp + heal); log(`${e.name} drena tu esencia y recupera ${heal} PV.`, "HABILIDAD"); }
    else if(fx === "luna" && state.azureHp){ const d2 = Math.round(d / 2);
      state.azureHp = Math.max(0, state.azureHp - d2); flash("ally");
      log(`El aullido también alcanza a Azure: ${d2}.`, "HABILIDAD"); }
    return;
  }
  const ally = state.azureHp && Math.random() < .3;
  if(!ally && dodge()){ log("Esquivas el ataque.", "AGILIDAD"); return; }
  const d = Math.max(1, e.attack - (ally ? 0 : Math.floor((val("vit") - 8) * .4)));
  if(ally){ state.azureHp = Math.max(0, state.azureHp - d); flash("ally"); }
  else { state.hp = Math.max(0, state.hp - d); flash("hero"); vibrate(); }
  log(`${e.name} hiere a ${ally ? "Azure" : "Jesús Gabriel"}: ${d}.`, "DAÑO");
};
const cronFight = fight;
fight = function(boss){ enemyTurns = 0; state.enemyStatus = {}; cronFight(boss); };
const cronLeave = leave;
leave = function(){ state.status = {}; state.enemyStatus = {}; state.azureChill = false; cronLeave(); checkQuest(); };
const cronLevelCheck = levelCheck;
levelCheck = function(){
  if(state.level >= 99){ state.level = 99; state.xp = Math.min(state.xp, state.xpNext - 1); return; }
  cronLevelCheck();
  if(state.level > 99) state.level = 99;
};

// ---------- Viajes, visitas y conversaciones ----------
const cronTravel = travel;
travel = function(to, name){
  state.visited[to.map] = 1;
  cronTravel(to, name);
  setTimeout(() => {
    checkQuest();
    if(to.map === "ruins" && currentQuest() && currentQuest().id === "hidra" && !state.inBattle)
      toast("☽ Algo se mueve entre las ruinas… busca a la hidra en tu diario.");
  }, 1350);
};
const cronPanel = panel;
panel = function(html, acts){
  cronPanel(html, acts);
  if(/Anciano (Oren|mentor)/.test(html) && !state.quest.talked){
    state.quest.talked = true;
    setTimeout(checkQuest, 60);
  }
};
const cronToast = toast;
toast = function(msg){ cronToast(msg); };

// ---------- Estado: vínculo y fragmentos visibles ----------
const cronOpenStatus = openStatus;
openStatus = function(){
  cronOpenStatus();
  const div = document.createElement("div");
  const st = [["poison","Envenenado"],["burn","Ardiendo"]].filter(([k]) => state.status[k] > 0)
    .map(([k,n]) => n + " (" + state.status[k] + ")").join(", ");
  div.innerHTML = `<h3>Vínculo con Azure</h3><p>${state.bond} / 100 · nivel ${bondLevel()}`
    + `${bondLevel() ? " · su curación y ataque ganan fuerza" : ""}</p>`
    + `<h3>Fragmentos de Chronos</h3><p>${state.quest.fragments.length
      ? state.quest.fragments.map(n => n === 1 ? "I · Aullido (Gula +25%)" : "II · Sangre (estados +1 turno)").join("<br>")
      : "Ninguno todavía. Fenrir guarda el primero."}</p>`
    + (st ? `<p>Estado: ${st}</p>` : "");
  sheet.append(div);
};

// ---------- Ajustes: exportar / importar / vibración / borrar ----------
function exportCode(){
  return "NEMESIS1." + btoa(unescape(encodeURIComponent(JSON.stringify(state))));
}
function parseSaveCode(code){
  const raw = String(code || "").trim().replace(/^NEMESIS1\./, "");
  const data = JSON.parse(decodeURIComponent(escape(atob(raw))));
  if(!data || typeof data !== "object" || typeof data.level !== "number"
     || typeof data.hp !== "number" || !data.enemy || typeof data.enemy !== "object")
    throw new Error("código no válido");
  return data;
}
let pendingImport = null;
function openSettings(){
  panel(`<div class="box"><h2>Ajustes</h2>
    <p>Vibración al recibir daño: <b>${state.settings.vibrate ? "activada" : "desactivada"}</b></p>
    ${btn("vib", state.settings.vibrate ? "Desactivar vibración" : "Activar vibración")}
    <h3>Exportar partida</h3><p>Copia este código y guárdalo donde quieras.</p>
    <textarea id="exportCode" readonly rows="4" style="width:100%">${exportCode()}</textarea>
    ${btn("copy","Copiar código")}
    <h3>Importar partida</h3><p>Pega un código exportado. Sustituirá tu partida actual.</p>
    <textarea id="importCode" rows="4" style="width:100%" placeholder="NEMESIS1.…"></textarea>
    ${btn("imp","Importar…")}
    <h3>Borrar partida</h3><p>Empieza de cero. No se puede deshacer.</p>
    ${btn("del","Borrar partida…")}
    </div>` + btn("m","◀ Menú"),
  {m:() => menu2.onclick(),
   vib:() => { state.settings.vibrate = !state.settings.vibrate; saveQuiet(); openSettings(); },
   copy:() => { const el = $("exportCode"); el.select();
     if(navigator.clipboard) navigator.clipboard.writeText(el.value).catch(() => {});
     toast("Código de partida copiado."); },
   imp:() => { try{ pendingImport = parseSaveCode($("importCode").value); }
     catch(e){ toast("Ese código no es una partida válida."); return; }
     panel(`<div class="box"><h2>¿Importar partida?</h2>
       <p>Nivel ${pendingImport.level} · ${pendingImport.kills || 0} criaturas derrotadas.<br>
       Tu partida actual se sustituirá.</p></div>`
       + btn("yes","Sí, importar") + btn("no","Cancelar"),
       {yes:() => { localStorage.setItem("nemesis-save", JSON.stringify(pendingImport)); location.reload(); },
        no:() => openSettings()}); },
   del:() => panel(`<div class="box"><h2>¿Borrar tu partida?</h2>
       <p>Perderás nivel, almas, fragmentos y vínculo con Azure. No se puede deshacer.</p></div>`
       + btn("yes","Sí, borrar todo") + btn("no","Cancelar"),
       {yes:() => { localStorage.removeItem("nemesis-save"); location.reload(); },
        no:() => openSettings()})});
}

// ---------- Menú principal: misiones, ajustes y viaje solo a zonas visitadas ----------
menu2.onclick = () => {
  const t = state.time, clock = [t/3600, t/60%60, t%60]
    .map(n => String(Math.floor(n)).padStart(2,"0")).join(":");
  panel(`<div class="box head"><b>MENÚ PRINCIPAL</b><span>${NAMES_M[state.w.map]}</span></div>`
    + card(pic(0,state.heroForm), HERO, "Guerrero Sombrío", state.level,
        bar("HP",state.hp,state.maxHp,"hp") + bar("MP",state.essence,maxMp(),"mp") + bar("EXP",state.xp,state.xpNext,""))
    + card(azPic(), "AZURE", "Lobo Espiritual · vínculo " + bondLevel(), state.azureLevel,
        bar("HP",state.azureHp,state.azureMaxHp,"hp"))
    + `<div class="box"><p>☽ ${escapeHtml(objectiveText().replace(/^☽ /,""))}</p></div>`
    + `<div class="box cmds">${btn("i","☞ Objetos")}${btn("h","Habilidades")}${btn("e","Equipo")}${btn("s","Estado")}${btn("q","Misiones")}${btn("a","Almas")}${btn("p","Mapa")}${btn("j","Ajustes")}${btn("g","Guardar")}</div>`
    + `<div class="box foot2"><span>TIEMPO ${clock}</span><span>ORO ${state.gold} G</span></div>`,
    {i:openItems, s:openStatus, a:openBestiary, q:openJournal, j:openSettings,
     g:() => { save(); sheet.close(); },
     h:() => back("Habilidades", ["Gula · devora y aprende" + (hasFragment(1) ? " (+25% por el fragmento I)" : "")]
       .concat(state.skills.map(s => `${escapeHtml(s)} · ${FX_LABEL[state.skillFx[s] || fxFor(s,s)]}`)).join("<br>")),
     e:() => back("Equipo", `Arma: Katana espiritual +${state.weapon}<br>Fragmentos de Chronos: ${state.quest.fragments.length}`),
     p:() => {
       const zones = Object.keys(NAMES_M);
       panel(`<div class="box"><h2>Mapa del continente</h2>
         <p>Viaje rápido solo a lugares ya visitados.</p>`
         + zones.map(k => btn(k, state.visited[k] ? NAMES_M[k] : "??? · sin visitar", !state.visited[k])).join("")
         + `</div>` + btn("m","◀ Menú"),
         Object.assign({m:() => menu2.onclick()},
           Object.fromEntries(zones.filter(k => state.visited[k]).map(k => [k, () => {
             sheet.close();
             const q = k === "forest" ? [300,645] : k === "arena" ? [672,700]
               : WORLD[k][1][0].split(" ")[1].split(",").map(Number);
             travel({map:k, x:q[0], y:q[1]}, NAMES_M[k]);
           }]))));
     }});
};

// Objetivo y estados al repintar; reconocimiento de partidas antiguas al cargar.
const cronRender = render;
render = function(){
  cronRender();
  if(state.w && state.w.map) state.visited[state.w.map] = 1;
  const st = [["poison","☠"],["burn","🔥"]].filter(([k]) => state.status[k] > 0).map(([,i]) => i).join(" ");
  if(st && state.inBattle) $("turn").textContent += " " + st;
  updateObjective();
};
checkQuest();
render();
