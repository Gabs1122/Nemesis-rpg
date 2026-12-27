// Historia y mundo (2026-12-24): zonas nuevas de Aethelia, arco principal
// completo de Chronos, misiones secundarias, diario/menú estilo FF6.
// Capa reversible tras expansion.js. Historia adoptada de la biblia propuesta
// por ChatGPT, escrita aquí como canon jugable a petición del creador:
// Chronos, 7 fragmentos, El Vacío, Fenrir custodio, Azure y su origen,
// Nero humano/kitsune/nekomata con katana y guadaña como una misma arma.

// ---------- Zonas nuevas (7): Aethelia crece ----------
Object.assign(NAMES_M, {
  jade:"Bosque de Jade", lago:"Lago de la Luna", sol:"Puerto del Sol",
  aridas:"Tierras Áridas", cordillera:"Cordillera Ancestral",
  sombras:"Reino de las Sombras", ancestral:"Santuario Ancestral",
});
const NEW_ZONES = {
  jade:{img:"bosque-ruinas.webp", tint:"rgba(40,160,90,.10)",
    paths:["650,730 650,650 670,540 670,450 670,360","670,540 500,560 440,450 240,430 200,380 200,300 225,200","670,360 850,380 1140,370 1145,290 1140,200"],
    exits:[[650,730,"forest",760,545],[1140,200,"lago",260,620]]},
  lago:{img:"ice.webp", tint:"rgba(60,120,255,.16)",
    paths:["190,620 460,610 600,600 650,560 655,470 655,200 520,195","330,375 655,375","190,620 200,500 200,310 150,230","655,195 760,195"],
    exits:[[190,620,"ice",700,220],[760,195,"jade",1100,240]]},
  sol:{img:"port.webp", tint:"rgba(255,170,60,.14)",
    paths:["130,90 150,180 230,235 330,275 430,300 500,340 420,390 370,440 430,500 500,540 600,480 740,455 870,450 930,470 990,520 1070,560","870,450 960,370 1000,280 1025,200 1025,50"],
    exits:[[130,90,"village",200,150],[1025,50,"aridas",250,590]]},
  aridas:{img:"desert.webp", tint:"rgba(255,80,40,.16)",
    paths:["60,620 250,590 420,600 500,540 580,430 620,300 610,200 660,130 760,110 850,170 920,240 1000,300 1180,300","580,430 800,400 950,480 1200,520","800,400 1000,380 1000,300"],
    exits:[[60,620,"desert",1120,330],[1200,520,"sol",980,180],[1180,300,"cordillera",300,520]]},
  cordillera:{img:"mines.webp", tint:"rgba(160,170,200,.14)",
    paths:["900,690 830,640 760,600 670,560 600,530 620,470 680,430","670,560 520,600 300,520 90,430 140,340 200,270 300,240 450,170 690,140 880,230 1100,300 1260,450","600,530 560,420 520,350 525,285"],
    exits:[[900,690,"mines",1200,470],[90,430,"aridas",1120,330]]},
  sombras:{img:"castle.webp", tint:"rgba(90,40,160,.30)",
    paths:["670,735 670,620 460,600 480,540 500,470 560,420 560,350 670,340 670,250","670,620 860,600 870,520 790,430 780,350 670,340","250,340 670,340 990,310"],
    exits:[[670,735,"castle",940,330],[990,310,"ancestral",672,700]]},
  ancestral:{img:"santuario-ancestral.webp", tint:"rgba(255,220,150,.10)",
    paths:["672,735 672,590 672,470 672,400","510,330 835,330","560,270 785,270","560,390 785,390","672,240 672,400","672,610 450,575 320,500 270,390","672,610 895,575 1025,500 1075,390"],
    exits:[[672,735,"sombras",940,330]]},
};
for(const [k, z] of Object.entries(NEW_ZONES)){
  const m = {img:z.img, r:44, paths:z.paths, image:new Image(), tint:z.tint};
  m.image.src = z.img;
  m.seg = z.paths.flatMap(p => { const q = p.split(" ").map(s => s.split(",").map(Number));
    return q.slice(1).map((b, i) => [q[i], b]); });
  m.exits = z.exits.map(([x, y, to, ax, ay]) => ({x, y, to, ax, ay}));
  MAPS[k] = m;
  EXITS[k] = m.exits.map(e => [e.x, e.y, NAMES_M[e.to]]);
}
// Salidas desde zonas clásicas hacia las nuevas.
const addExit = (from, x, y, to, ax, ay) => {
  MAPS[from].exits = MAPS[from].exits || [];
  if(!MAPS[from].exits.some(e => e.to === to && e.x === x)){
    MAPS[from].exits.push({x, y, to, ax, ay});
    EXITS[from] = EXITS[from] || [];
    EXITS[from].push([x, y, NAMES_M[to]]);
  }
};
addExit("forest", 760, 528, "jade", 650, 665);
addExit("village", 130, 90, "sol", 200, 150);
addExit("desert", 1180, 300, "aridas", 250, 590);
addExit("mines", 1260, 450, "cordillera", 830, 640);
addExit("ice", 760, 195, "lago", 700, 220);
addExit("castle", 990, 310, "sombras", 670, 665);
// Puertas de historia: el Reino de las Sombras y el Santuario Ancestral
// se abren con fragmentos, para que el arco tenga orden sin muros de nivel.
const histTravel = travel;
travel = function(to, name){
  if(to.map === "sombras" && state.quest.fragments.length < 5){
    toast("☽ Una sombra sin dueño te cierra el paso. Reúne 5 fragmentos."); return;
  }
  if(to.map === "ancestral" && state.quest.fragments.length < 5){
    toast("☽ El Santuario Ancestral duerme. Reúne 5 fragmentos."); return;
  }
  histTravel(to, name);
  setTimeout(() => { if(typeof checkSideQuests === "function") checkSideQuests(); }, 1400);
};
// NPC de las zonas nuevas y nombres de compañeros reclutables.
NPCS.push(
  [8,"Guardiana de Jade","jade",670,450,"La Raíz del Origen custodia el bosque desde antes de que el tiempo se rompiera."],
  [0,"Mercader del Sol","sol",500,540,0],
  [11,"Pescadora del Lago","lago",460,610,"El Leviatán canta cuando la luna toca el agua. Y algo sin luna le responde…"],
  [6,"Nómada de las Áridas","aridas",580,430,"Tiamat tiene sed de siglos. No le des de beber tu sombra."],
  [10,"Minero de la Cordillera","cordillera",670,560,"La Tejedora hila destinos en lo alto. El Dragón vela su telar."],
  [3,"Eco del Reino","sombras",670,340,"Aquí el Rey del Último Instante ensaya el fin del mundo."],
  [2,"Estatua de Chronos","ancestral",672,400,"La estatua llora arena. Cada grano es un segundo que no volvió."],
);
for(const n of NPCS){
  if(n[1] === "Sacerdotisa kitsune") n[1] = "Yuna, sacerdotisa kitsune";
  if(n[1] === "Guerrero herido"){ n[1] = "Rurik, guerrero herido"; n[5] = "Algo salió de la gruta de hielo... no entres sin pociones."; }
  if(n[1] === "Explorador"){ n[1] = "Noa, exploradora"; }
}

