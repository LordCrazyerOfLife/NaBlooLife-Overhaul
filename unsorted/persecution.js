/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [mod] Persecucion (persecution.js): Holocausto/persecucion nazi y Gulag, desde la perspectiva de la VICTIMA.
 * Usa FL_PERSEC (persecution-data.js). Cada año hay una probabilidad (segun pais) de caer en un regimen de persecucion;
 * luego avanzas por etapas con decisiones (sobrias, sin violencia grafica). Termina con un resumen historico. */
(() => {
  "use strict";
  if (window.FL_PERSECUTION) return;
  const D = () => window.FL_PERSEC;
  const year = () => state.birthYear + state.age;

  function firstStage(reg, y) {
    return (reg.stages.find((s) => s.y[1] >= y) || reg.stages[reg.stages.length - 1]).id;
  }
  function warn() {
    if (state.persecWarn) return;
    state.persecWarn = 1;
    notice(
      "Heavy history",
      "What follows is real history: persecution, camps and loss. It is told soberly, from the point of view of the people who lived it.",
      null,
      !0,
    );
  }
  function finish(reg) {
    state.persecDone = { ...(state.persecDone || {}), [reg.id]: 1 };
    state.persec = null;
    say(`I survived. ${reg.name} was behind me, but not gone.`);
    queuePopup(() =>
      jCard({ tag: "History", iconSrc: `flags/${state.country}.png`, title: reg.name, lead: reg.endText || "", ok: () => {} }),
    );
  }
  function showStage(reg, st) {
    jCard({
      tag: reg.name,
      iconSrc: `flags/${state.country}.png`,
      title: st.title,
      lead: st.text,
      choices: st.choices.map((c) => [
        c.t,
        () => {
          window.eraFx && eraFx(c.fx || {});
          c.log && say(c.log);
          if (c.die && chance(c.die.p)) return void setTimeout(() => die(c.die.cause), 300);
          if ("end" === c.next) {
            c.out && notice(st.title, c.out, () => finish(reg), !0);
            return void (c.out || finish(reg));
          }
          state.persec.stage = c.next;
          c.out && notice(st.title, c.out, null, !0);
        },
      ]),
    });
  }
  function check() {
    if (state.dead || state.prison || !D()) return;
    const y = year();
    if (state.persec) {
      const reg = D().regime(state.persec.id),
        st = reg && D().stage(reg.id, state.persec.stage);
      if (!reg || !st) return void (state.persec = null);
      if (y < st.y[0]) return;
      return void queuePopup(() => showStage(reg, st));
    }
    for (const reg of D().REGIMES) {
      if (state.age < (reg.trigger.ageMin || 0) || (state.persecDone || {})[reg.id]) continue;
      if (!chance(D().chance(reg.id, state.country, y))) continue;
      state.persec = { id: reg.id, stage: firstStage(reg, y), since: y };
      state.wwRole = null;
      return void queuePopup(() => {
        warn();
        const st = D().stage(reg.id, state.persec.stage);
        st && showStage(reg, st);
      });
    }
  }
  document.getElementById("ageBtn").addEventListener("click", () => setTimeout(check, 280));
  window.FL_PERSECUTION = { check, showStage };
})();
