/* [mod] Living World: Spend Time All (lw-social.js).
 * Replaces the old "Spend Time All" (which only listed names and moved relationship points) with real outings.
 * You pick who comes (everyone, family, friends, your partner, or one by one) and what to do; the day plays out as a short story that
 * depends on ages, personalities (p.lw.pers), what each person likes (LW.LIKES), feuds and how they feel about you.
 * Everyone who came remembers it (p.lw.mem) and the Life Journal gets a line. Once a year, like before (state.spentAllAt).
 * API: FL_LW.social = { outing(rows, actId), ACTS, plan(rows) } */
(() => {
  "use strict";
  const LW = window.FL_LW;
  if (!LW || LW.social) return;
  const { rand, chance, pick, cap, people, life, journal, remember, rel, stat, pay, card } = LW;
  const usd = (n) => LW.usd(n);
  const cash = () => Number(state.money) || 0;
  const seen = (p) => (p.seenAt = state.age);

  // name, cost per person, minimum/maximum age of the youngest/oldest guest it suits, opening lines
  const ACTS = {
    dinner: { n: "Dinner out", e: "1f37d-fe0f", cost: 28, open: ["You booked a big table at a place everyone liked.", "Everybody squeezed into a booth at a local favorite.", "A long dinner with too many appetizers."] },
    movie: { n: "Movie night", e: "1f3ac", cost: 14, open: ["You picked a movie and fought over the popcorn.", "Blankets, snacks and a movie nobody had seen.", "Lights off, volume up, phones away."] },
    picnic: { n: "Picnic", e: "1f9fa", cost: 9, open: ["You packed sandwiches and found a spot under a tree.", "A blanket, a cooler and a sunny afternoon.", "Everyone brought a dish to share at the park."] },
    shopping: { n: "Shopping trip", e: "1f6cd-fe0f", cost: 45, minAge: 6, open: ["The mall was packed, but you had a plan.", "A day of browsing, trying things on and ignoring budgets.", "You hit every store on the list and some that weren't."] },
    roadtrip: { n: "Road trip", e: "1f697", cost: 38, minAge: 4, maxAge: 80, open: ["You piled into the car with snacks and a terrible playlist.", "A day on the highway with no fixed destination.", "You took the scenic route on purpose."] },
    games: { n: "Game night", e: "1f3b2", cost: 5, open: ["Board games, cards and a lot of trash talk.", "You pulled out every game in the house.", "Someone insisted on teams. It got serious fast."] },
    camping: { n: "Camping trip", e: "1f3d5-fe0f", cost: 22, minAge: 6, maxAge: 72, open: ["You pitched tents just before dark.", "A campfire, marshmallows and stories.", "You hiked in, set up camp and watched the stars come out."] },
    beach: { n: "Beach day", e: "1f3d6-fe0f", cost: 16, minAge: 3, maxAge: 82, open: ["Sunscreen, towels and an umbrella that kept flying off.", "You found a quiet corner of the beach.", "The water was perfect and the sand was hot."] },
    talk: { n: "Heart to heart", e: "1f4ac", cost: 0, minAge: 10, open: ["You found a quiet bench and just talked.", "Tea, a couch and no schedule.", "A long walk with nowhere to be."] },
    celebrate: { n: "Celebration", e: "1f389", cost: 30, open: ["You turned an ordinary day into a small party.", "Balloons, cake and everybody talking at once.", "A homemade banner and a cake that leaned a little."] },
  };

  const QUIRK = {
    foodie: (n) => `${n} kept ordering extra food "for the table".`,
    bookish: (n) => `${n} read the best fun fact of the day out loud.`,
    sporty: (n) => `${n} turned something harmless into a competition.`,
    funny: (n) => `${n} had everyone laughing until it hurt.`,
    grumpy: (n) => `${n} complained for an hour and secretly enjoyed it.`,
    romantic: (n) => `${n} made a toast that got everyone a little emotional.`,
    adventurous: (n) => `${n} talked everyone into trying something new.`,
    homebody: (n) => `${n} kept checking when everyone could go home, then stayed longest.`,
    dramatic: (n) => `${n} retold the day like it was an epic movie.`,
    kind: (n) => `${n} made sure nobody felt left out.`,
    chill: (n) => `${n} was relaxed about everything, which kept the mood easy.`,
    ambitious: (n) => `${n} pitched a plan for next year's trip.`,
    stubborn: (n) => `${n} refused to change plans, even when it rained.`,
    gossipy: (n) => `${n} brought news nobody was supposed to know.`,
  };
  const KID_BIT = ["a kid fell asleep on the way home", "the youngest guest asked a question that silenced the whole table", "the little ones invented a game and made the adults play", "a kid proudly showed everyone something they made"];
  const ELDER_BIT = ["an older relative told a story nobody had heard before", "grandpa's old jokes were back", "an elder taught everyone a family recipe"];

  const names = (rows) => (rows.length <= 3 ? rows.map((r) => r.name).join(", ").replace(/, ([^,]*)$/, " and $1") : rows.slice(0, 2).map((r) => r.name).join(", ") + ` and ${rows.length - 2} others`);

  function viable(rows) {
    const ages = rows.map((r) => (r.age == null ? 30 : r.age));
    const lo = Math.min(...ages), hi = Math.max(...ages);
    const budget = cash() * 0.2;
    return Object.keys(ACTS).filter((k) => {
      const a = ACTS[k];
      if (a.minAge && lo < a.minAge) return false;
      if (a.maxAge && hi > a.maxAge) return false;
      if (k === "celebrate" && rows.length < 3) return false;
      return a.cost * rows.length <= Math.max(budget, 60);
    });
  }
  function suggest(rows) {
    const v = viable(rows);
    if (!v.length) return ["games"];
    const score = (k) => rows.reduce((s, r) => s + ((LW.LIKES[life(r.p).pers] || []).includes(k) ? 1 : 0), 0) + Math.random() * 1.5;
    return v.sort((a, b) => score(b) - score(a)).slice(0, 3);
  }

  function outing(rows, id) {
    const a = ACTS[id];
    const total = a.cost * rows.length;
    if (total && !pay(total)) return notice("Not enough money", `This needs about ${usd(total)}. Try something cheaper.`, null, true);
    state.spentAllAt = state.age;
    const refusals = [];
    const guests = rows.filter((r) => {
      const no = r.p.rel < 25 || (r.p.rel < 40 && chance(0.5));
      no && refusals.push(r);
      return !no;
    });
    if (!guests.length) return notice("Nobody showed up", `${names(refusals)} all turned you down.`, null, true), LW.say("Nobody wanted to spend time with me.");
    // mood of the day
    const warm = guests.filter((r) => ["kind", "funny", "chill", "romantic"].includes(life(r.p).pers)).length;
    const hot = guests.filter((r) => ["dramatic", "stubborn", "grumpy", "gossipy"].includes(life(r.p).pers));
    const feuding = (LW.data().feuds || []).some((f) => !f.done);
    const pFight = Math.min(0.45, 0.08 + hot.length * 0.07 + (feuding && guests.length > 3 ? 0.1 : 0) - warm * 0.03);
    const roll = Math.random();
    const twist = roll < pFight ? "fight" : roll < pFight + 0.28 ? "funny" : roll < pFight + 0.6 ? "heart" : "plain";
    const sentences = [pick(a.open)];
    const q = pick(guests.filter((r) => QUIRK[life(r.p).pers]));
    q && sentences.push(QUIRK[life(q.p).pers](q.name));
    if (guests.some((r) => r.age != null && r.age < 12) && chance(0.6)) sentences.push(cap(pick(KID_BIT)) + ".");
    else if (guests.some((r) => r.age != null && r.age > 68) && chance(0.6)) sentences.push(cap(pick(ELDER_BIT)) + ".");
    let pair = null;
    if (twist === "fight") {
      const cand = hot.length >= 2 ? hot : guests;
      const x = pick(cand), y = pick(guests.filter((r) => r.p !== x.p));
      pair = y ? [x, y] : null;
      sentences.push(pair ? `${pair[0].name} and ${pair[1].name} got into an argument about ${pick(["nothing important", "an old story", "who was right", "money", "the plan"])}. The mood dropped for a while.` : "Tempers flared for a bit.");
    } else if (twist === "funny") sentences.push(pick(["Something went hilariously wrong and nobody could stop laughing.", "A photo of the whole group turned out ridiculous and became the new group chat picture.", "Someone slipped, nobody was hurt, everyone lost it."]));
    else if (twist === "heart") sentences.push(pick(["Near the end, nobody wanted the day to finish.", "Somebody said they were grateful for everyone, and it got quiet in the nicest way.", "You took a group photo that you will keep for years."]));
    const dRel = { fight: [1, 3], funny: [4, 7], heart: [5, 9], plain: [3, 5] }[twist];
    for (const r of guests) {
      const likes = (LW.LIKES[life(r.p).pers] || []).includes(id);
      let d = rand(dRel[0], dRel[1]) + (likes ? 2 : 0);
      if (pair && pair.some((x) => x.p === r.p)) d = -rand(3, 6);
      rel(r.p, d);
      seen(r.p);
      remember(r.p, "outing", `${a.n.toLowerCase()} together${twist === "funny" ? " that turned hilarious" : twist === "heart" ? " we'll never forget" : ""}`, twist === "heart" ? 3 : 2);
    }
    refusals.forEach((r) => rel(r.p, -rand(0, 2)));
    stat({ Happiness: { fight: -1, funny: 7, heart: 9, plain: 4 }[twist] + Math.min(4, guests.length) });
    const who = names(guests);
    LW.say(`I did a ${a.n.toLowerCase()} with ${who}.`);
    journal(`${a.n} with ${who}. ${twist === "heart" ? "A day to remember." : twist === "funny" ? "We laughed a lot." : twist === "fight" ? "There was some tension." : ""}`.trim(), "family", { fav: twist === "heart" });
    const rowsOut = [["Came along", guests.length], ["Cost", total ? usd(total) : "Free"], ["Mood", { fight: "Tense", funny: "Hilarious", heart: "Heartwarming", plain: "Pleasant" }[twist]]];
    refusals.length && rowsOut.push(["Said no", names(refusals)]);
    card(null, { tag: "Family", icon: `emoji/${a.e}.png`, title: a.n, lead: sentences.join(" "), rows: rowsOut, choices: [["Nice", () => {}]] });
  }

  // one by one: a little scene per person
  const SOLO = {
    parent: ["baked something together while they told you about their first job", "looked through old photo albums", "went for a slow walk around the block", "cooked their famous dish together"],
    child: ["built something out of cardboard", "kicked a ball around the yard", "watched their favorite show side by side", "had a talk about school and friends"],
    sibling: ["argued about a video game, then played it all night", "swapped childhood stories", "went for a long drive with the windows down", "raided the fridge at midnight"],
    grand: ["listened to stories from long ago", "played cards while they cheated openly", "had tea and a slice of something homemade"],
    relative: ["caught up over coffee", "talked about the family and its odd history", "shared a long meal"],
    friend: ["wandered around town with no plan", "played video games until late", "sat on a rooftop and talked about the future", "went for food at 2 a.m."],
    lover: ["took a long walk and held hands the entire time", "cooked dinner and danced in the kitchen", "had a quiet night with nowhere to be", "watched the sunset together"],
  };
  function oneByOne(rows) {
    const chosen = rows.slice().sort((a, b) => a.p.rel - b.p.rel).slice(0, 4);
    state.spentAllAt = state.age;
    const lines = [], no = [];
    for (const r of chosen) {
      if (r.p.rel < 25 || (r.p.rel < 40 && chance(0.5))) { no.push(r.name); rel(r.p, -rand(0, 2)); continue; }
      const t = pick(SOLO[r.group] || SOLO.relative);
      rel(r.p, rand(4, 8) + ((LW.LIKES[life(r.p).pers] || []).length ? 1 : 0));
      seen(r.p);
      remember(r.p, "solo", t.split(" ").slice(0, 8).join(" "), 1);
      lines.push(`You and ${r.group === "friend" ? "your friend " : "your " + r.title + " "}${r.name} ${t}.`);
    }
    stat({ Happiness: Math.min(8, 2 + lines.length * 2) });
    lines.forEach((l) => LW.say("I spent time: " + l.replace(/\bYou\b/, "I").replace(/ your /g, " my ")));
    journal(`Spent one-on-one time with ${lines.length} people${lines.length ? " (" + chosen.filter((r) => !no.includes(r.name)).map((r) => r.name).join(", ") + ")" : ""}.`, "family");
    notice(lines.length ? "Time well spent" : "Nobody showed up", lines.join("<br><br>") + (no.length ? `${lines.length ? "<br><br>" : ""}${no.join(", ")} turned you down.` : ""), null, true);
  }

  function plan(rows, label) {
    if (!rows.length) return notice("Nobody around", `You don't have anyone ${label || ""} to spend time with right now.`, null, true);
    if (state.spentAllAt === state.age) return notice("Already done", "You already spent time with people this year.", null, true);
    const ids = suggest(rows);
    const choices = ids.map((id) => [`${ACTS[id].n}${ACTS[id].cost ? ` (${usd(ACTS[id].cost * rows.length)})` : ""}`, () => outing(rows, id)]);
    choices.push(["Surprise me", () => outing(rows, pick(ids))]);
    card(null, { tag: "Family", icon: "emoji/1f570-fe0f.png", title: "What should we do?", close: true, lead: `${rows.length} ${rows.length === 1 ? "person" : "people"} could come: ${names(rows)}.`, rows: [["Guests", rows.length], ["Bank balance", usd(cash())]], choices });
  }

  function open() {
    if (!LW.ok()) return;
    const all = people({ near: true }).filter((r) => r.age == null || r.age >= 0);
    if (!all.length) return notice("Nobody around", "You don't have anyone to spend time with right now.", null, true);
    const grp = (g) => all.filter((r) => [].concat(g).includes(r.group));
    const fam = grp(["parent", "child", "sibling", "grand", "relative"]), fr = grp("friend"), lov = grp("lover");
    const choices = [[`Everyone (${all.length})`, () => plan(all)]];
    fam.length && choices.push([`Family only (${fam.length})`, () => plan(fam, "in your family")]);
    fr.length && choices.push([`Friends only (${fr.length})`, () => plan(fr, "among your friends")]);
    lov.length && choices.push([`Partner only (${lov.length})`, () => plan(lov, "in your love life")]);
    choices.push(["One by one", () => (state.spentAllAt === state.age ? notice("Already done", "You already spent time with people this year.", null, true) : oneByOne(all))]);
    card(null, { tag: "Family", icon: "emoji/1f570-fe0f.png", title: "Spend Time", close: true, lead: "Plan something with the people in your life. What you do and who comes changes how it goes.", rows: [["People nearby", all.length]], choices });
  }

  function install() {
    if (typeof spendTimeWithAll !== "function") return setTimeout(install, 300);
    try {
      spendTimeWithAll = open; // the Relationships button calls it by name
    } catch (e) {
      console.warn("[lw-social] could not replace spendTimeWithAll", e);
    }
  }
  install();

  LW.social = { outing, plan, open, ACTS, oneByOne, suggest };
  console.log("[living-world] social loaded");
})();