// ---------- Arco principal completo: los 7 fragmentos y El Vacío ----------
// Se continúa la cadena clásica de 7 misiones sin mover sus índices:
// una partida antigua sigue exactamente donde estaba.
const bossDone = id => !!state.bossesDone[id];
const questReward = (gold, exp, item, text) => () => {
  state.gold += gold; state.xp += exp;
  if(item) state.items[item]++;
  return `${text} +${gold} de oro y +${exp} EXP`;
};
QUESTS.push(
  {id:"jade", title:"Acto II · El Bosque de Jade", rec:10,
   desc:"Al sur del Bosque de Ceniza se abre el Bosque de Jade. La Raíz del Origen, titán árbol de corazón dorado, prueba a quien devora fragmentos.",
   azure:"«Huele a lluvia y a plumas. Me gusta. No le digas que lo dije.»",
   check:() => bossDone("raiz-origen"),
   reward:questReward(250, 300, "ether", "La Raíz te reconoce como Segador.")},
  {id:"sol", title:"El Puerto del Sol", rec:12,
   desc:"Desde Puerto Lunaria, navega en espíritu al Puerto del Sol. Pele, diosa del volcán dormido, ha robado el amanecer de los barcos.",
   azure:"«Esa diosa se cree el sol. Vamos a bajarle los humos.»",
   check:() => bossDone("mini-pele"),
   reward:questReward(300, 380, "potion", "El amanecer vuelve a los barcos.")},
  {id:"rey", title:"El Guardián del Umbral", rec:16,
   desc:"En el Castillo, el Guardián del Umbral custodia una puerta de estrellas y el fragmento Umbral, junto al Rey Sin Nombre borrado de la historia.",
   azure:"«No está intentando recuperar el pasado, Nero. Está intentando sustituirlo.»",
   check:() => bossDone("guardian-umbral"),
   reward:questReward(450, 550, "elixir", "La puerta de estrellas se cierra tras de ti.")},
  {id:"lago", title:"Lago de la Luna", rec:17,
   desc:"Bajo la Gruta de Hielo, el Lago de la Luna refleja dos lunas: una es Azure. El Leviatán guarda el reflejo.",
   azure:"«Yo… he estado aquí antes. Pero eso es imposible, ¿verdad?»",
   check:() => bossDone("leviatan-luna"),
   reward:questReward(450, 600, "ether", "El lago devuelve un recuerdo de Azure: una guardiana, no una mascota.")},
  {id:"arana", title:"El Custodio del Instante", rec:18,
   desc:"En el Desierto Rojo, el Custodio del Instante, caballero reloj de arena, guarda el fragmento Instante y hace caer la arena hacia arriba.",
   azure:"«Su arena cae hacia arriba. No dejes que te entierre en un ayer.»",
   check:() => bossDone("custodio-instante"),
   reward:questReward(550, 700, "elixir", "La arena vuelve a caer hacia abajo.")},
  {id:"eco", title:"El Eco de Azure", rec:20,
   desc:"En la Gruta de Hielo, la Sacerdotisa de la Luna guarda un eco de Azure y el fragmento Origen. Azure tendrá que mirarse a sí misma.",
   azure:"«Si esa soy yo… entonces yo decidí olvidarlo. Ayúdame a recordarlo, Nero.»",
   check:() => bossDone("sacerdotisa-luna"),
   reward:questReward(600, 800, "elixir", "Azure recuerda: fue guardiana de Chronos y eligió acompañarte.")},
  {id:"behemoth", title:"Tierras Áridas", rec:22,
   desc:"Las Tierras Áridas, tras el desierto, tienen sed de siglos. Tiamat, madre de monstruos, bebe sombras de viajeros.",
   azure:"«Que beba la mía y verá. Tú guarda la tuya, que es la que devora.»",
   check:() => bossDone("mini-tiamat"),
   reward:questReward(700, 900, "potion", "La sed antigua se apaga.")},
  {id:"fafnir", title:"La Tejedora del Destino", rec:24,
   desc:"En la Cordillera Ancestral, la Tejedora del Destino hila lo que será y custodia el fragmento Destino; el Dragón de espinas de cristal vela su telar.",
   azure:"«He visto un futuro donde devoras todos los fragmentos. No quiero ese futuro. Devora este, y basta por hoy.»",
   check:() => bossDone("tejedora-destino"),
   reward:questReward(850, 1100, "elixir", "El hilo del destino queda en tus manos.")},
  {id:"nexo", title:"Reino de las Sombras", rec:28,
   desc:"Con cinco fragmentos, el Reino de las Sombras se abre. El Devorador del Nexo, quimera de almas, custodia el séptimo y último fragmento; el General del Vacío vela su puerta.",
   azure:"«Reunirlos puede liberar algo sellado. Lo sé. Y aun así voy contigo.»",
   check:() => bossDone("devorador-nexo"),
   reward:questReward(1000, 1400, "elixir", "Los siete fragmentos laten en tu alma. Algo, muy lejos, abre un ojo.")},
  {id:"vacio", title:"El Rey del Último Instante", rec:32,
   desc:"El Vacío te espera en el Reino de las Sombras: quiere detener el mundo para que nada muera ni sufra. Demuéstrale que cambiar también es vivir.",
   azure:"«No estoy a tu lado porque deba, Nero. Estoy porque quiero. Ahora, a por él.»",
   check:() => bossDone("vacio"),
   reward:questReward(2000, 2500, "elixir", "El tiempo vuelve a fluir. Chronos susurra tu nombre… y el de Azure.")},
  {id:"epilogo", title:"Epílogo · Santuario Ancestral", rec:30,
   desc:"El Santuario Ancestral guarda la última prueba serena: Chronos Roto, dios de mármol agrietado. Y un yo sellado que quizá no debas mirar.",
   azure:"«Cuando el tiempo se rompió, buscaron un salvador. Encontraron algo capaz de devorar dioses. Y una loba que lo quiere.»",
   check:() => bossDone("oculto-chronos"),
   reward:() => { addBond(15); state.gold += 1000; state.xp += 1500;
     return "Fin del primer arco. +1000 de oro, +1500 EXP y vínculo con Azure. Continuará…"; }},
);
const QUEST_REC = [3,4,12,8,11,14,13,10,12,16,17,18,20,22,24,28,32,30];

