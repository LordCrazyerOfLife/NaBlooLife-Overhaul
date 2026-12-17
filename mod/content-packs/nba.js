/* [mod] NBA Career for NaBlooLife (local mod).
 *
 * Occupation -> Special Careers -> Pro Athlete -> NBA Career.
 * High school (14-17) -> college offers (18-21) -> draft lottery and pick -> NBA contract (rookie scale,
 * free agency, max deals) -> playoffs, awards, endorsements, trades, injuries, 30+ events -> retirement and
 * the Hall of Fame. All 30 teams, coaches and rosters come from nba-data.js (generated from nba/jugadores.txt),
 * with the logos in nba/logos. Teammates and opponents are shown by name only; the stories are made up.
 *
 * It is a real job (state.job.nba): the game pays the salary, taxes it and raises it every year. Endorsement
 * money is added on top. It never blocks Age up: each birthday plays the season, then shows a few cards.
 * State: state.nba (JSON only). API: FL_NBA.open(), FL_NBA.state(), FL_NBA.tick(), FL_NBA.eventNow(id).
 */
(() => {
  "use strict";
  if (window.FL_NBA) return;

  // ------------------------------------------------------------------ helpers
  const rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const ch = (p) => rnd() < p;
  const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) / 0.58;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ifx = () => (typeof window.inflFx === "function" ? window.inflFx() : 1);
  const money = (n) => {
    n = Math.round(n);
    if (n >= 1e6) return (typeof cur === "function" ? cur() : "$") + (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
    return typeof usd === "function" ? usd(n) : "$" + n.toLocaleString("en-US");
  };
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const snd = (n) => {
    try {
      typeof play === "function" && play(n);
    } catch {}
  };
  const warn = (w, e) => console.warn("[nba] " + w, e);
  const sayIt = (s) => {
    try {
      typeof say === "function" && say(s);
    } catch {}
  };
  const render = () => {
    try {
      renderStats();
    } catch {}
  };
  const stat = (k, d) => {
    if (state.stats) state.stats[k] = cl((Number(state.stats[k]) || 0) + d);
  };
  const addMoney = (n) => {
    state.money = Math.max(0, (Number(state.money) || 0) + n);
    render();
  };
  const yr = () => (Number(state.birthYear) || 2000) + (Number(state.age) || 0);
  const ord = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  const note = (title, text, cb) => notice(title, text, cb || null, true);
  const card = (o) => {
    try {
      jCard({ tag: "NBA", ...o });
    } catch (e) {
      warn("card", e);
    }
  };
  const D = () => (window.FL_NBA_DATA && window.FL_NBA_DATA.teams) || [];
  const TEAM = (ab) => D().find((t) => t.abbr === ab) || D()[0];
  const ICON = "bball/ball.png";
  const trophy = (n) => `trophies/nba-${n}.png`;
  const TROPHY = { champ: trophy("01-larry-obrien"), fmvp: trophy("02-finals-mvp"), mvp: trophy("03-mvp"), dpoy: trophy("04-defensive-player"), roy: trophy("05-rookie-of-the-year"), smoy: trophy("06-sixth-man"), asmvp: trophy("08-all-star-mvp"), alld: trophy("09-all-defensive-team"), scorer: trophy("10-scoring-champion") };

  // ------------------------------------------------------------------ data
  const SK = [
    ["shoot", FL_I18N.L("BASKETBALL_SHOOTING")],
    ["finish", FL_I18N.L("NBA_FINISHING")],
    ["play", FL_I18N.L("NBA_PLAYMAKING")],
    ["def", FL_I18N.L("MYCARTEL_DEFENSE_2")],
    ["reb", FL_I18N.L("BASKETBALL_REBOUNDING")],
    ["ath", FL_I18N.L("VAMPIRE_ATHLETICISM")],
  ];
  const POS = {
    PG: { n: L("BASKETBALL_POINT_GUARD"), w: { shoot: 1.1, finish: 0.8, play: 1.6, def: 0.8, reb: 0.4, ath: 1 }, reb: 0.3, ast: 1, sc: 0.95 },
    SG: { n: L("BASKETBALL_SHOOTING_GUARD"), w: { shoot: 1.6, finish: 1, play: 0.9, def: 0.8, reb: 0.5, ath: 1 }, reb: 0.4, ast: 0.55, sc: 1.05 },
    SF: { n: L("BASKETBALL_SMALL_FORWARD"), w: { shoot: 1.2, finish: 1.2, play: 0.8, def: 1, reb: 0.8, ath: 1.1 }, reb: 0.6, ast: 0.5, sc: 1 },
    PF: { n: L("BASKETBALL_POWER_FORWARD"), w: { shoot: 0.8, finish: 1.3, play: 0.6, def: 1.1, reb: 1.4, ath: 1 }, reb: 0.85, ast: 0.35, sc: 0.95 },
    C: { n: FL_I18N.L("BASKETBALL_CENTER"), w: { shoot: 0.5, finish: 1.5, play: 0.5, def: 1.3, reb: 1.7, ath: 0.9 }, reb: 1.1, ast: 0.3, sc: 0.9 },
  };
  const FOCUS = SK.map(([k, n]) => [k, n]);
  const BRANDS = [FL_I18N.L("NBA_STRIDELINE"), L("NBA_APEX_KICKS"), L("NBA_VOLT_ATHLETICS"), FL_I18N.L("NBA_NORTHPEAK"), L("NBA_HARDWOOD_CO")];
  const INJ = [
    [L("BASKETBALL_A_SPRAINED_ANKLE"), 3, 0], [L("BASKETBALL_A_JAMMED_FINGER"), 2, 0], [L("BASKETBALL_A_BRUISED_KNEE"), 5, 0], [L("BASKETBALL_A_STRAINED_HAMSTRING"), 8, 0], ["a concussion", 6, 0],
    [L("FIGHTER_A_BROKEN_HAND"), 20, 0], [L("BASKETBALL_A_STRESS_FRACTURE"), 35, 1], [L("BASKETBALL_A_DISLOCATED_SHOULDER"), 40, 1], [L("NBA_A_TORN_MENISCUS"), 30, 1], [L("BASKETBALL_A_TORN_ACL"), 82, 2], [L("NBA_A_TORN_ACHILLES"), 82, 2],
  ];
  const COLLEGES = [FL_I18N.L("SETUP_AND_DUKE"), FL_I18N.L("NBA_DATA_KENTUCKY"), FL_I18N.L("NBA_DATA_KANSAS"), L("NBA_DATA_NORTH_CAROLINA"), FL_I18N.L("NBA_DATA_UCLA"), FL_I18N.L("NBA_DATA_GONZAGA"), L("NBA_MICHIGAN_STATE"), FL_I18N.L("NBA_DATA_ARIZONA"), FL_I18N.L("INVEST_HOUSTON"), FL_I18N.L("NBA_CONNECTICUT"), FL_I18N.L("NBA_DATA_VILLANOVA"), FL_I18N.L("NBA_DATA_BAYLOR"), FL_I18N.L("NBA_DATA_PURDUE"), FL_I18N.L("NBA_DATA_TEXAS"), FL_I18N.L("JOBS_AND_FLORIDA"), FL_I18N.L("JOBS_AND_ALABAMA"), FL_I18N.L("HAIR_AND_AUBURN"), FL_I18N.L("NBA_DATA_SYRACUSE"), FL_I18N.L("NBA_DATA_LOUISVILLE"), FL_I18N.L("NBA_DATA_INDIANA"), FL_I18N.L("NBA_DATA_ILLINOIS"), FL_I18N.L("JOBS_AND_TENNESSEE"), FL_I18N.L("JOBS_AND_VIRGINIA"), FL_I18N.L("NBA_DATA_ARKANSAS")];
  const PICKSAL = (p) => Math.round(14500000 * Math.pow(0.955, p - 1));
  const FASAL = (ovr) => Math.min(58000000, Math.max(1300000, 1200000 * Math.exp((ovr - 55) * 0.118)));

  // ------------------------------------------------------------------ state
  const N = () => {
    if (!state.nba || typeof state.nba !== "object") state.nba = {};
    const n = state.nba;
    if (n.active == null) n.active = false;
    if (n.retired == null) n.retired = false;
    return n;
  };
  const on = () => !!(state.nba && state.nba.active && !state.nba.retired);
  const ovr = (n) => {
    const w = POS[n.pos].w;
    let s = 0,
      t = 0;
    SK.forEach(([k]) => {
      s += n.sk[k] * w[k];
      t += w[k];
    });
    return Math.round(s / t);
  };
  const tm = (n) => (n.team ? TEAM(n.team) : null);
  const stageName = (n) => (n.stage === "hs" ? L("NBA_HIGH_SCHOOL") : n.stage === "college" ? n.school || FL_I18N.L("SPEND_EVENTS_COLLEGE") : n.stage === "pro" ? (tm(n) ? tm(n).name : L("BASKETBALL_FREE_AGENT")) : FL_I18N.L("BASKETBALL_DRAFT"));

  // ------------------------------------------------------------------ league sim
  function league() {
    const n = N();
    if (!n.lg) {
      n.lg = {};
      D().forEach((t) => (n.lg[t.abbr] = { str: t.rep + ri(-4, 4), w: 41, rs: 0 }));
    }
    return n.lg;
  }
  function simLeague(yourTeam, yourBoost) {
    const lg = league();
    D().forEach((t) => {
      const e = lg[t.abbr];
      e.str = cl(e.str + (t.rep - e.str) * 0.25 + gauss() * 3.2, 25, 99);
    });
    const eff = (a) => lg[a].str + (a === yourTeam ? yourBoost : 0);
    D().forEach((t) => {
      lg[t.abbr].w = Math.round(82 * cl(0.5 + (eff(t.abbr) - 66) / 80 + gauss() * 0.05, 0.1, 0.9));
    });
    const out = { champ: null, finals: null, rounds: {}, seeds: {} };
    const seed = (conf) =>
      D().filter((t) => t.conf === conf).sort((a, b) => lg[b.abbr].w - lg[a.abbr].w || rnd() - 0.5).slice(0, 8).map((t) => t.abbr);
    const series = (a, b) => {
      const p = 1 / (1 + Math.exp(-(eff(a) - eff(b)) / 11));
      let x = 0,
        y = 0;
      while (x < 4 && y < 4) rnd() < p ? x++ : y++;
      return x === 4 ? [a, b, y] : [b, a, x];
    };
    const runConf = (s) => {
      s.forEach((a, i) => (out.seeds[a] = i + 1));
      let live = s.slice();
      let rd = 0;
      while (live.length > 1) {
        const nx = [];
        for (let i = 0; i < live.length / 2; i++) {
          const [w, l] = series(live[i], live[live.length - 1 - i]);
          out.rounds[w] = (out.rounds[w] || 0) + 1;
          nx.push(w);
        }
        live = nx.sort((a, b) => out.seeds[a] - out.seeds[b]);
        rd++;
      }
      return live[0];
    };
    const e = runConf(seed("E"));
    const w = runConf(seed("W"));
    const [c, l, g] = series(e, w);
    out.champ = c;
    out.finals = l;
    out.rounds[c] = (out.rounds[c] || 0) + 1;
    out.games = 4 + g;
    return out;
  }

  // ------------------------------------------------------------------ player impact and stats
  function role(n) {
    const t = tm(n);
    const rep = t ? league()[t.abbr].str : 60;
    const s = ovr(n) + (n.trust - 50) * 0.2 - (rep - 65) * 0.25 + (n.contract && n.contract.two ? -8 : 0);
    if (n.stage === "hs" || n.stage === "college") return s >= 52 ? FL_I18N.L("DEATH_AND_STARTER") : s >= 42 ? FL_I18N.L("NBA_ROTATION") : FL_I18N.L("NBA_BENCH");
    return s >= 64 ? FL_I18N.L("DEATH_AND_STARTER") : s >= 53 ? FL_I18N.L("NBA_ROTATION") : FL_I18N.L("NBA_BENCH");
  }
  function lineOf(n, games) {
    const o = ovr(n);
    const r = role(n);
    const mins = r === "Starter" ? ri(30, 36) : r === "Rotation" ? ri(18, 26) : ri(5, 13);
    const p = POS[n.pos];
    const lvl = n.stage === "pro" ? 1 : n.stage === "college" ? 1.12 : 1.25;
    const ppg = cl((o - (n.stage === "pro" ? 33 : 25)) * 0.56 * (mins / 34) * p.sc * lvl + gauss() * 1.4, 0.4, 38);
    const rpg = cl((n.sk.reb / 100) * 13 * p.reb * (mins / 34) * (0.8 + o / 250) + rnd(), 0.3, 17);
    const apg = cl((n.sk.play / 100) * 10.5 * p.ast * (mins / 34) * (0.8 + o / 250) + rnd() * 0.8, 0.2, 13);
    const f = (v) => Math.round(v * 10) / 10;
    return { yr: yr(), age: state.age, team: n.team || n.school || "HS", g: games, mins, ppg: f(ppg), rpg: f(rpg), apg: f(apg), role: r, ovr: o };
  }
  const best = (n) => ({ ppg: Math.max(0, ...n.seasons.map((s) => s.ppg)) });

  // ------------------------------------------------------------------ job
  function syncJob(n) {
    if (!n.active || n.stage !== "pro" || !n.contract) return;
    const t = tm(n);
    state.job = {
      t: n.contract.two ? L("NBA_TWO_WAY_PLAYER") : L("NBA_NBA_PLAYER"),
      c: FL_I18N.L("RELATIONSHIPS_AND_BASKETBALL"),
      emp: t ? t.name : "NBA",
      pay: Math.round(n.contract.sal),
      icon: t ? t.logo : ICON,
      nba: true,
      athlete: true,
      perf: cl(30 + ovr(n) * 0.65, 10, 99),
      yrs: n.contract.yrs,
    };
    render();
  }
  const clearJob = () => {
    if (state.job && state.job.nba) state.job = null;
    render();
  };

  // ------------------------------------------------------------------ flow helper
  function chain(steps) {
    const list = steps.filter(Boolean);
    const next = () => {
      const s = list.shift();
      if (s) {
        try {
          s(next);
        } catch (e) {
          warn("step", e);
          next();
        }
      }
    };
    next();
  }
  const info = (title, lead, rows, icon, bars) => (next) => card({ iconSrc: icon || ICON, title, lead, rows: rows || [], bars: bars || [], ok: next });

  // ------------------------------------------------------------------ start
  function startCareer() {
    const n = N();
    if (n.active && !n.retired) return openNba();
    if (state.prison) return note(L("NBA_NBA_CAREER"), L("NBA_YOU_CANNOT_START_FROM_PRISON"));
    if (state.age < 14) return note(L("NBA_NBA_CAREER"), L("NBA_YOU_NEED_TO_BE_14"));
    if (state.age > 28) return note(L("NBA_NBA_CAREER"), L("NBA_IT_IS_TOO_LATE_TO"));
    if (window.FL_CAREERS && !window.FL_CAREERS.canStart(L("JOBS_AND_PRO_ATHLETE"))) return;
    if (state.job && state.job.athlete && !state.job.nba) return note(L("NBA_NBA_CAREER"), L("NBA_YOU_ARE_ALREADY_A_PRO"));
    card({
      iconSrc: ICON,
      title: L("NBA_NBA_CAREER"),
      lead: L("NBA_PICK_YOUR_POSITION_FROM_HERE"),
      choices: [...Object.keys(POS).map((k) => [POS[k].n, () => begin(k)]), [L("SPEND_EVENTS_NOT_NOW"), () => {}]],
    });
  }
  function begin(pos) {
    const old = state.nba && state.nba.retired ? state.nba.legacy : null;
    const past = state.nba && Array.isArray(state.nba.past) ? state.nba.past.slice() : [];
    if (state.nba && state.nba.retired && state.nba.seasons && state.nba.seasons.length)
      past.push({ y: old ? old.y : yr(), pos: state.nba.pos, seasons: state.nba.seasons.length, champs: state.nba.champs, allstar: state.nba.allstar, how: old ? old.how : "retired" });
    state.nba = { active: true, retired: false, pos, stage: "hs", sk: {}, seasons: [], awards: [], champs: 0, allstar: 0, trust: 55, fame: 6, hype: 0, inj: null, trainLeft: 4, last: state.age, yrsPro: 0, contract: null, team: null, endorse: null, legacy: old, past };
    const n = state.nba;
    const hl = (Number(state.stats && state.stats.Health) || 55) / 100;
    const sm = (Number(state.stats && state.stats.Smarts) || 50) / 100;
    const base = 33 + (state.age - 14) * 3.5 + hl * 12 + ri(0, 10);
    n.pot = cl(Math.round(44 + Math.pow(rnd(), 1.9) * 50 + sm * 6 + gauss() * 3), 45, 99);
    SK.forEach(([k]) => (n.sk[k] = cl(Math.round(base + gauss() * 5), 20, 85)));
    n.fit = cl(55 + hl * 35);
    n.hypeStart = 0;
    if (state.age >= 18) {
      n.stage = state.age <= 21 ? "college" : "undrafted";
      n.collegeYr = state.age - 17;
    }
    sayIt(L("NBA_I_DECIDED_TO_CHASE_AN"));
    snd("achievement");
    if (n.stage === "college") return collegeOffers(() => open0());
    if (n.stage === "undrafted") return undraftedTryout();
    card({ iconSrc: ICON, title: L("NBA_VARSITY_TRYOUTS"), lead: L("NBA_YOU_MAKE_THE_HIGH_SCHOOL", { TO_LOWER_CASE: POS[pos].n.toLowerCase() }), ok: () => openNba() });
  }
  const open0 = () => openNba();

  // ------------------------------------------------------------------ college
  const presOf = (c) => {
    const i = COLLEGES.indexOf(c);
    return i < 0 ? 28 : Math.round(96 - i * 2.7);
  };
  // the better you are in high school (overall, hype, fame), the more programs call and the bigger they are
  function collegeOffers(next) {
    const n = N();
    const appeal = ovr(n) + n.hype * 0.4 + n.fame * 0.2;
    const count = appeal < 45 ? 1 : appeal < 58 ? 2 : appeal < 72 ? 3 : appeal < 86 ? 4 : 5;
    const ceil = Math.min(99, 22 + (appeal - 30) * 1.45);
    let pool = COLLEGES.filter((c) => presOf(c) <= ceil && presOf(c) >= ceil - 38);
    if (pool.length < count) pool = COLLEGES.filter((c) => presOf(c) <= ceil + 12);
    let opts = pool.sort(() => rnd() - 0.5).slice(0, count).map((c) => ({ c, pres: presOf(c) }));
    if (appeal < 40 || !opts.length) opts = [{ c: L("NBA_METRO_COMMUNITY_COLLEGE"), pres: 25 }];
    opts.sort((x, y) => y.pres - x.pres);
    card({
      iconSrc: ICON,
      title: L("NBA_COLLEGE_OFFERS"),
      lead: appeal >= 86 ? L("NBA_EVERYONE_WANTS_YOU_BLUE_BLOODS") : appeal >= 58 ? L("NBA_SEVERAL_PROGRAMS_HAVE_BEEN_WATCHING") : appeal >= 40 ? L("NBA_A_COUPLE_OF_SCHOOLS_WANT") : L("NBA_NOT_MANY_SCOUTS_CAME_TO"),
      rows: [[L("NBA_YOUR_PULL"), `${Math.round(appeal)}`], [FL_I18N.L("NBA_OFFERS"), String(opts.length)]],
      choices: opts.map((o) => [FL_I18N.L("NBA_PRESTIGE", { C: o.c, PRES: o.pres }), () => {
        n.school = o.c;
        n.pres = o.pres;
        n.stage = "college";
        n.collegeYr = n.collegeYr || 1;
        n.trust = 55;
        sayIt(L("NBA_I_COMMITTED_TO_PLAY_COLLEGE", { C: o.c }));
        next();
      }]),
    });
  }
  function undraftedTryout() {
    const n = N();
    const o = ovr(n);
    card({
      iconSrc: ICON,
      title: L("NBA_SUMMER_LEAGUE"),
      lead: L("NBA_NO_COLLEGE_NO_DRAFT_YOU"),
      rows: [[L("NBA_YOUR_OVERALL"), String(o)]],
      choices: [[L("MILEV_GENERAL_GO_FOR_IT"), () => {
        if (ch(cl((o - 42) / 40, 0.05, 0.8))) {
          const t = pick(D());
          signDeal(n, t, { yrs: 2, sal: Math.round(700000 * ifx()), two: true, kind: L("NBA_TWO_WAY_DEAL") });
          n.stage = "pro";
          sayIt(L("NBA_I_SIGNED_A_TWO_WAY", { NAME: t.name }));
          card({ iconSrc: t.logo, title: L("NBA_TWO_WAY_CONTRACT"), lead: L("NBA_THE_SIGN_YOU_TO_A", { NAME: t.name }), ok: () => openNba() });
        } else {
          endCareer(n, L("NBA_UNSIGNED_AFTER_COLLEGE"));
          note(L("NBA_NO_OFFERS"), L("NBA_NOBODY_CALLED_THE_DREAM_ENDS"));
        }
      }], [L("MILEV_GREENBERETS_WALK_AWAY"), () => { endCareer(n, L("NBA_WALKED_AWAY")); }]],
    });
  }
  // [fix] every way a career can end (no offers, walked away, overseas...) keeps its history in n.legacy; before, only the
  // formal retirement did, so an unsigned player lost everything and came back as a rookie.
  function endCareer(n, how) {
    n.retired = true;
    n.active = false;
    clearJob();
    if (!n.legacy || n.legacy.y !== yr()) {
      const sc = legacy(n);
      n.legacy = { score: sc, hof: false, champs: n.champs, how: how || "retired", seasons: n.seasons.filter((s) => s.w != null).length, allstar: n.allstar, y: yr() };
    }
  }
  function signDeal(n, t, c) {
    n.team = t.abbr;
    n.contract = c;
    n.stage = "pro";
    syncJob(n);
  }

  // ------------------------------------------------------------------ draft
  function runDraft(n, wasHs) {
    const o = ovr(n);
    const score = o + (n.pot - o) * 0.35 + n.hype * 0.25 + (n.fame - 10) * 0.1 + gauss() * 3;
    const cls = Array.from({ length: 80 }, () => 38 + Math.abs(gauss()) * 17 + rnd() * 12);
    const pickNo = 1 + cls.filter((v) => v > score).length;
    const lg = league();
    let order = D().slice().sort((a, b) => lg[a.abbr].w - lg[b.abbr].w);
    const lot = order.slice(0, 14).sort(() => rnd() - 0.5);
    order = [...lot, ...order.slice(14)];
    n.drafted = true;
    n.college = wasHs ? "" : n.school;
    if (pickNo > 60) {
      sayIt(L("NBA_I_WENT_UNDRAFTED_IN_THE"));
      return card({
        iconSrc: ICON,
        title: L("NBA_DRAFT_NIGHT"),
        lead: L("NBA_SIXTY_NAMES_ARE_CALLED_AND"),
        choices: [[L("NBA_SIGN_A_TWO_WAY_DEAL"), () => {
          if (ovr(n) < 46 && ch(0.5)) { endCareer(n, L("NBA_NO_TEAM_AFTER_THE_DRAFT")); return note(L("NBA_NO_TEAM"), L("NBA_NO_TEAM_PICKED_UP_YOUR")); }
          const t = pick(D());
          signDeal(n, t, { yrs: 2, sal: Math.round(650000 * ifx()), two: true, kind: L("NBA_TWO_WAY_DEAL") });
          n.pickNo = 0;
          sayIt(L("NBA_I_SIGNED_A_TWO_WAY_2", { NAME: t.name }));
          card({ iconSrc: t.logo, title: FL_I18N.L("ACCOUNT_MARKET_WELCOME_2"), lead: L("NBA_THE_TAKE_A_CHANCE_ON", { NAME: t.name }), ok: () => openNba() });
        }], [L("NBA_PLAY_OVERSEAS_RETIRE_FROM_THE"), () => { endCareer(n, L("NBA_WENT_OVERSEAS")); }]],
      });
    }
    const t = pickNo <= 30 ? order[pickNo - 1] : order[60 - pickNo];
    n.pickNo = pickNo;
    const first = pickNo <= 30;
    const sal = Math.round((first ? PICKSAL(pickNo) : 1250000 + (60 - pickNo) * 8000) * ifx());
    signDeal(n, t, { yrs: first ? 4 : 2, sal, kind: first ? L("NBA_ROOKIE_SCALE") : L("NBA_SECOND_ROUND_DEAL"), rookie: true });
    n.fame = cl(n.fame + (first ? Math.max(5, 35 - pickNo) : 4));
    snd("achievement");
    sayIt(L("NBA_I_WAS_DRAFTED_OVERALL_BY", { ORD: ord(pickNo), NAME: t.name }));
    stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), 8);
    card({
      iconSrc: t.logo,
      title: FL_I18N.L("NBA_PICK", { PICK_NO: pickNo }),
      lead: L("NBA_WITH_THE_PICK_IN_THE", { ORD: ord(pickNo), NAME: t.name }),
      rows: [[FL_I18N.L("WAR_AND_TEAM"), t.name], [FL_I18N.L("FIGHTER_COACH"), t.coach], [FL_I18N.L("MAFIA_CONTRACT"), L("NBA_YR_YR", { YRS: n.contract.yrs, MONEY: money(sal) })]],
      ok: () => openNba(),
    });
  }

  // ------------------------------------------------------------------ yearly
  const growth = (n) => {
    const a = state.age;
    const o = ovr(n);
    let g;
    if (a <= 24) g = (n.pot - o) * 0.2 + rnd() * 1.6;
    else if (a <= 28) g = (n.pot - o) * 0.06 + gauss() * 0.7;
    else if (a <= 31) g = -rnd() * 1.4;
    else g = -(1 + rnd() * 2.2);
    if (n.fit < 40) g -= 1;
    SK.forEach(([k]) => {
      let d = g + gauss() * 0.8;
      if (k === "ath" && a >= 28) d -= 1;
      if (k === "shoot" && a >= 30) d += 0.5;
      n.sk[k] = cl(Math.round(n.sk[k] + d), 15, 99);
    });
  };
  function tick() {
    if (!on() || state.dead) return;
    const n = N();
    if (n.last === state.age) return;
    n.last = state.age;
    n.trainLeft = 4;
    const steps = [];
    growth(n);
    n.fit = cl(n.fit + 8 + ((Number(state.stats && state.stats.Health) || 50) - 50) / 6);
    n.hype = Math.max(0, n.hype - 3);
    if (n.stage === "hs") hsSeason(n, steps);
    else if (n.stage === "college") collegeSeason(n, steps);
    else if (n.stage === "pro") proSeason(n, steps);
    chain(steps);
  }

  function injuryRoll(n) {
    if (n.inj) {
      n.inj.left -= 82;
      if (n.inj.left <= 0) n.inj = null;
    }
    const p = 0.12 + (60 - n.fit) / 300;
    if (!n.inj && ch(p)) {
      const i = pick(INJ.filter((x) => x[2] === 0 || ch(0.35)));
      n.inj = { name: i[0], left: i[1] * ri(8, 12) / 10, sev: i[2] };
      n.fit = cl(n.fit - 15);
      if (i[2] >= 1) SK.forEach(([k]) => (n.sk[k] = cl(n.sk[k] - (i[2] === 2 ? ri(1, 3) : ri(0, 1)))));
      return i;
    }
    return null;
  }

  function hsSeason(n, steps) {
    const inj = injuryRoll(n);
    const games = inj ? Math.max(5, 28 - Math.round(n.inj ? n.inj.left / 3 : 0)) : 28;
    const ln = lineOf(n, games);
    n.seasons.push(ln);
    const state_ = ch(0.25 + ovr(n) / 300);
    const hon = [];
    if (ovr(n) >= 66 && ch(0.5)) hon.push("All-State");
    if (n.age >= 17 && ovr(n) >= 74 && ch(0.5)) { hon.push(L("NBA_MCDONALD_S_ALL_AMERICAN")); n.hype += 14; }
    if (state_) hon.push(L("NBA_STATE_CHAMPIONS"));
    n.hype += Math.max(0, (ovr(n) - 50) / 3);
    n.fame = cl(n.fame + (ovr(n) - 40) / 10);
    n.trust = cl(n.trust + ri(-3, 5));
    hon.forEach((h) => n.awards.push({ y: yr(), a: h }));
    steps.push(info(FL_I18N.L("NBA_HIGH_SCHOOL_2", { YR: yr() }), FL_I18N.L("NBA_POINTS_REBOUNDS_AND_ASSISTS_PER", { PPG: ln.ppg, RPG: ln.rpg, APG: ln.apg, TO_LOWER_CASE: ln.role.toLowerCase(), L: inj ? FL_I18N.L("NBA_YOU_MISSED_TIME_WITH", { INJ: inj[0] }) : "", VALUE: hon.length ? ` ${hon.join(", ")}.` : "" }), [[FL_I18N.L("FUTBOL_OVERALL"), String(ovr(n))], [FL_I18N.L("FIGHTER_HYPE"), `${Math.round(n.hype)}`]]));
    if (state.age >= 17 || (state.age >= 16 && ovr(n) > 80)) {
      steps.push((next) => {
        if (state.age >= 18) {
          n.stage = "college";
          n.collegeYr = 1;
          return collegeOffers(next);
        }
        next();
      });
    }
    eventsStep(n, steps);
  }

  function collegeSeason(n, steps) {
    const inj = injuryRoll(n);
    const games = inj ? Math.max(6, 35 - Math.round(n.inj ? n.inj.left / 3 : 0)) : 35;
    const ln = lineOf(n, games);
    n.seasons.push(ln);
    const hon = [];
    const tourney = ch(cl(0.01 + (n.pres - 40) / 400 + ovr(n) / 900, 0, 0.35));
    if (tourney) { hon.push(L("NBA_NCAA_CHAMPIONS")); n.awards.push({ y: yr(), a: L("NBA_NCAA_CHAMPIONS"), k: "ncaa" }); n.fame += 10; }
    if (ovr(n) >= 70 && ch(0.5)) { hon.push("All-American"); n.hype += 12; n.awards.push({ y: yr(), a: "All-American" }); }
    n.hype += Math.max(0, (ovr(n) - 55) / 2.5);
    n.fame = cl(n.fame + (ovr(n) - 45) / 7);
    steps.push(info(`${yr()} · ${n.school}`, FL_I18N.L("NBA_YEAR_POINTS_REBOUNDS_AND_ASSISTS", { COLLEGE_YR: n.collegeYr, PPG: ln.ppg, RPG: ln.rpg, APG: ln.apg, VALUE: inj ? ` after ${inj[0]}` : "", VALUE_2: hon.length ? ` ${hon.join(", ")}.` : "" }), [[FL_I18N.L("FUTBOL_OVERALL"), String(ovr(n))], [L("NBA_DRAFT_HYPE"), `${Math.round(n.hype)}`]], ICON));
    steps.push((next) => {
      const yrc = n.collegeYr;
      n.collegeYr++;
      const go = () => {
        runDraft(n, false);
      };
      if (yrc >= 4) return go();
      if (state.age >= 19 && state.age >= 18 + yrc - 1) {
        const o = ovr(n);
        const proj = o + (n.pot - o) * 0.35 + n.hype * 0.25;
        return card({
          iconSrc: ICON,
          title: L("NBA_DECLARE_FOR_THE_DRAFT"),
          lead: L("NBA_SCOUTS_HAVE_YOU_PROJECTED_AS", { VALUE: proj >= 78 ? L("NBA_A_LOTTERY_PICK") : proj >= 66 ? L("NBA_A_FIRST_ROUND_PICK") : proj >= 56 ? L("NBA_A_SECOND_ROUND_PICK") : L("NBA_A_LONG_SHOT") }),
          rows: [[FL_I18N.L("FUTBOL_OVERALL"), String(o)], [L("NBA_DRAFT_HYPE"), `${Math.round(n.hype)}`]],
          choices: [[FL_I18N.L("NBA_DECLARE"), go], [L("LIFE_AND_STAY_IN_SCHOOL"), next]],
        });
      }
      next();
    });
    eventsStep(n, steps);
  }

  // ------------------------------------------------------------------ pro season
  function proSeason(n, steps) {
    const t = tm(n);
    const o = ovr(n);
    n.yrsPro++;
    const boost = (o - 62) * (role(n) === "Bench" ? 0.1 : role(n) === "Rotation" ? 0.28 : 0.45);
    const inj = injuryRoll(n);
    let games = ri(66, 80);
    if (n.inj) games = Math.max(0, Math.round(82 - n.inj.left));
    if (n.contract && n.contract.two) games = Math.min(games, 40);
    const res = simLeague(n.team, boost);
    const lg = league();
    const w = lg[n.team].w;
    const ln = lineOf(n, games);
    ln.w = w;
    ln.rounds = res.rounds[n.team] || 0;
    ln.champ = res.champ === n.team;
    n.seasons.push(ln);
    const gain = [];
    // awards
    const noise = gauss() * 2.5;
    const sc = ln.ppg;
    const elite = games >= 55;
    const aw = [];
    const award = (key, label) => {
      n.awards.push({ y: yr(), a: label, k: key });
      aw.push(label);
      if (key === "mvp") n.fame += 20;
    };
    if (elite && ovr(n) + noise >= 77 && sc >= 17) { n.allstar++; award("allstar", "All-Star"); n.fame += 6; if (ovr(n) + noise >= 86 && ch(0.2)) award("asmvp", L("NBA_ALL_STAR_MVP")); }
    if (elite && ovr(n) + noise >= 88) award("allnba", L("NBA_ALL_NBA_FIRST_TEAM"));
    else if (elite && ovr(n) + noise >= 84) award("allnba", L("NBA_ALL_NBA_SECOND_TEAM"));
    else if (elite && ovr(n) + noise >= 80) award("allnba", L("NBA_ALL_NBA_THIRD_TEAM"));
    if (elite && ovr(n) + noise >= 92 && w >= 50 && ch(0.45)) award("mvp", "MVP");
    if (elite && n.sk.def >= 82 && ovr(n) + noise >= 78 && ch(0.28)) award("dpoy", L("BASKETBALL_DEFENSIVE_PLAYER_OF_THE_YEAR"));
    else if (elite && n.sk.def >= 74 && ovr(n) + noise >= 70 && ch(0.2)) award("alld", L("NBA_ALL_DEFENSIVE_TEAM"));
    if (elite && sc >= 28 && ch(0.5)) award("scorer", L("NBA_SCORING_CHAMPION"));
    if (n.yrsPro === 1 && games >= 40 && ovr(n) + noise >= 64 && ch(0.35)) award("roy", L("BASKETBALL_ROOKIE_OF_THE_YEAR"));
    if (ln.role === "Rotation" && sc >= 12 && games >= 55 && ch(0.15)) award("smoy", L("BASKETBALL_SIXTH_MAN_OF_THE_YEAR"));
    if (ln.champ) {
      n.champs++;
      award("champ", L("NBA_NBA_CHAMPION"));
      if (ovr(n) + noise >= 76 && games >= 50 && ch(0.3)) award("fmvp", L("NBA_FINALS_MVP"));
    }
    const lvl = ovr(n);
    n.fame = cl(n.fame + (lvl - 55) / 10 + (ln.champ ? 8 : 0) + (ln.rounds >= 2 ? 2 : 0));
    n.trust = cl(n.trust + (ln.role === "Starter" ? 2 : -1) + ri(-4, 4));
    stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), ln.champ ? 10 : w >= 50 ? 2 : -1);
    const seed = res.seeds[n.team];
    const resTxt = ln.champ ? L("NBA_YOU_WON_THE_NBA_CHAMPIONSHIP") : res.finals === n.team ? L("NBA_YOU_LOST_IN_THE_NBA") : seed ? L("NBA_PLAYOFFS_ELIMINATED_AFTER", { VALUE: ln.rounds === 0 ? "round 1" : ln.rounds === 1 ? "round 2" : L("NBA_THE_CONFERENCE_FINALS") }) : L("NBA_THE_TEAM_MISSED_THE_PLAYOFFS");
    steps.push(info(`${yr()} · ${t.name}`, `${w}-${82 - w}. ${resTxt}${inj ? FL_I18N.L("NBA_YOU_MISSED_TIME_WITH", { INJ: inj[0] }) : ""}`, [
      [FL_I18N.L("MUSICIAN_ROLE"), ln.role], [FL_I18N.L("WEB_AND_GAMES"), String(games)], [FL_I18N.L("NBA_POINTS"), String(ln.ppg)], [FL_I18N.L("NBA_REBOUNDS"), String(ln.rpg)], [FL_I18N.L("FUTBOL_ASSISTS"), String(ln.apg)], [FL_I18N.L("FUTBOL_OVERALL"), String(ovr(n))], ...aw.map((a) => [FL_I18N.L("WAR_AND_AWARD"), a]),
    ], aw.includes("NBA Champion") ? TROPHY.champ : t.logo));
    if (ln.champ) sayIt(L("NBA_I_WON_THE_NBA_CHAMPIONSHIP", { NAME: t.name }));
    aw.filter((a) => a !== "NBA Champion").forEach((a) => sayIt(L("NBA_I_WAS_NAMED", { A: a })));
    // endorsements
    if (n.endorse) {
      addMoney(Math.round(n.endorse.pay * ifx()));
    }
    // contract
    if (n.contract) {
      n.contract.yrs--;
      n.contract.sal *= 1.03 > 1 && n.contract.rookie ? 1.04 : 1;
    }
    if (n.contract && n.contract.yrs <= 0) {
      steps.push((next) => freeAgency(n, next));
    } else {
      syncJob(n);
      if (n.contract && !n.contract.rookie && ch(0.12)) steps.push((next) => tradeCard(n, next));
    }
    steps.push((next) => endorseOffer(n, next));
    eventsStep(n, steps);
    steps.push((next) => {
      if (n.retired || !n.active) return;
      if (state.age >= 33 && (ovr(n) < 55 || state.age >= 40 || (state.age >= 36 && ch(0.35)))) return retireCard(n, true);
      next();
    });
  }

  function endorseOffer(n, next) {
    if (n.endorse || n.fame < 35 || !ch(0.45)) return next();
    const pay = Math.round((n.fame - 25) * 70000 * (1 + (ovr(n) - 70) / 40));
    const b = pick(BRANDS);
    card({
      iconSrc: "emoji/1f45f.png",
      title: L("NBA_SNEAKER_DEAL"),
      lead: L("NBA_WANTS_YOU_AS_THE_FACE", { B: b }),
      rows: [[FL_I18N.L("NBA_BRAND"), b], [FL_I18N.L("ACTING_PAY"), `${money(pay)}/yr`]],
      choices: [[L("MILEV_GENERAL_SIGN_IT"), () => { n.endorse = { brand: b, pay }; n.fame = cl(n.fame + 3); sayIt(L("NBA_I_SIGNED_A_SHOE_DEAL", { B: b })); next(); }], [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), next]],
    });
  }

  // ------------------------------------------------------------------ free agency, trades
  function freeAgency(n, next) {
    const o = ovr(n);
    if (o < 52 && (n.contract ? n.contract.yrs <= 0 : true) && (n.contract && (n.contract.two || n.yrsPro >= 3))) {
      return card({ iconSrc: ICON, title: L("NBA_NO_OFFERS"), lead: L("NBA_YOUR_CONTRACT_EXPIRES_AND_NOBODY"), ok: () => { endCareer(n, L("NBA_NO_OFFERS_IN_FREE_AGENCY")); sayIt(L("NBA_MY_NBA_CAREER_ENDED_WHEN")); } });
    }
    const val = FASAL(o) * (1 + (n.fame - 40) / 400);
    const offers = [];
    const cur = tm(n);
    const mk = (t, f, yrs) => ({ t, yrs, sal: Math.round(Math.min(58000000, val * f) * ifx()) });
    if (cur && n.trust >= 30) offers.push(mk(cur, 1.05, ri(2, 4)));
    const pool = D().filter((t) => !cur || t.abbr !== cur.abbr).sort(() => rnd() - 0.5).slice(0, o >= 64 ? 3 : 2);
    pool.forEach((t, i) => offers.push(mk(t, 0.85 + rnd() * 0.5, ri(1, 5))));
    const minSal = Math.round(1300000 * ifx());
    card({
      iconSrc: cur ? cur.logo : ICON,
      title: L("NBA_FREE_AGENCY"),
      lead: L("NBA_YOUR_CONTRACT_IS_UP_AGENTS", { O: o, ROUND: Math.round(n.fame) }),
      choices: [
        ...offers.map((f) => [L("NBA_YR_YR_2", { NAME: f.t.name, YRS: f.yrs, MONEY: money(Math.max(minSal, f.sal)) }), () => {
          const same = cur && f.t.abbr === cur.abbr;
          signDeal(n, f.t, { yrs: f.yrs, sal: Math.max(minSal, f.sal), kind: same ? "Re-signed" : L("NBA_FREE_AGENT_DEAL") });
          n.trust = same ? n.trust : 55;
          sayIt(L("NBA_I_THE_FOR_A_YEAR", { VALUE: same ? "re-signed with" : L("NBA_SIGNED_WITH"), NAME: f.t.name, MONEY: money(Math.max(minSal, f.sal)) }));
          note(FL_I18N.L("FIGHTER_SIGNED"), L("NBA_YEARS_WITH_THE", { YRS: f.yrs, NAME: f.t.name }), next);
        }]),
        [FL_I18N.L("MILEV_RANGERS_RETIRE"), () => retireCard(n, false)],
      ],
    });
  }
  function tradeCard(n, next) {
    const cur = tm(n);
    const t = pick(D().filter((x) => x.abbr !== cur.abbr));
    card({
      iconSrc: t.logo,
      title: L("NBA_YOU_HAVE_BEEN_TRADED"),
      lead: L("NBA_THE_SEND_YOU_TO_THE", { NAME: cur.name, NAME_2: t.name }),
      choices: [[L("MILEV_GENERAL_ACCEPT_IT"), () => {
        n.team = t.abbr;
        n.trust = 55;
        n.contract.sal = n.contract.sal;
        sayIt(L("NBA_I_WAS_TRADED_TO_THE", { NAME: t.name }));
        syncJob(n);
        next();
      }], [L("NBA_DEMAND_TO_STAY_RISKY"), () => {
        if (ch(0.35)) { stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), 4); note(L("NBA_IT_WORKED"), L("NBA_THE_FRONT_OFFICE_BACKS_DOWN"), next); }
        else { n.team = t.abbr; n.trust = 40; syncJob(n); sayIt(L("NBA_I_WAS_TRADED_TO_THE_2", { NAME: t.name })); note(L("NBA_TRADED_ANYWAY"), L("NBA_THEY_DID_IT_ANYWAY_AND"), next); }
      }]],
    });
  }

  // ------------------------------------------------------------------ retirement
  function legacy(n) {
    const a = (k) => n.awards.filter((x) => x.k === k).length;
    return n.champs * 14 + a("mvp") * 22 + a("fmvp") * 10 + a("dpoy") * 9 + a("allnba") * 4 + n.allstar * 3 + a("scorer") * 5 + Math.round(n.seasons.filter((s) => s.team && s.w != null).reduce((s, x) => s + x.ppg * x.g, 0) / 900);
  }
  function retireCard(n, forced) {
    const go = () => {
      n.retired = true;
      n.active = false;
      clearJob();
      const sc = legacy(n);
      const hof = sc >= 60;
      n.legacy = { score: sc, hof, champs: n.champs };
      sayIt(hof ? L("NBA_I_RETIRED_FROM_THE_NBA") : L("NBA_I_RETIRED_FROM_THE_NBA_2"));
      const pro = n.seasons.filter((s) => s.w != null);
      const g = pro.reduce((s, x) => s + x.g, 0) || 1;
      const pts = (pro.reduce((s, x) => s + x.ppg * x.g, 0) / g).toFixed(1);
      if (hof) { n.fame = 100; stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), 12); }
      card({
        iconSrc: hof ? "bball/hof.png" : ICON,
        title: hof ? L("BASKETBALL_HALL_OF_FAME") : FL_I18N.L("MILEV_RANGERS_RETIREMENT"),
        lead: hof ? L("NBA_A_LEGENDARY_CAREER_YOUR_JERSEY") : L("NBA_THE_GAME_GAVE_YOU_A"),
        rows: [[FL_I18N.L("BASKETBALL_SEASONS"), String(pro.length)], [L("NBA_CAREER_POINTS_PER_GAME"), pts], [FL_I18N.L("BASKETBALL_CHAMPIONSHIPS_2"), String(n.champs)], ["All-Stars", String(n.allstar)], [L("NBA_LEGACY_SCORE"), String(sc)]],
        ok: () => {
          if (pro.length >= 3) {
            card({ iconSrc: "emoji/1f3a4.png", title: L("NBA_TV_OFFER"), lead: L("NBA_A_NETWORK_OFFERS_YOU_A"), choices: [[L("MILEV_GREENBERETS_TAKE_IT"), () => { state.job = { t: L("NBA_SPORTS_ANALYST"), c: FL_I18N.L("RELATIONSHIPS_AND_MEDIA"), emp: L("NBA_SPORTS_NETWORK"), pay: Math.round(450000 * ifx()), icon: "emoji/1f3a4.png", perf: 70, yrs: 0 }; render(); }], [L("KID_EVENTS_NO_THANKS"), () => {}]] });
          }
        },
      });
    };
    if (forced) return card({ iconSrc: ICON, title: L("NBA_THE_END_OF_THE_ROAD"), lead: L("NBA_YOUR_BODY_AND_THE_NUMBERS"), ok: go });
    card({ iconSrc: ICON, title: L("NBA_RETIRE"), lead: L("NBA_YOU_WALK_AWAY_FROM_THE"), choices: [[FL_I18N.L("MILEV_RANGERS_RETIRE"), go], [L("KID_SOCIAL_KEEP_PLAYING"), () => {}]] });
  }

  // ------------------------------------------------------------------ events
  const bonus = (n) => ({ ppg: n.seasons.length ? n.seasons[n.seasons.length - 1].ppg : 0 });
  const mate = (n) => {
    const t = tm(n);
    return t ? pick(t.players).n : "a teammate";
  };
  const fxApply = (n, fx) => {
    if (!fx) return;
    if (fx.skill) SK.forEach(([k]) => (n.sk[k] = cl(n.sk[k] + fx.skill, 15, 99)));
    if (fx.fame) n.fame = cl(n.fame + fx.fame);
    if (fx.trust) n.trust = cl(n.trust + fx.trust);
    if (fx.fit) n.fit = cl(n.fit + fx.fit);
    if (fx.hype) n.hype = Math.max(0, n.hype + fx.hype);
    if (fx.hap) stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), fx.hap);
    if (fx.hea) stat(FL_I18N.L("KID_EVENTS_HEALTH"), fx.hea);
    if (fx.money) addMoney(Math.round(fx.money * ifx()));
    if (fx.inj) { n.inj = { name: L("NBA_A_BAD_INJURY"), left: fx.inj, sev: 1 }; }
  };
  const EV = [
    { id: "agent", st: ["pro"], w: 3, t: L("NBA_YOUR_AGENT_CALLS"), d: (n) => L("NBA_YOUR_AGENT_SAYS_ANOTHER_AGENCY"), c: [
      [L("NBA_SWITCH_AGENTS"), 0.55, { fame: 4, money: 150000 }, { fame: -4, hap: -3 }, L("NBA_THE_NEW_AGENT_FINDS_YOU"), L("NBA_THE_NEW_AGENT_IS_ALL")],
      [L("WALMART_ROLE_STAY_LOYAL"), null, { hap: 2, trust: 2 }, null, L("NBA_YOU_STAY_PUT_THE_OLD")],
    ] },
    { id: "coach", st: ["pro", "college"], w: 4, t: L("NBA_WORDS_WITH_THE_COACH"), d: (n) => L("NBA_BENCHES_YOU_IN_THE_FOURTH", { COACH: tm(n) ? tm(n).coach : L("NBA_THE_COACH") }), c: [
      [L("MILEV_DELTA_TALK_TO_HIM_PRIVATELY"), 0.7, { trust: 6 }, { trust: -5, hap: -2 }, L("NBA_YOU_CLEAR_THE_AIR_HE"), L("NBA_HE_TAKES_IT_AS_AN")],
      [L("NBA_SAY_IT_TO_THE_MEDIA"), 0.3, { fame: 4, hype: 2 }, { trust: -14, fame: -3 }, L("NBA_THE_FANS_TAKE_YOUR_SIDE"), L("NBA_THE_COACH_IS_LIVID_AND")],
      [L("KID_EVENTS_SWALLOW_IT"), null, { hap: -2, trust: 1 }, null, L("NBA_YOU_KEEP_IT_INSIDE")],
    ] },
    { id: "rival", st: ["pro", "college", "hs"], w: 4, t: L("NBA_TRASH_TALK"), d: (n) => L("NBA_A_RIVAL_STAR_TALKS_TRASH"), c: [
      [L("NBA_ANSWER_ON_THE_COURT"), 0.55, { fame: 4, hype: 3, skill: 0 }, { fame: -2, hap: -3 }, L("NBA_YOU_DROP_A_BIG_NIGHT"), L("NBA_HE_TORCHES_YOU_AND_YOU")],
      [L("CHURCH_IGNORE_HIM"), null, { hap: 1 }, null, L("NBA_YOU_STAY_QUIET")],
    ] },
    { id: "charity", st: ["pro"], w: 3, t: L("NBA_CHARITY_GAME"), d: (n) => L("NBA_A_KIDS_HOSPITAL_ASKS_YOU"), c: [
      [L("NBA_HOST_IT_AND_DONATE"), null, { fame: 4, hap: 6, money: -50000, trust: 2 }, null, L("NBA_THE_KIDS_REMEMBER_IT_FOREVER")],
      [L("NBA_SEND_A_SIGNED_JERSEY"), null, { fame: 1, hap: 1 }, null, L("NBA_A_NICE_GESTURE_NOTHING_MORE")],
    ] },
    { id: "dunk", st: ["pro"], w: 2, t: L("NBA_DUNK_CONTEST"), d: (n) => L("NBA_THE_LEAGUE_INVITES_YOU_TO"), c: [
      [FL_I18N.L("ARMS_EVENTS_ENTER"), (n) => cl(0.2 + n.sk.ath / 180, 0.2, 0.7), { fame: 8, hype: 3, hap: 4 }, { hea: -6, fame: -2 }, L("NBA_A_PERFECT_FIFTY_THE_ARENA"), L("NBA_YOU_BANG_IT_OFF_THE")],
      [FL_I18N.L("MILEV_GREENBERETS_PASS"), null, { fit: 4 }, null, L("NBA_YOU_REST")],
    ] },
    { id: "party", st: ["pro", "college"], w: 4, t: L("NBA_A_WILD_NIGHT"), d: (n) => L("NBA_TEAMMATES_INVITE_YOU_OUT_THE"), c: [
      [L("MILEV_RANGERS_GO"), 0.4, { hap: 6, fame: 1 }, { fit: -12, trust: -6, fame: -2 }, L("NBA_A_GREAT_NIGHT_AND_NO"), L("NBA_YOU_PLAY_LIKE_A_GHOST")],
      [L("MILEV_RAIDERS_STAY_IN"), null, { fit: 5, trust: 3 }, null, L("NBA_YOU_SLEEP_EARLY_AND_FEEL")],
    ] },
    { id: "buzzer", st: ["pro", "college", "hs"], w: 3, t: L("NBA_BUZZER_BEATER"), d: (n) => L("NBA_DOWN_ONE_THREE_SECONDS_LEFT"), c: [
      [L("MILEV_GREENBERETS_TAKE_THE_SHOT"), (n) => cl(0.2 + n.sk.shoot / 220, 0.2, 0.6), { fame: 8, hype: 5, hap: 8, trust: 4 }, { hap: -5, fame: -3 }, L("NBA_BANG_THE_CROWD_GOES_WILD"), L("NBA_IT_RATTLES_OUT_YOU_ARE")],
      [L("NBA_PASS_TO_THE_OPEN_MAN"), 0.6, { trust: 3, hap: 2 }, { trust: -1 }, L("NBA_THE_PASS_WORKS_EVERYONE_SHARES"), L("NBA_HE_MISSES_YOU_TAKE_THE")],
    ] },
    { id: "social", st: ["pro", "college"], w: 4, t: L("NBA_A_POST_GOES_VIRAL"), d: (n) => L("NBA_A_ROUGH_TWEET_FROM_YOUR"), c: [
      [L("CHURCH_APOLOGIZE_PUBLICLY"), 0.7, { fame: -1, trust: 2 }, { fame: -5 }, L("NBA_PEOPLE_FORGIVE_YOU"), L("NBA_THE_APOLOGY_MAKES_THINGS_WORSE")],
      [L("MILEV_RANGERS_SAY_NOTHING"), 0.4, {}, { fame: -6, hap: -4 }, L("MILEV_RAIDERS_IT_BLOWS_OVER"), L("NBA_IT_LINGERS_ALL_WEEK")],
    ] },
    { id: "veteran", st: ["pro"], w: 3, t: L("NBA_A_VETERAN_TAKES_YOU_UNDER"), d: (n) => L("NBA_OFFERS_TO_SHOW_YOU_HOW", { MATE: mate(n) }), c: [
      [L("CHURCH_LISTEN_AND_LEARN"), null, { skill: 1, trust: 3, fit: 3 }, null, L("NBA_EVERYTHING_YOU_PICK_UP_IS")],
      [L("NBA_DO_IT_YOUR_WAY"), 0.4, { hap: 1 }, { trust: -3 }, L("NBA_YOU_DO_ALRIGHT"), L("NBA_HE_DROPS_IT_AND_THE")],
    ] },
    { id: "ref", st: ["pro", "college"], w: 2, t: L("NBA_A_BAD_CALL"), d: (n) => L("NBA_A_TERRIBLE_FOUL_CALL_GIVES"), c: [
      [L("NBA_SCREAM_AT_THE_REF"), 0.25, { fame: 3 }, { money: -25000, trust: -2, hap: -2 }, L("NBA_HE_IGNORES_YOU"), L("NBA_YOU_GET_EJECTED_AND_FINED")],
      [L("MILEV_GREENBERETS_WALK_AWAY"), null, { hap: -1 }, null, L("NBA_YOU_COOL_OFF_IN_THE")],
    ] },
    { id: "sneaker", st: ["pro"], w: 2, t: L("NBA_SIGNATURE_SHOE"), d: (n) => L("NBA_A_BRAND_WANTS_TO_DESIGN"), gate: (n) => n.fame >= 55, c: [
      [L("NBA_CO_DESIGN_IT"), null, { fame: 6, money: 1200000, hap: 4 }, null, L("NBA_THE_SHOE_SELLS_OUT_IN")],
      [FL_I18N.L("MILEV_GREENBERETS_PASS"), null, {}, null, L("NBA_YOU_SAY_NO")],
    ] },
    { id: "olympics", st: ["pro"], w: 2, t: L("FUTBOL_NATIONAL_TEAM"), d: (n) => L("NBA_USA_BASKETBALL_INVITES_YOU_TO"), gate: (n) => ovr(n) >= 76, c: [
      [FL_I18N.L("KID_EVENTS_JOIN"), 0.55, { fame: 10, hap: 6, hype: 2 }, { fame: 2, hea: -4 }, L("NBA_YOU_BRING_HOME_THE_GOLD"), L("NBA_A_HARD_BRONZE_AND_A")],
      [L("NBA_REST_YOUR_BODY"), null, { fit: 8, trust: 1 }, null, L("NBA_A_QUIET_SUMMER")],
    ] },
    { id: "slump", st: ["pro", "college"], w: 4, t: L("NBA_A_SHOOTING_SLUMP"), d: (n) => L("NBA_YOU_HAVE_MISSED_TWENTY_SHOTS"), c: [
      [L("NBA_EXTRA_GYM_HOURS"), 0.65, { skill: 1, fit: -6 }, { fit: -10, hap: -3 }, L("NBA_IT_PAYS_OFF_THE_SHOT"), L("NBA_YOU_BURN_YOURSELF_OUT")],
      [L("NBA_SEE_THE_TEAM_PSYCHOLOGIST"), null, { hap: 3, trust: 1 }, null, L("NBA_YOU_TALK_YOU_BREATHE_YOU")],
    ] },
    { id: "fan", st: ["pro", "college"], w: 3, t: L("NBA_A_FAN_AT_THE_AIRPORT"), d: (n) => L("NBA_A_KID_RUNS_UP_IN"), c: [
      [L("NBA_STOP_AND_CHAT"), null, { fame: 3, hap: 4 }, null, L("NBA_YOU_MAKE_HIS_YEAR")],
      [L("MILEV_GREENBERETS_KEEP_WALKING"), null, { fame: -1 }, null, L("NBA_A_PHONE_CATCHES_IT")],
    ] },
    { id: "workout", st: ["pro", "college", "hs"], w: 3, t: L("NBA_SUMMER_WORKOUTS"), d: (n) => L("NBA_A_FAMOUS_TRAINER_OPENS_A"), c: [
      [L("NBA_PAY_FOR_THE_CAMP"), (n) => 0.8, { skill: 1, fit: 6, money: -40000 }, { fit: 2 }, L("NBA_YOU_COME_BACK_SHARPER"), L("NBA_A_DECENT_CAMP_NOTHING_SPECIAL")],
      [L("NBA_WORK_OUT_AT_HOME"), null, { fit: 3 }, null, L("NBA_A_SOLID_SUMMER")],
    ] },
    { id: "media", st: ["pro"], w: 3, t: L("NBA_THE_PRESS_ROOM"), d: (n) => L("NBA_A_REPORTER_ASKS_ABOUT_YOUR"), c: [
      [L("MILEV_GREENBERETS_BE_HONEST"), 0.6, { fame: 2, trust: 2 }, { trust: -4 }, L("NBA_A_MATURE_ANSWER"), L("NBA_YOUR_HONESTY_HURTS_FEELINGS_IN")],
      [L("NBA_STAY_ON_SCRIPT"), null, {}, null, L("NBA_NOBODY_REMEMBERS_IT")],
    ] },
    { id: "family", st: ["pro", "college", "hs"], w: 2, t: L("NBA_FAMILY_NEEDS_HELP"), d: (n) => L("NBA_A_RELATIVE_ASKS_YOU_FOR"), c: [
      [L("PARENT_EVENTS_HELP_OUT"), null, { money: -30000, hap: 3 }, null, L("NBA_FAMILY_IS_FAMILY")],
      [L("KID_EVENTS_SAY_NO_2"), null, { hap: -3 }, null, L("NBA_IT_GETS_AWKWARD")],
    ] },
    { id: "gym", st: ["pro", "college", "hs"], w: 3, t: L("NBA_LATE_NIGHT_SESSION"), d: (n) => L("NBA_THE_GYM_IS_EMPTY_AT"), c: [
      [L("NBA_SHOOT_UNTIL_DAWN"), 0.7, { skill: 1, fit: -4 }, { fit: -9 }, L("NBA_THE_REPS_PAY_OFF"), L("NBA_YOU_ARE_WRECKED_AT_PRACTICE")],
      [FL_I18N.L("WAR_EVENTS_SLEEP"), null, { fit: 5 }, null, L("NBA_YOU_TAKE_CARE_OF_YOURSELF")],
    ] },
    { id: "gambling", st: ["pro"], w: 1, t: L("NBA_TEAMMATES_ORGANIZE_A_POKER_NIGHT"), d: (n) => L("NBA_THE_STAKES_ARE_HIGHER_THAN"), c: [
      [FL_I18N.L("KID_EVENTS_PLAY"), 0.45, { money: 150000, hap: 4 }, { money: -250000, hap: -4 }, L("NBA_YOU_CLEAN_THE_TABLE"), L("NBA_YOU_LOSE_A_LOT_OF")],
      [FL_I18N.L("CHURCH_SKIP"), null, {}, null, L("NBA_YOU_STAY_OUT_OF_IT")],
    ] },
    { id: "hype", st: ["hs", "college"], w: 4, t: L("NBA_A_SCOUT_IS_WATCHING"), d: (n) => L("NBA_A_SCOUT_FROM_THE_LEAGUE"), c: [
      [L("NBA_GO_FOR_THE_HIGHLIGHTS"), 0.45, { hype: 8, fame: 3 }, { hype: -3, trust: -3 }, L("NBA_YOU_THROW_DOWN_A_POSTER"), L("NBA_YOU_FORCE_IT_AND_THE")],
      [L("NBA_PLAY_YOUR_GAME"), null, { hype: 2, trust: 2 }, null, L("NBA_A_CLEAN_SMART_GAME")],
    ] },
    { id: "recruit", st: ["hs"], w: 3, t: L("NBA_RECRUITING_LETTERS"), d: (n) => L("NBA_LETTERS_FROM_BIG_PROGRAMS_FILL"), c: [
      [L("NBA_ANSWER_ALL_OF_THEM"), null, { hype: 5, fame: 2 }, null, L("NBA_COACHES_START_CALLING_YOUR_PARENTS")],
      [L("NBA_FOCUS_ON_SCHOOL"), null, { skill: 0, hap: 1 }, null, L("NBA_YOUR_GRADES_STAY_SAFE")],
    ] },
    { id: "nil", st: ["college"], w: 3, t: L("NBA_NIL_DEAL"), d: (n) => L("NBA_A_LOCAL_COMPANY_OFFERS_YOU"), c: [
      [L("MILEV_GREENBERETS_TAKE_IT"), null, { money: 80000, fame: 3 }, null, L("NBA_EASY_MONEY")],
      [L("KID_EVENTS_SAY_NO_2"), null, { trust: 2 }, null, L("NBA_YOU_KEEP_YOUR_HEAD_ON")],
    ] },
    { id: "fight", st: ["pro", "college"], w: 2, t: L("NBA_TEMPERS_FLARE"), d: (n) => L("NBA_A_SCUFFLE_BREAKS_OUT_ON"), c: [
      [L("NBA_STEP_IN_TO_CALM_IT"), 0.6, { trust: 3, fame: 1 }, { money: -30000, trust: -3 }, L("NBA_YOU_BREAK_IT_UP"), L("NBA_YOU_GET_FINED_FOR_BEING")],
      [L("POLICE_EVENTS_THROW_A_PUNCH"), 0.3, { fame: 4 }, { money: -100000, trust: -8, hap: -3 }, L("NBA_NOBODY_SEES_IT"), L("NBA_SUSPENDED_FOR_TWO_GAMES_AND")],
    ] },
    { id: "ownership", st: ["pro"], w: 2, t: L("NBA_CONTRACT_EXTENSION"), d: (n) => L("NBA_WANT_TO_TALK_ABOUT_AN", { NAME: tm(n) ? tm(n).name : L("DRIFT_YOUR_TEAM") }), gate: (n) => n.contract && !n.contract.two && n.contract.yrs >= 1, c: [
      [L("NBA_EXTEND_2_YRS"), null, { hap: 2 }, null, L("NBA_YOU_GET_PAID_MORE"), "", (n) => { n.contract.yrs += 2; n.contract.sal = Math.round(n.contract.sal * 1.15); syncJob(n); }],
      [L("NBA_WAIT_FOR_FREE_AGENCY"), 0.55, { fame: 1 }, { hap: -2 }, L("NBA_YOU_BET_ON_YOURSELF"), L("NBA_NO_IMPROVED_OFFER_LATER")],
    ] },
  ];
  const evId = (id) => EV.find((e) => e.id === id);
  function runEvent(n, e, next) {
    const prob = (c) => (typeof c[1] === "function" ? c[1](n) : c[1]);
    card({
      iconSrc: tm(n) ? tm(n).logo : ICON,
      title: e.t,
      lead: e.d(n),
      surprise: true,
      choices: e.c.map((c) => [c[0], () => {
        const p = prob(c);
        const win = p == null ? true : ch(p);
        if (window.FL_SND) FL_SND.result(win);
        fxApply(n, win ? c[2] : c[3]);
        const text = win ? c[4] : c[5] || L("DIRECTOR_IT_DID_NOT_GO_YOUR");
        if (c[6] && win) c[6](n);
        syncJob(n);
        render();
        note(e.t, text, next);
      }]),
    });
  }
  function eventsStep(n, steps) {
    const cnt = ch(0.7) ? 1 : 0;
    const stage = n.stage;
    const pool = EV.filter((e) => e.st.includes(stage) && (!e.gate || e.gate(n)));
    for (let i = 0; i < cnt + (ch(0.2) ? 1 : 0); i++) {
      const bag = pool.flatMap((e) => Array(e.w).fill(e));
      if (!bag.length) break;
      const e = pick(bag);
      steps.push((next) => runEvent(n, e, next));
    }
  }

  // ------------------------------------------------------------------ screens
  const barOld = (label, v, color) => `<div style="margin:3px 0"><span style="font-size:12px;opacity:.8">${esc(label)} ${Math.round(v)}%</span><i style="display:block;height:7px;border-radius:4px;background:#0002;overflow:hidden;margin-top:2px"><u style="display:block;height:100%;width:${Math.max(3, v)}%;background:${color}"></u></i></div>`;
  const bar = (label, v, color, hint) => (window.FL_BARS ? FL_BARS.html(label, v, color, hint) : barOld(label, v, color));
  const col = (v) => (v >= 70 ? "#2fa03b" : v >= 45 ? "#f5841f" : "#b3261e");
  const openScreen = (title, back) => {
    if (typeof screen === "undefined" || typeof sList === "undefined") return false;
    sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = back;
    screen.classList.add("open");
    sList.scrollTop = 0;
    return true;
  };
  const row = (id, ic, t, s) => `<div class="row" data-n="${id}"><img src="${ic}" alt="" style="object-fit:contain"><div class="t"><b>${esc(t)}</b><span>${esc(s)}</span></div>${chev()}</div>`;
  const wire = (map) =>
    sList.querySelectorAll("[data-n]").forEach((el) => {
      el.onclick = () => {
        snd("choice");
        const f = map[el.dataset.n];
        if (f) f();
      };
    });

  function openNba() {
    const n = N();
    if (!n.active || n.retired) return openHub0();
    snd("choice");
    if (!openScreen(L("NBA_NBA_CAREER_2"), () => (typeof openSpecialCareers === "function" ? openSpecialCareers() : screen.classList.remove("open")))) return;
    const t = tm(n);
    const logo = t ? t.logo : ICON;
    const o = ovr(n);
    let h = `<div class="sec">${esc(stageName(n))}</div><div class="row" style="flex-direction:column;align-items:stretch;height:auto;padding:10px 14px"><div style="display:flex;align-items:center;gap:10px"><img src="${logo}" alt="" style="width:44px;height:44px;object-fit:contain"><div><b>${esc(POS[n.pos].n)} · ${n.stage === "pro" ? role(n) : stageLabel(n)}</b><div style="font-size:12px;opacity:.75">${n.contract ? L("NBA_YR_YR_LEFT", { ESC: esc(n.contract.kind || FL_I18N.L("MAFIA_CONTRACT")), MONEY: money(n.contract.sal), YRS: n.contract.yrs }) : n.stage === "college" ? L("NBA_YEAR_OF_4", { COLLEGE_YR: n.collegeYr }) : L("COWORKER_EVENTS_KEEP_WORKING")}</div></div></div>` + bar(FL_I18N.L("FUTBOL_OVERALL"), o, col(o)) + bar(FL_I18N.L("RELATIONSHIPS_AND_FITNESS"), n.fit, col(n.fit)) + bar(FL_I18N.L("SETUP_AND_FAME"), n.fame, "#6b2f8f") + bar(L("NBA_COACH_TRUST"), n.trust, col(n.trust)) + (n.stage !== "pro" ? bar(L("NBA_DRAFT_HYPE"), cl(n.hype), "#2d7dd2") : "") + (n.inj ? `<span style="font-size:12px;color:#b3261e">${FL_I18N.L("NBA_INJURED_ABOUT_GAMES_LEFT", { ESC: esc(n.inj.name), MAX: Math.max(1, Math.round(n.inj.left)) })}</span>` : "") + `</div>`;
    h += `<div class="sec">${FL_I18N.L("WAR_AND_WORK")}</div>`;
    h += row("train", "emoji/1f3cb-fe0f.png", FL_I18N.L("FIGHTER_TRAINING"), n.trainLeft > 0 ? L("NBA_SESSIONS_LEFT_THIS_YEAR", { TRAIN_LEFT: n.trainLeft }) : L("NBA_NO_SESSIONS_LEFT_THIS_YEAR"));
    h += row("skills", "bball/ball.png", FL_I18N.L("NBA_SKILLS"), L("NBA_OVERALL_POTENTIAL_IS_HIDDEN", { O: o }));
    h += row("stats", "emoji/1f4ca.png", FL_I18N.L("ERA_ACTIVITIES_STATS"), FL_I18N.L("NBA_SEASON", { LENGTH: n.seasons.length, VALUE: n.seasons.length === 1 ? "" : "s" }));
    if (n.stage === "pro") {
      h += row("roster", logo, L("NBA_TEAM_ROSTER"), t ? FL_I18N.L("NBA_COACH", { NAME: t.name, COACH: t.coach }) : "");
      h += row("table", "emoji/1f3c0.png", L("NBA_LEAGUE_STANDINGS"), L("NBA_WINS_CONFERENCE_AND_YOUR_SEED"));
      h += row("deal", "emoji/1f4b0.png", L("NBA_CONTRACT_AND_MONEY"), n.endorse ? L("NBA_ENDORSEMENT_YR", { BRAND: n.endorse.brand, MONEY: money(n.endorse.pay) }) : L("NBA_NO_ENDORSEMENTS_YET"));
    }
    h += row("awards", TROPHY.champ, L("NBA_TROPHY_CASE"), L("NBA_TITLE_HONORS", { CHAMPS: n.champs, VALUE: n.champs === 1 ? "" : "s", LENGTH: n.awards.length }));
    h += row("retire", "emoji/1f6aa.png", FL_I18N.L("MILEV_RANGERS_RETIRE"), L("COWORKER_EVENTS_HANG_IT_UP"));
    sList.innerHTML = h;
    wire({ train: openTrain, skills: openSkills, stats: openStats, roster: openRoster, table: openTable, deal: openDeal, awards: openAwards, retire: () => retireCard(n, false) });
  }
  const stageLabel = (n) => (n.stage === "hs" ? L("NBA_HIGH_SCHOOL_AGE", { AGE: state.age }) : n.stage === "college" ? n.school : FL_I18N.L("NBA_UNDRAFTED"));
  function openHub0() {
    const n = N();
    if (!openScreen(L("NBA_NBA_CAREER_2"), () => (typeof openSpecialCareers === "function" ? openSpecialCareers() : screen.classList.remove("open")))) return;
    let h = `<div class="sec">NBA</div>`;
    if (n.retired && n.legacy) h += row("legacy", n.legacy.hof ? "bball/hof.png" : ICON, L("NBA_YOUR_LAST_CAREER"), n.legacy.hof ? L("NBA_HALL_OF_FAMER_TITLES", { CHAMPS: n.legacy.champs }) : L("NBA_LEGACY_SCORE_2", { SCORE: n.legacy.score, VALUE: n.legacy.how && n.legacy.how !== "retired" ? " · " + n.legacy.how : "" }));
    if (n.retired && n.seasons && n.seasons.length) h += row("hist", ICON, L("NBA_CAREER_HISTORY"), L("NBA_SEASON_ON_RECORD", { LENGTH: n.seasons.length, VALUE: n.seasons.length === 1 ? "" : "s" }));
    h += row("start", ICON, L("NBA_START_AN_NBA_CAREER"), L("NBA_HIGH_SCHOOL_COLLEGE_THE_DRAFT"));
    sList.innerHTML = h;
    wire({ start: () => startCareer(), hist: () => openStats(), legacy: () => note("NBA", n.legacy.hof ? L("NBA_YOU_ARE_IN_THE_HALL") : L("NBA_A_CAREER_WORTH_REMEMBERING")) });
  }
  function openTrain() {
    const n = N();
    if (!openScreen(FL_I18N.L("NBA_TRAINING"), () => openNba())) return;
    let h = `<div class="sec">${FL_I18N.L("NBA_SESSIONS_LEFT", { TRAIN_LEFT: n.trainLeft })}</div>`;
    if (n.inj && n.inj.sev > 0) h += `<div class="mm-foot" style="padding:8px 14px">${FL_I18N.L("NBA_YOU_ARE_INJURED_SO_TRAINING")}</div>`;
    h += FOCUS.map(([k, nm]) => row(k, "bball/ball.png", FL_I18N.L("NBA_TRAIN", { TO_LOWER_CASE: nm.toLowerCase() }), `${n.sk[k]}%`)).join("");
    h += row("rest", "emoji/1f4a4.png", L("NBA_REST_AND_RECOVERY"), FL_I18N.L("NBA_FITNESS", { ROUND: Math.round(n.fit) }));
    sList.innerHTML = h;
    const map = {};
    FOCUS.forEach(([k, nm]) => (map[k] = () => {
      if (n.trainLeft <= 0) return note(L("NBA_NO_SESSIONS_LEFT"), L("NBA_YOU_ARE_DONE_FOR_THIS"));
      n.trainLeft--;
      n.sk[k] = cl(n.sk[k] + (ch(0.75) ? ri(1, 2) : 0), 15, 99);
      n.fit = cl(n.fit - (n.inj ? 1 : 3));
      stat(FL_I18N.L("KID_EVENTS_HEALTH"), 0);
      note(FL_I18N.L("FIGHTER_TRAINING"), L("NBA_YOU_PUT_IN_THE_WORK", { TO_LOWER_CASE: nm.toLowerCase() }), () => openTrain());
    }));
    map.rest = () => {
      if (n.trainLeft <= 0) return note(L("NBA_NO_SESSIONS_LEFT"), L("NBA_YOU_ARE_DONE_FOR_THIS_2"));
      n.trainLeft--;
      n.fit = cl(n.fit + 14);
      note(FL_I18N.L("FAMILY_TREE_REST"), L("NBA_A_FULL_WEEK_OF_RECOVERY"), () => openTrain());
    };
    wire(map);
  }
  function openSkills() {
    const n = N();
    if (!openScreen(FL_I18N.L("NBA_SKILLS_2"), () => openNba())) return;
    sList.innerHTML = `<div class="sec">${FL_I18N.L("NBA_OVERALL", { ESC: esc(POS[n.pos].n), OVR: ovr(n) })}</div><div class="row" style="flex-direction:column;align-items:stretch;height:auto;padding:10px 14px">${SK.map(([k, nm]) => bar(nm, n.sk[k], col(n.sk[k]))).join("")}</div>`;
  }
  function openStats() {
    const n = N();
    if (!openScreen(FL_I18N.L("BASKETBALL_STATS"), () => openNba())) return;
    const rows = n.seasons.slice().reverse().map((s) => `<div class="row"><div class="t"><b>${s.yr} · ${esc(s.w != null && TEAM(s.team) ? TEAM(s.team).name : s.team)}</b><span>${FL_I18N.L("NBA_PTS_REB_AST_G", { PPG: s.ppg, RPG: s.rpg, APG: s.apg, G: s.g, VALUE: s.w != null ? ` · ${s.w}-${82 - s.w}` : "", VALUE_2: s.champ ? " · Champions" : "" })}</span></div></div>`).join("");
    sList.innerHTML = `<div class="sec">${FL_I18N.L("BASKETBALL_SEASONS")}</div>` + (rows || `<div class="mm-foot" style="padding:12px 14px">${FL_I18N.L("NBA_NO_SEASONS_YET")}</div>`);
  }
  function openRoster() {
    const n = N();
    const t = tm(n);
    if (!t || !openScreen(FL_I18N.L("NBA_ROSTER"), () => openNba())) return;
    const list = t.players.slice().sort((a, b) => b.yrs - a.yrs);
    sList.innerHTML = `<div class="sec">${FL_I18N.L("NBA_COACH_2", { ESC: esc(t.name), ESC_2: esc(t.coach) })}</div><div class="row"><img src="${n.contract ? t.logo : ICON}" alt="" style="object-fit:contain"><div class="t"><b>${FL_I18N.L("NBA_YOU", { ESC: esc(POS[n.pos].n) })}</b><span>${FL_I18N.L("NBA_OVERALL_2", { ROLE: role(n), OVR: ovr(n) })}</span></div></div>` + list.map((p) => `<div class="row"><div class="t"><b>${esc(p.n)}</b><span>${p.pos} · ${p.age} · ${esc(p.ht)}${p.col ? " · " + esc(p.col) : ""}</span></div></div>`).join("");
  }
  function openTable() {
    const n = N();
    if (!openScreen(FL_I18N.L("NBA_STANDINGS"), () => openNba())) return;
    const lg = league();
    const mk = (conf) => D().filter((t) => t.conf === conf).sort((a, b) => lg[b.abbr].w - lg[a.abbr].w).map((t, i) => `<div class="row"${t.abbr === n.team ? ' style="background:#2d7dd222"' : ""}><img src="${t.logo}" alt="" style="object-fit:contain"><div class="t"><b>${i + 1}. ${esc(t.name)}</b><span>${lg[t.abbr].w}-${82 - lg[t.abbr].w}</span></div></div>`).join("");
    sList.innerHTML = `<div class="sec">${FL_I18N.L("NBA_EASTERN_CONFERENCE")}</div>${mk("E")}<div class="sec">${FL_I18N.L("NBA_WESTERN_CONFERENCE")}</div>${mk("W")}`;
  }
  function openDeal() {
    const n = N();
    if (!openScreen(FL_I18N.L("NBA_CONTRACT"), () => openNba())) return;
    const c = n.contract;
    sList.innerHTML = `<div class="sec">${FL_I18N.L("MAFIA_CONTRACT")}</div>` + (c ? `<div class="row"><div class="t"><b>${esc(c.kind || FL_I18N.L("MAFIA_CONTRACT"))}</b><span>${FL_I18N.L("NBA_A_YEAR_YEAR_LEFT", { MONEY: money(c.sal), YRS: c.yrs, VALUE: c.yrs === 1 ? "" : "s", VALUE_2: n.pickNo ? ` · pick #${n.pickNo}` : "" })}</span></div></div>` : "") + `<div class="sec">${FL_I18N.L("NBA_ENDORSEMENTS")}</div><div class="row"><div class="t"><b>${n.endorse ? esc(n.endorse.brand) : FL_I18N.L("JOBS_NONE")}</b><span>${n.endorse ? money(n.endorse.pay) + " a year" : L("NBA_WIN_GAMES_AND_GAIN_FAME")}</span></div></div>`;
  }
  function openAwards() {
    const n = N();
    if (!openScreen(L("BASKETBALL_TROPHY_CASE_2"), () => openNba())) return;
    const img = (k) => TROPHY[k] || TROPHY.champ;
    const rows = n.awards.slice().reverse().map((a) => `<div class="row"><img src="${img(a.k)}" alt="" style="object-fit:contain"><div class="t"><b>${esc(a.a)}</b><span>${a.y}</span></div></div>`).join("");
    sList.innerHTML = `<div class="sec">${FL_I18N.L("NBA_CHAMPIONSHIP_ALL_STAR", { CHAMPS: n.champs, VALUE: n.champs === 1 ? "" : "s", ALLSTAR: n.allstar })}</div>` + (rows || `<div class="mm-foot" style="padding:12px 14px">${FL_I18N.L("NBA_NOTHING_YET")}</div>`);
  }

  // ------------------------------------------------------------------ hooks
  function boot() {
    if (typeof state === "undefined" || typeof jCard !== "function" || typeof notice !== "function" || typeof sList === "undefined" || typeof openSpecialCareers !== "function" || !document.getElementById("ageBtn") || !window.FL_NBA_DATA) return setTimeout(boot, 80);
    const orig = window.openSpecialCareers;
    window.openSpecialCareers = function () {
      const out = orig.apply(this, arguments);
      try {
        const pack = sList.querySelector('[data-pack="athlete"]');
        if (pack) {
          const prev = pack.classList.contains("dis") ? null : pack.onclick;
          pack.classList.remove("dis");
          if (!pack.querySelector(".chev") && !pack.querySelector("svg")) pack.insertAdjacentHTML("beforeend", chev());
          pack.onclick = function () {
            if (typeof prev !== "function") return openNba();
            prev.apply(this, arguments);
            if (sList.querySelector('[data-n="nba"]')) return;
            const n = N();
            sList.insertAdjacentHTML("beforeend", row("nba", ICON, L("NBA_NBA_CAREER"), on() ? `${stageName(n)} · ${POS[n.pos].n}` : L("NBA_HIGH_SCHOOL_TO_THE_LEAGUE")));
            const el = sList.querySelector('[data-n="nba"]');
            el.onclick = () => (snd("choice"), openNba());
          };
        }
      } catch (e) {
        warn("menu", e);
      }
      return out;
    };
    const origJob = window.openJobScreen;
    if (typeof origJob === "function")
      window.openJobScreen = function () {
        if (state.job && state.job.nba) return openNba();
        return origJob.apply(this, arguments);
      };
    document.getElementById("ageBtn").addEventListener("click", () =>
      setTimeout(() => {
        try {
          tick();
        } catch (e) {
          warn("tick", e);
        }
      }, 600),
    );
    console.log("[nba] loaded");
  }
  window.FL_NBA = {
    open: () => openNba(),
    start: startCareer,
    state: () => N(),
    tick,
    ovr: () => ovr(N()),
    eventNow: (id) => (evId(id) ? runEvent(N(), evId(id), () => {}) : null),
    draft: () => runDraft(N(), N().stage === "hs"),
  };
  boot();
})();
