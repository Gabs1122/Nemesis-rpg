// Cinemáticas in-engine (Gabriel, 2026-12-28): las escenas de historia se
// representan con el propio juego como base — Nero, Azure, NPC y jefes se
// mueven por waypoints sobre el mapa real, la cámara sigue a Nero, el
// diálogo va sincronizado en una caja inferior con bandas de cine, A
// avanza y B salta. Sin vídeo externo. Plantilla: CINE_SCRIPTS[capítulo]
// define mapa y pasos {move:{actor:[x,y]}, say:[quien,texto], wait:ms};
// los capítulos sin guion usan la plantilla genérica en la zona actual.
// Al terminar o saltar se restaura posición, estela y NPC: sin softlock.

const cineStyle = document.createElement("style");
cineStyle.textContent = `
#cineBarTop,#cineBarBot{position:fixed;left:0;right:0;height:9vh;background:#000;z-index:40;display:none;pointer-events:none}
#cineBarTop{top:0}#cineBarBot{bottom:0}
#cineBox{pointer-events:none;position:fixed;left:4vw;right:4vw;bottom:calc(10vh + 10px);z-index:41;display:none;
 background:linear-gradient(180deg,#2b3fa8ee,#0b1448ee);border:3px solid #e8e8f8;border-radius:10px;
 color:#fff;text-shadow:1px 2px 0 #000;padding:14px 16px;font-size:17px;line-height:1.5}
#cineBox b{color:#ffe9a8}
#cineBox small{display:block;margin-top:8px;color:#cfcfe8;font-size:12px;text-align:right}
#cineTitle{pointer-events:none;position:fixed;left:0;right:0;top:11vh;z-index:41;display:none;text-align:center;
 color:#ffe9a8;font-size:clamp(20px,5vw,34px);letter-spacing:.12em;text-shadow:0 2px 12px #000}`;
