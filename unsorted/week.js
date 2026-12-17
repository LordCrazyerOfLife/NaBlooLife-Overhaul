/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = document.getElementById("ageBtn");
  if (!e) return;
  const t = document.createElement("div");
  (t.className = "week-btn"),
    (t.id = "weekBtn"),
    t.setAttribute("role", "button"),
    t.setAttribute("aria-label", "Skip one week"),
    (t.innerHTML = '<img src="emoji/1f4c5.png" alt=""><small>1 Week</small>'),
    e.after(t);
  t.addEventListener("click", () => {
    if (
      state.dead ||
      evWrap.classList.contains("open") ||
      jmWrap.classList.contains("open") ||
      document.querySelector(".notice-wrap") ||
      document.querySelector(".ll-fl") ||
      document.getElementById("picker")
    )
      return;
    const e =
      ((state.weekNo && state.weekNo.age === state.age) || (state.weekNo = { age: state.age, n: 0 }),
      state.weekNo);
    if (e.n >= 52)
      return notice(
        L("WEEK_END_OF_THE_YEAR"),
        L("WEEK_THAT_WAS_THE_LAST_WEEK"),
        null,
        !0,
      );
    e.n++, "function" == typeof play && play("choice");
    const t = (function () {
      if (state.prison || state.dead) return 0;
      const e = [state.job, state.partJob].filter((e) => e && e.pay > 0);
      if (!e.length) return 0;
      const t = state.lastTax && "number" == typeof state.lastTax.effective ? state.lastTax.effective : 0.2;
      return Math.round((e.reduce((e, t) => e + t.pay, 0) / 52) * (1 - Math.min(0.6, Math.max(0, t))));
    })();
    if (t) {
      state.money += t;
      (state.weekPaid && state.weekPaid.age === state.age
        ? state.weekPaid
        : (state.weekPaid = { age: state.age, net: 0 })
      ).net += t;
    }
    renderStats();
    const a = state.prison
      ? L("WEEK_ANOTHER_WEEK_BEHIND_BARS")
      : t
        ? L("WEEK_ANOTHER_WEEK_WENT_BY_YOUR")
        : L("WEEK_ANOTHER_WEEK_WENT_BY");
    if (
      window.INVEST &&
      INVEST.weekCard &&
      INVEST.weekCard({
        n: e.n,
        pay: t,
        lead: a,
        onDone: () => {
          !state.prison &&
            state.age >= 8 &&
            "function" == typeof runLifeEvent &&
            chance(0.2) &&
            queuePopup(() => runLifeEvent());
        },
      })
    )
      return;
    const n = [];
    t
      ? n.push([L("INVEST_PAYCHECK_1_WEEK"), usd(t)])
      : (state.job || state.partJob) && n.push([FL_I18N.L("WEEK_PAYCHECK"), state.prison ? L("WEEK_NONE_IN_PRISON") : FL_I18N.L("JOBS_NONE")]);
    let s = state.prison
      ? L("WEEK_ANOTHER_WEEK_BEHIND_BARS")
      : t
        ? L("WEEK_ANOTHER_WEEK_WENT_BY_YOUR")
        : L("WEEK_ANOTHER_WEEK_WENT_BY");
    t && say(L("WEEK_WEEK_I_GOT_PAID", { N: e.n, USD: usd(t) })),
      jCard({
        tag: FL_I18N.L("WEEK_WEEK"),
        iconSrc: "emoji/1f4c8.png",
        title: L("WEEK_WEEK_OF_52", { N: e.n }),
        lead: s,
        rows: n,
        choices: [
          [
            "OK",
            () => {
              !state.prison &&
                state.age >= 8 &&
                "function" == typeof runLifeEvent &&
                chance(0.2) &&
                queuePopup(() => runLifeEvent());
            },
          ],
        ],
      });
  });
})();
