/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = () =>
      (state.artTheft ||= { stash: [], heists: 0, caught: 0, sold: 0, earned: 0, notoriety: 0, uid: 0 }),
    t = (e) => `art/art-${e}.png`,
    a = "crime/artframe.png",
    o = "crime/burglary/policeman.png",
    n = `crime/art/${"fence"}.png`;
  const l = (e) => usd(Math.round(e)),
    r = "#8e44ad",
    i = new Set(),
    s = (e = [...i]) =>
      e.forEach((e) => {
        i.delete(e), "closed" !== e.state && e.close().catch(() => {});
      }),
    c = () =>
      clamp(
        Math.round(
          0.5 * state.stats.Smarts + ("crime" === state.talent ? 25 : 0) + Math.min(25, 5 * e().heists),
        ),
      ),
    d = {
      Landscape: [401, 411, 428, 429, 430, 431, 435, 439],
      Portrait: [403, 404, 405, 409, 410, 412, 416, 418, 425, 433],
      "Still Life": [400, 402, 421, 426, 427, 436],
      Abstract: [414, 417, 419, 423, 424, 434, 437, 438, 440],
      Animal: [413, 420, 422],
    },
    f = [
      FL_I18N.L("ARTTHEFT_MOONLIT"),
      FL_I18N.L("JOBS_AND_GOLDEN"),
      FL_I18N.L("FERTILITY_AND_SILENT"),
      FL_I18N.L("FAMILY_TREE_CRIMSON"),
      FL_I18N.L("LIFE_EVENTS_FORGOTTEN"),
      FL_I18N.L("JOBS_AND_BLUE"),
      FL_I18N.L("ARTTHEFT_WEEPING"),
      FL_I18N.L("AVATAR_AND_MIDNIGHT"),
      FL_I18N.L("ARTTHEFT_GILDED"),
      FL_I18N.L("FERTILITY_AND_BURNING"),
      FL_I18N.L("FERTILITY_AND_DISTANT"),
      FL_I18N.L("FERTILITY_AND_SLEEPING"),
      FL_I18N.L("FAMILY_TREE_WANDERING"),
      FL_I18N.L("FAMILY_TREE_VELVET"),
      FL_I18N.L("ARTTHEFT_SHATTERED"),
      FL_I18N.L("FAMILY_TREE_LAST"),
    ],
    h = {
      Landscape: [FL_I18N.L("FAMILY_TREE_ORCHARD"), FL_I18N.L("AVATAR_AND_HARBOR"), FL_I18N.L("FERTILITY_AND_MEADOW"), FL_I18N.L("FAMILY_TREE_TIDE"), FL_I18N.L("FERTILITY_AND_VALLEY"), FL_I18N.L("ARTTHEFT_CATHEDRAL"), FL_I18N.L("FAMILY_TREE_LIGHTHOUSE")],
      Portrait: [FL_I18N.L("SETUP_AND_DUCHESS"), FL_I18N.L("ARTTHEFT_DREAMER"), FL_I18N.L("FERTILITY_AND_WIDOW"), FL_I18N.L("JOBS_FISHERMAN"), FL_I18N.L("AVATAR_AND_SAILOR"), FL_I18N.L("JOBS_DANCER"), FL_I18N.L("FERTILITY_AND_STRANGER")],
      "Still Life": [FL_I18N.L("FERTILITY_AND_PEARS"), FL_I18N.L("ARTTHEFT_LANTERNS"), FL_I18N.L("ARTTHEFT_LILIES"), FL_I18N.L("ARTTHEFT_FEAST"), FL_I18N.L("ARTTHEFT_VASE"), FL_I18N.L("ARTTHEFT_CANDLE")],
      Abstract: [FL_I18N.L("ARTTHEFT_REVERIE"), FL_I18N.L("ARTTHEFT_WALTZ"), FL_I18N.L("ARTTHEFT_HOUR"), FL_I18N.L("ACCOUNT_MARKET_ECHO"), FL_I18N.L("ARTTHEFT_FRACTURE"), FL_I18N.L("ARTTHEFT_SILENCE")],
      Animal: [FL_I18N.L("ARTTHEFT_SPARROW"), FL_I18N.L("FERTILITY_AND_STAG"), FL_I18N.L("FERTILITY_AND_FOX"), FL_I18N.L("ARTTHEFT_HOUND"), FL_I18N.L("ARTTHEFT_HERON")],
    },
    u = [
      FL_I18N.L("ARTTHEFT_EMILIA_VALE"),
      FL_I18N.L("ARTTHEFT_HUGO_MARCHETTI"),
      FL_I18N.L("ARTTHEFT_INES_DOUBRAVA"),
      FL_I18N.L("ARTTHEFT_AURELIO_FENN"),
      FL_I18N.L("ARTTHEFT_CLARA_VOSS"),
      FL_I18N.L("ARTTHEFT_MATTHIAS_KREEL"),
      FL_I18N.L("ARTTHEFT_LUCIEN_BEAUMONT"),
      FL_I18N.L("ARTTHEFT_SOFIA_ARANDEL"),
      FL_I18N.L("ARTTHEFT_PIETER_VAN_HOLLIS"),
      FL_I18N.L("ARTTHEFT_YUKI_SARAKI"),
      FL_I18N.L("ARTTHEFT_ODILE_MARCHAND"),
      FL_I18N.L("ARTTHEFT_TEODOR_LISK"),
      FL_I18N.L("ARTTHEFT_ROSA_ALTAMIRA"),
      FL_I18N.L("ARTTHEFT_FELIX_GRAUMANN"),
      FL_I18N.L("ARTTHEFT_ANOUK_DEVRIES"),
      FL_I18N.L("ARTTHEFT_GIULIA_SARTORI"),
    ],
    m = [
      [FL_I18N.L("MUSICIAN_LEGENDARY"), 0.015, 15e6, 12e7],
      [FL_I18N.L("BUSINESSES_AND_RARE"), 0.07, 1e6, 8e6],
      [FL_I18N.L("ARTTHEFT_UNCOMMON"), 0.28, 15e4, 9e5],
      [FL_I18N.L("ACCOUNT_SECURITY_COMMON"), 1, 2e4, 15e4],
    ],
    p = (e) => e && "Legendary" === e.rarity,
    y = '<img class="rt-sash" src="ui/sash-famous.png" alt="Famous">';
  function g(t, a) {
    const o = any(Object.keys(d)),
      n = Math.random();
    let l = 0,
      r = m[3];
    if (a) r = m.find((e) => e[0] === a);
    else
      for (const e of m)
        if (((l += e[1] * ("Common" === e[0] ? 1 : 1 + t)), n < l)) {
          r = e;
          break;
        }
    return {
      id: ++e().uid,
      title: `${any(f)} ${any(h[o])}`,
      artist: any(u),
      year: rint(1480, 1985),
      style: o,
      sprite: any(d[o]),
      rarity: r[0],
      value: localPrice(1e3 * Math.round(rint(r[2], r[3]) / 1e3)),
    };
  }
  const b = "emoji/1f48e.png",
    v = (e) => e.img || t(e.sprite),
    w = (e) => "diamond" === e.kind,
    S = (e, t = e.length) =>
      `${e.length && e.every(w) ? "diamond" : e.some(w) ? "item" : "painting"}${1 === t ? "" : "s"}`,
    $ = (e) => {
      const t = e.filter(w).length,
        a = e.length - t,
        o = (e, t) => FL_I18N.L("ARTTHEFT_STOLEN", { E: e, T: t, VALUE: 1 === e ? "" : "s" });
      return [a ? o(a, "painting") : "", t ? o(t, "diamond") : ""].filter(Boolean).join(" and ");
    },
    k = [
      FL_I18N.L("ARTTHEFT_ROUND_BRILLIANT"),
      FL_I18N.L("ARTTHEFT_PRINCESS_CUT"),
      FL_I18N.L("ARTTHEFT_EMERALD_CUT"),
      "Pear-Shaped",
      FL_I18N.L("ARTTHEFT_CUSHION_CUT"),
      FL_I18N.L("ARTTHEFT_MARQUISE"),
      FL_I18N.L("ARTTHEFT_OVAL"),
      "Heart-Shaped",
      FL_I18N.L("ARTTHEFT_ASSCHER_CUT"),
    ];
  function M(t) {
    const a = Math.max(1, Math.round(1.3 * Math.sqrt(t / 1e5))),
      o = any(k);
    return {
      id: ++e().uid,
      kind: "diamond",
      img: b,
      title: FL_I18N.L("ARTTHEFT_CARAT_DIAMOND", { A: a, O: o }),
      cut: o,
      carats: a,
      rarity: t >= 5e7 ? FL_I18N.L("MUSICIAN_LEGENDARY") : t >= 1e7 ? FL_I18N.L("BUSINESSES_AND_RARE") : t >= 2e6 ? FL_I18N.L("ARTTHEFT_UNCOMMON") : FL_I18N.L("ACCOUNT_SECURITY_COMMON"),
      value: t,
    };
  }
  const x = 1e8;
  function R() {
    const e = rint(6, 9),
      t = 1e6 * Math.round((x + 4e8 * Math.pow(Math.random(), 1.4)) / 1e6),
      a = Array.from({ length: e }, () => Math.pow(Math.random(), 2) + 0.05),
      o = a.reduce((e, t) => e + t, 0),
      n = a.map((e) => Math.max(1e5, 1e5 * Math.round((t * e) / o / 1e5)));
    return (n[e - 1] = Math.max(1e5, t - n.slice(0, -1).reduce((e, t) => e + t, 0))), n.map(M);
  }
  const T = [
      { rooms: 6, ps: 6, cops: 2, copStep: 0.42, lasers: [0, 1], cams: [1, 2], guards: [0, 1] },
      { rooms: 7, ps: 8, cops: 2, copStep: 0.36, lasers: [1, 1], cams: [1, 2], guards: [1, 1] },
      { rooms: 8, ps: 10, cops: 3, copStep: 0.3, lasers: [1, 2], cams: [2, 2], guards: [1, 2] },
    ],
    C = [
      { col: "tgreen", time: 0 },
      { col: "tyellow", time: 60 },
      { col: "tred", time: 30 },
    ];
  function E() {
    const t = e();
    if (t.venues && t.venues.age === state.age && void 0 !== t.venues.list[0].time) return t.venues.list;
    const a = state.city || COUNTRIES[state.country][1],
      o = () => any(LAST),
      n = (e, t, a, o, n) => ({
        sec: e,
        name: t,
        img: a,
        blurb: o,
        ps: n,
        time: C[e].time,
        value: n.reduce((e, t) => e + t.value, 0),
      }),
      l = Array.from({ length: T[2].ps }, (e, t) => g(2, t < rint(2, 3) ? FL_I18N.L("MUSICIAN_LEGENDARY") : FL_I18N.L("BUSINESSES_AND_RARE"))),
      r = n(
        2,
        FL_I18N.L("ARTTHEFT_THE_COLLECTION", { O: o() }),
        "jobev/museum-main-wing.png",
        FL_I18N.L("ARTTHEFT_A_BILLIONAIRE_S_PRIVATE_MUSEUM"),
        l,
      ),
      i = Array.from({ length: T[1].ps }, () => g(1, chance(0.5) ? FL_I18N.L("BUSINESSES_AND_RARE") : FL_I18N.L("ARTTHEFT_UNCOMMON"))),
      s = r.value / 2 / i.reduce((e, t) => e + t.value, 0);
    i.forEach((e) => {
      (e.value = 1e3 * Math.round((e.value * s) / 1e3)),
        (e.rarity =
          e.value >= localPrice(1e6) ? FL_I18N.L("BUSINESSES_AND_RARE") : e.value >= localPrice(15e4) ? FL_I18N.L("ARTTHEFT_UNCOMMON") : FL_I18N.L("ACCOUNT_SECURITY_COMMON"));
    });
    const c = n(
        1,
        FL_I18N.L("ARTTHEFT_MUSEUM_OF_FINE_ART", { A: a }),
        "jobev/museum-east-wing.png",
        FL_I18N.L("ARTTHEFT_A_BUSY_MUSEUM_WITH_WHOLE"),
        i,
      ),
      d = [
        n(
          0,
          FL_I18N.L("ARTTHEFT_THE_GALLERY", { O: o() }),
          "jobev/secret-agent-art-gallery.png",
          FL_I18N.L("ARTTHEFT_A_SMALL_PRIVATE_GALLERY_TUCKED"),
          Array.from({ length: T[0].ps }, () => g(0, chance(0.6) ? FL_I18N.L("ACCOUNT_SECURITY_COMMON") : FL_I18N.L("ARTTHEFT_UNCOMMON"))),
        ),
        c,
        r,
      ];
    return (t.venues = { age: state.age, list: d }), d;
  }
  const A = [
      FL_I18N.L("ARTTHEFT_YOU_IMAGINE_YOUR_NAME_IN"),
      FL_I18N.L("ARTTHEFT_YOUR_HANDS_ARE_SHAKING_YOU"),
      FL_I18N.L("ARTTHEFT_A_SECURITY_GUARD_WAVES_AT"),
      FL_I18N.L("ARTTHEFT_YOU_REMEMBER_YOUR_MOTHER_DRAGGING"),
      FL_I18N.L("ARTTHEFT_THE_GETAWAY_DRIVER_TEXTS_U"),
      FL_I18N.L("ARTTHEFT_A_STREET_MAGICIAN_OUTSIDE_SAYS"),
      FL_I18N.L("ARTTHEFT_YOUR_HOROSCOPE_THIS_MORNING_SAID"),
      FL_I18N.L("ARTTHEFT_YOU_REALIZE_YOU_NEVER_PRACTICED"),
      FL_I18N.L("ARTTHEFT_YOU_SEE_A_POSTER_FOR"),
      FL_I18N.L("ARTTHEFT_A_PIGEON_STARES_AT_YOU"),
    ],
    I = [
      FL_I18N.L("ARTTHEFT_YOU_SPENT_A_WEEK_PRETENDING"),
      FL_I18N.L("ARTTHEFT_YOU_BOUGHT_A_MUSEUM_MEMBERSHIP"),
      FL_I18N.L("ARTTHEFT_A_JANITOR_TOLD_YOU_THE"),
      FL_I18N.L("ARTTHEFT_YOU_FOUND_THE_BLUEPRINTS_ON"),
    ],
    j = [
      FL_I18N.L("ARTTHEFT_THE_NEWS_IS_CALLING_IT"),
      FL_I18N.L("ARTTHEFT_POLICE_ARE_BAFFLED_THE_ONLY"),
      FL_I18N.L("ARTTHEFT_THE_MUSEUM_DIRECTOR_CRIED_ON"),
      FL_I18N.L("ARTTHEFT_ONLINE_SLEUTHS_ARE_ALREADY_ARGUING"),
    ],
    P = [
      FL_I18N.L("ARTTHEFT_YOU_BOUGHT_A_POSTCARD_OF"),
      FL_I18N.L("ARTTHEFT_YOU_BOUGHT_A_TOTE_BAG"),
      FL_I18N.L("ARTTHEFT_YOU_BOUGHT_A_TINY_REPLICA"),
    ];
  function L() {
    if (state.age < 18) return notice(FL_I18N.L("CRIME_AND_ART_THEFT"), FL_I18N.L("ARTTHEFT_YOU_RE_TOO_YOUNG_TO"), null, !0);
    const t = e();
    jCard({
      tag: FL_I18N.L("SETUP_AND_CRIME"),
      iconSrc: a,
      title: FL_I18N.L("CRIME_AND_ART_THEFT"),
      close: !0,
      lead: FL_I18N.L("ARTTHEFT_A_MASTERPIECE_A_LIFE_CHANGING"),
      rows: [
        [FL_I18N.L("ARTTHEFT_HEISTS_PULLED"), t.heists],
        [FL_I18N.L("ARTTHEFT_PAINTINGS_IN_YOUR_STASH"), t.stash.filter((e) => !w(e)).length],
        ...(t.earned ? [[FL_I18N.L("ARTTHEFT_EARNED_ON_THE_BLACK_MARKET"), l(t.earned)]] : []),
        ...(t.wanted ? [[FL_I18N.L("ARTTHEFT_FBI_MOST_WANTED"), `#${t.wanted.rank}`]] : []),
      ],
      bars: [
        [FL_I18N.L("ARTTHEFT_CRIME_SKILL"), c(), "#2fa03b"],
        [FL_I18N.L("CRIME_AND_NOTORIETY"), t.notoriety, r],
      ],
      choices: [
        [FL_I18N.L("ARTTHEFT_CASE_A_MUSEUM"), () => O()],
        [FL_I18N.L("ARTTHEFT_YOUR_STOLEN_ART", { LENGTH: t.stash.filter((e) => !w(e)).length }), () => Ye()],
        ...(t.wanted ? [[FL_I18N.L("ARTTHEFT_YOUR_WANTED_POSTER"), () => Le(!1, L)]] : []),
      ],
    });
  }
  function O() {
    const e = E().filter((e) => !e.robbed);
    if (!e.length)
      return notice(
        FL_I18N.L("CRIME_AND_ART_THEFT"),
        FL_I18N.L("ARTTHEFT_EVERY_MUSEUM_IN_TOWN_IS"),
        L,
        !0,
      );
    jCard({
      tag: FL_I18N.L("CRIME_AND_ART_THEFT"),
      iconSrc: "jobev/Museum.png",
      title: FL_I18N.L("ARTTHEFT_CHOOSE_A_TARGET"),
      close: L,
      lead: FL_I18N.L("ARTTHEFT_WHICH_COLLECTION_CATCHES_YOUR_EYE"),
      choices: e.map((e) => [e.name, () => B(e), C[e.sec].col]),
    });
  }
  function B(a) {
    const o = a.ps.slice().sort((e, t) => t.value - e.value)[0];
    jCard({
      tag: FL_I18N.L("CRIME_AND_ART_THEFT"),
      iconSrc: a.img,
      title: FL_I18N.L("ARTTHEFT_RISK_OVERVIEW"),
      close: () => O(),
      lead: `${a.name}<br><br>${a.blurb}<br><br><i>${any(I)}</i>`,
      rows: [
        [FL_I18N.L("ARTTHEFT_PAINTINGS_ON_DISPLAY"), a.ps.length],
        [FL_I18N.L("ARTTHEFT_ESTIMATED_HAUL"), l(a.value)],
        [FL_I18N.L("ARTTHEFT_STAR_PIECE"), `"${o.title}" (${o.rarity})`],
        [FL_I18N.L("ARTTHEFT_TIME_INSIDE"), a.time ? FL_I18N.L("ARTTHEFT_SECONDS", { TIME: a.time }) : FL_I18N.L("ARTTHEFT_NO_TIME_LIMIT")],
        [FL_I18N.L("ARTTHEFT_POTENTIAL_CONSEQUENCE"), FL_I18N.L("ARTTHEFT_CRIMINAL_CHARGES")],
      ],
      bars: [
        [FL_I18N.L("ARTTHEFT_CRIME_SKILL"), c(), "#2fa03b"],
        [FL_I18N.L("CRIME_AND_NOTORIETY"), e().notoriety, r],
      ],
      choices: [
        [
          FL_I18N.L("ARTTHEFT_SEE_THE_COLLECTION"),
          () =>
            (function (e) {
              ev.classList.remove("death18"),
                (ev.innerHTML = `<div class="jcw at"><div class="jm-x" id="atX" style="left:-14px;top:-14px">${X_RED}</div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("CRIME_AND_ART_THEFT")}</div>
      <h4><img src="art/ui-palette.png" alt=""><span>${FL_I18N.L("ARTTHEFT_THE_COLLECTION_2")}</span></h4><div class="lead">${e.name}</div>
      <div class="at-grid">${e.ps.map((e) => `<div class="at-card"><i class="at-frame"><img src="${t(e.sprite)}" alt=""></i><b>${e.title}</b><span>${e.artist}, ${e.year}</span>\n        <em class="at-r at-${e.rarity.toLowerCase()}">${e.rarity}</em><span class="at-v">${l(e.value)}</span></div>`).join("")}</div>
      <button class="jm-apply ev-btn" id="atGo">${FL_I18N.L("WAR_AND_BACK")}</button></div>`),
                (ev.style.overflow = "visible");
              const a = () => {
                evWrap.classList.remove("open"), (ev.style.overflow = "");
              };
              (document.getElementById("atX").onclick = a),
                (document.getElementById("atGo").onclick = () => {
                  play("choice"), a(), setTimeout(() => B(e), 80);
                }),
                evWrap.classList.add("open"),
                queueMicrotask(() => {
                  if (ev.scrollHeight > ev.clientHeight + 2) {
                    ev.style.setProperty("overflow", "auto", "important");
                    const e = document.getElementById("atX");
                    e && ((e.style.left = "6px"), (e.style.top = "6px"));
                  }
                });
            })(a),
        ],
        [
          FL_I18N.L("ARTTHEFT_BREAK_IN_TONIGHT"),
          () =>
            chance(0.55)
              ? (function (e) {
                  jCard({
                    tag: FL_I18N.L("CRIME_AND_ART_THEFT"),
                    iconSrc: "emoji/1f914.png",
                    title: FL_I18N.L("ARTTHEFT_A_SECOND_THOUGHT"),
                    lead: any(A),
                    choices: [
                      [FL_I18N.L("ARTTHEFT_TAKE_THE_RISK"), () => Ae(e)],
                      [FL_I18N.L("MILEV_GREENBERETS_WALK_AWAY"), () => W(e)],
                      [
                        FL_I18N.L("ARTTHEFT_VISIT_THE_GIFT_SHOP_INSTEAD"),
                        () => {
                          const e = localPrice(rint(8, 40));
                          (state.money = Math.max(0, state.money - e)),
                            fx({ Happiness: +rint(2, 5) }, ""),
                            renderStats();
                          const t = any(P);
                          say(t.replace(/^You /, "I ")),
                            notice(FL_I18N.L("ARTTHEFT_GIFT_SHOP"), `${t}<br><br>${FL_I18N.L("ARTTHEFT_IT_COST", { L: l(e) })}`, null, !0);
                        },
                      ],
                    ],
                  });
                })(a)
              : Ae(a),
        ],
        [FL_I18N.L("MILEV_GREENBERETS_WALK_AWAY"), () => W(a)],
      ],
    });
  }
  function W(e) {
    fx({ Happiness: +rint(1, 4) }, ""),
      say(FL_I18N.L("ARTTHEFT_I_THOUGHT_ABOUT_ROBBING_BUT", { NAME: e.name })),
      jCard({
        tag: FL_I18N.L("CRIME_AND_ART_THEFT"),
        iconSrc: "emoji/1f9d1.png",
        title: FL_I18N.L("ARTTHEFT_A_CHANGE_OF_HEART"),
        lead: FL_I18N.L("ARTTHEFT_YOU_LEFT_THE_ART_WHERE"),
        rows: [
          [FL_I18N.L("ARTTHEFT_ARTWORK_TAKEN"), FL_I18N.L("JOBS_NONE")],
          [FL_I18N.L("ARTTHEFT_MONEY_LOST"), l(0)],
          [FL_I18N.L("ARTTHEFT_FREEDOM"), FL_I18N.L("ARTTHEFT_PRICELESS")],
        ],
        bars: [[FL_I18N.L("LIFE_EVENTS_HAPPINESS"), state.stats.Happiness]],
        ok: () => {},
      });
  }
  const H = 9,
    G = 60,
    Y = 4,
    F = 30,
    D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] },
    N = { up: "down", down: "up", left: "right", right: "left" },
    V = { up: [Y, 0], down: [Y, H - 1], left: [0, Y], right: [H - 1, Y] },
    q = { up: [Y, 1], down: [Y, H - 2], left: [1, Y], right: [H - 2, Y] },
    U = [
      [2, 2],
      [6, 2],
      [2, 6],
      [6, 6],
      [3, 6],
      [5, 2],
    ],
    z = [
      FL_I18N.L("ARTTHEFT_MAIN_HALL"),
      FL_I18N.L("ARTTHEFT_EAST_WING"),
      FL_I18N.L("ARTTHEFT_WEST_WING"),
      FL_I18N.L("ARTTHEFT_NORTH_GALLERY"),
      FL_I18N.L("ARTTHEFT_SCULPTURE_HALL"),
      FL_I18N.L("ARTTHEFT_PORTRAIT_GALLERY"),
      FL_I18N.L("ARTTHEFT_MODERN_WING"),
      FL_I18N.L("ARTTHEFT_THE_VAULT"),
      FL_I18N.L("ARTTHEFT_RESTORATION_LAB"),
      FL_I18N.L("ARTTHEFT_RENAISSANCE_ROOM"),
      FL_I18N.L("ARTTHEFT_ARCHIVE"),
    ];
  function J(e) {
    const t = [2, 3, 5, 6].sort(() => Math.random() - 0.5),
      a = [];
    for (let o = 0; o < e; o++) {
      const e = t[o % 4],
        n = any(["row", "col", "sweep", "vsweep"]),
        l = rint(8, 13) / 10,
        r = rint(10, 16) / 10,
        i = 2 * Math.random();
      a.push(
        "row" === n
          ? { t: n, y: e, on: l, off: r, ph: i }
          : "col" === n
            ? { t: n, x: e, on: l, off: r, ph: i }
            : "sweep" === n
              ? { t: n, y: e, sp: rint(18, 26) / 10 }
              : { t: n, x: e, sp: rint(18, 26) / 10 },
      );
    }
    return a;
  }
  const X = [
      [0, 0, Math.PI / 4],
      [H - 1, 0, (3 * Math.PI) / 4],
      [0, H - 1, -Math.PI / 4],
      [H - 1, H - 1, (3 * -Math.PI) / 4],
    ],
    K = (e) =>
      X.slice()
        .sort(() => Math.random() - 0.5)
        .slice(0, e)
        .map(([e, t, a]) => ({
          x: e,
          y: t,
          base: a,
          amp: rint(55, 70) / 100,
          sp: rint(50, 75) / 100,
          ph: 6 * Math.random(),
        })),
    _ = (e) => [(e.x + 0.5 + 0.7 * Math.cos(e.base)) * G, (e.y + 0.5 + 0.7 * Math.sin(e.base)) * G],
    Q = (e, t) => e.base + e.amp * Math.sin(t * e.sp + e.ph),
    Z = 8 * G,
    ee = 0.15;
  function te(e) {
    const t = (t, a) =>
        t >= 1 &&
        a >= 1 &&
        t <= H - 2 &&
        a <= H - 2 &&
        !e.pillars.some(([e, o]) => e === t && o === a) &&
        !(e.block && e.block.has(he(t, a))),
      a = new Set([he(Y, Y)]),
      o = [[Y, Y]];
    for (; o.length; ) {
      const [e, n] = o.shift();
      for (const [l, r] of Object.values(D)) {
        const i = he(e + l, n + r);
        !a.has(i) && t(e + l, n + r) && (a.add(i), o.push([e + l, n + r]));
      }
    }
    return a;
  }
  function ae(e) {
    const t = T[e.sec],
      a = (e, t) => `${e},${t}`,
      o = { [a(1, 2)]: { c: 1, r: 2, lobby: !0, doors: {} } };
    for (; Object.keys(o).length < t.rooms; ) {
      const e = any(Object.values(o)),
        t = any(Object.keys(D)),
        n = e.c + D[t][0],
        l = e.r + D[t][1];
      n < 0 ||
        n > 2 ||
        l < 0 ||
        l > 2 ||
        o[a(n, l)] ||
        ((o[a(n, l)] = { c: n, r: l, doors: { [N[t]]: a(e.c, e.r) } }), (e.doors[t] = a(n, l)));
    }
    const n = Object.values(o);
    n.forEach((e) =>
      Object.keys(D).forEach((t) => {
        const n = o[a(e.c + D[t][0], e.r + D[t][1])];
        n && !e.doors[t] && chance(0.3) && ((e.doors[t] = a(n.c, n.r)), (n.doors[N[t]] = a(e.c, e.r)));
      }),
    );
    const l = z.slice().sort(() => Math.random() - 0.5);
    n.forEach((e, o) => {
      (e.id = a(e.c, e.r)),
        (e.name = e.lobby ? FL_I18N.L("ARTTHEFT_LOBBY") : l[o]),
        (e.pillars = e.lobby ? [] : U.filter(() => chance(0.3))),
        (e.ps = []),
        (e.lasers = J(e.lobby ? 1 : rint(...t.lasers))),
        (e.cams = e.lobby ? [] : K(rint(...t.cams))),
        (e.guards = []),
        (e.block = e.lobby
          ? new Set()
          : (function (e) {
              const t = new Set();
              for (let a = 0, o = 0; a < e && o < 80; o++) {
                const e = chance(0.5),
                  o = rint(2, 3),
                  n = rint(1, H - 2),
                  l = rint(1, H - 2),
                  r = [];
                for (let t = 0; t < o; t++) {
                  const a = e ? n + t : n,
                    o = e ? l : l + t;
                  if (a < 1 || o < 1 || a > H - 2 || o > H - 2 || a === Y || o === Y) {
                    r.length = 0;
                    break;
                  }
                  r.push(he(a, o));
                }
                r.length && (r.forEach((e) => t.add(e)), a++);
              }
              return t;
            })(rint(2, 3))),
        (e.reach = te(e));
    });
    const r = { [a(1, 2)]: 0 },
      i = [a(1, 2)];
    for (; i.length; ) {
      const e = i.shift();
      Object.values(o[e].doors).forEach((t) => {
        null == r[t] && ((r[t] = r[e] + 1), i.push(t));
      });
    }
    const s = n.filter((e) => !e.lobby).sort((e, t) => r[t.id] - r[e.id])[0];
    (s.exit = Object.keys(D).find((e) => !s.doors[e]) || "up"),
      n.forEach((e) => {
        e.lobby ||
          (function (e, t) {
            const a = Object.keys(e.doors)
                .map((e) => q[e])
                .concat(e.exit ? [q[e.exit]] : []),
              o = e.reach || te(e);
            for (let n = 0; t > 0 && n < 100; n++) {
              const n = rint(1, H - 2),
                l = rint(1, H - 2);
              !o.has(he(n, l)) ||
                a.some(([e, t]) => Math.abs(e - n) + Math.abs(t - l) < 3) ||
                e.guards.some((e) => e.x === n && e.y === l) ||
                (e.guards.push({
                  x: n,
                  y: l,
                  base: Math.atan2(Y - l, Y - n),
                  amp: rint(80, 130) / 100,
                  sp: rint(45, 70) / 100,
                  ph: 6 * Math.random(),
                }),
                t--);
            }
          })(e, rint(...t.guards));
      });
    const c = n.filter((e) => !e.lobby),
      d = new Set();
    return (
      e.ps.forEach((e, t) => {
        const a = c[t % c.length];
        let o, n;
        do {
          (o = rint(1, H - 2)), (n = rint(1, H - 2));
        } while (
          o === Y ||
          n === Y ||
          !a.reach.has(he(o, n)) ||
          a.guards.some((e) => e.x === o && e.y === n) ||
          d.has(`${a.id}:${o},${n}`)
        );
        d.add(`${a.id}:${o},${n}`), a.ps.push({ x: o, y: n, p: e, taken: !1 });
      }),
      { rooms: o, list: n, lobby: o[a(1, 2)], key: a }
    );
  }
  const oe = [
      FL_I18N.L("ARTTHEFT_SHOWROOM"),
      FL_I18N.L("ARTTHEFT_BRIDAL_SUITE"),
      FL_I18N.L("ARTTHEFT_WATCH_GALLERY"),
      FL_I18N.L("ARTTHEFT_APPRAISAL_ROOM"),
      FL_I18N.L("ARTTHEFT_SECURITY_OFFICE"),
      FL_I18N.L("BUSINESSES_AND_WORKSHOP"),
      FL_I18N.L("ARTTHEFT_MANAGER_S_OFFICE"),
      FL_I18N.L("ARTTHEFT_STOCK_ROOM"),
      FL_I18N.L("ARTTHEFT_DIAMOND_LOUNGE"),
      FL_I18N.L("ARTTHEFT_BACK_OFFICE"),
    ],
    ne = "prison/officer-m.png",
    le = 4.6 * G,
    re = 0.3,
    ie = 7,
    se = 4,
    ce = 30,
    de = 5,
    fe = 10,
    he = (e, t) => `${e},${t}`;
  function ue(e) {
    const t = (e, t) => `${e},${t}`,
      a = { [t(1, 2)]: { c: 1, r: 2, doors: {} } };
    for (; Object.keys(a).length < 8; ) {
      const e = any(Object.values(a)),
        o = any(Object.keys(D)),
        n = e.c + D[o][0],
        l = e.r + D[o][1];
      n < 0 ||
        n > 2 ||
        l < 0 ||
        l > 2 ||
        a[t(n, l)] ||
        ((a[t(n, l)] = { c: n, r: l, doors: { [N[o]]: t(e.c, e.r) } }), (e.doors[o] = t(n, l)));
    }
    const o = Object.values(a);
    o.forEach((e) =>
      Object.keys(D).forEach((o) => {
        const n = a[t(e.c + D[o][0], e.r + D[o][1])];
        n && !e.doors[o] && chance(0.25) && ((e.doors[o] = t(n.c, n.r)), (n.doors[N[o]] = t(e.c, e.r)));
      }),
    );
    const n = oe.slice().sort(() => Math.random() - 0.5);
    o.forEach((e) => {
      e.id = t(e.c, e.r);
    });
    const l = a[t(1, 2)];
    l.doors.down = "lobby";
    const r = { [l.id]: 0 },
      i = [l.id];
    for (; i.length; ) {
      const e = i.shift();
      Object.values(a[e].doors).forEach((t) => {
        a[t] && null == r[t] && ((r[t] = r[e] + 1), i.push(t));
      });
    }
    const s = o.filter((e) => e !== l).sort((e, t) => r[t.id] - r[e.id]),
      c = s[0],
      d = { [c.id]: 0 },
      f = [c.id];
    for (; f.length; ) {
      const e = f.shift();
      Object.values(a[e].doors).forEach((t) => {
        a[t] && null == d[t] && ((d[t] = d[e] + 1), f.push(t));
      });
    }
    const h = o
      .filter((e) => e !== c && e !== l && Object.keys(D).some((t) => !e.doors[t]))
      .sort((e, t) => d[t.id] - d[e.id])[0];
    o.forEach((e, t) => {
      (e.name = e === l ? FL_I18N.L("ARTTHEFT_TELLER_OFFICE") : e === c ? FL_I18N.L("ARTTHEFT_VAULT_ROOM") : n[t]),
        (e.ps = []),
        (e.cams = []),
        (e.guards = []),
        (e.pillars = U.filter(() => chance(0.5))),
        (e.lasers = e === c ? J(2) : []),
        e !== c && chance(0.45) && (e.cams = K(1));
      const a = Object.keys(e.doors).map((e) => q[e]);
      for (let t = e === c ? 0 : 1, o = 0; t > 0 && o < 80; o++) {
        const o = rint(1, H - 2),
          n = rint(1, H - 2);
        e.pillars.some(([e, t]) => e === o && t === n) ||
          a.some(([e, t]) => Math.abs(e - o) + Math.abs(t - n) < 3) ||
          e.guards.some((e) => e.x === o && e.y === n) ||
          (e.guards.push({
            x: o,
            y: n,
            base: Math.atan2(Y - n, Y - o),
            amp: rint(80, 130) / 100,
            sp: rint(45, 70) / 100,
            ph: 6 * Math.random(),
          }),
          t--);
      }
    }),
      (c.vault = Object.keys(D).find((e) => !c.doors[e]) || "up"),
      (c.cams = (function ([e, t]) {
        let a = null,
          o = 0;
        for (let n = 0; n < 80; n++) {
          const n = K(2).map((e) => ({ ...e, sp: rint(28, 45) / 100, amp: rint(55, 80) / 100 }));
          let l = 0,
            r = 0,
            i = 0;
          for (let a = 0; a < 400; a++)
            n.some((o) => me(o, e, t, 0.1 * a)) ? (l++, (r = 0)) : ((r += 0.1), (i = Math.max(i, r)));
          const s = l / 400;
          if (s >= 0.15 && s <= 0.45 && i >= 2.5) return n;
          s <= 0.6 && i > o && ((a = n), (o = i));
        }
        return a || K(1);
      })(q[c.vault]));
    const u = q[c.vault];
    for (const e of U.slice().sort(() => Math.random() - 0.5)) {
      if (c.pillars.length >= 2) break;
      !c.pillars.some((t) => t[0] === e[0] && t[1] === e[1]) &&
        Math.abs(e[0] - u[0]) + Math.abs(e[1] - u[1]) > 1 &&
        c.pillars.push(e);
    }
    h && (h.exit = Object.keys(D).find((e) => !h.doors[e])),
      o
        .filter((e) => e !== l && e !== c && e !== h)
        .sort(() => Math.random() - 0.5)
        .slice(0, rint(2, 3))
        .forEach((e) =>
          (function (e, t) {
            const a = !(!e.doors.left && !e.doors.right && (e.doors.up || e.doors.down)),
              o = a ? ["up", "down"] : ["left", "right"];
            Object.assign(e, {
              kind: "hall",
              name: any(pe),
              horiz: a,
              pillars: [],
              cams: [],
              guards: [],
              lasers: [],
              portals: {},
              through: {},
              block: new Set(),
            });
            for (let t = 1; t < H - 1; t++)
              for (let o = 1; o < H - 1; o++) (a ? t !== Y : o !== Y) && e.block.add(he(o, t));
            o.forEach((o) => {
              const n = "up" === o || "left" === o ? -1 : 1,
                l = [2, 4, 6].map((e) => (a ? [e, Y + n] : [Y + n, e])),
                r = e.doors[o] ? any(l) : null;
              l.forEach(([n, l]) => {
                const i = a ? [n, Y] : [Y, l];
                if (r && r[0] === n && r[1] === l)
                  (e.portals[he(n, l)] = { to: e.doors[o], side: o, corridor: i }), (e.through[o] = i);
                else {
                  const a = (function (e, t) {
                    const a = chance(0.5);
                    return {
                      id: "office" + ++ge,
                      kind: "office",
                      name: any(ye),
                      doors: { down: e.id },
                      back: t,
                      pillars: [],
                      cams: [],
                      guards: [],
                      lasers: [],
                      ps: [],
                      block: new Set([he(3, 2), he(4, 2), he(5, 2), he(1, 1), he(7, 1), he(7, 7)]),
                      worker: chance(0.5)
                        ? {
                            x: 4,
                            y: 1,
                            female: a,
                            face: npcFace(
                              randomLook(a ? "f" : "m", 30),
                              a ? "f" : "m",
                              rint(22, 60),
                              "happy",
                            ),
                          }
                        : null,
                    };
                  })(e, i);
                  (t[a.id] = a), (e.portals[he(n, l)] = { to: a.id, side: o, corridor: i, office: !0 });
                }
              });
            });
          })(e, a),
        );
    const m = {
        id: "lobby",
        kind: "lobby",
        lobby: !0,
        public: !0,
        name: FL_I18N.L("ARTTHEFT_BANK_LOBBY"),
        doors: { up: l.id, left: "restroom" },
        pillars: [],
        guards: [],
        lasers: [],
        ps: [],
        cams: [{ x: H - 1, y: 0, base: (3 * Math.PI) / 4, amp: 0, sp: 0, ph: 0, track: !0 }],
        block: new Set([...[1, 2, 3, 5, 6, 7].flatMap((e) => [he(e, 1), he(e, 2)]), he(2, 5), he(6, 5)]),
      },
      p = () => {
        const e = chance(0.5) ? "f" : "m";
        return npcFace(randomLook(e, 35), e, rint(20, 75), "happy");
      };
    m.npcs = [
      { x: 2, y: 1, face: p(), still: !0 },
      { x: 6, y: 1, face: p(), still: !0 },
      { x: 7, y: 6, guard: !0, still: !0 },
      ...[
        [3, 4],
        [6, 3],
        [1, 6],
      ]
        .sort(() => Math.random() - 0.5)
        .slice(0, rint(2, 3))
        .map(([e, t]) => ({ x: e, y: t, face: p() })),
    ];
    const y = {
      id: "restroom",
      kind: "restroom",
      public: !0,
      name: FL_I18N.L("ARTTHEFT_RESTROOM"),
      doors: { right: "lobby" },
      pillars: [],
      cams: [],
      guards: [],
      lasers: [],
      ps: [],
      stalls: [
        [2, 1],
        [4, 1],
        [6, 1],
      ],
      opened: [!1, !1, !1],
      block: new Set([...[1, 3, 5, 7].flatMap((e) => [he(e, 1), he(e, 2)]), he(2, 7), he(3, 7), he(4, 7)]),
    };
    (y.occ = y.stalls.map(() => {
      return chance(0.4)
        ? {
            female: "f" === (e = chance(0.5) ? "f" : "m"),
            face: npcFace(randomLook(e, 35), e, rint(20, 75), "happy"),
          }
        : null;
      var e;
    })),
      y.occ.every(Boolean) && (y.occ[rint(0, 2)] = null);
    const g = new Set(),
      b = new Set(),
      v = [[0, 3]],
      w = (e, t) => [1 + 2 * e, 1 + 2 * t];
    for (g.add(he(...w(0, 3))), b.add("0,3"); v.length; ) {
      const [e, t] = v[v.length - 1],
        a = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]
          .map(([a, o]) => [e + a, t + o])
          .filter(([e, t]) => e >= 0 && t >= 0 && e < 4 && t < 4 && !b.has(`${e},${t}`));
      if (!a.length) {
        v.pop();
        continue;
      }
      const [o, n] = any(a),
        [l, r] = w(e, t),
        [i, s] = w(o, n);
      g.add(he((l + i) / 2, (r + s) / 2)), g.add(he(i, s)), b.add(`${o},${n}`), v.push([o, n]);
    }
    for (let e = 0; e < 3; e++) {
      const e = rint(1, 7),
        t = rint(1, 7);
      (e + t) % 2 == 1 && g.add(he(e, t));
    }
    const S = new Set();
    for (let e = 0; e < H; e++) for (let t = 0; t < H; t++) g.has(he(t, e)) || S.add(he(t, e));
    const $ = [];
    for (let e = 0; e < 4; e++)
      for (let t = 0; t < 4; t++) {
        const [a, o] = w(t, e);
        (0 === t && 3 === e) || $.push([a, o]);
      }
    const k = $.filter(
        ([e, t]) =>
          1 ===
          [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ].filter(([a, o]) => ((e, t) => g.has(he(e, t)))(e + a, t + o)).length,
      ),
      M = ([e, t]) => Math.abs(e - 1) + Math.abs(t - 7),
      x = [...k.sort((e, t) => M(t) - M(e)), ...$.sort((e, t) => M(t) - M(e))]
        .filter((e, t, a) => a.findIndex((t) => t[0] === e[0] && t[1] === e[1]) === t)
        .slice(0, 3),
      R = Object.values(c.doors)
        .map((e) => a[e])
        .filter((e) => e && e !== l),
      T = any(R.length ? R : s.slice(1));
    (T.guards = []), (T.cams = []);
    const C = o.filter((e) => e !== c && e !== T).sort(() => Math.random() - 0.5),
      E = [T, ...C].slice(0, x.length).sort(() => Math.random() - 0.5),
      A = {};
    x.forEach(([e, t], a) => {
      A[he(e, t)] = E[a].id;
    });
    const I = {
      id: "vents",
      kind: "vents",
      name: FL_I18N.L("ARTTHEFT_AIR_DUCTS"),
      doors: {},
      pillars: [],
      cams: [],
      guards: [],
      lasers: [],
      ps: [],
      block: S,
      grates: A,
      start: w(0, 3),
    };
    return (
      Object.assign(a, { lobby: m, restroom: y, vents: I }), { rooms: a, list: o, lobby: m, entry: l, key: t }
    );
  }
  function me(e, t, a, o) {
    const [n, l] = _(e),
      r = (t + 0.5) * G,
      i = (a + 0.5) * G,
      s = Math.hypot(r - n, i - l);
    if (s > Z) return !1;
    let c = Math.abs(Math.atan2(i - l, r - n) - Q(e, o)) % (2 * Math.PI);
    return c > Math.PI && (c = 2 * Math.PI - c), c <= ee + Math.atan((0.35 * G) / Math.max(s, 1));
  }
  const pe = [FL_I18N.L("ARTTHEFT_EAST_HALLWAY"), FL_I18N.L("ARTTHEFT_WEST_HALLWAY"), FL_I18N.L("ARTTHEFT_STAFF_CORRIDOR"), FL_I18N.L("ARTTHEFT_OFFICE_HALLWAY"), FL_I18N.L("ARTTHEFT_BACK_HALLWAY")],
    ye = [
      FL_I18N.L("ARTTHEFT_ACCOUNTS_OFFICE"),
      FL_I18N.L("ARTTHEFT_HR_OFFICE"),
      FL_I18N.L("ARTTHEFT_SUPPLY_CLOSET"),
      FL_I18N.L("ARTTHEFT_RECORDS_OFFICE"),
      FL_I18N.L("ARTTHEFT_COPY_ROOM"),
      FL_I18N.L("ARTTHEFT_BREAK_ROOM"),
      FL_I18N.L("ARTTHEFT_PAYROLL_OFFICE"),
      FL_I18N.L("ARTTHEFT_IT_OFFICE"),
    ];
  let ge = 0;
  const be = {},
    ve = (e) => (be[e] ||= fetch(`sounds/${e}`).then((e) => e.arrayBuffer())),
    we = { vol() {}, rate() {}, stop() {} };
  function Se() {
    try {
      const e = (() => {
          const e = new (window.AudioContext || window.webkitAudioContext)();
          return i.add(e), e;
        })(),
        t = e.createGain();
      t.connect(e.destination);
      const a = {},
        o = (t) => (a[t] ||= ve(t).then((t) => e.decodeAudioData(t.slice(0))));
      let n = !1;
      const l = (a, l = 0, r = 1) => {
          const i = e.createGain();
          (i.gain.value = l), i.connect(t);
          let s = null,
            c = !1;
          return (
            o(a)
              .then((t) => {
                c ||
                  n ||
                  ((s = e.createBufferSource()),
                  (s.buffer = t),
                  (s.loop = !0),
                  (s.playbackRate.value = r),
                  s.connect(i),
                  s.start(0, Math.random() * t.duration));
              })
              .catch(() => {}),
            {
              vol(t, a = 0.08) {
                n || i.gain.setTargetAtTime(t, e.currentTime, a);
              },
              rate(t) {
                s && s.playbackRate.setTargetAtTime(t, e.currentTime, 0.1);
              },
              stop(t = 0.4) {
                (c = !0),
                  n ||
                    (i.gain.setTargetAtTime(0, e.currentTime, t / 3),
                    setTimeout(
                      () => {
                        try {
                          s && s.stop();
                        } catch {}
                      },
                      1e3 * t + 150,
                    ));
              },
            }
          );
        },
        r = (a, l = 1, r = 1, i = 0, s, c = 0) =>
          o(a)
            .then((a) => {
              if (n) return;
              const o = e.createBufferSource(),
                d = e.createGain(),
                f = e.currentTime + Math.max(0, i);
              (o.buffer = a),
                (o.playbackRate.value = r),
                (d.gain.value = l),
                s && (d.gain.setValueAtTime(l, f + 0.8 * s), d.gain.linearRampToValueAtTime(0, f + s)),
                o.connect(d),
                d.connect(t),
                o.start(f, Math.min(c, a.duration - 0.05), s);
            })
            .catch(() => {});
      return {
        ctx: e,
        loop: l,
        one: r,
        get: o,
        off() {
          n ||
            ((n = !0),
            t.gain.setTargetAtTime(0, e.currentTime, 0.05),
            setTimeout(() => e.close().catch(() => {}), 300));
        },
      };
    } catch {
      return { ctx: null, loop: () => we, one() {}, get() {}, off() {} };
    }
  }
  const $e = {
    restroom: ["tone-restroom.mp3", 1, 0.35],
    vents: ["tone-vents.mp3", 1, 0.55],
    inner: ["tone-vault.mp3", 1, 0.45],
    lobby: ["tone-room2.mp3", 1.08, 0.4],
  };
  function ke() {
    const e = Se();
    let t = null;
    return {
      set(a) {
        const [o, n, l] = (function (e) {
            if ($e[e.kind]) return $e[e.kind];
            let t = 0;
            for (const a of String(e.id)) t = (31 * t + a.charCodeAt(0)) >>> 0;
            return [
              ["tone-room1.mp3", "tone-room2.mp3", "tone-room3.mp3"][t % 3],
              0.85 + (t % 7) * 0.04,
              0.35,
            ];
          })(a),
          r = t;
        (t = e.loop(o, 0, n)), t.vol(l, 0.4), r && r.stop(1.2);
      },
      off: () => e.off(),
    };
  }
  let Me = null;
  function xe() {
    Me || ((Me = Se()), Me.loop("siren.mp3", 0).vol(0.3, 0.3));
  }
  const Re = () => {
    Me && (Me.off(), (Me = null));
  };
  function Te(e = 20, t = !0) {
    const a = Se(),
      o = a.loop("tension-bass.mp3"),
      n = t ? a.loop("clock-tick.mp3") : we;
    o.vol(0.55, e / 3), n.vol(0.3, 0.3);
    let l = 0.6,
      r = !1;
    return (
      a.get("heartbeat.mp3"),
      {
        update(t) {
          if (r || !a.ctx) return;
          const o = a.ctx.currentTime,
            n = Math.min(1, Math.max(0, 1 - Math.max(0, t) / e)),
            i = 62 + 80 * n,
            s = 0.35 + 0.55 * n;
          for (l < o - 1 && (l = o); l < o + 0.1; )
            a.one("heartbeat.mp3", s, 1, l - o), (l += Math.max(0.3, 60 / i));
        },
        tick(e) {
          e && (n.vol(0.6, 0.1), n.rate(1.15));
        },
        off() {
          (r = !0), a.off();
        },
      }
    );
  }
  const Ce = () => {
      phoneEl.querySelector(".at-red") ||
        phoneEl.insertAdjacentHTML("beforeend", '<div class="at-red"></div>');
    },
    Ee = () => phoneEl.querySelectorAll(".at-red").forEach((e) => e.remove());
  function Ae(n) {
    screen.classList.remove("open"), mischief();
    const r = !!n.bank,
      c = r ? ce : (n.time ?? F),
      d = !r && !c,
      f = T[n.sec],
      h = r ? ue() : ae(n),
      u = [];
    let m = h.lobby,
      y = { x: q.down[0], y: q.down[1] },
      g = performance.now(),
      v = 0,
      S = !1,
      $ = !1,
      k = 0,
      M = 0,
      x = 0,
      R = 0,
      C = 0,
      E = r
        ? FL_I18N.L("ARTTHEFT_ACT_NATURAL_SLIP_INTO_THE")
        : (d ? FL_I18N.L("ARTTHEFT_NO_CLOCK_HERE_SO_TAKE") : FL_I18N.L("ARTTHEFT_GRAB_WHAT_YOU_CAN_IN", { C: c })) +
          FL_I18N.L("ARTTHEFT_SNEAK_BEHIND_WALLS_AND_STAY"),
      A = !1,
      I = 0,
      j = 3,
      P = !1,
      L = 0,
      O = !1,
      B = !1,
      W = 0,
      U = !1,
      z = 0,
      J = 0,
      X = 0,
      K = !1,
      oe = 0,
      me = null,
      pe = 0,
      ye = 0,
      ge = 0,
      be = null,
      ve = 0;
    const we = () => {
        be ||
          (be = (function () {
            const e = Se();
            e.loop("helicopter.mp3").vol(0.28, 1.5);
            let t = !1,
              a = null;
            const o = () => {
              if (t) return;
              const n = 1.2 + 1.6 * Math.random();
              e.one("radio-ping.mp3", 0.5),
                e.one("radio-static.mp3", 0.3, 1, 0.12, n, 7 * Math.random()),
                e.one("radio-ping.mp3", 0.45, 1.1, n + 0.2),
                (a = setTimeout(o, 1e3 * (n + 3 + 4 * Math.random())));
            };
            return (
              (a = setTimeout(o, 900)),
              {
                off() {
                  (t = !0), clearTimeout(a), e.off();
                },
              }
            );
          })());
      },
      $e = {},
      Me = (function () {
        const e = Se(),
          t = e.loop("drill.mp3"),
          a = e.loop("lock-riser.mp3");
        return {
          drill: (e) => t.vol(2.6 * e),
          hiss() {},
          cough: (t) => e.one(`cough-${t ? "f" : "m"}${rint(1, 2)}.mp3`, 0.9, 0.95 + 0.1 * Math.random()),
          clank() {},
          creak() {},
          latch() {},
          lock: (e) => {
            a.vol(e > 0 ? 0.15 + 0.5 * e : 0, 0.1), a.rate(0.85 + 0.5 * e);
          },
          beep: (t) => e.one("lock-beep.mp3", 0.32, 0.9 + (t - 700) / 1600, 0, 0.16),
          crawl: () => e.one("crawl.mp3", 0.7, 0.85 + 0.35 * Math.random()),
          duct: () =>
            e.one(
              "duct-creak.mp3",
              0.4,
              0.8 + 0.4 * Math.random(),
              0,
              1.4 + Math.random(),
              5 * Math.random(),
            ),
          off: () => e.off(),
        };
      })(),
      Ae = (e) => (W ? (e < W ? W - e : Math.max(0, fe - z)) : 1 / 0);
    let je = 0,
      Pe = 0,
      Le = null,
      Be = null;
    const He = [],
      Ge = (e, t, a, o, n = 7) => {
        for (let l = 0; l < a; l++) {
          const a = Math.random() * Math.PI * 2,
            l = n * (0.4 + Math.random());
          He.push({
            x: e,
            y: t,
            vx: Math.cos(a) * l,
            vy: Math.sin(a) * l - 2,
            life: 1,
            decay: 0.025 + 0.025 * Math.random(),
            col: any(o),
            r: 2 + 4 * Math.random(),
          });
        }
      },
      Ye = new Set([m.id]),
      Fe = [];
    ev.classList.remove("death18"),
      (ev.innerHTML = `<div class="jcw at-heist"><div class="jm-tag" style="margin-top:12px">${r ? FL_I18N.L("CRIME_AND_JEWEL_HEIST") : FL_I18N.L("CRIME_AND_ART_THEFT")}</div>
      <div class="at-hud"><b id="atTime">${r || d ? "" : c + "s"}</b><span id="atRoom"></span><span id="atGot"></span></div>
      <div class="at-play"><canvas class="at-board" width="${H * G}" height="${H * G}"></canvas></div>
      <div class="at-msg" id="atMsg"></div>
      <div class="esc-pad" style="background-image:url(prison/esc/${phoneEl.classList.contains("dark") ? "pad-dm" : "pad"}.png)">
        <img data-d="up" src="prison/esc/btn-up.png" alt="Up"><img data-d="left" src="prison/esc/btn-left.png" alt="Left">
        <img data-d="right" src="prison/esc/btn-right.png" alt="Right"><img data-d="down" src="prison/esc/btn-down.png" alt="Down"></div>
      <div class="esc-give" id="atAbort">${FL_I18N.L("ARTTHEFT_ABORT_THE_HEIST")}</div></div>`),
      (ev.style.overflow = "");
    const De = ev.querySelector(".at-board"),
      Ne = De.getContext("2d"),
      Ve = {};
    n.ps.forEach((e) => {
      Ve[e.sprite] || ((Ve[e.sprite] = new Image()), (Ve[e.sprite].src = t(e.sprite)));
    });
    const qe = new Image();
    qe.src = "crime/burglary/Exit.png";
    const Ue = new Image();
    Ue.src = o;
    const ze = new Image(),
      Je = new Image(),
      Xe = new Image();
    (ze.src = b), (Je.src = "jobev/vault.png"), (Xe.src = ne);
    const _e = document.querySelector(".phone > .profile canvas.avatar"),
      Qe = () => (performance.now() - g) / 1e3,
      Ze = (e, t, a) =>
        Object.keys(V).find(
          (o) => V[o][0] === t && V[o][1] === a && (e.doors[o] || e.exit === o || (e.lobby && "down" === o)),
        ),
      et = (e, t, a) =>
        t < 0 ||
        a < 0 ||
        t >= H ||
        a >= H ||
        ((0 === t || 0 === a || t === H - 1 || a === H - 1) && !Ze(e, t, a)) ||
        e.pillars.some(([e, o]) => e === t && o === a) ||
        !(!e.block || !e.block.has(he(t, a))),
      tt = (e, t) => {
        if ("row" === e.t || "col" === e.t) {
          const a = e.on + e.off,
            o = (t + e.ph) % a;
          if (o >= e.on) return o > a - 0.35 ? "warn" : null;
          const n = [];
          for (let t = 1; t < H - 1; t++) n.push("row" === e.t ? [t, e.y] : [e.x, t]);
          return n;
        }
        const a = H - 3,
          o = (t * e.sp) % (2 * a),
          n = 1 + Math.round(o <= a ? o : 2 * a - o);
        return [-1, 0, 1].map((t) => ("sweep" === e.t ? [n, e.y + t] : [e.x + t, n]));
      },
      at = (e, t, a, o = Z) => {
        for (let n = G / 2; n < o; n += G / 8) {
          const o = Math.floor((e + Math.cos(a) * n) / G),
            l = Math.floor((t + Math.sin(a) * n) / G);
          if (
            o < 1 ||
            l < 1 ||
            o > H - 2 ||
            l > H - 2 ||
            m.pillars.some(([e, t]) => e === o && t === l) ||
            (!m.bg && m.block && m.block.has(he(o, l)))
          )
            return n;
        }
        return o;
      },
      ot = () => [
        ...m.cams.map((e) => ({ c: e, eye: _(e), range: Z, half: ee })),
        ...m.guards.map((e) => ({
          c: e,
          eye: [(e.x + 0.5) * G, (e.y + 0.5) * G],
          range: le,
          half: re,
          guard: !0,
        })),
      ],
      nt = (e, t, a, o, n, l, i, s) => {
        if (A || m.public || s - v <= (r ? 1.3 : 0.7)) return !1;
        const c = (l + 0.5) * G,
          d = (i + 0.5) * G,
          f = Math.hypot(c - t, d - a),
          h = Math.atan2(d - a, c - t);
        if (f > o) return !1;
        let u = Math.abs(h - Q(e, s)) % (2 * Math.PI);
        return (
          u > Math.PI && (u = 2 * Math.PI - u),
          u <= n + Math.atan((0.35 * G) / Math.max(f, 1)) && f < at(t, a, h, o) + 0.4 * G
        );
      },
      lt = (e, t, a) => ot().find(({ c: o, eye: [n, l], range: r, half: i }) => nt(o, n, l, r, i, e, t, a)),
      rt = (e, t) => nt(e, (e.x + 0.5) * G, (e.y + 0.5) * G, le, re, y.x, y.y, t);
    const it = (e, t, a) =>
        !A &&
        a - v > 0.7 &&
        m.lasers.some((o) => {
          const n = tt(o, a);
          return Array.isArray(n) && n.some(([a, o]) => a === e && o === t);
        }),
      st = (e) => {
        const t = new Audio(`sounds/a16_snd${e}.wav`);
        (t.volume = e.startsWith("Footstep") ? 0.5 : 1), t.play().catch(() => {});
      },
      ct = [],
      dt = (e, t = 1) => {
        const a = new Audio(`sounds/${e}`);
        (a.volume = t), a.play().catch(() => {}), ct.push(a);
      };
    function ft(e, t, a, o, n) {
      const l = new Set([`${t},${a}`]),
        r = [[t, a, null]];
      for (; r.length; ) {
        const [t, a, i] = r.shift();
        if (t === o && a === n) return i || [t, a];
        for (const [o, n] of Object.values(D)) {
          const s = t + o,
            c = a + n,
            d = `${s},${c}`;
          l.has(d) || et(e, s, c) || (l.add(d), r.push([s, c, i || [s, c]]));
        }
      }
      return [t, a];
    }
    function ht() {
      const e = Qe();
      if (
        (Fe.forEach((t) => {
          if (t.wait > e) return;
          const a = h.rooms[t.room];
          if (t.room === m.id) return void ([t.x, t.y] = ft(a, t.x, t.y, y.x, y.y));
          const o = (function (e, t) {
              const a = { [e]: null },
                o = [e],
                n = (e) => {
                  const t = h.rooms[e];
                  return Object.values(t.doors)
                    .concat(t.portals ? Object.values(t.portals).map((e) => e.to) : [])
                    .filter((e) => h.rooms[e]);
                };
              for (; o.length; ) {
                const e = o.shift();
                if (e === t) break;
                n(e).forEach((t) => {
                  t in a || ((a[t] = e), o.push(t));
                });
              }
              let l = t;
              for (; a[l] && a[l] !== e; ) l = a[l];
              return l;
            })(t.room, m.id),
            n = h.rooms[o],
            l = a.portals && Object.values(a.portals).find((e) => e.to === o),
            r = Object.keys(a.doors).find((e) => a.doors[e] === o);
          let i, s;
          if (l)
            (i = l.corridor), (s = l.office ? q.down : (n.through && n.through[N[l.side]]) || q[N[l.side]]);
          else {
            if (!r) return;
            (i = V[r]), (s = "office" === a.kind ? a.back : (n.through && n.through[N[r]]) || q[N[r]]);
          }
          if (t.x === i[0] && t.y === i[1]) return (t.room = o), void ([t.x, t.y] = s);
          [t.x, t.y] = ft(a, t.x, t.y, ...i);
        }),
        !A && Fe.some((e) => e.room === m.id && e.x === y.x && e.y === y.y))
      )
        return Ht("caught");
      const t = Qe();
      Fe.some((e) => e.room === m.id) && t > C && (st("StopMan"), (C = t + rint(25, 35) / 10));
    }
    function ut(t) {
      k = 0.55;
      const a = t && !t.guard && !t.worker;
      if (a) {
        const t = e();
        t.camSeen = (t.camSeen || 0) + 1;
      }
      t && t.guard && Qe() > C && (st("StopMan"), (C = Qe() + 3));
      const o = (e, t) => {
        for (; e > 0; e--)
          Fe.push({ room: h.lobby.id, x: V.down[0], y: V.down[1], wait: Qe() + t + 0.35 * e });
      };
      if (r)
        return (
          (je = Math.max(je, S ? 3 : 7)),
          S
            ? void (Fe.length < f.cops + 1 && o(1, 2))
            : ((S = !0),
              st(FL_I18N.L("ACCOUNT_SECURITY_COPS")),
              xe(),
              Ce(),
              we(),
              o(f.cops, 4),
              Ge(y.x * G + G / 2, y.y * G + G / 2, 26, ["#ff2a2a", "#ff7b7b", "#ffffff"], 9),
              void (E =
                (t && t.guard ? FL_I18N.L("ARTTHEFT_A_GUARD_SAW_YOU") : a ? FL_I18N.L("ARTTHEFT_A_CAMERA_SPOTTED_YOU") : "") +
                FL_I18N.L("ARTTHEFT_THE_POLICE_ARE_ON_THEIR")))
        );
      if (S) return (je = 4), void (Fe.length < f.cops + 2 && o(1, 0.8));
      (S = !0),
        st(FL_I18N.L("ACCOUNT_SECURITY_COPS")),
        xe(),
        Ce(),
        we(),
        o(f.cops, 1.4),
        (je = 7),
        Ge(y.x * G + G / 2, y.y * G + G / 2, 26, ["#ff2a2a", "#ff7b7b", "#ffffff"], 9);
      const n = h.list.find((e) => e.exit),
        l = chance(0.7);
      l && Fe.push({ room: n.id, x: V[n.exit][0], y: V[n.exit][1], wait: Qe() + 1.8 }),
        (E = FL_I18N.L("ARTTHEFT_ALARM", { L: a ? FL_I18N.L("ARTTHEFT_A_CAMERA_SPOTTED_YOU") : "", L_2: l ? FL_I18N.L("ARTTHEFT_POLICE_ARE_COMING_IN_THE") : FL_I18N.L("ARTTHEFT_POLICE_ARE_STORMING_THE_FRONT") }));
    }
    function mt(e, t, a) {
      (m = h.rooms[e]),
        ([y.x, y.y] = a || (m.through && m.through[t]) || q[t]),
        (v = Qe()),
        Ye.add(e),
        (Pe = 1),
        (He.length = 0),
        Pt.set(m),
        dt("door-open.mp3", 0.45),
        (E =
          m.exit && !r
            ? FL_I18N.L("ARTTHEFT_THERE_S_A_BACK_EXIT")
            : m.vault && !O
              ? FL_I18N.L("ARTTHEFT_THE_VAULT_STAND_IN_FRONT")
              : "restroom" === m.kind
                ? FL_I18N.L("ARTTHEFT_LOCK_YOURSELF_IN_A_STALL")
                : "");
    }
    let pt = [],
      yt = 0;
    function gt(e) {
      if ($ || yt) return;
      const t = y.x + D[e][0],
        a = y.y + D[e][1],
        o = Ze(m, t, a);
      if (m.npcs && m.npcs.some((e) => e.x === t && e.y === a)) return;
      const n = m.portals && m.portals[he(t, a)];
      if (n) return n.office ? mt(n.to, "down") : mt(n.to, N[n.side]);
      if (o)
        return r && m.lobby && "up" === o && !K
          ? ((E = FL_I18N.L("ARTTHEFT_STAFF_ONLY_THE_DOOR_IS")), void (je = 2))
          : m.doors[o]
            ? (st(M++ % 2 ? "Footstep2" : "Footstep1"),
              "office" === m.kind ? mt(m.doors[o], null, m.back) : mt(m.doors[o], N[o]))
            : r && !A && Fe.some((e) => e.room === m.id && e.x === t && e.y === a)
              ? Ht("caught")
              : r
                ? Ht(m.lobby && S ? "outside" : u.length ? "escaped" : "empty")
                : m.lobby && "down" === o && S
                  ? void (E = FL_I18N.L("ARTTHEFT_THE_POLICE_ARE_COMING_THROUGH"))
                  : !A && Fe.some((e) => e.room === m.id && e.x === t && e.y === a)
                    ? Ht("caught")
                    : Ht(u.length ? "escaped" : "empty");
      if (et(m, t, a)) return;
      if (
        ((y = { x: t, y: a }),
        "vents" === m.kind ? (Me.crawl(), (je = Math.max(je, 3))) : st(M++ % 2 ? "Footstep2" : "Footstep1"),
        "vents" === m.kind)
      ) {
        const e = m.grates[he(t, a)];
        if (e)
          return (function (e) {
            const t = h.rooms[e],
              a = [];
            for (let e = 2; e < H - 2; e++)
              for (let o = 2; o < H - 2; o++)
                et(t, o, e) || t.guards.some((t) => t.x === o && t.y === e) || a.push([o, e]);
            a.sort((e, t) => Math.hypot(e[0] - Y, e[1] - Y) - Math.hypot(t[0] - Y, t[1] - Y)),
              (m = t),
              ([y.x, y.y] = a[0] || [Y, Y]),
              (v = Qe()),
              Ye.add(e),
              (Pe = 1),
              (He.length = 0),
              (K = !0),
              Pt.set(m),
              dt("drop-thud.mp3"),
              (je = 7),
              (E = m.vault
                ? FL_I18N.L("ARTTHEFT_THE_VAULT_STAND_IN_FRONT")
                : FL_I18N.L("ARTTHEFT_YOU_DROPPED_OUT_OF_THE"));
          })(e);
        const o = Object.keys(m.grates).find((e) => {
          const [o, n] = e.split(",").map(Number);
          return Math.abs(o - t) + Math.abs(n - a) === 1;
        });
        E = o
          ? FL_I18N.L("ARTTHEFT_LIGHT_BELOW_A_GRATE_OVER", { NAME: h.rooms[m.grates[o]].name })
          : FL_I18N.L("ARTTHEFT_CRAWL_THROUGH_THE_DUCTS_AND");
      }
      if ("restroom" === m.kind) {
        const e = m.stalls.find(([e]) => e === t && (1 === a || 2 === a));
        if (e && !me) {
          const a = m.stalls.indexOf(e),
            o = !m.opened[a];
          if (((m.opened[a] = !0), dt("door-open.mp3", 0.45), m.occ[a] && A))
            return (
              (m.opened[a] = !1),
              (y = { x: t, y: 3 }),
              void (E = FL_I18N.L("ARTTHEFT_OCCUPIED_THEY_DIDN_T_NOTICE"))
            );
          if (o && m.occ[a])
            return (
              (i = m.occ[a]),
              (yt = Qe()),
              (i.screamed = !0),
              dt(i.female ? "scream-f.mp3" : "scream-m.mp3", 1),
              (je = 9),
              (k = 0.45),
              (E = FL_I18N.L("ARTTHEFT_SOMEONE_IS_IN_THERE_THEY")),
              (pt = [0, 1].map((e) => ({ x: V.right[0], y: V.right[1], next: Qe() + 0.4 + 0.3 * e }))),
              void (Qe() > C && (setTimeout(() => st("StopMan"), 500), (C = Qe() + 3)))
            );
          (me = e),
            dt("stall-door.mp3"),
            Me && setTimeout(() => Me.latch(), 600),
            (je = Math.max(je, 2)),
            (E = FL_I18N.L("ARTTHEFT_YOU_LOCKED_THE_STALL_DRILLING"));
        } else e || (me = null);
      }
      var i;
      const s = m.ps.find((e) => !e.taken && e.x === t && e.y === a);
      if (
        (s || Ge(y.x * G + G / 2, y.y * G + G - 8, 3, ["rgba(120,100,80,.6)", "rgba(160,140,120,.5)"], 2), s)
      ) {
        (s.taken = !0), u.push(s.p), chaChing(), (E = FL_I18N.L("ARTTHEFT_YOU_GRABBED", { TITLE: s.p.title, L: l(s.p.value) }));
        const e = t * G + G / 2,
          o = a * G + G / 2,
          n = p(s.p);
        Ge(e, o, n ? 60 : 24, ["#ffd84a", "#fff3a8", "#f5b301", "#ffffff"], n ? 11 : 7), n && (je = 4);
      }
      if (
        !A &&
        (Fe.some((e) => e.room === m.id && e.x === y.x && e.y === y.y) ||
          m.guards.some((e) => e.x === y.x && e.y === y.y))
      )
        return Ht("caught");
      it(y.x, y.y, Qe()) && ((R = Qe() + 0.9), ut());
    }
    function bt(e) {
      const t = Object.values(h.rooms).find((t) => t.guards.includes(e));
      t &&
        (t.guards.splice(t.guards.indexOf(e), 1),
        Fe.push({ room: t.id, x: e.x, y: e.y, wait: Qe() + 0.3, guard: !0 }),
        Qe() > C && (st("StopMan"), (C = Qe() + 3)));
    }
    function vt(e, t, a, o, n, l = !0) {
      const r = 0.82 + 0.18 * Math.sin(37 * n + 0.7 * e + t) * Math.sin(13 * n + o);
      Ne.save(),
        (Ne.lineCap = "round"),
        [
          [48, `rgba(255,0,0,${0.12 * r})`, 0],
          [30, `rgba(230,0,0,${0.2 * r})`, 0],
          [16, `rgba(255,0,0,${0.45 * r})`, 26],
          [8, `rgba(235,0,0,${0.9 * r})`, 20],
          [4, "#ff2020", 12],
          [1.6, "#ffd0d0", 0],
        ].forEach(([n, l, r]) => {
          (Ne.lineWidth = n),
            (Ne.strokeStyle = l),
            (Ne.shadowColor = "#ff0000"),
            (Ne.shadowBlur = r),
            Ne.beginPath(),
            Ne.moveTo(e, t),
            Ne.lineTo(a, o),
            Ne.stroke();
        }),
        (Ne.shadowBlur = 0),
        [(0.9 * n) % 1, (0.9 * n + 0.5) % 1].forEach((n) => {
          const l = e + (a - e) * n,
            r = t + (o - t) * n,
            i = Ne.createRadialGradient(l, r, 0, l, r, 14);
          i.addColorStop(0, "rgba(255,200,200,.95)"),
            i.addColorStop(0.35, "rgba(255,0,0,.55)"),
            i.addColorStop(1, "rgba(255,0,0,0)"),
            (Ne.fillStyle = i),
            Ne.fillRect(l - 14, r - 14, 28, 28);
        }),
        Ne.restore(),
        l &&
          [
            [e, t],
            [a, o],
          ].forEach(([e, t]) => {
            (Ne.fillStyle = "#1f1b26"),
              Ne.fillRect(e - 9, t - 9, 18, 18),
              (Ne.fillStyle = "#3d3647"),
              Ne.fillRect(e - 6, t - 6, 12, 12),
              (Ne.fillStyle = "#ff3030"),
              (Ne.shadowColor = "#ff0000"),
              (Ne.shadowBlur = 16),
              Ne.beginPath(),
              Ne.arc(e, t, 4, 0, 2 * Math.PI),
              Ne.fill(),
              (Ne.shadowBlur = 0);
          });
    }
    function wt(e, t, a) {
      if (O) return void (Je.complete && Ne.drawImage(Je, e - 34, t - 34, 68, 68));
      const o = 0.5 + 0.5 * Math.sin(4 * a);
      (Ne.fillStyle = `rgba(255,214,0,${0.25 + 0.3 * o})`),
        Ne.beginPath(),
        Ne.arc(e, t, 33, 0, 2 * Math.PI),
        Ne.fill();
      const n = Ne.createRadialGradient(e - 8, t - 8, 4, e, t, 28);
      n.addColorStop(0, "#e4e7ee"),
        n.addColorStop(1, "#6b7080"),
        (Ne.fillStyle = n),
        Ne.beginPath(),
        Ne.arc(e, t, 27, 0, 2 * Math.PI),
        Ne.fill(),
        (Ne.strokeStyle = "#3d4049"),
        (Ne.lineWidth = 3),
        Ne.stroke(),
        Ne.save(),
        Ne.translate(e, t),
        Ne.rotate(6 * L),
        (Ne.strokeStyle = "#3d4049"),
        (Ne.lineWidth = 4);
      for (let e = 0; e < 3; e++)
        Ne.rotate(Math.PI / 3), Ne.beginPath(), Ne.moveTo(-15, 0), Ne.lineTo(15, 0), Ne.stroke();
      (Ne.fillStyle = "#3d4049"),
        Ne.beginPath(),
        Ne.arc(0, 0, 5, 0, 2 * Math.PI),
        Ne.fill(),
        Ne.restore(),
        L > 0 &&
          ((Ne.strokeStyle = "#ff8a00"),
          (Ne.lineWidth = 6),
          (Ne.shadowColor = "#ff8a00"),
          (Ne.shadowBlur = 12),
          Ne.beginPath(),
          Ne.arc(e, t, 31, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * L),
          Ne.stroke(),
          (Ne.shadowBlur = 0));
    }
    const St = document.createElement("canvas");
    St.width = St.height = H * G;
    const $t = St.getContext("2d"),
      kt = document.createElement("canvas");
    kt.width = kt.height = H * G;
    const Mt = (e, t, a, o, n = ee, l = Z) => {
      e.beginPath(), e.moveTo(t, a);
      for (let r = 0; r <= 16; r++) {
        const i = o - n + (2 * n * r) / 16,
          s = at(t, a, i, l);
        e.lineTo(t + Math.cos(i) * s, a + Math.sin(i) * s);
      }
      e.closePath();
    };
    function xt() {
      const e = Qe(),
        t = Math.max(0, r ? Ae(e) : d ? 1 / 0 : c - e);
      (Ne.fillStyle = "#2a2433"),
        Ne.fillRect(0, 0, De.width, De.height),
        Ne.save(),
        je > 0.4 && Ne.translate((Math.random() - 0.5) * je, (Math.random() - 0.5) * je),
        (je *= 0.8),
        m.kind &&
          (m.bg ||
            (m.bg = (function (e) {
              const t = document.createElement("canvas"),
                a = H * G;
              t.width = t.height = a;
              const o = t.getContext("2d"),
                n = (e, t) => {
                  for (let a = 0; a < H; a++)
                    [
                      [a, 0],
                      [a, H - 1],
                      [0, a],
                      [H - 1, a],
                    ].forEach(([a, n]) => {
                      (o.fillStyle = e),
                        o.fillRect(a * G, n * G, G, G),
                        (o.fillStyle = t),
                        o.fillRect(a * G + 3, n * G + 3, G - 6, G - 6);
                    });
                },
                l = (e, t, a, n) => {
                  const l = o.createRadialGradient(e, t, 0, e, t, a);
                  l.addColorStop(0, `rgba(255,255,240,${n})`),
                    l.addColorStop(1, "rgba(255,255,240,0)"),
                    (o.fillStyle = l),
                    o.fillRect(e - a, t - a, 2 * a, 2 * a);
                };
              if ("lobby" === e.kind) {
                (o.fillStyle = "#ece5d8"), o.fillRect(0, 0, a, a);
                for (let e = 0; e < 900; e++)
                  (o.fillStyle = `rgba(${any(["150,140,125", "190,180,165", "120,115,110"])},${0.35 * Math.random()})`),
                    o.fillRect(Math.random() * a, Math.random() * a, 2, 2);
                (o.strokeStyle = "rgba(160,150,140,.25)"), (o.lineWidth = 1.5);
                for (let e = 0; e < 9; e++) {
                  o.beginPath();
                  let e = Math.random() * a,
                    t = Math.random() * a;
                  o.moveTo(e, t);
                  for (let a = 0; a < 4; a++)
                    o.quadraticCurveTo(
                      (e += rint(-60, 60)),
                      (t += rint(-40, 40)),
                      (e += rint(-50, 50)),
                      (t += rint(-30, 30)),
                    );
                  o.stroke();
                }
                (o.fillStyle = "#5d6168"),
                  o.fillRect(3 * G, 6.2 * G, 3 * G, 1.6 * G),
                  (o.fillStyle = "#6f737b"),
                  o.fillRect(3 * G + 6, 6.2 * G + 6, 3 * G - 12, 1.6 * G - 12),
                  (o.fillStyle = "#80838b"),
                  o.fillRect(1.5 * G, 3.15 * G, 6 * G, 0.7 * G),
                  (o.fillStyle = "#d9dad5"),
                  o.fillRect(G, G, 7 * G, G),
                  [3, 5].forEach((e) => {
                    (o.fillStyle = "#f7f7f4"),
                      o.fillRect(e * G + 8, G, G - 16, 1.2 * G),
                      (o.fillStyle = "rgba(0,0,0,.12)"),
                      o.fillRect(e * G + G - 14, G, 6, 1.2 * G);
                  }),
                  [
                    [1, 3],
                    [5, 7],
                  ].forEach(([e, t]) => {
                    const a = e * G,
                      n = (t - e + 1) * G,
                      l = 2 * G;
                    (o.fillStyle = "#6e2318"),
                      o.fillRect(a, l, n, G),
                      (o.fillStyle = "#2b2f36"),
                      o.fillRect(a, l, n, 12);
                    for (let e = a + 6; e < a + n - 6; e += 30)
                      (o.fillStyle = "#82301f"),
                        o.fillRect(e, l + 18, 24, 18),
                        o.fillRect(e, l + 40, 24, 14),
                        (o.fillStyle = "rgba(0,0,0,.25)"),
                        o.fillRect(e + 22, l + 18, 2, 36);
                    (o.fillStyle = "#1c2a3a"),
                      o.fillRect(a + n / 2 - 12, l - 18, 24, 18),
                      (o.fillStyle = "#4fa3e0"),
                      o.fillRect(a + n / 2 - 9, l - 15, 18, 11);
                  }),
                  (o.strokeStyle = "#1c2b4a"),
                  (o.lineWidth = 6),
                  o.beginPath(),
                  o.moveTo(2.5 * G, 5.5 * G - 10),
                  o.quadraticCurveTo(4.5 * G, 5.5 * G + 4, 6.5 * G, 5.5 * G - 10),
                  o.stroke(),
                  [2, 6].forEach((e) => {
                    (o.fillStyle = "#16181c"),
                      o.beginPath(),
                      o.arc(e * G + G / 2, 5.5 * G, 13, 0, 7),
                      o.fill(),
                      (o.fillStyle = "#3c4048"),
                      o.beginPath(),
                      o.arc(e * G + G / 2 - 3, 5.5 * G - 3, 5, 0, 7),
                      o.fill();
                  }),
                  [
                    [2, 4],
                    [7, 4],
                    [4.5, 6.5],
                  ].forEach(([e, t]) => l(e * G, t * G, 110, 0.35)),
                  n("#2f3640", "#3d4652"),
                  (o.fillStyle = "#b71c1c"),
                  o.fillRect(3.4 * G, (H - 1) * G + 4, 1.2 * G, 14),
                  (o.fillStyle = "#ffcdd2"),
                  o.fillRect(3.4 * G + 6, (H - 1) * G + 8, 1.2 * G - 12, 6),
                  (o.fillStyle = "#e3e6ea"),
                  o.fillRect(6, 3.1 * G, 34, 34),
                  (o.fillStyle = "#1565c0"),
                  o.fillRect(12, 3.1 * G + 8, 8, 20),
                  (o.fillStyle = "#c2185b"),
                  o.fillRect(26, 3.1 * G + 8, 8, 20);
              } else if ("restroom" === e.kind) {
                (o.fillStyle = "#f4f6f8"),
                  o.fillRect(0, 0, a, a),
                  (o.strokeStyle = "rgba(150,160,175,.35)"),
                  (o.lineWidth = 1);
                for (let e = 0; e <= a; e += 20)
                  o.beginPath(), o.moveTo(e, 0), o.lineTo(e, a), o.moveTo(0, e), o.lineTo(a, e), o.stroke();
                [1, 3, 5, 7].forEach((e) => {
                  (o.fillStyle = "#7f95aa"),
                    o.fillRect(e * G + 8, G, G - 16, 2 * G),
                    (o.fillStyle = "#93a8bc"),
                    o.fillRect(e * G + 8, G, 8, 2 * G);
                }),
                  e.stalls.forEach(([e, t]) => {
                    (o.fillStyle = "#dfe5ea"),
                      o.fillRect(e * G, t * G, G, 2 * G),
                      (o.fillStyle = "#ffffff"),
                      o.beginPath(),
                      o.ellipse(e * G + G / 2, t * G + 32, 15, 19, 0, 0, 7),
                      o.fill(),
                      (o.strokeStyle = "#b8c2cc"),
                      (o.lineWidth = 2),
                      o.stroke(),
                      (o.fillStyle = "#eef1f4"),
                      o.fillRect(e * G + 14, t * G + 4, G - 28, 12);
                  }),
                  (o.fillStyle = "#c9d6e3"),
                  o.fillRect(2 * G, (H - 2) * G + G - 10, 3 * G, 10),
                  [2, 3, 4].forEach((e) => {
                    (o.fillStyle = "#e8edf2"),
                      o.fillRect(e * G + 4, 7 * G + 10, G - 8, G - 14),
                      (o.fillStyle = "#ffffff"),
                      o.beginPath(),
                      o.ellipse(e * G + G / 2, 7 * G + 30, 16, 11, 0, 0, 7),
                      o.fill(),
                      (o.fillStyle = "#9aa6b2"),
                      o.fillRect(e * G + G / 2 - 2, 7 * G + 12, 4, 10);
                  }),
                  l(4.5 * G, 4.5 * G, 180, 0.3),
                  n("#8fa1b3", "#a7b7c7");
              } else if ("vents" === e.kind) {
                (o.fillStyle = "#0d0f12"), o.fillRect(0, 0, a, a);
                for (let t = 0; t < H; t++)
                  for (let a = 0; a < H; a++) {
                    if (e.block.has(he(a, t))) continue;
                    const n = a * G,
                      l = t * G,
                      r = o.createLinearGradient(n, l, n + G, l + G);
                    r.addColorStop(0, "#7d8592"),
                      r.addColorStop(1, "#565d68"),
                      (o.fillStyle = r),
                      o.fillRect(n, l, G, G),
                      (o.strokeStyle = "rgba(0,0,0,.35)"),
                      (o.lineWidth = 2),
                      o.strokeRect(n + 1, l + 1, G - 2, G - 2),
                      (o.fillStyle = "rgba(255,255,255,.18)"),
                      o.fillRect(n + 2, l + 2, G - 4, 3),
                      (o.fillStyle = "#3d424b"),
                      [
                        [6, 6],
                        [G - 8, 6],
                        [6, G - 8],
                        [G - 8, G - 8],
                      ].forEach(([e, t]) => {
                        o.beginPath(), o.arc(n + e, l + t, 2.2, 0, 7), o.fill();
                      });
                  }
                Object.keys(e.grates).forEach((e) => {
                  const [t, a] = e.split(",").map(Number),
                    n = t * G,
                    l = a * G,
                    r = o.createRadialGradient(n + G / 2, l + G / 2, 4, n + G / 2, l + G / 2, G);
                  r.addColorStop(0, "rgba(255,240,190,.55)"),
                    r.addColorStop(1, "rgba(255,240,190,0)"),
                    (o.fillStyle = r),
                    o.fillRect(n - G / 2, l - G / 2, 2 * G, 2 * G),
                    (o.fillStyle = "#2a2e35"),
                    o.fillRect(n + 8, l + 8, G - 16, G - 16);
                  for (let e = 0; e < 5; e++)
                    (o.fillStyle = "#c9ccd2"), o.fillRect(n + 10, l + 12 + 8 * e, G - 20, 3);
                });
                const [t, n] = e.start;
                (o.fillStyle = "#000"),
                  o.beginPath(),
                  o.arc(t * G + G / 2, n * G + G / 2, 16, 0, 7),
                  o.fill(),
                  (o.strokeStyle = "#ff9800"),
                  (o.lineWidth = 3),
                  o.stroke();
              } else if ("hall" === e.kind) {
                (o.fillStyle = "#3a2a20"), o.fillRect(0, 0, a, a);
                for (let t = 0; t < H; t++)
                  for (let a = 0; a < H; a++)
                    (e.block.has(he(a, t)) || 0 === a || 0 === t || a === H - 1 || t === H - 1) &&
                      ((o.fillStyle = (a + t) % 2 ? "#4a3527" : "#523b2b"),
                      o.fillRect(a * G, t * G, G, G),
                      (o.fillStyle = "rgba(0,0,0,.18)"),
                      o.fillRect(a * G + G - 3, t * G, 3, G));
                for (let t = 1; t < H - 1; t++) {
                  const [a, n] = e.horiz ? [t, Y] : [Y, t],
                    l = a * G,
                    r = n * G;
                  (o.fillStyle = "#c9c1b2"),
                    o.fillRect(l, r, G, G),
                    (o.fillStyle = "#7a1f2b"),
                    e.horiz ? o.fillRect(l, r + 10, G, G - 20) : o.fillRect(l + 10, r, G - 20, G),
                    (o.fillStyle = "#c9a227"),
                    e.horiz
                      ? (o.fillRect(l, r + 12, G, 2), o.fillRect(l, r + G - 14, G, 2))
                      : (o.fillRect(l + 12, r, 2, G), o.fillRect(l + G - 14, r, 2, G));
                }
                for (let t = 1; t < H - 1; t += 2) {
                  const [a, o] = e.horiz ? [t, Y] : [Y, t];
                  l(a * G + G / 2, o * G + G / 2, 70, 0.25);
                }
                Object.keys(e.portals).forEach((e) => {
                  const [t, a] = e.split(",").map(Number),
                    n = t * G,
                    l = a * G;
                  (o.fillStyle = "#2b1d14"),
                    o.fillRect(n + 6, l + 4, G - 12, G - 8),
                    (o.fillStyle = "#8a5a2b"),
                    o.fillRect(n + 10, l + 8, G - 20, G - 14),
                    (o.fillStyle = "#9c6a36"),
                    o.fillRect(n + 14, l + 12, G - 28, 14),
                    o.fillRect(n + 14, l + 30, G - 28, 14),
                    (o.fillStyle = "#d8b25a"),
                    o.fillRect(n + G - 20, l + G / 2, 5, 5),
                    (o.fillStyle = "#e8e2d0"),
                    o.fillRect(n + G / 2 - 9, l + 2, 18, 5);
                }),
                  n("#2e2119", "#3a2a20");
              } else if ("office" === e.kind) {
                (o.fillStyle = "#8e9aa6"), o.fillRect(0, 0, a, a);
                for (let e = 0; e < 500; e++)
                  (o.fillStyle = `rgba(60,70,80,${0.25 * Math.random()})`),
                    o.fillRect(Math.random() * a, Math.random() * a, 2, 2);
                (o.fillStyle = "#6b4a2f"),
                  o.fillRect(3 * G, 2 * G + 6, 3 * G, G - 12),
                  (o.fillStyle = "#7d5838"),
                  o.fillRect(3 * G, 2 * G + 6, 3 * G, 8),
                  (o.fillStyle = "#1c2a3a"),
                  o.fillRect(4 * G + 8, 2 * G - 6, G - 16, 22),
                  (o.fillStyle = "#4fa3e0"),
                  o.fillRect(4 * G + 11, 2 * G - 3, G - 22, 15),
                  (o.fillStyle = "#2b2f36"),
                  o.beginPath(),
                  o.arc(4.5 * G, 1.5 * G, 14, 0, 7),
                  o.fill(),
                  [1, 7].forEach((e) => {
                    (o.fillStyle = "#7f8b96"),
                      o.fillRect(e * G + 6, G + 4, G - 12, G - 8),
                      (o.fillStyle = "#5d6872"),
                      [14, 30, 46].forEach((t) => o.fillRect(e * G + 12, G + t - 4, G - 24, 3));
                  }),
                  (o.fillStyle = "#6d4c2f"),
                  o.fillRect(7 * G + 16, 7 * G + 26, 28, 26),
                  (o.fillStyle = "#2e7d32"),
                  [
                    [0, 0],
                    [-10, 8],
                    [10, 8],
                    [0, 14],
                  ].forEach(([e, t]) => {
                    o.beginPath(), o.arc(7.5 * G + e, 7 * G + 18 + t, 11, 0, 7), o.fill();
                  }),
                  l(4.5 * G, 4.5 * G, 170, 0.3),
                  n("#5f6b77", "#717e8a");
              } else if ("inner" === e.kind) {
                const e = o.createLinearGradient(0, 0, 0, a);
                e.addColorStop(0, "#d7dbe1"),
                  e.addColorStop(0.5, "#f5f6f8"),
                  e.addColorStop(1, "#cfd4db"),
                  (o.fillStyle = e),
                  o.fillRect(0, 0, a, a);
                for (let e = 0; e < 3; e++)
                  for (let t = 0; t < 3; t++)
                    (o.fillStyle = "rgba(255,255,255,.55)"),
                      o.fillRect((1.6 + 2.2 * t) * G, (1.5 + 2.2 * e) * G, 1.3 * G, 0.4 * G);
                o.fillStyle = "rgba(255,255,255,.18)";
                for (let e = 1; e < H - 1; e++) o.fillRect(e * G + G / 2 - 1, G, 2, (H - 2) * G);
                for (let e = 0; e < H; e++)
                  [
                    [e, 0],
                    [e, H - 1],
                    [0, e],
                    [H - 1, e],
                  ].forEach(([e, t]) => {
                    const a = e * G,
                      n = t * G;
                    (o.fillStyle = "#8b919b"), o.fillRect(a, n, G, G);
                    for (let e = 0; e < 3; e++)
                      for (let t = 0; t < 3; t++) {
                        const l = a + 2 + 19 * e,
                          r = n + 2 + 19 * t,
                          i = o.createLinearGradient(l, r, l + 17, r + 17);
                        i.addColorStop(0, "#d4d8de"),
                          i.addColorStop(1, "#9aa1ab"),
                          (o.fillStyle = i),
                          o.fillRect(l, r, 17, 17),
                          (o.fillStyle = "#c9a227"),
                          o.beginPath(),
                          o.arc(l + 12, r + 9, 2, 0, 7),
                          o.fill(),
                          (o.fillStyle = "rgba(0,0,0,.25)"),
                          o.fillRect(l + 3, r + 7, 5, 2);
                      }
                  });
              }
              return t;
            })(m)),
          Ne.drawImage(m.bg, 0, 0));
      for (let t = 0; t < H; t++)
        for (let a = 0; a < H; a++) {
          const o = a * G,
            n = t * G,
            l = Ze(m, a, t),
            i = 0 === a || 0 === t || a === H - 1 || t === H - 1;
          if (!m.bg || !(!l || (m.through && m.through[l])))
            if (m.bg)
              m.doors[l] && (m.inner || l === m.vault)
                ? Je.complete && Ne.drawImage(Je, o - 4, n - 4, G + 8, G + 8)
                : m.doors[l]
                  ? ((Ne.fillStyle = "#5b3a1e"),
                    Ne.fillRect(o + 4, n + 4, G - 8, G - 8),
                    (Ne.fillStyle = "#8a5a2b"),
                    Ne.fillRect(o + 9, n + 9, G - 18, G - 18),
                    (Ne.fillStyle = "#d8b25a"),
                    Ne.fillRect(o + G - 18, n + G / 2 - 3, 6, 6),
                    r &&
                      m.lobby &&
                      "up" === l &&
                      !K &&
                      ((Ne.fillStyle = "#222"),
                      Ne.fillRect(o + 12, n + 12, 12, 16),
                      (Ne.fillStyle = Math.sin(5 * e) > 0 ? "#ff3b30" : "#7a1510"),
                      Ne.fillRect(o + 15, n + 15, 6, 4)))
                  : qe.complete && Ne.drawImage(qe, o + 6, n + 6, G - 12, G - 12);
            else if (!i || l) {
              if (
                ((Ne.fillStyle = m.inner
                  ? (a + t) % 2
                    ? "#a9adb8"
                    : "#b9bdc7"
                  : (a + t) % 2
                    ? "#d9cdb8"
                    : "#e6dcc8"),
                Ne.fillRect(o, n, G, G),
                l && m.doors[l] && (m.inner || l === m.vault))
              )
                (Ne.fillStyle = "#4a4158"),
                  Ne.fillRect(o, n, G, G),
                  Je.complete && Ne.drawImage(Je, o - 4, n - 4, G + 8, G + 8);
              else if (l && m.doors[l])
                (Ne.fillStyle = "#8a5a2b"),
                  Ne.fillRect(o + 6, n + 6, G - 12, G - 12),
                  (Ne.fillStyle = "#c08a4a"),
                  Ne.fillRect(o + 12, n + 12, G - 24, G - 24);
              else if (l) {
                const e = m.lobby && "down" === l && S;
                qe.complete &&
                  ((Ne.globalAlpha = e ? 0.3 : 1),
                  Ne.drawImage(qe, o + 6, n + 6, G - 12, G - 12),
                  (Ne.globalAlpha = 1)),
                  e &&
                    ((Ne.strokeStyle = "#d32f2f"),
                    (Ne.lineWidth = 6),
                    Ne.beginPath(),
                    Ne.moveTo(o + 10, n + 10),
                    Ne.lineTo(o + G - 10, n + G - 10),
                    Ne.moveTo(o + G - 10, n + 10),
                    Ne.lineTo(o + 10, n + G - 10),
                    Ne.stroke());
              }
            } else
              (Ne.fillStyle = "#3b3346"),
                Ne.fillRect(o, n, G, G),
                (Ne.fillStyle = "#4a4158"),
                Ne.fillRect(o + 3, n + 3, G - 6, G - 6),
                m.vault && a === V[m.vault][0] && t === V[m.vault][1] && wt(o + G / 2, n + G / 2, e);
        }
      if (
        (m.pillars.forEach(([e, t]) => {
          (Ne.fillStyle = "#7a6f80"),
            Ne.fillRect(e * G + 8, t * G + 8, G - 16, G - 16),
            (Ne.fillStyle = "#9b90a2"),
            Ne.fillRect(e * G + 14, t * G + 14, G - 28, G - 28);
        }),
        "office" === m.kind && m.worker)
      ) {
        const t = m.worker,
          a = t.x * G,
          o = t.y * G;
        t.alerted &&
          ((Ne.fillStyle = `rgba(255,40,40,${0.35 + 0.25 * Math.sin(12 * e)})`),
          Ne.beginPath(),
          Ne.arc(a + G / 2, o + G / 2, 0.55 * G, 0, 7),
          Ne.fill()),
          Ne.drawImage(t.face, a + 4, o + 2, G - 8, G - 8);
      }
      !m.bg &&
        m.block &&
        m.block.forEach((e) => {
          const [t, a] = e.split(",").map(Number),
            o = t * G,
            n = a * G;
          (Ne.fillStyle = "#3b3346"),
            Ne.fillRect(o, n, G, G),
            (Ne.fillStyle = "#4a4158"),
            Ne.fillRect(o + 3, n + 3, G - 6, G - 6),
            (Ne.fillStyle = "rgba(0,0,0,.25)"),
            Ne.fillRect(o, n + G - 6, G, 6);
        }),
        m.ps.forEach((t) => {
          if (t.taken) return;
          const a = t.x * G,
            o = t.y * G;
          if (w(t.p)) {
            m.inner &&
              ((Ne.fillStyle = "#5b5f6b"),
              Ne.fillRect(a + 10, o + G - 18, G - 20, 10),
              (Ne.fillStyle = "#7d8290"),
              Ne.fillRect(a + 10, o + G - 18, G - 20, 3));
            const n = Ne.createRadialGradient(a + G / 2, o + G / 2, 2, a + G / 2, o + G / 2, 0.6 * G),
              l = 0.55 + 0.45 * Math.sin(5 * e + 2 * t.x + t.y);
            return (
              n.addColorStop(0, `rgba(140,230,255,${0.75 * l})`),
              n.addColorStop(1, "rgba(140,230,255,0)"),
              (Ne.fillStyle = n),
              Ne.fillRect(a - 6, o - 6, G + 12, G + 12),
              void (ze.complete && Ne.drawImage(ze, a + 12, o + 12, G - 24, G - 24))
            );
          }
          (Ne.fillStyle = "#b8860b"),
            Ne.fillRect(a + 6, o + 8, G - 12, G - 16),
            (Ne.fillStyle = "#f3d36b"),
            Ne.fillRect(a + 9, o + 11, G - 18, G - 22);
          const n = Ve[t.p.sprite];
          n && n.complete && Ne.drawImage(n, a + 11, o + 13, G - 22, G - 26);
        });
      const o = e - v > 0.7,
        n = o && lt(y.x, y.y, e),
        l = ot();
      l.length &&
        !m.public &&
        ($t.clearRect(0, 0, St.width, St.height),
        ($t.globalCompositeOperation = "source-over"),
        ($t.fillStyle = `rgba(14,10,30,${o ? 0.42 : 0.25})`),
        $t.fillRect(G, G, (H - 2) * G, (H - 2) * G),
        ($t.globalCompositeOperation = "destination-out"),
        l.forEach(({ c: t, eye: [a, o], range: n, half: l }) => {
          const r = $t.createRadialGradient(a, o, 0, a, o, n);
          r.addColorStop(0, "rgba(0,0,0,1)"),
            r.addColorStop(0.75, "rgba(0,0,0,.85)"),
            r.addColorStop(1, "rgba(0,0,0,.3)"),
            ($t.fillStyle = r),
            ($t.shadowColor = "#000"),
            ($t.shadowBlur = 14),
            Mt($t, a, o, Q(t, e), l, n),
            $t.fill(),
            ($t.shadowBlur = 0);
        }),
        Ne.drawImage(St, 0, 0));
      const i = r
          ? pe
            ? Math.min(1, (e - pe) / (de + fe))
            : 0
          : d
            ? 0
            : Math.min(1, Math.max(0, (e - 2) / (c - 2))),
        s = y.x * G + G / 2,
        f = y.y * G + G / 2;
      if (
        (null == Le || Pe > 0.5 ? ((Le = s), (Be = f)) : ((Le += 0.25 * (s - Le)), (Be += 0.25 * (f - Be))),
        i > 0)
      ) {
        const e = De.width,
          t = 0.95 * e - (0.95 * e - 1.4 * G) * Math.pow(i, 0.85),
          a = t + 0.55 * e - (0.55 * e - 2.2 * G) * i,
          o = Ne.createRadialGradient(Le, Be, t, Le, Be, a);
        o.addColorStop(0, "rgba(6,4,14,0)"),
          o.addColorStop(1, `rgba(6,4,14,${0.9 * Math.pow(i, 0.7)})`),
          (Ne.fillStyle = o),
          Ne.fillRect(0, 0, e, e);
      }
      if (
        (m.lasers.forEach((t) => {
          if (e - v <= 0.7) return;
          const a = tt(t, e);
          if (a) {
            if ("warn" === a)
              return (
                Ne.setLineDash([6, 8]),
                (Ne.lineWidth = 2),
                (Ne.strokeStyle = "rgba(255,60,60,.45)"),
                Ne.beginPath(),
                "row" === t.t
                  ? (Ne.moveTo(G, t.y * G + G / 2), Ne.lineTo((H - 1) * G, t.y * G + G / 2))
                  : (Ne.moveTo(t.x * G + G / 2, G), Ne.lineTo(t.x * G + G / 2, (H - 1) * G)),
                Ne.stroke(),
                void Ne.setLineDash([])
              );
            if ("row" === t.t) vt(G, t.y * G + G / 2, (H - 1) * G, t.y * G + G / 2, e);
            else if ("col" === t.t) vt(t.x * G + G / 2, G, t.x * G + G / 2, (H - 1) * G, e);
            else {
              const [o, n] = a[0],
                [l, r] = a[2];
              "sweep" === t.t
                ? vt(o * G + G / 2, n * G + 4, l * G + G / 2, r * G + G - 4, e, !1)
                : vt(o * G + 4, n * G + G / 2, l * G + G - 4, r * G + G / 2, e, !1);
            }
          }
        }),
        l.forEach((t) => {
          const {
              c: a,
              eye: [l, r],
              range: i,
              half: s,
            } = t,
            c = Q(a, e),
            d = n && n.c === a ? "255,60,40" : "255,214,0";
          Ne.save(), (Ne.globalCompositeOperation = "lighter");
          const f = Ne.createRadialGradient(l, r, 4, l, r, i);
          if (
            (f.addColorStop(0, `rgba(${d},${o ? 0.55 : 0.18})`),
            f.addColorStop(0.6, `rgba(${d},${o ? 0.2 : 0.06})`),
            f.addColorStop(1, `rgba(${d},0)`),
            (Ne.fillStyle = f),
            Mt(Ne, l, r, c, s, i),
            Ne.fill(),
            (Ne.strokeStyle = `rgba(${d},${o ? 0.55 : 0.2})`),
            (Ne.lineWidth = 1.5),
            (Ne.shadowColor = `rgb(${d})`),
            (Ne.shadowBlur = 10),
            [-1, 1].forEach((e) => {
              const t = c + e * s,
                a = at(l, r, t, i);
              Ne.beginPath(),
                Ne.moveTo(l, r),
                Ne.lineTo(l + Math.cos(t) * a, r + Math.sin(t) * a),
                Ne.stroke();
            }),
            o)
          ) {
            const t = ((1.4 * e) % 1) * i;
            (Ne.lineWidth = 3),
              (Ne.strokeStyle = `rgba(${d},${0.5 * (1 - t / i)})`),
              Ne.save(),
              Mt(Ne, l, r, c, s, i),
              Ne.clip(),
              Ne.beginPath(),
              Ne.arc(l, r, t, c - s, c + s),
              Ne.stroke(),
              Ne.restore();
          }
          const h = at(l, r, c, i);
          if (
            ((Ne.lineWidth = 2.5),
            (Ne.strokeStyle = `rgba(${d},${o ? 0.95 : 0.35})`),
            (Ne.shadowBlur = 14),
            Ne.beginPath(),
            Ne.moveTo(l, r),
            Ne.lineTo(l + Math.cos(c) * h, r + Math.sin(c) * h),
            Ne.stroke(),
            (Ne.shadowBlur = 0),
            Ne.restore(),
            t.guard)
          )
            return void (Xe.complete && Ne.drawImage(Xe, a.x * G + 5, a.y * G + 5, G - 10, G - 10));
          Ne.save(), (Ne.globalCompositeOperation = "lighter");
          const u = Ne.createRadialGradient(l, r, 0, l, r, 22);
          u.addColorStop(0, `rgba(${d},.9)`),
            u.addColorStop(1, `rgba(${d},0)`),
            (Ne.fillStyle = u),
            Ne.fillRect(l - 22, r - 22, 44, 44),
            Ne.restore(),
            Ne.save(),
            Ne.translate(l, r),
            Ne.rotate(c),
            (Ne.fillStyle = "#2b2b33"),
            Ne.fillRect(-14, -9, 22, 18),
            (Ne.fillStyle = "#4a4a55"),
            Ne.fillRect(-14, -9, 22, 4),
            (Ne.fillStyle = "#1a1a20"),
            Ne.fillRect(8, -6, 7, 12),
            (Ne.fillStyle = `rgb(${d})`),
            Ne.fillRect(14, -3, 2, 6),
            (Ne.fillStyle = Math.sin(6 * e) > 0 ? "#ff3b30" : "#7a1510"),
            Ne.beginPath(),
            Ne.arc(-8, -3, 2.5, 0, 2 * Math.PI),
            Ne.fill(),
            Ne.restore();
        }),
        Fe.filter((e) => e.room === m.id).forEach((e) => {
          const t = e.guard ? Xe : Ue;
          t.complete && Ne.drawImage(t, e.x * G + 4, e.y * G + 4, G - 8, G - 8);
        }),
        m.npcs &&
          m.npcs.forEach((e) => {
            const t = e.x * G,
              a = e.y * G;
            (Ne.fillStyle = "rgba(0,0,0,.18)"),
              Ne.beginPath(),
              Ne.ellipse(t + G / 2, a + G - 8, 0.32 * G, 7, 0, 0, 7),
              Ne.fill(),
              e.guard
                ? Xe.complete && Ne.drawImage(Xe, t + 4, a + 2, G - 8, G - 8)
                : Ne.drawImage(e.face, t + 5, a + 2, G - 10, G - 10);
          }),
        r &&
          "restroom" === m.kind &&
          m.stalls.forEach(([t, a], o) => {
            const n = t * G,
              l = a * G;
            if (!m.opened[o])
              return (
                (Ne.fillStyle = "#7f95aa"),
                Ne.fillRect(n + 2, l, G - 4, 2 * G),
                (Ne.fillStyle = "#93a8bc"),
                Ne.fillRect(n + 6, l + 4, G - 12, 2 * G - 14),
                (Ne.fillStyle = "#6f879e"),
                Ne.fillRect(n + 2, l + 2 * G - 10, G - 4, 10),
                (Ne.fillStyle = "#c9d2db"),
                void Ne.fillRect(n + G - 16, l + G + 18, 6, 10)
              );
            const r = m.occ[o];
            r &&
              (r.screamed &&
                ((Ne.fillStyle = `rgba(255,40,40,${0.35 + 0.25 * Math.sin(14 * e)})`),
                Ne.beginPath(),
                Ne.arc(n + G / 2, l + G / 2, 0.55 * G, 0, 7),
                Ne.fill()),
              Ne.drawImage(r.face, n + 5, l + 2, G - 10, G - 10));
          }),
        pt.forEach((e) => {
          Xe.complete && Ne.drawImage(Xe, e.x * G + 4, e.y * G + 4, G - 8, G - 8);
        }),
        (Ne.fillStyle = A ? "rgba(142,68,173,.85)" : S ? "rgba(211,47,47,.85)" : "rgba(47,160,59,.85)"),
        Ne.fillRect(y.x * G + 5, y.y * G + 5, G - 10, G - 10),
        A && (Ne.globalAlpha = 0.55),
        _e && Ne.drawImage(_e, y.x * G + 7, y.y * G + 7, G - 14, G - 14),
        (Ne.globalAlpha = 1),
        r &&
          "restroom" === m.kind &&
          (m.stalls.forEach(([e], t) => {
            !m.opened[t] ||
              (me && me[0] === e) ||
              ((Ne.fillStyle = "#6f879e"), Ne.fillRect(e * G + G - 10, 3 * G - 6, 6, 0.7 * G));
          }),
          me))
      ) {
        const e = De.width,
          [t, a] = me,
          o = t * G + G / 2;
        (Ne.fillStyle = "rgba(0,0,0,.86)"), Ne.fillRect(0, 0, e, e);
        const n = Ne.createRadialGradient(o, a * G, 2, o, a * G, 1.6 * G);
        n.addColorStop(0, "rgba(255,170,60,.5)"),
          n.addColorStop(1, "rgba(255,170,60,0)"),
          (Ne.fillStyle = n),
          Ne.fillRect(o - 1.6 * G, a * G - G, 3.2 * G, 3.4 * G),
          (Ne.fillStyle = "#26303a"),
          Ne.fillRect(t * G + 2, 3 * G - 7, G - 4, 12),
          (Ne.fillStyle = "#3a4754"),
          Ne.fillRect(t * G + 2, 3 * G - 7, G - 4, 3),
          _e &&
            (Ne.save(),
            (Ne.filter = "brightness(0)"),
            Ne.drawImage(_e, y.x * G + 7, y.y * G + 7, G - 14, G - 14),
            Ne.restore()),
          (Ne.strokeStyle = "#ff9800"),
          (Ne.lineWidth = 5),
          Ne.beginPath(),
          Ne.arc(o, a * G + 6, 14, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * oe),
          Ne.stroke(),
          Ge(o + rint(-8, 8), a * G + 6, 2, ["#ffb300", "#ff7b00", "#fff3a8"], 5);
      }
      if ("vents" === m.kind) {
        const e = De.width,
          t = Ne.createRadialGradient(s, f, 1.1 * G, s, f, 3.4 * G);
        t.addColorStop(0, "rgba(0,0,0,0)"),
          t.addColorStop(1, "rgba(0,0,0,.94)"),
          (Ne.fillStyle = t),
          Ne.fillRect(0, 0, e, e);
      }
      if (r) {
        if (B) {
          const [e, t] = V[m.vault],
            a = ((y.x + e + 1) * G) / 2,
            o = ((y.y + t + 1) * G) / 2;
          Ge(a, o, 3, ["#ffb300", "#ff7b00", "#fff3a8"], 6);
        }
        !(function (e) {
          const t = $e[m.id] || 0;
          if (t <= 0) return;
          const a = De.width;
          (Ne.fillStyle = `rgba(140,146,152,${Math.min(0.7, 0.7 * t)})`), Ne.fillRect(0, 0, a, a);
          for (let o = 0; o < 18; o++) {
            const n = ((97 * o + e * (14 + (o % 4) * 9)) % (a + 200)) - 100,
              l = ((61 * o) % a) + 30 * Math.sin(0.6 * e + o),
              r = 70 + (o % 5) * 18,
              i = Ne.createRadialGradient(n, l, 0, n, l, r);
            i.addColorStop(0, `rgba(185,190,196,${0.6 * t})`),
              i.addColorStop(1, "rgba(190,195,200,0)"),
              (Ne.fillStyle = i),
              Ne.fillRect(n - r, l - r, 2 * r, 2 * r);
          }
          if (t > 0.3) {
            const t = Ne.createRadialGradient(a / 2, a / 2, 0.3 * a, a / 2, a / 2, 0.75 * a),
              o = 0.5 + 0.5 * Math.sin(8 * e);
            t.addColorStop(0, "rgba(160,0,0,0)"),
              t.addColorStop(1, `rgba(170,0,0,${0.25 + 0.25 * o})`),
              (Ne.fillStyle = t),
              Ne.fillRect(0, 0, a, a);
          }
        })(e);
      }
      if (I > 0) {
        const t = De.width,
          a = Math.min(1, I / j),
          o = 0.85 + 0.15 * Math.sin(14 * e),
          n = Ne.createRadialGradient(t / 2, t / 2, t * (0.5 - 0.25 * a), t / 2, t / 2, 0.78 * t);
        n.addColorStop(0, `rgba(255,0,0,${0.12 * a})`),
          n.addColorStop(1, `rgba(255,0,0,${0.65 * a * o})`),
          (Ne.fillStyle = n),
          Ne.fillRect(0, 0, t, t);
      }
      S &&
        ((Ne.fillStyle = `rgba(255,0,0,${0.08 + 0.07 * Math.sin(9 * e)})`),
        Ne.fillRect(0, 0, De.width, De.height)),
        k > 0 &&
          ((Ne.fillStyle = `rgba(255,0,0,${k})`),
          Ne.fillRect(0, 0, De.width, De.height),
          (k = Math.max(0, k - 0.04)));
      const h = De.width;
      if (S && Fe.some((e) => e.room === m.id)) {
        const t = Math.floor(7 * e) % 2,
          a = Ne.createLinearGradient(0, 0, h, 0),
          o = t ? "255,20,20" : "30,90,255",
          n = t ? "30,90,255" : "255,20,20";
        a.addColorStop(0, `rgba(${o},.42)`),
          a.addColorStop(0.3, `rgba(${o},0)`),
          a.addColorStop(0.7, `rgba(${n},0)`),
          a.addColorStop(1, `rgba(${n},.42)`),
          (Ne.fillStyle = a),
          Ne.fillRect(0, 0, h, h);
      }
      if (t <= 5 && !$) {
        const a = Math.pow(Math.max(0, Math.sin(e * Math.PI * (2 + 0.5 * (5 - t)))), 6),
          o = Ne.createRadialGradient(h / 2, h / 2, 0.25 * h, h / 2, h / 2, 0.75 * h);
        o.addColorStop(0, "rgba(80,0,0,0)"),
          o.addColorStop(1, `rgba(90,0,0,${0.35 + 0.4 * a})`),
          (Ne.fillStyle = o),
          Ne.fillRect(0, 0, h, h);
      }
      for (let e = He.length - 1; e >= 0; e--) {
        const t = He[e];
        (t.x += t.vx),
          (t.y += t.vy),
          (t.vy += 0.25),
          (t.vx *= 0.97),
          (t.life -= t.decay),
          t.life <= 0
            ? He.splice(e, 1)
            : ((Ne.globalAlpha = Math.min(1, 1.5 * t.life)),
              (Ne.fillStyle = t.col),
              Ne.beginPath(),
              Ne.arc(t.x, t.y, t.r * t.life, 0, 2 * Math.PI),
              Ne.fill());
      }
      (Ne.globalAlpha = 1),
        Pe > 0 &&
          ((Ne.fillStyle = `rgba(0,0,0,${Pe})`), Ne.fillRect(0, 0, h, h), (Pe = Math.max(0, Pe - 0.14))),
        Ne.restore();
      const p = (r && $e[m.id]) || 0;
      if (p > 0.05 && !$) {
        const t = kt.getContext("2d"),
          a = 0.5 + 0.5 * Math.sin(5.5 * e),
          o = 1 + 0.05 * p * a,
          n = 3 + 14 * p;
        t.clearRect(0, 0, h, h),
          t.drawImage(De, 0, 0),
          (Ne.fillStyle = "#000"),
          Ne.fillRect(0, 0, h, h),
          Ne.save(),
          Ne.translate(h / 2, h / 2),
          Ne.scale(o, o),
          Ne.translate(-h / 2, -h / 2);
        for (let t = 0; t < h; t += 6) {
          const a = Math.sin(0.045 * t + 5 * e) * n + Math.sin(0.013 * t - 2.3 * e) * n * 0.5;
          Ne.drawImage(kt, 0, t, h, 6, a, t, h, 6);
        }
        (Ne.globalAlpha = 0.22 * p),
          Ne.drawImage(kt, 0.8 * -n, 0.3 * n),
          Ne.drawImage(kt, 0.8 * n, 0.3 * -n),
          (Ne.globalAlpha = 1),
          Ne.restore(),
          (Ne.fillStyle = `rgba(80,105,30,${0.1 * p + 0.08 * p * a})`),
          Ne.fillRect(0, 0, h, h);
        const l = Ne.createRadialGradient(h / 2, h / 2, h * (0.42 - 0.15 * p), h / 2, h / 2, 0.75 * h);
        l.addColorStop(0, "rgba(0,0,0,0)"),
          l.addColorStop(1, `rgba(10,0,0,${0.35 * p + 0.3 * p * a})`),
          (Ne.fillStyle = l),
          Ne.fillRect(0, 0, h, h);
      }
      const g = document.getElementById("atTime");
      (g.textContent = (r && !W) || d ? "" : `⏱ ${Math.ceil(t)}s`),
        g.classList.toggle("hot", t <= 6),
        (document.getElementById("atRoom").textContent = m.name);
      const M = document.getElementById("atGot");
      M.dataset.n !== String(u.length) &&
        ((M.dataset.n = u.length),
        (M.innerHTML = `<img src="${r ? b : a}" alt="" style="width:18px;height:18px;vertical-align:-3px;object-fit:contain"> ${u.length}`));
      const x = document.getElementById("atMsg");
      (x.textContent = E), (x.className = "at-msg" + (S ? " hot" : ""));
    }
    let Rt = [],
      Tt = [];
    const Ct = (e) => {
      if ("0" === e.key) {
        const e = Qe();
        return (
          (Rt = Rt.filter((t) => e - t < 1.5)),
          Rt.push(e),
          void (
            Rt.length >= 3 &&
            ((Rt = []),
            (function () {
              if (r) {
                if (!S) {
                  (S = !0), st(FL_I18N.L("ACCOUNT_SECURITY_COPS")), xe(), Ce(), we(), (je = 8), (k = 0.5);
                  for (let e = f.cops; e > 0; e--)
                    Fe.push({ room: h.lobby.id, x: V.down[0], y: V.down[1], wait: Qe() + 2 + 0.4 * e });
                }
                W || (W = Qe()), (E = FL_I18N.L("ARTTHEFT_TEST_ALARM_ON_POLICE_COMING"));
              } else ut(), (E = FL_I18N.L("ARTTHEFT_TEST_ALARM_ON_POLICE_COMING_2"));
            })())
          )
        );
      }
      if ("9" === e.key) {
        const e = Qe();
        return (
          (Tt = Tt.filter((t) => e - t < 1.5)),
          Tt.push(e),
          void (
            Tt.length >= 3 &&
            ((Tt = []),
            (A = !A),
            (I = 0),
            m.guards.forEach((e) => {
              e.hunt = !1;
            }),
            (E = A
              ? FL_I18N.L("ARTTHEFT_GHOST_MODE_SECURITY_CAN_T")
              : FL_I18N.L("ARTTHEFT_GHOST_MODE_OFF")))
          )
        );
      }
      const t = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right",
        w: "up",
        s: "down",
        a: "left",
        d: "right",
      }[e.key];
      t && (e.preventDefault(), gt(t));
    };
    document.addEventListener("keydown", Ct),
      ev.querySelectorAll(".esc-pad img").forEach((e) => (e.onclick = () => gt(e.dataset.d)));
    let Et = 0,
      At = 0;
    De.addEventListener("pointerdown", (e) => {
      (Et = e.clientX), (At = e.clientY);
    }),
      De.addEventListener("pointerup", (e) => {
        const t = e.clientX - Et,
          a = e.clientY - At;
        Math.max(Math.abs(t), Math.abs(a)) < 18 ||
          gt(Math.abs(t) > Math.abs(a) ? (t > 0 ? "right" : "left") : a > 0 ? "down" : "up");
      }),
      (document.getElementById("atAbort").onclick = () =>
        iosConfirm(FL_I18N.L("MILEV_RANGERS_ABORT"), FL_I18N.L("ARTTHEFT_DROP_EVERYTHING_AND_RUN_FOR"), () =>
          Ht((S || u.length) && chance(0.5) ? "caught" : "fled"),
        ));
    const It = (function () {
        const e = Se(),
          t = e.loop("laser-hum.mp3");
        return { vol: (e) => t.vol(Math.min(1, 3.2 * e)), off: () => e.off() };
      })(),
      jt = It.vol,
      Pt = ke(),
      Lt = () => {
        It.off(), Ot.off(), Pt.off(), Me && Me.off(), be && be.off();
      };
    Pt.set(m);
    let Ot = Te(r || d ? 120 : c, !r && !d),
      Bt = c;
    const Wt = setInterval(function () {
      if ($) return;
      if (!De.isConnected)
        return (
          ($ = !0), clearInterval(Wt), document.removeEventListener("keydown", Ct), Re(), Lt(), Ee(), void s()
        );
      const e = Qe();
      if (e >= c && !r && !d) return Ht("time");
      const t = Math.min(0.1, e - X);
      if (((X = e), r)) {
        (B = !!m.vault && !O && y.x === q[m.vault][0] && y.y === q[m.vault][1]),
          B &&
            ((L = Math.min(1, L + t / ie)),
            (je = Math.max(je, 1.5)),
            L >= 1 &&
              (function (e) {
                (O = !0), (B = !1), Me.drill(0), Me.clank(), dt("vault-open.mp3"), (je = 6);
                const [t, a] = V[m.vault];
                Ge((t + 0.5) * G, (a + 0.5) * G, 50, ["#8be9ff", "#ffffff", "#ffd84a", "#4fc3f7"], 10);
                const o = m.vault,
                  l = N[o],
                  r = q[l],
                  i = [2, 4, 6]
                    .flatMap((e) => [2, 4, 6].map((t) => [t, e]))
                    .filter(([e, t]) => !(e === r[0] && t === r[1]))
                    .sort(() => Math.random() - 0.5),
                  s = {
                    id: "vault",
                    c: -1,
                    r: -1,
                    inner: !0,
                    kind: "inner",
                    name: FL_I18N.L("ARTTHEFT_THE_VAULT"),
                    doors: { [l]: m.id },
                    pillars: [],
                    cams: [],
                    guards: [],
                    lasers: [],
                    ps: [],
                  };
                n.gems.forEach((e, t) => {
                  const [a, o] = i[t % i.length];
                  s.ps.push({ x: a, y: o, p: e, taken: !1 });
                }),
                  (h.rooms.vault = s),
                  (m.doors[o] = "vault"),
                  (pe = e),
                  Ot.off(),
                  (Ot = Te(de + fe)),
                  S
                    ? (E = FL_I18N.L("ARTTHEFT_THE_VAULT_IS_OPEN_GRAB"))
                    : ((W = e + de),
                      (E = FL_I18N.L("ARTTHEFT_THE_VAULT_IS_OPEN_SECURITY", { DE: de })));
              })(e));
        const a = "restroom" === m.kind && !!me;
        a &&
          ((oe = Math.min(1, oe + t / se)),
          (je = Math.max(je, 1.2)),
          oe >= 1 &&
            ((me = null),
            (m = h.rooms.vents),
            ([y.x, y.y] = m.start),
            (v = e),
            (Pe = 1),
            (He.length = 0),
            Ye.add("vents"),
            Pt.set(m),
            (E = FL_I18N.L("ARTTHEFT_YOU_RE_IN_THE_AIR")))),
          Me.drill(B || a ? 0.2 : 0),
          m.cams.forEach((e) => {
            if (!e.track) return;
            const [t, a] = _(e),
              o = Math.atan2((y.y + 0.5) * G - a, (y.x + 0.5) * G - t);
            e.base += 0.12 * (o - e.base);
          }),
          S &&
            W &&
            e < W &&
            ((W = 0), (E = FL_I18N.L("ARTTHEFT_YOU_WERE_SPOTTED_THE_GAS"))),
          W &&
            e >= W &&
            (U ||
              ((U = !0),
              (je = 8),
              (k = 0.4),
              xe(),
              Ce(),
              (E = FL_I18N.L("ARTTHEFT_SECURITY_GAS_EVERYONE_ELSE_GOT", { VALUE: fe - 1 })),
              Object.values(h.rooms).forEach((e) => {
                (e.guards = []), e.worker && (e.worker = null), e.npcs && (e.npcs = []);
              }),
              (Fe.length = 0),
              (pt = []),
              (I = 0)),
            Object.values(h.rooms).forEach((e) => {
              $e[e.id] = Math.min(1, ($e[e.id] || 0) + t * (e.inner || e.vault ? 0.2 : 0.14));
            })),
          "vents" === m.kind && e >= ge && (ge && Me.duct(), (ge = e + 2.5 + 3 * Math.random()));
        const o = $e[m.id] || 0;
        if (
          (Me.hiss(W && e >= W ? 0.015 + 0.1 * o : 0),
          o > 0.3 &&
            ((z += t),
            e >= J &&
              ((J = e + 1),
              (ve = (ve || 0) + 1),
              Me.cough("f" === state.gender),
              ve % 2 == 0 && st("f" === state.gender ? "DamageFemale" : "DamageMale"),
              (je = Math.max(je, 9)),
              (k = Math.max(k, 0.45)),
              (state.stats.Health = clamp(state.stats.Health - 3))),
            z >= fe))
        )
          return Ht("smoke");
      }
      if (S) I = Math.max(0, I - 1.5 * t);
      else {
        const a = lt(y.x, y.y, e);
        a
          ? ((j = a.guard ? (r ? 3 : 2) : r ? 1 : 0.8),
            (I += t),
            r && !a.guard && (P = !0),
            I >= j && ((I = 0), a.guard && bt(a.c), ut(a)))
          : (I = Math.max(0, I - 1.5 * t));
      }
      const a = Math.min(1, I / j);
      if (
        (Me.lock(a),
        a > 0 && e >= ye && (Me.beep(700 + 900 * a), (ye = e + 0.45 - 0.36 * a)),
        (function (e) {
          m.reach ||= te(m);
          for (const t of m.guards) {
            if (
              (rt(t, e) &&
                (!t.hunt && Qe() > C && (st("StopMan"), (C = Qe() + 3)),
                (t.hunt = !0),
                (t.lx = y.x),
                (t.ly = y.y),
                (t.lost = e)),
              e < (t.next || 0))
            )
              continue;
            let a, o;
            if (
              ((t.next = e + (t.hunt ? 0.42 : 0.95)),
              t.hunt && ((a = t.lx), (o = t.ly), t.x === a && t.y === o && e - t.lost > 2.5 && (t.hunt = !1)),
              !t.hunt)
            ) {
              if (null == t.px || (t.x === t.px && t.y === t.py)) {
                const e = [...m.reach].map((e) => e.split(",").map(Number));
                [t.px, t.py] = any(e);
              }
              (a = t.px), (o = t.py);
            }
            const [n, l] = ft(m, t.x, t.y, a, o);
            if (
              ((n === t.x && l === t.y) || (t.base = Math.atan2(l - t.y, n - t.x)),
              (t.x = n),
              (t.y = l),
              (t.amp = t.hunt ? 0.15 : 0.55),
              t.x === y.x && t.y === y.y && !A)
            )
              return Qe() > C && (st("StopMan"), (C = Qe() + 3)), Ht("caught");
          }
        })(e),
        $)
      )
        return;
      if (
        (m.npcs &&
          m.npcs.forEach((t) => {
            if (t.still || e < (t.next || 0)) return;
            t.next = e + 1.2 + 1.6 * Math.random();
            const [a, o] = any(Object.values(D)),
              n = t.x + a,
              l = t.y + o;
            !(n >= 1 && l >= 3 && n <= H - 2 && l <= H - 2) ||
              et(m, n, l) ||
              (n === y.x && l === y.y) ||
              m.npcs.some((e) => e.x === n && e.y === l) ||
              ((t.x = n), (t.y = l));
          }),
        yt &&
          (pt.forEach((t) => {
            e < t.next || ((t.next = e + 0.16), ([t.x, t.y] = ft(m, t.x, t.y, y.x, y.y)));
          }),
          pt.some((e) => Math.abs(e.x - y.x) + Math.abs(e.y - y.y) <= 1) || e - yt > 2.8))
      )
        return Ht("privacy");
      if ("office" === m.kind && m.worker && !m.worker.alerted && !A && e - v > 0.5) {
        const e = m.worker;
        (e.alerted = !0),
          dt(e.female ? "scream-f.mp3" : "scream-m.mp3", 0.9),
          (je = 9),
          (k = 0.5),
          Object.values(h.rooms)
            .flatMap((e) => e.guards.slice())
            .slice(0, 2)
            .forEach(bt),
          ut({ worker: !0 }),
          (E = FL_I18N.L("ARTTHEFT_A_WORKER_SAW_YOU_AND"));
      }
      if (e > R && it(y.x, y.y, e)) (R = e + 0.9), ut();
      else if (S) {
        const t = lt(y.x, y.y, e);
        t && t.guard ? bt(t.c) : t && r && (P = !0);
      }
      S && e >= x && ((x = e + f.copStep), ht());
      let o = 99;
      e - v > 0.7 &&
        m.lasers.forEach((t) => {
          const a = tt(t, e);
          Array.isArray(a) &&
            a.forEach(([e, t]) => {
              o = Math.min(o, Math.hypot(e - y.x, t - y.y));
            });
        }),
        jt(o > 3 ? 0 : 0.11 * Math.pow(1 - o / 3.2, 1.6) + (o < 1.1 ? 0.03 : 0));
      const l = r ? Ae(e) : d ? 1 / 0 : c - e,
        i = Math.ceil(l);
      if ((Ot.update(l !== 1 / 0 ? l : Math.max(25, 120 - e)), l !== 1 / 0 && i < Bt)) {
        (Bt = i), Ot.tick(i <= 5);
        const e = document.getElementById("atTime");
        e.classList.remove("tick"), e.offsetWidth, e.classList.add("tick");
      }
      xt();
    }, 33);
    function Ht(e) {
      if ($) return;
      ($ = !0),
        clearInterval(Wt),
        document.removeEventListener("keydown", Ct),
        Re(),
        Lt(),
        setTimeout(Ee, 700),
        (n.camFace = P);
      const t = [...i];
      setTimeout(() => {
        s(t),
          ct.forEach((e) => {
            e.pause();
          }),
          (ct.length = 0);
      }, 450);
      const a = "caught" === e || "time" === e || "outside" === e || "privacy" === e,
        l = "escaped" === e,
        r = "smoke" === e;
      if (
        (r && ((k = 0.9), (je = 8), (Pe = 0)),
        a &&
          ((k = 0.8),
          (je = 8),
          st(FL_I18N.L("ACCOUNT_SECURITY_COPS")),
          Ge(y.x * G + G / 2, y.y * G + G / 2, 40, ["#ff2a2a", "#ff7b7b", "#ffffff"], 11)),
        l)
      ) {
        st("ChaChing");
        for (let e = 0; e < 4; e++)
          Ge(
            rint(60, De.width - 60),
            rint(60, De.width - 60),
            20,
            ["#ffd84a", "#3ddc5a", "#ffffff", "#4fc3f7"],
            8,
          );
      }
      const c = setInterval(() => {
          De.isConnected && xt();
        }, 33),
        d = {
          escaped: () => Ie(n, u, S),
          empty: () => We(n, !0),
          fled: () => We(n),
          caught: () => Oe(n, u),
          time: () => Oe(n, u, "time"),
          outside: () => Oe(n, u, "outside"),
          smoke: () =>
            (function (e) {
              say(FL_I18N.L("ARTTHEFT_I_COLLAPSED_IN_THE_SECURITY", { NAME: e.name })),
                die(FL_I18N.L("ARTTHEFT_SMOKE_INHALATION_DURING_A_JEWEL"));
            })(n),
          privacy: () =>
            (function (e) {
              say(
                FL_I18N.L("ARTTHEFT_I_BARGED_INTO_AN_OCCUPIED", { NAME: e.name }),
              ),
                Ke(e.name),
                say(FL_I18N.L("ARTTHEFT_BANNED_ME_FOR_LIFE", { NAME: e.name })),
                jCard({
                  tag: FL_I18N.L("CRIME_AND_JEWEL_HEIST"),
                  iconSrc: o,
                  title: FL_I18N.L("ARTTHEFT_KICKED_OUT"),
                  lead: `${FL_I18N.L("ARTTHEFT_YOU_YANKED_OPEN_A_BATHROOM", { NAME: e.name })}<br><br>${FL_I18N.L("ARTTHEFT_YOU_RE_BEING_CHARGED_WITH", { NAME: e.name })}`,
                  rows: [
                    [FL_I18N.L("ARTTHEFT_DIAMONDS_STOLEN"), FL_I18N.L("JOBS_NONE")],
                    [FL_I18N.L("ARTTHEFT_CHARGE"), FL_I18N.L("ARTTHEFT_PRIVACY_VIOLATIONS")],
                    [FL_I18N.L("ARTTHEFT_BANNED_FROM"), e.name],
                    [FL_I18N.L("ARTTHEFT_CASE_STATUS"), FL_I18N.L("ARTTHEFT_GOING_TO_COURT")],
                  ],
                  choices: [
                    [
                      FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"),
                      () => {
                        screen.classList.remove("open"), busted(FL_I18N.L("ARTTHEFT_PRIVACY_VIOLATIONS_2"));
                      },
                    ],
                  ],
                });
            })(n),
        }[e];
      setTimeout(
        () => {
          clearInterval(c), evWrap.classList.remove("open"), setTimeout(d, 200);
        },
        a || r ? 1400 : l ? 1100 : 250,
      );
    }
    evWrap.classList.add("open"), xt();
  }
  function Ie(t, o, n) {
    const i = e(),
      s = o.reduce((e, t) => e + t.value, 0),
      c = !!t.bank;
    o.forEach((e) => i.stash.push({ ...e, from: t.name, heat: 100, at: state.age })),
      i.heists++,
      (i.notoriety = clamp(i.notoriety + (n ? 25 : 12) + (s > 5e6 ? 15 : 0))),
      c && (i.banks = (i.banks || 0) + 1),
      c || (i.stolen = (i.stolen ?? i.stash.length - o.length + (i.sold || 0)) + o.length);
    const d = c
      ? t.camFace &&
        (function (t, a) {
          const o = e(),
            n = o.wanted;
          return (
            (o.wanted = {
              rank: n ? Math.max(1, n.rank - rint(1, 3)) : rint(1, 10),
              age: state.age,
              reward: localPrice(1e4 * rint(25, 200)),
              sketch: Pe(),
              store: t.name,
              haul: a.length,
              value: a.reduce((e, t) => e + t.value, 0),
              up: !!n,
            }),
            (o.notoriety = clamp(o.notoriety + 25)),
            say(
              n
                ? FL_I18N.L("ARTTHEFT_SECURITY_FOOTAGE_FROM_MOVED_ME", { NAME: t.name, RANK: o.wanted.rank })
                : FL_I18N.L("ARTTHEFT_SECURITY_FOOTAGE_FROM_PUT_ME", { NAME: t.name, RANK: o.wanted.rank }),
            ),
            !0
          );
        })(t, o)
      : (function () {
          const t = e();
          return (
            !(t.wanted || (t.stolen || 0) < 20) &&
            t.camSeen > 0 &&
            ((t.wanted = {
              rank: rint(1, 10),
              age: state.age,
              reward: localPrice(1e4 * rint(10, 100)),
              sketch: Pe(),
            }),
            (t.notoriety = clamp(t.notoriety + 20)),
            say(FL_I18N.L("ARTTHEFT_THE_FBI_ADDED_ME_TO", { RANK: t.wanted.rank })),
            !0)
          );
        })();
    (t.ps = []),
      (t.robbed = !0),
      say(
        c
          ? FL_I18N.L("ARTTHEFT_I_CRACKED_THE_VAULT_AT", { NAME: t.name, LENGTH: o.length, S: S(o), L: l(s) })
          : FL_I18N.L("ARTTHEFT_I_BROKE_INTO_AND_STOLE", { NAME: t.name, LENGTH: o.length, VALUE: o.length > 1 ? "s" : "", L: l(s) }),
      );
    const f = o.slice().sort((e, t) => t.value - e.value)[0],
      h = p(f);
    h && say(FL_I18N.L("ARTTHEFT_THE_THEFT_OF_BECAME_WORLD", { TITLE: f.title }));
    const u = c
        ? h
          ? FL_I18N.L("ARTTHEFT_THE_SCORE_OF_THE_CENTURY")
          : FL_I18N.L("ARTTHEFT_THE_VAULT_JOB")
        : h
          ? FL_I18N.L("ARTTHEFT_THE_HEIST_OF_THE_CENTURY")
          : o.length > 3
            ? FL_I18N.L("ARTTHEFT_A_DARING_HEIST")
            : FL_I18N.L("ARTTHEFT_A_STOLEN_MASTERPIECE"),
      m = c
        ? h
          ? FL_I18N.L("ARTTHEFT_THE_ALONE_IS_WORTH_EVERY", { TITLE: f.title, L: l(f.value) })
          : FL_I18N.L("ARTTHEFT_THE_STORE_WON_T_EVEN")
        : h
          ? FL_I18N.L("ARTTHEFT_STEALING_MADE_HEADLINES_AROUND_THE", { TITLE: f.title })
          : any(j);
    ev.classList.remove("death18"),
      (ev.innerHTML = `<div class="jcw at${h ? " rt-fame-card" : ""}">${h ? y : ""}<div class="jm-tag" style="margin-top:12px">${c ? FL_I18N.L("CRIME_AND_JEWEL_HEIST") : FL_I18N.L("CRIME_AND_ART_THEFT")}</div><h4><img src="${c ? "crime/jewel.png" : a}" alt=""><span>${u}</span></h4>
      <div class="lead">${FL_I18N.L("ARTTHEFT_NOW_IN_YOUR_POSSESSION", { LENGTH: o.length, S: S(o), VALUE: o.length > 1 ? "are" : "is", M: m, VALUE_2: n ? `<br><br>${FL_I18N.L("ARTTHEFT_YOU_TRIPPED_THE_ALARM_SO")}` : "" })}</div>
      <div class="at-big"><i class="at-frame${w(f) ? " gem" : ""}"><img src="${v(f)}" alt=""></i><b>"${f.title}"</b><span>${w(f) ? `${f.cut} • ${f.rarity}` : `${f.artist}, ${f.year} • ${f.rarity}`}</span></div>
      <div class="at-strip">${o.map((e) => `<i class="at-frame sm${w(e) ? " gem" : ""}"><img src="${v(e)}" alt=""></i>`).join("")}</div>
      <table class="jc"><tbody><tr><td><b>${FL_I18N.L("ARTTHEFT_STOLEN_2", { VALUE: c ? FL_I18N.L("MUSICIAN_DIAMONDS") : FL_I18N.L("ARTTHEFT_PAINTINGS") })}</b> ${o.length}</td></tr><tr><td><b>${FL_I18N.L("ARTTHEFT_ESTIMATED_VALUE_2")}</b> ${l(s)}</td></tr><tr><td><b>${FL_I18N.L("JOBS_AND_STATUS")}</b> ${FL_I18N.L("ARTTHEFT_HIDDEN_IN_YOUR_STASH")}</td></tr></tbody></table>
      <div class="ev-bars nb"><b>${FL_I18N.L("CRIME_AND_NOTORIETY")}</b><i><u style="width:${Math.max(3, i.notoriety)}%;background:${r}"></u></i></div>
      <button class="jm-apply ev-btn" id="atStash">${c ? FL_I18N.L("ARTTHEFT_VIEW_YOUR_DIAMONDS") : FL_I18N.L("ARTTHEFT_VIEW_YOUR_STOLEN_ART")}</button><button class="jm-apply ev-btn" id="atOk">${FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE")}</button></div>`),
      (ev.style.overflow = "");
    const g = c ? () => window.openAssets() : Ye;
    (document.getElementById("atStash").onclick = () => {
      if ((play("choice"), d)) return Le(!0, g);
      evWrap.classList.remove("open"), g();
    }),
      (document.getElementById("atOk").onclick = () => {
        if ((play("choice"), d)) return Le(!0);
        evWrap.classList.remove("open");
      }),
      evWrap.classList.add("open");
  }
  const je = "heirloom/dana-scullys-id-badge.png";
  function Pe() {
    const e = document.querySelector(".phone > .profile canvas.avatar"),
      t = document.createElement("canvas"),
      a = t.getContext("2d");
    if (((t.width = t.height = 140), (a.fillStyle = "#efe8d6"), a.fillRect(0, 0, 140, 140), e)) {
      const t = 112,
        o = document.createElement("canvas"),
        n = o.getContext("2d");
      (o.width = o.height = t), n.drawImage(e, 0, 0, t, t);
      const l = n.getImageData(0, 0, t, t),
        r = l.data,
        i = new Float32Array(t * t),
        s = new Float32Array(t * t);
      for (let e = 0; e < t * t; e++)
        (i[e] = (0.3 * r[4 * e] + 0.59 * r[4 * e + 1] + 0.11 * r[4 * e + 2]) / 255),
          (s[e] = r[4 * e + 3] / 255);
      const c = (e, a) => {
        const o = Math.min(t - 1, Math.max(0, a)) * t + Math.min(t - 1, Math.max(0, e));
        return i[o] * s[o] + (1 - s[o]);
      };
      for (let e = 0; e < t; e++)
        for (let a = 0; a < t; a++) {
          const o =
              c(a + 1, e - 1) +
              2 * c(a + 1, e) +
              c(a + 1, e + 1) -
              c(a - 1, e - 1) -
              2 * c(a - 1, e) -
              c(a - 1, e + 1),
            n =
              c(a - 1, e + 1) +
              2 * c(a, e + 1) +
              c(a + 1, e + 1) -
              c(a - 1, e - 1) -
              2 * c(a, e - 1) -
              c(a + 1, e - 1),
            l = e * t + a,
            d = Math.min(1, 1.6 * Math.hypot(o, n)),
            f = (1 - i[l]) * s[l] * 0.28,
            h = Math.min(0.95, d + f);
          (r[4 * l] = 239 - 190 * h),
            (r[4 * l + 1] = 232 - 185 * h),
            (r[4 * l + 2] = 214 - 175 * h),
            (r[4 * l + 3] = 255 * Math.max(s[l], d));
        }
      n.putImageData(l, 0, 0), a.drawImage(o, 14, 12);
    }
    (a.strokeStyle = "rgba(60,55,50,.13)"), (a.lineWidth = 1);
    for (let e = 0; e < 60; e++) {
      const e = rint(0, 140),
        t = rint(0, 140);
      a.beginPath(), a.moveTo(e, t), a.lineTo(e + rint(8, 22), t - rint(8, 22)), a.stroke();
    }
    return t.toDataURL("image/jpeg", 0.75);
  }
  function Le(t, a) {
    const o = e(),
      n = o.wanted,
      i = !!n.store,
      s = i
        ? FL_I18N.L("ARTTHEFT_SECURITY_CAMERAS_AT_CAUGHT_YOUR", { STORE: n.store, VALUE: n.up ? FL_I18N.L("ARTTHEFT_MOVED_YOU_UP_TO_ON", { RANK: n.rank }) : FL_I18N.L("ARTTHEFT_ADDED_YOU_TO") })
        : FL_I18N.L("ARTTHEFT_YOU_VE_STOLEN_PAINTINGS_AND", { STOLEN: o.stolen }),
      c = i
        ? FL_I18N.L("ARTTHEFT_ARMED_ROBBERY_DIAMOND", { STORE: n.store, HAUL: n.haul, VALUE: 1 === n.haul ? "" : "s" })
        : FL_I18N.L("ARTTHEFT_GRAND_THEFT_OF_FINE_ART", { STOLEN: o.stolen }),
      d = i
        ? [
            [FL_I18N.L("ARTTHEFT_RANKING"), `#${n.rank} of 10`],
            [FL_I18N.L("ARTTHEFT_WANTED_FOR"), FL_I18N.L("ARTTHEFT_ROBBING", { STORE: n.store })],
            [FL_I18N.L("ARTTHEFT_DIAMONDS_TAKEN"), `${n.haul} (${l(n.value)})`],
            [FL_I18N.L("MAFIA_EVIDENCE"), FL_I18N.L("ARTTHEFT_SECURITY_CAMERA_FOOTAGE")],
          ]
        : [
            [FL_I18N.L("ARTTHEFT_RANKING"), `#${n.rank} of 10`],
            [FL_I18N.L("ARTTHEFT_PAINTINGS_STOLEN"), o.stolen],
            [FL_I18N.L("ARTTHEFT_SEEN_ON_CAMERA"), FL_I18N.L("ARTTHEFT_TIME", { CAM_SEEN: o.camSeen, VALUE: o.camSeen > 1 ? "s" : "" })],
          ];
    ev.classList.remove("death18"),
      (ev.innerHTML = `<div class="jcw at"><div class="jm-tag" style="margin-top:12px">FBI</div><h4><img src="${je}" alt=""><span>${t ? FL_I18N.L("ARTTHEFT_YOU_RE_ON_THE_FBI") : FL_I18N.L("ARTTHEFT_FBI_TEN_MOST_WANTED")}</span></h4>
      <div class="lead">${t ? s : FL_I18N.L("ARTTHEFT_YOUR_SKETCH_IS_ON_THE")}</div>
      <div class="at-wanted"><div class="aw-h">${FL_I18N.L("MARKET_HORSES_WANTED")}</div><div class="aw-s">${FL_I18N.L("ARTTHEFT_BY_THE_FBI")}</div><img src="${n.sketch}" alt="Sketch"><div class="aw-r">${FL_I18N.L("ARTTHEFT_MOST_WANTED", { RANK: n.rank })}</div>
        <div class="aw-c">${c}</div><div class="aw-rw">${FL_I18N.L("ARTTHEFT_REWARD", { L: l(n.reward) })}</div></div>
      <table class="jc"><tbody>${d.map(([e, t]) => `<tr><td><b>${e}:</b> ${t}</td></tr>`).join("")}</tbody></table>
      <div class="ev-bars nb"><b>${FL_I18N.L("CRIME_AND_NOTORIETY")}</b><i><u style="width:${Math.max(3, o.notoriety)}%;background:${r}"></u></i></div>
      <button class="jm-apply ev-btn" id="atWantedOk">${FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE")}</button></div>`),
      (ev.style.overflow = ""),
      (ev.scrollTop = 0),
      t && crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")),
      (document.getElementById("atWantedOk").onclick = () => {
        play("choice"), evWrap.classList.remove("open"), a && a();
      }),
      evWrap.classList.add("open");
  }
  function Oe(t, a, n) {
    const i = e(),
      s = !!t.bank;
    i.caught++,
      (i.notoriety = clamp(i.notoriety + 10)),
      say(s ? FL_I18N.L("ARTTHEFT_I_WAS_ARRESTED_ROBBING", { NAME: t.name }) : FL_I18N.L("ARTTHEFT_I_WAS_CAUGHT_TRYING_TO", { NAME: t.name })),
      s && (Ke(t.name), say(FL_I18N.L("ARTTHEFT_BANNED_ME_FOR_LIFE", { NAME: t.name })));
    const c = s ? "diamonds" : "art",
      d =
        ("outside" === n
          ? FL_I18N.L("ARTTHEFT_YOU_WALKED_OUT_OF_STRAIGHT", { NAME: t.name })
          : "time" === n
            ? FL_I18N.L("ARTTHEFT_YOU_TOOK_TOO_LONG_INSIDE", { NAME: t.name, C: c })
            : FL_I18N.L("ARTTHEFT_THE_POLICE_CORNERED_YOU_INSIDE", { NAME: t.name, VALUE: s ? FL_I18N.L("CRIME_AND_ARMED_ROBBERY") : FL_I18N.L("ARTTHEFT_ART_THEFT") })) +
        (s ? `<br><br>${FL_I18N.L("ARTTHEFT_HAS_BANNED_YOU_FOR_LIFE", { NAME: t.name })}` : "");
    jCard({
      tag: s ? FL_I18N.L("CRIME_AND_JEWEL_HEIST") : FL_I18N.L("CRIME_AND_ART_THEFT"),
      iconSrc: o,
      title: "outside" === n ? FL_I18N.L("ARTTHEFT_SURROUNDED") : "time" === n ? FL_I18N.L("ARTTHEFT_OUT_OF_TIME") : FL_I18N.L("ARTTHEFT_CAUGHT_IN_THE_ACT"),
      lead: d,
      rows: [
        [s ? FL_I18N.L("ARTTHEFT_DIAMONDS_RECOVERED") : FL_I18N.L("ARTTHEFT_ARTWORK_RECOVERED"), a.length ? FL_I18N.L("ARTTHEFT_YES", { LENGTH: a.length }) : FL_I18N.L("ARTTHEFT_NOTHING_TAKEN")],
        [FL_I18N.L("ARTTHEFT_CHARGE"), s ? FL_I18N.L("ARTTHEFT_JEWEL_HEIST") : FL_I18N.L("ARTTHEFT_ART_THEFT_2")],
        ...(s ? [[FL_I18N.L("ARTTHEFT_BANNED_FROM"), t.name]] : []),
        [FL_I18N.L("ARTTHEFT_CASE_STATUS"), FL_I18N.L("MONEY_AND_PENDING")],
      ],
      bars: [[FL_I18N.L("CRIME_AND_NOTORIETY"), i.notoriety, r]],
      choices: [
        [
          FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"),
          () => {
            screen.classList.remove("open"),
              (function (t, a) {
                const n = e(),
                  r = n.stash.splice(0),
                  i = [...a, ...r],
                  s = i.reduce((e, t) => e + t.value, 0),
                  c = Math.max(0, Math.log10(Math.max(1, s)) - 4),
                  d = Math.round(clamp(1 + 2.2 * c, 1, 25)),
                  f = Math.round(clamp(2 * d + 2 + c, 4, 45)),
                  h = a.reduce((e, t) => e + t.value, 0),
                  u = t.bank
                    ? a.length
                      ? FL_I18N.L("ARTTHEFT_ROBBING_OF_IN_DIAMONDS", { NAME: t.name, L: l(h) })
                      : FL_I18N.L("ARTTHEFT_ATTEMPTING_TO_ROB", { NAME: t.name })
                    : i.length
                      ? FL_I18N.L("ARTTHEFT_STEALING_ART_WORTH", { L: l(s) })
                      : FL_I18N.L("ARTTHEFT_ATTEMPTED_ART_THEFT"),
                  m = `${u}${r.length ? FL_I18N.L("ARTTHEFT_AND_POSSESSING", { VALUE: $(r) }) : ""}`;
                (CHARGES[m] = [Math.max(d, t.bank ? 5 : 1), Math.max(f, t.bank ? 15 : 4)]),
                  say(
                    r.length
                      ? FL_I18N.L("ARTTHEFT_THE_POLICE_RAIDED_MY_HOME", { VALUE: $(r), L: l(r.reduce((e, t) => e + t.value, 0)) })
                      : FL_I18N.L("ARTTHEFT_THE_POLICE_RAIDED_MY_HOME_2"),
                  );
                const p = () => {
                  play("choice"), evWrap.classList.remove("open"), screen.classList.remove("open"), busted(m);
                };
                ev.classList.remove("death18"),
                  (ev.innerHTML = `<div class="jcw at"><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("SERIAL_KILLER_POLICE_RAID")}</div><h4><img src="${o}" alt=""><span>${FL_I18N.L("ARTTHEFT_YOUR_HOME_WAS_RAIDED")}</span></h4>
      <div class="lead">${any(Be)}<br><br>${r.length ? FL_I18N.L("ARTTHEFT_THEY_FOUND_HIDDEN_IN_YOUR", { VALUE: $(r), VALUE_2: r.length > 1 ? "them" : "it" }) : FL_I18N.L("ARTTHEFT_THEY_SEARCHED_EVERY_ROOM_BUT")}</div>
      ${r.length ? `<div class="at-strip">${r.map((e) => `<i class="at-frame sm${w(e) ? " gem" : ""}"><img src="${v(e)}" alt=""></i>`).join("")}</div>` : ""}
      <table class="jc"><tbody>${(function (
                    e,
                    t,
                  ) {
                    const a = (e) => `"${e.title}" (${l(e.value)})`,
                      o = [];
                    e.length && o.push([FL_I18N.L("ARTTHEFT_RECOVERED_AT_THE_SCENE"), e.map(a).join(", ")]);
                    const n = t.filter((e) => !w(e)),
                      r = t.filter(w);
                    n.length && o.push([FL_I18N.L("ARTTHEFT_PAINTINGS_CONFISCATED", { LENGTH: n.length }), n.map(a).join(", ")]);
                    r.length && o.push([FL_I18N.L("ARTTHEFT_DIAMONDS_CONFISCATED", { LENGTH: r.length }), r.map(a).join(", ")]);
                    o.length || o.push([FL_I18N.L("CRIME_AND_CONFISCATED"), FL_I18N.L("ACCOUNT_MARKET_NOTHING")]);
                    return o.map(([e, t]) => `<tr><td><b>${e}:</b> ${t}</td></tr>`).join("");
                  })(
                    a,
                    r,
                  )}<tr><td><b>${FL_I18N.L("ARTTHEFT_TOTAL_VALUE")}</b> ${l(s)}</td></tr>
        <tr><td><b>${FL_I18N.L("ARTTHEFT_CHARGES")}</b> ${m[0].toUpperCase() + m.slice(1)}</td></tr><tr><td><b>${FL_I18N.L("ARTTHEFT_POSSIBLE_SENTENCE")}</b> ${FL_I18N.L("ARTTHEFT_YEARS", { CHARGES: CHARGES[m][0], CHARGES_2: CHARGES[m][1] })}</td></tr></tbody></table>
      <button class="jm-apply ev-btn" id="atRaidOk">${FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE")}</button></div>`),
                  (ev.style.overflow = ""),
                  (ev.scrollTop = 0),
                  (document.getElementById("atRaidOk").onclick = p),
                  crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")),
                  evWrap.classList.add("open");
              })(t, a);
          },
        ],
      ],
    });
  }
  const Be = [
    FL_I18N.L("ARTTHEFT_OFFICERS_KICKED_IN_YOUR_FRONT"),
    FL_I18N.L("ARTTHEFT_A_SWAT_TEAM_SWARMED_YOUR"),
    FL_I18N.L("ARTTHEFT_DETECTIVES_TORE_YOUR_PLACE_APART"),
    FL_I18N.L("ARTTHEFT_POLICE_DOGS_SNIFFED_OUT_A"),
  ];
  function We(e, t) {
    say(FL_I18N.L("ARTTHEFT_I_BAILED_ON_ROBBING_AND", { NAME: e.name })),
      notice(
        t ? FL_I18N.L("ARTTHEFT_EMPTY_HANDED") : FL_I18N.L("ARTTHEFT_BAILED"),
        t
          ? FL_I18N.L("ARTTHEFT_YOU_SLIPPED_BACK_OUT_OF", { NAME: e.name, VALUE: e.bank ? "diamond" : "painting" })
          : FL_I18N.L("ARTTHEFT_YOU_DROPPED_EVERYTHING_AND_SLIPPED", { NAME: e.name }),
        null,
        !0,
      );
  }
  const He = (e) => (e > 60 ? "#d32f2f" : e > 30 ? "#f5841f" : "#2fa03b"),
    Ge = (e) =>
      `<div class="rel">${FL_I18N.L("ARTTHEFT_HEAT")} <i><u style="width:${Math.max(2, e)}%;background:${He(e)}"></u></i></div>`;
  function Ye() {
    const t = e(),
      o = t.stash.map((e, t) => [e, t]).filter(([e]) => !w(e)),
      r = t.stash.filter(w).length;
    (sTitle.textContent = FL_I18N.L("ARTTHEFT_STOLEN_ART")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => {
        screen.classList.remove("open"), L();
      }),
      (sList.innerHTML =
        `<div class="sec">${FL_I18N.L("ARTTHEFT_YOUR_STOLEN_ART_2")}</div>` +
        (o.length
          ? o
              .map(
                ([e, t]) =>
                  `<div class="row${p(e) ? " rt-fame" : ""}" data-st="${t}"><img src="${v(e)}" style="object-fit:contain"><div class="t"><b>${e.title} <em>(${e.rarity})</em></b>${Ge(e.heat)}<span>${FL_I18N.L("ARTTHEFT_ESTIMATED", { L: l(e.value) })}</span></div>${DOTS}</div>`,
              )
              .join("")
          : `<div class="row dis"><img src="${a}"><div class="t"><b>${FL_I18N.L("ARTTHEFT_NO_STOLEN_ART")}</b><span>${FL_I18N.L("ARTTHEFT_PULL_OFF_A_HEIST_TO")}</span></div></div>`) +
        `<div class="sec">${FL_I18N.L("ARTTHEFT_BLACK_MARKET")}</div><div class="row dis"><img src="${n}"><div class="t"><b>${FL_I18N.L("ARTTHEFT_FENCES_PAY_MORE_ONCE_A")}</b><span>${FL_I18N.L("ARTTHEFT_HEAT_DROPS_EVERY_YEAR_YOU")}</span></div></div>` +
        (r
          ? `<div class="row dis"><img src="${b}" style="object-fit:contain"><div class="t"><b>${FL_I18N.L("ARTTHEFT_YOUR_STOLEN_DIAMOND_IN_ASSETS", { R: r, VALUE: 1 === r ? " is" : "s are" })}</b><span>${FL_I18N.L("ARTTHEFT_SELL_ON_THE_DARK_WEB_2", { VALUE: 1 === r ? "it" : "them" })}</span></div></div>`
          : "")),
      sList.querySelectorAll("[data-st]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), Fe(t.stash[+e.dataset.st]);
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function Fe(t, a) {
    ev.classList.remove("death18"),
      (ev.innerHTML = `<div class="jcw at${p(t) ? " rt-fame-card" : ""}">${p(t) ? y : ""}<div class="jm-x" id="atX" style="left:-14px;top:-14px">${X_RED}</div><div class="jm-tag" style="margin-top:12px">${w(t) ? FL_I18N.L("ARTTHEFT_STOLEN_DIAMOND") : FL_I18N.L("ARTTHEFT_STOLEN_ART_2")}</div>
      <div class="at-big"><i class="at-frame${w(t) ? " gem" : ""}"><img src="${v(t)}" alt=""></i><b>"${t.title}"</b></div>
      <table class="jc"><tbody>${(w(
        t,
      )
        ? [
            [FL_I18N.L("TIMBER_METALS_CUT"), t.cut],
            [FL_I18N.L("JEWELRY_CARATS"), t.carats],
            [FL_I18N.L("ACCOUNT_MARKET_RARITY"), t.rarity],
            [FL_I18N.L("ARTTHEFT_ESTIMATED_VALUE"), l(t.value)],
            [FL_I18N.L("ARTTHEFT_STOLEN_FROM"), t.from],
          ]
        : [
            [FL_I18N.L("ARTTHEFT_ARTIST"), t.artist],
            [FL_I18N.L("WEB_AND_YEAR"), t.year],
            [FL_I18N.L("MENUS_AND_STYLE"), t.style],
            [FL_I18N.L("ACCOUNT_MARKET_RARITY"), t.rarity],
            [FL_I18N.L("ARTTHEFT_ESTIMATED_VALUE"), l(t.value)],
            [FL_I18N.L("ARTTHEFT_STOLEN_FROM"), t.from],
          ]
      )
        .map(([e, t]) => `<tr><td><b>${e}:</b> ${t}</td></tr>`)
        .join(
          "",
        )}</tbody></table>
      <div class="ev-bars nb"><b>${FL_I18N.L("ARTTHEFT_HEAT")}</b><i><u style="width:${Math.max(3, t.heat)}%;background:${He(t.heat)}"></u></i></div>
      <button class="jm-apply ev-btn" id="atSell">${w(t) ? FL_I18N.L("ARTTHEFT_SELL_ON_THE_DARK_WEB") : FL_I18N.L("ARTTHEFT_SELL_ON_THE_BLACK_MARKET")}</button><button class="jm-apply ev-btn" id="atKeep">${FL_I18N.L("MILEV_GENERAL_KEEP_IT_HIDDEN")}</button></div>`),
      (ev.style.overflow = "visible");
    const o = () => {
      evWrap.classList.remove("open"), (ev.style.overflow = "");
    };
    (document.getElementById("atX").onclick = o),
      (document.getElementById("atKeep").onclick = () => {
        play("choice"), o();
      }),
      (document.getElementById("atSell").onclick = () => {
        play("choice"),
          o(),
          setTimeout(
            () =>
              (function (t, a) {
                const o = e(),
                  i = w(t),
                  s = 1 - t.heat / 220,
                  c = (i ? Ne : De).filter((e) => !e.min || t.value >= localPrice(e.min)),
                  d = c.map((e) => ({
                    ...e,
                    offer:
                      100 *
                      Math.round((t.value * (e.cut[0] + Math.random() * (e.cut[1] - e.cut[0])) * s) / 100),
                  }));
                jCard({
                  tag: i ? FL_I18N.L("ARTTHEFT_DARK_WEB") : FL_I18N.L("ARTTHEFT_BLACK_MARKET"),
                  iconSrc: i ? "emoji/1f4bb.png" : n,
                  title: i ? FL_I18N.L("ARTTHEFT_DARK_WEB") : FL_I18N.L("ARTTHEFT_BLACK_MARKET"),
                  close: () => (a || Ye)(),
                  lead: FL_I18N.L("ARTTHEFT_WHO_WILL_YOU_SELL_TO", { TITLE: t.title, VALUE: t.heat > 60 ? `<br><br>This ${i ? "diamond" : "painting"} is still hot. Every cop in the country is looking for it.` : "" }),
                  rows: d.map((e) => [e.n, l(e.offer)]),
                  bars: [
                    [FL_I18N.L("ARTTHEFT_HEAT"), t.heat, He(t.heat)],
                    [FL_I18N.L("CRIME_AND_NOTORIETY"), o.notoriety, r],
                  ],
                  choices: d.map((o) => [
                    `${o.n} (${l(o.offer)})`,
                    () =>
                      (function (t, a, o) {
                        const n = e(),
                          r = w(t),
                          i = a.sting + t.heat / 300 + n.notoriety / 500,
                          s = r ? "diamond" : "painting",
                          c = o || Ye,
                          d = () => {
                            const e = n.stash.indexOf(t);
                            e >= 0 && n.stash.splice(e, 1);
                          };
                        if (chance(i)) {
                          const e = n.stash.splice(0);
                          e.includes(t) || e.push(t);
                          const a = e.filter((e) => "diamond" === e.kind).length,
                            o = e.length - a,
                            l = [];
                          a && l.push(FL_I18N.L("ARTTHEFT_OF_TRAFFICKING_STOLEN_DIAMONDS", { A: a, VALUE: 1 === a ? "count" : "counts" })),
                            o && l.push(FL_I18N.L("ARTTHEFT_OF_TRAFFICKING_STOLEN_ART", { O: o, VALUE: 1 === o ? "count" : "counts" }));
                          const i = l.join(" and ");
                          return (
                            (CHARGES[i] = [Math.min(60, 2 * a + o), Math.min(99, 5 * a + 3 * o)]),
                            (n.notoriety = clamp(n.notoriety + 10)),
                            say(
                              FL_I18N.L("ARTTHEFT_I_WAS_ARRESTED_TRYING_TO", { S: s, TITLE: t.title, LENGTH: e.length, S_2: S(e) }),
                            ),
                            notice(
                              FL_I18N.L("ARTTHEFT_STING_OPERATION"),
                              `${any(r ? qe : Ve)}<br><br>${FL_I18N.L("ARTTHEFT_THE_POLICE_SEARCHED_YOUR_HOME", { L: a ? FL_I18N.L("ARTTHEFT_STOLEN_DIAMOND_2", { A: a, VALUE: 1 === a ? "" : "s" }) : "", VALUE: a && o ? " and " : "", L_2: o ? FL_I18N.L("ARTTHEFT_STOLEN_PAINTING", { O: o, VALUE: 1 === o ? "" : "s" }) : "" })}<br><br>${FL_I18N.L("ARTTHEFT_CHARGES_2", { I: i })}`,
                              () => {
                                screen.classList.remove("open"), busted(i);
                              },
                              !0,
                            )
                          );
                        }
                        if (chance(a.rob))
                          return (
                            d(),
                            say(FL_I18N.L("ARTTHEFT_I_WAS_RIPPED_OFF_TRYING", { S: s, TITLE: t.title })),
                            notice(
                              FL_I18N.L("ARTTHEFT_RIPPED_OFF"),
                              `${any(r ? ze : Ue)}<br><br>${FL_I18N.L("ARTTHEFT_IS_GONE_AND_YOU_GOT", { TITLE: t.title })}`,
                              () => c(),
                              !0,
                            )
                          );
                        d(),
                          n.sold++,
                          (n.earned += a.offer),
                          (window.FL_LAUNDER && FL_LAUNDER.dirty(a.offer, FL_I18N.L("ARTTHEFT_SELLING_STOLEN_ART"), "art")) || (state.money += a.offer),
                          renderStats(),
                          chaChing(),
                          say(
                            FL_I18N.L("ARTTHEFT_I_SOLD_A_STOLEN_FOR", { S: s, TITLE: t.title, VALUE: r ? FL_I18N.L("ARTTHEFT_ON_THE_DARK_WEB") : FL_I18N.L("ARTTHEFT_ON_THE_BLACK_MARKET"), L: l(a.offer) }),
                          ),
                          notice(
                            FL_I18N.L("ACCOUNT_SECURITY_SOLD"),
                            `${FL_I18N.L("ARTTHEFT_PAID_FOR", { N: a.n, L: l(a.offer), TITLE: t.title })}<br><br>${a.d}`,
                            () => c(),
                            !0,
                          );
                      })(t, o, a),
                  ]),
                });
              })(t, a),
            80,
          );
      }),
      evWrap.classList.add("open");
  }
  const De = [
      {
        n: FL_I18N.L("ARTTHEFT_VIKTOR_THE_FENCE"),
        d: FL_I18N.L("ARTTHEFT_AN_OLD_SCHOOL_FENCE_PAYS"),
        cut: [0.3, 0.42],
        sting: 0.05,
        rob: 0.04,
      },
      {
        n: FL_I18N.L("ARTTHEFT_AN_ANONYMOUS_ONLINE_BUYER"),
        d: FL_I18N.L("ARTTHEFT_PAYS_WELL_IN_CRYPTO_COULD"),
        cut: [0.48, 0.6],
        sting: 0.16,
        rob: 0.08,
      },
      {
        n: FL_I18N.L("ARTTHEFT_A_RECLUSIVE_BILLIONAIRE_COLLECTOR"),
        d: FL_I18N.L("ARTTHEFT_PAYS_A_FORTUNE_FOR_IMPORTANT"),
        cut: [0.65, 0.85],
        sting: 0.22,
        rob: 0.03,
        min: 1e6,
      },
    ],
    Ne = [
      {
        n: FL_I18N.L("ARTTHEFT_A_DARKNET_DIAMOND_BROKER"),
        d: FL_I18N.L("ARTTHEFT_BUYS_LOOSE_STONES_FOR_MONERO"),
        cut: [0.3, 0.42],
        sting: 0.06,
        rob: 0.05,
      },
      {
        n: FL_I18N.L("ARTTHEFT_AN_ANONYMOUS_CRYPTO_BUYER"),
        d: FL_I18N.L("ARTTHEFT_PAYS_WELL_IN_BITCOIN_COULD"),
        cut: [0.48, 0.6],
        sting: 0.16,
        rob: 0.08,
      },
      {
        n: FL_I18N.L("ARTTHEFT_A_CARTEL_BACKED_JEWELER"),
        d: FL_I18N.L("ARTTHEFT_RECUTS_STONES_SO_NOBODY_CAN"),
        cut: [0.65, 0.85],
        sting: 0.22,
        rob: 0.03,
        min: 1e6,
      },
    ],
    Ve = [
      FL_I18N.L("ARTTHEFT_THE_BUYER_FLASHED_A_BADGE"),
      FL_I18N.L("ARTTHEFT_INTERPOL_AGENTS_STORMED_THE_WAREHOUSE"),
      FL_I18N.L("ARTTHEFT_THE_COLLECTOR_S_BUTLER_WAS"),
    ],
    qe = [
      FL_I18N.L("ARTTHEFT_THE_BUYER_ON_THE_DARK"),
      FL_I18N.L("ARTTHEFT_THE_DROP_POINT_WAS_SURROUNDED"),
      FL_I18N.L("ARTTHEFT_THE_CRYPTO_WALLET_YOU_WERE"),
    ],
    Ue = [
      FL_I18N.L("ARTTHEFT_THE_BUYER_TOOK_THE_PAINTING"),
      FL_I18N.L("ARTTHEFT_THE_CRYPTO_PAYMENT_NEVER_ARRIVED"),
      FL_I18N.L("ARTTHEFT_YOU_WERE_HANDED_A_SUITCASE"),
    ],
    ze = [
      FL_I18N.L("ARTTHEFT_THE_BUYER_TOOK_THE_DIAMOND"),
      FL_I18N.L("ARTTHEFT_THE_CRYPTO_PAYMENT_NEVER_ARRIVED_2"),
      FL_I18N.L("ARTTHEFT_THE_ESCROW_SITE_WENT_OFFLINE"),
    ];
  const Je = window.openAssets;
  (window.openAssets = function () {
    Je.apply(this, arguments);
    const e = ((state.artTheft || {}).stash || []).filter(w);
    if (!e.length) return;
    const t = [...sList.querySelectorAll(".sec")].find((e) => "Misc." === e.textContent.trim()),
      a =
        `<div class="sec">${FL_I18N.L("ARTTHEFT_STOLEN_DIAMONDS")}</div>` +
        e
          .map(
            (e) =>
              `<div class="row${p(e) ? " rt-fame" : ""}" data-sgem="${state.artTheft.stash.indexOf(e)}"><img src="${v(e)}" style="object-fit:contain">
      <div class="t"><b>${e.title} <em>(${e.rarity})</em></b>${Ge(e.heat)}<span>${FL_I18N.L("ARTTHEFT_ESTIMATED", { L: l(e.value) })}</span></div>${DOTS}</div>`,
          )
          .join("");
    t ? t.insertAdjacentHTML("beforebegin", a) : sList.insertAdjacentHTML("beforeend", a),
      sList.querySelectorAll("[data-sgem]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), Fe(state.artTheft.stash[+e.dataset.sgem], window.openAssets);
          }),
      );
  }),
    document.getElementById("ageBtn").addEventListener("click", () => {
      const e = state.artTheft;
      e &&
        !state.dead &&
        (e.stash.forEach((e) => {
          e.heat = Math.max(0, e.heat - rint(15, 30));
        }),
        (e.notoriety = Math.max(0, e.notoriety - rint(4, 10))));
    });
  const Xe = () => (state.jewelHeist ||= { stores: null, banned: [] });
  const Ke = (e) => {
    const t = Xe();
    t.banned.includes(e) || t.banned.push(e);
  };
  (CHARGES["art theft"] = [2, 10]),
    (CHARGES["trafficking stolen art"] = [2, 8]),
    (CHARGES["trafficking stolen diamonds"] = [2, 8]),
    (CHARGES["privacy violations"] = [1, 3]),
    (window.ART_THEFT = {
      open: L,
      openStash: Ye,
      heist: Ae,
      venues: E,
      painting: g,
      escaped: Ie,
      wantedCard: Le,
      jewelHeist: function e() {
        if (state.age < 16)
          return notice(FL_I18N.L("CRIME_AND_JEWEL_HEIST"), FL_I18N.L("ARTTHEFT_YOU_RE_TOO_YOUNG_TO_2"), null, !0);
        const t = (function () {
            const e = Xe();
            if (e.stores) return e.stores;
            const t = state.city || COUNTRIES[state.country][1],
              a = () => any(LAST);
            return (e.stores = [
              FL_I18N.L("ARTTHEFT_SONS_JEWELERS", { A: a() }),
              FL_I18N.L("ARTTHEFT_DIAMOND_EXCHANGE", { T: t }),
              FL_I18N.L("ARTTHEFT_MAISON", { A: a() }),
              FL_I18N.L("ARTTHEFT_THE_DIAMOND_VAULT", { A: a() }),
            ]);
          })(),
          a = Xe().banned;
        if (t.every((e) => a.includes(e)))
          return notice(
            FL_I18N.L("RENTALS_BANNED_2"),
            FL_I18N.L("ARTTHEFT_EVERY_JEWELRY_STORE_IN_TOWN"),
            null,
            !0,
          );
        jCard({
          tag: FL_I18N.L("SETUP_AND_CRIME"),
          iconSrc: "crime/jewel.png",
          title: FL_I18N.L("CRIME_AND_JEWEL_HEIST"),
          close: !0,
          lead: `${FL_I18N.L("ARTTHEFT_WALK_IN_LIKE_A_CUSTOMER")}<br><br>${FL_I18N.L("ARTTHEFT_FIVE_SECONDS_AFTER_THE_VAULT")}<br><br>${FL_I18N.L("ARTTHEFT_WHICH_STORE_WILL_YOU_HIT")}`,
          rows: [
            [FL_I18N.L("ARTTHEFT_WAY_IN"), FL_I18N.L("ARTTHEFT_RESTROOM_CEILING_VENT")],
            [FL_I18N.L("ARTTHEFT_GAS"), FL_I18N.L("ARTTHEFT_S_AFTER_THE_VAULT_OPENS", { DE: de })],
            [FL_I18N.L("ARTTHEFT_VAULT_HAUL"), "$100M to $500M"],
            [FL_I18N.L("ARTTHEFT_CAUGHT_ON_CAMERA"), FL_I18N.L("ARTTHEFT_FBI_MOST_WANTED_IF_YOU")],
            ...(a.length ? [[FL_I18N.L("ARTTHEFT_BANNED_FROM"), a.join(", ")]] : []),
          ],
          choices: t.map((t) =>
            a.includes(t)
              ? [
                  FL_I18N.L("ARTTHEFT_BANNED", { T: t }),
                  () =>
                    notice(
                      FL_I18N.L("RENTALS_BANNED_2"),
                      FL_I18N.L("ARTTHEFT_BANNED_YOU_AFTER_YOU_GOT", { T: t }),
                      e,
                      !0,
                    ),
                  "gray",
                ]
              : [t, () => Ae({ bank: !0, sec: 2, name: t, img: "crime/jewel.png", ps: [], gems: R() })],
          ),
        });
      },
    });
})();
