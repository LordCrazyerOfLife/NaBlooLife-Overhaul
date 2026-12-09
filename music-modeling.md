# Plan: Musica independiente, Productor y Modeling (y todo lo que los conecta)

Estado: PLAN, nada implementado. Documento fuente (raiz). Hermano de `gang.md` y `cities.md`.
Meta: tres carreras completas (cada una con ascensos, escenas de 3 opciones, eventos anuales, economia, fama y finales), conectadas entre si, con las gangs, con `go-live`, con `fame-bar` y con `musician.js`. Nada a medias: cada carrera se entrega con su pantalla, su test en Node y su seccion en `CONTEXT.md`.

---

## 0. Que hay hoy (verificado en el repo)

| Pieza | Donde | Que hace | Que le falta |
|---|---|---|---|
| Musician (con label) | `unsorted/musician.js` (52 KB, minificado, `?v=10` en `game.html`) | Singles, albumes, giras, contratos con label, renovacion/terminacion, "Producer_ClubTakeover", "Producer_LabelSign" | Solo existe el camino con label. No hay independiente. No se puede tocar facil (minificado) |
| Music Producer | `scripts/core/03-jobs-and-hiring.js` ~297 (entrada `["producer","Music Producer",...]`, regex `/Music Producer/`) | Es un trabajo de la lista de ocupaciones | No tiene carrera propia: sin beats, sin clientes, sin estudio, sin regalias |
| Modeling | `03-jobs-and-hiring.js` ~297 (`["model","Model",...]`, `c === "Modeling Agency"`) y talento `modeling` en `01-setup-and-stats.js` ~1384 (`fx: { Looks: 15 }`) | Trabajo normal en una agencia + bonus de Looks | Sin portafolio, castings, portadas, marcas, escandalos |
| Rap de gang | `mod/content-packs/gang-own.js` + `gang-scenes.js` (`o.rap = {skill, fans}`) | Escribir, grabar, open mic, oferta de sello, lives, disses | Es una rama de la gang, no una carrera. No cruza con musician.js |
| Go Live | `mod/content-packs/golive.js` (pack `go-live`) | Minijuego de live (plataformas, chat, regalos, followers) | Solo se usa dentro de Gang Wars |
| Fame bar | `unsorted/fame-bar.js` (2 KB) | Barra de fama | No se alimenta de carreras creativas |
| Escenas de 3 opciones | `mod/content-packs/gang-scenes.js` | Motor `run(kind, after)` con datos en `SC` | Esta atado al estado `gangLife.own`; hay que generalizarlo |

Conclusion: hay materia prima. Lo que se construye es un **motor de carreras creativas** compartido y tres carreras encima.

---

## 1. Arquitectura: que se construye y como se parte

### 1.1 Packs (cada uno se apaga solo)
Convencion del repo: un pack en `mod/content-packs/` + una entrada en `scripts/tools/content-packs.js`. Nunca se toca `game.html` salvo subir el `?v=` de `content-packs.js`.

```
mod/content-packs/
  creative-core.js      motor compartido (escenas, fama, plataformas, dinero, calendario)   <- dep de los otros 3
  creative-scenes.js    datos de escenas comunes (viral, escandalo, prensa, prestamos...)
  indie-music.js        carrera de artista independiente
  music-producer.js     carrera de productor
  modeling.js           carrera de modelo
  creative-world.js     NPCs, rivales, sellos, agencias, marcas (datos + vida propia, como gang-life)
  creative-events.js    eventos anuales cruzados (colaboraciones, beefs, cameos, demandas)
```
Entradas en `content-packs.js`: `indie-music`, `music-producer`, `modeling` (los tres con `deps: [creative-core, creative-scenes, creative-world, creative-events]`). El usuario puede apagar uno sin romper los otros.

### 1.2 Estado (JSON puro, bajo `state.creative`)
```
state.creative = {
  v: 1,
  fame: 0..100,          // fama general (alimenta fame-bar)
  rep: { music: 0, prod: 0, model: 0, street: 0 },
  followers: { tiktok, ig, yt, sc },   // numeros, no historiales
  cash: 0,               // caja de la carrera (separada de state.money)
  indie:  { ... },       // ver seccion 3
  prod:   { ... },       // ver seccion 4
  model:  { ... },       // ver seccion 5
  deals: [],             // contratos activos (label, agencia, marca)
  log: []                // ultimos 12 titulares
}
```
Reglas: (a) solo se guarda lo que cambio; (b) listas con tope (catalogo de canciones max 60, trabajos de modelo max 40, logs max 12); (c) los NPCs y sellos se calculan por hash como en `gang-sets.js` y solo se guarda lo que el jugador toco.

