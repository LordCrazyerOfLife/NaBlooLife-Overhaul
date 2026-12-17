/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = (e) => `instruments/${e}.png`,
    t = [
      [
        FL_I18N.L("SPIRITS_AND_TRUMPET"),
        [
          [L("INSTRUMENTS_RAW_BRASS"), "trumpet-brass"],
          [FL_I18N.L("AVATAR_AND_SILVER"), "trumpet-silver"],
          [FL_I18N.L("MARKET_HORSES_IRON"), "trumpet-iron"],
        ],
        [600, 2200],
        "a16_sndTrumpet",
      ],
      [
        FL_I18N.L("SPIRITS_AND_VIOLIN"),
        [
          [FL_I18N.L("JOBS_AND_MAPLE"), "violin-maple"],
          [FL_I18N.L("BUSINESSES_AND_SPRUCE"), "violin-spruce"],
          [FL_I18N.L("AVATAR_AND_BLACK"), "violin-black"],
        ],
        [600, 3e3],
        "a16_sndViolin",
      ],
      [
        FL_I18N.L("INSTRUMENTS_ACCORDION"),
        [
          [FL_I18N.L("JOBS_AND_BLUE"), "accordion-blue"],
          [FL_I18N.L("AVATAR_AND_BLACK"), "accordion-black"],
          [FL_I18N.L("ACCOUNT_MARKET_GOLD"), "accordion-gold"],
          [FL_I18N.L("AVATAR_AND_SILVER"), "accordion-silver"],
          [FL_I18N.L("INSTRUMENTS_WOOD"), "accordion-wood"],
        ],
        [600, 2e3],
        "a16_sndAccordion",
      ],
      [
        L("INSTRUMENTS_BASS_GUITAR"),
        [
          [FL_I18N.L("INSTRUMENTS_WOOD"), "guitar-wood"],
          [FL_I18N.L("ERA_ACTIVITIES_GRAPHITE"), "guitar-black"],
        ],
        [500, 1800],
        "a16_sndGuitarChorus",
      ],
      [
        FL_I18N.L("SPIRITS_AND_GUITAR"),
        [
          [FL_I18N.L("INSTRUMENTS_MAHOGANY"), "guitar-mahogany"],
          [FL_I18N.L("INSTRUMENTS_ASH"), "guitar-ash"],
        ],
        [300, 1200],
        "a16_sndGuitarChorus",
      ],
      [L("INSTRUMENTS_ELECTRIC_GUITAR"), [[FL_I18N.L("MARKET_HORSES_RED"), "guitar-electric"]], [400, 2500], "a16_sndGuitarElectric"],
      [FL_I18N.L("SPIRITS_AND_CELLO"), [[FL_I18N.L("JOBS_AND_MAPLE"), "cello"]], [1e3, 5e3], "a16_sndCello"],
      [
        FL_I18N.L("SPIRITS_AND_FLUTE"),
        [
          [FL_I18N.L("AVATAR_AND_SILVER"), "flute-silver"],
          [FL_I18N.L("INSTRUMENTS_NICKEL"), "flute-nickel"],
        ],
        [500, 1800],
        "a16_sndFlute",
      ],
      [
        L("INSTRUMENTS_MIDI_KEYBOARD"),
        ["orange", "blue", "gold", "gray", "green", "purple", "red", "silver", "yellow", "black"].map((e) => [
          e[0].toUpperCase() + e.slice(1),
          `midi-${e}`,
        ]),
        [400, 1500],
        "SFX_MusicProducer_MIDIInstrument",
      ],
      [
        FL_I18N.L("INSTRUMENTS_TROMBONE"),
        [
          [FL_I18N.L("INSTRUMENTS_RUSTY"), "trombone-rusty"],
          [FL_I18N.L("INSTRUMENTS_BRASS"), "trombone-brass"],
          [FL_I18N.L("AVATAR_AND_SILVER"), "trombone-silver"],
        ],
        [400, 1500],
        "a16_sndTrombone",
      ],
      [
        FL_I18N.L("SPIRITS_AND_DRUMS"),
        [
          [FL_I18N.L("JOBS_AND_MAPLE"), "drumset-maple"],
          [FL_I18N.L("INSTRUMENTS_CHERRY"), "drumset-cherry"],
        ],
        [500, 2e3],
        "a16_sndDrumSet",
      ],
      [
        FL_I18N.L("CRIME_AND_KEYBOARD"),
        [
          [L("INSTRUMENTS_BLACK_PLASTIC"), "keyboard-black"],
          [L("INSTRUMENTS_SILVER_PLASTIC"), "keyboard-silver"],
          [L("INSTRUMENTS_WHITE_PLASTIC"), "keyboard-white"],
        ],
        [150, 700],
        "a16_sndKeyboard",
      ],
      [
        FL_I18N.L("INSTRUMENTS_TUBA"),
        [
          [L("INSTRUMENTS_GOLD_BRASS"), "tuba"],
          [FL_I18N.L("AVATAR_AND_SILVER"), "tuba-silver"],
        ],
        [500, 3e3],
        "a16_sndTuba",
      ],
      [
        FL_I18N.L("INSTRUMENTS_DIDGERIDOO"),
        [
          [FL_I18N.L("INSTRUMENTS_IRONWOOD"), "didgeridoo-ironwood"],
          [FL_I18N.L("INSTRUMENTS_EUCALYPTUS"), "didgeridoo"],
        ],
        [150, 500],
        "a16_sndDidgeridoo",
      ],
      [
        L("INSTRUMENTS_STEEL_DRUM"),
        [
          [FL_I18N.L("MARKET_HORSES_COPPER"), "steeldrum-copper"],
          [FL_I18N.L("HAIR_AND_STEEL"), "steeldrum-steel"],
        ],
        [120, 400],
        "a16_sndSteelDrum",
      ],
      [
        L("INSTRUMENTS_PAN_FLUTE"),
        [
          [FL_I18N.L("INSTRUMENTS_BAMBOO"), "panflute-bamboo"],
          [FL_I18N.L("JEWELRY_PLASTIC"), "panflute-plastic"],
        ],
        [20, 80],
        "a16_sndPanFlute",
      ],
      [
        FL_I18N.L("INSTRUMENTS_HARMONICA"),
        [
          [FL_I18N.L("ERA_ACTIVITIES_GRAPHITE"), "harmonica-graphite"],
          [FL_I18N.L("INSTRUMENTS_BRASS"), "harmonica-brass"],
          [FL_I18N.L("AVATAR_AND_BRONZE"), "harmonica-bronze"],
          [FL_I18N.L("HAIR_AND_STEEL"), "harmonica-steel"],
        ],
        [20, 60],
        "a16_sndHarmonica",
      ],
      [
        FL_I18N.L("SPIRITS_AND_SAXOPHONE"),
        [
          [FL_I18N.L("ACCOUNT_MARKET_GOLD"), "saxophone-gold"],
          [FL_I18N.L("INSTRUMENTS_NICKEL"), "saxophone-nickel"],
          [FL_I18N.L("AVATAR_AND_SILVER"), "saxophone-silver"],
        ],
        [800, 3500],
        "a16_sndSaxophone",
      ],
      [FL_I18N.L("INSTRUMENTS_BANJO"), [[FL_I18N.L("INSTRUMENTS_WOOD"), "banjo"]], [300, 1200], "a16_sndBanjo"],
      [
        FL_I18N.L("INSTRUMENTS_TAMBOURINE"),
        [
          [FL_I18N.L("JEWELRY_PLASTIC"), "tambourine-plastic"],
          [FL_I18N.L("INSTRUMENTS_WOOD"), "tambourine-wood"],
        ],
        [15, 60],
        "a16_sndDrumSet",
      ],
      [
        FL_I18N.L("SPIRITS_AND_HARP"),
        [
          [FL_I18N.L("INSTRUMENTS_ASH"), "harp-ash"],
          [FL_I18N.L("INSTRUMENTS_CHERRY"), "harp-cherry"],
          [FL_I18N.L("ACCOUNT_MARKET_GOLD"), "harp-gold"],
        ],
        [3e3, 15e3],
        "a16_sndHarp",
      ],
      [
        FL_I18N.L("SPIRITS_AND_PIANO"),
        [
          [FL_I18N.L("INSTRUMENTS_MAHOGANY"), "piano-mahogany"],
          [FL_I18N.L("JOBS_AND_MAPLE"), "piano-maple"],
        ],
        [4e3, 3e4],
        "a16_sndPiano",
      ],
    ],
    a = Object.fromEntries(t.map((e) => [e[0], e])),
    s = (e) => {
      const t = a[e.type];
      t && new Audio(`sounds/${t[3]}.wav`).play().catch(() => {});
    },
    o = (e) => `${e.finish} ${e.type}`.toLowerCase(),
    i = (e) => (/^[aeiou]/i.test(e) ? "an" : "a"),
    n = () => (state.instruments ||= []);
  function r() {
    const e = state.musicStock;
    if (e && e.age === state.age) return e.list;
    const a = [...t]
      .sort(() => Math.random() - 0.5)
      .slice(0, rint(16, 20))
      .map(([e, t, [a, s]]) => {
        const [o, i] = pickR(t);
        return {
          type: e,
          finish: o,
          img: i,
          price: localPrice(((n = a + (s - a) * Math.random()), Math.max(5, 5 * Math.round(n / 5)))),
        };
        var n;
      })
      .sort((e, t) => t.price - e.price);
    return (state.musicStock = { age: state.age, list: a }), a;
  }
  function c() {
    const t = state.shops.music,
      a = r();
    (sTitle.textContent = t.toUpperCase()),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = openShopping),
      (sList.innerHTML =
        a
          .map(
            (t, a) =>
              `<div class="row" data-ms="${a}"><img src="${e(t.img)}" style="object-fit:contain"><div class="t"><b>${t.type} <em>(${t.finish})</em></b><span>${usd(t.price)}</span></div>${DOTS}</div>`,
          )
          .join("") || `<div class="lb-empty">${FL_I18N.L("INSTRUMENTS_SOLD_OUT_COME_BACK_NEXT")}</div>`),
      sList.querySelectorAll("[data-ms]").forEach(
        (c) =>
          (c.onclick = () => {
            return (
              (l = a[+c.dataset.ms]),
              (d = t),
              void jCard({
                tag: FL_I18N.L("INSTRUMENTS_INSTRUMENT"),
                iconSrc: e(l.img),
                title: l.type,
                close: !0,
                lead: L("INSTRUMENTS_BUY_THIS_BRAND_NEW_TODAY", { TO_LOWER_CASE: l.type.toLowerCase() }),
                rows: [
                  [FL_I18N.L("HOUSING_CARS_PRICE"), usd(l.price)],
                  [FL_I18N.L("INSTRUMENTS_FINISH"), l.finish],
                  [FL_I18N.L("MONEY_AND_STATUS_2"), FL_I18N.L("HOUSING_CARS_NEW")],
                ],
                choices: [
                  [
                    L("MILEV_GREENBERETS_BUY_IT"),
                    () => {
                      if (state.money < l.price)
                        return notice(L("JOBS_AND_NOT_ENOUGH"), L("JEWELRY_YOU_CAN_T_AFFORD_THE", { O: o(l) }), null, !0);
                      (state.money -= l.price), renderStats(), s(l);
                      const e = r();
                      e.splice(e.indexOf(l), 1),
                        n().push({
                          ...l,
                          paid: l.price,
                          price: void 0,
                          from: d,
                          acquired: state.age,
                          played: 0,
                        }),
                        say(L("INSTRUMENTS_I_BOUGHT_FROM_FOR", { I: i(o(l)), O: o(l), D: d, USD: usd(l.price) })),
                        screen.classList.remove("open"),
                        notice(
                          L("INSTRUMENTS_YEAH_I_M_THE_CREATIVE"),
                          L("INSTRUMENTS_YOU_ARE_NOW_THE_OWNER", { I: i(o(l)), O: o(l) }),
                          null,
                          !0,
                        );
                    },
                  ],
                ],
              })
            );
            var l, d;
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function l() {
    if (!n().length) return openAssets();
    (sTitle.textContent = FL_I18N.L("INSTRUMENTS_INSTRUMENTS")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = openAssets),
      (sList.innerHTML = n()
        .map(
          (t, a) =>
            `<div class="row" data-my="${a}"><img src="${e(t.img)}" style="object-fit:contain"><div class="t"><b>${t.type} <em>(${t.finish})</em></b><span>${FL_I18N.L("INSTRUMENTS_OWNED", { D: d(t) })}</span></div>${CHEV}</div>`,
        )
        .join("")),
      sList.querySelectorAll("[data-my]").forEach(
        (t) =>
          (t.onclick = () =>
            (function (t) {
              (sTitle.textContent = t.type.toUpperCase()),
                (sSub.style.display = "none"),
                (sBack.innerHTML = BACK_ICON),
                (sBack.onclick = l);
              const a = {
                  play: "emoji/1f3b6.png",
                  donate: "stat-emoji/face-halo.png",
                  sell: "cars/ui-hand-waving.png",
                },
                i = (e, t, s) =>
                  `<div class="row" data-ia="${e}"><img src="${a[e]}" style="object-fit:contain"><div class="t"><b>${t}</b><span>${s}</span></div>${DOTS}</div>`;
              (sList.innerHTML =
                `<div class="row jv" data-ia="view"><img src="${e(t.img)}" style="object-fit:contain"><div class="t"><b>${t.type} <em>(${t.finish})</em></b><span>${FL_I18N.L("INSTRUMENTS_VIEW_YOUR", { TO_LOWER_CASE: t.type.toLowerCase() })}</span></div>${DOTS}</div><div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
                i("donate", FL_I18N.L("HEALTH_AND_DONATE"), L("HEALTH_AND_DONATE_IT_TO_CHARITY")) +
                i("play", FL_I18N.L("KID_EVENTS_PLAY"), L("INSTRUMENTS_PLAY_YOUR", { TO_LOWER_CASE: t.type.toLowerCase() })) +
                i("sell", FL_I18N.L("HOUSING_CARS_SELL"), L("MILEV_RAIDERS_SELL_IT"))),
                sList.querySelectorAll("[data-ia]").forEach(
                  (a) =>
                    (a.onclick = () =>
                      ({
                        view: () =>
                          (function (t) {
                            jCard({
                              tag: FL_I18N.L("INSTRUMENTS_INSTRUMENT"),
                              iconSrc: e(t.img),
                              title: t.type,
                              close: !0,
                              rows: [
                                [FL_I18N.L("INSTRUMENTS_FINISH"), t.finish],
                                [L("INSTRUMENTS_PURCHASED_FROM"), t.from || L("INSTRUMENTS_A_MUSIC_STORE")],
                                [L("INSTRUMENTS_PURCHASE_PRICE"), usd(t.paid || 0)],
                                [L("INSTRUMENTS_YEARS_OWNED"), Math.max(0, state.age - (t.acquired ?? state.age))],
                                [L("INSTRUMENTS_TIMES_PLAYED"), t.played || 0],
                              ],
                            });
                          })(t),
                        play: () =>
                          (function (e) {
                            s(e), (e.played = (e.played || 0) + 1);
                            const t = e.playedAge !== state.age;
                            e.playedAge = state.age;
                            const a = chance(Math.min(0.9, 0.35 + 0.04 * e.played));
                            (state.stats.Happiness = clamp(
                              state.stats.Happiness + (t ? rint(3, 7) : rint(0, 2)),
                            )),
                              t && chance(0.25) && (state.stats.Smarts = clamp(state.stats.Smarts + 1));
                            p(
                              a ? pickR(m) : L("INSTRUMENTS_NEEDS_PRACTICE"),
                              a
                                ? L("INSTRUMENTS_YOU_PLAYED_YOUR_AND_IT", { O: o(e) })
                                : L("INSTRUMENTS_YOU_PLAYED_YOUR_BUT_IT", { O: o(e) }),
                              L("INSTRUMENTS_I_PLAYED_MY", { O: o(e) }),
                            );
                          })(t),
                        donate: () =>
                          (function (e) {
                            iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("INSTRUMENTS_DONATE_YOUR_TO_CHARITY", { O: o(e) }), () => {
                              u(e),
                                (state.stats.Happiness = clamp(state.stats.Happiness + rint(2, 6))),
                                p(
                                  FL_I18N.L("HEALTH_AND_DONATED"),
                                  L("INSTRUMENTS_YOU_DONATED_YOUR_TO_A", { O: o(e) }),
                                  L("INSTRUMENTS_I_DONATED_MY_TO_CHARITY", { O: o(e) }),
                                );
                            });
                          })(t),
                        sell: () =>
                          (function (t) {
                            const a = Math.max(0, state.age - (t.acquired ?? state.age)),
                              s = Math.max(
                                1,
                                Math.round(
                                  (t.paid || 50) * Math.max(0.2, 0.55 + 0.2 * Math.random() - 0.03 * a),
                                ),
                              );
                            jCard({
                              tag: FL_I18N.L("INSTRUMENTS_INSTRUMENT"),
                              iconSrc: e(t.img),
                              title: L("INSTRUMENTS_SELL_INSTRUMENT"),
                              close: !0,
                              lead: `${FL_I18N.L("INSTRUMENTS_A_BUYER_IS_INTERESTED_IN", { O: o(t) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
                              rows: [[FL_I18N.L("WAR_AND_OFFER"), usd(s)]],
                              choices: [
                                [
                                  L("MILEV_RAIDERS_SELL_IT"),
                                  () => {
                                    u(t),
                                      (state.money += s),
                                      chaChing(),
                                      p(
                                        FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"),
                                        L("INSTRUMENTS_YOU_SOLD_YOUR_FOR", { O: o(t), USD: usd(s) }),
                                        L("INSTRUMENTS_I_SOLD_MY_FOR", { O: o(t), USD: usd(s) }),
                                      );
                                  },
                                ],
                                [L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => {}],
                              ],
                            });
                          })(t),
                      })[a.dataset.ia]()),
                ),
                (sList.scrollTop = 0),
                screen.classList.add("open");
            })(n()[+t.dataset.my])),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  const d = (e) => {
    const t = Math.max(0, state.age - (e.acquired ?? state.age));
    return t < 1 ? L("CHURCH_LESS_THAN_A_YEAR") : FL_I18N.L("CHURCH_YEAR", { T: t, VALUE: 1 === t ? "" : "s" });
  };
  const p = (e, t, a, s = !0) => {
      a && say(a),
        renderStats(),
        screen.classList.remove("open"),
        notice(e, t, s ? () => n().length && (screen.classList.add("open"), l()) : null, !0);
    },
    u = (e) => {
      const t = n().indexOf(e);
      t >= 0 && n().splice(t, 1);
    },
    m = [L("INSTRUMENTS_ROCK_ON"), FL_I18N.L("LIFE_AND_ENCORE"), L("INSTRUMENTS_MUSIC_TO_MY_EARS"), L("INSTRUMENTS_JAM_SESSION"), L("INSTRUMENTS_SWEET_MELODY")];
  const y = window.openShopping;
  window.openShopping = function () {
    const e = y.apply(this, arguments),
      t = sList.querySelector(`[data-soon="${CSS.escape(state.shops.music)}"]`);
    return t && (t.removeAttribute("data-soon"), (t.onclick = c)), e;
  };
  const h = window.openAssets;
  (window.openAssets = function () {
    const t = h.apply(this, arguments);
    if ("ASSETS" !== sTitle.textContent || !n().length) return t;
    const a = [...sList.querySelectorAll(".sec")].find((e) => "Misc." === e.textContent),
      s = [...n()].sort((e, t) => (t.paid || 0) - (e.paid || 0))[0],
      o = `<div class="sec">${FL_I18N.L("SPIRITS_AND_INSTRUMENTS")}</div><div class="row" id="instRow"><img src="${e(s.img)}" style="object-fit:contain"><div class="t"><b>${FL_I18N.L("SPIRITS_AND_INSTRUMENTS")}</b><span>${FL_I18N.L("INSTRUMENTS_INSTRUMENT_2", { LENGTH: n().length, VALUE: 1 === n().length ? "" : "s" })}</span></div>${CHEV}</div>`;
    a ? a.insertAdjacentHTML("beforebegin", o) : sList.insertAdjacentHTML("beforeend", o);
    const i = document.getElementById("instRow");
    return i && (i.onclick = l), t;
  }),
    (window.INSTRUMENTS = {
      openMusicStore: c,
      openInstruments: l,
      give: (e) => n().push({ acquired: state.age, played: 0, ...e }),
    });
})();
