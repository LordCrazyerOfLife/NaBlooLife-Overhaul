/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.

Codigo propietario. Prohibida su copia, re-alojamiento, redistribucion o
reutilizacion total o parcial sin permiso escrito del autor.
*/
/* [mod] Island Estate (island-estate.js): comprar islas, mudarse y construir mejoras.
 * Activities > Premium Activities > Luxury > Private Island (luxury.js es la puerta de entrada). Usa el catalogo
 * de islas de elite-life.js (Archipelago Estates) y los precios por
 * superficie de private-islands.js si estan encendidos.
 *  - Buy an island: lista las 24 islas con su precio y su tamaño; compra con FL_ELITE_LIFE.buyIsland.
 *  - Move in / Move out: guarda state.islandHome (vives en la isla).
 *  - Build: cupulas, faros, discoteca, parque nacional, saunas, lagos artificiales, marina, helipuerto, pista,
 *    campo de golf, observatorio, viñedo, casino, spa, anfiteatro, acuario, safari y resort.
 * Cada mejora vive en island.estate = { id: 1 }, sube el valor de la isla, paga ingresos anuales (las comerciales)
 * y suma felicidad si vives alli. El mantenimiento extra es 2% del coste de cada mejora al año.
 * Debug: FL_ISLAND_ESTATE.open(), .costOf(isla, mejora), .improvements.
 */
