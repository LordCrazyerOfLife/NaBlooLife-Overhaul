/* [mod] Chess Career — carrera de ajedrez para NaBlooLife (mod local).
 * Fase 1: rating FIDE (Elo real), títulos con normas, torneos simulados, coach, clases, Pawnder (online simulado).
 * Diseño: ver AJEDREZ.md. Se carga como mod (mods.js, código 64646464) y no toca game.html.
 * Estado: state.chess (JSON puro, se crea perezosamente; cada vida tiene el suyo).
 */
(() => {
  "use strict";

  // Puede cargarse desde mods.js o desde modloader.js. El guard evita que se
  // enganche dos veces y duplique la fila de Chess Career.
  if (window.FL_CHESS || window.__FL_CHESS_LOADING) return;
  window.__FL_CHESS_LOADING = true;

  // ---------------------------------------------------------------- utilidades
  const rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  const gauss = () => {
    let u = 0, v = 0;
    while (!u) u = rnd();
    while (!v) v = rnd();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const ord = (n) => {
    const s = ["th", "st", "nd", "rd"], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };
  const money = (n) => (typeof usd === "function" ? usd(n) : "$" + Math.round(n).toLocaleString("en-US"));
  // localPrice() del juego tiene un mínimo de $5, así que el 0 se maneja aparte
  const price = (n) => (!n ? 0 : typeof localPrice === "function" ? localPrice(n) : n);
  const ICON = {
    pawn: "emoji/265f-fe0f.png",
    trophy: "emoji/1f3c6.png",
    brain: "emoji/1f9e0.png",
    pc: "emoji/1f4bb.png",
    teacher: "emoji/1f9d1-200d-1f3eb.png",
    money: "emoji/1f4b0.png",
    stream: "emoji/1f3a5.png",
    medal: "emoji/1f3c5.png",
    chart: "emoji/1f4c8.png",
    deal: "emoji/1f91d.png",
    fire: "emoji/1f525.png",
    tv: "emoji/1f4fa.png",
    clock: "emoji/23f1-fe0f.png",
    puzzle: "emoji/1f9e9.png",
  };
  const SITE = FL_I18N.L("CHESS_PAWNDER");

  // ---------------------------------------------------------------- estado
  const C = () => {
    const c = (state.chess ||= {});
    if (!c.v) {
      const smarts = (state.stats && state.stats.Smarts) || 50;
      Object.assign(c, {
        v: 1,
        talent: +clampN(0.55 + smarts / 160 + gauss() * 0.18, 0.4, 1.6).toFixed(2), // oculto
        str: 0, // fuerza real oculta (Elo "verdadero")
        fide: null, // rating publicado (null = sin rating)
        unrated: { n: 0, opp: 0, score: 0 }, // partidas para el primer rating
        rgames: 0, // partidas rateadas jugadas
        peak: 0,
        everK10: false,
        title: null,
        wtitle: null,
        norms: { IM: 0, GM: 0 },
        coach: 0, // 0 nadie, 1 club, 2 IM, 3 GM
        online: null, // {bullet, blitz, rapid, n}
        followers: 0,
        earned: 0,
        events: 0,
        best: null, // mejor resultado {name, place, age}
        champion: false,
        yr: null,
      });
      c.str = startStrength();
    }
    if (!c.yr || c.yr.age !== state.age) c.yr = { age: state.age, train: 0, tourneys: 0, online: 0, lessons: 0, stream: 0 };
    return c;
  };

  function startStrength() {
    const smarts = (state.stats && state.stats.Smarts) || 50;
    // un principiante adulto ronda 700–1000; un niño de 6 arranca más bajo pero crece rápido
    const base = 500 + smarts * 4 + Math.min(state.age, 25) * 12;
    return Math.round(clampN(base + gauss() * 80, 400, 1400));
  }

  // ---------------------------------------------------------------- Elo / títulos
  const expected = (ra, rb) => 1 / (1 + Math.pow(10, clampN(rb - ra, -400, 400) / 400));

  function kFactor(c) {
    if (c.everK10) return 10;
    if (c.rgames < 30) return 40;
    if (state.age < 18 && c.fide < 2300) return 40;
    return 20;
  }

  const TITLES = [
    ["GM", 2500, "GM"],
    ["IM", 2400, "IM"],
    ["FM", 2300, null],
    ["CM", 2200, null],
  ];
  const WTITLES = [
    ["WGM", 2300],
    ["WIM", 2200],
    ["WFM", 2100],
    ["WCM", 2000],
  ];
  const TITLE_NAME = {
    GM: FL_I18N.L("CHESS_GRANDMASTER"),
    IM: FL_I18N.L("CHESS_INTERNATIONAL_MASTER"),
    FM: FL_I18N.L("CHESS_FIDE_MASTER"),
    CM: FL_I18N.L("CHESS_CANDIDATE_MASTER"),
    WGM: FL_I18N.L("CHESS_WOMAN_GRANDMASTER"),
    WIM: FL_I18N.L("CHESS_WOMAN_INTERNATIONAL_MASTER"),
    WFM: FL_I18N.L("CHESS_WOMAN_FIDE_MASTER"),
    WCM: FL_I18N.L("CHESS_WOMAN_CANDIDATE_MASTER"),
  };
  const rank = (t) => ["CM", "FM", "IM", "GM"].indexOf(t);

  function checkTitles(c) {
    const got = [];
    if (c.fide == null) return got;
    for (const [t, min, normKey] of TITLES) {
      if (rank(t) <= rank(c.title)) break;
      if (c.peak >= min && (!normKey || c.norms[normKey] >= 3)) {
        c.title = t;
        got.push(t);
        break;
      }
    }
    if (state.gender === "f") {
      const wr = (t) => ["WCM", "WFM", "WIM", "WGM"].indexOf(t);
      for (const [t, min] of WTITLES) {
        if (wr(t) <= wr(c.wtitle)) break;
        const normOk = t === "WGM" ? c.norms.IM >= 3 : t === "WIM" ? c.norms.IM >= 2 : true;
        if (c.peak >= min && normOk) {
          c.wtitle = t;
          got.push(t);
          break;
        }
      }
    }
    return got;
  }

  const titleTag = (c) => c.title || c.wtitle || "";
  const ratingTxt = (c) => (c.fide == null ? FL_I18N.L("CHESS_UNRATED") : String(c.fide));

  // ---------------------------------------------------------------- torneos
  // field: [min, max] del rating de los rivales; topField: rating de las mesas de arriba (suizo)
  const TOURNEYS = [
    { id: "club", name: FL_I18N.L("CHESS_LOCAL_CLUB_OPEN"), rounds: 5, fee: 20, field: [900, 1700], top: 1850, pool: 600, minAge: 6 },
    { id: "youth", name: FL_I18N.L("CHESS_NATIONAL_YOUTH_CHAMPIONSHIP"), rounds: 7, fee: 40, field: [1300, 2000], top: 2250, pool: 3000, maxAge: 18, minFide: 1400 },
    { id: "regional", name: FL_I18N.L("CHESS_REGIONAL_OPEN"), rounds: 7, fee: 60, field: [1400, 2100], top: 2300, pool: 5000, minAge: 8 },
    { id: "national", name: FL_I18N.L("CHESS_NATIONAL_CHAMPIONSHIP"), rounds: 9, fee: 100, field: [2050, 2400], top: 2550, pool: 25000, minFide: 2100, norms: true },
    { id: "intl", name: FL_I18N.L("CHESS_INTERNATIONAL_OPEN"), rounds: 9, fee: 150, field: [1900, 2450], top: 2680, pool: 80000, minFide: 2000, norms: true, abroad: true },
    { id: "elite", name: FL_I18N.L("CHESS_SUPER_GRANDMASTER_INVITATIONAL"), rounds: 9, fee: 0, field: [2680, 2780], top: 2780, pool: 450000, minFide: 2680, invite: true, rr: true },
    { id: "candidates", name: FL_I18N.L("CHESS_CANDIDATES_TOURNAMENT"), rounds: 14, fee: 0, field: [2700, 2790], top: 2790, pool: 800000, minFide: 2730, invite: true, rr: true },
  ];
  const MAX_TOURNEYS = 4;

  function titleFor(r) {
    if (r >= 2500) return rnd() < 0.85 ? "GM" : "IM";
    if (r >= 2400) return rnd() < 0.7 ? "IM" : rnd() < 0.5 ? "GM" : "FM";
    if (r >= 2300) return rnd() < 0.7 ? "FM" : "IM";
    if (r >= 2200) return rnd() < 0.5 ? "CM" : "FM";
    return null;
  }

  function simGame(myStr, oppStr) {
    const e = expected(myStr + gauss() * 60, oppStr);
    const lvl = (myStr + oppStr) / 2;
    const drawBase = clampN(0.08 + (lvl - 1200) / 2600, 0.08, 0.55);
    const d = drawBase * (1 - Math.abs(2 * e - 1));
    const w = clampN(e - d / 2, 0, 1);
    const x = rnd();
    return x < w ? 1 : x < w + d ? 0.5 : 0;
  }

  function pairOpp(t, c, r, score) {
    const [lo, hi] = t.field;
    if (t.rr) return ri(lo, hi);
    // suizo: si vas bien, te emparejan con las mesas de arriba
    const lead = score - r / 2; // + vas arriba, - vas abajo
    const center = clampN((c.fide || c.str) + lead * 90, lo, t.top);
    return Math.round(clampN(center + gauss() * 90, lo - 100, t.top + 60));
  }

  function runTournament(t, c, rounds = t.rounds) {
    const games = [];
    let score = 0;
    for (let r = 0; r < rounds; r++) {
      const opp = pairOpp(t, c, r, score);
      const res = simGame(c.str, opp);
      score += res;
      games.push({ opp, res, title: titleFor(opp) });
    }
    return { games, score };
  }

  const SURNAMES = [
    FL_I18N.L("MAFIA_PETROV"), FL_I18N.L("LANDLORD_NOVAK"), FL_I18N.L("HEALTH_AND_KOWALSKI"), FL_I18N.L("CHESS_GARCIA"), FL_I18N.L("CHURCH_ROSSI"), FL_I18N.L("CHURCH_NAKAMURA"), FL_I18N.L("CHESS_IVANOV"), FL_I18N.L("CHURCH_SILVA"), "Müller", FL_I18N.L("CHESS_KUMAR"), FL_I18N.L("MAFIA_CHEN"), FL_I18N.L("CHURCH_HADDAD"),
    FL_I18N.L("HEALTH_AND_OKAFOR"), FL_I18N.L("BUSINESSES_AND_LARSEN"), FL_I18N.L("LANDLORD_DUBOIS"), FL_I18N.L("CHESS_MORENO"), FL_I18N.L("CHESS_HORVATH"), FL_I18N.L("HEALTH_AND_SATO"), FL_I18N.L("CHESS_KAYA"), FL_I18N.L("HEALTH_AND_LINDQVIST"), FL_I18N.L("CHESS_POPESCU"), FL_I18N.L("CHESS_RAHIMOV"), FL_I18N.L("CHURCH_TANAKA"), FL_I18N.L("CHURCH_ORTEGA"),
    FL_I18N.L("HEALTH_AND_NGUYEN"), FL_I18N.L("CHURCH_KIM"), FL_I18N.L("CHESS_ANDERSEN"), FL_I18N.L("CHESS_VARGAS"), FL_I18N.L("CHESS_YILMAZ"), FL_I18N.L("LANDLORD_MENSAH"), FL_I18N.L("CHESS_BAUER"), FL_I18N.L("CHURCH_COSTA"), FL_I18N.L("BUSINESSES_AND_FISCHER"), FL_I18N.L("CHESS_RAO"), FL_I18N.L("MAFIA_SOKOLOV"), FL_I18N.L("CHESS_HAAS"),
  ];
  const oppName = (title) => `${title ? title + " " : ""}${FL_I18N.L("CHESS_ABCDEFGHIJKLMNOPRSTVYZ")[ri(0, 21)]}. ${pick(SURNAMES)}`;

  function performance(games) {
    const n = games.length;
    const avg = games.reduce((s, g) => s + g.opp, 0) / n;
    const pts = games.reduce((s, g) => s + g.res, 0);
    return Math.round(avg + 800 * (pts / n - 0.5));
  }

  function placeFor(t, score) {
    // posición aproximada según puntos/rounds (los mejores con 75%+ pelean el primer puesto)
    const pct = score / t.rounds;
    if (t.rr) {
      if (pct >= 0.68) return 1;
      if (pct >= 0.6) return ri(2, 3);
      if (pct >= 0.5) return ri(3, 5);
      return ri(5, 8);
    }
    if (pct >= 0.86) return 1;
    if (pct >= 0.78) return ri(1, 3);
    if (pct >= 0.7) return ri(3, 8);
    if (pct >= 0.6) return ri(8, 20);
    return ri(20, 80);
  }

  function prizeFor(t, place) {
    const share = [0, 0.25, 0.15, 0.1, 0.07, 0.05, 0.04, 0.03, 0.025];
    if (place <= 8) return Math.round(t.pool * share[place]);
    if (place <= 15 && !t.rr) return Math.round(t.pool * 0.01);
    return t.rr ? Math.round(t.pool * 0.03) : 0;
  }

  function applyRating(c, games) {
    const before = c.fide;
    if (c.fide == null) {
      // primer rating: 5+ partidas contra rivales con rating, más 2 rivales imaginarios de 1800 que hacen tablas
      for (const g of games) {
        c.unrated.n++;
        c.unrated.opp += g.opp;
        c.unrated.score += g.res;
      }
      if (c.unrated.n >= 5) {
        const n = c.unrated.n + 2;
        const avg = (c.unrated.opp + 3600) / n;
        const p = (c.unrated.score + 1) / n;
        const r = Math.round(Math.min(2200, avg + clampN(800 * (p - 0.5), -800, 800)));
        if (r >= 1400) {
          c.fide = r;
          c.rgames = c.unrated.n;
        } else {
          c.unrated = { n: 0, opp: 0, score: 0 }; // no llegó al piso: sigue sin rating
        }
      }
      return { before, after: c.fide };
    }
    const k = kFactor(c);
    let delta = 0;
    for (const g of games) delta += k * (g.res - expected(c.fide, g.opp));
    c.fide = Math.max(1400, Math.round(c.fide + delta));
    c.rgames += games.length;
    return { before, after: c.fide };
  }

  function checkNorm(t, c, games) {
    if (!t.norms || games.length < 9) return null;
    const perf = performance(games);
    const titled = games.filter((g) => g.title).length;
    const gms = games.filter((g) => g.title === "GM").length;
    const ims = games.filter((g) => g.title === "IM" || g.title === "GM").length;
    if (titled < games.length / 2) return null;
    if (rank(c.title) < rank("GM") && perf >= 2600 && gms >= 3) return "GM";
    if (rank(c.title) < rank("IM") && perf >= 2450 && ims >= 3) return "IM";
    return null;
  }

  function enterTournament(t) {
    const c = C();
    if (c.banUntil > state.age) return notice(FL_I18N.L("RENTALS_BANNED_2"), FL_I18N.L("CHESS_FIDE_SUSPENDED_YOU_UNTIL_AGE", { BAN_UNTIL: c.banUntil }), null, !0);
    if (c.yr.tourneys >= MAX_TOURNEYS)
      return notice(FL_I18N.L("CHESS_TOO_MANY_TOURNAMENTS"), FL_I18N.L("CHESS_YOU_VE_ALREADY_PLAYED_TOURNAMENTS", { MAX_TOURNEYS: MAX_TOURNEYS }), null, !0);
    const fee = price(t.fee) + (t.abroad ? price(900) : 0);
    const parentsPay = state.age < 18; // a los menores les pagan la inscripción los padres
    if (!parentsPay && state.money < fee)
      return notice(FL_I18N.L("MY_JOB_NOT_ENOUGH_MONEY"), FL_I18N.L("CHESS_YOU_NEED_TO_ENTER_FEE", { MONEY: money(fee), VALUE: t.abroad ? " + travel" : "" }), null, !0);
    if (!parentsPay) state.money -= fee;
    c.yr.tourneys++;
    c.events++;

    // Todas las rondas menos la última se simulan; la última es la "partida clave".
    const { games, score } = runTournament(t, c, t.rounds - 1);
    const r = t.rounds - 1;
    const opp = pairOpp(t, c, r, score);
    const oppTitle = titleFor(opp);
    const name = oppName(oppTitle);
    const close = (res) => {
      games.push({ opp, res, title: oppTitle });
      finishTournament(t, c, games, score + res);
    };
    const simulate = () => close(simGame(c.str, opp));
    if (c.autoSim || !window.FL_ENGINE) return simulate();
    jCard({
      tag: FL_I18N.L("AUCTIONS_CHESS"),
      iconSrc: ICON.pawn,
      title: FL_I18N.L("CHESS_FINAL_ROUND"),
      lead: `${FL_I18N.L("CHESS_YOU_HAVE_GOING_INTO_THE", { NAME: t.name, SCORE: score, R: r })}<br><br>${FL_I18N.L("CHESS_YOUR_OPPONENT_IS", { NAME: name, OPP: opp })}`,
      rows: [
        [FL_I18N.L("CHESS_YOUR_RATING"), ratingTxt(c)],
        [FL_I18N.L("PENALTY_OPPONENT"), `${name} (${opp})`],
      ],
      choices: [
        [FL_I18N.L("CHESS_PLAY_THE_GAME"), () => playBoard({
          mode: "game",
          title: FL_I18N.L("CHESS_ROUND", { NAME: t.name, ROUNDS: t.rounds }),
          myColor: rnd() < 0.5 ? "w" : "b",
          oppElo: opp,
          oppName: name,
          myLabel: `${titleTag(c) ? titleTag(c) + " " : ""}${state.first || FL_I18N.L("JOBS_AND_YOU")} (${ratingTxt(c)})`,
          clock: { base: 10 * 60000, inc: 5000 },
          canSimulate: true,
          onSimulate: (evalCp) => close(simGame(c.str + clampN(evalCp, -400, 400), opp)),
          onEnd: (res) => close(res),
        })],
        [FL_I18N.L("CHESS_SIMULATE_IT"), simulate],
      ],
    });
  }

  function finishTournament(t, c, games, score) {
    const perf = performance(games);
    const place = placeFor(t, score);
    const prize = price(prizeFor(t, place));
    const { before, after } = applyRating(c, games);
    if (after != null) {
      c.peak = Math.max(c.peak, after);
      if (after >= 2400) c.everK10 = true;
    }
    const norm = checkNorm(t, c, games);
    if (norm) c.norms[norm]++;
    const newTitles = checkTitles(c);
    if (prize) {
      state.money += prize;
      c.earned += prize;
      typeof chaChing === "function" && chaChing();
    }
    if (!c.best || place < c.best.place || (place === c.best.place && t.pool > c.best.pool))
      c.best = { name: t.name, place, pool: t.pool, age: state.age };
    if (place === 1) c.wins = (c.wins || 0) + 1;
    c.recent = (c.recent || []).concat([{ name: t.name, place, score, rounds: t.rounds, age: state.age }]).slice(-6);
    if (t.id === "candidates" && place === 1) c.candWin = state.age;
    typeof renderStats === "function" && renderStats();

    const delta = before == null ? (after == null ? FL_I18N.L("CHESS_STILL_UNRATED") : FL_I18N.L("CHESS_FIRST_RATING", { AFTER: after })) : `${before} → ${after} (${after - before >= 0 ? "+" : ""}${after - before})`;
    say(
      FL_I18N.L("CHESS_I_PLAYED_THE_AND_SCORED", { NAME: t.name, SCORE: score, ROUNDS: t.rounds, ORD: ord(place) }) +
        (prize ? FL_I18N.L("CHESS_I_WON", { MONEY: money(prize) }) : ""),
    );
    if (norm) say(FL_I18N.L("CHESS_I_EARNED_AN_NORM", { NORM: norm }));
    for (const nt of newTitles) say(FL_I18N.L("CHESS_I_EARNED_THE_TITLE_OF", { TITLE_NAME: TITLE_NAME[nt] }));

    const rows = [
      [FL_I18N.L("PENALTY_SCORE"), `${score}/${t.rounds}`],
      [FL_I18N.L("CHESS_PLACE"), ord(place)],
      [FL_I18N.L("JOBS_AND_PERFORMANCE"), perf],
      [FL_I18N.L("RENTALS_RATING"), delta],
    ];
    if (prize) rows.push([FL_I18N.L("CHESS_PRIZE"), money(prize)]);
    if (norm) rows.push([FL_I18N.L("CHESS_NORM"), FL_I18N.L("CHESS_NORM_3", { NORM: norm, NORMS: c.norms[norm] })]);

    const after_ = () => {
      if (newTitles.length) return titlePopup(newTitles, 0);
      if (t.id === "candidates" && place === 1) return worldMatchOffer();
    };
    jCard({
      tag: FL_I18N.L("AUCTIONS_CHESS"),
      iconSrc: place === 1 ? ICON.trophy : ICON.pawn,
      title: place === 1 ? FL_I18N.L("CHESS_CHAMPION") : t.name,
      lead:
        place === 1
          ? FL_I18N.L("CHESS_YOU_WON_THE", { NAME: t.name })
          : score / t.rounds >= 0.5
            ? FL_I18N.L("CHESS_A_SOLID_TOURNAMENT_AT_THE", { NAME: t.name })
            : FL_I18N.L("CHESS_A_ROUGH_TOURNAMENT_AT_THE", { NAME: t.name }),
      rows,
      choices: [["OK", after_]],
    });
  }

  function titlePopup(list, i) {
    if (i >= list.length) return;
    const t = list[i];
    typeof play === "function" && play("choice");
    jCard({
      tag: FL_I18N.L("AUCTIONS_CHESS"),
      iconSrc: ICON.medal,
      title: FL_I18N.L("CHESS_NEW_TITLE"),
      lead: `${FL_I18N.L("CHESS_FIDE_HAS_AWARDED_YOU_THE", { TITLE_NAME: TITLE_NAME[t], T: t })}<br><br>${FL_I18N.L("CHESS_TITLES_ARE_FOR_LIFE")}`,
      choices: [[FL_I18N.L("CHESS_AWESOME"), () => titlePopup(list, i + 1)]],
    });
  }

  // ---------------------------------------------------------------- campeonato del mundo
  function worldMatchOffer() {
    jCard({
      tag: FL_I18N.L("AUCTIONS_CHESS"),
      iconSrc: ICON.trophy,
      title: FL_I18N.L("CHESS_WORLD_CHAMPIONSHIP_MATCH"),
      lead: FL_I18N.L("CHESS_YOU_WON_THE_CANDIDATES_YOU"),
      choices: [
        [FL_I18N.L("CHESS_PLAY_THE_MATCH"), worldMatch],
        [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), () => say(FL_I18N.L("CHESS_I_DECLINED_MY_WORLD_CHAMPIONSHIP"))],
      ],
    });
  }

  function worldMatch() {
    const c = C();
    const champ = 2800 + ri(-25, 25);
    const champName = pick([FL_I18N.L("CHESS_M_CARLSEN_REYES"), FL_I18N.L("CHESS_A_VOLKOV"), FL_I18N.L("CHESS_D_NAKASHIMA"), FL_I18N.L("CHESS_I_KARIMOV"), FL_I18N.L("CHESS_H_TANAKA")]);
    const st = { me: 0, them: 0, wins: 0, g: 0, tb: false, auto: !!c.autoSim || !window.FL_ENGINE, first: rnd() < 0.5 ? "w" : "b" };
    const MAX = 14;

    const finish = () => {
      let tb = "";
      const won = st.me > st.them;
      if (st.tb) tb = FL_I18N.L("CHESS_AFTER_TIEBREAKS");
      const prize = price(200000 * st.wins + (won ? 600000 : 500000));
      state.money += prize;
      c.earned += prize;
      if (won) {
        c.champion = true;
        c.wins = (c.wins || 0) + 1;
      }
      c.recent = (c.recent || [])
        .concat([{ name: FL_I18N.L("CHESS_WORLD_CHAMPIONSHIP"), place: won ? 1 : 2, score: st.me, rounds: st.g, age: state.age }])
        .slice(-6);
      typeof chaChing === "function" && chaChing();
      typeof renderStats === "function" && renderStats();
      say(won ? FL_I18N.L("CHESS_I_BECAME_THE_WORLD_CHESS", { TB: tb, MONEY: money(prize) }) : FL_I18N.L("CHESS_I_LOST_THE_WORLD_CHAMPIONSHIP", { TB: tb, MONEY: money(prize) }));
      jCard({
        tag: FL_I18N.L("AUCTIONS_CHESS"),
        iconSrc: ICON.trophy,
        title: won ? FL_I18N.L("CHESS_WORLD_CHAMPION") : FL_I18N.L("LIFE_AND_SO_CLOSE"),
        lead: won ? FL_I18N.L("CHESS_YOU_ARE_THE_NEW_WORLD") : FL_I18N.L("CHESS_THE_CHAMPION_KEPT_THE_CROWN"),
        rows: [
          [FL_I18N.L("CHESS_FINAL_SCORE"), `${st.me} – ${st.them}${tb}`],
          [FL_I18N.L("CHESS_PRIZE"), money(prize)],
        ],
        choices: [["OK", () => {}]],
      });
    };

    const record = (r) => {
      st.me += r;
      st.them += 1 - r;
      if (r === 1) st.wins++;
      st.g++;
      next();
    };

    const next = () => {
      if (st.g < MAX) return st.me >= 7.5 || st.them >= 7.5 ? finish() : playOne();
      st.tb = true; // 7-7 tras 14: desempate rapido, de a 2 partidas
      const t = st.g - MAX;
      if (t > 0 && t % 2 === 0 && st.me !== st.them) return finish();
      if (t >= 6) {
        if (st.me === st.them) st.them += 0.5; // el campeon conserva la corona
        return finish();
      }
      playOne();
    };

    const playOne = () => {
      const n = st.g + 1;
      const rapid = st.g >= MAX;
      const color = (st.g % 2 === 0) === (st.first === "w") ? "w" : "b";
      const simOne = () => record(simGame(c.str + (rapid ? 30 : 0), champ));
      if (st.auto) return simOne();
      const label = rapid ? FL_I18N.L("CHESS_TIEBREAK_GAME", { VALUE: n - MAX }) : FL_I18N.L("CHESS_GAME", { N: n });
      jCard({
        tag: FL_I18N.L("AUCTIONS_CHESS"),
        iconSrc: ICON.trophy,
        title: label,
        lead: `${FL_I18N.L("CHESS_WORLD_CHAMPIONSHIP_MATCH_VS", { CHAMP_NAME: champName, CHAMP: champ })}<br><br>${FL_I18N.L("CHESS_YOU_HAVE_THE_PIECES", { VALUE: color === "w" ? "white" : "black" })}`,
        rows: [
          [FL_I18N.L("CHESS_MATCH_SCORE"), `${st.me} – ${st.them}`],
          [FL_I18N.L("CHESS_GAMES_PLAYED"), `${st.g}${rapid ? "" : "/" + MAX}`],
          [FL_I18N.L("CHESS_YOUR_RATING"), ratingTxt(c)],
        ],
        choices: [
          [FL_I18N.L("CHESS_PLAY_THE_GAME"), () => playBoard({
            mode: "game",
            title: FL_I18N.L("CHESS_WORLD_CHAMPIONSHIP_2", { LABEL: label }),
            sub: FL_I18N.L("CHESS_MATCH_SCORE_2", { ME: st.me, THEM: st.them }),
            myColor: color,
            oppElo: champ,
            oppName: champName,
            myLabel: `${titleTag(c) ? titleTag(c) + " " : ""}${state.first || FL_I18N.L("JOBS_AND_YOU")} (${ratingTxt(c)})`,
            clock: rapid ? { base: 15 * 60000, inc: 10000 } : { base: 30 * 60000, inc: 30000 },
            canSimulate: true,
            onSimulate: (evalCp) => record(simGame(c.str + clampN(evalCp, -400, 400), champ)),
            onEnd: (res) => record(res),
          })],
          [FL_I18N.L("CHESS_SIMULATE_THIS_GAME"), simOne],
          [FL_I18N.L("CHESS_SIMULATE_THE_REST"), () => ((st.auto = true), simOne())],
        ],
      });
    };

    playOne();
  }

  // ---------------------------------------------------------------- entrenamiento / coach / clases
  const COACH = [
    { name: FL_I18N.L("CHESS_NO_COACH"), fee: 0, mult: 1 },
    { name: FL_I18N.L("CHESS_CLUB_COACH"), fee: 1500, mult: 1.25 },
    { name: FL_I18N.L("CHESS_IM_COACH"), fee: 6000, mult: 1.5 },
    { name: FL_I18N.L("CHESS_GM_COACH"), fee: 15000, mult: 1.8 },
  ];

  function train() {
    const c = C();
    if (c.yr.train >= 3) return notice(FL_I18N.L("CHESS_BURNED_OUT"), FL_I18N.L("CHESS_YOU_VE_ALREADY_STUDIED_A"), null, !0);
    c.yr.train++;
    const s = state.stats;
    if (s) s.Smarts = Math.min(100, s.Smarts + ri(0, 2));
    typeof renderStats === "function" && renderStats();
    const what = pick([
      FL_I18N.L("CHESS_STUDIED_ENDGAMES"),
      FL_I18N.L("CHESS_SOLVED_TACTICS_PUZZLES"),
      FL_I18N.L("CHESS_WENT_OVER_GRANDMASTER_GAMES"),
      FL_I18N.L("CHESS_WORKED_ON_MY_OPENINGS"),
      FL_I18N.L("CHESS_ANALYZED_MY_LOSSES"),
      FL_I18N.L("CHESS_PRACTICED_CALCULATION"),
    ]);
    say(`I ${what}.`);
    notice(FL_I18N.L("CHESS_STUDY_SESSION"), FL_I18N.L("CHESS_YOU_YOUR_CHESS_IS_IMPROVING", { REPLACE: what.replace("my", "your") }), openChess, !0);
  }

  function coachMenu() {
    const c = C();
    socSelCard({
      tag: FL_I18N.L("AUCTIONS_CHESS"),
      icon: ICON.teacher,
      title: FL_I18N.L("CHESS_HIRE_A_COACH"),
      lead: `${FL_I18N.L("CHESS_A_GOOD_COACH_MAKES_YOU")}<br><br>${FL_I18N.L("CHESS_CURRENT", { NAME: COACH[c.coach].name })}`,
      label: FL_I18N.L("CHESS_COACH"),
      opts: COACH.map((k, i) => `${k.name}${k.fee ? ` (${money(price(k.fee))}/yr)` : ""}${i === c.coach ? " (current)" : ""}`),
      btn: FL_I18N.L("JOBS_AND_CONFIRM"),
      onGo: (i) => {
        const fee = price(COACH[i].fee);
        if (fee && state.money < fee)
          return notice(
            FL_I18N.L("MY_JOB_NOT_ENOUGH_MONEY"),
            FL_I18N.L("CHESS_YOU_NEED_A_YEAR_TO", { MONEY: money(fee), MONEY_2: money(state.money) }),
            null,
            !0,
          );
        c.coach = i;
        say(i ? FL_I18N.L("CHESS_I_HIRED_A_NEW_CHESS", { NAME: COACH[i].name }) : FL_I18N.L("CHESS_I_STOPPED_WORKING_WITH_MY"));
      },
    });
  }

  function lessonRate(c) {
    const t = c.title || "";
    if (c.champion || (c.fide || 0) >= 2700) return 220;
    if (t === "GM") return 150;
    if (t === "IM") return 90;
    if (t === "FM" || c.wtitle === "WGM" || c.wtitle === "WIM") return 60;
    if (t === "CM" || c.wtitle) return 45;
    return 25;
  }

  function giveLessons() {
    const c = C();
    if ((c.fide || 0) < 1800 && !c.title && !c.wtitle)
      return notice(FL_I18N.L("ACCOUNT_MARKET_NOT_YET"), FL_I18N.L("CHESS_YOU_NEED_AT_LEAST_AN"), null, !0);
    if (c.yr.lessons) return notice(FL_I18N.L("CHESS_BOOKED"), FL_I18N.L("CHESS_YOU_ALREADY_HAVE_YOUR_STUDENTS"), null, !0);
    if (state.age < 14) return notice(FL_I18N.L("JOBS_AND_TOO_YOUNG_2"), FL_I18N.L("CHESS_PARENTS_WON_T_HIRE_A"), null, !0);
    c.yr.lessons = 1;
    const hours = ri(60, 220);
    const pay = price(lessonRate(c) * hours);
    state.money += pay;
    c.earned += pay;
    typeof chaChing === "function" && chaChing();
    typeof renderStats === "function" && renderStats();
    say(FL_I18N.L("CHESS_I_GAVE_HOURS_OF_CHESS", { HOURS: hours, MONEY: money(pay) }));
    notice(FL_I18N.L("CHESS_CHESS_LESSONS"), FL_I18N.L("CHESS_YOU_TAUGHT_HOURS_OF_LESSONS", { HOURS: hours, MONEY: money(pay) }), null, !0);
  }

  // ---------------------------------------------------------------- Pawnder (online)
  const MODES = { bullet: -120, blitz: -40, rapid: 60 }; // fuerza online relativa a la fuerza real

  function pawnderJoin() {
    const c = C();
    if (state.age < 8) return notice(SITE, FL_I18N.L("CHESS_YOU_RE_TOO_YOUNG_TO"), null, !0);
    c.online = { bullet: 800, blitz: 800, rapid: 800, n: 0 };
    say(FL_I18N.L("CHESS_I_MADE_AN_ACCOUNT_ON", { SITE: SITE }));
    notice(SITE, FL_I18N.L("CHESS_WELCOME_TO_YOUR_RATINGS_START", { SITE: SITE }), null, !0);
    openChess();
  }

  function pawnderPlay(mode) {
    const c = C();
    if (c.yr.online >= 3) return notice(SITE, FL_I18N.L("CHESS_YOU_VE_PLAYED_ENOUGH_ONLINE"), null, !0);
    c.yr.online++;
    const o = c.online;
    const before = o[mode];
    const myStr = c.str + MODES[mode];
    let w = 0, d = 0, l = 0;
    const n = mode === "bullet" ? 40 : mode === "blitz" ? 25 : 12;
    for (let i = 0; i < n; i++) {
      const opp = o[mode] + ri(-80, 80);
      const r = simGame(myStr, opp);
      r === 1 ? w++ : r ? d++ : l++;
      const k = o.n < 20 ? 48 : 16; // provisional: se mueve fuerte
      o[mode] = Math.max(100, Math.round(o[mode] + k * (r - expected(o[mode], opp))));
      o.n++;
    }
    const delta = o[mode] - before;
    say(FL_I18N.L("CHESS_I_PLAYED_GAMES_ON_W", { N: n, MODE: mode, SITE: SITE, W: w, D: d, L: l }));
    jCard({
      tag: SITE,
      iconSrc: ICON.pc,
      title: FL_I18N.L("CHESS_SESSION", { VALUE: mode[0].toUpperCase() + mode.slice(1) }),
      lead: FL_I18N.L("CHESS_YOU_PLAYED_GAMES", { N: n, MODE: mode }),
      rows: [
        [FL_I18N.L("BASKETBALL_RESULT"), `${w}W ${d}D ${l}L`],
        [FL_I18N.L("RENTALS_RATING"), `${before} → ${o[mode]} (${delta >= 0 ? "+" : ""}${delta})`],
      ],
      choices: [["OK", openChess]],
    });
  }

  function titledTuesday() {
    const c = C();
    if (!c.title && !c.wtitle) return notice(SITE, FL_I18N.L("CHESS_ONLY_TITLED_PLAYERS_CAN_PLAY"), null, !0);
    if (c.yr.online >= 3) return notice(SITE, FL_I18N.L("CHESS_YOU_VE_PLAYED_ENOUGH_ONLINE"), null, !0);
    c.yr.online++;
    let score = 0;
    for (let r = 0; r < 11; r++) {
      const opp = clampN(2450 + (score - r / 2) * 70 + gauss() * 90, 2250, 3150);
      score += simGame(c.str - 40, opp);
    }
    const pay = [0, 2500, 1500, 1000, 700, 400, 400, 250, 250, 250, 250];
    const place = score >= 10 ? 1 : score >= 9.5 ? ri(1, 3) : score >= 9 ? ri(2, 6) : score >= 8 ? ri(5, 20) : ri(20, 300);
    const prize = place <= 10 ? price(pay[place]) : 0;
    if (prize) {
      state.money += prize;
      c.earned += prize;
      typeof chaChing === "function" && chaChing();
    }
    c.followers += Math.round((score >= 9 ? 3000 : 400) * (1 + rnd()));
    typeof renderStats === "function" && renderStats();
    say(FL_I18N.L("CHESS_I_PLAYED_TITLED_TUESDAY_AND", { SITE: SITE, SCORE: score, VALUE: prize ? `, winning ${money(prize)}` : "" }));
    jCard({
      tag: SITE,
      iconSrc: ICON.clock,
      title: FL_I18N.L("CHESS_TITLED_TUESDAY"),
      lead: FL_I18N.L("CHESS_11_ROUNDS_OF_5_MINUTE"),
      rows: [[FL_I18N.L("PENALTY_SCORE"), `${score}/11`], [FL_I18N.L("CHESS_PLACE"), `#${place}`], ...(prize ? [[FL_I18N.L("CHESS_PRIZE"), money(prize)]] : [])],
      choices: [["OK", openChess]],
    });
  }

  function stream() {
    const c = C();
    const best = c.online ? Math.max(c.online.bullet, c.online.blitz, c.online.rapid) : 0;
    if (!c.title && best < 1800) return notice(SITE, FL_I18N.L("CHESS_NOBODY_WATCHES_A_STREAM_FROM"), null, !0);
    if (c.yr.stream) return notice(SITE, FL_I18N.L("CHESS_YOU_VE_ALREADY_DONE_YOUR"), null, !0);
    c.yr.stream = 1;
    const appeal = (c.title === "GM" ? 3 : c.title ? 1.8 : 1) * (1 + (state.stats.Looks || 50) / 200);
    const gain = Math.round(ri(300, 2500) * appeal * (c.followers < 1000 ? 1 : 1 + Math.log10(c.followers) / 4));
    c.followers += gain;
    say(FL_I18N.L("CHESS_I_STREAMED_CHESS_ON_AND", { SITE: SITE, TO_LOCALE_STRING: gain.toLocaleString("en-US") }));
    notice(SITE + " stream", FL_I18N.L("CHESS_YOU_GAINED_FOLLOWERS_YOU_HAVE", { TO_LOCALE_STRING: gain.toLocaleString("en-US"), TO_LOCALE_STRING_2: c.followers.toLocaleString("en-US") }), null, !0);
  }

  // ---------------------------------------------------------------- tablero (fase 3)
  const CSS = `
  .flc{position:absolute;inset:0;z-index:9000;background:#13213a;display:flex;flex-direction:column;align-items:center;
    color:#eaf2ff;padding:10px 8px 14px;box-sizing:border-box;overflow-y:auto;font-family:inherit}
  .flc *{box-sizing:border-box}
  .flc-title{font-weight:900;font-size:16px;letter-spacing:.5px;text-align:center;margin:2px 0 4px}
  .flc-sub{font-size:13px;opacity:.85;text-align:center;margin-bottom:4px}
  .flc-player{width:100%;max-width:420px;display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.07);
    border-radius:10px;padding:6px 10px;margin:6px 0}
  .flc-player .nm{flex:1;font-weight:800;font-size:14px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
  .flc-player img{width:22px;height:22px}
  .flc-clock{font-variant-numeric:tabular-nums;font-weight:900;background:#0b1424;padding:4px 10px;border-radius:8px;min-width:66px;text-align:center}
  .flc-clock.on{background:#eaf2ff;color:#0b1424}.flc-clock.low{background:#d0342c;color:#fff}
  .flc-board{display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);width:min(100%,420px);aspect-ratio:1/1;flex:none;border-radius:6px;overflow:hidden;
    box-shadow:0 6px 18px rgba(0,0,0,.45);touch-action:manipulation;user-select:none}
  .flc-sq{position:relative;display:flex;align-items:center;justify-content:center;cursor:pointer}
  .flc-l{background:#eed9b6}.flc-d{background:#b58863}
  .flc-last{background-image:linear-gradient(rgba(255,226,70,.42),rgba(255,226,70,.42))}
  .flc-sel{box-shadow:inset 0 0 0 4px rgba(255,214,0,.9)}
  .flc-hint{box-shadow:inset 0 0 0 4px rgba(60,200,90,.95)}
  .flc-bad{box-shadow:inset 0 0 0 4px rgba(230,50,50,.95)}
  .flc-chk{background-image:radial-gradient(circle,rgba(255,40,40,.9) 0,rgba(255,40,40,.35) 55%,transparent 72%)}
  .flc-dot::after{content:"";position:absolute;width:28%;height:28%;border-radius:50%;background:rgba(20,30,20,.33)}
  .flc-cap::after{content:"";position:absolute;inset:5%;border-radius:50%;border:4px solid rgba(20,30,20,.33)}
  .flc-sq svg{width:96%;height:96%;pointer-events:none;position:relative;z-index:1}
  .flc-co{position:absolute;font-size:9px;font-weight:900;opacity:.75;pointer-events:none}
  .flc-co.f{right:2px;bottom:0}.flc-co.r{left:2px;top:0}
  .flc-l .flc-co{color:#b58863}.flc-d .flc-co{color:#eed9b6}
  .flc-status{min-height:22px;margin:6px 0 8px;font-weight:800;text-align:center;font-size:14px}
  .flc-btns{display:flex;gap:8px;width:100%;max-width:420px}
  .flc-btns button{flex:1;border:0;border-radius:10px;padding:11px 6px;font:inherit;font-weight:900;color:#fff;background:#1a6fd1;cursor:pointer}
  .flc-btns .red{background:#d0342c}.flc-btns .gray{background:#4b5a72}.flc-btns .green{background:#2e9e4f}
  .flc-modal{position:absolute;inset:0;background:rgba(5,10,20,.72);display:flex;align-items:center;justify-content:center;z-index:5}
  .flc-card{background:#1d2f4f;border:2px solid #3fa7ff;border-radius:14px;padding:18px 16px;width:86%;max-width:340px;text-align:center}
  .flc-card h3{margin:0 0 8px;font-size:22px}.flc-card p{margin:0 0 14px;opacity:.9}
  .flc-promo{display:flex;gap:6px;justify-content:center}.flc-promo div{width:62px;height:62px;background:#eed9b6;border-radius:8px;cursor:pointer}
  .flc-promo svg{width:100%;height:100%}`;

  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="flc-gB" x1="18" x2="82" y1="0" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#050505"/><stop offset=".28" stop-color="#4b4b4f"/><stop offset=".45" stop-color="#26262a"/>
      <stop offset=".8" stop-color="#0d0d0f"/><stop offset="1" stop-color="#000"/></linearGradient>
    <linearGradient id="flc-gW" x1="18" x2="82" y1="0" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#b9ae98"/><stop offset=".28" stop-color="#fffdf6"/><stop offset=".5" stop-color="#efe6d3"/>
      <stop offset=".85" stop-color="#cbbfa6"/><stop offset="1" stop-color="#a69a82"/></linearGradient>
    <radialGradient id="flc-gloss" cx=".35" cy=".25" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <g id="flc-base"><rect x="22" y="84" width="56" height="10" rx="4"/><ellipse cx="50" cy="84" rx="28" ry="3.6"/><rect x="27" y="77" width="46" height="8" rx="3.5"/></g>
    <g id="flc-p"><use href="#flc-base"/><path d="M36 78 C38 66 44 62 44.5 57 L55.5 57 C56 62 62 66 64 78 Z"/><ellipse cx="50" cy="56" rx="13" ry="3.6"/><circle cx="50" cy="41" r="12.5"/></g>
    <g id="flc-r"><use href="#flc-base"/><path d="M34 78 L37.5 48 L62.5 48 L66 78 Z"/><rect x="33" y="44" width="34" height="6" rx="2.5"/>
      <path d="M31 45 L31 25 L39.5 25 L39.5 31.5 L45.5 31.5 L45.5 25 L54.5 25 L54.5 31.5 L60.5 31.5 L60.5 25 L69 25 L69 45 Z"/></g>
    <g id="flc-b"><use href="#flc-base"/><path d="M35 78 C39 67 44 61 44.5 53 L55.5 53 C56 61 61 67 65 78 Z"/><ellipse cx="50" cy="52" rx="12.5" ry="3.4"/>
      <path d="M50 19 C37 29 37.5 44 42 50 L58 50 C62.5 44 63 29 50 19 Z"/><circle cx="50" cy="15.5" r="4.2"/></g>
    <g id="flc-n"><use href="#flc-base"/><path d="M33 78 C33 67 39 61 44 55 C39 53 32 51 29.5 47 C27.5 43.5 29.5 39 34 37.5 L44 34.5 C45.5 29 44 23 47.5 15.5 L52.5 22 C61 22.5 69 31 69 45 C69 59 64.5 67 67 78 Z"/></g>
    <g id="flc-q"><use href="#flc-base"/><path d="M34 78 C39 65 43 57 43 47 L57 47 C57 57 61 65 66 78 Z"/><ellipse cx="50" cy="46.5" rx="14.5" ry="3.8"/>
      <path d="M36 43 L31 23 L40 33 L41.5 18 L46.5 31 L50 14 L53.5 31 L58.5 18 L60 33 L69 23 L64 43 Z"/>
      <circle cx="31" cy="21.5" r="3.4"/><circle cx="41.5" cy="16.5" r="3.4"/><circle cx="50" cy="12.5" r="3.6"/><circle cx="58.5" cy="16.5" r="3.4"/><circle cx="69" cy="21.5" r="3.4"/></g>
    <g id="flc-k"><use href="#flc-base"/><path d="M34 78 C39 65 43 57 43 47 L57 47 C57 57 61 65 66 78 Z"/><ellipse cx="50" cy="46.5" rx="14.5" ry="3.8"/>
      <path d="M37 43 C32 31 39 25 50 27 C61 25 68 31 63 43 Z"/><rect x="47" y="7" width="6" height="21" rx="1.5"/><rect x="41.5" y="11.5" width="17" height="6" rx="1.5"/></g>
  </defs></svg>`;

  const DETAIL = {
    b: (c) => `<path d="M54 29 L46 40" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`,
    n: (c) => `<circle cx="48.5" cy="31" r="2.2" fill="${c}"/><path d="M33.5 43 L37 43" stroke="${c}" stroke-width="2" stroke-linecap="round"/>
      <path d="M56 25 C62 31 64 40 63 50 M60 27 C66 34 67 45 65.5 56" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`,
  };
  function pieceSvg(kind, white) {
    return `<svg viewBox="6 4 88 92"><g fill="url(#flc-g${white ? "W" : "B"})" stroke="${white ? "#7d725e" : "#000"}" stroke-width="1.4" stroke-linejoin="round"><use href="#flc-${kind}"/></g>
      <g fill="url(#flc-gloss)" opacity="${white ? 0.6 : 0.9}"><use href="#flc-${kind}"/></g>${DETAIL[kind] ? DETAIL[kind](white ? "#8a7f69" : "#5a5a60") : ""}</svg>`;
  }

  // El bot piensa en un Web Worker si se puede (la UI y el reloj siguen andando); si no, en el hilo principal.
  let worker = null, wid = 0;
  const wwait = new Map();
  function botAsk(g, elo) {
    const E = window.FL_ENGINE;
    if (worker) {
      return new Promise((res) => {
        const id = ++wid;
        const timer = setTimeout(() => (wwait.delete(id), res(E.botMove(g, elo))), 15000);
        wwait.set(id, (data) => {
          clearTimeout(timer);
          res((data.uci && g.find(data.uci)) || E.botMove(g, elo));
        });
        worker.postMessage({ id, fen: g.fen(), elo });
      });
    }
    return new Promise((res) => setTimeout(() => res(E.botMove(g, elo)), 30));
  }

  const fmtClock = (ms) => {
    ms = Math.max(0, ms);
    const s = Math.ceil(ms / 1000);
    return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : `0:${String(s).padStart(2, "0")}${ms < 10000 ? "." + Math.floor((ms % 1000) / 100) : ""}`;
  };

  /* opts: { mode: "game"|"puzzle", title, sub, fen, myColor "w"|"b", oppElo, oppName, myLabel,
             clock: {base, inc}|null, canSimulate, onSimulate(evalCp), onEnd(result), puzzle: {k, s} } */
  function playBoard(opts) {
    const E = window.FL_ENGINE;
    const phone = document.querySelector(".phone") || document.body;
    if (!document.getElementById("flc-style")) {
      const st = document.createElement("style");
      st.id = "flc-style";
      st.textContent = CSS;
      document.head.append(st);
    }
    const g = new E.Game(opts.fen || E.START);
    const me = opts.myColor === "b" ? E.BLACK : 0;
    const flip = me === E.BLACK;
    const wrap = document.createElement("div");
    wrap.className = "flc";
    const puzzle = opts.mode === "puzzle";
    wrap.innerHTML =
      DEFS +
      `<div class="flc-title">${opts.title || FL_I18N.L("AUCTIONS_CHESS")}</div>${opts.sub ? `<div class="flc-sub">${opts.sub}</div>` : ""}` +
      (puzzle ? "" : `<div class="flc-player"><img src="${ICON.pawn}"><div class="nm">${opts.oppName} (${opts.oppElo})</div><div class="flc-clock" id="flcOppClk"></div></div>`) +
      `<div class="flc-board" id="flcBoard"></div>` +
      (puzzle ? "" : `<div class="flc-player"><img src="${ICON.brain}"><div class="nm">${opts.myLabel || FL_I18N.L("JOBS_AND_YOU")}</div><div class="flc-clock" id="flcMyClk"></div></div>`) +
      `<div class="flc-status" id="flcStatus"></div><div class="flc-btns" id="flcBtns"></div>`;
    phone.append(wrap);
    if (getComputedStyle(phone).position === "static") phone.style.position = "relative";

    const boardEl = wrap.querySelector("#flcBoard");
    const statusEl = wrap.querySelector("#flcStatus");
    const btns = wrap.querySelector("#flcBtns");
    let sel = -1, targets = [], last = null, over = false, thinking = false, mark = null, badSq = -1;
    const clk = opts.clock ? { me: opts.clock.base, opp: opts.clock.base, inc: opts.clock.inc } : null;
    let tickAt = Date.now(), timer = null, lastDraw = -99;
    let pIdx = 0, hinted = false;

    const status = (t) => (statusEl.innerHTML = t);
    const sqAt = (i) => {
      const r = Math.floor(i / 8), f = i % 8;
      return (flip ? 7 - r : r) * 16 + (flip ? 7 - f : f);
    };

    function render() {
      let html = "";
      const kSq = g.inCheck() ? g.kings[g.turn ? 1 : 0] : -1;
      for (let i = 0; i < 64; i++) {
        const s = sqAt(i), p = g.b[s];
        const dark = ((s >> 4) + (s & 7)) & 1;
        const cls = ["flc-sq", dark ? "flc-d" : "flc-l"];
        if (last && (s === last.from || s === last.to)) cls.push("flc-last");
        if (s === sel) cls.push("flc-sel");
        if (s === kSq) cls.push("flc-chk");
        if (mark && mark.sqs.includes(s)) cls.push(mark.cls);
        if (s === badSq) cls.push("flc-bad");
        const t = targets.find((m) => m.to === s);
        if (t) cls.push(p ? "flc-cap" : "flc-dot");
        const r = Math.floor(i / 8), f = i % 8;
        const co =
          (f === 0 ? `<span class="flc-co r">${8 - (s >> 4)}</span>` : "") + (r === 7 ? `<span class="flc-co f">${"abcdefgh"[s & 7]}</span>` : "");
        html += `<div class="${cls.join(" ")}" data-s="${s}">${co}${p ? pieceSvg(" pnbrqk"[E.type(p)], !E.col(p)) : ""}</div>`;
      }
      boardEl.innerHTML = html;
      if (clk) {
        const mc = wrap.querySelector("#flcMyClk"), oc = wrap.querySelector("#flcOppClk");
        mc.textContent = fmtClock(clk.me);
        oc.textContent = fmtClock(clk.opp);
        mc.className = "flc-clock" + (!over && g.turn === me ? " on" : "") + (clk.me < 20000 ? " low" : "");
        oc.className = "flc-clock" + (!over && g.turn !== me ? " on" : "") + (clk.opp < 20000 ? " low" : "");
      } else if (!puzzle) {
        wrap.querySelector("#flcMyClk").textContent = "";
        wrap.querySelector("#flcOppClk").textContent = "";
      }
    }

    function buttons(list) {
      btns.innerHTML = list.map(([label, cls], i) => `<button class="${cls || ""}" data-b="${i}">${label}</button>`).join("");
      btns.querySelectorAll("button").forEach((b) => (b.onclick = () => list[+b.dataset.b][2]()));
    }

    function close() {
      over = true;
      clearInterval(timer);
      wrap.remove();
    }

    function modal(html, list) {
      const m = document.createElement("div");
      m.className = "flc-modal";
      m.innerHTML = `<div class="flc-card">${html}<div class="flc-btns" style="margin-top:6px"></div></div>`;
      wrap.append(m);
      const b = m.querySelector(".flc-btns");
      b.innerHTML = list.map(([label, cls], i) => `<button class="${cls || ""}" data-b="${i}">${label}</button>`).join("");
      b.querySelectorAll("button").forEach((x) => (x.onclick = () => (m.remove(), list[+x.dataset.b][2]())));
      return m;
    }

    // ---- fin de partida (modo game)
    function endGame(result, reason) {
      if (over) return;
      over = true;
      clearInterval(timer);
      render();
      typeof play === "function" && play("choice");
      const t = result === 1 ? FL_I18N.L("LIFE_STAGES_YOU_WON") : result === 0.5 ? FL_I18N.L("CHESS_IT_S_A_DRAW") : FL_I18N.L("CRIME_EXTRA_YOU_LOST");
      modal(`<h3>${t}</h3><p>${reason}</p>`, [[FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"), "", () => (close(), opts.onEnd && opts.onEnd(result))]]);
    }

    function checkOver() {
      const st = g.status();
      if (!st.over) return false;
      const res = st.result === "1/2-1/2" ? 0.5 : (st.result === "1-0") === (me === 0) ? 1 : 0;
      endGame(res, st.reason === "checkmate" ? (res ? FL_I18N.L("MENUS_AND_CHECKMATE") : FL_I18N.L("CHESS_YOU_GOT_CHECKMATED")) : FL_I18N.L("CHESS_DRAW_BY", { REASON: st.reason }));
      return true;
    }

    // ---- reloj
    if (clk) {
      timer = setInterval(() => {
        if (over) return;
        const now = Date.now(), dt = now - tickAt;
        tickAt = now;
        if (g.turn === me && !thinking) {
          clk.me -= dt;
          if (clk.me <= 0) {
            clk.me = 0;
            return endGame(0, FL_I18N.L("CHESS_YOU_RAN_OUT_OF_TIME"));
          }
        }
        const mc = wrap.querySelector("#flcMyClk");
        mc && (mc.textContent = fmtClock(clk.me), mc.classList.toggle("low", clk.me < 20000));
      }, 100);
    }

    // ---- turno del bot
    async function botTurn() {
      if (over || g.turn === me) return;
      thinking = true;
      status(FL_I18N.L("CHESS_OPPONENT_IS_THINKING"));
      const started = Date.now();
      const m = await botAsk(g, opts.oppElo);
      const wait = 450 - (Date.now() - started);
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      if (over) return;
      if (clk) {
        // el bot "usa" tiempo simulado proporcional a su reloj
        const used = Math.min(clk.opp - 200, clk.opp / 35 + rnd() * 2500);
        clk.opp = Math.max(100, clk.opp - Math.max(300, used)) + clk.inc;
      }
      if (m) {
        last = g.play(m);
        typeof play === "function" && play("choice");
      }
      thinking = false;
      tickAt = Date.now();
      render();
      if (!checkOver()) status(g.inCheck() ? FL_I18N.L("CHESS_CHECK_YOUR_MOVE") : FL_I18N.L("CHESS_YOUR_MOVE"));
    }

    // ---- puzzles
    function puzzleNext() {
      // tras una jugada correcta del jugador: responde el rival o se resuelve
      pIdx++;
      const sol = opts.puzzle.s;
      if (pIdx >= sol.length || g.status().over) return puzzleDone(true);
      thinking = true;
      setTimeout(() => {
        last = g.play(sol[pIdx]);
        pIdx++;
        thinking = false;
        render();
        status(FL_I18N.L("CHESS_CORRECT_KEEP_GOING"));
        if (pIdx >= sol.length) puzzleDone(true);
      }, 500);
    }

    function puzzleDone(ok, why) {
      over = true;
      render();
      const sol = opts.puzzle.s;
      if (!ok) {
        // mostrar la jugada correcta
        const g2 = new E.Game(opts.fen);
        for (let i = 0; i < pIdx; i++) g2.play(sol[i]);
        const m = g2.find(sol[pIdx]);
        if (m) mark = { sqs: [m.from, m.to], cls: "flc-hint" };
        render();
        status(FL_I18N.L("CHESS_THE_ANSWER_WAS", { WHY: why || FL_I18N.L("CHESS_NOT_QUITE"), SAN: m ? g2.san(m) : sol[pIdx] }));
      } else status(hinted ? FL_I18N.L("CHESS_SOLVED_WITH_A_HINT") : FL_I18N.L("CHESS_SOLVED"));
      typeof play === "function" && play("choice");
      buttons([
        [FL_I18N.L("CHESS_NEXT_PUZZLE"), "green", () => (close(), opts.onEnd && opts.onEnd(ok, { next: true, hinted }))],
        [FL_I18N.L("MAFIA_DONE"), "gray", () => (close(), opts.onEnd && opts.onEnd(ok, { next: false, hinted }))],
      ]);
    }

    // ---- jugada del jugador
    function tryMove(m) {
      const doIt = (mv) => {
        sel = -1;
        targets = [];
        if (puzzle) {
          const want = opts.puzzle.s[pIdx];
          const uci = g.uci(mv);
          last = g.play(mv);
          render();
          const mateOk = opts.puzzle.k !== "tactic" && g.status().over && g.inCheck();
          if (uci === want || mateOk) return puzzleNext();
          badSq = mv.from; // la pieza que moviste mal queda en rojo; la respuesta, en verde
          g.unmake();
          last = null;
          return puzzleDone(false, FL_I18N.L("CHESS_WRONG_MOVE"));
        }
        if (clk) clk.me += clk.inc;
        last = g.play(mv);
        typeof play === "function" && play("choice");
        render();
        if (!checkOver()) botTurn();
      };
      const promos = targets.filter((t) => t.to === m.to && t.from === m.from && t.promo);
      if (promos.length > 1) {
        const white = me === 0;
        const md = modal(
          `<h3>${FL_I18N.L("CHESS_PROMOTE_TO")}</h3><div class="flc-promo">${["q", "r", "b", "n"].map((k) => `<div data-k="${k}">${pieceSvg(k, white)}</div>`).join("")}</div>`,
          [],
        );
        md.querySelectorAll("[data-k]").forEach(
          (d) =>
            (d.onclick = () => {
              md.remove();
              doIt(promos.find((p) => " pnbrqk"[E.type(p.promo)] === d.dataset.k));
            }),
        );
        return;
      }
      doIt(m);
    }

    boardEl.addEventListener("click", (ev) => {
      const el = ev.target.closest(".flc-sq");
      if (!el || over || thinking || g.turn !== me) return;
      const s = +el.dataset.s;
      const t = targets.find((m) => m.to === s);
      if (sel >= 0 && t) return tryMove(t);
      const p = g.b[s];
      if (p && E.col(p) === me && s !== sel) {
        sel = s;
        targets = g.moves().filter((m) => m.from === s);
      } else {
        sel = -1;
        targets = [];
      }
      mark = null;
      render();
    });

    // ---- botones
    if (puzzle) {
      const side = g.turn ? FL_I18N.L("AVATAR_AND_BLACK") : FL_I18N.L("AVATAR_AND_WHITE");
      const goal = opts.puzzle.k === "mate1" ? FL_I18N.L("CHESS_CHECKMATE_IN_1") : opts.puzzle.k === "mate2" ? FL_I18N.L("CHESS_CHECKMATE_IN_2") : FL_I18N.L("CHESS_FIND_THE_BEST_MOVE");
      status(FL_I18N.L("CHESS_TO_MOVE", { SIDE: side, GOAL: goal }));
      buttons([
        [FL_I18N.L("CHESS_HINT"), "", () => {
          if (over) return;
          hinted = true;
          const m = g.find(opts.puzzle.s[pIdx]);
          if (m) (mark = { sqs: [m.from], cls: "flc-hint" }), render();
        }],
        [FL_I18N.L("KID_EVENTS_GIVE_UP"), "red", () => !over && puzzleDone(false, "")],
      ]);
    } else {
      const list = [
        [FL_I18N.L("CHESS_RESIGN_GAME"), "red", () => !over && modal(`<h3>${FL_I18N.L("ZOO_RESIGN")}</h3><p>${FL_I18N.L("CHESS_THIS_COUNTS_AS_A_LOSS")}</p>`, [
          [FL_I18N.L("CHESS_RESIGN_GAME"), "red", () => endGame(0, FL_I18N.L("CHESS_YOU_RESIGNED"))],
          [FL_I18N.L("KID_SOCIAL_KEEP_PLAYING"), "gray", () => {}],
        ])],
        [FL_I18N.L("CHESS_OFFER_DRAW"), "gray", () => {
          if (over || g.turn !== me || thinking) return;
          if (g.full - lastDraw < 8) return status(FL_I18N.L("CHESS_YOU_JUST_OFFERED_A_DRAW"));
          lastDraw = g.full;
          const a = E.analyze(g, 2, 30000);
          const botView = a ? -a.scores[0].s : 0; // la evaluación es del bando que mueve (tú)
          if ((g.full >= 20 && Math.abs(botView) <= 40) || botView <= -150) endGame(0.5, FL_I18N.L("CHESS_YOUR_OPPONENT_ACCEPTED_THE_DRAW"));
          else status(FL_I18N.L("CHESS_YOUR_OPPONENT_DECLINED_THE_DRAW"));
        }],
      ];
      if (opts.canSimulate)
        list.push([FL_I18N.L("CHESS_SIMULATE"), "", () => {
          if (over) return;
          const a = E.analyze(g, 1, 20000);
          const mine = a ? (g.turn === me ? a.scores[0].s : -a.scores[0].s) : 0;
          close();
          opts.onSimulate && opts.onSimulate(mine);
        }]);
      buttons(list);
      status(me === 0 ? FL_I18N.L("CHESS_YOU_HAVE_THE_WHITE_PIECES") : FL_I18N.L("CHESS_YOU_HAVE_THE_BLACK_PIECES"));
    }
    render();
    if (!puzzle && g.turn !== me) botTurn();
    return { close, game: g };
  }

  // ---------------------------------------------------------------- puzzles (fase 2)
  function puzzlePick(c) {
    const all = window.FL_PUZZLES || [];
    if (!all.length) return null;
    const seen = new Set(c.pseen || []);
    let best = null, bd = 1e9;
    for (let i = 0; i < all.length; i++) {
      if (seen.has(i)) continue;
      const d = Math.abs(all[i].r - c.puzzle) + rnd() * 120;
      if (d < bd) (bd = d), (best = i);
    }
    if (best == null) {
      c.pseen = [];
      return puzzlePick(c);
    }
    return best;
  }

  function startPuzzle() {
    const c = C();
    if (!window.FL_ENGINE || !window.FL_PUZZLES) return notice(FL_I18N.L("CHESS_LOADING"), FL_I18N.L("CHESS_THE_CHESS_BOARD_IS_STILL"), null, !0);
    if (c.puzzle == null) c.puzzle = 800;
    const i = puzzlePick(c);
    if (i == null) return notice(FL_I18N.L("CHESS_PUZZLES"), FL_I18N.L("CHESS_NO_PUZZLES_AVAILABLE"), null, !0);
    const pz = window.FL_PUZZLES[i];
    playBoard({
      mode: "puzzle",
      title: FL_I18N.L("CHESS_PUZZLE_RATED", { R: pz.r }),
      sub: FL_I18N.L("CHESS_YOUR_PUZZLE_RATING", { PUZZLE: c.puzzle }),
      fen: pz.f,
      myColor: pz.f.split(" ")[1],
      puzzle: { k: pz.k, s: pz.s },
      onEnd: (ok, info) => {
        (c.pseen ||= []).push(i);
        if (c.pseen.length > 150) c.pseen.shift();
        const k = info.hinted && ok ? 16 : 32;
        const before = c.puzzle;
        c.puzzle = Math.max(100, Math.round(c.puzzle + k * ((ok ? 1 : 0) - expected(c.puzzle, pz.r))));
        c.psolved = (c.psolved || 0) + (ok ? 1 : 0);
        c.yr.puzzles = (c.yr.puzzles || 0) + 1;
        if (c.yr.puzzles === 1) say(FL_I18N.L("CHESS_I_SPENT_SOME_TIME_SOLVING"));
        if (info.next) startPuzzle();
        else {
          notice(FL_I18N.L("CHESS_PUZZLES"), FL_I18N.L("CHESS_PUZZLE_RATING", { BEFORE: before, PUZZLE: c.puzzle }), null, !0);
          openChess();
        }
      },
    });
  }

  // ---------------------------------------------------------------- Pawnder: partida en vivo
  function pawnderLive() {
    const c = C();
    if (!window.FL_ENGINE) return notice(FL_I18N.L("CHESS_LOADING"), FL_I18N.L("CHESS_THE_CHESS_BOARD_IS_STILL"), null, !0);
    const o = c.online;
    const oppElo = Math.max(250, o.rapid + ri(-60, 60));
    const user = pick(["knightrider", "pawnstar", "e4enjoyer", "blunderbuss", "gambitgoblin", "rookie_mistake", "zugzwanged", "castlequeen", "forkinghell", "mateinone"]) + ri(1, 999);
    playBoard({
      mode: "game",
      title: FL_I18N.L("CHESS_RAPID_5_3", { SITE: SITE }),
      myColor: rnd() < 0.5 ? "w" : "b",
      oppElo,
      oppName: user,
      myLabel: `${state.first || FL_I18N.L("JOBS_AND_YOU")} (${o.rapid})`,
      clock: { base: 5 * 60000, inc: 3000 },
      onEnd: (res) => {
        const before = o.rapid;
        const k = o.n < 20 ? 48 : 16;
        o.rapid = Math.max(100, Math.round(o.rapid + k * (res - expected(o.rapid, oppElo))));
        o.n++;
        c.yr.live = (c.yr.live || 0) + 1;
        if (c.yr.live === 1) say(FL_I18N.L("CHESS_I_PLAYED_LIVE_RAPID_GAMES", { SITE: SITE }));
        notice(SITE, FL_I18N.L("CHESS_RAPID_RATING", { BEFORE: before, RAPID: o.rapid }), null, !0);
        openChess();
      },
    });
  }

  // ---------------------------------------------------------------- menú
  function row(id, icon, title, sub, cls = "", tail = typeof DOTS !== "undefined" ? DOTS : "") {
    return `<div class="row ${cls}" id="${id}"><img src="${icon}"><div class="t"><b>${title}</b><span>${sub}</span></div>${/\bdis\b/.test(cls) ? "" : tail}</div>`;
  }

  function chessProfile() {
    const c = C();
    const rows = [
      [FL_I18N.L("RENTALS_RATING"), ratingTxt(c) + (c.peak && c.peak !== c.fide ? ` · peak ${c.peak}` : "")],
      [FL_I18N.L("JOBS_AND_TITLE"), [c.title, c.wtitle].filter(Boolean).join(" ") || FL_I18N.L("JOBS_NONE")],
      [FL_I18N.L("CHESS_RATED_GAMES"), String(c.rgames)],
      [FL_I18N.L("CHESS_TOURNAMENTS"), String(c.events)],
      [FL_I18N.L("CHESS_TITLES_WON"), String(c.wins || 0)],
      [FL_I18N.L("CHESS_BEST_RESULT"), c.best ? FL_I18N.L("CHESS_AGE", { NAME: c.best.name, ORD: ord(c.best.place), AGE: c.best.age }) : FL_I18N.L("JOBS_NONE")],
      [FL_I18N.L("CHESS_PRIZE_MONEY"), money(c.earned)],
    ];
    if (c.norms.IM || c.norms.GM) rows.push([FL_I18N.L("CHESS_NORMS"), FL_I18N.L("CHESS_IM_3_GM_3", { IM: c.norms.IM, GM: c.norms.GM })]);
    if (c.online) rows.push([SITE, FL_I18N.L("CHESS_BULLET_BLITZ_RAPID", { BULLET: c.online.bullet, BLITZ: c.online.blitz, RAPID: c.online.rapid })]);
    for (const r of (c.recent || []).slice().reverse())
      rows.push([FL_I18N.L("MENUS_AND_AGE", { AGE: r.age }), `${r.name} · ${ord(r.place)} · ${r.score}/${r.rounds}`]);
    jCard({
      tag: FL_I18N.L("AUCTIONS_CHESS"),
      iconSrc: ICON.chart,
      title: `${titleTag(c) ? titleTag(c) + " " : ""}${state.first || FL_I18N.L("CHESS_MY_CHESS")}`.trim(),
      lead: c.recent && c.recent.length ? FL_I18N.L("CHESS_YOUR_RECENT_RESULTS") : FL_I18N.L("CHESS_NO_TOURNAMENTS_PLAYED_YET"),
      rows,
      choices: [["OK", openChess]],
    });
  }

  function openChess() {
    const c = C();
    typeof syncProfile === "function" && syncProfile();
    sTitle.textContent = FL_I18N.L("CHESS_CHESS");
    sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹";
    sBack.onclick = () => openSpecialCareers();
    const tt = titleTag(c);
    const head =
      `<div class="sec">${FL_I18N.L("CHESS_MY_CHESS_2")}</div>` +
      row(
        "chStat",
        ICON.chart,
        `${tt ? tt + " " : ""}${state.first || ""}`.trim() || FL_I18N.L("CHESS_MY_RATING"),
        // cada pieza en su propio nodo de texto para que el i18n la traduzca con una regla simple
        [
          FL_I18N.L("CHESS_FIDE", { RATING_TXT: ratingTxt(c) }),
          c.peak && c.peak !== c.fide ? `peak ${c.peak}` : "",
          c.fide == null && c.unrated.n ? FL_I18N.L("CHESS_5_GAMES_FOR_A_RATING", { N: c.unrated.n }) : "",
          c.norms.IM || c.norms.GM ? FL_I18N.L("CHESS_NORMS_IM_3_GM_3", { IM: c.norms.IM, GM: c.norms.GM }) : "",
        ]
          .filter(Boolean)
          .map((p) => `<em style="font-style:normal">${p}</em>`)
          .join(" · "),
        "",
        typeof CHEV !== "undefined" ? CHEV : "",
      ) +
      row("chAuto", ICON.clock, FL_I18N.L("CHESS_FINAL_ROUNDS"), c.autoSim ? FL_I18N.L("CHESS_ALWAYS_SIMULATE") : FL_I18N.L("CHESS_ASK_ME_TO_PLAY_THEM"));
    const learn =
      `<div class="sec">${FL_I18N.L("CHESS_IMPROVE")}</div>` +
      row("chTrain", ICON.brain, FL_I18N.L("DRUGS_STUDY_2"), FL_I18N.L("CHESS_WORK_ON_YOUR_CHESS_LEFT", { VALUE: 3 - c.yr.train })) +
      row("chPuzzle", ICON.puzzle, FL_I18N.L("CHESS_PUZZLES"), c.puzzle == null ? FL_I18N.L("CHESS_TRAIN_YOUR_TACTICS") : FL_I18N.L("CHESS_PUZZLE_RATING_SOLVED", { PUZZLE: c.puzzle, PSOLVED: c.psolved || 0 })) +
      row("chCoach", ICON.teacher, FL_I18N.L("FIGHTER_COACH"), COACH[c.coach].name, "", typeof CHEV !== "undefined" ? CHEV : "");
    const tours =
      `<div class="sec">${FL_I18N.L("CHESS_TOURNAMENTS")}</div>` +
      TOURNEYS.map((t) => {
        const why =
          c.banUntil > state.age
            ? FL_I18N.L("CHESS_BANNED_UNTIL_AGE", { BAN_UNTIL: c.banUntil })
            : t.minAge && state.age < t.minAge
            ? FL_I18N.L("CHESS_AGE_2", { MIN_AGE: t.minAge })
            : t.maxAge && state.age > t.maxAge
              ? FL_I18N.L("CHESS_UNDER_ONLY", { VALUE: t.maxAge + 1 })
              : t.minFide && (c.fide || 0) < t.minFide
                ? t.invite
                  ? FL_I18N.L("CHESS_INVITATION_ONLY", { MIN_FIDE: t.minFide })
                  : FL_I18N.L("CHESS_RATING", { MIN_FIDE: t.minFide })
                : "";
        const sub =
          why ||
          FL_I18N.L("CHESS_ROUNDS", { ROUNDS: t.rounds, VALUE: !t.fee ? "invited" : state.age < 18 ? FL_I18N.L("CHESS_PARENTS_PAY_THE_FEE") : `fee ${money(price(t.fee))}${t.abroad ? " + travel" : ""}` });
        return row(`chT_${t.id}`, t.invite ? ICON.trophy : ICON.pawn, t.name, sub, why ? "dis" : "");
      }).join("");
    const work =
      `<div class="sec">${FL_I18N.L("WAR_AND_WORK")}</div>` + row("chLessons", ICON.money, FL_I18N.L("CHESS_GIVE_LESSONS"), FL_I18N.L("CHESS_EARN_HOUR", { MONEY: money(price(lessonRate(c))) }));
    const o = c.online;
    const online =
      `<div class="sec">${SITE}</div>` +
      (o
        ? row("chLive", ICON.pawn, FL_I18N.L("CHESS_PLAY_LIVE"), FL_I18N.L("CHESS_RAPID_5_3_VS_A", { RAPID: o.rapid, VALUE: o.n < 20 ? "?" : "" })) +
          row("chBullet", ICON.clock, FL_I18N.L("FIGHTER_BULLET"), FL_I18N.L("CHESS_RATING_2", { BULLET: o.bullet, VALUE: o.n < 20 ? "?" : "" })) +
          row("chBlitz", ICON.fire, FL_I18N.L("CHESS_BLITZ"), FL_I18N.L("CHESS_RATING_3", { BLITZ: o.blitz, VALUE: o.n < 20 ? "?" : "" })) +
          row("chRapid", ICON.pc, FL_I18N.L("JOBS_AND_RAPID"), FL_I18N.L("CHESS_RATING_4", { RAPID: o.rapid, VALUE: o.n < 20 ? "?" : "" })) +
          row("chTT", ICON.trophy, FL_I18N.L("CHESS_TITLED_TUESDAY"), FL_I18N.L("CHESS_TITLED_PLAYERS_ONLY"), c.title || c.wtitle ? "" : "dis") +
          row("chStream", ICON.stream, FL_I18N.L("CHESS_STREAM"), FL_I18N.L("CHESS_FOLLOWERS", { TO_LOCALE_STRING: c.followers.toLocaleString("en-US") }))
        : row("chJoin", ICON.pc, FL_I18N.L("CHESS_JOIN", { SITE: SITE }), FL_I18N.L("CHESS_PLAY_CHESS_ONLINE"), state.age < 8 ? "dis" : ""));
    sList.innerHTML = head + learn + tours + work + online;

    const on = (id, fn) => {
      const el = document.getElementById(id);
      el && !el.classList.contains("dis") && (el.onclick = () => (typeof play === "function" && play("choice"), fn()));
    };
    on("chStat", chessProfile);
    on("chTrain", train);
    on("chPuzzle", startPuzzle);
    on("chLive", pawnderLive);
    on("chAuto", () => {
      c.autoSim = !c.autoSim;
      openChess();
    });
    on("chCoach", coachMenu);
    for (const t of TOURNEYS) on(`chT_${t.id}`, () => enterTournament(t));
    on("chLessons", giveLessons);
    on("chJoin", pawnderJoin);
    on("chBullet", () => pawnderPlay("bullet"));
    on("chBlitz", () => pawnderPlay("blitz"));
    on("chRapid", () => pawnderPlay("rapid"));
    on("chTT", titledTuesday);
    on("chStream", stream);
    sList.scrollTop = 0;
  }

  // ---------------------------------------------------------------- eventos (chess-events.js)
  const STAT = { H: FL_I18N.L("LIFE_EVENTS_HAPPINESS"), He: FL_I18N.L("KID_EVENTS_HEALTH"), S: FL_I18N.L("LIFE_EVENTS_SMARTS"), L: FL_I18N.L("LIFE_EVENTS_LOOKS") };

  function applyFx(c, fx) {
    const rows = [];
    const sign = (n) => (n > 0 ? "+" : "") + n;
    if (fx.str) c.str = Math.round(clampN(c.str + fx.str, 300, 2900));
    if (fx.fide && c.fide != null) {
      const before = c.fide;
      c.fide = Math.max(1400, c.fide + fx.fide);
      c.peak = Math.max(c.peak, c.fide);
      if (c.fide >= 2400) c.everK10 = true;
      rows.push([FL_I18N.L("RENTALS_RATING"), `${before} → ${c.fide} (${sign(c.fide - before)})`]);
    }
    if (fx.money) {
      const m = price(Math.abs(fx.money)) * Math.sign(fx.money);
      state.money += m;
      if (m > 0) c.earned += m;
      rows.push([FL_I18N.L("RELATIONSHIPS_AND_MONEY_2"), `${m > 0 ? "+" : "-"}${money(Math.abs(m))}`]);
      m > 0 && typeof chaChing === "function" && chaChing();
    }
    for (const k of ["H", "He", "S", "L"]) {
      if (!fx[k] || !state.stats) continue;
      const name = STAT[k];
      state.stats[name] = clampN((state.stats[name] || 0) + fx[k], 0, 100);
      rows.push([name, sign(fx[k])]);
    }
    if (fx.followers) {
      const before = c.followers;
      c.followers = Math.max(0, c.followers + fx.followers);
      if (c.followers !== before) rows.push([FL_I18N.L("CHESS_EVENTS_FOLLOWERS"), sign(c.followers - before).replace(/\d+/, (d) => (+d).toLocaleString("en-US"))]);
    }
    if (fx.online && c.online) {
      for (const k of ["bullet", "blitz", "rapid"]) c.online[k] = Math.max(100, c.online[k] + fx.online);
      rows.push([FL_I18N.L("CHESS_EVENTS_ONLINE_RATING"), sign(fx.online)]);
    }
    if (fx.ban) {
      c.banUntil = Math.max(c.banUntil || 0, state.age + fx.ban);
      rows.push([FL_I18N.L("RENTALS_BANNED_2"), FL_I18N.L("CHESS_YEARS", { BAN: fx.ban })]);
    }
    if (fx.onlineBan) (c.onlineBan = true), rows.push([FL_I18N.L("RENTALS_BANNED_2"), FL_I18N.L("CHESS_EVENTS_ACCOUNT_CLOSED")]);
    if ("sponsor" in fx) {
      c.sponsor = fx.sponsor;
      rows.push([FL_I18N.L("CHESS_EVENTS_SPONSOR"), fx.sponsor ? FL_I18N.L("CHESS_PER_YEAR", { MONEY: money(price(fx.sponsor)) }) : FL_I18N.L("LANDLORD_ENDED")]);
    }
    if ("league" in fx) {
      c.league = fx.league;
      rows.push([FL_I18N.L("CHESS_EVENTS_LEAGUE_CONTRACT"), fx.league ? FL_I18N.L("CHESS_PER_YEAR", { MONEY: money(price(fx.league)) }) : FL_I18N.L("LANDLORD_ENDED")]);
    }
    typeof renderStats === "function" && renderStats();
    return rows;
  }

  function eventCtx(c, last) {
    const best = c.online ? Math.max(c.online.bullet, c.online.blitz, c.online.rapid) : 0;
    const X = {
      c,
      yr: { train: 0, tourneys: 0, online: 0, lessons: 0, stream: 0, puzzles: 0, live: 0, ...last },
      age: state.age,
      fide: c.fide || 0,
      title: c.title || c.wtitle || null,
      online: best,
      chance: (p) => rnd() < p,
      beats: (elo) => simGame(c.str, elo) === 1,
      out(text, fx, log) {
        const rows = applyFx(c, fx || {});
        if (log) say(log);
        const newTitles = checkTitles(c);
        jCard({
          tag: FL_I18N.L("AUCTIONS_CHESS"),
          iconSrc: X._icon || ICON.pawn,
          title: X._title || FL_I18N.L("CHESS_EVENTS_CHESS_LIFE"),
          lead: text,
          rows,
          choices: [["OK", () => newTitles.length && titlePopup(newTitles, 0)]],
        });
      },
    };
    return X;
  }

  function runEvent(ev, X) {
    X._icon = ev.icon;
    X._title = ev.title;
    jCard({
      tag: FL_I18N.L("AUCTIONS_CHESS"),
      iconSrc: ev.icon,
      title: ev.title,
      lead: ev.lead,
      choices: ev.choices.map(([label, fn]) => [label, () => fn(X)]),
    });
  }

  function rollEvent(c, last) {
    const list = window.FL_CHESS_EVENTS;
    if (!list || !list.length || state.dead || state.prison) return;
    const active = (last.tourneys || 0) + (last.train || 0) + (last.online || 0) + (last.lessons || 0) + (last.live || 0) + (last.puzzles ? 1 : 0) > 0;
    if (rnd() > (active ? 0.55 : 0.12)) return;
    const X = eventCtx(c, last);
    const done = (c.evDone ||= {});
    const ok = list.filter((ev) => {
      const lastAge = done[ev.id];
      if (lastAge != null && (ev.once || state.age - lastAge < 5)) return false;
      try {
        return !!ev.when(X);
      } catch {
        return false;
      }
    });
    if (!ok.length) return;
    const ev = pick(ok);
    done[ev.id] = state.age;
    const show = () => runEvent(ev, X);
    typeof queuePopup === "function" ? queuePopup(show) : setTimeout(show, 600);
  }

  // ---------------------------------------------------------------- age up
  const AGE_CURVE = (a) => (a <= 12 ? 120 : a <= 19 ? 90 : a <= 29 ? 40 : a <= 38 ? 10 : a <= 50 ? -10 : -25);

  function yearTick() {
    const c = state.chess;
    if (!c || !c.v || state.dead) return;
    const last = c.yr || { train: 0, tourneys: 0, online: 0, lessons: 0 };
    const activity =
      last.train * 0.15 +
      last.tourneys * 0.12 +
      last.online * 0.05 +
      Math.min(last.puzzles || 0, 30) * 0.01 +
      Math.min(last.live || 0, 10) * 0.02 +
      (last.stream || 0) * 0.05;
    // Potencial: el techo de cada uno. Talento promedio (~0.86) ≈ 2050; GM pide talento alto + coach;
    // la élite (2750+) solo con talento máximo, coach GM y dedicación completa.
    const potential = 1000 + c.talent * 1200 + c.coach * 60;
    let g = AGE_CURVE(state.age);
    if (g > 0) {
      const effort = Math.min(1.3, 0.3 + activity * 1.5 + (c.coach ? 0.2 : 0)); // sin jugar ni estudiar casi no subes
      const room = clampN((potential - c.str) / 600, 0, 1.2); // cerca del techo, crecimiento ~0
      g = g * c.talent * COACH[c.coach].mult * effort * room;
      if (last.lessons) g *= 0.85;
    }
    c.str = Math.round(clampN(c.str + g + gauss() * 15, 300, 2900));
    // el coach se paga
    if (c.coach) {
      const fee = price(COACH[c.coach].fee);
      if (state.money >= fee) {
        state.money -= fee;
      } else {
        say(FL_I18N.L("CHESS_I_COULDN_T_AFFORD_MY"));
        c.coach = 0;
      }
    }
    // streaming: ingresos pasivos
    if (c.followers > 500) {
      const inc = price(Math.round(c.followers * 0.6));
      state.money += inc;
      c.earned += inc;
      c.followers = Math.round(c.followers * (last.stream ? 1.05 : 0.85));
    }
    // patrocinio y liga: pagan cada año (la liga te suelta si bajas de 2200)
    if (c.sponsor) {
      const inc = price(c.sponsor);
      state.money += inc;
      c.earned += inc;
    }
    if (c.league) {
      if ((c.fide || 0) < 2200) {
        c.league = 0;
        say(FL_I18N.L("CHESS_MY_CHESS_LEAGUE_TEAM_RELEASED"));
      } else {
        const inc = price(c.league);
        state.money += inc;
        c.earned += inc;
      }
    }
    typeof renderStats === "function" && renderStats();
    rollEvent(c, last);
    // yearTick no pasa por C(), que era el único que reiniciaba el contador del año. Sin esto
    // `c.yr` quedaba congelado en el último año con actividad y los eventos seguían disparándose
    // para siempre (torneos, stream, clases) aunque no hicieras nada.
    c.yr = { age: state.age, train: 0, tourneys: 0, online: 0, lessons: 0, stream: 0, puzzles: 0, live: 0 };
  }

  // ---------------------------------------------------------------- arranque
  // carga el motor y los puzzles (mismo directorio que chess.js)
  const BASE = (() => {
    const s = document.currentScript && document.currentScript.src;
    return s ? s.replace(/chess\.js(\?.*)?$/, "") : "";
  })();
  function loadAssets() {
    const add = (file) => {
      const el = document.createElement("script");
      el.src = BASE + file;
      el.async = false;
      document.head.append(el);
    };
    if (!window.FL_ENGINE) add("chess-engine.js?v=1");
    if (!window.FL_PUZZLES) add("chess-puzzles.js?v=1");
    if (!window.FL_CHESS_EVENTS) add("chess-events.js?v=1");
    try {
      worker = new Worker(BASE + "chess-engine.js?v=1");
      worker.onmessage = (e) => {
        const f = wwait.get(e.data && e.data.id);
        if (f) wwait.delete(e.data.id), f(e.data);
      };
      worker.onerror = () => (worker = null); // sin worker: el bot piensa en el hilo principal
    } catch {
      worker = null;
    }
  }

  function boot() {
    if (typeof openSpecialCareers !== "function" || !document.getElementById("ageBtn") || typeof sList === "undefined")
      return setTimeout(boot, 50);
    const orig = openSpecialCareers;
    openSpecialCareers = function () {
      const r = orig.apply(this, arguments);
      try {
        const c = state.chess && state.chess.v ? state.chess : null;
        const sub = state.age < 6
          ? FL_I18N.L("CHESS_AVAILABLE_FROM_AGE_6")
          : c
            ? FL_I18N.L("CHESS_FIDE_2", { VALUE: titleTag(c) ? titleTag(c) + " · " : "", RATING_TXT: ratingTxt(c) })
            : FL_I18N.L("CHESS_PLAY_TRAIN_AND_COMPETE");
        const html = `<div class="row sp-pack${state.age < 6 ? " dis" : ""}" id="spChess"><img src="${ICON.pawn}" alt=""><div class="t"><b>${FL_I18N.L("CHESS_CHESS_CAREER")}</b><span>${sub}</span></div>${typeof CHEV !== "undefined" ? CHEV : ""}</div>`;
        const first = sList.querySelector(".sp-pack");
        first ? first.insertAdjacentHTML("beforebegin", html) : sList.insertAdjacentHTML("beforeend", html);
        const el = document.getElementById("spChess");
        if (el && state.age >= 6) el.onclick = () => (typeof play === "function" && play("choice"), openChess());
      } catch (e) {
        console.warn("[chess] menu", e);
      }
      return r;
    };
    document.getElementById("ageBtn").addEventListener("click", () =>
      setTimeout(() => {
        try {
          yearTick();
        } catch (e) {
          console.warn("[chess] yearTick", e);
        }
      }, 0),
    );
    window.FL_CHESS = {
      open: openChess, board: playBoard, puzzle: startPuzzle, world: worldMatch, state: () => state.chess,
      // debug: dispara un evento por id (o devuelve los que aplican ahora si no le pasas id)
      event: (id) => {
        const c = C(), X = eventCtx(c, c.yr);
        const list = window.FL_CHESS_EVENTS || [];
        if (!id) return list.filter((e) => { try { return e.when(X); } catch { return false; } }).map((e) => e.id);
        const ev = list.find((e) => e.id === id);
        return ev ? (runEvent(ev, X), true) : false;
      }, _sim: { runTournament, applyRating, expected, checkTitles } };
  }
  loadAssets();
  boot();
})();
