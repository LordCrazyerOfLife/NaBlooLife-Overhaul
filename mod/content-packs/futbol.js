/* [mod] Football Career for NaBlooLife (local mod).
 *
 * A full BitLife-style football life: high-school team, academy, first team,
 * yearly training, league/cup/continental/national-team competitions, key
 * match decisions, 44 random events, transfers, loans, contracts and a
 * permanent trophy cabinet.
 *
 * Entry: Occupation -> Special Careers -> Football Career.
 * State: state.futbol (JSON only, per life).
 * Rule: never advances a season by itself. Every year waits for the player's
 * decisions before the next age-up is allowed.
 *
 * Loaded by modloader.js. Deps: futbol-data.js, futbol-events.js.
 */
(() => {
  "use strict";

  if (window.FL_FUTBOL || window.__FL_FUTBOL_LOADING) return;
  window.__FL_FUTBOL_LOADING = true;

  const T = (en) => en;
  const CAREER = T(FL_I18N.L("FUTBOL_FOOTBALL_CAREER"));
  const ICON = "emoji/26bd.png";
  const E = (code) => `emoji/${code}.png`;
  const rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const clampN = (v, a, b) => Math.max(a, Math.min(b, Number(v) || 0));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const money = (n) => (typeof usd === "function" ? usd(n) : "$" + Math.round(n).toLocaleString("en-US"));
  const year = () => (Number(state && state.birthYear) || 2000) + (Number(state && state.age) || 0);
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const pickN = (arr, n) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a.slice(0, n);
  };
  // The game's SND table has no "chaChing" or "achievement": play() would throw on them and kill the callback.
  const SND_ALIAS = { chaChing: "coins", achievement: "ding" };
  const playSnd = (n) => {
    try {
      return typeof play === "function" && play(SND_ALIAS[n] || n);
    } catch {
      return false;
    }
  };
  const sayIt = (s) => typeof say === "function" && say(s);
  // [mod] the life log used to say "Event title: choice". Now it tells what happened, in the first person.
  const firstPerson = (txt) => {
    let t = String(txt || "").trim();
    const R = [
      [/\bYou're\b/gi, "I'm"],
      [/\bYou are\b/gi, FL_I18N.L("FUTBOL_I_AM")],
      [/\bYou were\b/gi, FL_I18N.L("FUTBOL_I_WAS")],
      [/\bYou have\b/gi, FL_I18N.L("FUTBOL_I_HAVE")],
      [/\bYou've\b/gi, "I've"],
      [/\bYou'll\b/gi, "I'll"],
      [/\b(tell|tells|told|give|gives|gave|hand|hands|handed|ask|asks|asked|offer|offers|offered|call|calls|called|show|shows|showed|send|sends|sent|see|sees|saw|hit|hits|ignore|ignores|follow|follows|followed|let|lets|make|makes|made|force|forces|forced|thank|thanks|thanked|warn|warns|warned|promise|promises|promised|to|for|with|at|about|without|from|behind|on|by) you\b/gi, "$1 me"],
      [/\bYou\b/g, "I"],
      [/\byou\b/g, "I"],
      [/\bYour\b/g, "My"],
      [/\byours\b/gi, "mine"],
      [/\byourself\b/gi, "myself"],
      [/\byour\b/g, "my"],
    ];
    R.forEach(([a, b]) => (t = t.replace(a, b)));
    if (t && !/[.!?]$/.test(t)) t += ".";
    return t;
  };
  const noticeIt = (t, b, cb, one = true) => typeof notice === "function" && notice(t, b, cb, one);
  const renderAll = () => typeof renderStats === "function" && renderStats();
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const dots = () => (typeof DOTS !== "undefined" ? DOTS : "");

  // ------------------------------------------------------------------ positions
  const POSITIONS = [
    { id: "ST", n: T(FL_I18N.L("FUTBOL_STRIKER")), goal: 1.55, assist: 0.75, def: 0.15, gk: false },
    { id: "LW", n: T(FL_I18N.L("FUTBOL_LEFT_WINGER")), goal: 1.05, assist: 1.25, def: 0.35, gk: false },
    { id: "RW", n: T(FL_I18N.L("FUTBOL_RIGHT_WINGER")), goal: 1.0, assist: 1.2, def: 0.35, gk: false },
    { id: "CAM", n: T(FL_I18N.L("FUTBOL_ATTACKING_MIDFIELDER")), goal: 0.9, assist: 1.45, def: 0.4, gk: false },
    { id: "CM", n: T(FL_I18N.L("FUTBOL_CENTRAL_MIDFIELDER")), goal: 0.55, assist: 1.0, def: 0.85, gk: false },
    { id: "CDM", n: T(FL_I18N.L("FUTBOL_DEFENSIVE_MIDFIELDER")), goal: 0.25, assist: 0.5, def: 1.35, gk: false },
    { id: "FB", n: T(FL_I18N.L("SALON_SURGERY_FULL_BACK")), goal: 0.22, assist: 0.95, def: 1.25, gk: false },
    { id: "CB", n: T(FL_I18N.L("FUTBOL_CENTER_BACK")), goal: 0.24, assist: 0.25, def: 1.55, gk: false },
    { id: "GK", n: T(FL_I18N.L("BODY_GENES_GOALKEEPER")), goal: 0.02, assist: 0.05, def: 1.8, gk: true },
  ];

  // ------------------------------------------------------------------ attributes
  const ATTRS = [
    { id: "shooting", n: T(FL_I18N.L("BASKETBALL_SHOOTING")), ico: E("26bd") },
    { id: "passing", n: T(FL_I18N.L("BASKETBALL_PASSING")), ico: E("1f91d") },
    { id: "reaction", n: T(FL_I18N.L("MONEY_AND_REACTION")), ico: E("26a1") },
    { id: "touch", n: T(FL_I18N.L("FUTBOL_FIRST_TOUCH")), ico: E("1f4a5") },
    { id: "dribbling", n: T(FL_I18N.L("BASKETBALL_DRIBBLING")), ico: E("1f3c3") },
    { id: "defending", n: T(FL_I18N.L("BASKETBALL_DEFENDING")), ico: E("1f6e1-fe0f") },
    { id: "physical", n: T(FL_I18N.L("FUTBOL_PHYSICAL")), ico: E("1f4aa") },
    { id: "pace", n: T(FL_I18N.L("FUTBOL_PACE")), ico: E("1f4a8") },
    { id: "vision", n: T(FL_I18N.L("FUTBOL_VISION")), ico: E("1f441-fe0f") },
  ];

  const TRAININGS = [
    { id: "shooting", n: T(FL_I18N.L("FUTBOL_SHOOTING_DRILLS")), ico: E("26bd") },
    { id: "passing", n: T(FL_I18N.L("FUTBOL_PASSING_PATTERNS")), ico: E("1f91d") },
    { id: "reaction", n: T(FL_I18N.L("FUTBOL_REACTION_TRAINING")), ico: E("26a1") },
    { id: "touch", n: T(FL_I18N.L("FUTBOL_FIRST_TOUCH_WORK")), ico: E("1f4a5") },
    { id: "dribbling", n: T(FL_I18N.L("FUTBOL_DRIBBLING_SESSIONS")), ico: E("1f3c3") },
    { id: "defending", n: T(FL_I18N.L("FUTBOL_DEFENSIVE_WORK")), ico: E("1f6e1-fe0f") },
    { id: "physical", n: T(FL_I18N.L("FUTBOL_GYM_AND_STRENGTH")), ico: E("1f4aa") },
    { id: "pace", n: T(FL_I18N.L("FUTBOL_SPRINT_AND_SPEED")), ico: E("1f4a8") },
    { id: "vision", n: T(FL_I18N.L("FUTBOL_VIDEO_AND_VISION")), ico: E("1f441-fe0f") },
    { id: "recovery", n: T(FL_I18N.L("FUTBOL_RECOVERY_AND_REST")), ico: E("1f634") },
  ];

  const attrAvg = (f) => {
    const a = ATTRS.map((x) => Number(f.attrs && f.attrs[x.id]) || 0);
    return a.reduce((n, v) => n + v, 0) / Math.max(1, a.length);
  };

  // ------------------------------------------------------------------ leagues
  const FALLBACK_DATA = {
    leagues: [
      {
        id: "epl",
        name: FL_I18N.L("FUTBOL_DATA_PREMIER_LEAGUE"),
        country: FL_I18N.L("MENUS_AND_ENGLAND"),
        flag: "gb",
        rep: 92,
        logo: "",
        cup: FL_I18N.L("FUTBOL_DATA_FA_CUP"),
        cupLogo: "",
        continental: FL_I18N.L("FUTBOL_DATA_CHAMPIONS_LEAGUE"),
        conf: FL_I18N.L("FUTBOL_DATA_UEFA"),
        clubs: [
          { id: "manchester-city", name: FL_I18N.L("FUTBOL_DATA_MANCHESTER_CITY"), rep: 97, logo: "" },
          { id: "arsenal", name: FL_I18N.L("FUTBOL_DATA_ARSENAL"), rep: 94, logo: "" },
          { id: "liverpool", name: FL_I18N.L("MARKET_HORSES_LIVERPOOL"), rep: 94, logo: "" },
          { id: "chelsea", name: FL_I18N.L("FUTBOL_DATA_CHELSEA"), rep: 92, logo: "" },
          { id: "tottenham", name: FL_I18N.L("FUTBOL_DATA_TOTTENHAM"), rep: 87, logo: "" },
          { id: "newcastle", name: FL_I18N.L("FUTBOL_DATA_NEWCASTLE"), rep: 86, logo: "" },
          { id: "aston-villa", name: FL_I18N.L("FUTBOL_DATA_ASTON_VILLA"), rep: 85, logo: "" },
          { id: "brighton", name: FL_I18N.L("FUTBOL_DATA_BRIGHTON"), rep: 82, logo: "" },
          { id: "everton", name: FL_I18N.L("FUTBOL_DATA_EVERTON"), rep: 76, logo: "" },
          { id: "fulham", name: FL_I18N.L("FUTBOL_DATA_FULHAM"), rep: 74, logo: "" },
          { id: "crystal-palace", name: FL_I18N.L("FUTBOL_DATA_CRYSTAL_PALACE"), rep: 73, logo: "" },
          { id: "brentford", name: FL_I18N.L("FUTBOL_DATA_BRENTFORD"), rep: 71, logo: "" },
          { id: "nottingham-forest", name: FL_I18N.L("FUTBOL_DATA_NOTTINGHAM_FOREST"), rep: 70, logo: "" },
          { id: "bournemouth", name: FL_I18N.L("FUTBOL_DATA_BOURNEMOUTH"), rep: 69, logo: "" },
          { id: "sunderland", name: FL_I18N.L("FUTBOL_DATA_SUNDERLAND"), rep: 66, logo: "" },
          { id: "leeds-united", name: FL_I18N.L("FUTBOL_DATA_LEEDS_UNITED"), rep: 65, logo: "" },
          { id: "ipswich", name: FL_I18N.L("FUTBOL_DATA_IPSWICH"), rep: 62, logo: "" },
          { id: "hull-city", name: FL_I18N.L("FUTBOL_DATA_HULL_CITY"), rep: 58, logo: "" },
          { id: "coventry-city", name: FL_I18N.L("FUTBOL_DATA_COVENTRY_CITY"), rep: 57, logo: "" },
        ],
        tier2: [],
      },
    ],
  };

  const LEAGUES = ((window.FL_FUTBOL_DATA && window.FL_FUTBOL_DATA.leagues) || FALLBACK_DATA.leagues)
    .filter((l) => l && Array.isArray(l.clubs) && l.clubs.length)
    .map((l) => ({
      ...l,
      flag: l.flag || "",
      logo: l.logo || "",
      cup: l.cup || FL_I18N.L("FUTBOL_CUP", { NAME: l.name }),
      cupLogo: l.cupLogo || "",
      continental: l.continental || FL_I18N.L("FUTBOL_CONTINENTAL_CUP"),
      conf: l.conf || FL_I18N.L("FUTBOL_DATA_UEFA"),
      tier2: Array.isArray(l.tier2) ? l.tier2 : [],
    }));

  const BIG_LEAGUES = new Set(["epl", "laliga", "seriea", "bundesliga", "ligue1"]);

  const LOWER_POOL = {
    England: [FL_I18N.L("FUTBOL_BIRMINGHAM_CITY"), FL_I18N.L("FUTBOL_BLACKBURN_ROVERS"), FL_I18N.L("FUTBOL_MIDDLESBROUGH"), FL_I18N.L("FUTBOL_SHEFFIELD_UNITED"), FL_I18N.L("FUTBOL_NORWICH_CITY"), FL_I18N.L("FUTBOL_WEST_BROMWICH_ALBION"), FL_I18N.L("FUTBOL_DATA_COVENTRY_CITY"), FL_I18N.L("FUTBOL_STOKE_CITY"), FL_I18N.L("FUTBOL_SWANSEA_CITY"), FL_I18N.L("FUTBOL_WATFORD"), FL_I18N.L("FUTBOL_PRESTON_NORTH_END"), FL_I18N.L("FUTBOL_BRISTOL_CITY")],
    Spain: [FL_I18N.L("FUTBOL_REAL_ZARAGOZA"), FL_I18N.L("FUTBOL_SPORTING_GIJO_N"), FL_I18N.L("FUTBOL_RACING_SANTANDER"), FL_I18N.L("FUTBOL_DEPORTIVO_LA_CORUN_A"), FL_I18N.L("FUTBOL_REAL_OVIEDO"), FL_I18N.L("FUTBOL_UD_LAS_PALMAS"), FL_I18N.L("FUTBOL_GRANADA_CF"), FL_I18N.L("FUTBOL_CA_DIZ_CF"), FL_I18N.L("FUTBOL_LEVANTE_UD"), "Almería", FL_I18N.L("FUTBOL_HUESCA"), FL_I18N.L("FUTBOL_EIBAR")],
    Italy: [FL_I18N.L("FUTBOL_PALERMO"), FL_I18N.L("FUTBOL_DATA_PARMA"), FL_I18N.L("FUTBOL_SAMPDORIA"), FL_I18N.L("FUTBOL_DATA_GENOA"), FL_I18N.L("FUTBOL_BARI"), FL_I18N.L("FUTBOL_DATA_CAGLIARI"), FL_I18N.L("FUTBOL_EMPOLI"), FL_I18N.L("FUTBOL_DATA_LECCE"), FL_I18N.L("FUTBOL_VERONA"), FL_I18N.L("FUTBOL_PISA"), FL_I18N.L("FUTBOL_SPEZIA"), FL_I18N.L("FUTBOL_MODENA")],
    Germany: [FL_I18N.L("FUTBOL_DATA_HAMBURGER_SV"), FL_I18N.L("FUTBOL_DATA_SCHALKE_04"), FL_I18N.L("FUTBOL_HERTHA_BSC"), FL_I18N.L("FUTBOL_DATA_WERDER_BREMEN"), FL_I18N.L("FUTBOL_1_FC_KO_LN"), FL_I18N.L("FUTBOL_FORTUNA_DU_SSELDORF"), FL_I18N.L("FUTBOL_HANNOVER_96"), "Nürnberg", FL_I18N.L("FUTBOL_KAISERSLAUTERN"), FL_I18N.L("FUTBOL_KARLSRUHER_SC"), FL_I18N.L("FUTBOL_DATA_PADERBORN"), FL_I18N.L("FUTBOL_GREUTHER_FU_RTH")],
    France: ["Saint-Étienne", FL_I18N.L("FUTBOL_BORDEAUX"), FL_I18N.L("FUTBOL_NANTES"), FL_I18N.L("FUTBOL_METZ"), FL_I18N.L("FUTBOL_GUINGAMP"), FL_I18N.L("FUTBOL_CAEN"), FL_I18N.L("FUTBOL_BASTIA"), FL_I18N.L("FUTBOL_AMIENS"), FL_I18N.L("FUTBOL_DATA_TROYES"), FL_I18N.L("FUTBOL_DATA_LORIENT"), FL_I18N.L("FUTBOL_CLERMONT"), FL_I18N.L("FUTBOL_AJACCIO")],
  };

  function secondDivisionOf(l) {
    if (!l) return [];
    let arr = [];
    if (l.tier2 && l.tier2.length) {
      arr = l.tier2.map((c) => ({
        id: String(c.id || c.name || "club").toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        name: String(c.name || c.id || FL_I18N.L("JOBS_AND_UNKNOWN")),
        rep: clampN(c.rep || l.rep - 28, 34, 72),
        logo: c.logo || l.tier2Logo || l.logo || "",
      }));
    }
    if (BIG_LEAGUES.has(l.id)) {
      const pool = LOWER_POOL[l.country] || [];
      for (const name of pool) {
        if (arr.length >= 18) break;
        if (arr.some((c) => c.name === name)) continue;
        arr.push({
          id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          name,
          rep: clampN(l.rep - 25 - arr.length, 34, 70),
          logo: l.tier2Logo || l.logo || "",
        });
      }
    }
    if (arr.length) return arr;
    // Fallback: bottom half of the league becomes the second division.
    return l.clubs
      .slice(-Math.max(4, Math.floor(l.clubs.length / 2)))
      .map((c) => ({ ...c, id: `${c.id}-2`, name: `${c.name} II`, rep: Math.max(32, c.rep - 14) }));
  }

  const ALL_CLUBS = [];
  LEAGUES.forEach((l) => {
    l.clubs.forEach((c) => ALL_CLUBS.push({ l, c, division: 1 }));
    secondDivisionOf(l).forEach((c) => ALL_CLUBS.push({ l, c, division: 2 }));
  });

  const POS_BY_ID = {};
  POSITIONS.forEach((p, i) => (POS_BY_ID[p.id] = i));

  function tableRank(l, c) {
    if (!l || !c) return 99;
    const sorted = l.clubs.slice().sort((a, b) => b.rep - a.rep);
    return sorted.findIndex((x) => x.id === c.id || x.name === c.name) + 1;
  }

  function interestBand(f) {
    if (f.skill >= 80) return T(FL_I18N.L("FUTBOL_ELITE_CLUBS_TOP_4_OF"));
    if (f.skill >= 60) return T(FL_I18N.L("FUTBOL_UPPER_MID_TABLE_CLUBS_5TH"));
    if (f.skill >= 50) return T(FL_I18N.L("FUTBOL_LOWER_TABLE_CLUBS_AND_SECOND"));
    return T(FL_I18N.L("FUTBOL_SECOND_DIVISIONS_AND_SMALLER_LEAGUES"));
  }

  function interestClubs(f, count) {
    const cur = f.club;
    const skill = f.skill;
    const pool = [];
    for (const x of ALL_CLUBS) {
      const rank = tableRank(x.l, x.c);
      const last = x.l.clubs.length;
      let hit = false;
      if (x.division === 1) {
        if (skill >= 80 && rank >= 1 && rank <= 4) hit = true;
        else if (skill >= 60 && skill < 80 && rank >= 5 && rank <= 8) hit = true;
        else if (skill >= 50 && skill < 60 && rank > last - 5) hit = true;
        else if (skill < 50 && BIG_LEAGUES.has(x.l.id) && rank > last - 3) hit = true;
      } else if (skill < 65 && BIG_LEAGUES.has(x.l.id)) {
        hit = true;
      }
      if (!hit) continue;
      if (cur && x.c.name === cur.name && x.l.id === cur.lId) continue;
      pool.push(x);
    }
    if (!pool.length) {
      for (const x of ALL_CLUBS) {
        if (cur && x.c.name === cur.name && x.l.id === cur.lId) continue;
        pool.push(x);
      }
    }
    pool.sort((a, b) => {
      const da = Math.abs(a.c.rep - (skill + 8)) + rnd() * 5;
      const db = Math.abs(b.c.rep - (skill + 8)) + rnd() * 5;
      return da - db;
    });
    const out = [];
    for (const x of pool) {
      const c = clubRef(x.l, x.c, x.division);
      if (out.some((o) => clubKey(o) === clubKey(c))) continue;
      out.push(c);
      if (out.length >= count) break;
    }
    return out;
  }

  function leagueById(id) {
    return LEAGUES.find((l) => l.id === id) || null;
  }

  function leagueForCountry(country) {
    const c = String(country || "").toLowerCase().trim();
    const direct = LEAGUES.filter((l) => String(l.country || "").toLowerCase() === c);
    if (direct.length) return pick(direct);
    const partial = LEAGUES.filter(
      (l) =>
        String(l.country || "").toLowerCase().includes(c) ||
        c.includes(String(l.country || "").toLowerCase()),
    );
    if (partial.length) return pick(partial);
    return pick(LEAGUES.slice().sort((a, b) => b.rep - a.rep).slice(0, 8));
  }

// ------------------------------------------------------------------ countries selector (Europe + America)
  const CONTINENTS = {
    europe: [
      FL_I18N.L("MENUS_AND_ENGLAND"), FL_I18N.L("FUTBOL_DATA_SPAIN"), FL_I18N.L("WW_GERMANY"), FL_I18N.L("WW_ITALY"), FL_I18N.L("WW_FRANCE"), FL_I18N.L("FUTBOL_DATA_PORTUGAL"), FL_I18N.L("FUTBOL_DATA_NETHERLANDS"),
      FL_I18N.L("WW_BELGIUM"), FL_I18N.L("FUTBOL_DATA_SCOTLAND"), FL_I18N.L("FUTBOL_DATA_NETHERLANDS"), FL_I18N.L("MY_JOB_RUSSIA"), FL_I18N.L("MY_JOB_UKRAINE"), FL_I18N.L("FUTBOL_DATA_TURKEY"), FL_I18N.L("WW_GREECE"),
      FL_I18N.L("FUTBOL_AUSTRIA"), FL_I18N.L("FUTBOL_SWITZERLAND"), FL_I18N.L("FUTBOL_SWEDEN"), FL_I18N.L("FUTBOL_NORWAY"), FL_I18N.L("FUTBOL_DENMARK"), FL_I18N.L("FUTBOL_CZECH_REPUBLIC"),
      FL_I18N.L("WW_POLAND"), FL_I18N.L("BANKING_AND_ROMANIA"), FL_I18N.L("FUTBOL_CROATIA"), FL_I18N.L("FUTBOL_SERBIA"), FL_I18N.L("FUTBOL_FINLAND"), FL_I18N.L("WW_GREECE"), FL_I18N.L("FUTBOL_HUNGARY"),
      FL_I18N.L("MY_JOB_UKRAINE"), FL_I18N.L("FUTBOL_DATA_PORTUGAL"), FL_I18N.L("WW_BELGIUM"), FL_I18N.L("FUTBOL_AUSTRIA"), FL_I18N.L("FUTBOL_DATA_TURKEY"), FL_I18N.L("FUTBOL_CROATIA"), FL_I18N.L("FUTBOL_DENMARK"),
    ],
    america: [
      FL_I18N.L("MY_JOB_UNITED_STATES"), FL_I18N.L("FUTBOL_DATA_MEXICO"), FL_I18N.L("FUTBOL_CANADA"), FL_I18N.L("FUTBOL_DATA_ARGENTINA"), FL_I18N.L("RELATIONSHIPS_AND_BRAZIL"), FL_I18N.L("MY_JOB_COLOMBIA"),
      FL_I18N.L("FUTBOL_DATA_CHILE"), FL_I18N.L("RELATIONSHIPS_AND_PERU"), FL_I18N.L("FUTBOL_DATA_ECUADOR"), FL_I18N.L("FUTBOL_VENEZUELA"), FL_I18N.L("FUTBOL_DATA_URUGUAY"), FL_I18N.L("FUTBOL_DATA_PARAGUAY"), FL_I18N.L("FUTBOL_BOLIVIA"),
      FL_I18N.L("FUTBOL_COSTA_RICA"), FL_I18N.L("FUTBOL_JAMAICA"), FL_I18N.L("FUTBOL_HONDURAS"), FL_I18N.L("WARS_PANAMA"), FL_I18N.L("FUTBOL_EL_SALVADOR"), FL_I18N.L("FUTBOL_GUATEMALA"),
    ],
  };

  function getContinentalLeagues(continent) {
    const countries = CONTINENTS[continent] || [];
    const leagues = [];
    LEAGUES.forEach((l) => {
      const country = l.country || "";
      if (countries.some((c) => String(c).toLowerCase() === String(country).toLowerCase())) {
        leagues.push(l);
      }
    });
    return leagues;
  }

  function showCountriesCard(continent) {
    const leagues = getContinentalLeagues(continent);
    const countryNames = CONTINENTS[continent];
    const countryFilter = countryNames
      .map((c) => String(c).toLowerCase())
      .filter((c) => leagues.some((l) => String(l.country || "").toLowerCase() === c));

    card({
      iconSrc: ICON,
      title: continent === "europe" ? T(FL_I18N.L("FUTBOL_EUROPEAN_LEAGUES")) : T(FL_I18N.L("FUTBOL_AMERICAN_LEAGUES")),
      lead: `${
        continent === "europe"
          ? T(FL_I18N.L("FUTBOL_SELECT_A_EUROPEAN_COUNTRY_TO"))
          : T(FL_I18N.L("FUTBOL_SELECT_AN_AMERICAN_COUNTRY_TO"))
      }<br><br>${T(FL_I18N.L("FUTBOL_COUNTRIES_AVAILABLE"))} ${countryFilter.join(", ")}`,
      rows: leagues.map((l) => [
        T(l.country),
        `${l.clubs ? l.clubs.length : 0} ${T("clubs")}`,
      ]),
      buttons: [
        [
          T(FL_I18N.L("SOCIAL_ACCOUNTS_SELECT")),
          () => {
            // This will be handled by the country click
          },
        ],
      ],
      ok: () => {},
    });
  }

  function showLeagueCard(countryName) {
    const leagues = leagueForCountry(countryName);
    card({
      iconSrc: ICON,
      title: `${T(countryName)} ${T(FL_I18N.L("CUSTOM_CONTENT_LEAGUES"))}`,
      lead: `${T("Select a league from ${countryName}")}<br><br>${leagues
        .map((l) => `- ${l.name} (${l.clubs ? l.clubs.length : 0} clubs)`)
        .join("<br>")}`,
      rows: leagues.map((l) => [
        T(l.name),
        `${l.id}`,
      ]),
      buttons: [
        [
          T(FL_I18N.L("FUTBOL_SELECT_LEAGUE")),
          () => {
            // League selected - will be handled
          },
        ],
      ],
      ok: () => {},
    });
  }

  // Export for use by other modules
  window.FL_FUTBOL_COUNTRIES = {
    showCountriesCard,
    showLeagueCard,
    CONTINENTS,
    getContinentalLeagues,
    leagueForCountry,
  };

  function clubRef(l, c, division) {
    const div = division || 1;
    return {
      id: String((c && c.id) || ""),
      name: String((c && c.name) || FL_I18N.L("FUTBOL_UNKNOWN_FC")),
      logo: (c && c.logo) || (div === 2 ? l.tier2Logo : l.logo) || ICON,
      rep: clampN((c && c.rep) || 60, 25, 99),
      division: div,
      lId: l.id,
      lName: div === 2 ? l.tier2Name || `${l.name} 2` : l.name,
      lLogo: l.logo || "",
      country: l.country || "",
      flag: l.flag || "",
      cup: l.cup,
      cupLogo: l.cupLogo || l.logo || "",
      continental: l.continental,
      conf: l.conf,
    };
  }

  function clubKey(c) {
    return `${(c && c.lId) || ""}|${(c && c.id) || (c && c.name) || ""}|${(c && c.division) || 1}`;
  }

  function clubLabel(c) {
    if (!c) return T(FL_I18N.L("BASKETBALL_FREE_AGENT"));
    return c.division === 2 ? `${c.name} (${T(FL_I18N.L("FUTBOL_2ND_DIVISION"))})` : c.name;
  }

  function youthClubFor(l) {
    const pool = l.clubs.filter((c) => c.rep <= Math.max(64, l.rep - 12));
    const chosen = pick(pool.length ? pool : l.clubs);
    return clubRef(l, chosen, 1);
  }

  function randomClubs(count, opts = {}) {
    const out = [];
    const used = new Set(opts.exclude || []);
    const min = opts.min == null ? 30 : opts.min;
    const max = opts.max == null ? 99 : opts.max;
    const div = opts.division || 0;
    const pool = ALL_CLUBS.filter(
      (x) => x.c.rep >= min && x.c.rep <= max && (!div || x.division === div) && !used.has(clubKey(clubRef(x.l, x.c, x.division))),
    );
    const shuffled = pickN(pool, Math.max(count * 4, count));
    for (const x of shuffled) {
      if (out.length >= count) break;
      const c = clubRef(x.l, x.c, x.division);
      const k = clubKey(c);
      if (used.has(k)) continue;
      used.add(k);
      out.push(c);
    }
    return out;
  }

  function findLeagueOfClub(c) {
    return leagueById(c && c.lId) || leagueForCountry(c && c.country);
  }

  // ------------------------------------------------------------------ state
  function F() {
    if (!state.futbol || typeof state.futbol !== "object") state.futbol = {};
    const f = state.futbol;
    if (f.v !== 1) f.v = 1;
    if (typeof f.active !== "boolean") f.active = false;
    if (typeof f.pro !== "boolean") f.pro = false;
    if (typeof f.youth !== "boolean") f.youth = true;
    if (!f.club || typeof f.club !== "object") f.club = null;
    if (!Number.isInteger(f.pos) || !POSITIONS[f.pos]) f.pos = 0;
    f.skill = clampN(f.skill == null ? 52 : f.skill, 1, 99);
    if (!f.attrs || typeof f.attrs !== "object") f.attrs = {};
    ATTRS.forEach((a) => {
      f.attrs[a.id] = clampN(f.attrs[a.id] == null ? f.skill + ri(-7, 7) : f.attrs[a.id], 1, 99);
    });
    f.fit = clampN(f.fit == null ? 70 : f.fit, 1, 99);
    f.fatigue = clampN(f.fatigue == null ? 20 : f.fatigue, 0, 100);
    if (!INTENSITY[f.plan]) f.plan = "normal";
    f.fame = clampN(f.fame == null ? 0 : f.fame, 0, 100);
    f.form = clampN(f.form == null ? 50 : f.form, 0, 100);
    f.coachRel = clampN(f.coachRel == null ? 55 : f.coachRel, 0, 100);
    f.clubRel = clampN(f.clubRel == null ? 55 : f.clubRel, 0, 100);
    f.hype = clampN(f.hype == null ? 0 : f.hype, 0, 100);
    f.wage = Math.max(0, Number(f.wage) || 0);
    f.potential = clampN(f.potential == null ? ri(72, 96) : f.potential, 55, 99);
    f.gifted = !!f.gifted;
    f.scouted = !!f.scouted;
    f.seasonAge = Number.isFinite(f.seasonAge) ? f.seasonAge : -1;
    f.trainYear = Number.isFinite(f.trainYear) ? f.trainYear : -1;
    f.seasonNo = Math.max(0, Number(f.seasonNo) || 0);
    f.pending = !!f.pending;
    f.flowDone = !!f.flowDone;
    f.mods = f.mods && typeof f.mods === "object" ? f.mods : { atk: 0, def: 0, luck: 0 };
    f.contract = f.contract && typeof f.contract === "object" ? f.contract : { wage: 0, years: 0, release: 0 };
    f.nat = f.nat && typeof f.nat === "object" ? f.nat : { called: false, caps: 0, goals: 0, debut: 0, hist: [] };
    if (!Array.isArray(f.nat.hist)) f.nat.hist = [];
    f.trophies = Array.isArray(f.trophies) ? f.trophies : [];
    f.history = Array.isArray(f.history) ? f.history : [];
    f.recent = Array.isArray(f.recent) ? f.recent : [];
    f.highlights = Array.isArray(f.highlights) ? f.highlights : [];
    f.lastSeason = f.lastSeason && typeof f.lastSeason === "object" ? f.lastSeason : null;
    f.injury = f.injury && typeof f.injury === "object" ? f.injury : null;
    f.ban = Math.max(0, Number(f.ban) || 0);
    f.career = f.career && typeof f.career === "object" ? f.career : { apps: 0, goals: 0, assists: 0, seasons: 0 };
    f.captain = !!f.captain;
    f.obj = f.obj && typeof f.obj === "object" ? f.obj : null;
    f.memLog = Array.isArray(f.memLog) ? f.memLog : [];
    f.trainLeft = Number.isFinite(f.trainLeft) ? f.trainLeft : 0;
    f.tab = ["today", "career", "club"].includes(f.tab) ? f.tab : "today";
    f.retired = !!f.retired;
    return f;
  }

  function posOf(f) {
    return POSITIONS[f.pos] || POSITIONS[0];
  }

  function posName(f) {
    return posOf(f).n;
  }

  function clubPower(f) {
    const m = f.mods || {};
    const inj = f.injury ? 8 : 0;
    return clampN(
      (f.club ? f.club.rep : 55) +
        (f.skill - 55) * 0.38 +
        (f.fit - 60) * 0.12 +
        (f.form - 50) * 0.1 +
        (m.atk || 0) * 0.6 +
        (m.def || 0) * 0.6 -
        inj,
      25,
      120,
    );
  }

  function wageFor(club, skill, fame) {
    const rep = clampN(club && club.rep, 30, 99);
    const base = 90000 * Math.pow(1.085, rep - 60);
    const skillF = 0.45 + clampN(skill, 40, 99) / 55;
    const fameF = 1 + clampN(fame, 0, 100) / 70;
    // [mod] superstar premium: the elite earn far more than the flat curve gave them
    const star = 1 + (Math.max(0, skill - 85) / 10) * (rep >= 85 ? 1 : 0.35) + (fame > 70 ? (fame - 70) / 100 : 0) * (rep >= 85 ? 1 : 0);
    const infl = typeof window.inflFx === "function" ? window.inflFx() : 1; // same 3%/yr as job salaries
    return Math.max(45000, Math.round((base * skillF * fameF * star * infl) / 10000) * 10000);
  }

  function syncJob(f) {
    if (!f.active || !f.club) return;
    const title = f.youth ? T(FL_I18N.L("FUTBOL_YOUTH_PLAYER")) : f.pro ? T(FL_I18N.L("FUTBOL_PROFESSIONAL_FOOTBALLER")) : T(FL_I18N.L("CAREER_DOCK_FOOTBALLER"));
    state.job = {
      t: title,
      c: T(FL_I18N.L("RELATIONSHIPS_AND_FOOTBALL")),
      emp: f.club.name,
      pay: f.wage || 0,
      icon: f.club.logo || ICON,
      football: true,
      perf: clampN(35 + f.skill * 0.45 + f.form * 0.2, 10, 99),
      yrs: Math.max(0, Number(f.contract && f.contract.years) || 0),
    };
    renderAll();
  }

  function clearFootballJob() {
    if (state.job && state.job.football) state.job = null;
    renderAll();
  }

  // ------------------------------------------------------------------ effects
  function effectRows(obj) {
    const rows = [];
    const add = (label, v, suffix = "") => {
      if (!v) return;
      rows.push([label, `${v > 0 ? "+" : ""}${v}${suffix}`]);
    };
    add(T(FL_I18N.L("SPIRITS_AND_SKILL")), obj.skill, "%");
    add(T(FL_I18N.L("RELATIONSHIPS_AND_FITNESS")), obj.fit, "%");
    add(T(FL_I18N.L("SETUP_AND_FAME")), obj.fame, "%");
    add(T(FL_I18N.L("FUTBOL_FORM")), obj.form, "%");
    add(T(FL_I18N.L("LIFE_EVENTS_HAPPINESS")), obj.hap);
    add(T(FL_I18N.L("FUTBOL_COACH_RELATIONSHIP")), obj.coach);
    add(T(FL_I18N.L("FUTBOL_CLUB_RELATIONSHIP")), obj.club);
    add(T(FL_I18N.L("FIGHTER_HYPE")), obj.hype);
    if (obj.money) rows.push([T(FL_I18N.L("RELATIONSHIPS_AND_MONEY_2")), `${obj.money > 0 ? "+" : ""}${money(obj.money)}`]);
    if (obj.injury) rows.push([T(FL_I18N.L("BASKETBALL_INJURY")), `${obj.injury} ${T("weeks")}`]);
    if (obj.ban) rows.push([T(FL_I18N.L("FUTBOL_BAN")), `${obj.ban} ${T("matches")}`]);
    return rows;
  }

  function applyEffects(f, obj, rows) {
    if (!obj) return rows || [];
    const out = rows || [];
    if (obj.attrs) {
      const before = attrAvg(f);
      for (const [k, v] of Object.entries(obj.attrs)) {
        if (f.attrs && f.attrs[k] != null) {
          f.attrs[k] = clampN(f.attrs[k] + v, 1, 99);
          out.push([ATTRS.find((a) => a.id === k)?.n || k, `${v > 0 ? "+" : ""}${v}`]);
        }
      }
      // [fix] move skill by the change in the attribute average. Overwriting it with the average made the
      // overall jump (e.g. 70% -> 54%) after any training, since skill also moves on its own (matches, age).
      f.skill = clampN(Math.round(f.skill + (attrAvg(f) - before)), 1, 99);
    }
    if (obj.skill) f.skill = clampN(f.skill + obj.skill, 1, 99);
    if (obj.fit) f.fit = clampN(f.fit + obj.fit, 1, 99);
    if (obj.fame) f.fame = clampN(f.fame + obj.fame, 0, 100);
    if (obj.form) f.form = clampN(f.form + obj.form, 0, 100);
    if (obj.coach) f.coachRel = clampN(f.coachRel + obj.coach, 0, 100);
    if (obj.club) f.clubRel = clampN(f.clubRel + obj.club, 0, 100);
    if (obj.hype) f.hype = clampN(f.hype + obj.hype, 0, 100);
    if (obj.wagePct && f.wage) {
      const next = Math.max(45000, Math.round((f.wage * (1 + obj.wagePct / 100)) / 1000) * 1000);
      f.wage = next;
      if (f.contract) f.contract.wage = next;
    }
    if (obj.money) {
      state.money = Math.max(0, (Number(state.money) || 0) + obj.money);
      if (obj.money > 0) playSnd("chaChing");
    }
    if (obj.hap && state.stats) {
      state.stats.Happiness = clampN((Number(state.stats.Happiness) || 60) + obj.hap, 0, 100);
    }
    if (obj.injury) f.injury = { weeks: Math.max(1, Math.round(obj.injury)), year: year() };
    if (obj.ban) f.ban = Math.max(0, f.ban) + Math.max(1, Math.round(obj.ban));
    out.push(...effectRows(obj));
    renderAll();
    return out;
  }

  // ------------------------------------------------------------------ cards
  function card(o) {
    if (typeof jCard !== "function") return;
    jCard({ tag: CAREER, ...o });
  }

  function statusCard(f, next, extraRows) {
    const rows = [
      [T(FL_I18N.L("GAME_HTML_AGE")), String(state.age)],
      [T(FL_I18N.L("KID_EVENTS_CLUB")), f.club ? `${clubLabel(f.club)} · ${f.youth ? T(FL_I18N.L("FUTBOL_YOUTH")) : T(FL_I18N.L("FUTBOL_FIRST_TEAM"))}` : T(FL_I18N.L("FUTBOL_NO_CLUB"))],
      [T(FL_I18N.L("BASKETBALL_POSITION")), posName(f)],
      [T(FL_I18N.L("SPIRITS_AND_SKILL")), `${Math.round(f.skill)}%`],
      [T(FL_I18N.L("RELATIONSHIPS_AND_FITNESS")), `${Math.round(f.fit)}%`],
      [T(FL_I18N.L("SETUP_AND_FAME")), `${Math.round(f.fame)}%`],
      [T(FL_I18N.L("RELATIONSHIPS_AND_MONEY_2")), money(state.money)],
      [T(FL_I18N.L("FUTBOL_TROPHIES")), String(f.trophies.length)],
    ];
    if (f.injury) rows.push([T(FL_I18N.L("BASKETBALL_INJURY")), `${f.injury.weeks} ${T(FL_I18N.L("FUTBOL_WEEKS_LEFT"))}`]);
    if (f.ban) rows.push([T(FL_I18N.L("DRIFT_SUSPENSION")), `${f.ban} ${T("matches")}`]);
    if (f.contract && f.contract.years) rows.push([T(FL_I18N.L("MAFIA_CONTRACT")), `${f.contract.years} ${f.contract.years === 1 ? T("year") : T("years")} · ${money(f.wage)}/${T("yr")}`]);
    if (extraRows && extraRows.length) rows.push(...extraRows);
    card({
      iconSrc: (f.club && f.club.logo) || ICON,
      title: `${year()} · ${f.club ? f.club.name : T(FL_I18N.L("FUTBOL_FOOTBALL_CAREER"))}`,
      lead: f.youth
        ? T(FL_I18N.L("FUTBOL_ANOTHER_YEAR_IN_THE_YOUTH"))
        : T(FL_I18N.L("FUTBOL_A_NEW_SEASON_STARTS_THE")),
      rows,
      bars: [
        [T(FL_I18N.L("SPIRITS_AND_SKILL")), f.skill],
        [T(FL_I18N.L("RELATIONSHIPS_AND_FITNESS")), f.fit],
        ...ATTRS.map((a) => [a.n, Math.round(f.attrs[a.id])]),
      ],
      ok: next,
    });
  }
  // ------------------------------------------------------------------ moments
  // Every choice is a real football decision. The success chance comes from
  // your skill, fitness, form and position, so a 55-rated kid cannot chip the
  // keeper like a 90-rated star.
  const MOMENTS = {
    youth: [
      {
        title: T(FL_I18N.L("FUTBOL_THE_TRIAL_MATCH")),
        text: () =>
          FL_I18N.L("FUTBOL_THE_ACADEMY_COACH_PUTS_YOU"),
        choices: [
          {
            t: T(FL_I18N.L("FUTBOL_DEMAND_THE_BALL")),
            p: (f) => 0.35 + f.skill / 190 + f.form / 400,
            good: { skill: 2, coach: 6, fame: 2, form: 5, mods: { atk: 2 } },
            bad: { coach: -4, form: -4, hap: -2 },
            gm: FL_I18N.L("FUTBOL_YOU_DEMAND_IT_BEAT_YOUR"),
            bm: FL_I18N.L("FUTBOL_YOU_DEMAND_IT_LOSE_IT"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_EVENTS_KEEP_IT_SIMPLE")),
            p: (f) => 0.55 + f.skill / 300,
            good: { coach: 4, club: 4, fit: 2, mods: { def: 1 } },
            bad: { coach: -1, hype: -1 },
            gm: FL_I18N.L("FUTBOL_YOU_KEEP_POSSESSION_WIN_A"),
            bm: FL_I18N.L("FUTBOL_YOU_PLAY_SAFE_AND_INVISIBLE"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_TRY_THE_SPECTACULAR")),
            p: (f) => 0.15 + f.skill / 210,
            good: { skill: 3, fame: 5, hype: 8, coach: 2, mods: { atk: 3 } },
            bad: { coach: -6, fame: -1, hap: -2 },
            gm: FL_I18N.L("FUTBOL_YOU_TRY_A_RABONA_CROSS"),
            bm: FL_I18N.L("FUTBOL_THE_RABONA_DOES_NOT_COME"),
          },
        ],
      },
      {
        title: T(FL_I18N.L("FUTBOL_THE_CAPTAIN_S_TEST")),
        text: () =>
          FL_I18N.L("FUTBOL_THE_YOUTH_CAPTAIN_IS_INJURED"),
        choices: [
          {
            t: T(FL_I18N.L("FUTBOL_GIVE_A_TEAM_TALK")),
            p: (f) => 0.4 + f.coachRel / 250,
            good: { coach: 6, club: 5, hap: 4, form: 4, mods: { def: 1 } },
            bad: { coach: -3, club: -3, hap: -3 },
            gm: FL_I18N.L("FUTBOL_YOU_SPEAK_FOR_THIRTY_SECONDS"),
            bm: FL_I18N.L("FUTBOL_YOUR_SPEECH_IS_NOT_YOUR"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_LEAD_BY_EXAMPLE")),
            p: (f) => 0.45 + f.fit / 260,
            good: { coach: 5, club: 6, fit: 3, form: 3 },
            bad: { fit: -3, coach: -2 },
            gm: FL_I18N.L("FUTBOL_YOU_TACKLE_EVERYTHING_AND_WIN"),
            bm: FL_I18N.L("FUTBOL_YOU_RUN_YOURSELF_INTO_THE"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_REFUSE_THE_ARMBAND")),
            p: () => 0.95,
            good: { coach: -2, hap: 3, club: 2 },
            bad: { coach: -4 },
            gm: FL_I18N.L("FUTBOL_YOU_SAY_YOU_ARE_NOT"),
            bm: FL_I18N.L("FUTBOL_YOU_REFUSE_THE_COACH_DECIDES"),
          },
        ],
      },
      {
        title: T(FL_I18N.L("FUTBOL_THE_GROWTH_SPURT")),
        text: () =>
          FL_I18N.L("FUTBOL_YOU_GROW_FIVE_CENTIMETRES_IN"),
        choices: [
          {
            t: T(FL_I18N.L("FUTBOL_WORK_WITH_THE_FITNESS_COACH")),
            p: () => 0.8,
            good: { fit: 5, skill: 2, coach: 3, hap: 2 },
            bad: { fit: -2, skill: -1 },
            gm: FL_I18N.L("FUTBOL_YOU_SPEND_SIX_WEEKS_ON"),
            bm: FL_I18N.L("FUTBOL_THE_EXERCISES_DO_NOT_HELP"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_PLAY_THROUGH_IT")),
            p: (f) => 0.45 + f.fit / 260,
            good: { fit: 3, skill: 1, coach: 4, form: 2 },
            bad: { injury: 5, fit: -6, hap: -3 },
            gm: FL_I18N.L("FUTBOL_YOU_ADAPT_QUICKLY_BY_THE"),
            bm: FL_I18N.L("FUTBOL_YOU_PULL_A_HAMSTRING_CHASING"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_CHANGE_POSITION")),
            p: () => 0.7,
            good: { skill: 2, coach: 3, hap: 3 },
            bad: { skill: -1, coach: -2 },
            gm: FL_I18N.L("FUTBOL_THE_COACH_TRIES_YOU_DEEPER"),
            bm: FL_I18N.L("FUTBOL_THE_NEW_POSITION_DOES_NOT"),
          },
        ],
      },
    ],
    league: [
      {
        title: T(FL_I18N.L("FUTBOL_89TH_MINUTE_1_1")),
        text: (f) =>
          FL_I18N.L("FUTBOL_THE_BALL_DROPS_TO_YOU", { NAME: f.club.name }),
        choices: [
          {
            t: T(FL_I18N.L("FUTBOL_SHOOT_FIRST_TIME")),
            p: (f) => 0.18 + f.skill / 150 + posOf(f).goal * 0.12,
            good: { fame: 5, coach: 7, club: 5, form: 6, mods: { atk: 2 } },
            bad: { coach: -3, hap: -4, form: -3 },
            gm: FL_I18N.L("FUTBOL_YOU_HIT_IT_ACROSS_THE"),
            bm: FL_I18N.L("FUTBOL_YOU_SNATCH_AT_IT_AND"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_SQUARE_IT")),
            p: (f) => 0.4 + f.skill / 260 + posOf(f).assist * 0.1,
            good: { coach: 5, club: 4, fame: 3, form: 4, mods: { atk: 1 } },
            bad: { coach: -2, hap: -3 },
            gm: FL_I18N.L("FUTBOL_YOU_SLIDE_IT_ACROSS_AND"),
            bm: FL_I18N.L("FUTBOL_THE_PASS_IS_BEHIND_EVERYONE"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_HOLD_IT_UP")),
            p: (f) => 0.5 + f.fit / 280,
            good: { coach: 3, fit: 2, form: 2, mods: { def: 1 } },
            bad: { coach: -4, hap: -2 },
            gm: FL_I18N.L("FUTBOL_YOU_HOLD_IT_DRAW_THE"),
            bm: FL_I18N.L("FUTBOL_YOU_HOLD_IT_TOO_LONG"),
          },
        ],
      },
      {
        title: T(FL_I18N.L("FUTBOL_DERBY_DAY")),
        text: () =>
          FL_I18N.L("FUTBOL_IT_IS_THE_DERBY_THE"),
        choices: [
          {
            t: T(FL_I18N.L("CRIME_AND_RETALIATE")),
            p: (f) => 0.25 + f.fame / 300,
            good: { fame: 5, hap: 5, club: 2, mods: { atk: 1 } },
            bad: { coach: -8, club: -5, ban: 2, hap: -2 },
            gm: FL_I18N.L("FUTBOL_YOU_SHOVE_HIM_HE_SWINGS"),
            bm: FL_I18N.L("FUTBOL_YOU_SWING_AND_CONNECT_BOTH"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_IGNORE_HIM_AND_PLAY")),
            p: (f) => 0.5 + f.skill / 260,
            good: { coach: 6, club: 5, form: 5, mods: { atk: 1 } },
            bad: { fit: -2, form: -2 },
            gm: FL_I18N.L("FUTBOL_YOU_SAY_NOTHING_AND_SCORE"),
            bm: FL_I18N.L("FUTBOL_YOU_IGNORE_HIM_BUT_THE"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_ASK_THE_REFEREE_TO_WATCH")),
            p: () => 0.7,
            good: { club: 3, coach: 2, hap: 2 },
            bad: { club: -3, hap: -2 },
            gm: FL_I18N.L("FUTBOL_THE_REFEREE_WARNS_HIM_HE"),
            bm: FL_I18N.L("FUTBOL_THE_REFEREE_TELLS_YOU_TO"),
          },
        ],
      },
      {
        title: T(FL_I18N.L("FUTBOL_THE_OPEN_GOAL")),
        text: () =>
          FL_I18N.L("FUTBOL_THE_KEEPER_IS_STRANDED_THE"),
        choices: [
          {
            t: T(FL_I18N.L("FUTBOL_SHOOT_FROM_DISTANCE")),
            p: (f) => 0.32 + f.skill / 190,
            good: { fame: 6, skill: 2, form: 5, mods: { atk: 2 } },
            bad: { coach: -5, hap: -4, club: -2 },
            gm: FL_I18N.L("FUTBOL_YOU_SHOOT_FROM_THIRTY_YARDS"),
            bm: FL_I18N.L("FUTBOL_YOU_SHOOT_IT_HITS_THE"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_SQUARE_IT")),
            p: (f) => 0.62 + posOf(f).assist * 0.1,
            good: { coach: 5, club: 6, fame: 2, mods: { atk: 1 } },
            bad: { coach: -3, club: -2 },
            gm: FL_I18N.L("FUTBOL_YOU_SQUARE_IT_AND_YOUR"),
            bm: FL_I18N.L("FUTBOL_THE_PASS_IS_TOO_HEAVY"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_TAKE_IT_AROUND_THE_KEEPER")),
            p: (f) => 0.2 + f.skill / 170 + posOf(f).goal * 0.08,
            good: { fame: 8, skill: 3, coach: 4, mods: { atk: 3 } },
            bad: { fame: -3, coach: -4, hap: -5 },
            gm: FL_I18N.L("FUTBOL_YOU_GO_AROUND_HIM_AND"),
            bm: FL_I18N.L("FUTBOL_THE_KEEPER_READS_IT_AND"),
          },
        ],
      },
      {
        title: T(FL_I18N.L("FUTBOL_HALF_TIME_2_0_DOWN")),
        text: () =>
          FL_I18N.L("FUTBOL_THE_MANAGER_IS_OUT_OF"),
        choices: [
          {
            t: T(FL_I18N.L("FUTBOL_GIVE_THE_TEAM_TALK")),
            p: (f) => 0.38 + f.coachRel / 240 + f.fame / 400,
            good: { coach: 6, club: 6, form: 5, hap: 3, mods: { atk: 1, def: 1 } },
            bad: { coach: -4, club: -3, hap: -2 },
            gm: FL_I18N.L("FUTBOL_YOU_TELL_THEM_TO_PLAY"),
            bm: FL_I18N.L("FUTBOL_YOUR_SPEECH_IS_MET_WITH"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_TAKE_RESPONSIBILITY_YOURSELF")),
            p: (f) => 0.4 + f.skill / 220,
            good: { skill: 2, fame: 3, form: 4, mods: { atk: 2 } },
            bad: { form: -4, coach: -2 },
            gm: FL_I18N.L("FUTBOL_YOU_DEMAND_THE_BALL_AND"),
            bm: FL_I18N.L("FUTBOL_YOU_TRY_TO_DO_IT"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_LET_THE_CAPTAIN_HANDLE_IT")),
            p: () => 0.6,
            good: { coach: 2, hap: 1, club: 1 },
            bad: { club: -2, coach: -2 },
            gm: FL_I18N.L("FUTBOL_THE_CAPTAIN_GIVES_THE_SPEECH"),
            bm: FL_I18N.L("FUTBOL_NOBODY_SAYS_ANYTHING_THE_TEAM"),
          },
        ],
      },
      {
        title: T(FL_I18N.L("FUTBOL_THE_RELEGATION_SIX_POINTER")),
        text: (f) =>
          FL_I18N.L("FUTBOL_IS_ONE_POINT_ABOVE_THE", { NAME: f.club.name }),
        choices: [
          {
            t: T(FL_I18N.L("FUTBOL_BATTLE_FOR_EVERYTHING")),
            p: (f) => 0.42 + f.fit / 250,
            good: { fit: 2, coach: 6, club: 6, form: 4, mods: { def: 2 } },
            bad: { fit: -6, injury: 3, coach: -2 },
            gm: FL_I18N.L("FUTBOL_YOU_WIN_EVERY_SECOND_BALL"),
            bm: FL_I18N.L("FUTBOL_YOU_PUT_YOUR_BODY_IN"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_PLAY_YOUR_FOOTBALL")),
            p: (f) => 0.35 + f.skill / 200,
            good: { skill: 2, coach: 4, fame: 3, mods: { atk: 1 } },
            bad: { coach: -6, club: -4, hap: -3 },
            gm: FL_I18N.L("FUTBOL_YOU_KEEP_THE_BALL_ON"),
            bm: FL_I18N.L("FUTBOL_YOU_TRY_TO_PLAY_OUT"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_TIME_WASTE_FROM_MINUTE_ONE")),
            p: () => 0.5,
            good: { club: 5, coach: 3, hap: 1 },
            bad: { fame: -2, coach: -3, ban: 1 },
            gm: FL_I18N.L("FUTBOL_YOU_TAKE_EVERY_THROW_SLOWLY"),
            bm: FL_I18N.L("FUTBOL_YOU_GET_BOOKED_FOR_TIME"),
          },
        ],
      },
    ],
    cup: [
      {
        title: T(FL_I18N.L("FUTBOL_THE_CUP_FINAL_PENALTY")),
        text: () =>
          FL_I18N.L("FUTBOL_IT_IS_1_1_IN"),
        choices: [
          {
            t: T(FL_I18N.L("MILEV_GREENBERETS_TAKE_IT")), pen: true,
            p: (f) => 0.5 + f.skill / 250 + f.form / 400,
            good: { fame: 12, skill: 3, hap: 8, coach: 8, mods: { atk: 2 } },
            bad: { fame: -8, hap: -10, form: -6 },
            gm: FL_I18N.L("FUTBOL_YOU_SEND_THE_KEEPER_THE"),
            bm: FL_I18N.L("FUTBOL_YOU_PUT_IT_WIDE_THE"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_GIVE_IT_TO_THE_STRIKER")),
            p: (f) => 0.72 + posOf(f).goal * 0.05,
            good: { club: 6, coach: 4, hap: 4, mods: { atk: 1 } },
            bad: { coach: -4, hap: -6 },
            gm: FL_I18N.L("FUTBOL_THE_STRIKER_BURIES_IT_YOU"),
            bm: FL_I18N.L("FUTBOL_THE_STRIKER_MISSES_EVERYONE_WONDERS"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_PANENKA")), pen: true, panenka: true,
            p: (f) => 0.12 + f.skill / 220 + f.fame / 250,
            good: { fame: 18, hap: 10, skill: 2, coach: 5 },
            bad: { fame: -12, hap: -12, coach: -8 },
            gm: FL_I18N.L("FUTBOL_YOU_CHIP_IT_DOWN_THE"),
            bm: FL_I18N.L("FUTBOL_THE_KEEPER_STAYS_UP_AND"),
          },
        ],
      },
      {
        title: T("Giant-killing"),
        text: () =>
          FL_I18N.L("FUTBOL_A_FOURTH_TIER_TEAM_IS"),
        choices: [
          {
            t: T(FL_I18N.L("FUTBOL_KEEP_KNOCKING")),
            p: (f) => 0.42 + f.skill / 260 + f.fit / 500,
            good: { skill: 1, coach: 4, form: 3, mods: { atk: 1 } },
            bad: { coach: -3, form: -2 },
            gm: FL_I18N.L("FUTBOL_YOU_KEEP_GOING_AND_FINALLY"),
            bm: FL_I18N.L("FUTBOL_YOU_KNOCK_AND_KNOCK_AND"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_TRY_TO_WIN_IT_ALONE")),
            p: (f) => 0.22 + f.skill / 180,
            good: { fame: 5, skill: 2, hype: 6, mods: { atk: 2 } },
            bad: { coach: -6, club: -4 },
            gm: FL_I18N.L("FUTBOL_YOU_BEAT_FOUR_PLAYERS_AND"),
            bm: FL_I18N.L("FUTBOL_NOTHING_FALLS_FOR_YOU_TODAY"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_WIN_A_PENALTY")),
            p: (f) => 0.3 + f.fame / 300,
            good: { coach: 3, club: 3, form: 2 },
            bad: { fame: -3, coach: -2 },
            gm: FL_I18N.L("FUTBOL_YOU_DRAW_THE_FOUL_WIN"),
            bm: FL_I18N.L("FUTBOL_THE_REFEREE_WAVES_PLAY_ON"),
          },
        ],
      },
      {
        title: T(FL_I18N.L("FUTBOL_SEMI_FINAL_NERVES")),
        text: () =>
          FL_I18N.L("FUTBOL_THE_SEMI_FINAL_IS_AT"),
        choices: [
          {
            t: T(FL_I18N.L("FUTBOL_PUT_YOUR_HAND_UP_FIRST")), pen: true,
            p: (f) => 0.55 + f.skill / 240 + f.fame / 400,
            good: { coach: 6, fame: 4, hap: 4, mods: { atk: 1 } },
            bad: { fame: -5, hap: -5, coach: -3 },
            gm: FL_I18N.L("FUTBOL_YOU_TAKE_THE_FIRST_PENALTY"),
            bm: FL_I18N.L("FUTBOL_YOU_TAKE_THE_FIRST_AND"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_TAKE_THE_FIFTH")), pen: true,
            p: (f) => 0.6 + f.skill / 260,
            good: { fame: 5, coach: 4, hap: 4 },
            bad: { fame: -4, hap: -4 },
            gm: FL_I18N.L("FUTBOL_IT_GOES_TO_FIVE_AND"),
            bm: FL_I18N.L("FUTBOL_IT_NEVER_REACHES_YOU_THE"),
          },
          {
            t: T(FL_I18N.L("MILEV_GENERAL_STAY_OUT_OF_IT")),
            p: () => 0.8,
            good: { hap: 2, fit: 1 },
            bad: { coach: -3, club: -2 },
            gm: FL_I18N.L("FUTBOL_THE_SHOOTOUT_IS_WON_WITHOUT"),
            bm: FL_I18N.L("FUTBOL_THE_TEAM_LOSES_AND_THE"),
          },
        ],
      },
    ],
    continental: [
      {
        title: T(FL_I18N.L("FUTBOL_EUROPEAN_NIGHT")),
        text: (f) =>
          FL_I18N.L("FUTBOL_THE_ANTHEM_PLAYS_THE_LIGHTS", { NAME: f.club.name }),
        choices: [
          {
            t: T(FL_I18N.L("FUTBOL_ATTACK_THEM_FROM_THE_START")),
            p: (f) => 0.28 + f.skill / 170 + posOf(f).goal * 0.08,
            good: { fame: 8, skill: 3, coach: 6, form: 5, mods: { atk: 2 } },
            bad: { coach: -5, club: -4, form: -4 },
            gm: FL_I18N.L("FUTBOL_YOU_PRESS_THEM_HIGH_SCORE"),
            bm: FL_I18N.L("FUTBOL_THEY_PICK_YOU_APART_ON"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_STAY_COMPACT_AND_COUNTER")),
            p: (f) => 0.42 + f.skill / 230 + f.fit / 400,
            good: { coach: 7, club: 6, fit: 2, mods: { def: 1 } },
            bad: { coach: -3, hap: -2 },
            gm: FL_I18N.L("FUTBOL_YOU_DEFEND_AS_A_UNIT"),
            bm: FL_I18N.L("FUTBOL_YOU_DEFEND_FOR_NINETY_MINUTES"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_TARGET_THEIR_WEAKEST_DEFENDER")),
            p: (f) => 0.36 + f.skill / 210,
            good: { skill: 2, coach: 5, fame: 4, mods: { atk: 1 } },
            bad: { coach: -4, fame: -2 },
            gm: FL_I18N.L("FUTBOL_YOU_RUN_AT_THE_ROOKIE"),
            bm: FL_I18N.L("FUTBOL_THEIR_FULL_BACK_READS_EVERYTHING"),
          },
        ],
      },
      {
        title: T(FL_I18N.L("FUTBOL_AWAY_GOALS_2_0_DOWN")),
        text: () =>
          FL_I18N.L("FUTBOL_THE_SECOND_LEG_IS_AWAY"),
        choices: [
          {
            t: T(FL_I18N.L("FUTBOL_SHOOT_ON_SIGHT")),
            p: (f) => 0.32 + f.skill / 190,
            good: { fame: 6, coach: 6, form: 4, mods: { atk: 2 } },
            bad: { coach: -4, hap: -4 },
            gm: FL_I18N.L("FUTBOL_YOU_SHOOT_FROM_EVERYWHERE_AND"),
            bm: FL_I18N.L("FUTBOL_YOUR_LONG_SHOTS_DO_NOT"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_FEED_THE_STRIKER")),
            p: (f) => 0.48 + posOf(f).assist * 0.12 + f.skill / 300,
            good: { coach: 5, club: 4, fame: 3, mods: { atk: 1 } },
            bad: { coach: -2, club: -2 },
            gm: FL_I18N.L("FUTBOL_YOU_SET_UP_TWO_AND"),
            bm: FL_I18N.L("FUTBOL_YOUR_FINAL_BALL_KEEPS_LETTING"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_WIN_THE_MIDFIELD_FIRST")),
            p: (f) => 0.5 + f.fit / 260,
            good: { coach: 3, fit: 2, mods: { def: 2 } },
            bad: { coach: -3, form: -2 },
            gm: FL_I18N.L("FUTBOL_YOU_WIN_THE_MIDDLE_AND"),
            bm: FL_I18N.L("FUTBOL_YOU_PLAY_SAFE_AND_NEED"),
          },
        ],
      },
      {
        title: T(FL_I18N.L("FUTBOL_THE_CONTINENTAL_FINAL")),
        text: () =>
          FL_I18N.L("FUTBOL_IT_IS_THE_FINAL_THE"),
        choices: [
          {
            t: T(FL_I18N.L("FUTBOL_TAKE_THE_FIFTH")), pen: true,
            p: (f) => 0.58 + f.skill / 260,
            good: { fame: 14, hap: 10, coach: 8, skill: 2 },
            bad: { fame: -8, hap: -10 },
            gm: FL_I18N.L("FUTBOL_YOU_TAKE_THE_FIFTH_AND"),
            bm: FL_I18N.L("FUTBOL_YOU_MISS_THE_FIFTH_THE"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_TAKE_THE_FIRST")),
            p: (f) => 0.6 + f.skill / 300,
            good: { coach: 5, fame: 6, hap: 5 },
            bad: { fame: -4, hap: -5 },
            gm: FL_I18N.L("FUTBOL_YOU_TAKE_THE_FIRST_AND_2"),
            bm: FL_I18N.L("FUTBOL_YOU_MISS_THE_FIRST_THE"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_LET_THE_CAPTAIN_DECIDE")),
            p: () => 0.7,
            good: { club: 3, coach: 2, hap: 3 },
            bad: { coach: -2, hap: -2 },
            gm: FL_I18N.L("FUTBOL_THE_CAPTAIN_PICKS_THE_TAKERS"),
            bm: FL_I18N.L("FUTBOL_THE_CAPTAIN_PICKS_BADLY_THE"),
          },
        ],
      },
    ],
    national: [
      {
        title: T(FL_I18N.L("FUTBOL_NATIONAL_DEBUT")),
        text: () =>
          FL_I18N.L("FUTBOL_YOU_ARE_ON_THE_BENCH"),
        choices: [
          {
            t: T(FL_I18N.L("FUTBOL_PLAY_SAFE")),
            p: (f) => 0.58 + f.fit / 300,
            good: { fame: 4, caps: 1, coach: 3, hap: 5 },
            bad: { fame: -1, caps: 1, hap: 2 },
            gm: FL_I18N.L("FUTBOL_YOU_KEEP_THE_BALL_WIN"),
            bm: FL_I18N.L("FUTBOL_YOU_DO_NOTHING_WRONG_AND"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_TAKE_THE_GAME_ON")),
            p: (f) => 0.3 + f.skill / 180 + f.fame / 400,
            good: { fame: 9, caps: 1, skill: 2, hap: 8, mods: { atk: 1 } },
            bad: { fame: -3, caps: 1, hap: -2, coach: -2 },
            gm: FL_I18N.L("FUTBOL_YOU_RUN_AT_THEM_WIN"),
            bm: FL_I18N.L("FUTBOL_YOU_TRY_TO_WIN_IT"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_SHOOT_FROM_DISTANCE")),
            p: (f) => 0.14 + f.skill / 190,
            good: { fame: 14, caps: 1, hap: 10, skill: 3 },
            bad: { caps: 1, fame: -2, hap: -3 },
            gm: FL_I18N.L("FUTBOL_YOU_SHOOT_FROM_THIRTY_FIVE"),
            bm: FL_I18N.L("FUTBOL_YOU_SHOOT_FROM_THIRTY_FIVE_2"),
          },
        ],
      },
      {
        title: T(FL_I18N.L("FUTBOL_THE_NATIONAL_MANAGER_S_PLAN")),
        text: () =>
          FL_I18N.L("FUTBOL_THE_NATIONAL_MANAGER_WANTS_YOU"),
        choices: [
          {
            t: T(FL_I18N.L("FUTBOL_DO_WHAT_YOUR_COUNTRY_ASKS")),
            p: (f) => 0.5 + f.skill / 260,
            good: { coach: 6, caps: 2, fame: 4, skill: 2 },
            bad: { coach: -2, caps: 1, hap: -2 },
            gm: FL_I18N.L("FUTBOL_YOU_ADAPT_AND_THE_NATIONAL"),
            bm: FL_I18N.L("FUTBOL_YOU_LOOK_LOST_IN_THE"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_CALL_YOUR_CLUB_MANAGER")),
            p: (f) => 0.55 + f.club / 300,
            good: { club: 6, coach: 4, hap: 3, caps: 1 },
            bad: { caps: 1, coach: -4, club: -3 },
            gm: FL_I18N.L("FUTBOL_YOUR_CLUB_MANAGER_BACKS_YOU"),
            bm: FL_I18N.L("FUTBOL_THE_TWO_MANAGERS_ARGUE_PUBLICLY"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_ASK_TO_PLAY_YOUR_REAL")),
            p: (f) => 0.35 + f.coachRel / 260,
            good: { coach: 4, fame: 3, caps: 2, skill: 1 },
            bad: { coach: -5, caps: 1, fame: -2 },
            gm: FL_I18N.L("FUTBOL_THE_NATIONAL_MANAGER_LISTENS_AND"),
            bm: FL_I18N.L("FUTBOL_HE_TELLS_YOU_THE_NATIONAL"),
          },
        ],
      },
      {
        title: T(FL_I18N.L("FUTBOL_WORLD_CUP_KNOCKOUT")),
        text: () =>
          FL_I18N.L("FUTBOL_IT_IS_THE_WORLD_CUP"),
        choices: [
          {
            t: T(FL_I18N.L("MILEV_RANGERS_KEEP_GOING")),
            p: (f) => 0.4 + f.fit / 260 + f.skill / 400,
            good: { fame: 10, caps: 1, hap: 7, mods: { atk: 1 } },
            bad: { fit: -8, injury: 4, caps: 1, hap: -4 },
            gm: FL_I18N.L("FUTBOL_YOU_FIND_A_SECOND_WIND"),
            bm: FL_I18N.L("FUTBOL_YOUR_LEGS_GIVE_OUT_YOU"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_MAKE_WAY_FOR_FRESH_LEGS")),
            p: () => 0.72,
            good: { club: 3, hap: 2, caps: 1 },
            bad: { coach: -3, hap: -3, caps: 1 },
            gm: FL_I18N.L("FUTBOL_THE_SUBSTITUTE_SCORES_THE_WINNER"),
            bm: FL_I18N.L("FUTBOL_THE_SUBSTITUTE_MISSES_THE_DECISIVE"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_TAKE_THE_LAST_PENALTY")), pen: true,
            p: (f) => 0.55 + f.skill / 240,
            good: { fame: 16, hap: 12, caps: 1, skill: 2 },
            bad: { fame: -12, hap: -14, caps: 1 },
            gm: FL_I18N.L("FUTBOL_YOU_TAKE_THE_LAST_PENALTY"),
            bm: FL_I18N.L("FUTBOL_YOU_TAKE_THE_LAST_PENALTY_2"),
          },
        ],
      },
      {
        title: T(FL_I18N.L("FUTBOL_THE_FLAG_INCIDENT")),
        text: () =>
          FL_I18N.L("FUTBOL_A_POLITICIAN_USES_YOUR_FACE"),
        choices: [
          {
            t: T(FL_I18N.L("WARD_ASK_THEM_TO_STOP")),
            p: () => 0.7,
            good: { hap: 4, fame: 3, club: 2 },
            bad: { hap: -3, fame: -2 },
            gm: FL_I18N.L("FUTBOL_YOU_RELEASE_A_CALM_STATEMENT"),
            bm: FL_I18N.L("FUTBOL_THE_CAMPAIGN_IGNORES_YOU_AND"),
          },
          {
            t: T(FL_I18N.L("LIFE1900_STAY_OUT_OF_POLITICS")),
            p: () => 0.85,
            good: { club: 3, hap: 3 },
            bad: { fame: -2, hap: -2 },
            gm: FL_I18N.L("FUTBOL_YOU_SAY_NOTHING_THE_STORY"),
            bm: FL_I18N.L("FUTBOL_YOUR_SILENCE_IS_READ_AS"),
          },
          {
            t: T(FL_I18N.L("FUTBOL_USE_IT_TO_CAMPAIGN_FOR")),
            p: (f) => 0.45 + f.fame / 250,
            good: { fame: 8, hap: 5, club: 2 },
            bad: { fame: -6, club: -5, hap: -4 },
            gm: FL_I18N.L("FUTBOL_YOU_TURN_IT_INTO_A"),
            bm: FL_I18N.L("FUTBOL_IT_BACKFIRES_YOU_ARE_ACCUSED"),
          },
        ],
      },
    ],
  };

  const momentUsed = (f, id) => {
    if (!Array.isArray(f.momentsUsed)) f.momentsUsed = [];
    return f.momentsUsed.includes(id);
  };

  function pickMoment(area, f) {
    const pool = (MOMENTS[area] || []).filter((m) => !momentUsed(f, m.title));
    const m = pool.length ? pick(pool) : pick(MOMENTS[area] || MOMENTS.league);
    if (!Array.isArray(f.momentsUsed)) f.momentsUsed = [];
    f.momentsUsed.push(m.title);
    return m;
  }

  function momentStep(area, f) {
    return (next) => {
      const m = pickMoment(area, f);
      if (!m) return next();
      card({
        iconSrc: (f.club && f.club.logo) || ICON,
        title: m.title,
        lead: `${typeof m.text === "function" ? m.text(f) : m.text}<br><br>${T(FL_I18N.L("FUTBOL_WHAT_DO_YOU_DO"))}`,
        rows: [
          [T(FL_I18N.L("KID_EVENTS_CLUB")), f.club ? f.club.name : "—"],
          [T(FL_I18N.L("COWORKER_EVENTS_COMPETITION")), area === "youth" ? T(FL_I18N.L("FUTBOL_ACADEMY_MATCH")) : area === "national" ? T(FL_I18N.L("WEB_AND_INTERNATIONAL")) : area === "cup" ? T(FL_I18N.L("FUTBOL_CUP_TIE")) : area === "continental" ? f.club.continental : T(FL_I18N.L("FUTBOL_LEAGUE_MATCH"))],
        ],
        bars: [
          [T(FL_I18N.L("SPIRITS_AND_SKILL")), f.skill],
          [T(FL_I18N.L("RELATIONSHIPS_AND_FITNESS")), f.fit],
        ],
        choices: m.choices.map((ch) => [
          ch.t,
          () => {
            const p = clampN(ch.p(f) + 0.14 + (f.mods && f.mods.luck ? f.mods.luck * 0.01 : 0), 0.3, 0.95); // [mod] +14%, never below 30%
            const resolve = (good) => {
            if (window.FL_SND) FL_SND.result(good);
            const eff = good ? ch.good : ch.bad;
            const rows = applyEffects(f, eff);
            const msg = good ? ch.gm : ch.bm;
            if (eff.mods) {
              if (!f.mods) f.mods = { atk: 0, def: 0, luck: 0 };
              f.mods.atk += eff.mods.atk || 0;
              f.mods.def += eff.mods.def || 0;
              f.mods.luck += eff.mods.luck || 0;
              rows.push([T(FL_I18N.L("FUTBOL_SEASON_MOMENTUM")), `${(eff.mods.atk || 0) + (eff.mods.def || 0) > 0 ? "+" : ""}${(eff.mods.atk || 0) + (eff.mods.def || 0)}`]);
            }
            f.highlights.push(msg);
            sayIt(msg ? firstPerson(msg) : good ? `${m.title}: ${T(FL_I18N.L("FUTBOL_IT_WORKED"))}` : `${m.title}: ${T(FL_I18N.L("FUTBOL_IT_DID_NOT_WORK"))}`);
            card({
              iconSrc: good ? E("1f525") : E("1f4c9"),
              title: good ? T(FL_I18N.L("FUTBOL_IT_COMES_OFF")) : T(FL_I18N.L("LIFE_AND_NOT_THIS_TIME")),
              lead: msg,
              rows,
              ok: next,
            });
            };
            // [mod] when the choice is a penalty, you take it yourself
            if (ch.pen && window.FL_PEN) {
              FL_PEN.kick({
                ...penaltyBase(f, f.club && f.club.name), title: m.title, subtitle: ch.panenka ? T(FL_I18N.L("FUTBOL_PANENKA_THE_KEEPER_MAY_DIVE")) : T(FL_I18N.L("FUTBOL_THE_WHOLE_STADIUM_IS_WATCHING")),
                pressure: 0.85, keeper: clampN(0.45 + (f.club ? (f.club.rep - 60) / 200 : 0), 0.3, 0.75), panenka: !!ch.panenka,
                onDone: (r) => resolve(!!r.goal),
              });
            } else resolve(rnd() < p);
          },
        ]),
      });
    };
  }

  // ------------------------------------------------------------------ training
  // ------------------------------------------------------------------ weekly training blocks
  // A season is 3-4 blocks of weeks. Each block: pick a focus; intensity comes from
  // the season plan (Light / Normal / Hard). Hard work grows attributes faster but
  // piles up fatigue; high fatigue hurts form/fitness and raises injury risk.
  const INTENSITY = {
    light: { n: FL_I18N.L("HAIR_AND_LIGHT"), mult: 0.6, fat: 6, inj: 0.02, fit: 1, note: FL_I18N.L("FUTBOL_SAFE_AND_STEADY_SLOW_PROGRESS") },
    normal: { n: FL_I18N.L("AVATAR_AND_NORMAL"), mult: 1, fat: 14, inj: 0.05, fit: 0, note: FL_I18N.L("FUTBOL_BALANCED_WORK") },
    hard: { n: FL_I18N.L("FIGHTER_HARD"), mult: 1.5, fat: 26, inj: 0.11, fit: -2, note: FL_I18N.L("FUTBOL_FAST_PROGRESS_HEAVY_FATIGUE_INJURY") },
  };
  const LINKED = {
    shooting: "vision", passing: "vision", pace: "physical", physical: "pace", dribbling: "touch",
    defending: "physical", reaction: "pace", touch: "dribbling", vision: "passing",
  };
  const BLOCKS = {
    pre: { n: "Pre-season", weeks: FL_I18N.L("FUTBOL_WEEKS_1_6"), story: [FL_I18N.L("FUTBOL_TWO_A_DAYS_IN_THE"), FL_I18N.L("FUTBOL_THE_NEW_SEASON_STARTS_IN"), FL_I18N.L("FUTBOL_FRIENDLIES_RUNNING_DRILLS_AND_EARLY")] },
    early: { n: FL_I18N.L("FUTBOL_EARLY_SEASON"), weeks: FL_I18N.L("FUTBOL_WEEKS_7_18"), story: [FL_I18N.L("FUTBOL_THE_LEAGUE_IS_ON_TRAINING"), FL_I18N.L("FUTBOL_MIDWEEK_SESSIONS_AFTER_THE_FIRST"), FL_I18N.L("FUTBOL_THE_RHYTHM_OF_THE_SEASON")] },
    mid: { n: "Mid-season", weeks: FL_I18N.L("FUTBOL_WEEKS_19_30"), story: [FL_I18N.L("FUTBOL_WINTER_FIXTURES_PILE_UP_AND"), FL_I18N.L("FUTBOL_COLD_MORNINGS_PACKED_CALENDAR"), FL_I18N.L("FUTBOL_THE_CUPS_TAKE_OVER_THE")] },
    run: { n: "Run-in", weeks: FL_I18N.L("FUTBOL_WEEKS_31_42"), story: [FL_I18N.L("FUTBOL_EVERYTHING_IS_DECIDED_NOW_EVERY"), FL_I18N.L("FUTBOL_THE_FINAL_STRETCH_OF_THE"), FL_I18N.L("FUTBOL_TITLES_AND_RELEGATIONS_ARE_SETTLED")] },
  };
  const fatigueLabel = (v) => (v >= 80 ? T(FL_I18N.L("FIGHTER_EXHAUSTED")) : v >= 60 ? T(FL_I18N.L("FUTBOL_TIRED")) : v >= 35 ? T(FL_I18N.L("ERA_ACTIVITIES_FINE")) : T(FL_I18N.L("ERA_ACTIVITIES_FRESH")));
  const roundP = (x) => Math.floor(x) + (rnd() < x - Math.floor(x) ? 1 : 0);

  function weekBlockStep(f, key, optional) {
    const blk = BLOCKS[key];
    return (next) => {
      const show = () => {
        const age = state.age;
        const inten = INTENSITY[f.plan] || INTENSITY.normal;
        const youthBoost = f.youth ? 1.35 : 1;
        const ageFx = age < 24 ? 1.2 : age > 30 ? 0.55 : 1;
        const choices = TRAININGS.map((tr) => [
          tr.n,
          () => {
            const rows = [];
            if (tr.id === "recovery") {
              f.fatigue = clampN(f.fatigue - 30, 0, 100);
              applyEffects(f, { fit: ri(3, 6), form: ri(2, 4), hap: 1, coach: f.pro ? -1 : 0 }, rows);
              sayIt(FL_I18N.L("FUTBOL_I_TOOK_TO_RECOVER", { TO_LOWER_CASE: blk.weeks.toLowerCase() }));
            } else {
              const risk = inten.inj + Math.max(0, f.fatigue - 55) / 250 - (f.fit - 60) / 600;
              const hurt = rnd() < Math.max(0.005, risk);
              if (hurt) {
                const weeks = ri(3, 14) + (f.fatigue > 75 ? 3 : 0);
                applyEffects(f, { injury: weeks, fit: -4, form: -3 }, rows);
                f.fatigue = clampN(f.fatigue + 8, 0, 100);
                sayIt(FL_I18N.L("FUTBOL_I_GOT_HURT_DURING_TRAINING", { TO_LOWER_CASE: blk.n.toLowerCase() }));
              } else {
                const room = clampN((f.potential - f.attrs[tr.id]) / 22, 0.4, 1.3); // [mod] was 0.15..1.25 /25
                const coach = 1 + (f.coachRel - 50) / 200;
                const tired = f.fatigue >= 70 ? 0.6 : 1;
                const base = ri(2, 4) * 0.5 * inten.mult * youthBoost * ageFx * room * coach * tired; // [mod] about 2x faster
                let gain = roundP(base);
                if (!gain && inten.mult >= 1 && f.fatigue < 70 && rnd() < 0.5) gain = 1; // a normal block almost always moves something
                const attrs = {};
                if (gain) attrs[tr.id] = gain;
                if (LINKED[tr.id] && rnd() < 0.15 * inten.mult) attrs[LINKED[tr.id]] = 1;
                applyEffects(f, { attrs, fit: inten.fit, form: f.fatigue < 60 ? 2 : 0 }, rows);
                if (!gain) rows.push([T(FL_I18N.L("BUSINESSES_AND_PROGRESS")), T(FL_I18N.L("FUTBOL_NOTHING_THIS_BLOCK"))]);
                f.fatigue = clampN(f.fatigue + inten.fat, 0, 100);
                sayIt(FL_I18N.L("FUTBOL_I_TRAINED_IN", { TO_LOWER_CASE: tr.n.toLowerCase(), TO_LOWER_CASE_2: blk.n.toLowerCase() }));
              }
              if (f.fatigue >= 80) applyEffects(f, { form: -4, fit: -3 }, rows);
              else if (f.fatigue >= 65) applyEffects(f, { form: -2 }, rows);
            }
            f.lastTraining = tr.id;
            card({
              iconSrc: tr.ico,
              title: `${blk.n}: ${tr.n}`,
              lead: pick(blk.story),
              rows: [[T(FL_I18N.L("FUTBOL_WEEKS")), T(blk.weeks)], [T(FL_I18N.L("FUTBOL_INTENSITY")), T(inten.n)], [T(FL_I18N.L("FUTBOL_FATIGUE")), `${Math.round(f.fatigue)}% (${fatigueLabel(f.fatigue)})`], ...rows],
              bars: ATTRS.map((a) => [a.n, Math.round(f.attrs[a.id])]),
              ok: next,
            });
          },
        ]);
        choices.push([
          `${T(FL_I18N.L("FUTBOL_INTENSITY"))}: ${T(inten.n)} - ${T("change")}`,
          () => {
            f.plan = f.plan === "light" ? "normal" : f.plan === "normal" ? "hard" : "light";
            show();
          },
        ]);
        if (optional) choices.push([T(FL_I18N.L("SPEND_EVENTS_NOT_NOW")), () => openFutbol()]);
        card({
          tag: CAREER,
          iconSrc: E("1f4aa"),
          title: `${T(blk.n)} · ${T(blk.weeks)}`,
          lead: `${T(inten.note)} ${f.fatigue >= 70 ? T(FL_I18N.L("FUTBOL_YOUR_BODY_IS_SCREAMING_FOR")) : ""}`.trim(),
          rows: [
            [T(FL_I18N.L("GAME_HTML_AGE")), String(age)],
            [T(FL_I18N.L("FUTBOL_POTENTIAL")), f.potential >= 90 ? T(FL_I18N.L("FUTBOL_EXTRAORDINARY")) : f.potential >= 80 ? T(FL_I18N.L("MY_JOB_HIGH")) : T(FL_I18N.L("FUTBOL_SOLID"))],
            [T(FL_I18N.L("FUTBOL_OVERALL")), `${Math.round(f.skill)}%`],
            [T(FL_I18N.L("RELATIONSHIPS_AND_FITNESS")), `${Math.round(f.fit)}%`],
            [T(FL_I18N.L("FUTBOL_FATIGUE")), `${Math.round(f.fatigue)}% (${fatigueLabel(f.fatigue)})`],
            [T(FL_I18N.L("FUTBOL_INTENSITY")), T(inten.n)],
          ],
          bars: ATTRS.map((a) => [a.n, Math.round(f.attrs[a.id])]),
          choices,
        });
      };
      show();
    };
  }

  // ------------------------------------------------------------------ scouting
  function scoutAppeal(f) {
    return f.skill * 0.65 + (Number(f.fame) || 0) * 0.2 + (Number(f.hype) || 0) * 0.15 + (f.gifted ? 6 : 0);
  }
  function scoutOffers(f) {
    const home = findLeagueOfClub(f.club) || LEAGUES[0];
    const top = home.clubs.slice().sort((a, b) => b.rep - a.rep);
    const elite = top[0] || home.clubs[0];
    const mid = top.find((c) => c.rep <= home.rep - 2 && c.rep >= 62) || top[Math.min(4, top.length - 1)];
    const div2 = secondDivisionOf(home).sort((a, b) => b.rep - a.rep)[0];
    const foreignLeague = pick(LEAGUES.filter((l) => l.id !== home.id).sort((a, b) => b.rep - a.rep).slice(0, 6));
    const foreign = foreignLeague && pick(foreignLeague.clubs.filter((c) => c.rep <= foreignLeague.rep + 2) || foreignLeague.clubs);

    const offers = [];
    const pushOffer = (l, c, division, tag) => {
      if (!l || !c) return;
      const club = clubRef(l, c, division);
      if (offers.some((o) => clubKey(o.club) === clubKey(club))) return;
      offers.push({ club, tag });
    };
    // [mod] the better you are at school, the more clubs call and the bigger they are
    const appeal = scoutAppeal(f);
    const foreignTop = pick(LEAGUES.filter((l) => l.id !== home.id).sort((a, b) => b.rep - a.rep).slice(0, 4));
    const topForeign = foreignTop && foreignTop.clubs.slice().sort((a, b) => b.rep - a.rep)[pick([0, 1, 2])];
    if (appeal >= 85) {
      top.slice(0, 3).forEach((c) => pushOffer(home, c, 1, T(FL_I18N.L("FUTBOL_ELITE_ACADEMY"))));
      pushOffer(foreignTop, topForeign, 1, T(FL_I18N.L("FUTBOL_FOREIGN_ELITE_ACADEMY")));
    } else if (appeal >= 72) {
      pushOffer(home, pick(top.slice(0, 4)), 1, T(FL_I18N.L("FUTBOL_FIRST_DIVISION_ACADEMY")));
      pushOffer(home, mid, 1, T(FL_I18N.L("FUTBOL_FIRST_DIVISION_ACADEMY")));
      pushOffer(foreignLeague, foreign, 1, T(FL_I18N.L("FUTBOL_FOREIGN_ACADEMY")));
    } else if (appeal >= 55) {
      pushOffer(home, mid, 1, T(FL_I18N.L("FUTBOL_FIRST_DIVISION_ACADEMY")));
      pushOffer(home, div2, 2, T(FL_I18N.L("FUTBOL_SECOND_DIVISION_ACADEMY")));
      pushOffer(foreignLeague, foreign, 1, T(FL_I18N.L("FUTBOL_FOREIGN_ACADEMY")));
    } else {
      pushOffer(home, div2, 2, T(FL_I18N.L("FUTBOL_SECOND_DIVISION_ACADEMY")));
    }
    while (offers.length < (appeal >= 55 ? 2 : 1)) {
      const lo = appeal >= 55 ? 55 : 35;
      const c = randomClubs(1, { min: lo, max: appeal >= 55 ? 78 : 62, exclude: f.club ? [clubKey(f.club)] : [] })[0];
      if (!c) break;
      const l2 = findLeagueOfClub(c);
      pushOffer(l2, { id: c.id, name: c.name, rep: c.rep, logo: c.logo }, c.division, T(FL_I18N.L("FUTBOL_ACADEMY_OFFER")));
    }
    return offers;
  }

  function scoutStep(f) {
    return (next) => {
      const offers = scoutOffers(f);
      const rows = offers.map((o, i) => [
        `${String.fromCharCode(65 + i)}. ${o.club.name}`,
        `${o.tag} · ${T(FL_I18N.L("CRIME_AND_REPUTATION"))} ${o.club.rep}`,
      ]);
      const choices = offers.map((o) => [
        T(FL_I18N.L("FUTBOL_SIGN_FOR")) + ` ${o.club.name}`,
        () => {
          // [mod] a trial, not a gift: the bigger the club, the harder it is to be chosen
          const pTrial = clampN(0.5 + (f.skill - (o.club.rep - 15)) / 120 + (f.gifted ? 0.1 : 0), 0.3, 0.95);
          if (rnd() > pTrial) {
            f.scouted = false;
            f.waitAcademy = (f.waitAcademy || 0) + 1;
            applyEffects(f, { hap: -3, skill: 1 });
            sayIt(FL_I18N.L("FUTBOL_I_FAILED_MY_TRIAL_AT", { NAME: o.club.name }));
            return card({
              iconSrc: o.club.logo,
              title: T(FL_I18N.L("FUTBOL_TRIAL_FAILED")),
              lead: `${o.club.name} ${T(FL_I18N.L("FUTBOL_WATCHED_YOU_FOR_THREE_DAYS"))}`,
              rows: [[T(FL_I18N.L("FUTBOL_CHANCE_YOU_HAD")), `${Math.round(pTrial * 100)}%`], [T(FL_I18N.L("FUTBOL_NEXT_CHANCE")), String(year() + 1)]],
              ok: next,
            });
          }
          f.club = o.club;
          f.youth = true;
          f.pro = false;
          f.academy = true;
          f.academyYear = year();
          f.scouted = true;
          f.skill = clampN(f.skill + 3, 1, 99);
          f.fame = clampN(f.fame + 4, 0, 100);
          f.coachRel = 55;
          f.clubRel = 55;
          f.hype = clampN(f.hype + 10, 0, 100);
          syncJob(f);
          sayIt(FL_I18N.L("FUTBOL_I_SIGNED_FOR_THE_ACADEMY", { NAME: o.club.name }));
          playSnd("achievement");
          card({
            iconSrc: o.club.logo,
            title: T(FL_I18N.L("FUTBOL_ACADEMY_SIGNED")),
            lead: FL_I18N.L("FUTBOL_YOU_ARE_NOW_A_ACADEMY", { NAME: o.club.name }),
            rows: [
              [T(FL_I18N.L("KID_EVENTS_CLUB")), o.club.name],
              [T(FL_I18N.L("FIGHTER_DIVISION_2")), o.club.division === 2 ? T(FL_I18N.L("FUTBOL_SECOND_DIVISION")) : T(FL_I18N.L("FUTBOL_FIRST_DIVISION"))],
              [T(FL_I18N.L("CRIME_AND_REPUTATION")), String(o.club.rep)],
              [T(FL_I18N.L("FIGHTER_COACH")), `${Math.round(f.coachRel)}%`],
            ],
            ok: next,
          });
        },
      ]);
      choices.push([
        T(FL_I18N.L("FUTBOL_WAIT_FOR_A_BIGGER_CLUB")),
        () => {
          f.scouted = false;
          f.waitAcademy = (f.waitAcademy || 0) + 1;
          applyEffects(f, { skill: 2, fame: 2, hap: 2 });
          sayIt(FL_I18N.L("FUTBOL_I_TURNED_DOWN_THE_ACADEMY"));
          card({
            iconSrc: E("1f393"),
            title: T(FL_I18N.L("FUTBOL_YOU_WAIT")),
            lead: T(FL_I18N.L("FUTBOL_YOU_STAY_WHERE_YOU_ARE")),
            rows: [
              [T(FL_I18N.L("FUTBOL_ACADEMY_OFFERS_REFUSED")), String(f.waitAcademy)],
              [T(FL_I18N.L("FUTBOL_NEXT_CHANCE")), String(year() + 1)],
            ],
            ok: next,
          });
        },
      ]);
      card({
        iconSrc: E("1f440"),
        title: T(FL_I18N.L("FUTBOL_SCOUTS_AT_THE_SCHOOL_GATE")),
        lead: T(
          scoutAppeal(f) >= 72 ? FL_I18N.L("FUTBOL_YOUR_NAME_IS_ON_EVERY") : FL_I18N.L("FUTBOL_YOUR_NAME_IS_ON_THE"),
        ),
        rows: [[T(FL_I18N.L("FUTBOL_YOUR_LEVEL")), `${Math.round(f.skill)}%`], ...rows],
        choices,
      });
    };
  }

  // ------------------------------------------------------------------ promotion
  function youthScore(f) {
    if (f.lastYouth && Number.isFinite(f.lastYouth.score)) return f.lastYouth.score;
    return clampN(f.skill * 0.55 + f.fit * 0.2 + f.form * 0.15 + f.coachRel * 0.1 + ri(0, 10), 0, 100);
  }

  function promotionStep(f) {
    return (next) => {
      const age = state.age;
      const score = youthScore(f);
      const need = 58 + (f.club ? f.club.rep : 60) * 0.12 - f.coachRel * 0.08;
      const ready = score >= need || f.skill >= (f.club ? f.club.rep - 3 : 60);
      if (!ready && age < 21) {
        card({
          iconSrc: (f.club && f.club.logo) || ICON,
          title: T(FL_I18N.L("ACCOUNT_MARKET_NOT_YET")),
          lead: T(FL_I18N.L("FUTBOL_THE_COACH_SAYS_YOU_ARE")),
          rows: [
            [T(FL_I18N.L("FUTBOL_YOUTH_SCORE")), `${Math.round(score)}%`],
            [T(FL_I18N.L("FUTBOL_NEEDED")), `${Math.round(need)}%`],
            [T(FL_I18N.L("FUTBOL_ADVICE")), T(FL_I18N.L("FUTBOL_TRAIN_STAY_FIT_AND_KEEP"))],
          ],
          ok: next,
        });
        return;
      }
      if (!ready && age >= 21) {
        const curLeague = findLeagueOfClub(f.club);
        const curRep = curLeague ? curLeague.rep : 75;
        const lowerLeagues = LEAGUES.filter((l) => l.rep <= curRep).sort((a, b) => b.rep - a.rep);
        const l2 = lowerLeagues[0] || LEAGUES[LEAGUES.length - 1];
        const club = clubRef(l2, pick(l2.clubs.slice(-Math.max(4, Math.floor(l2.clubs.length / 2)))), 1);
        card({
          iconSrc: E("1f4c9"),
          title: T(FL_I18N.L("CRIME_AND_RELEASED")),
          lead: FL_I18N.L("FUTBOL_WILL_NOT_OFFER_YOU_A", { NAME: f.club ? f.club.name : T(FL_I18N.L("FUTBOL_THE_ACADEMY")), NAME_2: club.name }),
          rows: [
            [T(FL_I18N.L("FUTBOL_YOUTH_SCORE")), `${Math.round(score)}%`],
            [T(FL_I18N.L("WAR_AND_OFFER")), `${club.name} · ${T(FL_I18N.L("CRIME_AND_REPUTATION"))} ${club.rep}`],
          ],
          choices: [
            [
              T(FL_I18N.L("FUTBOL_TAKE_THE_TRIAL")),
              () => {
                f.club = club;
                f.youth = false;
                f.pro = true;
                f.academy = false;
                f.wage = Math.round(wageFor(club, f.skill, f.fame) * 0.45);
                f.contract = { wage: f.wage, years: 1, release: f.wage * 4 };
                f.coachRel = 50;
                f.clubRel = 50;
                syncJob(f);
                sayIt(FL_I18N.L("FUTBOL_I_SIGNED_A_ONE_YEAR", { NAME: club.name }));
                card({
                  iconSrc: club.logo,
                  title: T(FL_I18N.L("FUTBOL_PROFESSIONAL_AT_LAST")),
                  lead: FL_I18N.L("FUTBOL_IT_IS_NOT_THE_FAIRYTALE", { NAME: club.name }),
                  rows: [
                    [T(FL_I18N.L("KID_EVENTS_CLUB")), club.name],
                    [T(FL_I18N.L("SCHOOL_AND_WAGE")), `${money(f.wage)}/${T("yr")}`],
                    [T(FL_I18N.L("MAFIA_CONTRACT")), `1 ${T("year")}`],
                  ],
                  ok: next,
                });
              },
            ],
            [
              T(FL_I18N.L("FUTBOL_TRY_A_TRIAL_ABROAD")),
              () => {
                const abroad = randomClubs(1, { min: 45, max: 68, exclude: f.club ? [clubKey(f.club)] : [] })[0] || club;
                f.club = abroad;
                f.youth = false;
                f.pro = true;
                f.academy = false;
                f.wage = Math.round(wageFor(abroad, f.skill, f.fame) * 0.4);
                f.contract = { wage: f.wage, years: 1, release: f.wage * 4 };
                syncJob(f);
                sayIt(FL_I18N.L("FUTBOL_I_MOVED_ABROAD_TO_START", { NAME: abroad.name }));
                card({
                  iconSrc: abroad.logo,
                  title: T(FL_I18N.L("FUTBOL_NEW_COUNTRY")),
                  lead: FL_I18N.L("FUTBOL_YOU_PACK_ONE_SUITCASE_AND", { NAME: abroad.name }),
                  rows: [[T(FL_I18N.L("KID_EVENTS_CLUB")), abroad.name], [T(FL_I18N.L("SCHOOL_AND_WAGE")), `${money(f.wage)}/${T("yr")}`]],
                  ok: next,
                });
              },
            ],
            [
              T(FL_I18N.L("FUTBOL_QUIT_FOOTBALL")),
              () => {
                f.active = false;
                f.retired = true;
                clearFootballJob();
                sayIt(FL_I18N.L("FUTBOL_I_WALKED_AWAY_FROM_FOOTBALL"));
                noticeIt(T(FL_I18N.L("FUTBOL_THE_DREAM_ENDS")), T(FL_I18N.L("FUTBOL_YOU_LEAVE_FOOTBALL_BEHIND_AND")), null, true);
                next();
              },
            ],
          ],
        });
        return;
      }

      const wage = Math.max(45000, Math.round(wageFor(f.club, f.skill, f.fame) * (f.youth ? 0.55 : 1)));
      const loanClub = randomClubs(1, { min: 48, max: Math.max(55, f.club.rep - 8), division: 2 })[0];
      card({
        iconSrc: (f.club && f.club.logo) || ICON,
        title: T(FL_I18N.L("FUTBOL_FIRST_TEAM_OFFER")),
        lead: FL_I18N.L("FUTBOL_WANTS_TO_PROMOTE_YOU_TO", { NAME: f.club.name }),
        rows: [
          [T(FL_I18N.L("FUTBOL_YOUTH_SCORE")), `${Math.round(score)}%`],
          [T(FL_I18N.L("WAR_AND_OFFER")), `${money(wage)}/${T("yr")}`],
          [T(FL_I18N.L("MAFIA_CONTRACT")), `3 ${T("years")}`],
          [T(FL_I18N.L("BASKETBALL_POSITION")), posName(f)],
        ],
        choices: [
          [
            T(FL_I18N.L("FUTBOL_SIGN_THE_FIRST_TEAM_CONTRACT")),
            () => {
              f.youth = false;
              f.pro = true;
              f.academy = false;
              f.wage = wage;
              f.contract = { wage, years: 3, release: wage * 8 };
              f.coachRel = clampN(f.coachRel + 10, 0, 100);
              f.clubRel = clampN(f.clubRel + 10, 0, 100);
              f.fame = clampN(f.fame + 5, 0, 100);
              syncJob(f);
              sayIt(FL_I18N.L("FUTBOL_I_SIGNED_MY_FIRST_PROFESSIONAL", { NAME: f.club.name }));
              playSnd("achievement");
              card({
                iconSrc: f.club.logo,
                title: T(FL_I18N.L("INVEST_PROFESSIONAL")),
                lead: FL_I18N.L("FUTBOL_YOU_ARE_A_FIRST_TEAM"),
                rows: [
                  [T(FL_I18N.L("KID_EVENTS_CLUB")), f.club.name],
                  [T(FL_I18N.L("SCHOOL_AND_WAGE")), `${money(f.wage)}/${T("yr")}`],
                  [T(FL_I18N.L("MAFIA_CONTRACT")), `3 ${T("years")}`],
                ],
                ok: next,
              });
            },
          ],
          [
            T(FL_I18N.L("COWORKER_EVENTS_ASK_FOR_A_LOAN")) + (loanClub ? ` · ${loanClub.name}` : ""),
            () => {
              f.youth = false;
              f.pro = true;
              f.academy = false;
              f.wage = Math.max(45000, Math.round(wage * 0.7));
              f.contract = { wage: f.wage, years: 2, release: f.wage * 6 };
              if (loanClub) {
                f.loan = { name: loanClub.name, rep: loanClub.rep, years: 1 };
                f.clubRel = clampN(f.clubRel + 4, 0, 100);
              }
              syncJob(f);
              sayIt(loanClub ? FL_I18N.L("FUTBOL_I_SIGNED_PRO_TERMS_AND", { NAME: loanClub.name }) : FL_I18N.L("FUTBOL_I_SIGNED_PRO_TERMS_AND_2"));
              card({
                iconSrc: loanClub ? loanClub.logo : f.club.logo,
                title: T(FL_I18N.L("FUTBOL_LOAN_MOVE")),
                lead: loanClub
                  ? FL_I18N.L("FUTBOL_YOU_SIGN_FOR_AND_IMMEDIATELY", { NAME: f.club.name, NAME_2: loanClub.name })
                  : FL_I18N.L("FUTBOL_THE_CLUB_CANNOT_FIND_A"),
                rows: [
                  [T(FL_I18N.L("FUTBOL_PARENT_CLUB")), f.club.name],
                  [T(FL_I18N.L("FUTBOL_LOAN_CLUB")), loanClub ? loanClub.name : "—"],
                  [T(FL_I18N.L("SCHOOL_AND_WAGE")), `${money(f.wage)}/${T("yr")}`],
                ],
                ok: next,
              });
            },
          ],
          [
            T(FL_I18N.L("FUTBOL_STAY_ONE_MORE_YEAR_IN")),
            () => {
              f.coachRel = clampN(f.coachRel + 6, 0, 100);
              f.skill = clampN(f.skill + 2, 1, 99);
              sayIt(FL_I18N.L("FUTBOL_I_TURNED_DOWN_THE_FIRST"));
              card({
                iconSrc: f.club.logo,
                title: T(FL_I18N.L("FUTBOL_ONE_MORE_YEAR")),
                lead: T(FL_I18N.L("FUTBOL_YOU_STAY_WITH_THE_YOUTH")),
                rows: [[T(FL_I18N.L("FIGHTER_COACH")), `${Math.round(f.coachRel)}%`], [T(FL_I18N.L("SPIRITS_AND_SKILL")), `${Math.round(f.skill)}%`]],
                ok: next,
              });
            },
          ],
        ],
      });
    };
  }
  // ------------------------------------------------------------------ helpers
  function ordinal(n) {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }

  function countryCode(name) {
    if (typeof COUNTRIES === "undefined") return "";
    const key = Object.keys(COUNTRIES).find((k) => COUNTRIES[k] && COUNTRIES[k][0] === name);
    return key || "";
  }

  // [fix] you can only play for the country you were born in. state.country is where you live NOW (and a 2-letter code),
  // and the club's flag is the club's country: neither is your national team.
  function bornCode() {
    if (!state.birthCountry) state.birthCountry = (state.immigration && state.immigration.from) || state.country || "";
    return state.birthCountry;
  }
  const NAT_ALIAS = { "United Kingdom": FL_I18N.L("MENUS_AND_ENGLAND"), USA: FL_I18N.L("MY_JOB_UNITED_STATES") };
  function bornName() {
    const c = bornCode();
    const n = (typeof COUNTRIES !== "undefined" && COUNTRIES[c] && COUNTRIES[c][0]) || String(c || "");
    return NAT_ALIAS[n] || n;
  }
  function flagFor(f) {
    const code = bornCode();
    return code ? `flags/${code}.png` : E("1f5fa-fe0f");
  }

  // trophy pictures (trophies/*.png): the competition or award decides the art, the club logo is only the fallback
  const TROPHY_ART = [
    [/ballon d.?or|golden ball/i, "award-01-ballon-dor"], [/golden boot/i, "award-04-golden-boot"], [/golden glove/i, "award-05-golden-glove"],
    [/yashin/i, "award-07-yashin-trophy"], [/kopa/i, "award-06-kopa-trophy"], [/fair play/i, "award-12-fair-play"],
    [/young player/i, "award-10-uefa-young-player"], [/player of the season/i, "award-02-the-best"],
    [/conference league/i, "uefa-03-conference-league"], [/europa league/i, "uefa-02-europa-league"], [/super cup/i, "uefa-04-super-cup"],
    [/concacaf/i, "intl-06-club-world-cup"], [/libertadores/i, "intl-05-libertadores"], [/champions league/i, "uefa-01-champions-league"],
    [/women.*world cup/i, "intl-12-womens-world-cup"], [/world cup/i, "intl-01-world-cup"], [/european championship|\beuro\b/i, "intl-02-euro"],
    [/copa am|gold cup/i, "intl-03-copa-america"], [/africa/i, "intl-04-africa-cup"], [/olympic/i, "intl-08-olympic"], [/nations league/i, "intl-09-nations-league"],
  ];
  const trophyArt = (name) => {
    const n = String(name || "");
    const hit = TROPHY_ART.find(([re]) => re.test(n));
    return hit ? `trophies/${hit[1]}.png` : null;
  };
  const contChampName = (f) => {
    const l = f && f.club && findLeagueOfClub(f.club);
    const c = l && l.conf;
    return c === "UEFA" ? T(FL_I18N.L("FUTBOL_EUROPEAN_CHAMPIONSHIP")) : c === "CONMEBOL" ? T(FL_I18N.L("FUTBOL_COPA_AME_RICA")) : c === "CONCACAF" ? T(FL_I18N.L("FUTBOL_GOLD_CUP")) : T(FL_I18N.L("FUTBOL_CONTINENTAL_CHAMPIONSHIP"));
  };

  function addTrophy(f, name, kind, icon, sub) {
    if (!Array.isArray(f.trophies)) f.trophies = [];
    if (f.trophies.length >= 400) f.trophies.shift();
    f.trophies.push({ n: name, k: kind, y: year(), c: sub || "", i: trophyArt(name) || icon || ICON });
    f.fame = clampN(f.fame + (kind === "individual" ? 3 : 2), 0, 100);
  }

  function hasTrophy(f, name, y) {
    return f.trophies.some((t) => t.n === name && t.y === y);
  }

  function isWorldCupYear() {
    return (year() - 2026) % 4 === 0;
  }

  function isContinentalYear() {
    return (year() - 2028) % 4 === 0;
  }

  function nationalStrength(f) {
    const l = findLeagueOfClub(f.club);
    const base = l ? 58 + l.rep * 0.28 : 70;
    return clampN(base + (f.skill - 70) * 0.28 + (f.nat.called ? 2 : 0), 52, 97);
  }

  // ------------------------------------------------------------------ national team
  function simulateNational(f, out) {
    const nat = f.nat;
    const age = state.age;
    if (!nat.called && f.pro && age >= 19 && f.skill >= 68 && f.fame >= 12) {
      nat.called = true;
      nat.debut = year();
      nat.caps = Math.max(1, nat.caps + 1);
      nat.goals = Math.max(0, nat.goals);
      f.fame = clampN(f.fame + 6, 0, 100);
      f.hype = clampN(f.hype + 8, 0, 100);
      out.push([T(FL_I18N.L("FUTBOL_NATIONAL_TEAM")), T(FL_I18N.L("FUTBOL_CALLED_UP_FOR_THE_FIRST"))]);
      sayIt(FL_I18N.L("FUTBOL_I_WAS_CALLED_UP_TO"));
    }
    if (!nat.called) return null;

    const caps = ri(1, 4);
    nat.caps += caps;
    const nGoals = posOf(f).gk ? 0 : Math.round(ri(0, 2) * (0.4 + f.skill / 160) * posOf(f).goal);
    nat.goals += nGoals;

    const tournament =
      f.natCup || f.natDeclined === year() || f.natDone === year() || f.natHandled === year()
        ? null
        : isWorldCupYear() && age >= 20
        ? { name: T(FL_I18N.L("FUTBOL_WORLD_CUP")), rounds: 4, prestige: 3 }
        : isContinentalYear() && age >= 20
          ? { name: contChampName(f), rounds: 3, prestige: 2 }
          : null;
    if (!tournament) return { caps, goals: nGoals, tournament: null };

    const strength = nationalStrength(f);
    const roundNames = [T(FL_I18N.L("FUTBOL_ROUND_OF_16")), T("Quarter-final"), T("Semi-final"), T(FL_I18N.L("DIRECTOR_DATA_FINAL"))];
    const contNames = [T(FL_I18N.L("FUTBOL_GROUP_STAGE")), T("Quarter-final"), T("Semi-final"), T(FL_I18N.L("DIRECTOR_DATA_FINAL"))];
    const names = tournament.rounds === 4 ? roundNames : contNames;
    let won = true;
    let reached = 0;
    for (let r = 0; r < tournament.rounds; r++) {
      reached = r;
      const opp = clampN(strength + ri(-14, 14), 50, 99);
      const p = clampN(0.48 + (strength - opp) / 100 + f.skill / 800, 0.12, 0.9);
      if (rnd() >= p) {
        won = false;
        break;
      }
    }
    const champion = won;
    const result = champion ? `${T(FL_I18N.L("FUTBOL_WON_THE"))} ${tournament.name}` : `${T(FL_I18N.L("FUTBOL_ELIMINATED_IN_THE"))} ${names[Math.min(reached, names.length - 1)]}`;
    const tGoals = champion ? ri(1, 4) : ri(0, 3);
    nat.goals += tGoals;
    nat.caps += tournament.rounds;
    f.fame = clampN(f.fame + (champion ? 16 : 5) + tournament.prestige, 0, 100);
    f.hype = clampN(f.hype + (champion ? 12 : 4), 0, 100);
    out.push([T(FL_I18N.L("FUTBOL_NATIONAL_TEAM")), result + (tGoals ? ` · ${tGoals} ${T("goals")}` : "")]);
    nat.hist.push({ y: year(), t: tournament.name, r: result, g: tGoals });
    if (nat.hist.length > 16) nat.hist.shift();
    if (champion) {
      addTrophy(f, `${bornName() || T(FL_I18N.L("FUTBOL_NATIONAL_TEAM"))} · ${tournament.name}`, "nation", flagFor(f), T(FL_I18N.L("FUTBOL_NATIONAL_TEAM")));
      sayIt(FL_I18N.L("FUTBOL_I_WON_THE_WITH_MY", { NAME: tournament.name }));
      if (tGoals >= 4 && rnd() < 0.55) {
        addTrophy(f, FL_I18N.L("FUTBOL_GOLDEN_BOOT", { NAME: tournament.name }), "individual", E("1f3c5"), T(FL_I18N.L("FUTBOL_NATIONAL_TEAM")));
        out.push([T(FL_I18N.L("WAR_AND_AWARD")), `${tournament.name} ${T(FL_I18N.L("FUTBOL_GOLDEN_BOOT_2"))}`]);
      }
      if (tGoals >= 3 && rnd() < 0.4) {
        addTrophy(f, FL_I18N.L("FUTBOL_GOLDEN_BALL", { NAME: tournament.name }), "individual", E("1f3c6"), T(FL_I18N.L("FUTBOL_NATIONAL_TEAM")));
        out.push([T(FL_I18N.L("WAR_AND_AWARD")), `${tournament.name} ${T(FL_I18N.L("FUTBOL_GOLDEN_BALL_2"))}`]);
      }
    }
    return { caps, goals: nGoals + tGoals, tournament: result };
  }

  // ------------------------------------------------------------------ [mod] national team tournament, week by week
  // Every four years (the World Cup, and the continental championship two years later) the national team calls you up.
  // If you accept, Age is locked until the tournament ends: you advance with the 1 Week button and every week
  // is a match (group stage, then knockout rounds).
  const NATIONS = [
    [FL_I18N.L("FUTBOL_DATA_ARGENTINA"), 93], [FL_I18N.L("WW_FRANCE"), 92], [FL_I18N.L("RELATIONSHIPS_AND_BRAZIL"), 92], [FL_I18N.L("FUTBOL_DATA_SPAIN"), 91], [FL_I18N.L("MENUS_AND_ENGLAND"), 90], [FL_I18N.L("WW_GERMANY"), 89], [FL_I18N.L("FUTBOL_DATA_PORTUGAL"), 88], [FL_I18N.L("FUTBOL_DATA_NETHERLANDS"), 87], [FL_I18N.L("WW_ITALY"), 86],
    [FL_I18N.L("WW_BELGIUM"), 85], [FL_I18N.L("FUTBOL_CROATIA"), 84], [FL_I18N.L("FUTBOL_DATA_URUGUAY"), 84], [FL_I18N.L("MY_JOB_COLOMBIA"), 83], [FL_I18N.L("FUTBOL_MOROCCO"), 82], [FL_I18N.L("FUTBOL_DATA_MEXICO"), 80], [FL_I18N.L("MY_JOB_UNITED_STATES"), 79], [FL_I18N.L("DRIFT_JAPAN"), 79], [FL_I18N.L("FUTBOL_SENEGAL"), 79],
    [FL_I18N.L("FUTBOL_SWITZERLAND"), 78], [FL_I18N.L("FUTBOL_DENMARK"), 78], [FL_I18N.L("FUTBOL_SOUTH_KOREA"), 77], [FL_I18N.L("WW_POLAND"), 75], [FL_I18N.L("BANKING_AND_NIGERIA"), 75], [FL_I18N.L("FUTBOL_DATA_ECUADOR"), 74], [FL_I18N.L("FUTBOL_DATA_CHILE"), 72], [FL_I18N.L("FUTBOL_SERBIA"), 74], [FL_I18N.L("FUTBOL_DATA_TURKEY"), 74],
    [FL_I18N.L("FUTBOL_CANADA"), 70], [FL_I18N.L("FUTBOL_AUSTRALIA"), 70], [FL_I18N.L("MY_JOB_EGYPT"), 70], [FL_I18N.L("RELATIONSHIPS_AND_PERU"), 70], [FL_I18N.L("FUTBOL_GHANA"), 68], [FL_I18N.L("FUTBOL_COSTA_RICA"), 66], [FL_I18N.L("FUTBOL_JAMAICA"), 62], [FL_I18N.L("FUTBOL_DOMINICAN_REPUBLIC"), 52],
  ];
  const NAT_KO = { world: ["r16", "qf", "sf", "final"], cont: ["qf", "sf", "final"] };
  const natPower = (f) => {
    const own = NATIONS.find(([n]) => n === bornName());
    return Math.round(clampN((own ? own[1] : 68) * 0.7 + f.skill * 0.3, 50, 97));
  };
  const natBlocking = (f) => {
    if (f && f.natCup && f.natCup.year !== year()) f.natCup = null; // stale camp from another year
    return !!(f && f.active && !f.retired && !state.dead && !state.prison && f.natCup && !f.natCup.done);
  };

  // [mod] the continental run blocks Age like the national-team camp does: every 1 Week is a match you play
  const contBlocking = (f) => {
    const c = f && f.cont;
    if (!c || c.done || !f.active || f.retired || state.dead || state.prison) return false;
    if (c.year !== year()) {
      // an old run that was never finished (older saves): settle it quietly so nobody is stuck
      let guard = 0;
      while (f.cont && !f.cont.done && guard++ < 12) contPlay(f);
      return false;
    }
    if (state.weekNo && state.weekNo.age === state.age && state.weekNo.n >= 52) return false; // no weeks left this year
    return true;
  };

  // [mod] penalty minigame (penalty.js): you take the kicks yourself; falls back to a coin flip if it is not loaded
  const hashHue = (s) => {
    let h = 7;
    for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return h % 360;
  };
  function penaltyBase(f, team) {
    if (!f.shirt) f.shirt = pick([7, 8, 9, 10, 11, 17, 19, 21]);
    const sh = f.attrs && f.attrs.shooting ? f.attrs.shooting : f.skill;
    return { name: String(state.last || state.first || FL_I18N.L("WEB_AND_PLAYER")), number: f.shirt, kit: hashHue(team || (f.club && f.club.name) || "x"), skill: Math.round(clampN(sh * 0.6 + f.skill * 0.4, 20, 99)) };
  }
  function penaltyShootout(f, myTeam, oppTeam, myPower, oppPower, cb) {
    if (!window.FL_PEN) return cb(rnd() < 0.5);
    FL_PEN.shootout({
      ...penaltyBase(f, myTeam), myTeam, oppTeam,
      oppRate: clampN(0.72 + (oppPower - myPower) / 250, 0.55, 0.88),
      keeper: clampN((oppPower - 40) / 80, 0.25, 0.8),
      onDone: (r) => cb(!!r.won),
    });
  }
  function penaltyPractice(f) {
    if (!window.FL_PEN) return noticeIt(T(FL_I18N.L("PENALTY_PENALTY_PRACTICE")), T(FL_I18N.L("FUTBOL_THE_PENALTY_GAME_IS_NOT")), null, true);
    FL_PEN.practice({
      ...penaltyBase(f),
      onDone: (r) => {
        if (r.quit && !r.scored) return openFutbol();
        f.penBest = Math.max(f.penBest || 0, r.scored);
        const eff = r.scored >= 3 ? { form: 2, hap: 2, fit: -1 } : { fit: -1 };
        const rows = applyEffects(f, eff);
        sayIt(FL_I18N.L("FUTBOL_I_SCORED_OUT_OF_IN", { SCORED: r.scored, TOTAL: r.total }));
        card({
          iconSrc: ICON, title: T(FL_I18N.L("PENALTY_PENALTY_PRACTICE")),
          lead: r.scored >= 5 ? T(FL_I18N.L("FUTBOL_FIVE_OUT_OF_FIVE_THE")) : r.scored >= 3 ? T(FL_I18N.L("FUTBOL_A_SOLID_SESSION_YOU_WOULD")) : T(FL_I18N.L("FUTBOL_NOT_YOUR_DAY_THE_KEEPER")),
          rows: [[T(FL_I18N.L("FUTBOL_SCORED")), `${r.scored}/${r.total}`], [T(FL_I18N.L("FUTBOL_BEST")), `${f.penBest}/${r.total}`], ...rows],
          ok: () => openFutbol(),
        });
      },
    });
  }

  function makeNatCup(f) {
    const world = isWorldCupYear();
    const myName = bornName() || T(FL_I18N.L("FUTBOL_YOUR_COUNTRY"));
    const me = { name: myName, power: natPower(f), me: true, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 };
    const pool = NATIONS.filter(([n]) => n !== myName && !(myName === "USA" && n === "United States"));
    const group = [me];
    const used = new Set();
    while (group.length < 4) {
      const [n, pw] = pick(pool);
      if (used.has(n)) continue;
      used.add(n);
      group.push({ name: n, power: clampN(pw + ri(-3, 3), 45, 97), me: false, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 });
    }
    return {
      key: world ? "world" : "cont",
      name: world ? T(FL_I18N.L("FUTBOL_WORLD_CUP")) : contChampName(f),
      year: year(), prestige: world ? 3 : 2,
      stage: "group", week: 0, koIndex: 0, group, results: [],
      done: false, champion: false, goals: 0, assists: 0, caps: 0, rounds: 0,
    };
  }

  // who gets named in the squad: skill, form, fame, past caps and a bit of the coach's trust
  const natSelectP = (f) => {
    const score = f.skill * 0.55 + f.form * 0.12 + f.fame * 0.18 + (f.nat.caps > 0 ? 8 : 0) + (f.coachRel - 50) * 0.06;
    return clampN((score - 52) / 34, 0.04, 0.97);
  };
  function natCallStep(f) {
    return (next) => {
      const world = isWorldCupYear();
      if (!(world || isContinentalYear()) || state.prison || f.natCup || f.natHandled === year() || state.age < 18) return next();
      f.natHandled = year(); // from here on this year's tournament is decided by the squad announcement, never auto-simulated
      const tname = world ? T(FL_I18N.L("FUTBOL_WORLD_CUP")) : contChampName(f);
      if (rnd() >= natSelectP(f)) {
        if (!f.nat.called) return next(); // never capped: nobody was expecting you
        const eff = applyEffects(f, { hap: -4, fame: -1, hype: -2 });
        sayIt(FL_I18N.L("FUTBOL_I_WAS_LEFT_OUT_OF", { TNAME: tname }));
        return card({
          tag: T(FL_I18N.L("FUTBOL_NATIONAL_TEAM")), iconSrc: flagFor(f), title: `${tname}: ${T(FL_I18N.L("FUTBOL_LEFT_OUT"))}`,
          lead: T(FL_I18N.L("FUTBOL_THE_NATIONAL_MANAGER_ANNOUNCED_THE")),
          rows: [[T(FL_I18N.L("FUTBOL_TOURNAMENT")), tname], ...eff], ok: next,
        });
      }
      if (!f.nat.called) {
        f.nat.called = true;
        f.nat.debut = year();
        f.nat.caps = Math.max(1, f.nat.caps + 1);
        f.fame = clampN(f.fame + 6, 0, 100);
        sayIt(FL_I18N.L("FUTBOL_I_WAS_CALLED_UP_TO"));
      }
      const c = makeNatCup(f);
      const bench = f.skill < nationalStrength(f) - 6 && rnd() < 0.4;
      card({
        tag: T(FL_I18N.L("FUTBOL_NATIONAL_TEAM")), iconSrc: flagFor(f), title: `${c.name}: ${T(FL_I18N.L("FUTBOL_THE_CALL_UP"))}`,
        lead: `${T(FL_I18N.L("FUTBOL_THE_NATIONAL_MANAGER_HAS_NAMED"))} ${c.name}. ${T(FL_I18N.L("FUTBOL_ONCE_YOU_JOIN_THE_CAMP"))}`,
        rows: [[T(FL_I18N.L("FUTBOL_TOURNAMENT")), c.name], [T(FL_I18N.L("JOBS_AND_GROUP")), c.group.filter((g) => !g.me).map((g) => g.name).join(", ")], [T(FL_I18N.L("FUTBOL_YOUR_COUNTRY")), c.group[0].name]],
        choices: [
          [T(FL_I18N.L("FUTBOL_JOIN_THE_SQUAD")), () => {
            c.bench = bench;
            f.natCup = c;
            window.FL_FUT_SYNC && FL_FUT_SYNC();
            sayIt(FL_I18N.L("FUTBOL_I_JOINED_THE_NATIONAL_SQUAD", { NAME: c.name }));
            card({
              iconSrc: flagFor(f), title: T(FL_I18N.L("FUTBOL_WELCOME_TO_CAMP")),
              lead: `${T(FL_I18N.L("FUTBOL_PRESS_THE_1_WEEK_BUTTON"))}${bench ? ` ${T(FL_I18N.L("FUTBOL_YOU_START_ON_THE_BENCH"))}` : ""}`,
              rows: [[T(FL_I18N.L("FUTBOL_GROUP_STAGE")), `3 ${T("matches")}`], [T(FL_I18N.L("FUTBOL_THEN")), T(FL_I18N.L("FUTBOL_KNOCKOUT_ROUNDS"))]], ok: next,
            });
          }],
          [T(FL_I18N.L("FUTBOL_TURN_IT_DOWN_STAY_WITH")), () => {
            f.natDeclined = year();
            applyEffects(f, { fame: -3, hype: -3, club: 2, coach: 1 });
            sayIt(FL_I18N.L("FUTBOL_I_TURNED_DOWN_THE_NATIONAL", { NAME: c.name }));
            noticeIt(T(FL_I18N.L("FUTBOL_NATIONAL_TEAM")), T(FL_I18N.L("FUTBOL_FANS_AND_THE_PRESS_DO")), next, true);
          }, "gray"],
        ],
      });
    };
  }

  function natMatchGoals(f, c, a, b, tactic) {
    // team score, then your share of it
    const ga = tableGoals(a.power + 2, b.power);
    const gb = tableGoals(b.power, a.power + 2);
    const P = posOf(f);
    const starter = !(c.bench && c.rounds < 2) && rnd() < clampN(0.62 + (f.skill - 70) / 80 + (tactic === "lead" ? 0.1 : 0), 0.3, 0.96);
    let myG = 0, myA = 0;
    if (starter && !P.gk) {
      for (let i = 0; i < ga; i++) {
        const r = rnd();
        const pg = clampN(0.18 * P.goal * (f.skill / 78) * (tactic === "lead" ? 1.5 : tactic === "team" ? 0.8 : 1), 0, 0.6);
        const pa = clampN(0.16 * P.assist * (f.skill / 78) * (tactic === "team" ? 1.6 : 1), 0, 0.5);
        if (r < pg) myG++;
        else if (r < pg + pa) myA++;
      }
    }
    return { ga, gb, starter, myG, myA };
  }

  function natTable(c) {
    c.group.sort((a, b) => b.pts - a.pts || b.gf - b.ga - (a.gf - a.ga) || b.gf - a.gf || a.name.localeCompare(b.name));
  }

  function natMatchStep(f) {
    const c = f.natCup;
    if (!c || c.done) return;
    const me = c.group.find((r) => r.me);
    const koList = NAT_KO[c.key];
    let opp, stageName;
    const order = c.group.filter((r) => !r.me);
    if (c.stage === "group") {
      opp = order[Math.min(c.week, order.length - 1)];
      stageName = `${T(FL_I18N.L("FUTBOL_GROUP_STAGE"))} · ${T(FL_I18N.L("RELATIONSHIPS_AND_MATCH"))} ${Math.min(3, c.week + 1)}/3`;
    } else {
      const st = koList[c.koIndex];
      const pw = clampN(me.power + ri(-10, 12) + c.koIndex * 2, 52, 97);
      const pool = NATIONS.filter(([n]) => n !== me.name && !(me.name === "USA" && n === "United States"));
      const pr = pick(pool);
      opp = { name: pr[0], power: clampN((pr[1] + pw) / 2 + 3 * (c.koIndex + 1), 55, 97), me: false };
      stageName = st === "final" ? T(FL_I18N.L("DIRECTOR_DATA_FINAL")) : st === "sf" ? T("Semi-final") : st === "qf" ? T("Quarter-final") : T(FL_I18N.L("FUTBOL_ROUND_OF_16"));
    }
    const play = (tactic) => {
      const r = natMatchGoals(f, c, me, opp, tactic);
      let ga = r.ga, gb = r.gb;
      let pens = null;
      if (c.stage === "group") {
        me.p++; opp.p++; me.gf += ga; me.ga += gb; opp.gf += gb; opp.ga += ga;
        if (ga > gb) { me.w++; opp.l++; me.pts += 3; } else if (gb > ga) { opp.w++; me.l++; opp.pts += 3; } else { me.d++; opp.d++; me.pts++; opp.pts++; }
        const rest = order.filter((x) => x !== opp);
        if (rest.length >= 2) {
          const x = tableGoals(rest[0].power, rest[1].power), y = tableGoals(rest[1].power, rest[0].power);
          rest[0].p++; rest[1].p++; rest[0].gf += x; rest[0].ga += y; rest[1].gf += y; rest[1].ga += x;
          if (x > y) { rest[0].w++; rest[1].l++; rest[0].pts += 3; } else if (y > x) { rest[1].w++; rest[0].l++; rest[1].pts += 3; } else { rest[0].d++; rest[1].d++; rest[0].pts++; rest[1].pts++; }
        }
        c.week++;
        natTable(c);
      }
      const settle = () => {
      c.results.push(`${stageName} · ${me.name} ${ga}-${gb} ${opp.name}${pens !== null ? (pens ? ` (${T(FL_I18N.L("FUTBOL_WON_ON_PENALTIES"))})` : ` (${T(FL_I18N.L("FUTBOL_LOST_ON_PENALTIES"))})`) : ""}`);
      c.goals += r.myG; c.assists += r.myA; c.caps += r.starter ? 1 : 0; c.rounds++;
      let win = ga > gb || pens === true;
      let line = "";
      let finished = false;
      if (c.stage === "group") {
        if (c.week >= 3) {
          const pos = c.group.findIndex((x) => x.me) + 1;
          if (pos <= 2) { c.stage = "ko"; c.koIndex = 0; line = `${T(FL_I18N.L("FUTBOL_YOU_FINISHED"))} ${ordinal(pos)} ${T(FL_I18N.L("FUTBOL_IN_THE_GROUP_AND_GO"))}`; }
          else { finished = true; c.done = true; line = `${T(FL_I18N.L("FUTBOL_YOU_FINISHED"))} ${ordinal(pos)}. ${T(FL_I18N.L("FUTBOL_THE_GROUP_STAGE_IS_THE"))}`; }
        } else line = `${T(FL_I18N.L("FUTBOL_YOU_ARE"))} ${ordinal(c.group.findIndex((x) => x.me) + 1)} ${T(FL_I18N.L("FUTBOL_IN_THE_GROUP"))}`;
      } else if (win) {
        c.koIndex++;
        if (c.koIndex >= koList.length) { finished = true; c.done = true; c.champion = true; line = `${T(FL_I18N.L("FUTBOL_CHAMPIONS"))} ${me.name} ${T(FL_I18N.L("FUTBOL_WIN_THE"))} ${c.name}.`; }
        else line = `${T(FL_I18N.L("FUTBOL_THROUGH_TO_THE"))} ${koList[c.koIndex] === "final" ? T("final") : koList[c.koIndex] === "sf" ? T("semi-final") : T("quarter-final")}.`;
      } else { finished = true; c.done = true; line = T(FL_I18N.L("FUTBOL_KNOCKED_OUT_THE_DREAM_ENDS")) ; }
      if (finished) natFinish(f, c, stageName);
      const rows = [
        [T(FL_I18N.L("BASKETBALL_RESULT")), `${me.name} ${ga}-${gb} ${opp.name}${pens !== null ? ` (${pens ? T("pens: won") : T("pens: lost")})` : ""}`],
        [T(FL_I18N.L("JOBS_AND_YOU")), r.starter ? `${r.myG} ${T("goals")} · ${r.myA} ${T("assists")}` : T(FL_I18N.L("FUTBOL_USED_AS_A_SUBSTITUTE"))],
      ];
      if (c.stage === "group" && !c.done) c.group.forEach((x, i) => rows.push([`${i + 1}. ${x.name}${x.me ? ` (${T(FL_I18N.L("JOBS_AND_YOU"))})` : ""}`, `${x.pts} ${T("pts")} · ${x.gf}:${x.ga}`]));
      playSnd(win || ga > gb ? "ding" : ga === gb ? "ding" : "buzzer");
      card({
        tag: T(FL_I18N.L("FUTBOL_NATIONAL_TEAM")), iconSrc: flagFor(f), title: `${stageName}`, lead: `${line}${c.done ? "" : ` ${T(FL_I18N.L("FUTBOL_PRESS_1_WEEK_FOR_THE"))}`}`, rows, ok: () => {},
      });
      };
      if (c.stage !== "group" && ga === gb) {
        penaltyShootout(f, me.name, opp.name, me.power, opp.power, (won) => {
          pens = won;
          settle();
        });
      } else settle();
    };
    card({
      tag: T(FL_I18N.L("FUTBOL_NATIONAL_TEAM")), iconSrc: flagFor(f), title: `${stageName}: ${me.name} ${T("vs")} ${opp.name}`,
      lead: `${c.bench && c.rounds < 2 ? `${T(FL_I18N.L("FUTBOL_YOU_ARE_ON_THE_BENCH_2"))} ` : ""}${T(FL_I18N.L("FUTBOL_MATCHDAY_HOW_DO_YOU_WANT"))}`,
      rows: [[T(FL_I18N.L("FUTBOL_TOURNAMENT")), c.name], [T(FL_I18N.L("PENALTY_OPPONENT")), `${opp.name}`], [T(FL_I18N.L("RELATIONSHIPS_AND_FITNESS")), `${Math.round(f.fit)}%`]],
      choices: [
        [T(FL_I18N.L("FUTBOL_PLAY_FOR_THE_TEAM")), () => play("team")],
        [T(FL_I18N.L("FUTBOL_TAKE_THE_GAME_BY_THE")), () => play("lead")],
        [T(FL_I18N.L("ACTING_PLAY_IT_SAFE")), () => play("safe")],
      ],
    });
  }

  function natFinish(f, c, stageName) {
    const nat = f.nat;
    nat.caps += Math.max(1, c.rounds);
    nat.goals += c.goals;
    f.fame = clampN(f.fame + (c.champion ? 16 : 5) + c.prestige, 0, 100);
    f.hype = clampN(f.hype + (c.champion ? 12 : 4), 0, 100);
    const result = c.champion ? `${T(FL_I18N.L("FUTBOL_WON_THE"))} ${c.name}` : `${T(FL_I18N.L("FUTBOL_ELIMINATED_IN_THE"))} ${c.stage === "group" ? T(FL_I18N.L("FUTBOL_GROUP_STAGE")) : stageName}`;
    nat.hist.push({ y: year(), t: c.name, r: result, g: c.goals });
    if (nat.hist.length > 16) nat.hist.shift();
    sayIt(c.champion ? FL_I18N.L("FUTBOL_I_WON_THE_WITH_MY", { NAME: c.name }) : FL_I18N.L("FUTBOL_MY_ENDED_IN_THE", { NAME: c.name, TO_LOWER_CASE: (c.stage === "group" ? FL_I18N.L("FUTBOL_GROUP_STAGE_2") : stageName).toLowerCase() }));
    if (c.champion) {
      addTrophy(f, `${bornName() || T(FL_I18N.L("FUTBOL_NATIONAL_TEAM"))} · ${c.name}`, "nation", flagFor(f), T(FL_I18N.L("FUTBOL_NATIONAL_TEAM")));
      if (c.goals >= 4 && rnd() < 0.6) addTrophy(f, FL_I18N.L("FUTBOL_GOLDEN_BOOT", { NAME: c.name }), "individual", E("1f3c5"), T(FL_I18N.L("FUTBOL_NATIONAL_TEAM")));
      if (c.goals + c.assists >= 5 && rnd() < 0.45) addTrophy(f, FL_I18N.L("FUTBOL_GOLDEN_BALL", { NAME: c.name }), "individual", E("1f3c6"), T(FL_I18N.L("FUTBOL_NATIONAL_TEAM")));
    }
    f.natDone = year();
    setTimeout(() => {
      f.natCup = null;
      window.FL_FUT_SYNC && FL_FUT_SYNC();
      noticeIt(T(FL_I18N.L("FUTBOL_NATIONAL_TEAM")), T(FL_I18N.L("FUTBOL_THE_TOURNAMENT_IS_OVER_AGE")), null, true);
    }, 300);
  }

  // ------------------------------------------------------------------ youth season
  function simulateYouth(f) {
    const P = posOf(f);
    const score = clampN(f.skill * 0.52 + f.fit * 0.22 + f.form * 0.16 + f.coachRel * 0.1 + ri(0, 12), 0, 100);
    const apps = ri(16, 28);
    const goals = P.gk ? 0 : Math.max(0, Math.round(apps * (0.08 + f.skill / 300) * P.goal + ri(-2, 4)));
    const assists = P.gk ? 0 : Math.max(0, Math.round(apps * (0.05 + f.skill / 420) * P.assist + ri(-2, 3)));
    const rating = Math.round(clampN(5.8 + (score - 55) / 28 + rnd() * 0.8, 4.5, 9.8) * 10) / 10;
    const growth = score >= 82 ? ri(2, 4) : score >= 68 ? ri(1, 3) : score >= 55 ? ri(0, 2) : -1;
    f.skill = clampN(f.skill + growth, 1, 99);
    f.fit = clampN(f.fit + (score >= 65 ? ri(0, 3) : -1), 1, 99);
    f.form = clampN(f.form + ri(-3, 5), 0, 100);
    f.fame = clampN(f.fame + (score >= 86 ? ri(1, 3) : 0), 0, 100);
    f.lastYouth = { year: year(), score, apps, goals, assists, rating, growth };
    f.history.push({ y: year(), club: f.club ? f.club.name : FL_I18N.L("FUTBOL_YOUTH"), league: T(FL_I18N.L("FUTBOL_YOUTH")), pos: "—", apps, goals, assists, rating, youth: true });
    if (f.history.length > 90) f.history.shift();
    if (score >= 90 && !hasTrophy(f, T(FL_I18N.L("FUTBOL_YOUTH_MVP")), year())) {
      addTrophy(f, T(FL_I18N.L("FUTBOL_YOUTH_MVP")), "individual", E("1f3c5"), f.club ? f.club.name : T(FL_I18N.L("FUTBOL_YOUTH")));
      f.highlights.push(T(FL_I18N.L("FUTBOL_NAMED_YOUTH_MVP_OF_THE")));
    }
    return f.lastYouth;
  }

  // ------------------------------------------------------------------ league tables
  function tableGoals(attack, defence) {
    const x = clampN(0.55 + (attack - defence) / 24, -0.9, 3.8);
    return Math.max(0, Math.round(x + rnd() * 1.9 - 0.55));
  }

  function ensureTables(f) {
    if (!f.tables || typeof f.tables !== "object") f.tables = {};
    return f.tables;
  }

  function buildLeagueTable(l, division, y, f) {
    const div = division || 1;
    const tables = ensureTables(f);
    const key = `${l.id}:${div}:${y}`;
    if (tables[key]) return tables[key];
    const clubs = div === 2 ? secondDivisionOf(l) : l.clubs.slice();
    const rows = clubs.map((c) => ({
      id: String(c.id || c.name),
      name: String(c.name),
      logo: c.logo || (div === 2 ? l.tier2Logo : l.logo) || "",
      rep: c.rep,
      p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0,
    }));
    for (let i = 0; i < rows.length; i++) {
      for (let j = i + 1; j < rows.length; j++) {
        for (let leg = 0; leg < 2; leg++) {
          const a = leg ? rows[j] : rows[i];
          const b = leg ? rows[i] : rows[j];
          const ga = tableGoals(a.rep + 2.5, b.rep);
          const gb = tableGoals(b.rep, a.rep + 2.5);
          a.p++; b.p++;
          a.gf += ga; a.ga += gb;
          b.gf += gb; b.ga += ga;
          if (ga > gb) { a.w++; b.l++; a.pts += 3; }
          else if (gb > ga) { b.w++; a.l++; b.pts += 3; }
          else { a.d++; b.d++; a.pts++; b.pts++; }
        }
      }
    }
    rows.sort((a, b) => b.pts - a.pts || b.gf - b.ga - (a.gf - a.ga) || b.gf - a.gf || a.name.localeCompare(b.name));
    const table = {
      y,
      league: div === 2 ? l.tier2Name || `${l.name} 2` : l.name,
      leagueId: l.id,
      division: div,
      logo: div === 2 ? l.tier2Logo || l.logo || "" : l.logo || "",
      rows,
    };
    tables[key] = table;
    return table;
  }

  function currentTable(f) {
    const l = f.club && leagueById(f.club.lId);
    if (!l) return null;
    return buildLeagueTable(l, (f.club && f.club.division) || 1, year(), f);
  }

  // ------------------------------------------------------------------ squads
  const STARS = {
    "manchester-city": [[FL_I18N.L("FUTBOL_ERLING_HAALAND"), "ST", 92], [FL_I18N.L("FUTBOL_RODRI"), "CDM", 91], [FL_I18N.L("FUTBOL_PHIL_FODEN"), "CAM", 88], [FL_I18N.L("FUTBOL_BERNARDO_SILVA"), "CM", 87], [FL_I18N.L("FUTBOL_RU_BEN_DIAS"), "CB", 88], [FL_I18N.L("FUTBOL_JOS_KO_GVARDIOL"), "LB", 85]],
    "manchester-united": [[FL_I18N.L("FUTBOL_BRUNO_FERNANDES"), "CAM", 88], [FL_I18N.L("FUTBOL_KOBBIE_MAINOO"), "CM", 82], [FL_I18N.L("FUTBOL_LISANDRO_MARTI_NEZ"), "CB", 84], [FL_I18N.L("FUTBOL_ANDRE_ONANA"), "GK", 82], [FL_I18N.L("FUTBOL_RASMUS_H_JLUND"), "ST", 81], [FL_I18N.L("FUTBOL_MASON_MOUNT"), "CM", 79]],
    "liverpool": [[FL_I18N.L("FUTBOL_MOHAMED_SALAH"), "RW", 90], [FL_I18N.L("FUTBOL_VIRGIL_VAN_DIJK"), "CB", 89], [FL_I18N.L("FUTBOL_ALISSON"), "GK", 89], [FL_I18N.L("FUTBOL_DOMINIK_SZOBOSZLAI"), "CM", 84], [FL_I18N.L("FUTBOL_ALEXIS_MAC_ALLISTER"), "CM", 85], [FL_I18N.L("FUTBOL_LUIS_DI_AZ"), "LW", 86]],
    "arsenal": [[FL_I18N.L("FUTBOL_BUKAYO_SAKA"), "RW", 88], [FL_I18N.L("FUTBOL_MARTIN_DEGAARD"), "CAM", 88], [FL_I18N.L("FUTBOL_DECLAN_RICE"), "CDM", 87], [FL_I18N.L("FUTBOL_WILLIAM_SALIBA"), "CB", 86], [FL_I18N.L("FUTBOL_GABRIEL_MAGALHA_ES"), "CB", 85], [FL_I18N.L("FUTBOL_KAI_HAVERTZ"), "ST", 83]],
    "chelsea": [[FL_I18N.L("FUTBOL_COLE_PALMER"), "CAM", 88], [FL_I18N.L("FUTBOL_ENZO_FERNA_NDEZ"), "CM", 84], [FL_I18N.L("FUTBOL_MOISE_S_CAICEDO"), "CDM", 84], [FL_I18N.L("FUTBOL_REECE_JAMES"), "RB", 84], [FL_I18N.L("FUTBOL_NICOLAS_JACKSON"), "ST", 80], [FL_I18N.L("FUTBOL_MARC_CUCURELLA"), "LB", 81]],
    "real-madrid": [[FL_I18N.L("FUTBOL_KYLIAN_MBAPPE"), "ST", 92], [FL_I18N.L("FUTBOL_VINI_CIUS_JU_NIOR"), "LW", 91], [FL_I18N.L("FUTBOL_JUDE_BELLINGHAM"), "CAM", 90], [FL_I18N.L("FUTBOL_RODRYGO"), "RW", 86], [FL_I18N.L("FUTBOL_THIBAUT_COURTOIS"), "GK", 89], [FL_I18N.L("FUTBOL_FEDERICO_VALVERDE"), "CM", 87]],
    "barcelona": [[FL_I18N.L("FUTBOL_LAMINE_YAMAL"), "RW", 88], [FL_I18N.L("FUTBOL_PEDRI"), "CM", 87], [FL_I18N.L("FUTBOL_ROBERT_LEWANDOWSKI"), "ST", 87], [FL_I18N.L("FUTBOL_RAPHINHA"), "LW", 86], [FL_I18N.L("FUTBOL_GAVI"), "CM", 84], [FL_I18N.L("FUTBOL_MARC_ANDRE_TER_STEGEN"), "GK", 87]],
    "atletico-madrid": [[FL_I18N.L("FUTBOL_ANTOINE_GRIEZMANN"), "CAM", 86], [FL_I18N.L("FUTBOL_JULIA_N_A_LVAREZ"), "ST", 85], [FL_I18N.L("FUTBOL_JAN_OBLAK"), "GK", 87], [FL_I18N.L("FUTBOL_KOKE"), "CM", 82], [FL_I18N.L("FUTBOL_SAMUEL_LINO"), "LW", 80], [FL_I18N.L("FUTBOL_JOSE_MARI_A_GIME_NEZ"), "CB", 83]],
    "bayern-munchen": [[FL_I18N.L("FUTBOL_HARRY_KANE"), "ST", 89], [FL_I18N.L("FUTBOL_JAMAL_MUSIALA"), "CAM", 87], [FL_I18N.L("FUTBOL_JOSHUA_KIMMICH"), "CM", 86], [FL_I18N.L("FUTBOL_MANUEL_NEUER"), "GK", 86], [FL_I18N.L("FUTBOL_LEROY_SANE"), "RW", 84], [FL_I18N.L("FUTBOL_ALPHONSO_DAVIES"), "LB", 84]],
    "borussia-dortmund": [[FL_I18N.L("FUTBOL_JULIAN_BRANDT"), "CAM", 83], [FL_I18N.L("FUTBOL_KARIM_ADEYEMI"), "LW", 80], [FL_I18N.L("FUTBOL_GREGOR_KOBEL"), "GK", 85], [FL_I18N.L("FUTBOL_SERHOU_GUIRASSY"), "ST", 83], [FL_I18N.L("FUTBOL_NICO_SCHLOTTERBECK"), "CB", 82], [FL_I18N.L("FUTBOL_MARCEL_SABITZER"), "CM", 80]],
    "paris-saint-germain": [[FL_I18N.L("FUTBOL_OUSMANE_DEMBE_LE"), "RW", 86], [FL_I18N.L("FUTBOL_GIANLUIGI_DONNARUMMA"), "GK", 87], [FL_I18N.L("FUTBOL_ACHRAF_HAKIMI"), "RB", 85], [FL_I18N.L("FUTBOL_VITINHA"), "CM", 84], [FL_I18N.L("FUTBOL_KHVICHA_KVARATSKHELIA"), "LW", 86], [FL_I18N.L("FUTBOL_MARQUINHOS"), "CB", 84]],
    "inter": [[FL_I18N.L("FUTBOL_LAUTARO_MARTI_NEZ"), "ST", 88], [FL_I18N.L("FUTBOL_NICOLO_BARELLA"), "CM", 86], [FL_I18N.L("FUTBOL_ALESSANDRO_BASTONI"), "CB", 85], [FL_I18N.L("FUTBOL_YANN_SOMMER"), "GK", 83], [FL_I18N.L("FUTBOL_MARCUS_THURAM"), "ST", 83], [FL_I18N.L("FUTBOL_HAKAN_C_ALHANOG_LU"), "CDM", 85]],
    "milan": [[FL_I18N.L("FUTBOL_RAFAEL_LEA_O"), "LW", 86], [FL_I18N.L("FUTBOL_MIKE_MAIGNAN"), "GK", 86], [FL_I18N.L("FUTBOL_THEO_HERNA_NDEZ"), "LB", 85], [FL_I18N.L("FUTBOL_CHRISTIAN_PULISIC"), "RW", 82], [FL_I18N.L("FUTBOL_TIJJANI_REIJNDERS"), "CM", 82], [FL_I18N.L("FUTBOL_FIKAYO_TOMORI"), "CB", 82]],
    "juventus": [[FL_I18N.L("FUTBOL_DUS_AN_VLAHOVIC"), "ST", 83], [FL_I18N.L("FUTBOL_KENAN_Y_LD_Z"), "CAM", 81], [FL_I18N.L("FUTBOL_GLEISON_BREMER"), "CB", 84], [FL_I18N.L("FUTBOL_MICHELE_DI_GREGORIO"), "GK", 80], [FL_I18N.L("FUTBOL_MANUEL_LOCATELLI"), "CM", 81], [FL_I18N.L("FUTBOL_ANDREA_CAMBIASO"), "LB", 80]],
    "napoli": [[FL_I18N.L("FUTBOL_ROMELU_LUKAKU"), "ST", 84], [FL_I18N.L("FUTBOL_GIOVANNI_DI_LORENZO"), "RB", 83], [FL_I18N.L("FUTBOL_ALEX_MERET"), "GK", 80], [FL_I18N.L("FUTBOL_ANDRE_FRANK_ZAMBO_ANGUISSA"), "CM", 82], [FL_I18N.L("FUTBOL_ALESSANDRO_BUONGIORNO"), "CB", 82], [FL_I18N.L("FUTBOL_MATTEO_POLITANO"), "RW", 80]],
    "benfica": [[FL_I18N.L("FUTBOL_A_NGEL_DI_MARI_A"), "RW", 83], [FL_I18N.L("FUTBOL_NICOLA_S_OTAMENDI"), "CB", 81], [FL_I18N.L("FUTBOL_ANATOLIY_TRUBIN"), "GK", 80], [FL_I18N.L("FUTBOL_FREDRIK_AURSNES"), "CM", 79], [FL_I18N.L("FUTBOL_VANGELIS_PAVLIDIS"), "ST", 79]],
    "sporting-cp": [[FL_I18N.L("FUTBOL_VIKTOR_GYO_KERES"), "ST", 85], [FL_I18N.L("FUTBOL_PEDRO_GONC_ALVES"), "CAM", 82], [FL_I18N.L("FUTBOL_MORTEN_HJULMAND"), "CDM", 80], [FL_I18N.L("FUTBOL_GONC_ALO_INA_CIO"), "CB", 80], [FL_I18N.L("FUTBOL_RUI_SILVA"), "GK", 79]],
    "ajax": [[FL_I18N.L("FUTBOL_JORDAN_HENDERSON"), "CM", 78], [FL_I18N.L("FUTBOL_KENNETH_TAYLOR"), "CM", 78], [FL_I18N.L("FUTBOL_JORREL_HATO"), "CB", 79], [FL_I18N.L("FUTBOL_REMKO_PASVEER"), "GK", 75], [FL_I18N.L("FUTBOL_BERTRAND_TRAORE"), "RW", 77]],
  };

  const SQUAD_FIRST = [FL_I18N.L("FUTBOL_LUCAS"), FL_I18N.L("MAFIA_MATEO"), FL_I18N.L("MAFIA_DIEGO"), "Andrés", FL_I18N.L("FUTBOL_THIAGO"), FL_I18N.L("CHURCH_RAFAEL"), FL_I18N.L("22B_NIGHTLIFE_BRUNO"), FL_I18N.L("CRIME_AND_LEON"), FL_I18N.L("FUTBOL_DATA_MILAN"), FL_I18N.L("DIRECTOR_DATA_NOAH"), FL_I18N.L("FUTBOL_ETHAN"), FL_I18N.L("LANDLORD_OMAR"), FL_I18N.L("FUTBOL_YOUSSEF"), FL_I18N.L("MAFIA_IVAN"), FL_I18N.L("SPIRITS_AND_MARCO"), FL_I18N.L("CHURCH_PAULO"), FL_I18N.L("FUTBOL_SAMIR"), FL_I18N.L("FUTBOL_KABIR"), FL_I18N.L("FIGHTER_JONAS"), FL_I18N.L("FUTBOL_LUKA")];
  const SQUAD_LAST = [FL_I18N.L("CHURCH_SILVA"), FL_I18N.L("CHURCH_COSTA"), FL_I18N.L("FUTBOL_MENDES"), "García", "Fernández", FL_I18N.L("CHURCH_ROSSI"), FL_I18N.L("CHURCH_BIANCHI"), "Müller", FL_I18N.L("BUSINESSES_AND_SCHMIDT"), FL_I18N.L("LANDLORD_DUBOIS"), FL_I18N.L("CHURCH_MARTIN"), FL_I18N.L("BUSINESSES_AND_SMITH"), FL_I18N.L("BUSINESSES_AND_BROWN"), FL_I18N.L("FUTBOL_WILLIAMS"), "Kovač", "Petrović", FL_I18N.L("FUTBOL_DIALLO"), "Traoré", FL_I18N.L("CHURCH_NAKAMURA"), FL_I18N.L("CHURCH_HADDAD")];
  const SQUAD_POS = ["GK", "CB", "CB", "LB", "RB", "CDM", "CM", "CM", "CAM", "LW", "RW", "ST", "ST", "CB", "CM", "LW"];

  const CONT_KO = ["r16", "qf", "sf", "final"];

  function contOpponent(f, minRep) {
    const pool = ALL_CLUBS.filter(
      (x) => x.division === 1 && x.c.rep >= (minRep || 70) && x.l.rep >= 80 && (!f.club || x.c.name !== f.club.name),
    );
    const x = pick(pool.length ? pool : ALL_CLUBS);
    return {
      name: x.c.name,
      logo: x.c.logo || x.l.logo || "",
      power: clampN(x.c.rep + ri(-3, 4), 55, 96),
      me: false,
      p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0,
    };
  }

  function makeContinental(f) {
    const me = {
      name: f.club ? f.club.name : T(FL_I18N.L("FUTBOL_YOUR_CLUB")),
      logo: (f.club && f.club.logo) || "",
      power: Math.round(((f.club ? f.club.rep : 60) + f.skill) / 2 + (f.form - 50) / 8),
      me: true,
      p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0,
    };
    const group = [me];
    let guard = 0;
    while (group.length < 4 && guard++ < 40) {
      const o = contOpponent(f, 82);
      if (group.some((r) => r.name === o.name)) continue;
      group.push(o);
    }
    return {
      name: (f.club && f.club.continental) || T(FL_I18N.L("FUTBOL_CONTINENTAL_CUP")),
      year: year(),
      stage: "group",
      week: 0,
      group,
      order: group.slice(),
      koIndex: 0,
      results: [],
      done: false,
      champion: false,
    };
  }

  function contSort(rows) {
    rows.sort((a, b) => b.pts - a.pts || b.gf - b.ga - (a.gf - a.ga) || b.gf - a.gf || a.name.localeCompare(b.name));
  }

  function contMatch(f, c, a, b) {
    const ga = tableGoals(a.power + 2, b.power);
    const gb = tableGoals(b.power, a.power + 2);
    a.p++; b.p++;
    a.gf += ga; a.ga += gb;
    b.gf += gb; b.ga += ga;
    if (ga > gb) { a.w++; b.l++; a.pts += 3; }
    else if (gb > ga) { b.w++; a.l++; b.pts += 3; }
    else { a.d++; b.d++; a.pts++; b.pts++; }
    return [ga, gb];
  }

  // [mod] How many decisions each continental match has: 3 in the group, 4 in the quarter-finals, 6 in semis and final.
  const CONT_MOMENTS = { group: 3, r16: 3, qf: 4, sf: 6, final: 6 };
  const contStageLabel = (st) => (st === "final" ? T(FL_I18N.L("DIRECTOR_DATA_FINAL")) : st === "sf" ? T("Semi-final") : st === "qf" ? T("Quarter-final") : T(FL_I18N.L("FUTBOL_ROUND_OF_16")));

  // The match you are about to play (kept in f.cont.cur so the opponent does not change if you look at it twice).
  function contFixture(f) {
    const c = f.cont;
    if (!c || c.done) return null;
    const me = c.group.find((r) => r.me);
    if (!me) return null;
    c.results = c.results || [];
    if (c.stage === "group") {
      const order = c.order && c.order.length ? c.order : c.group;
      const others = order.filter((r) => !r.me);
      const opp = others[Math.min(c.week, others.length - 1)];
      return { c, me, opp, others, group: true, stage: "group", n: CONT_MOMENTS.group, label: `${T(FL_I18N.L("FUTBOL_GROUP_STAGE"))} · ${T(FL_I18N.L("RELATIONSHIPS_AND_MATCH"))} ${Math.min(3, c.week + 1)}/3` };
    }
    const stage = CONT_KO[c.koIndex] || "final";
    if (!c.cur || c.cur.stage !== stage) {
      const minRep = stage === "final" ? 88 : stage === "sf" ? 85 : stage === "qf" ? 81 : 76;
      c.cur = { stage, opp: contOpponent(f, minRep) };
    }
    return { c, me, opp: c.cur.opp, group: false, stage, n: CONT_MOMENTS[stage] || 6, label: contStageLabel(stage) };
  }

  // Applies a finished match (the score you played) to the table / bracket.
  function contSettle(f, fx, ga, gb, pens) {
    const { c, me, opp } = fx;
    if (fx.group) {
      me.p++; opp.p++;
      me.gf += ga; me.ga += gb;
      opp.gf += gb; opp.ga += ga;
      if (ga > gb) { me.w++; opp.l++; me.pts += 3; }
      else if (gb > ga) { opp.w++; me.l++; opp.pts += 3; }
      else { me.d++; opp.d++; me.pts++; opp.pts++; }
      const rest = fx.others.filter((r) => r !== opp);
      if (rest.length >= 2) contMatch(f, c, rest[0], rest[1]);
      c.week++;
      c.results.push(`${T(FL_I18N.L("JOBS_AND_GROUP"))} · ${me.name} ${ga}-${gb} ${opp.name}`);
      contSort(c.group);
      const pos = c.group.findIndex((r) => r.me) + 1;
      if (c.week >= 3) {
        if (pos <= 2) {
          c.stage = "r16";
          c.koIndex = 0;
        } else {
          c.done = true;
          c.eliminated = true;
        }
      }
      return { ga, gb, opp: opp.name, pos, group: true, done: c.done };
    }
    const stage = fx.stage;
    const win = ga > gb || pens === true;
    c.results.push(`${stage === "final" ? T(FL_I18N.L("DIRECTOR_DATA_FINAL")) : stage.toUpperCase()} · ${me.name} ${ga}-${gb}${pens !== null && pens !== undefined ? (pens ? ` (${T(FL_I18N.L("FUTBOL_WON_ON_PENALTIES"))})` : ` (${T(FL_I18N.L("FUTBOL_LOST_ON_PENALTIES"))})`) : ""} ${opp.name}`);
    c.cur = null;
    if (win) {
      c.koIndex++;
      if (c.koIndex >= CONT_KO.length) {
        c.done = true;
        c.champion = true;
        addTrophy(f, c.name, "continental", f.club.logo, f.club.name);
        state.money = (Number(state.money) || 0) + 8000000;
        playSnd("chaChing");
        sayIt(FL_I18N.L("FUTBOL_WE_WON_THE", { NAME: c.name }));
      }
    } else {
      c.done = true;
      c.eliminated = true;
    }
    return { ga, gb, opp: opp.name, stage, pens: pens === undefined ? null : pens, win, champion: c.champion, done: c.done };
  }

  // Quick simulation (kept for old saves that left a run unfinished, and as a fallback).
  function contPlay(f) {
    const fx = contFixture(f);
    if (!fx) return null;
    const { me, opp } = fx;
    const ga = tableGoals(me.power + 2, opp.power);
    const gb = tableGoals(opp.power, me.power + 2);
    const pens = !fx.group && ga === gb ? rnd() < 0.5 : null;
    return contSettle(f, fx, ga, gb, pens);
  }

  // You play the match: decisions, penalties and free kicks, then the table / bracket moves.
  function contMatchStep(f, after) {
    const fx = contFixture(f);
    if (!fx) return;
    const { c, me, opp } = fx;
    keyMatchStep(f, {
      tag: `${c.name} · ${fx.label}`,
      name: c.name,
      opp: { name: opp.name, rep: opp.power, logo: opp.logo },
      lead: `${T(FL_I18N.L("FUTBOL_MATCHDAY"))} ${fx.n} ${T(FL_I18N.L("FUTBOL_KEY_MOMENTS_WILL_DECIDE_IT"))}`,
      n: fx.n,
      variety: true,
      group: fx.group,
      onFinish: (r, next) => {
        const koPens = !fx.group && r.pens ? r.res === "win" : null;
        const out = contSettle(f, fx, r.my, r.op, koPens);
        const win = r.res === "win";
        const eff = applyEffects(f, win ? { fame: fx.stage === "final" ? 5 : 2, form: 4, club: 3, hype: 3 } : r.res === "draw" ? { form: 1 } : { form: -4, club: -2, hype: -2 });
        playSnd(win || r.res === "draw" ? "ding" : "buzzer");
        sayIt(`${c.name}: ${me.name} ${r.my}-${r.op} ${opp.name}${koPens !== null ? (koPens ? FL_I18N.L("FUTBOL_WON_ON_PENALTIES_2") : FL_I18N.L("FUTBOL_LOST_ON_PENALTIES_2")) : ""}.`);
        const pos = c.group.findIndex((x) => x.me) + 1;
        let line;
        if (c.done && c.champion) line = T(FL_I18N.L("FUTBOL_CHAMPIONS_THE_TROPHY_IS_YOURS"));
        else if (c.done && fx.group) line = `${T(FL_I18N.L("FUTBOL_YOU_FINISHED"))} ${ordinal(pos)}. ${T(FL_I18N.L("FUTBOL_THE_GROUP_STAGE_IS_THE"))}`;
        else if (c.done) line = T(FL_I18N.L("FUTBOL_KNOCKED_OUT_THERE_IS_ALWAYS"));
        else if (fx.group) line = c.week >= 3 ? `${T(FL_I18N.L("FUTBOL_YOU_FINISHED"))} ${ordinal(pos)} ${T(FL_I18N.L("FUTBOL_IN_THE_GROUP_AND_GO"))}` : `${T(FL_I18N.L("FUTBOL_YOU_ARE"))} ${ordinal(pos)} ${T(FL_I18N.L("FUTBOL_IN_THE_GROUP"))}`;
        else line = `${T(FL_I18N.L("FUTBOL_THROUGH_TO_THE"))} ${contStageLabel(CONT_KO[c.koIndex]).toLowerCase()}.`;
        const rows = [
          [T(FL_I18N.L("BASKETBALL_RESULT")), `${me.name} ${r.my}-${r.op} ${opp.name}${koPens !== null ? ` (${koPens ? T("pens: won") : T("pens: lost")})` : ""}`],
          [T(FL_I18N.L("FUTBOL_YOUR_GOALS")), String(r.goals)],
          [T(FL_I18N.L("FUTBOL_YOUR_ASSISTS")), String(r.assists)],
        ];
        if (fx.group && !c.done) c.group.forEach((x, i) => rows.push([`${i + 1}. ${x.name}${x.me ? ` (${T(FL_I18N.L("JOBS_AND_YOU"))})` : ""}`, `${x.pts} ${T("pts")} · ${x.gf}:${x.ga}`]));
        rows.push(...eff);
        card({
          tag: c.name, iconSrc: (f.club && f.club.logo) || ICON, title: c.done ? (c.champion ? T(FL_I18N.L("BASKETBALL_CHAMPIONS")) : T(FL_I18N.L("FUTBOL_ELIMINATED"))) : fx.label,
          lead: `${line}${c.done ? ` ${T(FL_I18N.L("FUTBOL_AGE_UP_IS_UNLOCKED_AGAIN"))}` : ` ${T(FL_I18N.L("FUTBOL_PRESS_1_WEEK_FOR_THE"))}`}`, rows,
          ok: () => { if (window.FL_FUT_SYNC) FL_FUT_SYNC(); next(); if (after) after(); },
        });
      },
    })(() => {});
  }

  function contScreen(f) {
    const c = f.cont;
    if (!c) {
      card({
        iconSrc: E("1f3c6"),
        title: T(FL_I18N.L("FUTBOL_CONTINENTAL_CUP")),
        lead: T(FL_I18N.L("FUTBOL_FINISH_IN_THE_TOP_FOUR")),
        rows: [[T(FL_I18N.L("FUTBOL_LAST_SEASON")), f.lastSeason ? `${ordinal(f.lastSeason.position)}` : T(FL_I18N.L("FUTBOL_NO_SEASON_YET"))], [T(FL_I18N.L("FUTBOL_QUALIFIED")), f.qualified ? T(FL_I18N.L("WAR_AND_YES")) : T(FL_I18N.L("ACCOUNT_MARKET_NOT_YET"))]],
        ok: () => openFutbol(),
      });
      return;
    }
    const me = c.group.find((r) => r.me);
    const pos = c.group.findIndex((r) => r.me) + 1;
    const stageName =
      c.stage === "group"
        ? `${T(FL_I18N.L("FUTBOL_GROUP_STAGE"))} · ${T(FL_I18N.L("RELATIONSHIPS_AND_MATCH"))} ${Math.min(3, c.week + 1)}/3`
        : CONT_KO[c.koIndex] === "final"
          ? T(FL_I18N.L("DIRECTOR_DATA_FINAL"))
          : CONT_KO[c.koIndex] === "sf"
            ? T("Semi-final")
            : CONT_KO[c.koIndex] === "qf"
              ? T("Quarter-final")
              : T(FL_I18N.L("FUTBOL_ROUND_OF_16"));
    const rows = c.group
      .slice()
      .sort((a, b) => b.pts - a.pts || b.gf - b.ga - (a.gf - a.ga))
      .map((r, i) => [`${i + 1}. ${r.name}${r.me ? ` (${T(FL_I18N.L("JOBS_AND_YOU"))})` : ""}`, `${r.pts} ${T("pts")} · ${r.gf}:${r.ga}`]);
    const lead = c.done
      ? c.champion
        ? T(FL_I18N.L("FUTBOL_CHAMPIONS_OF_THE_CONTINENT_THE"))
        : T(FL_I18N.L("FUTBOL_KNOCKED_OUT_THERE_IS_ALWAYS"))
      : c.stage === "group"
        ? `${T(FL_I18N.L("FUTBOL_YOU_ARE"))} ${ordinal(pos)} ${T(FL_I18N.L("FUTBOL_IN_THE_GROUP_2"))}. ${T(FL_I18N.L("FUTBOL_TOP_TWO_ADVANCE_THREE_POINTS"))}`
        : `${T(FL_I18N.L("FUTBOL_WIN_OR_GO_HOME_ONE"))} ${T(FL_I18N.L("FUTBOL_PRESS_1_WEEK_OR_THE"))}`;
    const buttons = [];
    if (!c.done) buttons.push([T(FL_I18N.L("FUTBOL_PLAY_THIS_WEEK_S_MATCH")), () => contMatchStep(f, () => contScreen(f))]);
    buttons.push([T(FL_I18N.L("WAR_AND_BACK")), () => openFutbol()]);
    card({
      iconSrc: (f.club && f.club.logo) || E("1f3c6"),
      title: c.name,
      lead,
      rows: [[T(FL_I18N.L("PETS_PLUS_STAGE")), stageName], ...rows, ...(c.results || []).slice(-3).map((r) => [T(FL_I18N.L("BASKETBALL_RESULT")), r])],
      choices: buttons,
    });
  }

  function seededRandom(seed) {
    let t = seed >>> 0;
    return () => {
      t += 0x6d2b79f5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  function squadFor(f) {
    const club = f.club || { id: "free", name: T(FL_I18N.L("BASKETBALL_FREE_AGENT")), rep: 55 };
    const key = String(club.id || club.name);
    const seed = key.split("").reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
    const rng = seededRandom(seed);
    const out = [];
    const stars = STARS[club.id] || [];
    stars.forEach(([n, p, r]) => out.push({ name: n, pos: p, rating: r }));
    let guard = 0;
    while (out.length < 20 && guard++ < 100) {
      const name = `${SQUAD_FIRST[Math.floor(rng() * SQUAD_FIRST.length)]} ${SQUAD_LAST[Math.floor(rng() * SQUAD_LAST.length)]}`;
      if (out.some((p) => p.name === name)) continue;
      const pos = SQUAD_POS[Math.floor(rng() * SQUAD_POS.length)];
      const rating = clampN(Math.round((club.rep || 60) - 8 + rng() * 22), 45, 92);
      out.push({ name, pos, rating, generated: true });
    }
    out.sort((a, b) => b.rating - a.rating);
    const meName = `${state.first || ""} ${state.last || ""}`.trim() || T(FL_I18N.L("JOBS_AND_YOU"));
    out.unshift({ name: meName, pos: posName(f), rating: Math.round(f.skill), me: true });
    return out;
  }

  // ------------------------------------------------------------------ pro season
  function simulatePro(f) {
    const league = findLeagueOfClub(f.club) || LEAGUES[0];
    const P = posOf(f);
    const games = 38;
    const out = [];
    let playRate = clampN(0.22 + (f.skill - (f.club ? f.club.rep : 60) + 14) / 52 + (f.coachRel - 50) / 260, 0.1, 1); // [mod] the coach picks his players
    if (f.coachRel < 20) playRate *= 0.65; // frozen out
    if (f.loan) playRate = clampN(playRate + 0.3, 0.25, 1);
    if (f.injury) playRate *= 0.3;
    if (f.ban) playRate *= Math.max(0.15, 1 - f.ban / 9);
    const apps = Math.max(2, Math.round(games * playRate));

    const power = clubPower(f);
    let wins = 0;
    let draws = 0;
    let losses = 0;
    for (let i = 0; i < games; i++) {
      const opp = clampN((f.club ? f.club.rep : 60) + ri(-18, 18), 35, 99);
      const pWin = clampN(0.38 + (power - opp) / 100, 0.07, 0.86);
      const roll = rnd();
      if (roll < pWin) wins++;
      else if (roll < pWin + 0.24) draws++;
      else losses++;
    }
    const points = wins * 3 + draws;
    const gf = Math.max(0, wins * 2 + draws + ri(0, 12));
    const ga = Math.max(0, losses * 2 + draws + ri(0, 10));

    const table = currentTable(f);
    let position = 1;
    if (table) {
      const my = table.rows.find((r) => f.club && r.name === f.club.name);
      if (my) {
        my.p = wins + draws + losses;
        my.w = wins;
        my.d = draws;
        my.l = losses;
        my.gf = gf;
        my.ga = ga;
        my.pts = points;
        table.rows.sort((a, b) => b.pts - a.pts || b.gf - b.ga - (a.gf - a.ga) || b.gf - a.gf || a.name.localeCompare(b.name));
        position = table.rows.findIndex((r) => r.name === my.name) + 1;
      } else {
        position = 1 + table.rows.filter((r) => r.pts > points).length;
      }
      table.rows.forEach((r) => (r.me = f.club && r.name === f.club.name));
    }

    let goals = 0;
    let assists = 0;
    let cleanSheets = 0;
    if (P.gk) {
      cleanSheets = Math.round(apps * clampN(0.14 + ((f.club ? f.club.rep : 60) - 55) / 180, 0.08, 0.5));
      assists = Math.round(rnd() * 2);
    } else {
      goals = Math.max(0, Math.round(apps * (0.1 + f.skill / 300) * P.goal * (0.85 + f.form / 250) + ri(-2, 4) + (f.mods.atk || 0) * 0.3));
      assists = Math.max(0, Math.round(apps * (0.06 + f.skill / 400) * P.assist * (0.9 + f.form / 300) + ri(-2, 3) + (f.mods.def || 0) * 0.2));
    }
    const rating = Math.round(
      clampN(6.1 + (f.skill - 60) / 38 + (f.form - 50) / 190 + ((f.mods.atk || 0) + (f.mods.def || 0)) * 0.03 + rnd() * 0.5, 4.2, 10) * 10,
    ) / 10;

    // Domestic cup
    const cupNames = [T(FL_I18N.L("FUTBOL_THIRD_ROUND")), T(FL_I18N.L("FUTBOL_ROUND_OF_16")), T("Quarter-final"), T("Semi-final"), T(FL_I18N.L("DIRECTOR_DATA_FINAL"))];
    let cupWon = false;
    let cupRound = -1;
    for (let r = 0; r < cupNames.length; r++) {
      const opp = clampN((f.club ? f.club.rep : 60) + ri(-22, 16), 35, 98);
      const p = clampN(0.55 + (power - opp) / 110, 0.08, 0.9);
      if (rnd() >= p) {
        cupRound = r;
        break;
      }
      cupRound = r;
      if (r === cupNames.length - 1) cupWon = true;
    }
    const cupResult = cupWon ? `${T(FL_I18N.L("FUTBOL_WON_THE"))} ${f.club.cup}` : `${T(FL_I18N.L("FUTBOL_OUT_IN_THE"))} ${cupNames[Math.max(0, cupRound)]}`;

    // Continental: qualification is decided here, but the run is played week by week.
    const qualified = f.qualified || (f.lastSeason && f.lastSeason.qualified) || f.club.rep >= 87;
    let contWon = false;
    let contResult = T(FL_I18N.L("FUTBOL_DID_NOT_QUALIFY"));
    if (qualified) {
      f.cont = makeContinental(f);
      contResult = `${T(FL_I18N.L("FUTBOL_QUALIFIED_FOR_THE"))} ${f.club.continental} · ${T(FL_I18N.L("FUTBOL_EVERY_1_WEEK_IS_A"))}`;
    } else {
      f.cont = null;
    }

    // National team
    const natOut = [];
    const nat = simulateNational(f, natOut);

    // Awards
    const awards = [];
    const leagueWon = position === 1;
    if (leagueWon) {
      addTrophy(f, league.name, "club", f.club.lLogo || f.club.logo, f.club.name);
      awards.push(`${league.name} ${T("title")}`);
    }
    if (cupWon) {
      addTrophy(f, f.club.cup, "cup", f.club.cupLogo || f.club.logo, f.club.name);
      awards.push(f.club.cup);
    }
    if (contWon) {
      addTrophy(f, f.club.continental, "continental", f.club.logo, f.club.name);
      awards.push(f.club.continental);
    }
    if (!P.gk && goals >= 17 + ri(0, 8) && position <= 6 && rnd() < 0.62) {
      addTrophy(f, T(FL_I18N.L("FUTBOL_GOLDEN_BOOT_2")), "individual", E("1f3c5"), league.name);
      awards.push(T(FL_I18N.L("FUTBOL_GOLDEN_BOOT_2")));
    }
    if (P.gk && cleanSheets >= 13 && rnd() < 0.55) {
      addTrophy(f, T(FL_I18N.L("FUTBOL_GOLDEN_GLOVE")), "individual", E("1f9e4"), league.name);
      awards.push(T(FL_I18N.L("FUTBOL_GOLDEN_GLOVE")));
    }
    if (rating >= 8.25 && (leagueWon || cupWon || contWon) && rnd() < 0.45) {
      addTrophy(f, T(FL_I18N.L("FUTBOL_PLAYER_OF_THE_SEASON")), "individual", E("1f3c6"), league.name);
      awards.push(T(FL_I18N.L("FUTBOL_PLAYER_OF_THE_SEASON")));
    }
    if (state.age <= 21 && rating >= 7.5 && rnd() < 0.5) {
      addTrophy(f, T(FL_I18N.L("FUTBOL_YOUNG_PLAYER_OF_THE_SEASON")), "individual", E("1f31f"), league.name);
      awards.push(T(FL_I18N.L("FUTBOL_YOUNG_PLAYER_OF_THE_SEASON")));
    }
    if (state.age <= 21 && rating >= 8.0 && (leagueWon || contWon) && rnd() < 0.3) {
      addTrophy(f, T(FL_I18N.L("FUTBOL_KOPA_TROPHY")), "individual", E("1f3c6"), T(FL_I18N.L("FUTBOL_WORLD_FOOTBALL")));
      awards.push(T(FL_I18N.L("FUTBOL_KOPA_TROPHY")));
    }
    if (P.gk && rating >= 8.1 && cleanSheets >= 14 && rnd() < 0.3) {
      addTrophy(f, T(FL_I18N.L("FUTBOL_YASHIN_TROPHY")), "individual", E("1f9e4"), T(FL_I18N.L("FUTBOL_WORLD_FOOTBALL")));
      awards.push(T(FL_I18N.L("FUTBOL_YASHIN_TROPHY")));
    }
    if (rating >= 7.8 && rnd() < 0.4) {
      addTrophy(f, T(FL_I18N.L("FUTBOL_TEAM_OF_THE_SEASON")), "individual", E("1f4dc"), league.name);
      awards.push(T(FL_I18N.L("FUTBOL_TEAM_OF_THE_SEASON")));
    }
    const ballon =
      rating >= 8.55 &&
      goals + assists >= 30 &&
      (contWon || leagueWon) &&
      f.fame >= 76 &&
      state.age >= 20 &&
      state.age <= 34 &&
      rnd() < 0.32;
    if (ballon) {
      addTrophy(f, T(FL_I18N.L("FUTBOL_BALLON_D_OR")), "individual", E("1f3c6"), T(FL_I18N.L("FUTBOL_WORLD_FOOTBALL")));
      awards.push(T(FL_I18N.L("FUTBOL_BALLON_D_OR")));
      f.fame = clampN(f.fame + 14, 0, 100);
      sayIt(FL_I18N.L("FUTBOL_I_WON_THE_BALLON_D"));
      playSnd("achievement");
    }

    // Money
    const bonuses = goals * 3000 + assists * 1500 + apps * 900 + (leagueWon ? 150000 : 0) + (cupWon ? 90000 : 0) + (contWon ? 220000 : 0);
    const gross = (f.wage || 0) + bonuses;
    const net = Math.round(gross * 0.58);
    state.money = Math.max(0, (Number(state.money) || 0) + net);

    // Reputation / relationships
    f.fame = clampN(f.fame + (goals * 0.4 + assists * 0.2 + Math.max(0, rating - 6.6) * 3 + (leagueWon ? 4 : 0) + (contWon ? 6 : 0)) * 0.7 - (rating < 6 ? 1.5 : 0), 0, 100);
    f.hype = clampN(f.hype + Math.max(0, rating - 6.8) * 4 + goals * 0.3, 0, 100);
    f.coachRel = clampN(f.coachRel + (rating >= 7.3 ? ri(1, 4) : rating < 6.2 ? -ri(2, 5) : 0), 0, 100);
    f.clubRel = clampN(f.clubRel + (rating >= 7.3 ? ri(0, 3) : rating < 6.2 ? -ri(2, 4) : 0), 0, 100);
    f.form = clampN(rating * 10 - 10, 0, 100);

    // Injury / suspension recovery
    if (f.injury) {
      f.injury.weeks = Math.max(0, f.injury.weeks - 6);
      if (f.injury.weeks <= 0) {
        f.injury = null;
        out.push([T(FL_I18N.L("FAMILY_TREE_RECOVERY")), T(FL_I18N.L("FUTBOL_FINALLY_FIT_AGAIN"))]);
      } else {
        out.push([T(FL_I18N.L("BASKETBALL_INJURY")), `${f.injury.weeks} ${T(FL_I18N.L("FUTBOL_WEEKS_LEFT"))}`]);
      }
    }
    if (f.ban > 0) {
      f.ban = Math.max(0, f.ban - 5);
      if (f.ban > 0) out.push([T(FL_I18N.L("DRIFT_SUSPENSION")), `${f.ban} ${T(FL_I18N.L("FUTBOL_MATCHES_LEFT"))}`]);
    }

    // Age decline
    if (state.age >= 30) {
      const drop = state.age >= 35 ? ri(3, 5) : ri(1, 3);
      f.skill = clampN(f.skill - drop, 1, 99);
      f.fit = clampN(f.fit - ri(1, 4), 1, 99);
    }

    // Contract
    if (f.contract && f.contract.years > 0) f.contract.years--;
    f.qualified = position <= 4 || cupWon || (f.club.rep >= 85 && position <= 6);
    f.seasonNo = (f.seasonNo || 0) + 1;
    f.career.apps += apps;
    f.career.goals += goals;
    f.career.assists += assists;
    f.career.seasons += 1;

    const summary = {
      y: year(),
      club: f.club.name,
      league: league.name,
      position,
      points,
      wins,
      draws,
      losses,
      gf,
      ga,
      apps,
      goals,
      assists,
      cleanSheets,
      rating,
      cupResult,
      contResult,
      qualified,
      natOut,
      nat,
      awards,
      salary: net,
      expired: !f.contract || f.contract.years <= 0,
      ballon,
    };
    f.lastSeason = summary;
    f.history.push({
      y: year(),
      club: f.club.name,
      league: league.name,
      pos: ordinal(position),
      apps,
      goals,
      assists,
      rating,
    });
    if (f.history.length > 90) f.history.shift();
    return summary;
  }
  // ------------------------------------------------------------------ transfers
  function transferOffers(f, count) {
    return interestClubs(f, count || 3);
  }

  function joinClub(f, c) {
    f.club = c;
    f.wage = Math.round(wageFor(c, f.skill, f.fame) * (1 + f.fame / 220));
    f.contract = { wage: f.wage, years: 4, release: f.wage * 12 };
    f.clubRel = 55;
    f.coachRel = 55;
    f.hype = 0;
    f.joinedYear = year(); // [fix] the agent stops calling for two seasons
    f.clubTrack = c.name;
    f.loan = null;
    f.qualified = false;
    f.fame = clampN(f.fame + 3, 0, 100);
    state.money = Math.max(0, (Number(state.money) || 0) + Math.round(f.wage * 0.12));
    syncJob(f);
  }

  function retire(f, reason) {
    f.active = false;
    f.retired = true;
    f.retiredYear = year();
    f.pending = false;
    f.flowDone = true;
    clearFootballJob();
    sayIt(FL_I18N.L("FUTBOL_I_RETIRED_FROM_PROFESSIONAL_FOOTBALL"));
    const rows = [
      [T(FL_I18N.L("BASKETBALL_SEASONS")), String(f.career.seasons)],
      [T(FL_I18N.L("FUTBOL_APPEARANCES")), String(f.career.apps)],
      [T(FL_I18N.L("FUTBOL_GOALS")), String(f.career.goals)],
      [T(FL_I18N.L("FUTBOL_ASSISTS")), String(f.career.assists)],
      [T(FL_I18N.L("FUTBOL_TROPHIES")), String(f.trophies.length)],
    ];
    card({
      iconSrc: E("1f3c1"),
      title: T(FL_I18N.L("FAMILY_EVENTS_RETIRED")),
      lead: reason || T(FL_I18N.L("FUTBOL_THE_BOOTS_COME_OFF_THE")),
      rows,
      ok: () => {
        if (typeof openFutbol === "function") openFutbol();
      },
    });
  }

  // ------------------------------------------------------------------ [mod] welcome at a big club
  // Joining a big club (reputation 82+) always comes with a welcome, and it is never the same one: a stadium
  // presentation, an airport crowd, the press, the dressing room, a legend's shirt number, your old fans...
  // The league colours the scene (rain in England, flares in Italy, a barra in Argentina...).
  const WELCOME_FLAVOR = [
    [/premier|championship|efl/i, FL_I18N.L("FUTBOL_IT_IS_RAINING_OF_COURSE")],
    [/la ?liga|primera divisi|spanish/i, FL_I18N.L("FUTBOL_THE_SUN_THE_FLAGS_AND")],
    [/serie a|italian/i, FL_I18N.L("FUTBOL_FLARES_SCARVES_AND_THE_WHOLE")],
    [/bundesliga/i, FL_I18N.L("FUTBOL_A_WALL_OF_NOISE_FROM")],
    [/ligue 1|french/i, FL_I18N.L("FUTBOL_A_LOUD_STUBBORN_CROWD_THAT")],
    [/eredivisie|dutch/i, FL_I18N.L("FUTBOL_ORANGE_EVERYWHERE_AND_A_CROWD")],
    [/portug|primeira/i, FL_I18N.L("FUTBOL_DRUMS_FLAGS_AND_A_FAN")],
    [/brasil|brazil|argentin|liga profesional|libertad|uruguay|colombia|mexic|liga mx/i, FL_I18N.L("FUTBOL_DRUMS_BANNERS_AND_A_BARRA")],
    [/mls|major league|usa|united states/i, FL_I18N.L("FUTBOL_A_STAGE_SHOW_WITH_SMOKE")],
    [/saudi|pro league|arab/i, FL_I18N.L("FUTBOL_A_GLOSSY_CEREMONY_WITH_FIREWORKS")],
  ];
  const welcomeFlavor = (c) => {
    const n = `${c.lName || ""} ${c.name || ""}`;
    const hit = WELCOME_FLAVOR.find(([re]) => re.test(n));
    return hit ? hit[1] : "";
  };
  const WELCOMES = [
    {
      id: "stadium", title: FL_I18N.L("FUTBOL_THE_PRESENTATION"),
      text: (f, c, o, fans) => FL_I18N.L("FUTBOL_FANS_FILL_THE_STADIUM_JUST", { TO_LOCALE_STRING: fans.toLocaleString("en-US") }),
      choices: [
        { t: FL_I18N.L("FUTBOL_KISS_THE_BADGE"), e: { fame: 3, club: 4, hype: 4, hap: 4 }, msg: FL_I18N.L("FUTBOL_THE_PLACE_EXPLODES_YOU_ARE"), risk: 0.2, riskE: { club: -1, hype: -3 }, riskMsg: FL_I18N.L("FUTBOL_YOUR_OLD_FANS_SEE_THE") },
        { t: FL_I18N.L("FUTBOL_JUGGLE_THE_BALL_FOR_THE"), e: { fame: 3, hype: 5, hap: 2 }, msg: FL_I18N.L("FUTBOL_TWELVE_TOUCHES_NO_DROP_ONE"), risk: 0.25, riskE: { hype: -2, hap: -2 }, riskMsg: FL_I18N.L("FUTBOL_IT_DROPS_ON_THE_THIRD") },
        { t: FL_I18N.L("FUTBOL_KEEP_IT_SHORT_AND_HUMBLE"), e: { club: 3, coach: 2, hap: 1 }, msg: FL_I18N.L("FUTBOL_TWO_SENTENCES_A_WAVE_THE") },
      ],
    },
    {
      id: "airport", title: FL_I18N.L("FUTBOL_THE_AIRPORT_CROWD"),
      text: (f, c) => FL_I18N.L("FUTBOL_YOU_LAND_AND_THE_WHOLE", { NAME: c.name }),
      choices: [
        { t: FL_I18N.L("FUTBOL_SIGN_AUTOGRAPHS_FOR_HOURS"), e: { fame: 3, club: 3, fit: -2, hap: 2 }, msg: FL_I18N.L("FUTBOL_YOU_LEAVE_WITH_A_SORE") },
        { t: FL_I18N.L("LIFE_AND_SLIP_OUT_THE_BACK"), e: { hype: -2, hap: 1, fame: -1 }, msg: FL_I18N.L("FUTBOL_SAFE_AND_QUIET_THE_FANS") },
        { t: FL_I18N.L("FUTBOL_CLIMB_ON_THE_CAR_AND"), e: { fame: 4, hype: 6, hap: 4 }, msg: FL_I18N.L("FUTBOL_THE_VIDEO_IS_EVERYWHERE_BEFORE"), risk: 0.3, riskE: { club: -3, coach: -2 }, riskMsg: FL_I18N.L("FUTBOL_THE_CLUB_DID_NOT_WANT") },
      ],
    },
    {
      id: "press", title: FL_I18N.L("FUTBOL_THE_PRESS_CONFERENCE"),
      text: (f, c) => FL_I18N.L("FUTBOL_FORTY_CAMERAS_AND_ONE_QUESTION", { NAME: c.name }),
      choices: [
        { t: FL_I18N.L("FUTBOL_ANSWER_WITH_CONFIDENCE"), e: { hype: 4, fame: 2, club: 2 }, msg: FL_I18N.L("FUTBOL_YOU_SAY_YOU_CAME_HERE"), risk: 0.3, riskE: { hype: -3, coach: -2 }, riskMsg: FL_I18N.L("FUTBOL_IT_SOUNDS_LIKE_A_PROMISE") },
        { t: FL_I18N.L("FUTBOL_LET_THE_FOOTBALL_DO_THE"), e: { coach: 3, club: 2 }, msg: FL_I18N.L("FUTBOL_SHORT_ANSWERS_CALM_FACE_THE") },
        { t: FL_I18N.L("FUTBOL_JOKE_ABOUT_YOUR_OLD_CLUB"), e: { fame: 3, hype: 4, club: -1 }, msg: FL_I18N.L("FUTBOL_A_LAUGH_IN_THE_ROOM"), risk: 0.5, riskE: { club: -3, hap: -2 }, riskMsg: FL_I18N.L("FUTBOL_YOUR_OLD_FANS_DO_NOT") },
      ],
    },
    {
      id: "dressing", title: FL_I18N.L("FUTBOL_THE_DRESSING_ROOM"),
      text: (f, c) => FL_I18N.L("FUTBOL_THE_CAPTAIN_SAYS_THERE_IS", { NAME: c.name }),
      choices: [
        { t: FL_I18N.L("FUTBOL_SING_BADLY_AND_PROUDLY"), e: { coach: 3, club: 2, hap: 3 }, msg: FL_I18N.L("FUTBOL_YOU_ARE_TERRIBLE_THEY_LOVE"), risk: 0.2, riskE: { hap: -2 }, riskMsg: FL_I18N.L("FUTBOL_A_TEAMMATE_FILMS_IT_IT") },
        { t: FL_I18N.L("FUTBOL_LAUGH_AND_TAKE_THE_JOKES"), e: { coach: 2, hap: 2 }, msg: FL_I18N.L("FUTBOL_YOU_TAKE_THE_JOKE_ON") },
        { t: FL_I18N.L("MILEV_SEALS_REFUSE_POLITELY"), e: { coach: -3, club: -2, hap: -1 }, msg: FL_I18N.L("FUTBOL_AWKWARD_SILENCE_THEN_SOMEONE_CHANGES") },
      ],
    },
    {
      id: "number", title: FL_I18N.L("FUTBOL_WHOSE_SHIRT_IS_THIS"),
      text: (f, c) => FL_I18N.L("FUTBOL_THE_NUMBER_YOU_WANTED_BELONGED", { NAME: c.name }),
      choices: [
        { t: FL_I18N.L("FUTBOL_ASK_THE_CLUB_TO_GIVE"), e: { fame: 2, hype: 4, club: -1 }, msg: FL_I18N.L("FUTBOL_THEY_SAY_YES_WITH_A"), risk: 0.4, riskE: { club: -4, hype: -2 }, riskMsg: FL_I18N.L("FUTBOL_THE_FANS_ARE_FURIOUS_YOU") },
        { t: FL_I18N.L("FUTBOL_TAKE_ANOTHER_NUMBER"), e: { club: 3, coach: 1 }, msg: FL_I18N.L("FUTBOL_THE_SUPPORTERS_SEE_IT_AS") },
        { t: FL_I18N.L("FUTBOL_CALL_THE_LEGEND_AND_ASK"), e: { fame: 2, club: 4, hap: 3 }, msg: FL_I18N.L("FUTBOL_HE_LAUGHS_TELLS_YOU_TO") },
      ],
    },
    {
      id: "oldfans", title: FL_I18N.L("FUTBOL_YOUR_OLD_FANS_REACT"),
      when: (f, c, o) => !!o,
      text: (f, c, o) => FL_I18N.L("FUTBOL_BANNERS_ARE_GOING_UP_OUTSIDE", { NAME: o.name }),
      choices: [
        { t: FL_I18N.L("FUTBOL_POST_A_THANK_YOU_TO"), e: { fame: 1, hype: 2, club: 1, hap: 1 }, msg: FL_I18N.L("FUTBOL_A_CLASSY_GOODBYE_EVEN_SOME") },
        { t: FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), e: { hap: -1 }, msg: FL_I18N.L("FUTBOL_YOU_KEEP_SCROLLING_IT_STINGS") },
        { t: FL_I18N.L("FUTBOL_REPLY_TO_THE_TROLLS"), e: { hype: 3, fame: 2, club: -2 }, msg: FL_I18N.L("FUTBOL_IT_IS_FUN_FOR_AN"), risk: 0.5, riskE: { hype: -3, hap: -3 }, riskMsg: FL_I18N.L("FUTBOL_IT_BECOMES_A_STORY_AND") },
      ],
    },
    {
      id: "derby", title: FL_I18N.L("FUTBOL_BOOED_BY_YOUR_OLD_FANS"),
      when: (f, c, o) => !!o && o.lName === c.lName,
      text: (f, c, o) => FL_I18N.L("FUTBOL_YOU_MOVED_INSIDE_THE_SAME", { NAME: o.name }),
      choices: [
        { t: FL_I18N.L("FUTBOL_PROMISE_TO_SCORE_AGAINST_THEM"), e: { hype: 5, fame: 3, club: 2 }, msg: FL_I18N.L("FUTBOL_A_BOLD_PROMISE_BOTH_SETS"), risk: 0.4, riskE: { hype: -4, hap: -2 }, riskMsg: FL_I18N.L("FUTBOL_YOU_DO_NOT_SCORE_THEY") },
        { t: FL_I18N.L("FUTBOL_RESPECT_THEM_NOTHING_MORE"), e: { club: 1, hap: 1 }, msg: FL_I18N.L("FUTBOL_YOU_KEEP_IT_CLASSY_THE") },
        { t: FL_I18N.L("FUTBOL_WIND_THEM_UP"), e: { fame: 4, hype: 6, club: 2, hap: 1 }, msg: FL_I18N.L("FUTBOL_A_GESTURE_A_HEADLINE_A"), risk: 0.35, riskE: { club: -2, coach: -2 }, riskMsg: FL_I18N.L("FUTBOL_THE_LEAGUE_SENDS_A_LETTER") },
      ],
    },
    {
      id: "owner", title: FL_I18N.L("FUTBOL_DINNER_WITH_THE_OWNER"),
      when: (f, c) => c.rep >= 88,
      text: (f, c) => FL_I18N.L("FUTBOL_THE_OWNER_OF_INVITES_YOU", { NAME: c.name }),
      choices: [
        { t: FL_I18N.L("FUTBOL_ASK_FOR_A_SHARE_OF"), e: { money: 120000, club: -1 }, msg: FL_I18N.L("FUTBOL_HE_LAUGHS_THEN_HE_SIGNS"), risk: 0.35, riskE: { money: -60000, club: -3 }, riskMsg: FL_I18N.L("FUTBOL_HE_CALLS_IT_GREEDY_AND") },
        { t: FL_I18N.L("FUTBOL_SAY_YOU_WANT_TROPHIES_NOT"), e: { club: 4, coach: 2, hap: 2 }, msg: FL_I18N.L("FUTBOL_HE_TELLS_THE_MANAGER_THE") },
        { t: FL_I18N.L("FUTBOL_BRING_YOUR_FAMILY_ALONG"), e: { hap: 4, club: 2 }, msg: FL_I18N.L("FUTBOL_A_WARM_LOUD_DINNER_EVERYONE") },
      ],
    },
    {
      id: "manager", title: FL_I18N.L("FUTBOL_THE_MANAGER_S_PLAN"),
      text: (f, c) => FL_I18N.L("FUTBOL_THE_MANAGER_SHOWS_YOU_A", { NAME: c.name }),
      choices: [
        { t: FL_I18N.L("FUTBOL_SAY_YOU_WILL_DELIVER"), e: { coach: 3, hype: 3, hap: 1 }, msg: FL_I18N.L("FUTBOL_HE_LIKES_THE_ATTITUDE"), risk: 0.3, riskE: { coach: -2, hap: -2 }, riskMsg: FL_I18N.L("FUTBOL_YOU_START_SLOWLY_AND_HE") },
        { t: FL_I18N.L("FUTBOL_ASK_FOR_TIME_TO_SETTLE"), e: { hap: 2, coach: 1 }, msg: FL_I18N.L("FUTBOL_HE_GIVES_YOU_A_MONTH") },
        { t: FL_I18N.L("FUTBOL_ASK_FOR_A_GUARANTEED_STARTING"), e: { coach: -3, hap: 1 }, msg: FL_I18N.L("FUTBOL_HE_SHAKES_YOUR_HAND_AND") },
      ],
    },
    {
      id: "kids", title: FL_I18N.L("FUTBOL_THE_ACADEMY_KIDS"),
      text: (f, c) => FL_I18N.L("FUTBOL_THE_FIRST_VISIT_THE_CLUB", { NAME: c.name }),
      choices: [
        { t: FL_I18N.L("FUTBOL_STAY_WITH_THE_KIDS_FOR"), e: { club: 4, fame: 2, hap: 3, fit: -1 }, msg: FL_I18N.L("FUTBOL_A_KID_GIVES_YOU_A") },
        { t: FL_I18N.L("FUTBOL_TAKE_A_QUICK_PHOTO"), e: { club: 1, fame: 1 }, msg: FL_I18N.L("FUTBOL_A_FEW_SMILES_A_FEW") },
        { t: FL_I18N.L("FUTBOL_EVENTS_PLAY_A_GAME_WITH_THEM"), e: { club: 3, fame: 3, hap: 4 }, msg: FL_I18N.L("FUTBOL_YOU_LOSE_TO_A_TEN"), risk: 0.2, riskE: { fit: -2 }, riskMsg: FL_I18N.L("FUTBOL_YOU_TWIST_YOUR_ANKLE_TRYING") },
      ],
    },
  ];

  function welcomeStep(f, c, old, next) {
    if (!c || (c.rep || 0) < 82) return next();
    const pool = WELCOMES.filter((w) => (!w.when || w.when(f, c, old)) && w.id !== f.lastWelcome);
    const w = pick(pool.length ? pool : WELCOMES);
    f.lastWelcome = w.id;
    const fans = ri(30, 55) * 1000 + (c.rep >= 90 ? ri(15, 30) * 1000 : 0);
    const flavor = welcomeFlavor(c);
    card({
      tag: T(FL_I18N.L("ACCOUNT_MARKET_WELCOME_2")), iconSrc: c.logo || ICON, title: w.title,
      lead: `${w.text(f, c, old, fans)}${flavor ? `<br><br><i>${esc(flavor)}</i>` : ""}<br><br>${T(FL_I18N.L("FUTBOL_WHAT_DO_YOU_DO"))}`,
      rows: [[T(FL_I18N.L("KID_EVENTS_CLUB")), c.name], [T(FL_I18N.L("CUSTOM_CONTENT_LEAGUE")), c.lName || ""], [T(FL_I18N.L("SCHOOL_AND_WAGE")), `${money(f.wage)}/${T("yr")}`]],
      choices: w.choices.map((ch) => [
        ch.t,
        () => {
          let rows = applyEffects(f, ch.e || {});
          let msg = ch.msg || "";
          if (ch.risk && rnd() < ch.risk) {
            rows = applyEffects(f, ch.riskE || {}, rows);
            msg = ch.riskMsg || msg;
          }
          sayIt(`${w.title}: ${ch.t.toLowerCase()}.`);
          card({ iconSrc: E("1f4ac"), title: w.title, lead: msg || T(FL_I18N.L("FUTBOL_YOU_SETTLE_IN")), rows, ok: next });
        },
      ]),
    });
  }

  function transferStep(f) {
    return (next) => {
      if (!f.pro) return next();
      const expired = !f.contract || f.contract.years <= 0;
      if (state.age >= 36) {
        card({
          iconSrc: (f.club && f.club.logo) || ICON,
          title: T(FL_I18N.L("FUTBOL_THE_END_IS_CLOSE")),
          lead: T(FL_I18N.L("FUTBOL_YOUR_BODY_IS_SENDING_INVOICES")),
          rows: [
            [T(FL_I18N.L("GAME_HTML_AGE")), String(state.age)],
            [T(FL_I18N.L("MAFIA_CONTRACT")), expired ? T(FL_I18N.L("FUTBOL_EXPIRED")) : `${f.contract.years} ${T("years")}`],
            [T(FL_I18N.L("FUTBOL_TROPHIES")), String(f.trophies.length)],
          ],
          choices: [
            [
              T(FL_I18N.L("FUTBOL_RETIRE_NOW")),
              () => {
                retire(f, T(FL_I18N.L("FUTBOL_YOU_CHOOSE_TO_LEAVE_ON")));
                next();
              },
            ],
            [
              T(FL_I18N.L("FUTBOL_PLAY_ONE_MORE_YEAR")),
              () => {
                f.wage = Math.max(45000, Math.round(f.wage * 0.7));
                if (f.contract) {
                  f.contract.years = 1;
                  f.contract.wage = f.wage;
                }
                sayIt(FL_I18N.L("FUTBOL_I_DECIDED_TO_PLAY_ONE"));
                card({
                  iconSrc: f.club.logo,
                  title: T(FL_I18N.L("FUTBOL_ONE_MORE")),
                  lead: T(FL_I18N.L("FUTBOL_THE_CLUB_GIVES_YOU_ANOTHER")),
                  rows: [[T(FL_I18N.L("SCHOOL_AND_WAGE")), `${money(f.wage)}/${T("yr")}`]],
                  ok: next,
                });
              },
            ],
            [
              T(FL_I18N.L("FUTBOL_DROP_TO_A_SMALLER_LEAGUE")),
              () => {
                const small = ALL_CLUBS.filter((x) => x.division === 1 && x.c.rep <= Math.max(55, (f.club ? f.club.rep : 70) - 12));
                if (!small.length) return next();
                const c = clubRef(small[0].l, small[0].c, 1);
                joinClub(f, c);
                sayIt(FL_I18N.L("FUTBOL_I_MOVED_TO_TO_KEEP", { NAME: c.name }));
                card({
                  iconSrc: c.logo,
                  title: T(FL_I18N.L("FUTBOL_NEW_CHAPTER")),
                  lead: FL_I18N.L("FUTBOL_YOU_JOIN_LESS_PRESSURE_MORE", { NAME: c.name }),
                  rows: [[T(FL_I18N.L("KID_EVENTS_CLUB")), c.name], [T(FL_I18N.L("SCHOOL_AND_WAGE")), `${money(f.wage)}/${T("yr")}`]],
                  ok: next,
                });
              },
            ],
          ],
        });
        return;
      }

      const last = f.lastSeason;
      const interest =
        (f.hype || 0) + (last ? Math.max(0, last.rating - 6.4) * 18 : 0) + f.fame * 0.35 + f.skill - (f.club ? f.club.rep : 60) * 0.55;
      const tenure = f.joinedYear != null ? year() - f.joinedYear : 9;
      const unhappy = f.clubRel < 25 && f.coachRel < 25;
      if (!expired && tenure < 2 && !unhappy) return next(); // [fix] just signed: no offers for two seasons
      const shouldTalk = expired || interest >= 26 || rnd() < 0.35 || unhappy;
      if (!shouldTalk) return next();

      const offers = transferOffers(f, 2);
      const unwanted = f.clubRel < 25 && (expired || f.coachRel < 25);
      const choices = [
        [
          expired ? T(FL_I18N.L("FUTBOL_RE_SIGN_WITH_THE_CLUB")) : T(FL_I18N.L("FUTBOL_STAY_AND_SIGN_A_NEW")),
          () => {
            const bump = Math.round((expired ? ri(5, 15) : ri(18, 38)) * clampN(0.4 + f.clubRel / 80, 0.4, 1.4)); // [mod] a happy club pays more
            f.wage = Math.max(45000, Math.round((f.wage * (1 + bump / 100)) / 1000) * 1000);
            f.contract = { wage: f.wage, years: 4, release: f.wage * 12 };
            f.clubRel = clampN(f.clubRel + 8, 0, 100);
            f.coachRel = clampN(f.coachRel + 5, 0, 100);
            state.money = Math.max(0, (Number(state.money) || 0) + Math.round(f.wage * 0.15));
            syncJob(f);
            sayIt(FL_I18N.L("FUTBOL_I_SIGNED_A_NEW_CONTRACT", { NAME: f.club.name }));
            card({
              iconSrc: f.club.logo,
              title: T(FL_I18N.L("FUTBOL_NEW_CONTRACT")),
              lead: FL_I18N.L("FUTBOL_YOU_STAY_AT_THE_WAGE", { NAME: f.club.name, BUMP: bump }),
              rows: [
                [T(FL_I18N.L("SCHOOL_AND_WAGE")), `${money(f.wage)}/${T("yr")}`],
                [T(FL_I18N.L("MAFIA_CONTRACT")), `4 ${T("years")}`],
                [T(FL_I18N.L("DRIFT_SIGNING_BONUS")), money(Math.round(f.wage * 0.15))],
              ],
              ok: next,
            });
          },
        ],
      ];
      offers.forEach((c) => {
        choices.push([
          `${T(FL_I18N.L("KID_EVENTS_JOIN"))} ${c.name} · ${money(Math.round(wageFor(c, f.skill, f.fame) * (1 + f.fame / 220)))}`,
          () => {
            const old = f.club;
            joinClub(f, c);
            sayIt(FL_I18N.L("FUTBOL_I_TRANSFERRED_FROM_TO", { NAME: old ? old.name : FL_I18N.L("FUTBOL_FREE_AGENCY"), NAME_2: c.name }));
            playSnd("achievement");
            card({
              iconSrc: c.logo,
              title: T(FL_I18N.L("FUTBOL_TRANSFER_COMPLETE")),
              lead: FL_I18N.L("FUTBOL_YOU_ARE_A_PLAYER_NEW", { NAME: c.name }),
              rows: [
                [T(FL_I18N.L("SERIAL_KILLER_FROM")), old ? old.name : T(FL_I18N.L("BASKETBALL_FREE_AGENT"))],
                [T(FL_I18N.L("FUTBOL_TO")), c.name],
                [T(FL_I18N.L("CUSTOM_CONTENT_LEAGUE")), c.lName],
                [T(FL_I18N.L("SCHOOL_AND_WAGE")), `${money(f.wage)}/${T("yr")}`],
                [T(FL_I18N.L("MAFIA_CONTRACT")), `4 ${T("years")}`],
              ],
              ok: () => welcomeStep(f, c, old, next),
            });
          },
        ]);
      });
      if (choices.length < 3) {
        choices.push([
          T(FL_I18N.L("FUTBOL_LET_YOUR_AGENT_KEEP_LOOKING")),
          () => {
            f.hype = clampN(f.hype + 8, 0, 100);
            sayIt(FL_I18N.L("FUTBOL_I_TOLD_MY_AGENT_TO"));
            card({
              iconSrc: E("1f4e2"),
              title: T(FL_I18N.L("FUTBOL_WAITING_FOR_THE_RIGHT_OFFER")),
              lead: T(FL_I18N.L("FUTBOL_YOU_STAY_WHERE_YOU_ARE_2")),
              rows: [[T(FL_I18N.L("FIGHTER_HYPE")), `${Math.round(f.hype)}%`]],
              ok: next,
            });
          },
        ]);
      }
      if (unwanted && choices.length > 1) choices.shift(); // [mod] a club that does not like you will not offer a new deal
      card({
        iconSrc: (f.club && f.club.logo) || ICON,
        title: expired ? T(FL_I18N.L("FUTBOL_YOUR_CONTRACT_HAS_EXPIRED")) : T(FL_I18N.L("FUTBOL_TRANSFER_WINDOW")),
        lead: unwanted
          ? FL_I18N.L("FUTBOL_THE_CLUB_MADE_IT_CLEAR")
          : expired
            ? FL_I18N.L("FUTBOL_YOU_ARE_A_FREE_AGENT")
            : FL_I18N.L("FUTBOL_YOUR_AGENT_HAS_BEEN_BUSY"),
        rows: [
          [T(FL_I18N.L("FUTBOL_CURRENT_CLUB")), f.club ? f.club.name : "—"],
          [T(FL_I18N.L("SCHOOL_AND_WAGE")), `${money(f.wage)}/${T("yr")}`],
          [T(FL_I18N.L("MAFIA_CONTRACT")), expired ? T(FL_I18N.L("FUTBOL_EXPIRED")) : `${f.contract.years} ${T("years")}`],
          [T(FL_I18N.L("MONEY_AND_INTEREST")), `${Math.round(Math.min(100, Math.max(0, interest)))}%`],
        ],
        choices: choices.slice(0, 3),
      });
    };
  }

  // ------------------------------------------------------------------ random events
  function pickEvent(f) {
    const all = window.FL_FUTBOL_EVENTS || [];
    const due = FOLLOWUPS.filter((x) => !f.recent.includes(x.id) && !f.memLog.some((m) => m.id === x.id) && x.when(f));
    if (due.length && rnd() < 0.6) return pick(due);
    if (!all.length) return null;
    // [mod] about 45% of the random events are life outside football (ev.life), the rest are football stories
    const wantLife = rnd() < 0.45;
    const hasLife = all.some((x) => x && x.life);
    const pool = all.filter((ev) => {
      if (!ev || !ev.choices || ev.choices.length < 2) return false;
      if (hasLife && !!ev.life !== wantLife) return false;
      if (ev.min && state.age < ev.min) return false;
      if (ev.max && state.age > ev.max) return false;
      if (ev.tier === "pro" && !f.pro) return false;
      if (ev.tier === "youth" && !f.youth) return false;
      if (f.recent.slice(-8).includes(ev.id)) return false;
      return true;
    });
    if (!pool.length) return null;
    const total = pool.reduce((n, ev) => n + (ev.w || 4), 0);
    let roll = rnd() * total;
    for (const ev of pool) {
      roll -= ev.w || 4;
      if (roll <= 0) return ev;
    }
    return pool[pool.length - 1];
  }

  // At most MAX_EVENTS "event" cards per season (decision moments + random events). Exceptions that never count and
  // are never skipped: follow-ups of your past choices, the special events below, the derby, the national team,
  // continental nights (Champions League and the like), cups, the World Cup and other national-team tournaments,
  // transfers/contracts, results and objectives. Only the regular league/youth moments and random events count.
  const MAX_EVENTS = 6;
  const SPECIAL_EVENTS = new Set(["injury", "callup", "retirement", "firstteam", "clause", "scouts", "captain"]);
  const isSpecialEvent = (ev) => !!ev && (ev.special === true || SPECIAL_EVENTS.has(ev.id) || String(ev.id || "").startsWith("fu_"));
  const counted = (f, fn) => (next) => {
    if ((f.evCount || 0) >= MAX_EVENTS) return next();
    f.evCount = (f.evCount || 0) + 1;
    return fn(next);
  };

  function eventStep(f) {
    return (next) => {
      if (state.prison) return next(); // no football decisions behind bars
      const ev = pickEvent(f);
      if (!ev) return next();
      if (!isSpecialEvent(ev)) {
        if ((f.evCount || 0) >= MAX_EVENTS) return next(); // the season already had its 6 events
        f.evCount = (f.evCount || 0) + 1;
      }
      f.recent.push(ev.id);
      if (f.recent.length > 14) f.recent.shift();
      const text = typeof ev.text === "function" ? ev.text(f) : ev.text;
      card({
        tag: ev.life ? T(FL_I18N.L("SALON_SURGERY_LIFE")) : T(FL_I18N.L("FUTBOL_FOOTBALL_LIFE")),
        iconSrc: ev.life ? E(ev.icon || "1f9d1") : E("1f4f0"),
        title: ev.title,
        lead: `${text}<br><br>${T(FL_I18N.L("FUTBOL_WHAT_DO_YOU_DO"))}`,
        rows: ev.life
          ? [[T(FL_I18N.L("GAME_HTML_AGE")), String(state.age)], [T(FL_I18N.L("RELATIONSHIPS_AND_MONEY_2")), money(state.money)]]
          : [
              [T(FL_I18N.L("KID_EVENTS_CLUB")), f.club ? f.club.name : "—"],
              [T(FL_I18N.L("GAME_HTML_AGE")), String(state.age)],
            ],
        choices: ev.choices.map((ch, ci) => [
          ch.t,
          () => {
            f.memLog.push({ id: ev.id, c: ci, y: year() });
            if (f.memLog.length > 40) f.memLog.shift();
            let rows = [];
            let msg = ch.msg || "";
            if (typeof ch.run === "function") {
              const api = {
                f,
                state,
                ri,
                pick,
                chance: (p) => rnd() < p,
                money,
                apply: (o) => applyEffects(f, o),
                addTrophy: (n, k, i, s) => addTrophy(f, n, k || "individual", i, s),
                say: sayIt,
              };
              const res = ch.run(f, api);
              if (res && typeof res === "object") {
                rows = res.rows || rows;
                msg = res.msg || msg;
              }
            } else {
              rows = applyEffects(f, ch.e || {});
              if (ch.risk && rnd() < ch.risk) {
                rows = applyEffects(f, ch.riskE || {}, rows);
                msg = ch.riskMsg || msg;
              }
            }
            if (!rows.length && ch.e) rows = effectRows(ch.e);
            sayIt(msg ? firstPerson(msg) : `${ev.title}: ${ch.t}.`);
            card({
              iconSrc: E("1f4ac"),
              title: ev.title,
              lead: msg || T(FL_I18N.L("FUTBOL_YOU_LIVE_WITH_THE_DECISION")),
              rows,
              ok: next,
            });
          },
        ]),
      });
    };
  }

  // ------------------------------------------------------------------ season objectives
  // The club sets 2-3 goals at the start of the year; at the season review they are checked and pay
  // (or cost) money, hype and relationships. Targets scale with the club's weight and your position.
  function makeObjectives(f) {
    const list = [];
    const pos = posOf(f);
    if (f.pro) {
      const l = f.club && findLeagueOfClub(f.club);
      let target = 8;
      if (l && Array.isArray(l.clubs) && f.club) {
        const rank = 1 + l.clubs.filter((c) => (c.rep || 0) > (f.club.rep || 0)).length;
        target = clampN(Math.round(rank * 0.85), 1, 18);
      } else if (f.club) {
        target = clampN(Math.round((99 - f.club.rep) / 3), 1, 16);
      }
      list.push({ kind: "pos", target, label: target === 1 ? FL_I18N.L("FUTBOL_WIN_THE_LEAGUE") : FL_I18N.L("FUTBOL_FINISH_IN_THE_TOP", { TARGET: target }) });
    } else {
      // [mod] realistic for a youth player: what the academy score formula gives an average year, minus a little
      const exp = f.skill * 0.52 + f.fit * 0.22 + f.form * 0.16 + f.coachRel * 0.1 + 6;
      const t = clampN(Math.round(exp - 3), 45, 80);
      list.push({ kind: "score", target: t, label: FL_I18N.L("FUTBOL_YOUTH_SCORE_OF_OR_MORE", { T: t }) });
    }
    // [mod] targets come from what you can really expect to play and produce at your age and level
    const rep = f.club ? f.club.rep || 60 : 60;
    const expApps = f.pro ? Math.max(2, Math.round(38 * clampN(0.22 + (f.skill - rep + 14) / 52, 0.1, 1))) : 22;
    const ageF = state.age >= 34 ? 0.8 : state.age >= 32 ? 0.9 : 1;
    if (pos.gk) {
      if (f.pro) {
        const t = Math.max(1, Math.round(expApps * clampN(0.14 + (rep - 55) / 180, 0.08, 0.5) * 0.85 * ageF));
        list.push({ kind: "clean", target: t, label: FL_I18N.L("FUTBOL_KEEP_CLEAN_SHEET", { T: t, VALUE: t === 1 ? "" : "s" }) });
      } else {
        const t = f.skill >= 60 ? 6.7 : 6.3; // the youth sim does not count clean sheets, so judge a keeper on rating
        list.push({ kind: "rating", target: t, label: FL_I18N.L("FUTBOL_AVERAGE_RATING_OR_BETTER", { T: t }) });
        return { year: year(), list };
      }
    } else {
      const per = f.pro ? 0.1 + f.skill / 300 : 0.08 + f.skill / 300;
      const t = Math.max(1, Math.round(expApps * per * pos.goal * 0.8 * ageF));
      list.push({ kind: "goals", target: t, label: FL_I18N.L("FUTBOL_SCORE_GOAL", { T: t, VALUE: t === 1 ? "" : "s" }) });
    }
    const third = pick(["fit", "rating", "health"]);
    if (third === "fit") list.push({ kind: "fit", target: 65, label: FL_I18N.L("FUTBOL_FINISH_THE_SEASON_FIT_65") });
    else if (third === "rating") {
      const r = f.pro ? (f.skill >= rep + 8 ? 7.0 : f.skill >= rep - 8 ? 6.7 : 6.4) : f.skill >= 60 ? 6.7 : 6.3;
      list.push({ kind: "rating", target: r, label: FL_I18N.L("FUTBOL_AVERAGE_RATING_OR_BETTER_2", { TO_FIXED: r.toFixed(1) }) });
    } else list.push({ kind: "health", target: 0, label: FL_I18N.L("FUTBOL_STAY_INJURY_FREE") });
    return { year: year(), list };
  }

  function objectiveStep(f) {
    return (next) => {
      f.obj = makeObjectives(f);
      card({
        tag: CAREER,
        iconSrc: E("1f3c6"),
        title: T(FL_I18N.L("FUTBOL_SEASON_OBJECTIVES")),
        lead: f.pro
          ? T("The board has set the targets for this season. Hit them and the club notices; miss them and it remembers.")
          : T(FL_I18N.L("FUTBOL_THE_ACADEMY_DIRECTOR_LISTS_WHAT")),
        rows: f.obj.list.map((o, i) => [`${T(FL_I18N.L("FUTBOL_GOAL"))} ${i + 1}`, T(o.label)]),
        ok: next,
      });
    };
  }

  function testObjective(f, s, o) {
    if (!s) return false;
    switch (o.kind) {
      case "pos": return s.position <= o.target;
      case "goals": return s.goals >= o.target;
      case "clean": return (s.cleanSheets || 0) >= o.target;
      case "rating": return s.rating >= o.target;
      case "score": return s.score >= o.target;
      case "fit": return f.fit >= o.target;
      case "health": return !f.injury;
      default: return false;
    }
  }

  function objectiveReview(f, s, next) {
    const ob = f.obj;
    if (!ob || ob.year !== year() || ob.reviewed) return next();
    ob.reviewed = true;
    let met = 0;
    const rows = ob.list.map((o) => {
      const ok = testObjective(f, s, o);
      if (ok) met++;
      return [T(o.label), ok ? T(FL_I18N.L("FUTBOL_ACHIEVED")) : T(FL_I18N.L("BASKETBALL_MISSED"))];
    });
    const missed = ob.list.length - met;
    const fx = { club: met * 3 - missed * 3, coach: met * 2 - missed * 2, hype: met * 2 - missed };
    if (met) fx.money = Math.round((f.wage || 50000) * 0.05 * met);
    if (met === ob.list.length && f.pro) fx.wagePct = 4;
    const extra = applyEffects(f, fx);
    sayIt(met === ob.list.length ? FL_I18N.L("FUTBOL_I_HIT_EVERY_OBJECTIVE_THE") : met ? FL_I18N.L("FUTBOL_I_HIT_SOME_OF_THE") : FL_I18N.L("FUTBOL_I_MISSED_ALL_MY_OBJECTIVES"));
    card({
      iconSrc: E("1f3c6"),
      title: T(FL_I18N.L("FUTBOL_OBJECTIVES_REVIEW")),
      lead:
        met === ob.list.length
          ? T(FL_I18N.L("FUTBOL_EVERY_TARGET_HIT_THE_BOARD"))
          : met
            ? T(FL_I18N.L("FUTBOL_A_MIXED_REPORT_SOME_BOXES"))
            : T(FL_I18N.L("FUTBOL_THE_BOARD_EXPECTED_MORE_THEY")),
      rows: [...rows, ...extra],
      ok: next,
    });
  }

  // ------------------------------------------------------------------ playable key match (derby day)
  // [mod] A lesser cup (league cup, super cup...) that sometimes takes the place of the derby. You play the rounds
  // with a rotated squad; if you reach the final you play it yourself, six moments, like the derby.
  const SEC_CUPS = [
    [/premier league/i, FL_I18N.L("FUTBOL_EFL_CUP")], [/la ?liga|primera/i, FL_I18N.L("FUTBOL_SUPERCOPA_DE_ESPAN_A")], [/serie a/i, FL_I18N.L("FUTBOL_SUPERCOPPA_ITALIANA")], [/bundesliga/i, FL_I18N.L("FUTBOL_DFB_SUPER_CUP")],
    [/ligue 1/i, FL_I18N.L("FUTBOL_TROPHE_E_DES_CHAMPIONS")], [/eredivisie/i, FL_I18N.L("FUTBOL_JOHAN_CRUYFF_SHIELD")], [/portug|primeira/i, FL_I18N.L("FUTBOL_TAC_A_DA_LIGA")],
  ];
  const secondaryCupName = (f) => {
    const l = findLeagueOfClub(f.club);
    const n = (l && l.name) || "";
    const hit = SEC_CUPS.find(([re]) => re.test(n));
    return hit ? hit[1] : `${n || T(FL_I18N.L("CUSTOM_CONTENT_LEAGUE"))} ${T(FL_I18N.L("FUTBOL_LEAGUE_CUP"))}`.trim();
  };
  function secondaryCupStep(f) {
    return (next) => {
      if (!f.pro || !f.club) return next();
      const cup = secondaryCupName(f);
      const rounds = [T(FL_I18N.L("FUTBOL_SECOND_ROUND")), T("Quarter-final"), T("Semi-final"), T(FL_I18N.L("DIRECTOR_DATA_FINAL"))];
      const power = clubPower(f) - 4; // rotation squad
      let out = -1;
      for (let r = 0; r < rounds.length - 1; r++) {
        const opp = clampN((f.club.rep || 60) + ri(-22, 14), 35, 98);
        if (rnd() >= clampN(0.58 + (power - opp) / 110, 0.1, 0.9)) {
          out = r;
          break;
        }
      }
      const rows = [[T(FL_I18N.L("FUTBOL_CUP_2")), cup], [T(FL_I18N.L("KID_EVENTS_CLUB")), f.club.name]];
      if (out >= 0) {
        const eff = applyEffects(f, { form: -1, hap: -1 });
        sayIt(FL_I18N.L("FUTBOL_WE_WENT_OUT_OF_THE", { CUP: cup, TO_LOWER_CASE: rounds[out].toLowerCase() }));
        return card({
          tag: T(FL_I18N.L("FUTBOL_CUP_TIE")), iconSrc: (f.club && f.club.cupLogo) || ICON, title: `${cup}: ${T(FL_I18N.L("FUTBOL_KNOCKED_OUT"))}`,
          lead: T(FL_I18N.L("FUTBOL_THE_MANAGER_RESTED_HALF_THE")),
          rows: [...rows, [T(FL_I18N.L("FUTBOL_OUT_IN_THE")), rounds[out]], ...eff], ok: next,
        });
      }
      const l = findLeagueOfClub(f.club);
      const pool = ((l && l.clubs) || []).filter((c) => c && c.name && c.name !== f.club.name);
      const opp = pool.length ? pick(pool) : { name: FL_I18N.L("FUTBOL_RIVAL_FC"), rep: f.club.rep };
      card({
        tag: T(FL_I18N.L("FUTBOL_CUP_TIE")), iconSrc: (f.club && f.club.cupLogo) || ICON, title: `${cup}: ${T(FL_I18N.L("FUTBOL_REACHING_THE_FINAL"))}`,
        lead: T(FL_I18N.L("FUTBOL_YOU_GET_THROUGH_THE_EARLY")),
        rows: [...rows, [T(FL_I18N.L("FUTBOL_FINAL_AGAINST")), opp.name]],
        ok: () => keyMatchStep(f, { tag: cup, name: cup, opp, lead: `${T(FL_I18N.L("FUTBOL_A_CUP_FINAL_SIX_MOMENTS"))}` })(next),
      });
    };
  }

  function keyMatchStep(f, cfg) {
    return (next) => {
      if (!f.pro || !f.club) return next();
      const TAG = cfg ? cfg.tag : T(FL_I18N.L("FUTBOL_DERBY_DAY"));
      const l = findLeagueOfClub(f.club);
      const pool = ((l && l.clubs) || []).filter((c) => c && c.name && c.name !== f.club.name);
      const opp = cfg && cfg.opp ? cfg.opp : pool.length ? pick(pool) : { name: FL_I18N.L("FUTBOL_RIVAL_FC"), rep: f.club.rep };
      const pos = posOf(f);
      const tm = f.club.rep * 0.6 + f.skill * 0.4;
      const to = (opp.rep || f.club.rep) * 0.6 + 55 * 0.4;
      const lm = Math.max(0.3, 1.25 * (1 + (tm - to) / 90));
      const lo = Math.max(0.3, 1.05 * (1 - (tm - to) / 130));
      // [mod] cfg.n = number of decisions (derby/cups: 6; the continental cup uses 3 / 4 / 6 by round)
      const nMoments = cfg && cfg.n ? cfg.n : 6;
      const minutes = nMoments === 6 ? [11, 26, 41, 57, 72, 86] : nMoments === 4 ? [12, 36, 60, 82] : nMoments === 3 ? [15, 48, 80] : Array.from({ length: nMoments }, (_, i) => Math.round(8 + (i * 78) / Math.max(1, nMoments - 1)));
      const m = { my: 0, op: 0, goals: 0, assists: 0, i: 0, note: T(FL_I18N.L("FUTBOL_THE_STADIUM_IS_FULL_AND")) };
      const poisson = (lam) => {
        let L = Math.exp(-lam), k = 0, p = 1;
        do { k++; p *= rnd(); } while (p > L && k < 10);
        return k - 1;
      };
      const A = (id) => f.attrs[id] || 50;
      const formFx = (f.form - 50) / 500;
      // [mod] extra kinds of decisions for the continental nights: a penalty you take yourself and a free kick
      const advance = () => { m.i++; (m.i >= minutes.length ? finish : moment)(); };
      const penMoment = () => {
        const min = minutes[m.i];
        const tag = `${min}'`;
        m.pens = (m.pens || 0) + 1;
        const rows = [[T(FL_I18N.L("PENALTY_SCORE")), `${f.club.name} ${m.my} - ${m.op} ${opp.name}`], [T(FL_I18N.L("FUTBOL_MINUTE")), tag]];
        const done = (goal, personal) => {
          if (goal) { m.my++; if (personal) m.goals++; m.note = personal ? T(FL_I18N.L("FUTBOL_YOU_SEND_THE_KEEPER_THE_2")) : T(FL_I18N.L("FUTBOL_THE_CAPTAIN_STEPS_UP_AND")) }
          else m.note = personal ? T(FL_I18N.L("FUTBOL_THE_KEEPER_GUESSES_RIGHT_AND")) : T(FL_I18N.L("FUTBOL_THE_CAPTAIN_MISSES_THE_STADIUM"));
          advance();
        };
        if (pos.gk) {
          // goalkeepers face the penalty instead
          card({
            tag: TAG, iconSrc: ICON, title: `${tag} - ${T(FL_I18N.L("FUTBOL_PENALTY_AGAINST"))}`,
            lead: `${m.note}<br><br>${T(FL_I18N.L("FUTBOL_THE_REFEREE_POINTS_TO_THE"))}`, rows,
            choices: [T(FL_I18N.L("FUTBOL_DIVE_LEFT")), T(FL_I18N.L("FUTBOL_DIVE_RIGHT")), T(FL_I18N.L("FUTBOL_STAY_IN_THE_MIDDLE"))].map((txt, k) => [txt, () => {
              if (rnd() < (k === 2 ? 0.14 : 0.24) + A("reaction") / 350) m.note = T(FL_I18N.L("FUTBOL_YOU_GUESS_RIGHT_AND_PUSH"));
              else { m.op++; m.note = T(FL_I18N.L("FUTBOL_YOU_GUESS_WRONG_IT_IS")); }
              advance();
            }]),
          });
          return;
        }
        card({
          tag: TAG, iconSrc: ICON, title: `${tag} - ${T(FL_I18N.L("FUTBOL_PENALTY"))}`,
          lead: `${m.note}<br><br>${T(FL_I18N.L("FUTBOL_THE_REFEREE_POINTS_TO_THE_2"))}`, rows,
          choices: [
            [T(FL_I18N.L("FUTBOL_TAKE_IT_YOURSELF")), () => {
              if (window.FL_PEN)
                FL_PEN.kick({
                  ...penaltyBase(f, f.club && f.club.name), title: `${TAG} · ${tag}`, subtitle: T(FL_I18N.L("FUTBOL_THE_WHOLE_STADIUM_IS_WATCHING")),
                  pressure: 0.9, keeper: clampN(0.45 + ((opp.rep || 70) - 60) / 200, 0.3, 0.8),
                  onDone: (r) => done(!!r.goal, true),
                });
              else done(rnd() < 0.62 + A("shooting") / 500, true);
            }],
            [T(FL_I18N.L("FUTBOL_LET_THE_CAPTAIN_TAKE_IT")), () => done(rnd() < 0.72, false)],
          ],
        });
      };
      const fkMoment = () => {
        const min = minutes[m.i];
        const tag = `${min}'`;
        const rows = [[T(FL_I18N.L("PENALTY_SCORE")), `${f.club.name} ${m.my} - ${m.op} ${opp.name}`], [T(FL_I18N.L("FUTBOL_MINUTE")), tag]];
        const go2 = (txt, fn) => [txt, () => { fn(); advance(); }];
        card({
          tag: TAG, iconSrc: ICON, title: `${tag} - ${T(FL_I18N.L("FUTBOL_FREE_KICK"))}`,
          lead: `${m.note}<br><br>${T(FL_I18N.L("FUTBOL_A_FREE_KICK_25_METRES"))}`, rows,
          choices: [
            go2(T(FL_I18N.L("FUTBOL_SHOOT_AT_GOAL")), () => {
              if (rnd() < 0.07 + A("shooting") / 320 + formFx) { m.my++; m.goals++; m.note = T(FL_I18N.L("FUTBOL_IT_BENDS_OVER_THE_WALL")); }
              else m.note = T(FL_I18N.L("FUTBOL_IT_CLIPS_THE_WALL_AND"));
            }),
            go2(T(FL_I18N.L("FUTBOL_CROSS_IT_IN")), () => {
              if (rnd() < 0.22 + A("passing") / 320 + formFx && rnd() < 0.6) { m.my++; m.assists++; m.note = T(FL_I18N.L("FUTBOL_YOUR_DELIVERY_IS_PERFECT_AND")); }
              else m.note = T(FL_I18N.L("FUTBOL_THE_KEEPER_PUNCHES_IT_CLEAR"));
            }),
            go2(T(FL_I18N.L("FUTBOL_PLAY_IT_SHORT")), () => { m.note = T(FL_I18N.L("FUTBOL_A_QUICK_ONE_TWO_KEEPS")); }),
          ],
        });
      };
      const pickKind = () => {
        if (!(cfg && cfg.variety)) return null;
        const r = rnd();
        if ((m.pens || 0) < 1 && r < 0.2) return "pen";
        if (!pos.gk && r < 0.38) return "fk";
        return null;
      };
      const moment = () => {
        const kind = pickKind();
        if (kind === "pen") return penMoment();
        if (kind === "fk") return fkMoment();
        const min = minutes[m.i];
        const attack = pos.gk ? false : rnd() < 0.5 + pos.goal * 0.08 - pos.def * 0.06;
        const tag = `${min}'`;
        const rows = [[T(FL_I18N.L("PENALTY_SCORE")), `${f.club.name} ${m.my} - ${m.op} ${opp.name}`], [T(FL_I18N.L("FUTBOL_MINUTE")), tag]];
        const go = (txt, fn) => [txt, () => { fn(); m.i++; (m.i >= minutes.length ? finish : moment)(); }];
        if (attack) {
          card({
            tag: TAG, iconSrc: ICON, title: `${tag} - ${T(FL_I18N.L("FUTBOL_YOUR_CHANCE"))}`,
            lead: `${m.note}<br><br>${T(FL_I18N.L("FUTBOL_THE_BALL_FALLS_TO_YOU"))}`, rows,
            choices: [
              go(T(FL_I18N.L("FUTBOL_SHOOT")), () => {
                if (rnd() < 0.1 + A("shooting") / 260 + formFx) { m.my++; m.goals++; m.note = T(FL_I18N.L("FUTBOL_YOU_HIT_IT_CLEAN_GOAL")); }
                else m.note = T(FL_I18N.L("FUTBOL_YOU_GET_IT_AWAY_BUT"));
              }),
              go(T(FL_I18N.L("FUTBOL_PLAY_THE_THROUGH_BALL")), () => {
                if (rnd() < 0.3 + A("passing") / 300 + formFx && rnd() < 0.55) { m.my++; m.assists++; m.note = T(FL_I18N.L("FUTBOL_A_PERFECT_PASS_YOUR_TEAMMATE")); }
                else m.note = T(FL_I18N.L("FUTBOL_THE_PASS_IS_JUST_TOO"));
              }),
              go(T(FL_I18N.L("FUTBOL_TAKE_HIM_ON")), () => {
                if (rnd() < 0.35 + A("dribbling") / 250 + formFx) {
                  if (rnd() < 0.3) { m.my++; m.goals++; m.note = T(FL_I18N.L("FUTBOL_YOU_SKIN_HIM_AND_FINISH")); }
                  else m.note = T(FL_I18N.L("FUTBOL_YOU_BEAT_YOUR_MAN_BUT"));
                } else { if (rnd() < 0.12) { m.op++; m.note = T(FL_I18N.L("FUTBOL_YOU_LOSE_IT_AND_THEY")); } else m.note = T(FL_I18N.L("FUTBOL_YOU_LOSE_THE_BALL_BUT")); }
              }),
            ],
          });
        } else {
          card({
            tag: TAG, iconSrc: ICON, title: `${tag} - ${T(FL_I18N.L("KID_EVENTS_DANGER"))}`,
            lead: `${m.note}<br><br>${pos.gk ? T(FL_I18N.L("FUTBOL_A_SHOT_IS_COMING_AT")) : T(FL_I18N.L("FUTBOL_THEY_BREAK_FORWARD_AND_YOU"))}`, rows,
            choices: pos.gk
              ? [
                  go(T(FL_I18N.L("FUTBOL_DIVE_LEFT")), () => { if (rnd() < 0.5 + A("reaction") / 300) m.note = T(FL_I18N.L("FUTBOL_GREAT_SAVE_YOU_TIP_IT")); else { m.op++; m.note = T(FL_I18N.L("FUTBOL_WRONG_WAY_IT_S_IN")); } }),
                  go(T(FL_I18N.L("FUTBOL_DIVE_RIGHT")), () => { if (rnd() < 0.5 + A("reaction") / 300) m.note = T(FL_I18N.L("FUTBOL_GREAT_SAVE_YOU_TIP_IT")); else { m.op++; m.note = T(FL_I18N.L("FUTBOL_WRONG_WAY_IT_S_IN")); } }),
                  go(T(FL_I18N.L("FUTBOL_STAY_BIG_AND_WAIT")), () => { if (rnd() < 0.45 + A("physical") / 400) m.note = T(FL_I18N.L("FUTBOL_YOU_MAKE_YOURSELF_BIG_AND")); else { m.op++; m.note = T(FL_I18N.L("FUTBOL_IT_GOES_THROUGH_YOU_GOAL")); } }),
                ]
              : [
                  go(T(FL_I18N.L("FUTBOL_SLIDE_IN")), () => { if (rnd() < 0.45 + A("defending") / 260) m.note = T(FL_I18N.L("FUTBOL_CLEAN_TACKLE_THE_CROWD_ROARS")); else if (rnd() < 0.45) { m.op++; m.note = T(FL_I18N.L("FUTBOL_YOU_MISS_THE_BALL_THEY")); } else m.note = T(FL_I18N.L("FUTBOL_YOU_MISS_IT_BUT_THE")); }),
                  go(T(FL_I18N.L("FUTBOL_READ_THE_PASS")), () => { if (rnd() < 0.4 + A("vision") / 300 + A("reaction") / 600) m.note = T(FL_I18N.L("FUTBOL_YOU_STEP_IN_AND_CUT")); else if (rnd() < 0.35) { m.op++; m.note = T(FL_I18N.L("FUTBOL_YOU_GUESSED_WRONG_THEY_SCORE")); } else m.note = T(FL_I18N.L("FUTBOL_WRONG_READ_BUT_THE_SHOT")); }),
                  go(T(FL_I18N.L("FUTBOL_DROP_AND_HOLD_THE_LINE")), () => { if (rnd() < 0.2) { m.op++; m.note = T(FL_I18N.L("FUTBOL_THEY_FIND_A_GAP_ANYWAY")); } else m.note = T(FL_I18N.L("FUTBOL_THE_LINE_HOLDS_THEY_HAVE")); }),
                ],
          });
        }
      };
      const finish = () => {
        m.my += poisson(lm * (1 - 0.1 * minutes.length));
        m.op += poisson(lo * (1 - 0.1 * minutes.length));
        let res = m.my > m.op ? "win" : m.my === m.op ? "draw" : "loss";
        let pens = false;
        const restDefault = () => {
        f.career.goals += m.goals;
        f.career.assists += m.assists;
        const fx = res === "win" ? { fame: 3, form: 6, club: 5, hype: 4, money: Math.round((f.wage || 50000) * 0.02) } : res === "draw" ? { form: 1, club: 1 } : { form: -5, club: -3, coach: -2, hype: -2 };
        const eff = applyEffects(f, fx);
        const text = `${f.club.name} ${m.my} - ${m.op} ${opp.name}${pens ? ` (${res === "win" ? T(FL_I18N.L("FUTBOL_WON_ON_PENALTIES")) : T(FL_I18N.L("FUTBOL_LOST_ON_PENALTIES"))})` : ""}`;
        if (cfg && res === "win") {
          addTrophy(f, cfg.name, "cup", f.club.cupLogo || f.club.logo, f.club.name);
          state.money = (Number(state.money) || 0) + Math.round((f.wage || 50000) * 0.5);
          sayIt(FL_I18N.L("FUTBOL_WE_WON_THE", { NAME: cfg.name }));
          playSnd("chaChing");
        }
        sayIt(res === "win" ? FL_I18N.L("FUTBOL_I_HELPED_BEAT_IN_A", { NAME: opp.name, MY: m.my, OP: m.op }) : res === "draw" ? FL_I18N.L("FUTBOL_WE_DREW_WITH", { MY: m.my, OP: m.op, NAME: opp.name }) : FL_I18N.L("FUTBOL_WE_LOST_TO", { MY: m.my, OP: m.op, NAME: opp.name }));
        card({
          tag: TAG, iconSrc: ICON, title: cfg ? (res === "win" ? `${cfg.name}: ${T("winners")}` : `${cfg.name}: ${T("runners-up")}`) : res === "win" ? T(FL_I18N.L("FUTBOL_DERBY_WON")) : res === "draw" ? T(FL_I18N.L("FUTBOL_DERBY_DRAWN")) : T(FL_I18N.L("FUTBOL_DERBY_LOST")),
          lead: cfg ? (res === "win" ? T(FL_I18N.L("FUTBOL_A_TROPHY_IS_A_TROPHY")) : T(FL_I18N.L("FUTBOL_SO_CLOSE_A_FINAL_LOST"))) : res === "win" ? T(FL_I18N.L("FUTBOL_THE_WHOLE_CITY_IS_SINGING")) : res === "draw" ? T(FL_I18N.L("FUTBOL_A_POINT_EACH_NOBODY_IS")) : T(FL_I18N.L("FUTBOL_A_QUIET_BUS_RIDE_HOME")),
          rows: [[T(FL_I18N.L("DIRECTOR_DATA_FINAL")), text], [T(FL_I18N.L("FUTBOL_YOUR_GOALS")), String(m.goals)], [T(FL_I18N.L("FUTBOL_YOUR_ASSISTS")), String(m.assists)], ...eff],
          ok: next,
        });
        };
        // [mod] cfg.onFinish takes over the ending (the continental cup updates its own table and bracket)
        const rest =
          cfg && cfg.onFinish
            ? () => {
                f.career.goals += m.goals;
                f.career.assists += m.assists;
                cfg.onFinish({ my: m.my, op: m.op, goals: m.goals, assists: m.assists, res, pens }, next);
              }
            : restDefault;
        if (cfg && res === "draw" && !cfg.group) {
          pens = true;
          penaltyShootout(f, f.club.name, opp.name, tm, to, (won) => {
            res = won ? "win" : "loss";
            rest();
          });
        } else rest();
      };
      card({
        tag: TAG, iconSrc: (f.club && f.club.logo) || ICON, title: `${f.club.name} vs ${opp.name}`,
        lead: cfg ? cfg.lead : T(FL_I18N.L("FUTBOL_THE_BIGGEST_MATCH_OF_YOUR")),
        rows: [[T(FL_I18N.L("PENALTY_OPPONENT")), opp.name], [T(FL_I18N.L("FUTBOL_YOUR_FORM")), `${Math.round(f.form)}%`], [T(FL_I18N.L("RELATIONSHIPS_AND_FITNESS")), `${Math.round(f.fit)}%`]],
        choices: [[T(FL_I18N.L("FUTBOL_KICK_OFF")), moment]],
      });
    };
  }

  // ------------------------------------------------------------------ events with memory
  // Past choices (f.memLog) come back later: follow-up events fire when an earlier event is still hanging around.
  const FOLLOWUPS = [
    {
      id: "fu_medical", title: FL_I18N.L("FUTBOL_THE_MEDICAL_FILE_LEAKS"),
      when: (f) => f.memLog.some((m) => m.id === "injury" && m.c === 2 && year() - m.y <= 4),
      text: () => FL_I18N.L("FUTBOL_A_JOURNALIST_HAS_YOUR_MEDICAL"),
      choices: [
        { t: FL_I18N.L("FUTBOL_ADMIT_IT_PUBLICLY"), e: { fame: -1, club: 3, coach: 3, hap: -3 }, msg: FL_I18N.L("FUTBOL_YOU_FACE_THE_CAMERAS_AND") },
        { t: FL_I18N.L("PARENT_EVENTS_DENY_EVERYTHING"), e: { club: -4, hap: -2 }, msg: FL_I18N.L("FUTBOL_YOU_DENY_IT_THEN_A"), risk: 0.5, riskE: { fame: -3, club: -6, coach: -5, hype: -4 }, riskMsg: FL_I18N.L("FUTBOL_NOBODY_BELIEVES_YOU_AND_THE") },
        { t: FL_I18N.L("FUTBOL_BLAME_THE_CLUB_DOCTOR"), e: { club: -6, coach: -2 }, msg: FL_I18N.L("FUTBOL_IT_WORKS_FOR_A_WEEK") },
      ],
    },
    {
      id: "fu_photos", title: FL_I18N.L("FUTBOL_THE_PHOTOS_RESURFACE"),
      when: (f) => f.memLog.some((m) => m.id === "party" && year() - m.y <= 3),
      text: () => FL_I18N.L("FUTBOL_PHOTOS_FROM_THAT_PARTY_ARE"),
      choices: [
        { t: FL_I18N.L("FUTBOL_POST_AN_APOLOGY"), e: { fame: -1, club: 2, hap: -2 }, msg: FL_I18N.L("FUTBOL_THE_APOLOGY_LANDS_WELL_ENOUGH") },
        { t: FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), e: { hype: -3, club: -2 }, msg: FL_I18N.L("FUTBOL_SILENCE_WORKS_UNTIL_IT_DOESN"), risk: 0.4, riskE: { money: -45000, hype: -4 }, riskMsg: FL_I18N.L("FUTBOL_A_SPONSOR_DROPS_YOU_OVER") },
        { t: FL_I18N.L("FUTBOL_CALL_A_LAWYER"), e: { money: -12000, hap: -1 }, msg: FL_I18N.L("FUTBOL_THE_PHOTOS_COME_DOWN_THE") },
      ],
    },
    {
      id: "fu_rival", title: FL_I18N.L("FUTBOL_THE_RIVALRY_BOILS_OVER"),
      when: (f) => f.memLog.some((m) => m.id === "rival" && year() - m.y <= 4),
      text: () => FL_I18N.L("FUTBOL_YOUR_OLD_RIVAL_IS_BACK"),
      choices: [
        { t: FL_I18N.L("FUTBOL_FUEL_THE_FIRE"), e: { fame: 3, hype: 5, club: -1, coach: -2 }, msg: FL_I18N.L("FUTBOL_EVERYONE_TALKS_ABOUT_YOU_THE") },
        { t: FL_I18N.L("FUTBOL_SHAKE_HANDS_IN_PUBLIC"), e: { fame: 1, club: 3, hap: 3 }, msg: FL_I18N.L("FUTBOL_A_CALM_PHOTO_A_CALM") },
        { t: FL_I18N.L("FUTBOL_SETTLE_IT_ON_THE_PITCH"), e: { form: 5, fit: -3 }, msg: FL_I18N.L("FUTBOL_YOU_TRAIN_LIKE_IT_IS"), risk: 0.25, riskE: { injury: 4 }, riskMsg: FL_I18N.L("FUTBOL_YOU_PUSH_TOO_HARD_AND") },
      ],
    },
    {
      id: "fu_manager", title: FL_I18N.L("FUTBOL_THE_MANAGER_REMEMBERS"),
      when: (f) => f.memLog.some((m) => (m.id === "disrespect" || m.id === "coach" || m.id === "criticism") && year() - m.y <= 3),
      text: () => FL_I18N.L("FUTBOL_THE_MANAGER_HAS_NOT_FORGOTTEN"),
      choices: [
        { t: FL_I18N.L("FUTBOL_ASK_FOR_A_PRIVATE_TALK"), e: { coach: 5, hap: 1 }, msg: FL_I18N.L("FUTBOL_HE_LISTENS_GRUDGINGLY_YOU_ARE") },
        { t: FL_I18N.L("FUTBOL_EVENTS_PROVE_IT_IN_TRAINING"), e: { form: 3, fit: -2, coach: 2 }, msg: FL_I18N.L("FUTBOL_YOU_WIN_EVERY_DRILL_HE") },
        { t: FL_I18N.L("FUTBOL_ASK_YOUR_AGENT_TO_FIND"), e: { coach: -4, club: -3 }, msg: FL_I18N.L("FUTBOL_WORD_GETS_OUT_THE_ATMOSPHERE") },
      ],
    },
    {
      id: "fu_agent", title: FL_I18N.L("FUTBOL_YOUR_AGENT_CALLS_IN_A"),
      when: (f) => f.memLog.some((m) => m.id === "agent" && year() - m.y <= 4),
      text: () => FL_I18N.L("FUTBOL_THE_AGENT_WHO_MADE_THINGS"),
      choices: [
        { t: FL_I18N.L("FUTBOL_DO_THE_FAVOR"), e: { money: 25000, club: -2, hype: 2 }, msg: FL_I18N.L("FUTBOL_HE_KEEPS_HIS_SIDE_YOU"), risk: 0.3, riskE: { fame: -3, club: -6, hype: -4 }, riskMsg: FL_I18N.L("FUTBOL_IT_TURNS_OUT_TO_BE") },
        { t: FL_I18N.L("MILEV_SEALS_REFUSE_POLITELY"), e: { hap: 1 }, msg: FL_I18N.L("FUTBOL_HE_TAKES_IT_BADLY_BUT") },
        { t: FL_I18N.L("FUTBOL_FIRE_HIM"), e: { money: -30000, hap: 2 }, msg: FL_I18N.L("FUTBOL_A_CLEAN_BREAK_FINDING_A") },
      ],
    },
    {
      id: "fu_sponsor", title: FL_I18N.L("FUTBOL_THE_SPONSOR_WANTS_A_FAVOR"),
      when: (f) => f.memLog.some((m) => m.id === "sponsor" && year() - m.y <= 4),
      text: () => FL_I18N.L("FUTBOL_THE_BRAND_THAT_SIGNED_YOU"),
      choices: [
        { t: FL_I18N.L("FUTBOL_DO_THE_CAMPAIGN"), e: { money: 60000, fame: 2, fit: -2 }, msg: FL_I18N.L("FUTBOL_A_LONG_SHOOT_A_BIG") },
        { t: FL_I18N.L("FUTBOL_STICK_TO_THE_CONTRACT"), e: { hap: 1 }, msg: FL_I18N.L("FUTBOL_THEY_GRUMBLE_AND_RESPECT_IT") },
        { t: FL_I18N.L("FUTBOL_RENEGOTIATE"), e: { money: 25000 }, msg: FL_I18N.L("FUTBOL_YOU_SQUEEZE_A_BIT_MORE"), risk: 0.3, riskE: { money: -20000, hype: -2 }, riskMsg: FL_I18N.L("FUTBOL_THEY_WALK_AWAY_FROM_THE") },
      ],
    },
  ];

  // ------------------------------------------------------------------ season flow
  function resultsStep(f) {
    return (next) => {
      if (f.simulatedAge === state.age) return next();
      let summary = null;
      let youth = null;
      if (f.pro) {
        summary = simulatePro(f);
      } else {
        youth = simulateYouth(f);
      }
      f.simulatedAge = state.age;
      renderAll();

      if (!f.pro) {
        const rows = [
          [T(FL_I18N.L("ACTING_SEASON")), `${year()} · ${T(FL_I18N.L("FUTBOL_YOUTH"))}`],
          [T(FL_I18N.L("KID_EVENTS_CLUB")), f.club ? f.club.name : T(FL_I18N.L("HOUSING_CARS_ACADEMY"))],
          [T(FL_I18N.L("FUTBOL_YOUTH_SCORE")), `${Math.round(youth.score)}%`],
          [T(FL_I18N.L("FUTBOL_APPEARANCES")), String(youth.apps)],
          [T(FL_I18N.L("FUTBOL_GOALS")), String(youth.goals)],
          [T(FL_I18N.L("FUTBOL_ASSISTS")), String(youth.assists)],
          [T(FL_I18N.L("FUTBOL_AVERAGE_RATING")), youth.rating.toFixed(1)],
          [T(FL_I18N.L("DIRECTOR_DEVELOPMENT")), `${youth.growth > 0 ? "+" : ""}${youth.growth} ${T("skill")}`],
          [T(FL_I18N.L("RELATIONSHIPS_AND_MONEY_2")), money(state.money)],
        ];
        if (f.injury) rows.push([T(FL_I18N.L("BASKETBALL_INJURY")), `${f.injury.weeks} ${T(FL_I18N.L("FUTBOL_WEEKS_LEFT"))}`]);
        if (hasTrophy(f, T(FL_I18N.L("FUTBOL_YOUTH_MVP")), year())) rows.push([T(FL_I18N.L("WAR_AND_AWARDS")), T(FL_I18N.L("FUTBOL_YOUTH_MVP"))]);
        card({
          iconSrc: (f.club && f.club.logo) || ICON,
          title: T(FL_I18N.L("FUTBOL_YOUTH_SEASON_REVIEW")),
          lead:
            youth.score >= 82
              ? T(FL_I18N.L("FUTBOL_THE_COACHES_ARE_TALKING_ABOUT"))
              : youth.score >= 65
                ? T(FL_I18N.L("FUTBOL_A_SOLID_YEAR_YOU_ARE"))
                : T(FL_I18N.L("FUTBOL_A_DIFFICULT_YEAR_THE_COACHES")),
          rows,
          bars: [
            [T(FL_I18N.L("SPIRITS_AND_SKILL")), f.skill],
            [T(FL_I18N.L("RELATIONSHIPS_AND_FITNESS")), f.fit],
            [T(FL_I18N.L("SETUP_AND_FAME")), f.fame],
          ],
          ok: () => objectiveReview(f, youth, next),
        });
        return;
      }

      const rows = [
        [T(FL_I18N.L("KID_EVENTS_CLUB")), `${f.club.name} · ${summary.league}`],
        [T(FL_I18N.L("INSTRUMENTS_FINISH")), `${ordinal(summary.position)} · ${summary.points} ${T("pts")}`],
        [T(FL_I18N.L("FAMILY_TREE_RECORD")), `${summary.wins}W ${summary.draws}D ${summary.losses}L`],
        [T(FL_I18N.L("FUTBOL_APPEARANCES")), String(summary.apps)],
        [T(FL_I18N.L("FUTBOL_GOALS")), String(summary.goals)],
        [T(FL_I18N.L("FUTBOL_ASSISTS")), String(summary.assists)],
      ];
      if (posOf(f).gk) rows.push([T(FL_I18N.L("FUTBOL_CLEAN_SHEETS")), String(summary.cleanSheets)]);
      rows.push([T(FL_I18N.L("FUTBOL_AVERAGE_RATING")), summary.rating.toFixed(1)]);
      rows.push([T(FL_I18N.L("FUTBOL_CUP_2")), summary.cupResult]);
      rows.push([T(FL_I18N.L("CARS_CONTINENTAL")), summary.contResult]);
      if (summary.natOut && summary.natOut.length) rows.push(...summary.natOut);
      if (summary.awards.length) rows.push([T(FL_I18N.L("WAR_AND_AWARDS")), summary.awards.join(", ")]);
      rows.push([T(FL_I18N.L("FUTBOL_SEASON_EARNINGS")), money(summary.salary)]);
      rows.push([T(FL_I18N.L("MAFIA_CONTRACT")), summary.expired ? T(FL_I18N.L("FUTBOL_EXPIRED")) : `${f.contract.years} ${T("years")}`]);
      card({
        iconSrc: (f.club && f.club.logo) || ICON,
        title: `${year()} · ${T(FL_I18N.L("FUTBOL_SEASON_REVIEW"))}`,
        lead:
          summary.position === 1
            ? T(FL_I18N.L("FUTBOL_CHAMPIONS_THE_CITY_IS_GOING"))
            : summary.position <= 4
              ? T(FL_I18N.L("FUTBOL_A_STRONG_FINISH_EUROPEAN_NIGHTS"))
              : summary.position <= 10
                ? T(FL_I18N.L("FUTBOL_MID_TABLE_SAFE_FORGETTABLE_AND"))
                : T(FL_I18N.L("FUTBOL_A_RELEGATION_FIGHT_NOBODY_ENJOYED")),
        rows,
        bars: [
          [T(FL_I18N.L("SPIRITS_AND_SKILL")), f.skill],
          [T(FL_I18N.L("RELATIONSHIPS_AND_FITNESS")), f.fit],
          ...ATTRS.map((a) => [a.n, Math.round(f.attrs[a.id])]),
        ],
        ok: () => objectiveReview(f, summary, next),
      });
    };
  }

  function buildSeasonSteps(f) {
    const steps = [];
    steps.push((next) => statusCard(f, next));
    steps.push(objectiveStep(f));
    const age = state.age;
    const scouted = f.scouted || f.academy;
    if (!f.pro && !scouted && age >= 15 && (f.skill >= 85 || f.gifted || (f.waitAcademy || 0) > 0 || age >= 18 || (age >= 16 && rnd() < Math.max(0, (scoutAppeal(f) - 60) / 110)))) {
      steps.push(scoutStep(f));
    }
    f.fatigue = Math.max(10, (f.fatigue || 0) - 45); // off-season rest
    f.trainLeft = f.pro ? 4 : 3; // training blocks you can use this season, whenever you want (see trainNow)
    if (!f.pro) {
      steps.push(counted(f, momentStep("youth", f)));
      if (age >= 17) steps.push(promotionStep(f));
    } else {
      steps.push(counted(f, momentStep("league", f)));
      steps.push(momentStep("cup", f)); // competitions never count toward the event cap
      steps.push(rnd() < 0.4 ? secondaryCupStep(f) : keyMatchStep(f)); // [mod] sometimes a lesser cup instead of the derby
      const qualified = f.qualified || (f.lastSeason && f.lastSeason.qualified) || (f.club && f.club.rep >= 87);
      if (qualified) steps.push(momentStep("continental", f));
      if (f.nat.called && (isWorldCupYear() || isContinentalYear())) steps.push(natCallStep(f)); // [mod] the tournament is played week by week
    }
    steps.push(resultsStep(f));
    if (f.pro) steps.push(transferStep(f));
    const slots = 2 + (rnd() < 0.6 ? 1 : 0) + (rnd() < 0.35 ? 1 : 0) + (rnd() < 0.15 ? 1 : 0);
    for (let i = 0; i < slots; i++) steps.push(eventStep(f));
    return steps;
  }

  function runSteps(f, steps, done) {
    let i = 0;
    let ended = false;
    const finish = () => {
      if (ended) return;
      ended = true;
      resumeFlow = null;
      done();
    };
    const next = () => {
      stepAt = Date.now();
      resumeFlow = next;
      if (state.dead || !f.active || state.prison) {
        f.pending = false;
        f.flowDone = true;
        return finish();
      }
      if (i >= steps.length) return finish();
      const step = steps[i++];
      const open = () => {
        try {
          step(next);
        } catch (err) {
          console.warn("[futbol] step", err);
          next();
        }
      };
      if (typeof queuePopup === "function") queuePopup(open);
      else setTimeout(open, 350);
    };
    next();
  }

  let flowActive = false;
  // [fix] the season flow is a chain of popups. If one gets dropped (jCard returns early, another event
  // replaces the card...) `next` is never called and flowActive stays true: age up was blocked until reload.
  let stepAt = 0;
  let resumeFlow = null;
  function flowStalled() {
    if (!flowActive || !resumeFlow) return false;
    if (Date.now() - stepAt < 2500) return false;
    const evOpen = typeof evWrap !== "undefined" && evWrap && evWrap.classList.contains("open");
    const queued = typeof popupQueue !== "undefined" && popupQueue.length > 0;
    return !evOpen && !queued && !document.querySelector(".notice-wrap");
  }
  function beginSeason(force) {
    const f = F();
    if (!f.active || state.dead) return;
    if (state.prison) {
      f.pending = false;
      noticeIt(T(FL_I18N.L("FUTBOL_FOOTBALL_CAREER")), T(FL_I18N.L("FUTBOL_YOU_CANNOT_PLAY_FOOTBALL_FROM")), null, true);
      return;
    }
    if (f.pending && !flowActive) f.pending = false; // stale flag (the page was reloaded mid-season)
    if (f.pending) {
      noticeIt(T(FL_I18N.L("FUTBOL_SEASON_IN_PROGRESS")), T(FL_I18N.L("FUTBOL_ANSWER_THE_CURRENT_FOOTBALL_DECISION")), null, true);
      return;
    }
    if (f.seasonAge === state.age && !force) return;
    if (f.simulatedAge === state.age) return;
    f.pending = true;
    f.pendingAt = Date.now();
    f.flowDone = false;
    f.seasonAge = state.age;
    // [mod] inflation: the held contract keeps pace (3%/yr, same as every other job)
    if (typeof window.inflFx === "function" && f.wage) {
      const gap = f.lastInflYear != null ? year() - f.lastInflYear : 0;
      if (gap > 0) {
        const k = Math.pow(1.03, gap);
        f.wage = Math.round((f.wage * k) / 1000) * 1000;
        if (f.contract && f.contract.wage) f.contract.wage = f.wage;
      }
    }
    f.lastInflYear = year();
    if (f.club && f.clubTrack !== f.club.name) {
      f.joinedYear = f.clubTrack === undefined ? year() - 5 : year(); // old saves: assume a long stay
      f.clubTrack = f.club.name;
    }
    f.evCount = 0;
    f.mods = { atk: 0, def: 0, luck: 0 };
    f.momentsUsed = [];
    f.highlights = [];
    const steps = buildSeasonSteps(f);
    syncJob(f);
    flowActive = true;
    runSteps(f, steps, () => {
      flowActive = false;
      f.pending = false;
      f.flowDone = true;
      f.pendingAt = 0;
      renderAll();
    });
  }

  function yearTick() {
    const f = state.futbol;
    if (!f || !f.active || f.retired || state.dead) return;
    if (state.prison) {
      f.pending = false;
      return;
    }
    if (f.pending && !flowActive) f.pending = false;
    if (f.pending) return;
    if (f.seasonAge === state.age) return;
    beginSeason(false);
  }
  // ------------------------------------------------------------------ ui helpers
  const backIcon = () => (typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;");
  const row = (id, icon, title, sub, dis, tail) =>
    `<div class="row${dis ? " dis" : ""}"${id ? ` id="${id}"` : ""}><img src="${icon}" alt=""><div class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></div>${dis ? "" : tail === undefined ? chev() : tail}</div>`;
  const section = (t) => `<div class="sec">${esc(t)}</div>`;
  const tap = (id, fn) => {
    const el = document.getElementById(id);
    if (el && !el.classList.contains("dis"))
      el.onclick = () => {
        playSnd("choice");
        fn();
      };
  };
  const openScreen = (title, fn) => {
    if (typeof screen === "undefined" || typeof sList === "undefined" || typeof sTitle === "undefined") return false;
    screen.classList.add("open");
    sTitle.textContent = String(title).toUpperCase();
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    if (typeof sBack !== "undefined" && sBack) {
      sBack.innerHTML = backIcon();
      sBack.onclick = typeof fn === "function" ? fn : () => typeof openSpecialCareers === "function" && openSpecialCareers();
    }
    sList.scrollTop = 0;
    return true;
  };

  // ------------------------------------------------------------------ hub
  function ageOk(f) {
    return f.active && !f.retired;
  }

  function clubBanner(f) {
    if (!f.club) return T(FL_I18N.L("FUTBOL_NO_CLUB"));
    return `${f.club.name} · ${f.club.lName || ""}`;
  }

  // ------------------------------------------------------------------ train when YOU decide
  function trainNow(f) {
    const order = f.pro ? ["pre", "early", "mid", "run"] : ["pre", "mid", "run"];
    const left = f.trainLeft || 0;
    if (state.prison) return noticeIt(T(FL_I18N.L("FIGHTER_TRAINING")), T(FL_I18N.L("FUTBOL_YOU_CANNOT_TRAIN_FROM_PRISON")), null, true);
    if (left <= 0)
      return noticeIt(T(FL_I18N.L("FIGHTER_TRAINING")), T(FL_I18N.L("FUTBOL_YOU_HAVE_USED_ALL_THE")), () => openFutbol(), true);
    if (f.injury)
      return noticeIt(T(FL_I18N.L("FIGHTER_TRAINING")), T(FL_I18N.L("FUTBOL_YOU_ARE_INJURED_LET_IT")), () => openFutbol(), true);
    const key = order[Math.min(order.length - 1, Math.max(0, order.length - left))];
    weekBlockStep(f, key, true)(() => {
      f.trainLeft = Math.max(0, (f.trainLeft || 0) - 1);
      openFutbol();
    });
  }

  // ------------------------------------------------------------------ hub tabs
  if (!document.getElementById("flFbCss")) {
    const st = document.createElement("style");
    st.id = "flFbCss";
    st.textContent = ".fb-tabs{display:flex;gap:6px;padding:8px 12px 4px}.fb-tabs button{flex:1;min-height:42px;border-radius:999px;border:2px solid #1a6fd1;background:transparent;color:#1a6fd1;font:inherit;font-weight:800;cursor:pointer;touch-action:manipulation}.fb-tabs button.on{background:#1a6fd1;color:#fff}";
    document.head.appendChild(st);
  }
  function applyTabs(f) {
    const tab = f.tab || "today";
    const groups = [];
    let g = -1;
    [...sList.children].forEach((k) => {
      if (k.classList.contains("sec")) g++;
      (groups[Math.max(g, 0)] ||= []).push(k);
    });
    const keep = { today: [0, 2], career: [1], club: [3] }[tab] || [0, 2];
    groups.forEach((arr, i) => {
      if (!keep.includes(i)) arr.forEach((n) => (n.style.display = "none"));
    });
    const play = document.getElementById("fbPlay");
    if (tab === "today") {
      const st = document.getElementById("fbStatus");
      const col = (v) => (v >= 35 ? "#2fa03b" : v >= 15 ? "#f5841f" : "#b3261e");
      const bar = (label, v, hint, color) => (window.FL_BARS ? FL_BARS.html(label, v, color, hint) : `<div style="margin:5px 0"><b>${esc(label)}</b> ${Math.round(v)}% ${esc(hint)}</div>`);
      const coachTxt = f.coachRel >= 75 ? T(FL_I18N.L("FUTBOL_HE_TRUSTS_YOU")) : f.coachRel >= 45 ? T(FL_I18N.L("ERA_ACTIVITIES_FINE")) : f.coachRel >= 20 ? T(FL_I18N.L("FUTBOL_ON_THIN_ICE")) : T(FL_I18N.L("FUTBOL_FROZEN_OUT"));
      const clubTxt = f.clubRel >= 75 ? T(FL_I18N.L("FUTBOL_THEY_WANT_YOU")) : f.clubRel >= 45 ? T(FL_I18N.L("ERA_ACTIVITIES_FINE")) : f.clubRel >= 25 ? T(FL_I18N.L("FUTBOL_COOLING")) : T(FL_I18N.L("FUTBOL_THEY_WANT_YOU_GONE"));
      if (st)
        st.insertAdjacentHTML(
          "afterend",
          `<div class="row" style="flex-direction:column;align-items:stretch;height:auto;padding:8px 14px">${bar(T(FL_I18N.L("FUTBOL_COACH_RELATIONSHIP")), f.coachRel, coachTxt, col(f.coachRel))}${bar(T(FL_I18N.L("FUTBOL_CLUB_RELATIONSHIP")), f.clubRel, clubTxt, col(f.clubRel))}${bar(T(FL_I18N.L("RELATIONSHIPS_AND_FITNESS")), f.fit, f.injury ? T(FL_I18N.L("BASKETBALL_INJURED")) : fatigueLabel(f.fatigue || 0), col(f.fit))}${bar(T(FL_I18N.L("SETUP_AND_FAME")), f.fame || 0, T(FL_I18N.L("FUTBOL_FANS")), "fame")}<div style="font-size:11px;opacity:.65;margin-top:2px">${esc(T(FL_I18N.L("FUTBOL_THE_COACH_DECIDES_YOUR_MINUTES")))}</div></div>`,
        );
    }
    if (play && tab === "today") {
      const ob = f.obj && f.obj.year === year() ? f.obj : null;
      play.insertAdjacentHTML("afterend", row("fbObj", E("1f3c6"), T(FL_I18N.L("FUTBOL_SEASON_OBJECTIVES")), ob ? ob.list.map((o) => T(o.label)).join(" · ") : T(FL_I18N.L("FUTBOL_SET_WHEN_THE_SEASON_STARTS"))));
      tap("fbObj", () => {
        if (!ob) return noticeIt(T(FL_I18N.L("FUTBOL_SEASON_OBJECTIVES")), T(FL_I18N.L("FUTBOL_THE_CLUB_SETS_YOUR_GOALS")), null, true);
        card({ tag: CAREER, iconSrc: E("1f3c6"), title: T(FL_I18N.L("FUTBOL_SEASON_OBJECTIVES")), lead: T(FL_I18N.L("FUTBOL_WHAT_THE_CLUB_EXPECTS_FROM")), rows: ob.list.map((o, i) => [`${T(FL_I18N.L("FUTBOL_GOAL"))} ${i + 1}`, `${T(o.label)}${ob.reviewed ? "" : ""}`]), ok: () => openFutbol() });
      });
    }
    if (play && tab === "today") {
      const total = f.pro ? 4 : 3;
      const left = f.trainLeft || 0;
      play.insertAdjacentHTML(
        "afterend",
        row("fbTrainNow", E("1f4aa"), T(FL_I18N.L("FIGHTER_TRAINING")), f.injury ? T(FL_I18N.L("FUTBOL_INJURED_YOU_CANNOT_TRAIN_RIGHT")) : `${left}/${total} ${T(FL_I18N.L("FUTBOL_BLOCKS_LEFT_THIS_SEASON"))} · ${T(FL_I18N.L("FUTBOL_FATIGUE"))} ${Math.round(f.fatigue || 0)}%`, !left || !!f.injury),
      );
      tap("fbTrainNow", () => trainNow(f));
    }
    const labels = [["today", T(FL_I18N.L("INVEST_TODAY"))], ["career", T(FL_I18N.L("JOBS_AND_CAREER_2"))], ["club", T(FL_I18N.L("KID_EVENTS_CLUB"))]];
    sList.insertAdjacentHTML("afterbegin", `<div class="fb-tabs">${labels.map(([k, n]) => `<button data-tab="${k}" class="${k === tab ? "on" : ""}">${esc(n)}</button>`).join("")}</div>`);
    sList.querySelectorAll(".fb-tabs button").forEach((b) => {
      b.onclick = () => {
        f.tab = b.dataset.tab;
        playSnd("choice");
        openFutbol();
      };
    });
  }

  function openFutbol() {
    const f = F();
    playSnd("choice");
    openScreen(CAREER, () => typeof openSpecialCareers === "function" && openSpecialCareers());

    if (!ageOk(f)) {
      const retired = f.retired;
      sList.innerHTML =
        section(retired ? T(FL_I18N.L("FUTBOL_CAREER_FINISHED")) : T(FL_I18N.L("RELATIONSHIPS_AND_FOOTBALL"))) +
        (retired
          ? row("fbSummary", E("1f3c1"), T(FL_I18N.L("FUTBOL_CAREER_SUMMARY")), `${f.career.apps} ${T("apps")} · ${f.career.goals} ${T("goals")} · ${f.trophies.length} ${T("trophies")}`) +
            row("fbTrophies", E("1f3c6"), T(FL_I18N.L("FUTBOL_TROPHY_CABINET")), `${f.trophies.length} ${T(FL_I18N.L("FUTBOL_PIECES_OF_SILVERWARE"))}`) +
            row("fbHistory", E("1f4d6"), T(FL_I18N.L("FUTBOL_SEASON_HISTORY")), `${f.history.length} ${T("seasons")}`)
          : row("fbStart", ICON, T(FL_I18N.L("FUTBOL_START_A_FOOTBALL_CAREER")), T(FL_I18N.L("FUTBOL_HIGH_SCHOOL_TEAM_ACADEMY_FIRST"))) +
            row("fbAbout", E("1f4d6"), T(FL_I18N.L("DRIFT_HOW_IT_WORKS")), T(FL_I18N.L("FUTBOL_TRAINING_SCOUTS_CONTRACTS_CUPS_AND"))));
      if (retired) {
        tap("fbSummary", () => careerSummaryCard(f));
        tap("fbTrophies", () => trophyScreen(f));
        tap("fbHistory", () => historyScreen(f));
      } else {
        tap("fbStart", () => startCareer());
        tap("fbAbout", () => aboutCard());
      }
      const foot = document.createElement("div");
      foot.className = "mm-foot";
      foot.style.padding = "10px 14px";
      foot.style.textAlign = "left";
      foot.textContent = retired
        ? FL_I18N.L("FUTBOL_A_FOOTBALL_LIFE_ENDS_BUT")
        : FL_I18N.L("FUTBOL_YOU_CAN_START_A_FOOTBALL");
      sList.appendChild(foot);
      return;
    }

    const last = f.lastSeason;
    const pendingTxt = f.pending ? T(FL_I18N.L("FUTBOL_DECISION_WAITING")) : f.seasonAge === state.age && f.simulatedAge === state.age ? T(FL_I18N.L("FUTBOL_SEASON_PLAYED")) : T(FL_I18N.L("FUTBOL_READY_TO_PLAY"));
    sList.innerHTML =
      section(T(FL_I18N.L("MONEY_AND_STATUS_2"))) +
      row("fbStatus", (f.club && f.club.logo) || ICON, f.youth ? T(FL_I18N.L("FUTBOL_YOUTH_PLAYER")) : T(FL_I18N.L("FUTBOL_PROFESSIONAL_FOOTBALLER")), `${clubBanner(f)} · ${posName(f)} · ${Math.round(f.skill)}% ${T("skill")}`) +
      row("fbPlay", E("26bd"), f.pending ? T(FL_I18N.L("FUTBOL_RESUME_THE_SEASON")) : T(FL_I18N.L("FUTBOL_PLAY_THIS_SEASON")), `${year()} · ${pendingTxt}`) +
      section(T(FL_I18N.L("JOBS_AND_CAREER_2"))) +
      row("fbTrophies", E("1f3c6"), T(FL_I18N.L("FUTBOL_TROPHY_CABINET")), `${f.trophies.length} ${T("trophies")} · ${f.career.goals} ${T(FL_I18N.L("FUTBOL_CAREER_GOALS"))}`) +
      row("fbStats", E("1f4ca"), T(FL_I18N.L("FUTBOL_CAREER_NUMBERS")), `${f.career.apps} ${T("apps")} · ${f.career.goals} ${T("goals")} · ${f.career.assists} ${T("assists")}`) +
      row("fbNat", flagFor(f), T(FL_I18N.L("FUTBOL_NATIONAL_TEAM")), f.nat.called ? `${f.nat.caps} ${T("caps")} · ${f.nat.goals} ${T("goals")}` : T(FL_I18N.L("FUTBOL_NOT_CALLED_UP_YET"))) +
      row("fbHistory", E("1f4d6"), T(FL_I18N.L("FUTBOL_SEASON_HISTORY")), `${f.history.length} ${T("seasons")}${last ? ` · ${T("last")}: ${ordinal(last.position)}` : ""}`) +
      row("fbTable", E("1f4ca"), T(FL_I18N.L("FUTBOL_LEAGUE_TABLES")), currentTable(f) ? `${T(FL_I18N.L("BASKETBALL_POSITION"))}: ${currentTable(f).rows.findIndex((r) => r.me) + 1} · ${T(FL_I18N.L("FUTBOL_ALL_LEAGUES"))}` : T(FL_I18N.L("FUTBOL_ALL_LEAGUES_UPDATED_EVERY_YEAR"))) +
      row("fbSquad", E("1f465"), T(FL_I18N.L("FUTBOL_SQUAD_AND_TEAMMATES")), f.club ? `${f.club.name} · ${T(FL_I18N.L("FUTBOL_SEE_WHO_YOU_PLAY_WITH"))}` : T(FL_I18N.L("FUTBOL_NO_CLUB_YET"))) +
      row("fbCont", E("1f3c6"), f.cont ? f.cont.name : T(FL_I18N.L("FUTBOL_CONTINENTAL_CUP")), f.cont ? (f.cont.done ? (f.cont.champion ? T(FL_I18N.L("BASKETBALL_CHAMPIONS")) : T(FL_I18N.L("FIGHTER_KNOCKED_OUT"))) : `${T(FL_I18N.L("WEEK_WEEK"))} ${Math.min(7, f.cont.week + 1)}`) : f.qualified ? T(FL_I18N.L("FUTBOL_QUALIFIED_FOR_NEXT_SEASON")) : T(FL_I18N.L("JOBS_AND_NOT_QUALIFIED"))) +
      section(T(FL_I18N.L("FUTBOL_ACTIONS"))) +
      row("fbTrain", E("1f4aa"), T(FL_I18N.L("FUTBOL_EXTRA_TRAINING_SESSION")), f.extraYear === year() ? T(FL_I18N.L("SERIAL_KILLER_ALREADY_DONE_THIS_YEAR")) : `${money(15000)} · +${T(FL_I18N.L("FUTBOL_SKILL_AND_FITNESS"))}`, f.extraYear === year()) +
      row("fbPen", E("26bd"), T(FL_I18N.L("PENALTY_PENALTY_PRACTICE")), f.penBest != null ? `${T(FL_I18N.L("FUTBOL_BEST"))}: ${f.penBest}/5` : T(FL_I18N.L("FUTBOL_AIM_WITH_THE_MOUSE_AND"))) +
      row("fbAgent", E("1f4bc"), T(FL_I18N.L("FUTBOL_ASK_YOUR_AGENT_FOR_OFFERS")), T(FL_I18N.L("FUTBOL_TEST_THE_TRANSFER_MARKET_NOW"))) +
      row("fbRehab", E("1f3e5"), T(FL_I18N.L("FUTBOL_INTENSIVE_REHAB")), f.injury ? `${money(20000)} · ${T(FL_I18N.L("FUTBOL_CUT_THE_INJURY_SHORT"))}` : T(FL_I18N.L("FUTBOL_NO_INJURY_RIGHT_NOW")), !f.injury) +
      section(T(FL_I18N.L("MAFIA_CONTRACT"))) +
      row("fbContract", E("1f4dd"), T(FL_I18N.L("FUTBOL_CONTRACT_AND_WAGES")), `${money(f.wage)}/${T("yr")} · ${f.contract && f.contract.years ? `${f.contract.years} ${T("years")}` : T(FL_I18N.L("FUTBOL_NO_CONTRACT"))}`) +
      row("fbRetire", E("1f3c1"), T(FL_I18N.L("MILEV_RANGERS_RETIRE")), T(FL_I18N.L("FUTBOL_HANG_UP_THE_BOOTS_AND")));

    applyTabs(f);
    tap("fbStatus", () => {
      statusCard(f, () => openFutbol(), [[FL_I18N.L("FIGHTER_HYPE"), `${Math.round(f.hype)}%`], [FL_I18N.L("FIGHTER_COACH"), `${Math.round(f.coachRel)}%`]]);
    });
    tap("fbPlay", () => {
      if (f.pending) {
        noticeIt(T(FL_I18N.L("FUTBOL_SEASON_IN_PROGRESS")), T(FL_I18N.L("FUTBOL_ANSWER_THE_QUESTION_ON_SCREEN")), null, true);
        return;
      }
      if (f.simulatedAge === state.age) {
        card({
          iconSrc: E("1f4c5"),
          title: T(FL_I18N.L("FUTBOL_ALREADY_PLAYED")),
          lead: T(FL_I18N.L("FUTBOL_YOU_HAVE_PLAYED_THIS_SEASON")),
          rows: [
            [T(FL_I18N.L("ACTING_SEASON")), `${year()}`],
            [T(FL_I18N.L("MONEY_AND_NEXT")), String(year() + 1)],
          ],
          ok: () => openFutbol(),
        });
        return;
      }
      beginSeason(true);
    });
    tap("fbTrophies", () => trophyScreen(f));
    tap("fbStats", () => careerSummaryCard(f));
    tap("fbNat", () => nationalScreen(f));
    tap("fbHistory", () => historyScreen(f));
    tap("fbTable", () => tablesScreen(f));
    tap("fbSquad", () => squadScreen(f));
    tap("fbCont", () => contScreen(f));
    tap("fbTrain", () => extraTraining(f));

tap("fbCountryLeague", () => {
    if (!state.job || !state.job.football) return;
    card({
      iconSrc: ICON,
      title: T(FL_I18N.L("FUTBOL_SELECT_COUNTRY_LEAGUE")),
      lead: T(FL_I18N.L("FUTBOL_CHOOSE_A_CONTINENT_TO_SEE")),
      rows: [
        [T(FL_I18N.L("WW_EUROPE")), ""],
        [T(FL_I18N.L("FUTBOL_AMERICA")), ""],
      ],
      buttons: [
        [
          T(FL_I18N.L("WW_EUROPE")),
          () => showCountriesCard("europe"),
        ],
        [
          T(FL_I18N.L("FUTBOL_AMERICA")),
          () => showCountriesCard("america"),
        ],
      ],
      ok: () => {},
    });
  });
    tap("fbAgent", () => agentCard(f));
    tap("fbPen", () => penaltyPractice(f));
    tap("fbRehab", () => rehabCard(f));
    tap("fbContract", () => contractCard(f));
    tap("fbRetire", () => retireCard(f));
    sList.scrollTop = 0;
  }

  function aboutCard() {
    card({
      iconSrc: E("1f4d6"),
      title: T(FL_I18N.L("FUTBOL_HOW_THE_FOOTBALL_LIFE_WORKS")),
      lead:
        T(FL_I18N.L("FUTBOL_YOU_START_IN_YOUR_HIGH")) +
        "<br><br>" +
        T(FL_I18N.L("FUTBOL_EVERY_YEAR_YOU_PICK_A")) +
        "<br><br>" +
        T(FL_I18N.L("FUTBOL_AT_15_IF_YOUR_SKILL")) +
        "<br><br>" +
        T(FL_I18N.L("FUTBOL_FROM_17_TO_20_YOU")),
      rows: [
        [T(FL_I18N.L("BANK_HEIST_ENTRY")), T(FL_I18N.L("FUTBOL_OCCUPATION_SPECIAL_CAREERS_FOOTBALL_CAREER"))],
        [T(FL_I18N.L("FUTBOL_TROPHIES")), T(FL_I18N.L("FUTBOL_KEPT_FOREVER_IN_YOUR_CABINET"))],
        [T(FL_I18N.L("FUTBOL_RULE")), T(FL_I18N.L("FUTBOL_ONE_SEASON_PER_YEAR_OF"))],
      ],
      ok: () => openFutbol(),
    });
  }

  // ------------------------------------------------------------------ start
  function schoolClub() {
    const home = leagueForCountry(state.country) || LEAGUES[0];
    const city = String(state.city || state.country || "").trim();
    const name = `${city || T(FL_I18N.L("SPEND_EVENTS_HOME"))} ${T(FL_I18N.L("JOBS_HIGH_SCHOOL"))}`;
    return {
      id: "school",
      name,
      logo: ICON,
      rep: 34,
      division: 1,
      lId: home.id,
      lName: home.name,
      lLogo: home.logo || "",
      country: home.country || "",
      flag: home.flag || "",
      cup: home.cup,
      cupLogo: home.cupLogo || home.logo || "",
      continental: home.continental,
      conf: home.conf,
    };
  }

  function startCareer() {
    if (state.prison) return noticeIt(CAREER, T(FL_I18N.L("FUTBOL_YOU_CANNOT_START_A_FOOTBALL")), null, true);
    if (state.dead) return;
    const f = F();
    if (f.active && !f.retired) return openFutbol();
    if (window.FL_CAREERS && !window.FL_CAREERS.canStart(FL_I18N.L("CAREER_DOCK_FOOTBALLER"))) return;
    if (state.age < 10) return noticeIt(CAREER, T(FL_I18N.L("FUTBOL_YOU_NEED_TO_BE_AT")), null, true);
    if (state.age > 34) return noticeIt(CAREER, T(FL_I18N.L("FUTBOL_IT_IS_TOO_LATE_TO")), null, true);

    const health = Number(state.stats && state.stats.Health) || 60;
    const smarts = Number(state.stats && state.stats.Smarts) || 50;
    f.v = 1;
    f.active = true;
    f.retired = false;
    f.pro = false;
    f.youth = true;
    f.academy = false;
    f.scouted = false;
    f.club = schoolClub();
    f.pos = -1;
    f.skill = clampN(30 + health * 0.25 + smarts * 0.05 + ri(0, 10), 28, 68);
    f.fit = clampN(55 + health * 0.3 + ri(0, 10), 45, 90);
    f.fame = 0;
    f.form = 50;
    f.coachRel = 55;
    f.clubRel = 55;
    f.potential = rnd() < 0.1 ? ri(91, 99) : rnd() < 0.28 ? ri(83, 92) : ri(66, 84);
    f.gifted = f.potential >= 90;
    f.wage = 0;
    f.contract = { wage: 0, years: 0, release: 0 };
    f.trophies = [];
    f.history = [];
    f.highlights = [];
    f.career = { apps: 0, goals: 0, assists: 0, seasons: 0 };
    f.nat = { called: false, caps: 0, goals: 0, debut: 0, hist: [] };
    f.lastSeason = null;
    f.lastYouth = null;
    f.injury = null;
    f.ban = 0;
    f.mods = { atk: 0, def: 0, luck: 0 };
    f.recent = [];
    f.momentsUsed = [];
    f.seasonAge = -1;
    f.simulatedAge = -1;
    f.seasonNo = 0;
    f.flowDone = false;
    f.pending = false;
    syncJob(f);
    positionScreen(f);
  }

  function positionScreen(f) {
    const groups = [
      [T(FL_I18N.L("CRIME_AND_ATTACK_2")), ["ST", "LW", "RW"]],
      [T(FL_I18N.L("FUTBOL_MIDFIELD")), ["CAM", "CM", "CDM"]],
      [T(FL_I18N.L("FUTBOL_DEFENCE")), ["FB", "CB"]],
      [T(FL_I18N.L("BODY_GENES_GOALKEEPER")), ["GK"]],
    ];
    const lines = groups
      .map(
        ([g, ids]) =>
          section(g) +
          ids
            .map((id) => {
              const i = POS_BY_ID[id];
              const p = POSITIONS[i];
              const hint = p.gk
                ? T(FL_I18N.L("FUTBOL_SAVES_CLEAN_SHEETS_AND_A"))
                : p.goal > 1
                  ? T(FL_I18N.L("FUTBOL_GOALS_GLORY_AND_THE_BLAME"))
                  : p.assist > 1
                    ? T(FL_I18N.L("FUTBOL_CHANCES_CREATED_ASSISTS_AND_THE"))
                    : p.def > 1.2
                      ? T(FL_I18N.L("FUTBOL_DUELS_TACKLES_AND_THE_LEAST"))
                      : T(FL_I18N.L("FUTBOL_THE_ENGINE_ROOM_RUNNING_PASSING"));
              return row(`pos${i}`, E(p.gk ? "1f9e4" : "26bd"), p.n, hint);
            })
            .join(""),
      )
      .join("");
    openScreen(T(FL_I18N.L("FUTBOL_CHOOSE_YOUR_POSITION")), () => openFutbol());
    sList.innerHTML =
      `<div class="mm-foot" style="padding:8px 14px;text-align:left">${esc(T(FL_I18N.L("FUTBOL_YOUR_POSITION_DECIDES_HOW_YOU")))}</div>` +
      lines;
    POSITIONS.forEach((p, i) => tap(`pos${i}`, () => confirmPosition(f, i)));
    sList.scrollTop = 0;
  }

  function confirmPosition(f, i) {
    const p = POSITIONS[i];
    const boost = p.gk ? { fit: 2 } : p.goal > 1 ? { skill: 1 } : p.def > 1.2 ? { fit: 2 } : { skill: 1 };
    f.pos = i;
    applyEffects(f, boost);
    syncJob(f);
    const quit = () => {
      f.active = false;
      f.retired = false;
      clearFootballJob();
      sayIt(FL_I18N.L("FUTBOL_I_WAS_CUT_FROM_MY"));
      if (typeof openSpecialCareers === "function") openSpecialCareers();
    };
    // [mod] the school coach does not take everyone: tryout chance from skill and fitness, one retry after training
    const tryout = (chance, attempt) => {
      if (rnd() < chance) return showTeam();
      card({
        iconSrc: E("1f61e"),
        title: T(FL_I18N.L("FUTBOL_CUT_FROM_THE_TEAM")),
        lead: attempt === 0
          ? T(FL_I18N.L("FUTBOL_THE_COACH_READS_THE_LIST"))
          : T(FL_I18N.L("FUTBOL_SECOND_TRYOUT_SAME_RESULT_THE")),
        rows: [[T(FL_I18N.L("FUTBOL_YOUR_SKILL")), `${Math.round(f.skill)}%`], [T(FL_I18N.L("FUTBOL_CHANCE_YOU_HAD")), `${Math.round(chance * 100)}%`]],
        choices:
          attempt === 0
            ? [
                [T(FL_I18N.L("FUTBOL_TRAIN_HARD_AND_TRY_AGAIN")), () => {
                  applyEffects(f, { skill: 2, fit: 2 });
                  tryout(clampN(chance + 0.14, 0, 0.95), 1);
                }],
                [T(FL_I18N.L("FUTBOL_GIVE_UP_FOR_NOW")), quit],
              ]
            : [[T(FL_I18N.L("FUTBOL_GIVE_UP_FOR_NOW")), quit]],
      });
    };
    const showTeam = () => {
    sayIt(FL_I18N.L("FUTBOL_I_STARTED_MY_FOOTBALL_CAREER", { TO_LOWER_CASE: p.n.toLowerCase() }));
    card({
      iconSrc: "emoji/26bd.png",
      title: `${p.n}`,
      lead: `${T(FL_I18N.L("FUTBOL_YOU_WALK_INTO_THE_SCHOOL"))} ${T(FL_I18N.L("FUTBOL_THE_COACH_WRITES_YOUR_NAME"))}`,
      rows: [
        [T(FL_I18N.L("BASKETBALL_POSITION")), p.n],
        [T(FL_I18N.L("KID_EVENTS_CLUB")), f.club ? f.club.name : T(FL_I18N.L("FUTBOL_SCHOOL_TEAM"))],
        [T(FL_I18N.L("SPIRITS_AND_SKILL")), `${Math.round(f.skill)}%`],
        [T(FL_I18N.L("FUTBOL_POTENTIAL")), f.potential >= 90 ? T(FL_I18N.L("FUTBOL_EXTRAORDINARY")) : f.potential >= 83 ? T(FL_I18N.L("MY_JOB_HIGH")) : T(FL_I18N.L("FUTBOL_SOLID"))],
      ],
      bars: [
        [T(FL_I18N.L("SPIRITS_AND_SKILL")), f.skill],
        [T(FL_I18N.L("RELATIONSHIPS_AND_FITNESS")), f.fit],
      ],
      choices: [[T(FL_I18N.L("FUTBOL_PLAY_THE_FIRST_SEASON")), () => beginSeason(true)]],
      ok: () => openFutbol(),
    });
    };
    tryout(clampN(0.2 + f.skill / 110 + ((Number(state.stats && state.stats.Health) || 55) - 55) / 500, 0.3, 0.9), 0);
  }

  // ------------------------------------------------------------------ cabinets & stats
  function trophyScreen(f) {
    openScreen(T(FL_I18N.L("FUTBOL_TROPHY_CABINET")), () => openFutbol());
    if (!f.trophies.length) {
      sList.innerHTML =
        section(T(FL_I18N.L("SIM_SWAPPING_EMPTY"))) +
        row("", E("1f3c6"), T(FL_I18N.L("FUTBOL_NO_TROPHIES_YET")), T(FL_I18N.L("FUTBOL_WIN_A_LEAGUE_A_CUP")));
      sList.scrollTop = 0;
      return;
    }
    const groups = [
      ["club", T(FL_I18N.L("FUTBOL_LEAGUE_TITLES"))],
      ["cup", T(FL_I18N.L("FUTBOL_DOMESTIC_CUPS"))],
      ["continental", T(FL_I18N.L("FUTBOL_CONTINENTAL_TROPHIES"))],
      ["nation", T(FL_I18N.L("FUTBOL_NATIONAL_TEAM"))],
      ["individual", T(FL_I18N.L("FUTBOL_INDIVIDUAL_AWARDS"))],
    ];
    let html = `<div class="mm-foot" style="padding:8px 14px;text-align:left">${esc(
      T(FL_I18N.L("FUTBOL_EVERYTHING_YOU_HAVE_WON_IN")),
    )}</div>`;
    groups.forEach(([k, label]) => {
      const list = f.trophies.filter((t) => t.k === k);
      if (!list.length) return;
      html += section(`${label} · ${list.length}`);
      list
        .slice()
        .sort((a, b) => b.y - a.y)
        .forEach((t) => {
          html += row("", trophyArt(t.n) || t.i || ICON, t.n, `${t.y}${t.c ? ` · ${t.c}` : ""}`, true, "");
        });
    });
    sList.innerHTML = html;
    sList.scrollTop = 0;
  }

  function careerSummaryCard(f) {
    const troph = f.trophies;
    const byKind = (k) => troph.filter((t) => t.k === k).length;
    const rows = [
      [T(FL_I18N.L("FUTBOL_SEASONS_PLAYED")), String(f.career.seasons)],
      [T(FL_I18N.L("FUTBOL_APPEARANCES")), String(f.career.apps)],
      [T(FL_I18N.L("FUTBOL_GOALS")), String(f.career.goals)],
      [T(FL_I18N.L("FUTBOL_ASSISTS")), String(f.career.assists)],
      [T(FL_I18N.L("FUTBOL_CLUB_TROPHIES")), String(byKind("club") + byKind("cup") + byKind("continental"))],
      [T(FL_I18N.L("FUTBOL_NATIONAL_TEAM_TITLES")), String(byKind("nation"))],
      [T(FL_I18N.L("FUTBOL_INDIVIDUAL_AWARDS")), String(byKind("individual"))],
      [T(FL_I18N.L("FUTBOL_NATIONAL_CAPS")), String(f.nat.caps)],
      [T(FL_I18N.L("FUTBOL_NATIONAL_GOALS")), String(f.nat.goals)],
      [T(FL_I18N.L("FUTBOL_CURRENT_CLUB")), f.club ? f.club.name : "—"],
      [T(FL_I18N.L("SETUP_AND_FAME")), `${Math.round(f.fame)}%`],
      [T(FL_I18N.L("RELATIONSHIPS_AND_MONEY_2")), money(state.money)],
    ];
    if (f.captain) rows.push([T(FL_I18N.L("JOBS_CAPTAIN")), T(FL_I18N.L("WAR_AND_YES"))]);
    card({
      iconSrc: E("1f4ca"),
      title: T(FL_I18N.L("FUTBOL_CAREER_NUMBERS")),
      lead: T(FL_I18N.L("FUTBOL_THE_COLD_NUMBERS_THEY_DO")),
      rows,
      bars: [
        [T(FL_I18N.L("SPIRITS_AND_SKILL")), f.skill],
        [T(FL_I18N.L("RELATIONSHIPS_AND_FITNESS")), f.fit],
        ...ATTRS.map((a) => [a.n, Math.round(f.attrs[a.id])]),
      ],
      ok: () => openFutbol(),
    });
  }

  function historyScreen(f) {
    openScreen(T(FL_I18N.L("FUTBOL_SEASON_HISTORY")), () => openFutbol());
    if (!f.history.length) {
      sList.innerHTML = section(T(FL_I18N.L("AVATAR_AND_HISTORY"))) + row("", E("1f4d6"), T(FL_I18N.L("MINING_AND_NOTHING_YET")), T(FL_I18N.L("FUTBOL_YOUR_FIRST_SEASON_REVIEW_WILL")));
      sList.scrollTop = 0;
      return;
    }
    const html = f.history
      .slice()
      .reverse()
      .map((h) =>
        row(
          "",
          h.youth ? E("1f393") : E("26bd"),
          `${h.y} · ${h.club}`,
          h.youth
            ? `${h.apps} ${T("apps")} · ${h.goals} ${T("goals")} · ${h.rating} ${T("rating")}`
            : `${h.league} · ${h.pos} · ${h.apps} ${T("apps")} · ${h.goals}G ${h.assists}A · ${h.rating}`,
          true,
          "",
        ),
      )
      .join("");
    sList.innerHTML = section(`${T(FL_I18N.L("BASKETBALL_SEASONS"))} · ${f.history.length}`) + html;
    sList.scrollTop = 0;
  }

  function squadScreen(f) {
    openScreen(T(FL_I18N.L("FUTBOL_SQUAD_AND_TEAMMATES")), () => openFutbol());
    const squad = squadFor(f);
    sList.innerHTML =
      section(`${f.club ? f.club.name : T(FL_I18N.L("KID_EVENTS_CLUB"))} · ${squad.length} ${T("players")}`) +
      squad
        .map(
          (p) =>
            `<div class="row${p.me ? " dis" : ""}"><img src="${E("1f464")}" alt=""><div class="t"><b>${esc(p.name)}${p.me ? ` (${T(FL_I18N.L("JOBS_AND_YOU"))})` : ""}</b><span>${FL_I18N.L("FUTBOL_OVR", { ESC: esc(p.pos), RATING: p.rating, VALUE: p.generated ? "" : ` · ${T(FL_I18N.L("FUTBOL_REAL_PLAYER"))}` })}</span></div></div>`,
        )
        .join("");
    sList.scrollTop = 0;
  }

  function tableScreen(f, leagueId, division) {
    const l = leagueById(leagueId);
    if (!l) return openFutbol();
    openScreen(T(FL_I18N.L("FUTBOL_LEAGUE_TABLE")), () => tablesScreen(f));
    const table = buildLeagueTable(l, division || 1, year(), f);
    sList.innerHTML =
      section(`${table.league} · ${year()}`) +
      table.rows
        .map(
          (r, i) =>
            `<div class="row${r.me ? " dis" : ""}"><img src="${r.logo || ICON}" alt=""><div class="t"><b>${i + 1}. ${esc(r.name)}${r.me ? ` (${T(FL_I18N.L("JOBS_AND_YOU"))})` : ""}</b><span>${r.p} ${T("played")} · ${r.w}W ${r.d}D ${r.l}L · ${r.gf}:${r.ga} · ${r.pts} ${T("pts")}</span></div></div>`,
        )
        .join("");
    sList.scrollTop = 0;
  }

  function tablesScreen(f) {
    openScreen(T(FL_I18N.L("FUTBOL_LEAGUE_TABLES")), () => openFutbol());
    const list = LEAGUES.slice().sort((a, b) => b.rep - a.rep);
    const items = list
      .map(
        (l) =>
          `<div class="row" data-lt="${l.id}" data-div="1"><img src="${l.logo || ICON}" alt=""><div class="t"><b>${esc(l.name)}</b><span>${l.country} · ${T(FL_I18N.L("FUTBOL_FIRST_DIVISION"))}${f.club && f.club.lId === l.id ? ` · ${T(FL_I18N.L("FUTBOL_YOUR_LEAGUE"))}` : ""}</span></div>${chev()}</div>` +
          (BIG_LEAGUES.has(l.id)
            ? `<div class="row" data-lt="${l.id}" data-div="2"><img src="${l.tier2Logo || l.logo || ICON}" alt=""><div class="t"><b>${esc(l.tier2Name || l.name + " 2")}</b><span>${T(FL_I18N.L("FUTBOL_SECOND_DIVISION"))} · ${T(FL_I18N.L("FUTBOL_INVENTED_SQUADS"))}</span></div>${chev()}</div>`
            : ""),
      )
      .join("");
    sList.innerHTML = section(T(FL_I18N.L("FUTBOL_EVERY_LEAGUE_EVERY_SEASON"))) + items;
    sList.querySelectorAll("[data-lt]").forEach((el) => {
      el.onclick = () => {
        playSnd("choice");
        tableScreen(f, el.dataset.lt, Number(el.dataset.div));
      };
    });
    sList.scrollTop = 0;
  }

  function nationalScreen(f) {
    openScreen(T(FL_I18N.L("FUTBOL_NATIONAL_TEAM")), () => openFutbol());
    const rows = f.nat.hist
      .slice()
      .reverse()
      .map((h) => row("", flagFor(f), `${h.y} · ${h.t}`, `${h.r}${h.g ? ` · ${h.g} ${T("goals")}` : ""}`, true, ""))
      .join("");
    sList.innerHTML =
      section(T(FL_I18N.L("FUTBOL_INTERNATIONAL_CAREER"))) +
      (f.natCup ? row("", flagFor(f), f.natCup.name, `${f.natCup.done ? T(FL_I18N.L("DRUGS_FINISHED")) : T(FL_I18N.L("FUTBOL_IN_CAMP_PRESS_1_WEEK"))} · ${(f.natCup.results || []).length} ${T("played")}`, true, "") : "") +
      row("", flagFor(f), bornName() || T(FL_I18N.L("FUTBOL_NATIONAL_TEAM")), f.nat.called ? `${f.nat.caps} ${T("caps")} · ${f.nat.goals} ${T("goals")}${f.nat.debut ? ` · ${T("debut")} ${f.nat.debut}` : ""}` : T(FL_I18N.L("FUTBOL_NOT_CALLED_UP_YET")), true, "") +
      (f.nat.hist.length ? section(T(FL_I18N.L("CHESS_TOURNAMENTS"))) + rows : "");
    sList.insertAdjacentHTML(
      "beforeend",
      `<div class="mm-foot" style="padding:10px 14px 0;text-align:left">${esc(T(FL_I18N.L("FUTBOL_YOU_CAN_ONLY_PLAY_FOR")))} ${esc(bornName())}.</div>`,
    );
    if (!f.nat.called) {
      sList.insertAdjacentHTML(
        "beforeend",
        `<div class="mm-foot" style="padding:10px 14px;text-align:left">${esc(
          T(FL_I18N.L("FUTBOL_GET_YOUR_SKILL_ABOVE_68")),
        )}</div>`,
      );
    }
    sList.scrollTop = 0;
  }

  // ------------------------------------------------------------------ extra actions
  function extraTraining(f) {
    const cost = 15000;
    if (f.extraYear === year()) return noticeIt(CAREER, T(FL_I18N.L("FUTBOL_YOU_ALREADY_HIRED_EXTRA_TRAINING")), null, true);
    if ((Number(state.money) || 0) < cost) return noticeIt(T(FL_I18N.L("FAMILY_EVENTS_TOO_EXPENSIVE")), `${T(FL_I18N.L("FUTBOL_YOU_NEED"))} ${money(cost)}.`, null, true);
    state.money -= cost;
    const rows = applyEffects(f, {
      skill: ri(1, 3),
      fit: ri(1, 3),
      form: ri(2, 5),
      coach: 2,
    });
    f.extraYear = year();
    rows.push([T(FL_I18N.L("JOBS_AND_COST")), money(cost)]);
    sayIt(FL_I18N.L("FUTBOL_I_PAID_FOR_EXTRA_TRAINING"));
    card({
      iconSrc: E("1f4aa"),
      title: T(FL_I18N.L("FUTBOL_EXTRA_SESSIONS")),
      lead: T(FL_I18N.L("FUTBOL_TWO_WEEKS_OF_DOUBLE_SESSIONS")),
      rows,
      ok: () => openFutbol(),
    });
  }

  function rehabCard(f) {
    const cost = 20000;
    if (!f.injury) return noticeIt(CAREER, T(FL_I18N.L("FUTBOL_YOU_ARE_NOT_INJURED")), null, true);
    if ((Number(state.money) || 0) < cost) return noticeIt(T(FL_I18N.L("FAMILY_EVENTS_TOO_EXPENSIVE")), `${T(FL_I18N.L("FUTBOL_YOU_NEED"))} ${money(cost)}.`, null, true);
    const weeks = Math.min(f.injury.weeks, ri(2, 5));
    card({
      iconSrc: E("1f3e5"),
      title: T(FL_I18N.L("FUTBOL_INTENSIVE_REHAB")),
      lead: `${T(FL_I18N.L("FUTBOL_A_PRIVATE_CLINIC_CAN_TAKE"))} ${weeks} ${T(FL_I18N.L("FUTBOL_WEEKS_OFF_YOUR_RECOVERY_FOR"))} ${money(cost)}. ${T(FL_I18N.L("FUTBOL_YOUR_BODY_YOUR_MONEY"))}`,
      rows: [
        [T(FL_I18N.L("BASKETBALL_INJURY")), `${f.injury.weeks} ${T("weeks")}`],
        [T(FL_I18N.L("FUTBOL_AFTER_TREATMENT")), `${Math.max(0, f.injury.weeks - weeks)} ${T("weeks")}`],
        [T(FL_I18N.L("JOBS_AND_COST")), money(cost)],
      ],
      choices: [
        [
          T(FL_I18N.L("FUTBOL_PAY_FOR_THE_CLINIC")),
          () => {
            state.money -= cost;
            if (typeof renderStats === "function") renderStats();
            f.injury.weeks = Math.max(0, f.injury.weeks - weeks);
            if (f.injury.weeks <= 0) f.injury = null;
            playSnd("chaChing");
            sayIt(FL_I18N.L("FUTBOL_I_PAID_FOR_PRIVATE_REHAB"));
            card({
              iconSrc: E("1f3e5"),
              title: T(FL_I18N.L("FUTBOL_BACK_SOONER")),
              lead: f.injury ? T(FL_I18N.L("FUTBOL_THE_TREATMENT_WORKS_YOU_ARE")) : T(FL_I18N.L("FUTBOL_THE_PHYSIO_SIGNS_YOU_OFF")),
              rows: [[T(FL_I18N.L("BASKETBALL_INJURY")), f.injury ? `${f.injury.weeks} ${T(FL_I18N.L("FUTBOL_WEEKS_LEFT"))}` : T(FL_I18N.L("ACCOUNT_SECURITY_RECOVERED"))]],
              ok: () => openFutbol(),
            });
          },
        ],
        [T(FL_I18N.L("SPEND_EVENTS_NOT_NOW")), () => openFutbol()],
      ],
    });
  }

  function contractCard(f) {
    const c = f.contract || {};
    card({
      iconSrc: E("1f4dd"),
      title: T(FL_I18N.L("FUTBOL_CONTRACT_AND_WAGES")),
      lead: f.youth
        ? T(FL_I18N.L("FUTBOL_YOUTH_PLAYERS_DO_NOT_GET"))
        : T(FL_I18N.L("FUTBOL_YOUR_AGENT_KEEPS_A_COPY")),
      rows: [
        [T(FL_I18N.L("KID_EVENTS_CLUB")), f.club ? f.club.name : "—"],
        [T(FL_I18N.L("SCHOOL_AND_WAGE")), `${money(f.wage)}/${T("yr")}`],
        [T(FL_I18N.L("FUTBOL_YEARS_LEFT")), String(Math.max(0, c.years || 0))],
        [T(FL_I18N.L("FUTBOL_EVENTS_RELEASE_CLAUSE")), c.release ? money(c.release) : "—"],
        [T(FL_I18N.L("ACTING_AGENT")), f.agent ? f.agent : T(FL_I18N.L("KID_EVENTS_FAMILY"))],
        [T(FL_I18N.L("JOBS_BANK")), money(state.money)],
      ],
      choices: f.pro
        ? [
            [
              T(FL_I18N.L("FUTBOL_ASK_FOR_A_RAISE")),
              () => {
                const ok = f.coachRel > 55 && f.clubRel > 55 && (f.lastSeason ? f.lastSeason.rating >= 7 : false);
                if (ok && rnd() < 0.7) {
                  f.wage = Math.round((f.wage * 1.25) / 1000) * 1000;
                  if (f.contract) f.contract.wage = f.wage;
                  applyEffects(f, { club: -2 });
                  syncJob(f);
                  sayIt(FL_I18N.L("LIFE1900_I_ASKED_FOR_A_RAISE"));
                  card({
                    iconSrc: E("1f4b5"),
                    title: T(FL_I18N.L("FUTBOL_RAISE_AGREED")),
                    lead: T(FL_I18N.L("FUTBOL_THE_BOARD_GRUMBLES_THEN_SIGNS")),
                    rows: [[T(FL_I18N.L("FUTBOL_NEW_WAGE")), `${money(f.wage)}/${T("yr")}`]],
                    ok: () => openFutbol(),
                  });
                } else {
                  applyEffects(f, { club: -5, coach: -3, hap: -2 });
                  card({
                    iconSrc: E("1f4c9"),
                    title: T(FL_I18N.L("SPEND_EVENTS_NOT_NOW")),
                    lead: T(FL_I18N.L("FUTBOL_THE_SPORTING_DIRECTOR_SAYS_THE")),
                    rows: [[T(FL_I18N.L("SCHOOL_AND_WAGE")), `${money(f.wage)}/${T("yr")}`]],
                    ok: () => openFutbol(),
                  });
                }
              },
            ],
            [T(FL_I18N.L("WAR_AND_BACK")), () => openFutbol()],
          ]
        : [[T(FL_I18N.L("WAR_AND_BACK")), () => openFutbol()]],
    });
  }

  function agentCard(f) {
    if (!f.pro) return noticeIt(CAREER, T(FL_I18N.L("FUTBOL_YOU_DO_NOT_HAVE_AN")), null, true);
    const tenureNow = f.joinedYear != null ? year() - f.joinedYear : 9;
    if (f.contract && f.contract.years > 1 && (f.clubRel > 70 || (tenureNow < 2 && !(f.clubRel < 25 && f.coachRel < 25)))) {
      return noticeIt(T(FL_I18N.L("FUTBOL_THE_CLUB_SAYS_NO")), T(FL_I18N.L("FUTBOL_YOU_JUST_SIGNED_NOBODY_IS")), null, true);
    }
    transferStep(f)(() => openFutbol());
  }

  function retireCard(f) {
    card({
      iconSrc: E("1f3c1"),
      title: T(FL_I18N.L("FUTBOL_HANG_UP_THE_BOOTS")),
      lead: T(FL_I18N.L("FUTBOL_THE_BODY_IS_THE_FIRST")),
      rows: [
        [T(FL_I18N.L("GAME_HTML_AGE")), String(state.age)],
        [T(FL_I18N.L("BASKETBALL_SEASONS")), String(f.career.seasons)],
        [T(FL_I18N.L("FUTBOL_GOALS")), String(f.career.goals)],
        [T(FL_I18N.L("FUTBOL_TROPHIES")), String(f.trophies.length)],
      ],
      choices: [
        [
          T(FL_I18N.L("MILEV_RANGERS_RETIRE")),
          () => retire(f, T(FL_I18N.L("FUTBOL_YOU_CHOOSE_THE_MOMENT_NOT"))),
          "gold",
        ],
        [T(FL_I18N.L("KID_SOCIAL_KEEP_PLAYING")), () => openFutbol()],
      ],
    });
  }

  // ------------------------------------------------------------------ Pro Athlete
  function openAthleteHub() {
    playSnd("choice");
    openScreen(T(FL_I18N.L("JOBS_AND_PRO_ATHLETE")), () => typeof openSpecialCareers === "function" && openSpecialCareers());
    sList.innerHTML =
      section(T(FL_I18N.L("JOBS_AND_PRO_ATHLETE"))) +
      row("faFootball", ICON, T(FL_I18N.L("FUTBOL_FOOTBALL_CAREER")), T(FL_I18N.L("FUTBOL_PLAY_FOOTBALL_FROM_YOUTH_LEAGUES")), state.age < 10) +
      row("faAbout", E("1f4d6"), T(FL_I18N.L("FUTBOL_HOW_FOOTBALL_WORKS")), T(FL_I18N.L("FUTBOL_TRAINING_SCOUTS_CONTRACTS_CUPS_AND")));
    tap("faFootball", () => openFutbol());
    tap("faAbout", () => aboutCard());
    sList.scrollTop = 0;
  }

  const origSpecial = window.openSpecialCareers;
  if (typeof origSpecial === "function") {
    window.openSpecialCareers = function () {
      const out = origSpecial.apply(this, arguments);
      try {
        const pack = sList.querySelector('[data-pack="athlete"]');
        if (pack) {
          pack.classList.remove("dis");
          if (!pack.querySelector(".chev")) pack.insertAdjacentHTML("beforeend", chev());
          pack.onclick = () => openAthleteHub();
        }
      } catch (e) {
        console.warn("[futbol] special menu", e);
      }
      return out;
    };
  }

  const origJobScreen = window.openJobScreen;
  if (typeof origJobScreen === "function") {
    window.openJobScreen = function () {
      if (state.job && state.job.football) return openFutbol();
      return origJobScreen.apply(this, arguments);
    };
  }

  window.FL_FUTBOL = {
    open: openFutbol,
    hub: openAthleteHub,
    start: startCareer,
    state: () => state.futbol,
    career: CAREER,
    cont: { make: makeContinental, play: contMatchStep, fixture: contFixture, blocking: contBlocking, MOMENTS: CONT_MOMENTS },
  };

  // ------------------------------------------------------------------ age-up hook (was missing: //__PART4__)
  const ageBtn = document.getElementById("ageBtn");
  if (ageBtn) {
    // one season at a time: while the football decisions are on screen, the year cannot advance
    ageBtn.addEventListener(
      "click",
      (ev) => {
        const f = state && state.futbol;
        if (natBlocking(f) && !flowActive) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          noticeIt(T(FL_I18N.L("FUTBOL_NATIONAL_TEAM_DUTY")), T(FL_I18N.L("FUTBOL_YOU_ARE_IN_CAMP_WITH")), null, true);
          return;
        }
        if (contBlocking(f) && !flowActive) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          noticeIt(f.cont.name, T(FL_I18N.L("FUTBOL_YOUR_CLUB_IS_IN_THE")), null, true);
          return;
        }
        if (f && f.active && !f.retired && !state.dead && flowActive && flowStalled()) {
          // nothing on screen belongs to the season anymore: skip the lost step and finish the flow
          const r = resumeFlow;
          ev.stopImmediatePropagation();
          ev.preventDefault();
          try {
            r();
          } catch (e) {
            console.warn("[futbol] resume", e);
            flowActive = false;
            f.pending = false;
            f.flowDone = true;
          }
          return;
        }
        if (f && f.active && !f.retired && !state.dead && flowActive) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          noticeIt(T(FL_I18N.L("FUTBOL_SEASON_IN_PROGRESS")), T(FL_I18N.L("FUTBOL_ANSWER_THE_CURRENT_FOOTBALL_DECISION")), null, true);
        }
      },
      true,
    );
    ageBtn.addEventListener("click", () =>
      setTimeout(() => {
        try {
          yearTick();
        } catch (e) {
          console.warn("[futbol] yearTick", e);
        }
      }, 0),
    );
  }

  // the 1 Week button (week.js) plays the next tournament match while the squad is in camp
  (function hookWeek() {
    const wb = document.getElementById("weekBtn");
    if (!wb) return void setTimeout(hookWeek, 500);
    let before = 0;
    const wk = () => (state.weekNo && state.weekNo.age === state.age ? state.weekNo.n : 0);
    wb.addEventListener("click", () => { before = wk(); }, true);
    wb.addEventListener("click", () => {
      const f = state && state.futbol;
      if (wk() <= before) return;
      let run = null;
      if (natBlocking(f)) run = () => natMatchStep(f);
      else if (contBlocking(f)) run = () => contMatchStep(f);
      if (!run) return;
      if (typeof queuePopup === "function") queuePopup(run);
      else setTimeout(run, 400);
    });
  })();

  // [mod] the Age button looks greyed out while the squad is in camp (only 1 Week works)
  (function ageLockLook() {
    if (!document.getElementById("flNatLockCss")) {
      const st = document.createElement("style");
      st.id = "flNatLockCss";
      st.textContent = "#ageBtn.fl-natlock{filter:grayscale(1) brightness(.78);opacity:.55;cursor:not-allowed}#ageBtn.fl-natlock *{cursor:not-allowed}";
      document.head.appendChild(st);
    }
    const sync = () => {
      if (state && state.country && !state.birthCountry && !state.dead) bornCode();
      const b = document.getElementById("ageBtn");
      if (!b) return;
      const on = natBlocking(state && state.futbol) || contBlocking(state && state.futbol);
      b.classList.toggle("fl-natlock", on);
      b.setAttribute("aria-disabled", on ? "true" : "false");
    };
    window.FL_FUT_SYNC = sync;
    setInterval(sync, 400);
    sync();
  })();
  window.FL_FUTBOL.tick = yearTick;
})();
