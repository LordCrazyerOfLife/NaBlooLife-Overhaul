# Flujo de dinero, inflación y ganancia (NaBlooLife-overhaul)

Resumen del sistema económico tal como está en el código hoy. No es una guía de diseño: es lo que hace el juego.
Rutas relativas a la raíz. Para el mapa general ver `MAP.md`.

---

## 0. Resumen en 12 líneas

- Todo el dinero interno está en **USD nominales** (`state.money`). El jugador ve la moneda local solo al dibujar (`usd()` + pack `local-currency`).
- `state.money` es la **cuenta corriente**: ahí entran sueldos, ventas, premios, delitos y negocios; de ahí salen compras, impuestos y gastos.
- `state.cash` es el **bolsillo** (cajero, sobornos, pagos sueltos). No da interés.
- `state.bankAccts` son las **cuentas de ahorro** (savings, money market, high-yield). Dan interés anual y se suman al saldo del perfil (`bankTotal`), pero **no** al "net worth".
- La **inflación es 3% anual** (`inflFx = 1.03^(año-2026)`), aplicada a sueldos y a precios de autos. Está apagada en la era `1800s`, que usa su propia tabla (`eraLvl`).
- Los **impuestos** usan tramos de 2026: el motor desinfla el sueldo, calcula el impuesto y lo vuelve a inflar. Así nadie cae en el tramo máximo solo por inflación.
- Los deportes no usan `inflFx`: usan **`FL_SPORT_IDX`** (sueldo real de deportista por año) y, en combate, un piso `eraF`.
- **"Harder Money"** está **encendido por defecto** y multiplica casi todos los ingresos por **0.65** (`hardInc`). No toca ventas de bienes, intereses, herencias, apuestas devueltas ni transferencias.
- La deuda existe: saldo negativo libre, préstamo de auto (7% plano, 5 años), hipoteca (5.5%, 30 años, 20% de entrada) y préstamo bancario de 1800s (5-6%, 5 años, con embargo).
- **No hay** costo de vida base (comida, alquiler si no tienes casa, servicios), ni tarjeta de crédito, ni *credit score*, ni sobregiro con interés en la era moderna.
- Las ganancias de bolsa/negocios son **nominales**; no descuentan inflación al vender.
- Protección: `nan-guard.js` bloquea escrituras no finitas en `money`/`cash`; `cents()` redondea a 2 decimales.

---

## 1. Dónde vive el dinero (`state`)

| Campo | Qué es | Archivo principal |
|---|---|---|
| `state.money` | Cuenta corriente / banco. El saldo que se ve arriba. Puede ser negativo. | `08-money-and-banking.js`, casi todo el juego |
| `state.cash` | Efectivo en el bolsillo (cajero, actos pagados en cash). No da interés. | `08`, `09-banking-and-email.js` |
| `state.bankAccts[]` | Cuentas de ahorro: `{type, num, bal, opened, hist, earned}` | `08-money-and-banking.js` |
| `state.bankAcct` | Número de la cuenta corriente (4 dígitos) | `08` |
| `state.bankLoan1800` | Préstamo de la era 1800s: `{amt, left, pay, yrs, missed, bank}` | `09` |
| `state.bankTx[]` | Historial de transacciones (300 máx.) | `08` |
| `state.lastTax` / `state.taxHistory[]` | Último cálculo y los últimos 120 años de impuestos | `tax-engine.js`, `23` |
| `state.props[]` | Casas: `price`, `cond`, `expense`, `mortgage`, `yearsLeft`, `loan` | `07-housing-cars-and-assets.js` |
| `state.cars[]` | Autos: `price`, `base`, `cond`, `age`, `expense`, `loanPay`, `loanYears` | `07` |
| `state.heirlooms[]` | Reliquias con `value` (cuentan en net worth) | `25-health-and-event-picker.js` |
| `state.inv` | Portafolio de `invest.js` (acciones, fondos, bonos, cripto) | `invest.js` |
| `state.ws` | Mercado avanzado + corporativo del pack Wall Street | `mod/content-packs/wall-street.js` |
| `state.biz[]` | Negocios propios con su último estado de resultados (`last`) | `17-businesses-and-inventing.js` |
| `state.launder` | Dinero sucio pendiente y casos de lavado | `mod/content-packs/laundering.js` |
| `state.lifestyleCost` | Costo anual de "lifestyle creep" | `07` |

