/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = [
      [FL_I18N.L("22B_NIGHTLIFE_WEED"), "vice/weed.png", 20, [1, 4], 0, "marijuana", 0.12, [4, 9], 1],
      [L("22B_NIGHTLIFE_MAGIC_MUSHROOMS"), "vice/shrooms.png", 40, [2, 6], 0.003, "mushrooms", 0.08, [5, 12], 2],
      [FL_I18N.L("22B_NIGHTLIFE_ECSTASY"), "vice/pill.png", 30, [4, 10], 0.02, "ecstasy", 0.22, [6, 13], 3],
      [L("22B_NIGHTLIFE_SLEEPING_PILLS"), "vice/sleeping-pills.png", 15, [3, 8], 0.02, L("22B_NIGHTLIFE_SLEEPING_PILLS_2"), 0.25, [2, 6], 3],
      [FL_I18N.L("22B_NIGHTLIFE_XANAX"), "vice/xanax.png", 25, [3, 9], 0.03, FL_I18N.L("22B_NIGHTLIFE_XANAX"), 0.3, [4, 9], 4],
      [FL_I18N.L("22B_NIGHTLIFE_OXY"), "night/pill.png", 40, [6, 14], 0.05, "painkillers", 0.38, [6, 12], 5],
      [FL_I18N.L("22B_NIGHTLIFE_COCAINE"), "emoji/2744-fe0f.png", 100, [6, 14], 0.04, "cocaine", 0.38, [8, 15], 6],
      [FL_I18N.L("22B_NIGHTLIFE_METH"), "vice/meth.png", 60, [8, 18], 0.05, "meth", 0.5, [8, 16], 7],
      [FL_I18N.L("22B_NIGHTLIFE_HEROIN"), "vice/heroin.png", 80, [10, 20], 0.08, "heroin", 0.55, [9, 17], 8],
      [FL_I18N.L("22B_NIGHTLIFE_FENTANYL"), "vice/fentanyl.png", 50, [12, 25], 0.15, "fentanyl", 0.62, [10, 18], 9],
    ],
    t = {
      marijuana: 1,
      nicotine: 1,
      cigarettes: 1,
      vaping: 1,
      weed: 1,
      alcohol: 2,
      mushrooms: 2,
      "cough syrup": 3,
      ecstasy: 3,
      pills: 3,
      "sleeping pills": 3,
      Xanax: 4,
      painkillers: 5,
      cocaine: 6,
      meth: 7,
      heroin: 8,
      fentanyl: 9,
    },
    a = {
      marijuana: "vice/weed.png",
      weed: "vice/weed.png",
      mushrooms: "vice/shrooms.png",
      ecstasy: "vice/pill.png",
      pills: "vice/pill.png",
      "sleeping pills": "vice/sleeping-pills.png",
      Xanax: "vice/xanax.png",
      painkillers: "night/pill.png",
      cocaine: "emoji/2744-fe0f.png",
      meth: "vice/meth.png",
      heroin: "vice/heroin.png",
      fentanyl: "vice/fentanyl.png",
      alcohol: "night/beer.png",
      nicotine: "vice/cigarette.png",
      cigarettes: "vice/cigarette.png",
      vaping: "vice/cigarette.png",
      "cough syrup": "vice/sizzurp.png",
    },
    n = new Set(["alcohol", "nicotine", "cigarettes", "vaping"]),
    o = () => (state.addictions ||= []),
    s = () => o().filter((e) => !n.has(e)),
    i = () => (state.drugUse ||= { uses: 0, years: 0, showAt: rint(2, 3), cleanYears: 0, lastHelpAt: -9 }),
    r = () => s().reduce((e, a) => Math.max(e, t[a] || 3), 0);
  function c() {
    "function" == typeof syncProfile && syncProfile(),
      (sTitle.textContent = L("DRUG_USE_BUY_DRUGS")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = openCrime),
      (sList.innerHTML =
        `<div class="sec">${FL_I18N.L("DRUG_USE_FROM_A_DEALER_YOU_KNOW")}</div>` +
        e
          .map((e, t) => {
            const a = o().includes(e[5]);
            return `<div class="row" data-du="${t}"><img src="${e[1]}" style="object-fit:contain"><div class="t"><b>${e[0]}${a ? " <em>(addicted)</em>" : ""}</b><span>${usd(localPrice(e[2]))} · ${e[8] <= 2 ? FL_I18N.L("DRUG_USE_MILD") : e[8] <= 5 ? FL_I18N.L("DRUG_USE_RISKY") : L("DRUG_USE_VERY_DANGEROUS")}</span></div>${DOTS}</div>`;
          })
          .join("")),
      sList.querySelectorAll("[data-du]").forEach(
        (t) =>
          (t.onclick = () => {
            play("choice"),
              (function (e) {
                const [t, a, n, , r, l, , , d] = e,
                  u = localPrice(n);
                jCard({
                  tag: FL_I18N.L("DRUG_USE_DRUGS"),
                  iconSrc: a,
                  title: t,
                  close: () => c(),
                  lead: L("DRUG_USE_A_DEALER_YOU_KNOW_CAN", { TO_LOWER_CASE: t.toLowerCase() }),
                  rows: [
                    [FL_I18N.L("HOUSING_CARS_PRICE"), usd(u)],
                    [FL_I18N.L("KID_EVENTS_DANGER"), d <= 2 ? FL_I18N.L("DRUG_USE_MILD") : d <= 5 ? FL_I18N.L("DRUG_USE_RISKY") : L("DRUG_USE_VERY_DANGEROUS")],
                    ...(o().includes(l) ? [[FL_I18N.L("MONEY_AND_STATUS_2"), L("DRUG_USE_YOU_RE_ADDICTED")]] : []),
                  ],
                  choices: [
                    [
                      L("DRUG_USE_BUY_IT_AND_USE_IT"),
                      () =>
                        (function (e, t) {
                          const [a, n, , r, l, d, u, h, p] = e,
                            y = a.toLowerCase(),
                            g = i();
                          if ((state.cash || 0) < t)
                            return notice(
                              L("DRUG_USE_CASH_ONLY"),
                              `${FL_I18N.L("DRUG_USE_DEALERS_ONLY_TAKE_CASH_YOU", { USD: usd(t), Y: y, USD_2: usd(state.cash || 0) })}<br><br>${FL_I18N.L("DRUG_USE_WITHDRAW_CASH_FROM_YOUR_BANK")}`,
                              () => c(),
                              !0,
                            );
                          if ((screen.classList.remove("open"), (state.cash -= t), g.uses++, chance(0.03)))
                            return say(L("DRUG_USE_I_WAS_CAUGHT_BUYING", { Y: y })), renderStats(), arrest(L("SPIRITS_AND_DRUG_POSSESSION"));
                          const m = o().includes(d);
                          try {
                            const e = new Audio("freelife/sounds/oh-yeah.wav");
                            (e.volume = 0.8), e.play().catch(() => {});
                          } catch {}
                          (state.stats.Health = clamp(state.stats.Health - rint(...r))),
                            (state.stats.Happiness = clamp(state.stats.Happiness + rint(...h))),
                            mindBump(-rint(2, 6), rint(0, 2)),
                            renderStats(),
                            say(L("DRUG_USE_I_BOUGHT_SOME_AND_USED", { Y: y }));
                          const f = l * (m ? 1.6 : 1) * (state.stats.Health < 30 ? 1.8 : 1);
                          if (f && chance(f))
                            return (
                              say(L("DRUG_USE_I_OVERDOSED_ON", { Y: y })),
                              notice(
                                FL_I18N.L("22B_NIGHTLIFE_OVERDOSE"),
                                L("DRUG_USE_YOU_OVERDOSED_ON", { Y: y }),
                                () => die(L("DRUG_USE_AN_OVERDOSE_OF", { Y: y })),
                                !0,
                              )
                            );
                          const b = !m && chance(u);
                          b && (o().push(d), say(L("DRUG_USE_I_BECAME_ADDICTED_TO", { D: d })));
                          const v =
                            g.useYear && g.useYear.age === state.age
                              ? g.useYear
                              : (g.useYear = { age: state.age, n: 0 });
                          if (
                            (v.n++,
                            state.age < 18 &&
                              !state.bankLock &&
                              s().length &&
                              (v.n >= 3 || g.uses >= 6) &&
                              "function" == typeof lockBank)
                          ) {
                            const e = (state.parents || []).filter((e) => !e.dead);
                            e.length && chance(0.35) && lockBank(pickR(e));
                          }
                          notice(
                            pickR([L("DRUG_USE_FEELING_IT"), FL_I18N.L("DRUG_USE_LIFTED"), FL_I18N.L("DRUG_USE_NUMB"), FL_I18N.L("DRUG_USE_FLOATING")]),
                            L("DRUG_USE_YOU_USED_SOME", { Y: y, VALUE: b ? `<br><br>${FL_I18N.L("DRUG_USE_YOU_RE_ADDICTED_TO_NOW", { D: d })}` : "" }),
                            null,
                            !0,
                            `<div class="ev-bars nb"><b>${FL_I18N.L("KID_EVENTS_HEALTH")}</b><i><u style="width:${Math.max(1, state.stats.Health)}%;background:${barCol(state.stats.Health)}"></u></i><b>${FL_I18N.L("LIFE_EVENTS_HAPPINESS")}</b><i><u style="width:${Math.max(1, state.stats.Happiness)}%;background:${barCol(state.stats.Happiness)}"></u></i></div>`,
                          );
                        })(e, u),
                    ],
                    [L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => c()],
                  ],
                });
              })(e[+t.dataset.du]);
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function l() {
    const e = i(),
      t = state.look;
    if (t)
      if (s().length) {
        if ((e.years++, (e.cleanYears = 0), e.years >= e.showAt)) {
          const a = Math.min(1, (e.years - e.showAt + 1) / 4) * (0.6 + r() / 22),
            n = (t.addict ||= { seed: rint(1, 2e9), bags: 0, red: !1, hollow: !1, sores: 0 });
          (n.bags = Math.min(1, Math.max(n.bags, 0.3 + 0.7 * a))),
            (n.red = n.red || a > 0.1),
            (n.hollow = n.hollow || (a > 0.45 && r() >= 5)),
            (n.sores = Math.max(n.sores, r() >= 7 && a > 0.6 ? Math.min(6, Math.round(6 * a)) : 0)),
            e.years === e.showAt &&
              (say(L("DRUG_USE_THE_DRUGS_ARE_STARTING_TO")),
              queueRoll(() =>
                notice(
                  L("DRUG_USE_LOOKING_ROUGH"),
                  L("DRUG_USE_YEARS_OF_USING_ARE_SHOWING"),
                  null,
                  !0,
                ),
              )),
            "function" == typeof renderAvatar && renderAvatar();
        }
      } else if (e.years) {
        e.cleanYears++, (e.years = Math.max(0, e.years - 1));
        const a = t.addict;
        a &&
          ((a.bags = Math.max(0, a.bags - 0.25)),
          (a.sores = Math.max(0, a.sores - 2)),
          e.cleanYears >= 2 && (a.hollow = !1),
          e.cleanYears >= 3 && (a.red = !1),
          a.bags || a.sores || a.hollow || a.red || delete t.addict,
          "function" == typeof renderAvatar && renderAvatar());
      }
  }
  const d = [
      '{n} sat you down at the kitchen table. "We love you. We found a rehab that has a bed open. Please go."',
      "{n} showed up with a bag already packed. \"You're coming with me to rehab. I'm paying.\"",
      '{n} cried the whole time. "I can\'t watch you do this to yourself anymore. Let me get you help."',
      "{n} staged an intervention with the whole family. Everyone read a letter out loud.",
      '{n} said, "I don\'t care what it costs. I want my kid back. Let me pay for rehab."',
      '{n} found your stash and didn\'t yell. "I called a treatment center. They can take you tomorrow."',
      '{n} said, "My brother died from this. I\'m not losing you too. Please, get help."',
      '{n} left a brochure for a rehab clinic on your pillow with a note: "I\'ll pay. Just go."',
    ],
    u = [
      "{n} said, \"I'm done giving you money for drugs. Don't come back until you're clean.\"",
      '{n} changed the locks. A note on the door says: "Get clean, then call me."',
      "{n} told the whole family not to lend you a single cent.",
      "{n} said, \"I can't keep watching this. I'm cutting you off. I'm sorry.\"",
      "{n} blocked your number after you asked for money again.",
      "{n} found jewelry missing from the house and called you a thief.",
      "{n} said, \"You missed your grandmother's funeral because you were high. I can't forgive that.\"",
      '{n} said, "You stole from me. I don\'t have a child anymore."',
    ],
    h = [
      "{n} packed a bag. \"I love you, but I can't love you to death. I'm leaving.\"",
      '{n} said, "I found needles in the bathroom. I\'m done."',
      "{n} said, \"I've covered for you too many times. It's the drugs or me.\" Then didn't wait for an answer.",
      "{n} moved out while you were out getting high.",
      "{n} said, \"You promised you'd stop. You lied. We're over.\"",
      '{n} left a note: "I can\'t save you. Please save yourself."',
    ],
    p = (e, t) => e.replace(/\{n\}/g, t.first),
    y = (e) => ({
      name: `${e.first} ${SURNAME}`,
      look: e.look,
      g: e.gender,
      age: e.ageAtBirth + state.age,
      mood: "sad",
    });
  function g() {
    const e = i();
    if (!s().length || e.years < 1 || state.prison) return;
    if (!chance(0.55)) return;
    const a = (state.parents || []).filter((e) => !e.dead),
      n =
        state.spouse && !state.spouse.dead
          ? state.spouse
          : "function" == typeof mainLover
            ? mainLover()
            : null,
      c = Math.random();
    if (n && c < 0.25 + r() / 40 + 0.03 * e.years) {
      const e = p(pickR(h), n);
      return (
        (n.rel = clamp(n.rel - rint(15, 30))),
        chance(0.6)
          ? (say(L("DRUG_USE_LEFT_ME_BECAUSE_OF_MY", { FIRST: n.first })),
            state.spouse === n && window.MARRIAGE && MARRIAGE.theyDivorce
              ? queueRoll(() => notice(L("DRUG_USE_IT_S_OVER"), e, () => MARRIAGE.theyDivorce(n), !0))
              : (toEx(n),
                queueRoll(() => notice(L("DRUG_USE_IT_S_OVER"), `${e}<br><br>${FL_I18N.L("RELATIONSHIPS_AND_BROKE_UP_WITH_YOU_2", { FIRST: n.first })}`, null, !0))))
          : (say(L("DRUG_USE_THREATENED_TO_LEAVE_ME_BECAUSE", { FIRST: n.first })),
            queueRoll(() =>
              notice(
                L("DRUG_USE_LAST_CHANCE"),
                e.replace(/I'm leaving\.|We're over\.|I'm done\./, "This is your last chance."),
                null,
                !0,
              ),
            ))
      );
    }
    if (!a.length) return;
    const l = pickR(a);
    if ((l.rel ?? 60) >= 45 && e.lastHelpAt !== state.age)
      return (
        (e.lastHelpAt = state.age),
        queueRoll(() =>
          jCard({
            tag: l.role,
            person: y(l),
            iconSrc: "emoji/1f3e5.png",
            title: FL_I18N.L("DRUG_USE_INTERVENTION"),
            surprise: !0,
            lead: `${p(pickR(d), l)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
            choices: [
              [
                L("DRUG_USE_GO_TO_REHAB"),
                () => {
                  (l.rel = clamp(l.rel + rint(5, 10))),
                    setTimeout(() => b(s().sort((e, a) => (t[a] || 3) - (t[e] || 3))[0], !0), 80);
                },
              ],
              [
                L("DRUG_USE_PROMISE_TO_QUIT_ON_YOUR"),
                () => {
                  if (
                    ((l.rel = clamp(l.rel - rint(0, 4))),
                    say(L("DRUG_USE_MY_BEGGED_ME_TO_GO", { TO_LOWER_CASE: l.role.toLowerCase() })),
                    chance(0.2))
                  ) {
                    const e = s().find((e) => (t[e] || 3) <= 4);
                    e && (o().splice(o().indexOf(e), 1), say(L("DRUG_USE_I_ACTUALLY_QUIT", { E: e })));
                  }
                },
              ],
              [
                L("DRUG_USE_STORM_OUT"),
                () => {
                  (l.rel = clamp(l.rel - rint(10, 18))),
                    say(L("DRUG_USE_MY_TRIED_TO_GET_ME", { TO_LOWER_CASE: l.role.toLowerCase() }));
                },
              ],
            ],
          }),
        )
      );
    (l.rel = clamp((l.rel ?? 50) - rint(10, 20))),
      say(L("DRUG_USE_MY_CUT_ME_OFF_BECAUSE", { TO_LOWER_CASE: l.role.toLowerCase() })),
      queueRoll(() => notice(L("DRUG_USE_CUT_OFF"), p(pickR(u), l), null, !0));
  }
  const m = [
    [L("22B_NIGHTLIFE_STATE_FUNDED_PROGRAM"), 0, 0.3, L("22B_NIGHTLIFE_A_STATE_FUNDED_REHAB_PROGRAM")],
    [L("22B_NIGHTLIFE_OUTPATIENT_CLINIC"), [2e3, 6e3], 0.5, L("22B_NIGHTLIFE_AN_OUTPATIENT_CLINIC")],
    [L("22B_NIGHTLIFE_RESIDENTIAL_REHAB"), [15e3, 3e4], 0.72, L("22B_NIGHTLIFE_A_RESIDENTIAL_REHAB_CENTER")],
    [L("22B_NIGHTLIFE_LUXURY_REHAB_RESORT"), [6e4, 12e4], 0.9, L("22B_NIGHTLIFE_A_LUXURY_REHAB_RESORT")],
  ];
  function f() {
    const e = o()
      .slice()
      .sort((e, a) => (t[e] || 3) - (t[a] || 3));
    if (!e.length) return notice(FL_I18N.L("TIMBER_METALS_REHAB"), L("22B_NIGHTLIFE_YOU_AREN_T_ADDICTED_TO"), null, !0);
    "function" == typeof syncProfile && syncProfile(),
      (sTitle.textContent = FL_I18N.L("DRUG_USE_REHAB")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = openActivities),
      (sList.innerHTML =
        `<div class="sec">${FL_I18N.L("DRUG_USE_YOUR_ADDICTIONS")}</div>` +
        e
          .map((e) => {
            const n = t[e] || 3;
            return `<div class="row" data-rh="${escAttr(e)}"><img src="${a[e] || "vice/brain.png"}" style="object-fit:contain"><div class="t"><b>${capFirst(e)}</b><span>${n <= 2 ? L("DRUG_USE_EASIER_TO_QUIT") : n <= 5 ? L("DRUG_USE_HARD_TO_QUIT") : L("DRUG_USE_VERY_HARD_TO_QUIT")}</span></div>${DOTS}</div>`;
          })
          .join("")),
      sList.querySelectorAll("[data-rh]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), b(e.dataset.rh, !1);
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function b(e, n) {
    if (!e) return;
    const s = t[e] || 3,
      i = m.map(([, e]) => (e ? 100 * Math.round((rint(...e) * (PRICE_LVL[state.country] || 1)) / 100) : 0)),
      r = (e) => Math.max(0.08, Math.min(0.95, m[e][2] - 0.035 * (s - 3) + state.stats.Smarts / 1e3));
    jCard({
      tag: FL_I18N.L("TIMBER_METALS_REHAB"),
      iconSrc: a[e] || "vice/brain.png",
      title: capFirst(e),
      close: () => (n ? null : f()),
      lead: n
        ? L("DRUG_USE_YOUR_FAMILY_IS_PAYING_PICK", { E: e })
        : L("DRUG_USE_GET_HELP_BEATING_YOUR_ADDICTION", { E: e }),
      rows: m.map(([e], t) => [e, FL_I18N.L("DRUG_USE_SUCCESS", { VALUE: n || !i[t] ? FL_I18N.L("ACCOUNT_MARKET_FREE") : usd(i[t]), ROUND: Math.round(100 * r(t)) })]),
      choices: m.map(([t, , , a], s) => [
        t,
        () => {
          const t = n ? 0 : i[s];
          return state.money < t
            ? notice(L("HOUSING_CARS_FLAT_BROKE"), L("DRUG_USE_YOU_CAN_T_AFFORD", { A: a }), null, !1, brokeRows(t))
            : (screen.classList.remove("open"),
              t && ((state.money -= t), chaChing()),
              chance(r(s))
                ? (o().splice(o().indexOf(e), 1),
                  say(
                    fx(
                      { Health: +rint(4, 10), Happiness: +rint(6, 12) },
                      L("DRUG_USE_I_COMPLETED_AND_BEAT_MY", { A: a, E: e }),
                    ),
                  ),
                  mindBump(-rint(2, 5), rint(4, 9)),
                  notice(FL_I18N.L("22B_NIGHTLIFE_CLEAN"), L("DRUG_USE_YOU_COMPLETED_AND_BEAT_YOUR", { A: a, E: e }), null, !0))
                : (say(
                    fx({ Happiness: -rint(1, 4) }, L("DRUG_USE_I_WENT_TO_FOR_MY", { A: a, E: e })),
                  ),
                  void notice(
                    FL_I18N.L("22B_NIGHTLIFE_RELAPSE"),
                    `${FL_I18N.L("DRUG_USE_YOU_WENT_TO_FOR_YOUR", { A: a, E: e })}<br><br>${FL_I18N.L("22B_NIGHTLIFE_DON_T_GIVE_UP_YOU")}`,
                    null,
                    !0,
                  )));
        },
      ]),
    });
  }
  document.getElementById("ageBtn").addEventListener("click", () => {
    state.dead || (l(), g());
  }),
    (window.DRUG_USE = {
      open: c,
      rejects: () => !!(state.look && state.look.addict && s().length) && chance(0.45 + r() / 25),
      openRehab: f,
      rehabProgram: b,
      MENU: e,
      year: () => {
        l(), g();
      },
    });
})();
