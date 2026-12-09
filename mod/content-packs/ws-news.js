(() => {
  "use strict";
  const S = (window.WS_NEWS = window.WS_NEWS || {});
  // sectores válidos: tech, finance, energy, health, consumer, industrial, media, realestate, telecom, materials, utilities, retail, transport
  // macro: eventos de economía. kind y fx: infl (cambio de inflación en puntos, ej +1.5), rate (cambio de tasa en puntos, ej +0.5), mood (sentimiento del mercado -10..+10), sec: {sector: shock de precio fraccional, ej -0.06} y all (shock general fraccional, ej -0.03)
  S.macro = [
    // ---- inflation (8) ----
    { id: "infl1", kind: "inflation", t: "Inflation jumps past forecasts", l: "The central bank says food and rent drove prices up faster than economists expected.", fx: { infl: 1.5, mood: -3, all: -0.02, sec: { consumer: -0.05, retail: -0.04 } } },
    { id: "infl2", kind: "inflation", t: "Price growth accelerates for a third month", l: "Utility bills and transport fares led the climb, keeping pressure on household budgets.", fx: { infl: 2.1, mood: -5, all: -0.03, sec: { utilities: -0.04, transport: -0.03, retail: -0.04 } } },
    { id: "infl3", kind: "inflation", t: "Core inflation edges higher", l: "Stripping out food and fuel, prices still rose more than the central bank's comfort zone.", fx: { infl: 0.8, mood: -2, all: -0.01, sec: { consumer: -0.03 } } },
    { id: "infl4", kind: "inflation", t: "Inflation at a two-year high", l: "Shelter costs and grocery bills climbed sharply, denting hopes for an early rate cut.", fx: { infl: 2.8, mood: -6, all: -0.04, sec: { consumer: -0.07, retail: -0.06, realestate: -0.04 } } },
    { id: "infl5", kind: "inflation", t: "Medical and factory costs push prices up", l: "The statistics office says health services and industrial inputs rose at the fastest pace this year.", fx: { infl: 1.2, mood: -3, all: -0.02, sec: { health: -0.03, industrial: -0.03 } } },
    { id: "infl6", kind: "inflation", t: "Grocery prices climb again", l: "Retailers warn that shipping and packaging costs are being passed on to shoppers.", fx: { infl: 1.9, mood: -4, all: -0.025, sec: { retail: -0.05, transport: -0.04 } } },
    { id: "infl7", kind: "inflation", t: "Inflation cools less than hoped", l: "The slowdown was smaller than forecast, leaving the central bank with little room to ease.", fx: { infl: 0.6, mood: -1, all: -0.008, sec: { media: -0.02 } } },
    { id: "infl8", kind: "inflation", t: "Prices surge as energy feeds through", l: "A broad rise in living costs forced the government to promise relief before the next budget.", fx: { infl: 2.4, mood: -5, all: -0.035, sec: { consumer: -0.06, utilities: -0.05, realestate: -0.05 } } },

    // ---- rates_up (8) ----
    { id: "rup1", kind: "rates_up", t: "Central bank raises rates by half a point", l: "Policymakers said inflation was too sticky and signalled more tightening may follow.", fx: { rate: 0.5, mood: -5, all: -0.03, sec: { realestate: -0.08, tech: -0.05, utilities: -0.04 } } },
    { id: "rup2", kind: "rates_up", t: "Rates go up a quarter point", l: "The move was widely expected, but the bank warned that borrowing costs will stay high.", fx: { rate: 0.25, mood: -2, all: -0.012, sec: { realestate: -0.04 } } },
    { id: "rup3", kind: "rates_up", t: "Surprise hike stuns markets", l: "The central bank lifted rates by three quarters of a point, citing a stronger-than-expected economy.", fx: { rate: 0.75, mood: -6, all: -0.045, sec: { realestate: -0.1, tech: -0.07, consumer: -0.05, industrial: -0.05 } } },
    { id: "rup4", kind: "rates_up", t: "Rates rise a full point", l: "Officials said they would rather risk a slowdown than let inflation settle in.", fx: { rate: 1.0, mood: -8, all: -0.06, sec: { realestate: -0.12, tech: -0.09, retail: -0.06, utilities: -0.06 } } },
    { id: "rup5", kind: "rates_up", t: "Borrowing costs climb again", l: "Homebuilders and tech firms led the slide as the central bank tightened for a fourth time.", fx: { rate: 0.35, mood: -3, all: -0.02, sec: { tech: -0.04, realestate: -0.05 } } },
    { id: "rup6", kind: "rates_up", t: "Central bank keeps tightening", l: "The half-point move pushed the policy rate to its highest level in years.", fx: { rate: 0.6, mood: -4, all: -0.035, sec: { realestate: -0.09, utilities: -0.05 } } },
    { id: "rup7", kind: "rates_up", t: "Emergency hike to defend the currency", l: "The central bank raised rates by 1.25 points after the currency slid to a record low.", fx: { rate: 1.25, mood: -9, all: -0.07, sec: { realestate: -0.12, tech: -0.1, consumer: -0.07, telecom: -0.05 } } },
    { id: "rup8", kind: "rates_up", t: "Second hike in six weeks", l: "Policymakers said the labour market was still too hot to pause.", fx: { rate: 0.5, mood: -5, all: -0.03, sec: { retail: -0.06, realestate: -0.08 } } },

    // ---- rates_down (8) ----
    { id: "rdn1", kind: "rates_down", t: "Central bank cuts rates half a point", l: "Policymakers said inflation was finally under control and growth needed support.", fx: { rate: -0.5, mood: 5, all: 0.03, sec: { realestate: 0.08, tech: 0.05, utilities: 0.03 } } },
    { id: "rdn2", kind: "rates_down", t: "Rates trimmed a quarter point", l: "The cut was small, but markets read it as the start of an easing cycle.", fx: { rate: -0.25, mood: 3, all: 0.015, sec: { realestate: 0.04 } } },
    { id: "rdn3", kind: "rates_down", t: "Bigger-than-expected rate cut", l: "The bank cut by three quarters of a point, citing a cooling labour market.", fx: { rate: -0.75, mood: 7, all: 0.045, sec: { realestate: 0.1, tech: 0.08, consumer: 0.04 } } },
    { id: "rdn4", kind: "rates_down", t: "Rates slashed a full point", l: "Officials said the risks to growth had grown and acted faster than forecast.", fx: { rate: -1.0, mood: 8, all: 0.055, sec: { realestate: 0.12, tech: 0.09, retail: 0.05 } } },
    { id: "rdn5", kind: "rates_down", t: "Central bank eases again", l: "The quarter-point cut came with a promise to move carefully from here.", fx: { rate: -0.35, mood: 4, all: 0.02, sec: { tech: 0.05, realestate: 0.06 } } },
    { id: "rdn6", kind: "rates_down", t: "Rate cut boosts builders and manufacturers", l: "The half-point reduction was the first in more than a year.", fx: { rate: -0.6, mood: 6, all: 0.04, sec: { realestate: 0.09, industrial: 0.04 } } },
    { id: "rdn7", kind: "rates_down", t: "Emergency cut to steady markets", l: "The central bank cut by 1.25 points after a sharp sell-off in bonds and shares.", fx: { rate: -1.25, mood: 9, all: 0.065, sec: { realestate: 0.12, tech: 0.1, utilities: 0.06 } } },
    { id: "rdn8", kind: "rates_down", t: "Surprise cut lifts retailers", l: "Policymakers said consumer demand had weakened more than they expected.", fx: { rate: -0.5, mood: 5, all: 0.03, sec: { retail: 0.05, realestate: 0.07 } } },

    // ---- politics (10) ----
    { id: "pol1", kind: "politics", t: "Election upset puts spending plans in play", l: "A new coalition promised infrastructure and health funding, sending builders higher.", fx: { mood: 2, all: 0.01, sec: { industrial: 0.03, utilities: 0.02, health: 0.02 } } },
    { id: "pol2", kind: "politics", t: "Peace talks collapse", l: "The government said fighting would continue, lifting energy and metals prices.", fx: { mood: -6, all: -0.03, sec: { energy: 0.06, materials: 0.05, transport: -0.05, consumer: -0.03 } } },
    { id: "pol3", kind: "politics", t: "New sanctions hit exporters", l: "The government widened restrictions on trade, leaving shippers and chipmakers exposed.", fx: { mood: -4, all: -0.02, sec: { energy: 0.07, materials: 0.04, tech: -0.05, transport: -0.04 } } },
    { id: "pol4", kind: "politics", t: "Spending bill clears the legislature", l: "The package funds hospitals, roads and broadband for the next two years.", fx: { mood: 3, all: 0.012, sec: { industrial: 0.05, health: 0.04, telecom: 0.02 } } },
    { id: "pol5", kind: "politics", t: "Trade deal signed after years of talks", l: "The agreement cuts tariffs on machinery and farm goods, though details still need approval.", fx: { mood: 5, all: 0.025, sec: { industrial: 0.05, materials: 0.03, retail: 0.03, transport: 0.04 } } },
    { id: "pol6", kind: "politics", t: "New tariffs announced", l: "The government said imports would face fresh duties, drawing threats of retaliation.", fx: { mood: -5, all: -0.025, sec: { retail: -0.06, industrial: -0.05, transport: -0.04, materials: 0.03 } } },
    { id: "pol7", kind: "politics", t: "Ceasefire holds into a second week", l: "Freight routes reopened and energy prices eased as the truce survived.", fx: { mood: 6, all: 0.02, sec: { energy: -0.05, materials: -0.03, transport: 0.05, consumer: 0.03 } } },
    { id: "pol8", kind: "politics", t: "Government shutdown looms", l: "Lawmakers failed to agree on a budget, threatening pay and public contracts.", fx: { mood: -4, all: -0.02, sec: { industrial: -0.04, health: -0.03, retail: -0.03 } } },
    { id: "pol9", kind: "politics", t: "Regulator targets the largest platforms", l: "A new competition bill would force big tech firms to open their networks to rivals.", fx: { mood: -3, all: -0.012, sec: { tech: -0.08, media: -0.03 } } },
    { id: "pol10", kind: "politics", t: "Energy subsidies announced", l: "The government will cap household bills through winter, easing pressure on transport and retail.", fx: { mood: 3, all: 0.01, sec: { energy: -0.04, transport: 0.03, utilities: 0.03, consumer: 0.02 } } },

    // ---- disaster (8) ----
    { id: "dis1", kind: "disaster", t: "Major earthquake hits industrial belt", l: "Factories and ports halted as crews assessed damage across the region.", fx: { mood: -5, all: -0.025, sec: { industrial: -0.06, materials: 0.05, transport: -0.05, utilities: -0.05, realestate: -0.04 } } },
    { id: "dis2", kind: "disaster", t: "Hurricane shuts ports and refineries", l: "The storm forced evacuations and halted shipments along the coast.", fx: { mood: -4, all: -0.02, sec: { transport: -0.08, energy: -0.05, retail: -0.04, materials: 0.03 }, en: -0.03 } },
    { id: "dis3", kind: "disaster", t: "Flooding wipes out farmland", l: "Weeks of rain destroyed crops and cut roads to the region's markets.", fx: { mood: -3, all: -0.015, sec: { consumer: -0.05, retail: -0.03, transport: -0.03 }, ag: -0.09 } },
    { id: "dis4", kind: "disaster", t: "Refinery fire cuts fuel supply", l: "The blaze took a large plant offline and pushed fuel prices higher.", fx: { mood: -4, all: -0.02, sec: { energy: 0.09, transport: -0.04, utilities: -0.03 }, en: -0.08 } },
    { id: "dis5", kind: "disaster", t: "Grid blackout shuts down a city", l: "A failure at a substation left homes, shops and factories without power for hours.", fx: { mood: -5, all: -0.025, sec: { utilities: -0.1, industrial: -0.06, telecom: -0.04, retail: -0.03 }, en: -0.04 } },
    { id: "dis6", kind: "disaster", t: "Drought worsens across the plains", l: "Reservoirs are at record lows and farmers are warning of a poor harvest.", fx: { mood: -3, all: -0.015, sec: { consumer: -0.06, utilities: -0.04, retail: -0.03 }, ag: -0.12 } },
    { id: "dis7", kind: "disaster", t: "Wildfire forces mass evacuation", l: "Flames reached the edge of several towns, damaging power lines and homes.", fx: { mood: -5, all: -0.03, sec: { utilities: -0.08, realestate: -0.05, transport: -0.04, energy: 0.03, materials: 0.03 } } },
    { id: "dis8", kind: "disaster", t: "Winter storm freezes transport", l: "Airlines cancelled flights and highways closed as temperatures plunged.", fx: { mood: -3, all: -0.015, sec: { transport: -0.07, retail: -0.04, utilities: -0.04, energy: 0.04 }, en: 0.03 } },

    // ---- boom (6) ----
    { id: "boom1", kind: "boom", t: "Manufacturing orders surge", l: "Factories reported their strongest month in years, hiring to keep up.", fx: { mood: 8, all: 0.045, sec: { tech: 0.08, industrial: 0.05 } } },
    { id: "boom2", kind: "boom", t: "Consumer spending takes off", l: "Retailers said shoppers returned in force after a long stretch of caution.", fx: { mood: 7, all: 0.035, sec: { consumer: 0.05, retail: 0.05, transport: 0.04 } } },
    { id: "boom3", kind: "boom", t: "Construction boom lifts materials", l: "Builders broke ground on projects across the capital, driving demand for steel and cement.", fx: { mood: 9, all: 0.05, sec: { industrial: 0.07, materials: 0.06, energy: 0.04 } } },
    { id: "boom4", kind: "boom", t: "Lending and home sales rebound", l: "Banks reported a jump in mortgages and business loans as confidence returned.", fx: { mood: 6, all: 0.03, sec: { realestate: 0.05, finance: 0.04 } } },
    { id: "boom5", kind: "boom", t: "Tech investment hits a new high", l: "Firms raised spending on software, data and networks, lifting the whole sector.", fx: { mood: 8, all: 0.04, sec: { tech: 0.06, media: 0.04, telecom: 0.04 } } },
    { id: "boom6", kind: "boom", t: "Hiring boom fuels demand", l: "A strong jobs report sent wages and spending higher across the economy.", fx: { mood: 7, all: 0.035, sec: { health: 0.05, consumer: 0.04 } } },

    // ---- recovery (6) ----
    { id: "rec1", kind: "recovery", t: "Retail sales steady after a weak patch", l: "Shoppers slowly returned, though spending remains below last year's peak.", fx: { mood: 4, all: 0.012, sec: { retail: 0.03, consumer: 0.025, transport: 0.03 } } },
    { id: "rec2", kind: "recovery", t: "Factory output turns a corner", l: "Orders improved for the first time in months, according to a survey of managers.", fx: { mood: 5, all: 0.018, sec: { industrial: 0.03, materials: 0.03 } } },
    { id: "rec3", kind: "recovery", t: "Housing market shows signs of life", l: "Sales ticked up as sellers cut prices and buyers returned to viewings.", fx: { mood: 3, all: 0.008, sec: { realestate: 0.02, finance: 0.02 } } },
    { id: "rec4", kind: "recovery", t: "Ad market stabilises", l: "Brands resumed spending after a quiet quarter, easing pressure on media firms.", fx: { mood: 6, all: 0.02, sec: { tech: 0.04, media: 0.03 } } },
    { id: "rec5", kind: "recovery", t: "Energy prices ease from their peak", l: "Storage levels recovered and demand cooled, bringing relief to utilities.", fx: { mood: 4, all: 0.01, sec: { energy: 0.02, utilities: 0.02 } } },
    { id: "rec6", kind: "recovery", t: "Health spending picks up", l: "Hospitals reported rising demand and suppliers saw orders recover.", fx: { mood: 5, all: 0.015, sec: { health: 0.03, retail: 0.02 } } },

    // ---- crash (6) ----
    { id: "crash1", kind: "crash", t: "Markets plunge on banking fears", l: "A major lender disclosed heavy losses, dragging shares down across the board.", fx: { mood: -12, all: -0.12, sec: { finance: -0.12, tech: -0.1, realestate: -0.08 } } },
    { id: "crash2", kind: "crash", t: "Global sell-off deepens", l: "Panic spread from bonds to shares as investors rushed for safety.", fx: { mood: -15, all: -0.18, sec: { finance: -0.12, realestate: -0.12, industrial: -0.1 } } },
    { id: "crash3", kind: "crash", t: "Tech shares collapse", l: "A string of weak results and layoffs wiped billions off the sector's value.", fx: { mood: -9, all: -0.08, sec: { tech: -0.12, media: -0.08 } } },
    { id: "crash4", kind: "crash", t: "Recession worries hit equities", l: "Weak consumer data and falling orders sent stocks to their lowest level this year.", fx: { mood: -11, all: -0.1, sec: { finance: -0.12, consumer: -0.08, retail: -0.09 } } },
    { id: "crash5", kind: "crash", t: "Debt fears spark market rout", l: "A major economy missed a payment deadline, shaking confidence worldwide.", fx: { mood: -14, all: -0.16, sec: { finance: -0.12, energy: -0.1, materials: -0.12, industrial: -0.1 } } },
    { id: "crash6", kind: "crash", t: "Property slump spreads to markets", l: "Falling home prices and rising defaults sent builders and lenders sharply lower.", fx: { mood: -10, all: -0.09, sec: { realestate: -0.11, finance: -0.12, transport: -0.08 } } }
  ];

  // company: plantillas por tipo de noticia de empresa. Placeholders: {co} (nombre de la empresa), {ceo} (su CEO), {ind} (su industria), {city}. Solo texto (t = titular, l = detalle). El motor decide el efecto en el precio por tipo.
  S.company = {
    expansion: [
      { t: "{co} opens a second plant to meet demand", l: "The {ind} group says the site near {city} will add capacity within a year." },
      { t: "{co} pushes into three overseas markets", l: "The company said local partners would handle distribution and service." },
      { t: "{co} to hire 2,000 as orders surge", l: "Recruiters will focus on {city} and nearby towns over the next two quarters." },
      { t: "{co} buys a rival chain for $1.4B", l: "The deal adds dozens of outlets and a warehouse in {city}." },
      { t: "{co} breaks ground on a distribution hub", l: "The facility will serve the whole region and employ several hundred people." },
      { t: "Record orders leave {co} short of capacity", l: "Managers said a third shift would start next month to clear the backlog." },
      { t: "{co} doubles floor space at its {city} works", l: "The expansion is expected to come online before the holiday season." },
      { t: "{co} adds a product line and eyes a national rollout", l: "Executives said the first batches had sold faster than planned." }
    ],
    product: [
      { t: "{co} unveils a cheaper model for the mass market", l: "The company says the new line cuts costs without dropping key features." },
      { t: "{co} launches a service tier that undercuts rivals", l: "Analysts called the pricing aggressive but smart for gaining share quickly." },
      { t: "New {ind} platform from {co} sells out in days", l: "The company blamed supply constraints and promised a restock within weeks." },
      { t: "{co} bets on a redesigned flagship", l: "The update focuses on durability and battery life rather than new features." },
      { t: "{co} previews a device it says cuts energy use by a third", l: "The product will be tested with a few large clients before a wider launch." },
      { t: "{co} rolls out a subscription plan for its core product", l: "The monthly option bundles maintenance, support and replacement parts." },
      { t: "Leak shows {co} planning a budget line next quarter", l: "The company declined to comment on the images circulating online." },
      { t: "{co} ships its first batch of a next-gen line", l: "Early buyers reported strong performance, though supplies remain limited." }
    ],
    layoff: [
      { t: "{co} to cut 1,200 jobs in restructuring", l: "The company said the savings would fund automation and a new {ind} line." },
      { t: "{co} closes a {city} site, 800 roles affected", l: "Workers were told to expect severance talks to begin this week." },
      { t: "{co} trims workforce as costs bite", l: "Managers blamed higher input prices and softer orders from key clients." },
      { t: "{co} offers buyouts to a quarter of staff", l: "The company hopes voluntary departures will avoid deeper cuts later." },
      { t: "{co} shutters two plants, blames weak demand", l: "Production will move to a smaller facility outside {city}." },
      { t: "{co} to shed 3,000 roles over two years", l: "The plan targets administrative and support functions first." },
      { t: "{co} ends the night shift at its {city} factory", l: "The company said the remaining workers would move to day production." },
      { t: "{co} cuts contractors and freezes hiring", l: "An internal memo said the pause would last until orders recover." }
    ],
    scandal: [
      { t: "{co} probed over accounting irregularities", l: "Regulators are examining how the company booked revenue from long-term contracts." },
      { t: "Executives at {co} accused of hiding losses", l: "A former manager claims the board was told only part of the story." },
      { t: "{co} under fire for safety lapses at {city} plant", l: "Inspectors found faulty equipment and missing maintenance records." },
      { t: "Whistleblower alleges {co} falsified test data", l: "The company said it had opened an internal review and would cooperate fully." },
      { t: "{co} audit finds undisclosed payments to suppliers", l: "The payments were routed through a firm registered outside the capital." },
      { t: "Regulators raid {co} offices in {city}", l: "Officials seized files and computers as part of a widening inquiry." },
      { t: "{co} board opens inquiry into insider trades", l: "Several executives sold shares days before a profit warning." },
      { t: "Leaked memo shows {co} knew of defects for months", l: "The document suggests engineers flagged the issue before the product shipped." }
    ],
    results_good: [
      { t: "{co} beats forecasts as margins widen", l: "The company credited cost discipline and stronger demand for its {ind} products." },
      { t: "{co} posts a record quarter, raises outlook", l: "Management said orders for the rest of the year were already ahead of plan." },
      { t: "Sales at {co} jump 18% on strong demand", l: "Every region grew, with the {city} market leading the increase." },
      { t: "{co} profit tops estimates for a third quarter", l: "Executives said price increases had stuck better than expected." },
      { t: "{co} lifts full-year guidance", l: "The upgrade follows a strong quarter and a healthy order book." },
      { t: "{co} reports its best quarter in five years", l: "Shares rose as analysts raised targets across the sector." },
      { t: "{co} margins surprise as costs fall", l: "Cheaper shipping and raw materials added to the bottom line." },
      { t: "{co} revenue climbs on an {ind} boom", l: "The company said it had gained share without cutting prices." }
    ],
    results_bad: [
      { t: "{co} misses estimates as costs climb", l: "Higher wages and materials squeezed margins more than analysts expected." },
      { t: "{co} warns of a weak quarter", l: "Management said customers were delaying orders and clearing inventory." },
      { t: "{co} profit falls 22% on soft demand", l: "Sales dropped in every region except {city}, where growth slowed too." },
      { t: "{co} cuts outlook after disappointing sales", l: "The company blamed weaker consumer spending and a strong currency." },
      { t: "{co} posts a loss as input prices bite", l: "Executives promised a cost review and a slower expansion plan." },
      { t: "{co} revenue stalls, margins squeezed", l: "The {ind} group said conditions would stay difficult into next year." },
      { t: "{co} flags a slow quarter and a cautious outlook", l: "The company held its dividend but postponed a plant upgrade." },
      { t: "{co} order book thins, profit misses", l: "Analysts cut forecasts, citing weak demand and rising competition." }
    ],
    ceo_change: [
      { t: "{co} chief {ceo} steps down after eight years", l: "The board said a search for a permanent successor would begin immediately." },
      { t: "{co} names a new CEO as {ceo} retires", l: "The incoming chief promised continuity and a review of underperforming units." },
      { t: "{ceo} out at {co} after board clash", l: "People familiar with the talks said strategy and spending were the sticking points." },
      { t: "{co} replaces {ceo} with its finance chief", l: "The board said an internal candidate would steady the company through the transition." },
      { t: "{co} picks an outsider to lead a turnaround", l: "The new chief has a record of cutting costs at struggling {ind} firms." },
      { t: "{ceo} to leave {co}, successor named", l: "The change takes effect at the end of the quarter." },
      { t: "{co} CEO {ceo} departs by mutual agreement", l: "The company gave no reason and named an interim chief." },
      { t: "{co} promotes its operations head to CEO", l: "The appointment was welcomed by investors who wanted an insider." }
    ],
    buyback: [
      { t: "{co} approves a $2B share buyback", l: "The company said the program would run over the next eighteen months." },
      { t: "{co} doubles its repurchase program", l: "Executives said the shares were trading below what the business was worth." },
      { t: "{co} to buy back stock after an asset sale", l: "Proceeds from the disposal will go to shareholders rather than new projects." },
      { t: "{co} announces a $750M buyback", l: "The board said the move reflected confidence in steady cash flow." },
      { t: "{co} board authorizes buyback of up to 8% of shares", l: "Purchases will be made gradually to avoid moving the price." },
      { t: "{co} starts a buyback, calls shares undervalued", l: "The chief executive said the market was ignoring the {ind} pipeline." },
      { t: "{co} expands buyback as cash piles up", l: "Free cash flow has risen for four straight quarters." },
      { t: "{co} to repurchase $1.2B in stock this year", l: "The plan replaces an earlier, smaller program that has now finished." }
    ],
    dividend: [
      { t: "{co} raises dividend 12% on steady cash flow", l: "The increase extends a run of annual hikes for the {ind} group." },
      { t: "{co} declares a special dividend", l: "The one-off payout follows a year of strong asset sales." },
      { t: "{co} keeps its payout, signals confidence", l: "Executives said cash reserves were strong enough to ride out a slow patch." },
      { t: "{co} lifts its quarterly dividend for a 10th year", l: "The company said the payout was covered several times by earnings." },
      { t: "{co} to pay a special dividend after a strong year", l: "Investors welcomed the move, though some wanted more reinvestment." },
      { t: "{co} board approves a bigger quarterly payout", l: "The new rate takes effect with the next distribution." },
      { t: "{co} restarts dividend after a two-year pause", l: "The company said the balance sheet had recovered enough to resume payouts." },
      { t: "{co} boosts payout as free cash flow grows", l: "Management said the higher dividend would not slow its expansion plans." }
    ],
    lawsuit: [
      { t: "{co} sued over alleged price fixing", l: "Regulators claim the company coordinated prices with rivals for years." },
      { t: "Suppliers take {co} to court over unpaid bills", l: "Three vendors say they have waited months for payment." },
      { t: "{co} faces a class action over faulty units", l: "Buyers say the company knew about the defect and kept selling." },
      { t: "Rival sues {co} for patent infringement", l: "The complaint targets a core part of the company's {ind} line." },
      { t: "{co} hit with a lawsuit over a {city} plant accident", l: "Workers allege safety rules were ignored before the incident." },
      { t: "Investors sue {co} over misleading guidance", l: "The suit claims forecasts were kept optimistic after internal warnings." },
      { t: "{co} countersues after a contract dispute", l: "The company says a supplier failed to meet agreed delivery terms." },
      { t: "Union files suit against {co} over shift changes", l: "The union says new schedules broke a collective agreement." }
    ],
    merger_rumor: [
      { t: "Rumors swirl that {co} is in takeover talks", l: "The company declined to comment, but shares rose sharply on the report." },
      { t: "{co} said to weigh a bid for a smaller rival", l: "People familiar with the matter said no offer had been made yet." },
      { t: "Report: {co} hires advisers for a possible sale", l: "The company called the report speculation and said it was focused on operations." },
      { t: "{co} shares jump on merger speculation", l: "Traders bet that consolidation in the {ind} sector was finally starting." },
      { t: "Private equity circles {co}, sources say", l: "Any deal would be one of the largest buyouts of the year." },
      { t: "{co} denies report it is exploring a tie-up", l: "The statement did little to cool speculation around the stock." },
      { t: "Sources: {co} in early talks to merge", l: "Talks are at an early stage and could still fall apart, the sources warned." },
      { t: "{co} linked to a cross-border deal", l: "The rumored combination would create a regional {ind} heavyweight." }
    ],
    recall: [
      { t: "{co} recalls 400,000 units over a defect", l: "The company said a component could fail under repeated use." },
      { t: "{co} pulls a batch of products after complaints", l: "Customers reported overheating within the first weeks of use." },
      { t: "{co} issues a recall at its {city} plant", l: "A production error affected one line shipped over several weeks." },
      { t: "{co} recalls a line over a wiring fault", l: "The company offered free repairs and said no injuries had been reported." },
      { t: "{co} halts sales and recalls a flagship model", l: "Retailers were told to stop selling the product immediately." },
      { t: "{co} expands a recall to three more markets", l: "The move follows new reports of failures outside the first region." },
      { t: "{co} faces a recall after a safety warning", l: "Regulators said the product could pose a risk if used as intended." },
      { t: "{co} recalls packaging over a labeling error", l: "The company said mismatched labels could confuse buyers about ingredients." }
    ],
    contract: [
      { t: "{co} wins a $900M supply contract", l: "The order runs for five years and covers several {ind} components." },
      { t: "{co} signs a multi-year deal with a state buyer", l: "The agreement gives the company a steady base of orders through the decade." },
      { t: "{co} lands a contract to equip a new {city} hub", l: "The project is expected to begin construction next spring." },
      { t: "{co} renews a major supply agreement", l: "The client extended the deal for another three years on similar terms." },
      { t: "{co} beats rivals to a long-term order", l: "The company said its bid scored highest on cost and delivery speed." },
      { t: "{co} secures a framework deal worth $1.5B", l: "Work will be released in stages rather than all at once." },
      { t: "{co} adds a second customer for its {ind} line", l: "The new buyer will take deliveries starting next quarter." },
      { t: "{co} signs an exclusive supply deal", l: "The agreement keeps competitors out of a fast-growing market." }
    ],
    hack: [
      { t: "{co} hit by a cyberattack, systems offline", l: "The company said it had isolated its network and brought in outside experts." },
      { t: "Customer data stolen in a breach at {co}", l: "The company warned that names, addresses and some payment details were exposed." },
      { t: "{co} confirms ransomware hit its {city} servers", l: "Operations were delayed while backups were restored." },
      { t: "{co} warns of phishing after a breach", l: "Attackers used stolen credentials to target employees and partners." },
      { t: "Hackers demand payment from {co}", l: "The group threatened to publish stolen files if its demand is ignored." },
      { t: "{co} shuts down order systems after intrusion", l: "Customers were unable to place orders for most of the day." },
      { t: "{co} says a breach exposed payment records", l: "The company has begun notifying affected customers and regulators." },
      { t: "{co} races to contain a supply-chain hack", l: "Investigators believe the attackers entered through a vendor's software." }
    ],
    activist: [
      { t: "Activist fund takes a stake in {co}", l: "The fund said the company was undervalued and poorly run." },
      { t: "{co} under pressure from an activist investor", l: "The fund wants a new chair and a review of the group's structure." },
      { t: "Activist pushes {co} to split in two", l: "Supporters say the {ind} and services arms would be worth more apart." },
      { t: "{co} faces a proxy fight over board seats", l: "The fund has nominated four directors for the next annual meeting." },
      { t: "Activist wants {co} to return cash, not expand", l: "The fund argues that acquisitions have destroyed value for years." },
      { t: "{co} meets with a fund demanding a sale", l: "The board said it would review all options but gave no timeline." },
      { t: "Activist builds a 6% stake in {co}", l: "The position makes the fund one of the company's largest shareholders." },
      { t: "{co} board adds directors to fend off a challenge", l: "The company said the new members bring expertise in {ind} and finance." }
    ]
  };
})();
