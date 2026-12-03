# Borrador: mod "Dictador" + WW2 y las guerras (1900-1979)

Estado: **borrador de diseño, nada implementado**. Complementa `PLAN-HISTORIA.md` (fases) y usa `leaders.js` (gobernantes reales, ya hecho).
Todo sigue apagado en `main` por `window.FL_HIDE_OLD_ERAS = true` (1800s + WW ocultos).

## 1. Idea en una línea
Vivir la historia del siglo XX desde adentro: nacer en una época, sufrir o aprovechar su régimen y sus guerras, y (opcional) **llegar al poder** y gobernar con consecuencias reales.

---

## 2. Mod "Dictador" (carrera especial: **Road to Power**)

### 2.1 Cómo se desbloquea
- Fila en *Occupation → Special Careers* (igual que `politician.js` y `gang.js`), también por código en `mods.js`/Mod Loader.
- Disponible desde los ~25 años, en cualquier país y año (más rico 1900-1979; en la época moderna sale como "golpista/autoritario" sin personajes reales).
- Estado propio: `state.regime` (JSON puro, por vida, no rompe guardados).

### 2.2 Cinco caminos al poder
| Camino | Cómo se juega | Reusa |
|---|---|---|
| **Golpe militar** | Soldado → oficial → general; ganas lealtad de tropas, conspiras, eliges el momento (crisis, guerra perdida, elecciones) | `milev-*.js`, `ww.js` (rangos), `leaders.js` (quién manda ese año) |
| **Partido / revolución** | Te afilias a un partido, escalas (célula → organizador → líder), eliges revolución o elecciones | `parties.js` (nuevo), `gangwars.js` como modelo de facciones |
| **Legal → autoritario** | Ganas la presidencia y concentras poder (estado de emergencia, jueces, prensa, reelección) | `politician.js` (la escalera ya existe) |
| **Dinastía** | Naces en la familia gobernante y heredas | `nk.js` + `royal/` (ya conectan `state.royal`) |
| **Impuesto desde fuera** | Una potencia te pone de gobernante títere (Cold War) | `wars.js`, `leaders.js` (`r:"puppet"`) |

### 2.3 Una vez en el poder: el turno del régimen (cada año)
Seis medidores (0-100): **Lealtad del ejército · Apoyo de la élite/partido · Apoyo popular (miedo vs. cariño) · Tesoro · Estabilidad · Presión extranjera**, más un nivel de **Terror** que sube con las medidas duras.
Cada año eliges 1-2 **decretos** (propaganda, policía secreta, purga, plan económico, racionamiento, reforma, alianza, guerra, aislamiento) y llegan eventos de época:
- Intentos de golpe y conspiraciones, huelgas, protestas, hambre, sanciones, crisis diplomáticas, enfermedad.
- Decisiones difíciles con costo: cada opción mueve medidores y deja una **cicatriz** en el historial (se ve al final).
- Los eventos salen de `timeline.js` + la dureza `h` del país/año (`FL_LEADERS.harsh`).

### 2.4 Finales (se registran en una página de "Legado")
Derrocado (golpe, revolución, invasión), asesinado, muerte en el cargo, retiro/entrega a un sucesor (dinastía continúa en una vida nueva, como los herederos), exilio, juicio (usa la cárcel/juicios existentes).
La **puntuación de legado NO premia muertes**: cuenta estabilidad, bienestar y tiempo en el poder, y siempre cierra con un resumen histórico serio de lo que causaron tus decisiones.

