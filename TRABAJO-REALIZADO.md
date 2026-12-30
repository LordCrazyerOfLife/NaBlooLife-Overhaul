# NaBlooLife — Revisión de todo lo realizado

Fecha: 28 de diciembre de 2026.

Este documento resume todo lo pedido y trabajado durante la sesión, con estado real y evidencia. No incluye capturas de navegador porque en el entorno no hay Chrome, Chromium ni Edge. Las pruebas se hicieron con Node/jsdom (`unsorted/dev/*_test.js`) y con `node --check`.

## 1. Fases iniciales

| Trabajo | Estado | Evidencia |
|---|---|---|
| Military Career upgrade (`military-career.js`) | DONE (jsdom) | Military career upgrade without new units: fixed Spetsnaz/Sayeret/Legion crest swap and checked all mapping; unique entry mini-game for each of the 25 elite units (name, instruction and mechanic differ; Health/Smarts-based difficulty; withdraw, RTU/washed out, medical injury and yearly retry kept); named operations board by unit type with country, objective, risk and phase choices; named squad with roles, loyalty, wounds, death and memorial; loadout using owned guns and attachments that changes odds/noise; MOS mini-games for sniper, medic, sapper and pilot; aftermath with medals, injuries, promotions and service record. Reviewed standard boot camp and fixed the post-graduation callback when resuming from a save. Old saves work with lazy `state.milCareer`. `military_career_test.js`: MILITARY CAREER OK; `military_career_ui_test.js`: MILITARY CAREER UI OK; `sfworld_test.js`: TODO OK; all 25 entry games and full boot camp flow passed in temporary jsdom drivers. Sin prueba visual real en navegador. |
| Boxing Career jugable | PARTIAL | Flujo jsdom OK (`boxing_test.js`, 42 checks). Corregidos después navegación, visuales, resultado, retiro/comback, apodo y UI. Sin prueba visual real. |
| Música indie expandida | DONE (jsdom) | `music_test.js`: 29 checks OK. |
| Royalty Expansion | DONE (jsdom) | `royalty_fixes_test.js`: 21 checks OK. |
| Arma primero en Murder | PARTIAL | Edición en `19-fertility-art-and-crime.js`; sintaxis OK, sin prueba de juego real. |
| Fila `0/7 licenses` | PARTIAL | Edición en `18-timber-metals-and-activities.js`; sintaxis OK. |
| Payout de demanda con hackLoss | PARTIAL | Edición en `18-timber-metals-and-activities.js`; sintaxis OK. |
| Gmail tras 3 intentos fallidos | PARTIAL | Edición en `09-banking-and-email.js`; sintaxis OK. |
| Demandas por hackeo de email/social/banco | PARTIAL | Edición en `12-account-security.js`; sintaxis OK. |

## 2. Bugs corregidos

