// Menú de inicio y cinemática de entrada de NÉMESIS.
(function(){
  const style = document.createElement("style");
  style.textContent = `
    #inicio{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;
      align-items:center;justify-content:center;gap:14px;text-align:center;padding:24px;
      background:radial-gradient(ellipse at 50% 30%,#2a1e4a 0%,#120e24 55%,#070512 100%);
      color:#e8e2ff;font-family:Georgia,serif}
    #inicio h1{font-size:clamp(44px,13vw,84px);letter-spacing:.18em;margin:0;
      text-shadow:0 0 24px #8b6cff,0 0 60px #5a3fd6}
    #inicio .sub{letter-spacing:.35em;font-size:13px;color:#b9a8e8}
    #inicio .moon{font-size:54px;animation:moonPulse 3s ease-in-out infinite}
    @keyframes moonPulse{0%,100%{transform:scale(1);opacity:.9}50%{transform:scale(1.12);opacity:1}}
    #inicio button{min-width:240px;padding:14px 22px;font-size:18px;border-radius:10px;
      border:2px solid #c9b8ff;background:linear-gradient(180deg,#2b3f9e,#1a2566);
      color:#fff;cursor:pointer}
    #inicio button:active{transform:scale(.98)}
    #cine{position:fixed;inset:0;z-index:10000;display:flex;flex-direction:column;
      align-items:center;justify-content:center;gap:18px;text-align:center;padding:28px;
      background:linear-gradient(180deg,#0a0820,#1c1440 60%,#0a0820);color:#e8e2ff;
      font-family:Georgia,serif}
    #cine .art{font-size:84px;animation:moonPulse 3.5s ease-in-out infinite}
    #cine p{max-width:520px;font-size:19px;line-height:1.65}
    #cine button{min-width:200px;padding:12px 20px;font-size:17px;border-radius:10px;
      border:2px solid #c9b8ff;background:linear-gradient(180deg,#2b3f9e,#1a2566);color:#fff}
    #cine .skip{position:absolute;top:16px;right:16px;min-width:0;padding:8px 14px;font-size:14px}
  `;
  document.head.append(style);
  const SLIDES = [
    ["☽","Aethelia dormía bajo una luna que nunca se ponía. El tiempo fluía como un río tranquilo, guardado por Chronos."],
    ["🕰️","Pero El Vacío, el Rey del Último Instante, rompió el corazón de Chronos en siete fragmentos para detener la existencia."],
    ["🌑","Los fragmentos cayeron sobre el continente. Las bestias despertaron. Los pueblos cerraron sus puertas."],
    ["🐈‍⬛","Nero, el Segador, despertó en el Bosque de Ceniza sin recordar su nombre… solo el hambre de Gula."],
    ["🐺","Y a su lado, Azure, la loba espiritual, lo miró como si lo hubiera esperado mil años."],
    ["⚔️","Devora los fragmentos. Protege a los tuyos. Y decide qué merece seguir existiendo."],
  ];
  function cinematic(done){
    let i = 0;
    const el = document.createElement("div"); el.id = "cine";
    document.body.append(el);
    const renderSlide = () => {
      el.innerHTML = `<button class="skip">Saltar ≫</button><div class="art">${SLIDES[i][0]}</div>`
        + `<p>${SLIDES[i][1]}</p><button class="next">${i === SLIDES.length-1 ? "⚔ Empezar" : "Seguir"}</button>`
        + `<small>${i+1} / ${SLIDES.length}</small>`;
      el.querySelector(".next").onclick = () => { i++; if(i >= SLIDES.length){ el.remove(); done(); } else renderSlide(); };
      el.querySelector(".skip").onclick = () => { el.remove(); done(); };
    };
    renderSlide();
  }
  function startMenu(){
    const el = document.createElement("div"); el.id = "inicio";
    const hasSave = !!localStorage.getItem("nemesis-save");
    el.innerHTML = `<div class="moon">☽</div><h1>NÉMESIS</h1>`
      + `<div class="sub">SEGADOR DE ALMAS</div>`
      + (hasSave ? `<button data-a="cont">▶ Continuar</button>` : "")
      + `<button data-a="new">✦ Nueva partida</button>`
      + `<button data-a="cine">🎬 Ver cinemática</button>`
      + `<small>Un RPG de fantasía oscura hecho con cariño</small>`;
    document.body.append(el);
    el.querySelectorAll("button").forEach(b => b.onclick = () => {
      const a = b.dataset.a;
      if(a === "cine"){ cinematic(() => { state.cineVista = 1; saveQuiet(); }); return; }
      el.remove();
      if(a === "new" && hasSave && !confirm("¿Empezar de cero? Se borrará la partida guardada.")){ startMenu(); return; }
      if(a === "new" && hasSave){ localStorage.removeItem("nemesis-save"); location.reload(); return; }
      if(!state.cineVista){
        cinematic(() => { state.cineVista = 1; saveQuiet(); });
      }
    });
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", startMenu);
  else startMenu();
})();

// Ranuras de guardado: 3 partidas independientes.
(function(){
  const KEY = n => "nemesis-slot" + n;
  // Guardar la partida actual en su ranura cada pocos segundos.
  setInterval(() => {
    const slot = localStorage.getItem("nemesis-current-slot") || "1";
    const save = localStorage.getItem("nemesis-save");
    if(save) localStorage.setItem(KEY(slot), save);
  }, 4000);
  window.openSlots = function(){
    const el = document.createElement("div"); el.id = "inicio";
    let rows = "";
    for(let n = 1; n <= 3; n++){
      const raw = localStorage.getItem(KEY(n));
      let info = "Vacía";
      if(raw){ try{ const s = JSON.parse(raw); info = `Nivel ${s.level||1} · ${s.kills||0} victorias · ${s.souls||0} almas`; }catch(e){} }
      rows += `<button data-slot="${n}">💾 Ranura ${n} — ${info}</button>`;
    }
    el.innerHTML = `<div class="moon">☽</div><h1 style="font-size:40px">Partidas</h1>${rows}`
      + `<small>Toca una ranura para jugar en ella</small>`;
    document.body.append(el);
    el.querySelectorAll("button").forEach(b => b.onclick = () => {
      const n = b.dataset.slot;
      localStorage.setItem("nemesis-current-slot", n);
      const raw = localStorage.getItem(KEY(n));
      if(raw) localStorage.setItem("nemesis-save", raw);
      else localStorage.removeItem("nemesis-save");
      location.reload();
    });
  };
  // Botón de ranuras en el menú de inicio cuando aparezca.
  const obs = setInterval(() => {
    const menu = document.getElementById("inicio");
    if(menu && !menu.querySelector("[data-slots]")){
      const b = document.createElement("button");
      b.dataset.slots = "1"; b.textContent = "💾 Ranuras de guardado";
      b.onclick = () => { menu.remove(); openSlots(); };
      menu.append(b);
    }
  }, 500);
  setTimeout(() => clearInterval(obs), 60000);
})();

// Escena de aparición: Nero despierta, Azure habla y aprendes a moverte.
(function(){
  const SCENE = [
    ["🌑","Oscuridad. Un latido. Otro. El suelo frío del Bosque de Ceniza bajo tu espalda."],
    ["🐈‍⬛","Nero abre los ojos. No recuerda su nombre… solo una guadaña y un hambre antigua: Gula."],
    ["🐺","Azure: «Por fin despiertas, Segador. Te he esperado bajo esta luna más tiempo del que recuerdas.»"],
    ["🐺","Azure: «El anciano Oren te busca en Puerto Lunaria. Él sabe qué son los fragmentos… y por qué te persiguen.»"],
    ["🎮","Muévete con el joystick. Pulsa A para hablar e interactuar. Tu objetivo siempre estará arriba."],
    ["☽","Azure: «Vamos, Nero. La luna se está apagando.»"],
  ];
  window.playIntroScene = function(done){
    let i = 0;
    const el = document.createElement("div"); el.id = "cine";
    document.body.append(el);
    const render = () => {
      el.innerHTML = `<button class="skip">Saltar ≫</button><div class="art">${SCENE[i][0]}</div>`
        + `<p>${SCENE[i][1]}</p><button class="next">${i === SCENE.length-1 ? "⚔ Tomar el control" : "Seguir"}</button>`
        + `<small>${i+1} / ${SCENE.length}</small>`;
      el.querySelector(".next").onclick = () => { i++; if(i >= SCENE.length){ el.remove(); done(); } else render(); };
      el.querySelector(".skip").onclick = () => { el.remove(); done(); };
    };
    render();
  };
  // Tras la cinemática, si es la primera vez, escena de aparición.
  const obs = setInterval(() => {
    if(!state.cineVista || state.introVista || localStorage.getItem("nemesis-intro-vista")) return;
    if(document.getElementById("inicio") || document.getElementById("cine")) return;
    clearInterval(obs);
    playIntroScene(() => {
      state.introVista = 1; localStorage.setItem("nemesis-intro-vista","1"); saveQuiet();
      toast("🎯 Objetivo: habla con el anciano Oren en Puerto Lunaria");
    });
  }, 800);
})();
