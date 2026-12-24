// Fluidez estilo clásico: botín coherente, textos claros y sin spoilers.
(function(){
  // Botín en español y coherente en la ventana de victoria.
  const NAMES = {potion:"Poción", ether:"Éter", elixir:"Elixir lunar",
    antidote:"Antídoto", revive:"Pluma de fénix"};
  setInterval(() => {
    document.querySelectorAll("#sheet p, .victory p, #log div").forEach(el => {
      let t = el.textContent;
      for(const [en, es] of Object.entries(NAMES))
        t = t.replace(new RegExp("Objeto: " + en + "\\b", "g"), "Objeto: " + es);
      if(t !== el.textContent) el.textContent = t;
    });
  }, 600);

  // PV/PM en vez de HP/MP en textos visibles.
  setInterval(() => {
    document.querySelectorAll("#sheet *").forEach(el => {
      if(el.children.length) return;
      const t = el.textContent.replace(/\bHP\b/g, "PV").replace(/\bMP\b/g, "PM");
      if(t !== el.textContent) el.textContent = t;
    });
  }, 900);

  // GRUPO sin spoilers: compañeros no unidos como ???
  const prevParty = typeof openParty === "function" ? openParty : null;
  if(prevParty){
    openParty = function(){
      prevParty();
      const joined = new Set(Object.keys(state.party || {}));
      document.querySelectorAll("#sheet .item").forEach(el => {
        const name = (el.textContent || "").trim().split(/\s+/)[0].toLowerCase();
        if(name && !joined.has(name) && !/nero|azure/.test(name)
           && /Nv\.|nivel/i.test(el.textContent))
          el.innerHTML = "<div><b>???</b><small>Alguien que aún no conoces</small></div>";
      });
    };
  }

  // Encuentros con nombre correcto, no siempre goblin.
  const prevLog = log;
  log = function(msg, tag){
    if(typeof msg === "string" && /goblin bloquea/i.test(msg) && state.enemy)
      msg = "¡" + state.enemy.name + " bloquea el camino!";
    return prevLog(msg, tag);
  };
})();

// Azure: su nivel en pantalla siempre al día.
setInterval(() => {
  document.querySelectorAll(".prow, #partyBox div").forEach(el => {
    if(/AZURE/.test(el.textContent))
      el.textContent = el.textContent.replace(/Nv\. \d+/, "Nv. " + state.azureLevel);
  });
}, 800);
