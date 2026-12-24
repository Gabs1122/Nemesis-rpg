// NÉMESIS: integración visual de los mapas
// Los archivos bosque-ruinas.webp y santuario-ancestral.webp deben estar
// en la misma carpeta que index.html (raíz del repositorio).

(() => {
  const iniciar = () => {
    const canvas = document.getElementById("map");
    if (!canvas || typeof state === "undefined") return false;

    const world = document.getElementById("world");
    const heading = world?.querySelector(".section-heading h2");
    if (!world || !heading) return false;

    heading.id = "mapTitle";
    const scene = document.createElement("div");
    scene.id = "mapScene";
    scene.innerHTML = '<img id="mapSceneImage" src="bosque-ruinas.webp" alt="Bosque de las Ruinas">';
    canvas.parentNode.insertBefore(scene, canvas);

    const style = document.createElement("style");
    style.textContent = `
      #mapScene {
        width:100%; aspect-ratio:16/9; overflow:hidden; margin:0 0 10px;
        border:1px solid #72598a; border-radius:12px;
        background:#100d16; box-shadow:0 0 22px #8a4fd033;
      }
      #mapScene img {display:block;width:100%;height:100%;object-fit:cover;}
    `;
    document.head.appendChild(style);

    const image = document.getElementById("mapSceneImage");
    let last = "";
    const actualizar = () => {
      const p = state.pos || {x:18,y:33};
      // El santuario es la zona superior del mapa del juego.
      const santuario = p.y <= 11 && p.x >= 10 && p.x <= 25;
      const src = santuario ? "santuario-ancestral.webp" : "bosque-ruinas.webp";
      const title = santuario ? "Santuario Ancestral" : "Bosque de las Ruinas";
      if (src !== last) {
        image.src = src;
        image.alt = title;
        heading.textContent = title;
        last = src;
      }
    };
    actualizar();
    window.setInterval(actualizar, 250);
    return true;
  };

  if (!iniciar()) {
    let intentos = 0;
    const espera = window.setInterval(() => {
      intentos++;
      if (iniciar() || intentos > 40) window.clearInterval(espera);
    }, 250);
  }
})();
