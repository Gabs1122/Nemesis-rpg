// Incógnita: lo no descubierto se muestra como ??? en los menús.
// Nada de leer el final del juego desde el minuto uno.
(function(){
  const SECRET = ["El Vacío","Ouroboros","Chronos Roto","Azure Primigenia","Nero Sellado",
    "Núcleo Ancestral","Gula Primordial","Cámara del Zodiaco","Guadaña del Zodiaco",
    "Aries","Tauro","Géminis","Cáncer","Leo","Virgo","Libra","Escorpio","Sagitario",
    "Capricornio","Acuario","Piscis","Selene","Kael","Yuna","Rurik","Noa"];
  function discovered(name){
    const s = JSON.stringify(state);
    if(name === "El Vacío") return (state.fragments||[]).length >= 5 || state.level >= 20;
    if(["Selene","Kael","Yuna","Rurik","Noa"].includes(name))
      return !!(state.party && state.party[name.toLowerCase()]);
    return s.includes(name) && (state.level >= 15 || (state.fragments||[]).length >= 3);
  }
  const obs = new MutationObserver(() => {
    const sheetEl = document.getElementById("sheet");
    if(!sheetEl || !sheetEl.open) return;
    const walker = document.createTreeWalker(sheetEl, NodeFilter.SHOW_TEXT);
    let node;
    while(node = walker.nextNode()){
      for(const name of SECRET){
        if(node.textContent.includes(name) && !discovered(name))
          node.textContent = node.textContent.split(name).join("???");
      }
    }
  });
  const start = () => {
    const sheetEl = document.getElementById("sheet");
    if(sheetEl) obs.observe(sheetEl, {childList:true, subtree:true});
    else setTimeout(start, 500);
  };
  start();
})();