### 1.3 Motor de escenas generalizado (`creative-core.js`)
Se saca el motor de `gang-scenes.js` a algo reutilizable:
```
FL_CREATIVE.scene({ kind, ctx, after })
  scene: { t, l, min, if(ctx), o: [ [label, p(ctx)|n, win, lose, extra{cost,min,if}] ] }
  fx soportados: rep, heat, He, H, money, cash, fame, followers.{plat}, skill, looks, stress, cr (rep en la ciudad),
                 flag:{...}, unlock:"id", deal:{...}, news:"..."
```
- Cada escena tiene **3 opciones**, cada una gana o pierde con texto distinto y consecuencias distintas.
- `p` puede ser funcion (depende de skill, fama, looks, dinero, edad, rep del sello...).
- `extra.cost` revisa que alcance la plata antes de gastar la accion.
- Resultado: tarjeta con filas de efectos (`Followers +120`, `Fame +2`, `Money -500`).
- Las escenas de gang siguen funcionando (se migran despues; no es requisito).

### 1.4 Calendario y acciones
- Estas carreras usan **acciones por ano** como las gangs (`ACTS`), pero por carrera: indie 4, producer 4, modeling 3. Mas "meses" opcionales (fase 7) para temporadas de moda y lanzamientos.
- Hook anual igual que gangs: `document.getElementById("ageBtn").addEventListener("click", () => setTimeout(yearly, 0))`, popups por `queuePopup`.

### 1.5 Entrada en el juego
- Special Careers: se envuelve `openSpecialCareers` como hace `gang.js` (`orig.apply`) y se inserta una fila por carrera.
- Edad minima: modelaje 14+ (con tutor hasta 18), musica indie 10+ (como las gangs, empezando "en el cuarto"), productor 12+ (FL Studio en el cuarto), todo con escenas especificas para menores.
- Si ya existe `musician.js` con label, la fila "Musician" sigue ahi; las nuevas son otras opciones y se pueden **migrar entre si** (ver seccion 6).

### 1.6 Tecnica
- Sin dependencias externas. Iconos solo de `unsorted/emoji/` (verificar que el codigo exista; ya nos paso con 16 emojis rotos). Script de verificacion en el test.
- Textos de `T("english")` (una sola cadena); i18n lo hace freebuff.
- Cada pack: `node --check`, test de humo en `unsorted/dev/*_test.js` que corre todas las opciones de todas las escenas ganando y perdiendo (como `gang_sets_smoke.js`, que ejecuta 504 opciones).

---

## 2. Sistemas compartidos (el "motor creativo")

### 2.1 Fama
- `fame` 0..100 con niveles: Nobody (0-9), Local (10-24), Regional (25-44), National (45-64), International (65-84), Icon (85-100).
- Sube con virales, lanzamientos, portadas, premios, escandalos (si, tambien), y decae -1..-3 por ano sin actividad.
- Alimenta `fame-bar.js`. Por nivel se desbloquean escenas, precios y ofertas.
- Efectos sociales: reconocimiento en la calle, paparazzi (eventos), ofertas de marcas.

### 2.2 Plataformas y followers
- Plataformas: TikTok, Instagram, YouTube, SoundCloud/Spotify.
- Cada una con `followers` y un multiplicador de que tan facil es crecer.
- Acciones: subir clip, live, colaboracion, trend, comprar ads (cuesta plata, sube alcance pero con rendimientos decrecientes), comprar bots (barato, riesgo de ban y de escandalo).
- Se reusa `golive.js` como minijuego opcional de "Go Live" (se le pasa la plataforma y devuelve `{followers, gifts, rep, heat, banned}`, que es lo que ya devuelve para Gang Wars).

### 2.3 Dinero
- Tres bolsillos: `state.money` (tu plata), `creative.cash` (caja de la carrera) y deudas (prestamos de label/agencia).
- Ingresos: streams, shows, merch, regalias, adelantos, cachet de modelo, sponsors, comisiones de beats.
- Gastos: estudio, marketing, manager, abogado, equipo, viajes, ropa, fisio/gym.
- Quiebra: no pagas el adelanto = el label te embarga regalias; no pagas el estudio = lo pierdes.
- Todo pasa por `localPrice`/`usd` del juego (como hace `gang.js`) para respetar moneda del pais.

### 2.4 Equipo (manager, abogado, publicista, ingeniero)
- Contratables con salario anual. Cada uno da un modificador:
  - **Manager**: +10% a ofertas, filtra escenas malas, cobra 15-20%.
  - **Abogado**: baja riesgo en contratos y demandas.
  - **Publicista**: baja el impacto de escandalos, sube fama por titular.
  - **Ingeniero de sonido / fotografo**: sube calidad de lanzamientos / portafolio.
- Pueden traicionarte (rob de plata, filtrar un secreto) con probabilidad baja y escenas de 3 opciones.

