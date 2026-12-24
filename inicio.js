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
      if(a === "cine"){ cinematic(() => {}); return; }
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
