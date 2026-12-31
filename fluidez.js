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

// Azure: su nivel en pantalla siempre al día. Solo se toca la última
// casilla (Nv. X); reescribir el textContent de la fila entera aplastaba
// las barras de PV/ATB y dejaba «AZUREPV80 / 80Nv. 1» (v89).
setInterval(() => {
  document.querySelectorAll("#partyBox .prow").forEach(el => {
    const cells = el.querySelectorAll(":scope > span");
    if(cells.length >= 3 && cells[0].textContent.trim() === "AZURE")
      cells[cells.length - 1].textContent = "Nv. " + state.azureLevel;
  });
}, 800);

// Profundidad y lectura: sombra bajo personajes, viñeta suave,
// textos que no vuelan y menú con scroll claro.
const depthStyle = document.createElement("style");
depthStyle.textContent = `
  #world{box-shadow:inset 0 0 120px #000a}
  #sheet{max-height:88dvh!important;overflow-y:auto!important;scrollbar-width:thin}
  #toast{transition:opacity .4s}
`;
document.head.append(depthStyle);
const prevToast = toast;
toast = function(msg){
  prevToast(msg);
  const el = document.getElementById("toast");
  if(el){ el.style.opacity = "1";
    clearTimeout(el._fade);
    el._fade = setTimeout(() => { el.style.opacity = "0"; }, 4200); }
};

// Menú e inventario que caben sin scroll horizontal.
const fit2 = document.createElement("style");
fit2.textContent = `
  #sheet{width:min(94vw,520px)!important;overflow-x:hidden!important}
  #sheet .item{max-width:100%!important}
  #sheet button{max-width:100%!important}
`;
document.head.append(fit2);

// Combates con tensión: enemigos normales con más aguante.
const prevFight = fight;
fight = function(boss){
  const r = prevFight(boss);
  if(state.inBattle && state.enemy && !state.enemy.boss){
    state.enemy.maxHp = Math.round(state.enemy.maxHp * 1.8);
    state.enemy.hp = state.enemy.maxHp;
    if(typeof render === "function") render();
  }
  return r;
};

// Aguante aplicado en vivo y panel siempre dentro de pantalla.
setInterval(() => {
  const sh = document.getElementById("sheet");
  if(sh && sh.innerHTML){ sh.style.width = "min(92vw,520px)";
    sh.style.maxWidth = "92vw"; sh.style.overflowX = "hidden";
    sh.style.left = "50%"; sh.style.transform = "translateX(-50%)"; }
  if(state.inBattle && state.enemy && !state.enemy.boss && !state.enemy._tanky){
    state.enemy._tanky = 1;
    state.enemy.maxHp = Math.round(state.enemy.maxHp * 4);
    state.enemy.hp = state.enemy.maxHp;
    if(typeof render === "function") render();
  }
}, 350);

const fit3 = document.createElement("style");
fit3.textContent = `
  #sheet .item{display:grid!important;grid-template-columns:1fr auto!important;gap:8px!important;width:100%!important;box-sizing:border-box!important}
  #sheet .item>div{min-width:0!important;overflow:hidden!important}
  #sheet .item button{width:auto!important;flex:none!important;padding:6px 10px!important}
`;
document.head.append(fit3);

// Ningún golpe normal remata de una: máximo 40% de PV por impacto.
const prevHit2 = hit;
hit = function(dmg, source){
  if(state.enemy && !state.enemy.boss)
    dmg = Math.min(dmg, Math.ceil(state.enemy.maxHp * .4));
  return prevHit2(dmg, source);
};

const fit4 = document.createElement("style");
fit4.textContent = `
  #sheet, #sheet *{box-sizing:border-box!important}
  #sheet{width:min(92vw,480px)!important;padding:14px!important}
  #sheet .item button{width:auto!important;min-width:84px!important}
`;
document.head.append(fit4);

// Etiquetas del mapa sin solapes: jefes derrotados discretos.
const labelStyle = document.createElement("style");
labelStyle.textContent = `
  .spot-label, .map-label{font-size:11px!important;max-width:38vw!important;
    white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
`;
document.head.append(labelStyle);
setInterval(() => {
  document.querySelectorAll("#world div, .spot-label").forEach(el => {
    if(/derrotad/i.test(el.textContent)) el.style.opacity = ".55";
  });
}, 1000);

// Encuentros con respiro: mínimo 25 segundos entre peleas normales.
let lastFightAt = 0;
const prevFight2 = fight;
fight = function(boss){
  if(!boss && Date.now() - lastFightAt < 25000) return;
  lastFightAt = Date.now();
  return prevFight2(boss);
};