// ---------- Misiones secundarias (14) ----------
const SIDE_QUESTS = [
  {id:"s-moras", title:"Moras para la recolectora", giver:"village", rec:3, type:"huntZone", zone:"forest", n:5,
   desc:"Derrota 5 criaturas en el Bosque de Ceniza para que la recolectora pueda salir tranquila.", gold:120, exp:120},
  {id:"s-tanuki", title:"El Tanuki Tramposo", giver:"village", rec:4, type:"miniboss", boss:"mini-tanuki",
   desc:"Un tanuki roba comida en el bosque. Cázalo.", gold:180, exp:200},
  {id:"s-kappa", title:"El Kappa del Puente", giver:"village", rec:5, type:"miniboss", boss:"mini-kappa",
   desc:"Un kappa exige peaje en Puerto Lunaria. Negocia con la katana.", gold:200, exp:240},
  {id:"s-entrega-sol", title:"Carta para el Puerto del Sol", giver:"village", rec:6, type:"delivery", to:"sol",
   desc:"Lleva la carta de Mira al Puerto del Sol y vuelve a Puerto Lunaria.", gold:250, exp:260},
  {id:"s-fuego", title:"Cacería ígnea", giver:"sol", rec:8, type:"huntElem", el:"fuego", n:6,
   desc:"Derrota 6 criaturas de fuego. El herrero quiere brasas vivas.", gold:350, exp:420},
  {id:"s-jade", title:"Explorar el Bosque de Jade", giver:"forest", rec:5, type:"explore", zone:"jade",
   desc:"El Clan quiere un mapa del Bosque de Jade. Visítalo.", gold:200, exp:220},
  {id:"s-oni", title:"El Oni del Puerto", giver:"sol", rec:10, type:"miniboss", boss:"mini-oni",
   desc:"Un oni aterroriza los muelles del Puerto del Sol.", gold:420, exp:520},
  {id:"s-hielo", title:"Cacería glacial", giver:"mines", rec:12, type:"huntElem", el:"hielo", n:6,
   desc:"Derrota 6 criaturas de hielo para la Aldea Minera.", gold:500, exp:650},
  {id:"s-lago", title:"El canto del lago", giver:"ice", rec:12, type:"explore", zone:"lago",
   desc:"Baja al Lago de la Luna y escucha su canto.", gold:450, exp:600},
  {id:"s-almas", title:"Almas para el Clan", giver:"city", rec:12, type:"souls", n:10,
   desc:"Absorbe 10 almas más para el Clan de las Sombras.", gold:600, exp:750},
  {id:"s-entrega-aridas", title:"Agua para las Áridas", giver:"desert", rec:15, type:"delivery", to:"aridas",
   desc:"Lleva agua a las Tierras Áridas y regresa al Desierto Rojo.", gold:700, exp:850},
  {id:"s-sombra", title:"Cacería del Vacío", giver:"castle", rec:18, type:"huntElem", el:"sombra", n:8,
   desc:"Derrota 8 criaturas de sombra. El Vacío las está llamando.", gold:900, exp:1150},
  {id:"s-cordillera", title:"La Cordillera Ancestral", giver:"mines", rec:17, type:"explore", zone:"cordillera",
   desc:"Sube a la Cordillera Ancestral y vuelve con vida.", gold:800, exp:1000},
  {id:"s-asura", title:"El Asura de la Cordillera", giver:"cordillera", rec:23, type:"miniboss", boss:"mini-asura",
   desc:"Un asura de seis brazos bloquea el paso alto. Cázalo.", gold:1400, exp:1700},
];
function sideProgress(q){
  const s = state.side[q.id];
  if(!s) return "";
  if(q.type === "huntElem") return Math.min(q.n, (state.killElem[q.el] || 0) - s.mark) + " / " + q.n;
  if(q.type === "huntZone") return Math.min(q.n, (state.killZone[q.zone] || 0) - s.mark) + " / " + q.n;
  if(q.type === "souls") return Math.min(q.n, state.souls - s.mark) + " / " + q.n + " almas";
  if(q.type === "delivery") return s.stage === 2 ? "Vuelve a " + NAMES_M[q.giver] : "Ve a " + NAMES_M[q.to];
  return "";
}
function sideCheck(q){
  const s = state.side[q.id];
  if(!s || s.done) return false;
  switch(q.type){
    case "huntElem": return (state.killElem[q.el] || 0) - s.mark >= q.n;
    case "huntZone": return (state.killZone[q.zone] || 0) - s.mark >= q.n;
    case "souls": return state.souls - s.mark >= q.n;
    case "miniboss": return bossDone(q.boss);
    case "explore": return !!state.visited[q.zone];
    case "delivery":
      if(s.stage === 1 && state.w.map === q.to){ s.stage = 2; log(`Entrega hecha en ${NAMES_M[q.to]}. Vuelve a ${NAMES_M[q.giver]}.`, "MISIÓN"); }
      return s.stage === 2 && state.w.map === q.giver;
  }
  return false;
}
let sideChecking = false;
function checkSideQuests(){
  if(sideChecking) return;
  sideChecking = true;
  try{
    for(const q of SIDE_QUESTS){
      if(sideCheck(q)){
        state.side[q.id].done = 1;
        state.gold += q.gold; state.xp += q.exp; state.items.potion++;
        log(`Secundaria completada: ${q.title}. +${q.gold} de oro, +${q.exp} EXP y 1 poción.`, "MISIÓN");
        toast("☽ Secundaria completada: " + q.title);
        addBond(2);
      }
    }
  } finally { sideChecking = false; }
  levelCheck(); saveQuiet();
}
function acceptSide(id){
  const q = SIDE_QUESTS.find(x => x.id === id);
  if(!q || state.side[id]) return false;
  state.side[id] = {mark: q.type === "huntElem" ? (state.killElem[q.el] || 0)
    : q.type === "huntZone" ? (state.killZone[q.zone] || 0)
    : q.type === "souls" ? state.souls : 0, stage:1, done:0};
  log(`Nueva secundaria: ${q.title}. ${q.desc}`, "MISIÓN");
  saveQuiet();
  return true;
}

