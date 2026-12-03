/* [mod] Basketball extra leagues for NaBlooLife (bball-leagues.js).
 * G-League, EuroLeague-style (fictional teams), WNBA route for women, Olympics/FIBA.
 * Hooks into FL_NBA (api + hooks). State: state.nba.leagues / state.nba.medals.
 */
(() => {
  "use strict";
  if (window.FL_BBLEAGUES) return;

  const G = () => window.FL_NBA;
  const DATA = () => window.FL_NBA_DATA;
  const CTRY = () => window.countries || [];
  const rp = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const rch = (p) => Math.random() < p;
  const rcl = (v, a, b) => Math.max(a, Math.min(b, v));
  const rusd = (n) => (typeof usd === "function" ? usd(n) : "$" + Math.round(n).toLocaleString("en-US"));
  const rcard = (o) => { try { jCard(o); } catch (e) {} };
  const rnote = (t, b, cb) => { try { notice(t, b, cb || null, true); } catch (e) {} };
  const rstat = (k, d) => { if (state.stats) state.stats[k] = rcl((Number(state.stats[k]) || 0) + d, 0, 100); };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;" })[c]);

  const EU_CITIES = ["Madrid", "Barcelona", "Athens", "Istanbul", "Milan", "Belgrade", "Vilnius", "Munich", "Paris", "Tel Aviv", "Kaunas", "Zagreb"];
  const EU_SUFFIX = ["Royals", "United", "Basket", "Stars", "Eagles", "Knights", "Kings", "Lions"];
  const GLEAGUE_CITIES = ["Oklahoma City", "Austin", "Rio Grande", "South Bay", "Greensboro", "Maine", "Motor City", "Santa Cruz", "Sioux Falls", "Long Island", "Windy City", "Delaware"];
  const WNBA_CITIES = ["New York", "Los Angeles", "Las Vegas", "Chicago", "Seattle", "Phoenix", "Dallas", "Atlanta", "Minnesota", "Indiana", "Connecticut", "Washington"];
  const WNBA_SUFFIX = ["Wings", "Sun", "Storm", "Comets", "Sky", "Liberty", "Aces", "Dream", "Lynx", "Fever", "Mystics", "Sparks"];

  function euTeamName(city) { return city + " " + rp(EU_SUFFIX); }
  function glTeamName(city) { return city + " Blue"; }
  function wnbaTeamName(city) { return city + " " + rp(WNBA_SUFFIX); }
  function countryName() { const f = CTRY().find((c) => c[1] === state.country); return f ? f[0] : (state.country || "United States"); }
  function teamForCountry(name) { return "Team " + name; }

  function ensureLeagues(n) {
    if (!n.leagues || typeof n.leagues !== "object") n.leagues = { active: null, history: [] };
    if (!Array.isArray(n.leagues.history)) n.leagues.history = [];
    if (!Array.isArray(n.medals)) n.medals = [];
    return n.leagues;
  }

  function simSeasonStats(ovrV, games, boost) {
    const pg = Math.max(2, (ovrV - 20) / 4 + (boost || 0) + (Math.random() * 6 - 3));
    const ap = Math.max(0.5, (ovrV - 30) / 12 + (Math.random() * 2 - 1));
    const rb = Math.max(1, (ovrV - 35) / 10 + (Math.random() * 2 - 1));
    const wins = Math.round(games * rcl(0.3 + (ovrV / 250) + (Math.random() * 0.1 - 0.05), 0.1, 0.9));
    return { ppg: Math.round(pg * 10) / 10, apg: Math.round(ap * 10) / 10, rpg: Math.round(rb * 10) / 10, wins, losses: games - wins, games };
  }

  function makeOffer(kind) {
    const N = G(); if (!N) return null;
    const o = N.api.ovr();
    const ifx = (typeof window.inflFx === "function" ? window.inflFx() : 1);
    if (kind === "euro") { const city = rp(EU_CITIES); return { kind, team: euTeamName(city), city, sal: Math.round((120000 + Math.max(0, o - 50) * 8000) * ifx), games: 34, boost: o > 70 ? 2 : 0 }; }
    if (kind === "gleague") { const city = rp(GLEAGUE_CITIES); return { kind, team: glTeamName(city), city, sal: Math.round((40000 + Math.max(0, o - 40) * 3000) * ifx), games: 50, boost: o > 65 ? 1.5 : 0 }; }
    const city = rp(WNBA_CITIES); return { kind: "wnba", team: wnbaTeamName(city), city, sal: Math.round((65000 + Math.max(0, o - 45) * 5000) * ifx), games: 40, boost: o > 68 ? 1.8 : 0 };
  }

  function signAlt(offer, cb) {
    const N = G(); if (!N) return;
    const n = N.state();
    const L = ensureLeagues(n);
    L.active = { kind: offer.kind, team: offer.team, city: offer.city, sal: offer.sal, year: N.api.yr(), games: offer.games, boost: offer.boost };
    n.stage = "pro"; n.team = offer.team;
    n.contract = { yrs: 1, sal: offer.sal, kind: offer.kind === "euro" ? "EuroLeague contract" : offer.kind === "gleague" ? "G-League deal" : "WNBA contract", gross: offer.sal, fee: 0 };
    if (N.api.syncJob) N.api.syncJob(n);
    N.api.sayIt("I signed with " + offer.team + ".");
    rcard({ iconSrc: "bball/ball.png", title: "Contract signed", lead: "You signed with " + esc(offer.team) + " (" + esc(offer.city) + ").",
      rows: [["League", offer.kind.toUpperCase()], ["Team", offer.team], ["Salary", rusd(offer.sal) + "/yr"]],
      ok: () => { if (cb) cb(); else try { N.open(); } catch {} } });
  }

  function offerAlternatives(next) {
    const N = G(); if (!N) { rnote("Leagues", "NBA system not ready."); return; }
    const n = N.state(); if (!n || n.retired) { rnote("Leagues", "No active career."); return; }
    const o = N.api.ovr();
    const isWoman = (typeof state !== "undefined" && state.gender === "f");
    const choices = [];
    if (o < 75) { const gl = makeOffer("gleague"); choices.push(["G-League: " + gl.team + " (" + rusd(gl.sal) + "/yr)", () => signAlt(gl, next)]); }
    const eu = makeOffer("euro"); choices.push(["Euro league: " + eu.team + " (" + rusd(eu.sal) + "/yr)", () => signAlt(eu, next)]);
    if (isWoman) { const w = makeOffer("wnba"); choices.push(["WNBA: " + w.team + " (" + rusd(w.sal) + "/yr)", () => signAlt(w, next)]); }
    choices.push(["Not now", () => { if (next) next(); }]);
    rcard({ iconSrc: "bball/ball.png", title: "Other leagues", lead: "You can keep your career going in another league.", choices });
  }

  function finishAltSeason(n) {
    const N = G(); if (!N) return;
    const L = ensureLeagues(n); const act = L.active; if (!act) return;
    const stats = simSeasonStats(N.api.ovr(), act.games || 34, act.boost || 0);
    const year = N.api.yr();
    L.history.push({ year, kind: act.kind, team: act.team, sal: act.sal, stats });
    L.active = null;
    const o = N.api.ovr();
    const nbaCut = act.kind === "gleague" ? 62 : act.kind === "euro" ? 70 : 68;
    const gotCall = o >= nbaCut && rch(act.kind === "gleague" ? 0.5 : 0.35);
    const rows = [["Team", act.team], ["Record", stats.wins + "-" + stats.losses], ["PPG/APG/RPG", stats.ppg + " / " + stats.apg + " / " + stats.rpg]];
    if (gotCall) {
      rcard({ iconSrc: "bball/ball.png", title: "NBA call-up", lead: "Your " + act.kind.toUpperCase() + " season got attention. An NBA team wants to sign you.", rows,
        choices: [["Take the NBA shot", () => { n.team = null; n.contract = null; n.stage = "pro"; try { N.start(); } catch {} }], ["Stay in " + act.kind.toUpperCase(), () => signAlt(makeOffer(act.kind))]] });
    } else {
      rcard({ iconSrc: "bball/ball.png", title: act.kind.toUpperCase() + " season", lead: "Your season with " + esc(act.team) + " is over.", rows,
        choices: [["Find another team", () => offerAlternatives(() => { try { N.open(); } catch {} })], ["Retire", () => { try { N.api.endCareer(n, "retired from " + act.kind); } catch {} }]] });
    }
  }

  function isOlympicYear(y) { return ((y - 2024) % 4 === 0) && y >= 2024; }

  function checkOlympics() {
    const N = G(); if (!N) return;
    const n = N.state(); if (!n || n.retired || n.stage !== "pro") return;
    const y = N.api.yr();
    if (!isOlympicYear(y)) return;
    if (N.api.ovr() < 70) return;
    const L = ensureLeagues(n);
    if (L.history.some((h) => h.kind === "olympics" && h.year === y)) return;
    const cname = countryName(); const team = teamForCountry(cname);
    rcard({ iconSrc: "bball/ball.png", title: "Olympic call-up", lead: "Your national team wants you for the Olympics.",
      rows: [["Country", cname], ["Team", team], ["Year", String(y)]],
      choices: [["Accept", () => playOlympics(team, y)], ["Decline", () => {}]] });
  }

  function finishOlympics(team, y, medal, stage) {
    const N = G(); if (!N) return;
    const n = N.state(); const L = ensureLeagues(n);
    if (!Array.isArray(n.medals)) n.medals = [];
    n.medals.push({ year: y, team, medal, stage });
    L.history.push({ kind: "olympics", year: y, team, medal });
    const medalLabel = medal === "gold" ? "GOLD" : medal === "silver" ? "SILVER" : medal === "bronze" ? "BRONZE" : "NO MEDAL";
    if (medal === "gold") rstat("Happiness", 8); else if (medal === "silver" || medal === "bronze") rstat("Happiness", 5);
    rcard({ iconSrc: medal === "gold" ? "trophies/nba-01-larry-obrien.png" : "bball/ball.png", title: "Olympics finished",
      lead: "You represented " + esc(team) + ".", rows: [["Year", String(y)], ["Medal", medalLabel], ["Stage", stage]], ok: () => { try { N.open(); } catch {} } });
  }

  function playOlympics(team, y) {
    const N = G(); if (!N) return;
    const n = N.state(); const L = ensureLeagues(n);
    const o = N.api.ovr();
    const roundSim = (diff) => rch(rcl((o - 40 - diff) / 80, 0.15, 0.85));
    const r1 = roundSim(20);
    rcard({ iconSrc: "bball/ball.png", title: "Olympics: Group stage", lead: r1 ? "You advanced out of the group stage." : "Your team was eliminated in the group stage.",
      rows: [["Result", r1 ? "Win" : "Loss"]], ok: () => {
        if (!r1) return finishOlympics(team, y, "none", "group exit");
        const r2 = roundSim(30);
        rcard({ iconSrc: "bball/ball.png", title: "Olympics: Semi-final", lead: r2 ? "You won the semi-final and go to the gold medal game." : "You lost the semi-final.",
          rows: [["Result", r2 ? "Win" : "Loss"]], ok: () => {
            if (!r2) return finishOlympics(team, y, "bronze", "semi-final loss");
            const doFinal = (sim) => { const won = sim ? rch(rcl((o - 75) / 80, 0.2, 0.8)) : false; finishOlympics(team, y, won ? "gold" : "silver", won ? "gold medal game win" : "gold medal game loss"); };
            const playFinal = () => {
              const hook = N.shotHook;
              if (typeof hook === "function") {
                const used = hook("finals", { title: "Olympic final", subtitle: "Gold medal on the line", oppTeam: "World All-Stars", clutch: 0.9 }, (res) => {
                  const won = !!(res && (res.win || res.made)); finishOlympics(team, y, won ? "gold" : "silver", won ? "gold medal game win" : "gold medal game loss");
                });
                if (used) return;
              }
              doFinal(true);
            };
            rcard({ iconSrc: "bball/ball.png", title: "Olympics: Final", lead: "Gold medal game. This is the biggest shot of your international career.",
              choices: [["Play the final shot", playFinal], ["Sim the final", () => doFinal(true)]] });
          } });
      } });
  }

  function installHooks() {
    const N = G();
    if (!N || !N.hooks) return setTimeout(installHooks, 200);
    if (N.hooks._bbleagues) return;
    N.hooks._bbleagues = true;
    const add = (name, fn) => { if (!Array.isArray(N.hooks[name])) N.hooks[name] = []; N.hooks[name].push(fn); };
    add("onStart", (n) => { try { ensureLeagues(n); } catch {} });
    add("onSeasonEnd", (n) => {
      try {
        ensureLeagues(n);
        const L = n.leagues;
        if (L.active && (L.active.kind === "gleague" || L.active.kind === "euro" || L.active.kind === "wnba")) finishAltSeason(n);
        else checkOlympics();
      } catch (e) { console.warn("[bball-leagues] seasonEnd", e); }
    });
    add("onEndCareer", (n, how, ctrl) => {
      try {
        if (how && /undrafted|no team|no offers|unsigned|walked away|went overseas/i.test(how)) {
          const o = N.api.ovr();
          if (o >= 45 && !n._leagueAltOffered) {
            n._leagueAltOffered = true;
            ctrl.keep();
            rcard({ iconSrc: "bball/ball.png", title: "Another path", lead: "The NBA door closed for now, but other leagues are interested.",
              choices: [["See other leagues", () => offerAlternatives(() => { try { N.open(); } catch {} })], ["Walk away", () => { try { N.api.endCareer(n, how); } catch {} }]] });
          }
        }
      } catch (e) { console.warn("[bball-leagues] onEndCareer", e); }
    });
  }
  installHooks();

  window.FL_BBLEAGUES = { offerAlternatives, checkOlympics, playOlympics, ensureLeagues, simSeasonStats, makeOffer, signAlt };
})();
