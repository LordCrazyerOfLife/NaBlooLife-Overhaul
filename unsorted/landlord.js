/* [base] Landlord for NaBlooLife.
 *
 * Assets -> Landlord (replaces the old "coming soon" row). Rent out the houses you own:
 *  - Every property has a yearly switch: rent it out or leave it empty. You can flip it any time.
 *  - Applicants show up at Age up (credit checks, accept or reject), a tenant has a lease, satisfaction and a type.
 *  - Rent is paid monthly, lost months when a tenant is late or leaves; rent too high/low changes demand and mood.
 *  - Maintenance: yearly issues (roof, boiler, mold, wiring...), hidden ones only an inspection finds; contractor,
 *    cheap handyman or DIY; ignoring them drops condition, mood and can end in a lawsuit.
 *  - Tenant activities: chat, inspect, change rent, evict, cash for keys. Optional property manager and insurance.
 *  - ~18 random events (late rent, party, noise, pets, burst pipe, fire, burglary, illegal activity, squatters...).
 *
 * State: p.ll = { mode:"rent"|"off", rent, tenant, issues[], mgr, ins, lost, vacYears, earned } on every property;
 * state.landlord = { tickAge, total }. Debug: FL_LAND.open(), FL_LAND.tick(), FL_LAND.event(p, "late"), FL_LAND.EVENTS.
 */
