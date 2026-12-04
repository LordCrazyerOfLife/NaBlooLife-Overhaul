# MILITARY.md: todo lo militar en NaBlooLife-overhaul

> Revisión hecha el 2026-12-04, solo leyendo código (grep + lectura parcial). Nada ejecutado, nada visto en navegador.
> Las líneas cambian: busca siempre por nombre de función.

## 1. Resumen rápido
- El sistema militar es grande y mayormente funcional: 5 ramas, rangos enlisted/officer, deployments, guerras reales con línea de tiempo (~41 conflictos), eventos por unidad, 8 fuerzas especiales, medallas, veteranos y pensión.
- **Gate:** lo "Expanded" (MOS, Special Forces, guerras, medallas reales, insignias, cicatrices) solo se activa con el código `06061944` (`unsorted/mods.js`), que prende `militaryExpanded`, `battleScars`, `warReunion`, `showMedals`.
- **Problema principal:** hay 4 archivos de reglas militares/guerra que existen pero **no se cargan** (ver sección 5). Son features que se perdieron en el port.

## 2. Núcleo (scripts/core)
| Qué | Dónde | Notas |
|---|---|---|
| Rangos por rama (`MIL_RANKS`) | `03-jobs-and-hiring.js` | Army, Navy, Air Force, Marines, Coast Guard; lista enlisted + officer |
| Ramas / logos (`MIL_BRANCHES`, `MIL_LOGO`) | `03-jobs-and-hiring.js` | Army "Defend the land", Air Force, Navy, Marines, Coast Guard |
| Era 1800 (`mil1800Branches/Ladder/Unit/Join/Recruit`) | `03-jobs-and-hiring.js` | Alistamiento con término fijo, re-enlist, deserción con castigos de época |
| `openMilitary1800`, `mil1800Leave` | `04-my-job-and-military.js` | Solo si `isOldEra()` y país `us` |
| `openMilitary` | `04-my-job-and-military.js` | Menú de ramas, enlist (min 18) o officer, salario enlisted vs officer |
| `deployment()` / `deployResult()` | `04-my-job-and-military.js` | Deployment aleatorio (minas) con minijuego `minefieldGame`; negarte = corte marcial 85% o -20 perf; deserción = baja deshonrosa + 35% arresto; mina = 60% mueres |
| `openSpecialForces` + tabla `SOF` | `04-my-job-and-military.js` | Selección (SFAS, Q Course...), cada unidad con rama, probabilidad, etapas |
| `awardMedal` | `04-my-job-and-military.js` | Medallas |
| `activeWars()` + `warOp/warFoe/warIcon/warDanger` | `04-my-job-and-military.js` | Filtra `WAR_TIMELINE` por país y año |
| `openWar`, `warBrief`, `warCampaign` | `05-war-and-coworkers.js` | Lista hasta 6 conflictos activos, briefing, campaña (1 tour por año vía `job.warYear`) |
| `milEventRoll` / `runMilEvent` | `05-war-and-coworkers.js` | Eventos por unidad (`job.sf`, 70%) o `general`, filtrados por tier, sin repetir (`seenEv`) |
| `milRankUp` | `05-war-and-coworkers.js` | Ascenso, +gap 2-3 años, perf baja a mín 45 |
| `milRetireCard` | `05-war-and-coworkers.js` | Retiro obligatorio, pensión = 2.5% × años × sueldo, guarda `state.veteran` |
| `milDishonorable` | `05-war-and-coworkers.js` | Baja deshonrosa por performance |
| Insignias / icono | `05-war-and-coworkers.js` (`rankInsignia`), `04` (`milLogo`, `MIL_ICON`) | |
| Lo militar en avatar (uniformes) | `02-avatar-and-faces.js` | Solo Army/Marines con `militaryExpanded` |
| Medallas en assets | `07-housing-cars-and-assets.js` | Se muestran si `showMedals`/`militaryExpanded`/tienes medallas |
| Retiro/veterano en vida anual | `23-salon-surgery-and-yearly-life.js` | |

Estado en `state`: `state.job` (rama en `c`, rango en `t`, `ladder`, `rank`, `sf`, `mos`, `warYear`, `seenEv`, `perf`, `tenure`), `state.veteran` (`branch`, `end`, `dishonorable`), `state.retired`, `state.medals`.

