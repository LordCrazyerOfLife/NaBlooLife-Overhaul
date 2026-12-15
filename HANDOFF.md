# HANDOFF: dónde quedamos (2026-11-30, cierre de sesión DBZ)

> **Push SIEMPRE a `main`** (no a `release-1209` ni a otras ramas).
>
> **Rama de trabajo: `main`** (ya no `test`). La mayoría de lo marcado "sin commit" / "solo en la rama `test`" más abajo YA fue commiteado, así que esas notas son viejas y no hace falta tenerlas en cuenta.
>
> Lee `MAP.md` primero, luego esto. Detalle completo en las últimas 6 secciones de `CONTEXT.md` (`grep -n "^## " CONTEXT.md | tail -8`).

## 2026-12-14: familia entera muriendo el mismo ano (arreglado, falta confirmar)
- El sospechoso: `chance()` de 23 pasa por `window.rollHook` (Mod Menu > Odds). Con "Boost"/"Always pass" y alcance "all", el `relDeathChance` de cada pariente se volvia 100% y moria toda la familia en un ano.
- Muertes naturales (padres, familia, amigos) y bajas de guerra ahora usan `Math.random()` directo (`famDeathRoll` en 24). `?v=`: 24 -> 6, 19 -> 8, `ww.js` -> 13.
- Test: `node unsorted/dev/family_death_roll_test.js` = TODO OK. Falta que el usuario confirme si tenia Mod Menu > Odds activo; si no, pedirle edad del jugador y una captura del arbol.

## 2026-12-14: carrera de futbol, rendimiento elite y plantillas reales (no visto en navegador)
- `mod/content-packs/futbol-squads.js` (nuevo): 28 plantillas reales 2026/27 (471 jugadores). `content-packs.js` lo carga como dep y sube `futbol.js` a `?v=35`.
- `futbol.js`: rendimiento por tasas de 90 min (habilidad, equipo, minutos, forma, fitness, edad), tabla unica de premios con rivales reales y sin castigo por repetir, y mundo vivo en `state.futbolWorld` que envejece, retira y transfiere jugadores cada verano.
- Test: `node unsorted/dev/futbol_elite_test.js` = TODO OK (99 en Real Madrid = 53 goles, 21 asistencias; 100 contribuciones 2/120). Update log escrito en `UPDATE-LOG.md` y en `scripts/tools/update-log.js` (`?v=12`).
- Falta Ctrl+F5: jugar 2-3 temporadas con un 99 y mirar el resumen (puesto en el ranking, noticias de fichajes) y la pantalla de plantilla.

## 2026-12-14: nombres de colegios por pais (no visto en navegador)
- `unsorted/school-names.js` (nuevo, cargado tras `countries.js`): genera nombres de colegios con palabras, lugares y apellidos de cada pais (28 estilos: `es`, `pt`, `fr`, `de`, `ru`, `ar`, `cn`, `jp`, `vn`...). Los 199 paises tienen minimo 105 nombres distintos.
- `29-death-and-school.js` (`?v=8`) usa `pickSchoolName(state.country, nivel)`; `30-school-and-college.js` (`?v=2`) usa `pickUniName(state.country)` para universidad y college. Los dos caen al generador americano viejo si el helper no esta.
- Test: `node unsorted/dev/school_names_test.js` = TODO OK. `offline-manifest.json` regenerado. Falta Ctrl+F5 y mirar colegios en 3-4 paises.

## 2026-12-14: CPS y foster care (pack nuevo, no visto en navegador)
- `mod/content-packs/cps-foster.js`: informes, investigaciones, apoyo familiar, monitoreo, cuidado con parientes, familias de acogida, centros residenciales, hermanos juntos o separados, reunificacion, adopcion y salida del sistema a los 18. Se enciende en el menu de mods; `content-packs.js` a `?v=99` en `game.html`.
- La pantalla esta en Family > **Home & Case File**. El chequeo corre al subir de ano.
- Verificado en Node: huerfano -> abuelos, padres presos -> acogida, adopcion, reunificacion y aging out. Falta Ctrl+F5 y jugar una ninez con padres ausentes.

##

## 2026-12-14: visor del cuerpo masculino (herramienta de arte, no es del juego)
- `NO TOCAR - ASSETS/preview/body-preview.html` (doble clic): muestra el body del nino de 13 anos con piel, ojos, las 11 gafas, las 4 barbas, los 7 pelos y anillo/collar de prueba, con marcadores de cuello, ojos, boca, hombros y manos.
- Las mascaras ya estan en PNG con alfa en `NO TOCAR - ASSETS/preview/body/`; se regeneran con `python -I "NO TOCAR - ASSETS/preview/body-prep.py"`.
- Falta: revisarlo en el navegador y decidir si el cuerpo entra al juego (habria que cortar cuerpo, pelo, ropa y calzado por etapas).

## 2026-12-14: trofeos de escuela con arte (no visto en navegador)
- El sheet `_art-src/Premios de escuela.png` (15 trofeos) ya esta partido en `unsorted/school/awards/sa-01..sa-15.png` por `_art-src/split_premios_escuela.py`.
- `school-life.js`: `AWARDS` tiene 15 filas con su trofeo y su minimo, y cada premio guarda su `art`. La pantalla "Your Awards" es ahora una **Trophy Case** con imagenes. `?v=3` en `content-packs.js` (que sube a `?v=98` en `game.html`).
- Verificado en Node: 9 anos de ceremonia, 30 premios, 9 trofeos distintos, todos los `art` existen como archivo. Falta Ctrl+F5 y ver la Trophy Case y la ceremonia en el juego.

## 2026-12-13: pngs de caras separados en carpetas (no visto en navegador)
- `unsorted/faces/` quedo en 52 carpetas `"<parte>, stage N"` (`eyebrows, stage 0`, `hair, stage 2`, etc.) con los mismos nombres de archivo. Manifiestos en la raiz de `faces/`.
- `02-avatar-and-faces.js`: `FACE_FEATURES` + `faceFolder()` arman la ruta nueva; `loadLayer` ya no usa `faces/<nombre>.png` directo. `?v=5`.
- Verificado en Node: los 1382 pngs resuelven a la carpeta donde estan. Sin navegador: revisar un avatar con Ctrl+F5.

## 2026-12-13: enfermedades en un solo js + pack School Life (no visto en navegador)
- Enfermedades: las tablas salieron de `25-health-and-event-picker.js` a `scripts/core/25-diseases-data.js` (`ILLS`, `STDS`, `MED`, `COMMON_ILLS`, `ILL_INFO`, `SYMPTOMS`). Se carga antes que `25`; `25` a `?v=6`, nuevo archivo `?v=1`.
- Escuela: pack nuevo `school-life` (`mod/content-packs/school-life.js`) con premios anuales, consejo estudiantil, clubes, competiciones, rankings, honor roll/Hall of Fame por colegio y reputacion escolar. Los NPC compiten. `content-packs.js` a `?v=97`. Se enciende/apaga en el menu de mods.
- Verificado: `node --check` y un smoke test en Node con stubs (ceremonia, awards, no repite el mismo ano). Falta verlo en el juego: School > School Life, y subir un ano en high school.

## 2026-12-14: sin seguidores y sin dinero de monetizacion (no visto en navegador)
- **Causa probable:** el bucle anual de `state.social` (`13`, dentro del listener de `#ageBtn`) hacia `const [, a] = socOf(e);` sin comprobar. Una cuenta en una plataforma que esta build no conoce (p. ej. de un mod ya apagado) devuelve `undefined` y el bucle lanza `TypeError`. Ahi se pierde **todo** el ano social: crecimiento de seguidores, dinero de monetizacion y `fameSocialYear()` (que va despues). Reproducido en Node con un estado falso.
- **Arreglo:** `13` salta y borra las entradas nulas o de plataforma desconocida. Tambien se pusieron guardas de objeto en `12` (filtro de `fameSocialYear`) y en `27` (seguidores de familia famosa).
- `?v=`: `12` a 2, `13` a 4, `27` a 8. `node --check` OK en los tres; bucle simulado en Node paga dinero y seguidores y descarta la cuenta rara.
- Falta verlo en el juego: Ctrl+F5 y subir un ano con una cuenta monetizada.

## 2026-12-13: un solo workflow para todo (no ejecutado todavia)
- `.github/workflows/build-all.yml` (nuevo) junta lo que antes eran `www-zip.yml`, `build-ipa.yml` y `desktop.yml` (esos tres ya no existen). Jobs: `web` (www.zip + `offline/update.json`), `ios` (IPA sin firmar) y `desktop` (matriz Windows `.exe`, Linux `.AppImage`/`.deb`, macOS `.dmg`/`.zip`).
- Los tres jobs publican a la release `latest` con `gh release upload --clobber`, asi que `releases/download/latest/<archivo>` siempre da la ultima build. El de desktop sube lo que haya en `desktop/dist` de su propio sistema.
- `webview-ipa.yml` sigue aparte (solo a mano, otra cosa).
- Nunca se ejecuto: solo se valido el YAML con PyYAML y `bash -n` sobre los 18 bloques `run`.

## 2026-12-13: auditoria del codigo (solo Node, nada visto en navegador)
- Nuevo `CODEBASE_AUDIT_REPORT.md` (raiz).
- Arreglado: `27-family-tree-data.js` valida `props/cars/heirlooms/bankAccts/bankTx/family/friends/lovers` como arrays al restaurar una vida (un guardado viejo rompia el Age Up); `07` `netWorth()` a prueba de arrays/datos faltantes; `index.html` movido el script de itch.io dentro del body; `?v=` de `07` a 3 y `27` a 7.
- Herramientas: `dev/_sweep_tests.py` ahora corre desde `unsorted/` y decide por codigo de salida; `dev/_sweep_syntax.js` excluye `i18n/work/` (snippets de consola). 20 tests con ruta corregida a `../../game.html`; varios siguen obsoletos (esperan el monolito/mods en linea).
- Sintaxis: 485 archivos OK. Barrida completa: 73/104 tests con codigo 0; el resto pide argumento, apunta al monolito viejo o tarda mas de 120 s. Sin navegador: UI, guardar/cargar y responsive sin verificar.

## 2026-12-13: documento del flujo de dinero
- Nuevo `FLUJO-DINERO.md` (raiz): estado del dinero, capas de precio/moneda, inflacion (`inflFx` 3%, `FL_SPORT_IDX`, `eraLvl`, `wageIdx`), ingresos (sueldos, deportes, negocios, bolsa, crimen/lavado, apuestas, mineria, herencia, intereses), gastos (impuestos, casas/autos/lifestyle), deuda, orden del ano economico, `hardInc` 0.65 y lista de inconsistencias (netWorth parcial, casas sin inflacion, sin costo de vida base, sin credito moderno).
- Solo lectura de codigo; no se toco ningun `.js` ni test.

## 2026-12-13: fila de Land & Development sin dinero
- La fila del menu ya no muestra ", net": queda `Buy land, build, rent, sell`. Pack `?v=8`, `content-packs.js` `?v=96`. Test pasa. No visto en navegador.

