/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [mod] Music Producer (music-producer.js): carrera de productor. Beats, venta (tienda, lease, exclusivo, pitch), sesiones con
 * artistas NPC (fee + puntos de regalías), networking, gear/estudio por niveles, publishing, sello propio y finales.
 * Estado: state.creative.prod. Se apoya en creative-core.js / creative-world.js. Textos en inglés. */
(() => {
  "use strict";
  if (window.FL_PRODUCER) return;

  function boot(n) {
    if (window.FL_CREATIVE && window.FL_CREATIVE_WORLD && typeof jCard === "function") return init(window.FL_CREATIVE, window.FL_CREATIVE_WORLD);
    if ((n || 0) < 300) setTimeout(() => boot((n || 0) + 1), 80);
  }
  boot(0);

  function init(X, W) {
    const { C, E, rnd, ri, pick, clampN, money, price, esc, fmt, row, piece, click, card, scene, acts, apply, news, screenOpen, spendCash } = X;
    const ID = "prod", NAME = "Music Producer", ICON = "special/producer.png";
    const LV = ["Bedroom producer", "Local producer", "Regional name", "Hitmaker", "Platinum producer", "Legendary producer"];
    const GEAR = [
      { t: "Old laptop", cost: 0, rent: 0, bonus: 0 },
      { t: "Interface + mic", cost: 800, rent: 0, bonus: 4 },
      { t: "Home studio", cost: 6000, rent: 300, bonus: 9 },
      { t: "Rented studio", cost: 25000, rent: 3000, bonus: 14 },
      { t: "Your own studio", cost: 90000, rent: 12000, bonus: 20 },
      { t: "Big-console studio", cost: 400000, rent: 40000, bonus: 28 },
    ];
    const BEATFEE = [20, 60, 250, 900, 2500, 5000]; // por tier de gear (precio de tienda)
    const O = () => C().prod;
    const lvl = () => LV[X.levelOf(C().fame).i];
    const tier = (o) => clampN(o.tier || 0, 0, GEAR.length - 1);

    // ---------------------------------------------------------------- arranque
    function open() {
      const c = C();
      if (!c.prod || !c.prod.on) return start();
      if (c.musicActive && c.musicActive !== ID && c[c.musicActive] && c[c.musicActive].on)
        return card(NAME, ICON, "Another music career is active", "You can only run one music career at a time. Leave the other one first (it keeps your fame).", [], () => (typeof openOccupation === "function" ? openOccupation() : 0));
      main();
    }
    function start() {
      X.askName({
        tag: NAME, title: "Producer Name", lead: "A laptop, a cracked DAW and a hundred tutorials. What name goes on the tag?", dice: ["Ten Fingers", "Wavy Lee", "Studio Mae", "Corvo", "Beatsmith Ro", "Nocturne", "Kilo Keys", "Dusty Hands"], btn: "Open the DAW",
        onGo: begin, onNo: () => typeof openOccupation === "function" && openOccupation(),
      });
    }
    function begin(name) {
      if (window.FL_CAREERS && !window.FL_CAREERS.canStart("Music producer")) return;
      const c = C();
      // si ya tenías el trabajo de lista "Music Producer", arrancas con algo de nivel
      let bonus = 0;
      try { bonus = (state.jobs || []).some((e) => /Music Producer/.test(e.t || "")) ? 12 : 0; } catch {}
      X.startCareer(ID, { name, skill: 10 + bonus + ri(0, 5), ear: 8 + ri(0, 6), tier: 0, beats: [], clients: [], points: [], pub: 0, label: null, tag: false, ms: {}, sold: 0 });
      news(`${name} starts making beats in a bedroom`);
      card(NAME, ICON, name, "Headphones on. Snare too loud. Welcome to the long road.", [], main);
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
        row("pStat", ICON, `${esc(o.name)} · ${lvl()}`, [piece(`Fame ${c.fame}`), piece(`Skill ${o.skill}`), piece(`Ear ${o.ear}`), piece(`${GEAR[tier(o)].t}`), piece(`Bank ${money(state.money)}`)].join(" · "), false, " ") +
        `<div class="sec">This year · ${a.left}/${a.max}</div>` +
        row("pBeat", E("1f3b9"), "Make Beats", d() ? dn : o.beats.length >= 40 ? "Beat folder is full. Sell some." : "Cook 2-6 beats. Your gear sets the quality.", d(o.beats.length >= 40)) +
        row("pSell", E("1f4b0"), "Sell Beats", d() ? dn : `${o.beats.filter((b) => !b.sold).length} beats in the folder`, d(!o.beats.some((b) => !b.sold))) +
        row("pSess", E("1f3a4"), "Work With an Artist", d() ? dn : o.clients.length ? `${o.clients.length} client${o.clients.length === 1 ? "" : "s"}. Fee + points on the song.` : "Meet someone at a session first.", d(!o.clients.length)) +
        row("pReal", E("1f31f"), "Real Artist Session", d() ? dn : "Book a session with a real star. Big fee and big credit.", d()) +
        row("pNet", E("1f91d"), "Network", d() ? dn : "Camps, dinners and DMs. This is how you meet clients.", d()) +
        row("pBiz", E("1f4bc"), "Business", d() ? dn : "Publishing, label, copyright and your tag.", d()) +
        `<div class="sec">Studio & Money</div>` +
        row("pGear", E("1f3a7"), "Studio & Gear", o.tier >= GEAR.length - 1 ? "You have the best room in town." : `Next: ${GEAR[tier(o) + 1].t} for ${money(price(GEAR[tier(o) + 1].cost))}`, o.tier >= GEAR.length - 1) +
        row("pClients", E("1f3a4"), "Clients & Points", `${o.clients.length} clients · ${o.points.length} songs with your points`, false) +
        row("pChart", E("1f4c8"), "Charts & News", `Rank #${W.chart(c, o).rank || "-"} in your city`, false) +
        row("pTeam", E("1f91d"), "Team", Object.entries(c.team).filter(([, v]) => v).map(([k]) => k).join(", ") || "Nobody yet", false) +
        `<div class="sec">Get Out</div>` +
        row("pQuit", E("1f6aa"), "Retire", "Close the book on this career", false);
      click("pBeat", makeBeats);
      click("pSell", sellList);
      click("pSess", sessionList);
      click("pNet", network);
      click("pReal", () => window.FL_CREATIVE_REAL && window.FL_CREATIVE_REAL.open(ID, main));
      click("pBiz", business);
      click("pGear", gear);
      click("pClients", clientsScreen);
      click("pChart", chartScreen);
      click("pTeam", () => (screenOpen("Team", main), (sList.innerHTML = X.teamRows(ID).join("")), X.teamBind(ID, main)));
      click("pQuit", retire);
      sList.scrollTop = 0;
    }

    // ---------------------------------------------------------------- hacer beats
    const BEATN = ["Midnight", "Static", "Concrete", "Velvet", "Gold", "Rain", "Neon", "Smoke", "Afterhours", "Sunday", "Basement", "Highway", "Glass", "Wire", "Honey"];
    const BEATM = ["Loop", "Drums", "Keys", "Bounce", "Wave", "Groove", "Pack", "Tape"];
    function makeBeats() {
      if (acts(ID).left <= 0) return main();
      jCard({
        tag: NAME, iconSrc: E("1f3b9"), title: "How Do You Cook?", lead: "Pick your sound. Each way has its own risk.", rows: [],
        choices: [
          ["Sample a record (risky)", () => cook("sample")],
          ["Synths and drum programming", () => cook("synth")],
          [`Live instruments (${money(price(200))})`, () => (spendCash(200) ? cook("live") : card(NAME, ICON, "Can't afford it", "Session players want lunch money.", [], main))],
          ["Back", main],
        ],
      });
    }
    function cook(kind) {
      const o = O(), c = C();
      acts(ID).use();
      scene(ID, "pro_beats", () => {
        const n = ri(2, 6);
        let made = 0;
        for (let i = 0; i < n && o.beats.length < 40; i++) {
          const q = clampN(Math.round(o.skill * 0.45 + o.ear * 0.25 + GEAR[tier(o)].bonus + (kind === "live" ? 8 : 0) + ri(0, 25) + (c.team.engineer ? 6 : 0)), 5, 98);
          o.beats.push({ id: Date.now() + i + ri(0, 9999), t: `${pick(BEATN)} ${pick(BEATM)}`, q, y: state.age, sold: false, sample: kind === "sample" });
          made++;
        }
        let extra = {};
        if (kind === "sample" && rnd() < 0.18) extra = { rep: -3, money: -400, news: `${o.name} gets a copyright claim` };
        card(NAME, ICON, `${made} new beat${made === 1 ? "" : "s"}`, kind === "sample" && extra.rep ? "One of the samples wasn't cleared. A takedown email proves it." : "Your folder grows. Some are filler, some might pay rent.", apply(ID, { skill: 1, ear: kind === "live" ? 1 : 0, ...extra }), main);
      });
    }

    // ---------------------------------------------------------------- vender
    function sellList() {
      const o = O();
      X.pickList("Sell a Beat", o.beats.filter((b) => !b.sold).map((b) => ({ id: b.id, icon: E("1f3b9"), t: b.t, s: `Quality ${b.q}${b.sample ? " · sampled" : ""}` })), (id) => sellHow(o.beats.find((b) => b.id === id)), main);
    }
    function sellHow(b) {
      if (!b) return main();
      const o = O(), c = C();
      const base = BEATFEE[tier(o)] * (0.4 + b.q / 60) * (1 + c.fame / 40);
      const done = (rev, extra, txt) => {
        b.sold = true;
        o.sold++;
        o.beats = o.beats.filter((x) => !x.sold || o.beats.indexOf(x) > o.beats.length - 15); // topes: se guardan solo las últimas ventas
        acts(ID).use();
        scene(ID, "pro_sell", () => card(NAME, ICON, txt, rev > 0 ? "Money moved. That's a good day." : "No sale this time.", apply(ID, { money: Math.round(rev), ...extra }), () => (checkMilestones(), main())));
      };
      jCard({
        tag: NAME, iconSrc: E("1f4b0"), title: `Sell "${b.t}"`, lead: `Quality ${b.q}. How do you move it?`, rows: [],
        choices: [
          [`Beat store: fixed price (~${money(price(Math.round(base * 0.3)))})`, () => done(base * 0.3 * (0.8 + rnd() * 0.4), { fol: 20 }, "Store sale")],
          ["Lease it to a few artists", () => done(base * 0.15 * ri(2, 6), { fol: 40 }, "Leases sold")],
          ["Pitch it as an exclusive", () => {
            const p = 0.3 + b.q / 200 + o.ear / 250 + c.rep.prod / 300;
            rnd() < clampN(p, 0.1, 0.9) ? done(base * (1.5 + rnd()), { fame: 1, rep: 2 }, "Exclusive sold") : done(0, { stress: 2 }, "Pitch missed");
          }],
          ["Back", main],
        ],
      });
    }

    // ---------------------------------------------------------------- clientes y sesiones
    function sessionList() {
      const o = O(), c = C();
      X.pickList("Work With an Artist", o.clients.map((id) => ({ id, icon: E("1f3a4"), t: W.npcs[id].name, s: `Fame ${W.fameAt(W.npcs[id], W.yNow())} · ${W.npcs[id].genre}` })), (id) => {
        const art = W.npcs[id];
        const af = W.fameAt(art, W.yNow());
        acts(ID).use();
        scene(ID, "pro_session", () => {
          const q = clampN(Math.round(o.skill * 0.35 + o.ear * 0.3 + GEAR[tier(o)].bonus + af * 0.2 + ri(0, 25)), 5, 99);
          const fee = Math.round((200 + af * af * 6) * (1 + GEAR[tier(o)].bonus / 40));
          const pct = af >= 40 ? 0.03 : 0.02 + rnd() * 0.03;
          o.points.push({ npc: id, title: `${pick(X.NAMES.song)}`, q, y: state.age, pct });
          if (o.points.length > 30) o.points.shift();
          const hit = q >= 78 && rnd() < 0.4;
          card(NAME, ICON, `Session with ${art.name}`, hit ? "The room went quiet when the playback ended. This one's a hit." : q >= 55 ? "It's good. People will like it." : "It's okay. Not your best work.", apply(ID, { money: fee, fame: hit ? 3 : 1, rep: hit ? 4 : 1, ear: 1, news: hit ? `${art.name} and ${o.name} cook up a hit` : undefined }), () => (checkMilestones(), main()));
        });
      }, main);
    }
    function network() {
      const o = O(), c = C();
      acts(ID).use();
      scene(ID, "pro_network", () => {
        const cand = W.randNpc(0, Math.min(90, c.fame + 25));
        const got = !o.clients.includes(cand.id) && o.clients.length < 12 && rnd() < 0.55 + c.rep.prod / 250;
        if (got) o.clients.push(cand.id);
        card(NAME, ICON, got ? `New client: ${cand.name}` : "Connections made", got ? `${cand.name} wants you in the room. Fame ${W.fameAt(cand, W.yNow())}.` : "Nothing concrete yet, but a few people know your name now.", apply(ID, { rep: 1, fol: 30 }), main);
      });
    }
    function clientsScreen() {
      const o = O();
      screenOpen("Clients & Points", main);
      sList.innerHTML =
        `<div class="sec">Clients</div>` +
        (o.clients.length ? o.clients.map((id, i) => row("cl" + i, E("1f3a4"), esc(W.npcs[id].name), `Fame ${W.fameAt(W.npcs[id], W.yNow())} · ${W.npcs[id].genre}`, false, " ")).join("") : row("cl0", E("1f3a4"), "No clients yet", "Network to meet artists", false, " ")) +
        `<div class="sec">Songs with your points</div>` +
        (o.points.length ? o.points.slice().reverse().map((p, i) => row("pt" + i, E("1f3b5"), esc(`${p.title} (${W.npcs[p.npc].name})`), `Q${p.q} · ${Math.round(p.pct * 1000) / 10}% · age ${p.y}`, false, " ")).join("") : row("pt0", E("1f3b5"), "None yet", "Work with an artist", false, " "));
    }

    // ---------------------------------------------------------------- gear
    function gear() {
      const o = O();
      const nx = GEAR[tier(o) + 1];
      jCard({
        tag: NAME, iconSrc: E("1f3a7"), title: nx.t, lead: `Upgrade for ${money(price(nx.cost))}. Better quality on everything you make. Rent: ${money(price(nx.rent))}/yr.`, rows: [],
        choices: [
          ["Upgrade", () => {
            if (!spendCash(nx.cost)) return card(NAME, ICON, "Can't afford it", "The room costs more than your wallet.", [], main);
            o.tier = tier(o) + 1;
            card(NAME, ICON, nx.t, "Same you, better sound.", apply(ID, { rep: 2, fame: o.tier >= 4 ? 2 : 0, news: `${o.name} moves into a ${nx.t.toLowerCase()}` }), main);
          }],
          ["Not now", main],
        ],
      });
    }

    // ---------------------------------------------------------------- negocio
    function business() {
      const o = O(), c = C();
      jCard({
        tag: NAME, iconSrc: E("1f4bc"), title: "Business", lead: "Where does the long money come from?", rows: [],
        choices: [
          ["Publishing and copyright", () => (acts(ID).use(), scene(ID, "pro_publishing", () => { o.pub = (o.pub || 0) + 1; card(NAME, ICON, "Catalog growing", "Another small stream of money, forever.", apply(ID, { rep: 1 }), main); }))],
          [o.tag ? "Your producer tag is already famous" : `Make a producer tag (${money(price(400))})`, () => {
            if (o.tag) return main();
            if (!spendCash(400)) return card(NAME, ICON, "Can't afford it", "Even a voice tag costs a session.", [], main);
            o.tag = true;
            card(NAME, ICON, "Your tag", "A voice that now opens every beat. People can recognise it in two seconds.", apply(ID, { rep: 3, fol: 150 }), main);
          }],
          [c.fame >= 35 && !o.label ? `Open your own label (${money(price(20000))})` : o.label ? "Your label" : "Own label (needs fame 35)", () => {
            if (o.label) return card(NAME, ICON, o.label.n, `Roster ${o.label.roster.length}. They pay you every year.`, [], main);
            if (c.fame < 35) return card(NAME, ICON, "Not yet", "Labels need a name people trust.", [], main);
            if (!spendCash(20000)) return card(NAME, ICON, "Can't afford it", "Starting a label takes real cash.", [], main);
            acts(ID).use();
            scene(ID, "pro_label", () => {
              const cand = W.randNpc(10, 50);
              o.label = { n: o.name + " Music", roster: [cand.id] };
              card(NAME, ICON, o.label.n, `You open the doors and sign ${cand.name} on day one.`, apply(ID, { rep: 3, news: `${o.name} launches a label` }), main);
            });
          }],
          ["Back", main],
        ],
      });
    }
    function chartScreen() {
      const c = C(), o = O();
      const ch = W.chart(c, o);
      screenOpen("Charts & News", main);
      sList.innerHTML =
        `<div class="sec">Top 10 in your city</div>` +
        ch.top.map((e, i) => row("cc" + i, e.you ? ICON : E("1f3a4"), `${i + 1}. ${esc(e.n)}`, `Fame ${e.f}`, false, " ")).join("") +
        `<div class="sec">On the scene</div>` +
        (c.log.length ? c.log.map((n, i) => row("cn" + i, E("1f4f0"), esc(n.t), `Age ${n.a}`, false, " ")).join("") : row("cn0", E("1f4f0"), "Quiet scene", "Nothing yet", false, " "));
    }

    // ---------------------------------------------------------------- hitos y año
    function checkMilestones() {
      const o = O(), c = C();
      const M = [
        ["sold1", o.sold >= 1, "First beat sold", "Somebody paid for your sound.", { rep: 2 }],
        ["art1", o.points.length >= 1, "First artist", "Your drums are on someone's song.", { rep: 3, fame: 1 }],
        ["hit", o.points.some((p) => p.q >= 80), "First hit", "The streets are bumping something you made.", { fame: 4, rep: 4 }],
        ["plat", o.points.filter((p) => p.q >= 80).length >= 3, "Platinum work", "Three hits. The plaque wall begins.", { fame: 6, money: 15000 }],
        ["studio", o.tier >= 4, "Own studio", "Your name on the door.", { rep: 4 }],
      ];
      for (const [k, ok, t, l, f] of M) {
        if (!ok || o.ms[k]) continue;
        o.ms[k] = state.age;
        news(`${o.name}: ${t}`);
        const rows = apply(ID, f);
        typeof queuePopup === "function" ? queuePopup(() => card(NAME, ICON, `Milestone: ${t}`, l, rows)) : card(NAME, ICON, `Milestone: ${t}`, l, rows);
      }
    }
    function yearly(o, c) {
      // alquiler del estudio
      const rent = price(GEAR[tier(o)].rent);
      if (rent) { if (c.cash >= rent) c.cash -= rent; else { const rest = rent - c.cash; c.cash = 0; state.money = (state.money - rest); } }
      // regalías por puntos
      let inc = 0;
      for (const p of o.points) {
        const af = W.fameAt(W.npcs[p.npc], W.yNow());
        const age = state.age - p.y;
        inc += p.pct * Math.pow(af, 2) * 18 * Math.pow(0.75, Math.max(0, age)) * (p.q / 60);
      }
      inc += (o.pub || 0) * 600 * (1 + c.fame / 50);
      if (o.label) for (const id of o.label.roster) inc += Math.pow(W.fameAt(W.npcs[id], W.yNow()), 2) * 7;
      // los beats que quedan se venden solos poquito
      inc += o.beats.filter((b) => !b.sold).length * 4 * (1 + tier(o));
      state.money += Math.round(price(inc));
      if (inc > 500) c.idle = 0;
      c.fame = clampN(c.fame + (inc > 3000 ? 1 : 0), 0, 100);
      o.skill = clampN(o.skill + 1, 0, 100);
      // los clientes suben y bajan por su cuenta
      o.clients = o.clients.filter((id) => W.fameAt(W.npcs[id], W.yNow()) > 3 || rnd() < 0.5);
      checkMilestones();
    }
    function ending(o, c) {
      if (c.fame >= 85) return ["Legend", "Your catalog is in everyone's playlists. Your tag is in everyone's ears."];
      if (o.label && o.tier >= 4 && c.fame >= 50) return ["Mogul", "A label, a building and a roster. The empire part of the dream."];
      if (c.fame < 35 && (state.money >= 100000 || o.pub >= 6)) return ["Backstage king", "Few know your face. Everybody in the business knows your invoice."];
      if (c.debt > 0 && state.money <= 0) return ["Burnout", "The sessions ate everything. Time to sleep for a year."];
      return ["Retired with a catalog", "The points keep trickling in."];
    }
    function retire() {
      const c = C(), o = O();
      jCard({
        tag: NAME, iconSrc: E("1f6aa"), title: "Retire?", lead: "Your points and publishing keep paying a little. You can come back later.", rows: [],
        choices: [
          ["Retire", () => { const [t, l] = ending(o, c); o.on = false; c.musicActive = null; news(`${o.name} retires: ${t}`); card(NAME, ICON, t, l, [], () => typeof openOccupation === "function" && openOccupation()); }],
          ["Keep going", main],
        ],
      });
    }

    X.reg(ID, {
      name: NAME, icon: ICON, min: 12, acts: 4, open, yearly,
      pitch: "Make beats, sell them, work with artists and own the sound. Points pay for life.",
      status: (o) => `${o.name} · ${LV[X.levelOf(C().fame).i]} · ${GEAR[clampN(o.tier || 0, 0, 5)].t}`,
      events: (o, c) => [["pro_sample", o.beats.some((b) => b.sample) ? 1 : 0], ["pro_ghost", c.fame >= 12 ? 0.8 : 0], ["pro_award", c.fame >= 20 ? 1 : 0], ["pro_burnout", 0.7], ["pro_label", c.fame >= 15 ? 0.8 : 0], ["pro_tour", c.fame >= 10 ? 0.8 : 0], ["pro_publishing", o.pub ? 1 : 0.3]],
    });
    window.FL_PRODUCER = { open, state: O };
    console.log("[music-producer] loaded");
  }
})();