## 3. Datos (unsorted/, SÍ cargados)
- `wars.js` (`WAR_TIMELINE`, ~41 entradas): WWII, Corea, Vietnam, N. Irlanda, Afganistán soviético, Irán-Irak, Malvinas, Grenada, Panamá, Golfo, Somalia, Bosnia, Chechenia I/II, Kargil, Kosovo, Afganistán, Irak, Georgia, Líbano, Gaza, Israel-Hamas, Libia, Sahel, ISIS, Yemen, Siria, Donbas, Ucrania, Legión Internacional, Mar Rojo, Filipinas, Marawi, Colombia, guerra de cárteles México, Tigray, Kurdistán, cascos azules ONU. Cada uno con `years` por país, `op` (nombre de operación por país), `enemy`, `risk`, `peace`/`volunteer`.
- `war-events.js`: eventos de las campañas.
- `milev-*.js` (8 archivos, ~600 KB en total): `MIL_EVENTS` por unidad. `general` (2935 líneas), `greenberets`, `rangers`, `delta`, `seals`, `raiders`, `pararescue`, `rescueswimmers`. Cada evento tiene `tier` (junior/...) y `t` (título).
- `ww.js` (v11): la mecánica de WWI/WWII y draft con `WW.WARS`. Incluye draft por país, reclutarse, diferir por trabajo clave.
- `bootcamp.js`: minijuego de boot camp (marcha, tiro, fuego, graduación con bugle). Sonidos `a16_snd*`.
- `ward.js`: ojo, **no es militar**. Es "ward" = pupilo/tutela.

## 4. Mods relacionados
- `mod/content-packs/arms-events.js` + `unsorted/arms.js`/`arms-art.js`: armas (lo usan armed-cops, gang, arms-events). `arms-art.js` no está cargado en game.html.
- `armed-cops`, `gang`, `gangwars`, `blackmarket`, `mycartel`: tocan armas/guerra de pandillas, no el servicio militar.
- `nk.js` (Corea del Norte) menciona servicio.
- Tests: no hay tests militares propios en `unsorted/dev/` (solo `dictator_*` menciona military). Es un hueco.

## 5. Problemas / huecos encontrados
1. **Huérfanos (no cargan en `game.html`, ni en `content-packs.js`, ni en `mods.js`):**
   - `unsorted/conscription.js`: `FL_DRAFT`, tabla de servicio obligatorio por país y año.
   - `unsorted/draft-peace.js`: usa `FL_DRAFT`; carta de llamada a filas en tiempos de paz (cumplir, exención, objetor, huir). Lo documenta CONTEXT.md como feature hecha.
   - `unsorted/ww2-data.js` (163 KB) y `unsorted/ww-roles.js`: bando/rol por país en WWII.
   - `unsorted/dictator*.js` (Dictator mode, con órdenes militares): tampoco cargan.
   Se copiaron en el port (`26f8d33`) pero nadie los enganchó. Hay que decidir: o content pack en `content-packs.js` o `<script>` en `game.html`. `draft-peace.js` ya tiene el guard `if (window.FL_DRAFT_PEACE)` y depende de `conscription.js` (orden: conscription primero, luego draft-peace, después de `ww.js`).
2. **Todo lo bueno está detrás del código `06061944`.** Un jugador normal ve solo el menú básico. Evaluar si MOS/guerras deberían ser el default o un content pack con toggle (hoy es flag en `mods.js`).
3. `deployment()` (el de minas) es un evento genérico: elige país de `MIL_COUNTRIES` sin mirar `activeWars()`, así que puedes ir a "clear a minefield" en un país sin guerra ese año, mientras que `openWar` sí respeta la época.
4. **Era 1800 solo para `us`** (`openMilitary` → `openMilitary1800` solo si país `us`); otros países en era vieja usan el menú moderno, excepto Air Force/Space/Coast Guard filtrados.
5. `milRetireCard`: la pensión es `0.025 × tenure × pay` sin tope; a 30+ años sale 75%+ del sueldo (parece intencional, pero sin balance revisado).
6. `milEventRoll` usa `seenEv` por título: si dos unidades comparten título, el segundo no sale (colisión leve).
7. Sin tests Node para: ascensos, retiro, draft, selección SF, `activeWars`. Faltan en `unsorted/dev/`.

## 6. Si quieres arreglarlo (orden sugerido)
1. Enganchar `conscription.js` + `draft-peace.js` (content pack "Draft", nada de tocar `game.html`). Subir `?v=` en la entrada.
2. Decidir ww2-data + ww-roles (rol por bando) igual.
3. Hacer que `deployment()` consulte `activeWars()` y caiga a minas solo en paz.
4. Escribir 1 test Node que cargue `wars.js` y verifique `activeWars()` por país/año (p. ej. `us` 1968 = Vietnam, `ru` 2023 = Ucrania).
5. Decidir si `militaryExpanded` pasa a ON por defecto.