// ---------- UI estilo FF6 ----------
const ff6 = document.createElement("style");
ff6.textContent = `
#sheet{background:linear-gradient(180deg,#2b3fa8 0%,#16236e 55%,#0b1448 100%);
 border:3px solid #e8e8f8;border-radius:8px;box-shadow:inset 0 0 0 2px #7a7ab0,0 8px 30px #000c;
 color:#fff;text-shadow:1px 2px 0 #000;font-size:15px}
#sheet .box{background:linear-gradient(180deg,#24368f,#101c5c);border:2px solid #cfcfe8;border-radius:8px}
#sheet button{color:#fff;background:transparent;border:0;border-bottom:1px solid #ffffff2e;
 text-align:left;padding:10px 8px 10px 26px;position:relative;font-size:15px}
#sheet button:hover,#sheet button:focus{background:#ffffff22;outline:none}
#sheet button:hover::before,#sheet button:focus::before{content:"☞";position:absolute;left:4px;color:#ffe08a}
#sheet button:disabled{opacity:.45}
#sheet h2{letter-spacing:1px;color:#ffe9a8}
#menuBtn,#objectiveHud,#interactHint{background:linear-gradient(180deg,#2b3fa8ee,#0b1448ee);
 border:2px solid #e8e8f8;border-radius:8px;color:#fff;text-shadow:1px 1px 0 #000}
.battle{background:linear-gradient(180deg,#1a2560,#0a1038);border:3px solid #e8e8f8;border-radius:10px;
 padding:10px;color:#fff;text-shadow:1px 1px 0 #000}
.battle .menu button{background:linear-gradient(180deg,#2b3fa8,#101c5c);color:#fff;
 border:2px solid #cfcfe8;border-radius:8px;padding-left:26px;position:relative;text-align:left}
.battle .menu button:hover::before{content:"☞";position:absolute;left:6px;color:#ffe08a}
.combat-log{background:#0a1038;border:2px solid #cfcfe8;border-radius:8px;color:#fff}
#partyBox{display:grid;gap:4px;margin:8px 0;padding:8px;background:linear-gradient(180deg,#24368f,#101c5c);
 border:2px solid #cfcfe8;border-radius:8px;font-size:13px}
#partyBox .prow{display:grid;grid-template-columns:86px 1fr 64px;gap:8px;align-items:center}
#partyBox .bar{height:8px}
#partyBox .atb i{background:linear-gradient(90deg,#ffd23f,#fff2b0)}
.beast-row{display:flex;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid #ffffff22}
.beast-row img{width:84px;height:64px;object-fit:contain;image-rendering:pixelated}
.elem-table td,.elem-table th{padding:4px 6px;border-bottom:1px solid #ffffff2e;text-align:left;font-size:13px}
.map-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#sheet .map-grid button{border:2px solid #cfcfe8;border-radius:8px;padding:10px 8px 10px 26px}
`;
document.body.append(ff6);

