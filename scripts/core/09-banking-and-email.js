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
    return notice("No email", "You need an email address first. Make one in Assets → Email.", openBank, true);
  }
  socSelCard({
    icon: "emoji/1f4e7.png",
    title: "Account Email",
    tag: "Bank",
    lead: `Which email should ${bank} use for alerts, receipts and password resets?${bankMail ? `<br><br>Right now it's ${bankMail.addr}.` : ""}`,
    label: "Email:",
    opts: emails.map((mail) => `${mail.addr}${mail.hacked ? " (locked out)" : ""}`),
    btn: "Save",
    onGo: (index) => {
      const pick = emails[index];
      if (bankMail && pick.addr === bankMail.addr) {
        return openBank();
      }
      if (bankMail) {
        mailTo(
          bankMail.addr,
          bank,
          "Your email address was changed",
          `The email on your account ending in ${state.bankAcct || "0000"} was changed to ${pick.addr}. If you didn't do this, call us right away.`,
          bankAddr(),
          true,
        );
      }
      state.bankEmail = pick.addr;
      bankMailTo(
        bank,
        "Email address updated",
        `This is now the email for your ${bank} account ending in ${state.bankAcct || "0000"}.`,
        bankAddr(),
        true,
      );
      say(`I changed the email on my ${bank} account to ${pick.addr}.`);
      notice(
        "Email updated",
        `${bank} will now email ${pick.addr}.${pick.hacked ? "<br><br>Careful: you're locked out of that address." : ""}`,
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
  sTitle.textContent = "BANK";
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
    `<div class="bkc" data-acct="${acct}" style="border-left-color:${colors[type]}"><b>${acctLabel(acct)}</b><span>Available Balance</span><em>${usd(acctBal(acct))}</em>${usedIds.has(acct) ? "<i>Transactions Pending</i>" : ""}</div>`;
  var acctMail;
  var uses;
  var last;
  sList.innerHTML = `<style>#screen .bkg{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px 12px}\n        #screen .bkc{background:#fff;color:#1d2433;border-left:6px solid;border-radius:4px;padding:9px 10px;cursor:pointer;min-width:0;box-shadow:0 1px 2px rgba(0,0,0,.25)}\n        #screen .bkc b{display:block;font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n        #screen .bkc span{display:block;font-size:10.5px;color:#555;margin-top:6px}#screen .bkc em{display:block;font-style:normal;font-weight:700;font-size:15px;text-align:right;margin-top:-2px}\n        #screen .bkc i{display:block;font-style:normal;font-size:10.5px;color:#c62828;margin-top:2px}\n        .phone.dark #screen .bkc{background:#1f2b40;color:#e8eef6;box-shadow:0 0 0 1px #2c3b55}.phone.dark #screen .bkc span{color:#93a4bb}.phone.dark #screen .bkc i{color:#ff7a6b}</style><div class="row">${bankLogo(bankFile(bank))}<div class="t"><b>${bank}</b><span>${state.bankOpen === "custodial" ? "Custodial account · opened by your parents" : `${1 + accts().length} account${accts().length ? "s" : ""} · tap an account for its activity`}</span></div></div>${state.bankOpen === "custodial" ? (state.age < 13 ? '<div class="row dis"><img src="emoji/1f46a.png"><div class="t"><b>Managed by your parents</b><span>You can withdraw, deposit and open your own account at 13</span></div></div>' : `<div class="row sm" id="bkOwn"><img src="emoji/1f4dd.png"><div class="t"><b>Open Your Own Account</b><span>Apply at any bank to take over your money</span></div>${CHEV}</div>`) : ""}<div class="bkg">${card("chk", "chk")}${accts()
    .map((acct) => card(acct.num, acct.type))
    .join(
      "",
    )}</div>${activityRow(txs, "bkAct")}<div class="row sm" id="bkXfer"><img src="emoji/1f501.png"><div class="t"><b>Transfer Money</b><span>Between your checking and savings</span></div>${DOTS}</div><div class="row sm" id="bkNew"><img src="emoji/1f4dd.png"><div class="t"><b>Open an Account</b><span>Savings, money market and more</span></div>${DOTS}</div><div class="row sm" id="bkOut"><img src="emoji/1f4b5.png"><div class="t"><b>Withdraw Cash</b><span>Cash on hand: ${usd(state.cash || 0)}</span></div>${DOTS}</div><div class="row sm" id="bkIn"><img src="emoji/1f3e6.png"><div class="t"><b>Deposit Cash</b><span>Put your cash back in checking</span></div>${DOTS}</div><div class="row sm" id="bkTax"><img src="emoji/1f9fe.png"><div class="t"><b>Taxes</b><span>${(last = state.taxHistory || []).length ? `${usd(last.reduce((sum, item) => sum + (item.tax || 0), 0))} paid in all · ${usd(last[last.length - 1].tax || 0)} last year` : "No taxes paid yet"}</span></div>${DOTS}</div><div class="row sm" id="bkPw"><img src="emoji/1f512.png"><div class="t"><b>Password</b><span>${((uses = pwReuse(bankPwOf(), "bank")), uses ? `Used on ${uses} other account${uses > 1 ? "s" : ""}` : "Change your online banking password")}</span></div>${DOTS}</div><div class="row sm" id="bkMail"><img src="emoji/1f4e7.png"><div class="t"><b>Account Email</b><span>${((acctMail = bankEmail()), acctMail ? `${acctMail.addr}${acctMail.hacked ? " · locked out" : ""}` : "No email on file")}</span></div>${DOTS}</div>${state.bankHack && !state.bankHack.done ? `<div class="row sm" id="bkDispute"><img src="emoji/26a0-fe0f.png"><div class="t"><b style="color:#e2401f">Dispute Stolen Money</b><span>${usd(state.bankHack.amt)} wired out by hackers</span></div>${DOTS}</div>` : ""}<div class="sec">Banks</div>${banks.map((pair) => `<div class="row${pair[0] === bank ? " dis" : ""}" data-bank="${pair[0]}">${bankLogo(pair[3])}<div class="t"><b>${pair[0]}${pair[0] === bank ? " <em>(Your bank)</em>" : ""}</b><span>${pair[0] === bank ? "Your paychecks go here" : "Move your money here"}</span></div>${pair[0] === bank ? "" : DOTS}</div>`).join("")}`;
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
    activityCard(txs, `${bank} Activity`);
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
        say(`I changed my ${bank} password.`);
        notice("Password changed", `Your ${bank} online banking password is updated.`, openBank, true);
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
            return notice("Too young", "Your parents handle your money until you're 13.", null, true);
          }
          socSelCard({
            icon: "emoji/1f3e6.png",
            title: bankName,
            tag: "Bank",
            lead: `Close your ${bank} accounts and move everything to ${bankName}? Your paychecks will go to ${bankName} from now on.`,
            btn: `Switch to ${bankName}`,
            onGo: () => {
              const from = bank;
              state.bank = bankName;
              state.bankAcct = String(rint(1000, 9999));
              bankMailTo(
                bankName,
                `Welcome to ${bankName}`,
                `Your new checking account ending in ${state.bankAcct} is open. We moved over your balance of ${usd(state.money)} from ${from}.`,
                bankAddr(),
                true,
              );
              say(`I moved my money from ${from} to ${bankName}.`);
              notice("New bank", `Your money is now at ${bankName}.`, openBank, true);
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
        ["Bank of North America", 1781, 0, "commercial", 1.5],
        ["Bank of New York", 1784, 0, "commercial", 1.5],
        ["Bank of the United States", 1791, 1811, "national", 2],
        ["Second Bank of the United States", 1816, 1836, "national", 2],
        ["Philadelphia Saving Fund Society", 1816, 0, "savings", 4.5],
        ["Bank for Savings in New York", 1819, 0, "savings", 5],
        ["Merchants Bank", 1803, 0, "commercial", 1.5],
        ["Wells, Fargo & Company", 1852, 0, "express", 1],
        ["Boston Five Cents Savings Bank", 1854, 0, "savings", 4],
        ["First National Bank", 1863, 0, "national", 2],
        ["Freedman's Savings Bank", 1865, 1874, "savings", 5],
        ["Chase National Bank", 1877, 0, "national", 2],
      ]
    : [
        ["Bank of England", 1694, 0, "central", 0],
        ["Coutts & Co", 1692, 0, "private", 1],
        ["Barings Bank", 1762, 0, "merchant", 1.5],
        ["Lloyds Bank", 1765, 0, "commercial", 1.5],
        ["Trustee Savings Bank", 1810, 0, "savings", 3],
        ["National Provincial Bank", 1833, 0, "commercial", 1.5],
        ["Midland Bank", 1836, 0, "commercial", 1.5],
        ["Overend, Gurney & Co", 1800, 1866, "discount", 3],
        ["Post Office Savings Bank", 1861, 0, "savings", 2.5],
      ]
  ).map(([name, from, to, kind, rate]) => ({
    name: name,
    from: from,
    to: to,
    kind: kind,
    rate: rate,
  }));
const BANK_KIND = {
  commercial: "Commercial bank",
  national: "National bank",
  savings: "Savings bank",
  express: "Express company and bank",
  central: "The nation's central bank",
  private: "Private bank for the wealthy",
  merchant: "Merchant bank",
  discount: "Discount house",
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
        1819: "the Panic of 1819",
        1837: "the Panic of 1837",
        1857: "the Panic of 1857",
        1873: "the Panic of 1873",
        1884: "the Panic of 1884",
        1893: "the Panic of 1893",
      }
    : {
        1825: "the Panic of 1825",
        1847: "the Panic of 1847",
        1857: "the Panic of 1857",
        1866: "the collapse of Overend, Gurney",
        1878: "the City of Glasgow Bank failure",
        1890: "the Baring crisis",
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
  sTitle.textContent = "BANK";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openAssets;
  const txs = (state.bankTx || []).filter((tx) => tx.amt);
  sList.innerHTML = `<div class="row"><img src="emoji/1f3e6.png" alt=""><div class="t"><b>${bank.name}</b><span>${BANK_KIND[bank.kind]} · founded ${bank.from}</span></div></div><div class="row" id="bk8Book"><img src="emoji/1f4d4.png" alt=""><div class="t"><b>Passbook Savings · ${usd(state.money)}</b><span>${bank.rate ? `Pays ${bank.rate}% interest a year` : "Pays no interest on deposits"} · ${txs.length} entr${txs.length === 1 ? "y" : "ies"} in the passbook</span></div>${CHEV}</div>${young ? '<div class="row dis"><img src="emoji/1f46a.png" alt=""><div class="t"><b>Kept by your parents</b><span>Your parents hold your passbook until you\'re 13</span></div></div>' : `<div class="sec">The Teller's Window · open Monday to Saturday, 10 to 3</div><div class="row sm" id="bk8In"><img src="emoji/1fa99.png" alt=""><div class="t"><b>Deposit Cash</b><span>Hand coins and notes to the teller to be written in your passbook</span></div>${DOTS}</div><div class="row sm" id="bk8Out"><img src="emoji/1f4b5.png" alt=""><div class="t"><b>Withdraw Cash</b><span>Draw money from your passbook in person</span></div>${DOTS}</div><div class="row sm dis"><img src="emoji/1f3e0.png" alt=""><div class="t"><b>Cash Kept at Home · ${usd(state.cash || 0)}</b><span>Hidden under the floorboards. Thieves and fires can take it</span></div></div><div class="sec">The Banker's Office</div><div class="row sm" id="bk8Loan"><img src="emoji/1f4dc.png" alt=""><div class="t"><b>${loan ? `Loan · ${usd(loan.left)} owed` : "Ask the Banker for a Loan"}</b><span>${loan ? `${usd(loan.pay)} due each year · ${loan.yrs} year${loan.yrs === 1 ? "" : "s"} left` : "Borrow against your wages or your property"}</span></div>${DOTS}</div>`}<div class="row sm dis"><img src="emoji/26a0-fe0f.png" alt=""><div class="t"><b>No one guarantees your deposits</b><span>If ${bank.name} fails in a panic, your savings can be lost</span></div></div><div class="sec">Banks in ${age}</div>${banksOpen1800()
    .map(
      (row) =>
        `<div class="row${row.name === bank.name ? " dis" : ""}" data-b8="${row.name}"><img src="emoji/1f3e6.png" alt=""><div class="t"><b>${row.name}${row.name === bank.name ? " <em>(Your bank)</em>" : ""}</b><span>${BANK_KIND[row.kind]} · ${row.rate ? `${row.rate}% interest` : "no interest"}${bankMin1800(row) ? ` · only takes clients with ${usd(bankMin1800(row))} or more` : ""}</span></div>${row.name === bank.name ? "" : DOTS}</div>`,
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
              "Too young",
              "Your parents decide where your savings are kept until you're 13.",
              null,
              true,
            );
          } else if (state.money < bankMin1800(target)) {
            return notice(
              "Turned away",
              `${target.name} only takes clients with at least ${usd(bankMin1800(target))} to deposit.`,
              null,
              true,
            );
          } else {
            jCard({
              tag: "Bank",
              iconSrc: "emoji/1f3e6.png",
              title: target.name,
              close: true,
              lead: `Close your passbook at ${bank.name}, carry your ${usd(state.money)} across town and open a new one at ${target.name}?`,
              rows: [
                ["Kind", BANK_KIND[target.kind]],
                ["Founded", target.from],
                ["Interest", target.rate ? `${target.rate}% a year` : "None"],
              ],
              choices: [
                [
                  `Move to ${target.name}`,
                  () => {
                    const name = bank.name;
                    state.bank = target.name;
                    say(`I closed my passbook at ${name} and moved my savings to ${target.name}.`);
                    notice(
                      "New passbook",
                      `Your savings are now kept at ${target.name}.`,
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
      `${tx.y} · ${tx.amt > 0 ? "Deposit" : "Withdrawal"}`,
      `${tx.amt > 0 ? "" : "−"}${usd(Math.abs(tx.amt))}`,
    ]);
  jCard({
    tag: bank.name,
    iconSrc: "emoji/1f4d4.png",
    title: "Your Passbook",
    close: true,
    lead:
      "The clerk writes every deposit and withdrawal in your passbook by hand. " +
      (bank.rate ? "Interest is added once a year." : ""),
    rows: [
      ["Balance", usd(state.money)],
      ...(state.bankInt1800 ? [["Interest last year", usd(state.bankInt1800)]] : []),
      ...(rows.length ? rows : [["Entries", "None yet"]]),
    ],
    ok: () => {},
  });
}
// =================================================================================================
// 3. 1800S LOANS
// =================================================================================================

function askLoan1800() {
  if (state.age < 21) {
    return notice("Too young", "The banker won't lend money to anyone under 21.", null, true);
  }
  const oldProps = (state.props || []).filter((prop) => prop.old);
  const hasJob = state.job && state.job.pay > 0;
  const bank = myBank1800();
  if (!hasJob && !oldProps.length) {
    return notice(
      "Loan refused",
      `The banker at ${bank.name} looks you up and down. "No wages and no property? I'm afraid not."`,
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
    return notice("Loan refused", "The banker says your security is too small to lend against.", null, true);
  }
  jCard({
    tag: bank.name,
    iconSrc: "emoji/1f4dc.png",
    title: "A Loan from the Banker",
    close: true,
    lead: `The banker will lend against your ${oldProps.length ? "property" : "wages"} at ${rate}% a year, repaid over five years. ${oldProps.length ? "Miss your payments and the bank takes your house." : "Miss your payments and the bank takes you to court."}`,
    rows: [
      ["Interest", `${rate}% a year`],
      ["Term", "5 years"],
    ],
    choices: amounts.map((amt) => [
      `Borrow ${usd(amt)}`,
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
        say(`I borrowed ${usd(amt)} from ${bank.name}.`);
        notice(
          "Loan granted",
          `${bank.name} lent you ${usd(amt)}. You'll repay ${usd(yearly)} a year for five years.`,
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
    title: "Your Loan",
    close: true,
    lead: `You borrowed ${usd(loan.amt)} from ${loan.bank}.`,
    rows: [
      ["Still Owed", usd(loan.left)],
      ["Yearly Payment", usd(loan.pay)],
      ["Years Left", loan.yrs],
      ["Savings", usd(state.money)],
    ],
    choices: [
      [
        `Pay it all off (${usd(loan.left)})`,
        () => {
          if (state.money < loan.left) {
            return notice("Not enough money", `You need ${usd(loan.left)} to clear the loan.`, null, true);
          }
          state.money = cents(state.money - loan.left);
          state.bankLoan1800 = null;
          renderStats();
          say(`I paid off my loan from ${loan.bank}.`);
          notice("Paid off", 'The banker stamps your loan paper "paid in full".', openBank1800, true);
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
  sTitle.textContent = "PAYMENT APPS";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openAssets;
  const makeRow = (app) => {
    const link = paid[app.id];
    const ready = year >= app.y;
    return `<div class="row${ready ? "" : " dis"}" ${ready ? `data-app="${app.id}"` : ""}>${bankLogo(app.logo, "1f4b3")}<div class="t"><b>${appName(app)}</b>${ready ? `<span>${link ? `Linked to ${bankFor()} · since ${link.since}` : "Link it to your bank"}</span>` : ""}</div>${ready ? (link ? CHEV : DOTS) : ""}</div>`;
  };
  const linked = PAY_APPS.filter((app) => paid[app.id]);
  const unlinked = PAY_APPS.filter((app) => !paid[app.id]);
  sList.innerHTML =
    (linked.length ? '<div class="sec">Your Apps</div>' + linked.map(makeRow).join("") : "") +
    '<div class="sec">Available</div>' +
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
          return notice("Too young", `You need to be ${payApp.age} to use ${appName(payApp)}.`, null, true);
        } else if (bankOpen()) {
          socSelCard({
            icon: "emoji/1f4b3.png",
            title: appName(payApp),
            tag: "Payment Apps",
            lead: `Sign up for ${appName(payApp)} and link it to your ${bankFor()} account?`,
            btn: "Link my bank",
            onGo: () => {
              paid[payApp.id] = {
                since: year,
              };
              if ((state.emails || [])[0]) {
                mailTo(
                  state.emails[0].addr,
                  appName(payApp),
                  `Welcome to ${appName(payApp)}`,
                  `Your ${bankFor()} account is linked. You're ready to pay.`,
                  null,
                  true,
                );
              }
              say(`I signed up for ${appName(payApp)}.`);
              notice(
                "Linked",
                `${appName(payApp)} is linked to your ${bankFor()} account.`,
                openPayApps,
                true,
              );
            },
          });
          return;
        } else {
          return notice(
            "No bank account",
            `${appName(payApp)} needs a bank account to link to. Apply for one in Assets → Bank.`,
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
  sList.innerHTML = `<div class="row">${bankLogo(app.logo, "1f4b3")}<div class="t"><b>${appName(app)}</b><span>Linked to ${bankFor()} · since ${state.payApps[app.id].since}</span></div></div>${activityRow(txs, "appAct")}<div class="sec">Account</div><div class="row sm" id="appUnlink"><img src="${socIcon("delete")}"><div class="t"><b>Delete</b><span>Unlink and delete your ${appName(app)} account</span></div>${DOTS}</div>`;
  sList.scrollTop = 0;
  document.getElementById("appAct").onclick = () => {
    play("choice");
    activityCard(txs, `${appName(app)} Activity`);
  };
  document.getElementById("appUnlink").onclick = () => {
    play("choice");
    delete state.payApps[app.id];
    say(`I deleted my ${appName(app)} account.`);
    notice("Deleted", `You deleted your ${appName(app)} account.`, openPayApps, true);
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
        say(`My savings at ${bank.name} earned ${usd(interest)} in interest.`);
      }
    }
  }
  if ((state.cash || 0) > eraCash(20) && chance(0.04)) {
    const stolen = cents(state.cash * (0.3 + Math.random() * 0.7));
    state.cash = cents(state.cash - stolen);
    say(
      chance(0.5)
        ? `A thief broke in and stole ${usd(stolen)} I had hidden at home.`
        : `A fire at home burned ${usd(stolen)} of the cash I kept hidden there.`,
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
        say(`I made the last payment on my loan from ${loan.bank}.`);
      }
    } else if (++loan.missed >= 2) {
      const oldProp = (state.props || []).find((prop) => prop.old);
      state.bankLoan1800 = null;
      state.respect = clamp((state.respect ?? 40) - 6);
      if (oldProp) {
        state.props.splice(state.props.indexOf(oldProp), 1);
        say(`${loan.bank} foreclosed on my ${oldProp.name.toLowerCase()} because I couldn't repay my loan.`);
        queuePopup(() =>
          notice(
            "Foreclosed",
            `${loan.bank} took your ${oldProp.name.toLowerCase()} at ${oldProp.addr} to cover your unpaid loan.`,
            null,
            true,
          ),
        );
      } else {
        const money = state.money;
        state.money = 0;
        say(`${loan.bank} took me to court over my unpaid loan and seized my savings.`);
        queuePopup(() =>
          notice(
            "Taken to court",
            `The court ordered your savings of ${usd(money)} paid to ${loan.bank}, and the debt was written off.`,
            null,
            true,
          ),
        );
      }
    } else {
      say(`I couldn't make my loan payment to ${loan.bank} this year.`);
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
        ? `${bankName} collapsed and I lost ${usd(lost)} of my savings.`
        : `${bankName} closed its doors and my savings were moved to ${myBank.name}.`,
    );
    queuePopup(() =>
      notice(
        loss ? "Bank failed" : "Bank closed",
        loss
          ? `${bankName} has failed! You lost ${usd(lost)} of your savings. What was left went to ${myBank.name}.`
          : `${bankName} has closed. Your passbook savings were moved to ${myBank.name}.`,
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
        tag: "Bank Panic",
        iconSrc: "emoji/1f3e6.png",
        title: "Run on the Bank!",
        lead: `It's ${panic}. Crowds are lining up outside ${cur.name} to pull their money out, and rumors say the bank is about to fail. You have ${usd(state.money)} in your passbook.`,
        choices: [
          [
            "Join the line and withdraw it all",
            () => {
              const wipedOut = chance(0.6);
              const taken = wipedOut ? state.money : cents(state.money * (0.3 + Math.random() * 0.4));
              const left = cents(state.money - taken);
              state.money = 0;
              state.cash = cents((state.cash || 0) + taken);
              renderStats();
              say(
                wipedOut
                  ? `I stood in line during ${panic} and got all ${usd(taken)} of my savings out of ${cur.name}.`
                  : `I only got ${usd(taken)} out of ${cur.name} before it shut its doors during ${panic}. I lost ${usd(left)}.`,
              );
              notice(
                wipedOut ? "Got it out" : "Doors closed",
                wipedOut
                  ? `You pushed to the front and the teller counted out all ${usd(taken)}. It's hidden at home now.`
                  : `The bank ran out of coin and shut its doors with you still in line. You got ${usd(taken)} and lost the rest.`,
                null,
                true,
              );
            },
          ],
          [
            "Trust the bank",
            () => {
              if (!chance(BANK_RISK[cur.kind] || 0.2)) {
                say(`I trusted ${cur.name} during ${panic}, and it survived.`);
                return notice(
                  "It held",
                  `${cur.name} weathered the panic. Your savings are safe.`,
                  null,
                  true,
                );
              }
              const cut = cents(state.money * (0.4 + Math.random() * 0.6));
              state.money = cents(state.money - cut);
              renderStats();
              state.stats.Happiness = clamp(state.stats.Happiness - 10);
              say(`${cur.name} failed during ${panic} and I lost ${usd(cut)} of my savings.`);
              notice(
                "The bank failed",
                `${cur.name} suspended payments and never fully reopened. You lost ${usd(cut)}.`,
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
  const coins = ["Bitcoin", "Ethereum", "BTC", "ETH", "Solana", "Dogecoin"];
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
    const jobTitle = job.emp || job.c || "Work";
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
                ? [["child", `${kind.first} (${kind.g === "m" ? "Son" : "Daughter"})`]]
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
                  : "Mom",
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
            `You have new ${svcLabel}`,
            `@${shown}, see what you missed`,
            `${svcName}: your weekly recap`,
            "New activity on your account",
          ]),
          `${fmtN(rint(2, 200))} new notifications on @${shown}.`,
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
          "Unusual sign-in attempt",
          `Someone tried to sign in to @${shown} from ${pickR(["Russia", "Brazil", "Vietnam", "Nigeria", "an unknown device", "a VPN", "Romania", "India"])}. We blocked it. If this wasn't you, no action is needed.`,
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
            ? `${plain} (Username Collector)`
            : seller === "reseller"
              ? `${vaultName} (Username Reseller)`
              : plain;
        const bodyText =
          seller === "collector"
            ? `Hello, I collect rare usernames and @${shown} on ${svcName} would be a great fit for my collection. I can offer ${usd(price)}. Payment sent as soon as the name is transferred.`
            : seller === "reseller"
              ? `Hi, we buy and resell usernames. We'd like to make a quick offer of ${usd(price)} for your ${svcName} username @${shown}. Fast payment, no hassle.`
              : `Hi! I'm interested in buying your ${svcName} username @${shown}. Would you take ${usd(price)}? Let me know.`;
        const buyMail = mailTo(
          mailRec.addr,
          fromName,
          `Interested in @${shown}`,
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
    `Verify your ${label2} account`,
    `Welcome to ${label2}! Your account @${showHandle(key2)} is now verified and connected to ${addr2}.`,
  );
}
function pickEmail(index, done) {
  const usable = (state.emails || []).filter((mail) => !mail.hacked);
  if (!usable.length) {
    return notice(
      "Email needed",
      (state.emails || []).length
        ? `You're locked out of your email, so you can't sign up for ${index}. Recover it or make a new address in the Email section of Assets.`
        : `You need an email address to sign up for ${index}. Make one in the Email section of Assets.`,
      null,
      true,
    );
  }
  setTimeout(
    () =>
      socSelCard({
        icon: socIcon(usable[0].prov),
        title: "Pick an Email",
        tag: "Social",
        lead: `Which email should your ${index} account use?`,
        label: "Email:",
        opts: usable.map((m) => m.addr),
        btn: "Use this email",
        onGo: (choice) => done(usable[choice].addr),
      }),
    60,
  );
}
function emailRows() {
  const year = socYear();
  return (
    '<div class="sec">Email</div>' +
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
          return `<div class="row" data-soc="${prov}"><img src="${socIcon(prov)}"><div class="t"><b>${provName(prov)}${unreadCount ? ` <em>(${unreadCount} new)</em>` : ""}</b><span>${provMails.length ? `${provMails.length} address${provMails.length > 1 ? "es" : ""}` : "Make an email address"}</span></div>${CHEV}</div>`;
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
  return `<div class="row" id="assetEmail"><img src="${socIcon("gmail")}"><div class="t"><b>Email${unreadTotal ? ` <em>(${unreadTotal} new)</em>` : ""}</b><span>${mails.length ? `${mails.length} address${mails.length > 1 ? "es" : ""}` : "Make an email address"}</span></div>${CHEV}</div>`;
}
function openEmail() {
  if (isOldEra()) {
    return oldEraNo("email");
  }
  sTitle.textContent = "EMAIL";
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
      return `<div class="row" data-em="${index2}"><img src="${socIcon(prov3)}"><div class="t"><b>${mail6.addr}</b><span>${mail6.hacked ? '<img src="emoji/1f512.png" alt="" style="width:15px;height:15px;vertical-align:-2px;margin-right:4px">Can\'t sign in: password changed' : `${(mail6.inbox || []).length} emails${unread ? ` · ${unread} new` : ""}`}</span></div>${CHEV}</div>`;
    })
    .join(
      "",
    )}<div class="row" id="emNew"><img src="${socIcon(prov3)}"><div class="t"><b>New Address</b><span>Claim a ${provName(prov3)} address</span></div>${DOTS}</div>`;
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
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">Email</div>\n      <h4><img src="${socIcon(prov5)}" alt=""><span>New ${provName(prov5)} Address</span></h4>\n      <div class="lead">Pick your address (${min}-15 letters, numbers, dots or underscores).</div>\n      <label class="hr-lab">Address:</label><div class="hr-sel txt" style="display:flex;align-items:center"><input id="emName" maxlength="15" autocomplete="off" spellcheck="false"\n        style="flex:1;min-width:0;height:40px;border:none;background:transparent;font:inherit;font-size:17px;padding:0 4px 0 10px" placeholder="name"><span style="padding-right:10px;color:#666">@${domain3}</span></div>\n      <label class="hr-lab" style="margin-top:12px">Password:</label><div class="hr-sel txt"><input id="pwIn" maxlength="24" autocomplete="off" spellcheck="false"\n        style="width:100%;height:40px;border:none;background:transparent;font:inherit;font-size:17px;padding:0 10px" value="${escAttr(usualPw())}"></div>\n      <div class="lead" id="pwHint" style="font-size:14px;margin:10px 0 18px"></div>\n      <button class="jm-apply ev-btn" id="pwGen">Make a strong password</button><button class="jm-apply ev-btn" id="socGo">Claim address</button>`;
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
      ? `You already use this password on ${reused} other account${reused > 1 ? "s" : ""}.`
      : "You don't use this password anywhere else.";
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
      return notice("Not allowed", "That address isn't allowed. Pick one without bad words.", null, true);
    }
    if (handle3.length < min) {
      return notice("Too short", `${provName(prov5)} addresses need at least ${min} characters.`, null, true);
    }
    if (pw2.length < 6) {
      return notice("Too short", "Passwords need at least 6 characters.", null, true);
    }
    const addr3 = `${handle3}@${domain3}`;
    if (emailClaimed(prov5, handle3, domain3) || (state.emails || []).some((mail8) => mail8.addr === addr3)) {
      say(`I tried to make the email ${addr3}, but it was taken.`);
      return notice("Taken", `${addr3} is already taken.`, null, true);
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
      `Welcome to ${provName(prov5)}`,
      `Your new address ${addr3} is ready to use.`,
    );
    say(`I made a new email address: ${addr3}.`);
    openEmailProvider(prov5);
    notice("New email", `${addr3} is yours.`, null, true);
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
  sTitle.textContent = "INBOX";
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
      ? `<div class="row sm" id="emLinked"><img src="emoji/1f465.png"><div class="t"><b>Linked Accounts <em>(${socials.length + linked2.length})</em></b><span>${socials.length} yours · ${linked2.length} from strangers</span></div>${DOTS}</div>`
      : "";
  const pwRow = `<div class="row sm" id="emPw"><img src="emoji/1f512.png"><div class="t"><b>Password</b><span>Change the password for this address</span></div>${DOTS}</div>`;
  const secParts = [
    mail9.sec && mail9.sec.q && "question",
    mail9.phone && "phone",
    mail9.backup && "backup email",
  ].filter(Boolean);
  const secRow = `<div class="row sm" id="emSec"><img src="emoji/1f6e1-fe0f.png" onerror="this.onerror=null;this.src='emoji/1f512.png'"><div class="t"><b>Security</b><span>${secParts.length ? `Recovery: ${secParts.join(", ")}` : "Add recovery options (question, phone, backup email)"}</span></div>${CHEV}</div>`;
  const compose = window.mailCompose
    ? `<div class="row sm" id="emNew"><img src="emoji/270f-fe0f.png" onerror="this.onerror=null;this.src='emoji/1f4e7.png'"><div class="t"><b>New Email</b><span>Write to family, friends or your partner</span></div>${CHEV}</div>`
    : "";
  sList.innerHTML = `<div class="sec">${mail9.addr}</div>${compose}${pwRow}${secRow}${secHtml}${inbox.length ? inbox.map((msg, index3) => `<div class="row sm" data-mail="${index3}"><img src="${mailIcon(msg, back)}"><div class="t"><b>${msg.unread ? "● " : ""}${emojify(msg.subj, Math.floor((msg.t || 0) / 400) || socYear())}</b><span>${msg.from}${msg.fa ? ` &lt;${msg.fa}&gt;` : ""} · ${msg.date}</span></div>${DOTS}</div>`).join("") : `<div class="row dis"><img src="${socIcon(back)}"><div class="t"><b>No emails</b><span>Your inbox is empty</span></div></div>`}`;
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
        say(`I changed the password on ${mail9.addr}.`);
        notice("Password changed", `${mail9.addr} has a new password.`, () => openInbox(mail9, back), true);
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
        "Linked Accounts",
        `Accounts using ${mail9.addr}.${linked2.length ? " Strangers keep putting your address in when they sign up for things." : ""}<table class="nt">${usingLines}</table>`,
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
          `<img class="nt-ico" src="${mailIcon(chosen, back)}" alt="">${chosen.subj.replace(EMOJI_RX, "").trim() || "Email"}`,
          `<b>From:</b> ${chosen.from}${chosen.fa ? `<br>&lt;${chosen.fa}&gt;` : ""}<br><b>To:</b> ${mail9.addr}<br><b>Date:</b> ${chosen.date}<br><br>${isRbxBcMail(chosen) ? rbxBcMailBody() : emojify(chosen.body, year4)}`,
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
  "What was the name of your first pet?",
  "What city were you born in?",
  "What is your mother's maiden name?",
  "What was your first school called?",
  "What is your favorite food?",
  "What was your childhood nickname?",
];
const myPhone = () =>
  (state.phoneNum ||= `(${rint(201, 989)}) ${rint(200, 999)}-${String(rint(0, 9999)).padStart(4, "0")}`);
const maskPhone = (phone) => `(•••) •••-${String(phone).slice(-4)}`;
function emailSecurity(mail11, back2) {
  const provLabel = provName(back2);
  const again = () => emailSecurity(mail11, back2);
  sTitle.textContent = "SECURITY";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => openInbox(mail11, back2);
  const others = (state.emails || []).filter((other) => other !== mail11);
  sList.innerHTML = `<div class="sec">${mail11.addr}</div><div class="row sm" id="secQ"><img src="emoji/2753.png" onerror="this.onerror=null;this.src='emoji/1f512.png'"><div class="t"><b>Security Question</b><span>${mail11.sec && mail11.sec.q ? escAttr(mail11.sec.q) : "Not set"}</span></div>${DOTS}</div><div class="row sm" id="secP"><img src="emoji/1f4f1.png" onerror="this.onerror=null;this.src='emoji/1f512.png'"><div class="t"><b>Recovery Phone</b><span>${mail11.phone ? maskPhone(mail11.phone) : "Not set"}</span></div>${DOTS}</div><div class="row sm" id="secB"><img src="emoji/1f4e7.png" onerror="this.onerror=null;this.src='emoji/1f512.png'"><div class="t"><b>Backup Email</b><span>${mail11.backup ? escAttr(mail11.backup) : "Not set"}</span></div>${DOTS}</div><div class="row dis"><img src="emoji/1f4a1.png" onerror="this.onerror=null;this.src='emoji/1f512.png'"><div class="t"><b>Tip</b><span>Each one gives you a better chance of getting back in if ${provLabel} is ever hacked</span></div></div>`;
  sList.scrollTop = 0;
  document.getElementById("secQ").onclick = () => {
    play("choice");
    socSelCard({
      icon: socIcon(back2),
      tag: "Security",
      title: "Security Question",
      lead: "Pick a question only you know the answer to.",
      label: "Question:",
      opts: SEC_QS,
      btn: "Next",
      onGo: (index4) =>
        setTimeout(() => {
          ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">Security</div>\n          <h4><img src="${socIcon(back2)}" alt=""><span>Your Answer</span></h4><div class="lead">${escAttr(SEC_QS[index4])}</div>\n          <label class="hr-lab">Answer:</label><div class="hr-sel txt"><input id="secA" maxlength="40" autocomplete="off" spellcheck="false" style="width:100%;height:40px;border:none;background:transparent;font:inherit;font-size:16px;padding:0 10px"></div>\n          <button class="jm-apply ev-btn" id="socGo">Save</button>`;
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
              return notice("No answer", "Type an answer first.", again, true);
            }
            mail11.sec = {
              q: SEC_QS[index4],
              a: answer,
            };
            say(`I set a security question on ${mail11.addr}.`);
            notice("Saved", "Your security question is set.", again, true);
          };
          evWrap.classList.add("open");
        }, 60),
    });
  };
  document.getElementById("secP").onclick = () => {
    play("choice");
    if (state.age < 10 || socYear() < 1998) {
      return notice(
        "No phone",
        socYear() < 1998 ? "Hardly anyone has a cell phone yet." : "You don't have a phone of your own yet.",
        again,
        true,
      );
    }
    socSelCard({
      icon: socIcon(back2),
      tag: "Security",
      title: "Recovery Phone",
      lead: mail11.phone
        ? `Your recovery phone is ${maskPhone(mail11.phone)}.`
        : `Add your phone number (${myPhone()}) so ${provLabel} can text you a code if you get locked out.`,
      label: "Phone:",
      opts: mail11.phone ? ["Keep it", "Remove it"] : [`Add ${myPhone()}`, "Not now"],
      btn: "Save",
      onGo: (step) => {
        if (mail11.phone || step !== 0) {
          if (mail11.phone && step === 1) {
            mail11.phone = null;
            say(`I removed my phone number from ${mail11.addr}.`);
          }
        } else {
          mail11.phone = myPhone();
          say(`I added my phone number to ${mail11.addr}.`);
        }
        again();
      },
    });
  };
  document.getElementById("secB").onclick = () => {
    play("choice");
    if (!others.length) {
      return notice(
        "No other address",
        "Make another email address first, then you can use it as a backup.",
        again,
        true,
      );
    }
    socSelCard({
      icon: socIcon(back2),
      tag: "Security",
      title: "Backup Email",
      lead: `A second address ${provLabel} can send a recovery link to.`,
      label: "Backup:",
      opts: [...others.map((mail12) => mail12.addr), "None"],
      btn: "Save",
      onGo: (pos) => {
        mail11.backup = pos < others.length ? others[pos].addr : null;
        say(
          mail11.backup
            ? `I set ${mail11.backup} as the backup for ${mail11.addr}.`
            : `I removed the backup email from ${mail11.addr}.`,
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
  say(`I made another ${label3} account, @${state.social[newKey].handle}.`);
  openSocialAccount(newKey);
  notice(
    "New account",
    `You made a new ${label3} account, @${state.social[newKey].handle}. Change its username any time.`,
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
