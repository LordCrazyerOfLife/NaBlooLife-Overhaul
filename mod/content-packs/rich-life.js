/* [mod] Rich Life for NaBlooLife (local mod).
 *
 * What happens when you get rich:
 *  - Money requests: family and friends text you for a loan; say no and they get angry (relationship drops).
 *  - Paparazzi: buying a mansion or a supercar when you are famous (or very rich) hits the news ticker.
 *  - Envy and scams: fake investments, romance and "prince" scams, and a break-in when you show off too much.
 *  - Police heat: showing off things you cannot explain with your job raises it; detectives knock at 45+.
 *  - Fans vs. critics: comments change with your fame and how much people like you.
 *  - Taxes: a tax season every year you earn a lot (declare it all, declare half, or hire an accountant) and
 *    audits when you cheat and show off.
 *
 * State lives in state.richlife. Texts are kept static (people, amounts and items go in rows) so ES/PT can translate.
 * API: FL_RICH.state(), FL_RICH.yearly(true) to force the yearly events for testing.
 */
(() => {
  "use strict";
  if (window.FL_RICH) return;

  const rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const warn = (w, e) => console.warn("[rich-life] " + w, e);
  const usdf = (n) => {
    try {
      return usd(n);
    } catch {
      return "$" + Math.round(n).toLocaleString("en-US");
    }
  };
  const roundAmt = (n) => (n >= 20000 ? Math.round(n / 1000) * 1000 : Math.round(n / 500) * 500);

  // ------------------------------------------------------------------ state
  const R = () => {
    if (!state.richlife || typeof state.richlife !== "object") state.richlife = {};
    const s = state.richlife;
    s.love ??= 55; // how much people like you (0-100)
    s.flaunt ??= 0; // how much you show off (0-100)
    s.heat ??= 0; // police attention (0-100)
    s.undeclared ??= 0; // income you hid from the tax office
    s.lastNW ??= null;
    s.seenProps ??= null;
    s.seenCars ??= null;
    s.loans ??= [];
    s.asked ??= {};
    s.auditAge ??= -9;
    s.yearDone ??= -1;
    return s;
  };
  const bank = () => (typeof bankTotal === "function" ? bankTotal() : Number(state.money) || 0);
  const propsVal = () => (state.props || []).reduce((s, p) => s + Math.round((p.price || 0) * (0.8 + (p.cond || 0) / 250)), 0);
  const carsVal = () => (state.cars || []).reduce((s, c) => s + (c.price || 0), 0);
  const worth = () => bank() + propsVal() + carsVal();
  const refresh = () => {
    try {
      renderStats();
    } catch {}
  };
  const stat = (k, d) => {
    if (state.stats) state.stats[k] = cl((Number(state.stats[k]) || 0) + d);
    refresh();
  };
  // takes money from cash first, then from bank accounts. false if you cannot cover it
  const spend = (n) => {
    n = Math.round(n);
    if (n <= 0) return true;
    if (bank() < n) return false;
    let left = n;
    const cash = Math.min(Number(state.money) || 0, left);
    state.money -= cash;
    left -= cash;
    for (const a of state.bankAccts || []) {
      if (left <= 0) break;
      const t = Math.min(a.bal || 0, left);
      a.bal -= t;
      left -= t;
    }
    refresh();
    return true;
  };
  const fameNow = () => {
    let best = 0;
    try {
      for (const k of Object.keys(state)) {
        const o = state[k];
        if (!o || typeof o !== "object" || Array.isArray(o)) continue;
        if (typeof o.fame === "number" && o.fame >= 0 && o.fame <= 100) best = Math.max(best, o.fame);
      }
    } catch {}
    return Math.round(best);
  };
  const myName = () => `${state.first || FL_I18N.L("ACCOUNT_SECURITY_SOMEONE")} ${typeof SURNAME !== "undefined" ? SURNAME : ""}`.trim();
  const who = () => {
    const f = state.futbol,
      n = state.nba;
    if (f && f.active && !f.retired && f.pro) return FL_I18N.L("CAREER_DOCK_FOOTBALLER");
    if (n && n.active && !n.retired && n.stage === "pro") return L("RICH_LIFE_NBA_PLAYER");
    if (fameNow() >= 35) return FL_I18N.L("ACCOUNT_MARKET_CELEBRITY");
    if (worth() >= 50e6) return FL_I18N.L("RICH_LIFE_TYCOON");
    return L("RICH_LIFE_LOCAL_MILLIONAIRE");
  };
  const enabled = () => !state.dead && state.era !== "1800s" && state.age >= 16;
  const later = (fn, ms = 1700) => setTimeout(() => (typeof whenClear === "function" ? whenClear(fn) : fn()), ms);
  const card = (o) => {
    try {
      jCard({ tag: L("RICH_LIFE_RICH_LIFE"), ...o });
    } catch (e) {
      warn("card", e);
    }
  };
  const note = (t, m, cb) => notice(t, m, cb || null, true);
  const logLine = (s) => {
    try {
      say(s);
    } catch {}
  };
  const news = (text) => {
    try {
      window.FL_JUICE2 && FL_JUICE2.addNews && FL_JUICE2.addNews(text);
    } catch {}
  };
  const banner = (kind, name, text) => {
    try {
      window.FL_JUICE2 && FL_JUICE2.say({ kind, name, p: null }, text);
    } catch {}
  };

  // ------------------------------------------------------------------ people
  const people = () => {
    const out = [];
    const ok = (p) => p && !p.dead;
    (state.parents || []).filter(ok).forEach((p) => out.push({ role: p.role === "Mother" ? FL_I18N.L("EMAIL_POOL_MOM") : FL_I18N.L("LIFE_STAGES_DAD"), name: p.role === "Mother" ? FL_I18N.L("EMAIL_POOL_MOM") : FL_I18N.L("LIFE_STAGES_DAD"), p, close: true }));
    (state.family || []).filter((f) => f.kind === "sibling" && ok(f)).slice(0, 4).forEach((p) => out.push({ role: FL_I18N.L("LIFE_AND_SIBLING"), name: p.first, p }));
    (state.family || []).filter((f) => f.kind === "child" && ok(f) && (f.age || 0) >= 18).slice(0, 3).forEach((p) => out.push({ role: FL_I18N.L("AVATAR_AND_CHILD"), name: p.first, p }));
    (state.friends || []).filter(ok).slice(0, 6).forEach((p) => out.push({ role: FL_I18N.L("KID_EVENTS_FRIEND"), name: p.first, p }));
    return out;
  };
  const nudge = (c, d) => {
    try {
      if (c.p && typeof c.p.rel === "number") c.p.rel = cl(c.p.rel + d);
    } catch {}
  };

  // ------------------------------------------------------------------ 1. money requests
  const REASONS = [
    L("RICH_LIFE_MY_CAR_BROKE_DOWN_AND"),
    L("RICH_LIFE_I_AM_A_LITTLE_SHORT"),
    L("RICH_LIFE_I_HAVE_A_BUSINESS_IDEA"),
    L("RICH_LIFE_I_GOT_INTO_SOME_TROUBLE"),
    L("RICH_LIFE_MEDICAL_BILLS_ARE_CRUSHING_ME"),
    L("RICH_LIFE_I_SAW_YOU_ARE_DOING"),
  ];
  function requestEvent(done) {
    const s = R();
    const c = pick(people().filter((x) => (s.asked[x.name + x.role] ?? -9) < state.age - 1));
    if (!c) return done();
    s.asked[c.name + c.role] = state.age;
    const total = bank();
    const amt = Math.max(1500, roundAmt(total * (ri(2, 8) / 100)));
    const half = roundAmt(amt / 2);
    const reason = pick(REASONS);
    card({
      iconSrc: "emoji/1f4b8.png",
      title: L("RICH_LIFE_CAN_YOU_LEND_ME_MONEY"),
      lead: `"${reason}"`,
      rows: [
        [FL_I18N.L("SERIAL_KILLER_FROM"), c.name === c.role ? c.name : `${c.name} (${c.role})`],
        [L("RICH_LIFE_THEY_ASK_FOR"), usdf(amt)],
        [FL_I18N.L("JOBS_BANK"), usdf(bank())],
      ],
      choices: [
        [
          L("FAMILY_EVENTS_LEND_IT"),
          () => {
            if (!spend(amt)) {
              note(L("MY_JOB_NOT_ENOUGH_MONEY"), L("LANDLORD_YOU_CANNOT_COVER_THAT_RIGHT"));
            } else {
              nudge(c, ri(3, 8));
              s.love = cl(s.love + 3);
              if (rnd() < 0.55) s.loans.push({ name: c.name, role: c.role, amt, due: state.age + ri(1, 3) });
              logLine(L("RICH_LIFE_I_LENT_SOME_MONEY", { NAME: c.name }));
            }
            done();
          },
        ],
        [
          L("CRYPTO_RICH_GIVE_HALF"),
          () => {
            if (!spend(half)) note(L("MY_JOB_NOT_ENOUGH_MONEY"), L("LANDLORD_YOU_CANNOT_COVER_THAT_RIGHT"));
            else {
              nudge(c, ri(1, 4));
              s.love = cl(s.love + 2);
              logLine(L("RICH_LIFE_I_GAVE_SOME_MONEY", { NAME: c.name }));
            }
            done();
          },
        ],
        [
          L("KID_EVENTS_SAY_NO_2"),
          () => {
            nudge(c, -ri(6, 18));
            s.love = cl(s.love - 3);
            stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), -ri(0, 2));
            logLine(L("RICH_LIFE_I_REFUSED_TO_LEND_MONEY", { NAME: c.name }));
            if (rnd() < 0.6) {
              const ang = {
                Mom: L("RICH_LIFE_I_DID_NOT_RAISE_YOU"),
                Dad: L("RICH_LIFE_MONEY_CHANGED_YOU_DO_NOT"),
                Sibling: L("RICH_LIFE_YOU_HAVE_EVERYTHING_AND_YOU"),
                Child: L("RICH_LIFE_I_WILL_REMEMBER_THIS"),
                Friend: L("RICH_LIFE_REAL_FRIENDS_DO_NOT_FORGET"),
              };
              setTimeout(() => banner("friend", c.name, ang[c.role] || L("RICH_LIFE_FINE_FORGET_I_ASKED")), 2500);
            }
            done();
          },
          "gray",
        ],
      ],
    });
  }
  function settleLoans() {
    const s = R();
    const due = s.loans.filter((l) => l.due <= state.age);
    s.loans = s.loans.filter((l) => l.due > state.age);
    for (const l of due) {
      if (rnd() < 0.55) {
        const back = Math.round(l.amt * 1.1);
        state.money += back;
        refresh();
        setTimeout(() => banner("friend", l.name, L("RICH_LIFE_I_PAID_YOU_BACK_WITH")), 2200);
      } else {
        s.love = cl(s.love - 1);
        setTimeout(() => banner("friend", l.name, L("RICH_LIFE_ABOUT_THAT_MONEY_THINGS_ARE")), 2200);
      }
    }
  }

  // ------------------------------------------------------------------ 2. paparazzi + showing off
  const EXOTIC = /bugatti|ferrari|lambo|rolls|mclaren|porsche|bentley|maserati|aston|koenigsegg|pagani/i;
  function onPurchase(kind, item) {
    const s = R();
    const price = item.price || 0;
    const thing = kind === "car" ? `${item.make || ""} ${item.model || item.name || "car"}`.trim() : item.name || "house";
    const big = kind === "car" ? price >= 150000 || EXOTIC.test(thing) : price >= 1e6;
    if (!big) return;
    const pay = state.job && state.job.pay > 0 ? state.job.pay : 0;
    const unexplained = price > Math.max(50000, pay * 12);
    const f = kind === "car" ? (price >= 400000 ? 12 : 8) : price >= 5e6 ? 14 : 8;
    s.flaunt = cl(s.flaunt + f);
    s.heat = cl(s.heat + (unexplained ? 10 : 3));
    s.love = cl(s.love - (price >= 5e6 ? 2 : 1));
    if (fameNow() >= 20 || worth() >= 5e6) {
      news(L("RICH_LIFE_BUYS_A_WORTH", { WHO: who(), MY_NAME: myName(), THING: thing, USDF: usdf(price) }));
      if (fameNow() >= 20 && rnd() < 0.5) {
        const h = "@" + pick(["maria", "juan", "carlos", "ana", "dani", "luis", "sofi"]) + ri(10, 99);
        setTimeout(
          () =>
            banner(
              "fan",
              h,
              s.love >= 55 ? L("RICH_LIFE_SEEING_YOU_BUY_THAT_MAKES") : L("RICH_LIFE_MUST_BE_NICE_TO_BUY"),
            ),
          2500,
        );
      }
    }
  }
  function watchPurchases() {
    const s = R();
    const np = (state.props || []).length,
      nc = (state.cars || []).length;
    if (s.seenProps == null || s.seenCars == null) {
      s.seenProps = np;
      s.seenCars = nc;
      return;
    }
    if (np > s.seenProps) state.props.slice(s.seenProps).forEach((p) => onPurchase("prop", p));
    if (nc > s.seenCars) state.cars.slice(s.seenCars).forEach((c) => onPurchase("car", c));
    s.seenProps = np;
    s.seenCars = nc;
  }

  // ------------------------------------------------------------------ 3. scams + envy
  const SCAMS = [
    { who: L("RICH_LIFE_BRAD_PRIVATE_FUND_MANAGER"), pitch: L("RICH_LIFE_GUARANTEED_300_RETURNS_IN_SIX") },
    { who: L("RICH_LIFE_A_DISTANT_RELATIVE_ABROAD"), pitch: L("RICH_LIFE_I_NEED_TO_MOVE_A") },
    { who: L("RICH_LIFE_VALENTINA_SOMEONE_YOU_MATCHED_WITH"), pitch: L("RICH_LIFE_I_WANT_TO_FLY_TO") },
    { who: L("RICH_LIFE_A_LUXURY_CONTRACTOR"), pitch: L("RICH_LIFE_I_CAN_REDO_YOUR_WHOLE") },
  ];
  function scamEvent(done) {
    const s = R();
    const sc = pick(SCAMS);
    const amt = Math.max(10000, roundAmt(Math.min(bank() * (ri(5, 14) / 100), 2e6)));
    const fee = Math.max(2000, roundAmt(amt * 0.05));
    card({
      iconSrc: "emoji/1f4b3.png",
      title: L("RICH_LIFE_INVESTMENT_OPPORTUNITY"),
      lead: `"${sc.pitch}"`,
      rows: [
        [FL_I18N.L("SERIAL_KILLER_FROM"), sc.who],
        [L("RICH_LIFE_THEY_WANT"), usdf(amt)],
      ],
      choices: [
        [
          FL_I18N.L("FAMILY_EVENTS_INVEST"),
          () => {
            if (!spend(amt)) {
              note(L("MY_JOB_NOT_ENOUGH_MONEY"), L("LANDLORD_YOU_CANNOT_COVER_THAT_RIGHT"));
              return done();
            }
            const r = rnd();
            if (r < 0.78) {
              stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), -ri(4, 9));
              logLine(L("RICH_LIFE_I_GOT_SCAMMED_OUT_OF"));
              note(FL_I18N.L("SOCIAL_ACCOUNTS_SCAMMED"), L("RICH_LIFE_THE_NUMBER_IS_DISCONNECTED_AND"), done);
              if (fameNow() >= 20) news(L("RICH_LIFE_FALLS_FOR_A_FAKE_INVESTMENT", { WHO: who(), MY_NAME: myName() }));
            } else if (r < 0.9) {
              state.money += amt;
              refresh();
              note(FL_I18N.L("CRIME_AND_PHEW"), L("RICH_LIFE_IT_WAS_SLOW_AND_BORING"), done);
            } else {
              state.money += Math.round(amt * 1.6);
              refresh();
              logLine(L("RICH_LIFE_A_RISKY_INVESTMENT_PAID_OFF"));
              note(L("RICH_LIFE_IT_PAID_OFF"), L("RICH_LIFE_AGAINST_ALL_ODDS_IT_WAS"), done);
            }
          },
        ],
        [
          L("RICH_LIFE_HAVE_A_LAWYER_CHECK_IT"),
          () => {
            if (!spend(fee)) {
              note(L("MY_JOB_NOT_ENOUGH_MONEY"), L("LANDLORD_YOU_CANNOT_COVER_THAT_RIGHT"));
              return done();
            }
            if (rnd() < 0.88) {
              stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), ri(1, 3));
              note(L("RICH_LIFE_DODGED_IT"), L("RICH_LIFE_YOUR_LAWYER_CONFIRMS_IT_IS"), done);
            } else {
              state.money += Math.round(amt * 0.4);
              refresh();
              note(L("RICH_LIFE_IT_WAS_REAL"), L("RICH_LIFE_YOUR_LAWYER_SAYS_IT_IS"), done);
            }
          },
        ],
        [L("MILEV_GENERAL_IGNORE_IT"), () => done(), "gray"],
      ],
    });
  }
  function breakIn(done) {
    const s = R();
    const loss = Math.min(Math.round((Number(state.money) || 0) * (ri(1, 4) / 100)), 300000);
    if (loss < 1000) return done();
    state.money -= loss;
    s.flaunt = cl(s.flaunt - 10);
    stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), -ri(3, 7));
    refresh();
    logLine(L("RICH_LIFE_SOMEONE_BROKE_INTO_MY_HOUSE"));
    card({
      iconSrc: "emoji/1f6a8.png",
      title: "Break-in",
      lead: L("RICH_LIFE_SOMEBODY_SAW_YOU_IN_THE"),
      rows: [[FL_I18N.L("BASKETBALL_STOLEN"), usdf(loss)]],
      ok: () => done(),
    });
  }

  // ------------------------------------------------------------------ 4. police heat
  function detectives(done) {
    const s = R();
    const fee = Math.max(5000, roundAmt(worth() * 0.01));
    card({
      iconSrc: "emoji/1f575-fe0f.png",
      title: L("RICH_LIFE_DETECTIVES_AT_THE_DOOR"),
      lead: L("RICH_LIFE_TWO_DETECTIVES_WANT_TO_KNOW"),
      rows: [
        [L("RICH_LIFE_POLICE_ATTENTION"), `${Math.round(s.heat)}%`],
        [L("RICH_LIFE_LAWYER_FEE"), usdf(fee)],
      ],
      choices: [
        [
          L("RICH_LIFE_SHOW_YOUR_RECORDS"),
          () => {
            const clean = s.undeclared < Math.max(100000, worth() * 0.02);
            if (rnd() < (clean ? 0.9 : 0.3)) {
              s.heat = 15;
              note(FL_I18N.L("MINING_AND_CLEARED"), L("RICH_LIFE_YOUR_RECORDS_CHECK_OUT_THEY"), done);
            } else {
              s.heat = 30;
              const fine = Math.round(Math.min(bank() * 0.05, 1e6));
              spend(fine);
              note(FL_I18N.L("RICH_LIFE_QUESTIONS"), L("RICH_LIFE_THEY_FIND_GAPS_IN_YOUR", { USDF: usdf(fine) }), done);
            }
          },
        ],
        [
          L("BLACKMARKET_CALL_YOUR_LAWYER"),
          () => {
            if (!spend(fee)) {
              note(L("MY_JOB_NOT_ENOUGH_MONEY"), L("LANDLORD_YOU_CANNOT_COVER_THAT_RIGHT"));
              return done();
            }
            s.heat = 20;
            note(L("SERIAL_KILLER_LAWYERED_UP"), L("RICH_LIFE_YOUR_LAWYER_DOES_THE_TALKING"), done);
          },
        ],
        [
          L("MILEV_RANGERS_SAY_NOTHING"),
          () => {
            if (rnd() < 0.5) {
              s.heat = 25;
              note(L("RICH_LIFE_THEY_LEAVE"), L("RICH_LIFE_THEY_LEAVE_A_CARD_ON"), done);
            } else {
              s.heat = 30;
              done();
              typeof arrest === "function" ? arrest(L("SPECIAL_CRIME_MONEY_LAUNDERING"), [2, 6]) : note(FL_I18N.L("POOR_FAMILY_ARRESTED"), L("RICH_LIFE_THEY_TAKE_YOU_IN_FOR"));
            }
          },
          "gray",
        ],
      ],
    });
  }

  // ------------------------------------------------------------------ 5. fans vs. critics
  const FAN_UP = [L("RICH_LIFE_YOU_ARE_THE_REASON_I"), L("RICH_LIFE_BEST_IN_THE_GAME_AND"), L("RICH_LIFE_YOU_DESERVE_EVERY_PENNY"), L("RICH_LIFE_JUST_GOT_YOUR_AUTOGRAPH_BEST")];
  const FAN_DOWN = [L("RICH_LIFE_OVERRATED_AND_OVERPAID"), L("RICH_LIFE_MUST_BE_NICE_TO_BUY_2"), L("RICH_LIFE_NEVER_GAVE_A_CENT_TO"), L("RICH_LIFE_ANOTHER_RICH_PERSON_WHO_FORGOT")];
  const FAN_MIX = [L("RICH_LIFE_LOVE_YOUR_WORK_BUT_THE"), L("RICH_LIFE_GREAT_PLAYER_WISH_YOU_WERE"), L("RICH_LIFE_SOME_SAY_YOU_ARE_A")];
  function fanComment() {
    const s = R();
    if (fameNow() < 15 && worth() < 5e6) return;
    if (rnd() > 0.5) return;
    const up = s.love >= 60,
      down = s.love <= 38;
    const text = pick(up ? FAN_UP : down ? FAN_DOWN : FAN_MIX);
    const h = "@" + pick(["maria", "juan", "carlos", "ana", "dani", "luis", "sofi", "pepe"]) + ri(10, 99);
    stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), up ? ri(1, 3) : down ? -ri(1, 3) : 0);
    setTimeout(() => banner("fan", h, text), 1500);
  }

  // ------------------------------------------------------------------ 6. taxes + audits
  const RATE = 0.2;
  function taxSeason(base, done) {
    const s = R();
    const honest = Math.round(base * RATE);
    const half = Math.round(base * RATE * 0.5);
    const acct = Math.round(base * 0.15);
    const payCap = (n) => Math.min(n, Math.floor(bank() * 0.9));
    const finish = () => {
      s.lastNW = worth();
      done();
    };
    card({
      iconSrc: "emoji/1f9fe.png",
      title: L("RICH_LIFE_TAX_SEASON"),
      lead: L("RICH_LIFE_THE_TAX_OFFICE_WANTS_TO"),
      rows: [
        [L("RICH_LIFE_INCOME_THIS_YEAR"), usdf(base)],
        [L("RICH_LIFE_DECLARE_EVERYTHING"), usdf(honest)],
        [L("RICH_LIFE_DECLARE_HALF"), usdf(half)],
        [L("RICH_LIFE_WITH_AN_ACCOUNTANT"), usdf(acct)],
      ],
      choices: [
        [
          L("RICH_LIFE_DECLARE_EVERYTHING"),
          () => {
            spend(payCap(honest));
            s.heat = cl(s.heat - 8);
            s.love = cl(s.love + 2);
            logLine(L("RICH_LIFE_I_PAID_MY_TAXES_IN"));
            finish();
          },
        ],
        [
          L("RICH_LIFE_DECLARE_HALF"),
          () => {
            spend(payCap(half));
            s.undeclared += Math.round(base * 0.5);
            s.heat = cl(s.heat + 4);
            logLine(L("RICH_LIFE_I_DECLARED_LESS_THAN_I"));
            finish();
          },
          "gray",
        ],
        [
          L("RICH_LIFE_HIRE_AN_ACCOUNTANT"),
          () => {
            spend(payCap(acct));
            s.heat = cl(s.heat - 3);
            logLine(L("RICH_LIFE_MY_ACCOUNTANT_FILED_MY_TAXES"));
            finish();
          },
        ],
      ],
    });
  }
  function auditCheck(done) {
    const s = R();
    const w = worth();
    const risk = 0.02 + Math.min(0.45, (s.undeclared / Math.max(200000, w * 0.5)) * 0.5) + s.flaunt / 400 + s.heat / 300;
    if (w < 200000 || state.age - s.auditAge < 5 || rnd() > risk) return done();
    s.auditAge = state.age;
    const back = Math.round(s.undeclared * RATE);
    if (back <= 0) {
      stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), -1);
      s.flaunt = cl(s.flaunt - 10);
      if (fameNow() >= 20) news(L("RICH_LIFE_IS_AUDITED_BY_THE_TAX", { WHO: who(), MY_NAME: myName() }));
      return card({
        iconSrc: "emoji/1f9fe.png",
        title: L("BIZEMPIRE_TAX_AUDIT"),
        lead: L("RICH_LIFE_THE_TAX_OFFICE_WENT_THROUGH"),
        ok: () => done(),
      });
    }
    const lawyerFee = Math.max(5000, roundAmt(back * 0.1));
    if (fameNow() >= 20) news(L("RICH_LIFE_IS_AUDITED_BY_THE_TAX", { WHO: who(), MY_NAME: myName() }));
    card({
      iconSrc: "emoji/1f9fe.png",
      title: L("BIZEMPIRE_TAX_AUDIT"),
      lead: L("RICH_LIFE_THE_TAX_OFFICE_FOUND_INCOME"),
      rows: [
        [L("BIZEMPIRE_BACK_TAXES"), usdf(back)],
        [L("RICH_LIFE_WITH_PENALTY"), usdf(back * 2)],
        [L("RICH_LIFE_TAX_LAWYER"), usdf(lawyerFee)],
      ],
      choices: [
        [
          L("RICH_LIFE_PAY_BACK_TAXES_AND_PENALTY"),
          () => {
            spend(Math.min(back * 2, bank()));
            s.undeclared = 0;
            s.heat = cl(s.heat - 10);
            logLine(L("RICH_LIFE_I_PAID_THE_TAX_OFFICE"));
            done();
          },
        ],
        [
          L("RICH_LIFE_HIRE_A_TAX_LAWYER"),
          () => {
            if (!spend(lawyerFee)) {
              note(L("MY_JOB_NOT_ENOUGH_MONEY"), L("LANDLORD_YOU_CANNOT_COVER_THAT_RIGHT"));
              return done();
            }
            s.undeclared = 0;
            if (rnd() < 0.55) {
              spend(Math.min(back, bank()));
              note(FL_I18N.L("SERIAL_KILLER_SETTLED"), L("RICH_LIFE_YOUR_LAWYER_GETS_THE_PENALTY"), done);
            } else {
              spend(Math.min(back * 2, bank()));
              note(L("RICH_LIFE_LAWYER_FAILED"), L("RICH_LIFE_THE_PENALTY_STANDS_YOU_PAY"), done);
            }
          },
        ],
        [
          L("MILEV_PARARESCUE_FIGHT_IT"),
          () => {
            if (rnd() < 0.3) {
              s.undeclared = 0;
              s.heat = cl(s.heat + 8);
              note(L("CRIME_EXTRA_YOU_WON"), L("RICH_LIFE_THE_CASE_COLLAPSES_THE_TAX"), done);
            } else {
              s.undeclared = 0;
              spend(Math.min(back * 2, bank()));
              done();
              typeof arrest === "function" ? arrest(L("CRIME_AND_TAX_EVASION"), [1, 4]) : note(FL_I18N.L("POOR_FAMILY_ARRESTED"), L("RICH_LIFE_YOU_ARE_CHARGED_WITH_TAX"));
            }
          },
          "gray",
        ],
      ],
    });
  }

  // ------------------------------------------------------------------ yearly driver
  function yearly(force) {
    try {
      if (!enabled()) return;
      const s = R();
      if (!force && s.yearDone === state.age) return;
      s.yearDone = state.age;
      const flaunted = s.flaunt; // read before cooling down
      s.flaunt = cl(s.flaunt - 6);
      // heat: hidden income and showing off raise it, time cools it down
      s.heat = cl(s.heat - 4 + (s.undeclared > 0 ? Math.min(10, 2 + (s.undeclared / Math.max(1, worth())) * 60) : 0) + (flaunted >= 20 ? 4 : 0));
      s.love = cl(s.love + (s.love > 55 ? -1 : s.love < 55 ? 1 : 0)); // drifts back to normal
      watchPurchases();
      settleLoans();
      fanComment();
      const w = worth();
      const queue = [];
      if (s.lastNW == null) s.lastNW = w;
      const base = Math.max(0, w - s.lastNW);
      if (state.age >= 18 && base >= 250000) queue.push(taxSeason.bind(null, base));
      else s.lastNW = w;
      const extra = [];
      if (w >= 100000 && rnd() < (w >= 1e6 ? 0.28 : 0.18)) extra.push(requestEvent);
      if (w >= 300000 && rnd() < 0.12) extra.push(scamEvent);
      if (w >= 200000) extra.push(auditCheck);
      if (s.heat >= 45 && rnd() < 0.4) extra.push(detectives);
      if (w >= 1e6 && flaunted >= 15 && rnd() < 0.15) extra.push(breakIn);
      extra.sort(() => rnd() - 0.5);
      // detectives and audits come first, then at most one more popup
      const pri = extra.filter((f) => f === detectives || f === auditCheck);
      const rest = extra.filter((f) => f !== detectives && f !== auditCheck);
      queue.push(...pri.slice(0, 1), ...rest.slice(0, 1));
      const run = () => {
        const f = queue.shift();
        if (!f || state.dead) return;
        try {
          f(() => later(run, 500));
        } catch (e) {
          warn("event", e);
          later(run, 500);
        }
      };
      later(run);
    } catch (e) {
      warn("yearly", e);
    }
  }

  // ------------------------------------------------------------------ boot
  function boot() {
    if (typeof state === "undefined" || typeof renderStats !== "function" || typeof jCard !== "function" || !document.getElementById("ageBtn")) return setTimeout(boot, 150);
    const orig = renderStats;
    renderStats = function () {
      const r = orig.apply(this, arguments);
      try {
        if (state && !state.dead && state.props) watchPurchases();
      } catch {}
      return r;
    };
    document.getElementById("ageBtn").addEventListener("click", () => setTimeout(() => yearly(false), 1700));
    console.log("[rich-life] loaded");
  }
  window.FL_RICH = { state: R, yearly, worth, requestEvent, scamEvent, detectives, taxSeason, auditCheck, breakIn };
  boot();
})();