| Trabajo | Estado | Evidencia |
|---|---|---|
| Embarazo no se disparaba y no mostraba feedback | PARTIAL | Cambios en `unsorted/marriage.js`: sin bloqueo por bebé existente, tirada por intento, aviso y tarjeta directa. `pregnancy_record_test.js`: ALL OK. |
| Love arriba de Parents/Family | PARTIAL | Cambio en `06-relationships.js`; sintaxis OK. |
| Header duplicado de Legal Career en Occupation | PARTIAL | Cambio en `law-career.js`; sintaxis OK. |
| Banco decía “No bank account” con saldo | PARTIAL | Reparación de `bankOpen` en `08-money-and-banking.js`. Además, nueva vida in-place ahora limpia `bankAcct`, `bankEmail`, `bank` y `bankLock` (antes la cuenta vieja volvía a abrir el banco). `bank_plus_cash_test.js` OK; no reproducido con un save real concreto. |
| Hookups solo 18+ | PARTIAL | Guard añadido en `hookUpWith` (`06-relationships.js`); sintaxis OK. |
| Eventos repetidos 5 veces al abrir menús | PARTIAL | Parche en `event-budget.js`: tarjetas del Age up siguen contando como auto y se bloquean duplicados. `event_budget_test.js`: OK. |
| Apodo literal `${esc(loc.nickname)}` en Boxing | DONE (jsdom) | Limpieza al crear y reparación al cargar saves. `boxing_result_test.js` pasa. |
| Pantalla de pelea congelada al terminar | DONE (jsdom) | Resultado directo en el overlay con botón Continue. `boxing_result_test.js` pasa. |
| Botón Start a Comeback no volvía al hub | DONE (jsdom) | `bxComeBack` ahora llama a `open()` tras `comeback()`. `boxing_fixes_test.js` prueba el clic real y pasa. |
| Rediseño de hubs de carreras | DONE (jsdom) | Nuevo `career-card-ui.js` (tarjeta superior + secciones) usado por Game Dev, Celebrity World, Production Company y Streaming. Sin filas Back. `game_dev_test.js` (62), `celebrity_world_test.js`, `new_features_test.js`, `all_partial_test.js`, `step1_packs_test.js` OK. Sin revisión visual. |
| Navegación Go back / `<` de Boxing vuelve a Occupation | DONE (jsdom) | `boxing_fixes_test.js` pasa. |
| Start at 18 perdía los $1,000 con el dinero en Cash | DONE (jsdom) | `start-at-18.js`: el dinero inicial queda en Cash si no hay cuenta bancaria. `bank_plus_cash_test.js` y pruebas de deportes pasan. |
| Shopping sin cuenta bancaria | DONE (jsdom) | Ahora exige cuenta bancaria (aviso con acceso a abrir cuenta). `bank_plus_cash_test.js` y `audit_integration_test.js` (actualizado) pasan. |
| Iconos rotos en packs | DONE (auditoría) | `icons_audit_test.js`: ICONS_AUDIT TODO OK, 0 iconos faltantes en todos los packs. Se cambiaron códigos inexistentes (p. ej. Twitch/Kick, cámara, globo, martillo, policía, etc.) por emojis existentes; también 3 iconos que apuntaban a `emoji/` cuando estaban en `stat-emoji/`. |
| Streaming: eventos con decisiones, duración y tono en Go Live | DONE (jsdom) | Go Live pide duración (1/2/4/8 h) y tono (Chill, Hype, Educational, Rage). Cada directo trae un evento con 2-3 decisiones que cambia espectadores, seguidores, suscriptores, ingresos o propinas. El tono y el evento salen en la tarjeta final y en el historial. `streaming_events_test.js`: STREAMING_EVENTS TODO OK. Sin revisión visual. |

## 3. Packs nuevos y sistemas