### 2.5 Escandalos y prensa (comun)
- Tabla de escandalos (infidelidad, plagio, drogas, mala conducta, tweet viejo, pelea, deuda).
- Cada uno es una escena de 3 caminos: negar, pedir disculpas, contraatacar. Resultados con fama, rep, dinero y relaciones.
- Se conecta con `fame` (mas famoso = mas riesgo y mas ruido).

### 2.6 Premios
- Ceremonias anuales (musica, moda) con nominaciones por reputacion + calidad + suerte. Ganar da fama, dinero y una escena de discurso de 3 opciones.

---

## 3. Carrera 1: Musica Independiente (`indie-music.js`)

### 3.1 Concepto
Eres tu propio sello. Nadie te paga adelanto, nadie se queda con tus masters. Todo lo que ganas es tuyo, pero todo lo que gastas tambien. Es la carrera que mas reusa del juego (rap de gang, live, fama).

### 3.2 Arranque
- Desde 10 anos: "Grabando en el cuarto" (kid mode: bars, un microfono viejo, el celular).
- Elegir **genero** (hip hop, trap, drill, pop, R&B, reggaeton, rock, EDM, latino urbano, country...) y **nombre artistico** (input libre + dado, como la gang).
- Atributos de carrera: `skill`, `style`, `image`, `hype`, `quality` (ultimo lanzamiento), `catalog` (lista de canciones).

### 3.3 Loop principal (4 acciones al ano)
1. **Write & record** (escena de 3 opciones): cuarto / estudio barato / estudio top / colaboracion. Produce un demo con calidad variable.
2. **Release**: elegir plataforma y plan de marketing (cero, organico, ads, playlist payola ilegal con riesgo). Resultado: streams y fans.
3. **Perform**: open mic, bar, festival chico, festival grande, residency. Cachet segun fama.
4. **Promote**: TikTok challenge, live, podcast, radio, collab, beef (si hay rival), merch drop.
5. **Business**: abrir sello propio (fichar a otros artistas), vender merch, vender beats, licenciar canciones a peliculas/juegos.

### 3.4 Catalogo y streams
- Cada cancion: `{id, title, genre, quality, year, plat, streams, viral}`.
- Streams anuales por cancion = `base(quality, hype, fame) * decay(edad) * plataforma`; un viral multiplica x5 a x30 por un ano y deja cola.
- Un solo exito puede mantenerte. Eso crea decisiones: gastar en una promo gorda o sacar muchos singles.
- Regalias netas por plataforma (distintas): Spotify bajo, YouTube medio, sync/licencia alto.
- Albumes: juntar 8-14 canciones, tarjeta de portada (reusar `unsorted/musician/album.png` y los `aw-*.png` si aplica), bonus de fama y ventas.

### 3.5 Eventos y escenas (cada una de 3 opciones)
- Primer viral, hater famoso, copyright strike, bot farm, sample sin permiso (demanda), colab con artista grande, beef con otro artista (puede tocar las gangs), festival que te cancela, tu fan numero uno, label que te busca, plagio, burnout, lesion de garganta, estudio que se inunda, roba tu hard drive, ex que filtra, etc.
- Meta: **60+ escenas** al terminar la fase 3, con 3 variantes por tipo comun (como en gang-scenes: cada `kind` con 2-4 escenas).

### 3.6 Progresion
- Niveles: Bedroom artist -> Local act -> Regional name -> National indie star -> International act -> Independent icon.
- Hitos: 1k / 10k / 100k / 1M seguidores, primer 100k streams en una cancion, primera gira, primer album, primer premio.
- Cada hito da escena propia y desbloqueos (manager, estudio propio, sello, tour).

### 3.7 Opciones de carrera (ramas)
- **Seguir independiente**: te quedas con todo; techo de fama alto solo con mucho trabajo.
- **Firmar con un label** (enlace a `musician.js`): ofertas segun fama; adelanto + regalias bajas; riesgo de perder masters. Se hace con escenas de negociacion (3 opciones: aceptar / negociar / rechazar).
- **Distribuidora** (punto medio): te da alcance sin ser dueno; cobra 15-30%.
- **Crear tu propio sello**: fichas artistas (NPCs con vida propia, seccion 7), cobras 30-50% y te vuelves productor-empresario.
- **Dejarlo**: final "Se acabo".

### 3.8 Finales
- Independent Icon (fama 85+, catalogo de oro, premios).
- One-hit wonder (un solo exito enorme, nada despues).
- Sellout (firmaste todo, ya no controlas tu arte).
- Underground legend (poca fama, culto, mucha rep).
- Quiebra / burnout.
- Retirada con regalias (cobras de por vida segun catalogo).

