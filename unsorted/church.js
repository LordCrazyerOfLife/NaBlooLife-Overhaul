/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = () => !!mods.papal,
    a = () => state.birthYear + state.age,
    t = (e) => {
      if (!e) return "";
      const a = [
        [1e3, "M"],
        [900, "CM"],
        [500, "D"],
        [400, "CD"],
        [100, "C"],
        [90, "XC"],
        [50, "L"],
        [40, "XL"],
        [10, "X"],
        [9, "IX"],
        [5, "V"],
        [4, "IV"],
        [1, "I"],
      ];
      let t = "";
      for (const [o, i] of a) for (; e >= o; ) (t += i), (e -= o);
      return t;
    },
    o = (e) => Math.max(0, Math.min(100, Math.round(e))),
    i = (e, a = 150) =>
      `<img src="${e}" alt="" style="display:block;width:100%;height:${a}px;object-fit:${e.endsWith(".png") ? "contain" : "cover"};border-radius:10px;margin:2px 0 12px">`,
    r = (e) =>
      `<img src="flags/${e}.png" alt="" style="width:18px;height:18px;border-radius:50%;vertical-align:-3px;margin-right:4px">`,
    s = (e) => (COUNTRIES[e] || [FL_I18N.L("JOBS_AND_UNKNOWN")])[0],
    n = (e) => {
      let a = 2166136261;
      for (const t of String(e)) a = Math.imul(a ^ t.charCodeAt(0), 16777619);
      return ((a >>> 0) % 1e4) / 1e4;
    },
    c = () => {
      let e = 0,
        a = 0;
      for (; !e; ) e = Math.random();
      for (; !a; ) a = Math.random();
      return Math.sqrt(-2 * Math.log(e)) * Math.cos(2 * Math.PI * a);
    },
    l = (e, a, t = "") => {
      renderStats(), notice(e, toYou(a), null, !0, t);
    },
    d = (e) => `church/${e}.png`,
    h = [
      [FL_I18N.L("CHURCH_PIUS"), 9, FL_I18N.L("CHURCH_GIOVANNI_MARIA_MASTAI_FERRETTI"), "it", 1792, 1846, 1878, "died"],
      [FL_I18N.L("CHURCH_LEO"), 13, FL_I18N.L("CHURCH_VINCENZO_GIOACCHINO_PECCI"), "it", 1810, 1878, 1903, "died"],
      [FL_I18N.L("CHURCH_PIUS"), 10, FL_I18N.L("CHURCH_GIUSEPPE_SARTO"), "it", 1835, 1903, 1914, "died"],
      [FL_I18N.L("CHURCH_BENEDICT"), 15, FL_I18N.L("CHURCH_GIACOMO_DELLA_CHIESA"), "it", 1854, 1914, 1922, "died"],
      [FL_I18N.L("CHURCH_PIUS"), 11, FL_I18N.L("CHURCH_ACHILLE_RATTI"), "it", 1857, 1922, 1939, "died"],
      [FL_I18N.L("CHURCH_PIUS"), 12, FL_I18N.L("CHURCH_EUGENIO_PACELLI"), "it", 1876, 1939, 1958, "died"],
      [FL_I18N.L("BUSINESSES_AND_JOHN"), 23, FL_I18N.L("CHURCH_ANGELO_GIUSEPPE_RONCALLI"), "it", 1881, 1958, 1963, "died"],
      [FL_I18N.L("CHURCH_PAUL"), 6, FL_I18N.L("CHURCH_GIOVANNI_BATTISTA_MONTINI"), "it", 1897, 1963, 1978, "died"],
      [FL_I18N.L("CHURCH_JOHN_PAUL"), 1, FL_I18N.L("CHURCH_ALBINO_LUCIANI"), "it", 1912, 1978, 1978, "died"],
      [FL_I18N.L("CHURCH_JOHN_PAUL"), 2, FL_I18N.L("CHURCH_KAROL_WOJTY_A"), "pl", 1920, 1978, 2005, "died"],
      [FL_I18N.L("CHURCH_BENEDICT"), 16, FL_I18N.L("CHURCH_JOSEPH_RATZINGER"), "de", 1927, 2005, 2013, "resigned"],
      [FL_I18N.L("CHURCH_FRANCIS"), 1, FL_I18N.L("CHURCH_JORGE_MARIO_BERGOGLIO"), "ar", 1936, 2013, 2025, "died"],
      [FL_I18N.L("CHURCH_LEO"), 14, FL_I18N.L("CHURCH_ROBERT_FRANCIS_PREVOST"), "us", 1955, 2025, null, null],
    ],
    p = {
      Pius: 8,
      Leo: 12,
      Benedict: 14,
      John: 22,
      Paul: 5,
      "John Paul": 0,
      Francis: 0,
      Gregory: 16,
      Clement: 14,
      Innocent: 13,
      Urban: 8,
      Alexander: 8,
      Nicholas: 5,
    },
    u = [
      FL_I18N.L("BUSINESSES_AND_JOHN"),
      FL_I18N.L("CHURCH_PAUL"),
      FL_I18N.L("CHURCH_JOHN_PAUL"),
      FL_I18N.L("CHURCH_BENEDICT"),
      FL_I18N.L("CHURCH_FRANCIS"),
      FL_I18N.L("CHURCH_LEO"),
      FL_I18N.L("CHURCH_PIUS"),
      FL_I18N.L("CHURCH_GREGORY"),
      FL_I18N.L("CHURCH_CLEMENT"),
      FL_I18N.L("CHURCH_INNOCENT"),
      FL_I18N.L("CHURCH_URBAN"),
      FL_I18N.L("SALON_SURGERY_ALEXANDER"),
      FL_I18N.L("CHURCH_NICHOLAS"),
    ],
    m = {
      reform: [FL_I18N.L("CHURCH_FRANCIS"), FL_I18N.L("BUSINESSES_AND_JOHN"), FL_I18N.L("CHURCH_PAUL"), FL_I18N.L("CHURCH_JOHN_PAUL"), FL_I18N.L("BUSINESSES_AND_JOHN")],
      trad: [FL_I18N.L("CHURCH_PIUS"), FL_I18N.L("CHURCH_BENEDICT"), FL_I18N.L("CHURCH_LEO"), FL_I18N.L("CHURCH_GREGORY"), FL_I18N.L("CHURCH_INNOCENT")],
      mod: [FL_I18N.L("CHURCH_LEO"), FL_I18N.L("CHURCH_JOHN_PAUL"), FL_I18N.L("CHURCH_BENEDICT"), FL_I18N.L("CHURCH_CLEMENT"), FL_I18N.L("CHURCH_PAUL")],
    },
    f = (e, a) => (a > 1 ? `${e} ${t(a)}` : e),
    y = {
      it: [
        [
          FL_I18N.L("CHURCH_MATTEO"),
          FL_I18N.L("CHURCH_PIETRO"),
          FL_I18N.L("CHURCH_ANGELO"),
          FL_I18N.L("CHURCH_GIUSEPPE"),
          FL_I18N.L("CHURCH_FRANCESCO"),
          FL_I18N.L("22B_NIGHTLIFE_GIOVANNI"),
          FL_I18N.L("SPIRITS_AND_MARCO"),
          FL_I18N.L("CHURCH_CARLO"),
          FL_I18N.L("CHURCH_LUIGI"),
          FL_I18N.L("CHURCH_PAOLO"),
        ],
        [
          FL_I18N.L("CHURCH_ROSSI"),
          FL_I18N.L("CHURCH_BIANCHI"),
          FL_I18N.L("CHURCH_FERRARO"),
          FL_I18N.L("CHURCH_ROMANO"),
          FL_I18N.L("CHURCH_COLOMBO"),
          FL_I18N.L("CHURCH_RICCI"),
          FL_I18N.L("CHURCH_MARINO"),
          FL_I18N.L("CHURCH_GRECO"),
          FL_I18N.L("22B_NIGHTLIFE_BRUNO"),
          FL_I18N.L("CHURCH_GALLO"),
          FL_I18N.L("CHURCH_CONTI"),
          FL_I18N.L("CHURCH_DE_LUCA"),
          FL_I18N.L("CHURCH_MANCINI"),
          FL_I18N.L("CHURCH_COSTA"),
        ],
      ],
      es: [
        ["José", FL_I18N.L("CHURCH_ANTONIO"), FL_I18N.L("CHURCH_JUAN"), FL_I18N.L("CHURCH_FRANCISCO"), FL_I18N.L("CHURCH_CARLOS"), FL_I18N.L("CHURCH_MANUEL")],
        ["García", "Fernández", "López", "Martínez", "Sánchez", "Pérez", "Gómez", FL_I18N.L("CHURCH_RUIZ")],
      ],
      mx: [
        ["Jesús", FL_I18N.L("CHURCH_ALEJANDRO"), FL_I18N.L("CHURCH_MIGUEL"), FL_I18N.L("CHURCH_RAFAEL"), FL_I18N.L("CHURCH_JAVIER")],
        ["Hernández", "Ramírez", FL_I18N.L("CHURCH_FLORES"), FL_I18N.L("CHURCH_TORRES"), FL_I18N.L("CHURCH_MORALES"), FL_I18N.L("CHURCH_ORTEGA")],
      ],
      br: [
        ["João", FL_I18N.L("CHURCH_PEDRO"), FL_I18N.L("CHURCH_PAULO"), "Sérgio", FL_I18N.L("CHURCH_ODILO"), FL_I18N.L("CHURCH_RAIMUNDO")],
        [FL_I18N.L("CHURCH_SILVA"), FL_I18N.L("CHURCH_SANTOS"), FL_I18N.L("CHURCH_OLIVEIRA"), FL_I18N.L("CHURCH_SOUZA"), FL_I18N.L("CHURCH_PEREIRA"), FL_I18N.L("CHURCH_ALMEIDA")],
      ],
      ar: [
        [FL_I18N.L("CHURCH_JORGE"), FL_I18N.L("CHURCH_MARIO"), FL_I18N.L("CHURCH_RICARDO"), FL_I18N.L("CHURCH_ALBERTO"), FL_I18N.L("CHURCH_GUSTAVO")],
        ["Gómez", "Díaz", "Rodríguez", FL_I18N.L("CHURCH_ROMERO"), FL_I18N.L("CHURCH_ACOSTA"), "Benítez"],
      ],
      ph: [
        [FL_I18N.L("CHURCH_LUIS"), FL_I18N.L("CHURCH_JOSE"), FL_I18N.L("CHURCH_ANTONIO"), FL_I18N.L("CHURCH_PABLO"), FL_I18N.L("CHURCH_ROLANDO")],
        [FL_I18N.L("CHURCH_TAGLE"), FL_I18N.L("CHURCH_REYES"), FL_I18N.L("HEALTH_AND_CRUZ"), FL_I18N.L("CHURCH_BAUTISTA"), FL_I18N.L("CHURCH_VILLANUEVA"), FL_I18N.L("CHURCH_MENDOZA")],
      ],
      ng: [
        [FL_I18N.L("BUSINESSES_AND_JOHN"), FL_I18N.L("BUSINESSES_AND_PETER"), FL_I18N.L("CHURCH_ANTHONY"), FL_I18N.L("CHURCH_EMMANUEL"), FL_I18N.L("CHURCH_FRANCIS"), FL_I18N.L("CHURCH_MATTHEW")],
        [FL_I18N.L("HEALTH_AND_OKAFOR"), FL_I18N.L("CHURCH_ADEYEMI"), FL_I18N.L("CHURCH_EZE"), FL_I18N.L("CHURCH_NWOSU"), FL_I18N.L("CHURCH_OBI"), FL_I18N.L("CHURCH_OKONKWO")],
      ],
      cd: [
        [FL_I18N.L("CHURCH_FRIDOLIN"), FL_I18N.L("CHURCH_LAURENT"), FL_I18N.L("BUSINESSES_AND_JOSEPH"), FL_I18N.L("CHURCH_MARCEL"), "Dieudonné"],
        [FL_I18N.L("CHURCH_AMBONGO"), FL_I18N.L("CHURCH_MULUMBA"), FL_I18N.L("CHURCH_TSHIBANGU"), FL_I18N.L("CHURCH_MBUYI"), FL_I18N.L("CHURCH_ILUNGA")],
      ],
      us: [
        [FL_I18N.L("CHURCH_TIMOTHY"), FL_I18N.L("BUSINESSES_AND_DANIEL"), FL_I18N.L("BUSINESSES_AND_JOSEPH"), FL_I18N.L("CHURCH_ROBERT"), FL_I18N.L("BUSINESSES_AND_MICHAEL"), FL_I18N.L("CHURCH_RAYMOND"), FL_I18N.L("CHURCH_SEAN")],
        [FL_I18N.L("CHURCH_DOLAN"), FL_I18N.L("BUSINESSES_AND_BURKE"), FL_I18N.L("CHURCH_TOBIN"), "McElroy", FL_I18N.L("CHURCH_GREGORY"), "O'Malley", FL_I18N.L("BUSINESSES_AND_MURPHY"), FL_I18N.L("BUSINESSES_AND_SULLIVAN")],
      ],
      pl: [
        ["Stanisław", FL_I18N.L("CHURCH_KAZIMIERZ"), FL_I18N.L("CHURCH_GRZEGORZ"), "Józef", FL_I18N.L("CHURCH_TOMASZ")],
        [FL_I18N.L("CHURCH_NOWAK"), FL_I18N.L("HEALTH_AND_KOWALSKI"), "Wiśniewski", "Ryś", FL_I18N.L("CHURCH_KACZMAREK")],
      ],
      de: [
        [FL_I18N.L("CHURCH_REINHARD"), FL_I18N.L("BUSINESSES_AND_WALTER"), FL_I18N.L("CHURCH_GERHARD"), FL_I18N.L("CHURCH_RAINER"), FL_I18N.L("CHURCH_LUDWIG")],
        ["Müller", FL_I18N.L("BUSINESSES_AND_SCHMIDT"), FL_I18N.L("BUSINESSES_AND_BECKER"), FL_I18N.L("BUSINESSES_AND_WAGNER"), FL_I18N.L("CHURCH_HOFFMANN")],
      ],
      fr: [
        ["Jean-Marc", FL_I18N.L("CHURCH_PHILIPPE"), "André", "François", FL_I18N.L("CHURCH_DOMINIQUE")],
        [FL_I18N.L("CHURCH_AVELINE"), FL_I18N.L("CHURCH_LEFEBVRE"), FL_I18N.L("HEALTH_AND_MOREAU"), FL_I18N.L("CHURCH_LAURENT"), FL_I18N.L("CHURCH_GIRARD")],
      ],
      in: [
        [FL_I18N.L("CHURCH_OSWALD"), FL_I18N.L("CHURCH_ANTHONY"), FL_I18N.L("BUSINESSES_AND_GEORGE"), FL_I18N.L("CHURCH_FILIPE"), FL_I18N.L("CHURCH_BASELIOS")],
        [FL_I18N.L("CHURCH_GRACIAS"), FL_I18N.L("CHURCH_POOLA"), "Ferrão", FL_I18N.L("CHURCH_KOOVAKAD"), FL_I18N.L("CHURCH_PEREIRA")],
      ],
      ke: [
        [FL_I18N.L("BUSINESSES_AND_JOHN"), FL_I18N.L("CHURCH_STEPHEN"), FL_I18N.L("BUSINESSES_AND_PETER"), FL_I18N.L("HOUSING_CARS_MAURICE")],
        [FL_I18N.L("CHURCH_NJUE"), FL_I18N.L("CHURCH_MWANGI"), FL_I18N.L("CHURCH_KAMAU"), FL_I18N.L("CHURCH_ODHIAMBO")],
      ],
      ug: [
        [FL_I18N.L("CHURCH_EMMANUEL"), FL_I18N.L("CHURCH_CYPRIAN"), FL_I18N.L("CHURCH_PAUL")],
        [FL_I18N.L("CHURCH_WAMALA"), FL_I18N.L("CHURCH_LWANGA"), FL_I18N.L("CHURCH_ODAMA")],
      ],
      ca: [
        [FL_I18N.L("CHURCH_MARC"), "Gérald", FL_I18N.L("BUSINESSES_AND_THOMAS"), FL_I18N.L("BUSINESSES_AND_MICHAEL")],
        [FL_I18N.L("CHURCH_OUELLET"), FL_I18N.L("CHURCH_LACROIX"), FL_I18N.L("CHURCH_COLLINS"), FL_I18N.L("CHURCH_TREMBLAY")],
      ],
      pt: [
        ["José", FL_I18N.L("CHURCH_MANUEL"), "António", "Américo"],
        [FL_I18N.L("CHURCH_TOLENTINO"), FL_I18N.L("CHURCH_CLEMENTE"), FL_I18N.L("CHURCH_AGUIAR"), FL_I18N.L("CHURCH_SARAIVA")],
      ],
      co: [
        ["Rubén", FL_I18N.L("CHURCH_LUIS"), "Darío", FL_I18N.L("CHURCH_PEDRO")],
        [FL_I18N.L("CHURCH_SALAZAR"), FL_I18N.L("CHURCH_RUBIANO"), "Mejía", FL_I18N.L("CHURCH_RESTREPO")],
      ],
      lb: [
        ["Béchara", FL_I18N.L("CHURCH_ELIAS"), FL_I18N.L("BUSINESSES_AND_JOSEPH")],
        [FL_I18N.L("CHURCH_KHOURY"), FL_I18N.L("CHURCH_HADDAD"), "Raï"],
      ],
      jp: [
        [FL_I18N.L("BUSINESSES_AND_THOMAS"), FL_I18N.L("CHURCH_PAUL"), FL_I18N.L("BUSINESSES_AND_PETER")],
        [FL_I18N.L("CHURCH_MAEDA"), FL_I18N.L("CHURCH_TANAKA"), FL_I18N.L("CHURCH_NAKAMURA")],
      ],
      kr: [
        [FL_I18N.L("CHURCH_ANDREW"), FL_I18N.L("CHURCH_NICHOLAS"), FL_I18N.L("CHURCH_LAZARUS")],
        [FL_I18N.L("CHURCH_YEOM"), FL_I18N.L("CHURCH_KIM"), FL_I18N.L("CHURCH_CHEONG")],
      ],
      at: [
        [FL_I18N.L("CHURCH_CHRISTOPH"), FL_I18N.L("CHURCH_FRANZ"), FL_I18N.L("CHURCH_JOHANN")],
        [FL_I18N.L("CHURCH_GRUBER"), FL_I18N.L("CHURCH_HUBER"), "König"],
      ],
      ie: [
        ["Seán", FL_I18N.L("CHURCH_DESMOND"), FL_I18N.L("CHURCH_KEVIN"), FL_I18N.L("BUSINESSES_AND_PATRICK")],
        [FL_I18N.L("CHURCH_BRADY"), FL_I18N.L("CHURCH_MARTIN"), FL_I18N.L("BUSINESSES_AND_BYRNE"), FL_I18N.L("BUSINESSES_AND_WALSH")],
      ],
      pe: [
        [FL_I18N.L("CHURCH_JUAN_LUIS"), FL_I18N.L("CHURCH_CARLOS"), FL_I18N.L("CHURCH_PEDRO")],
        [FL_I18N.L("CHURCH_CASTILLO"), FL_I18N.L("CHURCH_BARRETO"), FL_I18N.L("CHURCH_QUISPE")],
      ],
      cl: [
        [FL_I18N.L("CHURCH_CELESTINO"), FL_I18N.L("CHURCH_RICARDO"), FL_I18N.L("CHURCH_FERNANDO")],
        [FL_I18N.L("CHURCH_EZZATI"), FL_I18N.L("CHURCH_CHOMALI"), "Errázuriz"],
      ],
      gb: [
        [FL_I18N.L("CHURCH_VINCENT"), FL_I18N.L("CHURCH_CORMAC"), FL_I18N.L("CHURCH_BASIL"), FL_I18N.L("CHURCH_ARTHUR")],
        [FL_I18N.L("CHURCH_NICHOLS"), FL_I18N.L("CHURCH_HUME"), FL_I18N.L("CHURCH_ROCHE"), FL_I18N.L("BUSINESSES_AND_KELLY")],
      ],
    },
    g = {
      it: 14,
      us: 6,
      es: 5,
      br: 5,
      de: 4,
      fr: 4,
      pl: 4,
      mx: 4,
      ph: 4,
      ar: 3,
      ng: 3,
      in: 3,
      cd: 2,
      ke: 2,
      ug: 2,
      ca: 2,
      pt: 2,
      co: 2,
      lb: 1,
      jp: 1,
      kr: 2,
      at: 1,
      ie: 1,
      pe: 1,
      cl: 1,
      gb: 2,
    },
    b = [
      FL_I18N.L("CHURCH_CARING_FOR_THE_POOR"),
      FL_I18N.L("CHURCH_DEFENDING_TRADITION"),
      "evangelization",
      FL_I18N.L("CHURCH_DIALOGUE_WITH_OTHER_FAITHS"),
      FL_I18N.L("CHURCH_REFORMING_THE_CURIA"),
      FL_I18N.L("CHURCH_CHURCH_UNITY"),
      FL_I18N.L("CHURCH_THE_FAMILY"),
      FL_I18N.L("CHURCH_WORLD_PEACE"),
      FL_I18N.L("CHURCH_THE_ENVIRONMENT"),
      FL_I18N.L("CHURCH_THE_YOUNG"),
    ],
    v = { reform: "Reform-minded", trad: FL_I18N.L("CHURCH_TRADITIONAL"), mod: FL_I18N.L("MY_JOB_MODERATE") },
    w = (e) => {
      let a = Math.random() * Object.values(e).reduce((e, a) => e + a, 0);
      for (const t in e) if ((a -= e[t]) < 0) return t;
      return Object.keys(e)[0];
    };
  function k(e, t = 62, o = 84) {
    const i = w(g),
      [r, s] = y[i],
      n = rint(t, o),
      c = w({ trad: 33, mod: 37, reform: 30 });
    return {
      id: e.seq++,
      first: any(r),
      last: any(s),
      cc: i,
      born: a() - n,
      created: a() - rint(0, Math.max(0, n - 58)),
      lean: c,
      prio: any(
        b.filter((e) =>
          "trad" === c ? "reforming the Curia" !== e : "reform" !== c || "defending tradition" !== e,
        ),
      ),
      rep: rint(40, 95),
      infl: rint(30, 95),
      diplo: rint(30, 95),
      rel: rint(30, 60),
      alive: !0,
      look: randomLook("m", n),
    };
  }
  const I = (e) => a() - e.born,
    C = (e) => FL_I18N.L("CHURCH_CARDINAL", { FIRST: e.first, LAST: e.last }),
    $ = (e) => e.alive && I(e) < 80;
  function S() {
    if (state.vatican) return state.vatican;
    const e = a(),
      t = {
        seq: 1,
        past: [],
        counts: { ...p },
        cardinals: [],
        conclave: null,
        nextConsistory: e + rint(1, 3),
      };
    let o = h[0];
    for (const a of h) a[5] <= e && ((o = a), (t.counts[a[0]] = a[1]));
    t.pope = {
      base: o[0],
      num: o[1],
      name: f(o[0], o[1]),
      birthName: o[2],
      cc: o[3],
      born: o[4],
      elected: o[5],
      health: rint(55, 85),
      hist: !0,
      histEnd: o[6],
      histHow: o[7],
      look: randomLook("m", e - o[4]),
      status: "reigning",
    };
    for (let e = 0; e < 34; e++) t.cardinals.push(k(t));
    return (state.vatican = t), t;
  }
  const A = () => a() - S().pope.born,
    P = () => FL_I18N.L("CHURCH_POPE", { NAME: S().pope.name }),
    T = ["seminary", "deacon", "priest", "bishop", "archbishop", "cardinal", "pope"],
    Y = {
      seminary: [FL_I18N.L("CHURCH_SEMINARIAN"), "rank-seminarian-bl", 1500],
      deacon: [FL_I18N.L("CHURCH_TRANSITIONAL_DEACON"), "rank-seminarian", 18e3],
      priest: [FL_I18N.L("CHURCH_CATHOLIC_PRIEST"), "rank-priest", 28e3],
      bishop: [FL_I18N.L("CHURCH_BISHOP"), "rank-bishop", 48e3],
      archbishop: [FL_I18N.L("CHURCH_ARCHBISHOP"), "rank-archbishop", 58e3],
      cardinal: [FL_I18N.L("CHURCH_CARDINAL_2"), "rank-cardinal", 7e4],
      pope: [FL_I18N.L("JOBS_AND_POPE"), "rank-pope", 0],
      emeritus: [FL_I18N.L("CHURCH_POPE_EMERITUS"), "rank-pope", 0],
    },
    R = [
      FL_I18N.L("CHURCH_ST_JOSEPH"),
      FL_I18N.L("CHURCH_ST_MARY"),
      FL_I18N.L("CHURCH_ST_ANTHONY"),
      FL_I18N.L("CHURCH_ST_PATRICK"),
      FL_I18N.L("CHURCH_ST_FRANCIS_OF_ASSISI"),
      FL_I18N.L("CHURCH_HOLY_FAMILY"),
      FL_I18N.L("CHURCH_SACRED_HEART"),
      FL_I18N.L("CHURCH_ST_MICHAEL"),
      FL_I18N.L("CHURCH_OUR_LADY_OF_GRACE"),
      FL_I18N.L("CHURCH_ST_TERESA"),
      FL_I18N.L("CHURCH_ST_PETER"),
      FL_I18N.L("CHURCH_HOLY_TRINITY"),
      FL_I18N.L("CHURCH_ST_JUDE"),
      FL_I18N.L("CHURCH_IMMACULATE_CONCEPTION"),
      FL_I18N.L("CHURCH_ST_MONICA"),
      FL_I18N.L("CHURCH_ST_AUGUSTINE"),
      FL_I18N.L("CHURCH_CHRIST_THE_KING"),
      FL_I18N.L("CHURCH_ST_CATHERINE"),
      FL_I18N.L("CHURCH_ST_BENEDICT"),
      FL_I18N.L("CHURCH_ST_LUKE"),
    ],
    M = () => {
      const e = window.CITIES && CITIES[state.country];
      return e && e.length ? e : [COUNTRIES[state.country][1]];
    },
    L = () => state.church,
    H = () =>
      e() &&
      L() &&
      (T.includes(L().stage) || "emeritus" === L().stage) &&
      state.job &&
      state.job.clergy &&
      !state.dead,
    E = { rep: 7, pub: 8, theo: 10, speak: 9, infl: 7, comm: 10, disc: 8 },
    D = (e, a) => {
      const t = L();
      if (a > 0 && E[e]) {
        (t.yg && t.yg.age === state.age) || (t.yg = { age: state.age });
        const o = E[e] - (t.yg[e] || 0);
        (a = Math.max(0, Math.min(a, o))), (t.yg[e] = (t.yg[e] || 0) + a);
      }
      (t[e] = o((t[e] ?? 50) + a)), "rep" === e && state.job && state.job.clergy && (state.job.perf = t.rep);
    },
    j = (e) => {
      const a = L();
      return (a.did ||= {}), a.did[e] !== state.age && ((a.did[e] = state.age), !0);
    },
    x = (e, a = 45, t = 72) => {
      const o = rint(a, t),
        i = uname("m"),
        r = any(LAST);
      return {
        first: i,
        last: r,
        title: `${e} ${r}`,
        g: "m",
        age: o,
        look: randomLook("m", o),
        rel: rint(40, 70),
      };
    };
  function B(e) {
    const a = L(),
      [t, o, i] = Y[e],
      r =
        "priest" === e
          ? a.pastor
            ? FL_I18N.L("CHURCH_PARISH_PRIEST")
            : FL_I18N.L("CHURCH_CATHOLIC_PRIEST")
          : "bishop" === e
            ? FL_I18N.L("CHURCH_BISHOP_OF", { DIOCESE: a.diocese })
            : "archbishop" === e
              ? FL_I18N.L("CHURCH_ARCHBISHOP_OF", { ARCH: a.arch })
              : "cardinal" === e
                ? FL_I18N.L("CHURCH_CARDINAL_3", { SURNAME: SURNAME })
                : "pope" === e
                  ? FL_I18N.L("CHURCH_POPE_2", { PAPAL_NAME: a.papalName })
                  : t,
      s =
        "seminary" === e
          ? a.seminary
          : "deacon" === e
            ? FL_I18N.L("CHURCH_DIOCESE_OF", { DIOCESE: a.diocese })
            : "priest" === e
              ? FL_I18N.L("CHURCH_PARISH", { PARISH: a.parish })
              : "bishop" === e
                ? FL_I18N.L("CHURCH_DIOCESE_OF", { DIOCESE: a.diocese })
                : "archbishop" === e
                  ? FL_I18N.L("CHURCH_ARCHDIOCESE_OF", { ARCH: a.arch })
                  : "cardinal" === e
                    ? FL_I18N.L("CHURCH_COLLEGE_OF_CARDINALS")
                    : FL_I18N.L("CHURCH_HOLY_SEE"),
      n = Math.round(("priest" === e && a.pastor ? localPrice(34e3) : i ? localPrice(i) : 0) * (typeof window.inflFx === "function" ? window.inflFx() : 1));
    (state.job = {
      t: r,
      c: FL_I18N.L("CHURCH_CATHOLIC_CHURCH"),
      emp: s,
      pay: n,
      icon: d(o),
      clergy: !0,
      perf: a.rep,
      yrs: 0,
      worked: !1,
      asked: !1,
    }),
      (a.stage = e),
      (a.since = state.age),
      renderAvatar();
  }
  function O() {
    const e = L(),
      a = state.stats;
    return (
      0.18 * e.theo +
      0.34 * e.rep +
      0.14 * e.pub +
      0.1 * a.Smarts +
      0.04 * a.Health +
      0.1 * (e.sup ? e.sup.rel : 50) +
      Math.min(10, e.priestYears || 0) -
      12 * (e.scandals || 0)
    );
  }
  const V = { college: [4, FL_I18N.L("CHURCH_COLLEGE_SEMINARY")], pretheo: [2, "Pre-Theology"], theology: [4, FL_I18N.L("AVATAR_AND_THEOLOGY")] },
    N = /Religio|Theolog|Philosoph/,
    z = () => degrees().some((e) => "uni" === e.prog && N.test(e.major || ""));
  function q(e) {
    const a = state.stats,
      t = state.felony;
    return t && (/(murder|assault|sex|kidnap|rape|abuse)/i.test(t.crime) || chance(0.85))
      ? [FL_I18N.L("CHURCH_RAN_A_BACKGROUND_CHECK_AND", { E: e }), FL_I18N.L("CHURCH_CRIMINAL_RECORD", { CRIME: t.crime })]
      : (state.record || 0) >= 3 && chance(0.5)
        ? [FL_I18N.L("CHURCH_DECLINED_YOUR_APPLICATION_AFTER_REVIEWING", { E: e }), FL_I18N.L("CHURCH_REPEATED_ARRESTS")]
        : a.Smarts < 35 && chance(0.8)
          ? [
              FL_I18N.L("CHURCH_DOES_NOT_BELIEVE_YOU_ARE", { E: e }),
              FL_I18N.L("CHURCH_ACADEMIC_RECORD_TOO_WEAK"),
            ]
          : a.Happiness < 30 && chance(0.75)
            ? [
                FL_I18N.L("CHURCH_THE_PSYCHOLOGICAL_EVALUATION_RAISED_CONCERNS", { E: e }),
                FL_I18N.L("CHURCH_PSYCHOLOGICAL_EVALUATION"),
              ]
            : a.Health < 35 && chance(0.7)
              ? [
                  FL_I18N.L("CHURCH_THE_MEDICAL_EVALUATION_FOUND_YOU"),
                  FL_I18N.L("CHURCH_MEDICAL_EVALUATION"),
                ]
              : chance(z() ? 0.95 : 0.85)
                ? null
                : [
                    FL_I18N.L("CHURCH_S_VOCATIONS_DIRECTOR_FELT_YOU", { E: e }),
                    FL_I18N.L("CHURCH_DISCERNMENT_NOT_COMPLETE"),
                  ];
  }
  function G() {
    if (L() && L().stage && T.includes(L().stage))
      return notice(
        FL_I18N.L("CHURCH_CATHOLIC_CHURCH"),
        FL_I18N.L("CHURCH_YOU_ARE_ALREADY_FOLLOWING_A"),
        null,
        !0,
      );
    if (L() && L().dismissed)
      return notice(FL_I18N.L("JOBS_SEMINARY"), FL_I18N.L("CHURCH_THE_SEMINARY_WILL_NOT_READMIT"), null, !0);
    const e =
      state.age < 18
        ? [FL_I18N.L("JOBS_AND_TOO_YOUNG"), FL_I18N.L("CHURCH_YOU_MUST_BE_AT_LEAST")]
        : "m" !== PG()
          ? [FL_I18N.L("CHURCH_NOT_ELIGIBLE"), FL_I18N.L("CHURCH_THE_CATHOLIC_CHURCH_ONLY_ORDAINS")]
          : state.prison
            ? [FL_I18N.L("CHURCH_NOT_ELIGIBLE"), FL_I18N.L("CHURCH_YOU_CANNOT_ENTER_THE_SEMINARY")]
            : state.spouse && !state.spouse.dead
              ? [
                  FL_I18N.L("CHURCH_NOT_ELIGIBLE"),
                  FL_I18N.L("CHURCH_CATHOLIC_PRIESTS_MUST_BE_UNMARRIED"),
                ]
              : state.school && !state.school.college
                ? [FL_I18N.L("CHURCH_NOT_YET"), FL_I18N.L("CHURCH_FINISH_BEFORE_ENTERING_THE_SEMINARY", { TO_LOWER_CASE: state.school.level.toLowerCase() })]
                : state.school && state.school.college
                  ? [
                      FL_I18N.L("CHURCH_NOT_YET"),
                      FL_I18N.L("CHURCH_YOU_CAN_T_ATTEND_AND", { NAME: state.school.name }),
                    ]
                  : state.graduated || degrees().length
                    ? null
                    : [
                        FL_I18N.L("CHURCH_NOT_ELIGIBLE"),
                        FL_I18N.L("CHURCH_SEMINARIES_REQUIRE_A_HIGH_SCHOOL"),
                      ];
    if (e) return notice(e[0], e[1], null, !0);
    const t = state.semCity || (state.semCity = any(M())),
      r = hasUni(),
      s = r ? "pretheo" : "college",
      n = r ? FL_I18N.L("CHURCH_MAJOR_SEMINARY", { T: t }) : FL_I18N.L("CHURCH_COLLEGE_SEMINARY_2", { T: t }),
      c = r
        ? FL_I18N.L("CHURCH_2_YEARS_OF_PRE_THEOLOGY")
        : FL_I18N.L("CHURCH_4_YEARS_OF_COLLEGE_SEMINARY");
    jCard({
      tag: FL_I18N.L("CHURCH_CATHOLIC_CHURCH"),
      iconSrc: d("b-church"),
      title: FL_I18N.L("CHURCH_THE_CATHOLIC_CHURCH"),
      close: !0,
      lead: FL_I18N.L("CHURCH_DEVOTE_YOUR_LIFE_TO_GOD", { I: i(d("pic-st-peters"), 120) }),
      rows: [
        [FL_I18N.L("JOBS_SEMINARY"), n],
        [FL_I18N.L("CHURCH_PROGRAM"), c],
        [
          FL_I18N.L("CHURCH_REQUIREMENTS"),
          FL_I18N.L("CHURCH_HIGH_SCHOOL_DIPLOMA_BACKGROUND_CHECK"),
        ],
        ...(z() ? [[FL_I18N.L("CHURCH_YOUR_DEGREE"), FL_I18N.L("CHURCH_YOUR_RELIGION_PHILOSOPHY_DEGREE_WILL")]] : []),
      ],
      choices: [
        [
          FL_I18N.L("CHURCH_APPLY_TO_THE_SEMINARY"),
          () => {
            const e = () => {
              if (state.job && !state.job.clergy && !e.ok)
                return iosConfirm(
                  FL_I18N.L("JOBS_AND_CONFIRM"),
                  FL_I18N.L("CHURCH_ENTERING_THE_SEMINARY_MEANS_LEAVING", { T: state.job.t }),
                  () => {
                    (e.ok = !0), e();
                  },
                );
              if ((state.lovers || []).length && !e.ok2)
                return iosConfirm(
                  FL_I18N.L("JOBS_AND_CONFIRM"),
                  FL_I18N.L("CHURCH_SEMINARIANS_LIVE_A_CELIBATE_LIFE"),
                  () => {
                    (e.ok2 = !0), e();
                  },
                );
              state.job &&
                !state.job.clergy &&
                (say(
                  FL_I18N.L("CHURCH_I_LEFT_MY_JOB_AS", { VALUE: /^[aeiou]/i.test(state.job.t) ? "an" : "a", T: state.job.t }),
                ),
                (state.job = null));
              const i = (state.church = {
                stage: "seminary",
                entered: state.age,
                since: state.age,
                seminary: n,
                diocese: t,
                theo: rint(10, 30),
                rep: 50,
                pub: 40,
                disc: rint(45, 70),
                comm: rint(45, 75),
                speak: rint(15, 45),
                stress: 20,
                prog: 0,
                semYears: 0,
                phase: s,
                phaseYears: 0,
                priestYears: 0,
                bishopYears: 0,
                cardYears: 0,
                scandals: 0,
                warnings: 0,
                did: {},
                evSeen: {},
                instr: x(FL_I18N.L("KID_SOCIAL_FATHER"), 50, 70),
                history: [FL_I18N.L("CHURCH_ENTERED", { N: n, A: a() })],
              });
              (i.instr.metAt = state.age),
                (state.lovers || []).slice().forEach((e) => {
                  toEx(e), say(FL_I18N.L("CHURCH_I_ENDED_MY_RELATIONSHIP_WITH", { FIRST: e.first }));
                }),
                state.preTheo && (i.theo = o(i.theo + state.preTheo)),
                z() && ((i.theo = o(i.theo + 15)), (i.prog = 15)),
                (state.faith = FL_I18N.L("CHURCH_CATHOLICISM")),
                (state.semOffer = null),
                (state.semCity = null),
                B("seminary"),
                say(FL_I18N.L("CHURCH_I_ENTERED_TO_STUDY_FOR", { N: n })),
                J(
                  FL_I18N.L("CHURCH_WELCOME_TO_THE_SEMINARY"),
                  "church/pic-palace.png",
                  `${FL_I18N.L("CHURCH_YOU_ARRIVED_AT_WITH_A", { N: n, TITLE: i.instr.title })}<br><br>${FL_I18N.L("CHURCH_TOMORROW_YOUR_FORMATION_FOR_THE")}`,
                  () => setTimeout(F, 250),
                );
            };
            (() => {
              if ((screen.classList.remove("open"), state.semOffer !== state.age)) {
                if (state.semApplied === state.age)
                  return notice(
                    FL_I18N.L("CHURCH_ALREADY_APPLIED"),
                    FL_I18N.L("CHURCH_HAS_ALREADY_REVIEWED_YOUR_APPLICATION", { N: n }),
                    null,
                    !0,
                  );
                state.semApplied = state.age;
                const e = q(n);
                if (e)
                  return (
                    say(FL_I18N.L("CHURCH_I_APPLIED_TO_BUT_I", { N: n })),
                    notice(
                      FL_I18N.L("LIFE_EVENTS_REJECTED"),
                      e[0],
                      null,
                      !0,
                      `<table class="nt"><tr><td><b>${FL_I18N.L("JOBS_AND_REASON")}</b> ${e[1]}</td></tr></table>`,
                    )
                  );
              }
              (state.semOffer = state.age),
                U({
                  title: FL_I18N.L("CHURCH_ENTER_THE_SEMINARY"),
                  img: d("rank-seminarian-bl"),
                  lead: `${FL_I18N.L("CHURCH_YOU_HAVE_BEEN_ACCEPTED_INTO", { N: n })}<br><br>${FL_I18N.L("CHURCH_YOUR_FORMATION", { C: c })}`,
                  bars: [
                    [FL_I18N.L("LIFE_EVENTS_HAPPINESS"), state.stats.Happiness],
                    [FL_I18N.L("KID_EVENTS_HEALTH"), state.stats.Health],
                    [FL_I18N.L("LIFE_EVENTS_SMARTS"), state.stats.Smarts],
                    [FL_I18N.L("MENUS_AND_DISCIPLINE"), 60],
                  ],
                  choices: [
                    [FL_I18N.L("CHURCH_JOIN_THE_SEMINARY"), () => setTimeout(e, 80)],
                    [FL_I18N.L("CHURCH_MAYBE_LATER"), () => say(FL_I18N.L("CHURCH_I_WAS_ACCEPTED_INTO_BUT", { N: n }))],
                  ],
                });
            })();
          },
        ],
        [FL_I18N.L("CHURCH_MAYBE_LATER_2"), () => {}],
      ],
    });
  }
  function F() {
    const e = L();
    if (!e || "seminary" !== e.stage) return;
    const a = `${uname("m")} ${ulast()}`,
      t = any([
        FL_I18N.L("CHURCH_DON_T_WORRY_NOBODY_KNOWS"),
        FL_I18N.L("CHURCH_SIT_UP_STRAIGHT_THE_RECTOR"),
        FL_I18N.L("CHURCH_WELCOME_BROTHER_THE_FIRST_YEAR"),
        FL_I18N.L("CHURCH_STAY_CLOSE_TO_HE_LOOKS", { TITLE: e.instr.title }),
      ]);
    say(FL_I18N.L("CHURCH_I_ATTENDED_MY_FIRST_MASS")),
      J(
        FL_I18N.L("CHURCH_YOUR_FIRST_MASS"),
        "church/pic-sistine.png",
        `${FL_I18N.L("CHURCH_THE_NEXT_MORNING_YOU_WALKED")}<br><br>${FL_I18N.L("CHURCH_AS_YOU_TOOK_YOUR_SEAT", { A: a, T: t })}`,
      );
  }
  function W() {
    const e = S().cardinals.filter((e) => e.alive && !e.pope),
      a = e.length ? [...e].sort((e, a) => a.rel - e.rel)[0] : null,
      t = new Set(e.map((e) => e.cc)).size;
    a && (a.rel = o(a.rel + 3)),
      say(FL_I18N.L("CHURCH_I_ATTENDED_MY_FIRST_MEETING")),
      J(
        FL_I18N.L("CHURCH_YOUR_FIRST_DAY"),
        "church/pic-conclave.jpg",
        FL_I18N.L("CHURCH_THE_NEXT_MORNING_YOU_STARTED", { T: t }) +
          (a
            ? `<br><br>${FL_I18N.L("CHURCH_OF_LEANED_OVER_AND_WHISPERED", { C: C(a), S: s(a.cc) })}`
            : ""),
      );
  }
  function J(e, a, t, o) {
    ev.classList.remove("death18"),
      (ev.innerHTML = `<div class="jcw"><h4 style="justify-content:center;margin-top:14px"><span>${e}</span></h4>${i(a, 150)}
      <div class="lead">${t}</div><button class="jm-apply ev-btn hr-green" id="storyGo">${FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE")}</button></div>`),
      (ev.style.overflow = ""),
      (document.getElementById("storyGo").onclick = () => {
        evWrap.classList.remove("open"), o && o();
      }),
      evWrap.classList.add("open");
  }
  function U({ title: e, img: a, lead: t, bars: o = [], choices: i = [] }) {
    ev.classList.remove("death18"),
      (ev.innerHTML = `<div class="jcw"><h4 style="justify-content:center;margin-top:14px"><span>${e}</span></h4>\n      <img src="${a}" alt="" style="display:block;width:96px;height:104px;object-fit:contain;margin:2px auto 10px">\n      <div class="lead">${t}</div>\n      ${o.length ? `<div class="ev-bars">${o.map(([e, a]) => `<b>${e}</b><i><u style="width:${Math.max(a, 3)}%;background:${barCol(a)}"></u></i>`).join("")}</div>` : ""}\n      ${i.map((e, a) => `<button class="jm-apply ev-btn${e[2] ? " hr-green" : ""}" data-c="${a}">${e[0]}</button>`).join("")}</div>`),
      (ev.style.overflow = ""),
      ev.querySelectorAll("[data-c]").forEach(
        (e) =>
          (e.onclick = () => {
            evWrap.classList.remove("open"), i[+e.dataset.c][1]();
          }),
      ),
      evWrap.classList.add("open");
  }
  const K = {
      seminary: [
        ["theo", "b-books", FL_I18N.L("CHURCH_STUDY_THEOLOGY"), FL_I18N.L("CHURCH_DEEPEN_YOUR_KNOWLEDGE_OF_THE")],
        ["hist", "ico-tome", FL_I18N.L("CHURCH_STUDY_CHURCH_HISTORY"), FL_I18N.L("CHURCH_LEARN_FROM_TWO_THOUSAND_YEARS")],
        ["mass", "b-hands-pray", FL_I18N.L("CHURCH_ATTEND_RELIGIOUS_SERVICES"), FL_I18N.L("CHURCH_GROW_IN_YOUR_SPIRITUAL_LIFE")],
        ["volunteer", "b-church", FL_I18N.L("CHURCH_VOLUNTEER_AT_A_PARISH"), FL_I18N.L("CHURCH_HELP_OUT_AT_A_LOCAL")],
        ["instr", "b-chat-bubble", FL_I18N.L("CHURCH_MEET_YOUR_INSTRUCTOR"), FL_I18N.L("CHURCH_TALK_WITH_YOUR_SPIRITUAL_DIRECTOR")],
        ["speak", "b-mic", FL_I18N.L("CHURCH_PUBLIC_SPEAKING"), FL_I18N.L("CHURCH_PRACTICE_PREACHING")],
        ["latin", "b-scroll", FL_I18N.L("CHURCH_STUDY_LATIN"), FL_I18N.L("CHURCH_THE_LANGUAGE_OF_THE_CHURCH")],
        ["charity", "b-bread", FL_I18N.L("CHURCH_CHARITABLE_WORK"), FL_I18N.L("CHURCH_SERVE_THE_POOR")],
      ],
      deacon: [
        ["homily", "b-mic", FL_I18N.L("CHURCH_PREACH_A_HOMILY"), FL_I18N.L("CHURCH_PREACH_AT_SUNDAY_MASS")],
        ["baptize", "b-dove", FL_I18N.L("CHURCH_CONDUCT_A_BAPTISM"), FL_I18N.L("CHURCH_WELCOME_A_CHILD_INTO_THE")],
        ["charity", "b-bread", FL_I18N.L("CHURCH_CHARITABLE_WORK"), FL_I18N.L("CHURCH_SERVE_THE_POOR")],
        ["theo", "b-books", FL_I18N.L("CHURCH_STUDY_THEOLOGY"), FL_I18N.L("CHURCH_PREPARE_FOR_ORDINATION")],
        ["ordain", "rank-priest", FL_I18N.L("CHURCH_REQUEST_ORDINATION"), FL_I18N.L("CHURCH_ASK_TO_BE_ORDAINED_A")],
      ],
      priest: [
        ["mass", "b-church", FL_I18N.L("CHURCH_CELEBRATE_MASS"), FL_I18N.L("CHURCH_LEAD_YOUR_CONGREGATION")],
        ["sermon", "b-mic", FL_I18N.L("CHURCH_DELIVER_A_SERMON"), FL_I18N.L("CHURCH_PREACH_TO_YOUR_PARISH")],
        ["confess", "b-prayer-beads", FL_I18N.L("CHURCH_HEAR_CONFESSIONS"), FL_I18N.L("CHURCH_OFFER_THE_SACRAMENT_OF_RECONCILIATION")],
        ["baptize", "b-dove", FL_I18N.L("CHURCH_CONDUCT_BAPTISMS"), FL_I18N.L("CHURCH_WELCOME_NEW_MEMBERS")],
        ["wedding", "b-family", FL_I18N.L("CHURCH_OFFICIATE_WEDDINGS"), FL_I18N.L("CHURCH_MARRY_A_COUPLE")],
        ["funeral", "b-coffin", FL_I18N.L("CHURCH_CONDUCT_FUNERALS"), FL_I18N.L("CHURCH_LAY_SOMEONE_TO_REST")],
        ["sick", "b-hospital", FL_I18N.L("CHURCH_VISIT_THE_SICK"), FL_I18N.L("CHURCH_BRING_COMFORT_TO_THE_HOSPITAL")],
        ["charity", "b-bread", FL_I18N.L("CHURCH_ORGANIZE_A_CHARITY_EVENT"), FL_I18N.L("CHURCH_RAISE_MONEY_FOR_THE_NEEDY")],
        ["counsel", "b-chat-bubble", FL_I18N.L("CHURCH_COUNSEL_PARISHIONERS"), FL_I18N.L("CHURCH_LISTEN_AND_GUIDE")],
        ["transfer", "b-airplane", FL_I18N.L("CHURCH_REQUEST_A_TRANSFER"), FL_I18N.L("CHURCH_ASK_FOR_A_NEW_PARISH")],
        ["bishop", "rank-bishop", FL_I18N.L("CHURCH_MEET_THE_BISHOP"), FL_I18N.L("CHURCH_SEE_YOUR_SUPERIOR")],
        ["gather", "b-classical-building", FL_I18N.L("CHURCH_DIOCESAN_GATHERING"), FL_I18N.L("CHURCH_MEET_THE_OTHER_PRIESTS")],
      ],
      bishop: [
        ["visit", "b-church", FL_I18N.L("CHURCH_VISIT_PARISHES"), FL_I18N.L("CHURCH_TOUR_YOUR_DIOCESE")],
        ["appoint", "rank-priest", FL_I18N.L("CHURCH_APPOINT_PRIESTS"), FL_I18N.L("CHURCH_ASSIGN_PRIESTS_TO_PARISHES")],
        ["clergy", "b-chat-bubble", FL_I18N.L("CHURCH_MEET_WITH_CLERGY"), FL_I18N.L("CHURCH_LISTEN_TO_YOUR_PRIESTS")],
        ["finance", "b-money-bag", FL_I18N.L("CHURCH_OVERSEE_FINANCES"), FL_I18N.L("CHURCH_REVIEW_THE_DIOCESE_BUDGET")],
        ["dispute", "b-balance-scale", FL_I18N.L("CHURCH_ADDRESS_LOCAL_DISPUTES"), FL_I18N.L("CHURCH_SETTLE_A_CONFLICT")],
        ["events", "b-candle", FL_I18N.L("CHURCH_ORGANIZE_RELIGIOUS_EVENTS"), FL_I18N.L("CHURCH_LEAD_A_CELEBRATION")],
        ["recommend", "b-envelope", FL_I18N.L("CHURCH_RECOMMEND_PRIESTS"), FL_I18N.L("CHURCH_PUT_SOMEONE_FORWARD_FOR_LEADERSHIP")],
        ["conference", "b-classical-building", FL_I18N.L("CHURCH_BISHOPS_CONFERENCE"), FL_I18N.L("CHURCH_MEET_THE_BISHOPS_OF_YOUR")],
      ],
      archbishop: [
        ["lead", "b-church", FL_I18N.L("CHURCH_LEAD_THE_ARCHDIOCESE"), FL_I18N.L("CHURCH_GOVERN_YOUR_ARCHDIOCESE")],
        ["intl", "b-earth", FL_I18N.L("CHURCH_INTERNATIONAL_GATHERING"), FL_I18N.L("CHURCH_MEET_CHURCH_LEADERS_ABROAD")],
        ["advise", "ico-vatican-flag", FL_I18N.L("CHURCH_ADVISE_VATICAN_OFFICIALS"), FL_I18N.L("CHURCH_SHARE_YOUR_EXPERIENCE_WITH_ROME")],
        ["seniors", "rank-cardinal", FL_I18N.L("CHURCH_MEET_SENIOR_CARDINALS"), FL_I18N.L("CHURCH_BUILD_FRIENDSHIPS_IN_ROME")],
        ["ceremony", "b-candle", FL_I18N.L("CHURCH_REPRESENT_THE_CHURCH"), FL_I18N.L("CHURCH_LEAD_A_MAJOR_CEREMONY")],
      ],
      cardinal: [
        ["meeting", "ico-vatican-flag", FL_I18N.L("CHURCH_ATTEND_VATICAN_MEETINGS"), FL_I18N.L("CHURCH_HELP_GOVERN_THE_CHURCH")],
        ["discuss", "b-chat-bubble", FL_I18N.L("CHURCH_CHURCH_DISCUSSIONS"), FL_I18N.L("CHURCH_DEBATE_THE_FUTURE_OF_THE")],
        ["abroad", "b-airplane", FL_I18N.L("CHURCH_VISIT_OTHER_COUNTRIES"), FL_I18N.L("CHURCH_TRAVEL_ON_CHURCH_BUSINESS")],
        ["isermon", "b-mic", FL_I18N.L("CHURCH_INTERNATIONAL_SERMON"), FL_I18N.L("CHURCH_PREACH_TO_THE_WORLD")],
        ["college", "rank-cardinal", FL_I18N.L("CHURCH_COLLEGE_OF_CARDINALS"), FL_I18N.L("CHURCH_MEET_THE_OTHER_CARDINALS")],
        ["advise", "rank-pope", FL_I18N.L("CHURCH_ADVISE_THE_POPE"), FL_I18N.L("CHURCH_REQUEST_AN_AUDIENCE")],
        ["ceremony", "b-candle", FL_I18N.L("CHURCH_MAJOR_CEREMONY"), FL_I18N.L("CHURCH_TAKE_PART_IN_A_GREAT")],
        ["admin", "b-classical-building", FL_I18N.L("CHURCH_CHURCH_ADMINISTRATION"), FL_I18N.L("CHURCH_DISCUSS_HOW_THE_CURIA_WORKS")],
      ],
      pope: [
        ["decree", "ico-decree", FL_I18N.L("CHURCH_ISSUE_A_DECREE"), FL_I18N.L("CHURCH_MAKE_OFFICIAL_CHURCH_DECISIONS")],
        ["address", "b-mic", FL_I18N.L("CHURCH_ADDRESS_THE_PUBLIC"), FL_I18N.L("CHURCH_GIVE_SPEECHES_TO_THE_WORLD")],
        ["cardinals", "ico-cardinal-hat", FL_I18N.L("CHURCH_APPOINT_CARDINALS"), FL_I18N.L("CHURCH_CHOOSE_NEW_CARDINALS")],
        ["canonize", "b-face-halo", FL_I18N.L("CHURCH_CANONIZE_A_SAINT"), FL_I18N.L("CHURCH_DECLARE_SOMEONE_A_SAINT")],
        ["trip", "b-airplane", FL_I18N.L("CHURCH_TRAVEL_ABROAD"), FL_I18N.L("CHURCH_VISIT_COUNTRIES_AND_MEET_FOLLOWERS")],
        ["leaders", "b-earth", FL_I18N.L("CHURCH_MEET_WORLD_LEADERS"), FL_I18N.L("CHURCH_HAVE_DIPLOMATIC_MEETINGS")],
        ["manage", "ico-crest", FL_I18N.L("CHURCH_MANAGE_THE_VATICAN"), FL_I18N.L("CHURCH_OVERSEE_VATICAN_CITY_AND_FINANCES")],
        ["scandals", "b-newspaper", FL_I18N.L("CHURCH_HANDLE_SCANDALS"), FL_I18N.L("CHURCH_DEAL_WITH_INTERNAL_CHURCH_ISSUES")],
        ["retire", "ico-throne", FL_I18N.L("MILEV_RANGERS_RETIRE"), FL_I18N.L("CHURCH_STEP_DOWN_FROM_THE_PAPACY")],
        ["blessing", "b-dove", FL_I18N.L("CHURCH_DELIVER_A_PAPAL_BLESSING"), FL_I18N.L("CHURCH_BLESS_THE_CITY_AND_THE")],
        ["bishops", "rank-bishop", FL_I18N.L("CHURCH_APPOINT_BISHOPS"), FL_I18N.L("CHURCH_FILL_VACANT_DIOCESES")],
        ["audience", "b-family", FL_I18N.L("CHURCH_HOLD_A_PAPAL_AUDIENCE"), FL_I18N.L("CHURCH_MEET_PILGRIMS")],
        ["encyclical", "ico-tome", FL_I18N.L("CHURCH_PUBLISH_AN_ENCYCLICAL"), FL_I18N.L("CHURCH_TEACH_THE_WHOLE_CHURCH")],
        ["reform", "b-balance-scale", FL_I18N.L("CHURCH_DISCUSS_CHURCH_REFORM"), FL_I18N.L("CHURCH_CHANGE_HOW_THE_CHURCH_WORKS")],
        ["officials", "b-classical-building", FL_I18N.L("CHURCH_MEET_CHURCH_OFFICIALS"), FL_I18N.L("CHURCH_RUN_THE_CURIA")],
        ["sick", "b-hospital", FL_I18N.L("CHURCH_VISIT_THE_SICK"), FL_I18N.L("CHURCH_BRING_COMFORT_TO_A_HOSPITAL")],
        ["missions", "b-bread", FL_I18N.L("CHURCH_SUPPORT_CHARITABLE_MISSIONS"), FL_I18N.L("CHURCH_FUND_THE_CHURCH_S_CHARITIES")],
        ["crisis", "b-handshake", FL_I18N.L("CHURCH_ADDRESS_A_CRISIS"), FL_I18N.L("CHURCH_RESPOND_TO_WORLD_EVENTS")],
        ["ceremony", "b-candle", FL_I18N.L("CHURCH_HOLD_A_RELIGIOUS_CEREMONY"), FL_I18N.L("CHURCH_CELEBRATE_A_GREAT_FEAST")],
        ["diplomats", "ico-papal-flag", FL_I18N.L("CHURCH_RECEIVE_DIPLOMATS"), FL_I18N.L("CHURCH_WELCOME_AMBASSADORS")],
      ],
      emeritus: [
        ["pray", "b-hands-pray", FL_I18N.L("GAME_HTML_PRAY"), FL_I18N.L("CHURCH_A_QUIET_LIFE_OF_PRAYER")],
        ["write", "b-pencil", FL_I18N.L("CHURCH_WRITE"), FL_I18N.L("CHURCH_WORK_ON_YOUR_MEMOIRS")],
        ["visitors", "b-chat-bubble", FL_I18N.L("CHURCH_RECEIVE_VISITORS"), FL_I18N.L("CHURCH_WELCOME_OLD_FRIENDS")],
      ],
    },
    _ = () => {
      const e = L(),
        a = state.job;
      e && a && a.clergy && "seminary" === e.stage && (a.icon = d("rank-seminarian-bl"));
    };
  function Q() {
    _();
    const t = L(),
      i = state.job;
    if (!t || !i) return openOccupation();
    if (
      (syncProfile(),
      (sTitle.textContent =
        "pope" === t.stage ? FL_I18N.L("CHURCH_HOLY_SEE_2") : "seminary" === t.stage ? FL_I18N.L("CHURCH_SEMINARY") : FL_I18N.L("CHURCH_CATHOLIC_CHURCH_2")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = openOccupation),
      !e())
    )
      return (
        (sList.innerHTML = `<div class="row"><img src="${i.icon}"><div class="t"><b>${i.t}</b><span>${FL_I18N.L("CHURCH_PAPAL_CAREER_EXPANSION_IS_TURNED")}</span></div></div>`),
        screen.classList.add("open")
      );
    if (S().conclave && S().conclave.active)
      return (
        (sList.innerHTML = `<div class="row" id="cvGo"><img src="${d("ico-ballot")}"><div class="t"><b>${FL_I18N.L("CHURCH_THE_CONCLAVE")}</b><span>${FL_I18N.L("CHURCH_THE_PAPACY_IS_VACANT_THE")}</span></div>${CHEV}</div>`),
        (document.getElementById("cvGo").onclick = () => {
          screen.classList.remove("open"), Le();
        }),
        screen.classList.add("open")
      );
    const n = (e, a, t, o, i = DOTS) =>
        `<div class="row" data-c="${e}"><img src="${a}"><div class="t"><b>${t}</b>${o}</div>${i}</div>`,
      c =
        "seminary" === t.stage
          ? sBar(FL_I18N.L("BUSINESSES_AND_PROGRESS"), t.prog) + sBar(FL_I18N.L("AVATAR_AND_THEOLOGY"), t.theo) + sBar(FL_I18N.L("MENUS_AND_DISCIPLINE"), t.disc)
          : "pope" === t.stage
            ? sBar(FL_I18N.L("CHURCH_CHURCH_UNITY_2"), t.unity) + sBar(FL_I18N.L("CHURCH_APPROVAL"), t.approval) + sBar(FL_I18N.L("CHURCH_DIPLOMACY"), t.diplo)
            : "emeritus" === t.stage
              ? sBar(FL_I18N.L("CHURCH_LEGACY"), t.legacy || 50)
              : sBar(FL_I18N.L("CRIME_AND_REPUTATION"), t.rep) +
                sBar(FL_I18N.L("AVATAR_AND_THEOLOGY"), t.theo) +
                ("priest" === t.stage || "deacon" === t.stage
                  ? sBar(FL_I18N.L("CHURCH_PUBLIC_SPEAKING"), t.speak)
                  : sBar(FL_I18N.L("CHURCH_INFLUENCE"), t.infl ?? 40)),
      h = S().pope,
      p = t.leave && t.leave > state.age,
      u =
        "archbishop" === t.stage
          ? [...K.bishop, ...K.archbishop]
          : "cardinal" === t.stage
            ? K.cardinal
            : K[t.stage] || [];
    (sList.innerHTML =
      n("info", i.icon, i.t, c) +
      ("pope" !== t.stage
        ? n(
            "popeinfo",
            d("rank-pope"),
            "reigning" !== h.status || h.isPlayer ? FL_I18N.L("CHURCH_THE_HOLY_SEE") : P(),
            `<span>${"reigning" === h.status ? FL_I18N.L("CHURCH_AGE_POPE_SINCE", { S: s(h.cc), A: A(), ELECTED: h.elected }) : FL_I18N.L("CHURCH_THE_PAPACY_IS_VACANT")}</span>`,
          )
        : "") +
      n("cw", "occ/job-coworkers.png", "Co-Workers", sBar(FL_I18N.L("WAR_AND_POPULARITY"), (X(), popularity(i))), CHEV) +
      n("path", d("b-trophy"), FL_I18N.L("CHURCH_VIEW_PROGRESSION"), `<span>${FL_I18N.L("CHURCH_SEE_THE_PATH_TO_BECOMING")}</span>`, CHEV) +
      (["bishop", "archbishop", "cardinal", "pope"].includes(t.stage)
        ? n(
            "college",
            d("rank-cardinal"),
            FL_I18N.L("CHURCH_COLLEGE_OF_CARDINALS"),
            `<span>${FL_I18N.L("CHURCH_CARDINAL_ELECTORS", { LENGTH: S().cardinals.filter($).length })}</span>`,
            CHEV,
          )
        : "") +
      `<div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
      (p
        ? `<div class="row dis"><img src="${d("b-sun")}"><div class="t"><b>${FL_I18N.L("CHURCH_ON_LEAVE")}</b><span>${FL_I18N.L("CHURCH_YOU_ARE_TAKING_TIME_AWAY")}</span></div></div>`
        : u.map(([e, a, t, o]) => n(e, d(a), t, `<span>${o}</span>`)).join("")) +
      (["bishop", "archbishop", "cardinal"].includes(t.stage) && state.age >= 75 && !t.retiredOffice
        ? n("retire", d("b-sun"), FL_I18N.L("MILEV_RANGERS_RETIRE"), `<span>${FL_I18N.L("CHURCH_SUBMIT_YOUR_RESIGNATION_75")}</span>`)
        : "") +
      ("emeritus" === t.stage || "pope" === t.stage
        ? ""
        : n(
            "leave",
            d("b-face-thinking"),
            "seminary" === t.stage ? FL_I18N.L("CHURCH_LEAVE_THE_SEMINARY") : FL_I18N.L("CHURCH_LEAVE_THE_PRIESTHOOD"),
            `<span>${"seminary" === t.stage ? FL_I18N.L("CHURCH_GIVE_UP_YOUR_STUDIES") : FL_I18N.L("CHURCH_RETURN_TO_LAY_LIFE")}</span>`,
          ))),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-c]").forEach(
        (e) =>
          (e.onclick = () => {
            const i = e.dataset.c;
            return "info" === i
              ? (function () {
                  const e = L(),
                    t = state.job,
                    o = [
                      [FL_I18N.L("JOBS_AND_TITLE"), t.t],
                      [FL_I18N.L("JOBS_AND_EMPLOYER"), t.emp],
                      [FL_I18N.L("JOBS_AND_SALARY_2"), t.pay ? usd(t.pay) : FL_I18N.L("CHURCH_NONE_YOUR_NEEDS_ARE_PROVIDED")],
                    ];
                  "seminary" === e.stage &&
                    o.push(
                      ...(e.phase
                        ? [
                            [FL_I18N.L("CHURCH_PROGRAM"), V[e.phase][1]],
                            [FL_I18N.L("WEB_AND_YEAR"), `${(e.phaseYears || 0) + 1} of ${V[e.phase][0]}`],
                          ]
                        : [[FL_I18N.L("WEB_AND_YEAR"), FL_I18N.L("CHURCH_OF_ABOUT_6", { VALUE: e.semYears + 1 })]]),
                      [FL_I18N.L("CHURCH_SPIRITUAL_DIRECTOR"), e.instr ? e.instr.title : FL_I18N.L("JOBS_NONE")],
                    );
                  ["deacon", "priest"].includes(e.stage) &&
                    o.push([FL_I18N.L("CHURCH_DIOCESE"), e.diocese], ...(e.parish ? [[FL_I18N.L("AVATAR_AND_PARISH"), FL_I18N.L("CHURCH_PARISH", { PARISH: e.parish })]] : []), [
                      FL_I18N.L("CHURCH_BISHOP"),
                      e.sup ? e.sup.title : FL_I18N.L("JOBS_NONE"),
                    ]);
                  e.ordained && o.push([FL_I18N.L("CHURCH_ORDAINED"), FL_I18N.L("CHURCH_YEARS", { ORDAINED: e.ordained, VALUE: a() - e.ordained })]);
                  "cardinal" === e.stage &&
                    o.push([FL_I18N.L("CHURCH_CREATED"), e.created], [FL_I18N.L("CHURCH_ELECTOR"), state.age < 80 ? FL_I18N.L("WAR_AND_YES") : FL_I18N.L("CHURCH_NO_OVER_80")]);
                  "pope" === e.stage &&
                    o.push(
                      [FL_I18N.L("CHURCH_ELECTED"), FL_I18N.L("CHURCH_YEARS_2", { ELECTED_YEAR: e.electedYear, VALUE: a() - e.electedYear })],
                      [
                        FL_I18N.L("CHURCH_LEGACY"),
                        e.legacy >= 75
                          ? FL_I18N.L("CHURCH_HISTORIC")
                          : e.legacy >= 55
                            ? FL_I18N.L("CHURCH_RESPECTED")
                            : e.legacy >= 35
                              ? FL_I18N.L("CHURCH_MIXED")
                              : FL_I18N.L("CHURCH_TROUBLED"),
                      ],
                    );
                  const i =
                    "pope" === e.stage
                      ? [
                          [FL_I18N.L("CHURCH_CHURCH_UNITY_2"), e.unity],
                          [FL_I18N.L("CHURCH_GLOBAL_REPUTATION"), e.glob],
                          [FL_I18N.L("CHURCH_DIPLOMACY"), e.diplo],
                          [FL_I18N.L("CHURCH_APPROVAL"), e.approval],
                          [FL_I18N.L("CHURCH_CARDINALS"), te()],
                        ]
                      : "seminary" === e.stage
                        ? [
                            [FL_I18N.L("BUSINESSES_AND_PROGRESS"), e.prog],
                            [FL_I18N.L("AVATAR_AND_THEOLOGY"), e.theo],
                            [FL_I18N.L("MENUS_AND_DISCIPLINE"), e.disc],
                            [FL_I18N.L("CHURCH_COMMITMENT"), e.comm],
                            [FL_I18N.L("CHURCH_PUBLIC_SPEAKING"), e.speak],
                          ]
                        : [
                            [FL_I18N.L("CHURCH_CLERGY_REPUTATION"), e.rep],
                            [FL_I18N.L("CHURCH_PUBLIC_REPUTATION"), e.pub],
                            [FL_I18N.L("AVATAR_AND_THEOLOGY"), e.theo],
                            [FL_I18N.L("CHURCH_PUBLIC_SPEAKING"), e.speak],
                            ...(e.sup ? [[FL_I18N.L("CHURCH_SUPERIOR"), e.sup.rel]] : []),
                          ];
                  jCard({ tag: FL_I18N.L("CHURCH_CATHOLIC_CHURCH"), iconSrc: t.icon, title: t.t, close: !0, rows: o, bars: i });
                })()
              : "popeinfo" === i
                ? (function () {
                    const e = S().pope;
                    if ("reigning" !== e.status)
                      return notice(
                        FL_I18N.L("CHURCH_SEDE_VACANTE"),
                        FL_I18N.L("CHURCH_THE_HOLY_SEE_IS_VACANT"),
                        null,
                        !0,
                      );
                    jCard({
                      tag: FL_I18N.L("CHURCH_HOLY_SEE"),
                      person: { name: P(), look: e.look, g: "m", age: A() },
                      iconSrc: d("rank-pope"),
                      title: P(),
                      close: !0,
                      rows: [
                        [FL_I18N.L("CHURCH_BIRTH_NAME"), e.birthName],
                        [FL_I18N.L("RELATIONSHIPS_AND_COUNTRY"), `${r(e.cc)}${s(e.cc)}`],
                        [FL_I18N.L("GAME_HTML_AGE"), A()],
                        [FL_I18N.L("CHURCH_POPE_SINCE"), FL_I18N.L("CHURCH_YEARS_3", { ELECTED: e.elected, VALUE: a() - e.elected })],
                      ],
                      bars: [
                        [FL_I18N.L("KID_EVENTS_HEALTH"), e.health],
                        ...(L() && null != L().popeRel ? [[FL_I18N.L("WAR_AND_RELATIONSHIP"), L().popeRel]] : []),
                      ],
                    });
                  })()
                : "path" === i
                  ? Z()
                  : "college" === i
                    ? ee(Q)
                    : "cw" === i
                      ? (X(), openCoworkers())
                      : "leave" === i
                        ? iosConfirm(
                            FL_I18N.L("JOBS_AND_CONFIRM"),
                            "seminary" === t.stage
                              ? FL_I18N.L("CHURCH_LEAVE_THE_SEMINARY_AND_GIVE")
                              : FL_I18N.L("CHURCH_LEAVE_THE_PRIESTHOOD_AND_RETURN"),
                            oe,
                          )
                        : "retire" === i && "pope" !== t.stage
                          ? ie()
                          : void (function (e, a) {
                              const t = L(),
                                i = state.stats,
                                r = j(e + a),
                                n =
                                  (state.job,
                                  (e, a, t) => {
                                    t && say(t), screen.classList.remove("open"), l(e, a);
                                  }),
                                c = (e) => {
                                  i.Happiness = o(i.Happiness + e);
                                },
                                h = (e) => {
                                  i.Smarts = o(i.Smarts + e);
                                },
                                p = (e) => {
                                  (t.stress = o((t.stress || 20) + e)), t.stress > 70 && c(-2);
                                },
                                u = {
                                  seminary: {
                                    theo: () => {
                                      r && (D("theo", rint(4, 8)), h(1), (t.prog = o(t.prog + 4)), p(6)),
                                        n(
                                          FL_I18N.L("CHURCH_STUDY_THEOLOGY"),
                                          r
                                            ? FL_I18N.L("CHURCH_YOU_SPENT_LONG_NIGHTS_WITH")
                                            : FL_I18N.L("CHURCH_YOU_STUDIED_THEOLOGY_AGAIN_BUT"),
                                          FL_I18N.L("CHURCH_I_STUDIED_THEOLOGY"),
                                        );
                                    },
                                    hist: () => {
                                      r && (D("theo", rint(2, 5)), h(rint(1, 2)), (t.prog = o(t.prog + 3))),
                                        n(
                                          FL_I18N.L("CHURCH_CHURCH_HISTORY"),
                                          FL_I18N.L("CHURCH_YOU_STUDIED_THE_HISTORY_OF", { ANY: any([FL_I18N.L("CHURCH_COUNCIL_OF_TRENT"), FL_I18N.L("CHURCH_SECOND_VATICAN_COUNCIL"), FL_I18N.L("CHURCH_GREAT_SCHISM"), "Reformation"]) }),
                                          FL_I18N.L("CHURCH_I_STUDIED_CHURCH_HISTORY"),
                                        );
                                    },
                                    mass: () => {
                                      r && (D("comm", rint(4, 8)), c(2), D("disc", 2)),
                                        n(
                                          FL_I18N.L("CHURCH_RELIGIOUS_SERVICES"),
                                          FL_I18N.L("CHURCH_YOU_ATTENDED_MASS_AND_PRAYED"),
                                          FL_I18N.L("CHURCH_I_ATTENDED_RELIGIOUS_SERVICES"),
                                        );
                                    },
                                    volunteer: () => {
                                      r &&
                                        (D("pub", rint(3, 6)), c(3), D("rep", 2), (t.prog = o(t.prog + 2))),
                                        n(
                                          FL_I18N.L("MILEV_GREENBERETS_VOLUNTEER"),
                                          FL_I18N.L("CHURCH_YOU_SPENT_THE_WEEKEND_HELPING", { ANY: any(R) }),
                                          FL_I18N.L("CHURCH_I_VOLUNTEERED_AT_A_PARISH"),
                                        );
                                    },
                                    instr: () => {
                                      const e = t.instr,
                                        a = r ? rint(4, 9) : 1;
                                      (e.rel = o(e.rel + a)),
                                        r && D("comm", 2),
                                        n(
                                          FL_I18N.L("CHURCH_SPIRITUAL_DIRECTION"),
                                          FL_I18N.L("CHURCH_ENCOURAGED_YOU_TO_KEEP_GROWING", { TITLE: e.title, VALUE: e.rel > 70 ? FL_I18N.L("CHURCH_THINKS_HIGHLY_OF_YOU_AND") : "" }),
                                          FL_I18N.L("CHURCH_I_MET_WITH_MY_SPIRITUAL", { TITLE: e.title }),
                                        );
                                    },
                                    speak: () => {
                                      r && (D("speak", rint(5, 10)), (t.prog = o(t.prog + 2))),
                                        n(
                                          FL_I18N.L("CHURCH_PUBLIC_SPEAKING"),
                                          t.speak > 60
                                            ? FL_I18N.L("CHURCH_YOUR_PRACTICE_HOMILY_HELD_THE")
                                            : FL_I18N.L("CHURCH_YOU_PRACTICED_PREACHING_YOU_STILL"),
                                          FL_I18N.L("CHURCH_I_PRACTICED_PUBLIC_SPEAKING"),
                                        );
                                    },
                                    latin: () => {
                                      r && (D("theo", 3), h(rint(1, 3)), (t.prog = o(t.prog + 3)), p(3)),
                                        n(
                                          FL_I18N.L("RELATIONSHIPS_AND_LATIN"),
                                          FL_I18N.L("CHURCH_YOU_TRANSLATED_A_PASSAGE_OF", { ANY: any(["Vulgate", FL_I18N.L("CHURCH_ROMAN_MISSAL"), FL_I18N.L("CHURCH_AUGUSTINE_S_CONFESSIONS")]) }),
                                          FL_I18N.L("CHURCH_I_STUDIED_LATIN"),
                                        );
                                    },
                                    charity: () => {
                                      r && (D("pub", rint(3, 6)), D("comm", 3), c(3)),
                                        n(
                                          FL_I18N.L("CHURCH_CHARITABLE_WORK"),
                                          FL_I18N.L("CHURCH_YOU_SERVED_MEALS_AT_A", { ANY: any([FL_I18N.L("CHURCH_SOUP_KITCHEN"), FL_I18N.L("CHURCH_HOMELESS_SHELTER"), FL_I18N.L("CHURCH_FOOD_BANK")]) }),
                                          FL_I18N.L("CHURCH_I_DID_CHARITABLE_WORK"),
                                        );
                                    },
                                  },
                                  deacon: {
                                    homily: () => {
                                      const e = t.speak + t.theo + rint(-30, 30) > 100;
                                      r && (D("speak", 3), D("pub", e ? 4 : -2)),
                                        n(
                                          FL_I18N.L("CHURCH_HOMILY"),
                                          e
                                            ? FL_I18N.L("CHURCH_YOUR_HOMILY_MOVED_THE_CONGREGATION")
                                            : FL_I18N.L("CHURCH_YOUR_HOMILY_WAS_FORGETTABLE_SOMEONE"),
                                          FL_I18N.L("CHURCH_I_PREACHED_A_HOMILY"),
                                        );
                                    },
                                    baptize: () => {
                                      r && (D("pub", 3), c(3)),
                                        n(
                                          FL_I18N.L("CHURCH_BAPTISM"),
                                          FL_I18N.L("CHURCH_YOU_BAPTIZED_A_BABY_GIRL"),
                                          FL_I18N.L("CHURCH_I_CONDUCTED_A_BAPTISM"),
                                        );
                                    },
                                    charity: () => {
                                      r && (D("pub", 4), D("rep", 2)),
                                        n(
                                          FL_I18N.L("CHURCH_CHARITABLE_WORK"),
                                          FL_I18N.L("CHURCH_YOU_ORGANIZED_A_CLOTHING_DRIVE"),
                                          FL_I18N.L("CHURCH_I_DID_CHARITABLE_WORK"),
                                        );
                                    },
                                    theo: () => {
                                      r && (D("theo", rint(3, 6)), h(1)),
                                        n(
                                          FL_I18N.L("CHURCH_STUDY_THEOLOGY"),
                                          FL_I18N.L("CHURCH_YOU_PREPARED_FOR_ORDINATION_WITH"),
                                          FL_I18N.L("CHURCH_I_STUDIED_THEOLOGY"),
                                        );
                                    },
                                    ordain: () => (
                                      screen.classList.remove("open"),
                                      state.age < 25
                                        ? l(
                                            FL_I18N.L("CHURCH_NOT_YET"),
                                            FL_I18N.L("CHURCH_YOU_MUST_BE_AT_LEAST_2", { AGE: state.age }),
                                          )
                                        : state.age - t.since < 1
                                          ? l(
                                              FL_I18N.L("CHURCH_NOT_YET"),
                                              FL_I18N.L("CHURCH_TRANSITIONAL_DEACONS_SERVE_AT_LEAST"),
                                            )
                                          : void de()
                                    ),
                                  },
                                  priest: {
                                    mass: () => {
                                      r && (D("rep", 2), D("pub", 2), D("comm", 2)),
                                        n(
                                          FL_I18N.L("CHURCH_MASS"),
                                          FL_I18N.L("CHURCH_YOU_CELEBRATED_MASS_AT", { PARISH: t.parish, ANY: any([FL_I18N.L("CHURCH_THE_CHURCH_WAS_PACKED"), FL_I18N.L("CHURCH_ONLY_THE_REGULARS_CAME_BUT"), FL_I18N.L("CHURCH_A_CHOIR_FROM_ANOTHER_PARISH")]) }),
                                          FL_I18N.L("CHURCH_I_CELEBRATED_MASS"),
                                        );
                                    },
                                    sermon: () => {
                                      const e = 0.55 * t.speak + 0.45 * t.theo + rint(-20, 20);
                                      r && (D("pub", e > 60 ? 5 : e < 35 ? -3 : 1), D("speak", 2)),
                                        n(
                                          FL_I18N.L("CHURCH_SERMON"),
                                          e > 60
                                            ? FL_I18N.L("CHURCH_YOUR_SERMON_WAS_POWERFUL_PEOPLE")
                                            : e < 35
                                              ? FL_I18N.L("CHURCH_YOUR_SERMON_FELL_FLAT_PEOPLE")
                                              : FL_I18N.L("CHURCH_YOUR_SERMON_WAS_SOLID_IF"),
                                          FL_I18N.L("CHURCH_I_DELIVERED_A_SERMON"),
                                        );
                                    },
                                    confess: () => {
                                      r && (D("rep", 2), c(-1)),
                                        n(
                                          FL_I18N.L("CHURCH_CONFESSIONS"),
                                          FL_I18N.L("CHURCH_YOU_HEARD_CONFESSIONS_FOR_HOURS", { RINT: rint(2, 5) }),
                                          FL_I18N.L("CHURCH_I_HEARD_CONFESSIONS"),
                                        );
                                    },
                                    baptize: () => {
                                      r && (D("pub", 3), c(2)),
                                        n(
                                          FL_I18N.L("CHURCH_BAPTISMS"),
                                          FL_I18N.L("CHURCH_YOU_BAPTIZED_BABIES_THIS_WEEKEND", { RINT: rint(2, 6) }),
                                          FL_I18N.L("CHURCH_I_CONDUCTED_BAPTISMS"),
                                        );
                                    },
                                    wedding: () => {
                                      r && (D("pub", 3), c(3)),
                                        n(
                                          FL_I18N.L("SPEND_EVENTS_WEDDING"),
                                          FL_I18N.L("CHURCH_YOU_MARRIED_IN_FRONT_OF", { ANY: any([FL_I18N.L("ROYALTY_AND_A_YOUNG_COUPLE"), FL_I18N.L("CHURCH_TWO_HIGH_SCHOOL_SWEETHEARTS"), FL_I18N.L("CHURCH_AN_ELDERLY_WIDOW_AND_WIDOWER")]), RINT: rint(60, 300) }),
                                          FL_I18N.L("CHURCH_I_OFFICIATED_A_WEDDING"),
                                        );
                                    },
                                    funeral: () => {
                                      r && (D("rep", 2), D("pub", 2), c(-2)),
                                        n(
                                          FL_I18N.L("RELATIONSHIPS_AND_FUNERAL"),
                                          FL_I18N.L("CHURCH_YOU_CONDUCTED_THE_FUNERAL_OF", { ANY: any([FL_I18N.L("CHURCH_A_BELOVED_PARISHIONER"), FL_I18N.L("CHURCH_A_LOCAL_WAR_VETERAN"), FL_I18N.L("CHURCH_A_YOUNG_MAN_WHO_DIED")]) }),
                                          FL_I18N.L("CHURCH_I_CONDUCTED_A_FUNERAL"),
                                        );
                                    },
                                    sick: () => {
                                      r && (D("rep", 3), D("pub", 3)),
                                        n(
                                          FL_I18N.L("CHURCH_VISITING_THE_SICK"),
                                          FL_I18N.L("CHURCH_YOU_BROUGHT_COMMUNION_TO_PATIENTS"),
                                          FL_I18N.L("CHURCH_I_VISITED_THE_SICK"),
                                        );
                                    },
                                    charity: () => {
                                      const e = chance(0.45 + t.pub / 200);
                                      r && (D("pub", e ? 6 : 1), D("rep", e ? 3 : 0)),
                                        n(
                                          FL_I18N.L("CHURCH_CHARITY_EVENT"),
                                          e
                                            ? FL_I18N.L("CHURCH_YOUR_PARISH_RAISED_FOR_FAMILIES", { ANY: any([FL_I18N.L("CHURCH_BAKE_SALE"), FL_I18N.L("CHURCH_CHARITY_DINNER"), FL_I18N.L("CHURCH_FUN_RUN")]), USD: usd(localPrice(100 * rint(20, 120))) })
                                            : FL_I18N.L("CHURCH_YOUR_CHARITY_EVENT_WAS_POORLY"),
                                          FL_I18N.L("CHURCH_I_ORGANIZED_A_CHARITY_EVENT"),
                                        );
                                    },
                                    counsel: () => {
                                      const e = chance(0.6 + t.theo / 300);
                                      r && D("rep", e ? 3 : -2),
                                        n(
                                          FL_I18N.L("CHURCH_COUNSELING"),
                                          e
                                            ? FL_I18N.L("CHURCH_YOU_HELPED_A_PARISHIONER_THROUGH", { ANY: any([FL_I18N.L("CHURCH_A_PAINFUL_DIVORCE"), FL_I18N.L("CHURCH_THE_LOSS_OF_A_CHILD"), FL_I18N.L("CHURCH_A_CRISIS_OF_FAITH"), FL_I18N.L("CHURCH_AN_ADDICTION")]) })
                                            : FL_I18N.L("CHURCH_YOUR_ADVICE_TO_A_STRUGGLING"),
                                          FL_I18N.L("CHURCH_I_COUNSELED_PARISHIONERS"),
                                        );
                                    },
                                    transfer: () => {
                                      if ((screen.classList.remove("open"), t.transferAsked === state.age))
                                        return l(FL_I18N.L("PRISON_EVENTS_TRANSFER"), FL_I18N.L("CHURCH_YOU_ALREADY_ASKED_FOR_A"));
                                      if (
                                        ((t.transferAsked = state.age),
                                        !chance(0.35 + (t.sup ? t.sup.rel : 50) / 250))
                                      )
                                        return (
                                          t.sup && (t.sup.rel = o(t.sup.rel - 3)),
                                          l(
                                            FL_I18N.L("CHURCH_TRANSFER_DENIED"),
                                            FL_I18N.L("CHURCH_WANTS_YOU_TO_STAY_WHERE", { TITLE: t.sup ? t.sup.title : FL_I18N.L("CHURCH_YOUR_BISHOP") }),
                                          )
                                        );
                                      const e = t.parish;
                                      (t.parish = `${any(R)}, ${any(M())}`),
                                        (state.job.emp = FL_I18N.L("CHURCH_PARISH", { PARISH: t.parish })),
                                        say(FL_I18N.L("CHURCH_I_WAS_TRANSFERRED_FROM_TO", { E: e, PARISH: t.parish })),
                                        l(FL_I18N.L("CHURCH_TRANSFERRED"), FL_I18N.L("CHURCH_YOU_HAVE_BEEN_TRANSFERRED_TO", { PARISH: t.parish }));
                                    },
                                    bishop: () => {
                                      const e = t.sup,
                                        a = r ? rint(3, 8) : 1;
                                      (e.rel = o(e.rel + (chance(0.8) ? a : -a))),
                                        n(
                                          FL_I18N.L("CHURCH_MEETING_THE_BISHOP"),
                                          `${e.title} ${e.rel > 65 ? FL_I18N.L("CHURCH_PRAISED_YOUR_WORK_AND_SAID") : FL_I18N.L("CHURCH_LISTENED_TO_YOUR_CONCERNS_ABOUT")}.`,
                                          FL_I18N.L("CHURCH_I_MET_WITH", { TITLE: e.title }),
                                        );
                                    },
                                    gather: () => {
                                      r && (D("rep", 3), (t.sup.rel = o(t.sup.rel + 2))),
                                        n(
                                          FL_I18N.L("CHURCH_DIOCESAN_GATHERING"),
                                          FL_I18N.L("CHURCH_YOU_ATTENDED_THE_YEARLY_GATHERING"),
                                          FL_I18N.L("CHURCH_I_ATTENDED_A_DIOCESAN_GATHERING"),
                                        );
                                    },
                                  },
                                  bishop: {
                                    visit: () => {
                                      r && (D("pub", 4), D("rep", 3)),
                                        n(
                                          FL_I18N.L("CHURCH_PARISH_VISITS"),
                                          FL_I18N.L("CHURCH_YOU_VISITED_PARISHES_ACROSS_YOUR", { RINT: rint(5, 14) }),
                                          FL_I18N.L("CHURCH_I_VISITED_THE_PARISHES_OF"),
                                        );
                                    },
                                    appoint: () =>
                                      (function () {
                                        const e = L(),
                                          a = [x(FL_I18N.L("KID_SOCIAL_FATHER"), 30, 60), x(FL_I18N.L("KID_SOCIAL_FATHER"), 30, 60), x(FL_I18N.L("KID_SOCIAL_FATHER"), 30, 60)];
                                        jCard({
                                          tag: FL_I18N.L("CHURCH_CATHOLIC_CHURCH"),
                                          iconSrc: d("rank-priest"),
                                          title: FL_I18N.L("CHURCH_APPOINT_PRIESTS"),
                                          close: !0,
                                          lead: FL_I18N.L("CHURCH_PARISH_IN_NEEDS_A_NEW", { ANY: any(R), ANY_2: any(M()) }),
                                          bars: a.map((e) => [e.title, (e.rel = rint(25, 95))]),
                                          choices: a.map((a) => [
                                            a.title,
                                            () => {
                                              const t = chance(a.rel / 100);
                                              D("rep", t ? 3 : -2),
                                                (e.morale = o((e.morale ?? 50) + (t ? 3 : -4))),
                                                say(FL_I18N.L("CHURCH_I_APPOINTED_AS_A_PARISH", { TITLE: a.title })),
                                                screen.classList.remove("open"),
                                                l(
                                                  t ? FL_I18N.L("CHURCH_GOOD_CHOICE") : FL_I18N.L("CHURCH_POOR_CHOICE"),
                                                  t
                                                    ? FL_I18N.L("CHURCH_IS_THRIVING_IN_HIS_NEW", { TITLE: a.title })
                                                    : FL_I18N.L("CHURCH_HAS_STRUGGLED_AND_PARISHIONERS_ARE", { TITLE: a.title }),
                                                );
                                            },
                                          ]),
                                        });
                                      })(),
                                    clergy: () => {
                                      r && (D("rep", 3), (t.morale = o((t.morale ?? 50) + rint(3, 8)))),
                                        n(
                                          FL_I18N.L("CHURCH_CLERGY_MEETING"),
                                          FL_I18N.L("CHURCH_YOU_LISTENED_TO_YOUR_PRIESTS"),
                                          FL_I18N.L("CHURCH_I_MET_WITH_MY_CLERGY"),
                                        );
                                    },
                                    finance: () => {
                                      const e = chance(0.55 + state.stats.Smarts / 300);
                                      r && (t.funds = o((t.funds ?? 50) + (e ? rint(4, 9) : -rint(2, 6)))),
                                        n(
                                          FL_I18N.L("CHURCH_DIOCESE_FINANCES"),
                                          e
                                            ? FL_I18N.L("CHURCH_YOU_FOUND_SAVINGS_IN_THE")
                                            : FL_I18N.L("CHURCH_THE_NUMBERS_DID_NOT_ADD"),
                                          FL_I18N.L("CHURCH_I_REVIEWED_THE_DIOCESE_FINANCES"),
                                        );
                                    },
                                    dispute: () => {
                                      const e = chance(0.5 + t.rep / 250);
                                      r && (D("rep", e ? 4 : -3), D("pub", e ? 2 : -2)),
                                        n(
                                          FL_I18N.L("CHURCH_LOCAL_DISPUTE"),
                                          e
                                            ? FL_I18N.L("CHURCH_YOU_SETTLED_A_BITTER_DISPUTE", { ANY: any([FL_I18N.L("CHURCH_A_CHURCH_CLOSURE"), FL_I18N.L("CHURCH_A_PARISH_SCHOOL"), "a cemetery"]) })
                                            : FL_I18N.L("CHURCH_YOUR_RULING_IN_A_LOCAL"),
                                          FL_I18N.L("CHURCH_I_ADDRESSED_A_LOCAL_DISPUTE"),
                                        );
                                    },
                                    events: () => {
                                      r && (D("pub", 5), (t.funds = o((t.funds ?? 50) - 2))),
                                        n(
                                          FL_I18N.L("CHURCH_RELIGIOUS_EVENT"),
                                          FL_I18N.L("CHURCH_YOU_LED_A_ATTENDED_BY", { ANY: any([FL_I18N.L("CHURCH_CORPUS_CHRISTI_PROCESSION"), FL_I18N.L("CHURCH_MARIAN_PILGRIMAGE"), FL_I18N.L("CHURCH_DIOCESAN_YOUTH_DAY"), FL_I18N.L("CHURCH_EASTER_VIGIL")]) }),
                                          FL_I18N.L("CHURCH_I_ORGANIZED_A_RELIGIOUS_EVENT"),
                                        );
                                    },
                                    recommend: () => {
                                      r && D("infl", 3),
                                        n(
                                          FL_I18N.L("CHURCH_RECOMMENDATION"),
                                          FL_I18N.L("CHURCH_YOU_RECOMMENDED_FATHER_TO_ROME", { ANY: any(LAST) }),
                                          FL_I18N.L("CHURCH_I_RECOMMENDED_A_PRIEST_FOR"),
                                        );
                                    },
                                    conference: () => {
                                      r && (D("infl", 4), D("rep", 2)),
                                        n(
                                          FL_I18N.L("CHURCH_BISHOPS_CONFERENCE"),
                                          FL_I18N.L("CHURCH_YOU_ATTENDED_THE_NATIONAL_BISHOPS", { ANY: any(b) }),
                                          FL_I18N.L("CHURCH_I_ATTENDED_THE_BISHOPS_CONFERENCE"),
                                        );
                                    },
                                  },
                                  archbishop: {
                                    lead: () => {
                                      r && (D("rep", 3), D("infl", 3)),
                                        n(
                                          FL_I18N.L("CHURCH_THE_ARCHDIOCESE"),
                                          FL_I18N.L("CHURCH_YOU_PRESIDED_OVER_THE_ARCHDIOCESE", { ANY: any(["synod", FL_I18N.L("CHURCH_CHRISM_MASS"), FL_I18N.L("CHURCH_YEARLY_ASSEMBLY")]) }),
                                          FL_I18N.L("CHURCH_I_LED_MY_ARCHDIOCESE"),
                                        );
                                    },
                                    intl: () => {
                                      r && (D("infl", 5), D("pub", 2)),
                                        n(
                                          FL_I18N.L("CHURCH_INTERNATIONAL_GATHERING"),
                                          FL_I18N.L("CHURCH_YOU_TRAVELED_TO_FOR_A", { ANY: any(["Rome", "Madrid", "Manila", "Lagos", FL_I18N.L("CHURCH_SA_O_PAULO"), "Kraków"]) }),
                                          FL_I18N.L("CHURCH_I_ATTENDED_AN_INTERNATIONAL_GATHERING"),
                                        );
                                    },
                                    advise: () => {
                                      r && (D("infl", 4), (t.popeRel = o((t.popeRel ?? 50) + 3))),
                                        n(
                                          FL_I18N.L("CHURCH_ADVISING_ROME"),
                                          FL_I18N.L("CHURCH_YOU_SHARED_YOUR_EXPERIENCE_WITH"),
                                          FL_I18N.L("CHURCH_I_ADVISED_VATICAN_OFFICIALS"),
                                        );
                                    },
                                    seniors: () => {
                                      const e = any(S().cardinals.filter((e) => e.alive));
                                      r && (e.rel = o(e.rel + rint(4, 9))),
                                        n(
                                          FL_I18N.L("CHURCH_SENIOR_CARDINALS"),
                                          FL_I18N.L("CHURCH_YOU_HAD_DINNER_WITH_OF", { C: C(e), S: s(e.cc) }),
                                          FL_I18N.L("CHURCH_I_MET", { C: C(e) }),
                                        );
                                    },
                                    ceremony: () => {
                                      r && (D("pub", 5), D("infl", 2)),
                                        n(
                                          FL_I18N.L("CHURCH_MAJOR_CEREMONY"),
                                          FL_I18N.L("CHURCH_YOU_REPRESENTED_THE_CHURCH_AT", { ANY: any([FL_I18N.L("CHURCH_A_NATIONAL_DAY_OF_MOURNING"), FL_I18N.L("CHURCH_THE_CONSECRATION_OF_A_CATHEDRAL"), FL_I18N.L("CHURCH_A_STATE_FUNERAL"), FL_I18N.L("CHURCH_A_CENTENNIAL_CELEBRATION")]) }),
                                          FL_I18N.L("CHURCH_I_REPRESENTED_THE_CHURCH_AT"),
                                        );
                                    },
                                  },
                                  cardinal: {
                                    meeting: () => {
                                      r && (D("infl", 4), (t.popeRel = o((t.popeRel ?? 50) + 2))),
                                        n(
                                          FL_I18N.L("CHURCH_VATICAN_MEETING"),
                                          FL_I18N.L("CHURCH_YOU_ATTENDED_A_MEETING_OF", { ANY: any([FL_I18N.L("CHURCH_DICASTERY_FOR_BISHOPS"), FL_I18N.L("CHURCH_COUNCIL_OF_CARDINALS"), FL_I18N.L("CHURCH_DICASTERY_FOR_EVANGELIZATION"), FL_I18N.L("CHURCH_SECRETARIAT_FOR_THE_ECONOMY")]) }),
                                          FL_I18N.L("CHURCH_I_ATTENDED_A_VATICAN_MEETING"),
                                        );
                                    },
                                    discuss: () => {
                                      const e = any(S().cardinals.filter($)),
                                        a = t.lean && t.lean === e.lean;
                                      r && (e.rel = o(e.rel + (a ? rint(4, 8) : rint(-3, 4)))),
                                        n(
                                          FL_I18N.L("CHURCH_CHURCH_DISCUSSIONS"),
                                          FL_I18N.L("CHURCH_YOU_DEBATED_WITH", { ANY: any(b), C: C(e), VALUE: a ? FL_I18N.L("CHURCH_YOU_FOUND_A_LOT_OF") : FL_I18N.L("CHURCH_YOU_DID_NOT_AGREE_ON") }),
                                          FL_I18N.L("CHURCH_I_TOOK_PART_IN_CHURCH"),
                                        );
                                    },
                                    abroad: () => {
                                      const e = any(Object.keys(g));
                                      r && (D("pub", 3), D("infl", 2)),
                                        n(
                                          FL_I18N.L("SPEND_EVENTS_TRAVEL"),
                                          FL_I18N.L("CHURCH_YOU_VISITED_THE_CHURCH_IN", { S: s(e) }),
                                          FL_I18N.L("CHURCH_I_VISITED", { S: s(e) }),
                                        );
                                    },
                                    isermon: () => {
                                      const e = 0.5 * t.speak + 0.5 * t.theo + rint(-15, 15);
                                      r && D("pub", e > 60 ? 6 : 1),
                                        n(
                                          FL_I18N.L("CHURCH_INTERNATIONAL_SERMON"),
                                          e > 60
                                            ? FL_I18N.L("CHURCH_YOUR_SERMON_WAS_BROADCAST_AROUND")
                                            : FL_I18N.L("CHURCH_YOUR_SERMON_WAS_TRANSLATED_INTO"),
                                          FL_I18N.L("CHURCH_I_DELIVERED_AN_INTERNATIONAL_SERMON"),
                                        );
                                    },
                                    college: () => ee(Q),
                                    advise: () => {
                                      if ("reigning" !== S().pope.status)
                                        return n(FL_I18N.L("CHURCH_ADVISE_THE_POPE"), FL_I18N.L("CHURCH_THERE_IS_NO_POPE_TO"));
                                      r && (t.popeRel = o((t.popeRel ?? 50) + rint(3, 8))),
                                        n(
                                          FL_I18N.L("CHURCH_PAPAL_AUDIENCE"),
                                          FL_I18N.L("CHURCH_LISTENED_CAREFULLY_TO_YOUR_ADVICE", { P: P(), ANY: any(b) }),
                                          FL_I18N.L("CHURCH_I_ADVISED", { P: P() }),
                                        );
                                    },
                                    ceremony: () => {
                                      r &&
                                        (D("pub", 4),
                                        S()
                                          .cardinals.filter($)
                                          .slice(0, 4)
                                          .forEach((e) => (e.rel = o(e.rel + 1)))),
                                        n(
                                          FL_I18N.L("CHURCH_MAJOR_CEREMONY"),
                                          FL_I18N.L("CHURCH_YOU_CONCELEBRATED", { ANY: any([FL_I18N.L("CHURCH_EASTER_MASS_IN_ST_PETER"), FL_I18N.L("CHURCH_THE_CANONIZATION_OF_TWO_NEW"), FL_I18N.L("CHURCH_CHRISTMAS_MASS_AT_THE_VATICAN")]) }),
                                          FL_I18N.L("CHURCH_I_TOOK_PART_IN_A"),
                                        );
                                    },
                                    admin: () => {
                                      r && D("infl", 3),
                                        n(
                                          FL_I18N.L("CHURCH_CHURCH_ADMINISTRATION"),
                                          FL_I18N.L("CHURCH_YOU_ARGUED_FOR_A_SIMPLER"),
                                          FL_I18N.L("CHURCH_I_DISCUSSED_CHURCH_ADMINISTRATION"),
                                        );
                                    },
                                  },
                                  pope: xe(n, r),
                                  emeritus: {
                                    pray: () => {
                                      r && c(3),
                                        n(
                                          FL_I18N.L("CHURCH_PRAYER"),
                                          FL_I18N.L("CHURCH_YOU_SPENT_THE_DAY_IN"),
                                          FL_I18N.L("CHURCH_I_PRAYED"),
                                        );
                                    },
                                    write: () => {
                                      r && (t.legacy = o((t.legacy || 50) + 2)),
                                        n(
                                          FL_I18N.L("CHURCH_WRITING"),
                                          FL_I18N.L("CHURCH_YOU_WORKED_ON_A_BOOK"),
                                          FL_I18N.L("CHURCH_I_WORKED_ON_MY_MEMOIRS"),
                                        );
                                    },
                                    visitors: () => {
                                      r && c(3),
                                        n(
                                          FL_I18N.L("CHURCH_VISITORS"),
                                          FL_I18N.L("CHURCH_CAME_TO_VISIT_YOU", { P: "reigning" === S().pope.status ? P() : FL_I18N.L("CHURCH_AN_OLD_FRIEND") }),
                                          FL_I18N.L("CHURCH_I_RECEIVED_VISITORS"),
                                        );
                                    },
                                  },
                                },
                                m = u[e] && u[e][a];
                              m && m();
                            })(
                              "archbishop" === t.stage && K.bishop.some((e) => e[0] === i)
                                ? "bishop"
                                : t.stage,
                              i,
                            );
          }),
      ),
      screen.classList.add("open");
  }
  function X() {
    const e = L(),
      a = state.job;
    if (!e || !a || (a.coworkers && a.boss)) return;
    const t = (e, a, t) => {
        const o = rint(a, t);
        return { first: uname(e), last: any(LAST), g: e, age: o, look: randomLook(e, o), rel: rint(35, 75) };
      },
      o = (e, a, o, i = "m") => {
        const r = t(i, a, o);
        return {
          ...r,
          role: e,
          title:
            "m" === i && /Father|Priest|Pastor|Vicar|Chancellor|Rector|Monsignor/.test(e)
              ? FL_I18N.L("CHURCH_FATHER", { LAST: r.last })
              : "f" === i && /Sister/.test(e)
                ? FL_I18N.L("CHURCH_SISTER", { FIRST: r.first })
                : void 0,
        };
      },
      i = (e, a) => Array.from({ length: e }, () => any(a)());
    let r = [],
      s = null;
    if (
      ("seminary" === e.stage || "deacon" === e.stage
        ? ((r = [
            o(FL_I18N.L("CHURCH_SPIRITUAL_DIRECTOR"), 62, 84),
            o(FL_I18N.L("CHURCH_PROFESSOR_OF_THEOLOGY"), 58, 80),
            o(FL_I18N.L("CHURCH_RECTOR"), 64, 82),
            ...i(rint(3, 4), [() => ({ ...t("m", 19, 30), role: FL_I18N.L("CHURCH_SEMINARIAN") })]),
            ...i(rint(1, 2), [() => o(FL_I18N.L("LIFE_AND_SISTER"), 60, 85, "f")]),
          ]),
          (s = e.instr ? { ...e.instr, role: FL_I18N.L("CHURCH_SPIRITUAL_DIRECTOR") } : null))
        : "priest" === e.stage
          ? (r = i(rint(5, 7), [
              () => o(FL_I18N.L("CHURCH_ASSOCIATE_PRIEST"), 55, 88),
              () => o(FL_I18N.L("JOBS_DEACON"), 60, 82),
              () => ({ ...t("f", 62, 88), role: FL_I18N.L("CHURCH_PARISH_SECRETARY") }),
              () => ({ ...t("m", 66, 90), role: FL_I18N.L("CHURCH_SACRISTAN") }),
              () => o(FL_I18N.L("LIFE_AND_SISTER"), 64, 90, "f"),
              () => ({ ...t("f", 60, 85), role: FL_I18N.L("CHURCH_ORGANIST") }),
            ]))
          : "bishop" === e.stage || "archbishop" === e.stage
            ? (r = [
                o(FL_I18N.L("CHURCH_VICAR_GENERAL"), 60, 78),
                o(FL_I18N.L("CHURCH_CHANCELLOR"), 58, 76),
                ...("archbishop" === e.stage
                  ? [{ ...o(FL_I18N.L("CHURCH_AUXILIARY_BISHOP"), 55, 75), title: FL_I18N.L("CHURCH_BISHOP_2", { ANY: any(LAST) }) }]
                  : []),
                ...i(rint(3, 4), [
                  () => o(FL_I18N.L("CHURCH_PASTOR"), 55, 85),
                  () => o(FL_I18N.L("LIFE_AND_SISTER"), 62, 88, "f"),
                  () => ({ ...t("f", 58, 80), role: FL_I18N.L("CHURCH_DIOCESE_SECRETARY") }),
                ]),
              ])
            : "cardinal" === e.stage || "pope" === e.stage
              ? ((r = S()
                  .cardinals.filter((e) => e.alive && !e.pope)
                  .sort((e, a) => a.infl - e.infl)
                  .slice(0, 7)
                  .map((e) => Object.assign(e, { g: "m", age: I(e), role: FL_I18N.L("CHURCH_CARDINAL_2"), title: C(e) }))),
                "pope" === e.stage && r.unshift(o(FL_I18N.L("CHURCH_PRIVATE_SECRETARY"), 50, 70)))
              : (r = [o(FL_I18N.L("CHURCH_PRIVATE_SECRETARY"), 50, 70), o(FL_I18N.L("LIFE_AND_SISTER"), 60, 85, "f")]),
      !s &&
        e.sup &&
        "cardinal" !== e.stage &&
        "pope" !== e.stage &&
        (s = { ...e.sup, role: e.sup.title.split(" ")[0] }),
      !s && "cardinal" === e.stage && "reigning" === S().pope.status)
    ) {
      const a = S().pope;
      s = {
        first: a.name,
        last: "",
        g: "m",
        age: A(),
        look: a.look,
        rel: e.popeRel ?? 55,
        role: FL_I18N.L("JOBS_AND_POPE"),
        title: P(),
      };
    }
    s ||
      (s = {
        ...o("pope" === e.stage ? FL_I18N.L("CHURCH_SECRETARY_OF_STATE") : FL_I18N.L("CHURCH_SUPERIOR"), 60, 78),
        title: "pope" === e.stage ? FL_I18N.L("CHURCH_CARDINAL_4", { ANY: any(LAST) }) : void 0,
      }),
      (a.coworkers = r),
      (a.boss = s);
  }
  function Z(e) {
    const a = L(),
      t = a && a.stage ? T.indexOf("emeritus" === a.stage ? "pope" : a.stage) : -1;
    (sTitle.textContent = FL_I18N.L("CHURCH_SEMINARY")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = e || Q);
    (sList.innerHTML = [
      ["seminary", FL_I18N.L("CHURCH_SEMINARIAN"), FL_I18N.L("CHURCH_STUDY_AND_PREPARE_FOR_PRIESTHOOD")],
      ["deacon", FL_I18N.L("CHURCH_TRANSITIONAL_DEACON"), FL_I18N.L("CHURCH_ONE_STEP_FROM_ORDINATION")],
      ["priest", FL_I18N.L("JOBS_PRIEST"), FL_I18N.L("CHURCH_SERVE_YOUR_COMMUNITY")],
      ["bishop", FL_I18N.L("CHURCH_BISHOP"), FL_I18N.L("CHURCH_LEAD_A_DIOCESE")],
      ["archbishop", FL_I18N.L("CHURCH_ARCHBISHOP"), FL_I18N.L("CHURCH_OVERSEE_MULTIPLE_DIOCESES")],
      ["cardinal", FL_I18N.L("CHURCH_CARDINAL_2"), FL_I18N.L("CHURCH_MEMBER_OF_THE_COLLEGE_OF")],
      ["pope", FL_I18N.L("JOBS_AND_POPE"), FL_I18N.L("CHURCH_LEADER_OF_THE_CATHOLIC_CHURCH")],
    ]
      .map(([e, o, i], r) => {
        const s = r < t && !("archbishop" === e && !a.arch),
          n = r === t,
          c = "archbishop" === e && t > 4 && !a.arch;
        return (
          `<div class="row"><img src="${d(Y[e][1])}" style="width:52px;height:52px;object-fit:contain"><div class="t"><b>${o}${n ? ` <em>${FL_I18N.L("CHURCH_YOU")}</em>` : ""}</b><span>${c ? FL_I18N.L("CHURCH_SKIPPED_OPTIONAL") : i}</span></div>` +
          (s ? '<b style="color:#2fa03b;font-size:22px;margin-right:6px">✓</b>' : "") +
          "</div>"
        );
      })
      .join(
        '<div style="text-align:center;color:#1d3a6e;font-size:22px;line-height:18px;padding:3px 0;background:#fff">↓</div>',
      )),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function ee(e) {
    const a = S();
    (sTitle.textContent = FL_I18N.L("CHURCH_COLLEGE_OF_CARDINALS_2")), (sBack.innerHTML = BACK_ICON), (sBack.onclick = e || Q);
    const t = a.cardinals.filter((e) => e.alive).sort((e, a) => I(e) - I(a)),
      o = t.filter($),
      i = t.filter((e) => !$(e)),
      n = (e) =>
        `<div class="row" data-cd="${e.id}"><i class="face" data-cf="${e.id}"></i><div class="t"><b>${e.first} ${e.last} <em>(${r(e.cc)}${s(e.cc)}, ${I(e)})</em></b>${sBar(FL_I18N.L("WAR_AND_RELATIONSHIP"), e.rel)}</div>${DOTS}</div>`;
    (sList.innerHTML =
      `<div class="sec">${FL_I18N.L("CHURCH_ELECTORS", { LENGTH: o.length })}</div>` +
      o.map(n).join("") +
      (i.length ? `<div class="sec">${FL_I18N.L("CHURCH_OVER_80", { LENGTH: i.length })}</div>` + i.map(n).join("") : "")),
      sList.querySelectorAll("i.face").forEach((e) => {
        const t = a.cardinals.find((a) => a.id === +e.dataset.cf);
        e.replaceWith(npcFace(t.look, "m", I(t), t.rel < 30 ? "angry" : "happy", "face"));
      }),
      sList.querySelectorAll("[data-cd]").forEach(
        (t) =>
          (t.onclick = () =>
            ae(
              a.cardinals.find((e) => e.id === +t.dataset.cd),
              e,
            )),
      ),
      (sList.scrollTop = 0);
  }
  function ae(e, a) {
    const t = L(),
      i =
        t &&
        ["cardinal", "pope", "archbishop", "bishop"].includes(t.stage) &&
        !(S().conclave && S().conclave.active && "summons" !== S().conclave.phase);
    jCard({
      tag: FL_I18N.L("CHURCH_CARDINAL_2"),
      person: { name: C(e), look: e.look, g: "m", age: I(e) },
      iconSrc: d("rank-cardinal"),
      title: C(e),
      close: !0,
      rows: [
        [FL_I18N.L("RELATIONSHIPS_AND_COUNTRY"), `${r(e.cc)}${s(e.cc)}`],
        [FL_I18N.L("GAME_HTML_AGE"), `${I(e)}${$(e) ? "" : " (non-elector)"}`],
        [FL_I18N.L("CHURCH_CREATED"), e.created],
        [FL_I18N.L("MONEY_AND_OUTLOOK"), v[e.lean]],
        [FL_I18N.L("CHURCH_PRIORITY"), capFirst(e.prio)],
      ],
      bars: [
        [FL_I18N.L("CRIME_AND_REPUTATION"), e.rep],
        [FL_I18N.L("CHURCH_INFLUENCE"), e.infl],
        [FL_I18N.L("CHURCH_DIPLOMACY"), e.diplo],
        [FL_I18N.L("WAR_AND_RELATIONSHIP"), e.rel],
      ],
      choices: i
        ? [
            [
              FL_I18N.L("CHURCH_HAVE_A_CONVERSATION"),
              () => {
                j("talk" + e.id) && (e.rel = o(e.rel + rint(4, 9))),
                  say(FL_I18N.L("CHURCH_I_HAD_A_LONG_CONVERSATION", { C: C(e) })),
                  notice(FL_I18N.L("WAR_AND_CONVERSATION"), FL_I18N.L("CHURCH_YOU_AND_TALKED_ABOUT", { C: C(e), PRIO: e.prio }), () => ee(a), !0);
              },
            ],
            [
              FL_I18N.L("CHURCH_DISCUSS_THE_FUTURE_OF_THE"),
              () => {
                const i = t.lean
                  ? t.lean === e.lean
                    ? 8
                    : "mod" === t.lean || "mod" === e.lean
                      ? 2
                      : -6
                  : 2;
                (e.rel = o(e.rel + i + rint(-2, 3))),
                  say(FL_I18N.L("CHURCH_I_DISCUSSED_THE_FUTURE_OF", { C: C(e) })),
                  notice(
                    i > 0 ? FL_I18N.L("CHURCH_COMMON_GROUND") : FL_I18N.L("CHURCH_DIFFERENT_VIEWS"),
                    i > 0
                      ? FL_I18N.L("CHURCH_FOUND_A_LOT_TO_AGREE", { C: C(e) })
                      : FL_I18N.L("CHURCH_POLITELY_MADE_IT_CLEAR_HE", { C: C(e) }),
                    () => ee(a),
                    !0,
                  );
              },
            ],
          ]
        : [],
    });
  }
  setTimeout(_, 1500);
  const te = () => {
    const e = S().cardinals.filter($);
    return e.length ? Math.round(e.reduce((e, a) => e + a.rel, 0) / e.length) : 50;
  };
  function oe() {
    const e = L();
    screen.classList.remove("open");
    const t = state.job.t;
    e.history.push(FL_I18N.L("CHURCH_LEFT_THE_CHURCH_S_MINISTRY", { T: t, A: a() })),
      (e.stage = "left"),
      (state.job = null),
      renderAvatar(),
      say(
        e.since === e.entered && "Seminarian" === t
          ? FL_I18N.L("CHURCH_I_LEFT_THE_SEMINARY")
          : FL_I18N.L("CHURCH_I_LEFT_THE_PRIESTHOOD_AFTER", { T: t }),
      ),
      l(
        "Seminarian" === t ? FL_I18N.L("CHURCH_LEFT_THE_SEMINARY") : FL_I18N.L("CHURCH_LAICIZED"),
        "Seminarian" === t
          ? FL_I18N.L("CHURCH_YOU_LEFT_THE_SEMINARY_AND")
          : FL_I18N.L("CHURCH_YOU_WERE_RELEASED_FROM_YOUR"),
      );
  }
  function ie() {
    const e = L();
    iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), FL_I18N.L("CHURCH_SUBMIT_YOUR_RESIGNATION_TO_THE"), () => {
      screen.classList.remove("open"), (e.retiredOffice = !0);
      const t =
        "cardinal" === e.stage
          ? FL_I18N.L("CHURCH_CARDINAL_3", { SURNAME: SURNAME })
          : FL_I18N.L("CHURCH_EMERITUS_OF", { Y: Y[e.stage][0], ARCH: "archbishop" === e.stage ? e.arch : e.diocese });
      (state.job.t = t),
        (state.job.pay = Math.round(localPrice(0.6 * Y[e.stage][2]) * (typeof window.inflFx === "function" ? window.inflFx() : 1))),
        e.history.push(FL_I18N.L("CHURCH_RETIRED_FROM_ACTIVE_OFFICE", { A: a() })),
        say(FL_I18N.L("CHURCH_I_RETIRED_FROM_ACTIVE_OFFICE")),
        l(FL_I18N.L("FAMILY_EVENTS_RETIRED"), FL_I18N.L("CHURCH_ACCEPTED_YOUR_RESIGNATION_YOU_ARE", { P: P(), T: t }));
    });
  }
  window.PAPAL = {
    ON: e,
    yr: a,
    vat: S,
    CH: L,
    active: H,
    up: D,
    first: j,
    setJob: B,
    score: O,
    seminaryCard: G,
    openClergy: Q,
    openCollege: ee,
    cardinalCard: ae,
    makeCardinal: k,
    styled: f,
    R: t,
    pic: i,
    flag: r,
    ctry: s,
    cAge: I,
    cName: C,
    isElector: $,
    ICO: d,
    res: l,
    hash: n,
    gauss: c,
    npcPriest: x,
    cities: M,
    SAINTS: R,
    PRIOS: b,
    LEAN_WORD: v,
    NAME_BY_LEAN: m,
    PAPAL_NAMES: u,
    HIST: h,
    CARD_W: g,
    STAGES: T,
    STAGE_INFO: Y,
    avgCardRel: te,
    popeAge: A,
    popeTitle: P,
  };
  const re = () => L(),
    se = (e) => {
      say(e), (L().history ||= []).push(`${capFirst(e.replace(/^I /, "").replace(/\.$/, ""))} (${a()})`);
    };
  function ne() {
    const e = re();
    jCard({
      tag: FL_I18N.L("JOBS_SEMINARY"),
      iconSrc: d("b-grad-cap"),
      title: FL_I18N.L("CHURCH_SEMINARY_GRADUATION"),
      green: !0,
      lead: FL_I18N.L("CHURCH_AFTER_YEARS_OF_RELIGIOUS_STUDY"),
      bars: [
        [FL_I18N.L("AVATAR_AND_THEOLOGY"), e.theo],
        [FL_I18N.L("MENUS_AND_DISCIPLINE"), e.disc],
        [FL_I18N.L("CHURCH_COMMITMENT"), e.comm],
      ],
      choices: [
        [
          FL_I18N.L("CHURCH_CONTINUE_TOWARD_ORDINATION"),
          () => {
            if (((e.semDone = !0), state.age < 23))
              return (
                se(FL_I18N.L("CHURCH_I_COMPLETED_MY_SEMINARY_TRAINING", { SEMINARY: e.seminary })),
                l(
                  FL_I18N.L("CHURCH_NOT_YET"),
                  FL_I18N.L("CHURCH_YOU_FINISHED_SEMINARY_BUT_TRANSITIONAL"),
                )
              );
            le();
          },
        ],
        [
          FL_I18N.L("CHURCH_REQUEST_ADDITIONAL_TRAINING"),
          () => {
            (e.prog = 80),
              D("theo", rint(3, 6)),
              say(FL_I18N.L("CHURCH_I_ASKED_FOR_ANOTHER_YEAR")),
              l(FL_I18N.L("CHURCH_MORE_TRAINING"), FL_I18N.L("CHURCH_THE_RECTOR_AGREED_TO_GIVE"));
          },
        ],
        [FL_I18N.L("CHURCH_LEAVE_RELIGIOUS_SERVICE"), () => oe()],
      ],
    });
  }
  function ce(e) {
    const a = re(),
      t = a.seminary;
    (a.phase = "theology"),
      (a.phaseYears = 0),
      (a.prog = 0),
      (a.seminary = FL_I18N.L("CHURCH_MAJOR_SEMINARY_2", { DIOCESE: a.diocese })),
      (a.warnings = 0),
      "college" === e &&
        (degrees().push({ prog: "uni", major: FL_I18N.L("AVATAR_AND_PHILOSOPHY") }),
        state.degree || (state.degree = FL_I18N.L("AVATAR_AND_PHILOSOPHY")),
        (state.stats.Smarts = o(state.stats.Smarts + rint(2, 5)))),
      B("seminary"),
      (state.stats.Happiness = o(state.stats.Happiness + 5)),
      se(
        "college" === e
          ? FL_I18N.L("CHURCH_I_GRADUATED_FROM_WITH_A", { T: t })
          : FL_I18N.L("CHURCH_I_COMPLETED_PRE_THEOLOGY_AT", { T: t }),
      ),
      J(
        "college" === e ? FL_I18N.L("CHURCH_COLLEGE_SEMINARY_GRADUATION") : FL_I18N.L("CHURCH_PRE_THEOLOGY_COMPLETE"),
        "church/pic-palace.png",
        "college" === e
          ? `${FL_I18N.L("CHURCH_AFTER_FOUR_YEARS_OF_PHILOSOPHY", { T: t })}<br><br>${FL_I18N.L("CHURCH_THIS_FALL_YOU_MOVE_TO", { SEMINARY: a.seminary })}`
          : `${FL_I18N.L("CHURCH_YOU_FINISHED_TWO_YEARS_OF", { T: t })}<br><br>${FL_I18N.L("CHURCH_NOW_THE_REAL_STUDY_BEGINS", { SEMINARY: a.seminary })}`,
      );
  }
  function le() {
    const e = re();
    (e.sup ||= x(FL_I18N.L("CHURCH_BISHOP"), 55, 74)),
      (e.sup.metAt = state.age),
      B("deacon"),
      se(FL_I18N.L("CHURCH_I_WAS_ORDAINED_A_TRANSITIONAL", { DIOCESE: e.diocese })),
      U({
        title: FL_I18N.L("CHURCH_ORDAINED_A_DEACON"),
        img: d("rank-seminarian"),
        lead: FL_I18N.L("CHURCH_ORDAINED_YOU_A_TRANSITIONAL_DEACON", { TITLE: e.sup.title }),
        bars: [
          [FL_I18N.L("AVATAR_AND_THEOLOGY"), e.theo],
          [FL_I18N.L("CHURCH_FAITH"), e.comm],
          [FL_I18N.L("LIFE_EVENTS_HAPPINESS"), state.stats.Happiness],
        ],
        choices: [
          [
            FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"),
            () =>
              J(
                FL_I18N.L("CHURCH_ORDAINED_A_DEACON_2"),
                "church/pic-palace.png",
                `${FL_I18N.L("CHURCH_IN_THE_SEMINARY_CHAPEL_LAID", { TITLE: e.sup.title })}<br><br>${FL_I18N.L("CHURCH_ONE_MORE_STEP_AND_YOU")}`,
              ),
            1,
          ],
        ],
      });
  }
  function de() {
    const e = re();
    U({
      title: FL_I18N.L("CHURCH_PRIESTHOOD_ORDINATION"),
      img: d("rank-priest"),
      lead: `${FL_I18N.L("CHURCH_YOU_HAVE_COMPLETED_YOUR_STUDIES")}<br><br>${FL_I18N.L("CHURCH_ASKS_IF_YOU_ARE_PREPARED", { TITLE: e.sup.title })}`,
      bars: [
        [FL_I18N.L("SETUP_AND_RESPECT"), e.rep],
        [FL_I18N.L("CHURCH_FAITH"), e.comm],
        [FL_I18N.L("LIFE_EVENTS_HAPPINESS"), state.stats.Happiness],
      ],
      choices: [
        [
          FL_I18N.L("CHURCH_YES_I_AM_READY"),
          () => {
            (e.ordained = a()),
              (e.priestYears = 0),
              (e.parish = `${any(R)}, ${any(M())}`),
              (e.pastor = !1),
              B("priest"),
              se(FL_I18N.L("CHURCH_I_WAS_ORDAINED_A_CATHOLIC", { TITLE: e.sup.title })),
              (state.stats.Happiness = o(state.stats.Happiness + 10)),
              J(
                FL_I18N.L("CHURCH_YOUR_FIRST_MASS"),
                "church/pic-st-peters.png",
                `${FL_I18N.L("CHURCH_YOU_ARE_NOW_FATHER_A", { SURNAME: SURNAME })}<br><br>${FL_I18N.L("CHURCH_THE_DAY_AFTER_YOUR_ORDINATION", { PARISH: e.parish, DIOCESE: e.diocese })}`,
              );
          },
        ],
        [
          FL_I18N.L("CHURCH_I_NEED_MORE_TIME"),
          () => {
            (e.ordDelay = state.age),
              say(FL_I18N.L("CHURCH_I_ASKED_FOR_MORE_TIME")),
              l(
                FL_I18N.L("CHURCH_MORE_TIME"),
                FL_I18N.L("CHURCH_AGREED_TO_WAIT_YOU_CAN", { TITLE: e.sup.title }),
              );
          },
        ],
      ],
    });
  }
  function he() {
    const e = re(),
      a = any(
        M()
          .filter((a) => a !== e.diocese)
          .concat([e.diocese]),
      ),
      t = S().pope;
    jCard({
      tag: FL_I18N.L("CHURCH_HOLY_SEE"),
      iconSrc: d("b-envelope"),
      title: FL_I18N.L("CHURCH_A_LETTER_FROM_ROME"),
      lead: FL_I18N.L("CHURCH_YOU_HAVE_RECEIVED_AN_OFFICIAL", { VALUE: "reigning" !== t.status || t.isPlayer ? FL_I18N.L("CHURCH_THE_HOLY_SEE_2") : FL_I18N.L("CHURCH_THE_HOLY_FATHER", { P: P() }), A: a }),
      choices: [
        [
          FL_I18N.L("CHURCH_ACCEPT_THE_APPOINTMENT"),
          () => {
            (e.diocese = a),
              (e.bishopYears = 0),
              (e.funds = rint(35, 65)),
              (e.morale = rint(40, 70)),
              (e.infl = Math.max(e.infl ?? 0, 40));
            e.sup;
            (e.sup = x(FL_I18N.L("CHURCH_ARCHBISHOP"), 58, 74)),
              (e.sup.metAt = state.age),
              B("bishop"),
              se(FL_I18N.L("CHURCH_I_WAS_ORDAINED_BISHOP_OF", { A: a })),
              (state.stats.Happiness = o(state.stats.Happiness + 8)),
              U({
                title: FL_I18N.L("CHURCH_ORDAINED_A_BISHOP"),
                img: d("rank-bishop"),
                lead: FL_I18N.L("CHURCH_YOU_WERE_ORDAINED_A_BISHOP", { A: a }),
                bars: [
                  [FL_I18N.L("SETUP_AND_RESPECT"), e.rep],
                  [FL_I18N.L("CHURCH_INFLUENCE"), e.infl],
                  [FL_I18N.L("LIFE_EVENTS_HAPPINESS"), state.stats.Happiness],
                ],
                choices: [
                  [
                    FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"),
                    () =>
                      J(
                        FL_I18N.L("CHURCH_INSTALLED_AS_BISHOP"),
                        "church/pic-sistine.png",
                        `${FL_I18N.L("CHURCH_IN_A_PACKED_CATHEDRAL_YOU")}<br><br>${FL_I18N.L("CHURCH_THE_PEOPLE_OF_APPLAUDED_AS", { A: a })}`,
                      ),
                    1,
                  ],
                ],
              });
          },
        ],
        [
          FL_I18N.L("CHURCH_REQUEST_TIME_FOR_REFLECTION"),
          () => {
            (e.bishopOffer = state.age),
              say(FL_I18N.L("CHURCH_I_ASKED_FOR_TIME_TO")),
              l(
                FL_I18N.L("CHURCH_TIME_TO_REFLECT"),
                FL_I18N.L("CHURCH_THE_NUNCIO_AGREED_TO_GIVE"),
              );
          },
        ],
        [
          FL_I18N.L("CHURCH_DECLINE_THE_APPOINTMENT"),
          () => {
            (e.declinedBishop = (e.declinedBishop || 0) + 1),
              say(FL_I18N.L("CHURCH_I_DECLINED_APPOINTMENT_AS_A")),
              l(FL_I18N.L("CHURCH_DECLINED"), FL_I18N.L("CHURCH_YOU_DECLINED_THE_APPOINTMENT_AND"));
          },
        ],
      ],
    });
  }
  function pe(e) {
    const a = re(),
      t =
        a.archOffer ||
        (a.archOffer = COUNTRIES[state.country][1] !== a.diocese ? COUNTRIES[state.country][1] : any(M()));
    jCard({
      tag: FL_I18N.L("CHURCH_HOLY_SEE"),
      iconSrc: d("rank-archbishop"),
      title: FL_I18N.L("CHURCH_ARCHBISHOP_APPOINTMENT"),
      lead: FL_I18N.L("CHURCH_THE_VATICAN_HAS_ANNOUNCED_THAT", { T: t }),
      rows: e
        ? [
            [FL_I18N.L("CHURCH_ARCHDIOCESE"), t],
            [FL_I18N.L("CHURCH_RESPONSIBILITIES"), FL_I18N.L("CHURCH_METROPOLITAN_OF_THE_PROVINCE_OVERSEES")],
            [FL_I18N.L("CHURCH_CATHOLICS"), FL_I18N.L("CHURCH_ABOUT_MILLION", { VALUE: rint(8, 40) / 10 })],
          ]
        : [],
      choices: [
        [
          FL_I18N.L("MILEV_RANGERS_ACCEPT"),
          () => {
            (a.arch = t),
              (a.archOffer = null),
              D("infl", 8),
              B("archbishop"),
              se(FL_I18N.L("CHURCH_I_WAS_INSTALLED_AS_ARCHBISHOP", { T: t })),
              U({
                title: FL_I18N.L("CHURCH_ARCHBISHOP_2"),
                img: d("rank-archbishop"),
                lead: FL_I18N.L("CHURCH_YOU_WERE_INSTALLED_AS_ARCHBISHOP", { T: t }),
                bars: [
                  [FL_I18N.L("SETUP_AND_RESPECT"), a.rep],
                  [FL_I18N.L("CHURCH_INFLUENCE"), a.infl],
                  [FL_I18N.L("LIFE_EVENTS_HAPPINESS"), state.stats.Happiness],
                ],
                choices: [
                  [
                    FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"),
                    () =>
                      J(
                        FL_I18N.L("CHURCH_THE_PALLIUM"),
                        "church/pic-st-peters.png",
                        `${FL_I18N.L("CHURCH_IN_ST_PETER_S_BASILICA")}<br><br>${FL_I18N.L("CHURCH_BACK_HOME_THE_ARCHDIOCESE_OF", { T: t })}`,
                      ),
                    1,
                  ],
                ],
              });
          },
        ],
        [
          FL_I18N.L("MILEV_GREENBERETS_DECLINE"),
          () => {
            (a.archOffer = null),
              (a.declinedArch = !0),
              say(FL_I18N.L("CHURCH_I_DECLINED_APPOINTMENT_AS_AN")),
              l(FL_I18N.L("CHURCH_DECLINED"), FL_I18N.L("CHURCH_YOU_CHOSE_TO_REMAIN_BISHOP"));
          },
        ],
        ...(e ? [] : [[FL_I18N.L("CHURCH_REQUEST_MORE_INFORMATION"), () => setTimeout(() => pe(!0), 60)]]),
      ],
    });
  }
  function ue() {
    const e = re(),
      a = S().pope;
    U({
      title: FL_I18N.L("CHURCH_ELEVATED_TO_CARDINAL"),
      img: d("ico-cardinal-hat"),
      lead: FL_I18N.L("CHURCH_POPE_HAS_ANNOUNCED_THAT_YOU", { NAME: a.name }),
      bars: [
        [FL_I18N.L("SETUP_AND_RESPECT"), e.rep],
        [FL_I18N.L("CHURCH_INFLUENCE"), e.infl ?? 50],
        [FL_I18N.L("CHURCH_FAITH"), e.comm],
        [FL_I18N.L("LIFE_EVENTS_HAPPINESS"), state.stats.Happiness],
      ],
      choices: [
        [FL_I18N.L("FAMILY_EVENTS_ACCEPT_WITH_GRATITUDE"), () => me()],
        [
          FL_I18N.L("CHURCH_REQUEST_A_PRIVATE_AUDIENCE"),
          () => {
            (e.popeRel = o((e.popeRel ?? 50) + 6)),
              say(FL_I18N.L("CHURCH_I_HAD_A_PRIVATE_AUDIENCE", { P: P() })),
              notice(
                FL_I18N.L("CHURCH_PRIVATE_AUDIENCE"),
                FL_I18N.L("CHURCH_SPOKE_WITH_YOU_WARMLY_ABOUT", { P: P() }),
                () => setTimeout(ue, 60),
                !0,
              );
          },
        ],
        [
          FL_I18N.L("MILEV_GREENBERETS_DECLINE"),
          () => {
            (e.declinedRed = !0),
              say(FL_I18N.L("CHURCH_I_DECLINED_TO_BE_MADE")),
              l(
                FL_I18N.L("CHURCH_DECLINED"),
                FL_I18N.L("CHURCH_YOU_ASKED_THE_POPE_TO"),
              );
          },
        ],
      ],
    });
  }
  function me() {
    const e = re();
    (e.created = a()),
      (e.cardYears = 0),
      (e.prevOffice = e.stage),
      D("infl", 12),
      B("cardinal"),
      se(FL_I18N.L("CHURCH_I_WAS_CREATED_A_CARDINAL", { P: P() })),
      (state.stats.Happiness = o(state.stats.Happiness + 10)),
      U({
        title: FL_I18N.L("CHURCH_PROMOTED_TO_CARDINAL"),
        img: d("rank-cardinal"),
        lead: `${FL_I18N.L("CHURCH_THE_POPE_HAS_APPOINTED_YOU")}<br><br>${FL_I18N.L("CHURCH_YOU_ARE_NOW_A_MEMBER")}`,
        bars: [
          [FL_I18N.L("SETUP_AND_RESPECT"), e.rep],
          [FL_I18N.L("CHURCH_INFLUENCE"), e.infl],
          [FL_I18N.L("CHURCH_FAITH"), e.comm],
          [FL_I18N.L("LIFE_EVENTS_HAPPINESS"), state.stats.Happiness],
        ],
        choices: [
          [
            FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"),
            () =>
              J(
                FL_I18N.L("CHURCH_ARRIVAL_IN_ROME"),
                "church/pic-gate.png",
                `${FL_I18N.L("CHURCH_YOU_ARRIVED_IN_VATICAN_CITY", { P: "reigning" === S().pope.status ? P() : FL_I18N.L("FAMILY_TREE_THE_POPE") })}<br><br>${FL_I18N.L("CHURCH_YOU_ARE_NOW_A_MEMBER_2")}`,
                W,
              ),
            1,
          ],
        ],
      });
  }
  const fe = (e) => {
    const a = L();
    return a.did && Object.keys(a.did).some((t) => t.startsWith(e) && a.did[t] === state.age - 1);
  };
  function ye() {
    const e = L();
    if (!H()) return null;
    e.stress = o((e.stress || 20) - 8);
    const a = e.stage;
    if (e.leave && e.leave > state.age - 1) return null;
    if ("seminary" === a) {
      e.semYears++;
      const a = e.phase || "old",
        t = "old" === a ? 6 : V[a][0];
      if (
        ((e.phaseYears = (e.phaseYears || 0) + 1),
        (e.prog = o(e.prog + (6 * (9 + e.theo / 14 + e.comm / 30 + (fe("seminary") ? 4 : -3))) / t)),
        fe("seminarymass") ? D("disc", 2) : D("disc", -3),
        e.semDone && state.age >= 23)
      )
        return le;
      const i =
        "old" === a
          ? e.semYears >= 2 && e.prog < 11 * e.semYears
          : e.phaseYears >= 2 && e.prog < (60 * e.phaseYears) / t;
      return i || e.disc < 25
        ? (e.warnings++,
          e.warnings >= 3
            ? () => {
                (e.stage = "dismissed"),
                  (e.dismissed = !0),
                  (state.job = null),
                  renderAvatar(),
                  se(FL_I18N.L("CHURCH_I_WAS_DISMISSED_FROM", { SEMINARY: e.seminary })),
                  l(
                    FL_I18N.L("CHURCH_DISMISSED"),
                    FL_I18N.L("CHURCH_AFTER_REPEATED_WARNINGS_ABOUT_YOUR", { VALUE: i ? "studies" : "discipline", SEMINARY: e.seminary }),
                  );
              }
            : () => {
                say(FL_I18N.L("CHURCH_I_RECEIVED_A_FORMAL_WARNING", { SEMINARY: e.seminary })),
                  l(
                    FL_I18N.L("CHURCH_A_WARNING"),
                    FL_I18N.L("CHURCH_THE_RECTOR_WARNED_YOU_THAT", { VALUE: i ? FL_I18N.L("CHURCH_ACADEMIC_PROGRESS_IS_TOO_SLOW") : FL_I18N.L("CHURCH_DISCIPLINE_IS_NOT_ACCEPTABLE"), VALUE_2: 2 === e.warnings ? FL_I18N.L("CHURCH_THIS_IS_YOUR_FINAL_WARNING") : "" }),
                  );
              })
        : "old" === a
          ? e.prog >= 100 && e.semYears >= 5 && !e.semDone
            ? ne
            : null
          : e.phaseYears >= t && e.prog >= 85 && !e.semDone
            ? ((e.prog = 100), "theology" === a ? ne : () => ce(a))
            : null;
    }
    if ("deacon" === a)
      return state.age >= 25 && state.age - e.since >= 1 && e.ordDelay !== state.age - 1 ? de : null;
    if ("priest" === a) {
      if (
        (e.priestYears++,
        D("rep", fe("priest") ? rint(0, 2) : -rint(3, 5)),
        e.sup && (e.sup.rel = o(e.sup.rel + rint(-3, 2))),
        !e.pastor && e.priestYears >= 2 && e.rep >= 50 && chance(0.45))
      )
        return () => {
          (e.pastor = !0),
            (e.parish = `${any(R)}, ${any(M())}`),
            B("priest"),
            se(FL_I18N.L("CHURCH_I_WAS_NAMED_PASTOR_OF", { PARISH: e.parish })),
            l(
              FL_I18N.L("CHURCH_PARISH_PRIEST"),
              FL_I18N.L("CHURCH_HAS_NAMED_YOU_PASTOR_OF", { TITLE: e.sup.title, PARISH: e.parish }),
            );
        };
      if (state.age >= 35 && e.priestYears >= 5 && e.theo >= 50 && e.rep >= 62 && !e.scandals) {
        const a = Math.max(0.01, 0.015 + (O() - 65) / 350 - 0.04 * (e.declinedBishop || 0));
        if ((e.bishopOffer === state.age - 1 && chance(0.7)) || chance(a)) return he;
        if (chance(0.3))
          return () => {
            const e = FL_I18N.L("CHURCH_FATHER_2", { ANY: any(LAST) });
            say(FL_I18N.L("CHURCH_WAS_NAMED_A_BISHOP_INSTEAD", { E: e })),
              l(
                FL_I18N.L("CHURCH_PASSED_OVER"),
                FL_I18N.L("CHURCH_A_PRIEST_FROM_ANOTHER_PARISH", { E: e, ANY: any(M()) }),
              );
          };
      }
      return null;
    }
    return "bishop" === a || "archbishop" === a
      ? (e.bishopYears++,
        D("rep", fe("bishop") || fe("archbishop") ? rint(0, 2) : -rint(2, 4)),
        (e.funds = o((e.funds ?? 50) + rint(-4, 3))),
        (e.morale = o((e.morale ?? 50) + rint(-3, 2))),
        "bishop" === a &&
        !e.declinedArch &&
        state.age >= 40 &&
        e.bishopYears >= 4 &&
        e.rep >= 70 &&
        chance(Math.max(0.01, 0.03 + (O() - 65) / 400))
          ? () => pe(!1)
          : null)
      : "cardinal" === a
        ? (e.cardYears++, D("infl", fe("cardinal") ? 1 : -2), null)
        : "pope" === a
          ? ((function () {
              const e = L(),
                a = S();
              ["unity", "glob", "diplo", "approval"].forEach((a) => {
                e[a] = o(e[a] + rint(-4, 2));
              }),
                (e.legacy = o(e.legacy + (e.unity + e.approval + e.glob + e.diplo - 220) / 40)),
                (a.pope.health = state.stats.Health),
                a.cardinals.filter($).length < 22 && (e.unity = o(e.unity - 2));
            })(),
            null)
          : null;
  }
  function ge() {
    const e = S(),
      t = e.pope;
    if (e.conclave && e.conclave.active) return null;
    if (
      (e.cardinals.forEach((e) => {
        if (!e.alive || e.pope) return;
        const t = I(e);
        chance(t < 70 ? 0.008 : t < 80 ? 0.025 : t < 90 ? 0.07 : 0.18) &&
          ((e.alive = !1),
          (e.died = a()),
          H() &&
            ["cardinal", "pope", "archbishop"].includes(L().stage) &&
            say(FL_I18N.L("CHURCH_OF_DIED_AT", { C: C(e), S: s(e.cc), T: t })));
      }),
      "reigning" !== t.status)
    )
      return null;
    if (t.isPlayer) return null;
    const i = A();
    if (
      ((t.health = o(t.health - (i > 85 ? rint(3, 9) : i > 75 ? rint(1, 6) : rint(-2, 4)))),
      a() >= e.nextConsistory)
    ) {
      e.nextConsistory = a() + rint(2, 4);
      const t = rint(4, 10);
      for (let a = 0; a < t; a++) e.cardinals.push(k(e, 58, 76));
      const o = L();
      if (
        H() &&
        ["bishop", "archbishop"].includes(o.stage) &&
        !o.declinedRed &&
        o.bishopYears >= 5 &&
        o.rep >= 75 &&
        chance(
          Math.max(
            0,
            Math.min(0.6, "archbishop" === o.stage ? 0.2 + (O() - 70) / 150 : 0.05 + (O() - 70) / 250),
          ),
        )
      )
        return ue;
    }
    if (t.hist && t.histEnd && a() >= t.histEnd)
      return () => ke(t.histHow, h[h.findIndex((e) => e[5] === t.elected && e[1] === t.num) + 1]);
    const r = (i < 70 ? 0.006 : 0.006 + 7e-4 * Math.pow(i - 70, 2)) * (t.health < 30 ? 1.7 : 1);
    if (!t.hist || !t.histEnd) {
      if (chance(Math.min(0.6, r))) return () => ke("died");
      if (i >= 80 && t.health < 40 && chance(0.06)) return () => ke("resigned");
    }
    return null;
  }
  const be = () => H() && "cardinal" === L().stage && state.age < 80,
    ve = (e) =>
      (0.5 * e.rep + 0.3 * e.infl + 0.2 * e.diplo) / 4 +
      (I(e) >= 62 && I(e) <= 75 ? 1.5 : I(e) <= 78 ? -1 : -3),
    we = () => {
      const e = L();
      return (
        (0.45 * e.rep + 0.2 * e.pub + 0.2 * te() + 0.15 * (e.infl ?? 50)) / 4 +
        Math.min(4, 0.5 * e.cardYears) -
        (state.age < 58 ? 3 : 0) -
        3 * (e.scandals || 0) +
        (e.suit || 0)
      );
    };
  function ke(e, t) {
    const o = S(),
      i = o.pope,
      r = { name: i.name, age: A(), years: a() - i.elected, cc: i.cc, how: e };
    for (
      i.status = "died" === e ? "deceased" : "resigned",
        i.ended = a(),
        o.past.push({
          name: i.name,
          birthName: i.birthName,
          cc: i.cc,
          from: i.elected,
          to: a(),
          how: e,
          player: !!i.isPlayer,
        });
      o.cardinals.filter((e) => $(e) && !e.pope).length < 24;

    )
      o.cardinals.push(k(o, 60, 78));
    const s = o.cardinals.filter((e) => $(e) && !e.pope),
      n = (o.conclave = {
        active: !0,
        phase: "vacant",
        how: e,
        old: r,
        forced: t || null,
        round: 0,
        mom: {},
        saw: {},
        suit: 0,
        declined: !1,
        electors: s.map((e) => e.id),
        anon: [],
        interactive: be() && !t,
      }),
      c = rint(115, 133),
      l = Math.max(0, c - s.length);
    for (let e = 0; e < l; e++) n.anon.push(w({ trad: 33, mod: 37, reform: 30 }));
    const d = [...s].sort((e, a) => ve(a) - ve(e)).slice(0, 6);
    if (
      ((n.cand = d.map((e) => ({ key: "c" + e.id, base: ve(e), lean: e.lean }))),
      n.interactive && ((L().suit = 0), n.cand.push({ key: "p", base: we(), lean: L().lean || "mod" })),
      L() && (L().popeRel = null),
      say(
        "died" === e
          ? FL_I18N.L("CHURCH_POPE_DIED_AT_THE_AGE", { NAME: r.name, AGE: r.age })
          : FL_I18N.L("CHURCH_POPE_RESIGNED_FROM_THE_PAPACY", { NAME: r.name }),
      ),
      !n.interactive)
    )
      return Ae();
    Le();
  }
  const Ie = (e, a) => (e === a ? 4 : "mod" === e || "mod" === a ? 1 : -4);
  function Ce(e, a) {
    const t = S();
    e.round++;
    const o = e.cand.filter(
      (a) =>
        !("p" === a.key && e.declined) &&
        ("p" === a.key || (t.cardinals.find((e) => "c" + e.id === a.key) || {}).alive),
    );
    if (!o.length) return null;
    const i = Object.fromEntries(o.map((e) => [e.key, 0])),
      r = Math.min(1.6, 0.14 * e.round) + (e.round > 12 ? 0.08 * (e.round - 12) : 0),
      s = L(),
      l = [
        ...e.electors
          .map((e) => {
            const a = t.cardinals.find((a) => a.id === e);
            return a && a.alive ? { id: "c" + e, lean: a.lean, rel: a.rel } : null;
          })
          .filter(Boolean),
        ...e.anon.map((e, a) => ({ id: "a" + a, lean: e, rel: s ? te() : 50 })),
      ];
    for (const a of l) {
      let t = null,
        s = -1e9;
      for (const i of o) {
        if (i.key === a.id) continue;
        let o =
          i.base +
          Ie(a.lean, i.lean) +
          10 * (n(e.seed + a.id + i.key) - 0.5) +
          r * (e.mom[i.key] || 0) * 30 +
          2.5 * c();
        "p" === i.key && (o += 0.1 * (a.rel - 50) + 0.6 * (e.suit || 0)), o > s && ((s = o), (t = i.key));
      }
      t && i[t]++;
    }
    e.interactive && a && null != i[a] && i[a]++;
    const d = l.length + (e.interactive && a ? 1 : 0),
      h = Math.ceil((2 * d) / 3);
    o.forEach((a) => {
      e.mom[a.key] = i[a.key] / d;
    }),
      (e.last = { votes: i, cast: d, need: h });
    let p = o.find((e) => i[e.key] >= h);
    return !p && e.round >= 34 && (p = [...o].sort((e, a) => i[a.key] - i[e.key])[0]), p ? p.key : null;
  }
  const $e = (e) => ("p" === e ? "you" : C(S().cardinals.find((a) => "c" + a.id === e))),
    Se = (e) =>
      Object.entries(e.mom)
        .filter(([a]) => !("p" === a && e.declined))
        .sort((e, a) => a[1] - e[1])[0];
  function Ae() {
    const e = S(),
      a = e.conclave;
    a.seed = a.seed || String(Math.random());
    let t = null,
      o = 0;
    if (a.forced) {
      const i = a.forced,
        r = {
          id: e.seq++,
          first: i[2].split(" ")[0],
          last: i[2].split(" ").slice(-1)[0],
          cc: i[3],
          born: i[4],
          created: i[5] - 10,
          lean: "mod",
          prio: any(b),
          rep: 85,
          infl: 85,
          diplo: 80,
          rel: 50,
          alive: !0,
          look: randomLook("m", i[5] - i[4]),
        };
      return e.cardinals.push(r), (t = "c" + r.id), (o = rint(2, 8)), Pe(r, o, i);
    }
    for (; !t && o < 80; ) (t = Ce(a, null)), o++;
    t || (t = a.cand[0].key),
      Pe(
        e.cardinals.find((e) => "c" + e.id === t),
        o,
      );
  }
  function Pe(e, t, o) {
    const r = S(),
      n = r.conclave,
      c = n.old,
      l = o ? o[0] : any(m[e.lean]),
      h = o ? o[1] : (r.counts[l] || 0) + 1;
    (r.counts[l] = h),
      (e.pope = !0),
      (r.pope = {
        base: l,
        num: h,
        name: f(l, h),
        birthName: `${e.first} ${e.last}`,
        cc: e.cc,
        born: e.born,
        elected: a(),
        health: rint(60, 90),
        look: e.look,
        status: "reigning",
        hist: !!o,
        histEnd: o ? o[6] : null,
        histHow: o ? o[7] : null,
      }),
      (r.conclave = null);
    const p = FL_I18N.L("CHURCH_AFTER_BALLOT_CARDINAL_OF_WAS", { T: t, VALUE: t > 1 ? "s" : "", FIRST: e.first, LAST: e.last, S: s(e.cc), NAME: r.pope.name });
    if ((say(p.replace(/^After/, "After")), !H())) return;
    const u = L();
    u.popeRel = e.rel;
    const y = () =>
      jCard({
        tag: FL_I18N.L("CHURCH_HOLY_SEE"),
        iconSrc: d("b-dove"),
        title: FL_I18N.L("CHURCH_A_NEW_POPE"),
        green: !0,
        lead: FL_I18N.L("CHURCH_AFTER_ROUNDS_OF_VOTING_CARDINAL", { I: i("church/pic-white-smoke.jpg", 120), T: t, FIRST: e.first, LAST: e.last, S: s(e.cc), NAME: r.pope.name }),
        ok: () => {},
      });
    if (n.skipped) return queuePopup(y);
    queuePopup(() =>
      jCard({
        tag: FL_I18N.L("CHURCH_HOLY_SEE"),
        iconSrc: d("b-dove"),
        title: "died" === c.how ? FL_I18N.L("CHURCH_THE_POPE_HAS_DIED") : FL_I18N.L("CHURCH_THE_POPE_HAS_RESIGNED"),
        lead:
          FL_I18N.L("CHURCH_CARDINALS_FROM_AROUND_THE_WORLD", { I: i(d("pic-st-peters"), 120), VALUE: "died" === c.how ? FL_I18N.L("CHURCH_POPE_HAS_PASSED_AWAY_AT", { NAME: c.name, AGE: c.age, YEARS: c.years }) : FL_I18N.L("CHURCH_POPE_HAS_STEPPED_DOWN_FROM", { NAME: c.name, AGE: c.age, YEARS: c.years }) }) +
          ("cardinal" === u.stage
            ? `<br><br>${FL_I18N.L("CHURCH_BECAUSE_YOU_ARE_OVER_80")}`
            : ""),
        choices: [[FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"), () => setTimeout(y, 80)]],
      }),
    );
  }
  let Te = !1;
  const Ye = (e) => {
      (S().conclave.phase = e), (Te = !1), setTimeout(Le, 90);
    },
    Re = (e) => {
      (Te = !0), jCard({ tag: FL_I18N.L("CHURCH_CONCLAVE"), ...e });
    },
    Me = (e) => {
      (Te = !0), U(e);
    };
  function Le() {
    const e = S(),
      t = e.conclave,
      r = L();
    if (!t || !t.active || state.dead) return;
    if (overlayOpen() && !screen.classList.contains("open")) return void setTimeout(Le, 400);
    screen.classList.remove("open"), (t.seed = t.seed || String(Math.random()));
    const n = t.old,
      c = (a) => e.cardinals.find((e) => e.id === a),
      l = () => {
        const e = t.electors.map(c).filter((e) => e && e.alive);
        return e[(t.round + 7 * (t.talk = (t.talk || 0) + 1)) % e.length];
      },
      h = t.phase;
    if ("vacant" === h)
      return Re({
        iconSrc: d("b-dove"),
        title: "died" === n.how ? FL_I18N.L("CHURCH_THE_POPE_HAS_DIED") : FL_I18N.L("CHURCH_THE_POPE_HAS_RESIGNED"),
        lead: FL_I18N.L("CHURCH_CARDINALS_FROM_AROUND_THE_WORLD_2", { I: i(d("pic-st-peters"), 120), VALUE: "died" === n.how ? FL_I18N.L("CHURCH_POPE_HAS_PASSED_AWAY_AT", { NAME: n.name, AGE: n.age, YEARS: n.years }) : FL_I18N.L("CHURCH_POPE_HAS_ANNOUNCED_HIS_RESIGNATION", { NAME: n.name, AGE: n.age, YEARS: n.years }) }),
        choices: [
          [FL_I18N.L("CHURCH_PARTICIPATE_IN_THE_CONCLAVE"), () => Ye("summons")],
          [
            FL_I18N.L("CHURCH_SKIP"),
            () => {
              (Te = !1),
                (t.interactive = !1),
                (t.skipped = !0),
                say(FL_I18N.L("CHURCH_I_CHOSE_NOT_TO_TAKE")),
                Ae();
            },
          ],
        ],
      });
    if ("summons" === h)
      return Re({
        iconSrc: d("b-envelope"),
        title: FL_I18N.L("CHURCH_SUMMONED_TO_THE_VATICAN"),
        lead: FL_I18N.L("CHURCH_YOU_HAVE_RECEIVED_AN_OFFICIAL_2"),
        choices: [
          [
            FL_I18N.L("CHURCH_TRAVEL_TO_VATICAN_CITY"),
            () => {
              say(FL_I18N.L("CHURCH_I_TRAVELED_TO_VATICAN_CITY")), Ye("pre1");
            },
          ],
          [
            FL_I18N.L("CHURCH_REVIEW_THE_OTHER_CARDINALS"),
            () => {
              (Te = !0),
                syncProfile(),
                ee(() => {
                  screen.classList.remove("open"), (Te = !1), setTimeout(Le, 300);
                }),
                screen.classList.add("open");
            },
          ],
          ...(state.stats.Health < 40
            ? [
                [
                  FL_I18N.L("CHURCH_REQUEST_MEDICAL_ASSISTANCE"),
                  () => {
                    (state.stats.Health = o(state.stats.Health + rint(10, 20))),
                      renderStats(),
                      say(FL_I18N.L("CHURCH_VATICAN_DOCTORS_TREATED_ME_BEFORE")),
                      notice(
                        FL_I18N.L("CHURCH_MEDICAL_CARE"),
                        FL_I18N.L("CHURCH_THE_VATICAN_S_DOCTORS_TREATED"),
                        () => Ye("pre1"),
                        !0,
                      );
                  },
                ],
              ]
            : []),
        ],
      });
    if ("pre1" === h || "pre2" === h) {
      const a = l(),
        i = () => Ye("pre1" === h ? "pre2" : "enter"),
        n = (a, i) =>
          e.cardinals
            .filter((e) => t.electors.includes(e.id) && e.lean === a)
            .forEach((e) => {
              e.rel = o(e.rel + i);
            });
      return Re({
        person: { name: C(a), look: a.look, g: "m", age: I(a) },
        iconSrc: d("b-chat-bubble"),
        title: FL_I18N.L("CHURCH_GENERAL_CONGREGATION"),
        lead: FL_I18N.L("CHURCH_IN_THE_DAYS_BEFORE_THE", { C: C(a), S: s(a.cc) }),
        choices: [
          [
            FL_I18N.L("CHURCH_DISCUSS_CHURCH_PRIORITIES"),
            () => {
              (a.rel = o(a.rel + 4)),
                (t.suit += 0.5),
                say(FL_I18N.L("CHURCH_I_DISCUSSED_THE_CHURCH_S")),
                notice(FL_I18N.L("CHURCH_PRIORITIES"), FL_I18N.L("CHURCH_YOU_AND_TALKED_LATE_INTO", { C: C(a), PRIO: a.prio }), i, !0);
            },
          ],
          [
            FL_I18N.L("CHURCH_LISTEN_TO_THE_OTHER_CARDINALS"),
            () => {
              t.electors.forEach((e) => {
                const a = c(e);
                a && (a.rel = o(a.rel + 1));
              }),
                (t.suit += 1),
                say(FL_I18N.L("CHURCH_I_LISTENED_CAREFULLY_TO_THE")),
                notice(
                  FL_I18N.L("CHURCH_LISTENING"),
                  FL_I18N.L("CHURCH_YOU_SAID_LITTLE_AND_LISTENED"),
                  i,
                  !0,
                );
            },
          ],
          [
            FL_I18N.L("CHURCH_SUPPORT_DIPLOMATIC_COOPERATION"),
            () => {
              (t.suit += (r.infl ?? 50) > 55 ? 1.5 : 0.5),
                n("mod", 3),
                say(FL_I18N.L("CHURCH_I_SPOKE_IN_FAVOR_OF")),
                notice(FL_I18N.L("CHURCH_DIPLOMACY"), FL_I18N.L("CHURCH_YOUR_CALL_FOR_A_CHURCH"), i, !0);
            },
          ],
          [
            FL_I18N.L("CHURCH_EXPRESS_A_REFORM_ORIENTED_OUTLOOK"),
            () => {
              (r.lean = "reform"),
                n("reform", 5),
                n("trad", -5),
                say(FL_I18N.L("CHURCH_I_ARGUED_THAT_THE_CHURCH")),
                notice(
                  FL_I18N.L("CHURCH_REFORM"),
                  FL_I18N.L("CHURCH_REFORM_MINDED_CARDINALS_NODDED_ALONG"),
                  i,
                  !0,
                );
            },
          ],
          [
            FL_I18N.L("CHURCH_EXPRESS_A_TRADITION_ORIENTED_OUTLOOK"),
            () => {
              (r.lean = "trad"),
                n("trad", 5),
                n("reform", -5),
                say(FL_I18N.L("CHURCH_I_SPOKE_ABOUT_THE_IMPORTANCE")),
                notice(
                  FL_I18N.L("CHURCH_TRADITION"),
                  FL_I18N.L("CHURCH_TRADITIONAL_CARDINALS_WERE_REASSURED_SOME"),
                  i,
                  !0,
                );
            },
          ],
          [
            FL_I18N.L("CHURCH_AVOID_EXPRESSING_A_PREFERENCE"),
            () => {
              (r.lean ||= "mod"),
                say(FL_I18N.L("CHURCH_I_KEPT_MY_VIEWS_TO")),
                notice(
                  FL_I18N.L("CHURCH_DISCRETION"),
                  FL_I18N.L("CHURCH_YOU_KEPT_YOUR_OWN_COUNSEL"),
                  i,
                  !0,
                );
            },
          ],
        ],
      });
    }
    if ("enter" === h) {
      const e = t.cand.find((e) => "p" === e.key);
      return (
        e && ((e.base = we()), (e.lean = r.lean || "mod")),
        Re({
          iconSrc: d("b-church"),
          title: FL_I18N.L("CHURCH_THE_CONCLAVE_BEGINS"),
          lead: FL_I18N.L("CHURCH_YOU_HAVE_ENTERED_THE_SISTINE", { I: i(d("pic-sistine"), 130) }),
          choices: [
            [
              FL_I18N.L("CHURCH_PRAY_SILENTLY"),
              () => {
                (state.stats.Happiness = o(state.stats.Happiness + 3)), renderStats(), Ye("sealed");
              },
            ],
            [
              FL_I18N.L("CHURCH_REFLECT_ON_THE_CANDIDATES"),
              () => {
                const e = t.cand
                  .filter((e) => "p" !== e.key)
                  .slice(0, 4)
                  .map((e) => $e(e.key))
                  .join(", ");
                notice(
                  FL_I18N.L("CHURCH_THE_CANDIDATES"),
                  FL_I18N.L("CHURCH_THE_NAMES_MOST_OFTEN_MENTIONED", { E: e }),
                  () => Ye("sealed"),
                  !0,
                );
              },
            ],
            [FL_I18N.L("CHURCH_PREPARE_TO_CAST_YOUR_VOTE"), () => Ye("sealed")],
          ],
        })
      );
    }
    if ("sealed" === h)
      return Re({
        iconSrc: d("b-candle"),
        title: FL_I18N.L("CHURCH_INSIDE_THE_CONCLAVE"),
        green: !0,
        lead: FL_I18N.L("CHURCH_YOU_HAVE_ENTERED_THE_SISTINE_2", { I: i("church/pic-conclave.jpg", 150) }),
        choices: [[FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"), () => Ye("ballot"), "green"]],
      });
    if ("ballot" === h) {
      const a = t.cand
          .filter((e) => "p" !== e.key)
          .map((a) => ({ ...a, card: e.cardinals.find((e) => "c" + e.id === a.key) })),
        o = [...a].sort((e, a) => e.card.created - a.card.created)[0],
        i = a.find((e) => "reform" === e.lean) || a[0],
        r = a.find((e) => "trad" === e.lean) || a[0],
        n = (e) => {
          const a = Ce(t, e);
          (t.lastVote = e), say(FL_I18N.L("CHURCH_I_CAST_MY_SECRET_BALLOT", { ROUND: t.round })), He(a);
        },
        c = [...new Set([o, i, r])].slice(0, 3),
        l = t.cand.some((e) => "p" === e.key) && !t.declined;
      return Re({
        iconSrc: d("ico-ballot"),
        title: FL_I18N.L("CHURCH_VOTING_BALLOT", { VALUE: t.round + 1 }),
        lead:
          (t.round ? FL_I18N.L("CHURCH_ROUND_OF_VOTING_HAS_BEGUN", { VALUE: t.round + 1 }) : FL_I18N.L("CHURCH_THE_FIRST_ROUND_OF_VOTING")) +
          ` ${FL_I18N.L("CHURCH_WHO_WILL_YOU_VOTE_FOR")}<br><br>${FL_I18N.L("CHURCH_YOU_MUST_CAST_YOUR_SECRET")}`,
        choices: [
          ...(l ? [[FL_I18N.L("CHURCH_VOTE_FOR_MYSELF"), () => n("p")]] : []),
          ...c.map((e) => [FL_I18N.L("CHURCH_VOTE_FOR_CARDINAL", { LAST: e.card.last, V: v[e.lean] }), () => n(e.key)]),
          [
            FL_I18N.L("CHURCH_CHOOSE_FROM_THE_CANDIDATE_LIST"),
            () => {
              (Te = !0),
                setTimeout(() => {
                  (ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("CHURCH_CONCLAVE")}</div><h4><img src="${d("ico-ballot")}" alt=""><span>${FL_I18N.L("CHURCH_YOUR_BALLOT")}</span></h4>
              <div class="lead">${FL_I18N.L("CHURCH_ELIGO_IN_SUMMUM_PONTIFICEM_WRITE")}</div>
              <label class="hr-lab">${FL_I18N.L("CHURCH_PICK_A_CANDIDATE")}</label><div class="hr-sel"><select id="cvPick">${a.map((e) => `<option value="${e.key}">${C(e.card)} (${s(e.card.cc)})</option>`).join("")}</select></div>
              <button class="jm-apply ev-btn" id="cvCast">${FL_I18N.L("CHURCH_CAST_YOUR_BALLOT")}</button></div>`),
                    (document.getElementById("cvCast").onclick = () => {
                      const e = document.getElementById("cvPick").value;
                      evWrap.classList.remove("open"), n(e);
                    }),
                    evWrap.classList.add("open");
                }, 80);
            },
          ],
          [
            FL_I18N.L("CHURCH_ABSTAIN"),
            () => {
              const e = Ce(t, null);
              say(FL_I18N.L("CHURCH_I_ABSTAINED_IN_ROUND_OF", { ROUND: t.round })), He(e);
            },
          ],
        ],
      });
    }
    if ("black" === h) {
      const [e] = Se(t) || [],
        a =
          "p" === e
            ? FL_I18N.L("CHURCH_SOME_CARDINALS_HAVE_BEGUN_WRITING")
            : FL_I18N.L("CHURCH_TALK_AMONG_THE_ELECTORS_SUGGESTS", { E: $e(e) });
      return Re({
        iconSrc: d("ico-chimney"),
        title: t.round % 2 ? FL_I18N.L("CHURCH_BLACK_SMOKE") : FL_I18N.L("CHURCH_ANOTHER_FAILED_BALLOT"),
        lead: `${i("church/pic-black-smoke.jpg", 120)}${t.round % 2 ? FL_I18N.L("CHURCH_BLACK_SMOKE_HAS_RISEN_ABOVE") : FL_I18N.L("CHURCH_THE_LATEST_BALLOT_HAS_ENDED")}`,
        rows: [
          [FL_I18N.L("CHURCH_BALLOTS_SO_FAR"), t.round],
          [FL_I18N.L("CHURCH_IN_THE_CHAPEL"), a],
        ],
        choices: [
          [t.round % 2 ? FL_I18N.L("CHURCH_CONTINUE_TO_THE_NEXT_BALLOT") : FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"), () => Ee()],
          [
            FL_I18N.L("CHURCH_REFLECT_ON_THE_RESULT"),
            () => {
              notice(FL_I18N.L("CHURCH_REFLECTION"), a, Ee, !0);
            },
          ],
        ],
      });
    }
    if ("consensus" === h)
      return Re({
        iconSrc: d("ico-ballot"),
        title: FL_I18N.L("CHURCH_A_GROWING_CONSENSUS"),
        lead: FL_I18N.L("CHURCH_DURING_PRIVATE_DISCUSSIONS_SEVERAL_CARDINALS"),
        choices: [
          [
            FL_I18N.L("CHURCH_RESPOND_WITH_HUMILITY"),
            () => {
              (t.suit += 1.5), Ye("ballot");
            },
          ],
          [
            FL_I18N.L("CHURCH_EMPHASIZE_CHURCH_UNITY"),
            () => {
              (t.suit += 1),
                e.cardinals.forEach((e) => {
                  t.electors.includes(e.id) && "mod" === e.lean && (e.rel = o(e.rel + 3));
                }),
                Ye("ballot");
            },
          ],
          [
            FL_I18N.L("CHURCH_EXPRESS_UNCERTAINTY_ABOUT_LEADERSHIP"),
            () => {
              (t.suit -= 1), Ye("ballot");
            },
          ],
          [FL_I18N.L("LIFE_AND_REMAIN_SILENT"), () => Ye("ballot")],
        ],
      });
    if ("reflect" === h)
      return Re({
        iconSrc: d("b-dove"),
        title: FL_I18N.L("CHURCH_A_MOMENT_OF_REFLECTION"),
        lead: FL_I18N.L("CHURCH_SEVERAL_CARDINALS_APPEAR_TO_BE"),
        choices: [
          [
            FL_I18N.L("CHURCH_REMAIN_HUMBLE"),
            () => {
              (t.suit += 1), Ye("ballot");
            },
          ],
          [
            FL_I18N.L("CHURCH_SEEK_SPIRITUAL_GUIDANCE"),
            () => {
              (state.stats.Happiness = o(state.stats.Happiness + 3)), Ye("ballot");
            },
          ],
          [FL_I18N.L("CHURCH_REFLECT_PRIVATELY"), () => Ye("ballot")],
          [
            FL_I18N.L("CHURCH_EXPRESS_WILLINGNESS_TO_SERVE"),
            () => {
              (t.suit += chance(0.5) ? 1.5 : -1), Ye("ballot");
            },
          ],
        ],
      });
    if ("convo" === h) {
      const a = l(),
        i = (i) => {
          e.cardinals.forEach((e) => {
            t.electors.includes(e.id) && e.lean === i && (e.rel = o(e.rel + 2));
          }),
            (a.rel = o(a.rel + (a.lean === i ? 4 : -1))),
            Ye("ballot");
        },
        [r, s] = window.PAPAL.convoTitle(t.round);
      return Re({
        person: { name: C(a), look: a.look, g: "m", age: I(a) },
        iconSrc: d("b-chat-bubble"),
        title: r,
        lead: FL_I18N.L("CHURCH_AND_ASKS_WHAT_QUALITIES_YOU", { C: C(a), S: s }),
        choices: [
          [FL_I18N.L("CHURCH_COMPASSION"), () => i("reform")],
          [FL_I18N.L("CHURCH_DIPLOMATIC_LEADERSHIP"), () => i("mod")],
          [FL_I18N.L("CHURCH_DEDICATION_TO_TRADITION"), () => i("trad")],
          [FL_I18N.L("CHURCH_COMMITMENT_TO_REFORM"), () => i("reform")],
        ],
      });
    }
    if ("campaign" === h) {
      const a = t.cand
          .filter((e) => "p" !== e.key)
          .map((a) => e.cardinals.find((e) => "c" + e.id === a.key))
          .filter(Boolean),
        i = a[0] || l(),
        r = (a) =>
          e.cardinals.forEach((e) => {
            t.electors.includes(e.id) && e.lean === i.lean && (e.rel = o(e.rel + a));
          });
      return Re({
        person: { name: C(i), look: i.look, g: "m", age: I(i) },
        iconSrc: d("b-handshake"),
        title: FL_I18N.L("CHURCH_CAMPAIGN_SUPPORT"),
        lead: FL_I18N.L("CHURCH_OTHER_CARDINALS_ARE_ASKING_FOR", { C: C(i) }),
        choices: [
          [
            FL_I18N.L("CHURCH_AGREE_TO_SUPPORT_HIM"),
            () => {
              (i.rel = o(i.rel + 10)),
                r(2),
                (t.pledge = "c" + i.id),
                chance(0.3)
                  ? ((t.suit -= 2),
                    D("rep", -3),
                    notice(
                      FL_I18N.L("CHURCH_WORD_GOT_OUT"),
                      FL_I18N.L("CHURCH_OTHER_ELECTORS_HEARD_ABOUT_YOUR", { C: C(i) }),
                      () => Ye("ballot"),
                      !0,
                    ))
                  : notice(
                      FL_I18N.L("CHURCH_AN_UNDERSTANDING"),
                      FL_I18N.L("CHURCH_YOU_AND_REACHED_A_QUIET", { C: C(i) }),
                      () => Ye("ballot"),
                      !0,
                    );
            },
          ],
          [
            FL_I18N.L("MILEV_GENERAL_REFUSE"),
            () => {
              (i.rel = o(i.rel - 5)),
                (t.suit += 0.5),
                notice(
                  FL_I18N.L("ACCOUNT_SECURITY_REFUSED"),
                  FL_I18N.L("CHURCH_YOU_REFUSED_TO_MAKE_DEALS"),
                  () => Ye("ballot"),
                  !0,
                );
            },
          ],
          [
            FL_I18N.L("CHURCH_ASK_FOR_SOMETHING_IN_RETURN"),
            () => {
              chance(0.5)
                ? ((i.rel = o(i.rel + 4)),
                  (t.suit += 0.5),
                  notice(
                    FL_I18N.L("CHURCH_A_PROMISE"),
                    FL_I18N.L("CHURCH_PROMISED_TO_SPEAK_WELL_OF", { C: C(i) }),
                    () => Ye("ballot"),
                    !0,
                  ))
                : ((i.rel = o(i.rel - 8)),
                  notice(
                    FL_I18N.L("CHURCH_OFFENDED"),
                    FL_I18N.L("CHURCH_WAS_OFFENDED_THIS_IS_A", { C: C(i) }),
                    () => Ye("ballot"),
                    !0,
                  ));
            },
          ],
        ],
      });
    }
    if ("break" === h)
      return Re({
        iconSrc: d("b-hands-pray"),
        title: FL_I18N.L("CHURCH_A_DAY_OF_PRAYER"),
        lead: FL_I18N.L("CHURCH_AFTER_SO_MANY_INCONCLUSIVE_BALLOTS"),
        choices: [[FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"), () => Ye("ballot")]],
      });
    if ("final" === h)
      return Re({
        iconSrc: d("ico-ballot"),
        title: FL_I18N.L("CHURCH_YOU_HAVE_BEEN_ELECTED_POPE"),
        lead: `${FL_I18N.L("CHURCH_AFTER_ROUND_OF_VOTING_THE", { ROUND: t.round, VALUE: t.round > 1 ? "s" : "" })}<br><br>${FL_I18N.L("CHURCH_THE_SENIOR_CARDINAL_ASKS_WHETHER")}`,
        choices: [
          [
            FL_I18N.L("CHURCH_ACCEPT_THE_ELECTION"),
            () => {
              se(FL_I18N.L("CHURCH_I_ACCEPTED_MY_ELECTION_AS")), Ye("name");
            },
          ],
          [
            FL_I18N.L("CHURCH_DECLINE_THE_ELECTION"),
            () => {
              (t.declined = !0),
                se(FL_I18N.L("CHURCH_I_DECLINED_MY_ELECTION_AS")),
                notice(
                  FL_I18N.L("CHURCH_DECLINED"),
                  FL_I18N.L("CHURCH_YOU_DECLINED_THE_BALLOT_IS"),
                  () => Ye("ballot"),
                  !0,
                );
            },
          ],
        ],
      });
    if ("name" === h) {
      (Te = !0),
        (ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("CHURCH_CONCLAVE")}</div><h4><img src="${d("ico-tiara")}" alt=""><span>${FL_I18N.L("CHURCH_CHOOSE_YOUR_PAPAL_NAME")}</span></h4>
        <div class="lead">${FL_I18N.L("CHURCH_YOU_HAVE_ACCEPTED_YOUR_ELECTION")}</div>
        <label class="hr-lab">${FL_I18N.L("CHURCH_PICK_YOUR_PAPAL_NAME")}</label><div class="hr-sel"><select id="cvName">${u.map((a) => `<option value="${a}">${f(a, (e.counts[a] || 0) + 1)}</option>`).join("")}<option value="__custom">${FL_I18N.L("CHURCH_CUSTOM_PAPAL_NAME")}</option></select></div>
        <input id="cvCustom" maxlength="18" placeholder="Custom name (e.g. Peter)" style="display:none;width:100%;box-sizing:border-box;margin-top:10px;padding:10px;border:1px solid #9bb3cc;border-radius:6px;font:inherit;font-size:16px">
        <button class="jm-apply ev-btn" id="cvNameGo">${FL_I18N.L("CHURCH_TAKE_THIS_NAME")}</button></div>`);
      const a = document.getElementById("cvName"),
        o = document.getElementById("cvCustom");
      return (
        (a.onchange = () => {
          o.style.display = "__custom" === a.value ? "" : "none";
        }),
        (document.getElementById("cvNameGo").onclick = () => {
          let i = a.value;
          if (
            "__custom" === i &&
            ((i = (o.value || "")
              .replace(/[^A-Za-zÀ-ÿ' -]/g, "")
              .trim()
              .replace(/\s+/g, " ")
              .replace(/\b\w/g, (e) => e.toUpperCase())),
            !i)
          )
            return o.focus();
          const r = (e.counts[i] || 0) + 1;
          (t.name = { base: i, num: r }), evWrap.classList.remove("open"), Ye("white");
        }),
        evWrap.classList.add("open")
      );
    }
    if ("whiteNpc" === h)
      return Re({
        iconSrc: d("ico-chimney"),
        title: FL_I18N.L("MONEY_AND_ANNOUNCEMENT"),
        green: !0,
        lead: FL_I18N.L("CHURCH_AFTER_ROUNDS_OF_VOTING_WHITE", { I: i("church/pic-white-smoke.jpg", 140), ROUND: t.round }),
        choices: [[FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"), () => Ye("newPope"), "green"]],
      });
    if ("white" === h)
      return Re({
        iconSrc: d("ico-chimney"),
        title: FL_I18N.L("CHURCH_WHITE_SMOKE"),
        lead: FL_I18N.L("CHURCH_WHITE_SMOKE_RISES_FROM_THE", { I: i("church/pic-white-smoke.jpg", 120) }),
        choices: [[FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"), () => Ye("white" === h ? "habemus" : "newPope")]],
      });
    if ("habemus" === h) {
      const e = f(t.name.base, t.name.num),
        a = (e) => {
          De(), se(e), (Te = !1), setTimeout(je, 120);
        };
      return Me({
        title: FL_I18N.L("CHURCH_HABEMUS_PAPAM"),
        img: d("rank-pope"),
        lead: `${FL_I18N.L("CHURCH_YOU_HAVE_BEEN_ELECTED_AS")}<br><br>${FL_I18N.L("CHURCH_YOU_ARE_NOW_THE_SPIRITUAL", { E: e })}`,
        bars: [
          [FL_I18N.L("SETUP_AND_RESPECT"), r.rep],
          [FL_I18N.L("CHURCH_INFLUENCE"), r.infl ?? 60],
          [FL_I18N.L("LIFE_EVENTS_HAPPINESS"), state.stats.Happiness],
          [FL_I18N.L("CHURCH_FAITH"), r.comm],
        ],
        choices: [
          [
            FL_I18N.L("CHURCH_DELIVER_YOUR_FIRST_BLESSING"),
            () => a(FL_I18N.L("CHURCH_I_GAVE_MY_FIRST_BLESSING", { E: e })),
          ],
          [FL_I18N.L("CHURCH_ADDRESS_THE_CROWD"), () => a(FL_I18N.L("CHURCH_I_ADDRESSED_THE_CROWD_IN", { E: e }))],
          [FL_I18N.L("CHURCH_OFFER_A_PRAYER_FOR_PEACE"), () => a(FL_I18N.L("CHURCH_I_OFFERED_A_PRAYER_FOR", { E: e }))],
        ],
      });
    }
    if ("newPope" === h) {
      const i = e.cardinals.find((e) => "c" + e.id === t.winner),
        n = i.lean,
        c = any(m[n]),
        l = (e.counts[c] || 0) + 1,
        h = f(c, l),
        p = (o) => {
          const s = t.round;
          (e.counts[c] = l),
            (i.pope = !0),
            (e.pope = {
              base: c,
              num: l,
              name: h,
              birthName: `${i.first} ${i.last}`,
              cc: i.cc,
              born: i.born,
              elected: a(),
              health: rint(60, 90),
              look: i.look,
              status: "reigning",
            });
          const n = t.cand.some((e) => "p" === e.key);
          (r.popeRel = i.rel),
            (e.conclave = null),
            (Te = !1),
            say(FL_I18N.L("CHURCH_CARDINAL_WAS_ELECTED_POPE_AFTER", { FIRST: i.first, LAST: i.last, S: s, H: h })),
            o && say(o),
            n &&
              setTimeout(
                () =>
                  U({
                    title: FL_I18N.L("CHURCH_UNSUCCESSFUL"),
                    img: d("rank-cardinal"),
                    lead: `${FL_I18N.L("CHURCH_ANOTHER_CARDINAL_HAS_BEEN_ELECTED")}<br><br>${FL_I18N.L("CHURCH_YOU_WILL_CONTINUE_TO_SERVE")}`,
                    choices: [[FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"), () => {}, 1]],
                  }),
                150,
              );
        };
      return Re({
        person: { name: FL_I18N.L("CHURCH_POPE_3", { H: h }), look: i.look, g: "m", age: I(i) },
        iconSrc: d("rank-pope"),
        title: FL_I18N.L("CHURCH_A_NEW_POPE"),
        lead: FL_I18N.L("CHURCH_AFTER_ROUNDS_OF_VOTING_CARDINAL_2", { ROUND: t.round, FIRST: i.first, LAST: i.last, S: s(i.cc), H: h }),
        choices: [
          [
            FL_I18N.L("CHURCH_CONGRATULATE_THE_NEW_POPE"),
            () => {
              (i.rel = o(i.rel + 8)), p(FL_I18N.L("CHURCH_I_CONGRATULATED_POPE", { H: h }));
            },
          ],
          [FL_I18N.L("CHURCH_PRAY_FOR_HIS_PONTIFICATE"), () => p(FL_I18N.L("CHURCH_I_PRAYED_FOR_POPE_S", { H: h }))],
          [FL_I18N.L("CHURCH_RETURN_TO_YOUR_DUTIES"), () => p("")],
        ],
      });
    }
  }
  function He(e) {
    const a = S().conclave;
    return "p" === e ? Ye("final") : e ? ((a.winner = e), Ye("whiteNpc")) : void Ye("black");
  }
  function Ee() {
    const e = S().conclave,
      a = e.mom.p || 0;
    return e.round && e.round % 9 == 0 && !e.saw["b" + e.round]
      ? ((e.saw["b" + e.round] = 1), Ye("break"))
      : !e.declined && a >= 0.35 && !e.saw.refl
        ? ((e.saw.refl = 1), Ye("reflect"))
        : !e.declined && a >= 0.18 && !e.saw.cons
          ? ((e.saw.cons = 1), Ye("consensus"))
          : e.round >= 1 && !e.saw.camp
            ? ((e.saw.camp = 1), Ye("campaign"))
            : e.round % 3 == 2
              ? Ye("convo")
              : void Ye("ballot");
  }
  function De() {
    const e = S(),
      t = L(),
      i = e.conclave,
      { base: r, num: s } = i.name;
    (e.counts[r] = s),
      (t.papalName = f(r, s)),
      (t.electedYear = a()),
      (t.ballots = i.round),
      (t.unity = rint(50, 70)),
      (t.glob = rint(55, 75)),
      (t.diplo = rint(45, 70)),
      (t.approval = rint(55, 80)),
      (t.legacy = 50),
      (e.pope = {
        base: r,
        num: s,
        name: t.papalName,
        birthName: `${state.first} ${SURNAME}`,
        cc: state.country,
        born: state.birthYear,
        elected: a(),
        health: state.stats.Health,
        look: state.look,
        status: "reigning",
        isPlayer: !0,
      }),
      (e.conclave = null),
      B("pope"),
      state.art && ((state.art.fameOn = !0), (state.art.fame = Math.max(state.art.fame || 0, 95))),
      (state.stats.Happiness = o(state.stats.Happiness + 15)),
      renderStats();
  }
  function je() {
    const e = L();
    jCard({
      tag: FL_I18N.L("CHURCH_HOLY_SEE"),
      iconSrc: d("b-earth"),
      title: FL_I18N.L("CHURCH_YOUR_FIRST_ADDRESS"),
      lead: FL_I18N.L("CHURCH_YOU_ARE_PREPARING_TO_DELIVER", { PAPAL_NAME: e.papalName }),
      choices: [
        [
          FL_I18N.L("CHURCH_EMPHASIZE_PEACE"),
          () => {
            (e.diplo = o(e.diplo + 8)),
              (e.glob = o(e.glob + 4)),
              l(
                FL_I18N.L("CHURCH_FIRST_ADDRESS"),
                FL_I18N.L("CHURCH_YOU_CALLED_ON_THE_NATIONS"),
              );
          },
        ],
        [
          FL_I18N.L("CHURCH_EMPHASIZE_CHARITY"),
          () => {
            (e.approval = o(e.approval + 8)),
              l(
                FL_I18N.L("CHURCH_FIRST_ADDRESS"),
                FL_I18N.L("CHURCH_YOU_ASKED_THE_CHURCH_TO"),
              );
          },
        ],
        [
          FL_I18N.L("CHURCH_EMPHASIZE_CHURCH_TRADITION"),
          () => {
            (e.unity = o(e.unity + 3)),
              S().cardinals.forEach((e) => {
                "trad" === e.lean ? (e.rel = o(e.rel + 5)) : "reform" === e.lean && (e.rel = o(e.rel - 3));
              }),
              l(
                FL_I18N.L("CHURCH_FIRST_ADDRESS"),
                FL_I18N.L("CHURCH_YOU_SPOKE_OF_CONTINUITY_WITH"),
              );
          },
        ],
        [
          FL_I18N.L("CHURCH_EMPHASIZE_UNITY"),
          () => {
            (e.unity = o(e.unity + 8)),
              l(
                FL_I18N.L("CHURCH_FIRST_ADDRESS"),
                FL_I18N.L("CHURCH_YOU_ASKED_CATHOLICS_OF_EVERY"),
              );
          },
        ],
      ],
    });
  }
  function xe(e, a) {
    const t = L(),
      i = state.stats,
      r = (e, i) => {
        t[e] = o((t[e] ?? 50) + (a ? i : Math.round(i / 3)));
      };
    return {
      blessing: () => {
        r("approval", 3),
          r("glob", 2),
          e(
            FL_I18N.L("CHURCH_URBI_ET_ORBI"),
            FL_I18N.L("CHURCH_YOU_BLESSED_THE_CITY_AND"),
            FL_I18N.L("CHURCH_I_DELIVERED_A_PAPAL_BLESSING"),
          );
      },
      address: () => {
        const a = chance(0.55 + t.speak / 300);
        r("approval", a ? 5 : -2),
          e(
            FL_I18N.L("CHURCH_ST_PETER_S_SQUARE"),
            a
              ? FL_I18N.L("CHURCH_YOUR_ANGELUS_ADDRESS_ON_WAS", { ANY: any(b) })
              : FL_I18N.L("CHURCH_A_LINE_IN_YOUR_ADDRESS"),
            FL_I18N.L("CHURCH_I_ADDRESSED_ST_PETER_S"),
          );
      },
      cardinals: () => {
        if (t.consistory === state.age) return e(FL_I18N.L("CHURCH_CONSISTORY"), FL_I18N.L("CHURCH_YOU_ALREADY_HELD_A_CONSISTORY"));
        t.consistory = state.age;
        const a = S(),
          o = rint(5, 12);
        for (let e = 0; e < o; e++) {
          const e = k(a, 56, 74);
          (e.rel = rint(65, 90)), a.cardinals.push(e);
        }
        r("unity", 3),
          r("legacy", 3),
          e(
            FL_I18N.L("CHURCH_CONSISTORY"),
            FL_I18N.L("CHURCH_YOU_CREATED_NEW_CARDINALS_FROM", { O: o, SIZE: new Set(a.cardinals.slice(-o).map((e) => s(e.cc))).size }),
            FL_I18N.L("CHURCH_I_CREATED_NEW_CARDINALS", { O: o }),
          );
      },
      bishops: () => {
        r("legacy", 2),
          r("unity", 2),
          e(
            FL_I18N.L("CHURCH_APPOINTING_BISHOPS"),
            FL_I18N.L("CHURCH_YOU_APPOINTED_NEW_BISHOPS_TO", { RINT: rint(8, 30) }),
            FL_I18N.L("CHURCH_I_APPOINTED_NEW_BISHOPS"),
          );
      },
      leaders: () => {
        const a = any(Object.keys(COUNTRIES)),
          o = chance(0.5 + t.diplo / 200);
        r("diplo", o ? 6 : -2),
          e(
            FL_I18N.L("CHURCH_WORLD_LEADERS"),
            o
              ? FL_I18N.L("CHURCH_YOUR_MEETING_WITH_THE_LEADER", { S: s(a), ANY: any(["refugees", FL_I18N.L("CHURCH_PEACE_TALKS"), FL_I18N.L("CHURCH_RELIGIOUS_FREEDOM"), FL_I18N.L("CHURCH_THE_CLIMATE")]) })
              : FL_I18N.L("CHURCH_YOUR_MEETING_WITH_THE_LEADER_2", { S: s(a) }),
            FL_I18N.L("CHURCH_I_MET_THE_LEADER_OF", { S: s(a) }),
          );
      },
      trip: () => {
        const a = any(Object.keys(g)),
          t = 1e5 * rint(2, 60);
        r("glob", 6),
          r("approval", 3),
          (i.Health = o(i.Health - (state.age > 75 ? rint(1, 4) : 0))),
          e(
            FL_I18N.L("CHURCH_APOSTOLIC_VISIT"),
            FL_I18N.L("CHURCH_YOU_TRAVELED_TO_YOUR_OPEN", { S: s(a), TO_LOCALE_STRING: t.toLocaleString("en-US") }),
            FL_I18N.L("CHURCH_I_MADE_AN_APOSTOLIC_VISIT", { S: s(a) }),
          );
      },
      audience: () => {
        r("approval", 3),
          e(
            FL_I18N.L("CHURCH_GENERAL_AUDIENCE"),
            FL_I18N.L("CHURCH_YOU_GREETED_PILGRIMS_IN_ST", { TO_LOCALE_STRING: (1e3 * rint(10, 60)).toLocaleString("en-US") }),
            FL_I18N.L("CHURCH_I_HELD_A_GENERAL_AUDIENCE"),
          );
      },
      encyclical: () => {
        if (t.encyclical === state.age)
          return e(FL_I18N.L("CHURCH_ENCYCLICAL"), FL_I18N.L("CHURCH_YOU_ARE_STILL_WORKING_ON"));
        t.encyclical = state.age;
        const a = any([
          FL_I18N.L("CHURCH_LUMEN_SPEI"),
          FL_I18N.L("CHURCH_CARITAS_MUNDI"),
          FL_I18N.L("CHURCH_PACEM_GENTIUM"),
          FL_I18N.L("CHURCH_FIDES_NOVA"),
          FL_I18N.L("CHURCH_DIGNITAS_LABORIS"),
          FL_I18N.L("CHURCH_LAUDATE_TERRAM"),
        ]);
        (t.encyclicals ||= []).push(a),
          r("legacy", 6),
          r("unity", chance(0.6) ? 2 : -3),
          e(
            FL_I18N.L("CHURCH_ENCYCLICAL"),
            FL_I18N.L("CHURCH_YOU_PUBLISHED_THE_ENCYCLICAL_ON", { A: a, ANY: any(b) }),
            FL_I18N.L("CHURCH_I_PUBLISHED_THE_ENCYCLICAL", { A: a }),
          );
      },
      reform: () => {
        const a = chance(0.5);
        r("unity", a ? 2 : -6),
          r("legacy", 3),
          S().cardinals.forEach((e) => {
            "trad" === e.lean ? (e.rel = o(e.rel - 2)) : "reform" === e.lean && (e.rel = o(e.rel + 2));
          }),
          e(
            FL_I18N.L("CHURCH_CHURCH_REFORM"),
            a
              ? FL_I18N.L("CHURCH_YOUR_REFORM_OF_THE_CURIA")
              : FL_I18N.L("CHURCH_YOUR_REFORM_PLANS_HAVE_DIVIDED"),
            FL_I18N.L("CHURCH_I_DISCUSSED_CHURCH_REFORM"),
          );
      },
      officials: () => {
        r("unity", 2),
          e(
            FL_I18N.L("CHURCH_CURIA"),
            FL_I18N.L("CHURCH_YOU_MET_THE_HEADS_OF"),
            FL_I18N.L("CHURCH_I_MET_CHURCH_OFFICIALS"),
          );
      },
      sick: () => {
        r("approval", 4),
          e(
            FL_I18N.L("CHURCH_VISITING_THE_SICK"),
            FL_I18N.L("CHURCH_YOU_VISITED_THE_CHILDREN_S", { ANY: any([FL_I18N.L("CHURCH_BAMBINO_GESU_HOSPITAL"), FL_I18N.L("CHURCH_GEMELLI_HOSPITAL"), FL_I18N.L("CHURCH_A_HOSPITAL_IN_A_POOR")]) }),
            FL_I18N.L("CHURCH_I_VISITED_THE_SICK"),
          );
      },
      missions: () => {
        r("approval", 3),
          r("glob", 3),
          e(
            FL_I18N.L("CHURCH_CHARITABLE_MISSIONS"),
            FL_I18N.L("CHURCH_YOU_DIRECTED_TO_CHURCH_CHARITIES", { USD: usd(localPrice(1e5 * rint(5, 50))), ANY: any(["refugees", FL_I18N.L("CHURCH_FLOOD_VICTIMS"), FL_I18N.L("CHURCH_THE_HOMELESS"), "orphans"]) }),
            FL_I18N.L("CHURCH_I_SUPPORTED_CHARITABLE_MISSIONS"),
          );
      },
      crisis: () => {
        const a = chance(0.5 + t.diplo / 250);
        r("glob", a ? 6 : 1),
          r("diplo", a ? 4 : -2),
          e(
            FL_I18N.L("CHURCH_A_WORLD_CRISIS"),
            a
              ? FL_I18N.L("CHURCH_YOUR_APPEAL_HELPED_BRING_BOTH")
              : FL_I18N.L("CHURCH_YOUR_APPEAL_FOR_PEACE_WAS"),
            FL_I18N.L("CHURCH_I_ADDRESSED_AN_INTERNATIONAL_CRISIS"),
          );
      },
      ceremony: () => {
        r("approval", 3),
          r("unity", 2),
          e(
            FL_I18N.L("CHURCH_RELIGIOUS_CEREMONY"),
            FL_I18N.L("CHURCH_YOU_CELEBRATED_AT_ST_PETER", { ANY: any(["Easter", FL_I18N.L("CHURCH_CHRISTMAS_MIDNIGHT_MASS"), FL_I18N.L("CHURCH_THE_CANONIZATION_OF_THREE_NEW"), FL_I18N.L("CHURCH_THE_OPENING_OF_A_JUBILEE")]) }),
            FL_I18N.L("CHURCH_I_HELD_A_RELIGIOUS_CEREMONY"),
          );
      },
      diplomats: () => {
        r("diplo", 3),
          e(
            FL_I18N.L("CHURCH_DIPLOMATS"),
            FL_I18N.L("CHURCH_YOU_RECEIVED_THE_NEW_AMBASSADOR", { S: s(any(Object.keys(COUNTRIES))) }),
            FL_I18N.L("CHURCH_I_RECEIVED_DIPLOMATS"),
          );
      },
      retire: () => Be(),
      decree: () => {
        const a = any([
            FL_I18N.L("CHURCH_A_MOTU_PROPRIO_REORGANIZING_THE"),
            FL_I18N.L("CHURCH_A_DECREE_ON_THE_LITURGY"),
            FL_I18N.L("CHURCH_A_DECREE_OPENING_A_JUBILEE"),
            FL_I18N.L("CHURCH_NEW_RULES_FOR_ELECTING_THE"),
            FL_I18N.L("CHURCH_A_DECREE_PROTECTING_MINORS"),
          ]),
          t = chance(0.6);
        r("legacy", 4),
          r("unity", t ? 2 : -4),
          e(
            FL_I18N.L("CHURCH_DECREE"),
            FL_I18N.L("CHURCH_YOU_ISSUED", { A: a, VALUE: t ? FL_I18N.L("CHURCH_IT_WAS_WELL_RECEIVED") : FL_I18N.L("CHURCH_SOME_BISHOPS_OPENLY_QUESTIONED_IT") }),
            FL_I18N.L("CHURCH_I_ISSUED", { A: a }),
          );
      },
      canonize: () => {
        const a = any([
          FL_I18N.L("CHURCH_A_NUN_WHO_RAN_AN"),
          FL_I18N.L("CHURCH_A_MARTYRED_MISSIONARY"),
          FL_I18N.L("CHURCH_A_TEENAGE_COMPUTER_PROGRAMMER"),
          FL_I18N.L("CHURCH_A_19TH_CENTURY_DOCTOR_TO"),
          FL_I18N.L("CHURCH_A_FARMER_WHO_HID_REFUGEES"),
        ]);
        r("approval", 5),
          r("legacy", 3),
          e(
            FL_I18N.L("CHURCH_CANONIZATION"),
            FL_I18N.L("CHURCH_YOU_DECLARED_A_SAINT_BEFORE", { A: a, TO_LOCALE_STRING: (1e3 * rint(50, 200)).toLocaleString("en-US") }),
            FL_I18N.L("CHURCH_I_CANONIZED", { A: a }),
          );
      },
      manage: () => {
        const a = chance(0.55 + i.Smarts / 400);
        r("legacy", a ? 3 : 0),
          r("unity", a ? 2 : -2),
          e(
            FL_I18N.L("CHURCH_VATICAN_CITY"),
            a
              ? FL_I18N.L("CHURCH_YOU_REVIEWED_THE_VATICAN_S")
              : FL_I18N.L("CHURCH_THE_VATICAN_MUSEUMS_ARE_RUNNING"),
            FL_I18N.L("CHURCH_I_MANAGED_THE_AFFAIRS_OF"),
          );
      },
      scandals: () => {
        const a = any([
            FL_I18N.L("CHURCH_A_CARDINAL_ACCUSED_OF_MISMANAGING"),
            FL_I18N.L("CHURCH_LEAKED_DOCUMENTS_FROM_THE_SECRETARIAT"),
            FL_I18N.L("CHURCH_A_BISHOP_WHO_COVERED_UP"),
            FL_I18N.L("CHURCH_A_MONEY_LAUNDERING_PROBE_AT"),
          ]),
          o = chance(0.5 + t.unity / 300);
        r("approval", o ? 4 : -5),
          r("unity", o ? 1 : -3),
          e(
            FL_I18N.L("CHURCH_HANDLING_A_SCANDAL"),
            o
              ? FL_I18N.L("CHURCH_YOU_DEALT_FIRMLY_WITH_THE", { A: a })
              : FL_I18N.L("CHURCH_YOUR_HANDLING_OF_SATISFIED_NO", { A: a }),
            FL_I18N.L("CHURCH_I_HANDLED", { A: a }),
          );
      },
    };
  }
  function Be() {
    screen.classList.remove("open");
    const e = L();
    jCard({
      tag: FL_I18N.L("CHURCH_HOLY_SEE"),
      iconSrc: d("b-dove"),
      title: FL_I18N.L("CHURCH_RETIREMENT_FROM_THE_PAPACY"),
      close: !0,
      lead: FL_I18N.L("CHURCH_AFTER_REFLECTING_ON_YOUR_AGE"),
      choices: [
        [
          FL_I18N.L("CHURCH_ANNOUNCE_YOUR_RESIGNATION"),
          () =>
            iosConfirm(
              FL_I18N.L("JOBS_AND_CONFIRM"),
              FL_I18N.L("CHURCH_ARE_YOU_SURE_YOUR_PONTIFICATE"),
              () => {
                S();
                const t = a() - e.electedYear,
                  o = t ? FL_I18N.L("CHURCH_YEAR", { T: t, VALUE: 1 === t ? "" : "s" }) : FL_I18N.L("CHURCH_LESS_THAN_A_YEAR");
                se(FL_I18N.L("CHURCH_I_RESIGNED_THE_PAPACY_AFTER", { O: o, PAPAL_NAME: e.papalName })),
                  B("emeritus"),
                  (state.job.t = FL_I18N.L("CHURCH_POPE_EMERITUS")),
                  (e.emeritus = a()),
                  ke("resigned"),
                  l(
                    FL_I18N.L("CHURCH_POPE_EMERITUS"),
                    FL_I18N.L("CHURCH_YOU_RESIGNED_THE_PAPACY_AFTER", { O: o, PAPAL_NAME: e.papalName }),
                  );
              },
            ),
        ],
        [FL_I18N.L("CHURCH_REMAIN_POPE"), () => l(FL_I18N.L("CHURCH_REMAIN_POPE"), FL_I18N.L("CHURCH_YOU_DECIDED_TO_CARRY_ON"))],
        [FL_I18N.L("CHURCH_DELAY_THE_DECISION"), () => {}],
      ],
    });
  }
  const Oe = window.openJobScreen;
  (window.openJobScreen = function () {
    return state.job && state.job.clergy ? Q() : Oe.apply(this, arguments);
  }),
    ageBtnEl.addEventListener("click", () => {
      if (!e() || state.dead) return;
      const a = S();
      if (a.conclave && a.conclave.active) return;
      const t = ge(),
        o = ye();
      if ((t && queuePopup(t), o)) queuePopup(o);
      else if (!t && H() && !state.prison && !(L().leave > state.age - 1) && chance(0.5)) {
        const e = Qe();
        e && queuePopup(() => Xe(e));
      }
    }),
    ageBtnEl.addEventListener(
      "click",
      (a) => {
        const t = state.vatican;
        e() &&
          t &&
          t.conclave &&
          t.conclave.active &&
          !state.dead &&
          (a.stopImmediatePropagation(), overlayOpen() || Le());
      },
      !0,
    ),
    setInterval(() => {
      const a = state.vatican;
      e() &&
        a &&
        a.conclave &&
        a.conclave.active &&
        a.conclave.interactive &&
        !Te &&
        !state.dead &&
        !document.querySelector(".phone.picking") &&
        (overlayOpen() || Le());
    }, 1500);
  const Ve = window.die;
  (window.die = function (t) {
    const o = L(),
      i = e() && o && "pope" === o.stage;
    let r = "";
    if (i && "string" == typeof t) {
      const e = a() - o.electedYear;
      se(FL_I18N.L("CHURCH_I_DIED_AS_POPE_AFTER", { PAPAL_NAME: o.papalName, E: e }));
      try {
        const e = S();
        (e.pope.status = "deceased"),
          ke("died"),
          (r = "reigning" === e.pope.status ? FL_I18N.L("CHURCH_HE_WAS_SUCCEEDED_BY_POPE", { NAME: e.pope.name }) : "");
      } catch (e) {}
      const t = Ve.apply(this, arguments),
        i = setInterval(() => {
          const t = deathWrap.querySelector(".grave .txt");
          t &&
            (clearInterval(i),
            (t.querySelector("h2").textContent = FL_I18N.L("CHURCH_POPE_4", { PAPAL_NAME: o.papalName }).toUpperCase()),
            t.insertAdjacentHTML(
              "beforeend",
              `<p>${FL_I18N.L("CHURCH_HE_SERVED_AS_POPE_FOR", { PAPAL_NAME: o.papalName, E: e, VALUE: 1 === e ? "" : "s", ELECTED_YEAR: o.electedYear, A: a(), L: o.legacy >= 70 ? FL_I18N.L("CHURCH_HISTORY_WILL_REMEMBER_A_GREAT") : o.legacy >= 45 ? FL_I18N.L("CHURCH_HIS_PONTIFICATE_WILL_BE_REMEMBERED") : FL_I18N.L("CHURCH_HIS_PONTIFICATE_WAS_MARKED_BY"), R: r })}</p>`,
            ));
        }, 200);
      return setTimeout(() => clearInterval(i), 2e4), t;
    }
    return Ve.apply(this, arguments);
  }),
    (window.PAPAL.toggled = (e) => {
      e && S();
    }),
    Object.assign(window.PAPAL, {
      startVacancy: ke,
      runBallot: Ce,
      cvStep: Le,
      careerYear: ye,
      worldYear: ge,
      installPlayer: De,
      ordinationCard: de,
      bishopLetter: he,
      archbishopCard: pe,
      cardinalCardOffer: ue,
      becomeCardinal: me,
      graduationCard: ne,
      nextPhase: ce,
      semReject: q,
      becomeDeacon: le,
      finishNpcConclave: Ae,
      retireCard: Be,
      playerBase: we,
      firstAddress: je,
      conclave: () => S().conclave,
    });
  const Ne = [],
    ze = (e, a, t, o, i) => Ne.push({ id: e, stages: a, ico: t, title: o, ...i }),
    qe = (e) => {
      state.stats.Happiness = o(state.stats.Happiness + e);
    },
    Ge = (e) => {
      state.stats.Health = o(state.stats.Health + e);
    },
    Fe = (e) => {
      state.money = Math.max(0, state.money + e);
    },
    We = (e, a) => {
      e && (e.rel = o((e.rel ?? 50) + a));
    },
    Je = (e, a) => {
      const t = L();
      t[e] = o((t[e] ?? 50) + a);
    },
    Ue = (e) => chance(e),
    Ke = () => any(S().cardinals.filter((e) => e.alive && !e.pope)),
    _e = (e) => ({ name: C(e), look: e.look, g: "m", age: I(e) });
  function Qe() {
    const e = L();
    e.evSeen ||= {};
    const a = Ne.filter(
      (a) => a.stages.includes(e.stage) && (!a.cond || a.cond(e)) && !(e.evSeen[a.id] > state.age - 8),
    );
    return a.length ? any(a) : null;
  }
  function Xe(e) {
    const a = L();
    if (!a || state.dead) return;
    a.evSeen[e.id] = state.age;
    const t = e.who ? e.who(a) : {};
    jCard({
      tag: FL_I18N.L("CHURCH_CATHOLIC_CHURCH"),
      iconSrc: d(e.ico),
      title: e.title,
      person: t.person,
      lead: e.desc(a, t),
      surprise: !0,
      choices: e.ch(a, t).map(([a, t]) => [
        a,
        () => {
          const a = t();
          "string" == typeof a && (say(a), l(e.title, a));
        },
      ]),
    });
  }
  ze("exam", ["seminary"], "b-books", FL_I18N.L("CHURCH_A_DIFFICULT_EXAMINATION"), {
    desc: () =>
      FL_I18N.L("CHURCH_YOUR_SEMINARY_PROFESSOR_HAS_ANNOUNCED"),
    ch: (e) => [
      [
        FL_I18N.L("KID_EVENTS_STUDY_ALL_NIGHT"),
        () => (
          D("theo", 6),
          (e.prog = o(e.prog + 4)),
          (e.stress = o(e.stress + 15)),
          Ge(-2),
          FL_I18N.L("CHURCH_I_STUDIED_ALL_NIGHT_FOR")
        ),
      ],
      [
        FL_I18N.L("CHURCH_ASK_A_CLASSMATE_FOR_HELP"),
        () =>
          Ue(0.6)
            ? (D("theo", 3),
              (e.prog = o(e.prog + 3)),
              FL_I18N.L("CHURCH_A_CLASSMATE_HELPED_ME_STUDY"))
            : ((e.prog = o(e.prog + 1)),
              FL_I18N.L("CHURCH_I_STUDIED_WITH_A_CLASSMATE")),
      ],
      [
        FL_I18N.L("CHURCH_CHEAT_ON_THE_EXAMINATION"),
        () =>
          Ue(0.4)
            ? ((e.prog = o(e.prog + 4)),
              D("disc", -4),
              FL_I18N.L("CHURCH_I_CHEATED_ON_MY_THEOLOGY"))
            : (D("disc", -20),
              e.warnings++,
              We(e.instr, -15),
              FL_I18N.L("CHURCH_I_WAS_CAUGHT_CHEATING_ON")),
      ],
      [
        FL_I18N.L("CHURCH_ACCEPT_WHATEVER_GRADE_YOU_RECEIVE"),
        () => (
          (e.prog = o(e.prog + 2)),
          FL_I18N.L("CHURCH_I_TOOK_MY_THEOLOGY_EXAM")
        ),
      ],
    ],
  }),
    ze("faith", ["seminary"], "b-hands-pray", FL_I18N.L("CHURCH_A_QUESTION_OF_FAITH"), {
      desc: (e) =>
        FL_I18N.L("CHURCH_DURING_A_PRIVATE_MEETING_YOUR", { TITLE: e.instr.title }),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_EXPRESS_COMPLETE_CONFIDENCE"),
          () => (D("comm", 6), FL_I18N.L("CHURCH_I_TOLD_I_AM_CERTAIN", { TITLE: e.instr.title })),
        ],
        [
          FL_I18N.L("CHURCH_ADMIT_YOUR_DOUBTS"),
          () => (
            We(e.instr, 8),
            D("comm", -2),
            qe(2),
            FL_I18N.L("CHURCH_I_ADMITTED_MY_DOUBTS_TO", { TITLE: e.instr.title })
          ),
        ],
        [
          FL_I18N.L("CHURCH_ASK_FOR_MORE_TIME"),
          () => (D("comm", 1), FL_I18N.L("CHURCH_I_ASKED_FOR_MORE_TIME_2", { TITLE: e.instr.title })),
        ],
        [
          FL_I18N.L("CHURCH_LEAVE_THE_SEMINARY_2"),
          () => {
            oe();
          },
        ],
      ],
    }),
    ze("rival", ["seminary"], "b-face-mad", FL_I18N.L("CHURCH_SEMINARY_RIVAL"), {
      who: () => ({ n: `${uname("m")} ${any(LAST)}` }),
      desc: (e, a) =>
        FL_I18N.L("CHURCH_ANOTHER_SEMINARIAN_HAS_ACCUSED_YOU", { N: a.n }),
      ch: (e, a) => [
        [FL_I18N.L("CHURCH_IGNORE_HIM"), () => FL_I18N.L("CHURCH_I_IGNORED_S_ACCUSATIONS", { N: a.n })],
        [
          FL_I18N.L("MILEV_SEALS_CONFRONT_HIM_PRIVATELY"),
          () =>
            Ue(0.55)
              ? (D("rep", 2), FL_I18N.L("CHURCH_I_CONFRONTED_PRIVATELY_AND_WE", { N: a.n }))
              : (D("rep", -2), FL_I18N.L("CHURCH_I_CONFRONTED_AND_OUR_ARGUMENT", { N: a.n })),
        ],
        [FL_I18N.L("CHURCH_REPORT_HIS_BEHAVIOR"), () => (We(e.instr, 3), FL_I18N.L("CHURCH_I_REPORTED_S_BEHAVIOR_TO", { N: a.n }))],
        [
          FL_I18N.L("CHURCH_INSULT_HIM_PUBLICLY"),
          () => (
            D("rep", -6),
            D("disc", -6),
            FL_I18N.L("CHURCH_I_INSULTED_IN_FRONT_OF", { N: a.n })
          ),
        ],
      ],
    }),
    ze("notes", ["seminary"], "b-scroll", FL_I18N.L("CHURCH_FORBIDDEN_NOTES"), {
      desc: () =>
        FL_I18N.L("CHURCH_YOU_DISCOVER_THAT_ANOTHER_STUDENT"),
      ch: (e) => [
        [
          FL_I18N.L("MILEV_GENERAL_REPORT_HIM"),
          () => (We(e.instr, 6), D("rep", 2), FL_I18N.L("CHURCH_I_REPORTED_A_CLASSMATE_FOR")),
        ],
        [
          FL_I18N.L("CHURCH_WARN_HIM_PRIVATELY"),
          () => (D("rep", 1), FL_I18N.L("CHURCH_I_QUIETLY_WARNED_A_CLASSMATE")),
        ],
        [FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), () => FL_I18N.L("CHURCH_I_IGNORED_A_CLASSMATE_S")],
        [
          FL_I18N.L("CHURCH_USE_THE_NOTES_YOURSELF"),
          () =>
            Ue(0.5)
              ? ((e.prog = o(e.prog + 3)), D("disc", -4), FL_I18N.L("CHURCH_I_USED_A_CLASSMATE_S"))
              : (e.warnings++, D("disc", -15), FL_I18N.L("CHURCH_I_WAS_CAUGHT_USING_HIDDEN")),
        ],
      ],
    }),
    ze("silence", ["seminary"], "b-candle", FL_I18N.L("CHURCH_A_WEEK_OF_SILENCE"), {
      desc: () =>
        FL_I18N.L("CHURCH_THE_SEMINARY_IS_HOLDING_A"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_KEEP_THE_SILENCE_PERFECTLY"),
          () => (
            D("comm", 8),
            qe(-2),
            FL_I18N.L("CHURCH_I_KEPT_PERFECT_SILENCE_FOR")
          ),
        ],
        [
          FL_I18N.L("CHURCH_BREAK_IT_TO_COMFORT_A"),
          () => (
            D("comm", 3),
            We(e.instr, 2),
            FL_I18N.L("CHURCH_I_BROKE_THE_RETREAT_S")
          ),
        ],
        [
          FL_I18N.L("CHURCH_SNEAK_YOUR_PHONE"),
          () =>
            Ue(0.5)
              ? FL_I18N.L("CHURCH_I_SECRETLY_USED_MY_PHONE")
              : (D("disc", -10), FL_I18N.L("CHURCH_I_WAS_CAUGHT_USING_MY")),
        ],
        [FL_I18N.L("CHURCH_LEAVE_THE_RETREAT_EARLY"), () => (D("comm", -5), D("disc", -5), FL_I18N.L("CHURCH_I_LEFT_THE_SILENT_RETREAT"))],
      ],
    }),
    ze("curfew", ["seminary"], "b-face-thinking", FL_I18N.L("CHURCH_THE_RECTOR_S_RULES"), {
      desc: (e) =>
        FL_I18N.L("CHURCH_HAS_ORDERED_A_STRICT_10", { TITLE: e.instr.title }),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_OBEY_WITHOUT_COMPLAINT"),
          () => (D("disc", 5), FL_I18N.L("CHURCH_I_FOLLOWED_THE_NEW_SEMINARY")),
        ],
        [
          FL_I18N.L("CHURCH_RESPECTFULLY_OBJECT"),
          () =>
            Ue(0.5)
              ? (We(e.instr, 3),
                FL_I18N.L("CHURCH_I_RESPECTFULLY_OBJECTED_TO_THE"))
              : (We(e.instr, -4), FL_I18N.L("CHURCH_I_OBJECTED_TO_THE_NEW")),
        ],
        [
          FL_I18N.L("CHURCH_BREAK_CURFEW_ANYWAY"),
          () =>
            Ue(0.4)
              ? (qe(3), FL_I18N.L("CHURCH_I_BROKE_THE_SEMINARY_CURFEW"))
              : (D("disc", -12), e.warnings++, FL_I18N.L("CHURCH_I_WAS_CAUGHT_BREAKING_THE")),
        ],
      ],
    }),
    ze("homesick", ["seminary"], "b-family", FL_I18N.L("CHURCH_HOMESICK"), {
      desc: () =>
        FL_I18N.L("CHURCH_YOUR_FAMILY_CALLS_TO_SAY"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_VISIT_HOME_FOR_A_WEEKEND"),
          () => (
            qe(5),
            (state.parents || []).forEach((e) => We(e, 5)),
            (e.prog = o(e.prog - 1)),
            FL_I18N.L("CHURCH_I_WENT_HOME_TO_VISIT")
          ),
        ],
        [
          FL_I18N.L("CHURCH_WRITE_THEM_LONG_LETTERS"),
          () => ((state.parents || []).forEach((e) => We(e, 3)), FL_I18N.L("CHURCH_I_WROTE_LONG_LETTERS_TO")),
        ],
        [
          FL_I18N.L("CHURCH_STAY_FOCUSED_ON_FORMATION"),
          () => (D("comm", 3), qe(-3), FL_I18N.L("CHURCH_I_STAYED_AT_THE_SEMINARY")),
        ],
        [FL_I18N.L("CHURCH_CONSIDER_LEAVING"), () => (D("comm", -6), FL_I18N.L("CHURCH_I_SERIOUSLY_CONSIDERED_LEAVING_THE"))],
      ],
    }),
    ze("oldflame", ["seminary", "deacon"], "b-heart-broken", FL_I18N.L("CHURCH_AN_OLD_FLAME"), {
      who: () => ({ n: uname("f") }),
      desc: (e, a) =>
        FL_I18N.L("CHURCH_SOMEONE_YOU_DATED_YEARS_AGO", { N: a.n }),
      ch: (e, a) => [
        [FL_I18N.L("MILEV_GENERAL_POLITELY_DECLINE"), () => (D("comm", 4), FL_I18N.L("CHURCH_I_POLITELY_DECLINED_TO_MEET", { N: a.n }))],
        [
          FL_I18N.L("CHURCH_MEET_AS_FRIENDS"),
          () =>
            Ue(0.7)
              ? (qe(2), FL_I18N.L("CHURCH_I_MET_FOR_COFFEE_AS", { N: a.n }))
              : (D("comm", -6), FL_I18N.L("CHURCH_I_MET_FOR_COFFEE_AND", { N: a.n })),
        ],
        [FL_I18N.L("DEATH_AND_IGNORE_THE_MESSAGE"), () => FL_I18N.L("CHURCH_I_IGNORED_S_MESSAGE", { N: a.n })],
        [
          FL_I18N.L("CHURCH_TELL_YOUR_SPIRITUAL_DIRECTOR"),
          () => (
            We(e.instr, 4),
            D("comm", 3),
            FL_I18N.L("CHURCH_I_TOLD_MY_SPIRITUAL_DIRECTOR")
          ),
        ],
      ],
    }),
    ze("summer", ["seminary"], "b-hospital", FL_I18N.L("CHURCH_PASTORAL_SUMMER"), {
      desc: () =>
        FL_I18N.L("CHURCH_THE_RECTOR_ASSIGNS_YOU_TO"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_THE_RURAL_PARISH"),
          () => (D("pub", 4), D("comm", 3), FL_I18N.L("CHURCH_I_SPENT_THE_SUMMER_SERVING")),
        ],
        [
          FL_I18N.L("CHURCH_THE_HOSPITAL"),
          () => (D("rep", 3), qe(-2), D("comm", 4), FL_I18N.L("CHURCH_I_SPENT_THE_SUMMER_AS")),
        ],
        [
          FL_I18N.L("CHURCH_ASK_TO_STAY_AND_STUDY"),
          () => (D("theo", 4), We(e.instr, -3), FL_I18N.L("CHURCH_I_ASKED_TO_SPEND_THE")),
        ],
      ],
    }),
    ze("latinoral", ["seminary"], "b-scroll", FL_I18N.L("CHURCH_LATIN_ORAL_EXAM"), {
      desc: () =>
        FL_I18N.L("CHURCH_YOUR_LATIN_PROFESSOR_ASKS_YOU"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_TRANSLATE_CAREFULLY"),
          () =>
            e.theo + rint(-20, 30) > 45
              ? (D("theo", 3), FL_I18N.L("CHURCH_I_TRANSLATED_A_PASSAGE_OF"))
              : (qe(-3), FL_I18N.L("CHURCH_I_STUMBLED_THROUGH_A_LATIN")),
        ],
        [
          FL_I18N.L("CHURCH_ADMIT_YOU_ARE_UNPREPARED"),
          () => (We(e.instr, -2), FL_I18N.L("CHURCH_I_ADMITTED_I_HADN_T")),
        ],
        [
          FL_I18N.L("CHURCH_MAKE_A_JOKE_IN_LATIN"),
          () =>
            Ue(0.5)
              ? (D("rep", 3),
                qe(3),
                FL_I18N.L("CHURCH_I_MADE_A_JOKE_IN"))
              : (D("disc", -4), FL_I18N.L("CHURCH_MY_LATIN_JOKE_FELL_FLAT")),
        ],
      ],
    }),
    ze("brother", ["seminary"], "b-face-thinking", FL_I18N.L("CHURCH_A_BROTHER_LEAVES"), {
      who: () => ({ n: `${uname("m")}` }),
      desc: (e, a) =>
        FL_I18N.L("CHURCH_YOUR_CLOSEST_FRIEND_IN_THE", { N: a.n }),
      ch: (e, a) => [
        [FL_I18N.L("CHURCH_SUPPORT_HIS_DECISION"), () => (qe(-3), FL_I18N.L("CHURCH_I_SUPPORTED_MY_FRIEND_WHEN", { N: a.n }))],
        [
          FL_I18N.L("CHURCH_TRY_TO_CHANGE_HIS_MIND"),
          () =>
            Ue(0.3)
              ? FL_I18N.L("CHURCH_I_CONVINCED_TO_STAY_AT", { N: a.n })
              : (qe(-4), FL_I18N.L("CHURCH_I_TRIED_TO_TALK_OUT", { N: a.n })),
        ],
        [
          FL_I18N.L("CHURCH_QUESTION_YOUR_OWN_VOCATION"),
          () => (D("comm", -5), FL_I18N.L("CHURCH_WHEN_LEFT_THE_SEMINARY_I", { N: a.n })),
        ],
      ],
    }),
    ze("plagiarism", ["seminary"], "b-pencil", FL_I18N.L("CHURCH_A_SUSPICIOUS_ESSAY"), {
      desc: () =>
        FL_I18N.L("CHURCH_YOUR_PROFESSOR_BELIEVES_PARTS_OF"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_SHOW_YOUR_NOTES_AND_DRAFTS"),
          () =>
            Ue(0.75)
              ? (We(e.instr, 3), FL_I18N.L("CHURCH_I_PROVED_MY_ESSAY_WAS"))
              : ((e.prog = o(e.prog - 3)), FL_I18N.L("CHURCH_EVEN_WITH_MY_NOTES_THE")),
        ],
        [
          FL_I18N.L("CHURCH_REWRITE_THE_ESSAY"),
          () => (
            D("theo", 3), (e.prog = o(e.prog + 1)), FL_I18N.L("CHURCH_I_REWROTE_MY_ESSAY_ON")
          ),
        ],
        [
          FL_I18N.L("CHURCH_ARGUE_ANGRILY"),
          () => (D("disc", -6), We(e.instr, -5), FL_I18N.L("CHURCH_I_ARGUED_ANGRILY_WITH_MY")),
        ],
      ],
    }),
    ze("mission", ["seminary"], "b-airplane", FL_I18N.L("CHURCH_MISSION_TRIP"), {
      desc: () =>
        FL_I18N.L("CHURCH_THE_SEMINARY_IS_SENDING_A", { ANY: any(["Peru", "Kenya", FL_I18N.L("RELATIONSHIPS_AND_THE_PHILIPPINES"), "Haiti", "Guatemala"]) }),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_VOLUNTEER_TO_GO"),
          () =>
            Ue(0.85)
              ? (D("pub", 5), D("comm", 5), qe(4), FL_I18N.L("CHURCH_I_WENT_ON_A_MISSION"))
              : (Ge(-8), D("comm", 4), FL_I18N.L("CHURCH_I_WENT_ON_A_MISSION_2")),
        ],
        [
          FL_I18N.L("CHURCH_STAY_BEHIND_AND_STUDY"),
          () => (D("theo", 3), FL_I18N.L("CHURCH_I_STAYED_BEHIND_TO_STUDY")),
        ],
        [FL_I18N.L("CHURCH_RAISE_MONEY_FOR_IT"), () => (D("pub", 3), FL_I18N.L("CHURCH_I_RAISED_MONEY_FOR_THE"))],
      ],
    }),
    ze("nerves", ["deacon"], "b-mic", FL_I18N.L("CHURCH_FIRST_HOMILY_NERVES"), {
      desc: () => FL_I18N.L("CHURCH_YOU_ARE_PREACHING_YOUR_FIRST"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_WRITE_IT_OUT_WORD_FOR"),
          () => (D("speak", 3), FL_I18N.L("CHURCH_I_WROTE_MY_FIRST_HOMILY")),
        ],
        [
          FL_I18N.L("CHURCH_SPEAK_FROM_THE_HEART"),
          () =>
            e.speak + rint(-25, 30) > 45
              ? (D("speak", 5), D("pub", 3), FL_I18N.L("CHURCH_I_PREACHED_MY_FIRST_HOMILY"))
              : (qe(-4), FL_I18N.L("CHURCH_I_TRIED_TO_PREACH_FROM")),
        ],
        [
          FL_I18N.L("CHURCH_ASK_THE_PASTOR_FOR_ADVICE"),
          () => (D("speak", 2), We(e.sup, 2), FL_I18N.L("CHURCH_I_ASKED_MY_PASTOR_FOR")),
        ],
      ],
    }),
    ze("mixup", ["deacon", "priest"], "b-dove", FL_I18N.L("CHURCH_A_BAPTISM_MIX_UP"), {
      desc: () =>
        FL_I18N.L("CHURCH_TWO_FAMILIES_ARRIVE_FOR_BAPTISMS"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_BAPTIZE_BOTH_BABIES_TOGETHER"),
          () => (D("pub", 3), FL_I18N.L("CHURCH_I_BAPTIZED_TWO_BABIES_IN")),
        ],
        [
          FL_I18N.L("CHURCH_HONOR_THE_FIRST_BOOKING"),
          () => (D("pub", -1), FL_I18N.L("CHURCH_I_HONORED_THE_FIRST_BOOKING")),
        ],
        [
          FL_I18N.L("CHURCH_BLAME_THE_PARISH_OFFICE"),
          () => (D("rep", -2), FL_I18N.L("CHURCH_I_BLAMED_THE_PARISH_OFFICE")),
        ],
      ],
    }),
    ze("rehearsal", ["deacon", "priest"], "b-family", FL_I18N.L("CHURCH_WEDDING_WISHES"), {
      desc: () =>
        FL_I18N.L("CHURCH_A_COUPLE_WANTS_THEIR_WEDDING"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_ALLOW_THE_DOG_NOT_THE"),
          () => (D("pub", 2), FL_I18N.L("CHURCH_I_LET_A_COUPLE_S")),
        ],
        [
          FL_I18N.L("CHURCH_ALLOW_BOTH"),
          () =>
            Ue(0.6)
              ? (D("pub", 4), FL_I18N.L("CHURCH_I_LET_A_COUPLE_HAVE"))
              : (We(e.sup, -5), FL_I18N.L("CHURCH_MY_BISHOP_HEARD_ABOUT_THE")),
        ],
        [FL_I18N.L("CHURCH_REFUSE_BOTH"), () => (D("rep", 1), D("pub", -2), FL_I18N.L("CHURCH_I_REFUSED_A_COUPLE_S"))],
      ],
    }),
    ze("sermon", ["priest"], "b-mic", FL_I18N.L("CHURCH_AN_UNFORGETTABLE_SERMON"), {
      desc: () =>
        FL_I18N.L("CHURCH_YOUR_SUNDAY_SERMON_HAS_DRAWN"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_THANK_THEM_HUMBLY"),
          () => (D("rep", 4), D("pub", 3), FL_I18N.L("CHURCH_I_HUMBLY_THANKED_PARISHIONERS_WHO")),
        ],
        [
          FL_I18N.L("CHURCH_TAKE_PERSONAL_CREDIT"),
          () => (D("pub", 1), D("rep", -3), FL_I18N.L("CHURCH_I_TOOK_PERSONAL_CREDIT_FOR")),
        ],
        [
          FL_I18N.L("CHURCH_INVITE_THEM_TO_VOLUNTEER"),
          () => (D("pub", 5), FL_I18N.L("CHURCH_I_INVITED_PARISHIONERS_WHO_LIKED")),
        ],
        [FL_I18N.L("CHURCH_DISMISS_THE_COMPLIMENTS"), () => (D("pub", -1), FL_I18N.L("CHURCH_I_BRUSHED_OFF_COMPLIMENTS_ABOUT"))],
      ],
    }),
    ze("donation", ["priest"], "b-money-bag", FL_I18N.L("CHURCH_A_GENEROUS_DONATION"), {
      desc: () =>
        FL_I18N.L("CHURCH_A_WEALTHY_PARISHIONER_HAS_OFFERED", { USD: usd(localPrice(1e4 * rint(5, 30))) }),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_ACCEPT_THE_CONDITIONS"),
          () => (
            (e.funds = o((e.funds ?? 50) + 12)),
            D("pub", -3),
            FL_I18N.L("CHURCH_I_ACCEPTED_A_DONATION_THAT")
          ),
        ],
        [
          FL_I18N.L("CHURCH_REQUEST_A_CHARITABLE_ALLOCATION"),
          () =>
            Ue(0.5)
              ? (D("pub", 5),
                (e.funds = o((e.funds ?? 50) + 8)),
                FL_I18N.L("CHURCH_THE_DONOR_AGREED_TO_GIVE"))
              : FL_I18N.L("CHURCH_THE_DONOR_REFUSED_TO_GIVE"),
        ],
        [
          FL_I18N.L("CHURCH_REFUSE_THE_DONATION"),
          () => (D("rep", 2), FL_I18N.L("CHURCH_I_REFUSED_A_DONATION_WITH")),
        ],
        [
          FL_I18N.L("CHURCH_ASK_THE_BISHOP_FOR_ADVICE"),
          () => (We(e.sup, 3), FL_I18N.L("CHURCH_I_ASKED_FOR_ADVICE_ABOUT", { TITLE: e.sup.title })),
        ],
      ],
    }),
    ze("angry", ["priest"], "b-face-mad", FL_I18N.L("CHURCH_AN_ANGRY_PARISHIONER"), {
      desc: () =>
        FL_I18N.L("CHURCH_A_PARISHIONER_CONFRONTS_YOU_AFTER"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_APOLOGIZE_SINCERELY"),
          () => (D("pub", 2), FL_I18N.L("CHURCH_I_APOLOGIZED_TO_A_PARISHIONER")),
        ],
        [
          FL_I18N.L("CHURCH_EXPLAIN_YOUR_POSITION"),
          () =>
            e.speak + rint(-30, 30) > 50
              ? (D("pub", 3), FL_I18N.L("CHURCH_I_EXPLAINED_MY_SERMON_AND"))
              : (D("pub", -2), FL_I18N.L("CHURCH_I_TRIED_TO_EXPLAIN_MY")),
        ],
        [FL_I18N.L("CHURCH_REFUSE_TO_APOLOGIZE"), () => (D("pub", -3), FL_I18N.L("CHURCH_I_REFUSED_TO_APOLOGIZE_FOR"))],
        [
          FL_I18N.L("CHURCH_ASK_THEM_TO_LEAVE"),
          () => (
            D("pub", -6),
            D("rep", -2),
            FL_I18N.L("CHURCH_I_ASKED_AN_ANGRY_PARISHIONER")
          ),
        ],
      ],
    }),
    ze("hospital", ["priest"], "b-hospital", FL_I18N.L("CHURCH_A_HOSPITAL_VISIT"), {
      desc: () =>
        FL_I18N.L("CHURCH_A_LOCAL_HOSPITAL_HAS_REQUESTED"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_VISIT_IMMEDIATELY"),
          () => (D("rep", 4), D("pub", 2), qe(-1), FL_I18N.L("CHURCH_I_RUSHED_TO_THE_HOSPITAL")),
        ],
        [
          FL_I18N.L("CHURCH_ARRANGE_A_LATER_VISIT"),
          () =>
            Ue(0.7)
              ? FL_I18N.L("CHURCH_I_VISITED_THE_PATIENT_IN")
              : (qe(-5), FL_I18N.L("CHURCH_I_ARRANGED_TO_VISIT_THE")),
        ],
        [FL_I18N.L("CHURCH_ASK_ANOTHER_PRIEST_TO_VISIT"), () => FL_I18N.L("CHURCH_I_ASKED_ANOTHER_PRIEST_TO")],
        [FL_I18N.L("MILEV_GENERAL_REFUSE"), () => (D("rep", -6), FL_I18N.L("CHURCH_I_REFUSED_TO_VISIT_A"))],
      ],
    }),
    ze("crisis", ["priest"], "b-heart-broken", FL_I18N.L("CHURCH_A_CRISIS_OF_CONFIDENCE"), {
      desc: () =>
        FL_I18N.L("CHURCH_AFTER_SEVERAL_EXHAUSTING_MONTHS_OF"),
      ch: (e) => [
        [FL_I18N.L("CHURCH_TAKE_TIME_TO_REST"), () => ((e.stress = o(e.stress - 25)), qe(4), FL_I18N.L("CHURCH_I_TOOK_TIME_OFF_TO"))],
        [
          FL_I18N.L("CHURCH_CONSULT_YOUR_BISHOP"),
          () =>
            Ue(0.6)
              ? (We(e.sup, 4), qe(5), FL_I18N.L("CHURCH_HELPED_ME_FIND_MY_FOOTING", { TITLE: e.sup.title }))
              : FL_I18N.L("CHURCH_LISTENED_BUT_DID_NOT_HAVE", { TITLE: e.sup.title }),
        ],
        [
          FL_I18N.L("CHURCH_CONTINUE_WORKING"),
          () => ((e.stress = o(e.stress + 15)), qe(-4), FL_I18N.L("CHURCH_I_KEPT_WORKING_THROUGH_MY")),
        ],
        [
          FL_I18N.L("CHURCH_REQUEST_LEAVE_FROM_MINISTRY"),
          () => ((e.leave = state.age + 1), D("rep", -2), qe(6), FL_I18N.L("CHURCH_I_REQUESTED_A_YEAR_S")),
        ],
      ],
    }),
    ze("controversy", ["priest"], "b-newspaper", FL_I18N.L("CHURCH_LOCAL_CONTROVERSY"), {
      cond: (e) => e.pastor,
      desc: () =>
        FL_I18N.L("CHURCH_A_LOCAL_NEWSPAPER_HAS_PUBLISHED"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_RELEASE_TRANSPARENT_FINANCIAL_RECORDS"),
          () =>
            (e.funds ?? 50) > 35
              ? (D("pub", 6), FL_I18N.L("CHURCH_I_RELEASED_THE_PARISH_S"))
              : (D("pub", -6),
                e.scandals++,
                FL_I18N.L("CHURCH_I_RELEASED_THE_PARISH_S_2")),
        ],
        [
          FL_I18N.L("CHURCH_HOLD_A_MEETING_WITH_PARISHIONERS"),
          () =>
            Ue(0.6)
              ? (D("pub", 3), FL_I18N.L("CHURCH_I_HELD_A_PARISH_MEETING"))
              : FL_I18N.L("CHURCH_THE_PARISH_MEETING_TURNED_INTO"),
        ],
        [FL_I18N.L("CHURCH_REFUSE_TO_COMMENT"), () => (D("pub", -5), FL_I18N.L("CHURCH_I_REFUSED_TO_COMMENT_ON"))],
        [
          FL_I18N.L("CHURCH_ASK_THE_DIOCESE_TO_RESPOND"),
          () => (We(e.sup, -2), FL_I18N.L("CHURCH_I_LET_THE_DIOCESE_ANSWER")),
        ],
      ],
    }),
    ze("festival", ["priest"], "b-bread", FL_I18N.L("CHURCH_PARISH_FESTIVAL"), {
      desc: () =>
        FL_I18N.L("CHURCH_THE_PARISH_FESTIVAL_IS_THIS"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_RUN_THE_RAFFLE_YOURSELF"),
          () =>
            Ue(0.7)
              ? ((e.funds = o((e.funds ?? 50) + 6)),
                D("pub", 3),
                FL_I18N.L("CHURCH_I_RAN_THE_PARISH_RAFFLE"))
              : FL_I18N.L("CHURCH_I_RAN_THE_PARISH_RAFFLE_2"),
        ],
        [
          FL_I18N.L("CHURCH_WORK_THE_GRILL"),
          () => (D("pub", 4), qe(3), FL_I18N.L("CHURCH_I_FLIPPED_BURGERS_AT_THE")),
        ],
        [
          FL_I18N.L("CHURCH_LET_THE_VOLUNTEERS_HANDLE_IT"),
          () => (D("pub", -1), FL_I18N.L("CHURCH_I_LET_THE_VOLUNTEERS_RUN")),
        ],
      ],
    }),
    ze("roof", ["priest"], "b-church", FL_I18N.L("CHURCH_THE_LEAKING_ROOF"), {
      desc: () =>
        FL_I18N.L("CHURCH_RAIN_IS_POURING_THROUGH_THE", { USD: usd(localPrice(85e3)) }),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_LAUNCH_A_FUNDRAISING_CAMPAIGN"),
          () =>
            Ue(0.55 + e.pub / 300)
              ? (D("pub", 4), FL_I18N.L("CHURCH_PARISHIONERS_RAISED_ENOUGH_MONEY_TO"))
              : FL_I18N.L("CHURCH_THE_ROOF_FUNDRAISER_FELL_SHORT"),
        ],
        [
          FL_I18N.L("CHURCH_ASK_THE_DIOCESE_FOR_HELP"),
          () =>
            Ue(0.5)
              ? (We(e.sup, 1), FL_I18N.L("CHURCH_THE_DIOCESE_PAID_TO_FIX"))
              : (We(e.sup, -2), FL_I18N.L("CHURCH_THE_DIOCESE_SAID_IT_HAD")),
        ],
        [
          FL_I18N.L("CHURCH_PATCH_IT_YOURSELF"),
          () =>
            Ue(0.4)
              ? (qe(3), FL_I18N.L("CHURCH_I_CLIMBED_UP_AND_PATCHED"))
              : (Ge(-12), FL_I18N.L("CHURCH_I_FELL_OFF_THE_CHURCH")),
        ],
      ],
    }),
    ze("youth", ["priest"], "b-family", FL_I18N.L("CHURCH_THE_YOUTH_GROUP"), {
      desc: () =>
        FL_I18N.L("CHURCH_ONLY_THREE_TEENAGERS_SHOWED_UP"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_START_A_BASKETBALL_NIGHT"),
          () => (D("pub", 4), FL_I18N.L("CHURCH_I_STARTED_A_PARISH_BASKETBALL")),
        ],
        [FL_I18N.L("CHURCH_LET_IT_END"), () => (D("pub", -2), FL_I18N.L("CHURCH_I_LET_THE_PARISH_YOUTH"))],
        [
          FL_I18N.L("CHURCH_BRING_IN_A_GUEST_SPEAKER"),
          () =>
            Ue(0.5)
              ? (D("pub", 3), FL_I18N.L("CHURCH_A_GUEST_SPEAKER_DREW_A"))
              : FL_I18N.L("CHURCH_THE_GUEST_SPEAKER_WAS_SO"),
        ],
      ],
    }),
    ze("seal", ["priest", "bishop"], "b-prayer-beads", FL_I18N.L("CHURCH_THE_SEAL_OF_CONFESSION"), {
      desc: () =>
        FL_I18N.L("CHURCH_A_POLICE_DETECTIVE_ASKS_YOU"),
      ch: (e) => [
        [
          FL_I18N.L("MILEV_GREENBERETS_REFUSE_FIRMLY"),
          () => (D("rep", 5), D("pub", -1), FL_I18N.L("CHURCH_I_REFUSED_TO_BREAK_THE")),
        ],
        [
          FL_I18N.L("CHURCH_ENCOURAGE_THE_SUSPECT_TO_TURN"),
          () =>
            Ue(0.4)
              ? (D("pub", 4),
                FL_I18N.L("CHURCH_WITHOUT_BREAKING_THE_SEAL_I"))
              : FL_I18N.L("CHURCH_I_URGED_A_PENITENT_TO"),
        ],
        [
          FL_I18N.L("CHURCH_CONSULT_A_CANON_LAWYER"),
          () => (D("theo", 2), FL_I18N.L("CHURCH_I_CONSULTED_A_CANON_LAWYER")),
        ],
      ],
    }),
    ze("choir", ["priest"], "b-mic", FL_I18N.L("CHURCH_THE_CHOIR_DIRECTOR_QUITS"), {
      desc: () =>
        FL_I18N.L("CHURCH_YOUR_CHOIR_DIRECTOR_OF_30"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_LEAD_THE_SINGING_YOURSELF"),
          () =>
            Ue(0.5)
              ? (D("pub", 3), qe(2), FL_I18N.L("CHURCH_I_LED_THE_SINGING_AT"))
              : FL_I18N.L("CHURCH_I_LED_THE_SINGING_AT_2"),
        ],
        [
          FL_I18N.L("CHURCH_MEDIATE_BETWEEN_THEM"),
          () =>
            Ue(0.55)
              ? (D("rep", 3), FL_I18N.L("CHURCH_I_MADE_PEACE_BETWEEN_THE"))
              : FL_I18N.L("CHURCH_MY_ATTEMPT_TO_MAKE_PEACE"),
        ],
        [FL_I18N.L("CHURCH_HIRE_A_NEW_DIRECTOR"), () => ((e.funds = o((e.funds ?? 50) - 4)), FL_I18N.L("CHURCH_I_HIRED_A_NEW_CHOIR"))],
      ],
    }),
    ze("celeb", ["priest"], "b-family", FL_I18N.L("CHURCH_A_CELEBRITY_WEDDING"), {
      desc: () =>
        FL_I18N.L("CHURCH_A_FAMOUS_ACTOR_WANTS_TO"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_AGREE_TO_A_PRIVATE_CEREMONY"),
          () => (
            (e.funds = o((e.funds ?? 50) + 10)),
            D("pub", -3),
            FL_I18N.L("CHURCH_I_MARRIED_A_FAMOUS_ACTOR")
          ),
        ],
        [
          FL_I18N.L("CHURCH_INSIST_THE_CHURCH_STAYS_OPEN"),
          () => (D("rep", 3), FL_I18N.L("CHURCH_I_TOLD_A_FAMOUS_ACTOR")),
        ],
        [
          FL_I18N.L("CHURCH_TURN_THEM_AWAY"),
          () => (D("pub", -1), FL_I18N.L("CHURCH_I_TURNED_AWAY_A_FAMOUS")),
        ],
      ],
    }),
    ze("midnight", ["priest"], "b-candle", FL_I18N.L("CHURCH_MIDNIGHT_MASS"), {
      desc: () =>
        FL_I18N.L("CHURCH_IT_S_CHRISTMAS_EVE_THE"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_WELCOME_THEM_WARMLY"),
          () => (D("pub", 5), FL_I18N.L("CHURCH_I_WARMLY_WELCOMED_EVERYONE_AT")),
        ],
        [
          FL_I18N.L("CHURCH_GENTLY_REMIND_THEM_TO_COME"),
          () => (D("pub", 2), FL_I18N.L("CHURCH_I_GENTLY_INVITED_THE_CHRISTMAS")),
        ],
        [
          FL_I18N.L("CHURCH_SCOLD_THEM_FOR_ONLY_COMING"),
          () => (D("pub", -6), FL_I18N.L("CHURCH_I_SCOLDED_THE_ONCE_A")),
        ],
      ],
    }),
    ze("exorcism", ["priest"], "b-latin-cross", FL_I18N.L("CHURCH_A_STRANGE_REQUEST"), {
      desc: () =>
        FL_I18N.L("CHURCH_A_FRIGHTENED_FAMILY_INSISTS_THEIR"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_REFER_THEM_TO_THE_DIOCESAN"),
          () => (D("rep", 3), FL_I18N.L("CHURCH_I_REFERRED_A_FRIGHTENED_FAMILY")),
        ],
        [
          FL_I18N.L("CHURCH_SUGGEST_A_DOCTOR_FIRST"),
          () => (
            D("rep", 2),
            D("pub", 2),
            FL_I18N.L("CHURCH_I_URGED_A_FAMILY_TO")
          ),
        ],
        [
          FL_I18N.L("CHURCH_TRY_IT_YOURSELF"),
          () => (D("rep", -6), FL_I18N.L("CHURCH_I_TRIED_TO_PERFORM_AN")),
        ],
      ],
    }),
    ze("interfaith", ["priest", "bishop", "archbishop"], "b-handshake", FL_I18N.L("CHURCH_AN_INTERFAITH_INVITATION"), {
      desc: () =>
        FL_I18N.L("CHURCH_THE_LOCAL_INVITES_YOU_TO", { ANY: any(["imam", "rabbi", FL_I18N.L("CHURCH_LUTHERAN_PASTOR"), FL_I18N.L("CHURCH_HINDU_TEMPLE_PRIEST")]) }),
      ch: (e) => [
        [FL_I18N.L("CHURCH_ACCEPT_AND_SPEAK"), () => (D("pub", 5), FL_I18N.L("CHURCH_I_SPOKE_AT_AN_INTERFAITH"))],
        [FL_I18N.L("CHURCH_ATTEND_BUT_DON_T_SPEAK"), () => (D("pub", 2), FL_I18N.L("CHURCH_I_ATTENDED_AN_INTERFAITH_GATHERING"))],
        [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), () => (D("pub", -2), FL_I18N.L("CHURCH_I_DECLINED_AN_INVITATION_TO"))],
      ],
    }),
    ze("vocation", ["priest"], "rank-seminarian", FL_I18N.L("CHURCH_A_YOUNG_VOCATION"), {
      desc: () =>
        FL_I18N.L("CHURCH_A_TEENAGER_FROM_YOUR_PARISH"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_ENCOURAGE_HIM"),
          () => (D("rep", 4), FL_I18N.L("CHURCH_I_ENCOURAGED_A_TEENAGER_WHO")),
        ],
        [
          FL_I18N.L("CHURCH_TELL_HIM_TO_FINISH_SCHOOL"),
          () => (D("rep", 1), FL_I18N.L("CHURCH_I_TOLD_A_TEENAGER_TO")),
        ],
        [
          FL_I18N.L("CHURCH_TALK_TO_HIS_PARENTS"),
          () =>
            Ue(0.5)
              ? (D("pub", 3), FL_I18N.L("CHURCH_I_TALKED_TO_A_TEENAGER"))
              : (D("pub", -2),
                FL_I18N.L("CHURCH_A_TEENAGER_S_PARENTS_WERE")),
        ],
      ],
    }),
    ze("missing", ["priest"], "b-money-bag", FL_I18N.L("FAMILY_EVENTS_MISSING_MONEY"), {
      desc: () =>
        FL_I18N.L("CHURCH_THE_WEEKLY_COLLECTION_IS_SHORT"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_SPEAK_TO_HER_PRIVATELY"),
          () =>
            Ue(0.6)
              ? (D("rep", 3),
                FL_I18N.L("CHURCH_THE_PARISH_SECRETARY_CONFESSED_TO"))
              : FL_I18N.L("CHURCH_THE_PARISH_SECRETARY_DENIED_EVERYTHING"),
        ],
        [FL_I18N.L("WORK_EVENTS_CALL_THE_POLICE"), () => (D("pub", -2), FL_I18N.L("CHURCH_I_CALLED_THE_POLICE_ABOUT"))],
        [
          FL_I18N.L("CHURCH_COVER_THE_LOSS_QUIETLY"),
          () => (
            Fe(-localPrice(1500)), FL_I18N.L("CHURCH_I_QUIETLY_COVERED_THE_MISSING")
          ),
        ],
      ],
    });
  const Ze = ["bishop", "archbishop"];
  ze("debt", Ze, "b-classical-building", FL_I18N.L("CHURCH_A_DIOCESE_IN_DEBT"), {
    desc: () =>
      FL_I18N.L("CHURCH_FINANCIAL_REPORTS_REVEAL_THAT_SEVERAL"),
    ch: (e) => [
      [
        FL_I18N.L("CHURCH_REDUCE_UNNECESSARY_SPENDING"),
        () => (
          (e.funds = o((e.funds ?? 50) + 10)),
          (e.morale = o((e.morale ?? 50) - 4)),
          FL_I18N.L("CHURCH_I_CUT_UNNECESSARY_SPENDING_IN")
        ),
      ],
      [
        FL_I18N.L("CHURCH_ORGANIZE_FUNDRAISING"),
        () =>
          Ue(0.5 + e.pub / 250)
            ? ((e.funds = o((e.funds ?? 50) + 12)),
              D("pub", 3),
              FL_I18N.L("CHURCH_A_DIOCESE_WIDE_FUNDRAISING_CAMPAIGN"))
            : FL_I18N.L("CHURCH_OUR_FUNDRAISING_CAMPAIGN_BROUGHT_IN"),
      ],
      [
        FL_I18N.L("CHURCH_REQUEST_VATICAN_ASSISTANCE"),
        () =>
          Ue(0.35)
            ? ((e.funds = o((e.funds ?? 50) + 15)), FL_I18N.L("CHURCH_THE_VATICAN_SENT_EMERGENCY_FUNDS"))
            : (D("infl", -2), FL_I18N.L("CHURCH_THE_VATICAN_TOLD_ME_TO")),
      ],
      [
        FL_I18N.L("CHURCH_IGNORE_THE_PROBLEM"),
        () => ((e.funds = o((e.funds ?? 50) - 10)), D("rep", -4), FL_I18N.L("CHURCH_I_IGNORED_MY_DIOCESE_S")),
      ],
    ],
  }),
    ze("priests", Ze, "b-handshake", FL_I18N.L("CHURCH_DISAGREEMENT_AMONG_PRIESTS"), {
      desc: () =>
        FL_I18N.L("CHURCH_TWO_PRIESTS_IN_YOUR_DIOCESE"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_MEDIATE_THE_DISAGREEMENT"),
          () =>
            Ue(0.6)
              ? ((e.morale = o((e.morale ?? 50) + 6)),
                FL_I18N.L("CHURCH_I_MEDIATED_BETWEEN_TWO_FEUDING"))
              : FL_I18N.L("CHURCH_MY_MEDIATION_BETWEEN_TWO_FEUDING"),
        ],
        [
          FL_I18N.L("CHURCH_REASSIGN_ONE_PRIEST"),
          () => (
            (e.morale = o((e.morale ?? 50) - 2)), FL_I18N.L("CHURCH_I_REASSIGNED_ONE_OF_TWO")
          ),
        ],
        [
          FL_I18N.L("CHURCH_ISSUE_FORMAL_WARNINGS"),
          () => (
            D("rep", 2),
            (e.morale = o((e.morale ?? 50) - 5)),
            FL_I18N.L("CHURCH_I_ISSUED_FORMAL_WARNINGS_TO")
          ),
        ],
        [
          FL_I18N.L("KID_EVENTS_IGNORE_THEM"),
          () => (
            (e.morale = o((e.morale ?? 50) - 6)), FL_I18N.L("CHURCH_I_IGNORED_TWO_FEUDING_PRIESTS")
          ),
        ],
      ],
    }),
    ze("intlinvite", Ze, "b-earth", FL_I18N.L("CHURCH_AN_INTERNATIONAL_INVITATION"), {
      desc: () =>
        FL_I18N.L("CHURCH_YOU_HAVE_BEEN_INVITED_TO"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_ATTEND_AND_DELIVER_A_SPEECH"),
          () =>
            e.speak + rint(-20, 30) > 50
              ? (D("infl", 6),
                D("pub", 2),
                FL_I18N.L("CHURCH_I_GAVE_A_WELL_RECEIVED"))
              : (D("infl", 1), FL_I18N.L("CHURCH_MY_SPEECH_AT_THE_INTERNATIONAL")),
        ],
        [FL_I18N.L("CHURCH_ATTEND_QUIETLY"), () => (D("infl", 3), FL_I18N.L("CHURCH_I_ATTENDED_AN_INTERNATIONAL_GATHERING_2"))],
        [FL_I18N.L("CHURCH_SEND_A_REPRESENTATIVE"), () => FL_I18N.L("CHURCH_I_SENT_A_REPRESENTATIVE_TO")],
        [
          FL_I18N.L("MILEV_GREENBERETS_DECLINE"),
          () => (D("infl", -2), FL_I18N.L("CHURCH_I_DECLINED_AN_INVITATION_TO_2")),
        ],
      ],
    }),
    ze("closing", Ze, "b-church", FL_I18N.L("CHURCH_CLOSING_A_PARISH"), {
      desc: () =>
        FL_I18N.L("CHURCH_ATTENDANCE_AT_PARISH_HAS_FALLEN", { ANY: any(R) }),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_CLOSE_IT"),
          () => (
            (e.funds = o((e.funds ?? 50) + 8)),
            D("pub", -6),
            FL_I18N.L("CHURCH_I_CLOSED_A_DYING_PARISH")
          ),
        ],
        [
          FL_I18N.L("CHURCH_MERGE_IT_WITH_A_NEIGHBOR"),
          () => (
            (e.funds = o((e.funds ?? 50) + 4)),
            D("pub", -2),
            FL_I18N.L("CHURCH_I_MERGED_A_DYING_PARISH")
          ),
        ],
        [
          FL_I18N.L("CHURCH_KEEP_IT_OPEN"),
          () => ((e.funds = o((e.funds ?? 50) - 6)), D("pub", 3), FL_I18N.L("CHURCH_I_KEPT_A_STRUGGLING_PARISH")),
        ],
      ],
    }),
    ze("shortage", Ze, "rank-seminarian", FL_I18N.L("CHURCH_TOO_FEW_PRIESTS"), {
      desc: () =>
        FL_I18N.L("CHURCH_YOUR_DIOCESE_HAS_ONLY_TWO"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_LAUNCH_A_VOCATIONS_CAMPAIGN"),
          () =>
            Ue(0.5)
              ? (D("rep", 4), FL_I18N.L("CHURCH_MY_VOCATIONS_CAMPAIGN_BROUGHT_SEVERAL"))
              : FL_I18N.L("CHURCH_MY_VOCATIONS_CAMPAIGN_DID_NOT"),
        ],
        [
          FL_I18N.L("CHURCH_INVITE_PRIESTS_FROM_ABROAD"),
          () => (
            (e.morale = o((e.morale ?? 50) + 3)), FL_I18N.L("CHURCH_I_INVITED_PRIESTS_FROM_ABROAD")
          ),
        ],
        [
          FL_I18N.L("CHURCH_TRAIN_LAY_MINISTERS"),
          () => (D("pub", 3), FL_I18N.L("CHURCH_I_TRAINED_LAY_MINISTERS_TO")),
        ],
      ],
    }),
    ze("cathedral", Ze, "b-classical-building", FL_I18N.L("CHURCH_CATHEDRAL_RESTORATION"), {
      desc: () =>
        FL_I18N.L("CHURCH_THE_CATHEDRAL_S_CENTURIES_OLD", { USD: usd(localPrice(25e5)) }),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_LAUNCH_A_RESTORATION_APPEAL"),
          () =>
            Ue(0.5)
              ? (D("pub", 5), FL_I18N.L("CHURCH_DONATIONS_POURED_IN_AND_THE"))
              : ((e.funds = o((e.funds ?? 50) - 6)),
                FL_I18N.L("CHURCH_THE_RESTORATION_APPEAL_FELL_SHORT")),
        ],
        [
          FL_I18N.L("CHURCH_SEEK_GOVERNMENT_HERITAGE_FUNDS"),
          () =>
            Ue(0.5)
              ? FL_I18N.L("CHURCH_THE_GOVERNMENT_PAID_TO_RESTORE")
              : FL_I18N.L("CHURCH_THE_GOVERNMENT_TURNED_DOWN_OUR"),
        ],
        [
          FL_I18N.L("CHURCH_SPEND_THE_MONEY_ON_THE"),
          () => (
            D("pub", 4),
            D("rep", -1),
            FL_I18N.L("CHURCH_I_CHOSE_TO_SPEND_THE")
          ),
        ],
      ],
    }),
    ze("allegation", Ze, "b-gavel", FL_I18N.L("CHURCH_A_SERIOUS_ALLEGATION"), {
      desc: () =>
        FL_I18N.L("CHURCH_A_PARISHIONER_HAS_REPORTED_SERIOUS"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_REPORT_IT_TO_THE_CIVIL"),
          () => (
            D("rep", 4),
            D("pub", 4),
            FL_I18N.L("CHURCH_I_REPORTED_A_CREDIBLE_ACCUSATION")
          ),
        ],
        [
          FL_I18N.L("CHURCH_INVESTIGATE_INTERNALLY_FIRST"),
          () =>
            Ue(0.5)
              ? (D("rep", -2), FL_I18N.L("CHURCH_I_INVESTIGATED_AN_ACCUSATION_INTERNALLY"))
              : (e.scandals++,
                D("pub", -12),
                FL_I18N.L("CHURCH_I_TRIED_TO_HANDLE_AN")),
        ],
        [
          FL_I18N.L("CHURCH_MOVE_THE_PRIEST_TO_ANOTHER"),
          () => (
            e.scandals++,
            D("pub", -15),
            D("rep", -10),
            FL_I18N.L("CHURCH_I_QUIETLY_MOVED_AN_ACCUSED")
          ),
        ],
      ],
    }),
    ze("press", Ze, "b-newspaper", FL_I18N.L("CHURCH_THE_PRESS_CONFERENCE"), {
      desc: () => FL_I18N.L("CHURCH_REPORTERS_WANT_YOUR_REACTION_TO"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_GIVE_A_CAREFUL_STATEMENT"),
          () => (D("pub", 2), D("infl", 2), FL_I18N.L("CHURCH_I_GAVE_A_CAREFUL_STATEMENT")),
        ],
        [
          FL_I18N.L("CHURCH_SPEAK_BLUNTLY"),
          () =>
            Ue(0.5)
              ? (D("infl", 4), FL_I18N.L("CHURCH_MY_BLUNT_WORDS_ABOUT_THE"))
              : (D("pub", -5), FL_I18N.L("CHURCH_MY_BLUNT_WORDS_ABOUT_THE_2")),
        ],
        [FL_I18N.L("CHURCH_DECLINE_TO_COMMENT"), () => FL_I18N.L("CHURCH_I_DECLINED_TO_COMMENT_ON")],
      ],
    }),
    ze("addicted", Ze, "b-face-sick", FL_I18N.L("CHURCH_A_PRIEST_IN_TROUBLE"), {
      desc: () => FL_I18N.L("CHURCH_ONE_OF_YOUR_PRIESTS_HAS"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_SEND_HIM_TO_TREATMENT"),
          () => (
            (e.morale = o((e.morale ?? 50) + 2)),
            D("rep", 3),
            FL_I18N.L("CHURCH_I_SENT_A_STRUGGLING_PRIEST")
          ),
        ],
        [FL_I18N.L("CHURCH_SUSPEND_HIM"), () => (D("rep", 1), FL_I18N.L("CHURCH_I_SUSPENDED_A_PRIEST_AFTER"))],
        [
          FL_I18N.L("MILEV_GREENBERETS_KEEP_IT_QUIET"),
          () =>
            Ue(0.5)
              ? FL_I18N.L("CHURCH_I_KEPT_A_PRIEST_S")
              : (e.scandals++, D("pub", -8), FL_I18N.L("CHURCH_THE_NEWSPAPERS_FOUND_OUT_I")),
        ],
      ],
    }),
    ze("confvote", Ze, "b-balance-scale", FL_I18N.L("CHURCH_A_DIVIDED_CONFERENCE"), {
      desc: () =>
        FL_I18N.L("CHURCH_THE_BISHOPS_CONFERENCE_IS_ABOUT"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_VOTE_WITH_THE_MAJORITY"),
          () => (D("infl", 2), FL_I18N.L("CHURCH_I_VOTED_WITH_THE_MAJORITY")),
        ],
        [
          FL_I18N.L("CHURCH_PROPOSE_A_COMPROMISE"),
          () =>
            Ue(0.5)
              ? (D("infl", 6), FL_I18N.L("CHURCH_MY_COMPROMISE_PROPOSAL_WAS_ADOPTED"))
              : FL_I18N.L("CHURCH_MY_COMPROMISE_PROPOSAL_WAS_VOTED"),
        ],
        [FL_I18N.L("CHURCH_ABSTAIN"), () => FL_I18N.L("CHURCH_I_ABSTAINED_IN_THE_BISHOPS")],
      ],
    }),
    ze("disaster", Ze, "b-earth", FL_I18N.L("CHURCH_A_NATURAL_DISASTER"), {
      desc: () =>
        FL_I18N.L("CHURCH_A_HAS_DESTROYED_THOUSANDS_OF", { ANY: any(["flood", "hurricane", "earthquake", "wildfire"]) }),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_OPEN_THE_CHURCHES_AS_SHELTERS"),
          () => (
            D("pub", 8),
            (e.funds = o((e.funds ?? 50) - 5)),
            FL_I18N.L("CHURCH_I_OPENED_EVERY_CHURCH_IN")
          ),
        ],
        [FL_I18N.L("CHURCH_ORGANIZE_A_RELIEF_FUND"), () => (D("pub", 5), FL_I18N.L("CHURCH_I_ORGANIZED_A_RELIEF_FUND"))],
        [
          FL_I18N.L("CHURCH_VISIT_THE_VICTIMS"),
          () => (D("pub", 6), qe(-3), FL_I18N.L("CHURCH_I_VISITED_THE_VICTIMS_OF")),
        ],
      ],
    }),
    ze("pastoral", Ze, "b-pencil", FL_I18N.L("CHURCH_A_PASTORAL_LETTER"), {
      desc: () => FL_I18N.L("CHURCH_IT_IS_TIME_TO_WRITE"),
      ch: (e) => [
        [FL_I18N.L("CHURCH_WRITE_ABOUT_THE_POOR"), () => (D("pub", 4), FL_I18N.L("CHURCH_I_WROTE_A_PASTORAL_LETTER"))],
        [
          FL_I18N.L("CHURCH_WRITE_ABOUT_TRADITION"),
          () => (D("rep", 3), (e.lean ||= "trad"), FL_I18N.L("CHURCH_I_WROTE_A_PASTORAL_LETTER_2")),
        ],
        [
          FL_I18N.L("CHURCH_WRITE_ABOUT_CHANGE"),
          () =>
            Ue(0.5)
              ? (D("pub", 4), FL_I18N.L("CHURCH_MY_PASTORAL_LETTER_CALLING_FOR"))
              : (D("rep", -3), FL_I18N.L("CHURCH_MY_PASTORAL_LETTER_CALLING_FOR_2")),
        ],
      ],
    }),
    ze("seventyfive", Ze, "b-sun", FL_I18N.L("CHURCH_TURNING_75"), {
      cond: (e) => state.age >= 75 && !e.retiredOffice,
      desc: () =>
        FL_I18N.L("CHURCH_CHURCH_LAW_ASKS_BISHOPS_TO"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_SEND_THE_LETTER"),
          () =>
            Ue(0.6)
              ? void ie()
              : (D("rep", 2),
                FL_I18N.L("CHURCH_I_OFFERED_MY_RESIGNATION_AT")),
        ],
        [FL_I18N.L("CHURCH_DELAY_IT_A_YEAR"), () => FL_I18N.L("CHURCH_I_PUT_OFF_OFFERING_MY")],
      ],
    }),
    ze("friendship", ["cardinal"], "b-handshake", FL_I18N.L("CHURCH_A_POWERFUL_FRIENDSHIP"), {
      who: () => {
        const e = Ke();
        return { c: e, person: _e(e) };
      },
      desc: (e, a) =>
        FL_I18N.L("CHURCH_OF_HAS_TAKEN_AN_INTEREST", { C: C(a.c), S: s(a.c.cc) }),
      ch: (e, a) => [
        [FL_I18N.L("CHURCH_DISCUSS_UNITY"), () => (We(a.c, 6), FL_I18N.L("CHURCH_I_DISCUSSED_CHURCH_UNITY_WITH", { C: C(a.c) }))],
        [
          FL_I18N.L("CHURCH_DISCUSS_REFORM"),
          () => (
            We(a.c, "reform" === a.c.lean ? 9 : "trad" === a.c.lean ? -6 : 2),
            (e.lean = "reform"),
            FL_I18N.L("CHURCH_I_DISCUSSED_REFORM_WITH", { C: C(a.c) })
          ),
        ],
        [
          FL_I18N.L("CHURCH_DISCUSS_TRADITION"),
          () => (
            We(a.c, "trad" === a.c.lean ? 9 : "reform" === a.c.lean ? -6 : 2),
            (e.lean = "trad"),
            FL_I18N.L("CHURCH_I_DISCUSSED_TRADITION_WITH", { C: C(a.c) })
          ),
        ],
        [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), () => FL_I18N.L("CHURCH_I_DECLINED_S_INVITATION", { C: C(a.c) })],
      ],
    }),
    ze("rumors", ["cardinal"], "b-newspaper", FL_I18N.L("CHURCH_VATICAN_RUMORS"), {
      desc: () =>
        FL_I18N.L("CHURCH_JOURNALISTS_ARE_CIRCULATING_RUMORS_THAT"),
      ch: (e) => [
        [FL_I18N.L("CHURCH_DECLINE_TO_SPECULATE"), () => FL_I18N.L("CHURCH_I_DECLINED_TO_SPECULATE_ABOUT")],
        [
          FL_I18N.L("CHURCH_EXPRESS_HUMILITY"),
          () => (
            D("pub", 3), (e.suit = (e.suit || 0) + 0.5), FL_I18N.L("CHURCH_I_TOLD_REPORTERS_I_AM")
          ),
        ],
        [
          FL_I18N.L("CHURCH_DISCUSS_YOUR_EXPERIENCE"),
          () => (
            D("pub", 4),
            S().cardinals.forEach((e) => {
              chance(0.3) && We(e, -2);
            }),
            FL_I18N.L("CHURCH_I_TALKED_TO_REPORTERS_ABOUT")
          ),
        ],
        [
          FL_I18N.L("CHURCH_BOAST_ABOUT_YOUR_QUALIFICATIONS"),
          () => (
            D("pub", -3),
            S().cardinals.forEach((e) => We(e, -4)),
            (e.suit = (e.suit || 0) - 2),
            FL_I18N.L("CHURCH_I_BOASTED_TO_REPORTERS_ABOUT")
          ),
        ],
      ],
    }),
    ze("popeill", ["cardinal"], "b-hospital", FL_I18N.L("CHURCH_THE_POPE_IS_ILL"), {
      cond: () => "reigning" === S().pope.status && S().pope.health < 45,
      desc: () =>
        FL_I18N.L("CHURCH_NEWS_HAS_REACHED_THE_COLLEGE", { P: P() }),
      ch: (e) => [
        [FL_I18N.L("CHURCH_PRAY_FOR_HIS_RECOVERY"), () => (D("pub", 1), FL_I18N.L("CHURCH_I_PRAYED_FOR_S_RECOVERY", { P: P() }))],
        [
          FL_I18N.L("CHURCH_REQUEST_AN_UPDATE"),
          () =>
            FL_I18N.L("CHURCH_S_DOCTORS_SAY_HIS_CONDITION", { P: P(), VALUE: S().pope.health < 25 ? "grave" : FL_I18N.L("CHURCH_SERIOUS_BUT_STABLE") }),
        ],
        [FL_I18N.L("CHURCH_CONTINUE_NORMAL_DUTIES"), () => FL_I18N.L("CHURCH_I_CONTINUED_MY_NORMAL_DUTIES")],
        [
          FL_I18N.L("CHURCH_OFFER_ASSISTANCE"),
          () =>
            Ue(0.6)
              ? ((e.popeRel = o((e.popeRel ?? 50) + 6)),
                FL_I18N.L("CHURCH_I_OFFERED_TO_HELP_DURING", { P: P() }))
              : FL_I18N.L("CHURCH_I_OFFERED_TO_HELP_THE"),
        ],
      ],
    }),
    ze("disagree", ["cardinal"], "b-chat-bubble", FL_I18N.L("CHURCH_DISAGREEMENT_WITH_A_CARDINAL"), {
      who: () => {
        const e = Ke();
        return { c: e, person: _e(e) };
      },
      desc: (e, a) =>
        FL_I18N.L("CHURCH_DURING_A_VATICAN_MEETING_OPENLY", { C: C(a.c) }),
      ch: (e, a) => [
        [
          FL_I18N.L("CHURCH_RESPOND_CALMLY"),
          () => (D("infl", 3), We(a.c, 2), FL_I18N.L("CHURCH_I_RESPONDED_CALMLY_WHEN_CHALLENGED", { C: C(a.c) })),
        ],
        [
          FL_I18N.L("CHURCH_DEFEND_YOUR_PROPOSAL"),
          () =>
            e.speak + rint(-25, 30) > 55
              ? (D("infl", 5), FL_I18N.L("CHURCH_I_DEFENDED_MY_PROPOSAL_AND", { C: C(a.c) }))
              : (We(a.c, -4), FL_I18N.L("CHURCH_I_DEFENDED_MY_PROPOSAL_AGAINST", { C: C(a.c) })),
        ],
        [FL_I18N.L("LIFE_AND_REMAIN_SILENT"), () => (D("infl", -2), FL_I18N.L("CHURCH_I_SAID_NOTHING_WHEN_CHALLENGED", { C: C(a.c) }))],
        [
          FL_I18N.L("CHURCH_INSULT_THE_CARDINAL"),
          () => (We(a.c, -20), D("rep", -4), FL_I18N.L("CHURCH_I_INSULTED_IN_A_VATICAN", { C: C(a.c) })),
        ],
      ],
    }),
    ze("curia", ["cardinal"], "ico-vatican-flag", FL_I18N.L("CHURCH_A_CURIA_APPOINTMENT"), {
      cond: (e) => !e.dicastery && "reigning" === S().pope.status,
      desc: () => FL_I18N.L("CHURCH_ASKS_YOU_TO_MOVE_TO", { P: P() }),
      ch: (e) => [
        [
          FL_I18N.L("MILEV_RANGERS_ACCEPT"),
          () => (
            (e.dicastery = any([
              FL_I18N.L("CHURCH_DICASTERY_FOR_BISHOPS"),
              FL_I18N.L("CHURCH_DICASTERY_FOR_EVANGELIZATION"),
              FL_I18N.L("CHURCH_DICASTERY_FOR_DIVINE_WORSHIP"),
              FL_I18N.L("CHURCH_DICASTERY_FOR_PROMOTING_INTEGRAL_HUMAN"),
            ])),
            D("infl", 10),
            (state.job.emp = e.dicastery),
            FL_I18N.L("CHURCH_I_BECAME_PREFECT_OF_THE", { DICASTERY: e.dicastery })
          ),
        ],
        [
          FL_I18N.L("CHURCH_ASK_TO_STAY_WITH_YOUR"),
          () => (D("pub", 3), FL_I18N.L("CHURCH_I_ASKED_THE_POPE_TO")),
        ],
      ],
    }),
    ze("leaks", ["cardinal"], "b-envelope", FL_I18N.L("CHURCH_LEAKED_DOCUMENTS"), {
      desc: () =>
        FL_I18N.L("CHURCH_CONFIDENTIAL_VATICAN_DOCUMENTS_HAVE_BEEN"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_APOLOGIZE_PUBLICLY"),
          () => (
            D("pub", 1),
            S().cardinals.forEach((e) => We(e, 1)),
            FL_I18N.L("CHURCH_I_PUBLICLY_APOLOGIZED_FOR_MY")
          ),
        ],
        [
          FL_I18N.L("CHURCH_STAND_BY_YOUR_WORDS"),
          () =>
            Ue(0.5)
              ? (D("pub", 4), FL_I18N.L("CHURCH_I_STOOD_BY_MY_LEAKED"))
              : (S().cardinals.forEach((e) => We(e, -3)),
                FL_I18N.L("CHURCH_I_STOOD_BY_MY_LEAKED_2")),
        ],
        [
          FL_I18N.L("CHURCH_DEMAND_AN_INVESTIGATION"),
          () => (D("infl", 2), FL_I18N.L("CHURCH_I_DEMANDED_AN_INVESTIGATION_INTO")),
        ],
      ],
    }),
    ze("backer", ["cardinal"], "b-handshake", FL_I18N.L("CHURCH_AN_AMBITIOUS_COLLEAGUE"), {
      who: () => {
        const e = [...S().cardinals.filter($)].sort((e, a) => a.infl - e.infl)[0];
        return { c: e, person: _e(e) };
      },
      desc: (e, a) =>
        FL_I18N.L("CHURCH_OFTEN_MENTIONED_AS_A_FUTURE", { C: C(a.c) }),
      ch: (e, a) => [
        [FL_I18N.L("CHURCH_SAY_YOU_WILL_PRAY_FOR"), () => (We(a.c, -1), FL_I18N.L("CHURCH_I_GAVE_A_NONCOMMITTAL_ANSWER", { C: C(a.c) }))],
        [FL_I18N.L("CHURCH_PROMISE_YOUR_SUPPORT"), () => (We(a.c, 10), D("infl", 2), FL_I18N.L("CHURCH_I_TOLD_HE_COULD_COUNT", { C: C(a.c) }))],
        [
          FL_I18N.L("CHURCH_REMIND_HIM_CAMPAIGNING_IS_FORBIDDEN"),
          () => (
            We(a.c, -8), D("rep", 3), FL_I18N.L("CHURCH_I_REMINDED_THAT_CAMPAIGNING_FOR", { C: C(a.c) })
          ),
        ],
      ],
    }),
    ze("bank", ["cardinal"], "b-money-bag", FL_I18N.L("CHURCH_THE_VATICAN_BANK"), {
      desc: () =>
        FL_I18N.L("CHURCH_YOU_ARE_ASKED_TO_SIT"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_DIG_DEEP"),
          () =>
            Ue(0.5)
              ? (D("rep", 6),
                D("pub", 4),
                FL_I18N.L("CHURCH_MY_COMMISSION_UNCOVERED_MILLIONS_IN"))
              : (S().cardinals.forEach((e) => {
                  chance(0.3) && We(e, -5);
                }),
                FL_I18N.L("CHURCH_MY_INVESTIGATION_AT_THE_VATICAN")),
        ],
        [FL_I18N.L("CHURCH_KEEP_IT_DISCREET"), () => (D("infl", 2), FL_I18N.L("CHURCH_I_KEPT_THE_VATICAN_BANK"))],
        [FL_I18N.L("CHURCH_DECLINE_TO_SERVE"), () => FL_I18N.L("CHURCH_I_DECLINED_TO_SERVE_ON")],
      ],
    }),
    ze("embassy", ["cardinal", "archbishop"], "b-earth", FL_I18N.L("CHURCH_DINNER_WITH_AMBASSADORS"), {
      desc: () =>
        FL_I18N.L("CHURCH_THE_AMBASSADORS_TO_THE_HOLY"),
      ch: (e) => [
        [FL_I18N.L("CHURCH_SPEAK_ABOUT_PEACE"), () => (D("infl", 3), FL_I18N.L("CHURCH_I_SPOKE_ABOUT_PEACE_AT"))],
        [FL_I18N.L("CHURCH_LISTEN_AND_LEARN"), () => (D("infl", 2), FL_I18N.L("CHURCH_I_LISTENED_CAREFULLY_AT_A"))],
        [
          FL_I18N.L("CHURCH_MAKE_A_DIPLOMATIC_BLUNDER"),
          () => (D("infl", -4), FL_I18N.L("CHURCH_I_MADE_A_DIPLOMATIC_BLUNDER")),
        ],
      ],
    }),
    ze("anniversary", ["cardinal", "bishop", "archbishop", "priest"], "b-trophy", FL_I18N.L("CHURCH_A_MILESTONE"), {
      cond: (e) => e.ordained && [25, 40, 50].includes(a() - e.ordained),
      desc: (e) =>
        FL_I18N.L("CHURCH_IT_HAS_BEEN_YEARS_SINCE", { VALUE: a() - e.ordained }),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_CELEBRATE_WITH_A_MASS"),
          () => (
            D("pub", 4), qe(6), FL_I18N.L("CHURCH_I_CELEBRATED_YEARS_AS_A", { VALUE: a() - e.ordained })
          ),
        ],
        [FL_I18N.L("MILEV_GREENBERETS_KEEP_IT_QUIET"), () => (qe(2), FL_I18N.L("CHURCH_I_QUIETLY_MARKED_YEARS_AS", { VALUE: a() - e.ordained }))],
        [
          FL_I18N.L("CHURCH_THROW_A_BIG_PARTY"),
          () => (
            qe(8), Fe(-localPrice(2e3)), FL_I18N.L("CHURCH_I_THREW_A_BIG_PARTY", { VALUE: a() - e.ordained })
          ),
        ],
      ],
    }),
    ze("worldleader", ["pope"], "b-handshake", FL_I18N.L("CHURCH_A_WORLD_LEADER_REQUESTS_AN"), {
      who: () => ({ cc: any(Object.keys(COUNTRIES)) }),
      desc: (e, a) =>
        FL_I18N.L("CHURCH_THE_LEADER_OF_HAS_REQUESTED", { S: s(a.cc) }),
      ch: (e, a) => [
        [
          FL_I18N.L("CHURCH_ACCEPT_THE_MEETING"),
          () =>
            Ue(0.5 + e.diplo / 250)
              ? (Je("diplo", 6), FL_I18N.L("CHURCH_MY_MEETING_WITH_THE_LEADER", { S: s(a.cc) }))
              : (Je("diplo", -2), FL_I18N.L("CHURCH_MY_MEETING_WITH_THE_LEADER_2", { S: s(a.cc) })),
        ],
        [
          FL_I18N.L("CHURCH_SEND_A_REPRESENTATIVE"),
          () => (Je("diplo", 1), FL_I18N.L("CHURCH_I_SENT_THE_SECRETARY_OF", { S: s(a.cc) })),
        ],
        [
          FL_I18N.L("CHURCH_REQUEST_MORE_INFORMATION"),
          () => (Je("diplo", 2), FL_I18N.L("CHURCH_I_ASKED_FOR_A_BRIEFING", { S: s(a.cc) })),
        ],
        [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), () => (Je("diplo", -5), FL_I18N.L("CHURCH_I_DECLINED_TO_MEET_THE", { S: s(a.cc) }))],
      ],
    }),
    ze("peace", ["pope"], "b-dove", FL_I18N.L("CHURCH_CALLS_FOR_PEACE"), {
      desc: () =>
        FL_I18N.L("CHURCH_AN_ONGOING_INTERNATIONAL_CONFLICT_HAS"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_DELIVER_A_PUBLIC_PEACE_APPEAL"),
          () => (Je("glob", 6), Je("diplo", Ue(0.5) ? 3 : -2), FL_I18N.L("CHURCH_I_MADE_A_PUBLIC_APPEAL")),
        ],
        [
          FL_I18N.L("CHURCH_ORGANIZE_HUMANITARIAN_ASSISTANCE"),
          () => (Je("approval", 5), Je("glob", 4), FL_I18N.L("CHURCH_I_ORGANIZED_HUMANITARIAN_AID_FOR")),
        ],
        [
          FL_I18N.L("CHURCH_CONTACT_RELIGIOUS_LEADERS"),
          () => (Je("diplo", 5), FL_I18N.L("CHURCH_I_CONTACTED_OTHER_RELIGIOUS_LEADERS")),
        ],
        [
          FL_I18N.L("LIFE_AND_REMAIN_SILENT"),
          () => (
            Je("glob", -8),
            Je("approval", -4),
            FL_I18N.L("CHURCH_I_REMAINED_SILENT_ABOUT_THE")
          ),
        ],
      ],
    }),
    ze("reformprop", ["pope"], "b-balance-scale", FL_I18N.L("CHURCH_CHURCH_REFORM_PROPOSAL"), {
      desc: () =>
        FL_I18N.L("CHURCH_SENIOR_VATICAN_OFFICIALS_HAVE_PRESENTED"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_APPROVE_THE_REFORM"),
          () => (
            Je("legacy", 4),
            Je("unity", -5),
            S().cardinals.forEach((e) => We(e, "reform" === e.lean ? 3 : "trad" === e.lean ? -4 : 0)),
            FL_I18N.L("CHURCH_I_APPROVED_A_REFORM_OF")
          ),
        ],
        [FL_I18N.L("CHURCH_REQUEST_REVISIONS"), () => (Je("unity", 1), FL_I18N.L("CHURCH_I_SENT_THE_REFORM_PROPOSAL"))],
        [
          FL_I18N.L("CHURCH_REJECT_THE_PROPOSAL"),
          () => (
            Je("unity", 2),
            Je("legacy", -2),
            S().cardinals.forEach((e) => We(e, "reform" === e.lean ? -3 : "trad" === e.lean ? 3 : 0)),
            FL_I18N.L("CHURCH_I_REJECTED_THE_REFORM_PROPOSAL")
          ),
        ],
        [
          FL_I18N.L("CHURCH_APPOINT_A_REVIEW_COMMISSION"),
          () => ((e.commission = state.age), FL_I18N.L("CHURCH_I_APPOINTED_A_COMMISSION_TO")),
        ],
      ],
    }),
    ze("commission", ["pope"], "b-scroll", FL_I18N.L("CHURCH_THE_COMMISSION_REPORTS"), {
      cond: (e) => e.commission && state.age - e.commission >= 1,
      desc: () =>
        FL_I18N.L("CHURCH_THE_COMMISSION_YOU_APPOINTED_HAS"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_ADOPT_THE_RECOMMENDATIONS"),
          () => (
            (e.commission = null),
            Je("unity", 3),
            Je("legacy", 3),
            FL_I18N.L("CHURCH_I_ADOPTED_MY_REFORM_COMMISSION")
          ),
        ],
        [
          FL_I18N.L("CHURCH_GO_FURTHER_THAN_THE_REPORT"),
          () => (
            (e.commission = null),
            Je("legacy", 5),
            Je("unity", -6),
            FL_I18N.L("CHURCH_I_WENT_FURTHER_THAN_MY")
          ),
        ],
        [
          FL_I18N.L("CHURCH_SHELVE_THE_REPORT"),
          () => ((e.commission = null), Je("approval", -3), FL_I18N.L("CHURCH_I_SHELVED_MY_REFORM_COMMISSION")),
        ],
      ],
    }),
    ze("finance", ["pope"], "b-money-bag", FL_I18N.L("CHURCH_VATICAN_FINANCIAL_REVIEW"), {
      desc: () =>
        FL_I18N.L("CHURCH_YOUR_ADVISORS_HAVE_PRESENTED_THE"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_PRIORITIZE_CHARITY"),
          () => (Je("approval", 5), Je("unity", -1), FL_I18N.L("CHURCH_I_MADE_CHARITY_THE_VATICAN")),
        ],
        [
          FL_I18N.L("CHURCH_PRIORITIZE_MAINTENANCE"),
          () => (Je("legacy", 2), FL_I18N.L("CHURCH_I_PUT_MONEY_INTO_MAINTAINING")),
        ],
        [FL_I18N.L("CHURCH_REDUCE_SPENDING"), () => (Je("unity", -2), Je("legacy", 2), FL_I18N.L("CHURCH_I_CUT_THE_VATICAN_S"))],
        [
          FL_I18N.L("CHURCH_REQUEST_AN_INDEPENDENT_REVIEW"),
          () =>
            Ue(0.4)
              ? (Je("approval", 4),
                Je("legacy", 3),
                FL_I18N.L("CHURCH_AN_INDEPENDENT_REVIEW_UNCOVERED_WASTE"))
              : FL_I18N.L("CHURCH_THE_INDEPENDENT_REVIEW_OF_THE"),
        ],
      ],
    }),
    ze("declining", ["pope"], "b-face-sick", FL_I18N.L("CHURCH_DECLINING_HEALTH"), {
      cond: () => state.age >= 70 && state.stats.Health < 50,
      desc: () =>
        FL_I18N.L("CHURCH_YOUR_PERSONAL_PHYSICIAN_HAS_EXPRESSED"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_REDUCE_YOUR_SCHEDULE"),
          () => (Ge(5), Je("approval", -1), FL_I18N.L("CHURCH_I_REDUCED_MY_PUBLIC_SCHEDULE")),
        ],
        [FL_I18N.L("CHURCH_CONTINUE_NORMAL_DUTIES"), () => (Ge(-6), FL_I18N.L("CHURCH_I_IGNORED_MY_DOCTOR_AND"))],
        [
          FL_I18N.L("CHURCH_RECEIVE_ADDITIONAL_TREATMENT"),
          () => (setTimeout(() => doctorCard(), 300), FL_I18N.L("CHURCH_I_WENT_TO_SEE_A")),
        ],
        [
          FL_I18N.L("CHURCH_CONSIDER_RESIGNATION"),
          () => {
            setTimeout(Be, 300);
          },
        ],
      ],
    }),
    ze("child", ["pope"], "b-envelope", FL_I18N.L("CHURCH_A_LETTER_FROM_A_CHILD"), {
      desc: () =>
        FL_I18N.L("CHURCH_YOU_RECEIVE_A_HANDWRITTEN_LETTER"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_ARRANGE_CHARITABLE_SUPPORT"),
          () => (Je("approval", 3), FL_I18N.L("CHURCH_I_ARRANGED_HELP_FOR_A")),
        ],
        [
          FL_I18N.L("CHURCH_SEND_A_PERSONAL_REPLY"),
          () => (Je("approval", 4), FL_I18N.L("CHURCH_I_WROTE_A_PERSONAL_REPLY")),
        ],
        [
          FL_I18N.L("CHURCH_FORWARD_IT_TO_A_LOCAL"),
          () => (Je("approval", 1), FL_I18N.L("CHURCH_I_FORWARDED_A_CHILD_S")),
        ],
        [FL_I18N.L("CHURCH_OFFER_A_PRAYER"), () => (Je("approval", 1), FL_I18N.L("CHURCH_I_PRAYED_FOR_THE_FAMILY"))],
      ],
    }),
    ze("canonize", ["pope"], "b-face-halo", FL_I18N.L("CHURCH_A_CAUSE_FOR_SAINTHOOD"), {
      desc: () =>
        FL_I18N.L("CHURCH_THE_DICASTERY_FOR_THE_CAUSES", { ANY: any([FL_I18N.L("CHURCH_A_NUN_WHO_RAN_AN_2"), FL_I18N.L("CHURCH_A_MARTYRED_MISSIONARY"), FL_I18N.L("CHURCH_A_TEENAGE_BOY_WHO_DIED"), FL_I18N.L("CHURCH_A_19TH_CENTURY_DOCTOR")]) }),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_APPROVE_THE_CANONIZATION"),
          () => (Je("approval", 4), Je("legacy", 2), FL_I18N.L("CHURCH_I_APPROVED_A_NEW_CANONIZATION")),
        ],
        [
          FL_I18N.L("CHURCH_ASK_FOR_MORE_EVIDENCE"),
          () => (Je("unity", 1), FL_I18N.L("CHURCH_I_ASKED_FOR_MORE_EVIDENCE")),
        ],
        [FL_I18N.L("CHURCH_HOLD_IT_BACK"), () => (Je("approval", -2), FL_I18N.L("CHURCH_I_HELD_BACK_A_CANONIZATION"))],
      ],
    }),
    ze("rumorhealth", ["pope"], "b-newspaper", FL_I18N.L("CHURCH_HEALTH_RUMORS"), {
      desc: () =>
        FL_I18N.L("CHURCH_ITALIAN_NEWSPAPERS_REPORT_THAT_YOU"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_APPEAR_IN_PUBLIC_TO_END"),
          () => (Je("approval", 3), Ge(-2), FL_I18N.L("CHURCH_I_APPEARED_IN_PUBLIC_TO")),
        ],
        [
          FL_I18N.L("CHURCH_RELEASE_A_MEDICAL_STATEMENT"),
          () => (Je("glob", 2), FL_I18N.L("CHURCH_THE_VATICAN_RELEASED_A_STATEMENT")),
        ],
        [FL_I18N.L("KID_EVENTS_IGNORE_THEM"), () => (Je("approval", -2), FL_I18N.L("CHURCH_I_IGNORED_THE_RUMORS_ABOUT"))],
      ],
    }),
    ze("historic", ["pope"], "b-airplane", FL_I18N.L("CHURCH_A_HISTORIC_VISIT"), {
      who: () => ({ cc: any(["cn", "ru", "sa", "ir", "vn", "kp", "tr", "il"]).replace("kp", "kr") }),
      desc: (e, a) => FL_I18N.L("CHURCH_FOR_THE_FIRST_TIME_EVER", { S: s(a.cc) }),
      ch: (e, a) => [
        [
          FL_I18N.L("MILEV_RANGERS_ACCEPT"),
          () =>
            Ue(0.6)
              ? (Je("diplo", 8), Je("legacy", 6), FL_I18N.L("CHURCH_I_MADE_A_HISTORIC_VISIT", { S: s(a.cc) }))
              : (Je("diplo", -3), FL_I18N.L("CHURCH_MY_HISTORIC_VISIT_TO_WAS", { S: s(a.cc) })),
        ],
        [
          FL_I18N.L("CHURCH_SEND_THE_SECRETARY_OF_STATE"),
          () => (Je("diplo", 3), FL_I18N.L("CHURCH_I_SENT_THE_SECRETARY_OF_2", { S: s(a.cc) })),
        ],
        [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), () => (Je("diplo", -2), FL_I18N.L("CHURCH_I_DECLINED_AN_INVITATION_TO_3", { S: s(a.cc) }))],
      ],
    }),
    ze("dubia", ["pope"], "b-scroll", FL_I18N.L("CHURCH_A_LETTER_OF_DOUBTS"), {
      who: () => {
        const e = S().cardinals.filter((e) => e.alive && "trad" === e.lean),
          a = e.length ? any(e) : Ke();
        return { c: a, person: _e(a) };
      },
      desc: (e, a) =>
        FL_I18N.L("CHURCH_AND_THREE_OTHER_CARDINALS_HAVE", { C: C(a.c) }),
      ch: (e, a) => [
        [
          FL_I18N.L("CHURCH_ANSWER_THEM_PUBLICLY"),
          () => (Je("unity", 3), We(a.c, 4), FL_I18N.L("CHURCH_I_PUBLICLY_ANSWERED_THE_CARDINALS")),
        ],
        [
          FL_I18N.L("CHURCH_MEET_THEM_PRIVATELY"),
          () => (Je("unity", 2), We(a.c, 6), FL_I18N.L("CHURCH_I_MET_PRIVATELY_WITH_THE")),
        ],
        [
          FL_I18N.L("CHURCH_IGNORE_THE_LETTER"),
          () => (Je("unity", -6), We(a.c, -8), FL_I18N.L("CHURCH_I_IGNORED_THE_CARDINALS_LETTER")),
        ],
      ],
    }),
    ze("jubilee", ["pope"], "b-latin-cross", FL_I18N.L("CHURCH_A_JUBILEE_YEAR"), {
      desc: () =>
        FL_I18N.L("CHURCH_YOUR_ADVISORS_SUGGEST_DECLARING_A"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_DECLARE_A_JUBILEE"),
          () => (Je("approval", 6), Je("legacy", 4), Ge(-3), FL_I18N.L("CHURCH_I_DECLARED_A_JUBILEE_YEAR")),
        ],
        [FL_I18N.L("CHURCH_WAIT_FOR_THE_NEXT_SCHEDULED"), () => FL_I18N.L("CHURCH_I_DECIDED_TO_WAIT_FOR")],
        [
          FL_I18N.L("CHURCH_HOLD_A_SMALLER_CELEBRATION"),
          () => (Je("approval", 2), FL_I18N.L("CHURCH_I_HELD_A_SMALLER_CELEBRATION")),
        ],
      ],
    }),
    ze("threat", ["pope"], "b-face-mad", FL_I18N.L("CHURCH_A_SECURITY_THREAT"), {
      desc: () =>
        FL_I18N.L("CHURCH_THE_SWISS_GUARD_HAS_RECEIVED"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_CANCEL_THE_AUDIENCE"),
          () => (Je("approval", -2), FL_I18N.L("CHURCH_I_CANCELED_AN_AUDIENCE_AFTER")),
        ],
        [
          FL_I18N.L("CHURCH_GO_AHEAD_IN_THE_BULLETPROOF"),
          () => (Je("approval", 1), FL_I18N.L("CHURCH_I_HELD_MY_AUDIENCE_FROM")),
        ],
        [
          FL_I18N.L("CHURCH_GO_AHEAD_AS_NORMAL"),
          () =>
            Ue(0.9)
              ? (Je("approval", 5),
                FL_I18N.L("CHURCH_I_HELD_MY_AUDIENCE_AS"))
              : (Ge(-20),
                Je("glob", 10),
                FL_I18N.L("CHURCH_A_MAN_ATTACKED_ME_DURING")),
        ],
      ],
    }),
    ze("bookinterview", ["pope"], "b-pencil", FL_I18N.L("CHURCH_A_BOOK_LENGTH_INTERVIEW"), {
      desc: () => FL_I18N.L("CHURCH_A_FAMOUS_JOURNALIST_WANTS_TO"),
      ch: (e) => [
        [
          FL_I18N.L("MILEV_DELTA_AGREE"),
          () =>
            Ue(0.6)
              ? (Je("approval", 5), Je("glob", 3), FL_I18N.L("CHURCH_MY_BOOK_LENGTH_INTERVIEW_BECAME"))
              : (Je("unity", -4), FL_I18N.L("CHURCH_A_REMARK_IN_MY_BOOK")),
        ],
        [
          FL_I18N.L("CHURCH_ANSWER_ONLY_WRITTEN_QUESTIONS"),
          () => (Je("glob", 2), FL_I18N.L("CHURCH_I_ANSWERED_A_JOURNALIST_S")),
        ],
        [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), () => FL_I18N.L("CHURCH_I_DECLINED_A_BOOK_LENGTH")],
      ],
    }),
    ze("schism", ["pope"], "b-heart-broken", FL_I18N.L("CHURCH_THREAT_OF_SCHISM"), {
      cond: (e) => e.unity < 45,
      desc: () => FL_I18N.L("CHURCH_A_GROUP_OF_BISHOPS_IN"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_INVITE_THEM_TO_ROME"),
          () =>
            Ue(0.55)
              ? (Je("unity", 8), FL_I18N.L("CHURCH_I_INVITED_THE_REBELLIOUS_BISHOPS"))
              : (Je("unity", -4), FL_I18N.L("CHURCH_TALKS_WITH_THE_REBELLIOUS_BISHOPS")),
        ],
        [
          FL_I18N.L("CHURCH_WARN_THEM_FIRMLY"),
          () => (Je("unity", 2), Je("approval", -2), FL_I18N.L("CHURCH_I_FIRMLY_WARNED_THE_REBELLIOUS")),
        ],
        [
          FL_I18N.L("CHURCH_GIVE_THEM_WHAT_THEY_WANT"),
          () => (Je("unity", 4), Je("legacy", -4), FL_I18N.L("CHURCH_I_GAVE_IN_TO_THE")),
        ],
      ],
    }),
    ze("emvisit", ["emeritus"], "rank-pope", FL_I18N.L("CHURCH_ADVICE_FOR_THE_POPE"), {
      desc: () =>
        FL_I18N.L("CHURCH_QUIETLY_VISITS_YOU_AND_ASKS", { P: "reigning" === S().pope.status ? P() : FL_I18N.L("CHURCH_THE_NEW_POPE") }),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_GIVE_YOUR_HONEST_ADVICE"),
          () => ((e.legacy = o((e.legacy || 50) + 2)), FL_I18N.L("CHURCH_I_GAVE_THE_NEW_POPE")),
        ],
        [FL_I18N.L("CHURCH_SAY_IT_IS_HIS_DECISION"), () => FL_I18N.L("CHURCH_I_TOLD_THE_NEW_POPE")],
      ],
    }),
    ze("emmemoir", ["emeritus"], "b-pencil", FL_I18N.L("CHURCH_A_PUBLISHER_CALLS"), {
      desc: () =>
        FL_I18N.L("CHURCH_A_PUBLISHER_OFFERS_A_FORTUNE"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_WRITE_AN_HONEST_MEMOIR"),
          () => ((e.legacy = o((e.legacy || 50) + 3)), FL_I18N.L("CHURCH_I_WROTE_AN_HONEST_MEMOIR")),
        ],
        [FL_I18N.L("MILEV_GENERAL_REFUSE"), () => FL_I18N.L("CHURCH_I_REFUSED_TO_WRITE_A")],
      ],
    });
  const ea = [
    [FL_I18N.L("CHURCH_AN_UNEXPECTED_CONVERSATION"), FL_I18N.L("CHURCH_APPROACHES_YOU_DURING_AN_AUTHORIZED")],
    [FL_I18N.L("CHURCH_A_WALK_IN_THE_COURTYARD"), FL_I18N.L("CHURCH_FALLS_INTO_STEP_BESIDE_YOU")],
    [FL_I18N.L("CHURCH_DINNER_AT_SANTA_MARTA"), FL_I18N.L("CHURCH_SITS_BESIDE_YOU_AT_DINNER")],
    [FL_I18N.L("CHURCH_A_QUIET_WORD_IN_THE"), FL_I18N.L("CHURCH_FINDS_YOU_ALONE_IN_THE")],
  ];
  window.PAPAL.convoTitle = (e) => ea[Math.floor(e / 3) % ea.length];
  const aa = ["priest", "bishop", "archbishop", "cardinal"];
  ze("temptation", ["priest", "bishop"], "b-face-thinking", FL_I18N.L("CHURCH_TEMPTATION"), {
    desc: () => FL_I18N.L("CHURCH_A_MEMBER_OF_YOUR_CONGREGATION"),
    ch: (e) => [
      [
        FL_I18N.L("CHURCH_MAINTAIN_YOUR_CELIBACY"),
        () => (
          D("comm", 4), D("rep", 1), FL_I18N.L("CHURCH_I_KEPT_MY_VOW_OF")
        ),
      ],
      [FL_I18N.L("CHURCH_ENCOURAGE_THEM_TO_STOP"), () => (D("pub", -1), FL_I18N.L("CHURCH_I_GENTLY_ASKED_A_PARISHIONER"))],
      [
        FL_I18N.L("CHURCH_GIVE_IN_TO_TEMPTATION"),
        () =>
          Ue(0.5)
            ? (qe(6), D("comm", -10), FL_I18N.L("CHURCH_I_GAVE_IN_TO_TEMPTATION"))
            : (e.scandals++,
              D("rep", -15),
              D("pub", -12),
              FL_I18N.L("CHURCH_I_GAVE_IN_TO_TEMPTATION_2")),
      ],
    ],
  }),
    ze("parishconflict", ["priest"], "b-face-mad", FL_I18N.L("CHURCH_PARISH_CONFLICT"), {
      desc: () => FL_I18N.L("CHURCH_A_PARISHIONER_IS_UPSET_WITH"),
      ch: (e) => [
        [FL_I18N.L("WALMART_ROLE_STAY_CALM"), () => (D("pub", 2), FL_I18N.L("CHURCH_I_STAYED_CALM_WHEN_AN"))],
        [
          FL_I18N.L("CHURCH_DEFEND_YOUR_BELIEFS"),
          () =>
            e.speak + rint(-25, 30) > 50
              ? (D("rep", 3), FL_I18N.L("CHURCH_I_DEFENDED_MY_BELIEFS_AND"))
              : (D("pub", -3), FL_I18N.L("CHURCH_I_DEFENDED_MY_BELIEFS_AND_2")),
        ],
        [FL_I18N.L("KID_EVENTS_IGNORE_THEM"), () => (D("pub", -3), FL_I18N.L("CHURCH_I_IGNORED_AN_UPSET_PARISHIONER"))],
      ],
    }),
    ze("scandalrumors", aa, "b-newspaper", FL_I18N.L("CHURCH_SCANDAL_RUMORS"), {
      desc: () => FL_I18N.L("CHURCH_RUMORS_ARE_SPREADING_THAT_YOU"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_DENOUNCE_THE_RUMORS"),
          () =>
            Ue(0.6)
              ? (D("pub", 3), FL_I18N.L("CHURCH_I_PUBLICLY_DENOUNCED_FALSE_RUMORS"))
              : (D("pub", -3), FL_I18N.L("CHURCH_I_DENOUNCED_THE_RUMORS_BUT")),
        ],
        [
          FL_I18N.L("KID_EVENTS_IGNORE_THEM"),
          () =>
            Ue(0.3)
              ? FL_I18N.L("CHURCH_I_IGNORED_THE_RUMORS_AND")
              : (D("pub", -4), FL_I18N.L("CHURCH_I_IGNORED_THE_RUMORS_AND_2")),
        ],
        [
          FL_I18N.L("CHURCH_PAY_FOR_THEM_TO_STOP"),
          () => (
            Fe(-localPrice(2e4)),
            Ue(0.6)
              ? FL_I18N.L("CHURCH_I_PAID_TO_MAKE_THE")
              : (e.scandals++,
                D("rep", -12),
                FL_I18N.L("CHURCH_I_PAID_TO_MAKE_THE_2"))
          ),
        ],
      ],
    }),
    ze("charityopp", aa, "b-heart-red", FL_I18N.L("CHURCH_CHARITY_OPPORTUNITY"), {
      desc: () => FL_I18N.L("CHURCH_A_WEALTHY_DONOR_OFFERS_A"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_ACCEPT_THE_DONATION"),
          () => (
            (e.funds = o((e.funds ?? 50) + 12)),
            D("rep", -4),
            Ue(0.25)
              ? (e.scandals++,
                D("pub", -8),
                FL_I18N.L("CHURCH_I_ACCEPTED_A_DONATION_WITH"))
              : FL_I18N.L("CHURCH_I_ACCEPTED_A_LARGE_DONATION")
          ),
        ],
        [
          FL_I18N.L("MILEV_GENERAL_POLITELY_DECLINE"),
          () => (D("rep", 2), FL_I18N.L("CHURCH_I_POLITELY_DECLINED_A_DONATION")),
        ],
        [
          FL_I18N.L("CHURCH_REPORT_THEM_TO_THE_VATICAN"),
          () => (D("rep", 4), D("infl", 2), FL_I18N.L("CHURCH_I_REPORTED_A_DONOR_WHO")),
        ],
      ],
    }),
    ze("transferoffer", ["priest", "bishop"], "b-airplane", FL_I18N.L("PRISON_EVENTS_TRANSFER"), {
      desc: () => FL_I18N.L("CHURCH_THE_VATICAN_IS_CONSIDERING_TRANSFERRING"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_ACCEPT_THE_TRANSFER"),
          () => {
            const a = any(M());
            return (
              (e.diocese = a),
              "bishop" === e.stage && (state.job.t = FL_I18N.L("CHURCH_BISHOP_OF_2", { A: a })),
              (state.job.emp = "bishop" === e.stage ? FL_I18N.L("CHURCH_DIOCESE_OF_2", { A: a }) : state.job.emp),
              D("infl", 3),
              We(e.sup, 5),
              FL_I18N.L("CHURCH_I_ACCEPTED_A_TRANSFER_TO", { A: a })
            );
          },
        ],
        [
          FL_I18N.L("CHURCH_REQUEST_TO_STAY"),
          () =>
            Ue(0.5)
              ? FL_I18N.L("CHURCH_I_ASKED_TO_STAY_WHERE")
              : (We(e.sup, -3), FL_I18N.L("CHURCH_I_ASKED_TO_STAY_BUT")),
        ],
        [FL_I18N.L("MILEV_GENERAL_REFUSE"), () => (We(e.sup, -10), D("rep", -4), FL_I18N.L("CHURCH_I_REFUSED_A_TRANSFER_FROM"))],
      ],
    }),
    ze("doctrinal", aa, "ico-tome", FL_I18N.L("CHURCH_DOCTRINAL_DEBATE"), {
      desc: () => FL_I18N.L("CHURCH_A_CONTROVERSIAL_ISSUE_IS_BEING"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_TRADITIONAL_STANCE"),
          () => (
            (e.lean = "trad"),
            S().cardinals.forEach((e) => We(e, "trad" === e.lean ? 3 : "reform" === e.lean ? -3 : 0)),
            FL_I18N.L("CHURCH_I_TOOK_THE_TRADITIONAL_SIDE")
          ),
        ],
        [
          FL_I18N.L("CHURCH_PROGRESSIVE_STANCE"),
          () => (
            (e.lean = "reform"),
            S().cardinals.forEach((e) => We(e, "reform" === e.lean ? 3 : "trad" === e.lean ? -3 : 0)),
            FL_I18N.L("CHURCH_I_TOOK_THE_PROGRESSIVE_SIDE")
          ),
        ],
        [FL_I18N.L("CHURCH_REMAIN_NEUTRAL"), () => ((e.lean ||= "mod"), FL_I18N.L("CHURCH_I_STAYED_NEUTRAL_IN_A"))],
      ],
    }),
    ze("clergyhealth", aa, "b-hospital", FL_I18N.L("CHURCH_HEALTH_ISSUE"), {
      desc: () => FL_I18N.L("CHURCH_YOU_ARE_FEELING_UNWELL_AND"),
      ch: (e) => [
        [FL_I18N.L("CHURCH_REST_AND_RECOVER"), () => (Ge(6), D("rep", -1), FL_I18N.L("CHURCH_I_TOOK_TIME_OFF_TO_2"))],
        [FL_I18N.L("CHURCH_CONTINUE_WORKING"), () => (Ge(-6), D("rep", 2), FL_I18N.L("CHURCH_I_KEPT_WORKING_EVEN_THOUGH"))],
        [FL_I18N.L("CHURCH_SEEK_MEDICAL_TREATMENT"), () => (setTimeout(() => doctorCard(), 300), FL_I18N.L("CHURCH_I_WENT_TO_SEE_A_2"))],
      ],
    }),
    ze("political", aa, "b-classical-building", FL_I18N.L("CHURCH_POLITICAL_PRESSURE"), {
      desc: () =>
        FL_I18N.L("CHURCH_A_GOVERNMENT_OFFICIAL_ASKS_FOR"),
      ch: (e) => [
        [
          FL_I18N.L("CHURCH_SUPPORT_THEM"),
          () => (
            (e.funds = o((e.funds ?? 50) + 8)),
            D("pub", -5),
            D("rep", -3),
            FL_I18N.L("CHURCH_I_BACKED_A_POLITICIAN_IN")
          ),
        ],
        [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), () => (D("rep", 2), FL_I18N.L("CHURCH_I_DECLINED_TO_GET_INVOLVED"))],
        [
          FL_I18N.L("CHURCH_REPORT_TO_THE_VATICAN"),
          () => (D("infl", 3), D("rep", 3), FL_I18N.L("CHURCH_I_REPORTED_POLITICAL_PRESSURE_TO")),
        ],
      ],
    }),
    ze("media", aa, "b-camera", FL_I18N.L("MILEV_GENERAL_MEDIA_INTERVIEW"), {
      desc: () => FL_I18N.L("CHURCH_A_JOURNALIST_WANTS_TO_INTERVIEW"),
      ch: (e) => [
        [
          FL_I18N.L("ACCOUNT_SECURITY_DO_THE_INTERVIEW"),
          () =>
            e.speak + rint(-25, 30) > 50
              ? (D("pub", 5), FL_I18N.L("CHURCH_MY_INTERVIEW_ABOUT_THE_CONTROVERSY"))
              : (D("pub", -5), FL_I18N.L("CHURCH_MY_INTERVIEW_ABOUT_THE_CONTROVERSY_2")),
        ],
        [FL_I18N.L("MILEV_PARARESCUE_NO_COMMENT"), () => (D("pub", -1), FL_I18N.L("CHURCH_I_SAID_NO_COMMENT_TO"))],
        [FL_I18N.L("MILEV_GENERAL_REFUSE"), () => (D("pub", -3), FL_I18N.L("CHURCH_I_REFUSED_TO_BE_INTERVIEWED"))],
      ],
    });
  const ta = [
      [FL_I18N.L("CHURCH_CATHOLICISM"), "rel-cross", FL_I18N.L("CHURCH_JOIN_THE_CATHOLIC_CHURCH")],
      [FL_I18N.L("CHURCH_CHRISTIANITY"), "rel-christianity", FL_I18N.L("CHURCH_JOIN_A_CHRISTIAN_DENOMINATION")],
      [FL_I18N.L("CHURCH_ISLAM"), "rel-islam", FL_I18N.L("CHURCH_JOIN_THE_ISLAMIC_FAITH")],
      [FL_I18N.L("CHURCH_JUDAISM"), "rel-judaism", FL_I18N.L("CHURCH_JOIN_THE_JEWISH_FAITH")],
      [FL_I18N.L("CHURCH_BUDDHISM"), "rel-buddhism", FL_I18N.L("CHURCH_JOIN_THE_BUDDHIST_FAITH")],
      [FL_I18N.L("CHURCH_HINDUISM"), "rel-hinduism", FL_I18N.L("CHURCH_JOIN_THE_HINDU_FAITH")],
      [FL_I18N.L("CHURCH_OTHERS"), "rel-others", FL_I18N.L("CHURCH_EXPLORE_OTHER_FAITHS")],
    ],
    oa = [
      FL_I18N.L("CHURCH_SIKHISM"),
      FL_I18N.L("CHURCH_JAINISM"),
      FL_I18N.L("CHURCH_TAOISM"),
      FL_I18N.L("CHURCH_SHINTO"),
      FL_I18N.L("CHURCH_BAHA_I_FAITH"),
      FL_I18N.L("CHURCH_ZOROASTRIANISM"),
      FL_I18N.L("CHURCH_UNITARIAN_UNIVERSALISM"),
      FL_I18N.L("CHURCH_AGNOSTICISM"),
      FL_I18N.L("CHURCH_ATHEISM"),
    ];
  function ia(e) {
    const a = state.faith,
      t =
        L() &&
        state.job &&
        state.job.clergy &&
        ["seminary", "deacon", "priest", "bishop", "archbishop", "cardinal"].includes(L().stage),
      i = () => {
        t && oe(),
          (state.faith = e),
          (state.stats.Happiness = o(state.stats.Happiness + rint(2, 6))),
          renderStats(),
          say(
            /theism|Agnosticism/.test(e)
              ? FL_I18N.L("CHURCH_I_EMBRACED", { E: e })
              : FL_I18N.L("CHURCH_I_JOINED_THE_FAITH", { VALUE: "Others" === e ? "other" : e }),
          ),
          screen.classList.remove("open"),
          l(
            /theism|Agnosticism/.test(e) ? FL_I18N.L("CHURCH_A_NEW_OUTLOOK") : FL_I18N.L("CHURCH_A_NEW_FAITH"),
            /theism|Agnosticism/.test(e)
              ? FL_I18N.L("CHURCH_YOU_EMBRACED", { E: e })
              : FL_I18N.L("CHURCH_YOU_INTO", { VALUE: a ? "converted" : FL_I18N.L("CHURCH_WERE_RECEIVED"), VALUE_2: "Catholicism" === e ? FL_I18N.L("CHURCH_THE_CATHOLIC_CHURCH_2") : e }),
          );
      };
    if (t)
      return iosConfirm(
        FL_I18N.L("JOBS_AND_CONFIRM"),
        FL_I18N.L("CHURCH_LEAVING_THE_CATHOLIC_FAITH_MEANS", { E: e }),
        i,
      );
    i();
  }
  function ra() {
    (sTitle.textContent = FL_I18N.L("CHURCH_RELIGION")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = openOccupation),
      (sList.innerHTML = ta
        .map(
          ([e, a, t]) =>
            `<div class="row" data-f="${e}"><img src="${d(a)}" style="object-fit:contain"><div class="t"><b>${e}${state.faith === e ? ` <em>${FL_I18N.L("CHURCH_YOUR_FAITH")}</em>` : ""}</b><span>${t}</span></div>${CHEV}</div>`,
        )
        .join("")),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-f]").forEach(
        (e) =>
          (e.onclick = () => {
            const a = e.dataset.f;
            if ("Catholicism" === a) return sa(ra);
            if ("Others" === a)
              return jCard({
                tag: FL_I18N.L("MENUS_AND_RELIGION"),
                iconSrc: d("rel-others"),
                title: FL_I18N.L("CHURCH_OTHER_FAITHS"),
                close: !0,
                lead: FL_I18N.L("CHURCH_EXPLORE_THE_MANY_OTHER_FAITHS"),
                choices: oa
                  .filter((e) => e !== state.faith)
                  .slice(0, 6)
                  .map((e) => [e, () => ia(e)]),
              });
            const [, t, o] = ta.find((e) => e[0] === a);
            jCard({
              tag: FL_I18N.L("MENUS_AND_RELIGION"),
              iconSrc: d(t),
              title: a,
              close: !0,
              lead: state.faith === a ? FL_I18N.L("CHURCH_YOU_ALREADY_FOLLOW", { A: a }) : FL_I18N.L("CHURCH_TODAY", { O: o }),
              choices:
                state.faith === a
                  ? []
                  : [
                      [FL_I18N.L("CHURCH_JOIN", { A: a }), () => ia(a)],
                      [FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => {}],
                    ],
            });
          }),
      ),
      screen.classList.add("open");
  }
  function sa(e) {
    syncProfile(),
      (sTitle.textContent = FL_I18N.L("CHURCH_CATHOLICISM_2")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = e || openOccupation);
    const a = L(),
      t = a && state.job && state.job.clergy,
      i = (e, a, t, o) =>
        `<div class="row" data-k="${e}"><img src="${d(a)}" style="object-fit:contain"><div class="t"><b>${t}</b><span>${o}</span></div>${CHEV}</div>`;
    (sList.innerHTML =
      `<div class="row" style="align-items:flex-start;height:auto;min-height:96px;padding-top:14px;padding-bottom:14px"><img src="${d("pic-st-peters")}" style="width:96px;height:72px;object-fit:contain"><div class="t"><b>${FL_I18N.L("CHURCH_THE_CATHOLIC_CHURCH")}</b><span style="white-space:normal">${FL_I18N.L("CHURCH_DEVOTE_YOUR_LIFE_TO_GOD_2")}</span></div></div>` +
      (t
        ? i("career", Y[a.stage] ? Y[a.stage][1] : "rank-priest", FL_I18N.L("CHURCH_YOUR_CHURCH_CAREER"), state.job.t)
        : i("seminary", "rank-seminarian-bl", FL_I18N.L("CHURCH_JOIN_THE_SEMINARY"), FL_I18N.L("CHURCH_BEGIN_YOUR_JOURNEY_AS_A"))) +
      i("acts", "rel-pray", FL_I18N.L("CHURCH_CHURCH_ACTIVITIES"), FL_I18N.L("CHURCH_PARTICIPATE_IN_CHURCH_LIFE")) +
      i("study", "rel-bible", FL_I18N.L("CHURCH_STUDY_THEOLOGY"), FL_I18N.L("CHURCH_IMPROVE_YOUR_RELIGIOUS_KNOWLEDGE")) +
      i("path", "b-trophy", FL_I18N.L("CHURCH_VIEW_PROGRESSION"), FL_I18N.L("CHURCH_SEE_THE_PATH_TO_BECOMING"))),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-k]").forEach(
        (a) =>
          (a.onclick = () => {
            const i = a.dataset.k;
            if ("seminary" === i) return G();
            if ("career" === i) return Q();
            if ("acts" === i) return na(() => sa(e));
            if ("path" === i) return Z(() => sa(e));
            if ("study" === i) {
              const e = state.preTheoYear !== state.age;
              (state.preTheoYear = state.age),
                e &&
                  ((state.preTheo = Math.min(30, (state.preTheo || 0) + rint(3, 6))),
                  (state.stats.Smarts = o(state.stats.Smarts + 1)),
                  t && D("theo", 3)),
                screen.classList.remove("open"),
                say(FL_I18N.L("CHURCH_I_STUDIED_THEOLOGY")),
                l(
                  FL_I18N.L("CHURCH_STUDY_THEOLOGY"),
                  e
                    ? FL_I18N.L("CHURCH_YOU_READ_YOUR_KNOWLEDGE_OF", { ANY: any([FL_I18N.L("CHURCH_AUGUSTINE_S_CONFESSIONS"), FL_I18N.L("CHURCH_THE_CATECHISM"), "Aquinas", FL_I18N.L("CHURCH_THE_GOSPEL_OF_JOHN"), FL_I18N.L("CHURCH_THE_DOCUMENTS_OF_VATICAN_II")]) })
                    : FL_I18N.L("CHURCH_YOU_STUDIED_THEOLOGY_AGAIN_BUT_2"),
                );
            }
          }),
      ),
      screen.classList.add("open");
  }
  function na(e) {
    (sTitle.textContent = FL_I18N.L("CHURCH_CHURCH_ACTIVITIES_2")), (sBack.innerHTML = BACK_ICON), (sBack.onclick = e);
    (sList.innerHTML = [
      ["mass", "b-church", FL_I18N.L("CHURCH_ATTEND_MASS"), FL_I18N.L("CHURCH_GO_TO_CHURCH_THIS_SUNDAY")],
      ["confess", "b-prayer-beads", FL_I18N.L("CHURCH_GO_TO_CONFESSION"), FL_I18N.L("CHURCH_CONFESS_YOUR_SINS")],
      ["rosary", "rel-pray", FL_I18N.L("CHURCH_PRAY_THE_ROSARY"), FL_I18N.L("CHURCH_A_QUIET_HOUR_OF_PRAYER")],
      ["volunteer", "b-bread", FL_I18N.L("MILEV_GREENBERETS_VOLUNTEER"), FL_I18N.L("CHURCH_HELP_AT_THE_PARISH_FOOD")],
      ["donate", "b-money-bag", FL_I18N.L("CHURCH_DONATE_TO_THE_CHURCH"), FL_I18N.L("CHURCH_GIVE_TO_YOUR_PARISH")],
      ["choir", "b-mic", FL_I18N.L("CHURCH_JOIN_THE_CHOIR"), FL_I18N.L("CHURCH_SING_AT_SUNDAY_MASS")],
      ["pilgrim", "pic-st-peters", FL_I18N.L("CHURCH_PILGRIMAGE_TO_ROME"), FL_I18N.L("CHURCH_VISIT_THE_VATICAN")],
    ]
      .map(
        ([e, a, t, o]) =>
          `<div class="row" data-a="${e}"><img src="${d(a)}" style="object-fit:contain"><div class="t"><b>${t}</b><span>${o}</span></div>${DOTS}</div>`,
      )
      .join("")),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-a]").forEach(
        (e) =>
          (e.onclick = () => {
            const a = e.dataset.a,
              t = state.chActs !== state.age + a;
            state.chActs = state.age + a;
            const i = state.stats,
              r = (e, a, o, i) => {
                t && i && i(), renderStats(), say(o), screen.classList.remove("open"), l(e, a);
              };
            if ("mass" === a)
              return r(FL_I18N.L("CHURCH_MASS"), FL_I18N.L("CHURCH_YOU_ATTENDED_MASS_AT_PARISH", { ANY: any(R) }), FL_I18N.L("CHURCH_I_WENT_TO_MASS"), () => {
                i.Happiness = o(i.Happiness + 3);
              });
            if ("confess" === a)
              return r(
                FL_I18N.L("MONEY_AND_CONFESSION"),
                FL_I18N.L("CHURCH_YOU_WENT_TO_CONFESSION_AND"),
                FL_I18N.L("CHURCH_I_WENT_TO_CONFESSION"),
                () => {
                  i.Happiness = o(i.Happiness + 5);
                },
              );
            if ("rosary" === a)
              return r(
                FL_I18N.L("CHURCH_THE_ROSARY"),
                FL_I18N.L("CHURCH_YOU_PRAYED_THE_ROSARY_IN"),
                FL_I18N.L("CHURCH_I_PRAYED_THE_ROSARY"),
                () => {
                  (i.Happiness = o(i.Happiness + 2)), (i.Health = o(i.Health + 1));
                },
              );
            if ("volunteer" === a)
              return r(
                FL_I18N.L("PARENT_EVENTS_VOLUNTEERING"),
                FL_I18N.L("CHURCH_YOU_HELPED_HAND_OUT_FOOD"),
                FL_I18N.L("CHURCH_I_VOLUNTEERED_AT_MY_PARISH"),
                () => {
                  i.Happiness = o(i.Happiness + 4);
                },
              );
            if ("choir" === a)
              return r(
                FL_I18N.L("CHURCH_THE_CHOIR"),
                FL_I18N.L("CHURCH_YOU_SANG_WITH_THE_PARISH"),
                FL_I18N.L("CHURCH_I_SANG_IN_THE_CHURCH"),
                () => {
                  i.Happiness = o(i.Happiness + 3);
                },
              );
            if ("donate" === a) {
              const e = localPrice(100);
              return state.money < e
                ? (screen.classList.remove("open"), l(FL_I18N.L("CHURCH_NOT_ENOUGH"), FL_I18N.L("CHURCH_YOU_NEED_TO_DONATE", { USD: usd(e) })))
                : ((state.money -= e),
                  r(
                    FL_I18N.L("CHURCH_DONATION"),
                    FL_I18N.L("CHURCH_YOU_DONATED_TO_YOUR_PARISH", { USD: usd(e) }),
                    FL_I18N.L("CHURCH_I_DONATED_TO_MY_PARISH", { USD: usd(e) }),
                    () => {
                      i.Happiness = o(i.Happiness + 2);
                    },
                  ));
            }
            if ("pilgrim" === a) {
              const e = localPrice(1500);
              return state.money < e
                ? (screen.classList.remove("open"), l(FL_I18N.L("CHURCH_NOT_ENOUGH"), FL_I18N.L("CHURCH_A_PILGRIMAGE_TO_ROME_COSTS", { USD: usd(e) })))
                : ((state.money -= e),
                  r(
                    FL_I18N.L("CHURCH_PILGRIMAGE"),
                    FL_I18N.L("CHURCH_YOU_MADE_A_PILGRIMAGE_TO", { P: "reigning" === S().pope.status ? P() : FL_I18N.L("CHURCH_ST_PETER_S_BASILICA") }),
                    FL_I18N.L("CHURCH_I_MADE_A_PILGRIMAGE_TO"),
                    () => {
                      i.Happiness = o(i.Happiness + 8);
                    },
                  ));
            }
          }),
      );
  }
  const ca = window.openOccupation;
  (window.openOccupation = function () {
    const a = ca.apply(this, arguments);
    if (e()) {
      let e = sList.querySelector('.row[data-go="education"]');
      const a =
        e && e.previousElementSibling && e.previousElementSibling.classList.contains("sec")
          ? e.previousElementSibling
          : null;
      if ((a && (e = a), e)) {
        e.insertAdjacentHTML(
          "beforebegin",
          `<div class="row" id="occRel"><img src="${d("rel-pray")}" style="object-fit:contain"><div class="t"><b>${FL_I18N.L("MENUS_AND_RELIGION")}</b><span>${FL_I18N.L("CHURCH_JOIN_A_RELIGIOUS_LIFE")}</span></div>${CHEV}</div><div class="row" id="occPope"><img src="${d("rank-pope")}" style="object-fit:contain"><div class="t"><b>${FL_I18N.L("CHURCH_POPE_CAREER_SPECIAL")}</b><span>${FL_I18N.L("CHURCH_RISE_THROUGH_THE_CATHOLIC_CHURCH")}</span></div>${CHEV}</div>${a ? "" : `<div class="sec">${FL_I18N.L("JOBS_AND_ALL")}</div>`}`,
        );
        const t = document.getElementById("occRel").previousElementSibling;
        t && t.classList.contains("sec") && "All" === t.textContent && t.remove(),
          (document.getElementById("occRel").onclick = () => {
            play("choice"), ra();
          }),
          (document.getElementById("occPope").onclick = () => {
            play("choice"), sa(openOccupation);
          });
      }
    }
    return a;
  }),
    Object.assign(window.PAPAL, {
      EVENTS: Ne,
      pickEvent: Qe,
      showEvent: Xe,
      openReligion: ra,
      openCatholicism: sa,
      openChurchActs: na,
      openPath: Z,
      bigCard: U,
      joinFaith: ia,
    });
})();
