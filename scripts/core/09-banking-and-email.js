// Bank screens (checking, savings, passbooks and loans, 1800s and modern), pay apps, the yearly mail
// (sign-ups, strangers, scams, work and friend emails), email accounts, the inbox, emoji and email security.
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. BANK SCREEN AND ACCOUNTS (line 23)
//  2. 1800S BANKS AND PASSBOOKS (line 221)
//  3. 1800S LOANS (line 428)
//  4. PAY APPS (line 525)
//  5. YEARLY MAIL FROM SIGN-UPS (line 620)
//  6. STRANGER ACCOUNTS AND HANDLES (line 697)
//  7. SCAMS (line 958)
//  8. YEARLY EMAILS: WORK, FRIENDS, RECAPS AND USERNAME SALES (line 997)
//  9. EMAIL ACCOUNTS (line 1283)
//  10. EMOJI (line 1511)
//  11. INBOX (line 1596)
//  12. EMAIL SECURITY (line 1714)
//  13. SOCIAL ACCOUNT EXTRAS, AGE AND REACH (line 1840)

// =================================================================================================
// 1. BANK SCREEN AND ACCOUNTS
// =================================================================================================

function bankEmailCard() {
  const emails = state.emails || [];
  const bankMail = bankEmail();
  const bank = bankFor();
  if (!emails.length) {
    return notice(L("BANKING_AND_NO_EMAIL"), L("BANKING_AND_YOU_NEED_AN_EMAIL_ADDRESS"), openBank, true);
  }
  socSelCard({
    icon: "emoji/1f4e7.png",
    title: L("BANKING_AND_ACCOUNT_EMAIL"),
    tag: FL_I18N.L("JOBS_BANK"),
    lead: L("BANKING_AND_WHICH_EMAIL_SHOULD_USE_FOR", { BANK: bank, VALUE: bankMail ? `<br><br>${FL_I18N.L("BANKING_AND_RIGHT_NOW_IT_S", { ADDR: bankMail.addr })}` : "" }),
    label: L("BANKING_AND_EMAIL"),
    opts: emails.map((mail) => `${mail.addr}${mail.hacked ? FL_I18N.L("BANKING_AND_LOCKED_OUT") : ""}`),
    btn: FL_I18N.L("BANKING_AND_SAVE"),
    onGo: (index) => {
      const pick = emails[index];
      if (bankMail && pick.addr === bankMail.addr) {
        return openBank();
      }
      if (bankMail) {
        mailTo(
          bankMail.addr,
          bank,
          L("BANKING_AND_YOUR_EMAIL_ADDRESS_WAS_CHANGED"),
          L("BANKING_AND_THE_EMAIL_ON_YOUR_ACCOUNT", { BANK_ACCT: state.bankAcct || "0000", ADDR: pick.addr }),
          bankAddr(),
          true,
        );
      }
      state.bankEmail = pick.addr;
      bankMailTo(
        bank,
        L("BANKING_AND_EMAIL_ADDRESS_UPDATED"),
        L("BANKING_AND_THIS_IS_NOW_THE_EMAIL", { BANK: bank, BANK_ACCT: state.bankAcct || "0000" }),
        bankAddr(),
        true,
      );
      say(L("BANKING_AND_I_CHANGED_THE_EMAIL_ON", { BANK: bank, ADDR: pick.addr }));
      notice(
        L("BANKING_AND_EMAIL_UPDATED"),
        L("BANKING_AND_WILL_NOW_EMAIL", { BANK: bank, ADDR: pick.addr, VALUE: pick.hacked ? `<br><br>${FL_I18N.L("BANKING_AND_CAREFUL_YOU_RE_LOCKED_OUT")}` : "" }),
        openBank,
        true,
      );
    },
  });
}
function openBank() {
  if (isOldEra()) {
    return openBank1800();
  }
  if (state.bankLock) {
    return openBankLocked();
  }
  if (!bankOpen()) {
    return openBankApply();
  }
  const year = socYear();
  const bank = bankFor();
  const banks = BANKS.filter((row) => row[1] <= year && (!row[2] || year <= row[2]));
  sTitle.textContent = FL_I18N.L("MONEY_AND_BANK");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openAssets;
  const txs = state.bankTx || [];
  const usedIds = new Set(
    txs
      .filter((tx) => tx.y === year)
      .slice(-2)
      .map((acct) => acct.acct || "chk"),
  );
  const colors = {
    chk: "#6b7280",
    sav: "#4a8fa8",
    mm: "#8e7cc3",
    hys: "#2ea043",
  };
  const card = (acct, type) =>
    `<div class="bkc" data-acct="${acct}" style="border-left-color:${colors[type]}"><b>${acctLabel(acct)}</b><span>${FL_I18N.L("BANKING_AND_AVAILABLE_BALANCE")}</span><em>${usd(acctBal(acct))}</em>${usedIds.has(acct) ? `<i>${FL_I18N.L("BANKING_AND_TRANSACTIONS_PENDING")}</i>` : ""}</div>`;
  var acctMail;
  var uses;
  var last;
  sList.innerHTML = `<style>#screen .bkg{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px 12px}
        #screen .bkc{background:#fff;color:#1d2433;border-left:6px solid;border-radius:4px;padding:9px 10px;cursor:pointer;min-width:0;box-shadow:0 1px 2px rgba(0,0,0,.25)}
        #screen .bkc b{display:block;font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        #screen .bkc span{display:block;font-size:10.5px;color:#555;margin-top:6px}#screen .bkc em{display:block;font-style:normal;font-weight:700;font-size:15px;text-align:right;margin-top:-2px}
        #screen .bkc i{display:block;font-style:normal;font-size:10.5px;color:#c62828;margin-top:2px}
        .phone.dark #screen .bkc{background:#1f2b40;color:#e8eef6;box-shadow:0 0 0 1px #2c3b55}.phone.dark #screen .bkc span{color:#93a4bb}.phone.dark #screen .bkc i{color:#ff7a6b}</style><div class="row">${bankLogo(bankFile(bank))}<div class="t"><b>${bank}</b><span>${state.bankOpen === "custodial" ? L("BANKING_AND_CUSTODIAL_ACCOUNT_OPENED_BY_YOUR") : L("BANKING_AND_ACCOUNT_TAP_AN_ACCOUNT_FOR", { VALUE: 1 + accts().length, VALUE_2: accts().length ? "s" : "" })}</span></div></div>${state.bankOpen === "custodial" ? (state.age < 13 ? `<div class="row dis"><img src="emoji/1f46a.png"><div class="t"><b>${FL_I18N.L("BANKING_AND_MANAGED_BY_YOUR_PARENTS")}</b><span>${FL_I18N.L("BANKING_AND_YOU_CAN_WITHDRAW_DEPOSIT_AND")}</span></div></div>` : `<div class="row sm" id="bkOwn"><img src="emoji/1f4dd.png"><div class="t"><b>${FL_I18N.L("BANKING_AND_OPEN_YOUR_OWN_ACCOUNT")}</b><span>${FL_I18N.L("BANKING_AND_APPLY_AT_ANY_BANK_TO")}</span></div>${CHEV}</div>`) : ""}<div class="bkg">${card("chk", "chk")}${accts()
    .map((acct) => card(acct.num, acct.type))
    .join(
      "",
    )}</div>${activityRow(txs, "bkAct")}<div class="row sm" id="bkXfer"><img src="emoji/1f501.png"><div class="t"><b>${FL_I18N.L("MONEY_AND_TRANSFER_MONEY")}</b><span>${FL_I18N.L("BANKING_AND_BETWEEN_YOUR_CHECKING_AND_SAVINGS")}</span></div>${DOTS}</div><div class="row sm" id="bkNew"><img src="emoji/1f4dd.png"><div class="t"><b>${FL_I18N.L("MONEY_AND_OPEN_AN_ACCOUNT")}</b><span>${FL_I18N.L("BANKING_AND_SAVINGS_MONEY_MARKET_AND_MORE")}</span></div>${DOTS}</div><div class="row sm" id="bkOut"><img src="emoji/1f4b5.png"><div class="t"><b>${FL_I18N.L("MONEY_AND_WITHDRAW_CASH")}</b><span>${FL_I18N.L("BANKING_AND_CASH_ON_HAND", { USD: usd(state.cash || 0) })}</span></div>${DOTS}</div><div class="row sm" id="bkIn"><img src="emoji/1f3e6.png"><div class="t"><b>${FL_I18N.L("MONEY_AND_DEPOSIT_CASH")}</b><span>${FL_I18N.L("BANKING_AND_PUT_YOUR_CASH_BACK_IN")}</span></div>${DOTS}</div><div class="row sm" id="bkTax"><img src="emoji/1f9fe.png"><div class="t"><b>${FL_I18N.L("SPEND_EVENTS_TAXES")}</b><span>${(last = state.taxHistory || []).length ? L("BANKING_AND_PAID_IN_ALL_LAST_YEAR", { USD: usd(last.reduce((sum, item) => sum + (item.tax || 0), 0)), USD_2: usd(last[last.length - 1].tax || 0) }) : L("BANKING_AND_NO_TAXES_PAID_YET")}</span></div>${DOTS}</div><div class="row sm" id="bkPw"><img src="emoji/1f512.png"><div class="t"><b>${FL_I18N.L("BANKING_AND_PASSWORD_2")}</b><span>${(uses = pwReuse(bankPwOf(), "bank")), uses ? L("BANKING_AND_USED_ON_OTHER_ACCOUNT", { USES: uses, VALUE: uses > 1 ? "s" : "" }) : L("BANKING_AND_CHANGE_YOUR_ONLINE_BANKING_PASSWORD")}</span></div>${DOTS}</div><div class="row sm" id="bkMail"><img src="emoji/1f4e7.png"><div class="t"><b>${FL_I18N.L("BANKING_AND_ACCOUNT_EMAIL")}</b><span>${(acctMail = bankEmail()), acctMail ? `${acctMail.addr}${acctMail.hacked ? FL_I18N.L("BANKING_AND_LOCKED_OUT_2") : ""}` : L("BANKING_AND_NO_EMAIL_ON_FILE")}</span></div>${DOTS}</div>${state.bankHack && !state.bankHack.done ? `<div class="row sm" id="bkDispute"><img src="emoji/26a0-fe0f.png"><div class="t"><b style="color:#e2401f">${FL_I18N.L("BANKING_AND_DISPUTE_STOLEN_MONEY")}</b><span>${FL_I18N.L("BANKING_AND_WIRED_OUT_BY_HACKERS", { USD: usd(state.bankHack.amt) })}</span></div>${DOTS}</div>` : ""}<div class="sec">${FL_I18N.L("BANKING_AND_BANKS")}</div>${banks.map((pair) => `<div class="row${pair[0] === bank ? " dis" : ""}" data-bank="${pair[0]}">${bankLogo(pair[3])}<div class="t"><b>${pair[0]}${pair[0] === bank ? ` <em>${FL_I18N.L("BANKING_AND_YOUR_BANK")}</em>` : ""}</b><span>${pair[0] === bank ? L("BANKING_AND_YOUR_PAYCHECKS_GO_HERE") : L("BANKING_AND_MOVE_YOUR_MONEY_HERE")}</span></div>${pair[0] === bank ? "" : DOTS}</div>`).join("")}`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-acct]").forEach(
    (el) =>
      (el.onclick = () => {
        play("choice");
        const kind = el.dataset.acct;
        if (kind === "chk") {
          return activityCard(
            txs.filter((acct) => (acct.acct || "chk") === "chk"),
            acctLabel("chk"),
          );
        }
        openAcct(kind);
      }),
  );
  document.getElementById("bkAct").onclick = () => {
    play("choice");
    activityCard(txs, FL_I18N.L("BANKING_AND_ACTIVITY", { BANK: bank }));
  };
  document.getElementById("bkXfer").onclick = () => {
    play("choice");
    transferCard();
  };
  document.getElementById("bkPw").onclick = () => {
    play("choice");
    pwCard(
      bank,
      (pw) => {
        state.bankPw = pw;
        state.bankPwY = socYear();
        say(L("BANKING_AND_I_CHANGED_MY_PASSWORD", { BANK: bank }));
        notice(L("BANKING_AND_PASSWORD_CHANGED"), L("BANKING_AND_YOUR_ONLINE_BANKING_PASSWORD_IS", { BANK: bank }), openBank, true);
      },
      bankPwOf(),
      "bank",
    );
  };
  document.getElementById("bkMail").onclick = () => {
    play("choice");
    bankEmailCard();
  };
  const dispute = document.getElementById("bkDispute");
  if (dispute) {
    dispute.onclick = () => {
      play("choice");
      bankAppealCard();
    };
  }
  document.getElementById("bkTax").onclick = () => {
    play("choice");
    bankTaxCard();
  };
  document.getElementById("bkNew").onclick = () => {
    play("choice");
    openAcctCard();
  };
  const own = document.getElementById("bkOwn");
  if (own) {
    own.onclick = () => {
      play("choice");
      openBankApply();
    };
  }
  document.getElementById("bkOut").onclick = () => {
    play("choice");
    cashMoveCard(true, openBank);
  };
  document.getElementById("bkIn").onclick = () => {
    play("choice");
    cashMoveCard(false, openBank);
  };
  sList.querySelectorAll("[data-bank]").forEach(
    (el) =>
      (el.onclick = () => {
        const bankName = el.dataset.bank;
        if (bankName !== bank) {
          play("choice");
          if (state.age < 13) {
            return notice(L("JOBS_AND_TOO_YOUNG_2"), L("MONEY_AND_YOUR_PARENTS_HANDLE_YOUR_MONEY"), null, true);
          }
          socSelCard({
            icon: "emoji/1f3e6.png",
            title: bankName,
            tag: FL_I18N.L("JOBS_BANK"),
            lead: L("BANKING_AND_CLOSE_YOUR_ACCOUNTS_AND_MOVE", { BANK: bank, BANK_NAME: bankName, BANK_NAME_2: bankName }),
            btn: L("BANKING_AND_SWITCH_TO", { BANK_NAME: bankName }),
            onGo: () => {
              const from = bank;
              state.bank = bankName;
              state.bankAcct = String(rint(1000, 9999));
              bankMailTo(
                bankName,
                L("MONEY_AND_WELCOME_TO_2", { BANK_NAME: bankName }),
                L("BANKING_AND_YOUR_NEW_CHECKING_ACCOUNT_ENDING", { BANK_ACCT: state.bankAcct, USD: usd(state.money), FROM: from }),
                bankAddr(),
                true,
              );
              say(L("BANKING_AND_I_MOVED_MY_MONEY_FROM", { FROM: from, BANK_NAME: bankName }));
              notice(L("BANKING_AND_NEW_BANK"), L("BANKING_AND_YOUR_MONEY_IS_NOW_AT", { BANK_NAME: bankName }), openBank, true);
            },
          });
        }
      }),
  );
  screen.classList.add("open");
}
// =================================================================================================
// 2. 1800S BANKS AND PASSBOOKS
// =================================================================================================