| Pack / sistema | Estado | Qué incluye |
|---|---|---|
| Prison Overhaul (`prison-overhaul.js`) | PARTIAL | Reputación, reclusos con memoria, custodia protectora, eventos, armas de prisión con sprite, fabricar/intercambiar, esconder, cacheos. |
| Game Dev Career (`game-dev-career.js`) | DONE (jsdom) | Empiezas gratis en la casa de tus padres y mejoras instalaciones en 8 niveles con imágenes de casas (Home Studio, Apartment Office, Starter Office, Studio Loft, Big Studio HQ, Studio Campus, Mega Campus & Tower), cada uno con más capacidad de empleados y bonificación de calidad. Árbol de 160 tecnologías en 16 ramas × 10 niveles: cada nivel cuesta más dinero y exige más juegos lanzados, y necesita el nivel anterior de su rama. 10 estudios rivales con logos reales descargados de Wikimedia (`gamedev/logo-*.png`). Eventos de negocio: compra de tu estudio (aceptar vender o rechazar), inversión (15% de ingresos por 5 juegos) y acuerdo de publicación (+6 calidad, 35% de ingresos del siguiente juego); llegan tras lanzamientos, cada año o desde Business Offers > Listen to Offers. Develop a New Game: elegir plataforma (Console, PC, Phone), slider de presupuesto de $0 a todo tu dinero que mejora o empeora proceso y calidad, y menú de proyecto con Genre (16 géneros con emoji), Assign Employees, Promote, Hype, Development Style y Start Development. Studio Profile: puedes poner nombre (hasta 28 caracteres) y elegir icono de emoji (22 opciones) para tu estudio; se muestra en el hub, la fila de Occupation, ofertas y resultados. Emojis en todas las opciones. `game_dev_test.js`: GAME_DEV TODO OK (62 checks). Sin revisión visual en navegador. |
| Life Endings (`life-endings.js`) | PARTIAL | Galería de finales/logros en Activities. |
| Banking Plus (`banking-plus.js`) | DONE (jsdom) | Préstamos, puntaje, tarjetas (débito/crédito/sobregiro funcionales), meta de ahorro con pantalla propia, payment app y alertas de fraude. Sin cuenta de banco todo el dinero va a Cash y el banco queda en $0; Shopping exige cuenta bancaria. `bank_plus_cash_test.js`: BANK_PLUS_CASH TODO OK. |
| Sports Events Catalog (`sports-events.js`) | DONE (jsdom) | 300 eventos nuevos por cada uno de los 13 deportes (3,900 en total). Cada evento tiene situación, 2-3 acciones, texto de consecuencia y efectos: rank points, dinero, skills, form, fitness, mentality, technique e injury risk. Se conecta a Tenis y a los 12 deportes en ticks anuales, entrevistas y después de torneos. `sports_events_test.js`: SPORTS_EVENTS TODO OK. |
| Street Safety (`street-defense.js`) | PARTIAL | Robos y arrebatos de cadena con lucha, arma o huida. |
| Family and Life Update (`family-life-update.js`) | DONE (jsdom) | Ingreso del cónyuge, divorcio y custodia, hijos eligen padre, universidad compartida, reubicación, funerales en el extranjero. Opciones integradas en Relationships: esposa/esposo (ingreso, acuerdo de dinero, divorcio), novia/novio (acuerdo de dinero), hijo/a (College 18+, elegir con quién vivir 12+) y pantalla principal de Relationships (Job Relocation). El row en Activities y la pantalla general siguen funcionando. Change Money Agreement ahora es negociación: pantalla con opciones (Shared Half / All Income / Separate Money), la pareja acepta, hace contraoferta, discute o rechaza (probabilidad según relación, quién gana más y si hay matrimonio); `Discuss Finances` sube o baja la relación y puede dar un bono compartido. `family_life_relationships_test.js`: FAMILY_LIFE_REL TODO OK (27 checks). |
| Social and Vacation Update (`social-vacation.js`) | PARTIAL | Ex Friends y vacaciones jugables con eventos y Return Home. |
| Spy Career (`spy-career.js`) | PARTIAL | Entrada, rutas, rangos, entrenamiento, tapadera, misiones, fuentes, doble agente, captura y finales. |
| Stores & Gas Stations (`stores-gas.js`) | PARTIAL | Snacks, productos para adultos, lotería, combustible, robo a tienda y clientes habituales. |

Todos los packs anteriores están registrados en `scripts/tools/content-packs.js` y pasan `all_partial_test.js` y `step1_packs_test.js` en jsdom.

## 4. Crímenes y armas

| Trabajo | Estado | Evidencia |
|---|---|---|
| Arma en Train Robbery (Crime Extra y Mafia) | PARTIAL | Opción de llevar arma, mejores probabilidades y peor condena. Sintaxis OK; sin prueba de flujo real de crimen. |
| Arma en Gang Spin the Block | DONE (código existente) | Ya requería y usaba arma de `FL_ARMS`, poder de arma, calor y cargos. Revisado. |

## 5. Boxing (correcciones posteriores)