### `bankTotal` vs `netWorth` (ojo)

- `bankTotal()` (`01-setup-and-stats.js`) = `state.money + suma(bal de bankAccts)`. Es lo que se pinta en el perfil.
- `netWorth()` (`07`) = `state.money + casas (price × (0.8 + cond/250)) + autos (price) + reliquias (value)`.
- **`netWorth` no mira ahorros, inversiones, negocios, tierra, autos de colección aparte ni el dinero sucio.** Los logros y el costo de lifestyle usan ese número, así que un jugador con $10M en bolsa puede seguir "sin ser rico" para el logro.

---

## 2. Unidades, países y moneda visible

Hay **tres capas** que se pueden confundir:

1. **Precio base del juego en USD** (lo que se guarda en `state.money`). Los sueldos base de las tablas están pensados en dólares de 2026.
2. **Nivel de precios del país** (`PRICE_LVL`, `WAGE_LVL` en `01`). `wage(x) = x × wageLvl × inflFx()`; `goodsLvl = wageLvl^0.6/0.35/0.4`. Los precios de packs usan `localPrice(x) = x × PRICE_LVL[país]` (mínimo $5), y `eraPrice` en la era vieja.
3. **Moneda visible** (`usd()` en `02-avatar-and-faces.js` + `cur()` en `01` + `mod/content-packs/currency-fx.js`). El pack solo cambia cómo se **muestra**: multiplica por la tasa local (ej. RD$59 por USD) y pone el símbolo. Internamente sigue siendo USD.

Consecuencia: un auto puede pasar por `localPrice` (nivel del país) y luego por `fxRate` (tasa de cambio) al pintarse. Son dos ajustes distintos y se multiplican. Si se quiere un solo criterio de poder de compra, hay que unificar.

### Era 1800s

- `inflFx` devuelve **1** (ver abajo), así que no hay inflación por año.
- `eraLvl()` (`01:808`) interpola `ERA_LVL`: 1800 = 0.005, 1860 = 0.006, 1900 = 0.008, 1950 = 0.05, 2000 = 0.55, 2026 = 1.
- `eraCash(x)` (`02:1038`) convierte a libras: divide por `ERA_FX["£"] = 4.87`. Es lo que se **muestra**.
- `eraPrice(x)` = `x × eraLvl / 4.87`. `ep()` lo aplica a precios de compras viejas.
- Sueldos viejos: `oldWage(x) = eraCash(x × oldWageScale())`, con `oldWageScale = eraLvl / 0.0075`. Cuando `eraLvl` sube, el botón Age **re-escala** `state.job.pay` y `state.partJob.pay` (listener en `02`), para que el sueldo siga la época.

---

## 3. Inflación

### 3.1 Regla general (eras modernas)

```js
// 01-setup-and-stats.js
inflFx = (r) => {
  if (state.era === "1800s" || state.birthYear == null) return 1;
  return Math.pow(r || 1.03, state.birthYear + state.age - 2026);
};
```

- **3% anual** por defecto. `año = birthYear + age` (`yearNow` en `30`).
- Antes de 2026 el factor es **menor que 1** (un año 1990 vale ~0.34).
- Se puede pasar otra tasa: los autos de colección usan `inflFx(1.08)`; el resto `1.03`.
- `window.inflFx` lo publica `scripts/tools/era-money.js`, porque en `01` está declarado con `const` y los packs no lo veían. Ese archivo también publica `FL_SPORT_IDX`.

Usos directos:
- `wage(base) = base × wageLvl × inflFx()`; `wageHr` igual con centavos.
- Precio de autos nuevos: `base × goodsLvl("car") × 2.25 × inflFx(1.03)` (aprox.), con piso por clase (`tierClamp`).
- `carUpkeep`: costo mensual `5.63 × price^0.637 × inflFx / 12` (dólares de 2026 desinflados y reinflados).
- Lifestyle: el costo se calcula en dólares de 2026, se multiplica por `inflFx` y por `sqrt(wageLvl)`.

