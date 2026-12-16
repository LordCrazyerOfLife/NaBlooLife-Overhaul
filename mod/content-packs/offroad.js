/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.

Codigo propietario. Prohibida su copia, re-alojamiento, redistribucion o
reutilizacion total o parcial sin permiso escrito del autor.
*/
/* [mod] Off-Road (offroad.js): la actividad Off-Road como en BitLife, con su tienda.
 * Activities > Premium Activities > Luxury > Off-Road (luxury.js es la puerta de entrada).
 *  - Off-Road Motors: el concesionario (ATV desde $600, buggies, 4x4, pickups) del catalogo de offroad-data.js.
 *  - Tus vehiculos: salir (una vez por año y por vehiculo), reparar, vender.
 *  - La salida son 1-3 escenarios encadenados con decisiones; el vehiculo se daña y puedes lesionarte.
 * Estado: state.offroadGarage = [{ id, cond, bought, used }].
 * Debug: FL_OFFROAD.open(), FL_OFFROAD.applyEffects(v, eff, stateFalso).
 */
(() => {
  "use strict";
  if (window.FL_OFFROAD) return;

  const D = window.FL_OFFROAD_DATA;
  if (!D || !D.VEHICLES || !D.SCENARIOS) return console.warn("[offroad] data missing");

  const money = (n) =>
    typeof usd === "function" ? usd(Math.round(n)) : "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
  const price = (n) => Math.max(5, Math.round(typeof localPrice === "function" ? localPrice(n) : n));
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const ch = (p) => Math.random() < p;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const dots = () => (typeof DOTS !== "undefined" ? DOTS : "");
  const back = () => (typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;");

  const garage = () => (Array.isArray(state.offroadGarage) ? state.offroadGarage : (state.offroadGarage = []));
  const oldEra = () => typeof isOldEra === "function" && isOldEra();
  const hasCarLicense = () => !!state.license || (window.FL_LICENSES && typeof FL_LICENSES.has === "function" && FL_LICENSES.has("car"));
  function blockNoLicense() {
    if (oldEra() || hasCarLicense()) return false;
    if (typeof drivingLicenseCard === "function") { drivingLicenseCard(); return true; }
    if (typeof notice === "function") notice("License needed", "You need a driving license to buy and drive an off-road vehicle.", null, true);
    return true;
  }
  const def = (id) => D.VEHICLES.find((v) => v.id === id);
  const value = (v) => Math.max(0, Math.round((Number(v.price) || 0) * (0.55 + (Number(v.cond) || 100) / 300)));
  const repairCost = (v) => Math.max(60, Math.round(v.price * 0.08 * ((100 - (Number(v.cond) || 100)) / 100) * 4) + 60);

  function openScreen(title, backFn, html) {
    sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    sBack.innerHTML = back();
    sBack.onclick = backFn;
    sList.innerHTML = html;
    sList.scrollTop = 0;
    screen.classList.add("open");
  }
  const sayIt = (s) => {
    try {
      say(s);
    } catch {}
  };
  const refresh = () => {
    try {
      renderStats();
    } catch {}
  };

  // ------------------------------------------------------------------ effects (pure enough to test)
  const STATS = { H: "Happiness", He: "Health", Sm: "Smarts", L: "Looks" };
  function applyEffects(v, eff, S = state) {
    if (!eff) return S;
    S.stats ||= {};
    for (const k in STATS) {
      const n = Number(eff[k]) || 0;
      if (!n) continue;
      const key = STATS[k];
      S.stats[key] = cl((Number(S.stats[key]) || 0) + n);
    }
    if (eff.$) S.money = (Number(S.money) || 0) + Math.round(eff.$);
    if (v && eff.dmg) v.cond = cl((Number(v.cond) || 100) - eff.dmg);
    return S;
  }

  // ------------------------------------------------------------------ the activity screen
  function openMenu() {
    const list = garage();
    const row = (v, i) =>
      `<div class="row" data-or-v="${i}"><img src="${v.img}" alt="" style="object-fit:contain"><div class="t"><b>${esc(v.name)} <em>(${esc(v.tag || "Off-road")})</em></b><span>${Math.round(v.cond)}% condition · ${money(value(v))}</span></div>${chev()}</div>`;
    const html =
      `<div class="row" data-or="store"><img src="offroad/buggy-02-rzr-blue.png" alt="" style="object-fit:contain"><div class="t"><b>Off-Road Motors</b><span>ATVs from $600, buggies, 4x4s and pickups</span></div>${chev()}</div>` +
      (list.length ? `<div class="sec">Your vehicles</div>` + list.map(row).join("") : "") +
      (list.length ? "" : `<div class="row" style="cursor:default"><img src="offroad/atv-01-red.png" alt="" style="object-fit:contain"><div class="t"><b>No off-road vehicle</b><span>Visit Off-Road Motors at the top of this screen</span></div></div>`) +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">You can take each vehicle out once a year. The trail damages it, and repairs are not free.</div>`;
    openScreen("OFF-ROAD", () => (window.FL_LUXURY ? FL_LUXURY.open() : openActivities()), html);
    const store = sList.querySelector('[data-or="store"]');
    if (store)
      store.onclick = () => {
        typeof play === "function" && play("choice");
        openStore();
      };
    sList.querySelectorAll("[data-or-v]").forEach((el) => {
      el.onclick = () => {
        typeof play === "function" && play("choice");
        vehicleCard(garage()[Number(el.dataset.orV)]);
      };
    });
  }

  function openStore() {
    const sorted = D.VEHICLES.slice().sort((a, b) => a.price - b.price);
    const html =
      `<div class="sec">Off-Road Motors</div>` +
      sorted
        .map(
          (v) =>
            `<div class="row" data-or-buy="${v.id}"><img src="${v.img}" alt="" style="object-fit:contain"><div class="t"><b>${esc(v.name)} <em>(${esc(v.tag)})</em></b><span>${money(price(v.price))} · ${esc(v.speed)} · ${v.seats} seat${v.seats === 1 ? "" : "s"}</span></div>${chev()}</div>`,
        )
        .join("") +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Off-roading needs a vehicle that can take it. Cheaper ATVs are great for mud; the big pickups handle sand and rock.</div>`;
    openScreen("OFF-ROAD MOTORS", openMenu, html);
    sList.querySelectorAll("[data-or-buy]").forEach((el) => {
      el.onclick = () => {
        typeof play === "function" && play("choice");
        buyCard(def(el.dataset.orBuy));
      };
    });
  }

  function buyCard(v) {
    if (!v) return openStore();
    const cost = price(v.price);
    jCard({
      tag: v.tag,
      iconSrc: v.img,
      title: v.name,
      close: openStore,
      lead: v.desc,
      rows: [
        ["Price", money(cost)],
        ["Top speed", v.speed],
        ["Seats", String(v.seats)],
      ],
      choices: [
        [
          `Buy it — ${money(cost)}`,
          () => {
            if (state.age < 16) return notice("Too young", "You must be at least 16 to buy and drive an off-road vehicle.", null, true);
            if (blockNoLicense()) return;
            if (state.money < cost)
              return notice("Not enough", `You need ${money(cost)} to buy the ${esc(v.name)}.`, null, false);
            state.money -= cost;
            garage().push({ id: v.id, name: v.name, tag: v.tag, img: v.img, price: v.price, speed: v.speed, seats: v.seats, cond: 100, bought: state.age, used: -1 });
            sayIt(`I bought a ${v.name} for ${money(cost)}. It is ready for the trail.`);
            refresh();
            if (typeof chaChing === "function") chaChing();
            notice("Delivered", `The ${esc(v.name)} is yours. Take it out from Activities, Luxury, Off-Road.`, openMenu, true);
          },
        ],
        ["Not today", openStore],
      ],
    });
  }

  function vehicleCard(v) {
    if (!v) return openMenu();
    const avoid = v.used === state.age;
    jCard({
      tag: v.tag || "Off-road",
      iconSrc: v.img,
      title: v.name,
      close: openMenu,
      lead: `Bought at age ${v.bought}. ${avoid ? "You already took it out this year." : "The trail is waiting."}`,
      rows: [
        ["Value", money(value(v))],
        ["Top speed", v.speed],
        ["Seats", String(v.seats)],
      ],
      bars: [["Condition", Math.max(1, Math.round(v.cond))]],
      choices: [
        [
          avoid ? "Already out this year" : "Go off-roading",
          () => {
            if (avoid) return notice("Already out", `You already took the ${esc(v.name)} off-road this year.`, null, true);
            if (state.age < 16) return notice("Too young", "You must be at least 16 to drive off-road.", null, true);
            if (blockNoLicense()) return;
            chooseCompanion(v);
          },
        ],
        [
          `Repair it — ${money(repairCost(v))}`,
          () => {
            const cost = repairCost(v);
            if (v.cond >= 99) return notice("Nothing to fix", "It is in perfect shape.", null, true);
            if (state.money < cost) return notice("Not enough", `The repair costs ${money(cost)}.`, null, false);
            state.money -= cost;
            v.cond = 100;
            refresh();
            sayIt(`I paid ${money(cost)} to put the ${v.name} back in shape.`);
            notice("Fixed", "New tires, fresh oil and a straightened skid plate. It runs like new.", openMenu, true);
          },
        ],
        [
          `Sell it — ${money(Math.round(value(v) * 0.9))}`,
          () => {
            const offer = Math.round(value(v) * 0.9);
            const sell = () => {
              const i = garage().indexOf(v);
              if (i < 0) return;
              garage().splice(i, 1);
              state.money += offer;
              refresh();
              if (typeof chaChing === "function") chaChing();
              sayIt(`I sold the ${v.name} for ${money(offer)}.`);
              notice("Sold", `You sold the ${esc(v.name)} for ${money(offer)}.`, openMenu, true);
            };
            if (typeof iosConfirm === "function") iosConfirm("Sell it", `Sell your ${esc(v.name)} for ${money(offer)}?`, sell);
            else sell();
          },
        ],
      ],
    });
  }

  // ------------------------------------------------------------------ companions
  function people() {
    const out = [];
    try {
      const add = (p) => {
        if (p && !p.dead && p.first && out.length < 40 && !out.includes(p)) out.push(p);
      };
      if (state.spouse && !state.spouse.dead) add(state.spouse);
      (state.friends || []).forEach(add);
      (state.family || []).forEach((p) => {
        if (typeof famOn === "function" && !famOn(p)) return;
        add(p);
      });
    } catch {}
    return out.slice(0, 12);
  }

  function chooseCompanion(v) {
    const list = people();
    const html =
      `<div class="row" data-or-go="alone"><img src="offroad/${v.id}.png" alt="" style="object-fit:contain"><div class="t"><b>Go alone</b><span>Nobody to argue with about the route</span></div>${dots()}</div>` +
      (list.length ? `<div class="sec">Bring someone</div>` : "") +
      list
        .map((p, i) => {
          const age = typeof relAge === "function" ? Math.max(0, relAge(p)) : p.age || "";
          return `<div class="row" data-or-go="${i}"><img src="emoji/${p.g === "f" ? "1f469" : "1f468"}.png" alt=""><div class="t"><b>${esc(p.first)}${p.last ? " " + esc(p.last) : ""}</b><span>${p.kind || (p.friend ? "friend" : "family")}${age ? ` · ${age}` : ""}</span></div>${dots()}</div>`;
        })
        .join("") +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Company makes the day better. It also means someone else is in the vehicle when it goes wrong.</div>`;
    openScreen("WHO IS COMING?", openMenu, html);
    sList.querySelectorAll("[data-or-go]").forEach((el) => {
      el.onclick = () => {
        typeof play === "function" && play("choice");
        const k = el.dataset.orGo;
        startTrip(v, k === "alone" ? null : list[Number(k)]);
      };
    });
  }

  // ------------------------------------------------------------------ the trip
  function startTrip(v, person) {
    const n = 1 + (ch(0.55) ? 1 : 0) + (ch(0.3) ? 1 : 0);
    const pool = D.SCENARIOS.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const trip = { v, person, events: pool.slice(0, n), i: 0, dmg: 0, cash: 0, hurt: 0, notes: [] };
    v.used = state.age;
    v.cond = cl(v.cond - (typeof rint === "function" ? rint(1, 3) : 2));
    sayIt(`I took the ${v.name} off-road${person ? ` with ${person.first}` : ""}.`);
    nextEvent(trip);
  }

  function nextEvent(trip) {
    if (trip.i >= trip.events.length) return tripSummary(trip);
    const e = trip.events[trip.i++];
    jCard({
      tag: "Off-Road",
      iconSrc: e.icon,
      title: e.title,
      lead: e.lead,
      rows: [
        ["Vehicle", trip.v.name],
        ["Condition", `${Math.round(trip.v.cond)}%`],
        ...(trip.person ? [["With", trip.person.first]] : []),
      ],
      choices: e.choices.map(([label, eff]) => [
        label,
        () => {
          const before = Number(trip.v.cond) || 0;
          applyEffects(trip.v, eff, state);
          const lost = Math.max(0, before - (Number(trip.v.cond) || 0));
          trip.dmg += lost;
          trip.cash += Number(eff.$) || 0;
          if ((Number(eff.He) || 0) <= -3) trip.hurt++;
          refresh();
          resultCard(trip, e, label, eff);
        },
      ]),
    });
  }

  function resultCard(trip, e, label, eff) {
    const bits = [];
    if (eff.H) bits.push(`${eff.H > 0 ? "+" : ""}${eff.H} happiness`);
    if (eff.He) bits.push(`${eff.He > 0 ? "+" : ""}${eff.He} health`);
    if (eff.Sm) bits.push(`+${eff.Sm} smarts`);
    if (eff.L) bits.push(`+${eff.L} looks`);
    if (eff.$) bits.push(`${eff.$ > 0 ? "+" : ""}${money(eff.$)}`);
    if (eff.dmg) bits.push(`${eff.dmg}% damage`);
    const result = (e.choices.find((c) => c[0] === label) || [])[2] || "";
    jCard({
      tag: "Off-Road",
      iconSrc: e.icon,
      title: e.title,
      lead: result,
      rows: [["You chose", label], ...(bits.length ? [["Result", bits.join(" · ")]] : [])],
      bars: [["Condition", Math.max(1, Math.round(trip.v.cond))]],
      choices: [["Continue", () => nextEvent(trip)]],
    });
  }

  function tripSummary(trip) {
    const last = trip.i >= trip.events.length;
    if (!last) return nextEvent(trip);
    let extra = "";
    if (trip.person && typeof trip.person.rel === "number") {
      trip.person.rel = cl(trip.person.rel + (trip.hurt ? 6 : 4));
      extra = trip.hurt ? ` ${esc(trip.person.first)} needed a doctor afterwards, but the day brought you closer.` : ` ${esc(trip.person.first)} had a great time.`;
    }
    if (trip.v.cond < 20) extra += " The vehicle is in bad shape: repair it before the next trip.";
    const cond = Math.round(trip.v.cond);
    const title = cond >= 70 ? "Great day out" : cond >= 40 ? "Filthy and happy" : "That was rough";
    notice(
      title,
      `${trip.notes.length ? trip.notes.join(" ") : "You made it back to the trailhead."}${` The ${esc(trip.v.name)} is at ${cond}% condition.`}${extra}`,
      openMenu,
      true,
    );
    refresh();
  }

  // La fila de Activities la pone luxury.js (Activities > Premium Activities > Luxury).
  function boot() {
    if (typeof state === "undefined" || typeof jCard !== "function" || !document.getElementById("ageBtn") || typeof sList === "undefined")
      return setTimeout(boot, 150);
    console.log("[offroad] loaded");
  }

  window.FL_OFFROAD = {
    VEHICLES: D.VEHICLES,
    SCENARIOS: D.SCENARIOS,
    open: openMenu,
    store: openStore,
    garage,
    applyEffects,
    value,
    repairCost,
  };
  boot();
})();
