(function(){
 const TS=48, GW=28, GH=16;
 // v128: rejillas redibujadas con formas curvas de verdad (preview
 // local antes/después): Bosque — camino oeste en S, camino norte que
 // sube cols.12-14, camino este que se mete al oeste, camino medio
 // que rodea las flores, camino sur que se hunde cols.11-13, río que
 // serpentea (pares agua/arena por fila), estanque en pera, altar y
 // arboleda escalonados. Puerto — calle norte que sube a la salida a
 // Puerto del Sol y se curva al este, plaza con esquinas de hierba y
 // lóbulo este, calles con lóbulos, costa con lenguas de arena y un
 // entrante de agua. Solo suelo transitable<->transitable salvo los
 // pares agua/arena y 3 árboles recolocados: BFS Bosque 291->295,
 // Puerto 266->268; salidas/llegadas/NPC/jefes/cofres en suelo firme
 // (auditoría v128). Honesto: sigue sin ser calidad FF cerrada
 // (filas de árboles y casas aún rectas), pero ya no son rectángulos.
 // v130: formas menos rectangulares de verdad. Puerto: alas en L en
 // las casas NO/oeste/este/iglesia y porche de tejado en la Posada,
 // árboles en esquinas y franja oeste, islas-jardín en la plaza,
 // lóbulos y muescas en calles. Bosque: pinos rompiendo las filas del
 // borde, claros diagonales en las arboledas, río que se mete al
 // oeste en la fila 4 (agua/arena), lóbulo del estanque al norte y
 // camino sur con muescas/lóbulos. BFS Bosque 295 igual, Puerto
 // 268->253 (alas/árboles sólidos), misma estructura de componentes;
 // entidades/salidas/llegadas en suelo firme con el margen nuevo.
 // v133: rejilla Bosque menos rectangular (intercambios pequeños,
 // conteos iguales): muesca en el borde sur con el árbol movido
 // dentro (las de norte/oeste creaban bolsillos aislados: fuera),
 // filas de árboles rotas (NO, NE y fila 12), estanque
 // oeste con lóbulo al oeste y orilla de arena al este, río que se
 // mete al oeste en la fila 6, caminos con quiebro (norte, este y sur).
 // BFS/entidades/salidas auditados; espejos heredan la rejilla.
 // v134: rejilla Bosque redibujada desde formas (preview antes/despues
 // mirada): caminos en S de ancho variable en vez de barras ortogonales,
 // estanque oeste en mancha con orilla parcial, rio serpenteante con
 // orillas alternas y puente sur en L, masas de arboles con claros (sin
 // filas sueltas) y manchas de suelo/ceniza/flores. BFS un solo
 // componente; salidas/puentes/altar/cofres/jefes/moras en suelo firme
 // (auditoria v134); espejos heredan la rejilla. Honesto: mejora de
 // formas, aun no calidad FF cerrada (copas en bolas, rio en pozas).
 // v135: camino norte al Santuario en tierra clara de 3 casillas
 // (filas 1-4 cols.8-10 + fila 0 col.9; el playtest v134 no lo
 // encontraba: la tierra se acababa en la fila 3 y seguia hierba/
 // piedra entre copas, aunque el paso era ancho y el aviso saltaba
 // desde y=220). NE con manchas/sendero de piedra al cristal y
 // cofre, manchas de suelo/flores y bandas de tierra estrechadas.
 // Solo transitable->transitable: colision y BFS intactos.
 // v136: puente norte cortado por el rectangulo de agua (playtest
 // v135): la banda caminable este-oeste era de 28px (y244-271,
 // medido con la rejilla) porque el agua al norte (fila 4) y al sur
 // (fila 6) cerraba los bordes de los tablones; esas 4 casillas de
 // agua pasan a tablon escalonado y el puente se cruza con margen.
 // El agua fuera del puente sigue bloqueando. Estanque oeste sin
 // esquinas duras (3 esquinas a arena/hierba y lobulo al este),
 // filas de copas rotas con pinos y bandas de tierra estrechadas
 // con manchas. Espejos heredan la rejilla; salidas intactas.
 // v138: banda norte al Santuario estrechada (4 casillas tierra->
 // hierba/suelo, transitable->transitable: colision/BFS identicos,
 // camino en zigzag cols.9-10). El playtest v137 la veia como banda
 // recta de 144px; con el suelo unificado de abajo se lee sendero.
 // v140: agua en mancha (radio 44, jitter de centro +-4, umbral
 // 9+5*shore, inset interior 3-12 ondulado, ruido 20, orilla de
 // arena/tierra moteada dentro de '~'), puente erosionado de la
 // region '=' (inset 14 ondulado: tablon ~68px en el par, agua
 // lateral dentro de '=' tras la barandilla inset, lenguas de
 // entrada donde el vecino es tierra transitable) y tierra menor
 // (radio 19) y mas verde. tileWalk: en '=' los pies guardan 14px
 // de cualquier casilla '~' vecina (tambien muelle de Puerto).
 // Fila 7 de FOREST mide 28 caracteres (verificado, sin cambio).
 // v141: pies en agua del puente norte (playtest v140, cruce O->E
 // pegado al borde sur) y muelle sur de Puerto bloqueado por
 // Azure+Kappa. Causa medida: el tablon se erosionaba 14px de TODA
 // la region '=' (distEq), pero tileWalk solo guarda 14px del agua
 // '~' real; junto a la arena sur (fila7 col.15) los pies bajaban
 // a y~330 sobre la franja lateral dibujada como agua (tablon hasta
 // y~322), y con el centro fuera de '=' (salida este) el margen ni
 // se aplicaba. Ahora el tablon llega hasta donde distWa (distancia
 // a la casilla '~' mas cercana) >= ~12px: hasta la orilla de tierra
 // es tablon entero, el agua lateral solo existe junto a agua real
 // y ningun pie con margen 14 puede pisarla. Barandilla solo en el
 // lado con vecino '~' (continua sobre el agua, sin stubs en las
 // entradas de tierra). Margen tileWalk tambien con el centro fuera
 // de '=' si una esquina de los pies pisa '=' (salida Jade 720,545
 // a 38px del agua: no se mueve). Kappa al carril este del muelle
 // (936,600): el carril oeste queda libre para bajar al extremo sur.
 // v142: el Bosque seguia rectangular/damero (playtest v141):
 // estanques/rio en bloques azules, puentes en T cortados por
 // rectangulos de agua, sin barandilla con postes visible en el
 // tramo sur del puente norte. Causa medida en preview a viewport:
 // el agua era mancha POR CASILLA (disco wscore con inset en cada
 // '~'), asi que entre casillas vecinas quedaban rombos de tierra
 // (1072px de huecos interiores) y cada casilla se leia bloque.
 // Ahora el agua es la region '~' entera: la orilla solo retrocede
 // dentro de '~' (inset ondulado 2-10px, hasta 14 junto a esquinas
 // de la rejilla para redondearlas, mitad junto a puente), nunca
 // sobre transitable; huecos interiores 0 y frontera de agua en
 // tramos rectos >=48px de 212 a 0 en preview. Puente: tablon
 // erosionado 8px (antes 14) con barandilla visible en TODOS los
 // lados sin vecino '=' (sombra, travesano claro y postes con
 // capitel; hueco solo en la lengua de entrada) y lenguas solo en
 // entradas reales (vecino camino/suelo con lado opuesto de ruta,
 // o tierra con agua vecina y opuesto '='/'~'): fuera las lenguas
 // a hierba de las filas 4/6 que hacian la T. El puente norte no
 // tiene vecino '~' salvo al sur de la fila 6 col.16: por eso en
 // v141 no se veia barandilla en su tramo sur. Agua lateral en '='
 // solo junto a agua real, con borde exterior ondulado (fringe
 // 0-7px); ningun pie con margen tileWalk 14px pisa agua dibujada
 // (barrido en auditoria v142). Tierra radio 17 y tintes de
 // tierra/suelo/arena/agua hacia la hierba: menos damero. Solo
 // dibujo: rejilla, colision, NPC, cofres, eventos y salidas
 // intactos; Puerto sin cambios (campo bilineal de siempre).
 // v143: recomposicion de la rejilla del Bosque (playtest v142: el
 // contorno seguia ortogonal/en cruz, plataformas de tablon y filas de
 // copas; era geometria, no pintor). Rio que serpentea de norte a sur
 // (entra fila 0 cols.16-17, sale fila 15 cols.14-15) y fluye BAJO los
 // dos puentes: el norte (filas 5-6 cols.14-16) ya no es plataforma
 // sobre tierra ni zigzaguea con cintura, y el sur/Jade (filas 11-12
 // cols.14-15) se pisa desde el norte por la orilla (fila 10 col.13)
 // y en ambos sentidos este-oeste; agua a ambos lados del tablon, con
 // barandilla continua salvo en las lenguas de entrada de tierra.
 // Estanque oeste en lobulos desalineados (anchos 2/3/4/2/1, orilla de
 // arena parcial), arboledas en masas irregulares sin filas, senderos
 // de tierra que curvan y se rompen con suelo/flores. Salidas Pueblo/
 // Ruinas/Jade/Santuario y pantallas espejo, altar, cristal secreto,
 // cofres, moras y jefes Araña/Boitata/Tanuki/Ouroboros en suelo firme
 // (auditoria v143); espejos heredan la rejilla. Puerto sin tocar.
 // v144: avisos de salida tile a 60px (Posada 68, ver controles.js:
 // 46px era menos que una casilla y Jade/Ruinas no avisaban) y
 // orilla del Bosque mas ondulada/oscura (inset 0-14 + esquinas
 // 11/44, halo arena estrecho y de tierra humeda, borde de tablon
 // ondulado). Solo dibujo en tiles: rejilla/colision intactas.
 // Preview preview-v144 mirada: agua menos en T, halo marron fuera;
 // sigue sin ser FF cerrado (tablon 2x2 cuadrado, copas en bola).
 const FOREST=[
 "TTNTTBNTNpTTNNTT~~TNTTNoTTNT",
 "NTNmmN..sam...d~~...TmmTcTTT",
 "TTT.BTTmmpp.TN~~~dT.m..ppNTN",
 "NT.p.TN.mp.mNT..~~TN...TpTNT",
 "T.pp...f.p.f..d~~...of.ppp.T",
 "p.mppppf..mpppp==ppfpp..pmpp",
 "Nmf.m.mmppmfppp==pp.m.pp...N",
 "Tmm..~~~..pT..d~~mmmTTB.TmTT",
 "TTN.mm~~~mpT....~~mpTNppmT.T",
 "N..mmm~~~~mpp.d~mf.p.T.pT..T",
 "TmmT.mm~dff.pd~~mpp..mm.mm.o",
 "T.T.T..~~mp.pp==ppmpp..f..TT",
 "NN.f.ppmmmfppp==pmfmTpp..T.T",
 "ppmpp.fp....T~~ddB..T.mpmppp",
 "T.TA.AAfTmmTTN~~N.fTmmfT..TN",
 "NTTNpNTTTNTTTN~~TNTTTNTTTNTT"];
 // v122: tejado de la Posada entero y muelle unido a la orilla oeste.
 // v123: el muelle quedaba separado por una casilla de agua (col. 11,
 // fila 12) que se pisaba sin verse tablón: ahora es tablón. En el
 // Bosque, el puente sur (fila 13) quedaba partido por la fila 12 de
 // agua: ahora la fila 12 cols. 15-16 también es tablón, un solo
 // puente ancho; el agua de alrededor sigue bloqueando.
 // v133: la casilla de porche de la Posada (fila 10 col. 11, tejado
 // sin fachada debajo: única en Puerto) dejaba los pies al sur del
 // tejado con Nero entero dibujado sobre las tejas (esquina SE,
 // playtest v132: solape sprite/tejado 1988px2 en (496-532,532)).
 // La fachada se extiende bajo ese tejado (fila 11 col. 11 '.'->'H'):
 // la esquina SE ya no es pisables, puerta (504,600) y calle trasera
 // (504,452) intactas; el Mercader se mueve al este de la fachada.
 const VILLAGE=[
 "TTpTTTTTTTTTTTTTTTTTTpTTTTTT",
 "T...ppT.pp.....T.ppp.p.....T",
 "p.ppp.pppppppppp.p.ppp.....T",
 "T.p.RRRRR.p.RRRR..T..pCCCC.T",
 "TTp.HHDHH.p.HHDHRRR..pHHDH.T",
 "T.pT...T.Tp...f.HDHp.p.....T",
 "Tpppplppppppp.ppppppfppppT.T",
 "T.p...f..lpPP.PPPb..pp.....T",
 "T.ppRRRRPPpPPWPPP.PRRRRR...T",
 "TpppHDHHPPpPPPP.PPPHHHDH...T",
 "TTpT...RRRRRPPPPl.TP.pb...TT",
 "T.p....HHHDHPPP..P==.p..pppp",
 "T.p###......========..p~...T",
 "~~~~~~~~d~dd~~~~~~==~d~~d~~~",
 "~~~~~~~~~~~~~~~~~~==~~~~~~~~",
 "~~~~~~~~~~~~~~~~~~~~~~~~~~~~"];
// Tileset pixel-art original generado para NÉMESIS (v114): atlas 4x4
// recortado en tiles; sustituye el dibujo procedural plano de v111-v113.
// Colisión y rejillas intactas: lo que se ve es lo que bloquea.
 // v134: la puerta (D) es solida. Era caminable y Nero se metia en el
// umbral de cada casa (pies dentro de la fila de fachada, cuerpo entero
// sobre el borde sur del tejado sin primer plano que lo tapara:
// barrido v134, solape descubierto 1216-1920px2 en las 7 puertas).
// Delante de la fachada se sigue llegando a la puerta de la Posada
// (pies y>=580, aviso a 40px de la salida 500,540).
 const SOLID=new Set("T~HRCWob#NucBD".split(""));
 const ATLAS_SRC="data:image/webp;base64,"+
  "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";
 const FOREST_ATLAS_SRC="data:image/webp;base64,"+
  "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"+
  "YZ2v6YTJAAAA";

 const ATLAS_ORDER=["grass","dirt","cobble","water","roof","facade","door","tree","bridge","stone","sand","forestfloor","well","fence","rock","church"];
 const FOREST_ORDER=["grass","dirt","stone","water","ash","floor","sand","bridge","tree","pine","rock","ruin","crystal","fence","berry","altar"];
 const atlasImg=new Image();const forestAtlasImg=new Image();let atlasReady=false,forestAtlasReady=false;const pendingApply=[];
 function tileName(ch,zone){
  if(zone!=="village")return {".":"grass","p":"dirt","s":"stone","~":"water","A":"ash","m":"floor","d":"sand","=":"bridge","T":"tree","N":"pine","o":"rock","u":"ruin","c":"crystal","#":"fence","B":"berry","a":"altar","f":"grass"}[ch]||"grass";
  if(ch==="p")return zone==="village"?"cobble":"dirt";
  return {"P":"cobble","~":"water","=":"bridge","T":"tree","R":"roof","C":"church","H":"facade","D":"door","W":"well","#":"fence","o":"rock","s":"stone","a":"stone","d":"sand","m":"forestfloor","b":"rock"}[ch]||"grass";}
 function drawTile(c,ch,i,j,zone,frame){
  const name=tileName(ch,zone),order=zone==="village"?ATLAS_ORDER:FOREST_ORDER,idx=order.indexOf(name);
  const img=zone==="village"?atlasImg:forestAtlasImg;
  const sx=(idx%4)*128,sy=Math.floor(idx/4)*128,x=i*TS,y=j*TS;
  const ground=["grass","dirt","cobble","water","forestfloor","stone","ash","floor","sand"].includes(name);
  let ox=0,oy=0,sw=128;
  if(ch==="a"||ch==="l"){ /* v126: solo el marcador sobre el campo continuo */ }
  else
  if(ground){sw=96;ox=(i*37+j*17+(name==="water"?frame*16:0))%32;oy=(i*19+j*29)%32;}
  // v122: volteo determinista por posición del suelo (adoquín/hierba/agua
  // dejaban de leerse en damero repetido); edificios/árboles sin voltear.
  // v124: además giro de 90/180/270 grados en parte del suelo (giro recto,
  // píxel nítido sin suavizar): las juntas del adoquín y las briznas dejan
  // de alinearse en rejilla entre casillas vecinas.
  if(ch==="a"||ch==="l"){ /* marcador ya, sin tile cuadrado */ }
  else if(ground){
   c.save();c.translate(x+TS/2,y+TS/2);
   // Giro solo en texturas sin dirección (adoquín/hierba/agua/arena/
   // ceniza); en tierra/piedra/suelo de bosque el trazo girado por
   // casilla se leía como parquet en la preview local.
   if(["cobble","grass","water","sand","ash"].includes(name))
    c.rotate((hash(i,j,53)*4|0)*Math.PI/2);
   c.scale(hash(i,j,51)>.5?-1:1,hash(i,j,52)>.5?-1:1);
   c.drawImage(img,sx+ox,sy+oy,sw,sw,-TS/2,-TS/2,TS,TS);c.restore();
  }else if(ch==="R"||ch==="C"){
   // v126: alero al norte de 34px (v125: 16px). Causa del fallo v125:
   // el margen de tileWalk deja los pies como máximo a 17px del borde
   // norte del tejado (p. ej. pies y=127, tejado desde y=144) y el
   // alero de 16px empezaba en y=128: no solapaba ni un píxel con las
   // piernas y el sprite se veía entero sobre la primera fila de
   // tejas. Con 34px el alero empieza en y=110 y tapa las piernas
   // (sprite ~38px de alto: se ve cintura arriba) en base y en primer
   // plano; por delante (fachada) se ve entero. Colisión intacta.
   c.drawImage(img,sx,sy,128,128,x-2,y-46,TS+4,TS+46); // v131: alero 46px, tapa piernas detras de la Posada
   c.fillStyle=hash(Math.floor(i/3),j,301)>.25?"rgba(120,40,30,.10)":"rgba(40,60,140,.10)";
   c.fillRect(x-2,y-46,TS+4,TS+46); // v131: tinte por edificio, tejados menos repetidos
  }else if("TNW#obuBc".includes(ch)){
   // v125/v126: objetos con fondo opaco cuadrado en el atlas (árbol,
   // pozo, valla, roca, ruina y ahora también baya B y cristal c, que
   // se pegaban como insertos cuadrados): recorte orgánico irregular
   // sobre el campo de suelo continuo, sin suelo cuadrado debajo.
   const rx=ch==="#"?TS*.56:ch==="W"?TS*.42:TS*.54,
    ry=ch==="#"?TS*.34:ch==="W"?TS*.4:ch==="o"||ch==="b"?TS*.44:TS*.52;
   const cy=y+TS*(ch==="#"?.62:ch==="W"?.55:.5);
   c.save();c.beginPath();
   for(let q=0;q<=10;q++){const ang=q/10*6.283;
    const rr=.86+hash(i*3+q,j*5,121)*.22;
    const vx=x+TS/2+Math.cos(ang)*rx*rr,vy=cy+Math.sin(ang)*ry*rr;
    if(q===0)c.moveTo(vx,vy);else c.lineTo(vx,vy);}
   c.closePath();c.clip();
   const sc=ch==="T"||ch==="N"?1.12:1.06,w2=TS*sc;
   c.drawImage(img,sx,sy,128,128,x-(w2-TS)/2,y-(w2-TS)*.7,w2,w2);
   c.restore();
  }else c.drawImage(img,sx+ox,sy+oy,sw,sw,x,y,TS,TS);
  

  if(ch==="a"){c.fillStyle="rgba(150,220,255,.9)";c.beginPath();c.moveTo(x+24,y+4);c.lineTo(x+32,y+18);c.lineTo(x+24,y+30);c.lineTo(x+16,y+18);c.closePath();c.fill();}
  if(ch==="l"){const lg=c.createRadialGradient(x+24,y+13,2,x+24,y+13,26);
   lg.addColorStop(0,"rgba(255,214,110,.55)");lg.addColorStop(1,"rgba(255,214,110,0)");
   c.fillStyle=lg;c.fillRect(x-2,y-13,52,52);
   c.fillStyle="#23232e";c.fillRect(x+22,y+15,4,29);c.fillRect(x+17,y+6,14,4);
   c.fillStyle="#3a3a48";c.fillRect(x+18,y+9,12,11);
   c.fillStyle="#ffe9a8";c.fillRect(x+20,y+11,8,7);}
 }
 // --- Pulido visual v117: autotiling orgánico reutilizable ---
 // Solo dibujo: no toca rejillas, colisión, NPC, cofres ni eventos.
 const GROUND=new Set(["grass","dirt","cobble","water","forestfloor","stone","ash","floor","sand","bridge"]);
 const PAL={grass:["#2e7d32","#1b4d24","#57a64b"],dirt:["#9a6a3b","#6e4a26","#c08d52"],
  cobble:["#7d8aa0","#55627a","#a7b4c8"],water:["#1d5fa8","#123f74","#7fc4e8"],
  forestfloor:["#3a5f3a","#27402a","#5d8a55"],stone:["#8a8f9a","#5d626e","#b9bec9"],
  ash:["#6b6f78","#454953","#9aa0ab"],floor:["#4a6b4a","#2f4a32","#6f9a68"],
  sand:["#d9bd85","#b2945c","#f0dcab"],bridge:["#8a5a33","#5f3d20","#b07c46"]};
 const hash=(i,j,k)=>{let h=(i*374761393+j*668265263+(k||0)*974634211)>>>0;
  h=(h^(h>>13))*1274126177>>>0;return((h^(h>>16))>>>0)/4294967295;};
 const px=(c,x,y,s,col)=>{c.fillStyle=col;c.fillRect(x|0,y|0,s,s);};
 function fringe(c,x0,y0,x1,y1,name,seed,scale){
  const pal=PAL[name]||PAL.grass,len=Math.hypot(x1-x0,y1-y0),steps=Math.max(3,len/7|0),sc=scale||1;
  for(let s=0;s<=steps;s++){const t=s/steps,h1=hash(seed,s,1),h2=hash(seed,s,2);
   const cx=x0+(x1-x0)*t+(h1-.5)*6*sc,cy=y0+(y1-y0)*t+(h2-.5)*6*sc,r=(3+h1*5)*sc;
   for(let a=0;a<9;a++){const ang=a/9*6.283,rr=r*(.45+hash(seed,s*9+a,3)*.6);
    px(c,cx+Math.cos(ang)*rr,cy+Math.sin(ang)*rr*.72,3,pal[a%3]);}
   px(c,cx,cy,3,pal[0]);}}
 // --- v126: autotiling real por esquinas (dual-grid) ---
 // El fleco procedural de v117-v125 seguía leyéndose como damero: cada
 // casilla dibujaba su textura con giro/espejo propio y los bordes eran
 // dientes sobre rectas de 48px. Ahora el suelo es un CAMPO continuo:
 // cada píxel toma los pesos de los 4 centros de casilla vecinos (las
 // esquinas de la rejilla dual), con el borde deformado por ruido de
 // valor continuo (±5px) y esquinas redondeadas por la interpolación;
 // la textura se muestrea en coordenadas del MUNDO (espejo continuo,
 // dos muestras mezcladas), así no hay costura ni reinicio por casilla
 // en hierba, adoquín, camino, río ni orillas. Solo dibujo: rejilla,
 // colisión, NPC, cofres y eventos intactos. Se calcula una vez al
 // cargar (2 fotogramas por zona; los espejos del Bosque se voltean).
 const TERRAIN_SUB={grass:[8,8,112,112],dirt:[16,16,96,96],cobble:[4,4,120,120],
  water:[4,4,120,120],stone:[4,4,120,120],sand:[45,40,70,60],ash:[8,8,112,112],
  floor:[8,8,112,112],forestfloor:[8,8,112,112],bridge:[20,4,84,120]};
 const TERRAIN_PERIOD={grass:250,cobble:230,dirt:250,water:270,stone:185,sand:230,
  floor:250,ash:240,forestfloor:250,bridge:130};
 const TERRAIN_BIAS={dirt:.07,cobble:.06,water:.03,stone:.05,ash:.02,bridge:-9};
 const TERRAIN_FLAT={dirt:.3,grass:.45,floor:.35,forestfloor:.25,ash:.2};
 const atlasDataCache={};
 function atlasData(zone){
  if(atlasDataCache[zone])return atlasDataCache[zone];
  const cvA=document.createElement("canvas");cvA.width=512;cvA.height=512;
  const cA=cvA.getContext("2d");
  cA.drawImage(zone==="village"?atlasImg:forestAtlasImg,0,0);
  const d=cA.getImageData(0,0,512,512).data;
  atlasDataCache[zone]=d;return d;}
 function noiseGrid(seed,cell){
  const gw=Math.ceil(GW*TS/cell)+2,gh=Math.ceil(GH*TS/cell)+2;
  const g=new Float32Array(gw*gh);
  for(let j=0;j<gh;j++)for(let i=0;i<gw;i++)g[j*gw+i]=hash(i,j,seed);
  return{g,gw,cell};}
 function noiseAt(n,x,y){
  const u=x/n.cell,v=y/n.cell,i=Math.floor(u),j=Math.floor(v);
  let fx=u-i,fy=v-j;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
  const a=n.g[j*n.gw+i],b=n.g[j*n.gw+i+1],cc=n.g[(j+1)*n.gw+i],d=n.g[(j+1)*n.gw+i+1];
  return a+(b-a)*fx+(cc-a)*fy+(a-b-cc+d)*fx*fy;}
 function groundField(c,grid,zone,frame){
  const order=zone==="village"?ATLAS_ORDER:FOREST_ORDER;
  const names=[],under=[];
  for(let j=0;j<GH;j++){names.push([]);under.push([]);
   for(let i=0;i<GW;i++){const ch=grid[j][i];
    // Farola (l) y flores (f) no son terreno: heredan el suelo vecino,
    // si no quedaban islas cuadradas de hierba en mitad de la plaza.
    const n=(ch==="l"||ch==="f")?"object":tileName(ch,zone);
    names[j].push(n);under[j].push(n);}}
  // Bajo edificios/árboles/objetos manda el suelo vecino mayoritario,
  // nunca el agua (la valla y los árboles de la orilla quedaban sobre
  // una mancha azul), para que el margen sea calle/hierba continua.
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){
   if(GROUND.has(names[j][i]))continue;
   const cnt={};
   for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){
    const ii=i+di,jj=j+dj;
    if(ii>=0&&jj>=0&&ii<GW&&jj<GH&&GROUND.has(names[jj][ii])
       &&names[jj][ii]!=="water"&&names[jj][ii]!=="bridge")
     cnt[names[jj][ii]]=(cnt[names[jj][ii]]||0)+1;}
   let best=zone==="village"?"grass":"floor",bn=-1;
   for(const k in cnt)if(cnt[k]>bn){bn=cnt[k];best=k;}
   under[j][i]=best;}
  const terrains=[];
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)
   if(!terrains.includes(under[j][i]))terrains.push(under[j][i]);
  if(terrains.includes("water")&&!terrains.includes("sand"))terrains.push("sand");
  const tidx={};terrains.forEach((t,n)=>tidx[t]=n);
  const cellIdx=new Int8Array(GW*GH),bridgeMask=new Uint8Array(GW*GH);
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){
   cellIdx[j*GW+i]=tidx[under[j][i]];
   if(grid[j][i]==="=")bridgeMask[j*GW+i]=1;}
  const px=atlasData(zone);
  const NT=terrains.length;
  const pSx=new Int32Array(NT),pSy=new Int32Array(NT),pSw=new Int32Array(NT),
   pSh=new Int32Array(NT),pScale=new Float32Array(NT),pBias=new Float32Array(NT),
   pFlat=new Float32Array(NT),pAvg=new Float32Array(NT*3);
  terrains.forEach((name,n)=>{
   const idx=order.indexOf(name);
   let sub=TERRAIN_SUB[name]||[8,8,112,112];
   if(zone!=="village"&&name==="sand")sub=[10,10,108,108];
   if(zone!=="village"&&name==="bridge")sub=[16,18,96,92];
   pSx[n]=(idx%4)*128+sub[0];pSy[n]=Math.floor(idx/4)*128+sub[1];
   pSw[n]=sub[2];pSh[n]=sub[3];
   pScale[n]=sub[2]/(TERRAIN_PERIOD[name]||240);
   pBias[n]=TERRAIN_BIAS[name]||0;pFlat[n]=TERRAIN_FLAT[name]||0;
   // v135: en el Bosque la tierra no se come la hierba (bias -.03):
   // los caminos se leen como senderos, no como bandas marrones.
   if(zone!=="village"&&name==="dirt")pBias[n]=-.03;
   let ar=0,ag=0,ab=0,an=0;
   for(let yy=0;yy<sub[3];yy+=6)for(let xx=0;xx<sub[2];xx+=6){
    const o=((pSy[n]+yy)*512+pSx[n]+xx)*4;ar+=px[o];ag+=px[o+1];ab+=px[o+2];an++;}
   pAvg[n*3]=ar/an;pAvg[n*3+1]=ag/an;pAvg[n*3+2]=ab/an;});
  const waterIdx=tidx.water!==undefined?tidx.water:-1;
  const sandIdx=tidx.sand!==undefined?tidx.sand:-1;
  const bridgeIdx=tidx.bridge!==undefined?tidx.bridge:-1;
  const W=GW*TS,H=GH*TS;
  // Deformación del borde muestreada en bloques de 4px (pixel art y
  // mucho más barata que ruido por píxel en el móvil).
  const BW=Math.ceil(W/4),BH=Math.ceil(H/4);
  const warpX=new Float32Array(BW*BH),warpY=new Float32Array(BW*BH);
  // v132: en el Bosque las formas seguían rectangulares/damero
  // (playtest v131: estanques y parches). Solo dibujo, solo Bosque:
  // deformación mayor, transición más redonda, borde entre terrenos
  // moteado (dither de píxel, nítido) en vez de corte recto, moteado
  // amplio de luz sobre los parches y orilla de arena de ancho
  // irregular. La guarda visual=colisión de v127 sigue mandando: el
  // agua nunca se dibuja sobre casilla transitable. Puerto intacto.
  const forest=zone!=="village";
  const warpA=forest?32:14,warpB=forest?17:8; // v136: mas curva en el Bosque (preview mirada)
  const mottle=new Float32Array(BW*BH),shoreN=new Float32Array(BW*BH);
  const w90x=noiseGrid(11,90),w30x=noiseGrid(12,30);
  const w90y=noiseGrid(21,90),w30y=noiseGrid(22,30);
  const motG=noiseGrid(31,150),shoreG=noiseGrid(41,30); // v142
  for(let by=0;by<BH;by++)for(let bx=0;bx<BW;bx++){
   const x=bx*4+2,y=by*4+2;
   warpX[by*BW+bx]=(noiseAt(w90x,x,y)-.5)*warpA+(noiseAt(w30x,x,y)-.5)*warpB;
   warpY[by*BW+bx]=(noiseAt(w90y,x,y)-.5)*warpA+(noiseAt(w30y,x,y)-.5)*warpB;
   mottle[by*BW+bx]=noiseAt(motG,x,y);
   shoreN[by*BW+bx]=noiseAt(shoreG,x,y);}
  // v137 Bosque, causa raiz medida (preview v136 mirada + conteo):
  // el argmax bilineal de los 4 centros vecinos da fronteras rectas
  // entre centros (595 adyacencias distintas de 48px) y la guarda
  // de agua recortaba a la casilla: estanques con esquinas de 90
  // grados pese a deformacion/dither. Ahora la clasificacion del
  // Bosque es un campo de discos: cada casilla aporta un disco con
  // centro desplazado (+-12px, agua/puente +-7) y radio segun
  // terreno x0.90-1.14, muestreado en coordenadas deformadas
  // (x1.25; agua x0.35 para no invadir suelo transitable) con
  // ruido continuo por terreno en el score. El agua es mancha por
  // umbral de distancia a sus centros (esquinas redondas, orilla
  // de arena estrecha), no el rectangulo de casillas. Solo dibujo:
  // rejilla/colision/NPC/cofres/eventos/salidas intactos; Puerto
  // sigue con el campo bilineal de siempre. Clasificacion en
  // bloques de 2px (pixel art) calculada una vez al cargar.
  let discTop=null,discDiff=null,discWater=null,discBridge=null;
  const DBW=W/2,DBH=H/2;
  if(forest){
   const RAD={grass:42,floor:26,dirt:17,stone:29,ash:30,sand:35,water:44,bridge:43}; // v142: tierra 17
   const ccx=new Float32Array(GW*GH),ccy=new Float32Array(GW*GH),
    crad=new Float32Array(GW*GH);
   for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){
    const t=under[j][i],jit=t==="bridge"?14:t==="water"?8:30,cell=j*GW+i; // v140: centros de agua casi fijos, poza continua
    ccx[cell]=i*TS+24+(hash(i,j,601)-.5)*jit;
    ccy[cell]=j*TS+24+(hash(i,j,602)-.5)*jit;
    crad[cell]=(RAD[t]||36)*(.90+hash(i,j,603)*.24);}
   const tNoise=new Float32Array(NT*BW*BH);
   terrains.forEach((name,n)=>{
    if(name==="bridge")return;
    // v138: el agua tambien lleva ruido en su score (antes excluida:
    // orilla de union de discos, lados casi rectos). Amp. 18/28px.
    if(name==="water"){const gw2=noiseGrid(1234,28);
     for(let by=0;by<BH;by++)for(let bx=0;bx<BW;bx++)
      tNoise[(n*BH+by)*BW+bx]=(noiseAt(gw2,bx*4+2,by*4+2)-.5)*20; // v140
     return;}
    const g1=noiseGrid(700+n*13,90),g2=noiseGrid(900+n*17,28);
    for(let by=0;by<BH;by++)for(let bx=0;bx<BW;bx++)
     tNoise[(n*BH+by)*BW+bx]=(noiseAt(g1,bx*4+2,by*4+2)-.5)*22
      +(noiseAt(g2,bx*4+2,by*4+2)-.5)*8;}); // v139: mas ruido, parches menos rectos
   discTop=new Int8Array(DBW*DBH);discDiff=new Float32Array(DBW*DBH);
   discWater=new Float32Array(DBW*DBH);discBridge=new Uint8Array(DBW*DBH);
   const scores=new Float32Array(NT);
   const landTopOf=()=>{let best=sandIdx,bw=-1e9;
    for(let n=0;n<NT;n++){if(n===bridgeIdx||n===waterIdx)continue;
     if(scores[n]>bw){bw=scores[n];best=n;}}return best;}; // v140
   for(let by2=0;by2<DBH;by2++)for(let bx2=0;bx2<DBW;bx2++){
    const x=bx2*2+1,y=by2*2+1,b4=(by2>>1)*BW+(bx2>>1);
    const wx=warpX[b4],wy=warpY[b4],shore=shoreN[b4];
    const qx=x+wx*1.6,qy=y+wy*1.6,qwx=x+wx*.35,qwy=y+wy*.35; // v139
    scores.fill(-1e9);
    const ci=Math.floor(qx/TS),cj=Math.floor(qy/TS);
    for(let j=Math.max(0,cj-2);j<=Math.min(GH-1,cj+2);j++)
     for(let i=Math.max(0,ci-2);i<=Math.min(GW-1,ci+2);i++){
      const cell=j*GW+i,ti=cellIdx[cell];
      const dx=(ti===waterIdx?qwx:qx)-ccx[cell],
       dy=(ti===waterIdx?qwy:qy)-ccy[cell];
      const sc=crad[cell]-Math.sqrt(dx*dx+dy*dy);
      if(sc>scores[ti])scores[ti]=sc;}
    for(let n=0;n<NT;n++)scores[n]+=tNoise[(n*BH+(by2>>1))*BW+(bx2>>1)];
    let top=0,topW=-1e9,second=-1,secondW=-1e9;
    for(let n=0;n<NT;n++){
     if(scores[n]>topW){second=top;secondW=topW;top=n;topW=scores[n];}
     else if(scores[n]>secondW){second=n;secondW=scores[n];}}
    const wscore=waterIdx>=0?scores[waterIdx]:-1e9;
    const own=cellIdx[Math.floor(y/TS)*GW+Math.floor(x/TS)];
    // v139: el agua SOLO se dibuja dentro de su casilla '~' (solida).
    // Antes asomaba 4-7px fuera (distOut) y las esquinas del puente
    // mostraban agua: medido 4564px de agua sobre casilla transitable
    // del Bosque (208 en '=', 964 en arena 'd', 2468 en hierba) y Nero
    // de pie dentro del rectangulo de agua entre tramos del puente
    // norte (playtest v138). Ahora la orilla vive dentro: inset
    // ondulado + banda moteada de arena con dientes (hash 2px), y
    // junto a un puente el agua llega casi al tablon sin pisarlo.
    // Fuera del agua queda la banda de arena humeda de siempre.
    let distIn=1e9,distBr=1e9,distEq=1e9,distWa=1e9; // v141
    const oi=Math.floor(x/TS),oj=Math.floor(y/TS);
    for(let j=Math.max(0,oj-1);j<=Math.min(GH-1,oj+1);j++)
     for(let i=Math.max(0,oi-1);i<=Math.min(GW-1,oi+1);i++){
      const dx=Math.max(i*TS-x,x-(i+1)*TS,0),
       dy=Math.max(j*TS-y,y-(j+1)*TS,0),dd=Math.hypot(dx,dy);
      if(grid[j][i]!=="~"&&dd<distIn)distIn=dd;
      if(grid[j][i]==="="&&dd<distBr)distBr=dd;
      if(grid[j][i]!=="="&&dd<distEq)distEq=dd;
      if(grid[j][i]==="~"&&dd<distWa)distWa=dd;} // v141
    const nearBridge=distBr<14;
    // v142: agua = region '~' entera, sin puerta de disco por
    // casilla (eso dejaba rombos de tierra entre casillas vecinas
    // y bloques azules). La orilla solo retrocede dentro de '~':
    // inset ondulado 2-10px (mitad junto a puente) y hasta 14px
    // junto a las esquinas de la rejilla para redondearlas; nunca
    // avanza sobre casilla transitable.
    const dcx=Math.min(x%TS,TS-x%TS),dcy=Math.min(y%TS,TS-y%TS);
    // v144: inset ondulado de mas amplitud (0-14, esquinas 11/44):
    // con 2-10 la orilla seguia las rectas de casilla y el estanque
    // se leia en T ortogonal (preview v143 mirada). Solo retrocede
    // dentro de '~', nunca sobre transitable.
    const insetW=Math.min(20,(shore*14)*(nearBridge?.5:1)
     +11*Math.max(0,1-Math.hypot(dcx,dcy)/44));
    let isWater=grid[oj][oi]==="~"&&distIn>=insetW;
    if(isWater){const band=(4+shore*10)*(nearBridge?.6:1);
     if(distIn<band&&hash(bx2,by2,78)<(band-distIn)/band*.35) // v144: dientes orilla
      isWater=false;} // dientes de arena en la orilla interior
    if(isWater){second=top;secondW=topW;top=waterIdx;topW=wscore;}
    else if(top===waterIdx)top=sandIdx;
    else if(sandIdx>=0&&wscore>32+shore*6 // v144: banda orilla mas estrecha
      &&(top===tidx.grass||top===tidx.floor||top===tidx.dirt)){
     second=top;secondW=topW;top=sandIdx;topW=wscore;}
    if(own===waterIdx&&top!==waterIdx&&top!==sandIdx)
     // v140: orilla interior moteada arena/tierra vecina, no marco
     // recto de arena pegado al borde de la casilla.
     top=(wscore>14||hash(bx2,by2,80)<.6)?sandIdx:landTopOf(); // v144: menos halo arena
    const diff=topW-secondW;
    if(second>=0&&top!==waterIdx&&second!==waterIdx&&own!==waterIdx&&diff<7
      &&hash(bx2,by2,77)<(7-diff)/7*.55)top=second; // v139: dither mas ancho
    // v142 puente como puente: tablon erosionado 8px de la region
    // '=' (antes 14: tablon estrecho y lenguas a hierba = T). La
    // franja lateral solo es agua junto a agua real (distWa<13),
    // junto a tierra es orilla; ningun pie con margen tileWalk
    // 14px a '~' puede pisar el agua lateral (queda dentro de los
    // 8px del borde, tras la barandilla de polish). Lenguas solo
    // en entradas reales: vecino camino/suelo 'pm' con lado
    // opuesto de ruta ('=','~','p','m'), o tierra con agua '~'
    // vecina de la casilla y opuesto '='/'~' (puente sobre agua).
    let bridgeVis=0;
    if(bridgeIdx>=0&&grid[oj][oi]==="="){
     bridgeVis=distEq>=8+(shore-.5)*12?1:0; // v144: borde tablon ondulado
     if(bridgeVis){const dband=11+shore*7;
      if(distEq<dband&&hash(bx2,by2,79)<(dband-distEq)/dband*.22)
       bridgeVis=0;}
     if(!bridgeVis){
      const half=10+(shore-.5)*4;
      const nbAt=(di,dj)=>{const ii=oi+di,jj=oj+dj;
       return(ii<0||jj<0||ii>=GW||jj>=GH)?"T":grid[jj][ii];};
      const hasWa=nbAt(1,0)==="~"||nbAt(-1,0)==="~"
       ||nbAt(0,1)==="~"||nbAt(0,-1)==="~";
      const tongue=(di,dj)=>{const nb=nbAt(di,dj),opp=nbAt(-di,-dj);
       if(nb==="="||"T~HRCWob#NucBD".includes(nb))return false;
       if("pm".includes(nb))return"=~pm".includes(opp);
       return hasWa&&"=~".includes(opp);};
      if((tongue(1,0)&&x>=(oi+1)*TS-16&&Math.abs(y-(oj*TS+24))<half)
       ||(tongue(-1,0)&&x<oi*TS+16&&Math.abs(y-(oj*TS+24))<half)
       ||(tongue(0,1)&&y>=(oj+1)*TS-16&&Math.abs(x-(oi*TS+24))<half)
       ||(tongue(0,-1)&&y<oj*TS+16&&Math.abs(x-(oi*TS+24))<half))
       bridgeVis=1;}}
    if(grid[oj][oi]==="="&&bridgeIdx>=0){
     if(bridgeVis)top=bridgeIdx;
     // v141: franja lateral agua solo junto a agua real; junto a
     // tierra/arena es orilla (antes agua falsa bajo los pies).
     else top=(distWa<13&&distEq>=shore*7)?waterIdx:landTopOf();} // v142
    // v140 guardas finales: agua solo en '~' o lateral en '='
    // (nunca sobre casilla transitable ordinaria) y tablon en '='.
    if(top===waterIdx&&grid[oj][oi]!=="~"&&grid[oj][oi]!=="=")top=sandIdx;
    if(top===bridgeIdx&&grid[oj][oi]!=="=")top=landTopOf();
    const idx2=by2*DBW+bx2;
    discTop[idx2]=top;discDiff[idx2]=diff;
    // agua lateral del puente sin espuma moteada (wWater=1)
    // v142: espuma por cercania a la orilla real; por disco de
    // casilla salpicaba las esquinas interiores del estanque.
    discWater[idx2]=top!==waterIdx?wscore
     :grid[oj][oi]==="="?25:7+Math.min(18,distIn*.8);
    discBridge[idx2]=bridgeVis;}
  }
  const img=c.createImageData(W,H),data=img.data;
  // Lista de píxeles de agua para el fotograma 1 sin recalcular el campo.
  const waterList=frame===0?{idx:new Int32Array(W*H),tx:new Float32Array(W*H),
   ty:new Float32Array(W*H),factor:new Float32Array(W*H),foam:new Uint8Array(W*H),n:0}:null;
  for(let y=0;y<H;y++){
   const cellRow=Math.floor(y/TS)*GW,warpRow=Math.floor(y/4)*BW;
   for(let x=0;x<W;x++){
    const wx=warpX[warpRow+Math.floor(x/4)],wy=warpY[warpRow+Math.floor(x/4)];
    let top,topW,secondW,wWater=0;
    let isBridge=bridgeIdx>=0&&bridgeMask[cellRow+Math.floor(x/TS)];
    if(forest){ // v137: clasificacion por campo de discos (arriba)
     const di2=(y>>1)*DBW+(x>>1);
     isBridge=discBridge[di2]&&discTop[di2]===bridgeIdx; // v138: mancha, no casilla
     top=discTop[di2];topW=discDiff[di2]/25;secondW=0;
     wWater=Math.max(0,Math.min(1,(discWater[di2]-7)/18));
    }else{
     const u=(x+wx)/TS-.5,v=(y+wy)/TS-.5;
     const i0=Math.floor(u),j0=Math.floor(v);
     // Transición afilada: esquinas redondeadas ~8px, caminos de una
     // casilla sin estrangular y rectas largas onduladas por el ruido.
     // v132: en el Bosque algo más suave (1.95) para esquinas de
     // estanque/parche más redondas; el moteado de borde hace el resto.
     const sharp=forest?1.62:2.15; // v136: esquinas mas redondas en el Bosque
     let fx=(u-i0-.5)*sharp+.5;fx=fx<0?0:fx>1?1:fx;
     let fy=(v-j0-.5)*sharp+.5;fy=fy<0?0:fy>1?1:fy;
     const ia=i0<0?0:i0>GW-1?GW-1:i0,ib=i0+1<0?0:i0+1>GW-1?GW-1:i0+1;
     const ja=j0<0?0:j0>GH-1?GH-1:j0,jb=j0+1<0?0:j0+1>GH-1?GH-1:j0+1;
     // Pesos de las 4 esquinas (centros vecinos), desenrollados.
     let t0=cellIdx[ja*GW+ia],t1=cellIdx[ja*GW+ib],
         t2=cellIdx[jb*GW+ia],t3=cellIdx[jb*GW+ib];
     let w0=(1-fx)*(1-fy),w1=fx*(1-fy),w2=(1-fx)*fy,w3=fx*fy;
     if(t1===t0){w0+=w1;t1=-1;} if(t2===t0){w0+=w2;t2=-1;}
     else if(t2===t1){w1+=w2;t2=-1;}
     if(t3===t0){w0+=w3;t3=-1;} else if(t3===t1){w1+=w3;t3=-1;}
     else if(t3===t2){w2+=w3;t3=-1;}
     wWater=0;
     if(waterIdx>=0){
      if(t0===waterIdx)wWater=w0;else if(t1===waterIdx)wWater=w1;
      else if(t2===waterIdx)wWater=w2;else if(t3===waterIdx)wWater=w3;}
     let sandW=0;
     if(waterIdx>=0&&sandIdx>=0&&wWater>.12&&wWater<.88){
      // Orilla: banda de arena donde el peso del agua es intermedio; el
      // agua nunca invade la casilla transitable (v124) y la playa se
      // lee continua a lo largo de río/muelle, sin dientes cuadrados.
      sandW=Math.pow(Math.max(0,1-Math.abs(wWater-.48)/.38),1.3)*1.25;
      // v132: ancho de orilla irregular en el Bosque (la banda uniforme
      // dibujaba el rectángulo del estanque); ruido continuo de 36px.
      if(forest)sandW*=.05+shoreN[warpRow+Math.floor(x/4)]*.55; // v136: orilla de arena casi sin marco
      if(wWater<.55){ // empuja el agua dentro de su casilla
       if(t0===waterIdx)w0*=.55;else if(t1===waterIdx)w1*=.55;
       else if(t2===waterIdx)w2*=.55;else if(t3===waterIdx)w3*=.55;}}
     top=t0;topW=w0+pBias[t0];secondW=-1e9;let second=-1;
     if(t1>=0){const w=w1+pBias[t1];
      if(w>topW){secondW=topW;second=top;topW=w;top=t1;}
      else if(w>secondW){secondW=w;second=t1;}}
     if(t2>=0){const w=w2+pBias[t2];
      if(w>topW){secondW=topW;second=top;topW=w;top=t2;}
      else if(w>secondW){secondW=w;second=t2;}}
     if(t3>=0){const w=w3+pBias[t3];
      if(w>topW){secondW=topW;second=top;topW=w;top=t3;}
      else if(w>secondW){secondW=w;second=t3;}}
     if(sandW>0){
      if(top===sandIdx)topW+=sandW;
      else if(sandW>topW){secondW=topW;second=top;topW=sandW;top=sandIdx;}
      else if(sandW>secondW){secondW=sandW;second=sandIdx;}}
     // v132: borde moteado en el Bosque. Donde dos terrenos casi
     // empatan, parte de los píxeles (bloques de 2px, hash 0..0.5)
     // toman el segundo terreno: la frontera deja de ser una recta de
     // casilla y se lee como orilla/mata orgánica, sin suavizar.
     // Nunca con agua ni puente: la guarda de abajo sigue intacta.
     if(forest&&second>=0&&top!==waterIdx&&second!==waterIdx
        &&top!==bridgeIdx&&second!==bridgeIdx){
      const diff0=topW-secondW;
      if(diff0<.34&&hash(Math.floor(x/2),Math.floor(y/2),77)*2
         <(.34-diff0)*2.2)top=second;} // v136: banda moteada mas ancha
     // v132: borde del agua erosionado a motas de arena dentro de la
     // propia casilla de agua (la guarda de abajo lo permite: arena
     // sobre agua sí, tierra no). El estanque pierde el marco recto.
     if(forest&&top===waterIdx&&sandIdx>=0&&wWater<.88
        &&hash(Math.floor(x/2),Math.floor(y/2),78)*2<(.88-wWater)*2.0) // v136: orilla mas erosionada
      top=sandIdx;
     if(isBridge)top=bridgeIdx; // tablón recto continuo sobre el agua
      // v127: guarda visual=colisión con la deformación mayor: el
      // agua no se dibuja sobre casilla transitable (se ve arena de
      // orilla) ni la tierra sobre casilla de agua (salvo esa arena).
      const own=cellIdx[cellRow+Math.floor(x/TS)];
      if(!isBridge&&waterIdx>=0){
       if(top===waterIdx&&own!==waterIdx)top=sandIdx>=0?sandIdx:own;
       else if(own===waterIdx&&top!==waterIdx&&top!==sandIdx)
        top=(sandW>.35&&sandIdx>=0)?sandIdx:waterIdx;}
    }
    const sw=pSw[top],sh=pSh[top],scale=pScale[top];
    const tx=x+wx*.35+(top===waterIdx?frame*18:0)+(isBridge?45:0),ty=y+wy*.35+(isBridge?30:0);
    let mx=(tx*scale)%(2*sw);if(mx<0)mx+=2*sw;if(mx>sw)mx=2*sw-mx;
    let my=(ty*scale)%(2*sh);if(my<0)my+=2*sh;if(my>sh)my=2*sh-my;
    const oA=((pSy[top]+Math.floor(my))*512+pSx[top]+Math.floor(mx))*4;
    let r,g,b;
    if(isBridge){r=px[oA];g=px[oA+1];b=px[oA+2];}
    else{ // segunda muestra girada: fuera espejo kaleidoscópico
     let nx=((ty+173)*scale)%(2*sw);if(nx<0)nx+=2*sw;if(nx>sw)nx=2*sw-nx;
     let ny=((tx+97)*scale)%(2*sh);if(ny<0)ny+=2*sh;if(ny>sh)ny=2*sh-ny;
     const oB=((pSy[top]+Math.floor(ny))*512+pSx[top]+Math.floor(nx))*4;
     r=px[oA]*.58+px[oB]*.42;g=px[oA+1]*.58+px[oB+1]*.42;b=px[oA+2]*.58+px[oB+2]*.42;}
    const flat=pFlat[top];
    if(flat){r=r*(1-flat)+pAvg[top*3]*flat;
     g=g*(1-flat)+pAvg[top*3+1]*flat;b=b*(1-flat)+pAvg[top*3+2]*flat;}
    // Borde cosido: oscurecido fino + moteado donde dos terrenos se tocan.
    const diff=isBridge?1:topW-secondW;
    const edge=diff>=.16?0:1-diff/.16;
    let factor=1-edge*(forest?.12:.22); // v138: sin contorno de parche en el Bosque
    // v132: moteado amplio en el Bosque (claros y sombra de copa de
    // ~150px cruzando casillas): los parches dejan de ser planos
    // uniformes con borde rectangular.
    if(forest&&!isBridge)
     factor*=.80+mottle[warpRow+Math.floor(x/4)]*.42; // v136: moteado amplio mas marcado
    if(edge>.55&&hash(Math.floor(x/3),Math.floor(y/3),41)>.72)factor*=.78;
    r*=factor;g*=factor;b*=factor;
    // v138: base unificada del Bosque (causa raiz medida a viewport:
    // hierba verde azulada (17,61,64) contra suelo/tierra marron
    // (40,34,27)/(65,55,36) y arena palida (159,131,94) = damero por
    // contraste, no costura de textura). Suelo/piedra/ceniza hacia la
    // hierba, tierra menos naranja, arena humeda oscura y estrecha.
    if(forest&&top===sandIdx){r*=.16;g*=.3;b*=.34;} // v144: orilla tierra humeda, sin halo marron
    if(forest&&top===tidx.dirt){r*=.42;g*=.95;b*=1.05;} // v142: tierra hacia la hierba
    if(forest&&top===tidx.floor){r*=.45;g*=1.7;b*=1.9;} // v142: suelo hacia la hierba
    if(forest&&top===waterIdx){r*=.72;g*=.9;b*=.98;} // v142: agua profunda, menos bloque
    if(forest&&top===tidx.stone){r*=.7;g*=.85;b*=.9;}
    if(forest&&top===tidx.ash){r*=.75;g*=.85;b*=.85;}
    let foam=0;
    if(top===waterIdx&&wWater<.92&&hash(Math.floor(x/3),Math.floor(y/3),42)>.6){
     foam=1;r+=(240-r)*.3;g+=(250-g)*.3;b+=(255-b)*.3;} // espuma en el agua
    const o=(y*W+x)*4;
    data[o]=r;data[o+1]=g;data[o+2]=b;data[o+3]=255;
    if(waterList&&top===waterIdx){
     const n=waterList.n++;
     waterList.idx[n]=o;waterList.tx[n]=tx;waterList.ty[n]=ty;
     waterList.factor[n]=factor;waterList.foam[n]=foam;}
   }
  }
  c.putImageData(img,0,0);
  return waterList;}
 // Fotograma 1: misma escena, solo se desplaza la textura del agua.
 function waterFrame(srcCanvas,waterList,zone){
  const cv2=document.createElement("canvas");cv2.width=srcCanvas.width;cv2.height=srcCanvas.height;
  const c=cv2.getContext("2d");c.imageSmoothingEnabled=false;
  c.drawImage(srcCanvas,0,0);
  if(waterList&&waterList.n){
   const px=atlasData(zone);
   const order=zone==="village"?ATLAS_ORDER:FOREST_ORDER;
   const idx=order.indexOf("water");
   const sub=TERRAIN_SUB.water,sx0=(idx%4)*128+sub[0],sy0=Math.floor(idx/4)*128+sub[1];
   const sw=sub[2],sh=sub[3],scale=sw/TERRAIN_PERIOD.water;
   const img=c.getImageData(0,0,cv2.width,cv2.height),data=img.data;
   for(let n=0;n<waterList.n;n++){
    const tx=waterList.tx[n]+18,ty=waterList.ty[n];
    let mx=(tx*scale)%(2*sw);if(mx<0)mx+=2*sw;if(mx>sw)mx=2*sw-mx;
    let my=(ty*scale)%(2*sh);if(my<0)my+=2*sh;if(my>sh)my=2*sh-my;
    const oA=((sy0+Math.floor(my))*512+sx0+Math.floor(mx))*4;
    let nx=((ty+173)*scale)%(2*sw);if(nx<0)nx+=2*sw;if(nx>sw)nx=2*sw-nx;
    let ny=((tx+97)*scale)%(2*sh);if(ny<0)ny+=2*sh;if(ny>sh)ny=2*sh-ny;
    const oB=((sy0+Math.floor(ny))*512+sx0+Math.floor(nx))*4;
    let r=(px[oA]*.58+px[oB]*.42)*waterList.factor[n];
    let g=(px[oA+1]*.58+px[oB+1]*.42)*waterList.factor[n];
    let b=(px[oA+2]*.58+px[oB+2]*.42)*waterList.factor[n];
    if(zone!=="village"){r*=.72;g*=.9;b*=.98;} // v142: tinte del fotograma 0
    if(waterList.foam[n]){r+=(240-r)*.3;g+=(250-g)*.3;b+=(255-b)*.3;}
    const o=waterList.idx[n];
    data[o]=r;data[o+1]=g;data[o+2]=b;data[o+3]=255;}
   c.putImageData(img,0,0);}
  cv2.complete=true;cv2.naturalWidth=cv2.width;cv2.naturalHeight=cv2.height;
  return cv2;}
 // v126: copa con tamaño y centro variados por árbol (filas de bolas
 // idénticas leían como damero); la misma geometría en base y primer
 // plano para que la profundidad tape exactamente la copa dibujada.
 // v130: copa algo menor y menos desplazada (antes hasta 1.40 y ±8px:
 // el voladizo llegaba a los pies junto a la copa y parecía que se
 // pisaba). Con el margen de copa de tileWalk (16px) el borde de la
 // copa ya no alcanza el punto de los pies; la variación por árbol
 // se mantiene para romper las filas.
 const canopyGeom=(i,j)=>{const sc=.72+hash(i,j,7)*.62,w=TS*sc; // v138: centros +-17/+-13 y tamano 34-64, filas rotas
  return{w,cx:i*TS+TS/2+(hash(i,j,141)-.5)*34,cy:j*TS+TS/2+(hash(i,j,142)-.5)*26};};
 // v127: tinte por árbol (verde cálido/frío/azulado) para que la
 // arboleda no se lea como bolas idénticas en fila.
 const canopyTint=(i,j)=>{const h=hash(i,j,143);
   return h<.33?"rgba(255,214,120,.16)":h<.66?"rgba(40,90,200,.16)"
    :"rgba(120,255,170,.13)";}; // v137: tinte mas variado
 // v130: cumbrera y chimenea sobre el tejado (base y primer plano, la
 // misma geometría): las casas dejan de ser rectángulos de teja
 // repetida y cada tejado se lee con su borde norte y su chimenea.
 function roofExtras(c,grid,i,j,ch){
  const x=i*TS,y=j*TS;
  const north=j>0?grid[j-1][i]:"T";
  if(!"RC".includes(north)){ // cumbrera en el borde norte del tejado
   c.fillStyle="rgba(38,14,14,.55)";c.fillRect(x-2,y-45,TS+4,4);
   c.fillStyle="rgba(255,190,130,.28)";c.fillRect(x-2,y-41,TS+4,2);}
  if(hash(i,j,201)>.40&&!"RC".includes(north)){ // chimenea de ladrillo
   const cx=x+24+hash(i,j,202)*20;
   c.fillStyle="#6e3527";c.fillRect(cx,y-42,11,20);
   c.fillStyle="#8a4a38";c.fillRect(cx,y-42,4,20);
   c.fillStyle="#3c241e";c.fillRect(cx-2,y-46,15,5);
   c.fillStyle="#1c1210";c.fillRect(cx+2,y-45,7,3);}}
 function polish(c,grid,zone,frame){
  const nameAt=(i,j)=>(i<0||j<0||i>=GW||j>=GH)?null:tileName(grid[j][i],zone);
  // v126: las transiciones entre suelos ya no se cosen aquí con
  // dientes/fringe por casilla (eso era el damero): las hace el campo
  // continuo por esquinas de groundField. Aquí solo variación, sombras,
  // copas y detalles que cruzan casillas sin dibujar cuadrados.
  // 2) Variación de suelo: briznas, flores, piedras, grietas
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){
   const n=nameAt(i,j),x=i*TS,y=j*TS,h=hash(i,j,9);
   if(n==="grass"||n==="floor"||n==="forestfloor"){
    for(let s=0;s<6;s++){const gx=x+4+hash(i,j,s)*40,gy=y+6+hash(j,i,s)*38;
     px(c,gx,gy,2,s%2?"#6fbf5a":"#1e5527");px(c,gx+2,gy-3,2,"#57a64b");}
    if(h>.72){const cols=["#fff3f6","#ffe27a","#ffb3c8"];
     for(let s=0;s<4;s++)px(c,x+8+hash(i,j,20+s)*32,y+8+hash(j,i,20+s)*32,3,cols[s%3]);}}
   else if(n==="dirt"||n==="sand"||n==="ash"){
    for(let s=0;s<5;s++)px(c,x+5+hash(i,j,s)*38,y+5+hash(j,i,s)*38,3,s%2?"#00000033":"#ffffff2e");}
   else if(n==="water"){ // v126: destellos; las manchas elípticas de
    // v121 se leían como insertos ovalados sobre el agua continua.
    for(let s=0;s<4;s++)px(c,x+4+hash(i,j,40+s)*40,y+4+hash(j,i,40+s)*40,3,"rgba(220,248,255,.5)");}
   else if(n==="cobble"||n==="stone"){
    for(let s=0;s<4;s++)px(c,x+6+hash(i,j,s)*36,y+6+hash(j,i,s)*36,2,"#0000002b");
    { // grietas que cruzan casillas (las manchas elípticas fuera, v126)
     c.strokeStyle="rgba(20,28,44,.35)";c.lineWidth=2;c.beginPath();
     let cx2=x+hash(i,j,75)*TS,cy2=y+hash(j,i,75)*TS;c.moveTo(cx2,cy2);
     for(let s=0;s<3;s++){cx2+=(hash(i,j,76+s)-.5)*30;cy2+=(hash(j,i,76+s)-.5)*22;c.lineTo(cx2,cy2);}
     c.stroke();
    }}
   if(n==="dirt"){ // piedras del camino (manchas elípticas fuera, v126)
    for(let s=0;s<4;s++){const sx2=x+4+hash(i,j,111+s)*40,sy2=y+4+hash(j,i,111+s)*40;
     px(c,sx2,sy2,4,"#8a7a68");px(c,sx2,sy2,2,"#c9bda8");}}
   if(n==="bridge"&&zone!=="village"){ // v142: barandilla inset
    // 8px en todos los lados sin vecino '=' (el puente norte no
    // tiene vecino '~' salvo al sur de la fila 6: en v141 su tramo
    // sur no mostraba barandilla, solo borde oscuro). Hueco solo
    // donde hay lengua de entrada (misma regla que groundField);
    // extremos recortados en esquina y empalmados donde la
    // barandilla continua en la casilla siguiente. Sombra bajo el
    // tablon, travesano claro y postes con capitel: se lee puente.
    const nbAt=(di,dj)=>{const ii=i+di,jj=j+dj;
     return(ii<0||jj<0||ii>=GW||jj>=GH)?"T":grid[jj][ii];};
    const hasWa=nbAt(1,0)==="~"||nbAt(-1,0)==="~"
     ||nbAt(0,1)==="~"||nbAt(0,-1)==="~";
    for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){
     const nb=nbAt(di,dj),opp=nbAt(-di,-dj);
     if(nb==="=")continue;
     const gap=!"T~HRCWob#NucBD".includes(nb)
      &&(("pm".includes(nb)&&"=~pm".includes(opp))
       ||(hasWa&&"=~".includes(opp)));
     const ins=8;
     let ax,ay,bx,by;
     if(di!==0){ax=bx=di>0?x+TS-ins:x+ins;ay=y;by=y+TS;}
     else{ay=by=dj>0?y+TS-ins:y+ins;ax=x;bx=x+TS;}
     const ux=(bx-ax)/TS,uy=(by-ay)/TS;
     let segs;
     if(gap){const mx=(ax+bx)/2,my=(ay+by)/2;
      segs=[[ax,ay,mx-ux*13,my-uy*13],[mx+ux*13,my+uy*13,bx,by]];}
     else{ // empalma si la casilla siguiente a lo largo del lado
      // tambien es '=' con ese lado expuesto; si no, esquina limpia
      const cont=sgn=>{const ci=i+dj*sgn,cj=j+di*sgn;
       if(ci<0||cj<0||ci>=GW||cj>=GH||grid[cj][ci]!=="=")return false;
       const ni=ci+di,nj=cj+dj;
       return(ni<0||nj<0||ni>=GW||nj>=GH)||grid[nj][ni]!=="=";};
      segs=[[ax+ux*(cont(-1)?0:ins),ay+uy*(cont(-1)?0:ins),
             bx-ux*(cont(1)?0:ins),by-uy*(cont(1)?0:ins)]];}
     for(const[a2x,a2y,b2x,b2y]of segs){
      c.strokeStyle="rgba(0,0,0,.35)";c.lineWidth=7;c.beginPath();
      c.moveTo(a2x+di*5,a2y+dj*5+3);c.lineTo(b2x+di*5,b2y+dj*5+3);c.stroke();
      c.strokeStyle="rgb(40,24,12)";c.lineWidth=8;c.beginPath();
      c.moveTo(a2x,a2y);c.lineTo(b2x,b2y);c.stroke();
      c.strokeStyle="rgb(198,146,86)";c.lineWidth=4;c.beginPath();
      c.moveTo(a2x,a2y);c.lineTo(b2x,b2y);c.stroke();}
     for(const[a2x,a2y,b2x,b2y]of segs)
      for(const[px2,py2]of[[a2x,a2y],[(a2x+b2x)/2,(a2y+b2y)/2],[b2x,b2y]]){
       c.fillStyle="rgb(60,38,18)";c.fillRect(px2-3,py2-3,7,7);
       c.fillStyle="rgb(226,178,112)";c.fillRect(px2-3,py2-3,7,4);}}}
   if(n==="bridge"&&zone==="village"){ // v123: tablón entero donde se pisa (muelle y
    // puentes, ambas zonas) + sombra y postes sobre el agua vecina.
    // v126: sin líneas por casilla; el tablón es continuo.
    c.fillStyle="rgba(70,44,20,.8)";
    if(nameAt(i,j+1)==="water"){c.fillStyle="rgba(6,24,52,.35)";c.fillRect(x,y+TS,TS,7);
     c.fillStyle="rgba(70,44,20,.9)";c.fillRect(x+3,y+TS-4,5,7);c.fillRect(x+TS-8,y+TS-4,5,7);}
    if(nameAt(i,j-1)==="water"){c.fillStyle="rgba(6,24,52,.30)";c.fillRect(x,y-6,TS,6);}
    if(nameAt(i+1,j)==="water"){c.fillStyle="rgba(6,24,52,.28)";c.fillRect(x+TS,y,6,TS);}
    if(nameAt(i-1,j)==="water"){c.fillStyle="rgba(6,24,52,.28)";c.fillRect(x-6,y,6,TS);}
    // v124: barandilla en el lado de agua y viga en el extremo sobre el
    // agua (extremo sur del puente sur, sur del puente central): donde
    // se pisa se ve tablón con borde, y el agua queda fuera de la viga.
    c.fillStyle="rgba(70,44,20,.95)";
    if(nameAt(i+1,j)==="water"){c.fillRect(x+TS-5,y,5,TS);
     c.fillStyle="rgba(160,110,64,.9)";c.fillRect(x+TS-5,y,2,TS);c.fillStyle="rgba(70,44,20,.95)";}
    if(nameAt(i-1,j)==="water"){c.fillRect(x,y,5,TS);
     c.fillStyle="rgba(160,110,64,.9)";c.fillRect(x+3,y,2,TS);c.fillStyle="rgba(70,44,20,.95)";}
    if(nameAt(i,j+1)==="water"){c.fillRect(x,y+TS-6,TS,6);
     c.fillStyle="rgba(160,110,64,.9)";c.fillRect(x,y+TS-6,TS,2);}
    if(nameAt(i,j-1)==="water"){c.fillRect(x,y,TS,6);
     c.fillStyle="rgba(160,110,64,.9)";c.fillRect(x,y+4,TS,2);}}}
  // 2b) v130: formas menos rectangulares, solo dibujo. Ojo: hash()
 // devuelve 0..0.5, los umbrales de aquí van en ese rango. Toldo sobre
  // cada puerta, jardín en las islas de hierba de la plaza, juncos y
  // nenúfares en el río/estanque, matas cruzando el borde del camino
  // y cumbrera/chimenea en los tejados. Nada de esto toca la rejilla.
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){
   const ch=grid[j][i],x=i*TS,y=j*TS,n=nameAt(i,j);
   if("RC".includes(ch))roofExtras(c,grid,i,j,ch);
   if(ch==="D"){ // toldo a rayas sobre la puerta
    const cols=hash(i,j,211)>.25?["#8a2f3a","#e8dcc0"]:["#2f4a8a","#e8dcc0"];
    for(let s=0;s<6;s++){c.fillStyle=cols[s%2];
     c.fillRect(x+2+s*7.4,y+1,7.4,11);
     c.beginPath();c.arc(x+5.7+s*7.4,y+12,3.7,0,3.15);c.fill();}
    c.fillStyle="rgba(20,10,8,.45)";c.fillRect(x+2,y+13,TS-4,3);}
   if(zone==="village"&&ch==="."){ // isla de hierba entre adoquín
    let cob=0;for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){
     const nn=nameAt(i+di,j+dj);if(nn==="cobble")cob++;}
    if(cob>=3){ // jardín de plaza: borde de piedra, arbusto y flores
     c.strokeStyle="rgba(120,118,110,.9)";c.lineWidth=3;
     c.beginPath();c.ellipse(x+24,y+25,19,15,0,0,7);c.stroke();
     c.fillStyle="rgba(24,74,36,.9)";
     for(let s=0;s<5;s++){c.beginPath();
      c.arc(x+13+s*6,y+22+(s%2)*7,6,0,7);c.fill();}
     const fc=["#ffb3c8","#ffe27a","#fff3f6"];
     for(let s=0;s<7;s++)px(c,x+7+hash(i,j,220+s)*62,
      y+11+hash(j,i,220+s)*50,3,fc[s%3]);}}
   if(n==="water"){
    if(hash(i,j,231)>.33){ // nenúfar con flor
     c.fillStyle="rgba(36,110,62,.92)";c.beginPath();
     c.ellipse(x+12+hash(i,j,232)*48,y+13+hash(j,i,232)*44,8,5.5,0,0,7);
     c.fill();px(c,x+14+hash(i,j,233)*44,y+11+hash(j,i,233)*40,3,"#ffb3c8");}
    for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){ // juncos en la orilla
     const nn=nameAt(i+di,j+dj);
     if(!["sand","grass","dirt","floor"].includes(nn))continue;
     c.strokeStyle="rgba(44,120,66,.95)";c.lineWidth=2;
     for(let s=0;s<3;s++){const t=.25+s*.25;
      const bx=di?x+(di>0?TS-3:3):x+TS*t,by=dj?y+(dj>0?TS-3:3):y+TS*t;
      c.beginPath();c.moveTo(bx,by);
      c.lineTo(bx+(hash(i+s,j,234)-.5)*6,by-9-hash(j,i+s,234)*5);c.stroke();}
     // v132: piedras de orilla desfasadas en el Bosque, cruzando el
     // borde agua/arena: el estanque deja de leerse como rectángulo
     // con marco uniforme. Solo dibujo.
     if(zone!=="village"&&hash(i*5+di,j*5+dj,251)>.27){
      for(let s=0;s<3;s++){const t=.14+s*.32+hash(i+s,j,252)*.3;
       const bx=(di?x+(di>0?TS-2:2):x+TS*t)+(hash(i,j+s,255)-.25)*7,
        by=(dj?y+(dj>0?TS-2:2):y+TS*t)+(hash(j,i+s,255)-.25)*7;
       const r=2.5+hash(j,i+s,253)*5;
       c.fillStyle="rgba(82,88,84,.95)";c.beginPath();
       c.ellipse(bx,by,r,r*.62,hash(i,j+s,254)*.8,0,7);c.fill();
       c.fillStyle="rgba(150,158,150,.75)";c.beginPath();
       c.ellipse(bx-r*.25,by-r*.2,r*.45,r*.26,0,0,7);c.fill();}}}}
   if(n==="dirt"||n==="cobble"){ // matas que cruzan el borde del camino
    for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){
     const nn=nameAt(i+di,j+dj);
     if(!["grass","floor","forestfloor"].includes(nn))continue;
     if(hash(i*3+di,j*3+dj,241)<.22)continue;
     for(let s=0;s<4;s++){const t=.15+s*.23;
      const bx=di?x+(di>0?TS-2:2):x+TS*t,by=dj?y+(dj>0?TS-2:2):y+TS*t;
      px(c,bx-2,by-4,3,"#57a64b");px(c,bx+1,by-6,2,"#6fbf5a");}}}}
  // 3) Sombras de contacto y bases integradas
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){
   const ch=grid[j][i],x=i*TS,y=j*TS;
   if("TNoBucW#".includes(ch)){
    // v135: masa de sombra de arboleda en el Bosque: mancha oscura
    // irregular mayor que la casilla que funde los arboles vecinos
    // en una masa continua (antes bolas sueltas sobre hierba plana).
    if(zone!=="village"&&(ch==="T"||ch==="N")){
     c.fillStyle="rgba(7,24,13,.55)";c.beginPath();
     for(let q=0;q<=10;q++){const ang=q/10*6.283;
      const rr=.82+hash(i*3+q,j*5,401)*.36;
      const vx=x+24+Math.cos(ang)*38*rr,vy=y+30+Math.sin(ang)*30*rr;
      if(q===0)c.moveTo(vx,vy);else c.lineTo(vx,vy);}
     c.closePath();c.fill();}
    c.fillStyle="rgba(6,18,10,.34)";c.beginPath();
    c.ellipse(x+27,y+TS-3,19+hash(i,j,4)*7,7,0,0,7);c.fill();
    c.fillStyle="rgba(6,18,10,.20)";c.fillRect(x+TS-4,y+10,5,TS-12);
    // hierba/roca al pie: la base deja de parecer pegatina
    fringe(c,x+6,y+TS-4,x+TS-6,y+TS-4,zone==="village"?"grass":"floor",i*23+j*11);}
   if("RHCD".includes(ch)){
    c.fillStyle="rgba(10,14,24,.30)";c.fillRect(x,y+TS-7,TS,7);
    c.fillStyle="rgba(10,14,24,.20)";c.fillRect(x+TS-4,y+8,5,TS-10);
    if(ch==="H"&&hash(i,j,6)>.4){ // jardinera bajo ventana
     px(c,x+8,y+TS-13,5,"#c94f6d");px(c,x+16,y+TS-12,4,"#57a64b");
     px(c,x+30,y+TS-13,5,"#ffe27a");px(c,x+37,y+TS-12,4,"#57a64b");}}}
  // 4) Árboles con tamaño variado (copas que se solapan, no casillas)
  const img=zone==="village"?atlasImg:forestAtlasImg;
  const order=zone==="village"?ATLAS_ORDER:FOREST_ORDER;
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){
   const ch=grid[j][i];if(ch!=="T"&&ch!=="N")continue;
   const idx=order.indexOf(tileName(ch,zone));if(idx<0)continue;
   const{w,cx,cy}=canopyGeom(i,j);
   // v135: copas satelite en el Bosque (2 puffs menores desfasados
   // por arbol, mismo atlas): la silueta deja de ser una bola en
   // fila y las masas se solapan como en los FF. Solo dibujo; la
   // copa principal y el primer plano no cambian de geometria.
   if(zone!=="village"){
    for(let s2=0;s2<5;s2++){ // v138: 5 puffs satelite, solapan limites de casilla
     const a2=hash(i,j,410+s2)*6.283,d2=w*(.46+hash(j,i,412+s2)*.30);
     const px2=cx+Math.cos(a2)*d2,py2=cy+Math.sin(a2)*d2*.72,w2=w*(.48+hash(i,j,430+s2)*.30);
     c.save();c.beginPath();
     for(let q=0;q<=10;q++){const ang=q/10*6.283;
      const rr=.84+hash(i*3+q,j*5,420+s2)*.24;
      const vx=px2+Math.cos(ang)*w2*.52*rr;
      const vy=py2-Math.abs(Math.sin(ang))*w2*.1+Math.sin(ang)*w2*.5*rr;
      if(q===0)c.moveTo(vx,vy);else c.lineTo(vx,vy);}
     c.closePath();c.clip();
     c.drawImage(img,(idx%4)*128,Math.floor(idx/4)*128,128,128,
       px2-w2/2,py2-w2/2,w2,w2);
     c.fillStyle=canopyTint(i+s2+1,j);c.fillRect(px2-w2/2,py2-w2/2,w2,w2);
     c.restore();}
    // tronco visible al sur cuando hay suelo libre: el arbol se
    // apoya en el suelo, no flota como bola.
    if(j+1<GH&&!"TN".includes(grid[j+1][i])){
     c.fillStyle="#4a2f1c";c.fillRect(cx-3,cy+w*.30,6,13);
     c.fillStyle="#6e4a2a";c.fillRect(cx-3,cy+w*.30,2,13);}}
   c.save();c.beginPath(); // v125/v126: copa redonda irregular, no bloque
   for(let q=0;q<=10;q++){const ang=q/10*6.283;
    const rr=.84+hash(i*3+q,j*5,131)*.24;
    const vx=cx+Math.cos(ang)*w*.52*rr;
    const vy=cy-Math.abs(Math.sin(ang))*w*.1+Math.sin(ang)*w*.5*rr;
    if(q===0)c.moveTo(vx,vy);else c.lineTo(vx,vy);}
   c.closePath();c.clip();
   c.drawImage(img,(idx%4)*128,Math.floor(idx/4)*128,128,128,
     cx-w/2,cy-w/2,w,w);
    c.fillStyle=canopyTint(i,j);c.fillRect(cx-w/2,cy-w/2,w,w);c.restore();}
  // v137: masa de copas en los bordes norte/sur del Bosque. Las
  // filas de borde (27 y 25 arboles en fila 0/15) se leian como una
  // hilera de bolas; puffs entre arboles vecinos, desplazados hacia
  // fuera y de tamano variado, funden la fila en una masa continua.
  // Solo base (Nero se dibuja encima), solo dibujo.
  if(zone!=="village"){
   const idxT=order.indexOf("tree");
   for(const j of[0,GH-1])for(let i=0;i<GW-1;i++){
    if(!"TN".includes(grid[j][i])||!"TN".includes(grid[j][i+1]))continue;
    if(hash(i,j,441)<.25)continue;
    const w2=TS*(.62+hash(i,j,442)*.5);
    const px2=(i+1)*TS+(hash(i,j,443)-.5)*20;
    const py2=j*TS+TS/2+(j===0?-1:1)*(10+hash(i,j,444)*16);
    c.save();c.beginPath();
    for(let q=0;q<=10;q++){const ang=q/10*6.283;
     const rr=.84+hash(i*3+q,j*5,445)*.24;
     const vx=px2+Math.cos(ang)*w2*.52*rr;
     const vy=py2-Math.abs(Math.sin(ang))*w2*.1+Math.sin(ang)*w2*.5*rr;
     if(q===0)c.moveTo(vx,vy);else c.lineTo(vx,vy);}
    c.closePath();c.clip();
    c.drawImage(img,(idxT%4)*128,Math.floor(idxT/4)*128,128,128,
     px2-w2/2,py2-w2/2,w2,w2);
    c.fillStyle=canopyTint(i+3,j);c.fillRect(px2-w2/2,py2-w2/2,w2,w2);
    c.restore();}}
  // 5) Primer plano: copas colgantes al sur de cada arboleda
  for(let j=0;j<GH-1;j++)for(let i=0;i<GW;i++){
   if(grid[j][i]!=="T"||grid[j+1][i]==="T")continue;
   if(zone!=="village"&&j===GH-2&&i<8)continue; // v125: claro suroeste
   c.fillStyle="rgba(16,52,26,.55)";
   for(let s=0;s<5;s++){c.beginPath();
    c.arc(i*TS+6+s*9,j*TS+TS+1+hash(i,j,s)*4,5+hash(j,i,s)*3,0,7);c.fill();}}
  // 5b) v125: salida oeste de Puerto legible entre árboles (sendero de
  // piedras claras + poste con flecha al oeste) y claro en la esquina
  // suroeste del Bosque para que Nero no quede oculto tras las copas.
  if(zone==="village"){
   for(let s2=0;s2<9;s2++){const px2=52+s2*13,py2=118+Math.sin(s2*1.7)*7;
    c.fillStyle=s2%2?"rgba(240,230,200,.85)":"rgba(200,190,160,.85)";
    c.beginPath();c.ellipse(px2,py2,7,4,0,0,7);c.fill();}
   c.fillStyle="#5f3d20";c.fillRect(130,92,5,34);
   c.fillStyle="#8a5a33";c.beginPath();
   c.moveTo(98,96);c.lineTo(136,96);c.lineTo(136,108);c.lineTo(98,108);
   c.lineTo(88,102);c.closePath();c.fill();
   c.fillStyle="#ffe9a8";c.fillRect(104,100,24,3);
   // v131: espuma curva y postes en la orilla del puerto (la costa
   // recta leia como regla): arcos desfasados sobre el agua somera.
   c.strokeStyle="rgba(220,248,255,.55)";c.lineWidth=2;
   for(let s2=0;s2<26;s2++){const px2=24+s2*52+hash(s2,7,311)*22,py2=612+Math.sin(s2*1.35)*9+hash(7,s2,312)*10;
    if(px2>760&&px2<920)continue; // muelle central libre
    const fr=13+hash(s2,9,313)*10;let foamOk=true; // v139: espuma solo en '~'
    for(let q=0;q<8&&foamOk;q++){const ang=.15+q/7*2.75;
     const fx=Math.floor((px2+Math.cos(ang)*fr)/TS),
      fy=Math.floor((py2+Math.sin(ang)*fr)/TS);
     if(fx<0||fy<0||fx>=GW||fy>=GH||grid[fy][fx]!=="~")foamOk=false;}
    if(!foamOk)continue;
    c.beginPath();c.arc(px2,py2,fr,.15,2.9);c.stroke();}
   c.fillStyle="#4a2f1c";
   for(const px2 of[96,288,480,1056,1224]){c.fillRect(px2,596,6,26);c.fillStyle="#6e4a2a";c.fillRect(px2,596,6,5);c.fillStyle="#4a2f1c";}
   // v128: poste de la salida norte a Puerto del Sol (228,84), a su
   // este sobre la hierba, con flecha al norte y piedras del sendero
   // que sube desde la calle: la salida se lee sin pisarla.
   for(let s2=0;s2<5;s2++){const px2=222+Math.sin(s2*1.9)*6,py2=132-s2*13;
    c.fillStyle=s2%2?"rgba(240,230,200,.85)":"rgba(200,190,160,.85)";
    c.beginPath();c.ellipse(px2,py2,7,4,0,0,7);c.fill();}
   c.fillStyle="#5f3d20";c.fillRect(260,58,5,34);
   c.fillStyle="#8a5a33";c.beginPath();
   c.moveTo(244,44);c.lineTo(262,30);c.lineTo(280,44);c.lineTo(280,58);
   c.lineTo(244,58);c.closePath();c.fill();
   c.fillStyle="#ffe9a8";c.fillRect(259,40,6,13);
   c.beginPath();c.moveTo(254,42);c.lineTo(262,34);c.lineTo(270,42);
   c.closePath();c.fill();
  }else{
   // v135: poste del camino norte al Santuario (466,168) al oeste
   // del sendero de tierra, con flecha al norte: la salida se lee
   // sin pisarla (playtest v134 no encontraba el acceso).
   c.fillStyle="#5f3d20";c.fillRect(368,196,5,34);
   c.fillStyle="#8a5a33";c.beginPath();
   c.moveTo(352,182);c.lineTo(370,168);c.lineTo(388,182);
   c.lineTo(388,196);c.lineTo(352,196);c.closePath();c.fill();
   c.fillStyle="#ffe9a8";c.fillRect(367,178,6,13);
   c.beginPath();c.moveTo(362,180);c.lineTo(370,172);c.lineTo(378,180);
   c.closePath();c.fill();
   for(let s2=0;s2<6;s2++){const px2=452+Math.sin(s2*1.7)*8,py2=206-s2*13;
    c.fillStyle=s2%2?"rgba(240,230,200,.8)":"rgba(200,190,160,.8)";
    c.beginPath();c.ellipse(px2,py2,7,4,0,0,7);c.fill();}
   // v135: piedras erguidas y resplandor alrededor del cristal NE
   // (1176,72): punto de interes visual en el claro vacio.
   const cg=c.createRadialGradient(1176,72,4,1176,72,86);
   cg.addColorStop(0,"rgba(120,190,255,.20)");cg.addColorStop(1,"rgba(120,190,255,0)");
   c.fillStyle=cg;c.fillRect(1090,-14,172,172);
   for(let s2=0;s2<5;s2++){const a2=.6+s2*1.15;
    const px2=1176+Math.cos(a2)*40,py2=78+Math.sin(a2)*30;
    c.fillStyle="rgba(70,78,88,.95)";
    c.beginPath();c.ellipse(px2,py2,7,13,Math.cos(a2)*.3,0,7);c.fill();
    c.fillStyle="rgba(150,162,170,.8)";
    c.beginPath();c.ellipse(px2-2,py2-4,3,7,Math.cos(a2)*.3,0,7);c.fill();}
   const g2=c.createRadialGradient(170,690,10,170,690,150);
   g2.addColorStop(0,"rgba(255,240,190,.16)");g2.addColorStop(1,"rgba(255,240,190,0)");
   c.fillStyle=g2;c.fillRect(20,540,300,216);
   for(let s2=0;s2<7;s2++){const px2=196+s2*4,py2=700+s2*7;
    c.fillStyle="rgba(240,230,200,.7)";
    c.beginPath();c.ellipse(px2,py2,6,3.5,0,0,7);c.fill();}
  }
  // 6) Luz ambiental cálida por manchas (profundidad sin filtros)
  for(let s=0;s<7;s++){const lx=hash(s,3,1)*GW*TS,ly=hash(3,s,2)*GH*TS;
   const g=c.createRadialGradient(lx,ly,10,lx,ly,190);
   g.addColorStop(0,"rgba(255,236,180,.07)");g.addColorStop(1,"rgba(255,236,180,0)");
   c.fillStyle=g;c.fillRect(lx-190,ly-190,380,380);}}
 let renderCache=null;
 function render(grid,zone,tint,frame){
  if(frame&&renderCache&&renderCache.grid===grid&&renderCache.zone===zone
     &&renderCache.tint===tint)
   return waterFrame(renderCache.canvas,renderCache.water,zone);
  const cv2=document.createElement("canvas");cv2.width=GW*TS;cv2.height=GH*TS;
  const c=cv2.getContext("2d");c.imageSmoothingEnabled=false;
  const water=groundField(c,grid,zone,frame||0); // v126: suelo continuo
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){
   const ch=grid[j][i];
   if(GROUND.has(tileName(ch,zone))&&ch!=="a"&&ch!=="l")continue;
   drawTile(c,ch,i,j,zone,frame||0);}
  polish(c,grid,zone,frame||0);
  const vg=c.createRadialGradient(GW*TS/2,GH*TS/2,GH*TS*.45,GW*TS/2,GH*TS/2,GW*TS*.72);
  vg.addColorStop(0,"rgba(8,16,28,0)");vg.addColorStop(1,"rgba(8,16,28,.22)");
  c.fillStyle=vg;c.fillRect(0,0,GW*TS,GH*TS);
  if(tint){c.fillStyle=tint;c.fillRect(0,0,GW*TS,GH*TS);}
  cv2.complete=true;cv2.naturalWidth=cv2.width;cv2.naturalHeight=cv2.height;
  if(!frame)renderCache={grid,zone,tint,canvas:cv2,water};
  return cv2;}
 // Primer plano transparente: solo tiles altos (copas con su
 // voladizo hacia el norte, tejados anclados abajo y algo más altos).
 // Se redibuja sobre Nero/Azure cuando quedan detrás (v120).
 function renderFg(grid,zone){
  const cv3=document.createElement("canvas");cv3.width=GW*TS;cv3.height=GH*TS;
  const c=cv3.getContext("2d");c.imageSmoothingEnabled=false;
  const img=zone==="village"?atlasImg:forestAtlasImg;
  const order=zone==="village"?ATLAS_ORDER:FOREST_ORDER;
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){
   const ch=grid[j][i];if(!"TNRCH".includes(ch))continue;
   const idx=order.indexOf(tileName(ch,zone));if(idx<0)continue;
   const sx=(idx%4)*128,sy=Math.floor(idx/4)*128,x=i*TS,y=j*TS;
   if(ch==="T"||ch==="N"){
    const{w,cx,cy}=canopyGeom(i,j);
    c.save();c.beginPath(); // v125/v126: copa orgánica también en primer plano
    for(let q=0;q<=10;q++){const ang=q/10*6.283;
     const rr=.84+hash(i*3+q,j*5,131)*.24;
     const vx=cx+Math.cos(ang)*w*.52*rr;
     const vy=cy-Math.abs(Math.sin(ang))*w*.1+Math.sin(ang)*w*.5*rr-6;
     if(q===0)c.moveTo(vx,vy);else c.lineTo(vx,vy);}
    c.closePath();c.clip();
     c.drawImage(img,sx,sy,128,128,cx-w/2,cy-w/2-6,w,w);
     c.fillStyle=canopyTint(i,j);c.fillRect(cx-w/2,cy-w/2-6,w,w);c.restore();
   }else if(ch==="R"||ch==="C"){
    c.drawImage(img,sx,sy,128,128,x-2,y-46,TS+4,TS+46); // alero v131: tapa piernas
    c.fillStyle=hash(Math.floor(i/3),j,301)>.25?"rgba(120,40,30,.10)":"rgba(40,60,140,.10)";
    c.fillRect(x-2,y-46,TS+4,TS+46);
    roofExtras(c,grid,i,j,ch); // v130: cumbrera/chimenea también delante
   }else c.drawImage(img,sx,sy,128,128,x,y,TS,TS);
  }
  return cv3;}
 const mirror=(grid,mode)=>{let g=grid.slice();if(mode.includes("y"))g=g.reverse();if(mode.includes("x"))g=g.map(r=>r.split("").reverse().join(""));return g;};
 const ROUTES={
  forest:["216,648 456,648 456,264 216,264","456,648 456,168","216,504 1176,504 1176,264","696,648 696,552"],
  village:["120,96 120,624 456,624","120,312 1248,312","504,552 504,360 1008,360 1008,72","888,552 1200,552"]};
 const segOf=paths=>paths.flatMap(p=>{const q=p.split(" ")
   .map(s=>s.split(",").map(Number));return q.slice(1).map((b,i)=>[q[i],b]);});


 // v126: los espejos del Bosque voltean el lienzo ya renderizado en
 // vez de recalcular el campo de suelo 6 veces más al cargar.
 function flipCanvas(src,mode,tint){
  const cvF=document.createElement("canvas");cvF.width=src.width;cvF.height=src.height;
  const c=cvF.getContext("2d");c.imageSmoothingEnabled=false;
  c.translate(mode.includes("x")?src.width:0,mode.includes("y")?src.height:0);
  c.scale(mode.includes("x")?-1:1,mode.includes("y")?-1:1);
  c.drawImage(src,0,0);
  if(tint){c.setTransform(1,0,0,1,0,0);c.fillStyle=tint;c.fillRect(0,0,src.width,src.height);}
  cvF.complete=true;cvF.naturalWidth=cvF.width;cvF.naturalHeight=cvF.height;return cvF;}
 function apply(zone,grid,paintZone,tint){
  const m=MAPS[zone];if(!m)return;m.tileGrid=grid;
  if(paintZone==="village"?!atlasReady:!forestAtlasReady){pendingApply.push([zone,grid,paintZone,tint]);return;}
  const mode=zone==="forest_noroeste"?"x":zone==="forest_noreste"?"y":zone==="forest_sur"?"xy":null;
  if(mode&&MAPS.forest.tileFrames){
   m.tileFrames=MAPS.forest.tileFrames.map(f=>flipCanvas(f,mode,tint));
   m.image=m.tileFrames[0];m.tileFg=flipCanvas(MAPS.forest.tileFg,mode,null);
   try{m.img=m.image.toDataURL();}catch(e){}
   return;}
  const img=render(grid,paintZone,tint,0);
  m.tileFrames=[img,render(grid,paintZone,tint,1)];m.image=img;
  m.tileFg=renderFg(grid,paintZone);
  try{m.img=img.toDataURL();}catch(e){}}
 const flush=()=>{
  // Primero Bosque/Puerto; los espejos voltean el Bosque ya hecho.
  for(const mirrors of[false,true])
   for(let i=pendingApply.length-1;i>=0;i--){const a=pendingApply[i];
    const isMirror=a[0].startsWith("forest_");
    if(isMirror!==mirrors)continue;
    if(a[2]==="village"?atlasReady:forestAtlasReady){pendingApply.splice(i,1);apply(...a);}}};
 atlasImg.onload=()=>{atlasReady=true;flush();};
 forestAtlasImg.onload=()=>{forestAtlasReady=true;flush();};
 atlasImg.src=ATLAS_SRC;forestAtlasImg.src=FOREST_ATLAS_SRC;
 apply("forest",FOREST,"forest");
 apply("village",VILLAGE,"village");
 const SCREENS={forest_noroeste:["x","rgba(70,40,110,.10)"],forest_noreste:["y","rgba(30,80,60,.10)"],forest_sur:["xy","rgba(90,50,20,.10)"]};
 for(const[zone,[mode,tint]]of Object.entries(SCREENS))apply(zone,mirror(FOREST,mode),"forest",tint);
 for(const[zone,paths]of Object.entries(ROUTES)){MAPS[zone].paths=paths;MAPS[zone].seg=segOf(paths);}
 for(const[zone,[mode]]of Object.entries(SCREENS)){
   const f=([x,y])=>[mode.includes("x")?1344-x:x,mode.includes("y")?756-y:y];
   MAPS[zone].seg=MAPS.forest.seg.map(([a,b])=>[f(a),f(b)]);
   MAPS[zone].paths=MAPS[zone].seg.map(([a,b])=>a.join(",")+" "+b.join(","));}

 const tileWalk=(m,x,y)=>{
   const g=m.tileGrid;
   for(const[px,py]of[[x-10,y-4],[x+10,y-4],[x-10,y+5],[x+10,y+5]]){
     const i=Math.floor(px/TS),j=Math.floor(py/TS);
     if(i<0||j<0||i>=GW||j>=GH||SOLID.has(g[j][i]))return false;}
   // v140/v141: los pies que pisan '=' guardan 14px de cualquier
   // casilla '~' vecina: el agua lateral dibujada dentro de '='
   // (tras la barandilla) nunca queda bajo los pies en el lado de
   // agua. v141: tambien con el centro fuera de '=' (salida este
   // del puente norte pegada al borde sur: la esquina de los pies
   // pisaba la franja de agua sin margen). La salida de Jade
   // (720,545) queda a 38px del agua: el snap no la mueve.
   // Tambien en el muelle de Puerto (ancho util x888-936).
    for(const[px,py]of[[x-10,y-4],[x+10,y-4],[x-10,y+5],[x+10,y+5]]){
     const ci=Math.floor(px/TS),cj=Math.floor(py/TS);
     if(g[cj][ci]!=="=")continue;
     for(let j=cj-1;j<=cj+1;j++)for(let i=ci-1;i<=ci+1;i++){
      if(i<0||j<0||i>=GW||j>=GH||g[j][i]!=="~")continue;
      const dx=Math.max(i*TS-px,px-(i+1)*TS,0),
       dy=Math.max(j*TS-py,py-(j+1)*TS,0);
      if(Math.hypot(dx,dy)<14)return false;}}
   // v125: margen de casa. Los pies no pueden pegarse al tejado/fachada
   // por el norte ni por los lados (antes Nero/Azure quedaban enteros
   // sobre las tejas caminando por el norte de las casas): a 16px al
   // sur o a los lados no puede haber tejado/iglesia/fachada. Por el
   // sur de la fachada sí se puede llegar a la puerta (delante, entero).
   // v130: borde norte de la casa noroeste pisables (playtest v129).
   // Dos fugas medidas: las esquinas en diagonal (pies a x=180,y=142
   // junto a la esquina NO del tejado, sin que ningún punto de margen
   // tocara la casilla) y el frente norte a solo 17px del tejado, con
   // los pies metidos en el alero dibujado (34px). Ahora el frente
   // norte guarda 26px (pies fuera de la casilla de tejado y solo el
   // tobillo tras el alero: detrás de la Posada sigue tapando las
   // piernas y delante se ve entero) y las diagonales sur cierran las
   // esquinas de casas y copas. Sin diagonales norte: romperían la
   // salida de la Posada (500,540). Las copas guardan el mismo margen
   // sur/lados/diagonal, y su tamaño máximo baja (canopyGeom) para
   // que el voladizo no llegue a los pies.
   for(const[px,py]of[[x-10,y+26],[x+10,y+26],[x,y+26],
      [x-16,y],[x+16,y],[x-16,y+16],[x+16,y+16]]){
     const i=Math.floor(px/TS),j=Math.floor(py/TS);
     if(i>=0&&j>=0&&i<GW&&j<GH&&"RCH".includes(g[j][i]))return false;}
   for(const[px,py]of[[x-10,y+16],[x+10,y+16],
      [x-16,y],[x+16,y],[x-16,y+16],[x+16,y+16]]){
     const i=Math.floor(px/TS),j=Math.floor(py/TS);
     if(i>=0&&j>=0&&i<GW&&j<GH&&"TN".includes(g[j][i]))return false;}
   // v132: borde este/oeste de tejado (playtest v131: Nero entero
   // sobre el borde este de la Posada subiendo desde el sur). El
   // margen lateral de 16px dejaba los pies a 4px del tejado y el
   // sprite (~38px de ancho) se dibujaba sobre las tejas, sin primer
   // plano que lo tapara porque el tejado quedaba al norte/oeste.
   // Junto a tejado (R/C, no fachada: la puerta sigue accesible) se
   // guardan 28px laterales, también en diagonal sur. La calle
   // trasera (detrás Posada y=452) y la puerta (504,600) no cambian.
   // v134: tambien diagonal norte junto a tejado: en las esquinas SE
   // de las casas del oeste/sureste y junto a la Posada los pies
   // quedaban al este/oeste de la fachada con el borde del sprite
   // sobre la esquina del tejado (solape descubierto 208-312px2).
   // Solo R/C: la puerta de la Posada y la calle trasera no cambian.
   for(const[px,py]of[[x-28,y],[x+28,y],[x-28,y+16],[x+28,y+16],
      [x-28,y-16],[x+28,y-16],[x-28,y-28],[x+28,y-28]]){
     const i=Math.floor(px/TS),j=Math.floor(py/TS);
     if(i>=0&&j>=0&&i<GW&&j<GH&&"RC".includes(g[j][i]))return false;}
   return true;};
 const prevWalkable=walkable;
 walkable=function(m,x,y){
   if(m&&m.tileGrid)return tileWalk(m,x,y);
   return prevWalkable(m,x,y);};

 // Todo lo que caiga en un tile sólido con el mapa nuevo se recoloca en
 // el suelo firme más cercano: vecinos, jefes, cofres, salidas, llegadas
 // desde otras zonas y la posición guardada. Nada se borra.
 const snap=(zone,x,y)=>{
   const m=MAPS[zone];if(!m||!m.tileGrid||tileWalk(m,x,y))return[x,y];
   let best=null,bd=1e9;
   for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){
     const cx=i*TS+TS/2,cy=j*TS+TS/2;
     if(!tileWalk(m,cx,cy))continue;
     const d=Math.hypot(cx-x,cy-y);if(d<bd){bd=d;best=[cx,cy];}}
   return best||[x,y];};
 let tileFrame=0;
 setInterval(()=>{tileFrame^=1;
   for(const m of Object.values(MAPS))
     if(m.tileFrames)m.image=m.tileFrames[tileFrame];},650);
 // v133: vuelta Bosque->Puerto en el borde oeste/suroeste. La salida
 // (200,650) con radio 76 no cubría el borde pisables (x=64, y600-700:
 // sin aviso, playtest v132). Segundo punto de la misma salida en el
 // borde (72,660), mismo destino/llegada: el aviso salta pegado al
 // borde y la de siempre sigue en su sitio; un solo cartel (dedup por
 // etiqueta en ui.js/zodiaco.js) y llegada a Puerto (180,120) sin
 // aviso inmediato. Las moras (312,600) quedan lejos de ambos.
 if(MAPS.forest&&!(MAPS.forest.exits||[]).some(e=>e.to==="village"&&e.x<100))
  (MAPS.forest.exits=MAPS.forest.exits||[])
   .push({x:72,y:660,to:"village",ax:180,ay:120});
 const TILE_ZONES=["forest","village",...Object.keys(SCREENS)];
 for(const zone of TILE_ZONES){
   if(typeof NPCS!=="undefined")for(const n of NPCS)
     if(n[2]===zone)[n[3],n[4]]=snap(zone,n[3],n[4]);
   if(typeof BOSSES!=="undefined")for(const b of BOSSES)
     if(b.zone===zone)[b.x,b.y]=snap(zone,b.x,b.y);
   if(typeof HIDDEN!=="undefined"&&HIDDEN[zone])
     HIDDEN[zone]=HIDDEN[zone].map(h=>[...snap(zone,h[0],h[1]),h[2]]);
   for(const e of MAPS[zone].exits||[])[e.x,e.y]=snap(zone,e.x,e.y);
   if(typeof EXITS!=="undefined"&&typeof NAMES_M!=="undefined")
     EXITS[zone]=(MAPS[zone].exits||[]).map(e=>[e.x,e.y,NAMES_M[e.to]||e.to]);
 }
 for(const m of Object.values(MAPS))for(const e of m.exits||[])
   if(TILE_ZONES.includes(e.to))[e.ax,e.ay]=snap(e.to,e.ax,e.ay);
 if(typeof SPOTS!=="undefined")for(const s of SPOTS){
   if(s[0]==="altar"){s[1]=456;s[2]=84;}
   else[s[1],s[2]]=snap("forest",s[1],s[2]);}
 // Recolectora vivía donde ahora está el tejado de la Posada.
 if(typeof NPCS!=="undefined")for(const n of NPCS){
   // v125: algo más al oeste/sur, fuera del margen de la Posada, con la
   // etiqueta sobre su cabeza y no sobre la pared.
   // v138: en (300,512) tapaba el paso oeste de la Posada (playtest
   // v137: Nero/Recolectora solapados en el callejon); va al borde
   // oeste (232,512) y deja libre el carril este de ~72px junto a la
   // fachada. Suelo firme, dialogo igual.
   if(n[2]==="village"&&n[1]==="Recolectora de moras"){n[3]=232;n[4]=512;}
   // v125: Mercader/Forjador algo más al este/sur: sus etiquetas caían
   // sobre la esquina del tejado de la Posada y el tejadillo del pozo.
   // v133: la fachada este nueva de la Posada (col. 11) le dejaba
   // dentro del muro; va a la plaza al este (632,556), suelo firme.
   if(n[2]==="village"&&n[1]==="Mercader rebelde"){n[3]=632;n[4]=556;}
   // v134: Forjador algo mas al este/norte (712,500): a 57px del
   // Mercader sus rotulos (~90px de ancho) se pisaban con el sprite
   // del otro y el del Mercader caia sobre tejado al acercarse desde
   // el este/sureste (medido v134). Suelo firme de plaza, dialogo igual.
   if(n[2]==="village"&&n[1]==="Forjador de almas"){n[3]=712;n[4]=500;}
   // v122: la Lavandera caía en la fachada y el snap la dejaba pegada a
   // la casa, con la etiqueta sobre el tejado; va a la orilla oeste.
   if(n[2]==="village"&&n[1]==="Lavandera"){n[3]=168;n[4]=312;}
   // v130: el ala este de su casa le dejaba dentro del margen norte
   // del tejado nuevo; el Vendedor sube a la calle de su puerta.
   // v132: en (940,356) seguía entero sobre el borde norte del
   // tejado SE (playtest v131): los pies quedaban dentro del alero
   // dibujado (desde y=338) y a los NPC no les tapa el primer plano.
   // Va a la calle norte de la casa (940,318), suelo firme, lejos de
   // puertas y de otros vecinos; diálogo intacto.
   if(n[2]==="village"&&n[1]==="Vendedor de mapas"){n[3]=940;n[4]=318;}}
 if(typeof EXITS!=="undefined"&&EXITS.forest)
   EXITS.forest.push([466,168,"▲ Santuario"]);
 // v125: llegadas a Puerto en suelo firme y legible, nunca sobre tejado.
 // Bosque->Puerto apuntaba a (408,492), dentro del tejado de la Posada,
 // y el snap dejaba a Nero pegado a su borde norte como sobre las tejas;
 // ahora entra por la calle oeste junto al poste. Posada->Puerto llega
 // delante de la puerta, no en mitad de la plaza.
 for(const m of Object.values(MAPS))for(const e of m.exits||[]){
   if(e.to==="village"&&m===MAPS.forest){e.ax=180;e.ay=120;}
   if(e.to==="village"&&m===MAPS.inn){e.ax=504;e.ay=600;}
   // v130: la llegada Puerto->Bosque (250,628) nacía dentro del
   // aviso de vuelta (76px) y pulsar A te devolvía; llega algo más
   // al sureste, en hierba firme, sin aviso de salida ni de moras.
   if(e.to==="forest"&&m===MAPS.village){e.ax=300;e.ay=660;}
 }
 // v127: salidas oeste/norte de Puerto separadas y legibles.
 // v128: la salida a Puerto del Sol de historia.js (130,90) se perdía
 // al reconstruir MAPS en capas-bosque.js: no existía en
 // MAPS.village.exits y el aviso no podía saltar nunca (no era el
 // radio). Se restaura aquí, última capa, en el sendero norte
 // (228,84); la llegada original de historia.js (200,150) ya no es
 // caminable en el Puerto del Sol actual, así que se llega a
 // (600,240), calle firme, y se añade la vuelta directa
 // Sol->Puerto en (240,240) (a 360px de la llegada: sin aviso
 // inmediato; llega a la calle oeste 180,120, sin aviso de vuelta).
 if(!(MAPS.village.exits||[]).some(e=>e.to==="sol"))
  (MAPS.village.exits=MAPS.village.exits||[])
   .push({x:228,y:84,to:"sol",ax:600,ay:240});
 if(MAPS.sol&&!(MAPS.sol.exits||[]).some(e=>e.to==="village"))
  (MAPS.sol.exits=MAPS.sol.exits||[])
   .push({x:240,y:240,to:"village",ax:180,ay:120});
 if(typeof EXITS!=="undefined"&&typeof NAMES_M!=="undefined"&&MAPS.sol)
  EXITS.sol=(MAPS.sol.exits||[]).map(e=>[e.x,e.y,NAMES_M[e.to]||e.to]);
 // v129: el viaje rapido a Puerto llegaba a (500,470), sobre el
 // tejado de la Posada; ahora llega a la calle oeste (180,120),
 // como las llegadas a pie.
 if(typeof ZONE_INFO!=="undefined"&&ZONE_INFO.village)
  ZONE_INFO.village.entry=[180,120];
 for(const e of MAPS.village.exits||[]){
  if(e.to==="forest"){e.x=60;e.y=120;}
  if(e.to==="sol"){e.x=228;e.y=84;}
  // v134: la salida de la Posada vive en la puerta (500,540), ya no
  // caminable con D solida: el snap la movia a un lateral. Se restaura
  // en la puerta; el aviso salta delante de la fachada (radio 46).
  if(e.to==="inn"){e.x=500;e.y=540;}}
 if(typeof EXITS!=="undefined"&&typeof NAMES_M!=="undefined")
  EXITS.village=(MAPS.village.exits||[]).map(e=>[e.x,e.y,NAMES_M[e.to]||e.to]);
 const w=state.w;
 if(TILE_ZONES.includes(w.map))[w.x,w.y]=snap(w.map,w.x,w.y);
 // --- v118/v119: capa de primer plano (profundidad FF) ---
 // Nero/Azure se dibujan sobre el mapa entero, así que al pasar por
 // detrás (norte) de un árbol o una casa se veían ENCIMA de la copa o
 // el tejado. Aquí se redibuja, tras todo, solo el recorte del propio
 // mapa de los tiles altos que quedan al sur de los pies y solapan el
 // sprite: la copa/tejado tapa la parte baja y la cabeza asoma, como
 // en los FF clásicos. Solo dibujo; colisión y rejillas intactas.
 const TALL=new Set("TNRCH".split(""));
 const prevDraw118=draw;
 draw=function(){
  prevDraw118();
  const w=state.w,m=MAPS[w.map];
  if(!m||!m.tileGrid||!m.tileFg){flushLabels();return;}
  const c=cv.getContext("2d"),k=cv.width/vw;
  const ox=Math.max(0,Math.min(1344-vw,w.x-vw/2));
  const oy=Math.max(0,Math.min(756-vh,w.y-vh/2));
  const actors=[w];
  if(typeof azurePos!=="undefined"&&azurePos)actors.push(azurePos);
  else if(typeof trail!=="undefined"&&trail[0])actors.push(trail[0]);
  c.imageSmoothingEnabled=false;
  for(const p of actors){
   c.save();c.beginPath(); // v121: la copa/tejado tapa piernas, nunca la cabeza
   c.rect(0,(p.y-36-oy)*k,cv.width,cv.height);c.clip();
   const i0=Math.floor((p.x-30)/TS),i1=Math.floor((p.x+30)/TS);
   const j0=Math.floor((p.y-64)/TS),j1=Math.floor(p.y/TS)+1; // +1: el tile al sur de los pies es el que tapa
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
    if(i<0||j<0||i>=GW||j>=GH)continue;
    if(!TALL.has(m.tileGrid[j][i]))continue;
    if(w.map!=="village"&&j===GH-1&&i<8)continue; // claro suroeste v125
    if((j+1)*TS<=p.y+2)continue; // tile entero al norte: no tapa
    // Recorte con voladizo al norte: la copa/tejado tapa las piernas.
    // v126: recorte 40px al norte; el de 22px de v125 cortaba el alero
    // y las piernas detrás de la casa quedaban fuera del primer plano.
    c.drawImage(m.tileFg,i*TS-8,j*TS-54,TS+16,TS+54,
     (i*TS-8-ox)*k,(j*TS-54-oy)*k,(TS+16)*k,(TS+54)*k); // v131: recorte con alero 46
   }
   c.restore();
  }
  c.imageSmoothingEnabled=true;
  flushLabels(); // v122: nombres encima de copas/tejados, nunca tapados
 };
 drawMap=draw;
 // Jefes del piloto en suelo firme y visible (v118): la Araña caía
 // sobre el puente del río y el Tanuki sobre una roca (snap lo movía
 // a un rincón); el Kappa estaba en la puerta de la Posada, no en su
 // puente. Boitatá y Ouroboros ya estaban en suelo visible.
 if(typeof BOSSES!=="undefined"){
  const spots={"arana-monstruosa":[936,264],"mini-tanuki":[1104,456],"oculto-ouroboros":[408,504],
   "mini-kappa":[936,600]}; // v141: carril este, oeste libre al extremo sur
  for(const b of BOSSES)if(spots[b.id])[b.x,b.y]=spots[b.id];
 }

})();
