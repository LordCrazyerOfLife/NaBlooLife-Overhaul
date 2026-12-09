# Plan: elegir ciudad (con iconos) al nacer, emigrar o mudarte

Estado: PLAN, nada implementado. Pensado para alimentar el overhaul de gangs (`gang.md`): con ciudad real de cada vida, las gangs se pueden ubicar con precision.

## Como esta hoy (verificado en el codigo)
- `unsorted/cities.js` (19 KB): `window.CITIES = { cc: ["Ciudad", ...] }`, solo NOMBRES por pais. Sin icono, sin coordenadas, sin tamano, sin region.
- **Nacer:** New Life (`26-menus-and-saves.js`) ya tiene selector de ciudad que cicla con flechas (`city: (e) => A(d.country, e)`); se guarda en `PICK.city` y `state.city` (`02-avatar-and-faces.js` ~2016).
- **Emigrar:** `18-timber-metals-and-activities.js` ~1416: `state.city = dest[Math.floor(Math.random() * dest.length)]`. **La ciudad se elige al azar**, el jugador no decide.
- **Mudarse dentro del pais:** hay mudanzas de casa, pero no hay un selector de ciudad claro.
- Muchos sistemas leen `state.city` solo como texto (hospital, policia, prision, taverna...).

## Meta
1. Al escoger pais, **siempre** se escoge ciudad (nacer, emigrar, mudarte), con icono y datos.
2. Cada ciudad tiene datos reales para que otros sistemas (gangs, precios, crimen, clima) los usen.
3. Compatible con saves viejos (`state.city` string).

## Modelo de datos
Nuevo `mod/content-packs/city-data.js` (o ampliar `cities.js` sin romper `window.CITIES`):
```
FL_CITIES.byId["us:chicago"] = {
  id: "us:chicago", cc: "us", name: "Chicago", region: "Illinois",
  lat: 41.88, lng: -87.63, pop: 2700000, tier: 1,       // tier 1 metropoli ... 4 pueblo
  icon: "city/skyline-chicago.png" | emoji,              // icono por ciudad o por tier
  tags: ["port","industrial","cold"],                    // para eventos/precios
  crime: 0.8, cost: 1.0, wage: 1.0,                      // multiplicadores (opcional, sobre PRICE_LVL del pais)
  gangs: []                                              // se llena desde gang-data (fase de gangs)
}
```
- `window.CITIES` se sigue generando desde esto (lista de nombres) para no romper nada.
- `state.city` sigue siendo el NOMBRE (compat). Nuevo `state.cityId` = id estable; si falta (save viejo) se resuelve por `cc + nombre` al cargar.

## Fases (cada una commiteable + test en Node)

### Fase 1: catalogo de ciudades
- Convertir `cities.js` al modelo de arriba, empezando por los paises con mas peso (US, MX, BR, CO, DO, ES, FR, GB, DE, IT, NG, ZA...), el resto con la lista actual en tier 3.
- Fuente: el usuario ya tiene mapas de ciudades; si hay otro KML/My Maps, convertirlo (ver `gang.md`).
- Test: todas las ciudades tienen `cc` valido, id unico, sin duplicados.

### Fase 2: selector reutilizable
- Un componente `FL_CITY_PICKER.open({cc, current, onPick, title})`: lista con icono + nombre + region + poblacion, buscador y filtros (region, tamano). Reemplaza la rotacion con flechas.
- Se usa en los tres flujos de abajo. Pantalla dentro del estilo `sList` (como el resto del juego).

### Fase 3: nacer
- New Life: tras escoger pais se abre el selector (o chip "Ciudad" con boton). Mantener "Random" como primera opcion.
- Guardar `PICK.city` + `PICK.cityId`.

### Fase 4: emigrar y mudarse
- `emigrate`: despues de elegir pais -> selector de ciudad (reemplaza el azar). Opcion "Random" por si el jugador no quiere elegir.
- Mudarse dentro del pais: nueva accion "Move to another city" con costo y efectos (amigos/familia que viven lejos pasan a "livesAbroad"/lejanos, trabajo, gang, escuela).
- Efectos: cambiar de ciudad actualiza `state.city`, `state.cityId`, y dispara hooks (`FL_CITIES.on("move", fn)`) para que gangs/trabajo/etc. reaccionen.

### Fase 5: conectar sistemas (opcional, por partes)
- Gangs: usar `cityId` para mostrar solo las gangs de la ciudad (ver `gang.md`, fase 3).
- Precios y salarios: modificadores por ciudad encima de `PRICE_LVL`/`WAGE_LVL` del pais.
- Eventos/noticias: por tag de ciudad (puerto, frontera, turistica...).

## Iconos
- Opcion A (barata): emoji por tag/tier (🏙️ metropoli, 🌆 ciudad, 🏘️ pueblo, ⚓ puerto, 🏔️ montana). Solo codigo.
- Opcion B: un PNG por ciudad principal en `unsorted/city/`. Generar arte por script (delegar a freebuff, ver CLAUDE.md) y que cada ciudad sin arte caiga al icono por tier.
- Recomendado: empezar con A y subir ciudades a B por prioridad.

## Riesgos / ojo
- **Saves viejos:** `state.city` string debe seguir funcionando; migrar al cargar, nunca romper.
- **DBZ:** Birthplace de DBZ reemplaza Country/City (pais interno `jp`); el selector debe saltarse esas vidas.
- **Era 1800s / paises historicos:** respetar `isOldEra()`; ciudades por era si hace falta.
- **Rendimiento:** catalogo grande -> cargar bajo demanda (por pais), no todo en memoria.
- No tocar `game.html` (el pack nuevo va en `scripts/tools/content-packs.js`).

## Reglas del repo (CLAUDE.md)
- Mod nuevo en `mod/content-packs/` + entrada en `content-packs.js`, subir `?v=`.
- i18n lo hace freebuff; yo solo escribo ingles y listo lo pendiente.
- Tests solo en Node (`unsorted/dev/*_test.js`); lo visual: "no visto en navegador".
- Al terminar cada fase: seccion corta en `CONTEXT.md` y `HANDOFF.md`.

## Orden recomendado
1. Fase 1 + 2 (catalogo + selector) -> base de todo.
2. Fase 3 y 4 (nacer / emigrar / mudarse) -> lo que el jugador ve.
3. Fase 5 junto con las fases 3-4 de `gang.md` (gangs por ciudad).

## Preguntas abiertas
- ¿Que paises primero? (por defecto: los que tengan gangs en tu mapa de 400).
- ¿Iconos: emoji por tier (rapido) o arte por ciudad (lento, mejor)?
- ¿Mudarse dentro del pais debe costar plata/tiempo, o es gratis?
- ¿Las ciudades nuevas salen del mismo mapa de gangs (KML) o de otra fuente?
