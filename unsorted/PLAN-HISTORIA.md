# Plan: épocas 1800-1979, guerras, gobernantes y partidos

Estado: **solo planeado**. Hecho hasta hoy: `leaders.js` (144 gobernantes reales, solo datos, sin conectar).
Decisiones del usuario: personas reales sí; fechas dudosas con `a:1` (aproximadas); tono serio, hechos conocidos, sin inventar vida privada ni diálogos.
Pendiente de decidir (preguntado, sin respuesta): draft obligatorio vs opcional · nacer en 1900-1979 como opción normal vs "modo histórico".

## Hecho el 2026-12-01: 1800s y WW ocultos en `main`
- `window.FL_HIDE_OLD_ERAS = true` (en el `<head>` de `game.html`): el selector de año solo deja 1980-2026, un `PICK.era` viejo sale moderno, `activeWars()` esconde World War II y `ww.js` queda inerte (sus 5 `!isOldEra()` ahora son `!OLD()`). Las partidas guardadas no se tocan. **Para traerlo de vuelta: ponerla en `false`.**
- Subido a `main` (commit df72d9f, sin DBZ): Mod Loader unificado, Bank Heist con el look del arte, Offline Mode, fix iOS, ocultacion. `test` aun no tiene ese commit (hacer `git merge origin/main` cuando toque).
- Test: `dev/hide_old_eras_test.js`.

## CORRECCION: ya existe `ww.js` (WW1 + WW2 jugables)
Tenia un hueco en el analisis: `ww.js` (2076 lineas) ya trae WW1 y WW2 con draft (`state.wwDraft`), giras (`state.wwTour`), familia en el frente y vida civil, solo para vidas 1800s (`isOldEra()`). La Fase 2 NO es crear guerras desde cero: es revisar `ww.js`, abrirlo a nacimientos 1900-1979, y conectarlo con `leaders.js`/`parties.js`. WW1 tambien existe en `ww.js` (no en `wars.js`).

## Lo que ya existe (no rehacer)
- Era "1800s" (`state.era`, `isOldEra()`): UI sepia, trabajos, precios (`eraLvl`/`ERA_LVL`), familia (`family1800s/`), gris desde 1900.
- Selector de año (Nueva Vida) acepta 1800-1899 y 1980-2026; 1900-1979 se redondea (línea ~73368 de `game.html`).
- `wars.js` (41 conflictos con país/años/riesgo), `war-events.js` (1475 líneas), `world-events.js` (solo 1990-2026).
- ~152 referencias a la era en `game.html` + ~40 archivos `.js` (`grep -l "isOldEra\|state.era" *.js`).

## Fases (en orden; cada una cierra con tests Node + CONTEXT/HANDOFF)

### Fase 0: datos y arte base (sin tocar el motor)
- [x] `leaders.js` gobernantes (revisar fechas `a:1`).
- [ ] `parties.js`: partidos/movimientos por país y años (nombre, ideología, años, país, tipo legal/ilegal/único) + `FL_PARTIES.at(c, y)`.
- [ ] `timeline.js`: línea de tiempo 1800-1979 (año, evento, país/s, impacto 1-5) e inventos con año (para "not invented yet").
- [ ] Arte: banderas e insignias de dominio público (ver `_art-src/history/MANIFEST.md`, lo busca freebuff).
- [ ] Rangos de precios y salarios por década (rangos, nunca cifras exactas).

### Fase 1: abrir 1900-1979
- Generalizar la era: `eraOf(year)` → `1800s | early1900s (1900-1945) | midcentury (1946-1979) | modern`.
- Selector de año: permitir 1900-1979; `state.newCentury = true` al nacer ≥1900 (si no, sale el popup "llegó el siglo XX").
- Al llegar a 1985 la vida pasa a modo moderno (`state.era = null`); hoy una vida 1800s se queda vieja siempre.
- Tecnología por año (sin TV antes de ~1950, sin celular, etc.) reusando los `oldEraNo` ("Not invented yet").
- Tests jsdom: nacer 1900/1945/1979, transición a moderno, trabajos por década.

### Fase 2: guerras con peso real
- Agregar a `wars.js`: WW1 (1914-18), Guerra Civil Española (1936-39), Guerra Fría/Corea/Vietnam ya están; revisar WW2 por país (bandos).
- Draft/reclutamiento: carta a los 18-30 según país y año; opciones ir / objetar / huir / exención; consecuencias (cárcel ya existe).
- Familia: padres/hermanos/pareja al frente (herido, muerto, vuelve cambiado).
- Vida civil: racionamiento, bombardeos, hambre según país y guerra.
- Eventos nuevos: freebuff genera, yo reviso hechos.

### Fase 3: gobernantes y política
- Enganchar `FL_LEADERS`: titulares, nota del régimen en el perfil del país, "dureza" (h) como multiplicador de eventos de censura, policía secreta, arrestos, exilio, emigración.
- Opciones: apoyar, callar, resistir, huir; si te arrestan entra la cárcel existente.
- Partidos (`parties.js`): afiliarse, militar, ser perseguido; ligado a `politician.js`.
- Votar o no votar según régimen y año.

### Fase 4: noticias y eventos del mundo 1800-1990
- `world-events.js` solo cubre 1990-2026. Añadir `WORLD_EVENTS_OLD` por año (1-3 titulares/año, verificados contra `timeline.js`).
- Eventos de época por década: enfermedades (cólera, gripe 1918, polio), ciencia, cultura, deportes.

### Fase 5: pulido
- Visuales por época (UI 1946-1979, no solo sepia/gris), música/sonidos de época, i18n (freebuff), balance de dureza.

## Reglas de contenido
1. Solo hechos históricos conocidos; si dudo del año, aproximado (`a:1`).
2. Sin diálogos puestos en boca de personas reales, sin vida privada inventada. El jugador vive bajo el régimen; no "habla con Hitler".
3. Represión y guerra con peso real, sin chiste. Nada de glorificar.
4. Símbolos prohibidos o sensibles (esvástica, etc.): **no usar imagen**; icono neutral o solo texto (ley alemana, tiendas de apps).
5. Arte: solo dominio público / CC con atribución guardada (fuente + licencia en el manifiesto). Nada de fotos de prensa con copyright.

## Reparto del trabajo
- **Yo (Claude):** motor (era, selector, draft, enganche de líderes/partidos), tests, revisión de hechos.
- **freebuff:** búsqueda de imágenes con licencia, relleno masivo de eventos/noticias a partir de listas que yo reviso, i18n, parches repetitivos. Siempre "no git commit".

## Riesgos
- Cambiar `isOldEra()` toca ~190 sitios: hacerlo con un helper `eraOf` y mantener `isOldEra()` como alias para no romper nada.
- Peso de arte nuevo en `packs/` (el CI los regenera al push).
- Hechos mal puestos: todo contenido masivo pasa por revisión antes de entrar.
