// Controles: movimiento suave, cámara más amplia y botones A/B.
// Capa de Snow sobre cronicas.js: se carga la última y parchea guardando lo anterior.
// Idea clave: caminar ya no interactúa. Hablar, viajar, abrir cofres, usar el
// altar/moras o desafiar a Fenrir solo ocurre al pulsar A cerca del objetivo.

// ---------- Caminos más anchos y puntos alcanzables ----------
// El radio original (25-38) dejaba al personaje atascado en los bordes.
for(const m of Object.values(MAPS)) m.r = Math.round((m.r || 28) * 1.55) + 4;
// El mercader de Puerto Lunaria quedaba a ~46px del camino: se le cose un ramal.
if(MAPS.village){
  MAPS.village.paths.push("430,500 470,470 500,540");
  MAPS.village.seg.push([[430,500],[470,470]], [[470,470],[500,540]]);
}
// Las moras de (200,650) coincidían con la salida a Puerto Lunaria y quedaban
// tapadas por ella: se mueven unos pasos al norte del camino.
for(const s of SPOTS) if(s[0] === "b" && s[1] === 200 && s[2] === 650){ s[1] = 285; s[2] = 618; }

// ---------- Cámara: se ve más mapa, sobre todo en vertical ----------
// Antes vh=600 en vertical; ahora 720 (el mapa mide 756 de alto). El personaje
// sigue legible porque el lienzo escala con vw.
const ctrlSize = size;
size = function(){
  const a = (window.innerWidth || 400) / (window.innerHeight || 800);
  vh = a < 1 ? 720 : 520;
  vw = Math.min(1120, vh * a);
  if(vw > 1120) vw = 1120;
  vh = Math.min(756, vw / a);
  cv.width = Math.min(1400, Math.round(vw * 2.6));
  cv.height = Math.round(cv.width / a);
};
size();

// ---------- Geometría de caminos: punto más cercano y deslizamiento ----------
function nearestPathPoint(m, x, y){
  let best = null, bestD = Infinity;
  for(const [[ax,ay],[bx,by]] of m.seg){
    const dx = bx-ax, dy = by-ay;
    const t = Math.max(0, Math.min(1, ((x-ax)*dx + (y-ay)*dy) / (dx*dx + dy*dy || 1)));
    const px = ax + dx*t, py = ay + dy*t, d = Math.hypot(x-px, y-py);
    if(d < bestD){ bestD = d; best = {x:px, y:py, d}; }
  }
  return best;
}
function tryMove(m, w, dx, dy, s){
  // Si una partida antigua o una llegada te dejó fuera del camino, primero
  // vuelve a él en vez de quedarte pegado sin poder moverte.
  if(!walkable(m, w.x, w.y)){
    const home = nearestPathPoint(m, w.x, w.y);
    if(home){
      const gx = home.x-w.x, gy = home.y-w.y, gd = Math.hypot(gx, gy) || 1;
      const step = Math.min(s, gd);
      w.x += gx/gd*step; w.y += gy/gd*step;
      return true;
    }
  }
  const tries = [[dx, dy], [dx*.5, dy*.5]];
  for(const [tx,ty] of tries){
    if(!tx && !ty) continue;
    const nx = w.x + tx*s, ny = w.y + ty*s*.92;
    if(walkable(m, nx, ny)){ w.x = nx; w.y = ny; return true; }
  }
  // Asistencia de esquina: si el destino está justo fuera del camino, desliza
  // hacia el punto transitable más cercano en vez de pararte en seco.
  const near = nearestPathPoint(m, w.x + dx*s, w.y + dy*s*.92);
  if(near && near.d <= m.r + s){
    const gx = near.x - w.x, gy = near.y - w.y, gd = Math.hypot(gx, gy);
    if(gd > .5){
      const step = Math.min(s, gd);
      const nx = w.x + gx/gd*step, ny = w.y + gy/gd*step;
      if(walkable(m, nx, ny) && (Math.abs(nx-w.x) > .01 || Math.abs(ny-w.y) > .01)){
        w.x = nx; w.y = ny; return true;
      }
    }
  }
  return false;
}

