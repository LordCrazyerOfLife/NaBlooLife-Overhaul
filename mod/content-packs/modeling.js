/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [mod] Modeling (modeling.js): carrera de modelo. Castings por tipo de trabajo, sesiones, temporadas de desfiles, marcas y
 * embajadas, agencias con contrato (o freelance), portafolio con portadas (tarjeta SVG), cuidado personal, reinvención y finales.
 * Desde 14 años (con tutor hasta 18: el tutor se queda con una parte). Todo ficticio. Estado: state.creative.model. Textos en inglés. */
(() => {
  "use strict";
  if (window.FL_MODELING) return;

  function boot(n) {
    if (window.FL_CREATIVE && window.FL_CREATIVE_WORLD && typeof jCard === "function") return init(window.FL_CREATIVE, window.FL_CREATIVE_WORLD);
    if ((n || 0) < 300) setTimeout(() => boot((n || 0) + 1), 80);
  }
  boot(0);

  function init(X, W) {
    const { C, E, rnd, ri, pick, clampN, money, price, esc, fmt, row, piece, click, card, scene, acts, apply, news, screenOpen, spendCash } = X;
    const ID = "model", NAME = "Model", ICON = "emoji/1f457.png";
    const LV = ["New face", "Local model", "Regional model", "National model", "International model", "Supermodel"];
    const TYPES = ["runway", "commercial", "fitness", "plus-size", "high fashion", "influencer-model", "parts model"];
    const JOBS = [
      { id: "catalog", t: "Catalog day", fame: 0, pay: [200, 800], ic: E("1f4f8") },
      { id: "edit", t: "Editorial shoot", fame: 10, pay: [500, 5000], ic: E("1f4f0") },
      { id: "cover", t: "Magazine cover", fame: 25, pay: [5000, 40000], ic: E("1f4d6") },
      { id: "camp", t: "National campaign", fame: 30, pay: [20000, 200000], ic: E("1f4e3") },
      { id: "lux", t: "Luxury campaign", fame: 55, pay: [100000, 1000000], ic: E("1f48e") },
    ];
    const MAG = ["Allure Noir", "Vesper Magazine", "Atelier Monthly", "The Gloss", "Haute Quarterly", "Muse & Co"];
    const AW = [
      ["vogue", "Vogue Award", null, 45],
      ["cfda", "CFDA Award", ["high fashion", "runway"], 50],
      ["britfash", "British Fashion Award", null, 40],
      ["elle", "Elle Style Award", null, 35],
      ["si", "Sports Illustrated Award", ["fitness", "commercial", "plus-size"], 45],
      ["id", "i-D Cover Star", ["high fashion", "influencer-model"], 40],
      ["mdc", "Models.com Award", null, 30],
      ["heart", "Heart of Fashion Award", ["plus-size", "parts model", "influencer-model"], 30],
    ];
    const AW_CATS = ["Model of the Year", "New Face of the Year", "Runway Model of the Year", "Campaign of the Year"];
    const awPic = (s, c) => `modeling/aw-${String(s * 4 + c + 1).padStart(2, "0")}.png`;
    const O = () => C().model;
    const lvl = () => LV[X.levelOf(C().fame).i];
    const looks = () => (state.stats && state.stats.Looks) || 0;
    const minor = () => state.age < 18;

    // ---------------------------------------------------------------- arranque
    function open() {
      const c = C();
      if (!c.model || !c.model.on) return start();
      main();
    }
    function start() {
      socSelCard({
        tag: NAME, icon: ICON, title: "What Kind of Model?", lead: minor() ? "A scout stopped you and your guardian signed the paper. Pick the kind of work that suits you." : "A scout stopped you in the street. What kind of work do you want?",
        label: "Type:", opts: TYPES.map((t) => t[0].toUpperCase() + t.slice(1)), btn: "Next: pick a name",
        onGo: (i) => X.askName({ tag: NAME, title: "Professional Name", lead: "Use your own or invent one. It's what goes on the cards.", def: state.firstName || "", dice: ["Aria Vale", "Jules Marquez", "Sasha Quinn", "Noor Bellamy", "Remy Okafor", "Lena Soto", "Kai Moreau", "Dani Reyes"], btn: "Start modeling", onGo: (n) => begin(TYPES[i], n), onNo: () => typeof openOccupation === "function" && openOccupation() }),
      });
    }
    function begin(type, name) {
      if (window.FL_CAREERS && !window.FL_CAREERS.canStart("Model")) return;
      let bonus = 0;
      try { bonus = (state.jobs || []).some((e) => e.c === "Modeling Agency") ? 8 : 0; } catch {}
      X.startCareer(ID, { name, type, camera: 10 + bonus + ri(0, 6), walk: 8 + ri(0, 6), fit: 10 + ri(0, 8), agency: null, portfolio: [], covers: 0, ms: {}, ambassador: [], own: null, awards: [] });
      news(`${name} is scouted as a new face`);
      card(NAME, ICON, name, minor() ? "Your guardian comes to every shoot. Rules are rules, and good ones." : "Polaroids, a borrowed portfolio and a lot of nerves.", [], main);
    }

    // ---------------------------------------------------------------- pantalla
    function main() {
      const c = C(), o = O();
      const a = acts(ID);
      X.bridge.syncFame();
      screenOpen(NAME);
      const dn = "Done for this year";
      const d = (x) => a.left <= 0 || x;
      sList.innerHTML =
        `<div class="sec">${esc(o.name)}</div>` +
        row("mStat", ICON, `${esc(o.name)} · ${lvl()}`, [piece(`Fame ${c.fame}`), piece(`Looks ${looks()}`), piece(`Camera ${o.camera}`), piece(`${fmt(X.totalFol(c))} followers`), piece(`Bank ${money(state.money)}`)].join(" · "), false, " ") +
        `<div class="sec">This year · ${a.left}/${a.max}</div>` +
        row("mCast", E("1f3ac"), "Casting", d() ? dn : "Audition for a job. The better the job, the harder the room.", d()) +
        row("mShoot", E("1f4f7"), "Shoot", d() ? dn : "A session for a brand or a magazine.", d()) +
        row("mRun", E("1f457"), "Runway Season", d() ? dn : state.age < 16 ? "Age 16+" : c.fame < 8 ? "Needs fame 8" : "Fashion week. Fast, loud, exhausting.", d(state.age < 16 || c.fame < 8)) +
        row("mReal", E("1f31f"), "Shoot With a Real Model", d() ? dn : state.age < 16 ? "Age 16+" : "Share a set with a famous face. Fame and followers.", d(state.age < 16)) +
        row("mBrand", E("1f6cd-fe0f"), "Social & Brands", d() ? dn : "Content, collabs and brand deals.", d()) +
        row("mRisk", E("1f575-fe0f"), "Risky Moves", d() ? dn : `Exclusivity, dropping a show, your own brand${(o.risky || []).filter((x) => !x.done).length ? " · " + o.risky.filter((x) => !x.done).length + " pending" : ""}`, d()) +
        row("mCare", E("1f9d8"), "Self-care", d() ? dn : "Gym, skin, sleep, therapy. Costs a little, saves a lot.", d()) +
        `<div class="sec">Your Career</div>` +
        row("mAg", E("1f3e2"), o.agency ? esc(o.agency.n) : "Agency", o.agency ? `Takes ${Math.round(o.agency.cut * 100)}% · until age ${o.agency.end}${o.agency.exclusive ? " · exclusive" : ""}` : "Freelance. Sign with an agency for better jobs.", false) +
        row("mPort", E("1f4d6"), "Portfolio", `${o.portfolio.length} jobs · ${o.covers} cover${o.covers === 1 ? "" : "s"}`, false) +
        row("mAw", E("1f3c6"), "Awards", (o.awards || []).length ? `${o.awards.length} troph${o.awards.length === 1 ? "y" : "ies"} on the shelf` : "No awards yet", false) +
        row("mChart", E("1f4c8"), "News", "Headlines from the fashion world", false) +
        row("mTeam", E("1f91d"), "Team", Object.entries(c.team).filter(([, v]) => v).map(([k]) => k).join(", ") || "Nobody yet", false) +
        (c.fame >= 50 && state.age >= 30 && !o.own ? row("mOwn", E("1f3e2"), "Open your own agency", `Mentor the next generation. ${money(price(30000))}`, false) : "") +
        `<div class="sec">Get Out</div>` +
        row("mQuit", E("1f6aa"), "Retire or reinvent", "Close this chapter", false);
      click("mCast", casting);
      click("mShoot", () => doShoot());
      click("mRun", runway);
      click("mBrand", brandMenu);
      click("mRisk", riskyMenu);
      click("mReal", () => window.FL_CREATIVE_REAL && window.FL_CREATIVE_REAL.open(ID, main));
      click("mCare", care);
      click("mAg", agency);
      click("mPort", portfolio);
      click("mAw", () => awardsShelf());
      click("mChart", newsScreen);
      click("mTeam", () => (screenOpen("Team", main), (sList.innerHTML = X.teamRows(ID).join("")), X.teamBind(ID, main)));
      click("mOwn", ownAgency);
      click("mQuit", retire);
      sList.scrollTop = 0;
    }

    // ---------------------------------------------------------------- risky moves
    const rq = (o) => (o.risky ||= []);
    function riskyPop(title, lead, rows) {
      const show = () => card(NAME, E("1f575-fe0f"), title, lead, rows || [], main);
      typeof queuePopup === "function" ? queuePopup(show) : show();
    }
    function riskyMenu() {
      const c = C(), o = O();
      screenOpen("Risky Moves", main);
      const pending = rq(o).filter((x) => !x.done).length;
      sList.innerHTML =
        `<div class="sec">Risky moves</div>` +
        row("mRExc", E("1f3e2"), "Accept exclusivity", o.agency ? (o.agency.exclusive ? "Already exclusive" : `Sell your exclusivity to ${esc(o.agency.n)}`) : "Requires an agency · Fixed pay, doors closed", false) +
        row("mRDrop", E("1f4b5"), "Drop a show for a better-paid one", "More money, flaky reputation · Events: the designer vetoes you", false) +
        row("mRBrand", E("1f457"), o.brand ? `Your brand: ${esc(o.brand.n)}` : "Launch your own brand", o.brand ? `Own income · debt ${money(price(o.brand.debt || 0))}` : "Own income, debt risk · Events: designs copied, product viral", false) +
        `<div class="sec">Status</div>` +
        row("mRStat", E("1f4ca"), `${pending} pending consequence${pending === 1 ? "" : "s"}`, `Agency: ${o.agency ? esc(o.agency.n) + (o.agency.exclusive ? " · exclusive" : "") : "freelance"} · Brand: ${o.brand ? esc(o.brand.n) : "none"}`, false);
      const run = (fn) => () => {
        if (acts(ID).left <= 0) return card(NAME, ICON, "Done for this year", "You have no actions left this year.", [], main);
        fn();
      };
      click("mRExc", run(riskyExclusive));
      click("mRDrop", run(riskyDrop));
      click("mRBrand", run(riskyBrand));
      sList.scrollTop = 0;
    }
    function riskyExclusive() {
      const c = C(), o = O();
      if (!o.agency) return card(NAME, E("1f3e2"), "No agency", "Sign with an agency first. Exclusivity is a deal you make with them.", [], riskyMenu);
      if (o.agency.exclusive) return card(NAME, E("1f3e2"), "Already exclusive", `You are already exclusive to ${o.agency.n}.`, [], riskyMenu);
      const fixed = Math.round(3000 + c.fame * 150);
      jCard({
        tag: NAME, iconSrc: E("1f3e2"), title: "Accept exclusivity",
        lead: `Promise ${o.agency.n} you will not work for anyone else. They pay a fixed fee and keep the good rooms coming.`,
        rows: [["Fixed pay", money(price(fixed))], ["Consequence", "Fixed pay, doors closed"], ["Possible events", "The brand falls in a scandal with you attached · Designer veto"]],
        choices: [["Sign exclusively", () => {
          acts(ID).use();
          o.agency.exclusive = true;
          o.agency.cut = Math.max(0.1, o.agency.cut - 0.03);
          o.agency.end = Math.max(o.agency.end, state.age + 2);
          const brand = pick(X.NAMES.brand) || "a fashion house";
          rq(o).push({ k: "exclusive", y: state.age + 1, done: false, brand });
          const rows = apply(ID, { money: fixed, rep: 1, news: `${o.name} signs an exclusive deal with ${o.agency.n}` });
          card(NAME, E("1f3e2"), "Exclusive contract", `You are locked to ${o.agency.n}. Other brands and agencies are closed to you now.`, rows, main);
        }], ["Back", () => riskyMenu()]],
      });
    }
    function riskyDrop() {
      const c = C(), o = O();
      const fee = Math.round(2500 + c.fame * 180 + ri(0, 1500));
      jCard({
        tag: NAME, iconSrc: E("1f4b5"), title: "Drop a show for a better-paid one",
        lead: "Cancel a confirmed show and take a better-paying job the same night. The canceled designer will hear about it.",
        rows: [["Better pay", money(price(fee))], ["Consequence", "More money, flaky reputation"], ["Possible events", "The designer vetoes you"]],
        choices: [["Take the better show", () => {
          acts(ID).use();
          const show = pick(["an editorial shoot", "a runway show", "a campaign fitting"]);
          rq(O()).push({ k: "drop", y: state.age + 1, done: false, show });
          const rows = apply(ID, { money: fee, rep: -8, news: `${o.name} drops ${show} for a bigger payday` });
          card(NAME, E("1f4b5"), "Better-paid show", `You took the check. Word is already going around that you are hard to book.`, rows, main);
        }], ["Back", () => riskyMenu()]],
      });
    }
    function riskyBrand() {
      const c = C(), o = O();
      if (o.brand) return card(NAME, E("1f457"), "Brand already running", `${o.brand.n} is already in stores. Debt left: ${money(price(o.brand.debt || 0))}.`, [], riskyMenu);
      jCard({
        tag: NAME, iconSrc: E("1f457"), title: "Launch your own brand",
        lead: "Put your name on clothes and sell them yourself. You pay the launch cost now; the brand earns every year until the debt is clear.",
        rows: [["Launch cost", money(price(4000))], ["Consequence", "Own income, debt risk"], ["Possible events", "Designs copied · Product goes viral"]],
        choices: [["Launch it", () => {
          if (!spendCash(4000)) return card(NAME, E("1f457"), "Can't afford it", "A launch costs money. Come back when you can pay.", [], riskyMenu);
          acts(ID).use();
          o.brand = { n: (o.name || "Your") + " Brand", since: state.age, debt: 8000 };
          rq(o).push({ k: "brand", y: state.age + 1, done: false });
          const rows = apply(ID, { rep: 2, news: `${o.name} launches ${o.brand.n}` });
          card(NAME, E("1f457"), `${o.brand.n} is live`, `The first collection is out. The launch debt is ${money(price(8000))}; 40% of the brand's yearly income goes to pay it down.`, rows, main);
        }], ["Back", () => riskyMenu()]],
      });
    }
    function riskyYearly(o, c) {
      for (const ev of rq(o)) {
        if (ev.done || ev.y > state.age) continue;
        ev.done = true;
        if (ev.k === "exclusive" && rnd() < 0.45) {
          if (rnd() < 0.5) {
            const rows = apply(ID, { fame: -4, rep: -6, news: `${ev.brand} scandal drags ${o.name} down` });
            riskyPop("Brand scandal", `${ev.brand} is in a scandal and your face was all over the campaign. The press is calling you part of it.`, rows);
          } else {
            const agency = o.agency ? o.agency.n : "your agency";
            o.agency = null;
            const rows = apply(ID, { rep: -4, fame: -1, news: `A designer vetoes ${o.name} over exclusivity` });
            riskyPop("Designer veto", `A designer blacklisted you for being locked to ${agency}. Your agency let you go.`, rows);
          }
        } else if (ev.k === "drop" && rnd() < 0.45) {
          const agency = o.agency ? o.agency.n : null;
          o.agency = null;
          o.vetoUntil = state.age + 1;
          const rows = apply(ID, { rep: -5, fame: -1, news: `${o.name} is vetoed after dropping a show` });
          riskyPop("Designer veto", `The designer you canceled blacklisted you. ${agency ? agency + " dropped you, and other" : "Other"} rooms are closed this year.`, rows);
        } else if (ev.k === "brand" && o.brand) {
          const roll = rnd();
          if (roll < 0.3) {
            o.brand.copiedUntil = state.age + 1;
            const rows = apply(ID, { rep: -2, fame: -1, news: `Cheap copies of ${o.brand.n} flood the market` });
            riskyPop("Designs copied", `Fast-fashion knockoffs of ${o.brand.n} are everywhere. Next year the brand earns much less.`, rows);
          } else if (roll < 0.55) {
            const boost = ri(2000, 6000);
            const rows = apply(ID, { fame: 4, fol: ri(1500, 6000), money: boost, news: `${o.brand.n} goes viral` });
            riskyPop("Product goes viral", `One piece blew up online. ${o.brand.n} is suddenly everywhere and the orders are piling up.`, rows);
          }
        }
      }
      if (o.risky.length > 30) o.risky = o.risky.slice(-30);
    }

    // ---------------------------------------------------------------- pago (con tutor y agencia)
    function payOut(gross) {
      const o = O(), c = C();
      let net = gross, rows = [];
      if (o.agency) net -= gross * o.agency.cut;
      if (c.team.manager) net -= gross * 0.15;
      if (minor()) net -= gross * 0.15; // la parte del tutor/fideicomiso
      return Math.max(0, Math.round(net));
    }
    function addPortfolio(job, brand, pay) {
      const o = O();
      o.portfolio.push({ k: job.id, t: job.t, b: brand, y: state.age, pay });
      if (o.portfolio.length > 40) o.portfolio.shift();
    }

    // ---------------------------------------------------------------- casting
    function casting() {
      const c = C(), o = O();
      X.pickList("Casting", JOBS.map((j) => { const need = j.fame; const ok = c.fame >= need; return { id: j.id, icon: j.ic, t: j.t, s: ok ? `${money(price(j.pay[0]))} - ${money(price(j.pay[1]))}` : `Needs fame ${need}`, dis: !ok }; }), (id) => {
        const job = JOBS.find((j) => j.id === id);
        acts(ID).use();
        scene(ID, "mod_casting", () => {
          const p = 0.3 + looks() / 250 + o.camera / 300 + c.fame / 300 + (o.agency ? 0.1 : 0) - (job.fame / 400);
          if (rnd() > clampN(p, 0.1, 0.9)) return card(NAME, job.ic, "Not this time", "They went another direction. It stings, and it's part of the job.", apply(ID, { stress: 2, camera: 1 }), main);
          const brand = W.brandJobs(c, c.fame)[0] || { n: "a local brand" };
          const gross = ri(job.pay[0], job.pay[1]) * (1 + c.fame / 200);
          const net = payOut(gross);
          addPortfolio(job, brand.n, net);
          const isCover = job.id === "cover";
          if (isCover) o.covers++;
          const rows = apply(ID, { money: net, fame: isCover ? 4 : job.fame >= 30 ? 3 : 1, rep: 2, fol: Math.round(60 + job.fame * 30), camera: 1, news: isCover ? `${o.name} covers ${pick(MAG)}` : undefined });
          if (isCover) return coverCard(o.name, rows);
          card(NAME, job.ic, `Booked: ${job.t}`, `${brand.n} wanted you. You took home ${money(net)} after cuts.`, rows, () => (checkMilestones(), main()));
        });
      }, main);
    }
    function doShoot() {
      const o = O(), c = C();
      acts(ID).use();
      scene(ID, "mod_shoot", () => {
        const q = looks() * 0.4 + o.camera * 0.4 + ri(0, 25) + (c.team.photographer ? 10 : 0);
        const gross = (300 + c.fame * c.fame * 8) * (0.7 + q / 120);
        const net = payOut(gross);
        o.portfolio.push({ k: "shoot", t: "Shoot", b: pick(X.NAMES.brand), y: state.age, pay: net });
        if (o.portfolio.length > 40) o.portfolio.shift();
        card(NAME, E("1f4f7"), "Shoot wrapped", q >= 70 ? "The photographer kept saying 'that's the one'." : "A normal day, a normal set of frames.", apply(ID, { money: net, fame: q >= 70 ? 2 : 1, camera: 1, fol: 80 }), () => (checkMilestones(), main()));
      });
    }
    function runway() {
      const o = O(), c = C();
      acts(ID).use();
      scene(ID, "mod_runway", () => {
        const shows = ri(3, 10);
        const gross = shows * (200 + c.fame * c.fame * 4) * (1 + o.walk / 100);
        const net = payOut(gross);
        card(NAME, E("1f457"), "Season over", `${shows} shows in a blur of flashes. You're exhausted and a little more known.`, apply(ID, { money: net, fame: c.fame >= 40 ? 3 : 2, walk: 2, stress: 3, fol: shows * 120, rep: 1 }), () => (checkMilestones(), main()));
      });
    }
    function brandMenu() {
      const c = C(), o = O();
      jCard({
        tag: NAME, iconSrc: E("1f6cd-fe0f"), title: "Social & Brands", lead: "Where do you put your energy?", rows: [],
        choices: [
          ["Brand deal", () => {
            const bs = W.brandJobs(c, c.fame);
            X.pickList("Brand Deals", bs.map((b) => ({ id: b.id, icon: E("1f6cd-fe0f"), t: b.n, s: `${b.cat} · looking for: ${b.taste}` })), (id) => {
              const b = W.brands.find((x) => x.id === id);
              acts(ID).use();
              scene(ID, "mod_brand", () => {
                const gross = (500 + c.fame * c.fame * 12) * b.budget;
                const net = payOut(gross);
                const amb = c.fame >= 45 && !o.ambassador.includes(b.n) && o.ambassador.length < 3 && rnd() < 0.3;
                if (amb) o.ambassador.push(b.n);
                card(NAME, ICON, `${b.n} deal`, amb ? `They offered you a long-term ambassador contract. It pays every year.` : "The campaign went live and the numbers looked good.", apply(ID, { money: net, fame: 1, fol: 150, news: amb ? `${o.name} is the new face of ${b.n}` : undefined }), main);
              });
            }, main);
          }],
          ["Post content", () => (acts(ID).use(), X.socialAction(ID, () => (checkMilestones(), main())))],
          ["Back", main],
        ],
      });
    }
    function care() {
      const c = C();
      jCard({
        tag: NAME, iconSrc: E("1f9d8"), title: "Take Care of Yourself", lead: "The industry will ask more of you than you owe it. Pick something that actually helps.", rows: [],
        choices: [
          ["Gym and good food (free)", () => (acts(ID).use(), scene(ID, "mod_care", () => card(NAME, ICON, "Stronger", "Real food, real sleep, real progress.", apply(ID, { fit: 2, looks: 1, He: 3 }), main)))],
          [`Skin, spa and rest (${money(price(400))})`, () => spendCash(400) ? (acts(ID).use(), card(NAME, ICON, "Reset", "Two quiet weeks did what no product could.", apply(ID, { looks: 1, stress: -4, H: 4 }), main)) : card(NAME, ICON, "Can't afford it", "Rest isn't free.", [], main)],
          [`Therapy (${money(price(300))})`, () => spendCash(300) ? (acts(ID).use(), card(NAME, ICON, "Better headspace", "Somebody finally listened to the pressure you carry.", apply(ID, { H: 6, stress: -3 }), main)) : card(NAME, ICON, "Can't afford it", "Sessions cost money.", [], main)],
          ["Back", main],
        ],
      });
    }

    // ---------------------------------------------------------------- agencia
    function agency() {
      const o = O(), c = C();
      if (o.agency) {
        return jCard({
          tag: NAME, iconSrc: E("1f3e2"), title: o.agency.n, lead: `Takes ${Math.round(o.agency.cut * 100)}%. Until age ${o.agency.end}.`, rows: [],
          choices: [
            ["Leave (go freelance)", () => { const pen = o.agency.exclusive ? 4000 : 0; if (pen && !spendCash(pen)) return card(NAME, ICON, "Can't afford it", "Your exclusive contract has an exit fee.", [], main); news(`${o.name} leaves ${o.agency.n}`); o.agency = null; card(NAME, ICON, "Freelance", "Everything you earn is yours. So is every problem.", [], main); }],
            ["Back", main],
          ],
        });
      }
      scene(ID, "mod_agency", () => {
        const offers = W.agencyOffer(c, c.fame);
        X.pickList("Agency Offers", offers.map((a) => ({ id: a.id, icon: E("1f3e2"), t: a.n, s: `Takes ${Math.round(a.cut * 100)}% · ${a.years} year${a.years > 1 ? "s" : ""}${a.exclusive ? " · exclusive" : ""} · tier ${a.tier + 1}` })), (id) => {
          const a = offers.find((x) => x.id === id);
          jCard({
            tag: NAME, iconSrc: E("1f3e2"), title: a.n, lead: `They take ${Math.round(a.cut * 100)}%${a.exclusive ? ", and you can't work for anyone else" : ""}. In return, better rooms.`, rows: [],
            choices: [
              ["Sign", () => { o.agency = { n: a.n, cut: a.cut, end: state.age + a.years, exclusive: a.exclusive }; card(NAME, ICON, `Signed with ${a.n}`, "A new agent, a new schedule and a lot more emails.", apply(ID, { rep: 3, camera: 1, news: `${o.name} signs with ${a.n}` }), main); }],
              [c.team.lawyer ? "Negotiate (lawyer's on it)" : "Negotiate", () => { const p = 0.4 + (c.team.lawyer ? 0.25 : 0); if (rnd() < p) { o.agency = { n: a.n, cut: Math.max(0.1, a.cut - 0.05), end: state.age + a.years, exclusive: false }; return card(NAME, ICON, "Better terms", "They dropped the cut and the exclusivity.", apply(ID, { rep: 3 }), main); } card(NAME, ICON, "They passed", "You asked for too much. The offer is gone.", [], main); }],
              ["Decline", main],
            ],
          });
        }, main);
      });
    }
    function ownAgency() {
      const o = O();
      jCard({
        tag: NAME, iconSrc: E("1f3e2"), title: "Open Your Agency", lead: `Mentor the next generation. Cost: ${money(price(30000))}. It pays you every year.`, rows: [],
        choices: [["Open it", () => { if (!spendCash(30000)) return card(NAME, ICON, "Can't afford it", "Offices aren't free.", [], main); o.own = { n: o.name + " Management", y: state.age }; card(NAME, ICON, o.own.n, "A door, a desk and a wall of polaroids. You know what to look for.", apply(ID, { rep: 4, news: `${o.name} opens a talent agency` }), main); }], ["Not now", main]],
      });
    }

    // ---------------------------------------------------------------- portafolio y portada SVG
    function portfolio() {
      const o = O();
      X.pickList("Portfolio", o.portfolio.slice().reverse().map((p, i) => ({ id: i, icon: E("1f4d6"), t: `${p.t} · ${p.b}`, s: `Age ${p.y} · ${money(p.pay)}` })), () => portfolio(), main, `<div class="sec">${o.portfolio.length} jobs · ${o.covers} covers</div>`);
    }
    function coverCard(name, rows) {
      const mag = pick(MAG);
      const svg = `<svg viewBox="0 0 200 260" style="width:100%;max-width:240px;border-radius:10px;display:block;margin:6px auto"><defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b1b2f"/><stop offset="1" stop-color="#7a2e5a"/></linearGradient></defs><rect width="200" height="260" fill="url(#cg)"/><text x="100" y="40" text-anchor="middle" font-family="Georgia,serif" font-size="26" fill="#fff" letter-spacing="2">${esc(mag.toUpperCase())}</text><circle cx="100" cy="115" r="38" fill="#e3b9a0"/><rect x="62" y="150" width="76" height="90" rx="30" fill="#e3b9a0"/><text x="100" y="236" text-anchor="middle" font-family="Georgia,serif" font-size="16" fill="#ffd9ec">${esc(name)}</text><text x="100" y="252" text-anchor="middle" font-size="9" fill="#fff">THE COVER ISSUE · ${new Date().getFullYear()}</text></svg>`;
      ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">${NAME}</div><h4><span>On the Cover</span></h4>${svg}<div class="lead">${esc(mag)} put your face on the front. Your mom bought forty copies.</div>` +
        (rows && rows.length ? `<div class="rows">${rows.map((r) => `<div class="jm-row"><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join("")}</div>` : "") + `<button class="jm-apply ev-btn" id="mcOk">OK</button></div>`;
      ev.style.overflow = "visible";
      evWrap.classList.add("open");
      document.getElementById("mcOk").onclick = () => (evWrap.classList.remove("open"), (ev.style.overflow = ""), checkMilestones(), main());
    }
    function newsScreen() {
      const c = C();
      screenOpen("News", main);
      sList.innerHTML = `<div class="sec">On the scene</div>` + (c.log.length ? c.log.map((n, i) => row("mn" + i, E("1f4f0"), esc(n.t), `Age ${n.a}`, false, " ")).join("") : row("mn0", E("1f4f0"), "Quiet season", "Nothing yet", false, " "));
    }

    // ---------------------------------------------------------------- hitos y año
    function checkMilestones() {
      const o = O(), c = C();
      const M = [
        ["job1", o.portfolio.length >= 1, "First job", "Your first paid job in front of a camera.", { rep: 2 }],
        ["cover", o.covers >= 1, "First cover", "Your face on a newsstand.", { fame: 3 }],
        ["big", o.portfolio.some((p) => p.k === "camp"), "National campaign", "Billboards with your face.", { fame: 3, money: 3000 }],
        ["lux", o.portfolio.some((p) => p.k === "lux"), "Luxury campaign", "The kind of job that changes a bank account.", { fame: 4, money: 10000 }],
        ["f100k", X.totalFol(c) >= 100000, "100K followers", "A hundred thousand people follow your life.", { fame: 2 }],
      ];
      for (const [k, ok, t, l, f] of M) {
        if (!ok || o.ms[k]) continue;
        o.ms[k] = state.age;
        news(`${o.name}: ${t}`);
        const rows = apply(ID, f);
        typeof queuePopup === "function" ? queuePopup(() => card(NAME, ICON, `Milestone: ${t}`, l, rows)) : card(NAME, ICON, `Milestone: ${t}`, l, rows);
      }
    }
    // ---------------------------------------------------------------- premios
    function awNoms() {
      const o = O(), c = C(), out = [];
      const had = o.awards || [];
      if (!(c.fame >= 20)) return out;
      AW.forEach(([id, show, types, need], s) => {
        if (types && !types.includes(o.type)) return;
        if (c.fame < need) return;
        AW_CATS.forEach((cat, k) => {
          if (had.some((a) => a.id === id && a.cat === cat)) return;
          if (k === 0 && c.fame < need + 10) return;
          if (k === 1 && state.age - (o.born || state.age) > 4) return;
          if (k === 2 && o.portfolio.length < 3) return;
          if (k === 3 && !o.portfolio.some((p) => p.k === "camp" || p.k === "lux" || p.k === "cover")) return;
          out.push({ id, show, cat, s, c: k });
        });
      });
      return out;
    }
    function awWin(n) {
      const o = O(), c = C();
      return clampN(0.1 + c.fame / 180 + looks() / 500 + o.portfolio.length / 150 - n.s / 100, 0.03, 0.85);
    }
    function awCard(title, lead, html, back) {
      ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">${NAME}</div><h4><span>${esc(title)}</span></h4><div class="lead">${lead}</div><div>${html}</div><button class="jm-apply ev-btn" id="mcOk">OK</button></div>`;
      ev.style.overflow = "visible";
      evWrap.classList.add("open");
      document.getElementById("mcOk").onclick = () => (evWrap.classList.remove("open"), (ev.style.overflow = ""), back ? back() : (checkMilestones(), main()));
    }
    function awShow(list) {
      const o = O();
      o.awards ||= [];
      const won = [];
      for (const n of list) if (rnd() < awWin(n)) { won.push(n); o.awards.push({ id: n.id, cat: n.cat, age: state.age }); }
      if (won.length) apply(ID, { fame: won.length * 2, rep: 2 });
      const html = list.map((n) => {
        const w = won.includes(n);
        return `<div style="display:inline-block;width:31%;text-align:center;margin:2px 0;opacity:${w ? 1 : 0.4}"><img src="${awPic(n.s, n.c)}" style="width:92px;height:92px;object-fit:contain"><br><b>${esc(n.cat)}</b><br><small>${esc(n.show)}${w ? " · WON" : " · lost"}</small></div>`;
      }).join("");
      news(won.length ? `${o.name} wins ${won.map((n) => n.cat).join(", ")} at the ${won[0].show}` : `${o.name} leaves the ${list[0].show} empty-handed`);
      awCard("Awards", won.length ? `You won ${won.length} award${won.length > 1 ? "s" : ""}!` : "You went home without a trophy.", html);
    }
    function awardsYear(o, c) {
      if (o.awYear === state.age || c.fame < 20) return;
      const noms = awNoms();
      if (!noms.length) return;
      o.awYear = state.age;
      if (rnd() > 0.75) return;
      const s = pick([...new Set(noms.map((n) => n.s))]);
      const list = noms.filter((n) => n.s === s).slice(0, 3);
      queuePopup(() => jCard({
        tag: NAME, iconSrc: E("1f3c6"), title: "Awards Season",
        lead: `You were nominated for ${list.length} ${list.length > 1 ? "categories" : "category"} at the ${list[0].show}.<br><br>Will you attend the ceremony?`,
        rows: list.map((n) => [n.cat, n.show]),
        choices: [["Attend the ceremony", () => awShow(list)], ["Skip it", () => news(`${o.name} skipped the ${list[0].show}`)]],
      }));
    }
    function awardsShelf(back) {
      const o = O();
      o.awards ||= [];
      if (!o.awards.length) return card(NAME, E("1f3c6"), "Awards", "You have not won any fashion awards yet.", [], back || main);
      const html = o.awards.map((a) => {
        const s = AW.findIndex((x) => x[0] === a.id), k = AW_CATS.indexOf(a.cat);
        return s < 0 || k < 0 ? "" : `<div style="display:inline-block;width:31%;text-align:center;margin:2px 0"><img src="${awPic(s, k)}" style="width:92px;height:92px;object-fit:contain"><br><b>${esc(a.cat)}</b><br><small>${esc(AW[s][1])}</small></div>`;
      }).join("");
      awCard(`${o.awards.length} award${o.awards.length > 1 ? "s" : ""}`, "Your trophy shelf:", html, back);
    }
    function yearly(o, c) {
      // embajadas y agencia propia pagan cada año
      let inc = o.ambassador.length * (15000 + c.fame * 800);
      if (o.own) inc += 6000 + c.fame * 300;
      state.money += Math.round(price(inc));
      if (o.brand) {
        let binc = 3000 + c.fame * 250;
        if (o.brand.copiedUntil && state.age < o.brand.copiedUntil) binc = Math.round(binc * 0.4);
        const payBase = Math.min(o.brand.debt || 0, Math.round(binc * 0.4));
        o.brand.debt = Math.max(0, (o.brand.debt || 0) - payBase);
        binc -= payBase;
        state.money += Math.round(price(binc));
      }
      if (o.agency && state.age >= o.agency.end) { news(`${o.name}'s contract with ${o.agency.n} ends`); o.agency = null; }
      // el tiempo: looks sube hasta ~25 y baja suave después
      if (state.stats && state.age > 32) state.stats.Looks = clampN((state.stats.Looks || 0) - 1, 0, 100);
      if (state.age > 32) c.fame = clampN(c.fame - 1, 0, 100);
      o.camera = clampN(o.camera + 1, 0, 100);
      if (c.fol.ig > 0 || c.fol.tt > 0) { c.fol.ig += Math.round(c.fame * 15); }
      riskyYearly(o, c);
      checkMilestones();
      awardsYear(o, c);
    }
    function ending(o, c) {
      if (c.fame >= 85) return ["Supermodel Icon", "Billboards, covers and a name even your grandmother can pronounce."];
      if (o.own) return ["Mentor", "You found the next face and told her the truth about the business."];
      if (state.age >= 30 && c.fame >= 35) return ["Reinvention", "Acting, a brand, a different room. The industry was a chapter, not the book."];
      if (c.rep.model >= 50 && c.fame < 30) return ["Quiet pro", "Never a household name. Always the one the photographers requested."];
      return ["Retired early", "You left on your own terms. That counts for more than you think."];
    }
    function retire() {
      const c = C(), o = O();
      jCard({
        tag: NAME, iconSrc: E("1f6aa"), title: "Retire or Reinvent", lead: "You can walk away, or take what you learned into something new.", rows: [],
        choices: [
          ["Reinvent (acting, brand, mentoring)", () => (acts(ID).use(), scene(ID, "mod_reinvent", () => card(NAME, ICON, "New chapter", "You took the first step into something new.", apply(ID, { rep: 3, H: 4 }), main)))],
          ["Retire", () => { const [t, l] = ending(o, c); o.on = false; news(`${o.name} retires: ${t}`); card(NAME, ICON, t, l, [], () => typeof openOccupation === "function" && openOccupation()); }],
          ["Keep going", main],
        ],
      });
    }

    X.reg(ID, {
      name: NAME, icon: ICON, min: 14, acts: 3, open, yearly,
      pitch: "Castings, covers, runways and brands. Face and name as a business.",
      status: (o) => `${o.name} · ${LV[X.levelOf(C().fame).i]} · fame ${C().fame}`,
      events: (o, c) => [["mod_scandal", c.fame >= 10 ? 1 : 0], ["mod_paparazzi", c.fame >= 20 ? 1 : 0], ["mod_award", c.fame >= 20 ? 1 : 0], ["mod_care", 0.8], ["mod_agency", o.agency ? 0.8 : 0], ["mod_brand", c.fame >= 10 ? 0.8 : 0]],
    });
    // the awards also live on the Assets screen (same shelf the acting career adds there)
    const _openAssetsModel = window.openAssets;
    window.openAssets = function () {
      const r = typeof _openAssetsModel === "function" ? _openAssetsModel.apply(this, arguments) : undefined;
      try {
        const o = state.creative && state.creative.model;
        if (!o || !o.on || !(o.awards || []).length) return r;
        if (typeof sTitle === "undefined" || sTitle.textContent !== "ASSETS") return r;
        const n = o.awards.length;
        const html = `<div class="row" id="modAwards"><img src="modeling/aw-01.png" style="object-fit:contain"><div class="t"><b>Awards</b><span>${n} troph${n === 1 ? "y" : "ies"} on your shelf</span></div>${typeof CHEV !== "undefined" ? CHEV : ""}</div>`;
        const inv = document.getElementById("invRow");
        inv ? inv.insertAdjacentHTML("afterend", html) : sList.insertAdjacentHTML("afterbegin", html);
        const el = document.getElementById("modAwards");
        el && (el.onclick = () => { typeof play === "function" && play("choice"); awardsShelf(window.openAssets); });
      } catch (e) { console.warn("[modeling] assets row", e); }
      return r;
    };
    window.FL_MODELING = { open, state: O, awards: awNoms, year: awardsYear, win: awWin, show: awShow, riskyMenu, riskyYearly };
    console.log("[modeling] loaded");
  }
})();