### 3.9 Conexiones con gangs
- Si eres rapero y tienes gang propia: tus canciones suben rep de calle y heat (la tabla de `gang-scenes.js` ya tiene `rap`, `diss`, `live`). Se unifica `o.rap` con `creative.indie` (migracion: `o.rap.skill` -> `indie.skill`, `o.rap.fans` -> `followers`).
- Beefs musicales con sets de la ciudad (gang-life ya los tiene): un diss tuyo hacia un set mueve su `op`.
- Un artista famoso puede ser reclutado, protegido o extorsionado por una gang.

---

## 4. Carrera 2: Productor Musical (`music-producer.js`)

### 4.1 Concepto
Eres el que hace el sonido. Tus beats son tu producto. Ganas por venta de beats, por puntos en canciones (regalias de produccion) y por lo que hagas con tus artistas (o con tu propio sello).

### 4.2 Arranque
- Desde 12 anos: laptop vieja, FL Studio crackeado, YouTube tutorials.
- Atributos: `skill` (mezcla), `ear` (oido para hits), `catalog` de beats, `rep` en el circuito, `gear` (equipo).

### 4.3 Equipo y estudio (progresion de gear)
- Tiers: laptop / interfaz + mic / home studio / estudio alquilado / estudio propio / estudio con consola grande.
- Cada tier sube `quality` de los beats y desbloquea servicios (grabar bandas, orquesta, mastering).
- Gastos por tier (renta, mantenimiento); riesgo de robo, inundacion, apagon.

### 4.4 Loop principal (4 acciones al ano)
1. **Make beats**: escena de 3 opciones (sampleo / sintes / live instruments). Produce 2-6 beats con calidad variable. Sample sin permiso = riesgo de demanda.
2. **Sell beats**: BeatStars-like (precio fijo), leasing, exclusivos, pitching a un artista. Cada uno con probabilidad por `rep`/`ear`.
3. **Work with an artist**: sesion (3 opciones de enfoque: dejarlo en paz, dirigirlo, remixar su idea). Calidad de la cancion depende de ti y del artista.
4. **Network**: sesiones, camp de composicion, ir a LA/Nashville/Atlanta/Medellin, cena con un A&R.
5. **Business**: cobrar puntos, abrir sello, fichar artistas, comprar catalogos, hacer publishing.

### 4.5 Modelo de ganancias
- **Beat sale**: pago unico ($20-$5,000+ segun tier).
- **Producer fee**: adelanto por cancion para un artista (depende de la fama del artista).
- **Points / royalties**: % de las regalias de la cancion (el dinero largo plazo).
- **Publishing**: derechos de composicion; se pueden vender (cashout) o conservar.
- **Sync**: licencias a series, peliculas, juegos, comerciales.

### 4.6 Escenas (3 opciones)
- Artista que no aparece, sample ilegal, beat robado, artista pide cambiar todo, el hit llega a la radio, artista famoso quiere tu beat pero no pagar, compositor fantasma, label que te debe, split sheet disputado, rival que te copia el sonido, burnout creativo, desastre de mezcla, premio de produccion.
- 60+ escenas en total al cerrar la carrera.

### 4.7 Progresion
- Bedroom producer -> Local producer -> Regional name -> Hitmaker -> Platinum producer -> Legendary producer.
- Hitos: primer beat vendido, primer artista, primer #1 local, primer platino, primer Grammy-like.
- Desbloqueos: manager, ingeniero, sello propio, estudio propio, "producer tag" (sello de voz que suena en todos tus beats, sube hype).

### 4.8 Finales
- Legend (catalogo enorme, publishing propio, hall of fame).
- Mogul (sello + estudio + edificio).
- Ghostwriter / backstage king (poca fama, mucha plata).
- Burnout.
- Retiro con catalogo.

### 4.9 Conexiones
- Cada artista NPC que produces vive en `creative-world.js` con carrera propia (sube y baja). Tu carrera depende de la suya.
- Con **indie-music**: puedes producirte a ti mismo (bonus de calidad y mas margen) y producir a otros jugadores IA.
- Con **gangs**: producir al rapero de tu set sube su rep y tu rep de calle; si el rapero cae preso, pierdes la sesion.
- Con **modeling**: videos musicales y portadas (cross-promotion).

---

## 5. Carrera 3: Modeling (`modeling.js`)

### 5.1 Concepto
Cuerpo y cara como negocio. Vives de castings, campanas y redes. El juego ya tiene Looks (atributo) y la agencia como trabajo. Aqui se vuelve carrera con altibajos, escandalos y salidas (actuar, marca propia, influencer).

