/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [mod] New Life Extras (newlife-extras.js). Ayudante compartido: deja a un content pack agregar botones de inicio a la pantalla
 * New Life sin tocar el core. Lo usan Dragon Ball Z y Start at 18 (van como `deps` en content-packs.js).
 *
 *   FL_NEWLIFE.add({ id, label, sub, color, run(done) })
 *     - id/label/sub/color: el boton (color: green|yellow|pink|blue|purple|orange...).
 *     - run(done): se llama al tocar el boton. Puede abrir tarjetas (elegir raza...). Al terminar llama done(extra).
 *       `extra` (objeto, o funcion fn(pick) -> objeto) se mezcla en el "pick" de la vida nueva (species, country, city, first, last, money... lo que el core ya lee) y
 *       su campo `fx` ({ dbz: {...}, start18: {...} }) llega al otro lado del reload en la global PICK.fx.
 *     - despues de done() se toca el boton Start normal del juego: sale la vida igual que siempre.
 *   FL_NEWLIFE.fx() -> PICK.fx de esta vida (o {}).  Se lee desde los packs despues de arrancar.
 * Los botones se reinyectan solos cuando la pantalla se redibuja (MutationObserver). */
(() => {
  "use strict";
  if (window.FL_NEWLIFE) return;
  const DEFS = [];
  let pending = null;

  // 1) mezclar `extra` en el pick cuando el core lo guarda para el reload
  try {
    const proto = Storage.prototype, orig = proto.setItem;
    proto.setItem = function (k, v) {
      if (k === "bitlifepp-pick" && pending) {
        try {
          const pick = JSON.parse(v);
          let extra = pending;
          pending = null;
          if (typeof extra === "function") extra = extra(pick) || {}; // done(fn): fn(pick) ve el pick que armo el juego (genero, nombre...)
          const { fx, ...rest } = extra;
          Object.assign(pick, rest);
          if (fx) pick.fx = Object.assign(pick.fx || {}, fx);
          v = JSON.stringify(pick);
        } catch (e) { console.warn("[newlife-extras] pick", e); }
      }
      return orig.call(this, k, v);
    };
  } catch (e) { console.warn("[newlife-extras] storage", e); }

  function press(id) {
    const d = DEFS.find((x) => x.id === id);
    if (!d) return;
    try {
      d.run((extra) => {
        pending = extra || {};
        const s = document.querySelector('[data-go="start"]');
        if (s) s.click(); else console.warn("[newlife-extras] no Start button");
      });
    } catch (e) { console.warn("[newlife-extras] run", e); }
  }

  // 2) botones junto a Start
  const html = (d) => `<button class="nl-btn c-${d.color || "purple"} nl-two" data-nlx="${d.id}"><b>${d.label}</b><small>${d.sub || ""}</small></button>`;
  function inject() {
    const start = document.querySelector('[data-go="start"]');
    if (!start) return;
    let anchor = start;
    for (const d of DEFS) {
      if (document.querySelector(`[data-nlx="${d.id}"]`)) { anchor = document.querySelector(`[data-nlx="${d.id}"]`); continue; }
      anchor.insertAdjacentHTML("afterend", html(d));
      anchor = anchor.nextElementSibling;
      anchor.onclick = () => press(d.id);
    }
  }
  const obs = new MutationObserver(() => { try { inject(); } catch (e) {} });
  const boot = () => { if (document.body) { obs.observe(document.body, { childList: true, subtree: true }); inject(); } else setTimeout(boot, 100); };
  boot();

  window.FL_NEWLIFE = {
    add(def) { if (def && def.id && !DEFS.some((x) => x.id === def.id)) { DEFS.push(def); try { inject(); } catch (e) {} } },
    fx: () => { try { return (typeof PICK !== "undefined" && PICK && PICK.fx) || {}; } catch { return {}; } },
    press,
    _pending: () => pending,
  };
})();
