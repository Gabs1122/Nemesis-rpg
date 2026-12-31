// Prólogo y nueva partida: empezar de cero con historia desde el primer minuto.
// Abrir el juego con ?nueva=1 borra la partida guardada en este dispositivo
// (solo a petición expresa del jugador) y arranca con el prólogo.
(function(){
  const params = new URLSearchParams(location.search);
  if(params.has("nueva")){
    // Borra solo la partida guardada en este dispositivo y fuerza a cargar
    // la versión actual del juego, no una copia antigua en caché.
    localStorage.removeItem("nemesis-save");
    params.delete("nueva");
    const clean = location.pathname + (params.toString() ? "?" + params : "");
    history.replaceState(null, "", clean);
    const reload = () => location.reload();
    const jobs = [];
    if("caches" in window) jobs.push(caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k)))));
    if("serviceWorker" in navigator) jobs.push(navigator.serviceWorker.getRegistrations()
      .then(regs => Promise.all(regs.map(r => r.unregister()))));
    Promise.allSettled(jobs).then(reload, reload);
    return;
  }
  // Pantalla inicial: el mapa manda. Los paneles antiguos de portada,
  // compañera e inventario quedan fuera de la vista principal para que
  // al abrir se vea el juego actual, no la primera versión.
  const style = document.createElement("style");
  style.textContent = `
    .hero-panel,.companion-card,.inventory-section{display:none!important}
    .topbar{padding:6px 12px}.topbar h1{font-size:20px;margin:0}
    #world{margin-top:4px}
    #map{width:100%;height:auto;max-height:72vh;object-fit:cover;border-radius:10px}
  `;
  document.head.append(style);
  if(!state.inBattle){
    const world = document.getElementById("world");
    if(world) setTimeout(() => world.scrollIntoView({block:"start"}), 50);
  }

  // Interfaz de movimiento inspirada en clásicos de acción RPG (diseño
  // propio): menú en anillo rápido estilo Mana, botones de acción en arco
  // estilo Zenonia y HUD limpio que se retira en combate.
  const css2 = document.createElement("style");
  css2.textContent = `
    #ringBtn{position:fixed;z-index:7;left:50%;transform:translateX(-50%);
      bottom:calc(18px + env(safe-area-inset-bottom));width:58px;height:58px;border-radius:50%;
      background:linear-gradient(180deg,#2b3fa8ee,#0b1448ee);border:3px solid #e6e6f5;
      color:#ffe08a;font-size:24px;box-shadow:0 4px 14px #000a}
    body.in-battle #ringBtn,body.in-battle #objectiveHud,body.in-battle #menuBtn{display:none!important}
    #sheet{scroll-behavior:auto}

    /* Dimensiones proporcionales a la pantalla, móvil o escritorio */
    html{font-size:clamp(14px,4vw,18px)}
    body{margin:0;overflow-x:hidden}
    #world{position:fixed;inset:0;width:100dvw;height:100dvh}
    #map{width:100%;height:100%;max-height:none;object-fit:cover;border-radius:0}
    .battle{position:fixed;inset:0;width:100dvw;height:100dvh;margin:0;padding:8px;
      display:flex;flex-direction:column;box-sizing:border-box;overflow:auto}
    .battle .stage{flex:1 1 auto;min-height:38dvh;width:100%;box-sizing:border-box}
    .fighter img{width:clamp(42px,12vw,64px)!important;height:auto!important;max-height:18dvh;object-fit:contain!important}
    .foe img{width:auto!important;height:min(46dvh,360px)!important;max-width:64vw!important;object-fit:contain!important}
    .menu button{min-height:clamp(46px,7dvh,60px);font-size:clamp(13px,3.8vw,16px)}
    #sheet{width:min(94dvw,560px);max-height:92dvh;box-sizing:border-box;font-size:clamp(14px,4vw,17px)}
    #sheet button{min-height:48px;font-size:clamp(14px,4vw,16px)}
    #btnA{width:clamp(68px,19vw,86px)!important;height:clamp(68px,19vw,86px)!important}
    #btnB{width:clamp(56px,16vw,70px)!important;height:clamp(56px,16vw,70px)!important}
    #objectiveHud{max-width:60dvw;font-size:clamp(12px,3.4vw,15px)}
    #menuBtn{font-size:clamp(13px,3.8vw,16px);padding:10px 14px}
    #ringBtn{width:clamp(52px,15vw,64px);height:clamp(52px,15vw,64px)}
    #partyBox{width:100%;box-sizing:border-box;font-size:clamp(12px,3.6vw,15px)}
    img{max-width:100%}

    /* Combate estilo clásico: enemigo grande a la izquierda, grupo en
       columna a la derecha, ventana inferior con filas y ATB */
    .battle .stage{flex-direction:row!important;align-items:flex-end!important;
      justify-content:space-between!important;padding:10px 14px 18px!important}
    .battle .foe{width:58%!important;align-self:flex-end}
    .battle .party{display:flex!important;flex-direction:column;gap:2px;
      align-items:center;justify-content:flex-end;min-width:64px}
    .battle .fighter img{width:clamp(38px,11vw,56px)!important}
    .battle #partyBox{background:linear-gradient(180deg,#1d2f7fee,#0a123fee);
      border:2px solid #e6e8ff;border-radius:8px}
    .battle #partyBox .prow{grid-template-columns:1fr auto auto!important;
      border-bottom:1px solid #ffffff26;padding:3px 2px}
    .battle .menu{grid-template-columns:1fr 1fr!important}
    #objectiveHud{transform:translateX(58px);max-width:52dvw}
    #ringBtn{left:38%}
  `;
  document.head.append(css2);
  const ring = document.createElement("button");
  ring.id = "ringBtn"; ring.textContent = "●"; ring.setAttribute("aria-label", "Menú rápido");
  ring.onclick = () => panel(`<h2>● Menú rápido</h2>`
    + btn("j","◆ Diario y misiones") + btn("i","● Objetos") + btn("s","▲ Estado")
    + btn("g","★ Grupo") + btn("m","▶ Mapa") + btn("a","◆ Ajustes"),
    {j:openJournal, i:openItems, s:openStatus, g:openParty, m:openMap, a:openSettings});
  document.body.append(ring);
  setInterval(() => document.body.classList.toggle("in-battle", !!state.inBattle), 300);
  // Los paneles siempre abren arriba del todo, sin heredar scroll anterior.
  const prevPanel = panel;
  panel = function(html, acts){ prevPanel(html, acts); sheet.scrollTop = 0; };
  // Registro de combate limpio en cada pelea nueva.
  const prevFight = fight;
  fight = function(boss){ const logEl = document.getElementById("log"); if(logEl) logEl.innerHTML = ""; prevFight(boss); };
  // Prólogo solo en partida recién empezada y una sola vez.
  if(state.prologoVisto || state.level > 1 || state.kills > 0) return;
  const pages = [
    ["★ NÉMESIS", "Hace eones, Chronos mantenía unidos el pasado, el presente y el futuro. Su corazón guardaba siete fragmentos, y cada fragmento sostenía una ley del tiempo."],
    ["El corazón roto", "El Vacío, el Rey del Último Instante, rompió ese corazón. Si nada cambia, dice, nada muere y nada sufre. Los fragmentos cayeron sobre Aethelia… y las criaturas empezaron a alterarse."],
    ["Nero, el Segador", "Tú eres Nero: guerrero sombrío, kitsune espiritual y, en tu verdadera naturaleza, nekomata de dos colas. Tu katana y tu guadaña son la misma arma ancestral. Y tu don, Gula, puede devorar lo que ningún ser debería soportar: almas, esencias… y fragmentos de Chronos."],
    ["Azure", "A tu lado camina Azure, loba espiritual de voluntad propia. No te sigue por obligación: te eligió. Su origen está ligado a los fragmentos, aunque aún no lo recuerda."],
    ["Bosque de Ceniza", "El anciano Oren te espera en Puerto Lunaria, al oeste. Escúchale, caza las criaturas alteradas del bosque y prepárate: en el santuario del norte, Fenrir custodia el primer fragmento. No es un monstruo. Es una prueba."],
  ];
  let page = 0;
  const show = () => {
    const [title, text] = pages[page];
    const last = page === pages.length - 1;
    panel(`<h2>${title}</h2><p>${text}</p><p><small>${page + 1} / ${pages.length}</small></p>`
      + btn("next", last ? "★ Empezar la aventura" : "Seguir ▶"),
      {next: () => {
        if(last){
          state.prologoVisto = 1;
          saveQuiet();
          sheet.close();
          toast("Objetivo: habla con el anciano Oren en Puerto Lunaria");
        } else { page++; show(); }
      }});
  };
  // Espera a que el resto de capas termine de cargar antes de abrir.
  setTimeout(show, 600);
})();

  // Azure y Nero siempre con sprite en batalla, aunque el arte cargue tarde.
  setInterval(() => {
    if(!state.inBattle || typeof pic !== "function") return;
    const hero = document.getElementById("hero"), ally = document.getElementById("ally");
    if(hero && !hero.querySelector("img") && pic(0, state.heroForm))
      hero.innerHTML = `<img src="${pic(0, state.heroForm)}" alt=""><b>Nero</b>`;
    if(ally && !ally.querySelector("img") && azPic())
      ally.innerHTML = `<img src="${azPic()}" alt=""><b>Azure</b>`;
  }, 600);

