/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.

Codigo propietario. Prohibida su copia, re-alojamiento, redistribucion o
reutilizacion total o parcial sin permiso escrito del autor.
*/
/* [mod] Luxury extras (luxury-extras.js): lo que la pestaña Luxury de BitLife tiene ademas de
 * las islas y los vehiculos. Vive dentro de Activities > Premium Activities > Luxury
 * (luxury.js es la puerta de entrada y pinta las filas).
 *  - Luxury Spa: 12 salas con su precio y sus efectos; una visita por sala y año.
 *  - Charity: dos organizaciones al año con distinta reputacion; el Karma depende de a quien donas.
 *  - Exotic watches: 6 relojes de la coleccion (unsorted/jewelry/). Cada uno se guarda tambien en
 *    state.jewelry (Assets/Joyas, con noun "watch"), asi que se puede ver y poner desde ahi.
 *  - Exclusive parties: cada fiesta es una noche de 3 movimientos (8 acciones + irse temprano), con
 *    eventos espontaneos entre movimientos, cuenta de barra, fama, escandalos, veto del local y
 *    resumen final. Al conocer a un famoso sale la tarjeta "do you want to be friends?" y, si aceptas,
 *    queda en Relationships.
 *  - Car customization: pintura, llantas, cristales, interior, kit, luces, sonido y motor en los
 *    coches que ya tienes (state.cars) y en los del garaje Off-Road (state.offroadGarage); suben el
 *    valor del vehiculo.
 * Estado: state.lux = { spa:{year,visits}, gifts:[], watches:{}, worn,
 *   parties:{year,visits,rep,viral,scenes,banned}, given }.
 * Las customizaciones viven en el propio coche: car.luxe = { id: 1 }.
 * Debug: FL_LUXURY_EXTRA.openSpa() / openCharity() / openWatches() / openParties() / openCustoms().
 */