// ---------- Qué hay cerca para interactuar con A ----------
// v143: al llegar a una zona (viaje o Continuar) el aviso de la salida
// junto a la que aterrizas no salta de inmediato (playtest v142: en el
// Bosque salía «Viajar: Puerto Lunaria» al llegar, con riesgo de vuelta
// accidental al pulsar A). Esa salida queda suprimida hasta alejarse
// más allá de su radio + 24px; al volver a acercarse avisa como siempre
// y la A viaja igual. Solo salidas: NPC/cofres/moras no se suprimen.
let arrivalPending = state.w ? {map:state.w.map, x:state.w.x, y:state.w.y} : null;
const suppressedExits = [];
const prevTravel143 = travel;
travel = function(to, name){
  arrivalPending = {map:to.map, x:to.x, y:to.y};
  return prevTravel143(to, name);
};
function nearestInteractable(){
  if(state.inBattle || loading || sheet.open) return null;
  const w = state.w, found = [];
  if(arrivalPending && (arrivalPending.map !== w.map ||
      Math.hypot(w.x-arrivalPending.x, w.y-arrivalPending.y) > 48))
    arrivalPending = null;
  const add = (kind, label, x, y, radius, bonus, act) => {
    const d = Math.hypot(w.x-x, w.y-y);
    if(kind === "exit"){
      const key = w.map + "|" + label + "|" + x + "|" + y;
      const at = suppressedExits.indexOf(key);
      // Solo si aterrizas pegado a la salida (<=64px): en la Posada se
      // llega a 80px de la puerta con radio 95 y suprimirla obligaba a
      // alejarse y volver para salir (auditoria v143).
      // v144: la puerta de la Posada no se suprime: al salir de la
      // Posada se llega a 60px de la puerta y reentrar con A es lo
      // normal en un FF; suprimirla obligaba a alejarse y volver.
      if(arrivalPending && d < radius && d <= 64 && at < 0
          && label !== "Viajar: Posada") suppressedExits.push(key);
      else if(at >= 0 && d > radius + 24) suppressedExits.splice(at, 1);
      if(suppressedExits.includes(key)) return;
    }
    if(d < radius) found.push({kind, label, d:d-bonus, act});
  };
  for(const n of NPCS){
    if(n[2] !== w.map || n[5] === null) continue;
    add("npc", "Hablar: " + n[1], n[3], n[4], 60, 12, () => {
      talking = n; dir = target = null;
      if(typeof n[5] === "number") talk[n[5]]();
      else panel(`<img class="portrait" src="${npcFace(n[0])}" alt=""><h2>${n[1]}</h2><p>«${n[5]}»</p>`);
    });
  }
  if(w.map === "inn")
    add("npc", "Hablar: Posadera Nela", 920, 600, 60, 12, () => { dir = target = null; talk[2](); });
  if(w.map === "forest")
    add("exit", "Entrar: Santuario de Fenrir", 466, 168, 58, 4,
      () => travel({map:"arena", x:672, y:700}, "Santuario de Fenrir"));
  if(w.map === "arena"){
    if(!state.fenrirDown)
      add("boss", "Desafiar a Fenrir", 672, 330, 82, 8, () => {
        state.w.y = 450; trail = []; target = dir = null; fight(true);
      });
    add("exit", "Salir: Bosque de Ceniza", 672, 735, 58, 4,
      () => travel({map:"forest", x:466, y:215}, "Bosque de Ceniza"));
  }
  const m = MAPS[w.map];
  for(const e of (m && m.exits) || []){
    // v126: en mapas de tiles el aviso salta pegado a la salida (46px),
    // no a 95px: en el puente sur del Bosque saltaba «Viajar: Bosque de
    // Jade» y detrás de la Posada saltaba el aviso de la Posada. La
    // puerta de la Posada además solo avisa por delante (sur), nunca
    // desde detrás del tejado. Otras zonas conservan su radio.
    if(e.to === "inn" && w.y < e.y - 6) continue;
    // v127: la salida oeste de Puerto (al Bosque, extremo del
    // sendero) avisa desde 70px: antes solo saltaba pegado al poste.
    // v128: la salida norte a Puerto del Sol (228,84) avisa desde
    // 84px llegando por la hierba/sendero norte (w.y<=e.y+12), pero
    // solo 46px desde la calle este-oeste del sur, para que no salte
    // paseando por la calle ni se mezcle con la salida oeste (70px,
    // a 168px: las zonas no se solapan).
    const wide = (w.map === "village" && e.to === "forest") || (w.map === "forest" && e.to === "village"); // v129: ida tambien legible (46px se perdia tras el joystick)
    const north = w.map === "village" && e.to === "sol" && w.y <= e.y + 12;
    // v130: la salida Bosque<->Puerto manda sobre las moras cercanas
    // (playtest v129: justo al este del rótulo salía «Recoger moras» y
    // robaba la A en el camino de salida). Bono amplio solo en esa
    // salida; las moras además se recogen desde más cerca (abajo).
    // v144: radio tile 46->60px. 46 era menor que una casilla
    // (48px): de pie en la casilla contigua al cartel de Jade
    // (696,552) o Ruinas (1200,642) no salía aviso (playtest v143,
    // medido: aviso a d<46, nada a d=46 en las 4 direcciones). La
    // Posada avisa a 68px solo por delante: delante caminable
    // y>=580, puerta y=540, a 40-60px; con 46 no avisaba llegando.
    add("exit", "Viajar: " + NAMES_M[e.to], e.x, e.y,
      wide ? 76 : north ? 84 : e.to === "inn" ? 68 : m.tileGrid ? 60 : 95,
      wide ? 30 : 4,
      () => travel({map:e.to, x:e.ax, y:e.ay}, NAMES_M[e.to]));
  }
  if(w.map === "forest"){
    for(const [t,x,y] of SPOTS){
      if(t !== "altar" && state.found[x]) continue;
      const label = t === "chest" ? "Abrir cofre" : t === "altar" ? "Usar altar" : "Recoger moras";
      // v130: moras desde 40px (antes 52): el arbusto junto a la
      // salida a Puerto ya no se ofrece desde el camino de salida.
      add("spot", label, x, y, t === "b" ? 40 : 52, 0, () => {
        if(t !== "altar") state.found[x] = 1;
        if(t === "b"){ state.hp = Math.min(state.maxHp, state.hp+25); state.essence += 8;
          toast("Moras: +25 HP y +8 MP"); }
        else if(t === "chest"){ state.items.potion += 2; state.items.ether++; state.items.elixir++;
          toast("Cofre: 2 pociones, 1 éter y 1 elixir"); }
        else { state.hp = state.maxHp; state.azureHp = state.azureMaxHp;
          state.essence = 50 + state.level*10; toast("El altar restaura tus fuerzas"); }
        render(); saveQuiet();
      });
    }
  }
  found.sort((a,b) => a.d - b.d);
  return found[0] || null;
}
function pressA(){
  const it = nearestInteractable();
  if(it){ it.act(); updateHint(true); return true; }
  return false;
}
// Compatibilidad: use() ya no se llama al caminar; si algo lo llama, es pulsar A.
use = function(){ return pressA(); };