### 3.2 Impuestos e inflación

`unsorted/tax-engine.js` (`BitLifeTaxEngine.calculate`):
- Tramos, deducciones y créditos son de **2026**.
- Si `inflFx() ≠ 1`, **divide** sueldo, horas extra, propinas, comisión y bonus por `k`, calcula el impuesto y **multiplica** el resultado por `k`.
- Efecto: la carga fiscal relativa no sube solo porque los sueldos nominales crecen.
- En `1800s`, `k = 1`: se aplican tramos de 2026 a sueldos de época (en la práctica, casi todo cae bajo el mínimo y paga poco o nada).

### 3.3 Sueldos que suben solos

Dos mecanismos que se suman:

1. **Automático** (`23`, `payAnnualIncome`): tras pagar, `job.pay *= 1.03` cada año (excepto era `1800s`).
2. **Revisión anual con carrera profunda** (`unsorted/career-life.js`, `review`): `cola = infl()/cpi - 1` (tope 12%) y `merit` según desempeño (0.5% a 3.5%). El aumento es `cola × 0.9 + merit`; en era vieja solo `merit / 2`. Bonus extra si `perf ≥ 85` (4-20% del sueldo, 70% de las veces).
3. **Ascensos y headhunters** (`career-life.js`): ofertas de +10% a +28%, contador del jefe, y ascensos por reputación.

Resultado: un sueldo puede crecer ~3% (automático) **más** ~3-5% (revisión). Va por delante del 3% de inflación. Es intencional ("el sueldo ya no queda congelado"), pero el balance depende de que no se acumule demasiado.

### 3.4 Deportes: índice propio

- `scripts/tools/era-money.js`:
  `FL_SPORT_IDX(year)`: puntos reales de sueldo deportivo relativo a 2026: 1880 = 0.00012, 1950 = 0.0005, 1980 = 0.015, 2000 = 0.32, 2026 = 1; después de 2026, `1.04^(year-2026)`.
- NBA (`nba.js`), NFL (`nfl.js`), Track (`track.js`), fútbol, XC y otros packs usan `ifx()` = `FL_SPORT_IDX()` para contratos, bonos y patrocinios. Un jugador de 1950 gana dinero de 1950.
- Combate (`combat-sports.js`): `eraF(y) = clamp(0.35 + idx(y)×0.85, 0.35, 1.6)`. Evita que las bolsas viejas queden en $7; el dinero de pelea nunca baja de ~1/3 del presente.
- Los contratos NBA/NFL se renuevan con incrementos (1.01-1.04) además del índice.

### 3.5 Otras referencias de época

- `stocks1900.js`: retorno real del Dow Jones **1900-2009** año a año (`OLD_STOCKS.year(año)`); fuera de ese rango, 7% ± azar determinista. Las acciones de época usan ese retorno.
- `FL_PRICES` (`unsorted/prices.js`): salario, comida, alquiler, auto y casa por década y región 1900-1970. **Es solo dato**: `game.html` no lo carga hoy.
- `17`/`16`: `lvlAt`, `wageIdx = lvlAt × 1.008^(año-1860)`, `revIdx = wageIdx × 1.002^...`. Así escalan negocios, minas y granjas de la era 1800s/1900s.

### 3.6 Precios que NO siguen inflación

- **Casas modernas** (`07`, `makeListing`): precio = `tier × goodsLvl("house")`, sin `inflFx`. Con sueldos al 3%, las casas se abaratan en términos relativos con los años.
- **Valor de casa propia**: `price × (0.8 + cond/250)` (máximo 1.2× con condición 100, mínimo 0.8×). La condición baja 1-4 puntos por año, así que el valor **cae**; no hay plusvalía moderna.
- `homeIndex`/`HOME_MARKET` sí hacen crecer las casas **de la era vieja** año a año.
- Autos: el precio nuevo infla, pero el valor de reventa es `base × 0.86^edad × (0.5 + cond/200)`. Depreciación fuerte.
- Inversiones y negocios: valores nominales, sin ajuste por inflación al vender.