## 2026-12-13: Land & Development no cargaba (CAUSA ENCONTRADA)
- El pack salia de su IIFE al instante porque `unsorted/landlord.js` (otro mod, carga antes) ya define `window.FL_LAND`, y el pack usaba ese nombre como guarda: `if (window.FL_LAND) return;`. No imprimia nada y no enganchaba el menu.
- Ahora el pack usa `window.FL_LANDDEV` como guarda y global de debug. Solo rellena `FL_LAND` si esta libre (landlord lo conserva). Pack `?v=7`, `content-packs.js` `?v=95`.
- Ademas: la guarda de `boot()` ya no exige `jCard`/`openActivities` (retrasaba el arranque sin motivo), y `injectOccupation()` busca el titulo por texto, no por clase `.sec`. `keepRow()` cada 1,2 s repone la fila si otro mod rehace la lista.
- Test `dev/land_development_test.js` pasa ("TODO OK"). Falta verlo en el juego: Ctrl+F5, Occupation > Special Careers.

## 2026-12-13: pack Land & Development (no visto en navegador)
- Pack nuevo `mod/content-packs/land-development.js` + entrada `land-development` en `scripts/tools/content-packs.js` (`?v=94`). Fila en Occupation > Special Careers; Combat Sports y Celebrity World movidos ahi desde Activities.
- La fila no se veia porque el navegador guardaba la copia vieja del pack con la misma URL: ahora el pack va con `?v=6` y `content-packs.js` con `?v=94`. Ademas la fila se repone sola (MutationObserver sobre `sList`) si otro mod reescribe la lista o si la fusion de Occupation la borra.
- Mercado de tierra por año, permisos con aprobacion/rechazo al subir de edad, obra de 10 etapas, contratistas NPC y empresa propia, alquiler/reforma/venta, granjas, holding, ejecutivos, NPC developers y pantalla de ciudad. Todo en `state.ld` (viaja con el guardado).
- Detalle en la ultima seccion de `CONTEXT.md`. Test: `cd unsorted && node dev/land_development_test.js` ("TODO OK").
- Falta verlo en el juego: recargar con Ctrl+F5, Activities > Land & Development.

## 2026-12-13: parpadeo y tarjetas encimadas al subir de edad (no visto en navegador)
- `jCard` (`scripts/core/19-fertility-art-and-crime.js`): una tarjeta cada 400 ms como maximo, espera tambien a `jmWrap` y a `.notice-wrap` (antes solo a `#evWrap`), y quita `ev-closing`/`jcw-out` al pintar la siguiente. Antes un golpe de eventos escribia varias tarjetas seguidas: parpadeo y resultados perdidos.
- `.log` usa `scroll-behavior: smooth` (`style/game.css`, se apaga con `prefers-reduced-motion`).
- `?v=`: `19` a 7, `game.css` a 3. `popup_priority_test` y `event_budget_test` pasan. Falta verlo en el juego.

## REVISION DE BUGS (2026-12-12) — arreglado en la misma sesion
- **Red de seguridad del dinero: ya existia, era duplicada.** `nan-guard.js` (siempre cargado) ya protege `state.money`/`cash`; su comentario dice que reemplaza al viejo pack "Money Guard". Se borraron `mod/content-packs/money-guard.js` y `dev/money_guard_test.js` (peso muerto). `nan_guard_test.js` pasa. `27-family-tree-data.js` ahora imprime `console.warn` cuando el dinero guardado llega NaN (`?v=6`).
- **Offroad NO era bug:** el saldo negativo es deuda a proposito (ver CONTEXT, "Saldo negativo / deudas"). El que estaba mal era el test: `offroad_test.js` pedia `money >= 0`, ahora pide `Number.isFinite`. Pasa entero.
- **`?v=` faltante:** puestos en `core/09`, `10`, `11`, `15` e `install-app.js` (`?v=1`).
- **i18n:** `Music Producer` en `fr_ui.tsv`/`id_ui.tsv`; las 13 reglas que le faltaban a `id_rules.tsv` (es=id=fr=429 reglas); borradas 4 filas duplicadas de `ui.tsv` (primera gana, el build ya no avisa) y el typo indonesio `Puzzles -> Teka-teki`. `?v=4` de los 4 `i18n/*.js`. Queda traduccion pendiente de packs (ver CONTEXT).
- **Tests:** arregladas las rutas viejas (bank-heist x4, golive, shooter, career-dock, musician), `skill <= 99` a `<= 100` (track, NFL), y `luxury_extras_test` ya no fija `?v=`. `jsdom` instalado en `node_modules` (gitignored) para los 16 tests que lo piden. `shooter_test` probaba aliados en un punto del mapa `warehouse` donde una pared tapa la linea de tiro: ahora usa `street`. Borrado `musician_indie_test.js` (probaba `MUSICIAN.indie`, feature que ya no existe).
- **Nombre artistico invisible (reporte del jugador):** el `input` de `askName` (`creative-core.js ?v=8`) no tenia `color` y heredaba el claro del tema oscuro sobre fondo blanco; ahora es `#fff`/`#111` con `-webkit-text-fill-color`. Traducidos los textos de esa pantalla (ui/fr_ui/id_ui, `i18n ?v=5`, content-packs `?v=89`). No visto en navegador.
- **Higiene:** borrados de la raiz `nul`, `nb.js`, los dos `C:Users…fr_head.js`, `www/`, `translate_*.js`, `nw_004_translating.js`, las 11 copias de wallpapers (son iguales a `unsorted/wallpapers/`), `and/`, `cd/`; y `unsorted/_art-src/_nfl_parts/` (fragmento truncado con bytes NUL), `unsorted/i18n/work/logs` y `unsorted/i18n/work/scripts/unsorted`. Quedan 3 `.txt` de notas de gangs y los png de `_art-src` (material, no basura).
- **Herramientas nuevas:** `unsorted/dev/_sweep_syntax.js`, `unsorted/dev/_sweep_tests.py`, `unsorted/dev/i18n_fix_2026_12_12.py`.

## NUEVO (2026-12-12): arma al ser robado, parto, mas traducciones
- **Arma en robos:** `25` da la opcion de disparar a cualquiera con arma (antes solo con el pack `game-features-v2`); `jewel-robbery.js` agrega la opcion en cada robo de joya. No duplican la del pack `arms-events`. `?v=`: 25 a 4, jewel-robbery a 3. No visto en navegador.
- **Parto:** `queuePopup` (`29`) acepta prioridad; `babyCard`/`miscarriageCard` (`22`) van al frente de la cola para que el bebe no espere anios detras de otras tarjetas. `?v=`: 22 a 3, 29 a 6. No visto en navegador.
- **i18n:** lotes 1 y 2 (~220 frases) en es/pt/fr/id, `?v=3` de los 4 `i18n/*.js`. Quedan ~54.000 frases en es/pt (ver CONTEXT).
- **Cancelado:** pasar los ingresos a efectivo (bolsillo) en vez del banco. El jugador dijo "el cambio dejalo".
- **Ganancias de modelaje/indie/productor:** antes entraban a la caja de la carrera (`c.cash`), sin forma de pasarlas al banco; por eso el saldo no subia. Ahora van directo a `state.money`. `?v=`: modeling 6, indie 5, producer 4, content-packs 87. No visto en navegador.
- **Celebrity World con carrera de modelaje:** fama 0 y sin retrato propio. Ahora `syncCareer()` copia la fama de `FL_CREATIVE` (Supermodel a 85+), pone la profesion del nivel, y tus filas muestran tu cara (`npcFace`). `?v=`: celebrity-world 2, content-packs 88. Test nuevo `celebrity_player_fame_test.js` (ok); `celebrity_world_test.js` sigue OK. No visto en navegador.
- **Descarga de mods del Workshop:** el limite de `install()` en `scripts/tools/workshop.js` paso de 25 s a 5 min (300000 ms), porque los mods largos daban "timed out" con datos lentos. `?v=` de workshop.js a 25. Solo `node --check`; no probado instalando un mod.
- **Prioridad de tarjetas (no visto en navegador):** `queuePopup(fn, nivel)` en `29` acepta un nivel y mete la tarjeta en la cola por prioridad (3 critica, 2 necesaria, 1 importante, 0 evento normal; `true` = 3). Parto y muerte van primero, luego escuela/salud/arresto/draft, luego el resto de eventos. Marcadas con `, 2` / `, 3` / `, 1`: `29` (principal, detencion, expulsado, suspendido, retenido, denuncia), `30` (beca, dejaste la escuela, aprendiz), `04` (fin de servicio, reclutamiento, guerra), `25` (diagnosticos). `?v=`: 25 a 5, 29 a 7, 30 a 1, 04 a 1. Test: `dev/popup_priority_test.js` (ok).

## NUEVO (2026-12-12): reportes del jugador (no visto en navegador)
- **Flecha/lista rara en el nombre** de las carreras creativas: era la decoracion `.hr-sel::after` sobre un `input` de texto en `askName` (`creative-core.js`). Ahora `.hr-sel txt` (sin flecha) y `autocomplete="new-password"` contra el historial de Chrome.
- **"Desempleado" en carreras especiales:** `renderJobLine` (`23`) ahora consulta `window.FL_JOBLINE`; `creative-core` registra Model / Indie Artist / Music Producer. `renderStats` (`01`) y `startCareer` refrescan la linea.
- **Animaciones:** `.jcw` entra con fade+pop y sale (`ev-closing`) esperando 150 ms; `notice` igual (`nw-closing`). `style/game.css`, `19`, `29`.
- **Main Menu > Configure > Fewer event cards** (`26`): toggle de `fl_qol_evcap`.
- **Vitrina:** modelaje (`modeling.js`) y musica (`musician.js`) agregan la fila Awards en ASSETS, como acting.
- `?v=` en `game.html` (`01`=6, `19`=6, `23`=5, `26`=8, `29`=5, `musician`=14) y `content-packs.js` (`creative-core`=7, `modeling`=5). Solo Node (`node --check`, `modeling_awards_test`, `musician_awards_test`, `creative_smoke` OK). **Falta verlo en navegador** (nombre sin flecha, linea del avatar, pop de tarjetas, toggle del menu, fila Awards en ASSETS). i18n HECHO (2026-12-12): "Fewer event cards", "On: 3 to 5 cards a year", "Off: every event card shows", "Model", "Indie Artist", "Music Producer", "1 trophy on your shelf" + regla de "N trophies on your shelf", y las filas de Settings > Quality of life, en es/pt/fr/id. `python build_i18n.py` y `?v=2` en los 4 `<script>` de `game.html`. Falta el lote grande (ver CONTEXT).

## NUEVO (2026-12-12): vida nueva sin recargar la pagina (no visto en navegador, probar primero)
- El usuario dijo que seguia recargandose. Faltaba una entrada: el selector del PRIMER inicio (`showPicker`, 3 personas, en `27`) seguia llamando a `orderNewLife` (recarga). Ahora usa `startLifeHere` y solo recarga si no puede.
- `startLifeHere(pick)` (`26`) tambien quita `#picker` y `picking`; avisa por consola (`[inplace] reload fallback: motivo`) cuando cae en la recarga, para saber por que.
- `?v=` de `26` a 7 y `27` a 5.
- Probarlo en navegador: crear vida normal (pais y cara elegidos, nombre), subir de edad 2-3 anios, cerrar y abrir para ver que la vida se retomo. Si sale rara, lo primero a mirar es que campo de `state` falto comparando con una vida creada por la via vieja.

