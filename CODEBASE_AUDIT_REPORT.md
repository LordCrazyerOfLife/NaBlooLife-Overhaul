# CODEBASE AUDIT REPORT — NaBlooLife-overhaul

Fecha: 2026-12-13
Alcance: todo el repositorio (`game.html`, `index.html`, `style/game.css`, `scripts/`, `mod/`, `unsorted/`, `sw.js`, tests de `unsorted/dev/`).
Método: lectura de código, búsquedas cruzadas, comprobación de sintaxis con Node 24 y ejecución de tests de Node. **No hay navegador en este entorno**, así que ningún cambio visual se vio en pantalla.

---

## 1. Resumen ejecutivo

- El proyecto está **maduro y endurecido**. La mayoría de los patrones peligrosos ya estaban resueltos: `nan-guard` protege `state.money`/`state.cash`, casi todos los `JSON.parse(localStorage...)` tienen `try/catch`, los scripts del juego son IIFE sin colisiones de nombres globales, y los `?v=` están puestos.
- Se encontraron pocos fallos reales en código de juego. Los principales riesgos estaban en **arranque/restauración de partidas antiguas**, **referencias HTML inválidas**, **herramientas de verificación defectuosas** y **tests obsoletos** (apuntan a `unsorted/game.html`, que ya no existe desde que el juego se partió en el shell + `scripts/core`).
- Se corrigieron 6 puntos concretos y se verificó la sintaxis de los 485 archivos del juego.
- Estabilidad: **estable en lo comprobable por Node**. Falta validación real en navegador (inicio, menús, guardar/cargar, responsive). Este informe no afirma que esas partes funcionen; no se pudieron probar aquí.

---

## 2. Bugs de JavaScript corregidos

### 2.1 Partidas antiguas o dañadas podían romper el botón Age

- **Archivo:** `scripts/core/27-family-tree-data.js`, `restoreLife()`.
- **Problema:** al cargar una vida se hace `Object.assign(state, savedState)`. Si el guardado no traía `props`, `cars`, `heirlooms`, `bankAccts`, `bankTx`, `family`, `friends` o `lovers`, el primer uso de esos arrays lanzaba `TypeError` (por ejemplo `netWorth` hace `state.props.reduce`, y `07` recorre `state.cars` en el listener de Age).
- **Causa raíz:** no había migración/validación de colecciones al restaurar. Los valores nuevos sí se crean al iniciar una vida, pero un guardado viejo o dañado no los tiene.
- **Fix:** después de `Object.assign(state, a)`, se valida con `Array.isArray` y se reemplaza por `[]` solo lo que no sea array. No se borran datos válidos.
- **Verificación:** `node --check` OK. No hay test de restauración en `dev/`; no se pudo probar una carga real sin navegador.

### 2.2 `netWorth()` rompía con datos incompletos

- **Archivo:** `scripts/core/07-housing-cars-and-assets.js`, `netWorth`.
- **Problema:** `state.props.reduce(...)`, `state.cars.reduce(...)` y `t.cond / 250` sin protección. Si faltaba un array o un precio, el cálculo lanzaba excepción o devolvía `NaN` (y ese `NaN` llegaba a `state.lifestyleCost` y al gasto anual).
- **Fix:** `Number(state.money) || 0`, arrays con `|| []`, `(t.price || 0)` y `(t.cond || 0)`.
- **Verificación:** `node --check` OK; `luxury_extras_test`, `land_development_test` y `social_life_test` siguen pasando.

### 2.3 Script externo fuera de `<html>` en `index.html`

- **Archivo:** `index.html`.
- **Problema:** `<script defer src="https://static.itch.io/htmlgame.js">` estaba **después de `</html>`**. Es HTML inválido; el navegador lo mueve al body, pero la posición no es fiable y confunde a validadores y a otros scripts.
- **Fix:** se movió dentro de `<body>`, antes de `</body>`. No cambia el comportamiento.
- **Verificación:** lectura del archivo; una sola etiqueta `</html>` y el script dentro del body.

