/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = ["launder", "identity", "jewel", "art", "counterfeit", "serial"];
  (CHARGES["money laundering"] = CHARGES["money laundering"] || [2, 10]), CRIMES_TAB_ONLY.delete("launder");
  const t = CRIMES.find((e) => "launder" === e[0]);
  t && (t[4] = 16);
  const a = crimeEvent;
  crimeEvent = function (e) {
    return e && "launder" === e[0]
      ? (function () {
          const e = state.cash || 0;
          if (e < localPrice(500))
            return notice(
              L("CRIME_AND_MONEY_LAUNDERING"),
              L("SPECIAL_CRIME_YOU_NEED_A_PILE_OF"),
              null,
              !0,
            );
          const t = [
            [L("SPECIAL_CRIME_RUN_IT_THROUGH_A_CAR"), 0.1, 0.12],
            [L("SPECIAL_CRIME_CASH_OUT_CASINO_CHIPS"), 0.15, 0.18],
            [L("SPECIAL_CRIME_SET_UP_A_SHELL_COMPANY"), 0.2, 0.07],
            [L("SPECIAL_CRIME_BUY_AND_FLIP_REAL_ESTATE"), 0.12, 0.1],
            ...(state.birthYear + state.age >= 2013 ? [[L("SPECIAL_CRIME_USE_A_CRYPTO_MIXER"), 0.08, 0.15]] : []),
          ];
          jCard({
            tag: FL_I18N.L("SETUP_AND_CRIME"),
            iconSrc: "crime/launder.png",
            title: L("CRIME_AND_MONEY_LAUNDERING"),
            close: !0,
            lead: `${FL_I18N.L("SPECIAL_CRIME_YOU_HAVE_IN_CASH_THAT", { USD: usd(e) })}<br><br>${FL_I18N.L("SPECIAL_CRIME_HOW_DO_YOU_WANT_TO")}`,
            rows: [[L("SPECIAL_CRIME_DIRTY_CASH"), usd(e)]],
            choices: t.map(([t, a, n]) => [
              FL_I18N.L("SPECIAL_CRIME_CUT", { T: t, ROUND: Math.round(100 * a) }),
              () => {
                if (chance(n + Math.min(0.15, (e / localPrice(5e6)) * 0.1)))
                  return (
                    (state.cash = 0),
                    renderStats(),
                    say(L("SPECIAL_CRIME_I_TRIED_TO_LAUNDER_BUT", { USD: usd(e) })),
                    notice(
                      FL_I18N.L("WAR_AND_BUSTED"),
                      L("SPECIAL_CRIME_INVESTIGATORS_TRACED_THE_MONEY_THEY", { USD: usd(e) }),
                      () => {
                        (state.record = (state.record || 0) + 1), arrest(L("SPECIAL_CRIME_MONEY_LAUNDERING"));
                      },
                      !0,
                    )
                  );
                const s = Math.round(e * (1 - a));
                (state.cash = 0),
                  (state.money += s),
                  renderStats(),
                  "function" == typeof chaChing && chaChing(),
                  say(L("SPECIAL_CRIME_I_LAUNDERED_AND_ENDED_UP", { USD: usd(e), USD_2: usd(s) })),
                  notice(
                    L("SPECIAL_CRIME_SQUEAKY_CLEAN"),
                    L("SPECIAL_CRIME_YOU_AND_GOT_OF_CLEAN", { TO_LOWER_CASE: t.toLowerCase(), USD: usd(s) }),
                    null,
                    !0,
                  );
              },
            ]),
          });
        })()
      : a.apply(this, arguments);
  };
  const n = window.openSpecialCareers;
  window.openSpecialCareers = function () {
    const t = n.apply(this, arguments);
    if ("SPECIAL CAREERS" !== sTitle.textContent) return t;
    const a = e.map((e) => CRIMES.find((t) => t[0] === e)).filter(Boolean);
    return (
      sList.insertAdjacentHTML(
        "beforeend",
        `<div class="sec">${FL_I18N.L("SPECIAL_CRIME_CRIMINAL_CAREERS")}</div>` +
          a
            .map(([e, t, a, n, s]) => {
              const o = state.age < s;
              return `<div class="row${o ? " dis" : ""}" data-spc="${e}"><img src="crime/${/\.(png|svg|webp)$/.test(t) ? t : t + ".png"}"><div class="t"><b>${a}</b><span>${n}</span></div>${o ? "" : DOTS}</div>`;
            })
            .join(""),
      ),
      sList.querySelectorAll("[data-spc]").forEach(
        (e) =>
          (e.onclick = () => {
            const t = CRIMES.find((t) => t[0] === e.dataset.spc);
            if (state.age < t[4])
              return notice(t[2], L("CRIME_AND_YOU_RE_TOO_YOUNG_TO", { VALUE: t[3][0].toLowerCase() + t[3].slice(1) }));
            play("choice"),
              crimeEvent(t),
              "SPECIAL CAREERS" !== sTitle.textContent && (sBack.onclick = () => window.openSpecialCareers());
          }),
      ),
      "1800s" === state.era &&
        sList
          .querySelectorAll(
            '[data-pack="mafia"],[data-pack="cartel"],[data-spc="launder"],[data-spc="identity"],[data-spc="art"],[data-spc="counterfeit"],[data-spc="jewel"]',
          )
          .forEach((e) => {
            e.classList.add("dis");
            const t = e.querySelector(".t");
            for (; t && t.nextElementSibling; ) t.nextElementSibling.remove();
            e.onclick = () =>
              notice(
                L("CRIME_AND_NOT_AVAILABLE"),
                L("SPECIAL_CRIME_ISN_T_AVAILABLE_IN_THE", { TEXT_CONTENT: e.querySelector("b").textContent }),
                null,
                !0,
              );
          }),
      t
    );
  };
})();
