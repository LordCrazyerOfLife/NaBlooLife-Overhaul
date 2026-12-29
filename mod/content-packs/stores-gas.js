/* [mod] Stores & Gas Stations for NaBlooLife (stores-gas.js).
 * Activities -> Stores & Gas. Individual snacks, drinks, adult-only cigarettes,
 * vapes and alcohol each with separate stat gains and penalties and addiction,
 * scratch cards and lottery, vehicle refuel,
 * store robbery with weapon bonus and worse sentence, outcomes and regulars.
 * Header card with a persistent clerk and vehicle fuel, action cards and a
 * rotating "Today at QuickStop" event with choices and real consequences.
 * Stored in state.storesGas. Debug: window.FL_STORES.open(), .state(),
 * .forceEvent("robbery")
 */
(() => {
  "use strict";
  if (window.FL_STORES) return;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const money = (n) => { try { return usd(n); } catch { return "$" + Math.round(n); } };
  const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const ITEMS = [
    {"id":"chips","name":"Chips","cat":"snacks","img":"stores/snacks/chips.png","price":3,"stats":{"Happiness":4,"Health":-2,"Looks":-1}},
    {"id":"chocolate-bar","name":"Chocolate Bar","cat":"snacks","img":"stores/snacks/chocolate-bar.png","price":4,"stats":{"Happiness":5,"Smarts":1,"Health":-2,"Looks":-1}},
    {"id":"gummy-bears","name":"Gummy Bears","cat":"snacks","img":"stores/snacks/gummy-bears.png","price":3,"stats":{"Happiness":4,"Smarts":-1,"Health":-1}},
    {"id":"hot-dog","name":"Hot Dog","cat":"snacks","img":"stores/snacks/hot-dog.png","price":5,"stats":{"Health":2,"Happiness":3,"Looks":-2}},
    {"id":"pretzel","name":"Pretzel","cat":"snacks","img":"stores/snacks/pretzel.png","price":4,"stats":{"Smarts":1,"Happiness":2,"Health":-1}},
    {"id":"instant-noodles","name":"Instant Noodles","cat":"snacks","img":"stores/snacks/instant-noodles.png","price":4,"stats":{"Health":1,"Happiness":2,"Looks":-2}},
    {"id":"meat-stick","name":"Meat Stick","cat":"snacks","img":"stores/snacks/meat-stick.png","price":4,"stats":{"Health":1,"Happiness":1,"Looks":-1,"Smarts":-1}},
    {"id":"frosted-donut","name":"Frosted Donut","cat":"snacks","img":"stores/snacks/frosted-donut.png","price":4,"stats":{"Happiness":5,"Health":-3,"Looks":-1}},
    {"id":"nachos","name":"Nachos","cat":"snacks","img":"stores/snacks/nachos.png","price":6,"stats":{"Happiness":4,"Health":-2,"Looks":-2}},
    {"id":"ice-cream-sandwich","name":"Ice Cream Sandwich","cat":"snacks","img":"stores/snacks/ice-cream-sandwich.png","price":4,"stats":{"Happiness":4,"Smarts":-2,"Health":-1}},
    {"id":"popcorn","name":"Popcorn","cat":"snacks","img":"stores/snacks/popcorn.png","price":5,"stats":{"Happiness":3,"Smarts":1,"Looks":-1,"Health":-1}},
    {"id":"cheese-puffs","name":"Cheese Puffs","cat":"snacks","img":"stores/snacks/cheese-puffs.png","price":3,"stats":{"Happiness":4,"Health":-3,"Looks":-2}},
    {"id":"chocolate-donut","name":"Chocolate Donut","cat":"snacks","img":"stores/snacks/chocolate-donut.png","price":4,"stats":{"Happiness":5,"Health":-3,"Smarts":-1}},
    {"id":"trail-mix","name":"Trail Mix","cat":"snacks","img":"stores/snacks/trail-mix.png","price":5,"stats":{"Health":3,"Smarts":1,"Looks":-1}},
    {"id":"corn-dog","name":"Corn Dog","cat":"snacks","img":"stores/snacks/corn-dog.png","price":5,"stats":{"Health":1,"Happiness":3,"Looks":-2}},
    {"id":"tacos","name":"Tacos","cat":"snacks","img":"stores/snacks/tacos.png","price":7,"stats":{"Happiness":3,"Health":1,"Looks":-2,"Smarts":-1}},
    {"id":"cookies","name":"Cookies","cat":"snacks","img":"stores/snacks/cookies.png","price":4,"stats":{"Happiness":4,"Health":-1,"Looks":-1}},
    {"id":"sour-candy-belt","name":"Sour Candy Belt","cat":"snacks","img":"stores/snacks/sour-candy-belt.png","price":3,"stats":{"Happiness":4,"Smarts":1,"Health":-2}},
    {"id":"peanuts","name":"Peanuts","cat":"snacks","img":"stores/snacks/peanuts.png","price":4,"stats":{"Health":2,"Smarts":1,"Looks":-1}},
    {"id":"chicken-bites","name":"Chicken Bites","cat":"snacks","img":"stores/snacks/chicken-bites.png","price":6,"stats":{"Health":2,"Happiness":2,"Looks":-2}},
    {"id":"energy-drink-blue","name":"Blue Energy Drink","cat":"drinks","img":"stores/drinks/energy-drink-blue.png","price":4,"stats":{"Smarts":4,"Health":1,"Happiness":1,"Looks":-1}},
    {"id":"energy-can-black","name":"Black Energy Drink","cat":"drinks","img":"stores/drinks/energy-can-black.png","price":4,"stats":{"Smarts":4,"Happiness":2,"Looks":-2,"Health":-1}},
    {"id":"juice-bottle","name":"Fruit Juice Bottle","cat":"drinks","img":"stores/drinks/juice-bottle.png","price":4,"stats":{"Health":2,"Looks":2,"Smarts":-1}},
    {"id":"iced-coffee-cup","name":"Iced Coffee Cup","cat":"drinks","img":"stores/drinks/iced-coffee-cup.png","price":5,"stats":{"Smarts":3,"Happiness":2,"Health":-1}},
    {"id":"cola-can","name":"Cola Can","cat":"drinks","img":"stores/drinks/cola-can.png","price":3,"stats":{"Happiness":4,"Smarts":2,"Health":-2}},
    {"id":"orange-soda","name":"Orange Soda","cat":"drinks","img":"stores/drinks/orange-soda.png","price":3,"stats":{"Happiness":4,"Smarts":-1,"Health":-1,"Looks":-1}},
    {"id":"milk-carton","name":"Milk Carton","cat":"drinks","img":"stores/drinks/milk-carton.png","price":3,"stats":{"Health":3,"Looks":1,"Happiness":-1}},
    {"id":"sports-drink","name":"Sports Drink","cat":"drinks","img":"stores/drinks/sports-drink.png","price":5,"stats":{"Health":4,"Smarts":1,"Looks":-1}},
    {"id":"slushie","name":"Slushie","cat":"drinks","img":"stores/drinks/slushie.png","price":4,"stats":{"Happiness":5,"Health":-2,"Looks":-1}},
    {"id":"iced-tea-can","name":"Iced Tea Can","cat":"drinks","img":"stores/drinks/iced-tea-can.png","price":3,"stats":{"Smarts":2,"Health":1,"Looks":-1}},
    {"id":"water-bottle","name":"Water Bottle","cat":"drinks","img":"stores/drinks/water-bottle.png","price":2,"stats":{"Health":4,"Looks":1,"Happiness":-1}},
    {"id":"juice-box","name":"Juice Box","cat":"drinks","img":"stores/drinks/juice-box.png","price":3,"stats":{"Health":2,"Happiness":2,"Smarts":-1}},
    {"id":"aloe-drink","name":"Aloe Drink","cat":"drinks","img":"stores/drinks/aloe-drink.png","price":5,"stats":{"Looks":3,"Health":1,"Smarts":-1}},
    {"id":"coffee-can","name":"Coffee Can","cat":"drinks","img":"stores/drinks/coffee-can.png","price":4,"stats":{"Smarts":3,"Health":-1,"Looks":-1}},
    {"id":"coconut-water","name":"Coconut Water","cat":"drinks","img":"stores/drinks/coconut-water.png","price":4,"stats":{"Health":3,"Looks":2,"Happiness":-1}},
    {"id":"lemonade-bottle","name":"Lemonade Bottle","cat":"drinks","img":"stores/drinks/lemonade-bottle.png","price":3,"stats":{"Happiness":3,"Health":1,"Looks":-1}},
    {"id":"water","name":"Water","cat":"drinks","img":"stores/drinks/water.png","price":1,"stats":{"Health":3,"Looks":1,"Happiness":-2}},
    {"id":"cola","name":"Cola","cat":"drinks","img":"stores/drinks/cola.png","price":2,"stats":{"Happiness":3,"Health":-2,"Looks":-1}},
    {"id":"orange-juice","name":"Orange Juice","cat":"drinks","img":"stores/drinks/orange-juice.png","price":3,"stats":{"Health":3,"Smarts":2,"Looks":-1}},
    {"id":"coffee","name":"Coffee","cat":"drinks","img":"stores/drinks/coffee.png","price":3,"stats":{"Smarts":4,"Health":-1,"Happiness":-1}},
    {"id":"iced-coffee","name":"Iced Coffee","cat":"drinks","img":"stores/drinks/iced-coffee.png","price":4,"stats":{"Smarts":3,"Happiness":1,"Looks":-1}},
    {"id":"tea","name":"Tea","cat":"drinks","img":"stores/drinks/tea.png","price":2,"stats":{"Health":2,"Smarts":2,"Looks":-1}},
    {"id":"iced-tea","name":"Iced Tea","cat":"drinks","img":"stores/drinks/iced-tea.png","price":3,"stats":{"Smarts":2,"Happiness":2,"Health":-1}},
    {"id":"milk","name":"Milk","cat":"drinks","img":"stores/drinks/milk.png","price":2,"stats":{"Health":3,"Looks":2,"Smarts":-1}},
    {"id":"sparkling-water","name":"Sparkling Water","cat":"drinks","img":"stores/drinks/sparkling-water.png","price":2,"stats":{"Health":2,"Looks":1,"Smarts":-1}},
    {"id":"hot-chocolate","name":"Hot Chocolate","cat":"drinks","img":"stores/drinks/hot-chocolate.png","price":4,"stats":{"Happiness":4,"Smarts":1,"Health":-1,"Looks":-1}},
    {"id":"green-smoothie","name":"Green Smoothie","cat":"drinks","img":"stores/drinks/green-smoothie.png","price":5,"stats":{"Health":4,"Looks":2,"Happiness":-2}},
    {"id":"lemonade","name":"Lemonade","cat":"drinks","img":"stores/drinks/lemonade.png","price":3,"stats":{"Happiness":3,"Smarts":1,"Health":-1}},
    {"id":"espresso","name":"Espresso","cat":"drinks","img":"stores/drinks/espresso.png","price":3,"stats":{"Smarts":4,"Health":-1,"Looks":-1}},
    {"id":"americano","name":"Americano","cat":"drinks","img":"stores/drinks/americano.png","price":3,"stats":{"Smarts":3,"Health":-1,"Happiness":-1}},
    {"id":"cappuccino","name":"Cappuccino","cat":"drinks","img":"stores/drinks/cappuccino.png","price":4,"stats":{"Smarts":3,"Happiness":2,"Looks":-1}},
    {"id":"latte","name":"Latte","cat":"drinks","img":"stores/drinks/latte.png","price":4,"stats":{"Happiness":3,"Smarts":2,"Health":-1}},
    {"id":"iced-latte","name":"Iced Latte","cat":"drinks","img":"stores/drinks/iced-latte.png","price":5,"stats":{"Happiness":3,"Smarts":2,"Looks":-1}},
    {"id":"mocha","name":"Mocha","cat":"drinks","img":"stores/drinks/mocha.png","price":5,"stats":{"Happiness":4,"Smarts":2,"Health":-2,"Looks":-1}},
    {"id":"macchiato","name":"Macchiato","cat":"drinks","img":"stores/drinks/macchiato.png","price":4,"stats":{"Smarts":4,"Looks":1,"Happiness":-1}},
    {"id":"cold-brew","name":"Cold Brew","cat":"drinks","img":"stores/drinks/cold-brew.png","price":4,"stats":{"Smarts":4,"Happiness":1,"Health":-1}},
    {"id":"cortado","name":"Cortado","cat":"drinks","img":"stores/drinks/cortado.png","price":3,"stats":{"Smarts":3,"Looks":1,"Health":-1}},
    {"id":"flat-white","name":"Flat White","cat":"drinks","img":"stores/drinks/flat-white.png","price":4,"stats":{"Smarts":3,"Happiness":2,"Looks":-2}},
    {"id":"french-press","name":"French Press","cat":"drinks","img":"stores/drinks/french-press.png","price":5,"stats":{"Smarts":4,"Happiness":1,"Looks":-1}},
    {"id":"affogato","name":"Affogato","cat":"drinks","img":"stores/drinks/affogato.png","price":5,"stats":{"Happiness":4,"Smarts":1,"Health":-2,"Looks":-1}},
    {"id":"red-label","name":"Red Label","cat":"cigarettes","img":"stores/cigarettes/red-label.png","price":9,"stats":{"Happiness":3,"Smarts":-1,"Health":-2,"Looks":-2},"nicotine":3},
    {"id":"menthol-green","name":"Menthol Green","cat":"cigarettes","img":"stores/cigarettes/menthol-green.png","price":9,"stats":{"Happiness":3,"Looks":-1,"Health":-2,"Smarts":-1},"nicotine":3},
    {"id":"desert-gold","name":"Desert Gold","cat":"cigarettes","img":"stores/cigarettes/desert-gold.png","price":10,"stats":{"Smarts":1,"Happiness":2,"Health":-2,"Looks":-1},"nicotine":3},
    {"id":"gold-leaf","name":"Gold Leaf","cat":"cigarettes","img":"stores/cigarettes/gold-leaf.png","price":11,"stats":{"Happiness":4,"Looks":-1,"Health":-2,"Smarts":-1},"nicotine":3},
    {"id":"blue-jay","name":"Blue Jay","cat":"cigarettes","img":"stores/cigarettes/blue-jay.png","price":10,"stats":{"Happiness":2,"Smarts":-1,"Health":-3,"Looks":-1},"nicotine":4},
    {"id":"emerald-ring","name":"Emerald Ring","cat":"cigarettes","img":"stores/cigarettes/emerald-ring.png","price":11,"stats":{"Happiness":2,"Smarts":-1,"Health":-2,"Looks":-1},"nicotine":3},
    {"id":"blue-stripe","name":"Blue Stripe","cat":"cigarettes","img":"stores/cigarettes/blue-stripe.png","price":12,"stats":{"Happiness":2,"Looks":1,"Health":-3,"Smarts":-1},"nicotine":4},
    {"id":"red-seal","name":"Red Seal","cat":"cigarettes","img":"stores/cigarettes/red-seal.png","price":12,"stats":{"Happiness":3,"Looks":1,"Health":-3,"Smarts":-1},"nicotine":4},
    {"id":"cream-select","name":"Cream Select","cat":"cigarettes","img":"stores/cigarettes/cream-select.png","price":10,"stats":{"Happiness":3,"Looks":1,"Health":-2,"Smarts":-2},"nicotine":3},
    {"id":"eagle-blue","name":"Eagle Blue","cat":"cigarettes","img":"stores/cigarettes/eagle-blue.png","price":13,"stats":{"Happiness":3,"Looks":1,"Health":-3,"Smarts":-2},"nicotine":4},
    {"id":"teal-crow","name":"Teal Crow","cat":"cigarettes","img":"stores/cigarettes/teal-crow.png","price":13,"stats":{"Happiness":2,"Looks":1,"Health":-3,"Smarts":-2},"nicotine":4},
    {"id":"black-reserve","name":"Black Reserve","cat":"cigarettes","img":"stores/cigarettes/black-reserve.png","price":15,"stats":{"Happiness":3,"Looks":2,"Health":-3,"Smarts":-1},"nicotine":5},
    {"id":"vape","name":"Vape","cat":"vapes","img":"emoji/1f4a8.png","price":18,"stats":{"Happiness":2,"Smarts":-1,"Health":-2,"Looks":-1},"nicotine":2},
    {"id":"red-wine-glass","name":"Red Wine Glass","cat":"alcohol","img":"stores/alcohol/red-wine-glass.png","price":8,"stats":{"Happiness":3,"Looks":2,"Health":-2,"Smarts":-1},"alcohol":3},
    {"id":"white-wine-glass","name":"White Wine Glass","cat":"alcohol","img":"stores/alcohol/white-wine-glass.png","price":8,"stats":{"Happiness":3,"Looks":1,"Health":-2,"Smarts":-1},"alcohol":3},
    {"id":"rose-wine","name":"Rose Wine","cat":"alcohol","img":"stores/alcohol/rose-wine.png","price":8,"stats":{"Happiness":3,"Looks":2,"Health":-1,"Smarts":-1},"alcohol":2},
    {"id":"champagne","name":"Champagne","cat":"alcohol","img":"stores/alcohol/champagne.png","price":12,"stats":{"Happiness":4,"Looks":3,"Health":-2,"Smarts":-1},"alcohol":3},
    {"id":"red-wine-bottle","name":"Red Wine Bottle","cat":"alcohol","img":"stores/alcohol/red-wine-bottle.png","price":18,"stats":{"Happiness":5,"Looks":1,"Health":-3,"Smarts":-2},"alcohol":6},
    {"id":"white-wine-bottle","name":"White Wine Bottle","cat":"alcohol","img":"stores/alcohol/white-wine-bottle.png","price":18,"stats":{"Happiness":4,"Health":-2,"Smarts":-1,"Looks":-1},"alcohol":6},
    {"id":"pale-lager-mug","name":"Pale Lager Mug","cat":"alcohol","img":"stores/alcohol/pale-lager-mug.png","price":7,"stats":{"Happiness":3,"Health":-2,"Looks":-1},"alcohol":3},
    {"id":"amber-ale","name":"Amber Ale","cat":"alcohol","img":"stores/alcohol/amber-ale.png","price":7,"stats":{"Happiness":3,"Health":-2,"Smarts":-1},"alcohol":3},
    {"id":"stout","name":"Stout","cat":"alcohol","img":"stores/alcohol/stout.png","price":8,"stats":{"Health":1,"Happiness":2,"Looks":-1},"alcohol":3},
    {"id":"wheat-beer","name":"Wheat Beer","cat":"alcohol","img":"stores/alcohol/wheat-beer.png","price":7,"stats":{"Happiness":3,"Health":-1,"Looks":-1},"alcohol":3},
    {"id":"brown-ale","name":"Brown Ale","cat":"alcohol","img":"stores/alcohol/brown-ale.png","price":7,"stats":{"Happiness":3,"Health":-2},"alcohol":3},
    {"id":"silver-lager","name":"Silver Lager","cat":"alcohol","img":"stores/alcohol/silver-lager.png","price":6,"stats":{"Happiness":2,"Health":-1,"Looks":-1},"alcohol":2},
    {"id":"whiskey","name":"Whiskey","cat":"alcohol","img":"emoji/1f943.png","price":28,"stats":{"Happiness":4,"Health":-3,"Looks":-1,"Smarts":-1},"alcohol":5},
  ];
  const ITEM_BY_ID = Object.fromEntries(ITEMS.map((it) => [it.id, it]));
  const STAT_ORDER = ["Health", "Happiness", "Smarts", "Looks"];
  const CAT_LABEL = { snacks: "Snacks", drinks: "Drinks", cigarettes: "Cigarettes", vapes: "Vapes", alcohol: "Alcohol" };
  const isAdultItem = (it) => it.cat === "cigarettes" || it.cat === "vapes" || it.cat === "alcohol";
  const effectText = (it) => {
    const parts = STAT_ORDER.filter((k) => Number(it.stats && it.stats[k])).map((k) => `${k} ${it.stats[k] > 0 ? "+" : ""}${it.stats[k]}`);
    if (it.nicotine) parts.push(`Nicotine +${it.nicotine}`);
    if (it.alcohol) parts.push(`Alcohol +${it.alcohol}`);
    return parts.join(" · ");
  };
  const CLERKS = [
    { name: "Maya", face: "emoji/1f469.png" },
    { name: "Luis", face: "emoji/1f468.png" },
    { name: "Sam", face: "emoji/1f9d1.png" },
    { name: "Rosa", face: "emoji/1f475.png" },
    { name: "Ben", face: "emoji/1f474.png" },
    { name: "Alex", face: "emoji/1f9d4.png" },
  ];
  const legalAge = () => { try { return state.country === "us" ? 21 : 18; } catch { return 18; } };
  const vehicles = () => { try { const a = (state && (state.cars || state.vehicles)) || []; return Array.isArray(a) ? a : []; } catch { return []; } };
  const fuelOf = (car) => {
    if (!car) return null;
    const raw = car.fuel;
    const n = raw == null || raw === "" ? 40 : Number(raw);
    return clamp(Number.isFinite(n) ? n : 40);
  };
  const isFamous = () => {
    try {
      if (!state) return false;
      const vals = [state.fame, state.art && state.art.fame, state.famousFloor, state.celebrity === true ? 100 : 0];
      const cr = state.creative || {};
      for (const k of Object.keys(cr)) { const c = cr[k]; if (c && typeof c === "object") { vals.push(c.fame); if (c.followers && typeof c.followers === "object") vals.push(Object.values(c.followers).reduce((n, x) => n + (Number(x) || 0), 0) >= 1000 ? 100 : 0); } }
      const chs = state.stream && state.stream.channels ? Object.values(state.stream.channels) : [];
      const fol = chs.reduce((n, c) => n + (Number(c && c.followers) || 0), 0);
      if (fol >= 1000) return true;
      return vals.some((x) => Number(x) >= 35);
    } catch { return false; }
  };
  const S = () => {
    if (typeof state === "undefined") return null;
    if (!state.storesGas || typeof state.storesGas !== "object") state.storesGas = {};
    const d = (state.storesGas ||= { visits: {}, storeName: "QuickStop Gas & Go", addiction: { nicotine: 0, alcohol: 0 }, robbed: 0, gas: 0 });
    d.visits ||= {}; d.addiction ||= { nicotine: 0, alcohol: 0 };
    if (!Number.isFinite(Number(d.robbed))) d.robbed = 0;
    if (!Number.isFinite(Number(d.gas))) d.gas = 0;
    if (!Array.isArray(d.tabs)) d.tabs = [];
    const v = Number(d.visits[d.storeName]) || 0;
    if (!d.clerk || typeof d.clerk !== "object" || !d.clerk.name || !d.clerk.face) {
      const c = pick(CLERKS);
      d.clerk = { name: c.name, face: c.face, rel: clamp(10 + v * 7), lastVisits: v };
    }
    if (!Number.isFinite(Number(d.clerk.rel))) d.clerk.rel = clamp(10 + v * 7);
    if (!Number.isFinite(Number(d.clerk.lastVisits))) d.clerk.lastVisits = v;
    return d;
  };
  const syncClerk = (d) => {
    const v = Number(d.visits[d.storeName]) || 0;
    const c = d.clerk;
    if (v > c.lastVisits) { c.rel = clamp(c.rel + (v - c.lastVisits) * 7); c.lastVisits = v; }
    return c;
  };
  const relAdj = (d, n) => { if (d.clerk) d.clerk.rel = clamp((Number(d.clerk.rel) || 0) + n); };
  const addMoney = (n) => { if (typeof state !== "undefined") state.money = Math.max(0, (Number(state.money) || 0) + n); };
  const addStat = (k, n) => { if (typeof state === "undefined") return; state.stats ||= {}; const cur = Number(state.stats[k]); state.stats[k] = clamp((Number.isFinite(cur) ? cur : 50) + n); };
  const addFame = (n) => {
    if (typeof state === "undefined") return;
    if (typeof state.fame === "number") state.fame = clamp(state.fame + n);
    if (state.art && typeof state.art.fame === "number") state.art.fame = clamp(state.art.fame + n);
  };
  const addFuel = (n) => { const car = vehicles()[0]; if (!car) return; car.fuel = clamp((fuelOf(car) ?? 40) + n); };
  const regular = (d) => (d.visits[d.storeName] || 0) >= 5;

  // ------------------------------------------------------------ tabs (credit)
  function processTabs(d, notes) {
    const age = Number(typeof state !== "undefined" ? state.age : 0) || 0;
    const list = Array.isArray(d.tabs) ? d.tabs : [];
    const keep = [];
    for (const t of list) {
      if (!t || Number(t.due) > age) { if (t) keep.push(t); continue; }
      const amt = Number(t.amount) || 18;
      const who = t.who || "The regular";
      if (Math.random() < 0.7) {
        relAdj(d, 4);
        notes.push(`${who} paid back the ${money(amt)} tab. The clerk trusts you more.`);
      } else {
        const paid = Math.min(Math.max(0, Number(state.money) || 0), amt);
        addMoney(-paid);
        relAdj(d, -8);
        notes.push(`${who} skipped town. You vouched, so you paid the ${money(amt)} tab.`);
      }
    }
    d.tabs = keep;
  }

  // ------------------------------------------------------------ Today at QuickStop events
  const EVENTS = [
    {
      id: "credit", icon: "emoji/1f4b8.png", title: "Short on cash",
      text: "A broke regular is $18 short. The clerk puts their groceries on the store tab and looks at you to vouch for them.",
      choices: [
        { label: "Vouch for them", run({ d }) {
          const who = pick(["Dana", "Marco", "Rosa", "Mr. Lee"]);
          (d.tabs ||= []).push({ who, amount: 18, due: (Number(state.age) || 0) + 1 });
          relAdj(d, 6);
          return `The clerk lets ${who} buy on credit and opens an $18 tab. ${who} must pay it back next year.`;
        } },
        { label: "Pay the $18 yourself", cost: 18, run({ d }) {
          const who = pick(["Dana", "Marco", "Rosa", "Mr. Lee"]);
          relAdj(d, 10);
          return `You pay the $18 tab for ${who}. The clerk appreciates it.`;
        } },
        { label: "Say no", run({ d }) {
          relAdj(d, -2);
          return "You say no. The clerk takes the groceries back and the regular leaves.";
        } },
      ],
    },
    {
      id: "robbery", icon: "emoji/1f52b.png", title: "Robbery in line",
      text: "A masked thief pulls a gun at the register while you wait in line.",
      choices: [
        { label: "Intervene", run({ d }) {
          if (Math.random() < 0.6) {
            relAdj(d, 12); addMoney(50); addStat("Health", -2);
            return "You tackle the thief and hold him until the police arrive. The clerk gives you a $50 reward and remembers your help. You are slightly hurt.";
          }
          addStat("Health", -12); addMoney(-Math.min(Number(state.money) || 0, 40)); relAdj(d, 4);
          return "The thief hits you and runs with your wallet. You lose $40 and get hurt.";
        } },
        { label: "Record it", run({ d }) {
          if (Math.random() < 0.7) {
            relAdj(d, 8); addMoney(25);
            return "Your video helps the police catch the thief. The clerk gives you $25 and trusts you more.";
          }
          addMoney(-Math.min(Number(state.money) || 0, 80)); relAdj(d, -2);
          return "The thief smashes your phone on the way out. Repairs cost $80.";
        } },
        { label: "Leave", run({ d }) {
          relAdj(d, -4);
          return "You walk out. The clerk saw you leave and remembers it.";
        } },
      ],
    },
    {
      id: "fan_photo", icon: "emoji/1f4f8.png", title: "A fan spots you",
      text: "A fan recognizes you and asks for a photo.",
      when: () => isFamous(),
      choices: [
        { label: "Take the photo", run() { addStat("Happiness", 3); return "You pose for the photo. The fan leaves smiling."; } },
        { label: "Sign an autograph", run() { addStat("Happiness", 2); addFame(1); return "You sign an autograph. Word gets around."; } },
        { label: "Decline", run() { addStat("Happiness", -2); return "You decline. The fan looks hurt and walks away."; } },
      ],
    },
    {
      id: "scratch_card", icon: "emoji/1f3b0.png", title: "Winning ticket on the floor",
      text: "A scratch card lies under the counter. It has already been scratched: a $40 winner.",
      choices: [
        { label: "Keep it", run({ d }) {
          if (Math.random() < 0.6) {
            addMoney(40); relAdj(d, -4);
            return "You cash the $40 ticket. The clerk saw you pick it up and trusts you less.";
          }
          relAdj(d, -10);
          return "The clerk sees you take the ticket and takes it back. You get nothing and lose standing.";
        } },
        { label: "Return it", run({ d }) {
          addMoney(10); relAdj(d, 10);
          return "You hand the ticket to the clerk. The owner gets it back and gives you a $10 reward. The clerk remembers.";
        } },
      ],
    },
    {
      id: "hot_dog", icon: "emoji/1f32d.png", title: "The hot dog is off",
      text: "One bite tells you this hot dog has been on the rollers too long.",
      choices: [
        { label: "Eat it anyway", run() {
          if (Math.random() < 0.5) { addStat("Health", -4); addStat("Happiness", -2); return "You finish it. Your stomach disagrees."; }
          addStat("Health", -12); addStat("Happiness", -4);
          return "You finish it and feel sick for the rest of the day.";
        } },
        { label: "Ask for a refund", run({ d }) {
          addMoney(6); relAdj(d, -1);
          return "The clerk refunds $6 without a fight.";
        } },
        { label: "Throw it away", run() { addStat("Happiness", -2); return "You toss it in the bin. At least you are not sick."; } },
      ],
    },
    {
      id: "gas_skip", icon: "emoji/26fd.png", title: "Gas and go",
      text: "You pumped $30 of gas. The register line is long and nobody is watching the pumps.",
      when: () => vehicles().length > 0,
      choices: [
        { label: "Pay $30", cost: 30, run({ d }) { addFuel(30); relAdj(d, 3); return "You pay $30 for the gas and drive off. The clerk notices you paid."; } },
        { label: "Drive off", run({ d }) {
          addFuel(30); d.stoleGas = (d.stoleGas || 0) + 1;
          if (Math.random() < 0.4) {
            const fine = Math.min(Math.max(0, Number(state.money) || 0), 120);
            addMoney(-fine); relAdj(d, -15);
            if (!state.felony) state.felony = { crime: "gas theft", age: state.age };
            return `A patrol car stops you. You pay a ${money(fine)} fine and get a gas theft warning.`;
          }
          relAdj(d, -6);
          return "You drive off without paying. The clerk recognizes your car and trusts you less.";
        } },
      ],
    },
    {
      id: "shady", icon: "emoji/1f576-fe0f.png", title: "Parking lot offer",
      text: "A guy in a hoodie opens his jacket: 'Brand-new watches, $40 each. No questions.'",
      choices: [
        { label: "Buy a watch", cost: 40, run({ d }) {
          const roll = Math.random();
          if (roll < 0.5) { addMoney(140); return "The watch is real. You pawn it for $140."; }
          if (roll < 0.8) return "The watch is a cheap fake. Your $40 is gone.";
          const fine = Math.min(Math.max(0, Number(state.money) || 0), 150);
          addMoney(-fine); relAdj(d, -5);
          if (!state.felony) state.felony = { crime: "buying stolen goods", age: state.age };
          return `He was an undercover cop. You pay a ${money(fine)} fine and get a stolen goods warning.`;
        } },
        { label: "Report him to the clerk", run({ d }) {
          relAdj(d, 8);
          if (Math.random() < 0.25) { addStat("Health", -5); return "The guy shoves you into a car and runs. You are hurt, but the clerk thanks you and trusts you more."; }
          return "The clerk calls security. The guy disappears and the clerk trusts you more.";
        } },
        { label: "Walk away", run() { return "You keep walking to your car. Nothing happens."; } },
      ],
    },
  ];
  const eventById = (id) => EVENTS.find((e) => e.id === id) || null;
  const eligibleEvents = (d) => EVENTS.filter((e) => !e.when || e.when(d));
  function ensureToday(d) {
    const age = Number(state.age) || 0;
    const cur = d.today;
    if (!cur || Number(cur.year) !== age || !eventById(cur.id)) {
      const list = eligibleEvents(d);
      let pool = list.filter((e) => e.id !== d.lastEvent);
      if (!pool.length) pool = list;
      const ev = pick(pool) || EVENTS[0];
      d.today = { id: ev.id, year: age, resolved: false, outcome: "" };
      d.lastEvent = ev.id;
    }
    return d.today;
  }
  function forceEvent(id) {
    const d = S(); if (!d) return false;
    const ev = eventById(id); if (!ev) return false;
    d.today = { id: ev.id, year: Number(state.age) || 0, resolved: false, outcome: "" };
    d.lastEvent = ev.id;
    try { open(); } catch (e) {}
    return true;
  }
  function chooseEvent(evIdx) {
    const d = S(); if (!d || !d.today || d.today.resolved) return;
    const ev = eventById(d.today.id); if (!ev) return;
    const ch = ev.choices[Number(evIdx)]; if (!ch) return;
    if (ch.cost && (Number(state.money) || 0) < ch.cost) {
      if (typeof notice === "function") notice("No money", `You need ${money(ch.cost)}.`, open, !0);
      return;
    }
    if (ch.cost) addMoney(-ch.cost);
    const text = ch.run({ d });
    d.today.resolved = true;
    d.today.outcome = text;
    if (typeof renderStats === "function") renderStats();
    if (typeof say === "function") say(`At QuickStop: ${ev.title}.`);
    if (typeof notice === "function") notice(ev.title, esc(text), open, !1);
    open();
  }

  function open() {
    if (typeof sList === "undefined" || !sList) return;
    const d = S(); if (!d) return;
    if (typeof sTitle !== "undefined") sTitle.textContent = "STORES & GAS";
    if (typeof sSub !== "undefined") sSub.style.display = "none";
    if (typeof sBack !== "undefined") { sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹"; sBack.onclick = () => { try { openActivities(); } catch {} }; }
    const notes = [];
    processTabs(d, notes);
    if (notes.length && typeof renderStats === "function") renderStats();
    const v = Number(d.visits[d.storeName]) || 0;
    const clerk = syncClerk(d);
    const rel = Math.round(Number(clerk.rel) || 0);
    const cars = vehicles();
    const car = cars[0] || null;
    const fuel = fuelOf(car);
    const today = ensureToday(d);
    const ev = eventById(today.id) || EVENTS[0];
    const U = window.FL_CAREER_UI;
    const sec = U ? U.sec : (t) => `<div class="sec">${t}</div>`;
    const row = U ? U.row : (a, ic, t, sub) => `<div class="row" ${a}><img src="${ic}" alt=""><div class="t"><b>${t}</b><span>${sub || ""}</span></div></div>`;

    // 1) Header card: persistent clerk + relationship + current vehicle fuel
    const clName = esc(clerk.name);
    const fuelLine = fuel == null
      ? `<b>No vehicle</b> · nicotine ${d.addiction.nicotine} · alcohol ${d.addiction.alcohol}`
      : `<b>${esc(car.name || car.t || "Vehicle")} · Fuel ${Math.round(fuel)}%</b> · nicotine ${d.addiction.nicotine} · alcohol ${d.addiction.alcohol}`;
    const meta = `Relationship ${rel}/100 · ${regular(d) ? "Regular" : `Visits ${v}`}`;
    const bars = fuel == null ? [["Bond", rel, "#4da6ff"]] : [["Bond", rel, "#4da6ff"], ["Fuel", Math.round(fuel), "#f5a623"]];
    const head = U
      ? U.card({
          iconHtml: `<img src="${esc(clerk.face)}" alt="">`,
          kicker: esc(d.storeName),
          title: `${clName} · Clerk`,
          meta,
          lines: [fuelLine],
          bars,
        })
      : `<div class="row sm"><img src="${esc(clerk.face)}" alt=""><div class="t"><b>${esc(d.storeName)} · ${clName}</b><span>${meta} · Fuel ${fuel == null ? "none" : Math.round(fuel) + "%"}</span></div></div>`;

    // 2) The five existing actions as cards
    const carName = car ? esc(car.name || car.t || "vehicle") : "";
    const actions = [
      row('data-a="snacks"', "emoji/1f36a.png", "Buy Snacks &amp; Drinks", `${ITEMS.filter((it) => it.cat === "snacks").length} snacks · ${ITEMS.filter((it) => it.cat === "drinks").length} drinks · separate stat effects`),
      row('data-a="adult"', "emoji/1f6ac.png", "Cigarettes, Vapes &amp; Alcohol", `Adults only (${legalAge()}+ in ${esc(state.country || "your country")}) · ${ITEMS.filter(isAdultItem).length} items`),
      row('data-a="lottery"', "emoji/1f3b0.png", "Scratch Tickets &amp; Lottery", `Scratch ticket ${money(5)} · prizes up to ${money(10000)}`),
      row('data-a="gas"', "emoji/26fd.png", "Gas Station", car ? `Refuel ${carName} · Fuel ${Math.round(fuel)}% · ${money(25)}-${money(70)}` : "No vehicle to refuel"),
      row('data-a="rob"', "emoji/1f52b.png", "Rob the Store", "Adults only (18+) · a gun raises odds, worse sentence if caught"),
    ].join("");

    // 3) Today at QuickStop: rotating event with choices
    const btnBase = "display:block;width:100%;text-align:left;margin-top:6px;padding:9px 11px;border-radius:9px;border:1px solid rgba(127,127,127,.4);background:rgba(127,127,127,.12);color:inherit;font:inherit;font-weight:700;font-size:12.5px;cursor:pointer";
    let evBody;
    if (today.resolved) {
      evBody = `<span class="cax-meta" style="font-weight:700;opacity:1">${esc(today.outcome)}</span>`;
    } else {
      evBody = `<div style="margin-top:6px">` + ev.choices.map((ch, i) => {
        const dis = !!(ch.cost && (Number(state.money) || 0) < ch.cost);
        return `<button type="button" data-evchoice="${i}" ${dis ? "disabled" : ""} style="${btnBase}${dis ? ";opacity:.45;cursor:default" : ""}">${esc(ch.label)}</button>`;
      }).join("") + `</div>`;
    }
    const evCard = U
      ? U.card({
          icon: ev.icon,
          kicker: "Today at QuickStop",
          title: esc(ev.title),
          meta: esc(ev.text),
          extra: evBody,
        })
      : `<div class="row sm" style="display:block"><b>${esc(ev.title)}</b><span>${esc(ev.text)}</span>${evBody}</div>`;
    const tabHtml = notes.length ? `<div class="row sm dis"><div class="t"><b>Tab update</b><span>${notes.map(esc).join("<br>")}</span></div></div>` : "";

    sList.innerHTML =
      head +
      sec("Store") + actions +
      sec("Today at QuickStop") + tabHtml + evCard;
    sList.querySelectorAll("[data-a]").forEach((el) => (el.onclick = () => action(el.dataset.a, d)));
    sList.querySelectorAll("[data-evchoice]").forEach((el) => (el.onclick = () => chooseEvent(el.dataset.evchoice)));
    sList.scrollTop = 0;
  }

  function renderShop(cat) {
    if (typeof sList === "undefined" || !sList) return;
    const d = S(); if (!d) return;
    const isAdult = cat === "adult";
    if (typeof sTitle !== "undefined") sTitle.textContent = isAdult ? "ADULT SHOP" : "SNACKS & DRINKS";
    if (typeof sSub !== "undefined") sSub.style.display = "none";
    if (typeof sBack !== "undefined") {
      sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹";
      sBack.onclick = () => { try { if (typeof play === "function") play("back"); } catch {} open(); };
    }
    const U = window.FL_CAREER_UI;
    const sec = U ? U.sec : (t) => `<div class="sec">${t}</div>`;
    const row = U ? U.row : (a, ic, t, sub) => `<div class="row" ${a}><img src="${ic}" alt=""><div class="t"><b>${t}</b><span>${sub || ""}</span></div></div>`;
    const cats = isAdult ? ["cigarettes", "vapes", "alcohol"] : ["snacks", "drinks"];
    let h = isAdult ? `<div class="cax-meta" style="margin-bottom:4px">Adults only (${legalAge()}+ in ${esc(state.country || "your country")}) · nicotine ${d.addiction.nicotine} · alcohol ${d.addiction.alcohol}</div>` : `<div class="cax-meta" style="margin-bottom:4px">QuickStop shelves · nicotine ${d.addiction.nicotine} · alcohol ${d.addiction.alcohol}</div>`;
    for (const c of cats) {
      const list = ITEMS.filter((it) => it.cat === c);
      if (!list.length) continue;
      h += sec(`${CAT_LABEL[c]} · ${list.length}`);
      for (const it of list) h += row(`data-item="${esc(it.id)}"`, esc(it.img), `${esc(it.name)} · ${money(it.price)}`, esc(effectText(it)));
    }
    sList.innerHTML = h;
    sList.querySelectorAll("[data-item]").forEach((el) => (el.onclick = () => {
      try { if (typeof play === "function") play("choice"); } catch {}
      buyItem(el.dataset.item, cat);
    }));
    sList.scrollTop = 0;
  }
  function openSnackShop() { renderShop("snacks"); }
  function openAdultShop() {
    if (typeof state !== "undefined" && Number(state.age) < legalAge()) {
      if (typeof notice === "function") notice("Too young", `You must be ${legalAge()} to buy cigarettes, vapes or alcohol.`, open, !0);
      return;
    }
    renderShop("adult");
  }
  function buyItem(id, from) {
    if (typeof state === "undefined") return;
    const d = S(); if (!d) return;
    const it = ITEM_BY_ID[id]; if (!it) return;
    const shop = from || (isAdultItem(it) ? "adult" : "snacks");
    const back = () => renderShop(shop);
    if (isAdultItem(it) && Number(state.age) < legalAge()) {
      if (typeof notice === "function") notice("Too young", `You must be ${legalAge()} to buy cigarettes, vapes or alcohol.`, back, !0);
      return;
    }
    if ((Number(state.money) || 0) < it.price) {
      if (typeof notice === "function") notice("No money", `You need ${money(it.price)}.`, back, !0);
      return;
    }
    state.money = Math.max(0, (Number(state.money) || 0) - it.price);
    for (const k of STAT_ORDER) if (Number(it.stats && it.stats[k])) addStat(k, Number(it.stats[k]));
    if (it.nicotine) d.addiction.nicotine += it.nicotine;
    if (it.alcohol) d.addiction.alcohol += it.alcohol;
    d.visits[d.storeName] = (d.visits[d.storeName] || 0) + 1;
    const clerk = syncClerk(d);
    const rel = Math.round(Number(clerk.rel) || 0);
    if (typeof renderStats === "function") renderStats();
    if (typeof say === "function") say(`I bought ${it.name} at the store.`);
    const extra = it.nicotine ? `<br>Nicotine ${d.addiction.nicotine}` : it.alcohol ? `<br>Alcohol ${d.addiction.alcohol}` : "";
    if (typeof notice === "function") notice("Purchase", `<b>${esc(it.name)}</b> · ${money(it.price)}<br>${esc(effectText(it))}${extra}<br>Bond ${rel}/100`, back, !1);
    else back();
  }
  function action(a, d) {
    if (a === "snacks") { openSnackShop(); return; }
    if (a === "adult") { openAdultShop(); return; }
    if (a === "lottery") {
      const cost = 5;
      if ((state.money || 0) < cost) { if (typeof notice === "function") notice("No money", "You need $5.", open, !0); return; }
      state.money -= cost;
      const roll = Math.random();
      let win = 0;
      if (roll < 0.01) win = 10000; else if (roll < 0.05) win = 100; else if (roll < 0.18) win = 10; else if (roll < 0.35) win = 5;
      state.money += win;
      d.visits[d.storeName] = (d.visits[d.storeName] || 0) + 1;
      if (typeof renderStats === "function") renderStats();
      if (typeof say === "function") say(win ? `I won ${money(win)} on a scratch ticket.` : "I lost on a scratch ticket.");
      if (typeof notice === "function") notice(win ? "Winner!" : "No luck", win ? `You won ${money(win)}!` : "Your ticket was not a winner.", open, !1);
      return;
    }
    if (a === "gas") {
      const cars = (state.cars || state.vehicles || []);
      const cost = ri(25, 70);
      if (!cars.length) { if (typeof notice === "function") notice("No vehicle", "You do not own a vehicle to refuel.", open, !0); return; }
      if ((state.money || 0) < cost) { if (typeof notice === "function") notice("No money", `You need ${money(cost)} for gas.`, open, !0); return; }
      state.money -= cost; d.gas = (d.gas || 0) + 1;
      const car = cars[0]; car.fuel = Math.min(100, (car.fuel ?? 40) + ri(40, 80));
      d.visits[d.storeName] = (d.visits[d.storeName] || 0) + 1;
      if (typeof renderStats === "function") renderStats();
      if (typeof say === "function") say(`I refueled my ${car.name || car.t || "vehicle"} at the gas station.`);
      if (typeof notice === "function") notice("Refueled", `You paid ${money(cost)} for gas. Fuel is now ${Math.round(car.fuel)}%.`, open, !1);
      return;
    }
    if (a === "rob") {
      if (state.age < 18) { if (typeof notice === "function") notice("Too young", "You must be 18 to rob a store.", open, !0); return; }
      const gun = !!(window.FL_ARMS && FL_ARMS.hasGun && FL_ARMS.hasGun()) || !!(state.weapons && state.weapons.some((w) => /gun|pistol|rifle|shotgun/i.test(w.type || w.name || ""))) || !!state.equippedGun;
      const reg = regular(d);
      let success = 0.45 + (gun ? 0.3 : 0) - (reg ? 0.12 : 0);
      const roll = Math.random();
      d.visits[d.storeName] = (d.visits[d.storeName] || 0) + 1;
      d.robbed = (d.robbed || 0) + 1;
      if (roll < success) {
        const loot = ri(1500, 12000) + (roll < 0.03 ? ri(5000, 12000) : 0);
        state.money += loot;
        if (typeof renderStats === "function") renderStats();
        if (typeof say === "function") say(`I robbed the store and got away with ${money(loot)}.`);
        if (typeof notice === "function") notice("Clean Getaway", `You got away with ${money(loot)}.${gun ? "<br>The clerk saw your gun." : ""}${reg ? "<br>The clerk recognized you as a regular." : ""}`, open, !1);
      } else {
        const caught = roll < success + 0.25;
        if (caught) {
          const fine = ri(500, 2000);
          state.money = Math.max(0, (state.money || 0) - fine);
          if (typeof state.prison === "undefined") state.prison = { name: "County Jail", years: gun ? 5 : 2, served: 0, behavior: 60, crime: "armed robbery" };
          else { state.prison.years = (state.prison.years || 0) + (gun ? 5 : 2); state.prison.overhaul = null; }
          state.felony = state.felony || { crime: "armed robbery", age: state.age };
          if (typeof say === "function") say(`I was caught robbing the store${gun ? " with a gun" : ""}.`);
          if (typeof notice === "function") notice("Caught!", `The police arrested you for robbery${gun ? " with a firearm" : ""}. Sentence: ${gun ? "5" : "2"} years. Fine: ${money(fine)}.`, open, !0);
        } else {
          if (typeof say === "function") say("The robbery went wrong and I ran empty-handed.");
          if (typeof notice === "function") notice("Robbery Failed", "The clerk fought back or the silent alarm brought the police. You escaped with nothing.", open, !0);
        }
        if (typeof renderStats === "function") renderStats();
      }
      return;
    }
  }
  function injectRow() {
    if (typeof sList === "undefined" || !sList || typeof state === "undefined") return;
    if (document.getElementById("flStoreRow")) return;
    if (!/ACTIVIT/i.test((typeof sTitle !== "undefined" && sTitle.textContent) || "")) return;
    const html = `<div class="row" id="flStoreRow"><img src="emoji/1f3ea.png"><div class="t"><b>Stores & Gas Stations</b><span>Snacks, adult products, lottery, fuel and store robbery</span></div>${typeof CHEV !== "undefined" ? CHEV : "›"}</div>`;
    const sec = sList.querySelector(".sec");
    if (sec) sec.insertAdjacentHTML("afterend", html); else sList.insertAdjacentHTML("afterbegin", html);
    const row = document.getElementById("flStoreRow");
    if (row) row.onclick = () => { try { if (typeof play === "function") play("choice"); } catch {} open(); };
  }
  function boot() {
    if (typeof openActivities !== "function" || typeof state === "undefined") return setTimeout(boot, 150);
    if (!openActivities.__flStores) {
      const orig = openActivities;
      const wrapped = function () { const r = orig.apply(this, arguments); try { injectRow(); } catch (e) { console.warn("[stores-gas]", e); } return r; };
      wrapped.__flStores = true;
      openActivities = wrapped;
    }
  }
  boot();
  window.FL_STORES = { open, state: S, items: ITEMS, itemById: ITEM_BY_ID, snacks: ITEMS.filter((it) => it.cat === "snacks" || it.cat === "drinks"), adult: ITEMS.filter(isAdultItem), openSnackShop, openAdultShop, buyItem, effectText, legalAge, events: EVENTS, eventById, forceEvent, chooseEvent, isFamous, processTabs };
})();
