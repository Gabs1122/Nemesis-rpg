# NÉMESIS — Contexto compartido para IAs

Documento para que cualquier IA (Snow/Muse, Claude, Gemini, GPT) trabaje en el
juego sin perder el hilo. Si cambias algo importante, actualiza este archivo en
el mismo commit.

## Qué es

- RPG narrativo de fantasía oscura, PWA para Android, en español.
- Repo: `Gabs1122/Nemesis-rpg`, rama `main`. Sin build: HTML/CSS/JS plano.
- Protagonista: Nero, guerrero sombrío / Nekomata de dos colas,
  katana espiritual que recuerda cada alma cortada. (Renombrado a petición
  del creador el 2026-12-24: su nombre ya no aparece en el juego.)
- Compañera: Azure, loba espiritual con voluntad propia; decide sola si cura
  o ataca, y cambia entre forma humana y lobo.
- Jefe actual: Fenrir Ancestral, lobo dorado del santuario del norte.
- Tono: oscuro, melancólico, estilo JRPG clásico (menús azules tipo FF).

## Sistemas ya implementados

- Exploración 2.5D sobre imágenes de mapa (1344×756) con caminos transitables
  definidos por coordenadas; Azure sigue al jugador dejando estela.
- 10 zonas conectadas: Bosque de Ceniza, Puerto Lunaria, Posada, Ruinas
  Verdes, Ciudadela, Castillo, Desierto Rojo, Aldea Minera, Gruta de Hielo y
  Santuario (arena de Fenrir).
- Combate por turnos: atacar, habilidades, objetos, huir. Azure actúa sola.
- Gula: devora al enemigo; si lo mata, aprende su habilidad.
- Bestiario: 50 criaturas × 3 variantes en `monsters.webp` (celdas 180×104);
  aparecen más según el nivel y quedan registradas al verlas.
- Formas del héroe por nivel (Guerrero sombrío → Sombrío Kitsune nv.4 →
  Llama espiritual nv.7) y de Azure (Base → Luna nv.3 → Furia nv.5).
- Atributos con puntos al subir de nivel: Fuerza, Inteligencia, Vitalidad,
  Agilidad, Suerte. Críticos, esquiva y defensa salen de ahí.
- Economía: oro, tienda de Mira, herrero Borin (mejora la katana), posada de
  Nela (descansar). NPCs con frases en varias zonas.
- Guardado en `localStorage`, clave `nemesis-save`, con exportar/importar por
  código en Ajustes. Caché offline con service worker (`sw.js`, subir el
  número de `CACHE` en cada cambio; va por `nemesis-v20`).
- **Crónicas de Chronos (2026-12-24):** cadena principal de misiones con
  diario en el menú y objetivo visible en HUD: mentor → 3 criaturas → Fenrir
  y fragmento I (Gula +25%) → Ruinas/Ciudadela → Desierto/Mina/Gruta y 5
  criaturas → hidra de las Ruinas y fragmento II (estados +1 turno, Azure
  cura más) → Castillo y 8 criaturas. Recompensas y reacciones de Azure.
- **Combate con estados:** los enemigos usan su habilidad cada 3 turnos
  (veneno, fuego, hielo que congela a Azure, drenaje, aullido lunar de
  Fenrir); Gula aprende la habilidad con su efecto y usarla lo aplica.
- **Vínculo con Azure** 0-100: sube con victorias, curaciones e hitos;
  cada 20 puntos refuerza su curación y ataque. Tope de nivel 99.
- Viaje rápido solo a zonas visitadas (`state.visited`). Icono PWA en
  `icon.svg` (imagen incrustada en data URI, generada por Snow siguiendo el
  arte de Gemini porque Gemini estaba sin límite).

## Arquitectura (importante)

No hay módulos: los scripts se cargan en orden en `index.html` y cada capa
parchea funciones de la anterior. Orden: `app.js` → `bestiary.js` → `hero.js`
→ `world.js` → `ui.js` → `maps.js` → `npcs.js` → `cronicas.js` →
`controles.js` → `sprites-nuevos.js` → `sprites-jefes.js` → `expansion.js` →
`historia.js` → `sprites-zodiaco.js` → `zodiaco.js`.

- `app.js`: estado base, combate, mapa de cuadrícula original, guardado.
- `bestiary.js`: sustituye `newFoe`, pantalla de bestiario.
- `hero.js`: retratos desde `chars.webp` (celdas 240×320), formas, Azure.
- `world.js`: mapas con imagen, movimiento, viaje entre zonas, Fenrir.
- `ui.js`: interfaz a pantalla completa, atributos, tiendas, pueblo.
- `maps.js`: continente (zonas, salidas, menú principal FF).
- `npcs.js`: NPCs sobre el mapa desde `npcs.webp` (celdas 160×220).
- `cronicas.js`: capa de Snow (2026-12-24): misiones de Chronos, estados y
  habilidades enemigas, Gula con efectos, vínculo con Azure, ajustes con
  exportar/importar, viaje rápido solo a zonas visitadas y objetivo en HUD.
- `controles.js`: capa de Snow (2026-12-24): movimiento suave con
  deslizamiento, cámara más amplia y botones A/B (interactuar solo con A).

Reglas al tocar código:
1. No romper partidas guardadas: todo campo nuevo de `state` con valor por
   defecto si falta (`state.x = state.x || ...`).
2. Respetar el orden de capas; si parcheas una función, guarda la anterior.
3. Al cambiar archivos, subir la versión de caché en `sw.js` y añadir a
   `FILES` cualquier archivo nuevo que deba funcionar offline.
4. Arte: Gemini genera las imágenes; mantener estilo y tamaños de celda.
5. Commits agrupados y con mensaje claro en español.

## Pendiente conocido

- La historia sigue tras el segundo fragmento: faltan más fragmentos,
  jefes por zona y misiones secundarias.
- `mapas.js` no se carga (código muerto) y sus imágenes
  `bosque-ruinas.webp` / `santuario-ancestral.webp` no se usan.
- Dibujos definitivos de NPC (los actuales son de prueba) y más interiores.
- Unificar nombres de Aethelia con zonas del código e identidad del
  protagonista (katana/guadaña, humano/Nekomata).

## Hoja de ruta acordada (2026-12-24)

Hecha la primera tanda el 2026-12-24 (misiones de Chronos, combate con
estados y Gula con efectos, icono, exportar/importar, README). Siguiente:
1. Más fragmentos y jefes por zona; misiones secundarias del Clan.
2. Dibujos definitivos de NPC e interiores nuevos con Gemini.
3. Unificar Aethelia/identidad y decidir el narrador IA separado del motor.

## Visión (documento de GPT, traído por el creador el 2026-12-24)

- Identidad: RPG de fantasía oscura anime, desarrollado desde el teléfono,
  presupuesto gratuito. Prioridad: mundo explorable, no un menú con combates.
- Núcleo: libertad de explorar + evolución mediante Gula + relación con los
  compañeros. No debe acabar siendo un RPG genérico de subir niveles.
- Protagonista: Nekomata Segador de Almas, dos colas, guadaña espiritual,
  afinidad con las almas. Gula devora almas, energía y fragmentos de poder,
  y absorbe sus capacidades: es la mecánica central, no un botón de daño.
- Azure: personalidad, voluntad y progresión propias; nunca una acompañante
  pasiva ni un personaje controlable sin personalidad.
- Elementos de lore ya aparecidos: goblins, lobos lunares y alfa, Fenrir,
  araña monstruosa, hidra y **fragmentos de Chronos** que se pueden devorar.
  Falta la historia principal que conecte protagonista, Azure y Chronos.
- Decisiones: PWA offline, guardado local, combate por turnos, exploración
  real con colisiones (nada de imagen de fondo sin jugar), y motor RPG
  separado del narrador IA para que las mecánicas sean consistentes.
- Arte: anime de fantasía oscura, escenarios semirrealistas con ruinas y
  atmósfera ancestral, siluetas diferenciadas, sprites utilizables en el
  juego y no solo ilustraciones decorativas.
- Flujo de trabajo: ChatGPT personajes/lore/diseño, Gemini sprites, Claude
  programación e integración, GitHub almacenamiento y evolución. No se
  conservan los prompts literales de los sprites: no inventarlos.
- Descartado: mapas como imagen superpuesta, narrador IA controlando todas
  las mecánicas, Azure pasiva.
- A largo plazo: regiones interconectadas, mazmorras y santuarios, criaturas
  con jerarquías y evoluciones, jefes legendarios, absorción/evolución con
  Gula, compañeros autónomos, misiones principales y secundarias,
  inventario/equipamiento/fabricación/botín, historia con secretos,
  entidades ancestrales y consecuencias.

### Diferencias visión ↔ código (decidir con el creador)

- La visión dice guadaña espiritual; el código actual dice katana espiritual
  («Su katana recuerda cada alma que ha cortado», herrero que la templa).
- Los fragmentos de Chronos, la araña y los lobos lunares no están en el
  código todavía; la hidra sí, como criatura del bestiario.
- El «narrador IA» separado del motor no existe aún en el juego.

## Arte y mundo (contexto de Gemini, traído por el creador el 2026-12-24)

- Continente: **Aethelia**. Regiones en las fichas de arte: Bosque Oscuro,
  Bosque de Jade, Cordillera Ancestral, Reino de las Sombras, Tierras Áridas,
  Lago de la Luna y Puerto del Sol. No coinciden literalmente con los nombres
  de zona del código (Bosque de Ceniza, Puerto Lunaria, etc.): decidir si se
  unifican.
- Protagonista en fichas: Nero, Guerrero Sombrío, humano con
  afinidad espiritual, tope de nivel 99, katana/espada sombría, y un lema
  centrado en proteger a su familia a cualquier costo. Ojo: en la visión de
  GPT es un Nekomata de dos colas con guadaña; en el código, humano con
  katana y formas kitsune. Unificar identidad.
- Azure: Lobo Espiritual, forma humana/híbrida y forma lobuna, lealtad
  incondicional, transformación y control lunar/espectral.
- Kuromi aparece como compañera secundaria en la ficha inicial. Cuidado:
  es un personaje con derechos de Sanrio; si el juego se publica, conviene
  renombrarla y rediseñarla como personaje original.
- Facción: Clan de las Sombras (aldeanos, guardias, mentor, mercader
  rebelde, forjador de almas, sacerdotisa kitsune...), que es la gente que
  ya vive en los NPC del código.
- Estética: 2.5D / 16-bit tipo GBA y FF1, nostalgia JRPG con profundidad
  legible y arte original para evitar conflictos de derechos.
- Producción por lotes: bestias en tandas con variantes, mapas por regiones
  y arenas, UI por secciones, para sortear límites de generación y mantener
  coherencia visual. Variantes Base / Luna / Furia reutilizan silueta.
- Interiores y menús dedicados (taberna, fortaleza, HUD clásico con Objetos,
  Habilidades, Equipo, Estado, Almas, Mapa, Guardar, Ajustes).

### Prompts de arte que funcionaron (receta, no literales)

- Hojas de variantes: cuadrículas oscuras con columnas explícitas
  (BASE, VARIANTE 2, VARIANTE 3), proporciones compactas GBA/FF1, auras y
  elementos diferenciados manteniendo silueta y marcas clave.
- Sprites humanos/híbridos: referenciar la ficha del personaje junto a una
  hoja previa para conservar peinado, accesorios, arma y paleta de aura.
- Mapas 2.5D jugables: referenciar el mapa continental, vista oblicua 3/4
  sin etiquetas ni HUD, especificar bioma, rutas, puentes y elementos
  icónicos (árboles azul marino, auras moradas, arbustos de moras).
- Interiores y UI: planos cenitales/3/4 seccionados y menús con marcos
  retro, retratos y barras HP/MP/EXP.

- A largo plazo según Gemini: JRPG retro 2.5D modular, overworld cosido por
  regiones, mazmorras con arenas de jefe, transformaciones y vínculo
  humano-lobo/espectral, drops y variantes, UI clásica exportable a tilemaps
  y sprite sheets.

## Código (contexto de Claude, leído el 2026-12-24)

Claude escribió todo el código en una conversación principal
(«Proyecto RPG NÉMESIS en GitHub», 23-24/12/2026, 106 mensajes; un tramo,
mensajes 97-102, no se pudo leer). Resumen de lo que no se ve en el repo:

- **Por qué capas que parchean:** Claude no podía escribir en GitHub (su
  conector era de solo lectura), así que entregaba archivos sueltos que
  el creador descargaba en el móvil y subía a mano. Cada mejora era un archivo
  nuevo y pequeño cargado después en `index.html`, envolviendo funciones
  anteriores, en vez de reescribir el juego entero: subir archivos enormes
  desde el móvil es lento y tocar lo que funcionaba arriesgaba romperlo.
  Si una capa falla, se puede retirar sin perder lo anterior. El precio: el
  orden de carga es crítico y manda la última definición de cada función.
- Cada entrega incluía `index.html` y `sw.js` con la caché incrementada.
- La UI y el continente salen de diseños dibujados por el creador que Claude
  convirtió en código. El menú sigue su diseño excepto **Ajustes**, que
  queda pendiente de rehacer según su diseño.
- «Mapa» con viaje instantáneo es ayuda para probar, no mecánica final.
- Los 12 NPC actuales son de prueba: faltan los dibujos definitivos y
  sustituir las figuras sencillas de vecinos.
- Advertencias de Claude: borrar de Descargas los archivos viejos antes de
  subir (de ahí salieron los duplicados «(1)»), esperar al ✅ verde de
  GitHub y cerrar el juego del todo antes de probar (caché PWA), y subir
  las capas en orden porque dependen unas de otras.
- Si un camino no deja pasar, lo acordado era enviar captura del lugar
  exacto para ajustar las coordenadas.
- El hilo es de producción, no de guion: no hay biblia de historia en
  Claude; el lore vive en los dibujos y nombres del creador, en GPT y en
  Gemini.
- Juego publicado para probar en GitHub Pages:
  https://gabs1122.github.io/Nemesis-rpg/

### Inventario de arte en Gemini (última conversación, leída 2026-12-24)

Solo se leyó la última conversación de Gemini, «Pixel Art de Fenrir», por
indicación del creador; el resto del historial se ignoró. Contenía 24
imágenes: Fenrir en dos versiones (detallada y compacta tipo FF1/GBA),
bestiario completo en 5 hojas de 10 criaturas × 3 variantes, hoja del
protagonista con poses y aura morada, Azure humana/híbrida y loba, mapa del
Bosque Oscuro, arena de jefe, hoja de 12 NPC, mapa continental de Aethelia,
mapas jugables por secciones (dos bloques de 4), salón del trono y pantalla
de UI del menú principal. Pendiente natural: más interiores/pueblos y más
pantallas de UI; no consta ninguna idea descartada.

El icono PWA se pidió en esa conversación el 2026-12-24, pero Gemini había
alcanzado su límite de imágenes (restablecimiento 6:11), así que no se
generó ahí; el prompt quedó en la conversación por si se quiere su versión.
El icono actual (`icon.svg`) lo generó Snow el mismo día siguiendo esa
estética y referenciando la hoja de personajes.

## Controles y movimiento (2026-12-24, petición del creador)

Capa `controles.js`, cargada la última tras `cronicas.js`. el creador pidió lo
que iba a pedirle a Claude: bordes de movimiento mejores (el personaje no se
movía bien por lo pequeño del mapa y la mala distribución) y botones A/B
para no abrir conversaciones con NPC sin querer.

- Caminos transitables ensanchados (radio ×1,55 + 4) y deslizamiento con
  asistencia de esquina: al chocar en diagonal se resbala por el borde en
  vez de pararse en seco. Cámara más alejada (vh 600→720 en vertical) para
  ver más mapa; tap-to-move pega el destino al punto transitable cercano y
  un toque corto deja el destino marcado.
- Distribución corregida: ramal de camino hasta el mercader de Puerto
  Lunaria (quedaba a ~46px del camino) y moras del bosque movidas de
  (200,650) a (285,618) porque coincidían con la salida al pueblo.
