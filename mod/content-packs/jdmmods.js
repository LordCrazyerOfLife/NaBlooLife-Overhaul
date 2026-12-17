/* [mod] "JDM Mods": a Shopping store for drift cars and parts (id "jdm-mods" in modloader.js, data in jdmmods-data.js).
 * Cars: 60 JDM sprites (cars/jdm-NN.png), a new random selection every year (new and used). Parts: 105 pieces (jdmparts/),
 * one part per slot per car; every part adds rating points that Drift Boy (drift.js) counts, a roll cage / harness make
 * crashes cheaper. Cars are pushed to state.cars with their parts in car.parts = [{slot, id, n, bonus}].
 */
(() => {
  "use strict";
  if (window.FL_JDMMODS) return;
  const rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pickN = (arr, n) => arr.slice().sort(() => rnd() - 0.5).slice(0, n);
  const money = (n) => (typeof usd === "function" ? usd(n) : "$" + Math.round(n).toLocaleString("en-US"));
  const price = (n) => (!n ? 0 : typeof localPrice === "function" ? localPrice(n) : n);
  const say = (t) => typeof window.say === "function" && window.say(t);
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const ICON = "cars/jdm-13.png";
  const DEALER = L("JDMMODS_JDM_MODS");
  const CAT_ICON = {
    "Engine & Turbo": "turbo-engine-swap-4-cyl", "Intake & Cooling": "front-mount-intercooler", "Suspension & Steering": "purple-coilovers",
    Brakes: "red-6-pot-caliper-kit", "Wheels & Tires": "gold-mesh-wheel", "Interior & Safety": "racing-seat", "Body & Aero": "carbon-gt-wing",
  };
  const parts = () => window.JDM_PARTS || [];
  const cats = () => window.JDM_CATS || [];
  const defs = () => window.JDM_CARS || [];
  const cars = () => (Array.isArray(state.cars) ? state.cars : (state.cars = []));
  const carName = (c) => `${c.make || ""} ${c.model || ""}`.trim();
  const carImg = (c) => (c && c.sprite ? `cars/${c.sprite}.png` : `cars/${(c && c.type) || "coupe"}-${(c && c.color) || "black"}.png`);
  const rating = (c) => (window.FL_DRIFT && FL_DRIFT.carRating ? Math.round(FL_DRIFT.carRating(c)) : null);
  const yearNow = () => (state.birthYear || 0) + (state.age || 0);

  // ------------------------------------------------------------------ yearly stock of drift cars
  function stock() {
    const y = yearNow();
    if (!state.jdmShop || state.jdmShop.year !== y) {
      state.jdmShop = {
        year: y,
        cars: pickN(defs(), 12).map((d) => {
          const used = rnd() < 0.3,
            cond = used ? ri(45, 88) : 100;
          const p = used ? d.price * (0.45 + (0.55 * cond) / 100) * (0.95 + rnd() * 0.1) : d.price * (0.95 + rnd() * 0.15);
          return { i: d.i, used, cond, price: Math.max(500, Math.round(p / 50) * 50) };
        }),
      };
    }
    return state.jdmShop.cars;
  }

  // ------------------------------------------------------------------ screens
  const row = (id, icon, t, s) =>
    `<div class="row" data-j="${id}"><img src="${icon}" alt="" style="object-fit:contain"><div class="t"><b>${t}</b><span>${s}</span></div>${chev()}</div>`;
  const sec = (t) => `<div class="sec">${t}</div>`;
  function screenOf(title, back, html) {
    sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = back;
    sList.innerHTML = html;
    sList.scrollTop = 0;
    screen.classList.add("open");
  }
  function bind(map) {
    sList.querySelectorAll("[data-j]").forEach((el) => {
      el.onclick = () => {
        if (typeof play === "function") play("choice");
        const f = map[el.dataset.j];
        if (f) f();
      };
    });
  }
  const back = () => (typeof openShopping === "function" ? openShopping() : screen.classList.remove("open"));

  let carsOpen = false; // the drift-car list is a dropdown: closed until you tap it
  function openShop() {
    const st = stock();
    const map = {};
    let list = "";
    st.forEach((l, k) => {
      const d = defs().find((x) => x.i === l.i);
      if (!d) return;
      list += row(`car${k}`, `cars/jdm-${String(d.i).padStart(2, "0")}.png`, `${esc(d.make)} ${esc(d.model)} <em>(${l.used ? FL_I18N.L("JDMMODS_USED", { COND: l.cond }) : FL_I18N.L("HOUSING_CARS_NEW")} · ${d.color})</em>`, `${money(price(l.price))}`).replace('style="object-fit:contain"', 'style="object-fit:contain;width:64px"');
      map[`car${k}`] = () => carCard(l, d);
    });
    if (!st.length) list = `<div class="row dis"><img src="${ICON}" alt=""><div class="t"><b>${FL_I18N.L("MUSICIAN_SOLD_OUT")}</b><span>${FL_I18N.L("JDMMODS_NEW_STOCK_NEXT_YEAR")}</span></div></div>`;
    let html =
      `<div class="row" style="cursor:default"><img src="${ICON}" alt="" style="object-fit:contain"><div class="t"><b>${DEALER}</b><span>${FL_I18N.L("JDMMODS_DRIFT_CARS_AND_PARTS_STRAIGHT")}</span></div></div>` +
      sec(L("JDMMODS_DRIFT_CARS")) +
      `<div class="row" data-j="toggle"><img src="${ICON}" alt="" style="object-fit:contain"><div class="t"><b>${FL_I18N.L("JDMMODS_CARS_IN_STOCK_FOR", { YEAR_NOW: yearNow() })}</b><span>${FL_I18N.L("JDMMODS_CAR_TAP_TO_THE_LIST", { LENGTH: st.length, VALUE: st.length === 1 ? "" : "s", VALUE_2: carsOpen ? "close" : "open" })}</span></div><span id="jdmArrow" style="font-size:22px;opacity:.8;padding-right:6px">${carsOpen ? "▾" : "▸"}</span></div>` +
      `<div id="jdmCarsBox" style="display:${carsOpen ? "block" : "none"}">${list}</div>`;
    html += sec(FL_I18N.L("JDMMODS_PARTS"));
    cats().forEach((c, k) => {
      html += row(`cat${k}`, `jdmparts/${CAT_ICON[c]}.png`, c, FL_I18N.L("JDMMODS_PARTS_2", { LENGTH: parts().filter((p) => p.c === c).length }));
      map[`cat${k}`] = () => openCat(c);
    });
    html += sec(L("JDMMODS_YOUR_CARS")) + row("mine", ICON, L("JDMMODS_INSTALLED_PARTS"), L("JDMMODS_CAR_IN_YOUR_GARAGE", { LENGTH: cars().length, VALUE: cars().length === 1 ? "" : "s" }));
    map.mine = openMine;
    map.toggle = () => {
      carsOpen = !carsOpen;
      const box = document.getElementById("jdmCarsBox");
      const arrow = document.getElementById("jdmArrow");
      if (box) box.style.display = carsOpen ? "block" : "none";
      if (arrow) arrow.textContent = carsOpen ? "▾" : "▸";
      const sub = sList.querySelector('[data-j="toggle"] .t span');
      if (sub) sub.textContent = L("JDMMODS_CAR_TAP_TO_THE_LIST", { LENGTH: st.length, VALUE: st.length === 1 ? "" : "s", VALUE_2: carsOpen ? "close" : "open" });
    };
    html += `<div class="mm-foot" style="padding:10px 14px;text-align:left">${FL_I18N.L("JDMMODS_THE_SHOWROOM_GETS_A_NEW")}</div>`;
    screenOf(L("JDMMODS_JDM_MODS_2"), back, html);
    bind(map);
  }

  function carCard(l, d) {
    jCard({
      tag: DEALER, iconSrc: `cars/jdm-${String(d.i).padStart(2, "0")}.png`, title: `${d.make} ${d.model}`, close: true,
      lead: l.used ? L("JDMMODS_A_USED_ONE_IN_CONDITION", { COLOR: d.color, COND: l.cond }) : L("JDMMODS_A_CLEAN_ONE_STRAIGHT_OFF", { COLOR: d.color }),
      rows: [[FL_I18N.L("HOUSING_CARS_PRICE"), money(price(l.price))], [FL_I18N.L("HOUSING_CARS_CONDITION"), `${l.cond}%`], [L("JDMMODS_DRIFT_BONUS"), `+${d.db}`]],
      choices: [
        [L("JDMMODS_BUY_IT", { MONEY: money(price(l.price)) }), () => buyCar(l, d)],
        [L("LIFE_AND_NOT_TODAY"), () => openShop(), "gray"],
      ],
    });
  }
  function buyCar(l, d) {
    if (state.age < 18) return notice(DEALER, L("JDMMODS_YOU_MUST_BE_AT_LEAST"), null, true);
    const cost = price(l.price);
    if ((state.money || 0) < cost) return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("JDMMODS_YOU_NEED_FOR_THE", { MONEY: money(cost), MAKE: d.make, MODEL: d.model }), null, true);
    state.money -= cost;
    const c = {
      make: d.make, model: d.model, type: "coupe", color: d.color, price: d.price, base: d.price, age: l.used ? ri(6, 22) : 1, cond: l.cond,
      sprite: `jdm-${String(d.i).padStart(2, "0")}`, dbonus: d.db, cls: FL_I18N.L("ERA_ACTIVITIES_DRIFT"), dt: { tires: 0, susp: 0, diff: 0, turbo: 0 }, parts: [],
    };
    cars().push(c);
    state.jdmShop.cars = state.jdmShop.cars.filter((x) => x !== l);
    if (typeof chaChing === "function") chaChing();
    if (typeof renderStats === "function") renderStats();
    say(L("JDMMODS_I_BOUGHT_A_AT_JDM", { VALUE: l.used ? "used " : "", MAKE: d.make, MODEL: d.model }));
    notice(FL_I18N.L("SMUGGLING_DELIVERED"), L("JDMMODS_THE_IS_IN_YOUR_GARAGE", { MAKE: d.make, MODEL: d.model }), () => openShop(), true);
  }

  function openCat(c) {
    const list = parts().filter((p) => p.c === c);
    const map = {};
    let html = sec(c);
    list.forEach((p, k) => {
      html += row(`p${k}`, `jdmparts/${p.f}.png`, esc(p.n), FL_I18N.L("JDMMODS_RATING", { MONEY: money(price(p.p)), B: p.b, S: p.s }));
      map[`p${k}`] = () => partCard(p, c);
    });
    screenOf(c.toUpperCase(), openShop, html);
    bind(map);
  }
  function partCard(p, c) {
    const list = cars();
    if (!list.length) return notice(DEALER, L("JDMMODS_YOU_NEED_A_CAR_TO"), () => openShop(), true);
    jCard({
      tag: DEALER, iconSrc: `jdmparts/${p.f}.png`, title: p.n, close: true,
      lead: L("JDMMODS_SLOT_A_NEW_PART_IN", { S: p.s, B: p.b, VALUE: p.s === "cage" ? L("JDMMODS_AND_CRASHES_HURT_THE_CAR") : p.s === "harness" ? L("JDMMODS_AND_CRASHES_HURT_YOU_LESS") : "" }),
      rows: [[FL_I18N.L("HOUSING_CARS_PRICE"), money(price(p.p))], [L("JDMMODS_RATING_BONUS"), `+${p.b}`]],
      choices: [
        ...list.slice(0, 6).map((car) => [L("JDMMODS_FIT_ON", { CAR_NAME: carName(car), VALUE: rating(car) != null ? ` (rating ${rating(car)})` : "" }), () => install(car, p, c)]),
        [FL_I18N.L("WAR_AND_BACK"), () => openCat(c), "gray"],
      ],
    });
  }
  function install(car, p, c) {
    const cost = price(p.p);
    if ((state.money || 0) < cost) return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("JDMMODS_THIS_PART_COSTS", { MONEY: money(cost) }), () => openCat(c), true);
    const before = rating(car);
    state.money -= cost;
    car.parts = (car.parts || []).filter((x) => x.slot !== p.s);
    car.parts.push({ slot: p.s, id: p.f, n: p.n, bonus: p.b });
    if (p.s === "cage") car.cage = true;
    if (p.s === "harness") car.harness = true;
    if (p.s === "plate" && state.drift && state.drift.active) state.drift.rep = Math.min(100, (state.drift.rep || 0) + 2);
    if (typeof chaChing === "function") chaChing();
    if (typeof renderStats === "function") renderStats();
    say(L("JDMMODS_I_FITTED_ON_MY", { N: p.n, CAR_NAME: carName(car) }));
    const after = rating(car);
    jCard({
      tag: DEALER, iconSrc: `jdmparts/${p.f}.png`, title: FL_I18N.L("COUNTERFEIT_INSTALLED"), lead: L("JDMMODS_IS_ON_THE", { N: p.n, CAR_NAME: carName(car) }),
      rows: [[FL_I18N.L("ACCOUNT_SECURITY_PAID"), money(cost)], ...(before != null && after != null ? [[L("JDMMODS_DRIFT_RATING"), `${before} → ${after}`]] : [[L("JDMMODS_RATING_BONUS"), `+${p.b}`]])],
      choices: [[L("JDMMODS_KEEP_SHOPPING"), () => openCat(c)], [FL_I18N.L("MAFIA_DONE"), () => openShop(), "gray"]],
    });
  }
  function openMine() {
    const map = {};
    let html = sec(L("JDMMODS_YOUR_CARS"));
    cars().forEach((c, k) => {
      const ps = c.parts || [];
      html += row(`m${k}`, carImg(c), esc(carName(c)), FL_I18N.L("JDMMODS_PART", { LENGTH: ps.length, VALUE: ps.length === 1 ? "" : "s", VALUE_2: rating(c) != null ? ` · rating ${rating(c)}` : "" }));
      map[`m${k}`] = () =>
        jCard({
          tag: DEALER, iconSrc: carImg(c), title: carName(c), close: true,
          lead: ps.length ? L("JDMMODS_INSTALLED_PARTS_2") : L("JDMMODS_NO_AFTERMARKET_PARTS_YET"),
          rows: ps.map((x) => [x.slot, `${x.n} (+${x.bonus})`]),
          choices: [["OK", () => openMine()]],
        });
    });
    if (!cars().length) html += `<div class="row dis"><img src="${ICON}" alt=""><div class="t"><b>${FL_I18N.L("SPECIAL_LIFE_NO_CARS")}</b><span>${FL_I18N.L("JDMMODS_BUY_ONE_AT_JDM_MODS")}</span></div></div>`;
    screenOf(L("JDMMODS_INSTALLED_PARTS_3"), openShop, html);
    bind(map);
  }

  // ------------------------------------------------------------------ Shopping row
  function addRow() {
    if (typeof isOldEra === "function" && isOldEra()) return;
    if (document.getElementById("jdmShopRow")) return;
    const html =
      `<div class="sec">${DEALER}</div><div class="row" id="jdmShopRow"><img src="${ICON}" alt="" style="object-fit:contain"><div class="t"><b>${DEALER}</b><span>${FL_I18N.L("JDMMODS_DRIFT_CARS_AND_PERFORMANCE_PARTS")}</span></div>${chev()}</div>`;
    const brokers = [...sList.querySelectorAll(".sec")].find((s) => s.textContent.trim() === "Real Estate Brokers");
    brokers ? brokers.insertAdjacentHTML("beforebegin", html) : sList.insertAdjacentHTML("beforeend", html);
    document.getElementById("jdmShopRow").onclick = () => (typeof play === "function" && play("choice"), openShop());
  }
  function boot() {
    if (typeof openShopping !== "function" || typeof sList === "undefined") return setTimeout(boot, 80);
    const orig = window.openShopping;
    window.openShopping = function () {
      const r = orig.apply(this, arguments);
      try {
        if (typeof sTitle !== "undefined" && sTitle.textContent === "SHOPPING") addRow();
      } catch (e) {
        console.warn("[jdmmods] shopping", e);
      }
      return r;
    };
    try {
      openShopping = window.openShopping;
    } catch {}
    window.FL_JDMMODS = { open: openShop, stock };
  }
  boot();
})();
