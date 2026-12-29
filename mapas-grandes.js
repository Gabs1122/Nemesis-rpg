// Mapas grandes (Nero, 2026-12-28): estructura tipo Zenonia como
// referencia de diseño — zonas de exploración conectadas pantalla a
// pantalla, caminos claros y salidas en los bordes/claros — con arte,
// nombres y trazado propios de NÉMESIS, sin copiar mapas ajenos.
//
// Primera fase: Bosque de Ceniza y Bosque de Jade pasan de 1 a 4 pantallas
// cada uno (centro actual + 3 pantallas en anillo). Segunda fase (v104):
// Lago de la Luna igual, con Norte/Oeste/Este sobre su arte volteado y los
// caminos espejo de los retrazados en caminos.js (NEW.lago, r=28). Tercera
// fase (v105): Desierto Rojo igual sobre NEW.desert (r=28). Cuarta fase
// (v106): Tierras Áridas igual, espejo de sus caminos de historia.js
// (radio 38, sin retrazar: comparte desert.webp con el Desierto y sus
// caminos no se retocaron en caminos.js). Los
// pueblos quedan en una sola zona. Cada pantalla reutiliza el arte de SU
// zona volteado (espejo horizontal/vertical/giro) con un tinte propio, y
// sus caminos son el espejo exacto de los de la zona madre, así coinciden
// con los claros
// de la imagen volteada. Nunca se superpone otro mapa ni arte de otra zona.
//
// Las pantallas heredan de la zona madre: nivel/elemento de encuentros
// (ZONE_INFO), fondo de batalla, música (bosque en los bosques, lago en
// las pantallas del Lago) y conteo de cacerías (expansion.js/
// secundarias.js cuentan la zona madre). Jefes,
// NPC y cofres actuales no se mueven; cada pantalla nueva añade un NPC y
// un cofre oculto. La ruta principal y el objetivo de historia no cambian:
// las pantallas nuevas son exploración larga opcional, en anillo sin
// callejones, con ida y vuelta por cada salida.
(function(){
  if(typeof MAPS === "undefined" || !MAPS.forest || !MAPS.jade || !MAPS.lago || !MAPS.desert || !MAPS.aridas) return;
  const W = 1344, H = 756;
  const flip = {
    x:  ([x, y]) => [W - x, y],
    y:  ([x, y]) => [x, H - y],
    xy: ([x, y]) => [W - x, H - y],
  };
  const segOf = paths => paths.flatMap(p => {
    const q = p.split(" ").map(s => s.split(",").map(Number));
    return q.slice(1).map((b, i) => [q[i], b]);
  });
  const mirrorPaths = (paths, mode) => paths.map(p =>
    p.split(" ").map(s => flip[mode](s.split(",").map(Number)).join(",")).join(" "));

  // Arte volteado de la propia zona, con variación de color por pantalla.
  function flippedImage(parent, mode, filter){
    const img = new Image();
    img.src = parent.img;
    const make = () => {
      try{
        const c = document.createElement("canvas");
        c.width = W; c.height = H;
        const g = c.getContext("2d");
        if(filter) g.filter = filter;
        g.translate(mode.includes("x") ? W : 0, mode.includes("y") ? H : 0);
        g.scale(mode.includes("x") ? -1 : 1, mode.includes("y") ? -1 : 1);
        g.drawImage(img, 0, 0, W, H);
        c.complete = true; // draw() exige image.complete; un canvas no lo trae
        return c;
      }catch(e){ return null; }
    };
    if(img.complete && img.naturalWidth) return make() || img;
    const holder = {img};
    img.onload = () => { const c = make(); if(c) holder.img = c;
      if(typeof draw === "function" && !state.inBattle) draw(); };
    return holder; // se resuelve abajo con un getter
  }

  // [id, zona madre, nombre, volteo, filtro, tinte, entrada viaje rápido,
  //  salidas [[x,y,destino,llegadaX,llegadaY,rótulo]], NPC, cofre]
  const SCREENS = [
    ["forest_noroeste", "forest", "Bosque de Ceniza · Noroeste", "x",
     "hue-rotate(-12deg) saturate(1.1)", "rgba(70,40,110,.10)", [1014, 268],
     [[1184, 259, "forest", 330, 268, "Bosque de Ceniza ▶"],
      [500, 205, "forest_noreste", 600, 490, "▲ Noreste"],
      [1144, 650, "forest_sur", 1014, 111, "▼ Sur"]],
     [9, "Leñadora de ceniza", 654, 240,
      "La ceniza cae hacia el norte cuando Fenrir sueña. Aquí el bosque respira distinto."],
     [589, 195, "baya_ceniza"]],
    ["forest_noreste", "forest", "Bosque de Ceniza · Noreste", "y",
     "hue-rotate(14deg) saturate(1.05)", "rgba(30,80,60,.10)", [1100, 368],
     [[1190, 481, "forest", 1100, 388, "Bosque de Ceniza ▶"],
      [466, 596, "forest_noroeste", 744, 266, "◀ Noroeste"],
      [115, 518, "forest_sur", 1014, 488, "▼ Sur"]],
     [4, "Cazador de moras", 690, 516,
      "Las moras de este lado saben a lluvia. Las del centro, a humo. No me preguntes cómo lo sé."],
     [470, 506, "pocion_mayor"]],
    ["forest_sur", "forest", "Bosque de Ceniza · Sur", "xy",
     "hue-rotate(-24deg) brightness(1.05)", "rgba(90,50,20,.10)", [494, 256],
     [[404, 186, "forest", 850, 500, "▲ Bosque de Ceniza"],
      [1229, 518, "forest_noroeste", 1014, 268, "◀ Noroeste"],
      [116, 524, "forest_noreste", 330, 488, "▲ Noreste"]],
     [11, "Ermitaña del claro", 654, 516,
      "Azure pasa por aquí antes que tú, Segador. Deja huellas de luna en la ceniza."],
     [746, 490, "eter"]],
    // Jade se retraza sobre sus senderos en caminos.js (v103); las
    // salidas/NPC/cofres de estas pantallas son el espejo exacto de
    // puntos del centro, para caer sobre sendero y no en el estanque.
    ["jade_norte", "jade", "Bosque de Jade · Norte", "y",
     "hue-rotate(16deg) saturate(1.12)", "rgba(30,110,80,.10)", [700, 600],
     [[620, 606, "jade", 620, 158, "▼ Bosque de Jade"],
      [365, 256, "jade_oeste", 979, 430, "◀ Oeste"],
      [1185, 286, "jade_este", 270, 385, "Este ▶"]],
     [8, "Recolector de savia", 500, 471,
      "La Raíz del Origen sueña hacia el norte. Su savia brilla cuando alguien devora un fragmento."],
     [980, 271, "miel_jade"]],
    ["jade_oeste", "jade", "Bosque de Jade · Oeste", "x",
     "hue-rotate(-14deg) saturate(1.08)", "rgba(20,70,110,.10)", [950, 470],
     [[979, 500, "jade", 395, 470, "Bosque de Jade ▶"],
      [724, 150, "jade_norte", 620, 606, "▲ Norte"]],
     [6, "Cartógrafa de jade", 844, 285,
      "Este bosque tiene más pantallas que mi mapa. Cada sendero vuelve, si sabes mirar las raíces."],
     [344, 500, "semilla_jade"]],
    ["jade_este", "jade", "Bosque de Jade · Este", "xy",
     "hue-rotate(26deg) brightness(1.04)", "rgba(80,110,30,.10)", [270, 300],
     [[160, 345, "jade", 1090, 545, "◀ Bosque de Jade"],
      [724, 606, "jade_norte", 1090, 345, "▲ Norte"]],
     [10, "Vigía de la raíz", 844, 471,
      "El Quetzalcóatl cruza por encima de estos árboles. En el suelo, manda la Raíz."],
     [344, 256, "pocion_mayor"]],
    // Lago (v104): salidas/NPC/cofres espejo exacto de puntos del centro
    // retrazado (caminos.js), sobre sendero de orilla y no en el agua.
    // Salidas del centro en claros: oeste 100,320 (a 214px de la Naga),
    // norte 820,200 (a 144px de la salida a la Gruta) y este 895,380
    // (a 160px de Bakunawa); jefes/NPC/cofres del centro no se mueven.
    ["lago_oeste", "lago", "Lago de la Luna · Oeste", "x",
     "hue-rotate(18deg) saturate(1.08)", "rgba(30,90,140,.10)", [1244, 480],
     [[1244, 320, "lago", 100, 480, "Lago de la Luna ▶"],
      [524, 200, "lago_norte", 100, 276, "▲ Norte"]],
     [5, "Buceadora de perlas", 1044, 640,
      "En esta orilla el agua guarda las perlas que la luna pierde. Si Azure aúlla, el lago devuelve una."],
     [1014, 140, "escama"]],
    ["lago_norte", "lago", "Lago de la Luna · Norte", "y",
     "hue-rotate(-16deg) brightness(1.05)", "rgba(70,60,150,.10)", [720, 606],
     [[820, 556, "lago", 870, 280, "▼ Lago de la Luna"],
      [100, 436, "lago_oeste", 624, 150, "◀ Oeste"],
      [895, 376, "lago_este", 514, 216, "Este ▶"]],
     [2, "Vigía de la segunda luna", 300, 116,
      "Desde aquí se ven dos lunas: la del cielo y la que duerme bajo el agua. La de abajo parpadea."],
     [330, 616, "sopa_luna"]],
    ["lago_este", "lago", "Lago de la Luna · Este", "xy",
     "hue-rotate(30deg) saturate(1.05)", "rgba(20,120,110,.10)", [514, 216],
     [[449, 376, "lago", 890, 470, "◀ Lago de la Luna"],
      [524, 556, "lago_norte", 1100, 300, "▲ Norte"]],
     [7, "Remendadora de redes", 1044, 116,
      "Mis redes atrapan peces y, alguna noche, reflejos. Los reflejos los devuelvo; pesan demasiado."],
     [1014, 616, "eter_mayor"]],
    // Desierto (v105): salidas/NPC/cofres espejo exacto de puntos del
    // centro retrazado (caminos.js), sobre sendero y no en la duna.
    // Salidas del centro en claros: oeste 150,300 (a 201px de la salida
    // a Ciudadela), norte 1000,100 (fin del ramal, a 245px de Áridas) y
    // este 1250,470 (a 205px de Anubis); Noa, jefes y salidas de
    // historia no se mueven.
    // v106 (playtest v105): las salidas Oeste→Norte (344,100) y
    // Norte→centro (1000,656) caían al final del ramal espejo, pegadas
    // al borde superior/inferior bajo HUD/controles, y no se completaron
    // caminando; pasan al vértice espejo anterior del mismo ramal
    // (444,250 y 900,506, espejo de 900,250 del centro). Este→Norte
    // igual (344,656 → 444,506) y su cartel «▲ Norte» al sur pasa a
    // «◀ Norte», coherente con su posición. Las llegadas Norte→Oeste
    // (1144,235, a 82px de la salida al centro: prompt inmediato) y
    // Norte→Este (194,326, junto a la salida al centro) pasan al claro
    // central de cada pantalla (784,300 y 644,306, espejo de 560,300 y
    // 700,450), que también son la entrada de viaje rápido y la llegada
    // desde el centro; la vuelta Oeste→centro cae en 450,265 (antes
    // 200,235, a 82px de la salida a Oeste). Arte y caminos del
    // centro intactos.
    ["desert_oeste", "desert", "Desierto Rojo · Oeste", "x",
     "hue-rotate(14deg) saturate(1.08)", "rgba(160,60,20,.10)", [784, 300],
     [[1159, 500, "desert", 185, 500, "Desierto Rojo ▶"],
      [739, 85, "desert_norte", 1185, 681, "▲ Norte"]],
     [3, "Aguadora de la duna", 769, 350,
      "Aquí la arena guarda el agua de ayer. Bebo solo cuando Azure sueña con lluvia."],
     [1194, 565, "corazon_brasa"]],
    ["desert_norte", "desert", "Desierto Rojo · Norte", "y",
     "hue-rotate(-12deg) brightness(1.05)", "rgba(120,40,90,.10)", [1185, 681],
     [[1090, 671, "desert", 1185, 75, "▼ Desierto Rojo"],
      [95, 326, "desert_oeste", 784, 300, "◀ Oeste"],
      [1150, 326, "desert_este", 494, 354, "Este ▶"]],
     [8, "Vigía de las columnas", 575, 406,
      "Las columnas cuentan los instantes que el Custodio dejó caer. Hoy van tres más que ayer."],
     [150, 191, "eter"]],
    ["desert_este", "desert", "Desierto Rojo · Este", "xy",
     "hue-rotate(24deg) saturate(1.05)", "rgba(90,30,30,.10)", [494, 354],
     [[194, 326, "desert", 1150, 430, "◀ Desierto Rojo"],
      [739, 691, "desert_norte", 1185, 681, "▼ Norte"]],
     [11, "Cartógrafo de espejismos", 769, 406,
      "Dibujo los oasis que no existen. Los que existen se dibujan solos, y mienten menos."],
     [1194, 191, "pocion_mayor"]],
    // Áridas (v106): salidas/NPC/cofres espejo exacto de puntos del
    // centro (caminos de historia.js, radio 38). Salidas del centro en
    // claros: oeste 340,595 (sendero sur), norte 760,110 (alto del
    // sendero) y este 950,480 (ramal sur), separadas >=100px de los
    // jefes (Azi Dahaka 620,300; Tiamat 1000,300; Pele 800,400), la
    // Nómada (580,430) y las salidas de historia (Desierto 60,620;
    // Puerto del Sol 1200,520; Cordillera 1180,300), que no se mueven.
    // Llegadas separadas >95px de toda salida (sin prompt inmediato al
    // llegar, lección del playtest v105 en el Desierto).
    ["aridas_oeste", "aridas", "Tierras Áridas · Oeste", "x",
     "hue-rotate(-10deg) saturate(1.08)", "rgba(180,70,20,.10)", [844, 540],
     [[1089, 565, "aridas", 500, 540, "Tierras Áridas ▶"],
      [739, 85, "aridas_norte", 1000, 376, "▲ Norte"]],
     [5, "Pastora de ceniza roja", 724, 300,
      "Mis cabras pastan donde la tierra aún recuerda el volcán. Si Azure huele a azufre, es que Pele sueña cerca."],
     [344, 380, "corazon_brasa"]],
    ["aridas_norte", "aridas", "Tierras Áridas · Norte", "y",
     "hue-rotate(12deg) brightness(1.04)", "rgba(140,40,60,.10)", [1000, 376],
     [[605, 671, "aridas", 575, 150, "▼ Tierras Áridas"],
      [255, 191, "aridas_oeste", 844, 540, "◀ Oeste"],
      [1010, 311, "aridas_este", 424, 326, "Este ▶"]],
     [10, "Vigía del volcán dormido", 580, 326,
      "Desde aquí vigilo que el volcán siga dormido. Cuando ronca, las tres cabezas de Azi Dahaka se pelean por el eco."],
     [655, 674, "eter_mayor"]],
    ["aridas_este", "aridas", "Tierras Áridas · Este", "xy",
     "hue-rotate(22deg) saturate(1.06)", "rgba(100,30,20,.10)", [424, 326],
     [[334, 311, "aridas", 920, 430, "◀ Tierras Áridas"],
      [739, 691, "aridas_norte", 1000, 376, "▼ Norte"]],
     [1, "Mercader de sombras", 694, 96,
      "Vendo sombra fresca a quien cruza las Áridas. La tuya, Segador, ya viene con luna incorporada."],
     [1284, 136, "pocion_mayor"]],
  ];

  for(const [id, parentId, name, mode, filter, tint, entry, exits, npc, chest]
      of SCREENS){
    if(MAPS[id]) continue;
    const parent = MAPS[parentId];
    const paths = mirrorPaths(parent.paths, mode);
    const m = {img: parent.img, r: parent.r, paths, tint,
      exits: exits.map(([x, y, to, ax, ay]) => ({x, y, to, ax, ay}))};
    // Suelo libre espejado (v107): si la zona madre camina libre con
    // obstáculos, la pantalla volteada hereda los mismos obstáculos
    // volteados, para no volver a corredores estrechos en el anillo.
    if(parent.free){
      const F = ([x, y]) => flip[mode]([x, y]);
      const rect = o => { const p = F([o.r[0], o.r[1]]), q = F([o.r[2], o.r[3]]);
        return {r:[Math.min(p[0], q[0]), Math.min(p[1], q[1]),
                   Math.max(p[0], q[0]), Math.max(p[1], q[1])]}; };
      const shape = o => o.c ? {c:[...F([o.c[0], o.c[1]]), o.c[2]]}
        : o.r ? rect(o)
        : o.e ? {e:[...F([o.e[0], o.e[1]]), o.e[2], o.e[3]]}
        : {p:o.p.map(F)};
      m.free = {bounds: (() => { const p = F([parent.free.bounds[0], parent.free.bounds[1]]),
          q = F([parent.free.bounds[2], parent.free.bounds[3]]);
        return [Math.min(p[0], q[0]), Math.min(p[1], q[1]),
                Math.max(p[0], q[0]), Math.max(p[1], q[1])]; })(),
        obs: parent.free.obs.map(shape),
        clear: (parent.free.clear || []).map(shape),
        bridges: parent.free.bridges.map(b => ({b:[...F([b.b[0], b.b[1]]),
          ...F([b.b[2], b.b[3]]), b.b[4]]}))};
    }
    m.seg = segOf(paths);
    const art = flippedImage(parent, mode, filter);
    if(art && art.tagName === "CANVAS") m.image = art;
    else if(art && art.img !== undefined && !art.tagName){
      m.image = parent.image; // mientras carga, el arte de la zona madre
      Object.defineProperty(m, "image", {
        get(){ return art.img && art.img.tagName === "CANVAS"
          ? art.img : parent.image; },
        set(v){ art.img = v; },
      });
    } else m.image = art || parent.image;
    MAPS[id] = m;
    NAMES_M[id] = name;
    EXITS[id] = exits.map(([x, y, , , , label]) => [x, y, label]);
    if(typeof ZONE_INFO !== "undefined")
      ZONE_INFO[id] = {...ZONE_INFO[parentId], entry};
    if(typeof BATTLE_BG !== "undefined") BATTLE_BG[id] = BATTLE_BG[parentId];
    if(typeof HIDDEN !== "undefined") HIDDEN[id] = [chest];
    if(typeof NPCS !== "undefined")
      NPCS.push([npc[0], npc[1], id, npc[2], npc[3], npc[4]]);
  }

  // Salidas desde el centro de cada bosque a sus pantallas nuevas, en
  // claros del camino separados de jefes, cofres y salidas de historia.
  const CENTRE = [
    ["forest", 160, 259, "forest_noroeste", 1014, 268, "◀ Noroeste"],
    ["forest", 1205, 275, "forest_noreste", 1100, 368, "Noreste ▶"],
    ["forest", 940, 570, "forest_sur", 494, 256, "▼ Sur"],
    ["jade", 620, 150, "jade_norte", 620, 606, "▲ Norte"],
    ["jade", 365, 500, "jade_oeste", 950, 470, "◀ Oeste"],
    ["jade", 1185, 470, "jade_este", 270, 385, "Este ▶"],
    ["lago", 100, 320, "lago_oeste", 1244, 480, "◀ Oeste"],
    ["lago", 820, 200, "lago_norte", 720, 606, "▲ Norte"],
    ["lago", 895, 380, "lago_este", 514, 216, "Este ▶"],
    // v110 (suelo libre en Desierto/Áridas): salidas del centro en
    // hierba SO, cima NE por la escalera y llanura este (Desierto) y
    // puente sur, hierba norte y llanura este (Áridas); antes caían
    // en el lago, la cara del acantilado y la meseta. Las pantallas
    // espejo de arriba mueven igual lo que caía en agua/meseta/tejado
    // volteado (espejo exacto de puntos firmes del centro).
    ["desert", 95, 430, "desert_oeste", 784, 300, "◀ Oeste"],
    ["desert", 1090, 85, "desert_norte", 1185, 681, "▲ Norte"],
    ["desert", 1285, 470, "desert_este", 494, 354, "Este ▶"],
    ["aridas", 255, 565, "aridas_oeste", 844, 540, "◀ Oeste"],
    ["aridas", 605, 85, "aridas_norte", 1000, 376, "▲ Norte"],
    ["aridas", 1010, 445, "aridas_este", 424, 326, "Este ▶"],
  ];
  for(const [from, x, y, to, ax, ay, label] of CENTRE){
    const m = MAPS[from];
    m.exits = m.exits || [];
    if(!m.exits.some(e => e.to === to)) m.exits.push({x, y, to, ax, ay});
    EXITS[from] = EXITS[from] || [];
    if(!EXITS[from].some(e => e[2] === label)) EXITS[from].push([x, y, label]);
  }

  // Posición guardada, validada con los caminos y radios finales (este
  // es el último script): si la zona ya no existe, vuelta al Bosque de
  // Ceniza; si quedó fuera de camino (radio estrechado, camino
  // retrazado), vuelve al camino más cercano en vez de quedarse pegada
  // o de perder la zona al recargar (v104: maps.js validaba antes de
  // que existieran Lago/Jade/Sol y las pantallas nuevas).
  const w = state.w, m = MAPS[w.map];
  if(!m){ w.map = "forest"; w.x = 300; w.y = 645; }
  else if(!walkable(m, w.x, w.y)
     && typeof nearestPathPoint === "function"){
    const p = nearestPathPoint(m, w.x, w.y);
    if(p){ w.x = Math.round(p.x); w.y = Math.round(p.y); }
  }
})();