(() => {
  "use strict";
  if (window.FL_LAND) return;

  const rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const warn = (w, e) => console.warn("[landlord] " + w, e);
  const usdf = (n) => {
    try {
      return usd(n);
    } catch {
      return "$" + Math.round(n).toLocaleString("en-US");
    }
  };
  const r10 = (n) => Math.max(10, Math.round(n / 10) * 10);
  const r50 = (n) => Math.max(50, Math.round(n / 50) * 50);

  // ------------------------------------------------------------------ data
  const FIRST = [FL_I18N.L("SIM_SWAPPING_MARCUS"), FL_I18N.L("MAFIA_ELENA"), FL_I18N.L("LANDLORD_TYRONE"), FL_I18N.L("LANDLORD_PRIYA"), FL_I18N.L("FIGHTER_JAKE"), FL_I18N.L("MAFIA_SOFIA"), FL_I18N.L("MAFIA_DMITRI"), FL_I18N.L("LANDLORD_AALIYAH"), FL_I18N.L("CHURCH_CARLOS"), FL_I18N.L("MAFIA_MEI"), FL_I18N.L("LANDLORD_BRANDON"), FL_I18N.L("LANDLORD_FATIMA"), FL_I18N.L("MAFIA_LIAM"), FL_I18N.L("LANDLORD_NIA"), FL_I18N.L("MAFIA_HECTOR"), FL_I18N.L("LANDLORD_GRACE"), FL_I18N.L("LANDLORD_OMAR"), FL_I18N.L("LANDLORD_CHLOE"), FL_I18N.L("MAFIA_WEI"), FL_I18N.L("LANDLORD_JASMINE"), FL_I18N.L("LANDLORD_TOMAS"), FL_I18N.L("LANDLORD_INGRID"), FL_I18N.L("LANDLORD_ANDRE"), FL_I18N.L("MAFIA_YUKI"), FL_I18N.L("MAFIA_ROSA"), FL_I18N.L("LANDLORD_KOFI"), FL_I18N.L("BUSINESSES_AND_HANNAH"), FL_I18N.L("LANDLORD_LUCA"), FL_I18N.L("LANDLORD_IMANI"), FL_I18N.L("ADOPTION_SAM")];
  const LAST = [FL_I18N.L("LANDLORD_ALVAREZ"), FL_I18N.L("HEALTH_AND_NGUYEN"), FL_I18N.L("HEALTH_AND_BROOKS"), FL_I18N.L("HEALTH_AND_PATEL"), FL_I18N.L("HEALTH_AND_KOWALSKI"), FL_I18N.L("HEALTH_AND_OKAFOR"), FL_I18N.L("CHURCH_REYES"), FL_I18N.L("BUSINESSES_AND_SULLIVAN"), FL_I18N.L("CHURCH_TANAKA"), FL_I18N.L("HEALTH_AND_MOREAU"), FL_I18N.L("LANDLORD_DUBOIS"), FL_I18N.L("CHURCH_HADDAD"), FL_I18N.L("LANDLORD_WHITAKER"), FL_I18N.L("CHURCH_CASTILLO"), FL_I18N.L("HEALTH_AND_LINDQVIST"), FL_I18N.L("LANDLORD_FOSTER"), FL_I18N.L("CHURCH_BIANCHI"), FL_I18N.L("LANDLORD_MENSAH"), FL_I18N.L("KID_EVENTS_PARK"), FL_I18N.L("SIM_SWAPPING_RIVERA"), FL_I18N.L("LANDLORD_NOVAK"), FL_I18N.L("BUSINESSES_AND_HUGHES"), FL_I18N.L("CHURCH_SANTOS"), FL_I18N.L("CHURCH_ADEYEMI")];
  const KINDS = [
    { k: FL_I18N.L("LANDLORD_YOUNG_PROFESSIONAL"), rely: 72, tidy: 65, w: 3, claim: FL_I18N.L("LANDLORD_WORKS_IN_TECH") },
    { k: FL_I18N.L("LANDLORD_FAMILY_WITH_KIDS"), rely: 68, tidy: 55, w: 3, claim: FL_I18N.L("LANDLORD_TWO_INCOMES") },
    { k: FL_I18N.L("JOBS_AND_COLLEGE_STUDENT"), rely: 48, tidy: 42, w: 2, claim: FL_I18N.L("LANDLORD_PARENTS_CO_SIGN") },
    { k: "retiree", rely: 86, tidy: 82, w: 1.5, claim: FL_I18N.L("LANDLORD_PENSION_AND_SAVINGS") },
    { k: "couple", rely: 72, tidy: 70, w: 2.5, claim: FL_I18N.L("LANDLORD_BOTH_EMPLOYED") },
    { k: FL_I18N.L("LANDLORD_GROUP_OF_ROOMMATES"), rely: 52, tidy: 46, w: 2, claim: FL_I18N.L("LANDLORD_SPLITTING_THE_RENT") },
    { k: FL_I18N.L("LANDLORD_REMOTE_WORKER"), rely: 76, tidy: 72, w: 2, claim: FL_I18N.L("LANDLORD_FULLY_REMOTE_JOB") },
    { k: FL_I18N.L("LANDLORD_SHADY_TENANT"), rely: 28, tidy: 28, w: 0.7, claim: FL_I18N.L("LANDLORD_SELF_EMPLOYED_CASH_ONLY"), disguise: true },
  ];
  // [name, base cost, severity 1-3]
  const ISSUES = [
    [FL_I18N.L("LANDLORD_LEAKY_ROOF"), 4500, 3],
    [FL_I18N.L("LANDLORD_BROKEN_WATER_HEATER"), 1400, 2],
    [FL_I18N.L("LANDLORD_CLOGGED_PLUMBING"), 600, 1],
    [FL_I18N.L("LANDLORD_BROKEN_AIR_CONDITIONING"), 3200, 2],
    [FL_I18N.L("LANDLORD_MOLD_IN_THE_BATHROOM"), 2200, 3],
    [FL_I18N.L("LANDLORD_PEST_INFESTATION"), 700, 2],
    [FL_I18N.L("LANDLORD_FAULTY_WIRING"), 2800, 3],
    [FL_I18N.L("LANDLORD_DEAD_APPLIANCE"), 800, 1],
    [FL_I18N.L("LANDLORD_CRACKED_WINDOWS"), 900, 1],
    [FL_I18N.L("LANDLORD_FOUNDATION_CRACK"), 7500, 3],
    [FL_I18N.L("LANDLORD_BROKEN_GARAGE_DOOR"), 1200, 1],
    [FL_I18N.L("LANDLORD_SEWER_BACKUP"), 3500, 3],
    [FL_I18N.L("LANDLORD_HEATER_FAILURE"), 2600, 2],
    [FL_I18N.L("LANDLORD_ROTTING_DECK"), 3000, 2],
  ];

  // ------------------------------------------------------------------ state
  const G = () => {
    if (!state.landlord || typeof state.landlord !== "object") state.landlord = {};
    state.landlord.tickAge ??= -1;
    state.landlord.total ??= 0;
    return state.landlord;
  };
  const enabled = () => !state.dead && state.era !== "1800s" && typeof state !== "undefined" && (state.props || []).some((p) => !p.old && !p.royal);
  const props = () => (state.props || []).filter((p) => !p.old && !p.royal);
  const LL = (p) => {
    p.ll ||= {};
    const L = p.ll;
    L.mode ??= "off";
    L.tenant ??= null;
    L.issues ||= [];
    L.lost ??= 0;
    L.vacYears ??= 0;
    L.earned ??= 0;
    L.mgr ??= false;
    L.ins ??= false;
    return L;
  };
  const value = (p) => Math.round(p.price * (0.8 + p.cond / 250));
  const market = (p) => r10(value(p) * 0.0055 * (0.8 + p.cond / 500));
  const rentOf = (p) => LL(p).rent || market(p);
  const scale = (p) => Math.pow(cl(value(p) / 200000, 0.35, 8), 0.78);
  const bank = () => (typeof bankTotal === "function" ? bankTotal() : Number(state.money) || 0);
  const refresh = () => {
    try {
      renderStats();
    } catch {}
  };
  const spend = (n) => {
    n = Math.round(n);
    if (n <= 0) return true;
    if (bank() < n) return false;
    let left = n;
    const cash = Math.min(Number(state.money) || 0, left);
    state.money -= cash;
    left -= cash;
    for (const a of state.bankAccts || []) {
      if (left <= 0) break;
      const t = Math.min(a.bal || 0, left);
      a.bal -= t;
      left -= t;
    }
    refresh();
    return true;
  };
  const earn = (n) => {
    state.money = (Number(state.money) || 0) + Math.round(n);
    refresh();
  };
  const note = (t, m, cb) => notice(t, m, cb || null, true);
  const logLine = (s) => {
    try {
      say(s);
    } catch {}
  };
  const heat = (d) => {
    try {
      if (window.FL_RICH) {
        const r = FL_RICH.state();
        r.heat = cl((r.heat || 0) + d);
      }
    } catch {}
  };
  const mood = (n, txt) => {
    try {
      if (typeof fx === "function") fx({ Happiness: n }, txt || "");
    } catch {}
  };
  const addr = (p) => esc(p.addr || p.name);
  const nm = (p) => esc(p.name || "property");
  // insurance covers most of the damage
  const dmg = (p, n) => Math.round(LL(p).ins ? n * 0.25 : n);

  // ------------------------------------------------------------------ tenants
  function makeTenant(p, careful) {
    let pool = KINDS;
    if (careful) pool = KINDS.filter((k) => !k.disguise || rnd() < 0.2);
    const tot = pool.reduce((s, k) => s + k.w, 0);
    let x = rnd() * tot;
    let kind = pool[0];
    for (const k of pool) {
      x -= k.w;
      if (x <= 0) {
        kind = k;
        break;
      }
    }
    const rely = cl(kind.rely + ri(-14, 14));
    return {
      name: `${pick(FIRST)} ${pick(LAST)}`,
      kind: kind.k,
      claim: kind.claim,
      shady: !!kind.disguise,
      rely,
      tidy: cl(kind.tidy + ri(-14, 14)),
      sat: ri(55, 75),
      lease: ri(1, 3),
      since: state.age,
      chat: -1,
      pet: false,
      extra: 0,
      income: Math.round(rentOf(p) * (1.8 + (rely / 100) * 2.6 + rnd() * 0.5)),
    };
  }
  const credit = (r) => (r >= 78 ? FL_I18N.L("ERA_ACTIVITIES_EXCELLENT") : r >= 62 ? FL_I18N.L("WEB_AND_GOOD") : r >= 45 ? FL_I18N.L("WEB_AND_FAIR") : FL_I18N.L("ERA_ACTIVITIES_POOR"));
  const satLabel = (s) => (s >= 75 ? FL_I18N.L("JOBS_AND_HAPPY") : s >= 55 ? FL_I18N.L("FIGHTER_CONTENT") : s >= 35 ? FL_I18N.L("LANDLORD_ANNOYED") : FL_I18N.L("RELATIONSHIPS_AND_FURIOUS"));
  const tdesc = (t) => `${esc(t.name)} (${esc(t.kind === "shady tenant" ? "self-employed" : t.kind)})`;

  // ------------------------------------------------------------------ UI helpers
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const imgOf = (p) => `houses/${p.sprite}.png`;
  const row = (data, ic, t, s) =>
    `<div class="row" ${data}>${ic ? `<img src="${ic}" alt="" style="object-fit:contain">` : ""}<div class="t"><b>${t}</b><span>${s}</span></div>${chev()}</div>`;
  const openScreen = (title, back, html) => {
    sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = back;
    sList.innerHTML = html;
    sList.scrollTop = 0;
    screen.classList.add("open");
  };
  const card = (o) => {
    try {
      jCard({ tag: FL_I18N.L("HOUSING_CARS_LANDLORD"), ...o });
    } catch (e) {
      warn("card", e);
    }
  };
  const pcard = (p, o) => card({ iconSrc: imgOf(p), ...o, rows: [[FL_I18N.L("HOUSING_CARS_PROPERTY"), addr(p)], ...(o.rows || [])] });
  const noFunds = (p, back) => note(FL_I18N.L("MY_JOB_NOT_ENOUGH_MONEY"), FL_I18N.L("LANDLORD_YOU_CANNOT_COVER_THAT_RIGHT"), back);

  // ------------------------------------------------------------------ screens
  function status(p) {
    const L = LL(p);
    const iss = L.issues.filter((i) => !i.hidden).length;
    const tail = iss ? ` · ${iss} issue${iss > 1 ? "s" : ""}` : "";
    if (L.mode !== "rent") return FL_I18N.L("LANDLORD_NOT_RENTING", { TAIL: tail });
    if (!L.tenant) return FL_I18N.L("LANDLORD_LISTED_AT_MO_VACANT", { USDF: usdf(rentOf(p)), TAIL: tail });
    return `${esc(L.tenant.name)} · ${usdf(rentOf(p))}/mo · ${satLabel(L.tenant.sat)}${tail}`;
  }

  function openMain() {
    if (typeof screen === "undefined" || typeof sList === "undefined") return;
    const ps = props();
    const renting = ps.filter((p) => LL(p).mode === "rent");
    const occ = renting.filter((p) => LL(p).tenant);
    const monthly = occ.reduce((s, p) => s + rentOf(p), 0);
    let h = `<div class="sec">${FL_I18N.L("INVEST_PORTFOLIO")}</div>`;
    h += `<div class="row sm" style="cursor:default"><div class="t"><b style="font-weight:600">${FL_I18N.L("LANDLORD_PROPERT_LISTED_OCCUPIED", { LENGTH: ps.length, VALUE: ps.length === 1 ? "y" : "ies", LENGTH_2: renting.length, LENGTH_3: occ.length })}</b><span>${FL_I18N.L("LANDLORD_RENT_COMING_IN_MO_YR", { USDF: usdf(monthly), USDF_2: usdf(monthly * 12), USDF_3: usdf(G().total) })}</span></div></div>`;
    h += `<div class="sec">${FL_I18N.L("LANDLORD_YOUR_PROPERTIES")}</div>`;
    if (!ps.length) h += `<div class="row" style="cursor:default"><div class="t"><b>${FL_I18N.L("ROYALTY_AND_NO_PROPERTIES")}</b><span>${FL_I18N.L("LANDLORD_BUY_A_HOUSE_FIRST")}</span></div></div>`;
    ps.forEach((p, i) => (h += row(`data-ll="${i}"`, imgOf(p), esc(typeof propLabel === "function" ? propLabel(p) : p.name), status(p))));
    h += `<div class="mm-foot" style="padding:10px 14px;text-align:left">${FL_I18N.L("LANDLORD_EACH_YEAR_YOU_DECIDE_TO")}</div>`;
    openScreen(FL_I18N.L("LANDLORD_LANDLORD"), () => (typeof openAssets === "function" ? openAssets() : screen.classList.remove("open")), h);
    sList.querySelectorAll("[data-ll]").forEach((el) => (el.onclick = () => openProp(ps[+el.dataset.ll])));
  }

  function openProp(p) {
    if (!state.props.includes(p)) return openMain();
    const L = LL(p);
    const t = L.tenant;
    const vis = L.issues.filter((i) => !i.hidden);
    let h = `<div class="sec">${nm(p)} · ${addr(p)}</div>`;
    h += `<div class="row sm" style="cursor:default"><div class="t"><b style="font-weight:600">${FL_I18N.L("LANDLORD_VALUE_CONDITION", { USDF: usdf(value(p)), ROUND: Math.round(p.cond) })}</b><span>${FL_I18N.L("LANDLORD_MARKET_RENT_MO_BR_BA", { USDF: usdf(market(p)), BR: p.br, BA: p.ba })}</span></div></div>`;
    h += `<div class="sec">${FL_I18N.L("LANDLORD_RENTING")}</div>`;
    h += row(`data-a="mode"`, "", L.mode === "rent" ? FL_I18N.L("LANDLORD_RENTING_ON") : FL_I18N.L("LANDLORD_RENTING_OFF"), L.mode === "rent" ? FL_I18N.L("LANDLORD_TAP_TO_STOP_RENTING_IT") : FL_I18N.L("LANDLORD_TAP_TO_PUT_IT_UP"));
    h += row(`data-a="rent"`, "", FL_I18N.L("LANDLORD_RENT_MO", { USDF: usdf(rentOf(p)) }), FL_I18N.L("LANDLORD_MARKET_OF_MARKET", { USDF: usdf(market(p)), ROUND: Math.round((rentOf(p) / market(p)) * 100) }));
    h += row(`data-a="tenant"`, "", t ? FL_I18N.L("LANDLORD_TENANT", { ESC: esc(t.name) }) : FL_I18N.L("LANDLORD_TENANT_NONE"), t ? FL_I18N.L("LANDLORD_LEASE_Y_LEFT", { ESC: esc(t.kind), SAT_LABEL: satLabel(t.sat), LEASE: t.lease }) : L.mode === "rent" ? FL_I18N.L("LANDLORD_LOOKING_FOR_TENANTS_AT_THE") : FL_I18N.L("LANDLORD_NOT_RENTED"));
    h += `<div class="sec">${FL_I18N.L("MARKET_HORSES_UPKEEP")}</div>`;
    h += row(`data-a="repairs"`, "", `Repairs${vis.length ? ` (${vis.length})` : ""}`, vis.length ? vis.map((i) => esc(i.name)).join(", ") : FL_I18N.L("LANDLORD_NOTHING_BROKEN_THAT_YOU_KNOW"));
    h += row(`data-a="reno"`, "", FL_I18N.L("ROYALTY_AND_RENOVATE"), FL_I18N.L("LANDLORD_RAISE_CONDITION_AND_WHAT_IT"));
    h += row(`data-a="mgr"`, "", L.mgr ? FL_I18N.L("LANDLORD_PROPERTY_MANAGER_HIRED") : FL_I18N.L("LANDLORD_PROPERTY_MANAGER_NONE"), L.mgr ? FL_I18N.L("LANDLORD_TAKES_10_OF_RENT_SCREENS") : FL_I18N.L("LANDLORD_HIRE_ONE_TO_SKIP_THE"));
    h += row(`data-a="ins"`, "", L.ins ? FL_I18N.L("LANDLORD_LANDLORD_INSURANCE_ON") : FL_I18N.L("LANDLORD_LANDLORD_INSURANCE_OFF"), L.ins ? FL_I18N.L("LANDLORD_YR_COVERS_75_OF_DAMAGE", { USDF: usdf(Math.round(value(p) * 0.0035)) }) : FL_I18N.L("LANDLORD_YR_COVERS_75_OF_DAMAGE", { USDF: usdf(Math.round(value(p) * 0.0035)) }));
    openScreen(FL_I18N.L("LANDLORD_LANDLORD"), openMain, h);
    sList.querySelectorAll("[data-a]").forEach((el) => {
      el.onclick = () => {
        const a = el.dataset.a;
        if (a === "mode") toggleMode(p);
        else if (a === "rent") rentCard(p);
        else if (a === "tenant") (L.tenant ? tenantCard(p) : note(FL_I18N.L("LANDLORD_NO_TENANT"), L.mode === "rent" ? FL_I18N.L("LANDLORD_APPLICANTS_SHOW_UP_AT_THE") : FL_I18N.L("LANDLORD_TURN_RENTING_ON_FIRST"), () => openProp(p)));
        else if (a === "repairs") openRepairs(p);
        else if (a === "reno") renoCard(p);
        else if (a === "mgr") {
          L.mgr = !L.mgr;
          logLine(L.mgr ? FL_I18N.L("LANDLORD_I_HIRED_A_PROPERTY_MANAGER", { TO_LOWER_CASE: p.name.toLowerCase() }) : FL_I18N.L("LANDLORD_I_FIRED_THE_PROPERTY_MANAGER", { TO_LOWER_CASE: p.name.toLowerCase() }));
          openProp(p);
        } else if (a === "ins") {
          L.ins = !L.ins;
          openProp(p);
        }
      };
    });
  }

  function toggleMode(p) {
    const L = LL(p);
    if (L.mode === "rent") {
      const stop = () => {
        L.mode = "off";
        if (L.tenant) {
          logLine(FL_I18N.L("LANDLORD_I_GAVE_NOTICE_AND_STOPPED", { NAME: L.tenant.name, TO_LOWER_CASE: p.name.toLowerCase() }));
          L.tenant = null;
        }
        openProp(p);
      };
      if (L.tenant)
        return pcard(p, {
          title: FL_I18N.L("LANDLORD_STOP_RENTING"),
          lead: FL_I18N.L("LANDLORD_LIVES_HERE_THEY_GET_A", { TDESC: tdesc(L.tenant) }),
          choices: [[FL_I18N.L("LANDLORD_GIVE_NOTICE"), stop], [FL_I18N.L("LANDLORD_KEEP_RENTING"), () => openProp(p), "gray"]],
        });
      return stop();
    }
    L.mode = "rent";
    L.rent ||= market(p);
    L.vacYears = 0;
    logLine(FL_I18N.L("LANDLORD_I_PUT_MY_UP_FOR", { TO_LOWER_CASE: p.name.toLowerCase() }));
    openProp(p);
  }

  function rentCard(p) {
    const L = LL(p);
    const m = market(p);
    const set = (v) => () => {
      L.rent = r10(v);
      if (L.tenant) L.tenant.sat = cl(L.tenant.sat + (L.rent > rentOf(p) ? 0 : 4));
      openProp(p);
    };
    const cur = rentOf(p);
    const up = (f) => () => {
      const nr = r10(cur * f);
      if (L.tenant && f > 1) {
        L.tenant.sat = cl(L.tenant.sat - Math.round((f - 1) * 90));
        if (L.tenant.sat < 15 && rnd() < 0.5) {
          const nme = L.tenant.name;
          L.tenant = null;
          L.rent = nr;
          logLine(FL_I18N.L("LANDLORD_MOVED_OUT_AFTER_I_RAISED", { NME: nme, TO_LOWER_CASE: p.name.toLowerCase() }));
          return note(FL_I18N.L("LANDLORD_THEY_LEFT"), FL_I18N.L("LANDLORD_REFUSED_THE_NEW_RENT_AND", { NME: nme }), () => openProp(p));
        }
      }
      L.rent = nr;
      openProp(p);
    };
    pcard(p, {
      title: FL_I18N.L("LANDLORD_SET_THE_RENT"),
      lead: FL_I18N.L("LANDLORD_RENT_ABOVE_THE_MARKET_MAKES"),
      rows: [
        [FL_I18N.L("SCHOOL_AND_CURRENT"), `${usdf(cur)}/mo`],
        [FL_I18N.L("ACCOUNT_MARKET_MARKET"), `${usdf(m)}/mo`],
      ],
      choices: [
        [FL_I18N.L("LANDLORD_MARKET_RATE"), set(m)],
        [FL_I18N.L("LANDLORD_RAISE_10"), up(1.1)],
        [FL_I18N.L("LANDLORD_RAISE_25"), up(1.25)],
        [FL_I18N.L("LANDLORD_LOWER_10"), set(cur * 0.9)],
        [FL_I18N.L("LANDLORD_LOWER_25"), set(cur * 0.75)],
        [FL_I18N.L("WAR_AND_BACK"), () => openProp(p), "gray"],
      ],
    });
  }

  function renoCard(p) {
    const v = value(p);
    const small = Math.round((v * 0.02) / 10) * 10;
    const big = Math.round((v * 0.06) / 10) * 10;
    const go = (cost, gain, label) => () => {
      if (!spend(cost)) return noFunds(p, () => openProp(p));
      p.cond = cl(p.cond + gain);
      const L = LL(p);
      if (L.tenant) L.tenant.sat = cl(L.tenant.sat + (gain > 12 ? 10 : 5));
      logLine(`I ${label} my ${p.name.toLowerCase()}.`);
      note(FL_I18N.L("MAFIA_DONE"), FL_I18N.L("LANDLORD_THE_WORK_IS_FINISHED_THE", { GAIN: gain }), () => openProp(p));
    };
    pcard(p, {
      title: FL_I18N.L("ROYALTY_AND_RENOVATE"),
      lead: FL_I18N.L("LANDLORD_BETTER_CONDITION_MEANS_A_HIGHER"),
      rows: [
        [FL_I18N.L("HOUSING_CARS_CONDITION"), `${Math.round(p.cond)}%`],
        [FL_I18N.L("JOBS_BANK"), usdf(bank())],
      ],
      choices: [
        [FL_I18N.L("LANDLORD_COSMETIC_REFRESH", { USDF: usdf(small) }), go(small, 8, FL_I18N.L("LANDLORD_REPAINTED_AND_REFRESHED"))],
        [FL_I18N.L("LANDLORD_MAJOR_RENOVATION", { USDF: usdf(big) }), go(big, 20, "renovated")],
        [FL_I18N.L("WAR_AND_BACK"), () => openProp(p), "gray"],
      ],
    });
  }

  // ------------------------------------------------------------------ repairs
  function newIssue(p, hidden) {
    const [name, base, sev] = pick(ISSUES);
    return { name, cost: r50(base * scale(p) * (0.75 + rnd() * 0.6)), sev, age: 0, hidden: !!hidden };
  }

  function openRepairs(p) {
    const L = LL(p);
    const vis = L.issues.filter((i) => !i.hidden);
    let h = `<div class="sec">${FL_I18N.L("LANDLORD_REPAIRS")}</div>`;
    if (!vis.length) h += `<div class="row" style="cursor:default"><div class="t"><b>${FL_I18N.L("ACCOUNT_SECURITY_ALL_GOOD")}</b><span>${FL_I18N.L("LANDLORD_NOTHING_BROKEN_THAT_YOU_KNOW_2")}</span></div></div>`;
    vis.forEach((i, k) => (h += row(`data-r="${k}"`, "", esc(i.name), `${usdf(i.cost)} · ${["", "minor", "serious", "dangerous"][i.sev]}${i.age ? FL_I18N.L("LANDLORD_Y_UNFIXED", { AGE: i.age }) : ""}`)));
    openScreen(FL_I18N.L("LANDLORD_REPAIRS_2"), () => openProp(p), h);
    sList.querySelectorAll("[data-r]").forEach((el) => (el.onclick = () => repairCard(p, vis[+el.dataset.r])));
  }

  function fixIssue(p, i, how) {
    const L = LL(p);
    const done = () => {
      L.issues = L.issues.filter((x) => x !== i);
      i.hidden = false;
      if (L.tenant) L.tenant.sat = cl(L.tenant.sat + 8);
      p.cond = cl(p.cond + 2 + i.sev * 2);
    };
    if (how === "pro") {
      if (!spend(i.cost)) return noFunds(p, () => openRepairs(p));
      done();
      logLine(FL_I18N.L("LANDLORD_I_PAID_A_CONTRACTOR_TO", { TO_LOWER_CASE: i.name.toLowerCase(), TO_LOWER_CASE_2: p.name.toLowerCase() }));
      return note(FL_I18N.L("SALON_SURGERY_FIXED"), FL_I18N.L("LANDLORD_A_CONTRACTOR_FIXED_THE_PROPERLY", { TO_LOWER_CASE: i.name.toLowerCase() }), () => openRepairs(p));
    }
    if (how === "cheap") {
      const c = Math.round(i.cost * 0.6);
      if (!spend(c)) return noFunds(p, () => openRepairs(p));
      if (rnd() < 0.7) {
        done();
        return note(FL_I18N.L("SALON_SURGERY_FIXED"), FL_I18N.L("LANDLORD_THE_HANDYMAN_GOT_IT_DONE"), () => openRepairs(p));
      }
      i.cost = Math.round(i.cost * 1.3);
      return note(FL_I18N.L("CRIME_AND_BOTCHED"), FL_I18N.L("LANDLORD_THE_HANDYMAN_MADE_IT_WORSE"), () => openRepairs(p));
    }
    // diy
    if (rnd() < 0.5) {
      done();
      return note(FL_I18N.L("LANDLORD_YOU_DID_IT"), FL_I18N.L("LANDLORD_A_WEEKEND_SOME_SWEARING_AND"), () => openRepairs(p));
    }
    const c = Math.round(i.cost * 0.25);
    spend(Math.min(c, bank()));
    i.cost = Math.round(i.cost * 1.15);
    note(FL_I18N.L("LANDLORD_IT_GOT_WORSE"), FL_I18N.L("LANDLORD_YOU_BOUGHT_THE_WRONG_PARTS"), () => openRepairs(p));
  }

  function repairCard(p, i) {
    if (!i) return openRepairs(p);
    pcard(p, {
      title: i.name,
      lead: i.sev === 3 ? FL_I18N.L("LANDLORD_THIS_ONE_IS_DANGEROUS_LEAVING") : i.sev === 2 ? FL_I18N.L("LANDLORD_THIS_WILL_KEEP_GETTING_WORSE") : FL_I18N.L("LANDLORD_SMALL_BUT_TENANTS_NOTICE"),
      rows: [
        [FL_I18N.L("LANDLORD_CONTRACTOR"), usdf(i.cost)],
        [FL_I18N.L("LANDLORD_CHEAP_HANDYMAN"), FL_I18N.L("LANDLORD_70_WORKS", { USDF: usdf(Math.round(i.cost * 0.6)) })],
        [FL_I18N.L("MILEV_GENERAL_DO_IT_YOURSELF"), FL_I18N.L("LANDLORD_FREE_50_WORKS")],
      ],
      choices: [
        [FL_I18N.L("LANDLORD_HIRE_A_CONTRACTOR"), () => fixIssue(p, i, "pro")],
        [FL_I18N.L("LANDLORD_CHEAP_HANDYMAN"), () => fixIssue(p, i, "cheap")],
        [FL_I18N.L("MILEV_GENERAL_DO_IT_YOURSELF"), () => fixIssue(p, i, "diy")],
        [FL_I18N.L("WAR_AND_BACK"), () => openRepairs(p), "gray"],
      ],
    });
  }

  // ------------------------------------------------------------------ tenant card and activities
  function tenantCard(p) {
    const L = LL(p);
    const t = L.tenant;
    if (!t) return openProp(p);
    pcard(p, {
      title: t.name,
      lead: FL_I18N.L("LANDLORD_A_LIVING_HERE_SINCE_AGE", { ESC: esc(t.kind === "shady tenant" ? "self-employed" : t.kind), SINCE: t.since, VALUE: t.pet ? " Has a pet." : "" }),
      rows: [
        [FL_I18N.L("LANDLORD_MOOD"), satLabel(t.sat)],
        [FL_I18N.L("SPEND_EVENTS_RENT"), `${usdf(rentOf(p))}/mo`],
        [FL_I18N.L("LANDLORD_LEASE"), FL_I18N.L("LANDLORD_YEAR_LEFT", { LEASE: t.lease, VALUE: t.lease === 1 ? "" : "s" })],
        [FL_I18N.L("CARTEL_PAYS"), credit(t.rely) + " history"],
      ],
      choices: [
        [FL_I18N.L("LANDLORD_CHAT_WITH_THEM"), () => chat(p)],
        [FL_I18N.L("LANDLORD_INSPECT_THE_PROPERTY"), () => inspect(p)],
        [FL_I18N.L("LANDLORD_EVICT"), () => evictCard(p)],
        [FL_I18N.L("LANDLORD_CASH_FOR_KEYS"), () => keysCard(p)],
        [FL_I18N.L("WAR_AND_BACK"), () => openProp(p), "gray"],
      ],
    });
  }

  const CHATS = [
    FL_I18N.L("LANDLORD_THEY_SHOW_YOU_THE_PLANTS"),
    FL_I18N.L("LANDLORD_THEY_ASK_IF_THE_NEIGHBORS"),
    FL_I18N.L("LANDLORD_THEY_TELL_YOU_ABOUT_THEIR"),
    FL_I18N.L("LANDLORD_THEY_MENTION_THE_KITCHEN_FAUCET"),
    FL_I18N.L("LANDLORD_THEY_TALK_ABOUT_THE_NEIGHBORHOOD"),
    FL_I18N.L("LANDLORD_THEY_COMPLAIN_ABOUT_PARKING_THEN"),
    FL_I18N.L("LANDLORD_THEY_INVITE_YOU_FOR_COFFEE"),
  ];
  function chat(p) {
    const t = LL(p).tenant;
    if (!t) return openProp(p);
    if (t.chat === state.age) return note(FL_I18N.L("LANDLORD_ALREADY_TALKED"), FL_I18N.L("LANDLORD_YOU_ALREADY_CAUGHT_UP_WITH"), () => tenantCard(p));
    t.chat = state.age;
    t.sat = cl(t.sat + ri(4, 9));
    t.rely = cl(t.rely + 2);
    if (rnd() < 0.25) {
      const i = newIssue(p, false);
      i.cost = Math.round(i.cost * 0.4);
      i.name = FL_I18N.L("LANDLORD_SMALL") + i.name.toLowerCase();
      i.sev = 1;
      LL(p).issues.push(i);
      return note(FL_I18N.L("LANDLORD_HEADS_UP"), FL_I18N.L("LANDLORD_MENTIONS_A_IT_IS_ON", { NAME: t.name, TO_LOWER_CASE: i.name.toLowerCase() }), () => tenantCard(p));
    }
    mood(2);
    note(FL_I18N.L("LIFE_AND_GOOD_CHAT"), pick(CHATS), () => tenantCard(p));
  }

  function inspect(p) {
    const L = LL(p);
    const t = L.tenant;
    if (L.inspected === state.age) return note(FL_I18N.L("LANDLORD_ALREADY_INSPECTED"), FL_I18N.L("LANDLORD_YOU_CHECKED_THIS_YEAR_ALREADY"), () => (t ? tenantCard(p) : openProp(p)));
    L.inspected = state.age;
    const found = L.issues.filter((i) => i.hidden);
    found.forEach((i) => (i.hidden = false));
    let msg = found.length ? FL_I18N.L("LANDLORD_YOU_FOUND_THEY_ARE_ON", { JOIN: found.map((i) => i.name.toLowerCase()).join(", ") }) : FL_I18N.L("LANDLORD_EVERYTHING_LOOKS_FINE");
    if (t) {
      t.sat = cl(t.sat - 3);
      if (t.pet === false && rnd() < 0.12 && t.rely < 70) {
        t.pet = true;
        msg += FL_I18N.L("LANDLORD_THERE_IS_A_CAT_LIVING");
      }
      if (t.tidy < 38 && rnd() < 0.5) {
        msg += FL_I18N.L("LANDLORD_IT_IS_MESSY_AND_YOU");
        t.sat = cl(t.sat - 2);
      }
    }
    note(FL_I18N.L("LANDLORD_INSPECTION"), msg, () => (t ? tenantCard(p) : openProp(p)));
  }

  function evictCard(p) {
    const L = LL(p);
    const t = L.tenant;
    if (!t) return openProp(p);
    const fee = r50(rentOf(p) * 2.2 + 500);
    pcard(p, {
      title: FL_I18N.L("LANDLORD_EVICT_2") + t.name,
      lead: FL_I18N.L("LANDLORD_LAWYERS_A_COURT_DATE_AND"),
      rows: [
        [FL_I18N.L("LANDLORD_LEGAL_FEES"), usdf(fee)],
        [FL_I18N.L("JOBS_BANK"), usdf(bank())],
      ],
      choices: [
        [
          FL_I18N.L("LANDLORD_FILE_THE_EVICTION"),
          () => {
            if (!spend(fee)) return noFunds(p, () => tenantCard(p));
            if (rnd() < (t.rely < 40 ? 0.9 : 0.78)) {
              L.tenant = null;
              L.lost += ri(1, 2);
              logLine(FL_I18N.L("LANDLORD_I_EVICTED_FROM_MY", { NAME: t.name, TO_LOWER_CASE: p.name.toLowerCase() }));
              note(FL_I18N.L("LANDLORD_EVICTED"), FL_I18N.L("LANDLORD_THE_COURT_SIDED_WITH_YOU"), () => openProp(p));
            } else {
              t.sat = cl(t.sat - 25);
              note(FL_I18N.L("LANDLORD_CASE_LOST"), FL_I18N.L("LANDLORD_THE_JUDGE_SIDED_WITH_THE"), () => tenantCard(p));
            }
          },
        ],
        [FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => tenantCard(p), "gray"],
      ],
    });
  }

  function keysCard(p) {
    const L = LL(p);
    const t = L.tenant;
    if (!t) return openProp(p);
    const c = r50(rentOf(p) * 2);
    pcard(p, {
      title: FL_I18N.L("LANDLORD_CASH_FOR_KEYS"),
      lead: FL_I18N.L("LANDLORD_PAY_THEM_TO_LEAVE_QUIETLY"),
      rows: [[FL_I18N.L("WAR_AND_OFFER"), usdf(c)]],
      choices: [
        [
          FL_I18N.L("DRUGS_MAKE_THE_OFFER"),
          () => {
            if (!spend(c)) return noFunds(p, () => tenantCard(p));
            L.tenant = null;
            L.lost += 1;
            logLine(FL_I18N.L("LANDLORD_I_PAID_TO_MOVE_OUT", { NAME: t.name, TO_LOWER_CASE: p.name.toLowerCase() }));
            note(FL_I18N.L("LANDLORD_KEYS_RETURNED"), FL_I18N.L("LANDLORD_THEY_TAKE_THE_MONEY_AND"), () => openProp(p));
          },
        ],
        [FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => tenantCard(p), "gray"],
      ],
    });
  }

  // ------------------------------------------------------------------ applicants
  function applicants(p, done) {
    const L = LL(p);
    const careful = L.mgr;
    const n = ri(1, 3);
    const list = Array.from({ length: n }, () => makeTenant(p, careful));
    let k = 0;
    const next = () => {
      if (k >= list.length) {
        L.vacYears++;
        logLine(FL_I18N.L("LANDLORD_I_COULD_NOT_FIND_A", { TO_LOWER_CASE: p.name.toLowerCase() }));
        return done(false);
      }
      show(list[k++]);
    };
    const show = (t) => {
      let checked = L.mgr;
      const draw = () =>
        pcard(p, {
          title: FL_I18N.L("LANDLORD_APPLICANT"),
          lead: `${esc(t.name)}, ${esc(t.kind === "shady tenant" ? "self-employed" : t.kind)}. "${esc(t.claim)}."`,
          rows: [
            [FL_I18N.L("LANDLORD_MONTHLY_INCOME"), usdf(t.income)],
            [FL_I18N.L("SPEND_EVENTS_RENT"), `${usdf(rentOf(p))}/mo`],
            [FL_I18N.L("LANDLORD_CREDIT"), checked ? credit(t.rely) : FL_I18N.L("LANDLORD_NOT_CHECKED")],
          ],
          choices: [
            [FL_I18N.L("MILEV_RANGERS_ACCEPT"), () => accept(t)],
            ...(checked ? [] : [[FL_I18N.L("LANDLORD_BACKGROUND_CHECK_60"), () => (spend(60) ? ((checked = true), draw()) : noFunds(p, draw))]]),
            [FL_I18N.L("LIFE_AND_REJECT"), next, "gray"],
            [FL_I18N.L("LANDLORD_REJECT_ALL"), () => {
              L.vacYears++;
              done(false);
            }, "gray"],
          ],
        });
      draw();
    };
    const accept = (t) => {
      const r = rentOf(p) / market(p);
      const gap = r < 0.95 ? ri(0, 1) : r > 1.1 ? ri(2, 5) : ri(0, 3);
      L.tenant = t;
      L.vacYears = 0;
      const months = Math.max(0, 12 - gap);
      const pay = rentOf(p) * months * (L.mgr ? 0.9 : 1);
      earn(pay);
      L.earned += pay;
      G().total += pay;
      logLine(FL_I18N.L("LANDLORD_MOVED_INTO_MY_RENT_MO", { NAME: t.name, TO_LOWER_CASE: p.name.toLowerCase(), USDF: usdf(rentOf(p)) }));
      note(FL_I18N.L("LANDLORD_NEW_TENANT"), FL_I18N.L("LANDLORD_SIGNS_A_YEAR_LEASE_RENT", { NAME: t.name, LEASE: t.lease, USDF: usdf(pay), VALUE: gap ? ` (${gap} month${gap > 1 ? "s" : ""} empty first)` : "" }), () => done(true));
    };
    next();
  }

  // ------------------------------------------------------------------ random events
  // each: id, w(p, t) = weight (0 = impossible), run(p, t, done)
  const rentLoss = (p, m) => (LL(p).lost += m);
  const EVENTS = [
    {
      id: "late",
      w: (p, t) => 1.2 + (100 - t.rely) / 35,
      run: (p, t) => {
        const r = rentOf(p);
        pcard(p, {
          title: FL_I18N.L("LANDLORD_RENT_IS_LATE"),
          lead: FL_I18N.L("LANDLORD_SAYS_THEY_LOST_THEIR_HOURS", { ESC: esc(t.name) }),
          rows: [[FL_I18N.L("SPEND_EVENTS_RENT"), `${usdf(r)}/mo`]],
          choices: [
            [FL_I18N.L("LANDLORD_GIVE_A_GRACE_PERIOD"), () => (t.sat = cl(t.sat + 6), t.rely = cl(t.rely + 3), rnd() < 0.6 ? note(FL_I18N.L("LANDLORD_THEY_PAID"), FL_I18N.L("LANDLORD_THEY_CATCH_UP_THE_NEXT")) : (rentLoss(p, 1), note(FL_I18N.L("RELATIONSHIPS_AND_NO_LUCK"), FL_I18N.L("LANDLORD_THEY_COULD_NOT_MAKE_IT"))))],
            [FL_I18N.L("LANDLORD_PAYMENT_PLAN"), () => (rentLoss(p, 0.5), t.sat = cl(t.sat + 2), note(FL_I18N.L("LANDLORD_AGREED"), FL_I18N.L("LANDLORD_YOU_LOSE_HALF_A_MONTH")))],
            [FL_I18N.L("DRUGS_THREATEN_THEM"), () => (t.sat = cl(t.sat - 10), rnd() < 0.7 ? note(FL_I18N.L("LANDLORD_THEY_PAY"), FL_I18N.L("LANDLORD_THEY_SCRAPE_IT_TOGETHER_AND")) : (rentLoss(p, 1), note(FL_I18N.L("ACCOUNT_MARKET_NOTHING"), FL_I18N.L("LANDLORD_THEY_HAVE_NOTHING_TO_GIVE"))))],
            [FL_I18N.L("LANDLORD_START_AN_EVICTION"), () => evictCard(p), "gray"],
          ],
        });
      },
    },
    {
      id: "party",
      w: (p, t) => (t.tidy < 60 ? 1.4 : 0.35),
      run: (p, t) => {
        const c = dmg(p, r50(1500 * scale(p)));
        pcard(p, {
          title: FL_I18N.L("LANDLORD_WILD_PARTY"),
          lead: FL_I18N.L("LANDLORD_NEIGHBORS_SEND_PHOTOS_THE_TENANT"),
          rows: [[FL_I18N.L("LANDLORD_REPAIR_COST"), usdf(c)]],
          choices: [
            [FL_I18N.L("LANDLORD_BILL_THE_TENANT"), () => (t.sat = cl(t.sat - 12), rnd() < 0.55 ? (earn(c * 0.6), note(FL_I18N.L("LANDLORD_THEY_PAY_UP"), FL_I18N.L("LANDLORD_THEY_HAND_OVER_TOWARD_THE", { USDF: usdf(c * 0.6) }))) : note(FL_I18N.L("LANDLORD_THEY_REFUSE"), FL_I18N.L("LANDLORD_THEY_SAY_IT_WAS_ALREADY")))],
            [FL_I18N.L("LANDLORD_PAY_AND_MOVE_ON"), () => (spend(Math.min(c, bank())), p.cond = cl(p.cond - 3), t.sat = cl(t.sat + 3), note(FL_I18N.L("SALON_SURGERY_FIXED"), FL_I18N.L("LANDLORD_YOU_SWALLOW_IT_AND_FIX")))],
            [FL_I18N.L("LANDLORD_WARN_THEM"), () => (t.sat = cl(t.sat - 4), p.cond = cl(p.cond - 4), note(FL_I18N.L("MAFIA_WARNED"), FL_I18N.L("LANDLORD_THEY_PROMISE_IT_WILL_NOT")))],
          ],
        });
      },
    },
    {
      id: "noise",
      w: (p, t) => (t.tidy < 55 || t.kind === "college student" || t.kind === "group of roommates" ? 1.3 : 0.5),
      run: (p, t) =>
        pcard(p, {
          title: FL_I18N.L("LANDLORD_NOISE_COMPLAINTS"),
          lead: FL_I18N.L("LANDLORD_THE_NEIGHBORS_SAY_LOUD_MUSIC"),
          choices: [
            [FL_I18N.L("LANDLORD_WARN_THE_TENANT"), () => (t.sat = cl(t.sat - 5), note(FL_I18N.L("LANDLORD_QUIET_FOR_A_WHILE"), FL_I18N.L("LANDLORD_IT_IS_QUIET_FOR_A")))],
            [FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), () => (rnd() < 0.5 ? (spend(Math.min(bank(), r50(500 * scale(p)))), note(FL_I18N.L("LANDLORD_CITY_FINE"), FL_I18N.L("LANDLORD_THE_CITY_FINES_YOU_FOR"))) : note(FL_I18N.L("LANDLORD_IT_BLOWS_OVER"), FL_I18N.L("MILEV_RANGERS_NOTHING_HAPPENS")))],
            [FL_I18N.L("LANDLORD_THREATEN_A_FINE"), () => (t.sat = cl(t.sat - 10), t.rely = cl(t.rely + 2), note(FL_I18N.L("LANDLORD_MESSAGE_RECEIVED"), FL_I18N.L("LANDLORD_THE_TENANT_QUIETS_DOWN_ANNOYED")))],
          ],
        }),
    },
    {
      id: "pet",
      w: (p, t) => (t.pet ? 0 : 1),
      run: (p, t) =>
        pcard(p, {
          title: FL_I18N.L("LANDLORD_CAN_I_GET_A_PET"),
          lead: FL_I18N.L("LANDLORD_WANTS_TO_ADOPT_A_DOG", { ESC: esc(t.name) }),
          rows: [[FL_I18N.L("RENTALS_PET_FEE"), "$40/mo"]],
          choices: [
            [FL_I18N.L("LANDLORD_ALLOW_IT_40_MO"), () => (t.pet = true, LL(p).rent = rentOf(p) + 40, t.sat = cl(t.sat + 8), rnd() < 0.25 && (p.cond = cl(p.cond - 3)), note(FL_I18N.L("LANDLORD_APPROVED"), FL_I18N.L("LANDLORD_THE_DOG_IS_A_GOOD")))],
            [FL_I18N.L("KID_EVENTS_SAY_NO_2"), () => (t.sat = cl(t.sat - 6), note(FL_I18N.L("RELATIONSHIPS_AND_DENIED"), FL_I18N.L("LANDLORD_THEY_ARE_NOT_HAPPY_BUT")))],
          ],
        }),
    },
    {
      id: "upgrade",
      w: () => 0.7,
      run: (p, t) => {
        const c = r50(1800 * scale(p));
        pcard(p, {
          title: FL_I18N.L("LANDLORD_REQUEST_REPAINT"),
          lead: FL_I18N.L("LANDLORD_ASKS_TO_REPAINT_AND_REPLACE", { ESC: esc(t.name) }),
          rows: [[FL_I18N.L("JOBS_AND_COST"), usdf(c)]],
          choices: [
            [FL_I18N.L("LANDLORD_PAY_FOR_IT"), () => (spend(c) ? (p.cond = cl(p.cond + 6), t.sat = cl(t.sat + 10), note(FL_I18N.L("FIRST_DATE_NICE"), FL_I18N.L("LANDLORD_THE_PLACE_LOOKS_BETTER"))) : noFunds(p))],
            [FL_I18N.L("LANDLORD_LET_THEM_DO_IT"), () => (t.sat = cl(t.sat + 5), rnd() < 0.4 ? (p.cond = cl(p.cond - 2), note(FL_I18N.L("LANDLORD_QUESTIONABLE"), FL_I18N.L("LANDLORD_THE_COLOR_IS_A_CHOICE"))) : (p.cond = cl(p.cond + 2), note(FL_I18N.L("ACCOUNT_MARKET_NOT_BAD"), FL_I18N.L("LANDLORD_THEY_DID_A_DECENT_JOB"))))],
            [FL_I18N.L("MILEV_GENERAL_REFUSE"), () => (t.sat = cl(t.sat - 5), note(FL_I18N.L("ACCOUNT_SECURITY_REFUSED"), FL_I18N.L("LANDLORD_THEY_SHRUG")))],
          ],
        });
      },
    },
    {
      id: "leaveearly",
      w: (p, t) => (t.lease > 1 ? 0.8 : 0.3),
      run: (p, t) =>
        pcard(p, {
          title: FL_I18N.L("LANDLORD_JOB_TRANSFER"),
          lead: FL_I18N.L("LANDLORD_GOT_A_JOB_IN_ANOTHER", { ESC: esc(t.name) }),
          choices: [
            [FL_I18N.L("CARTEL_LET_THEM_GO"), () => (LL(p).tenant = null, rentLoss(p, ri(1, 3)), logLine(FL_I18N.L("LANDLORD_MOVED_OUT_OF_MY_EARLY", { NAME: t.name, TO_LOWER_CASE: p.name.toLowerCase() })), note(FL_I18N.L("SOCIAL_ACCOUNTS_GONE"), FL_I18N.L("LANDLORD_THEY_LEAVE_THE_PLACE_CLEAN")))],
            [FL_I18N.L("LANDLORD_CHARGE_A_BREAK_FEE"), () => (earn(rentOf(p) * 2), LL(p).tenant = null, rentLoss(p, ri(1, 3)), note(FL_I18N.L("LANDLORD_FEE_PAID"), FL_I18N.L("LANDLORD_THEY_PAY_AND_LEAVE", { USDF: usdf(rentOf(p) * 2) })))],
            [FL_I18N.L("LANDLORD_HOLD_THEM_TO_THE_LEASE"), () => (t.sat = cl(t.sat - 25), note(FL_I18N.L("LANDLORD_STUCK"), FL_I18N.L("LANDLORD_THEY_STAY_UNHAPPY")))],
          ],
        }),
    },
    {
      id: "prepay",
      w: (p, t) => (t.rely >= 70 && t.sat >= 60 ? 0.8 : 0),
      run: (p, t) => {
        const r = rentOf(p);
        pcard(p, {
          title: FL_I18N.L("LANDLORD_PAY_THE_YEAR_UP_FRONT"),
          lead: FL_I18N.L("LANDLORD_GOT_A_BONUS_THEY_OFFER", { ESC: esc(t.name) }),
          rows: [[FL_I18N.L("LANDLORD_LUMP_SUM"), usdf(r * 12 * 0.95)]],
          choices: [
            [FL_I18N.L("MILEV_RANGERS_ACCEPT"), () => (earn(r * 12 * 0.95), LL(p).prepaid = state.age, G().total += r * 12 * 0.95, t.sat = cl(t.sat + 5), note(FL_I18N.L("LANDLORD_CASH_IN_HAND"), FL_I18N.L("LANDLORD_YOU_GET_NOW", { USDF: usdf(r * 12 * 0.95) })))],
            [FL_I18N.L("KID_EVENTS_NO_THANKS"), () => note(FL_I18N.L("ERA_ACTIVITIES_FINE"), FL_I18N.L("LANDLORD_THEY_SHRUG_AND_KEEP_PAYING"))],
          ],
        });
      },
    },
    {
      id: "burglary",
      w: () => 0.55,
      run: (p, t) => {
        const c = dmg(p, r50(2500 * scale(p)));
        pcard(p, {
          title: "Break-in",
          lead: FL_I18N.L("LANDLORD_THE_BACK_DOOR_WAS_FORCED"),
          rows: [[FL_I18N.L("JOBS_AND_COST"), usdf(c)]],
          choices: [
            [FL_I18N.L("LANDLORD_FIX_AND_REPLACE_EVERYTHING"), () => (spend(Math.min(c, bank())), t && (t.sat = cl(t.sat - 5)), p.cond = cl(p.cond - 2), note(FL_I18N.L("SALON_SURGERY_FIXED"), FL_I18N.L("LANDLORD_NEW_LOCKS_NEW_DOOR_THE")))],
            [FL_I18N.L("LANDLORD_CHEAP_LOCK"), () => (spend(Math.min(bank(), Math.round(c * 0.3))), t && (t.sat = cl(t.sat - 12)), note(FL_I18N.L("LANDLORD_BARELY_FIXED"), FL_I18N.L("LANDLORD_IT_WILL_DO_THE_TENANT")))],
          ],
        });
      },
    },
    {
      id: "pipe",
      w: (p) => 0.4 + (100 - p.cond) / 140,
      run: (p, t) => {
        const c = dmg(p, r50(4000 * scale(p)));
        pcard(p, {
          title: FL_I18N.L("LANDLORD_BURST_PIPE"),
          lead: FL_I18N.L("LANDLORD_A_PIPE_BURST_OVERNIGHT_WATER"),
          rows: [[FL_I18N.L("JOBS_AND_COST"), usdf(c)]],
          choices: [
            [FL_I18N.L("LANDLORD_EMERGENCY_REPAIR"), () => (spend(Math.min(c, bank())), p.cond = cl(p.cond - 6), t && (t.sat = cl(t.sat - 4)), note(FL_I18N.L("LANDLORD_HANDLED"), FL_I18N.L("LANDLORD_A_PLUMBER_FIXES_IT_FAST")))],
            [FL_I18N.L("LANDLORD_WAIT_FOR_THE_PLUMBER"), () => (spend(Math.min(bank(), Math.round(c * 0.6))), p.cond = cl(p.cond - 14), t && (t.sat = cl(t.sat - 14)), LL(p).issues.push({ name: FL_I18N.L("LANDLORD_MOLD_IN_THE_BATHROOM"), cost: r50(2200 * scale(p)), sev: 3, age: 0 }), note(FL_I18N.L("LANDLORD_WORSE"), FL_I18N.L("LANDLORD_IT_GETS_WORSE_BEFORE_IT")))],
          ],
        });
      },
    },
    {
      id: "fire",
      w: () => 0.12,
      run: (p, t) => {
        const c = dmg(p, r50(18000 * scale(p)));
        pcard(p, {
          title: FL_I18N.L("BUSINESSES_AND_FIRE"),
          lead: FL_I18N.L("LANDLORD_A_KITCHEN_FIRE_NOBODY_IS"),
          rows: [[FL_I18N.L("ERA_ACTIVITIES_DAMAGE"), usdf(c)]],
          choices: [
            [FL_I18N.L("LANDLORD_REBUILD"), () => {
              if (!spend(c)) return note(FL_I18N.L("MY_JOB_NOT_ENOUGH_MONEY"), FL_I18N.L("LANDLORD_YOU_CANNOT_COVER_THE_REPAIR"), () => (p.cond = cl(p.cond - 30)));
              p.cond = cl(p.cond - 10);
              if (t && LL(p).tenant) {
                LL(p).tenant = null;
                rentLoss(p, ri(3, 6));
              }
              note(FL_I18N.L("BUSINESSES_AND_REBUILT"), LL(p).ins ? FL_I18N.L("LANDLORD_INSURANCE_PICKED_UP_MOST_OF") : FL_I18N.L("LANDLORD_IT_COSTS_YOU_DEARLY_THE"));
            }],
          ],
        });
      },
    },
    {
      id: "shady",
      w: (p, t) => (t.shady ? 3 : t.rely < 35 ? 0.5 : 0),
      run: (p, t) =>
        pcard(p, {
          title: FL_I18N.L("LANDLORD_SOMETHING_IS_OFF"),
          lead: FL_I18N.L("LANDLORD_WEIRD_SMELLS_VISITORS_AT_NIGHT"),
          choices: [
            [FL_I18N.L("WORK_EVENTS_CALL_THE_POLICE"), () => (LL(p).tenant = null, p.cond = cl(p.cond - 8), heat(-3), rentLoss(p, 2), logLine(FL_I18N.L("LANDLORD_I_REPORTED_MY_TENANT_AT", { TO_LOWER_CASE: p.name.toLowerCase() })), note(FL_I18N.L("CARTEL_RAID"), FL_I18N.L("LANDLORD_THE_POLICE_SHUT_IT_DOWN")))],
            [FL_I18N.L("LANDLORD_LOOK_THE_OTHER_WAY"), () => (earn(rentOf(p) * 3), heat(8), rnd() < 0.3 ? (note(FL_I18N.L("CARTEL_RAIDED"), FL_I18N.L("LANDLORD_A_RAID_HITS_THE_HOUSE")), typeof arrest === "function" && rnd() < 0.4 && arrest(FL_I18N.L("LANDLORD_RENTING_TO_A_CRIMINAL_OPERATION"), [1, 2])) : note(FL_I18N.L("BUSINESSES_AND_BONUS"), FL_I18N.L("LANDLORD_THEY_SLIDE_YOU_EXTRA_TO", { USDF: usdf(rentOf(p) * 3) })))],
            [FL_I18N.L("LANDLORD_EVICT_THEM"), () => evictCard(p), "gray"],
          ],
        }),
    },
    {
      id: "neighbor",
      w: () => 0.6,
      run: (p, t) => {
        const c = r50(3000 * scale(p));
        pcard(p, {
          title: FL_I18N.L("LANDLORD_NEIGHBOR_DISPUTE"),
          lead: FL_I18N.L("LANDLORD_A_NEIGHBOR_SAYS_DAMAGED_THEIR", { ESC: esc(t.name) }),
          rows: [[FL_I18N.L("LANDLORD_SETTLEMENT"), usdf(c)]],
          choices: [
            [FL_I18N.L("LANDLORD_SETTLE"), () => (spend(Math.min(c, bank())), note(FL_I18N.L("SERIAL_KILLER_SETTLED"), FL_I18N.L("LANDLORD_IT_ENDS_WITH_A_HANDSHAKE")))],
            [FL_I18N.L("MILEV_PARARESCUE_FIGHT_IT"), () => (rnd() < 0.5 ? note(FL_I18N.L("CRIME_EXTRA_YOU_WIN"), FL_I18N.L("LANDLORD_THE_JUDGE_DISMISSES_IT")) : (spend(Math.min(bank(), c + 2000)), note(FL_I18N.L("CRIME_EXTRA_YOU_LOSE"), FL_I18N.L("LANDLORD_YOU_PAY_THE_NEIGHBOR_AND"))))],
            [FL_I18N.L("LANDLORD_MAKE_THE_TENANT_PAY"), () => (t.sat = cl(t.sat - 12), rnd() < 0.5 ? (note(FL_I18N.L("LANDLORD_THEY_PAY"), FL_I18N.L("LANDLORD_THE_TENANT_COVERS_IT_FURIOUS"))) : (spend(Math.min(bank(), c)), note(FL_I18N.L("LANDLORD_THEY_REFUSE"), FL_I18N.L("LANDLORD_YOU_END_UP_PAYING_ANYWAY"))))],
          ],
        });
      },
    },
    {
      id: "code",
      w: (p) => 0.2 + (100 - p.cond) / 120,
      run: (p, t) => {
        const c = r50(1200 * scale(p));
        pcard(p, {
          title: FL_I18N.L("LANDLORD_CITY_CODE_VIOLATION"),
          lead: FL_I18N.L("LANDLORD_AN_INSPECTOR_FLAGGED_THE_EXTERIOR"),
          rows: [[FL_I18N.L("LANDLORD_FIX_COST"), usdf(c)], [FL_I18N.L("ERA_ACTIVITIES_FINE"), usdf(c * 2)]],
          choices: [
            [FL_I18N.L("LANDLORD_FIX_IT"), () => (spend(Math.min(c, bank())), p.cond = cl(p.cond + 4), note(FL_I18N.L("LANDLORD_COMPLIANT"), FL_I18N.L("LANDLORD_THE_INSPECTOR_SIGNS_OFF")))],
            [FL_I18N.L("LANDLORD_PAY_THE_FINE"), () => (spend(Math.min(bank(), c * 2)), p.cond = cl(p.cond - 2), note(FL_I18N.L("BASKETBALL_FINED"), FL_I18N.L("LANDLORD_THE_ISSUE_IS_STILL_THERE")))],
          ],
        });
      },
    },
    {
      id: "baby",
      w: (p, t) => (t.kind === "couple" || t.kind === "young professional" ? 0.8 : 0.2),
      run: (p, t) =>
        pcard(p, {
          title: FL_I18N.L("LANDLORD_A_NEW_BABY"),
          lead: FL_I18N.L("LANDLORD_IS_HAVING_A_BABY_AND", { ESC: esc(t.name) }),
          choices: [
            [FL_I18N.L("LANDLORD_KEEP_THE_RENT"), () => (t.sat = cl(t.sat + 12), t.lease = Math.max(t.lease, 2), note(FL_I18N.L("LANDLORD_NICE_GESTURE"), FL_I18N.L("LANDLORD_THEY_SIGN_FOR_ANOTHER_YEAR")))],
            [FL_I18N.L("LANDLORD_RAISE_5_FOR_THE_EXTRA"), () => (LL(p).rent = r10(rentOf(p) * 1.05), t.sat = cl(t.sat - 8), note(FL_I18N.L("LANDLORD_FAIR_ENOUGH"), FL_I18N.L("LANDLORD_THEY_PAY_IT_A_BIT")))],
          ],
        }),
    },
    {
      id: "skip",
      w: (p, t) => (t.rely < 45 ? 1.2 : 0.1),
      run: (p, t) => {
        rentLoss(p, 2);
        LL(p).tenant = null;
        p.cond = cl(p.cond - ri(3, 9));
        logLine(FL_I18N.L("LANDLORD_SKIPPED_OUT_ON_MY_OWING", { NAME: t.name, TO_LOWER_CASE: p.name.toLowerCase() }));
        pcard(p, {
          title: FL_I18N.L("LANDLORD_THEY_SKIPPED"),
          lead: FL_I18N.L("LANDLORD_VANISHED_OVERNIGHT_THE_KEYS_ARE", { ESC: esc(t.name) }),
          choices: [[FL_I18N.L("DRUGS_UGH"), () => openProp(p)]],
        });
      },
    },
    {
      id: "lawsuit",
      w: (p) => (LL(p).issues.some((i) => i.sev === 3 && i.age >= 1 && !i.hidden) ? 4 : 0),
      run: (p, t) => {
        const c = r50(9000 * scale(p));
        pcard(p, {
          title: FL_I18N.L("LANDLORD_HABITABILITY_LAWSUIT"),
          lead: FL_I18N.L("LANDLORD_SUED_BECAUSE_YOU_NEVER_FIXED", { ESC: esc(t.name) }),
          rows: [[FL_I18N.L("LANDLORD_JUDGMENT"), usdf(c)]],
          choices: [
            [FL_I18N.L("LANDLORD_SETTLE_AND_FIX_IT"), () => (spend(Math.min(c * 0.6, bank())), LL(p).issues.forEach((i) => i.sev === 3 && (i.age = 0)), t.sat = cl(t.sat + 6), note(FL_I18N.L("SERIAL_KILLER_SETTLED"), FL_I18N.L("LANDLORD_YOU_PAY_AND_PROMISE_TO")))],
            [FL_I18N.L("MILEV_PARARESCUE_FIGHT_IT"), () => (rnd() < 0.3 ? note(FL_I18N.L("SERIAL_KILLER_WON"), FL_I18N.L("LANDLORD_THE_JUDGE_RULES_FOR_YOU")) : (spend(Math.min(c * 1.3, bank())), t.sat = cl(t.sat - 15), note(FL_I18N.L("MINING_AND_LOST"), FL_I18N.L("LANDLORD_THE_JUDGE_WAS_NOT_KIND"))))],
          ],
        });
      },
    },
    {
      id: "referral",
      w: (p, t) => (t.sat >= 70 ? 0.7 : 0),
      run: (p, t) => {
        const o = props().filter((x) => x !== p && LL(x).mode === "rent" && !LL(x).tenant)[0];
        if (!o) {
          t.sat = cl(t.sat + 4);
          return note(FL_I18N.L("LANDLORD_GREAT_TENANT"), FL_I18N.L("LANDLORD_TELLS_EVERYBODY_WHAT_A_GOOD", { NAME: t.name }));
        }
        const nt = makeTenant(o, true);
        nt.rely = cl(nt.rely + 15);
        pcard(o, {
          title: FL_I18N.L("LANDLORD_A_FRIEND_OF_THE_TENANT"),
          lead: FL_I18N.L("LANDLORD_RECOMMENDED_YOU_TO_WHO_NEEDS", { ESC: esc(t.name), ESC_2: esc(nt.name), ESC_3: esc(nt.name) }),
          rows: [[FL_I18N.L("SPEND_EVENTS_RENT"), `${usdf(rentOf(o))}/mo`]],
          choices: [
            [FL_I18N.L("MILEV_RANGERS_ACCEPT"), () => {
              const L2 = LL(o);
              L2.tenant = nt;
              const pay = rentOf(o) * 10 * (L2.mgr ? 0.9 : 1);
              earn(pay);
              L2.earned += pay;
              G().total += pay;
              logLine(FL_I18N.L("LANDLORD_MOVED_INTO_MY", { NAME: nt.name, TO_LOWER_CASE: o.name.toLowerCase() }));
              note(FL_I18N.L("LANDLORD_NEW_TENANT"), FL_I18N.L("LANDLORD_MOVES_IN_RIGHT_AWAY_RENT", { NAME: nt.name, USDF: usdf(pay) }));
            }],
            [FL_I18N.L("MILEV_GREENBERETS_PASS"), () => {}, "gray"],
          ],
        });
      },
    },
    {
      id: "tax",
      w: () => 0.4,
      run: (p) => {
        const c = r50(value(p) * 0.004);
        pcard(p, {
          title: FL_I18N.L("LANDLORD_PROPERTY_TAX_REASSESSED"),
          lead: FL_I18N.L("LANDLORD_THE_COUNTY_REASSESSED_THE_PROPERTY"),
          rows: [[FL_I18N.L("LANDLORD_EXTRA_TAX"), usdf(c)]],
          choices: [
            [FL_I18N.L("WORK_EVENTS_PAY_IT"), () => (spend(Math.min(c, bank())), note(FL_I18N.L("ACCOUNT_SECURITY_PAID"), FL_I18N.L("LANDLORD_PART_OF_OWNING_PROPERTY")))],
            [FL_I18N.L("LANDLORD_APPEAL_300"), () => (spend(Math.min(300, bank())), rnd() < 0.45 ? note(FL_I18N.L("LANDLORD_APPEAL_WON"), FL_I18N.L("LANDLORD_THE_COUNTY_REDUCES_THE_BILL")) : (spend(Math.min(c, bank())), note(FL_I18N.L("LANDLORD_APPEAL_LOST"), FL_I18N.L("LANDLORD_YOU_PAY_THE_BILL_AND"))))],
          ],
        });
      },
    },
    {
      id: "squat",
      vacant: true,
      w: (p) => (LL(p).vacYears >= 1 ? 1.5 : 0.4),
      run: (p) => {
        const c = r50(3500 * scale(p));
        pcard(p, {
          title: FL_I18N.L("LANDLORD_SQUATTERS"),
          lead: FL_I18N.L("LANDLORD_SOMEBODY_BROKE_IN_AND_MOVED"),
          rows: [[FL_I18N.L("JOBS_LAWYER"), usdf(c)]],
          choices: [
            [FL_I18N.L("LANDLORD_HIRE_A_LAWYER"), () => (spend(Math.min(c, bank())) && (p.cond = cl(p.cond - 7)), note(FL_I18N.L("MINING_AND_CLEARED"), FL_I18N.L("LANDLORD_IT_TAKES_MONTHS_BUT_THEY")))],
            [FL_I18N.L("LANDLORD_PAY_THEM_TO_LEAVE"), () => (spend(Math.min(bank(), Math.round(c * 0.4))), p.cond = cl(p.cond - 4), note(FL_I18N.L("SOCIAL_ACCOUNTS_GONE"), FL_I18N.L("LANDLORD_A_GRUDGING_DEAL_THEY_ARE")))],
          ],
        });
      },
    },
    {
      id: "breakin_empty",
      vacant: true,
      w: () => 0.8,
      run: (p) => {
        const c = dmg(p, r50(1800 * scale(p)));
        pcard(p, {
          title: FL_I18N.L("LANDLORD_VACANT_PROPERTY_VANDALIZED"),
          lead: FL_I18N.L("LANDLORD_WINDOWS_BROKEN_AND_GRAFFITI_ON"),
          rows: [[FL_I18N.L("JOBS_AND_COST"), usdf(c)]],
          choices: [[FL_I18N.L("WORK_EVENTS_CLEAN_IT_UP"), () => (spend(Math.min(c, bank())), p.cond = cl(p.cond - 4), note(FL_I18N.L("LANDLORD_CLEANED"), FL_I18N.L("LANDLORD_BOARDED_UP_AND_REPAINTED")))]],
        });
      },
    },
  ];

  function pickEvent(p, vacant) {
    const t = LL(p).tenant;
    const opts = EVENTS.filter((e) => !!e.vacant === vacant)
      .map((e) => ({ e, w: vacant ? e.w(p) : t ? e.w(p, t) : 0 }))
      .filter((o) => o.w > 0);
    const tot = opts.reduce((s, o) => s + o.w, 0);
    if (!tot) return null;
    let x = rnd() * tot;
    for (const o of opts) {
      x -= o.w;
      if (x <= 0) return o.e;
    }
    return opts[0].e;
  }

  // ------------------------------------------------------------------ the yearly tick
  const queue = [];
  let running = false;
  const later = (fn) => {
    queue.push(fn);
    pump();
  };
  function pump() {
    if (running) return;
    running = true;
    const step = () => {
      const fn = queue.shift();
      if (!fn) {
        running = false;
        return;
      }
      const go = () => {
        try {
          fn();
        } catch (e) {
          warn("queue", e);
        }
        setTimeout(step, 900);
      };
      typeof whenClear === "function" ? whenClear(go) : go();
    };
    setTimeout(step, 700);
  }

  function yearProp(p, out) {
    const L = LL(p);
    // insurance premium
    if (L.ins) {
      const prem = Math.round(value(p) * 0.0035);
      if (spend(prem)) out.cost += prem;
      else L.ins = false;
    }
    // issues age and escalate
    for (const i of L.issues) {
      i.age++;
      if (i.hidden) {
        p.cond = cl(p.cond - 1);
        if (rnd() < 0.15) {
          i.hidden = false;
          i.cost = Math.round(i.cost * 1.5);
        }
      } else {
        p.cond = cl(p.cond - i.sev);
        if (i.age >= 2 && rnd() < 0.3) i.cost = Math.round(i.cost * 1.25);
      }
    }
    if (L.mode !== "rent") {
      L.vacYears++;
      L.tenant = null;
      if (rnd() < 0.1) {
        const e = pickEvent(p, true);
        e && later(() => e.run(p));
      }
      return;
    }
    const t = L.tenant;
    if (!t) {
      later(() => applicants(p, (ok) => ok && null));
      return;
    }
    // ---------- occupied
    const r = rentOf(p) / market(p);
    const open = L.issues.filter((i) => !i.hidden).reduce((s, i) => s + 4 + i.sev * 3, 0);
    t.sat = cl(t.sat + (r <= 1 ? (1 - r) * 25 : -(r - 1) * 55) - open + ri(-4, 5) + (L.mgr ? 2 : 0) - (t.pet && p.cond < 40 ? 2 : 0));
    t.tidy = cl(t.tidy + ri(-3, 2));
    p.cond = cl(p.cond - Math.round((100 - t.tidy) / 35) * (rnd() < 0.5 ? 1 : 0));
    if (L.prepaid === state.age - 1) L.prepaid = null;
    let months = 12 - Math.floor(L.lost);
    L.lost = 0;
    const lost = t.sat < 22 && rnd() < 0.7;
    if (lost) months -= ri(0, 2);
    const prepaid = L.prepaid === state.age;
    let pay = prepaid ? 0 : rentOf(p) * Math.max(0, months) * (L.mgr ? 0.9 : 1);
    pay = Math.round(pay);
    if (pay) {
      earn(pay);
      out.income += pay;
      L.earned += pay;
      G().total += pay;
    }
    t.lease--;
    // leaves?
    const wantsOut = (t.sat < 25 && rnd() < 0.7) || (t.sat < 45 && rnd() < 0.18) || (t.lease <= 0 && t.sat < 55 && rnd() < 0.5);
    if (wantsOut) {
      L.tenant = null;
      logLine(FL_I18N.L("LANDLORD_MOVED_OUT_OF_MY", { NAME: t.name, TO_LOWER_CASE: p.name.toLowerCase() }));
      if (t.tidy < 40) {
        const i = newIssue(p, false);
        i.name = "Move-out damage";
        i.sev = 2;
        i.cost = r50(1500 * scale(p));
        L.issues.push(i);
      }
      later(() => note(FL_I18N.L("LANDLORD_TENANT_LEFT"), FL_I18N.L("LANDLORD_MOVED_OUT_NEXT_YEAR_YOU", { NAME: t.name, VALUE: t.sat < 40 ? " unhappy" : "", VALUE_2: t.tidy < 40 ? " and left a mess" : "" })));
      L.vacYears = 1;
      return;
    }
    // lease renewal
    if (t.lease <= 0) {
      if (L.mgr) {
        t.lease = ri(1, 3);
      } else
        later(() =>
          pcard(p, {
            title: FL_I18N.L("LANDLORD_LEASE_RENEWAL"),
            lead: FL_I18N.L("LANDLORD_S_LEASE_IS_UP", { ESC: esc(t.name), VALUE: t.sat >= 65 ? FL_I18N.L("LANDLORD_THEY_WOULD_LIKE_TO_STAY") : FL_I18N.L("LANDLORD_THEY_ARE_ON_THE_FENCE") }),
            rows: [[FL_I18N.L("SPEND_EVENTS_RENT"), `${usdf(rentOf(p))}/mo`], [FL_I18N.L("LANDLORD_MOOD"), satLabel(t.sat)]],
            choices: [
              [FL_I18N.L("LANDLORD_RENEW_SAME_RENT"), () => ((t.lease = ri(1, 3)), (t.sat = cl(t.sat + 4)), note(FL_I18N.L("LANDLORD_RENEWED"), FL_I18N.L("LANDLORD_THEY_SIGN_AGAIN")))],
              [FL_I18N.L("LANDLORD_RENEW_5_RENT"), () => ((L.rent = r10(rentOf(p) * 1.05)), (t.lease = ri(1, 3)), (t.sat = cl(t.sat - 8)), rnd() < 0.2 ? ((L.tenant = null), note(FL_I18N.L("LANDLORD_THEY_LEFT"), FL_I18N.L("LANDLORD_THEY_REFUSE_THE_INCREASE_AND"))) : note(FL_I18N.L("LANDLORD_RENEWED"), FL_I18N.L("LANDLORD_THEY_SIGN_WITH_A_SIGH")))],
              [FL_I18N.L("LANDLORD_DO_NOT_RENEW"), () => ((L.tenant = null), logLine(FL_I18N.L("LANDLORD_I_DID_NOT_RENEW_S", { NAME: t.name })), note(FL_I18N.L("LANDLORD_ENDED"), FL_I18N.L("LANDLORD_THEY_HAVE_60_DAYS_TO")))],
            ],
          }),
        );
    }
    // new problems
    const pi = 0.16 + (100 - p.cond) / 260 + (100 - t.tidy) / 600;
    if (rnd() < pi) {
      const hidden = rnd() < 0.3;
      const i = newIssue(p, hidden);
      if (L.mgr && !hidden && i.cost <= r50(1500 * scale(p))) {
        if (spend(i.cost)) {
          out.cost += i.cost;
          p.cond = cl(p.cond + 2);
          out.mgr.push(i.name);
        } else L.issues.push(i);
      } else L.issues.push(i);
      if (!hidden && L.issues.includes(i)) later(() => pcard(p, { title: FL_I18N.L("LANDLORD_MAINTENANCE_REQUEST"), lead: FL_I18N.L("LANDLORD_REPORTS", { ESC: esc(t.name), ESC_2: esc(i.name.toLowerCase()) }), rows: [[FL_I18N.L("LANDLORD_ESTIMATED_COST"), usdf(i.cost)]], choices: [[FL_I18N.L("LANDLORD_HANDLE_IT"), () => repairCard(p, i)], [FL_I18N.L("LANDLORD_LATER"), () => {}, "gray"]] }));
    }
    // events
    const evChance = L.mgr ? 0.35 : 0.55;
    if (rnd() < evChance) {
      const e = pickEvent(p, false);
      if (e) later(() => e.run(p, LL(p).tenant || t));
    }
  }

  function tick(force) {
    if (!enabled()) return;
    const g = G();
    if (g.tickAge === state.age && !force) return;
    g.tickAge = state.age;
    const out = { income: 0, cost: 0, mgr: [] };
    for (const p of props()) {
      try {
        yearProp(p, out);
      } catch (e) {
        warn("yearProp", e);
      }
    }
    if (out.income || out.cost) {
      logLine(FL_I18N.L("LANDLORD_RENT_COLLECTED_THIS_YEAR", { USDF: usdf(out.income), VALUE: out.cost ? ` (insurance and small fixes ${usdf(out.cost)})` : "" }));
      later(() => note(FL_I18N.L("RENTALS_RENTAL_INCOME"), FL_I18N.L("LANDLORD_CAME_IN_FROM_YOUR_TENANTS", { USDF: usdf(out.income), VALUE: out.cost ? ` Insurance and small repairs cost ${usdf(out.cost)}.` : "", VALUE_2: out.mgr.length ? ` Your manager handled: ${out.mgr.join(", ").toLowerCase()}.` : "" })));
    }
  }

  // ------------------------------------------------------------------ boot
  function boot() {
    if (typeof state === "undefined" || typeof openAssets !== "function" || typeof jCard !== "function" || !document.getElementById("ageBtn") || typeof sList === "undefined") return setTimeout(boot, 150);
    const origAssets = window.openAssets;
    window.openAssets = function () {
      const r = origAssets.apply(this, arguments);
      try {
        const row = sList.querySelector('[data-soon="Landlord"]');
        if (row) {
          const ps = props();
          const occ = ps.filter((p) => LL(p).tenant).length;
          const sp = row.querySelector("span");
          if (sp && ps.length) sp.textContent = occ ? FL_I18N.L("LANDLORD_TENANT_MO", { OCC: occ, VALUE: occ === 1 ? "" : "s", USDF: usdf(ps.reduce((s, p) => s + (LL(p).tenant ? rentOf(p) : 0), 0)) }) : FL_I18N.L("LANDLORD_RENT_OUT_YOUR_HOUSES_MANAGE");
          row.removeAttribute("data-soon");
          row.onclick = () => {
            try {
              play("choice");
            } catch {}
            openMain();
          };
        }
      } catch (e) {
        warn("assets", e);
      }
      return r;
    };
    document.getElementById("ageBtn").addEventListener("click", () =>
      setTimeout(() => {
        try {
          tick();
        } catch (e) {
          warn("tick", e);
        }
      }, 1100),
    );
    console.log("[landlord] loaded");
  }

  window.FL_LAND = {
    open: openMain,
    tick: () => tick(true),
    EVENTS,
    event: (p, id) => {
      const e = EVENTS.find((x) => x.id === id);
      const L = LL(p);
      if (!L.tenant) L.tenant = makeTenant(p, false);
      if (e) e.run(p, L.tenant);
    },
    LL,
    market,
    props,
  };
  boot();
})();