// Red de seguridad: posición válida, panel fantasma cerrado y mapa redibujado.
setInterval(() => {
  if(!state.w || !MAPS[state.w.map] || !isFinite(state.w.x) || !isFinite(state.w.y))
    state.w = {map:"forest", x:300, y:645};
  if(sheet.open && !sheet.innerHTML.trim()) sheet.close();
  if(!state.inBattle && typeof draw === "function") draw();
}, 900);

  // Enemigos de frente al grupo y sin caja negra: volteo horizontal y
  // fusión de luz que disuelve el fondo negro de la hoja de sprites.
  const foeStyle = document.createElement("style");
  foeStyle.textContent = `
    .foe img{transform:scaleX(-1)!important;animation:none!important;
      mix-blend-mode:screen;background:transparent!important}
    .fighter img{mix-blend-mode:normal!important;opacity:1!important;filter:drop-shadow(0 6px 6px #000c)}
  `;
  document.head.append(foeStyle);

  const foeStyle2 = document.createElement("style");
  foeStyle2.textContent = `
    .battle .stage{isolation:auto!important}
    .battle .foe{z-index:auto!important;position:static!important}
    #foeIcon{position:static!important}
    #foeIcon img{height:min(48dvh,380px)!important;width:auto!important;
      max-width:66vw!important;mix-blend-mode:screen!important}
    body.in-battle #musicBtn{display:none!important}
  `;
  document.head.append(foeStyle2);
  setInterval(() => {
    const pb = document.getElementById("partyBox");
    if(pb && pb.textContent.includes("MP")) pb.innerHTML = pb.innerHTML.replace(/\bMP\b/g, "PM");
  }, 700);