// ---------- Diario: principales, secundarias, jefes, elementos ----------
function journalNav(active){
  return `<div class="box cmds">${[["main","Principales"],["side","Secundarias"],["boss","Jefes"],["elem","Elementos"]]
    .map(([k, n]) => btn("j:" + k, (k === active ? "☞ " : "") + n)).join("")}</div>`;
}
function openJournal(view){
  view = view || "main";
  checkSideQuests();
  let body = "", acts = {m:() => menu2.onclick()};
  for(const k of ["main","side","boss","elem"]) acts["j:" + k] = () => openJournal(k);
  if(view === "main"){
    const rows = QUESTS.map((q, i) => {
      const st = state.quest.done[q.id] ? "✓" : i === state.quest.step ? "☞" : "·";
      const detail = i <= state.quest.step
        ? `<br><small>${escapeHtml(q.desc)}<br>Nivel recomendado: ${QUEST_REC[i] || q.rec || "—"}`
          + `${q.progress && i === state.quest.step ? "<br>" + escapeHtml(q.progress()) : ""}</small>` : "";
      return `<p>${st} <b>${escapeHtml(q.title)}</b>${detail}</p>`;
    }).join("");
    const inRuins = state.w.map === "ruins" && currentQuest() && currentQuest().id === "hidra" && !state.inBattle;
    body = `<p>Fragmentos de Chronos: ${state.quest.fragments.length}/7 · Vínculo con Azure: ${state.bond} (nivel ${bondLevel()})</p>${rows}`
      + (inRuins ? btn("hydra", "⚔ Buscar a la hidra") : "");
    acts.hydra = () => { sheet.close(); startBoss("hidra"); };
  } else if(view === "side"){
    body = SIDE_QUESTS.map(q => {
      const s = state.side[q.id];
      const st = s && s.done ? "✓" : s ? "☞" : "·";
      const canAccept = !s && (state.visited[q.giver] || state.level >= q.rec);
      return `<p>${st} <b>${escapeHtml(q.title)}</b> <small>(${NAMES_M[q.giver]} · Nv. rec. ${q.rec})</small>`
        + `<br><small>${escapeHtml(q.desc)}${s && !s.done ? "<br>Progreso: " + escapeHtml(sideProgress(q)) : ""}</small></p>`
        + (canAccept ? btn("acc:" + q.id, "Aceptar: " + q.title) : "");
    }).join("");
    for(const q of SIDE_QUESTS) acts["acc:" + q.id] = () => { acceptSide(q.id); openJournal("side"); };
  } else if(view === "boss"){
    const count = kind => BOSSES.filter(b => b.kind === kind && state.bossesDone[b.id]).length;
    const total = kind => BOSSES.filter(b => b.kind === kind).length;
    body = `<p>Jefes ${count("jefe")}/${total("jefe")} · Minijefes ${count("mini")}/${total("mini")}`
      + ` · Ocultos ${count("oculto")}/${total("oculto")} · Final ${count("final")}/${total("final")}</p>`
      + `<p><small>Desafía a un jefe estando en su zona (botón A junto a su marca, o desde aquí). Rejugables: la recompensa única es solo la primera vez.</small></p>`;
    for(const kind of ["jefe","mini","oculto","final"]){
      body += `<h3>${{jefe:"Jefes principales",mini:"Minijefes",oculto:"Jefes ocultos",final:"Jefe final"}[kind]}</h3>`;
      for(const b of BOSSES.filter(x => x.kind === kind)){
        const known = kind !== "oculto" || state.bossesSeen[b.id] || state.bossesDone[b.id];
        const here = state.w.map === b.zone && !state.inBattle;
        const unlocked = bossUnlocked(b);
        body += `<p>${state.bossesDone[b.id] ? "✓" : "·"} <b>${known ? escapeHtml(b.name) : "???"}</b>`
          + `<br><small>${known ? `${NAMES_M[b.zone]} · Nv. ${b.level} · ${ELEM[b.element].icon} ${ELEM[b.element].n} · Patrón: ${b.pattern}`
              + (b.fragment ? ` · Fragmento ${b.fragment} (${FRAGMENT_NAMES[b.fragment]})` : "")
            : escapeHtml(HIDDEN_HINTS[b.id] || "Condición secreta.")}`
          + `${!unlocked && known ? "<br>🔒 " + escapeHtml(bossLockReason(b)) : ""}</small></p>`
          + (here && unlocked && known ? btn("boss:" + b.id, "⚔ Desafiar: " + b.name) : "");
        acts["boss:" + b.id] = () => { sheet.close(); startBoss(b.id); };
      }
    }
  } else {
    body = `<table class="elem-table"><tr><th>Elemento</th><th>Fuerte contra</th><th>Débil contra</th></tr>`
      + ELEM_KEYS.map(el => `<tr><td>${ELEM[el].icon} ${ELEM[el].n}</td>`
        + `<td>${ELEM[el].strong.map(x => ELEM[x].n).join(", ")}</td>`
        + `<td>${ELEM_KEYS.filter(x => ELEM[x].strong.includes(el)).map(x => ELEM[x].n).join(", ") || "—"}</td></tr>`).join("")
      + `</table><p><small>Fuerte = ×1,5 de daño («¡Es muy eficaz!»). Débil = ×0,6. `
      + `Nero es Sombra/Vacío, Azure es Luz/Luna. Gula aprende la habilidad con su elemento y efecto.</small></p>`;
  }
  panel(`<div class="box"><h2>Diario de crónicas</h2>${journalNav(view)}${body}</div>` + btn("m", "◀ Menú"), acts);
}

