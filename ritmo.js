// Ritmo de historia según Shin (ChatGPT), 2026-12-28: 18 capítulos
// encadenados con libertad entre capítulos, sobre las misiones existentes
// (QUESTS ya tiene 18 pasos: cada paso es un capítulo, sin mover índices ni
// recompensas). Escenas de diálogo breves una sola vez, HUD/diario con
// capítulo + objetivo + fragmentos, y puertas suaves con diálogo de sello
// para jefes e interiores de historia. Nunca se cierra una zona visitada,
// las secundarias no son obligatorias y Azure actúa con voluntad propia.
// Capa reversible: se carga la última; quitarla devuelve el ritmo anterior.

const RITMO_CHAPTERS = [
  {title:"La llamada de Oren", goal:"Escucha al Anciano Oren en Puerto Lunaria",
   lines:[["Azure","«Hueles a ceniza y a algo más viejo. Yo te encontré primero, Nero. Recuérdalo.»"],
          ["Nero","«No recuerdo ni mi nombre. Solo… hambre.»"],
          ["Azure","«Eso es Gula. Y en el puerto hay un anciano que sabe qué eres. Vamos: yo marco el paso.»"]]},
  {title:"Ecos de corrupción", goal:"Derrota 3 criaturas del Bosque de Ceniza",
   lines:[["Oren","«Chronos se rompió en siete fragmentos, Segador. Si El Vacío los reúne, el tiempo se detendrá para siempre.»"],
          ["Azure","«Las bestias del bosque no están cazando. Están huyendo de algo.»"],
          ["Nero","«Entonces les salimos al paso. Gula necesita despertar.»"]]},
  {title:"El custodio del norte", goal:"Supera la prueba de Fenrir y devora el fragmento Luna",
   lines:[["Azure","«Fenrir no guarda el fragmento de ti. Te lo guarda a ti. Hay una diferencia.»"],
          ["Nero","«¿Y si no paso su prueba?»"],
          ["Azure","«Pasarás. Yo no sigo a cobardes.»"]]},
  {title:"Las ruinas que recuerdan", goal:"Explora las Ruinas Verdes y llega a la Ciudadela",
   lines:[["Nero","«Gula se aquieta… como si reconociera este sabor.»"],
          ["Azure","«El fragmento Luna te ha cambiado el olor. Ahora las ruinas también te reconocen. Escúchalas.»"]]},
  {title:"Las tres tierras", goal:"Recorre Desierto, Aldea Minera y Gruta de Hielo (sin orden fijo)",
   lines:[["Azure","«Tres caminos, ningún orden. Elige tú esta vez, Nero. Yo vigilo tu espalda.»"],
          ["Nero","«¿Libertad?»"],
          ["Azure","«No te acostumbres.»"]]},
  {title:"La hidra de las ruinas", goal:"Derrota a la hidra de las Ruinas Verdes",
   lines:[["Azure","«Nueve cabezas y un solo corazón. Y en el corazón, otro fragmento latiendo.»"],
          ["Nero","«Gula ya lo huele.»"],
          ["Azure","«Que espere. Primero se caza, luego se devora.»"]]},
  {title:"El castillo sin rey", goal:"Visita el Castillo y derrota 8 criaturas",
   lines:[["Nero","«Un castillo sin rey… ¿quién borró su nombre de la historia?»"],
          ["Azure","«Alguien que temía ser recordado. O alguien que temía recordar.»"]]},
  {title:"La raíz del origen", goal:"Enfrenta a la Raíz del Origen en el Bosque de Jade",
   lines:[["Azure","«Huele a lluvia y a plumas. La Raíz custodia el principio de todo.»"],
          ["Nero","«¿También el tuyo?»"],
          ["Azure","«…Camina, Nero.»"]]},
  {title:"El puerto de los recuerdos", goal:"Devuelve el amanecer al Puerto del Sol: derrota a Pele",
   lines:[["Azure","«Pele se cree el sol y ha robado el amanecer de los barcos.»"],
          ["Nero","«Vamos a bajarle los humos.»"],
          ["Azure","«Eso era mi frase. Pero sí.»"]]},
  {title:"El guardián del umbral", goal:"Derrota al Guardián del Umbral y devora el fragmento Umbral",
   lines:[["Azure","«El Guardián no intenta recuperar el pasado, Nero. Está intentando sustituirlo.»"],
          ["Nero","«La puerta de estrellas no se abrirá para él.»"]]},
  {title:"El corazón bajo la luna", goal:"Enfrenta al Leviatán del Lago de la Luna",
   lines:[["Azure","«Yo… he estado aquí antes. Pero eso es imposible, ¿verdad?»"],
          ["Nero","«El lago refleja dos lunas. Una eres tú.»"],
          ["Azure","«No me sueltes la mirada, Nero. Pase lo que pase ahí abajo.»"]]},
  {title:"El instante detenido", goal:"Derrota al Custodio del Instante y devora su fragmento",
   lines:[["Azure","«Su arena cae hacia arriba. No dejes que te entierre en un ayer.»"],
          ["Nero","«Cada grano es un segundo que no volvió.»"]]},
  {title:"El eco de Azure", goal:"Enfrenta a la Sacerdotisa de la Luna en la Gruta de Hielo",
   lines:[["Azure","«Si esa soy yo… entonces yo decidí olvidarlo.»"],
          ["Nero","«No tienes que hacerlo sola.»"],
          ["Azure","«Lo sé. Por eso te elegí. Ayúdame a recordarlo, Nero.»"]]},
  {title:"La herida del desierto", goal:"Apaga la sed de Tiamat en las Tierras Áridas",
   lines:[["Azure","«Tiamat bebe sombras de viajeros. Que pruebe la mía y verá.»"],
          ["Nero","«Guarda tu sombra, Azure. La que devora es la mía.»"]]},
  {title:"Los hilos del destino", goal:"Derrota a la Tejedora y devora el fragmento Destino",
   lines:[["Azure","«He visto un futuro donde devoras todos los fragmentos. No quiero ese futuro.»"],
          ["Nero","«¿Y qué futuro quieres?»"],
          ["Azure","«Uno donde sigas siendo tú. Devora este, y basta por hoy.»"]]},
  {title:"El nexo devorador", goal:"Derrota al Devorador del Nexo y devora el último fragmento",
   lines:[["Azure","«Reunirlos puede liberar algo sellado. Lo sé. Y aun así voy contigo.»"],
          ["Nero","«Gula está… violenta. Como si algo la llamara desde el otro lado.»"],
          ["Azure","«Entonces mírame a mí, no a ella. Yo te traigo de vuelta.»"]]},
  {title:"El último instante", goal:"Enfrenta a El Vacío con los 7 fragmentos",
   lines:[["El Vacío","«Si nada cambia, nada muere. Déjame salvarte de perder.»"],
          ["Azure","«No estoy a tu lado porque deba, Nero. Estoy porque quiero. Ahora, a por él.»"],
          ["Nero","«Cambiar también es vivir. Y pienso vivir.»"]]},
  {title:"Lo que permanece", goal:"Epílogo: la última prueba serena en el Santuario Ancestral",
   lines:[["Azure","«Cuando el tiempo se rompió, buscaron un salvador. Encontraron algo capaz de devorar dioses.»"],
          ["Nero","«¿Y qué encontraron además?»"],
          ["Azure","«Una loba que lo quiere. Ven, el Santuario nos espera. Sin prisa, por fin.»"]]},
];
// Jefe narrativo -> capítulo (índice de QUESTS) en el que se abre su sello.
const RITMO_BOSS_GATE = {fenrir:2, hidra:5, "raiz-origen":7, "mini-pele":8,
  "guardian-umbral":9, "leviatan-luna":10, "custodio-instante":11,
  "sacerdotisa-luna":12, "mini-tiamat":13, "tejedora-destino":14,
  "devorador-nexo":15, vacio:16, "oculto-chronos":17};
