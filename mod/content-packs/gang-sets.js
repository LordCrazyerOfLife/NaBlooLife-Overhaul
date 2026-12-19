/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [mod] Gang Sets (gang-sets.js). Se cuelga del menú de Gang Wars y de window.FL_GANG_API.
 * Catálogo de ~1,900 sets por ciudad (gang-sets-data.js, solo datos). Nunca se carga una lista densa en el save:
 *  - la relación entre dos sets se CALCULA por regla (tipo + ruido determinista por nombre), no se guarda;
 *  - en el save solo cae state.gangLife.set (tu set) y state.gangLife.setRel (los sets con los que interactuaste).
 * Además añade las ciudades del catálogo a window.CITIES.us para poder nacer / emigrar ahí.
 * REGLA: textos en inglés, el i18n lo hace freebuff.
 */
(() => {
  "use strict";
  if (window.FL_GANG_SETS) return;
  const T = (en) => en;
  const TYPES = {
    c: { t: "Crip set", e: "1f30a" },
    b: { t: "Blood set", e: "1f525" },
    s: { t: "Sureño set", e: "1f5a4" },
    e: { t: "18th Street", e: "1f4af" },
    n: { t: "NYC crew", e: "1f5fc" },
    f: { t: "Folk Nation", e: "1f48e" },
    p: { t: "People Nation", e: "1f451" },
    x: { t: "Local set", e: "1f3d8-fe0f" },
  };
  const PAGE = 12;
  const clean = (n) => String(n).replace(/^[A-Z]\/[A-Z] /, "").trim();
  const hash = (s) => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    h ^= h >>> 16;
    h = Math.imul(h, 0x85ebca6b);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };

  function boot(tries) {
    const ok = window.FL_GANG_API && window.FL_GANG_SETS_DATA && typeof jCard === "function" && typeof sList !== "undefined";
    if (ok) {
      try {
        return init(window.FL_GANG_API, window.FL_GANG_SETS_DATA);
      } catch (e) {
        return console.warn("[gang-sets] init", e);
      }
    }
    if ((tries || 0) < 200) setTimeout(() => boot((tries || 0) + 1), 80);
  }
  boot(0);

  function init(X, DATA) {
    const { G, fx, card, row, E, clampN } = X;
    if (!DATA.Chicago) DATA.Chicago = X.GANGS.map((g) => [g.name, g.nation === "folk" ? "f" : g.nation === "people" ? "p" : "x"]);
    const SETS = {};
    for (const k in DATA) SETS[k] = DATA[k].map(([n, t]) => [clean(n), t]);
    SETS["Brooklyn"] = SETS["New York City"];
    // ciudades sin catálogo (Calgary, etc.): se arman con las gangs que ya tenemos, repartidas por hash
    let POOL = null;
    const LOCAL = {};
    const setsOf = (c) => {
      if (SETS[c]) return SETS[c];
      if (LOCAL[c]) return LOCAL[c];
      if (!POOL) {
        const seen = new Set();
        POOL = [];
        for (const k in SETS) for (const [n, t] of SETS[k]) {
          const nm = n.replace(/\s*\([^)]*\)/g, "").trim();
          if (nm.length >= 4 && !seen.has(nm.toLowerCase())) (seen.add(nm.toLowerCase()), POOL.push([nm, t]));
        }
      }
      const out = [], used = new Set();
      for (let i = 0; out.length < 16 && i < 200; i++) {
        const p = POOL[Math.floor(hash(c + "#" + i) * POOL.length)];
        if (!used.has(p[0])) (used.add(p[0]), out.push(p));
      }
      return (LOCAL[c] = out);
    };
    const cityKeys = Object.keys(SETS).sort((a, b) => SETS[b].length - SETS[a].length);

    // ---- ciudades nuevas para nacer / emigrar (no pisa las que ya hay)
    try {
      const us = window.CITIES && window.CITIES.us;
      if (us) {
        const have = new Set(us);
        for (const k of cityKeys) if (SETS[k].length >= 4 && !have.has(k)) us.push(k);
      }
    } catch (e) {}

    // ---- relación calculada (no se guarda): tipo base + ruido determinista
    const BASE = { bc: -55, cs: -25, bs: -25, es: -45, ce: -20, be: -20, cc: 8, bb: 12, ss: 6, ee: 14, nn: -10, fp: -55, ff: 14, pp: 14 };
    const rel = (a, b) => {
      if (a[0] === b[0]) return 100;
      const k = [a[1], b[1]].sort().join("");
      const noise = (hash(a[0] + "|" + b[0]) + hash(b[0] + "|" + a[0])) * 30 - 30;
      return Math.round(clampN((BASE[k] || 0) + noise, -100, 100));
    };
    const stat = (v) => (v >= 45 ? "Ally" : v >= 15 ? "Friendly" : v > -15 ? "Neutral" : v > -45 ? "Tension" : "Opp");
    const sg = (n) => (n > 0 ? "+" : "") + n;

    const REGIONS = { all: "All states", CA: "California", NY: "New York", IL: "Illinois" };
    const regionOf = (c) => (c === "New York City" || c === "Brooklyn" ? "NY" : c === "Chicago" ? "IL" : "CA");
    const cur = { city: null, filter: "all", page: 0, region: "all" };
    const inRegion = () => cityKeys.filter((k) => cur.region === "all" || regionOf(k) === cur.region);
    const homeCity = () => {
      const c = state.city;
      return c && SETS[c] ? c : null;
    };
    const frame = (title, back) => {
      screen.classList.add("open");
      sTitle.textContent = String(title).toUpperCase();
      sSub.style.display = "none";
      sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹";
      sBack.onclick = back;
    };
    const tap = () => typeof play === "function" && play("choice");
    const cImg = (c, cc) => (window.FL_CITY_IMG && c ? FL_CITY_IMG.cityImg(c, cc || "us") : E("1f3e2"));
    const sImg = (r) => (window.FL_CITY_IMG && r && r !== "all" ? FL_CITY_IMG.stateImg(r) : E("1f5fa-fe0f"));
    const FILTERS = ["all", "c", "b", "s", "e", "n", "f", "p", "x"];
    const fname = (f) => (f === "all" ? "All sets" : TYPES[f].t);

    function myRel(g, set) {
      if (!g.set) return null;
      const v = (g.setRel && g.setRel[set[0]]) || 0;
      return clampN(rel([g.set.n, g.set.t], set) + v, -100, 100);
    }

    function openList() {
      const g = G();
      if (!cur.city) cur.city = homeCity() || cityKeys[0];
      frame(T("Sets in") + " " + cur.city, () => X.openGang());
      let list = setsOf(cur.city).filter((s) => cur.filter === "all" || s[1] === cur.filter);
      const pages = Math.max(1, Math.ceil(list.length / PAGE));
      cur.page = clampN(cur.page, 0, pages - 1);
      const view = list.slice(cur.page * PAGE, cur.page * PAGE + PAGE);
      const chev = typeof CHEV !== "undefined" ? CHEV : "";
      let html =
        `<div class="sec">${T("Browse")}</div>` +
        row("gsCity", cImg(cur.city), T("City") + ": " + cur.city, `${setsOf(cur.city).length} ${T("sets")} · ${T("Tap to choose another city")}`, false, chev) +
        row("gsReg", sImg(cur.region), T("State") + ": " + REGIONS[cur.region], T("United States") + " · " + T("Tap to choose a state"), false, chev) +
        row("gsFilt", E("1f440"), T("Filter") + ": " + fname(cur.filter), `${list.length} ${T("shown")} · ${T("page")} ${cur.page + 1}/${pages}`, false, chev) +
        `<div class="sec">${T("Sets")}</div>`;
      view.forEach((s, i) => {
        const r = myRel(g, s);
        const mine = g.set && g.set.n === s[0];
        html += row(`gsS_${i}`, E(TYPES[s[1]].e), s[0], mine ? T("Your set") : r == null ? TYPES[s[1]].t : `${TYPES[s[1]].t} · ${stat(r)} (${sg(r)})`, false, chev);
      });
      if (pages > 1) html += row("gsNext", E("1f501"), cur.page + 1 < pages ? T("Next page") : T("Back to page 1"), `${cur.page + 1}/${pages}`, false, chev);
      sList.innerHTML = html;
      sList.scrollTop = 0;
      const $ = (id) => document.getElementById(id);
      $("gsCity").onclick = () => (tap(), pickCity());
      $("gsReg").onclick = () => (tap(), pickRegion());
      $("gsFilt").onclick = () => {
        tap();
        cur.filter = FILTERS[(FILTERS.indexOf(cur.filter) + 1) % FILTERS.length];
        cur.page = 0;
        openList();
      };
      const nx = $("gsNext");
      if (nx) nx.onclick = () => (tap(), (cur.page = (cur.page + 1) % pages), openList());
      view.forEach((s, i) => ($(`gsS_${i}`).onclick = () => (tap(), openSet(s))));
    }

    // selector igual al de elegir ciudad: lista desplegable + botón
    function pickCity() {
      const names = inRegion().sort((a, b) => a.localeCompare(b));
      if (!names.length) return openList();
      socSelCard({
        tag: "Gang Sets",
        icon: cImg(cur.city),
        title: T("Choose a City"),
        lead: T("Pick a city to see which sets run its blocks.") + " " + T("Country: United States.") + " " + T("State:") + " " + REGIONS[cur.region] + ".",
        label: T("City:"),
        opts: names.map((n) => n + " (" + SETS[n].length + ")"),
        btn: T("Show sets"),
        onGo: (i) => ((cur.city = names[i]), (cur.page = 0), (cur.filter = "all"), openList()),
      });
      const sel = document.getElementById("socSel");
      const at = names.indexOf(cur.city);
      if (sel && at >= 0) sel.value = String(at);
    }

    function pickRegion() {
      const keys = Object.keys(REGIONS);
      socSelCard({
        tag: "Gang Sets",
        icon: sImg(cur.region),
        title: T("Choose a State"),
        lead: T("Sets are listed by country, state and city. For now the catalog covers the United States."),
        label: T("State:"),
        opts: keys.map((k) => REGIONS[k]),
        btn: T("Next: choose a city"),
        onGo: (i) => ((cur.region = keys[i]), (cur.city = null), pickCity()),
      });
      const sel = document.getElementById("socSel");
      if (sel) sel.value = String(keys.indexOf(cur.region));
    }

    function openSet(s) {
      const g = G();
      const r = myRel(g, s);
      const mine = g.set && g.set.n === s[0];
      const rows = [
        [T("Type"), TYPES[s[1]].t],
        [T("City"), cur.city],
      ];
      if (r != null && !mine) rows.push([T("Relation"), `${stat(r)} (${sg(r)})`]);
      const choices = [];
      if (!mine) choices.push([T("Join this set"), () => join(g, s)]);
      if (!mine && g.set) choices.push([T("Show respect"), () => respect(g, s)]);
      choices.push([T("Back"), openList]);
      jCard({ tag: "Gang Sets", iconSrc: E(TYPES[s[1]].e), title: s[0], lead: mine ? T("This is your set. Rep it.") : T("A local set in") + " " + cur.city + ".", rows, choices });
    }

    function join(g, s) {
      if (!g.member) return card(s[0], T("Join a gang first."), [], openList);
      const was = g.set && g.set.n;
      g.set = { n: s[0], t: s[1], c: cur.city };
      g.setRel = g.setRel || {};
      const rows = fx(g, { rep: was ? -3 : 2, heat: 3 });
      card(s[0], was ? T("You switched sets. The old block noticed.") : T("You put on for the set. Your name starts getting said."), rows, openList);
    }

    function respect(g, s) {
      const cost = 300 + Math.round(hash(s[0]) * 500);
      if (state.money < cost) return card(s[0], T("You came up short on the envelope."), [], openList);
      g.setRel = g.setRel || {};
      g.setRel[s[0]] = clampN((g.setRel[s[0]] || 0) + 12, -60, 60);
      const rows = fx(g, { money: -cost, rep: 1 });
      card(s[0], T("You sat down, kept it humble and left an envelope. They noticed."), [...rows, [T("Relation"), sg(myRel(g, s))]], openList);
    }

    function repSet(g) {
      if (g.setAge === state.age) return card(g.set.n, T("You already put in work for the set this year."), [], X.openGang);
      g.setAge = state.age;
      const list = setsOf(g.set.c).filter((s) => s[0] !== g.set.n);
      const opp = list.map((s) => [s, rel([g.set.n, g.set.t], s)]).sort((a, b) => a[1] - b[1])[0];
      const rows = fx(g, { rep: 3, heat: 4 });
      let lead = T("You repped the set all night. Everybody saw the colors.");
      if (opp && opp[1] <= -45 && Math.random() < 0.3) {
        lead += " " + opp[0][0] + " " + T("did not like that and came looking.");
        rows.push(...fx(g, { He: -(10 + Math.floor(Math.random() * 15)), rep: 2 }));
        g.setRel = g.setRel || {};
        g.setRel[opp[0][0]] = clampN((g.setRel[opp[0][0]] || 0) - 10, -60, 60);
      }
      card(g.set.n, lead, rows, X.openGang);
    }

    // ---- fila dentro del menú de la carrera (Gang Wars ya llama a menu(g) al abrir Gang Bang)
    const W = window.FL_GANGWARS;
    const prev = W && W.menu;
    if (W) W.menu = function (g) {
      const base = prev.apply(this, arguments);
      const chev = typeof CHEV !== "undefined" ? CHEV : "";
      const hc = state.city || homeCity();
      const ownX = window.FL_GANG_OWN ? window.FL_GANG_OWN.rows(g) : { html: "", bind() {} };
      const html =
        `<div class="sec">${T("Local Sets")}</div>` +
        row("gsMap", E("1f30e"), T("Territory map"), T("Live control of every city"), false, chev) +
        row("gsOpen", E("1f5fa-fe0f"), T("Sets in your city"), hc ? `${hc} · ${setsOf(hc).length} ${T("sets")}` : T("Browse any city's sets"), false, chev) +
        (g.set ? row("gsRep", E("1f4e3"), T("Rep") + " " + g.set.n, `${TYPES[g.set.t].t} · ${g.set.c}`, g.setAge === state.age) : "");
      return {
        html: base.html + html + ownX.html,
        bind: () => {
          base.bind && base.bind();
          const o = document.getElementById("gsOpen");
          if (o) o.onclick = () => (tap(), (cur.city = hc), (cur.page = 0), openList());
          ownX.bind();
          const mp = document.getElementById("gsMap");
          if (mp) mp.onclick = () => (tap(), window.FL_GANG_TURF && window.FL_GANG_TURF.openCountry());
          const r = document.getElementById("gsRep");
          if (r && !r.classList.contains("dis")) r.onclick = () => (tap(), repSet(g));
        },
      };
    };
    window.FL_GANG_SETS = { setsOf, SETS, rel, stat, open: openList, cityKeys, hash, TYPES, regionOf, homeCity, frame, tap, REGIONS };
  }
})();