### 2.4b Personajes reales: regla clave
- El jugador **nunca es una persona real**: es un personaje ficticio. Los gobernantes reales (`leaders.js`) son el **fondo**: están en el poder ese año y el país.
- Precedente en el repo: `nk.js` ya usa "the Leader / the Party" genéricos en vez de personas vivas; los históricos fallecidos sí van con nombre.
- **Decidido (cambia lo anterior): historia alternativa permitida.** Mi personaje es ficticio. Si un país no tiene dictador/gobernante registrado en `leaders.js` ese año, se pone uno **falso** (régimen genérico "the Leader / the Party").
- Si hay un gobernante real, tu personaje puede tomar su lugar y **el destino del real es inventado**, sacado de un pool variado: muerte natural/accidente/enfermedad, asesinato o atentado, golpe interno, derrocamiento militar, revolución popular, juicio, exilio, huida, prisión, renuncia forzada, etc. Cada partida elige uno distinto según el camino (golpe, partido, legal...).
- **Qué pasa con el resto de la historia de ese país:** cada evento histórico posterior al cambio (guerras, bandos, persecuciones, etc.) tiene **50% de seguir pasando y 50% de no pasar**. Se tira una vez por evento. **No se generan consecuencias alternativas nuevas**: lo que no pasa simplemente no pasa, y no se inventan eventos de reemplazo ni cadenas "qué hubiera pasado si". Otros países siguen la historia real normal.
- Se marca como **historia alternativa** en pantalla y en el legado. Los textos son sobrios (sin gráfico) y sin diálogos puestos en boca de personas reales.

---

## 3. WW2 y las guerras

### 3.1 Lo que ya existe (no rehacer): `ww.js` (2076 líneas)
WW1 y WW2 con draft (`state.wwDraft`), giras (`state.wwTour`), familia en el frente y vida civil. Hoy solo para vidas 1800s (`isOldEra()`), y apagado por la bandera. La tarea es **abrirlo y enriquecerlo**, no crearlo.

### 3.2 Lo que añadiríamos
- **Bando por país y año** (`wars.js`: `who`, `years`): Aliados, Eje, ocupados, neutrales, colonias. Tu experiencia cambia (un polaco en 1939 ≠ un suizo ≠ un japonés en 1945).
- **Roles:** conscripto, voluntario, resistencia, colaborador, civil bajo bombardeos, refugiado, prisionero de guerra, frente interno (fábrica/racionamiento), científico/espía.
- **Línea de tiempo por año** (de `timeline.js`): 1939 invasión de Polonia, 1940 Blitz y caída de Francia, 1941 Barbarossa/Pearl Harbor, 1942-43 Stalingrado, 1944 D-Day, 1945 final y bombas atómicas. Solo eventos verificados; dudas con `a:1`.
- **Persecución, Holocausto y Gulag (incluidos, decidido):** tratados como **historia seria, no minijuego**. Según tu país, etnia/grupo y año, tu vida puede **caer** en ellos:
  - **Holocausto / persecución nazi** (1933-45): leyes discriminatorias, gueto, ocultarse, huir, resistir, deportación, campo, perder familia, liberación y posguerra. Perspectiva de víctima, testigo, resistente o rescatador.
  - **Gulag / represión soviética** (1930s-1950s): denuncia, arresto, juicio falso, trabajo forzado, deportación, muerte de Stalin y amnistías, rehabilitación.
  - Mismo molde para otras persecuciones del siglo cuando toque (ej. campos de internamiento, hambrunas políticas), solo con hechos verificados.
  - Sin violencia gráfica y sin jugar al lado perpetrador del exterminio; el peso va en decisiones, pérdida y supervivencia, con resumen histórico al final.
- **Posguerra:** ocupación, juicios (Núremberg) para colaboradores, reconstrucción, inicio de la Guerra Fría y Cortina de Hierro.
- **Cruce con Dictador:** si gobiernas durante la guerra eliges alianzas, neutralidad, rendición o resistencia, con efectos en los medidores.
- **Otras guerras en el mismo molde:** WW1, Guerra Civil Española, Corea, Vietnam (draft y objeción), Guerra Fría.

### 3.3 Draft (reclutamiento)
Carta a los 18-30 según país/año. **Obligatorio donde el servicio militar es o fue obligatorio** (tabla país/año a armar y verificar, dudas con `a:1`); donde no, solo carrera militar voluntaria. Opciones: **ir, objetar, huir al extranjero, exención (pagar/influencia)**, cada una con consecuencias (cárcel, estigma, vida en el exilio, heridas, muerte). Reusa lo de `ww.js`.