const BANKS_1800 = () =>
  (state.country === "us"
    ? [
        [L("BANKING_AND_BANK_OF_NORTH_AMERICA"), 1781, 0, "commercial", 1.5],
        [L("BANKING_AND_BANK_OF_NEW_YORK"), 1784, 0, "commercial", 1.5],
        [L("BANKING_AND_BANK_OF_THE_UNITED_STATES"), 1791, 1811, "national", 2],
        [L("BANKING_AND_SECOND_BANK_OF_THE_UNITED"), 1816, 1836, "national", 2],
        [L("BANKING_AND_PHILADELPHIA_SAVING_FUND_SOCIETY"), 1816, 0, "savings", 4.5],
        [L("BANKING_AND_BANK_FOR_SAVINGS_IN_NEW"), 1819, 0, "savings", 5],
        [L("BANKING_AND_MERCHANTS_BANK"), 1803, 0, "commercial", 1.5],
        [L("BANKING_AND_WELLS_FARGO_COMPANY"), 1852, 0, "express", 1],
        [L("BANKING_AND_BOSTON_FIVE_CENTS_SAVINGS_BANK"), 1854, 0, "savings", 4],
        [L("BANKING_AND_FIRST_NATIONAL_BANK"), 1863, 0, "national", 2],
        [L("BANKING_AND_FREEDMAN_S_SAVINGS_BANK"), 1865, 1874, "savings", 5],
        [L("BANKING_AND_CHASE_NATIONAL_BANK"), 1877, 0, "national", 2],
      ]
    : [
        [L("BANKING_AND_BANK_OF_ENGLAND"), 1694, 0, "central", 0],
        [L("BANKING_AND_COUTTS_CO"), 1692, 0, "private", 1],
        [L("BANKING_AND_BARINGS_BANK"), 1762, 0, "merchant", 1.5],
        [L("BANKING_AND_LLOYDS_BANK"), 1765, 0, "commercial", 1.5],
        [L("BANKING_AND_TRUSTEE_SAVINGS_BANK"), 1810, 0, "savings", 3],
        [L("BANKING_AND_NATIONAL_PROVINCIAL_BANK"), 1833, 0, "commercial", 1.5],
        [L("BANKING_AND_MIDLAND_BANK"), 1836, 0, "commercial", 1.5],
        [L("BANKING_AND_OVEREND_GURNEY_CO"), 1800, 1866, "discount", 3],
        [L("BANKING_AND_POST_OFFICE_SAVINGS_BANK"), 1861, 0, "savings", 2.5],
      ]
  ).map(([name, from, to, kind, rate]) => ({
    name: name,
    from: from,
    to: to,
    kind: kind,
    rate: rate,
  }));
const BANK_KIND = {
  commercial: L("BANKING_AND_COMMERCIAL_BANK"),
  national: L("BANKING_AND_NATIONAL_BANK"),
  savings: L("BANKING_AND_SAVINGS_BANK"),
  express: L("BANKING_AND_EXPRESS_COMPANY_AND_BANK"),
  central: L("BANKING_AND_THE_NATION_S_CENTRAL_BANK"),
  private: L("BANKING_AND_PRIVATE_BANK_FOR_THE_WEALTHY"),
  merchant: L("BANKING_AND_MERCHANT_BANK"),
  discount: L("BANKING_AND_DISCOUNT_HOUSE"),
};
const BANK_RISK = {
  commercial: 0.3,
  national: 0.2,
  savings: 0.15,
  express: 0.3,
  central: 0,
  private: 0.1,
  merchant: 0.25,
  discount: 0.35,
};
const BANK_PANICS = () =>
  state.country === "us"
    ? {
        1819: L("BANKING_AND_THE_PANIC_OF_1819"),
        1837: L("BANKING_AND_THE_PANIC_OF_1837"),
        1857: L("BANKING_AND_THE_PANIC_OF_1857"),
        1873: L("BANKING_AND_THE_PANIC_OF_1873"),
        1884: L("BANKING_AND_THE_PANIC_OF_1884"),
        1893: L("BANKING_AND_THE_PANIC_OF_1893"),
      }
    : {
        1825: L("BANKING_AND_THE_PANIC_OF_1825"),
        1847: L("BANKING_AND_THE_PANIC_OF_1847"),
        1857: L("BANKING_AND_THE_PANIC_OF_1857"),
        1866: L("BANKING_AND_THE_COLLAPSE_OF_OVEREND_GURNEY"),
        1878: L("BANKING_AND_THE_CITY_OF_GLASGOW_BANK"),
        1890: L("BANKING_AND_THE_BARING_CRISIS"),
      };
const yearOld = () => state.birthYear + state.age;
const banksOpen1800 = () =>
  BANKS_1800().filter((row) => yearOld() >= row.from && (!row.to || yearOld() < row.to));
const myBank1800 = () => {
  const banks = BANKS_1800();
  const bank = banks.find((row) => row.name === state.bank);
  if (!bank || yearOld() < bank.from || (bank.to && yearOld() >= bank.to)) {
    const savings = banksOpen1800().filter((row) => row.kind === "savings" || row.kind === "commercial");
    state.bank = pickR(savings.length ? savings : banksOpen1800()).name;
  }
  return banks.find((row) => row.name === state.bank);
};
const bankMin1800 = (row) =>
  row.kind === "private" || row.kind === "central"
    ? eraCash(1000)
    : row.kind === "merchant"
      ? eraCash(500)
      : 0;
function openBank1800() {
  const bank = myBank1800();
  const age = yearOld();
  const loan = state.bankLoan1800;
  const young = state.age < 13;
  sTitle.textContent = FL_I18N.L("MONEY_AND_BANK");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openAssets;
  const txs = (state.bankTx || []).filter((tx) => tx.amt);
  sList.innerHTML = `<div class="row"><img src="emoji/1f3e6.png" alt=""><div class="t"><b>${bank.name}</b><span>${FL_I18N.L("BANKING_AND_FOUNDED", { BANK_KIND: BANK_KIND[bank.kind], FROM: bank.from })}</span></div></div><div class="row" id="bk8Book"><img src="emoji/1f4d4.png" alt=""><div class="t"><b>${FL_I18N.L("BANKING_AND_PASSBOOK_SAVINGS", { USD: usd(state.money) })}</b><span>${FL_I18N.L("BANKING_AND_ENTR_IN_THE_PASSBOOK", { L: bank.rate ? L("BANKING_AND_PAYS_INTEREST_A_YEAR", { RATE: bank.rate }) : L("BANKING_AND_PAYS_NO_INTEREST_ON_DEPOSITS"), LENGTH: txs.length, VALUE: txs.length === 1 ? "y" : "ies" })}</span></div>${CHEV}</div>${young ? `<div class="row dis"><img src="emoji/1f46a.png" alt=""><div class="t"><b>${FL_I18N.L("BANKING_AND_KEPT_BY_YOUR_PARENTS")}</b><span>${FL_I18N.L("BANKING_AND_YOUR_PARENTS_HOLD_YOUR_PASSBOOK")}</span></div></div>` : `<div class="sec">${FL_I18N.L("BANKING_AND_THE_TELLER_S_WINDOW_OPEN")}</div><div class="row sm" id="bk8In"><img src="emoji/1fa99.png" alt=""><div class="t"><b>${FL_I18N.L("MONEY_AND_DEPOSIT_CASH")}</b><span>${FL_I18N.L("BANKING_AND_HAND_COINS_AND_NOTES_TO")}</span></div>${DOTS}</div><div class="row sm" id="bk8Out"><img src="emoji/1f4b5.png" alt=""><div class="t"><b>${FL_I18N.L("MONEY_AND_WITHDRAW_CASH")}</b><span>${FL_I18N.L("BANKING_AND_DRAW_MONEY_FROM_YOUR_PASSBOOK")}</span></div>${DOTS}</div><div class="row sm dis"><img src="emoji/1f3e0.png" alt=""><div class="t"><b>${FL_I18N.L("BANKING_AND_CASH_KEPT_AT_HOME", { USD: usd(state.cash || 0) })}</b><span>${FL_I18N.L("BANKING_AND_HIDDEN_UNDER_THE_FLOORBOARDS_THIEVES")}</span></div></div><div class="sec">${FL_I18N.L("BANKING_AND_THE_BANKER_S_OFFICE")}</div><div class="row sm" id="bk8Loan"><img src="emoji/1f4dc.png" alt=""><div class="t"><b>${loan ? L("BANKING_AND_LOAN_OWED", { USD: usd(loan.left) }) : L("BANKING_AND_ASK_THE_BANKER_FOR_A")}</b><span>${loan ? L("BANKING_AND_DUE_EACH_YEAR_YEAR_LEFT", { USD: usd(loan.pay), YRS: loan.yrs, VALUE: loan.yrs === 1 ? "" : "s" }) : L("BANKING_AND_BORROW_AGAINST_YOUR_WAGES_OR")}</span></div>${DOTS}</div>`}<div class="row sm dis"><img src="emoji/26a0-fe0f.png" alt=""><div class="t"><b>${FL_I18N.L("BANKING_AND_NO_ONE_GUARANTEES_YOUR_DEPOSITS")}</b><span>${FL_I18N.L("BANKING_AND_IF_FAILS_IN_A_PANIC", { NAME: bank.name })}</span></div></div><div class="sec">${FL_I18N.L("BANKING_AND_BANKS_IN", { AGE: age })}</div>${banksOpen1800()
    .map(
      (row) =>
        `<div class="row${row.name === bank.name ? " dis" : ""}" data-b8="${row.name}"><img src="emoji/1f3e6.png" alt=""><div class="t"><b>${row.name}${row.name === bank.name ? ` <em>${FL_I18N.L("BANKING_AND_YOUR_BANK")}</em>` : ""}</b><span>${BANK_KIND[row.kind]} · ${row.rate ? FL_I18N.L("BANKING_AND_INTEREST", { RATE: row.rate }) : L("BANKING_AND_NO_INTEREST")}${bankMin1800(row) ? FL_I18N.L("BANKING_AND_ONLY_TAKES_CLIENTS_WITH_OR", { USD: usd(bankMin1800(row)) }) : ""}</span></div>${row.name === bank.name ? "" : DOTS}</div>`,
    )
    .join("")}`;
  sList.scrollTop = 0;
  document.getElementById("bk8Book").onclick = () => {
    play("choice");
    passbookCard(bank, txs);
  };
  const bindButton = (id, show) => {
    const el = document.getElementById(id);
    if (el) {
      el.onclick = () => {
        play("choice");
        show();
      };
    }
  };
  bindButton("bk8In", () => cashMoveCard(false, openBank1800));
  bindButton("bk8Out", () => cashMoveCard(true, openBank1800));
  bindButton("bk8Loan", () => (state.bankLoan1800 ? loanCard1800() : askLoan1800()));
  sList.querySelectorAll("[data-b8]").forEach(
    (el) =>
      (el.onclick = () => {
        const target = BANKS_1800().find((row) => row.name === el.dataset.b8);
        if (target && target.name !== bank.name) {
          play("choice");
          if (young) {
            return notice(
              L("JOBS_AND_TOO_YOUNG_2"),
              L("BANKING_AND_YOUR_PARENTS_DECIDE_WHERE_YOUR"),
              null,
              true,
            );
          } else if (state.money < bankMin1800(target)) {
            return notice(
              L("JOBS_AND_TURNED_AWAY"),
              L("BANKING_AND_ONLY_TAKES_CLIENTS_WITH_AT", { NAME: target.name, USD: usd(bankMin1800(target)) }),
              null,
              true,
            );
          } else {
            jCard({
              tag: FL_I18N.L("JOBS_BANK"),
              iconSrc: "emoji/1f3e6.png",
              title: target.name,
              close: true,
              lead: L("BANKING_AND_CLOSE_YOUR_PASSBOOK_AT_CARRY", { NAME: bank.name, USD: usd(state.money), NAME_2: target.name }),
              rows: [
                [FL_I18N.L("BANKING_AND_KIND"), BANK_KIND[target.kind]],
                [FL_I18N.L("BANKING_AND_FOUNDED_2"), target.from],
                [FL_I18N.L("MONEY_AND_INTEREST"), target.rate ? FL_I18N.L("BANKING_AND_A_YEAR", { RATE: target.rate }) : FL_I18N.L("JOBS_NONE")],
              ],
              choices: [
                [
                  L("BANKING_AND_MOVE_TO", { NAME: target.name }),
                  () => {
                    const name = bank.name;
                    state.bank = target.name;
                    say(L("BANKING_AND_I_CLOSED_MY_PASSBOOK_AT", { NAME: name, NAME_2: target.name }));
                    notice(
                      L("BANKING_AND_NEW_PASSBOOK"),
                      L("BANKING_AND_YOUR_SAVINGS_ARE_NOW_KEPT", { NAME: target.name }),
                      openBank1800,
                      true,
                    );
                  },
                ],
              ],
            });
            return;
          }
        }
      }),
  );
  screen.classList.add("open");
}
function passbookCard(bank, txs) {
  const rows = txs
    .slice(-14)
    .reverse()
    .map((tx) => [
      `${tx.y} · ${tx.amt > 0 ? FL_I18N.L("MONEY_AND_DEPOSIT_2") : FL_I18N.L("BANKING_AND_WITHDRAWAL")}`,
      `${tx.amt > 0 ? "" : "−"}${usd(Math.abs(tx.amt))}`,
    ]);
  jCard({
    tag: bank.name,
    iconSrc: "emoji/1f4d4.png",
    title: L("BANKING_AND_YOUR_PASSBOOK"),
    close: true,
    lead:
      FL_I18N.L("BANKING_AND_THE_CLERK_WRITES_EVERY_DEPOSIT") +
      (bank.rate ? L("BANKING_AND_INTEREST_IS_ADDED_ONCE_A") : ""),
    rows: [
      [FL_I18N.L("MONEY_AND_BALANCE_2"), usd(state.money)],
      ...(state.bankInt1800 ? [[L("BANKING_AND_INTEREST_LAST_YEAR"), usd(state.bankInt1800)]] : []),
      ...(rows.length ? rows : [[FL_I18N.L("BANKING_AND_ENTRIES"), L("BANKING_AND_NONE_YET")]]),
    ],
    ok: () => {},
  });
}
// =================================================================================================
// 3. 1800S LOANS
// =================================================================================================

