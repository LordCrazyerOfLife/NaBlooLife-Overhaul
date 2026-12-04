/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [data] Reglas civiles, acciones militares y guerras para el mod Dictador (dictator-rules.js). Texto en ingles.
 * RULES: leyes que se mantienen y pesan cada año (fx unico al decretar, yr = efecto anual, scar = costo humano para el legado).
 * MILITARY: acciones del ejercito (1 por año). OPINION: etiquetas de como te ve la gente (segun popular). */
(() => {
  "use strict";
  if (window.FL_DICT_RULES) return;
  const RULES = [
    { id: "curfew", name: "Curfew", desc: "Nobody may be on the streets after dark.", fx: { stability: 6, popular: -5, terror: 4 }, yr: { stability: 1, popular: -1.5 }, scar: { text: "A nightly curfew confined millions to their homes.", cost: 1 } },
    { id: "ban_unions", name: "Ban Unions", desc: "Independent labor organizations are outlawed.", fx: { elite: 4, stability: 4, popular: -6, terror: 3 }, yr: { treasury: 0.8, popular: -1 }, scar: { text: "Independent unions were outlawed and their leaders removed.", cost: 1 } },
    { id: "forced_labor", name: "Forced Labor Brigades", desc: "Citizens are assigned unpaid work on state projects.", fx: { treasury: 10, popular: -10, terror: 8, foreign: -4 }, yr: { treasury: 2, popular: -2 }, scar: { text: "Forced labor brigades built state projects at great human cost.", cost: 3 } },
    { id: "heavy_taxes", name: "Heavy Taxes", desc: "Raise taxes sharply on workers and farmers.", fx: { treasury: 10, popular: -8, elite: 2 }, yr: { treasury: 2, popular: -1.5 }, scar: { text: "Crushing taxes pushed families into debt and hunger.", cost: 1 } },
    { id: "ban_opposition", name: "Ban Opposition Parties", desc: "Rival parties and movements are made illegal.", fx: { stability: 8, elite: 3, popular: -6, foreign: -4, terror: 8 }, yr: { stability: 1, popular: -1 }, scar: { text: "Opposition parties were banned and their members jailed or exiled.", cost: 2 } },
    { id: "informants", name: "Informant Network", desc: "Neighbors and coworkers are recruited to report on each other.", fx: { stability: 5, popular: -7, terror: 10 }, yr: { stability: 1, popular: -1.5, elite: -0.5 }, scar: { text: "A network of informers made every friendship a risk.", cost: 2 } },
    { id: "loyalty_oath", name: "Loyalty Oaths", desc: "Officials, teachers and officers must swear loyalty to you.", fx: { army: 4, elite: 4, popular: -3, terror: 2 }, yr: { army: 0.5 }, scar: null },
    { id: "travel_ban", name: "Travel Restrictions", desc: "Leaving the country or moving between regions needs a permit.", fx: { stability: 4, foreign: -5, popular: -4 }, yr: { foreign: -0.5, popular: -0.5 }, scar: { text: "Permits trapped people inside borders they wanted to leave.", cost: 1 } },
    { id: "seize_property", name: "Seize Property", desc: "Land and businesses of declared enemies are confiscated.", fx: { treasury: 14, popular: -6, elite: -4, terror: 6 }, yr: { treasury: 1 }, scar: { text: "Property was seized from families labeled enemies of the state.", cost: 2 } },
    { id: "price_controls", name: "Price Controls", desc: "The state fixes the price of bread, fuel and rent.", fx: { popular: 8, treasury: -8 }, yr: { popular: 1, treasury: -1.5 }, scar: null },
    { id: "free_schools", name: "Free Schooling", desc: "Free education for every child.", fx: { popular: 8, treasury: -8, elite: -1 }, yr: { popular: 1, treasury: -1 }, scar: null },
    { id: "public_health", name: "Public Healthcare", desc: "Clinics and vaccination drives for everyone.", fx: { popular: 8, treasury: -9, foreign: 2 }, yr: { popular: 1.2, treasury: -1.2 }, scar: null },
    { id: "labor_rights", name: "Workers' Rights", desc: "Limits on working hours and guaranteed wages.", fx: { popular: 9, elite: -5, treasury: -5 }, yr: { popular: 1, elite: -0.5 }, scar: null },
    { id: "press_freedom", name: "Free Press", desc: "Lift censorship and let newspapers criticize you.", fx: { popular: 10, foreign: 6, stability: -4, elite: -3, terror: -10 }, yr: { popular: 0.8, stability: -0.5 }, scar: null },
  ];
  const MILITARY = [
    { id: "pay", name: "Raise soldiers' pay", desc: "Better wages keep the barracks quiet.", fx: { army: 8, treasury: -8 }, scar: null },
    { id: "levy", name: "Expand the army by levy", desc: "Call up thousands more young men.", fx: { army: 6, popular: -4, treasury: -5, stability: -1 }, scar: { text: "Young men were drafted in large numbers whether they wished to serve or not.", cost: 1 } },
    { id: "purge", name: "Purge disloyal officers", desc: "Remove commanders you do not trust. It buys safety, at a price.", fx: { army: 3, elite: -4, terror: 10 }, shield: 3, scar: { text: "Officers suspected of disloyalty were dismissed, imprisoned or disappeared.", cost: 2 } },
    { id: "deploy", name: "Deploy troops against protests", desc: "Break up demonstrations by force.", fx: { stability: 10, popular: -10, terror: 12, foreign: -3 }, scar: { text: "Troops were sent against demonstrators; people were injured and arrested.", cost: 3 } },
    { id: "modernize", name: "Modernize the army", desc: "New equipment and training. Expensive.", fx: { army: 8, treasury: -12, foreign: 2 }, scar: null },
    { id: "parade", name: "Hold a military parade", desc: "Show strength to your people and your neighbors.", fx: { popular: 3, army: 2, treasury: -3, foreign: -1 }, scar: null },
  ];
  const OPINION = [
    [80, "Adored"],
    [60, "Respected"],
    [40, "Tolerated"],
    [25, "Resented"],
    [10, "Hated"],
    [0, "Despised"],
  ];
  window.FL_DICT_RULES = { RULES, MILITARY, OPINION };
})();
