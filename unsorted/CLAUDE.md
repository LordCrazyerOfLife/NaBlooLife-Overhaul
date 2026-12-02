# Free Life (YourLife): reglas del repo

Lee `MAP.md` (mapa + cómo no gastar tokens) y `HANDOFF.md` (dónde quedamos) ANTES de explorar. Detalle: `CONTEXT.md`, `GUIA-TECNICA.md` (léelos por secciones con `grep -n "^## "`, nunca completos).

- **`game.html` no se lee a ciegas:** `grep -n` + `cut -c1-150`, y `Read` con `offset`/`limit` (máx 60 líneas). Tiene líneas de 5-10k tokens.
- **Delegar a freebuff** (`mcp__opencode__opencode_run`, cwd = esta carpeta) lo mecánico y lo grande: i18n/traducciones, parches repetitivos, barridos, generar arte por script. Prompt con archivos exactos, qué no tocar, tests a correr y "no git commit". Yo verifico con Node y reviso `git diff --stat`. Ediciones de <10 líneas las hago directo. No usar subagentes (Agent) salvo que el usuario lo pida.
- **i18n lo hace freebuff** (nunca yo): `i18n/*.tsv`, `build_i18n.py`, `?v` de `es.js/pt.js`. Yo solo escribo texto nuevo en inglés y listo lo pendiente. Ojo: el build borra el header de copyright de los `.js` generados.
- **Tests solo en Node** (`_tmp-harness/*.js`, `dev/*_test.js`, jsdom). Nada de Brave/CDP/navegador. Que impriman poco (`| grep -i "FAIL\|TODO\|FALLAS"`). Lo visual: "no visto en navegador".
- Al terminar una tarea: sección corta en `CONTEXT.md` y actualizar `HANDOFF.md`.
- Subir `?v=` de cada script que cambies en `game.html` (y `modloader.js`/`mods.js` si es un mod).
- No tocar el shell de la APK (`mobile/shell`, `mobile/live.json`, iconos, Capacitor).
- Sin `Co-Authored-By` de Claude en commits/PRs. No commit/push sin que lo pidan.
