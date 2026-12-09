# Plan: overhaul de Gang Bang (400 gangs)

Estado: PLAN, nada implementado. Archivos hoy: `mod/content-packs/gang.js` (carrera base, 10 gangs en `GANGS`) y `mod/content-packs/gangwars.js` (capa de guerra, matriz de relaciones N x N). Entradas en `scripts/tools/content-packs.js` (`gang-bang`, `gang-wars`).

## Problema central
`gangwars.js` guarda una matriz N x N en el save. Con 10 gangs son 100 celdas; con 400 son 160,000 (cientos de KB por vida, y el telefono lo sufre). **La matriz tiene que dejar de ser densa antes de meter las 400.**

## Fases (cada una commiteable y con test en Node)

### Fase 0: datos de entrada
- El usuario pasa las 400 gangs (My Maps -> KML -> JSON, ver abajo). Yo las convierto.
- Decidir con el usuario: ¿reales o ficticias? Recomendacion: nombres ficticios/parodia o campos genericos, para no pegarle a gangs reales actuales.
- Campos por gang: `id, name, short, icon, nation, city, state/country, lat, lng, size, rep, colors, rivals?[]`.

### Fase 1: datos en archivo aparte
- Nuevo `mod/content-packs/gang-data.js` con el catalogo (solo datos, sin logica).
- `GANGS` en `gang.js` pasa a leer de ahi. Las 10 actuales quedan como "famosas" (siempre disponibles).
- Subir `?v=` en la entrada `gang-bang` de `content-packs.js`.

### Fase 2: relaciones dispersas (obligatoria)
- Guardar solo relaciones distintas de 0 y las que involucran al jugador.
- El resto se calcula por regla: misma nacion = +28, naciones rivales = negativo, misma cuadra/ciudad = tension, indie = ruido determinista por id (seed), sin guardarlo.
- En el save solo caen las gangs con las que el jugador interactuo.
- Migracion: leer el save viejo (matriz densa de 10) y convertirlo a disperso sin perder nada.

### Fase 3: gangs por ciudad
- Cada gang tiene ciudad y territorio. El jugador solo ve y pelea con las de donde vive. Mudarse cambia el mapa.
- Nunca se cargan las 400 a la vez en pantalla ni en estado.
- Unirse: lista filtrada por ciudad/nacion/tamano con buscador.

### Fase 4: jerarquia y mundo vivo
- Tamano de gang (set de 5 a imperio de 500), sets y facciones internas.
- Guerras entre gangs que pasan sin el jugador (resumidas en el log/news, no simuladas una por una).
- Gangs que nacen, se fusionan o mueren con los anos.

### Fase 5: contenido nuevo
- Negocios por gang (drogas, armas, extorsion), prisión con gangs dentro, alianzas y traicion.
- Eventos por rango (Prospect -> Boss), reclutamiento de miembros, hijos/familia en la gang.
- Finales: dejar la vida, testigo protegido, jefe de jefes.

### Fase 6: UI
- Buscador y filtros (ciudad, nacion, tamano) para la lista. 400 en una lista plana no se navega.
- Cards con simbolo/colores de cada gang.

## Expansion (despues de las fases 0-6)

Depende de `cities.md`: hace falta `state.cityId` (ciudad real de cada vida) para ubicar gangs, territorio y policia. Orden recomendado: fases 1-3 de este plan + fases 1-4 de `cities.md`, y recien despues esto.

### E1. Expansion mundial (gangs por pais)
- Cada pais con su tipo de crimen organizado y sus reglas, no un solo molde "folk/people":
  - EE.UU.: sets de calle (folks/people/indie), motoclubes.
  - Mexico/Colombia/Brasil: carteles, comandos, milicias.
  - Italia/Rusia: mafia, bratva.
  - Japon/China: yakuza, triadas.
  - Centroamerica/Caribe: maras, pandillas locales, bandas de barrio.
- Por pais cambian: reclutamiento, edad minima, pena de carcel, nivel de corrupcion policial, armas, idioma de los apodos.
- Campo `type` en `gang-data.js` (`street, cartel, mafia, yakuza, triad, mara, biker, prison`) que decide el set de acciones y eventos.
- `nation` actual (folk/people/indie) pasa a ser solo una "alianza" dentro del tipo `street`.
- Emigrar a otro pais deja tu gang atras (o te manda como "enviado" a la sucursal local).

