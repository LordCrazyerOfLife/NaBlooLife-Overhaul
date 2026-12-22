/* Crime Update: prison expansion screens. */
(() => {
  "use strict";
  const F = window.FL_CRIME;
  if (!F) return;
  const P = F.prison;
  if (!P) return;
  const { CU, esc, usd, clamp, rint, chance, pick, applyFx } = F;
  const D = window.FL_CRIME_PRISON_DATA || {};
  const dotsIco = () => (typeof DOTS !== "undefined" ? DOTS : "›");
  const backIco = () => (typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹");

  function row(attr, img, title, sub, dis) {
    return `<div class="row${dis ? " dis" : ""}" ${attr || ""}><img src="${img || "prison/yard.png"}"><div class="t"><b>${title}</b>${sub ? `<span>${sub}</span>` : ""}</div>${dis ? "" : dotsIco()}</div>`;
  }
  function show(title, back, html) {
    sTitle.textContent = title;
    sSub.style.display = "none";
    sBack.innerHTML = backIco();
    sBack.onclick = back || (() => {});
    sList.innerHTML = html;
    sList.scrollTop = 0;
    screen.classList.add("open");
  }
  function pr() { return P.ensureP(); }
  function backToHub() { openHub(); }
  function noticeBack(title, text, cb) {
    if (typeof notice === "function") notice(title, text, cb || backToHub);
    else if (cb) cb();
  }
  function itemList(cont) {
    const items = D.contrabandItems || {};
    const parts = [];
    for (const k of Object.keys(cont || {})) if (cont[k] > 0) parts.push(`${cont[k]} ${((items[k] || {}).name || k).toLowerCase()}`);
    return parts.length ? parts.join(", ") : "nothing";
  }
  function isProtected() { return P.isProtected(); }
  function hasJam() {
    try {
      if (!window.FL_MYCARTEL) return false;
      const s = F.safeState();
      return s.owned.some((hid) => F.safeUpgradesOf(hid).includes("offgrid"));
    } catch (e) { return false; }
  }
  function ruleContacts() {
    const p = pr(), rl = P.ruleOf(p.rule);
    const base = { Minimum: 3, Medium: 2, Maximum: 1 }[p.security] || 2;
    return Math.max(0, base + (Number(rl && rl.contacts) || 0));
  }

  // ------------------------------------------------------------ hub
  function openHub() {
    const p = pr(), e = state.prison;
    if (!p || !e) return;
    const cell = P.cellmateOf(p.cellmate), guard = P.guardOf(p.guard), rl = P.ruleOf(p.rule), spot = P.spotOf(p.spot);
    const race = Math.round(p.respect || 0), power = Math.round(p.power || 0);
    const html =
      `<div class="row sm" style="display:block"><b>${esc(e.name)}</b><span>${esc(p.security)} security · Rank in the block ${esc(String(p.entryRank + 1))}</span><div style="margin-top:6px">Respect ${race} · Power ${power} · Cigarettes ${p.cigs || 0} · Favors ${p.favors || 0}${isProtected() ? " · Protected" : ""}</div><div>Cellmate: ${esc(cell.name)} · Guard: ${esc(guard.name)} · Warden rule: ${esc(rl.name)}</div><div>Hiding spot: ${esc(spot.name)} (${Math.round((spot.conceal || 0) * 100)}%) · Stash: ${esc(itemList(p.contraband))}${p.injury ? ` · Injury ${p.injury}` : ""}${p.illness ? ` · Illness ${p.illness}` : ""}${(p.tunnelStage || 0) > 0 ? ` · Tunnel stage ${Math.min((D.tunnelStages || []).length, p.tunnelStage || 0)}/${(D.tunnelStages || []).length}` : ""}</div></div>` +
      `<div class="sec">Inside</div>` +
      row('data-pa="cell"', "prison/yard.png", "Cellmate & Hiding Spots", `Stash ${esc(itemList(p.contraband))} · spot ${esc(spot.name)}`) +
      row('data-pa="economy"', "emoji/1f6ac.png", "Cigarettes & Favors", `${p.cigs || 0} cigarettes · ${p.favors || 0} favors`) +
      row('data-pa="contraband"', "emoji/1f4e6.png", "Contraband Routes", "Bring in phones, pills, blades and digging tools") +
      row('data-pa="routine"', "emoji/1f4d5.png", "Expanded Routine", "Extra useful activities once a year each") +
      row('data-pa="gang"', "emoji/1f465.png", "Gang Control", `Power ${power} · Phones ${p.gangControl.phones ? "held" : "open"} · Food ${p.gangControl.food ? "held" : "open"} · Drugs ${p.gangControl.drugs ? "held" : "open"}`) +
      row('data-pa="guards"', "prison/sentence.png", "Guards & Warden", `${esc(guard.name)} · ${esc(rl.name)}`) +
      row('data-pa="protect"', "emoji/1f91d.png", "Protection & Spared Rivals", `${isProtected() ? "Under protection" : "No protection"} · ${(CU().spared || []).length} spared`) +
      row('data-pa="contact"', "emoji/1f4de.png", "Contact the Outside", `${p.contactsUsed || 0}/${ruleContacts()} contacts used this year · ${esc(p.security)} limits`) +
      `<div class="sec">Getting out</div>` +
      row('data-pa="exits"', "emoji/1f6aa.png", "Ways Out (6)", `Parole, appeal, escape, staged tunnel, armed rescue, bought judge`) +
      row('data-pa="tunnel"', "emoji/1f573-fe0f.png", "Staged Tunnel", `Stage ${Math.min((D.tunnelStages || []).length, p.tunnelStage || 0)}/${(D.tunnelStages || []).length} · hide spot ${esc(spot.name)}`);
    show("PRISON LIFE", () => (typeof openPrison === "function" ? openPrison() : null), html);
    sList.querySelectorAll("[data-pa]").forEach((el) => {
      el.onclick = () => {
        if (typeof play === "function") play("choice");
        const v = el.dataset.pa;
        if (v === "cell") openCell();
        else if (v === "economy") openEconomy();
        else if (v === "contraband") openContraband();
        else if (v === "routine") openRoutine();
        else if (v === "gang") openGangControl();
        else if (v === "guards") openGuards();
        else if (v === "protect") openProtection();
        else if (v === "contact") openContact();
        else if (v === "exits") openExits();
        else if (v === "tunnel") openTunnel();
      };
    });
  }

  // ------------------------------------------------------------ cell
  function openCell() {
    const p = pr();
    if (!p) return;
    const cell = P.cellmateOf(p.cellmate);
    let html = `<div class="row sm" style="display:block"><b>Cellmate: ${esc(cell.name)}</b><span>${esc(cell.d || "")}</span></div>`;
    if (p.cellmate === "rat" && !p.ratSilenced) {
      html += row('data-act="silence"', "emoji/1f92b.png", "Buy the rat's silence", `Cost: 2 cigarettes · stops the whispers`);
    }
    html += `<div class="sec">Hiding spots</div>`;
    (D.hidingSpots || []).forEach((s) => {
      const unlocked = (p.spotUnlocked || []).includes(s.id);
      const current = p.spot === s.id;
      const cost = unlocked ? 0 : (Number(s.costCigs) || 0);
      html += row(`data-spot="${s.id}"`, "emoji/1f573-fe0f.png", `${current ? "✓ " : ""}${esc(s.name)}`, `${esc(s.d)} · conceal ${Math.round(s.conceal * 100)}%${unlocked ? "" : ` · unlock ${cost} cigarettes`}`, false);
    });
    html += `<div class="sec">Stash</div><div class="row sm" style="display:block"><b>${esc(itemList(p.contraband))}</b><span>Search risk this year depends on your spot, the guard and the warden's rules.</span></div>`;
    show("YOUR CELL", backToHub, html);
    const sil = sList.querySelector('[data-act="silence"]');
    if (sil) sil.onclick = () => {
      if ((p.cigs || 0) < 2) return noticeBack("Not enough cigarettes", "You need 2 cigarettes.");
      p.cigs -= 2; p.ratSilenced = true; F.prison.plog("Paid the cellmate to stop talking.");
      noticeBack("Quiet cell", "The rat took the cigarettes and has nothing more to say.", openCell);
    };
    sList.querySelectorAll("[data-spot]").forEach((el) => el.onclick = () => {
      const s = P.spotOf(el.dataset.spot);
      if (!s) return;
      if (!(p.spotUnlocked || []).includes(s.id)) {
        const cost = Number(s.costCigs) || 0;
        if ((p.cigs || 0) < cost) return noticeBack("Not enough cigarettes", `Unlocking ${s.name.toLowerCase()} costs ${cost} cigarettes.`);
        p.cigs -= cost; p.spotUnlocked.push(s.id);
      }
      p.spot = s.id;
      noticeBack("Hiding spot", `You moved your stash to the ${s.name.toLowerCase()}. Concealment: ${Math.round(s.conceal * 100)}%.`, openCell);
    });
  }

  // ------------------------------------------------------------ economy
  function openEconomy() {
    const p = pr();
    if (!p) return;
    const html =
      `<div class="row sm" style="display:block"><b>Cigarettes: ${p.cigs || 0} · Favors: ${p.favors || 0}</b><span>Cigarettes are the money of the block. Favors are what people owe you.</span></div>` +
      row('data-eco="hustle"', "emoji/1f6ac.png", "Work a cell block hustle", `Once a year · +2 cigarettes, +1 favor · small risk`) +
      row('data-eco="sell"', "emoji/1f48a.png", "Sell pills from your stash", `Once a year · uses 1 dose · +4 cigarettes, +2 favors`) +
      row('data-eco="call"', "emoji/1f91d.png", "Call in a favor from the block", `Once a year · costs 2 favors · +4 Respect, +3 Power`) +
      row('data-eco="buyprot"', "emoji/1f6e1-fe0f.png", "Buy protection for the year", `Once a year · costs 3 cigarettes · less search and violence`);
    show("PRISON ECONOMY", backToHub, html);
    sList.querySelectorAll("[data-eco]").forEach((el) => el.onclick = () => {
      const k = el.dataset.eco;
      if (k === "hustle") {
        if (!P.useP("hustle", 1)) return noticeBack("Already done", "You already worked the block this year.");
        const lines = P.applyPrisonFx({ cigs: 2, favors: 1 });
        if (chance(0.14)) lines.push(...P.applyPrisonFx({ evidence: 2 }));
        F.prison.plog("Worked a cell block hustle.");
        return noticeBack("Hustle", esc(lines.join("<br>")), openEconomy);
      }
      if (k === "sell") {
        if (!P.useP("sell", 1)) return noticeBack("Already done", "You already sold this year.");
        if ((p.contraband.drugs || 0) < 1) return noticeBack("No pills", "You have no pills to sell.");
        p.contraband.drugs--; const lines = P.applyPrisonFx({ cigs: 4, favors: 2 });
        if (chance(0.16)) { lines.push("The trade was seen."); lines.push(...P.shakedown(p, 0.8)); }
        return noticeBack("Sold", esc(lines.join("<br>")), openEconomy);
      }
      if (k === "call") {
        if (!P.useP("callfav", 1)) return noticeBack("Already done", "You already called in a favor this year.");
        if ((p.favors || 0) < 2) return noticeBack("No favors", "You need 2 favors.");
        p.favors -= 2; const lines = P.applyPrisonFx({ respect: 4, power: 3 });
        return noticeBack("Favor called", esc(lines.join("<br>")), openEconomy);
      }
      if (k === "buyprot") {
        if (!P.useP("buyprot", 1)) return noticeBack("Already done", "You already bought protection this year.");
        if ((p.cigs || 0) < 3) return noticeBack("Not enough cigarettes", "You need 3 cigarettes.");
        p.cigs -= 3; p.protYear = state.age; const lines = P.applyPrisonFx({ respect: 2 });
        return noticeBack("Protection", `The block knows you paid. ${esc(lines.join(" "))}`, openEconomy);
      }
    });
  }

  // ------------------------------------------------------------ contraband
  function openContraband() {
    const p = pr();
    if (!p) return;
    const spot = P.spotOf(p.spot);
    let html = `<div class="row sm" style="display:block"><b>Stash: ${esc(itemList(p.contraband))}</b><span>Hiding spot: ${esc(spot.name)} (${Math.round(spot.conceal * 100)}% concealment)${isProtected() ? " · protected" : ""}. Risk is reduced by good hiding spots, bribed guards and a bought warden rule.</span></div>`;
    (D.contrabandRoutes || []).forEach((rt) => {
      const risk = clamp(rt.risk * P.contrabandRiskMult() - (isProtected() ? 0.04 : 0), 0.02, 0.85);
      const items = String(rt.items || "").split(",").map((x) => { const [k, n] = x.split(":"); return `${n} ${((D.contrabandItems || {})[k] || {}).name || k}`; }).join(", ");
      html += row(`data-route="${rt.id}"`, "emoji/1f4e6.png", esc(rt.name), `${esc(rt.d)} · ${usd(rt.cost)} · risk ${Math.round(risk * 100)}% · ${items}`);
    });
    show("CONTRABAND ROUTES", backToHub, html);
    sList.querySelectorAll("[data-route]").forEach((el) => el.onclick = () => {
      const rt = P.routeOf(el.dataset.route);
      if (!rt) return;
      if ((Number(state.money) || 0) < rt.cost) return noticeBack("Not enough money", `This route costs ${usd(rt.cost)}.`);
      state.money -= rt.cost;
      const risk = clamp(rt.risk * P.contrabandRiskMult() - (isProtected() ? 0.04 : 0), 0.02, 0.85);
      F.prison.plog(`Tried a contraband route: ${rt.name}.`);
      if (chance(risk)) {
        const lines = P.shakedown(p, 1.4);
        if (chance(0.25)) lines.push(...P.applyPrisonFx({ injury: 1 }));
        F.prison.plog(`Contraband route ${rt.name} was caught.`);
        return noticeBack("Route caught", `The ${rt.name.toLowerCase()} was intercepted.<br><br>${esc(lines.join("<br>"))}`, openContraband);
      }
      P.addItems(p, rt.items);
      P.applyPrisonFx({ respect: 1 });
      F.prison.plog(`Contraband arrived through ${rt.name}.`);
      if (window.renderStats) { try { renderStats(); } catch (e) {} }
      noticeBack("Delivery landed", `The ${rt.name.toLowerCase()} came through. Your stash now holds ${esc(itemList(p.contraband))}.`, openContraband);
    });
  }

  // ------------------------------------------------------------ routine
  function openRoutine() {
    const p = pr();
    if (!p) return;
    const html = (D.routine || []).map((a) => {
      const left = P.leftP(a.id, 1);
      return row(`data-rt="${a.id}"`, a.icon || "emoji/1f4d5.png", esc(a.name), `${esc(a.d)} · ${left ? "1 left this year" : "done this year"}`, !left);
    }).join("");
    show("EXPANDED ROUTINE", backToHub, html);
    sList.querySelectorAll("[data-rt]").forEach((el) => el.onclick = () => {
      const a = (D.routine || []).find((x) => x.id === el.dataset.rt);
      if (!a || !P.useP(a.id, 1)) return;
      const fx = a.fx || {};
      const lines = [];
      if (fx.health) { state.stats.Health = F.clamp((state.stats.Health || 0) + fx.health); lines.push(`Health ${fx.health > 0 ? "+" : ""}${fx.health}`); }
      if (fx.happy) { state.stats.Happiness = F.clamp((state.stats.Happiness || 0) + fx.happy); lines.push(`Happiness ${fx.happy > 0 ? "+" : ""}${fx.happy}`); }
      if (fx.smarts) { state.stats.Smarts = F.clamp((state.stats.Smarts || 0) + fx.smarts); lines.push(`Smarts ${fx.smarts > 0 ? "+" : ""}${fx.smarts}`); }
      if (fx.respect) lines.push(...P.applyPrisonFx({ respect: fx.respect }));
      if (fx.power) lines.push(...P.applyPrisonFx({ power: fx.power }));
      if (fx.rivalry) F.applyFx({ rivalry: fx.rivalry }, {});
      if (fx.cigs) lines.push(...P.applyPrisonFx({ cigs: fx.cigs }));
      if (fx.favors) lines.push(...P.applyPrisonFx({ favors: fx.favors }));
      if (fx.injury) lines.push(...P.applyPrisonFx({ injury: fx.injury }));
      if (fx.illness) lines.push(...P.applyPrisonFx({ illness: fx.illness }));
      if (fx.evidence) lines.push(...P.applyPrisonFx({ evidence: fx.evidence }));
      if (fx.appeal) { p.appealPoints = (p.appealPoints || 0) + fx.appeal; lines.push("Appeal file improved"); }
      if (fx.years && state.prison && chance(fx.years)) { state.prison.years = Math.max((state.prison.served || 0) + 1, state.prison.years - 1); lines.push("Sentence reduced by 1 year"); }
      P.plog(`${a.name}: ${lines.join(", ") || "done"}.`);
      if (typeof say === "function") say(`I spent time on ${a.name.toLowerCase()}.`);
      if (window.renderStats) { try { renderStats(); } catch (e) {} }
      noticeBack(a.name, esc(lines.join("<br>") || "Done."), openRoutine);
    });
  }

  // ------------------------------------------------------------ gang control
  function openGangControl() {
    const p = pr();
    if (!p) return;
    const gc = p.gangControl || (p.gangControl = { phones: false, food: false, drugs: false });
    const power = Math.round(p.power || 0);
    const html =
      `<div class="row sm" style="display:block"><b>Block power: ${power}</b><span>Control the phone line, the food cart and the drug trade. Each one pays every year and makes you harder to ignore.</span></div>` +
      row('data-gc="phones"', "emoji/1f4f1.png", `${gc.phones ? "✓ " : ""}Phone line`, gc.phones ? "Held · +1 cigarette a year · no phone tax" : "Needs power 15 · costs 1 favor · take the phone room") +
      row('data-gc="food"', "emoji/1f35b.png", `${gc.food ? "✓ " : ""}Food cart`, gc.food ? "Held · +1 favor, +1 cigarette a year" : "Needs power 10 · costs 1 favor · control the kitchen") +
      row('data-gc="drugs"', "emoji/1f48a.png", `${gc.drugs ? "✓ " : ""}Drug trade`, gc.drugs ? "Held · +2 cigarettes and outside money a year, with risk" : "Needs power 20 · costs 2 favors · take the trade") +
      row('data-gc="shake"', "emoji/1f4b0.png", "Shake down the block", "Once a year · needs power 20 · +2 cigarettes, +1 favor, +2 respect") +
      row('data-gc="tax"', "emoji/1f6ac.png", "Pay the phone tax", "Set aside 1 cigarette so the ruling crew lets you use the phone this year");
    show("GANG CONTROL", backToHub, html);
    sList.querySelectorAll("[data-gc]").forEach((el) => el.onclick = () => {
      const k = el.dataset.gc;
      if (k === "tax") {
        if ((p.cigs || 0) < 1) return noticeBack("No cigarettes", "You need 1 cigarette to pay the tax.");
        p.cigs--; p.phoneTaxYear = state.age;
        return noticeBack("Tax paid", "The phone is open to you for the rest of this year.", openGangControl);
      }
      if (k === "shake") {
        if (!P.useP("shake", 1)) return noticeBack("Already done", "You already shook down the block this year.");
        if ((p.power || 0) < 20) return noticeBack("Too weak", "You need block power 20.");
        const lines = P.applyPrisonFx({ cigs: 2, favors: 1, respect: 2 });
        if (chance(0.15)) { lines.push("Somebody complained to a guard."); lines.push(...P.applyPrisonFx({ evidence: 2 })); }
        return noticeBack("Shakedown", esc(lines.join("<br>")), openGangControl);
      }
      const need = { phones: 15, food: 10, drugs: 20 }[k];
      const costF = { phones: 1, food: 1, drugs: 2 }[k];
      if (gc[k]) return noticeBack("Already held", `You already control the ${k}.`);
      if ((p.power || 0) < need) return noticeBack("Not enough power", `You need block power ${need}. You have ${power}.`);
      if ((p.favors || 0) < costF) return noticeBack("Not enough favors", `You need ${costF} favors.`);
      p.favors -= costF;
      const ch = clamp(0.35 + power / 150 + (p.respect || 0) / 200 + (isProtected() ? 0.1 : 0), 0.1, 0.9);
      F.prison.plog(`Tried to take control of the ${k} (chance ${Math.round(ch * 100)}%).`);
      if (chance(ch)) {
        gc[k] = true;
        const lines = P.applyPrisonFx({ respect: 4, power: 5, cigs: 2 });
        return noticeBack("Control taken", `You took the ${k}.<br><br>${esc(lines.join("<br>"))}`, openGangControl);
      }
      const lines = P.applyPrisonFx({ injury: 1, respect: -2, evidence: 2 });
      return noticeBack("Pushed back", `The crew holding the ${k} pushed back.<br><br>${esc(lines.join("<br>"))}`, openGangControl);
    });
  }

  // ------------------------------------------------------------ guards & warden
  function openGuards() {
    const p = pr();
    if (!p) return;
    const g = P.guardOf(p.guard), rl = P.ruleOf(p.rule);
    const html =
      `<div class="row sm" style="display:block"><b>${esc(g.name)}</b><span>${esc(g.d || "")} · search x${g.search} · bribe chance ${Math.round((g.bribe || 0) * 100)}% · cost ${g.bribeCost} cigarettes</span></div>` +
      `<div class="row sm" style="display:block"><b>Warden rule: ${esc(rl.name)}</b><span>${esc(rl.d || "")} · search x${rl.search} · contacts ${rl.contacts >= 0 ? "+" : ""}${rl.contacts || 0}</span></div>` +
      row('data-gd="bribe"', "emoji/1f4b5.png", "Bribe the guard", `Cost: ${g.bribeCost} cigarettes · once a year · lowers search and violence`) +
      row('data-gd="report"', "emoji/1f4e2.png", "Report the guard to the warden", "Once a year · costs 1 favor · may get him replaced") +
      row('data-gd="low"', "emoji/1f9d8.png", "Keep your head down", "Once a year · +2 Health · lowers search risk this year") +
      row('data-gd="petition"', "emoji/1f4c4.png", "Petition the warden for better rules", "Once a year · costs 1 favor · may change the warden rule");
    show("GUARDS & WARDEN", backToHub, html);
    sList.querySelectorAll("[data-gd]").forEach((el) => el.onclick = () => {
      const k = el.dataset.gd;
      if (k === "bribe") {
        if (!P.useP("bribe", 1)) return noticeBack("Already done", "You already tried to bribe a guard this year.");
        if ((p.cigs || 0) < g.bribeCost) return noticeBack("Not enough cigarettes", `The guard wants ${g.bribeCost} cigarettes.`);
        p.cigs -= g.bribeCost;
        if (chance(clamp((g.bribe || 0) + (p.respect || 0) / 500, 0.02, 0.95))) {
          p.bribeYear = state.age;
          P.plog(`Bribed ${g.name.toLowerCase()}.`);
          return noticeBack("Guard paid", "The guard will look the other way for the rest of this year.", openGuards);
        }
        const lines = P.applyPrisonFx({ evidence: 2, injury: 1, respect: -1 });
        if (g.id !== "grudge") p.guard = "grudge";
        return noticeBack("Bribe refused", `The guard took the cigarettes and reported you.<br><br>${esc(lines.join("<br>"))}`, openGuards);
      }
      if (k === "report") {
        if (!P.useP("report", 1)) return noticeBack("Already done", "You already reported a guard this year.");
        if ((p.favors || 0) < 1) return noticeBack("No favors", "You need 1 favor.");
        p.favors--;
        if (chance(0.5)) {
          const old = g.name;
          p.guard = pick((D.guards || []).filter((x) => x.id !== "grudge" && x.id !== g.id).map((x) => x.id).concat(["decent"]));
          P.plog(`Reported ${old}; a new guard was assigned.`);
          return noticeBack("Guard replaced", `The warden moved you off ${old}'s block. The new guard is ${P.guardOf(p.guard).name}.`, openGuards);
        }
        const lines = P.applyPrisonFx({ evidence: 2, injury: 1 });
        return noticeBack("Complaint ignored", `The warden sided with the guard.<br><br>${esc(lines.join("<br>"))}`, openGuards);
      }
      if (k === "low") {
        if (!P.useP("low", 1)) return noticeBack("Already done", "You already kept your head down this year.");
        p.layLowYear = state.age;
        const lines = P.applyPrisonFx({ health: 2 });
        return noticeBack("Head down", `You stayed out of sight${lines.length ? `<br><br>${esc(lines.join("<br>"))}` : ""}.`, openGuards);
      }
      if (k === "petition") {
        if (!P.useP("petition", 1)) return noticeBack("Already done", "You already petitioned the warden this year.");
        if ((p.favors || 0) < 1) return noticeBack("No favors", "You need 1 favor.");
        p.favors--;
        if (chance(0.55)) {
          p.rule = pick(["work", "goodtime", "parole"]);
          P.plog(`Petitioned the warden; rule is now ${P.ruleOf(p.rule).name}.`);
          return noticeBack("Warden agrees", `The new rule is ${P.ruleOf(p.rule).name}.`, openGuards);
        }
        p.rule = pick(["lockdown", "shakedown", "contraband"]);
        return noticeBack("Warden refuses", `The warden made things harder instead. The new rule is ${P.ruleOf(p.rule).name}.`, openGuards);
      }
    });
  }

  // ------------------------------------------------------------ protection
  function openProtection() {
    const p = pr();
    if (!p) return;
    const c = CU();
    const rank = Math.max(F.info("gang").rank || 0, F.info("cartel").rank || 0, F.info("mafia").rank || 0);
    let html = `<div class="row sm" style="display:block"><b>${isProtected() ? "You are under protection" : "No protection this year"}</b><span>Boss protection is permanent once called in. Bought protection and a bodyguard last until next year.</span></div>`;
    html += row('data-pt="boss"', "emoji/1f451.png", `${p.bossProtection ? "✓ " : ""}Call in boss protection`, p.bossProtection ? "Active" : `Needs rank ${4} or Respect 70 · costs 2 favors`, p.bossProtection);
    html += row('data-pt="body"', "emoji/1f9d1-200d-1f4bc.png", "Hire a bodyguard on the block", "Once a year · costs 3 cigarettes · less injury and search");
    html += `<div class="sec">Spared rivals</div>`;
    if (!(c.spared || []).length) html += `<div class="row sm" style="display:block"><b>Nobody spared</b><span>People you let walk during a job can repay it inside.</span></div>`;
    (c.spared || []).forEach((name, idx) => {
      html += row(`data-pt="spare:${idx}"`, "emoji/1f91d.png", `Call in a favor from ${esc(name)}`, "Once a year · may send cigarettes, favors, protection or help with a rescue");
    });
    show("PROTECTION", backToHub, html);
    sList.querySelectorAll("[data-pt]").forEach((el) => el.onclick = () => {
      const k = el.dataset.pt;
      if (k === "boss") {
        if (p.bossProtection) return;
        if ((p.favors || 0) < 2) return noticeBack("No favors", "Calling in the boss costs 2 favors.");
        if (rank < 4 && (p.respect || 0) < 70) return noticeBack("Not enough weight", "You need rank 5 in a path or 70 Respect.");
        p.favors -= 2; p.bossProtection = true;
        const lines = P.applyPrisonFx({ respect: 5 });
        P.plog("Called in boss protection.");
        return noticeBack("Boss protection", `Word came down from outside. Nobody touches you now.<br><br>${esc(lines.join("<br>"))}`, openProtection);
      }
      if (k === "body") {
        if (!P.useP("body", 1)) return noticeBack("Already done", "You already have a bodyguard this year.");
        if ((p.cigs || 0) < 3) return noticeBack("Not enough cigarettes", "A bodyguard costs 3 cigarettes.");
        p.cigs -= 3; p.bodyYear = state.age;
        return noticeBack("Bodyguard", "A big quiet man walks the yard with you now.", openProtection);
      }
      if (k.startsWith("spare:")) {
        const idx = Number(k.slice(6));
        const name = (c.spared || [])[idx];
        if (!name) return;
        if (!P.useP("spare:" + idx, 1)) return noticeBack("Already called", "That favor was already called this year.");
        if (chance(0.65)) {
          const roll = rint(0, 3);
          if (roll === 0) { p.protYear = state.age; return noticeBack("Favor returned", `${name} sent word that you are protected this year.`, openProtection); }
          if (roll === 1) { const lines = P.applyPrisonFx({ cigs: 3, favors: 1 }); return noticeBack("Favor returned", `${name} sent cigarettes and a favor.<br><br>${esc(lines.join("<br>"))}`, openProtection); }
          if (roll === 2) { const lines = P.applyPrisonFx({ respect: 3, power: 3 }); return noticeBack("Favor returned", `${name} put the word out on the yard.<br><br>${esc(lines.join("<br>"))}`, openProtection); }
          p.rescueBonus = clamp((p.rescueBonus || 0) + 0.05, 0, 0.4);
          return noticeBack("Favor returned", `${name} knows people outside who will help if you try to get out.`, openProtection);
        }
        return noticeBack("Nothing came back", `${name} did not answer.`, openProtection);
      }
    });
  }

  // ------------------------------------------------------------ contact
  function openContact() {
    const p = pr();
    if (!p) return;
    const rl = P.ruleOf(p.rule);
    const max = ruleContacts();
    const used = p.contactsUsed || 0;
    const c = CU();
    const html =
      `<div class="row sm" style="display:block"><b>${used}/${max} contacts used this year</b><span>${esc(p.security)} security allows ${max} contact${max === 1 ? "" : "s"} a year with current warden rules${rl.phoneban ? " and phones are banned" : ""}. A hidden phone or control of the phone line changes how you call.</span></div>` +
      row('data-cn="family"', "emoji/1f46a.png", "Call or visit family", used >= max ? "No contacts left this year" : "Uses 1 contact · +Happiness", used >= max) +
      row('data-cn="letter"', "emoji/2709-fe0f.png", "Send a letter", used >= max ? "No contacts left this year" : "Uses 1 contact · slow but always possible", used >= max) +
      row('data-cn="crew"', "emoji/1f4f1.png", "Run the organization from inside", used >= max ? "No contacts left this year" : `Uses 1 contact · needs phone access · income and wiretap risk`, used >= max);
    show("CONTACT OUTSIDE", backToHub, html);
    const canPhone = () => {
      if (rl.phoneban && (p.contraband.phone || 0) < 1) return { ok: false, why: "Phones are banned. You need a hidden phone." };
      if (p.gangControl.phones || (p.contraband.phone || 0) > 0) return { ok: true };
      if (p.phoneTaxYear === state.age) return { ok: true };
      if ((p.cigs || 0) >= 1) { p.cigs--; p.phoneTaxYear = state.age; return { ok: true, taxed: true }; }
      return { ok: false, why: "The crew holding the phones wants 1 cigarette in tax." };
    };
    sList.querySelectorAll("[data-cn]").forEach((el) => el.onclick = () => {
      if (used >= max) return noticeBack("No contacts left", "You used all your contacts for this year.");
      const k = el.dataset.cn;
      if (k === "family") {
        p.contactsUsed = used + 1;
        const lines = P.applyPrisonFx({ happy: 4 });
        return noticeBack("Family call", `You heard a familiar voice for a few minutes.<br><br>${esc(lines.join("<br>"))}`, openContact);
      }
      if (k === "letter") {
        p.contactsUsed = used + 1;
        const lines = P.applyPrisonFx({ happy: 2 });
        if (rl.id === "phoneban" && chance(0.2)) lines.push(...P.applyPrisonFx({ evidence: 2 }));
        return noticeBack("Letter sent", `The letter went out with the morning mail.<br><br>${esc(lines.join("<br>"))}`, openContact);
      }
      if (k === "crew") {
        const ph = canPhone();
        if (!ph.ok) return noticeBack("No phone", ph.why);
        p.contactsUsed = used + 1;
        const st = CU().stats;
        const tap = clamp(0.08 + (st.evidence || 0) / 220 + (rl.wiretap ? 0.1 : 0) - (hasJam() ? 0.16 : 0), 0.02, 0.55);
        F.prison.plog("Called the organization from inside.");
        if (chance(tap)) {
          const lines = P.applyPrisonFx({ evidence: 6, attention: 5 });
          return noticeBack("The line was tapped", `The call was recorded and handed to a detective.<br><br>${esc(lines.join("<br>"))}`, openContact);
        }
        let mult = 0;
        for (const path of ["gang", "cartel", "mafia"]) { const i = F.info(path); if (i.joined) mult = Math.max(mult, (i.rank || 0) + 1); }
        const gain = 500 + mult * 700 + (p.power || 0) * 8;
        state.money = (Number(state.money) || 0) + gain;
        const lines = P.applyPrisonFx({ attention: 2 });
        if (typeof say === "function") say("I called the crew and the money kept moving without me.");
        if (window.renderStats) { try { renderStats(); } catch (e) {} }
        return noticeBack("Crew is working", `Orders went out and the business sent ${usd(gain)}.<br><br>${esc(lines.join("<br>"))}`, openContact);
      }
    });
  }

  // ------------------------------------------------------------ tunnel + exits
  function openTunnel() {
    const p = pr();
    if (!p) return;
    const stages = D.tunnelStages || [];
    const idx = Math.min(stages.length, p.tunnelStage || 0);
    const st = idx < stages.length ? stages[idx] : null;
    const spotIdx = (D.hidingSpots || []).findIndex((s) => s.id === p.spot);
    const needLines = [];
    let ready = true;
    if (st) {
      const need = st.need || {};
      if (need.tools) { const ok = (p.contraband.tools || 0) >= need.tools; if (!ok) ready = false; needLines.push(`${need.tools} digging tool${need.tools > 1 ? "s" : ""} (${p.contraband.tools || 0}/${need.tools})`); }
      if (need.spot) { const ok = spotIdx >= need.spot; if (!ok) ready = false; needLines.push(`a hiding spot of ${(D.hidingSpots[need.spot] || {}).name || "better concealment"} or better`); }
      if (need.cigs) { const ok = (p.cigs || 0) >= need.cigs; if (!ok) ready = false; needLines.push(`${need.cigs} cigarettes to pay for quiet (${p.cigs || 0}/${need.cigs})`); }
      if (need.phones) { const ok = (p.contraband.phone || 0) >= need.phones; if (!ok) ready = false; needLines.push(`${need.phones} hidden phone for light and air`); }
      const risk = clamp((st.risk || 0.1) * (P.guardOf(p.guard).search || 1) * (P.ruleOf(p.rule).tunnel || 1) * (1 - P.conceal(p) * 0.4) * (isProtected() ? 0.5 : 1) * (p.cellmate === "veteran" ? 0.85 : 1), 0.01, 0.8);
      const html =
        `<div class="row sm" style="display:block"><b>Tunnel stage ${idx}/${stages.length}: ${esc(st.name)}</b><span>${esc(st.d)}</span><span>Requirements: ${ready ? "met" : esc(needLines.join(" · "))}. Risk this year: ${Math.round(risk * 100)}%. Extra tunnel work: +${Math.round((p.tunnelBonus || 0) * 100)}%.</span></div>` +
        row('data-tn="work"', "emoji/26cf-fe0f.png", "Work on the tunnel", "Once a year · uses no extra contact") +
        row('data-tn="cell"', "emoji/1f573-fe0f.png", "Hiding spots & tools", "Better spots and tools make the work safer");
      show("STAGED TUNNEL", backToHub, html);
      sList.querySelectorAll("[data-tn]").forEach((el) => el.onclick = () => {
        if (el.dataset.tn === "cell") return openCell();
        if (!P.useP("tunnel", 1)) return noticeBack("Already worked", "You already worked on the tunnel this year.");
        if (!ready) return noticeBack("Not ready", `You still need: ${needLines.join(", ")}.`);
        if ((st.need || {}).cigs) p.cigs = Math.max(0, (p.cigs || 0) - st.need.cigs);
        F.prison.plog(`Worked on tunnel stage ${idx}: ${st.name}.`);
        if (chance(risk)) {
          const lines = P.applyPrisonFx({ evidence: 4, respect: -1, injury: 1 });
          if ((p.contraband.tools || 0) > 0) p.contraband.tools--;
          return noticeBack("Tunnel work found", `A guard noticed the fresh dirt.<br><br>${esc(lines.join("<br>"))}`, openTunnel);
        }
        p.tunnelStage = idx + 1;
        P.applyPrisonFx({ respect: 1 });
        if (p.tunnelStage >= stages.length) {
          P.plog("Tunnel finished.");
          return noticeBack("Tunnel ready", "The tunnel is finished. The next move is to go through it, from Ways Out.", openTunnel);
        }
        noticeBack("Tunnel progress", `Stage ${idx + 1} finished. Next: ${stages[p.tunnelStage].name}.`, openTunnel);
      });
    } else {
      const html =
        `<div class="row sm" style="display:block"><b>The tunnel is finished</b><span>It waits under the cell for the right night.</span></div>` +
        row('data-tn="go"', "emoji/1f3c3.png", "Go through the tunnel", "Attempt escape through the finished tunnel");
      show("STAGED TUNNEL", backToHub, html);
      const go = sList.querySelector('[data-tn="go"]');
      if (go) go.onclick = () => { P.attemptTunnelEscape(); };
    }
  }
  function openExits() {
    const p = pr();
    if (!p) return;
    const stagesLen = (D.tunnelStages || []).length;
    const tunnelReady = (p.tunnelStage || 0) >= stagesLen;
    const c = CU();
    const html =
      `<div class="row sm" style="display:block"><b>Six ways out</b><span>Every exit has a price and a risk. A bought judge, an armed rescue and a staged tunnel sit beside the three paths the prison already offered.</span></div>` +
      row('data-ex="parole"', "emoji/1f4cb.png", "1. Parole hearing", "Ask the board for a hearing and argue that you have changed.") +
      row('data-ex="appeal"', "emoji/1f3db-fe0f.png", "2. Appeal the sentence", "Take the case to a higher court with a lawyer and a file.") +
      row('data-ex="escape"', "emoji/1f3c3.png", "3. Escape attempt", "Break out during a work detail or yard day.") +
      row('data-ex="tunnel"', "emoji/1f573-fe0f.png", "4. Staged tunnel", tunnelReady ? "Ready · go through the tunnel now" : `Stage ${Math.min(stagesLen, p.tunnelStage || 0)}/${stagesLen} · work on it first`, false) +
      row('data-ex="rescue"', "emoji/1f693.png", "5. Armed rescue", `Costs ${usd(5000 + (state.prison.years || 1) * 800)} · chance rises with crew, contacts, reputation and spared rivals`) +
      row('data-ex="judge"', "emoji/1f4b5.png", "6. Bought judge", `Costs ${usd(12000 + (state.prison.years || 1) * 2500)} · chance rises with favors and contacts, falls with Evidence`);
    show("WAYS OUT", backToHub, html);
    sList.querySelectorAll("[data-ex]").forEach((el) => el.onclick = () => {
      const k = el.dataset.ex;
      if (k === "parole") return typeof requestParole === "function" ? requestParole() : noticeBack("Parole", "Use the Parole Hearing row in the prison menu.");
      if (k === "appeal") return typeof prisonAction === "function" ? prisonAction("appeal") : noticeBack("Appeal", "Use the Appeal row in the prison menu.");
      if (k === "escape") return typeof prisonAction === "function" ? prisonAction("escape") : noticeBack("Escape", "Use the Escape row in the prison menu.");
      if (k === "tunnel") return tunnelReady ? P.attemptTunnelEscape() : openTunnel();
      if (k === "rescue") { const res = P.attemptRescue(); if (!res.ok && res.msg) noticeBack("Rescue", esc(res.msg), openExits); return; }
      if (k === "judge") { const res = P.attemptJudge(); if (!res.ok && res.msg) noticeBack("Bought judge", esc(res.msg), openExits); return; }
    });
  }

  Object.assign(P, { openHub, openCell, openEconomy, openContraband, openRoutine, openGangControl, openGuards, openProtection, openContact, openTunnel, openExits });
})();