// Ajustes directos de batalla, aplicados en vivo para que ninguna regla
// antigua los pise: enemigo grande, sin caja negra, ♪ fuera y PM.
setInterval(() => {
  const mb = document.getElementById("musicBtn");
  if(mb){ const d = state.inBattle ? "none" : ""; if(mb.style.display !== d) mb.style.display = d; }
  const img = document.querySelector("#foeIcon img");
  if(img && state.inBattle && img.dataset.sized !== "1"){
    img.dataset.sized = "1";
    img.style.width = "min(66vw,380px)";
    img.style.height = "min(48dvh,380px)";
    img.style.objectFit = "contain";
    img.style.mixBlendMode = "screen";
    img.style.transform = "scaleX(-1)";
  }
}, 500);

// Batalla como la referencia clásica: escenario arriba a pantalla completa,
// ventana inferior partida en comandos (izquierda) y grupo (derecha).
const battleUiStyle = document.createElement("style");
battleUiStyle.textContent = `
  .battle{display:grid!important;grid-template-columns:42% 58%;
    grid-template-rows:minmax(0,54dvh) auto minmax(0,1fr);gap:6px;padding:6px}
  .battle .section-heading{display:none!important}
  .battle .stage{grid-column:1/-1;grid-row:1;min-height:0!important;height:100%}
  .battle .menu{grid-column:1;grid-row:2;grid-template-columns:1fr!important;
    align-content:start}
  .battle #partyBox{grid-column:2;grid-row:2;align-self:start}
  .battle .combat-log{grid-column:1/-1;grid-row:3;max-height:16dvh;overflow:auto;margin:0}
  .battle .menu button{white-space:nowrap;font-size:clamp(13px,3.6vw,16px)}
`;
document.head.append(battleUiStyle);