function askLoan1800() {
  if (state.age < 21) {
    return notice(L("JOBS_AND_TOO_YOUNG_2"), L("BANKING_AND_THE_BANKER_WON_T_LEND"), null, true);
  }
  const oldProps = (state.props || []).filter((prop) => prop.old);
  const hasJob = state.job && state.job.pay > 0;
  const bank = myBank1800();
  if (!hasJob && !oldProps.length) {
    return notice(
      L("BANKING_AND_LOAN_REFUSED"),
      L("BANKING_AND_THE_BANKER_AT_LOOKS_YOU", { NAME: bank.name }),
      null,
      true,
    );
  }
  const base = Math.max(
    hasJob ? state.job.pay * 0.8 : 0,
    oldProps.reduce((sum, prop) => sum + prop.price, 0) * 0.5,
  );
  const rate = state.country === "us" ? 6 : 5;
  const amounts = [0.25, 0.5, 1]
    .map((share) => cents(base * share))
    .filter((amt, index, list) => amt >= 0.5 && list.indexOf(amt) === index);
  if (!amounts.length) {
    return notice(L("BANKING_AND_LOAN_REFUSED"), L("BANKING_AND_THE_BANKER_SAYS_YOUR_SECURITY"), null, true);
  }
  jCard({
    tag: bank.name,
    iconSrc: "emoji/1f4dc.png",
    title: L("BANKING_AND_A_LOAN_FROM_THE_BANKER"),
    close: true,
    lead: L("BANKING_AND_THE_BANKER_WILL_LEND_AGAINST", { VALUE: oldProps.length ? "property" : "wages", RATE: rate, VALUE_2: oldProps.length ? L("BANKING_AND_MISS_YOUR_PAYMENTS_AND_THE") : L("BANKING_AND_MISS_YOUR_PAYMENTS_AND_THE_2") }),
    rows: [
      [FL_I18N.L("MONEY_AND_INTEREST"), FL_I18N.L("BANKING_AND_A_YEAR", { RATE: rate })],
      [FL_I18N.L("BANKING_AND_TERM"), "5 years"],
    ],
    choices: amounts.map((amt) => [
      FL_I18N.L("BANKING_AND_BORROW", { USD: usd(amt) }),
      () => {
        const owed = cents(amt * (1 + (rate / 100) * 5));
        const yearly = cents(owed / 5);
        state.bankLoan1800 = {
          amt: amt,
          left: owed,
          pay: yearly,
          yrs: 5,
          missed: 0,
          bank: bank.name,
        };
        state.money = cents(state.money + amt);
        renderStats();
        say(L("BANKING_AND_I_BORROWED_FROM", { USD: usd(amt), NAME: bank.name }));
        notice(
          L("BANKING_AND_LOAN_GRANTED"),
          L("BANKING_AND_LENT_YOU_YOU_LL_REPAY", { NAME: bank.name, USD: usd(amt), USD_2: usd(yearly) }),
          openBank1800,
          true,
        );
      },
    ]),
  });
}
function loanCard1800() {
  const loan = state.bankLoan1800;
  jCard({
    tag: loan.bank,
    iconSrc: "emoji/1f4dc.png",
    title: L("BANKING_AND_YOUR_LOAN"),
    close: true,
    lead: L("BANKING_AND_YOU_BORROWED_FROM", { USD: usd(loan.amt), BANK: loan.bank }),
    rows: [
      [L("BANKING_AND_STILL_OWED"), usd(loan.left)],
      [L("BANKING_AND_YEARLY_PAYMENT"), usd(loan.pay)],
      [L("BANKING_AND_YEARS_LEFT"), loan.yrs],
      [FL_I18N.L("SETUP_AND_SAVINGS"), usd(state.money)],
    ],
    choices: [
      [
        L("BANKING_AND_PAY_IT_ALL_OFF", { USD: usd(loan.left) }),
        () => {
          if (state.money < loan.left) {
            return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("BANKING_AND_YOU_NEED_TO_CLEAR_THE", { USD: usd(loan.left) }), null, true);
          }
          state.money = cents(state.money - loan.left);
          state.bankLoan1800 = null;
          renderStats();
          say(L("BANKING_AND_I_PAID_OFF_MY_LOAN", { BANK: loan.bank }));
          notice(L("HOUSING_CARS_PAID_OFF"), L("BANKING_AND_THE_BANKER_STAMPS_YOUR_LOAN"), openBank1800, true);
        },
      ],
    ],
  });
}
// =================================================================================================
// 4. PAY APPS
// =================================================================================================

function openPayApps() {
  const year = socYear();
  const paid = (state.payApps ||= {});
  sTitle.textContent = L("BANKING_AND_PAYMENT_APPS");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openAssets;
  const makeRow = (app) => {
    const link = paid[app.id];
    const ready = year >= app.y;
    return `<div class="row${ready ? "" : " dis"}" ${ready ? `data-app="${app.id}"` : ""}>${bankLogo(app.logo, "1f4b3")}<div class="t"><b>${appName(app)}</b>${ready ? `<span>${link ? L("BANKING_AND_LINKED_TO_SINCE", { BANK_FOR: bankFor(), SINCE: link.since }) : L("BANKING_AND_LINK_IT_TO_YOUR_BANK")}</span>` : ""}</div>${ready ? (link ? CHEV : DOTS) : ""}</div>`;
  };
  const linked = PAY_APPS.filter((app) => paid[app.id]);
  const unlinked = PAY_APPS.filter((app) => !paid[app.id]);
  sList.innerHTML =
    (linked.length ? `<div class="sec">${FL_I18N.L("BANKING_AND_YOUR_APPS")}</div>` + linked.map(makeRow).join("") : "") +
    `<div class="sec">${FL_I18N.L("MONEY_AND_AVAILABLE")}</div>` +
    unlinked.map(makeRow).join("");
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-app]").forEach(
    (el) =>
      (el.onclick = () => {
        play("choice");
        const payApp = PAY_APPS.find((app) => app.id === el.dataset.app);
        if (paid[payApp.id]) {
          return openPayApp(payApp);
        } else if (state.age < payApp.age) {
          return notice(L("JOBS_AND_TOO_YOUNG_2"), L("BANKING_AND_YOU_NEED_TO_BE_TO", { AGE: payApp.age, APP_NAME: appName(payApp) }), null, true);
        } else if (bankOpen()) {
          socSelCard({
            icon: "emoji/1f4b3.png",
            title: appName(payApp),
            tag: L("BANKING_AND_PAYMENT_APPS_2"),
            lead: L("BANKING_AND_SIGN_UP_FOR_AND_LINK", { APP_NAME: appName(payApp), BANK_FOR: bankFor() }),
            btn: L("BANKING_AND_LINK_MY_BANK"),
            onGo: () => {
              paid[payApp.id] = {
                since: year,
              };
              if ((state.emails || [])[0]) {
                mailTo(
                  state.emails[0].addr,
                  appName(payApp),
                  L("BANKING_AND_WELCOME_TO", { APP_NAME: appName(payApp) }),
                  L("BANKING_AND_YOUR_ACCOUNT_IS_LINKED_YOU", { BANK_FOR: bankFor() }),
                  null,
                  true,
                );
              }
              say(L("BANKING_AND_I_SIGNED_UP_FOR", { APP_NAME: appName(payApp) }));
              notice(
                FL_I18N.L("BANKING_AND_LINKED"),
                L("BANKING_AND_IS_LINKED_TO_YOUR_ACCOUNT", { APP_NAME: appName(payApp), BANK_FOR: bankFor() }),
                openPayApps,
                true,
              );
            },
          });
          return;
        } else {
          return notice(
            L("MONEY_AND_NO_BANK_ACCOUNT"),
            L("BANKING_AND_NEEDS_A_BANK_ACCOUNT_TO", { APP_NAME: appName(payApp) }),
            null,
            true,
          );
        }
      }),
  );
  screen.classList.add("open");
}
function openPayApp(app) {
  sTitle.textContent = appName(app).toUpperCase();
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openPayApps;
  const txs = (state.bankTx || []).filter((tx) => tx.app === app.id);
  sList.innerHTML = `<div class="row">${bankLogo(app.logo, "1f4b3")}<div class="t"><b>${appName(app)}</b><span>${FL_I18N.L("BANKING_AND_LINKED_TO_SINCE", { BANK_FOR: bankFor(), SINCE: state.payApps[app.id].since })}</span></div></div>${activityRow(txs, "appAct")}<div class="sec">${FL_I18N.L("MONEY_AND_ACCOUNT_3")}</div><div class="row sm" id="appUnlink"><img src="${socIcon("delete")}"><div class="t"><b>${FL_I18N.L("BANKING_AND_DELETE")}</b><span>${FL_I18N.L("BANKING_AND_UNLINK_AND_DELETE_YOUR_ACCOUNT", { APP_NAME: appName(app) })}</span></div>${DOTS}</div>`;
  sList.scrollTop = 0;
  document.getElementById("appAct").onclick = () => {
    play("choice");
    activityCard(txs, FL_I18N.L("BANKING_AND_ACTIVITY_2", { APP_NAME: appName(app) }));
  };
  document.getElementById("appUnlink").onclick = () => {
    play("choice");
    delete state.payApps[app.id];
    say(L("BANKING_AND_I_DELETED_MY_ACCOUNT", { APP_NAME: appName(app) }));
    notice(FL_I18N.L("BANKING_AND_DELETED"), L("BANKING_AND_YOU_DELETED_YOUR_ACCOUNT", { APP_NAME: appName(app) }), openPayApps, true);
  };
  screen.classList.add("open");
}
// =================================================================================================
// 5. YEARLY MAIL FROM SIGN-UPS
// =================================================================================================

