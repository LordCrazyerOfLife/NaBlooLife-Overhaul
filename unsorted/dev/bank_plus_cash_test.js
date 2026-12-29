// Banking Plus cash-first test:
// - no bank account -> all income goes to cash, bank stays 0, UI shows Cash
// - shopping needs a bank account
// - Bank Plus cards (debit/credit/overdraft) and savings goal work
// - old saves / plain state.money move to cash when there is no bank
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
async function ready(g, ms = 30000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    if (g.ev("typeof lifeLive !== 'undefined' && lifeLive && typeof state !== 'undefined' && !!state.lifeId")) return true;
    await wait(150);
  }
  return false;
}
(async () => {
  const enabled = {};
  for (const id of allModIds()) enabled[id] = true;
  const g = await boot({ modsEnabled: enabled, quiet: true });
  const { ev } = g;
  await ready(g, 30000);
  for (let i = 0; i < 250; i++) {
    await wait(150);
    if (ev("!!(window.FL_BANK_PLUS && window.CONTENT_PACKS && window.CONTENT_PACKS.loaded().length >= 164)")) break;
  }
  await wait(500);
  const clearUi = () =>
    ev("document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} try{screen.classList.remove('open');}catch(e){} true");
  clearUi();
  const setupNoBank = () =>
    ev(`(() => {
      state.bankOpen = false; delete state.bankAcct; state.bankAccts = []; state.bankEmail = null; state.bankOpenedAt = null;
      try { delete state.bankLock; } catch (e) {}
      state.cash = 0; state.money = 0;
      if (typeof renderStats === "function") renderStats();
      return true;
    })()`);
  const label = () => ev("(document.querySelector('.phone > .profile #money + .lbl')||{}).textContent || ''");
  const cashColHidden = () => ev("(() => { const c = document.querySelectorAll('.phone > .profile .money .mcol'); return !c[1] || c[1].style.display === 'none'; })()");

  // 1. No bank: income goes to cash, bank stays 0
  setupNoBank();
  ok(ev("state.money === 0 && state.cash === 0"), "clean no-bank state has zero money and zero cash");
  ok(label() === "Cash", "top bar label changes to Cash without a bank account: " + label());
  ok(cashColHidden(), "second cash column is hidden without a bank account");
  ev("state.money += 250; if (typeof renderStats === 'function') renderStats(); true");
  ok(ev("state.cash === 250"), "income added through state.money goes to cash: cash=" + ev("state.cash"));
  ok(ev("FL_BANK_PLUS.bank() === 0"), "bank balance stays 0 without a bank account");
  ok(ev("state.money === 250"), "state.money reads the cash pool without a bank account");
  ok(label() === "Cash", "label stays Cash after income");

  // 2. Cash is spendable in small cash purchases, bank stays 0
  ev("state.cash = 500; state.money = 500; if (typeof renderStats === 'function') renderStats(); true");
  ev("FL_STORES.open(); true");
  await wait(150);
  ev("var r=document.querySelector('[data-a=\\\"snacks\\\"]'); if(r) r.click(); true");
  await wait(150);
  ev("var it=document.querySelector('[data-item=\\\"chips\\\"]'); if(it) it.click(); true");
  await wait(150);
  ok(ev("state.cash < 500 && state.cash >= 0"), "cash purchase (store snacks) spends from cash: cash=" + ev("state.cash"));
  ok(ev("FL_BANK_PLUS.bank() === 0"), "cash purchase does not touch a bank balance");
  clearUi();

  // 3. Shopping is blocked without a bank account
  ev("openShopping('assets'); true");
  await wait(150);
  const noBankNotice = ev("(() => { const w=document.querySelector('.notice-wrap'); return (w && w.textContent) || ''; })()");
  ok(/No bank account/i.test(noBankNotice) && ev("sTitle.textContent !== 'SHOPPING'"), "Shopping is blocked without a bank account: " + noBankNotice.slice(0, 60));
  clearUi();

  // 4. With a bank account: bank starts at 0, cash keeps its money, shopping opens
  ev("state.cash = 500; state.bankOpen = true; if (typeof renderStats === 'function') renderStats(); true");
  ok(ev("FL_BANK_PLUS.hasBank() === true"), "bank account is detected after opening");
  ok(ev("state.money === 0 && FL_BANK_PLUS.bank() === 0"), "new bank account starts empty, money stays in cash: money=" + ev("state.money") + " cash=" + ev("state.cash"));
  ok(ev("state.cash === 500"), "cash is preserved after opening a bank account");
  ok(label() === "Bank Balance", "label returns to Bank Balance with a bank account");
  ok(!cashColHidden(), "cash column is visible with a bank account");
  ev("openShopping(); true");
  await wait(150);
  ok(ev("sTitle.textContent === 'SHOPPING'"), "Shopping opens with a bank account: " + ev("sTitle.textContent"));
  clearUi();

  // 5. Income with a bank account goes to the bank balance, not cash
  ev("state.cash = 100; state.money += 300; if (typeof renderStats === 'function') renderStats(); true");
  ok(ev("state.money === 300 && state.cash === 100"), "with a bank account income goes to bank and cash is untouched: money=" + ev("state.money") + " cash=" + ev("state.cash"));

  // 6. Bank Plus screen: cards are complete (debit, credit, overdraft)
  ev("FL_BANK_PLUS.open(); true");
  await wait(100);
  ok(ev("sTitle.textContent === 'BANKING PLUS' && !!document.querySelector('[data-a=\\\"cards\\\"]')"), "Banking Plus opens with Cards row");
  ev("document.querySelector('[data-a=\\\"cards\\\"]').click(); true");
  await wait(100);
  ok(ev("sTitle.textContent === 'CARDS' && !!document.querySelector('[data-ca=\\\"debit\\\"]') && !!document.querySelector('[data-ca=\\\"credit\\\"]') && !!document.querySelector('[data-ca=\\\"overdraft\\\"]')"), "Cards screen shows debit, credit and overdraft toggles");
  ok(ev("!sList.innerHTML.includes('undefined') && !sList.innerHTML.includes('NaN')"), "Cards screen has no undefined/NaN");
  ev("var s=FL_BANK_PLUS.state(); s.score=700; s.loans=[]; s.credit=false; s.debit=true; s.overdraft=true; document.querySelector('[data-ca=\\\"credit\\\"]').click(); true");
  ok(ev("FL_BANK_PLUS.state().credit === true && FL_BANK_PLUS.state().creditLimit > 0"), "Credit card turns ON with a limit: limit=" + ev("FL_BANK_PLUS.state().creditLimit"));
  clearUi();
  ev("document.querySelector('[data-ca=\\\"overdraft\\\"]').click(); true");
  ok(ev("FL_BANK_PLUS.state().overdraft === false"), "Overdraft protection toggles OFF");
  ev("document.querySelector('[data-ca=\\\"debit\\\"]').click(); true");
  ok(ev("FL_BANK_PLUS.state().debit === false && FL_BANK_PLUS.state().credit === false"), "Debit OFF also turns Credit OFF");
  ev("document.querySelector('[data-ca=\\\"debit\\\"]').click(); true");
  ok(ev("FL_BANK_PLUS.state().debit === true"), "Debit toggles back ON");
  clearUi();

  // 7. Savings goal screen
  ev("FL_BANK_PLUS.open(); true");
  await wait(100);
  ev("document.querySelector('[data-a=\\\"goal\\\"]').click(); true");
  await wait(100);
  ok(ev("sTitle.textContent === 'SAVINGS GOAL' && !!document.querySelector('[data-goal=\\\"5000\\\"]')"), "Savings Goal screen opens with preset goals");
  ev("document.querySelector('[data-goal=\\\"5000\\\"]').click(); true");
  ok(ev("FL_BANK_PLUS.state().goal === 5000"), "Choosing a goal stores it");
  ok(ev("!sList.innerHTML.includes('undefined') && !sList.innerHTML.includes('NaN')"), "Savings Goal screen has no undefined/NaN");
  clearUi();

  // 8. Loan still works with a bank account
  ev("window.__moneyBeforeLoan = state.money; FL_BANK_PLUS.open(); true");
  await wait(80);
  ev("document.querySelector('[data-a=\\\"loan\\\"]').click(); true");
  await wait(120);
  ok(ev("FL_BANK_PLUS.state().loans.length === 1 && state.money > window.__moneyBeforeLoan"), "Taking a loan adds money and loan record");
  clearUi();

  // 9. Old save / plain state.money migrates to cash when there is no bank
  ev(`(() => {
    try { delete state.money; } catch (e) {}
    state.money = 750; state.cash = 0;
    state.bankOpen = false; delete state.bankAcct; state.bankAccts = []; state.bankEmail = null; state.bankOpenedAt = null;
    if (typeof renderStats === "function") renderStats();
    return true;
  })()`);
  ok(ev("state.cash === 750 && FL_BANK_PLUS.bank() === 0"), "plain state.money from an old save becomes cash without a bank: cash=" + ev("state.cash") + " bank=" + ev("FL_BANK_PLUS.bank()"));
  ok(label() === "Cash", "old-save migration shows the Cash label");
  ev("if (typeof renderStats === 'function') renderStats(); true");
  ok(ev("state.cash === 750 && state.money === 750"), "migration is not applied twice (no double cash): cash=" + ev("state.cash"));

  // 10. Income with no bank still goes to cash even after migration
  ev("state.money += 125; true");
  ok(ev("state.cash === 875 && FL_BANK_PLUS.bank() === 0"), "post-migration income still goes to cash: cash=" + ev("state.cash"));

  console.log(fails ? "BANK_PLUS_CASH FAILS=" + fails : "BANK_PLUS_CASH TODO OK");
  g.close();
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