// Victoria estilo clásico: mensajes de recompensa y salida automática.
let victoryShown = false;
setInterval(() => {
  if(state.inBattle && state.enemy && state.enemy.hp <= 0 && !victoryShown){
    victoryShown = true;
    const e = state.enemy;
    const box = document.createElement("div");
    box.id = "victoryBox";
    box.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:18dvh;z-index:30;"
      + "width:min(88dvw,420px);padding:14px 18px;color:#fff;text-align:left;"
      + "background:linear-gradient(180deg,#2e46b8ee,#0b174fee);border:3px solid #f2f2ff;"
      + "border-radius:10px;box-shadow:0 10px 34px #000c;font-size:17px;line-height:1.7";
    box.innerHTML = `<b>☽ ¡Victoria!</b><br>EXP ganada: <b>${e.exp || 0}</b>`
      + `<br>Oro ganado: <b>${e.gold || 0}</b>`
      + (e.loot ? `<br>Objeto: <b>${({potion:"Poción",ether:"Éter",elixir:"Elixir lunar"})[e.loot] || e.loot}</b>` : "")
      + `<br><small>Nivel ${state.level} · Almas ${state.souls}</small>`;
    document.body.append(box);
    setTimeout(() => { box.remove(); victoryShown = false;
      try{ leave(); }catch(e){}
      state.inBattle = false;
      if(typeof screen === "function") screen();
      document.body.classList.remove("in-battle");
      if(typeof draw === "function") draw();
    }, 5000);
  }
  if(!state.inBattle) victoryShown = false;
}, 300);

// Ningún texto se sale de su caja.
const textStyle = document.createElement("style");
textStyle.textContent = `
  #sheet,.battle,#partyBox,.combat-log,#objectiveHud,#interactHint,#victoryBox{
    box-sizing:border-box;max-width:100dvw;overflow-wrap:break-word;word-break:break-word}
  #sheet *, .battle *, #partyBox *{box-sizing:border-box;max-width:100%;
    overflow-wrap:break-word}
  #sheet button,.battle .menu button{white-space:normal!important;
    text-overflow:clip;line-height:1.25}
  #objectiveHud{white-space:normal;line-height:1.3}
  .combat-log p{white-space:normal}
`;
document.head.append(textStyle);

// Oculto significa oculto, también en la pantalla de batalla.
const hiddenStyle = document.createElement("style");
hiddenStyle.textContent = `.battle[hidden],#world[hidden]{display:none!important}`;
document.head.append(hiddenStyle);

// Rescate visual: si la pantalla muestra victoria con enemigo a 0 PV, salir.
setInterval(() => {
  const hp = document.getElementById("enemyHpText");
  const battle = document.querySelector(".battle");
  if(hp && battle && !battle.hidden && /^0\s*\//.test(hp.textContent.trim())){
    state.inBattle = false;
    if(typeof screen === "function") screen();
    battle.hidden = true;
    const world = document.getElementById("world");
    if(world) world.hidden = false;
    document.body.classList.remove("in-battle");
    if(typeof saveQuiet === "function") saveQuiet();
    if(typeof draw === "function") draw();
  }
}, 800);

// Animación de ataque estilo clásico: el personaje avanza hacia el enemigo,
// golpea y vuelve a su sitio; el enemigo se sacude al recibir.
const atkStyle = document.createElement("style");
atkStyle.textContent = `
  @keyframes atkLunge{0%{transform:translateX(0)}35%{transform:translateX(-46px) scale(1.08)}
    55%{transform:translateX(-52px) scale(1.1)}100%{transform:translateX(0)}}
  @keyframes foeShake{0%,100%{transform:scaleX(-1) translateX(0)}
    25%{transform:scaleX(-1) translateX(10px)}55%{transform:scaleX(-1) translateX(-8px)}
    80%{transform:scaleX(-1) translateX(5px)}}
  .atk-lunge{animation:atkLunge .95s ease-in-out}
  .foe-shake{animation:foeShake .8s ease-in-out}
`;
document.head.append(atkStyle);
const prevHitAnim = hit;
hit = function(dmg, source){
  const heroImg = document.querySelector("#hero img");
  const foeImg = document.querySelector("#foeIcon img");
  if(heroImg){ heroImg.classList.remove("atk-lunge"); void heroImg.offsetWidth; heroImg.classList.add("atk-lunge"); }
  if(foeImg){ foeImg.classList.remove("foe-shake"); void foeImg.offsetWidth; foeImg.classList.add("foe-shake"); }
  return prevHitAnim(dmg, source);
};