### 5.2 Arranque
- Desde 14 anos (con tutor hasta 18, escenas de padres/tutor): "descubrieron tu foto".
- Atributos: `looks` (ya existe), `walk`, `camera`, `charisma`, `portfolio` (lista de trabajos), `fitness`.
- Tipos de modelo (se elige al principio o se descubre): runway, comercial, fitness, plus-size, alta moda, influencer-modelo, parts model.

### 5.3 Loop principal (3 acciones al ano, con temporadas)
1. **Casting** (escena de 3 opciones segun tipo): llegar temprano / hacer lo tuyo / improvisar. Resultado: trabajo, "callback" o rechazo.
2. **Shoot**: sesion para una marca o revista (la calidad depende de fotografo y equipo).
3. **Runway season**: semanas de moda (NY, Londres, Milan, Paris). Muchos desfiles, desgaste, escenas de backstage.
4. **Social & brand**: contenido para Instagram/TikTok, colaboraciones, embajadora de una marca.
5. **Self-care**: gym, dieta, piel, descanso, terapia (sube `looks` y baja estres, cuesta plata).

### 5.4 Agencias y contratos
- Niveles de agencia: local / regional / nacional / top (con nombres ficticios o parodia, nunca marcas reales de agencia).
- Contrato: porcentaje de la agencia (15-30%), exclusividad, duracion. Negociacion con escena de 3 caminos.
- Se puede ir **freelance** (todo tuyo, menos trabajos) o firmar exclusivo (mas trabajos, menos plata por trabajo).

### 5.5 Trabajos y marcas
- Tipos: catalogo, e-commerce, editorial, publicidad, portada, desfile, campana de lujo, video musical, cameo.
- Marcas ficticias por categoria (lujo, deportiva, cosmetica, streetwear, belleza). Nunca marcas reales.
- Paga = tarifa base(tipo, fama) * factor de marca * factor de contrato - comisiones.
- **Portafolio** (lista con tope 40): cada trabajo suma prestigio; una portada grande vale mucho.

### 5.6 Cuerpo, edad y salud (con cuidado)
- Looks y fitness afectan el exito, pero el juego no debe glorificar trastornos. Escenas de **presion de la industria** con caminos reales: resistir, buscar ayuda, retirarse, denunciar.
- Tabu: no hay opciones que premien ayunos extremos ni conductas peligrosas; si salen en una escena, son la **mala opcion** y tienen consecuencias claras.
- Edad: la industria cambia; la carrera tiene "pico" a los 18-28 y camino a **segunda carrera** (actor, productor, fundador de marca, mentor).

### 5.7 Escenas (3 opciones)
- Fotografo que cruza la linea, agente que exige mas, rival que te sabotea, casting con letra chica, modelo famosa que te protege, marca que te cancela por un tuit, accidente de pasarela, piel mala el dia del shoot, paparazzi, oferta de reality, ex que filtra fotos, estafa de "agencia", viaje con conflicto.
- 60+ escenas con tres caminos cada una.

### 5.8 Progresion
- New face -> Local model -> Regional model -> National model -> International model -> Supermodel.
- Hitos: primer casting ganado, primera portada, primer desfile grande, primera campana de lujo, primera "Vogue-like" (revista ficticia), primer premio.
- Desbloqueos: agencia mejor, manager, publicista, linea de ropa propia, contrato de embajadora.

### 5.9 Finales
- Supermodel Icon (fama 85+, portadas, marca propia).
- Reinvencion (actriz/actor, productor, empresaria).
- Mentor (abres tu agencia).
- Burnout o retirada temprana (con plata o sin).

### 5.10 Conexiones
- **Musica**: videos musicales y portadas de album (tu `looks` sube la nota de un lanzamiento).
- **Gangs**: una modelo famosa en la ciudad atrae atencion (extorsion, proteccion, fiestas). Escenas especificas.
- **Redes**: el modelo influencer usa los mismos followers que el artista.

---

## 6. Como se conectan las tres con `musician.js` y entre si

### 6.1 Migracion y puentes
- `musician.js` sigue intacto (esta minificado y funciona). No se reescribe.
- Un **puente** `FL_CREATIVE.bridge` expone: `signLabel(offer)`, `leaveLabel()`, `inLabel()` para que indie-music pueda decir "firmaste con label" y que `musician.js` lo maneje (o al reves).
- Regla: un jugador solo puede estar **en una** carrera musical activa a la vez (musician con label, indie, o producer), pero puede **cambiar** (con escenas) y conserva el catalogo y la fama.

### 6.2 Cruces entre carreras
- Artista indie -> productor propio: bonus de calidad y mas margen.
- Productor -> artista: te lanzas tu mismo con tus beats.
- Modelo -> artista: tu imagen sube el hype; video musical propio.
- Artista -> modelo: contratos de marca por fama, sin pasar por castings.
- Todas -> sello propio (ver 7.3).

