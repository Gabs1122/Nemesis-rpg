# NÉMESIS

RPG de fantasía oscura para Android, en español, creado como PWA: se juega en
el navegador y se puede instalar en la pantalla de inicio sin pasar por una
tienda. Sin build: HTML, CSS y JavaScript planos.

**Jugar:** https://gabs1122.github.io/Nemesis-rpg/

Eres **Nero**, guerrero sombrío y Segador de Almas: humano con katana
espiritual, manifestación kitsune y verdadera naturaleza nekomata de dos
colas con guadaña — katana y guadaña son la misma arma ancestral. Te acompaña
**Azure**, una loba espiritual con voluntad propia que decide sola si cura o
ataca. Tu don es **Gula**: devorar criaturas, absorber sus habilidades con su
elemento… y los 7 fragmentos de Chronos que guardan los jefes de Aethelia,
antes de que El Vacío, Rey del Último Instante, detenga el mundo para siempre.

## Qué incluye hoy (2026-12-24, caché v42)

- **Historia completa**: arco principal de 18 misiones en actos por todo
  Aethelia — los 7 fragmentos de Chronos (Luna, Eco, Umbral, Instante,
  Origen, Destino, Nexo), cada uno con una capacidad real, el arco de Azure
  y el jefe final, El Vacío — más 14 misiones secundarias (cacerías,
  entregas, exploración, minijefes). Diario con principales, secundarias,
  jefes y tabla de elementos; objetivo con nivel recomendado en pantalla.
- **17 zonas conectadas**: las 10 clásicas más Bosque de Jade, Lago de la
  Luna, Puerto del Sol, Tierras Áridas, Cordillera Ancestral, Reino de las
  Sombras y Santuario Ancestral. Mapa de Aethelia con nivel recomendado por
  zona y viaje rápido solo a lugares visitados.
- **Bestiario de 400 entradas**: 200 especies (50 clásicas y 150 nuevas con
  sprite propio de mitologías de todo el mundo: Asia, Egipto, Mesoamérica,
  India, África, Persia, Mesopotamia, Arabia, Filipinas, Oceanía, Ártico,
  América, Caribe, Brasil y bestiarios medievales) más su linaje elemental
  con tinte. Encuentros repartidos por bioma y nivel, con raros ★ de mejor
  botín.
- **57 jefes**: 14 principales (12 con sprite original creado desde la
  historia — Custodio del Instante, Tejedora del Destino, Devorador del
  Nexo, General del Vacío… — más Fenrir e hidra), 24 minijefes de las
  mejores criaturas mitológicas (Tiamat, Azi Dahaka, Quetzalcóatl, Pele,
  Kanaloa, Amarok…), 6 ocultos originales con condición secreta y pista en
  el diario (Chronos Roto, Azure Primigenia, Nero Sellado, Núcleo Ancestral,
  Gula Primordial y uno más que solo aparece cuando el final vuelve al
  principio) y 1 jefe final original, El Vacío. Patrones propios
  (furia, regeneración, escudo, estallido de grupo, ciclo elemental),
  recompensa única la primera vez y rejugables después.
- **Grupo jugable**: 7 permanentes — Nero, Azure (autónoma) y un compañero
  elegible entre Yuna, sacerdotisa kitsune sanadora; Rurik, guerrero muro de
  la mina; Noa, exploradora del desierto; Selene, arquera lunar del Lago de
  la Luna; y Kael, lancero de tormenta de la Cordillera Ancestral — más
  **12 compañeros temporales** que se unen en tramos concretos de la historia
  y se marchan al avanzar. Cada uno con nivel, EXP, vínculo, elemento y
  habilidades. Caja de grupo estilo FF6 con PV/PM/ATB en combate.
- **Armas definitivas del Zodiaco**: Guadaña del Zodiaco, Garras de Luna
  Primigenia, Báculo de Virgo, Martillo de Tauro, Filos de Géminis, Arco de
  Sagitario y Lanza de Acuario, con efecto real en combate y gestión en
  Equipo.
- **Habilidades de Gula con nombre propio**: cada criatura enseña una
  habilidad evocadora según su elemento y efecto —«Aullido y hambre de
  Fenrir», «Aguja venenosa de Mantícora», «Eco de Behemoth de tormenta»…—,
  sin repetir plantilla y sin duplicados. Las aprendidas antes se renombran
  solas conservando elemento y efecto.
- **Elementos y afinidades**: fuego, hielo, rayo, tierra, agua, viento,
  luz/luna y sombra/vacío, con ventajas ×1,5 y resistencias ×0,6 anunciadas
  en el registro («¡Es muy eficaz!»). Gula aprende la habilidad con su
  elemento y su efecto (veneno, fuego, hielo, drenaje, luna).
- **Progresión hasta nivel 99**: curva de EXP clara, atributos con puntos,
  habilidades de Nero por nivel, katana por tiers con el herrero, armaduras
  comprables y dificultad escalonada por acto sin muros de farmeo.
