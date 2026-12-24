// Evento de Nochebuena de NÉMESIS (24-26 de diciembre, una vez por partida).
// Escena breve al estilo de inicio.js/mundo.js: la luna llena, Azure y una
// elección que ella recuerda. Integración: cargar tras mundo.js en
// index.html, añadir "./evento-nochebuena.js" a FILES en sw.js y subir la
// versión de caché/build como en cada actualización.
(function(){
  const now = new Date();
  const inWindow = now.getMonth() === 11 && now.getDate() >= 24 && now.getDate() <= 26;
  if(!inWindow || state.nochebuena2026) return;

  const SLIDES = [
    ["🌕","Esta noche la luna está llena sobre Aethelia, como si Chronos hubiera detenido un instante solo para mirarla."],
    ["🐺","Azure se sienta a tu lado y, por una vez, no vigila el camino. «En mi época, los guardianes encendían una luz para los que aún no habían vuelto a casa.»"],
    ["🕯️","Entre las cenizas aparece una llama pequeña que no quema: una luz de Nochebuena. No es un fragmento. No es botín. Es solo… una luz."],
    ["🐺","«Decide tú, Segador. Las luces también dicen quién eres.»"],
  ];

  function finish(choice){
    state.nochebuena2026 = choice;
    if(choice === "azure"){
      state.hp = state.maxHp;
      state.azureHp = state.azureMaxHp;
      if(typeof gainBond === "function") gainBond(30);
      if(typeof azureRemember === "function")
        azureRemember("En Nochebuena le diste la luz a Azure en vez de guardártela.");
      toast("🕯️ La luz se queda con Azure. Grupo curado y vínculo reforzado.");
    } else {
      state.bag = state.bag || {};
      state.bag.elixir_lunar = (state.bag.elixir_lunar || 0) + 1;
      state.bag.pocion = (state.bag.pocion || 0) + 1;
      if(typeof azureRemember === "function")
        azureRemember("En Nochebuena guardaste la luz para el camino.");
      toast("🌙 Guardas la luz: +1 elixir lunar y +1 poción.");
    }
    if(typeof render === "function") render();
    if(typeof saveQuiet === "function") saveQuiet();
  }

  function show(){
    if(state.inBattle || document.getElementById("inicio") || document.getElementById("cine")){
      setTimeout(show, 2000); return;
    }
    let i = 0;
    const el = document.createElement("div");
    el.id = "nochebuena";
    el.style.cssText = "position:fixed;inset:0;z-index:10001;display:flex;flex-direction:column;"
      + "align-items:center;justify-content:center;gap:18px;text-align:center;padding:28px;"
      + "background:radial-gradient(ellipse at 50% 25%,#3a2a5e 0%,#14102a 55%,#070512 100%);"
      + "color:#f2ecff;font-family:Georgia,serif";
    document.body.append(el);
    const btn = "min-width:240px;padding:14px 22px;font-size:17px;border-radius:10px;"
      + "border:2px solid #ffe3a3;background:linear-gradient(180deg,#5e4a1e,#3a2c10);color:#fff;cursor:pointer";
    const renderSlide = () => {
      const last = i === SLIDES.length - 1;
      el.innerHTML = `<div style="font-size:84px">${SLIDES[i][0]}</div>`
        + `<p style="max-width:520px;font-size:19px;line-height:1.65">${SLIDES[i][1]}</p>`
        + (last
          ? `<button data-c="azure" style="${btn}">🕯️ Darle la luz a Azure</button>`
            + `<button data-c="camino" style="${btn}">🌙 Guardarla para el camino</button>`
          : `<button data-c="next" style="${btn}">Seguir</button>`)
        + `<small>${i+1} / ${SLIDES.length} · Nochebuena en Aethelia</small>`;
      el.querySelectorAll("button").forEach(b => b.onclick = () => {
        if(b.dataset.c === "next"){ i++; renderSlide(); }
        else { el.remove(); finish(b.dataset.c); }
      });
    };
    renderSlide();
  }
  setTimeout(show, 2500);
})();