---

## 4. Fuentes de ingreso (de dónde entra dinero)

### 4.1 Empleo normal
- `taxJobs()` (`23`): arma el sueldo anual con `pay`, meses trabajados, horas extra (+50% por hora sobre 40), propinas (10-25% si el puesto es de servicio), comisión (si es ventas) y bonus (5-15% si `perf ≥ 85`, 50%).
- `payAnnualIncome()`: `settleAnnualJobPay` calcula impuestos y suma el **neto** a `state.money` una vez por año. Guarda `state.lastTax` y `taxHistory`.
- **Pago semanal** (`unsorted/week.js`): `(sueldo/52) × (1 - tasa efectiva)`, tope 60% de tasa. Se acumula en `state.weekPaid` y se **descuenta** del pago anual para no pagar dos veces.
- Pensión (`state.retired.pension`) y trabajo de medio tiempo (`state.partJob`) pasan por el mismo motor.
- Reparto call center / freelance / gigs: `03-jobs-and-hiring.js`, con `hardInc`.

### 4.2 Carreras especiales y creativas
- **Modelaje, indie, productor** (`mod/content-packs/modeling.js`, `creative-core.js`, `music-producer.js`): los ingresos van directo a `state.money` (antes quedaban en la caja de la carrera y no subían el saldo).
- **Actor / músico** (`unsorted/acting.js`, `musician.js`): cachet por trabajo, regalías, premios. Sueldos escalan con `inflFx` y `localPrice`.
- **Celebrity World**, **Director**, **Chess**, **Zoo**, **Special Life** y otros packs: pagan con `addMoney`/`state.money +=` y, en su mayoría, pasan por `hardInc`.
- **Deportes**: sueldo de contrato vía `state.job` (el juego lo paga y lo grava), más patrocinios, merch, PPV, bolsas y premios directos a `state.money`.

### 4.3 Negocios (`17-businesses-and-inventing.js`)

Fórmula anual (`bizRun`):

```
demanda   = demandAt(año) × factorPago × (1 + 0.1 tope por años abierto)
            × (0.97 + Smarts/1500) × variación aleatoria
ingreso   = empleados × bizRevPer × revIdx(año) × demanda
materiales= max(0, ingreso) × mat
salarios  = empleados × bizWage × (0.92 en recesión)
alquiler  = 0.04 × cost × revIdx × nivel
seguro    = prima si está asegurado
neto      = ingreso - materiales - salarios - alquiler - seguro
```

- `bizWage = wageBase × wageIdx(año) × factorPago` (low 0.85, fair 1, good 1.1).
- `bizRevPer` está construido para cubrir salarios, un 4% de costos y el ROI objetivo del negocio a plantilla completa.
- **Pagos**: el neto se suma a `state.money` (con `hardInc`). Si `state.money + neto < 0`, el negocio quiebra: los acreedores se lo llevan.
- Eventos que mueven la ganancia: pánicos/recesiones (`BIZ_SLUMPS`), prohibición (saloon/cervecería), pozos secos, vetas agotadas, inviernos duros en ranchos, incendios para aseguradoras, huelgas, empleados que renuncian por sueldo bajo, patentes que expiran.
- El valor del negocio (`bizValueU`) se basa en coste × nivel, ajustado por el último año. Se compra y se vende a ese valor (la venta **no** lleva `hardInc`).
- `bizempire.js` (dividendos de conglomerado) sí pasa por `hardInc`.

### 4.4 Tierra, alquiler y propiedad
- **Landlord** (`unsorted/landlord.js`): alquiler mensual por casa (`rentOf`), inquilinos con fiabilidad, meses perdidos, mantenimiento, desahucios, gestor e seguro. Ingresos a `state.money` con guardia contra NaN.
- **Land & Development** (`mod/content-packs/land-development.js`): compra de terreno, permisos, obra, alquiler (`monthlyRent = valor × yield / unidades / 12`), venta, holding y ejecutivos. Estado en `state.ld`.
- **Private islands / rich-life / luxury**: activos de lujo; el valor se realiza al vender, no dan renta anual.
- Casas propias: gastos anuales `12 × expense` (≈1.08% del precio) + hipoteca `12 × mortgage` mientras `yearsLeft > 0`.