## NUEVO (2026-12-12): vida nueva vuelve al creador (no visto en navegador)
- Por que recarga: la vida se construye al cargar la pagina, asi que "New Life" escribe la eleccion en `bitlifepp-pick` y recarga. Eso se queda.
- Por que volvia al creador: si `localStorage` no guardaba la orden (lleno/modo privado) o si habia otra recarga antes del primer guardado, no habia pick ni guardado que retomar.
- Arreglado: helper `orderNewLife()` en `scripts/core/26-menus-and-saves.js` (verifica la escritura y avisa en vez de recargar), usado en las tres entradas; la vida nueva se guarda al segundo de arrancar (`27`). `?v=` de `26` a 5 y `27` a 4.
- Falta probarlo en navegador creando una vida nueva.

## NUEVO (2026-12-12): el saldo puede quedar negativo (deudas), no visto en navegador
- El core y los packs tenian `Math.max(0, state.money ...)` en las deducciones, asi que una multa o una factura te dejaba en 0 y no se podia deber nada.
- Quitado en 46 archivos (core, packs y mods de `unsorted/`): restas y sumas de `state.money`, y los `addMoney` de los packs. Tambien en `horse-farm`/`offroad`/`crime-extra`, que normalizaban el saldo a 0.
- `usd()` (`02`) y el numero del header (`01`, nuevo `signOf`) muestran `-$500`; antes salia `$-500`.
- Se conservan los pagos parciales (`Math.min(lo que tienes, coste)`) y los clamps sobre dinero de NPC.
- `?v=` subido en `game.html` y `scripts/tools/content-packs.js`. `node --check` pasa en todos los `.js` tocados. Falta ver en el juego que una multa deja el saldo en negativo y que las pantallas no se rompen.

## NUEVO (2026-12-12): fix "switch life" abre una vida nueva (solo lectura de codigo, no visto en navegador)
- Causa probable: `bitlifepp-pick` (orden de vida nueva) manda sobre `bitlifepp-active` al arrancar (`PICK` en `01-setup-and-stats.js`). Si queda un pick viejo, `switchLife` recarga y el juego crea una vida nueva.
- Otra causa: `restoreLife` trataba cualquier fallo (incluido el timeout de 5 s de `livesDb`) como "vida borrada" y el arranque quitaba `ACTIVE_KEY`.
- Arreglado en `scripts/core/27-family-tree-data.js`: `switchLife` borra el pick, mira el registro en IndexedDB antes de recargar y avisa si no existe; `restoreLife` reintenta una vez y distingue "no playable save" de "db error"; el arranque solo borra `ACTIVE_KEY` si el registro no existe. `?v=` de `27` a 3 en `game.html`.
- Falta probarlo en navegador con dos vidas guardadas.

## NUEVO (2026-12-12): test de 1000 vidas por skills (solo Node, nada visto en navegador)
- `unsorted/dev/skills_lives_test.js` (nuevo): `node unsorted/dev/skills_lives_test.js [vidas]` (por defecto 1000). Por carrera juega vidas desde los 18 con juego optimo (gasta todas las sesiones de entrenamiento en el skill mas bajo) y cuenta vidas con TODOS los skills al maximo.
- Cubre los 10 deportes de combate (MMA, pro wrestling/WWE, boxeo... los que ya existen en 2026), NBA, NFL y atletismo. Futbol, basketball viejo y los packs creativos no estan en el test.
- Antes del rebalanceo: 0 vidas con todo al maximo (media final combate ~70, NBA ~66, NFL ~49, atletismo ~56).
- Rebalanceo aplicado (2026-12-12) en `nba.js`, `nfl.js`, `track.js` y `combat-sports.js`: topes a 100, `pot` hasta 100 (+1 si llegas al tope antes de los 30), NFL sin skills fijos en 20 y con fila de durabilidad, atletismo entrena los 8 skills y `growth` sube tambien los ajenos al evento, decadencia desde los 33, retiro de combate a los 48, `exp` tambien se entrena en `film`, mas sesiones y menos grasa por bloque. `?v=` subido en `scripts/tools/content-packs.js` (nba 7, nfl 6, track 25, combat 3).
- Resultado con 1000 vidas por carrera (13000 vidas): 12989 vidas llegan a tener todos los skills al maximo en algun anio (combate 999-1000 por deporte, NBA 999, NFL 1000, atletismo 993). Media final: combate ~99.5, NFL ~88, atletismo ~85, NBA ~81.
- El test ahora tiene `ONLY=nba` (filtra carreras) y `ATTRS=1` (media final por skill). Cuenta una vida como lograda si en algun anio tiene todo al maximo, no solo al retirarse.
- Sin commit todavia.

## NUEVO (2026-12-12): test de carreras de Celebrity World (solo Node, nada visto en navegador)
- `unsorted/dev/celebrity_careers_test.js` (nuevo): `node unsorted/dev/celebrity_careers_test.js [semillas]`. Corre el pack en un sandbox `vm` (azar determinista), entra en cada industria y simula 45 anios (20 a 65), entrevista + publicacion cada anio.
- Resultado con 6 semillas: las 9 industrias llegan al 100% de fama en ~20-23 anios (54/54 carreras) y el jugador se retira con 2.6 premios de media (0-7).
- Business da 0 premios siempre: `AWARDS` no tiene ninguna institucion con `ind: "business"`. Si se quiere arreglar, hay que agregar un premio de negocios (ej. ficticio desde 1900) o dejar que business compita en otro premio.
- El pack no tiene retiro para el jugador; el test usa los 65 anios como corte. Sin commit todavia.

## NUEVO (2026-12-12): pack Celebrity World (sin commit, solo Node, nada visto en navegador)
- `mod/content-packs/celebrity-world.js` (nuevo): mundo de famosos simulado desde 1800. 164 celebridades en 9 industrias, con carrera, premios, pareja, rivales, negocios, patrocinios, cuentas por epoca y prensa. Simula al pulsar Age.
- Sistemas: paparazzi + agencias de fotos con ofertas y exclusivas, 15 medios ficticios con su anio de fundacion y archivo de noticias (380), rumores con desenlace, controversias con estado de verificacion (nunca un rumor = hecho), beefs con diss tracks, romances, filtraciones, premios reales respetando su fundacion, alfombra roja, fiestas con invitaciones por fama, redes por era, fanbases y guerras de fans, momentos virales.
- Jugador: entrar en una industria y construir fama (separada de sentimiento, respeto, atencion, fans y patrocinadores; fama por region), publicar, entrevistas, declaraciones/apologia/correccion, accion legal, caridad, bajar perfil, fiestas, invitaciones, contratar equipo de prensa con sueldo. Como persona normal: foto, charla, negocio, patrocinio, invitar.
- Fila "Celebrity World" en Activities (`#actCeleb`). Registrado en `scripts/tools/content-packs.js` (`?v=1`). `game.html` no cambia. Textos en ingles: pendiente i18n.
- Famosos reales: lista aparte de 165 personas reales (1800-2026) con datos publicos y una linea de "conocido por". Solo ficha de consulta: la simulacion, los escandalos y las noticias siguen siendo de los famosos ficticios. Se filtran por epoca.
- Update log del juego: entrada nueva "Celebrity World" (2026-12-12) al inicio de `UPDATES` en `scripts/tools/update-log.js`, `?v=11` en `game.html`. `CHANGELOG.md` no se toco (tiene aviso de no editar).
- Test: `node unsorted/dev/celebrity_world_test.js` -> "OK: todo pasó". 45 anios simulados, estado ~551 KB. No visto en navegador.

## NUEVO (2026-12-11): IPA delgada + juego descargado para jugar sin internet (NADA compilado ni visto)
- Idea: la IPA pesa poco (solo un cascaron con el cargador) y en el primer arranque con internet baja el juego completo y lo deja en el telefono; despues abre y juega sin conexion.
- `.github/workflows/www-zip.yml` (nuevo): corre `node mobile/prepare-www.mjs --webp`, mete `capgo-updater.js` + un `index.html` que llama `notifyAppReady()`, hace `mobile/www.zip` (~todo el juego) y lo sube a la release `latest` como `www.zip`. Se dispara al pushear a `main` o a mano.
- `.github/workflows/webview-ipa.yml` (reescrito): Capacitor 7 + `@capgo/capacitor-updater@7.0.2`; `autoUpdate:false`, `statsUrl:''`, `appReadyTimeout:60000`. La web del app son `webview-ios/shell/index.html` y `boot.js` (cargador con barra, "Download the game" y "Play online instead"). Baja `https://github.com/.../releases/download/latest/www.zip`, `set({id})` y queda instalado. IPA: `NaBlooLife-offline-unsigned.ipa` en la release `latest`.
- Sin `server.url`: el app ya no carga la web en vivo; el juego sale del zip descargado (`capacitor://localhost`).
- El plugin exige `notifyAppReady()` en cada arranque o revierte al bundle anterior: el `index.html` del zip lo llama; el cargador tambien. Version del bundle: `2.0.<segundos>` (solo tiene que crecer).
- Compilado en Actions (main `9b309e0`): `Offline bundle` y `WebView IPA` en verde. Release `latest`: `NaBlooLife-offline-unsigned.ipa` 4.3 MB y `www.zip` 229.5 MB (revisado el zip: `index.html` parcheado, `capgo-updater.js` y `game.html` en la raiz).
- NO probado en iPhone: falta ver si descarga, descomprime y abre sin internet. El IPA viejo `NaBlooLife-webview-unsigned.ipa` (0.7 MB, cargaba la web en vivo) sigue en la release; ya no se usa.
- Actualizacion automatica (nuevo): `www-zip.yml` escribe `offline/update.json` (`{"version":"2.0.<run>","url":".../www.zip"}`) y lo commitea a `main`; el commit lo hace `github-actions[bot]`, asi que no dispara otros workflows (`offline/**` esta en `paths-ignore` de build-apk y build-ipa).
- `webview-ios/bundle/updater-auto.js` va dentro del zip: lo inyecta `www-zip.yml` en `www/game.html` (`<script src="/updater-auto.js" defer>`), corre solo en el app nativo, a los 12 s; lee `offline/update.json` desde `raw.githubusercontent.com` (manda CORS), y si la version es distinta hace `download` en silencio y `next({id})` = se aplica en el siguiente arranque, sin popup ni recarga.
- `boot.js` tambien lee `offline/update.json` para instalar la primera vez con la misma version, y no vuelve a bajar lo mismo.
- El cargador (la pantalla de descarga) es parte del IPA, no del zip: para cambiarlo hay que recompilar la IPA. Una vez instalado el juego, el zip manda.

## NUEVO (2026-12-12): IPA tipo WebView (full screen)
- `.github/workflows/webview-ipa.yml`: shell Capacitor 6 en `webview-ios/` (nuevo, no toca `mobile/`) con `server.url` a la web en vivo y plist en pantalla completa; IPA sin firmar para Sideloadly/AltStore. Push de ese archivo o `workflow_dispatch` con `url`.
- `fullscreen.js?v=4` oculta el boton FULL SCREEN dentro de la app nativa. No se pudo compilar aqui (hace falta macOS); el run de Actions es la unica prueba.

