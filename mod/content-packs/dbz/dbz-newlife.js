/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [mod] Dragon Ball Z: New Life + nacimiento (dbz-newlife.js). Pack "dragon-ball-z". Necesita newlife-extras.js y dbz-world.js.
 * - Boton "Start Dragon Ball Z" en New Life: eliges raza (Saiyan, Earthling, Namekian, Frost Demon), eliges ciudad de nacimiento
 *   en el planeta de tu raza y la vida arranca con nombre y apellido de la raza (el core sigue usando el pais interno "jp").
 * - Tras el reload, dbz.js (ya cargado por el pack) arma el estado Ki Warrior y reencuentra a la familia; aqui solo se corrige
 *   el log del Age 0 (parrafo de nacimiento y noticias del universo DBZ en vez de las del mundo real). */
(() => {
  "use strict";
  const W = window.FL_DBZ_WORLD, NL = window.FL_NEWLIFE;
  if (!W || !NL || window.FL_DBZ_NEWLIFE) return;
  window.FL_DBZ_NEWLIFE = true;
  const RACE_ORDER = ["saiyan", "human", "namek", "frost"];
  const BLURB = {
    saiyan: "Warrior race of Planet Vegeta. Born to fight, stronger every time you are beaten.",
    human: "An Earthling. Weaker on paper, with the most room to surprise everyone.",
    namek: "A Namekian of Planet Namek. Quiet, strong and able to heal.",
    frost: "A Frost Demon of Planet Frieza No. 79. Born into an empire.",
  };

  function pickRace(next) {
    jCard({
      tag: "Dragon Ball Z", iconSrc: W.banner || "dbz/banner.png", title: "Pick your race", close: !0,
      lead: "Your parents and your whole family will be the same race, and you will be born on their home planet.",
      choices: RACE_ORDER.map((id) => { const r = W.races[id]; return [`${r.species}: ${BLURB[id]}`, () => setTimeout(() => pickPlace(id, next), 80)]; }),
    });
  }
  function pickPlace(id, next) {
    const r = W.races[id];
    jCard({
      tag: r.planet, iconSrc: W.banner || "dbz/banner.png", title: "Where are you born?", close: () => setTimeout(() => pickRace(next), 80),
      lead: `Pick where you are born on ${r.planet}.`,
      choices: r.places.map((p) => [p, () => next(id, p)]),
    });
  }

  NL.add({
    id: "dbz", label: "Start Dragon Ball Z", sub: "Saiyan, Earthling, Namekian or Frost Demon", color: "yellow",
    run(done) {
      pickRace((id, place) => {
        const r = W.races[id];
        done((pick) => ({
          species: r.species, country: W.country || "jp", city: place,
          first: W.name(r.species, pick.g) || pick.first, last: r.lastName || pick.last,
          fx: { dbz: { race: id, planet: r.planet, place } },
        }));
      });
    },
  });

  // log del Age 0 de una vida DBZ: parrafo de nacimiento y noticias del universo DBZ
  function fixLog() {
    try {
      const fx = NL.fx().dbz;
      if (!fx || typeof state === "undefined" || state.age !== 0 || state.dbzLogFixed) return;
      const first = typeof log !== "undefined" && log && log.firstElementChild;
      if (!first) return setTimeout(fixLog, 400);
      state.dbzLogFixed = !0;
      const born = W.bornLine(state.species, state.gender === "f" ? "f" : "m", fx.place);
      const p = first.querySelector("p");
      if (p && born) p.textContent = born;
      first.querySelectorAll(".news").forEach((n) => n.remove());
      const news = W.newsHtml(state.species);
      if (news) first.insertAdjacentHTML("beforeend", news);
    } catch (e) { console.warn("[dbz] log", e); }
  }
  setTimeout(fixLog, 600);
})();
