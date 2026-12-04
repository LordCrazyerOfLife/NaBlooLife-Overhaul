
  // ------------------------------------------------------------------ UI helpers
  const totalGames = (n) => (n.seasons || []).filter((s) => s && s.pro).reduce((a, s) => a + (Number(s.g) || 0), 0);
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
      el.onclick = () => { snd("choice"); const f = map[el.dataset.n]; if (f) f(); };
    });

  function openStats() {
    const n = N();
    if (!openScreen("CAREER STATS", openNfl)) return;
    const tot = careerTotals(n);
    let h = `<div class="sec">Career totals</div>`;
    h += `<div class="row"><img class="icon" src="${esc(ICON)}"><div class="lbl"><b>Seasons</b><span>pro seasons on record</span></div><div class="tag">${tot.seasons}</div></div>`;
    h += `<div class="row"><img class="icon" src="emoji/1f3c6.png"><div class="lbl"><b>Games</b><span>${esc(stageName(n))}</span></div><div class="tag">${tot.games}</div></div>`;
    if (tot.passYds) h += `<div class="row"><img class="icon" src="emoji/1f3c8.png"><div class="lbl"><b>Pass yards</b></div><div class="tag">${tot.passYds.toLocaleString("en-US")}</div></div>`;
    if (tot.passTD) h += `<div class="row"><img class="icon" src="emoji/1f3c8.png"><div class="lbl"><b>Pass TD</b></div><div class="tag">${tot.passTD}</div></div>`;
    if (tot.rushYds) h += `<div class="row"><img class="icon" src="emoji/1f3c3.png"><div class="lbl"><b>Rush yards</b></div><div class="tag">${tot.rushYds.toLocaleString("en-US")}</div></div>`;
    if (tot.recYds) h += `<div class="row"><img class="icon" src="emoji/1f64c.png"><div class="lbl"><b>Rec yards</b></div><div class="tag">${tot.recYds.toLocaleString("en-US")}</div></div>`;
    if (tot.sacks) h += `<div class="row"><img class="icon" src="emoji/1f4a5.png"><div class="lbl"><b>Sacks</b></div><div class="tag">${String(tot.sacks).replace(/\.0$/, "")}</div></div>`;
    if (tot.ints) h += `<div class="row"><img class="icon" src="emoji/1f6e1.png"><div class="lbl"><b>INT</b></div><div class="tag">${tot.ints}</div></div>`;
    if (tot.rings) h += `<div class="row"><img class="icon" src="emoji/1f3c6.png"><div class="lbl"><b>Super Bowls</b></div><div class="tag">${tot.rings}</div></div>`;
    if (tot.proBowls) h += `<div class="row"><img class="icon" src="emoji/2b50.png"><div class="lbl"><b>Pro Bowls</b></div><div class="tag">${tot.proBowls}</div></div>`;
    if (tot.allPro) h += `<div class="row"><img class="icon" src="emoji/1f947.png"><div class="lbl"><b>All-Pro</b></div><div class="tag">${tot.allPro}</div></div>`;
    sList.innerHTML = h;
  }

  function openNfl() {
    const n = N();
    if (!n.active) return startCareer();
    if (n.retired) return openLegacy(n);
    const back = () => { try { if (typeof openSpecialCareers === "function") return openSpecialCareers(); } catch {} try { screen.classList.remove("open"); } catch {} };
    if (!openScreen("NFL CAREER", back)) return;
    let h = `<div class="sec">${esc(stageName(n))}</div>`;
    const t = tm(n);
    if (t) h += `<div class="row"><img class="icon" src="${esc(t.logo)}"><div class="lbl"><b>${esc(t.name)}</b><span>${esc(t.division)}</span></div><div class="tag">${esc(n.pos)}</div></div>`;
    h += `<div class="row"><img class="icon" src="${esc(ICON)}"><div class="lbl"><b>Overall</b><span>${esc(stageLabel(n))}</span></div><div class="tag">${ovr(n)}</div></div>`;
    if (n.contract) h += `<div class="row"><img class="icon" src="emoji/1f4b5.png"><div class="lbl"><b>Contract</b><span>${esc(n.contract.kind || "")} · ${n.contract.yrs} yr left</span></div><div class="tag">${money(n.contract.sal)}</div></div>`;
    if (n.inj) h += `<div class="row"><img class="icon" src="emoji/1fa79.png"><div class="lbl"><b>Injured</b><span>${esc(n.inj.name)}</span></div><div class="tag">${Math.ceil(n.inj.left)}w</div></div>`;
    h += `<div class="sec">Actions</div>`;
    h += `<div class="row tap" data-n="train"><img class="icon" src="emoji/1f3cb.png"><div class="lbl"><b>Train</b><span>${n.trainLeft || 0} left this year</span></div><div class="chev">${chev()}</div></div>`;
    h += `<div class="row tap" data-n="stats"><img class="icon" src="emoji/1f4ca.png"><div class="lbl"><b>Career stats</b><span>totals and awards</span></div><div class="chev">${chev()}</div></div>`;
    h += `<div class="row tap" data-n="interview"><img class="icon" src="emoji/1f399.png"><div class="lbl"><b>Media interview</b><span>${n.intLeft || 0} left this year</span></div><div class="chev">${chev()}</div></div>`;
    h += `<div class="row tap" data-n="retire"><img class="icon" src="emoji/1f6ab.png"><div class="lbl"><b>Retire</b><span>walk away</span></div><div class="chev">${chev()}</div></div>`;
    sList.innerHTML = h;
    wire({ train: openTrain, stats: openStats, interview: openInterview, retire: () => retireCard(n, false) });
  }

  function openLegacy(n) {
    const tot = careerTotals(n);
    const L = n.legacy || {};
    const back = () => { try { if (typeof openSpecialCareers === "function") return openSpecialCareers(); } catch {} try { screen.classList.remove("open"); } catch {} };
    if (!openScreen(L.hof ? "HALL OF FAME" : "NFL CAREER", back)) return;
    let h = `<div class="sec">${L.hof ? "Hall of Fame" : "Retired"}</div>`;
    h += `<div class="row"><img class="icon" src="${esc(ICON)}"><div class="lbl"><b>${esc(n.pos)}</b><span>${tot.seasons} seasons · ${tot.games} games</span></div><div class="tag">${L.hof ? "HOF" : "RET"}</div></div>`;
    h += `<div class="row"><img class="icon" src="emoji/1f3c6.png"><div class="lbl"><b>Super Bowls</b></div><div class="tag">${n.champs || 0}</div></div>`;
    h += `<div class="row"><img class="icon" src="emoji/2b50.png"><div class="lbl"><b>Pro Bowls</b></div><div class="tag">${n.proBowls || 0}</div></div>`;
    h += `<div class="row"><img class="icon" src="emoji/1f4ca.png"><div class="lbl"><b>Legacy score</b></div><div class="tag">${L.score || 0}</div></div>`;
    h += `<div class="sec">Actions</div>`;
    h += `<div class="row tap" data-n="stats"><img class="icon" src="emoji/1f4ca.png"><div class="lbl"><b>Career stats</b></div><div class="chev">${chev()}</div></div>`;
    h += `<div class="row tap" data-n="new"><img class="icon" src="${esc(ICON)}"><div class="lbl"><b>Start new NFL career</b></div><div class="chev">${chev()}</div></div>`;
    sList.innerHTML = h;
    wire({ stats: openStats, new: startCareer });
  }

  function openTrain() {
    const n = N();
    if (!n.active || n.retired) return;
    if ((Number(n.trainLeft) || 0) <= 0) return note("No drills left", "You have used all your training blocks for this year. Age up to get more.");
    const pos = n.pos;
    const blocks = [
      { key: "lift", name: "Strength & Conditioning", run: () => { n.sk.pwr = cl(n.sk.pwr + 2); n.sk.dura = cl(n.sk.dura + 1); } },
      { key: "film", name: "Film & Football IQ", run: () => { n.sk.iq = cl(n.sk.iq + 2); n.sk.lead = cl(n.sk.lead + 1); } },
      { key: "speed", name: "Speed & Agility", run: () => { n.sk.spd = cl(n.sk.spd + 2); n.sk.elu = cl(n.sk.elu + 1); } },
      { key: "skills", name: "Position Skills", run: () => { const ks = FOCUS_BY_POS[pos] || ["iq"]; ks.slice(0, 2).forEach((k) => (n.sk[k] = cl(n.sk[k] + 2))); } },
    ];
    card({
      iconSrc: ICON,
      title: "Training",
      lead: `Pick a drill for your ${POS[pos].n.toLowerCase()} (${n.trainLeft} left this year).`,
      choices: blocks.map((b) => [b.name, () => {
        n.trainLeft = Math.max(0, (Number(n.trainLeft) || 0) - 1);
        b.run();
        n.fit = cl(n.fit + 4);
        note("Training done", `${b.name} complete. You feel sharper.`, () => openNfl());
      }]),
    });
  }

  // ------------------------------------------------------------------ boot
  function boot() {
    if (typeof state === "undefined" || typeof jCard !== "function" || typeof notice !== "function" || typeof sList === "undefined" || typeof openSpecialCareers !== "function" || !document.getElementById("ageBtn") || !window.FL_NFL_DATA) return setTimeout(boot, 80);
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
            if (typeof prev !== "function") return openNfl();
            prev.apply(this, arguments);
            if (sList.querySelector('[data-n="nfl"]')) return;
            const n = N();
            sList.insertAdjacentHTML("beforeend", row("nfl", ICON, "NFL Career", on() ? `${stageName(n)} · ${POS[n.pos].n}` : "High school to the league, the draft and the Hall of Fame"));
            const el = sList.querySelector('[data-n="nfl"]');
            if (el) el.onclick = () => { snd("choice"); openNfl(); };
          };
        }
      } catch (e) { warn("menu", e); }
      return out;
    };
    const origJob = window.openJobScreen;
    if (typeof origJob === "function")
      window.openJobScreen = function () {
        if (state.job && state.job.nfl) return openNfl();
        return origJob.apply(this, arguments);
      };
    document.getElementById("ageBtn").addEventListener("click", () =>
      setTimeout(() => { try { tick(); } catch (e) { warn("tick", e); } }, 600),
    );
    console.log("[nfl] loaded");
  }

  // ------------------------------------------------------------------ public API
  const api = {
    card, note, N, ovr: (n) => ovr(n || N()), tm, TEAM, ri, ch, cl, pick, stat, sayIt, addMoney, render, esc, yr, money, snd, gauss, rnd, norm, on, syncJob, clearJob, endCareer, signDeal, POS, SK, ICON, row, wire, openScreen, openNfl, ifx, ord, hooks, fireHook, FOCUS_BY_POS,
  };
  window.FL_NFL = {
    open: () => openNfl(),
    start: startCareer,
    state: () => N(),
    tick,
    ovr: () => ovr(N()),
    hooks,
    api,
  };
  boot();
})();