- **A = interactuar** (hablar, viajar, cofres, moras, altar, Fenrir) solo al
  pulsarlo, con pista «A · …» y botón iluminado cuando hay algo cerca.
  Caminar ya no abre diálogos ni viaja ni recoge nada. **B = cancelar**
  (cierra paneles) y mantenido corre. Teclado: flechas/WASD, E/Enter
  interactuar, B/Escape cancelar/correr. Encuentros aleatorios igual.
- Caché `nemesis-v20`.

## Biblia narrativa propuesta por ChatGPT (2026-12-24, adoptada por el creador)

Snow preguntó a ChatGPT identificándose como agente del creador y leyendo
solo la conversación del juego. Esto es **propuesta nueva pendiente de
aprobación**, no canon confirmado ni implementado; la cadena actual de 7
misiones sigue como está. Lo recuperado de lore previo (Chronos y sus
fragmentos, Fenrir, Azure, Gula, Aethelia) se mezcla con invención nueva:

- Chronos era una entidad del tiempo cuyo corazón tenía 7 fragmentos:
  Instante, Eco, Umbral, Destino, Origen, Luna y Nexo. Lo destruyó El Vacío,
  el Rey del Último Instante, que quiere detener la existencia.
- Fenrir no es un simple enemigo: es custodio del fragmento lunar y una
  prueba para quien quiera devorarlo.
- Azure tiene un origen oculto ligado a los fragmentos.
- Identidad unificada propuesta: forma humana de guerrero sombrío con
  katana, forma kitsune como manifestación espiritual y forma nekomata como
  verdadera naturaleza con guadaña; katana y guadaña serían dos
  manifestaciones de la misma arma ancestral.
- Devorar fragmentos tiene un precio. Semillas para el futuro: Chronos no
  murió del todo, Gula es anterior a Chronos, y reunir todos los fragmentos
  podría liberar algo sellado.

## Expansión grande (2026-12-24, caché v20)

El creador pidió arreglar niveles/progresión/elementos, +200 monstruos,
12 jefes + 20 minijefes + 5 ocultos + jefe final, historia con principales
y secundarias, más jugables, protagonista renombrado a **Nero**, mapa más
grande y UI mejor (FF6 o Zenonia). **Decisión: FF6**, porque el combate es
por turnos con ATB; Zenonia exigiría rehacerlo a acción. Todo en capas
reversibles tras `controles.js`; el creador irá testeando y dirá sí/no a
mantener o cambiar cada sistema.

- `sprites-nuevos.js`: 150 criaturas nuevas en 6 hojas 5×5 generadas y
  verificadas (Asia; Egipto/Mesoamérica/India/África;
  Persia/Mesopotamia/Arabia/Filipinas; Oceanía/Australia;
  Ártico/América/Caribe/Brasil; bestiarios medievales/Europa), reducidas a
  896px WebP e incrustadas en data URI (~486 KB el archivo) porque el push
  snapshot solo admite texto. Dos hojas más (griega y
  nórdica/celta/eslava) quedaron bloqueadas por el control de seguridad de
  la herramienta de imagen: no reintentarlas sin que el creador las pida.
- `expansion.js`: elementos (8) con tabla ×1,5/×0,6 y afinidades (Nero
  sombra, Azure luz); bestiario de **400 entradas** = 200 especies (50
  clásicas + 150 con sprite único) × base + 1 linaje elemental con tinte;
  encuentros por bioma/nivel recomendado con raros ★; **45 jefes** (14
  principales, 24 minijefes mitológicos, 6 ocultos con pista, 1 final:
  El Vacío) con
  patrones (furia, regeneración, escudo, estallido, ciclo), recompensa única y
  rejugables; compañeros **Yuna** (sanadora, Ciudadela), **Rurik** (muro,
  mina) y **Noa** (filo veloz, desierto) con nivel/EXP/vínculo — grupo
  activo Nero + Azure + 1 elegible —; curva de EXP hasta 99, habilidades
  de Nero por nivel, katana por tiers y armaduras comprables; Gula aprende
  habilidad con elemento y efecto.
- `historia.js`: **7 zonas nuevas** (Bosque de Jade con `bosque-ruinas.webp`,
  Lago de la Luna, Puerto del Sol, Tierras Áridas, Cordillera Ancestral,
  Reino de las Sombras, Santuario Ancestral con
  `santuario-ancestral.webp`; reutilizadas con tinte) = 17 zonas; arco
  principal de **18 misiones** que continúa la cadena clásica sin mover sus
  índices (partidas antiguas mapeadas) hasta los 7 fragmentos y El Vacío,
  con epílogo; **14 secundarias**; diario Principales/Secundarias/Jefes/
  Elementos; menú/mapa/grupo/equipo/bestiario FF6; marcas de jefe en el
  mapa desafiables con A; puertas de historia (Sombras y Santuario
  Ancestral piden 5 fragmentos).
- Historia adoptada: la biblia de ChatGPT pasa a canon jugable a petición
  del creador («crea una historia, tienes toda la información»): Chronos y
  sus 7 fragmentos (Luna, Eco, Umbral, Instante, Origen, Destino, Nexo),
  El Vacío/Rey del Último Instante, Fenrir custodio y prueba, Azure antigua
  guardiana que eligió acompañar a Nero, identidad humano/kitsune/nekomata
  con katana y guadaña como una misma arma, precio de devorar y gancho
  final (algo sellado abre un ojo).
- Compatibilidad: campos nuevos de `state` con defecto; una partida v19
  carga con nivel/objetos/misiones intactos y el nombre ya como Nero
  (probado con stubs DOM: conteos, combate de grupo, jefes, final sellado
  sin fragmentos, reclutamiento, secundarias, partida antigua).
- **Cómo revertir por capas:** quitar `historia.js` (y/o `expansion.js` y
  `sprites-nuevos.js`) de `index.html` y de `FILES` en `sw.js`, subir caché
  y listo; los campos nuevos de la partida quedan dormidos sin romper v19.
  Ojo: si se retira `expansion.js` pero no `historia.js`, historia falla
  (depende de expansión).
- Qué probar en el móvil: legibilidad FF6 en vertical, tamaño de sprites
  nuevos en combate, marcas de jefe y botón A, caja de grupo PV/PM/ATB,
  dificultad por acto y si el grupo Nero+Azure+1 se siente bien.

- Jefes originales (decisión del creador): principales, ocultos y final con
  sprite creado desde la historia en `sprites-jefes.js` (hojas: 4×3 con
  12 principales y 3×2 con final + 5 ocultos, 1024px WebP en data URI,
  ~279 KB; más hoja 1×1 de Ouroboros a 768px, ~60 KB); minijefes con las
  mejores criaturas mitológicas nuevas.
  19 jefes con sprite original nuevo + Fenrir/hidra existentes = 14
  principales, 6 ocultos (Chronos Roto, Azure Primigenia, Nero Sellado,
  Núcleo Ancestral, Gula Primordial y Ouroboros) y El Vacío final.
  **Secreto Ouroboros:** sexto oculto, el ciclo anterior/hermano de Chronos
  con siete gemas de fragmento; aparece en el Bosque de Ceniza (marca junto
  a la entrada) solo tras derrotar a El Vacío — volver al principio tras el
  final —, con pista en el diario sin revelar su nombre. Nv. 34, patrón
  «ciclo»: rota de elemento cada 3 turnos anunciándolo (con su debilidad),
  se regenera 6% PV al cerrar el ciclo salvo interrupción con Gula o daño
  de su debilidad actual, furia +25% ataque bajo 40% PV. Recompensa única:
  habilidad «Ciclo Eterno» para Nero (golpea siempre a la debilidad actual
  del enemigo y drena PV) + elixir; rejugable con botín reducido. Revertir igual que
  las demás capas (quitar de `index.html`/`sw.js` y subir caché; sin
  `sprites-jefes.js` los jefes caen a icono genérico pero el juego sigue).


## Zodiaco, personajes y pulido (2026-12-24, caché v22)

Petición del creador tras testear: mazmorra secreta con 12 jefes del
zodiaco y las mejores armas al final, al menos 6 jugables, unos 12
temporales por tramos de historia, UI mejor, movimiento que aún costaba y
sprites de batalla que se veían mal. Todo en `sprites-zodiaco.js` +
`zodiaco.js`, capas reversibles tras `historia.js`. No se borró nada.

- `sprites-zodiaco.js` (~347 KB): hoja 4×3 de jefes del Zodiaco y hoja 4×2
  de personajes, generadas y verificadas, reducidas a 1280px WebP en data
  URI (push snapshot solo admite texto).
- **Cámara del Zodiaco** (zona `zodiaco`, la 18ª): acceso secreto pulsando A
  junto a la estatua de Chronos del Santuario Ancestral con **5 fragmentos**
  reunidos; pista en Diario → Jefes sin revelar salas antes de descubrirla.
  12 salas en orden zodiacal (Aries Nv.30 fuego furia, Tauro tierra escudo,
  Géminis viento estallido, Cáncer agua regen, Leo fuego furia, Virgo tierra
  regen, Libra luz escudo, Escorpio sombra furia, Sagitario viento
  estallido, Capricornio hielo escudo, Acuario agua regen, Piscis Nv.41 luz
  estallido), solo desafiable el siguiente signo, progreso guardado en
  `state.bossesDone`, fuente de estrellas que cura al grupo, objetivo HUD
  propio e indicador hacia el siguiente signo.
- **Armas definitivas** (`state.weapons.owned/equipped`): tras Piscis, la
  Cámara de armas al fondo (A) entrega una sola vez el arma de cada jugable
  permanente, gestionable en Equipo: Nero Guadaña del Zodiaco (+35% y drena
  15%), Azure Garras de Luna Primigenia (+30%, Nero +4 PV), Yuna Báculo de
  Virgo (+30%, Nero +5 PV tras su turno), Rurik Martillo de Tauro (+30% y
  guardia), Noa Filos de Géminis (+30%, 25% golpe doble crítico), Selene
  Arco de Sagitario (+40% a la debilidad), Kael Lanza de Acuario (+30%,
  30% congela).
- **7 jugables permanentes**: Nero, Azure y elegible entre Yuna, Rurik, Noa,
  **Selene** (arquera lunar, luz, Lago de la Luna Nv.13) y **Kael** (lancero
  de tormenta, rayo, Cordillera Ancestral Nv.17), con sprite propio de la
  hoja de personajes. Grupo activo Nero + Azure + 1 elegible + temporal.
- **12 temporales** (`state.tempParty`, registro en Diario → Principales y
  en Grupo): Anciano Oren (pasos 0-1), Recolectora (2-3), Niña Sol (4-5),
  Guardia Teo (6-7), Mireia alquimista (8-9), Ondina cantora (10), Bram
  herrero de hielo (11), Alba paladín (12), Ren ladrón temporal (13),
  Garrick domador (14), Huérfano (15) y Pescadora del Lago (16). Se unen y
  se marchan con diálogo al avanzar la historia, atacan/curan/protegen en
  combate y pueden ser objetivo enemigo; si la partida ya superó su tramo,
  quedan marcados como «ya te acompañó» sin bloquear nada.
- **Nombres de habilidades de Gula**: sistema generador determinista por
  especie/linaje, elemento y efecto — sustantivo según efecto (colmillo,
  aliento, lamento, manto, juicio, hambre, eco, garra, velo, corona…),
  adjetivo del elemento con concordancia y rasgo de la criatura, 8
  plantillas rotando — aplicado a las 400 entradas del bestiario sin
  duplicados ni plantilla dominante (probado: primera palabra más repetida
  <20%). Ejemplos: «Aullido y hambre de Fenrir», «Aguja venenosa de
  Mantícora». Las habilidades guardadas con nombre antiguo («Llama de X»,
  «Furia de X») se migran al nombre nuevo conservando `skillFx` y
  `skillElement`, sin duplicarse; los jefes conservan su habilidad propia.
- **Movimiento**: joystick analógico virtual abajo a la izquierda (base y
  pomo, zona muerta pequeña, 8 direcciones, velocidad por magnitud), cruceta
  oculta en pantallas táctiles, A/B más grandes sin solapar, radio de camino
  ×1,18 + 3 extra, deslizamiento perpendicular y tirón al camino más
  generosos, velocidad 0,19 (correr 0,30 con B), indicadores con flecha y
  nombre hacia salidas y objetivo fuera de vista. Tap-to-move intacto.
- **Sprites de batalla**: causa de que se vieran mal — `styles.css` tenía
  reglas contradictorias para `.foe img` y la última forzaba
  `image-rendering:auto` al escalar celdas pequeñas (borroso), sin límite de
  alto ni sombra: un rectángulo oscuro pegado. Ahora recorte por celda con
  margen seguro sin vecinos (5×5, jefes 4×3/3×2, Ouroboros 1×1,
  `monsters.webp` 164×92), aspecto sin deformar, `image-rendering:pixelated`,
  enemigo grande centrado con sombra elíptica de suelo, jefes más grandes,
  respiración sutil y destello al golpear (`.hit`) sin tocar turnos.
- **UI JRPG clásica, diseño original**: solo convenciones genéricas del
  género (ventanas azules degradadas con doble borde claro propio, cursor de
  mano ☞, enemigos a un lado y grupo al otro, cajas de estado con barras
  PV/PM/ATB legibles, ventana de comandos Atacar/Habilidades · Gula/Objetos/
  Huir, menú principal con grupo a la izquierda y opciones a la derecha,
  Estado/Equipo/Objetos/Habilidades con la misma gramática visual y
  tipografía del sistema sin fuentes con licencia incompatible). Ningún
  asset, texto, nombre, música ni arte de Square Enix ni de terceros: es
  diseño propio de NÉMESIS inspirado en convenciones del género. Botones
  ≥48px, registro mayor, objetivo discreto y pista A clara, sin tapar
  sprites ni controles en móvil vertical.
- Conteos: **57 jefes** (14 principales, 24 minijefes, 6 ocultos, 12
  zodiaco, 1 final), 7 jugables permanentes, 12 temporales, 18 zonas.
  Caché `nemesis-v22`. Probado con stubs DOM: mazmorra bloqueada/accesible,
  orden de salas, primero/último lanzables, armas una sola vez con efecto,
  reclutar Selene/Kael, temporal une/marcha y ataca, joystick 8 direcciones,
  colisión que no atasca, recortes dentro de límites, nombres de Gula
  únicos sin plantilla dominante, migración de habilidad antigua y partida
  v21 intacta. Falta el ojo del creador en el móvil: joystick, tamaño de
  sprites y dificultad del Zodiaco. Cerrar del todo y reabrir para v22.
- Revertir: quitar `sprites-zodiaco.js`/`zodiaco.js` de `index.html` y
  `sw.js`, subir caché; los campos nuevos quedan dormidos en la partida.