// Correcciones de la captura de Gabriel: comandos en una columna legible,
// sin partir palabras, y Nero y Azure visibles en su columna.
const fixStyle = document.createElement("style");
fixStyle.textContent = `
  .battle .action-grid{grid-template-columns:1fr!important}
  .battle .action{display:block!important;white-space:nowrap!important;word-break:normal!important;
    overflow-wrap:normal!important;text-align:left!important;font-size:17px!important;
    min-height:0!important;padding:12px 10px!important}
  .battle .fighter{display:flex!important;flex-direction:column!important;align-items:center!important;
    opacity:1!important;visibility:visible!important}
  .battle .fighter img{display:block!important;opacity:1!important;visibility:visible!important}
  #sheet button{white-space:nowrap!important;word-break:normal!important}
`;
document.head.append(fixStyle);

// Forzado en vivo para navegadores que sirven CSS viejo: comandos anchos.
setInterval(() => {
  document.querySelectorAll(".battle .action").forEach(b => {
    b.style.cssText += ";display:block;width:100%;white-space:nowrap;word-break:normal;overflow-wrap:normal;text-align:left;font-size:17px;min-height:0;padding:12px 10px";
  });
  document.querySelectorAll(".battle .fighter img").forEach(img => {
    img.style.cssText += ";height:96px;width:auto;opacity:1;visibility:visible";
  });
}, 600);

// Fichas y botones sin cortes en pantallas estrechas.
const fitStyle = document.createElement("style");
fitStyle.textContent = `
  #sheet{max-width:min(96vw,560px)!important;box-sizing:border-box!important}
  #sheet .item{display:flex!important;gap:8px!important;align-items:center!important;flex-wrap:wrap!important}
  #sheet .item>div{flex:1 1 160px!important;min-width:0!important}
  #sheet button{flex:0 1 auto!important;max-width:100%!important}
  #sheet *{overflow-wrap:break-word!important;word-break:normal!important}
`;
document.head.append(fitStyle);

// Menú principal a todo el ancho en móvil (390px) y botones dentro.
const menuFit = document.createElement("style");
menuFit.textContent = `
  @media (max-width:520px){
    #sheet .ff{display:block!important}
    #sheet .ff>div{display:block!important;width:100%!important}
    #sheet .ff nav{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important;margin-top:10px!important}
    #sheet .card,#sheet .prow{width:100%!important;box-sizing:border-box!important}
    #sheet .item button{margin-left:auto!important;white-space:nowrap!important}
  }
`;
document.head.append(menuFit);

const claudeFix = document.createElement("style");
claudeFix.textContent = `
@media (max-width:520px){
#sheet .ff6-layout{grid-template-columns:1fr!important}
#sheet .ff6-layout .cmds{grid-template-columns:1fr 1fr!important}
#sheet .item button{width:92px!important;flex:0 0 92px;padding:0!important;text-align:center!important;font-size:13px!important}
#sheet .item>div{min-width:0}
}
`;
document.head.append(claudeFix);

const snowFix=document.createElement("style");snowFix.textContent=`.toast{white-space:normal!important;width:max-content;max-width:90vw;text-align:center}
#sheet button{white-space:normal!important}#sheet .cmds button{min-width:0!important;padding-left:4px!important;font-size:12px!important}
#sheet#sheet .item{display:grid!important;grid-template-columns:36px minmax(0,1fr) 92px!important;align-items:center!important}
#sheet#sheet .item button{width:92px!important;margin:0!important}`;document.head.append(snowFix);
