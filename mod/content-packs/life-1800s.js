/* life-1800s.js: "1800s Life" pack. Builds on what the historical era already has (famClass + Respect, apprenticeships,
 * universities, Normal School, era businesses, housing, horses, passbook bank) and adds:
 *  - Social background (state.c19): family trade by class, upbringing (village / market town / industrial town / port /
 *    capital), parents' literacy, family estate (land, a family business or debts) that passes to you when your parents die.
 *  - Childhood schooling or child labor (Sunday school, dame school, parish school, private academy, tutor) and literacy.
 *  - Society & Leisure: public house, theatre, concert hall, fairs, newspapers, libraries, letters, parlour games, balls,
 *    and from 1905+ picture houses / dance halls. Clubs & societies with yearly dues and real effects (friendly society
 *    sick pay, temperance, mechanics' institute, Masonic lodge, gentlemen's club, trade union).
 *  - Moving town by the transport of the year (walking, horse, stagecoach, railway from 1830, steamship from 1820).
 *  - Historical events by year, place and class: cholera years, financial panics, railway mania, the railway arriving,
 *    strikes, the workhouse, smallpox vaccination, gas lighting, house fires.
 *  - Emigration by the passages of the year (sail / steamship, steerage / cabin, assisted passage to Australia and New
 *    Zealand, US quotas from 1924), courtship (chaperoned visits, the family's blessing by class, marriage settlement or
 *    dowry, elopement) and a family legacy: land, family business, shares and the family name pass to the heir you continue as.
 *  - World news 1800-1989 into the yearly log (data: history-news-data.js + timeline.js), filtered by your country.
 * Only in the historical era (state.era === "1800s"). Test: unsorted/dev/life_1800s_test.js */