// Encuentros aleatorios al caminar: como antes, sin interacción automática.
function tickEncounters(){
  const w = state.w;
  if(w.map === "forest"){
    if(walked > 2600 && Math.random() < .005){
      walked = 0; target = dir = null;
      state.found = {...state.found};
      for(const [t,x] of SPOTS) if(t !== "chest" && Math.random() < .4) delete state.found[x];
      fight(false);
    }
  } else if(!["city","castle","village","inn","arena"].includes(w.map)
      && walked > 3000 && Math.random() < .005){
    walked = 0; target = dir = null; fight(false);
  }
}

// ---------- Botones A / B y pista de interacción ----------
const ctrlStyle = document.createElement("style");
ctrlStyle.textContent = `
#abBtns{position:fixed;z-index:7;right:14px;bottom:calc(18px + env(safe-area-inset-bottom));
 display:flex;align-items:flex-end;gap:10px;touch-action:none;user-select:none;-webkit-user-select:none}
#abBtns button{border-radius:50%;color:#fff;font-weight:800;border:3px solid #b8bcd8;
 background:linear-gradient(#2a3a9cdd,#0c1248dd);box-shadow:0 3px 10px #000a,inset 0 0 0 2px #6a6a9a;
 text-shadow:1px 1px 0 #000;touch-action:none}
#btnA{width:76px;height:76px;font-size:26px;margin-bottom:26px}
#btnB{width:62px;height:62px;font-size:21px;opacity:.92}
#btnA.ready{background:linear-gradient(#7a3ad0ee,#2a0c5cee);border-color:#ffe08a;
 box-shadow:0 0 18px #a86fffcc,0 3px 10px #000a}
#abBtns button:active{transform:scale(.94)}
#interactHint{position:fixed;z-index:7;right:16px;bottom:calc(118px + env(safe-area-inset-bottom));
 max-width:52vw;padding:7px 10px;color:#ffe08a;background:#101a60dd;border:2px solid #b8bcd8;
 border-radius:10px;font-size:13px;font-weight:700;pointer-events:none;display:none;text-shadow:1px 1px 0 #000}`;
