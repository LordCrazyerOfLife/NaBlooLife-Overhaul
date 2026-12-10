/* career-events-pro.js: yearly events for the special careers that had few of their own
 * (Law Career, Movie Director, Drift, Racer, Judge, Artist, Politician, Zookeeper) and life-around-the-job events for the
 * big packs (NBA, NFL, soccer, track, cross country, indie artist, producer, model, chess, Wall Street).
 * Data lives in career-events-pro-data.js (window.FL_PRO_EVENTS[careerId] = [events]).
 * Event: { t, i: emoji code (emoji/<i>.png), d, min?, max? (rank or age gates, see CAREERS.lvl), c: [[label, fx, log, chance?, failFx?, failLog?]] }
 * fx: m money, h happiness, he health, s smarts, l looks, rep (the career's own reputation/approval/fame), fame (state.art.fame).
 * One roll per year across all active careers (~40%); event-budget.js keeps the year at 3-5 cards anyway.
 * Retirement offer from 60 (racing/drift 40) with a yearly pension by reputation (state.proPension).
 * Seen events don't repeat for 6 years. Test: unsorted/dev/career_events_pro_test.js */
(() => {
  "use strict";
  if (window.FL_PRO) return;
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const cl = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
  const S = () => (typeof state !== "undefined" ? state : window.state);
  const CAREERS = {
    law: { name: "Law", on: (s) => s.lawCareer && s.lawCareer.active, rep: ["lawCareer", "rep"], lvl: (s) => s.lawCareer.rank || 0 },
    director: { name: "Film", on: (s) => s.dir && s.dir.active, rep: ["dir", "rep"], lvl: (s) => s.dir.rep || 0 },
    drift: { name: "Drift", on: (s) => s.drift && s.drift.active, rep: ["drift", "rep"], lvl: (s) => s.drift.stage || 0 },
    racing: { name: "Racing", on: (s) => s.racing && s.racing.active, rep: ["racing", "rep"], lvl: (s) => s.racing.rank || 0 },
    judge: { name: "Court", on: (s) => s.judge && s.judge.active, rep: ["judge", "approval"], lvl: (s) => s.judge.rank || 0 },
    art: { name: "Art", on: (s) => s.artCareer && s.artCareer.active, rep: ["artCareer", "fame"], lvl: (s) => s.artCareer.fame || 0 },
    politics: { name: "Politics", on: (s) => s.politics && s.politics.active, rep: ["politics", "approval"], lvl: (s) => s.politics.rank || 0 },
    zoo: { name: "Zoo", on: (s) => s.zoo && s.zoo.on, rep: null, lvl: (s) => s.zoo.rank || 0 },
    // big career packs: life around the sport / the art (they have their own seasons, retirement and results)
    nba: { name: "Basketball", own: true, on: (s) => s.nba && s.nba.active, rep: ["nba", "fame"], lvl: (s) => STAGE[s.nba.stage] || 0 },
    nfl: { name: "Football", own: true, on: (s) => s.nfl && s.nfl.active, rep: ["nfl", "fame"], lvl: (s) => STAGE[s.nfl.stage] || 0 },
    futbol: { name: "Soccer", own: true, on: (s) => s.futbol && s.futbol.active, rep: ["futbol", "fame"], lvl: (s) => Math.floor((s.futbol.skill || 0) / 20) },
    track: { name: "Track", own: true, on: (s) => s.track && s.track.active, rep: ["track", "fame"], lvl: (s) => STAGE[s.track.stage] || 0 },
    xc: { name: "Cross Country", own: true, on: (s) => s.xc && s.xc.active, rep: null, lvl: (s) => STAGE[s.xc.stage] || 0 },
    indie: { name: "Music", own: true, on: (s) => s.creative && s.creative.indie && s.creative.indie.on, rep: null, lvl: (s) => Math.floor(((s.art && s.art.fame) || 0) / 20) },
    producer: { name: "Studio", own: true, on: (s) => s.creative && s.creative.prod && s.creative.prod.on, rep: null, lvl: (s) => Math.floor(((s.art && s.art.fame) || 0) / 20) },
    model: { name: "Modeling", own: true, on: (s) => s.creative && s.creative.model && s.creative.model.on, rep: null, lvl: (s) => Math.floor(((s.art && s.art.fame) || 0) / 20) },
    chess: { name: "Chess", own: true, on: (s) => s.chess && (s.chess.fide != null || (s.chess.rgames || 0) > 0), rep: null, lvl: (s) => Math.floor((s.chess.fide || 1000) / 500) },
    wallstreet: { name: "Wall Street", own: true, on: (s) => s.ws && s.ws.on, rep: null, lvl: () => 0 },
  };
  const STAGE = { hs: 0, college: 1, undrafted: 1, pro: 2 };
  const seen = () => ((S().proSeen ||= {}));
  const key = (id, e) => id + ":" + e.t;
  function pool(id) {
    const s = S(), list = (window.FL_PRO_EVENTS || {})[id] || [], c = CAREERS[id];
    let lvl = 0; try { lvl = c.lvl(s); } catch {}
    return list.filter((e) => {
      const at = seen()[key(id, e)];
      if (at != null && s.age - at < 6) return false;
      if (e.min != null && lvl < e.min) return false;
      if (e.max != null && lvl > e.max) return false;
      return true;
    });
  }
  function activeIds() {
    const s = S();
    return Object.keys(CAREERS).filter((id) => { try { return !!CAREERS[id].on(s); } catch { return false; } });
  }
  function apply(id, fx = {}) {
    const s = S(), st = s.stats || {};
    if (fx.m) s.money = (s.money || 0) + fx.m;
    for (const [k, n] of [["h", "Happiness"], ["he", "Health"], ["s", "Smarts"], ["l", "Looks"]]) if (fx[k]) st[n] = cl((st[n] ?? 50) + fx[k]);
    const r = CAREERS[id].rep;
    if (fx.rep && r && s[r[0]]) s[r[0]][r[1]] = cl((+s[r[0]][r[1]] || 0) + fx.rep);
    if (fx.fame && s.art) s.art.fame = cl((+s.art.fame || 0) + fx.fame);
    if (typeof renderStats === "function") renderStats();
  }
  const log = (t) => { try { if (t && typeof say === "function") say(t); } catch {} };
  function show(id, e) {
    const s = S();
    if (s.dead || s.prison || !CAREERS[id].on(s)) return;
    seen()[key(id, e)] = s.age;
    const choices = e.c.map(([label, fx, line, chance, failFx, failLine]) => [label, () => {
      const ok = chance == null || Math.random() < chance;
      apply(id, ok ? fx : failFx);
      log(ok ? line : failLine);
    }]);
    jCard({ tag: CAREERS[id].name, iconSrc: `emoji/${e.i || "1f4bc"}.png`, title: e.t, lead: e.d, choices });
  }
  function roll() {
    const s = S();
    if (!s || s.dead || s.prison || Math.random() > 0.4) return null;
    const ids = activeIds().filter((id) => pool(id).length);
    if (!ids.length) return null;
    const id = ids[R(0, ids.length - 1)];
    const p = pool(id);
    const e = p[R(0, p.length - 1)];
    const go = () => show(id, e);
    typeof queuePopup === "function" ? queuePopup(go) : setTimeout(go, 600);
    return [id, e.t];
  }
  // ---- retirement for careers that had none: from 60 (racing/drift from 40), pension by reputation
  const RETIRE_AT = { racing: 40, drift: 40 };
  function pensionFor(id) {
    const s = S(), c = CAREERS[id];
    let rep = 30; try { const r = c.rep; rep = r ? +s[r[0]][r[1]] || 0 : (c.lvl(s) || 0) * 15; } catch {}
    const base = typeof eraCash === "function" && s.era === "1800s" ? eraCash(30000) : 30000;
    return Math.round(base * (0.4 + Math.min(100, rep) / 80));
  }
  function retireCheck() {
    const s = S();
    if (!s || s.dead || s.prison) return;
    for (const id of activeIds()) {
      if (CAREERS[id].own) continue; // those packs retire you themselves
      const at = RETIRE_AT[id] || 60, rt = (s.proRetire ||= {});
      if (s.age < at || rt[id] === s.age || (rt[id] && s.age - rt[id] < 3)) continue;
      rt[id] = s.age;
      const pen = pensionFor(id), name = CAREERS[id].name;
      const go = () => {
        if (!CAREERS[id].on(s)) return;
        jCard({ tag: name, iconSrc: "emoji/1f3d6-fe0f.png", title: "Time to Retire?", lead: `You've given years to ${name.toLowerCase()}. You could retire now with a pension of about ${typeof usd === "function" ? usd(pen) : pen} a year.`, choices: [
          ["Retire", () => { retire(id, pen); }],
          ["Keep going", () => log(`I decided to keep working in ${name.toLowerCase()}.`)],
        ] });
      };
      typeof queuePopup === "function" ? queuePopup(go) : setTimeout(go, 600);
      return;
    }
  }
  function retire(id, pen) {
    const s = S(), c = CAREERS[id], key = { law: "lawCareer", director: "dir", drift: "drift", racing: "racing", judge: "judge", art: "artCareer", politics: "politics", zoo: "zoo" }[id];
    const o = s[key];
    if (o) { if ("on" in o && id === "zoo") o.on = false; else o.active = false; o.retired = true; }
    if (s.job && new RegExp(c.name, "i").test(`${s.job.t} ${s.job.emp || ""} ${s.job.c || ""}`)) s.job = null;
    (s.proPension ||= {})[id] = pen;
    log(`I retired from ${c.name.toLowerCase()} with a pension of ${typeof usd === "function" ? usd(pen) : pen} a year.`);
    try { renderAvatar(); } catch {}
    if (typeof renderStats === "function") renderStats();
  }
  function pensions() {
    const s = S(), p = s && s.proPension;
    if (!p || s.dead) return;
    for (const id of Object.keys(p)) s.money = (s.money || 0) + p[id];
  }
  function boot() {
    const b = document.getElementById("ageBtn");
    if (!b || typeof jCard !== "function") return setTimeout(boot, 200);
    if (b.__pro) return;
    b.__pro = true;
    b.addEventListener("click", () => setTimeout(() => { try { pensions(); retireCheck(); roll(); } catch (e) { console.warn("[career-events-pro]", e); } }, 0));
  }
  boot();
  window.FL_PRO = { CAREERS, pool, activeIds, apply, roll, show, retireCheck, retire, pensions, pensionFor };
})();