### 2.4 La barrida de tests probabilísticos no ejecutaba los tests correctamente

- **Archivo:** `unsorted/dev/_sweep_tests.py`.
- **Problema:** (a) lanzaba `node unsorted/dev/x.js` desde la raíz, pero los tests abren rutas relativas a `unsorted/`; (b) contaba como fallo cualquier salida que contuviera la palabra "fail"/"fallas", incluso con código de salida 0; (c) el nombre pasado a Node perdía el prefijo `dev/`.
- **Fix:** los tests se ejecutan con `cwd=unsorted` y `node dev/<archivo>`; el resultado se decide por el **código de salida** (0 = OK), con `timeout=120`.
- **Verificación:** ejecutada desde `unsorted/`; los tests individuales que se corrieron a mano con el mismo comando coinciden.

### 2.5 La barrida de sintaxis marcaba como fallo scripts que no son del juego

- **Archivo:** `unsorted/dev/_sweep_syntax.js`.
- **Problema:** revisaba `unsorted/i18n/work/scripts/*.js`, que son fragmentos para pegar en la consola del navegador (usan `await` de nivel superior). Node los marca como error de sintaxis aunque no formen parte del juego.
- **Fix:** se excluye `i18n/work/` del barrido, con comentario que explica por qué.
- **Verificación:** `node unsorted/dev/_sweep_syntax.js` → `revisados 485 archivos` / `SINTAXIS OK`.

### 2.6 20 tests apuntaban a un `game.html` que ya no existe

- **Archivos:** `unsorted/dev/dbz_*_test.js`, `displayfix_test.js`, `draft_peace_test.js`, `era_1900s_test.js`, `fullbody_test.js`, `hide_old_eras_test.js`, `mod_storage_test.js`, `modloader_tabs_test.js`, `ww_roles_persec_test.js`, `dictator_test.js`, `dictator_balance.js`, `dictator_paths_balance.js`.
- **Problema:** `path.resolve(__dirname, "..", "game.html")` apuntaba a `unsorted/game.html`, que no existe: el shell está en la raíz. Todos fallaban con `ENOENT`.
- **Fix:** ruta corregida a `../../game.html`.
- **Resultado honesto:** ahora el archivo se encuentra, pero varios de estos tests siguen fallando por diseño obsoleto: esperan que mods como `displayfix` o `FL_DBZ` estén cargados en línea, cuando hoy se cargan desde `mod/` por el Mod Loader, y otros esperan el `game.html` monolito. No se reescribieron porque eso excede una corrección segura y verificable sin navegador.

---

## 3. Mejoras de HTML

Archivos inspeccionados: `game.html` (716 líneas), `index.html`, `sw.js`, `unsorted/dev/minigames.html`, `webview-ios/shell/index.html`, copias en `unsorted/_original/` y `_art-src/` (material, no juego).

Comprobaciones hechas:

- **IDs duplicados en `game.html`:** 0.
- **`src` de scripts duplicados:** 0.
- **Scripts estáticos referenciados pero inexistentes:** 0. La única coincidencia fue `i18n/' + FL_I18N.lang + '.events.js`, que es una ruta dinámica construida a propósito.
- **Etiquetas de cierre:** `game.html` tiene un solo `</html>` y un `</body>` correcto. `index.html` quedó igual tras mover el script de itch.io.
- **Elementos que el core usa al arrancar:** `screen`, `sList`, `sTitle`, `sBack`, `sSub`, `stats`, `log`, `money`, `cash`, `ageBtn`, `ev`, `evWrap`, `jmWrap`, `toast`, `ftWrap` existen. `bjWrap` no existe en el shell; se crea en `08` cuando se abre la ruleta/blackjack.
- **IDs sin uso aparente:** `ach`, `achText`, `achTitle`, `blood`, `death`, `deathWrap`, `hl`, `hlWrap`, `ribbons`, `tBody`, `tTitle`, `discordLink`, `pray`, `pjob`, `pjobIco`, `pname`, `fsBtn` se usan desde scripts. No se tocaron.