### 4.5 Bolsa, fondos, bonos y cripto (`unsorted/invest.js`)
- Mercado simulado con salud de acciones/bonos, volatilidad, noticias y **30 criptomonedas** reales con ciclos (normal, rally, mania, crash, recovery, failed).
- Semanas de 52 por año; hasta 7 días por tarjeta. Compras/ventas con precio en vivo.
- **Bonos**: cupón anual (`Coupon`), precio ligado a la salud del mercado de bonos.
- **Fees**: rango 0.05-0.20 según el asesor; informe anual con `Advisor Fees` y retorno después de comisiones.
- **Impuesto a la ganancia realizada**: `taxRate = 0.111` (11.1%) sobre el beneficio de la venta. La tarjeta te deja **pagarlo o no reportarlo**; lo no reportado se guarda en `state.inv.evaded` (puede volver como auditoría).
- Retornos de acciones viejas: `stocks1900.js` (Dow real 1900-2009).

### 4.6 Wall Street (`mod/content-packs/wall-street.js` + `ws-corporate.js`)
- Mercado por **trimestres** (máx. 3 al año), empresas ficticias, sectores, macro (inflación, tasas, política, desastres, bull/bear).
- **Fee 0.5%** por operación, **impuesto 15%** sobre ganancia realizada.
- Short, margin, stop-loss, préstamo con acciones como colateral, dividendos, REITs, commodities, entretenimiento, IPOs y startups pre-IPO.
- Todo en estado `state.ws`; precios en USD base y conversión con `localPrice`.

### 4.7 Crimen y dinero sucio
- `mod/content-packs/laundering.js`: las ganancias de robos, arte robado, cartel y SIM swapping van a un **pool sucio** (`state.launder.dirty`), no directo al banco.
- Frentes con su corte: lavadero de autos 18%, lavandería 15%, bar 22%, constructora 27%, casino 35%, offshore 45%, mixer cripto 12%. Carrera legítima (director, músico, atleta) 12-18% con más capacidad.
- Riesgo de auditoría por frente; casos viejos que se reabren. Si pierdes, te condenan por el delito original.
- Robos/asaltos (`21-hacking-and-crimes.js`, `19`), atraco al banco (`bank-heist.js`), arte (`unsorted/arttheft.js`, corte 30-85% del valor según comprador), recompensas de forajidos (`14`, `reward = 5 × round(score/5)`), carteles/gangs (packs), sicariato.
- Casi todo el ingreso criminal pasa por `hardInc` (0.65) antes de entrar; el lavado cobra su parte aparte.

### 4.8 Apuestas y azar
- **Lotería** (`18`): ticket = `localPrice(5)`. Un ticket gana con **0.5%**; 10+ tickets con **1%**. Premio = `localPrice(1M × 15-80 + azar)`. Máximo 1,000 tickets por año. EV muy negativo.
- **Casino** (`unsorted/casino-games.js` + blackjack base): ruleta, slots, high-low, craps, keno, deportes y póker. Con "Golden Neko" el profit sube +20%.
- **Carreras de caballos** (`14`), **apuestas de pelea** (`18`, pago = apuesta × cuota) y **sweepstakes**.
- La casa siempre tiene ventaja; no hay estrategia rentable garantizada.

### 4.9 Minería, granjas, madera y metales
- `16-mining-and-farming.js` y `18-timber-metals-and-activities.js`: extracción, cultivos, ganado, tala y comercio de metales.
- Precios de oro/plata y otros minerales: `ORE_PRICE` + `priceAt(serie, año)` (`15`), con series históricas reales por año. Se exportan a `window.ORE_PRICE`/`priceAt`.
- `commodities.js` usa esos precios; la compra/venta paga a `state.money`.
- Los costos de operación escalan con `wageIdx`/`revIdx`; el margen depende del precio del año.