(() => {
  "use strict";
  if (window.FL_ISLAND_ESTATE) return;

  const money = (n) =>
    typeof usd === "function" ? usd(Math.round(n)) : "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const dots = () => (typeof DOTS !== "undefined" ? DOTS : "");
  const back = () => (typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;");
  const e = (code) => "emoji/" + code + ".png";

  const IMPROVEMENTS = [
    { id: "dome", name: "Glass dome", icon: e("1f3db-fe0f"), cost: 12000000, happy: 2, upkeep: 0, desc: "A climate-controlled glass dome over the gardens. Palm trees in the wrong climate, all year." },
    { id: "lighthouse", name: "Lighthouse", icon: e("1f5fc"), cost: 2000000, happy: 1, desc: "A working lighthouse on the point, with a keeper's cottage and the best view on the island." },
    { id: "nightclub", name: "Nightclub", icon: e("1f3b6"), cost: 8000000, income: 900000, happy: 1, desc: "A club built into the cliff, with a glass floor over the sea. It prints money in summer." },
    { id: "park", name: "National park", icon: e("1f3de-fe0f"), cost: 6000000, happy: 2, desc: "Half the island protected as a national park, with rangers, trails and a visitors' centre." },
    { id: "sauna", name: "Sauna", icon: e("1f9d8"), cost: 400000, happy: 1, desc: "A cedar sauna by the water, a cold plunge and an argument about the correct temperature." },
    { id: "lake", name: "Artificial lake", icon: e("1f30a"), cost: 1500000, happy: 1, desc: "A freshwater lake dug into the middle of the island, stocked with fish and ringed with willows." },
    { id: "marina", name: "Marina", icon: e("1f6a4"), cost: 3000000, income: 250000, happy: 1, desc: "Thirty berths, a fuel dock and a small chandlery. Your boat stops sleeping in the open." },
    { id: "helipad", name: "Helipad", icon: e("1f681"), cost: 1200000, happy: 0, desc: "A lit helipad on the plateau. The pilot stops complaining about landing on the lawn." },
    { id: "airstrip", name: "Private airstrip", icon: e("1f6e9-fe0f"), cost: 5000000, happy: 0, desc: "A 900-metre paved strip with a hangar. Suddenly the island is not so far from anywhere." },
    { id: "golf", name: "Golf course", icon: e("1f3cc-fe0f"), cost: 9000000, income: 600000, happy: 1, desc: "Nine holes along the coast. Rich people will pay a lot to lose balls in your ocean." },
    { id: "observatory", name: "Observatory", icon: e("1f52e"), cost: 2500000, happy: 1, desc: "A dome with a proper telescope. No city lights for a hundred miles." },
    { id: "vineyard", name: "Vineyard", icon: e("1f377"), cost: 2000000, income: 300000, desc: "A hillside of vines, a stone cellar and a label with your family name on it." },
    { id: "casino", name: "Casino", icon: e("1f3b0"), cost: 15000000, income: 2500000, desc: "A small, elegant casino for guests only. The house always wins, and the house is you." },
    { id: "spa", name: "Spa", icon: e("1f486"), cost: 1500000, income: 400000, happy: 1, desc: "An open-air spa with sea-water pools and people in white who whisper." },
    { id: "amphitheater", name: "Amphitheatre", icon: e("1f3ad"), cost: 4000000, happy: 1, desc: "A stone amphitheatre facing the sunset. Concerts, weddings, and one very long speech." },
    { id: "aquarium", name: "Aquarium", icon: e("1f420"), cost: 3500000, income: 500000, happy: 1, desc: "A walk-through tunnel under the reef. Kids press their faces against the glass all summer." },
    { id: "safari", name: "Safari reserve", icon: e("1f981"), cost: 10000000, income: 700000, happy: 1, desc: "A fenced reserve for rescued animals, with guided trucks twice a day." },
    { id: "resort", name: "Resort", icon: e("1f3d6-fe0f"), cost: 20000000, income: 1800000, desc: "Forty villas, three restaurants and a beach club. The island starts paying for itself." },
  ];
  const BY_ID = new Map(IMPROVEMENTS.map((i) => [i.id, i]));

  const fleet = () => (Array.isArray(state.eliteVehicles) ? state.eliteVehicles : (state.eliteVehicles = []));
  const owned = () => fleet().filter((v) => v && v.kind === "islands");
  const current = () => owned().find((v) => v.id === state.islandHome) || owned()[0] || null;
  const catalog = () => {
    const api = window.FL_ELITE_LIFE;
    return api && api.CATALOG && Array.isArray(api.CATALOG.islands) ? api.CATALOG.islands : [];
  };
  const priceOf = (id) => {
    try {
      if (window.FL_PRIVATE_ISLANDS && FL_PRIVATE_ISLANDS.priceOf) {
        const p = FL_PRIVATE_ISLANDS.priceOf(id);
        if (p) return p;
      }
    } catch {}
    const d = catalog().find((x) => x.id === id);
    return d ? d.price : 0;
  };
  const acresOf = (id) => {
    try {
      if (window.FL_PRIVATE_ISLANDS && FL_PRIVATE_ISLANDS.acresOf) return FL_PRIVATE_ISLANDS.acresOf(id) || 0;
    } catch {}
    return 0;
  };
  const scale = (v) => cl((Number(v.price) || 5000000) / 200000000, 0.5, 4);
  const costOf = (v, imp) => Math.round((imp.cost * scale(v)) / 1000) * 1000;
  const built = (v, id) => !!(v.estate && v.estate[id]);
  const guestCap = (v) => Math.round((Number(v.cap) || 10) + Object.keys(v.estate || {}).length * 6);
  const yearly = (v) => {
    let income = 0,
      upkeep = 0,
      happy = 0;
    for (const id in v.estate || {}) {
      const imp = BY_ID.get(id);
      if (!imp) continue;
      income += imp.income || 0;
      upkeep += Math.round((imp.cost || 0) * 0.02);
      happy += imp.happy || 0;
    }
    return { income, upkeep, happy };
  };

  function openScreen(title, backFn, html) {
    sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    sBack.innerHTML = back();
    sBack.onclick = backFn;
    sList.innerHTML = html;
    sList.scrollTop = 0;
    screen.classList.add("open");
  }
  const refresh = () => {
    try {
      renderStats();
    } catch {}
  };
  const sayIt = (s) => {
    try {
      say(s);
    } catch {}
  };

  // ------------------------------------------------------------------ estate screen
  function open() {
    const v = current();
    if (!v) return broker();
    const y = yearly(v);
    const home = state.islandHome === v.id;
    const html =
      `<div class="row" style="cursor:default"><img src="${v.img}" alt="" style="object-fit:contain"><div class="t"><b>${esc(v.name)}</b><span>${acresOf(v.id) ? acresOf(v.id).toLocaleString("en-US") + " acres · " : ""}${guestCap(v)} guests · ${home ? "You live here" : "Your island"}</span></div></div>` +
      `<div class="row" data-ie="move"><img src="${home ? "emoji/1f6b6.png" : "emoji/1f3e0.png"}" alt=""><div class="t"><b>${home ? "Move back to the mainland" : "Move in"}</b><span>${home ? "Give up island life (the island stays yours)" : "Make the island your home"}</span></div>${chev()}</div>` +
      `<div class="row" data-ie="build"><img src="emoji/1f3d7-fe0f.png" alt=""><div class="t"><b>Build &amp; upgrade</b><span>${Object.keys(v.estate || {}).length} of ${IMPROVEMENTS.length} built${y.income ? ` · ${money(y.income)} a year` : ""}</span></div>${chev()}</div>` +
      `<div class="row" data-ie="broker"><img src="islands/island-01-modern-villa.png" alt=""><div class="t"><b>Buy another island</b><span>Archipelago Estates has more</span></div>${chev()}</div>` +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">${
        home
          ? "Living here adds happiness and health every year. The island still costs its yearly upkeep."
          : "Move in to enjoy the island day to day; the improvements pay for themselves either way."
      }${y.upkeep ? ` Improvements add ${money(y.upkeep)} a year in upkeep.` : ""}</div>`;
    openScreen("MY ISLAND", () => (window.FL_LUXURY ? FL_LUXURY.open() : openAssets()), html);
    const go = (k, fn) => {
      const el = sList.querySelector(`[data-ie="${k}"]`);
      if (el)
        el.onclick = () => {
          typeof play === "function" && play("choice");
          fn();
        };
    };
    go("build", () => buildScreen(v));
    go("broker", broker);
    go("move", () => {
      if (state.age < 18) return notice("Too young", "You must be 18 to move to your own island.", null, true);
      if (home) {
        state.islandHome = null;
        sayIt(`I moved back to the mainland from ${v.name}.`);
        notice("Back on land", "You left the island. It is still yours, waiting.", open, true);
      } else {
        state.islandHome = v.id;
        state.homeless = null;
        sayIt(`I moved to my island, ${v.name}.`);
        notice("Welcome home", `You live on ${esc(v.name)} now. Every year there adds to your happiness and health.`, open, true);
      }
      refresh();
    });
  }

  // ------------------------------------------------------------------ broker
  function broker() {
    const list = catalog();
    if (!list.length) return notice("No broker", "Islands are not available right now.", null, true);
    try {
      window.FL_PRIVATE_ISLANDS && FL_PRIVATE_ISLANDS.prepare && FL_PRIVATE_ISLANDS.prepare();
    } catch {}
    const html =
      `<div class="sec">Archipelago Estates</div>` +
      list
        .map(
          (d) =>
            `<div class="row" data-ie-buy="${d.id}"><img src="${d.img}" alt="" style="object-fit:contain"><div class="t"><b>${esc(d.name)}</b><span>${money(priceOf(d.id))}${acresOf(d.id) ? ` · ${acresOf(d.id).toLocaleString("en-US")} acres` : ` · ${esc(d.speed || "")}`}</span></div>${chev()}</div>`,
        )
        .join("") +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Every island is one of a kind. The price follows its size, and the upkeep is about 1% a year.</div>`;
    // without an island, open() would send you straight back to this broker: go to Luxury instead
    openScreen("PRIVATE ISLANDS", () => (current() ? open() : window.FL_LUXURY ? FL_LUXURY.open() : openAssets()), html);
    sList.querySelectorAll("[data-ie-buy]").forEach((el) => {
      el.onclick = () => {
        typeof play === "function" && play("choice");
        buyCard(el.dataset.ieBuy);
      };
    });
  }

  function buyCard(id) {
    const d = catalog().find((x) => x.id === id);
    if (!d) return broker();
    const cost = priceOf(id);
    jCard({
      tag: "Island",
      iconSrc: d.img,
      title: d.name,
      close: broker,
      lead: d.desc || "A private island with its own dock and beach.",
      rows: [
        ["Price", money(cost)],
        ["Size", d.speed || ""],
        ["Guests", `${d.cap} people`],
        ["Yearly upkeep", money(d.upkeep || Math.round(cost * 0.01))],
      ],
      choices: [
        [
          `Buy it — ${money(cost)}`,
          () => {
            if (state.age < 18) return notice("Too young", "You must be 18 to buy an island.", null, true);
            if (!window.FL_ELITE_LIFE || typeof FL_ELITE_LIFE.buyIsland !== "function")
              return notice("Unavailable", "The island broker is not open today.", null, true);
            const r = FL_ELITE_LIFE.buyIsland(id);
            if (r === "owned") return notice("Already yours", "You already own that island.", null, true);
            if (r === "money")
              return notice("Not enough", `You need ${money(cost)} to buy ${esc(d.name)}.`, null, false);
            if (r !== "ok") return notice("Unavailable", "That island is no longer for sale.", null, true);
            sayIt(`I bought ${d.name} for ${money(cost)}.`);
            refresh();
            notice("It is yours", `${esc(d.name)} is yours. Move in whenever you like.`, open, true);
          },
        ],
        ["Not today", broker],
      ],
    });
  }

  // ------------------------------------------------------------------ build
  function buildScreen(v) {
    const html =
      `<div class="sec">Build on ${esc(v.name)}</div>` +
      IMPROVEMENTS.map((imp) => {
        const done = built(v, imp.id);
        return `<div class="row${done ? " dis" : ""}" data-ie-b="${imp.id}"><img src="${imp.icon}" alt=""><div class="t"><b>${esc(imp.name)}</b><span>${esc(imp.desc)}</span></div><span style="margin-left:auto;font-size:12px;opacity:.75">${done ? "Built" : money(costOf(v, imp))}</span>${done ? "" : dots()}</div>`;
      }).join("") +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Commercial improvements pay income every year. All of them raise the island's value and add 2% of their cost in yearly upkeep.</div>`;
    openScreen("BUILD & UPGRADE", open, html);
    sList.querySelectorAll("[data-ie-b]").forEach((el) => {
      el.onclick = () => {
        if (el.classList.contains("dis")) return;
        typeof play === "function" && play("choice");
        buildCard(v, BY_ID.get(el.dataset.ieB));
      };
    });
  }

  function buildCard(v, imp) {
    if (!imp || !v) return open();
    const cost = costOf(v, imp);
    const y = yearly(v);
    jCard({
      tag: "Island",
      iconSrc: imp.icon,
      title: imp.name,
      close: () => buildScreen(v),
      lead: imp.desc,
      rows: [
        ["Cost", money(cost)],
        ["Yearly upkeep", money(Math.round(imp.cost * 0.02))],
        ...(imp.income ? [["Yearly income", money(imp.income)]] : []),
        ...(imp.happy ? [["Happiness while living here", `+${imp.happy} a year`]] : []),
        ["Island value", `${money(Number(v.value) || Number(v.price) || 0)} → ${money((Number(v.value) || Number(v.price) || 0) + Math.round(cost * 0.6))}`],
      ],
      choices: [
        [
          `Build it — ${money(cost)}`,
          () => {
            if (state.age < 18) return notice("Too young", "You must be 18 to develop an island.", null, true);
            if (state.money < cost) return notice("Not enough", `You need ${money(cost)} for the ${esc(imp.name)}.`, null, false);
            state.money -= cost;
            v.estate ||= {};
            v.estate[imp.id] = 1;
            v.value = Math.round((Number(v.value) || Number(v.price) || 0) + cost * 0.6);
            upvalue(v);
            sayIt(`I built a ${imp.name.toLowerCase()} on ${v.name} for ${money(cost)}.`);
            refresh();
            notice(
              "Built",
              `The ${esc(imp.name)} is finished.${imp.income ? ` It brings in about ${money(imp.income)} a year.` : ""}${imp.happy ? ` Living here is ${imp.happy} happiness better every year.` : ""}`,
              () => buildScreen(v),
              true,
            );
          },
        ],
        ["Not now", () => buildScreen(v)],
      ],
    });
  }

  // keep the island's advertised guests in line with what has been built
  function upvalue(v) {
    v.cap = guestCap(v);
  }

  // La fila de acceso la pone luxury.js (Activities > Premium Activities > Luxury).

  // ------------------------------------------------------------------ yearly
  function yearlyTick() {
    if (!state || state.dead) return;
    if (state.islandHome && !owned().some((v) => v.id === state.islandHome)) state.islandHome = null;
    for (const o of owned()) {
      const y = yearly(o);
      state.money = Math.max(0, state.money + y.income - y.upkeep);
      if (state.islandHome === o.id && y.happy && typeof fx === "function") fx({ Happiness: y.happy, Health: 1 }, "");
    }
  }

  // ------------------------------------------------------------------ boot
  function hook() {
    const btn = document.getElementById("ageBtn");
    if (btn) btn.addEventListener("click", yearlyTick);
    return true;
  }

  function boot() {
    if (typeof state === "undefined" || !document.getElementById("ageBtn") || typeof sList === "undefined")
      return setTimeout(boot, 150);
    hook();
    console.log("[island-estate] loaded");
  }

  window.FL_ISLAND_ESTATE = {
    IMPROVEMENTS,
    open,
    broker,
    costOf,
    yearly,
    guestCap,
    current,
    owned,
    improvements: IMPROVEMENTS,
  };
  boot();
})();