| Trabajo | Estado | Evidencia |
|---|---|---|
| Navegación a Occupation | DONE (jsdom) | `boxing_fixes_test.js`. |
| Visuales estilo UFL en ring, guantes, cabezas, barras, flash, retroceso y daño | PARTIAL | Estructura y flujos pasan jsdom; falta revisión visual real. |
| Controles táctiles y teclado, D-pad, botones grandes | PARTIAL | jsdom verifica controles y movimiento; falta revisión visual. |
| Retiro y comeback conservando récord, ganancias y fama | DONE (jsdom) | `boxing_fixes_test.js` y `boxing_result_test.js`. |
| Resultado con ganador, método, round, bolsa, fama, ranking y Continue | DONE (jsdom) | `boxing_result_test.js`. |
| Movimiento tras atacar y rival con IA propia | DONE (jsdom) | `boxing_result_test.js`. |

## 6. Sports Expansion

### Sistema compartido
Implementado en `mod/content-packs/sports-expansion.js`:
- Datos en `unsorted/sports/tennis.json` con copia de respaldo embebida para jugar sin conexión.
- Fuentes registradas en el JSON y en `unsorted/assets/sports/tennis/CREDITS.md`.
- Fotos: no se descargaron fotos con licencia abierta; se usa avatar del juego. Los logos de torneos están en configuración y muestran placeholder si falta el archivo.
- Carrera: Youth > Amateur > Pro > Elite > Retired > Comeback.
- Estadísticas: overall, fitness, technique, mentality, form, injury risk y seis habilidades de tenis.
- Entrenamiento con 8 sesiones al año, niveles de coach, sobreentrenamiento y riesgo de lesión.
- Dinero: premios por ronda, impuestos, viajes/equipo, agente con porcentaje y riesgo de robo, patrocinadores anuales.
- Eventos únicos de tenis: demora por lluvia en final, multa por romper raqueta, wildcard a Grand Slam, remontada en cinco sets.
- Eventos generales: lesión, bache, entrevista, rivalidad, llamada nacional, control antidopaje, momento con fanático, récord roto.
- Eventos nuevos: 300 eventos adicionales de tenis desde `sports-events.js` (catálogo compartido con los otros 12 deportes).
- Legado: historial, títulos, Hall of Fame, retiro y comeback.

### Tenis
Estado: **DONE (jsdom)**.
Prueba `unsorted/dev/sports_tennis_test.js`: todos los checks OK.
Cubre: carga de datos, fila en Occupation, inicio de carrera, entrenamiento, coach, torneos, premios/gastos, agente, eventos únicos, legado, retiro, comeback y regreso a Occupation.

Fuentes verificadas:
- ATP Tour rankings oficiales, 7 dic 2026: https://www.atptour.com/en/rankings/singles?dateWeek=2026-12-07
- WTA players hub/rankings, dic 2026: https://www.wtatennis.com/players-hub
- WTA year-end rankings wrap, 19 nov 2026: https://www.wtatennis.com/news/4610892

### Deportes 2–13
Estado: **DONE (jsdom)**.
Implementado en `mod/content-packs/sports-expansion-more.js` con datos en `unsorted/sports/careers.json` (copia de respaldo embebida) e iconos en `unsorted/assets/sports/<deporte>/`.
Deportes: Béisbol, F1, MMA, Golf, Hockey, Cricket, Rugby, Vóley, Natación, Gimnasia, Ciclismo y Esports.
Cada uno aparece en **Occupation > Pro Athlete** con icono, título “<Deporte> Career” y subtítulo atractivo. Sin pantalla informativa ni atletas reales en el hub; los atletas reales solo aparecen en rankings, torneos y resultados.
Estructura: Training, Coach and team, Tournaments, Skills, Personal bests, Records and rankings, Interview, Sponsors, Legacy & History, Retire y Comeback. Edad 23 = Amateur; Youth a los 14; adultos 30+ con aviso de Late start y progresión más difícil. El trabajo Pro/Elite aparece en Your Job y abre la carrera.
Prueba `unsorted/dev/sports_more_test.js`: todos los checks OK.