## Movimiento y prólogo (2026-12-24, caché v23)
- Causa de que el personaje «se rompiera» al moverse: `world.js` simulaba pasos cortando el sprite por la cintura (torso y mitades inferiores desplazadas/rotadas), con animación por reloj y cámara en subpíxeles. Corregido: sprite entero 240×320 sin trocear, balanceo sutil ligado a distancia recorrida, parada neutra, coordenadas a píxel entero, sombra anclada, giro con histéresis en diagonal.
- Nueva capa `movimiento.js`: prólogo de 5 páginas en partida recién empezada (Chronos, El Vacío, Nero, Azure, objetivo Oren/Fenrir), una sola vez (`state.prologoVisto`). Abrir con `?nueva=1` borra la partida guardada en ese dispositivo y arranca de cero con prólogo, solo a petición expresa del jugador.
- Niveles de monstruos justos (v25): el encuentro se calcula cerca del nivel del jugador (±1, raros ★ +1) dentro del rango de la zona; antes el bosque inicial podía soltar nivel 6 contra jugador nivel 1. Entrar en una zona muy por encima de tu nivel sigue siendo peligroso a propósito.
- Interfaz de movimiento v28, referencias del creador (Sword of Mana, Secret of Mana, Zenonia, FF Tactics; diseño propio, sin copiar arte ni textos): menú rápido en anillo ◉ (Diario/Objetos/Estado/Grupo/Mapa/Ajustes), HUD de mapa que se retira en combate, paneles que abren arriba sin heredar scroll, registro de combate limpio por pelea y Azure caminando al lado de Nero sin solaparse. Testeo jugando (2026-12-24) encontró además: santuario accesible demasiado pronto, sprites de grupo en combate, cifras de victoria incoherentes, rótulos de salida tapados y spoilers en diario/grupo; pendientes de pulir.
- Fondos de batalla por zona (v29): 12 escenarios originales en 2 hojas 3x2 (`fondos.js`), bosque de ceniza, jade, ruinas, lago, desierto, cordillera nevada, pueblo, mina de cristales, salón del trono sombrío, puerto, cámara del zodiaco y vacío cósmico para El Vacío/Ouroboros/Chronos Roto. Se aplican al escenario según la zona al empezar cada pelea.
- Referencias de diseño autorizadas por el creador: RPG de GBA/SNES en general (FF, Mana, Zenonia, Tactics) como inspiración de sistemas e interfaz, siempre con arte, textos y nombres propios. Añadida transición a batalla con destello/remolino (v30).
- Banda sonora original desde cero (v31, `musica.js`): motor WebAudio sin samples, clásica de cámara (cuerdas/bajo) + escalas japonesas (miyako-bushi en temas lunares/sombríos) + armónica como voz solista en menú/pueblo/jefes, koto en bosque/batalla, flauta tipo shakuhachi en lago/zodiaco, taiko en jefes. Temas por zona y batalla/jefe automáticos, botón ♪ con memoria de silencio, arranque al primer toque.
- README actualizado a v42 con estado para otras IAs; mantenerlo al día en cada cambio importante junto a este documento.
- Objetos (v54, `objetos.js`): mochila con consumibles de PV/PM/estados/revivir/huida/vínculo, materiales por elemento que sueltan los monstruos al vencer, tesoros raros vendibles y panel de uso/venta directo. Animación de ataque estilo FF5/6: avance, golpe, sacudida del enemigo y regreso.
- v55 verificada en navegador limpio: comandos de batalla legibles sin partir palabras, Nero y Azure visibles, ventana de victoria con EXP/oro/objeto y salida automática al mapa sin bloqueo. Pendientes: animación de ataque más apreciable, parpadeo de Azure a icono, botín duplicado entre ventana/aviso/registro, solapes de etiquetas junto al puente, fondo que cambia tras el primer ataque.
- Inventario completo (v56, `equipo.js`): armas, armaduras y accesorios equipables con ATQ/DEF/PM reales, botín de equipo de jefes y criaturas raras, junto a objetos y materiales en un solo inventario.
- v56: inventario completo (objetos, comida, materiales, armas, armaduras, accesorios con estadísticas y usos), tiendas con oro, cofres ocultos con equipo, botín exclusivo de jefes, encargos de mundo abierto, actividades estilo clásico (pesca, caza, cocina, maestros, forma verdadera), menú de inicio con cinemática de 6 escenas saltable y 3 ranuras de guardado. Pendientes conocidos: jefe Nv.9 del bosque demasiado fuerte al inicio, botín duplicado ventana/registro, parpadeo de Azure, solapes junto al puente.

## Estado v59 (2026-12-24 tarde)
- Cada jefe con su sprite (quitado el lobo forzado en world.js).
- Combates normales de varios turnos, encuentros menos frecuentes.
- Inventario sin cortes, botín en español, ventana de victoria 5s.
- Pendiente: profundidad/colisiones del mapa, recompensas únicas por enemigo,
  maquetación bonita del inventario, etiquetas solapadas.

## v68 (2026-12-26): caché y carteles
- Desde v61 se subieron cambios (capas por zona, salidas) sin subir la
  versión: varios scripts iban sin `?v=` y `capas-bosque.js` no estaba en
  `FILES` de `sw.js`, así que el móvil podía quedarse con código viejo.
  v68 pone `?v=68` en TODOS los scripts y el CSS, build 68 en `index.html`,
  caché `nemesis-v68` y `capas-bosque.js` en la caché offline. Regla: cada
  tanda que suba código sube también el número en los tres sitios.
- Carteles de salida (`ui.js`): ya no se cortan en los bordes de pantalla
  ni se solapan entre sí (suben un escalón si chocan); los de fuera de
  vista no se traen al borde. Nombres de jefe (`historia.js`) y de NPC
  (`npcs.js`) también se mantienen enteros dentro de pantalla.
- v69: el playtest de v68 encontró que quedaban recortes en los indicadores
  de borde (`zodiaco.js`, margen fijo menor que la etiqueta), carteles de
  salida cortados por abajo (`ui.js`, sin límite inferior) y nombres de
  jefe solapados (`historia.js`). Corregidos los tres sistemas; pendiente
  menor: el cartel «Posada» se solapa con el texto del edificio.
- v70: los carteles ya cabían en el lienzo pero quedaban bajo los botones
  DOM (Menú arriba a la derecha, A/B abajo). Márgenes reservados en
  `ui.js` y en los indicadores de `zodiaco.js`.
- v71: el indicador de borde ya no duplica el nombre cuando el cartel con
  caja de la salida está en pantalla (se solapaban en Puerto Lunaria).
- v72: cada jefe tiene su propio punto sobre un camino de su zona
  (`BOSS_SPOTS` en `expansion.js`, en el orden de `BOSS_DATA`). Antes había
  1-2 puntos por zona y los jefes se apilaban en el mismo sitio: solo se
  podía desafiar al primero (p. ej. Boitatá bajo la Araña en el bosque, y
  casi todos los minijefes de Jade/Lago/Sol/Cordillera/Sombras/Áridas/
  Hielo/Ancestral inalcanzables). El aviso de A ahora muestra el nivel
  («Desafiar: … · Nv. X») para decidir con información, y el bosque de
  inicio se suaviza: Araña Nv. 9→7 y Boitatá Nv. 15→8.
- v73–v76: Puerto Lunaria recupera sus casas (mapa `port.webp` en su zona,
  llegada junto a las casas; confirmado por Gabriel en su móvil: «Ya salen»)
  y vecinos con vida en plaza/puente/puerto. Llegadas seguras al centro del
  camino en todas las zonas (Ciudadela/Aldea Minera ya no encierran,
  Puerto del Sol ya no llega sobre el agua).
- v77–v83: jefes con su sprite en el mapa (`fluidez.js`, fondo negro
  recortado por luminancia, nombre encima, un solo nombre).
- v84: la capa de jefes solo dibuja el jefe que está en pantalla (antes la
  etiqueta de un jefe lejano se pegaba al borde superior, bajo el HUD);
  jefes ocultos, el final y signos del Zodiaco aún no alcanzados no se
  anuncian en el mapa (incógnita); jefe vencido se ve atenuado con ✓ y
  sellado con 🔒; si el nombre caería bajo el objetivo/Menú va bajo los
  pies; fuera el punto amarillo de `historia.js` sobre el sprite.
  `nemesis-build` en `index.html` al día con la versión. v85: la etiqueta de un jefe en el borde norte ya no queda tras el HUD (baja a zona libre) ni cortada por el borde derecho.
  Pendientes conocidos: caminar sobre agua/barcos en algunos puertos
  (radio de camino ancho), rótulos superiores en otras capas.
- v86: nombres de NPC solo si el NPC está en pantalla (antes se pegaban al
  borde superior, bajo el HUD), enteros, con fondo y sin pisarse entre
  vecinos cercanos (el segundo baja o sube un escalón; si caería tras el
  HUD va bajo los pies). Huérfano y Marinero viejo ya no comparten punto en
  Puerto Lunaria, y el Niño del puerto se separa del Forjador de almas y el Guardia del clan del Vendedor de mapas.
- v88: el Niño del puerto se aparta del Kappa del Puente (560,500), que lo
  tapaba entero en el playtest de v86, y el Guardia del clan sube al camino
  norte para que su nombre no quede pegado al borde ni bajo el cartel de
  Aldea Minera.
- v89: la fila de Azure en combate salía aplastada («AZUREPV80 / 80Nv. 1»,
  sin barras): un intervalo de `fluidez.js` reescribía el `textContent`
  de la fila entera para actualizar su nivel. Ahora solo toca la casilla
  «Nv. X» y las barras de PV/ATB quedan intactas. Además `nemesis-build`
  vuelve a coincidir con la versión (estaba en 86 con `?v=88`, así que la
  EXP de jefes a la mitad subida bajo v88 podía no llegar al móvil) y
  `caminos.js` entra en la caché offline de `sw.js`, donde faltaba.
- v90: dos solapes exactos que tapaban interacciones. La Carpintera estaba
  justo sobre la puerta de la Posada en Puerto Lunaria (500,540): al llegar,
  el aviso de A cambiaba de «Viajar: Posada» a «Hablar: Carpintera» y su
  sprite tapaba la entrada; ahora está en el muelle (990,520), donde repara
  barcas. El Custodio del Instante compartía punto exacto con Noa en el
  Desierto Rojo (ambos caían en 636,367 tras el retrazado de caminos); su
  punto pasa a 850,470, sobre el camino y lejos de Noa y de Anubis.
  Auditoría local cargando los 32 scripts: sin NPC/jefe sobre salidas ni
  entre sí a distancia cero, y aviso de A correcto en puerta, muelle, Kappa,
  Noa y Custodio. Pendientes: Mishipeshu a 33px de la salida Lago→Sol y
  Guardián del Umbral a 56px de la salida Castillo→Ciudadela (el aviso de A
  acierta en ambos extremos, solo es cercanía visual); Áridas→Cordillera sin
  salida directa de vuelta (se vuelve por Minas).
- v91: colisiones sólidas. El radio de camino se inflaba en varias capas
  (controles ×1,55, zodiaco ×1,18+3, capas genéricas r=90), así que en Jade,
  Puerto del Sol, Cordillera y Sombras se caminaba casi por todo el mapa
  (agua, barcos, tejados) y en Bosque/Posada/Arena/Áridas/Ancestral el radio
  era 54-74. `caminos.js` (última capa) normaliza a 34-44, como las zonas ya
  probadas con r=28, y rescata al camino una partida guardada fuera del
  radio nuevo. Auditoría local cargando los 32 scripts: toda salida, NPC,
  jefe y cofre sigue alcanzable con A y toda llegada cae sobre un camino;
  simulación con `tryMove`: Jade se cruza sur y norte, en Puerto del Sol
  bajar hacia el agua se para en el borde del camino (y=692) y el Bosque
  sigue llegando a Puerto Lunaria y al puente. Pendiente: los caminos de
  Jade/Sol/Cordillera/Sombras siguen siendo una rejilla genérica que no
  sigue las calles dibujadas; retrazarlos sobre la imagen es la siguiente
  mejora de colisiones.
- v92: jefes en el mapa sin rectángulo oscuro. Las hojas de jefes traen fondo
  azul marino (0,2,22) sin alfa y el umbral de `fluidez.js` lo dejaba al ~15%
  (rectángulo semitransparente tras Custodio/Raíz); subir el umbral se comía
  el sprite. Ahora el fondo se recorta desde los bordes de la celda (solo lo
  conectado con el borde, azul marino o casi negro con máximo 32, borde
  suavizado) y el interior oscuro del jefe queda entero. Probado fuera del
  juego sobre Custodio, Raíz, araña lunar, Fenrir, Kappa, Tanuki, Boitatá y
  Anubis; los sprites que ya traen alfa no se tocan. No volver a subir
  umbrales a ciegas: si un jefe sale mal, inspeccionar su celda.
- v93: Puerto Lunaria sin tejados transitables. La calle norte cruzaba las
  casas azules y la iglesia y había vecinos sobre tejados o sobre el agua
  (Mercader rebelde, Marinero viejo, Vendedor de mapas, Niño del puerto).
  `caminos.js` retraza la calle norte por el adoquín al oeste de las casas,
  añade el ramal al muelle este y baja a esos vecinos a la plaza/muelle;
  salidas y llegadas no cambian de sitio. Auditoría local: toda salida,
  llegada, vecino y el Kappa alcanzables con A.
- v94: corrección de v93 tras playtest (el Mercader seguía sobre el tejado
  rojo y se podía caminar por él): con la imagen de `port.webp` y rejilla de
  coordenadas, el camino de la plaza pasa al sur de las casas (470,545 ->
  540,555 -> 660,500), radio del pueblo 24, calle norte por el centro del
  adoquín (905,395 -> 925,330 -> 955,270), Mercader junto al puesto
  (545,545), Kappa en la plaza (610,535), Forjador (675,485), Vendedor en la
  calle (935,360), Marinero en la plaza sureste (1045,545) y llegada desde
  la Posada sobre el camino (545,540).
- v95: etiquetas del mapa sin pisarse entre capas. Carteles de salida
  (`ui.js`), nombres de NPC (`npcs.js`), indicadores de borde (`zodiaco.js`)
  y nombres de jefe (`fluidez.js`) se dibujaban sin conocerse y se solapaban
  (Guardia/Aldea Minera, Mercader/Kappa, Marinero/Carpintera) o se cortaban
  en el borde. Ahora comparten un registro por frame (`labelReset` /
  `placeLabel` / `labelFont` en `ui.js`, que es la primera capa que pinta
  etiquetas): cada etiqueta busca hueco sin solapar, entera en pantalla,
  fuera del HUD superior y de los botones A/B, y la letra se encoge si el
  nombre no cabe en vertical. Simulación local con las etiquetas de Puerto
  Lunaria en 9 cámaras (apaisado y vertical): 0 solapes y 0 cortes.
- v96: el indicador de salida fuera de vista reserva flecha y nombre
  juntos en el registro de etiquetas (antes solo el nombre y el triángulo
  amarillo tapaba la «a» de «Guardia del clan» en Puerto Lunaria), y el
  menú principal cabe entero sin scroll (GUARDAR y TIEMPO/ORO quedaban
  fuera de vista): solo el menú con `.head` se compacta en `caminos.js`
  (retratos/cajas más bajos, comandos en 3 columnas; en pantallas bajas
  tarjetas en 2 columnas y comandos en 4). El resto de paneles no cambia.
- v97: corrección del menú de v96 tras playtest: cabía entero pero los
  comandos en 3 columnas dentro de la columna derecha estrecha partían el
  texto por sílabas. Ahora el menú principal se ensancha (hasta 640px) y
  los comandos van en 2 columnas sin partir palabras. La flecha de salida
  de v96 sí quedó probada: «Guardia del clan» entero en Puerto Lunaria.
- v98: en v97 tres comandos largos del menú (OBJETOS, HABILIDADES,
  ELEMENTOS) quedaban cortados por la derecha: la columna de comandos era
  más estrecha de lo calculado. Menú hasta 680px, columnas del layout
  1.1fr/1fr y letra de comandos 12px; TIEMPO/ORO sin partir en dos líneas.
  Además la Araña Monstruosa seguía con rectángulo oscuro en el mapa: su
  telaraña (celda j0-3) encierra bolsas del fondo azul marino que el
  recorte desde los bordes de v92 no alcanzaba. En `fluidez.js` el azul
  marino exacto de las hojas de jefes se borra también encerrado; el casi
  negro neutro sigue solo desde el borde para no agujerear el sprite.

## Ritmo de historia (Shin, 2026-12-28) — v99
- `ritmo.js` (última capa, reversible): los 18 pasos de QUESTS son los 18
  capítulos de Shin (La llamada de Oren … Lo que permanece), sin mover
  índices ni recompensas. Escena de diálogo breve al entrar en cada
  capítulo, una sola vez: `state.storyScenes` se marca y guarda antes de
  mostrar; partida antigua infiere capítulos superados y solo ve la escena
  del capítulo actual. HUD y diario: capítulo + objetivo + fragmentos x/7.
- Puertas suaves con diálogo de sello (Azure): jefes narrativos hasta su
  capítulo (Fenrir cap.3 … El Vacío cap.17, Chronos Roto cap.18) e
  interiores Castillo (cap.7), Sombras y Santuario (cap.16/18 o 5
  fragmentos, como antes). Nunca se cierra una zona visitada, un jefe ya
  derrotado se puede rejugar, secundarias libres y exploración entre
  capítulos. Orden de fragmentos en código sin cambiar (nombres actuales).
- v100 `cine.js` (tras ritmo.js): cinemáticas in-engine con el propio mapa
  (bandas de cine, actores por waypoints, cámara sigue a Nero, diálogo
  sincronizado, A avanza, B salta, restaura posición/NPC siempre).
  Guiones escenificados: cap.1 Oren (Puerto Lunaria), cap.3 Fenrir
  (arena), cap.13 Eco (Gruta), cap.17 El Vacío (Sombras), cap.18 epílogo
  (Santuario); resto plantilla genérica en la zona actual. Añadir guion:
  entrada en CINE_SCRIPTS[capítulo] con map/start/steps.