### 4.10 Herencia, confianza y realeza
- `inheritance()` (`24`): solo de padre, abuelo o tío, y solo si tienes **30+ años**. Probabilidad 85% / 45% / 25%; el cónyuge vivo se queda 40-60% si hay otro padre; el resto se reparte entre hermanos o 2-6 herederos. Monto mínimo $500; menos de $100 no se paga.
- `ftTrustFund` (`27`): fondo fiduciario de familia famosa/rica.
- Realeza (`31`): sueldo de la corona y regalos; gastos de corte y fiestas.
- Regalos de padres y eventos familiares: sumas puntuales, sin `hardInc`.

### 4.11 Intereses
- **Ahorros modernos** (`08`, `savingsInterestYear`): tasa por tipo y año.
  - Savings: 2% antes de 2009, 0.1% 2009-2021, 0.5% desde 2022.
  - Money Market: 3% / 0.2% / 2%.
  - High-Yield (desde 2009): 1.2% antes de 2022, **4.2%** después.
- Interés se suma al saldo de la cuenta, no a `state.money`.
- **Banco 1800s** (`09`): tasa del banco (2-6% según banco), se paga sobre `state.money`. Además, 4% anual de probabilidad de que un ladrón o un incendio se lleve parte del efectivo guardado en casa (`state.cash`).

---

## 5. Gastos y fugas (a dónde sale el dinero)

### 5.1 Impuestos (`tax-engine.js`)
- Perfiles por país: US, UK, Canadá, Australia, Alemania, EAU, Arabia Saudita, Mónaco y "default".
- **US**: deducción $14,600, crédito por hijo $2,000, tramos 10%-37%, estados con tramos propios (CA, NY, HI, OR, MN, DC), estados de tasa plana y 9 estados sin impuesto, FICA (Social Security 6.2% con tope, Medicare 1.45%), seguro médico pre-tax $1,200 si el sueldo > $20k.
- **UK**: personal allowance £12,570, 20/40/45% + National Insurance.
- **Canadá**: federal + provincial + CPP/EI.
- **Alemania**: 0/14/30/42/45% + seguro social 20%.
- Otros: default 0/15/25/35% + 7% nómina.
- Se cobra una vez al año en `payAnnualIncome`; el pago semanal usa la tasa efectiva del último año.

### 5.2 Bienes y vida
- **Casa**: `expense = 9e-4 × precio` mensual (≈1.08% anual), hipoteca 5.5% a 30 años con 20% de entrada. Condición baja 1-4/año.
- **Auto**: `carUpkeep` = 5.63 × precio^0.637 al año (≈$500-$3,000). Condición baja 3-8/año. Préstamo 7% **plano** a 5 años sobre 90% del precio.
- **Lifestyle creep** (`07`): sobre el patrimonio no líquido, 0% hasta $250k, 0.5% hasta $1M, 1.2% hasta $5M, 2% arriba. Ajustado por inflación y nivel de sueldos. Se cobra cada año.
- Compras: ropa, accesorios, joyas, reliquias, mascotas, adopción, cirugías, viajes, fiestas, abogados, fianzas.
- **No hay** alquiler/comida/servicios si no tienes casa. Un jugador sin casa no paga vivienda.

### 5.3 Negocios
Materiales, salarios, alquiler/upkeep, seguro, expansión, publicidad, sobornos, abogados y quiebra. Todo dentro de `bizRun` y `bizAgeUp`.

### 5.4 Inversiones
Comisiones de asesor (0.05-0.20), fee 0.5% en Wall Street, impuesto 11.1% o 15% sobre ganancia, margin/loan con interés implícito, y pérdidas por crash.

### 5.5 Crimen y legal
Sobornos, abogados, fianzas, multas, confiscaciones, demandas. Las multas pueden dejar el saldo en negativo (a propósito, ver `CONTEXT.md`).

---

## 6. Deuda y saldo negativo

