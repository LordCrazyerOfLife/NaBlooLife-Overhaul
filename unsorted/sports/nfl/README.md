# NFL: ligas, equipos, reglas y campeonatos

> Datos bajados el 2026-12-02. Equipos y logos: ESPN. Campeones: Wikipedia (*List of Super Bowl champions*, hasta el **Super Bowl LX**). Formato y playoffs: Wikipedia (*National Football League*, *NFL playoffs*, *NFL regular season*). Lo marcado con (*) es de memoria y no lo verifiqué en esta sesión.
> Todo se regenera con `python _art-src/fetch_nfl_assets.py` (pide `pillow` y `beautifulsoup4`).

## Qué hay en esta carpeta
- `leagues/` — `nfl.png` (escudo NFL), `afc.png`, `nfc.png` (las dos conferencias).
- `divisions/` — 8 insignias (`afc-east.png` ... `nfc-west.png`). **No existe logo oficial de las divisiones**: son insignias generadas por script (color de conferencia + texto).
- `teams/<conf>/<division>/<abbr>.png` — los 32 logos, 500x500 RGBA (mismo formato que `nba/logos`).
- `nfl-data.json` — equipos (abbr, ciudad, apodo, conferencia, división, colores, id ESPN, ruta del logo, SB ganados/perdidos) y los 60 Super Bowls.

## Estructura de la liga
32 equipos en 2 conferencias (AFC y NFC), 4 divisiones de 4 equipos cada una (East, North, South, West):
- **AFC East**: Buffalo Bills, Miami Dolphins, New England Patriots, New York Jets
- **AFC North**: Baltimore Ravens, Cincinnati Bengals, Cleveland Browns, Pittsburgh Steelers
- **AFC South**: Houston Texans, Indianapolis Colts, Jacksonville Jaguars, Tennessee Titans
- **AFC West**: Denver Broncos, Kansas City Chiefs, Las Vegas Raiders, Los Angeles Chargers
- **NFC East**: Dallas Cowboys, New York Giants, Philadelphia Eagles, Washington Commanders
- **NFC North**: Chicago Bears, Detroit Lions, Green Bay Packers, Minnesota Vikings
- **NFC South**: Atlanta Falcons, Carolina Panthers, New Orleans Saints, Tampa Bay Buccaneers
- **NFC West**: Arizona Cardinals, Los Angeles Rams, San Francisco 49ers, Seattle Seahawks

## Temporada
- Pretemporada de 3 semanas (agosto), luego **18 semanas de temporada regular** (sept-inicio de enero) con **17 partidos por equipo** y **una semana libre (bye)**: 272 partidos en total.
- Los partidos se juegan en 5 franjas: jueves por la noche, domingo (la mayoría 1 pm ET, otros 4:05/4:25 pm), domingo noche, lunes noche.
- Calendario: cada equipo juega 6 partidos de división (2 contra cada rival), y el resto rota entre divisiones y conferencias según una fórmula que se repite por ciclos (*).

## Playoffs
- **14 equipos** (desde la temporada 2020): **7 por conferencia** = 4 campeones de división + 3 comodines (*wild cards*, los mejores récords restantes). Se siembran 1-7; los campeones de división siempre quedan arriba de los comodines.
- El **sembrado #1** de cada conferencia tiene **bye** en la primera ronda.
- Eliminación directa en 4 rondas: **Wild Card** (2º recibe al 7º, 3º al 6º, 4º al 5º), **Divisional**, **Campeonato de Conferencia** (AFC y NFC) y el **Super Bowl**.
- Desempates (récord general, contra rivales comunes, etc.) se aplican en orden hasta que se resuelve; el ranking dentro de la división solo importa para los campeones de división.

## Reglas básicas del juego (*)
- 11 jugadores por lado. 60 minutos en 4 cuartos de 15, con medio tiempo de 12 min.
- Ataque: **4 downs para avanzar 10 yardas**; si no, cede el balón (normalmente se patea en 4º down).
- Puntos: touchdown **6**, punto extra **1** (patada) o conversión de **2** (corrido o pase), gol de campo **3**, safety **2**.
- Campo de 100 yardas + 2 zonas de anotación de 10; el balón cambia de mano por punt, intercepción, fumble recuperado, o en downs.
- Penales típicos: fuera de lugar / salida en falso (5 yardas), holding (10), interferencia de pase (falta en el sitio), roughing the passer (15) (*).
- **Overtime**: tiempo extra de 10 min en temporada regular (puede terminar empatado) y de 15 min en playoffs, que no termina empatado. Desde la reforma de playoffs (2022) *ambos equipos tienen al menos una posesión*; la liga extendió eso a la temporada regular en 2025 (*, verifícalo antes de usarlo en el juego).
- Patada inicial: desde la temporada 2024 se usa la patada inicial "dinámica" con formación nueva; el touchback pasó a las 35 yardas en 2025 (*).