// Interior de historia -> capítulo en el que se abre (o fragmentos, lo antes).
const RITMO_ZONE_GATE = {castle:{step:6, frag:99}, sombras:{step:15, frag:5},
  ancestral:{step:17, frag:5}};

// Migración: partida antigua sin escenas registradas. Las de capítulos ya
// superados se dan por vistas (sin repetirlas ni duplicar recompensas: las
// escenas no dan nada); la del capítulo actual se mostrará una vez, para
// que Gabriel entre en el ritmo aunque su partida vaya avanzada.
if(!state.storyScenes || typeof state.storyScenes !== "object"){
  state.storyScenes = {};
  const step = state.quest ? state.quest.step : 0;
  for(let i = 0; i < Math.min(step, RITMO_CHAPTERS.length); i++)
    state.storyScenes["cap" + (i + 1)] = 1;
  if(step >= RITMO_CHAPTERS.length) state.storyScenes.epilogo = 1;
  saveQuiet();
}
const ritmoChapter = () => RITMO_CHAPTERS[state.quest.step] || null;
function ritmoScenePending(){
  const step = state.quest.step;
  if(step < RITMO_CHAPTERS.length)
    return state.storyScenes["cap" + (step + 1)] ? null : "cap" + (step + 1);
  return state.storyScenes.epilogo ? null : "epilogo";
}