// ---------- Grupo, equipo, mapa, bestiario, estado ----------
function openParty(){
  const acts = {m:() => menu2.onclick()};
  let body = card(azPic(), "AZURE", "Lobo Espiritual · Luz/Luna · vínculo " + bondLevel(),
    state.azureLevel, bar("HP", state.azureHp, state.azureMaxHp, "hp")
    + `<small>EXP ${state.azureXp}/${xpForLevel(state.azureLevel)} · Ella decide: cura o ataca.</small>`);
  for(const [id, c] of Object.entries(COMPANIONS)){
    const p = state.party[id];
    if(p.recruited){
      body += card(companionImg(id), c.name.toUpperCase(),
        `${c.role} · ${ELEM[c.element].icon} ${ELEM[c.element].n} · vínculo ${p.bond}`,
        p.level, bar("HP", p.hp, p.maxHp, "hp")
        + `<small>EXP ${p.xp}/${xpForLevel(p.level)} · ${c.skill}${p.level >= 15 ? " · " + c.skill2 : ""}</small>`)
        + btn("tog:" + id, p.active ? `☞ ${c.name} en el grupo activo (quitar)` : `Poner a ${c.name} en el grupo activo`);
      acts["tog:" + id] = () => {
        if(p.active) p.active = false;
        else{
          for(const other of Object.keys(COMPANIONS)) state.party[other].active = false;
          p.active = true;
        }
        saveQuiet(); openParty();
      };
    } else {
      body += `<div class="box"><b>${c.name}</b> — ${c.role}<br><small>${escapeHtml(c.condText)}</small>`
        + (c.cond() && state.w.map === c.zone
          ? btn("rec:" + id, `Hablar con ${c.name} y reclutarla`) : "") + `</div>`;
      acts["rec:" + id] = () => { recruitCompanion(id); openParty(); };
    }
  }
  panel(`<div class="box"><h2>Grupo</h2><p><small>Grupo activo: Nero + Azure + 1 compañero elegible.</small></p>${body}</div>`
    + btn("m", "◀ Menú"), acts);
}
function openEquipment(){
  const acts = {m:() => menu2.onclick()};
  let body = `<p>Arma: <b>${weaponName()}</b> (el herrero Borin la templa)<br>`
    + `Armadura: <b>${ARMOR_TIERS[state.armor][0]}</b> (+${ARMOR_TIERS[state.armor][2]} defensa)<br>Oro: ${state.gold} G</p>`;
  ARMOR_TIERS.forEach(([name, cost, def], i) => {
    if(i > state.armor){
      body += btn("armor:" + i, `${name}: ${cost} oro (+${def} defensa)`, state.gold < cost);
      acts["armor:" + i] = () => { state.gold -= cost; state.armor = i; saveQuiet(); openEquipment(); };
    }
  });
  body += `<h3>Fragmentos de Chronos</h3><p>${state.quest.fragments.length
    ? state.quest.fragments.map(n => `${n}. ${FRAGMENT_NAMES[n]} — ${FRAGMENT_POWER[n]}`).join("<br>")
    : "Ninguno todavía. Fenrir guarda el primero."}</p>`;
  panel(`<div class="box"><h2>Equipo</h2>${body}</div>` + btn("m", "◀ Menú"), acts);
}
function openMap(){
  const acts = {m:() => menu2.onclick()};
  const cells = Object.keys(NAMES_M).map(k => {
    const here = state.w.map === k;
    const label = state.visited[k]
      ? `${here ? "☞ " : ""}${NAMES_M[k]}<br><small>${zoneRec(k)}</small>`
      : `???<br><small>sin visitar</small>`;
    if(state.visited[k] && !here) acts["go:" + k] = () => {
      sheet.close();
      const e = ZONE_INFO[k].entry;
      travel({map:k, x:e[0], y:e[1]}, NAMES_M[k]);
    };
    return btn("go:" + k, label, !state.visited[k] || here);
  }).join("");
  panel(`<div class="box"><h2>Mapa de Aethelia</h2>`
    + `<p><small>Viaje rápido solo a lugares visitados. Nivel recomendado por zona.</small></p>`
    + `<div class="map-grid">${cells}</div></div>` + btn("m", "◀ Menú"), acts);
}
openBestiary = function(filterEl){
  const acts = {m:() => menu2.onclick(), all:() => openBestiary(null)};
  for(const el of ELEM_KEYS) acts["el:" + el] = () => openBestiary(el);
  const seen = BESTIARIO.filter(e => state.seen3[e.id]).length;
  const list = BESTIARIO.filter(e => !filterEl || e.element === filterEl);
  const rows = list.map(e => {
    const known = state.seen3[e.id];
    const img = known ? entryImg(e) : "";
    return `<div class="beast-row">${img
        ? `<img src="${img}" alt="" style="filter:hue-rotate(${e.hue}deg) saturate(1.25)">`
        : `<span style="width:84px;text-align:center">?</span>`}`
      + `<div><b>${known ? escapeHtml(e.name) : "???"}</b>`
      + `<br><small>${ELEM[e.element].icon} ${ELEM[e.element].n} · Nv. ${e.level} · ${NAMES_M[e.zone]}`
      + `${known ? `<br>${escapeHtml(e.skill)} · débil a ${ELEM_KEYS.filter(x => ELEM[x].strong.includes(e.element)).map(x => ELEM[x].n).join(", ") || "—"}` : ""}`
      + `</small></div></div>`;
  }).join("");
  panel(`<div class="box"><h2>Bestiario</h2>`
    + `<p>Descubiertas: ${seen} de ${BESTIARIO.length} entradas `
    + `(100 especies, 50 con sprite nuevo, y sus linajes elementales).</p>`
    + `<div class="cmds">${btn("all", "Todos")}${ELEM_KEYS.map(el => btn("el:" + el, ELEM[el].icon + " " + ELEM[el].n)).join("")}</div>`
    + rows + `</div>` + btn("m", "◀ Menú"), acts);
};
const histOpenStatus = openStatus;
openStatus = function(){
  histOpenStatus();
  const div = document.createElement("div");
  div.innerHTML = `<h3>Afinidades</h3><p>Nero: 🌑 Sombra/Vacío (débil a Luz) · Azure: ☽ Luz/Luna (débil a Sombra)`
    + activeCompanions().map(id => `<br>${COMPANIONS[id].name}: ${ELEM[COMPANIONS[id].element].icon} ${ELEM[COMPANIONS[id].element].n}`).join("")
    + `</p><p>EXP para el nivel ${Math.min(99, state.level + 1)}: ${Math.max(0, state.xpNext - state.xp)}`
    + ` · Zona actual: ${NAMES_M[state.w.map]} (${zoneRec(state.w.map)})</p>`;
  sheet.append(div);
};