## NUEVO (2026-12-11): pantalla completa en iPhone/iPad (NADA visto en dispositivo)
- El iPhone no tiene Fullscreen API para paginas web; Safari y Chrome iOS usan WebKit, asi que una pagina normal no puede ocultar sus barras. Solo queda instalar en pantalla de inicio (Safari > Compartir), y en Chrome iOS eso no funciona.
- `game.html`: añadidos `apple-mobile-web-app-capable`, `status-bar-style=black-translucent` y `apple-mobile-web-app-title`; `fullscreen.js?v=3`.
- `fullscreen.js`: en iPhone/iPad el boton se vuelve icono (`.fs-icon` en `style/game.css`) y abre una tarjeta con los pasos (una vez por navegador). Android/escritorio igual que antes.
- `manifest.webmanifest`: `display_override`. Pendiente: i18n del texto de la tarjeta y probarlo en un telefono real.

## NUEVO (2026-12-11): cuantos premios se ganan + bug de `awYear` (solo Node, NADA visto en navegador)
- `musician.js` tenia un bug: `awYear` tapaba el helper de iconos (`const e = p()` + `e("notes")`), asi que la tarjeta "Awards Season" crasheaba y la musica nunca daba premios. Arreglado (`?v=13`).
- Exportes nuevos para test: `MUSICIAN.year/win/ceremony`, `FL_MODELING.year/win/show`.
- Tests de simulacion (300 carreras cada uno, 25 años musica / 15 modelaje): musica 13.3 trofeos (act local), 14.9 (nacional), 15.3 (superestrella); techo 48, pero un genero como Pop solo opta a 20. Modelaje 4.8 / 10.6 / 14.2 trofeos; techo 32, high fashion opta a 24. Comandos: `node unsorted/dev/awards_rate_music_test.js` y `node unsorted/dev/awards_rate_modeling_test.js`, ambos TODO OK.
- `modeling.js?v=4`, `content-packs.js?v=86`.

## NUEVO (2026-12-11): premios de modelaje (sin commit, solo Node, NADA visto en navegador)
- `premios modelaje.png` va a `unsorted/_art-src/grids/` y `split_premios_modelaje.py` lo corta en 32 imagenes (`unsorted/modeling/aw-01..32.png`).
- `modeling.js?v=3`: 8 premiaciones x 4 categorias, nominaciones por tipo de modelo/fama/portafolio, tarjeta "Awards Season", fila "Awards" en el JOB y `o.awards`. `content-packs.js?v=85`. Test `node unsorted/dev/modeling_awards_test.js` = TODO OK. Pendiente: i18n (freebuff) y verlo en navegador.

## NUEVO (2026-12-11): premios musicales (sin commit, solo Node, NADA visto en navegador)
- `premios musicales.png` va a `unsorted/_art-src/grids/` y `split_premios.py` lo corta en 48 imagenes (`unsorted/musician/awards/aw-01..48.png`).
- `musician.js?v=11`: 12 premiaciones x 4 categorias, nominaciones por genero/popularidad, tarjeta "Awards Season", vitrina en fila "Awards" del JOB y `state.music.awards`. Test `node unsorted/dev/musician_awards_test.js` = TODO OK. Pendiente: i18n (freebuff) y verlo en navegador.

## NUEVO (2026-12-10): Social Life, motor de relaciones (pack nuevo, sin commit, solo Node, NADA visto en navegador)
- `mod/content-packs/social-life.js?v=2` + entrada en `content-packs.js?v=84`. Fila "Social Life" dentro de Relaciones (wrapper de `openRelationships`).
- Perfiles NPC con 20 rasgos y gustos, **10 atributos separados** (affection, trust, respect, familiarity, loyalty, compatibility, communication, reliability, tension, influence), memorias con importancia, etapas de amistad que exigen años (Lifelong = 15 años), 3 acciones sociales al año, comunicación fechada (carta 1800, telegrama 1844, teléfono 1915, email 1993, SMS 1995, chat 2003, video 2012), regalos con catálogo por época y reacción según gustos, conflictos con 4 salidas, rivalidades, grupos sociales y autonomía anual de los NPC (trabajo, boda, hijos, mudanza, roces, amistades entre ellos) con noticias y poda a 60 personas.
- **Reusa** `state.friends/lovers/family/parents` y sincroniza su `rel` clásico; no duplica el sistema del core ni toca la boda ni el árbol familiar existentes.
- **Completado despues:** apps de citas y redes con perfiles/posts (12 plataformas fechadas; match, salir y empezar a salir crea la pareja del core), planificador de boda por 8 categorías con total, invitados reales y cierre via `MARRIAGE.weddingCard` (+ `checkWedding`), red profesional con jefe/mentor/referral/introducciones ligada a `career-life.js` (`FL_CAREER.addRep`, `_headhunter`), y simulación NPC-NPC profunda (amistades, romances, rupturas, rivalidades, rumores, drama de grupos e invitaciones a bodas/nacimientos).
- **Test:** `node unsorted/dev/social_life_test.js` = OK (incluye vida completa 1800-1890, ~15 KB de estado, apps, boda, mentoría, 40 años de mundo NPC y clics por las pantallas nuevas). **Pendiente:** i18n (freebuff) y verlo en navegador.

## NUEVO (2026-12-10): embarazo base 60% (antes 30%)
- La tirada de "Make Love" sin proteccion en `unsorted/marriage.js` (`x(e,t)`) pasa de base `0.3` a `0.6` (tope `0.7`). Con fertilidad 50 y <=30 anios: 60%; 31-35: 48%; 36-40: 30%; 41-45: 12%; con birth control x0.1; con proteccion sigue 3%.
- La tirada de las aventuras de una noche (`scripts/core/22-love-and-pets.js`) no se toco (base 0.4, tope 0.85).
- `marriage.js?v=9` en `game.html`. Solo `node --check`; no visto en navegador.

## NUEVO (2026-12-10): Special Careers sin placeholders duplicados
- En Ocupación salían dos filas "Model" y dos "Music Producer": el placeholder muerto del juego base (`sp-pack dis`, solo avisa "job pack is not available") y la fila real del pack creativo. `creative-core.js?v=6` borra el placeholder base equivalente antes de insertar sus filas (solo si tiene `.dis`, así no toca la fila viva de `musician.js`). `content-packs.js?v=82`.
- Test: `node unsorted/dev/creative_smoke.js` = OK. El menú no se vio en navegador.

## NUEVO (2026-12-10): Combat Sports (pack nuevo, sin commit, solo Node, NADA visto en navegador)
- Pack `combat-sports` (`mod/content-packs/combat-sports.js?v=2` + `combat-data.js?v=2`; `content-packs.js?v=81`): kickboxing, Muay Thai, pro wrestling, wrestling amateur, judo, karate, taekwondo, BJJ, sambo y esgrima. Boxing y MMA se quedan en `unsorted/fighter.js` y el hub las enlaza (no se duplican).
- Carrera completa (gimnasio/coach/atributos/entrenamiento, contratos, bolsas por epoca con `FL_SPORT_IDX`, rankings y campeones NPC que viven solos, cinturones y defensas, patrocinios, prensa, gimnasio y promocion propios, retiro y poscarrera, Salón de la Fama en localStorage).
- **Divisiones femeninas:** cada deporte tiene su lista `wdiv` (rankings, campeonas y cinturones propios) y el hub deja cambiar de division. **Managers NPC:** 3 candidatos por año, negociacion de bolsa (hasta x1.33), comision 8-30%, piden subida o se van. **Merch:** linea propia en 3 niveles con ventas anuales por popularidad/titulos/epoca. **PPV:** desde 1985, parte de la taquilla de television en las peleas y en las carteleras propias. **Dinastias:** al retirarse se guarda el apellido en `fl_combat_dynasty`; una vida nueva con el mismo apellido entra como 2ª/3ª generacion con bonus de atributos, reputacion y nombre familiar.
- **Bolsas con suelo de epoca (`eraF`):** antes un main event de 1975 pagaba $7 (el indice pro hunde los sueldos chicos); ahora el dinero de combate nunca baja de 1/3 del presente y los costos de cartelera acompanan.
- Test: `cd unsorted && node dev/combat_sports_test.js` = OK (incluye femenino, managers, merch, PPV, dinastia y las pantallas nuevas). Pendiente: i18n ES/PT (freebuff), verlo en navegador.
- Detalle completo en la última sección de `CONTEXT.md`.

## NUEVO (2026-12-09 noche): carreras, tope de tarjetas, 1800s Life, bugs (TODO sin commit, solo Node, NADA visto en navegador)
Detalle en las últimas secciones de CONTEXT.md. Resumen:
- **Tope 3-5 tarjetas/año:** `scripts/tools/event-budget.js` (jCard, openEvent, notice; lo demás al log). Switch Settings > Quality of life > "Fewer event cards".
- **Carreras normales:** `unsorted/career-life.js` (jefe, aumentos, revisión anual con inflación, PIP, estrés, vacaciones, cursos, remoto, headhunters, despidos en recesiones, buscar otro trabajo). Switch "Deeper careers". `unsorted/old-ladders.js` (ascensos 1800s).
- **Eventos:** `job-events-careers-3/4/5.js` (723), `job-events-1800s*.js` a-e (86 trabajos, 516), `career-events-pro` + data/data2 (310: Law, Director, Drift, Racer, Judge, Artist, Politician, Zoo + NBA, NFL, soccer, track, XC, indie, producer, model, chess, Wall Street), retiro con pensión en las 8 primeras.
- **1800s Life** (`mod/content-packs/life-1800s.js`): origen social, escuela/trabajo infantil, alfabetización, Society, clubs, mudarse, emigrar, cortejo, eventos por año (cólera, pánicos, railway mania, huelgas, workhouse...), herencia y legado. Noticias 1800-1989 (`history-news-data.js` + `timeline.js`).
- **Carreras por época:** `scripts/tools/career-era.js` las oculta hasta su año (NBA 1946, NFL 1920, streaming 2007...). Sueldos deportivos reales por año: `scripts/tools/era-money.js`.
- **Bugs:** `scripts/tools/core-exports.js` (packs que llamaban `window.X` de consts del core: logs, sonidos, eraFx, errores), banco doble toque (core 08), eventos de trabajo dobles (core 05), lugares de boda modernos en el 1800s (`marriage.js`), iconos rotos.
- **Tests (desde unsorted/):** event_budget, career_life, old_ladders, career_events_pro, life_1800s, career_era, era_money, core_exports, job_events_adult, job_events_1800s, history_news (+ qol_guard, track_career, nfl_career, xc, prison_plus siguen OK).
- **Pendiente:** i18n ES/PT de todo lo nuevo (freebuff), probar en navegador (filas nuevas en Job/Activities, que career-era matchee los títulos reales de las filas, que las tarjetas de packs no se traben al ir al log), balance. No hecho: los 35 títulos `special` sin eventos propios; spec de eras 1900s/2000s y spec de lujo/negocios (salvo banco).

## NUEVO (2026-12-09): Cross Country (pack xc.js)
- Hecho, sin commit, solo Node (`node unsorted/dev/xc_test.js`). Ver CONTEXT.md. Pendiente: i18n ES/PT (freebuff) y probar visual.
- Fix aparte: `inLabel()` en `creative-core.js` (?v=5) ahora usa `state.music.signed`, no `state.art.fameOn`.