(() => {
  "use strict";
  if (window.FL_LUXURY_EXTRA) return;

  const money = (n) =>
    typeof usd === "function" ? usd(Math.round(n)) : "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const dots = () => (typeof DOTS !== "undefined" ? DOTS : "");
  const back = () => (typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;");
  const e = (code) => "emoji/" + code + ".png";
  const rnd = () => Math.random();
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const sayIt = (s) => {
    try {
      say(s);
    } catch {}
  };
  const note = (t, m, cb, ok) => {
    try {
      notice(t, m, cb || null, ok !== false);
    } catch {}
  };
  const refresh = () => {
    try {
      renderStats();
    } catch {}
  };
  const year = () => (Number(state.birthYear) || 0) + (Number(state.age) || 0);

  const L = () => {
    if (!state.lux || typeof state.lux !== "object") state.lux = {};
    const l = state.lux;
    if (!l.spa || typeof l.spa !== "object") l.spa = {};
    if (!Array.isArray(l.gifts)) l.gifts = [];
    if (!l.watches || typeof l.watches !== "object") l.watches = {};
    if (!l.parties || typeof l.parties !== "object") l.parties = {};
    if (typeof l.given !== "number") l.given = 0;
    // a new year wipes the "already used this year" marks
    if (l.spa.year !== year()) l.spa = { year: year(), visits: {} };
    if (!l.spa.visits || typeof l.spa.visits !== "object") l.spa.visits = {};
    if (l.parties.year !== year())
      l.parties = {
        year: year(),
        visits: {},
        rep: l.parties.rep,
        viral: l.parties.viral,
        scenes: l.parties.scenes,
        banned: l.parties.banned,
      };
    if (!l.parties.visits || typeof l.parties.visits !== "object") l.parties.visits = {};
    if (typeof l.parties.rep !== "number") l.parties.rep = 0;
    if (typeof l.parties.viral !== "number") l.parties.viral = 0;
    if (typeof l.parties.scenes !== "number") l.parties.scenes = 0;
    if (!l.parties.banned || typeof l.parties.banned !== "object") l.parties.banned = {};
    return l;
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
  const home = () => (window.FL_LUXURY ? FL_LUXURY.open() : typeof openActivities === "function" ? openActivities() : null);
  const bind = (attr, fn) => {
    sList.querySelectorAll(`[data-${attr}]`).forEach((el) => {
      el.onclick = () => {
        if (el.classList.contains("dis")) return;
        if (typeof state !== "undefined" && state.dead) return;
        typeof play === "function" && play("choice");
        fn(el.getAttribute(`data-${attr}`));
      };
    });
  };

  // ================================================================== spa
  const SPAS = [
    { id: "poolside-jacuzzi", name: "Poolside jacuzzi", img: "spa/spa-01-poolside-jacuzzi.png", cost: 250000, happy: 3, health: 1, looks: 1, desc: "A heated plunge pool under an umbrella, with the therapist pretending not to watch." },
    { id: "cedar-sauna", name: "Cedar sauna", img: "spa/spa-02-cedar-sauna.png", cost: 80000, happy: 2, health: 3, desc: "Finnish sauna, a bucket of ice and the argument about whether to throw more water." },
    { id: "marble-hammam", name: "Marble hammam", img: "spa/spa-03-marble-hammam.png", cost: 200000, happy: 2, health: 3, looks: 2, desc: "Steam, black soap and a scrub that takes off a layer of your old life." },
    { id: "treatment-room", name: "Treatment room", img: "spa/spa-04-treatment-room.png", cost: 150000, happy: 2, looks: 4, desc: "The signature facial with the products nobody can pronounce and the bill nobody mentions." },
    { id: "indoor-pool", name: "Indoor pool", img: "spa/spa-05-indoor-pool.png", cost: 120000, happy: 2, health: 3, desc: "Laps in warm mineral water, with a waterfall wall at the end of every length." },
    { id: "round-jacuzzi", name: "Grand jacuzzi", img: "spa/spa-06-round-jacuzzi.png", cost: 300000, happy: 4, health: 2, desc: "The round one in the middle of the room, with steps and a very serious bubble machine." },
    { id: "cabana-massage", name: "Cabana massage", img: "spa/spa-07-cabana-massage.png", cost: 180000, happy: 3, health: 2, desc: "A private cabana by the water, curtains drawn, an hour with no phone." },
    { id: "loungers", name: "The loungers", img: "spa/spa-08-loungers.png", cost: 60000, happy: 3, desc: "A row of loungers and three hours of doing absolutely nothing, professionally." },
    { id: "steam-room", name: "Steam room", img: "spa/spa-09-steam-room.png", cost: 90000, happy: 1, health: 3, desc: "Blue light, eucalyptus and a bench hot enough to reconsider your posture." },
    { id: "waterfall-jacuzzi", name: "Waterfall pool", img: "spa/spa-10-waterfall-jacuzzi.png", cost: 350000, happy: 5, health: 2, desc: "An outdoor pool fed by a stone waterfall, palms around, nobody else in it." },
    { id: "luxury-spa", name: "Full spa day", img: "spa/spa-11-luxury-spa.png", cost: 700000, happy: 5, health: 4, looks: 5, desc: "The whole building, start to finish: bath, scrub, facial, massage, lunch and a nap." },
    { id: "palm-pool", name: "Palm pool", img: "spa/spa-12-palm-pool.png", cost: 500000, happy: 4, health: 3, looks: 2, desc: "The rooftop pool with the palms and the view. Book the far lounger; that one is the good one." },
  ];
  const SPA_BY_ID = new Map(SPAS.map((s) => [s.id, s]));

  function openSpa() {
    const l = L();
    const html =
      `<div class="sec">Luxury Spa</div>` +
      SPAS.map((s) => {
        const used = !!l.spa.visits[s.id];
        return `<div class="row${used ? " dis" : ""}" data-sauna="${s.id}"><img src="${s.img}" alt="" style="object-fit:contain"><div class="t"><b>${esc(s.name)}</b><span>${esc(s.desc)}</span></div><span style="margin-left:auto;font-size:12px;opacity:.75">${used ? "Done this year" : money(s.cost)}</span>${used ? "" : dots()}</div>`;
      }).join("") +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Each room can be booked once a year. The full spa day covers everything at once.</div>`;
    openScreen("LUXURY SPA", home, html);
    bind("sauna", (id) => spaCard(SPA_BY_ID.get(id)));
  }

  function spaCard(s) {
    if (!s) return openSpa();
    const l = L();
    const used = !!l.spa.visits[s.id];
    const effects = [
      s.happy ? `+${s.happy} Happiness` : "",
      s.health ? `+${s.health} Health` : "",
      s.looks ? `+${s.looks} Looks` : "",
    ]
      .filter(Boolean)
      .join(", ");
    jCard({
      tag: "Spa",
      iconSrc: s.img,
      title: s.name,
      close: openSpa,
      lead: s.desc,
      rows: [
        ["Price", money(s.cost)],
        ["You get", effects],
        ["This year", used ? "Already booked" : "Available"],
      ],
      choices: [
        [
          `Book it — ${money(s.cost)}`,
          () => {
            if (state.age < 18) return note("Too young", "You must be 18 to book the spa.", null, true);
            if (l.spa.visits[s.id]) return note("Already booked", "You already had this one this year.", null, true);
            if (state.money < s.cost)
              return note("Not enough", `You need ${money(s.cost)} for the ${esc(s.name.toLowerCase())}.`, null, false);
            state.money -= s.cost;
            l.spa.visits[s.id] = 1;
            const eff = {};
            if (s.happy) eff.Happiness = s.happy;
            if (s.health) eff.Health = s.health;
            if (s.looks) eff.Looks = s.looks;
            try {
              if (Object.keys(eff).length) fx(eff, "");
            } catch {}
            refresh();
            sayIt(`I spent ${money(s.cost)} at the spa: ${s.name.toLowerCase()}. Worth it.`);
            note(
              "Fully relaxed",
              `An hour or two at the ${esc(s.name.toLowerCase())} and you come out a different person. ${effects}.`,
              openSpa,
              true,
            );
          },
        ],
        ["Not now", openSpa],
      ],
    });
  }

  // ================================================================== charity
  const ORGS = [
    { name: "The Clean Water Fund", rep: "good", desc: "Wells and filters in villages that never had them." },
    { name: "Open Books Initiative", rep: "good", desc: "Free libraries and school books in poor districts." },
    { name: "Doctors Without Borders", rep: "good", desc: "Field hospitals wherever the news cameras are not." },
    { name: "Rainforest Guardians", rep: "good", desc: "Buys back logging concessions and pays the rangers." },
    { name: "Second Chance Shelter", rep: "good", desc: "Beds, meals and job training for people off the street." },
    { name: "The Children's Hospital Trust", rep: "good", desc: "Equipment and beds for the paediatric wing." },
    { name: "Bright Futures Scholarship", rep: "good", desc: "Tuition for students who cannot afford the last year." },
    { name: "Art for Everyone", rep: "mixed", desc: "Free workshops, and a board that pays itself well." },
    { name: "Veterans' Fund", rep: "mixed", desc: "Housing help, though a lot of the money goes to overheads." },
    { name: "Ocean Cleanup Project", rep: "mixed", desc: "Real boats, real results, and a very expensive gala budget." },
    { name: "The Heritage Society", rep: "mixed", desc: "Restores old buildings, and the chairman's private collection." },
    { name: "The Family Foundation", rep: "bad", desc: "Registered to a PO box that belongs to a cousin's lawyer." },
  ];
  const REP_KARMA = { good: 1, mixed: 0.55, bad: 0.15 };
  const REP_LABEL = { good: "Charity", mixed: "Charity with questions", bad: "Barely a charity" };
  const AMOUNTS = [100000, 1000000, 10000000, 50000000];

  function orgsThisYear() {
    const y = year();
    const n = ORGS.length;
    const a = Math.abs(y * 7 + 3) % n;
    let b = Math.abs(y * 13 + 11) % n;
    if (b === a) b = (b + 1) % n;
    return [ORGS[a], ORGS[b]];
  }

  function openCharity() {
    const l = L();
    const html =
      `<div class="sec">Buy yourself some karma</div>` +
      orgsThisYear()
        .map(
          (o) =>
            `<div class="row" data-give="${esc(o.name)}"><img src="${e("1f48e")}" alt=""><div class="t"><b>${esc(o.name)}</b><span>${esc(o.desc)}</span></div><span style="margin-left:auto;font-size:12px;opacity:.75">${esc(REP_LABEL[o.rep] || o.rep)}</span>${chev()}</div>`,
        )
        .join("") +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">You have given ${money(l.given)} in this life. The better the charity, the more Karma you get for the same money.</div>`;
    openScreen("CHARITY", home, html);
    bind("give", (name) => giveCard(ORGS.find((o) => o.name === name)));
  }

  function giveCard(o) {
    if (!o) return openCharity();
    jCard({
      tag: "Charity",
      iconSrc: e("1f48e"),
      title: o.name,
      close: openCharity,
      lead: o.desc,
      rows: [
        ["Reputation", REP_LABEL[o.rep] || o.rep],
        ["Karma per $1M", `+${Math.round((1000000 / 1000000) * 3 * REP_KARMA[o.rep])}`],
        ["Given so far", money(L().given)],
      ],
      choices: AMOUNTS.map((amt) => [
        `Donate ${money(amt)}`,
        () => {
          if (state.age < 18) return note("Too young", "You must be 18 to donate.", null, true);
          if (state.money < amt) return note("Not enough", `You need ${money(amt)} to donate that much.`, null, false);
          state.money -= amt;
          const l = L();
          l.given += amt;
          l.gifts.push({ org: o.name, amt, year: year(), day: 1 });
          const karma = Math.max(1, Math.round((amt / 1000000) * 3 * REP_KARMA[o.rep]));
          const joy = Math.max(1, Math.round((amt / 1000000) * 0.6));
          try {
            fx({ Karma: karma, Happiness: Math.min(8, joy) }, "");
          } catch {}
          refresh();
          sayIt(`I gave ${money(amt)} to ${o.name}.`);
          const big = amt >= 50000000;
          note(
            big ? "Oprah 2.0" : "A good deed",
            `${money(amt)} to ${esc(o.name)}. ${karma} Karma, and it actually goes somewhere.${big ? " Fifty million in one cheque: the press is already calling." : ""}`,
            openCharity,
            true,
          );
        },
      ]).concat([["Not today", openCharity]]),
    });
  }

  // ================================================================== watches
  const WATCHES = [
    { id: "rm-skeleton", name: "Skeleton tourbillon", img: "jewelry/watch-19-rm-skeleton.png", cost: 2500000, desc: "No dial, no numbers, no point except that everyone who knows watches stops talking." },
    { id: "daytona-unicorn", name: "Daytona Unicorn", img: "jewelry/watch-daytona-unicorn.png", cost: 1200000, desc: "The dial that collectors fight over in auction rooms and group chats." },
    { id: "cyril-kongo", name: "Cyril Kongo", img: "jewelry/watch-cyril-kongo.png", cost: 1800000, desc: "Graffiti on a gold case. A hundred of them exist, and one is on your wrist." },
    { id: "big-bang", name: "Big Bang", img: "jewelry/watch-big-bang.png", cost: 900000, desc: "Six screws, a rubber strap and a case that looks like it landed from space." },
    { id: "marie-antoinette", name: "Marie Antoinette", img: "jewelry/watch-marie-antoinette.png", cost: 6000000, desc: "The most complicated pocket watch ever made, reissued for people with no pockets left." },
    { id: "hallucination", name: "Hallucination", img: "jewelry/watch-hallucination.png", cost: 4200000, desc: "Flowers instead of hands. Telling the time is a hobby, not the point." },
  ];
  const WATCH_BY_ID = new Map(WATCHES.map((w) => [w.id, w]));

  // Each watch is also a real piece of jewelry, so it shows up in Assets -> Jewelry and can be worn there.
  const watchJewel = (w) => ({
    id: `lux-watch-${w.id}`,
    img: String(w.img).replace(/^jewelry\//, "").replace(/\.png$/, ""),
    name: w.name,
    proper: true,
    noun: "watch",
    plural: false,
    metal: "Steel",
    gem: null,
    ct: 0,
    quality: 96,
    cond: 100,
    fake: false,
    claim: w.cost,
    value: w.cost,
    price: w.cost,
  });
  function ensureWatchJewel(w) {
    if (!w) return null;
    if (!Array.isArray(state.jewelry)) state.jewelry = [];
    const it = watchJewel(w);
    const have = state.jewelry.find((x) => x && x.id === it.id);
    if (have) return have;
    state.jewelry.push(it);
    return it;
  }
  function wearJewel(w, on) {
    const it = ensureWatchJewel(w);
    if (!it) return;
    const eq = state.jewelEq && typeof state.jewelEq === "object" ? state.jewelEq : (state.jewelEq = {});
    if (on) eq.wrist = it.id;
    else if (eq.wrist === it.id) delete eq.wrist;
    try {
      if (typeof renderAvatar === "function") renderAvatar();
    } catch {}
  }

  function openWatches() {
    const l = L();
    for (const id of Object.keys(l.watches)) if (l.watches[id]) ensureWatchJewel(WATCH_BY_ID.get(id));
    const owned = Object.keys(l.watches).length;
    const html =
      `<div class="sec">Exotic watches</div>` +
      WATCHES.map((w) => {
        const have = !!l.watches[w.id];
        const worn = l.worn === w.id;
        return `<div class="row${have ? "" : ""}" data-watch="${w.id}"><img src="${w.img}" alt="" style="object-fit:contain"><div class="t"><b>${esc(w.name)}</b><span>${have ? (worn ? "On your wrist" : "In the safe · tap to wear it") : esc(w.desc)}</span></div><span style="margin-left:auto;font-size:12px;opacity:.75">${have ? (worn ? "Worn" : "Owned") : money(w.cost)}</span>${chev()}</div>`;
      }).join("") +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">${owned} of ${WATCHES.length} in your collection. A watch on your wrist adds a little Looks every year.</div>`;
    openScreen("EXOTIC WATCHES", home, html);
    bind("watch", (id) => watchCard(WATCH_BY_ID.get(id)));
  }

  function watchCard(w) {
    if (!w) return openWatches();
    const l = L();
    const have = !!l.watches[w.id];
    const worn = l.worn === w.id;
    jCard({
      tag: "Watch",
      iconSrc: w.img,
      title: w.name,
      close: openWatches,
      lead: w.desc,
      rows: [
        ["Price", money(w.cost)],
        ["Collection", `${Object.keys(l.watches).length} of ${WATCHES.length}`],
        ["Status", have ? (worn ? "On your wrist" : "In the safe") : "Not yours"],
      ],
      choices: have
        ? [
            [
              worn ? "Put it back in the safe" : "Wear it",
              () => {
                l.worn = worn ? null : w.id;
                wearJewel(w, !worn);
                sayIt(worn ? `I put the ${w.name} back in the safe.` : `I put on the ${w.name}.`);
                openWatches();
              },
            ],
            ["Back", openWatches],
          ]
        : [
            [
              `Buy it — ${money(w.cost)}`,
              () => {
                if (state.age < 18) return note("Too young", "You must be 18 to buy this.", null, true);
                if (l.watches[w.id]) return note("Already yours", "That one is already in your collection.", null, true);
                if (state.money < w.cost)
                  return note("Not enough", `You need ${money(w.cost)} for the ${esc(w.name)}.`, null, false);
                state.money -= w.cost;
                l.watches[w.id] = 1;
                ensureWatchJewel(w);
                if (!l.worn) {
                  l.worn = w.id;
                  wearJewel(w, true);
                }
                try {
                  fx({ Looks: 2 }, "");
                } catch {}
                refresh();
                sayIt(`I bought a ${w.name} for ${money(w.cost)}.`);
                const all = Object.keys(l.watches).length === WATCHES.length;
                note(
                  all ? "Time Lord" : "It is yours",
                  `${esc(w.name)} is in the collection.${all ? " That is all six: every exotic watch on the list." : ` ${Object.keys(l.watches).length} of ${WATCHES.length} now.`}`,
                  openWatches,
                  true,
                );
              },
            ],
            ["Not today", openWatches],
          ],
    });
  }

  // ================================================================== parties
  const PARTIES = [
    { id: "monaco", name: "Rooftop in Monaco", icon: e("1f3b8"), cost: 60000, min: 18, crowd: "yachts, finance and the people who own the boats", vip: "the owner's table", desc: "A rooftop over the harbour, the yachts below and a DJ who costs more than the boat." },
    { id: "yacht", name: "Yacht party in Ibiza", icon: e("1f37e"), cost: 250000, min: 21, crowd: "white cushions, no shoes and a swim at four in the morning", vip: "the upper deck", desc: "Somebody else's yacht, white cushions, no shoes, sunrise swim at four." },
    { id: "artbasel", name: "Art Basel VIP preview", icon: e("1f3a9"), cost: 120000, min: 18, crowd: "collectors, gallerists and paintings nobody may photograph", vip: "the back room with the unsold pieces", desc: "Champagne among paintings nobody is allowed to photograph, and collectors who all know each other." },
    { id: "metgala", name: "The gala afterparty", icon: e("1f48e"), cost: 400000, min: 18, crowd: "the after-afterparty of the biggest night in fashion", vip: "the table with the editors", desc: "The after-afterparty of the biggest night in fashion. Everyone is somebody, and the cameras stayed outside." },
    { id: "paddock", name: "F1 paddock party", icon: e("1f3c1"), cost: 300000, min: 18, crowd: "race engineers, drivers and one very loud argument about tyres", vip: "the motorhome upstairs", desc: "Garage lights still on, drivers out of the cars, an argument about tyres at the bar." },
    { id: "fashion", name: "Front row, fashion week", icon: e("1f483"), cost: 180000, min: 18, crowd: "front row, the walk, and a hundred people pretending they are not looking at each other", vip: "the fitting room with the champagne", desc: "Front row, the music, the walk, and an afterparty in a building you will never find again." },
    { id: "concert", name: "Private concert", icon: e("1f389"), cost: 900000, min: 18, crowd: "forty guests, one band and a stage built into somebody's garden", vip: "the side of the stage", desc: "Forty people, one band, a stage built into a garden. Your name on the guest list." },
    { id: "gala", name: "Charity gala dinner", icon: e("1f381"), cost: 80000, min: 18, crowd: "round tables, a silent auction and rich people being photographed being generous", vip: "the table by the stage", desc: "Round tables, a silent auction and a room full of rich people being photographed being generous." },
  ];
  const FIELDS = ["pop star", "actor", "actress", "supermodel", "F1 driver", "film director", "tech founder", "rapper", "chef"];
  const PARTY_BY_ID = new Map(PARTIES.map((p) => [p.id, p]));

  function openParties() {
    const l = L();
    const html =
      `<div class="sec">Exclusive parties</div>` +
      PARTIES.map((p) => {
        const used = !!l.parties.visits[p.id];
        const out = isBanned(p);
        return `<div class="row${used || out ? " dis" : ""}" data-party="${p.id}"><img src="${p.icon}" alt=""><div class="t"><b>${esc(p.name)}</b><span>${esc(p.desc)}</span></div><span style="margin-left:auto;font-size:12px;opacity:.75">${out ? "Banned" : used ? "This year" : money(p.cost)}</span>${used || out ? "" : dots()}</div>`;
      }).join("") +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">One party of each kind per year, three moves per night. You can work the room, buy a table, take the stage, post, do a deal, open bottles, pose, follow the inner circle or leave early. The bar tab is settled at the end, and a bad enough night gets you banned from the venue. Scene reputation: ${repNow()} / 100.</div>`;
    openScreen("EXCLUSIVE PARTIES", home, html);
    bind("party", (id) => partyCard(PARTY_BY_ID.get(id)));
  }

  function makeCeleb() {
    const g = rnd() < 0.5 ? "m" : "f";
    const first = typeof uname === "function" ? uname(g) : g === "m" ? "Marco" : "Elena";
    const last = typeof ulast === "function" ? ulast() : "Vidal";
    const field = FIELDS[ri(0, FIELDS.length - 1)];
    const age = Math.max(19, cl(state.age + ri(-8, 12), 19, 78));
    const look = window.FL_GET_LOCAL_LOOK
      ? window.FL_GET_LOCAL_LOOK(g, age)
      : typeof randomLook === "function"
        ? randomLook(g, age)
        : {};
    return {
      first,
      last,
      g,
      gender: g,
      age,
      ageOffset: age - state.age,
      look,
      rel: ri(52, 74),
      role: "Celebrity",
      bb: `Famous ${field}`,
    };
  }

  // The same card the game uses when somebody asks to be your friend.
  function friendRequest(c, p, next) {
    if (!c) return openParties();
    const back = typeof next === "function" ? next : openParties;
    const who = `${esc(c.first)} ${esc(c.last)}`;
    jCard({
      tag: esc(p.name),
      person: { name: `${c.first} ${c.last}`, look: c.look, g: c.g, age: c.age, mood: "happy" },
      iconSrc: p.icon,
      title: "Do you want to be friends?",
      close: back,
      lead: `You have been working the room at ${esc(p.name.toLowerCase())} for an hour when <b>${who}</b>, ${esc(
        c.bb.toLowerCase(),
      )}, ends up next to you at the bar and the small talk turns into a real conversation.<br><br><i>"You are not boring. Do you want to be friends?"</i>`,
      rows: [
        ["Age", String(c.age)],
        ["Starting relationship", `${c.rel}%`],
      ],
      choices: [
        [
          "Yes, let's be friends",
          () => {
            state.friends ||= [];
            if (!state.friends.some((f) => f.first === c.first && f.last === c.last)) state.friends.push(c);
            try {
              fx({ Happiness: 4, Looks: 1 }, "");
            } catch {}
            refresh();
            sayIt(`I met ${c.first} ${c.last} (${c.bb.toLowerCase()}) at ${p.name.toLowerCase()} and we became friends.`);
            note(
              "A new friend",
              `You and <b>${who}</b> exchanged numbers before the night was over. ${esc(
                c.bb,
              )}, now in your Relationships.`,
              back,
              true,
            );
          },
        ],
        [
          "Politely pass",
          () => {
            try {
              fx({ Happiness: 2 }, "");
            } catch {}
            refresh();
            sayIt(`I met ${c.first} ${c.last} at ${p.name.toLowerCase()}, said hello, and left it there.`);
            note(
              "Just a hello",
              `You talked to <b>${who}</b> for a while and let the night end there. Still a good story.`,
              back,
              true,
            );
          },
        ],
      ],
    });
  }

  // ------------------------------------------------------------------ the night itself
  const MAX_MOVES = 3;
  let NIGHT = null;
  const pickOne = (a) => a[Math.floor(rnd() * a.length)];
  const repNow = () => Number(L().parties.rep) || 0;
  const isBanned = (p) => !!(L().parties.banned && L().parties.banned[p.id] === year());
  const vipCost = (p) => Math.max(5000, Math.round(p.cost * 0.3));
  const bottleCost = (p) => Math.max(2000, Math.round(p.cost * 0.05));
  const innerCost = (p) => Math.max(8000, Math.round(p.cost * 0.2));
  const fameNow = () =>
    state.art && typeof state.art === "object" && !Array.isArray(state.art) ? Number(state.art.fame) || 0 : 0;

  function addFame(n) {
    if (!n) return;
    try {
      if (!state.art || typeof state.art !== "object" || Array.isArray(state.art)) state.art = { fameOn: false, fame: 0 };
      const a = state.art;
      if (a.fameOn) a.fame = cl((Number(a.fame) || 0) + n);
      else {
        a.fameOn = true;
        a.fame = Math.max(4, Math.min(45, Math.round(n * 0.6 + 4)));
      }
      refresh();
    } catch {}
  }

  function repBump(n) {
    const p = L().parties;
    p.rep = cl((Number(p.rep) || 0) + n, -50, 100);
  }

  function startNight(p) {
    state.money -= p.cost;
    L().parties.visits[p.id] = 1;
    refresh();
    sayIt(`I got into ${p.name.toLowerCase()}: ${p.crowd}. Entry was ${money(p.cost)}.`);
    NIGHT = { p, moves: 0, tab: 0, chaos: 0, hype: 0, met: 0, drinks: 0 };
    inside();
  }

  function inside() {
    if (!NIGHT) return openParties();
    const p = NIGHT.p;
    const left = MAX_MOVES - NIGHT.moves;
    if (left <= 0) return endNight("last call");
    jCard({
      tag: p.name,
      iconSrc: p.icon,
      title: left === MAX_MOVES ? "Inside" : "Still inside",
      close: openParties,
      lead: pickOne([
        `The room is exactly what the photos promised: ${p.crowd}. Music loud enough to hide the conversations, quiet enough to hear the money in them.`,
        "Somebody is doing a toast in a language you do not speak. The bar is three deep and the only free table has a rope in front of it.",
        "You have been here long enough to recognise the same three people circling the same two tables. Time to decide what you are doing tonight.",
      ]),
      rows: [
        ["Entry paid", money(p.cost)],
        ["Bar tab", money(NIGHT.tab)],
        ["Moves left", String(left)],
        ["Scene reputation", `${repNow()} / 100`],
      ],
      choices: [
        ["Work the room", workRoom],
        [`VIP lounge — ${money(vipCost(p))}`, () => vipLounge(vipCost(p))],
        ["Take the stage", takeStage],
        ["Post a story", postStory],
        ["Do a deal", doDeal],
        [`Bottle service — ${money(bottleCost(p))}`, () => bottleService(bottleCost(p))],
        ["Pose for the photographers", pose],
        [`Follow the inner circle — ${money(innerCost(p))}`, () => innerCircle(innerCost(p))],
        ["Leave early", () => endNight("early")],
      ],
    });
  }

  function beat(o) {
    if (!NIGHT) return openParties();
    const p = NIGHT.p;
    if (o.log) sayIt(o.log);
    if (o.cash) state.money = Math.max(0, (Number(state.money) || 0) + o.cash);
    if (o.effects) {
      try {
        fx(o.effects, "");
      } catch {}
    }
    if (o.fame) {
      addFame(o.fame);
      NIGHT.hype += o.fame;
    }
    if (o.chaos) NIGHT.chaos += o.chaos;
    if (o.tab) NIGHT.tab += o.tab;
    if (o.rep) repBump(o.rep);
    refresh();
    const rows = [...(o.rows || [])];
    if (o.cash) rows.push(["Money", (o.cash > 0 ? "+" : "-") + money(Math.abs(o.cash))]);
    if (o.tab) rows.push(["Bar tab", money(NIGHT.tab)]);
    if (o.fame) rows.push(["Fame", `${fameNow()}%`]);
    const next = () => (o.kick ? endNight(o.kick) : o.then ? o.then() : o.free ? inside() : after());
    jCard({
      tag: p.name,
      iconSrc: p.icon,
      title: o.title || "The night goes on",
      lead: o.body || "",
      close: openParties,
      rows,
      choices: [[o.next || "Back to the party", next]],
    });
  }

  function after() {
    if (!NIGHT) return openParties();
    NIGHT.moves++;
    if (NIGHT.moves >= MAX_MOVES) return endNight("last call");
    if (rnd() < 0.35) return pickOne(NIGHT_EVENTS)();
    inside();
  }

  function workRoom() {
    const p = NIGHT.p;
    const odds = Math.min(0.86, 0.55 + Math.max(0, repNow()) * 0.01);
    if (rnd() < odds) {
      NIGHT.met++;
      repBump(2);
      try {
        fx({ Looks: 1 }, "");
      } catch {}
      sayIt(`I ended up next to someone famous at ${p.name.toLowerCase()} and we actually talked.`);
      return friendRequest(makeCeleb(), p, after);
    }
    if (rnd() < 0.5)
      return beat({
        title: "Almost",
        body: "You spent forty minutes talking to somebody's manager, who promised to pass your number along. Nobody ever calls, but the night was fine.",
        effects: { Happiness: 2 },
        log: `I talked to a manager at ${p.name.toLowerCase()} who said he would pass my number along.`,
      });
    beat({
      title: "Same conversations",
      body: "Money, weather and a story about a boat. Three times, with different faces. You left the circle when the fourth person joined.",
      effects: { Happiness: 1 },
      log: `I worked the room at ${p.name.toLowerCase()} and heard the same story three times.`,
    });
  }

  function vipLounge(cost) {
    const p = NIGHT.p;
    if ((Number(state.money) || 0) < cost) return note("Not enough", `The VIP lounge costs ${money(cost)} tonight.`, inside, false);
    state.money -= cost;
    sayIt(`I paid ${money(cost)} for the VIP lounge at ${p.name.toLowerCase()}.`);
    const r = rnd();
    if (r < 0.4) {
      NIGHT.met++;
      repBump(3);
      addFame(2);
      try {
        fx({ Happiness: 3 }, "");
      } catch {}
      sayIt(`The VIP lounge was worth it: someone whose face is on posters was sitting at ${p.vip}, and waved me over.`);
      return friendRequest(makeCeleb(), p, after);
    }
    if (r < 0.72)
      return beat({
        title: "Bottle and a view",
        body: `The table was empty and the view was not. You drank with ${p.vip} and the two people who actually own the place.`,
        effects: { Happiness: 3 },
        rep: 1,
        rows: [["VIP lounge", money(cost)]],
        log: `I drank in the VIP lounge at ${p.name.toLowerCase()} with the people who own it.`,
      });
    if (r < 0.9)
      return beat({
        title: "Who let you in?",
        body: "Somebody at the next table decided you did not belong and said it loud enough for the room. You kept your face and your glass and left the bottle there.",
        effects: { Happiness: -2, Looks: -1 },
        chaos: 2,
        rep: -3,
        rows: [["VIP lounge", money(cost)]],
        log: `Someone at ${p.name.toLowerCase()} asked who let me into the VIP lounge.`,
      });
    beat({
      title: "Two bottles",
      body: "You ordered one bottle and the waiter brought two. You paid for both, because arguing would have cost more than the champagne.",
      effects: { Happiness: 2 },
      tab: cost,
      rows: [["VIP lounge", money(cost)]],
      log: `I paid for two bottles in the VIP lounge at ${p.name.toLowerCase()}.`,
    });
  }

  function takeStage() {
    const p = NIGHT.p;
    const r = rnd();
    if (r < 0.42) {
      repBump(3);
      return beat({
        title: "The room goes quiet",
        body: `You took the mic at ${p.name.toLowerCase()} and, for once, the room listened. Not bad for a night you were supposed to spend at the bar.`,
        effects: { Happiness: 4 },
        fame: 3,
        log: `I took the stage at ${p.name.toLowerCase()} and the room actually listened.`,
      });
    }
    if (r < 0.75)
      return beat({
        title: "Polite clapping",
        body: "You said your piece, got a polite round of applause and a compliment from somebody's assistant. It counts.",
        effects: { Happiness: 1 },
        fame: 1,
        log: `I got on the mic at ${p.name.toLowerCase()} and got polite applause.`,
      });
    if (r < 0.9)
      return beat({
        title: "Booed",
        body: "Half the room booed before you finished the first sentence. You put the mic down, laughed like that was the plan all along and found the bar.",
        effects: { Happiness: -3 },
        chaos: 2,
        rep: -2,
        log: `I got booed off the stage at ${p.name.toLowerCase()}.`,
      });
    beat({
      title: "Someone filmed it",
      body: "You were bad, and the internet found out before you got your coat. The clip is already at 200,000 views. You are famous for exactly one bad minute.",
      effects: { Happiness: -1 },
      fame: 4,
      chaos: 1,
      log: `A clip of me getting booed at ${p.name.toLowerCase()} went viral.`,
    });
  }

  function postStory() {
    const p = NIGHT.p;
    const r = rnd();
    if (r < 0.4)
      return beat({
        title: "It went around",
        body: `Your story from ${p.name.toLowerCase()} got reposted by three people who were there and one who was not. Your phone has not stopped buzzing.`,
        effects: { Happiness: 2 },
        fame: 4,
        rep: 2,
        log: `My story from ${p.name.toLowerCase()} got reposted all over the timeline.`,
      });
    if (r < 0.75)
      return beat({
        title: "Forty views",
        body: "Forty views, two of them your own. The algorithm was busy with somebody else's night.",
        log: `I posted a story from ${p.name.toLowerCase()} and almost nobody saw it.`,
      });
    beat({
      title: "The comments",
      body: "Somebody tagged you in a reply that called your night 'embarrassing' and got a thousand likes. You spent the rest of the party reading the replies.",
      effects: { Happiness: -2 },
      chaos: 2,
      rep: -2,
      log: `The comments on my story from ${p.name.toLowerCase()} got ugly.`,
    });
  }

  function doDeal() {
    const p = NIGHT.p;
    const r = rnd();
    const win = Math.max(10000, Math.round(p.cost * (1 + rnd() * 6)));
    if (r < 0.28)
      return beat({
        title: "A real deal",
        body: `You got talking to a fund manager at ${p.name.toLowerCase()} and by the second drink there was a term sheet. He is paying for the first round of ${money(win)}.`,
        effects: { Happiness: 3, Smarts: 1 },
        cash: win,
        fame: 1,
        log: `I closed a ${money(win)} deal in the middle of ${p.name.toLowerCase()}.`,
      });
    if (r < 0.6)
      return beat({
        title: "Nobody's writing anything down",
        body: "You pitched for twenty minutes. He nodded, said 'send me the deck' and went to find somebody more interesting.",
        effects: { Happiness: -1 },
        log: `I pitched an idea at ${p.name.toLowerCase()} and got told to send a deck.`,
      });
    if (r < 0.85) {
      const loss = Math.min(Math.round((Number(state.money) || 0) * 0.12), Math.max(5000, p.cost));
      return beat({
        title: "Deposit first",
        body: `The man with the watch collection had a guaranteed opportunity and only needed ${money(loss)} to prove you were serious. You never saw him again, and neither did the money.`,
        effects: { Happiness: -3, Smarts: 1 },
        cash: -loss,
        chaos: 1,
        log: `I lost ${money(loss)} to a smooth talker at ${p.name.toLowerCase()}.`,
      });
    }
    beat({
      title: "An invitation",
      body: "No deal, but the person you were talking to runs the guest list, and you are on it now. Some nights that is worth more than money.",
      effects: { Happiness: 2 },
      fame: 1,
      rep: 3,
      log: `I got on the guest list of the people who run ${p.name.toLowerCase()}.`,
    });
  }

  function bottleService(cost) {
    const p = NIGHT.p;
    NIGHT.drinks++;
    const r = rnd();
    if (r < 0.2)
      return beat({
        title: "One turns into four",
        body: "One bottle for the table turned into four, and the waiter kept the empty ones coming so the photos looked right. Nobody at the table remembered ordering them.",
        effects: { Happiness: 3, Health: -2 },
        tab: cost * 4,
        chaos: 2,
        log: `I ordered four bottles at ${p.name.toLowerCase()} for a table that kept growing.`,
      });
    if (r < 0.55)
      return beat({
        title: "The table grows",
        body: `You opened a bottle at ${p.name.toLowerCase()} and the table filled up by itself. By one in the morning you had ten new best friends and none of their names.`,
        effects: { Happiness: 4, Health: -1 },
        tab: cost,
        chaos: 1,
        rep: 1,
        log: `I opened a bottle at ${p.name.toLowerCase()} and the table filled up by itself.`,
      });
    if (r < 0.85)
      return beat({
        title: "Champagne and consequences",
        body: "The bottle was warm, the glasses were plastic, and the bill was not. You paid it with the smile of someone who has decided not to look.",
        effects: { Happiness: 2, Health: -1 },
        tab: cost,
        log: `I paid ${money(cost)} for a warm bottle at ${p.name.toLowerCase()}.`,
      });
    beat({
      title: "Blackout",
      body: "The last thing you remember clearly is the second bottle. The next clear memory is your own front door and a taxi receipt you cannot explain.",
      effects: { Happiness: 1, Health: -3 },
      tab: cost,
      chaos: 3,
      kick: "blackout",
      log: `I blacked out at ${p.name.toLowerCase()} and woke up at home.`,
    });
  }

  function pose() {
    const p = NIGHT.p;
    const r = rnd();
    if (r < 0.4)
      return beat({
        title: "The good angle",
        body: "The photographer from the agency got you with the room behind you and the light exactly right. It is already the best photo of you this year.",
        effects: { Happiness: 2, Looks: 1 },
        fame: 3,
        rep: 2,
        log: `A photographer at ${p.name.toLowerCase()} got a great photo of me.`,
      });
    if (r < 0.75)
      return beat({
        title: "Caught mid-bite",
        body: "Flash, flash, and one photo where you are eating something small and terrible. The blog will pick that one.",
        effects: { Happiness: -1 },
        chaos: 1,
        log: `A photographer at ${p.name.toLowerCase()} caught me mid-bite.`,
      });
    beat({
      title: "Cash for a picture",
      body: `A photographer offered ${money(5000)} for one photo of you and the person next to you, no names, no captions. You took the money and kept walking.`,
      effects: { Happiness: 1 },
      cash: 5000,
      chaos: 2,
      log: `I sold a photo of my night at ${p.name.toLowerCase()} for ${money(5000)}.`,
    });
  }

  function innerCircle(cost) {
    const p = NIGHT.p;
    if ((Number(state.money) || 0) < cost) return note("Not enough", `Getting in on the afterparty costs ${money(cost)}.`, inside, false);
    state.money -= cost;
    const r = rnd();
    if (r < 0.4) {
      NIGHT.met++;
      repBump(4);
      sayIt(`I paid ${money(cost)} and left ${p.name.toLowerCase()} with the inner circle.`);
      return beat({
        title: "The afterparty",
        body: "Twenty people, a villa, a pool nobody is swimming in and a DJ playing to the kitchen. Somebody hands you a drink and a name you have seen on a poster.",
        effects: { Happiness: 4 },
        fame: 2,
        rows: [["Afterparty", money(cost)]],
        next: "See who it is",
        log: `I left ${p.name.toLowerCase()} for an afterparty at a villa.`,
        then: () => friendRequest(makeCeleb(), p, after),
      });
    }
    if (r < 0.7)
      return beat({
        title: "Sunrise at the villa",
        body: "You ended up on a terrace at six in the morning with people who do not sleep and a chef making eggs for twenty. Nothing happened, and it was the best part of the night.",
        effects: { Happiness: 5, Health: -1 },
        rows: [["Afterparty", money(cost)]],
        log: "I watched the sunrise at an afterparty in a villa.",
      });
    if (r < 0.9)
      return beat({
        title: "Empty room",
        body: "The afterparty was four people in a hotel suite, one of them asleep. You stayed an hour out of politeness and paid for the taxi home.",
        effects: { Happiness: -2 },
        cash: -1000,
        rows: [["Afterparty", money(cost)]],
        log: `The afterparty I paid for at ${p.name.toLowerCase()} was four people in a hotel suite.`,
      });
    beat({
      title: "The wrong villa",
      body: "The car dropped you at the wrong gate. Security did not find it funny, and neither did you. You spent an hour explaining yourself to a man with a torch.",
      effects: { Happiness: -3 },
      chaos: 3,
      rows: [["Afterparty", money(cost)]],
      log: `I ended up at the wrong villa after ${p.name.toLowerCase()}.`,
    });
  }

  // ---------------------------------------------------------------- things that just happen
  const NIGHT_EVENTS = [
    () => {
      const p = NIGHT.p;
      jCard({
        tag: p.name,
        iconSrc: p.icon,
        title: "Somebody's assistant",
        close: openParties,
        lead: "A young man with two phones steps in front of you and says his boss wants to say hello. He does not say who his boss is.",
        choices: [
          [
            "Follow him",
            () => {
              if (rnd() < 0.6) {
                NIGHT.met++;
                repBump(2);
                addFame(1);
                sayIt(`I followed an assistant through ${p.name.toLowerCase()} and met the person holding the phones.`);
                return friendRequest(makeCeleb(), p, inside);
              }
              beat({
                free: true,
                title: "Wrong person",
                body: "His boss wanted the person standing behind you. You got a handshake and an apology.",
                effects: { Happiness: -1 },
                log: `An assistant at ${p.name.toLowerCase()} brought me to the wrong table.`,
              });
            },
          ],
          [
            "Say you're busy",
            () =>
              beat({
                free: true,
                title: "Not tonight",
                body: "You said no to a stranger with two phones. Either the smartest or the dumbest thing you did all night.",
                effects: { Happiness: 1 },
                log: `I turned down an assistant at ${p.name.toLowerCase()}.`,
              }),
          ],
        ],
      });
    },
    () => {
      const p = NIGHT.p;
      jCard({
        tag: p.name,
        iconSrc: p.icon,
        title: "A drink down your front",
        close: openParties,
        lead: "Somebody turns too fast with a full glass and most of it is now on your shirt. The apology is immediate. The stain is permanent.",
        choices: [
          [
            "Laugh it off",
            () =>
              beat({
                free: true,
                title: "Class act",
                body: "You laughed, borrowed a napkin and made a friend in the queue for the bathroom. Somebody near the bar saw the whole thing and approved.",
                effects: { Happiness: 2 },
                rep: 1,
                log: `Someone spilled a drink on me at ${p.name.toLowerCase()} and we both laughed.`,
              }),
          ],
          [
            "Make it a thing",
            () =>
              beat({
                free: true,
                title: "A scene over a shirt",
                body: "You raised your voice, the room turned around, and the person with the empty glass left. Your shirt is still ruined and now so is the mood.",
                effects: { Happiness: -2, Looks: -1 },
                chaos: 2,
                rep: -2,
                log: `I made a scene about a spilled drink at ${p.name.toLowerCase()}.`,
              }),
          ],
        ],
      });
    },
    () => {
      const p = NIGHT.p;
      jCard({
        tag: p.name,
        iconSrc: p.icon,
        title: "The offer",
        close: openParties,
        lead: "A stranger with very good shoes opens his palm at the bar and asks if you want to make the night more interesting. He is smiling in a way you have seen before.",
        choices: [
          [
            "Take it",
            () =>
              beat({
                free: true,
                title: "A long night",
                body: "The next four hours move faster than the previous thirty years. At some point you are explaining your childhood to a group of strangers who have adopted you.",
                effects: { Happiness: 5, Health: -2 },
                chaos: 2,
                log: `I took something at ${p.name.toLowerCase()} and the night got very fast.`,
              }),
          ],
          [
            "No thanks",
            () =>
              beat({
                free: true,
                title: "A clear head",
                body: "You said no, and he nodded as if that were the answer he expected. You kept your night and your judgement.",
                effects: { Happiness: 1 },
                log: `I turned down something at the bar at ${p.name.toLowerCase()}.`,
              }),
          ],
        ],
      });
    },
    () => {
      const p = NIGHT.p;
      jCard({
        tag: p.name,
        iconSrc: p.icon,
        title: "The bouncer",
        close: openParties,
        lead: "A hand lands on your shoulder. You are standing in front of a door that is apparently not for you. The man is very polite and very large.",
        choices: [
          [
            "Move along",
            () =>
              beat({
                free: true,
                title: "No problem",
                body: "You apologised, moved two metres to the left and found a better spot anyway. Being reasonable is underrated.",
                effects: { Happiness: 1 },
                log: `A bouncer at ${p.name.toLowerCase()} moved me along and I went quietly.`,
              }),
          ],
          [
            "Argue",
            () => {
              if (rnd() < 0.5)
                return beat({
                  free: true,
                  title: "He remembers your face",
                  body: "You made your point, loudly, and he let you stay. He also memorised your face, which is not the win it feels like.",
                  chaos: 2,
                  rep: -1,
                  log: `I argued with the door staff at ${p.name.toLowerCase()} and won, barely.`,
                });
              beat({
                free: true,
                title: "Out",
                body: "Two of them, one of you, and the pavement. Your coat is inside and your name is on a list now.",
                effects: { Happiness: -3 },
                chaos: 4,
                rep: -4,
                kick: "kicked",
                log: `I got thrown out of ${p.name.toLowerCase()} for arguing with the door staff.`,
              });
            },
          ],
        ],
      });
    },
    () => {
      const p = NIGHT.p;
      jCard({
        tag: p.name,
        iconSrc: p.icon,
        title: "A bottle you didn't order",
        close: openParties,
        lead: "A waiter sets a bottle and four glasses on your table and disappears before you can ask who sent it. The label is older than most of the room.",
        choices: [
          [
            "Drink it",
            () =>
              beat({
                free: true,
                title: "Whoever sent it",
                body: "You never found out who sent it. You did find out what a bottle like that costs, on the bill, at the end.",
                effects: { Happiness: 3 },
                tab: bottleCost(p) * 3,
                chaos: 1,
                log: `I drank a bottle nobody ordered at ${p.name.toLowerCase()}.`,
              }),
          ],
          [
            "Send it back",
            () =>
              beat({
                free: true,
                title: "Not your table",
                body: "You sent it back and the waiter looked relieved. Somebody at the next table had been waiting for that bottle all night.",
                effects: { Happiness: 1 },
                rep: 1,
                log: `I sent back a bottle I did not order at ${p.name.toLowerCase()}.`,
              }),
          ],
        ],
      });
    },
    () => {
      const p = NIGHT.p;
      jCard({
        tag: p.name,
        iconSrc: p.icon,
        title: "The power cut",
        close: openParties,
        lead: "The music stops mid-song and the room goes dark for four long seconds. Somebody screams as a joke. Somebody does not sound like they are joking.",
        choices: [
          [
            "Stay where you are",
            () =>
              beat({
                free: true,
                title: "When the lights come back",
                body: "When the lights come back you are standing next to a completely different group of people, and they are delighted to see you.",
                effects: { Happiness: 3 },
                rep: 1,
                log: `The lights went out at ${p.name.toLowerCase()} and I made friends in the dark.`,
              }),
          ],
          [
            "Find the exit",
            () =>
              beat({
                free: true,
                title: "Outside for five minutes",
                body: "You waited it out on the pavement with the smokers and the staff. The room was the same when you got back, which was somehow disappointing.",
                effects: { Happiness: 1, Health: -1 },
                log: `I spent the power cut at ${p.name.toLowerCase()} outside with the smokers.`,
              }),
          ],
        ],
      });
    },
    () => {
      const p = NIGHT.p;
      jCard({
        tag: p.name,
        iconSrc: p.icon,
        title: "The toast",
        close: openParties,
        lead: "Somebody hands you the microphone and says your name into it before you can refuse. The room turns. There is a glass in your other hand.",
        choices: [
          [
            "Say something",
            () => {
              if (rnd() < 0.55)
                return beat({
                  free: true,
                  title: "Short and good",
                  body: "Three sentences, one laugh and a raised glass. You handed the mic back before it got long, which is the whole trick.",
                  effects: { Happiness: 3 },
                  fame: 2,
                  rep: 2,
                  log: `I gave a toast at ${p.name.toLowerCase()} and it landed.`,
                });
              beat({
                free: true,
                title: "Too long",
                body: "You kept going after the room stopped listening. By the end you were the only one still holding a glass up.",
                effects: { Happiness: -2 },
                chaos: 1,
                rep: -1,
                log: `I gave a toast at ${p.name.toLowerCase()} that went on far too long.`,
              });
            },
          ],
          [
            "Pass the mic",
            () =>
              beat({
                free: true,
                title: "Not your moment",
                body: "You handed the mic to the person next to you, who was clearly hoping you would. The toast was fine. Nobody remembers who gave it.",
                effects: { Happiness: 1 },
                log: `I passed the microphone at ${p.name.toLowerCase()}.`,
              }),
          ],
        ],
      });
    },
  ];

  // ---------------------------------------------------------------- the morning after
  function endNight(reason) {
    if (!NIGHT) return openParties();
    const p = NIGHT.p;
    const l = L();
    const tab = NIGHT.tab;
    const cash = Number(state.money) || 0;
    const paid = Math.min(cash, tab);
    state.money = cash - paid;
    const short = tab - paid;
    const rows = [
      ["Entry", money(p.cost)],
      ["Bar tab", tab ? money(tab) : "Nothing"],
      ["People met", String(NIGHT.met)],
      ["Scene reputation", `${repNow()} / 100`],
    ];
    let title = "Last call";
    let body;
    if (reason === "early") {
      title = "Home early";
      body = "You showed your face, had a drink and left while the night was still good. Nobody noticed, which is the point.";
    } else if (reason === "blackout") {
      title = "Blackout";
      body = `Nobody at ${esc(p.name.toLowerCase())} can tell you what happened after two in the morning, and your phone has photos you do not remember taking.`;
    } else if (reason === "kicked") {
      title = "Thrown out";
      body = `Security walked you out of ${esc(p.name.toLowerCase())} with a hand on your back and a warning they now keep on file.`;
    } else {
      body = `The lights came up at ${esc(p.name.toLowerCase())}. Somebody was still arguing about a bill, somebody was crying by the coats, and the room smelled of perfume and spilled champagne.`;
    }
    if (tab) sayIt(`The bar tab at ${p.name.toLowerCase()} came to ${money(tab)}.`);
    if (short > 0) {
      NIGHT.chaos += 2;
      repBump(-3);
      body += ` You left ${money(short)} of the bill unpaid, and the venue remembers.`;
      sayIt(`My card was declined and I left ${money(short)} unpaid at ${p.name.toLowerCase()}.`);
    }
    try {
      fx(reason === "early" ? { Happiness: 2 } : { Happiness: reason === "kicked" || reason === "blackout" ? -2 : 4, Health: -ri(1, 3) }, "");
    } catch {}
    if (NIGHT.chaos >= 5) {
      l.parties.banned[p.id] = year();
      l.parties.scenes = (Number(l.parties.scenes) || 0) + 1;
      repBump(-8);
      body += ` The venue has your name on a list now: you are not getting back in this year.`;
      sayIt(`I am banned from ${p.name.toLowerCase()} until next year.`);
    } else if (NIGHT.chaos >= 3) {
      l.parties.scenes = (Number(l.parties.scenes) || 0) + 1;
      addFame(1);
      repBump(-2);
      body += " A tabloid ran a blurry photo of you tonight, and nobody in the comments is being nice.";
      sayIt(`A tabloid ran a blurry photo of me at ${p.name.toLowerCase()}.`);
    } else if (NIGHT.hype >= 5) {
      l.parties.viral = (Number(l.parties.viral) || 0) + 1;
      repBump(4);
      body += " Clips from the night are already circulating, and the comments are, for once, on your side.";
    }
    if (NIGHT.met) repBump(NIGHT.met * 2);
    if (reason !== "early")
      sayIt(
        pickOne([
          "I woke up with my shoes on and no idea how I got home.",
          "I woke up at noon with a headache shaped like the party.",
          "I found a napkin in my pocket with a number and no name on it.",
        ]),
      );
    refresh();
    NIGHT = null;
    notice(
      title,
      body,
      openParties,
      true,
      `<table class="nt"><tbody>${rows.map(([k, v]) => `<tr><td><b>${esc(k)}:</b> ${v}</td></tr>`).join("")}</tbody></table>`,
    );
  }

  function partyCard(p) {
    if (!p) return openParties();
    const l = L();
    const out = isBanned(p);
    jCard({
      tag: "Party",
      iconSrc: p.icon,
      title: p.name,
      close: openParties,
      lead: p.desc,
      rows: [
        ["Entry", money(p.cost)],
        ["Minimum age", String(p.min)],
        ["This year", out ? "You are banned from this one" : l.parties.visits[p.id] ? "Already been" : "You are invited"],
        ["Scene reputation", `${repNow()} / 100`],
      ],
      choices: out
        ? [["Not tonight", openParties]]
        : [
            [
              `Go — ${money(p.cost)}`,
              () => {
                if (state.age < p.min) return note("Too young", `You must be ${p.min} for this one.`, null, true);
                if (l.parties.visits[p.id]) return note("Already been", "You already went to this one this year.", null, true);
                if (state.money < p.cost) return note("Not enough", `Entry costs ${money(p.cost)}.`, null, false);
                startNight(p);
              },
            ],
            ["Not tonight", openParties],
          ],
    });
  }

  // ================================================================== car customization
  const CUSTOMS = [
    { id: "paint", name: "Paint & wrap", icon: e("1f3a8") , cost: 25000, desc: "Full respray or a satin wrap in a colour with a name like a nail polish." },
    { id: "wheels", name: "Forged wheels", icon: e("1f6de"), cost: 18000, desc: "One-piece forged rims, wider at the back, and tyres that cost as much as the rims." },
    { id: "tint", name: "Ceramic tint", icon: e("1f453"), cost: 6000, desc: "Every window, including the one the inspector always asks about." },
    { id: "interior", name: "Custom interior", icon: e("1fa91"), cost: 40000, desc: "Stitched leather, alcantara roof, and your initials somewhere silly." },
    { id: "body", name: "Body kit", icon: e("1f697"), cost: 60000, desc: "Splitter, skirts, diffuser and a wing that is technically functional." },
    { id: "lights", name: "Lights & neon", icon: e("1f4a1"), cost: 12000, desc: "Underglow, sequential indicators and headlights that look angry." },
    { id: "audio", name: "Sound system", icon: e("1f3b5"), cost: 15000, desc: "Twelve speakers, two amps and a subwoofer that rearranges the number plate." },
    { id: "engine", name: "Engine tune", icon: e("1f527"), cost: 120000, desc: "New map, exhaust and intake. More power, worse fuel, better noise." },
  ];
  const CUSTOM_BY_ID = new Map(CUSTOMS.map((c) => [c.id, c]));
  const cars = () => (Array.isArray(state.cars) ? state.cars : (state.cars = []));
  const garage = () => (Array.isArray(state.offroadGarage) ? state.offroadGarage : []);
  // The garage's own cars plus the Off-Road vehicles (state.offroadGarage), which are cars too.
  const vehicles = () => [...cars().filter(Boolean), ...garage().filter(Boolean)];
  const carName = (c) => `${c.make || ""} ${c.model || ""}`.trim() || c.name || "Car";
  const carImg = (c) =>
    c && c.img ? c.img : c && c.sprite ? `cars/${c.sprite}.png` : `cars/${(c && c.type) || "coupe"}-${(c && c.color) || "black"}.png`;
  const carValue = (c) => Math.round(Number(c.value) || Number(c.price) || 0);

  function openCustoms() {
    const list = vehicles();
    if (!list.length)
      return note("No cars", "You do not own a car yet. Buy one first and come back to make it yours.", home, true);
    const html =
      `<div class="sec">Pick a car</div>` +
      list
        .map(
          (c, i) =>
            `<div class="row" data-car="${i}"><img src="${carImg(c)}" alt="" style="object-fit:contain"><div class="t"><b>${esc(carName(c))}</b><span>${money(carValue(c))} · ${Object.keys(c.luxe || {}).length} of ${CUSTOMS.length} customizations</span></div>${chev()}</div>`,
        )
        .join("") +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Every customization raises what the car is worth and makes it yours. Off-Road vehicles from your garage are here too.</div>`;
    openScreen("CAR CUSTOMIZATION", home, html);
    bind("car", (i) => customsFor(Number(i)));
  }

  function customsFor(i) {
    const c = vehicles()[i];
    if (!c) return openCustoms();
    const html =
      `<div class="sec">${esc(carName(c))}</div>` +
      CUSTOMS.map((k) => {
        const done = !!(c.luxe && c.luxe[k.id]);
        return `<div class="row${done ? " dis" : ""}" data-cust="${k.id}"><img src="${k.icon}" alt=""><div class="t"><b>${esc(k.name)}</b><span>${esc(k.desc)}</span></div><span style="margin-left:auto;font-size:12px;opacity:.75">${done ? "Done" : money(k.cost)}</span>${done ? "" : dots()}</div>`;
      }).join("") +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Car value now: ${money(carValue(c))}.</div>`;
    openScreen("CUSTOMIZATION", () => openCustoms(), html);
    bind("cust", (id) => customCard(c, i, CUSTOM_BY_ID.get(id)));
  }

  function customCard(c, i, k) {
    if (!k) return customsFor(i);
    jCard({
      tag: "Custom",
      iconSrc: k.icon,
      title: k.name,
      close: () => customsFor(i),
      lead: k.desc,
      rows: [
        ["Cost", money(k.cost)],
        ["Car", carName(c)],
        ["Value", `${money(carValue(c))} → ${money(carValue(c) + Math.round(k.cost * 1.4))}`],
      ],
      choices: [
        [
          `Fit it — ${money(k.cost)}`,
          () => {
            if (state.age < 18) return note("Too young", "You must be 18 to customize a car.", null, true);
            if (c.luxe && c.luxe[k.id]) return note("Already done", "That one is already on the car.", null, true);
            if (state.money < k.cost) return note("Not enough", `You need ${money(k.cost)} for the ${esc(k.name.toLowerCase())}.`, null, false);
            state.money -= k.cost;
            c.luxe ||= {};
            const first = !Object.keys(c.luxe).length;
            c.luxe[k.id] = 1;
            c.value = carValue(c) + Math.round(k.cost * 1.4);
            try {
              fx({ Looks: first ? 2 : 1 }, "");
            } catch {}
            refresh();
            sayIt(`I had the ${k.name.toLowerCase()} fitted to my ${carName(c)} for ${money(k.cost)}.`);
            const all = Object.keys(c.luxe).length === CUSTOMS.length;
            note(
              all ? "Totally pimped" : "Fitted",
              `The ${esc(k.name.toLowerCase())} is on the ${esc(carName(c))}. It is worth ${money(carValue(c))} now.${all ? " Nothing left to change on it." : ""}`,
              () => customsFor(i),
              true,
            );
          },
        ],
        ["Not now", () => customsFor(i)],
      ],
    });
  }

  // ================================================================== yearly
  function yearlyTick() {
    if (!state || state.dead) return;
    const l = L();
    if (l.worn && !l.watches[l.worn]) l.worn = null;
    if (l.worn)
      try {
        fx({ Looks: 1 }, "");
      } catch {}
  }

  function hook() {
    const btn = document.getElementById("ageBtn");
    if (btn) btn.addEventListener("click", yearlyTick);
    return true;
  }

  function boot() {
    if (typeof state === "undefined" || !document.getElementById("ageBtn") || typeof sList === "undefined")
      return setTimeout(boot, 150);
    hook();
    console.log("[luxury-extras] loaded");
  }

  window.FL_LUXURY_EXTRA = {
    SPAS,
    ORGS,
    WATCHES,
    PARTIES,
    CUSTOMS,
    openSpa,
    openCharity,
    openWatches,
    openParties,
    openCustoms,
  };
  boot();
})();
