/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = (e) => `bikes/${e.kind}-${e.color}.png`,
    t = ["black", "blue", "cream", "gold", "gray", "green", "pink", "purple", "red", "yellow"],
    o = { road: L("BIKES_ROAD_BIKE"), mountain: L("BIKES_MOUNTAIN_BIKE") },
    i = [
      [L("BIKES_CERVELO_SOLOIST_RIVAL"), "road", [3500, 4500]],
      [L("BIKES_SPECIALIZED_TARMAC"), "road", [1800, 2400]],
      [L("BIKES_SPECIALIZED_DIVERGE_COMP"), "road", [450, 900]],
      [L("BIKES_BESTPARTS_URBAN"), "road", [200, 300]],
      [L("BIKES_TREK_DOMANE_SL"), "road", [2500, 3800]],
      [L("BIKES_CANNONDALE_SUPERSIX_EVO"), "road", [3e3, 6e3]],
      [L("BIKES_GIANT_DEFY_ADVANCED"), "road", [1800, 2800]],
      [L("BIKES_BIANCHI_OLTRE"), "road", [5e3, 9e3]],
      [L("BIKES_PINARELLO_DOGMA_F"), "road", [9e3, 14e3]],
      [L("BIKES_CANYON_ULTIMATE"), "road", [2200, 4e3]],
      [L("BIKES_SCHWINN_VOLARE"), "road", [300, 600]],
      [L("BIKES_REVEL_RASCAL_TRANSMISSION"), "mountain", [3500, 5e3]],
      [L("BIKES_FEZZARI_KINGS_PEAK"), "mountain", [1800, 2400]],
      [L("BIKES_CANNONDALE_TRAIL_8"), "mountain", [500, 800]],
      [L("BIKES_NISHIKI_PUEBLO"), "mountain", [200, 350]],
      [L("BIKES_SANTA_CRUZ_HIGHTOWER"), "mountain", [4500, 8e3]],
      [L("BIKES_TREK_FUEL_EX"), "mountain", [3e3, 5500]],
      [L("BIKES_YETI_SB140"), "mountain", [5e3, 9e3]],
      [L("BIKES_GIANT_TALON"), "mountain", [500, 900]],
      [L("BIKES_HUFFY_STONE_MOUNTAIN"), "mountain", [150, 250]],
      [L("BIKES_SPECIALIZED_STUMPJUMPER"), "mountain", [3e3, 6500]],
      [L("BIKES_KONA_HONZO"), "mountain", [1200, 2200]],
      [L("BIKES_MARIN_BOBCAT_TRAIL"), "mountain", [600, 1e3]],
      [L("BIKES_DIAMONDBACK_OVERDRIVE"), "mountain", [400, 700]],
      [L("BIKES_RALEIGH_CADENT"), "road", [500, 800]],
      [L("BIKES_FUJI_SPORTIF"), "road", [700, 1200]],
    ],
    s = (e, t) => Math.max(t, Math.round(e / t) * t),
    n = (e, t) => {
      let o = parseFloat(getComputedStyle(e).fontSize);
      for (; e.scrollWidth > e.clientWidth && o > t; ) e.style.fontSize = --o + "px";
    },
    a = () => (state.bikes ||= []),
    r = (e) => `${e.used ? "used" : L("HOUSING_CARS_BRAND_NEW")} ${e.color} ${e.model}`,
    c = (e) => (/^[aeiou]/i.test(e) ? "an" : "a");
  function l() {
    const e = state.bikeStock;
    if (e && e.age === state.age) return e.list;
    const o = [...i]
      .sort(() => Math.random() - 0.5)
      .slice(0, rint(7, 10))
      .map(([e, o, [i, n]]) => {
        const a = chance(0.2),
          r = a ? rint(45, 85) : 100,
          c = i + (n - i) * Math.random();
        return {
          model: e,
          kind: o,
          color: pickR(t),
          used: a,
          cond: r,
          price: localPrice(s(c * (a ? r / 100 : 1), c >= 1e3 ? 10 : 5)),
        };
      })
      .sort((e, t) => t.price - e.price);
    return (state.bikeStock = { age: state.age, list: o }), o;
  }
  function d() {
    const t = state.shops.bike,
      i = l();
    (sTitle.textContent = t.toUpperCase()),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = openShopping),
      (sList.innerHTML =
        i
          .map(
            (t, i) =>
              `<div class="row" data-bk="${i}"><img src="${e(t)}" style="object-fit:contain"><div class="t"><b>${t.model} <em>(${t.used ? FL_I18N.L("HOUSING_CARS_USED") : FL_I18N.L("HOUSING_CARS_NEW")} ${o[t.kind]})</em></b><span>${usd(t.price)}</span></div>${DOTS}</div>`,
          )
          .join("") || `<div class="lb-empty">${FL_I18N.L("INSTRUMENTS_SOLD_OUT_COME_BACK_NEXT")}</div>`),
      sList.querySelectorAll("[data-bk]").forEach(
        (s) =>
          (s.onclick = () =>
            (function (t, i) {
              jCard({
                tag: FL_I18N.L("KID_EVENTS_BICYCLE"),
                iconSrc: e(t),
                title: t.model,
                close: !0,
                lead: L("BIKES_BUY_THIS_TODAY", { VALUE: t.used ? "used" : L("HOUSING_CARS_BRAND_NEW"), MODEL: t.model }),
                rows: [
                  [FL_I18N.L("HOUSING_CARS_PRICE"), usd(t.price)],
                  [FL_I18N.L("MONEY_AND_STATUS_2"), t.used ? FL_I18N.L("HOUSING_CARS_USED") : FL_I18N.L("HOUSING_CARS_NEW")],
                  [FL_I18N.L("22B_NIGHTLIFE_COLOR"), t.color[0].toUpperCase() + t.color.slice(1)],
                  [FL_I18N.L("MINING_AND_TYPE"), o[t.kind]],
                ],
                bars: t.used ? [[FL_I18N.L("HOUSING_CARS_CONDITION"), t.cond]] : [],
                choices: [
                  [
                    L("BIKES_BUY_IT_WITH_CASH"),
                    () => {
                      if (state.money < t.price)
                        return notice(L("JOBS_AND_NOT_ENOUGH"), L("BIKES_YOU_CAN_T_AFFORD_THE", { MODEL: t.model }), null, !0);
                      (state.money -= t.price), renderStats(), chaChing();
                      const e = l();
                      e.splice(e.indexOf(t), 1),
                        a().push({
                          ...t,
                          paid: t.price,
                          price: void 0,
                          from: i,
                          acquired: state.age,
                          rides: 0,
                        }),
                        say(L("BIKES_I_BOUGHT_FROM_FOR", { C: c(r(t)), R: r(t), I: i, USD: usd(t.price) })),
                        screen.classList.remove("open"),
                        notice(
                          L("BIKES_HITTING_THE_OLD_DUSTY_TRAIL"),
                          L("BIKES_YOU_ARE_NOW_THE_OWNER", { C: c(r(t)), R: r(t) }),
                          null,
                          !0,
                        ),
                        achSeen.has("Ring, Ring") ||
                          setTimeout(() => showAchievement(L("BIKES_RING_RING"), L("BIKES_OWN_A_BICYCLE")), 700);
                    },
                  ],
                ],
              });
            })(i[+s.dataset.bk], t)),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open"),
      requestAnimationFrame(() => sList.querySelectorAll("[data-bk] .t b").forEach((e) => n(e, 12)));
  }
  function u() {
    if (!a().length) return openAssets();
    (sTitle.textContent = FL_I18N.L("BIKES_BICYCLES")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = openAssets),
      (sList.innerHTML = a()
        .map(
          (t, i) =>
            `<div class="row" data-my="${i}"><img src="${e(t)}" style="object-fit:contain"><div class="t"><b>${t.model} <em>(${o[t.kind]})</em></b>${sBar(FL_I18N.L("HOUSING_CARS_CONDITION"), t.cond)}</div>${CHEV}</div>`,
        )
        .join("")),
      sList.querySelectorAll("[data-my]").forEach(
        (t) =>
          (t.onclick = () =>
            (function (t) {
              const i = o[t.kind];
              (sTitle.textContent = i.toUpperCase()),
                (sSub.style.display = "none"),
                (sBack.innerHTML = BACK_ICON),
                (sBack.onclick = u);
              const n = {
                  gift: "emoji/1f381.png",
                  restore: "emoji/2728.png",
                  ride: "cars/ui-bicycle.png",
                  sell: "cars/ui-hand-waving.png",
                },
                a = (e, t, o) =>
                  `<div class="row" data-ba="${e}"><img src="${n[e]}" style="object-fit:contain"><div class="t"><b>${t}</b><span>${o}</span></div>${DOTS}</div>`;
              (sList.innerHTML =
                `<div class="row jv" data-ba="view"><img src="${e(t)}" style="object-fit:contain"><div class="t"><b>${t.model}</b><span>${FL_I18N.L("BIKES_VIEW_YOUR", { VALUE: state.age - t.acquired < 1 ? "new " : "", I: i })}</span></div>${DOTS}</div><div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
                a("gift", FL_I18N.L("WAR_AND_GIFT"), L("HOUSING_CARS_GIVE_IT_TO_SOMEONE")) +
                a("restore", FL_I18N.L("BIKES_RESTORE"), L("BIKES_FIX_IT_UP")) +
                a("ride", FL_I18N.L("BIKES_RIDE"), L("BIKES_BIKE_AROUND_TOWN")) +
                a("sell", FL_I18N.L("HOUSING_CARS_SELL"), L("MILEV_RAIDERS_SELL_IT"))),
                sList.querySelectorAll("[data-ba]").forEach(
                  (i) =>
                    (i.onclick = () =>
                      ({
                        view: () =>
                          (function (t) {
                            jCard({
                              tag: FL_I18N.L("KID_EVENTS_BICYCLE"),
                              iconSrc: e(t),
                              title: t.model,
                              close: !0,
                              rows: [
                                [FL_I18N.L("MINING_AND_TYPE"), o[t.kind]],
                                [FL_I18N.L("22B_NIGHTLIFE_COLOR"), t.color[0].toUpperCase() + t.color.slice(1)],
                                [L("INSTRUMENTS_PURCHASED_FROM"), t.from || L("BIKES_A_BIKE_SHOP")],
                                [L("INSTRUMENTS_PURCHASE_PRICE"), usd(t.paid || 0)],
                                [L("INSTRUMENTS_YEARS_OWNED"), Math.max(0, state.age - (t.acquired ?? state.age))],
                                [FL_I18N.L("BIKES_RIDES"), t.rides || 0],
                              ],
                              bars: [[FL_I18N.L("HOUSING_CARS_CONDITION"), t.cond]],
                            });
                          })(t),
                        gift: () =>
                          (function (e) {
                            const t = y();
                            if (!t.length)
                              return p(FL_I18N.L("WAR_AND_GIFT"), L("BIKES_THERE_IS_NOBODY_TO_GIVE", { MODEL: e.model }), null);
                            jCard({
                              tag: FL_I18N.L("KID_EVENTS_BICYCLE"),
                              iconSrc: "emoji/1f381.png",
                              title: FL_I18N.L("WAR_AND_GIFT"),
                              close: !0,
                              lead: L("BIKES_WHO_WILL_YOU_GIVE_YOUR", { MODEL: e.model }),
                              choices: t.slice(0, 6).map(([t, o, i]) => [
                                `${o} (${i})`,
                                () => {
                                  m(e),
                                    (t.rel = clamp((t.rel ?? 50) + rint(8, 18))),
                                    p(
                                      FL_I18N.L("RELATIONSHIPS_AND_GENEROUS"),
                                      L("BIKES_YOU_GAVE_YOUR_TO_THEY", { MODEL: e.model, O: o }),
                                      L("BIKES_I_GAVE_MY_TO", { MODEL: e.model, O: o }),
                                    );
                                },
                              ]),
                            });
                          })(t),
                        restore: () =>
                          (function (e) {
                            const t = localPrice(
                              Math.max(20, s((e.paid || 300) * (0.05 + (100 - e.cond) / 250), 10)),
                            );
                            jCard({
                              tag: o[e.kind],
                              iconSrc: "emoji/2728.png",
                              title: FL_I18N.L("BIKES_RESTORE"),
                              close: !0,
                              lead: L("BIKES_FIX_UP_YOUR_TODAY", { MODEL: e.model }),
                              rows: [
                                [L("SETUP_AND_BANK_BALANCE"), usd(state.money)],
                                [FL_I18N.L("JOBS_AND_COST"), usd(t)],
                              ],
                              bars: [[FL_I18N.L("HOUSING_CARS_CONDITION"), e.cond]],
                              choices: [
                                [
                                  L("BIKES_FIX_IT_UP"),
                                  () => {
                                    if (state.money < t)
                                      return notice(
                                        L("JOBS_AND_NOT_ENOUGH"),
                                        L("BIKES_YOU_CAN_T_AFFORD_TO", { MODEL: e.model }),
                                        null,
                                        !1,
                                        brokeRows(t),
                                      );
                                    (state.money -= t),
                                      (e.cond = 100),
                                      chaChing(),
                                      p(
                                        L("HOUSING_CARS_GOOD_AS_NEW"),
                                        L("BIKES_YOU_FIXED_UP_YOUR_IT", { MODEL: e.model }),
                                        L("BIKES_I_RESTORED_MY_FOR", { MODEL: e.model, USD: usd(t) }),
                                      );
                                  },
                                ],
                              ],
                            });
                          })(t),
                        ride: () =>
                          (function (t) {
                            jCard({
                              tag: FL_I18N.L("KID_EVENTS_BICYCLE"),
                              iconSrc: e(t),
                              title: L("BIKES_BIKE_RIDE"),
                              close: !0,
                              lead: L("BIKES_GO_ON_A_BIKE_RIDE"),
                              choices: [
                                [
                                  L("MILEV_RANGERS_DO_IT"),
                                  () =>
                                    (function (e, t, o) {
                                      const [i, s, n] = h[t],
                                        [a, r] = $[o],
                                        l = state.stats.Health < 25;
                                      (e.rides = (e.rides || 0) + 1), (e.cond = clamp(e.cond - rint(0, s)));
                                      const d = L("BIKES_BIKE_RIDE_2", { VALUE: "1 hour" === r ? L("BIKES_AN_HOUR_LONG") : FL_I18N.L("BIKES_MINUTE", { A: a }), TO_LOWER_CASE: i.toLowerCase() });
                                      if (
                                        chance((n + (e.cond < 40 ? 0.04 : 0)) * (a / 30) + (l ? 0.03 : 0))
                                      ) {
                                        const t = rint(5, 15) * s;
                                        return (
                                          (state.stats.Health = clamp(state.stats.Health - t)),
                                          (e.cond = clamp(e.cond - rint(10, 25))),
                                          hurt(),
                                          p(
                                            FL_I18N.L("BIKES_WIPEOUT"),
                                            L("BIKES_YOU_CRASHED_YOUR_DURING", { MODEL: e.model, C: c(d), D: d }),
                                            L("BIKES_I_CRASHED_MY_DURING", { MODEL: e.model, C: c(d), D: d }),
                                            !0,
                                            `<div class="ev-bars nb"><b>${FL_I18N.L("ERA_ACTIVITIES_DAMAGE")}</b><i><u style="width:${Math.min(95, 3 * t)}%;background:#b3261e"></u></i></div>`,
                                          )
                                        );
                                      }
                                      const u = Math.round(((s * a) / 15) * (0.5 + Math.random()));
                                      (state.stats.Health = clamp(state.stats.Health + Math.min(8, u))),
                                        (state.stats.Happiness = clamp(state.stats.Happiness + rint(2, 6))),
                                        ("road" === e.kind || 2 === t) &&
                                          (state.stats.Looks = clamp(
                                            state.stats.Looks + (chance(0.3) ? 1 : 0),
                                          ));
                                      p(
                                        pickR([
                                          L("BIKES_PEDAL_POWER"),
                                          L("BIKES_FEELING_THE_BREEZE"),
                                          L("BIKES_EASY_RIDER"),
                                          L("BIKES_BURNING_CALORIES"),
                                        ]),
                                        L("BIKES_YOU_WENT_ON_ON_YOUR", { C: c(d), D: d, MODEL: e.model }),
                                        L("BIKES_I_WENT_ON", { C: c(d), D: d }),
                                      );
                                    })(
                                      t,
                                      +document.getElementById("bkPace").value,
                                      +document.getElementById("bkTime").value,
                                    ),
                                ],
                              ],
                            }),
                              ev
                                .querySelector(".ev-btn")
                                .insertAdjacentHTML(
                                  "beforebegin",
                                  `<label class="hr-lab">${FL_I18N.L("SPIRITS_AND_PICK_YOUR_PACE")}</label><div class="hr-sel"><select id="bkPace">${h.map((e, t) => `<option value="${t}"${1 === t ? " selected" : ""}>${e[0]}</option>`).join("")}</select></div>
      <label class="hr-lab">${FL_I18N.L("SPIRITS_AND_PICK_YOUR_TIME")}</label><div class="hr-sel"><select id="bkTime">${$.map((e, t) => `<option value="${t}"${2 === t ? " selected" : ""}>${e[1]}</option>`).join("")}</select></div>`,
                                );
                          })(t),
                        sell: () =>
                          (function (t) {
                            const o = Math.max(0, state.age - (t.acquired ?? state.age)),
                              i = Math.max(
                                5,
                                Math.round(
                                  (t.paid || 100) *
                                    Math.max(0.1, 0.35 + t.cond / 250 - 0.04 * o + 0.1 * Math.random()),
                                ),
                              );
                            jCard({
                              tag: FL_I18N.L("KID_EVENTS_BICYCLE"),
                              iconSrc: e(t),
                              title: L("BIKES_SELL_BICYCLE"),
                              close: !0,
                              lead: `${FL_I18N.L("BIKES_A_BUYER_IS_INTERESTED_IN", { MODEL: t.model })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
                              rows: [[FL_I18N.L("WAR_AND_OFFER"), usd(i)]],
                              bars: [[FL_I18N.L("HOUSING_CARS_CONDITION"), t.cond]],
                              choices: [
                                [
                                  L("MILEV_RAIDERS_SELL_IT"),
                                  () => {
                                    m(t),
                                      (state.money += i),
                                      chaChing(),
                                      p(
                                        FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"),
                                        L("BIKES_YOU_SOLD_YOUR_FOR", { MODEL: t.model, USD: usd(i) }),
                                        L("BIKES_I_SOLD_MY_FOR", { MODEL: t.model, USD: usd(i) }),
                                      );
                                  },
                                ],
                                [L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => {}],
                              ],
                            });
                          })(t),
                      })[i.dataset.ba]()),
                ),
                (sList.scrollTop = 0),
                screen.classList.add("open");
            })(a()[+t.dataset.my])),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  const p = (e, t, o, i = !0, s = "") => {
      o && say(o),
        renderStats(),
        screen.classList.remove("open"),
        notice(e, t, i ? () => a().length && (screen.classList.add("open"), u()) : null, !0, s);
    },
    m = (e) => {
      const t = a().indexOf(e);
      t >= 0 && a().splice(t, 1);
    },
    h = [
      [FL_I18N.L("BIKES_LEISURELY"), 1, 0],
      [FL_I18N.L("BIKES_CRUISING"), 2, 0.01],
      [FL_I18N.L("BIKES_SPEEDY"), 3, 0.04],
    ],
    $ = [
      [15, "15 minutes"],
      [30, "30 minutes"],
      [45, "45 minutes"],
      [60, "1 hour"],
    ];
  const y = () => [
    ...(state.lovers || []).map((e) => [e, `${e.first} ${e.last}`, loverTitle(e)]),
    ...(!state.spouse || state.spouse.dead || (state.lovers || []).includes(state.spouse)
      ? []
      : [[state.spouse, `${state.spouse.first} ${state.spouse.last}`, FL_I18N.L("FAMILY_TREE_SPOUSE")]]),
    ...state.parents.filter((e) => !e.dead).map((e) => [e, `${e.first} ${SURNAME}`, e.role]),
    ...(state.friends || []).map((e) => [e, `${e.first} ${e.last}`, FL_I18N.L("KID_EVENTS_FRIEND")]),
  ];
  const b = window.openShopping;
  window.openShopping = function () {
    const e = b.apply(this, arguments),
      t = sList.querySelector(`[data-soon="${CSS.escape(state.shops.bike)}"]`);
    return t && (t.removeAttribute("data-soon"), (t.onclick = d)), e;
  };
  const g = window.openAssets;
  (window.openAssets = function () {
    const t = g.apply(this, arguments);
    if ("ASSETS" !== sTitle.textContent || !a().length) return t;
    const o = [...sList.querySelectorAll(".sec")].find((e) => "Misc." === e.textContent),
      i = [...a()].sort((e, t) => (t.paid || 0) - (e.paid || 0))[0],
      s = `<div class="sec">${FL_I18N.L("HOUSING_CARS_BICYCLES")}</div><div class="row" id="bikeRow"><img src="${e(i)}" style="object-fit:contain"><div class="t"><b>${FL_I18N.L("HOUSING_CARS_BICYCLES")}</b><span>${FL_I18N.L("BIKES_BICYCLE", { LENGTH: a().length, VALUE: 1 === a().length ? "" : "s" })}</span></div>${CHEV}</div>`;
    o ? o.insertAdjacentHTML("beforebegin", s) : sList.insertAdjacentHTML("beforeend", s);
    const n = document.getElementById("bikeRow");
    return n && (n.onclick = u), t;
  }),
    ageBtnEl.addEventListener("click", () => {
      state.dead || a().forEach((e) => (e.cond = clamp(e.cond - rint(2, 6))));
    });
  let f = !1;
  new MutationObserver(() => {
    f && ((sTitle.style.fontSize = ""), (f = !1)),
      sTitle.scrollWidth > sTitle.clientWidth && (n(sTitle, 10), (f = !0));
  }).observe(sTitle, { childList: !0, characterData: !0, subtree: !0 }),
    (window.BIKES = {
      openBikeShop: d,
      openBikes: u,
      give: (e) => a().push({ acquired: state.age, rides: 0, cond: 100, ...e }),
    });
})();
