/* [mod] Living World: NPC-initiated contact (lw-contact.js).
 * After every birthday some of the people around you reach out on their own: calls, texts, visits, invitations, dates, favors,
 * arguments, apologies, reunions, weddings, trips, family favors from famous relatives. Who and what depends on how they feel about you
 * (rel), their personality (p.lw.pers), their age and group, and the memories you made together (p.lw.mem).
 * API: FL_LW.contact = { run(), TEMPLATES, tripCard(r) } */
(() => {
  "use strict";
  const LW = window.FL_LW;
  if (!LW || LW.contact) return;
  const { rand, chance, pick, cap, people, life, journal, remember, recall, rel, stat, pay, gain, card, on } = LW;
  const usd = (n) => LW.usd(n);
  const say = (t) => LW.say(t);
  const seen = (p) => (p.seenAt = state.age);
  const countries = () => (window.COUNTRIES ? Object.keys(window.COUNTRIES) : []);
  const cname = (c) => (window.COUNTRIES && COUNTRIES[c] ? COUNTRIES[c][0] : c);
  const FAMILY = ["parent", "sibling", "grand", "relative"];
  const WARM = (L) => ["kind", "funny", "chill", "romantic"].includes(L.pers);
  const HOT = (L) => ["dramatic", "stubborn", "grumpy", "gossipy"].includes(L.pers);
  const cash = () => Number(state.money) || 0;

  // a choice: label, then an effect function that returns the result text
  const go = (r, text, d) => () => {
    d && d.rel && rel(r.p, d.rel);
    d && d.st && stat(d.st);
    d && d.pay && pay(d.pay);
    d && d.gain && gain(d.gain);
    if (d && d.mem) remember(r.p, d.mem[0], d.mem[1], d.mem[2] || 1);
    if (d && d.rel > 0) seen(r.p);
    d && d.log && say(d.log);
    d && d.j && journal(d.j, d.kind || "family");
    if (text) typeof notice === "function" ? notice(d && d.title ? d.title : "How it went", text, null, true) : null;
  };
  const ref = (r) => LW.ref(r);

  // ------------------------------------------------------------------ trips
  const TRIP_STORIES = [
    { t: "You wandered the old streets, ate way too much and laughed the whole time.", rel: 7, hap: 8, mood: "good" },
    { t: "The flight was delayed twelve hours and you ended up playing cards on the airport floor. Oddly, it was the best part.", rel: 6, hap: 5, mood: "funny" },
    { t: "You got lost, argued about the map, then found a tiny restaurant with the best food of your life.", rel: 5, hap: 6, mood: "funny" },
    { t: "A rainy week, a cheap hotel and bad TV. You talked more than you have in years.", rel: 8, hap: 4, mood: "deep" },
    { t: "You met locals who invited you to a wedding party. Nobody wanted to go home.", rel: 7, hap: 9, mood: "good" },
    { t: "Someone lost their wallet on day two and tempers flared, but you sorted it out together.", rel: 1, hap: -1, mood: "bad" },
    { t: "A sunburn, a stolen hat and a hilarious boat ride. You will be telling this story for years.", rel: 6, hap: 6, mood: "funny" },
  ];
  function tripCard(r, opts = {}) {
    // North Korea is not a holiday destination, and nobody plans a trip to the country they already live in
    const cs = countries().filter((c) => c !== state.country && c !== "kp");
    if (!cs.length) return;
    const L = life(r.p);
    const last = L.trip && L.trip.to;
    const avail = cs.filter((c) => c !== last);
    const dest = opts.dest || pick(avail.length ? avail : cs);
    if (last && dest === last && !opts.dest) return;
    const cost = opts.cost || rand(900, 3200);
    const lead = opts.lead || `${cap(ref(r))} is planning a trip to ${cname(dest)} and wants you to come along.`;
    card(r.p, {
      tag: "Trip",
      icon: "emoji/2708-fe0f.png",
      title: `Trip to ${cname(dest)}`,
      lead,
      rows: [["Your share", usd(cost)], ["Bank balance", usd(cash())]],
      choices: [
        [
          `Go (${usd(cost)})`,
          () => {
            if (!pay(cost)) return notice("Not enough money", `You can't afford your share of the trip (${usd(cost)}).`, null, true);
            const s = pick(TRIP_STORIES);
            rel(r.p, s.rel);
            seen(r.p);
            stat({ Happiness: s.hap });
            const m = `traveled to ${cname(dest)} together`;
            remember(r.p, "trip", m, 3);
            L.trip = { to: dest, a: state.age };
            say(`I went to ${cname(dest)} with ${ref(r)}.`);
            journal(`Traveled to ${cname(dest)} with ${ref(r)}. ${s.t}`, "travel", { fav: 1 });
            notice(`${cname(dest)} with ${r.name}`, s.t, null, true);
          },
        ],
        ["Stay home", () => (rel(r.p, -3), say(`I turned down a trip with ${ref(r)}.`))],
      ],
    });
  }

  // ------------------------------------------------------------------ templates
  // g: groups that can start it; ok(r, L): extra rule; light: true = just a line in the log (no popup); w: weight
  const T = [];
  const add = (t) => T.push(t);

  // ---- family
  add({ id: "call", g: FAMILY, w: 6, light: true, make: (r) => { rel(r.p, 1); seen(r.p); return `${cap(ref(r))} called to check in on me.`; } });
  add({ id: "text", g: [...FAMILY, "friend"], w: 6, light: true, make: (r, L) => { rel(r.p, 1); return `${cap(ref(r))} texted me ${pick(L.hobby ? [`a photo from ${L.hobby}`, "a funny meme", "to ask if I'm eating properly"] : ["a funny meme", "to ask how I've been", "a photo of their lunch"])}.`; } });
  add({ id: "visit", g: FAMILY, w: 4, ok: (r) => !r.abroad && r.group !== "child", make: (r, L) => ({ title: `${r.name} dropped by`, lead: `${cap(ref(r))} showed up at your door unannounced${L.pers === "foodie" ? ", carrying a bag of food" : ""}.`, choices: [["Let them in", go(r, `You spent the afternoon catching up. ${r.name} left looking happy.`, { rel: 6, st: { Happiness: 3 }, mem: ["visit", "had a long afternoon at home", 1], log: `${cap(ref(r))} visited me.` })], ["Say you're busy", go(r, `${r.name} left with a tight smile.`, { rel: -5, log: `I turned ${ref(r)} away at the door.` })]] }) });
  add({ id: "dinner", g: FAMILY, w: 5, ok: (r) => !r.abroad, make: (r) => ({ title: "Sunday dinner", lead: `${cap(ref(r))} invites you over for dinner.`, choices: [["Go", go(r, `The food was great and the stories were better.`, { rel: 6, st: { Happiness: 3 }, mem: ["dinner", `had dinner together at ${r.name}'s place`, 1], log: `I had dinner at ${ref(r)}'s place.` })], ["Decline", go(r, "", { rel: -3, log: `I skipped dinner with ${ref(r)}.` })]] }) });
  add({ id: "loan", g: FAMILY, w: 3, ok: (r, L) => L.money === "tight" && cash() > 1500 && r.age >= 20, make: (r) => { const n = Math.min(Math.round(cash() * 0.08 / 100) * 100 || 200, 3000); return { title: "Can you spare some money?", lead: `${cap(ref(r))} is having a rough time and asks to borrow ${usd(n)}.`, rows: [["Amount", usd(n)]], choices: [[`Lend ${usd(n)}`, go(r, `${r.name} promised to pay you back. They were very thankful.`, { rel: 9, pay: n, mem: ["loan", "lent them money when things were hard", 2], log: `I lent ${ref(r)} ${usd(n)}.` })], ["Say no", go(r, `${r.name} didn't take it well.`, { rel: -7, log: `I refused to lend ${ref(r)} money.` })]] }; } });
  add({ id: "update", g: FAMILY, w: 5, ok: (r, L) => L.job || L.hobby || L.biz, make: (r, L) => ({ title: `News from ${r.name}`, lead: `${cap(ref(r))} calls with updates: ${L.biz ? `business is ${L.money === "rich" ? "booming" : "going on"} at ${L.biz}` : L.job ? `work as a ${LW.jobText(L)} keeps ${LW.pro(r.p).him} busy` : `${LW.pro(r.p).he} has been getting into ${L.hobby}`}.`, choices: [["Listen and ask questions", go(r, "It was good to hear them talk about their life.", { rel: 4, st: { Happiness: 1 } })], ["Rush them off the phone", go(r, "", { rel: -3 })]] }) });
  add({ id: "remember", g: [...FAMILY, "friend", "lover"], w: 3, ok: (r, L) => (L.mem || []).length, make: (r, L) => { const m = recall(r.p); return { title: "Remember when...", lead: `${cap(ref(r))} brings up the time you ${m.t} (age ${m.a}).`, choices: [["Laugh about it", go(r, "You both got a little emotional remembering it.", { rel: 7, st: { Happiness: 4 }, log: `${cap(ref(r))} and I remembered the time we ${m.t}.` })], ["Change the subject", go(r, "", { rel: -2 })]] }; } });
  add({ id: "fight", g: FAMILY, w: 2.5, ok: (r, L) => (r.p.rel < 55 || HOT(L)) && r.age >= 14, make: (r, L) => { const why = pick(["how you spend your money", "something you said at the last gathering", "you never calling", "politics", "an old family secret"]); return { title: `${r.name} wants to argue`, lead: `${cap(ref(r))} corners you about ${why}.`, choices: [["Stand your ground", go(r, `The shouting got worse before it got better.`, { rel: -6, st: { Happiness: -3 }, mem: ["fight", `argued about ${why}`, 1], log: `I had a fight with ${ref(r)} about ${why}.`, j: `I had a big argument with ${ref(r)} about ${why}.` })], ["Apologize", go(r, `It wasn't easy, but things calmed down.`, { rel: 4, st: { Happiness: -1 }, log: `I apologized to ${ref(r)}.` })], ["Walk away", go(r, "", { rel: -2 })]] }; } });
  add({ id: "peace", g: [...FAMILY, "friend"], w: 3, ok: (r) => r.p.rel < 38 && r.age >= 16, make: (r) => ({ title: `${r.name} wants to make peace`, lead: `${cap(ref(r))} reaches out after a long silence and says they miss how things used to be.`, choices: [["Forgive them", go(r, `You talked for hours. Something between you healed.`, { rel: 18, st: { Happiness: 5 }, mem: ["peace", "made peace after a long silence", 3], j: `Made peace with ${ref(r)} after a long silence.`, log: `I made peace with ${ref(r)}.` })], ["Hold the grudge", go(r, "", { rel: -6 })]] }) });
  add({ id: "gift", g: FAMILY, w: 3, ok: (r, L) => r.group !== "child" && (r.group === "grand" || r.group === "parent" || L.money === "rich"), make: (r, L) => { const n = rand(100, r.group === "grand" ? 1500 : 800); return { title: `A gift from ${r.name}`, lead: `${cap(ref(r))} sends you a little something${r.group === "grand" ? " with a handwritten card" : ""}: ${usd(n)}.`, choices: [["Say thank you", go(r, "", { rel: 4, gain: n, log: `${cap(ref(r))} gave me ${usd(n)}.` })]] }; } });
  add({ id: "advice", g: ["child"], w: 5, ok: (r) => r.age >= 8, make: (r, L) => { const q = r.age < 13 ? pick(["a bully at school", "a school project", "making friends"]) : r.age < 18 ? pick(["a crush", "what to do after school", "a fight with a friend"]) : pick(["moving out", "what career to pick", "money"]); return { title: `${r.name} needs advice`, lead: `${cap(ref(r))} comes to you for advice about ${q}.`, choices: [["Give real advice", go(r, `${r.name} listened carefully and thanked you.`, { rel: 7, st: { Happiness: 2 }, mem: ["advice", `gave advice about ${q}`, 2] })], ["Tell them to figure it out", go(r, "", { rel: -5 })]] }; } });
  add({ id: "report", g: ["child"], w: 5, ok: (r) => r.age >= 6 && r.age <= 17, make: (r) => { const gr = pick(["straight A's", "mostly B's", "a mix of grades", "a failed test", "a note from the teacher"]); const good = /A's|B's/.test(gr); return { title: `${r.name}'s school report`, lead: `${cap(ref(r))} comes home with ${gr}.`, choices: [["Praise them", go(r, "", { rel: good ? 6 : 4, st: { Happiness: 2 }, log: `I praised ${r.name} about school.` })], ["Get strict", go(r, "", { rel: good ? -5 : 1, log: `I got strict with ${r.name} about school.` })], ["Plan a treat", go(r, `You went out for ice cream together.`, { rel: 6, pay: 20, mem: ["treat", "went out for ice cream after school", 1] })]] }; } });
  add({ id: "school", g: ["child"], w: 3, ok: (r) => r.age >= 5 && r.age <= 17, make: (r) => ({ title: "School event", lead: `${cap(ref(r))} has a ${pick(["school play", "science fair", "sports day", "recital"])} and wants you to come.`, choices: [["Attend", go(r, `${r.name} spotted you in the crowd and beamed.`, { rel: 8, st: { Happiness: 3 }, mem: ["school", "came to my school event", 3], log: `I went to ${ref(r)}'s school event.`, j: `Went to ${ref(r)}'s school event.` })], ["Skip it", go(r, "", { rel: -8, log: `I missed ${ref(r)}'s school event.` })]] }) });
  add({ id: "birthday", g: [...FAMILY, "friend", "child"], w: 3.5, ok: (r) => !r.abroad && r.age != null && r.age >= 1, make: (r) => ({ title: `${r.name}'s birthday`, lead: `${cap(ref(r))} is turning ${r.age + 1} and is having a small party.`, rows: [["Gift", usd(30)]], choices: [["Go with a gift ($30)", go(r, "Cake, candles and a very loud rendition of the birthday song.", { rel: 6, st: { Happiness: 3 }, pay: 30, mem: ["birthday", `celebrated their birthday together`, 2], log: `I went to ${ref(r)}'s birthday party.`, j: `Went to ${ref(r)}'s birthday party.` })], ["Send a message", go(r, "", { rel: -1 })]] }) });
  add({ id: "anniv", g: ["parent"], w: 2.5, ok: (r) => !r.abroad && state.parents.filter((p) => !p.dead).length === 2, make: (r) => ({ title: "Parents' anniversary", lead: "Your parents are celebrating their wedding anniversary with a family dinner and invite you.", choices: [["Join them", go(r, "They told the story of how they met for the hundredth time, and nobody minded.", { rel: 6, st: { Happiness: 4 }, mem: ["anniv", "joined their anniversary dinner", 2], j: "Went to my parents' anniversary dinner." })], ["Send flowers", go(r, "", { rel: 1, pay: 40 })]] }) });
  add({ id: "reachout", g: ["relative", "grand"], w: 5, ok: (r) => r.p.rel < 70, light: true, make: (r) => { rel(r.p, 2); seen(r.p); return `${cap(ref(r))} found me online and sent a friendly message.`; } });
  add({ id: "tripinvite", g: ["parent", "sibling", "friend", "lover", "grand"], w: 2.2, ok: (r) => r.age >= 18 && cash() > 5000 && countries().some((c) => c !== state.country && c !== "kp"), make: (r) => ({ __trip: true }) });

  // ---- friends
  add({ id: "hang", g: ["friend"], w: 7, ok: (r) => !r.abroad, make: (r, L) => { const act = pick(L.pers === "sporty" ? ["a pickup game", "a long run"] : L.pers === "foodie" ? ["a food crawl", "a new burger place"] : L.pers === "bookish" ? ["a bookstore trip", "the library"] : ["the movies", "the arcade", "the park", "a coffee"]); return { title: `${r.name} wants to hang out`, lead: `${cap(ref(r))} texts: "Free today? Let's do ${act}."`, choices: [["Go", go(r, `You had a great time. The kind of day that makes you remember why you're friends.`, { rel: 6, st: { Happiness: 4 }, pay: 15, mem: ["hang", `went to ${act} together`, 1], log: `I hung out with ${ref(r)} (${act}).` })], ["Cancel", go(r, "", { rel: -4 })]] }; } });
  add({ id: "checkup", g: ["friend", "sibling", "parent", "lover"], w: 8, ok: () => (state.stats && state.stats.Happiness < 48), make: (r) => ({ title: `${r.name} is worried about you`, lead: `${cap(ref(r))} noticed you've been down lately and asks if you're okay.`, choices: [["Open up", go(r, `Talking helped more than you expected.`, { rel: 8, st: { Happiness: 7 }, mem: ["talk", "opened up when I was struggling", 3], log: `I opened up to ${ref(r)}.` })], ["Say you're fine", go(r, "", { rel: -2 })]] }) });
  add({ id: "party", g: ["friend"], w: 4, ok: (r) => r.age >= 16 && !r.abroad, make: (r) => ({ title: "Party invitation", lead: `${cap(ref(r))} is throwing a party this weekend and wants you there.`, choices: [["Go", () => { const o = pick([{ t: "It was the best night in months.", r: 6, h: 6 }, { t: "You left early after some drama between guests.", r: 1, h: -1 }, { t: "You danced badly in front of everyone. Nobody will let you forget it.", r: 5, h: 4 }, { t: "You met someone interesting and swapped numbers.", r: 4, h: 5 }]); rel(r.p, o.r); stat({ Happiness: o.h }); seen(r.p); remember(r.p, "party", "went to their party", 1); say(`I went to ${ref(r)}'s party.`); notice("The party", o.t, null, true); }], ["Skip", go(r, "", { rel: -3 })]] }) });
  add({ id: "help", g: ["friend"], w: 3, ok: (r) => !r.abroad, make: (r) => ({ title: "Can you help?", lead: `${cap(ref(r))} asks for help ${pick(state.age < 14 ? ["with homework", "with a school project", "with a tough video game level"] : state.age < 18 ? ["with homework", "with a school project", "with a group project"] : ["moving apartments", "with a job interview", "fixing a car"])}.`, choices: [["Help out", go(r, `It took all day, but ${r.name} won't forget it.`, { rel: 9, mem: ["help", "helped them out of a tough spot", 2], log: `I helped ${ref(r)} out.` })], ["Make an excuse", go(r, "", { rel: -5 })]] }) });

  // ---- partner
  const LOVER = ["lover"];
  add({ id: "date", g: LOVER, w: 8, ok: (r) => !r.abroad, make: (r) => ({ title: `${r.name} planned a date`, lead: `${cap(ref(r))} wants a proper date night, just the two of you.`, choices: [["Dinner and a movie ($90)", go(r, `A perfect night. You didn't check your phone once.`, { rel: 7, st: { Happiness: 4 }, pay: 90, mem: ["date", "had a perfect date night", 2], log: `I went on a date with ${ref(r)}.` })], ["Stay in and cook", go(r, `Cheap, cozy and a lot of fun.`, { rel: 5, st: { Happiness: 3 }, mem: ["date", "cooked together at home", 1] })], ["Not tonight", go(r, "", { rel: -5 })]] }) });
  add({ id: "surprise", g: LOVER, w: 4, make: (r) => { const g = pick(["flowers", "a handwritten letter", "tickets to your favorite band", "your favorite dessert", "a framed photo of the two of you"]); return { title: `A surprise from ${r.name}`, lead: `${cap(ref(r))} surprised you with ${g}.`, choices: [["Hug them", go(r, "", { rel: 6, st: { Happiness: 5 }, mem: ["gift", `surprised me with ${g}`, 2] })], ["Gift back ($60)", go(r, "", { rel: 10, st: { Happiness: 6 }, pay: 60, mem: ["gift", "we swapped surprise gifts", 2] })]] }; } });
  add({ id: "future", g: LOVER, w: 4, ok: (r) => r.age >= 18, make: (r) => ({ title: "We need to talk", lead: `${cap(ref(r))} wants a meaningful conversation about where this relationship is going.`, choices: [["Open up honestly", go(r, `It was vulnerable and a little scary, but you came out closer.`, { rel: 9, st: { Happiness: 2 }, mem: ["future", "talked honestly about our future", 3], j: `Had a deep talk about the future with ${ref(r)}.` })], ["Deflect with a joke", go(r, `${r.name} didn't laugh.`, { rel: -5 })]] }) });
  add({ id: "jealous", g: LOVER, w: 3, ok: (r, L) => HOT(L) || r.p.rel < 55, make: (r) => ({ title: `${r.name} is jealous`, lead: `${cap(ref(r))} asks who you were texting last night. The tone is not friendly.`, choices: [["Reassure them", go(r, `It took a while, but things cooled down.`, { rel: 3, st: { Happiness: -1 } })], ["Get defensive", go(r, `It turned into a big fight.`, { rel: -9, st: { Happiness: -4 }, mem: ["fight", "had a jealous argument", 1], j: `Had a jealous fight with ${ref(r)}.` })]] }) });
  add({ id: "sorry", g: LOVER, w: 3, ok: (r) => (life(r.p).mem || []).some((m) => m.tag === "fight"), make: (r) => ({ title: `${r.name} says sorry`, lead: `${cap(ref(r))} shows up with an apology about the last fight.`, choices: [["Accept the apology", go(r, "You both felt lighter afterwards.", { rel: 10, st: { Happiness: 3 }, j: `${cap(ref(r))} and I made up after a fight.` })], ["Not yet", go(r, "", { rel: -3 })]] }) });

  // ------------------------------------------------------------------ special invitations triggered by NPC news (weddings, babies, graduations)
  function newsCards(news, max) {
    const out = [];
    for (const e of news || []) {
      if (!e.r || out.length >= max || state.age < 14) continue;
      const r = e.r;
      if (e.id === "wed" && r.age >= 18 && ["sibling", "relative", "friend"].includes(r.group)) {
        const gift = rand(80, 400);
        out.push(() => card(r.p, { tag: "Wedding", icon: "emoji/1f48d.png", title: `${r.name}'s wedding`, lead: `${cap(ref(r))} is getting married and invites you to the wedding.`, rows: [["Gift", usd(gift)]], choices: [[`Attend (${usd(gift)} gift)`, () => { pay(gift); const o = pick([{ t: "It was beautiful. You cried during the vows.", r: 9, h: 6 }, { t: "The dancing went on until sunrise.", r: 8, h: 7 }, { t: "An uncle gave a very long, very embarrassing toast.", r: 6, h: 4 }]); rel(r.p, o.r); stat({ Happiness: o.h }); seen(r.p); remember(r.p, "wedding", "went to their wedding", 4); say(`I went to ${ref(r)}'s wedding.`); journal(`Went to ${ref(r)}'s wedding. ${o.t}`, "family", { fav: 1 }); notice("The wedding", o.t, null, true); }], ["Send a card instead", go(r, "", { rel: -4, log: `I skipped ${ref(r)}'s wedding.` })]] }));
      } else if (e.id === "baby" && ["sibling", "relative", "friend"].includes(r.group)) {
        out.push(() => card(r.p, { tag: "Family", icon: "emoji/1f476.png", title: `${r.name} had a baby`, lead: `${cap(ref(r))} wants you to meet the new baby.`, choices: [["Visit and bring a gift ($40)", go(r, `You held the baby for an hour and did not want to let go.`, { rel: 7, st: { Happiness: 4 }, pay: 40, mem: ["baby", "met their new baby", 3], j: `Met ${ref(r)}'s new baby.` })], ["Send best wishes", go(r, "", { rel: -2 })]] }));
      } else if (e.id === "degree" || e.id === "grad") {
        out.push(() => card(r.p, { tag: "Family", icon: "emoji/1f393.png", title: `${r.name} graduated`, lead: `${cap(ref(r))} finished college and invites you to the ceremony.`, choices: [["Be there", go(r, `${r.name} found you in the crowd and waved.`, { rel: 7, st: { Happiness: 3 }, mem: ["grad", "came to their graduation", 3], j: `Went to ${ref(r)}'s graduation.` })], ["Congratulate by text", go(r, "", { rel: -2 })]] }));
      }
    }
    return out;
  }

  // ------------------------------------------------------------------ family gatherings
  function reunionCard(rs) {
    const fam = rs.filter((r) => FAMILY.includes(r.group) && !r.abroad);
    if (fam.length < 4) return null;
    const d = LW.data();
    return () => card(null, { tag: "Family", icon: "emoji/1f46a.png", title: "Family reunion", lead: `The whole family is getting together this year. ${fam.length} relatives are expected.${(d.feuds || []).some((f) => !f.done) ? " (Not everyone is speaking to each other.)" : ""}`, rows: [["Expected", fam.length]], choices: [["Go", () => {
      const tension = (d.feuds || []).filter((f) => !f.done).length;
      fam.slice(0, 8).forEach((r) => { rel(r.p, rand(2, 6)); seen(r.p); remember(r.p, "reunion", "were together at the family reunion", 2); });
      let story = pick(["Cousins chased each other across the yard, the grill smoked all afternoon and someone dug out the old photo albums.", "Three generations on one table, loud and warm. Someone cried during the group photo.", "There were home videos on the projector, old songs and a lot of laughing."]);
      if (tension && chance(0.55)) { const f = pick(d.feuds.filter((x) => !x.done)); if (chance(0.5)) { f.done = 1; story += ` ${f.a} and ${f.b} finally made peace.`; } else { story += ` ${f.a} and ${f.b} had another argument and left early.`; stat({ Happiness: -2 }); } }
      stat({ Happiness: rand(3, 7) });
      say("I went to the family reunion."); journal(`Went to a family reunion with ${fam.length} relatives. ${story}`, "family", { fav: 1 });
      notice("Family reunion", story, null, true);
    }], ["Skip it", () => { fam.slice(0, 8).forEach((r) => rel(r.p, -rand(1, 3))); say("I skipped the family reunion."); }]] });
  }

  // famous relatives open doors
  function cloutCard(rs) {
    const c = LW.lives ? LW.lives.clout() : 0;
    if (c < 8 || !chance(0.22)) return null;
    const famous = rs.find((r) => life(r.p).fame && FAMILY.includes(r.group));
    if (!famous) return null;
    const gainN = Math.min(25000, Math.round(c * rand(250, 700) / 100) * 100);
    return () => card(famous.p, { tag: "Family name", icon: "emoji/2b50.png", title: "Family connections", lead: `${cap(ref(famous))} is well known (${life(famous.p).fame}). Somebody offers you a favor because of your last name: a paid consulting gig worth ${usd(gainN)}.`, choices: [["Take the connection", () => { gain(gainN); rel(famous.p, 3); say("A family connection got me a nice opportunity."); journal(`A famous relative's name opened a door: earned ${usd(gainN)} from a connection.`, "fame"); }], ["Earn it on my own", () => { stat({ Smarts: 1, Happiness: 2 }); say("I turned down a favor from the family name."); }]] });
  }

  // ------------------------------------------------------------------ choosing who reaches out
  const BASE = { parent: 1.2, lover: 1.5, child: 1.2, sibling: 1, grand: 0.7, relative: 0.5, friend: 1.1 };
  function chooseWho(rs, n) {
    const picks = [];
    const pool = rs.filter((r) => r.age != null && r.age >= 4 && !(r.group === "child" && r.age < 5));
    for (let i = 0; i < n && pool.length; i++) {
      const ws = pool.map((r) => {
        const L = life(r.p);
        const since = state.age - (r.p.seenAt ?? state.age - 2);
        let w = (BASE[r.group] || 0.5) * (1 + Math.min(3, since) * 0.35);
        w *= r.p.rel < 30 ? 0.7 : r.p.rel > 75 ? 1.3 : 1;
        if (L.pers === "homebody") w *= 0.8;
        if (L.pers === "gossipy" || L.pers === "dramatic") w *= 1.25;
        return w;
      });
      let roll = Math.random() * ws.reduce((a, b) => a + b, 0), k = 0;
      for (; k < ws.length - 1; k++) if ((roll -= ws[k]) <= 0) break;
      picks.push(pool.splice(k, 1)[0]);
    }
    return picks;
  }
  function templateFor(r) {
    const L = life(r.p);
    let opts = T.filter((t) => t.g.includes(r.group) && (!t.ok || t.ok(r, L)));
    if (!opts.length) return null;
    // don't send the same kind of message from the same person two years in a row
    const rec = L.cRec || (L.cRec = {});
    const fresh = opts.filter((t) => state.age - (rec[t.id] ?? -99) >= 2);
    if (fresh.length) opts = fresh;
    let roll = Math.random() * opts.reduce((a, t) => a + t.w, 0);
    let hit = opts[0];
    for (const t of opts) if ((roll -= t.w) <= 0) { hit = t; break; }
    rec[hit.id] = state.age;
    return hit;
  }
  function deliver(r) {
    const t = templateFor(r);
    if (!t) return null;
    const L = life(r.p);
    const out = t.make(r, L);
    if (t.light) { if (typeof out === "string") say(out); return "light"; }
    if (out && out.__trip) return tripCard(r), "card";
    if (out) return card(r.p, out), "card";
    return null;
  }

  function run(ctx = {}) {
    if (!LW.ok() || state.age < 4 || state.prison) return;
    const rs = people();
    if (!rs.length) return;
    const jobs = [];
    // news-driven invitations first (a sibling's wedding, a cousin's graduation)
    jobs.push(...newsCards(LW.lastNews, 2));
    if (state.age % 4 === 0 && chance(0.7)) { const c = reunionCard(rs); c && jobs.push(c); }
    const cc = cloutCard(rs); cc && jobs.push(cc);
    const who = chooseWho(rs, chance(0.35) ? 3 : 2);
    for (const r of who) {
      jobs.push(() => {
        try {
          deliver(r);
        } catch (e) {
          console.warn("[lw-contact]", e);
        }
      });
    }
    // no more than 4 popups per birthday; the rest of the news stays in the log
    jobs.slice(0, 4).forEach((fn, i) => setTimeout(() => LW.ok() && fn(), 900 + i * 500));
  }

  on("year", (ctx) => {
    if (!ctx.latest) return;
    setTimeout(() => run(ctx), 700);
  });

  LW.contact = { run, T, tripCard, deliver, chooseWho, newsCards };
  console.log("[living-world] contact loaded");
})();