## 7. Pendiente de lo que mandaste en el mismo mensaje (NO tocado aún)
- **Live en bienes raíces** (opción "Live" como el "Wear" de joyas; el evento "house occupied" salió con mansión recién comprada).
- **Dexter expansion** (cazar asesinos, forense, sabotear investigaciones, barco, kill room, juez/jurado).
- **Pestaña de Update Log** dentro del juego.
- **Horse farm / racing** (entrenador, carreras).


---

## 8. ACTUALIZACIÓN (2026-12-04): qué se arregló
- **Huérfanos con casa:** `conscription.js`, `draft-peace.js`, `ww2-data.js`, `ww-roles.js`, `dictator*.js`, `leaders.js`, `timeline.js` se movieron (git mv) a `mod/content-packs/` y ahora son content packs en `scripts/tools/content-packs.js`: **Peacetime Draft**, **WW2 Roles**, **Road to Power** (este último arranca APAGADO: `defaultOn:false`, es una career entera sin probar en navegador). Tests de datos actualizados a las rutas nuevas.
- **Nada detrás de código:** **Military Expanded** ya es un pack con switch (`flags` en la entrada; `content-packs.js` ahora soporta `flags` y `defaultOn`). El código `06061944` sigue funcionando.
- **`deployment()`** ahora manda a una guerra real (`warBrief`) si hay una activa ese año; el campo minado solo sale en paz.
- **Special Forces World** (`mod/content-packs/special-forces-world.js`): 13 unidades como datos (SAS, SBS, Maroon Berets, 13e RPIMA, Commandos Marine, Spetsnaz GRU, Alpha, Sayeret Matkal, Unit 269, Legión, GIGN, SEAL Team 6, Force Recon), logos recortados de `_art-src/grids` a `unsorted/mil/sf-*.png`.
  - Cada una con su selección por fases y métrica propia: SAS = survivability score, Spetsnaz/Alpha = loyalty score, Sayeret/Unit 269 = intelligence rating, SEAL 6 y Unit 269 exigen venir de otra unidad (SEALs / Sayeret), GIGN pide historial limpio, Legión no pide nacionalidad.
  - Fallar = RTU (vuelves a tu unidad, reintento al año siguiente).
  - Misiones con nombre solo de esa unidad (Nimrod, Entebbe, Neptune Spear, Kolwezi, Camerone cada año...), con `style` por tag y `drawbacks` (riesgo, tiempo libre, secreto).
  - Capa política (`state.sfPol`): reputación por país, ofertas extranjeras, sospecha de doble agente (Israel+Irán, Rusia+UK/USA/Francia...) que te puede dar de baja, quemarte con ese país o arrestarte; la Legión acredita todo a Francia, identidad declarada, contrato de 5 años y ciudadanía francesa.
  - Para añadir una unidad: una entrada nueva en `UNITS`. Test: `node dev/sfworld_test.js` (desde `unsorted/`).

### Sigue pendiente
- **Nada visto en navegador** (solo Node).
- **i18n:** el texto nuevo (en inglés) lo tiene que pasar freebuff a es/pt.
- Los packs de arriba (draft, ww2 roles) corren por primera vez en este layout: revisar en navegador.
- `dictator_test.js` (jsdom sobre game.html) está obsoleto.
- Lo de la sección 7 (Live en bienes raíces, Dexter, update log, horse farm) sigue sin tocar.

## 9. ACTUALIZACIÓN 2 (2026-12-04): veteranos, operaciones por pasos, más unidades, consecuencias
Todo como packs separados que dependen de `special-forces-world` (ganchos `FL_SFWORLD.EXT`): 
- **SF World: Operations** (`sfw-ops.js`): 18 misiones con nombre (Nimrod, Entebbe, Neptune Spear, Barras, Air France 8969, Nord-Ost, Kolwezi...) se juegan en 4 pasos (planeación, aproximación, entrada, limpieza). Cada opción cambia `noise`, `hostage`, `intel`, `team`; el resultado (limpio/costoso/fallido) sale de eso + el `style` de tu unidad. Test: Entebbe prudente ~49% limpio vs temerario ~21%. Plantilla `cqb()` pa convertir cualquier misión.
- **SF World: Veterans & Consequences** (`sfw-veterans.js`): reuniones de unidad, pesadillas (compañeros perdidos/culpa guardados en `state.sfPol`), contrato privado, libro/NDA, veterano en problemas, homenaje, medalla tardía, pensión de la Legión. Consecuencias: junta de investigación tras fallar, chantaje si vendiste secretos, represalia de países que te quemaron.
- **SF World: More Units** (`sfw-more-units.js`): Shayetet 13, KSK, JTF2, SASR, Naval Spetsnaz (solo datos). **Sin logo propio**: usan iconos genéricos `x-*`; cambiar `icon` cuando haya arte.
- **Arreglado:** las misiones ya no se acaban (el pool se reinicia), `state.sfPol` guarda bitácora (`log`), unidades servidas (`served`), bajas (`lost`), culpa (`guilt`), secretos vendidos (`sold`).
- Test: `node dev/sfworld_test.js` (desde `unsorted/`). Sigue sin verse en navegador; falta i18n (freebuff).