### E2. Territorio visible
- Mapa por ciudad (bloques/zonas) con dueno, color de gang y control en %.
- Acciones: tomar cuadra, defender, cobrar renta, abrir/cerrar un punto de venta.
- El mapa usa `lat/lng` de `gang-data.js`; si no hay mapa dibujado, lista de zonas con barra de control.
- Perder/ganar territorio mueve relaciones (fase 2) y rep.

### E3. Economia de la gang
- Caja comun, cuotas de los miembros, negocios (drogas, armas, extorsion, juego, contrabando).
- Lavado de dinero reutilizando `laundering.js` (no duplicar).
- Gastos: sobornos, abogados, armas, funerales, ayuda a familias de miembros presos.
- Balance anual en el log de la gang; quiebra -> la gang se debilita o te echan.

### E4. Policia y rivales que reaccionan
- Calor por ciudad (`heat`) que sube con tus acciones y baja con el tiempo/sobornos.
- Operativos, redadas, informantes, juicios por pandilla (agravantes).
- Rivales con memoria: venganza por muertes, traiciones, robos de territorio; eventos de ataque contra tus miembros/familia.
- Reusar `armed-cops.js` y la prision (`20-prison.js`) en vez de reescribirlos.

### E5. Reclutar y manejar tu propio set
- Reclutar miembros (ya hay `makeMember`/`crew`): habilidades, lealtad, edad, ambiciones.
- Dar ordenes por semana (patrullar, vender, cobrar, vigilar), con riesgo de arresto, muerte o traicion.
- Sucesion: si el jefe muere o cae preso, quien manda.

### E6. Otros modos de jugar
- **Fundar tu propia gang** (nombre, colores, ciudad, primeros 5): empieza chica y compite con las del catalogo.
- **Infiltrado / policia encubierto:** entras a una gang para tumbarla; riesgo de ser descubierto, lealtades divididas.
- **Testigo protegido / ex-miembro:** salir de la vida con consecuencias.
- **Abogado/periodista/politico** ligado a gangs (solo si encaja con las carreras que ya existen).

### E7. Progresion larga
- Rep por ciudad (no solo rango global): ser Boss en una ciudad no te hace nadie en otra.
- Desbloqueos por rep y por tipo de gang (acciones, negocios, aliados).
- Legado: tus hijos/familia heredan reputacion o enemigos (ligar con el arbol familiar).

### Orden sugerido de la expansion
1. E1 (tipos por pais) -> es lo que hace que 400 gangs no se sientan iguales.
2. E4 (calor/policia) + E3 (economia) -> le dan consecuencias al juego.
3. E2 (territorio) -> necesita `cityId` y el catalogo ya cargado.
4. E5 -> E6 -> E7 al final, cuando la base este estable.
Cada paso: tests en Node, `?v=` subido, seccion en `CONTEXT.md` y `HANDOFF.md`.

## Reglas tecnicas (de CLAUDE.md)
- Mods en `mod/content-packs/` + entrada en `content-packs.js`; subir `?v=` del `src`. No tocar `game.html`.
- Textos nuevos solo en ingles; el i18n lo hace freebuff.
- Tests solo en Node (`unsorted/dev/*_test.js`), salida corta. Lo visual: "no visto en navegador".
- Al terminar cada fase: seccion corta en `CONTEXT.md` y actualizar `HANDOFF.md`.
- Commit/push solo cuando el usuario lo pida; fixes a `main` por worktree desde `origin/main`.

## Como sacar las 400 de Google My Maps
1. My Maps -> menu de 3 puntos junto al titulo -> **Export to KML/KMZ** (marcar "Export to a .KML file instead of .KMZ").
2. O, si el mapa es publico: `https://www.google.com/maps/d/kml?mid=TU_MAP_ID&forcekml=1`.
3. Pasar el `.kml` a Claude: se convierte a JSON limpio (`[{name, desc, lat, lng, layer}]`) y de ahi a `gang-data.js`.
4. Limites de My Maps: 2,000 puntos por capa y 10,000 por mapa; las 400 caben. Las descripciones vienen como HTML y hay que limpiarlas.

## Preguntas abiertas
- Formato real de las 400 (txt, JSON, My Maps) y que campos traen.
- Reales vs ficticias.
- Prioridad: mas variedad de gangs, mas profundidad de gameplay, o las dos.
- ¿Gangs solo de EE.UU. o mundiales (el juego tiene paises y ciudades)? La expansion E1 asume mundial.
- ¿Que modo de la seccion E6 (fundar, infiltrado, ex-miembro) quieres primero?
