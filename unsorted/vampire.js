/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = () => state.vamp,
    t = () => !(!state.vamp || !state.vamp.on),
    a = (e) => `vampire/${e}.png`,
    o = "#e78bc8",
    r = "#a3201c",
    n = (e) => Math.max(0, Math.min(100, Math.round(e))),
    i = (e) => e.charAt(0).toUpperCase() + e.slice(1),
    s = (e) =>
      "m" === e
        ? { he: "he", him: "him", his: "his", He: "He" }
        : { he: "she", him: "her", his: "her", He: FL_I18N.L("LIFE_EVENTS_SHE") },
    l = (e) => `${e.first} ${e.last}`,
    c = (e) => Math.max(0, state.age + e.off);
  Object.assign(SND, {
    vConvert: new Audio("vampire/snd-conversion.wav"),
    vCurse: new Audio("vampire/snd-curse.wav"),
    vBat: new Audio("vampire/snd-bat.wav"),
    vLifted: new Audio("vampire/snd-curse-lifted.wav"),
    vContribute: new Audio("vampire/snd-contribute.wav"),
    vHunt: new Audio("vampire/snd-hunt.wav"),
    vKill: new Audio("vampire/snd-kill.wav"),
    vEncounter: new Audio("vampire/snd-encounter.wav"),
    vHunter: new Audio("vampire/snd-hunter.wav"),
    vProperty: new Audio("vampire/snd-property.wav"),
    vHypno: new Audio("vampire/snd-hypnotize.wav"),
  });
  const d = {
      "Feeble Blood": FL_I18N.L("VAMPIRE_YOU_LOSE_30_MORE_ESSENCE"),
      "Cold-Blooded": FL_I18N.L("VAMPIRE_YOUR_RELATIONSHIPS_WITH_HUMANS_GROW"),
      Bloodlust: FL_I18N.L("VAMPIRE_YOUR_ESSENCE_DRAINS_TWICE_AS"),
      "Marked Soul": FL_I18N.L("VAMPIRE_VAMPIRE_HUNTERS_TRACK_YOU_DOWN"),
      "Weak Thrall": FL_I18N.L("VAMPIRE_YOUR_HYPNOSIS_FAILS_FAR_MORE"),
    },
    m = {
      "Shadow Pact": [[FL_I18N.L("LIFE_EVENTS_HAPPINESS"), FL_I18N.L("LIFE_EVENTS_SMARTS"), FL_I18N.L("LIFE_EVENTS_LOOKS")], FL_I18N.L("VAMPIRE_HAPPINESS_SMARTS_AND_LOOKS_STAY")],
      "Dark Karma": [[FL_I18N.L("MENUS_AND_KARMA")], FL_I18N.L("VAMPIRE_KARMA_STAYS_AT_100")],
      "Blessing Bliss": [[FL_I18N.L("LIFE_EVENTS_HAPPINESS")], FL_I18N.L("VAMPIRE_HAPPINESS_STAYS_AT_100")],
      "Vampiric Charm": [[FL_I18N.L("LIFE_EVENTS_LOOKS")], FL_I18N.L("VAMPIRE_LOOKS_STAY_AT_100")],
      "Ageless Wisdom": [[FL_I18N.L("LIFE_EVENTS_SMARTS")], FL_I18N.L("VAMPIRE_SMARTS_STAY_AT_100")],
      "Bloody Resolve": [[FL_I18N.L("HOUSING_CARS_WILLPOWER")], FL_I18N.L("VAMPIRE_WILLPOWER_STAYS_AT_100")],
      "Twilit Adrenaline": [[FL_I18N.L("VAMPIRE_ATHLETICISM")], FL_I18N.L("VAMPIRE_ATHLETICISM_STAYS_AT_100")],
    },
    u = [
      FL_I18N.L("PETS_COYOTE"),
      FL_I18N.L("VAMPIRE_VAMPIRE_BAT"),
      FL_I18N.L("PETS_WOLF"),
      FL_I18N.L("VAMPIRE_ARCTIC_WOLF"),
      FL_I18N.L("ERA_ACTIVITIES_RED_FOX"),
      FL_I18N.L("MENUS_AND_FENNEC_FOX"),
      FL_I18N.L("PETS_LION"),
      FL_I18N.L("VAMPIRE_ALBINO_LION"),
      FL_I18N.L("PETS_BENGAL_TIGER"),
      FL_I18N.L("PETS_JAGUAR"),
      FL_I18N.L("PETS_LEOPARD"),
      FL_I18N.L("MENUS_AND_CHEETAH"),
      FL_I18N.L("PETS_GORILLA"),
      FL_I18N.L("MENUS_AND_PANDA_BEAR"),
      FL_I18N.L("VAMPIRE_PENGUIN"),
      FL_I18N.L("FERTILITY_AND_OWL"),
      FL_I18N.L("VAMPIRE_CROCODILE"),
      FL_I18N.L("VAMPIRE_CHAMELEON"),
      FL_I18N.L("VAMPIRE_KING_COBRA"),
      FL_I18N.L("VAMPIRE_ANACONDA"),
      FL_I18N.L("VAMPIRE_KANGAROO"),
      FL_I18N.L("VAMPIRE_CAPYBARA"),
      FL_I18N.L("PETS_ZEBRA"),
      FL_I18N.L("PETS_BLACK_PANTHER"),
      FL_I18N.L("ERA_ACTIVITIES_RAVEN"),
      FL_I18N.L("MENUS_AND_GRIZZLY_BEAR"),
      FL_I18N.L("MENUS_AND_HYENA"),
      FL_I18N.L("MENUS_AND_LYNX"),
      FL_I18N.L("MENUS_AND_SNOW_LEOPARD"),
      FL_I18N.L("PETS_RAT"),
      FL_I18N.L("VAMPIRE_BLACK_CAT"),
      FL_I18N.L("VAMPIRE_MOTH"),
      FL_I18N.L("VAMPIRE_BARN_OWL"),
      FL_I18N.L("PETS_KOMODO_DRAGON"),
      FL_I18N.L("VAMPIRE_WOLVERINE"),
      FL_I18N.L("VAMPIRE_HONEY_BADGER"),
      FL_I18N.L("VAMPIRE_SCORPION"),
      FL_I18N.L("VAMPIRE_TARANTULA"),
      FL_I18N.L("VAMPIRE_VULTURE"),
      FL_I18N.L("VAMPIRE_GREAT_WHITE_SHARK"),
    ],
    p = {
      m: [
        FL_I18N.L("VAMPIRE_VLADISLAV"),
        FL_I18N.L("VAMPIRE_LUCIEN"),
        FL_I18N.L("VAMPIRE_CASIMIR"),
        FL_I18N.L("MAFIA_DMITRI"),
        FL_I18N.L("VAMPIRE_ARMAND"),
        FL_I18N.L("VAMPIRE_SEBASTIAN"),
        FL_I18N.L("VAMPIRE_IGNATIUS"),
        FL_I18N.L("MENUS_AND_BARTHOLOMEW"),
        FL_I18N.L("VAMPIRE_KONSTANTIN"),
        FL_I18N.L("VAMPIRE_MATTHIAS"),
        FL_I18N.L("VAMPIRE_DORIAN"),
        FL_I18N.L("VAMPIRE_VALENTIN"),
        FL_I18N.L("VAMPIRE_RADU"),
        FL_I18N.L("MENUS_AND_AMBROSE"),
      ],
      f: [
        FL_I18N.L("VAMPIRE_YEKATERINA"),
        FL_I18N.L("VAMPIRE_SERAPHINA"),
        FL_I18N.L("MAFIA_LUDMILA"),
        FL_I18N.L("VAMPIRE_ISOLDE"),
        FL_I18N.L("VAMPIRE_CARMILLA"),
        FL_I18N.L("VAMPIRE_ANASTASIA"),
        FL_I18N.L("VAMPIRE_OTTILIE"),
        FL_I18N.L("VAMPIRE_MORWENNA"),
        FL_I18N.L("VAMPIRE_EVANGELINE"),
        FL_I18N.L("VAMPIRE_LUCREZIA"),
        FL_I18N.L("VAMPIRE_ELSBETH"),
        FL_I18N.L("VAMPIRE_ILONA"),
        FL_I18N.L("VAMPIRE_THEODORA"),
        FL_I18N.L("MENUS_AND_ROSALIND"),
      ],
    },
    h = [
      FL_I18N.L("VAMPIRE_DU_PONT"),
      FL_I18N.L("VAMPIRE_VASILESCU"),
      FL_I18N.L("VAMPIRE_DRAKOS"),
      FL_I18N.L("VAMPIRE_BLACKWOOD"),
      FL_I18N.L("VAMPIRE_NIGHTSHADE"),
      FL_I18N.L("HEALTH_AND_MOREAU"),
      FL_I18N.L("VAMPIRE_VALCOURT"),
      FL_I18N.L("VAMPIRE_ASHGROVE"),
      FL_I18N.L("VAMPIRE_CORVIN"),
      FL_I18N.L("VAMPIRE_SZEKELY"),
      FL_I18N.L("VAMPIRE_VARGA"),
      FL_I18N.L("VAMPIRE_ROSENTHAL"),
      FL_I18N.L("ROYALTY_AND_RAVENSCROFT"),
      FL_I18N.L("VAMPIRE_THORNE"),
      FL_I18N.L("VAMPIRE_DELACROIX"),
      FL_I18N.L("VAMPIRE_MONTAGUE"),
      FL_I18N.L("VAMPIRE_VANE"),
      FL_I18N.L("VAMPIRE_HOLLOWAY"),
      FL_I18N.L("VAMPIRE_GRIMALDI"),
      FL_I18N.L("VAMPIRE_KOVACS"),
    ],
    y = [
      [FL_I18N.L("JOBS_CHEF"), "chefs"],
      [FL_I18N.L("JOBS_LIBRARIAN"), "librarians"],
      [FL_I18N.L("JOBS_PSYCHIATRIST"), "psychiatrists"],
      [FL_I18N.L("JOBS_NURSE"), "nurses"],
      [FL_I18N.L("JOBS_LAWYER"), "lawyers"],
      [FL_I18N.L("JOBS_TEACHER"), "teachers"],
      [FL_I18N.L("JOBS_ACCOUNTANT"), "accountants"],
      [FL_I18N.L("JOBS_FIREFIGHTER"), "firefighters"],
      [FL_I18N.L("HOUSING_CARS_POLICE_OFFICER"), FL_I18N.L("VAMPIRE_POLICE_OFFICERS")],
      [FL_I18N.L("JOBS_AUTO_MECHANIC"), FL_I18N.L("VAMPIRE_AUTO_MECHANICS")],
      [FL_I18N.L("JOBS_BARTENDER"), "bartenders"],
      [FL_I18N.L("AVATAR_AND_SURGEON"), "surgeons"],
      [FL_I18N.L("JOBS_DENTIST"), "dentists"],
      [FL_I18N.L("JOBS_BARISTA"), "baristas"],
      [FL_I18N.L("JOBS_CASHIER"), "cashiers"],
      [FL_I18N.L("VAMPIRE_STRIPPER"), "strippers"],
      [FL_I18N.L("VAMPIRE_MINER"), "miners"],
      [FL_I18N.L("JOBS_PROFESSOR"), "professors"],
      [FL_I18N.L("RELATIONSHIPS_AND_ATHLETE"), "athletes"],
      [FL_I18N.L("CRIME_AND_SOFTWARE_ENGINEER"), FL_I18N.L("VAMPIRE_SOFTWARE_ENGINEERS")],
      [FL_I18N.L("JOBS_JANITOR"), "janitors"],
      [FL_I18N.L("JOBS_PHARMACIST"), "pharmacists"],
      [FL_I18N.L("VAMPIRE_WAITER"), "waiters"],
      ["DJ", "DJs"],
      [FL_I18N.L("JOBS_PERSONAL_TRAINER"), FL_I18N.L("VAMPIRE_PERSONAL_TRAINERS")],
      [FL_I18N.L("VAMPIRE_PARK_RANGER"), FL_I18N.L("VAMPIRE_PARK_RANGERS")],
      [FL_I18N.L("FAMILY_EVENTS_UNEMPLOYED"), null],
      [FL_I18N.L("RELATIONSHIPS_AND_STUDENT"), null],
      [FL_I18N.L("FAMILY_EVENTS_RETIRED"), null],
    ],
    f = [
      [FL_I18N.L("VAMPIRE_A_DARK_FOREST"), [FL_I18N.L("VAMPIRE_PARK_RANGER"), FL_I18N.L("FAMILY_EVENTS_UNEMPLOYED")], { animal: 0.25 }],
      [FL_I18N.L("VAMPIRE_A_FAST_FOOD_RESTAURANT"), [FL_I18N.L("JOBS_CASHIER"), FL_I18N.L("JOBS_CHEF"), FL_I18N.L("VAMPIRE_WAITER"), FL_I18N.L("RELATIONSHIPS_AND_STUDENT")]],
      [FL_I18N.L("VAMPIRE_A_NIGHT_CLUB"), ["DJ", FL_I18N.L("JOBS_BARTENDER"), FL_I18N.L("VAMPIRE_STRIPPER"), FL_I18N.L("RELATIONSHIPS_AND_STUDENT")], { vamp: 0.1 }],
      [FL_I18N.L("VAMPIRE_A_STRIP_CLUB"), [FL_I18N.L("VAMPIRE_STRIPPER"), FL_I18N.L("JOBS_BARTENDER"), FL_I18N.L("JOBS_LAWYER"), FL_I18N.L("JOBS_ACCOUNTANT")]],
      [FL_I18N.L("VAMPIRE_AN_ABANDONED_MINE"), [FL_I18N.L("VAMPIRE_MINER"), FL_I18N.L("FAMILY_EVENTS_UNEMPLOYED")], { animal: 0.2, none: 0.15 }],
      [FL_I18N.L("VAMPIRE_AN_AMUSEMENT_PARK"), [FL_I18N.L("RELATIONSHIPS_AND_STUDENT"), FL_I18N.L("JOBS_TEACHER"), FL_I18N.L("JOBS_CASHIER")]],
      [FL_I18N.L("VAMPIRE_A_HOSPITAL"), [FL_I18N.L("JOBS_NURSE"), FL_I18N.L("AVATAR_AND_SURGEON"), FL_I18N.L("JOBS_PSYCHIATRIST"), FL_I18N.L("JOBS_PHARMACIST"), FL_I18N.L("JOBS_DENTIST")]],
      [FL_I18N.L("VAMPIRE_A_STADIUM"), [FL_I18N.L("RELATIONSHIPS_AND_ATHLETE"), FL_I18N.L("JOBS_PERSONAL_TRAINER"), FL_I18N.L("HOUSING_CARS_POLICE_OFFICER"), FL_I18N.L("JOBS_FIREFIGHTER")]],
      [FL_I18N.L("VAMPIRE_A_COLLEGE_CAMPUS"), [FL_I18N.L("JOBS_PROFESSOR"), FL_I18N.L("RELATIONSHIPS_AND_STUDENT"), FL_I18N.L("JOBS_LIBRARIAN")]],
      [FL_I18N.L("VAMPIRE_A_PUBLIC_LIBRARY"), [FL_I18N.L("JOBS_LIBRARIAN"), FL_I18N.L("JOBS_TEACHER"), FL_I18N.L("JOBS_PROFESSOR"), FL_I18N.L("RELATIONSHIPS_AND_STUDENT")]],
      [FL_I18N.L("VAMPIRE_A_CEMETERY"), [FL_I18N.L("FAMILY_EVENTS_RETIRED"), FL_I18N.L("JOBS_JANITOR"), FL_I18N.L("FAMILY_EVENTS_UNEMPLOYED")], { vamp: 0.15, hunter: 0.05 }],
      [FL_I18N.L("VAMPIRE_A_FANCY_RESTAURANT"), [FL_I18N.L("JOBS_CHEF"), FL_I18N.L("VAMPIRE_WAITER"), FL_I18N.L("JOBS_LAWYER"), FL_I18N.L("AVATAR_AND_SURGEON")]],
      [FL_I18N.L("VAMPIRE_A_COFFEE_SHOP"), [FL_I18N.L("JOBS_BARISTA"), FL_I18N.L("CRIME_AND_SOFTWARE_ENGINEER"), FL_I18N.L("RELATIONSHIPS_AND_STUDENT")]],
      [FL_I18N.L("VAMPIRE_A_GYM"), [FL_I18N.L("JOBS_PERSONAL_TRAINER"), FL_I18N.L("RELATIONSHIPS_AND_ATHLETE"), FL_I18N.L("HOUSING_CARS_POLICE_OFFICER"), FL_I18N.L("JOBS_FIREFIGHTER")]],
      [FL_I18N.L("VAMPIRE_AN_AUTO_SHOP"), [FL_I18N.L("JOBS_AUTO_MECHANIC")]],
      [FL_I18N.L("VAMPIRE_AN_OFFICE_BUILDING"), [FL_I18N.L("JOBS_ACCOUNTANT"), FL_I18N.L("JOBS_LAWYER"), FL_I18N.L("CRIME_AND_SOFTWARE_ENGINEER"), FL_I18N.L("JOBS_JANITOR")]],
      [FL_I18N.L("VAMPIRE_A_POLICE_STATION"), [FL_I18N.L("HOUSING_CARS_POLICE_OFFICER")], { hunter: 0.08 }],
    ],
    g = () => {
      const e = Math.random();
      return e < 0.8 ? FL_I18N.L("WAR_AND_STRAIGHT") : e < 0.9 ? FL_I18N.L("WAR_AND_GAY") : FL_I18N.L("WAR_AND_BISEXUAL");
    };
  function v(e, t = 18, a = 80) {
    const o = person(t, a),
      r = e && chance(0.7) ? any(e) : any(y)[0];
    return {
      first: o.first,
      last: o.last,
      g: o.g,
      off: o.age - state.age,
      look: o.look,
      looks: o.looks,
      smarts: o.smarts,
      job: o.age >= 67 && chance(0.6) ? FL_I18N.L("FAMILY_EVENTS_RETIRED") : r,
      sex: g(),
      health: rint(55, 100),
    };
  }
  function b(e = 30, t = 90) {
    const a = chance(0.5) ? "m" : "f",
      o = rint(e, t),
      r = randomLook(a, o);
    return (
      (r.vamp = !0),
      {
        first: any(p[a]),
        last: any(h),
        g: a,
        off: o - state.age,
        look: r,
        sex: g(),
        looks: rint(50, 100),
        smarts: rint(40, 100),
        curse: any(Object.keys(d)),
        power: any(Object.keys(m)),
        form: any(u),
        rel: rint(8, 20),
      }
    );
  }
  function $(e) {
    const t = [
      "m" === e.g ? "men" : "women",
      { Straight: FL_I18N.L("VAMPIRE_STRAIGHT_PEOPLE"), Gay: FL_I18N.L("VAMPIRE_GAY_PEOPLE"), Bisexual: "bisexuals" }[e.sex],
    ];
    e.looks < 25 && t.push("uggos"),
      e.looks > 80 && t.push("hotties"),
      e.smarts > 80 && t.push("smarties"),
      e.smarts < 20 && t.push("dummies"),
      c(e) >= 65 && t.push("seniors");
    const a = ((o = e.job), (y.find((e) => e[0] === o) || [])[1]);
    var o;
    return a && t.push(a), t;
  }
  const w = (e, t) => $(e).includes(t),
    k = (e, t = "happy") => npcFace(e.look, e.g, c(e), t, "face"),
    C = (e) => ({ name: l(e), look: e.look, g: e.g, age: c(e) }),
    A = (e) => [
      [FL_I18N.L("WAR_AND_NAME"), l(e)],
      [FL_I18N.L("WAR_AND_GENDER_2"), "m" === e.g ? FL_I18N.L("WAR_AND_MALE") : FL_I18N.L("WAR_AND_FEMALE")],
      [FL_I18N.L("GAME_HTML_AGE"), c(e)],
      [FL_I18N.L("GAME_HTML_OCCUPATION"), e.job || FL_I18N.L("VAMPIRE_VAMPIRE")],
      [FL_I18N.L("WAR_AND_SEXUALITY"), e.sex],
    ],
    S = (a) => t() && !e().lord && e().curse === a,
    L = (e) => Math.round(e * (S(FL_I18N.L("VAMPIRE_FEEBLE_BLOOD")) ? 1.3 : 1)),
    B = (t) => {
      e().essence = n(e().essence + t);
    },
    x = (t) => {
      e().notoriety = n(e().notoriety + t * (S(FL_I18N.L("VAMPIRE_MARKED_SOUL")) && t > 0 ? 1.3 : 1));
    };
  function I(t, a) {
    const o = L(t);
    return e().essence < o
      ? (notice(FL_I18N.L("VAMPIRE_TOO_WEAK"), FL_I18N.L("VAMPIRE_YOU_NEED_ESSENCE_TO_GO", { O: o, A: a }), null, !0), !1)
      : (B(-o), !0);
  }
  function H() {
    if (!t() || state.dead) return;
    e().essence > 0 && (state.stats.Health = 100);
    const [a] = m[e().power] || [[]];
    for (const e of a)
      e in state.stats
        ? (state.stats[e] = 100)
        : "Athleticism" === e
          ? (state.athl = 100)
          : ((state.attrs ||= {}), (state.attrs[e] = 100));
  }
  const M = new Promise((e) => {
      const t = new Image();
      (t.onload = () => e(t)), (t.onerror = () => e(null)), (t.src = "vampire/fangs-layer.png");
    }),
    E = { m: { 2: 199, 3: 199, 4: 199, 5: 202 }, f: { 2: 199, 3: 198, 4: 198, 5: 196 } },
    T = composeFace;
  composeFace = function (e, t, a, o = "m", r = null, n = {}) {
    if (!(a = a || state.look).vamp || e < 2) return T.call(this, e, t, a, o, r, n);
    const i = a === state.look && state.mod,
      s = a.eyes,
      l = i ? state.mod.eyeColor : null;
    let c;
    (a.eyes = "#d0141a"), i && (state.mod.eyeColor = null);
    try {
      c = T.call(this, e, t, a, o, r, n);
    } finally {
      (a.eyes = s), i && (state.mod.eyeColor = l);
    }
    return Promise.all([c, M]).then(([a, r]) => {
      if (!r) return a;
      const n = (E[o] || E.m)[e] - 125 + ("happy" === t ? 0 : 3);
      if (Array.isArray(a)) {
        const e = document.createElement("canvas");
        return (
          (e.width = e.height = 250),
          e.getContext("2d").drawImage(r, 0, n),
          a.push({ type: "plain", c: e }),
          a
        );
      }
      return a.getContext("2d").drawImage(r, 0, n), a;
    });
  };
  const V = () => {
    for (const e of Object.keys(faceCache)) delete faceCache[e];
    renderAvatar();
  };
  document.head.insertAdjacentHTML(
    "beforeend",
    `<style>\n    .phone.vamp .profile,.phone.vamp .stats,.phone.vamp .home{background:#eef2ee url(vampire/bats-bg.png) 0 0/96px 96px repeat}\n    .phone.vamp.dark .profile,.phone.vamp.dark .stats,.phone.vamp.dark .home{background:#14191f url(vampire/bats-bg-dm.png) 0 0/96px 96px repeat}\n    .fill.ess{background:${o}}\n    .vamp-pill{position:absolute;right:0;top:0;pointer-events:auto;cursor:pointer;background:#3f2a6b;border:2px solid #2b1c4d;border-right:none;color:#fff;font-weight:900;font-size:12px;\n      height:23px;padding:0 10px 0 38px;border-radius:13px 0 0 13px;display:none;align-items:center;white-space:nowrap;box-shadow:0 2px 0 rgba(0,0,0,.15)}\n    .vamp-pill img{position:absolute;left:2px;bottom:-1px;width:32px;height:32px}\n    .vamp-pill.up{top:-28px}\n    .phone.vamp .vamp-pill{display:flex}\n    .phone.died .vamp-pill{display:none!important}\n    .vamp-pill:active,.vamp-pill.press{filter:brightness(.7)}\n    .row.vamp-prem{background:#3f2d68}\n    .row.vamp-prem b{color:#fff!important}\n    .row.vamp-prem span{color:#d8d0ee!important}\n    .row.vamp-prem .rel{color:#d8d0ee}\n    .row.vamp-prem.dis{opacity:.55}\n    .row.vamp-prem .chev path{stroke:#4f5f8a}\n    .row.vamp-prem .rel{display:flex;align-items:center;gap:8px;font-size:15px;color:#d8d0ee!important}\n    .row.vamp-prem .rel i{flex:none;width:58%;max-width:180px;height:11px;background:#d9dbe0;border-radius:0}\n    .row.vamp-prem .rel i u{border-radius:0}\n    .row.prem-director{background:#f7d82b}\n    .row.prem-director b{color:#3a3a4a!important}\n    .row.prem-director span{color:#4a4a55!important}\n    .row.vamp-you{background:#3f2d68}\n    .row.vamp-you b{color:#fff!important}.row.vamp-you em{color:#d8d0ee}.row.vamp-you .rel{color:#d8d0ee}\n    .vnot i u{background:${r}!important}\n    #vCurtain{position:absolute;inset:0;z-index:9999;pointer-events:none;overflow:hidden;transition:opacity .7s}\n    #vCurtain img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:fill;transform:translateY(-100%);animation:vDrip 1.9s cubic-bezier(.5,.05,.6,1) forwards}\n    #vCurtain.out{opacity:0}\n    @keyframes vDrip{to{transform:translateY(0)}}\n    .vface{display:block;width:150px;height:150px;margin:2px auto 10px}\n    table.vgoals{width:100%;border-collapse:collapse;margin-top:12px}\n    table.vgoals td{padding:7px 6px;text-align:center;color:#12305a;font-size:14px}\n    table.vgoals tr:nth-child(odd) td{background:#e9e8e4}\n    table.vgoals tr.done td{color:#2f8a3b}\n  </style>`,
  );
  document
    .querySelector(".dock .strip")
    .insertAdjacentHTML(
      "beforeend",
      `<div class="vamp-pill" id="vampPill"><img src="${a("vampire")}" alt=""><span>${FL_I18N.L("MENUS_AND_VAMPIRE_MODE")}</span></div>`,
    );
  const P = document.getElementById("vampPill");
  P.onclick = () => {
    t() && !state.dead && (play("choice"), oe(!0));
  };
  const Y = renderStats;
  renderStats = function () {
    H(), Y.apply(this, arguments);
    const a = t() && !state.dead;
    if (
      (document.querySelector(".phone").classList.toggle("vamp", a),
      P.classList.toggle("up", !document.getElementById("pray").classList.contains("hide")),
      !a)
    )
      return;
    const o = [...stats.querySelectorAll(".stat-l")].find((e) => /^\s*Health/.test(e.textContent));
    if (!o) return;
    const r = o.nextElementSibling,
      n = e().essence;
    (o.className = "stat-l" + (n < 13 ? " warn" : "")),
      (o.innerHTML =
        (n < 13 ? '<img class="w" src="stat-emoji/warning.png">' : "") +
        `${FL_I18N.L("VAMPIRE_ESSENCE")}<span class="e"><img src="emoji/1f608.png" alt="" style="width:22px;height:22px;vertical-align:middle"></span>`),
      (r.outerHTML = statBar(n, "ess"));
    const i = o.nextElementSibling;
    stats.prepend(o, i);
  };
  const j = (e) => `<div class="rel vnot">${FL_I18N.L("CRIME_AND_NOTORIETY")} <i><u style="width:${Math.max(e, 3)}%"></u></i></div>`,
    D = (e) =>
      `<div class="ev-bars"><b>${FL_I18N.L("VAMPIRE_ESSENCE")}</b><i><u style="width:${Math.max(e, 3)}%;background:${o}"></u></i></div>`,
    N = (e, t, a = "") => {
      renderStats(), notice(e, t, ee, !0, a), G();
    },
    O = (t) => (e().used || {})[t] === state.age,
    R = (t) => {
      (e().used ||= {})[t] = state.age;
    };
  function W({ icon: t, title: a, lead: o, ess: r, sels: n = [], btn: i = FL_I18N.L("MILEV_RANGERS_DO_IT"), onGo: s }) {
    ev.classList.remove("death18"),
      (ev.innerHTML = `<div class="jm-x" id="vX" style="left:-14px;top:-14px">${CARD_X}</div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("VAMPIRE_VAMPIRE")}</div>
      <h4><img src="${t}" alt=""><span>${a}</span></h4><div class="lead">${o}</div>${r ? D(e().essence) : ""}
      ${n.map(([e, t, a = 0], o) => `<label class="hr-lab">${e}</label><div class="hr-sel"><select id="vS${o}">${t.map((e, t) => `<option value="${t}"${t === a ? " selected" : ""}>${e}</option>`).join("")}</select></div>`).join("")}
      <button class="jm-apply ev-btn" id="vGo">${i}</button>`),
      (ev.style.overflow = "visible");
    const l = () => {
      cDropClose(), evWrap.classList.remove("open"), (ev.style.overflow = "");
    };
    (document.getElementById("vX").onclick = () => {
      play("dismiss"), l();
    }),
      (document.getElementById("vGo").onclick = () => {
        const e = n.map((e, t) => +document.getElementById(`vS${t}`).value);
        l(), s(e);
      }),
      evWrap.classList.add("open");
  }
  const F = (e) => jCard({ tag: FL_I18N.L("VAMPIRE_VAMPIRE"), ...e });
  let q = null;
  const G = () => {
      q && screen.classList.contains("open") && !state.dead && q();
    },
    z = () => !!state.prison && (notice(FL_I18N.L("VAMPIRE_BEHIND_BARS"), FL_I18N.L("VAMPIRE_YOU_CAN_T_DO_THAT"), null, !0), !0);
  function K(e = b()) {
    const t = s(e.g);
    play("vEncounter"),
      F({
        person: C(e),
        iconSrc: a("bat"),
        title: FL_I18N.L("VAMPIRE_VAMPIRE"),
        surprise: !0,
        lead: `${FL_I18N.L("VAMPIRE_A_VAMPIRE_NAMED_ROSE_FROM", { L: l(e) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        rows: [
          [FL_I18N.L("WAR_AND_NAME"), l(e)],
          [FL_I18N.L("WAR_AND_GENDER_2"), "m" === e.g ? FL_I18N.L("WAR_AND_MALE") : FL_I18N.L("WAR_AND_FEMALE")],
          [FL_I18N.L("GAME_HTML_AGE"), c(e)],
          [FL_I18N.L("WAR_AND_SEXUALITY"), e.sex],
          [FL_I18N.L("VAMPIRE_BLOOD_CURSE"), "???"],
        ],
        choices: [
          [FL_I18N.L("VAMPIRE_LET", { HIM: t.him }), () => J(e)],
          [
            FL_I18N.L("VAMPIRE_TURN_DOWN", { HIM: t.him }),
            () => {
              say(FL_I18N.L("VAMPIRE_I_TURNED_DOWN_A_VAMPIRE", { L: l(e) })), G();
            },
          ],
        ],
      });
  }
  function U() {
    const e = any(y.filter((e) => e[1]))[1];
    return [
      { act: "drain", tag: any(["men", "women", FL_I18N.L("VAMPIRE_STRAIGHT_PEOPLE")]), n: 5 * rint(3, 4), have: 0 },
      { act: chance(0.7) ? "drain" : "convert", tag: e, n: rint(3, 5), have: 0 },
      {
        act: chance(0.6) ? "convert" : "drain",
        tag: any(["uggos", "hotties", "smarties", "dummies"]),
        n: 5 * rint(1, 2),
        have: 0,
      },
    ];
  }
  function J(e) {
    state.dead ||
      (snapClose(),
      play("vConvert"),
      (function (e) {
        const t = document.querySelector(".phone");
        document.getElementById("vCurtain")?.remove();
        const o = document.createElement("div");
        (o.id = "vCurtain"),
          (o.innerHTML = `<img src="${a("blood-curtain")}" alt="">`),
          t.append(o),
          setTimeout(() => {
            e(), o.classList.add("out"), setTimeout(() => o.remove(), 800);
          }, 2300);
      })(() => {
        const t = (state.vamp = {
          on: !0,
          since: state.age,
          maker: e,
          curse: e.curse,
          power: e.power,
          form: any(u),
          essence: 25,
          notoriety: 2,
          lord: !1,
          goals: U(),
          progeny: [],
          familiar: null,
          council: null,
          drained: 0,
          converted: 0,
          hunters: 0,
          used: {},
          victims: [],
        });
        (state.look.vamp = !0),
          (state.stats.Health = 100),
          H(),
          V(),
          renderStats(),
          say(FL_I18N.L("VAMPIRE_I_ALLOWED_A_VAMPIRE_NAMED", { L: l(e) })),
          setTimeout(
            () =>
              (function (e) {
                const t = e.maker;
                F({
                  iconSrc: a("bat"),
                  title: FL_I18N.L("VAMPIRE_CREATURE_OF_THE_NIGHT"),
                  lead: `<canvas class="vface" id="vMe" width="250" height="250"></canvas>${FL_I18N.L("VAMPIRE_AFTER_A_NIGHT_OF_HARDCORE")}<br><br>${FL_I18N.L("VAMPIRE_YOU_VE_INHERITED_S_BLOOD", { L: l(t) })}<br><br>${FL_I18N.L("VAMPIRE_YOUR_BLOOD_CURSE_MAKES_IT", { D: d[e.curse] })}`,
                  rows: [
                    [FL_I18N.L("VAMPIRE_BLOOD_CURSE"), e.curse],
                    [FL_I18N.L("VAMPIRE_VAMPIRIC_POWER"), e.power],
                    [FL_I18N.L("VAMPIRE_POWER_EFFECT"), m[e.power][1]],
                    [FL_I18N.L("VAMPIRE_ANIMAL_FORM"), e.form],
                  ],
                  ok: () => {
                    play("vCurse"),
                      setTimeout(
                        () =>
                          X(
                            FL_I18N.L("VAMPIRE_FEELING_THIRSTY"),
                            FL_I18N.L("VAMPIRE_AFTER_TURNING_YOU_YOUR_MAKER", { FIRST: t.first }),
                          ),
                        200,
                      );
                  },
                });
                const o = document.getElementById("vMe");
                o &&
                  o
                    .getContext("2d")
                    .drawImage(document.querySelector(".phone > .profile canvas.avatar"), 0, 0);
                setTimeout(() => {
                  const e = document.getElementById("vMe");
                  if (e) {
                    const t = e.getContext("2d");
                    t.clearRect(0, 0, 250, 250),
                      t.drawImage(document.querySelector(".phone > .profile canvas.avatar"), 0, 0);
                  }
                }, 400);
              })(t),
            250,
          );
      }));
  }
  const _ = () =>
      `<table class="vgoals"><tbody>${e()
        .goals.map(
          (t, a) =>
            `<tr class="${t.have >= t.n ? "done" : ""}"><td><b>${FL_I18N.L("VAMPIRE_GOAL", { VALUE: a + 1 })}</b> ${((e) => `${i(e.act)} ${e.n} ${e.tag}`)(t)}${e().on && t.have ? ` (${Math.min(t.have, t.n)}/${t.n})` : ""}</td></tr>`,
        )
        .join("")}</tbody></table>`,
    X = (e, t) => notice(e, t, null, !0, _());
  function Z(t, a) {
    const o = e();
    if (((a.counted ||= {}), a.counted[t])) return;
    if (((a.counted[t] = !0), "drain" === t ? o.drained++ : o.converted++, o.lord)) return;
    let r = !1;
    for (const e of o.goals) e.act === t && e.have < e.n && w(a, e.tag) && (e.have++, (r = !0));
    r && o.goals.every((e) => e.have >= e.n) && (Q = !0);
  }
  let Q = !1;
  const ee = () => {
    Q && ((Q = !1), setTimeout(te, 150));
  };
  function te() {
    const t = e();
    t.lord ||
      state.dead ||
      ((t.lord = !0),
      (t.lordAge = state.age),
      play("vLifted"),
      say(FL_I18N.L("VAMPIRE_I_BECAME_A_VAMPIRE_LORD", { CURSE: t.curse })),
      F({
        iconSrc: a("council"),
        title: FL_I18N.L("VAMPIRE_VAMPIRE_LORD"),
        lead: `${FL_I18N.L("VAMPIRE_YOU_VE_COMPLETED_EVERY_TASK")}<br><br>${FL_I18N.L("VAMPIRE_YOUR_BLOOD_CURSE_HAS_BEEN")}`,
        rows: [
          [FL_I18N.L("VAMPIRE_BLOOD_CURSE"), `<s>${t.curse}</s> ${FL_I18N.L("DRUG_USE_LIFTED")}`],
          [FL_I18N.L("VAMPIRE_VAMPIRIC_POWER"), t.power],
          [FL_I18N.L("VAMPIRE_ANIMAL_FORM"), t.form],
        ],
        ok: () => G(),
      }));
  }
  const ae = openActivities;
  function oe(o) {
    if (!t()) return;
    const r = e(),
      n = r.maker;
    (q = () => oe(o)),
      syncProfile(),
      (sTitle.textContent = FL_I18N.L("VAMPIRE_VAMPIRE_MODE")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = o ? X_ICON : BACK_ICON),
      (sBack.onclick = () => {
        (q = null), o ? screen.classList.remove("open") : openActivities();
      });
    const i = (e, t, a, o, r) =>
      `<div class="row${r ? " dis" : ""}" data-va="${e}"><img src="${t}"><div class="t"><b>${a}</b><span>${o}</span></div>${r ? "" : DOTS}</div>`;
    (sList.innerHTML =
      `<div class="row sm vamp-you" data-vy="1"><i class="vfc" data-who="me"></i><div class="t"><b>${FL_I18N.L("JOBS_AND_YOU")} <em>(Age ${state.age})</em>${r.lord ? ` <em>${FL_I18N.L("VAMPIRE_VAMPIRE_LORD_2")}</em>` : ""}</b>${j(r.notoriety)}</div>${DOTS}</div>` +
      (n
        ? `<div class="row sm" data-vm="1"><i class="vfc" data-who="maker"></i><div class="t"><b>${l(n)} <em>(${n.dead ? FL_I18N.L("VAMPIRE_DECEASED") : ""}Maker)</em></b>${relBar(n.rel)}</div>${CHEV}</div>`
        : "") +
      `<div class="row" data-vp="1"><img src="${a("coffin-progeny")}"><div class="t"><b>${FL_I18N.L("VAMPIRE_PROGENY")} <em>(${r.progeny.length}/50)</em></b><span>${FL_I18N.L("VAMPIRE_INTERACT_WITH_YOUR_VAMPIRE_HORDE")}</span></div>${CHEV}</div><div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
      i("bank", a("blood"), FL_I18N.L("VAMPIRE_BLOOD_BANK"), FL_I18N.L("VAMPIRE_ROB_A_BLOOD_BANK")) +
      i(
        "coffin",
        a("coffin"),
        FL_I18N.L("VAMPIRE_COFFIN"),
        O("coffin") ? FL_I18N.L("VAMPIRE_ALREADY_RESTED_THIS_YEAR") : FL_I18N.L("VAMPIRE_LAY_LOW_IN_YOUR_COFFIN"),
        O("coffin"),
      ) +
      i(
        "familiar",
        a("familiar"),
        FL_I18N.L("VAMPIRE_FAMILIAR"),
        r.familiar ? FL_I18N.L("VAMPIRE_COMMAND_YOUR_HUMAN_FAMILIAR", { FIRST: r.familiar.first }) : FL_I18N.L("VAMPIRE_GET_A_HUMAN_FAMILIAR"),
      ) +
      i("hunt", a("hunt"), FL_I18N.L("VAMPIRE_HUNT"), FL_I18N.L("VAMPIRE_FIND_A_VICTIM_TO_DRAIN")) +
      i(
        "council",
        a("council"),
        FL_I18N.L("VAMPIRE_VAMPIRE_COUNCIL"),
        r.council ? FL_I18N.L("VAMPIRE_VISIT_THE_VAMPIRE_COUNCIL") : r.lord ? FL_I18N.L("VAMPIRE_JOIN_THE_VAMPIRE_COUNCIL") : FL_I18N.L("VAMPIRE_VAMPIRE_LORDS_ONLY"),
        !r.lord,
      )),
      sList.querySelectorAll("i.vfc").forEach((e) => {
        if ("me" === e.dataset.who) {
          const t = document.createElement("canvas");
          (t.width = t.height = 250),
            (t.className = "face"),
            t.getContext("2d").drawImage(document.querySelector(".phone > .profile canvas.avatar"), 0, 0),
            e.replaceWith(t);
        } else e.replaceWith(k(n, n.rel < 25 ? "sad" : "happy"));
      }),
      (sList.querySelector("[data-vy]").onclick = re);
    const s = sList.querySelector("[data-vm]");
    s &&
      (s.onclick = () => {
        play("choice"), slideList(fe, 1);
      }),
      (sList.querySelector("[data-vp]").onclick = () => {
        play("choice"), slideList(ve, 1);
      }),
      sList.querySelectorAll("[data-va]").forEach(
        (e) =>
          (e.onclick = () => {
            e.classList.contains("dis") || z() || (play("choice"), ue[e.dataset.va]());
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function re() {
    const t = e();
    F({
      person: { name: `${state.first} ${SURNAME}`, look: state.look, g: PG(), age: state.age },
      iconSrc: a("vampire"),
      title: t.lord ? FL_I18N.L("VAMPIRE_VAMPIRE_LORD") : FL_I18N.L("VAMPIRE_VAMPIRE"),
      close: !0,
      rows: [
        [FL_I18N.L("VAMPIRE_BLOOD_CURSE"), t.lord ? `<s>${t.curse}</s> (lifted)` : t.curse],
        [FL_I18N.L("VAMPIRE_VAMPIRIC_POWER"), t.power],
        [FL_I18N.L("VAMPIRE_POWER_EFFECT"), m[t.power][1]],
        [FL_I18N.L("VAMPIRE_ANIMAL_FORM"), t.form],
        [FL_I18N.L("VAMPIRE_YEARS_AS_A_VAMPIRE"), state.age - t.since],
        [FL_I18N.L("VAMPIRE_HUMANS_DRAINED"), t.drained],
        [FL_I18N.L("VAMPIRE_VAMPIRES_CREATED"), t.converted],
        [FL_I18N.L("VAMPIRE_HUNTERS_KILLED"), t.hunters],
      ],
      bars: [
        [FL_I18N.L("VAMPIRE_ESSENCE"), t.essence, o],
        [FL_I18N.L("CRIME_AND_NOTORIETY"), t.notoriety, r],
      ],
      choices: t.lord
        ? []
        : [
            [
              FL_I18N.L("VAMPIRE_VAMPIRE_LORD_GOALS"),
              () =>
                X(
                  FL_I18N.L("VAMPIRE_VAMPIRE_LORD_GOALS"),
                  FL_I18N.L("VAMPIRE_COMPLETE_THESE_TO_BECOME_A", { CURSE: t.curse }),
                ),
            ],
          ],
    });
  }
  function ne(t) {
    W({
      icon: a("hunt"),
      title: FL_I18N.L("VAMPIRE_HUNT"),
      lead: t ? FL_I18N.L("VAMPIRE_GO_ON_THE_HUNT_WITH", { FIRST: t.first }) : FL_I18N.L("VAMPIRE_GO_ON_THE_HUNT_FOR"),
      sels: [[FL_I18N.L("VAMPIRE_PICK_A_LOCATION"), f.map((e) => e[0])]],
      onGo: ([o]) =>
        (function ([t, o, r = {}], n) {
          if (state.dead) return;
          play("vHunt");
          const i = e(),
            d = t.toLowerCase(),
            m = (r.hunter || 0) + 0.03 + (i.notoriety / 350) * (S(FL_I18N.L("VAMPIRE_MARKED_SOUL")) ? 2 : 1),
            u = Math.random();
          let p = m;
          if (u < p) return de(FL_I18N.L("VAMPIRE_YOU_WENT_HUNTING_AT_BUT", { D: d }));
          if (u < (p += r.vamp || 0.05))
            return (function (t) {
              const o = b(20, 300),
                r = s(o.g);
              play("vEncounter"),
                F({
                  person: C(o),
                  iconSrc: a("bat"),
                  title: FL_I18N.L("VAMPIRE_VAMPIRE"),
                  close: !0,
                  lead: `${FL_I18N.L("VAMPIRE_WHILE_HUNTING_AT_YOU_CROSSED", { T: t, L: l(o) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
                  rows: [
                    [FL_I18N.L("WAR_AND_NAME"), l(o)],
                    [FL_I18N.L("GAME_HTML_AGE"), c(o)],
                    [FL_I18N.L("VAMPIRE_ANIMAL_FORM"), o.form],
                  ],
                  choices: [
                    [
                      FL_I18N.L("VAMPIRE_HUNT_TOGETHER"),
                      () => {
                        say(FL_I18N.L("VAMPIRE_I_WENT_HUNTING_WITH_A", { L: l(o) })), ie(v(any(f)[1]), t, o);
                      },
                    ],
                    [
                      FL_I18N.L("LIFE_AND_ATTACK", { HIM: r.him }),
                      () => {
                        const t = e();
                        if (chance(0.4 + t.essence / 250 + (t.lord ? 0.15 : 0)))
                          return (
                            B(rint(15, 25)),
                            x(3),
                            play("vKill"),
                            say(FL_I18N.L("VAMPIRE_I_FOUGHT_A_VAMPIRE_NAMED", { L: l(o), HIS: r.his })),
                            N(
                              FL_I18N.L("WAR_AND_VICTORY"),
                              FL_I18N.L("VAMPIRE_YOU_OVERPOWERED_AND_DRANK_ESSENCE", { L: l(o), HIS: r.his }),
                              D(e().essence),
                            )
                          );
                        B(-rint(10, 20)),
                          say(FL_I18N.L("VAMPIRE_A_VAMPIRE_NAMED_BEAT_ME", { L: l(o) })),
                          N(
                            FL_I18N.L("MAFIA_BEATEN"),
                            FL_I18N.L("VAMPIRE_WAS_TOO_STRONG_FOR_YOU", { L: l(o) }),
                            D(e().essence),
                          );
                      },
                    ],
                    [FL_I18N.L("VAMPIRE_GO_YOUR_SEPARATE_WAYS"), () => {}],
                  ],
                });
            })(d);
          if (u < (p += r.animal || 0.07))
            return (function (t) {
              const o = any([
                [FL_I18N.L("VAMPIRE_A_STRAY_DOG"), "emoji/1f415.png"],
                ["a raccoon", "emoji/1f99d.png"],
                ["a deer", a("deer")],
                ["a fox", a("fox")],
                [FL_I18N.L("VAMPIRE_A_FERAL_CAT"), "emoji/1f408.png"],
                ["a rat", a("rat")],
                ["a goat", a("goat")],
              ]);
              F({
                iconSrc: o[1],
                title: FL_I18N.L("KID_EVENTS_ANIMAL"),
                close: !0,
                lead: FL_I18N.L("VAMPIRE_YOU_DIDN_T_FIND_ANY", { T: t, O: o[0] }),
                choices: [
                  [
                    FL_I18N.L("VAMPIRE_DRINK_ITS_BLOOD"),
                    () => {
                      const t = rint(3, 7);
                      B(t),
                        say(FL_I18N.L("VAMPIRE_I_DRANK_THE_BLOOD_OF", { O: o[0] })),
                        N(
                          FL_I18N.L("VAMPIRE_BETTER_THAN_NOTHING"),
                          FL_I18N.L("VAMPIRE_ANIMAL_BLOOD_ISN_T_VERY"),
                          D(e().essence),
                        );
                    },
                  ],
                  [FL_I18N.L("MILEV_RESCUESWIMMERS_LEAVE_IT_ALONE"), () => {}],
                ],
              });
            })(d);
          if (u < (p += r.none || 0.06))
            return (
              x(1),
              say(FL_I18N.L("VAMPIRE_I_WENT_HUNTING_AT_BUT", { D: d })),
              N(FL_I18N.L("VAMPIRE_SLIM_PICKINGS"), FL_I18N.L("VAMPIRE_YOU_PROWLED_ALL_NIGHT_BUT", { D: d }))
            );
          ie(v(o), d, n);
        })(f[o], t),
    });
  }
  function ie(e, t, o) {
    const r = s(e.g),
      n = c(e),
      i = o ? FL_I18N.L("VAMPIRE_HANGS_BACK_IN_THE_SHADOWS", { FIRST: o.first }) : "";
    F({
      person: C(e),
      iconSrc: a("hunt"),
      title: FL_I18N.L("VAMPIRE_PREY"),
      close: !0,
      lead: `${FL_I18N.L("VAMPIRE_YOU_SPOTTED_A_YEAR_OLD", { L: l(e), N: n, VALUE: ("Unemployed" === e.job || "Retired" === e.job || e.job, e.job.toLowerCase()), T: t, I: i })}<br><br>${FL_I18N.L("VAMPIRE_HOW_WILL_YOU_APPROACH", { HIM: r.him })}`,
      rows: A(e),
      bars: [
        [FL_I18N.L("LIFE_EVENTS_LOOKS"), e.looks],
        [FL_I18N.L("LIFE_EVENTS_SMARTS"), e.smarts],
        [FL_I18N.L("KID_EVENTS_HEALTH"), e.health],
      ],
      choices: [
        [FL_I18N.L("VAMPIRE_AMBUSH_THEM"), () => se(e, "ambush", t, o)],
        [FL_I18N.L("VAMPIRE_LURE_THEM_SOMEWHERE_SECLUDED"), () => se(e, "lure", t, o)],
        [FL_I18N.L("VAMPIRE_BEFRIEND_THEM_FIRST"), () => se(e, "befriend", t, o)],
        [FL_I18N.L("VAMPIRE_HYPNOTIZE_THEM_ESSENCE", { L: L(5) }), () => se(e, "hypno", t, o)],
        [FL_I18N.L("MAFIA_LEAVE_THEM_ALONE"), () => {}],
      ],
    });
  }
  function se(t, a, o, r) {
    const i = e(),
      c = s(t.g),
      d = r ? 0.2 : 0;
    let m = { ambush: 0.65, lure: 0.55, befriend: 0.45 }[a];
    if ("hypno" === a) {
      if (!I(5, FL_I18N.L("VAMPIRE_HYPNOTIZE_SOMEONE"))) return;
      play("vHypno"), (m = 0.5 + i.essence / 200 - (S(FL_I18N.L("VAMPIRE_WEAK_THRALL")) ? 0.25 : 0));
    }
    if (chance(Math.min(0.95, m + d))) {
      x({ ambush: 4, lure: 2, befriend: 1, hypno: 1 }[a]), r && (r.rel = n((r.rel || 0) + rint(3, 7)));
      const e = {
        ambush: FL_I18N.L("VAMPIRE_I_AMBUSHED_AT", { L: l(t), O: o }),
        lure: FL_I18N.L("VAMPIRE_I_LURED_SOMEWHERE_SECLUDED", { L: l(t) }),
        befriend: FL_I18N.L("VAMPIRE_I_BEFRIENDED_AND_GOT_ALONE", { L: l(t), HIM: c.him }),
        hypno: FL_I18N.L("VAMPIRE_I_HYPNOTIZED_INTO_FOLLOWING_ME", { L: l(t) }),
      }[a];
      return say(e), renderStats(), le(t, "hunt");
    }
    x("ambush" === a ? rint(6, 10) : rint(2, 5)),
      say(FL_I18N.L("VAMPIRE_I_TRIED_TO_CATCH_AT", { L: l(t), O: o, HE: c.he })),
      N(
        FL_I18N.L("MARKET_HORSES_GOT_AWAY"),
        "ambush" === a
          ? FL_I18N.L("VAMPIRE_SCREAMED_AND_RAN_OFF_BEFORE", { L: l(t) })
          : "hypno" === a
            ? FL_I18N.L("VAMPIRE_SHOOK_OFF_YOUR_HYPNOSIS_AND", { L: l(t) })
            : FL_I18N.L("VAMPIRE_GOT_A_BAD_FEELING_ABOUT", { L: l(t) }),
      );
  }
  function le(t, r) {
    if (state.dead) return;
    const n = e(),
      i = s(t.g),
      c = "snack" === r,
      d = [
        [
          FL_I18N.L("VAMPIRE_DRINK_THEIR_BLOOD"),
          () =>
            (function (e, t) {
              const a = rint(6, 12),
                o = rint(15, 30);
              if (e.health - o <= 0) return ce(e, !0);
              (e.health -= o),
                B(a),
                x(1),
                renderStats(),
                e.sipped || ((e.sipped = !0), say(FL_I18N.L("VAMPIRE_I_DRANK_S_BLOOD", { L: l(e) })));
              play("vBat"), le(e, t);
            })(t, r),
        ],
        [FL_I18N.L("VAMPIRE_DRAIN_THEM_DRY"), () => ce(t)],
        ...(c
          ? []
          : [
              [
                FL_I18N.L("VAMPIRE_CONVERT_THEM_ESSENCE", { L: L(12) }),
                () =>
                  (function (t) {
                    const a = e(),
                      o = s(t.g);
                    if (a.progeny.length >= 50)
                      return N(
                        FL_I18N.L("VAMPIRE_TOO_MANY_PROGENY"),
                        FL_I18N.L("VAMPIRE_YOUR_BLOODLINE_IS_FULL_YOU"),
                      );
                    if (!I(12, FL_I18N.L("VAMPIRE_CONVERT_SOMEONE"))) return le(t, "hunt");
                    Z("convert", t);
                    const r = {
                      ...t,
                      look: { ...t.look, vamp: !0 },
                      rel: rint(35, 60),
                      turned: state.age,
                      curse: a.curse,
                      power: any(Object.keys(m)),
                      form: any(u),
                    };
                    delete r.counted,
                      a.progeny.push(r),
                      x(rint(2, 5)),
                      play("vConvert"),
                      say(FL_I18N.L("VAMPIRE_I_CONVERTED_INTO_A_VAMPIRE", { L: l(t) })),
                      N(
                        FL_I18N.L("VAMPIRE_NEW_PROGENY"),
                        FL_I18N.L("VAMPIRE_YOU_BIT_AND_TURNED_INTO", { L: l(t), HIM: o.him, HE: o.He }),
                      );
                  })(t),
              ],
            ]),
        ...(c
          ? []
          : [
              [
                FL_I18N.L("VAMPIRE_HYPNOTIZE_THEM"),
                () =>
                  (function (t) {
                    const a = e(),
                      o = s(t.g),
                      r = (e, o) => () =>
                        I(4, FL_I18N.L("VAMPIRE_HYPNOTIZE_SOMEONE"))
                          ? (play("vHypno"),
                            chance(0.55 + a.essence / 250 - (S(FL_I18N.L("VAMPIRE_WEAK_THRALL")) ? 0.25 : 0))
                              ? void o()
                              : (x(2),
                                say(FL_I18N.L("VAMPIRE_I_FAILED_TO_HYPNOTIZE", { L: l(t) })),
                                N(FL_I18N.L("VAMPIRE_RESISTED"), FL_I18N.L("VAMPIRE_RESISTED_YOUR_HYPNOSIS_AND_RAN", { L: l(t) }))))
                          : le(t, "hunt");
                    F({
                      person: C(t),
                      iconSrc: "emoji/1f441-fe0f.png",
                      title: FL_I18N.L("VAMPIRE_HYPNOTIZE"),
                      close: () => le(t, "hunt"),
                      lead: FL_I18N.L("VAMPIRE_WHAT_DO_YOU_WANT_TO", { L: l(t) }),
                      choices: [
                        [
                          FL_I18N.L("VAMPIRE_GIVE_YOU_MONEY"),
                          r("money", () => {
                            const e = 50 * rint(2, 400);
                            (state.money += e),
                              say(FL_I18N.L("VAMPIRE_I_HYPNOTIZED_INTO_GIVING_ME", { L: l(t), USD: usd(e) })),
                              N(FL_I18N.L("VAMPIRE_EASY_MONEY"), FL_I18N.L("VAMPIRE_EMPTIED_WALLET_INTO_YOUR_HANDS", { L: l(t), HIS: o.his, USD: usd(e) }));
                          }),
                        ],
                        [
                          FL_I18N.L("VAMPIRE_BELIEVE_THEY_RE_AN_ANIMAL"),
                          r("animal", () => {
                            const e = any([
                              "a chicken",
                              "a goat",
                              FL_I18N.L("VAMPIRE_A_HOUSE_CAT"),
                              FL_I18N.L("VAMPIRE_A_GOLDEN_RETRIEVER"),
                              "a flamingo",
                              "a pig",
                            ]);
                            say(FL_I18N.L("VAMPIRE_I_HYPNOTIZED_INTO_BELIEVING_IS", { L: l(t), HE: o.he, E: e })),
                              N(FL_I18N.L("VAMPIRE_MIND_GAMES"), FL_I18N.L("VAMPIRE_WANDERED_OFF_CONVINCED_IS", { L: l(t), HE: o.he, E: e }));
                          }),
                        ],
                        [
                          FL_I18N.L("VAMPIRE_FORGET_THEY_EVER_SAW_YOU"),
                          r("forget", () => {
                            x(-rint(3, 6)),
                              say(FL_I18N.L("VAMPIRE_I_MADE_FORGET_WE_EVER", { L: l(t) })),
                              N(FL_I18N.L("LIFE_EVENTS_FORGOTTEN"), FL_I18N.L("VAMPIRE_WALKED_AWAY_WITH_NO_MEMORY", { L: l(t) }));
                          }),
                        ],
                        ...(a.familiar
                          ? []
                          : [
                              [
                                FL_I18N.L("VAMPIRE_BECOME_YOUR_FAMILIAR"),
                                r("familiar", () => {
                                  (a.familiar = { ...t, loyalty: rint(55, 80) }),
                                    delete a.familiar.counted,
                                    say(FL_I18N.L("VAMPIRE_I_HYPNOTIZED_INTO_BECOMING_MY", { L: l(t) })),
                                    N(FL_I18N.L("VAMPIRE_NEW_FAMILIAR"), FL_I18N.L("VAMPIRE_WILL_NOW_SERVE_YOU_AS", { L: l(t) }));
                                }),
                              ],
                            ]),
                      ],
                    });
                  })(t),
              ],
            ]),
        [
          FL_I18N.L("CARTEL_LET_THEM_GO"),
          () => {
            say(FL_I18N.L("VAMPIRE_I_LET_GO", { L: l(t) })), x(1), N(FL_I18N.L("CRIME_AND_RELEASED"), FL_I18N.L("VAMPIRE_YOU_LET_STUMBLE_OFF_INTO", { L: l(t) }));
          },
        ],
      ];
    F({
      person: { ...C(t), mood: t.health < 40 ? "sad" : "angry" },
      iconSrc: a("blood"),
      title: FL_I18N.L("VAMPIRE_VICTIM"),
      lead: `${FL_I18N.L("VAMPIRE_YOU_HAVE_IN_YOUR_CLUTCHES", { L: l(t), VALUE: c ? FL_I18N.L("VAMPIRE_YOUR_FAMILIAR_BROUGHT_TO_YOU", { HIM: i.him }) : "" })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      rows: A(t),
      bars: [
        [FL_I18N.L("VAMPIRE_THEIR_HEALTH"), t.health],
        [FL_I18N.L("VAMPIRE_YOUR_ESSENCE"), n.essence, o],
      ],
      choices: d,
    });
  }
  function ce(t, a) {
    const o = e(),
      r = s(t.g);
    Z("drain", t),
      B(rint(15, 25) + Math.round(t.health / 10)),
      x(rint(4, 8)),
      say(FL_I18N.L("VAMPIRE_I_DRAINED_DIED", { L: l(t), VALUE: a ? " after drinking too much" : "", HE: r.He })),
      o.victims.unshift({ name: l(t), job: t.job, age: state.age }),
      (o.victims.length = Math.min(o.victims.length, 30)),
      play("vKill"),
      N(
        a ? FL_I18N.L("VAMPIRE_TOO_THIRSTY") : FL_I18N.L("VAMPIRE_DRAINED"),
        FL_I18N.L("VAMPIRE_YOU_DRAINED_EVERY_LAST_DROP", { L: l(t), HE: r.He }),
        D(e().essence),
      );
  }
  function de(t) {
    if (state.dead) return;
    const n = v(null, 22, 65),
      i = e();
    (n.job = FL_I18N.L("VAMPIRE_VAMPIRE_HUNTER")), play("vHunter");
    const d = () =>
      chance(0.42 + i.essence / 250 + (i.lord ? 0.15 : 0))
        ? (i.hunters++,
          x(rint(3, 6)),
          play("vKill"),
          say(FL_I18N.L("VAMPIRE_I_KILLED_A_VAMPIRE_HUNTER", { L: l(n) })),
          N(FL_I18N.L("VAMPIRE_HUNTER_SLAIN"), FL_I18N.L("VAMPIRE_YOU_KILLED_THE_VAMPIRE_HUNTER", { L: l(n), HE: s(n.g).he })))
        : chance(0.5)
          ? (say(FL_I18N.L("VAMPIRE_A_VAMPIRE_HUNTER_NAMED_DROVE", { L: l(n) })),
            snapClose(),
            setTimeout(() => die(FL_I18N.L("VAMPIRE_A_WOODEN_STAKE_THROUGH_THE")), 300))
          : (B(-rint(15, 25)),
            x(-rint(5, 10)),
            say(FL_I18N.L("VAMPIRE_A_VAMPIRE_HUNTER_NAMED_WOUNDED", { L: l(n) })),
            void N(
              FL_I18N.L("WAR_AND_WOUNDED"),
              FL_I18N.L("VAMPIRE_NEARLY_STAKED_YOU_YOU_BARELY", { L: l(n) }),
              D(e().essence),
            ));
    F({
      person: { ...C(n), mood: "angry" },
      iconSrc: a("crossbow"),
      title: FL_I18N.L("VAMPIRE_VAMPIRE_HUNTER"),
      surprise: !0,
      lead: `${FL_I18N.L("VAMPIRE_A_VAMPIRE_HUNTER_NAMED_HAS", { VALUE: t ? t + "<br><br>" : "", L: l(n) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      rows: [
        [FL_I18N.L("WAR_AND_NAME"), l(n)],
        [FL_I18N.L("GAME_HTML_AGE"), c(n)],
      ],
      bars: [
        [FL_I18N.L("VAMPIRE_YOUR_ESSENCE"), i.essence, o],
        [FL_I18N.L("VAMPIRE_YOUR_NOTORIETY"), i.notoriety, r],
      ],
      choices: [
        [FL_I18N.L("TIMBER_METALS_FIGHT"), d],
        [
          FL_I18N.L("VAMPIRE_FLEE_AS_A", { TO_LOWER_CASE: i.form.toLowerCase() }),
          () => {
            if (chance(0.55 + i.essence / 400))
              return (
                x(-rint(3, 8)),
                say(FL_I18N.L("VAMPIRE_I_TURNED_INTO_MY_ANIMAL")),
                N(FL_I18N.L("MARKET_HORSES_ESCAPED"), FL_I18N.L("VAMPIRE_YOU_TURNED_INTO_A_AND", { TO_LOWER_CASE: i.form.toLowerCase(), L: l(n) }))
              );
            say(FL_I18N.L("VAMPIRE_I_COULDN_T_ESCAPE_A", { L: l(n) })),
              notice(FL_I18N.L("VAMPIRE_CORNERED"), FL_I18N.L("VAMPIRE_CUT_OFF_YOUR_ESCAPE_YOU", { L: l(n) }), d, !0);
          },
        ],
        [
          FL_I18N.L("VAMPIRE_HYPNOTIZE_ESSENCE", { HIM: s(n.g).him, L: L(8) }),
          () =>
            I(8, FL_I18N.L("VAMPIRE_HYPNOTIZE_A_HUNTER"))
              ? (play("vHypno"),
                chance(0.35 + i.essence / 300 - (S(FL_I18N.L("VAMPIRE_WEAK_THRALL")) ? 0.2 : 0))
                  ? (x(-rint(5, 10)),
                    say(FL_I18N.L("VAMPIRE_I_HYPNOTIZED_A_VAMPIRE_HUNTER")),
                    N(
                      FL_I18N.L("VAMPIRE_MIND_WIPED"),
                      FL_I18N.L("VAMPIRE_LOWERED_THE_CROSSBOW_AND_WANDERED", { L: l(n), HE: s(n.g).he }),
                    ))
                  : void notice(
                      FL_I18N.L("VAMPIRE_RESISTED"),
                      FL_I18N.L("VAMPIRE_S_CRUCIFIX_PROTECTED_FROM_YOUR", { L: l(n), HIM: s(n.g).him }),
                      d,
                      !0,
                    ))
              : d(),
        ],
      ],
    });
  }
  (openActivities = function () {
    const a = ae.apply(this, arguments);
    q = null;
    const o = state.age < 18,
      r = t(),
      n = (e, t, a, o, r, n) =>
        `<div class="row ${t}" id="${e}"><img src="${a}"><div class="t"><b>${o}</b>${r}</div>${n}</div>`,
      i = document.querySelector(".phone").classList.contains("flui"),
      s =
        `<div class="sec">${FL_I18N.L("VAMPIRE_PREMIUM_ACTIVITIES")}</div>` +
        (i
          ? ""
          : n(
              "actDirector",
              "prem-director",
              "mkt/director.png",
              FL_I18N.L("MENUS_AND_MOVIE_DIRECTOR"),
              `<span>${FL_I18N.L("MENUS_AND_BECOME_A_FAMOUS_MOVIE_DIRECTOR")}</span>`,
              CHEV,
            )) +
        n(
          "actVamp",
          "vamp-prem" + (o ? " dis" : ""),
          "mkt/vampire.png",
          FL_I18N.L("MENUS_AND_VAMPIRE_MODE"),
          r ? j(e().notoriety) : `<span>${FL_I18N.L("VAMPIRE_BECOME_A_VAMPIRE")}</span>`,
          o ? "" : r ? CHEV : DOTS,
        ) +
        (i
          ? ""
          : n(
              "actOutdoor",
              "",
              "mkt/outdoor.png",
              FL_I18N.L("VAMPIRE_OUTDOOR"),
              `<span>${FL_I18N.L("MENUS_AND_SPEND_TIME_WITH_MOTHER_NATURE")}</span>`,
              CHEV,
            ) +
            n(
              "actLuxury",
              "",
              "mkt/luxury.png",
              FL_I18N.L("VAMPIRE_LUXURY"),
              `<span>${FL_I18N.L("MENUS_AND_ENJOY_THE_PERKS_OF_BEING")}</span>`,
              CHEV,
            )),
      l = [...sList.querySelectorAll(".sec")].find((e) => "All" === e.textContent.trim());
    l ? l.insertAdjacentHTML("beforebegin", s) : sList.insertAdjacentHTML("afterbegin", s);
    for (const [e, t] of [
      ["actDirector", FL_I18N.L("MENUS_AND_MOVIE_DIRECTOR")],
      ["actOutdoor", FL_I18N.L("VAMPIRE_OUTDOOR")],
      ["actLuxury", FL_I18N.L("VAMPIRE_LUXURY")],
    ]) {
      const t = document.getElementById(e);
      t &&
        (t.onclick = () => {
          play("choice"), comingSoon();
        });
    }
    return (
      (document.getElementById("actVamp").onclick = () => {
        if (!o && !z()) {
          if ((play("choice"), r)) return oe();
          snapClose(), K();
        }
      }),
      a
    );
  }),
    (document.querySelector('.tab[data-tab="Activities"]').onclick = () => openActivities());
  const me = () => {
      const e = ((window.CITIES && CITIES[state.country]) || [])
        .map((e) => ("string" == typeof e ? e : e && (e.name || e[0])))
        .filter(Boolean);
      return e.length ? e : [(COUNTRIES[state.country] || ["", FL_I18N.L("VAMPIRE_CAPITAL")])[1]];
    },
    ue = {
      hunt: () => ne(),
      bank() {
        const t = [...new Set(me())]
            .slice(0, 6)
            .map((e) => FL_I18N.L("VAMPIRE_BLOOD_CENTER", { E: e }))
            .concat([FL_I18N.L("VAMPIRE_RED_CRESCENT_BLOOD_BANK"), FL_I18N.L("VAMPIRE_ST_JUDE_S_HOSPITAL_BLOOD")]),
          o = y.filter((e) => e[1]).map((e) => e[0]),
          r = [5, 10, 25, 50, 100],
          n = [
            [FL_I18N.L("VAMPIRE_HYPNOTISM"), 0.2, 3],
            [FL_I18N.L("VAMPIRE_TURN_INTO_A", { TO_LOWER_CASE: e().form.toLowerCase() }), 0.15, 0],
            [FL_I18N.L("VAMPIRE_SUPER_SPEED"), 0.1, 0],
            [FL_I18N.L("VAMPIRE_JUST_RUN_FOR_IT"), 0, 0],
          ];
        W({
          icon: a("blood"),
          title: FL_I18N.L("VAMPIRE_BLOOD_BANK"),
          lead: FL_I18N.L("VAMPIRE_YOU_RE_THINKING_ABOUT_ROBBING"),
          ess: !0,
          sels: [
            [FL_I18N.L("CRIME_AND_PICK_YOUR_BANK"), t],
            [FL_I18N.L("VAMPIRE_PICK_YOUR_FLAVOR"), o],
            [FL_I18N.L("VAMPIRE_PICK_YOUR_UNITS"), r],
            [FL_I18N.L("VAMPIRE_PICK_YOUR_ESCAPE_METHOD"), n.map((e) => e[0])],
          ],
          onGo: ([a, i, s, l]) => {
            const c = r[s],
              [d, m, u] = n[l];
            if (u && !I(u, FL_I18N.L("VAMPIRE_USE_HYPNOTISM"))) return;
            u && play("vHypno");
            if (chance(Math.min(0.95, 0.85 - c / 160 + m))) {
              const r = Math.round(0.35 * c) + rint(1, 4);
              return (
                B(r),
                x(Math.ceil(c / 25)),
                say(FL_I18N.L("VAMPIRE_I_ROBBED_OF_UNITS_OF", { T: t[a], C: c, TO_LOWER_CASE: o[i].toLowerCase() })),
                play("vContribute"),
                N(
                  FL_I18N.L("VAMPIRE_BLOODY_GOOD_HAUL"),
                  `${FL_I18N.L("VAMPIRE_YOU_GOT_AWAY_WITH_UNITS", { C: c, TO_LOWER_CASE: o[i].toLowerCase(), T: t[a] })}<br><br>${FL_I18N.L("VAMPIRE_ESCAPE", { D: d })}`,
                  D(e().essence),
                )
              );
            }
            x(rint(8, 15)),
              say(FL_I18N.L("VAMPIRE_I_TRIED_TO_ROB_BUT", { T: t[a] })),
              N(
                FL_I18N.L("WAR_AND_BUSTED"),
                FL_I18N.L("VAMPIRE_SECURITY_SPOTTED_YOU_AT_YOU", { T: t[a] }),
              );
          },
        });
      },
      coffin() {
        if (O("coffin")) return;
        R("coffin");
        const t = rint(20, 35);
        x(-t),
          (m[e().power][0] || []).includes("Happiness") ||
            (state.stats.Happiness = n(state.stats.Happiness + rint(2, 6))),
          say(FL_I18N.L("VAMPIRE_I_LAID_LOW_IN_MY")),
          N(
            FL_I18N.L("CRIME_AND_LIGHTS_OUT"),
            `${FL_I18N.L("VAMPIRE_YOU_CLOSED_THE_LID_AND")}<br><br>${FL_I18N.L("VAMPIRE_NOTORIETY", { T: t })}`,
          );
      },
      familiar() {
        e().familiar
          ? (function () {
              const t = e().familiar,
                o = s(t.g);
              F({
                person: C(t),
                iconSrc: a("familiar"),
                title: FL_I18N.L("VAMPIRE_FAMILIAR"),
                close: !0,
                lead: `${FL_I18N.L("VAMPIRE_IS_YOUR_HUMAN_FAMILIAR", { L: l(t) })}<br><br>${FL_I18N.L("VAMPIRE_WHAT_DO_YOU_WANT_TO_2", { HIM: o.him })}`,
                rows: A(t),
                bars: [
                  [FL_I18N.L("VAMPIRE_LOYALTY"), t.loyalty],
                  [FL_I18N.L("VAMPIRE_THEIR_HEALTH"), t.health],
                ],
                choices: [
                  [FL_I18N.L("VAMPIRE_REQUEST_A_SNACK"), ye],
                  [
                    FL_I18N.L("VAMPIRE_COMMAND_THEM_TO_BRING_MONEY"),
                    () => {
                      if (O("famcash"))
                        return N(FL_I18N.L("MARKET_HORSES_NOT_AGAIN"), FL_I18N.L("VAMPIRE_ALREADY_BROUGHT_YOU_MONEY_THIS", { FIRST: t.first }));
                      R("famcash");
                      const e = 100 * rint(10, 120);
                      (state.money += e),
                        (t.loyalty = n(t.loyalty - rint(2, 6))),
                        say(FL_I18N.L("VAMPIRE_MY_FAMILIAR_BROUGHT_ME", { L: l(t), USD: usd(e) })),
                        N(FL_I18N.L("VAMPIRE_TRIBUTE"), FL_I18N.L("VAMPIRE_BROUGHT_YOU", { L: l(t), USD: usd(e) }));
                    },
                  ],
                  [
                    FL_I18N.L("VAMPIRE_DRINK_THEIR_BLOOD"),
                    () => {
                      const a = rint(6, 10);
                      if (
                        (B(a),
                        (t.health -= rint(15, 25)),
                        (t.loyalty = n(t.loyalty - rint(1, 4))),
                        t.health <= 0)
                      )
                        return (
                          (e().familiar = null),
                          Z("drain", t),
                          say(FL_I18N.L("VAMPIRE_I_DRANK_TOO_MUCH_OF", { L: l(t), HE: o.He })),
                          play("vKill"),
                          N(FL_I18N.L("KID_EVENTS_OOPS"), FL_I18N.L("VAMPIRE_YOU_DRANK_TOO_MUCH_OF", { L: l(t), HE: o.He }))
                        );
                      say(FL_I18N.L("VAMPIRE_I_DRANK_MY_FAMILIAR_S", { L: l(t) })),
                        N(FL_I18N.L("VAMPIRE_SNACK_TIME"), FL_I18N.L("VAMPIRE_YOU_DRANK_SOME_OF_S", { L: l(t) }), D(e().essence));
                    },
                  ],
                  [FL_I18N.L("VAMPIRE_CONVERT_THEM_ESSENCE", { L: L(12) }), () => he()],
                  [
                    FL_I18N.L("VAMPIRE_RELEASE_THEM"),
                    () => {
                      (e().familiar = null),
                        say(FL_I18N.L("VAMPIRE_I_RELEASED_FROM_BEING_MY", { L: l(t) })),
                        N(FL_I18N.L("CRIME_AND_RELEASED"), FL_I18N.L("VAMPIRE_IS_NO_LONGER_YOUR_FAMILIAR", { L: l(t) }));
                    },
                  ],
                ],
              });
            })()
          : pe();
      },
      council() {
        e().lord &&
          (e().council
            ? slideList(we, 1)
            : (function () {
                const t = e();
                if (t.essence < 30)
                  return notice(
                    FL_I18N.L("VAMPIRE_VAMPIRE_COUNCIL"),
                    FL_I18N.L("VAMPIRE_YOU_NEED_AT_LEAST_30", { ESSENCE: t.essence }),
                    null,
                    !0,
                  );
                F({
                  iconSrc: a("council"),
                  title: FL_I18N.L("VAMPIRE_VAMPIRE_COUNCIL"),
                  close: !0,
                  lead: `${FL_I18N.L("VAMPIRE_AS_A_VAMPIRE_LORD_YOU")}<br><br>${FL_I18N.L("VAMPIRE_WILL_YOU_JOIN")}`,
                  bars: [[FL_I18N.L("VAMPIRE_YOUR_ESSENCE"), t.essence, o]],
                  choices: [
                    [
                      FL_I18N.L("VAMPIRE_JOIN_THE_COUNCIL"),
                      () => {
                        const e = [
                          FL_I18N.L("VAMPIRE_ELDER"),
                          FL_I18N.L("VAMPIRE_ARCHON"),
                          FL_I18N.L("VAMPIRE_MATRIARCH"),
                          FL_I18N.L("VAMPIRE_PATRIARCH"),
                          FL_I18N.L("VAMPIRE_KEEPER_OF_THE_CRYPT"),
                          FL_I18N.L("VAMPIRE_HIGH_INQUISITOR"),
                          FL_I18N.L("VAMPIRE_WARDEN_OF_THE_NIGHT"),
                        ];
                        (t.council = {
                          joined: state.age,
                          members: Array.from({ length: 7 }, (t, a) => {
                            const o = b(120, 900);
                            return (
                              (o.title = e[a]),
                              (o.rel = rint(30, 55)),
                              (o.stance = chance(0.5) ? "strict" : "liberal"),
                              o
                            );
                          }),
                          banUntil: -1,
                          passed: [],
                        }),
                          play("vContribute"),
                          say(FL_I18N.L("VAMPIRE_I_JOINED_THE_VAMPIRE_COUNCIL")),
                          N(
                            FL_I18N.L("VAMPIRE_WELCOME_TO_THE_COUNCIL"),
                            FL_I18N.L("VAMPIRE_THE_ELDERS_HAVE_ACCEPTED_YOU"),
                          ),
                          slideList(we, 1);
                      },
                    ],
                  ],
                });
              })());
      },
    };
  function pe() {
    const t = v(null, 18, 60);
    F({
      person: C(t),
      iconSrc: a("familiar"),
      title: FL_I18N.L("VAMPIRE_FAMILIAR"),
      close: !0,
      lead: `${FL_I18N.L("VAMPIRE_YOU_VE_HAD_YOUR_EYE", { L: l(t) })}<br><br>${FL_I18N.L("VAMPIRE_WILL_YOU_HYPNOTIZE_INTO_BECOMING", { HIM: s(t.g).him })}`,
      rows: A(t),
      bars: [[FL_I18N.L("LIFE_EVENTS_SMARTS"), t.smarts]],
      choices: [
        [
          FL_I18N.L("VAMPIRE_HYPNOTIZE_ESSENCE", { HIM: s(t.g).him, L: L(8) }),
          () => {
            if (I(8, FL_I18N.L("VAMPIRE_HYPNOTIZE_A_FAMILIAR"))) {
              if ((play("vHypno"), !chance(0.7 - (S(FL_I18N.L("VAMPIRE_WEAK_THRALL")) ? 0.25 : 0) + e().essence / 400)))
                return (
                  x(2),
                  say(FL_I18N.L("VAMPIRE_I_FAILED_TO_HYPNOTIZE_INTO", { L: l(t) })),
                  N(FL_I18N.L("VAMPIRE_RESISTED"), FL_I18N.L("VAMPIRE_RESISTED_YOUR_HYPNOSIS", { L: l(t) }))
                );
              (e().familiar = { ...t, loyalty: rint(55, 80) }),
                say(FL_I18N.L("VAMPIRE_I_HYPNOTIZED_INTO_BECOMING_MY", { L: l(t) })),
                N(FL_I18N.L("VAMPIRE_NEW_FAMILIAR"), FL_I18N.L("VAMPIRE_WILL_NOW_SERVE_YOU_AS", { L: l(t) }));
            }
          },
        ],
        [FL_I18N.L("FIGHT_EVENTS_FIND_SOMEONE_ELSE"), () => setTimeout(pe, 50)],
      ],
    });
  }
  function he() {
    const t = e(),
      a = t.familiar,
      o = s(a.g);
    if (t.progeny.length >= 50) return N(FL_I18N.L("VAMPIRE_TOO_MANY_PROGENY"), FL_I18N.L("VAMPIRE_YOUR_BLOODLINE_IS_FULL"));
    I(12, FL_I18N.L("VAMPIRE_CONVERT_YOUR_FAMILIAR")) &&
      (Z("convert", a),
      t.progeny.push({
        ...a,
        look: { ...a.look, vamp: !0 },
        rel: n(a.loyalty),
        turned: state.age,
        power: any(Object.keys(m)),
        form: any(u),
      }),
      (t.familiar = null),
      play("vConvert"),
      say(FL_I18N.L("VAMPIRE_I_CONVERTED_MY_FAMILIAR_INTO", { L: l(a) })),
      N(
        FL_I18N.L("VAMPIRE_FROM_SERVANT_TO_PROGENY"),
        FL_I18N.L("VAMPIRE_YOU_TURNED_INTO_A_VAMPIRE", { L: l(a), HE: o.He }),
      ));
  }
  function ye() {
    const t = e(),
      o = t.lord ? [] : t.goals.filter((e) => e.have < e.n).map((e) => e.tag),
      r = [
        "men",
        "women",
        FL_I18N.L("VAMPIRE_STRAIGHT_PEOPLE"),
        FL_I18N.L("VAMPIRE_GAY_PEOPLE"),
        "hotties",
        "uggos",
        "smarties",
        "dummies",
        "seniors",
        ...y.filter((e) => e[1]).map((e) => e[1]),
      ],
      s = [...new Set([...o, ...r])];
    W({
      icon: a("familiar"),
      title: FL_I18N.L("VAMPIRE_REQUEST_A_SNACK_2"),
      lead: FL_I18N.L("VAMPIRE_WHAT_KIND_OF_HUMAN_SHOULD", { FIRST: t.familiar.first }),
      sels: [[FL_I18N.L("VAMPIRE_PICK_YOUR_SNACK"), s.map(i)]],
      btn: FL_I18N.L("VAMPIRE_BRING_IT_TO_ME"),
      onGo: ([e]) => {
        if (O("snack")) return N(FL_I18N.L("MARKET_HORSES_NOT_AGAIN"), FL_I18N.L("VAMPIRE_ALREADY_BROUGHT_YOU_A_SNACK", { FIRST: t.familiar.first }));
        R("snack");
        const a = s[e],
          o = y.find((e) => e[1] === a);
        let r = null;
        for (let e = 0; e < 200 && !r; e++) {
          const e = v(o ? [o[0]] : null, "seniors" === a ? 65 : 18, 85);
          o && (e.job = o[0]), w(e, a) && (r = e);
        }
        if (!r || !chance(0.85)) return N("Empty-handed", FL_I18N.L("VAMPIRE_CAME_BACK_EMPTY_HANDED", { FIRST: t.familiar.first }));
        (t.familiar.loyalty = n(t.familiar.loyalty - rint(0, 3))),
          say(FL_I18N.L("VAMPIRE_MY_FAMILIAR_BROUGHT_ME_FOR", { L: l(r) })),
          le(r, "snack");
      },
    });
  }
  function fe() {
    const t = e().maker,
      o = s(t.g);
    (q = fe),
      (sTitle.textContent = FL_I18N.L("VAMPIRE_MAKER")),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => {
        play("choice"), slideList(() => oe(), -1);
      });
    const r = (e, a, o, r) =>
      `<div class="row${t.dead ? " dis" : ""}" data-mk="${e}"><img src="${a}"><div class="t"><b>${o}</b><span>${r}</span></div>${t.dead ? "" : DOTS}</div>`;
    (sList.innerHTML =
      `<div class="row sm" data-mi="1"><i class="vfc"></i><div class="t"><b>${l(t)} <em>(${t.dead ? FL_I18N.L("FAMILY_TREE_DECEASED") : FL_I18N.L("VAMPIRE_AGE", { C: c(t) })})</em></b>${relBar(t.rel)}</div>${DOTS}</div>
      <div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
      r("befriend", "emoji/1f91d.png", FL_I18N.L("WAR_AND_BEFRIEND"), FL_I18N.L("VAMPIRE_BEFRIEND", { HIM: o.him })) +
      r("hunt", a("hunt"), FL_I18N.L("VAMPIRE_HUNT"), FL_I18N.L("VAMPIRE_GO_ON_A_HUNT_WITH", { HIM: o.him })) +
      r("sacrifice", "emoji/1f608.png", FL_I18N.L("VAMPIRE_SACRIFICE"), FL_I18N.L("VAMPIRE_BRING_A_HUMAN_SACRIFICE", { HIM: o.him }))),
      sList.querySelector("i.vfc").replaceWith(k(t, t.rel < 25 ? "sad" : "happy")),
      (sList.querySelector("[data-mi]").onclick = () =>
        F({
          person: C(t),
          iconSrc: a("vampire"),
          title: FL_I18N.L("VAMPIRE_MAKER_2"),
          close: !0,
          rows: [
            [FL_I18N.L("WAR_AND_NAME"), l(t)],
            [FL_I18N.L("WAR_AND_GENDER_2"), "m" === t.g ? FL_I18N.L("WAR_AND_MALE") : FL_I18N.L("WAR_AND_FEMALE")],
            [FL_I18N.L("GAME_HTML_AGE"), c(t)],
            [FL_I18N.L("WAR_AND_SEXUALITY"), t.sex],
            [FL_I18N.L("VAMPIRE_BLOOD_CURSE"), t.curse],
            [FL_I18N.L("VAMPIRE_VAMPIRIC_POWER"), t.power],
            [FL_I18N.L("VAMPIRE_ANIMAL_FORM"), t.form],
          ],
          bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), t.rel]],
        })),
      sList.querySelectorAll("[data-mk]").forEach(
        (e) =>
          (e.onclick = () => {
            e.classList.contains("dis") || z() || (play("choice"), ge[e.dataset.mk](t));
          }),
      ),
      (sList.scrollTop = 0);
  }
  const ge = {
    befriend(e) {
      if (O("mkfriend")) return N(FL_I18N.L("MARKET_HORSES_NOT_AGAIN"), FL_I18N.L("VAMPIRE_YOU_ALREADY_TRIED_TO_BEFRIEND", { FIRST: e.first }));
      if ((R("mkfriend"), chance(0.35 + e.rel / 200))) {
        const t = rint(6, 14);
        return (
          (e.rel = n(e.rel + t)),
          say(FL_I18N.L("VAMPIRE_I_BONDED_WITH_MY_MAKER", { L: l(e) })),
          N(
            FL_I18N.L("LIFE_AND_BONDING"),
            FL_I18N.L("VAMPIRE_YOU_AND_SPENT_A_NIGHT", { FIRST: e.first, HE: s(e.g).He }),
          )
        );
      }
      (e.rel = n(e.rel - rint(1, 4))),
        say(FL_I18N.L("VAMPIRE_MY_MAKER_BRUSHED_ME_OFF", { L: l(e) })),
        N(FL_I18N.L("LIFE_AND_COLD_SHOULDER"), FL_I18N.L("VAMPIRE_ISN_T_INTERESTED_IN_BEING", { FIRST: e.first }));
    },
    hunt(e) {
      ne(e);
    },
    sacrifice(e) {
      if (O("mksac")) return N(FL_I18N.L("MARKET_HORSES_NOT_AGAIN"), FL_I18N.L("VAMPIRE_YOU_ALREADY_BROUGHT_A_SACRIFICE", { FIRST: e.first }));
      R("mksac");
      const t = v(null);
      s(e.g);
      F({
        person: C(t),
        iconSrc: "emoji/1f608.png",
        title: FL_I18N.L("VAMPIRE_SACRIFICE"),
        close: !0,
        lead: `${FL_I18N.L("VAMPIRE_YOU_VE_CAPTURED_TO_OFFER", { L: l(t), FIRST: e.first })}<br><br>${FL_I18N.L("VAMPIRE_WILL_YOU_GO_THROUGH_WITH")}`,
        rows: A(t),
        choices: [
          [
            FL_I18N.L("VAMPIRE_OFFER_THE_SACRIFICE"),
            () => {
              const a = rint(10, 20);
              (e.rel = n(e.rel + a)),
                x(rint(3, 6)),
                Z("drain", t),
                play("vKill"),
                say(FL_I18N.L("VAMPIRE_I_BROUGHT_MY_MAKER_A", { L: l(e), L_2: l(t) })),
                N(FL_I18N.L("VAMPIRE_A_WORTHY_OFFERING"), FL_I18N.L("VAMPIRE_DRAINED_AND_IS_VERY_PLEASED", { FIRST: e.first, L: l(t) }));
            },
          ],
          [
            FL_I18N.L("CARTEL_LET_THEM_GO"),
            () => {
              say(FL_I18N.L("VAMPIRE_I_LET_A_WOULD_BE")),
                N(FL_I18N.L("VAMPIRE_MERCY"), FL_I18N.L("VAMPIRE_YOU_LET_GO_WOULD_NOT", { L: l(t), FIRST: e.first }));
            },
          ],
        ],
      });
    },
  };
  function ve() {
    const t = e();
    (q = ve),
      (sTitle.textContent = FL_I18N.L("VAMPIRE_PROGENY_2")),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => {
        play("choice"), slideList(() => oe(), -1);
      }),
      (sList.innerHTML = t.progeny.length
        ? `<div class="sec">${FL_I18N.L("VAMPIRE_YOUR_PROGENY_50", { LENGTH: t.progeny.length })}</div>` +
          t.progeny
            .map(
              (e, t) =>
                `<div class="row sm" data-pg="${t}"><i class="vfc" data-i="${t}"></i><div class="t"><b>${l(e)} <em>(Age ${c(e)})</em></b>${relBar(e.rel)}</div>${DOTS}</div>`,
            )
            .join("")
        : `<div class="row dis"><img src="${a("coffin-progeny")}"><div class="t"><b>${FL_I18N.L("VAMPIRE_NO_PROGENY_YET")}</b><span>${FL_I18N.L("VAMPIRE_CONVERT_HUMANS_WHILE_HUNTING_TO")}</span></div></div>`),
      sList.querySelectorAll("i.vfc").forEach((e) => e.replaceWith(k(t.progeny[+e.dataset.i]))),
      sList.querySelectorAll("[data-pg]").forEach(
        (t) =>
          (t.onclick = () => {
            play("choice"),
              (function (t) {
                const o = e(),
                  r = o.progeny[t],
                  i = s(r.g);
                F({
                  person: C(r),
                  iconSrc: a("coffin-progeny"),
                  title: FL_I18N.L("VAMPIRE_PROGENY"),
                  close: !0,
                  rows: [
                    [FL_I18N.L("WAR_AND_NAME"), l(r)],
                    [FL_I18N.L("GAME_HTML_AGE"), c(r)],
                    [FL_I18N.L("VAMPIRE_FORMER_OCCUPATION"), r.job],
                    [FL_I18N.L("VAMPIRE_VAMPIRIC_POWER"), r.power],
                    [FL_I18N.L("VAMPIRE_ANIMAL_FORM"), r.form],
                    [FL_I18N.L("VAMPIRE_TURNED"), state.age - r.turned + FL_I18N.L("VAMPIRE_YEARS_AGO")],
                  ],
                  bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), r.rel]],
                  choices: [
                    [FL_I18N.L("VAMPIRE_HUNT_TOGETHER"), () => ne(r)],
                    [
                      FL_I18N.L("VAMPIRE_SPEND_TIME_TOGETHER"),
                      () => {
                        if (r.seen === state.age)
                          return N(FL_I18N.L("MARKET_HORSES_NOT_AGAIN"), FL_I18N.L("VAMPIRE_YOU_ALREADY_SPENT_TIME_WITH", { FIRST: r.first }));
                        (r.seen = state.age),
                          (r.rel = n(r.rel + rint(4, 10))),
                          say(FL_I18N.L("VAMPIRE_I_SPENT_TIME_WITH_MY", { L: l(r) })),
                          N(FL_I18N.L("VAMPIRE_FAMILY_BONDING"), FL_I18N.L("VAMPIRE_YOU_AND_HAUNTED_THE_TOWN", { FIRST: r.first }));
                      },
                    ],
                    [
                      FL_I18N.L("VAMPIRE_SEVER_CONNECTION"),
                      () => {
                        o.progeny.splice(t, 1),
                          say(FL_I18N.L("VAMPIRE_I_SEVERED_MY_CONNECTION_WITH", { L: l(r) })),
                          N(
                            FL_I18N.L("VAMPIRE_SEVERED"),
                            FL_I18N.L("VAMPIRE_YOU_SEVERED_YOUR_BOND_WITH", { L: l(r), HE: i.He, HIM: i.him }),
                          );
                      },
                    ],
                  ],
                });
              })(+t.dataset.pg);
          }),
      ),
      (sList.scrollTop = 0);
  }
  const be = [
      [FL_I18N.L("VAMPIRE_VAMPIRES_MAY_DRINK_SPOILED_BLOOD"), "liberal"],
      [FL_I18N.L("VAMPIRE_VAMPIRES_MUST_NEVER_FEED_ON"), "strict"],
      [FL_I18N.L("VAMPIRE_EVERY_NEW_VAMPIRE_MUST_BE"), "strict"],
      [FL_I18N.L("VAMPIRE_VAMPIRES_MAY_REVEAL_THEMSELVES_TO"), "liberal"],
      [FL_I18N.L("VAMPIRE_HUNTING_IS_BANNED_WITHIN_100"), "strict"],
      [FL_I18N.L("VAMPIRE_FAMILIARS_MAY_BE_CONVERTED_WITHOUT"), "liberal"],
      [FL_I18N.L("VAMPIRE_COFFINS_MUST_BE_MADE_OF"), "strict"],
      [FL_I18N.L("VAMPIRE_VAMPIRES_MAY_RUN_FOR_HUMAN"), "liberal"],
      [FL_I18N.L("VAMPIRE_BLOOD_BANKS_ARE_OFF_LIMITS"), "strict"],
      [FL_I18N.L("VAMPIRE_VAMPIRES_MAY_KEEP_HUMANS_AS"), "liberal"],
      [FL_I18N.L("VAMPIRE_HUNTERS_MUST_BE_KILLED_ON"), "liberal"],
      [FL_I18N.L("VAMPIRE_NO_FEEDING_ON_HOLY_GROUND"), "strict"],
    ],
    $e = (e) => Math.round(e.members.reduce((e, t) => e + t.rel, 0) / e.members.length);
  function we() {
    const t = e().council;
    (q = we),
      (sTitle.textContent = FL_I18N.L("VAMPIRE_VAMPIRE_COUNCIL_2")),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => {
        play("choice"), slideList(() => oe(), -1);
      });
    const o = (e, t, a, o, r) =>
      `<div class="row${r ? " dis" : ""}" data-ca="${e}"><img src="${t}"><div class="t"><b>${a}</b><span>${o}</span></div>${r ? "" : DOTS}</div>`;
    (sList.innerHTML =
      `<div class="row"><img src="${a("council")}"><div class="t"><b>${FL_I18N.L("JOBS_AND_YOU")} <em>${FL_I18N.L("VAMPIRE_COUNCIL_MEMBER")}</em></b>${sBar(FL_I18N.L("MAFIA_STANDING"), $e(t))}</div></div>
      <div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
      o("bath", a("blood"), FL_I18N.L("VAMPIRE_BLOOD_BATH"), FL_I18N.L("VAMPIRE_SPEND_TIME_WITH_A_COUNCIL")) +
      o(
        "audit",
        "emoji/1f9fe.png",
        FL_I18N.L("VAMPIRE_CRIMSON_AUDIT"),
        O("audit") ? FL_I18N.L("FERTILITY_AND_ALREADY_HELD_ONE_THIS_YEAR") : FL_I18N.L("VAMPIRE_REVIEW_AND_JUDGE_ANOTHER_VAMPIRE"),
        O("audit"),
      ) +
      o(
        "party",
        "emoji/1f389.png",
        FL_I18N.L("KID_EVENTS_PARTY"),
        O("party") ? FL_I18N.L("VAMPIRE_ALREADY_THREW_ONE_THIS_YEAR") : FL_I18N.L("VAMPIRE_HOST_A_GATHERING_FOR_THE"),
        O("party"),
      ) +
      o(
        "code",
        "emoji/1f4dc.png",
        FL_I18N.L("VAMPIRE_VAMPIRE_CODE"),
        t.banUntil >= state.age
          ? FL_I18N.L("VAMPIRE_VOTING_RESTRICTED_UNTIL_AGE", { VALUE: t.banUntil + 1 })
          : O("code")
            ? FL_I18N.L("VAMPIRE_ALREADY_VOTED_THIS_YEAR")
            : FL_I18N.L("VAMPIRE_VOTE_ON_A_PROPOSED_RULE"),
        O("code") || t.banUntil >= state.age,
      ) +
      `<div class="sec">${FL_I18N.L("WEB_AND_MEMBERS")}</div>` +
      t.members
        .map(
          (e, t) =>
            `<div class="row sm" data-cm="${t}"><i class="vfc" data-i="${t}"></i><div class="t"><b>${l(e)} <em>(${e.title})</em></b>${relBar(e.rel)}</div>${DOTS}</div>`,
        )
        .join("")),
      sList
        .querySelectorAll("i.vfc")
        .forEach((e) =>
          e.replaceWith(k(t.members[+e.dataset.i], t.members[+e.dataset.i].rel < 25 ? "sad" : "happy")),
        ),
      sList.querySelectorAll("[data-cm]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice");
            const o = t.members[+e.dataset.cm];
            F({
              person: C(o),
              iconSrc: a("vampire"),
              title: o.title,
              close: !0,
              rows: [
                [FL_I18N.L("WAR_AND_NAME"), l(o)],
                [FL_I18N.L("GAME_HTML_AGE"), c(o)],
                [FL_I18N.L("VAMPIRE_LEANING"), i(o.stance)],
                [FL_I18N.L("VAMPIRE_ANIMAL_FORM"), o.form],
              ],
              bars: [[FL_I18N.L("VAMPIRE_OPINION_OF_YOU"), o.rel]],
              choices: [[FL_I18N.L("VAMPIRE_BLOOD_BATH"), () => ke(o)]],
            });
          }),
      ),
      sList.querySelectorAll("[data-ca]").forEach(
        (e) =>
          (e.onclick = () => {
            e.classList.contains("dis") || (play("choice"), Ce[e.dataset.ca]());
          }),
      ),
      (sList.scrollTop = 0);
  }
  function ke(e) {
    if (e.bath === state.age)
      return N(FL_I18N.L("MARKET_HORSES_NOT_AGAIN"), FL_I18N.L("VAMPIRE_YOU_ALREADY_SHARED_A_BLOOD", { FIRST: e.first }));
    e.bath = state.age;
    const t = rint(5, 12);
    (e.rel = n(e.rel + t)),
      say(FL_I18N.L("VAMPIRE_I_SHARED_A_BLOOD_BATH", { L: l(e) })),
      N(FL_I18N.L("VAMPIRE_BLOOD_BATH"), FL_I18N.L("VAMPIRE_YOU_AND_SOAKED_IN_A", { L: l(e) }));
  }
  const Ce = {
    bath() {
      const t = e().council;
      W({
        icon: a("blood"),
        title: FL_I18N.L("VAMPIRE_BLOOD_BATH"),
        lead: FL_I18N.L("VAMPIRE_WHO_DO_YOU_WANT_TO"),
        sels: [[FL_I18N.L("VAMPIRE_PICK_A_COUNCIL_MEMBER"), t.members.map((e) => `${l(e)} (${e.title})`)]],
        onGo: ([e]) => ke(t.members[e]),
      });
    },
    audit() {
      R("audit");
      const t = b(25, 400),
        a = rint(0, 400),
        o = rint(0, 30),
        r = rint(0, 12),
        i = e().council,
        c = a > 200 || o > 15;
      function d(e) {
        i.members.forEach((t) => {
          const a = ("strict" === t.stance) === (c ? !e : e);
          t.rel = n(t.rel + (a ? rint(1, 5) : -rint(1, 6)));
        }),
          say(FL_I18N.L("VAMPIRE_I_IN_A_CRIMSON_AUDIT", { VALUE: e ? "rewarded" : "punished", L: l(t) })),
          N(
            e ? FL_I18N.L("VAMPIRE_REWARDED") : FL_I18N.L("CARTEL_PUNISHED"),
            FL_I18N.L("VAMPIRE_YOU_SOME_OF_THE_ELDERS", { VALUE: e ? "rewarded" : "punished", L: l(t), VALUE_2: c === !e ? FL_I18N.L("VAMPIRE_NODDED_IN_APPROVAL") : FL_I18N.L("VAMPIRE_EXCHANGED_DARK_LOOKS") }),
          );
      }
      F({
        person: C(t),
        iconSrc: "emoji/1f9fe.png",
        title: FL_I18N.L("VAMPIRE_CRIMSON_AUDIT"),
        lead: `${FL_I18N.L("VAMPIRE_THE_COUNCIL_HAS_ASKED_YOU", { L: l(t) })}<br><br>${FL_I18N.L("VAMPIRE_WILL_YOU_REWARD_OR_PUNISH", { HIM: s(t.g).him })}`,
        rows: [
          [FL_I18N.L("VAMPIRE_HUMANS_DRAINED"), a],
          [FL_I18N.L("VAMPIRE_VAMPIRES_CREATED"), o],
          [FL_I18N.L("VAMPIRE_VAMPIRE_HUNTERS_KILLED"), r],
        ],
        choices: [
          [FL_I18N.L("VAMPIRE_REWARD"), () => d(!0)],
          [FL_I18N.L("VAMPIRE_PUNISH"), () => d(!1)],
        ],
      });
    },
    party() {
      const t = e().council,
        a = [
          [FL_I18N.L("VAMPIRE_INTIMATE_SOIRE_E"), 25e3, 3],
          [FL_I18N.L("VAMPIRE_MASQUERADE_BALL"), 15e4, 7],
          [FL_I18N.L("VAMPIRE_BLOOD_MOON_GALA"), 75e4, 12],
        ];
      W({
        icon: "emoji/1f389.png",
        title: FL_I18N.L("KID_EVENTS_PARTY"),
        lead: FL_I18N.L("VAMPIRE_THROW_A_PARTY_FOR_THE"),
        sels: [[FL_I18N.L("VAMPIRE_PICK_YOUR_PARTY"), a.map((e) => `${e[0]} (${usd(e[1])})`)]],
        btn: FL_I18N.L("KID_EVENTS_THROW_IT"),
        onGo: ([e]) => {
          const [o, r, i] = a[e];
          if (state.money < r)
            return notice(FL_I18N.L("JOBS_AND_NOT_ENOUGH"), FL_I18N.L("VAMPIRE_YOU_NEED_FOR_A", { USD: usd(r), TO_LOWER_CASE: o.toLowerCase() }), null, !0);
          (state.money -= r),
            R("party"),
            t.members.forEach((e) => {
              e.rel = n(e.rel + (chance(0.8) ? rint(1, i) : -rint(1, 3)));
            }),
            say(FL_I18N.L("VAMPIRE_I_THREW_FOR_THE_VAMPIRE", { VALUE: /^[aeiou]/i.test(o) ? "an" : "a", TO_LOWER_CASE: o.toLowerCase() })),
            N(FL_I18N.L("VAMPIRE_PARTY_OF_THE_CENTURY"), FL_I18N.L("VAMPIRE_THE_ELDERS_ARE_STILL_TALKING", { TO_LOWER_CASE: o.toLowerCase() }));
        },
      });
    },
    code() {
      const t = e().council,
        a = be.filter((e) => !t.passed.includes(e[0])),
        [o, r] = any(a.length ? a : be);
      function i(e) {
        R("code");
        let a = e ? 1 : 0,
          i = e ? 0 : 1;
        t.members.forEach((t) => {
          const o = t.rel >= 65 && chance(0.55),
            n = chance(t.stance === r ? 0.72 : 0.28);
          (o ? e : n) ? a++ : i++;
        });
        const s = a > i,
          l = s === e;
        s && t.passed.push(o), t.members.forEach((e) => (e.rel = n(e.rel + (l ? rint(0, 3) : -rint(1, 4)))));
        let c = "";
        !l &&
          Math.abs(a - i) >= 5 &&
          ((t.banUntil = state.age + 1),
          (c = `<br><br>${FL_I18N.L("VAMPIRE_THE_ELDERS_WERE_SO_OFFENDED")}`)),
          say(
            FL_I18N.L("VAMPIRE_THE_VAMPIRE_COUNCIL_THE_RULE", { VALUE: s ? "passed" : "rejected", O: o, VALUE_2: e ? "supported" : "denounced" }),
          ),
          N(
            s ? FL_I18N.L("VAMPIRE_RULE_PASSED") : FL_I18N.L("VAMPIRE_RULE_REJECTED"),
            FL_I18N.L("VAMPIRE_THE_COUNCIL_VOTED_WAS", { A: a, I: i, O: o, VALUE: s ? "passed" : "rejected", C: c }),
          );
      }
      F({
        iconSrc: "emoji/1f4dc.png",
        title: FL_I18N.L("VAMPIRE_VAMPIRE_CODE"),
        lead: `${FL_I18N.L("VAMPIRE_A_COUNCIL_MEMBER_HAS_PROPOSED")}<br><br><b>"${o}"</b><br><br>${FL_I18N.L("VAMPIRE_WILL_YOU_SUPPORT_OR_DENOUNCE")}`,
        choices: [
          [FL_I18N.L("SOCIAL_ACCOUNTS_SUPPORT"), () => i(!0)],
          [FL_I18N.L("VAMPIRE_DENOUNCE"), () => i(!1)],
        ],
      });
    },
  };
  function Ae() {
    const t = e().familiar;
    if (!t) return;
    const o = s(t.g);
    F({
      person: C(t),
      iconSrc: a("familiar"),
      title: FL_I18N.L("VAMPIRE_FAMILIAR"),
      lead: `${FL_I18N.L("VAMPIRE_YOUR_FAMILIAR_IS_BEGGING_YOU", { L: l(t), HIM: o.him })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [FL_I18N.L("VAMPIRE_AGREE_TO_CONVERT_THEM"), () => he()],
        [
          FL_I18N.L("DRUGS_THREATEN_THEM"),
          () => {
            (t.loyalty = n(t.loyalty - rint(5, 12))),
              say(FL_I18N.L("VAMPIRE_I_THREATENED_MY_FAMILIAR_FOR", { L: l(t) })),
              N(FL_I18N.L("MAFIA_KNOW_YOUR_PLACE"), FL_I18N.L("VAMPIRE_WON_T_BE_ASKING_AGAIN", { FIRST: t.first }));
          },
        ],
        [
          FL_I18N.L("VAMPIRE_TELL_THEM_NOT_YET"),
          () => {
            (t.loyalty = n(t.loyalty + rint(1, 4))),
              say(FL_I18N.L("VAMPIRE_I_TOLD_MY_FAMILIAR_THAT", { L: l(t), HIM: o.him })),
              N(FL_I18N.L("VAMPIRE_SOMEDAY"), FL_I18N.L("VAMPIRE_IS_WILLING_TO_WAIT", { FIRST: t.first }));
          },
        ],
      ],
    });
  }
  ageBtnEl.addEventListener("click", () => {
    if (state.dead) return;
    if (!t()) return void (state.age >= 18 && !state.prison && chance(0.015) && queuePopup(() => K()));
    const a = e();
    B(-rint(6, 12) * (S(FL_I18N.L("VAMPIRE_BLOODLUST")) ? 2 : 1)),
      a.essence <= 0
        ? ((state.stats.Health = Math.max(0, state.stats.Health - rint(20, 30))),
          say(FL_I18N.L("VAMPIRE_I_AM_STARVING_FOR_BLOOD")))
        : (state.stats.Health = 100),
      x(-rint(3, 7)),
      S("Cold-Blooded") &&
        ((state.friends || []).forEach((e) => {
          "number" == typeof e.rel && (e.rel = Math.max(0, e.rel - rint(2, 6)));
        }),
        (state.family || []).forEach((e) => {
          "number" == typeof e.rel && (e.rel = Math.max(0, e.rel - rint(1, 4)));
        })),
      a.maker &&
        !a.maker.dead &&
        chance(0.02) &&
        ((a.maker.dead = !0), say(FL_I18N.L("VAMPIRE_MY_MAKER_WAS_KILLED_BY", { L: l(a.maker) }))),
      a.familiar && !O("famask") && chance(0.12) && !state.prison && (R("famask"), queuePopup(Ae));
    const o = (a.notoriety >= 60 ? a.notoriety / 280 : a.notoriety / 700) * (S(FL_I18N.L("VAMPIRE_MARKED_SOUL")) ? 2 : 1);
    !state.prison && chance(o) && queuePopup(() => de()), renderStats();
  });
  const Se = deathChance;
  deathChance = function (e, a) {
    return t() ? (a <= 0 ? 0.25 : a < 20 ? 0.05 : 4e-4) : Se.apply(this, arguments);
  };
  const Le = causeOfDeath;
  (causeOfDeath = function (e, a) {
    return t()
      ? a < 20
        ? FL_I18N.L("VAMPIRE_STARVATION_NO_BLOOD")
        : any([FL_I18N.L("VAMPIRE_SUNLIGHT_EXPOSURE"), FL_I18N.L("DANGER_EVENTS_A_HOUSE_FIRE"), FL_I18N.L("VAMPIRE_A_WOODEN_STAKE_THROUGH_THE")])
      : Le.apply(this, arguments);
  }),
    (window.VAMPIRE = { offerCard: K, openVampire: oe, hunterCard: de, turn: J }),
    setTimeout(() => {
      t() && ((state.look.vamp = !0), V()), renderStats();
    }, 600);
})();
