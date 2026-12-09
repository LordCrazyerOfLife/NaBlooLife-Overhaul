/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [mod] Creative Events (creative-events.js): eventos anuales de las carreras creativas. Cada año elige hasta 2 escenas entre
 * las de cada carrera activa (def.events) y las comunes (com_*), sin repetir el mismo tipo en 3 años, más cruces:
 * música + modelaje (videos, portadas), indie/productor + gang propia (calle). Textos en inglés. */
(() => {
  "use strict";
  if (window.FL_CREATIVE_EVENTS) return;

  function boot(n) {
    if (window.FL_CREATIVE && window.FL_CREATIVE_WORLD) return init(window.FL_CREATIVE);
    if ((n || 0) < 300) setTimeout(() => boot((n || 0) + 1), 80);
  }
  boot(0);

  function init(X) {
    const { C, rnd, pick, clampN, card, apply, news, scene, E } = X;
    const MAXPOP = 2;

    function commonKinds(c) {
      const any = Object.values(c.team).some(Boolean);
      return [
        ["com_scandal", c.fame >= 20 ? 0.9 : 0], ["com_press", c.fame >= 15 ? 1 : 0.2], ["com_team", any ? 0.9 : 0], ["com_legal", c.fame >= 25 || c.debt > 0 ? 0.8 : 0],
        ["com_money", c.cash > 5000 || c.debt > 0 ? 0.9 : 0.2], ["com_relationship", 0.6], ["com_health", c.fame >= 10 ? 0.7 : 0.2],
      ];
    }
    function weighted(list) {
      const l = list.filter(([, w]) => w > 0);
      const tot = l.reduce((n, [, w]) => n + w, 0);
      if (!tot) return null;
      let r = rnd() * tot;
      for (const [k, w] of l) if ((r -= w) <= 0) return k;
      return l[l.length - 1][0];
    }

    function yearly(c) {
      const active = Object.keys(X.CAREERS).filter((id) => c[id] && c[id].on);
      if (!active.length) return;
      // cruces silenciosos
      const music = active.find((id) => id === "indie" || id === "prod");
      if (music && active.includes("model") && rnd() < 0.35) {
        const rows = apply(music, { fol: 200 + Math.round(c.fame * 30), fame: 1 });
        news(`${c[music].name} and ${c.model.name} shoot a music video`);
        typeof queuePopup === "function" && queuePopup(() => card("Crossover", E("1f3ac"), "Music video", "Your look and your sound in one place. The numbers show it.", rows));
      }
      try {
        const g = state.gangLife;
        if (music && g && g.own && rnd() < 0.5) {
          c.rep.street = clampN(c.rep.street + 2, 0, 100);
          g.own.rap = g.own.rap || { skill: 0, fans: 0 };
          g.own.rap.fans = (g.own.rap.fans || 0) + Math.round(X.totalFol(c) * 0.01);
        }
      } catch {}
      // escenas del año (máximo 2)
      const pool = [];
      for (const id of active) { const d = X.CAREERS[id]; if (d.events) for (const e of d.events(c[id], c)) pool.push([id, e[0], e[1]]); }
      let shown = 0;
      for (let tries = 0; tries < 8 && shown < MAXPOP; tries++) {
        const useCommon = rnd() < 0.4;
        let car, kind;
        if (useCommon) { kind = weighted(commonKinds(c)); car = pick(active); }
        else {
          const k = weighted(pool.map(([id, kk, w]) => [id + "|" + kk, w]));
          if (!k) continue;
          [car, kind] = k.split("|");
        }
        if (!kind || (c.seen[kind] != null && state.age - c.seen[kind] < 3)) continue;
        if (!(X.SC[kind] || []).length) continue;
        c.seen[kind] = state.age;
        shown++;
        const fire = () => scene(car, kind, () => {});
        typeof queuePopup === "function" ? queuePopup(fire) : fire();
      }
    }

    window.FL_CREATIVE_EVENTS = { yearly };
    console.log("[creative-events] loaded");
  }
})();
