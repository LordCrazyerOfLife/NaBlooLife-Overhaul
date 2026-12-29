/* [mod] Stores & Gas Stations for NaBlooLife (stores-gas.js).
 * Activities -> Stores & Gas. Randomized snacks/drinks, adult-only cigarettes,
 * vapes and alcohol with addiction, scratch cards and lottery, vehicle refuel,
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
  const SNACKS = [["Chips", 3, 0, 3, 0], ["Protein bar", 4, 2, 2, 0], ["Energy drink", 5, -2, 5, 0], ["Hot dog", 6, 4, 4, 0.12], ["Gas station sushi", 8, -8, 1, 0.35], ["Ice cream", 4, 0, 6, 0], ["Old coffee", 2, -1, 2, 0.1], ["Mystery meat sandwich", 7, -12, -3, 0.45]];
  const ADULT = [["Cigarettes", 9, 3], ["Vape", 18, 2], ["Beer", 8, 2], ["Wine", 15, 3], ["Whiskey", 28, 4]];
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
      row('data-a="snacks"', "emoji/1f36a.png", "Buy Snacks &amp; Drinks", "1-3 random items · health and happiness effects"),
      row('data-a="adult"', "emoji/1f6ac.png", "Cigarettes, Vapes &amp; Alcohol", `Adults only (${legalAge()}+ in ${esc(state.country || "your country")})`),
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

  function action(a, d) {
    if (a === "snacks") {
      const n = ri(1, 3), got = [];
      let h = 0, happy = 0, sick = false, cost = 0;
      for (let i = 0; i < n; i++) { const s = pick(SNACKS); cost += s[1]; h += s[2]; happy += s[3]; if (Math.random() < s[4]) sick = true; got.push(s[0]); }
      if ((state.money || 0) < cost) { if (typeof notice === "function") notice("No money", `You need ${money(cost)}.`, open, !0); return; }
      state.money -= cost; state.stats.Health = Math.max(0, Math.min(100, (state.stats.Health || 50) + h - (sick ? 8 : 0))); state.stats.Happiness = Math.max(0, Math.min(100, (state.stats.Happiness || 50) + happy));
      d.visits[d.storeName] = (d.visits[d.storeName] || 0) + 1;
      if (typeof renderStats === "function") renderStats();
      if (typeof say === "function") say(`I bought ${got.join(", ")} at the store.`);
      if (typeof notice === "function") notice(sick ? "Food Poisoning" : "Store Run", `You bought: ${esc(got.join(", "))}.${sick ? "<br><br>Something did not agree with you. You feel sick." : ""}`, open, sick);
      return;
    }
    if (a === "adult") {
      if (state.age < legalAge()) { if (typeof notice === "function") notice("Too young", `You must be ${legalAge()} to buy cigarettes, vapes or alcohol.`, open, !0); return; }
      const item = pick(ADULT), cost = item[1];
      if ((state.money || 0) < cost) { if (typeof notice === "function") notice("No money", `You need ${money(cost)}.`, open, !0); return; }
      state.money -= cost;
      if (/Cigarettes|Vape/.test(item[0])) d.addiction.nicotine += item[2]; else d.addiction.alcohol += item[2];
      state.stats.Health = Math.max(0, (state.stats.Health || 50) - (item[2] >= 3 ? 2 : 1));
      d.visits[d.storeName] = (d.visits[d.storeName] || 0) + 1;
      if (typeof renderStats === "function") renderStats();
      if (typeof say === "function") say(`I bought ${item[0]} at the store.`);
      if (typeof notice === "function") notice("Purchase", `You bought ${esc(item[0])}.<br><br>Addiction: nicotine ${d.addiction.nicotine}, alcohol ${d.addiction.alcohol}.`, open, !1);
      return;
    }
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
  window.FL_STORES = { open, state: S, snacks: SNACKS, adult: ADULT, legalAge, events: EVENTS, eventById, forceEvent, chooseEvent, isFamous, processTabs };
})();
