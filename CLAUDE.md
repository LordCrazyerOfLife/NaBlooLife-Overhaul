# NaBlooLife-overhaul (nueva versión de Free Life / YourLife): reglas del repo

Lee `MAP.md` (estructura nueva + cómo no gastar tokens) y `HANDOFF.md` (dónde quedamos) ANTES de explorar. Detalle histórico: `CONTEXT.md`, `GUIA-TECNICA.md` (léelos por secciones con `grep -n "^## "`, nunca completos; las rutas que mencionan son de FreeLife, la verdad es `MAP.md`).

- **Estructura:** `game.html` es un shell de ~30 KB con `<base href="unsorted/">`. El código principal está en `scripts/core/NN-*.js`, las herramientas de mods en `scripts/tools/`, los mods en `mod/`, y el resto del juego (assets, sistemas, i18n, dev) en `unsorted/`. Las rutas relativas salen de `unsorted/`.
- **Archivos grandes no se leen a ciegas:** `scripts/core/24-*.js` (330 KB) y `29-*.js` (190 KB) tienen líneas enormes. `grep -n` + `cut -c1-150`, y `Read` con `offset`/`limit` (máx 60 líneas).
- **Delegar a freebuff** (`mcp__opencode__opencode_run`, cwd = esta carpeta) lo mecánico y lo grande: i18n/traducciones, parches repetitivos, barridos, generar arte por script. Prompt con archivos exactos, qué no tocar, tests a correr y "no git commit". Yo verifico con Node y reviso `git diff --stat`. Ediciones de <10 líneas las hago directo. No usar subagentes (Agent) salvo que el usuario lo pida.
- **i18n lo hace freebuff** (nunca yo): `unsorted/i18n/*.tsv`, `build_i18n.py`, `?v` de `es.js/pt.js`. Yo solo escribo texto nuevo en inglés y listo lo pendiente. Ojo: el build borra el header de copyright de los `.js` generados.
- **Tests solo en Node** (`unsorted/dev/*_test.js`). Nada de Brave/CDP/navegador. Que impriman poco (`| grep -i "FAIL\|TODO\|FALLAS"`). Lo visual: "no visto en navegador". Los viejos de `_tmp-harness` (jsdom sobre el `game.html` monolito) ya no aplican.
- **Mods nuevos:** un content pack va en `mod/content-packs/` + entrada en `scripts/tools/content-packs.js` (no se toca `game.html`). Subir `?v=` del `src` en esa entrada. Verified mods: `mod/verified-mods/` y `?v=` de `modloader.js` en `game.html`.
- Subir `?v=` en `game.html` de cada script que cambies (`scripts/core/*`, `scripts/tools/*`, `mods.js`, `i18n/es.js`/`pt.js`).
- Al terminar una tarea: sección corta en `CONTEXT.md` y actualizar `HANDOFF.md`.
- **Los .md de la raíz son la fuente.** Los de `unsorted/` son copias viejas del port: no editarlos.
- No tocar el shell de la APK (`mobile/`, iconos, Capacitor). El workflow de APK ignora `**/*.md`, `unsorted/_art-src` y `unsorted/dev`.
- Sin `Co-Authored-By` de Claude en commits/PRs. No commit/push sin que lo pidan.