// Azure siempre con su sprite, nunca el símbolo ☽.
const azureRender = render;
render = function(){
  azureRender();
  try {
    const ally = document.getElementById("ally");
    if(ally && typeof azPic === "function" && azPic()
       && !ally.querySelector("img"))
      ally.innerHTML = `<img src="${azPic()}" alt=""><b>Azure</b>`;
  } catch(e) {}
};
setInterval(() => {
  const ally = document.getElementById("ally");
  if(ally && state.inBattle && typeof azPic === "function" && azPic()
     && !ally.querySelector("img"))
    ally.innerHTML = `<img src="${azPic()}" alt=""><b>Azure</b>`;
}, 200);

// Profundidad visual: sombras suaves y atmósfera por zona.
const depth2 = document.createElement("style");
depth2.textContent = `
  #world canvas{filter:saturate(1.08) contrast(1.04)}
  #hero img,#ally img{filter:drop-shadow(0 6px 6px #0009)}
`;
document.head.append(depth2);

// v124: centro X de la cabeza visible de un sprite ya limpio. La caja
// completa del cuerpo incluye cola, alas o arma y desplazaba el nombre
// de la cabeza (v123). Se mide la franja superior (20% del alto visible,
// alfa>16): centroide del grupo denso de columnas. Devuelve fracciones
// [centroCabezaX, arriba, centroCabezaX, abajo] para anclar el nombre.
function headBox(px, W, H){
  let x0=W, y0=H, x1=0, y1=0;
  const rowCount = new Float64Array(H);
  for(let yy=0; yy<H; yy+=2) for(let xx=0; xx<W; xx+=2)
    if(px[(yy*W+xx)*4+3] > 16){
      if(xx<x0)x0=xx; if(xx>x1)x1=xx;
      if(yy<y0)y0=yy; if(yy>y1)y1=yy;
      rowCount[yy] += 2;
    }
  if(x1<=x0) return null;
  // v125: la cabeza empieza donde la fila ya es densa, no en el primer
  // píxel (dish del Kappa, antenas, armas alzadas): con el primer píxel
  // el nombre flotaba muy por encima de la cabeza visible.
  let maxRow=0; for(let yy=y0; yy<=y1; yy+=2) maxRow=Math.max(maxRow,rowCount[yy]);
  let headTop=y0;
  for(let yy=y0; yy<=y1; yy+=2) if(rowCount[yy] >= Math.max(4,maxRow*.18)){ headTop=yy; break; }
  const bandTop = headTop, bandBot = headTop + (y1-headTop)*.16, cols = new Float64Array(W);
  // Columnas enteras: muestrear x de 2 en 2 dejaba las impares a cero,
  // el grupo denso se rompía en columnas sueltas y el centro caía en el
  // borde oeste de la cabeza (etiqueta desplazada al noroeste).
  for(let yy=bandTop; yy<=bandBot; yy+=2)
    for(let xx=x0; xx<=x1; xx++)
      if(px[(yy*W+xx)*4+3] > 16) cols[xx] += 2;
  const rows = Math.max(1, (bandBot-bandTop)/2), need = rows*.25;
  let best=null, s=null;
  for(let xx=0; xx<=W; xx++){
    const on = xx<W && cols[xx] > need;
    if(on && s===null) s=xx;
    if(!on && s!==null){
      let mass=0, mom=0;
      for(let q=s; q<xx; q++){ mass+=cols[q]; mom+=q*cols[q]; }
      if(!best || mass>best[2]) best=[s, xx-1, mass, mom];
      s=null;
    }
  }
  const hx = best && best[2] ? best[3]/best[2] : (x0+x1)/2;
  return [hx/W, headTop/H, hx/W, y1/H];
}