Corrección aplicada: solo la de `index.html` (sección 2.3).

---

## 4. CSS y UI

- **Archivo:** `style/game.css` (11.012 líneas).
- **Comprobación estructural:** llaves balanceadas (2045 `{` / 2045 `}`), 0 reglas vacías, 0 `;;`, 73 `!important` (heredados, no se tocaron).
- **Selectores y layout:** no se cambió nada. Sin navegador no se puede verificar solapamientos, overflow real, responsive ni estados `:hover`/`:focus`. Cualquier cambio visual habría sido a ciegas.
- **Cambio previo en curso (no hecho por esta auditoría):** `.log { scroll-behavior: smooth }` con `prefers-reduced-motion`. Se revisó: la media query está bien formada.

No se modificó CSS en esta auditoría.

---

## 5. Rendimiento

No se hicieron optimizaciones porque **no hay medición posible sin navegador** y las reglas del repo prohíben inventar cifras. Revisión estática de los puntos calientes:

- `jCard` (`19`) limita a una tarjeta cada 400 ms y ya esperaba `jmWrap`/`notice-wrap`. Evita el pico de escrituras DOM en un golpe de eventos.
- `bankWatch` (`08`) agrupa cambios de dinero en 40 ms antes de escribir el registro.
- `log.innerHTML` se guarda entero en el guardado; en vidas muy largas el save crece. No se tocó porque cambiarlo altera el formato de guardado.
- Arrays potencialmente largos: `bankTx` se recorta a 300, `inbox` a 400, `taxHistory` a 120, `news` a 40. No se encontraron arrays sin límite en el core.

**Resultado de rendimiento: no medido.**

---

## 6. Datos y guardado

- **Migración de colecciones:** ver 2.1.
- **JSON corrupto:** los puntos de arranque (`i18n.js`, `01`, `25`, `26`, `27`, `settings.js`, `content-packs.js`, `modloader.js`, `modsources.js`, `mod-workshop.js`, `vip.js`, `cemetery.js`, `laundering.js`) ya tienen `try/catch`; se revisaron uno por uno.
- **NaN en dinero:** `nan-guard.js` sigue activo y `27` avisa si el guardado llega con dinero no finito.
- **No se borró ni reinició ningún guardado de usuario.**
- **Prueba de guardar/cargar real:** no ejecutada (requiere navegador). Los tests que usan jsdom para eso están obsoletos (ver 2.6 y 10).

---

## 7. Seguridad

Revisado sin cambios:

- `innerHTML` se usa mucho, pero con contenido del propio juego. Los nombres que escribe el jugador (handle, nombre artístico, nombres de mods) se filtran en su mayoría con `esc()`/regex antes de pintarse. No se encontró un XSS trivial con datos externos.
- `index.html` carga un script externo de itch.io. Se mantuvo por compatibilidad con la plataforma, solo se movió a una posición válida.
- El estado y las partidas viven en el navegador (`localStorage`/IndexedDB); no hay backend ni autenticación que auditar.
- Limitación: este juego es de un solo jugador y local; la validación de dinero es del lado del cliente, así que un jugador puede editarla. No hay forma de protegerlo sin servidor.

---

## 8. Archivos cambiados

### HTML
- `index.html` — script de itch.io movido dentro de `<body>`.
- `game.html` — solo `?v=`: `07` a 3, `27` a 7.

### CSS
- Ninguno.

### JavaScript del juego
- `scripts/core/27-family-tree-data.js` — validación de colecciones al restaurar una vida.
- `scripts/core/07-housing-cars-and-assets.js` — `netWorth()` a prueba de datos incompletos.

### Herramientas de desarrollo (no se cargan en el juego)
- `unsorted/dev/_sweep_tests.py` — ejecuta desde `unsorted/`, decide por código de salida, acepta `timeout`.
- `unsorted/dev/_sweep_syntax.js` — excluye `i18n/work/`.
- 20 tests de `unsorted/dev/` — ruta a `../../game.html`.

