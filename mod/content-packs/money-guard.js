/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [mod] Money Guard (money-guard.js). Pack "money-guard".
 * Sintoma reportado: "gano dinero cada Age up, pero al comprar o casarme mi patrimonio sale 0 y mi dinero queda en 0".
 * Causa probable: algun calculo deja state.money en NaN/Infinity/texto (p. ej. un costo undefined) y el juego lo "arregla" a 0 en
 * silencio (27-family-tree-data.js: `Number.isFinite(state.money) || (state.money = 0)`), borrando todo el efectivo.
 * Este pack vigila CADA escritura a state.money:
 *   - un valor no numerico / NaN / Infinity se RECHAZA (se conserva el dinero que tenias) y se registra con la pila de llamadas;
 *   - una caida a 0 desde una cifra grande (o de mas del 90% de golpe) se registra con la pila, para saber que codigo la causo.
 * No cambia ninguna regla legitima (multas, compras, embargos siguen funcionando). Diagnostico: FL_MONEYGUARD.log() en consola.
 * Es solo una red de seguridad: no sustituye arreglar el calculo que produce el valor malo (la pila registrada dice cual es). */
(() => {
  "use strict";
  if (window.FL_MONEYGUARD) return;
  const LOG = [], MAX = 40;
  let value = 0, installed = false, warned = 0;
  const stack = () => { try { return String(new Error().stack || "").split("\n").slice(3, 9).map((s) => s.trim()).join(" | "); } catch { return ""; } };
  const push = (kind, from, to) => { LOG.push({ kind, from, to, age: (typeof state !== "undefined" && state.age) || null, stack: stack() }); if (LOG.length > MAX) LOG.shift(); };

  function install() {
    if (installed || typeof state === "undefined" || !state) return;
    const d = Object.getOwnPropertyDescriptor(state, "money");
    if (d && (d.get || d.set)) return; // ya hay un accessor (otro mod): no lo pisamos
    value = Number.isFinite(state.money) ? state.money : 0;
    Object.defineProperty(state, "money", {
      configurable: true, enumerable: true,
      get() { return value; },
      set(v) {
        if (typeof v !== "number" || !Number.isFinite(v)) {
          push("blocked-invalid", value, v);
          console.error("[money-guard] valor invalido para state.money:", v, "-> se conserva", value, "\n", LOG[LOG.length - 1].stack);
          if (++warned === 1 && typeof notice === "function") setTimeout(() => notice("Money protected", "A bad value tried to wipe your cash, so it was blocked and your money was kept. Please tell the devs what you were doing.", null, !0), 200);
          return; // conserva el dinero
        }
        if (v < value && (v === 0 && value >= 1000 || value > 0 && v <= value * 0.1 && value - v >= 5000)) push("big-drop", value, v);
        value = v;
      },
    });
    installed = true;
  }
  install();
  // por si la vida carga un objeto de estado nuevo mas tarde
  const iv = setInterval(() => { if (!installed) install(); else if (typeof state !== "undefined") { const d = Object.getOwnPropertyDescriptor(state, "money"); if (!d || !d.get) { installed = false; install(); } } }, 1500);
  window.FL_MONEYGUARD = { log: () => LOG.slice(), installed: () => installed, value: () => value, install, _stop: () => clearInterval(iv) };
})();
