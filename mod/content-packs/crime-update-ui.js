/* Crime Update: screens and hooks for the shared crime hub. */
(() => {
  "use strict";
  const F = window.FL_CRIME;
  if (!F) return;
  const { CU, info, avail, esc, usd, clamp, rint, chance, pick, syncImported, applyFx } = F;
  const dotsIco = () => (typeof DOTS !== "undefined" ? DOTS : "›");
  const backIco = () => (typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹");

  const GEAR_CHOICES = [
    { id: "none", name: "No extra gear", d: "Only what you already carry.", cost: 0, bonus: 0, heat: 0 },
    { id: "basic", name: "Basic tools", d: "Gloves, masks, a crowbar and a scanner.", cost: 700, bonus: 0.05, heat: 1 },
    { id: "heavy", name: "Heavy gear", d: "Cutters, a jammer and a spare plate.", cost: 3500, bonus: 0.11, heat: 3 },
    { id: "pro", name: "Top-shelf gear", d: "Clean tools and a buyer already waiting.", cost: 12000, bonus: 0.18, heat: 5 },
  ];
  const PLANS = [
    { id: "quick", name: "Quick plan", d: "Go tonight. Less setup, more mistakes.", cost: 0, bonus: -0.04, heat: 2 },
    { id: "planned", name: "Planned job", d: "Look at it twice and write the steps down.", cost: 0, bonus: 0.02, heat: 0 },
    { id: "careful", name: "Careful plan", d: "A week of watching, a bribe and a rehearsal.", cost: 1200, bonus: 0.08, heat: -1 },
  ];

  function ensureCss() {
    if (typeof document === "undefined" || !document.head || typeof document.createElement !== "function") return;
    if (document.getElementById("cuUiCss")) return;
    const st = document.createElement("style");
    st.id = "cuUiCss";
    st.textContent = `
      #sList .row.cu-row{height:auto;min-height:76px;padding-top:8px;padding-bottom:8px}
      #sList .row.sm.cu-row{min-height:66px}
      #sList .row.cu-row .t b{white-space:normal;line-height:1.22}
      #sList .row.cu-row .t span{display:block;line-height:1.32;white-space:normal;overflow-wrap:anywhere}
      #sList .row.cu-block{display:block;height:auto;min-height:0;padding:10px 12px;cursor:default}
      #sList .row.cu-block > b{display:block;color:var(--link,#1a6fd1);font-weight:900;font-size:17.5px;line-height:1.22;white-space:normal}
      #sList .row.cu-block > span{display:block;margin-top:3px;color:var(--link,#1a6fd1);font-weight:600;font-size:13.5px;line-height:1.35;white-space:normal;overflow-wrap:anywhere}
      #sList .row.cu-block > div{white-space:normal}
      #sList .row.cu-block.cu-stat{font-size:12px}
      #sList .row.cu-block.cu-stat > b{font-weight:800}
      #sList .row.cu-stat .cu-lbl{color:#3d4a5c;font-weight:600}
      #sList .row.cu-stat .cu-val{color:#3d4a5c;font-weight:700}
      .phone.dark #sList .row.cu-block > b{color:#27c3d1}
      .phone.dark #sList .row.cu-block > span{color:#cfd3d8}
      .phone.dark #sList .row.cu-stat .cu-lbl,.phone.dark #sList .row.cu-stat .cu-val{color:#cfd3d8}
      .phone.gold #sList .row.cu-block > b{color:#8a5a12}
      .phone.gold #sList .row.cu-block > span{color:#6b4a1a}
      .phone.gold #sList .row.cu-stat .cu-lbl,.phone.gold #sList .row.cu-stat .cu-val{color:#6b4a1a}
    `;
    document.head.appendChild(st);
  }
  function r(attr, img, title, sub, dis, ico) {
    return `<div class="row cu-row${dis ? " dis" : ""}" ${attr || ""}><img src="${img || "crime/burglary.png"}"><div class="t"><b>${title}</b>${sub ? `<span>${sub}</span>` : ""}</div>${dis ? "" : ico || dotsIco()}</div>`;
  }
  function openScreen(title, back, html) {
    if (typeof sTitle === "undefined" || !sList) return;
    ensureCss();
    sTitle.textContent = title;
    if (sSub) sSub.style.display = "none";
    if (sBack) { sBack.innerHTML = backIco(); sBack.onclick = back || (() => {}); }
    sList.innerHTML = html;
    sList.scrollTop = 0;
    if (screen) screen.classList.add("open");
  }
  function statBars() {
    const c = CU();
    const keys = ["attention", "evidence", "wanted", "rep", "loyalty", "rivalry"];
    return keys.map((k) => {
      const v = Math.round(c.stats[k] || 0);
      return `<div style="padding:4px 0"><div style="display:flex;justify-content:space-between;gap:8px;font-size:12px"><span class="cu-lbl">${F.statLabel[k]}</span><span class="cu-val">${v}</span></div><div style="height:6px;background:#e6e8ec;border-radius:3px;overflow:hidden"><div style="height:100%;width:${v}%;background:${k === "attention" || k === "evidence" || k === "wanted" || k === "rivalry" ? "#e0402b" : "#22b04a"}"></div></div></div>`;
    }).join("");
  }
  function reqCheck(crime) {
    const a = avail(crime.path), req = crime.req, why = [];
    if (!a.joined) why.push(`not in ${a.label}`);
    if (a.rank < req.rank) why.push(`rank ${req.rank + 1}`);
    if (a.members < req.members) why.push(`${req.members} crew`);
    if (a.gear < req.gear) why.push(`${req.gear} gear`);
    if (a.contacts < req.contacts) why.push(`${req.contacts} contacts`);
    return { ok: !why.length, why, a };
  }
  function baseOdds(crime, prep) {
    syncImported(crime.path);
    const c = CU(), st = c.stats;
    const gear = GEAR_CHOICES[prep.gearIdx] || GEAR_CHOICES[0];
    const plan = PLANS[prep.planIdx] || PLANS[1];
    const a = avail(crime.path);
    let odds = 0.56 + (prep.crew - crime.req.members) * 0.035 + gear.bonus + plan.bonus;
    odds += (st.rep - 20) / 250 + (st.loyalty - 50) / 400;
    odds -= st.attention / 280 + st.evidence / 320 + st.wanted / 260 + st.rivalry / 450;
    if (a.rank > crime.req.rank) odds += 0.02 * (a.rank - crime.req.rank);
    return clamp(odds, 0.05, 0.94);
  }

  // ------------------------------------------------------------ hub
  function openHub() {
    const c = CU();
    const ap = F.activePath();
    if (ap) syncImported(ap);
    const pathRow = (p) => {
      const a = avail(p), i = info(p);
      const sub = a.joined ? `${a.label} · rank ${a.rank + 1} · ${a.members} crew · ${a.gear} gear · ${a.contacts} contacts` : `${i.label} · not joined yet`;
      const icos = { gang: "emoji/1f465.png", cartel: "emoji/1f48a.png", mafia: "emoji/1f576-fe0f.png" };
      return r(`data-cu="path:${p}"`, icos[p], p === "gang" ? "Gang Bang Operations" : p === "cartel" ? "My Cartel Operations" : "Mafia Operations", sub, !a.joined);
    };
    const safe = F.safeState();
    const html =
      `<div class="row sm cu-block cu-stat"><b>Crime network</b><div style="margin-top:6px">${statBars()}</div></div>` +
      `<div class="sec">Operations</div>` +
      pathRow("gang") + pathRow("cartel") + pathRow("mafia") +
      r('data-cu="police"', "emoji/1f46e.png", "Police Options", "Bribe cops, lose evidence, point them at rivals") +
      `<div class="sec">Support</div>` +
      r('data-cu="safe"', "houses/house3.png", "Safe Houses", `${safe.owned.length} in your name · upgrades for the existing My Cartel houses`) +
      r('data-cu="delayed"', "emoji/23f3.png", "Delayed Consequences", `${c.delayed.length} waiting to happen`) +
      r('data-cu="history"', "emoji/1f4d3.png", "Crime Record", `${c.history.length} entries`);
    openScreen("CRIME NETWORK", () => (typeof openCrime === "function" ? openCrime() : null), html);
    sList.querySelectorAll("[data-cu]").forEach((el) => {
      el.onclick = () => {
        if (typeof play === "function") play("choice");
        const v = el.dataset.cu;
        if (v.startsWith("path:")) return openCrimePath(v.slice(5));
        if (v === "police") return openFaction("police");
        if (v === "safe") return openSafeHouses();
        if (v === "delayed") return openDelayed();
        if (v === "history") return openHistory();
      };
    });
  }

  function openCrimePath(path) {
    const a = avail(path), i = info(path);
    const crimes = (window.FL_CRIME_CRIMES || []).filter((c) => c.path === path);
    const label = path === "gang" ? "GANG BANG" : path === "cartel" ? "MY CARTEL" : "MAFIA";
    let html = "";
    if (!a.joined) {
      html += r(`data-cu="join"`, "emoji/1f465.png", `Join ${i.label}`, "");
    } else {
      html += `<div class="row sm cu-block"><b>${esc(a.label)}</b><span>Rank ${a.rank + 1} · ${a.members} crew · ${a.gear} gear · ${a.contacts} contacts · Heat ${Math.round(a.heat)} · Respect ${Math.round(a.rep)}</span></div>` +
        `<div class="sec">Faction Options</div>` +
        (F.optionsFor(path) || []).map((o) => {
          const used = F.optionUsed(o);
          const eff = F.fxSummary(o.fx).join(" · ");
          const sub = `${o.d}${eff ? ` · ${eff}` : ""} · ${Number(o.cost) ? usd(o.cost) : "Free"}${used ? " · done this year" : ""}`;
          return r(`data-opt="${o.id}"`, o.icon, esc(o.name), sub, used);
        }).join("") +
        `<div class="sec">Jobs</div>`;
      crimes.forEach((crime) => {
        const chk = reqCheck(crime);
        const req = `Rank ${crime.req.rank + 1} · ${crime.req.members} crew · ${crime.req.gear} gear · ${crime.req.contacts} contacts · ${usd(crime.reward[0])}-${usd(crime.reward[1])}`;
        html += r(`data-crime="${crime.id}"`, crime.icon, esc(crime.name), chk.ok ? req : `${req} · needs ${chk.why.join(", ")}`, !chk.ok);
      });
    }
    openScreen(label, openHub, html);
    const join = sList.querySelector('[data-cu="join"]');
    if (join) join.onclick = () => { favoriteOpen(i); };
    const opts = sList.querySelector('[data-cu="options"]');
    if (opts) opts.onclick = () => openFaction(path);
    sList.querySelectorAll("[data-crime]").forEach((el) => {
      el.onclick = () => {
        const crime = (window.FL_CRIME_CRIMES || []).find((x) => x.id === el.dataset.crime);
        if (!crime) return;
        const chk = reqCheck(crime);
        if (!chk.ok) return notice("Not ready", `This job needs: ${esc(chk.why.join(", "))}.`, null, true);
        if (typeof play === "function") play("choice");
        prep = { crime, crew: crime.req.members, gearIdx: 0, planIdx: 1 };
        openPrep(crime);
      };
    });
    sList.querySelectorAll("[data-opt]").forEach((el) => {
      el.onclick = () => {
        const o = (F.optionsFor(path) || []).find((x) => x.id === el.dataset.opt);
        if (!o) return;
        const res = F.runOption(o);
        if (!res.ok) return notice("Not done", esc(res.msg), null, true);
        if (typeof say === "function") say(`I took care of ${o.name.toLowerCase()}.`);
        notice(o.name, esc(res.lines.length ? res.lines.join("<br>") : "Done."), () => openCrimePath(path));
      };
    });
  }
  function favoriteOpen(i) {
    try { if (typeof i.open === "function") i.open(); } catch (e) {}
    if (typeof sList === "undefined") return;
  }

  function openFaction(path) {
    const i = info(path);
    if (["gang", "cartel", "mafia"].includes(path) && !i.joined) return notice("Not joined", `You are not part of ${esc(i.label)} yet.`, null, true);
    const opts = F.optionsFor(path);
    const html = opts.map((o) => {
      const used = F.optionUsed(o);
      const eff = F.fxSummary(o.fx).join(" · ");
      const sub = `${o.d}${eff ? ` · ${eff}` : ""} · ${Number(o.cost) ? usd(o.cost) : "Free"}${used ? " · done this year" : ""}`;
      return r(`data-opt="${o.id}"`, o.icon, esc(o.name), sub, used);
    }).join("");
    const back = path === "police" ? openHub : () => openCrimePath(path);
    openScreen(`${path.toUpperCase()} OPTIONS`, back, html);
    sList.querySelectorAll("[data-opt]").forEach((el) => {
      el.onclick = () => {
        const o = opts.find((x) => x.id === el.dataset.opt);
        const res = F.runOption(o);
        if (!res.ok) return notice("Not done", esc(res.msg), null, true);
        if (typeof say === "function") say(`I took care of ${o.name.toLowerCase()}.`);
        notice(o.name, esc(res.lines.length ? res.lines.join("<br>") : "Done."), () => openFaction(path));
      };
    });
  }

  // ------------------------------------------------------------ prep + execution
  let prep = null;
  function openPrep(crime) {
    if (!prep || prep.crime !== crime) prep = { crime, crew: crime.req.members, gearIdx: 0, planIdx: 1 };
    const chk = reqCheck(crime), a = avail(crime.path);
    if (!chk.ok) return notice("Not ready", `This job needs: ${esc(chk.why.join(", "))}.`, null, true);
    const maxCrew = Math.max(crime.req.members, Math.min(a.members, crime.req.members + 2));
    const gear = GEAR_CHOICES[prep.gearIdx], plan = PLANS[prep.planIdx];
    const cost = (gear.cost || 0) + (plan.cost || 0);
    const odds = Math.round(baseOdds(crime, prep) * 100);
    let html =
      `<div class="row sm cu-block"><b>${esc(crime.name)}</b><span>${esc(crime.d)}</span></div>` +
      `<div class="row sm cu-block"><b>Requirements</b><span>Rank ${crime.req.rank + 1} · ${crime.req.members} crew · ${crime.req.gear} gear · ${crime.req.contacts} contacts · Charge: ${esc(crime.charge)} (${crime.chargeYears[0]}-${crime.chargeYears[1]} yrs)</span></div>` +
      `<div class="sec">Preparation</div>` +
      r(`data-prep="crew"`, "emoji/1f465.png", `Crew: ${prep.crew} of ${maxCrew}`, `The job needs at least ${crime.req.members}. Extra hands raise the odds and take a larger cut.`) +
      `<div class="sec">Gear</div>` +
      GEAR_CHOICES.map((g, idx) => {
        const can = (Number(state.money) || 0) >= (g.cost || 0) + (plan.cost || 0);
        return r(`data-gear="${idx}"`, "emoji/1f9f0.png", `${prep.gearIdx === idx ? "✓ " : ""}${g.name}`, `${g.d} · ${g.cost ? usd(g.cost) : "Free"} · odds ${g.bonus >= 0 ? "+" : ""}${Math.round(g.bonus * 100)}%`, !can);
      }).join("") +
      `<div class="sec">Planning</div>` +
      PLANS.map((p, idx) => {
        const can = (Number(state.money) || 0) >= (p.cost || 0) + (gear.cost || 0);
        return r(`data-plan="${idx}"`, "emoji/1f5d3-fe0f.png", `${prep.planIdx === idx ? "✓ " : ""}${p.name}`, `${p.d} · ${p.cost ? usd(p.cost) : "Free"} · odds ${p.bonus >= 0 ? "+" : ""}${Math.round(p.bonus * 100)}%`, !can);
      }).join("") +
      `<div class="sec">Ready</div>` +
      `<div class="row sm cu-block"><b>Estimated chance: ${odds}%</b><span>Cost: ${cost ? usd(cost) : "free"} · You have ${usd(state.money || 0)}</span></div>` +
      r(`data-run="1"`, "emoji/1f3c3.png", "Run the job", "Move in. A situation will come up during the job and you will decide on the spot.");
    openScreen(crime.name.toUpperCase(), () => openCrimePath(crime.path), html);
    sList.querySelectorAll("[data-prep]").forEach((el) => el.onclick = () => {
      if (prep.crew < maxCrew) prep.crew++; else prep.crew = crime.req.members;
      openPrep(crime);
    });
    sList.querySelectorAll("[data-gear]").forEach((el) => el.onclick = () => {
      const idx = Number(el.dataset.gear), g = GEAR_CHOICES[idx];
      if (!g) return;
      if ((Number(state.money) || 0) < (g.cost || 0) + (PLANS[prep.planIdx].cost || 0)) return notice("Not enough money", `You need ${usd((g.cost || 0) + (PLANS[prep.planIdx].cost || 0))}.`, null, true);
      prep.gearIdx = idx; openPrep(crime);
    });
    sList.querySelectorAll("[data-plan]").forEach((el) => el.onclick = () => {
      const idx = Number(el.dataset.plan), p = PLANS[idx];
      if (!p) return;
      if ((Number(state.money) || 0) < (p.cost || 0) + (GEAR_CHOICES[prep.gearIdx].cost || 0)) return notice("Not enough money", `You need ${usd((p.cost || 0) + (GEAR_CHOICES[prep.gearIdx].cost || 0))}.`, null, true);
      prep.planIdx = idx; openPrep(crime);
    });
    const run = sList.querySelector('[data-run="1"]');
    if (run) run.onclick = () => startCrime(crime);
  }

  function startCrime(crime) {
    const gear = GEAR_CHOICES[prep.gearIdx], plan = PLANS[prep.planIdx];
    const cost = (gear.cost || 0) + (plan.cost || 0);
    if (cost > (Number(state.money) || 0)) return notice("Not enough money", `You need ${usd(cost)}.`, null, true);
    if (cost) state.money -= cost;
    if (window.renderStats) { try { renderStats(); } catch (e) {} }
    if (typeof play === "function") play("choice");
    const crewLine = prep.crew > crime.req.members ? ` You brought ${prep.crew} people, ${prep.crew - crime.req.members} more than the job needs.` : "";
    if (typeof jCard === "function") {
      jCard({
        tag: "Execution", iconSrc: crime.icon, title: crime.name,
        lead: `You move on ${esc(crime.name.toLowerCase())} with ${prep.crew} people and ${gear.name.toLowerCase()}.${crewLine}`,
        choices: [["Move in", () => showDuring(crime)]],
      });
    } else showDuring(crime);
  }
  function showDuring(crime) {
    const ev = pick(crime.during || []);
    if (!ev) return resolveCrime(crime, { l: "Continue", b: 0, k: 0, h: 0 });
    if (typeof jCard === "function") {
      jCard({
        tag: "During the job", iconSrc: crime.icon, title: ev.t, lead: ev.d,
        choices: ev.c.map((ch) => [ch.l, () => {
          if (ch.spare) {
            const c = CU();
            const nm = `Witness from ${crime.name.toLowerCase()}`;
            if (!c.spared.includes(nm)) c.spared.push(nm);
          }
          resolveCrime(crime, ch);
        }]),
      });
    } else resolveCrime(crime, ev.c[0]);
  }
  function resolveCrime(crime, ch) {
    const c = CU();
    F.tickDelayed(false);
    const gear = GEAR_CHOICES[prep.gearIdx], plan = PLANS[prep.planIdx];
    const path = crime.path;
    const st = c.stats;
    const odds = clamp(baseOdds(crime, prep) + (Number(ch.b) || 0), 0.03, 0.96);
    const win = chance(odds);
    const caughtChance = clamp(
      crime.risk * 0.8 + st.attention / 320 + st.evidence / 300 + (Number(ch.k) || 0) - plan.bonus * 0.3 - gear.bonus * 0.2,
      0.08, 0.9
    );
    let html = "", logText = "", title = "", caught = false;
    const lines = [];
    if (win) {
      const extra = prep.crew - crime.req.members;
      const base = rint(crime.reward[0], crime.reward[1]);
      const amount = Math.round(base * (1 + extra * 0.06) * (1 + gear.bonus * 0.5));
      const fx = {
        money: amount,
        attention: Math.round(crime.heat * 0.7 + (Number(ch.h) || 0) + gear.heat + plan.heat),
        evidence: rint(2, 5) + Math.round(st.evidence / 60),
        wanted: rint(1, 3),
        rep: crime.rep + (extra > 0 ? 1 : 0),
        loyalty: 1 + (extra > 0 ? 1 : -1),
        rivalry: crime.path === "mafia" || crime.path === "cartel" ? rint(0, 2) : 0,
      };
      const applied = applyFx(fx, { path });
      lines.push(...applied);
      if (ch.cash) {
        const cl = applyFx({ money: ch.cash }, { path });
        lines.push(...cl.slice(0, 1));
      }
      // one delayed consequence is always scheduled, weeks or years later
      const types = ["investigation", "witness", "rival", "crew", "payout", "favor"];
      const dType = pick(types);
      const years = chance(0.55) ? rint(1, 2) : 0;
      F.scheduleDelayed(path, years, years ? 0 : rint(2, 10), dType);
      if (chance(0.3)) F.scheduleDelayed(path, rint(1, 3), 0, pick(types));
      title = "Job done";
      html = `The job paid. ${esc(ch.r)}<br><br><b>Take: ${usd(amount)}</b><br>${lines.map(esc).join("<br>")}<br><br><span>Something from this job will come back later (${years ? `in about ${years} year${years > 1 ? "s" : ""}` : "after a few more jobs"}).</span>`;
      logText = `We pulled off ${crime.name.toLowerCase()} and took ${usd(amount)}.`;
    } else {
      caught = chance(caughtChance);
      const fx = {
        attention: Math.round(crime.heat * 0.5 + (Number(ch.h) || 0) + 4),
        evidence: caught ? rint(5, 9) : rint(2, 4),
        wanted: caught ? rint(3, 6) : rint(1, 2),
        rep: -2,
        loyalty: -1,
        health: caught ? -rint(3, 8) : -rint(0, 3),
      };
      lines.push(...applyFx(fx, { path }));
      if (ch.cash) lines.push(...applyFx({ money: ch.cash }, { path }).slice(0, 1));
      if (caught) {
        title = "Busted";
        html = `It went wrong and the police caught you. ${esc(ch.r)}<br><br>${lines.map(esc).join("<br>")}<br><br><span>You are being charged with ${esc(crime.charge)} (${crime.chargeYears[0]}-${crime.chargeYears[1]} years).</span>`;
        logText = `I tried ${crime.name.toLowerCase()} and got arrested.`;
      } else {
        title = "Got away empty";
        html = `The job fell apart but you got away. ${esc(ch.r)}<br><br>${lines.map(esc).join("<br>")}`;
        logText = `I tried ${crime.name.toLowerCase()}, it went wrong and I got away.`;
      }
    }
    c.history.push({ age: state.age, type: "crime", id: crime.id, title: crime.name, win, caught, path });
    if (c.history.length > 80) c.history.shift();
    if (typeof say === "function") say(logText);
    prep = null;
    const after = () => {
      if (caught) {
        if (typeof arrest === "function") {
          try { arrest(crime.charge, crime.chargeYears); } catch (e) { console.warn("[crime-update] arrest", e); }
        }
        return;
      }
      openCrimePath(path);
    };
    if (typeof notice === "function") notice(title, html, after);
    else if (caught && typeof arrest === "function") arrest(crime.charge, crime.chargeYears);
  }

  // ------------------------------------------------------------ safe houses, delayed, history
  function openSafeHouses() {
    const safe = F.safeState();
    let html = ``;
    if (!safe.owned.length) {
      html += ``;
    } else {
      safe.owned.forEach((hid) => {
        const house = safe.list.find((h) => h.id === hid) || { name: hid, sprite: "house3.png", hide: 0 };
        const ups = F.safeUpgradesOf(hid);
        const extraHide = ups.reduce((s, uid) => { const u = safe.upgrades.find((x) => x.id === uid); return s + (Number(u && u.hide) || 0); }, 0);
        html += r(`data-house="${esc(hid)}"`, "houses/" + (house.sprite || "house3.png"), esc(house.name), `Base hide ${house.hide}% + upgrades ${extraHide}% · ${ups.length}/${safe.upgrades.length} upgrades installed`);
      });
    }
    html += `<div class="sec">All My Cartel houses</div>`;
    safe.list.forEach((h) => {
      const own = safe.owned.includes(h.id);
      html += r(`data-buyhouse="${esc(h.id)}"`, "houses/" + (h.sprite || "house3.png"), esc(h.name), `${usd(h.price)} · hides ${h.hide}% heat a year${own ? " · yours" : ""}`, false);
    });
    html += r(`data-cu="openmc"`, "emoji/1f3e0.png", "Open My Cartel Safe Houses", "Buy or inspect the existing houses in My Cartel");
    openScreen("SAFE HOUSES", openHub, html);
    sList.querySelectorAll("[data-house]").forEach((el) => el.onclick = () => openSafeHouse(el.dataset.house));
    sList.querySelectorAll("[data-buyhouse]").forEach((el) => el.onclick = () => {
      try {
        if (window.FL_MYCARTEL && FL_MYCARTEL.safe) return FL_MYCARTEL.safe();
      } catch (e) {}
      if (window.FL_MYCARTEL && FL_MYCARTEL.open) return FL_MYCARTEL.open();
      notice("My Cartel", "My Cartel is not loaded.", null, true);
    });
    const mc = sList.querySelector('[data-cu="openmc"]');
    if (mc) mc.onclick = () => { try { if (window.FL_MYCARTEL) (FL_MYCARTEL.safe || FL_MYCARTEL.open)(); } catch (e) {} };
  }
  function openSafeHouse(houseId) {
    const safe = F.safeState();
    const house = safe.list.find((h) => h.id === houseId) || { id: houseId, name: houseId, sprite: "house3.png", hide: 0 };
    const have = F.safeUpgradesOf(houseId);
    const html = `<div class="row sm cu-block"><b>${esc(house.name)}</b><span>Base hide ${house.hide}% heat a year. Installed upgrades apply every year while you are free.</span></div>` +
      safe.upgrades.map((u) => {
        const own = have.includes(u.id);
        const parts = [];
        if (u.hide) parts.push(`+${u.hide}% hide`);
        if (u.evidence) parts.push(`Evidence -${u.evidence}/yr`);
        if (u.attention) parts.push(`Attention -${u.attention}/yr`);
        if (u.gear) parts.push(`Gear +${u.gear}`);
        if (u.escape) parts.push("escape route");
        if (u.jam) parts.push("blocks taps");
        return r(`data-up="${u.id}"`, u.icon, `${own ? "✓ " : ""}${esc(u.name)}`, `${esc(u.d)} · ${parts.join(" · ")} · ${own ? "installed" : usd(u.price)}`, own);
      }).join("");
    openScreen("SAFE HOUSE UPGRADES", openSafeHouses, html);
    sList.querySelectorAll("[data-up]").forEach((el) => el.onclick = () => {
      const res = F.buySafeUpgrade(houseId, el.dataset.up);
      if (!res.ok) return notice("Not installed", esc(res.msg), null, true);
      notice("Upgrade installed", esc(res.lines.join("<br>")), () => openSafeHouse(houseId));
    });
  }
  function openDelayed() {
    const c = CU();
    const html = c.delayed.length
      ? c.delayed.map((d) => `<div class="row sm cu-block"><b>${esc(d.title)}</b><span>${d.atAge > state.age ? `Due around age ${d.atAge}` : d.ops ? `Due after about ${d.ops} more job${d.ops > 1 ? "s" : ""}` : "Due now"}</span></div>`).join("")
      : `<div class="row sm cu-block"><b>Nothing pending</b><span>Old jobs can come back weeks or years later. Right now the street is quiet.</span></div>`;
    openScreen("DELAYED CONSEQUENCES", openHub, html);
  }
  function openHistory() {
    const c = CU();
    const html = c.history.length
      ? c.history.slice().reverse().map((h) => `<div class="row sm cu-block"><b>Age ${h.age} · ${esc(h.title)}</b><span>${h.type === "crime" ? (h.win ? "Score" : h.caught ? "Arrested" : "Failed and got away") : h.type === "option" ? "Faction option" : "Event"}</span></div>`).join("")
      : `<div class="row sm cu-block"><b>No record yet</b><span>Jobs, events and consequences show up here.</span></div>`;
    openScreen("CRIME RECORD", openHub, html);
  }

  // ------------------------------------------------------------ injection + hooks
  function injectCrimeMenu() {
    if (typeof sTitle === "undefined" || !sList || sTitle.textContent !== "CRIME") return;
    if (sList.querySelector("#cuCrimeRow")) return;
    sList.insertAdjacentHTML("beforeend",
      `<div class="sec">Organized crime</div><div class="row" id="cuCrimeRow"><img src="emoji/1f576-fe0f.png"><div class="t"><b>Crime Network</b></div>${dotsIco()}</div>`);
    const row = document.getElementById("cuCrimeRow");
    if (row) row.onclick = () => { if (typeof play === "function") play("choice"); openHub(); };
  }
  function injectCareerRows() {
    if (typeof sTitle === "undefined" || !sList) return;
    const title = sTitle.textContent || "";
    if (title === "GANG BANG" && !document.getElementById("cuGangRow")) {
      sList.insertAdjacentHTML("beforeend", `<div class="sec">Crime</div><div class="row" id="cuGangRow"><img src="emoji/1f576-fe0f.png"><div class="t"><b>Gang Bang Operations</b></div>${dotsIco()}</div>`);
      const row = document.getElementById("cuGangRow");
      if (row) row.onclick = () => { if (typeof play === "function") play("choice"); openCrimePath("gang"); };
    }
    const safeRow = sList.querySelector('[data-mc="safe"]');
    if (safeRow && !document.getElementById("cuSafeRow")) {
      safeRow.insertAdjacentHTML("afterend", `<div class="row" id="cuSafeRow"><img src="emoji/1f9f0.png"><div class="t"><b>Safe House Upgrades</b><span>Fit out the houses you already own</span></div>${dotsIco()}</div>`);
      const row = document.getElementById("cuSafeRow");
      if (row) row.onclick = () => { if (typeof play === "function") play("choice"); openSafeHouses(); };
    }
    const mafiaJob = !!sList.querySelector('[data-mf="crime"]');
    if ((title === "MAFIA" || title === "THE FAMILY" || mafiaJob) && !document.getElementById("cuMafiaRow")) {
      sList.insertAdjacentHTML("beforeend", `<div class="sec">Crime</div><div class="row" id="cuMafiaRow"><img src="emoji/1f576-fe0f.png"><div class="t"><b>Mafia Operations</b></div>${dotsIco()}</div>`);
      const row = document.getElementById("cuMafiaRow");
      if (row) row.onclick = () => { if (typeof play === "function") play("choice"); openCrimePath("mafia"); };
    }
  }
  function boot() {
    if (typeof document === "undefined") return;
    ensureCss();
    const origCrime = window.openCrime;
    if (typeof origCrime === "function" && !origCrime.__cuWrapped) {
      const wrapped = function () {
        const res = origCrime.apply(this, arguments);
        try { injectCrimeMenu(); } catch (e) {}
        return res;
      };
      wrapped.__cuWrapped = true;
      window.openCrime = wrapped;
    }
    if (sList && !window.__cuObserver) {
      window.__cuObserver = true;
      const obs = new MutationObserver(() => { try { injectCareerRows(); } catch (e) {} });
      obs.observe(sList, { childList: true, subtree: false });
    }
    const ageBtn = document.getElementById("ageBtn");
    if (ageBtn && !window.__cuAgeHooked) {
      window.__cuAgeHooked = true;
      ageBtn.addEventListener("click", () => {
        setTimeout(() => {
          try {
            if (window.FL_CRIME_PRISON && FL_CRIME.prison && FL_CRIME.prison.yearlyTick) FL_CRIME.prison.yearlyTick();
            F.yearlyTick(false);
          } catch (e) { console.warn("[crime-update] year", e); }
        }, 1350);
      });
    }
    // refresh the top bar once content packs (and local currency) are loaded
    setTimeout(() => { try { if (window.renderStats) renderStats(); } catch (e) {} }, 350);
    console.log("[crime-update] loaded");
  }

  Object.assign(F, {
    openHub, openCrimePath, openFaction, openPrep, openSafeHouses, openSafeHouse, openDelayed, openHistory,
    injectCrimeMenu, injectCareerRows, GEAR_CHOICES, PLANS, baseOdds, resolveCrime,
  });
  Object.defineProperty(F, "prep", { get: () => prep, set: (v) => { prep = v; }, configurable: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
