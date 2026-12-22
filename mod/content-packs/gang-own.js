/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [mod] Gang Own (gang-own.js): funda y maneja tu propia gang desde los 10 años. Empiezas sin miembros y entran 4 por año.
 * Tipo de crimen organizado por país (street, cartel, mafia, yakuza, triad, mara, biker, prison), caja y negocios, calor por ciudad,
 * policía (redadas, abogado), rivales con memoria, alianzas y traición, sucursales, sucesión, rep por ciudad, modo infiltrado,
 * testigo protegido y final de jefe de jefes. Territorio: gang-turf.js. Estado: state.gangLife.own / .cop / .turf (JSON puro). */
(() => {
  "use strict";
  if (window.FL_GANG_OWN) return;
  const T = (en) => en;

  function boot(n) {
    if (window.FL_GANG_SETS && window.FL_GANG_API && typeof jCard === "function" && typeof sList !== "undefined") {
      try {
        return init(window.FL_GANG_SETS, window.FL_GANG_API);
      } catch (e) {
        return console.warn("[gang-own] init", e);
      }
    }
    if ((n || 0) < 200) setTimeout(() => boot((n || 0) + 1), 80);
  }
  boot(0);

  function init(S, X) {
    const { SETS, rel, hash, frame, tap } = S;
    const { G, E, card, fx, row, clampN } = X;
    const cImg = (c, cc) => (window.FL_CITY_IMG && c ? FL_CITY_IMG.cityImg(c, cc || "us") : E("1f5fa-fe0f"));
    const money = X.money;
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const rr = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
    const ACTS = 3;
    const GROW = 4; // miembros que entran solos cada año

    // ---- negocios y tipos de organización (por país)
    const BIZ = {
      sales: { t: "Street sales", cost: 3000, inc: [2500, 6000], heat: 6 },
      protect: { t: "Protection rackets", cost: 5000, inc: [4000, 9000], heat: 8 },
      smuggle: { t: "Smuggling", cost: 12000, inc: [9000, 20000], heat: 12 },
      gamble: { t: "Gambling dens", cost: 8000, inc: [6000, 14000], heat: 7 },
      guns: { t: "Gun running", cost: 15000, inc: [12000, 26000], heat: 14 },
      traffic: { t: "Drug trafficking", cost: 25000, inc: [22000, 50000], heat: 18 },
      night: { t: "Nightlife and clubs", cost: 20000, inc: [15000, 32000], heat: 6 },
      fake: { t: "Counterfeiting", cost: 14000, inc: [10000, 24000], heat: 10 },
      labor: { t: "Labor and union racket", cost: 18000, inc: [14000, 30000], heat: 9 },
      inside: { t: "Prison contraband", cost: 2000, inc: [1500, 4500], heat: 5 },
    };
    const OTYPES = {
      street: { t: "Street set", biz: ["sales", "protect", "gamble", "smuggle"], inc: 1, heat: 1, em: "1f3d8-fe0f" },
      cartel: { t: "Cartel", biz: ["traffic", "smuggle", "protect", "guns"], inc: 1.5, heat: 1.4, em: "1f4e6" },
      mafia: { t: "Mafia family", biz: ["protect", "gamble", "labor", "fake"], inc: 1.3, heat: 1, em: "1f35d" },
      yakuza: { t: "Yakuza clan", biz: ["gamble", "night", "protect", "fake"], inc: 1.3, heat: 0.9, em: "1f525" },
      triad: { t: "Triad", biz: ["smuggle", "gamble", "fake", "night"], inc: 1.25, heat: 1, em: "1f40d" },
      mara: { t: "Mara / barrio gang", biz: ["protect", "sales", "guns"], inc: 1, heat: 1.2, em: "2620-fe0f" },
      biker: { t: "Motorcycle club", biz: ["sales", "guns", "smuggle", "night"], inc: 1.1, heat: 1.1, em: "1f3cd-fe0f" },
      prison: { t: "Prison gang", biz: ["inside", "sales", "protect"], inc: 0.8, heat: 0.8, em: "1f512" },
    };
    const BY_COUNTRY = { us: "street", mx: "cartel", co: "cartel", br: "cartel", ve: "cartel", pe: "cartel", it: "mafia", ru: "mafia", ua: "mafia", tr: "mafia", jp: "yakuza", cn: "triad", hk: "triad", tw: "triad", sv: "mara", hn: "mara", gt: "mara", ni: "mara", do: "mara", pr: "mara", jm: "street", za: "street", ng: "street", gb: "street", fr: "street", de: "biker" };
    const defaultType = () => BY_COUNTRY[String(state.country || "us").toLowerCase()] || "street";
    const RANKS = [[0, "Lone kid"], [1, "Clique"], [10, "Set"], [30, "Crew"], [100, "Gang"], [300, "Syndicate"]];
    const rankOf = (n) => RANKS.filter((r) => n >= r[0]).pop()[1];
    const PRE = ["Black", "Red", "Blue", "Silver", "Lil", "Money", "Young", "Dead", "East", "North", "Hood", "Savage", "Gold", "Cold"];
    const SUF = ["Mob", "Boys", "Gang", "Family", "Kings", "Block", "Syndicate", "Crew", "Hustlers", "Gz"];
    const rn = () => PRE[rr(0, PRE.length - 1)] + " " + SUF[rr(0, SUF.length - 1)];
    const FIRST = ["Marcus", "Tony", "Dre", "Mateo", "Luis", "Kai", "Jamal", "Rico", "Nico", "Andre", "Sam", "Ray"];

    const get = () => {
      const g = G();
      return g.own || null;
    };
    const hc = () => S.homeCity();
    const cityOf = () => state.city || hc() || "Los Angeles";

    // ---- helpers que usa gang-turf.js
    const canAct = () => {
      const o = get();
      if (o.yr !== state.age) ((o.yr = state.age), (o.acts = 0));
      return o.acts < ACTS;
    };
    const use = () => {
      const o = get();
      if (o.yr !== state.age) ((o.yr = state.age), (o.acts = 0));
      o.acts++;
    };
    const addCityRep = (c, n) => {
      const o = get();
      (o.cityRep ||= {})[c] = clampN((o.cityRep[c] || 0) + n, 0, 100);
    };
    const addHeat = (c, n) => {
      const o = get();
      (o.heatC ||= {})[c] = clampN((o.heatC[c] || 0) + n, 0, 100);
    };
    const grudge = (name, n) => {
      const o = get();
      if (!name) return;
      (o.grudges ||= {})[name] = clampN((o.grudges[name] || 0) + n, 0, 10);
    };
    const heatPenalty = (c) => ((get().heatC || {})[c] || 0) >= 60;
    const lostBlock = (c, z, by) => {
      const o = get();
      addCityRep(c, -4);
      grudge(by, 2);
      o.lost = (o.lost || 0) + 1;
      typeof say === "function" && o.lost % 3 === 1 && say(T("A rival took one of my blocks."));
    };
    const caps = () => {
      const o = get();
      const age = state.age;
      return { biz: age >= 16, cops: age >= 16, dues: age >= 13, ally: age >= 13, lawyer: age >= 18, branch: o.size >= 30 };
    };
    const tf = () => (window.FL_GANG_TURF ? window.FL_GANG_TURF.count : () => ({ n: 0, mine: 0 }));

    // ---- entrada desde el menú de carreras: cualquier edad desde los 10, sin necesidad de ser miembro
    function gate(joinMenu) {
      const g = G();
      if (get()) return openOwn();
      if (g.cop && g.cop.active) return openCop();
      if (state.age < 10) return card(T("Gang"), T("You're too little for this. Come back when you're 10."), [], typeof openOccupation === "function" ? openOccupation : null);
      const ch = [[T("Found your own set"), foundType]];
      if (state.age >= 13) ch.unshift([T("Join an existing gang"), joinMenu]);
      if (state.age >= 21) ch.push([T("Go undercover (police)"), copStart]);
      ch.push([T("Back"), () => (typeof openOccupation === "function" ? openOccupation() : screen.classList.remove("open"))]);
      jCard({ tag: "Gang", iconSrc: X.ICON, title: T("The Streets"), lead: T("You can run with a crew, start your own from zero, or go undercover to bring one down."), rows: [], choices: ch });
    }

    // ---- fundar
    function foundType() {
      const keys = Object.keys(OTYPES);
      socSelCard({
        tag: "Gang",
        icon: X.ICON,
        title: T("What kind of outfit?"),
        lead: T("Each type earns and attracts police differently. Where you live suggests one:") + " " + OTYPES[defaultType()].t + ".",
        label: T("Type:"),
        opts: keys.map((k) => OTYPES[k].t),
        btn: T("Next: name it"),
        onGo: (i) => foundName(keys[i]),
      });
      const sel = document.getElementById("socSel");
      if (sel) sel.value = String(keys.indexOf(defaultType()));
    }
    function foundName(ty) {
      const g = G();
      const city = cityOf();
      ev.innerHTML =
        `<div class="jcw"><div class="jm-tag" style="margin-top:12px">Gang</div><h4><span>Found Your Own ${esc(OTYPES[ty].t)}</span></h4>` +
        `<div class="lead">Name it and claim a block in ${esc(city)}. You start alone, no members. Four people join every year, and you can recruit more.</div>` +
        `<label class="hr-lab">Name:</label><div class="hr-sel txt"><input id="gsName" maxlength="24" autocomplete="off" spellcheck="false" value="${esc(rn())}" style="width:100%;padding:9px 11px;border-radius:10px;border:1px solid #c8c8c8;font-size:16px;box-sizing:border-box;background:#fff;color:#111;caret-color:#111;-webkit-text-fill-color:#111"></div>` +
        `<button class="jm-apply ev-btn gy" id="gsDice">Random name</button>` +
        `<button class="jm-apply ev-btn" id="gsGo">Found it</button><button class="jm-apply ev-btn gy" id="gsNo">Cancel</button></div>`;
      ev.style.overflow = "visible";
      evWrap.classList.add("open");
      const close = () => (evWrap.classList.remove("open"), (ev.style.overflow = ""));
      const inp = document.getElementById("gsName");
      document.getElementById("gsDice").onclick = () => (inp.value = rn());
      document.getElementById("gsNo").onclick = () => (close(), typeof openOccupation === "function" && openOccupation());
      document.getElementById("gsGo").onclick = () => {
        const n = String(inp.value || "").trim().slice(0, 24);
        if (!n) return inp.focus();
        close();
        g.own = { n, c: city, ty, size: 0, cash: 0, biz: [], yr: state.age, acts: 0, born: state.age, cityRep: {}, heatC: {}, grudges: {}, allies: [], branches: [], fort: {}, rent: {}, succ: null, lawyer: false, bio: [] };
        addCityRep(city, 4);
        g.set = { n, t: "x", c: city, own: true };
        say && say(T("I founded my own gang:") + " " + n + ".");
        card(n, T("One kid, one name, one block. Nobody follows you yet. That changes every year."), fx(g, { rep: 2 }), openOwn);
      };
    }

    // ---- pantalla principal de tu gang
    function openOwn() {
      stop();
      const g = G();
      const o = get();
      if (!o) return gate(X.openGang);
      if (o.yr !== state.age) ((o.yr = state.age), (o.acts = 0));
      const c = caps();
      const left = ACTS - o.acts;
      const k = tf()(o.c);
      frame(o.n, () => (g.member ? X.openGang() : typeof openOccupation === "function" ? openOccupation() : screen.classList.remove("open")));
      const T0 = OTYPES[o.ty] || OTYPES.street;
      const hot = (o.heatC || {})[o.c] || 0;
      const sub = (arr) => arr.join(" · ");
      let html =
        `<div class="sec">${T("Your Outfit")}</div>` +
        row("goInfo", E(T0.em), o.n, sub([T0.t, rankOf(o.size), `${o.size} ${T("members")}`, `${T("Cash")} ${money(o.cash)}`]), false, " ") +
        row("goCity", cImg(o.c), o.c, sub([`${T("Rep here")} ${(o.cityRep || {})[o.c] || 0}`, `${T("Heat here")} ${hot}`, `${k.mine}/${k.n} ${T("blocks")}`]), false, " ") +
        `<div class="sec">${T("Orders")} (${Math.max(0, left)} ${T("left this year")})</div>` +
        row("goTag", E("1f58b-fe0f"), T("Tag a wall"), T("Put the name up. Rep, a little heat"), left <= 0, chev()) +
        row("goRec", E("1f91d"), T("Recruit"), T("Find new people for the set"), left <= 0, chev()) +
        row("goFight", E("1f94a"), T("Fight a rival"), T("Win rep, risk getting hurt"), left <= 0 || o.size < 1, chev()) +
        (c.dues ? row("goDues", E("1f4b0"), T("Collect dues"), o.size >= 3 ? T("Members pay up, some resist") : T("You need 3 members"), left <= 0 || o.size < 3, chev()) : "") +
        (state.age >= 14 ? row("goSpin", E("1f697"), T("Go spinning"), o.size >= 3 ? T("Roll on a rival's block") : T("You need 3 members"), left <= 0 || o.size < 3, chev()) : "") +
        (state.age >= 13 ? row("goLive", E("1f4f1"), T("Go live"), T("TikTok and Instagram: followers, rep, heat"), left <= 0, chev()) : "") +
        (state.age >= 13 ? row("goDiss", E("1f3a4"), T("Diss a rival"), T("Freestyle, receipts or a full track"), left <= 0, chev()) : "") +
        (state.age >= 13 ? row("goRap", E("1f3b6"), T("Rap career"), o.rap ? `${T("Skill")} ${o.rap.skill} · ${o.rap.fans} ${T("followers")}` : T("Write, record, perform"), left <= 0, chev()) : "") +
        (c.biz ? row("goBiz", E("1f4bc"), T("Open a business"), `${o.biz.length}/4 · ${T0.t}`, left <= 0 || o.biz.length >= 4, chev()) : "") +
        (c.biz && o.biz.length ? row("goCare", E("1f6e1-fe0f"), T("Look after your businesses"), T("Inspectors, skimmers, rivals, suppliers"), left <= 0, chev()) : "") +
        (c.cops ? row("goCops", E("1f46e"), T("Deal with the police"), T("Bribes, tips and staying away"), left <= 0, chev()) : "") +
        (c.ally ? row("goAlly", E("1f91d"), T("Meet another set"), `${(o.allies || []).length} ${T("allies")} · ${T("they can betray you")}`, left <= 0 || o.size < 5, chev()) : "") +
        (c.lawyer ? row("goLaw", E("2696-fe0f"), T("Retain a lawyer"), o.lawyer ? T("On retainer ($3,000 a year)") : T("Softens arrests. $3,000 a year"), false, chev()) : "") +
        row("goTake", E("1f4b5"), T("Take cash out"), o.cash > 0 ? T("Move the box to your pocket") : T("The box is empty"), o.cash <= 0, chev()) +
        `<div class="sec">${T("Territory")}</div>` +
        row("goMap", E("1f5fa-fe0f"), T("Territory in") + " " + o.c, T("Live map: take, defend and collect rent on blocks"), false, chev()) +
        row("goWorld", E("1f30e"), T("Country map"), T("Every city, live"), false, chev()) +
        (c.branch ? row("goBranch", E("1f3e2"), T("Open a branch"), `${(o.branches || []).length} ${T("branches")} · $10,000`, left <= 0, chev()) : "") +
        `<div class="sec">${T("Leadership")}</div>` +
        (o.size >= 8 ? row("goSucc", E("1f464"), T("Name a successor"), o.succ ? o.succ : T("If you fall, someone has to run it"), false, chev()) : "") +
        row("goRival", E("1f4c9"), T("Rivals and grudges"), Object.keys(o.grudges || {}).filter((x) => o.grudges[x] >= 3).length + " " + T("who remember"), false, chev()) +
        `<div class="sec">${T("Get Out")}</div>` +
        row("goRet", E("1f3d6-fe0f"), T("Retire and cash out"), T("Hand it to your people, keep your life"), state.age < 18, chev()) +
        row("goDis", E("1f6aa"), T("Dissolve the set"), T("Walk away, everybody scatters"), false, chev());
      sList.innerHTML = html;
      sList.scrollTop = 0;
      const $ = (id) => document.getElementById(id);
      const on = (id, fn) => $(id) && !$(id).classList.contains("dis") && ($(id).onclick = () => (tap(), fn()));
      const pay = (cost) => {
        if (o.cash + state.money < cost) return false;
        const box = Math.min(o.cash, cost);
        o.cash -= box;
        state.money -= cost - box;
        return true;
      };
      const SC = (k, extra) => (window.FL_GANG_SCENES ? window.FL_GANG_SCENES.run(k, openOwn, extra) : card(o.n, T("Nothing happened."), [], openOwn));
      on("goTag", () => SC("tag"));
      on("goRec", () => SC("recruit"));
      on("goFight", () => SC("fight"));
      on("goDues", () => SC("dues"));
      on("goSpin", () => SC("spin"));
      on("goLive", () => SC("live"));
      on("goDiss", () => SC("diss"));
      on("goRap", () => SC("rap"));
      on("goCare", () => SC("biz", { biz: (BIZ[o.biz[rr(0, o.biz.length - 1)]] || {}).t }));
      on("goCops", () => SC("cops"));
      on("goAlly", () => SC("ally"));
      on("goBiz", () => {
        const have = new Set(o.biz);
        const opts = T0.biz.filter((b) => !have.has(b));
        if (!opts.length) return card(o.n, T("You already run everything this outfit can."), [], openOwn);
        socSelCard({
          tag: "Gang",
          icon: E("1f4bc"),
          title: T("Open a Business"),
          lead: T("Each one pays every year but draws police heat."),
          label: T("Business:"),
          opts: opts.map((b) => BIZ[b].t + " (" + money(BIZ[b].cost) + ")"),
          btn: T("Open it"),
          onGo: (i) => {
            const b = BIZ[opts[i]];
            if (!pay(b.cost)) return card(o.n, T("Not enough money for that."), [], openOwn);
            use();
            o.biz.push(opts[i]);
            addHeat(o.c, Math.round(b.heat * T0.heat));
            card(o.n, b.t + " " + T("is up and running."), fx(g, { heat: Math.round(b.heat * T0.heat), rep: 3 }), openOwn);
          },
        });
      });
      on("goLaw", () => {
        o.lawyer = !o.lawyer;
        card(o.n, o.lawyer ? T("A lawyer is on retainer now.") : T("You let the lawyer go."), [], openOwn);
      });
      on("goTake", () => {
        const cash = o.cash;
        o.cash = 0;
        state.money += cash;
        typeof renderStats === "function" && renderStats();
        card(o.n, T("You pocketed the box."), [[T("Money"), "+" + money(cash)]], openOwn);
      });
      on("goMap", () => window.FL_GANG_TURF && window.FL_GANG_TURF.openCity(o.c, openOwn));
      on("goWorld", () => window.FL_GANG_TURF && window.FL_GANG_TURF.openCountry());
      on("goBranch", () => {
        const opts = S.cityKeys.filter((k) => k !== o.c && !(o.branches || []).includes(k)).slice(0, 60);
        if (!opts.length) return card(o.n, T("No other city to open in."), [], openOwn);
        socSelCard({
          tag: "Gang",
          icon: E("1f3e2"),
          title: T("Open a Branch"),
          lead: T("Send people to run a new city. It costs $10,000 and you start with no rep there."),
          label: T("City:"),
          opts: opts,
          btn: T("Send them"),
          onGo: (i) => {
            if (!pay(10000)) return card(o.n, T("Not enough for the move."), [], openOwn);
            use();
            const sent = Math.min(o.size - 1, rr(3, 6));
            o.size = Math.max(1, o.size - sent);
            (o.branches ||= []).push(opts[i]);
            addCityRep(opts[i], 3);
            card(o.n, T("A branch opened in") + " " + opts[i] + ".", [[T("People sent"), sent]], openOwn);
          },
        });
      });
      on("goSucc", () => {
        o.succ = FIRST[rr(0, FIRST.length - 1)] + " " + (o.n.split(" ")[0] || "");
        card(o.n, o.succ + " " + T("will run the set if you fall."), [], openOwn);
      });
      on("goRival", rivalScreen);
      on("goRet", retire);
      on("goDis", () => dissolve(openOwn));
    }

    function rivalScreen() {
      const o = get();
      frame(T("Rivals and grudges"), openOwn);
      const l = Object.keys(o.grudges || {}).sort((a, b) => o.grudges[b] - o.grudges[a]).slice(0, 14);
      sList.innerHTML = `<div class="sec">${T("They remember")}</div>` + (l.length ? l.map((n, i) => row("gr" + i, E("1f4a2"), n, `${T("Grudge")} ${o.grudges[n]}/10`, false, " ")).join("") : row("gr0", E("1f4a4"), T("Nobody yet"), T("Start fights and they'll remember"), false, " "));
    }

    function dissolve(back) {
      const g = G();
      jCard({
        tag: "Gang", iconSrc: E("1f6aa"), title: T("Dissolve the set?"), lead: T("Everybody scatters and the businesses are gone."), rows: [],
        choices: [[T("Dissolve it"), () => ((g.own = null), (g.set = null), typeof openOccupation === "function" ? openOccupation() : screen.classList.remove("open"))], [T("Keep it"), back]],
      });
    }

    function retire() {
      const g = G(), o = get();
      const worth = Math.round(o.cash * 0.6 + o.size * 400 + o.biz.length * 3000);
      jCard({
        tag: "Gang", iconSrc: E("1f3d6-fe0f"), title: T("Retire?"), lead: T("You hand the set to") + " " + (o.succ || T("your lieutenant")) + " " + T("and walk. They pay you a farewell cut."), rows: [[T("Farewell cut"), money(worth)]],
        choices: [[T("Retire"), () => { state.money += worth; g.own = null; g.set = null; g.retired = true; typeof renderStats === "function" && renderStats(); say && say(T("I retired from my gang with my life.")); card(T("Retired"), T("Nobody comes after you. You hand it over and walk."), fx(g, { H: 10 }), typeof openOccupation === "function" ? openOccupation : null); }], [T("Not yet"), openOwn]],
      });
    }

    // ---- testigo protegido
    function witness(after) {
      const g = G(), o = get();
      {
        const pay = rr(15000, 40000);
        const dest = S.cityKeys.filter((k) => k !== state.city)[rr(0, S.cityKeys.length - 2)];
        state.money += pay;
        g.heat = 0;
        g.own = null;
        g.set = null;
        g.member = false;
        g.left = true;
        g.witness = state.age;
        if (window.FL_GANGWARS && window.FL_GANGWARS.onLeave) window.FL_GANGWARS.onLeave(g);
        state.city = dest;
        typeof renderStats === "function" && renderStats();
        say && say(T("I testified and went into witness protection."));
        card(T("Witness protection"), T("You testified. A federal agent drove you out in the night.") + " " + T("New city:") + " " + dest + ".", [...fx(g, { H: -5, He: 0 }), [T("Relocation money"), "+" + money(pay)]], typeof openOccupation === "function" ? openOccupation : null);
      }
    }

    // ---- modo infiltrado (policía encubierto)
    function copStart() {
      const g = G();
      const c = hc();
      const list = S.setsOf(c).slice(0, 40);
      if (!list.length) return card(T("Undercover"), T("There are no catalog sets in your city to infiltrate."), [], typeof openOccupation === "function" ? openOccupation : null);
      const pick = list.slice(0, 20);
      socSelCard({
        tag: "Gang", icon: X.ICON, title: T("Go Undercover"), lead: T("You will live a double life. Gather intel, avoid being made, and bring them down."),
        label: T("Target:"), opts: pick.map((s) => s[0]), btn: T("Infiltrate"),
        onGo: (i) => {
          g.cop = { active: true, n: pick[i][0], c, prog: 0, expo: 0, yr: state.age, acts: 0, started: state.age };
          card(pick[i][0], T("You got in as a new face. Your handler checks in every year."), [], openCop);
        },
      });
    }
    function openCop() {
      stop();
      const g = G(), p = g.cop;
      if (!p || !p.active) return gate(X.openGang);
      if (p.yr !== state.age) ((p.yr = state.age), (p.acts = 0));
      const left = 2 - p.acts;
      frame(T("Undercover:") + " " + p.n, () => (typeof openOccupation === "function" ? openOccupation() : screen.classList.remove("open")));
      sList.innerHTML =
        `<div class="sec">${T("The Operation")}</div>` +
        row("cpInfo", E("1f575-fe0f"), p.n, `${T("Evidence")} ${p.prog}/100 · ${T("Suspicion")} ${p.expo}/100`, false, " ") +
        `<div class="sec">${T("Orders")} (${Math.max(0, left)} ${T("left this year")})</div>` +
        row("cpIntel", E("1f440"), T("Gather intel"), T("Evidence up, suspicion up"), left <= 0, chev()) +
        row("cpLow", E("1f634"), T("Keep your head down"), T("Lower suspicion"), left <= 0, chev()) +
        row("cpBust", E("1f6a8"), T("Call in the raid"), p.prog >= 100 ? T("Take them down") : T("You need 100 evidence"), p.prog < 100, chev()) +
        row("cpOut", E("1f6aa"), T("Pull out"), T("End the operation"), false, chev());
      const $ = (id) => document.getElementById(id);
      const on = (id, fn) => $(id) && !$(id).classList.contains("dis") && ($(id).onclick = () => (tap(), fn()));
      const risk = () => {
        if (Math.random() * 100 < p.expo * 0.6) {
          g.cop = null;
          const rows = fx(g, { He: -rr(35, 60), H: -15 });
          return card(p.n, T("They found the wire. You were beaten and left for dead."), rows, typeof openOccupation === "function" ? openOccupation : null);
        }
        openCop();
      };
      on("cpIntel", () => { p.acts++; p.prog = clampN(p.prog + rr(22, 38), 0, 100); p.expo = clampN(p.expo + rr(8, 20), 0, 100); card(p.n, T("You listened, took photos and noted names."), fx(g, { H: -2 }), risk); });
      on("cpLow", () => { p.acts++; p.expo = clampN(p.expo - rr(15, 30), 0, 100); card(p.n, T("You played it cool. Nobody looked twice."), [], openCop); });
      on("cpBust", () => {
        const pay = rr(8000, 25000);
        const T2 = window.FL_GANG_TURF;
        if (T2) {
          const n = T2.zonesOf(p.c);
          for (let z = 0; z < n; z++) if (T2.owner(p.c, z) === p.n) T2.setOwner(p.c, z, (S.setsOf(p.c)[(z * 7 + 3) % S.setsOf(p.c).length] || [p.n])[0]);
        }
        g.cop = null;
        g.copWins = (g.copWins || 0) + 1;
        state.money += pay;
        typeof renderStats === "function" && renderStats();
        say && say(T("I took down a gang as an undercover cop."));
        card(p.n, T("The raid hit at dawn. The set is finished in") + " " + p.c + ".", [...fx(g, { H: 12 }), [T("Reward"), "+" + money(pay)]], typeof openOccupation === "function" ? openOccupation : null);
      });
      on("cpOut", () => ((g.cop = null), card(p.n, T("You pulled out. They never knew."), [], typeof openOccupation === "function" ? openOccupation : null)));
    }

    // ---- fin de año
    let stop = () => window.FL_GANG_TURF && window.FL_GANG_TURF.stop();
    function yearly() {
      const g = G();
      if (state.dead) return;
      if (window.FL_GANG_TURF) window.FL_GANG_TURF.yearSim();
      const q = (fn) => (typeof queuePopup === "function" ? queuePopup(fn) : setTimeout(fn, 600));
      const SCN0 = window.FL_GANG_SCENES;
      if ((g.own || g.member) && SCN0 && state.age >= 14) {
        if (state.prison && Math.random() < 0.4) q(() => SCN0.deal("prison", () => {}));
        else if (g.own && ((g.own.heatC || {})[g.own.c] || 0) >= 70 && Math.random() < 0.3) q(() => SCN0.deal("trial", () => {}));
      }
      if (g.cop && g.cop.active) {
        g.cop.expo = clampN(g.cop.expo + rr(2, 8), 0, 100);
        if (g.cop.expo >= 95) {
          const p = g.cop;
          g.cop = null;
          q(() => card(p.n, T("They made you at the end of the year. It got ugly."), fx(g, { He: -rr(30, 55) }), () => {}));
        }
      }
      const o = g.own;
      if (!o) return;
      const T0 = OTYPES[o.ty] || OTYPES.street;
      o.size += GROW; // 4 miembros nuevos por año
      let inc = 0;
      for (const k of o.biz) {
        const b = BIZ[k];
        inc += (b.inc[0] + Math.random() * (b.inc[1] - b.inc[0])) * T0.inc;
        addHeat(o.c, Math.round((b.heat * T0.heat) / 2));
      }
      for (const br of o.branches || []) inc += rr(1500, 6000);
      inc = Math.round(inc * (1 + ((o.cityRep || {})[o.c] || 0) / 300));
      const blocks = tf()(o.c).mine;
      inc += blocks * 400;
      const upkeep = state.age < 16 ? 0 : Math.round(o.size * 20 + o.biz.length * 800 + (o.lawyer ? 3000 : 0) + (o.branches || []).length * 1500);
      o.cash += inc - upkeep;
      const log = [[T("Income"), "+" + money(inc)], [T("Upkeep"), "-" + money(upkeep)], [T("New members"), "+" + GROW]];
      const lines = [];
      // calor por ciudad: baja con el tiempo
      for (const c in o.heatC) o.heatC[c] = Math.max(0, o.heatC[c] - 15);
      const heatNow = (o.heatC[o.c] || 0) + (g.heat || 0) / 3;
      // policía: redada
      if (state.age >= 13 && heatNow >= 40 && Math.random() < heatNow / 160) {
        const lost = Math.min(o.size, rr(1, 4)), seized = Math.round(o.cash * (o.lawyer ? 0.15 : 0.35));
        o.size -= lost;
        o.cash -= seized;
        o.heatC[o.c] = Math.max(0, o.heatC[o.c] - 25);
        lines.push(T("Police raided the set."));
        log.push([T("Members arrested"), -lost], [T("Cash seized"), "-" + money(seized)]);
        if (heatNow >= 70 && Math.random() < (o.lawyer ? 0.15 : 0.35) && state.age >= 14) q(() => X.busted(g, 1, "extortion"));
      }
      // rivales con memoria: venganza
      const rv = Object.keys(o.grudges || {}).filter((n) => o.grudges[n] >= 4);
      if (rv.length && Math.random() < 0.35) {
        const n = rv[rr(0, rv.length - 1)];
        const lost = Math.min(o.size, rr(1, 3));
        o.size -= lost;
        o.grudges[n] = Math.max(0, o.grudges[n] - 2);
        lines.push(n + " " + T("came for revenge."));
        log.push([T("Members lost"), -lost]);
        if (Math.random() < 0.25) lines.push(T("Your family got a message."));
      }
      // aliados: traición
      if ((o.allies || []).length && Math.random() < 0.12) {
        const n = o.allies.splice(rr(0, o.allies.length - 1), 1)[0];
        const stolen = Math.round(o.cash * 0.2);
        o.cash -= stolen;
        grudge(n, 5);
        lines.push(n + " " + T("betrayed you and took a cut of the box."));
        log.push([T("Stolen"), "-" + money(stolen)]);
      }
      // quiebra
      if (o.cash < 0) {
        if (o.size >= 10) {
          o.size -= 3;
          lines.push(T("The box ran dry and people walked out."));
        }
        o.cash = 0;
      }
      // preso: sucesión
      if (state.prison) {
        if (!o.succ && Math.random() < 0.4) {
          lines.push(T("With you inside and no successor, the set split up."));
          o.size = Math.floor(o.size / 2);
        } else lines.push((o.succ || T("Your lieutenant")) + " " + T("ran the set while you were inside."));
      }
      // se cae
      if (o.size <= 0 && o.born < state.age - 2 && o.biz.length === 0) {
        lines.push(T("The set fell apart. Everybody left."));
        g.own = null;
        g.set = null;
      }
      // jefe de jefes
      if (g.own && !o.boss && o.size >= 300) {
        let cities = 0;
        for (const c of S.cityKeys) {
          const k = tf()(c);
          if (k.n && k.mine / k.n >= 0.25) cities++;
        }
        if (cities >= 3) {
          o.boss = true;
          q(() => card(T("Boss of Bosses"), T("Three cities answer to you. Every set in the country knows your name."), fx(g, { rep: 20, H: 15 }), () => {}));
          say && say(T("I became the boss of bosses."));
        }
      }
      q(() => card(o.n, lines.length ? lines.join(" ") : T("The year closed with the box balanced."), log, () => {}));
      const SCN = window.FL_GANG_SCENES;
      if (SCN && g.own) {
        if (o.biz.length && Math.random() < 0.5) q(() => SCN.run("biz", () => {}, { biz: (BIZ[o.biz[rr(0, o.biz.length - 1)]] || {}).t, free: true }));
        else if (Math.random() < 0.4) q(() => SCN.run("street", () => {}, { free: true }));
      }
    }

    const rows = (g) => {
      if (g.own) {
        const o = g.own;
        return { html: `<div class="sec">${T("Your Outfit")}</div>` + row("goEnter", E((OTYPES[o.ty] || OTYPES.street).em), o.n, `${o.size} ${T("members")} · ${o.biz.length} ${T("businesses")}`, false, chev()), bind: () => { const e = document.getElementById("goEnter"); if (e) e.onclick = () => (tap(), openOwn()); } };
      }
      return { html: `<div class="sec">${T("Your Outfit")}</div>` + row("goFound", E("2728"), T("Found your own set"), T("From 10 years old. Start alone, grow 4 a year"), false, chev()), bind: () => { const e = document.getElementById("goFound"); if (e) e.onclick = () => (tap(), foundType()); } };
    };

    document.getElementById("ageBtn") && document.getElementById("ageBtn").addEventListener("click", () => setTimeout(() => { try { yearly(); } catch (e) { console.warn("[gang-own] year", e); } }, 0));
    window.FL_GANG_OWN = { witness: (after) => witness(after || (() => {})), get, gate, rows, canAct, use, addCityRep, addHeat, grudge, heatPenalty, lostBlock, yearly, openOwn, OTYPES, BIZ, defaultType };
  }
})();