function addressMailYear() {
  const year = socYear();
  if (!(state.emails || []).length || !window.EMAIL_SIGNUPS) {
    return;
  }
  const makeName = () => `${uname(chance(0.5) ? "m" : "f")} ${ulast(state.country)}`;
  for (const acct of state.emails) {
    const user = acct.addr.split("@")[0].toLowerCase();
    const age = Math.max(0, year - (SOC_LAUNCH[acct.prov] || 2000));
    const ranked = wordRank(user) != null;
    if (ranked || user.length <= 4 || BIG_BRANDS.has(user) || BRANDS.has(user)) {
      const rarity = ranked ? 1 - wordRank(user) / RANK_MAX : 1;
      const count = Math.round(Math.min(25, (1 + age) * (1 + rarity * 3)) * (0.5 + Math.random()));
      for (let k = 0; k < count; k++) {
        const fullName = makeName();
        if (chance(0.55)) {
          const signups = window.EMAIL_SIGNUPS.filter((row) => row[0] <= year);
          if (!signups.length) {
            continue;
          }
          const [, svc, subject, body] = pickR(signups);
          mailTo(
            acct.addr,
            svc,
            subject.replace(/\{name\}/g, fullName.split(" ")[0]),
            body.replace(/\{name\}/g, fullName),
            serviceAddr(svc),
          );
          const handle =
            strangerAcct(acct, svc, fullName) || strangerHandle(platOf(svc), ...fullName.split(" "));
          (acct.linked ||= []).push({
            svc: svc,
            who: fullName,
            y: year,
            user: handle,
          });
          acct.linked = acct.linked.slice(-200);
        } else {
          const [missSubj, missBody] = pickR(window.EMAIL_MISSENT);
          const who = uname(chance(0.5) ? "m" : "f");
          mailTo(
            acct.addr,
            fullName,
            missSubj,
            missBody.replace(/\{other\}/g, who).replace(/\{name\}/g, fullName.split(" ")[0]),
            personAddr(fullName, "rand"),
          );
        }
      }
    }
    if (BAD_WORDS.test(user)) {
      for (let tries = rint(3, 12); tries > 0; tries--) {
        const [badSubj, badBody] = pickR(window.EMAIL_BADADDR);
        const sender = makeName();
        mailTo(acct.addr, sender, badSubj, badBody, personAddr(sender, "rand"));
      }
    }
    const celeb = celebOf(user);
    if (celeb) {
      for (let fanLeft = Math.min(40, rint(5, 15) + (year - celeb.year) * 2); fanLeft > 0; fanLeft--) {
        const [fanSubj, fanBody] = pickR(window.EMAIL_FAN);
        const fanSender = makeName();
        mailTo(
          acct.addr,
          fanSender,
          fanSubj.replace(/\{celeb\}/g, celeb.name),
          fanBody.replace(/\{celeb\}/g, celeb.name),
          personAddr(fanSender, "rand"),
        );
      }
    }
  }
}
// =================================================================================================
// 6. STRANGER ACCOUNTS AND HANDLES
// =================================================================================================

function strangerAcct(acct, svc, name) {
  const social = SOCIALS.find((row) => row[1].toLowerCase() === String(svc).toLowerCase());
  if (!social) {
    return;
  }
  const plat = social[0];
  if (!socLive(plat)) {
    return;
  }
  const taken = Object.keys(state.social).filter((key) => state.social[key].stranger);
  if (taken.length >= 12 || taken.filter((id) => socBase(id) === plat).length >= 2) {
    return;
  }
  let suffix = 2;
  while (state.social[`${plat}~${suffix}`]) {
    suffix++;
  }
  const handle = `${plat}~${suffix}`;
  const [lowerParts, parts = ""] = name.split(" ");
  const year = socYear();
  state.social[handle] = {
    subs: notSocial(plat) ? 0 : rint(0, 300),
    fake: 0,
    posts: rint(0, 60),
    views: 0,
    years: 0,
    momentum: 0,
    postsYear: 0,
    viewsYear: 0,
    monet: false,
    verified: false,
    banned: false,
    appealAt: 0,
    buysYear: 0,
    botYears: [],
    stranger: name,
    email: acct.addr,
    pw: chance(0.6) ? `${lowerParts.toLowerCase()}${rint(1, 9999)}` : uniquePw(),
    pwY: year,
    handle: strangerHandle(plat, lowerParts, parts),
  };
  if (notSocial(plat)) {
    const plan = subPlan(plat);
    state.social[handle].nf = {
      on: true,
      since: year,
      plan: plan.id,
      price: plan.price,
    };
  }
  return state.social[handle].handle;
}
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || !isOldEra()) {
    return;
  }
  const age = yearOld();
  const bank = myBank1800();
  if (bank.rate && state.money > 0) {
    const interest = cents((state.money * bank.rate) / 100);
    state.bankInt1800 = interest;
    if (interest >= 0.01) {
      state.money = cents(state.money + interest);
      if (state.age >= 13) {
        say(L("BANKING_AND_MY_SAVINGS_AT_EARNED_IN", { NAME: bank.name, USD: usd(interest) }));
      }
    }
  }
  if ((state.cash || 0) > eraCash(20) && chance(0.04)) {
    const stolen = cents(state.cash * (0.3 + Math.random() * 0.7));
    state.cash = cents(state.cash - stolen);
    say(
      chance(0.5)
        ? L("BANKING_AND_A_THIEF_BROKE_IN_AND", { USD: usd(stolen) })
        : L("BANKING_AND_A_FIRE_AT_HOME_BURNED", { USD: usd(stolen) }),
    );
  }
  const loan = state.bankLoan1800;
  if (loan) {
    if (state.money >= loan.pay) {
      state.money = cents(state.money - loan.pay);
      loan.left = cents(Math.max(0, loan.left - loan.pay));
      loan.yrs--;
      loan.missed = 0;
      if (loan.yrs <= 0 || loan.left <= 0) {
        state.bankLoan1800 = null;
        say(L("BANKING_AND_I_MADE_THE_LAST_PAYMENT", { BANK: loan.bank }));
      }
    } else if (++loan.missed >= 2) {
      const oldProp = (state.props || []).find((prop) => prop.old);
      state.bankLoan1800 = null;
      state.respect = clamp((state.respect ?? 40) - 6);
      if (oldProp) {
        state.props.splice(state.props.indexOf(oldProp), 1);
        say(L("BANKING_AND_FORECLOSED_ON_MY_BECAUSE_I", { BANK: loan.bank, TO_LOWER_CASE: oldProp.name.toLowerCase() }));
        queuePopup(() =>
          notice(
            FL_I18N.L("BANKING_AND_FORECLOSED"),
            L("BANKING_AND_TOOK_YOUR_AT_TO_COVER", { BANK: loan.bank, TO_LOWER_CASE: oldProp.name.toLowerCase(), ADDR: oldProp.addr }),
            null,
            true,
          ),
        );
      } else {
        const money = state.money;
        state.money = 0;
        say(L("BANKING_AND_TOOK_ME_TO_COURT_OVER", { BANK: loan.bank }));
        queuePopup(() =>
          notice(
            L("BANKING_AND_TAKEN_TO_COURT"),
            L("BANKING_AND_THE_COURT_ORDERED_YOUR_SAVINGS", { USD: usd(money), BANK: loan.bank }),
            null,
            true,
          ),
        );
      }
    } else {
      say(L("BANKING_AND_I_COULDN_T_MAKE_MY", { BANK: loan.bank }));
    }
  }
  const found = BANKS_1800().find((row) => row.name === state.bank && row.to && age >= row.to);
  if (found && state.money > 0) {
    const loss =
      found.name === "Freedman's Savings Bank" ? 0.4 : found.name === "Overend, Gurney & Co" ? 0.75 : 0;
    const lost = cents(state.money * loss);
    state.money = cents(state.money - lost);
    const bankName = found.name;
    state.bank = null;
    const myBank = myBank1800();
    say(
      loss
        ? L("BANKING_AND_COLLAPSED_AND_I_LOST_OF", { BANK_NAME: bankName, USD: usd(lost) })
        : L("BANKING_AND_CLOSED_ITS_DOORS_AND_MY", { BANK_NAME: bankName, NAME: myBank.name }),
    );
    queuePopup(() =>
      notice(
        loss ? L("BANKING_AND_BANK_FAILED") : L("BANKING_AND_BANK_CLOSED"),
        loss
          ? L("BANKING_AND_HAS_FAILED_YOU_LOST_OF", { BANK_NAME: bankName, USD: usd(lost), NAME: myBank.name })
          : L("BANKING_AND_HAS_CLOSED_YOUR_PASSBOOK_SAVINGS", { BANK_NAME: bankName, NAME: myBank.name }),
        null,
        true,
      ),
    );
  }
  const panic = BANK_PANICS()[age];
  const seen = (state.panicSeen ||= {});
  if (panic && !seen[age] && state.money > eraCash(1) && state.age >= 13 && (!found || !(state.money <= 0))) {
    seen[age] = true;
    const cur = myBank1800();
    queuePopup(() =>
      jCard({
        tag: L("BANKING_AND_BANK_PANIC"),
        iconSrc: "emoji/1f3e6.png",
        title: L("BANKING_AND_RUN_ON_THE_BANK"),
        lead: L("BANKING_AND_IT_S_CROWDS_ARE_LINING", { PANIC: panic, NAME: cur.name, USD: usd(state.money) }),
        choices: [
          [
            L("BANKING_AND_JOIN_THE_LINE_AND_WITHDRAW"),
            () => {
              const wipedOut = chance(0.6);
              const taken = wipedOut ? state.money : cents(state.money * (0.3 + Math.random() * 0.4));
              const left = cents(state.money - taken);
              state.money = 0;
              state.cash = cents((state.cash || 0) + taken);
              renderStats();
              say(
                wipedOut
                  ? L("BANKING_AND_I_STOOD_IN_LINE_DURING", { PANIC: panic, USD: usd(taken), NAME: cur.name })
                  : L("BANKING_AND_I_ONLY_GOT_OUT_OF", { USD: usd(taken), NAME: cur.name, PANIC: panic, USD_2: usd(left) }),
              );
              notice(
                wipedOut ? L("BANKING_AND_GOT_IT_OUT") : L("BANKING_AND_DOORS_CLOSED"),
                wipedOut
                  ? L("BANKING_AND_YOU_PUSHED_TO_THE_FRONT", { USD: usd(taken) })
                  : L("BANKING_AND_THE_BANK_RAN_OUT_OF", { USD: usd(taken) }),
                null,
                true,
              );
            },
          ],
          [
            L("BANKING_AND_TRUST_THE_BANK"),
            () => {
              if (!chance(BANK_RISK[cur.kind] || 0.2)) {
                say(L("BANKING_AND_I_TRUSTED_DURING_AND_IT", { NAME: cur.name, PANIC: panic }));
                return notice(
                  L("BANKING_AND_IT_HELD"),
                  L("BANKING_AND_WEATHERED_THE_PANIC_YOUR_SAVINGS", { NAME: cur.name }),
                  null,
                  true,
                );
              }
              const cut = cents(state.money * (0.4 + Math.random() * 0.6));
              state.money = cents(state.money - cut);
              renderStats();
              state.stats.Happiness = clamp(state.stats.Happiness - 10);
              say(L("BANKING_AND_FAILED_DURING_AND_I_LOST", { NAME: cur.name, PANIC: panic, USD: usd(cut) }));
              notice(
                L("BANKING_AND_THE_BANK_FAILED"),
                L("BANKING_AND_SUSPENDED_PAYMENTS_AND_NEVER_FULLY", { NAME: cur.name, USD: usd(cut) }),
                null,
                true,
              );
            },
          ],
        ],
      }),
    );
  }
});
const GAMEY_SVC = /fortnite|xbox|playstation|steam|minecraft|roblox|runescape|club penguin|epic games/i;
const platOf = (handle) => {
  const hit = SOCIALS.find((row) => row[1].toLowerCase() === String(handle).toLowerCase());
  if (hit) {
    return hit[0];
  } else if (GAMEY_SVC.test(handle)) {
    return "steam";
  } else {
    return "other";
  }
};
function strangerHandle(plat, first, last) {
  const head = cleanHandle(first) || "user";
  const tail = cleanHandle(last);
  const num = rint(1, 99);
  const tags = window.GAMERTAGS || [];
  const taken = new Set(
    Object.keys(state.social)
      .filter((other) => socBase(other) === plat)
      .map((key) => String(state.social[key].handle || "").toLowerCase()),
  );
  const age = Math.max(0, socYear() - (SOC_LAUNCH[plat] || socYear() - 5));
  const odds = age <= 1 ? 0.45 : age <= 3 ? 0.25 : age <= 6 ? 0.08 : 0.02;
  const words = [...WORD_RANK.keys()].slice(0, 4000).filter((w) => w.length >= 3 && w.length <= 10);
  for (let tries = 0; tries < 8; tries++) {
    const word =
      words.length && chance(odds)
        ? pickR(words)
        : tags.length && chance(GAMING.has(plat) ? 0.65 : 0.3)
          ? pickR(tags).slice(0, 15)
          : pickR([
              `${head}${tail}${num}`,
              `${head}_${tail}`,
              `${head}.${tail}`,
              `${head}${rint(1, 9999)}`,
              `xX${head}Xx`,
              `${head}${tail.slice(0, 1)}${rint(80, 99)}`,
              `its${head}`,
              `${head[0]}${tail}${num}`,
            ]).slice(0, 15);
    if (!taken.has(word.toLowerCase())) {
      return word;
    }
  }
  return `${head.slice(0, 10)}${rint(1000, 9999)}`;
}
// =================================================================================================
// 7. SCAMS
// =================================================================================================