## Campeonatos
- **Super Bowl**: el juego final, entre campeón de la AFC y campeón de la NFC. Se juega desde la temporada 1966 (SB I, enero de 1967). El trofeo se llama **Vince Lombardi Trophy**. En 1966-1969 se enfrentaban el campeón de la NFL y el de la AFL; tras la fusión de 1970 son AFC contra NFC.
- Antes de eso la NFL decidía su campeón con el **NFL Championship Game** (desde 1933) y por mejor récord (1920-1932). Los Packers tienen más títulos de liga que nadie si cuentas esa era (*).
- **Campeón vigente:** Seattle Seahawks (venció 29-13 a los New England Patriots en el SB LX, 8-feb-2026, Levi's Stadium).
- Únicos dos equipos que ganaron el Super Bowl en su propio estadio: Tampa Bay (LV) y Rams (LVI).
- Equipos que **nunca han jugado un Super Bowl**: Browns, Texans, Jaguars y Lions.

### Últimos 10 Super Bowls
- **LI** (2016): New England Patriots 34-28 Atlanta Falcons · NRG Stadium, Houston, Texas
- **LII** (2017): Philadelphia Eagles 41-33 New England Patriots · U.S. Bank Stadium, Minneapolis, Minnesota
- **LIII** (2018): New England Patriots 13-3 Los Angeles Rams · Mercedes-Benz Stadium, Atlanta, Georgia
- **LIV** (2019): Kansas City Chiefs 31-20 San Francisco 49ers · Hard Rock Stadium, Miami Gardens, Florida
- **LV** (2020): Tampa Bay Buccaneers 31-9 Kansas City Chiefs · Raymond James Stadium, Tampa, Florida
- **LVI** (2021): Los Angeles Rams 23-20 Cincinnati Bengals · SoFi Stadium, Inglewood, California
- **LVII** (2022): Kansas City Chiefs 38-35 Philadelphia Eagles · State Farm Stadium, Glendale, Arizona
- **LVIII** (2023): Kansas City Chiefs 25-22 San Francisco 49ers · Allegiant Stadium, Paradise, Nevada
- **LIX** (2024): Philadelphia Eagles 40-22 Kansas City Chiefs · Caesars Superdome, New Orleans, Louisiana
- **LX** (2025): Seattle Seahawks 29-13 New England Patriots · Levi's Stadium, Santa Clara, California

### Super Bowls por equipo (hasta el LX)
| Equipo | Gan. SB | Perd. SB |
|---|---|---|
| New England Patriots | 6 | 6 |
| Pittsburgh Steelers | 6 | 2 |
| Dallas Cowboys | 5 | 3 |
| San Francisco 49ers | 5 | 3 |
| Kansas City Chiefs | 4 | 3 |
| Green Bay Packers | 4 | 1 |
| New York Giants | 4 | 1 |
| Denver Broncos | 3 | 5 |
| Las Vegas Raiders | 3 | 2 |
| Washington Commanders | 3 | 2 |
| Los Angeles Rams | 2 | 3 |
| Miami Dolphins | 2 | 3 |
| Philadelphia Eagles | 2 | 3 |
| Indianapolis Colts | 2 | 2 |
| Seattle Seahawks | 2 | 2 |
| Baltimore Ravens | 2 | 0 |
| Tampa Bay Buccaneers | 2 | 0 |
| Chicago Bears | 1 | 1 |
| New Orleans Saints | 1 | 0 |
| New York Jets | 1 | 0 |
| Buffalo Bills | 0 | 4 |
| Minnesota Vikings | 0 | 4 |
| Cincinnati Bengals | 0 | 3 |
| Atlanta Falcons | 0 | 2 |
| Carolina Panthers | 0 | 2 |
| Arizona Cardinals | 0 | 1 |
| Los Angeles Chargers | 0 | 1 |
| Tennessee Titans | 0 | 1 |
| Cleveland Browns | 0 | 0 |
| Detroit Lions | 0 | 0 |
| Houston Texans | 0 | 0 |
| Jacksonville Jaguars | 0 | 0 |
