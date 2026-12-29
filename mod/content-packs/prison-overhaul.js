/* [mod] Prison Overhaul for NaBlooLife (prison-overhaul.js).
 * Adds prison reputation (respected / feared / despised / ignored), inmate
 * interactions with memory, random prison events with choices, protective
 * custody, and prison weapons with durability, hiding and shakedowns.
 * Uses the sprite sheet unsorted/prison/prison-weapons.webp (12 weapons).
 * Debug: window.FL_PRISON_OVERHAUL.open(), .state()
 */
(() => {
  "use strict";
  if (window.FL_PRISON_OVERHAUL) return;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const money = (n) => { try { return usd(n); } catch { return "$" + Math.round(n); } };
  const WEAPONS = [
    ["Toothbrush Shank", 12, 6], ["Razor Comb", 10, 5], ["Sharpened Spoon", 8, 4], ["Steel Shank", 22, 8],
    ["Zip Gun", 30, 2], ["Broken Bottle", 18, 4], ["Padlock Sock", 16, 7], ["Sharpened Comb", 9, 5],
    ["Brass Knuckles", 20, 9], ["Scissors", 14, 5], ["Ruler Blade", 7, 4], ["Wooden Shank", 11, 4],
  ];
  const NAMES = ["Marcus Cole", "Dante Price", "Ivan Volkov", "Ray Santos", "Omar Hayes", "Leon Brooks", "Tito Cruz", "Malik Reed", "Vince Russo", "Dean Foster"];
  const GFX = (i) => `<span class="flpw" style="display:inline-block;width:44px;height:44px;background:url('prison/prison-weapons.webp') -${(i % 4) * 44}px -${Math.floor(i / 4) * 44}px/176px 132px no-repeat;vertical-align:middle;border-radius:6px;background-color:#2b2b2b"></span>`;
  const S = () => {
    if (typeof state === "undefined") return null;
    const p = state.prison;
    if (!p) return null;
    const o = (p.overhaul ||= { rep: { respected: 0, feared: 0, despised: 0, ignored: 15 }, inmates: {}, weapons: [], protective: false, events: 0 });
    o.rep ||= { respected: 0, feared: 0, despised: 0, ignored: 15 };
    o.inmates ||= {};
    o.weapons ||= [];
    return o;
  };
  const repLabel = (o) => {
    const r = o.rep, best = Math.max(r.respected, r.feared, r.despised, r.ignored);
    return best === r.respected ? "Respected" : best === r.feared ? "Feared" : best === r.despised ? "Despised" : "Ignored";
  };
  const addRep = (o, k, v) => { o.rep[k] = Math.max(-100, Math.min(100, (o.rep[k] || 0) + v)); };
  const inmates = (o) => {
    const p = state.prison;
    const list = (p.inmates && p.inmates.length ? p.inmates : NAMES.slice(0, 6)).map((n, i) => {
      const name = String(n && (n.name || n.first ? `${n.first || ""} ${n.last || ""}`.trim() || n.name : n) || NAMES[i % NAMES.length]);
      return (o.inmates[name] ||= { name, rel: ri(-10, 25), respect: ri(5, 35), mem: [], triedProtect: false });
    });
    return list.filter((x, i, a) => a.findIndex((y) => y.name === x.name) === i);
  };
  const ensureInmates = (p, o) => {
    if (!p.inmates || !p.inmates.length) { try { p.inmates = inmates(o); } catch {} }
  };
  function open() {
    if (typeof sList === "undefined" || !sList) return;
    const p = state && state.prison;
    if (!p) return;
    const o = S();
    ensureInmates(p, o);
    if (typeof sTitle !== "undefined") sTitle.textContent = "PRISON REPUTATION";
    if (typeof sSub !== "undefined") sSub.style.display = "none";
    if (typeof sBack !== "undefined") {
      sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹";
      sBack.onclick = () => { try { openPrison(); } catch {} };
    }
    const list = inmates(o);
    sList.innerHTML =
      `<div class="sec">${repLabel(o)} · Respect ${o.rep.respected} · Fear ${o.rep.feared} · Despised ${o.rep.despised} · Ignored ${o.rep.ignored}</div>` +
      (o.protective ? `<div class="row" data-a="pc_exit"><img src="prison/guard.png"><div class="t"><b>Leave Protective Custody</b><span>Return to the general population</span></div></div>` : `<div class="row" data-a="pc"><img src="prison/guard.png"><div class="t"><b>Ask for Protective Custody</b><span>Safer, but other inmates lose respect for you</span></div></div>`) +
      `<div class="sec">Inmates</div>` +
      list.map((x, i) => `<div class="row" data-i="${i}"><img src="prison/yard.png"><div class="t"><b>${esc(x.name)}</b><span>Rel ${x.rel} · Respect ${x.respect}${x.mem.length ? " · Remembers: " + esc(x.mem[x.mem.length - 1]) : ""}</span></div></div>`).join("") +
      `<div class="sec">Weapons (${o.weapons.length}/3 carried)</div>` +
      (o.weapons.length ? o.weapons.map((w, i) => `<div class="row" data-w="${i}">${GFX(w.idx)}<div class="t"><b>${esc(w.name)}</b><span>Damage ${w.dmg} · Durability ${w.dur}/${w.max}${w.hidden ? " · Hidden" : " · Visible"}</span></div></div>`).join("") : `<div class="row dis"><div class="t"><b>No weapon</b><span>Craft or trade for one</span></div></div>`) +
      `<div class="row" data-a="craft"><div class="t"><b>Craft a Weapon</b><span>Use prison scrap (costs ${money(40)})</span></div></div>` +
      `<div class="row" data-a="trade"><div class="t"><b>Trade for a Weapon</b><span>Buy from another inmate (costs ${money(ri(120, 400))})</span></div></div>`;
    sList.querySelectorAll("[data-i]").forEach((el) => (el.onclick = () => inmateCard(list[+el.dataset.i])));
    sList.querySelectorAll("[data-w]").forEach((el) => (el.onclick = () => weaponCard(+el.dataset.w)));
    sList.querySelectorAll("[data-a]").forEach((el) => (el.onclick = () => action(el.dataset.a)));
    sList.scrollTop = 0;
  }
  function action(a) {
    const p = state.prison, o = S();
    if (a === "pc") {
      o.protective = true; addRep(o, "despised", 8); addRep(o, "respected", -5);
      if (typeof say === "function") say("I asked the guards for protective custody.");
      open(); return;
    }
    if (a === "pc_exit") {
      o.protective = false; addRep(o, "feared", 3);
      if (typeof say === "function") say("I left protective custody and returned to general population.");
      open(); return;
    }
    if (a === "craft" || a === "trade") {
      if (o.weapons.length >= 3) { if (typeof notice === "function") notice("Prison Weapons", "You can carry at most 3 weapons.", open, !0); return; }
      const cost = a === "craft" ? 40 : ri(120, 400);
      if ((state.money || 0) < cost) { if (typeof notice === "function") notice("No money", `You need ${money(cost)}.`, open, !0); return; }
      state.money -= cost;
      const idx = a === "craft" ? pick([0, 2, 3, 7, 11]) : ri(0, WEAPONS.length - 1);
      const [name, dmg, max] = WEAPONS[idx];
      o.weapons.push({ idx, name, dmg, dur: max, max, hidden: a === "craft" });
      if (typeof renderStats === "function") renderStats();
      if (typeof say === "function") say(`I got a ${name} in prison.`);
      open();
    }
  }
  function weaponCard(i) {
    const o = S(), w = o.weapons[i];
    if (!w) return open();
    if (typeof sTitle !== "undefined") sTitle.textContent = w.name.toUpperCase();
    sList.innerHTML =
      `<div class="row"><div>${GFX(w.idx)}</div><div class="t"><b>${esc(w.name)}</b><span>Damage ${w.dmg} · Durability ${w.dur}/${w.max}</span></div></div>` +
      `<div class="row" data-a="hide"><div class="t"><b>${w.hidden ? "Keep Hidden" : "Hide Weapon"}</b><span>${w.hidden ? "Already hidden from routine searches" : "Lower chance of a shakedown finding it"}</span></div></div>` +
      `<div class="row" data-a="drop"><div class="t"><b>Throw It Away</b><span>Discard this weapon</span></div></div>`;
    sList.querySelectorAll("[data-a]").forEach((el) => (el.onclick = () => {
      if (el.dataset.a === "hide") { w.hidden = true; if (typeof say === "function") say(`I hid my ${w.name}.`); open(); }
      else { o.weapons.splice(i, 1); if (typeof say === "function") say(`I threw away my ${w.name}.`); open(); }
    }));
    sList.scrollTop = 0;
  }
  function inmateCard(x) {
    if (!x) return open();
    const o = S();
    if (typeof sTitle !== "undefined") sTitle.textContent = x.name.toUpperCase();
    sList.innerHTML =
      `<div class="row"><img src="prison/yard.png"><div class="t"><b>${esc(x.name)}</b><span>Relationship ${x.rel} · Respect ${x.respect}</span></div></div>` +
      `<div class="sec">Interact</div>` +
      `<div class="row" data-a="talk"><div class="t"><b>Talk</b><span>Build trust</span></div></div>` +
      `<div class="row" data-a="respect"><div class="t"><b>Show Respect</b><span>Raise their respect and yours</span></div></div>` +
      `<div class="row" data-a="threat"><div class="t"><b>Threaten</b><span>Gain fear, lose relationship</span></div></div>` +
      `<div class="row" data-a="extort"><div class="t"><b>Extort</b><span>Take money if they fear you</span></div></div>` +
      `<div class="row" data-a="protect"><div class="t"><b>Protect Them</b><span>Stand up for them; they remember it</span></div></div>`;
    sList.querySelectorAll("[data-a]").forEach((el) => (el.onclick = () => {
      const a = el.dataset.a;
      if (a === "talk") { x.rel = Math.min(100, x.rel + ri(4, 12)); x.mem.push("You talked with them"); addRep(o, "respected", 2); }
      else if (a === "respect") { x.respect += ri(5, 12); x.rel += ri(2, 8); addRep(o, "respected", 4); }
      else if (a === "threat") { x.rel -= ri(8, 18); x.respect = Math.max(0, x.respect - 5); addRep(o, "feared", 8); addRep(o, "respected", -3); }
      else if (a === "extort") {
        const chance = 0.25 + Math.max(0, o.rep.feared - x.respect) / 100 + (o.weapons.length ? 0.15 : 0);
        if (Math.random() < chance) { const cash = ri(20, 150); state.money += cash; x.rel -= ri(10, 20); x.mem.push("You extorted them"); addRep(o, "feared", 5); if (typeof say === "function") say(`I extorted ${money(cash)} from ${x.name}.`); }
        else { x.rel -= ri(15, 30); addRep(o, "despised", 5); if (typeof say === "function") say(`${x.name} refused to pay and shoved me.`); }
      } else if (a === "protect") { x.rel += ri(10, 20); x.respect += ri(5, 10); x.mem.push("You protected them"); addRep(o, "respected", 8); addRep(o, "despised", 4); }
      if (x.mem.length > 5) x.mem.shift();
      if (typeof renderStats === "function") renderStats();
      open();
    }));
    sList.scrollTop = 0;
  }
  function yearly() {
    const p = state && state.prison;
    if (!p) return;
    const o = S();
    ensureInmates(p, o);
    // Shakedown: hidden weapons are less likely to be found.
    if (o.weapons.length && Math.random() < 0.45) {
      const found = o.weapons.findIndex((w) => !w.hidden || Math.random() < 0.35);
      if (found >= 0) {
        const w = o.weapons.splice(found, 1)[0];
        p.behavior = Math.max(0, (p.behavior || 50) - ri(5, 15));
        if (Math.random() < 0.5) p.years += 1;
        if (typeof say === "function") say(`The guards found my ${w.name} during a shakedown.`);
        if (typeof plog === "function") try { plog(`Shakedown: guards found a ${w.name}.`); } catch {}
      }
    }
    // Random prison event with a decision.
    o.events = (o.events || 0) + 1;
    const ev = pick(["fight", "debt", "contraband", "guard"]);
    const run = () => {
      if (typeof jCard !== "function") return;
      const choices = [];
      if (ev === "fight") {
        const enemy = pick(inmates(o));
        jCard({ tag: "Prison", title: "Yard Fight", lead: `${esc(enemy.name)} wants to fight you in the yard. What will you do?`, choices: [
          ["Fight back", () => { const w = o.weapons.find((x) => !x.hidden); if (w) { w.dur = Math.max(0, w.dur - 1); if (!w.dur) o.weapons.splice(o.weapons.indexOf(w), 1); addRep(o, "feared", 12); enemy.rel -= 20; enemy.respect -= 5; if (typeof say === "function") say(`I fought ${enemy.name} with my ${w.name}.`); } else { addRep(o, "respected", 5); enemy.rel -= 10; if (typeof say === "function") say(`I fought ${enemy.name} bare-handed.`); } p.behavior = Math.max(0, (p.behavior || 50) - 4); }],
          ["Back down", () => { addRep(o, "despised", 8); enemy.respect -= 10; if (typeof say === "function") say(`I backed down from ${enemy.name}.`); }],
          ["Ask guards for protection", () => { o.protective = true; addRep(o, "despised", 10); if (typeof say === "function") say("I asked the guards for protective custody after a threat."); }],
        ]});
      } else if (ev === "debt") {
        jCard({ tag: "Prison", title: "Gambling Debt", lead: "An inmate says you owe money from a card game. What will you do?", choices: [
          ["Pay $100", () => { const pay = Math.min(100, state.money || 0); state.money -= pay; addRep(o, "respected", 4); if (typeof say === "function") say(`I paid ${money(pay)} to settle a prison debt.`); }],
          ["Refuse", () => { addRep(o, "feared", 4); addRep(o, "despised", 5); if (typeof say === "function") say("I refused to pay the prison debt."); }],
          ["Threaten them", () => { const w = o.weapons.find((x) => !x.hidden); if (w || Math.random() < 0.4) { addRep(o, "feared", 8); if (typeof say === "function") say("I threatened them and they backed off."); } else { p.behavior = Math.max(0, (p.behavior || 50) - 5); if (typeof say === "function") say("I threatened them, and we got into a fight."); } }],
        ]});
      } else if (ev === "contraband") {
        jCard({ tag: "Prison", title: "Contraband Offer", lead: "An inmate offers to sell you scrap metal for crafting. What will you do?", choices: [
          ["Buy scrap ($60)", () => { if ((state.money || 0) >= 60) { state.money -= 60; const idx = pick([0, 2, 3, 7, 11]); const [name, dmg, max] = WEAPONS[idx]; if (o.weapons.length < 3) o.weapons.push({ idx, name, dmg, dur: max, max, hidden: true }); if (typeof say === "function") say("I bought contraband scrap and crafted a weapon."); } else if (typeof say === "function") say("I could not afford the contraband scrap."); }],
          ["Decline", () => { addRep(o, "ignored", 2); if (typeof say === "function") say("I declined the contraband offer."); }],
          ["Report them to a guard", () => { p.behavior = Math.min(100, (p.behavior || 50) + 4); addRep(o, "despised", 6); if (typeof say === "function") say("I reported the contraband offer to a guard."); }],
        ]});
      } else {
        jCard({ tag: "Prison", title: "Guard Inspection", lead: "A guard orders a surprise cell inspection. What will you do?", choices: [
          ["Cooperate", () => { if (Math.random() < 0.5 && o.weapons.length) { const w = o.weapons.pop(); p.behavior = Math.max(0, (p.behavior || 50) - 6); if (typeof say === "function") say(`I cooperated, but the guards found my ${w.name}.`); } else if (typeof say === "function") say("I cooperated with the inspection and nothing was found."); }],
          ["Hide your weapon", () => { const w = o.weapons.find((x) => !x.hidden); if (w) { w.hidden = true; if (typeof say === "function") say("I hid my weapon before the inspection."); } else if (typeof say === "function") say("I had nothing to hide."); }],
          ["Argue with the guard", () => { p.behavior = Math.max(0, (p.behavior || 50) - 8); addRep(o, "feared", 4); addRep(o, "respected", 3); if (typeof say === "function") say("I argued with the guard during inspection."); }],
        ]});
      }
    };
    if (typeof queuePopup === "function") { try { queuePopup(run); return; } catch {} }
    run();
  }
  function injectRow() {
    if (typeof sList === "undefined" || !sList || !state || !state.prison || !sList.querySelector(".act-surrender")) return;
    if (document.getElementById("flPoRow")) return;
    const o = S();
    const html = `<div class="row" id="flPoRow"><img src="prison/yard.png"><div class="t"><b>Prison Overhaul</b><span>${repLabel(o)} · ${o.weapons.length}/3 weapons${o.protective ? " · Protective custody" : ""}</span></div>${typeof CHEV !== "undefined" ? CHEV : "›"}</div>`;
    const sec = sList.querySelector(".sec");
    if (sec) sec.insertAdjacentHTML("afterend", html); else sList.insertAdjacentHTML("afterbegin", html);
    const row = document.getElementById("flPoRow");
    if (row) row.onclick = () => { try { if (typeof play === "function") play("choice"); } catch {} open(); };
  }
  let lastAge = null;
  function boot() {
    if (typeof openPrison !== "function" || typeof state === "undefined") return setTimeout(boot, 150);
    if (!openPrison.__flPo) {
      const orig = openPrison;
      const wrapped = function () { const r = orig.apply(this, arguments); try { injectRow(); } catch (e) { console.warn("[prison-overhaul]", e); } return r; };
      wrapped.__flPo = true;
      openPrison = wrapped;
    }
    lastAge = state.age;
    setInterval(() => {
      try {
        if (typeof state === "undefined" || !state) return;
        if (lastAge === null) { lastAge = state.age; return; }
        if (state.age !== lastAge) { lastAge = state.age; if (state.prison) yearly(); }
      } catch {}
    }, 1200);
  }
  boot();
  window.FL_PRISON_OVERHAUL = { open, state: S, yearly, weapons: WEAPONS };
})();