### 6.3 Compatibilidad con ocupaciones existentes
- Si el jugador ya tiene el trabajo "Music Producer" o "Model" de la lista, la carrera nueva **arranca desde ese nivel** (no pierde progreso). Hook de lectura: `/Music Producer/.test(e.t)`, `e.c === "Modeling Agency"`.

---

## 7. Mundo vivo (`creative-world.js`): NPCs, sellos, agencias, marcas

Como `gang-life.js`: lo que no es del jugador tiene vida propia, calculada por hash, y solo se guarda lo que el jugador toco.

### 7.1 Artistas NPC
- ~200 artistas ficticios generados por hash (nombre, genero, ciudad, nivel). Cada uno con `fame`, `momentum`, `beefs`, `label`.
- Hacen sus cosas: sacan singles, tienen virales, pelean, firman, se caen, ganan premios. Titulares tipo feed del mapa de gangs.
- Pueden ser tus colaboradores, rivales, clientes (si eres productor), o fichajes (si tienes sello).

### 7.2 Sellos y distribuidoras
- ~20 sellos ficticios con personalidad: grande y abusivo, indie amigable, de gang, de pop fabrica, de latinos urbanos.
- Cada uno ofrece contratos con terminos distintos (adelanto, regalias, masters, duracion).
- Se pueden caer, fusionar o comprar (mismo patron que sets).

### 7.3 Tu propio sello
- Se abre desde indie o producer. Fichas artistas NPC (negociacion de 3 opciones), adelantas plata, cobras porcentaje.
- Decisiones de roster: apostar por uno, repartir, dejar a uno ir, demandas por contrato.

### 7.4 Agencias y marcas (modeling)
- ~15 agencias y ~40 marcas ficticias por categoria, con presupuesto y gusto (por ejemplo "busca rostro joven").
- Cada ano cambian contratos y portadas entre NPCs; el jugador compite por los puestos.

### 7.5 Feed de noticias
- Un feed global ("On the scene") con titulares de los NPCs y del jugador. Se muestra en la pantalla de carrera y tambien en el feed de fame-bar.

---

## 8. Escenas: cuanto, de que tipo, y como se escriben

### 8.1 Presupuesto de contenido (minimo para considerar "terminado")
| Carrera | Tipos de escena (`kind`) | Escenas | Opciones totales |
|---|---|---|---|
| Indie | write, record, release, promote, perform, viral, hater, label, merch, beef, tour, burnout, award | 65+ | 195+ |
| Producer | beats, sell, session, network, split, sample, publishing, label, ghost, tour, award, burnout | 60+ | 180+ |
| Modeling | casting, shoot, runway, brand, agency, scandal, care, paparazzi, award, reinvent | 60+ | 180+ |
| Comun | scandal, press, team, legal, money, relationship, health | 40+ | 120+ |

Total: 225+ escenas, 700+ opciones, todas con texto de victoria y de derrota (no "It worked" generico).

### 8.2 Plantilla de escena
```
{ t: "Title", l: "Lead text with {artist} {city} {brand}", min: 14, if: (C) => C.fame >= 10, o: [
  ["Option A", (C) => 0.4 + C.skill / 200,
     W("Win text", { fame: 2, followers: { tiktok: 120 }, money: 200 }),
     W("Lose text", { fame: -1, stress: 3 })],
  ["Option B", 0.7, W(...), W(...), { cost: 500 }],
  ["Option C", 1,   W(...), W(...)]
]}
```
- Placeholders: `{artist}`, `{rival}`, `{label}`, `{brand}`, `{city}`, `{song}`, `{producer}`, `{agency}`.
- Cada opcion tiene un **camino distinto** (no tres formas de lo mismo): arriesgada, segura, y una que cuesta plata o una relacion.
- Reglas de calidad: al menos 2 variantes por `kind`, sin texto generico, sin repetir el mismo desenlace, consecuencias a largo plazo (flags: `flag:{estranged_label:true}`).

### 8.3 Eventos anuales (cruzados)
- Calculados al pasar el ano segun nivel de fama, deudas, contratos y NPCs. 2-3 popups como mucho por ano para no saturar.
- Tabla de probabilidades base, reglas de "no repetir en 3 anos", y tope de escenas por ano.

---

## 9. UI y flujo de pantallas (estilo del juego)

### 9.1 Pantalla de cada carrera
Mismo patron que Gang Bang (`frame`, `row`, `sList`):
- **Header**: nombre artistico, nivel, fama, dinero de la carrera.
- **Orders** (acciones del ano): filas con icono (de `unsorted/emoji/` verificados), subtitulo con requisito o costo, y deshabilitada si no hay acciones.
- **Catalog / Portfolio**: lista de canciones, beats o trabajos con filtros.
- **Team**: manager, abogado, publicista, ingeniero.
- **Business**: sello propio, merch, linea de ropa, estudio.
- **Charts**: ranking de la ciudad/pais (NPCs + tu) con refresco cada ano.
- **Get out**: retirarte, cambiar de carrera, vender catalogo.

