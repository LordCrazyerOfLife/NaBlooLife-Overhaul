# MAP: dónde vive cada cosa (NaBlooLife-overhaul)

> Leer ESTO en vez de explorar. Los números de línea cambian: busca siempre por nombre.
> Detalle histórico: `CONTEXT.md` (viene de FreeLife, rutas viejas). Reglas: `CLAUDE.md`.

## Estructura (lo que cambió vs FreeLife)
`game.html` ya NO es el monolito de 3.7 MB: pesa ~30 KB y solo carga scripts. El código del juego se partió en archivos.

```
index.html            redirect: registra sw.js y manda a game.html
game.html             shell (~30 KB). <base href="unsorted/"> => TODA ruta relativa empieza en unsorted/
style/game.css        todo el CSS
sw.js                 service worker (network-first)
scripts/core/NN-*.js  el antiguo script principal, partido en 32 trozos + career-dock, custom-content, occupation-merge
scripts/tools/        mod-switch, modloader, content-packs, modsources, fullscreen, install-app
mod/content-packs/    mods opcionales (nba, bball-*, chess, gang, director, body-genes, living-world/ = Living World + Supernatural...). Se registran en scripts/tools/content-packs.js
mod/verified-mods/    cheat.js, displayfix.js, mod-menu.js (scripts/tools/modloader.js)
unsorted/             TODO lo demás del juego: ~159 .js de sistemas, assets, i18n/, dev/, _art-src/, mods.js
mobile/               Capacitor. NO tocar el shell
.github/workflows/    build del APK (ignora **/*.md, unsorted/_art-src, unsorted/dev)
```

**Rutas:** por el `<base>`, dentro de `game.html` y de los scripts, `../scripts/...` y `../mod/...` salen de `unsorted/`. Los assets se piden relativos a `unsorted/` (`hair/x.png` = `unsorted/hair/x.png`).

## Dónde está cada función (core)
Siguen siendo globales. Busca con `grep -n "function X" scripts/core/*.js | cut -c1-150`.

| Qué | Buscar | Archivo |
|---|---|---|
| Stats en pantalla | `function renderStats` | `01-setup-and-stats.js` |
| Cara/avatar: capas, pelo, piel | `async function composeFace` | `02-avatar-and-faces.js` |
| Padres | `state.parents = [` | `05-war-and-coworkers.js` |
| Shopping / Assets | `function openShopping` | `07-housing-cars-and-assets.js` |
| Actividades | `function openActivities` | `18-timber-metals-and-activities.js` |
| Tarjetas | `function jCard` | `19-fertility-art-and-crime.js` |
| Historias de nacimiento, familia | `BIRTH_STORIES = [` | `24-life-and-family-events.js` (el más grande, ~330 KB) |
| Enfermedades (tablas: `ILLS`, `STDS`, `MED`, `COMMON_ILLS`, `SYMPTOMS`) | `const ILLS = {` | `25-diseases-data.js` (se carga antes que `25-health-and-event-picker.js`) |
| New Life, guardar, nueva vida, árbol | `openNewLifeMenu`, `saveLife`, `startNewLife`, `ftSetup` | `26-menus-and-saves.js` |

Convención igual que antes: los mods envuelven globales (`const prev = openX; openX = function(){...}`). No renombrar `openActivities`, `jCard`, `say`, `state`, `sList`, `renderStats`.

## Orden de carga (game.html)
1. `<head>`: `i18n.js`, `i18n/es.js`, `i18n/pt.js` (+ `<lang>.events.js`), `freelife.js`, faces manifest, countries, cities, jobs...
2. ~línea 520: `../scripts/core/01..32-*.js` en orden numérico (el orden importa).
3. ~línea 597+: `mods.js`, `mod-switch.js` (primero), `modloader.js`, `content-packs.js`, `modsources.js`, luego `career-dock`, `occupation-merge`, `custom-content`.
4. `?v=N` en cada tag de script: súbelo al tocar ese archivo.

## Mods
- **Content packs** (`mod/content-packs/*.js`): para añadir uno, una entrada en `MODS` de `scripts/tools/content-packs.js` (`id, name, icon, src, desc, deps?`). `game.html` no cambia. Estado en `localStorage["modloader-enabled"]` (por defecto ON). Sube el `?v=` del `src` en esa entrada.
- **Verified mods**: `mod/verified-mods/` vía `modloader.js` (`?v=` en game.html).
- **Custom sources**: `modsources.js` (el usuario carga su .js).
- `mod-switch.js` es el motor on/off compartido y carga antes que los otros tres.

## DBZ: ojo, NO está conectado
Los archivos están en `unsorted/dbz/` (`dbz-world.js`, `dbz.js`, `dbz-events.js`...) pero `game.html` no los carga y no hay entrada en `content-packs.js`. El trabajo del handoff (selector de raza, Birthplace, pelo por forma) depende de parches al script principal que viven en FreeLife. Pa portarlo: decidir si va como content pack o parche a `26-menus-and-saves.js`/`02-avatar-and-faces.js`.

## Tests (SOLO Node, nada de navegador)
- Los tests viven en `unsorted/dev/*_test.js` (47 archivos). Corre desde `unsorted/`: `node dev/pen_test.js`.
- Ya NO existe `_tmp-harness/` ni los tests de jsdom que cargaban un `game.html` gigante: con el shell partido, cualquier test que parsee `game.html` inline hay que reescribirlo pa cargar los `scripts/core/*.js`.
- Sintaxis rápida de un archivo: `node --check scripts/core/26-menus-and-saves.js`.
- Que impriman poco: `| grep -i "FAIL\|TODO\|FALLAS"`. Lo visual: "no visto en navegador".

## i18n (lo hace freebuff)
`unsorted/i18n/`: `ui.tsv`, `rules.tsv`, `events.tsv`, `fr_*.tsv`, `build_i18n.py`, y generados `es.js`/`pt.js`/`*.events.js`. El build borra el header de copyright de los `.js` generados. Subir `?v` de `es.js/pt.js` en game.html tras regenerar.

## Reglas de lectura
- Los `scripts/core/*.js` grandes (`24-...` 330 KB, `29-...` 190 KB) tienen líneas enormes: `grep -n` + `cut -c1-150`, y `Read` con `offset`/`limit` (máx 60 líneas).
- No leas `CONTEXT.md` (2000+ líneas) ni `GUIA-TECNICA.md` completos: `grep -n "^## " CONTEXT.md | tail -15`.
- Los .md de la raíz están duplicados en `unsorted/` (copias viejas del port). La fuente buena es la de la raíz.

## DBZ ya está conectado (2026-12-04)
Pack `dragon-ball-z` en `content-packs.js`: JS en `mod/content-packs/dbz/` (arte sigue en `unsorted/dbz/`). New Life lo engancha `mod/content-packs/dbz/dbz-newlife.js` vía el helper `mod/content-packs/newlife-extras.js` (`FL_NEWLIFE.add`, mezcla extras en el pick de `bitlifepp-pick`, `PICK.fx` llega al otro lado del reload). Pack `start-at-18` usa el mismo helper. Tests: `unsorted/dev/start18_test.js`.