## v102 Puerto del Sol sobre sus calles
- `caminos.js` retraza Puerto del Sol sobre el adoquín de su base (antes
  rejilla genérica que cruzaba casas y mar): plaza baja, muelle de madera,
  calle media, plaza este, escaleras, calle alta, muelle del faro y camino
  norte de playa, radio 26. Salida al Lago por la playa oeste (110,540) y
  a Tierras Áridas por el camino norte (1020,70), con llegadas de vuelta
  sobre camino; Mercader en la plaza baja, Oni en la plaza este, Garuda
  en la calle alta y Kanaloa en el muelle del faro. `nemesis-build`
  vuelve a ir con la versión (quedó en 98 en v99-v101).
- Jade y Cordillera retrazadas en v103 (abajo); queda Sombras con
  rejilla genérica.

## v102 Mapas grandes: bosques de 4 pantallas
- `mapas-grandes.js` (última capa, tras cine.js): estructura tipo Zenonia
  como referencia (pantallas conectadas, caminos claros, salidas en
  bordes/claros), arte y trazado propios. Bosque de Ceniza y Bosque de
  Jade pasan de 1 a 4 pantallas: centro actual + Noroeste/Noreste/Sur y
  Norte/Oeste/Este en anillo, ida y vuelta por cada salida, sin callejones.
  Pueblos en una sola zona.
- Cada pantalla reutiliza el arte de su zona volteado (espejo/giro) con
  tinte y filtro propios; caminos = espejo exacto de la zona madre, así
  coinciden con los claros de la imagen. Nunca otro mapa superpuesto ni
  arte de otra zona. NPC y cofre oculto nuevos por pantalla; jefes y
  ruta principal intactos (exploración larga opcional).
- Herencia de zona madre: ZONE_INFO (nivel/elemento/viaje rápido),
  BATTLE_BG, música bosque y cacerías (`expansion.js`/`secundarias.js`
  cuentan `forest_*`/`jade_*` como forest/jade). Partida antigua intacta;
  guardada en pantalla nueva fuera de camino vuelve al camino.
- Pendiente resto de zonas de exploración (Lago, Desierto/Áridas,
  Cordillera, Sombras, Ruinas, Gruta): mismo patrón pantalla a pantalla;
  Sombras además con rejilla genérica por retrazar.

## v103 Jade y Cordillera sobre sus senderos
- Playtest de v102 (navegador apaisado): el anillo de Ceniza funciona en
  ambos sentidos; en Jade se caminaba dentro del estanque/río, la Raíz
  vivía dentro del río, la llegada desde Ceniza caía sobre una copa y
  las pantallas nuevas heredaban la rejilla (llegada a Este en el
  estanque, NPC en el río/copa, salidas Norte↔Este poco legibles).
- `caminos.js` retraza Jade sobre JADE_BASE (camino sur con puente,
  escaleras del oeste, sendero norte sobre la cascada, orillas del
  estanque, bajada del este; radio 26) y Cordillera sobre
  CORDILLERA_BASE (camino bajo con sus dos puentes, escalera central,
  terraza alta, puente alto a la cueva del cofre, ladera este; radio
  26). Jefes/NPC/cofres/salidas/llegadas movidos sobre sendero: Kael ya
  no vive a 72px del camino, el cofre de la pluma de tormenta y la
  llegada de viaje rápido salen del puente bajo de Cordillera.
- `mapas-grandes.js`: salidas/NPC/cofres de las pantallas de Jade son el
  espejo exacto de puntos del centro nuevo. Auditoría local: 0 puntos
  fuera de camino en todo el juego; BFS caminando alcanza salidas, NPC,
  jefes y cofres de Jade (4 pantallas) y Cordillera; toda llegada a
  esas zonas cae sobre sendero.
- Pendiente: Sombras con rejilla genérica; carteles de salida cortados
  en el borde derecho según cámara (visto en v102: «▼ Sur», «Bosque de
  Jade» en Puerto Lunaria) pese al registro de etiquetas de v95;
  acompañante sobre decorado; iconos tofu en el navegador de pruebas;
  vertical de móvil sin probar.

## v104 Lago de la Luna de 4 pantallas
- `mapas-grandes.js`: Lago de la Luna pasa de 1 a 4 pantallas (centro +
  `lago_oeste` espejo x, `lago_norte` espejo y, `lago_este` giro xy),
  mismo patrón que Jade: arte propio del Lago volteado con tinte/filtro,
  caminos espejo exacto de los del centro retrazados en `caminos.js`
  (radio 28), anillo sin callejones con ida y vuelta por cada salida
  (centro↔Oeste/Norte/Este, Norte↔Oeste/Este). Nunca arte de otra zona
  ni mapa superpuesto; pueblos en una sola zona.
- Salidas del centro en claros del sendero de orilla: Oeste (100,320),
  Norte (820,200) y Este (895,380), separadas de jefes (Leviatán, Naga,
  Bakunawa, Mishipeshu, Azure Primigenia), NPC, cofres y salidas de
  historia (Jade, Puerto del Sol, Gruta de Hielo), que no se mueven.
  Ruta principal y objetivo intactos: exploración opcional. Cada
  pantalla nueva: NPC con frase propia (Buceadora de perlas, Vigía de
  la segunda luna, Remendadora de redes) y cofre oculto (escama
  abisal, sopa de luna, éter mayor), en puntos espejo sobre sendero.
- Herencia de zona madre: ZONE_INFO (Nv. 11–14, agua, entrada de viaje
  rápido por pantalla; en el mapa aparecen «???» hasta visitarlas),
  BATTLE_BG del Lago, música tema lago (`musica.js` mapea `lago_*` a
  «lago») y cacerías contadas como `lago` (`expansion.js`/
  `secundarias.js` normalizan `lago_*` a la zona madre). Partidas
  guardadas intactas; guardada en pantalla nueva fuera de camino
  vuelve al camino más cercano.
- Recarga sin perder la zona: `maps.js` validaba la posición guardada
  antes de que existieran Lago/Jade/Sol/Cordillera/Sombras y las
  pantallas nuevas, así que guardar ahí y recargar devolvía al Bosque
  de Ceniza. La validación pasa al final de `mapas-grandes.js` (último
  script, caminos y radios finales): zona inexistente → Bosque;
  fuera de camino → camino más cercano; si no, se queda donde estaba.
- Pendiente resto de zonas de exploración (Desierto/Áridas, Cordillera,
  Sombras, Ruinas, Gruta) con el mismo patrón; Sombras además con
  rejilla genérica por retrazar.

## v105 Desierto Rojo de 4 pantallas
- `mapas-grandes.js`: Desierto Rojo pasa de 1 a 4 pantallas (centro +
  `desert_oeste` espejo x, `desert_norte` espejo y, `desert_este` giro
  xy), mismo patrón que Lago/Jade: arte propio del Desierto volteado
  con tinte/filtro, caminos espejo exacto de los del centro retrazados
  en `caminos.js` (radio 28), anillo sin callejones con ida y vuelta
  por cada salida (centro↔Oeste/Norte/Este, Norte↔Oeste/Este). Nunca
  arte de otra zona ni mapa superpuesto; pueblos en una sola zona.
- Salidas del centro en claros del sendero: Oeste (150,300), Norte
  (1000,100, fin del ramal) y Este (1250,470), separadas de Noa, los
  jefes (Custodio del Instante, Anubis) y las salidas de historia
  (Ciudadela, Tierras Áridas), que no se mueven. Ruta principal y
  objetivo intactos: exploración opcional. Cada pantalla nueva: NPC
  con frase propia (Aguadora de la duna, Vigía de las columnas,
  Cartógrafo de espejismos) y cofre oculto (corazón de brasa, éter,
  poción mayor), en puntos espejo sobre sendero.
- Herencia de zona madre: ZONE_INFO (Nv. 9–12, fuego, entrada de viaje
  rápido por pantalla; en el mapa aparecen «???» hasta visitarlas),
  BATTLE_BG del Desierto, música tema desierto (`musica.js` mapea
  `desert_*` a «desierto») y cacerías contadas como `desert`
  (`expansion.js`/`secundarias.js` normalizan `desert_*` a la zona
  madre). Partidas guardadas intactas.
- Centro: los dos cofres ocultos (250,590 y 1000,350) y la entrada de
  viaje rápido (250,590) caían fuera del sendero retrazado; pasan a
  300,240 / 900,250 y 180,470, sobre camino.
- Pendiente resto de zonas de exploración (Áridas, Cordillera,
  Sombras, Ruinas, Gruta) con el mismo patrón; Sombras además con
  rejilla genérica por retrazar.

## v106 Tierras Áridas de 4 pantallas + arreglo del anillo del Desierto
- `mapas-grandes.js`: Tierras Áridas pasa de 1 a 4 pantallas (centro +
  `aridas_oeste` espejo x, `aridas_norte` espejo y, `aridas_este` giro
  xy), mismo patrón que Lago/Desierto: arte propio de la zona
  (`desert.webp`, el mismo que usa el Desierto Rojo) volteado con
  tinte/filtro, caminos espejo exacto de los del centro (historia.js,
  radio 38; Áridas no fue retrazada en `caminos.js`, así que el espejo
  hereda el ajuste actual del centro — a confirmar en playtest si los
  caminos casan con el arte), anillo sin callejones con ida y vuelta
  por cada salida. Nunca arte de otra zona ni mapa superpuesto;
  pueblos en una sola zona.
- Salidas del centro en claros del sendero: Oeste (340,595), Norte
  (760,110) y Este (950,480), separadas ≥100px de los jefes (Azi
  Dahaka 620,300; Tiamat 1000,300; Pele 800,400), la Nómada (580,430)
  y las salidas de historia (Desierto Rojo, Puerto del Sol, Cordillera
  Ancestral), que no se mueven. Ruta principal y objetivo intactos:
  exploración opcional. Cada pantalla nueva: NPC con frase propia
  (Pastora de ceniza roja, Vigía del volcán dormido, Mercader de
  sombras) y cofre oculto (corazón de brasa, éter mayor, poción
  mayor), en puntos espejo sobre camino. Llegadas separadas >95px de
  toda salida, sin prompt inmediato al llegar.
- Herencia de zona madre: ZONE_INFO (Nv. 15–18, fuego, entrada de
  viaje rápido por pantalla; en el mapa aparecen «???» hasta
  visitarlas), BATTLE_BG de Áridas, música tema desierto (`musica.js`
  mapea `aridas_*` a «desierto») y cacerías contadas como `aridas`
  (`expansion.js`/`secundarias.js` normalizan `aridas_*` a la zona
  madre). Partidas guardadas intactas, también guardadas en pantalla
  nueva.
- Arreglo del anillo del Desierto Rojo (playtest v105, sin tocar arte
  ni caminos del centro): las salidas Oeste→Norte (344,100) y
  Norte→centro (1000,656), al final del ramal espejo pegadas al borde
  bajo HUD/controles, no se completaron caminando; pasan al vértice
  espejo anterior del mismo ramal (444,250 y 900,506). Este→Norte
  igual (344,656 → 444,506) y su cartel «▲ Norte» al sur pasa a
  «◀ Norte». Las llegadas Norte→Oeste (1144,235, a 82px de la salida
  al centro, prompt inmediato) y Norte→Este (194,326, junto a la
  salida al centro) pasan al claro central de cada pantalla (784,300
  y 644,306), también entrada de viaje rápido y llegada desde el
  centro; la vuelta Oeste→centro cae en 450,265 (antes 200,235, a
  82px de la salida a Oeste). Queda por confirmar en playtest el
  caminar sobre caras de
  acantilado en Oeste/Este (arte volteado vs caminos espejo).
- Pendiente resto de zonas de exploración (Cordillera, Sombras,
  Ruinas, Gruta) con el mismo patrón; Sombras además con rejilla
  genérica por retrazar. Desde el 2026-12-30, solo pulido según el
  plan aprobado por Nero.

## v107-v108 Suelo libre tipo FF (PARA la expansión, 2026-12-29)
- Corrección del creador: las pantallas nuevas son sosas/pequeñas y se
  anda mal; los caminos dibujados no eran transitables. No expandir
  más zonas/pantallas hasta nueva orden. Prioridad única: caminar bien
  en las zonas que hay.
- v107: Bosque de Ceniza, Puerto Lunaria y Bosque de Jade (y sus
  pantallas espejo) caminan libre por hierba/suelo/plaza; bloquean
  solo agua, casas, árboles grandes y bordes (`free` en `caminos.js`,
  puentes como excepción). Deslizamiento contra obstáculos.
- v108: mismo suelo libre en Lago de la Luna (agua del lago y canal
  este bloqueados; isla de ruinas transitable por las piedras con
  forma `clear`, puente de piedra y escaleras este como excepción;
  Bakunawa a la terraza norte y Mishipeshu a la orilla sur, salida a
  Puerto del Sol a la orilla sureste) y Puerto del Sol (mar y casas
  bloqueados; plaza, calles, playa y muelles libres, muelle del faro
  transitable; salida a Áridas sobre la playa norte). Las pantallas
  espejo del Lago heredan bloqueos volteados, incluida `clear`
  (`mapas-grandes.js`).
- Pendiente: aplicar suelo libre al resto (Desierto, Áridas,
  Cordillera, Sombras, Ruinas, Gruta, Ciudadela, Aldea Minera) zona a
  zona, superponiendo bloqueos al arte y auditando BFS + rutas a pie
  antes de subir. No prometer beta para el 2026-12-31.

## v110 Suelo libre en Desierto Rojo y Tierras Áridas (2026-12-29, local)
- Mismo suelo libre tipo FF que v107-v109, sin expansión: Desierto y
  Áridas comparten arte (`desert.webp`, Áridas con tinte) y bloqueos
  (`DESERT` en `caminos.js`, heredados volteados por sus 6 pantallas
  espejo en `mapas-grandes.js`). Bloquean lago oeste con la isla del
  templo entera (no hay paso dibujado a la isla), río sur, agua NE,
  acantilados del norte, las dos mesetas centrales, caras de la meseta
  NE, columnas de las ruinas, garganta/canal SE, casas del pueblo SE,
  monumento y árboles grandes. Libres: orilla este y sendero dibujado,
  hierba SO, puente sur, arena central/este, ruinas por su base, plaza
  del pueblo y cima NE solo por la escalera dibujada (bridge).
- Entidades a suelo firme: salidas del centro (Desierto: Ciudadela
  60,520, Áridas 1210,395, Oeste 95,430, Norte cima NE 1090,85, Este
  1285,470; Áridas: Desierto 60,620, Sol 1280,445, Cordillera cima NE
  1090,85, Oeste 255,565, Norte 605,85, Este 1010,445), llegadas
  (Ciudadela→Desierto 185,500; Desierto→Áridas 1020,360; Sol→Áridas
  950,420; Cordillera→Áridas 1185,75), Noa 585,360, Anubis 990,515,
  cofres del Desierto fuera de la isla/meseta (150,565 y 660,92, este
  sobre el cofre dibujado) y salidas/NPC/cofres de las pantallas espejo
  que caían en agua/meseta/tejado volteado. Caminos de referencia de
  ambas zonas retrazados sobre suelo firme. Historia, niveles y
  recompensas intactos.
- Auditoría local `audit-v110.js`: sintaxis de todos los scripts OK,
  508 comprobaciones OK, 0 fallos (BFS en las 8 pantallas, llegadas
  >60px de otra salida, bloqueados/libres sobre el arte, rutas a pie
  con tryMove ida/vuelta, regresión Bosque/Jade/Lago). Bloqueos
  superpuestos al arte y revisados visualmente antes de implementar.
  Pendiente: subir, probar jugando en navegador y confirmación de Nero
  en móvil. Siguiente: Cordillera/Sombras/Ruinas/Gruta, zona a zona.

