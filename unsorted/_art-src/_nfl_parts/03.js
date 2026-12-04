
  // ------------------------------------------------------------------ highlights, teammates, money
  function addHighlight(n, h) {
    if (!Array.isArray(n.highlights)) n.highlights = [];
    n.highlights.push({ yr: h.yr || yr(), team: h.team || n.team || n.school || "HS", opp: h.opp || "", text: h.text || "", type: h.type || "game" });
    if (n.highlights.length > 80) n.highlights = n.highlights.slice(-80);
  }
  function mate(n) {
    const t = tm(n);
    if (!t) return pick(NAMES_FIRST) + " " + pick(NAMES_LAST);
    if (!n.chums[t.abbr]) n.chums[t.abbr] = Array.from({ length: 10 }, () => pick(NAMES_FIRST) + " " + pick(NAMES_LAST));
    return pick(n.chums[t.abbr]);
  }
  const teamName = (n) => (tm(n) ? tm(n).name : n.school || "your team");

  function endorseOffer(n, next) {
    if (n.endorse || n.fame < 35 || !ch(0.4)) return next();
    const pay = Math.round((n.fame - 25) * 90000 * (1 + (ovr(n) - 70) / 40));
    const b = pick(BRANDS);
    card({
      iconSrc: "emoji/1f45f.png",
      title: "Endorsement deal",
      lead: `${b} wants you as the face of their next campaign.`,
      rows: [["Brand", b], ["Pay", `${money(pay)}/yr`]],
      choices: [["Sign it", () => { n.endorse = { brand: b, pay }; n.fame = cl(n.fame + 3); sayIt(`I signed an endorsement deal with ${b}.`); next(); }], ["Decline", next]],
    });
  }

  function freeAgency(n, next) {
    const o = ovr(n);
    const a = ensureAgent(n);
    const cur = tm(n);
    const cap = CAP(yr());
    const val = FASAL(o, n.pos) * (1 + (n.fame - 40) / 500) * (1 + (a.skill - 50) / 700);
    const offers = [];
    const mk = (t, f, yrs) => ({ t, yrs, sal: Math.max(minSal(n), Math.round(Math.min(cap * 0.22, val * f * ifx()))) });
    if (cur && n.trust >= 30) offers.push(mk(cur, 1.05, ri(2, 4)));
    const pool = D().filter((t) => !cur || t.abbr !== cur.abbr).sort(() => rnd() - 0.5).slice(0, o >= 64 ? 3 : 2);
    pool.forEach((t) => offers.push(mk(t, 0.85 + rnd() * 0.5, ri(1, 5))));
    if (!offers.length) offers.push(mk(pick(D()), 0.9, 2));
    card({
      iconSrc: cur ? cur.logo : ICON,
      title: "Free agency",
      lead: `Your contract is up. ${a.name} is working the phones. Overall ${o}, cap ${money(cap)}.`,
      rows: [["Agent", `${a.name} · skill ${a.skill} · fee ${Math.round(a.fee * 100)}%`], ["Offers", String(offers.length)]],
      choices: [
        ...offers.map((f) => [`${f.t.name} · ${f.yrs} yr · ${money(f.sal)}/yr`, () => faNegotiate(n, f, next)]),
        ["Retire", () => retireCard(n, false)],
      ],
    });
  }
  function faNegotiate(n, f, next) {
    const a = ensureAgent(n);
    const same = tm(n) && f.t.abbr === tm(n).abbr;
    const o = ovr(n);
    const take = () => {
      const gross = Math.max(minSal(n), Math.round(f.sal));
      const c = signDeal(n, f.t, { yrs: f.yrs, sal: gross, kind: same ? "Re-signed" : "Free agent deal", guaranteed: Math.round(gross * f.yrs * 0.5) });
      n.trust = same ? n.trust : 55;
      sayIt(`I ${same ? "re-signed with" : "signed with"} the ${f.t.name} for ${money(c.sal)} a year.`);
      note("Signed", `${f.yrs} years with the ${f.t.name}. ${money(c.sal)}/yr.`, next);
    };
    const counterP = cl(0.12 + (a.skill - 40) / 170 + (o - 70) / 260 + ((Number(n.fame) || 0) - 40) / 500, 0.08, 0.86);
    card({
      iconSrc: f.t.logo,
      title: "Negotiation",
      lead: `${a.name} is on the phone with the ${f.t.name}. The offer is ${f.yrs} years at ${money(f.sal)} a year.`,
      rows: [["Agent", `${a.name} · skill ${a.skill}`], ["Market", money(FASAL(o, n.pos) * ifx())], ["Cap", money(CAP(yr()))]],
      choices: [
        ["Accept the offer", take],
        ["Counteroffer", () => {
          if (ch(counterP)) {
            f.sal = Math.round(f.sal * 1.1);
            f.yrs = Math.min(5, f.yrs + 1);
            note("Counteroffer accepted", `The ${f.t.name} improve it to ${f.yrs} years and ${money(f.sal)}/yr.`, () => faNegotiate(n, f, next));
          } else if (ch(0.3)) note("Offer pulled", `The ${f.t.name} move on to another player.`, next);
          else note("Counteroffer rejected", "They will not move. The original offer is still there.", () => faNegotiate(n, f, next));
        }],
        ["Walk away", () => retireCard(n, false)],
      ],
    });
  }
  function tagCard(n, next) {
    const t = tm(n) || pick(D());
    const val = Math.max(minSal(n), Math.round((TAG[n.pos] || 6000000) * ifx()));
    card({
      iconSrc: t.logo,
      title: "Franchise tag",
      lead: `${t.name} cannot agree on a long deal, so they tag you. One year, fully guaranteed, no long-term security.`,
      rows: [["Tag value", `${money(val)}/yr`], ["Years", "1"], ["Guaranteed", "Full"]],
      choices: [
        ["Sign the tag", () => { signDeal(n, t, { yrs: 1, sal: val, kind: "Franchise tag", guaranteed: val }); sayIt(`I signed the franchise tag with the ${t.name}.`); note("Tag signed", "One year, all of it guaranteed. Bet on yourself.", next); }],
        ["Hold out", () => {
          if (ch(0.45)) { const up = Math.round(val * 1.08); signDeal(n, t, { yrs: 1, sal: up, kind: "Franchise tag (reworked)", guaranteed: up }); note("Deal reworked", `You miss camp, but the ${t.name} add ${money(up - val)} to the tag.`, next); }
          else { n.trust = cl(n.trust - 10); n.fame = cl(n.fame - 2); signDeal(n, t, { yrs: 1, sal: val, kind: "Franchise tag", guaranteed: val }); note("No leverage", "You hold out, get fined, and sign the same tag in September.", next); }
        }],
      ],
    });
  }
  function extensionOffer(n, next) {
    const cur = tm(n);
    if (!cur || !n.contract) return next();
    const a = ensureAgent(n);
    const offer = { yrs: ri(3, 5), sal: Math.round(Math.max(minSal(n), FASAL(ovr(n), n.pos) * 1.05 * ifx())) };
    const take = () => {
      const gross = Math.max(minSal(n), Math.round(offer.sal));
      signDeal(n, cur, { yrs: offer.yrs, sal: gross, kind: "Extension", guaranteed: Math.round(gross * offer.yrs * 0.55) });
      sayIt(`I signed a ${offer.yrs}-year extension with the ${cur.name}.`);
      note("Extension signed", `${offer.yrs} more years at ${money(gross)}/yr.`, next);
    };
    const open = () => card({
      iconSrc: cur.logo,
      title: "Contract extension",
      lead: `${cur.name} want to lock you up. ${a.name} thinks there is room to negotiate.`,
      rows: [["Offer", `${offer.yrs} yr · ${money(offer.sal)}/yr`], ["Agent", `${a.name} · skill ${a.skill}`]],
      choices: [
        ["Accept the extension", take],
        ["Counteroffer", () => {
          const p = cl(0.12 + (a.skill - 40) / 170 + (ovr(n) - 70) / 260, 0.08, 0.86);
          if (ch(p)) { offer.sal = Math.round(offer.sal * 1.08); offer.yrs = Math.min(5, offer.yrs + 1); note("Counteroffer accepted", `They improve it to ${offer.yrs} years and ${money(offer.sal)}/yr.`, open); }
          else note("Counteroffer rejected", "The extension stays where it was.", open);
        }],
        ["Wait for free agency", () => { n.trust = cl((Number(n.trust) || 50) - 2); next(); }],
      ],
    });
    open();
  }
  function tradeCard(n, next) {
    const cur = tm(n);
    const t = pick(D().filter((x) => !cur || x.abbr !== cur.abbr));
    card({
      iconSrc: t.logo,
      title: "You have been traded",
      lead: `The ${cur ? cur.name : "team"} send you to the ${t.name}. Your phone will not stop buzzing.`,
      choices: [["Accept it", () => { n.team = t.abbr; n.trust = 55; sayIt(`I was traded to the ${t.name}.`); syncJob(n); next(); }], ["Demand to stay (risky)", () => {
        if (ch(0.35)) { stat("Happiness", 4); note("It worked", "The front office backs down. You stay.", next); }
        else { n.team = t.abbr; n.trust = 40; syncJob(n); sayIt(`I was traded to the ${t.name} anyway.`); note("Traded anyway", "They did it anyway, and word got around that you are difficult.", next); }
      }]],
    });
  }

  // ------------------------------------------------------------------ retirement and Hall of Fame
  function legacy(n) {
    const a = (k) => (n.awards || []).filter((x) => x.k === k).length;
    const tot = careerTotals(n);
    let sc = n.champs * 16 + a("mvp") * 24 + a("opoy") * 11 + a("dpoy") * 11 + a("sbmp") * 8 + n.allPro * 5 + n.proBowls * 2;
    sc += Math.round(tot.passYds / 6500) + Math.round(tot.rushYds / 4500) + Math.round(tot.recYds / 5000);
    sc += Math.round((tot.sacks || 0) / 30) + Math.round((tot.ints || 0) / 20) + Math.round(tot.passTD / 120);
    return sc;
  }
  function retireCard(n, forced) {
    const go = () => {
      n.stage = "hof";
      n.retired = true;
      n.active = false;
      clearJob();
      const sc = legacy(n);
      const hof = sc >= 58;
      n.hof = hof;
      n.legacy = { score: sc, hof, champs: n.champs, seasons: n.seasons.filter((s) => s.pro).length, proBowls: n.proBowls, how: forced ? "retired" : "retired", y: yr() };
      sayIt(hof ? "I retired from the NFL and was elected to the Hall of Fame." : "I retired from the NFL.");
      if (hof) { n.fame = 100; stat("Happiness", 12); }
      fireHook("onRetire", n);
      const tot = careerTotals(n);
      const rows = [["Seasons", String(tot.seasons)], ["Games", String(tot.games)], ["Super Bowls", String(n.champs)], ["Pro Bowls", String(n.proBowls)], ["All-Pro", String(n.allPro)]];
      if (n.pos === "QB") rows.push(["Pass yards", tot.passYds.toLocaleString("en-US")], ["Pass TD", String(tot.passTD)]);
      else if (n.pos === "RB") rows.push(["Rush yards", tot.rushYds.toLocaleString("en-US")]);
      else if (n.pos === "WR" || n.pos === "TE") rows.push(["Catches", String(tot.rec)], ["Rec yards", tot.recYds.toLocaleString("en-US")]);
      else if (DEF.includes(n.pos)) rows.push(["Sacks", String(tot.sacks)], ["INT", String(tot.ints)]);
      rows.push(["Legacy score", String(sc)]);
      card({
        iconSrc: HOF_ICON,
        title: hof ? "Hall of Fame" : "Retirement",
        lead: hof ? "A legendary career. Five years after retirement the committee votes you in. Your bust goes to Canton." : "The game gave you a lot. Time for what comes next. The Hall of Fame vote comes five years after retirement; you did not make it.",
        rows,
        ok: () => {
          try { if (window.FL_BBAFTER && typeof window.FL_BBAFTER.open === "function") window.FL_BBAFTER.open(); } catch (e) { warn("after", e); }
        },
      });
    };
    n.stage = "retire";
    if (forced) return card({ iconSrc: ICON, title: "The end of the road", lead: "Your body and the numbers agree: it is time to hang it up.", ok: go });
    card({ iconSrc: ICON, title: "Retire?", lead: "You walk away from the league. You cannot come back.", choices: [["Retire", go], ["Keep playing", () => {}]] });
  }

  // ------------------------------------------------------------------ events (40, from RESEARCH §9.2)
  const topSkills = (pos) => (FOCUS_BY_POS[pos] || FOCUS_BY_POS.QB).slice(0, 3);
  const fxApply = (n, fx) => {
    if (!fx) return;
    if (fx.s && typeof fx.s === "object") Object.keys(fx.s).forEach((k) => { if (SKK.includes(k)) n.sk[k] = cl(n.sk[k] + fx.s[k], 15, 99); });
    if (fx.sk) {
      if (typeof fx.sk === "number") topSkills(n.pos).forEach((k) => (n.sk[k] = cl(n.sk[k] + fx.sk, 15, 99)));
      else if (typeof fx.sk === "object") Object.keys(fx.sk).forEach((k) => { if (SKK.includes(k)) n.sk[k] = cl(n.sk[k] + fx.sk[k], 15, 99); });
    }
    if (fx.lead) n.sk.lead = cl(n.sk.lead + fx.lead, 15, 99);
    if (fx.core) topSkills(n.pos).forEach((k) => (n.sk[k] = cl(n.sk[k] + fx.core, 15, 99)));
    if (fx.fame) n.fame = cl(n.fame + fx.fame);
    if (fx.trust) n.trust = cl(n.trust + fx.trust);
    if (fx.hype) n.hype = Math.max(0, n.hype + fx.hype);
    if (fx.hap) stat("Happiness", fx.hap);
    if (fx.hea) stat("Health", fx.hea);
    if (fx.fit) n.fit = cl(n.fit + fx.fit);
    if (fx.pot) n.pot = cl(n.pot + fx.pot, 45, 99);
    if (fx.money) addMoney(Math.round(fx.money * ifx()));
    if (fx.training) n.trainLeft = Math.max(0, n.trainLeft + fx.training);
    if (fx.inj) { n.inj = { name: "an injury", left: fx.inj, sev: 1 }; n.fit = cl(n.fit - 10); }
    if (fx.pos) n.pos = fx.pos;
    if (fx.team) { const t = pick(D().filter((x) => x.abbr !== n.team)); if (t) n.team = t.abbr; }
    if (fx.tag) { const t = tm(n) || pick(D()); signDeal(n, t, { yrs: 1, sal: Math.max(minSal(n), Math.round((TAG[n.pos] || 6000000) * ifx())), kind: "Franchise tag", guaranteed: Math.round((TAG[n.pos] || 6000000) * ifx()) }); }
    if (fx.retire) n.wantRetire = true;
    syncJob(n);
    render();
  };
  const EV = [
    // high school
    { id: "hs-offer", st: ["hs"], w: 3, t: "The first offer", d: () => "A blue blood offers you a scholarship in your sophomore year. Everyone says commit now.", c: [
      ["Commit now", null, { fame: 6, trust: 5, hype: -4 }, null, "You lock in early. The coaches love the loyalty, but the biggest programs stop calling."],
      ["Wait for the big boys", 0.75, { hype: 10 }, { hype: -8, trust: -2 }, "More offers come. You are a name now.", "The offer is pulled and the staff moves on."],
    ] },
    { id: "hs-7on7", st: ["hs"], w: 3, t: "The 7-on-7 circuit", d: () => "A summer circuit invite in Dallas. Everybody who is anybody is there.", c: [
      ["Go", 0.85, { sk: { spd: 3, cat: 2 }, fame: 3 }, { inj: 3 }, "You ball out against the best in the country.", "Your hamstring pops in the second game."],
      ["Stay and train", null, { sk: { iq: 3 } }, null, "You stay home and learn the playbook cold."],
    ] },
    { id: "hs-camp", st: ["hs"], w: 3, t: "Friday Night Lights camp", d: () => "Three hundred prospects, one ball, every college in the region watching.", c: [
      ["Show out", 0.6, { fame: 8, hype: 4 }, { hype: -2, trust: -2 }, "You win every rep. The clips make the rounds.", "You force it and the coaches notice the mistakes."],
      ["Blend in", null, { trust: 4 }, null, "You do your job. The head coach remembers your name."],
    ] },
    { id: "hs-switch", st: ["hs"], w: 2, t: "Coach wants you to switch positions", d: (n) => `You are a ${POS[n.pos].n.toLowerCase()}; your coach sees something else.`, c: [
      ["Switch", null, { trust: 4, core: 1 }, null, "You change positions. Playing time is guaranteed.", (n) => { n.pos = pick(POS_KEYS.filter((p) => p !== n.pos)); }],
      ["Refuse", null, { trust: -10 }, null, "You stay where you are, and the coach stays cold."],
    ] },
    { id: "hs-transfer", st: ["hs"], w: 2, t: "The football factory", d: () => "A national power recruits you to transfer for your senior year.", c: [
      ["Transfer", null, { fame: 6, hap: -5, hype: 5 }, null, "You trade your hometown for a depth chart full of four-stars."],
      ["Stay home", null, { fame: -3, hap: 8, trust: 3 }, null, "You finish with the kids you grew up with."],
    ] },
    { id: "hs-grades", st: ["hs"], w: 3, t: "Eligibility scare", d: () => "A failed class threatens your whole season.", c: [
      ["Grind in the library", null, { training: -1, trust: 2 }, null, "You lose a training block but you stay eligible."],
      ["Risk it", 0.7, { hap: 2 }, { inj: 0, hype: -3, trust: -5 }, "It blows over.", "You miss three games and the scouts stop calling."],
    ] },
    { id: "hs-injury", st: ["hs"], w: 2, t: "Tweaked hamstring in the playoffs", d: () => "State semifinal. You can barely run but the team needs you.", c: [
      ["Play through it", 0.8, { sk: { dura: -4 }, fame: 3 }, { inj: 6 }, "You gut it out and win the game.", "It tears. Your season is over."],
      ["Sit", null, { hype: -3, hap: -2 }, null, "You watch from the sideline. Your team loses without you."],
    ] },
    { id: "hs-viral", st: ["hs"], w: 2, t: "The highlight tape", d: () => "Your hurdle over a defender goes viral overnight.", c: [
      ["Lean in", 0.7, { fame: 12, hap: 2 }, { fame: 4, hype: -2 }, "Every recruiting page posts it. Your phone melts.", "People call it a fluke and the attention fades."],
      ["Delete it", null, { trust: 3, hap: 1 }, null, "You keep your head down and your grades up."],
    ] },
    { id: "hs-family", st: ["hs"], w: 2, t: "Family wants you close", d: () => "The local school is twenty minutes away.Your family wants you home.", c: [
      ["Stay", null, { hap: 10, hype: -5 }, null, "You choose home. The town shows up for every game."],
      ["Leave", null, { hype: 8, hap: -6 }, null, "You chase the bigger stage and the phone calls get shorter."],
    ] },
    { id: "hs-hazing", st: ["hs"], w: 2, t: "Senior hazing", d: () => "The upperclassmen want you to carry every pad in the building.", c: [
      ["Stand up", null, { lead: 5, trust: -8 }, null, "You refuse. Half the locker room respects it, half does not."],
      ["Take it", null, { trust: 6, lead: -2 }, null, "You carry the pads and keep your mouth shut."],
    ] },
    // college
    { id: "co-redshirt", st: ["college"], w: 3, t: "Redshirt year", d: () => "The staff wants to sit you for a year and save your eligibility.", c: [
      ["Redshirt", null, { pot: 6, hype: -2 }, null, "You spend the year in the weight room. The ceiling moves up."],
      ["Play special teams", null, { fame: 4, pot: 2, fit: -2 }, null, "You get on the field and cover kicks."],
    ] },
    { id: "co-portal", st: ["college"], w: 3, t: "The portal call", d: () => "A top-10 program is tampering through a handler. Better team, bigger stage.", c: [
      ["Enter the portal", 0.65, { fame: 5, hype: 3, trust: -8 }, { trust: -10, hap: -3 }, "You land at a contender and the fanbase falls in love.", "The move leaks and both locker rooms turn on you."],
      ["Stay", null, { trust: 8 }, null, "You stay and become the face of the program."],
    ] },
    { id: "co-nil", st: ["college"], w: 3, t: "The booster's offer", d: () => "Four hundred thousand dollars, no paperwork, just a handshake.", c: [
      ["Take it", 0.8, { money: 400000, fame: 2 }, { money: -50000, trust: -6 }, "The money lands. Nobody asks questions.", "The NCAA opens an investigation and you pay it back."],
      ["Decline", null, { trust: 4, hap: 1 }, null, "You stay clean and sleep fine."],
    ] },
    { id: "co-bowl", st: ["college"], w: 3, t: "Bowl game opt-out", d: () => "A meaningless December bowl, or protect your draft stock?", c: [
      ["Skip it", null, { hype: 4, trust: -3 }, null, "You train for the draft. Your teammates call you soft."],
      ["Play", 0.75, { fame: 5, trust: 5 }, { inj: 5 }, "You ball out and the room loves you.", "You get hurt in a game nobody will remember."],
    ] },
    { id: "co-heisman", st: ["college"], w: 2, t: "The Heisman campaign", d: () => "Your school wants a full PR push for the trophy.", c: [
      ["Go all in", 0.7, { fame: 15, hype: 8 }, { fame: 5, trust: -4 }, "The campaign works. You are a finalist.", "The push looks desperate and the media turns."],
      ["Team first", null, { trust: 8, fame: 3 }, null, "You deflect every question to your teammates."],
    ] },
    { id: "co-cfp", st: ["college"], w: 3, t: "First round on the road", d: () => "5 versus 12, snow, a campus stadium, and everybody watching.", c: [
      ["Put the team on your back", 0.6, { fame: 7, hype: 5, core: 1 }, { hype: -3, hap: -4 }, "You win it in the fourth quarter.", "You force it and the season ends in the snow."],
      ["Game manager", 0.65, { trust: 4, hype: 2 }, { trust: -2 }, "You take care of the ball and survive.", "Playing safe is not enough."],
    ] },
    { id: "co-oc", st: ["college"], w: 2, t: "Your coordinator leaves", d: () => "He takes an NFL job and the whole playbook goes with him.", c: [
      ["Follow the system", null, { trust: 2 }, null, "You stay and learn from the next guy."],
      ["Learn a new playbook", 0.6, { sk: { iq: 5 } }, { hype: -4, hap: -2 }, "The new offense fits you better than the old one.", "You spend the season thinking instead of playing."],
    ] },
    { id: "co-injury", st: ["college"], w: 2, t: "Torn labrum", d: () => "Play through it or shut it down and get ready for the draft?", c: [
      ["Play", null, { sk: { dura: -6 }, hype: 3 }, null, "You tape it up and finish the season."],
      ["Surgery", null, { inj: 10, hype: -6, pot: 2 }, null, "You miss the year but come back healthy."],
    ] },
    { id: "co-combine", st: ["college"], w: 3, t: "Combine invite", d: () => "Indianapolis in February. Every drill is on television.", c: [
      ["Do every drill", 0.5, { hype: 8, core: 1 }, { hype: -4, hap: -2 }, "You test out of your mind. The buzz is real.", "A bad forty and the questions start."],
      ["Positional drills only", null, { hype: 2, trust: 2 }, null, "You keep it safe and let the tape talk."],
    ] },
    { id: "co-proday", st: ["college"], w: 2, t: "The bad 40", d: () => "You ran a 4.72 at the combine and every mock draft dropped you.", c: [
      ["Redo it at Pro Day", 0.5, { hype: 5 }, { hype: -6 }, "You run a 4.48 and the narrative flips.", "You run slower and the questions get louder."],
      ["Own it", null, { sk: { iq: 3 }, fame: 2 }, null, "You tell the truth: the tape says more than the stopwatch."],
    ] },
    // draft
    { id: "dr-slide", st: ["draft"], w: 3, t: "Draft night slide", d: () => "You were mocked in the top 10. It is pick 28 and your phone has not rung.", c: [
      ["Wait it out", null, { sk: { pwr: 5 }, trust: 3 }, null, "You land with a contender and play with a chip on your shoulder."],
      ["Have your agent force it", 0.55, { hype: 5, fame: 3 }, { trust: -8, hype: -3 }, "A team trades up for you.", "The leverage play backfires and the room starts cold."],
    ] },
    { id: "dr-logjam", st: ["draft"], w: 3, t: "A starter is already there", d: (n) => `${teamName(n)} already has a veteran at your position.`, c: [
      ["Compete", null, { trust: 4, core: 1 }, null, "You win the job in camp."],
      ["Demand a trade", 0.5, { fame: 2, team: 1 }, { trust: -8 }, "You get a fresh start somewhere else.", "The demand leaks and the front office digs in."],
    ] },
    { id: "dr-holdout", st: ["draft"], w: 2, t: "Rookie holdout", d: () => "The offset language on your guarantees is the last thing holding up the deal.", c: [
      ["Hold out", 0.6, { money: 500000, fame: 2 }, { trust: -10, money: -100000 }, "They cave and the guarantees get better.", "You miss camp, get fined, and sign anyway."],
      ["Sign", null, { trust: 2 }, null, "You are in camp on time."],
    ] },
    { id: "dr-position", st: ["draft"], w: 2, t: "New staff, new position", d: () => "The new staff sees you as a hybrid and wants to move you.", c: [
      ["Accept", null, { trust: 4, core: 1 }, null, "You learn a new position and get on the field faster.", (n) => { n.pos = pick(POS_KEYS.filter((p) => p !== n.pos)); }],
      ["Refuse", null, { trust: -12 }, null, "You stay put and the staff remembers."],
    ] },
    // pro
    { id: "pro-agent", st: ["pro"], w: 3, t: "The agency pitch", d: (n) => `A bigger agency promises ${teamName(n)}-level endorsement deals if you switch.`, c: [
      ["Switch", 0.55, { money: 250000, fame: 4 }, { trust: -3, money: -50000 }, "The new agency opens doors.", "The new agency is all talk and your old agent is furious."],
      ["Stay", null, { trust: 6, hap: 2 }, null, "You stay loyal. The old agent works harder for you."],
    ] },
    { id: "pro-benched", st: ["pro"], w: 3, t: "Benched in the fourth", d: (n) => `${teamName(n)} pulls you in the fourth quarter and you did not like it.`, c: [
      ["Confront him", null, { lead: 3, trust: -10 }, null, "You say it to his face. The room watches."],
      ["Study the film", null, { sk: { iq: 4 }, trust: 4 }, null, "You find the mistake yourself before the coach does."],
    ] },
    { id: "pro-trash", st: ["pro"], w: 3, t: "Trash talk", d: () => "A rival calls you out on camera after the game.", c: [
      ["Fire back", 0.85, { fame: 8, hype: 3 }, { money: -25000, trust: -3 }, "The clip goes everywhere and the fans love it.", "You get fined for the response."],
      ["Say nothing", null, { sk: { iq: 2 }, lead: 3 }, null, "You walk away and the story dies."],
    ] },
    { id: "pro-charity", st: ["pro"], w: 2, t: "The hospital visit", d: () => "A children's hospital invites you to spend an afternoon there.", c: [
      ["Go", null, { fame: 4, hap: 6, trust: 2 }, null, "You stay three hours longer than planned."],
      ["Skip it", null, { fit: 3, hap: -2 }, null, "You rest. A camera catches the empty chair."],
    ] },
    { id: "pro-extension", st: ["pro"], w: 2, t: "Extension talks stall", d: () => "Year three and no new deal. Your agent wants leverage.", c: [
      ["Public trade request", 0.55, { money: 500000, fame: 4 }, { trust: -12, fame: -3 }, "The team blinks and pays.", "The fans turn and the front office digs in."],
      ["Play it out", null, { trust: 2 }, null, "You bet on the tape."],
    ] },
    { id: "pro-tag", st: ["pro"], w: 2, t: "Franchise tag", d: () => "One year, fully guaranteed, no long-term security.", c: [
      ["Sign it", null, { tag: 1, hap: 1 }, null, "You take the guaranteed money."],
      ["Hold out", 0.5, { money: 750000 }, { trust: -10, money: -200000 }, "They rework the tag and add money.", "You miss camp and sign the same deal."],
    ] },
    { id: "pro-trade", st: ["pro"], w: 2, t: "Trade rumors", d: () => "Your name is in every mock trade before the deadline.", c: [
      ["Ask out", 0.6, { team: 1, hype: 3 }, { trust: -6, hap: -2 }, "You get a fresh start.", "The market is colder than you thought."],
      ["Recruit yourself to the city", null, { fame: 5, trust: 5 }, null, "You say you want to stay and the city believes you."],
    ] },
    { id: "pro-ankle", st: ["pro"], w: 3, t: "High ankle sprain, Week 12", d: () => "Playoff push, bad ankle. The doctors say four weeks.", c: [
      ["Play through it", 0.75, { sk: { elu: -8 }, fame: 3 }, { inj: 5 }, "You gut it out at eighty percent.", "You make it worse and miss the rest of the year."],
      ["Sit four weeks", null, { inj: 4, trust: -2 }, null, "You heal. The team may not survive without you."],
    ] },
    { id: "pro-concussion", st: ["pro"], w: 3, t: "You don't remember the second quarter", d: () => "The spotter pulls you. The protocol has five phases and no timetable.", c: [
      ["Report every symptom", null, { sk: { dura: 2 }, trust: 3, hap: 1 }, null, "You take every phase slowly and come back clean."],
      ["Downplay it", 0.7, { hap: 2 }, { inj: 8, sk: { dura: -15 }, trust: -5 }, "You pass the test and play next week.", "The symptoms come back worse and the team is furious."],
    ] },
    { id: "pro-podcast", st: ["pro"], w: 3, t: "The podcast clip", d: (n) => `${mate(n)} goes on a podcast and criticizes your position room.`, c: [
      ["Respond publicly", null, { fame: 5, trust: -10 }, null, "The clip blows up and the locker room goes quiet."],
      ["Handle it inside", null, { lead: 6, trust: 3 }, null, "You talk to him behind closed doors. It stays there."],
    ] },
    { id: "pro-fight", st: ["pro"], w: 2, t: "Locker room fight", d: () => "Two veterans go at it in August and the whole team is watching.", c: [
      ["Break it up", null, { lead: 8, trust: 2 }, null, "You get between them. The room remembers."],
      ["Stay out", null, { trust: -2 }, null, "You let it happen. Some people notice."],
    ] },
    { id: "pro-captain", st: ["pro"], w: 2, t: "The C", d: () => "The team votes for captains this week.", c: [
      ["Campaign for it", 0.55, { lead: 5, trust: 3 }, { lead: -5, hap: -2 }, "You get the C.", "You campaign too hard and lose the vote."],
      ["Let it happen", null, { lead: 2 }, null, "You do not ask for it. The room decides."],
    ] },
    { id: "pro-sbweek", st: ["pro"], w: 2, t: "Super Bowl week", d: () => "Five thousand media members, your family in town, one game left.", c: [
      ["Embrace it", 0.65, { fame: 10, hype: 4 }, { fit: -4 }, "You own the week and the cameras love you.", "The circus gets in your head."],
      ["Lock in", null, { sk: { iq: 3 }, trust: 2, fit: 3 }, null, "You skip the parties and watch film."],
    ] },
    { id: "pro-holdout", st: ["pro"], w: 2, t: "Year 4 holdout", d: () => "You want the extension now, not after the season.", c: [
      ["Hold out", 0.55, { money: 1000000, fame: 2 }, { trust: -12, money: -300000 }, "The team moves and pays you.", "You miss camp, get fined, and report without a deal."],
      ["Report", null, { trust: 3, fit: 2 }, null, "You show up and play out the deal."],
    ] },
    { id: "pro-mentor", st: ["pro"], w: 2, t: "The rookie", d: (n) => `${teamName(n)} draft your replacement in the first round.`, c: [
      ["Mentor him", null, { lead: 10, trust: 4, hap: 2 }, null, "You teach him everything. The room sees who you are."],
      ["Freeze him out", 0.6, { trust: 2 }, { trust: -8, hap: -3 }, "You keep the job this year.", "The locker room turns on you."],
    ] },
    { id: "pro-retire", st: ["pro"], w: 1, t: "The body says stop", d: () => "Twelve years, two surgeries, a family that wants you home. The film says you can still play a little.", c: [
      ["One more year", null, { sk: { dura: -10 }, hap: 2 }, null, "You run it back one more time."],
      ["Retire", null, { hap: 5, hea: 2, retire: 1 }, null, "You decide the body has paid enough."],
    ] },
  ];
  const evList = () => (Array.isArray(window.FL_NFL_EV) && window.FL_NFL_EV.length ? window.FL_NFL_EV : EV);
  const evId = (id) => evList().find((e) => e.id === id) || EV.find((e) => e.id === id);
  function runEvent(n, e, next) {
    n.ovr = ovr(n);
    n.age = Number(state.age) || 14;
    const prob = (c) => (typeof c[1] === "function" ? c[1](n) : c[1]);
    card({
      iconSrc: tm(n) ? tm(n).logo : ICON,
      title: e.t,
      lead: e.d(n),
      surprise: true,
      choices: e.c.map((c) => [c[0], () => {
        const p = prob(c);
        const win = p == null ? true : ch(p);
        if (window.FL_SND) { try { FL_SND.result(win); } catch {} }
        fxApply(n, win ? c[2] : c[3]);
        const text = win ? c[4] : c[5] || "It did not go your way.";
        if (c[6] && win) c[6](n, eventApi());
        n.seen[e.id] = (Number(n.seen[e.id]) || 0) + 1;
        n.cool = n.cool || {};
        n.cool[e.id] = yr();
        syncJob(n);
        render();
        note(e.t, text, next);
      }]),
    });
  }
  function eventsStep(n, steps, force) {
    const stage = n.stage;
    n.ovr = ovr(n);
    n.age = Number(state.age) || 14;
    const y = yr();
    const pool0 = evList().filter((e) => {
      if (!e.st.includes(stage)) return false;
      if (e.gate && !e.gate(n)) return false;
      if (e.cd && n.cool && n.cool[e.id] && y - n.cool[e.id] < e.cd) return false;
      return true;
    });
    if (!pool0.length) return;
    let cnt = force ? 1 : ch(0.65) ? 1 : 0;
    if (!force && ch(0.18)) cnt++;
    for (let i = 0; i < cnt; i++) {
      const pool = pool0.filter((e) => !n.seen[e.id] || ch(0.35));
      const bag = (pool.length ? pool : pool0).flatMap((e) => Array(e.w).fill(e));
      if (!bag.length) break;
      const e = pick(bag);
      steps.push((next) => runEvent(n, e, next));
    }
  }

  const INTERVIEWS = [
    { id: "int-1", st: ["pro", "college"], t: "Post-game interview", d: () => "The cameras find you right after the game and ask what made the difference.", c: [
      ["Credit your teammates", 0.85, { trust: 4, fame: 2 }, { trust: 1 }, "The locker room hears it.", "Nobody cares, but nothing bad happens."],
      ["Hype yourself up", 0.5, { fame: 6, hype: 4 }, { trust: -5, fame: -2 }, "Big quote, big clip.", "It sounds arrogant and the coach is not happy."],
    ] },
    { id: "int-2", st: ["pro"], t: "The future question", d: () => "A reporter asks if you see yourself staying long term with this team.", c: [
      ["Say you are all in", 0.8, { trust: 5, fame: 1 }, { trust: 1 }, "The fans and the coach love it.", "Nobody believes you."],
      ["Keep it vague", null, { fame: 1 }, null, "A boring answer. Nobody remembers it."],
    ] },
    { id: "int-3", st: ["pro", "college"], t: "Sit-down feature", d: () => "A big outlet wants a long, personal feature about your story.", c: [
      ["Open up", 0.75, { fame: 5, hap: 4 }, { hap: -3, fame: 1 }, "A touching piece.", "They twist a couple of things."],
      ["Talk football only", null, { fame: 2, trust: 2 }, null, "Clean, professional, a little dry."],
    ] },
    { id: "int-4", st: ["pro"], t: "Podcast appearance", d: () => "A popular podcast invites you for a loose, no-filter conversation.", c: [
      ["Be funny", 0.65, { fame: 6, hap: 4 }, { fame: 1 }, "Clips go everywhere.", "The jokes do not land."],
      ["Spill locker room stories", 0.3, { fame: 8 }, { trust: -10, fame: -2 }, "Fans eat it up.", "Your teammates feel betrayed."],
    ] },
  ];
  function openInterview() {
    const n = N();
    if (n.intLeft == null) n.intLeft = 2;
    if (n.intLeft <= 0) return note("No interviews left", "The media had enough of you for this year. Age up for more.");
    n.intLeft--;
    runEvent(n, pick(INTERVIEWS), () => openNfl());
  }