### Eventos nuevos (300 por deporte)
Estado: **DONE (jsdom)**.
Archivo `mod/content-packs/sports-events.js`, cargado como dependencia de `sports-expansion.js` y `sports-expansion-more.js`, registrado como pack en `scripts/tools/content-packs.js` (`sports-events.js?v=1`).
Son 30 arquetipos × 10 variantes por deporte = **300 eventos por deporte** y **3,900 eventos en total** para los 13 deportes. Cada evento usa el vocabulario del deporte (equipo, sede, términos, atletas y torneos reales de los datos) y tiene 2-3 acciones. Cada acción aplica efectos reales al estado de la carrera: rank points, dinero (ingreso o gasto), habilidades, form, fitness, mentality, technique e injury risk, y muestra un texto de consecuencia en el log. Los eventos nuevos salen en los ticks anuales, en entrevistas y después de torneos; también se pueden invocar con `FL_SPORTS.runEvent('sp_tennis_0_0')` o `FL_SPORTS_MORE.runEvent(id, 'sp_<deporte>_0_0')`.
Prueba `unsorted/dev/sports_events_test.js`: SPORTS_EVENTS TODO OK. Verifica 300 eventos por deporte, 300 títulos y claves únicas, sin placeholders sin resolver, 2+ acciones con consecuencia y efectos en todos, y que un evento de Tenis y uno de Béisbol se ejecutan y aplican rank points, skill y dinero.

También se eliminó la fila **“How football works”** de Pro Athlete (`futbol.js`).

## 7. Pruebas ejecutadas

- `step1_packs_test.js`: STEP1 TODO OK
- `boxing_test.js`: BOXING TODO OK
- `boxing_fixes_test.js`: BOXING_FIXES TODO OK
- `boxing_result_test.js`: BOXING_RESULT TODO OK
- `all_partial_test.js`: ALL_PARTIAL TODO OK
- `event_budget_test.js`: event_budget OK
- `pregnancy_record_test.js`: ALL OK
- `update_log_test.js`: TODO OK
- `sports_tennis_test.js`: SPORTS_TENNIS TODO OK
- `sports_menu_fixes_test.js`: SPORTS_MENU_FIXES TODO OK
- `sports_more_test.js`: SPORTS_MORE TODO OK
- `sports_events_test.js`: SPORTS_EVENTS TODO OK
- `bank_plus_cash_test.js`: BANK_PLUS_CASH TODO OK
- `family_life_relationships_test.js`: FAMILY_LIFE_REL TODO OK
- `game_dev_test.js`: GAME_DEV TODO OK (62 checks: instalaciones, árbol de 160 tecnologías, logos de rivales, perfil de estudio con nombre e icono, flujo completo de nuevo juego y ofertas de negocio)
- `musician_genre_test.js`: MUSICIAN_GENRE TODO OK (audición de Solo Artist con género elegido en lugar de aleatorio; el contrato y state.music conservan el género)
- `all_partial_test.js`: ALL_PARTIAL TODO OK (actualizado al nuevo flujo de Game Dev y con la revisión de los packs agregados)
- `audit_integration_test.js`: ALL OK (actualizado: Shopping requiere cuenta bancaria)

## 8. No verificado

- Navegador real, capturas, layouts móvil/escritorio.
- Consola del navegador en juego real.
- Saves viejos de todas las versiones anteriores fuera de los parches aplicados.
- Descarga de fotos/logos reales; se usan avatares y placeholder.
- Flujos de crimen modificados en entrenamiento real de jsdom (solo sintaxis para Train Robbery).
| Relocation según profesión y sector | DONE (jsdom) | `family-life-update.js`: nueva `relocationInfo`/`relocationEligible`. Solo algunos sectores (Corporate, Airline, Engineering Firm, Bank, Law Firm, University, Hospital, TV/cine/música/moda, prensa, camiones) y profesiones (ingeniero, piloto, médico, profesor, actor, modelo, diseñador, etc.) piden mudarse; trabajos locales, de entrada, part-time y freelance no. La tarjeta explica por qué sí o por qué no. Oferta anual solo para elegibles y límite por año corregido. `family_life_relationships_test.js`: FAMILY_LIFE_REL TODO OK. |
| Relocation como evento | DONE (jsdom) | `family-life-update.js`: la oferta de mudanza ahora abre como tarjeta de evento normal (`jCard`): etiqueta Family & Life, título "Job Relocation Offer", puesto y sector, nueva ubicación, motivo, filas y botones Accept the Move / Decline, más Surprise me. Aceptar aplica la mudanza (casa vendida/alquilada, relaciones familiares bajan); rechazar puede costar el empleo o bloquear un ascenso. La oferta anual también sale como evento normal. Trabajos locales muestran un aviso "No Relocation Needed". Queda un fallback en pantalla si `jCard` no existe. `family_life_relationships_test.js`: FAMILY_LIFE_REL TODO OK (36 checks). Sin revisión visual. |

