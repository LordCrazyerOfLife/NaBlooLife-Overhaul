/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.

Codigo propietario. Prohibida su copia, re-alojamiento, redistribucion o
reutilizacion total o parcial sin permiso escrito del autor.
*/
/* [mod] Luxury (luxury.js): un solo menu "Luxury" en Activities > Premium Activities.
 * Dentro del menu viven Off-Road (FL_OFFROAD) y Private Island (FL_ISLAND_ESTATE), en vez de
 * una fila aparte en Activities y otra en Assets.
 * La fila "Luxury" ya existe en el juego (vampire.js la deja como "coming soon"): aqui se
 * reapunta a este menu. Si no existe (telefono flui), se crea.
 * Estado: el de los otros dos packs (state.offroadGarage, state.eliteVehicles, state.islandHome).
 * Debug: FL_LUXURY.open().
 */
(() => {
  "use strict";
  if (window.FL_LUXURY) return;

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const back = () => (typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;");

  const offroad = () => (window.FL_OFFROAD ? window.FL_OFFROAD : null);
  const estate = () => (window.FL_ISLAND_ESTATE ? window.FL_ISLAND_ESTATE : null);
  const extra = () => (window.FL_LUXURY_EXTRA ? window.FL_LUXURY_EXTRA : null);
  const watchers = () => {
    try {
      return Object.keys((state.lux && state.lux.watches) || {}).length;
    } catch {
      return 0;
    }
  };
  const carCount = () => {
    try {
      const cars = Array.isArray(state.cars) ? state.cars.length : 0;
      const offroad = Array.isArray(state.offroadGarage) ? state.offroadGarage.length : 0;
      return cars + offroad;
    } catch {
      return 0;
    }
  };
  const island = () => {
    try {
      return (state.eliteVehicles || []).find((v) => v && v.kind === "islands") || null;
    } catch {
      return null;
    }
  };

  // ------------------------------------------------------------------ the menu
  function openMenu() {
    if (typeof sList === "undefined" || typeof screen === "undefined") return;
    const off = offroad();
    const isl = estate();
    const v = island();
    const built = v ? Object.keys(v.estate || {}).length : 0;
    const rows = [];
    if (off) {
      const n = carCount();
      rows.push(
        `<div class="row" data-lux="offroad"><img src="offroad/pickup-04-raptor-red.png" alt="" style="object-fit:contain"><div class="t"><b>Off-Road</b><span>${
          n
            ? `${n} vehicle${n === 1 ? "" : "s"} ready for the trail`
            : "ATVs, buggies and 4x4s from $600"
        }</span></div>${chev()}</div>`,
      );
    }
    if (isl) {
      rows.push(
        `<div class="row" data-lux="island"><img src="${v ? v.img : "islands/island-01-modern-villa.png"}" alt="" style="object-fit:contain"><div class="t"><b>${v ? esc(v.name) : "Private Island"}</b><span>${
          v
            ? `${state.islandHome === v.id ? "You live here" : "Your island"} · ${built} improvement${built === 1 ? "" : "s"}`
            : "Buy an island, move in and build on it"
        }</span></div>${chev()}</div>`,
      );
    }
    if (extra()) {
      rows.push(
        `<div class="row" data-lux="spa"><img src="spa/spa-11-luxury-spa.png" alt="" style="object-fit:contain"><div class="t"><b>Luxury Spa</b><span>Twelve rooms, from a cedar sauna to the full spa day</span></div>${chev()}</div>`,
        `<div class="row" data-lux="charity"><img src="emoji/1f48e.png" alt=""><div class="t"><b>Charity</b><span>Give a fortune away and take the Karma</span></div>${chev()}</div>`,
        `<div class="row" data-lux="watches"><img src="jewelry/watch-19-rm-skeleton.png" alt="" style="object-fit:contain"><div class="t"><b>Exotic watches</b><span>${watchers()} of 6 in your collection</span></div>${chev()}</div>`,
        `<div class="row" data-lux="parties"><img src="emoji/1f3b8.png" alt=""><div class="t"><b>Exclusive parties</b><span>Rooftops, yachts and the people on the posters</span></div>${chev()}</div>`,
        `<div class="row" data-lux="customs"><img src="emoji/1f697.png" alt=""><div class="t"><b>Car customization</b><span>${
          carCount() ? `${carCount()} car${carCount() === 1 ? "" : "s"} to make yours` : "Paint, wheels, interior and engine"
        }</span></div>${chev()}</div>`,
      );
    }
    if (!rows.length)
      rows.push(
        `<div class="row" style="cursor:default"><img src="mkt/luxury.png" alt=""><div class="t"><b>Nothing here yet</b><span>Turn on the Off-Road and Island Estate packs</span></div></div>`,
      );
    if (typeof sTitle !== "undefined") sTitle.textContent = "LUXURY";
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    if (typeof sBack !== "undefined") {
      sBack.innerHTML = back();
      sBack.onclick = () =>
        typeof openActivities === "function" ? openActivities() : screen.classList.remove("open");
    }
    sList.innerHTML =
      `<div class="sec">Luxury</div>` +
      rows.join("") +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">What money buys when the house and the car are already paid for: the trail, an island of your own, a spa afternoon, a very rare watch, a party you cannot buy a ticket to, or a car nobody else has.</div>`;
    sList.scrollTop = 0;
    screen.classList.add("open");
    const go = (k, fn) => {
      const el = sList.querySelector(`[data-lux="${k}"]`);
      if (!el) return;
      el.onclick = () => {
        if (typeof state !== "undefined" && state.dead) return;
        typeof play === "function" && play("choice");
        fn();
      };
    };
    go("offroad", () => offroad().open());
    go("island", () => estate().open());
    if (extra()) {
      go("spa", () => extra().openSpa());
      go("charity", () => extra().openCharity());
      go("watches", () => extra().openWatches());
      go("parties", () => extra().openParties());
      go("customs", () => extra().openCustoms());
    }
  }

  // ------------------------------------------------------------------ Activities row
  function ensureRow() {
    let row = document.getElementById("actLuxury");
    if (row) {
      const sp = row.querySelector(".t span");
      if (sp) sp.textContent = "Spa, charity, parties, rare watches and islands";
      return row;
    }
    const html =
      '<div class="sec">Premium Activities</div>' +
      `<div class="row" id="actLuxury"><img src="mkt/luxury.png" alt=""><div class="t"><b>Luxury</b><span>Spa, charity, parties, rare watches and islands</span></div>${chev()}</div>`;
    const all = [...sList.querySelectorAll(".sec")].find((s) => s.textContent.trim() === "All");
    if (all) all.insertAdjacentHTML("beforebegin", html);
    else sList.insertAdjacentHTML("beforeend", html);
    return document.getElementById("actLuxury");
  }

  function hook() {
    if (typeof window.openActivities !== "function") return false;
    const orig = window.openActivities;
    window.openActivities = function () {
      const r = orig.apply(this, arguments);
      try {
        if (typeof sTitle !== "undefined" && sTitle.textContent === "ACTIVITIES") {
          const row = ensureRow();
          if (row)
            row.onclick = () => {
              if (typeof state !== "undefined" && state.dead) return;
              typeof play === "function" && play("choice");
              openMenu();
            };
        }
      } catch (e) {
        console.warn("[luxury] activities", e);
      }
      return r;
    };
    return true;
  }

  function boot() {
    if (
      typeof state === "undefined" ||
      typeof openActivities !== "function" ||
      !document.getElementById("ageBtn") ||
      typeof sList === "undefined"
    )
      return setTimeout(boot, 150);
    hook();
    console.log("[luxury] loaded");
  }

  window.FL_LUXURY = { open: openMenu };
  boot();
})();