// Panel de capítulo/sello (respaldo sin cinemática): es un <dialog> modal,
// así que los botones A/B de pantalla quedan inertes y «a» mueve. A/E/
// Enter/Z/Espacio pulsan Seguir/Volver y B/X/Escape cierran, sin romper
// el botón Seguir táctil.
function ritmoPanelKeys(){
  // Sin modal: si no, el botón A en pantalla queda inerte tras el diálogo.
  try{ if(sheet.open){ sheet.close(); sheet.show(); } }catch(e){}
  const onKey = e => {
    if(!sheet.open || e.repeat) return;
    const btnEl = sheet.querySelector('button[data-x="seguir"],button[data-x="volver"]');
    if(!btnEl){ removeEventListener("keydown", onKey, true); return; }
    if(/^(a|A|e|E|z|Z|Enter| |b|B|x|X|Escape)$/.test(e.key)){
      e.preventDefault(); e.stopPropagation();
      removeEventListener("keydown", onKey, true);
      btnEl.click();
    }
  };
  addEventListener("keydown", onKey, true);
  sheet.addEventListener("close", () =>
    removeEventListener("keydown", onKey, true), {once:true});
}
function ritmoShowScene(id){
  // Marcar y guardar ANTES de mostrar: si se cierra el juego a mitad de
  // escena, no se repite al volver.
  state.storyScenes[id] = 1;
  saveQuiet();
  const n = id === "epilogo" ? 18 : +id.slice(3);
  const ch = RITMO_CHAPTERS[n - 1];
  const lines = id === "epilogo"
    ? [["Azure","«El tiempo vuelve a fluir, Nero. Y yo sigo aquí. Eso es lo que permanece.»"],
       ["Nero","«Aethelia es libre. Y nosotros también.»"]]
    : ch.lines;
  log(`Capítulo ${n} · ${ch.title}. ${ch.goal}.`, "HISTORIA");
  panel(`<div class="box"><h2>Capítulo ${n} · ${escapeHtml(ch.title)}</h2>`
    + lines.map(([who, text]) => `<p><b>${escapeHtml(who)}:</b> ${escapeHtml(text)}</p>`).join("")
    + `<p><small>☞ Objetivo: ${escapeHtml(ch.goal)} · Fragmentos de Chronos: `
    + `${state.quest.fragments.length}/7</small></p></div>`
    + btn("seguir", "▶ Seguir"),
    {seguir:() => { sheet.close(); updateObjective(); }});
  ritmoPanelKeys();
}
// Botón A en pantalla también avanza el panel de capítulo/sello.
const ritmoPressA = pressA;
pressA = function(){
  if(sheet.open){
    const b = sheet.querySelector('button[data-x="seguir"],button[data-x="volver"]');
    if(b){ b.click(); return true; }
  }
  return ritmoPressA();
};
let ritmoSceneBusy = false;
function ritmoCheckScene(){
  if(ritmoSceneBusy || state.inBattle || loading || sheet.open) return;
  if(document.getElementById("inicio") || document.getElementById("cine")) return;
  const id = ritmoScenePending();
  if(!id) return;
  ritmoSceneBusy = true;
  try{ ritmoShowScene(id); } finally { ritmoSceneBusy = false; }
}
// La escena llega al avanzar de capítulo y también al entrar al juego;
// el sondeo espera a que no haya combate, velo ni panel abiertos.
setInterval(ritmoCheckScene, 800);
const ritmoCheckQuest = checkQuest;
checkQuest = function(){ ritmoCheckQuest(); updateObjective(); setTimeout(ritmoCheckScene, 600); };