function scamYear() {
  const scams = window.EMAIL_SCAM;
  const mail = (state.emails || [])[0];
  if (!scams || !mail || !window.INVEST) {
    return;
  }
  const worth = window.INVEST.cryptoWorth ? window.INVEST.cryptoWorth() : 0;
  const big = worth >= localPrice(10000);
  if (!state.cryptoEarly && !big) {
    return;
  }
  const count = Math.min(
    40,
    rint(3, 8) +
      (big ? Math.round(Math.log10(worth / localPrice(10000) + 1) * 10) : 0) +
      (state.cryptoEarly ? rint(2, 6) : 0),
  );
  const coins = [FL_I18N.L("BANKING_AND_BITCOIN"), FL_I18N.L("BANKING_AND_ETHEREUM"), "BTC", "ETH", FL_I18N.L("BANKING_AND_SOLANA"), FL_I18N.L("BANKING_AND_DOGECOIN")];
  for (let k = 0; k < count; k++) {
    const [template, coin, label] = pickR(scams);
    const body = template.replace(/\{name\}/g, () => uname(chance(0.5) ? "m" : "f"));
    const fill = (text) =>
      text
        .replace(/\{coin\}/g, pickR(coins))
        .replace(/\{amt\}/g, usd(localPrice(rint(2, 900) * 100)))
        .replace(/\{name\}/g, body);
    mailTo(
      mail.addr,
      body,
      fill(coin),
      fill(label),
      template === "{name}" ? personAddr(body, "rand") : serviceAddr("free " + body),
    );
  }
}
// =================================================================================================
// 8. YEARLY EMAILS: WORK, FRIENDS, RECAPS AND USERNAME SALES
// =================================================================================================

function emailYear() {
  const pool = window.EMAIL_POOL;
  if (!pool || isOldEra() || !(state.emails || []).length) {
    return;
  }
  const year = socYear();
  const years = Object.keys(pool)
    .map(Number)
    .filter((y) => y <= year)
    .pop();
  if (!years) {
    return;
  }
  const player = (document.getElementById("pname").textContent || "").split(" ")[0];
  const fillName = (text3) =>
    text3
      .replace(/\{name\}/g, () => uname(chance(0.5) ? "m" : "f"))
      .replace(/\{me\}/g, player)
      .replace(/\{year\}/g, year);
  const send = (addr, list, transform) => {
    if (!list || !list.length) {
      return null;
    }
    const sentTo = ((mailKey) => ((state.mailSent ||= {})[mailKey] ||= []))(addr);
    for (let attempts = 0; attempts < 8; attempts++) {
      const chosen2 = pickR(list);
      const pairKey = `${chosen2[chosen2.length - 2]}|${String(chosen2[chosen2.length - 1]).slice(0, 60)}`;
      if ((!transform || transform(chosen2)) && !sentTo.includes(pairKey)) {
        sentTo.push(pairKey);
        return chosen2;
      }
    }
    return null;
  };
  const work = window.EMAIL_WORK;
  const job = state.job;
  const mine = state.emails[0];
  if (work && job && mine && !state.prison) {
    const jobTitle = job.emp || job.c || FL_I18N.L("WAR_AND_WORK");
    const jobLine = `${job.t} ${job.c || ""}`;
    const domain =
      String(jobTitle)
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "") || "work";
    const roleKeys = [
      "any",
      /restaurant|cook|chef|server|waiter|barista|fast food|pizza|bartender|kitchen|dish|donut|sandwich|coffee/i.test(
        jobLine,
      ) && "food",
      /retail|cashier|store|sales associate|stocker|walmart|mall|clerk|grocer/i.test(jobLine) && "retail",
      /nurse|doctor|hospital|clinic|medical|dental|pharma|paramedic|surgeon/i.test(jobLine) && "medical",
      /teacher|school|professor|tutor|principal/i.test(jobLine) && "school",
      /software|developer|engineer|programmer|data|tech|discord|computer/i.test(jobLine) && "tech",
      /driver|dasher|delivery|courier|truck|uber|eats/i.test(jobLine) && "driving",
      /army|navy|marine|air force|coast guard|military/i.test(jobLine) && "military",
    ].filter(Boolean);
    if (roleKeys.length === 1) {
      roleKeys.push("office");
    }
    if (year >= 2020 && roleKeys.some((place) => place === "office" || place === "tech")) {
      roleKeys.push("remote");
    }
    if (typeof job.boss == "string") {
      job.boss = null;
    }
    const boss =
      job.boss && job.boss.first
        ? `${job.boss.first} ${job.boss.last}`
        : (job.mailBoss ||= `${uname(chance(0.5) ? "m" : "f")} ${ulast(state.country)}`);
    const nameParts = boss.toLowerCase().split(" ");
    const addrWork = `${nameParts[0]}.${(nameParts[1] || "").replace(/[^a-z]/g, "")}@${domain}.com`;
    const fillJob = (text) =>
      fillName(text)
        .replace(/\{job\}/g, job.t)
        .replace(/\{co\}/g, jobTitle)
        .replace(/\{boss\}/g, boss)
        .replace(/\{q\}/g, rint(1, 4));
    for (let count = rint(4, 12); count > 0; count--) {
      const picked = send(mine.addr, work[pickR(roleKeys)] || work.any);
      if (!picked) {
        continue;
      }
      const [spamSubj, spamBody] = picked;
      const full = chance(0.6);
      const to = full ? `${boss} (${jobTitle})` : `${uname(chance(0.5) ? "m" : "f")} (${jobTitle})`;
      mailTo(
        mine.addr,
        to,
        fillJob(spamSubj),
        fillJob(spamBody),
        full ? addrWork : `${to.split(" ")[0].toLowerCase()}@${domain}.com`,
      );
    }
  }
  const people = window.EMAIL_PEOPLE;
  const myAddr = state.emails[0];
  if (people && myAddr) {
    const parents = [
      ...aliveParents().map((member) => ["parent", `${member.first} (${member.role})`]),
      ...(state.family || [])
        .filter((dead) => !dead.dead && dead.first)
        .flatMap((kind) =>
          kind.kind === "sibling"
            ? [["sibling", `${kind.first} (${relTitle(kind)})`]]
            : kind.kind === "grandparent"
              ? [["grand", `${kind.first} (${relTitle(kind)})`]]
              : kind.kind === "child" && relAge(kind) >= 8
                ? [["child", `${kind.first} (${kind.g === "m" ? FL_I18N.L("HOUSING_CARS_SON") : FL_I18N.L("HOUSING_CARS_DAUGHTER")})`]]
                : [],
        ),
      ...(state.lovers || [])
        .filter((ex) => !ex.dead && !ex.ex && ex.first)
        .map((lover) => ["partner", `${lover.first} (${loverTitle(lover)})`]),
      ...(state.friends || [])
        .filter((pal) => !pal.dead && pal.first && schoolPal(pal))
        .map((names) => ["friend", `${names.first} ${names.last || ""}`.trim()]),
    ];
    let ageNum = 0;
    for (const [o, from] of parents.sort(() => Math.random() - 0.5)) {
      if (people[o] && !(ageNum >= 30)) {
        for (let copies = rint(1, 4); copies > 0 && ageNum < 30; copies--, ageNum++) {
          const emojis = (window.EMAIL_EMOJI || []).filter((row) => row[0] <= year);
          const useEmoji = year >= 2011 && emojis.length && o !== "parent" && o !== "grand" && chance(0.35);
          const sent = send(myAddr.addr, useEmoji ? emojis : people[o]);
          if (!sent) {
            continue;
          }
          const [endA, endB] = sent.slice(-2);
          mailTo(myAddr.addr, from, fillName(endA), fillName(endB), personAddr(from, o));
        }
      }
    }
  }
  const friends = (state.friends || []).filter((friend) => !friend.dead && friend.first && schoolPal(friend));
  for (const mailRec of state.emails) {
    if (mailRec.made > year) {
      continue;
    }
    const limit = rint(20, 60);
    const isPlaceholder = ([ph, base2, suffix2]) =>
      ph === "{name}" || (/\{name\}/.test(base2 + suffix2) && /friend/i.test(base2 + suffix2));
    const isMine = mailRec === state.emails[0];
    const isSelf = (addrArg) => {
      const lowerAddr = String(addrArg).toLowerCase();
      return SOCIALS.find((entry) => {
        const want = entry[1].toLowerCase();
        return lowerAddr === want || lowerAddr.startsWith(want + " ") || lowerAddr.startsWith(want + ":");
      });
    };
    const hasAccount = (item) =>
      Object.keys(state.social).some(
        (key) => socBase(key) === item[0] && state.social[key].email === mailRec.addr,
      );
    const canUse = (item2) => {
      return (
        !Object.values(SUBS).some((plan) => plan.name === item2[0]) &&
        (!isPlaceholder(item2) || (!!friends.length && !!isMine)) &&
        (item2[0] !== "Mom" || !!isMine) &&
        (!(handle = isSelf(item2[0])) || hasAccount(handle))
      );
      var handle;
    };
    for (let spam = 0; spam < limit; spam++) {
      const spamPick = send(
        mailRec.addr,
        chance(0.85) ? pool[years] : window.EMAIL_ANY || pool[years],
        canUse,
      );
      if (!spamPick) {
        continue;
      }
      const [tpl, tSubj, tBody] = spamPick;
      const person = isPlaceholder(spamPick) ? pickR(friends) : null;
      const fullName = person && `${person.first} ${person.last || ""}`.trim();
      const fillIn = (str) => fillName(person ? str.replace(/\{name\}/g, person.first) : str);
      const toAddr = tpl === "{name}" && person ? fullName : fillIn(tpl);
      const friendAddr =
        tpl === "{name}"
          ? personAddr(fullName, "friend")
          : tpl === "Mom"
            ? personAddr(
                (hire = aliveParents().find((role2) => role2.role === "Mother"))
                  ? `${hire.first} (${hire.role})`
                  : FL_I18N.L("EMAIL_POOL_MOM"),
                "parent",
              )
            : undefined;
      mailTo(mailRec.addr, toAddr, fillIn(tSubj), fillIn(tBody), friendAddr);
    }
    for (const socKey in state.social) {
      const rec = state.social[socKey];
      if (rec.email !== mailRec.addr || !socOf(socKey) || notSocial(socKey)) {
        continue;
      }
      const [, svcName, svcLabel] = socOf(socKey);
      const shown = showHandle(socKey);
      for (let recaps = rint(1, 5); recaps > 0; recaps--) {
        mailTo(
          mailRec.addr,
          svcName,
          pickR([
            L("BANKING_AND_YOU_HAVE_NEW", { SVC_LABEL: svcLabel }),
            L("BANKING_AND_SEE_WHAT_YOU_MISSED", { SHOWN: shown }),
            L("BANKING_AND_YOUR_WEEKLY_RECAP", { SVC_NAME: svcName }),
            L("BANKING_AND_NEW_ACTIVITY_ON_YOUR_ACCOUNT"),
          ]),
          L("BANKING_AND_NEW_NOTIFICATIONS_ON", { FMT_N: fmtN(rint(2, 200)), SHOWN: shown }),
        );
      }
      const value = nameValue(handleOf(socKey), socKey);
      const yrs = year - (rec.joined?.y || year - (rec.years || 0));
      if (value < 1000 || yrs < 2) {
        continue;
      }
      const tier = Math.min(8, Math.round(Math.log10(value)));
      for (let offers = rint(0, tier); offers > 0; offers--) {
        mailTo(
          mailRec.addr,
          svcName,
          L("BANKING_AND_UNUSUAL_SIGN_IN_ATTEMPT"),
          L("BANKING_AND_SOMEONE_TRIED_TO_SIGN_IN", { SHOWN: shown, PICK_R: pickR([FL_I18N.L("MY_JOB_RUSSIA"), FL_I18N.L("RELATIONSHIPS_AND_BRAZIL"), FL_I18N.L("MY_JOB_VIETNAM"), FL_I18N.L("BANKING_AND_NIGERIA"), L("BANKING_AND_AN_UNKNOWN_DEVICE"), "a VPN", FL_I18N.L("BANKING_AND_ROMANIA"), FL_I18N.L("MY_JOB_INDIA")]) }),
        );
      }
      for (let resales = rint(0, Math.ceil(tier / 2)); resales > 0; resales--) {
        const seller = pickR(["person", "person", "collector", "reseller"]);
        const plain = `${uname(chance(0.5) ? "m" : "f")} ${ulast(state.country)}`;
        const vaultName = pickR([
          "HandleVault",
          "OGNames",
          "RareTags",
          "NameFlip",
          "UserMart",
          "TagBroker",
          "ShortHandles",
        ]);
        const price =
          Math.round(
            localPrice(
              value *
                (seller === "collector"
                  ? 0.5 + Math.random()
                  : seller === "reseller"
                    ? 0.15 + Math.random() * 0.4
                    : 0.2 + Math.random() * 0.8),
            ) / 50,
          ) * 50;
        const fromName =
          seller === "collector"
            ? L("BANKING_AND_USERNAME_COLLECTOR", { PLAIN: plain })
            : seller === "reseller"
              ? L("BANKING_AND_USERNAME_RESELLER", { VAULT_NAME: vaultName })
              : plain;
        const bodyText =
          seller === "collector"
            ? L("BANKING_AND_HELLO_I_COLLECT_RARE_USERNAMES", { SHOWN: shown, SVC_NAME: svcName, USD: usd(price) })
            : seller === "reseller"
              ? L("BANKING_AND_HI_WE_BUY_AND_RESELL", { USD: usd(price), SVC_NAME: svcName, SHOWN: shown })
              : L("BANKING_AND_HI_I_M_INTERESTED_IN", { SVC_NAME: svcName, SHOWN: shown, USD: usd(price) });
        const buyMail = mailTo(
          mailRec.addr,
          fromName,
          L("BANKING_AND_INTERESTED_IN", { SHOWN: shown }),
          bodyText,
          seller === "reseller" ? `deals@${vaultName.toLowerCase()}.com` : personAddr(plain, "rand"),
        );
        if (buyMail) {
          buyMail.buy = {
            k: socKey,
            h: shown,
            amt: price,
            kind: seller,
            who: seller === "reseller" ? vaultName : plain,
          };
        }
      }
    }
  }
  var hire;
  if (window.mailScamsYear) {
    mailScamsYear();
  }
}
// =================================================================================================
// 9. EMAIL ACCOUNTS
// =================================================================================================

