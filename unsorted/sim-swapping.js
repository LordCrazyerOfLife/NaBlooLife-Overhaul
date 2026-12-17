/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = "emoji/1f4f1.png",
    t = [
      [FL_I18N.L("SIM_SWAPPING_CASUAL_INVESTOR"), 100, 5e3, FL_I18N.L("MY_JOB_LOW"), 0.8, 30],
      [FL_I18N.L("SIM_SWAPPING_COLLEGE_STUDENT"), 500, 15e3, FL_I18N.L("MY_JOB_LOW"), 0.75, 25],
      [FL_I18N.L("SIM_SWAPPING_SMALL_CRYPTO_TRADER"), 5e3, 75e3, FL_I18N.L("MY_JOB_MODERATE"), 0.68, 22],
      [FL_I18N.L("SIM_SWAPPING_SUCCESSFUL_INVESTOR"), 5e4, 5e5, FL_I18N.L("MY_JOB_HIGH"), 0.6, 14],
      [FL_I18N.L("SIM_SWAPPING_WEALTHY_ENTREPRENEUR"), 25e4, 2e6, FL_I18N.L("SIM_SWAPPING_VERY_HIGH"), 0.52, 6],
      [FL_I18N.L("SIM_SWAPPING_CRYPTO_MILLIONAIRE"), 1e6, 2e7, FL_I18N.L("MY_JOB_EXTREME"), 0.45, 2.5],
      [FL_I18N.L("SIM_SWAPPING_CRYPTO_BILLIONAIRE"), 1e8, 2e9, FL_I18N.L("MY_JOB_EXTREME"), 0.38, 0.5],
      [FL_I18N.L("SIM_SWAPPING_ULTRA_WEALTHY_HOLDER"), 2e9, 5e9, FL_I18N.L("MY_JOB_EXTREME"), 0.32, 0],
    ],
    a = [
      { id: "neon", name: FL_I18N.L("SIM_SWAPPING_NEON_LANTERN_MARKET"), desc: FL_I18N.L("SIM_SWAPPING_SMALL_LISTS_AND_PREMIUM_COLLECTIONS") },
      { id: "midnight", name: FL_I18N.L("SIM_SWAPPING_MIDNIGHT_CABINET"), desc: FL_I18N.L("SIM_SWAPPING_INVESTOR_AND_HIGH_VALUE_COLLECTIONS") },
      { id: "phantom", name: FL_I18N.L("SIM_SWAPPING_PHANTOM_BAZAAR"), desc: FL_I18N.L("SIM_SWAPPING_TRADER_LISTS_AND_RARE_WHALE") },
    ],
    s = [
      {
        id: "violet",
        shop: "neon",
        name: FL_I18N.L("SIM_SWAPPING_VIOLET_LEDGER"),
        price: 15e3,
        quality: 35,
        tiers: [1, 2, 2, 3],
        desc: FL_I18N.L("SIM_SWAPPING_A_BASIC_LIST_OF_SMALLER"),
      },
      {
        id: "aurora",
        shop: "neon",
        name: FL_I18N.L("SIM_SWAPPING_AURORA_CROWN_ARCHIVE"),
        price: 1e5,
        quality: 100,
        tiers: [4, 4, 5, 5, 6, 7],
        desc: FL_I18N.L("SIM_SWAPPING_TOP_QUALITY_DATA_WITH_AN"),
      },
      {
        id: "glass",
        shop: "midnight",
        name: FL_I18N.L("SIM_SWAPPING_GLASS_HARBOR_INDEX"),
        price: 35e3,
        quality: 60,
        tiers: [2, 3, 3, 4, 4],
        desc: FL_I18N.L("SIM_SWAPPING_BETTER_QUALITY_DATA_ON_ESTABLISHED"),
      },
      {
        id: "eclipse",
        shop: "midnight",
        name: FL_I18N.L("SIM_SWAPPING_ECLIPSE_SOVEREIGN_DB"),
        price: 1e5,
        quality: 100,
        tiers: [3, 4, 5, 6, 6, 7],
        desc: FL_I18N.L("SIM_SWAPPING_A_PREMIUM_COLLECTION_WITH_BILLIONAIRE"),
      },
      {
        id: "obsidian",
        shop: "phantom",
        name: FL_I18N.L("SIM_SWAPPING_OBSIDIAN_ORCHARD"),
        price: 65e3,
        quality: 80,
        tiers: [3, 4, 4, 5, 5],
        desc: FL_I18N.L("SIM_SWAPPING_HIGH_QUALITY_DATA_ON_WEALTHY"),
      },
      {
        id: "leviathan",
        shop: "phantom",
        name: FL_I18N.L("SIM_SWAPPING_LEVIATHAN_RESERVE_DB"),
        price: 1e5,
        quality: 100,
        tiers: [4, 5, 5, 6, 6, 7],
        desc: FL_I18N.L("SIM_SWAPPING_THE_BEST_DATA_QUALITY_AND"),
      },
    ],
    r = [FL_I18N.L("SIM_SWAPPING_MARCUS"), FL_I18N.L("SIM_SWAPPING_AVERY"), FL_I18N.L("MY_JOB_JORDAN"), FL_I18N.L("BUSINESSES_AND_TAYLOR"), FL_I18N.L("MARKET_HORSES_MORGAN"), FL_I18N.L("SIM_SWAPPING_CASEY"), FL_I18N.L("SIM_SWAPPING_RILEY"), FL_I18N.L("CRIME_AND_CAMERON"), FL_I18N.L("FIGHTER_ALEX"), FL_I18N.L("SIM_SWAPPING_JAMIE")],
    o = [FL_I18N.L("BUSINESSES_AND_REED"), FL_I18N.L("SIM_SWAPPING_HAYES"), FL_I18N.L("HEALTH_AND_BROOKS"), FL_I18N.L("MAFIA_CHEN"), FL_I18N.L("HEALTH_AND_PATEL"), FL_I18N.L("SIM_SWAPPING_RIVERA"), FL_I18N.L("SIM_SWAPPING_BENNETT"), FL_I18N.L("KID_EVENTS_PARK"), FL_I18N.L("CHURCH_SILVA"), FL_I18N.L("MARKET_HORSES_MORGAN")],
    i = () => !isOldEra() && state.birthYear + state.age >= 2013,
    n = () => {
      const e = (state.simSwap ||= { experience: 0, totalStolen: 0, cases: [] });
      return (
        (e.workers ||= []),
        (e.databases ||= []),
        (e.databaseSeq ||= 0),
        e.age !== state.age && ((e.age = state.age), (e.attempts = 0)),
        e
      );
    },
    c = () => {
      window.blSaveLife && window.blSaveLife();
    },
    l = (t) => jCard({ tag: FL_I18N.L("SETUP_AND_CRIME"), iconSrc: e, ...t }),
    d = (e) => e[Math.floor(Math.random() * e.length)],
    u = (e, t) => Math.round(e + Math.random() * (t - e)),
    h = () => n().workers.find((e) => e.id === n().assigned),
    p = (e) => e.age + Math.max(0, state.age - e.metAge),
    m = (e) => `${e.first} ${e.last}`,
    g = (e) =>
      String(e).replace(
        /[&<>"']/g,
        (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[e],
      );
  function y(e, t, a) {
    (sTitle.textContent = e),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = t),
      (sList.innerHTML = a),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  const f = (e, t, a, s) =>
      `<div class="row" data-sim-action="${e}"><img src="${t}" alt=""><div class="t"><b>${a}</b><span>${s}</span></div>${CHEV}</div>`,
    w = (e) =>
      `<div class="row"><div class="t"><span style="white-space:normal;line-height:1.5">${e}</span></div></div>`,
    $ = (e) => e.targets.filter((e) => !e.used).length,
    b = () => n().databases.reduce((e, t) => e + $(t), 0);
  function k() {
    O() &&
      (y(
        FL_I18N.L("SERIAL_KILLER_DARK_WEB"),
        _,
        `<div class="sec">${FL_I18N.L("SIM_SWAPPING_FICTIONAL_DATA_SHOPS")}</div>` +
          w(
            FL_I18N.L("SIM_SWAPPING_BUY_A_CRYPTO_DATABASE_TO"),
          ) +
          a.map((e) => f(e.id, "crime/laptop.png", e.name, e.desc)).join("") +
          `<div class="sec">${FL_I18N.L("SIM_SWAPPING_YOUR_PURCHASES")}</div>` +
          f(
            "owned",
            "act/profile.png",
            FL_I18N.L("SIM_SWAPPING_MY_DATABASES"),
            FL_I18N.L("SIM_SWAPPING_PURCHASED_LISTS_UNUSED_TARGETS", { LENGTH: n().databases.length, B: b() }),
          ),
      ),
      sList.querySelectorAll("[data-sim-action]").forEach(
        (e) =>
          (e.onclick = () => {
            if ("owned" === e.dataset.simAction) return v();
            M(a.find((t) => t.id === e.dataset.simAction));
          }),
      ));
  }
  function M(e) {
    e &&
      O() &&
      (y(
        e.name.toUpperCase(),
        k,
        `<div class="sec">${FL_I18N.L("SIM_SWAPPING_CRYPTO_DATABASES")}</div>` +
          w(FL_I18N.L("SIM_SWAPPING_BANK_BALANCE_ALL_PURCHASES_USE", { USD: usd(state.money) })) +
          s
            .filter((t) => t.shop === e.id)
            .map((e) =>
              f(
                e.id,
                "crime/laptop.png",
                e.name,
                FL_I18N.L("SIM_SWAPPING_QUALITY_TARGETS", { USD: usd(e.price), QUALITY: e.quality, LENGTH: e.tiers.length }),
              ),
            )
            .join(""),
      ),
      sList.querySelectorAll("[data-sim-action]").forEach(
        (e) =>
          (e.onclick = () =>
            (function (e) {
              if (!e || !O()) return;
              const s = a.find((t) => t.id === e.shop);
              let i = !1;
              l({
                title: e.name,
                iconSrc: "crime/laptop.png",
                close: !0,
                lead: `${e.desc}<br><br>Every target can be attempted once. The purchase unlocks the list; it does not guarantee a successful theft.`,
                rows: [
                  [FL_I18N.L("AVATAR_AND_SHOP"), s.name],
                  [FL_I18N.L("SIM_SWAPPING_DATABASE_PRICE"), usd(e.price)],
                  [FL_I18N.L("SIM_SWAPPING_BANK_BALANCE"), usd(state.money)],
                  [FL_I18N.L("SIM_SWAPPING_TARGETS_UNLOCKED"), e.tiers.length],
                  [FL_I18N.L("SIM_SWAPPING_DATA_QUALITY"), `${e.quality}%`],
                  [FL_I18N.L("SIM_SWAPPING_EMPLOYEE_REQUIRED"), FL_I18N.L("WAR_AND_YES")],
                ],
                choices: [
                  [
                    FL_I18N.L("SIM_SWAPPING_BUY_DATABASE", { USD: usd(e.price) }),
                    () => {
                      if (i || !O()) return;
                      if (!Number.isFinite(state.money) || state.money < e.price)
                        return notice(
                          FL_I18N.L("MY_JOB_NOT_ENOUGH_MONEY"),
                          FL_I18N.L("SIM_SWAPPING_YOU_NEED_IN_YOUR_BANK", { USD: usd(e.price), NAME: e.name }),
                          () => M(s),
                          !0,
                        );
                      const a = N();
                      if (!a.length)
                        return notice(
                          FL_I18N.L("SIM_SWAPPING_NO_ACTIVE_CRYPTO"),
                          FL_I18N.L("SIM_SWAPPING_THERE_ARE_NO_ACTIVE_CRYPTOCURRENCIES"),
                          () => M(s),
                          !0,
                        );
                      const l = n(),
                        h = l.databaseSeq + 1,
                        p = {
                          id: h,
                          name: e.name,
                          shop: s.name,
                          quality: e.quality,
                          price: e.price,
                          age: state.age,
                          targets: e.tiers.map((e, s) =>
                            (function (e, a, s, i) {
                              const [n, c, l, h, p] = t[e],
                                m = u(c, l);
                              return {
                                id: `${a}-${s}`,
                                listId: a,
                                name: `${d(r)} ${d(o)}`,
                                kind: n,
                                security: h,
                                base: p,
                                balance: m,
                                coin: { id: i.id },
                                haulMin: 7 === e ? 5e8 : Math.round(0.08 * m),
                                haulMax: 7 === e ? 15e8 : Math.round(0.6 * m),
                              };
                            })(e, h, s, d(a)),
                          ),
                        };
                      (i = !0),
                        (l.databaseSeq = h),
                        (state.money = Math.round(100 * (state.money - e.price)) / 100),
                        l.databases.push(p),
                        say(
                          FL_I18N.L("SIM_SWAPPING_I_BOUGHT_THE_FICTIONAL_DATABASE", { NAME: e.name, NAME_2: s.name, USD: usd(e.price), LENGTH: p.targets.length }),
                        ),
                        renderStats(),
                        c(),
                        S(p);
                    },
                  ],
                  [FL_I18N.L("SIM_SWAPPING_BACK_TO_SHOP"), () => M(s)],
                ],
              });
            })(s.find((t) => t.id === e.dataset.simAction))),
      ));
  }
  function v() {
    if (!O()) return;
    const e = n();
    y(
      FL_I18N.L("SIM_SWAPPING_MY_DATABASES_2"),
      _,
      `<div class="sec">${FL_I18N.L("SIM_SWAPPING_PURCHASED_TARGET_LISTS")}</div>` +
        (e.databases.length
          ? [...e.databases]
              .reverse()
              .map((e) =>
                f(
                  `list-${e.id}`,
                  "crime/laptop.png",
                  g(e.name),
                  FL_I18N.L("SIM_SWAPPING_QUALITY_TARGETS_LEFT_LIST", { QUALITY: e.quality, VALUE: $(e), LENGTH: e.targets.length, ID: e.id }),
                ),
              )
              .join("")
          : w(FL_I18N.L("SIM_SWAPPING_NO_DATABASES_PURCHASED_YET_VISIT"))) +
        f("market", "crime/laptop.png", FL_I18N.L("ARTTHEFT_DARK_WEB"), FL_I18N.L("SIM_SWAPPING_BROWSE_SHOPS_AND_BUY_ANOTHER")),
    ),
      sList.querySelectorAll("[data-sim-action]").forEach(
        (t) =>
          (t.onclick = () => {
            if ("market" === t.dataset.simAction) return k();
            const a = e.databases.find((e) => `list-${e.id}` === t.dataset.simAction);
            a && S(a);
          }),
      );
  }
  function S(t) {
    if (!O() || !n().databases.includes(t)) return;
    const a = h();
    y(
      FL_I18N.L("SIM_SWAPPING_DATABASE_TARGETS"),
      v,
      '<div class="sec">' +
        g(t.name) +
        "</div>" +
        w(
          FL_I18N.L("SIM_SWAPPING_DATA_QUALITY_UNUSED_TARGETS", { QUALITY: t.quality, VALUE: $(t), LENGTH: t.targets.length, VALUE_2: a ? FL_I18N.L("SIM_SWAPPING_EMPLOYEE_SHARE", { G: g(m(a)), CUT: a.cut }) : FL_I18N.L("SIM_SWAPPING_ASSIGN_A_MOBILE_SHOP_EMPLOYEE") }),
        ) +
        t.targets
          .map((t) =>
            f(
              `victim-${t.id}`,
              e,
              g(t.name),
              t.used
                ? FL_I18N.L("SIM_SWAPPING_TARGET_USED", { VALUE: "success" === t.result ? "Success" : "Failed", VALUE_2: t.reward ? ` · You received ${usd(t.reward)}` : "" })
                : FL_I18N.L("SIM_SWAPPING_SECURITY_HAUL", { KIND: t.kind, SECURITY: t.security, USD: usd(t.haulMin), USD_2: usd(t.haulMax) }),
            ),
          )
          .join("") +
        f(
          "crew",
          "occ/job-coworkers.png",
          "Co-Workers",
          a ? FL_I18N.L("SIM_SWAPPING_CHANGE_YOUR_ASSIGNED_EMPLOYEE") : FL_I18N.L("SIM_SWAPPING_RECRUIT_AND_ASSIGN_AN_EMPLOYEE"),
        ),
    ),
      sList.querySelectorAll("[data-sim-action]").forEach(
        (e) =>
          (e.onclick = () => {
            if ("crew" === e.dataset.simAction) return B();
            const a = t.targets.find((t) => `victim-${t.id}` === e.dataset.simAction);
            return a
              ? a.used
                ? notice(
                    FL_I18N.L("SIM_SWAPPING_TARGET_ALREADY_USED"),
                    FL_I18N.L("SIM_SWAPPING_EACH_PURCHASED_TARGET_CAN_BE"),
                    () => S(t),
                    !0,
                  )
                : void (function (e) {
                    if (e.used || !O()) return;
                    const t = I(e);
                    if (!t) return;
                    const a = N().find((t) => t.id === e.coin.id);
                    if (!a)
                      return notice(
                        FL_I18N.L("SIM_SWAPPING_TARGET_UNAVAILABLE"),
                        FL_I18N.L("SIM_SWAPPING_THIS_CRYPTOCURRENCY_IS_NO_LONGER"),
                        () => S(t),
                        !0,
                      );
                    e.coin = a;
                    const s = j((n().grossStolen || 0) + e.haulMax),
                      r = Math.round(1e3 * D(e)) / 10,
                      o = h();
                    l({
                      title: FL_I18N.L("SIM_SWAPPING_SIM_SWAPPING"),
                      close: !0,
                      lead: FL_I18N.L("SIM_SWAPPING_CHOOSE_WHETHER_TO_ATTEMPT_THIS"),
                      rows: [
                        [FL_I18N.L("MAFIA_TARGET"), `${e.name}, ${e.kind}`],
                        [FL_I18N.L("SIM_SWAPPING_ESTIMATED_CRYPTO_HOLDINGS"), usd(e.balance)],
                        [FL_I18N.L("INVEST_CRYPTOCURRENCY"), e.coin.name],
                        [FL_I18N.L("SIM_SWAPPING_DATABASE"), g(t.name)],
                        [FL_I18N.L("SIM_SWAPPING_DATA_QUALITY"), `${t.quality}%`],
                        [FL_I18N.L("SIM_SWAPPING_ACCOUNT_SECURITY"), e.security],
                        [FL_I18N.L("SIM_SWAPPING_SUCCESS_CHANCE"), `${r}%`],
                        [FL_I18N.L("SIM_SWAPPING_POSSIBLE_GROSS_HAUL"), `${usd(e.haulMin)}–${usd(e.haulMax)}`],
                        [FL_I18N.L("SIM_SWAPPING_HELPING_YOU"), o ? FL_I18N.L("SIM_SWAPPING_SHARE", { G: g(m(o)), CUT: o.cut }) : FL_I18N.L("SIM_SWAPPING_ASSIGN_AN_EMPLOYEE_FIRST")],
                        [
                          FL_I18N.L("SIM_SWAPPING_POTENTIAL_GAME_SENTENCE"),
                          FL_I18N.L("SIM_SWAPPING_UP_TO_YEARS", { MIN: state.age < 18 ? Math.min(3, s[1]) : s[1] }),
                        ],
                      ],
                      choices: [
                        o
                          ? [
                              FL_I18N.L("SIM_SWAPPING_ATTEMPT_SIM_SWAP"),
                              () =>
                                (function (e) {
                                  if (e.used || !O()) return;
                                  if (!I(e)) return;
                                  if (!h())
                                    return notice(
                                      FL_I18N.L("SIM_SWAPPING_EMPLOYEE_REQUIRED"),
                                      FL_I18N.L("SIM_SWAPPING_RECRUIT_AND_ASSIGN_A_MOBILE"),
                                      B,
                                      !0,
                                    );
                                  const t = N().find((t) => t.id === e.coin.id);
                                  if (!t)
                                    return notice(
                                      FL_I18N.L("SIM_SWAPPING_TARGET_UNAVAILABLE"),
                                      FL_I18N.L("SIM_SWAPPING_THIS_CRYPTOCURRENCY_IS_NO_LONGER_2"),
                                      _,
                                      !0,
                                    );
                                  e.used = !0;
                                  const a = n(),
                                    s = Math.random() < D(e);
                                  if (
                                    ((e.result = s ? "success" : "failed"),
                                    a.attempts++,
                                    (a.experience = Math.min(50, a.experience + 1)),
                                    mischief(),
                                    s)
                                  ) {
                                    const s = h(),
                                      r = u(e.haulMin, e.haulMax),
                                      o = s ? Math.floor((r * s.cut) / 100) : 0,
                                      i = r - o;
                                    if (
                                      s &&
                                      Math.random() <
                                        (function (e, t) {
                                          const a = e.rel ?? 50,
                                            s = a < 30 ? 0.3 : a < 50 ? 0.15 : a < 75 ? 0.06 : 0.02,
                                            r = t >= 1e5 ? Math.min(0.2, 0.06 * Math.log10(t / 1e5)) : 0;
                                          return Math.min(0.45, (s + r) * (L(e) ? 0.5 : 1));
                                        })(s, r)
                                    )
                                      return (function (e, t, a, s) {
                                        const r = n(),
                                          o = m(e),
                                          i = "f" === e.g ? "she" : "he",
                                          d = "f" === e.g ? "her" : "him",
                                          u = "f" === e.g ? "her" : "his";
                                        (r.workers = r.workers.filter((t) => t !== e)),
                                          r.assigned === e.id && (r.assigned = null);
                                        (r.grossStolen = (r.grossStolen || 0) + t),
                                          (s.reward = 0),
                                          say(
                                            FL_I18N.L("SIM_SWAPPING_MY_SIM_SWAP_PARTNER_RAN", { O: o, USD: usd(t), NAME: a.name, NAME_2: s.name, U: u }),
                                          ),
                                          hackSnd("ComputerAccessFailure"),
                                          c(),
                                          l({
                                            title: "Double-Crossed!",
                                            person: { name: o, look: e.look, g: e.g, age: p(e) },
                                            lead: `${FL_I18N.L("SIM_SWAPPING_THE_SIM_SWAP_ON_WORKED", { NAME: s.name, G: g(o) })}<br><br>${FL_I18N.L("SIM_SWAPPING_DISAPPEARED_WITH_ALL_WORTH_OF", { VALUE: i.charAt(0).toUpperCase() + i.slice(1), USD: usd(t), NAME: a.name, U: u, G: g(e.shop) })}<br><br>${FL_I18N.L("SIM_SWAPPING_YOU_CAN_T_EXACTLY_REPORT", { D: d })}`,
                                            rows: [
                                              [FL_I18N.L("SIM_SWAPPING_STOLEN_BY_YOUR_PARTNER"), usd(t)],
                                              [FL_I18N.L("SIM_SWAPPING_YOU_RECEIVED"), usd(0)],
                                            ],
                                            choices: [[FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"), _]],
                                          });
                                      })(s, r, t, e);
                                    const d = INVEST.receiveCoin(t.id, i, !0);
                                    if (!(d > 0))
                                      return (
                                        (e.result = "failed"),
                                        c(),
                                        notice(
                                          FL_I18N.L("SIM_SWAPPING_EMPTY_WALLET"),
                                          FL_I18N.L("SIM_SWAPPING_THE_TARGET_MOVED_THEIR_COINS"),
                                          null,
                                          !0,
                                        )
                                      );
                                    (e.reward = i),
                                      (a.totalStolen += i),
                                      (a.grossStolen = (a.grossStolen || 0) + r),
                                      ((a.dirty ||= {})[t.id] = (a.dirty[t.id] || 0) + d),
                                      s &&
                                        (s.jobs++,
                                        (s.earned += o),
                                        (s.rel = Math.min(100, s.rel + 2)),
                                        (s.haul = (s.haul || 0) + r));
                                    const y =
                                      s &&
                                      s.haul >= 25e4 &&
                                      Math.random() < Math.min(0.3, 0.04 + 0.08 * Math.log10(s.haul / 25e4));
                                    return (
                                      Math.random() < 0.12 &&
                                        a.cases.push({ age: state.age + u(1, 5), loss: r, name: e.name }),
                                      say(
                                        FL_I18N.L("SIM_SWAPPING_I_STOLE_FROM_IN_A", { VALUE: +d.toPrecision(6), TICK: t.tick, USD: usd(i), NAME: e.name }),
                                      ),
                                      renderStats(),
                                      hackSnd("ComputerAccessSuccess"),
                                      setTimeout(() => crimeSnd("ChaChing"), 900),
                                      c(),
                                      l({
                                        title: FL_I18N.L("SIM_SWAPPING_SUCCESSFUL_SIM_SWAP"),
                                        lead: `${FL_I18N.L("SIM_SWAPPING_YOU_STOLE_WORTH_OF_FROM", { USD: usd(r), NAME: t.name, NAME_2: e.name, VALUE: s ? `<br><br>${FL_I18N.L("SIM_SWAPPING_RECEIVED_A_SHARE_YOUR_SHARE", { G: g(m(s)), CUT: s.cut, USD: usd(o), USD_2: usd(i) })}` : "" })}<br><br>${FL_I18N.L("SIM_SWAPPING_YOUR_COINS_ARE_NOW_IN")}`,
                                        rows: [
                                          [FL_I18N.L("SIM_SWAPPING_CRYPTO_RECEIVED"), `${+d.toPrecision(6)} ${t.tick}`],
                                          [FL_I18N.L("SIM_SWAPPING_YOUR_REWARD"), usd(i)],
                                          [FL_I18N.L("SIM_SWAPPING_ADDED_TO"), FL_I18N.L("SIM_SWAPPING_ASSETS_INVESTMENTS_PORTFOLIO")],
                                        ],
                                        choices: y
                                          ? [
                                              [
                                                FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"),
                                                () =>
                                                  (function (e) {
                                                    const t = n(),
                                                      a = m(e),
                                                      s = "f" === e.g ? "her" : "him",
                                                      r = "f" === e.g ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
                                                    screen.classList.remove("open"),
                                                      (t.workers = t.workers.filter((t) => t !== e)),
                                                      t.assigned === e.id && (t.assigned = null);
                                                    const [o, i] = j(e.haul).map(
                                                        (e) => e - Math.min(5, state.record || 0),
                                                      ),
                                                      d = u(o, i);
                                                    say(
                                                      FL_I18N.L("SIM_SWAPPING_POLICE_ARRESTED_MY_SIM_SWAP", { A: a, USD: usd(e.haul) }),
                                                    ),
                                                      crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")),
                                                      c(),
                                                      l({
                                                        title: FL_I18N.L("SIM_SWAPPING_PARTNER_ARRESTED"),
                                                        person: { name: a, look: e.look, g: e.g, age: p(e) },
                                                        lead: `${FL_I18N.L("SIM_SWAPPING_POLICE_RAIDED_AND_ARRESTED_YOUR", { G: g(e.shop), G_2: g(a) })}<br><br>${FL_I18N.L("SIM_SWAPPING_INVESTIGATORS_TIED_TO_IN_STOLEN", { S: s, USD: usd(e.haul), S_2: s })}`,
                                                        rows: [
                                                          [
                                                            FL_I18N.L("SERIAL_KILLER_CHARGES"),
                                                            FL_I18N.L("SIM_SWAPPING_WIRE_FRAUD_AGGRAVATED_IDENTITY_THEFT"),
                                                          ],
                                                          [FL_I18N.L("SIM_SWAPPING_AMOUNT_STOLEN"), usd(e.haul)],
                                                          [FL_I18N.L("SIM_SWAPPING_FACING"), FL_I18N.L("SIM_SWAPPING_TO_YEARS", { O: o, I: i })],
                                                        ],
                                                        choices: [
                                                          [
                                                            FL_I18N.L("SIM_SWAPPING_WAIT_AND_SEE"),
                                                            () => {
                                                              if (Math.random() < 0.5)
                                                                return (
                                                                  say(
                                                                    FL_I18N.L("SIM_SWAPPING_SNITCHED_ON_ME_TO_GET", { A: a }),
                                                                  ),
                                                                  notice(
                                                                    FL_I18N.L("SIM_SWAPPING_SNITCH"),
                                                                    `${FL_I18N.L("SIM_SWAPPING_TOOK_A_PLEA_DEAL_AND", { G: g(a) })}<br><br>${FL_I18N.L("SIM_SWAPPING_POLICE_ARE_ON_THEIR_WAY")}`,
                                                                    () =>
                                                                      W(
                                                                        Math.max(e.haul, t.grossStolen || 0),
                                                                        FL_I18N.L("SIM_SWAPPING_MY_PARTNER", { A: a }),
                                                                      ),
                                                                    !0,
                                                                  )
                                                                );
                                                              say(
                                                                FL_I18N.L("SIM_SWAPPING_REFUSED_TO_SNITCH_ON_ME", { A: a, D: d }),
                                                              ),
                                                                notice(
                                                                  FL_I18N.L("SIM_SWAPPING_DIDN_T_SNITCH"),
                                                                  `${FL_I18N.L("SIM_SWAPPING_KEPT_QUIET_AND_REFUSED_TO", { G: g(a) })}<br><br>${FL_I18N.L("SIM_SWAPPING_WAS_SENTENCED_TO_YEARS_IN", { R: r, D: d })}`,
                                                                  null,
                                                                  !0,
                                                                );
                                                            },
                                                          ],
                                                        ],
                                                      });
                                                  })(s),
                                              ],
                                            ]
                                          : [
                                              [FL_I18N.L("SIM_SWAPPING_VIEW_MY_CRYPTO"), () => INVEST.open()],
                                              [FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"), _],
                                            ],
                                      })
                                    );
                                  }
                                  const r = Math.min(
                                      0.35,
                                      0.08 + 0.15 * (1 - e.base) + Math.min(0.1, 0.02 * (state.record || 0)),
                                    ),
                                    o = Math.random() < r;
                                  if (
                                    (say(
                                      FL_I18N.L("SIM_SWAPPING_MY_SIM_SWAPPING_ATTEMPT_AGAINST", { NAME: e.name }),
                                    ),
                                    c(),
                                    o)
                                  )
                                    return W(a.grossStolen || 0, e.name);
                                  l({
                                    title: FL_I18N.L("SIM_SWAPPING_ACCESS_DENIED"),
                                    lead: FL_I18N.L("SIM_SWAPPING_S_ACCOUNT_SECURITY_BLOCKED_THE", { NAME: e.name }),
                                    choices: [[FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"), () => {}]],
                                  });
                                })(e),
                            ]
                          : [FL_I18N.L("SIM_SWAPPING_ASSIGN_AN_EMPLOYEE"), B],
                        [FL_I18N.L("SIM_SWAPPING_BACK_TO_TARGET_LIST"), () => S(t)],
                        [FL_I18N.L("CRIME_AND_BACK_OUT"), _],
                      ],
                    });
                  })(a)
              : void 0;
          }),
      );
  }
  function I(e) {
    const t = n().databases.find((t) => t.id === e.listId);
    return t && t.targets.includes(e)
      ? t
      : (notice(
          FL_I18N.L("SIM_SWAPPING_DATABASE_REQUIRED"),
          FL_I18N.L("SIM_SWAPPING_BUY_A_DATABASE_IN_DARK"),
          k,
          !0,
        ),
        null);
  }
  function A(e, t, a) {
    return `<div class="row" data-sim-person="${t}"><i class="face" data-sim-face="${t}"></i><div class="t"><b>${g(m(e))}</b><span>${a}</span>${sBar(FL_I18N.L("WAR_AND_RELATIONSHIP"), e.rel)}</div>${CHEV}</div>`;
  }
  function C(e, t) {
    e.forEach((e, a) => {
      const s = sList.querySelector(`[data-sim-face="${a}"]`);
      s && s.replaceWith(((e, t = "face") => npcFace(e.look, e.g, p(e), e.rel < 35 ? "sad" : "happy", t))(e));
      const r = sList.querySelector(`[data-sim-person="${a}"]`);
      r && (r.onclick = () => t(e));
    });
  }
  function T() {
    const e = Math.random() < 0.5 ? "m" : "f",
      t = u(20, 48);
    return {
      id: `${state.age}-${Math.random().toString(36).slice(2)}`,
      first: d(r),
      last: d(o),
      g: e,
      age: t,
      metAge: state.age,
      look: randomLook(e, t),
      role: FL_I18N.L("SIM_SWAPPING_MOBILE_SHOP_WORKER"),
      shop: d([FL_I18N.L("SIM_SWAPPING_SIGNAL_STREET_MOBILE"), FL_I18N.L("SIM_SWAPPING_POCKET_PLANET"), FL_I18N.L("SIM_SWAPPING_CITYLINK_PHONES")]),
      rel: u(35, 65),
      skill: u(35, 85),
      cut: u(15, 30),
      jobs: 0,
      earned: 0,
    };
  }
  function E() {
    if (!O()) return;
    const e = n();
    (e.applicants && e.shopAge === state.age) ||
      ((e.applicants = Array.from({ length: 3 }, T)), (e.shopAge = state.age), c()),
      y(
        FL_I18N.L("SIM_SWAPPING_MOBILE_SHOP"),
        _,
        `<div class="sec">${FL_I18N.L("SIM_SWAPPING_MEET_THE_STAFF")}</div>` +
          w(FL_I18N.L("SIM_SWAPPING_RECRUIT_A_WORKER_FOR_YOUR")) +
          (e.applicants.length
            ? e.applicants.map((e, t) => A(e, t, FL_I18N.L("SIM_SWAPPING_SHARE", { G: g(e.shop), CUT: e.cut }))).join("")
            : `<div class="sec">${FL_I18N.L("SIM_SWAPPING_YOU_HAVE_MET_EVERYONE_HERE")}</div>`),
      ),
      C(e.applicants, (t) =>
        l({
          title: FL_I18N.L("SIM_SWAPPING_MOBILE_SHOP_WORKER"),
          close: !0,
          person: { name: m(t), look: t.look, g: t.g, age: p(t) },
          lead: FL_I18N.L("SIM_SWAPPING_WORKS_AT_AND_IS_WILLING", { G: g(t.first), G_2: g(t.shop) }),
          rows: [
            [FL_I18N.L("MUSICIAN_ROLE"), t.role],
            [FL_I18N.L("SIM_SWAPPING_REWARD_SHARE"), FL_I18N.L("SIM_SWAPPING_OF_SUCCESSFUL_THEFTS", { CUT: t.cut })],
            [FL_I18N.L("CARTEL_YOUR_SHARE"), 100 - t.cut + "%"],
          ],
          bars: [
            [FL_I18N.L("SPIRITS_AND_SKILL"), t.skill],
            [FL_I18N.L("WAR_AND_RELATIONSHIP"), t.rel],
          ],
          choices: [
            [
              FL_I18N.L("SIM_SWAPPING_RECRUIT_WORKER"),
              () => {
                if (O() && e.applicants.includes(t)) {
                  if (e.workers.length >= 3)
                    return notice(
                      FL_I18N.L("SIM_SWAPPING_CREW_FULL"),
                      FL_I18N.L("SIM_SWAPPING_YOU_CAN_HAVE_UP_TO"),
                      E,
                      !0,
                    );
                  e.applicants.splice(e.applicants.indexOf(t), 1),
                    e.workers.push(t),
                    (e.assigned = t.id),
                    say(
                      FL_I18N.L("SIM_SWAPPING_I_RECRUITED_A_MOBILE_SHOP", { M: m(t), SHOP: t.shop, CUT: t.cut }),
                    ),
                    c(),
                    B();
                }
              },
            ],
            [FL_I18N.L("SIM_SWAPPING_BACK_TO_THE_SHOP"), E],
          ],
        }),
      );
  }
  function x() {
    const t = n();
    return (
      `<div class="sec">${FL_I18N.L("SIM_SWAPPING_SIM_SWAP_CREW")}</div>` +
      (t.workers.length
        ? t.workers
            .map((e, a) =>
              A(e, a, FL_I18N.L("SIM_SWAPPING_SHARE_2", { G: g(e.role), VALUE: e.id === t.assigned ? FL_I18N.L("SIM_SWAPPING_ASSIGNED") : FL_I18N.L("SIM_SWAPPING_ON_STANDBY"), CUT: e.cut })),
            )
            .join("")
        : w(FL_I18N.L("SIM_SWAPPING_NO_WORKERS_YET_VISIT_A"))) +
      f("shop", e, FL_I18N.L("SIM_SWAPPING_VISIT_A_MOBILE_SHOP"), FL_I18N.L("SIM_SWAPPING_MEET_WORKERS_AND_RECRUIT_FOR"))
    );
  }
  function q() {
    C(n().workers, (e) => R(e)), (sList.querySelector('[data-sim-action="shop"]').onclick = E);
  }
  function B() {
    if (O()) {
      if (state.job && Array.isArray(state.job.coworkers)) return openCoworkers(), void (sBack.onclick = _);
      y("CO-WORKERS", _, x()), q();
    }
  }
  const L = (e) => (state.friends || []).some((t) => t.first === e.first && t.last === e.last);
  function R(t) {
    if (!n().workers.includes(t)) return B();
    const a = "f" === t.g ? "her" : "him",
      s = L(t),
      r = [
        ...(s ? [] : [["befriend", FL_I18N.L("WAR_AND_BEFRIEND"), FL_I18N.L("SIM_SWAPPING_ASK_TO_BE_YOUR_FRIEND", { A: a })]]),
        ["compliment", FL_I18N.L("COWORKER_EVENTS_COMPLIMENT"), FL_I18N.L("SIM_SWAPPING_PAY_A_COMPLIMENT", { A: a })],
        ["talk", FL_I18N.L("WAR_AND_CONVERSATION"), FL_I18N.L("SIM_SWAPPING_HAVE_A_CONVERSATION_WITH", { A: a })],
        ["deal", FL_I18N.L("WAR_AND_DEAL"), FL_I18N.L("SIM_SWAPPING_SELL_SOMETHING_TO", { A: a })],
        ["flirt", FL_I18N.L("DEATH_AND_FLIRT"), FL_I18N.L("SIM_SWAPPING_FLIRT_WITH", { A: a })],
        ["gift", FL_I18N.L("WAR_AND_GIFT"), FL_I18N.L("SIM_SWAPPING_GIVE_A_GIFT", { A: a })],
        ["insult", FL_I18N.L("WAR_AND_INSULT"), FL_I18N.L("SIM_SWAPPING_INSULT", { A: a })],
      ];
    y(
      "CO-WORKER",
      B,
      A(t, 0, `${g(t.role)} · ${g(t.shop)}${s ? " · Friend" : ""}`) +
        `<div class="sec">${FL_I18N.L("SIM_SWAPPING_CREW_ASSIGNMENT")}</div>` +
        f(
          "assign",
          e,
          t.id === n().assigned ? FL_I18N.L("SIM_SWAPPING_ASSIGNED_TO_SIM_SWAPS") : FL_I18N.L("SIM_SWAPPING_ASSIGN_TO_SIM_SWAPS"),
          t.id === n().assigned
            ? FL_I18N.L("SIM_SWAPPING_TAP_TO_PLACE_THIS_EMPLOYEE")
            : FL_I18N.L("SIM_SWAPPING_RECEIVES_OF_EACH_SUCCESSFUL_REWARD", { CUT: t.cut }),
        ) +
        `<div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
        r.map(([e, t, a]) => f(e, `school/ui-${e}.png`, t, a)).join("") +
        f("profile", "act/profile.png", FL_I18N.L("WAR_AND_PROFILE"), FL_I18N.L("SIM_SWAPPING_VIEW_SKILL_REWARD_SHARE_AND")) +
        f("dismiss", "occ/job-coworkers.png", FL_I18N.L("SIM_SWAPPING_END_PARTNERSHIP"), FL_I18N.L("SIM_SWAPPING_REMOVE_THIS_WORKER_FROM_YOUR")),
    ),
      C([t], () => P(t));
    const o = (e, t) => {
      screen.classList.remove("open"), renderStats(), c(), notice(e, t, null, !0);
    };
    sList.querySelectorAll("[data-sim-action]").forEach(
      (e) =>
        (e.onclick = () => {
          const a = e.dataset.simAction,
            s = m(t),
            r = "f" === t.g ? "she" : "he";
          if ("profile" === a) return P(t);
          if ("assign" === a) return (n().assigned = t.id === n().assigned ? null : t.id), c(), R(t);
          if (["compliment", "talk", "deal", "gift", "insult"].includes(a))
            return parentAction(t, a, () => R(t), { role: "Co-Worker", name: s, g: t.g, age: p(t) }), c();
          if ("befriend" === a) {
            return !(window.SYNDROME && SYNDROME.shun()) && t.rel >= 40 && Math.random() < 0.5 + t.rel / 200
              ? ((t.rel = Math.min(100, t.rel + 10)),
                addFriend({ first: t.first, last: t.last, g: t.g, look: t.look, age: p(t) }, t.rel),
                say(FL_I18N.L("SIM_SWAPPING_MY_CO_WORKER_AGREED_TO", { S: s })),
                o(FL_I18N.L("WAR_AND_NEW_FRIEND"), FL_I18N.L("SIM_SWAPPING_YOU_ARE_NOW_FRIENDS_WITH", { G: g(s) })))
              : ((t.rel = Math.max(0, t.rel - 5)),
                say(FL_I18N.L("SIM_SWAPPING_MY_CO_WORKER_DIDN_T", { S: s })),
                o(FL_I18N.L("LIFE_EVENTS_REJECTED"), FL_I18N.L("SIM_SWAPPING_DOESN_T_WANT_TO_BE", { G: g(s) })));
          }
          if ("flirt" === a) {
            const e = t.rel >= 35 && Math.random() < 0.55;
            return (
              (t.rel = Math.max(0, Math.min(100, t.rel + (e ? u(5, 10) : -u(3, 8))))),
              say(
                e
                  ? FL_I18N.L("SIM_SWAPPING_I_FLIRTED_WITH_MY_CO", { S: s, VALUE: "she" === r ? "She" : "He" })
                  : FL_I18N.L("SIM_SWAPPING_I_FLIRTED_WITH_MY_CO_2", { S: s }),
              ),
              o(
                e ? FL_I18N.L("CRIME_AND_SMOOTH") : FL_I18N.L("WAR_AND_AWKWARD"),
                e
                  ? FL_I18N.L("SIM_SWAPPING_YOU_FLIRTED_WITH_AND_FLIRTED", { G: g(s), R: r })
                  : FL_I18N.L("SIM_SWAPPING_YOU_TRIED_TO_FLIRT_WITH", { G: g(s), R: r }),
              )
            );
          }
          return "dismiss" === a
            ? l({
                title: FL_I18N.L("SIM_SWAPPING_END_PARTNERSHIP"),
                close: !0,
                lead: FL_I18N.L("SIM_SWAPPING_END_YOUR_PARTNERSHIP_WITH", { G: g(m(t)) }),
                choices: [
                  [
                    FL_I18N.L("SIM_SWAPPING_END_PARTNERSHIP_2"),
                    () => {
                      const e = n();
                      (e.workers = e.workers.filter((e) => e !== t)),
                        e.assigned === t.id && (e.assigned = null),
                        say(FL_I18N.L("SIM_SWAPPING_I_ENDED_MY_SIM_SWAP", { M: m(t) })),
                        c(),
                        B();
                    },
                  ],
                  [FL_I18N.L("SIM_SWAPPING_KEEP_WORKING_TOGETHER"), () => R(t)],
                ],
              })
            : void 0;
        }),
    );
  }
  function P(e) {
    l({
      title: FL_I18N.L("WAR_AND_PROFILE"),
      close: () => R(e),
      person: { name: m(e), look: e.look, g: e.g, age: p(e) },
      rows: [
        [FL_I18N.L("WAR_AND_NAME"), g(m(e))],
        [FL_I18N.L("GAME_HTML_AGE"), p(e)],
        [FL_I18N.L("GAME_HTML_JOB"), e.role],
        [FL_I18N.L("JOBS_AND_EMPLOYER"), g(e.shop)],
        [FL_I18N.L("JOBS_AND_ASSIGNMENT"), e.id === n().assigned ? FL_I18N.L("SIM_SWAPPING_HELPING_WITH_SIM_SWAPS") : FL_I18N.L("SIM_SWAPPING_ON_STANDBY")],
        [FL_I18N.L("SIM_SWAPPING_REWARD_SHARE"), `${e.cut}%`],
        [FL_I18N.L("SIM_SWAPPING_SUCCESSFUL_JOBS"), e.jobs],
        [FL_I18N.L("SIM_SWAPPING_CRYPTO_EARNINGS_AT_RECEIPT"), usd(e.earned)],
      ],
      bars: [
        [FL_I18N.L("SPIRITS_AND_SKILL"), e.skill],
        [FL_I18N.L("WAR_AND_RELATIONSHIP"), e.rel],
      ],
      choices: [[FL_I18N.L("SIM_SWAPPING_BACK_TO_CO_WORKER"), () => R(e)]],
    });
  }
  function j(e) {
    const t =
        e <= 0 || e < 15e3
          ? [1, 3]
          : e < 95e3
            ? [2, 5]
            : e < 55e4
              ? [3, 8]
              : e < 35e5
                ? [5, 12]
                : e < 25e6
                  ? [8, 17]
                  : e < 25e7
                    ? [12, 25]
                    : e < 55e7
                      ? [15, 30]
                      : [20, 40],
      a = (e > 0 ? 2 : 0) + Math.min(5, state.record || 0);
    return t.map((e) => e + a);
  }
  const Y = (e) =>
    e > 0 ? FL_I18N.L("SIM_SWAPPING_SIM_SWAP_WIRE_FRAUD_AND") : FL_I18N.L("SIM_SWAPPING_ATTEMPTED_SIM_SWAP_WIRE_FRAUD");
  function D(e) {
    const t = n(),
      a = Math.max(0, Math.min(100, state.stats.Smarts || 0)),
      s = h(),
      r = s ? 0.15 + s.skill / 250 + s.rel / 500 : 0,
      o = 0.7 + a / 200 + Math.min(0.45, 0.015 * t.experience) + r,
      i = (n().databases.find((t) => t.id === e.listId) || {}).quality || 0;
    return Math.max(
      0.15,
      Math.min(
        0.92,
        (e.base * o * (0.65 + i / 200) * (state.age < 18 ? 0.75 : 1)) /
          (1 + 0.04 * Math.min(10, state.record || 0)),
      ),
    );
  }
  function N() {
    return window.INVEST
      ? INVEST.list("crypto")
          .map((e) => INVEST.coinInfo(e.id))
          .filter((e) => e.live && Number.isFinite(e.price) && e.price > 0)
      : [];
  }
  function O() {
    return (
      !state.dead &&
      !state.prison &&
      (state.age < 16
        ? (notice(FL_I18N.L("SIM_SWAPPING_SIM_SWAPPING"), FL_I18N.L("SIM_SWAPPING_YOU_MUST_BE_AT_LEAST"), null, !0), !1)
        : !!i() ||
          (notice(
            FL_I18N.L("SIM_SWAPPING_SIM_SWAPPING"),
            FL_I18N.L("SIM_SWAPPING_THIS_ACTIVITY_BECOMES_AVAILABLE_IN"),
            null,
            !0,
          ),
          !1))
    );
  }
  function W(e, t, a, s = 0) {
    if (state.dead || state.prison) return;
    screen.classList.remove("open");
    const r = j(e).map((e, t) => e + (t ? s : Math.ceil(s / 2)));
    (state.record = (state.record || 0) + 1),
      say(
        FL_I18N.L("SIM_SWAPPING_INVESTIGATORS_LINKED_ME_TO_A", { T: t, USD: usd(e) }),
      );
    const o = (t, a) => {
      arrest(t, a),
        (function (e) {
          const t = state.art;
          if (!t || e < 1e5) return;
          const a = Math.max(1, Math.min(95, Math.round(18 * (Math.log10(e) - 5) + 5)));
          if ((t.fame || 0) >= a && t.fameOn) return;
          const s =
            e >= 1e9
              ? FL_I18N.L("SIM_SWAPPING_THE_BILLION_DOLLAR_SIM_SWAPPER")
              : e >= 1e8
                ? FL_I18N.L("SIM_SWAPPING_THE_CRYPTO_PHANTOM")
                : e >= 1e7
                  ? FL_I18N.L("SIM_SWAPPING_THE_SIM_SWAP_KING")
                  : e >= 1e6
                    ? FL_I18N.L("SIM_SWAPPING_THE_MILLION_DOLLAR_HACKER")
                    : FL_I18N.L("SIM_SWAPPING_THE_PHONE_THIEF");
          (t.fameOn = !0),
            (t.fame = Math.max(t.fame || 0, a)),
            (n().nick = s),
            renderStats(),
            say(FL_I18N.L("SIM_SWAPPING_MY_SIM_SWAPPING_CASE_MADE", { S: s }));
          const r = () => {
            if (!state.dead)
              return overlayOpen()
                ? setTimeout(r, 450)
                : void l({
                    tag: FL_I18N.L("CRIME_AND_BREAKING_NEWS"),
                    title: s,
                    lead: `${FL_I18N.L("SIM_SWAPPING_YOUR_ARREST_FOR_STEALING_IN", { USD: usd(e) })}<br><br>${FL_I18N.L("SIM_SWAPPING_THE_MEDIA_IS_CALLING_YOU", { S: s })}`,
                    bars: [[FL_I18N.L("SETUP_AND_FAME"), t.fame, "#e8b500"]],
                    ok: () => {},
                  });
          };
          setTimeout(r, 1500);
        })(e),
        c();
    };
    a = a || Y(e);
    const i = Math.max(0, Math.floor(state.money || 0));
    i &&
      ((state.money = 0),
      renderStats(),
      say(FL_I18N.L("SIM_SWAPPING_INVESTIGATORS_FROZE_MY_BANK_ACCOUNT", { USD: usd(i) })));
    const d = n(),
      u = N().filter((e) => e.held > 0),
      h = u.length < 2 ? 0.92 : Math.max(0.35, 0.8 - 0.08 * (u.length - 2)),
      p = [],
      m = [];
    u.forEach((e) => {
      return (Math.random() < h * 0.85 ** ((t = e.id), Math.min(5, (d.hops || {})[t] || 0)) ? p : m).push(e);
      var t;
    });
    const g = p.reduce((e, t) => e + V(t.id), 0);
    if (
      (p.length &&
        say(FL_I18N.L("SIM_SWAPPING_INVESTIGATORS_GOT_INTO_MY_CRYPTO", { USD: usd(g), F: F(p.map((e) => e.name)) })),
      !i && !u.length)
    )
      return o(a, r);
    const y = [
        [FL_I18N.L("SIM_SWAPPING_BANK_ACCOUNT"), i ? FL_I18N.L("SIM_SWAPPING_SEIZED", { USD: usd(i) }) : FL_I18N.L("SIM_SWAPPING_EMPTY")],
        ...(u.length
          ? [
              [
                FL_I18N.L("SIM_SWAPPING_CRYPTO_SEIZED"),
                p.length ? `${usd(g)} (${p.map((e) => e.tick || e.name).join(", ")})` : FL_I18N.L("JOBS_NONE"),
              ],
            ]
          : []),
      ],
      f = i
        ? FL_I18N.L("SIM_SWAPPING_FEDERAL_AGENTS_FROZE_YOUR_BANK")
        : FL_I18N.L("SIM_SWAPPING_FEDERAL_AGENTS_FROZE_YOUR_BANK_2");
    if (!m.length)
      return l({
        title: FL_I18N.L("SIM_SWAPPING_ASSETS_SEIZED"),
        rows: y,
        lead: `${f}${p.length ? `<br><br>${FL_I18N.L("SIM_SWAPPING_YOUR_CRYPTO_WAS_ALL_IN", { VALUE: p.length > 1 ? "s" : "", L: p.length > 1 ? FL_I18N.L("SIM_SWAPPING_ALL_OF_THEM") : "it" })}` : ""}`,
        choices: [[FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"), () => o(a, r)]],
      });
    const w = m.reduce((e, t) => e + t.held, 0),
      $ = r.map((e) => Math.max(1, Math.round(0.55 * e))),
      b = [r[0] + 3, Math.round(1.4 * r[1]) + 4];
    l({
      title: FL_I18N.L("SIM_SWAPPING_PLEA_DEAL"),
      rows: [
        ...y,
        [FL_I18N.L("SIM_SWAPPING_STILL_HIDDEN"), F(m.map((e) => e.name))],
        [FL_I18N.L("SIM_SWAPPING_IF_YOU_GIVE_IT_UP"), FL_I18N.L("SIM_SWAPPING_TO_YEARS_2", { VALUE: $[0], VALUE_2: $[1] })],
        [FL_I18N.L("SIM_SWAPPING_IF_YOU_REFUSE"), FL_I18N.L("SIM_SWAPPING_TO_YEARS_3", { B: b[0], B_2: b[1] })],
      ],
      lead: `${f}<br><br>${FL_I18N.L("SIM_SWAPPING_BECAUSE_YOUR_CRYPTO_WAS_SPLIT", { USD: usd(w) })}<br><br>${FL_I18N.L("SIM_SWAPPING_THEY_ARE_OFFERING_YOU_A")}`,
      choices: [
        [
          FL_I18N.L("SIM_SWAPPING_GIVE_IT_ALL_UP"),
          () => {
            const e = m.reduce((e, t) => e + V(t.id), 0);
            say(FL_I18N.L("SIM_SWAPPING_I_TOOK_A_DEAL_AND", { USD: usd(e) })),
              o(a, $);
          },
        ],
        [
          FL_I18N.L("SIM_SWAPPING_REFUSE_THE_DEAL"),
          () => {
            say(
              FL_I18N.L("SIM_SWAPPING_I_REFUSED_TO_HAND_OVER"),
            ),
              o(FL_I18N.L("SIM_SWAPPING_AND_CONCEALMENT_OF_CRIMINAL_PROCEEDS", { A: a }), b);
          },
          "dark",
        ],
      ],
    });
  }
  function V(e) {
    const t = INVEST.state(),
      a = INVEST.coinInfo(e).held;
    t.hold
      .filter((t) => t.id === e && !t.adv && !t.bond)
      .forEach((e) => {
        (t.realized -= e.cost),
          (t.cryptoReal = (t.cryptoReal || 0) - e.cost),
          t.hold.splice(t.hold.indexOf(e), 1);
      });
    const s = state.simSwap;
    return s && s.dirty && (delete s.dirty[e], s.hops && delete s.hops[e]), Math.round(a);
  }
  const F = (e) => (e.length < 2 ? e.join("") : FL_I18N.L("SIM_SWAPPING_AND", { JOIN: e.slice(0, -1).join(", "), E: e[e.length - 1] }));
  function H(e) {
    const t = n(),
      a = [
        ...(e.reported ? [] : [FL_I18N.L("SIM_SWAPPING_TAX_FRAUD")]),
        FL_I18N.L("SIM_SWAPPING_SIM_SWAPPING_2"),
        FL_I18N.L("MAIL_REPLY_WIRE_FRAUD"),
        FL_I18N.L("SIM_SWAPPING_AGGRAVATED_IDENTITY_THEFT"),
        ...(t.workers.length || (t.grossStolen || 0) > (t.totalStolen || 0) ? ["bribery"] : []),
        FL_I18N.L("SPECIAL_CRIME_MONEY_LAUNDERING"),
      ];
    return { crime: F(a), add: (e.reported ? 0 : 3) + (a.includes("bribery") ? 2 : 0) + 2 };
  }
  function z(e) {
    const t = n(),
      a = Math.max(e.loss, t.grossStolen || 0),
      { crime: s, add: r } = H(e);
    say(
      FL_I18N.L("SIM_SWAPPING_FEDERAL_INVESTIGATORS_TRACED_THE_I", { USD: usd(e.loss) }),
    ),
      W(a, FL_I18N.L("SIM_SWAPPING_THE_MONEY_I_CASHED_OUT"), s, r);
  }
  const U = (e) =>
    !!e &&
    ((state.emails || [])[0]?.addr === e ||
      Object.values(state.social || {}).some(
        (t) => t && !t.bought && !t.stolen && !t.stranger && t.email === e,
      ));
  function G(e) {
    const t = state.social[e.k],
      a = !!t,
      s = a && U(t.email);
    return Math.min(
      0.95,
      (0.35 + 0.15 * Math.max(0, Math.log10(e.loss / 1e4))) *
        0.62 ** e.hops *
        (a ? (s ? 1.25 : 0.4) : 0.55) *
        (e.celeb ? 1.3 : 1),
    );
  }
  function K(e) {
    const t = n(),
      a = state.social[e.k],
      s = a && a.email,
      r = U(s),
      { crime: o, add: i } = (function (e) {
        const t = [
          FL_I18N.L("MAIL_REPLY_WIRE_FRAUD"),
          FL_I18N.L("SIM_SWAPPING_CRYPTO_FRAUD"),
          FL_I18N.L("SIM_SWAPPING_TAX_FRAUD"),
          FL_I18N.L("SIM_SWAPPING_BUYING_STOLEN_ACCOUNTS"),
          ...(e.hops ? [FL_I18N.L("SPECIAL_CRIME_MONEY_LAUNDERING")] : []),
        ];
        return { crime: F(t), add: 3 + (e.celeb ? 2 : 0) + (e.hops ? 1 : 0) };
      })(e);
    a && (delete state.social[e.k], (state.myListings = (state.myListings || []).filter((t) => t.k !== e.k))),
      (t.acctTraces = (t.acctTraces || []).filter((t) => t !== e && t.k !== e.k)),
      crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")),
      c(),
      say(
        FL_I18N.L("SIM_SWAPPING_INVESTIGATORS_FOLLOWED_THE_STOLEN_CRYPTO", { N: e.n, H: e.h, VALUE: s ? `to ${s}` : FL_I18N.L("SIM_SWAPPING_BACK_TO_ME") }),
      );
    const d = state.age - e.at;
    l({
      title: FL_I18N.L("SIM_SWAPPING_CRYPTO_TRAIL_TRACED"),
      lead:
        `${FL_I18N.L("SIM_SWAPPING_FEDERAL_INVESTIGATORS_FOLLOWED_THE_IN", { USD: usd(e.loss), L: e.hops ? FL_I18N.L("SIM_SWAPPING_THROUGH_SWAP", { HOPS: e.hops, VALUE: e.hops > 1 ? "s" : "" }) : "", N: e.n, G: g(e.h), L_2: d <= 0 ? FL_I18N.L("WAR_AND_THIS_YEAR") : 1 === d ? FL_I18N.L("SIM_SWAPPING_LAST_YEAR") : FL_I18N.L("SIM_SWAPPING_YEARS_AGO", { D: d }) })}<br><br>` +
        (a
          ? FL_I18N.L("SIM_SWAPPING_THE_ACCOUNT_WAS_REGISTERED_TO", { G: g(s), VALUE: r ? FL_I18N.L("SIM_SWAPPING_THE_SAME_EMAIL_AS_YOUR") : FL_I18N.L("SIM_SWAPPING_IT_TOOK_THEM_A_WHILE") })
          : FL_I18N.L("SIM_SWAPPING_YOU_GOT_RID_OF_THE")) +
        (a ? `<br><br>${FL_I18N.L("SIM_SWAPPING_HAS_HANDED_OVER_TO_INVESTIGATORS", { N: e.n, G: g(e.h) })}` : ""),
      rows: [
        [FL_I18N.L("SIM_SWAPPING_AMOUNT_TRACED"), usd(e.loss)],
        [FL_I18N.L("MONEY_AND_ACCOUNT_3"), `@${g(e.h)}`],
        [FL_I18N.L("SERIAL_KILLER_CHARGES"), o.charAt(0).toUpperCase() + o.slice(1)],
      ],
      choices: [
        [FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"), () => W(Math.max(e.loss, t.grossStolen || 0), FL_I18N.L("SIM_SWAPPING_THE_ACCOUNT", { N: e.n, H: e.h }), o, i)],
      ],
    });
  }
  function J() {
    if (O())
      return b()
        ? void v()
        : l({
            title: FL_I18N.L("SIM_SWAPPING_DATABASE_REQUIRED_2"),
            close: !0,
            lead: FL_I18N.L("SIM_SWAPPING_BUY_A_CRYPTO_DATABASE_IN"),
            choices: [
              [FL_I18N.L("SIM_SWAPPING_BROWSE_DARK_WEB"), k],
              ["Co-Workers", B],
              [FL_I18N.L("WAR_AND_BACK"), _],
            ],
          });
  }
  function _() {
    if (!O()) return;
    const t = n();
    h();
    y(
      FL_I18N.L("SIM_SWAPPING_SIM_SWAPPING_3"),
      openCrime,
      `<div class="sec">${FL_I18N.L("SIM_SWAPPING_SIM_SWAPPING")}</div>` +
        f("target", e, FL_I18N.L("SIM_SWAPPING_START_SIM_SWAP"), FL_I18N.L("SIM_SWAPPING_UNLOCKED_TARGETS", { B: b() })) +
        f("darkweb", "crime/laptop.png", FL_I18N.L("ARTTHEFT_DARK_WEB"), FL_I18N.L("SIM_SWAPPING_BUY_CRYPTO_DATABASES_FROM_FICTIONAL")) +
        f(
          "crew",
          "occ/job-coworkers.png",
          "Co-Workers",
          FL_I18N.L("SIM_SWAPPING_MOBILE_SHOP_WORKER_IN_YOUR", { LENGTH: t.workers.length, VALUE: 1 === t.workers.length ? "" : "s" }),
        ) +
        f("shop", e, FL_I18N.L("SIM_SWAPPING_VISIT_A_MOBILE_SHOP"), FL_I18N.L("SIM_SWAPPING_RECRUIT_A_WORKER_TO_HELP")) +
        `<div class="sec">${FL_I18N.L("SIM_SWAPPING_YOUR_CRYPTO")}</div>` +
        f("crypto", "emoji/1f4b0.png", FL_I18N.L("SIM_SWAPPING_CRYPTO_PORTFOLIO"), FL_I18N.L("SIM_SWAPPING_VIEW_THE_COINS_YOU_HAVE")),
    );
    const a = { target: J, darkweb: k, crew: B, shop: E, crypto: () => INVEST.open() };
    sList.querySelectorAll("[data-sim-action]").forEach((e) => (e.onclick = a[e.dataset.simAction]));
  }
  (window.SIMSWAP = {
    taxed: function (e) {
      const t = state.simSwap,
        a = t && t.lastCash;
      if (!a || a.id !== e || a.at !== state.age || a.reported) return !1;
      if (
        ((a.reported = !0),
        state.dead || state.prison || Math.random() >= 0.85 * 0.8 ** Math.min(5, a.hops || 0))
      )
        return !1;
      t.traces && (t.traces = t.traces.filter((e) => e !== a));
      const s = N().find((t) => t.id === e),
        r = s ? s.name : "cryptocurrency";
      return (
        say(FL_I18N.L("SIM_SWAPPING_THE_TAX_OFFICE_TRACED_THE", { R: r })),
        notice(
          FL_I18N.L("SIM_SWAPPING_FLAGGED_BY_THE_TAX_OFFICE"),
          `${FL_I18N.L("SIM_SWAPPING_THE_YOU_REPORTED_ON_YOUR", { R: r })}<br><br>${FL_I18N.L("SIM_SWAPPING_INVESTIGATORS_LINKED_YOU_TO_THE")}`,
          () => z(a),
          !0,
        ),
        !0
      );
    },
    cashed: function (e, t, a) {
      const s = state.simSwap;
      if (!(s && s.dirty && s.dirty[e] > 0 && t > 0)) return;
      const r = Math.min(5, (s.hops || {})[e] || 0),
        o = Math.min(t, s.dirty[e]);
      (s.dirty[e] -= o), s.dirty[e] <= 1e-12 && (delete s.dirty[e], s.hops && delete s.hops[e]);
      const i = Math.round((a * o) / t);
      if (i < 1) return;
      const n = { id: e, loss: i, at: state.age, reported: !1, hops: r };
      (s.lastCash = n),
        Math.random() < Math.min(0.92, 0.3 + 0.15 * Math.max(0, Math.log10(i / 1e4))) * 0.62 ** r &&
          ((n.age = state.age + u(1, i >= 1e7 ? 2 : i >= 1e6 ? 3 : 5) + r), (s.traces ||= []).push(n)),
        c();
    },
    moved: function (e, t, a, s) {
      const r = state.simSwap;
      if (!(r && r.dirty && r.dirty[e] > 0 && a > 0)) return;
      const o = (r.hops ||= {}),
        i = o[e] || 0,
        n = Math.min(a, r.dirty[e]);
      (r.dirty[e] -= n),
        r.dirty[e] <= 1e-12 && (delete r.dirty[e], delete o[e]),
        (o[t] = r.dirty[t] > 0 ? Math.min(o[t] || 0, i + 1) : i + 1),
        (r.dirty[t] = (r.dirty[t] || 0) + (n * s) / a),
        c();
    },
    trail: function (e) {
      const t = state.simSwap;
      return t && t.dirty && t.dirty[e] > 0
        ? [
            FL_I18N.L("SIM_SWAPPING_VERY_HIGH_STOLEN_COINS_NEVER"),
            FL_I18N.L("SIM_SWAPPING_HIGH_MOVED_ONCE"),
            FL_I18N.L("SIM_SWAPPING_MEDIUM_MOVED_TWICE"),
            FL_I18N.L("SIM_SWAPPING_LOW_MOVED_3_TIMES"),
            FL_I18N.L("SIM_SWAPPING_VERY_LOW_MOVED_4_TIMES"),
            FL_I18N.L("SIM_SWAPPING_ALMOST_UNTRACEABLE"),
          ][Math.min(5, (t.hops || {})[e] || 0)]
        : null;
    },
    spent: function (e, t, a) {
      const s = state.simSwap;
      if (!(s && s.dirty && s.dirty[e] > 0 && t > 0)) return 0;
      const r = (INVEST.coinInfo(e) || {}).price;
      if (!(r > 0)) return 0;
      const o = Math.min(5, (s.hops || {})[e] || 0),
        i = Math.min(t / r, s.dirty[e]);
      (s.dirty[e] -= i), s.dirty[e] <= 1e-12 && (delete s.dirty[e], s.hops && delete s.hops[e]);
      const n = Math.round(i * r);
      return n < 1
        ? 0
        : ((s.acctTraces ||= []).push({
            id: e,
            loss: n,
            hops: o,
            at: state.age,
            age: state.age + u(1, 3) + o,
            checks: 3,
            ...a,
          }),
          c(),
          n);
    },
    hotAcct: (e) => !(!state.simSwap || !(state.simSwap.acctTraces || []).some((t) => t.k === e)),
    mainEmail: U,
    acctOdds: G,
    acctTraced: K,
  }),
    CRIMES.splice(
      CRIMES.findIndex((e) => "shoplift" === e[0]) + 1,
      0,
      ["simswap", "../emoji/1f4f1.png", FL_I18N.L("SIM_SWAPPING_SIM_SWAPPING"), FL_I18N.L("SIM_SWAPPING_ATTEMPT_TO_STEAL_IN_GAME"), 16],
      ["darkweb", "laptop", FL_I18N.L("ARTTHEFT_DARK_WEB"), FL_I18N.L("SIM_SWAPPING_BUY_FICTIONAL_CRYPTO_DATABASES"), 16],
    );
  const Q = crimeEvent;
  crimeEvent = function (e) {
    return e && "simswap" === e[0] ? _() : e && "darkweb" === e[0] ? k() : Q.apply(this, arguments);
  };
  const X = openCoworkers;
  openCoworkers = function () {
    if (!state.job || !Array.isArray(state.job.coworkers)) return B();
    const e = X.apply(this, arguments);
    return state.simSwap && n().workers.length && (sList.insertAdjacentHTML("beforeend", x()), q()), e;
  };
  const Z = openCrime;
  (openCrime = function () {
    const e = Z.apply(this, arguments);
    return (
      i() ||
        ["simswap", "darkweb"].forEach((e) => {
          const t = sList.querySelector(`[data-cr="${e}"]`);
          t &&
            (t.classList.add("dis"),
            (t.querySelector(".t span").textContent = FL_I18N.L("SIM_SWAPPING_AVAILABLE_FROM_2013_IN_MODERN")),
            (t.onclick = () =>
              notice(
                FL_I18N.L("CRIME_AND_NOT_AVAILABLE"),
                FL_I18N.L("SIM_SWAPPING_THIS_ACTIVITY_BECOMES_AVAILABLE_IN"),
                null,
                !0,
              )));
        }),
      e
    );
  }),
    document.getElementById("ageBtn").addEventListener("click", () =>
      setTimeout(() => {
        if (!state.simSwap || state.dead || state.prison) return;
        const e = n(),
          t = e.cases.find((e) => e.age <= state.age),
          a = (e.traces || []).find((e) => e.age <= state.age);
        if (a)
          return (
            e.traces.splice(e.traces.indexOf(a), 1),
            c(),
            void queuePopup(() => {
              if (state.dead || state.prison) return e.traces.push(a), void c();
              crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS"));
              const { crime: t } = H(a),
                s = state.age - a.at;
              l({
                title: FL_I18N.L("SIM_SWAPPING_MONEY_TRACED"),
                lead: FL_I18N.L("SIM_SWAPPING_FEDERAL_INVESTIGATORS_FOLLOWED_THE_YOU", { USD: usd(a.loss), VALUE: 1 === s ? FL_I18N.L("SIM_SWAPPING_LAST_YEAR") : FL_I18N.L("SIM_SWAPPING_YEARS_AGO_2", { S: s }), VALUE_2: a.reported ? "" : "<br><br>You never reported it on your taxes either." }),
                rows: [
                  [FL_I18N.L("SIM_SWAPPING_AMOUNT_TRACED"), usd(a.loss)],
                  [FL_I18N.L("SERIAL_KILLER_CHARGES"), t.charAt(0).toUpperCase() + t.slice(1)],
                ],
                choices: [[FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"), () => z(a)]],
              });
            })
          );
        const s = (e.acctTraces || []).find((e) => e.age <= state.age);
        if (s) {
          if (Math.random() < G(s))
            return (
              c(),
              queuePopup(() => {
                state.dead || state.prison || K(s);
              })
            );
          --s.checks <= 0 ? e.acctTraces.splice(e.acctTraces.indexOf(s), 1) : (s.age = state.age + u(1, 2)),
            c();
        }
        t &&
          (e.cases.splice(e.cases.indexOf(t), 1),
          c(),
          queuePopup(() => {
            if (state.dead || state.prison) return e.cases.push(t), void c();
            l({
              title: FL_I18N.L("SIM_SWAPPING_UNDER_INVESTIGATION"),
              lead: FL_I18N.L("SIM_SWAPPING_INVESTIGATORS_REOPENED_THE_SIM_SWAPPING", { NAME: t.name, USD: usd(t.loss) }),
              choices: [[FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"), () => W(t.loss, t.name)]],
            });
          }));
      }, 0),
    );
})();
