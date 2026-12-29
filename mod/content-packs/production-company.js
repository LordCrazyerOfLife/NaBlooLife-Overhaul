/* [mod] Production Company for NaBlooLife: found a studio, greenlight films and series, hire staff, make deals,
 * handle production events and grow from Independent Studio to Major Production Company. State: state.pc. API: window.PC.open() */
(() => {
  "use strict";
  if (window.PC) return;
  const rnd = Math.random, rint = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = (a) => a[Math.floor(rnd() * a.length)], chance = (p) => rnd() < p, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), S = (v) => Math.max(0, Math.min(100, Math.round(v)));
  const money = (n) => (typeof usd === "function" ? usd(Math.round(n)) : "$" + Math.round(n).toLocaleString("en-US"));
  const loc = (n) => (typeof localPrice === "function" ? localPrice(n) : n);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const ICON = "emoji/1f3ac.png";
  const D = () => {
    state.pc = state.pc && "object" === typeof state.pc ? state.pc : {};
    const d = state.pc;
    (d.rep ??= 10), (d.funds ??= loc(100000)), (d.cat ??= []), (d.prods ??= []), (d.staff ??= {}), (d.deals ??= []), (d.stage ??= 0), (d.seq ??= 0), (d.scripts ??= []), (d.actors ??= []), (d.tag ??= "");
    d.draft ||= null;
    return d;
  };
  const STAGES = ["Independent Studio", "Established Studio", "Major Production Company"];
  const STAGE_COST = [0, loc(300000), loc(1500000)];
  const STAFF = {
    ep: ["Executive Producer", loc(80000), "Lowers production costs"],
    cd: ["Casting Director", loc(60000), "Improves cast quality"],
    scout: ["Script Scout", loc(50000), "Finds stronger scripts"],
    pub: ["Publicist", loc(45000), "More buzz and reputation"],
    pm: ["Production Manager", loc(55000), "Fewer delays and overruns"],
    dir: ["Star Director", loc(120000), "Better quality and hype"],
    writer: ["Star Screenwriter", loc(70000), "Better scripts"],
  };
  const TYPES = { feature: ["Feature Film", 1], tv: ["TV Series", 0.6], limited: ["Limited Series", 0.7], stream: ["Streaming Movie", 0.85] };
  const BUDGETS = { low: ["Low Budget", 500000, 1, 0.75], med: ["Medium Budget", 2500000, 2, 1], high: ["High Budget", 10000000, 3, 1.35] };
  const DIRECTORS = { known: ["Known director", 0.15, 8], promising: ["Promising director", 0.06, 4], unknown: ["Unknown director", 0.02, 1] };
  const CASTS = { stars: ["Big stars", 0.25, 10], emerging: ["Emerging talents", 0.1, 5], known: ["Known actors", 0.16, 7] };
  const SCRIPTS = { buy: ["Buy a script", 0.08, 7], writer: ["Hire a writer", 0.05, 5], original: ["Original idea", 0.01, 4] };
  const FINANCE = { self: ["Self-funded", 1], investor: ["Private investor", 0.6], studio: ["Studio deal", 0.4] };
  const DIST = { theatrical: ["Theatrical", 1.25, 0.55], streaming: ["Streaming", 1.05, 0.7], festival: ["Film Festival", 0.85, 0.9] };
  const sayIt = (s) => { try { typeof say === "function" && say(s); } catch {} };
  const render = () => { try { renderStats(); } catch {} };
  const card = (o) => { try { jCard({ tag: "Production Company", iconSrc: ICON, ...o }); } catch (e) { console.warn("[pc]", e); } };
  const screenOpen = (title, back) => {
    if (typeof sList === "undefined" || typeof screen === "undefined") return false;
    sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = back;
    screen.classList.add("open");
    sList.scrollTop = 0;
    return true;
  };
  const row = (id, ic, t, s, dis) => `<div class="row${dis ? " dis" : ""}" data-pc="${id}"><img src="${ic}"><div class="t"><b>${esc(t)}</b><span>${esc(s)}</span></div>${dis ? "" : chev()}</div>`;
  const list = (title, rows, onPick, back) => {
    if (!screenOpen(title, back || open)) return;
    sList.innerHTML = rows.join("");
    sList.querySelectorAll("[data-pc]").forEach((el) => (el.onclick = () => { if (el.classList.contains("dis")) return; play("choice"); onPick(el.dataset.pc); }));
  };
  const ask = (title, lead, options, cb) => card({ title, lead, choices: options.map(([l, v]) => [l, () => cb(v)]) });
  const active = () => D().prods.filter((p) => p.status !== "cancelled" && !p.released);
  const currentYear = () => (Number(state.birthYear) || 2000) + (Number(state.age) || 0);

  function open() {
    if (typeof state === "undefined" || state.dead) return;
    if (typeof isOldEra === "function" && isOldEra()) return card({ title: "Not yet", lead: "Cinema has not been invented in this era.", choices: [["OK", () => {}]] });
    const d = D();
    d.started = true;
    const acts = active();
    const exit = () => {
      try {
        if (typeof window.openSpecialCareers === "function") return window.openSpecialCareers();
        if (typeof openOccupation === "function") return openOccupation();
      } catch (e) {}
      screen.classList.remove("open");
    };
    if (!screenOpen("PRODUCTION COMPANY", exit)) return;
    const U = window.FL_CAREER_UI;
    const sec = U ? U.sec : (t) => `<div class="sec">${t}</div>`;
    const head = U
      ? U.card({
          icon: ICON, kicker: "Company Overview",
          title: esc(STAGES[d.stage]),
          meta: `Reputation ${d.rep}/100 · ${money(d.funds)} funds · ${acts.length} in production`,
          next: d.stage < 2 ? `Next: ${STAGES[d.stage + 1]} · ${money(STAGE_COST[d.stage + 1])}` : "Major Production Company achieved",
          bars: [["Reputation", d.rep, "#f5a623"]],
        })
      : `<div class="sec">${esc(STAGES[d.stage])} · Reputation ${d.rep}/100 · ${money(d.funds)} · ${acts.length} in production</div>`;
    sList.innerHTML =
      head +
      sec("Projects") +
      row("start", "emoji/1f4dd.png", "Start a Project", "") +
      row("current", "emoji/1f39e-fe0f.png", "Current Productions", `${acts.length} in production · ${d.prods.length} total`) +
      row("dist", "emoji/1f30e.png", "Distribution", "") +
      row("film", "emoji/1f3ac.png", "Company Filmography", `${d.cat.length} released project${d.cat.length === 1 ? "" : "s"}`) +
      sec("Company") +
      row("staff", "emoji/1f465.png", "Staff & Talent", `${Object.keys(d.staff).length}/7 roles filled · ${d.scripts.length} script${d.scripts.length === 1 ? "" : "s"} · ${d.actors.length} actor${d.actors.length === 1 ? "" : "s"}`) +
      row("deals", "emoji/1f4bc.png", "Deals & Financing", `${d.deals.length} active deal${d.deals.length === 1 ? "" : "s"}`) +
      row("expand", "emoji/1f3e2.png", "Expand Company", d.stage < 2 ? `Next: ${STAGES[d.stage + 1]} · ${money(STAGE_COST[d.stage + 1])}` : "Major Production Company achieved");
    sList.querySelectorAll("[data-pc]").forEach((el) => (el.onclick = () => {
      if (el.classList.contains("dis")) return;
      try { play("choice"); } catch (e) {}
      const id = el.dataset.pc;
      if (id === "overview") overview();
      else if (id === "start") startProject();
      else if (id === "current") currentScreen();
      else if (id === "staff") staffScreen();
      else if (id === "deals") dealsScreen();
      else if (id === "dist") distScreen();
      else if (id === "film") filmography();
      else if (id === "expand") expand();
    }));
  }
  function overview() {
    const d = D();
    card({
      title: "Company Overview",
      lead: `<b>${esc(STAGES[d.stage])}</b><br>Reputation ${d.rep}/100 · Funds ${money(d.funds)}<br>Library: ${d.cat.length} released project${d.cat.length === 1 ? "" : "s"} · ${active().length} in production.`,
      rows: [["Reputation", d.rep], ["Funds", money(d.funds)], ["Stage", STAGES[d.stage]], ["Catalogue", d.cat.length], ["Staff", Object.keys(d.staff).map((k) => STAFF[k][0]).join(", ") || "None"]],
      choices: [["Back", () => { open(); }]],
    });
  }
  const ROLE_LABEL = { ep: "Executive Producer", star: "Star in the Project", both: "Both" };
  const newDraft = () => ({
    type: "feature",
    script: "original",
    director: "promising",
    budget: "med",
    cast: "known",
    role: "ep",
    finance: "self",
    dist: "theatrical",
    stars: [],
    market: null,
  });
  const draftEstimate = (dr) => {
    const d = D(), type = TYPES[dr.type], b = BUDGETS[dr.budget], dir = DIRECTORS[dr.director], cs = CASTS[dr.cast], sc = SCRIPTS[dr.script];
    let scriptQ = sc[2];
    if (dr.script === "buy" && d.scripts.length) scriptQ = Math.max(scriptQ, d.scripts[0].q);
    const budgetAmt = Math.round(b[1] * type[1] * loc(1));
    const cost = Math.round(budgetAmt * (1 + dir[1] + cs[1] + sc[1]));
    const starBonus = (dr.stars || []).reduce((s, x) => s + (Number(x.boost) || 0), 0);
    const quality = S(36 + scriptQ * 2 + dir[2] * 2 + cs[2] * 1.5 + (d.staff.cd ? 5 : 0) + (d.staff.scout ? 5 : 0) + (d.staff.dir ? 4 : 0) + (d.staff.writer ? 4 : 0) + (d.actors.length ? 4 : 0) + (d.starWants ? 6 : 0) + starBonus);
    const hype = S(20 + cs[2] * 2 + dir[2] + (d.staff.pub ? 8 : 0) + (d.actors.length ? 4 : 0) + (d.starWants ? 8 : 0) + starBonus);
    const down = dr.finance === "self" ? cost : dr.finance === "investor" ? Math.round(cost * 0.4) : Math.round(cost * 0.15);
    return { budgetAmt, cost, quality, hype, starBonus, down };
  };
  function startProject() {
    const d = D();
    d.draft = newDraft();
    startMenu();
  }
  function startMenu() {
    const d = D();
    if (!d.draft) d.draft = newDraft();
    const dr = d.draft;
    const est = draftEstimate(dr);
    const rows = [
      row("info", ICON, "Set up your next production", `Estimated cost ${money(est.cost)} · quality ~${est.quality} · hype ~${est.hype}`, !0),
      row("type", "emoji/1f3ac.png", "Project Type", TYPES[dr.type][0]),
      row("script", "emoji/1f4dd.png", "Script", `${SCRIPTS[dr.script][0]}${dr.script === "buy" && d.scripts.length ? ` (you own ${d.scripts.length})` : ""}`),
      row("director", "emoji/1f3a5.png", "Director", `${DIRECTORS[dr.director][0]} · quality +${DIRECTORS[dr.director][2]}`),
      row("budget", "emoji/1f4b0.png", "Budget", `${BUDGETS[dr.budget][0]} · ${money(BUDGETS[dr.budget][1] * loc(1))}`),
      row("cast", "emoji/1f31f.png", "Cast", `${CASTS[dr.cast][0]}${d.actors.length ? ` · ${d.actors.length} signed actor${d.actors.length === 1 ? "" : "s"}` : ""}`),
      row("role", "emoji/1f464.png", "Your Role", ROLE_LABEL[dr.role] || dr.role),
      row("fin", "emoji/1f4bc.png", "Financing", `${FINANCE[dr.finance][0]} · you pay ${money(est.down)} now`),
      row("dist", "emoji/1f30e.png", "Distribution", DIST[dr.dist][0]),
      row("stars", "emoji/1f31f.png", "Hire Stars & Talent", `${(dr.stars || []).length} hired for this project`),
      row("staff", "emoji/1f465.png", "Staff & Talent", ""),
      row("go", "emoji/1f3ac.png", "Greenlight Project", `Total ${money(est.cost)}`),
      row("back", "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiI+PHBhdGggZD0iTTExIDJMNSA4bDYgNiIgc3Ryb2tlPSIjODg4IiBzdHJva2Utd2lkdGg9IjIuNiIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9zdmc+", "Back", "Company menu"),
    ];
    list("NEW PRODUCTION", rows, (id) => {
      if (id === "back") return open();
      if (id === "staff") return staffScreen();
      if (id === "stars") return starMenu();
      if (id === "go") return confirmProject();
      const opt = (entries, key, title, lead) => card({
        title,
        lead,
        choices: entries.map(([label, v]) => [`${label}${v[0] === dr[key] ? " (Selected)" : ""}`, () => { dr[key] = v[0]; startMenu(); }]).concat([["Back to project menu", startMenu]]),
      });
      if (id === "type") return opt(Object.entries(TYPES).map(([k, v]) => [v[0], [k]]), "type", "Project Type", "What do you want to produce?");
      if (id === "script") return opt(Object.entries(SCRIPTS).map(([k, v]) => [`${v[0]}${k === "buy" && D().scripts.length ? ` (you own ${D().scripts.length})` : ""} · ${money(loc(20000) + (v[1] > 0.05 ? loc(50000) : 0))}`, [k]]), "script", "Script", "Where does the script come from?");
      if (id === "director") return opt(Object.entries(DIRECTORS).map(([k, v]) => [`${v[0]} · quality +${v[2]}`, [k]]), "director", "Director", "Who will direct?");
      if (id === "budget") return opt(Object.entries(BUDGETS).map(([k, v]) => [`${v[0]} · ${money(v[1] * loc(1))}`, [k]]), "budget", "Budget", "How big is the budget?");
      if (id === "cast") return opt(Object.entries(CASTS).map(([k, v]) => [`${v[0]} · quality +${v[2]}`, [k]]), "cast", "Cast", "Who will star?");
      if (id === "role") return opt(Object.entries(ROLE_LABEL).map(([k, v]) => [v, [k]]), "role", "Your Role", "What is your role in the project?");
      if (id === "fin") return opt(Object.entries(FINANCE).map(([k, v]) => [`${v[0]}${v[0] === dr.finance ? "" : ""}`, [k]]), "finance", "Financing", "How will the project be financed?");
      if (id === "dist") return opt(Object.entries(DIST).map(([k, v]) => [v[0], [k]]), "dist", "Distribution", "How will it be released?");
    });
  }
  function starMarket() {
    const dr = D().draft;
    if (!dr.market) {
      const names = ["Ava Sterling", "Marcus Vale", "Elena Cruz", "Dante King", "Maya Rivers", "Julian Frost"];
      const chosen = names.slice().sort(() => rnd() - 0.5).slice(0, 4);
      dr.market = chosen.map((name) => ({ name, fee: loc(rint(70000, 260000)), boost: rint(4, 9) }));
    }
    return dr.market;
  }
  function starMenu() {
    const d = D();
    if (!d.draft) d.draft = newDraft();
    const dr = d.draft;
    const market = starMarket();
    const rows = [
      row("info", "emoji/1f31f.png", "Hire Stars & Talent", `Signed actors on retainer: ${d.actors.length} · Hired for this project: ${(dr.stars || []).length}`, !0),
      ...market.map((c, i) => {
        const hired = (dr.stars || []).some((x) => x.name === c.name);
        return row("st" + i, "emoji/1f31f.png", hired ? `${c.name} (Hired)` : `${c.name} · ${money(c.fee)}`, hired ? `Star power +${c.boost} quality and hype` : `Hire for this project · +${c.boost} quality and +${c.boost} hype`, hired);
      }),
      ...d.actors.map((a, i) => row("sa" + i, "emoji/1f464.png", `${a.name} (Signed actor)`, `Signed in ${a.from} · improves every future project by +4 quality and +4 hype`, !0)),
    ];
    if (d.actors.length) rows.push(row("sign", "emoji/1f4b5.png", "Sign another actor", "Add exclusive acting talent to your company for future projects"));
    rows.push(row("script", "emoji/1f4dd.png", "Buy Script Rights", `${d.scripts.length} owned · a stronger script raises quality`));
    rows.push(row("back", "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiI+PHBhdGggZD0iTTExIDJMNSA4bDYgNiIgc3Ryb2tlPSIjODg4IiBzdHJva2Utd2lkdGg9IjIuNiIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9zdmc+", "Back to project menu", "Return to the production setup"));
    list("HIRE STARS & TALENT", rows, (id) => {
      if (id === "back") return startMenu();
      if (id.startsWith("st")) {
        const c = market[Number(id.slice(2))];
        if (!c) return starMenu();
        if ((dr.stars || []).some((x) => x.name === c.name)) return card({ title: "Already hired", lead: `${c.name} is already starring in this project.`, choices: [["Back", starMenu]] });
        if (d.funds < c.fee) return card({ title: "Not enough funds", lead: `${c.name} costs ${money(c.fee)}.`, choices: [["Back", starMenu]] });
        d.funds -= c.fee;
        dr.stars.push({ name: c.name, boost: c.boost });
        sayIt(`My company hired ${c.name} for its next production.`);
        card({ title: "Star hired", lead: `${c.name} joined the cast for ${money(c.fee)}. The project gains +${c.boost} quality and +${c.boost} hype.`, choices: [["Back to project menu", startMenu], ["Hire another star", starMenu]] });
        return;
      }
      if (id === "sign") {
        const cost = loc(rint(40000, 120000));
        if (d.funds < cost) return card({ title: "Not enough funds", lead: `Signing this actor costs ${money(cost)}.`, choices: [["Back", starMenu]] });
        const name = `${pick(["Alex", "Maya", "Jordan", "Elena", "Marco", "Nina", "Theo", "Sofia"])} ${pick(["Vega", "Cross", "Lane", "Reyes", "Cole", "Hart", "Stone", "Reed"])}`;
        d.funds -= cost; d.actors.push({ name, from: currentYear() }); d.rep = clamp(d.rep + 3, 0, 100);
        sayIt(`${name} signed with my production company.`);
        return card({ title: "Actor signed", lead: `${name} signed with your company for ${money(cost)}. Their presence improves all future projects.`, choices: [["Back to project menu", startMenu], ["Back to stars & talent", starMenu]] });
      }
      if (id === "script") {
        const cost = loc(rint(30000, 90000)), q = rint(45, 95);
        if (d.funds < cost) return card({ title: "Not enough funds", lead: `The script rights cost ${money(cost)}.`, choices: [["Back", starMenu]] });
        d.funds -= cost;
        const title = pick(["The Long Night", "Paper Kings", "Hidden Current", "Last Signal", "Blue Winter", "The Glass House"]);
        d.scripts.push({ title, q });
        return card({ title: "Script rights bought", lead: `You bought '${title}' (quality ${q}).`, choices: [["Back to project menu", startMenu], ["Back to stars & talent", starMenu]] });
      }
    });
  }
  function buildFromDraft() {
    const d = D();
    const dr = d.draft || newDraft();
    const type = TYPES[dr.type], b = BUDGETS[dr.budget], dir = DIRECTORS[dr.director], cs = CASTS[dr.cast], sc = SCRIPTS[dr.script];
    let scriptQ = sc[2];
    if (dr.script === "buy" && d.scripts.length) { const owned = d.scripts[0]; scriptQ = Math.max(scriptQ, owned.q); }
    const est = draftEstimate(dr);
    const starBonus = (dr.stars || []).reduce((s, x) => s + (Number(x.boost) || 0), 0);
    const p = {
      type: dr.type, script: dr.script, director: dr.director, budget: dr.budget, cast: dr.cast,
      role: dr.role, finance: dr.finance, dist: dr.dist, stars: (dr.stars || []).slice(),
      scriptTitle: dr.script === "buy" && scriptQ > sc[2] ? "Owned script" : null,
      budgetAmt: est.budgetAmt,
      cost: est.cost,
      quality: S(est.quality + rint(-8, 8)),
      hype: S(est.hype + rint(-5, 5)),
      premiered: !1,
      title: pick(["The Last Light", "Midnight Harbor", "Broken Compass", "Silent Sky", "The Long Road", "Red Horizon", "Glass Empire", "Second Chance"]),
      year: currentYear(),
      status: "active",
      financeLabel: FINANCE[dr.finance][0],
    };
    d.starWants = !1;
    return p;
  }
  function confirmProject() {
    const d = D();
    const dr = d.draft || newDraft();
    const p = buildFromDraft();
    card({
      title: "Greenlight Project",
      lead: `'${esc(p.title)}' (${TYPES[p.type][0]}) is ready to approve.<br><br>Total cost ${money(p.cost)}. You pay ${money(dr.finance === "self" ? p.cost : dr.finance === "investor" ? Math.round(p.cost * 0.4) : Math.round(p.cost * 0.15))} now with ${esc(FINANCE[p.finance][0])}.`,
      rows: [["Quality estimate", p.quality + "/100"], ["Hype estimate", p.hype + "/100"], ["Your role", ROLE_LABEL[p.role]], ["Hired stars", (p.stars || []).map((x) => x.name).join(", ") || "None"]],
      choices: [
        ["Greenlight production", () => greenlight(p)],
        ["Back to project menu", startMenu],
        ["Cancel", () => { open(); }],
      ],
    });
  }
  function greenlight(p) {
    const d = D();
    const down = p.finance === "self" ? p.cost : p.finance === "investor" ? p.cost * 0.4 : p.cost * 0.15;
    if (d.funds < down) return card({ title: "Not enough funds", lead: `You need ${money(down)} for this financing option. Change financing or hire fewer stars first.`, choices: [["Back to project menu", startMenu], ["Company menu", open]] });
    d.funds -= down;
    if (p.script === "buy" && p.scriptTitle === "Owned script" && d.scripts.length) d.scripts.shift();
    if (!p.id) p.id = ++d.seq;
    if (!d.prods.includes(p)) d.prods.unshift(p);
    d.draft = null;
    if (p.role === "star" || p.role === "both") {
      const actor = (state.acting ||= { skill: 0, films: [], agent: null, coworkers: [], awards: [], did: {}, classAge: -1, classN: 0, aud: { age: -1, n: 0 }, board: null, seq: 0 });
      actor.films.push({ id: ++actor.seq, kind: "Movie", title: p.title, genre: "Drama", tier: "Lead", char: "Lead", studio: STAGES[d.stage], quality: p.quality, budget: p.budgetAmt, pay: Math.round(p.cost * 0.08), eps: 0, director: "You", signedAge: state.age, released: !1, paid: Math.round(p.cost * 0.08), seasons: 0, co: [], end: p.year + 1, grp: "Movies", role: "Lead", cast: [], bonus: 0 });
      state.money += Math.round(p.cost * 0.08);
      render();
    }
    sayIt(`My production company greenlit '${p.title}'.`);
    card({
      title: "Greenlit!",
      lead: `'${esc(p.title)}' is in production. You paid ${money(down)}.`,
      choices: [["Go to Current Productions", () => currentScreen()], ["Company menu", () => open()]],
    });
  }
  function currentScreen() {
    const acts = active();
    list("CURRENT PRODUCTIONS", acts.length ? acts.map((p) => {
      const b = BUDGETS[p.budget], t = TYPES[p.type];
      return row("p" + p.id, "emoji/1f39e-fe0f.png", p.title, `${t[0]} · ${b[0]} · ${p.dist} · quality ${p.quality} · hype ${p.hype}${p.visits ? ` · visits ${p.visits}` : ""}`);
    }) : [row("none", "emoji/1f4ac.png", "Nothing in production", "Start a new project from the company menu", !0)], (id) => {
      if (id === "none") return open();
      const p = D().prods.find((x) => "p" + x.id === id);
      if (p) projectCard(p);
    });
  }
  function projectCard(p) {
    const rows = [
      row("visit", "emoji/1f3ac.png", "Visit the Set", "Handle a production or casting event"),
      row("premiere", "emoji/1f3ac.png", "Attend Premiere", p.premiered ? "You already attended the premiere" : "Walk the red carpet and promote the project", p.premiered),
      row("mkt", "emoji/1f4e2.png", "Launch Marketing Campaign", `${money(Math.round(p.budgetAmt * 0.1))} · raises hype`),
      row("release", "emoji/1f39e-fe0f.png", "Release the project", "Release event, distribution and results"),
      row("cancel", "emoji/1f5d1-fe0f.png", "Cancel Production", "Lose the investment and some reputation"),
      row("back", "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiI+PHBhdGggZD0iTTExIDJMNSA4bDYgNiIgc3Ryb2tlPSIjODg4IiBzdHJva2Utd2lkdGg9IjIuNiIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9zdmc+", "Back", "Current productions"),
    ];
    if (!screenOpen(p.title.toUpperCase(), currentScreen)) return;
    sList.innerHTML = `<div class="row" style="height:auto"><div class="t"><b>${esc(p.title)}</b><span>${TYPES[p.type][0]} · ${BUDGETS[p.budget][0]} · ${esc(p.financeLabel)} · quality ${p.quality} · hype ${p.hype} · Your role: ${esc(p.role)}</span></div></div>` + rows.join("");
    sList.querySelectorAll("[data-pc]").forEach((el) => (el.onclick = () => {
      if (el.classList.contains("dis")) return;
      play("choice");
      const id = el.dataset.pc;
      if (id === "visit") setEvent(p);
      else if (id === "premiere") {
        p.premiered = !0;
        p.hype = S(p.hype + rint(6, 12)); D().rep = clamp(D().rep + 2, 0, 100);
        card({ title: "Premiere night", lead: `You attended the premiere of '${p.title}', posed for photos and gave interviews. Hype is up.`, choices: ["Walk the red carpet", "Give interviews"].map((x) => [x, () => card({ title: "Red carpet", lead: `The press loved your speech about '${p.title}'.`, choices: [["Back", () => projectCard(p)]] })]).concat([["Leave early", () => projectCard(p)]]) });
      }
      else if (id === "mkt") {
        const cost = Math.round(p.budgetAmt * 0.1);
        if (D().funds < cost) return card({ title: "Not enough funds", lead: `Marketing costs ${money(cost)}.`, choices: [["Back", () => projectCard(p)]] });
        D().funds -= cost; p.hype = S(p.hype + rint(6, 16) + (D().staff.pub ? 4 : 0)); p.marketing = (p.marketing || 0) + 1;
        card({ title: "Campaign launched", lead: "Billboards, trailers and social posts are out. Hype is up.", choices: [["Back", () => projectCard(p)]] });
      } else if (id === "release") release(p);
      else if (id === "cancel") {
        iosConfirm("Cancel production", `Cancel '${p.title}'? The money already spent is gone.`, () => {
          p.status = "cancelled"; D().rep = clamp(D().rep - 4, 0, 100);
          sayIt(`I cancelled the production of '${p.title}'.`);
          currentScreen();
        });
      } else currentScreen();
    }));
  }
  function setEvent(p) {
    if (p.visits >= 4) return card({ title: "Quiet on set", lead: "The shoot is running smoothly. No new problems today.", choices: [["Back", () => projectCard(p)]] });
    p.visits = (p.visits || 0) + 1;
    const events = [
      () => card({ title: "The Lead Actor Wants More Money", lead: "The lead actor has received another offer and is demanding a higher salary to remain in your production.", choices: [
        [`Pay the increased salary (${money(Math.round(p.cost * 0.06))})`, () => { p.cost += Math.round(p.cost * 0.06); p.quality = S(p.quality + 2); p.hype = S(p.hype + 3); noteBack(p, "The actor is happy and the shoot continues."); }],
        ["Negotiate a smaller raise", () => { if (chance(0.55 + (D().staff.ep ? 0.15 : 0))) { p.cost += Math.round(p.cost * 0.03); p.quality = S(p.quality + 1); noteBack(p, "You agreed on a smaller raise."); } else { p.quality = S(p.quality - 5); noteBack(p, "The actor stays, but tension hurts the performance."); } }],
        ["Replace the actor", () => { if (chance(0.6)) { p.quality = S(p.quality - 4); p.cost += Math.round(p.cost * 0.02); noteBack(p, "A replacement stepped in and the cast adjusted."); } else { p.quality = S(p.quality - 10); p.hype = S(p.hype - 5); noteBack(p, "The replacement did not fit and the press noticed."); } }],
      ] }),
      () => card({ title: "The Director Wants More Budget", lead: "Your director believes the project needs additional funding to achieve their vision.", choices: [
        [`Approve extra budget (${money(Math.round(p.budgetAmt * 0.12))})`, () => { p.cost += Math.round(p.budgetAmt * 0.12); p.quality = S(p.quality + 5); noteBack(p, "The director got the budget and the scenes look bigger."); }],
        ["Ask them to work with what they have", () => { if (chance(0.5)) { p.quality = S(p.quality - 3); noteBack(p, "They agreed, but some scenes feel smaller."); } else { p.quality = S(p.quality + 2); noteBack(p, "The limitations made the director more creative."); } }],
        ["Remove some expensive scenes", () => { p.cost = Math.round(p.cost * 0.95); p.quality = S(p.quality - 2); p.hype = S(p.hype - 2); noteBack(p, "Cutting scenes saved money but trimmed the story."); }],
      ] }),
      () => card({ title: "An Investor Wants Creative Control", lead: "A wealthy investor is interested in funding your next production, but wants influence over the final project.", choices: [
        ["Accept the investment", () => { D().funds += Math.round(p.cost * 0.15); p.quality = S(p.quality - 3); D().deals.push("Investor with creative control"); noteBack(p, "The investor added money and opinions."); }],
        ["Negotiate limited control", () => { if (chance(0.58 + (D().staff.ep ? 0.12 : 0))) { D().funds += Math.round(p.cost * 0.08); noteBack(p, "You got extra funds with limited input."); } else noteBack(p, "The investor walked away."); }],
        ["Reject the offer", () => { D().rep = clamp(D().rep + 2, 0, 100); noteBack(p, "You kept full creative freedom."); }],
      ] }),
      () => card({ title: "A Casting Surprise", lead: "An actor who walked in for a small role gives an audition that electrifies the room.", choices: [
        ["Expand their role", () => { p.quality = S(p.quality + 4); p.hype = S(p.hype + 2); noteBack(p, "The unknown actor was written into more scenes."); }],
        ["Keep the original plan", () => noteBack(p, "They played the small role wonderfully.")],
      ] }),
      () => card({ title: "A Crew Problem Delays the Shoot", lead: "A key department is behind schedule and the producer warns you about a delay.", choices: [
        ["Pay for extra crew", () => { p.cost += Math.round(p.budgetAmt * 0.05); noteBack(p, "The schedule got back on track."); }],
        ["Push the crew harder", () => { if (chance(0.5 + (D().staff.pm ? 0.2 : 0))) { p.quality = S(p.quality + 1); noteBack(p, "They pulled through on time."); } else { p.quality = S(p.quality - 4); p.cost += Math.round(p.budgetAmt * 0.04); noteBack(p, "The rushed shoot shows on screen."); } }],
      ] }),
      () => card({ title: "A Star Wants to Join", lead: "A famous actor heard about your project and wants a role, but their fee is high.", choices: [
        [`Sign them (${money(Math.round(p.cost * 0.15))})`, () => { if (chance(0.6 + (D().rep / 250))) { p.cost += Math.round(p.cost * 0.15); p.hype = S(p.hype + 8); p.quality = S(p.quality + 3); noteBack(p, "The star joined the cast and the press took notice."); } else noteBack(p, "Their schedule did not allow it."); }],
        ["Stay with the current cast", () => noteBack(p, "You kept the cast you had.")],
      ] }),
    ];
    pick(events)();
  }
  function noteBack(p, msg) {
    D().rep = clamp(D().rep + 1, 0, 100);
    card({ title: "Set update", lead: msg, choices: [["Back to project", () => projectCard(p)], ["Current productions", currentScreen]] });
  }
  function release(p) {
    const d = D(), t = TYPES[p.type], dir = DIST[p.dist], b = BUDGETS[p.budget];
    const releaseEvent = () => {
      const events = [
        () => card({ title: "A Streaming Platform Makes an Offer", lead: "A major streaming platform wants exclusive distribution rights to your upcoming movie.", choices: [
          ["Accept the deal", () => finishRelease(p, dir[1] * 1.15, 0.6, "The platform paid well and released it worldwide.")],
          ["Negotiate a better contract", () => { if (chance(0.55 + d.rep / 300)) finishRelease(p, dir[1] * 1.35, 0.62, "You negotiated a bigger payout and kept some rights."); else finishRelease(p, dir[1] * 0.9, 0.55, "The platform lowered the original offer."); }],
          ["Keep the theatrical release", () => finishRelease(p, dir[1] * 0.95, dir[2] + 0.08, "You kept the big-screen release.")],
        ] }),
        () => card({ title: "A Film Festival Wants Your Premiere", lead: "A prestigious festival invites your project for its world premiere.", choices: [
          ["Accept the festival premiere", () => finishRelease(p, dir[1] * 1.1, dir[2] + 0.15, "The festival premiere created huge word of mouth.")],
          ["Skip the festival", () => finishRelease(p, dir[1], dir[2], "You went straight to your planned release.")],
        ] }),
      ];
      pick(events)();
    };
    releaseEvent();
  }
  function finishRelease(p, distMult, distChance, distText) {
    const d = D(), type = TYPES[p.type];
    const staffBonus = (d.staff.pub ? 3 : 0) + (d.staff.pm ? 3 : 0) + (d.staff.cd ? 2 : 0) + (d.staff.scout ? 2 : 0);
    const quality = S(p.quality + staffBonus + rint(-12, 12));
    const score = quality + p.hype * 0.5 + d.rep * 0.2;
    let mult = 0.7 + (score - 60) / 55 + (chance(distChance) ? 0.35 : -0.1) + rint(-10, 25) / 100;
    if (score >= 105) mult += 0.8; else if (score >= 85) mult += 0.35;
    mult = Math.max(0.25, mult) * distMult * (p.finance === "studio" ? 0.9 : 1);
    const revenue = Math.round(p.cost * mult);
    const profit = revenue - p.cost;
    d.funds += Math.round(revenue * (p.finance === "self" ? 1 : p.finance === "investor" ? 0.5 : 0.25));
    d.rep = clamp(d.rep + (score >= 95 ? 8 : score >= 75 ? 4 : score < 50 ? -3 : 1), 0, 100);
    p.released = true; p.result = score; p.revenue = revenue; p.profit = profit; p.finalQuality = quality;
    const entry = { id: p.id, title: p.title, type: type[0], year: currentYear(), quality, revenue, profit, score, dist: p.dist, seasons: 1 };
    d.cat.unshift(entry);
    if (p.role === "star" || p.role === "both") { try { if (state.art) { if (state.art.fameOn) state.art.fame = clamp((state.art.fame || 0) + (score >= 85 ? 4 : 1), 0, 100); else if (score >= 80) { state.art.fameOn = true; state.art.fame = 8; } } } catch {} }
    sayIt(`My production company released '${p.title}'. It took ${money(revenue)}.`);
    const hit = score >= 95 || mult >= 2.5;
    render();
    card({
      title: `Release: ${p.title}`,
      lead: `${esc(distText)}<br><br>Final quality ${quality}/100 · Hype ${p.hype}/100.<br>Revenue ${money(revenue)} · ${profit >= 0 ? "Profit" : "Loss"} ${money(Math.abs(profit))}.`,
      rows: [["Company Reputation", d.rep + "/100"], ["Company Funds", money(d.funds)], ["Your Role", p.role]],
      choices: hit ? [["Ride the hit", () => careerEvent(entry)]] : [["Continue", () => open()]],
    });
  }
  function careerEvent(entry) {
    const d = D();
    card({
      title: "Your Production Becomes a Huge Hit", surprise: !0,
      lead: `'${esc(entry.title)}' has become a worldwide success. Several companies are interested in working with you.`,
      choices: [
        ["Announce a sequel", () => { const p = { id: ++d.seq, type: "feature", script: "original", director: "promising", budget: "med", cast: "known", role: "ep", finance: "investor", dist: "theatrical", title: entry.title + " 2", year: currentYear(), status: "active", quality: 58, hype: 45, budgetAmt: Math.round(BUDGETS.med[1] * loc(1)), cost: Math.round(BUDGETS.med[1] * 1.5 * loc(1)), financeLabel: "Private investor" }; d.prods.unshift(p); d.rep = clamp(d.rep + 4, 0, 100); card({ title: "Sequel announced", lead: `'${p.title}' is greenlit with built-in hype.`, choices: [["Current Productions", currentScreen], ["Company menu", open]] }); }],
        ["Start a completely new project", () => startProject()],
        ["Sell the sequel rights", () => { const cash = Math.round(entry.revenue * 0.45); d.funds += cash; d.rep = clamp(d.rep + 2, 0, 100); card({ title: "Sequel rights sold", lead: `Another studio paid ${money(cash)} for the sequel rights.`, choices: [["Continue", open]] }); }],
        ["Sign a long-term streaming deal", () => { const cash = Math.round(entry.revenue * 0.3); d.funds += cash; d.deals.push("Streaming output deal"); card({ title: "Streaming deal signed", lead: `A platform paid ${money(cash)} for a long-term deal with your company.`, choices: [["Continue", open]] }); }],
      ],
    });
  }
  function staffScreen() {
    const d = D();
    const rows = Object.entries(STAFF).map(([k, v]) => {
      const st = d.staff[k];
      const left = st && "object" === typeof st && st.yrs ? ` · ${st.yrs} year${st.yrs === 1 ? "" : "s"} left` : "";
      return row("s_" + k, "emoji/1f465.png", v[0], st ? "Hired · " + v[2] + left : `${money(v[1])} for 3 years · ${v[2]}`);
    });
    rows.push(row("script", "emoji/1f4dd.png", "Buy Script Rights", `${d.scripts.length} owned · buy a script for a future project`));
    rows.push(row("actor", "emoji/1f31f.png", "Sign an Actor", `${d.actors.length} signed · exclusive acting talent for future projects`));
    rows.push(row("back", "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiI+PHBhdGggZD0iTTExIDJMNSA4bDYgNiIgc3Ryb2tlPSIjODg4IiBzdHJva2Utd2lkdGg9IjIuNiIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9zdmc+", "Back", "Company menu"));
    list("STAFF & TALENT", rows, (id) => {
      if (id === "back") return open();
      if (id === "script") {
        const cost = loc(rint(30000, 90000)), q = rint(45, 95);
        if (d.funds < cost) return card({ title: "Not enough funds", lead: `The script rights cost ${money(cost)}.`, choices: [["Back", staffScreen]] });
        d.funds -= cost; const title = pick(["The Long Night", "Paper Kings", "Hidden Current", "Last Signal", "Blue Winter", "The Glass House"]);
        d.scripts.push({ title, q });
        card({ title: "Script rights bought", lead: `You bought '${title}' (quality ${q}).`, choices: [["Back", staffScreen]] });
        return;
      }
      if (id === "actor") {
        const cost = loc(rint(40000, 120000));
        if (d.funds < cost) return card({ title: "Not enough funds", lead: `Signing this actor costs ${money(cost)}.`, choices: [["Back", staffScreen]] });
        const name = `${pick(["Alex", "Maya", "Jordan", "Elena", "Marco", "Nina", "Theo", "Sofia"])} ${pick(["Vega", "Cross", "Lane", "Reyes", "Cole", "Hart", "Stone", "Reed"])}`;
        d.funds -= cost; d.actors.push({ name, from: currentYear() }); d.rep = clamp(d.rep + 3, 0, 100);
        card({ title: "Actor signed", lead: `${name} signed with your company. Their presence improves future projects.`, choices: [["Back", staffScreen]] });
        return;
      }
      const k = id.slice(2), v = STAFF[k];
      if (!v) return;
      if (d.staff[k]) return card({ title: v[0], lead: `${v[0]} is already working exclusively with your company.`, choices: [["Back", staffScreen]] });
      const pay = v[1];
      if (d.funds < pay) return card({ title: "Not enough funds", lead: `${v[0]} costs ${money(pay)} for a 3-year contract.`, choices: [["Back", staffScreen]] });
      d.funds -= pay; d.staff[k] = { name: v[0], yrs: 3 }; d.rep = clamp(d.rep + 2, 0, 100);
      card({ title: "Hired", lead: `${v[0]} joined your company on a 3-year exclusive contract. ${v[2]}.`, choices: [["Back", staffScreen]] });
    });
  }
  function dealsScreen() {
    const d = D();
    const rows = [
      row("inv", "emoji/1f4b0.png", "Find a private investor", "Raise funds for the company"),
      row("studio", "emoji/1f3e2.png", "Studio financing deal", "Cash advance in exchange for a share of future profits"),
      row("stream", "emoji/1f4fa.png", "Streaming output deal", "Sell future distribution to a platform"),
      row("catalog", "emoji/1f4bc.png", "Sell catalogue rights", "A platform buys rights to your whole library"),
      row("script", "emoji/1f4dd.png", "Buy Script Rights", `${d.scripts.length} owned · buy a script for a future project`),
      row("mark", "emoji/1f4f1.png", "Marketing deals", "Promote your company for a reputation boost"),
      row("back", "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiI+PHBhdGggZD0iTTExIDJMNSA4bDYgNiIgc3Ryb2tlPSIjODg4IiBzdHJva2Utd2lkdGg9IjIuNiIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9zdmc+", "Back", "Company menu"),
    ];
    list("DEALS & FINANCING", rows, (id) => {
      if (id === "back") return open();
      if (id === "inv") { const cash = loc(rint(80000, 250000)); d.funds += cash; d.deals.push("Private investor"); card({ title: "Investor found", lead: `An investor put ${money(cash)} into your company.`, choices: [["Back", dealsScreen]] }); }
      else if (id === "studio") { if (!chance(0.55 + d.rep / 250)) return card({ title: "No deal", lead: "No studio wants to finance you right now.", choices: [["Back", dealsScreen]] }); const cash = loc(rint(150000, 400000)); d.funds += cash; d.deals.push("Studio financing"); card({ title: "Studio deal", lead: `A studio advanced ${money(cash)} for a share of your future profits.`, choices: [["Back", dealsScreen]] }); }
      else if (id === "stream") { if (!chance(0.45 + d.rep / 250)) return card({ title: "No deal", lead: "The platform passed on the offer.", choices: [["Back", dealsScreen]] }); const cash = loc(rint(200000, 600000)); d.funds += cash; d.deals.push("Streaming output deal"); card({ title: "Output deal", lead: `The platform paid ${money(cash)} for your future releases.`, choices: [["Back", dealsScreen]] }); }
      else if (id === "catalog") { if (!d.cat.length) return card({ title: "Empty catalogue", lead: "Release at least one project first.", choices: [["Back", dealsScreen]] }); const cash = d.cat.reduce((s, x) => s + Math.round(x.revenue * 0.25), 0); d.funds += cash; card({ title: "Catalogue sold", lead: `A platform bought the rights to your catalogue for ${money(cash)}.`, choices: [["Back", dealsScreen]] }); }
      else if (id === "script") { const cost = loc(rint(30000, 90000)), q = rint(45, 95); if (d.funds < cost) return card({ title: "Not enough funds", lead: `The script rights cost ${money(cost)}.`, choices: [["Back", dealsScreen]] }); d.funds -= cost; d.scripts.push({ title: pick(["Red Harvest", "Silent Partner", "The Other Side", "Night Tax", "Paper Moon"]), q }); return card({ title: "Script rights bought", lead: `You own a new script (quality ${q}). Use Buy a Script on your next project.`, choices: [["Back", dealsScreen]] }); }
      else if (id === "mark") { const cost = loc(20000); if (d.funds < cost) return card({ title: "Not enough funds", lead: `A marketing push costs ${money(cost)}.`, choices: [["Back", dealsScreen]] }); d.funds -= cost; d.rep = clamp(d.rep + rint(2, 5), 0, 100); return card({ title: "Marketing push", lead: "Trade press and social media covered your company. Reputation is up.", choices: [["Back", dealsScreen]] }); }
    });
  }
  function distScreen() {
    const d = D();
    const rows = [row("sell", "emoji/1f4b5.png", "Sell distribution rights", "Sell the rights to a released project"), row("back", "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiI+PHBhdGggZD0iTTExIDJMNSA4bDYgNiIgc3Ryb2tlPSIjODg4IiBzdHJva2Utd2lkdGg9IjIuNiIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9zdmc+", "Back", "Company menu")];
    list("DISTRIBUTION", rows, (id) => {
      if (id === "back") return open();
      if (!d.cat.length) return card({ title: "Nothing to distribute", lead: "Release a project first.", choices: [["Back", distScreen]] });
      const e = pick(d.cat), cash = Math.round(e.revenue * 0.2);
      d.funds += cash; d.rep = clamp(d.rep + 1, 0, 100);
      card({ title: "Distribution rights sold", lead: `You sold the distribution rights to '${e.title}' for ${money(cash)}.`, choices: [["Back", distScreen]] });
    });
  }
  function filmography() {
    const d = D();
    const rows = d.cat.length ? d.cat.map((e) => row("c" + e.id, "emoji/1f3ac.png", `${e.title} (${e.year})`, `${e.type} · quality ${e.quality} · revenue ${money(e.revenue)} · ${e.profit >= 0 ? "profit" : "loss"} ${money(Math.abs(e.profit))}`)) : [row("none", "emoji/1f4ac.png", "No releases yet", "Produce and release your first project", !0)];
    rows.push(row("renew", "emoji/1f501.png", "Renew a Series", "Renew one of your TV series for another season"));
    rows.push(row("back", "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiI+PHBhdGggZD0iTTExIDJMNSA4bDYgNiIgc3Ryb2tlPSIjODg4IiBzdHJva2Utd2lkdGg9IjIuNiIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9zdmc+", "Back", "Company menu"));
    list("COMPANY FILMOGRAPHY", rows, (id) => {
      if (id === "back") return open();
      if (id === "renew") {
        const shows = d.cat.filter((x) => /TV Series|Limited Series/.test(x.type));
        if (!shows.length) return card({ title: "No series yet", lead: "Release a TV or limited series first.", choices: [["Back", filmography]] });
        const e = shows.slice().sort((a, b) => b.score - a.score)[0];
        if (!chance(clamp(0.35 + e.score / 160, 0.2, 0.9))) return card({ title: "Renewal denied", lead: `The network passed on another season of '${e.title}' this year.`, choices: [["Back", filmography]] });
        e.seasons = (e.seasons || 1) + 1; const cash = Math.round(e.revenue * 0.3); d.funds += cash; d.rep = clamp(d.rep + 3, 0, 100);
        return card({ title: `Season ${e.seasons} ordered`, lead: `'${e.title}' was renewed for season ${e.seasons} and earned ${money(cash)}.`, choices: [["Back", filmography]] });
      }
      const e = d.cat.find((x) => "c" + x.id === id);
      if (!e) return;
      if (e.seasons > 1) return card({ title: e.title, lead: `Season ${e.seasons} is already in the catalogue.`, choices: [["Back", filmography]] });
      if (/TV Series|Limited Series/.test(e.type) && chance(0.5)) { e.seasons = 2; d.funds += Math.round(e.revenue * 0.3); d.rep = clamp(d.rep + 2, 0, 100); card({ title: "Renewed for a second season", lead: `'${e.title}' got a second season and earned ${money(Math.round(e.revenue * 0.3))}.`, choices: [["Back", filmography]] }); }
      else card({ title: "Renewal talks", lead: `'${e.title}' was not renewed this year.`, choices: [["Back", filmography]] });
    });
  }
  function expand() {
    const d = D();
    if (d.stage >= 2) return card({ title: "Major Production Company", lead: "Your company is already one of the biggest in the business.", choices: [["Back", open]] });
    const cost = STAGE_COST[d.stage + 1], needRep = d.stage === 0 ? 30 : 60;
    card({
      title: "Expand Company",
      lead: `Next stage: ${STAGES[d.stage + 1]}.<br>Cost ${money(cost)} · reputation needed ${needRep}.`,
      rows: [["Funds", money(d.funds)], ["Reputation", d.rep + "/100"]],
      choices: [
        ["Expand the company", () => { if (d.funds < cost) return card({ title: "Not enough funds", lead: `You need ${money(cost)}.`, choices: [["Back", open]] }); if (d.rep < needRep) return card({ title: "Not enough reputation", lead: `You need reputation ${needRep}.`, choices: [["Back", open]] }); d.funds -= cost; d.stage++; sayIt(`My company grew into an ${STAGES[d.stage]}.`); card({ title: "Company expanded", lead: `You now run an ${STAGES[d.stage]}.`, choices: [["Continue", open]] }); }],
        ["Acquire another company", () => { const cash = loc(rint(60000, 180000)); if (d.funds < cash) return card({ title: "Not enough funds", lead: `Acquiring a small company costs ${money(cash)}.`, choices: [["Back", open]] }); d.funds -= cash; d.rep = clamp(d.rep + 4, 0, 100); d.funds += Math.round(cash * 0.4); card({ title: "Company acquired", lead: "You bought a smaller studio, absorbed its team and gained reputation.", choices: [["Continue", open]] }); }],
        ["Back", () => open()],
      ],
    });
  }
  // Entry in Occupation > Special Careers
  const wrap = () => {
    if (typeof window.openSpecialCareers !== "function") return;
    const orig = window.openSpecialCareers;
    window.openSpecialCareers = function () {
      const out = orig.apply(this, arguments);
      try {
        if (typeof sList !== "undefined" && sList && !sList.querySelector('[data-pack="production-company"]') && typeof sTitle !== "undefined" && sTitle.textContent === "SPECIAL CAREERS") {
          const html = `<div class="row sp-pack" data-pack="production-company"><img src="${ICON}" alt=""><div class="t"><b>Production Company</b><span>Found your own studio and produce films and series</span></div>${chev()}</div>`;
          const anchor = sList.querySelector('[data-pack="director"]') || sList.querySelector('[data-pack="fighter"]') || sList.querySelector(".sp-pack");
          anchor ? anchor.insertAdjacentHTML("afterend", html) : sList.insertAdjacentHTML("beforeend", html);
          const el = sList.querySelector('[data-pack="production-company"]');
          if (el) el.onclick = () => (play("choice"), open());
        }
      } catch (e) { console.warn("[pc] menu", e); }
      return out;
    };
  };
  function pcTick() {
    // no year events for players who never opened their production company
    if (!state.pc || !state.pc.started) return;
    const d = D();
    // Staff contracts last several years; when they expire you must hire again.
    Object.keys(d.staff).forEach((k) => {
      const st = d.staff[k];
      if (st && "object" === typeof st && st.yrs) { st.yrs--; if (st.yrs <= 0) delete d.staff[k]; }
    });
    const show = (fn) => show_(fn);
    if (d.actors.length && chance(0.12)) {
      const a = pick(d.actors); d.rep = clamp(d.rep + 3, 0, 100); d.funds += loc(rint(20000, 80000));
      show(() => card({ title: "A star is born", lead: `The actor ${a.name}, discovered by your company, has become a big star. Offers are pouring in and the company's reputation grows.`, choices: [["Continue", () => {}]] }));
    }
    if (!chance(0.42)) return;
    const evs = [
      () => { const q = rint(86, 98), title = pick(["The Quiet Storm", "Blackwater", "The Last Letter", "Crown of Dust"]); d.scripts.push({ title, q }); show(() => card({ title: "An unknown writer knocks", lead: `An unknown screenwriter sends you an extraordinary script called '${title}' (quality ${q}). You buy the rights for a small fee and add it to your script shelf.`, choices: [["Great", () => {}]] })); },
      () => { d.starWants = !0; show(() => card({ title: "A famous star wants in", lead: "A famous actor wants to star in your next production. Your next project gets a casting and hype boost.", choices: [["Excellent", () => {}]] })); },
      () => { if (!d.staff.dir || !chance(0.5)) return; show(() => card({ title: "A rival tries to poach your director", lead: "Another production company offers your star director a big contract.", choices: [["Match the offer", () => { const cost = loc(60000); if (d.funds >= cost) { d.funds -= cost; card({ title: "Director stays", lead: "You matched the offer and kept your director.", choices: [["OK", () => {}]] }); } else { delete d.staff.dir; card({ title: "Director leaves", lead: "You could not match the offer and lost your director.", choices: [["OK", () => {}]] }); } }], ["Let them go", () => { delete d.staff.dir; d.rep = clamp(d.rep - 2, 0, 100); card({ title: "Director leaves", lead: "The rival company signed your director.", choices: [["OK", () => {}]] }); }]] })); },
      () => { if (!d.cat.length) return; const e = pick(d.cat); d.rep = clamp(d.rep + 5, 0, 100); d.funds += loc(25000); show(() => card({ title: "A major nomination", lead: `'${e.title}' received an important award nomination. The industry is talking about your company.`, choices: [["Celebrate", () => {}]] })); },
      () => { const p = pick(active()); if (!p) return; show(() => card({ title: "Your project loses its distributor", lead: `The distributor for '${p.title}' pulls out of the deal.`, choices: [["Find another distributor", () => { if (chance(0.55 + d.rep / 250)) card({ title: "New distributor", lead: "Another distributor stepped in with a smaller deal.", choices: [["OK", () => {}]] }); else { p.hype = S(p.hype - 10); p.dist = "festival"; card({ title: "No distributor", lead: "The project will have to rely on festivals now.", choices: [["OK", () => {}]] }); } }], ["Pay to keep them", () => { const cost = loc(40000); if (d.funds >= cost) { d.funds -= cost; card({ title: "Deal saved", lead: "You paid the distributor to stay.", choices: [["OK", () => {}]] }); } else card({ title: "Deal lost", lead: "You could not afford to save the deal.", choices: [["OK", () => {}]] }); }]] })); },
      () => { const shows = d.cat.filter((x) => /TV Series|Limited Series/.test(x.type)); if (!shows.length) return; const e = pick(shows); e.seasons = (e.seasons || 1) + 1; d.funds += Math.round(e.revenue * 0.25); show(() => card({ title: "A series gets another season", lead: `'${e.title}' was renewed for season ${e.seasons}.`, choices: [["Great", () => {}]] })); },
      () => { if (!d.cat.length) return; const e = d.cat.slice().sort((a, b) => a.profit - b.profit)[0]; if (e.profit >= 0) return; d.rep = clamp(d.rep - 4, 0, 100); show(() => card({ title: "Investors lose confidence", lead: `The failure of '${e.title}' made investors nervous. The company lost reputation and some funding.`, choices: [["OK", () => {}]] })); },
      () => { if (!d.cat.length) return; const cash = d.cat.reduce((s, x) => s + Math.round(x.revenue * 0.35), 0); show(() => card({ title: "A platform wants your whole catalogue", lead: `A streaming platform offers ${money(cash)} for the rights to your entire catalogue.`, choices: [["Sell the catalogue", () => { d.funds += cash; card({ title: "Catalogue sold", lead: `The platform paid ${money(cash)}.`, choices: [["OK", () => {}]] }); }], ["Keep the catalogue", () => { d.rep = clamp(d.rep + 2, 0, 100); card({ title: "Catalogue kept", lead: "You keep full control of your library.", choices: [["OK", () => {}]] }); }]] })); },
      () => { const e = d.cat.slice().sort((a, b) => a.year - b.year)[0]; if (!e || currentYear() - e.year < 8) return; const cash = Math.round(e.revenue * 0.2); d.funds += cash; d.rep = clamp(d.rep + 3, 0, 100); show(() => card({ title: "An old film becomes popular", lead: `Your old film '${e.title}' found a new audience years later and earned ${money(cash)}.`, choices: [["Wonderful", () => {}]] })); },
      () => { const a = { name: `${pick(["Alex", "Maya", "Jordan", "Elena", "Marco", "Nina"])} ${pick(["Vega", "Cross", "Lane", "Reyes", "Cole", "Hart"])}`, from: currentYear() }; d.actors.push(a); d.rep = clamp(d.rep + 2, 0, 100); show(() => card({ title: "An actor discovered by your company becomes a star", lead: `${a.name} got their first big break in one of your productions and is now a star.`, choices: [["Great", () => {}]] })); },
    ];
    pick(evs)();
  }
  const show_ = (fn) => { try { typeof queuePopup === "function" ? queuePopup(fn) : fn(); } catch { fn(); } };
  const boot = () => {
    if (typeof state === "undefined" || typeof jCard !== "function" || typeof sList === "undefined" || typeof openSpecialCareers !== "function") return setTimeout(boot, 100);
    wrap();
    const ageBtn = document.getElementById("ageBtn");
    if (ageBtn) ageBtn.addEventListener("click", () => setTimeout(() => { try { if (state.pc && state.pc.started) pcTick(); } catch (e) { console.warn("[pc] tick", e); } }, 900));
    console.log("[pc] loaded");
  };
  window.PC = { open, state: D };
  boot();
})();
