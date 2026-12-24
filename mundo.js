// El mundo reacciona: eventos dinámicos, memoria de Azure y escenas breves.
(function(){
  const EVENTS = [
    "🚶 Una caravana cruza el camino. El mercader te saluda: «¡Cuidado con la luna, Segador!»",
    "🩹 Un viajero herido descansa junto al sendero. Azure le lame la mano y él sonríe.",
    "🐺 Dos criaturas se cazan entre los árboles. Azure observa, tensa, sin intervenir.",
    "🌧️ Empieza a llover ceniza fina. Azure sacude el pelaje: «Chronos llora a su manera.»",
    "🔔 A lo lejos suena una campana de pueblo. Alguien sigue vivo ahí fuera.",
    "🦋 Mariposas lunares siguen a Azure un rato. Ella finge no darse cuenta.",
  ];
  let lastZone = null, lastEvent = 0;
  setInterval(() => {
    if(state.inBattle || !state.w) return;
    if(lastZone && state.w.map !== lastZone && Date.now() - lastEvent > 45000
       && Math.random() < .6){
      lastEvent = Date.now();
      toast(EVENTS[Math.floor(Math.random() * EVENTS.length)]);
      if(typeof gainBond === "function") gainBond(2);
    }
    lastZone = state.w.map;
  }, 1500);
  // Reacción de Azure al subir de nivel.
  let lastLevel = state.level;
  setInterval(() => {
    if(state.level > lastLevel){
      lastLevel = state.level;
      const lines = [
        "🐺 Azure: «Más fuerte. La luna lo nota.»",
        "🐺 Azure: «Un alma devorada te susurra su nombre. No lo olvides.»",
        "🐺 Azure: «Así se caza, Segador. Sigue.»",
      ];
      setTimeout(() => toast(lines[Math.floor(Math.random() * lines.length)]), 1200);
      if(typeof gainBond === "function") gainBond(5);
    }
  }, 1000);
  // Memoria de Azure: recuerda tus decisiones.
  state.azureMemory = state.azureMemory || [];
  window.azureRemember = function(what){
    if(!state.azureMemory.includes(what)){
      state.azureMemory.push(what);
      toast("🐺 Azure lo recordará: " + what);
      saveQuiet();
    }
  };
})();