document.body.append(ctrlStyle);
const abBtns = document.createElement("div");
abBtns.id = "abBtns";
abBtns.innerHTML = `<button id="btnB" aria-label="Cancelar o correr">B</button>
  <button id="btnA" aria-label="Interactuar">A</button>`;
document.body.append(abBtns);
const interactHint = document.createElement("div");
interactHint.id = "interactHint";
document.body.append(interactHint);
const btnA = document.getElementById("btnA"), btnB = document.getElementById("btnB");
let running = false, lastHint = "";
function updateHint(force){
  const it = nearestInteractable();
  const text = it ? "A · " + it.label : "";
  if(force || text !== lastHint){
    lastHint = text;
    interactHint.textContent = text;
    interactHint.style.display = text ? "block" : "none";
    btnA.classList.toggle("ready", !!it);
  }
  abBtns.style.display = state.inBattle ? "none" : "flex";
  if(state.inBattle) interactHint.style.display = "none";
}
function pressB(){
  if(sheet.open){ sheet.close(); updateHint(true); return true; }
  return false;
}
btnA.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); pressA(); });
btnB.addEventListener("pointerdown", e => {
  e.preventDefault(); e.stopPropagation();
  if(!pressB()) running = true;
});
for(const ev of ["pointerup","pointercancel","pointerleave"])
  btnB.addEventListener(ev, () => { running = false; });

// ---------- Entrada: cruceta multitáctil, teclado y tap-to-move ----------
const padHeld = new Map(), keysHeld = new Set();
document.querySelectorAll(".pad button").forEach(b => {
  const v = b.dataset.d.split(",").map(Number);
  b.onpointerdown = e => { e.preventDefault(); padHeld.set(e.pointerId, v); target = null; };
  const release = e => padHeld.delete(e.pointerId);
  b.onpointerup = b.onpointercancel = b.onpointerleave = release;
});
const KEY_DIRS = {ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0],
  w:[0,-1], s:[0,1], a:[-1,0], d:[1,0], W:[0,-1], S:[0,1], A:[-1,0], D:[1,0]};
