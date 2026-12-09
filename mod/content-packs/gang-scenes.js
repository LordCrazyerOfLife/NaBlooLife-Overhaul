/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [mod] Gang Scenes (gang-scenes.js): eventos de 3 opciones con caminos distintos para todas las órdenes de tu gang
 * (etiquetar, reclutar, pelear, cuotas, spin, lives, diss, rap, cuidar negocios, policía, alianzas, tomar cuadras,
 * juicio y trato de testigo). Datos + un motor chico: run(kind, after). Textos en inglés (i18n lo hace freebuff).
 * Cada opción: [label, p (0..1 o fn), win{t,fx}, lose{t,fx}, extra{cost, min}].
 * fx: rep, heat, He, H, money (tuyo), size, cash (caja), cr (rep en la ciudad), ch (calor en la ciudad), g (rencor con {foe}), fans, skill. */
(() => {
  "use strict";
  if (window.FL_GANG_SCENES) return;

  function boot(n) {
    if (window.FL_GANG_OWN && window.FL_GANG_SETS && window.FL_GANG_API && typeof jCard === "function") return init(window.FL_GANG_OWN, window.FL_GANG_SETS, window.FL_GANG_API);
    if ((n || 0) < 200) setTimeout(() => boot((n || 0) + 1), 80);
  }
  boot(0);

  function init(O, S, X) {
    const { G, E, card, fx, clampN } = X;
    const money = X.money;
    const clamp = (v) => clampN(v, 0, 1);
    const rr = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const pick = (a) => a[rr(0, a.length - 1)];
    const A = (o) => (state.age < 13 ? "kid" : "teen");

    // ---------------------------------------------------------------- datos de escenas
    // atajo: W(texto, fx) / L(texto, fx)
    const W = (t, f) => ({ t, fx: f || {} });
    const SC = {
      tag: [
        { t: "A Fresh Wall", l: "There's a long clean wall on the main street of {city}. Everybody walks past it.", o: [
          ["Paint it big in daylight", 0.55, W("The whole block saw your name go up. Nobody touched it.", { rep: 3, cr: 3, ch: 3 }), W("A patrol rolled up halfway through. You ran, but they got a look at you.", { heat: 8, ch: 6, H: -3 })],
          ["Hit it quietly at night", 0.85, W("Quick, clean and nobody saw. The morning crowd did.", { rep: 2, cr: 2, ch: 1 }), W("The paint ran and the letters came out ugly. People laughed.", { rep: -1 })],
          ["Go over a rival's tag", 0.5, W("Your name now sits on top of {foe}. They'll see it by noon.", { rep: 4, cr: 3, g: 2 }), W("{foe} caught you in the act and made it personal.", { He: -8, g: 3 })],
        ] },
        { t: "The Rival Tag", l: "{foe} put their name up on your block overnight.", o: [
          ["Cover it with yours", 0.7, W("Gone by sunrise. The message is clear.", { rep: 3, cr: 2, g: 1 }), W("They were watching. It got ugly.", { He: -10, g: 2 })],
          ["Leave it for now", 0.9, W("You kept your head down. The block noticed you didn't answer.", { rep: -2, ch: -2 }), W("They took it as fear and came back with more.", { rep: -4, g: 1 })],
          ["Send the little ones to clean it", 0.75, W("The youngins got it done and felt important.", { rep: 1, size: 1 }), W("The youngins got spotted by cops.", { heat: 5, size: -1 })],
        ] },
        { t: "The Artist", l: "A kid from art class offers to design your logo.", o: [
          ["Pay him a little", 0.9, W("The logo looks professional. Everyone wants one on their jacket.", { rep: 4, money: -80, cr: 2 }), W("He took the money and drew something awful.", { money: -80 }), { cost: 80 }],
          ["Put him to work for free", 0.55, W("He's loyal now, and good.", { rep: 3, size: 1 }), W("He told his mom. Your mom heard about it.", { H: -6 })],
          ["Turn him down", 1, W("You kept it simple. The old tag stays.", {}), W("", {})],
        ] },
      ],
      recruit: [
        { t: "The Kid From the Next Block", l: "A kid you've seen around keeps hanging at your corner.", o: [
          ["Offer him protection", 0.75, W("He signed on and brought a friend.", { size: 2, rep: 1 }), W("His older brother showed up angry.", { He: -8, rep: -1 })],
          ["Make him prove himself", 0.6, W("He passed. Everyone respects him.", { size: 1, rep: 2 }), W("He chickened out and told people.", { rep: -2 })],
          ["Buy him lunch", 0.9, W("A free lunch and now he's yours.", { size: 1, money: -60 }), W("He ate and left.", { money: -60 }), { cost: 60 }],
        ] },
        { t: "The Group at the Corner", l: "Four teenagers hang by the store with nowhere to be.", o: [
          ["Give them a speech", 0.55, W("They liked what they heard. Three signed on.", { size: 3, rep: 2 }), W("They laughed and went home.", { rep: -1 })],
          ["Share what you've got", 0.85, W("Money talks. Two of them are with you.", { size: 2, money: -200 }), W("They took it and vanished.", { money: -200 }), { cost: 200, min: 13 }],
          ["Challenge their leader", 0.5, W("You beat him. The rest followed.", { size: 4, rep: 4 }), W("His boys beat you instead.", { He: -15, rep: -3 })],
        ] },
        { t: "The Cousin", l: "An older cousin just moved back to {city} and wants in.", o: [
          ["Welcome him as a big homie", 0.8, W("He knows the streets. People respect him.", { size: 2, rep: 3, cr: 2 }), W("He turned out to be a snitch.", { heat: 12, size: -1 })],
          ["Test his loyalty", 0.65, W("He passed every test.", { size: 2, rep: 2 }), W("He walked out insulted.", { rep: -1 })],
          ["Keep him at arm's length", 0.9, W("He helps but doesn't get close.", { size: 1 }), W("He drifted to another crew.", { g: 1 })],
        ] },
        { t: "Just Out", l: "A guy just got out of juvie and says he knows how things work.", o: [
          ["Take him in", 0.7, W("He knows everyone. Doors open.", { size: 2, cr: 3, ch: 3 }), W("He brought heat with him.", { heat: 10, ch: 8 })],
          ["Ask around first", 0.9, W("The word is good. You bring him in carefully.", { size: 1, rep: 1 }), W("Nobody vouched for him. You passed.", {})],
          ["Hire him for a job", 0.6, W("The job went right. He's yours.", { size: 1, cash: 600 }), W("The job went wrong.", { heat: 8, size: -1 })],
        ] },
      ],
      fight: [
        { t: "On the Corner", l: "{foe} showed up on your corner looking for trouble.", o: [
          ["Stand your ground", (C) => 0.4 + C.o.size / 90, W("They backed off. The block saw it.", { rep: 5, cr: 3, g: 1 }), W("Too many of them. You took a beating.", { He: -rr(12, 22), rep: -3, g: 2 })],
          ["Call the homies", (C) => (C.o.size >= 3 ? 0.75 : 0.35), W("Your people showed up fast.", { rep: 4, size: 1, g: 1 }), W("Nobody picked up.", { He: -10, rep: -4 })],
          ["Walk away", 0.95, W("You kept your head. The block thinks you're careful.", { rep: -1 }), W("They followed you home.", { He: -8, g: 1 })],
        ] },
        { t: "Cornered", l: "You were walking alone when two of {foe} spotted you.", o: [
          ["Run", 0.6, W("You lost them in the alleys.", {}), W("They caught up.", { He: -rr(10, 20) })],
          ["Fight one, run from the other", 0.45, W("You dropped one and got away.", { rep: 3, g: 1 }), W("You got caught between them.", { He: -rr(15, 25), rep: -2 })],
          ["Talk your way out", 0.5, W("You knew somebody they knew.", { rep: 1 }), W("Talking made them angrier.", { He: -12 })],
        ] },
        { t: "Beef at the Party", l: "{foe} is at the same party and the energy is bad.", o: [
          ["Throw the first punch", 0.5, W("You hit first and hit hard.", { rep: 5, ch: 4, g: 2 }), W("They were ready and so were their friends.", { He: -18, g: 2 })],
          ["Leave with your people", 0.9, W("Smart. Nobody got hurt.", { rep: 1 }), W("The word at school is you ran.", { rep: -3 })],
          ["Challenge them outside", 0.55, W("A fair fight. You won.", { rep: 4, g: 1 }), W("A fair fight. You lost.", { He: -14, rep: -2, g: 1 })],
        ] },
      ],
      dues: [
        { t: "Dues Day", l: "It's the end of the month. Some of your people are short.", o: [
          ["Squeeze everyone", 0.6, W("Everybody paid something.", { cash: "dues", rep: -1 }), W("Two members quit over it.", { size: -2, cash: "dues_half" })],
          ["Be flexible", 0.9, W("They paid what they could and respect you more.", { cash: "dues_half", rep: 2 }), W("Word got out you're soft.", { cash: "dues_half", rep: -2 })],
          ["Skip it this month", 1, W("Good will goes a long way.", { rep: 2, size: 1 }), W("", { rep: 1 })],
        ] },
        { t: "The Shop Owner", l: "A shop owner on {city} streets says he doesn't pay anyone.", min: 13, o: [
          ["Lean on him", 0.55, W("He paid, shaking.", { cash: 700, heat: 6, ch: 5 }), W("He called the police.", { heat: 14, ch: 10 })],
          ["Offer him protection from {foe}", 0.7, W("He pays now, and he's grateful.", { cash: 500, cr: 3 }), W("He told you he'd rather take his chances.", {})],
          ["Leave him alone", 1, W("You didn't need the trouble.", {}), W("", {})],
        ] },
      ],
      spin: [
        { t: "Spin on {foe}", l: "{foe} has been talking trash. Their block is two streets away.", min: 14, o: [
          ["Roll deep, show up loud", (C) => 0.45 + C.o.size / 120, W("They scattered. Everyone on their block saw you come through.", { rep: 8, ch: 10, g: 2, heat: 10 }), W("They were ready. You barely made it out.", { He: -rr(15, 30), size: -1, g: 3, heat: 12 })],
          ["Go quick with two homies", 0.5, W("In and out. No one saw faces.", { rep: 5, ch: 6, g: 1, heat: 6 }), W("A neighbor called it in.", { heat: 18, g: 1 })],
          ["Send the youngins", 0.6, W("The youngins proved themselves.", { rep: 4, size: 1, g: 1 }), W("The youngins got picked up by police.", { heat: 14, size: -2 })],
        ] },
        { t: "Slide on the Block", l: "You hear {foe} is out on their corner tonight.", min: 14, o: [
          ["Wait for them to leave", 0.65, W("You followed them, then stood tall.", { rep: 6, g: 2, ch: 6 }), W("They never showed.", { heat: 2 })],
          ["Go now", 0.5, W("You caught them off guard.", { rep: 7, g: 3, ch: 8, heat: 8 }), W("They were four deep.", { He: -rr(15, 28), g: 3 })],
          ["Let it go", 1, W("You kept the peace.", { rep: -1 }), W("", {})],
        ] },
      ],
      live: [
        { t: "Going Live", l: "You open the app. Chat is already moving.", min: 13, o: [
          ["TikTok: roast {foe}", 0.6, W("The clip blew up. 40k views before midnight.", { rep: 5, fans: 120, g: 2, heat: 4 }), W("TikTok banned the stream and {foe} clipped it.", { rep: -2, g: 2, fans: -10 })],
          ["Instagram: show the block", 0.75, W("Your block looked good. The followers kept coming.", { rep: 3, fans: 80, cr: 3 }), W("A cop watched the live. They know the location.", { heat: 10, ch: 8 })],
          ["Live with a guest rapper", 0.55, W("The guest brought a crowd. Gifts rolled in.", { rep: 4, fans: 150, money: 300 }), W("The guest got into it with a viewer. It went sideways.", { rep: -2, H: -3 })],
        ] },
      ],
      diss: [
        { t: "Time to Diss", l: "{foe} has been running their mouth online.", min: 13, o: [
          ["Freestyle video", 0.6, W("The bars hit. The comments are all about you.", { rep: 5, fans: 70, g: 2 }), W("The freestyle fell flat and the comments ate you alive.", { rep: -3, fans: -20 })],
          ["Post receipts and screenshots", 0.7, W("The receipts were clean. They went quiet.", { rep: 4, g: 2, fans: 30 }), W("Fake ones got exposed and you looked foolish.", { rep: -4 })],
          ["Full diss track", (C) => 0.4 + (C.o.rap ? C.o.rap.skill / 100 : 0), W("The track is everywhere. It's the song of the summer.", { rep: 8, fans: 300, g: 3, heat: 6 }), W("They answered with a better song.", { rep: -5, g: 3 })],
        ] },
      ],
      rap: [
        { t: "In the Booth", l: "You've got bars and a free evening.", min: 13, o: [
          ["Record at a friend's bedroom", 0.75, W("Rough, but it has soul.", { fans: 60, skill: 4, rep: 1 }), W("The mic distorted all night.", { skill: 1 })],
          ["Book a real studio ($500)", 0.8, W("A clean mix and a clean sound.", { fans: 160, skill: 8, rep: 3, money: -500 }), W("The engineer cut corners. Money's gone.", { money: -500, skill: 2 }), { cost: 500 }],
          ["Write all night, no booth", 1, W("You wrote four songs.", { skill: 6 }), W("", { skill: 4 })],
        ] },
        { t: "The Open Mic", l: "There's an open mic at a club in {city}.", min: 13, o: [
          ["Perform your best track", (C) => 0.4 + (C.o.rap ? C.o.rap.skill / 100 : 0.1), W("The room moved. A promoter took your number.", { fans: 200, rep: 4, skill: 3, money: 200 }), W("Mic cut out, crowd lost interest.", { fans: 10, rep: -2 })],
          ["Freestyle on the spot", 0.5, W("The crowd loved it.", { fans: 120, rep: 3, skill: 4 }), W("You choked.", { rep: -3 })],
          ["Bring the whole set as a crew", 0.7, W("The set made it a night. Everyone's talking.", { fans: 140, rep: 5, size: 1 }), W("A rival crew was in the crowd.", { He: -12, g: 2 })],
        ] },
        { t: "The Label Offer", l: "A small label wants to hear your tape.", min: 16, o: [
          ["Sign right away", 0.5, W("Money and a push, but you're owned.", { money: 3000, fans: 500, rep: 6 }), W("The contract was a trap. They own everything.", { money: -1000, rep: -2 })],
          ["Negotiate", 0.6, W("You got a fair deal.", { money: 2000, fans: 350, rep: 4 }), W("They walked.", { rep: -1 })],
          ["Stay independent", 1, W("You keep it all yours.", { skill: 3 }), W("", { skill: 2 })],
        ] },
      ],
      biz: [
        { t: "The Inspector", l: "An inspector keeps visiting your {biz}.", o: [
          ["Slip him an envelope", 0.7, W("He lost interest.", { money: -400, ch: -4 }), W("He took the envelope and wrote it up anyway.", { money: -400, heat: 12, ch: 10 }), { cost: 400 }],
          ["Make it look legit", 0.55, W("The paperwork held up.", { ch: -2 }), W("He found a problem.", { heat: 8, cash: -500 })],
          ["Shut it for a week", 0.95, W("A quiet week. Heat cooled off.", { ch: -6, cash: -300 }), W("Customers went to someone else.", { cash: -900 })],
        ] },
        { t: "Skimming", l: "Someone running your {biz} is skimming.", o: [
          ["Beat it out of him", 0.6, W("The money came back, and so did fear.", { cash: 900, rep: 2, size: -1 }), W("He ran and took more.", { cash: -900, size: -1 })],
          ["Make him work it off", 0.75, W("He pays you back in double.", { cash: 1300 }), W("He quit.", { size: -1 })],
          ["Look the other way", 1, W("You ignored it. It cost a little.", { cash: -300 }), W("", { cash: -500 })],
        ] },
        { t: "A Rival Wants In", l: "{foe} is offering to \"partner\" on your {biz}.", o: [
          ["Refuse and fortify", 0.6, W("They backed off. Your business is safer.", { rep: 3, g: 2, ch: 2 }), W("They torched the place.", { cash: -2000, g: 3, heat: 8 })],
          ["Offer a small cut", 0.7, W("They took the cut and left.", { cash: -600 }), W("They want more every month.", { cash: -1200 })],
          ["Hit them first", 0.45, W("You hit them before they could.", { rep: 6, g: 3, heat: 12 }), W("They had you figured out.", { He: -20, cash: -1500, g: 3 })],
        ] },
        { t: "Supplier Trouble", l: "The supplier for your {biz} wants more money.", o: [
          ["Pay up", 0.95, W("Fine. It cost you.", { cash: -700 }), W("", { cash: -700 })],
          ["Find a new supplier", 0.55, W("A cheaper one, and just as good.", { cash: 600, ch: 2 }), W("The new one shorted you.", { cash: -1100 })],
          ["Lean on the old one", 0.5, W("He lowered the price. And bowed.", { cash: 800, rep: 2, heat: 4 }), W("He went to the police.", { heat: 14 })],
        ] },
      ],
      cops: [
        { t: "A Friendly Officer", l: "A patrol officer in {city} hints he can be reasoned with.", min: 16, o: [
          ["Pay him", 0.8, W("The file got a little thinner.", { money: -1500, ch: -22, heat: -15 }), W("He took it and cased the block anyway.", { money: -1500, ch: -5 }), { cost: 1500 }],
          ["Give him a tip on a rival", 0.6, W("He took the tip and the rival took the heat.", { ch: -15, heat: -10, g: 2 }), W("He used your name in the report.", { heat: 8, ch: 6 })],
          ["Stay away", 1, W("Quiet is safe.", { ch: -5 }), W("", {})],
        ] },
      ],
      ally: [
        { t: "A Sit-Down with {foe}", l: "{foe} agreed to meet. Both sets are watching.", min: 13, o: [
          ["Shake hands and make peace", 0.6, W("A real alliance. Both sets shared the block.", { rep: 4, ally: 1, g: -3 }), W("They saw you as weak.", { rep: -3, g: 1 })],
          ["Bring tribute", 0.8, W("They respect the gesture.", { money: -800, ally: 1, rep: 2 }), W("They took the gift and the meeting ended.", { money: -800 }), { cost: 800 }],
          ["Make demands", 0.4, W("They gave in. They'll remember it.", { rep: 6, ally: 1, g: 1 }), W("The meeting turned violent.", { He: -18, g: 4 })],
        ] },
      ],
      block: [
        { t: "Taking a Block", l: "The block belongs to {foe}. You have to decide how to take it.", o: [
          ["Full assault", (C) => clamp(0.3 + C.o.size / 60), W("Your people overwhelmed them.", { rep: 6, cr: 6, g: 3, heat: 12, take: 1 }), W("They held the line. You lost people.", { size: -rr(1, 3), He: -15, g: 3, heat: 8 })],
          ["Buy them out ($3,000)", 0.85, W("A quiet deal. The block is yours.", { money: -3000, cr: 3, take: 1 }), W("They took the money and kept the block.", { money: -3000 }), { cost: 3000 }],
          ["Ambush their lookout", 0.5, W("Their lookout fell and the block folded.", { rep: 5, cr: 5, g: 2, heat: 8, take: 1 }), W("The ambush was spotted.", { size: -1, He: -10, g: 3, heat: 6 })],
        ] },
      ],
      street: [
        { t: "Word on the Street", l: "A kid runs up and says {foe} is asking about you.", o: [
          ["Go find them", 0.5, W("You cleared the air.", { rep: 3, g: -1 }), W("It turned into a fight.", { He: -12, g: 2 })],
          ["Stay low", 0.9, W("It blew over.", {}), W("They stayed on your mind all week.", { H: -3 })],
          ["Send a message back", 0.65, W("They got the message and kept their distance.", { rep: 3 }), W("They didn't like the message.", { g: 2, ch: 3 })],
        ] },
        { t: "Mom Found Out", l: "Somebody told your family about the gang.", min: 10, o: [
          ["Lie to her", 0.6, W("She believed you. For now.", { H: -1 }), W("She searched your room.", { H: -6, rep: -1 })],
          ["Tell her everything", 0.5, W("She cried but she's on your side.", { H: 3 }), W("She's furious. You can't leave the house.", { H: -8, rep: -3 })],
          ["Move out for a while", 0.7, W("You stay with your homies. Closer than ever.", { size: 1, H: -2 }), W("Nobody had room for you.", { H: -6 })],
        ] },
      ],
    };
    // trato de testigo / juicio (los dispara el año)
    const DEAL = {
      t: "The Prosecutor's Offer", l: "In a small room, a prosecutor slides a folder across the table. Testify against the top of your world and you walk, with a new life.",
    };

    // ---------------------------------------------------------------- motor
    const sel = (C, kind) => {
      const list = SC[kind].filter((s) => (!s.min || state.age >= s.min) && (!s.if || s.if(C)));
      return list.length ? pick(list) : null;
    };
    const fill = (C, t) => String(t).replace(/\{foe\}/g, C.foe).replace(/\{city\}/g, C.o.c).replace(/\{set\}/g, C.o.n).replace(/\{biz\}/g, C.biz || "business");
    const num = (C, v) => {
      const dues = Math.round(C.o.size * (60 + Math.random() * 90));
      return v === "dues" ? dues : v === "dues_half" ? Math.round(dues / 2) : v;
    };

    function apply(C, f) {
      const o = C.o, g = C.g, rows = [];
      const sg = (n) => (n > 0 ? "+" : "") + n;
      if (f.size) { const b = o.size; o.size = Math.max(0, o.size + f.size); rows.push([T("Members"), sg(o.size - b)]); }
      if (f.cash != null) { const v = num(C, f.cash); o.cash += v; rows.push([T("Box"), (v >= 0 ? "+" : "-") + money(Math.abs(v))]); }
      if (f.cr) O.addCityRep(o.c, f.cr);
      if (f.ch) O.addHeat(o.c, f.ch);
      if (f.g && C.foeName) O.grudge(C.foeName, f.g);
      if (f.fans) { o.rap = o.rap || { skill: 0, fans: 0 }; o.rap.fans = Math.max(0, o.rap.fans + f.fans); rows.push([T("Followers"), sg(f.fans)]); }
      if (f.skill) { o.rap = o.rap || { skill: 0, fans: 0 }; o.rap.skill = clampN(o.rap.skill + f.skill, 0, 100); rows.push([T("Rap skill"), sg(f.skill)]); }
      if (f.ally && C.foeName) { (o.allies ||= []).includes(C.foeName) || o.allies.push(C.foeName); rows.push([T("Ally"), C.foeName]); }
      if (f.take && C.turf) { window.FL_GANG_TURF.setOwner(C.turf.c, C.turf.z, o.n); rows.push([T("Block"), T("Taken")]); }
      rows.push(...fx(g, { rep: f.rep, heat: f.heat, He: f.He, H: f.H, money: f.money }));
      return rows;
    }
    const T = (s) => s;

    // run(kind, after, extra): muestra una escena de 3 opciones. extra: {biz, turf:{c,z}, foeName}
    function run(kind, after, extra) {
      const g = G(), o = g.own;
      const list = SC[kind];
      if (!list) return after && after();
      const foes = (S.setsOf ? S.setsOf(o.c) : []).filter((s) => s[0] !== o.n);
      const foeName = (extra && extra.foeName) || (foes.length ? pick(foes)[0] : null);
      const C = { o, g, foeName, foe: foeName || "a rival crew", biz: extra && extra.biz, turf: extra && extra.turf };
      const sc = sel(C, kind);
      if (!sc) return after && after();
      const done = () => after && after();
      const choices = sc.o.map(([label, p, win, lose, ex]) => [
        fill(C, label),
        () => {
          if (ex && ex.cost && o.cash + state.money < ex.cost) return card(fill(C, sc.t), T("You can't afford that."), [], () => run(kind, after, extra));
          O.use && C.countAct !== false && !(extra && extra.free) && O.use();
          const pr = typeof p === "function" ? p(C) : p;
          const ok = Math.random() < clampN(pr, 0.05, 0.95);
          const r = ok ? win : lose;
          const f = { ...r.fx };
          if (f.money && ex && ex.cost) {
            const fromBox = Math.min(o.cash, Math.abs(f.money));
            o.cash -= fromBox;
            f.money = f.money + fromBox; // lo que pagó la caja ya no sale del bolsillo
          }
          const rows = apply(C, f);
          card(fill(C, sc.t), fill(C, r.t || (ok ? T("It worked.") : T("It didn't work."))), rows, done);
        },
      ]);
      jCard({ tag: "Gang", iconSrc: X.ICON, title: fill(C, sc.t), lead: fill(C, sc.l), rows: [], choices });
    }

    // testigo protegido: solo por un trato del fiscal (prisión o juicio)
    function deal(source, after) {
      const g = G(), o = g.own;
      const lead = source === "trial" ? T("Your trial is coming and the evidence is strong. Your lawyer says the state wants someone higher up.") : DEAL.l;
      const out = (t, rows, f) => card(DEAL.t, t, rows, f || after);
      jCard({
        tag: "Gang", iconSrc: E("1f575-fe0f"), title: DEAL.t, lead, rows: [],
        choices: [
          [T("Take the deal and testify"), () => O.witness(after)],
          [T("Refuse. Keep the code"), () => {
            const rows = fx(g, { rep: 8, He: -rr(0, 10), H: -4 });
            if (o) O.grudge(null, 0);
            out(T("You said nothing. People inside and outside heard about it."), rows);
          }],
          [T("Stall with your lawyer"), () => {
            if (Math.random() < (o && o.lawyer ? 0.65 : 0.35)) return out(T("The lawyer found a hole in the case. The offer went away, and so did the charge."), fx(g, { heat: -30 }));
            const seized = Math.round(((o && o.cash) || 0) * 0.5);
            if (o) o.cash -= seized;
            out(T("The stalling failed and your lawyer's fees ate the box."), [...fx(g, { heat: 10, H: -4 }), [T("Cash lost"), "-" + money(seized)]]);
          }],
        ],
      });
    }

    window.FL_GANG_SCENES = { run, deal, SC };
  }
})();
