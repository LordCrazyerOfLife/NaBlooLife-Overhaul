/* [mod] Social & Vacation Update for NaBlooLife (social-vacation.js).
 * 1) Ex Friends: when a friend is lost, they go to state.exFriends. You can text,
 *    apologize, send a gift or ask to meet; success depends on why it ended and time.
 * 2) Playable vacations: pick destination/type, then stay with a local menu
 *    (monuments, restaurants, beaches, shopping, nightlife, locals/hookup 18+),
 *    random events (scam, lost passport, food poisoning, romance) and always a
 *    visible "Return home" button.
 * Debug: window.FL_SOCIAL_VAC.openExFriends(), .state()
 */
(() => {
  "use strict";
  if (window.FL_SOCIAL_VAC) return;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const money = (n) => { try { return usd(n); } catch { return "$" + Math.round(n); } };
  const S = () => {
    if (typeof state === "undefined") return null;
    if (!state.exFriends) state.exFriends = [];
    return state.exFriends;
  };
  // ---------- Ex Friends tracking ----------
  let seenFriends = null;
  const fid = (f) => `${f.first}|${f.last}|${f.g}`;
  const snapshot = () => {
    if (typeof state === "undefined" || !state || !Array.isArray(state.friends)) return;
    const cur = new Map(state.friends.map((f) => [fid(f), f]));
    if (seenFriends) {
      for (const [id, f] of seenFriends) {
        if (!cur.has(id) && !S().some((x) => x.id === id)) {
          S().push({ id, first: f.first, last: f.last, g: f.g, look: f.look, rel: f.rel || 20, since: state.age, reason: "fell out", tries: 0, blocked: false });
        }
      }
    }
    seenFriends = cur;
  };
  setInterval(() => { try { snapshot(); } catch {} }, 900);
  function openExFriends() {
    if (typeof sList === "undefined" || !sList) return;
    const list = S() || [];
    if (typeof sTitle !== "undefined") sTitle.textContent = "EX FRIENDS";
    if (typeof sSub !== "undefined") sSub.style.display = "none";
    if (typeof sBack !== "undefined") { sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹"; sBack.onclick = () => { try { openRelationships(); } catch {} }; }
    sList.innerHTML = list.length
      ? list.map((x, i) => `<div class="row" data-x="${i}"><img src="emoji/1f465.png"><div class="t"><b>${esc(x.first)} ${esc(x.last)}</b><span>Lost at age ${x.since ?? state.age} · ${esc(x.reason || "fell out")}${x.apologized ? " · apologized" : ""}</span></div>${typeof CHEV !== "undefined" ? CHEV : "›"}</div>`).join("")
      : `<div class="row dis"><img src="emoji/1f465.png"><div class="t"><b>No ex-friends</b><span>Lost friends will appear here instead of disappearing.</span></div></div>`;
    sList.querySelectorAll("[data-x]").forEach((el) => (el.onclick = () => exFriendCard(+el.dataset.x)));
    sList.scrollTop = 0;
  }
  function exFriendCard(i) {
    const x = (S() || [])[i];
    if (!x) return openExFriends();
    if (typeof sTitle !== "undefined") sTitle.textContent = `${x.first} ${x.last}`.toUpperCase();
    sList.innerHTML = `<div class="row dis"><img src="emoji/1f465.png"><div class="t"><b>${esc(x.first)} ${esc(x.last)}</b><span>Lost at age ${x.since} · ${esc(x.reason || "fell out")}</span></div></div>` +
      `<div class="row" data-a="text"><div class="t"><b>Send a Text</b><span>Low risk, small chance to reconnect</span></div></div>` +
      `<div class="row" data-a="apology"><div class="t"><b>Apologize</b><span>Better if you were the one who hurt them</span></div></div>` +
      `<div class="row" data-a="gift"><div class="t"><b>Send a Gift (${money(50)})</b><span>Costs $50</span></div></div>` +
      `<div class="row" data-a="meet"><div class="t"><b>Ask to Meet</b><span>Success depends on why it ended and how long ago</span></div></div>`;
    sList.querySelectorAll("[data-a]").forEach((el) => (el.onclick = () => exAction(el.dataset.a, i)));
    sList.scrollTop = 0;
  }
  function exAction(a, i) {
    const list = S(), x = list && list[i];
    if (!x) return openExFriends();
    const years = Math.max(0, (state.age || 0) - (x.since || 0));
    const timeBonus = Math.min(0.35, years * 0.05);
    const relBonus = ((x.rel || 20) / 100) * 0.25;
    let base = a === "apology" ? 0.4 : a === "text" ? 0.25 : a === "gift" ? 0.45 : 0.35;
    if (x.reason === "betrayal") base -= 0.2;
    if (a === "gift") { if ((state.money || 0) < 50) { if (typeof notice === "function") notice("No money", "You need $50.", () => exFriendCard(i), !0); return; } state.money -= 50; if (typeof renderStats === "function") renderStats(); }
    x.tries = (x.tries || 0) + 1;
    const ok = Math.random() < base + timeBonus + relBonus + Math.min(0.15, (x.tries - 1) * 0.05);
    if (ok) {
      const friend = { first: x.first, last: x.last, g: x.g, look: x.look, rel: 25 + (a === "gift" ? 10 : 0), ageOffset: 0 };
      state.friends.push(friend); list.splice(i, 1); seenFriends = null;
      if (typeof say === "function") say(`I reconnected with ${x.first} ${x.last}.`);
      if (typeof notice === "function") notice("Reconnected", `${esc(x.first)} is your friend again.`, openExFriends, !1);
    } else {
      if (a === "apology") x.apologized = true;
      if (a === "text" && !x.blocked) { x.blocked = Math.random() < 0.15; }
      if (typeof say === "function") say(`I reached out to ${x.first} ${x.last}, but ${x.g === "f" ? "she" : "he"} did not want to reconnect yet.`);
      if (typeof notice === "function") notice("Not Yet", `${esc(x.first)} needs more time.`, () => exFriendCard(i), !0);
    }
  }
  function injectExFriends() {
    if (typeof sList === "undefined" || !sList || typeof state === "undefined") return;
    if (document.getElementById("flExFrRow")) return;
    if ((typeof sTitle !== "undefined" ? sTitle.textContent : "") !== "RELATIONSHIPS") return;
    const list = S() || [];
    if (!list.length) return;
    const html = `<div class="row" id="flExFrRow"><img src="emoji/1f465.png"><div class="t"><b>Ex Friends</b><span>${list.length} lost friend${list.length > 1 ? "s" : ""} · text, apologize, gift or meet</span></div>${typeof CHEV !== "undefined" ? CHEV : "›"}</div>`;
    const secs = [...sList.querySelectorAll(".sec")];
    const fr = secs.find((x) => /Friends/i.test(x.textContent));
    if (fr) fr.insertAdjacentHTML("afterend", html);
    else {
      const shop = sList.querySelector("#spendAll");
      if (shop) shop.insertAdjacentHTML("beforebegin", `<div class="sec">Ex Friends</div>` + html);
      else sList.insertAdjacentHTML("afterbegin", html);
    }
    const row = document.getElementById("flExFrRow");
    if (row) row.onclick = () => { try { if (typeof play === "function") play("choice"); } catch {} openExFriends(); };
  }
  // ---------- Playable vacations ----------
  const TRIP_ACTS = [
    ["monuments", "See the Monuments", "Sightseeing and photos", 30, 6, 4],
    ["food", "Famous Restaurants", "Local food and drinks", 45, 2, 8],
    ["beach", "Beach Day", "Relax and swim", 20, 4, 6],
    ["shop", "Go Shopping", "Buy souvenirs", 60, 0, 5],
    ["night", "Nightlife", "Clubs and bars", 70, -2, 8],
    ["locals", "Meet Locals", "Make friends abroad", 15, 0, 6],
    ["hookup", "Hookup", "Adults only (18+). Find a local consenting adult", 0, 0, 5],
  ];
  const stay = () => (state && state.vacation ? state.vacation : null);
  function vacationHome() {
    if (typeof state === "undefined" || !state) return;
    const v = stay();
    if (!v) { if (typeof openActivities === "function") openActivities(); return; }
    if (typeof sTitle !== "undefined") sTitle.textContent = "VACATION";
    if (typeof sSub !== "undefined") sSub.style.display = "none";
    if (typeof sBack !== "undefined") { sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹"; sBack.onclick = () => { try { openActivities(); } catch {} }; }
    const rows = TRIP_ACTS.filter((a) => a[0] !== "hookup" || state.age >= 18);
    sList.innerHTML =
      `<div class="sec">${esc(v.name || "Vacation")} · Stay menu</div>` +
      `<div class="row" id="flVacReturn"><img src="emoji/1f3e0.png"><div class="t"><b>Return Home</b><span>End the vacation and go back home</span></div></div>` +
      rows.map((a) => `<div class="row" data-a="${a[0]}"><img src="emoji/1f30e.png"><div class="t"><b>${a[1]}</b><span>${a[2]} · ${money(a[3])}</span></div></div>`).join("");
    document.getElementById("flVacReturn").onclick = returnHome;
    sList.querySelectorAll("[data-a]").forEach((el) => (el.onclick = () => tripAction(el.dataset.a)));
    sList.scrollTop = 0;
  }
  function returnHome() {
    const v = stay();
    if (v) { state.vacation = null; if (typeof say === "function") say(`I returned home from ${v.name}.`); }
    if (typeof renderStats === "function") renderStats();
    if (typeof openActivities === "function") openActivities();
  }
  function tripAction(a) {
    const v = stay();
    if (!v) return vacationHome();
    const act = TRIP_ACTS.find((x) => x[0] === a);
    if (!act) return;
    if (a === "hookup") {
      if (state.age < 18) { if (typeof notice === "function") notice("Adults only", "Hookup is for adults 18+.", vacationHome, !0); return; }
      if (typeof makeLover === "function") {
        const local = makeLover({ g: Math.random() < 0.5 ? "m" : "f", ages: [18, 45] });
        state.vacationRomance = { first: local.first, last: local.last, age: ri(18, 45) };
        if (typeof say === "function") say(`I had a vacation romance with ${local.first} ${local.last}.`);
        if (typeof notice === "function") notice("Vacation Romance", `You met ${esc(local.first)}, a consenting adult local, and had a holiday fling.`, vacationHome, !1);
      } else if (typeof say === "function") say("I met a local adult on vacation.");
      state.stats.Happiness = Math.min(100, (state.stats.Happiness || 50) + 8);
      return;
    }
    if ((state.money || 0) < act[3]) { if (typeof notice === "function") notice("No money", `You need ${money(act[3])}.`, vacationHome, !0); return; }
    state.money -= act[3];
    state.stats.Health = Math.max(0, Math.min(100, (state.stats.Health || 50) + act[4]));
    state.stats.Happiness = Math.max(0, Math.min(100, (state.stats.Happiness || 50) + act[5]));
    if (typeof renderStats === "function") renderStats();
    let msg = `You did: ${act[1]}.`;
    // Random event
    const roll = Math.random();
    if (roll < 0.12) { const loss = Math.min(state.money || 0, ri(50, 300)); state.money -= loss; msg += `<br><br><b>Scam:</b> A local scam took ${money(loss)} from you.`; }
    else if (roll < 0.2) { state.vacationPassportLost = true; msg += "<br><br><b>Lost passport:</b> You need to sort it out later."; }
    else if (roll < 0.3) { state.stats.Health = Math.max(0, (state.stats.Health || 50) - 12); msg += "<br><br><b>Food poisoning:</b> You feel terrible."; }
    else if (roll < 0.4 && state.age >= 18) { const rn = pick(["Maya", "Luca", "Sofia", "Noah", "Elena", "Marco"]); state.vacationRomance = { first: rn, age: ri(18, 45) }; msg += `<br><br><b>Vacation romance:</b> You met ${rn}, a consenting adult local.`; state.stats.Happiness = Math.min(100, state.stats.Happiness + 6); }
    else msg += `<br><br>${pick(["A great day abroad.", "A memory to keep.", "The trip is going well."])}`;
    if (typeof say === "function") say(`On vacation in ${v.name}, I did: ${act[1]}.`);
    if (typeof renderStats === "function") renderStats();
    if (typeof notice === "function") notice(act[1], msg, vacationHome, !1);
    else vacationHome();
  }
  function startVacation() {
    const d = stay();
    if (d) return vacationHome();
    if (state.age < 18) { if (typeof notice === "function") return notice("Too Young", "You must be at least 18 to go on vacation.", null, !0); }
    if (state.vacationAt === state.age) { if (typeof notice === "function") return notice("Vacation", "You already went on vacation this year.", null, !0); }
    const countries = Object.keys(window.COUNTRIES || { us: 1, gb: 1, fr: 1, de: 1, br: 1, jp: 1 }).filter((c) => c !== state.country).slice(0, 4);
    const dests = countries.map((c) => ({ name: (window.COUNTRIES && window.COUNTRIES[c] && window.COUNTRIES[c][0]) || c, cost: Math.round((typeof localPrice === "function" ? localPrice(100 * ri(15, 60)) : 100 * ri(15, 60))) }));
    dests.push({ name: "a cruise", cost: typeof localPrice === "function" ? localPrice(100 * ri(25, 80)) : 2500, cruise: true });
    if (typeof sTitle !== "undefined") sTitle.textContent = "VACATION";
    if (typeof sSub !== "undefined") sSub.style.display = "none";
    if (typeof sBack !== "undefined") { sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹"; sBack.onclick = () => { try { openActivities(); } catch {} }; }
    sList.innerHTML = `<div class="sec">Choose a destination and type of trip</div>` + dests.map((x, i) => `<div class="row" data-d="${i}"><img src="emoji/1f30e.png"><div class="t"><b>${esc(x.name)}</b><span>${x.cruise ? "Cruise" : "Holiday"} · ${money(x.cost)}</span></div>${typeof CHEV !== "undefined" ? CHEV : "›"}</div>`).join("");
    sList.querySelectorAll("[data-d]").forEach((el) => (el.onclick = () => {
      const x = dests[+el.dataset.d];
      if ((state.money || 0) < x.cost) { if (typeof notice === "function") notice("Not enough", `You need ${money(x.cost)}.`, startVacation, !0); return; }
      state.money -= x.cost; state.vacationAt = state.age;
      state.vacation = { name: x.name, cruise: !!x.cruise };
      if (typeof say === "function") say(x.cruise ? "I went on a cruise." : `I went on vacation to ${x.name}.`);
      if (typeof renderStats === "function") renderStats();
      vacationHome();
    }));
    sList.scrollTop = 0;
  }
  function boot() {
    if (typeof openRelationships !== "function" || typeof openActivities !== "function" || typeof state === "undefined") return setTimeout(boot, 150);
    if (!openRelationships.__flExFr) {
      const orig = openRelationships;
      const wrapped = function () { const r = orig.apply(this, arguments); try { injectExFriends(); } catch (e) { console.warn("[social-vacation]", e); } return r; };
      wrapped.__flExFr = true;
      openRelationships = wrapped;
    }
    if (!window.__flVacWrapped) {
      window.__flVacWrapped = true;
      try { openVacation = startVacation; } catch {}
    }
    snapshot();
  }
  boot();
  window.FL_SOCIAL_VAC = { openExFriends, state: S, vacationHome, startVacation, returnHome };
})();