### 9.2 Graficos y visuales
- **Charts en vivo** (como el mapa en vivo): lista del top 10 de tu ciudad con movimiento y titulares, actualizada mientras la pantalla esta abierta.
- Linea de tiempo de la carrera (hitos con iconos).
- Para modeling: tarjeta de portada generada por codigo (SVG con tu cara del avatar + nombre de revista ficticia). Se reutiliza el render del avatar (`composeFace`), no se necesita arte nuevo.
- Para musica: tarjeta de portada de album (reusar `unsorted/musician/album.png` como base + titulo).

### 9.3 Notas de UX
- Nada de listas planas gigantes: paginar, filtrar, buscar (lecciones de `gang-sets.js`).
- Todos los textos de boton cortos y en infinitivo.
- Mostrar siempre **que gasta cada opcion** (costo) antes de elegir; una opcion no disponible se ve gris con la razon.

---

## 10. Balance (numeros iniciales, ajustables)

### 10.1 Streams y dinero (indie)
- Regalia neta por 1,000 streams (ajustable): Spotify ~$3, YouTube ~$2, SoundCloud ~$1, sync ~$500 por uso chico.
- Cancion promedio (calidad 50, fama 10) = ~3k streams/ano = ~$9. Una buena (calidad 80, fama 40) = ~250k/ano = ~$750. Un viral = x5..x30 por un ano.
- Objetivo: **no se vive de musica antes de fama ~25**, salvo con un viral. A fama 60+, ingresos medio-altos. A fama 85+, riqueza.

### 10.2 Producer
- Beat vendido: $20 (tier 1) a $5,000+ (tier 5). Producer fee: $200-$50,000 por cancion. Puntos: 2-5% de regalias.
- Gastos fijos por tier (renta + equipo): $0, $300/ano, $3k, $12k, $40k.

### 10.3 Modeling
- Catalogo local $200-$800 por dia; editorial $500-$5,000; campana nacional $20k-$200k; campana de lujo $100k-$1M+.
- Agencia se queda 20%. Manager 15%. Impuestos y viajes aparte.

### 10.4 Probabilidades
- Probabilidad base de exito por opcion: 0.35-0.75, con +skill/100 y +fama/200 y +equipo/50. Topes (0.05..0.95) como en `gang-scenes.js`.
- Un mal ano sigue siendo jugable: ninguna escena individual deja a un jugador sin salida.

### 10.5 Anti-exploits
- Tope de lanzamientos por ano (2 singles + 1 album), rendimientos decrecientes de bots y ads, limites en regalias por una sola cancion, y escenas de auditoria.
- Si se detecta spam de acciones gratuitas sin consumir ano, no se paga.

---

## 11. Datos y saves

- `state.creative` es JSON puro (sin funciones, sin Set/Map). Version `v` con migraciones.
- Topes: catalogo 60, trabajos de modelo 40, logs 12, NPCs vistos 60, relaciones 40.
- NPCs/sellos/agencias/marcas: **calculados por hash** y solo se guarda el delta (estado de los que el jugador toco).
- Compatibilidad: `state.gangLife.own.rap` se migra una vez a `creative.indie` (flag `migratedRap`).
- Saves viejos sin `state.creative`: se crea al abrir la carrera, nunca se rompe nada.

---

## 12. Plan por fases (cada una commiteable, con test en Node)

**Fase 0: base y verificacion**
- Verificar de nuevo `musician.js`, `golive.js`, `fame-bar.js`, `03-jobs-and-hiring.js`, `01-setup-and-stats.js` (nada se asume).
- Script `dev/creative_emoji_test.js` que revisa que todos los codigos de emoji existan en `unsorted/emoji/`.

**Fase 1: `creative-core.js`**
- Motor de escenas general, fama, plataformas, dinero, equipo, escandalos, premios, hooks anuales.
- Test: motor con escenas de prueba (todas las opciones, ganar y perder).

**Fase 2: `indie-music.js`**
- Pantalla, catalogo, streams, lanzamientos, shows, niveles, hitos, 65+ escenas, finales.
- Migracion de `o.rap`.
- Puente con `musician.js` (label).

**Fase 3: `music-producer.js`**
- Gear, beats, ventas, artistas NPC, puntos, sello, 60+ escenas, finales.

**Fase 4: `modeling.js`**
- Agencias, castings, portafolio, runway, marcas, cuidado, 60+ escenas, finales.
- Tarjeta de portada por SVG.

