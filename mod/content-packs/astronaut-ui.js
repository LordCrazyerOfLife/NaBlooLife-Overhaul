/* Astronaut career screens and hooks into Special Careers, the job screen and the yearly tick. */
(() => {
  "use strict";
  const A = window.FL_ASTRONAUT;
  if (!A) return;
  const { RANKS, MISSIONS, TRAINING, PUBLIC, esc, usd } = A;
  const dotsIco = () => (typeof DOTS !== "undefined" ? DOTS : "›");
  const backIco = () => (typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹");
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");

  function row(attr, img, title, sub, dis) {
    return `<div class="row${dis ? " dis" : ""}" ${attr || ""}><img src="${img || "special/astronaut.png"}" alt=""><div class="t"><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</div>${dis ? "" : dotsIco()}</div>`;
  }
  function bar(label, v) {
    const n = Math.max(0, Math.min(100, Math.round(Number(v) || 0)));
    return `<div style="padding:4px 0"><div style="display:flex;justify-content:space-between;font-size:12px"><span>${esc(label)}</span><span>${n}%</span></div><div style="height:6px;background:#e6e8ec;border-radius:3px;overflow:hidden"><div style="height:100%;width:${n}%;background:#2f7de1"></div></div></div>`;
  }
  function show(title, back, html) {
    if (typeof sTitle === "undefined" || !sList) return;
    if (typeof syncProfile === "function") { try { syncProfile(); } catch (e) {} }
    sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub) sSub.style.display = "none";
    if (typeof sBack !== "undefined" && sBack) { sBack.innerHTML = backIco(); sBack.onclick = back || (() => {}); }
    sList.innerHTML = html;
    sList.scrollTop = 0;
    if (typeof screen !== "undefined" && screen) screen.classList.add("open");
  }
  function sayIt(t) { if (typeof say === "function") say(t); }
  function backOccupation() {
    if (typeof openOccupation === "function") return openOccupation();
    if (typeof openSpecialCareers === "function") return openSpecialCareers();
  }
  function openAstronaut() {
    if (state.prison) { if (typeof notice === "function") notice("Not available", "You cannot work at the Space Agency from prison.", null, true); return; }
    if (A.onDuty()) return openCareer();
    return openSpaceCenter();
  }

  // ------------------------------------------------------------ application
  function openSpaceCenter() {
    const req = A.requirements(), p = req.p;
    const applied = p.appliedYear === state.age;
    const chancePct = req.ok ? Math.round(A.applyChance() * 100) : 0;
    const reqHtml = req.list.map((x) => `<div style="display:flex;justify-content:space-between;font-size:12px;padding:2px 0"><span>${x.ok ? "✓" : "✗"} ${esc(x.label)}</span><span>${esc(x.value)}</span></div>`).join("");
    const html =
      `<div class="row sm" style="display:block"><b>Space Agency</b><div style="margin-top:6px">${reqHtml}</div>${req.ok ? `<div style="margin-top:6px;font-size:12px">Acceptance chance: ${chancePct}%</div>` : ""}</div>` +
      (p.retired ? `<div class="row sm" style="display:block"><b>Retired astronaut</b><span>You left the agency as ${esc(p.retiredRank || "Astronaut")} after ${p.missions || 0} mission(s). You can apply again if you want back in.</span></div>` : "") +
      row('data-a="apply"', "special/astronaut.png", "Apply to the Astronaut Corps", applied ? "Application under review this year" : req.ok ? `Submit your file · chance ${chancePct}%` : "Meet the requirements first", applied || !req.ok);
    show("ASTRONAUT", () => (typeof openSpecialCareers === "function" ? openSpecialCareers() : backOccupation()), html);
    const btn = sList.querySelector('[data-a="apply"]');
    if (btn) btn.onclick = () => {
      if (window.FL_CAREERS && typeof window.FL_CAREERS.canStart === "function" && !window.FL_CAREERS.canStart("Astronaut")) return;
      const res = A.attemptApplication();
      if (!res.ok) return typeof notice === "function" && notice("Space Agency", esc(res.msg), null, true);
      if (!res.accepted) {
        sayIt("The Space Agency did not select me this year.");
        return typeof notice === "function" && notice("Application rejected", `${esc(res.msg)}<br><br>Keep your grades and health up and try again next year.`, () => openSpaceCenter());
      }
      const finish = () => {
        if (!A.joinAstronaut()) return;
        if (typeof notice === "function") notice("Accepted", "The Space Agency accepted you into the astronaut corps. Welcome to the Astronaut Cadet training programme.", () => openCareer());
      };
      if (state.job && !state.job.astronaut) {
        const old = `${state.job.t} at ${state.job.emp || state.job.c || "your job"}`;
        if (typeof jCard === "function") {
          jCard({
            tag: "Space Agency", iconSrc: "special/astronaut.png", title: "Join the astronaut corps?",
            lead: `You were accepted, but you currently work as ${esc(old)}. Joining means quitting that job.`,
            choices: [["Quit and join the Space Agency", finish], ["Stay at my job", () => {}]],
          });
        } else finish();
      } else finish();
    };
  }

  // ------------------------------------------------------------ career hub
  function openCareer() {
    if (!A.onDuty()) return openAstronaut();
    const p = A.A(), yr = A.YR(p);
    A.syncJob();
    const r = RANKS[p.rank] || RANKS[0], h = Number(state.stats && state.stats.Health) || 0;
    const nextInfo = A.promotionInfo();
    const status = [
      p.moon ? "Moon" : null, p.mars ? "Mars" : null, p.deep ? "Deep space" : null,
      p.groundedUntil > state.age ? `Grounded until age ${p.groundedUntil}` : null,
    ].filter(Boolean).join(" · ");
    const html =
      `<div class="row sm" style="display:block"><b>${esc(r.t)} · Space Agency</b><span>Salary ${esc(usd(state.job ? state.job.pay : p.pay))}/yr · ${p.missions} mission${p.missions === 1 ? "" : "s"} · ${Math.round(p.days || 0)} days in space${status ? ` · ${esc(status)}` : ""}</span>${bar("Performance", p.performance)}${bar("Training", p.training)}<div style="display:flex;justify-content:space-between;font-size:12px;margin-top:4px"><span>Fame ${Math.round(p.fame)}%</span><span>Prestige ${Math.round(p.prestige)}%</span><span>Health ${Math.round(h)}%</span></div></div>` +
      `<div class="sec">Career</div>` +
      row('data-a="training"', "emoji/1f3cb-fe0f.png", "Training", `Training ${Math.round(p.training)}% · ${Math.max(0, 3 - (yr.train || 0))}/3 sessions left this year`) +
      row('data-a="missions"', "emoji/1f680.png", "Missions", `${p.missions} successful · ${p.attempts || 0} attempt${(p.attempts || 0) === 1 ? "" : "s"} · ${p.spacewalks} spacewalk${p.spacewalks === 1 ? "" : "s"} · ${p.patches.length} patch${p.patches.length === 1 ? "" : "es"}`) +
      row('data-a="promotion"', "emoji/1f396-fe0f.png", "Promotion", nextInfo.top ? "Top rank in the astronaut corps" : nextInfo.ok ? `Next: ${nextInfo.next.t} · board chance ${Math.round(nextInfo.chance * 100)}%` : `Next: ${nextInfo.next.t} · not eligible yet`, nextInfo.top) +
      row('data-a="public"', "emoji/1f4fa.png", "Public appearances", `Fame ${Math.round(p.fame)}% · ${yr.public ? "done this year" : "one appearance a year"}`, !!yr.public) +
      row('data-a="risk"', "emoji/1f575-fe0f.png", "Risky Moves", `Ignore protocol, friend crewmate, long mission${(p.risky || []).filter((x) => !x.done).length ? " · " + p.risky.filter((x) => !x.done).length + " pending" : ""}`) +
      row('data-a="records"', "emoji/1f3c5.png", "Mission log & awards", `${p.medals.length} award${p.medals.length === 1 ? "" : "s"} · ${p.careerLog.length} log entries`) +
      `<div class="sec">Life</div>` +
      row('data-a="leave"', "emoji/1f6cf-fe0f.png", "Take leave", yr.leave ? "Already took leave this year" : "Rest and recover with your family this year", !!yr.leave) +
      row('data-a="retire"', "occ/job-retire.png", "Retire from the Space Agency", "Pension after 5 years of service");
    show("ASTRONAUT", backOccupation, html);
    const click = (key, fn) => { const el = sList.querySelector(`[data-a="${key}"]`); if (el && !el.classList.contains("dis")) el.onclick = () => { if (typeof play === "function") play("choice"); fn(); }; };
    click("training", openTraining);
    click("missions", openMissions);
    click("promotion", openPromotion);
    click("public", openPublic);
    click("risk", openRisky);
    click("records", openRecords);
    click("leave", openLeave);
    click("retire", openRetire);
  }

  // ------------------------------------------------------------ training
  function openTraining() {
    if (!A.onDuty()) return openAstronaut();
    const p = A.A(), yr = A.YR(p);
    const left = Math.max(0, 3 - (yr.train || 0));
    const html = `<div class="row sm" style="display:block"><b>Astronaut training</b><span>Three sessions a year. Each session raises Training and Performance. Some drills can hurt you.</span></div>` +
      TRAINING.map((t) => {
        const locked = left <= 0 || (t.minRank && p.rank < t.minRank);
        const fx = [];
        if (t.fx.health) fx.push(`Health ${t.fx.health > 0 ? "+" : ""}${t.fx.health}`);
        if (t.fx.happy) fx.push(`Happy ${t.fx.happy > 0 ? "+" : ""}${t.fx.happy}`);
        if (t.fx.smarts) fx.push(`Smarts ${t.fx.smarts > 0 ? "+" : ""}${t.fx.smarts}`);
        const risk = t.risk ? ` · injury risk ${Math.round(t.risk * 100)}%` : "";
        const sub = `${t.d} · Training +${t.gain}${fx.length ? ` · ${fx.join(" · ")}` : ""}${risk}${t.minRank && p.rank < t.minRank ? ` · needs ${RANKS[t.minRank].t}` : ""}${left <= 0 ? " · no sessions left this year" : ""}`;
        return row(`data-t="${t.id}"`, t.icon, t.name, sub, locked);
      }).join("");
    show("TRAINING", openCareer, html);
    sList.querySelectorAll("[data-t]").forEach((el) => {
      el.onclick = () => {
        if (el.classList.contains("dis")) return;
        const res = A.train(el.dataset.t);
        if (!res.ok) return typeof notice === "function" && notice("Training", esc(res.msg), null, true);
        const lines = [res.injury ? "Injury: your session was cut short." : "", ...(res.lines || [])].filter(Boolean);
        if (typeof notice === "function") notice(res.injury ? "Injury" : "Training session", `${esc(res.text)}<br><br>${esc(lines.join("<br>"))}`, openTraining);
      };
    });
  }

  // ------------------------------------------------------------ missions
  function openMissions() {
    if (!A.onDuty()) return openAstronaut();
    const p = A.A(), yr = A.YR(p);
    const html = `<div class="row sm" style="display:block"><b>Flight assignments</b><span>One mission a year. Rank, Training, previous flights, Health and special skills decide what the agency will give you.</span></div>` +
      (yr.mission ? `<div class="row sm" style="display:block"><b>Already flew this year</b><span>The agency only assigns one flight a year. Train and come back next year.</span></div>` : "") +
      (p.groundedUntil > state.age ? `<div class="row sm" style="display:block"><b>Medical grounding</b><span>The flight surgeon grounded you until age ${p.groundedUntil}.</span></div>` : "") +
      MISSIONS.map((m) => {
        const info = A.missionInfo(m);
        const flown = p.missionCounts[m.id] || 0;
        const req = `Rank ${RANKS[m.rank].t} · Training ${m.train}% · ${m.missions} mission${m.missions === 1 ? "" : "s"}${m.needSpacewalk ? ` · ${m.needSpacewalk} spacewalk` : ""}${m.needMoon ? " · Moon first" : ""} · ${m.days} day${m.days === 1 ? "" : "s"} · risk ${Math.round(info.risk * 100)}% · bonus ${usd(m.reward[0])}-${usd(m.reward[1])}${flown ? ` · flown ${flown}x` : ""}`;
        const sub = info.ok ? req : `${req} · needs ${info.why.join(", ")}`;
        return row(`data-m="${m.id}"`, m.icon, m.name, sub, !info.ok);
      }).join("");
    show("MISSIONS", openCareer, html);
    sList.querySelectorAll("[data-m]").forEach((el) => {
      el.onclick = () => {
        if (el.classList.contains("dis")) return;
        const m = MISSIONS.find((x) => x.id === el.dataset.m);
        if (m) openMissionBrief(m);
      };
    });
  }
  function openMissionBrief(m) {
    const info = A.missionInfo(m);
    if (!info.ok) return typeof notice === "function" && notice("Mission unavailable", esc(`Needs: ${info.why.join(", ")}.`), null, true);
    if (typeof jCard !== "function") return startMission(m);
    const rows = [
      ["Agency", "Space Agency"],
      ["Mission", m.name],
      ["Duration", `${m.days} day${m.days === 1 ? "" : "s"}`],
      ["Success chance", `${Math.round(info.success * 100)}%`],
      ["Risk", `${Math.round(info.risk * 100)}%`],
      ["Mission bonus", `${usd(m.reward[0])} - ${usd(m.reward[1])}`],
      ["Fame / Prestige", `+${m.fame} / +${m.prestige}`],
      ["Status", info.firstTime ? "First flight of this mission" : `Flown ${info.flown}x before`],
    ];
    jCard({
      tag: "Mission", iconSrc: m.icon, title: m.name, lead: m.d,
      rows,
      choices: [["Start mission", () => startMission(m)], ["Back to missions", () => openMissions()]],
    });
  }
  let missionCtx = null;
  function startMission(m) {
    const evs = A.missionEvents(m);
    missionCtx = { m, events: evs, idx: 0, choices: [] };
    if (!evs.length) return finishMission();
    showMissionEvent();
  }
  function showMissionEvent() {
    const ctx = missionCtx;
    if (!ctx || ctx.idx >= ctx.events.length) return finishMission();
    const ev = ctx.events[ctx.idx];
    if (typeof jCard !== "function") {
      ctx.choices.push(ev.c[0]);
      ctx.idx++;
      return showMissionEvent();
    }
    jCard({
      tag: ctx.idx === 0 ? "Pre-flight" : "In flight",
      iconSrc: missionCtx.m.icon,
      title: ev.t, lead: ev.d,
      choices: ev.c.map((ch) => [ch.l, () => {
        ctx.choices.push(ch);
        ctx.idx++;
        showMissionEvent();
      }]),
    });
  }
  function finishMission() {
    const ctx = missionCtx;
    if (!ctx) return;
    missionCtx = null;
    const res = A.resolveMission(ctx.m, ctx.choices);
    if (!res.ok) return typeof notice === "function" && notice("Mission", esc(res.msg), null, true);
    const notes = ctx.choices.map((c) => c.text).filter(Boolean);
    if (typeof jCard === "function") {
      const rows = [
        ["Mission", ctx.m.name],
        ["Result", res.success ? "Success" : res.severe ? "Failed · serious injury" : "Aborted"],
        ["Chance", `${Math.round((res.chance || 0) * 100)}%`],
      ];
      if (res.success) {
        rows.push(["Bonus", usd(res.reward)], ["Fame", `+${res.fameGain}`], ["Prestige", `+${res.prestigeGain}`]);
        if (res.medal) rows.push(["Award", res.medal]);
      } else {
        rows.push(["Health", `-${res.healthLoss}`]);
        if (res.grounded) rows.push(["Grounded", `Until age ${res.grounded}`]);
      }
      if (notes.length) rows.push(["Decisions", notes.join(" ")]);
      jCard({
        tag: "Mission report", iconSrc: ctx.m.icon,
        title: res.success ? "Mission complete" : "Mission failed",
        lead: res.text, rows,
        choices: [["Continue", () => openMissions()]],
      });
    } else if (typeof notice === "function") notice("Mission report", `${esc(res.text)}<br><br>${esc((res.lines || []).join("<br>"))}`, openMissions);
  }

  // ------------------------------------------------------------ promotion
  function openPromotion() {
    if (!A.onDuty()) return openAstronaut();
    const p = A.A(), info = A.promotionInfo();
    let html = `<div class="row sm" style="display:block"><b>Current rank: ${esc(RANKS[p.rank].t)}</b><span>Salary ${esc(usd(state.job ? state.job.pay : p.pay))}/yr · Performance ${Math.round(p.performance)}% · Prestige ${Math.round(p.prestige)}%</span></div>`;
    if (info.top) {
      html += `<div class="row sm" style="display:block"><b>Top of the astronaut corps</b><span>You already hold the highest rank. The only way is up, into orbit.</span></div>`;
    } else {
      const reqs = [
        { label: `Training ${info.next.train}%`, ok: p.training >= info.next.train, value: `${Math.round(p.training)}%` },
        { label: `${info.next.missions} missions`, ok: p.missions >= info.next.missions, value: String(p.missions) },
        { label: `Performance ${info.next.perf}%`, ok: p.performance >= info.next.perf, value: `${Math.round(p.performance)}%` },
      ];
      html += `<div class="row sm" style="display:block"><b>Next rank: ${esc(info.next.t)}</b><span>Salary ${esc(usd(A.wagePay ? A.wagePay(info.next.pay) : info.next.pay))}/yr</span>` +
        reqs.map((x) => `<div style="display:flex;justify-content:space-between;font-size:12px;padding:2px 0"><span>${x.ok ? "✓" : "✗"} ${esc(x.label)}</span><span>${esc(x.value)}</span></div>`).join("") +
        `<div style="margin-top:4px;font-size:12px">Board chance: ${Math.round(info.chance * 100)}%${info.asked ? " · already reviewed this year" : ""}</div></div>` +
        row('data-a="ask"', "emoji/1f396-fe0f.png", "Ask the promotion board", info.asked ? "The board already reviewed your file this year" : info.ok ? `Present your file · ${Math.round(info.chance * 100)}% chance` : "Meet every requirement first", !info.ok || info.asked);
    }
    show("PROMOTION", openCareer, html);
    const btn = sList.querySelector('[data-a="ask"]');
    if (btn) btn.onclick = () => {
      const res = A.askPromotion();
      if (!res.ok) return typeof notice === "function" && notice("Promotion board", esc(res.msg), null, true);
      if (res.promoted && typeof notice === "function") notice("Promoted", `You are now ${esc(res.title)} at the Space Agency. New salary: ${usd(res.pay)}/yr.`, () => openCareer());
      else if (typeof notice === "function") notice("Promotion denied", "The board said not yet. Keep training, fly more missions and try again next year.", () => openPromotion());
    };
  }

  // ------------------------------------------------------------ public, leave, retire, records
  function openPublic() {
    if (!A.onDuty()) return openAstronaut();
    const p = A.A(), yr = A.YR(p);
    const html = `<div class="row sm" style="display:block"><b>Fame ${Math.round(p.fame)}%</b><span>One public appearance a year. Fame and prestige help the promotion board.</span></div>` +
      PUBLIC.map((a) => {
        const locked = !!yr.public || (a.once && p.book);
        const fx = `Fame +${a.fx.fame || 0}${a.fx.money ? ` · Money +${usd(a.fx.money)}` : ""}${a.fx.happy ? ` · Happy +${a.fx.happy}` : ""}${a.fx.perf ? ` · Perf +${a.fx.perf}` : ""}`;
        return row(`data-p="${a.id}"`, a.icon, a.name, `${a.d} · ${fx}${locked ? (yr.public ? " · done this year" : " · already published") : ""}`, locked);
      }).join("");
    show("PUBLIC APPEARANCES", openCareer, html);
    sList.querySelectorAll("[data-p]").forEach((el) => {
      el.onclick = () => {
        if (el.classList.contains("dis")) return;
        const res = A.publicAction(el.dataset.p);
        if (!res.ok) return typeof notice === "function" && notice("Public appearance", esc(res.msg), null, true);
        if (typeof notice === "function") notice("Public appearance", `${esc(res.text)}${res.lines.length ? `<br><br>${esc(res.lines.join("<br>"))}` : ""}`, openPublic);
      };
    });
  }
  function openRisky() {
    if (!A.onDuty()) return openAstronaut();
    const p = A.A(), yr = A.YR(p);
    const pending = (p.risky || []).filter((x) => !x.done).length;
    const html = `<div class="row sm" style="display:block"><b>Risky moves</b><span>Fast gains now, possible consequences next year. Flight risk rises while a risky choice is active.</span></div>` +
      row('data-r="protocol"', "emoji/1f575-fe0f.png", "Ignore a protocol", `Gain time, danger up · Events: leak, lose your rank${yr.protocol ? " · done this year" : ""}`, yr.protocol) +
      row('data-r="friend"', "emoji/1f91d.png", "Pick a friend crewmate over a better one", `More morale, less skill · Events: failure in an emergency${yr.friendCrew ? " · done this year" : ""}`, yr.friendCrew) +
      row('data-r="long"', "emoji/1f30c.png", "Accept a long mission", `Great prestige, family far away · Events: divorce, historic discovery${yr.longMission ? " · done this year" : ""}`, yr.longMission) +
      `<div class="row sm" style="display:block"><b>${pending} pending consequence${pending === 1 ? "" : "s"}</b><span>Heat ${Math.round(p.riskHeat || 0)} · these choices expire when you age up.</span></div>`;
    show("RISKY MOVES", openCareer, html);
    const spec = {
      protocol: { title: "Ignore a protocol", lead: "Skip a safety check to save time. The schedule opens up and the danger goes up.", rows: [["Consequence", "Gain time, danger up"], ["Possible events", "Leak · You lose your rank"]] },
      friend: { title: "Pick a friend crewmate", lead: "Choose a loyal friend over a stronger crewmate. The cabin feels better and flies worse.", rows: [["Consequence", "More morale, less skill"], ["Possible events", "Failure in an emergency"]] },
      long: { title: "Accept a long mission", lead: "Sign up for a long flight far from home. The agency and the public will remember it; so will your family.", rows: [["Consequence", "Great prestige, family far away"], ["Possible events", "Divorce · Historic discovery"]] },
    };
    sList.querySelectorAll("[data-r]").forEach((el) => {
      el.onclick = () => {
        if (el.classList.contains("dis")) return;
        const sp = spec[el.dataset.r];
        if (!sp) return;
        const go = () => {
          const res = A.riskyAction(el.dataset.r);
          if (!res.ok) return typeof notice === "function" && notice("Risky move", esc(res.msg), null, true);
          if (typeof notice === "function") notice(sp.title, `${esc(res.text)}${res.detail ? `<br><br>${esc(res.detail)}` : ""}${res.rows && res.rows.length ? `<br><br>${esc(res.rows.join("<br>"))}` : ""}`, openRisky);
        };
        if (typeof jCard === "function") jCard({ tag: "Risky moves", iconSrc: "special/astronaut.png", title: sp.title, lead: sp.lead, rows: sp.rows, choices: [["Do it", go], ["Back", openRisky]] });
        else go();
      };
    });
  }
  function openLeave() {
    if (!A.onDuty()) return openAstronaut();
    const p = A.A(), yr = A.YR(p);
    if (yr.leave) return typeof notice === "function" && notice("Leave", "You already took leave this year.", null, true);
    if (typeof jCard === "function") {
      jCard({
        tag: "Space Agency", iconSrc: "emoji/1f3d6-fe0f.png", title: "Take leave",
        lead: "Spend the year resting and recovering with your family. Health +8, Happiness +5, Performance -1.",
        choices: [["Take leave", () => {
          const res = A.takeLeave();
          if (res.ok && typeof notice === "function") notice("Leave", `${esc(res.text)}<br><br>${esc(res.lines.join("<br>"))}`, openCareer);
        }], ["Stay on duty", () => {}]],
      });
    }
  }
  function openRetire() {
    if (!A.onDuty()) return openAstronaut();
    const p = A.A();
    const yrs = p.years || 0, pay = (state.job && state.job.pay) || p.pay || 0;
    const pension = yrs >= 5 ? Math.round((pay * Math.min(0.6, 0.08 + 0.025 * yrs)) / 100) * 100 : 0;
    if (typeof jCard === "function") {
      jCard({
        tag: "Space Agency", iconSrc: "occ/job-retire.png", title: "Retire from the Space Agency",
        lead: pension ? `You will receive a pension of ${usd(pension)} a year.` : "With fewer than 5 years of service there is no pension.",
        rows: [["Rank", RANKS[p.rank] ? RANKS[p.rank].t : "Astronaut"], ["Years of service", String(yrs)], ["Missions", String(p.missions || 0)], ["Pension", pension ? `${usd(pension)}/yr` : "None"]],
        choices: [["Retire", () => {
          const res = A.retire();
          if (res.ok && typeof notice === "function") notice("Retired", esc(res.text), backOccupation);
        }], ["Keep flying", () => openCareer()]],
      });
    }
  }
  function openRecords() {
    if (!A.onDuty() && !A.A().retired) return openAstronaut();
    const p = A.A();
    const rows = [
      ["Rank", RANKS[p.rank] ? RANKS[p.rank].t : p.retiredRank || "Astronaut"],
      ["Missions flown", `${p.missions} successful / ${p.attempts || 0} attempts`],
      ["Time in space", `${Math.round(p.days || 0)} days · ${Math.round(p.hours || 0)} hours`],
      ["Spacewalks", String(p.spacewalks || 0)],
      ["Distance milestones", [p.moon ? "Moon landing" : null, p.mars ? "Mars landing" : null, p.deep ? "Deep space" : null].filter(Boolean).join(", ") || "Orbit only"],
      ["Awards", p.medals.join(", ") || "None yet"],
      ["Mission patches", p.patches.join(", ") || "None yet"],
    ];
    const log = (p.careerLog || []).slice(-25).reverse().map((x) => `<div class="row sm" style="display:block"><b>Age ${x.age}</b><span>${esc(x.text)}</span></div>`).join("");
    const html = `<div class="row sm" style="display:block"><b>Astronaut record</b><span>Fame ${Math.round(p.fame)}% · Prestige ${Math.round(p.prestige)}%</span></div>` +
      rows.map(([k, v]) => `<div style="display:flex;justify-content:space-between;font-size:12px;padding:3px 0"><span>${esc(k)}</span><span style="text-align:right;max-width:60%">${esc(v)}</span></div>`).join("") +
      `<div class="sec">Career log</div>` + (log || `<div class="row sm" style="display:block"><b>Nothing yet</b><span>Training, flights and awards show up here.</span></div>`);
    show("ASTRONAUT RECORD", A.onDuty() ? openCareer : openSpaceCenter, html);
  }

  // ------------------------------------------------------------ hooks
  function injectSpecialRow() {
    if (typeof sTitle === "undefined" || typeof sList === "undefined" || !sList) return;
    if (sTitle.textContent !== "SPECIAL CAREERS") return;
    const p = A.A();
    const sub = A.onDuty() ? `${RANKS[p.rank].t} · ${p.missions} mission${p.missions === 1 ? "" : "s"}` : p.retired ? `Retired astronaut · ${p.missions || 0} mission${p.missions === 1 ? "" : "s"}` : "Explore the cosmos!";
    let rowEl = sList.querySelector('[data-pack="astronaut"]');
    if (rowEl) {
      rowEl.classList.remove("dis");
      rowEl.classList.remove("locked");
      const span = rowEl.querySelector(".t span");
      if (span) span.textContent = sub;
      if (!rowEl.querySelector(".chev") && !rowEl.innerHTML.includes("dots")) rowEl.insertAdjacentHTML("beforeend", chev());
      rowEl.onclick = () => { if (typeof play === "function") play("choice"); openAstronaut(); };
      return;
    }
    const html = `<div class="row sp-pack" data-pack="astronaut" id="spAstronaut"><img src="special/astronaut.png" alt=""><div class="t"><b>Astronaut</b><span>${esc(sub)}</span></div>${chev()}</div>`;
    const first = sList.querySelector(".sp-pack");
    if (first) first.insertAdjacentHTML("beforebegin", html);
    else sList.insertAdjacentHTML("beforeend", html);
    const el = document.getElementById("spAstronaut") || sList.querySelector('[data-pack="astronaut"]');
    if (el) el.onclick = () => { if (typeof play === "function") play("choice"); openAstronaut(); };
  }
  let ageHooked = false;
  function boot(attempt) {
    if (typeof window.openSpecialCareers !== "function" || typeof window.openJobScreen !== "function" || typeof sList === "undefined" || !document.getElementById("ageBtn")) {
      if ((attempt || 0) < 300) setTimeout(() => boot((attempt || 0) + 1), 70);
      return;
    }
    if (window.__astronautBooted) return;
    window.__astronautBooted = true;
    if (window.FL_CAREERS && typeof window.FL_CAREERS.canStart === "function") A.wrapCareers();
    const origSpecial = window.openSpecialCareers;
    if (!origSpecial.__astroWrapped) {
      const wrapped = function () {
        const res = origSpecial.apply(this, arguments);
        try { injectSpecialRow(); } catch (e) { console.warn("[astronaut] special menu", e); }
        return res;
      };
      wrapped.__astroWrapped = true;
      window.openSpecialCareers = wrapped;
    }
    const origJob = window.openJobScreen;
    if (!origJob.__astroWrapped) {
      const wrapped = function () {
        if (state.job && state.job.astronaut) return openCareer();
        return origJob.apply(this, arguments);
      };
      wrapped.__astroWrapped = true;
      window.openJobScreen = wrapped;
    }
    ageHooked = true;
    document.getElementById("ageBtn").addEventListener("click", () => {
      setTimeout(() => {
        try { A.yearTick(); } catch (e) { console.warn("[astronaut] year", e); }
      }, 1350);
    });
    console.log("[astronaut] loaded");
  }

  Object.assign(A, {
    open: openAstronaut, openSpaceCenter, openCareer, openTraining, openMissions,
    openMissionBrief, startMission, openPromotion, openPublic, openRisky, openLeave, openRetire, openRecords,
    injectSpecialRow, wagePay: (base) => { try { return Math.round(typeof wage === "function" ? wage(base) : base); } catch (e) { return Math.round(base); } },
  });
  if (typeof document !== "undefined") boot(0);
})();