(() => {
  "use strict";
  if (window.FL_1800) return;
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const P = (p) => Math.random() < p;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const cl = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
  const S = () => state;
  const old = () => { try { return state.era === "1800s"; } catch { return false; } };
  const year = () => state.birthYear + state.age;
  const cash = (modern) => (typeof eraCash === "function" ? eraCash(modern) : modern);
  const $ = (n) => (typeof usd === "function" ? usd(n) : "$" + n);
  const logp = (t) => { try { t && say(t); } catch {} };
  const stat = (k, d) => { const s = state.stats; s[k] = cl((s[k] ?? 50) + d); };
  const respect = (d) => { state.respect = cl((state.respect ?? 40) + d); };
  const refresh = () => { try { renderStats(); } catch {} };
  const parents = () => (state.parents || []).filter((p) => !p.dead);

  // ------------------------------------------------------------------ background
  const TRADES = {
    rich: [["aristocrat", "an old titled family with a country seat", "village"], ["landowner", "a landed family with tenant farms", "village"], ["merchant", "a merchant house trading overseas", "port"], ["millowner", "a family that owns a textile mill", "industrial"], ["banker", "a family of private bankers", "capital"]],
    middle: [["shopkeeper", "a family that keeps a shop on the high street", "town"], ["craftsman", "a family of skilled craftsmen with their own workshop", "town"], ["clerk", "a clerk's family who live on a steady salary", "capital"], ["teacher", "a schoolmaster's family", "town"], ["yeoman", "yeoman farmers who own their own fields", "village"]],
    poor: [["factory", "a family of mill hands", "industrial"], ["farmhand", "a family of farm laborers on someone else's land", "village"], ["miner", "a mining family", "industrial"], ["docker", "a family of dock laborers", "port"], ["servant", "a family in domestic service", "capital"], ["laborer", "a family of day laborers who take whatever work comes", "town"]],
  };
  const PLACES = {
    village: { n: "a village", lbl: "Village", disease: 0.25, theatre: false, city: false },
    town: { n: "a market town", lbl: "Market Town", disease: 0.6, theatre: true, city: false },
    industrial: { n: "an industrial town", lbl: "Industrial Town", disease: 1, theatre: true, city: false },
    port: { n: "a port city", lbl: "Port City", disease: 1, theatre: true, city: true },
    capital: { n: "the capital", lbl: "Capital City", disease: 0.9, theatre: true, city: true },
  };
  function C() {
    const s = S();
    if (s.c19 && s.c19.v) return s.c19;
    const cls = ["rich", "middle", "poor"].includes(s.famClass) ? s.famClass : "poor";
    const [trade, desc, home] = pick(TRADES[cls]);
    const place = P(0.7) ? home : pick(Object.keys(PLACES));
    const litP = cls === "rich" ? 0.97 : cls === "middle" ? 0.75 : 0.3;
    const parentsLit = [P(litP), P(litP)].filter(Boolean).length;
    let estate = null;
    if (cls === "rich") estate = ["aristocrat", "landowner"].includes(trade) ? { kind: "land", acres: R(300, 6000) } : { kind: "business", name: { merchant: "the family trading house", millowner: "the family mill", banker: "the family bank" }[trade], value: R(400000, 3000000) };
    else if (cls === "middle" && ["shopkeeper", "craftsman", "yeoman"].includes(trade)) estate = trade === "yeoman" ? { kind: "land", acres: R(40, 250) } : { kind: "business", name: trade === "shopkeeper" ? "the family shop" : "the family workshop", value: R(30000, 150000) };
    else if (cls === "poor" && P(0.4)) estate = { kind: "debt", amount: R(2000, 15000), to: pick(["the pawnbroker", "the landlord", "the company store", "a moneylender"]) };
    s.c19 = { v: 1, cls, trade, desc, place, parentsLit, estate, lit: (s.age || 0) > 12 ? (cls === "poor" ? R(5, 55) : R(60, 95)) : 0, school: null, clubs: [], done: {}, seen: {}, landRent: 0, famBiz: null, inherited: false };
    return s.c19;
  }
  function birthLog() {
    const c = C(), p = PLACES[c.place];
    const lines = [
      `I was born into ${c.desc}, in ${p.n}.`,
      c.parentsLit === 2 ? "Both my parents can read and write." : c.parentsLit === 1 ? "Only one of my parents can read." : "Neither of my parents can read or write.",
    ];
    if (c.estate && c.estate.kind === "land") lines.push(`The family holds ${c.estate.acres.toLocaleString()} acres of land.`);
    if (c.estate && c.estate.kind === "business") lines.push(`One day ${c.estate.name} may pass to me.`);
    if (c.estate && c.estate.kind === "debt") lines.push(`My family owes money to ${c.estate.to}.`);
    try {
      const first = log.firstElementChild, news = first && first.querySelector(".news");
      (news || first).insertAdjacentHTML(news ? "beforebegin" : "beforeend", lines.map((l) => `<p>${l}</p>`).join(""));
    } catch {}
  }
  const literate = () => C().lit >= 50;

  // ------------------------------------------------------------------ world news (1800-1989)
  const FILLED = new Set();
  function fillNews(force) {
    const W = (window.WORLD_EVENTS ||= {});
    if (force) for (const y of FILLED) delete W[y];
    const ctry = (() => { try { return state.country; } catch { return null; } })();
    const src = [...(window.FL_HISTORY_NEWS || []), ...((window.FL_TIMELINE && FL_TIMELINE.allEvents) || [])];
    const alias = { uk: "gb", en: "gb", england: "gb", sct: "gb" };
    const by = {};
    for (const e of src) {
      if (!e || !e.y || !e.t) continue;
      const cs = e.c === "*" ? ["*"] : [].concat(e.c || []);
      if (!(cs.includes("*") || (ctry && (cs.includes(ctry) || cs.includes(alias[ctry]))))) continue;
      (by[e.y] ||= []).push(e.t);
    }
    let n = 0;
    for (const y of Object.keys(by)) if (+y < 1990 && !(W[y] && W[y].length)) { W[y] = [...new Set(by[y])]; FILLED.add(y); n++; }
    return n;
  }

  // ------------------------------------------------------------------ schooling (5-13) and child labor
  const SCHOOLS = [
    { k: "none", n: "No schooling", d: "Stay home and help the family", cost: 0, lit: 0, sm: 0 },
    { k: "sunday", n: "Sunday school", d: "Free, run by the church. Letters and scripture on Sundays", cost: 0, lit: 6, sm: 0 },
    { k: "dame", n: "Dame school", d: "A neighbor teaches a few children in her kitchen", cost: 300, lit: 10, sm: 1 },
    { k: "parish", n: "Parish school", d: "The village or charity school", cost: 150, lit: 14, sm: 1, from: 1811 },
    { k: "academy", n: "Private academy", d: "Latin, mathematics and manners", cost: 8000, lit: 20, sm: 2, cls: ["rich", "middle"] },
    { k: "tutor", n: "Private tutor", d: "A governess or tutor at home", cost: 15000, lit: 22, sm: 3, cls: ["rich"] },
  ];
  const schoolsNow = () => SCHOOLS.filter((x) => (!x.from || year() >= x.from) && (!x.cls || x.cls.includes(C().cls)));
  function schoolCard(fromMenu) {
    const c = C();
    jCard({
      tag: "Childhood", iconSrc: "emoji/1f4da.png", title: "Schooling Decision", close: !!fromMenu,
      lead: `Your parents must decide about your schooling. ${c.cls === "poor" ? "Every penny counts, and a child can earn wages at the mill." : c.cls === "rich" ? "A family of your standing is expected to educate its children." : "Schooling costs money, but a trade needs letters and sums."}`,
      choices: schoolsNow().map((x) => [`${x.n}${x.cost ? ` (${$(cash(x.cost))} a year)` : ""}`, () => {
        c.school = x.k;
        logp(x.k === "none" ? "My parents kept me out of school." : `My parents sent me to ${x.n.toLowerCase()}.`);
        if (fromMenu) setTimeout(openHub, 60);
      }]),
    });
  }
  function childYear() {
    const s = S(), c = C();
    if (s.age < 5 || s.age > 13) return;
    if (!c.school && s.age >= 5) { (typeof queuePopup === "function" ? queuePopup : setTimeout)(() => schoolCard(false), 500); return; }
    const x = SCHOOLS.find((k) => k.k === c.school) || SCHOOLS[0];
    if (x.cost) {
      const fee = cash(x.cost);
      if (s.age >= 13 || c.cls !== "poor") { /* parents pay */ } else if (P(0.15)) { c.school = "sunday"; logp("My parents couldn't pay the school fees anymore. I went to Sunday school instead."); }
      void fee;
    }
    c.lit = cl(c.lit + x.lit + Math.round(((s.stats.Smarts || 50) - 50) / 12) + (c.parentsLit ? 2 : 0));
    if (x.sm) stat("Smarts", x.sm);
    // child labor: poor children without day school work from 8
    if (c.cls === "poor" && ["none", "sunday"].includes(c.school) && s.age >= 8) {
      const factoryLimit = year() >= 1833 && c.place === "industrial" && s.age < 9;
      if (!factoryLimit) {
        const w = cash(R(400, 900));
        s.money = (s.money || 0) + Math.round(w / 3);
        stat("Health", -R(1, 3)); stat("Happiness", -R(1, 3));
        const job = { industrial: "in the mill", village: "in the fields", port: "on the docks", capital: "as an errand child", town: "in a workshop" }[c.place];
        logp(`I worked ${job} to help my family. I kept ${$(Math.round(w / 3))} of my wages.`);
        if (P(c.place === "industrial" ? 0.05 : 0.02)) { stat("Health", -12); logp("I was hurt at work. The foreman docked my pay for the time I lost."); }
      }
    }
  }

  // ------------------------------------------------------------------ society & leisure
  const ACTS = [
    { k: "pub", n: "Public House", i: "1f37a", s: "A pint, a pipe and the local gossip", age: 16, cost: 20, lim: 3, run: () => { stat("Happiness", 4); stat("Health", -1); C().clubs.includes("temperance") ? (respect(-5), logp("I broke my temperance pledge at the public house. People talked.")) : (respect(C().cls === "rich" ? -2 : 1), logp("I spent an evening at the public house.")); } },
    { k: "church", n: "Church Social", i: "26ea", s: "Tea, hymns and the parish notices", age: 6, cost: 0, lim: 2, run: () => { stat("Happiness", 2); respect(2); logp("I went to the church social."); } },
    { k: "fair", n: "Fair or Festival", i: "1f3a0", s: "Stalls, music and games on the green", age: 6, cost: 10, lim: 1, run: () => { stat("Happiness", 6); respect(1); logp(pick(["I went to the harvest fair.", "I spent the day at the May fair.", "I watched the traveling showmen at the fair."])); } },
    { k: "games", n: "Parlour Games", i: "1f0cf", s: "Cards, draughts and charades", age: 6, cost: 0, lim: 2, run: () => { stat("Happiness", 3); logp("I spent the evening playing parlour games."); } },
    { k: "theatre", n: "Theatre", i: "1f3ad", s: "A melodrama, a farce or Shakespeare", age: 10, cost: 40, lim: 2, place: "theatre", run: () => { stat("Happiness", 6); if (C().cls !== "poor") respect(1); logp(pick(["I saw a melodrama at the theatre.", "I watched a Shakespeare play from the gallery.", "I laughed at a farce at the theatre."])); } },
    { k: "concert", n: "Concert Hall", i: "1f3bb", s: "An orchestra or a famous soloist", age: 12, cost: 60, lim: 1, place: "city", cls: ["middle", "rich"], run: () => { stat("Happiness", 5); stat("Smarts", 1); respect(1); logp("I attended a concert at the concert hall."); } },
    { k: "paper", n: "Read the Newspaper", i: "1f4f0", s: "The news of the day", age: 10, cost: () => (year() >= 1833 ? 2 : 12), lim: 3, lit: true, run: () => { stat("Smarts", 1); const W = (window.WORLD_EVENTS || {})[year()] || []; logp(W.length ? `I read in the newspaper: ${pick(W)}.` : "I read the newspaper."); } },
    { k: "library", n: "Library", i: "1f4da", s: () => (year() >= 1850 ? "The free public library" : "A subscription library"), age: 10, cost: () => (year() >= 1850 ? 0 : 50), lim: 2, lit: true, run: () => { stat("Smarts", 3); C().lit = cl(C().lit + 3); logp("I spent the day reading at the library."); } },
    { k: "letter", n: "Write a Letter", i: "1f48c", s: () => (year() >= 1840 ? "A penny stamp takes it anywhere" : "Postage is dear: the receiver pays by distance"), age: 8, cost: () => (year() >= 1840 ? 3 : 15), lim: 3, lit: true, run: () => {
      const p = parents()[0];
      stat("Happiness", 2);
      if (p && state.age >= 16) { p.rel = cl((p.rel ?? 60) + 5); logp(`I wrote a long letter to my ${p.role === "Mother" ? "mother" : "father"}.`); } else logp("I wrote a letter to an old friend.");
    } },
    { k: "ball", n: "Formal Dinner or Ball", i: "1f37d-fe0f", s: "The season: dancing, introductions and gossip", age: 16, cost: 500, lim: 1, cls: ["middle", "rich"], run: () => { stat("Happiness", 3); respect(4); logp(pick(["I attended a ball and was introduced to half the county.", "I dined with the best families in town.", "I hosted a formal dinner."])); } },
    { k: "picture", n: "Picture House", i: "1f3ac", s: "Moving pictures!", age: 6, cost: 5, lim: 3, from: 1905, place: "theatre", run: () => { stat("Happiness", 5); logp("I watched the moving pictures at the picture house."); } },
    { k: "dance", n: "Dance Hall", i: "1f483", s: "A band and a crowded floor", age: 15, cost: 15, lim: 2, from: 1915, place: "theatre", run: () => { stat("Happiness", 6); logp("I danced all night at the dance hall."); } },
  ];
  const val = (v) => (typeof v === "function" ? v() : v);
  function actOk(a) {
    const s = S(), c = C();
    if (s.age < a.age) return `Ages ${a.age}+`;
    if (a.from && year() < a.from) return null; // hidden
    if (a.cls && !a.cls.includes(c.cls) && (s.money || 0) < cash(20000)) return "Not for people of your standing";
    if (a.place === "theatre" && !PLACES[c.place].theatre) return "Not in a village";
    if (a.place === "city" && !PLACES[c.place].city) return "Only in a city";
    if (a.lit && !literate()) return "You can't read";
    const d = c.done[a.k];
    if (d && d.age === s.age && d.n >= a.lim) return "Done for this year";
    return "";
  }
  function doAct(a) {
    const s = S(), c = C(), why = actOk(a);
    if (why) return note(a.n, why + ".");
    const cost = cash(val(a.cost) || 0);
    if (cost && (s.money || 0) < cost) return note(a.n, `You can't afford it (${$(cost)}).`);
    if (cost) s.money -= cost;
    const d = (c.done[a.k] = c.done[a.k] && c.done[a.k].age === s.age ? c.done[a.k] : { age: s.age, n: 0 });
    d.n++;
    a.run();
    refresh();
    openSociety();
  }
  const note = (t, m) => { try { notice(t, m, null, true); } catch {} };

  // clubs & societies (yearly dues, effects in tick)
  const CLUBS = [
    { k: "friendly", n: "Friendly Society", i: "1f91d", s: "Weekly pennies; sick pay and a decent burial", dues: 150, age: 16, cls: ["poor", "middle"] },
    { k: "union", n: "Trade Union", i: "270a", s: "Stand together for wages and hours", dues: 60, age: 16, from: 1824, job: /Factory|Miner|Dock|Railway|Printer|Carpenter|Blacksmith|Tailor|Cobbler|Baker|Machine|Foreman|Stevedore|Brakeman|Engineer/ },
    { k: "temperance", n: "Temperance Society", i: "1f6b0", s: "Take the pledge against strong drink", dues: 10, age: 12, from: 1826 },
    { k: "institute", n: "Mechanics' Institute", i: "1f527", s: "Evening lectures in science and reading", dues: 100, age: 14, from: 1823 },
    { k: "lodge", n: "Masonic Lodge", i: "1f4d0", s: "Brotherhood, charity and useful friends", dues: 600, age: 21, cls: ["middle", "rich"] },
    { k: "gents", n: "Gentlemen's Club", i: "1f3a9", s: "Leather chairs, newspapers and the right people", dues: 3000, age: 21, cls: ["rich"] },
  ];
  function clubOk(k) {
    const s = S(), c = C();
    if (s.age < k.age) return `Ages ${k.age}+`;
    if (k.from && year() < k.from) return null;
    if (k.cls && !k.cls.includes(c.cls) && (s.respect ?? 40) < 70) return "They won't admit you";
    if (k.job && !(s.job && k.job.test(s.job.t))) return "Only for workers in a trade";
    if (k.k === "gents" && typeof PG === "function" && PG() === "f" && year() < 1890) return "Men only";
    return "";
  }
  function toggleClub(k) {
    const c = C(), s = S();
    if (c.clubs.includes(k.k)) { c.clubs = c.clubs.filter((x) => x !== k.k); logp(`I left the ${k.n.toLowerCase()}.`); return openClubs(); }
    const why = clubOk(k);
    if (why) return note(k.n, why + ".");
    const fee = cash(k.dues);
    if ((s.money || 0) < fee) return note(k.n, `The first year's dues are ${$(fee)}.`);
    s.money -= fee; c.clubs.push(k.k); c.joined = { ...(c.joined || {}), [k.k]: s.age };
    respect(k.k === "gents" ? 4 : k.k === "lodge" ? 3 : 1);
    logp(`I joined the ${k.n.toLowerCase()}.`);
    refresh(); openClubs();
  }
  function clubYear() {
    const s = S(), c = C();
    for (const k of CLUBS) {
      if (!c.clubs.includes(k.k)) continue;
      if (c.joined && c.joined[k.k] === s.age) continue;
      const fee = cash(k.dues);
      if ((s.money || 0) < fee) { c.clubs = c.clubs.filter((x) => x !== k.k); respect(-2); logp(`I couldn't pay my dues and was struck off the ${k.n.toLowerCase()}.`); continue; }
      s.money -= fee;
      if (k.k === "friendly" && (s.stats.Health || 50) < 35) { const pay = cash(R(800, 2000)); s.money += pay; logp(`The friendly society paid me ${$(pay)} in sick pay.`); }
      if (k.k === "temperance") { stat("Health", 1); respect(1); }
      if (k.k === "institute") { stat("Smarts", 2); c.lit = cl(c.lit + 4); }
      if (k.k === "lodge") { respect(2); if (s.job && P(0.08)) { s.job.perf = cl((s.job.perf || 50) + 8); logp("A brother from the lodge put in a good word for me at work."); } }
      if (k.k === "gents") respect(3);
      if (k.k === "union") respect(1);
    }
  }

  // ------------------------------------------------------------------ moving town
  function transports() {
    const y = year(), list = [{ k: "walk", n: "On foot", cost: 0, risk: 0.08 }];
    if (typeof hasHorse === "function" && hasHorse("ride")) list.push({ k: "horse", n: "On horseback", cost: 0, risk: 0.03 });
    if (y < 1890) list.push({ k: "coach", n: "By stagecoach", cost: 300, risk: 0.02 });
    if (y >= 1830) list.push({ k: "rail", n: y >= 1850 ? "By railway" : "By the new railway", cost: y >= 1850 ? 80 : 200, risk: 0.005 });
    if (y >= 1820) list.push({ k: "steam", n: "By steamship (coast)", cost: 200, risk: 0.01, ports: true });
    return list;
  }
  function moveTo(place) {
    const c = C(), s = S();
    const opts = transports().filter((t) => !t.ports || ["port", "capital"].includes(place) || ["port", "capital"].includes(c.place));
    jCard({
      tag: "Travel", iconSrc: "emoji/1f9f3.png", title: `Move to ${PLACES[place].n}`, close: true,
      lead: `How will you travel? ${s.job ? "You will have to leave your job." : ""}`,
      choices: opts.map((t) => [`${t.n}${t.cost ? ` (${$(cash(t.cost))})` : ""}`, () => {
        const cost = cash(t.cost);
        if ((s.money || 0) < cost) { note("Travel", "You can't afford the fare."); return; }
        s.money -= cost;
        if (P(t.risk)) { stat("Health", -R(5, 15)); logp(t.k === "walk" ? "I fell ill on the long walk." : "There was an accident on the road. I was bruised and shaken."); }
        if (s.job) { logp(`I left my job as ${s.job.t} to move.`); s.job = null; try { renderAvatar(); } catch {} }
        c.place = place; respect(-3);
        logp(`I moved to ${PLACES[place].n} ${t.n.toLowerCase()}.`);
        refresh();
      }]),
    });
  }

  // ------------------------------------------------------------------ historical events by year, place and class
  const CHOLERA = [1832, 1833, 1849, 1854, 1866];
  const PANICS = [1819, 1825, 1837, 1847, 1857, 1866, 1873, 1884, 1893];
  const EVENTS = [
    { k: "cholera", ok: (c, y) => CHOLERA.includes(y) && P(PLACES[c.place].disease), card: (c) => ({
      title: "Cholera in Town", icon: "1f912", lead: "Cholera has broken out. Carts take the dead away every morning and nobody knows how it spreads.",
      choices: [
        ["Flee to the countryside", () => { const f = cash(c.cls === "poor" ? 60 : 300); state.money -= f; stat("Happiness", -3); return `I fled the cholera to the countryside (${$(f)}).`; }],
        ["Drink only boiled water and stay", () => (P(0.85) ? "I boiled every drop of water and stayed healthy through the cholera." : (stat("Health", -25), "I caught cholera and barely survived."))],
        ["Carry on as usual", () => (P(0.6) ? "I carried on as usual and the cholera passed me by." : (stat("Health", -35), "I caught cholera. For days nobody thought I'd live."))],
      ] }) },
    { k: "panic", ok: (c, y) => PANICS.includes(y) && (state.job || (state.money || 0) > cash(20000)), card: (c) => {
      const j = state.job, savings = (state.money || 0) > cash(20000);
      return {
        title: "Financial Panic", icon: "1f4c9", lead: `${year()} has turned into a panic: banks are failing and businesses are closing.${j ? ` ${j.emp || "Your employer"} is cutting wages.` : ""}`,
        choices: [
          ...(j ? [["Accept the wage cut", () => { j.pay = Math.round(j.pay * 0.85); return "I accepted a 15% wage cut during the panic."; }],
            ["Refuse and risk dismissal", () => (P(0.5) ? (state.job = null, "I refused a wage cut and was dismissed.") : "I refused the wage cut and they kept me on anyway.")]] : []),
          ...(savings ? [["Withdraw all your savings", () => { stat("Happiness", -2); return "I stood in line for hours to withdraw my savings from the bank."; }],
            ["Trust the bank", () => (P(0.75) ? "I trusted my bank and it survived the panic." : (state.money = Math.round(state.money * 0.6), "My bank failed in the panic. I lost much of my savings."))]] : []),
        ],
      };
    } },
    { k: "railway", ok: (c, y) => y >= 1830 && y <= 1885 && !c.seen.railway && c.place !== "capital" && P(0.12), card: (c) => ({
      title: "The Railway Comes to Town", icon: "1f3d7-fe0f", lead: "Surveyors have marked a line through the parish. The railway is coming, and shares in the company are on offer.",
      choices: [
        ["Buy railway shares", () => { const v = cash(c.cls === "poor" ? 500 : c.cls === "middle" ? 5000 : 50000); if (state.money < v) return "I couldn't afford any shares."; state.money -= v; c.shares = (c.shares || 0) + v; return `I bought ${$(v)} in railway shares.`; }],
        ...(c.estate && c.estate.kind === "land" && c.inherited ? [["Sell them land for the line", () => { const v = cash(R(20000, 120000)); state.money += v; return `I sold land to the railway company for ${$(v)}.`; }]] : []),
        ["Sign the petition against it", () => { respect(c.cls === "rich" ? 2 : -1); return "I signed a petition against the railway."; }],
        ["Watch the navvies at work", () => { stat("Happiness", 2); return "I watched the navvies cut the line through the hills."; }],
      ] }) },
    { k: "strike", ok: (c, y) => y >= 1830 && state.job && /Factory|Miner|Dock|Railway|Machine|Stevedore|Brakeman|Printer/.test(state.job.t) && P(0.15), card: () => ({
      title: "Strike!", icon: "270a", lead: "The men are walking out over wages and hours. The masters say anyone who strikes will be replaced.",
      choices: [
        ["Join the strike", () => { const j = state.job; state.money -= Math.round(j.pay / 12); if (P(0.4)) { j.pay = Math.round(j.pay * 1.1); respect(2); return "I joined the strike and we won a raise."; } if (P(0.3)) { state.job = null; return "I joined the strike and was blacklisted."; } return "I joined the strike. We went back with nothing but our pride."; }],
        ["Cross the picket line", () => { respect(-6); stat("Happiness", -3); return "I crossed the picket line. My neighbors won't look at me."; }],
        ["Keep your head down at home", () => { state.money -= Math.round(state.job.pay / 24); return "I stayed home until the strike was over."; }],
      ] }) },
    { k: "workhouse", ok: (c, y) => y >= 1834 && state.age >= 16 && !state.job && (state.money || 0) <= 0 && P(0.6), card: () => ({
      title: "The Workhouse", icon: "1f3da-fe0f", lead: "You have no work and no money. The Guardians offer the workhouse: food and a bed, in exchange for your freedom and your dignity.",
      choices: [
        ["Enter the workhouse", () => { stat("Health", 3); stat("Happiness", -10); respect(-8); state.money = 0; return "I entered the workhouse. I picked oakum for my bread."; }],
        ["Beg in the streets", () => (P(0.7) ? (state.money += cash(R(50, 200)), stat("Health", -5), "I begged in the streets to stay out of the workhouse.") : (stat("Health", -10), "I begged and went hungry most days."))],
        ["Ask the parish for outdoor relief", () => (P(0.4) ? (state.money += cash(R(200, 600)), "The parish gave me a little outdoor relief.") : "The parish refused me outdoor relief.")],
      ] }) },
    { k: "vaccine", ok: (c, y) => y >= 1800 && state.age <= 12 && !c.seen.vaccine && P(0.25), card: () => ({
      title: "Smallpox Vaccination", icon: "1f489", lead: "A doctor is going house to house with Jenner's cowpox vaccine. Some neighbors say it will turn children into cows.",
      choices: [
        ["Get vaccinated", () => { C().vacc = true; return "I was vaccinated against smallpox."; }],
        ["My parents refuse", () => { C().vacc = false; return "My parents refused the smallpox vaccine."; }],
      ] }) },
    { k: "smallpox", ok: (c, y) => c.vacc === false && P(0.05), card: () => ({
      title: "Smallpox", icon: "1f912", lead: "Smallpox is in the street. You were never vaccinated.",
      choices: [["Stay in bed and pray", () => (P(0.7) ? (stat("Looks", -15), stat("Health", -20), "I survived smallpox, but it left scars.") : (stat("Health", -40), "Smallpox nearly killed me."))], ["Send for the doctor", () => { state.money -= cash(150); stat("Looks", -10); stat("Health", -15); return "The doctor saw me through smallpox."; }]] }) },
    { k: "gas", ok: (c, y) => y >= 1815 && y <= 1860 && !c.seen.gas && PLACES[c.place].theatre && P(0.15), card: () => ({
      title: "Gas Lighting", icon: "1f4a1", lead: "The gas company is laying pipes. The streets will be lit at night, and homes can be connected.",
      choices: [["Have gas laid on at home", () => { state.money -= cash(400); stat("Happiness", 3); return "I had gas lighting put in at home."; }], ["Stick with candles and oil lamps", () => "I kept to candles and oil lamps."], ["Walk the newly lit streets at night", () => { stat("Happiness", 2); return "I walked the gas-lit streets at night."; }]] }) },
    { k: "fire", ok: (c, y) => state.age >= 18 && P(0.03), card: () => ({
      title: "Fire!", icon: "1f525", lead: "A candle caught the curtains and the house is burning.",
      choices: [["Save the family Bible and get out", () => { stat("Health", -5); state.money = Math.round(state.money * 0.85); return "Our house caught fire. We got out with the Bible and little else."; }], ["Fight the fire with buckets", () => (P(0.5) ? "We put out the fire with buckets from the pump." : (stat("Health", -15), "I was burned fighting the fire."))], ["Run for the fire brigade", () => (year() >= 1830 && P(0.6) ? "The fire brigade saved most of the house." : (state.money = Math.round(state.money * 0.8), "The brigade came too late. We lost a great deal."))]] }) },
    { k: "temperance", ok: (c, y) => y >= 1826 && state.age >= 14 && !c.clubs.includes("temperance") && P(0.08), card: () => ({
      title: "The Temperance Preacher", icon: "1f6b0", lead: "A preacher on the green begs the crowd to take the pledge and give up strong drink forever.",
      choices: [["Take the pledge", () => { C().clubs.push("temperance"); (C().joined ||= {}).temperance = state.age; respect(2); return "I took the temperance pledge."; }], ["Heckle him", () => { respect(-1); stat("Happiness", 2); return "I heckled the temperance preacher."; }], ["Walk on by", () => "I walked past the temperance preacher."]] }) },
  ];
  function yearEvent() {
    const c = C(), y = year();
    const pool = EVENTS.filter((e) => { if (c.seen[e.k] === state.age) return false; try { return e.ok(c, y); } catch { return false; } });
    if (!pool.length || !P(0.45)) return;
    const e = pick(pool);
    const go = () => {
      if (state.dead || state.prison) return;
      c.seen[e.k] = state.age;
      const d = e.card(c);
      if (!d.choices.length) return;
      jCard({ tag: "Life in " + y, iconSrc: `emoji/${d.icon}.png`, title: d.title, lead: d.lead, choices: d.choices.map(([l, f]) => [l, () => { const m = f(); logp(m); refresh(); }]) });
    };
    typeof queuePopup === "function" ? queuePopup(go) : setTimeout(go, 600);
  }

  // ------------------------------------------------------------------ family estate & yearly income
  function estateYear() {
    const s = S(), c = C();
    if (!c.inherited && s.age >= 18 && c.estate && !parents().length) {
      c.inherited = true;
      const e = c.estate;
      const go = () => estateCard(e);
      typeof queuePopup === "function" ? queuePopup(go) : setTimeout(go, 700);
    }
    if (c.landRent > 0) {
      const slump = year() >= 1873 && year() <= 1896 ? 0.7 : 1; // the long agricultural depression
      const r = Math.round(c.landRent * slump * (0.8 + Math.random() * 0.4));
      s.money += r; logp(`My tenants paid ${$(r)} in rent${slump < 1 ? ", less than before: grain prices have collapsed" : ""}.`);
    }
    if (c.famBiz) {
      const b = c.famBiz, panic = PANICS.includes(year());
      const r = Math.round(b.value * (panic ? -0.06 : 0.02 + Math.random() * 0.08) * (b.care ? 1.2 : 1));
      b.value = Math.max(0, Math.round(b.value * (panic ? 0.9 : 1.02)));
      s.money += r; b.care = false;
      logp(r >= 0 ? `${cap(b.name)} made ${$(r)} this year.` : `${cap(b.name)} lost ${$(-r)} in the panic.`);
    }
    if (c.shares) {
      const crash = year() >= 1845 && year() <= 1847 && P(0.4);
      if (crash) { c.shares = Math.round(c.shares * 0.4); logp("The railway mania collapsed. My shares are worth less than half."); }
      else { const d = Math.round(c.shares * 0.05); s.money += d; logp(`My railway shares paid a ${$(d)} dividend.`); }
    }
  }
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  function estateCard(e) {
    const s = S(), c = C();
    if (e.kind === "land") {
      const value = cash(e.acres * 900), rent = cash(e.acres * 30);
      return jCard({ tag: "Inheritance", iconSrc: "emoji/1f3e1.png", title: "The Family Estate", lead: `With your parents gone, the family's ${e.acres.toLocaleString()} acres are yours.`, rows: [["Value if sold", $(value)], ["Rent from tenants", `${$(rent)} a year`]], choices: [
        ["Keep the land and the tenants", () => { c.landRent = rent; respect(5); logp(`I inherited ${e.acres.toLocaleString()} acres and kept them.`); refresh(); }],
        ["Sell the land", () => { s.money += value; logp(`I sold the family land for ${$(value)}.`); refresh(); }],
      ] });
    }
    if (e.kind === "business") {
      const value = cash(e.value);
      return jCard({ tag: "Inheritance", iconSrc: "emoji/1f3ea.png", title: "The Family Business", lead: `${cap(e.name)} is yours now.`, rows: [["Value", $(value)]], choices: [
        ["Run it yourself", () => { c.famBiz = { name: e.name, value }; respect(3); logp(`I took over ${e.name}.`); refresh(); }],
        ["Sell it", () => { s.money += Math.round(value * 0.85); logp(`I sold ${e.name} for ${$(Math.round(value * 0.85))}.`); refresh(); }],
      ] });
    }
    if (e.kind === "debt") {
      const amt = cash(e.amount);
      return jCard({ tag: "Inheritance", iconSrc: "emoji/1f4dc.png", title: "Family Debts", lead: `Your parents left debts of ${$(amt)} to ${e.to}, and they want it from you.`, choices: [
        ["Pay it off", () => { s.money -= amt; respect(3); logp(`I paid my parents' debt of ${$(amt)}.`); refresh(); }],
        ["Refuse: it isn't your debt", () => { respect(-4); if (P(0.3)) { s.money -= Math.round(amt * 0.5); logp("I refused to pay my parents' debts, and the court took half anyway."); } else logp("I refused to pay my parents' debts."); refresh(); }],
      ] });
    }
  }

  // ------------------------------------------------------------------ emigration (era passages)
  const DEST = [
    { c: "us", n: "America", from: 1800, why: "Land, wages and no lords", quota: 1924 },
    { c: "ca", n: "Canada", from: 1800, why: "Timber, farms and the British flag" },
    { c: "au", n: "Australia", from: 1800, why: () => (year() >= 1851 && year() <= 1860 ? "Gold has been found!" : "Free land and assisted passage"), assisted: 1831 },
    { c: "nz", n: "New Zealand", from: 1840, why: "A new colony wants settlers", assisted: 1853 },
    { c: "ar", n: "Argentina", from: 1850, why: "The pampas need farmers" },
    { c: "br", n: "Brazil", from: 1820, why: "Coffee plantations want workers" },
    { c: "za", n: "South Africa", from: 1820, why: () => (year() >= 1886 ? "Gold on the Witwatersrand" : "Diamonds and farms") },
  ];
  function emigrateOptions() {
    const have = window.COUNTRIES || {};
    return DEST.filter((d) => year() >= d.from && have[d.c] && d.c !== state.country);
  }
  function emigrateCard(d) {
    const s = S(), c = C(), y = year();
    const steam = y >= 1860;
    const far = ["au", "nz"].includes(d.c);
    const steer = cash(far ? (steam ? 900 : 1600) : steam ? 350 : 600);
    const cabin = steer * 5;
    const opts = [
      [`Steerage (${$(steer)})`, () => sail(d, steer, steam ? 0.04 : 0.12, steam)],
      [`A cabin (${$(cabin)})`, () => sail(d, cabin, 0.02, steam)],
    ];
    if (d.assisted && y >= d.assisted && c.cls !== "rich") opts.unshift(["Apply for assisted passage (free)", () => (P(0.55 + ((s.stats.Health || 50) - 50) / 200) ? sail(d, 0, steam ? 0.05 : 0.14, steam, true) : (logp(`My application for assisted passage to ${d.n} was turned down.`), note("Assisted passage", "The emigration agent turned you down. They want young, healthy laborers.")))]);
    jCard({
      tag: "Emigration", iconSrc: "emoji/1f6f3-fe0f.png", title: `Emigrate to ${d.n}`, close: true,
      lead: `${val(d.why)}. ${steam ? "A steamship makes the crossing in about two weeks." : far ? "The voyage under sail takes three to four months." : "The crossing under sail takes six to ten weeks."}${d.quota && y >= d.quota ? " Entry is now limited by quotas." : ""}`,
      choices: opts,
    });
  }
  function sail(d, cost, risk, steam, assisted) {
    const s = S(), c = C();
    if ((s.money || 0) < cost) return note("Emigration", "You can't afford the passage.");
    if (d.quota && year() >= d.quota && !P(0.35)) { s.money -= Math.round(cost * 0.1); logp(`I was refused entry to ${d.n} under the new quotas.`); return note("Refused", `${d.n}'s quota for your country is full this year.`); }
    s.money -= cost;
    if (P(risk)) { stat("Health", -R(15, 30)); logp(steam ? "I fell ill in the crowded steerage." : "Ship fever swept through steerage on the voyage. I barely survived."); }
    try { if (typeof leaveCountry === "function") leaveCountry(typeof keepHousehold === "function" ? keepHousehold : undefined); } catch {}
    const from = s.country;
    s.country = d.c;
    const cities = (window.CITIES && CITIES[d.c]) || [(window.COUNTRIES[d.c] || [])[1] || d.n];
    s.city = cities[0];
    s.immigration = { method: assisted ? "assisted" : "legal", from, to: d.c, at: s.age };
    try { const f = document.querySelector(".phone > .profile .pflag"); if (f) { f.src = `flags/${d.c}.png`; f.alt = COUNTRIES[d.c][0]; } } catch {}
    if (s.job) { logp(`I gave up my job as ${s.job.t} to emigrate.`); s.job = null; try { renderAvatar(); } catch {} }
    c.place = "port"; c.emigrant = { from, at: s.age }; respect(-5);
    logp(`I emigrated to ${s.city}, ${d.n}${assisted ? " on an assisted passage" : ""}.`);
    try { fillNews(true); } catch {}
    refresh();
  }

  // ------------------------------------------------------------------ courtship: family blessing, chaperones, settlement
  const CLS_RANK = { poor: 0, middle: 1, rich: 2 };
  function loverCls(l) {
    if (l.c19cls) return l.c19cls;
    const m = +l.money || 0;
    return (l.c19cls = m > cash(200000) ? "rich" : m > cash(20000) ? "middle" : "poor");
  }
  const courting = () => (state.lovers || []).filter((l) => !l.married && !l.dead && !l.ex);
  function courtCard() {
    const list = courting();
    if (!list.length) return note("Courtship", "You aren't courting anyone. Try Love → Go Courting.");
    const l = list.find((x) => x.main) || list[0], c = C();
    const gap = CLS_RANK[c.cls] - CLS_RANK[loverCls(l)];
    const cc = (l.c19 ||= {});
    const ch = [];
    if (!cc.chap || cc.chap !== state.age) ch.push(["A chaperoned visit", () => { cc.chap = state.age; l.rel = cl((l.rel ?? 50) + R(4, 9)); respect(1); logp(`I called on ${l.first} with a chaperone in the parlour.`); }]);
    if (!cc.blessing) ch.push(["Ask the family's blessing", () => {
      const odds = 0.6 + (l.rel - 50) / 150 + ((state.respect ?? 40) - 40) / 200 - Math.max(0, -gap) * 0.25 - Math.max(0, gap) * 0.1;
      if (P(Math.max(0.05, Math.min(0.95, odds)))) { cc.blessing = true; l.rel = cl(l.rel + 6); logp(`${l.first}'s family gave us their blessing.`); note("Blessing", `${l.first}'s family approve of the match.`); }
      else { cc.refused = (cc.refused || 0) + 1; l.rel = cl(l.rel - 4); logp(`${l.first}'s family refused to bless the match${gap < 0 ? ": they think I'm beneath them" : gap > 0 ? ": my own family thinks it beneath us" : ""}.`); note("No blessing", gap < 0 ? `${l.first}'s family say you are not of their station.` : "The family want you to wait."); }
    }]);
    if (cc.blessing && !cc.settled && c.cls !== "poor") ch.push(["Negotiate a marriage settlement", () => {
      const dowry = cash(R(c.cls === "rich" ? 20000 : 2000, c.cls === "rich" ? 200000 : 15000));
      if (gap > 0) { state.money -= Math.round(dowry / 2); logp(`I settled ${$(Math.round(dowry / 2))} on ${l.first} in the marriage settlement.`); }
      else { state.money += dowry; logp(`${l.first}'s family settled a dowry of ${$(dowry)} on our marriage.`); }
      cc.settled = true; refresh();
    }]);
    ch.push(["Elope without permission", () => { l.rel = cl(l.rel + 8); respect(-8); cc.blessing = true; cc.eloped = true; logp(`${l.first} and I eloped.`); note("Elopement", "You ran off together. Tongues are wagging all over town, but nobody can stop the wedding now."); }]);
    jCard({
      tag: "Courtship", iconSrc: "love/date.png", title: `Courting ${l.first}`, close: true,
      lead: `${l.first} ${l.last}${gap < 0 ? " comes from a better family than yours" : gap > 0 ? " comes from a humbler family than yours" : " is of your own station"}. ${cc.blessing ? "You have the family's blessing." : "The families have not agreed to the match."}`,
      bars: [["Relationship", l.rel ?? 50]],
      choices: ch,
    });
  }

  // ------------------------------------------------------------------ legacy: estate and family name pass to your heir
  const LEG = "fl_c19_legacy";
  function saveLegacy() {
    try {
      const c = state.c19;
      if (!c || !old()) return;
      const data = { at: Date.now(), last: (document.getElementById("pname") || {}).textContent, landRent: c.landRent || 0, acres: c.estate && c.estate.kind === "land" && c.inherited && c.landRent ? c.estate.acres : 0, famBiz: c.famBiz || null, shares: c.shares || 0, respect: state.respect ?? 40, cls: c.cls, place: c.place, country: state.country };
      localStorage.setItem(LEG, JSON.stringify(data));
    } catch {}
  }
  function takeLegacy() {
    try {
      const raw = localStorage.getItem(LEG);
      if (!raw) return false;
      const L = JSON.parse(raw);
      localStorage.removeItem(LEG);
      if (Date.now() - L.at > 6 * 3600e3) return false;
      const heir = typeof PICK !== "undefined" && PICK && PICK.intro && /family story/.test(String(PICK.intro)) && (PICK.money > 0 || /inherited/i.test(String(PICK.intro)));
      if (!heir) return false;
      const c = C();
      c.cls = L.cls === "rich" || L.landRent || (L.famBiz && L.famBiz.value > cash(300000)) ? "rich" : L.cls;
      c.place = L.country === state.country ? L.place : c.place;
      const lines = [];
      if (L.acres) { c.estate = { kind: "land", acres: L.acres }; c.inherited = true; c.landRent = L.landRent; lines.push(`The family's ${L.acres.toLocaleString()} acres and their tenants passed to me.`); }
      if (L.famBiz) { c.famBiz = L.famBiz; c.estate = c.estate || { kind: "business", name: L.famBiz.name, value: L.famBiz.value }; c.inherited = true; lines.push(`I inherited ${L.famBiz.name}.`); }
      if (L.shares) { c.shares = L.shares; lines.push(`I inherited ${$(L.shares)} in railway shares.`); }
      const rep = Math.round(((L.respect ?? 40) - 40) / 3);
      if (rep) { respect(rep); lines.push(rep > 0 ? "People still speak well of my family's name." : "My family's name carries a bad reputation in town."); }
      c.legacy = (c.legacy || 0) + 1;
      lines.forEach(logp);
      return true;
    } catch { return false; }
  }
  function hookDeath() {
    if (typeof die !== "function" || die.__c19) return;
    const orig = die;
    const w = function () { try { saveLegacy(); } catch {} return orig.apply(this, arguments); };
    w.__c19 = true;
    window.die = w;
  }

  // ------------------------------------------------------------------ screens
  const row = (k, ico, b, sub, dis) => `<div class="row${dis ? " dis" : ""}" data-c19="${k}"><img src="emoji/${ico}.png"><div class="t"><b>${b}</b><span>${sub}</span></div>${dis ? "" : (typeof DOTS !== "undefined" ? DOTS : "")}</div>`;
  function screenOpen(title, html, back, bind) {
    sTitle.textContent = title; sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&lt;"; sBack.onclick = back;
    sList.innerHTML = html; sList.scrollTop = 0;
    sList.querySelectorAll("[data-c19]").forEach((el) => (el.onclick = () => { if (!el.classList.contains("dis")) { try { play("choice"); } catch {} bind(el.dataset.c19); } }));
    screen.classList.add("open");
  }
  function openHub() {
    const c = C(), s = S(), e = c.estate;
    const est = !e ? "None" : e.kind === "land" ? `${e.acres.toLocaleString()} acres${c.inherited ? (c.landRent ? ", tenanted" : ", sold") : " (your parents')"}` : e.kind === "business" ? (c.famBiz ? `${cap(e.name)}, ${$(c.famBiz.value)}` : cap(e.name) + (c.inherited ? " (sold)" : " (your parents')")) : `Debt of ${$(cash(e.amount))}${c.inherited ? " (settled)" : ""}`;
    const clubs = c.clubs.map((k) => (CLUBS.find((x) => x.k === k) || {}).n).filter(Boolean).join(", ") || "None";
    let h = '<div class="sec">Your Station</div>';
    h += row("i", "1f3e0", { rich: "Upper class", middle: "Middle class", poor: "Working class" }[c.cls], c.desc, true);
    h += row("i", "1f3d8-fe0f", "Home", PLACES[c.place].lbl, true);
    h += row("i", "1f4d6", "Literacy", literate() ? (c.lit >= 85 ? "Well read" : "Can read and write") : c.lit > 20 ? "Can sign your name" : "Can't read", true);
    h += row("i", "1f3a9", "Respect", `${Math.round(s.respect ?? 40)}/100`, true);
    h += row("i", "1f3db-fe0f", "Family estate", est, true);
    h += row("i", "1f91d", "Clubs & societies", clubs, true);
    h += '<div class="sec">Things to Do</div>';
    if (s.age >= 5 && s.age <= 13) h += row("school", "1f4da", "Schooling", SCHOOLS.find((x) => x.k === c.school) ? SCHOOLS.find((x) => x.k === c.school).n : "Not decided");
    h += row("society", "1f3ad", "Society & Leisure", "Pubs, theatre, fairs, letters, balls");
    h += row("clubs", "1f91d", "Clubs & Societies", "Join or leave");
    if (s.age >= 16) h += row("move", "1f9f3", "Move Elsewhere", `Travel by ${transports().map((t) => t.k === "rail" ? "rail" : t.k === "coach" ? "coach" : t.k === "steam" ? "steamer" : t.k === "horse" ? "horse" : "foot").join(", ")}`);
    if (s.age >= 16 && emigrateOptions().length) h += row("emig", "1f6f3-fe0f", "Emigrate", year() >= 1860 ? "Steamship passage to a new country" : "Passage under sail to a new country");
    if (s.age >= 16 && courting().length) h += row("court", "1f48c", "Courtship", "Blessings, chaperones, settlements");
    if (c.famBiz) h += row("biz", "1f3ea", cap(c.famBiz.name), c.famBiz.care === true ? "You've been minding it this year" : "Look after the family business");
    screenOpen("STATION IN LIFE", h, () => openActivities(), (k) => {
      if (k === "school") return schoolCard(true);
      if (k === "society") return openSociety();
      if (k === "clubs") return openClubs();
      if (k === "move") return openMove();
      if (k === "emig") return openEmigrate();
      if (k === "court") return courtCard();
      if (k === "biz") { c.famBiz.care = true; stat("Happiness", -1); logp(`I spent long hours minding ${c.famBiz.name}.`); return openHub(); }
    });
  }
  function openSociety() {
    const h = ACTS.map((a) => { const why = actOk(a); if (why === null) return ""; const cost = cash(val(a.cost) || 0); return row(a.k, a.i, a.n, why || `${val(a.s)}${cost ? ` · ${$(cost)}` : ""}`, !!why); }).join("");
    screenOpen("SOCIETY", h, openHub, (k) => doAct(ACTS.find((a) => a.k === k)));
  }
  function openClubs() {
    const c = C();
    const h = CLUBS.map((k) => { const why = clubOk(k); if (why === null) return ""; const inn = c.clubs.includes(k.k); return row(k.k, k.i, k.n + (inn ? " ✓" : ""), inn ? `Member · ${$(cash(k.dues))} a year · tap to leave` : why || `${k.s} · ${$(cash(k.dues))} a year`, !inn && !!why); }).join("");
    screenOpen("CLUBS & SOCIETIES", h, openHub, (k) => toggleClub(CLUBS.find((x) => x.k === k)));
  }
  function openMove() {
    const c = C();
    const h = Object.keys(PLACES).map((k) => row(k, { village: "1f3e1", town: "1f3ea", industrial: "1f3d7-fe0f", port: "2693", capital: "1f3db-fe0f" }[k], PLACES[k].lbl, k === c.place ? "You live here" : { village: "Quiet, healthy, few opportunities", town: "Markets, shops and a theatre", industrial: "Mills and mines: work, smoke and disease", port: "Ships, trade and sailors from everywhere", capital: "Fortunes are made and lost here" }[k], k === c.place)).join("");
    screenOpen("MOVE ELSEWHERE", h, openHub, (k) => moveTo(k));
  }
  function openEmigrate() {
    const h = emigrateOptions().map((d) => row(d.c, "1f6f3-fe0f", d.n, val(d.why))).join("");
    screenOpen("EMIGRATE", h, openHub, (k) => emigrateCard(DEST.find((d) => d.c === k)));
  }
  function hookActivities() {
    if (typeof openActivities !== "function" || openActivities.__c19) return;
    const orig = openActivities;
    const w = function () {
      const out = orig.apply(this, arguments);
      try {
        if (!old() || state.dead) return out;
        const sec = [...sList.querySelectorAll(".sec")].find((x) => /1800s Activities/.test(x.textContent));
        const html = row("hub", "1f3a9", "Station in Life", "Class, schooling, society, clubs, moving, estate") + row("society", "1f3ad", "Society & Leisure", "Pubs, theatre, fairs, letters, balls");
        if (sec) sec.insertAdjacentHTML("afterend", html); else sList.insertAdjacentHTML("afterbegin", '<div class="sec">1800s Life</div>' + html);
        sList.querySelectorAll('[data-c19="hub"],[data-c19="society"]').forEach((el) => (el.onclick = () => { try { play("choice"); } catch {} el.dataset.c19 === "hub" ? openHub() : openSociety(); }));
      } catch (e) { console.warn("[1800s life] activities", e); }
      return out;
    };
    w.__c19 = true;
    window.openActivities = w;
  }

  // ------------------------------------------------------------------ boot
  function tick() {
    if (!old() || state.dead) return;
    C();
    if (state.prison) return;
    childYear(); clubYear(); estateYear(); yearEvent();
  }
  function boot() {
    const b = document.getElementById("ageBtn");
    if (!b || typeof jCard !== "function" || typeof state === "undefined") return setTimeout(boot, 200);
    hookActivities();
    fillNews();
    hookDeath();
    if (old()) {
      const fresh = !state.c19;
      C();
      const inherited = fresh && takeLegacy();
      if (fresh && !inherited && (state.age || 0) <= 1) birthLog();
    }
    if (!b.__c19) { b.__c19 = true; b.addEventListener("click", () => setTimeout(() => { try { tick(); } catch (e) { console.warn("[1800s life]", e); } }, 0)); }
  }
  boot();
  window.FL_1800 = { DEST, emigrateOptions, emigrateCard, sail, courtCard, loverCls, saveLegacy, takeLegacy, C, PLACES, SCHOOLS, ACTS, CLUBS, EVENTS, CHOLERA, PANICS, fillNews, tick, actOk, doAct, clubOk, toggleClub, transports, moveTo, estateCard, estateYear, literate, openHub, openSociety, schoolCard, childYear };
})();