## v111 Mapas de tiles cenitales en Bosque y Puerto (2026-12-29)
- Nero autorizó mapas de cero estilo FF vista cenital y eliminar/
  bloquear el anterior si solapa: el arte está bien pero se juega mal.
  `tiles.js` (último script) sustituye Bosque de Ceniza, Puerto
  Lunaria y las 3 pantallas del anillo del Bosque por mapas de tiles
  28x16 (48px, mismas coordenadas 1344x756) dibujados por código con
  arte propio: hierba/caminos/plaza/puentes/muelle transitables;
  árboles, río, mar, casas, iglesia, pozo y rocas bloquean. Lo que se
  ve es lo que bloquea; la imagen anterior no se dibuja debajo.
- NPC, jefes, cofres, salidas, llegadas y posición guardada que caían
  en tile sólido se recolocan en el suelo firme más cercano (nada se
  borra; partidas intactas). Recolectora a 320,500 (la Posada ocupa su
  sitio), altar del Bosque a 456,84. Resto de zonas sigue con suelo
  libre v107-v110 sobre su arte.
- Auditoría local `audit-v111.js`: 161 comprobaciones OK, 0 fallos
  (BFS a salidas/NPC/jefes/cofres en las 5 pantallas de tiles,
  bloqueados/libres, rutas a pie con tryMove, draw sin error).
  Pendiente: playtest en navegador y veredicto de Nero en móvil; si
  gusta, extender tiles zona a zona.

## v112 Gráficos de tiles (2026-12-29)
Nero pidió nada de colores planos. `tiles.js` pinta al doble de resolución
con textura, sombras y volumen (hierba, adoquines, tejas, fachadas, árboles
en capas, agua animada en 2 fotogramas, farolas con halo, luz cálida).
Colisión y rutas de la v111 sin tocar.

- v114: Bosque/Puerto usan tileset pixel-art original generado (atlas 4x4 en tiles.js), no dibujo procedural plano. Colisión de tiles intacta.

## v116 — Piloto Bosque de Ceniza FF I–VI (2026-12-29)
Dirección de Nero: JRPG 2D cenital pixel art tipo FF I–VI/FFVI SNES, nada 3D/isométrico/moderno. Piloto solo Bosque de Ceniza (y sus espejos): tileset propio generado 4×4 (hierba, tierra, piedra, agua, ceniza, suelo bosque, arena, puente, árbol, pino, roca, ruina, cristal, valla, bayas, altar) en `tiles.js`, rejilla recompuesta con altar norte, río con 3 puentes, estanque con orilla, ruinas, claro de cristal secreto, bayas y rutas en bucle/alternativas. Movimiento 4 direcciones, NPC/jefes/cofres/salidas/misiones intactos (recolocación a suelo firme). Resto de zonas sin sustituir hasta veredicto de Nero. Preview: workspace/nemesis-tileset/preview-bosque-piloto.jpg

- v117: pulido visual autotiling orgánico en Bosque/Puerto (transiciones entre terrenos, espuma, sombras de contacto, árboles variados, primer plano, luz). Solo dibujo; colisión/jugabilidad intactas. Sistema reutilizable en tiles.js `polish()` para extender por regiones.

- v118: capa de primer plano en tiles.js (copas/tejados/fachadas tapan
  a Nero/Azure al pasar por detrás, redibujando el recorte del propio
  mapa de los tiles altos al sur de los pies); jefes del piloto en
  suelo firme visible (Araña 888,264 fuera del puente, Tanuki 1104,456
  fuera de la roca, Kappa 888,600 en su puente, Ouroboros 408,504);
  etiquetas (ui.js placeLabel) prueban más huecos verticales antes de
  desplazarse de lado, para quedar centradas sobre el sprite. Solo
  dibujo/posiciones de jefe; colisión, rejillas y misiones intactas.
  Pendiente: playtest, veredicto de Nero en móvil, costuras de tiles
  en Puerto Lunaria y extender el sistema zona a zona.
- v119: corrección del primer plano (faltaba la fila de tiles al sur
  de los pies: no tapaba en árboles/casas interiores) y nombres de
  vecinos solo cerca de Nero (con todos en pantalla las etiquetas se
  desplazaban a los pies/lejos del sprite). Título con versión para
  verificar qué build se juega. Playtest v118 probablemente jugó la
  v117 servida aún (Kappa en su sitio viejo, sin primer plano).
- v120: primer plano real con lienzo transparente propio (copas con
  voladizo y tejados más altos anclados abajo) redibujado sobre
  Nero/Azure solo en tiles al sur de los pies; el recorte del mapa
  entero de v118/v119 no tapaba porque el sprite queda al norte del
  tile. Nombres de vecinos solo a <200px. Araña a 936,264.
- v121: fuera las franjas de profundidad del mapa-imagen (world.js)
  en mapas de tiles: tapaban a Nero entero en el borde sur del
  Bosque; la profundidad la hace solo tiles.js. Primer plano con
  recorte a la altura de los hombros (tapa piernas, nunca la cabeza).
  Puerto Lunaria: franjas de transición más anchas y de ambos
  terrenos (adoquín/hierba/agua menos rectos) y manchas en el agua
  que rompen la repetición del tile. Solo dibujo; colisión,
  rejillas, NPC, cofres y misiones intactos.
- v122: etiquetas de una sola vez y en su sitio. Causa de las
  desplazadas: placeLabel buscaba hueco hasta 6 escalones y los jefes
  no tenían límite de cercanía; además tiles.js pintaba el primer
  plano DESPUÉS de los nombres y tapaba algunos. Ahora: vecinos solo
  a <200 y jefes solo a <280 de Nero, nombre centrado sobre el sprite
  sin desplazar (si pisa otra etiqueta, no cabe entero o cae bajo el
  HUD, se omite; el más cercano manda), cola de etiquetas pintada tras
  el primer plano, placeLabel con desplazamiento máximo de 2
  escalones (carteles de salida), jefe vencido con alfa .82 (la Araña
  quedaba solo-etiqueta con .4). Puerto Lunaria: costuras con dientes
  pixelados de ambos terrenos + fleco doble, volteo determinista del
  suelo, manchas/olas/grietas que cruzan tiles (agua/adoquín/hierba
  sin damero), tablones y sombra del muelle; rejilla: muelle unido a
  la orilla oeste (fila 12, cols 13-19 de tablones) y tejado de la
  Posada entero (roca de la rejilla -> tejado); Lavandera a la orilla
  oeste (168,312), ya no pegada a la casa con la etiqueta en el
  tejado. Bosque sin cambios de rejilla. Pendiente: playtest del
  agente principal y veredicto de Nero en móvil; no extender a otras
  zonas hasta comprobar el piloto.
- v123 (LOCAL, pendiente subida y playtest): etiquetas pegadas a la
  cabeza visible. Causa: las celdas de NPC/jefe traen transparente
  arriba (NPC hasta 98/220px) y el nombre se anclaba a la celda, ~1
  casilla al norte del sprite. Ahora NPC usa la caja alfa medida de
  `npcs.webp` y los jefes la caja alfa de su sprite ya limpio; radio
  vecinos 150 y jefes 220, máximo 4 nombres a la vez (3 vecinos) y el
  más cercano manda; si no cabe o pisa otra etiqueta se omite, sin
  desplazar a tejados. Carteles duplicados («Bosque de Ceniza Sur»):
  un destino un cartel (registro en ui.js, indicador de borde de
  zodiaco.js con el mismo criterio en coordenadas del mundo).
  Agua=colisión: muelle del Puerto unido por tablón (fila 12 col. 11
  era agua pisada sin tablón) y puente sur del Bosque en un solo
  tablón ancho (fila 12 cols. 15-16); tablón dibujado entero con
  postes/sombra donde se pisa, el agua vecina bloquea. Damero: los
  bordes entre suelos se cosen con dientes irregulares de la textura
  real del atlas del otro terreno (espejada, hasta ~21px por lado,
  arena+espuma en orillas) en Bosque y Puerto, variación y sombras de
  contacto en ambas zonas; solo dibujo salvo los dos tablones.
  Azure: ya no se dibuja fijo 30px al oeste de la estela; elige hueco
  transitable lejos de salidas/puertas y de Nero (no sobre tejado,
  pozo, agua ni copas, no tapa la puerta de la Posada), y el primer
  plano de tiles.js usa esa misma posición. Sin extender a otras
  zonas. Pendiente: subir (1 tarjeta), playtest del agente principal
  y veredicto de Nero en móvil.
- v124 (LOCAL, pendiente subida y playtest): etiquetas centradas sobre
  la cabeza, no sobre la caja del cuerpo. NPC: `NPC_HEAD` en `npcs.js`
  (centro X de la cabeza y su borde superior por celda, medidos con
  alfa>64 en la franja superior); jefes: `headBox()` en `fluidez.js`
  mide lo mismo sobre el sprite ya limpio (cola/alas/arma ya no
  desplazan el nombre). Agua=colisión en Bosque/Puerto: el agua ya no
  invade suelo transitable con dientes/fleco/olas (antes metía textura
  de agua ~11px y olas hasta 28px sobre la casilla que se pisa junto a
  los puentes y parecía que se andaba sobre el agua); en orilla entra
  arena firme a ambos lados, espuma y profundidad solo dentro del agua,
  y los puentes llevan barandilla/viga en el lado de agua. Azure:
  `azureSpot()` en `world.js` con veto duro a <42px de salidas/puertas
  (no tapa la puerta de la Posada al salir) y sin el desplazamiento
  extra de -30px al pintar que la dejaba en agua/tejados y hacía que el
  primer plano de `tiles.js` la recortara donde no estaba; la posición
  elegida es la dibujada y la del primer plano (detrás de copa/tejado
  cintura arriba, delante entera, como Nero). Damero: dientes de
  transición finos (4px) y profundos (~30px, ruido en dos octavas,
  dos capas) con la textura real del otro terreno, esquinas orgánicas
  entre 4 casillas, base integrada al pie de árboles/fachadas, giro
  recto determinista del suelo, losas irregulares en el adoquín, camino
  de tierra desgastado y matas que cruzan juntas; solo dibujo salvo lo
  del agua, rejilla/colisión/movimiento 4 direcciones intactos, solo
  Bosque+Puerto (y espejos del Bosque). Pendiente: subir (1 tarjeta),
  playtest del agente principal y veredicto de Nero en móvil; no
  extender a otras zonas hasta comprobar el piloto.

- Nota despliegue (2026-12-30 22:09 CET): v124 está en el repo
  (3855030) pero GitHub Pages seguía sirviendo v123 más de 3 h
  después; este commit solo toca CONTEXTO-IA.md para relanzar el
  despliegue de Pages con la v124 tal cual, sin cambios de código.
  Playtest v124 pendiente hasta que Pages la sirva.
- Playtest v124 (2026-12-31, apaisado, Continuar cap.5, Pages ya en
  v124): fallos a corregir en v125 — Nero/Azure enteros sobre tejas al
  norte de las casas de Puerto y al llegar Bosque->Puerto sobre el
  tejado norte de la Posada; etiquetas aún al noroeste en casos
  concretos (Recolectora, Mercader, Forjador, Kappa, Lavandera);
  damero cuadrado en Puerto/Bosque; salida oeste poco legible.
- v125 (LOCAL, pendiente subida y playtest): tejados nunca pisables ni
  de llegada. `tileWalk` con margen de casa (a 16px al sur/lados no
  puede haber tejado/iglesia/fachada; por el sur de la fachada sí se
  llega a la puerta), alero de tejado dibujado 16px al norte en base y
  primer plano (detrás = piernas tapadas por el alero, delante =
  entero), llegadas a Puerto recolocadas (Bosque->Puerto entra por la
  calle oeste 120,120 —antes apuntaba a 408,492, dentro del tejado de
  la Posada— y Posada->Puerto delante de la puerta 504,600). Azure:
  veto a <54px de salidas y franja sur de la puerta de la Posada, sin
  quedarse justo debajo de Nero en una salida. Etiquetas: `NPC_HEAD`
  remedido sobre la cara visible (la franja superior incluía mochila/
  bastón/máscara/cesta), `headBox` de jefes desde la primera fila
  densa (el dish del Kappa ya no flota el nombre), hueco a la cabeza
  reducido, y Recolectora/Mercader/Forjador algo más al este/sur para
  que el nombre no caiga sobre pared/tejado/pozo. Damero (solo
  dibujo): dientes de transición con profundidad continua por
  coordenada absoluta a lo largo del borde (sin reinicio por casilla),
  una sola capa opaca (fuera los cuadrados translúcidos), objetos del
  atlas con fondo cuadrado (árbol/pozo/valla/roca/ruina) recortados
  en forma orgánica sobre suelo, copas orgánicas en base y primer
  plano, esquinas opacas; salida oeste de Puerto con sendero de
  piedras y poste con flecha, claro suroeste del Bosque sin primer
  plano que oculte a Nero. Honesto: sigue siendo procedural sobre
  atlas de tiles; si el playtest sigue viendo damero, el siguiente
  paso es tileset con autotiling real por esquinas, no más fleco.
  Rejilla/colisión salvo el margen de casa, movimiento 4 direcciones
  y conexiones intactos; sin extender zonas. Pendiente: subir
  (1 tarjeta), playtest del agente principal y veredicto de Nero.
- v126 (subida c617747 y playtesteada): correcciones del playtest
  v125, solo Bosque de Ceniza + Puerto Lunaria (y espejos del Bosque).
  1) Alero que tapa piernas: causa medida — el margen de `tileWalk`
  deja los pies a 17px del borde norte del tejado (pies y=127, tejado
  desde y=144) y el alero v125 de 16px empezaba en y=128, sin solapar
  las piernas; además el recorte del primer plano (22px al norte)
  cortaba el alero. Ahora alero de 34px en base y primer plano
  (empieza en y=110: detrás de casa/Posada/iglesia se ve cintura
  arriba, delante entero, Azure incluida) y recorte de 40px. Colisión
  intacta. 2) Etiquetas Recolectora/Mercader/Forjador bajan 7px y
  quedan pegadas a la cabeza sin tapar la cara (Lavandera/Kappa sin
  tocar); el nombre de un jefe que caería bajo la barra de misión
  (Araña) baja a la primera zona libre visible en vez de recortarse.
  3) Damero: autotiling real por esquinas (dual-grid) en `tiles.js` —
  el suelo es un campo continuo: cada píxel toma los pesos de los 4
  centros vecinos con el borde deformado por ruido continuo y la
  textura muestreada en coordenadas del mundo (espejo continuo, dos
  muestras mezcladas, subregiones limpias del atlas), con banda de
  arena en orillas (el agua no invade suelo transitable), tablón de
  puente/muelle continuo y objetos (baya/cristal incluidos) recortados
  orgánicos sobre el campo. Fuera dientes/fringe por casilla, manchas
  elípticas e insertos cuadrados/translúcidos; copas con tamaño/centro
  variados (misma geometría en base y primer plano); los espejos del
  Bosque voltean el lienzo y el fotograma 1 solo desplaza el agua,
  para no recalcular el campo 10 veces al cargar. Solo dibujo:
  rejilla/colisión/NPC/cofres/eventos/movimiento 4 direcciones y
  conexiones intactos. 4) Avisos de viaje: radio 95→46px en mapas de
  tiles (en el puente sur ya no salta «Viajar: Bosque de Jade») y la
  Posada solo avisa por delante de la puerta, no desde detrás.
  Pendiente: subir (1 tarjeta), playtest del agente principal
  (detrás de casas con Azure, etiquetas, damero, prompts, Posada
  entra/sale, Bosque↔Puerto) y veredicto de Nero en móvil; no extender
  a otras zonas hasta comprobar el piloto.
