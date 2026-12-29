/* [mod] Banking Plus for NaBlooLife (banking-plus.js).
 * Activities -> Banking Plus. Loans, credit score, debit/credit card controls,
 * savings goal, overdraft protection, fraud alerts and payment app transfer.
 * Uses the existing bank account and state.money; old saves are repaired.
 *
 * Cash-first money rules:
 * - Until you have a bank account, ALL money goes to cash (state.cash), not to
 *   the bank. state.money reads and writes your cash in that case, so every
 *   job, event, prize and sale pays you in cash automatically.
 * - Shopping (and the stores inside it) needs a bank account. Small cash
 *   purchases (food, gas station, etc.) still work with cash.
 * - Once a bank account exists, state.money is the bank balance again and
 *   cash stays as cash until you deposit it in Assets -> Bank.
 */
(() => {
  "use strict";
  if (window.FL_BANK_PLUS) return;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const money = (n) => { try { return usd(n); } catch { return "$" + Math.round(n); } };
  const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
  const round2 = (v) => Math.round(v * 100) / 100;

  // ------------------------------------------------------------ Bank / cash split
  // A bank account exists if any bank data is present, or in the 1800s era
  // (where every life has a savings passbook). Mirrors core repairBankOpen().
  const hasBank = () => {
    if (typeof state === "undefined" || !state) return false;
    if (state.era === "1800s") return true;
    if (state.bankOpen) return true;
    return !!(state.bankAcct || (state.bankAccts || []).length || state.bankEmail || state.bankOpenedAt);
  };

  // Make state.money back onto cash (no bank) or a hidden bank balance (bank).
  // Idempotent: safe to call after new life, load or until the accessor stays.
  // Other mods (laundering) may already wrap state.money with their own guard
  // accessor. In that case we chain it: their setter still runs its checks,
  // and we only store the value if their guard did not divert or block it.
  const moneyHooked = new WeakSet();
  function ensureMoney() {
    if (typeof state === "undefined" || !state) return;
    const desc = Object.getOwnPropertyDescriptor(state, "money");
    if (desc && typeof desc.get === "function") {
      if (desc.get.__flBp) return;
      // Another mod (laundering guard) already wrapped our accessor: keep it.
      if (moneyHooked.has(state)) return;
    }
    let prevGet = null;
    let prevSet = null;
    let cur = 0;
    if (desc && (typeof desc.get === "function" || typeof desc.set === "function")) {
      prevGet = typeof desc.get === "function" ? desc.get : null;
      prevSet = typeof desc.set === "function" ? desc.set : null;
      try {
        cur = num(prevGet ? prevGet.call(state) : state.cash);
      } catch {
        cur = 0;
      }
    } else {
      cur = num(desc ? desc.value : state.money);
    }
    let bankBal = 0;
    if (hasBank()) {
      bankBal = cur;
    } else {
      // Old save / new life / restored state with plain money: it is cash.
      state.cash = round2(num(state.cash) + cur);
      bankBal = 0;
    }
    try {
      Object.defineProperty(state, "_bankBal", { value: bankBal, writable: true, enumerable: false, configurable: true });
    } catch {}
    const getter = function () {
      return hasBank() ? num(state._bankBal) : num(state.cash);
    };
    getter.__flBp = true;
    const setter = function (v) {
      const n = Number(v);
      const x = Number.isFinite(n) ? n : 0;
      if (prevSet) {
        let before = null;
        try {
          before = prevGet ? num(prevGet.call(state)) : null;
        } catch {}
        let ok = true;
        try {
          prevSet.call(state, x);
        } catch {
          ok = false;
        }
        if (ok && prevGet && before !== null) {
          let after = before;
          try {
            after = num(prevGet.call(state));
          } catch {}
          // The previous guard diverted the money (dirty cash) or blocked it.
          if (after === before && x !== before) return;
        }
      }
      if (hasBank()) state._bankBal = x;
      else state.cash = x;
    };
    try {
      Object.defineProperty(state, "money", {
        configurable: true,
        enumerable: true,
        get: getter,
        set: setter,
      });
      moneyHooked.add(state);
    } catch (e) {
      console.warn("[banking-plus] money accessor", e);
    }
  }

  // Top bar + screen profile: without a bank account the money column is
  // labelled "Cash" and the second cash column stays hidden. With a bank it
  // shows "Bank Balance" and "Cash".
  function fixMoneyUi() {
    if (typeof document === "undefined" || typeof state === "undefined" || !state) return;
    const bank = hasBank();
    const label = bank ? (state.era === "1800s" ? "Savings" : "Bank Balance") : "Cash";
    const apply = (root) => {
      if (!root) return;
      const cols = root.querySelectorAll(".mcol");
      if (cols[0]) {
        const l = cols[0].querySelector(".lbl");
        if (l) l.textContent = label;
        const a = cols[0].querySelector(".amt");
        if (a) {
          a.textContent = money(num(state.money));
          a.classList.toggle("zero", !num(state.money));
        }
      }
      if (cols[1]) {
        cols[1].style.display = bank ? "" : "none";
        const a = cols[1].querySelector(".amt");
        if (a) a.textContent = money(num(state.cash));
      }
    };
    document.querySelectorAll(".phone > .profile .money").forEach(apply);
    document.querySelectorAll("#sProfile .money").forEach(apply);
  }

  // Wrap renderStats / syncProfile so the accessor and the labels stay correct
  // after new life, load, switch life or any stat render.
  let uiHooked = false;
  function hookUi() {
    if (uiHooked) return;
    if (typeof renderStats !== "function") return;
    const prevRender = renderStats;
    const wrappedRender = function () {
      ensureMoney();
      const r = prevRender.apply(this, arguments);
      ensureMoney();
      try { fixMoneyUi(); } catch {}
      return r;
    };
    try { renderStats = wrappedRender; } catch {}
    try { window.renderStats = wrappedRender; } catch {}
    if (typeof syncProfile === "function") {
      const prevSync = syncProfile;
      const wrappedSync = function () {
        ensureMoney();
        const r = prevSync.apply(this, arguments);
        try { fixMoneyUi(); } catch {}
        return r;
      };
      try { syncProfile = wrappedSync; } catch {}
      try { window.syncProfile = wrappedSync; } catch {}
    }
    // No bank account: never write card transactions into the bank ledger.
    if (typeof bankWatch === "function") {
      const prevWatch = bankWatch;
      const wrappedWatch = function () {
        if (typeof state !== "undefined" && state && !hasBank()) {
          state.lastMoney = num(state.money);
          return;
        }
        return prevWatch.apply(this, arguments);
      };
      try { bankWatch = wrappedWatch; } catch {}
      try { window.bankWatch = wrappedWatch; } catch {}
    }
    uiHooked = true;
  }

  // ------------------------------------------------ Bank-only purchases
  function requireBank(what) {
    if (hasBank()) return true;
    if (typeof notice === "function") {
      notice(
        "No bank account",
        `You need a bank account to ${what}. You only have cash. Open one in Assets → Bank.`,
        typeof openBankApply === "function" ? openBankApply : null,
        !0,
      );
    }
    return false;
  }

  let shopHooked = false;
  function hookShopping() {
    if (shopHooked) return;
    const cur = (typeof openShopping === "function" && openShopping) || (typeof window !== "undefined" && window.openShopping);
    if (typeof cur !== "function") return;
    const wrapped = function () {
      if (!hasBank()) {
        requireBank("go shopping");
        return;
      }
      return cur.apply(this, arguments);
    };
    wrapped.__flBpGate = true;
    try { window.openShopping = wrapped; } catch {}
    try { openShopping = wrapped; } catch {}
    shopHooked = true;
  }

  // ------------------------------------------------------------ Bank Plus state
  const S = () => {
    if (typeof state === "undefined") return null;
    const d = (state.bankPlus ||= {
      score: 650,
      loans: [],
      debit: true,
      credit: false,
      creditLimit: 0,
      goal: 0,
      goalName: "Savings",
      fraud: [],
      overdraft: true,
    });
    d.loans ||= [];
    d.fraud ||= [];
    if (d.creditLimit == null) d.creditLimit = 0;
    if (!state.bankOpen && (state.bankAcct || (state.bankAccts || []).length || state.bankEmail || state.bankOpenedAt)) state.bankOpen = true;
    return d;
  };
  const scoreOf = (d) => Math.max(300, Math.min(850, Math.round(d.score - d.loans.reduce((n, l) => n + Math.max(0, l.bal) / 500, 0))));
  const scoreWord = (s) => (s >= 750 ? "Excellent" : s >= 650 ? "Good" : s >= 550 ? "Fair" : "Poor");
  const creditLimitFor = (d) => {
    const s = scoreOf(d);
    return s >= 750 ? 10000 : s >= 650 ? 5000 : s >= 580 ? 1500 : 0;
  };

  function open() {
    if (typeof sList === "undefined" || !sList) return;
    const d = S();
    if (!d) return;
    if (typeof sTitle !== "undefined") sTitle.textContent = "BANKING PLUS";
    if (typeof sSub !== "undefined") sSub.style.display = "none";
    if (typeof sBack !== "undefined") {
      sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹";
      sBack.onclick = () => { try { openActivities(); } catch {} };
    }
    if (!hasBank()) {
      sList.innerHTML =
        `<div class="sec">No bank account</div>` +
        `<div class="row" data-a="apply"><img src="emoji/1f3e6.png"><div class="t"><b>Apply for a bank account</b><span>You only have cash. Open a checking account in Assets → Bank.</span></div>${typeof CHEV !== "undefined" ? CHEV : "›"}</div>` +
        `<div class="sec">Cash only</div>` +
        `<div class="row dis"><img src="emoji/1f4b5.png"><div class="t"><b>Cash on hand: ${money(num(state.cash))}</b><span>All income goes to cash until you have a bank account. Shopping needs a bank account.</span></div></div>`;
      const apply = sList.querySelector('[data-a="apply"]');
      if (apply) apply.onclick = () => { try { play && play("choice"); } catch {} try { typeof openBankApply === "function" && openBankApply(); } catch {} };
      sList.scrollTop = 0;
      return;
    }
    const score = scoreOf(d);
    const limit = d.creditLimit || creditLimitFor(d);
    sList.innerHTML =
      `<div class="sec">Bank Balance ${money(num(state.money))} · Cash ${money(num(state.cash))} · Credit Score ${score} (${scoreWord(score)})</div>` +
      `<div class="row" data-a="loan"><img src="emoji/1f4b0.png"><div class="t"><b>Apply for a Loan</b><span>Up to ${money(Math.max(1000, score * 60))} · interest depends on credit</span></div></div>` +
      `<div class="row" data-a="repay"><img src="emoji/1f4b3.png"><div class="t"><b>Repay Loans</b><span>${d.loans.length} loan(s) · total ${money(d.loans.reduce((n, l) => n + l.bal, 0))}</span></div></div>` +
      `<div class="row" data-a="cards"><img src="emoji/1f4b3.png"><div class="t"><b>Cards</b><span>Debit ${d.debit ? "ON" : "OFF"} · Credit ${d.credit ? `ON (${money(limit)})` : "OFF"} · Overdraft ${d.overdraft ? "ON" : "OFF"}</span></div></div>` +
      `<div class="row" data-a="goal"><img src="emoji/1f4b0.png"><div class="t"><b>Savings Goal</b><span>${d.goal ? `${esc(d.goalName)}: ${money(d.goal)}` : "Set a savings goal"}</span></div></div>` +
      `<div class="row" data-a="pay"><img src="emoji/1f4f1.png"><div class="t"><b>Payment App Transfer</b><span>Send or request money through a payment app</span></div></div>` +
      `<div class="row" data-a="fraud"><img src="emoji/1f6a8.png"><div class="t"><b>Fraud Alerts</b><span>${d.fraud.length} alert(s)</span></div></div>`;
    sList.querySelectorAll("[data-a]").forEach((el) => (el.onclick = () => action(el.dataset.a, d)));
    sList.scrollTop = 0;
  }

  // ------------------------------------------------------------ Cards screen
  function cardsScreen() {
    if (typeof sList === "undefined" || !sList) return;
    const d = S();
    if (!d) return;
    if (typeof sTitle !== "undefined") sTitle.textContent = "CARDS";
    if (typeof sSub !== "undefined") sSub.style.display = "none";
    if (typeof sBack !== "undefined") {
      sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹";
      sBack.onclick = open;
    }
    const score = scoreOf(d);
    const limit = creditLimitFor(d);
    const acct = state.bankAcct || "0000";
    sList.innerHTML =
      `<div class="sec">Debit card ending in ${esc(acct)}</div>` +
      `<div class="row" data-ca="debit"><img src="emoji/1f4b3.png"><div class="t"><b>Debit Card: ${d.debit ? "ON" : "OFF"}</b><span>${d.debit ? "Payments come out of your bank balance" : "Turned off - card payments are blocked"}</span></div>${typeof CHEV !== "undefined" ? CHEV : "›"}</div>` +
      `<div class="sec">Credit card</div>` +
      `<div class="row" data-ca="credit"><img src="emoji/1f4b0.png"><div class="t"><b>Credit Card: ${d.credit ? "ON" : "OFF"}</b><span>${d.credit ? `Limit ${money(d.creditLimit || limit)} · credit score ${score}` : limit > 0 ? `Available limit ${money(limit)} at your credit score (${score})` : `Your credit score (${score}) is too low for a credit card`}</span></div>${typeof CHEV !== "undefined" ? CHEV : "›"}</div>` +
      `<div class="sec">Protection</div>` +
      `<div class="row" data-ca="overdraft"><img src="emoji/1f3e6.png"><div class="t"><b>Overdraft Protection: ${d.overdraft ? "ON" : "OFF"}</b><span>${d.overdraft ? "The bank blocks payments that would put your balance below zero" : "Payments can push your balance below zero"}</span></div>${typeof CHEV !== "undefined" ? CHEV : "›"}</div>`;
    sList.querySelectorAll("[data-ca]").forEach((el) => (el.onclick = () => toggleCard(el.dataset.ca, d)));
    sList.scrollTop = 0;
  }

  function toggleCard(k, d) {
    if (k === "debit") {
      d.debit = !d.debit;
      if (!d.debit) d.credit = false;
    } else if (k === "credit") {
      if (!d.credit) {
        const limit = creditLimitFor(d);
        if (limit <= 0) {
          if (typeof notice === "function") notice("Credit card denied", `Your credit score (${scoreOf(d)}) is too low for a credit card. Repay loans to raise your score.`, cardsScreen, !0);
          return;
        }
        d.credit = true;
        d.creditLimit = limit;
        if (typeof say === "function") say(`I activated my credit card with a ${money(limit)} limit.`);
        if (typeof notice === "function") notice("Credit card approved", `Your credit card is active with a limit of ${money(limit)}.`, cardsScreen, !1);
        cardsScreen();
        return;
      }
      d.credit = false;
    } else if (k === "overdraft") {
      d.overdraft = !d.overdraft;
    }
    if (typeof say === "function") say(`I updated my card settings: debit ${d.debit ? "on" : "off"}, credit ${d.credit ? "on" : "off"}, overdraft protection ${d.overdraft ? "on" : "off"}.`);
    cardsScreen();
  }

  // ------------------------------------------------------- Savings goal screen
  const GOAL_STEPS = [1000, 5000, 10000, 25000, 50000, 100000, 250000, 1000000];
  function goalScreen() {
    if (typeof sList === "undefined" || !sList) return;
    const d = S();
    if (!d) return;
    if (typeof sTitle !== "undefined") sTitle.textContent = "SAVINGS GOAL";
    if (typeof sSub !== "undefined") sSub.style.display = "none";
    if (typeof sBack !== "undefined") {
      sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹";
      sBack.onclick = open;
    }
    const saved = num(state.cash) + (hasBank() ? num(state.money) : 0);
    const pct = d.goal > 0 ? Math.min(100, Math.round((saved / d.goal) * 100)) : 0;
    sList.innerHTML =
      `<div class="sec">${d.goal ? `${esc(d.goalName)}: ${money(d.goal)} · saved ${money(saved)} (${pct}%)` : "No savings goal set"}</div>` +
      GOAL_STEPS.map((v) => `<div class="row" data-goal="${v}"><img src="emoji/1f4b0.png"><div class="t"><b>${money(v)}</b><span>${d.goal === v ? "Current goal" : "Set this savings goal"}</span></div>${d.goal === v ? "<em>✓</em>" : typeof CHEV !== "undefined" ? CHEV : "›"}</div>`).join("") +
      `<div class="row" data-goal="0"><img src="emoji/1f4b3.png"><div class="t"><b>Clear Goal</b><span>Remove the savings goal</span></div></div>`;
    sList.querySelectorAll("[data-goal]").forEach(
      (el) =>
        (el.onclick = () => {
          const v = num(el.dataset.goal);
          d.goal = v;
          d.goalName = "Savings";
          if (typeof say === "function") say(v > 0 ? `I set a savings goal of ${money(v)}.` : "I cleared my savings goal.");
          goalScreen();
        }),
    );
    sList.scrollTop = 0;
  }

  function action(a, d) {
    if (a === "loan") {
      const max = Math.max(1000, scoreOf(d) * 60);
      const amount = Math.min(max, Math.max(500, Math.round((state.job && state.job.pay ? state.job.pay : 30000) * 0.4)));
      const rate = scoreOf(d) >= 720 ? 5.5 : scoreOf(d) >= 620 ? 9.5 : 18;
      d.loans.push({ amt: amount, bal: Math.round(amount * (1 + rate / 100)), rate, years: 5 });
      state.money = round2(num(state.money) + amount);
      if (typeof renderStats === "function") renderStats();
      if (typeof say === "function") say(`I took a loan of ${money(amount)} at ${rate}% interest.`);
      if (typeof notice === "function") notice("Loan Approved", `Loan of ${money(amount)} at ${rate}% interest. Total to repay: ${money(Math.round(amount * (1 + rate / 100)))}.`, () => open(), !1);
      return;
    }
    if (a === "repay") {
      if (!d.loans.length) { if (typeof notice === "function") notice("Loans", "You have no loans to repay.", open, !1); return; }
      const l = d.loans[0], pay = Math.min(l.bal, 500);
      if (num(state.money) < pay) { if (typeof notice === "function") notice("No money", `You need ${money(pay)} to make a payment.`, open, !0); return; }
      state.money = round2(num(state.money) - pay);
      l.bal -= pay;
      if (l.bal <= 0) d.loans.shift();
      d.score = Math.min(850, d.score + 5);
      if (typeof renderStats === "function") renderStats();
      if (typeof say === "function") say(`I repaid ${money(pay)} on my loan.`);
      open();
      return;
    }
    if (a === "cards") { cardsScreen(); return; }
    if (a === "goal") { goalScreen(); return; }
    if (a === "pay") {
      const fee = 2;
      if (num(state.money) < fee) { if (typeof notice === "function") notice("No money", "You need $2 for the app fee.", open, !0); return; }
      const amt = Math.min(ri(20, 200), num(state.money));
      state.money = round2(num(state.money) - fee - amt);
      d.lastAppPay = amt;
      if (typeof renderStats === "function") renderStats();
      if (typeof say === "function") say(`I sent ${money(amt)} through a payment app.`);
      if (typeof notice === "function") notice("Payment Sent", `Sent ${money(amt)} by payment app. Fee: ${money(fee)}.`, open, !1);
      return;
    }
    if (a === "fraud") {
      if (Math.random() < 0.35) {
        const stolen = Math.min(num(state.money), ri(50, 300));
        state.money = round2(num(state.money) - stolen);
        d.score = Math.max(300, d.score - 15);
        d.fraud.push({ age: state.age, amt: stolen });
        if (typeof renderStats === "function") renderStats();
        if (typeof say === "function") say(`Someone used my card and stole ${money(stolen)}.`);
        if (typeof notice === "function") notice("Fraud Alert", `Unauthorized charge detected: ${money(stolen)}. Your bank is investigating.`, open, !0);
      } else if (typeof notice === "function") notice("Fraud Alerts", "No new fraud alerts. Your account looks safe.", open, !1);
      else open();
      return;
    }
  }

  // ------------------------------------------------------------ Activities row
  function injectRow() {
    if (typeof sList === "undefined" || !sList || typeof state === "undefined") return;
    if (document.getElementById("flBankPlusRow")) return;
    if (!/ACTIVIT/i.test((typeof sTitle !== "undefined" && sTitle.textContent) || "")) return;
    const html = `<div class="row" id="flBankPlusRow"><img src="emoji/1f3e6.png"><div class="t"><b>Banking Plus</b><span>Loans, credit score, cards, savings goal, payment apps and fraud alerts</span></div>${typeof CHEV !== "undefined" ? CHEV : "›"}</div>`;
    const sec = sList.querySelector(".sec");
    if (sec) sec.insertAdjacentHTML("afterend", html); else sList.insertAdjacentHTML("afterbegin", html);
    const row = document.getElementById("flBankPlusRow");
    if (row) row.onclick = () => { try { if (typeof play === "function") play("choice"); } catch {} open(); };
  }

  function boot() {
    if (typeof openActivities !== "function" || typeof state === "undefined") return setTimeout(boot, 150);
    ensureMoney();
    hookUi();
    hookShopping();
    if (!openActivities.__flBp) {
      const orig = openActivities;
      const wrapped = function () {
        ensureMoney();
        const r = orig.apply(this, arguments);
        try { injectRow(); } catch (e) { console.warn("[banking-plus]", e); }
        return r;
      };
      wrapped.__flBp = true;
      openActivities = wrapped;
    }
  }
  boot();
  window.FL_BANK_PLUS = {
    open,
    state: S,
    score: scoreOf,
    hasBank,
    requireBank,
    bank: () => (typeof state !== "undefined" && state ? num(state._bankBal) : 0),
    cash: () => (typeof state !== "undefined" && state ? num(state.cash) : 0),
    ensure: ensureMoney,
  };
})();