## 10. ACTUALIZACIÓN 3 (2026-12-04): campañas, Live, Update Log
- **SF World: Campaigns** (`sfw-campaigns.js` + `sfw-campaigns-data.js`, pack con deps): 30 campañas de 3 años (una fase por Age up) basadas en operaciones reales, **sin fechas** (se juegan en cualquier año). Lo que eliges en el año 1 pone banderas (flags) que abren/cierran opciones en los años 2 y 3; final limpio/costoso/fallido con Silver/Bronze Star, bajas, culpa y reputación. Una campaña en curso tiene prioridad sobre misiones sueltas (`EXT.priorityUnit`); 22% de empezar una al año. Esquema en el comentario del archivo de datos; `clients:{unidad:país}` cuando la campaña mezcla países.
- Validación: `node dev/sfw_campaigns_test.js` (esquema: 30, sin años, flags coherentes, >=2 opciones libres por fase, las 18 unidades cubiertas) y `node dev/sfw_campaign_engine_test.js` (juega las 30 con cada unidad: 366 partidas).
- **Live here** (`unsorted/landlord.js?v=3`): cada propiedad se puede vivir/rentar/dejar vacía; la primera casa arranca en "live" (sin inquilino ni squatters). Test: `dev/landlord_live_test.js`.
- **Update Log** (`scripts/tools/update-log.js`): fila "Update Log" arriba del Main Menu (insignia NEW), entradas por versión + explorador de Features (todos los content packs). Para agregar una entrada: objeto al INICIO de `UPDATES`. Test: `dev/update_log_test.js`.

## 11. Dexter y Horse Farm (freebuff, 2026-12-04)
Packs `dexter` (`mod/content-packs/dexter.js`, solo con la carrera Serial Killer: The Code, caza de asesinos, trabajo de cobertura, barco con nombre, kill room, policía simpatizante, veredicto de no culpable) y `horse-farm` (granja, cría, entrenamiento, entrenador/jinete, carreras hasta la Triple Crown, carrera Horse Trainer). Registrados en `content-packs.js` (v24). Tests: `dexter_test`, `horse_farm_test`. Ojo: Dexter mete su fila en el menú SERIAL KILLER por polling cada 1.5 s (el juego no expone un gancho al abrir ese menú) y genera sospechosos propios porque el juego base no tiene asesinos NPC; ambos sin ver en navegador.

## 12. War Front (2026-12-04)
Pack `war-front` (`mod/content-packs/war-front/war-front.js` + `war-front-data.js`). Envuelve `warCampaign` (si algo falla cae al original):
1. **Batallas por pasos** (plantillas `BATTLES` por terreno/fase; terreno sale del lugar de la guerra) — cada opción mueve exposure/cohesion/intel/cas.
2. **Escuadrón** (`state.warfront.squad`, 5 miembros con nombre, rasgo y vínculo; medic/sniper/veteran/rookie/zealot/joker/nervous/brother-in-arms; caen, se hieren, desertan y se reponen).
3. **Frente** por guerra (`state.warfront.wars[key]`: front 0-100, morale, supply, fase offensive/stalemate/counter/retreat) que se mueve cada año según tu impacto.
4. **Rol**: oficial/NCO = paso de mando; soldado = órdenes (obedecer, cuestionar, improvisar).
5. **Dilemas morales** (`DILEMMAS`) con culpa/honor y junta de investigación (court-martial posible).
6. **Entre tours**: permisos (`LEAVE`), regreso a casa, trauma y flashbacks.
7. **Balance**: un solo cálculo de riesgo, "Danger" visible en la sala de guerra, herida grave = junta médica con pensión.
Tests: `dev/war_front_data_test.js` (esquema, mínimos 30/16/12), `dev/war_front_test.js` (400 tours contra guerras reales de `wars.js`). Datos ampliados por freebuff. Sin ver en navegador; falta i18n.