function linkEmail(key2, addr2) {
  const rec2 = state.social[key2];
  if (!rec2 || !addr2) {
    return;
  }
  rec2.email = addr2;
  const [, label2] = socOf(key2);
  mailTo(
    addr2,
    label2,
    L("BANKING_AND_VERIFY_YOUR_ACCOUNT", { LABEL2: label2 }),
    L("BANKING_AND_WELCOME_TO_YOUR_ACCOUNT_IS", { LABEL2: label2, SHOW_HANDLE: showHandle(key2), ADDR2: addr2 }),
  );
}
function pickEmail(index, done) {
  const usable = (state.emails || []).filter((mail) => !mail.hacked);
  if (!usable.length) {
    return notice(
      L("BANKING_AND_EMAIL_NEEDED"),
      (state.emails || []).length
        ? L("BANKING_AND_YOU_RE_LOCKED_OUT_OF", { INDEX: index })
        : L("BANKING_AND_YOU_NEED_AN_EMAIL_ADDRESS_2", { INDEX: index }),
      null,
      true,
    );
  }
  setTimeout(
    () =>
      socSelCard({
        icon: socIcon(usable[0].prov),
        title: L("BANKING_AND_PICK_AN_EMAIL"),
        tag: FL_I18N.L("MONEY_AND_SOCIAL"),
        lead: L("BANKING_AND_WHICH_EMAIL_SHOULD_YOUR_ACCOUNT", { INDEX: index }),
        label: L("BANKING_AND_EMAIL"),
        opts: usable.map((m) => m.addr),
        btn: L("BANKING_AND_USE_THIS_EMAIL"),
        onGo: (choice) => done(usable[choice].addr),
      }),
    60,
  );
}
function emailRows() {
  const year = socYear();
  return (
    `<div class="sec">${FL_I18N.L("BANKING_AND_EMAIL_2")}</div>` +
    Object.entries(EMAIL_PROV)
      .map(([prov, svc2]) => {
        const provMails = (state.emails || []).filter((mail2) => mail2.prov === prov);
        const unreadCount = provMails.reduce(
          (sum, mail3) => sum + (mail3.inbox || []).filter((item3) => item3.unread).length,
          0,
        );
        if (year < svc2.year) {
          return `<div class="row dis"><img src="${socIcon(prov)}"><div class="t"><b>${svc2.name}</b></div></div>`;
        } else {
          return `<div class="row" data-soc="${prov}"><img src="${socIcon(prov)}"><div class="t"><b>${provName(prov)}${unreadCount ? ` <em>(${unreadCount} new)</em>` : ""}</b><span>${provMails.length ? FL_I18N.L("BANKING_AND_ADDRESS", { LENGTH: provMails.length, VALUE: provMails.length > 1 ? "es" : "" }) : L("BANKING_AND_MAKE_AN_EMAIL_ADDRESS")}</span></div>${CHEV}</div>`;
        }
      })
      .join("")
  );
}
function emailAssetRow() {
  const mails = state.emails || [];
  const unreadTotal = mails.reduce(
    (sum2, mail4) => sum2 + (mail4.inbox || []).filter((item4) => item4.unread).length,
    0,
  );
  return `<div class="row" id="assetEmail"><img src="${socIcon("gmail")}"><div class="t"><b>Email${unreadTotal ? ` <em>(${unreadTotal} new)</em>` : ""}</b><span>${mails.length ? FL_I18N.L("BANKING_AND_ADDRESS", { LENGTH: mails.length, VALUE: mails.length > 1 ? "es" : "" }) : L("BANKING_AND_MAKE_AN_EMAIL_ADDRESS")}</span></div>${CHEV}</div>`;
}
function openEmail() {
  if (isOldEra()) {
    return oldEraNo("email");
  }
  sTitle.textContent = FL_I18N.L("BANKING_AND_EMAIL_3");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openAssets;
  sList.innerHTML = emailRows();
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-soc]").forEach(
    (el) =>
      (el.onclick = () => {
        play("choice");
        openEmailProvider(el.dataset.soc);
      }),
  );
  screen.classList.add("open");
}
function openEmailProvider(prov3) {
  const provMails2 = (state.emails || []).filter((mail5) => mail5.prov === prov3);
  sTitle.textContent = provName(prov3).toUpperCase();
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openEmail;
  sList.innerHTML = `${provMails2
    .map((mail6, index2) => {
      const unread = (mail6.inbox || []).filter((item5) => item5.unread).length;
      return `<div class="row" data-em="${index2}"><img src="${socIcon(prov3)}"><div class="t"><b>${mail6.addr}</b><span>${mail6.hacked ? `<img src="emoji/1f512.png" alt="" style="width:15px;height:15px;vertical-align:-2px;margin-right:4px">${FL_I18N.L("BANKING_AND_CAN_T_SIGN_IN_PASSWORD")}` : FL_I18N.L("BANKING_AND_EMAILS", { LENGTH: (mail6.inbox || []).length, VALUE: unread ? ` · ${unread} new` : "" })}</span></div>${CHEV}</div>`;
    })
    .join(
      "",
    )}<div class="row" id="emNew"><img src="${socIcon(prov3)}"><div class="t"><b>${FL_I18N.L("BANKING_AND_NEW_ADDRESS")}</b><span>${FL_I18N.L("BANKING_AND_CLAIM_A_ADDRESS", { PROV_NAME: provName(prov3) })}</span></div>${DOTS}</div>`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-em]").forEach(
    (el2) =>
      (el2.onclick = () => {
        play("choice");
        const mail7 = provMails2[+el2.dataset.em];
        if (mail7.hacked) {
          emailLoginCard(mail7, prov3);
        } else {
          openInbox(mail7, prov3);
        }
      }),
  );
  document.getElementById("emNew").onclick = () => {
    play("choice");
    newEmailCard(prov3);
  };
  screen.classList.add("open");
}
function emailClaimed(prov4, name2, domain2) {
  const year2 = socYear();
  const since = domain2 === "outlook.com" ? 2013 : (EMAIL_PROV[prov4] || {}).year || year2;
  const age2 = Math.max(0, year2 - since);
  const rank = wordRank(name2);
  const common = nameCommon(name2);
  const rare = Math.max(rank != null ? Math.max(0, 1 - rank / RANK_MAX) : -1, common);
  let odds = celebOf(name2) ? 0.99 : Math.min(0.99, 0.03 + age2 * (0.06 + rare * 0.5 * rare + rare * 0.1));
  if (year2 >= 2021) {
    odds = Math.max(odds, common > 0.45 ? 0.97 : common > 0.25 ? 0.8 : common > 0.1 ? 0.5 : 0.1);
  }
  if (nameSpammy(name2)) {
    odds = Math.min(odds, 0.03);
  }
  const claims = (state.emailClaims ||= {});
  const claimKey = `${domain2}:${name2}`;
  const claim = claims[claimKey];
  if (claim && claim.t) {
    return true;
  }
  if (claim && claim.y === year2) {
    return false;
  }
  const claimed = claim ? claim.p : 0;
  const result = chance(claimed >= 1 ? 1 : Math.max(0, (odds - claimed) / (1 - claimed)));
  claims[claimKey] = {
    y: year2,
    p: odds,
    t: result,
  };
  return result;
}
function newEmailCard(prov5) {
  const info = EMAIL_PROV[prov5];
  const domain3 = emailDomain(prov5);
  const min = info.min;
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("BANKING_AND_EMAIL_2")}</div>
      <h4><img src="${socIcon(prov5)}" alt=""><span>${FL_I18N.L("BANKING_AND_NEW_ADDRESS_2", { PROV_NAME: provName(prov5) })}</span></h4>
      <div class="lead">${FL_I18N.L("BANKING_AND_PICK_YOUR_ADDRESS_15_LETTERS", { MIN: min })}</div>
      <label class="hr-lab">${FL_I18N.L("HOUSING_CARS_ADDRESS")}</label><div class="hr-sel txt" style="display:flex;align-items:center"><input id="emName" maxlength="15" autocomplete="off" spellcheck="false"
        style="flex:1;min-width:0;height:40px;border:none;background:transparent;font:inherit;font-size:17px;padding:0 4px 0 10px" placeholder="name"><span style="padding-right:10px;color:#666">@${domain3}</span></div>
      <label class="hr-lab" style="margin-top:12px">${FL_I18N.L("BANKING_AND_PASSWORD")}</label><div class="hr-sel txt"><input id="pwIn" maxlength="24" autocomplete="off" spellcheck="false"
        style="width:100%;height:40px;border:none;background:transparent;font:inherit;font-size:17px;padding:0 10px" value="${escAttr(usualPw())}"></div>
      <div class="lead" id="pwHint" style="font-size:14px;margin:10px 0 18px"></div>
      <button class="jm-apply ev-btn" id="pwGen">${FL_I18N.L("BANKING_AND_MAKE_A_STRONG_PASSWORD")}</button><button class="jm-apply ev-btn" id="socGo">${FL_I18N.L("BANKING_AND_CLAIM_ADDRESS")}</button>`;
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  const pwInput = document.getElementById("pwIn");
  const pwHint = document.getElementById("pwHint");
  const checkPw = () => {
    const reused = pwReuse(pwInput.value);
    pwHint.textContent = reused
      ? L("BANKING_AND_YOU_ALREADY_USE_THIS_PASSWORD", { REUSED: reused, VALUE: reused > 1 ? "s" : "" })
      : L("BANKING_AND_YOU_DON_T_USE_THIS");
  };
  pwInput.oninput = checkPw;
  checkPw();
  document.getElementById("pwGen").onclick = () => {
    play("choice");
    pwInput.value = uniquePw();
    checkPw();
  };
  document.getElementById("propX").onclick = close;
  document.getElementById("socGo").onclick = () => {
    const typed = document.getElementById("emName").value;
    const handle3 = cleanHandle(typed);
    const pw2 = pwInput.value.trim();
    close();
    if (isBadName(typed) || isBadName(handle3)) {
      return notice(L("BANKING_AND_NOT_ALLOWED"), L("BANKING_AND_THAT_ADDRESS_ISN_T_ALLOWED"), null, true);
    }
    if (handle3.length < min) {
      return notice(L("BANKING_AND_TOO_SHORT"), L("BANKING_AND_ADDRESSES_NEED_AT_LEAST_CHARACTERS", { PROV_NAME: provName(prov5), MIN: min }), null, true);
    }
    if (pw2.length < 6) {
      return notice(L("BANKING_AND_TOO_SHORT"), L("BANKING_AND_PASSWORDS_NEED_AT_LEAST_6"), null, true);
    }
    const addr3 = `${handle3}@${domain3}`;
    if (emailClaimed(prov5, handle3, domain3) || (state.emails || []).some((mail8) => mail8.addr === addr3)) {
      say(L("BANKING_AND_I_TRIED_TO_MAKE_THE", { ADDR3: addr3 }));
      return notice(FL_I18N.L("BANKING_AND_TAKEN"), L("BANKING_AND_IS_ALREADY_TAKEN", { ADDR3: addr3 }), null, true);
    }
    (state.emails ||= []).push({
      prov: prov5,
      addr: addr3,
      made: socYear(),
      inbox: [],
      pw: pw2,
      pwY: socYear(),
    });
    mailTo(
      addr3,
      provName(prov5),
      L("BANKING_AND_WELCOME_TO_2", { PROV_NAME: provName(prov5) }),
      L("BANKING_AND_YOUR_NEW_ADDRESS_IS_READY", { ADDR3: addr3 }),
    );
    say(L("BANKING_AND_I_MADE_A_NEW_EMAIL", { ADDR3: addr3 }));
    openEmailProvider(prov5);
    notice(L("BANKING_AND_NEW_EMAIL"), L("BANKING_AND_IS_YOURS", { ADDR3: addr3 }), null, true);
  };
  evWrap.classList.add("open");
}
window.MAIL_MAIN = (from2, coin, bodyArg, extra) => {
  const first = (state.emails || [])[0];
  if (first) {
    mailTo(first.addr, from2, `🪙 ${coin}`, bodyArg, extra, true);
  }
};
// =================================================================================================
// 10. EMOJI
// =================================================================================================

const EMOJI_YEAR = {
  "1fa99": 2020,
  "1f9fe": 2018,
  "1f97a": 2018,
  "1f970": 2018,
  "1f973": 2018,
  "1f92a": 2017,
  "1f9e2": 2017,
  "1f923": 2016,
  "1f914": 2016,
  "1f921": 2016,
  "1f644": 2015,
  "1f911": 2015,
  "1f917": 2015,
  "1fae0": 2021,
  "1fae1": 2021,
  "1f972": 2020,
  "1f90c": 2020,
  "1f9ff": 2018,
  "1f975": 2018,
};
const EMOJI_OLDER = {
  "1fa99": "1f4b0",
  "1f9fe": "1f4c3",
  "1f97a": "1f622",
  "1f970": "1f60d",
  "1f973": "1f389",
  "1f92a": "1f61c",
  "1f923": "1f602",
  "1f914": "1f615",
  "1f644": "1f615",
  "1f911": "1f4b0",
  "1f917": "1f60a",
  "1fae0": "1f60a",
  "1fae1": "1f60a",
  "1f972": "1f60a",
  "1f975": "1f60a",
};
const EMOTICON = {
  "1f602": "lol",
  "1f923": "lol",
  "1f60a": ":)",
  "1f642": ":)",
  "1f600": ":D",
  "1f603": ":D",
  "1f604": ":D",
  "1f601": ":D",
  "1f61b": ":P",
  "1f61c": ";P",
  "1f609": ";)",
  "1f622": ":'(",
  "1f62d": ":'(",
  "1f61e": ":(",
  "1f641": ":(",
  2764: "<3",
  "1f60d": "<3",
  "1f618": ":*",
  "1f62e": ":O",
  "1f60e": "B)",
  "1f610": ":|",
};
const EMOJI_RX = /\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}️?|[\u{1F3FB}-\u{1F3FF}])*/gu;
function emojify(text2, year3 = socYear()) {
  return String(text2).replace(EMOJI_RX, (codes) => {
    let code = [...codes]
      .map((ch) => ch.codePointAt(0).toString(16))
      .filter((piece) => piece !== "fe0f")
      .join("-");
    if (year3 < 2011) {
      return EMOTICON[code] ?? "";
    }
    while (EMOJI_YEAR[code] && year3 < EMOJI_YEAR[code]) {
      if (!EMOJI_OLDER[code]) {
        return EMOTICON[code] || "";
      }
      code = EMOJI_OLDER[code];
    }
    const file = code === "2764" ? "2764-fe0f" : code;
    return `<img src="emoji/${file}.png" alt="" style="width:1.15em;height:1.15em;vertical-align:-.2em" onerror="this.onerror=()=>this.remove();this.src='freelife/apple/${file}.png'">`;
  });
}
// =================================================================================================
// 11. INBOX
// =================================================================================================

function openInbox(mail9, back) {
  sTitle.textContent = FL_I18N.L("BANKING_AND_INBOX");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => openEmailProvider(back);
  const inbox = [...(mail9.inbox || [])].reverse().sort((x, y) => (y.t || 0) - (x.t || 0));
  const socials = Object.keys(state.social).filter(
    (key3) => state.social[key3].email === mail9.addr && !state.social[key3].stranger,
  );
  const linked2 = mail9.linked || [];
  const secHtml =
    socials.length + linked2.length
      ? `<div class="row sm" id="emLinked"><img src="emoji/1f465.png"><div class="t"><b>${FL_I18N.L("BANKING_AND_LINKED_ACCOUNTS")} <em>(${socials.length + linked2.length})</em></b><span>${FL_I18N.L("BANKING_AND_YOURS_FROM_STRANGERS", { LENGTH: socials.length, LENGTH_2: linked2.length })}</span></div>${DOTS}</div>`
      : "";
  const pwRow = `<div class="row sm" id="emPw"><img src="emoji/1f512.png"><div class="t"><b>${FL_I18N.L("BANKING_AND_PASSWORD_2")}</b><span>${FL_I18N.L("BANKING_AND_CHANGE_THE_PASSWORD_FOR_THIS")}</span></div>${DOTS}</div>`;
  const secParts = [
    mail9.sec && mail9.sec.q && "question",
    mail9.phone && "phone",
    mail9.backup && L("BANKING_AND_BACKUP_EMAIL"),
  ].filter(Boolean);
  const secRow = `<div class="row sm" id="emSec"><img src="emoji/1f6e1-fe0f.png" onerror="this.onerror=null;this.src='emoji/1f512.png'"><div class="t"><b>${FL_I18N.L("BANKING_AND_SECURITY")}</b><span>${secParts.length ? FL_I18N.L("BANKING_AND_RECOVERY", { JOIN: secParts.join(", ") }) : L("BANKING_AND_ADD_RECOVERY_OPTIONS_QUESTION_PHONE")}</span></div>${CHEV}</div>`;
  const compose = window.mailCompose
    ? `<div class="row sm" id="emNew"><img src="emoji/270f-fe0f.png" onerror="this.onerror=null;this.src='emoji/1f4e7.png'"><div class="t"><b>${FL_I18N.L("MAIL_REPLY_NEW_EMAIL_2")}</b><span>${FL_I18N.L("BANKING_AND_WRITE_TO_FAMILY_FRIENDS_OR")}</span></div>${CHEV}</div>`
    : "";
  sList.innerHTML = `<div class="sec">${mail9.addr}</div>${compose}${pwRow}${secRow}${secHtml}${inbox.length ? inbox.map((msg, index3) => `<div class="row sm" data-mail="${index3}"><img src="${mailIcon(msg, back)}"><div class="t"><b>${msg.unread ? "● " : ""}${emojify(msg.subj, Math.floor((msg.t || 0) / 400) || socYear())}</b><span>${msg.from}${msg.fa ? ` &lt;${msg.fa}&gt;` : ""} · ${msg.date}</span></div>${DOTS}</div>`).join("") : `<div class="row dis"><img src="${socIcon(back)}"><div class="t"><b>${FL_I18N.L("BANKING_AND_NO_EMAILS")}</b><span>${FL_I18N.L("BANKING_AND_YOUR_INBOX_IS_EMPTY")}</span></div></div>`}`;
  sList.scrollTop = 0;
  inbox.forEach((item6) => {
    item6.unread = false;
  });
  document.getElementById("emPw").onclick = () => {
    play("choice");
    pwCard(
      provName(back),
      (value2) => {
        emailPwOf(mail9);
        mail9.pw = value2;
        mail9.pwY = socYear();
        say(L("BANKING_AND_I_CHANGED_THE_PASSWORD_ON", { ADDR: mail9.addr }));
        notice(L("BANKING_AND_PASSWORD_CHANGED"), L("BANKING_AND_HAS_A_NEW_PASSWORD", { ADDR: mail9.addr }), () => openInbox(mail9, back), true);
      },
      emailPwOf(mail9),
      mail9,
    );
  };
  document.getElementById("emSec").onclick = () => {
    play("choice");
    emailSecurity(mail9, back);
  };
  const newBtn = document.getElementById("emNew");
  if (newBtn) {
    newBtn.onclick = () => {
      play("choice");
      mailCompose(mail9, () => openInbox(mail9, back));
    };
  }
  const linkedBtn = document.getElementById("emLinked");
  if (linkedBtn) {
    linkedBtn.onclick = () => {
      play("choice");
      const usingLines = [
        ...socials.map(
          (socKey2) => `<tr><td><b>${socOf(socKey2)[1]}:</b> @${showHandle(socKey2)} (you)</td></tr>`,
        ),
        ...linked2
          .slice(-30)
          .reverse()
          .map(
            (rec3) =>
              `<tr><td><b>${rec3.svc}:</b> ${rec3.user ? `@${escAttr(rec3.user)}` : rec3.who} (${rec3.y})</td></tr>`,
          ),
      ].join("");
      notice(
        L("BANKING_AND_LINKED_ACCOUNTS"),
        `${FL_I18N.L("BANKING_AND_ACCOUNTS_USING", { ADDR: mail9.addr, VALUE: linked2.length ? FL_I18N.L("BANKING_AND_STRANGERS_KEEP_PUTTING_YOUR_ADDRESS") : "" })}<table class="nt">${usingLines}</table>`,
        () => openInbox(mail9, back),
        true,
      );
    };
  }
  sList.querySelectorAll("[data-mail]").forEach(
    (el3) =>
      (el3.onclick = () => {
        play("choice");
        const chosen = inbox[+el3.dataset.mail];
        chosen.unread = false;
        if (chosen.buy && !chosen.buy.done) {
          return buyerMailCard(mail9, chosen, () => openInbox(mail9, back));
        }
        if (chosen.scam && !chosen.scam.done && window.scamMailCard) {
          return scamMailCard(mail9, chosen, () => openInbox(mail9, back));
        }
        if (window.mailCanReply && mailCanReply(chosen)) {
          return mailThread(mail9, chosen, () => openInbox(mail9, back));
        }
        const year4 = Math.floor((chosen.t || 0) / 400) || socYear();
        notice(
          `<img class="nt-ico" src="${mailIcon(chosen, back)}" alt="">${chosen.subj.replace(EMOJI_RX, "").trim() || FL_I18N.L("BANKING_AND_EMAIL_2")}`,
          `<b>${FL_I18N.L("BANKING_AND_FROM")}</b> ${chosen.from}${chosen.fa ? `<br>&lt;${chosen.fa}&gt;` : ""}<br><b>${FL_I18N.L("MAIL_REPLY_TO")}</b> ${mail9.addr}<br><b>${FL_I18N.L("BANKING_AND_DATE")}</b> ${chosen.date}<br><br>${isRbxBcMail(chosen) ? rbxBcMailBody() : emojify(chosen.body, year4)}`,
          () => openInbox(mail9, back),
          true,
        );
      }),
  );
  screen.classList.add("open");
}
const emailLockedFor = (key4) => {
  const rec4 = state.social[key4];
  return (
    !!rec4 &&
    !!rec4.email &&
    !rec4.stranger &&
    !!(state.emails || []).some((mail10) => mail10.addr === rec4.email && mail10.hacked)
  );
};
// =================================================================================================
// 12. EMAIL SECURITY
// =================================================================================================

const SEC_QS = [
  L("BANKING_AND_WHAT_WAS_THE_NAME_OF"),
  L("BANKING_AND_WHAT_CITY_WERE_YOU_BORN"),
  L("BANKING_AND_WHAT_IS_YOUR_MOTHER_S"),
  L("BANKING_AND_WHAT_WAS_YOUR_FIRST_SCHOOL"),
  L("BANKING_AND_WHAT_IS_YOUR_FAVORITE_FOOD"),
  L("BANKING_AND_WHAT_WAS_YOUR_CHILDHOOD_NICKNAME"),
];
const myPhone = () =>
  (state.phoneNum ||= `(${rint(201, 989)}) ${rint(200, 999)}-${String(rint(0, 9999)).padStart(4, "0")}`);
const maskPhone = (phone) => `(•••) •••-${String(phone).slice(-4)}`;
function emailSecurity(mail11, back2) {
  const provLabel = provName(back2);
  const again = () => emailSecurity(mail11, back2);
  sTitle.textContent = FL_I18N.L("BANKING_AND_SECURITY_2");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => openInbox(mail11, back2);
  const others = (state.emails || []).filter((other) => other !== mail11);
  sList.innerHTML = `<div class="sec">${mail11.addr}</div><div class="row sm" id="secQ"><img src="emoji/2753.png" onerror="this.onerror=null;this.src='emoji/1f512.png'"><div class="t"><b>${FL_I18N.L("BANKING_AND_SECURITY_QUESTION")}</b><span>${mail11.sec && mail11.sec.q ? escAttr(mail11.sec.q) : L("BANKING_AND_NOT_SET")}</span></div>${DOTS}</div><div class="row sm" id="secP"><img src="emoji/1f4f1.png" onerror="this.onerror=null;this.src='emoji/1f512.png'"><div class="t"><b>${FL_I18N.L("BANKING_AND_RECOVERY_PHONE")}</b><span>${mail11.phone ? maskPhone(mail11.phone) : L("BANKING_AND_NOT_SET")}</span></div>${DOTS}</div><div class="row sm" id="secB"><img src="emoji/1f4e7.png" onerror="this.onerror=null;this.src='emoji/1f512.png'"><div class="t"><b>${FL_I18N.L("BANKING_AND_BACKUP_EMAIL_2")}</b><span>${mail11.backup ? escAttr(mail11.backup) : L("BANKING_AND_NOT_SET")}</span></div>${DOTS}</div><div class="row dis"><img src="emoji/1f4a1.png" onerror="this.onerror=null;this.src='emoji/1f512.png'"><div class="t"><b>${FL_I18N.L("BANKING_AND_TIP")}</b><span>${FL_I18N.L("BANKING_AND_EACH_ONE_GIVES_YOU_A", { PROV_LABEL: provLabel })}</span></div></div>`;
  sList.scrollTop = 0;
  document.getElementById("secQ").onclick = () => {
    play("choice");
    socSelCard({
      icon: socIcon(back2),
      tag: FL_I18N.L("BANKING_AND_SECURITY"),
      title: L("BANKING_AND_SECURITY_QUESTION"),
      lead: L("BANKING_AND_PICK_A_QUESTION_ONLY_YOU"),
      label: FL_I18N.L("BANKING_AND_QUESTION"),
      opts: SEC_QS,
      btn: FL_I18N.L("MONEY_AND_NEXT"),
      onGo: (index4) =>
        setTimeout(() => {
          ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("BANKING_AND_SECURITY")}</div>
          <h4><img src="${socIcon(back2)}" alt=""><span>${FL_I18N.L("BANKING_AND_YOUR_ANSWER")}</span></h4><div class="lead">${escAttr(SEC_QS[index4])}</div>
          <label class="hr-lab">${FL_I18N.L("BANKING_AND_ANSWER")}</label><div class="hr-sel txt"><input id="secA" maxlength="40" autocomplete="off" spellcheck="false" style="width:100%;height:40px;border:none;background:transparent;font:inherit;font-size:16px;padding:0 10px"></div>
          <button class="jm-apply ev-btn" id="socGo">${FL_I18N.L("BANKING_AND_SAVE")}</button>`;
          ev.style.overflow = "visible";
          const closeCard = () => {
            evWrap.classList.remove("open");
            ev.style.overflow = "";
          };
          document.getElementById("propX").onclick = closeCard;
          document.getElementById("socGo").onclick = () => {
            const answer = document.getElementById("secA").value.trim();
            closeCard();
            if (!answer) {
              return notice(L("BANKING_AND_NO_ANSWER"), L("BANKING_AND_TYPE_AN_ANSWER_FIRST"), again, true);
            }
            mail11.sec = {
              q: SEC_QS[index4],
              a: answer,
            };
            say(L("BANKING_AND_I_SET_A_SECURITY_QUESTION", { ADDR: mail11.addr }));
            notice(FL_I18N.L("BANKING_AND_SAVED"), L("BANKING_AND_YOUR_SECURITY_QUESTION_IS_SET"), again, true);
          };
          evWrap.classList.add("open");
        }, 60),
    });
  };
  document.getElementById("secP").onclick = () => {
    play("choice");
    if (state.age < 10 || socYear() < 1998) {
      return notice(
        L("BANKING_AND_NO_PHONE"),
        socYear() < 1998 ? L("BANKING_AND_HARDLY_ANYONE_HAS_A_CELL") : L("BANKING_AND_YOU_DON_T_HAVE_A"),
        again,
        true,
      );
    }
    socSelCard({
      icon: socIcon(back2),
      tag: FL_I18N.L("BANKING_AND_SECURITY"),
      title: L("BANKING_AND_RECOVERY_PHONE"),
      lead: mail11.phone
        ? L("BANKING_AND_YOUR_RECOVERY_PHONE_IS", { MASK_PHONE: maskPhone(mail11.phone) })
        : L("BANKING_AND_ADD_YOUR_PHONE_NUMBER_SO", { MY_PHONE: myPhone(), PROV_LABEL: provLabel }),
      label: FL_I18N.L("BANKING_AND_PHONE"),
      opts: mail11.phone ? [L("FAMILY_EVENTS_KEEP_IT"), L("SCHOOL_EVENTS_REMOVE_IT")] : [FL_I18N.L("BANKING_AND_ADD", { MY_PHONE: myPhone() }), L("SPEND_EVENTS_NOT_NOW")],
      btn: FL_I18N.L("BANKING_AND_SAVE"),
      onGo: (step) => {
        if (mail11.phone || step !== 0) {
          if (mail11.phone && step === 1) {
            mail11.phone = null;
            say(L("BANKING_AND_I_REMOVED_MY_PHONE_NUMBER", { ADDR: mail11.addr }));
          }
        } else {
          mail11.phone = myPhone();
          say(L("BANKING_AND_I_ADDED_MY_PHONE_NUMBER", { ADDR: mail11.addr }));
        }
        again();
      },
    });
  };
  document.getElementById("secB").onclick = () => {
    play("choice");
    if (!others.length) {
      return notice(
        L("BANKING_AND_NO_OTHER_ADDRESS"),
        L("BANKING_AND_MAKE_ANOTHER_EMAIL_ADDRESS_FIRST"),
        again,
        true,
      );
    }
    socSelCard({
      icon: socIcon(back2),
      tag: FL_I18N.L("BANKING_AND_SECURITY"),
      title: L("BANKING_AND_BACKUP_EMAIL_2"),
      lead: L("BANKING_AND_A_SECOND_ADDRESS_CAN_SEND", { PROV_LABEL: provLabel }),
      label: FL_I18N.L("BANKING_AND_BACKUP"),
      opts: [...others.map((mail12) => mail12.addr), FL_I18N.L("JOBS_NONE")],
      btn: FL_I18N.L("BANKING_AND_SAVE"),
      onGo: (pos) => {
        mail11.backup = pos < others.length ? others[pos].addr : null;
        say(
          mail11.backup
            ? L("BANKING_AND_I_SET_AS_THE_BACKUP", { BACKUP: mail11.backup, ADDR: mail11.addr })
            : L("BANKING_AND_I_REMOVED_THE_BACKUP_EMAIL", { ADDR: mail11.addr }),
        );
        again();
      },
    });
  };
  screen.classList.add("open");
}
// =================================================================================================
// 13. SOCIAL ACCOUNT EXTRAS, AGE AND REACH
// =================================================================================================