// Jefes con su sprite en el mapa, sin fondo negro y nombre encima.
// Solo se dibuja el jefe que está en pantalla: antes la etiqueta de un jefe
// lejano se pegaba al borde superior, bajo el HUD, y se veían nombres de
// jefes ocultos y de signos del Zodiaco aún no alcanzados (spoiler).
(function(){
  const cache = {}, prev = draw;
  draw = function(){
    prev();
    if(typeof BOSSES === "undefined" || typeof bossImg !== "function") return;
    const w = state.w, c = cv.getContext("2d"), k = cv.width / vw;
    const ox = Math.max(0, Math.min(1344 - vw, w.x - vw/2));
    const oy = Math.max(0, Math.min(756 - vh, w.y - vh/2));
    const done = state.bossesDone || {};
    const zodDone = BOSSES.filter(b => b.kind === "zodiaco" && done[b.id]).length;
    // v123: el más cercano manda también entre jefes (tope de etiquetas).
    for(const b of [...BOSSES].sort((p,q)=>
        Math.hypot(p.x-w.x,p.y-w.y)-Math.hypot(q.x-w.x,q.y-w.y))){
      if(b.zone !== w.map) continue;
      const defeated = !!done[b.id];
      // Incógnita: lo no descubierto no se anuncia en el mapa.
      if(!defeated && b.kind === "oculto"
         && typeof bossUnlocked === "function" && !bossUnlocked(b)) continue;
      if(!defeated && b.kind === "final"
         && typeof bossUnlocked === "function" && !bossUnlocked(b)) continue;
      if(!defeated && b.kind === "zodiaco" && b.order > zodDone) continue;
      const h = 64 * k, a = (b.x - ox) * k, bb = (b.y - oy) * k;
      // Fuera de pantalla: ni sprite ni etiqueta pegada al borde.
      if(a < -h || a > cv.width + h || bb < -h || bb > cv.height + h) continue;
      const src = bossImg(b);
      if(!src) continue;
      let im = cache[b.id];
      if(!im){
        const raw = new Image();
        raw.onload = () => {
          const cc = document.createElement("canvas");
          cc.width = raw.naturalWidth; cc.height = raw.naturalHeight;
          const g = cc.getContext("2d");
          g.drawImage(raw, 0, 0);
          try{
            // Recorte desde los bordes (v92): las hojas de jefes traen fondo
            // azul marino (0,2,22) sin alfa. El umbral anterior lo dejaba al
            // ~15% y se veía un rectángulo oscuro tras el jefe; subir el
            // umbral se comía el sprite (la araña lunar, las capas). Aquí
            // solo se borra el fondo conectado con el borde de la celda
            // (azul marino o casi negro, máximo 32), así el interior oscuro
            // del jefe queda entero. Probado fuera del juego sobre Custodio,
            // Raíz, araña lunar, Fenrir, Kappa, Tanuki, Boitatá y Anubis.
            // v98: la telaraña de la Araña Monstruosa (j0-3) encierra bolsas
            // de fondo que no tocan el borde y quedaban como rectángulo
            // oscuro. El azul marino exacto de las hojas (b>=r+8, b>=g+8,
            // máximo 32) se borra también encerrado; el casi negro neutro
            // sigue borrándose solo desde el borde, para no agujerear capas
            // ni sombras del propio jefe. Probado fuera del juego sobre la
            // celda j0-3: bolsas fuera, sprite entero.
            const W = cc.width, H = cc.height;
            const d = g.getImageData(0, 0, W, H), px = d.data;
            let transparent = 0;
            for(let i = 3; i < px.length; i += 4) if(px[i] < 255) transparent++;
            if(transparent < W * H * .01){ // si ya trae alfa, no se toca
              const bg = i => {
                const r = px[i], gg = px[i+1], b = px[i+2];
                const m = Math.max(r, gg, b);
                return px[i+3] > 0 && m <= 32
                  && ((b >= r + 8 && b >= gg + 8)
                      || m - Math.min(r, gg, b) <= 14);
              };
              const seen = new Uint8Array(W * H), stack = [];
              const seed = (x, y) => {
                const p = y * W + x;
                if(!seen[p] && bg(p * 4)){ seen[p] = 1; stack.push(p); }
              };
              for(let x = 0; x < W; x++){ seed(x, 0); seed(x, H - 1); }
              for(let y = 0; y < H; y++){ seed(0, y); seed(W - 1, y); }
              while(stack.length){
                const p = stack.pop(), x = p % W, y = (p / W) | 0;
                if(x > 0) seed(x - 1, y);
                if(x < W - 1) seed(x + 1, y);
                if(y > 0) seed(x, y - 1);
                if(y < H - 1) seed(x, y + 1);
              }
              const navy = i => {
                const r = px[i], gg = px[i+1], b = px[i+2];
                return px[i+3] > 0 && Math.max(r, gg, b) <= 32
                  && b >= r + 8 && b >= gg + 8;
              };
              const gone = new Uint8Array(W * H);
              for(let p = 0; p < W * H; p++)
                if(seen[p] || navy(p * 4)) gone[p] = 1;
              for(let p = 0; p < W * H; p++){
                const i = p * 4;
                if(gone[p]){ px[i+3] = 0; continue; }
                // Borde suave: el halo azulado pegado al fondo se funde.
                const x = p % W, y = (p / W) | 0;
                const near = (x > 0 && gone[p-1]) || (x < W-1 && gone[p+1])
                  || (y > 0 && gone[p-W]) || (y < H-1 && gone[p+W]);
                const r = px[i], gg = px[i+1], b = px[i+2];
                const m = Math.max(r, gg, b);
                if(near && m < 75 && (b >= r + 8 || m - Math.min(r, gg, b) <= 14))
                  px[i+3] = Math.round(px[i+3]
                    * Math.max(0, Math.min(1, (m - 28) / 47)));
              }
              g.putImageData(d, 0, 0);
            }
            // v124: centro de la cabeza visible del sprite ya limpio
            // (headBox), no la caja del cuerpo entero: cola/alas/arma
            // desplazaban el nombre. Las hojas traen transparente
            // arriba y el nombre flotaba lejos de la cabeza.
            const hb = headBox(px, W, H);
            if(hb) cc._bbox = hb;
          }catch(e){}
          cache[b.id] = cc;
        };
        raw.src = src; cache[b.id] = raw; continue;
      }
      if(!im.width) continue;
      c.save();
      if(defeated) c.globalAlpha = .82; // v122: vencido pero visible (la Araña quedaba solo-etiqueta con .4)
      c.fillStyle = "#0007";
      c.beginPath(); c.ellipse(a, bb, h*.3, h*.09, 0, 0, 7); c.fill();
      c.drawImage(im, a - h/2, bb - h, h, h);
      c.restore();
      // v122: como los vecinos, el nombre solo cerca de Nero y centrado
      // sobre el sprite, sin desplazarlo buscando hueco (Kappa quedaba
      // desplazado en su puente); si no cabe entero o pisa otra etiqueta,
      // se omite. El sprite se ve de lejos; el nombre, al acercarse.
      if(Math.hypot(b.x - w.x, b.y - w.y) > 220) continue;
      const locked = !defeated && typeof bossUnlocked === "function" && !bossUnlocked(b);
      const label = (defeated ? "✓ " : locked ? "🔒 " : "⚔ ") + b.name;
      c.textAlign = "center"; c.textBaseline = "alphabetic";
      labelFont(c, label, 11, k);
      const nw = c.measureText(label).width/2 + 10*k; // margen: el glifo ⚔ mide más al pintar
      const vb = im._bbox || [0, 0, 1, 1];
      const tx = a + ((vb[0] + vb[2]) / 2 - .5) * h;
      let ty = bb - h + vb[1] * h - 4*k; // v125: pegada a la cabeza visible
      // v126: si la etiqueta cae bajo la barra de misión/HUD (Araña al
      // norte del Bosque) bajaba a 95k, pero el playtest v126 la siguió
      // viendo recortada por la barra. v127: va bajo los pies del
      // sprite, entera y legible, nunca bajo el HUD ni sobre la cabeza.
      // v128: con los pies muy arriba (bb pequeño) «bajo los pies»
      // seguía bajo el HUD: mínimo 96k, ya fuera de la barra. Y sin
      // caja oscura tras el nombre: contorno de texto, como debe
      // leerse un jefe (sprite entero, un solo nombre, sin fondo).
      if(ty < 140*k) ty = Math.max(bb + 17*k, 96*k);
      if(tx - nw < 2*k || tx + nw > cv.width - 2*k || ty > cv.height - 70*k) continue;
      if(!labelFree(tx, ty, nw, 8*k, k)) continue;
      // v130: el nombre no cae sobre otro sprite (Nero/Azure/vecino).
      if(typeof labelHitsSprite === "function"
         && labelHitsSprite(tx, ty, nw, 8*k, k, b.name)) continue;
      if(!claimLabel("boss")) continue;
      labelBoxes.push([tx, ty, nw, 8*k]);
      queueLabel(() => { labelFont(c, label, 11, k);
        c.textAlign = "center"; c.textBaseline = "alphabetic";
        c.lineWidth = 3*k; c.strokeStyle = "#000c"; c.lineJoin = "round";
        c.strokeText(label, tx, ty);
        c.fillStyle = defeated ? "#b9d9a8" : "#ffe9a8";
        c.fillText(label, tx, ty); });
    }
  };
  drawMap = draw;
  setInterval(() => { if(!state.inBattle) draw(); }, 250);
})();