- v127 (LOCAL, pendiente subida y playtest): formas menos
  rectangulares sin romper rutas. Campo de suelo con deformación
  mayor (ruido 14/8, transición 2.15) y guarda visual=colisión: el
  agua nunca se dibuja sobre casilla transitable ni la tierra (salvo
  arena de orilla) sobre casilla de agua (preview local: agua sobre
  transitable 1428px en v126 -> 0 en v127). Rejilla: lóbulos de
  camino/adoquín, borde del altar irregular y dos lenguas de arena
  transitables en la costa de Puerto; una primera preview con
  muescas en caminos de una casilla y orillas de arena en estanques
  salió peor (caminos partidos, estanques de arena) y se revirtió
  antes de subir. Copas con tamaño/centro más variados y tinte por
  árbol (misma geometría/tinte en base y primer plano), farolas con
  poste/halo/núcleo en vez de punto amarillo. Nombre de jefe que
  caería bajo el HUD (Araña): va bajo los pies del sprite, entero
  (bajarlo a 95k en v126 no bastó). Salidas de Puerto separadas:
  Bosque al extremo oeste del sendero (60,120, aviso desde 70px) y
  Puerto del Sol al norte (228,84); antes ambas en 130,90 y el aviso
  solo ofrecía Bosque. Llegada Bosque->Puerto en 180,120 para no
  nacer dentro del aviso de vuelta. BFS Bosque 291 / Puerto 266
  (costa +2), sintaxis OK. Pendiente: subir (1 tarjeta), playtest
  exacto (formas, Araña, salida oeste/Sol, Bosque<->Puerto) y
  veredicto de Nero en móvil; no extender zonas aún.
- v128 (LOCAL, pendiente subida y playtest): salida a Puerto del
  Sol, formas curvas y nombre de jefe sin caja. 1) La salida
  Puerto Lunaria->Puerto del Sol de historia.js (130,90) se perdía
  al reconstruir MAPS en capas-bosque.js: no existía en
  MAPS.village.exits y el aviso no podía saltar nunca (no era el
  radio; el código v127 que la movía a 228,84 era código muerto).
  tiles.js, última capa, la restaura en el sendero norte (228,84)
  con llegada caminable a Sol (600,240; la original 200,150 ya no
  es caminable y 480,240 caía en el aviso de Garuda) y vuelta
  directa Sol->Puerto en (240,240) llegando a la calle oeste
  (180,120), sin avisos inmediatos en ninguna llegada. Aviso Sol:
  84px llegando por la hierba/sendero norte, 46px desde la calle
  este-oeste del sur (controles.js), sin solaparse con la salida
  oeste al Bosque (70px); poste con flecha al norte y piedras del
  sendero junto a la salida. 2) Rejillas redibujadas (preview local
  antes/después en hidden_files v128-forest/v128-village): Bosque
  camino oeste en S, camino norte que sube cols.12-14, camino este
  que se mete al oeste, camino medio que rodea las flores, camino
  sur que se hunde cols.11-13, río que serpentea con pares
  agua/arena por fila, estanque en pera, altar y arboleda
  escalonados; Puerto calle norte que sube a la salida Sol y se
  curva al este, plaza con esquinas de hierba y lóbulo este,
  calles con lóbulos, costa con lenguas de arena y entrante de
  agua. BFS Bosque 291->295, Puerto 266->268; 0 entidades/
  salidas/llegadas fuera de suelo firme (auditoría v128); agua
  sobre transitable 0. Honesto: mejor que v127 pero aún no calidad
  FF cerrada (filas de árboles y casas rectas, plaza aún leíble
  como rectángulo con esquinas mordidas). 3) Nombre de jefe bajo
  HUD (Araña): «bajo los pies» con pies muy arriba seguía bajo la
  barra; mínimo 96k. Sin caja oscura tras el nombre: contorno de
  texto (fluidez.js); un solo nombre, sprite entero (recorte por
  flood-fill sin tocar). Pendiente: subir (1 tarjeta), playtest
  exacto (aviso Sol por hierba norte y vuelta, formas, nombre
  Araña acercándose por el sur, Bosque<->Puerto) y veredicto de
  Nero en móvil; no extender zonas aún.

- v128 subida (6a2c6c4) y playtest: salida Sol por hierba norte OK
  ida/vuelta en suelo firme, Posada entra/sale OK. Fallos vistos:
  aviso Bosque->Puerto (46px, esquina suroeste tras joystick) no
  se encontró a pie; viaje rápido a Puerto llegaba sobre el
  tejado de la Posada (500,470); formas aún rectangulares en
  parte; pies/compañero en borde de agua y tejados; nombre Araña
  ilegible pegado al borde superior (legible al encuadrarla).
- v129: aviso Bosque->Puerto y Puerto->Bosque a 76px
  (controles.js); viaje rápido a Puerto llega a calle oeste
  (180,120) vía ZONE_INFO en tiles.js. Auditoría: prompt en
  (200,650)/(260,620) = Viajar Puerto, pressA desde llegada
  (250,628) viaja a (180,120), 0 entidades mal. Pendiente:
  playtest exacto y veredicto Nero; no extender zonas aún.
- v129 subida (7ea1fcf) y playtest: aviso Bosque->Puerto legible a
  76px ida/vuelta, viaje rápido a calle oeste y aviso Sol OK.
  Menores: «Recoger moras» priorizaba justo al este del rótulo,
  etiquetas destino con caja azul tapaban sprites y el borde norte
  de la casa noroeste de Puerto era pisable.
- v130 (LOCAL, pendiente subida y playtest del agente principal):
  solo Bosque de Ceniza + Puerto Lunaria. 1) Moras vs salida: la
  salida Bosque<->Puerto lleva bono 30 en controles.js y las moras
  se recogen desde 40px (antes 52); barrido del camino de salida:
  680 puntos de salida, 156 de moras, 0 moras dentro del radio de
  salida. La llegada Puerto->Bosque pasa a (300,660), sin aviso
  inmediato de vuelta ni de moras. 2) Etiquetas destino sin caja
  azul: texto con contorno como el nombre de jefe (ui.js), y
  placeLabel evita sprites (Nero/Azure/vecinos/jefes como
  obstáculos, spriteRects/labelHitsSprite); nombre de vecino sin
  caja oscura y omitido si cae sobre otro sprite (npcs.js), igual
  el de jefe (fluidez.js). Una etiqueta por entidad, entera y fuera
  de HUD/botones. 3) Tejados/copas: tileWalk guarda 26px al norte
  del tejado (antes 16, pies metidos en el alero) y cierra las
  diagonales sur de casas y copas (la esquina NO se pisaba a
  (180,142)); copas con el mismo margen sur/lados/diagonal y
  canopyGeom menor (0.92-1.09 real, hash devuelve 0..0.5) para que
  el voladizo no llegue a los pies. Detrás de la Posada el alero
  sigue tapando el tobillo/pierna baja (pies máx. y=452, alero
  desde 446) y delante entero; puerta y calle oeste libres.
  Barrido 4px: 0 centros/pies sobre tejado o copa en ambas zonas.
  4) Formas: alas en L en casas NO/oeste/este/iglesia, porche de
  tejado en la Posada, árboles en esquinas/franja oeste, islas-
  jardín en la plaza, lóbulos/muescas en calles; Bosque con pinos
  rompiendo filas del borde, claros diagonales, río metido al
  oeste en fila 4, lóbulo norte del estanque y camino sur con
  muescas. Solo dibujo además: cumbrera/chimenea (base y primer
  plano), toldo a rayas en puertas, jardín en islas de plaza,
  juncos/nenúfares y matas en bordes de camino. BFS Bosque 295
  igual, Puerto 268->253 (alas/árboles sólidos, misma estructura);
  rutas a pie en píxeles 19/19 Bosque y 20/20 Puerto; 0 entidades
  fuera de suelo firme; pressA Bosque<->Puerto, Sol ida/vuelta,
  Posada entra/sale y moras OK en simulación; viaje rápido Puerto
  sigue en calle oeste (180,120). Preview local v130-preview.png
  (hidden_files, antes/después con atlas real): mejora visible en
  alas/toldos/jardines/estanque, pero la plaza sigue siendo un
  rectángulo de adoquín, las filas de árboles del borde siguen
  rectas y el tejado repite su diagonal; no es calidad FF cerrada.
  Pendiente: subir (1 tarjeta), playtest exacto (moras/salida,
  etiquetas sobre sprites, borde norte casa NO, detrás/delante
  Posada y copas, formas) y veredicto de Nero en móvil; no
  extender zonas aún.
- v131: alero de tejado 34->46px en base y primer plano (tiles.js,
  recorte fg 54px, cumbrera/chimenea desplazadas): detrás de la
  Posada los pies (máx. y=452) quedan 18px tras el alero (desde 434)
  y las piernas se tapan; delante de la puerta entero. Tinte de
  tejado por edificio y espuma curva/postes en la orilla del puerto
  (solo dibujo). Etiquetas destino ancladas a su poste/puerta
  (ui.js placeLabel anchored: solo pasos verticales junto al poste,
  si no cabe se omite ese frame en vez de caer sobre tejados lejos;
  reserva inferior 108px lejos del botón A; indicador de borde
  zodiaco.js reserva 112px). Azure (world.js azureSpot): si la
  estela queda lejos (>150px) o no caminable, alcanza a Nero; nunca
  justo delante en la dirección de marcha (bloqueaba pasos
  estrechos); anillo de reserva puntuado, no el primero. Auditoría
  v131: sintaxis OK, BFS Bosque 295/Puerto 253, rutas píxel 19/19 y
  20/20, 0 entidades mal, 0 pies sobre tejado/copa, pressA
  Bosque<->Puerto/Sol/Posada/moras OK, carteles anclados sin pisar
  sprite (omitidos si Nero está pegado a la salida norte), Azure
  puerta/estela lejos en suelo firme a 31px. Honesto: tejados aún
  rectangulares y repetidos, plaza rectángulo mordido; no FF
  cerrado. No extender zonas aún; pendiente veredicto Nero móvil.
- v132 (LOCAL, sin subir): indicador de borde (zodiaco.js
  edgeLabelSpot) prueba candidatos y exige fuera de tejado/copa/
  alero, sprites, HUD y zona A/B; si no cabe se omite («Bosque de
  Jade» ya no cae sobre la casa sureste junto al botón A; barrido
  vertical Jade 162 colocados/0 sucios). Vendedor de mapas a la
  calle norte de su casa (940,318), suelo firme sin alero (antes
  entero sobre el borde del tejado SE). Margen lateral de tejado
  28px en tileWalk (tiles.js, solo R/C: puerta y calle trasera
  intactas): borde este Posada (580/596,500) no pisables, subida
  x=612 libre, detrás y=452 y puerta (504,600) caminables. Azure
  (world.js azureFollow): camina hacia su hueco con paso por tiempo
  y colisión por ejes, sin saltos salvo zona/cinemática/>150px;
  hueco nunca delante (veto 240), penaliza quedar tras alero/copa y
  alejarse >64px. Formas Bosque solo dibujo (groundField/polish):
  deformación 20/11, transición 1.95, borde entre terrenos moteado,
  agua erosionada a arena en su casilla, orilla irregular, moteado
  amplio y piedras de orilla; rejilla/colisión intactas, agua sobre
  transitable 0 en preview. Auditoría v132: sintaxis 38 JS OK,
  carga 0 fallos, BFS 295/253, rutas píxel 19/19 y 20/20, 0
  entidades mal, barrido 4px 0 pies tejado/copa, pressA
  Bosque<->Puerto/Sol/Posada/moras OK, viaje rápido Puerto
  (180,120). Honesto: preview v132 el Bosque mejora en bordes/
  orillas pero estanques y caminos siguen en parte rectangulares y
  las filas de árboles rectas; no FF cerrado. Pendiente: subir (1
  tarjeta), playtest exacto del padre y veredicto Nero móvil. No
  extender zonas aún.
- v133 (LOCAL, sin subir): esquina SE Posada cerrada por rejilla, no
  por margen: la casilla de porche (fila 10 col. 11, único tejado sin
  fachada debajo en Puerto) dejaba los pies al sur con Nero entero
  sobre las tejas (solape sprite/tejado 1988px2 en (496-532,532),
  playtest v132); fachada extendida bajo ese tejado (fila 11 col. 11
  '.'->'H'), Mercader a la plaza este (632,556). Detrás (504,452) y
  puerta (504,600) intactas; solape máximo al este de la esquina SE o
  al sur de la fachada 152px2 (esquina del sprite), 0 pies/centro
  sobre tejado/copa en barrido 4px. Vuelta Bosque->Puerto: la salida
  (200,650) radio 76 no cubría el borde oeste pisables (x=64,
  y600-700 sin aviso, playtest v132); segundo punto de la misma
  salida en el borde (72,660), mismo destino/llegada (180,120) sin
  aviso inmediato, un solo cartel por dedup; puntos de aviso en el
  suroeste 749->1208, moras robando 0. Azure (world.js): objetivo
  desde la estela real de Nero (punto 36px detrás sobre su ruta,
  azureDesired) en vez de hueco al otro lado de casas/árboles donde
  quedaba atascada (v132: distMax 157 y salto/teletransporte 151
  corriendo al norte, incluso andando); paso .34+dist*.005 tope .85
  (Nero corre .30, anda .19) con subpasos y colisión por ejes, sin
  salto >150 (solo zona/cinemática), histéresis de lado y penaliza
  apelotonarse con vecinos; parado, hueco azureSpot con veto puerta.
  Simulación rutas BFS reales: distMax 36-37 en carrera norte/este,
  paso este Posada, puerta y Bosque; 0 no caminable, 0 delante salvo
  3 frames al girar, distMin Mercader 32-44 en su paso. Rótulo
  Vendedor de mapas (npcs.js): se omitía desde el este (Azure tapaba
  el ancla), desde el sur (ancla bajo HUD) y en vertical por otros
  vecinos; candidatos pegados a la cabeza enteros fuera de HUD/zona
  A-B sin pisar sprite/etiqueta, prefiriendo sin tejado/copa/alero.
  Al acercarse (<=~90px) se lee en apaisado y vertical desde
  norte/sur/este/oeste; a 122px lo sigue tapando el tope de 3
  vecinos (Carpintera más cerca) y a >150px no hay rótulo por diseño.
  Rejilla Bosque (tiles.js, intercambios conteos iguales): muesca
  borde sur, filas de árboles rotas NO/NE/fila 12, estanque oeste con
  lóbulo oeste y arena este, río al oeste en fila 6, quiebros de
  camino norte/este/sur; muescas norte/oeste descartadas (bolsillos
  aislados). BFS Bosque 295 y espejos 295 (mismos bolsillos que
  v132), Puerto 252 (fachada -1), rutas píxel Bosque 20/20, Puerto
  20/20, espejos 4/4, 0 entidades mal, pressA Bosque<->Puerto (ambos
  puntos), Sol ida/vuelta, Posada entra/sale, moras OK, sintaxis 38
  JS OK, carga 0 fallos en apaisado y vertical. Preview local mirada:
  cambios de rejilla reales pero sutiles, el Bosque sigue en parte
  rectangular/damero (caminos ortogonales, bordes rectos); no FF
  cerrado. Pendiente: subir (1 tarjeta), playtest exacto del padre y
  veredicto Nero móvil. No extender zonas aún.
- v134 (subida e857c3e, playtesteada): tejados Puerto — la
  causa raíz era la puerta (D) caminable: Nero se metía en el umbral
  de las 7 casas con el cuerpo sobre el borde sur del tejado (barrido
  2px con descuento de primer plano: solape descubierto >150px2 en
  1154 puntos, máx. 1920). D sólida en tiles.js + diagonales norte
  junto a tejado (esquinas SE oeste/sureste/Posada, 208-312px2):
  barrido v134 >150 en 0 puntos, máx. 144 (franja de cabeza junto a
  alero). Salida Posada restaurada en la puerta (500,540) tras el
  snap; aviso delante (504,584), detrás (504,452) y llegada (504,600)
  intactos. Azure (world.js): al girar 180 la estela quedaba delante
  y venía de frente tapando a Nero; ahora se aparta a un lateral con
  suelo firme, separación mínima 30px en marcha, empuje de vecinos a
  40px y salidas a 44px, disco blando en azureFollow (no cruza vecino
  ni a Nero; rodea si se atasca) y parado hueco legible a 40-58px,
  no justo al sur tapando ni entre Nero y vecino/salida. Simulación:
  solape <30px 0 en plaza/muelle/puerta salvo giro (8 frames, mín.
  24px) y muelle (4, mín. 25); distMinNPC 27-36 salvo Mendiga en la
  calle y312 (8px al rodearla, rezago máx. 125px); sin teletransporte
  (salto máx. 13,6). Rótulos: Forjador a (712,500) (a 57px del
  Mercader los rótulos se pisaban con el sprite del otro), más
  candidatos junto a la cabeza y obstáculos sprite más anchos
  (ui.js/npcs.js): Forjador 58/60, Mercader 45/45, Vendedor 38/38 en
  apaisado y vertical, tejado/HUD/A-B/borde 0 (ausencias a 110px al
  este del Forjador por tope de vecinos; 1 roce de sprite en vertical
  en cada uno). Glifos □: barra de capítulo ★/▶ (ritmo.js), Menú ◆
  (ui.js), menú rápido ●/◆/▲/★/▶ (movimiento.js), cursores de menú ▶
  (historia/cronicas/maps/zodiaco/cine), sigil/nav ★/▲/●/◆
  (index.html), ● Habilidad (app/zodiaco); toasts y batalla conservan
  emoji. Bosque: rejilla redibujada desde formas (caminos en S de
  ancho variable, estanque-mancha con orilla parcial, río
  serpenteante con orillas alternas y puente sur en L, masas de
  árboles con claros, manchas de suelo) + arte suelo con más
  deformación/esquinas redondas/moteado (solo Bosque); BFS un solo
  componente 284 (espejos 284), Puerto 246 (puertas sólidas), rutas
  píxel 20/20 y 20/20, espejos 4/4, 0 entidades mal, pressA
  Bosque<->Puerto (ambos puntos), Sol, Posada, moras OK, sintaxis 38
  JS OK, carga 0 fallos. Preview antes/después mirada: formas reales
  menos rectangulares, pero sigue sin ser FF cerrado (copas en bolas
  en filas de borde/este, río en pozas con marco de arena, manchas
  de tierra grandes, NE vacío). Pendiente: subir (1 tarjeta),
  playtest exacto y veredicto Nero móvil. No extender zonas aún.
