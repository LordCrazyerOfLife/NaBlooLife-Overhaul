/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [mod] Combat Sports (combat-sports.js). Kickboxing, Muay Thai, pro wrestling, amateur wrestling, judo,
 * karate, taekwondo, BJJ, sambo and fencing: a full fighting career plus the industry around it.
 * Boxing lives inside Combat Sports as the playable Boxing career (FL_BOXING) and opens from the sport picker.
 * The old Fighter/MMA career row is removed; Combat Sports is the only fighting row in Special Careers.
 *
 * Career: pick a sport, join a gym, train (sessions per year, coach and gym quality), rank up, sign with a
 * promotion, fight on cards with rounds and judges, win belts, get sponsors, chase media, retire and open a gym,
 * a promotion, a management company or a media career.
 * World: NPC fighters have their own careers, records, ratings and retirements; rankings and champions move every year.
 * Era: every sport, promotion, venue and medium has a start year (1800s bare-knuckle world to 2026 streaming).
 * State: state.combat (JSON only). Never blocks Age up. Cards go through jCard; only important news uses notice.
 * Texts in English (i18n lo hace freebuff).
 * API: FL_COMBAT.open(), .start(), .state(), .tick(), .fight(), .api {...} */

(() => {
  "use strict";
  if (window.FL_COMBAT) return;
  const DATA = window.FL_COMBAT_DATA;
  if (!DATA) {
    console.warn("[combat] combat-data.js is missing");
    return;
  }
  const { SPORTS, MEDIA, VENUES, GYMS, BRANDS, POST, MANAGERS, MERCH, MERCH_TIERS, PPV, FIRST, FIRST_F, LAST, NICK } = DATA;

  // ------------------------------------------------------------------ helpers
  const rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const ch = (p) => rnd() < p;
  const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) / 0.58;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const money = (n) => (typeof usd === "function" ? usd(Math.round(n)) : "$" + Math.round(n).toLocaleString("en-US"));
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const snd = (n) => { try { typeof play === "function" && play(n); } catch {} };
  const warn = (w, e) => { try { console.warn("[combat] " + w, e); } catch {} };
  const sayIt = (s) => { try { typeof say === "function" && say(s); } catch {} };
  const render = () => { try { renderStats(); } catch {} };
  const addMoney = (v) => { state.money = ((Number(state.money) || 0) + v); render(); };
  const ord = (v) => v + (v % 100 >= 11 && v % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][v % 10] || "th");
  const note = (t, x, cb) => notice(t, x, cb || null, true);
  const skipOn = () => { try { return localStorage.getItem("fl_qol_skip") === "1"; } catch { return false; } };
  const plainTxt = (s) => String(s || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const ICON = "emoji/1f94a.png";
  const card = (o) => {
    try {
      if (o && o.skippable && typeof o.ok === "function" && !o.choices && skipOn()) { sayIt(String(o.title) + ": " + plainTxt(o.skipText || o.lead)); return o.ok(); }
      jCard({ tag: "Combat Sports", iconSrc: ICON, ...o });
    } catch (e) { warn("card", e); }
  };
  const year = () => { try { return state.birthYear + state.age; } catch { return 2026; } };
  const idx = (y) => (typeof window.FL_SPORT_IDX === "function" ? window.FL_SPORT_IDX(y) : 1);
  /* Fight money: the pro-sport index flattens the small purses of the 1800s and 1900s too much
   * ($7 for a 1975 main event), so combat money has a floor and never drops below a third. */
  const eraF = (y) => cl(0.35 + idx(y) * 0.85, 0.35, 1.6);
  const media = (y = year()) => { let m = MEDIA[0]; for (const x of MEDIA) if (y >= x[0]) m = x; return m; };
  const venue = (y = year()) => { let v = VENUES[0]; for (const x of VENUES) if (y >= x[0]) v = x; return v; };
  const firstAvail = (list, y) => list.filter((p) => (p.since || 0) <= y);
  const pgender = () => {
    try { const g = typeof PG === "function" ? PG() : state.gender; return g === "f" ? "f" : "m"; } catch { return "m"; }
  };
  const familyName = () => {
    try { return String(typeof SURNAME !== "undefined" && SURNAME ? SURNAME : "").trim(); } catch { return ""; }
  };
  /* Men's or women's divisions for a sport. */
  const divList = (sport, g) => {
    const s = SPORTS[sport] || {};
    if (g === "f" && Array.isArray(s.wdiv) && s.wdiv.length) return s.wdiv;
    return s.div && s.div.length ? s.div : ["Open"];
  };
  const isWomenDiv = (div) => /^Women's/i.test(String(div || ""));

  // ------------------------------------------------------------------ state
  const N = () => { if (!state.combat || typeof state.combat !== "object") state.combat = {}; return state.combat; };
  const on = () => !!(state.combat && state.combat.active && !state.combat.retired);
  const S = (n) => SPORTS[n.sport] || SPORTS.kickboxing;

  const ATTR = [
    ["cond", "Conditioning", "emoji/1f3c3.png"],
    ["str", "Strength", "emoji/1f4aa.png"],
    ["agi", "Agility", "emoji/1f938.png"],
    ["tech", "Technique", "emoji/1f94b.png"],
    ["def", "Defense", "emoji/1f6e1-fe0f.png"],
    ["stam", "Stamina", "emoji/1f525.png"],
    ["comp", "Composure", "emoji/1f9e0.png"],
    ["disc", "Discipline", "emoji/1f4dd.png"],
    ["exp", "Experience", "emoji/2b50.png"],
  ];
  const ATTR_NAME = Object.fromEntries(ATTR.map(([k, n]) => [k, n]));

  function defaults(n) {
    n.attrs = n.attrs || { cond: 28, str: 28, agi: 28, tech: 28, def: 26, stam: 30, comp: 30, disc: 35, exp: 0 };
    for (const k of Object.keys(n.attrs)) n.attrs[k] = cl(Number(n.attrs[k]) || 0);
    n.rec = n.rec || { w: 0, l: 0, d: 0, nc: 0, ko: 0, sub: 0, pts: 0 };
    for (const k of Object.keys(n.rec)) n.rec[k] = Number(n.rec[k]) || 0;
    n.titles = n.titles || [];
    n.reigns = n.reigns || [];
    n.history = n.history || [];
    n.sponsors = n.sponsors || [];
    n.rivals = n.rivals || [];
    n.offers = n.offers || [];
    n.earn = Number(n.earn) || 0;
    n.rep = cl(Number(n.rep) || 5);
    n.pop = cl(Number(n.pop) || 3);
    n.fat = cl(Number(n.fat) || 0);
    n.health = cl(Number(n.health) || 100);
    n.sess = n.sess == null ? 3 : Number(n.sess) || 0;
    n.gym = n.gym || "local";
    n.coachQ = Number(n.coachQ) || 1;
    n.gender = n.gender === "f" || n.gender === "m" ? n.gender : pgender();
    n.div = n.div || divList(n.sport, n.gender)[0];
    n.world = n.world || {};
    n.biz = n.biz || { gym: 0, promo: 0 };
    n.legacy = n.legacy || [];
    n.lastAge = n.lastAge == null ? 0 : n.lastAge;
    n.manager = n.manager || null;
    n.mgrPool = n.mgrPool || [];
    n.merch = n.merch || { level: 0, item: null, sold: 0, earn: 0 };
    n.ppvEarn = Number(n.ppvEarn) || 0;
    n.ppvBuys = Number(n.ppvBuys) || 0;
    n.dynasty = n.dynasty || null;
    n.gen = Number(n.gen) || 1;
    n.stable = n.stable || [];
    return n;
  }

  // ------------------------------------------------------------------ ratings
  function overall(n) {
    const s = S(n), w = s.w || { tech: 0.3, str: 0.2, agi: 0.2, def: 0.15, cond: 0.15 };
    let sum = 0, tot = 0;
    for (const k of Object.keys(w)) { sum += (n.attrs[k] || 0) * w[k]; tot += w[k]; }
    const base = tot ? sum / tot : 30;
    return cl(base + (n.attrs.exp || 0) * 0.12);
  }
  function shape(n) {
    const f = 1 - n.fat / 260 - Math.max(0, 70 - n.health) / 200;
    return cl(f, 0.55, 1.05);
  }
  function fightRating(n, big) {
    return overall(n) * shape(n) + (big ? (n.attrs.comp - 50) * 0.12 : 0);
  }
  function recTxt(r) { return `${r.w}-${r.l}${r.d ? "-" + r.d : ""}${r.nc ? ` (${r.nc} NC)` : ""}`; }
  function wins(r) { return r.w + r.l + r.d; }
  function streak(n, k = 5) { let c = 0; for (let i = n.history.length - 1; i >= 0; i--) { const h = n.history[i]; if (h.kind === "fight") { if (h.won) c++; else break; } if (c >= k) break; } return c; }

  // ------------------------------------------------------------------ world (NPCs)
  function roster(sport, div) {
    const n = N();
    n.world[sport] = n.world[sport] || {};
    let list = n.world[sport][div];
    if (!list || !list.length) {
      list = n.world[sport][div] = [];
      const size = ri(10, 14);
      for (let i = 0; i < size; i++) list.push(makeNpc(sport, div, 30 + ri(0, 18) + (i < 3 ? 28 : i < 6 ? 14 : 0)));
      list.sort((a, b) => b.rating - a.rating);
    }
    return list;
  }
  function makeNpc(sport, div, rating) {
    const r = { w: ri(2, 16), l: ri(0, 7), d: ch(0.1) ? 1 : 0, nc: ch(0.03) ? 1 : 0 };
    return {
      name: npcName(isWomenDiv(div) ? "f" : "m"),
      g: isWomenDiv(div) ? "f" : "m",
      nick: ch(0.5) ? pick(NICK) : "",
      manager: ch(0.55) ? null : pick(MANAGERS)[0],
      age: ri(20, 33),
      rating: cl(rating, 20, 99),
      rec: r,
      div,
      sport,
      retired: false,
      champ: false,
      best: cl(rating + ri(-5, 5), 20, 99),
    };
  }
  function npcName(g) { return pick(g === "f" ? FIRST_F : FIRST) + " " + pick(LAST); }
  function npcShape(x) { return 1 - Math.max(0, x.age - 30) * 0.012; }
  function npcTxt(x) { return `${x.name}${x.nick ? ` "${x.nick}"` : ""} (${x.rec.w}-${x.rec.l}${x.rec.d ? "-" + x.rec.d : ""}, ${x.age})`; }

  function rankIn(n) {
    if (!on()) return 0;
    const list = roster(n.sport, n.div);
    const score = overall(n) * 0.8 + Math.min(1, wins(n.rec) / 24) * 12 + (n.attrs.exp || 0) * 0.08 + n.rep * 0.05;
    let better = 0;
    for (const x of list) if (!x.retired && x.rating > score) better++;
    if (n.champ) return 1;
    return better + 1;
  }
  function championOf(sport, div) {
    const list = roster(sport, div);
    const holder = list.find((x) => x.champ && !x.retired);
    if (holder) return holder;
    const best = list.filter((x) => !x.retired).sort((a, b) => b.rating - a.rating)[0];
    if (best) best.champ = true;
    return best;
  }

  // ------------------------------------------------------------------ gyms & training
  const gymById = (id) => GYMS.find((g) => g[0] === id) || GYMS[0];
  function gymBonus(n) {
    const g = gymById(n.gym);
    const own = n.biz.gym ? 1 + n.biz.gym * 0.12 : 1;
    return (g[2] || 1) * own * (n.coachQ || 1);
  }
  const BLOCKS = {
    cond: { t: "Conditioning", k: ["cond", "stam"], fat: 6, ico: "emoji/1f3c3.png" },
    str: { t: "Strength work", k: ["str"], fat: 7, ico: "emoji/1f4aa.png" },
    agi: { t: "Agility drills", k: ["agi"], fat: 5, ico: "emoji/1f938.png" },
    tech: { t: "Technique", k: ["tech"], fat: 4, ico: "emoji/1f94b.png" },
    def: { t: "Defense", k: ["def"], fat: 5, ico: "emoji/1f6e1-fe0f.png" },
    film: { t: "Film study", k: ["comp", "disc", "exp"], fat: 0, ico: "emoji/1f9e0.png" },
    rest: { t: "Recovery session", k: [], fat: -18, ico: "emoji/1f9ca.png" },
  };
  function trainBlock(n, key) {
    const b = BLOCKS[key];
    if (!b) return [];
    const out = [];
    n.sess = Math.max(0, n.sess - 1);
    n.attrs.disc = cl(n.attrs.disc + 0.4);
    if (b.k.length) {
      for (const k of b.k) {
        const room = (100 - n.attrs[k]) / 100;
        const gain = ri(1, 3) * gymBonus(n) * (0.6 + room * 1.3) * (k === "exp" ? 0.7 : 1);
        n.attrs[k] = cl(n.attrs[k] + gain);
        out.push(`${ATTR_NAME[k]} +${gain.toFixed(1)}`);
      }
    }
    n.fat = cl(n.fat + (b.fat || 0));
    if (b.fat < 0) {
      n.health = cl(n.health + 3);
      out.push("Recovered a little");
    } else if (n.fat > 70 && ch((n.fat - 60) / 90)) {
      n.health = cl(n.health - ri(4, 10));
      out.push("You picked up a small injury and lost some health");
    }
    return out;
  }
  function newYear(n) {
    n.sess = 4 + Math.floor(n.attrs.disc / 18);
    n.fat = cl(n.fat - ri(26, 40));
    n.health = cl(n.health + ri(2, 8));
    n.attrs.exp = cl(n.attrs.exp + (n.rec.w + n.rec.l ? ri(3, 5) : 1.5));
    if (n.attrs.disc > 60 && ch(0.1)) n.attrs.disc = cl(n.attrs.disc + 1);
    if (n.attrs.cond > 50 && ch(0.15)) for (const k of ["tech", "def", "agi"]) n.attrs[k] = cl(n.attrs[k] + 1.5);
    const fee = gymById(n.gym)[3] * 12;
    if (fee) { addMoney(-Math.min(fee, Math.max(0, Number(state.money) || 0))); }
    // aging
    if (state.age >= 33) { n.attrs.stam = cl(n.attrs.stam - ri(0, 2)); if (state.age >= 36) { n.attrs.agi = cl(n.attrs.agi - ri(0, 2)); n.attrs.cond = cl(n.attrs.cond - 1); } }
  }

  // ------------------------------------------------------------------ fight engine
  const COMMENT = {
    strike: [
      "You land a clean combination.",
      "{o} answers with a sharp counter.",
      "You press forward and score with the jab.",
      "{o} slips and lands to the body.",
      "A hard exchange in the center.",
      "You time a counter and make it count.",
      "{o} pushes you against the ropes.",
    ],
    grapple: [
      "You get the takedown and control the position.",
      "{o} reverses and takes the top.",
      "You escape and reset on the feet.",
      "A long exchange on the mat, no clear advantage.",
      "{o} threatens a submission and you defend.",
      "You secure the grip and score.",
    ],
    show: [
      "The crowd is with you.",
      "{o} works the crowd and slows the pace.",
      "You sell the story and the arena reacts.",
      "A near fall gets a huge reaction.",
      "{o} takes control of the segment.",
    ],
  };
  function comment(n, opp, kind, i) {
    const arr = COMMENT[kind] || COMMENT.strike;
    return arr[i % arr.length].replace(/\{o\}/g, opp.name.split(" ")[0]);
  }

  /* Pure-ish fight: returns method, winner, rounds and scorecards. No graphic injury text. */
  function simFight(n, opp, cfg) {
    const s = SPORTS[cfg.sport] || S(n);
    const grapple = /judo|bjj|sambo|wrestling/i.test(cfg.sport);
    const show = s.kind === "show";
    const R = cfg.rounds || s.rounds[0];
    const big = !!cfg.title;
    const me = fightRating(n, big), them = (opp.rating || 50) * npcShape(opp);
    const rounds = [];
    let myR = 0, opR = 0, ko = false, sub = false, dq = false, nc = false;
    for (let r = 1; r <= R && !ko && !sub && !dq && !nc; r++) {
      const a = me + gauss() * 7, b = them + gauss() * 7;
      const diff = a - b;
      const mine = diff > 0;
      if (mine) myR++; else opR++;
      const line = comment(n, opp, show ? "show" : grapple ? "grapple" : "strike", r);
      rounds.push({ r, mine, text: line, score: mine ? "10-9" : "9-10", margin: Math.round(Math.abs(diff)) });
      // stoppage: rare, from a clear edge, only when the rules allow it
      const edge = Math.max(0, diff) / 100;
      const pStop = (grapple ? 0.018 : 0.012) + edge * 0.06;
      if (ch(pStop)) {
        if (grapple && s.outcomes.some((o) => /submission|pin/i.test(o)) && ch(0.65)) sub = true;
        else if (s.outcomes.some((o) => /knockout|stoppage/i.test(o))) ko = true;
      }
      if (s.outcomes.some((o) => /disqualification/i.test(o)) && ch(0.006)) dq = true;
      if (s.outcomes.some((o) => /no contest/i.test(o)) && ch(0.004)) nc = true;
    }
    let method, winner;
    if (nc) { method = s.outcomes.find((o) => /no contest/i.test(o)) || "No contest"; winner = null; }
    else if (dq) { method = s.outcomes.find((o) => /disqualification/i.test(o)) || "Disqualification"; winner = ch(0.5) ? "me" : "opp"; }
    else if (sub) {
      method = s.outcomes.find((o) => /submission|pin|ippon/i.test(o)) || "Submission";
      winner = me >= them ? "me" : "opp";
    } else if (ko) {
      method = s.outcomes.find((o) => /knockout|stoppage/i.test(o)) || "Knockout";
      winner = me >= them ? "me" : "opp";
    } else {
      const total = Math.max(1, myR + opR);
      if (myR === opR) {
        const draw = s.outcomes.find((o) => /draw/i.test(o));
        if (draw) { method = draw; winner = null; }
        else { winner = me >= them ? "me" : "opp"; method = s.outcomes.find((o) => /decision/i.test(o)) || s.outcomes[0]; }
      } else {
        winner = myR > opR ? "me" : "opp";
        const lead = Math.abs(myR - opR) / total;
        const decided = lead >= 0.66 ? s.outcomes.find((o) => /unanimous|decision/i.test(o)) : s.outcomes.find((o) => /split/i.test(o));
        method = decided || s.outcomes.find((o) => /decision/i.test(o)) || s.outcomes[0];
      }
    }
    const winnerName = winner === "me" ? "you" : winner === "opp" ? opp.name : "nobody";
    return { method, winner, rounds, myR, opR, me: Math.round(me), them: Math.round(them), winnerName, title: big };
  }

  function makeOffer(n) {
    const s = S(n);
    const y = year();
    const promos = firstAvail(s.promos, y);
    if (!promos.length) return null;
    const r = rankIn(n);
    const exp = wins(n.rec);
    let list = promos.filter((p, i) => i === 0 || r <= 12 - i * 2 || exp >= 6 + i * 8);
    if (!list.length) list = [promos[0]];
    const promo = list[list.length - 1];
    const challenger = r <= 2 || n.champ ? 1.15 : 1;
    const purse = Math.max(0, Math.round((promo.base || 0) * eraF(y) * (1 + n.pop / 120) * challenger * managerBump(n)));
    const lvl = Math.max(30, Math.round(overall(n) + (promo.pres - 2) * 7 + ri(-8, 8)));
    const opp = makeNpc(n.sport, n.div, lvl);
    opp.rating = cl(opp.rating - 4 + (promo.pres >= 3 ? 6 : 0), 20, 98);
    const titleChance = cl(0.55 + (n.manager ? n.manager.q * 0.12 : 0), 0.4, 0.85);
    const title = (r <= 2 || n.champ) && ch(titleChance);
    return { promo: promo.n, pres: promo.pres, purse, bonus: Math.round(purse * (0.35 + promo.pres * 0.06)), title, rounds: title ? s.rounds[1] : s.rounds[0], opp, year: y, ppv: ppvInfo(n, promo.pres) };
  }

  function fighters() { const n = N(); return n; }

  function doFight() {
    const n = N();
    if (!on() || !n.offer) return;
    const o = n.offer;
    const res = simFight(n, o.opp, { sport: n.sport, rounds: o.rounds, title: o.title });
    // record
    const r = n.rec;
    if (!res.winner) { if (/no contest/i.test(res.method)) r.nc++; else r.d++; }
    else if (res.winner === "me") { r.w++; if (/knockout|stoppage/i.test(res.method)) r.ko++; else if (/submission|pin|ippon/i.test(res.method)) r.sub++; else r.pts++; }
    else r.l++;
    // payout
    let paid = 0;
    if (res.winner === "me") paid = o.purse + o.bonus;
    else if (!res.winner) paid = Math.round(o.purse * 0.7);
    else paid = Math.round(o.purse * 0.5);
    if (o.title && res.winner === "me") paid = Math.round(paid * 1.3);
    // pay-per-view share, then the manager takes his cut of everything
    const ppvCut = o.ppv && o.ppv.cut ? o.ppv.cut : 0;
    if (ppvCut) { n.ppvEarn += ppvCut; n.ppvBuys += o.ppv.buys; }
    paid = Math.round(payManager(n, paid + ppvCut));
    if (paid) { addMoney(paid); n.earn += paid; }
    // reputation, popularity
    const gain = res.winner === "me" ? 2 + o.pres : res.winner ? -1 : 0.5;
    n.rep = cl(n.rep + gain * 1.6);
    n.pop = cl(n.pop + (res.winner === "me" ? 2 + o.pres * 0.6 : 0.4));
    n.fat = cl(n.fat + ri(8, 18));
    n.health = cl(n.health - (res.winner === "me" ? ri(1, 4) : ri(2, 7)));
    // ranking + titles
    const before = rankIn(n);
    if (res.winner === "me" && o.title) {
      n.champ = true;
      const belt = `${S(n).titles[Math.min(S(n).titles.length - 1, Math.max(1, o.pres - 2))]}: ${n.div}`;
      n.titles.push(`${belt} (${o.promo}, ${o.year})`);
      n.reigns.push({ belt, promo: o.promo, year: o.year, def: 0 });
      n.rep = cl(n.rep + 8);
      n.pop = cl(n.pop + 10);
      sayIt(`I won the ${belt} at ${o.promo}.`);
      note("New champion", `You beat ${esc(o.opp.name)} to win the <b>${esc(belt)}</b> at ${esc(o.promo)}.`, null);
    } else if (res.winner === "me" && n.champ) {
      const reign = n.reigns[n.reigns.length - 1];
      if (reign) reign.def++;
      const def = `${n.div} title defense (${o.promo}, ${o.year})`;
      n.titles.push(def);
    }
    if (res.winner === "opp" && n.champ && o.title) { n.champ = false; sayIt(`I lost the title to ${o.opp.name}.`); }
    // rivalries
    if (o.title || ch(0.18)) {
      const rv = n.rivals.find((x) => x.name === o.opp.name);
      if (rv) { rv.meets++; if (res.winner === "me") rv.mine++; else rv.theirs++; }
      else n.rivals.push({ name: o.opp.name, meets: 1, mine: res.winner === "me" ? 1 : 0, theirs: res.winner === "opp" ? 1 : 0 });
      if (n.rivals.length > 6) n.rivals.shift();
    }
    n.history.push({ kind: "fight", year: o.year, sport: n.sport, promo: o.promo, opp: o.opp.name, won: res.winner === "me", method: res.method, purse: paid, title: !!o.title });
    if (n.history.length > 60) n.history.shift();
    n.offer = null;
    // the ranking view uses the world list; refresh NPC that lost
    const list = roster(n.sport, n.div);
    const idxOpp = list.findIndex((x) => x.name === o.opp.name);
    if (idxOpp >= 0 && res.winner === "me") { list[idxOpp].rating = cl(list[idxOpp].rating - ri(2, 6)); list[idxOpp].rec.l++; }
    list.sort((a, b) => b.rating - a.rating);
    const lines = res.rounds.map((x) => `Round ${x.r}: ${x.mine ? "yours" : esc(o.opp.name.split(" ")[0] + "'s")} (${x.score}) — ${esc(x.text)}`).join("<br>");
    card({
      title: res.winner === "me" ? "Win" : res.winner ? "Loss" : "Draw",
      lead: `${esc(o.promo)} · ${esc(n.div)} · ${o.title ? "title fight" : "scheduled bout"}<br><br>${res.winner === "me" ? "You win" : res.winner ? esc(o.opp.name) + " wins" : "No winner"} by <b>${esc(res.method)}</b>.<br>Scorecards: ${res.myR}–${res.opR} in your favor.<br><br>${lines}<br><br>Purse: ${money(paid)}${ppvCut ? `<br>Pay-per-view: ${o.ppv.buys.toLocaleString("en-US")} buys at ${money(o.ppv.price)}, your share ${money(ppvCut)}` : ""}${n.manager ? `<br>${esc(n.manager.name)} took ${Math.round(n.manager.cut * 100)}% as your manager` : ""}${before ? `<br>Ranking before: #${before}` : ""}`,
      ok: () => openCombat(),
    });
  }

  // ------------------------------------------------------------------ industry
  function sponsorOffer(n) {
    if (!on() || n.sponsors.length >= 3) return;
    const y = year();
    if (n.rep < 22 && n.pop < 20) return;
    if (n.sponsorOffer) return;
    if (!ch(0.55)) return;
    const brand = pick(BRANDS);
    const fee = Math.round(2500 * idx(y) * media(y)[2] * (1 + n.rep / 40));
    n.sponsorOffer = { brand, fee, years: ri(1, 3) };
  }

  function promotionsFor(sport, y) { return firstAvail(SPORTS[sport].promos, y).filter((p) => p.pres >= 2); }

  // ------------------------------------------------------------------ managers (NPC)
  function makeManager(q) {
    const arche = MANAGERS.reduce((a, b) => (Math.abs(b[1] - q) < Math.abs(a[1] - q) ? b : a));
    const g = ch(0.35) ? "f" : "m";
    return {
      name: npcName(g), g, title: arche[0], note: arche[3],
      q: cl(arche[1] * (0.85 + rnd() * 0.35), 0.3, 1.6),
      cut: cl(arche[2] * (0.9 + rnd() * 0.25), 0.08, 0.3),
      age: ri(35, 62), years: 0, earn: 0, mood: ri(55, 85), demand: 0, demandAt: 0,
    };
  }
  function managerPool(n) {
    if (n.mgrPool && n.mgrPool.length) return n.mgrPool;
    const base = cl(0.3 + overall(n) / 130 + n.rep / 220, 0.3, 1.3);
    n.mgrPool = [0, 1, 2].map(() => makeManager(cl(base + (rnd() - 0.4) * 0.55, 0.25, 1.5)));
    return n.mgrPool;
  }
  const managerBump = (n) => (n.manager ? 1 + n.manager.q * 0.22 : 1);
  function hireManager(n, i) {
    const m = managerPool(n)[i];
    if (!m) return null;
    n.manager = { ...m, years: 0, earn: 0, mood: ri(55, 85), demand: 0, demandAt: 0 };
    n.mgrPool = [];
    n.rep = cl(n.rep + 1 + m.q * 2);
    return n.manager;
  }
  /* The manager takes a cut of everything you are paid. */
  function payManager(n, gross) {
    if (!n.manager || !gross) return gross;
    const cut = Math.round(gross * n.manager.cut);
    n.manager.earn = (n.manager.earn || 0) + cut;
    n.manager.mood = cl(n.manager.mood + 1);
    return gross - cut;
  }
  function stableIncome(n) {
    if (!n.stable || !n.stable.length) return 0;
    let inc = 0;
    for (const f of n.stable) inc += (Number(f.purse) || 0) * (Number(f.cut) || 0.15);
    return Math.max(0, Math.round(inc));
  }
  function makeStable(n) {
    const y = year();
    const promos = promotionsFor(n.sport || "kickboxing", y);
    const base = (promos[promos.length - 1] || { base: 50000 }).base || 50000;
    n.stable = [0, 1, 2].map(() => ({
      name: npcName(ch(0.4) ? "f" : "m"),
      purse: Math.round(base * idx(y) * (0.4 + rnd() * 1.2)),
      cut: 0.1 + rnd() * 0.1,
      years: ri(1, 4),
    }));
  }

  // ------------------------------------------------------------------ merchandise
  const merchItems = (y = year()) => MERCH.filter((m) => m[4] <= y);
  function merchSales(n) {
    const m = n.merch;
    if (!m || !m.level || !m.item) return 0;
    const item = MERCH.find((x) => x[0] === m.item) || MERCH[0];
    const tier = MERCH_TIERS[Math.min(MERCH_TIERS.length - 1, m.level - 1)];
    const y = year();
    const reach = media(y)[2] / 2.2;
    const units = (n.pop * 70 + n.rep * 35 + n.titles.length * 480) * tier[2] * reach;
    const scale = 0.15 + idx(y) * 0.85;
    return Math.max(0, Math.round(units * item[2] * item[3] * scale));
  }

  // ------------------------------------------------------------------ pay-per-view
  function ppvInfo(n, pres) {
    const y = year();
    if (y < PPV.since || !S(n).pro) return null;
    const m = media(y);
    let price = PPV.prices[0][1];
    for (const p of PPV.prices) if (y >= p[0]) price = p[1];
    const reach = m[2] / 2.2;
    const buys = Math.round((22000 + n.pop * 1600) * (0.55 + (pres || 1) * 0.18) * reach);
    const gross = buys * price;
    const share = cl(0.015 + n.pop / 1400 + (n.champ ? 0.015 : 0), 0.015, 0.09);
    return { buys, price, gross, share, cut: Math.round(gross * idx(y) * share), medium: m[1] };
  }

  // ------------------------------------------------------------------ dynasties
  const DYN_KEY = "fl_combat_dynasty";
  function dynasty() { try { return JSON.parse(localStorage.getItem(DYN_KEY) || "[]") || []; } catch { return []; } }
  function dynFor(fam) { const f = String(fam || "").trim(); return f ? dynasty().filter((x) => x.family === f) : []; }
  function addDynasty(entry) {
    try {
      if (!entry || !entry.family) return [];
      const list = dynasty();
      list.unshift(entry);
      localStorage.setItem(DYN_KEY, JSON.stringify(list.slice(0, 60)));
      return list;
    } catch { return []; }
  }
  /* A new career in the same family starts with the old blood: better tools, a name that opens doors. */
  function inherit(n) {
    const fam = familyName();
    const past = dynFor(fam);
    if (!past.length) return null;
    n.dynasty = fam;
    n.gen = past.length + 1;
    const bonus = Math.min(10, (n.gen - 1) * 2);
    for (const k of ["tech", "str", "agi", "def", "cond"]) n.attrs[k] = cl(n.attrs[k] + bonus);
    n.rep = cl(n.rep + Math.min(20, (n.gen - 1) * 5));
    n.pop = cl(n.pop + Math.min(10, (n.gen - 1) * 2));
    return past;
  }

  // business: gym / promotion
  function gymIncome(n) {
    if (!n.biz.gym) return 0;
    const lv = n.biz.gym;
    const members = 40 + lv * 70 + Math.round(n.rep * 0.8);
    const fee = 45 + lv * 15;
    const costs = 900 + lv * 2200;
    return Math.max(0, Math.round((members * fee - costs) * eraF(year()) * 0.35));
  }
  function eventResult(n) {
    const y = year();
    const v = venue(y);
    const m = media(y);
    const lv = n.biz.promo || 1;
    const cap = v[2];
    const draw = cl(0.25 + n.rep / 160 + lv * 0.08, 0.1, 0.95);
    const tickets = Math.round(cap * draw);
    const price = Math.round(18 * v[3] * idx(y) * 0.06 + 8);
    const gate = tickets * price;
    const broadcast = Math.round(gate * (m[2] - 1) * 0.8);
    const cost = Math.round((tickets * 12 + cap * 9 + (n.biz.promo ? 20000 * n.biz.promo : 6000)) * eraF(y) * 0.35);
    // your own card can be sold on pay-per-view once the medium exists
    let ppv = null;
    if (y >= PPV.since) {
      let pp = PPV.prices[0][1];
      for (const p of PPV.prices) if (y >= p[0]) pp = p[1];
      const buys = Math.round((8000 + n.rep * 900 + lv * 9000) * (m[2] / 2.2) * draw);
      const revenue = Math.round(buys * pp * idx(y) * 0.55);
      ppv = { buys, price: pp, revenue };
    }
    const profit = gate + broadcast + (ppv ? ppv.revenue : 0) - cost;
    return { venue: v[1], tickets, gate, broadcast, ppv, cost, profit, medium: m[1] };
  }

  // ------------------------------------------------------------------ HOF / legacy
  const HOF_KEY = "fl_combat_hof";
  function hof() { try { return JSON.parse(localStorage.getItem(HOF_KEY) || "[]") || []; } catch { return []; } }
  function addHof(entry) {
    try { const list = hof(); list.unshift(entry); localStorage.setItem(HOF_KEY, JSON.stringify(list.slice(0, 40))); } catch {}
  }

  function retire(n, why) {
    n.retired = true;
    n.retiredAt = year();
    n.retireWhy = why || "";
    const titles = n.titles.length;
    const legend = titles >= 2 || n.rec.w >= 25;
    const nm = `${state.first || "You"} ${familyName()}`.trim();
    addHof({ name: nm, sport: S(n).n, div: n.div, rec: recTxt(n.rec), titles, earn: n.earn, year: year(), legend, gen: n.gen, ppv: n.ppvEarn });
    const fam = familyName();
    if (fam) addDynasty({ family: fam, name: nm, sport: S(n).n, div: n.div, rec: recTxt(n.rec), titles, year: year(), gen: n.gen, legend });
    n.legacy = hof();
    sayIt(`I retired from ${S(n).n}.`);
    note("Retirement", `Your ${esc(S(n).n)} career is over: ${recTxt(n.rec)}, ${titles} title win${titles === 1 ? "" : "s"}, ${money(n.earn)} earned.${n.gen > 1 ? `<br><br>The ${ord(n.gen)} generation of the ${esc(fam)} family to fight.` : ""}`, null);
  }

  // ------------------------------------------------------------------ yearly tick
  function tick() {
    if (!state.combat) return;
    const n = N();
    if (!n.active) return;
    if (n.lastAge === state.age) return;
    n.lastAge = state.age;
    if (state.dead) return;
    try {
      if (!n.retired) {
        newYear(n);
        if (!n.contract || n.contract.years <= 0) n.contract = null;
        else n.contract.years--;
        // sponsors
        for (const sp of n.sponsors) sp.years--;
        n.sponsors = n.sponsors.filter((sp) => sp.years > 0);
        sponsorOffer(n);
        // business income
        const gi = gymIncome(n);
        if (gi) { addMoney(gi); n.history.push({ kind: "business", year: year(), what: "gym", amount: gi }); }
        if (n.biz.promo) { const ev = eventResult(n); addMoney(ev.profit); n.history.push({ kind: "business", year: year(), what: "event", amount: ev.profit }); }
        // merchandise line
        if (n.merch.level) {
          const ms = merchSales(n);
          if (ms) { n.merch.earn += ms; addMoney(ms); n.history.push({ kind: "business", year: year(), what: "merch", amount: ms }); }
        }
        // manager: renewals, demands and departures
        if (n.manager) {
          n.manager.years = (n.manager.years || 0) + 1;
          if (n.manager.demand && n.manager.years > n.manager.demandAt) {
            n.history.push({ kind: "manager", year: year(), what: "left" });
            sayIt(`${n.manager.name} stopped being my manager.`);
            n.manager = null;
          } else if (!n.manager.demand && ch(0.1 + (100 - n.manager.mood) / 400)) {
            n.manager.demand = cl(n.manager.cut + 0.03, 0, 0.35);
            n.manager.demandAt = n.manager.years;
          } else if (n.pop > 45 && ch(0.08)) {
            n.manager.q = cl(n.manager.q + 0.05, 0, 1.8);
          }
        }
        // post career income
        if (typeof n.post === "string" && POST[n.post]) { const inc = Math.round(POST[n.post].base * idx(year()) * (1 + n.rep / 60) * 0.25); addMoney(inc); n.history.push({ kind: "business", year: year(), what: n.post, amount: inc }); }
        // media beat
        if (n.rep > 35 && ch(0.3)) {
          const f = pick(["A magazine profile", "A radio interview", "A podcast appearance", "A local TV spot", "A sports documentary"]);
          n.pop = cl(n.pop + 2);
          n.rep = cl(n.rep + 1);
          n.history.push({ kind: "media", year: year(), what: f });
        }
        // world sim
        worldTick(n);
        // offers
        if (!n.offer && ch(0.8)) n.offer = makeOffer(n);
        // retirement window
        if (state.age >= 48) retire(n, "age");
      } else {
        if (n.biz.gym) { const gi = gymIncome(n); if (gi) addMoney(gi); }
        if (n.merch.level) { const ms = merchSales(n); if (ms) { n.merch.earn += ms; addMoney(ms); } }
        if (n.post === "manager") {
          if (!n.stable.length || ch(0.25)) makeStable(n);
          for (const f of n.stable) f.years = Math.max(0, (f.years || 0) - 1);
          n.stable = n.stable.filter((f) => f.years > 0);
          const si = stableIncome(n);
          if (si) { addMoney(si); n.history.push({ kind: "business", year: year(), what: "stable", amount: si }); }
        }
      }
    } catch (e) { warn("tick", e); }
  }

  function worldTick(n) {
    const y = year();
    for (const sport of Object.keys(n.world)) {
      const s = SPORTS[sport];
      if (!s || s.since > y) continue;
      for (const div of Object.keys(n.world[sport])) {
        const list = n.world[sport][div];
        for (const x of list) {
          if (x.retired) continue;
          if (x.age >= 34 && ch((x.age - 33) / 9)) { x.retired = true; x.champ = false; continue; }
          x.age++;
          x.rating = cl(x.rating + (x.age < 29 ? ri(-1, 2) : ri(-3, 1)));
          if (ch(0.7)) {
            const win = ch(cl(x.rating / 130, 0.2, 0.9));
            if (win) { x.rec.w++; x.rating = cl(x.rating + ri(0, 2)); } else { x.rec.l++; x.rating = cl(x.rating - ri(0, 3)); }
          }
        }
        list.sort((a, b) => b.rating - a.rating);
        const champ = list.find((x) => x.champ && !x.retired);
        if (!champ) { const best = list.find((x) => !x.retired); if (best) best.champ = true; }
        else if (list[0] && !list[0].champ && list[0].rating - champ.rating > 6 && ch(0.4)) { champ.champ = false; list[0].champ = true; }
      }
    }
  }

  // ------------------------------------------------------------------ screens
  const openScreen = (title, back) => {
    if (typeof screen === "undefined" || typeof sList === "undefined") return false;
    sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = back;
    screen.classList.add("open");
    sList.scrollTop = 0;
    return true;
  };
  const row = (id, ic, t, s) => `<div class="row" data-cb="${id}"><img src="${ic}" alt="" style="object-fit:contain"><div class="t"><b>${esc(t)}</b><span>${esc(s)}</span></div>${chev()}</div>`;
  const plain = (t, s) => `<div class="row"><div class="t"><b>${esc(t)}</b><span>${esc(s)}</span></div></div>`;
  const wire = (map) => sList.querySelectorAll("[data-cb]").forEach((el) => {
    el.onclick = () => { snd("choice"); const f = map[el.dataset.cb]; if (f) f(); };
  });
  const info = (t, l) => card({ title: t, lead: l, ok: () => {} });
  const back = () => { try { if (typeof openActivities === "function") openActivities(); else screen.classList.remove("open"); } catch { screen.classList.remove("open"); } };

  const openBoxingCareer = () => {
    if (window.FL_BOXING && typeof window.FL_BOXING.open === "function") return window.FL_BOXING.open();
    info("Boxing", "The Boxing career is not available right now.");
  };
  function startCareer() {
    const n = N();
    const y = year();
    const avail = Object.keys(SPORTS).filter((k) => SPORTS[k].since <= y);
    if (!avail.length) return info("Nothing yet", `There is no organized combat sport in ${y} that you can start right now.`);
    const choices = [["Boxing", () => openBoxingCareer()], ...avail.map((k) => [SPORTS[k].n, () => pickGym(k)])];
    choices.push(["Cancel", () => {}]);
    card({ title: "Pick a sport", lead: `It is ${y}. What do you want to compete in?<br><br>You compete in the ${pgender() === "f" ? "women's" : "men's"} divisions of the sport you pick. Managers, sponsors, merchandise and pay-per-view follow once you are ranked.`, choices });
  }
  function pickGym(sport) {
    const choices = GYMS.filter((g) => g[4] === "any" || g[4] === sport).map((g) => {
      const fee = g[3];
      return [`${g[1]} (${money(fee)}/mo)`, () => begin(sport, g[0])];
    });
    choices.push(["Back", () => startCareer()]);
    card({ title: "Join a gym", lead: "The gym decides your training quality. The monthly fee comes out every year.", choices });
  }
  function begin(sport, gymId) {
    const n = N();
    if (n.active) return;
    if (window.FL_CAREERS && typeof window.FL_CAREERS.canStart === "function" && !window.FL_CAREERS.canStart("Combat Sports")) return;
    const s = SPORTS[sport];
    N();
    const g = pgender();
    state.combat = {
      active: true, sport, gym: gymId, coachQ: 1, gender: g, div: divList(sport, g)[0],
      attrs: { cond: ri(24, 34), str: ri(22, 34), agi: ri(24, 34), tech: ri(24, 34), def: ri(20, 32), stam: ri(26, 36), comp: ri(24, 38), disc: ri(30, 45), exp: 0 },
      rec: { w: 0, l: 0, d: 0, nc: 0, ko: 0, sub: 0, pts: 0 },
      titles: [], reigns: [], history: [], sponsors: [], rivals: [], offers: [], earn: 0, rep: 5, pop: 3, fat: 0,
      health: 100, sess: 3, world: {}, biz: { gym: 0, promo: 0 }, legacy: [], lastAge: state.age, started: year(),
    };
    defaults(state.combat);
    const past = inherit(state.combat);
    sayIt(`I joined ${gymById(gymId)[1]} to compete in ${s.n}.`);
    if (past) note("Second generation", `The ${esc(n.dynasty)} name is back in the ring. ${past.length} fighter${past.length === 1 ? "" : "s"} of your family came before you; you start as the ${ord(n.gen)} generation.`, null);
    openCombat();
  }

  function openCombat() {
    const n = N();
    if (!n.active) return startCareer();
    snd("choice");
    if (!openScreen("COMBAT SPORTS", back)) return;
    const s = S(n);
    let h = `<div class="sec">${esc(s.n)} · ${esc(n.div)}${n.champ ? " · Champion" : ""}${n.retired ? " · Retired" : ""}</div>`;
    h += plain("Overall " + Math.round(overall(n)), `Record ${recTxt(n.rec)} · rank #${rankIn(n) || "—"} · ${Math.round(n.health)}% health · ${Math.round(n.fat)}% fatigue`);
    if (!n.retired) {
      h += `<div class="sec">Career</div>`;
      h += row("fight", ICON, n.offer ? "Next fight" : "Look for a fight", n.offer ? `${n.offer.promo} · ${money(n.offer.purse)}${n.offer.title ? " · title fight" : ""}` : "Wait for an offer, or ask your gym");
      h += row("train", "emoji/1f3cb-fe0f.png", "Training", `${n.sess} session${n.sess === 1 ? "" : "s"} left this year`);
      h += row("gym", "emoji/1f3e2.png", "Gym", `${gymById(n.gym)[1]} · coach level ${n.coachQ}`);
      h += row("contract", "emoji/1f4dd.png", "Contract", n.contract ? `${n.contract.promo} · ${n.contract.years} year${n.contract.years === 1 ? "" : "s"} left` : "Free agent");
      h += row("division", "emoji/1f3c5.png", "Division", `${n.div}${n.gender === "f" ? " · women's" : ""}`);
      h += row("rank", "emoji/2b50.png", "Rankings", `#${rankIn(n) || "—"} in ${n.div}`);
      h += row("sponsors", "emoji/1f91d.png", "Sponsors", n.sponsors.length ? n.sponsors.map((x) => x.brand).join(", ") : n.sponsorOffer ? "An offer is waiting" : "None");
      h += row("manager", "emoji/1f454.png", "Manager", n.manager ? `${n.manager.name} · ${Math.round(n.manager.cut * 100)}% cut${n.manager.demand ? " · wants a raise" : ""}` : "You handle your own deals");
      h += row("biz", "emoji/1f4bc.png", "Business", `${n.biz.gym ? "Own gym" : "No gym"} · ${n.biz.promo ? "Own promotion" : "No promotion"}`);
      h += row("merch", "emoji/1f455.png", "Merchandise", n.merch.level ? `${MERCH_TIERS[n.merch.level - 1][0]} · ${money(n.merch.earn)} earned` : "No line yet");
    } else if (n.post && POST[n.post]) {
      h += `<div class="sec">After fighting</div>`;
      h += plain(POST[n.post].n, POST[n.post].note);
    }
    h += `<div class="sec">Record</div>`;
    h += row("titles", "emoji/1f3c6.png", "Titles and belts", n.titles.length ? `${n.titles.length} on record` : "Nothing yet");
    h += row("history", "emoji/1f4ca.png", "Fight history", n.history.length ? `${n.history.length} entries · ${money(n.earn)} earned` : "No fights yet");
    if (n.ppvEarn) h += row("ppv", "emoji/1f4fa.png", "Pay-per-view", `${n.ppvBuys.toLocaleString("en-US")} buys · ${money(n.ppvEarn)} in your share`);
    h += row("skills", "emoji/1f4aa.png", "Attributes", ATTR.map(([k]) => `${ATTR_NAME[k].slice(0, 3)} ${Math.round(n.attrs[k])}`).join(" · "));
    if (n.gen > 1) h += row("dynasty", "emoji/1f3ad.png", `${ord(n.gen)} generation`, `${n.dynasty} · ${dynFor(n.dynasty).length} fighter${dynFor(n.dynasty).length === 1 ? "" : "s"} before you`);
    h += row("legacy", "emoji/1f451.png", "Legends", `${hof().length} names in the record book`);
    h += row("boxing", "emoji/1f94b.png", "Boxing", window.FL_BOXING && FL_BOXING.on && FL_BOXING.on() ? "Continue your Boxing Career" : "Open the Boxing Career");
    if (!n.retired) h += row("retire", "emoji/1f6d1.png", "Retire", "End the career and pick what comes next");
    sList.innerHTML = h;
    wire({
      fight: () => (n.offer ? fightMenu() : askFight()),
      train: trainMenu,
      gym: gymMenu,
      contract: () => (n.contract ? info("Contract", `${esc(n.contract.promo)}: ${money(n.contract.purse)} a fight, ${n.contract.years} year${n.contract.years === 1 ? "" : "s"} left.`) : contractMenu()),
      division: divisionMenu,
      rank: rankMenu,
      sponsors: sponsorMenu,
      manager: managerMenu,
      biz: bizMenu,
      merch: merchMenu,
      ppv: () => info("Pay-per-view", `You have been on cards worth <b>${n.ppvBuys.toLocaleString("en-US")}</b> buys and taken ${money(n.ppvEarn)} from them.<br><br>The cut depends on your popularity, the size of the promotion and whether there is a belt on the line.`),
      titles: () => info("Titles and belts", n.titles.slice(-20).reverse().map((t) => esc(t)).join("<br>") || "No titles yet."),
      history: () => info("Fight history", n.history.slice(-16).reverse().map((x) => `${x.year}: ${x.kind === "fight" ? `${esc(x.promo)} — ${x.won ? "win" : "loss"} over ${esc(x.opp)} by ${esc(x.method)}${x.purse ? ` · ${money(x.purse)}` : ""}` : `${esc(x.what)}${x.amount ? ` · ${money(x.amount)}` : ""}`}`).join("<br>") || "Nothing yet."),
      skills: () => info("Attributes", ATTR.map(([k]) => `${ATTR_NAME[k]}: <b>${Math.round(n.attrs[k])}</b>`).join("<br>") + `<br><br>Overall: ${Math.round(overall(n))}. Fatigue and health change how you actually perform.`),
      dynasty: () => info("Family", `${esc(n.dynasty)}<br><br>${dynFor(n.dynasty).map((x) => `${ord(x.gen || 1)} generation: ${esc(x.name)} — ${esc(x.sport)}, ${esc(x.rec)}, ${x.titles} title${x.titles === 1 ? "" : "s"} (${x.year})`).join("<br>") || "No family record yet."}<br><br>Retire, start a new life with the same last name and the next generation inherits the name, better tools and a small head start.`),
      legacy: () => info("Legends", hof().slice(0, 10).map((x) => `${esc(x.name)} — ${esc(x.sport)} · ${esc(x.rec)} · ${x.titles} title${x.titles === 1 ? "" : "s"}${x.gen > 1 ? ` · ${ord(x.gen)} generation` : ""}${x.legend ? " · Hall of Fame" : ""}`).join("<br>") || "Nobody yet. Be the first."),
      boxing: openBoxingCareer,
      retire: () => card({ title: "Retire?", lead: "This ends your career for good. You can still run a gym, a promotion, a management company or a media career.", choices: [["Retire", () => { retire(n, "choice"); postMenu(); }], ["Keep fighting", () => {}]] }),
    });
  }

  function askFight() {
    const n = N();
    if (n.health < 45) return info("Not cleared", "The doctor will not clear you at this health. Rest and recover first.");
    if (!n.offer) n.offer = makeOffer(n);
    fightMenu();
  }
  function fightMenu() {
    const n = N(), o = n.offer;
    if (!o) return info("No offer", "No promotion is calling this year. Train and try again next year.");
    const s = S(n);
    card({
      title: "Fight night",
      lead: `<b>${esc(o.promo)}</b> · ${esc(s.n)} · ${esc(n.div)}<br>${o.title ? "<b>Title fight</b>" : "Scheduled bout"} · ${o.rounds} rounds · ${s.scoring}<br><br>Opponent: ${esc(npcTxt(o.opp))}<br><br>Purse ${money(o.purse)} + ${money(o.bonus)} win bonus${o.purse ? "" : " (amateur: medals and ranking only)"}<br><br>Your condition: overall ${Math.round(overall(n))}, ${Math.round(n.health)}% health, ${Math.round(n.fat)}% fatigue.`,
      choices: [["Fight", () => doFight()], ["Withdraw", () => { n.offer = null; card({ title: "Withdrawn", lead: "You pulled out. The promotion will remember that.", ok: openCombat }); }]],
    });
  }

  function trainMenu() {
    const n = N();
    if (n.sess <= 0) return info("Training", "No sessions left this year. Age up to get more.");
    const choices = Object.keys(BLOCKS).map((k) => [BLOCKS[k].t, () => {
      const out = trainBlock(n, k);
      card({ title: BLOCKS[k].t, lead: out.join("<br>") || "A quiet session.", ok: openCombat });
    }]);
    choices.push(["Back", () => openCombat()]);
    card({ title: "Training", lead: `${n.sess} session${n.sess === 1 ? "" : "s"} left. Gym and coach multiply what you gain. Pushing at high fatigue risks injury.`, choices });
  }

  function gymMenu() {
    const n = N();
    const choices = GYMS.filter((g) => g[4] === "any" || g[4] === n.sport).map((g) => [`${g[1]} (${money(g[3])}/mo)`, () => {
      n.gym = g[0];
      card({ title: "New gym", lead: `You train at ${esc(g[1])} now.`, ok: openCombat });
    }]);
    choices.push(["Hire a better coach (" + money(6000) + ")", () => {
      if ((Number(state.money) || 0) < 6000) return info("Not enough money", "A better coach costs " + money(6000) + ".");
      addMoney(-6000);
      n.coachQ = cl(n.coachQ + 0.15, 1, 1.8);
      card({ title: "New coach", lead: "Your new coach sees things your old one did not.", ok: openCombat });
    }]);
    choices.push(["Back", () => openCombat()]);
    card({ title: "Gym", lead: `Current: ${esc(gymById(n.gym)[1])}, coach level ${n.coachQ.toFixed(2)}.`, choices });
  }

  function contractMenu() {
    const n = N();
    if (n.contract) return info("Contract", "You are already under contract.");
    const options = promotionsFor(n.sport, year());
    if (!options.length) return info("No offers", "No promotion is interested in this sport yet.");
    const choices = options.map((p) => [`${p.n} — ${p.pres >= 4 ? "major" : "regional"}`, () => {
      const purse = Math.round((p.base || 0) * eraF(year()) * (1 + n.pop / 120));
      n.contract = { promo: p.n, purse, years: ri(1, 3) };
      n.offer = { promo: p.n, pres: p.pres, purse, bonus: Math.round(purse * 0.4), title: false, rounds: S(n).rounds[0], opp: makeNpc(n.sport, n.div, Math.round(overall(n) + (p.pres - 2) * 6 + ri(-8, 8))) };
      card({ title: "Signed", lead: `You signed with ${esc(p.n)}: ${money(purse)} a fight for ${n.contract.years} year${n.contract.years === 1 ? "" : "s"}.`, ok: openCombat });
    }]);
    choices.push(["Back", () => openCombat()]);
    card({ title: "Sign a contract", lead: "Pick the promotion that fits where your career is right now.", choices });
  }

  function divisionMenu() {
    const n = N();
    if (n.champ) return info("Division", "You are the champion here. Vacate the belt before moving down or up.");
    const choices = divList(n.sport, n.gender).map((d) => [`${d}${d === n.div ? " · current" : ""}`, () => {
      if (d === n.div) return openCombat();
      n.div = d;
      n.offer = null;
      card({ title: "New division", lead: `You move to <b>${esc(d)}</b>. The rankings start from scratch.`, ok: openCombat });
    }]);
    choices.push(["Back", () => openCombat()]);
    card({ title: "Division", lead: `${n.gender === "f" ? "Women's" : "Men's"} divisions in ${esc(S(n).n)}. Changing weight means a new ranking and new opponents.`, choices });
  }

  function managerMenu() {
    const n = N();
    if (n.manager) {
      const m = n.manager;
      const lead = `<b>${esc(m.name)}</b>${m.nick ? ` "${esc(m.nick)}"` : ""}<br><i>${esc(m.title)}</i><br><br>${esc(m.note)}<br><br>Negotiation: ${(1 + m.q * 0.22).toFixed(2)}x on every purse · takes ${Math.round(m.cut * 100)}% of everything you are paid.<br>Years with you: ${m.years || 0} · earned for you: ${money((m.earn || 0))}${m.demand ? `<br><br><b>He wants ${Math.round(m.demand * 100)}% instead of ${Math.round(m.cut * 100)}%.</b> If you do not answer this year, he walks.` : ""}`;
      const choices = [];
      if (m.demand) choices.push(["Give him the raise", () => { m.cut = m.demand; m.demand = 0; m.mood = cl(m.mood + 15); card({ title: "Renegotiated", lead: `${esc(m.name)} stays at ${Math.round(m.cut * 100)}%.`, ok: openCombat }); }]);
      choices.push(["Fire him", () => {
        n.manager = null;
        n.mgrPool = [];
        card({ title: "Fired", lead: `${esc(m.name)} clears out his desk. You negotiate your own deals again.`, ok: openCombat });
      }]);
      choices.push(["Back", () => openCombat()]);
      return card({ title: "Manager", lead, choices });
    }
    const pool = managerPool(n);
    const choices = pool.map((m, i) => [`${m.name} — ${m.title}`, () => {
      hireManager(n, i);
      card({ title: "New manager", lead: `${esc(m.name)} works your corner now: ${(1 + m.q * 0.22).toFixed(2)}x on purses, ${Math.round(m.cut * 100)}% cut.`, ok: openCombat });
    }]);
    choices.push(["Back", () => openCombat()]);
    card({
      title: "Find a manager",
      lead: `A manager negotiates bigger purses and gets you better offers, and takes a cut of everything.<br><br>${pool.map((m) => `<b>${esc(m.name)}</b> — ${esc(m.title)} · ${(1 + m.q * 0.22).toFixed(2)}x purse · ${Math.round(m.cut * 100)}% cut<br><i>${esc(m.note)}</i>`).join("<br><br>")}`,
      choices,
    });
  }

  function merchMenu() {
    const n = N();
    const y = year();
    const m = n.merch;
    const items = merchItems(y);
    const rows = [];
    if (m.level) {
      const item = MERCH.find((x) => x[0] === m.item);
      rows.push(`Level ${m.level}: ${esc(MERCH_TIERS[m.level - 1][0])} · ${esc(item ? item[1] : "line")} · ${money(m.earn)} earned so far`);
      rows.push(`Next year, at your current popularity, the line is worth about ${money(merchSales(n))}.`);
    }
    const choices = [];
    if (!m.level) {
      const tier = MERCH_TIERS[0];
      for (const it of items) choices.push([`Start a line: ${it[1]} (${money(tier[1])}, ${money(it[2])} each)`, () => {
        if ((Number(state.money) || 0) < tier[1]) return info("Not enough money", `Starting a line costs ${money(tier[1])}.`);
        addMoney(-tier[1]);
        m.level = 1; m.item = it[0]; m.earn = 0;
        card({ title: "Merch line", lead: `You launch ${esc(it[1].toLowerCase())}. Sales follow your popularity.${n.titles.length ? " Belts sell shirts." : ""}`, ok: openCombat });
      }]);
    } else if (m.level < MERCH_TIERS.length) {
      const next = MERCH_TIERS[m.level];
      choices.push([`Grow the brand (${money(next[1])})`, () => {
        if ((Number(state.money) || 0) < next[1]) return info("Not enough money", `That costs ${money(next[1])}.`);
        addMoney(-next[1]); m.level++;
        card({ title: "Brand grows", lead: `Your line is now ${esc(MERCH_TIERS[m.level - 1][0])}.`, ok: openCombat });
      }]);
      const others = items.filter((it) => it[0] !== m.item);
      if (others.length) choices.push(["Switch the product", () => {
        const pickIt = pick(others);
        m.item = pickIt[0];
        card({ title: "New product", lead: `The line is ${esc(pickIt[1].toLowerCase())} now.`, ok: openCombat });
      }]);
    }
    choices.push(["Back", () => openCombat()]);
    card({ title: "Merchandise", lead: (rows.join("<br>") || "You sell nothing yet. A line turns popularity and belts into money every year.") + `<br><br>The medium in ${y}: ${esc(media()[1])}.`, choices });
  }

  function rankMenu() {
    const n = N();
    const list = roster(n.sport, n.div);
    const champ = championOf(n.sport, n.div);
    let h = "";
    if (n.champ) h += `<b>Champion: you</b><br>`;
    else if (champ) h += `Champion: ${esc(npcTxt(champ))}<br>`;
    h += `<br>`;
    h += list.filter((x) => !x.retired).slice(0, 8).map((x, i) => `${i + 1}. ${esc(npcTxt(x))}${x.champ ? " · champion" : ""}`).join("<br>");
    h += `<br><br>You are ranked <b>#${rankIn(n)}</b>.`;
    info("Rankings · " + n.div, h || "No ranked fighters yet.");
  }

  function sponsorMenu() {
    const n = N();
    if (n.sponsorOffer) {
      const o = n.sponsorOffer;
      return card({
        title: "Sponsorship offer",
        lead: `<b>${esc(o.brand)}</b> offers ${money(o.fee)} a year for ${o.years} year${o.years === 1 ? "" : "s"}.`,
        choices: [["Sign", () => { n.sponsors.push({ ...o }); n.sponsorOffer = null; addMoney(o.fee); card({ title: "Signed", lead: `${esc(o.brand)} is on your kit now.`, ok: openCombat }); }], ["Decline", () => { n.sponsorOffer = null; openCombat(); }]],
      });
    }
    info("Sponsors", n.sponsors.length ? n.sponsors.map((s) => `${esc(s.brand)} · ${money(s.fee)}/yr · ${s.years} yr left`).join("<br>") : "No sponsors yet. Popularity and a clean reputation bring offers.");
  }

  function bizMenu() {
    const n = N();
    const rows = [];
    const choices = [];
    if (!n.biz.gym) choices.push([`Open a gym (${money(40000)})`, () => {
      if ((Number(state.money) || 0) < 40000) return info("Not enough money", "Opening a gym costs " + money(40000) + ".");
      addMoney(-40000); n.biz.gym = 1; card({ title: "Gym opened", lead: "You own a gym now. Members and revenue grow with your reputation.", ok: openCombat });
    }]);
    else if (n.biz.gym < 3) choices.push([`Upgrade your gym (${money(n.biz.gym === 1 ? 150000 : 500000)})`, () => {
      const c = n.biz.gym === 1 ? 150000 : 500000;
      if ((Number(state.money) || 0) < c) return info("Not enough money", "That upgrade costs " + money(c) + ".");
      addMoney(-c); n.biz.gym++; card({ title: "Gym upgraded", lead: "Bigger space, better coaches, more members.", ok: openCombat });
    }]);
    if (!n.biz.promo) choices.push([`Start a promotion (${money(200000)})`, () => {
      if ((Number(state.money) || 0) < 200000) return info("Not enough money", "Starting a promotion costs " + money(200000) + ".");
      addMoney(-200000); n.biz.promo = 1; card({ title: "Promotion founded", lead: "Your own promotion now runs one card a year. Gate, broadcast and costs decide if it makes money.", ok: openCombat });
    }]);
    else if (n.biz.promo < 3) choices.push([`Grow the promotion (${money(n.biz.promo === 1 ? 400000 : 1200000)})`, () => {
      const c = n.biz.promo === 1 ? 400000 : 1200000;
      if ((Number(state.money) || 0) < c) return info("Not enough money", "That costs " + money(c) + ".");
      addMoney(-c); n.biz.promo++; card({ title: "Promotion grows", lead: "Bigger cards, more attention.", ok: openCombat });
    }]);
    if (n.biz.gym) rows.push(`Gym level ${n.biz.gym} · about ${money(gymIncome(n))} a year`);
    if (n.biz.promo) { const ev = eventResult(n); rows.push(`Promotion level ${n.biz.promo} · next card: ${esc(ev.venue)}, ${ev.tickets} tickets, gate ${money(ev.gate)}, broadcast ${money(ev.broadcast)}${ev.ppv ? `, pay-per-view ${ev.ppv.buys.toLocaleString("en-US")} buys (${money(ev.ppv.revenue)})` : ""}, costs ${money(ev.cost)}`); }
    choices.push(["Back", () => openCombat()]);
    card({ title: "Business", lead: (rows.join("<br>") || "You do not own any combat sports business yet.") + `<br><br>Medium in ${year()}: ${esc(media()[1])}.`, choices });
  }

  function postMenu() {
    const n = N();
    const choices = Object.keys(POST).map((k) => [POST[k].n, () => {
      n.post = k;
      if (k === "manager") { makeStable(n); }
      card({ title: "A new corner", lead: `${esc(POST[k].note)} Income starts next year.${k === "manager" ? `<br><br>Your first clients: ${n.stable.map((f) => esc(f.name)).join(", ")}.` : ""}`, ok: openCombat });
    }]);
    choices.push(["Nothing for now", () => openCombat()]);
    card({ title: "What comes next?", lead: "You retired with your health and your name. Pick a path; you can change it later.", choices });
  }

  // ------------------------------------------------------------------ boot
  function boot(tries = 0) {
    if (typeof state === "undefined" || typeof jCard !== "function" || typeof notice !== "function" || typeof sList === "undefined" || typeof openSpecialCareers !== "function" || !document.getElementById("ageBtn")) {
      if (tries < 40) return setTimeout(() => boot(tries + 1), 250);
      return;
    }
    const orig = window.openSpecialCareers;
    window.openSpecialCareers = function () {
      const out = orig.apply(this, arguments);
      try {
        const oldFighter = sList.querySelector('[data-pack="fighter"]');
        if (!document.getElementById("spCombat")) {
          const n = N();
          const bx = !!(window.FL_BOXING && typeof FL_BOXING.on === "function" && FL_BOXING.on());
          const first = oldFighter || sList.querySelector(".sp-pack");
          const sub = bx
            ? "Boxing · active boxer"
            : n.active && !n.retired
              ? `${S(n).n} · ${n.div}${n.champ ? " · champion" : ""} · #${rankIn(n) || "—"}`
              : "Boxing, kickboxing, Muay Thai, wrestling, judo, karate, BJJ and more";
          const html = `<div class="row sp-pack" id="spCombat"><img src="${ICON}" alt="" style="object-fit:contain"><div class="t"><b>Combat Sports</b><span>${esc(sub)}</span></div>${chev()}</div>`;
          first ? first.insertAdjacentHTML("beforebegin", html) : sList.insertAdjacentHTML("beforeend", html);
          document.getElementById("spCombat").onclick = () => {
            snd("choice");
            if (window.FL_BOXING && typeof FL_BOXING.on === "function" && FL_BOXING.on()) return FL_BOXING.open();
            openCombat();
          };
        }
        // Never leave an old Fighter row in the careers list (legacy menus/saves).
        if (oldFighter) oldFighter.remove();
      } catch (e) { warn("menu", e); }
      return out;
    };
    document.getElementById("ageBtn").addEventListener("click", () => setTimeout(() => { try { tick(); } catch (e) { warn("age", e); } }, 700));
    console.log("[combat] loaded");
  }

  window.FL_JOBLINE = window.FL_JOBLINE || [];
  window.FL_JOBLINE.push(function () {
    try {
      if (state.combat && state.combat.active && !state.combat.retired) return ["emoji/1f94a.png", "Combat Sports"];
    } catch {}
    return null;
  });
  window.FL_COMBAT = {
    open: () => openCombat(),
    start: startCareer,
    begin,
    state: () => N(),
    on,
    tick,
    fight: () => doFight(),
    retire,
    api: {
      SPORTS,
      overall,
      shape,
      fightRating,
      simFight,
      makeOffer,
      makeNpc,
      roster,
      rankIn,
      championOf,
      gymBonus,
      trainBlock,
      BLOCKS,
      idx,
      media,
      venue,
      eventResult,
      gymIncome,
      hof,
      addHof,
      divList,
      isWomenDiv,
      makeManager,
      managerPool,
      hireManager,
      managerBump,
      payManager,
      stableIncome,
      makeStable,
      merchItems,
      merchSales,
      ppvInfo,
      dynasty,
      dynFor,
      addDynasty,
      inherit,
      recTxt,
      postMenu,
      managerMenu,
      merchMenu,
      divisionMenu,
      defaults,
    },
  };
  boot();
})();