function socialExtraAccount(key5, addr4, pw3, handle4) {
  const base3 = socBase(key5);
  const [, label3] = socOf(base3);
  Object.keys(state.social).filter((item7) => socBase(item7) === base3);
  if (!addr4) {
    return pickEmail(
      label3,
      (plat2) =>
        (base3 === "roblox" && rbxEraPage(plat2)) ||
        (base3 === "xboxlive" && xblEraPage(xblNewKey(), plat2)) ||
        (base3 === "discord" && dcEraPage(dcNewKey(), plat2)) ||
        (base3 === "youtube" && ytEraPage(ytNewKey(), plat2)) ||
        handleCard(
          base3,
          label3,
          `${(handleOf(key5) || "user").replace(/\d+$/, "").slice(0, 11) || "user"}${rint(10, 9999)}`,
          (extra2) => pwCard(label3, (handle5) => socialExtraAccount(key5, plat2, handle5, extra2)),
        ),
    );
  }
  let suffix3 = 2;
  while (state.social[`${base3}~${suffix3}`]) {
    suffix3++;
  }
  const newKey = `${base3}~${suffix3}`;
  state.social[newKey] = {
    subs: 0,
    fake: 0,
    posts: 0,
    views: 0,
    years: 0,
    momentum: 0,
    postsYear: 0,
    viewsYear: 0,
    monet: false,
    verified: false,
    banned: false,
    appealAt: 0,
    buysYear: 0,
    botYears: [],
  };
  state.social[newKey].handle =
    handle4 || `${handleOf(base3).replace(/\d+$/, "").slice(0, 11) || "user"}${rint(10, 9999)}`;
  state.social[newKey].pw = pw3 || usualPw();
  state.social[newKey].pwY = socYear();
  linkEmail(newKey, addr4);
  say(L("BANKING_AND_I_MADE_ANOTHER_ACCOUNT", { LABEL3: label3, HANDLE: state.social[newKey].handle }));
  openSocialAccount(newKey);
  notice(
    L("BANKING_AND_NEW_ACCOUNT"),
    L("BANKING_AND_YOU_MADE_A_NEW_ACCOUNT", { LABEL3: label3, HANDLE: state.social[newKey].handle }),
    null,
    true,
  );
}
const socAge = (key6) => {
  const launch = SOC_LAUNCH[socBase(key6)];
  if (launch) {
    return Math.max(0, socYear() - launch);
  } else {
    return 99;
  }
};
const socReach = (key7, base4) => {
  const age3 = socAge(key7);
  return Math.round(Math.min(12 ** Math.min(age3, 6) * 5000, base4 * Math.min(1, ((age3 + 1) / 8) ** 2)));
};
