# MAP: dónde vive cada cosa (leer ESTO en vez de explorar)

> Pensado pa gastar pocos tokens. Los números de línea cambian: busca siempre por nombre
> (`grep -n "function X" game.html | cut -c1-150`). Detalle histórico: `CONTEXT.md`. Reglas de trabajo: `GUIA-TECNICA.md`.

## REGLA #1: `game.html` NO se lee a ciegas
- Pesa ~3.7 MB y tiene líneas de 5-10k tokens (la plantilla del menú de New Life, `composeFace`, la creación de familia).
- Nunca `Read` sin `offset`+`limit` (máx 60 líneas). Primero `grep -n "nombre" game.html | cut -c1-150`, luego lees solo ese tramo.
- Pa ver una línea gigante: `sed -n 'Np' game.html | cut -c1-300`.
- Pa editar: Python con `s.count(old) == 1` (el archivo es LF; mira `git diff --stat` después) o `Edit` con un trozo corto y único.
- No re-leas un archivo que acabas de editar. No leas `CONTEXT.md` ni `GUIA-TECNICA.md` completos: `grep -n "^## " CONTEXT.md | tail -15` y lees solo la sección que toca.

## Anclas en `game.html` (aprox., verifica con grep)
| Qué | Buscar | Línea ~ |
|---|---|---|
| Scripts del `<head>` (countries, cities, dbz-world, i18n) | `src="cities.js"` | 11530 |
| Cara/avatar: capas, pelo, piel | `async function composeFace` | 13613 |
| Pelo extra (pack) y flag "ya coloreado" | `HAIR_PACK = [` | 13177 |
| Cara random de NPC | `randomLook = (` | 12800 |
| Nombres | `function uname` / `const ulast` | 12569 |
| Stats en pantalla | `function renderStats` | 12633 |
| Arranque de vida: PICK, país, ciudad, log inicial | `const newsFor` | 14954 |
| Padres | `state.parents = [` | 21011 |
| Familia (abuelos, hermanos, tíos, primos) | `state.family = [` | 59783 |
| Historias de nacimiento | `BIRTH_STORIES = [` | 59798 |
| Tarjetas (`jCard`) | `function jCard` | 49082 |
| Popups `notice` / `afford` | `function notice(` / `const afford` | 79647 / 59705 |
| Actividades / menú principal | `function openActivities` / `function openMainMenu` | 46589 / 70655 |
| Shopping / Assets | `function openShopping` / `function openAssets` | 22826 / 22539 |
| Guardar vida / nueva vida | `function saveLife` / `function startNewLife` | 72309 / 72339 |
| **New Life (menú, species, country, city)** | `function openNewLifeMenu` (dentro: `SP`, `T`, `A`, `DBZR`, `DBP`, `dbzBirth`, `k`) | 73055 |
| Árbol genealógico / familia famosa | `function ftSetup` | 71803 |
| Tags de scripts del tail (dbz-events, dbz) | `dbz/dbz.js` | 90112 |

Convención: las funciones del script principal son globales; los mods las envuelven (`const prev = openX; openX = function(){...}`). No renombrar `openActivities`, `jCard`, `say`, `state`, `sList`, `renderStats`.

## Carpetas y archivos
- `*.js` raíz: sistemas y mods (IIFE, API en `window.FL_*`). `mods.js`/`modloader.js`: registro de mods (subir `?v=` al tocar un mod).
- `dbz/`: **mod Dragon Ball Z** (ver abajo). `hair/`: capas de pelo 500x500 (`dbzNN-hair-base.png`). `faces/`, `emoji/`, `cars/`, `trophies/`...: assets.
- `i18n/`: `ui.tsv` (en/es/pt a mano), `rules.tsv` (regex), `events.tsv` (masivo), `fr_*.tsv`, `build_i18n.py`, `es.js`/`pt.js`/`*.events.js` (generados). **Los hace freebuff.**
- `_art-src/`: scripts de arte (`make_dbz_hair.py`, `make_dbz_banner.py`, `split_grid*.py`). `GRIDS/`: hojas originales.
- `dev/`: tests de Node que van al repo. `_tmp-harness/`: harness scratch (gitignored).
- `mobile/`: Capacitor. **No tocar el shell.**

## Mod DBZ (todo en `dbz/`)
- `dbz-world.js` (head, carga primero): razas, planetas, ciudades, nombres, historias, trabajos, noticias, `FL_DBZ_WORLD`, `FL_DBZ_SPECIES`.
- `dbz-events.js`: 315 eventos (`ev(cat, title, text, fx, need)`). `dbz.js`: lógica (estado `state.dbz`, hub, entrenar, pelear, formas, Shenron, Shopping, familia de la raza, intro, pelo por forma). API `window.FL_DBZ`.
- Especies: `Saiyan | Earthling | Namekian | Frost Demon` -> razas `saiyan | human | namek | frost`. País interno `jp`.
- Tests: ver abajo.

## Tests (SOLO Node, nada de navegador)
```
node _tmp-harness/syntax.js          # parsea los scripts inline de game.html (debe decir broken: 0)
node _tmp-harness/dbz-races.js       # 4 razas: familia, pelo/piel por forma, log de inicio, intro (SP=Saiyan pa una sola)
node _tmp-harness/dbz-newlife.js     # New Life: botón, banner, selector, Birthplace, ciudades
node _tmp-harness/dbz-shop.js        # jefes con requisito, perder no regala poder, Shopping
node _tmp-harness/dbz-ui-smoke.js    # hub, Shenron, formas
node --check dbz/dbz.js              # y dbz-events.js, dbz-world.js
```
- Cargan `game.html` real en jsdom (necesitan `HTMLMediaElement.prototype.play = () => Promise.resolve()`).
- **Los tests deben imprimir poco:** usa `... | grep -i "FAIL\|TODO\|FALLAS"` y mira el detalle solo si falla.
- Lo visual que no se pueda comprobar en Node se anota como "no visto en navegador".

## Cómo trabajar (resumen)
1. Leer `MAP.md` + `HANDOFF.md`, no explorar a ciegas.
2. Delegar a freebuff (`mcp__opencode__opencode_run`, cwd = esta carpeta) todo lo mecánico/grande: traducciones, parches repetitivos, barridos, arte por script. Prompt con: archivos exactos, qué NO tocar, tests a correr, "no git commit".
3. Yo (Claude) verifico con tests de Node y reviso `git diff --stat`; ediciones chicas (<10 líneas) las hago directo.
4. Al cerrar: anotar en `CONTEXT.md` (sección corta, fecha) y actualizar `HANDOFF.md`.