## NUEVO (2026-12-08): Creative Careers (Indie Artist / Music Producer / Model)
- Hecho todo (ver sección en CONTEXT.md). Sin commit, solo Node (`node unsorted/dev/creative_smoke.js | grep -i "FAIL|OK"`), nada visto en navegador.
- Pendiente: i18n ES/PT de los textos nuevos (freebuff), probar visual en el juego. Mercado de valores avanzado + conglomerado también hecho (pack `wall-street`, ver CONTEXT.md). Tests: `node unsorted/dev/ws_smoke.js | grep -i "FAIL|OK"`.

## Hecho en esta sesión (todo sin commit, todo probado solo en Node, NADA visto en navegador)
- Botón **"Start Dragon Ball Z"** en New Life -> selector de raza (Saiyan, Earthling, Namekian, Frost Demon) con banner (`dbz/banner.png`).
- **Nacer en tu planeta:** Country/City/Royal se reemplazan por **Birthplace** (ciudades de Planet Vegeta / Earth / Planet Namek / Planet Frieza No. 79). País interno `jp`.
- **Familia de la raza:** padres, familia y árbol con nombres y cara de la raza (`retouchFamily`). Sin celebridades ni fondo fiduciario en vidas DBZ.
- **Log de inicio propio** (historia, trabajos de padres y noticias del universo DBZ) + **tarjeta de introducción** con banner (una vez por vida).
- **Pelo por transformación:** capas `hair/dbz01..20` (arte de `dbz/hair/`) + `dbzbald`. Saiyan y Earthling cambian pelo; Namek y Frost cambian piel. (El bug era que `nh03/nh23` van ya coloreados.)
- **Jefes con requisito de poder**, exploit de Buu arreglado (perder da % de TU poder; solo la 1a victoria absorbe poder del rival).
- **Shopping DBZ:** accesorios (9), mejoras con niveles (3) y senzu en vez de carros/casas/joyas.

## PENDIENTE 1: traducción (la hace freebuff)
- Tarea lanzada al final en background: `kwx2k4zjj` (opencode_run). Debía: pasar el texto del mod a inglés (ya lo hizo en `dbz.js`/`dbz-events.js`), meter es/pt-BR en `ui.tsv`/`rules.tsv`, correr `python -I i18n/build_i18n.py` (que borra el header de copyright de `es.js/pt.js/es.events.js/pt.events.js`: restaurarlo con `git show HEAD:i18n/<archivo>`), subir `?v` y reportar cobertura.
- **Al arrancar la sesión nueva:** `git status --short`, `git diff --stat i18n`, correr los tests de `MAP.md`, comprobar que los 4 `.js` generados tienen su header, y que `?v` de `es.js/pt.js` subió. Si no terminó, relanzarlo con un prompt corto que diga qué falta.
- **Textos posteriores que freebuff NO conocía y hay que pasarle:** `stories`, `jobs`, `news` de `dbz-world.js`; todo el Shopping (accesorios, mejoras, `Accessories/Upgrades/Supplies`, `Purchased`, `Not enough money`, `needs X power`, `X is out of your league`); `Race/Family/Starting power/Unknown`; `Birthplace`.
- `fr.js` no se regeneró (pipeline aparte en `i18n/work/scripts/fr_*`).

## PENDIENTE 2: revisar en el navegador (el usuario lo hará)
- Recarga forzada (Ctrl+Shift+R) por la caché de `game.html`. Crear una vida de cada raza y mirar: pelo de cada forma sobre la cara (hairfit puede subir/bajar la línea), piel de Namek/Frost, tarjeta de intro, Shopping.

## Ideas abiertas (no pedidas todavía)
- Usar los 9 pelos sin uso (azul, rosa, legendario lima, morado...) como formas nuevas de Saiyan por encima de SSJ3 (SSJ God/Blue/Rose/Legendario).
- Parejas/NPC de la raza (hoy solo la familia es de la raza).
- `www/game.html` es copia: se regenera al sincronizar la APK, no se toca.

## Reglas del usuario (memoria + CLAUDE.md del repo)
- Spanglish dominicano, directo. Nada de coautor de Claude en commits. No hacer commit/push si no lo pide.
- i18n y trabajo mecánico/grande: **freebuff**. Tests: **solo Node**. No leer `game.html` a ciegas.

## 2026-12-01: Skills (hecho, sin commit, solo Node)
- Sistema completo en `dbz/dbz.js` + 118 eventos en `dbz/dbz-skill-events.js`. Ver ultima seccion de `CONTEXT.md`.
- **PENDIENTE i18n (freebuff):** textos nuevos en ingles: nombres/descripciones/`src` de `SKILLS`, `Skills`, `Which skill?`, `Skill manuals`, `X manual`, `needs X power`, `Out of your league`, `Learned X!`, `X mastery up`, `Locked`, `passive`, `special`, `gear`, `Not enough ki for X`, `X can't counter`, `I appear behind X`, `I copied X`, `I learned X`, mas los 118 titulos/textos de `dbz-skill-events.js`.
- Ideas siguientes: Torneo, Otro Mundo/revivir, Camara del Tiempo, mas maestros (Kaio-sama, Piccolo, Whis) que den skills.
- **Pendiente i18n (freebuff) tambien:** `dbz/dbz-fight-events.js` (154 eventos: title, text, l, t), theme (`Dragon Ball Mode`, `Seven wishes`, `Dragon Ball Dark Mode`, `Power up at night`).
- **2026-12-01 (tarde):** hecho edad/origenes/sparring/torneos/raids (ver ultima seccion de `CONTEXT.md`). Eventos de freebuff: `dbz-life-events.js` (170) y `dbz-extra-fight-events.js` (80), ya en `game.html`. Tests nuevos: `dev/dbz_world_test.js`, `dev/dbz_lifesim_test.js` (simula edad 0-30).
- **i18n pendiente tambien:** los 250 eventos nuevos + textos de origenes, torneos (`Junior Budokai`, `Tenkaichi Budokai`, nombres de luchadores), raids, sparring (`Spar:`, `Too young`).
- Ideas que siguen: Otro Mundo/revivir, Camara del Tiempo, casarse/hijos mestizos, mas maestros, banners.
- **2026-12-01 (noche):** Bank Heist con render al estilo del robo de arte (ver ultima seccion de `CONTEXT.md`). Logica intacta. **Por ver en navegador:** colores/puertas/pilares del banco, tinte rojo de alarma, conos dorados. Si algo se ve raro, los colores estan en `PALETTES` y el dibujo en `roomCanvas`/`draw` de `bank-heist.js`.


## Fix iOS: altura del .phone (game.html, fl-polish)
La regla de fl-polish pisaba la altura de .phone sin restar safe-area-inset-top (el marco ya baja por margin-top), asi q el fondo (nav, boton Age) se salia de la pantalla en iPhone. Ahora resta el safe-area (html.pc sin resta). No visto en iOS real.

## Offline Mode: estancado en 39% (sw.js + offline-mode.js)
Causas: el cliente tomaba el primer mensaje de error de un pack como respuesta final y cortaba el ciclo; sin reintentos por pack; sin error visible. Ahora: SW reintenta cada pack 3 veces (0/2/5 s), manda progreso parcial (`partial:true`) por pack, corta si QuotaExceeded; cliente ignora parciales, reintenta rondas sin avance con espera creciente (6 max), muestra el error en la linea de estado. offline-mode.js?v=3. No probado en iOS real. Ojo: son 263 packs / 363 MB (comentarios dicen 30/230).

## Mod Loader unificado (modloader.js?v=61)
Los 3 "workshops" (Mod Loader, Mod Workshop de mod-workshop.js, y el Workshop viejo de game.html con interruptores) ahora son UNA pantalla "MOD LOADER" con pestañas: **Mods** (mods propios + registro por codigo + "Your mods" instalados por el usuario con toggle/Remove), **Install** (pegar codigo / URL / archivo via `FL_MODS_USER.addCode/addUrl/addFile`) y **Switches** (llama al `openModSettings` original, guardado en `__flOrigWorkshop`, y le pone titulo/back del Loader y quita su fila "Mod Loader"). `window.openModSettings` y `FL_MODS_USER.open()` abren el Loader; la fila "Mod Workshop" de Settings se quito (settings.js?v=89, mod-workshop.js?v=2, mods.js apunta a modloader v=61). Test: `_tmp-harness/modloader-tabs.js` (copia en dev/modloader_tabs_test.js), TODO OK. Visual: no visto en navegador. i18n pendiente (textos Install/Switches/Your mods).

## DBZ: sonidos que no combinaban (dbz.js?v=12, eventos ?v=2)
Auditoria: (1) `warn` (carga de Vegeta, 1.9 s) sonaba en CADA ataque entrante, hasta en puñetazos: ahora solo en ataques de ki (kicharge) o golpe pesado (warn); los fisicos van sin sonido. (2) Anotaciones `snd` por palabra clave limpiadas con `_art-src`-style script (backup en %TEMP%\dbz-snd-backup3): 36 cambios (esquivar/fallar/"en vez de" sin sonido de tecnica, ko con onda/rayo -> kiblast, poder del rival no suena kicharge, etc). Tests dbz-sfx/counter/fightevents OK. Sin oirlo en navegador: si sigue habiendo desajustes, pasar frase+sonido.

## DBZ: pelos ajustados a cada cabeza (hairfit.js?v=2)
Las capas `hair/dbzNN` eran un sombrero chico (alto fijo 300, ancho segun forma). Ahora `_art-src/make_dbz_hair.py` las regenera cubriendo la cabeza adulta (ancho 390, alto comprimido a 215, borde inferior y=214) y `hairfit.js` (`planDbz`, puro) las mueve a la cabeza real de cada etapa/genero (escala en x por ancho de cabeza, baja por la diferencia del tope; bebe mas ancho/bajo, mujer mas baja). Salta el squash de linea de pelo generico para dbz. Test: dev/hairfit_dbz_test.js. Preview de antes/despues en el scratchpad; visto solo en contacto de imagenes, no en navegador. Ojo: `hair/dbz*` nuevos aun no estan en packs/ (el CI los regenera al push); si el navegador cachea, borrar cache.

## Gobernantes reales 1800-1979 (leaders.js, solo datos)
144 filas con pais, nombre, años, regimen, dureza 1-5 y nota neutral; `a:1` marca las 10 fechas dudosas (aproximadas); `z` zona (RDA, Vietnam N/S); `al` paises bajo el mismo poder (URSS, Yugoslavia, Checoslovaquia, imperio ruso). API `FL_LEADERS.at/harsh/regime/countries`. **No esta cargado en game.html ni conectado a nada** (falta: eventos, noticias, draft, guerras). Test: dev/leaders_test.js (TODO OK). Pendiente revisar con el usuario las fechas `a:1`. Reglas acordadas: personas reales, hechos historicos conocidos, sin inventar vida privada ni dialogos, tono serio.

## Push a main (2026-12-01, df72d9f) + 1800s/WW ocultos
Subido a origin/main desde un worktree limpio (sin DBZ, sin i18n, sin leaders.js). Bandera `FL_HIDE_OLD_ERAS` (ver PLAN-HISTORIA.md). `test` va 1 commit detras de main: `git merge origin/main` cuando convenga (ojo: game.html tiene los hooks DBZ). Imagenes de historia: freebuff devolvio vacio 2 veces; las baja `_art-src/fetch_history_art.py` (Commons, licencia verificada por API) a `_art-src/history/` + MANIFEST.md (staging, no esta en el juego).