---

## 4. Arquitectura (cómo encaja en el código)
| Pieza | Archivo | Estado |
|---|---|---|
| Gobernantes reales | `leaders.js` | **hecho** (144 filas) |
| Partidos | `parties.js` (`FL_PARTIES.at(c,y)`) | pendiente |
| Línea de tiempo + inventos | `timeline.js` | pendiente |
| Época por año | helper `eraOf(year)` (alias de `isOldEra()`) | pendiente |
| Mod Dictador | `dictator.js` (`state.regime`, UI con `jCard`, `#ageBtn`) | pendiente |
| WW ampliado | `ww.js` + `ww-extra.js` (eventos nuevos) | pendiente |
| Eventos masivos | generados por freebuff desde listas que reviso yo | pendiente |
Convenciones del repo: IIFE con `window.FL_*`, estado JSON por vida, hook a `#ageBtn`, `?v=` al subir, tests Node/jsdom, i18n al final con freebuff.

## 5. Contenido y tono (reglas)
1. Hechos históricos conocidos; fechas dudosas con `a:1`.
2. Sin diálogos puestos en boca de personas reales ni vida privada inventada.
3. Represión y guerra con peso real, sin chiste ni glorificación; el juego muestra el **costo humano** en el resumen.
4. Sin símbolos prohibidos (esvástica, SS): icono neutral o texto.
5. Sin violencia gráfica; muertes y masacres en texto sobrio.
6. Aviso de contenido al entrar al mod y a los años 1900-1979 ("Temas de guerra, represión y persecución").
7. Holocausto y Gulag: nada de humor, ranking ni recompensas; solo víctima/testigo/resistente/rescatador; fechas y cifras verificadas, dudas con `a:1`.
8. Todo lo del mod es **solo personal** (legado y finales no se comparten). No toca nada público/comunidad.

## 6. Orden de construcción propuesto
1. **Datos:** `parties.js`, `timeline.js`, precios por década (+ revisar `a:1` de `leaders.js`).
2. **Época:** `eraOf`, abrir 1900-1979 como **opción normal de Nueva Vida** (decidido), transición a moderno en ~1985. No se abre hasta tener datos del paso 1 (flag `FL_HIDE_OLD_ERAS` sigue activo mientras tanto).
3. **WW ampliado + draft** sobre `ww.js` (bandos, roles, línea de tiempo).
4. **Dictador v1:** un camino (golpe militar) + turno del régimen + 3 finales.
5. **Dictador v2:** resto de caminos, dinastía, legado.
6. **Pulido:** UI de época, noticias 1800-1990, i18n, balance.
Cada paso cierra con tests Node y entrada en `CONTEXT.md`/`HANDOFF.md`.

## 7. Decisiones abiertas (el usuario decide)
**Abiertas:** ninguna.

**Cerradas:**
- **Draft:** obligatorio en los países y años donde el servicio militar es o fue obligatorio (dato por país/año); en los demás, solo carrera militar voluntaria. Siempre con las opciones ir / objetar / huir / exención.
- **Dictador en época moderna:** SÍ, permitido con países reales de hoy. Sin personajes reales vivos: régimen genérico ("the Leader / the Party"), igual que `nk.js`. Mismo sistema de destinos inventados para gobernantes reales ya fallecidos o en su época.
- **Nacer 1900-1979:** opción normal en Nueva Vida (no "modo histórico" aparte).
- **Derrocar gobernante real:** SÍ (historia alternativa). País sin dictador → uno falso; con uno real → destino inventado variado (muertes, derrocamientos, exilio, etc.), ver 2.4b.
- **Holocausto:** SÍ incluido, y también Gulag; puedes caer en ambos según país/grupo/año (ver 3.2).
- **Legado:** solo personal. No se comparte ni se toca nada público.
