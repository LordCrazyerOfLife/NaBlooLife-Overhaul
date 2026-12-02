/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [mod] Servicio militar obligatorio fuera de las guerras mundiales (draft-peace.js).
 * Usa FL_DRAFT (conscription.js): si en tu pais y año el servicio es obligatorio para tu sexo, a la edad de llamada
 * sale una carta con opciones: cumplir, exencion, objetor de conciencia, huir. Una vez por vida y pais.
 * Las guerras mundiales las sigue manejando ww.js (aqui se salta si ww.js ya tiene draft ese año). */
(() => {
  "use strict";
  if (window.FL_DRAFT_PEACE) return;
  const year = () => state.birthYear + state.age;
  const sexKey = () => ("m" === state.gender ? "male" : "female");
  const covered = (y) =>
    !!window.WW &&
    Object.values(WW.WARS || {}).some((w) => {
      const d = w.draft && w.draft[state.country];
      return d && d(y);
    });
  const inMilitary = () =>
    !!state.job && !!(state.job.mil1800 || ("undefined" != typeof MIL_RANKS && MIL_RANKS[state.job.c]));
  const hasOpt = (row, k) => (row.x || []).includes(k);

  function serve(key, row) {
    state.draftCall[key] = "served";
    eraFx({ Health: +rint(1, 4), Happiness: -rint(2, 6), Respect: +rint(2, 5) });
    say("I did my compulsory military service.");
    if (chance(0.04)) {
      eraFx({ Health: -rint(10, 25) });
      say("I was hurt during my service and it left a mark.");
    }
    jCard({
      tag: "Military",
      iconSrc: `flags/${state.country}.png`,
      title: "Service done",
      lead: "You reported for duty and finished your compulsory military service.",
      ok: () => {},
    });
  }
  function dodged(key, how, ok, bad, reason) {
    state.draftCall[key] = "exempt";
    if (ok) {
      eraFx({ Respect: -6, Happiness: -3 });
      say(how);
    } else {
      eraFx({ Respect: -8 });
      say("I was caught evading military service.");
      setTimeout(() => arrest(reason || "draft evasion"), 300);
    }
  }
  function card(row) {
    const key = state.country;
    const ch = [["Report for duty", () => serve(key, row)]];
    if (hasOpt(row, "exemption"))
      ch.push([
        "Claim an exemption",
        () => {
          if (chance(0.45)) {
            state.draftCall[key] = "exempt";
            say("I was exempted from military service.");
            return notice("Exempt", "The board granted your exemption. You can stay home.", null, !0);
          }
          say("My exemption request was turned down.");
          notice("Denied", "The board turned you down. You must report for duty.", () => serve(key, row), !0);
        },
      ]);
    if (hasOpt(row, "objection"))
      ch.push([
        "Conscientious objector",
        () => {
          if (chance(0.6)) {
            state.draftCall[key] = "exempt";
            eraFx({ Respect: -3 });
            say("I refused to bear arms and was given civilian work instead.");
            return notice("Objector", "You were assigned civilian service instead. Some people look at you differently now.", null, !0);
          }
          state.draftCall[key] = "exempt";
          eraFx({ Respect: -6 });
          say("I refused military service and was sent to prison.");
          setTimeout(() => arrest("refusing military service"), 300);
        },
      ]);
    if (hasOpt(row, "exile"))
      ch.push([
        "Leave the country",
        () =>
          dodged(
            key,
            "I left the country to avoid military service and kept my head down.",
            chance(0.65),
            0,
            "draft evasion",
          ),
      ]);
    jCard({
      tag: "Military",
      iconSrc: `flags/${state.country}.png`,
      title: "Call-up papers",
      lead: `Military service is compulsory in your country, and your call-up papers have arrived.${row.k ? `<br><br><i>${row.k}</i>` : ""}`,
      choices: ch,
    });
  }
  function check() {
    if (state.dead || state.prison || !window.FL_DRAFT) return;
    const y = year(),
      row = FL_DRAFT.at(state.country, y);
    if (!row || !FL_DRAFT.isCompulsory(state.country, y, sexKey())) return;
    state.draftCall ||= {};
    if (state.draftCall[state.country]) return;
    const r = FL_DRAFT.range(state.country, y),
      lo = Math.max(16, r.min);
    if (state.age < lo || state.age > r.max) return;
    if (covered(y)) return;
    if (inMilitary()) return void (state.draftCall[state.country] = "volunteer");
    queuePopup(() => card(row));
  }
  document.getElementById("ageBtn").addEventListener("click", () => setTimeout(check, 250));
  window.FL_DRAFT_PEACE = { check, card };
})();