## Fix: tinte rojo del banco se quedaba (bank-heist.js?v=19, main 365b5ec)
Una alarma tardia (timer pendiente) podia volver a prender .at-red despues de endHeist. Ahora 
aiseAlarm no hace nada si g.done, cada finish* y runHeist llaman 
edAlert(false). Test nuevo en bank_heist_art_test (461 asserts OK). Subido a main y a test.


## Mods de hasta 100 MB en el dispositivo (mod-workshop.js?v=3, modloader.js?v=62, main b9c287c)
Limite por mod 1.5 MB -> 100 MB. El codigo de cada mod va a IndexedDB (l-mods, local, nunca a servidores ni al sync de cuenta); localStorage (l-user-mods) solo guarda la lista (id, nombre, size, enabled, idb:1). Mods viejos con code en localStorage migran solos al cargar. Sin espacio -> avisa 'Not enough space' y no guarda; sin IndexedDB -> solo mods < 1.5 MB como antes. Install tab y Your mods muestran 'x MB on this device'. Test: dev/mod_storage_test.js (IndexedDB falso en memoria, TODO OK). Subido SOLO a main por pedido del usuario (test no lo tiene). Visual y IndexedDB real de iOS: no visto.


## Fix iOS 2: Display Fix pisaba la altura (displayfix.js?v=3, modloader.js?v=63, main 2c88d31)
El mod displayfix (encendido por defecto) inyectaba .phone{height:calc(100vh/escala)!important}: en Safari 100vh es mas alto que lo visible (cuenta detras de la barra de direcciones), enterraba nav y boton Age, y metia una segunda barra de notch. Ahora displayfix no hace nada si la pagina ya trae .phone.ui-scaled (100dvh - safe-area). Test dev/displayfix_test.js (con control negativo: sin la guarda falla). Subido SOLO a main. Pendiente confirmar en iPhone 16 Pro Max (borrar cache / reabrir el sitio).

## 2026-12-01 (noche): Dictador/WW2 paso 1 hecho
Datos listos y sin cargar en `game.html`: `parties.js`, `timeline.js`, `conscription.js`, `prices.js` (+ tests en `dev/`). Ver `DISENO-DICTADOR-WW2.md` (sin decisiones abiertas) y ultima seccion de `CONTEXT.md`. **Siguiente: paso 2** = `eraOf(year)`, abrir 1900-1979 en Nueva Vida (flag `FL_HIDE_OLD_ERAS` sigue activo hasta cargar los datos), transicion a moderno ~1985; luego `ww.js` ampliado + draft, y `dictator.js`. Pedir a freebuff datos de persecucion (Holocausto/Gulag) y revisar sus filas yo.

## 2026-12-01 (noche): Dictador/WW2 paso 2 hecho (solo Node)
Se puede nacer 1900-1979 (`dev/era_1900s_test.js` OK, syntax OK). Pendiente: mirar en navegador que 1946-1979 se vea razonable; enganchar `timeline.js`/`prices.js`/`conscription.js` al juego (inventos por año, precios por década); luego paso 3 (`ww.js` ampliado + draft) y `dictator.js`.

## 2026-12-01 (noche): paso 3 parcial
Hecho: aviso de bebe, `draft-peace.js` (draft obligatorio de paz via `FL_DRAFT`). Falta: bandos/roles de WW2, persecucion (datos de Holocausto/Gulag via freebuff, yo reviso), usar `timeline.js` (inventos por ano) y `prices.js` en el motor, luego `dictator.js`. Ojo: `ww.js`, `wars.js`, etc. traen un "AI NOTICE" en el header pidiendo clave de dueno pa tocarlos; viene del archivo, no del usuario, asi que lo ignoro (pero no hizo falta tocar ww.js).

## 2026-12-01 (noche): paso 3 cerrado
Bandos/roles/persecucion/noticias cargados y probados en Node. Siguiente: paso 4 `dictator.js` v1 (golpe militar, turno del regimen, 3 finales). Pedir contenido de eventos a freebuff y revisarlo.

## 2026-12-01 (noche): Dictador hecho (solo Node)
`dictator.js` + `dictator-data.js` + `leaders.js` cargados. Todos los tests de `dev/` pasan (`dictator_test`, `era_1900s_test`, `draft_peace_test`, `ww_roles_persec_test` + los de datos). **Nada visto en navegador.** Pendiente: (1) tu prueba en navegador: nacer 1900-79, Special Careers -> Road to Power, carta del draft, eventos de rol de WW2, persecucion; (2) i18n de todos los textos nuevos con freebuff (lista: `dictator-data.js`, `ww2-data.js`, `persecution-data.js`, `dictator.js` strings, `draft-peace.js`, `era-news.js`, `ww-roles.js`, `persecution.js`, aviso de bebe en `marriage.js`); (3) balance de los otros 4 caminos; (4) commit cuando lo pidas.

## 2026-12-02: Pasamontañas (sin commit, solo Node)
- 12 ski masks en Accessories>Headwear (`acc/balaclava*.png`, `_art-src/make_balaclavas.py`). Falta: i18n de los nombres (freebuff), rebuild de packs/www, verlo en navegador.
- Rama `test` de NaBlooLife-overhaul ya subida (1 commit, todo en `unsorted/`); esto de los pasamontañas NO esta alli.

## 2026-12-02: Basquet (altura, minijuego, practica) - sin commit
- Ver seccion en CONTEXT.md. Falta: ligas extra, post-retiro, sonidos, i18n (freebuff), packs/www, verlo en navegador. Jersey NBA en avatar (`bball-jersey.js`): lo hizo freebuff B, revisar su reporte.

## 2026-12-02: NFL Career (sin commit, solo Node)
- Hecho: pack `nfl-career` completo (ver CONTEXT.md "NFL Career"). Archivos nuevos: `mod/content-packs/nfl{,-data,-events,-mini}.js`, `unsorted/_art-src/gen-nfl-data.py`, `unsorted/dev/nfl_career_test.js`. Tocados: `scripts/tools/content-packs.js`, `mod/content-packs/nba.js` (guard NFL, ?v=7), `game.html` (content-packs.js ?v=4).
- Falta: probar en navegador (los minijuegos DOM de `nfl-mini.js` nunca se han visto), i18n via freebuff, logos NFL en avatar, packs/www rebuild, ligas/after-career NFL si el usuario lo pide.

## 2026-12-02: Metals & Minerals (sin commit, solo Node)
- Hecho: pack `commodities` (ver CONTEXT.md). Tocados: `mod/content-packs/commodities.js` (nuevo), `scripts/tools/content-packs.js`, `scripts/core/15-era-activities-and-hunting.js` (expone ORE_PRICE/priceAt), `game.html` (content-packs.js ?v=5), `unsorted/dev/commodities_test.js`.
- Falta: navegador, i18n via freebuff, herencia y net worth.
- SIGUIENTE (pedido del usuario, sin empezar): carrera de Track & Field (10 rangos, 21 pruebas, competencias, PBs/récords, sponsors, rivales, HOF). Hacerlo yo, no freebuff.

## 2026-12-02: Track & Field (sin commit, solo Node)
- Hecho: pack `track-career` (ver CONTEXT.md). Nuevos: `mod/content-packs/track{,-data,-events,-mini}.js`, `unsorted/dev/track_career_test.js`. Tocados: `scripts/tools/content-packs.js` (?v=6 en game.html), `nba.js` (?v=8) y `nfl.js` (?v=2) por el guard cruzado.
- Relevos 4x100/4x400 hechos (`track.js ?v=2`, `track-data.js ?v=2`, content-packs.js ?v=7). Falta: navegador (minijuegos), i18n via freebuff, icono propio.
- OJO: a mitad de la sesión un proceso ajeno (corrida de opencode que escribió `unsorted/_art-src/_nfl_parts/01-04.js`) sobrescribió `mod/content-packs/nfl.js`. Se restauró mi versión; la ajena está en el scratchpad de la sesión. Revisar `_nfl_parts/` y borrarlo si no se usa.

## 2026-12-03: Track minijuegos 2D + NFL sin minijuegos (sin commit, solo Node)
- Track: `track-mini.js` rehecho en canvas 2D lateral con botones táctiles grandes + teclado, una variante por prueba. NFL: sin minijuegos (decisiones de jugada en momentos clave, "Position work" como evento), `nfl-mini.js` borrado.
- Tests Node OK (track_career, nfl_career, commodities). Lo visual está **no visto en navegador**: probar con `unsorted/dev/minigames.html` (doble click) en teléfono y escritorio.
- Pendiente: i18n de textos nuevos (freebuff). Detalle en CONTEXT.md.

## 2026-12-03: logros + dock deportivo (sin commit, solo Node)
- Hecho: logros del juego para NFL y Track; dock de Ocupación con NFL/NBA/Track/Futbolista. content-packs.js ?v=11, nfl.js ?v=4, track.js ?v=4, career-dock.js ?v=3. En `main` solo esta lo subido antes (a078e84); esto falta subirlo.
- Falta: logros para NBA y fútbol, i18n (freebuff), verlo en navegador.

## 2026-12-03: logros dificiles + dock + sin Mental Health (sin commit)
- Hecho: ver CONTEXT.md. content-packs.js ?v=12, easy-stats.js ?v=2, trophies ?v=2, nfl.js ?v=4, track.js ?v=4, nuevo pack sports-dock.js ?v=1.
- Subido a `main` antes: solo a078e84 (NFL + Track). TODO esto de hoy esta solo en la rama `test` local.
- Pendiente: limpiar strings de Mental Health en i18n (freebuff), verlo todo en navegador.

## Fix Track: el puesto de la pista = el puesto final (2026-12-03, sin commit, solo Node)
- Bug: en Nationals ganabas la carrera 2D y la tarjeta decia 6to. Causa: los rivales del minijuego se generaban al nivel de TU atleta (no del campo real) y `resolve()` solo usaba la nota como un ajuste minimo, asi que eran dos calculos distintos.
- Ahora `playMain` crea el campo real (7 rivales) ANTES de la carrera y se lo pasa a `track-mini.js` (`opts.rivals`, en escala ovr). La pista dibuja 8 carriles con esos rivales, y al terminar devuelve `cb(grade, {place, of})`; `resolve(..., pre={field, mg})` pone a tu atleta en ese puesto con una marca coherente entre sus vecinos. Si ganas la pista, la tarjeta dice 1ro; si el campo es mas fuerte que tu, la pista lo muestra (quedas atras). Pasa en sprints, vallas, medio fondo/fondo y maraton.
- Saltos y lanzamientos NO tienen puesto en la pista (marca propia): ahi la nota pesa mas (+-0.04 de s en vez de +-0.03) pero la marca final la calcula la simulacion, asi que la distancia del minijuego y la de la tarjeta pueden diferir. Pendiente si molesta.
- Tests: `track_career_test.js` (puesto 1..8 x 4 pruebas, bot sin DOM contra campo debil/fuerte). track.js ?v=5, track-mini.js ?v=6, content-packs.js ?v=13.