document.head.append(cineStyle);
const cineEls = {};
for(const id of ["cineBarTop","cineBarBot","cineBox","cineTitle"]){
  cineEls[id] = document.createElement("div"); cineEls[id].id = id;
  document.body.append(cineEls[id]);
}
let cineActive = false, cineSkip = false, cineAdvance = null;
const cineWait = ms => new Promise(res => {
  const t = setTimeout(res, ms);
  cineAdvance = () => { clearTimeout(t); res(); };
});
function cineSay(who, text){
  cineEls.cineBox.innerHTML = `<b>${escapeHtml(who)}:</b> ${escapeHtml(text)}`
    + `<small>A · seguir&ensp;B · saltar escena</small>`;
  cineEls.cineBox.style.display = "block";
  return cineWait(3400);
}
// Actores: nero = state.w (la cámara lo sigue), azure = estela, npc = entrada
// de NPCS movida temporalmente, jefe = sprite extra dibujado tras draw().
let cineBossActor = null;
const cineDraw = draw;
draw = function(){
  cineDraw();
  if(!cineBossActor) return;
  const w = state.w, c = cv.getContext("2d"), k = cv.width / vw;
  const ox = Math.max(0, Math.min(1344 - vw, w.x - vw/2));
  const oy = Math.max(0, Math.min(756 - vh, w.y - vh/2));
  const a = cineBossActor, x = (a.x - ox) * k, y = (a.y - oy) * k, h = 110 * k;
  const img = bossImg(bossById(a.id));
  if(img){ const im = new Image(); im.src = img;
    if(im.complete) c.drawImage(im, x - h/2, y - h, h, h); }
  c.font = `bold ${13*k}px serif`; c.textAlign = "center";
  c.fillStyle = "#fff"; c.shadowColor = "#000"; c.shadowBlur = 6;
  c.fillText(a.name, x, y - h - 8*k); c.shadowBlur = 0;
};
drawMap = draw;
async function cineMove(actor, tx, ty, speed){
  const get = () => actor === "nero" ? state.w
    : actor === "azure" ? (trail[0] || (trail[0] = {x:state.w.x-30, y:state.w.y+8}))
    : actor.ref;
  const p = get(), sx = p.x, sy = p.y;
  const dist = Math.hypot(tx - sx, ty - sy), ms = Math.max(350, dist / (speed || .16));
  const t0 = performance.now();
  while(!cineSkip){
    const t = Math.min(1, (performance.now() - t0) / ms);
    const e = t < .5 ? 2*t*t : 1 - Math.pow(-2*t + 2, 2) / 2;
    p.x = sx + (tx - sx) * e; p.y = sy + (ty - sy) * e;
    if(actor === "nero"){ walked += dist * .02; if(Math.abs(tx-sx) > 4) face = tx < sx ? -1 : 1;
      trail[0] = {x:p.x - 34, y:p.y + 10}; }
    draw();
    if(t >= 1) break;
    await new Promise(r => requestAnimationFrame(r));
  }
  p.x = tx; p.y = ty; draw();
}
// Guiones de capítulos clave; el resto usa la plantilla genérica.
const CINE_SCRIPTS = {
  1:{map:"village", start:[330,470], steps:[
    {move:{nero:[440,400]}},
    {say:["Azure","«Hueles a ceniza y a algo más viejo. Yo te encontré primero, Nero. Recuérdalo.»"]},
    {move:{npc:["Anciano mentor",500,375]}},
    {say:["Anciano Oren","«Segador… Chronos se rompió en siete fragmentos. Si El Vacío los reúne, el tiempo se detendrá para siempre.»"]},
    {say:["Nero","«No recuerdo ni mi nombre. Solo… hambre.»"]},
    {say:["Azure","«Eso es Gula. Y yo marco el paso hasta que recuerdes quién eres.»"]}]},
  3:{map:"arena", start:[672,640], boss:{id:"fenrir",name:"Fenrir Ancestral",x:672,y:330}, steps:[
    {move:{nero:[672,500]}},
    {say:["Azure","«Fenrir no guarda el fragmento de ti. Te lo guarda a ti. Hay una diferencia.»"]},
    {move:{nero:[672,445]}},
    {say:["Nero","«¿Y si no paso su prueba?»"]},
    {say:["Azure","«Pasarás. Yo no sigo a cobardes.»"]}]},
  13:{map:"ice", start:[655,560], boss:{id:"sacerdotisa-luna",name:"Sacerdotisa de la Luna",x:655,y:375}, steps:[
    {move:{nero:[655,470]}},
    {say:["Azure","«Si esa soy yo… entonces yo decidí olvidarlo.»"]},
    {say:["Nero","«No tienes que hacerlo sola.»"]},
    {move:{azure:[620,440]}},
    {say:["Azure","«Lo sé. Por eso te elegí. Ayúdame a recordarlo, Nero.»"]}]},
  17:{map:"sombras", start:[672,620], boss:{id:"vacio",name:"El Vacío",x:672,y:400}, steps:[
    {move:{nero:[672,510]}},
    {say:["El Vacío","«Si nada cambia, nada muere. Déjame salvarte de perder.»"]},
    {say:["Azure","«No estoy a tu lado porque deba, Nero. Estoy porque quiero. Ahora, a por él.»"]},
    {move:{nero:[672,475]}},
    {say:["Nero","«Cambiar también es vivir. Y pienso vivir.»"]}]},
  18:{map:"ancestral", start:[672,640], steps:[
    {move:{nero:[672,500]}},
    {say:["Azure","«Cuando el tiempo se rompió, buscaron un salvador. Encontraron algo capaz de devorar dioses.»"]},
    {say:["Nero","«¿Y qué encontraron además?»"]},
    {say:["Azure","«Una loba que lo quiere. Ven, sin prisa, por fin.»"]}]},
};
async function playCine(n, ch, lines){
  if(cineActive) return;
  cineActive = true; cineSkip = false;
  const script = CINE_SCRIPTS[n];
  const savedW = {...state.w}, savedTrail = trail.map(p => ({...p})), savedFace = face;
  const npcBackup = [];
  dir = target = null;
  try{
    if(script){
      state.w = {map:script.map, x:script.start[0], y:script.start[1]};
      trail = [{x:script.start[0]-34, y:script.start[1]+10}];
      if(script.boss) cineBossActor = {...script.boss};
    }
    for(const id of Object.keys(cineEls)) cineEls[id].style.display = "block";
    cineEls.cineBox.style.display = "none";
    cineEls.cineTitle.textContent = `Capítulo ${n} · ${ch.title}`;
    draw();
    await cineWait(1600);
    cineEls.cineTitle.style.display = "none";
    const steps = script ? script.steps
      : lines.flatMap(([who, text]) => [{say:[who, text]}]);
    if(!script){ // plantilla genérica: Azure rodea a Nero, diálogo en escena
      const w = state.w;
      await cineMove("azure", w.x + 40, w.y + 6);
    }
    for(const step of steps){
      if(cineSkip) break;
      if(step.move) for(const [actor, dest] of Object.entries(step.move)){
        if(actor === "npc"){
          const npc = NPCS.find(x => x[1] === dest[0]);
          if(npc){ npcBackup.push([npc, npc[3], npc[4]]);
            await cineMove({ref:{get x(){return npc[3]}, set x(v){npc[3]=v},
              get y(){return npc[4]}, set y(v){npc[4]=v}}}, dest[1], dest[2]); }
        } else await cineMove(actor, dest[0], dest[1]);
      }
      if(step.say && !cineSkip) await cineSay(step.say[0], step.say[1]);
      if(step.wait && !cineSkip) await cineWait(step.wait);
    }
    if(!cineSkip) await cineSay("☞ Objetivo", ch.goal
      + ` · Fragmentos de Chronos: ${state.quest.fragments.length}/7`);
  } finally {
    // Restaurar siempre: saltar o terminar nunca deja al jugador atrapado.
    state.w = savedW; trail = savedTrail; face = savedFace; cineBossActor = null;
    for(const [npc, x, y] of npcBackup){ npc[3] = x; npc[4] = y; }
    for(const id of Object.keys(cineEls)) cineEls[id].style.display = "none";
    cineActive = false; cineAdvance = null;
    log(`Capítulo ${n} · ${ch.title}. ${ch.goal}.`, "HISTORIA");
    draw(); updateObjective(); saveQuiet();
  }
}
// Las escenas de capítulo se representan; si algo falla, panel de respaldo.
const cineShowScene = ritmoShowScene;
ritmoShowScene = function(id){
  state.storyScenes[id] = 1; saveQuiet(); // marcada antes de mostrar
  const n = id === "epilogo" ? 18 : +id.slice(3);
  const ch = RITMO_CHAPTERS[n - 1];
  const lines = id === "epilogo"
    ? [["Azure","«El tiempo vuelve a fluir, Nero. Y yo sigo aquí. Eso es lo que permanece.»"],
       ["Nero","«Aethelia es libre. Y nosotros también.»"]]
    : ch.lines;
  playCine(n, ch, lines).catch(() => { cineActive = false; cineShowScene(id); });
};
// Entrada durante la cinemática: A avanza, B salta, el resto se ignora.
const cinePressA = pressA;
pressA = function(){ if(cineActive){ if(cineAdvance) cineAdvance(); return true; }
  return cinePressA(); };
const cinePressB = pressB;
pressB = function(){ if(cineActive){ cineSkip = true;
    if(cineAdvance) cineAdvance(); return true; } return cinePressB(); };
const cineInput = inputVector;
inputVector = function(){ return cineActive ? null : cineInput(); };
setInterval(() => { if(cineActive) dir = target = null; }, 60);

// Teclas durante la cinemática (v101): A/E/Enter/Z/Espacio avanzan y
// B/X/Escape saltan. En captura, porque «a» es tecla de movimiento en
// controles.js y el diálogo modal dejaba inertes A/B en el panel.
addEventListener("keydown", e => {
  if(!cineActive || e.repeat) return;
  if(/^(a|A|e|E|z|Z|Enter| )$/.test(e.key)){
    e.preventDefault(); e.stopPropagation();
    if(cineAdvance) cineAdvance();
  } else if(/^(b|B|x|X|Escape)$/.test(e.key)){
    e.preventDefault(); e.stopPropagation();
    cineSkip = true; if(cineAdvance) cineAdvance();
  }
}, true);