// HUD: capítulo + objetivo + fragmentos (con progreso y nivel recomendado).
objectiveText = function(){
  const ch = ritmoChapter(), q = currentQuest();
  const frag = `Fragmentos ${state.quest.fragments.length}/7`;
  if(!ch || !q) return `☽ Historia completada · ${frag} · Aethelia libre`;
  return `☽ Cap. ${state.quest.step + 1} · ${ch.title} — ${ch.goal}`
    + (q.progress ? ` (${q.progress()})` : "") + ` · ${frag}`
    + ` · Nv. rec. ${QUEST_REC[state.quest.step] || q.rec || "—"}`;
};
// Diario: cabecera de capítulo sobre las principales; secundarias aparte.
const ritmoOpenJournal = openJournal;
openJournal = function(view){
  ritmoOpenJournal(view);
  if(view && view !== "main") return;
  const box = sheet.querySelector(".box");
  if(!box) return;
  const ch = ritmoChapter();
  const head = document.createElement("div");
  head.innerHTML = ch
    ? `<p><b>Capítulo ${state.quest.step + 1} de 18 · ${escapeHtml(ch.title)}</b>`
      + `<br><small>☞ ${escapeHtml(ch.goal)} · Fragmentos de Chronos: `
      + `${state.quest.fragments.length}/7 · Las secundarias y encargos son libres, `
      + `nunca obligatorios.</small></p>`
    : `<p><b>Historia completada</b><br><small>Fragmentos de Chronos: `
      + `${state.quest.fragments.length}/7 · Libertad post-historia.</small></p>`;
  box.prepend(head);
};
// Puertas suaves: sello con diálogo, sin cerrar zonas visitadas ni crear
// callejones (siempre se puede volver y explorar lo ya abierto).
function ritmoSeal(title, lines){
  panel(`<div class="box"><h2>☽ ${escapeHtml(title)}</h2>`
    + lines.map(([who, text]) => `<p><b>${escapeHtml(who)}:</b> ${escapeHtml(text)}</p>`).join("")
    + `<p><small>☞ Objetivo actual: ${escapeHtml(ritmoChapter() ? ritmoChapter().goal : "—")}</small></p></div>`
    + btn("volver", "◀ Volver"),
    {volver:() => sheet.close()});
  ritmoPanelKeys();
}
const ritmoStartBoss = startBoss;
startBoss = function(id){
  const need = RITMO_BOSS_GATE[id];
  if(need !== undefined && state.quest.step < need && !state.bossesDone[id]){
    const b = bossById(id), ch = RITMO_CHAPTERS[need];
    ritmoSeal("Un sello de historia", [
      ["Azure", `«Todavía no, Nero. ${b ? b.name : "Ese jefe"} pertenece al capítulo ${need + 1}: ${ch.title}.»`],
      ["Nero", "«¿Y si insisto?»"],
      ["Azure", "«Insiste en vivir hasta entonces. Explora, crece, y volvemos cuando la historia nos llame.»"],
    ]);
    return false;
  }
  return ritmoStartBoss(id);
};
const ritmoTravel = travel;
travel = function(to, name){
  const gate = RITMO_ZONE_GATE[to.map];
  if(gate && !state.visited[to.map] && state.quest.step < gate.step
      && state.quest.fragments.length < gate.frag){
    const ch = RITMO_CHAPTERS[gate.step];
    ritmoSeal("Un sello de historia", [
      ["Azure", `«${NAMES_M[to.map]} duerme tras un sello. Se abrirá en el capítulo ${gate.step + 1}: ${ch.title}.»`],
      ["Nero", "«¿Y mientras tanto?»"],
      ["Azure", "«Mientras tanto, Aethelia es tuya: explora lo abierto y sigue el objetivo. Yo te acompaño.»"],
    ]);
    return;
  }
  return ritmoTravel(to, name);
};
updateObjective();