- **UI JRPG clásica de diseño original**: ventanas azules degradadas con
  doble borde claro, cursor ☞, combate con enemigos a un lado y grupo al
  otro, cajas PV/PM/ATB, ventana de comandos y menú con grupo a la izquierda
  y opciones a la derecha, legible en móvil vertical. Solo convenciones
  genéricas del género, sin assets ni arte de terceros.
  Sprites de batalla grandes, nítidos (pixel-perfect), sin deformar, con
  sombra de suelo y respiración sutil; jefes aún más grandes.
- **Pueblo vivo**: tienda, herrero, posada y NPC del Clan de las Sombras.
- **Guardado local** con exportar/importar partida por código en Ajustes,
  vibración opcional e icono instalable. **Offline** con service worker.

## Controles

- **Joystick analógico** abajo a la izquierda: 8 direcciones con velocidad
  según cuánto lo empujes. También cruceta, flechas/WASD o mantener el dedo
  sobre el mapa; un toque corto marca destino. Colisiones más permisivas,
  con deslizamiento por los bordes, e indicadores hacia salidas y objetivos
  fuera de vista.
- **Botón A**: interactuar. Solo al pulsarlo hablas con NPC, viajas por una
  salida, abres cofres, recoges moras, usas el altar o desafías a un jefe en
  su marca dorada. Cuando haya algo cerca, el botón A se ilumina.
- **Botón B**: cierra diálogos y paneles; mantenido en el mapa, corres.
- En teclado: E/Enter interactúa, B/Escape cancela y corre.
- ☰ Menú: Objetos, Habilidades, Equipo, Estado, Misiones, Grupo, Jefes,
  Almas (bestiario), Mapa, Elementos, Ajustes y Guardar.
- En combate: Atacar, Habilidad (Gula y las aprendidas, con su elemento),
  Objeto o Huir (no de jefes). Azure y tu compañero actúan por su cuenta.

## Instalar en Android

1. Abre https://gabs1122.github.io/Nemesis-rpg/ en Chrome.
2. Menú de Chrome → «Añadir a pantalla de inicio» o «Instalar aplicación».
3. Tras una actualización, cierra el juego del todo y vuelve a abrirlo para
   que la caché offline coja la versión nueva.

## Estado

Juego en desarrollo activo, hecho desde el teléfono: ChatGPT puso la visión
y la biblia narrativa, Gemini y la generación de imágenes el arte, Claude
escribió el código base por capas y Snow continúa el desarrollo. El primer
arco de Chronos está completo y jugable de principio a fin; quedan, entre
otras cosas, los dibujos definitivos de NPC, más interiores y dos hojas de
sprites pendientes (griega y nórdica/celta/eslava).

El contexto compartido para quien trabaje en el juego —humano o IA— está en
[CONTEXTO-IA.md](CONTEXTO-IA.md).

## Privacidad

La partida se guarda solo en tu dispositivo (`localStorage`). Borrar los
datos del sitio puede borrarla: exporta tu código de partida en Ajustes si
quieres conservarla. No introduzcas datos personales.

## Estado actual para otras IAs (2026-12-24, caché v42)

Lee también `CONTEXTO-IA.md`: es la memoria compartida completa (historia,
sistemas, arquitectura por capas, secretos y pendientes). Resumen de lo último:

- **Reglas del creador**: todo cambio aprobado sin preguntar, excepto borrar
  cualquier cosa (preguntar siempre). Testear jugando tras cada cambio antes
  de darlo por bueno. Referencias de diseño: RPG de SNES/GBA (FF, Mana,
  Zenonia, Tactics) como inspiración de sistemas e interfaz, siempre con
  arte, textos, nombres y música propios: homenaje, no copia.
- **Capas nuevas**: `movimiento.js` (prólogo, nueva partida con `?nueva=1`,
  menú rápido en anillo ◉, dimensiones proporcionales, proporciones
  realistas, enemigos de frente sin caja negra), `fondos.js` (12 fondos de
  batalla por zona y transición con remolino) y `musica.js` (banda sonora
  original WebAudio: clásica de cámara, escalas japonesas, armónica, koto,
  flauta y taiko, temas por zona/batalla/jefe, botón ♪).
- **Combate estilo clásico**: enemigo grande a la izquierda sobre el fondo
  de la zona, grupo pequeño en columna a la derecha, ventana inferior con
  PV/PM/ATB y comandos Atacar/Habilidades·Gula/Objetos/Huir.
- **Encuentros justos**: monstruos a la par del nivel del jugador (±1, raros
  ★ hasta +2) dentro del rango de la zona; entrar en zona avanzada sin
  nivel sigue siendo peligroso.
- **Verificado jugando**: sprites visibles y movimiento sólido, fondo de
  batalla estable tras acciones, Azure con sprite en pelea, HUD sin solapes
  principales. Pendientes conocidos: cifras de recompensa duplicadas entre
  panel y registro, rótulos de salida cortados en vertical, spoilers en
  diario/grupo desde el inicio, santuario accesible demasiado pronto y
  pulido fino de filas PV/PM/ATB.
- **Caché PWA**: tras cada subida, cerrar el juego del todo y reabrir; si
  se ve una versión antigua, abrir con `?v=<caché>` (no borra la partida).
  `?nueva=1` sí borra la partida de ese dispositivo y arranca con prólogo.
