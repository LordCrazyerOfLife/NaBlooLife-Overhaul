/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [mod] Creative Real (creative-real.js): colabs con gente real famosa (artistas, productores y modelos; datos en creative-real-*.js).
 * Una acción al año por carrera (cuenta como acto). Si aceptan, pagas la tarifa y sale el resultado; si no, no pierdes nada.
 * API: FL_CREATIVE_REAL.open(car, back) con car = indie | prod | model. Estado: state.creative.real = { hist:[{n,a,car}] }. Textos en inglés. */
(() => {
  "use strict";
  if (window.FL_CREATIVE_REAL) return;

  function boot(n) {
    if (window.FL_CREATIVE && window.FL_REAL && window.FL_REAL.music && window.FL_REAL.prod && window.FL_REAL.models) return init(window.FL_CREATIVE);
    if ((n || 0) < 300) setTimeout(() => boot((n || 0) + 1), 80);
  }
  boot(0);

  function init(X) {
    const { C, rnd, pick, clampN, card, apply, news, acts, spendCash, pickList, E, money, price, esc, sfx } = X;
    const R = window.FL_REAL;

    const PLAN = {
      indie: { list: "music", ic: E("1f3a4"), title: "Real artist feature", noun: "artist", cost: (f) => Math.round(f * f * 6), verb: "feature on your song" },
      prod: { list: "music", ic: E("1f3a7"), title: "Real artist session", noun: "artist", cost: () => 0, verb: "session at your studio" },
      model: { list: "models", ic: E("1f4f8"), title: "Real model shoot", noun: "model", cost: (f) => Math.round(f * f * 3), verb: "joint shoot" },
    };

    function candidates(list, fame) {
      const lo = Math.max(35, fame - 20), hi = fame + 32;
      let pool = list.filter((p) => p.f >= lo && p.f <= hi);
      if (pool.length < 6) pool = list.slice().sort((a, b) => Math.abs(a.f - fame) - Math.abs(b.f - fame)).slice(0, 24);
      const out = [];
      while (out.length < 6 && pool.length) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
      return out.sort((a, b) => a.f - b.f);
    }
    function chance(c, p, car) {
      const rep = (c.rep && c.rep[X.REPKEY[car]]) || 0;
      return clampN(0.8 - Math.max(0, p.f - c.fame) / 120 + rep / 400 + (c.team && c.team.manager ? 0.08 : 0) + (c.team && c.team.agent ? 0.05 : 0), 0.12, 0.92);
    }

    function open(car, back) {
      const plan = PLAN[car], c = C();
      if (!plan || !c[car]) return;
      const a = acts(car);
      c.real = c.real || { hist: [] };
      const hist = c.real.hist;
      const past = hist.filter((h) => h.car === car).slice(-4).map((h) => `${esc(h.n)} (age ${h.a})`).join(", ");
      const head = `<div class="sec">${plan.title}${past ? " · past: " + past : ""}</div>`;
      if (a.left <= 0) return card(c[car].name || plan.title, plan.ic, "Done for this year", "You already used all your actions this year.", [], back);
      const cands = candidates(car === "model" ? R.models : R.music.concat(R.prod), c.fame);
      const items = cands.map((p) => {
        const cost = plan.cost(p.f);
        return { id: p, icon: plan.ic, t: p.n, s: `Fame ${p.f} · ${p.g || p.t}${cost ? " · fee " + money(price(cost)) : ""} · ${Math.round(chance(c, p, car) * 100)}% to say yes` };
      });
      pickList(plan.title, items, (p) => attempt(car, plan, p, back), back, head);
    }

    function attempt(car, plan, p, back) {
      const c = C(), a = acts(car);
      a.use();
      c.real.hist.push({ n: p.n, a: state.age, car });
      if (c.real.hist.length > 40) c.real.hist.shift();
      if (rnd() < chance(c, p, car)) return accepted(car, plan, p, back);
      declined(car, plan, p, back);
    }
    // te dijeron que no: tres rutas para insistir (o dejarlo)
    function declined(car, plan, p, back) {
      const c = C(), o = c[car];
      const extra = Math.max(500, Math.round(plan.cost(p.f) * 0.5));
      jCard({
        tag: o.name || plan.title, iconSrc: plan.ic, title: p.n + " passed", lead: "Your message got read and left on seen. Do you push?", rows: [],
        choices: [
          ["Slide into their manager's DMs", () => {
            if (rnd() < 0.35) return accepted(car, plan, p, back);
            sfx("lose", 0.3);
            card(o.name || plan.title, plan.ic, "Blocked", "The manager replied with one emoji. You get the message.", apply(car, { stress: 2 }), back);
          }],
          ["Send a bigger offer (" + money(price(extra)) + " up front)", () => {
            if (!spendCash(extra)) return card(o.name || plan.title, plan.ic, "Can't afford it", "You don't have that much in the box.", [], back);
            if (rnd() < 0.7) return accepted(car, plan, p, back);
            sfx("lose", 0.3);
            card(o.name || plan.title, plan.ic, "Money didn't help", "They kept the offer and still passed. Pride is expensive.", [["Spent", "-" + money(price(extra))]], back);
          }],
          ["Let it go and keep working", back],
        ],
      });
    }
    function accepted(car, plan, p, back) {
      const c = C(), o = c[car];
      const cost = plan.cost(p.f);
      if (cost && !spendCash(cost)) return card(o.name || plan.title, plan.ic, "Can't afford the fee", p.n + " said yes, but wants " + money(price(cost)) + ". The year is spent.", [], back);
      const gap = p.f - c.fame;
      const big = clampN(Math.round(gap / 12) + 2, 1, 9);
      const hit = rnd() < 0.25 + Math.max(0, gap) / 200;
      const name = o.name || "You";
      const base = car === "indie"
        ? { fame: Math.ceil(big / 2), fol: Math.round(p.f * p.f * (hit ? 6 : 3)), rep: 1, news: name + " drops a song with " + p.n }
        : car === "prod"
        ? { fame: Math.ceil(big / 2), fol: Math.round(p.f * p.f * 2), rep: 1, cash: Math.round(p.f * p.f * (hit ? 5 : 2.5)), news: name + " produces for " + p.n }
        : { fame: Math.ceil(big / 2), fol: Math.round(p.f * p.f * 4), rep: 1, cash: Math.round(p.f * p.f * (hit ? 3 : 1.5)), news: name + " shoots with " + p.n };
      apply(car, base);
      sfx("win", 0.45);
      const kind = "real_" + car;
      if (!(X.SC[kind] || []).length) return card(o.name || plan.title, plan.ic, "Session with " + p.n, "It went well.", [], back);
      X.scene(car, kind, back, { star: p.n });
    }

    window.FL_CREATIVE_REAL = { open, candidates, PLAN };
    console.log("[creative-real] loaded");
  }
})();
