/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [mod] Indie Music (indie-music.js): carrera de artista independiente. Eres tu propio sello: escribes, grabas, lanzas,
 * tocas, promocionas y haces negocio. Catálogo con streams y regalías por año, ofertas de sellos (adelanto + recoup),
 * sello propio con roster NPC, giras, premios, hitos y finales. Se apoya en creative-core.js / creative-world.js.
 * Estado: state.creative.indie. Textos en inglés (i18n lo hace freebuff). */
(() => {
  "use strict";
  if (window.FL_INDIE) return;

  function boot(n) {
    if (window.FL_CREATIVE && window.FL_CREATIVE_WORLD && typeof jCard === "function") return init(window.FL_CREATIVE, window.FL_CREATIVE_WORLD);
    if ((n || 0) < 300) setTimeout(() => boot((n || 0) + 1), 80);
  }
  boot(0);

  function init(X, W) {
    const { C, E, rnd, ri, pick, clampN, money, price, esc, sg, fmt, row, piece, click, card, scene, acts, apply, news, screenOpen, spendCash, canPay } = X;
    const ID = "indie", NAME = "Indie Artist", ICON = "emoji/1f3a4.png";
    const MAXSONGS = 60;
    const LV = ["Bedroom artist", "Local act", "Regional name", "National indie star", "International act", "Independent icon"];
    const GENRES = W.GENRES;
    const PLAT = { stream: { t: "Streaming app", rate: 3, mult: 1 }, video: { t: "Video platform", rate: 2, mult: 1.25 }, sc: { t: "Open audio site", rate: 1, mult: 0.7 } };
    const VENUES = [
      { id: "mic", t: "Open mic", min: 12, fame: 0, pay: 20, ic: E("1f3a4") },
      { id: "bar", t: "Bar show", min: 16, fame: 4, pay: 250, ic: E("1f37b") },
      { id: "fest_s", t: "Small festival", min: 16, fame: 15, pay: 2500, ic: E("1f3b6") },
      { id: "fest_b", t: "Big festival", min: 16, fame: 40, pay: 45000, ic: E("1f525") },
      { id: "res", t: "Residency", min: 18, fame: 55, pay: 150000, ic: E("1f3e2") },
    ];
    const O = () => C().indie;
    const SONGS_YR = 14, DRAFTS_MAX = 14; // songs you can record per year (they do not use up your actions) and the drafts folder size
    const songsLeft = () => { acts(ID); return SONGS_YR - ((O().yr && O().yr.songs) || 0); };
    const lvl = () => LV[X.levelOf(C().fame).i];
    const best = (o) => (o.catalog || []).reduce((m, s) => Math.max(m, s.streams || 0), 0);

    // ---------------------------------------------------------------- streams
    function baseStreams(q, fame) { return 1333 * Math.pow(q / 50, 6) * (1 + fame / 8); }
    function songYear(s, c, o) {
      if (!s.out) return { st: 0, rev: 0 };
      const age = state.age - s.y;
      const decay = Math.pow(0.75, Math.max(0, age));
      const viral = s.viral ? s.viral : 1;
      const st = Math.round(baseStreams(s.q, c.fame) * decay * viral * PLAT[s.plat || "stream"].mult * (0.8 + rnd() * 0.4) * (1 + (o.hype || 0) / 120));
      const rev = (st / 1000) * PLAT[s.plat || "stream"].rate;
      return { st, rev };
    }

    // ---------------------------------------------------------------- arranque
    function open() {
      const c = C();
      if (!c.indie || !c.indie.on) return start();
      if (c.musicActive && c.musicActive !== ID && c[c.musicActive] && c[c.musicActive].on) {
        return card(NAME, ICON, "Another music career is active", "You can only run one music career at a time. Leave the other one first (it keeps your fame and catalog).", [], () => (typeof openOccupation === "function" ? openOccupation() : 0));
      }
      main();
    }
    function start() {
      const c = C();
      if (X.bridge.inLabel() && !confirmLabel) return card(NAME, ICON, "You're signed to a label", "The Musician career with a label is already running. Finish that first, or keep going there.", []);
      socSelCard({
        tag: NAME, icon: ICON, title: "Pick Your Genre", lead: "You're your own label. Nobody pays you an advance and nobody owns your masters. What do you make?",
        label: "Genre:", opts: GENRES.map((g) => g[0].toUpperCase() + g.slice(1)), btn: "Next: pick a name",
        onGo: (i) => X.askName({ tag: NAME, title: "Artist Name", lead: "Your stage name goes on every song. Pick something that sticks.", dice: X.NAMEDICE, btn: "Start recording", onGo: (n) => begin(GENRES[i], n), onNo: () => typeof openOccupation === "function" && openOccupation() }),
      });
    }
    let confirmLabel = false;
    function begin(genre, name) {
      if (window.FL_CAREERS && !window.FL_CAREERS.canStart("Independent artist")) return;
      const c = C();
      const o = X.startCareer(ID, { name, genre, skill: 8 + ri(0, 6), hype: 0, catalog: [], deal: null, imprint: null, albums: 0, tours: 0, awards: 0, ms: {}, drafts: [], merch: 0 });
      // si venías rapeando con tu gang, traes esa habilidad y esos fans
      try {
        const rap = state.gangLife && state.gangLife.own && state.gangLife.own.rap;
        if (rap && !c.flags.migratedRap) { c.flags.migratedRap = true; o.skill = clampN(Math.max(o.skill, rap.skill || 0), 0, 100); c.fol.tt += rap.fans || 0; }
      } catch {}
      news(`${name} starts recording in a bedroom`);
      say && say("I started making music as " + name + ".");
      card(NAME, ICON, name, "A cheap mic, a borrowed laptop and a closet full of coats for sound proofing. Everybody starts here.", [], main);
    }

    // ---------------------------------------------------------------- pantalla principal
    function main() {
      const c = C(), o = O();
      const a = acts(ID);
      X.bridge.syncFame();
      screenOpen(NAME);
      const dis = (extra) => a.left <= 0 || extra;
      const doneTxt = "Done for this year";
      const lock = (cond, why) => (cond ? why : null);
      sList.innerHTML =
        `<div class="sec">${esc(o.name)}</div>` +
        row("iStat", ICON, `${esc(o.name)} · ${lvl()}`, [piece(`Fame ${c.fame}`), piece(`Skill ${o.skill}`), piece(`${fmt(X.totalFol(c))} followers`), piece(`Bank ${money(state.money)}`)].join(" · "), false, " ") +
        `<div class="sec">${esc("This year")} · ${a.left}/${a.max}</div>` +
        row("iWrite", E("1f4dd"), "Write & Record", songsLeft() <= 0 ? "You have recorded " + SONGS_YR + " songs this year. Rest your voice." : o.drafts.length >= DRAFTS_MAX ? "Your drafts folder is full. Release something." : `Make a new song (${songsLeft()}/${SONGS_YR} left this year). The studio you pick changes the quality.`, songsLeft() <= 0 || o.drafts.length >= DRAFTS_MAX) +
        row("iRel", E("1f3b6"), "Release", dis() ? doneTxt : `${o.drafts.length} song${o.drafts.length === 1 ? "" : "s"} ready to drop`, dis(!o.drafts.length)) +
        row("iPerf", E("1f3a4"), "Perform", dis() ? doneTxt : "Open mics, bars, festivals. Pays by your fame.", dis()) +
        row("iPromo", E("1f4e3"), "Promote", dis() ? doneTxt : "Challenges, lives, podcasts, ads. Beef if you dare.", dis()) +
        row("iReal", E("1f31f"), "Real Artist Feature", dis() ? doneTxt : "Ask a real star for a feature. Bigger names say no more often.", dis()) +
        row("iBiz", E("1f4bc"), "Business", dis() ? doneTxt : "Merch, tours, label offers, your own imprint.", dis()) +
        row("iRisk", E("1f575-fe0f"), "Risky Moves", dis() ? doneTxt : `Big advance, sample without permission, change genre${(o.risky || []).filter((x) => !x.done).length ? " · " + o.risky.filter((x) => !x.done).length + " pending" : ""}`, dis()) +
        `<div class="sec">Your Music</div>` +
        row("iCat", E("1f3b5"), "Catalog", `${o.catalog.filter((s) => s.out).length} released · ${o.albums} album${o.albums === 1 ? "" : "s"} · ${fmt(o.catalog.reduce((n, s) => n + (s.streams || 0), 0))} streams`, false, X.CHEV_ ? "" : "") +
        row("iChart", E("1f4c8"), "Charts & News", `Rank #${W.chart(c, o).rank || "-"} in your city`, false) +
        row("iTeam", E("1f91d"), "Team", Object.entries(c.team).filter(([, v]) => v).map(([k]) => k).join(", ") || "Nobody yet", false) +
        (o.deal ? row("iDeal", E("1f4dd"), `Signed: ${esc(o.deal.n)}`, `Until age ${o.deal.end} · you keep ${Math.round(o.deal.share * 100)}% · owed ${money(Math.max(0, o.deal.owed))}`, false) : "") +
        `<div class="sec">Get Out</div>` +
        row("iQuit", E("1f6aa"), "Retire", "Close the book on this career", false);
      click("iWrite", writeFlow);
      click("iRel", releaseFlow);
      click("iPerf", perform);
      click("iPromo", promote);
      click("iBiz", business);
      click("iRisk", riskyMenu);
      click("iReal", () => window.FL_CREATIVE_REAL && window.FL_CREATIVE_REAL.open(ID, main));
      click("iCat", catalog);
      click("iChart", chartScreen);
      click("iTeam", () => (screenOpen("Team", main), (sList.innerHTML = X.teamRows(ID).join("")), X.teamBind(ID, () => (X.teamRows, main()))));
      click("iDeal", dealScreen);
      click("iQuit", retire);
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
        row("rAdv", E("1f4dd"), "Sign a big advance", "Money now, you lose the masters · Events: label delays the album, renegotiation", false) +
        row("rSample", E("1f3b5"), "Use a sample without permission", "Cheaper and faster · Events: it catches on, a lawsuit arrives", false) +
        row("rGenre", E("1f500"), `Change genre${o.genre ? " (now " + esc(o.genre) + ")" : ""}`, "New fans, old fans upset · Events: flop, unexpected hit", false) +
        `<div class="sec">Status</div>` +
        row("rStat", E("1f4ca"), `${pending} pending consequence${pending === 1 ? "" : "s"}`, `Contract: ${o.deal ? esc(o.deal.n) : "independent"} · Genre: ${esc(o.genre || "-")}`, false);
      const run = (fn) => () => {
        if (acts(ID).left <= 0) return card(NAME, ICON, "Done for this year", "You have no actions left this year.", [], main);
        fn();
      };
      click("rAdv", run(riskyAdvance));
      click("rSample", run(riskySample));
      click("rGenre", run(riskyGenre));
      sList.scrollTop = 0;
    }
    function riskyAdvance() {
      const c = C(), o = O();
      if (o.deal) return card(NAME, E("1f4dd"), "Already signed", "Finish your current deal first. You can only sign one big advance at a time.", [], riskyMenu);
      const offers = W.labelOffer(c, c.fame) || [];
      const base = offers.slice().sort((a, b) => (b.adv || 0) - (a.adv || 0))[0] || { n: "Major Label", kind: "Major", adv: Math.max(5000, Math.round((c.fame + 10) * 1500)), share: 0.3, years: 3, masters: true };
      const L = { ...base, masters: true };
      const adv = Math.round(nmAdv(base.adv) * 1.6);
      jCard({
        tag: NAME, iconSrc: E("1f4dd"), title: "Sign a big advance",
        lead: `${L.n} offers ${money(price(adv))} up front. The catch: they keep your masters.`,
        rows: [["Advance", money(price(adv))], ["Consequence", "Money now, you lose the masters"], ["Possible events", "Label delays the album · Renegotiation"]],
        choices: [["Sign it", () => {
          acts(ID).use();
          o.deal = { n: L.n, share: clampN(nmAdv(L.share), 0.1, 0.4), adv, owed: adv, end: state.age + Math.max(2, nmAdv(L.years)), masters: true, kind: L.kind || "Major" };
          rq(o).push({ k: "advance", y: state.age + 1, done: false, label: L.n });
          const rows = apply(ID, { money: adv, news: `${o.name} signs a big advance with ${L.n}` });
          card(NAME, E("1f4dd"), `Signed with ${L.n}`, `The advance is in your account. They own the masters now. Watch for delays and renegotiation.`, rows, main);
        }], ["Back", () => riskyMenu()]],
      });
    }
    function riskySample() {
      const c = C(), o = O();
      if (o.drafts.length >= DRAFTS_MAX) return card(NAME, E("1f3b5"), "Drafts folder full", "Release something before you make another song.", [], riskyMenu);
      jCard({
        tag: NAME, iconSrc: E("1f3b5"), title: "Use a sample without permission",
        lead: "Take the hook from a hit and build a new song on top. It is cheap and quick. The original artist has not been asked.",
        rows: [["Cost", "Free"], ["Consequence", "Cheaper and faster"], ["Possible events", "It catches on · A lawsuit arrives"]],
        choices: [["Sample it", () => {
          acts(ID).use();
          const q = clampN(ri(58, 82) + Math.round(c.fame / 12), 30, 95);
          const title = X.pick(X.NAMES.song) + " (Sample)";
          o.drafts.push({ id: Date.now() + ri(0, 999), title, q, genre: o.genre, y: state.age, out: false, sampled: true });
          rq(o).push({ k: "sample", y: state.age + 1, done: false, title });
          card(NAME, E("1f3b5"), "Sample ready", `"${title}" is in your drafts. A lawsuit could follow if it catches on.`, [["Quality", String(q)], ["Where", "Drafts folder"]], main);
        }], ["Back", () => riskyMenu()]],
      });
    }
    function riskyGenre() {
      const o = O();
      const list = GENRES.filter((g) => g !== o.genre);
      if (!list.length) return card(NAME, E("1f500"), "No other genre", "You have already tried every genre.", [], riskyMenu);
      jCard({
        tag: NAME, iconSrc: E("1f500"), title: "Change genre",
        lead: `You make ${o.genre} now. Pick a new sound. New fans will find you; some old fans will not follow.`,
        rows: [["Consequence", "New fans, old fans upset"], ["Possible events", "Flop · Unexpected hit"]],
        choices: list.slice(0, 8).map((g) => [g[0].toUpperCase() + g.slice(1), () => {
          acts(ID).use();
          const old = o.genre;
          o.genre = g;
          const newFans = ri(150, 700) + Math.round(C().fame * 15);
          rq(o).push({ k: "genre", y: state.age + 1, done: false, old, genre: g });
          const rows = apply(ID, { fol: newFans, rep: -3, hype: -4, news: `${o.name} switches from ${old} to ${g}` });
          card(NAME, E("1f500"), `New genre: ${g}`, "New fans are finding you. Some of the old ones are not happy.", rows, main);
        }]).concat([["Back", () => riskyMenu()]]),
      });
    }
    function riskyYearly(o, c) {
      for (const ev of rq(o)) {
        if (ev.done || ev.y > state.age) continue;
        ev.done = true;
        if (ev.k === "advance" && o.deal) {
          if (rnd() < 0.4) {
            if (rnd() < 0.5) {
              const rows = apply(ID, { fame: -2, rep: -2, hype: -4, news: `${o.deal.n} delays the album release` });
              riskyPop("Album delayed", `${o.deal.n} pushed the album back to fix the rollout. Fans are losing patience and the label is pointing at you.`, rows);
            } else {
              o.deal.share = clampN(nmAdv(o.deal.share) + 0.05, 0, 0.9);
              if (o.deal.owed > 0) o.deal.owed = Math.max(0, Math.round(o.deal.owed * 0.85));
              news(`${o.name} renegotiates better terms with ${o.deal.n}`);
              riskyPop("Renegotiation", `You sat back down with ${o.deal.n}. Your share went up and the advance still owed dropped.`, [["Share", Math.round(o.deal.share * 100) + "%"], ["Still owed", money(price(Math.max(0, o.deal.owed)))]]);
            }
          }
        } else if (ev.k === "sample") {
          const song = o.catalog.find((s) => s.out && s.title === ev.title) || o.drafts.find((s) => s.title === ev.title);
          const roll = rnd();
          if (roll < 0.25) {
            if (song) {
              if (song.out) song.viral = Math.max(nmAdv(song.viral), 6);
              else song.q = clampN(song.q + 8, 0, 98);
            }
            const rows = apply(ID, { fame: 3, fol: ri(400, 1500), news: `"${ev.title}" catches on` });
            riskyPop("It catches on", `People cannot stop playing "${ev.title}". The sample is working. That also means more people will hear it.`, rows);
          } else if (roll < 0.6) {
            const cost = Math.round(4000 + c.fame * 80);
            const rows = apply(ID, { money: -cost, rep: -5, fame: -2, news: `Lawsuit over the sample in "${ev.title}"` });
            riskyPop("Lawsuit", `The original artist heard "${ev.title}" and sued. Legal costs and a public apology took ${money(price(cost))} out of your pocket.`, rows);
          }
        } else if (ev.k === "genre" && rnd() < 0.6) {
          if (rnd() < 0.5) {
            const rows = apply(ID, { fame: -2, rep: -2, hype: -4, news: `${o.name}'s ${ev.genre} era falls flat` });
            riskyPop("Flop", `The ${ev.genre} switch did not land. Old fans stayed away and new ones did not show up.`, rows);
          } else {
            const rows = apply(ID, { fame: 4, fol: ri(1000, 4000), hype: 10, news: `${o.name}'s ${ev.genre} switch becomes a surprise hit` });
            riskyPop("Unexpected hit", `The ${ev.genre} switch clicked. The new sound brought new fans and a hit.`, rows);
          }
        }
      }
      if (o.risky.length > 30) o.risky = o.risky.slice(-30);
    }
    const nmAdv = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

    // ---------------------------------------------------------------- write & record
    function writeFlow() {
      if (songsLeft() <= 0 || O().drafts.length >= DRAFTS_MAX) return main();
      jCard({
        tag: NAME, iconSrc: E("1f4dd"), title: "Where Do You Record?", lead: "The room matters more than you'd think.", rows: [],
        choices: [
          ["In your bedroom (free)", () => cut(0, 0)],
          [`Cheap studio (${money(price(300))})`, () => (spendCash(300) ? cut(1, 300) : broke())],
          [`Top studio (${money(price(2500))})`, () => (spendCash(2500) ? cut(2, 2500) : broke())],
          ["Back", main],
        ],
      });
      function broke() { card(NAME, ICON, "Can't afford it", "Studios want to be paid up front.", [], main); }
    }
    function cut(tier, cost) {
      const c = C(), o = O();
      o.yr.songs = (o.yr.songs || 0) + 1; // recording counts toward the yearly song limit, not your actions
      scene(ID, "ind_write", () =>
        scene(ID, "ind_record", () => {
          const q = clampN(Math.round(o.skill * 0.55 + tier * 12 + (c.team.engineer ? 8 : 0) + ri(0, 28) + (o.hype || 0) * 0.05), 5, 98);
          const fallback = X.pick(X.NAMES.song) + (rnd() < 0.3 ? " " + ri(2, 9) : "");
          const saved = (title) => {
            if (o.drafts.length + o.catalog.length < MAXSONGS) o.drafts.push({ id: Date.now() + ri(0, 999), title, q, genre: o.genre, y: state.age, out: false });
            apply(ID, { skill: tier > 0 ? 1 : 0 });
            card(NAME, ICON, `"${title}" is done`, q >= 75 ? "You knew it the second the take ended. This one's special." : q >= 50 ? "It's solid. It could grow on people." : "It's rough. Maybe the next one.", [["Quality", String(q)]], main);
          };
          // you name your own songs (the dice and Cancel still give a random title)
          X.askName({ tag: NAME, title: "Name the Song", lead: `The take is down (quality ${q}). What do you call it?`, def: fallback, dice: X.NAMES.song, btn: "Save song", onGo: saved, onNo: () => saved(fallback) });
        }),
      );
    }

    // ---------------------------------------------------------------- release
    function releaseFlow() {
      const o = O();
      X.pickList("Pick a Song", o.drafts.map((s) => ({ id: s.id, icon: E("1f3b5"), t: s.title, s: `Quality ${s.q}` })), (id) => plan(o.drafts.find((s) => s.id === id)), main);
    }
    function plan(song) {
      if (!song) return main();
      const o = O();
      const go = (cost, hype, risk, label) => {
        if (cost && !spendCash(cost)) return card(NAME, ICON, "Can't afford it", "Marketing isn't free.", [], main);
        acts(ID).use();
        scene(ID, "ind_release", () => {
          if (risk && rnd() < risk) {
            return card(NAME, ICON, "Payola exposed", "The pay-for-playlist scheme leaked. The platform pulled the song and the comments section did the rest.", apply(ID, { fame: -3, rep: -6, fol: -ri(50, 400), news: `${o.name} caught buying playlist spots` }), () => finish(song, 0.3));
          }
          finish(song, 1 + hype / 100, hype);
        });
      };
      function finish(s, mul, hype) {
        const c = C();
        o.drafts = o.drafts.filter((d) => d.id !== s.id);
        s.out = true; s.y = state.age; s.plat = s.plat || "stream"; s.streams = 0;
        const chance = 0.04 + (hype || 0) / 600 + s.q / 900 + c.fame / 1500;
        if (rnd() < chance) { s.viral = ri(5, 30); news(`"${s.title}" by ${o.name} goes viral`); }
        o.catalog.push(s);
        const fol = Math.round((s.q / 2) * (1 + c.fame / 10) * (mul || 1) * (s.viral ? 6 : 1));
        const rows = apply(ID, { fame: s.viral ? 4 : s.q >= 70 ? 2 : s.q >= 45 ? 1 : 0, fol, hype: hype || 0 });
        o.quality = s.q;
        card(NAME, ICON, `"${s.title}" is out`, s.viral ? "It caught fire. Your phone hasn't stopped buzzing." : s.q >= 60 ? "People are playing it. Slowly, then not so slowly." : "It's out there. Now let it breathe.", rows, () => (checkMilestones(), main()));
      }
      jCard({
        tag: NAME, iconSrc: E("1f3b6"), title: `Release "${song.title}"`, lead: "Pick a marketing plan.", rows: [],
        choices: [
          ["Organic: tell your people (free)", () => go(0, 2, 0)],
          [`Paid ads (${money(price(600))})`, () => go(600, 8, 0)],
          [`Playlist payola (${money(price(900))}, illegal)`, () => go(900, 16, 0.35)],
          ["Wait", main],
        ],
      });
    }

    // ---------------------------------------------------------------- perform
    function perform() {
      const c = C(), o = O();
      const avail = VENUES.filter((v) => state.age >= v.min && c.fame >= v.fame);
      X.pickList("Perform", VENUES.map((v) => { const ok = state.age >= v.min && c.fame >= v.fame; return { id: v.id, icon: v.ic, t: v.t, s: ok ? `About ${money(price(v.pay))}` : state.age < v.min ? `Age ${v.min}+` : `Needs fame ${v.fame}`, dis: !ok }; }), (id) => {
        const v = VENUES.find((x) => x.id === id);
        acts(ID).use();
        scene(ID, "ind_perform", () => {
          const best_ = o.catalog.filter((s) => s.out).reduce((m, s) => Math.max(m, s.q), 20);
          const pay = Math.round(v.pay * (0.5 + best_ / 100) * (0.7 + rnd() * 0.6) * (c.team.manager ? 1.1 : 1));
          const rows = apply(ID, { money: pay, fame: v.fame >= 15 ? 2 : 1, fol: Math.round(40 * (1 + v.fame / 6)), skill: 1, rep: 1 });
          card(NAME, v.ic, `${v.t} done`, "The crowd knew a few words. By the end they knew more.", rows, () => (checkMilestones(), main()));
        });
      }, main);
    }

    // ---------------------------------------------------------------- promote
    function promote() {
      const c = C(), o = O();
      jCard({
        tag: NAME, iconSrc: E("1f4e3"), title: "Promote", lead: "Where do you put the energy?", rows: [],
        choices: [
          ["Post and push online", () => (acts(ID).use(), scene(ID, "ind_promote", () => X.socialAction(ID, () => (checkMilestones(), main()))))],
          [o.catalog.some((s) => s.out) && W.randNpc ? "Start beef with a rival" : "Start beef (release a song first)", () => {
            if (!o.catalog.some((s) => s.out)) return main();
            acts(ID).use();
            scene(ID, "ind_beef", () => (checkMilestones(), main()), { rival: W.randNpc(Math.max(0, c.fame - 25), Math.min(100, c.fame + 25)).name });
          }],
          ["Back", main],
        ],
      });
    }

    // ---------------------------------------------------------------- business
    function business() {
      const c = C(), o = O();
      jCard({
        tag: NAME, iconSrc: E("1f4bc"), title: "Business", lead: "Where does the money move?", rows: [],
        choices: [
          [`Merch drop (${money(price(500))})`, () => {
            if (!spendCash(500)) return card(NAME, ICON, "Can't afford it", "Printing costs money.", [], main);
            acts(ID).use();
            scene(ID, "ind_merch", () => {
              const sales = Math.round(X.totalFol(c) * 0.01 * (0.5 + rnd()) * 12);
              o.merch += sales;
              card(NAME, E("1f455"), "Merch money", sales > 100 ? "People actually wore it outside." : "It sold to friends and family.", apply(ID, { money: sales }), main);
            });
          }],
          ["Label & distribution offers", () => (acts(ID).use(), scene(ID, "ind_label", offers))],
          [c.fame >= 30 && !o.imprint ? `Start your own label (${money(price(10000))})` : o.imprint ? "Manage your label" : "Your own label (needs fame 30)", () => {
            if (o.imprint) return imprint();
            if (c.fame < 30) return card(NAME, ICON, "Not yet", "A label needs a name people trust. Reach fame 30.", [], main);
            if (!spendCash(10000)) return card(NAME, ICON, "Can't afford it", "Starting a label costs real money.", [], main);
            o.imprint = { n: o.name + " Records", roster: [], y: state.age };
            card(NAME, ICON, o.imprint.n, "A logo, a bank account and a dream. Now you can sign other artists.", [], imprint);
          }],
          ["Back", main],
        ],
      });
    }
    function offers() {
      const c = C(), o = O();
      if (o.deal) return card(NAME, ICON, "You're already signed", "Finish your current deal first.", [], main);
      const list = W.labelOffer(c, c.fame);
      if (!list.length) return card(NAME, ICON, "Nobody's calling", "No label knows your name yet. Build the numbers first.", [], main);
      X.pickList("Offers", list.map((L) => ({ id: L.id, icon: E("1f4dd"), t: L.n, s: `${L.kind} · advance ${money(price(L.adv))} · you keep ${Math.round(L.share * 100)}%${L.masters ? " · they own masters" : ""}` })), (id) => {
        const L = list.find((l) => l.id === id);
        jCard({
          tag: NAME, iconSrc: E("1f4dd"), title: L.n, lead: `${L.blurb} Advance ${money(price(L.adv))}, ${L.years} years, you keep ${Math.round(L.share * 100)}% of the money after the advance is paid back.${L.masters ? " They'd own your masters." : ""}`, rows: [],
          choices: [
            ["Sign it", () => sign(L, L.adv, L.share)],
            [c.team.lawyer || c.team.manager ? "Negotiate (your team helps)" : "Negotiate", () => {
              const p = 0.35 + (c.team.lawyer ? 0.2 : 0) + (c.team.manager ? 0.1 : 0) + c.fame / 400;
              if (rnd() < p) return sign(L, Math.round(L.adv * 1.3), clampN(L.share + 0.1, 0, 0.8), "They blinked. Better terms.");
              card(NAME, ICON, "They walked", "You pushed too hard. The offer is gone.", [], main);
            }],
            ["Reject it", main],
          ],
        });
      }, main);
    }
    function sign(L, adv, share, note) {
      const o = O();
      o.deal = { n: L.n, share, adv, owed: adv, end: state.age + L.years, masters: L.masters, kind: L.kind };
      const rows = apply(ID, { money: adv, news: `${o.name} signs with ${L.n}` });
      card(NAME, ICON, `Signed with ${L.n}`, (note ? note + " " : "") + "The ink's dry. They'll expect results.", rows, main);
    }
    function dealScreen() {
      const o = O(), d = o.deal;
      jCard({
        tag: NAME, iconSrc: E("1f4dd"), title: d.n, lead: `Until age ${d.end}. You keep ${Math.round(d.share * 100)}%. Advance still to pay back: ${money(Math.max(0, d.owed))}.${d.masters ? " They own your masters." : ""}`, rows: [],
        choices: [
          [`Buy yourself out (${money(price(Math.round(Math.max(1000, d.owed * 0.5))))})`, () => {
            const cost = Math.round(Math.max(1000, d.owed * 0.5));
            if (!spendCash(cost)) return card(NAME, ICON, "Can't afford it", "Freedom has a price.", [], main);
            o.deal = null;
            card(NAME, ICON, "Free again", "You're independent. Again.", apply(ID, { rep: 3, news: `${o.name} leaves ${d.n}` }), main);
          }],
          ["Back", main],
        ],
      });
    }
    function imprint() {
      const c = C(), o = O(), im = o.imprint;
      const sub = (a) => `Fame ${W.fameAt(a, W.yNow())} · ${a.genre}`;
      const items = im.roster.map((id) => ({ id: "r" + id, icon: E("1f3a4"), t: W.npcs[id].name, s: sub(W.npcs[id]) + " (click to drop)" }));
      items.push({ id: "sign", icon: E("1f4dd"), t: "Sign an artist", s: im.roster.length >= 5 ? "Roster full (5)" : `Costs ${money(price(3000))} advance`, dis: im.roster.length >= 5 });
      X.pickList(im.n, items, (id) => {
        if (id === "sign") {
          const cand = [W.randNpc(5, 30), W.randNpc(5, 30)].filter((a, i, arr) => arr.findIndex((b) => b.id === a.id) === i && !im.roster.includes(a.id));
          return jCard({
            tag: NAME, iconSrc: E("1f4dd"), title: "Sign an artist", lead: "Two names are on your desk.", rows: [],
            choices: [...cand.map((a) => [`${a.name} (${sub(a)})`, () => {
              if (!spendCash(3000)) return card(NAME, ICON, "Can't afford it", "Advances come out of your box.", [], imprint);
              const ok = rnd() < 0.55 + (c.team.lawyer ? 0.1 : 0);
              if (!ok) return card(NAME, ICON, "They said no", `${a.name} picked another label.`, [["Spent", "-" + money(price(3000))]], imprint);
              im.roster.push(a.id);
              card(NAME, ICON, `${a.name} signed`, "Welcome to the family.", apply(ID, { rep: 1, news: `${im.n} signs ${a.name}` }), imprint);
            }]), ["Back", imprint]],
          });
        }
        im.roster = im.roster.filter((r) => "r" + r !== id);
        imprint();
      }, business);
    }

    // ---------------------------------------------------------------- catálogo y charts
    function catalog() {
      const o = O();
      const items = o.catalog.slice().reverse().map((s) => ({ id: s.id, icon: E("1f3b5"), t: `${s.title}${s.viral ? " 🔥" : ""}`, s: `Q${s.q} · ${fmt(s.streams || 0)} streams · age ${s.y}${s.album ? ` · on "${s.album}"` : ""}` }));
      const albumReady = o.catalog.filter((s) => s.out && !s.inAlbum).length;
      const head = `<div class="sec">${o.catalog.length} songs · ${o.albums} albums</div>` + (albumReady >= 8 ? row("iAlb", E("1f3b6"), "Release an album", `Bundle ${Math.min(albumReady, 14)} songs. Big fame and sales boost.`, false) : row("iAlb0", E("1f3b6"), "Album", `Needs 8 released songs not yet in an album (${albumReady})`, true));
      X.pickList("Catalog", items, () => catalog(), main, head);
      click("iAlb", () => {
        const pool = o.catalog.filter((s) => s.out && !s.inAlbum).slice(0, 14);
        const avg = pool.reduce((n, s) => n + s.q, 0) / pool.length;
        const fallback = `${X.pick(X.NAMES.song)}${rnd() < 0.5 ? " (The Album)" : ""}`;
        const out = (title) => {
          pool.forEach((s) => ((s.inAlbum = true), (s.album = title)));
          o.albums++;
          (o.albumList = o.albumList || []).push({ title, y: state.age, songs: pool.length, q: Math.round(avg) });
          const sales = Math.round(avg * pool.length * 18);
          card(NAME, E("1f3b6"), `"${title}" is out`, `${pool.length} songs, one story. Critics noticed.`, apply(ID, { fame: avg >= 60 ? 5 : 3, money: sales, fol: Math.round(avg * 40), hype: 10, news: `${o.name} releases the album "${title}"` }), () => (checkMilestones(), main()));
        };
        // you name your own albums
        X.askName({ tag: NAME, title: "Name the Album", lead: `${pool.length} songs, one record. What is it called?`, def: fallback, dice: X.NAMES.song, btn: "Release album", onGo: out, onNo: () => catalog() });
      });
    }
    function chartScreen() {
      const c = C(), o = O();
      const ch = W.chart(c, o);
      screenOpen("Charts & News", main);
      sList.innerHTML =
        `<div class="sec">Top 10 in your city</div>` +
        ch.top.map((e, i) => row("cc" + i, e.you ? ICON : E("1f3a4"), `${i + 1}. ${esc(e.n)}`, `Fame ${e.f}`, false, " ")).join("") +
        (ch.rank > 10 ? row("ccme", ICON, `${ch.rank}. ${esc(o.name)} (you)`, `Fame ${c.fame}`, false, " ") : "") +
        `<div class="sec">On the scene</div>` +
        (c.log.length ? c.log.map((n, i) => row("cn" + i, E("1f4f0"), esc(n.t), `Age ${n.a}`, false, " ")).join("") : row("cn0", E("1f4f0"), "Quiet scene", "Nothing yet", false, " "));
    }

    // ---------------------------------------------------------------- hitos
    function checkMilestones() {
      const c = C(), o = O();
      const fol = X.totalFol(c);
      const M = [
        ["f1k", fol >= 1000, "1K followers", "A thousand strangers know your name.", { fame: 1, hype: 4 }],
        ["f10k", fol >= 10000, "10K followers", "Brands start sliding into your DMs.", { fame: 2, money: 500 }],
        ["f100k", fol >= 100000, "100K followers", "You can fill a small room on name alone.", { fame: 3, money: 3000 }],
        ["f1m", fol >= 1000000, "1M followers", "A million people. Your mom told the whole family.", { fame: 5, money: 20000 }],
        ["s100k", best(o) >= 100000, "100K streams on a song", "One song, 100,000 plays.", { fame: 2, rep: 2 }],
        ["alb", o.albums >= 1, "First album", "Your name on a full-length record.", { rep: 3 }],
        ["tour", o.tours >= 1, "First tour", "Cities you'd only seen on maps.", { rep: 3, fame: 2 }],
        ["award", o.awards >= 1, "First award", "Something shiny on the shelf.", { fame: 3 }],
      ];
      for (const [k, ok, t, l, f] of M) {
        if (!ok || o.ms[k]) continue;
        o.ms[k] = state.age;
        news(`${o.name}: ${t}`);
        const rows = apply(ID, f);
        typeof queuePopup === "function" ? queuePopup(() => card(NAME, ICON, `Milestone: ${t}`, l, rows)) : card(NAME, ICON, `Milestone: ${t}`, l, rows);
      }
    }

    // ---------------------------------------------------------------- año
    function yearly(o, c) {
      if (!o.deal && !c.musicActive) return;
      let rev = 0, streams = 0;
      for (const s of o.catalog) {
        const r = songYear(s, c, o);
        s.streams = (s.streams || 0) + r.st;
        streams += r.st;
        rev += r.rev;
        if (s.viral) s.viral = 0; // el viral dura un año
      }
      // sync / licencia de vez en cuando
      if (o.catalog.some((s) => s.out && s.q >= 65) && rnd() < 0.08) { rev += 800 + rnd() * 3000; news(`${o.name} licenses a song for a show`); }
      let artistRev = rev;
      if (o.deal) {
        artistRev = rev * o.deal.share;
        if (o.deal.owed > 0) { const pay = Math.min(artistRev, o.deal.owed); o.deal.owed -= pay; artistRev -= pay; }
        if (state.age >= o.deal.end) { news(`${o.name}'s deal with ${o.deal.n} ends`); o.deal = null; }
      }
      state.money += Math.round(price(artistRev * 1));
      // sello propio
      if (o.imprint) {
        let inc = 0;
        for (const id of o.imprint.roster) inc += Math.pow(W.fameAt(W.npcs[id], W.yNow()), 2) * 12;
        state.money += price(Math.round(inc * 0.4));
      }
      if (streams > 0) { c.fame = clampN(c.fame + Math.round(Math.log10(1 + streams / 5000)), 0, 100); c.idle = 0; }
      // seguidores orgánicos y hype se enfría
      const grow = Math.round(Math.log10(1 + streams) * 20 * (1 + c.fame / 30));
      c.fol.tt += Math.round(grow * 0.4); c.fol.yt += Math.round(grow * 0.35); c.fol.sc += Math.round(grow * 0.25);
      o.hype = Math.round((o.hype || 0) * 0.5);
      // skill sube sola un poco
      o.skill = clampN(o.skill + (o.catalog.length ? 1 : 0), 0, 100);
      riskyYearly(o, c);
      checkMilestones();
    }

    // ---------------------------------------------------------------- final
    function ending(o, c) {
      const b = best(o), tot = o.catalog.reduce((n, s) => n + (s.streams || 0), 0) || 1;
      if (c.fame >= 85) return ["Independent Icon", "Your name is bigger than any label that ever called you."];
      if (o.deal && o.deal.masters && c.fame >= 40) return ["Sellout", "You signed away the masters. The checks were big, the control was not."];
      if (b / tot > 0.7 && c.fame < 55 && o.catalog.length >= 2) return ["One-hit wonder", "One song everyone knows. Nothing after it."];
      if (c.fame < 30 && c.rep.music >= 55) return ["Underground legend", "Few people know you. Those who do never forget you."];
      if (c.debt > 0 && state.money <= 0) return ["Broke", "The music was real. The money wasn't."];
      return ["Retired with royalties", "The songs keep earning while you sleep."];
    }
    function retire() {
      const c = C(), o = O();
      jCard({
        tag: NAME, iconSrc: E("1f6aa"), title: "Retire?", lead: "Your catalog keeps earning small royalties. Fame will fade. You can come back later.", rows: [],
        choices: [
          ["Retire", () => {
            const [t, l] = ending(o, c);
            o.on = false;
            c.musicActive = null;
            news(`${o.name} retires: ${t}`);
            card(NAME, ICON, t, l, [], () => typeof openOccupation === "function" && openOccupation());
          }],
          ["Keep going", main],
        ],
      });
    }

    X.reg(ID, {
      name: NAME, icon: ICON, min: 10, acts: 8, open, yearly,
      pitch: "Be your own label. Write, record, release, tour. Everything you earn is yours.",
      status: (o) => `${o.name} · ${LV[X.levelOf(C().fame).i]} · fame ${C().fame}`,
      events: (o, c) => [["ind_viral", o.catalog.some((s) => s.out) ? 1 : 0], ["ind_hater", c.fame >= 8 ? 1.2 : 0], ["ind_award", c.fame >= 15 ? 1 : 0], ["ind_burnout", 0.7], ["ind_tour", c.fame >= 12 ? 0.8 : 0], ["ind_label", c.fame >= 10 && !o.deal ? 1 : 0]],
    });
    window.FL_INDIE = { open, state: O, riskyMenu, riskyYearly };
    console.log("[indie-music] loaded");
  }
})();
