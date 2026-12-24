// Atributos con efecto real y explicado en la ficha.
(function(){
  const ATTRS = [
    ["⚔️ Fuerza", () => 10 + state.level * 2 + equipBonus("atk"), "Sube el daño de tus ataques"],
    ["🛡️ Defensa", () => 8 + state.level + equipBonus("def"), "Reduce el daño que recibes"],
    ["❤️ Vitalidad", () => (typeof val === "function" ? val("vit") : 10), "Más PV al subir de nivel y menos daño"],
    ["🍃 Agilidad", () => (typeof val === "function" ? val("agi") : 10), "Esquivar ataques y huir de peleas"],
    ["🔮 Magia", () => 10 + state.level * 2 + equipBonus("pm"), "Habilidades y Gula más fuertes, más PM"],
    ["🐺 Vínculo", () => (typeof vinculoNivel === "function" ? vinculoNivel().n : 1), "Azure ataca, cura y te protege más"],
  ];
  window.openAttributes = function(){
    const rows = ATTRS.map(([n,get,d]) =>
      `<div class="item"><div><b>${n}: ${get()}</b><small>${d}</small></div></div>`).join("");
    panel(`<h2>📊 Atributos de Nero</h2><p>Nivel ${state.level} · PV ${state.hp}/${state.maxHp} · PM ${state.essence}</p>${rows}`, {});
  };
  const prev = openItems;
  openItems = function(){
    prev();
    const b = document.createElement("button");
    b.textContent = "📊 Atributos"; b.onclick = () => openAttributes();
    sheet.prepend(b);
  };
  // La fuerza y la magia golpean de verdad.
  const prevHit = hit;
  hit = function(dmg, source){
    const bonus = Math.floor(state.level * 1.5) + equipBonus("atk");
    return prevHit(dmg + bonus, source);
  };
})();

// La Araña Monstruosa con su sprite de araña, también en partidas guardadas.
setInterval(() => {
  if(state.inBattle && state.enemy && /Araña Monstruosa/.test(state.enemy.name)
     && typeof bossSprite === "function"){
    const img = bossSprite(0, 3);
    if(img) state.enemy.img = img;
    if(typeof render === "function") render();
  }
}, 700);

// Forzar la imagen de la araña directamente en pantalla.
setInterval(() => {
  if(state.inBattle && state.enemy && /Araña Monstruosa/.test(state.enemy.name)
     && typeof bossSprite === "function"){
    const img = bossSprite(0, 3);
    const el = document.querySelector("#foeIcon img");
    if(img && el && el.src !== img) el.src = img;
    if(img) state.enemy.img = img;
  }
}, 500);
