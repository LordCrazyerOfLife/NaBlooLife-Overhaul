/* [base] Garage for NaBlooLife.
 *
 * Assets -> Garage: every vehicle you own lives here, split in four sections:
 *   Cars (state.cars), Motorcycles, Marina (boats) and Hangar (planes and helicopters) (state.eliteVehicles).
 * Cars keep the game's own menu (openCar). Motorcycles, boats and aircraft now get the SAME activities as cars:
 * View, Abandon, Drive (Ride / Sail / Fly), Garage, Gift, Maintenance, Pay Off, Repair, Sell (dealer, ad with offers or
 * black market) and Scrap. The old per-car rows in Assets and the elite-life row are replaced by one Garage row, and
 * the car menu's "Garage" entry (it used to say coming soon) opens this screen.
 * Debug: FL_GARAGE.open(), FL_GARAGE.sections().
 */
(() => {
  "use strict";
  if (window.FL_GARAGE) return;

  const rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const warn = (w, e) => console.warn("[garage] " + w, e);
  const usdf = (n) => {
    try {
      return usd(n);
    } catch {
      return "$" + Math.round(n).toLocaleString("en-US");
    }
  };
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const dots = () => (typeof DOTS !== "undefined" ? DOTS : "");
  const barColor = (v) => (typeof barCol === "function" ? barCol(v) : v >= 31 ? "#2fa03b" : v >= 13 ? "#f5841f" : "#b3261e");
  const logLine = (s) => {
    try {
      say(s);
    } catch {}
  };
  const note = (t, m, cb, rows) => notice(t, m, cb || null, true, rows || "");
  const broke = (n) => {
    try {
      return brokeRows(n);
    } catch {
      return "";
    }
  };
  const refresh = () => {
    try {
      renderStats();
    } catch {}
  };

  // ------------------------------------------------------------------ what lives where
  const fleet = () => (Array.isArray(state.eliteVehicles) ? state.eliteVehicles : (state.eliteVehicles = []));
  const KIND = {
    sportbikes: { noun: "motorcycle", short: FL_I18N.L("ELITE_LIFE_BIKE"), verb: FL_I18N.L("BIKES_RIDE"), past: "rode", lic: "motorcycle", out: L("GARAGE_TAKE_IT_OUT_FOR_A"), gone: L("GARAGE_LEFT_IT_ON_THE_SIDE") },
    boats: { noun: "boat", short: FL_I18N.L("SPEND_EVENTS_BOAT"), verb: FL_I18N.L("GARAGE_SAIL"), past: "sailed", lic: "boat", out: L("GARAGE_TAKE_IT_OUT_ON_THE"), gone: L("GARAGE_LEFT_IT_ADRIFT_AT_THE") },
    planes: { noun: "aircraft", short: FL_I18N.L("ELITE_LIFE_AIRCRAFT"), verb: FL_I18N.L("GARAGE_FLY"), past: "flew", lic: "pilot", out: L("GARAGE_TAKE_IT_UP_FOR_A"), gone: L("GARAGE_LEFT_IT_ON_THE_APRON") },
    islands: { noun: "island", short: FL_I18N.L("ELITE_LIFE_ISLAND"), verb: FL_I18N.L("FAMILY_EVENTS_VISIT"), past: "visited", lic: null, out: L("GARAGE_SPEND_TIME_ON_YOUR_ISLAND"), gone: L("GARAGE_GAVE_UP_THE_DEED_TO") },
    helicopters: { noun: "helicopter", short: FL_I18N.L("AVATAR_AND_HELICOPTER"), verb: FL_I18N.L("GARAGE_FLY"), past: "flew", lic: "heli", out: L("GARAGE_TAKE_IT_UP_FOR_A"), gone: L("GARAGE_LEFT_IT_ON_THE_PAD") },
  };
  const SECTIONS = [
    { id: "cars", title: FL_I18N.L("MENUS_AND_CARS"), icon: "cars/ui-race-car.png", empty: L("GARAGE_NO_CARS_YET"), shop: L("GARAGE_VISIT_A_CAR_DEALER"), kinds: null },
    { id: "bikes", title: FL_I18N.L("GARAGE_MOTORCYCLES"), icon: "bikes/sportbike-01-ducati-red.png", empty: L("GARAGE_NO_MOTORCYCLES_YET"), shop: L("GARAGE_VISIT_REDLINE_MOTORCYCLES"), kinds: ["sportbikes"], store: "sportbikes" },
    { id: "marina", title: FL_I18N.L("GARAGE_MARINA"), icon: "boats/ship-06-superyacht-white.png", empty: L("GARAGE_NO_BOATS_YET"), shop: L("GARAGE_VISIT_NORTHSTAR_MARINE"), kinds: ["boats"], store: "boats" },
    { id: "hangar", title: FL_I18N.L("ELITE_LIFE_HANGAR"), icon: "aircraft/private-jet.png", empty: L("GARAGE_NO_AIRCRAFT_YET"), shop: L("GARAGE_VISIT_THE_AIRCRAFT_DEALERS"), kinds: ["planes", "helicopters"], store: "planes" },
    { id: "islands", title: FL_I18N.L("VIP_ISLANDS"), icon: "islands/island-01-modern-villa.png", empty: L("GARAGE_NO_ISLANDS_YET"), shop: L("GARAGE_VISIT_ARCHIPELAGO_ESTATES"), kinds: ["islands"], store: "islands" },
  ];
  const inSection = (s) => fleet().filter((v) => v && s.kinds && s.kinds.includes(v.kind));
  const counts = () => ({
    cars: (state.cars || []).length,
    bikes: inSection(SECTIONS[1]).length,
    marina: inSection(SECTIONS[2]).length,
    hangar: inSection(SECTIONS[3]).length,
  });

  // vehicle maths (same shape as the cars')
  const base = (v) => Math.max(1000, Number(v.price) || 1000);
  const evalue = (v) => Math.max(0, Math.round(base(v) * (0.55 + (Number(v.cond) || 100) / 300)));
  const age = (v) => Math.max(0, state.age - (Number(v.bought) || state.age));
  const removeV = (v) => {
    const i = fleet().indexOf(v);
    if (i >= 0) fleet().splice(i, 1);
  };

  // ------------------------------------------------------------------ ui helpers
  const openScreen = (title, back, html) => {
    sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = back;
    sList.innerHTML = html;
    sList.scrollTop = 0;
    screen.classList.add("open");
  };
  const condRow = (cond) => `<div class="rel">${FL_I18N.L("HOUSING_CARS_CONDITION")} <i><u style="width:${Math.max(2, cond)}%;background:${barColor(cond)}"></u></i></div>`;
  const carRow = (e, i) =>
    `<div class="row" data-car="${i}"><img src="${typeof carImg === "function" ? carImg(e) : ""}"><div class="t"><b>${esc(e.make)} ${esc(e.model)} <em>(${esc((window.CAR_TYPE_NAME || {})[e.type] || FL_I18N.L("SPEND_EVENTS_CAR"))})</em></b>${condRow(e.cond)}</div>${chev()}</div>`;
  const vehRow = (v, i) =>
    `<div class="row" data-veh="${i}"><img src="${v.img}" style="object-fit:contain"><div class="t"><b>${esc(v.name)} <em>(${esc((KIND[v.kind] || {}).short || FL_I18N.L("CARTEL_VEHICLE"))})</em></b>${condRow(Math.round(v.cond))}</div>${chev()}</div>`;
  const emptyRow = (icon, t, s) => `<div class="row" style="cursor:default"><img src="${icon}" style="object-fit:contain"><div class="t"><b>${t}</b><span>${s}</span></div></div>`;

  // ------------------------------------------------------------------ the garage screen
  function openGarage() {
    if (typeof screen === "undefined" || typeof sList === "undefined") return;
    const c = counts();
    const total = c.cars + c.bikes + c.marina + c.hangar;
    let h = `<div class="sec">${FL_I18N.L("CARTEL_YOUR_VEHICLES")}</div>`;
    h += `<div class="row sm" style="cursor:default"><div class="t"><b style="font-weight:600">${FL_I18N.L("GARAGE_VEHICLE", { TOTAL: total, VALUE: total === 1 ? "" : "s" })}</b><span>${FL_I18N.L("GARAGE_CAR_MOTORCYCLE_BOAT_AIRCRAFT", { CARS: c.cars, VALUE: c.cars === 1 ? "" : "s", BIKES: c.bikes, VALUE_2: c.bikes === 1 ? "" : "s", MARINA: c.marina, VALUE_3: c.marina === 1 ? "" : "s", HANGAR: c.hangar })}</span></div></div>`;
    if ((state.visited || []).length) h += `<div class="row sm" style="cursor:default"><div class="t"><b style="font-weight:600">${FL_I18N.L("GARAGE_COUNTR_VISITED_BY_AIR", { LENGTH: state.visited.length, VALUE: state.visited.length === 1 ? "y" : "ies" })}</b><span>${state.visited.slice(-5).map((c) => esc(cname(c))).join(" · ")}</span></div></div>`;
    const carsList = state.cars || [];
    SECTIONS.forEach((s) => {
      const list = s.id === "cars" ? carsList : inSection(s);
      h += `<div class="sec">${s.title} (${list.length})</div>`;
      if (!list.length) h += emptyRow(s.icon, s.empty, L("GARAGE_NOTHING_PARKED_HERE"));
      else h += s.id === "cars" ? list.map((e, i) => carRow(e, i)).join("") : list.map((v) => vehRow(v, fleet().indexOf(v))).join("");
      h += `<div class="row" data-shop="${s.id}"><img src="${s.icon}" style="object-fit:contain"><div class="t"><b>${s.shop}</b><span>${FL_I18N.L("GARAGE_BROWSE_AND_BUY")}</span></div>${chev()}</div>`;
    });
    openScreen(FL_I18N.L("GARAGE_GARAGE"), () => (typeof openAssets === "function" ? openAssets() : screen.classList.remove("open")), h);
    sList.querySelectorAll("[data-car]").forEach((el) => (el.onclick = () => openCar(state.cars[+el.dataset.car])));
    sList.querySelectorAll("[data-veh]").forEach((el) => (el.onclick = () => openVehicle(fleet()[+el.dataset.veh])));
    sList.querySelectorAll("[data-shop]").forEach((el) => {
      el.onclick = () => {
        const s = SECTIONS.find((x) => x.id === el.dataset.shop);
        try {
          play("choice");
        } catch {}
        if (s.store && window.FL_ELITE_LIFE && FL_ELITE_LIFE.openVehicleStore) FL_ELITE_LIFE.openVehicleStore(s.store);
        else if (typeof openShopping === "function") openShopping();
      };
    });
  }

  // ------------------------------------------------------------------ taking someone along (every vehicle, cars included)
  // Pick a lover, a relative or a friend for the next seat (or a few of them if there is room): you go out together,
  // your relationship with them improves and you have more fun than going alone.
  const seatsOfCar = (e) => ({ coupe: 2, convertible: 2, roadster: 2, truck: 3, pickup: 3, van: 7, minivan: 7, suv: 7, "4x4": 5, hatchback: 5, wagon: 5 }[String(e.type || "").toLowerCase()] || 5);
  function companions() {
    const abroad = (e) => {
      try {
        return !!livesAbroad(e);
      } catch {
        return false;
      }
    };
    const rAge = (e) => {
      try {
        return relAge(e);
      } catch {
        return 18;
      }
    };
    const on = (e) => {
      try {
        return famOn(e);
      } catch {
        return true;
      }
    };
    const out = [];
    (state.lovers || []).filter((e) => e && !e.dead && !abroad(e)).forEach((e) => {
      let label = "partner";
      try {
        label = loverTitle(e).toLowerCase();
      } catch {}
      out.push({ p: e, first: e.first, kind: "lover", label });
    });
    (state.parents || []).filter((e) => e && !e.dead && !abroad(e)).forEach((e) => out.push({ p: e, first: e.first, kind: "family", label: String(e.role || "parent").toLowerCase() }));
    (state.family || []).filter((e) => e && !e.dead && on(e) && rAge(e) >= 4 && !abroad(e)).forEach((e) => {
      let label = "relative";
      try {
        label = relTitle(e).toLowerCase();
      } catch {}
      out.push({ p: e, first: e.first, kind: "family", label });
    });
    (state.friends || []).filter((e) => e && !abroad(e)).forEach((e) => out.push({ p: e, first: e.first, kind: "friend", label: "friend" }));
    return out;
  }
  const SCENES = {
    lover: {
      car: [L("GARAGE_YOU_HELD_HANDS_OVER_THE"), L("GARAGE_YOU_SANG_EVERY_SONG_TOGETHER"), L("GARAGE_YOU_PARKED_SOMEWHERE_WITH_A")],
      bike: [L("GARAGE_THEY_HELD_ON_TIGHT_AND"), L("GARAGE_YOU_STOPPED_AT_A_LOOKOUT"), L("GARAGE_HELMETS_WIND_AND_A_VERY")],
      boat: [L("GARAGE_YOU_SHARED_A_BOTTLE_ON"), L("GARAGE_YOU_DROPPED_ANCHOR_SWAM_OFF"), L("GARAGE_A_QUIET_NIGHT_ON_THE")],
      air: [L("GARAGE_YOU_FLEW_THEM_OVER_THE"), L("GARAGE_ABOVE_THE_CLOUDS_THEY_LEANED"), L("GARAGE_YOU_LANDED_AND_THEY_HUGGED")],
    },
    family: {
      car: [L("GARAGE_YOU_STOPPED_FOR_ICE_CREAM"), L("GARAGE_THE_WHOLE_DRIVE_WAS_A"), L("GARAGE_YOU_GOT_LOST_ON_PURPOSE")],
      bike: [L("GARAGE_THEY_HELD_ON_AND_SCREAMED"), L("GARAGE_YOU_RODE_TO_THE_COAST"), L("GARAGE_THEY_KEPT_TELLING_EVERYONE_ABOUT")],
      boat: [L("GARAGE_YOU_ALL_SWAM_OFF_THE"), L("GARAGE_YOU_TAUGHT_THEM_TO_STEER"), L("GARAGE_FISHING_JOKES_AND_A_VERY")],
      air: [L("GARAGE_THEY_PRESSED_THEIR_FACE_TO"), L("GARAGE_YOU_POINTED_OUT_THEIR_OLD"), L("GARAGE_THEY_ARE_STILL_TELLING_THE")],
    },
    friend: {
      car: [L("GARAGE_YOU_BLASTED_MUSIC_AND_LAUGHED"), L("GARAGE_A_RANDOM_ROAD_TRIP_TO"), L("GARAGE_YOU_RACED_A_BUNCH_OF")],
      bike: [L("GARAGE_YOU_RODE_SIDE_BY_SIDE"), L("GARAGE_YOU_STOPPED_FOR_BURGERS_AND"), L("GARAGE_WIND_NOISE_AND_ZERO_WORRIES")],
      boat: [L("GARAGE_YOU_JUMPED_OFF_THE_BOW"), L("GARAGE_MUSIC_SNACKS_AND_A_VERY"), L("GARAGE_YOU_SWAPPED_STORIES_UNTIL_THE")],
      air: [L("GARAGE_THEY_BEGGED_YOU_TO_DO"), L("GARAGE_YOU_TOOK_A_PHOTO_ABOVE"), L("GARAGE_YOU_LANDED_AND_THEY_WANTED")],
    },
  };
  const groupOf = (kind) => (kind === "sportbikes" ? "bike" : kind === "boats" || kind === "islands" ? "boat" : kind === "planes" || kind === "helicopters" ? "air" : "car");

  // vehicle: { name, img, tag, verb, past, noun, seats, group, run(wearFn), ... }
  function pickCompany(V, onGo) {
    const all = companions();
    const room = Math.max(0, (V.seats || 4) - 1);
    if (!all.length || !room) return onGo([]);
    const shuffle = (a) => a.slice().sort(() => rnd() - 0.5);
    const lovers = shuffle(all.filter((c) => c.kind === "lover")).slice(0, 2);
    const fam = shuffle(all.filter((c) => c.kind === "family")).slice(0, 3);
    const friends = shuffle(all.filter((c) => c.kind === "friend")).slice(0, 2);
    const offered = [...lovers, ...fam, ...friends].slice(0, 6);
    const label = (c) => `${c.first} (${c.kind === "lover" ? c.label : c.kind === "family" ? c.label : "friend"}) · ${Math.round(c.p.rel ?? 0)}%`;
    const choices = offered.map((c) => [label(c), () => onGo([c])]);
    if (room >= 3 && all.length >= 2) {
      const crew = shuffle(all).slice(0, Math.min(room, 4));
      choices.push([L("GARAGE_TAKE_THE_WHOLE_CREW", { LENGTH: crew.length }), () => onGo(crew)]);
    }
    choices.push([L("KID_EVENTS_GO_ALONE"), () => onGo([])]);
    jCard({
      tag: V.tag, iconSrc: V.img, title: L("GARAGE_WHO_COMES_ALONG", { VERB: V.verb }), close: true,
      lead: L("GARAGE_THERE_FREE_SOMEONE_TO_SHARE", { VALUE: room === 1 ? L("GARAGE_IS_A_SEAT") : L("GARAGE_ARE_SEATS", { ROOM: room }), NOUN: V.noun }),
      choices,
    });
  }

  function finishOuting(V, group, after) {
    const alone = !group.length;
    const happy = alone ? ri(3, 7) : ri(6, 12) + Math.min(3, group.length - 1);
    try {
      fx({ Happiness: happy }, "");
    } catch {}
    const lines = [];
    const changes = [];
    let text = "";
    if (alone) {
      text = V.soloLine();
    } else {
      const argued = [];
      group.forEach((c) => {
        const argue = rnd() < 0.1;
        if (argue) argued.push(c.first);
        const d = argue ? -ri(2, 5) : ri(4, 10);
        const before = Number(c.p.rel) || 0;
        try {
          c.p.rel = clamp(before + d);
        } catch {
          c.p.rel = cl(before + d);
        }
        changes.push(`<div><b>${esc(c.first)}:</b> ${FL_I18N.L("GARAGE_RELATIONSHIP", { VALUE: d > 0 ? "+" : "", D: d })}</div>`);
        lines.push(argue ? L("GARAGE_AND_YOU_ARGUED_ABOUT_THE", { FIRST: c.first }) : pick((SCENES[c.kind] || SCENES.friend)[V.group] || SCENES.friend.car));
      });
      const names = group.map((c) => c.first);
      const nameStr = names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names.slice(-1) : names[0];
      text = V.tripText ? V.tripText(nameStr, argued) : L("GARAGE_YOU_TOOK_YOUR_OUT_WITH", { ESC: esc(V.name), NAME_STR: nameStr, JOIN: lines.slice(0, 2).join(" ") });
    }
    const names = group.map((c) => c.first);
    logLine(alone ? `I ${V.past} my ${V.name}.` : L("GARAGE_I_MY_WITH", { PAST: V.past, NAME: V.name, VALUE: names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names.slice(-1) : names[0] }));
    refresh();
    const rows = `<div class="brk"><div><b>${FL_I18N.L("GARAGE_HAPPINESS")}</b> +${happy}</div>${changes.join("")}</div>`;
    after(V.verb, text, rows);
  }

  // ------------------------------------------------------------------ short trips abroad (jets, planes and helicopters)
  // Capital coordinates of every country in the game, to know which ones are "close to yours".
  const GEO = Object.fromEntries(
    FL_I18N.L("GARAGE_AD_42_5_1_5").split("|").map((t) => {
      const [c, la, lo] = t.split(" ");
      return [c, [+la, +lo]];
    }),
  );
  const km = (a, b) => {
    const R = 6371, r = Math.PI / 180;
    const dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r;
    const x = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) ** 2;
    return Math.round(2 * R * Math.asin(Math.sqrt(x)));
  };
  const rangeKm = (v) => {
    if (v.kind === "helicopters") return 900;
    const t = `${v.id || ""} ${v.name || ""}`.toLowerCase();
    if (/seaplane|turboprop|prop|cessna|piper|caravan|pilatus|beech|king air/.test(t)) return 1800;
    return 4000; // jets
  };
  const ratePerKm = (v) => (v.kind === "helicopters" ? 11 : rangeKm(v) <= 1800 ? 14 : 32);
  const inflK = () => {
    try {
      return typeof inflFx === "function" ? inflFx(1.03) : 1;
    } catch {
      return 1;
    }
  };
  const cname = (c) => ((window.COUNTRIES || {})[c] || [c])[0];
  const ccity = (c) => ((window.COUNTRIES || {})[c] || [c, ""])[1];
  const RISKY = new Set(["kp", "af", "ss", "sy", "ye", "so", "ly"]);
  const TRIP_SCENES = [
    "You checked into a beach hotel in {city} and did absolutely nothing for three days.",
    "A long lazy vacation in {city}: late breakfasts, a pool, and sunsets from the balcony.",
    "You wandered around {city} with no plan, found a tiny restaurant and stayed for hours.",
    "You spent the vacation in {city} at a spa, then ate something incredible and slept like a baby.",
    "Souvenirs, street food and a rooftop sunset in {city}. The flight home felt too short.",
    "You took a hundred photos in {city} and had zero regrets.",
    "A spontaneous getaway to {city}: no schedule, no phone, just rest.",
    "A boat day, a long dinner and a very slow morning in {city}. Exactly what you needed.",
  ];
  const MISHAPS = [
    { k: "weather", w: 3 },
    { k: "customs", w: 2 },
    { k: "engine", w: 1 },
  ];

  function nearbyCountries(v) {
    const home = GEO[state.country];
    if (!home) return [];
    const range = rangeKm(v);
    return Object.keys(GEO)
      .filter((c) => c !== state.country && !RISKY.has(c))
      .map((c) => ({ c, d: km(home, GEO[c]) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 8)
      .map((x) => ({ ...x, ok: x.d <= range }));
  }
  const costOf = (v, d) => Math.round(d * ratePerKm(v) * inflK() + (v.kind === "helicopters" ? 300 : 1200) * inflK());

  function openTrips(v) {
    const K = KIND[v.kind] || KIND.planes;
    const list = nearbyCountries(v);
    let h = `<div class="sec">${FL_I18N.L("GARAGE_SHORT_VACATIONS_FROM", { ESC: esc(cname(state.country)) })}</div>`;
    h += `<div class="row sm" style="cursor:default"><div class="t"><b style="font-weight:600">${FL_I18N.L("GARAGE_RANGE_KM", { ESC: esc(v.name), RANGE_KM: rangeKm(v) })}</b><span>${FL_I18N.L("GARAGE_PICK_A_COUNTRY_CLOSE_TO")}</span></div></div>`;
    if (!list.length) h += `<div class="row" style="cursor:default"><div class="t"><b>${FL_I18N.L("GARAGE_NO_DESTINATIONS")}</b><span>${FL_I18N.L("GARAGE_YOUR_HOME_COUNTRY_HAS_NO")}</span></div></div>`;
    list.forEach((x, i) => {
      const hours = x.d / (v.kind === "helicopters" ? 250 : rangeKm(v) <= 1800 ? 380 : 800);
      h += `<div class="row${x.ok ? "" : " dis"}" data-trip="${i}"><img src="flags/${x.c}.png" alt=""><div class="t"><b>${esc(cname(x.c))}</b><span>${x.d} km · ${hours < 1 ? Math.round(hours * 60) + " min" : hours.toFixed(1) + " h"} · ${x.ok ? usdf(costOf(v, x.d)) : L("GARAGE_OUT_OF_RANGE")}</span></div>${x.ok ? dots() : ""}</div>`;
    });
    openScreen(FL_I18N.L("GARAGE_VACATION"), () => openVehicle(v), h);
    sList.querySelectorAll("[data-trip]").forEach((el) => {
      if (el.classList.contains("dis")) return;
      el.onclick = () => tripCard(v, list[+el.dataset.trip]);
    });
  }

  function tripCard(v, x) {
    const K = KIND[v.kind] || KIND.planes;
    const cost = costOf(v, x.d);
    jCard({
      tag: K.short, iconSrc: `flags/${x.c}.png`, title: `${cname(x.c)}`, close: () => openTrips(v),
      lead: L("GARAGE_A_SHORT_VACATION_IN_YOU", { ESC: esc(ccity(x.c)), ESC_2: esc(cname(x.c)), TO_LOWER_CASE: K.verb.toLowerCase(), ESC_3: esc(v.name) }),
      rows: [[FL_I18N.L("SPIRITS_AND_DISTANCE"), `${x.d} km`], [L("GARAGE_FUEL_AND_FEES"), usdf(cost)], [L("GARAGE_VACATION_THIS_YEAR"), state.vacationAt === state.age ? L("GARAGE_ALREADY_TAKEN") : FL_I18N.L("MONEY_AND_AVAILABLE")], [FL_I18N.L("JOBS_BANK"), usdf(state.money)]],
      choices: [
        [L("GARAGE_PICK_WHO_COMES_ALONG"), () => go(v, x, cost)],
        [FL_I18N.L("WAR_AND_BACK"), () => openTrips(v), "gray"],
      ],
    });
  }

  function go(v, x, cost) {
    const K = KIND[v.kind] || KIND.planes;
    if (state.prison) return note(FL_I18N.L("TIMBER_METALS_VACATION"), L("GARAGE_YOU_CANNOT_TRAVEL_FROM_PRISON"), () => openTrips(v));
    if (state.age < 18) return note(L("JOBS_AND_TOO_YOUNG"), L("LIFE_AND_YOU_MUST_BE_AT_LEAST"), () => openTrips(v));
    if (state.vacationAt === state.age) return note(FL_I18N.L("TIMBER_METALS_VACATION"), L("LIFE_AND_YOU_ALREADY_WENT_ON_VACATION"), () => openTrips(v));
    if (state.money < cost) return note(L("JOBS_AND_NOT_ENOUGH"), L("GARAGE_YOU_NEED_FOR_FUEL_AND", { USDF: usdf(cost) }), () => openTrips(v), broke(cost));
    const place = cname(x.c);
    // sometimes the vacation has one of the game's own vacation moments (an accent joke, a phone-free day...)
    const afterVacation = () => {
      try {
        const kinds = ["accent", "disconnected"];
        const seen = (state.tripSeen ||= {});
        const ok = kinds.filter((k) => !seen[k] || state.age - seen[k] >= 8);
        if (ok.length && rnd() < 0.65 && typeof tripMoment === "function") {
          const k = pick(ok);
          seen[k] = state.age;
          setTimeout(() => tripMoment(k, { c: x.c, name: place }), 150);
        }
      } catch (e) {
        warn(FL_I18N.L("GARAGE_VACATION_MOMENT"), e);
      }
      openGarage();
    };
    const V = {
      name: v.name, img: v.img, tag: K.short, verb: K.verb, past: L("GARAGE_FLEW_TO_ON_VACATION_IN", { PLACE: place }), noun: K.noun, seats: Math.max(1, Number(v.cap) || 2), group: "air",
      soloLine: () => TRIP_SCENES[Math.floor(rnd() * TRIP_SCENES.length)].replace("{city}", ccity(x.c) || place),
      tripText: (names, argued) =>
        L("GARAGE_YOU_YOUR_TO_ON_VACATION", { PAST: K.past, ESC: esc(v.name), ESC_2: esc(place), NAMES: names, REPLACE: TRIP_SCENES[Math.floor(rnd() * TRIP_SCENES.length)].replace("{city}", ccity(x.c) || place), VALUE: argued.length ? FL_I18N.L("GARAGE_ARGUED_ABOUT_THE_PLANS_FOR", { JOIN: argued.join(" and ") }) : "" }),
    };
    pickCompany(V, (group) => {
      state.money -= cost;
      v.used = state.age;
      state.vacationAt = state.age; // it counts as this year's vacation (the Activities -> Vacation one)
      v.cond = Math.max(0, (Number(v.cond) || 100) - ri(1, 4));
      const vis = (state.visited ||= []);
      if (!vis.includes(x.c)) vis.push(x.c);
      (state.trips ||= []).push({ y: state.age, to: x.c, by: v.name });
      try {
        fx({ Happiness: ri(2, 5), Health: ri(0, 3) }, "");
      } catch {}
      let mishap = "";
      if (rnd() < 0.12) {
        const tot = MISHAPS.reduce((s2, m) => s2 + m.w, 0);
        let r = rnd() * tot, k = MISHAPS[0].k;
        for (const m of MISHAPS) {
          r -= m.w;
          if (r <= 0) {
            k = m.k;
            break;
          }
        }
        if (k === "weather") {
          const extra = Math.round(ri(500, 4000) * inflK());
          state.money = Math.max(0, state.money - extra);
          v.cond = Math.max(0, v.cond - 4);
          mishap = FL_I18N.L("GARAGE_BAD_WEATHER_FORCED_A_DIVERSION", { USDF: usdf(extra) });
        } else if (k === "customs") {
          const fine = Math.round(ri(300, 2500) * inflK());
          state.money = Math.max(0, state.money - fine);
          mishap = FL_I18N.L("GARAGE_A_LONG_CUSTOMS_CHECK_AND", { USDF: usdf(fine) });
        } else {
          v.cond = Math.max(0, v.cond - 10);
          mishap = FL_I18N.L("GARAGE_AN_ENGINE_WARNING_LIGHT_CAME");
        }
      }
      finishOuting(V, group, (t, m, rows) => {
        refresh();
        note(L("GARAGE_VACATION_IN", { PLACE: place }), `${m}${mishap}`, afterVacation, `${rows}<div class="brk"><div><b>${FL_I18N.L("GARAGE_FUEL_AND_FEES_2")}</b> ${usdf(cost)}</div><div><b>${FL_I18N.L("GARAGE_COUNTRIES_VISITED")}</b> ${(state.visited || []).length}</div></div>`);
      });
    });
  }

  // ------------------------------------------------------------------ the vehicle menu (same activities as a car)
  function openVehicle(v) {
    if (!v || !fleet().includes(v)) return openGarage();
    const K = KIND[v.kind] || KIND.boats;
    const row = (icon, t, s, id, locked) =>
      `<div class="row${locked ? FL_I18N.L("MY_JOB_DIS_LOCKED") : ""}" data-va="${id}"><img src="${icon}"><div class="t"><b>${t}</b><span>${s}</span></div>${locked ? "" : dots()}</div>`;
    const html =
      `<div class="row" data-va="view"><img src="${v.img}" style="object-fit:contain"><div class="t"><b>${esc(v.name)}</b><span>${FL_I18N.L("GARAGE_VIEW_YOUR", { L: age(v) === 0 ? L("HOUSING_CARS_BRAND_NEW") : L("HOUSING_CARS_YEAR_OLD", { AGE: age(v) }), NOUN: K.noun })}</span></div>${dots()}</div>` +
      row("cars/ui-sign-litter.png", FL_I18N.L("RELATIONSHIPS_AND_ABANDON"), L("HOUSING_CARS_LEAVE_IT_SOMEWHERE"), "abandon") +
      row("cars/ui-drive-car.png", K.verb, K.out, "drive") +
      row("cars/ui-tire.png", FL_I18N.L("HOUSING_CARS_GARAGE"), L("GARAGE_SEE_ALL_YOUR_VEHICLES"), "garage") +
      row("cars/ui-gift.png", FL_I18N.L("WAR_AND_GIFT"), L("HOUSING_CARS_GIVE_IT_TO_SOMEONE"), "gift") +
      row("cars/ui-mechanic.png", FL_I18N.L("HOUSING_CARS_MAINTENANCE"), L("HOUSING_CARS_SCHEDULE_MAINTENANCE"), "fix") +
      row("cars/ui-money-bag.png", L("HOUSING_CARS_PAY_OFF"), L("HOUSING_CARS_PAY_OFF_YOUR_LOAN"), "payoff", !v.loanYears) +
      row("cars/ui-tools.png", FL_I18N.L("HOUSING_CARS_REPAIR"), L("HOUSING_CARS_REPAIR_IT"), "repair") +
      row("cars/ui-hand-waving.png", FL_I18N.L("HOUSING_CARS_SELL"), L("MILEV_RAIDERS_SELL_IT"), "sell") +
      (v.kind === "islands" ? "" : row("cars/ui-magnet.png", FL_I18N.L("HOUSING_CARS_SCRAP"), L("HOUSING_CARS_SCRAP_IT"), "scrap"));
    openScreen(K.short.toUpperCase(), openGarage, html);
    const done = (t, m, l) => {
      if (l) logLine(l);
      refresh();
      note(t, m, openGarage);
    };
    sList.querySelectorAll("[data-va]").forEach((el) => {
      el.onclick = () => {
        if (el.classList.contains("locked")) return;
        const a = el.dataset.va;
        if (a === "view") return viewCard(v);
        if (a === "garage") return openGarage();
        if (a === "sell") return sellCard(v);
        if (a === "abandon") {
          removeV(v);
          return done(FL_I18N.L("HOUSING_CARS_ABANDONED"), L("GARAGE_YOU_YOUR_IS_GONE", { GONE: K.gone, ESC: esc(v.name) }), L("GARAGE_I_ABANDONED_MY", { NAME: v.name }));
        }
        if (a === "drive") {
          if (state.age < 16) return note(L("JOBS_AND_TOO_YOUNG_2"), L("GARAGE_YOU_ARE_TOO_YOUNG_TO", { TO_LOWER_CASE: K.verb.toLowerCase(), NOUN: K.noun }));
          if (K.lic && window.FL_LICENSES && !FL_LICENSES.has(K.lic)) return FL_LICENSES.need(K.lic);
          if (v.used === state.age) return note(K.verb, L("GARAGE_YOU_ALREADY_TOOK_YOUR_OUT", { ESC: esc(v.name) }));
          const lines = { islands: [L("GARAGE_YOU_WALKED_THE_BEACH_AT"), L("GARAGE_A_DAY_OF_SWIMMING_OFF"), L("GARAGE_YOU_WATCHED_THE_SUN_GO")], sportbikes: [L("GARAGE_THE_ENGINE_SCREAMED_THROUGH_EVERY"), L("GARAGE_YOU_LEANED_INTO_EVERY_CORNER"), L("GARAGE_YOU_BLASTED_DOWN_THE_HIGHWAY")], boats: [L("GARAGE_THE_WATER_WAS_GLASS_AND"), L("GARAGE_YOU_CUT_ACROSS_THE_BAY"), L("GARAGE_YOU_DROPPED_ANCHOR_AND_WATCHED")], planes: [L("GARAGE_THE_CITY_LOOKED_LIKE_A"), L("GARAGE_YOU_FLEW_ABOVE_THE_CLOUDS"), L("GARAGE_A_SMOOTH_LANDING_APPLAUSE_FROM")], helicopters: [L("GARAGE_YOU_HOVERED_OVER_THE_SKYLINE"), L("GARAGE_YOU_SKIMMED_THE_COAST_AND"), L("GARAGE_THE_CITY_CAME_AND_WENT")] };
          const V = { name: v.name, img: v.img, tag: K.short, verb: K.verb, past: K.past, noun: K.noun, seats: Math.max(1, Number(v.cap) || 2), group: groupOf(v.kind), soloLine: () => (v.kind === "islands" ? L("GARAGE_YOU_SPENT_THE_DAY_ON", { ESC: esc(v.name), PICK: pick(lines.islands) }) : L("GARAGE_YOU_TOOK_YOUR_OUT", { ESC: esc(v.name), PICK: pick(lines[v.kind] || lines.boats) })), ...(v.kind === "islands" ? { tripText: (who) => L("GARAGE_YOU_SPENT_THE_DAY_ON_2", { ESC: esc(v.name), WHO: who }) } : {}) };
          const goLocal = () =>
            pickCompany(V, (group) => {
              v.used = state.age;
              v.cond = Math.max(0, (Number(v.cond) || 100) - ri(0, v.kind === "planes" || v.kind === "helicopters" ? 3 : 2));
              finishOuting(V, group, (t, m, rows) => {
                refresh();
                note(t, m, openGarage, rows);
              });
            });
          if (v.kind === "planes" || v.kind === "helicopters")
            return jCard({
              tag: K.short, iconSrc: v.img, title: L("GARAGE_WHERE_TO", { VERB: K.verb }), close: true,
              lead: L("GARAGE_STAY_LOCAL_OR_GO_ON"),
              choices: [[L("GARAGE_LOCAL_FLIGHT"), goLocal], [L("GARAGE_SHORT_VACATION_ABROAD"), () => openTrips(v)], [FL_I18N.L("MILEV_RANGERS_CANCEL"), () => openVehicle(v), "gray"]],
            });
          return goLocal();
        }
        if (a === "gift") {
          const who = (typeof victims === "function" ? victims() : []).filter((x) => x.age >= 16).slice(0, 4);
          if (!who.length) return note(FL_I18N.L("WAR_AND_GIFT"), L("GARAGE_THERE_IS_NOBODY_TO_GIVE", { NOUN: K.noun }));
          return jCard({
            tag: K.short, iconSrc: v.img, title: FL_I18N.L("WAR_AND_GIFT"), close: true,
            lead: L("GARAGE_WHO_WILL_YOU_GIVE_YOUR", { ESC: esc(v.name) }),
            choices: who.map((x) => [
              `${x.name.split(" ")[0]} (${x.title})`,
              () => {
                removeV(v);
                done(FL_I18N.L("RELATIONSHIPS_AND_GENEROUS"), L("GARAGE_YOU_GAVE_YOUR_TO_LOVED", { ESC: esc(v.name), REL: x.rel, SPLIT: x.name.split(" ")[0], VALUE: x.g === "f" ? FL_I18N.L("LIFE_EVENTS_SHE") : "He" }), L("GARAGE_I_GAVE_MY_TO", { NAME: v.name, REPLACE: x.rel.replace("your ", "my "), SPLIT: x.name.split(" ")[0] }));
              },
            ]),
          });
        }
        if (a === "fix") {
          const c = Math.max(150, Math.round(0.02 * base(v)));
          if ((Number(v.cond) || 0) >= 100) return note(FL_I18N.L("HOUSING_CARS_MAINTENANCE"), L("GARAGE_YOUR_IS_ALREADY_IN_PERFECT", { ESC: esc(v.name) }));
          if (state.money < c) return note(L("JOBS_AND_NOT_ENOUGH"), L("GARAGE_YOU_NEED_TO_GET_YOUR", { USDF: usdf(c), ESC: esc(v.name) }), null, broke(c));
          state.money -= c;
          v.cond = Math.min(100, (Number(v.cond) || 0) + ri(10, 20));
          return done(FL_I18N.L("HOUSING_CARS_MAINTENANCE"), L("GARAGE_THE_MECHANICS_SERVICED_YOUR_FOR", { ESC: esc(v.name), USDF: usdf(c) }), L("GARAGE_I_PAID_TO_GET_MY", { USDF: usdf(c), NAME: v.name }));
        }
        if (a === "repair") {
          const c = Math.max(400, Math.round((base(v) * (100 - (Number(v.cond) || 0))) / 1000));
          if ((Number(v.cond) || 0) >= 100) return note(FL_I18N.L("HOUSING_CARS_REPAIR"), L("GARAGE_YOUR_DOESN_T_NEED_ANY", { ESC: esc(v.name) }));
          if (state.money < c) return note(L("JOBS_AND_NOT_ENOUGH"), L("GARAGE_YOU_NEED_TO_REPAIR_YOUR", { USDF: usdf(c), ESC: esc(v.name) }), null, broke(c));
          state.money -= c;
          v.cond = 100;
          return done(L("HOUSING_CARS_GOOD_AS_NEW"), L("GARAGE_THE_WORKSHOP_FULLY_REPAIRED_YOUR", { ESC: esc(v.name), USDF: usdf(c) }), L("GARAGE_I_PAID_TO_REPAIR_MY", { USDF: usdf(c), NAME: v.name }));
        }
        if (a === "scrap") {
          const go = () => {
            const t = Math.max(100, 10 * Math.round((0.08 * evalue(v)) / 10));
            removeV(v);
            state.money += t;
            done(FL_I18N.L("HOUSING_CARS_SCRAPPED"), L("GARAGE_THE_SCRAPYARD_PAID_YOU_FOR", { USDF: usdf(t), ESC: esc(v.name) }), L("GARAGE_I_SCRAPPED_MY_FOR", { NAME: v.name, USDF: usdf(t) }));
          };
          return typeof iosConfirm === "function" ? iosConfirm(L("HOUSING_CARS_SCRAP_IT"), L("GARAGE_SCRAP_YOUR_FOR_PARTS", { ESC: esc(v.name) }), go) : go();
        }
      };
    });
  }

  function viewCard(v) {
    const K = KIND[v.kind] || KIND.boats;
    jCard({
      tag: K.short, iconSrc: v.img, title: v.name, close: () => openVehicle(v),
      lead: v.desc || FL_I18N.L("GARAGE_YOUR", { NOUN: K.noun }),
      rows: [
        [L("ARTTHEFT_ESTIMATED_VALUE"), usdf(evalue(v))],
        [L("ELITE_LIFE_TOP_SPEED"), v.speed || "-"],
        [FL_I18N.L("ERA_ACTIVITIES_CAPACITY"), FL_I18N.L("ELITE_LIFE_PEOPLE", { CAP: v.cap || "-" })],
        [L("ELITE_LIFE_YEARLY_UPKEEP"), usdf(v.upkeep || 0)],
        [L("GARAGE_OWNED_FOR"), age(v) ? FL_I18N.L("GARAGE_YEAR", { AGE: age(v), VALUE: age(v) === 1 ? "" : "s" }) : L("GARAGE_JUST_BOUGHT")],
        [L("GARAGE_LAST_USED"), v.used >= 0 ? FL_I18N.L("GARAGE_AGE", { USED: v.used }) : FL_I18N.L("GARAGE_NEVER")],
      ],
      bars: [[FL_I18N.L("HOUSING_CARS_CONDITION"), cl(Math.round(v.cond), 1, 100)]],
      choices: [[FL_I18N.L("SERIAL_KILLER_CLOSE"), () => openVehicle(v)]],
    });
  }

  // ------------------------------------------------------------------ selling, like the cars: dealer, ad with offers, black market
  function sellCard(v) {
    const K = KIND[v.kind] || KIND.boats;
    const val = evalue(v);
    const dealer = 10 * Math.round((val * 0.85) / 10);
    const prices = [0.95, 1.05, 1.2, 1.35].map((f) => 10 * Math.round((val * f) / 10));
    const sold = (amt, who, ad) => {
      removeV(v);
      state.money += amt;
      refresh();
      try {
        chaChing();
      } catch {}
      logLine(L("GARAGE_I_SOLD_MY_FOR", { NAME: v.name, WHO: who, USDF: usdf(amt) }));
      note(L("WAR_AND_DONE_DEAL"), L("GARAGE_YOU_SOLD_YOUR_FOR", { ESC: esc(v.name), WHO: who, USDF: usdf(amt) }), openGarage);
    };
    const ad = (price) => {
      const ratio = price / val;
      logLine(L("GARAGE_I_POSTED_AN_AD_TO", { NAME: v.name, USDF: usdf(price) }));
      if (rnd() >= cl(1.45 - ratio, 0.08, 0.95)) return note(L("HOUSING_CARS_NO_BITES"), L("GARAGE_NOBODY_RESPONDED_TO_YOUR_AD", { ESC: esc(v.name), VALUE: ratio > 1.15 ? L("GARAGE_MIGHT_BE_TOO_MUCH", { USDF: usdf(price) }) : "" }), () => openVehicle(v));
      if (rnd() < 0.3 / Math.max(0.6, ratio)) return sold(price, `to a ${pick(["collector", "businessman", L("GARAGE_WEEKEND_SAILOR"), L("GARAGE_RETIRED_CAPTAIN"), L("GARAGE_YOUNG_INVESTOR")])}`);
      const offer = 100 * Math.round((price * (0.72 + 0.2 * rnd())) / 100);
      jCard({
        tag: K.short, iconSrc: v.img, title: FL_I18N.L("WAR_AND_OFFER"), surprise: true,
        lead: `${FL_I18N.L("GARAGE_A_BUYER_HAS_OFFERED_YOU", { USDF: usdf(offer), ESC: esc(v.name) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        rows: [[FL_I18N.L("WAR_AND_OFFER"), usdf(offer)], [L("WAR_AND_LIST_PRICE"), usdf(price)]],
        choices: [[L("WAR_AND_TAKE_THE_OFFER"), () => sold(offer, L("GARAGE_TO_A_BUYER"))], [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), () => openVehicle(v)]],
      });
    };
    jCard({
      tag: K.short, iconSrc: v.img, title: FL_I18N.L("HOUSING_CARS_SELL"), close: () => openVehicle(v),
      lead: L("GARAGE_HOW_DO_YOU_WANT_TO", { ESC: esc(v.name) }),
      rows: [[L("ARTTHEFT_ESTIMATED_VALUE"), usdf(val)]],
      choices: [
        [L("GARAGE_DEALER_TRADE_IN", { USDF: usdf(dealer) }), () => sold(dealer, L("GARAGE_TO_A_DEALER"))],
        ...prices.map((p) => [L("GARAGE_POST_AN_AD", { USDF: usdf(p) }), () => ad(p)]),
        [L("GARAGE_BLACK_MARKET", { USDF: usdf(Math.round(val * 0.45)) }), () => sold(10 * Math.round((val * (0.35 + 0.25 * rnd())) / 10), L("ARTTHEFT_ON_THE_BLACK_MARKET"))],
      ],
    });
  }

  // ------------------------------------------------------------------ wiring
  function tidyAssets() {
    // the cars no longer sit loose in Assets, and the elite-life row is replaced by the Garage row
    sList.querySelectorAll("[data-car]").forEach((el) => el.remove());
    const secs = [...sList.querySelectorAll(".sec")];
    const vehSec = secs.find((s) => s.textContent.trim() === "Vehicles");
    const eliteSec = secs.find((s) => s.textContent.trim() === "Garage, Marina & Hangar");
    const eliteRow = document.getElementById("eliteAssetsRow");
    if (eliteRow) eliteRow.remove();
    if (eliteSec) eliteSec.remove();
    const c = counts();
    const total = c.cars + c.bikes + c.marina + c.hangar;
    const html =
      `<div class="sec" id="flGarageSec">${FL_I18N.L("HOUSING_CARS_GARAGE")}</div><div class="row" id="flGarageRow"><img src="cars/ui-tire.png" alt=""><div class="t"><b>${FL_I18N.L("HOUSING_CARS_GARAGE")}</b><span>${total ? L("GARAGE_CAR_MOTORCYCLE_BOAT_AIRCRAFT", { CARS: c.cars, VALUE: c.cars === 1 ? "" : "s", BIKES: c.bikes, VALUE_2: c.bikes === 1 ? "" : "s", MARINA: c.marina, VALUE_3: c.marina === 1 ? "" : "s", HANGAR: c.hangar }) : L("GARAGE_CARS_MOTORCYCLES_BOATS_AND_AIRCRAFT")}</span></div>${chev()}</div>`;
    if (vehSec) {
      vehSec.insertAdjacentHTML("beforebegin", html);
      vehSec.remove();
    } else {
      const misc = [...sList.querySelectorAll(".sec")].find((s) => s.textContent.trim() === "Misc.");
      if (misc) misc.insertAdjacentHTML("beforebegin", html);
      else sList.insertAdjacentHTML("beforeend", html);
    }
    const r = document.getElementById("flGarageRow");
    if (r)
      r.onclick = () => {
        try {
          play("choice");
        } catch {}
        openGarage();
      };
    // BitLife-style "Race Car Garage" placeholder row
    const soon = sList.querySelector('[data-soon="Race Car Garage"]');
    if (soon) {
      soon.removeAttribute("data-soon");
      soon.querySelector(".seal")?.remove();
      const sp = soon.querySelector("span");
      if (sp) sp.textContent = L("GARAGE_CARS_MOTORCYCLES_BOATS_AND_AIRCRAFT");
      soon.onclick = () => openGarage();
    }
  }

  function boot() {
    if (typeof state === "undefined" || typeof openAssets !== "function" || typeof openCar !== "function" || typeof jCard !== "function" || typeof sList === "undefined") return setTimeout(boot, 150);
    const origAssets = window.openAssets;
    window.openAssets = function () {
      const r = origAssets.apply(this, arguments);
      try {
        if (sTitle.textContent === "ASSETS" && !(typeof isOldEra === "function" && isOldEra())) tidyAssets();
      } catch (e) {
        warn("assets", e);
      }
      return r;
    };
    const origCar = window.openCar;
    window.openCar = function () {
      const r = origCar.apply(this, arguments);
      try {
        const g = sList.querySelector('[data-ca="garage"]');
        if (g) {
          g.querySelector(".seal")?.remove();
          const sp = g.querySelector("span");
          if (sp) sp.textContent = L("GARAGE_SEE_ALL_YOUR_VEHICLES");
          g.onclick = () => openGarage();
        }
        sBack.onclick = () => openGarage();
        // Drive a car with someone in the next seat
        const e = arguments[0];
        const dr = sList.querySelector('[data-ca="drive"]');
        if (dr && e && !dr.classList.contains("dis")) {
          const sp = dr.querySelector("span");
          if (sp) sp.textContent = L("GARAGE_TAKE_IT_OUT_ALONE_OR");
          dr.onclick = () => {
            if (!(state.license || e.stolen)) return typeof drivingLicenseCard === "function" ? drivingLicenseCard() : note(FL_I18N.L("HOUSING_CARS_DRIVE"), L("GARAGE_YOU_NEED_A_DRIVING_LICENSE"));
            if (e.driven === state.age) return note(FL_I18N.L("HOUSING_CARS_DRIVE"), L("GARAGE_YOU_ALREADY_TOOK_YOUR_FOR", { ESC: esc(e.make), ESC_2: esc(e.model) }));
            const nm = `${e.make} ${e.model}`;
            const V = { name: nm, img: typeof carImg === "function" ? carImg(e) : "", tag: FL_I18N.L("SPEND_EVENTS_CAR"), verb: FL_I18N.L("HOUSING_CARS_DRIVE"), past: "drove", noun: "car", seats: seatsOfCar(e), group: "car", soloLine: () => L("GARAGE_YOU_TOOK_YOUR_OUT_FOR", { ESC: esc(nm), PICK: pick([L("HOUSING_CARS_THE_OPEN_ROAD_FELT_AMAZING"), L("HOUSING_CARS_YOU_BLASTED_YOUR_FAVORITE_SONGS"), L("HOUSING_CARS_YOU_CRUISED_AROUND_TOWN_WITH")]) }) };
            pickCompany(V, (group) => {
              e.driven = state.age;
              e.cond = Math.max(0, e.cond - ri(0, 2));
              try {
                honk();
              } catch {}
              finishOuting(V, group, (t, m, rows) => {
                screen.classList.remove("open");
                refresh();
                note(t, m, null, rows);
              });
            });
          };
        }
      } catch (e) {
        warn("car", e);
      }
      return r;
    };
    // the flat elite-life list now points at the garage too
    if (window.FL_ELITE_LIFE && typeof FL_ELITE_LIFE === "object") FL_ELITE_LIFE.openOwned = openGarage;
    console.log("[garage] loaded");
  }

  window.FL_GARAGE = { open: openGarage, vehicle: openVehicle, trips: openTrips, nearby: nearbyCountries, km, sections: () => SECTIONS.map((s) => ({ id: s.id, n: s.id === "cars" ? (state.cars || []).length : inSection(s).length })) };
  boot();
})();