- v135 (subida 61795d2, playtesteada): tofu restante fuera
  de la UI principal: ★ Nueva partida/▶ cinemática/◆ ranuras/luna ★
  (inicio.js), ● Sombra y ★ Luna en Menú/Estado/Habilidades
  (historia.js), iconos elementales geométricos ▲◆▶●▼◀★✓
  (expansion.js, se ven en Elementos/Bestiario/Habilidades/Grupo),
  ★ Cámara del Zodiaco en la barra de objetivo (zodiaco.js), ★ en
  la intro (movimiento.js) e inventario (index.html). Toasts,
  batalla, cinemática y objetos/equipo conservan emoji a propósito.
  Azure (world.js): causa raíz del rezago en Puerto reproducida en
  simulación (dist 467-589px sin recuperarse): perseguía el objetivo
  en línea recta con colisión por ejes y si nacía/quedaba al otro
  lado de una casa se quedaba oscilando contra el muro. Ahora, lejos
  (>56px) o atascada, sigue ruta BFS por rejilla fina de 24px
  (centros de 48px quedaban desconectados por los márgenes),
  evitando vecinos; disco de vecinos siempre activo (antes se
  apagaba a >90px y cruzaba a 8px); empuje de vecinos con giro si
  el punto recto cae sobre otro (pasaba a 3px del Huérfano);
  candidatos de hueco en anillo completo (nace a 44-52px, antes
  hasta 73 en la plaza). Simulación: plaza E-O máx. 124->80px y
  distMinNPC 8->26, calle tras Posada se recupera (final 51px) en
  vez de quedarse a 466, Bosque min 31/máx. 51-55 sin empeorar, sin
  teletransporte (salto máx. 14,2 en alcance). Acceso norte al
  Santuario: el paso ya era ancho (x352-640 en y168, aviso desde
  y220, ruta píxel desde llegada/centro/oeste OK) pero la tierra se
  acababa en la fila 3 y seguía hierba/piedra entre copas: camino
  de tierra clara de 3 casillas filas 1-4 cols.8-10 + fila 0 col.9,
  poste con flecha norte y piedras del sendero (tiles.js, solo
  transitable->transitable). Bosque arte: copas satélite y masa de
  sombra de arboleda, troncos al sur, orilla de arena sin marco
  uniforme y más erosionada, tierra menos invasiva (bias -.03),
  manchas/sendero de piedra en el NE con piedras erguidas y
  resplandor en el cristal, bandas de tierra estrechadas. Preview
  antes/después mirada (v135-preview.png): camino norte claro y
  masas menos en bolas, pero sigue sin ser FF cerrado (paleta
  verdosa, bandas de tierra, estanque en parte rectangular, filas
  en los bordes). Mercader/Mira: el aviso decía Mercader rebelde y
  el diálogo «Mira» (talk[0] de ui.js); ahora Mercader rebelde, y
  el Forjador ya no se presenta como Borin. Auditoría v135:
  sintaxis 38 JS OK, carga 0 fallos apaisado/vertical, BFS Bosque/
  espejos 284 y Puerto 246 un componente, rutas píxel 20/20 y
  20/20, espejos 4/4, 0 entidades mal, barrido tejado Puerto >150
  en 0 (máx. 144), pressA Bosque<->Puerto ambos puntos oeste, Sol
  ida/vuelta, Posada entra/sale, moras, Santuario (466,168) y
  desde llegada (466,215), viaje rápido Puerto (180,120), rótulos
  Forjador 58/60, Mercader 45/45, Vendedor 38/38. Pendiente: subir
  (1 tarjeta), playtest exacto y veredicto Nero móvil. No extender
  zonas aún.
- v136 (subida 0a8edab, playtesteada apaisado): puente norte del
  Bosque cortado por el rectángulo de agua (playtest v135): banda
  caminable este-oeste sobre los tablones de solo 28px (y244-271)
  porque el agua al norte (fila 4 cols.14-15) y al sur (fila 6
  cols.15-16) cerraba los bordes; esas 4 casillas pasan a tablón
  escalonado (tiles.js rejilla FOREST) y la banda sobre el puente
  (x672-864) pasa a 72px (y200-271), cruce a pie simulado en
  y220/236/248/264, agua fuera del puente sigue bloqueando (19
  casillas, 0 centros caminables). Bosque arte solo dibujo/rejilla
  visual: deformación 32/17, esquinas 1.62, borde moteado .34,
  orilla de arena casi sin marco y más erosionada, moteado amplio
  .80+.42, copas con tamaño/centro más variados y 3 puffs satélite
  menores, filas de copas rotas con pinos (T->N, misma colisión) y
  bandas de tierra estrechadas con manchas; preview antes/después
  mirada (v136-preview.png): bordes más ondulados y puente claro,
  pero sigue sin ser FF cerrado (bandas de tierra aún rectas,
  filas de copas en bordes, estanque oeste aún en parte
  rectangular; la forma en cruz del estanque de la primera preview
  era peor y se revirtió en local). Azure (world.js): paso de
  alcance .38+dist*.007 (tope .90), hueco penaliza más vecinos
  (42px) y quedar entre Nero y una puerta/salida, objetivo empujado
  a 52px de salidas (puerta Posada); simulación sin teletransporte
  (salto máx. 14,4): plaza máx. 82/58, carrera norte+este máx. 36,
  solape<30 0 en rutas de plaza, distMinNPC 27-33, calle oeste y
  Recolectora->puerta sin bloquear (solape<30 en 7 frames al
  llegar a la puerta). Joystick (zodiaco.js): 4 direcciones de
  verdad (antes 8: la diagonal se atascaba donde la flecha pura
  movía) y destino táctil a eje dominante; la cruceta quedaba bajo
  el joystick (el botón ▼ caía entero dentro del círculo y no
  recibía el toque): cruceta desplazada a left:164px. En local
  tryMove abajo en Puerto: 2800 puntos, abajo OK 2800, diagonal
  atascada 0. Auditoría v136: sintaxis 38 JS OK, carga 0 fallos
  apaisado/vertical, BFS Bosque/espejos 288 y Puerto 246 un
  componente, rutas píxel 20/20 y 20/20, espejos 4/4, 0 entidades
  mal, barrido tejado Puerto >150 en 0 (máx. 144), pressA
  Bosque<->Puerto ambos puntos oeste, Sol ida/vuelta, Posada
  entra/sale, moras, Santuario, rótulos Forjador 58/60, Mercader
  45/45, Vendedor 38/38. Playtest v136: puente norte cruzado por
  borde norte/centro/borde sur sin atasco, agua junto al puente
  bloquea, vuelta oeste OK, cruceta ▼ mueve, Posada entra/sale,
  sin tofu. Fallos v136: Bosque sigue rectangular/damero (bandas
  rectas, estanques esquinas 90°, filas de copas en bordes,
  plataformas rectangulares); joystick hacia abajo no respondió
  con ratón en apaisado (3 arrastres, sin probar toque real);
  Azure a veces entre Nero y la puerta de la Posada al aproximarse
  y solapes Azure/Nero. Sin vertical móvil. Confirmado por Nero:
  pendiente. No extender zonas aún.
- v137 (subida 49bdcd1, playtesteada apaisado): Bosque arte, causa raíz
  medida antes de retocar: el argmax bilineal de los 4 centros
  vecinos da fronteras rectas entre centros (595 adyacencias
  distintas de 48px en la rejilla 28x16) y la guarda de agua
  recortaba a la casilla (esquinas 90°), así que deformación y
  dither solo ondulaban rectas; copas centradas en casilla
  (filas de borde de 27 y 25 árboles). Ahora la clasificación del
  Bosque es un campo de discos (tiles.js, solo dibujo): cada
  casilla aporta un disco con centro desplazado (±12px, agua/
  puente ±7) y radio por terreno x0.90-1.14, muestreado en
  coordenadas deformadas x1.25 (agua x0.35) con ruido continuo
  por terreno en el score, en bloques de 2px; el agua es mancha
  por umbral de distancia con extensión fuera de sus casillas
  limitada a 5-11px con ruido de orilla (preview: 7376px de agua
  fuera de casilla de agua de 50552, 0 tierra en casilla de agua)
  y orilla de arena estrecha; copas centro ±13/±9, tamaño 38-61,
  4 satélites solapando límites de casilla, tinte más variado y
  masa de copas entre árboles de borde norte/sur. Preview
  antes/después mirada (v137-preview.png): estanque y río como
  manchas redondeadas sin esquinas 90°, caminos ondulados, copas
  en masas; honesto, NO FF cerrado (banda de tierra norte ancha
  con lados aún rectos, parches marrones algo bloques, puentes
  rectangulares de tablón, filas de borde aún legibles como
  fila). Rejilla/colisión/NPC/cofres/eventos/salidas intactos;
  Puerto sin cambios de suelo. Joystick (zodiaco.js): la
  matemática de abajo era correcta ([0,1]); el fallo era de
  entrega de eventos, move/up solo en el círculo y hacia abajo el
  arrastre sale del elemento enseguida (centro a 84px del borde
  inferior): ahora move/up/cancel en window (ratón y toque),
  captura protegida y lostpointercapture limpia. Auditoría:
  handler simulado abajo/arriba/izquierda/derecha ratón y abajo
  toque saliendo del círculo, vector e input correctos y
  pointerup en window limpia. Azure (world.js): el corredor
  Nero->puerta/salida solo se vetaba parado (azureSpot, ahora
  veto casi duro -420 y corredor 34px/140px); en marcha el
  objetivo de estela podía caer en el corredor al aproximarse a
  la puerta, ahora se aparta a un lateral firme si Nero se dirige
  a esa salida (alejándose, seguir detrás no bloquea). Simulación:
  aproximaciones a la puerta Posada desde este/oeste/plaza norte
  corredor=0 y solape<30=0, Recolectora->puerta corredor=0
  (solape<30 7 frames como v136), rutas viejas con mismo
  rezago/solape que v136, sin teletransporte (salto máx. 14,4).
  Auditoría v137: sintaxis 38 JS OK, carga 0 fallos apaisado/
  vertical, BFS Bosque/espejos 288 y Puerto 246 un componente,
  rutas píxel 20/20 y 20/20, espejos 4/4, 0 entidades mal,
  pressA Bosque<->Puerto ambos sentidos, Sol ida/vuelta, Posada
  entra/sale, moras, Santuario, puente norte banda 72px y cruce
  y220/236/248/264, agua 19 casillas 0 centros caminables,
  joystick 4 direcciones. Playtest v137 (apaisado, ?v=137 sirvió
  v136 en la primera carga y v137 tras recargas anticaché):
  joystick ratón abajo saliendo del círculo OK y 4 direcciones;
  puerta Posada desde este/oeste/plaza norte OK (bloqueó el
  Mercader, no Azure); Bosque<->Puerto y puente norte OK, agua
  bloquea. Fallos v137: Bosque sigue rectangular/damero en el
  suelo servido (manchas verde azulado/marrón con costuras rectas,
  banda norte recta, filas de copas, puentes rectángulos, río como
  estanques segmentados); solapes Azure/Nero y Nero/Recolectora
  bloqueando el paso oeste de la Posada, Nero/Mercader/Huérfano.
  Sin toque real ni vertical. Confirmado por Nero: pendiente.
- v138 (subida 99c7f9d, playtesteada apaisado): Bosque suelo, causa
  raíz medida a escala viewport apaisado (1041x520, preview
  réplica fiel mirada): NO costura de textura (continua) ni
  rectas largas (294px de frontera en tramos rectos >=72px); es
  geometría de parches de la rejilla + contraste de paleta
  (hierba verde azulada (17,61,64) contra suelo/tierra marrón
  (40,34,27)/(65,55,36), arena pálida (159,131,94) enmarcando
  estanques, banda norte de tierra de 144px, puente plataforma
  2x3, agua sin ruido en su score). Cambios solo dibujo salvo 4
  casillas tierra->hierba/suelo en la banda norte (transitable->
  transitable, colisión/BFS idénticos: Bosque/espejos 288,
  Puerto 246, celdas píxel idénticas a v137): base unificada
  (suelo/piedra/ceniza teñidos hacia la hierba, tierra menos
  naranja, arena húmeda oscura), discos tierra/suelo menores
  (26) y hierba mayor (39), centros ±15, ruido de score mayor,
  agua con ruido de orilla (amp. 18) y arena estrecha, puente
  como mancha redondeada (tablón a <=32px del centro, esquinas
  con agua/arena, pies siempre sobre tablón), sin contorno de
  parche, copas ±17/±13 de 34-64px y 5 satélites. Preview
  v138-preview.png mirada (antes/después + crops viewport):
  base unificada, senderos estrechos/ondulados, estanques sin
  marco pálido, tramos rectos >=72px 294->105; honesto, NO FF
  cerrado (puentes aún plataforma, filas de copas norte/sur,
  río segmentado por puentes, parches de tierra al este).
  Azure (world.js): estela 36->44px, separación en marcha 38/
  objetivo 42, hueco parado 44-62 con veto casi duro a <34,
  disco anti-solape 24->30, empuje de vecinos 44. Simulación:
  solape<30 en rutas 19->2 frames (solo giro 180 calle norte,
  mín. 29), puerta Posada este/oeste/plaza corredor=0 solape=0,
  Recolectora->puerta solape=0; rezago algo mayor (máx. 78-125
  en plaza). Recolectora de moras (300,512)->(232,512): deja
  libre el carril este del paso oeste de la Posada. Auditoría
  v138: sintaxis 38 JS OK, carga 0 fallos apaisado/vertical,
  BFS Bosque/espejos 288 Puerto 246, rutas píxel 20/20 y 20/20,
  espejos 4/4, 0 entidades mal, pressA Bosque<->Puerto ambos,
  Sol ida/vuelta, Posada entra/sale, moras, Santuario, puente
  norte banda 72px, agua 19 casillas 0 centros caminables,
  joystick 4 direcciones, tryMove diagonal atascada 0.
  Archivos (5): tiles.js, world.js, index.html, sw.js,
  CONTEXTO-IA.md. Pendiente: subir (1 tarjeta), playtest exacto
  (Bosque a viewport, Azure solapes, paso oeste Posada) y
  veredicto Nero móvil. No extender zonas aún.
