# NÉMESIS

RPG de fantasía oscura para Android, en español, creado como PWA: se juega en
el navegador y se puede instalar en la pantalla de inicio sin pasar por una
tienda. Sin build: HTML, CSS y JavaScript planos.

**Jugar:** https://gabs1122.github.io/Nemesis-rpg/

Eres Jesús Gabriel, guerrero sombrío de katana espiritual, y te acompaña
Azure, una loba espiritual con voluntad propia que decide sola si cura o
ataca. Tu don es Gula: devorar criaturas y absorber sus habilidades… y los
fragmentos de Chronos que guardan los jefes de Aethelia.

## Qué incluye hoy

- **Exploración 2.5D** por 10 zonas conectadas: Bosque de Ceniza, Puerto
  Lunaria, Posada, Ruinas Verdes, Ciudadela, Castillo, Desierto Rojo, Aldea
  Minera, Gruta de Hielo y el Santuario de Fenrir. Azure te sigue.
- **Crónicas de Chronos:** cadena principal de misiones con diario y objetivo
  visible, desde escuchar al mentor hasta devorar el segundo fragmento,
  guardado por la hidra de las Ruinas Verdes. Cada fragmento da una capacidad
  permanente.
- **Combate por turnos** con atributos (Fuerza, Inteligencia, Vitalidad,
  Agilidad, Suerte), críticos, esquiva, formas del héroe y de Azure por
  nivel, y vínculo con Azure que crece con victorias y curaciones.
- **Habilidades con efecto:** los enemigos usan su habilidad (veneno, fuego,
  hielo, drenaje, aullido lunar) y Gula aprende la habilidad con su efecto al
  devorar a la criatura.
- **Bestiario** de 50 criaturas × 3 variantes que se registran al verlas.
- **Pueblo vivo:** tienda, herrero que mejora la katana, posada para descansar
  y NPC del Clan de las Sombras con diálogo.
- **Viaje rápido** desde el menú solo a lugares ya visitados.
- **Guardado local** con exportar/importar partida por código en Ajustes,
  vibración opcional al recibir daño e icono instalable.
- **Offline** mediante service worker una vez cargado.

## Controles

- Mantén el dedo sobre el mapa, usa la cruceta o las flechas/WASD para
  moverte; un toque corto marca destino.
- **Botón A**: interactuar. Solo al pulsarlo hablas con NPC, viajas por una
  salida, abres cofres, recoges moras, usas el altar o desafías a Fenrir.
  Cuando haya algo cerca, el botón A se ilumina y aparece qué hará.
- **Botón B**: cierra diálogos y paneles; mantenido en el mapa, corres.
- En teclado: E/Enter interactúa, B/Escape cancela y corre.
- ☰ Menú: Objetos, Habilidades, Equipo, Estado, Misiones, Almas (bestiario),
  Mapa, Ajustes y Guardar.
- En combate: Atacar, Habilidad (Gula y las aprendidas), Objeto o Huir.
  Azure actúa por su cuenta.

## Instalar en Android

1. Abre https://gabs1122.github.io/Nemesis-rpg/ en Chrome.
2. Menú de Chrome → «Añadir a pantalla de inicio» o «Instalar aplicación».
3. Tras una actualización, cierra el juego del todo y vuelve a abrirlo para
   que la caché offline coja la versión nueva.

## Estado

Juego en desarrollo activo, hecho desde el teléfono: ChatGPT puso la visión,
Gemini el arte, Claude escribió el código base por capas y Snow continúa el
desarrollo. La historia de Chronos continúa más allá del segundo fragmento;
quedan, entre otras cosas, los dibujos definitivos de NPC, más interiores y
unificar nombres de regiones de Aethelia con las zonas del juego.

El contexto compartido para quien trabaje en el juego —humano o IA— está en
[CONTEXTO-IA.md](CONTEXTO-IA.md).

## Privacidad

La partida se guarda solo en tu dispositivo (`localStorage`). Borrar los
datos del sitio puede borrarla: exporta tu código de partida en Ajustes si
quieres conservarla. No introduzcas datos personales.