- **Saldo negativo libre**: se quitaron los `Math.max(0, ...)` de casi todo el core y los packs. `usd()` y `signOf` escriben `-$500`, no `$-500`.
- **Préstamo de auto**: 10% de entrada, 7% total sobre el resto, 60 cuotas. Sin ingresos, el banco rechaza.
- **Hipoteca**: 20% de entrada, 5.5%/12, 360 cuotas, 80% financiado. Sin trabajo, rechazada. En era vieja hay un chequeo extra por precio mínimo.
- **Préstamo 1800s**: 5% (no US) o 6% (US) anual simple a 5 años, contra sueldo (80%) o propiedad (50%). Si fallas 2 pagos: embargo de la casa o juicio y embargo de ahorros.
- **Quiebra de negocio**: si el neto anual deja `money + net < 0`, los acreedores se llevan el negocio.
- **No hay**: tarjeta de crédito, interés por sobregiro moderno, *credit score* real (solo texto), préstamos personales modernos fuera de auto/casa.
- **Protección**: `nan-guard.js` (siempre cargado) ignora escrituras NaN/Infinity en `money`/`cash` y avisa. `27` avisa si el guardado trae dinero NaN.

---

## 7. El año económico (qué pasa al subir de edad)

No hay un único "turno económico": hay **listeners del botón Age** repartidos. El orden real es el orden de registro (orden de carga de los scripts).

1. Cambio de era/nivel si aplica; re-escale de sueldos viejos (`02`).
2. Sueldo anual + impuestos (`23`, `payAnnualIncome`).
3. Interés de ahorros (`08`, `savingsInterestYear`) y banco 1800s (`09`).
4. Negocios (`17`, `bizAgeUp`): calcula, paga neto o quiebra.
5. Inversiones/mercado (`invest.js` por semanas y por año; Wall Street por trimestres).
6. Gastos de casas, autos y lifestyle (`07`).
7. Ingresos de packs (deportes, famosos, crimen, tierra), cada uno con su listener o su tarjeta.
8. Herencias y muertes de familia (`24`).
9. `renderStats()` refresca el saldo y el registro del banco (`bankWatch` genera recibos y correos).

Si se agrega un sistema nuevo, lo más seguro es **no** sumar otro listener pesado al Age: engancharse a un paso existente o usar `queuePopup`.

---

## 8. Dificultad: "Harder Money"

- `mods.hardMoney = true` por defecto (`25-health-and-event-picker.js`). Fila en Settings/Mod Workshop → Difficulty.
- `window.hardInc(n)` = `max(1, round(n × 0.65))` para números > 0; si el toggle está apagado, devuelve `n`.
- **Sí** lo usan: sueldo anual, gigs, crímenes, negocios (neto, venta de idea, regalías, daños de juicio), dividendos, deportes, bolsas, lotería, premios, salarios de packs.
- **No** lo usan (a propósito): venta de bienes/casas/negocios, intereses, herencias, devoluciones de apuestas, reembolsos, depósitos, transferencias y cheats.
- Por eso un jugador puede compensar la dificultad **vendiendo activos**, no trabajando más.

---

## 9. Rentabilidad: qué conviene y qué no (según el código)

Órdenes de magnitud, asumiendo Harder Money encendido:

- **Empleo normal**: ingreso estable y gravado. Con revisión anual, crece por encima de la inflación. Riesgo bajo.
- **Deportes**: los contratos profesionales son el mayor ingreso por año en eras modernas (`FL_SPORT_IDX` = 1 en 2026). Antes de 1980 el dinero es mucho menor.
- **Negocios**: margen positivo si la demanda es normal; quiebra en recesión o con salarios altos y poca plantilla. El valor de venta puede superar años de neto.
- **Bolsa**: retorno esperado positivo, pero volátil; 11.1% de impuesto a la ganancia y comisión. Las cripto pueden ir a 0 (`failed`).
- **Bienes raíces**: renta mensual + valor de venta sin plusvalía moderna. La condición y el mantenimiento se comen parte del retorno.
- **Crimen**: pagos altos por golpe, pero pasan por el lavado (12-45% de corte) y por riesgo de cárcel/auditoría; `hardInc` ya recorta 35%.
- **Lotería**: EV muy negativo (0.5-1% por ticket).
- **Casino**: EV negativo por diseño; el Neko solo mejora el profit.
- **Herencia**: no se puede planear; paga una vez y sin impuesto.

---

## 10. Problemas e inconsistencias detectados