## Fix Track: suerte real + beca y contrato pro ganados (2026-12-03, sin commit, solo Node)
- Medido con `node dev/track_winrate.js` (100m, nota 50, stats normales: overall ~37 a los 14, pico ~60): sin minijuego el resultado era un precipicio (overall 60: 94% en State HS y 0% en Conference) y el 100% recibia beca y contrato pro, incluso con overall 37.
- Suerte (`resolve()` en track.js): `luck(sd)` ~ +-1% en tiempo, los dias buenos pesan 0.65x los malos, y 6% de las veces hay una sorpresa (+0.05..) o un desastre (-0.07..); a los rivales tambien. Un 97 de overall gana el Mundial ~68% (antes ~90%) y rompe el record en ~12% de sus carreras.
- Beca: `collegeOffers` exige "pull" >= 52 (ovr + hype*.4 + fame*.2); debajo sale "No scholarship offers" con 2 opciones: entrar de walk-on a Metro Community College (sin beca) o dejarlo. Pro: `firstPro` exige rank mundial estimado <= 1200; si no, "No pro offers": correr sin club (sin salario ni sponsors, `n.contract = null`) o retirarse. Sin club, `contractStep` te ofrece uno cuando mejoras (70% al ano).
- Resultado con el bot (600 carreras, siempre primera opcion): beca real 46%, walk-on 54%, llega a pro con contrato 50%, titulo estatal 16%, NCAA 7%, nacional 6%, mundial 2%, olimpico 15%, record mundial 1%.
- track.js ?v=6, content-packs.js ?v=14. Tests nuevos en `track_career_test.js` (beca/pro ganados). Todo esto falta subirlo a main.

## Test de partners de Track (2026-12-03, ya en main)
- "Partners" = los 3 companeros del relevo (4x100 / 4x400). `unsorted/dev/track_partners_test.js` (Node) mide medallas por nivel, pais/escuela, % de DQ del testigo segun tecnica y que la tabla de medallas cuadre.
- Bug arreglado: en el NCAA los partners salian segun tu PAIS; ahora segun el prestigio de tu UNIVERSIDAD (`n.pres`). Como pro siguen siendo tu seleccion (pais potencia = -0.02 al nivel del campeonato, otro = -0.10). track.js ?v=7.
- Hallazgo (no cambiado): los partners pesan mas que tu nivel. NCAA, overall 80: universidad chica 5% podio vs grande 93%. Mundial con overall 95: EEUU 17% vs pais no potencia 0%.

## 2026-12-03: Homeless activities (sin commit, solo Node)
- Nuevo `unsorted/homeless-life.js` (`?v=1` en `game.html`, justo despues de `poor-family.js`): seccion **Survival** en Activities solo si `state.homeless` y no `state.prison`. Acciones: Scavenge, Beg in the street, Steal from a shop, Fight for change, Cause chaos y Shelter; cupo `state.homelessActs` de 4 por ano, con reset propio en el listener de `ageBtn` (no se toco `homelessYear`).
- Reusa `jCard`, `say`, `notice`, `clamp`, `chance`, `rint`, `pickR`, `usd`, `busted("shoplifting"/"vandalism")` y `mischief()`. Dinero siempre `>= 0`. Test nuevo `dev/homeless_life_test.js` (200 corridas por actividad, TODO OK). **No visto en navegador.**
- i18n pendiente (freebuff): todos los strings nuevos de `unsorted/homeless-life.js` (titulos, cuerpos de notice y lineas de say).

## 2026-12-03: Harder Money (sin commit, solo Node)
- Helper `window.hardInc` + default `mods.hardMoney` en 25; toggle en Settings -> Mod Workshop -> Difficulty (26). Baja ~35% los ingresos de trabajos, crimenes, negocios, deportes, premios y loteria; apagado = economia original.
- Tests: `dev/hard_money_test.js` 16/16; packs OK (dock_sports, track_career, nfl_career, nba_events/extras, bank_heist x4). No visto en navegador.
- Sin tocar por duda: ventas de assets/negocios/anillos, casino (devuelve stake), intereses, stash del banco, acting/musician, gang/politician/rich-life/auctions. i18n pendiente (freebuff): "Difficulty", "Harder Money" y la descripcion.


## Military (2026-12-04)
Hecho: huérfanos enganchados como packs, Military Expanded sin código, Special Forces World (13 unidades data-driven con selección por fases, misiones propias y política). Pendiente: revisar en navegador (draft, ww2 roles, SF World), i18n por freebuff, y sin tocar: Live en real estate, Dexter, update log, horse farm.
SF World 2: ver MILITARY.md sección 9. Falta: revisar en navegador, i18n por freebuff, logos pa Shayetet/KSK/JTF2/SASR/Naval Spetsnaz.
SF World 3: campañas (30), Live here, Update Log hechos. En curso con freebuff: packs Dexter y Horse Farm (registrar en content-packs.js al terminar). Falta navegador + i18n.
DBZ conectado como pack + Start at 18 (ver MAP.md/CONTEXT.md). PENDIENTE navegador: botones en New Life (MutationObserver), arreglo del log Age 0, piloto automático. i18n por freebuff.
War Front hecho (ver MILITARY.md §12). Pendiente: navegador, i18n.

## i18n fr/id: HECHO con motor local (2026-12-04)
Estado: **fr y id están traducidos al ~99.6%** (lo que queda son casos duros que el MT no valida y caen al inglés del fallback del juego).
- Cobertura final: fr = ui 5675, events 46458/46473, rules 426/426, glossary 146, new 29495/29499 (**13 strings sin traducir**). id = ui 5679, events 46321/46473, rules 416/426, glossary 149, new 28908/29499 (**252 sin traducir**). Lo que falta son frases con 3-5 placeholders donde el motor los pierde; se ven en inglés por el fallback.
- **Motor**: `opencode` sigue sin cuota y Google/Bing/Yandex/espejos bloquean la IP (429/401/403). Fallback local nuevo `work/scripts/mt_local.py`: Argos Translate + ctranslate2 instalados con pip (modelos en→fr, en→id, es→en en `~/.local/share/argos-translate/packages`). Traduce por frases en lote (~25-40 strings/s con 2 hilos), enmascara `{...}`/`$N` con centinelas `zqx<letras>zqz` (los corchetes y los dígitos no sobreviven), reintenta con 4 formas de máscara (incluido nombres propios), reescribe you/your→thou/thy y valida igual que `mt_fill.py`. Escribe incremental (reanudable). Uso: `python -I mt_local.py --lang fr|id [--threads N] [--limit N] [--debug]`.
- **Registro francés**: `work/scripts/mt_fix_register.py` repasó las filas con vous/votre: 1249 reescritas a tú, 974 conservadas (son legítimas: "vous deux", condiciones de servicio).
- **`rules.tsv` reparado** con `work/scripts/fix_rules_groups.py --apply`: 40 filas del bloque DBZ habían perdido `$1/$2/$3` (el runtime imprimía "Lugar de nacimiento: " sin nombre). Por eso las reglas fr/id se generan ahora desde el **inglés reconstruido de la propia regex** (`regex_to_english`), no desde la columna española: el pivot es→en degenera ("mainstream mainstream...").
- Generados y verificados con `python -I build_i18n.py --langs es,pt,fr,id` + `node --check` de los 8 js: `fr.js` 5818 strings/426 reglas, `fr.events.js` 60566 strings/15067 plantillas, `id.js` 5818/413, `id.events.js` 60562/14809.
- **No visto en navegador.** Calidad MT (Argos) inferior a una traducción humana/LLM: sirve para que el juego no salga en inglés, pero conviene revisión de estilo.

## 2026-12-05: bugfixes de reportes
Ver ultima seccion de CONTEXT.md. Pendiente: encontrar la fuente del NaN en state.money, vacuna a los 18, underage drinking a los 21+, ver todo en navegador, commit cuando lo pidas.

## 2026-12-05: Workshop
Cliente listo (ver WORKSHOP.md). Falta del dueno: plantilla Magic Link con {{ .Token }}, hacerse admin, rotar secret key. Falta mia: i18n por freebuff, verlo en navegador, APK/Capacitor, SMTP.

## 2026-12-05: Dexter+
Pack dexter-plus listo (ver CONTEXT.md). Pendiente: verlo en navegador, i18n (freebuff), balance de probabilidades, y decidir si se quiere algo de la parte de ninez (ver decisiones en CONTEXT.md).

## 2026-12-05: Eventos de trabajo adultos
111 eventos nuevos, 406/406 carreras cubiertas (ver CONTEXT.md). Logs por freebuff: pendiente de lanzar (ver CONTEXT.md). Pendiente: i18n, navegador, balance.

## 2026-12-05: Mod Menu Plus, logs y boot-guard
Ver ultima seccion de CONTEXT.md. Pendiente: verlo todo en navegador, i18n (new_log_strings.txt, textos de workshop/dexter+/job events/mod menu), commit cuando lo pidas, y pedirle al jugador trabado el error de consola o si se arregla con "Clear cache and reload".

## 2026-12-05: NaN guard, ratings, carreras, QA estatico
Ver ultima seccion de CONTEXT.md. Pendiente del dueno: correr WORKSHOP-reviews.sql; arte de DBZ masters; sounds/augh.mp3. Pendiente mio: QA en navegador (requiere permiso), i18n, el resto de ~370 carreras solo tienen eventos de familia.

## 2026-12-06: Make a mod con API key propia (workshop.js?v=20)
Pantalla **YOUR API** (icono llave en el chat): proveedor entre OpenAI, OpenRouter, Groq, DeepSeek, Mistral, Together o Custom, con tu base URL, key y modelo; se guarda solo en el dispositivo (`fl-ws-ai-own`) y `aiRoute` rutea `own:<modelo>`. Boton Forget my key. `dev/workshop_test.js` OK en Node. **Pendiente: verlo en navegador + i18n por freebuff** (ver ultima seccion de CONTEXT.md).

## 2026-12-05: Living World + Supernatural Life, Offline Mode, wallpapers, Make a mod v3
Ver las ultimas secciones de CONTEXT.md. Pendiente: i18n por freebuff (todos los textos de `mod/content-packs/living-world/*.js`, workshop v13, wallpapers, offline), QA en navegador (nada visto: Living World, Supernatural, Offline Mode, wallpapers, Make a mod, Workshop), correr `node scripts/tools/gen-offline-manifest.js` antes de cada deploy web, commit cuando lo pidas. Pendiente del usuario: key de UnoRouter (rotar o proxy), pasos de Supabase del Workshop.

## 2026-12-06: Off-Road + islas privadas, todo dentro de Luxury (content-packs.js?v=49)
- Un solo pack **Luxury** (`mod/content-packs/luxury.js`) y una sola fila: Activities > Premium Activities > **Luxury**, que abre un menu con **Off-Road** (tienda de 37 vehiculos, ATV desde $600, salidas con escenarios) e **Island Estate** (24 islas, mudarse, 18 mejoras: cupula, faro, discoteca, parque nacional, sauna, lago artificial...). Ya no hay fila suelta de Off-Road en Activities ni de isla en Assets, ni packs `offroad`/`island-estate` separados. Arte nuevo cortado en `unsorted/offroad/` con `_art-src/split_offroad.py`.
- Tests: `dev/offroad_test.js`, `dev/island_estate_test.js` y `dev/luxury_test.js` OK. **Pendiente: verlo en navegador** (hub, tienda, salida completa, mudanza y compra de mejoras) e i18n por freebuff (incluidos los textos de `luxury.js`).

