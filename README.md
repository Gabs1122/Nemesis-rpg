# NÉMESIS
Prototipo inicial de RPG narrativo para Android, creado como PWA. No requiere instalar una app desde una tienda.

## Qué incluye
- Interfaz móvil de fantasía oscura.
- Personaje Nekomata / Segador de Almas.
- Azure como compañera.
- Combate por turnos de demostración.
- Gula, esencia, experiencia, subida de nivel y guardado local.
- Caché offline mediante Service Worker.

## Cómo probarlo desde el móvil
Los navegadores no permiten instalar una PWA abriendo directamente `index.html` como archivo local. Hay que publicar estos archivos en un alojamiento HTTPS.
Una opción gratuita es GitHub Pages:
1. Crear una cuenta gratuita en GitHub si no tienes una.
2. Crear un repositorio público llamado `nemesis-rpg`.
3. Subir todos los archivos de esta carpeta a la raíz del repositorio.
4. En Settings → Pages, seleccionar `Deploy from a branch`, rama `main`, carpeta `/ (root)`.
5. Abrir la dirección HTTPS que GitHub Pages proporciona en Chrome Android.
6. Menú de Chrome → `Añadir a pantalla de inicio` o `Instalar aplicación`.

También puedes probarlo en cualquier servidor estático HTTPS compatible.

## Estado del prototipo
Esta es una primera maqueta funcional, no el juego completo. Los valores actuales son provisionales y están separados en `app.js`. La siguiente etapa es definir reglas definitivas, misiones, progresión de Azure, inventario real, exploración y sistema de guardado versionado.

## Privacidad
La partida se guarda en el almacenamiento local del navegador mediante `localStorage`. Borrar los datos del sitio puede borrar la partida. No introduzcas datos personales.