| Game Dev research effects y desarrollo por años | DONE (jsdom, game_dev_test OK) | `game-dev-career.js`: `TECH_EFFECTS` aplica bonus reales de calidad, velocidad, ingresos, ventas, ventas de telefono y ventas de PC/consola; `estimateYears` calcula duracion por presupuesto, plataforma, estilo, equipo y tecnologia; proyectos con `started` guardan progreso anual y se lanzan al 100%; los borradores viejos siguen funcionando. |
| Limpieza de tutoriales y textos explicativos | DONE (sin navegador) | Eliminados bloques "How X works", parrafos de ayuda y filas explicativas en Game Dev, Celebrity World, Production, Streaming, Indie Music, Magic, Dexter, WS Investor, Futbol, Astronauta, Restaurante, Horse Farm, School Life y core 17; se conservaron precios, requisitos, stats, avisos y botones; limpiados TSV de i18n y regenerados los diccionarios. |
| Rediseno de Stores & Gas | DONE (sin navegador) | `stores-gas.js`: tarjeta de cabecera con clerk persistente (nombre, cara, relacion que sube con visitas), barras de relacion y combustible del vehiculo actual; 5 acciones como tarjetas; seccion "Today at QuickStop" con evento rotativo anual y 7 eventos con elecciones y consecuencias reales; datos nuevos se inicializan en saves viejos. |
| Snacks, bebidas y cigarros individuales en Stores & Gas | DONE (jsdom, stores_gas_test OK) | `stores-gas.js`: 86 items (20 snacks, 40 bebidas, 12 cigarros, 12 alcoholes, vape y whiskey) con efectos de stats unicos (cada uno sube y baja stats distintos); 84 PNG extraidos de `NO TOCAR - ASSETS` a `unsorted/stores/{snacks,drinks,alcohol,cigarettes}`; pantallas de seleccion Snacks & Drinks y Adult Shop con control de edad; compra aplica stats, adiccion, dinero, visitas y relacion, y vuelve al estante. Sin navegador real. |
| Formato de dinero compacto K/M/B/T | DONE (jsdom, money_format_test OK) | `core/02-avatar-and-faces.js`: `usd()` compacta montos de 1K en adelante (K, M, B, T, Qa, Qi, ...), conserva centavos bajo 1K, negativos y moneda local; `core/22` y `core/25` usan `usd()` para valor/net worth y herencias; versiones de core actualizadas en `game.html`; `bank_plus_cash_test.js` actualizado al selector de items de la tienda. Sin navegador real. |
| Rediseno de pelea de boxeo para telefono | DONE (boxing_test, boxing_fixes_test y boxing_result_test OK; sin navegador real) | `mod/content-packs/boxing-career.js`: el rival avisa cada golpe con barra roja y windup de 0.46-0.95 s, descansa 0.95-1.5 s entre ataques (antes 0.42-0.78 s), camina hacia su rango y hace pasos laterales; `runFightUI` rehecha con layout vertical para telefono, botones grandes, respuesta inmediata en pointerdown, mantener In/Out para moverse, esquiva ▲/▼ con 720 ms de proteccion, animaciones de paso/golpe/knockback, barra de combo y aviso de golpe entrante; pack `boxing-career` v5. |