// ---------- Menú principal FF6 con grupo completo ----------
menu2.onclick = () => {
  const t = state.time, clock = [t/3600, t/60%60, t%60]
    .map(n => String(Math.floor(n)).padStart(2, "0")).join(":");
  let cards = card(pic(0, state.heroForm), "NERO", "Guerrero Sombrío · 🌑 Sombra", state.level,
      bar("HP", state.hp, state.maxHp, "hp") + bar("MP", state.essence, maxMp(), "mp")
      + bar("EXP", state.xp, state.xpNext, ""))
    + card(azPic(), "AZURE", "Lobo Espiritual · ☽ Luna · vínculo " + bondLevel(), state.azureLevel,
      bar("HP", state.azureHp, state.azureMaxHp, "hp"));
  for(const id of activeCompanions()){
    const c = COMPANIONS[id], p = state.party[id];
    cards += card(companionImg(id), c.name.toUpperCase(), c.role, p.level,
      bar("HP", p.hp, p.maxHp, "hp"));
  }
  panel(`<div class="box head"><b>MENÚ PRINCIPAL</b><span>${NAMES_M[state.w.map]} · ${zoneRec(state.w.map)}</span></div>`
    + cards
    + `<div class="box"><p>☽ ${escapeHtml(objectiveText().replace(/^☽ /, ""))}</p></div>`
    + `<div class="box cmds">${btn("i","☞ Objetos")}${btn("h","Habilidades")}${btn("e","Equipo")}${btn("s","Estado")}`
    + `${btn("q","Misiones")}${btn("party","Grupo")}${btn("boss","Jefes")}${btn("a","Almas")}`
    + `${btn("p","Mapa")}${btn("el","Elementos")}${btn("j","Ajustes")}${btn("g","Guardar")}</div>`
    + `<div class="box foot2"><span>TIEMPO ${clock}</span><span>ORO ${state.gold} G</span></div>`,
    {i:openItems, s:openStatus, a:() => openBestiary(null), q:() => openJournal("main"),
     party:openParty, boss:() => openJournal("boss"), el:() => openJournal("elem"),
     e:openEquipment, p:openMap, j:openSettings,
     g:() => { save(); sheet.close(); },
     h:() => back("Habilidades", ["Gula · devora y aprende (🌑 Sombra)"
       + (hasFragment(1) ? " · +25% por el fragmento Luna" : "")]
       .concat(state.skills.map(s => `${escapeHtml(s)} · ${ELEM[elementForSkill(s)].icon} ${ELEM[elementForSkill(s)].n}`))
       .join("<br>"))});
};
// Objetivo HUD con nivel recomendado.
const histObjectiveText = objectiveText;
objectiveText = function(){
  const q = currentQuest();
  const base = histObjectiveText();
  return q ? base + ` · Nv. rec. ${QUEST_REC[state.quest.step] || q.rec || "—"}` : base;
};
// Interacción con A: jefes en su marca y reclutamiento junto al NPC.
const histInteract = nearestInteractable;
nearestInteractable = function(){
  const base = histInteract();
  if(state.inBattle || loading || sheet.open) return base;
  const w = state.w, candidates = [];
  if(base) candidates.push({d:base.d, it:base});
  for(const b of BOSSES){
    if(b.zone !== w.map) continue;
    if(b.id === "fenrir") continue; // ya lo ofrece controles.js en la arena
    const d = Math.hypot(w.x - b.x, w.y - b.y);
    if(d < 78){
      const known = b.kind !== "oculto" || bossUnlocked(b) || state.bossesSeen[b.id];
      if(b.kind === "oculto" && !bossUnlocked(b) && !state.bossesDone[b.id]) continue;
      candidates.push({d:d - 10, it:{kind:"boss",
        label:(bossUnlocked(b) ? "Desafiar: " : "🔒 ") + (known ? `${b.name} · Nv. ${b.level}` : "???"),
        d:d - 10, act:() => { dir = target = null; startBoss(b.id); }}});
    }
  }
  for(const [id, c] of Object.entries(COMPANIONS)){
    if(state.party[id].recruited || !c.cond()) continue;
    const npc = NPCS.find(n => n[2] === c.zone && n[1].startsWith(c.name));
    if(!npc || npc[2] !== w.map) continue;
    const d = Math.hypot(w.x - npc[3], w.y - npc[4]);
    if(d < 64) candidates.push({d:d - 24, it:{kind:"recruit",
      label:"Hablar: " + c.name + " (se une al grupo)", d:d - 24,
      act:() => { dir = target = null;
        panel(`<img class="portrait" src="${companionImg(id)}" alt=""><h2>${c.name}</h2>`
          + `<p>${escapeHtml(c.line)}</p>` + btn("rec", "Que se una al grupo"),
          {rec:() => { recruitCompanion(id); sheet.close(); }}); }}});
  }
  candidates.sort((a, b) => a.d - b.d);
  return candidates.length ? candidates[0].it : null;
};
// Marcas de jefe y tinte de zona sobre el mapa.
const histDraw = draw;
draw = function(){
  histDraw();
  const w = state.w, m = MAPS[w.map];
  if(!m || !m.image.complete) return;
  const c = cv.getContext("2d"), k = cv.width / vw;
  const ox = Math.max(0, Math.min(1344 - vw, w.x - vw/2));
  const oy = Math.max(0, Math.min(756 - vh, w.y - vh/2));
  if(m.tint){ c.fillStyle = m.tint; c.fillRect(0, 0, cv.width, cv.height); }
  const bossLabels = [];
  for(const b of BOSSES){
    if(b.zone !== w.map || b.id === "fenrir") continue;
    if(b.kind === "oculto" && !bossUnlocked(b) && !state.bossesDone[b.id]) continue;
    const x = (b.x - ox) * k, y = (b.y - oy) * k;
    if(x < -40 || y < -40 || x > cv.width + 40 || y > cv.height + 40) continue;
    c.fillStyle = state.bossesDone[b.id] ? "#9be06a" : b.kind === "final" ? "#ff5a7a" : "#ffd45a";
    c.shadowColor = c.fillStyle; c.shadowBlur = 14;
    c.beginPath(); c.arc(x, y - 18 * k, 9 * k, 0, 7); c.fill(); c.shadowBlur = 0;
    c.font = `bold ${12 * k}px serif`; c.textAlign = "center";
    c.fillStyle = "#fff"; c.shadowColor = "#000"; c.shadowBlur = 6;
    const bl = (state.bossesDone[b.id] ? "✓ " : "⚔ ") + b.name, bw = c.measureText(bl).width / 2 + 4 * k;
    const bx = Math.max(bw, Math.min(cv.width - bw, x));
    let by = Math.max(14 * k, Math.min(cv.height - 10 * k, y - 74 * k));
    // Dos jefes cercanos no se pisan el nombre: el segundo sube un escalón.
    while(bossLabels.some(p => Math.abs(p[0] - bx) < p[2] + bw && Math.abs(p[1] - by) < 16 * k)) by -= 16 * k;
    if(by < 14 * k) by = 14 * k;
    bossLabels.push([bx, by, bw]);
    /* nombre de jefe: lo dibuja fluidez.js encima del sprite */
    c.shadowBlur = 0;
  }
};
drawMap = draw;
// Caja de grupo FF6 en combate (PV/PM/ATB) y tinte elemental del enemigo.
const partyBox = document.createElement("div");
partyBox.id = "partyBox";
const battleSection = document.querySelector(".battle");
if(battleSection) battleSection.append(partyBox);
function renderPartyBox(){
  const row = (name, hp, max, extra, atb) =>
    `<div class="prow"><span>${name}</span><span>${bar("PV", Math.max(0, hp), max, "hp")}`
    + `<div class="bar atb"><i style="width:${atb}%"></i></div></span><span>${extra}</span></div>`;
  let html = row("NERO", state.hp, state.maxHp, `MP ${state.essence}`, busy ? 35 : 100)
    + row("AZURE", state.azureHp, state.azureMaxHp, "Nv. " + state.azureLevel, busy ? 60 : 80);
  for(const id of activeCompanions()){
    const p = state.party[id];
    html += row(COMPANIONS[id].name.toUpperCase(), p.hp, p.maxHp, "Nv. " + p.level, busy ? 50 : 70);
  }
  partyBox.innerHTML = html;
  partyBox.style.display = state.inBattle ? "grid" : "none";
}
const histRender = render;
render = function(){
  histRender();
  renderPartyBox();
  const img = document.querySelector("#foeIcon img");
  if(img && state.enemy && state.enemy.hue !== undefined && !state.enemy.boss)
    img.style.filter = `hue-rotate(${state.enemy.hue}deg) saturate(1.25)`;
  else if(img) img.style.filter = "";
  const foeEl = $("enemyName");
  if(foeEl && state.enemy && state.enemy.element && state.inBattle)
    foeEl.textContent = `${state.enemy.name} · Nv. ${state.enemy.level || "?"} ${ELEM[state.enemy.element].icon}`;
};
const histCheckQuest = checkQuest;
checkQuest = function(){ histCheckQuest(); checkSideQuests(); };
checkQuest();
render();
updateHint(true);
