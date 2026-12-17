/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = [
      "Hey, saw @{h} on {n}. I'll give you {amt} right now. Bet you could use the cash.",
      "I'll pay {amt} for @{h}. Rent's due soon, right? Easy money.",
      "{amt} for @{h}. Payment app ready. Don't overthink it.",
      "Quick money: {amt} for @{h}. You won't get a better offer.",
      "bro I'll give {amt} for @{h}. its just a name lol",
      "Selling @{h} for {amt} could cover your bills this month. Just saying.",
      "I know times are tough. {amt} for @{h}, today only.",
      "Someone like you doesn't need a name like @{h}. {amt}, final offer.",
    ],
    a = [
      "I represent a private buyer interested in @{h} on {n}. Opening offer: {amt}. Name your price.",
      "You're clearly doing well for yourself. Would {amt} move @{h}?",
      "My client would like @{h} for a new brand. {amt}, plus a signed NDA.",
      "Hello, family office here. We acquire digital assets. {amt} for @{h}.",
      "I know money isn't an issue for you, so I'll be direct: {amt} for @{h}.",
      "Our agency is launching a campaign and needs @{h}. Budget is {amt}.",
      "Consider this a courtesy offer of {amt} for @{h} before my client goes to {n} directly.",
      "We'll pay {amt} through escrow for @{h} on {n}. Our lawyers handle everything.",
    ],
    o = [
      "Hi! Long shot, but would you sell @{h} for {amt}?",
      "Love the name @{h}. I'd pay {amt} for it.",
      "Been looking for a name like @{h} for years. {amt}?",
      "Hey, I'm a small streamer and @{h} would be perfect. {amt} is all I have.",
      "Would you sell @{h} for {amt}? Serious buyer.",
      "Hey, is @{h} for sale? I can do {amt}.",
    ],
    t = [
      "I'll buy your whole account @{h}, followers and all, for {amt}.",
      "Want to sell @{h} with all {subs} followers? {amt}, I take everything.",
      "I flip big accounts. {amt} for @{h} as-is. You just hand over the login.",
      "Your {n} account @{h} has a great audience. I'll pay {amt} for it.",
      "Retiring from {n}? I'll buy @{h} off you for {amt}.",
    ],
    n = [
      [
        L("MAIL_SCAMS_QUICKCASH_PAWN"),
        L("MAIL_SCAMS_WE_BUY_ANYTHING"),
        L("MAIL_SCAMS_OLD_PHONES_JEWELRY_GAME_CONSOLES"),
      ],
      [
        "CashForCarsNow",
        L("MAIL_SCAMS_JUNK_CAR_WE_PAY_CASH"),
        "We'll tow it for free and pay up to {small}. Any condition, running or not.",
      ],
      [
        "PaydayPal",
        L("MAIL_SCAMS_NEED_MONEY_BEFORE_PAYDAY"),
        "Get up to {small} today. Only 389% APR. Approval guaranteed!",
      ],
      [
        "PlasmaPlus",
        "Earn {small} this month",
        "New donors earn {small} in their first month. Walk-ins welcome.",
      ],
      [
        L("MAIL_SCAMS_GOLDBUYERS_DIRECT"),
        L("MAIL_SCAMS_TURN_YOUR_GOLD_INTO_CASH"),
        L("MAIL_SCAMS_GRANDMA_S_JEWELRY_OLD_RINGS"),
      ],
      [
        "{person}",
        L("MAIL_SCAMS_YOUR_OLD_PHONE"),
        "Saw you're selling your phone. I'll give you {tiny} for it. Not a cent more.",
      ],
      [L("MAIL_SCAMS_RENTTOOWN_KING"), L("MAIL_SCAMS_BAD_CREDIT_NO_PROBLEM"), "Get a new TV for only {tiny} a week. For 4 years."],
      [
        "CashKwik",
        L("MAIL_SCAMS_SELL_YOUR_STUFF_IN_60"),
        L("MAIL_SCAMS_UPLOAD_A_PHOTO_OF_ANYTHING"),
      ],
      [
        "{person}",
        L("MAIL_SCAMS_YOUR_CAR"),
        "Hey, I'll buy your car for {small}. I know it's worth more, but I've got cash right now.",
      ],
      [
        L("MAIL_SCAMS_HOMEBUYERS_DIRECT"),
        L("MAIL_SCAMS_BEHIND_ON_RENT_OR_YOUR"),
        L("MAIL_SCAMS_WE_BUY_HOUSES_FROM_PEOPLE"),
      ],
      ["GameXchange", L("MAIL_SCAMS_TRADE_IN_YOUR_GAMES"), "Get {tiny} in store credit for your entire game collection!"],
      [
        "{person}",
        L("MAIL_SCAMS_SELLING_YOUR_STUFF"),
        "Heard you need money. I'll take your TV, couch and bike for {small} total. Today only.",
      ],
      [
        "TitleLoans4U",
        L("MAIL_SCAMS_CASH_FOR_YOUR_CAR_TITLE"),
        "Keep driving your car and get {small} today! (We keep the title.)",
      ],
      [
        "SurveyCash",
        "Make {tiny} a day from home!",
        L("MAIL_SCAMS_JUST_ANSWER_SURVEYS_TOTALLY_REAL"),
      ],
      [
        L("MAIL_SCAMS_WE_BUY_HOUSES"),
        L("MAIL_SCAMS_CASH_OFFER_FOR_YOUR_HOME"),
        "We buy houses in ANY condition. Our offer: {small}. Yes, for the whole house.",
      ],
    ],
    r = [
      [
        L("MAIL_SCAMS_SOTHEBY_S_PRIVATE_SALES"),
        L("MAIL_SCAMS_PRIVATE_ACQUISITION_INQUIRY"),
        L("MAIL_SCAMS_A_CLIENT_HAS_EXPRESSED_INTEREST"),
      ],
      [
        L("MAIL_SCAMS_MONACO_YACHT_BROKERS"),
        L("MAIL_SCAMS_INTERESTED_IN_SELLING_YOUR_YACHT"),
        "We have buyers waiting for vessels like yours. Offers starting at {big}.",
      ],
      [
        L("MAIL_SCAMS_LUXURY_ESTATES_GROUP"),
        L("MAIL_SCAMS_OFF_MARKET_OFFER_ON_YOUR"),
        "A buyer is prepared to offer {big} for your residence. Cash, no inspection.",
      ],
      [
        "{person} (Car Collector)",
        L("MAIL_SCAMS_ONE_OF_YOUR_CARS"),
        "I'm a collector and I'd like to buy one of your cars for {big}. You pick the model, I'll match the price.",
      ],
      [
        L("MAIL_SCAMS_PATEK_CONCIERGE"),
        L("MAIL_SCAMS_WATCH_TRADE_IN_PROGRAM"),
        "Upgrade your timepiece. We'll take your current watch toward a new one starting at {big}.",
      ],
      [
        L("MAIL_SCAMS_SKYCHARTER_PARTNERS"),
        L("MAIL_SCAMS_SELL_US_YOUR_FLIGHT_HOURS"),
        "We buy unused private jet hours at {mid} per hour.",
      ],
      [
        L("MAIL_SCAMS_ARTVAULT_ADVISORS"),
        L("MAIL_SCAMS_YOUR_ART_COLLECTION"),
        "Several clients are interested in contemporary works like yours. Valuations from {big}.",
      ],
      [
        L("MAIL_SCAMS_HAMPTONS_REALTY"),
        L("MAIL_SCAMS_SUMMER_HOUSE_WANTED"),
        "A celebrity client wants a summer home like yours. Offer: {big}.",
      ],
      [
        L("MAIL_SCAMS_WHALE_OTC_DESK"),
        L("MAIL_SCAMS_BULK_CRYPTO_OFFER"),
        "We'll buy your crypto in bulk at 2% above market. Minimum trade {big}.",
      ],
      [
        "{person}",
        L("MAIL_SCAMS_YOUR_PENTHOUSE"),
        "I'll pay {big} over asking for your penthouse. My wife saw it once. She wants it.",
      ],
      [
        L("MAIL_SCAMS_HERITAGE_AUCTION_HOUSE"),
        L("MAIL_SCAMS_CONSIGN_WITH_US"),
        L("MAIL_SCAMS_COLLECTORS_ARE_PAYING_RECORD_PRICES"),
      ],
      [
        L("MAIL_SCAMS_BESPOKE_MOTORS"),
        L("MAIL_SCAMS_YOUR_SUPERCAR"),
        "We buy low-mileage supercars. Cash offer: {big}, picked up by enclosed trailer.",
      ],
      [
        L("MAIL_SCAMS_PREMIER_DOMAIN_BROKERS"),
        L("MAIL_SCAMS_YOUR_DOMAIN_NAMES"),
        "We'd like to acquire any premium domains you own. Offers from {mid}.",
      ],
      [
        L("MAIL_SCAMS_ALPINE_PRIVATE_BANK"),
        L("MAIL_SCAMS_DISCREET_WEALTH_MANAGEMENT"),
        "Clients of your stature deserve discreet service. Minimum deposit {big}.",
      ],
      [
        L("MAIL_SCAMS_ELITE_CIRCLE_INVITATIONS"),
        L("MAIL_SCAMS_AN_EXCLUSIVE_INVITATION"),
        "For a one-time fee of {mid}, join the world's most exclusive club.",
      ],
    ],
    s = [
      "Saw @{h} got suspended on {n}. I buy banned accounts and appeal them myself. {amt}, fast.",
      "Banned accounts are my specialty. I'll give you {amt} for @{h} and handle the appeal.",
      "Your account @{h} is suspended. I know someone at {n} who can unban it. {amt} for the account.",
      "I'll take @{h} off your hands for {amt}. It's banned anyway, right? Easy money.",
      "Hey, I recover suspended {n} accounts. Sell me @{h} for {amt} and I'll get it back.",
      "Don't let @{h} rot. I'll pay {amt} and appeal it for you.",
      "I've unbanned 200+ {n} accounts. Sell @{h} to me for {amt}.",
      "Your banned account is worth {amt} to me. Just send me the login.",
      "@{h} is banned but the name is still valuable. {amt}, I'll deal with {n}.",
      "Banned? No problem. {amt} for @{h}. I just need your email and password.",
      "I'll buy @{h} as-is for {amt}. My team appeals these every week.",
      "Before {n} deletes @{h}, let me buy it. {amt}.",
      "I run an account recovery service. We buy suspended names like @{h} for {amt}.",
      "Real offer: {amt} for your suspended @{h}. Payment after the appeal goes through.",
      "{amt} for @{h}. Banned accounts sell great on the reseller market.",
    ],
    i = [
      [
        "{n} Support",
        L("MAIL_SCAMS_APPEAL_YOUR_SUSPENSION"),
        "Your account @{h} is eligible for reinstatement. Submit your appeal at {link}. You must verify your password.",
      ],
      [
        "{n} Trust & Safety",
        "Final notice: @{h} will be deleted",
        "Your suspended account will be permanently deleted in 24 hours unless you verify ownership at {link}.",
      ],
      [
        "{n} Appeals Team",
        L("MAIL_SCAMS_WE_RECEIVED_YOUR_APPEAL"),
        "To process your appeal for @{h}, please confirm your login details at {link}.",
      ],
      [
        "{n} Help Center",
        L("MAIL_SCAMS_REINSTATEMENT_FEE"),
        "A one-time reinstatement fee of {fee} is required to restore @{h}. Pay at {link}.",
      ],
      [
        "{n} Security",
        L("MAIL_SCAMS_VERIFY_YOUR_IDENTITY"),
        "We need to confirm you own @{h} before lifting the suspension. Sign in here: {link}.",
      ],
      [
        "{n} Moderator",
        "Mistaken ban on @{h}",
        "Our system banned you by mistake. Click {link} and sign in to fix it.",
      ],
      [
        "{n} Partner Program",
        L("MAIL_SCAMS_UNBAN_VERIFIED_BADGE"),
        "Get @{h} unbanned AND verified. Sign in at {link} to start.",
      ],
      [
        "{n} Legal",
        "Copyright claim on @{h}",
        "Your account was suspended over a copyright claim. File a counter-notice at {link}.",
      ],
      [
        L("MAIL_SCAMS_SUPPORT_TEAM"),
        "@{h} restoration",
        "Hello dear user, your {n} account can be restored. Reply with your password and email to this support.",
      ],
      ["{n} Community Team", L("MAIL_SCAMS_LAST_CHANCE_TO_APPEAL"), "Appeals close today. Sign in at {link} to keep @{h}."],
      [
        "{n} VIP Support",
        L("MAIL_SCAMS_PRIORITY_APPEAL"),
        "As a valued user, you qualify for a priority appeal. Verify at {link}.",
      ],
      [
        "{n} Account Review",
        "Your case #{case}",
        "Case #{case} about @{h} needs your password to continue: {link}",
      ],
    ],
    l = [
      [
        "{n} Security",
        L("MAIL_SCAMS_YOUR_ACCOUNT_HAS_BEEN_COMPROMISED"),
        "We detected unauthorized access to @{h}. Secure your account now: {link}.",
      ],
      [
        "{n} Support",
        "Unusual activity on @{h}",
        "Someone in {place} signed into your account. If this wasn't you, reset your password at {link}.",
      ],
      [
        "{n}",
        L("MAIL_SCAMS_YOUR_ACCOUNT_WILL_BE_DISABLED"),
        "@{h} was reported for suspicious activity. Verify within 24 hours at {link} or lose access.",
      ],
      [
        "{n} Security Team",
        L("MAIL_SCAMS_PASSWORD_RESET_REQUESTED"),
        "A password reset was requested for @{h}. Didn't ask for this? Cancel it here: {link}.",
      ],
      [
        "{n} Trust & Safety",
        L("MAIL_SCAMS_COPYRIGHT_VIOLATION"),
        "Your account @{h} will be deleted for copyright infringement. Appeal at {link}.",
      ],
      [
        "{n} Support",
        L("MAIL_SCAMS_VERIFY_YOUR_ACCOUNT"),
        "Under new security rules, every account must verify. Sign in at {link} to keep @{h}.",
      ],
      [
        "{n} Login Alert",
        "New sign-in from {place}",
        "Was this you? If not, click {link} and enter your password to lock your account.",
      ],
      [
        "{n} Billing",
        L("MAIL_SCAMS_PAYMENT_FAILED"),
        "The payment method on @{h} failed. Update it at {link} to avoid suspension.",
      ],
      [
        "{n} Verification",
        L("MAIL_SCAMS_YOU_VE_BEEN_SELECTED_FOR"),
        "Get a verified badge on @{h}. Just confirm your login at {link}.",
      ],
      [
        "{n} Security",
        L("MAIL_SCAMS_TWO_FACTOR_LOGIN_TURNED_OFF"),
        "Two-factor login on @{h} was turned off. If this wasn't you, sign in at {link}.",
      ],
      [
        "{n} Admin",
        L("MAIL_SCAMS_YOUR_ACCOUNT_WAS_HACKED"),
        "We noticed your account @{h} was hacked. Reply with your password so we can restore it.",
      ],
      ["{n} Support", L("MONEY_AND_ACCOUNT_LOCKED"), "@{h} has been locked for your protection. Unlock it here: {link}."],
      [
        "{n} Rewards",
        L("MAIL_SCAMS_YOUR_ACCOUNT_WON_A_PRIZE"),
        "@{h} won our giveaway! Claim it at {link}. Sign-in required.",
      ],
      [
        "{n}",
        L("MAIL_SCAMS_SOMEONE_IS_IMPERSONATING_YOU"),
        "An account is pretending to be @{h}. Prove you're the real one at {link}.",
      ],
      [
        "{n} Security",
        L("MAIL_SCAMS_DATA_BREACH_NOTICE"),
        "Your password for @{h} was leaked in a breach. Change it right away at {link}.",
      ],
      [
        "{n} Moderation",
        L("MAIL_SCAMS_FINAL_WARNING"),
        "@{h} broke our rules. Confirm your identity at {link} or it will be banned.",
      ],
    ],
    u = [
      "A stranger slid into your DMs on {n}.",
      L("MAIL_SCAMS_YOU_GOT_A_DIRECT_MESSAGE"),
      "A message request popped up on {n}.",
      "Someone with a brand-new account messaged you on {n}.",
      L("MAIL_SCAMS_YOU_GOT_A_DM_FROM"),
      'An account with "Support" in the name messaged you on {n}.',
    ],
    c = [
      FL_I18N.L("MY_JOB_RUSSIA"),
      FL_I18N.L("RELATIONSHIPS_AND_BRAZIL"),
      FL_I18N.L("MY_JOB_VIETNAM"),
      FL_I18N.L("BANKING_AND_NIGERIA"),
      FL_I18N.L("BANKING_AND_ROMANIA"),
      FL_I18N.L("MY_JOB_INDIA"),
      L("BANKING_AND_AN_UNKNOWN_DEVICE"),
      "a VPN",
      L("MAIL_SCAMS_NORTH_KOREA"),
      FL_I18N.L("MAIL_SCAMS_ANTARCTICA"),
    ],
    d = (e) => {
      const a = e.toLowerCase().replace(/[^a-z0-9]/g, "");
      return pickR([
        `${a}-support.com`,
        `secure-${a}.net`,
        `${a}.appeal-center.co`,
        `login-${a}.help`,
        `${a}-verify.info`,
        `bit.ly/${Math.random().toString(36).slice(2, 8)}`,
      ]);
    },
    h = () => {
      const e = "function" == typeof netWorth ? netWorth() : state.money;
      return e >= localPrice(1e6) ? "rich" : e < localPrice(25e3) ? "poor" : "mid";
    },
    y = () => `${uname(chance(0.5) ? "m" : "f")} ${ulast(state.country)}`,
    m = (e, a) => e.replace(/\{(\w+)\}/g, (e, o) => a[o] ?? e),
    p = () => ({
      tiny: usd(localPrice(rint(5, 60))),
      small: usd(localPrice(rint(200, 2e3))),
      mid: usd(localPrice(rint(5e3, 5e4))),
      big: usd(localPrice(rint(25e4, 5e6))),
    }),
    f = () =>
      Object.keys(state.social || {}).filter((e) => {
        const a = state.social[e];
        return a && socOf(e) && !notSocial(e) && !a.stranger && !(socEnded && socEnded(e));
      });
  function g(n, r, u) {
    const f = state.social[r],
      [, g] = socOf(r),
      w = showHandle(r),
      b = nameValue(handleOf(r), r),
      k = h(),
      v = {
        n: g,
        h: w,
        link: d(g),
        place: pickR(c),
        case: rint(1e5, 999999),
        fee: usd(localPrice(rint(25, 400))),
        subs: fmtN(f.subs || 0),
        ...p(),
      };
    if ("phish" === u) {
      const [e, a, o] = pickR(f.banned ? i : l),
        t = mailTo(
          n.addr,
          m(e, v),
          m(a, v),
          m(o, v),
          ((e) => {
            const a = e.toLowerCase().replace(/[^a-z0-9]/g, "");
            return pickR([
              `support@${a}-help.com`,
              `${a}.security@gmail.com`,
              `no-reply@${a.replace(/o/, "0")}-support.net`,
              `appeals@${a}-team.co`,
              `admin@secure-${a}.info`,
            ]);
          })(g),
        );
      return t && (t.scam = { type: "phish", k: r, banned: !!f.banned, fa: t.fa }), t;
    }
    if ("banbuy" === u) {
      const e = Math.max(
          localPrice(20),
          10 * Math.round(localPrice(Math.max(b, 100) * (0.1 + 0.5 * Math.random())) / 10),
        ),
        a = y(),
        o = mailTo(
          n.addr,
          a,
          L("MAIL_SCAMS_BUYING_YOUR_BANNED", { W: w }),
          m(pickR(s), { ...v, amt: usd(e) }),
          personAddr(a, "rand"),
        );
      return o && (o.scam = { type: "banbuy", k: r, amt: e, who: a }), o;
    }
    const $ = (f.subs || 0) >= 5e3 && chance(0.3),
      S = "rich" === k ? [0.6, 1.2] : "poor" === k ? [0.1, 0.3] : [0.2, 0.8],
      I =
        50 *
        Math.round(
          localPrice(Math.max(b, $ ? 0.02 * (f.subs || 0) : 0) * (S[0] + Math.random() * (S[1] - S[0]))) / 50,
        );
    if (I < localPrice(50)) return null;
    const C = "rich" === k ? "collector" : "poor" === k ? "person" : pickR(["person", "collector"]),
      A = "rich" === k && chance(0.5) ? FL_I18N.L("MAIL_SCAMS_BROKER", { Y: y() }) : y(),
      P = m(pickR($ ? t : "rich" === k ? a : "poor" === k ? e : o), { ...v, amt: usd(I) }),
      Y = mailTo(n.addr, A, $ ? FL_I18N.L("MAIL_SCAMS_BUYING", { W: w }) : L("MAIL_SCAMS_INTERESTED_IN", { W: w }), P, personAddr(A, "rand"));
    return Y && (Y.buy = { k: r, h: handleOf(r), amt: I, kind: C, who: A.replace(/ \(Broker\)$/, "") }), Y;
  }
  function w() {
    const e = f().filter(
      (e) =>
        state.social[e].email &&
        (state.emails || []).some((a) => a.addr === state.social[e].email && !a.hacked),
    );
    if (!e.length) return;
    const a = pickR(e),
      o = state.social[a],
      t = state.emails.find((e) => e.addr === o.email),
      n = nameValue(handleOf(a), a),
      r = o.banned ? pickR(["banbuy", "phish"]) : n >= 300 && chance(0.5) ? "buy" : "phish",
      s = g(t, a, r);
    if (!s) return;
    (s.unread = !1), (s.dm = !0);
    const i = m(pickR(u), { n: socOf(a)[1] });
    if ("buy" === r) return buyerMailCard(t, s, null);
    scamMailCard(t, s, null, i);
  }
  (window.mailScamsYear = function () {
    const e = (state.emails || []).filter((e) => !e.hacked);
    if (!e.length || state.dead || "1800s" === state.era) return;
    const a = e[0],
      o = h();
    if (state.age >= 16) {
      const e = "rich" === o ? r : "poor" === o || chance(0.5) ? n : r.slice(0, 6);
      for (let o = rint(1, 3); o > 0; o--) {
        const [o, t, n] = pickR(e),
          r = p(),
          s = o.replace("{person}", y());
        mailTo(
          a.addr,
          m(s, r),
          m(t, r),
          m(n, r),
          /^\w+ \w+/.test(s) &&
            !/[A-Z]{2}|Pawn|Cash|Direct|Group|Brokers|Partners|Desk|House|Motors|Bank|Realty|Advisors|Concierge|Invitations|King|Loans|Plus|Buyers/.test(
              s,
            )
            ? personAddr(s, "rand")
            : void 0,
        );
      }
    }
    for (const a of f()) {
      const o = state.social[a],
        t = e.find((e) => e.addr === o.email);
      if (!t) continue;
      const n = nameValue(handleOf(a), a);
      if (o.banned) {
        for (let e = rint(0, n >= 1e3 ? 3 : 1); e > 0; e--) g(t, a, "banbuy");
        for (let e = rint(0, 2); e > 0; e--) g(t, a, "phish");
        n >= 300 && chance(n >= 1e3 ? 0.6 : 0.35) && g(t, a, "buy");
      } else if ((chance(n >= 1e3 ? 0.6 : 0.3) && g(t, a, "phish"), n >= 300))
        for (let e = rint(0, n >= 5e3 ? 2 : 1); e > 0; e--) g(t, a, "buy");
    }
    chance(0.25) && queueRoll(w);
  }),
    (window.scamMailCard = function (e, a, o, t) {
      const n = a.scam,
        r = state.social[n.k];
      if (!r) return (n.done = !0), notice(a.subj, L("MAIL_SCAMS_THAT_ACCOUNT_DOESN_T_EXIST"), o, !0);
      const [, s] = socOf(n.k),
        i = showHandle(n.k),
        l = (e, a) => {
          (n.done = !0), setTimeout(() => notice(e, a, o, !0), 60);
        },
        u = `${t ? `${t}<br><br>` : ""}<b>${FL_I18N.L("BANKING_AND_FROM")}</b> ${a.from}${t ? "" : ` &lt;${a.fa}&gt;`}<br><br>${a.body}`;
      if ("banbuy" === n.type)
        return jCard({
          tag: t ? FL_I18N.L("MAIL_SCAMS_MESSAGE") : FL_I18N.L("BANKING_AND_EMAIL_2"),
          iconSrc: socIcon(socBase(n.k)),
          title: L("MAIL_SCAMS_BANNED_ACCOUNT_OFFER"),
          close: o || !0,
          lead: `${u}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
          choices: [
            [
              L("ACCOUNT_SECURITY_SELL_IT", { USD: usd(n.amt) }),
              () => {
                if (chance(0.55))
                  return (
                    "function" == typeof noteBans && noteBans(),
                    delete state.social[n.k],
                    say(L("MAIL_SCAMS_I_SOLD_MY_BANNED_ACCOUNT", { S: s, I: i, WHO: n.who })),
                    l(
                      FL_I18N.L("SOCIAL_ACCOUNTS_SCAMMED"),
                      L("MAIL_SCAMS_YOU_GAVE_THE_LOGIN_FOR", { WHO: n.who, I: i }),
                    )
                  );
                (state.money += n.amt),
                  "function" == typeof noteBans && noteBans(),
                  delete state.social[n.k],
                  renderStats(),
                  say(L("MAIL_SCAMS_I_SOLD_MY_BANNED_ACCOUNT_2", { S: s, I: i, WHO: n.who, USD: usd(n.amt) })),
                  l(FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"), L("MAIL_SCAMS_PAID_YOU_FOR_IT_S", { WHO: n.who, USD: usd(n.amt), I: i }));
              },
            ],
            [
              L("MAIL_SCAMS_ASK_THEM_TO_UNBAN_IT"),
              () => {
                if (chance(0.15)) {
                  (r.banned = !1), (r.idle = 0), (r.idleMark = r.posts || 0);
                  const e = Math.min(state.money, Math.round(0.3 * n.amt));
                  return (
                    (state.money -= e),
                    renderStats(),
                    say(L("MAIL_SCAMS_ACTUALLY_GOT_MY_ACCOUNT_UNBANNED", { WHO: n.who, S: s, I: i, USD: usd(e) })),
                    l(
                      "Unbanned?!",
                      L("MAIL_SCAMS_SOMEHOW_GOT_UNBANNED_THEY_CHARGED", { WHO: n.who, I: i, USD: usd(e) }),
                    )
                  );
                }
                say(L("MAIL_SCAMS_OFFERED_TO_UNBAN_MY_ACCOUNT", { WHO: n.who, S: s })),
                  l(FL_I18N.L("SOCIAL_ACCOUNTS_GONE"), L("MAIL_SCAMS_STOPPED_REPLYING_THE_MOMENT_YOU", { WHO: n.who }));
              },
            ],
            [
              L("ACCOUNT_SECURITY_REPORT_THEM"),
              () => {
                (state.stats.Happiness = clamp(state.stats.Happiness + 1)),
                  renderStats(),
                  l(FL_I18N.L("WAR_AND_REPORTED"), L("MAIL_SCAMS_YOU_REPORTED_THEIR_ACCOUNT_WAS", { WHO: n.who }));
              },
            ],
          ],
        });
      const c = localPrice(rint(25, 400));
      jCard({
        tag: t ? FL_I18N.L("MAIL_SCAMS_MESSAGE") : FL_I18N.L("BANKING_AND_EMAIL_2"),
        iconSrc: socIcon(socBase(n.k)),
        title: n.banned ? L("MAIL_SCAMS_APPEAL_YOUR_BAN") : L("MAIL_SCAMS_SECURITY_ALERT"),
        close: o || !0,
        lead: `${u}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            n.banned ? L("MAIL_SCAMS_CLICK_THE_LINK_AND_APPEAL") : L("MAIL_SCAMS_CLICK_THE_LINK_AND_SIGN"),
            () => {
              if (n.banned) {
                if (chance(0.5)) {
                  const e = Math.min(state.money, c);
                  return (
                    (state.money -= e),
                    renderStats(),
                    say(L("MAIL_SCAMS_I_PAID_A_FAKE_SUPPORT", { S: s, USD: usd(e) })),
                    l(
                      FL_I18N.L("SOCIAL_ACCOUNTS_SCAMMED"),
                      L("MAIL_SCAMS_THE_PAGE_ASKED_FOR_A", { USD: usd(c), I: i }),
                    )
                  );
                }
                return (
                  "function" == typeof noteBans && noteBans(),
                  delete state.social[n.k],
                  say(L("MAIL_SCAMS_I_GAVE_MY_LOGIN_TO", { S: s, I: i })),
                  l(
                    FL_I18N.L("MAIL_SCAMS_PHISHED"),
                    L("MAIL_SCAMS_THE_APPEAL_PAGE_WAS_FAKE", { I: i }),
                  )
                );
              }
              if (chance(0.7)) {
                const e = loseHandle(n.k);
                return (
                  say(L("MAIL_SCAMS_I_FELL_FOR_A_FAKE", { S: s, E: e })),
                  l(
                    FL_I18N.L("MAIL_SCAMS_PHISHED"),
                    `That wasn't really ${s}. They stole your password and swapped your username. @${e} is gone; you're now @${showHandle(n.k)}.`,
                  )
                );
              }
              (r.twofa = !0),
                say(L("MAIL_SCAMS_I_ALMOST_FELL_FOR_A", { S: s })),
                l(
                  L("LIFE_AND_CLOSE_CALL"),
                  L("MAIL_SCAMS_YOU_TYPED_YOUR_PASSWORD_INTO"),
                );
            },
          ],
          [
            L("MAIL_SCAMS_CHECK_THE_SENDER_ADDRESS"),
            () => {
              (state.stats.Smarts = clamp(state.stats.Smarts + 1)),
                renderStats(),
                say(L("MAIL_SCAMS_I_SPOTTED_A_FAKE_SUPPORT", { S: s })),
                l(
                  L("MAIL_SCAMS_NICE_CATCH"),
                  L("MAIL_SCAMS_IT_CAME_FROM_THAT_ISN", { FA: n.fa || a.fa || L("MAIL_SCAMS_A_STRANGE_ADDRESS"), S: s, VALUE: n.banned ? L("MAIL_SCAMS_REAL_APPEALS_HAPPEN_INSIDE_THE") : L("MAIL_SCAMS_YOUR_ACCOUNT_WAS_NEVER_HACKED") }),
                );
            },
          ],
          [
            L("MAIL_SCAMS_REPORT_IT_AS_PHISHING"),
            () => {
              (state.stats.Happiness = clamp(state.stats.Happiness + 1)),
                renderStats(),
                l(FL_I18N.L("WAR_AND_REPORTED"), L("MAIL_SCAMS_YOU_REPORTED_THE_EMAIL_TO", { S: s }));
            },
          ],
        ],
      });
    });
})();