**Fase 5: `creative-world.js` y feed**
- 200 NPCs con vida, sellos, agencias, marcas, feed de titulares.

**Fase 6: cruces y eventos**
- Cruces entre carreras (6.2), `creative-events.js`, premios, colaboraciones, escandalos cruzados.
- Conexion con gangs (tablas de `gang-scenes.js` y `gang-life.js`).

**Fase 7: calendario por meses (opcional) y pulido**
- Meses para lanzamientos y temporadas de moda; balance con datos de partidas simuladas (script que corre 1000 vidas y reporta ingresos medios por nivel).

**Fase 8: i18n y cierre**
- Lista de textos nuevos a freebuff (ES/PT); verificar `?v=` de `es.js/pt.js`.
- `CONTEXT.md` y `HANDOFF.md`.

---

## 13. Tests (todo en Node)

- `dev/creative_core_test.js`: motor, fx, topes, costos.
- `dev/indie_smoke.js`, `dev/producer_smoke.js`, `dev/modeling_smoke.js`: abren la pantalla, ejecutan todas las opciones de todas las escenas (ganando y perdiendo, `Math.random` forzado a 0.001 y 0.999) y verifican que cada escena tenga exactamente 3 opciones.
- `dev/creative_world_test.js`: simula 3,000 pasos de NPCs y verifica variedad de eventos y tope de estado (como el test de `gang-life`).
- `dev/creative_balance_sim.js`: corre 1,000 vidas con una estrategia fija y reporta ingresos medios por nivel de fama.
- Salida corta: `| grep -i "FAIL\|OK\|FALLAS"`.
- Lo visual se reporta como "no visto en navegador".

---

## 14. Riesgos y decisiones abiertas

- **Contenido real vs ficticio**: nombres de artistas, sellos, agencias y marcas son **ficticios o parodia**. Nunca marcas ni personas reales (mismo criterio que con las gangs).
- **Contenido sensible (modeling)**: acoso, trastornos de la conducta alimentaria, presion por el cuerpo. Se manejan como **escenas de consecuencia** con salidas sanas; nada que premie conductas peligrosas.
- **Menores**: edades minimas y escenas de tutor; nada sexualizado en ninguna escena con menores.
- **Rendimiento**: los NPCs por hash; sin listas de 200 objetos en el save.
- **`musician.js` minificado**: se integra por puente, no se edita.
- **Internet**: estas carreras no dependen de internet. El mapa de gangs si lo usa (Esri/OSM), no se repite aqui.
- **Alcance**: 225+ escenas es mucho texto. Si hay que recortar, se baja el numero por tipo pero nunca se baja de **3 opciones con caminos distintos**.

Preguntas abiertas:
1. Orden de entrega: indie, producer, modeling (recomendado) o modeling primero.
2. Un solo pack grande o tres separados (recomendado: tres separados).
3. Calendario por meses (fase 7) o quedarse con acciones por ano.
4. Charts y feed en vivo tambien para estas carreras (recomendado: si).
5. Idiomas extra mas alla de ES/PT.

---

## 15. Expansion (despues de las fases 0-8)

- **Actuacion**: salto natural desde modeling y musica (castings, series, peliculas), conectado con `director.js` (el director ya existe como pack).
- **Streaming/Influencer**: carrera de creador (YouTube/TikTok) con el motor de plataformas y `golive.js`.
- **Giras mundiales**: ciudades del juego, logistica, cancelaciones, ligadas a `cities.md`.
- **Estudio como negocio**: alquilar horas, ingenieros contratados, bandas locales.
- **Festivales propios**: organizarlos, programar artistas NPC, patrocinadores.
- **Legado**: regalias que heredan los hijos cuando el juego tenga API de hijos.
- **Moda**: linea de ropa propia con produccion, tiendas y desfiles (extension de modeling).
- **Cruce con crimen**: lavado de dinero via sello o club (usando `laundering.js`), extorsion a artistas, protegidos por una gang.
- **Eventos mundiales**: pandemia, huelga de la industria, nuevo formato (IA) que cambia las reglas del streaming.

---

## 16. Reglas del repo (de `CLAUDE.md`)
- Mod nuevo en `mod/content-packs/` + entrada en `scripts/tools/content-packs.js`; subir `?v=`; no tocar `game.html` salvo `content-packs.js?v=`.
- Textos nuevos en ingles; i18n lo hace freebuff. No tocar `unsorted/i18n/*.tsv` ni `build_i18n.py`.
- Tests solo en Node (`unsorted/dev/*_test.js`).
- Al terminar cada fase: seccion en `CONTEXT.md` y actualizar `HANDOFF.md`.
- Sin commit/push salvo que el usuario lo pida; sin Co-Authored-By de Claude.
- Los .md de la raiz son la fuente; no editar los de `unsorted/`.
