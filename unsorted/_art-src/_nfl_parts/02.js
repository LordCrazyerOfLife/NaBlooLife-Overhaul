
  // ------------------------------------------------------------------ growth, injuries, yearly tick
  function ensureAgent(n) {
    if (!n.agent || typeof n.agent !== "object") n.agent = {};
    const a = n.agent;
    if (!a.name) a.name = pick(AGENT_FIRST) + " " + pick(AGENT_LAST);
    if (!(Number(a.skill) >= 1)) a.skill = ri(40, 95);
    a.skill = cl(Math.round(a.skill), 1, 99);
    if (!(Number(a.fee) >= 0.01 && Number(a.fee) <= 0.03)) a.fee = Math.round((0.015 + (a.skill / 99) * 0.015) * 1000) / 1000;
    if (!(Number(a.earned) >= 0)) a.earned = 0;
    return a;
  }

  function growth(n) {
    const a = state.age;
    const o = ovr(n);
    let g;
    if (a <= 23) g = (n.pot - o) * 0.24 + rnd() * 1.7;
    else if (a <= 27) g = (n.pot - o) * 0.08 + gauss() * 0.7;
    else if (a <= 30) g = -rnd() * 1.1;
    else g = -(0.8 + rnd() * 2.0);
    if ((n.pos === "QB" || n.pos === "K" || n.pos === "P") && a >= 31) g += 0.75;
    if (n.pos === "RB" && a >= 28) g -= 0.7;
    if ((n.pos === "OT" || n.pos === "IOL" || n.pos === "DT") && a >= 30) g += 0.2;
    if (n.fit < 40) g -= 1;
    SKK.forEach((k) => {
      let d = g + gauss() * 0.8;
      if ((k === "spd" || k === "elu" || k === "arm") && a >= 30) d -= 0.8;
      if (k === "iq" || k === "lead") d += a >= 28 ? 0.5 : 0.2;
      if (k === "leg" && a >= 26) d -= 0.2;
      n.sk[k] = cl(Math.round(n.sk[k] + d), 15, 99);
    });
    softCap(n);
  }

  function injuryRoll(n) {
    if (n.inj) {
      n.inj.left -= 17;
      if (n.inj.left <= 0) n.inj = null;
    }
    const a = state.age;
    const dura = Number(n.sk.dura) || 50;
    const p = cl(0.11 + Math.max(0, a - 27) * 0.007 + (75 - dura) / 500 + (n.fit < 50 ? 0.04 : 0), 0.05, 0.4);
    if (!n.inj && ch(p)) {
      const pool = INJ.filter((x) => x[2] === 0 || ch(0.3));
      const i = pick(pool);
      const weeks = ri(i[1][0], i[1][1]);
      n.inj = { name: i[0], left: weeks, sev: i[2], concussion: i[3] === "concussion" };
      n.fit = cl(n.fit - 12);
      if (i[2] >= 1) SKK.forEach((k) => (n.sk[k] = cl(n.sk[k] - (i[2] === 2 ? ri(1, 3) : ri(0, 1)), 15, 99)));
      return n.inj;
    }
    return null;
  }
  const rehabMult = (n) => {
    if (n.rehab && n.rehab.season === yr()) return Number(n.rehab.games) || 1;
    return 1;
  };

  function tick() {
    if (!on() || state.dead) return;
    const n = N();
    if (n.last === state.age) return;
    n.last = state.age;
    n.trainLeft = 4;
    n.intLeft = 2;
    const steps = [];
    if (n.rehab && n.rehab.season === yr() && !n.rehab.done) {
      const mod = Number(n.rehab.skill) || 0;
      if (mod) SKK.forEach((k) => (n.sk[k] = cl((Number(n.sk[k]) || 30) + mod, 15, 99)));
      n.rehab.done = true;
    }
    growth(n);
    n.fit = cl(n.fit + 8 + ((Number(state.stats && state.stats.Health) || 50) - 50) / 6);
    n.hype = Math.max(0, n.hype - 3);
    if (n.stage === "hs") hsSeason(n, steps);
    else if (n.stage === "college") collegeSeason(n, steps);
    else if (n.stage === "pro") proSeason(n, steps);
    if (n.rehab && n.rehab.season === yr()) n.rehab = null;
    steps.push((next) => { fireHook("onSeasonEnd", n); next(); });
    chain(steps);
  }

  // ------------------------------------------------------------------ minigames (QB pocket drill, K/P three-click meter, generic timing)
  function miniBase(title, hint) {
    if (typeof document === "undefined" || !document.createElement || !document.body) return null;
    const root = document.createElement("div");
    root.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(6,10,18,.95);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-family:system-ui,sans-serif;padding:18px;text-align:center;gap:12px";
    const h = document.createElement("div");
    h.style.cssText = "font-size:22px;font-weight:700";
    h.textContent = title;
    const p = document.createElement("div");
    p.style.cssText = "font-size:13px;opacity:.8;max-width:320px";
    p.textContent = hint || "";
    const bar = document.createElement("div");
    bar.style.cssText = "width:min(320px,86vw);height:26px;border-radius:13px;background:#ffffff22;position:relative;overflow:hidden";
    const zone = document.createElement("div");
    zone.style.cssText = "position:absolute;left:35%;width:30%;top:0;bottom:0;background:#2fae5a66";
    const mark = document.createElement("div");
    mark.style.cssText = "position:absolute;top:-4px;bottom:-4px;width:5px;background:#ffd166;left:0";
    bar.appendChild(zone);
    bar.appendChild(mark);
    const btn = document.createElement("button");
    btn.style.cssText = "padding:12px 26px;border-radius:10px;border:0;background:#2fae5a;color:#fff;font-size:16px;font-weight:700";
    root.appendChild(h);
    root.appendChild(p);
    return { root, bar, mark, btn, h, p };
  }
  function miniClose(root) {
    try {
      if (root && root.parentNode) root.parentNode.removeChild(root);
    } catch {}
  }
  function miniMeter(ui, ms, onTick) {
    let pos = 0;
    let dir = 1;
    const iv = setInterval(() => {
      pos += dir * 4;
      if (pos >= 100) { pos = 100; dir = -1; }
      if (pos <= 0) { pos = 0; dir = 1; }
      ui.mark.style.left = pos + "%";
      if (onTick) onTick(pos);
    }, ms || 22);
    return { stop: () => clearInterval(iv), pos: () => pos };
  }
  function miniQB(cb) {
    const ui = miniBase("Pocket drill", "Three receivers. Pick the open one, then stop the bar in the green.");
    if (!ui) return false;
    let done = false;
    let meter = null;
    const finish = (v) => {
      if (done) return;
      done = true;
      if (meter) meter.stop();
      miniClose(ui.root);
      cb(cl(Math.round(v), 0, 100));
    };
    const wrap = document.createElement("div");
    wrap.style.cssText = "display:flex;gap:10px";
    const open = ri(0, 2);
    ["X", "Y", "Z"].forEach((lab, i) => {
      const b = document.createElement("button");
      b.style.cssText = "padding:14px 18px;border-radius:10px;border:1px solid #ffffff33;background:#ffffff12;color:#fff;font-size:16px;font-weight:700";
      b.textContent = "Read " + lab;
      b.onclick = () => {
        if (done) return;
        if (i !== open) return finish(28 + rnd() * 18);
        ui.p.textContent = "Open. Now the throw: stop the bar in the green.";
        wrap.style.display = "none";
        ui.root.appendChild(ui.bar);
        ui.root.appendChild(ui.btn);
        ui.btn.textContent = "THROW";
        meter = miniMeter(ui, 20);
        ui.btn.onclick = () => finish(100 - Math.abs(meter.pos() - 50) * 1.9);
      };
      wrap.appendChild(b);
    });
    ui.root.appendChild(wrap);
    setTimeout(() => finish(25), 4200);
    return true;
  }
  function miniKick(cb) {
    const ui = miniBase("Kick meter", "Three clicks: power, accuracy, follow-through. Hit the green each time.");
    if (!ui) return false;
    const vals = [];
    let meter = null;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      if (meter) meter.stop();
      miniClose(ui.root);
      const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 20;
      cb(cl(Math.round(avg), 0, 100));
    };
    ui.root.appendChild(ui.bar);
    ui.root.appendChild(ui.btn);
    ui.btn.textContent = "KICK 1/3";
    meter = miniMeter(ui, 24);
    ui.btn.onclick = () => {
      vals.push(100 - Math.abs(meter.pos() - 50) * 1.9);
      if (vals.length >= 3) return finish();
      ui.btn.textContent = "KICK " + (vals.length + 1) + "/3";
    };
    setTimeout(finish, 9000);
    return true;
  }
  function miniTiming(cb) {
    const ui = miniBase("Drill", "Stop the bar in the green zone.");
    if (!ui) return false;
    let done = false;
    const meter = miniMeter(ui, 22);
    ui.root.appendChild(ui.bar);
    ui.root.appendChild(ui.btn);
    ui.btn.textContent = "GO";
    ui.btn.onclick = () => {
      if (done) return;
      done = true;
      meter.stop();
      const v = 100 - Math.abs(meter.pos() - 50) * 1.9;
      miniClose(ui.root);
      cb(cl(Math.round(v), 0, 100));
    };
    setTimeout(() => {
      if (done) return;
      done = true;
      meter.stop();
      miniClose(ui.root);
      cb(20);
    }, 6000);
    return true;
  }
  function playMini(group, cb) {
    try {
      if (!miniBase) return false;
      if (group === "QB") return miniQB(cb);
      if (group === "K" || group === "P") return miniKick(cb);
      return miniTiming(cb);
    } catch (e) {
      warn("mini", e);
      return false;
    }
  }
  const simGrade = (n) => cl(Math.round(34 + ovr(n) * 0.58 + gauss() * 9), 8, 99);

  // ------------------------------------------------------------------ seasons
  function rehabStep(n, inj, steps) {
    if (!inj || Number(inj.sev) < 1) return;
    steps.push((next) => {
      card({
        iconSrc: "emoji/1f3e5.png",
        title: "Rehab plan",
        lead: `The doctors sit you down after ${inj.name}. How you come back matters more than how fast.`,
        rows: [["Injury", inj.name], ["Weeks out", String(Math.max(1, Math.round(inj.left)))]],
        choices: [
          ["Aggressive rehab", () => {
            n.rehab = { season: yr() + 1, games: 0.86, skill: -1, done: false };
            n.fit = cl((Number(n.fit) || 50) - 6);
            stat("Happiness", -2);
            note("Aggressive rehab", "You attack the rehab. You should be ready sooner, but the body may pay for it.", next);
          }],
          ["Standard rehab", () => {
            n.rehab = { season: yr() + 1, games: 0.95, skill: 0, done: false };
            n.fit = cl((Number(n.fit) || 50) + 2);
            note("Standard rehab", "You follow the plan. No shortcuts, no surprises.", next);
          }],
          ["Surgery", () => {
            n.rehab = { season: yr() + 1, games: 0.55, skill: 1, done: false };
            n.fit = cl((Number(n.fit) || 50) + 8);
            note("Surgery", "You go under the knife. You will miss a lot of next season, but the fix is permanent.", next);
          }],
        ],
      });
    });
  }
  function concussionStep(n, inj, steps) {
    if (!inj || !inj.concussion) return;
    steps.push((next) => {
      card({
        iconSrc: "emoji/1f9e0.png",
        title: "Concussion protocol",
        lead: "You do not remember the second quarter. The spotter pulled you and the team doctor is standing in front of you. The protocol is five phases: symptoms, aerobic work, strength, non-contact drills, full football activity. It is not a fixed number of days.",
        rows: [["Injury", "Concussion"], ["Clearance", "Club doctor + independent consultant"]],
        choices: [
          ["Report every symptom", () => {
            n.sk.dura = cl(n.sk.dura + 2, 15, 99);
            n.trust = cl(n.trust + 3);
            stat("Health", 1);
            note("Protocol", "You take every phase slowly. You are cleared when the doctors say so, not when the depth chart needs you.", next);
          }],
          ["Downplay it to get back", () => {
            if (ch(0.55)) {
              n.sk.dura = cl(n.sk.dura - 8, 15, 99);
              n.trust = cl(n.trust - 2);
              note("Back early", "You pass the test and play next week. Nobody in the building thinks it was a good idea.", next);
            } else {
              n.rehab = { season: yr() + 1, games: 0.72, skill: -1, done: false };
              n.sk.dura = cl(n.sk.dura - 15, 15, 99);
              n.trust = cl(n.trust - 5);
              stat("Health", -2);
              note("Second concussion", "The symptoms come back worse in practice. You miss a long stretch and the team is furious with the way it was handled.", next);
            }
          }],
        ],
      });
    });
  }

  function hsSeason(n, steps) {
    const inj = injuryRoll(n);
    const weeks = n.inj ? Math.min(8, Math.round(n.inj.left)) : 0;
    const games = Math.max(3, Math.round((10 - weeks) * rehabMult(n)));
    const ln = lineOf(n, games);
    n.seasons.push(ln);
    const hon = [];
    if (ovr(n) >= 62 && ch(0.5)) hon.push("All-State");
    if (state.age >= 17 && ovr(n) >= 72 && ch(0.5)) { hon.push("All-American"); n.hype += 14; }
    n.hype += Math.max(0, (ovr(n) - 45) / 3);
    n.fame = cl(n.fame + (ovr(n) - 38) / 10);
    n.trust = cl(n.trust + ri(-3, 5));
    hon.forEach((h) => n.awards.push({ y: yr(), a: h }));
    const line = n.pos === "QB" ? `${ln.passYds} passing yards and ${ln.passTD} touchdowns` : n.pos === "RB" ? `${ln.rushYds} rushing yards and ${ln.rushTD} touchdowns` : n.pos === "WR" || n.pos === "TE" ? `${ln.rec} catches for ${ln.recYds} yards` : n.pos === "K" || n.pos === "P" ? `a ${ln.fgPct}% field goal rate` : `${ln.tackles || ln.pancakes || games} impact plays`;
    steps.push(info(`${yr()} · High school`, `${line} as a ${ln.role.toLowerCase()}.${inj ? ` You missed time with ${inj.name}.` : ""}${hon.length ? ` ${hon.join(", ")}.` : ""}`, [["Overall", String(ovr(n))], ["Hype", String(Math.round(n.hype))]], ICON));
    concussionStep(n, inj, steps);
    rehabStep(n, inj, steps);
    if (state.age >= 18) {
      steps.push((next) => {
        n.stage = "college";
        n.collegeYr = 1;
        collegeOffers(next);
      });
    }
    eventsStep(n, steps);
  }

  function collegeSeason(n, steps) {
    const inj = injuryRoll(n);
    const weeks = n.inj ? Math.min(9, Math.round(n.inj.left)) : 0;
    const games = Math.max(5, Math.round((12 - weeks) * rehabMult(n)));
    const ln = lineOf(n, games);
    n.seasons.push(ln);
    const hon = [];
    const cfp = ch(cl(0.02 + (Number(n.pres) - 40) / 400 + ovr(n) / 900, 0, 0.4));
    if (cfp) { hon.push("CFP champions"); n.awards.push({ y: yr(), a: "CFP champions", k: "cfp" }); n.fame = cl(n.fame + 8); }
    if (n.pos === "QB" && ovr(n) >= 84 && ch(0.22)) { hon.push("Heisman Trophy"); n.awards.push({ y: yr(), a: "Heisman Trophy", k: "heisman" }); n.fame = cl(n.fame + 16); n.hype += 12; }
    else if (ovr(n) >= 72 && ch(0.4)) { hon.push("All-American"); n.hype += 10; n.awards.push({ y: yr(), a: "All-American" }); }
    n.hype += Math.max(0, (ovr(n) - 52) / 2.5);
    n.fame = cl(n.fame + (ovr(n) - 42) / 8);
    steps.push(info(`${yr()} · ${n.school}`, `Year ${n.collegeYr}: ${ln.role.toLowerCase()}${inj ? ` after ${inj.name}` : ""}.${hon.length ? ` ${hon.join(", ")}.` : ""}`, [["Overall", String(ovr(n))], ["Draft hype", String(Math.round(n.hype))]], ICON));
    concussionStep(n, inj, steps);
    rehabStep(n, inj, steps);
    steps.push((next) => {
      const yrc = n.collegeYr;
      n.collegeYr++;
      if (yrc >= 4) return draftStep(n);
      const o = ovr(n);
      const proj = o + (n.pot - o) * 0.4 + n.hype * 0.3;
      card({
        iconSrc: ICON,
        title: "Declare for the draft?",
        lead: `Scouts project you as ${proj >= 84 ? "a top-10 pick" : proj >= 76 ? "a first-round pick" : proj >= 66 ? "a Day 2 pick" : proj >= 56 ? "a late-round pick" : "a long shot"}. One more year of college could raise or hurt your stock.`,
        rows: [["Overall", String(o)], ["Draft hype", String(Math.round(n.hype))]],
        choices: [["Declare", () => draftStep(n)], ["Stay in school", next]],
      });
    });
    eventsStep(n, steps);
  }

  function genHighlights(n, ln, res, t) {
    const opp = () => {
      const pool = D().filter((x) => x.abbr !== n.team);
      return pool.length ? pick(pool).abbr : "";
    };
    if (n.pos === "QB") {
      if (ln.passYds >= 420 && ch(0.18)) addHighlight(n, { type: "game", team: n.team, opp: opp(), text: `${400 + ri(0, 99)} passing yards` });
      if (ln.passTD >= 5 && ch(0.22)) addHighlight(n, { type: "game", team: n.team, opp: opp(), text: `${5 + ri(0, 2)} touchdown passes` });
    } else if (n.pos === "RB" && ln.rushYds >= 180 && ch(0.2)) addHighlight(n, { type: "game", team: n.team, opp: opp(), text: `${180 + ri(0, 80)} rushing yards` });
    else if ((n.pos === "WR" || n.pos === "TE") && ln.recYds >= 160 && ch(0.2)) addHighlight(n, { type: "game", team: n.team, opp: opp(), text: `${160 + ri(0, 70)} receiving yards` });
    else if (n.pos === "EDGE" || n.pos === "DT") {
      if (ln.sacks >= 3 && ch(0.25)) addHighlight(n, { type: "game", team: n.team, opp: opp(), text: `${Math.round(ln.sacks)}-sack game` });
    } else if (n.pos === "CB" || n.pos === "S") {
      if (ln.ints >= 2 && ch(0.22)) addHighlight(n, { type: "game", team: n.team, opp: opp(), text: `${ln.ints} interceptions in one game` });
    }
    if (ln.rounds >= 2 && ch(0.2)) addHighlight(n, { type: "playoffs", team: n.team, opp: opp(), text: "Conference championship run" });
    if (ln.champ && ch(0.3)) addHighlight(n, { type: "sb", team: n.team, opp: res.runner, text: "Super Bowl champion" });
  }

  function proSeason(n, steps) {
    ensureAgent(n);
    const t = tm(n) || pick(D());
    if (!t) return;
    if (!n.team) n.team = t.abbr;
    const o = ovr(n);
    n.yrsPro++;
    const inj = injuryRoll(n);
    const weeks = n.inj ? Math.min(16, Math.round(n.inj.left)) : 0;
    let games = Math.max(0, 17 - weeks);
    games = Math.max(0, Math.round(games * rehabMult(n)));
    const boost = (o - 62) * (role(n) === "Starter" ? 0.5 : role(n) === "Committee" ? 0.3 : 0.15);
    const res = simLeague(n.team, boost);
    n.lastRes = { field: res.field.slice(), champ: res.champ, seeds: res.seeds, sb: res.sb, rounds: res.rounds };
    const lg = league();
    const w = lg[n.team].w;
    const ln = lineOf(n, games);
    ln.w = w;
    ln.l = 17 - w;
    ln.rounds = res.rounds[n.team] || 0;
    ln.champ = res.champ === n.team;
    ln.playoffs = res.field.includes(n.team);
    ln.seed = res.seeds[n.team] || null;
    n.seasons.push(ln);

    const noise = gauss() * 2.5;
    const elite = games >= 14;
    const aw = [];
    const award = (key, label) => {
      n.awards.push({ y: yr(), a: label, k: key });
      aw.push(label);
      if (key === "mvp") n.fame = cl(n.fame + 18);
    };
    if (elite && o + noise >= 76) { n.proBowls++; award("pb", "Pro Bowl"); n.fame = cl(n.fame + 4); }
    if (elite && o + noise >= 91) { n.allPro++; award("ap1", "All-Pro First Team"); }
    else if (elite && o + noise >= 86) { n.allPro++; award("ap2", "All-Pro Second Team"); }
    if (elite && w >= 11 && o + noise >= 89 && ch(cl(0.18 + (o - 89) / 50, 0.08, 0.6))) award("mvp", "MVP");
    if (elite && OFF.includes(n.pos) && n.pos !== "QB" && ((ln.rushYds || 0) >= 1400 || (ln.recYds || 0) >= 1300) && ch(0.45)) award("opoy", "Offensive Player of the Year");
    else if (elite && n.pos === "QB" && (ln.passYds || 0) >= 5000 && ch(0.4)) award("opoy", "Offensive Player of the Year");
    if (elite && DEF.includes(n.pos) && ((ln.sacks || 0) >= 11 || (ln.ints || 0) >= 6) && ch(0.45)) award("dpoy", "Defensive Player of the Year");
    if (n.yrsPro === 1 && games >= 10 && o + noise >= 70) {
      if (OFF.includes(n.pos) && ch(0.35)) award("oroy", "Offensive Rookie of the Year");
      if (DEF.includes(n.pos) && ch(0.35)) award("droy", "Defensive Rookie of the Year");
    }
    if (ln.champ) {
      n.champs++;
      award("champ", "Super Bowl champion");
      if (o + noise >= 80 && games >= 12 && ch(0.32)) award("sbmp", "Super Bowl MVP");
    }
    n.fame = cl(n.fame + (o - 55) / 10 + (ln.champ ? 8 : 0) + (ln.rounds >= 2 ? 2 : 0));
    n.trust = cl(n.trust + (ln.role === "Starter" ? 2 : -1) + ri(-4, 4));
    stat("Happiness", ln.champ ? 10 : w >= 9 ? 2 : -1);
    const seed = res.seeds[n.team];
    const resTxt = ln.champ ? "You won the Super Bowl!" : res.runner === n.team ? "You lost the Super Bowl." : seed ? `Playoffs: ${seed === 1 ? "first-round bye, " : ""}eliminated in ${ln.rounds >= 3 ? "the conference championship" : ln.rounds >= 2 ? "the divisional round" : "the wild card round"}.` : "The team missed the playoffs.";
    genHighlights(n, ln, res, t);
    const rows = [["Role", ln.role], ["Games", String(games)], ["Record", `${w}-${17 - w}`]];
    if (n.pos === "QB") rows.push(["Pass yds", String(ln.passYds || 0)], ["Pass TD", String(ln.passTD || 0)], ["INT", String(ln.ints || 0)]);
    else if (n.pos === "RB") rows.push(["Rush yds", String(ln.rushYds || 0)], ["Rush TD", String(ln.rushTD || 0)], ["Rec", String(ln.rec || 0)]);
    else if (n.pos === "WR" || n.pos === "TE") rows.push(["Rec", String(ln.rec || 0)], ["Rec yds", String(ln.recYds || 0)], ["Rec TD", String(ln.recTD || 0)]);
    else if (n.pos === "K") rows.push(["FG", `${ln.fgMade}/${ln.fgAtt}`], ["Pts", String(ln.pts || 0)]);
    else if (n.pos === "P") rows.push(["Punts", String(ln.punts || 0)], ["Avg", String(ln.puntAvg || 0)]);
    else if (DEF.includes(n.pos)) rows.push(["Tackles", String(ln.tackles || 0)], ["Sacks", String(ln.sacks || 0)], ["INT", String(ln.ints || 0)]);
    else rows.push(["Starts", String(ln.starts || 0)], ["Sacks allowed", String(ln.sacksAllowed || 0)]);
    rows.push(["Overall", String(ovr(n))], ...aw.map((a) => ["Award", a]));
    steps.push(info(`${yr()} · ${t.name}`, `${resTxt}${inj ? ` You missed time with ${inj.name}.` : ""}`, rows, ln.champ ? ICON : t.logo));
    if (ln.champ) sayIt(`I won the Super Bowl with the ${t.name}.`);
    aw.filter((a) => a !== "Super Bowl champion").forEach((a) => sayIt(`I was named ${a}.`));
    concussionStep(n, inj, steps);
    rehabStep(n, inj, steps);
    if (seed) steps.push((next) => {
      card({
        iconSrc: t.logo,
        title: `Playoffs · Seed #${seed}`,
        lead: ln.champ ? `You ran the table: Wild Card to the Super Bowl. ${t.name} are champions.` : res.runner === n.team ? `You made the Super Bowl and lost to the ${TEAM(res.champ).name}.` : `You made the 14-team field as the #${seed} seed and went ${ln.rounds} round${ln.rounds === 1 ? "" : "s"}.`,
        rows: [["Field", "14 teams"], ["Your seed", String(seed)], ["Rounds won", String(ln.rounds || 0)], ["Champion", TEAM(res.champ) ? TEAM(res.champ).name : res.champ]],
        ok: next,
      });
    });
    if (n.endorse) addMoney(Math.round(n.endorse.pay * ifx()));
    if (n.contract) n.contract.yrs--;
    if (n.contract && n.contract.yrs <= 0) {
      if (n.yrsPro >= 3 && n.yrsPro <= 6 && n.trust >= 55 && ch(0.25)) steps.push((next) => tagCard(n, next));
      else steps.push((next) => freeAgency(n, next));
    } else {
      syncJob(n);
      if (n.contract && !n.contract.rookie && ch(0.14)) steps.push((next) => extensionOffer(n, next));
    }
    steps.push((next) => endorseOffer(n, next));
    eventsStep(n, steps);
    steps.push((next) => {
      if (n.retired || !n.active) return;
      const age = state.age;
      if (n.wantRetire || age >= 38 || (age >= 33 && ovr(n) < 62) || (age >= 35 && ch(0.3))) return retireCard(n, true);
      next();
    });
  }