addEventListener("keydown", e => {
  if(e.target && /TEXTAREA|INPUT/.test(e.target.tagName)) return;
  if(KEY_DIRS[e.key]){ keysHeld.add(e.key); target = null; e.preventDefault(); }
  else if((e.key === "e" || e.key === "E" || e.key === "Enter" || e.key === "z" || e.key === "Z") && !e.repeat) pressA();
  else if(e.key === "Escape" || e.key === "b" || e.key === "B"){
    if(!e.repeat && !pressB()) running = true;
  } else if(e.key === "Shift") running = true;
});
addEventListener("keyup", e => {
  keysHeld.delete(e.key);
  if(e.key === "b" || e.key === "B" || e.key === "Shift") running = false;
});
addEventListener("blur", () => { keysHeld.clear(); padHeld.clear(); running = false; });
function inputVector(){
  // Movimiento lineal tipo FF: solo arriba/abajo/izquierda/derecha, sin
  // diagonales. Si se pulsan dos ejes, manda el último pulsado.
  let last = null;
  for(const v of padHeld.values()) last = v;
  for(const k of keysHeld){ const v = KEY_DIRS[k]; if(v) last = v; }
  return last ? [last[0], last[1]] : null;
}
let tapStart = 0, tapMoved = false;
function aimAt(e){
  const r = cv.getBoundingClientRect(), w = state.w;
  const ox = Math.max(0, Math.min(1344-vw, w.x-vw/2));
  const oy = Math.max(0, Math.min(756-vh, w.y-vh/2));
  let tx = ox + (e.clientX-r.left)/r.width*vw;
  let ty = oy + (e.clientY-r.top)/r.height*vh;
  // Si tocas fuera del camino, el destino se pega al punto transitable cercano.
  const m = MAPS[w.map], near = m && nearestPathPoint(m, tx, ty);
  if(near && near.d > m.r){ tx = near.x; ty = near.y; }
  target = {x:tx, y:ty};
}
cv.onpointerdown = e => {
  if(state.inBattle || sheet.open) return;
  cv.setPointerCapture(e.pointerId); tapStart = Date.now(); tapMoved = false; aimAt(e);
};
cv.onpointermove = e => { if(target && tapStart){ tapMoved = true; aimAt(e); } };
cv.onpointerup = e => {
  // Toque corto: queda marcado el destino. Mantener y soltar: te paras.
  if(Date.now() - tapStart > 280) target = null;
  tapStart = 0;
};
cv.onpointercancel = () => { target = null; tapStart = 0; };

// ---------- Bucle de movimiento nuevo ----------
loop = function(now){
  const dt = Math.min(40, now - last); last = now;
  if(!state.inBattle && !loading && MAPS[state.w.map] && !sheet.open){
    const w = state.w, m = MAPS[w.map];
    let dx = 0, dy = 0;
    const iv = inputVector();
    if(iv){ [dx, dy] = iv; dir = iv; }
    else if(target){
      dx = target.x - w.x; dy = target.y - w.y;
      const d = Math.hypot(dx, dy);
      if(d < 7){ dx = dy = 0; target = null; dir = null; }
      else if(Math.abs(dx) >= Math.abs(dy)){ dx = Math.sign(dx); dy = 0; dir = [dx, dy]; }
      else { dy = Math.sign(dy); dx = 0; dir = [dx, dy]; }
    } else dir = null;
    if(Math.abs(dx) > .3) face = dx < 0 ? -1 : 1;
    if(dx || dy){
      const s = dt * (running ? .27 : .165);
      if(tryMove(m, w, dx, dy, s)){
        walked += s;
        trail.push({x:w.x, y:w.y});
        if(trail.length > 7) trail.shift();
        tickEncounters();
        if(now - saved > 1000){ saved = now; saveQuiet(); }
      } else if(target && !iv){
        // Destino inalcanzable tras deslizar: se abandona para no quedarse pegado.
        const near = nearestPathPoint(m, w.x, w.y);
        if(!near || Math.hypot(target.x-w.x, target.y-w.y) < m.r) target = null;
      }
    }
    draw();
  }
  updateHint();
  requestAnimationFrame(loop);
};
draw();
updateHint(true);
