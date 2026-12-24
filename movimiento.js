// Prólogo y nueva partida: empezar de cero con historia desde el primer minuto.
// Abrir el juego con ?nueva=1 borra la partida guardada en este dispositivo
// (solo a petición expresa del jugador) y arranca con el prólogo.
(function(){
  const params = new URLSearchParams(location.search);
  if(params.has("nueva")){
    localStorage.removeItem("nemesis-save");
    params.delete("nueva");
    const clean = location.pathname + (params.toString() ? "?" + params : "");
    history.replaceState(null, "", clean);
    location.reload();
    return;
  }
  // Prólogo solo en partida recién empezada y una sola vez.
  if(state.prologoVisto || state.level > 1 || state.kills > 0) return;
  const pages = [
    ["☽ NÉMESIS", "Hace eones, Chronos mantenía unidos el pasado, el presente y el futuro. Su corazón guardaba siete fragmentos, y cada fragmento sostenía una ley del tiempo."],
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
      + btn("next", last ? "☽ Empezar la aventura" : "Seguir ▶"),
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
