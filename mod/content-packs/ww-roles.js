/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [mod] Bandos y roles de WW2 (ww-roles.js). Usa FL_WW2DATA (ww2-data.js): segun tu pais y año vives la guerra como
 * aliado, eje, ocupado, neutral o colonia, y cada año de guerra puede salir un evento de rol (resistencia, refugiado,
 * prisionero, frente interno, bombardeos...). Los roles encadenan eventos (needRole). El draft sigue en ww.js. */
(() => {
  "use strict";
  if (window.FL_WWROLES) return;
  const D = () => window.FL_WW2DATA;
  const year = () => state.birthYear + state.age;
  const inMilitary = () =>
    !!state.job && !!(state.job.mil1800 || ("undefined" != typeof MIL_RANKS && MIL_RANKS[state.job.c]));

  function eligible(side, y) {
    const seen = (state.wwSeen ||= {});
    return D().ROLE_EVENTS.filter(
      (e) =>
        !seen[e.id] &&
        e.sides.includes(side) &&
        y >= e.y[0] &&
        y <= e.y[1] &&
        state.age >= e.age[0] &&
        state.age <= e.age[1] &&
        (!e.sex || e.sex === state.gender) &&
        (!e.countries || e.countries.includes(state.country)) &&
        (!e.needRole || e.needRole === state.wwRole),
    );
  }
  function pick(list) {
    const cont = list.filter((e) => e.needRole);
    const pool = cont.length ? cont : list;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function resolve(ev, c) {
    window.eraFx && eraFx(c.fx || {});
    c.log && say(c.log);
    if (c.set && c.set.role) state.wwRole = c.set.role;
    if (c.die && chance(c.die.p)) return void setTimeout(() => die(c.die.cause), 300);
    c.out && notice(ev.title, c.out, null, !0);
  }
  function show(ev) {
    (state.wwSeen ||= {})[ev.id] = 1;
    jCard({
      tag: "World War",
      iconSrc: `flags/${state.country}.png`,
      title: ev.title,
      lead: ev.text,
      choices: ev.choices.map((c) => [c.t, () => resolve(ev, c)]),
    });
  }
  function check() {
    if (state.dead || state.prison || !D() || state.age < 6 || inMilitary()) return;
    const y = year(),
      side = D().sideOf(state.country, y);
    if (!side || y < 1939 || y > 1945) return;
    if (state.persec) return;
    if (!chance(0.7)) return;
    const list = eligible(side, y);
    if (!list.length) return;
    const ev = pick(list);
    queuePopup(() => show(ev));
  }
  document.getElementById("ageBtn").addEventListener("click", () => setTimeout(check, 320));
  window.FL_WWROLES = { check, show, eligible };
})();