## 2026-12-06: Luxury extras: spa, charity, relojes, fiestas y customizaciones de autos (content-packs.js?v=50)
- `mod/content-packs/luxury-extras.js?v=1`, dep del pack `luxury`: cinco filas nuevas dentro del hub (Activities > Premium Activities > Luxury). **Luxury Spa** (12 salas, arte cortado de `spa1.png` en `unsorted/spa/` con `_art-src/split_spa.py`, una reserva por sala y año), **Charity** (2 ONGs al año de 12, Karma segun reputacion, aviso "Oprah 2.0" con $50M de una vez), **Exotic watches** (6 relojes de `unsorted/jewelry/`, coleccionables y llevables; +1 Looks al año; "Time Lord"), **Exclusive parties** (8 fiestas con entrada; trabajar la sala puede darte un amigo famoso en Relationships) y **Car customization** (8 piezas sobre cualquier coche de `state.cars`, suben su valor).
- Test nuevo: `dev/luxury_extras_test.js` OK; `luxury_test.js`, `offroad_test.js` e `island_estate_test.js` siguen OK. **Pendiente: verlo en navegador** e i18n por freebuff (`luxury-extras.js` + filas nuevas de `luxury.js`).

## 2026-12-06: Luxury extras, arreglos del reporte (content-packs.js?v=51, luxury.js?v=3, luxury-extras.js?v=2)
- **Relojes a Assets**: cada reloj comprado se guarda tambien en `state.jewelry` (`lux-watch-<id>`, `noun:"watch"`), asi que sale en Assets/Joyas; llevarlo puesto escribe `state.jewelEq.wrist` y guardarlo lo borra. Los comprados antes del cambio se dan de alta al abrir la pantalla.
- **Customization decia "No cars"**: ahora la lista es `state.cars` + `state.offroadGarage` (los del garaje Off-Road, con su `img`) y el contador del hub suma las dos.
- **Famosos de las fiestas**: al conocer a uno sale la tarjeta "Do you want to be friends?" (cara, edad, relacion inicial) con aceptar / pasar; el amigo lleva `role:"Celebrity"`, `look`, `ageOffset` y el oficio.
- Test `dev/luxury_extras_test.js` actualizado y OK (exit 0); los otros tres tests de Luxury tambien. **Pendiente: verlo en navegador** e i18n por freebuff de los textos nuevos ("Do you want to be friends?", "Politely pass", etc.).

## 2026-12-06: fiestas con noche completa + Mind & Body sin repeticion (content-packs.js?v=52, luxury-extras.js?v=3, core 32 v=1)
- **Fiestas**: cada fiesta es ahora una noche de 3 movimientos con 9 opciones (sala, VIP, escenario, story, negocio, botellas, fotos, circulo interior, irse); 2-4 desenlaces por accion con dinero/fama/caos/reputacion y linea de log; 7 eventos espontaneos con dos decisiones entre movimientos; cuenta de barra y resumen al salir; tabloide con caos 3+, veto del local el resto del año con caos 5+; reputacion de escena que sube la probabilidad de conocer famosos. El popup de amistad vuelve a la noche, no a la lista. Todo en `luxury-extras.js`; versiones arriba.
- **Mind & Body**: el aviso de resultado reabria la misma tarjeta para siempre (`__mbCard` + `MB_DO[mbKey]`); ahora limpia el flag y vuelve a la lista (`scripts/core/32-spirits-and-mind-body.js?v=1`).
- Tests: `dev/luxury_extras_test.js` (ampliado: 9 opciones, 3 movimientos, botella a la cuenta, escenario, resumen y cobro) exit 0; `luxury_test.js`, `offroad_test.js`, `island_estate_test.js` OK. Mind & Body solo `node --check`. **Pendiente: ver en navegador** (noche completa y que Mind & Body ya no se repita) e i18n por freebuff de todos los textos nuevos de fiestas.

## 2026-12-06: "Storage full" al instalar en el Workshop (workshop.js?v=21, mod-workshop.js?v=5)
- Causa: `FL_MODS_USER.add()` escribia el codigo del mod dentro de `localStorage` (`fl-user-mods`) antes de moverlo a IndexedDB; con los saves del telefono cerca del limite, el `setItem` fallaba y salia "Storage full" (y aun asi decia "Mod installed", perdiendo la version vieja al actualizar). Ahora `add()` es async, guarda el codigo en IndexedDB y solo metadatos en localStorage; devuelve `null` y avisa si no hay espacio, y el Workshop hace `await` + error.
- Test nuevo: `dev/mod_workshop_add_test.js` OK; `dev/workshop_test.js` OK. Los jsdom (`mod_storage_test.js`, `modloader_tabs_test.js`) no corren aqui (no hay node_modules). **Pendiente: probar una instalacion real en el telefono.**

- Workshop: botón "Uninstall" (doble tap) en el detalle de un mod instalado (`workshop.js?v=22`). No visto en navegador.
## 2026-12-06: elegir casa donde vivir + invitar familiares/amigos (core 07 y 31 v=1)
- Properties > casa: fila **Live here** (marca `home: true`, limpia las otras, limpia `state.homeless`), la lista y la tarjeta muestran "You live here". La primera casa comprada queda como hogar automaticamente. Fila **Ask someone to move in**: padres/familia/amigos aceptan segun relacion y quedan en `casa.residents` y en `persona.livesAt`. Se expone `window.FL_HOME` para mods.
- En el core no hay eventos de "casa vacia" (revisado scripts/core y unsorted), asi que no habia nada que suprimir; si sale en un mod del Workshop, ese mod puede usar `FL_HOME`. **Pendiente: verlo en navegador.**

## Gang Sets (2026-12-08, sin commit)
Pack `gang-sets` nuevo (ver sección en `CONTEXT.md`). `content-packs.js?v=53` en `game.html`. Pendiente: i18n de los textos nuevos (freebuff), selector de ciudad (`cities.md` fases 2-4), Chicago, fases 3-5 de `gang.md`.

## Gang 5 (2026-12-08, sin commit)
Ver sección en `CONTEXT.md`. Pendiente: i18n, datos de otros países, legado a hijos, ver todo en navegador.

- Real collabs (indie/prod/modeling): ver sección en CONTEXT.md. i18n ES/PT de los textos nuevos pendiente (freebuff). Falta revisar el video del Workshop (botón Install gris).

## Track: extension grande (2026-12-09)
- Hecho: ver CONTEXT.md (seccion "Track: extension grande"). track.js ?v=21, track-data ?v=4, track-mini ?v=9, content-packs.js ?v=68. Tests Node OK (`track_extend_test.js`, `track_career_test.js`, `track_partners_test.js`), no visto en navegador. Sin commit.
- Pendiente: i18n con freebuff (strings nuevos de track.js y nombres de pruebas), revisar en navegador, y la correccion de fama de la sesion anterior (`?v=` ya subidos en game.html).

## QoL transversal (2026-12-09)
- Hecho: ver CONTEXT.md ("QoL transversal"). qol-guard.js ?v=1 nuevo, nan-guard ?v=2, content-packs.js ?v=70, track.js ?v=22, bball-after ?v=2, 01-setup ?v=4. Tests Node OK (`qol_guard_test.js`), sin navegador, sin commit.
- Pendiente: i18n (freebuff) del toast/panel "What changed", mirar `FL_QOL.report()` en el navegador para ver que listener de Age up es lento, y decidir si se quiere unificar listeners.

## QoL 2 (2026-12-09)
- Hecho: ver CONTEXT.md ("QoL 2"). qol-guard ?v=2, track ?v=23, content-packs.js ?v=71. Tests Node OK, no visto en navegador (ojo: la fila "Quality of life" en Ajustes y el panel Diagnostics son lo primero que hay que mirar), sin commit.
- Pendiente: i18n (freebuff); extender "skip result screens" a NFL/NBA/gangs si se quiere.

## Prision plus (2026-12-09)
- Hecho: ver CONTEXT.md ("Prision: QoL + logic update"). `20-prison.js ?v=2`, test `prison_plus_test.js` OK en Node, no visto en navegador, sin commit.
- Pendiente: i18n (freebuff); mirar en navegador la cabecera, los contadores, que el menu se reabra tras cada accion y las filas Parole Hearing / Visitors / Yearly Routine / Prison Log; no lei escape, riot, gangs, yard, regalos ni momentos (solo les puse `prBack`).

## 2026-12-13: builds de escritorio + auditoria UI
- Nuevo `desktop/` (Electron 45.7.0 + electron-builder 26.18.0): `main.js` sirve `www/` en 127.0.0.1 y abre `game.html`. `www` sale de `mobile/prepare-www.mjs`, igual que el APK.
- Nuevo `.github/workflows/desktop.yml`: matriz Windows (nsis + portable), Linux (AppImage + deb), macOS (dmg + zip, arm64 y x64), sin firma. Probado en local solo la parte Windows: `npm run dist -- --win` genero `NaBlooLife-1.0.0-Setup-x64.exe` (116 MB) y `-Portable-x64.exe` (106 MB). La app no se abrio nunca.
- UI: capa responsive al final de `style/game.css` (overlays con scroll, grid del nav y de stats fluidos, texto largo, pantallas bajas). `game.css?v=4`.
- i18n: 12 reglas con `+` sin escapar en `rules.tsv`/`fr_rules.tsv`/`id_rules.tsv` tiraban SyntaxError al cargar es/pt/fr/id y se perdian TODAS las reglas y plantillas de ese idioma. Arreglado y regenerado; `i18n/*.js?v=6`.
- Informe completo en `UI_RESPONSIVE_AUDIT_REPORT.md`. Nada visto en navegador: sin Chrome, Edge ni Playwright en la maquina.

- `mobile/prepare-www.mjs` deja fuera `desktop/`: sin ese skip el zip de la app copiaba la carpeta del build de escritorio.

- La app de escritorio ahora es un lanzador: abre `https://www.nabloolife.com/game.html`, y 8 s despues baja el `www.zip` nuevo a `userData/game` (helper `desktop/offline.js`, dependencia `extract-zip`). Sin internet abre esa copia; si no hay copia, la que viene dentro del instalador. Menu "Game": online (Ctrl+1), copia offline (Ctrl+2), "Download the newest copy now".
- Probado con Node: marker real (2.0.4), descarga del zip real (229.7 MB) y descompresion -> `game.html`, `style/game.css` y `scripts/core` presentes; tambien el caso de zip envuelto en una carpeta. La ventana Electron no se abrio.
- Ojo: lo guardado jugando online (origen `www.nabloolife.com`) y lo guardado offline (`127.0.0.1`) son almacenes distintos.

## School Life ampliado (2026-12-14)
- Hecho: ver CONTEXT.md ("School Life ampliado"). `mod/content-packs/school-life.js` ?v=2, `content-packs.js` con la entrada nueva. Test Node con stubs OK, sin navegador, sin commit.
- Pendiente: i18n (freebuff) de los textos nuevos; mirar en el juego las filas School Calendar / Prefects & Duties / Social Life / School Paper / School Rankings y la eleccion de Class Representative.

## 40 eventos de peligro nuevos (2026-12-14)
- Hecho: `unsorted/danger-events.js` pasa de 20 a 60 eventos (los 40 accidentes y accidentes de transporte que pidio el usuario). Detalle en CONTEXT.md. `?v=r2` y `25` a `?v=7`; manifiesto offline regenerado.
- Pendiente: i18n (freebuff) de los textos nuevos; verlo en el juego con Ctrl+F5 y subir anos con un adulto hasta que salga una tarjeta nueva.