- v139 (LOCAL, pendiente subida/playtest): agua nunca sobre
  casilla transitable. Causa raíz medida con la clasificación real
  de groundField instrumentada: en v138 el Bosque dibujaba 4564px
  de agua sobre casilla transitable (208 en puente '=', 964 en
  arena 'd', 2468 en hierba, 520 en tierra, 284 en suelo, 120 en
  piedra; 37 casillas, p. ej. 13,10 arena 512px, 16,12 puente
  76px, 15,11 puente hacia Jade 36px) por la extensión de agua
  4-7px fuera de su casilla (distOut) y las esquinas del puente
  con top=water; Puerto ya daba 0 (guarda v127). Ahora el agua
  solo se dibuja dentro de su casilla '~' sólida, con inset
  ondulado y orilla moteada de arena con dientes dentro, llegando
  casi al tablón junto a puentes sin pisarlo; esquinas de puente
  a arena/tierra, tablón solo en '=' (antes derramaba 10644px
  sobre hierba/tierra vecinas), guardas finales visual=colisión
  en el campo de discos y espuma de Puerto solo sobre '~'.
  Medido después: Bosque agua sobre transitable 4564->0px (en
  '=' 208->0, tablón fuera de '=' 10644->0), Puerto 0->0;
  espejos heredan el lienzo volteado. Secundario suelo: más
  ruido/warp/dither, discos hierba 42/tierra 24, arena musgosa y
  tierra menos naranja. Preview preview-v139.png mirada
  (apaisado): puente norte continuo sin agua entre tramos, pero
  honesto, NO FF cerrado: estanque/río aún bloques rectangulares,
  puentes plataforma, parches de tierra marrones y filas de
  copas. Solo dibujo: rejilla/colisión/BFS/rutas idénticos a
  v138 (auditoría v139 = v138 salvo versión y líneas de agua;
  sintaxis 38 JS OK, carga 0 apaisado/vertical, BFS 288/246,
  rutas 20/20 y 20/20, espejos 4/4, 0 entidades mal, pressA
  Bosque<->Puerto/Sol/Posada/moras/Santuario, puente norte 72px,
  agua bloquea, joystick 4 direcciones). Archivos (4): tiles.js,
  index.html, sw.js, CONTEXTO-IA.md. Pendiente: subir (1
  tarjeta, agente principal), playtest exacto (puente norte,
  lóbulo Jade, Azure junto a puente) y veredicto Nero móvil.
  No extender zonas aún.
- v140 (subida f947705 y playtesteada, fallos abajo en v141): agua en mancha y puente
  como puente en el Bosque (solo dibujo salvo margen de pies).
  Causa raíz v139: el agua llenaba su casilla '~' casi cuadrada
  (inset 0-6px) y el tablón era plataforma de 2 casillas sobre
  arena. Ahora: agua con radio 44, jitter de centro ±4, umbral
  9+5·shore, inset interior ondulado 3-12px, ruido 20 y orilla
  interior moteada arena/tierra vecina dentro de '~' (nunca sobre
  casilla transitable ordinaria: medido 0px, guarda v139 intacta);
  tablón erosionado de la región '=' (inset 14 ondulado, ~68-72px
  en el par, esquinas redondeadas) con agua lateral dentro de '='
  tras barandilla inset en polish (hueco en entradas) y lenguas de
  tablón hasta el borde donde el vecino es tierra transitable;
  tierra radio 19 y tinte hacia la hierba. tileWalk: en '=' los
  pies que pisan '=' guardan 14px de cualquier '~' vecina (también
  muelle de Puerto: centros caminables x888-936 a y660; solo pies
  dentro de '=', si no el agua diagonal NO de Jade movía la salida
  (720,545) al recolocar). Fila 7 de FOREST verificada: mide 28
  caracteres, no 27 (todas las filas 28, col.27='T' no caminable);
  sin corrección. Medido (preview local mirada + auditoría):
  tramos rectos de frontera ≥72px 384->0, agua total Bosque
  37568->38272px (en '~' ~31156, lateral en '=' 7032, ordinaria
  0, tablón fuera de '=' 0), tablón 22393->16659px, tierra
  116965->93761px; pies en ruta puente norte y264: tablón 96/292,
  agua 0 (y248: 56 tablón, 36 agua en la franja norte); Jade x744:
  78/148 tablón, 18 agua en entradas; banda puente norte 72px y
  cruces iguales. Auditoría v140: sintaxis 38 JS OK, carga 0
  apaisado/vertical, BFS Bosque/espejos 288 Puerto 246, rutas
  píxel 20/20 y 20/20 (celdas 32105->31782 y 26558->26134 por el
  margen, esperado), espejos 4/4, 0 entidades mal, pressA
  Bosque<->Puerto/Sol/Posada/moras/Santuario, joystick 4
  direcciones; Azure sin no-caminables (muelle delante 2->7 y
  tryMove diagonalSinBajar 0->1 en Puerto por el margen del
  muelle, a vigilar en playtest). Honesto, NO FF cerrado: preview
  mirada con estanque en lóbulos y agua/barandilla en puentes,
  pero tablón norte aún plataforma, orilla de arena aún en
  parches tostados y filas de copas. Archivos (4): tiles.js,
  index.html, sw.js, CONTEXTO-IA.md. Pendiente: subir (1 tarjeta,
  agente principal), playtest exacto (puente norte/Jade con Azure,
  muelle Puerto, borde este fila 7) y veredicto Nero móvil. No
  extender zonas aún.

- v141 (subida 787e7fe y playtesteada): pies en agua del puente
  norte y muelle sur de Puerto bloqueado (playtest v140). Causa
  medida: el tablón se erosiona 14px de toda la región '=' pero
  tileWalk solo guardaba 14px del agua '~' real, así que junto a
  la arena sur los pies bajaban sobre la franja lateral dibujada
  como agua, y con el centro fuera de '=' el margen ni se
  aplicaba. Ahora la franja lateral solo es agua junto a agua real
  (distWa<13; junto a tierra es orilla), la barandilla solo va en
  el lado con vecino '~' y el margen se aplica si cualquier
  esquina de los pies pisa '=' (salida Jade 720,545 intacta).
  Tablón entero hasta la orilla probado en preview y descartado
  (plataforma sobre hierba). Kappa al carril este del muelle
  (936,600, prompt desde el carril oeste) y Azure, si al girar 180
  en un paso estrecho sin lateral firme queda delante, se adelanta
  84px en la dirección de Nero hasta el ensanche en vez de
  bloquear el carril. Auditoría v141: sintaxis 38 JS OK, carga 0
  apaisado/vertical, BFS 288/246, rutas 20/20 y 20/20, 0 entidades
  mal, barrido Bosque 31715 puntos caminables con 0 esquinas de
  pie sobre agua clasificada, agua lateral en '=' 7032->3212px y
  ordinaria 0, Azure muelle sur ida+giro delante 7->1 sin solape
  ni no-caminables, preview mirada (tramos rectos >=72px: 0).
  Honesto: Bosque sigue sin ser FF cerrado (estanques en bloques,
  puente de forma rara); esto cierra pies/muelle, no el arte.
  Archivos (5): tiles.js, world.js, index.html, sw.js,
  CONTEXTO-IA.md. Playtest v141 (apaisado): puente norte borde
  sur O->E y E->O sin pies en agua ni atasco, muelle sur hasta el
  extremo y vuelta sin que Azure bloquee, Bosque<->Puerto OK.
  Fallo que queda (v142): Bosque rectangular/damero (estanques/
  río bloques azules, puentes en T cortados por rectángulos de
  agua, sin barandilla con postes visible en el tramo sur del
  puente norte).

- v142 (LOCAL, pendiente subida/playtest): geometría visual del
  Bosque, solo dibujo (rejilla/colisión/entidades/salidas
  intactos, Puerto sin cambios). Causa medida en preview a
  viewport: el agua era mancha por casilla (disco wscore + inset
  en cada '~'), con rombos de tierra entre casillas vecinas
  (huecos interiores dist>14: 1072px) y cada casilla leída como
  bloque azul. Ahora el agua es la región '~' entera: la orilla
  solo retrocede dentro de '~' (inset ondulado 2-10px, mitad
  junto a puente, hasta 14 junto a esquinas de rejilla para
  redondearlas), nunca sobre transitable ordinaria (0px, guarda
  intacta); espuma por cercanía a la orilla, no por disco; banda
  de arena exterior más estrecha y orilla interior casi toda
  arena musgosa. Puente: tablón erosionado 8px (antes 14) y
  barandilla visible en todos los lados sin vecino '=' (sombra,
  travesano claro, postes con capitel; hueco solo en la lengua
  de entrada, extremos recortados en esquina y empalmados donde
  continúa). El puente norte no tiene vecino '~' salvo al sur de
  la fila 6 col.16: por eso en v141 no se veía barandilla en su
  tramo sur. Lenguas solo en entradas reales (vecino 'pm' con
  opuesto de ruta, o tierra con '~' vecina y opuesto '='/'~'):
  fuera las lenguas a hierba de filas 4/6 que hacían la T. Agua
  lateral en '=' solo junto a agua real con borde exterior
  ondulado; barrido de pies 31715 puntos, 0 sobre agua. Tierra
  radio 17 y tintes tierra/suelo/arena/agua hacia la hierba
  (fotograma 1 de agua con el mismo tinte, solo Bosque).
  Auditoría v142: sintaxis 38 JS OK, carga 0 apaisado/vertical,
  BFS 288/246, rutas 20/20 y 20/20, espejos 288, 0 entidades
  mal, pressA y joystick OK; huecos interiores '~' 1072->0,
  frontera de agua en tramos rectos >=48px 212->0 (preview) y
  >=36px 0 en clasificación real, agua total Bosque
  34452->32828px (lateral '=' 3212->2048, ordinaria 0, tablón
  fuera de '=' 0). Honesto, NO FF cerrado: preview mirada sin
  rombos ni bloques por casilla y puentes con barandilla en
  ambos lados, pero el contorno del estanque sigue la unión de
  casillas (forma en cruz con marco de orilla marrón), el tramo
  norte del puente sigue desplazado con cintura estrecha (la
  rejilla zigzaguea: fila 4 cols.14-15, filas 5-6 cols.15-16) y
  quedan parches oliva de tierra/suelo y filas de copas; eso ya
  es geometría de rejilla, no pintor. Archivos (4): tiles.js,
  index.html, sw.js, CONTEXTO-IA.md. Pendiente: subir (1
  tarjeta), playtest exacto (puente norte con barandilla en
  tramo sur y cruce O->E/E->O sin pies en agua, estanque oeste,
  Jade/sur, Bosque<->Puerto) y veredicto Nero móvil. Enlace tras
  subir: https://gabs1122.github.io/Nemesis-rpg/?v=142

- v143 (LOCAL, pendiente subida/playtest): recomposicion de la
  rejilla del Bosque de Ceniza (playtest v142: contorno ortogonal en
  cruz, plataformas de tablon, filas de copas; geometria, no pintor)
  + aviso de salida al llegar. Rio que serpentea de norte a sur
  (entra fila 0 cols.16-17, sale fila 15 cols.14-15, meandro fila a
  fila) y fluye bajo los dos puentes: el norte (filas 5-6 cols.15-16)
  ya no es plataforma sobre tierra ni zigzaguea con cintura, agua a
  ambos lados y barandilla continua norte/sur con hueco solo en las
  lenguas de entrada este/oeste; el sur/Jade (filas 11-12 cols.14-15)
  se pisa desde el norte por la orilla de tierra (fila 10 col.13 ->
  entrada fila 11 col.13) y se cruza este-oeste en ambos sentidos.
  Estanque oeste en rinon diagonal (masa norte al oeste, cola al
  sureste, orilla de hierba parcial), arboledas en masas irregulares
  sin filas, senderos que curvan y se rompen con suelo/flores.
  Salidas Pueblo/Ruinas/Jade/Santuario y pantallas espejo, altar,
  cristal secreto NE, cofres, moras y jefes Arana/Boitata/Tanuki/
  Ouroboros en suelo firme; la salida de Jade se recoloca sola al
  centro del tablon (696,552) por el margen de pies. Puerto sin
  tocar. Aviso: al llegar (viaje o Continuar) la salida junto a la
  que aterrizas (<=64px) no avisa ni viaja con A hasta alejarse mas
  alla de su radio+24 y volver a acercarse (controles.js); la puerta
  de la Posada no se suprime (llegada a 80px, radio 95). Preview
  local a viewport mirada e iterada 7 veces (preview-v143.png/
  -viewport/-sur): rio con puentes sobre agua y estanque sin cruz,
  pero honesto, NO FF cerrado: halo marron de orilla en el estanque,
  copas en bola y fila de borde, tablones cuadrados 2x2 y suelo en
  discos. Auditoria v143 (audit-v143.js/.out.txt): sintaxis 38 JS
  OK, carga 0 apaisado/vertical, BFS Bosque/espejos 275 (mas agua/
  arboles que v142: 288) Puerto 246, rutas pixel 20/20 y 20/20,
  espejos 4/4, 0 entidades mal, pressA Bosque<->Puerto/Sol/Posada/
  moras/Santuario, aviso llegada suprimido y rearmado al volver,
  puente sur cruzado O->E y E->O (y552/576/600) y entrada norte
  pisada, banda puente norte 60px (y258-317), barrido Bosque 30714
  puntos con 0 esquinas de pie sobre agua, agua total 64488 con
  ordinaria 0 y lateral en '=' 1908, huecos interiores 0, frontera
  de agua en tramos rectos >=36px: 0, joystick 4 direcciones.
  Archivos (5): tiles.js, controles.js, index.html, sw.js,
  CONTEXTO-IA.md. Pendiente: subir (1 tarjeta, agente principal),
  playtest exacto (llegada al Bosque sin aviso inmediato y viaje al
  volver a acercarse, puente norte con barandilla sur y cruce sin
  pies en agua, puente sur desde el norte y ambos sentidos,
  estanque oeste, salidas Pueblo/Ruinas/Jade/Santuario y espejos) y
  veredicto de Nero en el movil. Enlace tras subir:
  https://gabs1122.github.io/Nemesis-rpg/?v=143

- v144 (LOCAL, pendiente subida/playtest): avisos de salida que no
  salían (playtest v143: Jade/Ruinas sin aviso, Posada sin completar).
  Causa medida: el radio de salidas en mapas de tiles era 46px,
  menor que una casilla (48px); aviso a d<46 y nada a d=46, así que
  de pie en la casilla contigua al cartel de Jade (696,552) o Ruinas
  (1200,642) no había aviso. Ahora 60px en salidas tile y Posada
  68px solo por delante (delante caminable a 40-60px de la puerta
  500,540; con 46 no avisaba al llegar a 504,600). La puerta de la
  Posada queda exenta de la supresión de aviso al llegar de v143
  (reentrar con A al salir es lo normal); la llegada Ruinas->Bosque
  (1140,655, a 61px de la salida) sigue sin aviso inmediato y se
  rearma al alejarse y volver. Sin robo de A: los 14 NPC de Puerto
  y el cofre siguen mandando en su posición (auditoría v144).
  Visual Bosque, solo dibujo: orilla del agua más ondulada (inset
  0-14px + esquinas 11/44, antes 2-10 + 7/30: la orilla seguía las
  rectas de casilla y el estanque se leía en T), halo de arena más
  estrecho y oscuro de tierra húmeda (tinte .16/.30/.34), borde de
  tablón ondulado. Preview preview-v144 mirada e iterada 2 veces:
  agua menos en T y halo marrón fuera; honesto NO FF cerrado:
  tablón 2x2 cuadrado con barandilla rectangular, copas en bola en
  filas, hierba en discos. Auditoría v144: sintaxis 38 JS OK,
  carga 0 ambos viewports, BFS 275/246, rutas 20/20 y 20/20,
  espejos 4/4, 0 entidades mal, prompts Jade/Ruinas/espejos/Posada/
  Aldea a 48px, pressA Jade y Ruinas ida y vuelta, Posada entrar
  desde la llegada y salir con aviso de reentrada, barrido 30714
  puntos 0 pies en agua, agua ordinaria 0, huecos interiores 2,
  frontera agua recta >=36px: 0. Archivos (5): tiles.js,
  controles.js, index.html, sw.js, CONTEXTO-IA.md. Pendiente: subir
  (1 tarjeta), playtest exacto (avisos Jade/Ruinas a una casilla,
  Posada entrar/salir, llegada Ruinas sin aviso, puentes, estanque,
  Bosque<->Puerto) y veredicto de Nero en el móvil. Enlace tras
  subir: https://gabs1122.github.io/Nemesis-rpg/?v=144