1. **`netWorth` ignora ahorros, bolsa, negocios, tierra y dinero sucio**. Los logros de riqueza y el lifestyle se calculan sobre una foto parcial.
2. **Las casas modernas no inflan**, pero los autos sí. Con el tiempo, las casas se vuelven baratas en relación al sueldo.
3. **Dos ajustes de país a la vez** (`localPrice` por nivel de precios y `usd()` por tipo de cambio) pueden duplicar el ajuste en algunos packs.
4. **Doble aumento de sueldo**: 3% automático + revisión con COLA. Puede superar la inflación de forma sistemática.
5. **Impuestos de 2026 en 1800s** (sin desinflar), lo que hace que casi nadie pague impuesto en esa era.
6. **Inversiones y negocios son nominales**: no hay descuento por inflación al comparar ganancias de distintas décadas.
7. **Sin costo de vida base**: no pagar casa/comida hace que los sueldos chicos rindan de más.
8. **Sin crédito moderno**: no hay tarjeta, score ni sobregiro con interés; la deuda se limita a auto, casa y el banco de 1800s.
9. **`hardInc` asimétrico**: recorta ingresos por trabajo/crimen, pero no la venta de activos ni los intereses. El jugador rico no siente la dificultad.
10. **`FL_PRICES` no está cargado**: la tabla de precios 1900-1970 es solo documentación.
11. **`state.cash` no entra en `netWorth` ni en `bankTotal`**. El efectivo es invisible para el patrimonio y para el perfil.
12. **Fees de asesor de `invest.js`** se aplican al informe anual; conviene revisar si el cálculo no se duplica con la comisión por operación.

---

## 11. Dónde tocar qué

| Quiero cambiar… | Archivo / función |
|---|---|
| Inflación anual | `01`, `inflFx`; `scripts/tools/era-money.js` |
| Nivel de precios/sueldos por país | `01`, `PRICE_LVL`, `WAGE_LVL`, `goodsLvl` |
| Tramos y países de impuestos | `unsorted/tax-engine.js` |
| Sueldo anual, propinas, comisiones | `23`, `taxJobs`, `payAnnualIncome` |
| Revisión anual, ascensos, headhunters | `unsorted/career-life.js`, `review`, `headhunter` |
| Ahorros e interés | `08`, `ACCT_TYPES`, `savingsInterestYear` |
| Banco/prestamo 1800s | `09`, `askLoan1800`, `loanCard1800` |
| Casas, autos, hipoteca, lifestyle | `07`, `makeListing`, `makeCar`, `mortgageMonthly` (en `06`), `carUpkeep` |
| Negocios y resultados | `17`, `bizRun`, `bizAgeUp`, `bizReport` |
| Bolsa/cripto/bonos | `unsorted/invest.js` |
| Wall Street | `mod/content-packs/wall-street.js`, `ws-corporate.js` |
| Sueldos deportivos por época | `scripts/tools/era-money.js`, `mod/content-packs/nba.js`, `nfl.js`, `track.js`, `combat-sports.js` |
| Dinero sucio y lavado | `mod/content-packs/laundering.js` |
| Dificultad | `25`, `hardInc`, `mods.hardMoney`; fila en `26` |
| Protección contra NaN | `scripts/tools/nan-guard.js` |

---

## 12. Cómo comprobarlo (solo Node)

- `node unsorted/dev/hard_money_test.js` — helper `hardInc`.
- `node unsorted/dev/era_money_test.js` — `FL_SPORT_IDX` e `inflFx` en window.
- `node unsorted/dev/nan_guard_test.js` — escrituras malas bloqueadas.
- `node unsorted/dev/career_life_test.js` — revisión anual y sueldos.
- `node unsorted/dev/land_development_test.js`, `node unsorted/dev/ws_smoke.js`, `node unsorted/dev/commodities_test.js` — sistemas de ganancia.
- Nada de esto se vio en navegador; los números de arriba salen de leer el código, no de una partida real.

---

*Documento generado el 2026-12-13 leyendo el código. Si cambia una fórmula, actualiza la sección y sube el `?v=` del script tocado.*