### Nuevos
- `CODEBASE_AUDIT_REPORT.md` (este archivo).

### Borrados
- Ninguno.

---

## 9. Resultados de pruebas

| Prueba | Resultado | Detalle |
|---|---|---|
| Sintaxis JavaScript | Pass | `node unsorted/dev/_sweep_syntax.js`: 485 archivos, SINTAXIS OK. Quedan fuera 7 fragmentos de consola en `i18n/work/`. |
| Errores en tiempo de ejecución | Not tested | Sin navegador. No se ejecutó el juego completo. |
| Validación HTML | Pass (parcial) | Comprobados IDs duplicados, scripts duplicados, rutas de scripts, cierres y el error de `index.html`. No se usó un validador W3C. |
| Inspección CSS/UI | Not tested | Solo comprobación estructural (llaves, reglas vacías). Sin revisión visual. |
| Navegación | Not tested | Sin navegador. |
| Botones y formularios | Not tested | Sin navegador. |
| Guardar/cargar | Not tested | Sin navegador; se corrigió la migración de colecciones por lectura de código. |
| Rendimiento | Not measured | Sin herramienta de navegador y sin permiso para inventar cifras. |
| Pruebas de regresión | Pass (parcial) | Pasan: `nan_guard`, `hard_money` (16/16), `era_money`, `career_life`, `ws_smoke`, `social_life`, `event_budget`, `land_development`, `commodities`, `luxury_extras`, `popup_priority`. La barrida completa dio 73/104 con código 0; los 31 restantes son tests que piden argumento de ruta, apuntan al monolito retirado o tardan más de 120 s. |

---

## 10. Problemas que quedan

1. **Suite jsdom obsoleta (unos 20 tests).** Esperan el `game.html` monolito con mods cargados en línea. Hoy los mods se cargan desde `mod/` por el Mod Loader. Reescribirlos requiere un arnés nuevo del shell y no se intentó.
2. **Tests que piden una ruta por argumento.** `arms_test`, `pen_test`, `barber_test`, `gangwars_test`, `garage_test`, `bank_heist_*` se lanzan como `node dev/x.js <ruta>`. La barrida no les pasa ruta; no son fallos de la app.
3. **`skills_lives_test.js` tarda más de 120 s** (simula miles de vidas). No se completó en esta auditoría.
4. **Sin verificación en navegador.** Todo lo visual y de interacción (menús, tarjetas, responsive, guardar/cargar real) queda sin confirmar.
5. **Inconsistencias de diseño económico** ya documentadas en `FLUJO-DINERO.md`: `netWorth` no cuenta ahorros ni bolsa, las casas modernas no siguen la inflación, no hay costo de vida base ni crédito moderno. Se dejaron como están porque cambiarlas altera el balance y requiere decisión del dueño.
6. **`bjWrap` no está en el HTML.** Se crea en tiempo de ejecución; no es un bug, pero cualquier comprobación estática de IDs lo echará en falta.

---

## 11. Evaluación final

- **Calidad del JavaScript:** alta para un proyecto de este tamaño. El código está minificado por partes, pero es consistente, defensivo y con protecciones reales (NaN, cuotas, storage corrupto, doble toque).
- **Integridad HTML:** buena. Un solo fallo real (script tras `</html>`) corregido. Sin IDs duplicados ni rutas rotas en `game.html`.
- **Consistencia CSS:** buena estructura (llaves, reglas, media queries). La validación visual queda pendiente.
- **Estabilidad en ejecución:** no verificada en navegador. En Node, los sistemas que sí tienen test pasan.
- **Rendimiento:** sin medir. Las protecciones existentes (throttle de tarjetas, batch del banco, recortes de historial) están bien puestas.
- **Fiabilidad de datos:** mejorada con la migración de colecciones. Sigue sin probarse una carga real.
- **Deuda técnica restante:** suite de tests antigua, scripts de i18n de consola, y varios sistemas que solo se pueden validar a mano en el juego.
