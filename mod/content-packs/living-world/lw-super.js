/* [mod] Living World: Supernatural (lw-super.js).
 * Gives supernatural species real gameplay: abilities, weaknesses, clans with ranks, bloodlines that pass to children (hybrids and tribrids),
 * awakening, and events that also happen to your relatives without you. It builds on what the game already has:
 *   - state.vamp (the vampire system) counts as the "vampire" bloodline,
 *   - state.species ("Wolf", "Red Fox", "Lion"... animal hybrids) gets an Instinct,
 *   - witches and werewolves awaken by themselves (or run in the family).
 * Data: state.lw.sup = {lines:[...], power, used:{id:age}, clan:{name,kind,rank,rep,rivals:[]}, ancient, spells:[]}; p.lw.sup = {lines:[...], clan}.
 * UI: Main Menu > Supernatural (abilities, clan, bloodline). API: FL_LW.sup = { mine(), linesOf(p), openMenu() } */
(() => {
  "use strict";
  const LW = window.FL_LW;
  if (!LW || LW.sup) return;
  const { rand, chance, pick, cap, esc, people, life, journal, remember, rel, stat, pay, gain, card, on } = LW;
  const usd = (n) => LW.usd(n);
  const say = (t) => LW.say(t);

  const LINES = {
    vampire: { n: "Vampire", e: "1f319", weak: "Needs blood to stay healthy; sunlight dulls the skin." },
    werewolf: { n: "Werewolf", e: "1f319", weak: "Loses control during the full moon." },
    witch: { n: "Witch", e: "1f52e", weak: "Magic costs focus; spells fade without practice." },
    fae: { n: "Fae", e: "1f9da", weak: "Cannot lie and is drawn to iron-free places." },
  };
  const ANCIENT = ["House Valdris", "the Moonblood line", "the Ashen Circle", "House Kaelthorn", "the Hollow Court", "the Silverfang lineage"];
  const CLAN_NAMES = { pack: ["Ironfang", "Dawnhowl", "Redmoon", "Stormpaw", "Greywatch"], coven: ["Thornveil", "Silver Hollow", "Nightbloom", "Ashglass", "Wyrdwood"], clan: ["Crimson Court", "Black Orchid", "Dusk Veil", "House Morrow", "Pale Throne"] };
  const RANKS = { pack: ["Pup", "Hunter", "Warden", "Beta", "Alpha"], coven: ["Initiate", "Adept", "Sage", "Elder", "High Witch"], clan: ["Fledgling", "Blood Sworn", "Enforcer", "Elder", "Lord"] };
  const KIND_OF = { werewolf: "pack", witch: "coven", vampire: "clan", fae: "coven" };
  const INSTINCT = [
    [/wolf/i, "Pack Bond", "Your closeness with family and friends grows faster.", () => people({ group: ["parent", "sibling", "friend"] }).forEach((r) => rel(r.p, 3)), "The pack feels closer."],
    [/fox/i, "Cunning", "A clever scheme pays off.", () => (stat({ Smarts: 2 }), gain(rand(300, 1800))), "A clever plan brought in some money."],
    [/lion|tiger|jaguar|leopard/i, "Presence", "People notice you the moment you walk in.", () => stat({ Looks: 2, Happiness: 3 }), "Everyone looked your way."],
    [/cheetah/i, "Sprint", "A burst of pure speed leaves you glowing.", () => stat({ Health: 4, Happiness: 3 }), "You ran until the world blurred."],
    [/panda/i, "Calm", "Nothing rattles you today.", () => stat({ Happiness: 7 }), "You felt perfectly at peace."],
    [/bear/i, "Hibernate", "A long rest repairs you.", () => stat({ Health: 6 }), "You slept deeply and woke up renewed."],
    [/hyena/i, "Laugh", "Your laugh spreads and your friends join in.", () => (people({ group: "friend" }).forEach((r) => rel(r.p, 4)), stat({ Happiness: 4 })), "Everybody ended up laughing."],
    [/lynx/i, "Keen Senses", "You notice what everyone else misses.", () => stat({ Smarts: 3 }), "Nothing escaped your notice."],
  ];
  const instinctOf = () => (state.species && state.species !== "human" ? INSTINCT.find((i) => i[0].test(String(state.species))) || [null, "Instinct", "Your animal side guides you.", () => stat({ Happiness: 3 }), "Your instincts felt sharp."] : null);

  // ------------------------------------------------------------------ data
  const mine = () => {
    const d = LW.data();
    d.sup ||= { lines: [], power: 0, used: {}, spells: [] };
    const s = d.sup;
    if (state.vamp && state.vamp.on && !s.lines.includes("vampire")) s.lines.push("vampire");
    return s;
  };
  const hasAny = () => {
    const s = mine();
    return s.lines.length > 0 || !!instinctOf();
  };
  const linesOf = (p) => (life(p).sup ? life(p).sup.lines : []);
  const label = (lines) => (lines.length >= 3 ? "Tribrid" : lines.length === 2 ? lines.map((l) => LINES[l].n).join("-") + " Hybrid" : lines.length === 1 ? LINES[lines[0]].n : "Human");

  // ------------------------------------------------------------------ abilities
  const ABIL = [
    { id: "glamour", line: "vampire", n: "Glamour", d: "Charm someone into liking you: a relationship boost, maybe a gift of money.", run: () => { const r = pick(people({ near: true })); if (!r) return "Nobody was around to charm."; rel(r.p, rand(6, 12)); const g = chance(0.4) ? rand(200, 1500) : 0; g && gain(g); return `You charmed ${r.name}${g ? " and they insisted on giving you " + usd(g) : ""}.`; } },
    { id: "feed", line: "vampire", n: "Feed", d: "Satisfy your hunger and restore your health, at a small risk to your reputation.", run: () => { stat({ Health: rand(5, 10) }); if (chance(0.15)) { stat({ Happiness: -4 }); return "You fed, but someone saw you. You will need to be more careful."; } return "You fed in the dark and felt strong again."; } },
    { id: "shift", line: "werewolf", n: "Shift", d: "Change on purpose and run free. Health and mood up, but there is a risk.", run: () => { if (chance(0.12)) { stat({ Health: -6, Happiness: -3 }); return "The shift went wrong. You woke up bruised in the woods."; } stat({ Health: rand(5, 9), Happiness: rand(4, 8) }); return "You ran through the night as a wolf and woke up feeling alive."; } },
    { id: "pack", line: "werewolf", n: "Howl", d: "Call out to your pack and strengthen family and friend ties.", run: () => { people({ group: ["parent", "sibling", "friend", "lover"] }).forEach((r) => rel(r.p, 3)); return "Your howl carried across the hills. Your people felt it."; } },
    { id: "luck", line: "witch", n: "Luck Charm", d: "A charm that turns small luck into small money.", run: () => { const g = rand(250, 2500); gain(g); return `A well-timed charm brought you ${usd(g)}.`; } },
    { id: "glow", line: "witch", n: "Glow Spell", d: "A beauty spell that makes you look your best.", run: () => (stat({ Looks: rand(2, 5), Happiness: 2 }), "You felt radiant for days.") },
    { id: "mend", line: "witch", n: "Mend", d: "A healing spell for your own body.", run: () => (stat({ Health: rand(5, 11) }), "A warm light settled in and the aches faded.") },
    { id: "veil", line: "fae", n: "Fae Glamour", d: "Charm people with an impossible shine.", run: () => (people({ near: true }).slice(0, 4).forEach((r) => rel(r.p, rand(3, 6))), "People smiled at you for no reason at all.") },
    { id: "instinct", line: "hybrid", n: "Instinct", d: "Your animal side acts.", run: () => (instinctOf() ? (instinctOf()[3](), instinctOf()[4]) : "") },
  ];
  const avail = () => {
    const s = mine();
    const out = ABIL.filter((a) => (a.line === "hybrid" ? !!instinctOf() : s.lines.includes(a.line)));
    return out.map((a) => (a.id === "instinct" && instinctOf() ? { ...a, n: instinctOf()[1], d: instinctOf()[2] } : a));
  };
  function useAbility(id) {
    const s = mine();
    const a = ABIL.find((x) => x.id === id);
    if (!a) return;
    if (s.used[id] === state.age) return notice("Not ready", `${a.n} can be used once a year. Wait for your next birthday.`, null, true);
    s.used[id] = state.age;
    s.power = Math.min(100, (s.power || 0) + rand(1, 3));
    const t = a.run();
    say(`I used ${a.n}. ${t}`);
    journal(`Used ${a.n}. ${t}`, "super");
    notice(a.n, t, null, true);
  }

  // ------------------------------------------------------------------ clans
  function clanTier(c) {
    return RANKS[c.kind][Math.min(c.rank, 4)];
  }
  function joinClan(kind, create) {
    const s = mine();
    const name = pick(CLAN_NAMES[kind]);
    s.clan = { name, kind, rank: create ? 3 : 0, rep: create ? 40 : 0, rivals: [pick(CLAN_NAMES[kind].filter((n) => n !== name)), pick(CLAN_NAMES[kind].filter((n) => n !== name))], ally: null };
    s.power = Math.max(s.power || 0, create ? 25 : 5);
    say(create ? `I founded the ${name} ${kind === "pack" ? "pack" : kind === "coven" ? "coven" : "clan"}.` : `I joined the ${name}.`);
    journal(create ? `Founded the ${name} (${kind}). Rank: ${clanTier(s.clan)}.` : `Joined the ${name} as a ${clanTier(s.clan)}.`, "super", { fav: 1 });
    // a relative with the same blood follows
    const kin = people().find((r) => linesOf(r.p).length && !life(r.p).sup.clan);
    if (kin && chance(0.6)) { life(kin.p).sup.clan = name; journal(`${cap(LW.ref(kin))} joined the ${name} too.`, "super"); }
    notice(create ? "A new beginning" : "Welcome", create ? `You are now ${clanTier(s.clan)} of the ${name}.` : `The ${name} accepted you as a ${clanTier(s.clan)}.`, null, true);
  }
  const MISSIONS = [
    { n: "Territory dispute", l: (c, r) => `The ${r} are pushing into ${c.name} ground. Elders want you at the border.`, ch: [["Stand firm", (s, c, r) => (chance(0.4 + s.power / 200) ? win(s, c, `You held the line against the ${r}.`, 12, 6) : lose(s, c, `The ${r} drove you back.`, 8, 8))], ["Negotiate", (s, c, r) => (chance(0.55) ? win(s, c, `Talks with the ${r} ended in a quiet truce.`, 7, 3, r) : lose(s, c, "The talks went nowhere.", 3, 3))]] },
    { n: "Ritual night", l: (c) => `${c.name} gathers for a ritual and you are asked to take part.`, ch: [["Take part", (s, c) => win(s, c, "The ritual went well and bonds tightened.", 8, 4)], ["Stay out of it", (s, c) => lose(s, c, "Some members took it as disrespect.", 5, 0)]] },
    { n: "Challenge", l: (c, r) => `A rival from the ${r} challenges you for standing in the community.`, ch: [["Accept", (s, c, r) => (chance(0.35 + s.power / 150) ? win(s, c, `You won the duel and the respect that came with it.`, 14, 8) : lose(s, c, "You lost the duel and your pride took a hit.", 10, 10))], ["Decline", (s, c) => lose(s, c, "Declining cost you some respect.", 6, 0)]] },
    { n: "Hunt for a traitor", l: (c) => `Someone in ${c.name} is leaking secrets. You are asked to find out who.`, ch: [["Investigate", (s, c) => (chance(0.5 + (Number(state.stats.Smarts) || 50) / 250) ? win(s, c, "You found the leak before it did damage.", 10, 5) : lose(s, c, "You accused the wrong person and it got ugly.", 7, 5))], ["Pass it on", (s, c) => lose(s, c, "The elders were unimpressed.", 3, 0)]] },
  ];
  function win(s, c, t, rep, pw, ally) { c.rep = Math.min(100, c.rep + rep); s.power = Math.min(100, s.power + pw); ally && (c.ally = ally); stat({ Happiness: 3 }); journal(`${c.name}: ${t}`, "super"); notice("Clan news", t + ` (+${rep} reputation)`, null, true); promote(s, c); }
  function lose(s, c, t, rep, hp) { c.rep = Math.max(0, c.rep - rep); hp && stat({ Health: -Math.ceil(hp / 3) }); stat({ Happiness: -2 }); journal(`${c.name}: ${t}`, "super"); notice("Clan news", t + ` (-${rep} reputation)`, null, true); }
  function promote(s, c) {
    const need = [10, 30, 55, 80];
    if (c.rank < 4 && c.rep >= need[Math.min(c.rank, 3)] && c.rank < 3) { c.rank++; journal(`Promoted to ${clanTier(c)} in the ${c.name}.`, "super", { fav: 1 }); say(`I was promoted to ${clanTier(c)} of the ${c.name}.`); setTimeout(() => notice("Promotion", `You are now ${clanTier(c)} of the ${c.name}.`, null, true), 800); }
  }
  function leaderChallenge() {
    const s = mine(), c = s.clan;
    if (!c || c.rank !== 3) return notice("Not yet", `You need to be ${RANKS[c ? c.kind : "pack"][3]} and respected enough to challenge for the top.`, null, true);
    if (c.rep < 75) return notice("Not respected enough", "You need at least 75 reputation to challenge the leader.", null, true);
    if (chance(0.25 + s.power / 150 + c.rep / 400)) { c.rank = 4; c.rep = Math.min(100, c.rep + 10); journal(`Took the lead of the ${c.name} as ${clanTier(c)}.`, "super", { fav: 1 }); say(`I became ${clanTier(c)} of the ${c.name}.`); notice("A new leader", `You took power in the ${c.name}. You are ${clanTier(c)} now.`, null, true); } else { c.rep = Math.max(0, c.rep - 20); stat({ Health: -4, Happiness: -5 }); journal(`Lost a challenge for the lead of the ${c.name}.`, "super"); notice("Defeat", "You lost the challenge and your standing dropped.", null, true); }
  }

  // ------------------------------------------------------------------ bloodlines
  function inherit(child) {
    const L = life(child);
    if (L.sup) return;
    const partner = state.spouse || (people({ group: "lover" })[0] || {}).p; // two parents: each line comes from each parent with a 50% chance
    const from = [mine().lines, ...(partner ? [linesOf(partner)] : [])];
    const lines = new Set();
    from.forEach((arr) => arr.forEach((l) => chance(0.5) && lines.add(l)));
    if (chance(0.04)) lines.add(pick(Object.keys(LINES)));
    L.sup = { lines: [...lines] };
    if (L.sup.lines.length >= 3) journal(`${child.first} was born a Tribrid, with ${L.sup.lines.map((l) => LINES[l].n).join(", ")} blood.`, "super", { fav: 1 });
    else if (L.sup.lines.length === 2) journal(`${child.first} is a ${label(L.sup.lines)} hybrid.`, "super");
    else if (L.sup.lines.length === 1) journal(`${child.first} carries ${LINES[L.sup.lines[0]].n} blood.`, "super");
  }

  // ------------------------------------------------------------------ yearly
  on("year", (ctx) => {
    if (!LW.ok()) return;
    const s = mine();
    const age = state.age;
    // relatives: some are supernatural from the start of the tree; children inherit
    for (const r of people()) {
      const L = life(r.p);
      if (!L.sup) {
        if (r.group === "child") inherit(r.p);
        else if (r.age != null && r.age >= 16) L.sup = { lines: chance(0.06) ? [pick(Object.keys(LINES))] : [] };
      }
      if (r.group === "child" && L.sup && r.age >= 5 && !L.supAnnounced && L.sup.lines.length) { L.supAnnounced = 1; }
    }
    // awakening: more likely when it runs in the family
    if (!s.lines.length && age >= 13 && age <= 30 && !s.refused) {
      const famLine = people({ group: ["parent", "grand", "sibling"] }).some((r) => linesOf(r.p).length);
      if (chance(famLine ? 0.12 : 0.012)) {
        const options = famLine ? people({ group: ["parent", "grand", "sibling"] }).flatMap((r) => linesOf(r.p)) : ["werewolf", "witch"];
        const line = options.length ? pick(options) : "witch";
        s.lines.push(line);
        s.power = rand(5, 15);
        if (chance(0.25) && !s.ancient) s.ancient = pick(ANCIENT);
        say(`Something woke up inside me. I am a ${LINES[line].n}.`);
        journal(`Awakened as a ${LINES[line].n}${s.ancient ? ", of " + s.ancient : ""}.`, "super", { fav: 1 });
        setTimeout(() => LW.ok() && notice(`You are a ${LINES[line].n}`, `Your blood has awakened. Open Main Menu, Supernatural, to learn what you can do. ${LINES[line].weak}`, null, true), 1500);
      }
    }
    if (s.lines.length) {
      if (age < 70) s.power = Math.min(100, (s.power || 0) + rand(0, 2));
      // weaknesses
      if (s.lines.includes("werewolf") && chance(0.5)) {
        const bad = chance(0.3);
        stat(bad ? { Health: -3, Happiness: -3 } : { Happiness: 1 });
        const t = bad ? "The full moon hit hard this year. I lost control for a night." : "I made it through the full moon without trouble.";
        say(t); journal(t, "super");
      }
      if (s.lines.includes("vampire") && !(state.vamp && state.vamp.on) && chance(0.35)) { stat({ Health: -2 }); say("The hunger gnawed at me this year."); }
      if (s.lines.includes("witch") && chance(0.3) && (s.power || 0) < 30) say("My magic felt weak. I should practice more.");
      // clan life
      if (s.clan) {
        const c = s.clan;
        c.rep = Math.max(0, Math.min(100, c.rep + rand(-2, 3)));
        if (ctx.latest && chance(0.45)) {
          const m = pick(MISSIONS), rv = pick(c.rivals);
          setTimeout(() => LW.ok() && card(null, { tag: "Clan", icon: "emoji/" + (LINES[s.lines[0]] || LINES.witch).e + ".png", title: m.n, lead: m.l(c, rv), rows: [["Clan", c.name], ["Rank", clanTier(c)], ["Reputation", c.rep]], choices: m.ch.map(([lbl, fn]) => [lbl, () => fn(s, c, rv)]) }), 1800);
        }
        if (chance(0.1)) { const f = pick(c.rivals); journal(`${c.name} and the ${f} clashed over territory.`, "super"); }
      }
    }
    // NPCs live their own supernatural lives
    const sups = people().filter((r) => linesOf(r.p).length);
    if (sups.length && chance(0.4)) {
      const r = pick(sups), L = life(r.p);
      const ev = [
        () => { if (!L.sup.clan) { L.sup.clan = pick(Object.values(CLAN_NAMES).flat()); return `${cap(LW.ref(r))} joined the ${L.sup.clan}.`; } },
        () => (L.sup.clan ? `${cap(LW.ref(r))} was promoted inside the ${L.sup.clan}.` : null),
        () => (L.sup.clan && chance(0.5) ? `${cap(LW.ref(r))} challenged for a leadership spot in the ${L.sup.clan}.` : null),
        () => `${cap(LW.ref(r))} discovered a hidden ability.`,
        () => (LW.lives ? `${cap(LW.ref(r))} was invited to a secret gathering of ${LINES[pick(L.sup.lines)].n}s.` : null),
      ];
      const t = pick(ev)();
      t && (journal(t, "super"), LW.ok() && say(t));
    }
    // an ancient family turns up now and then
    if (s.lines.length && !s.ancient && age > 16 && chance(0.04)) { s.ancient = pick(ANCIENT); journal(`Discovered that my blood belongs to ${s.ancient}.`, "super", { fav: 1 }); say(`I found out my family is tied to ${s.ancient}.`); }
    // hybrid species instinct passive
    const ins = instinctOf();
    if (ins && chance(0.25)) stat({ Happiness: 1 });
    // uninvited challenge from another supernatural
    if (s.lines.length && age > 18 && chance(0.06) && ctx.latest) {
      setTimeout(() => LW.ok() && card(null, { tag: "Supernatural", icon: "emoji/1f31f.png", title: "A stranger challenges you", lead: `Someone with ${LINES[pick(Object.keys(LINES))].n} blood has been following you. They want to test your strength.`, rows: [["Your power", s.power]], choices: [["Fight", () => (chance(0.3 + s.power / 160) ? (s.power = Math.min(100, s.power + 4), stat({ Happiness: 4 }), say("I beat a supernatural challenger."), journal("Beat a stranger who challenged me.", "super"), notice("Victory", "You won and gained respect.", null, true)) : (stat({ Health: -5, Happiness: -3 }), say("A stranger beat me in a fight."), journal("Lost a fight to a stranger who challenged me.", "super"), notice("Defeat", "You were no match.", null, true)))], ["Walk away", () => stat({ Happiness: -1 })]] }), 2600);
    }
  });

  // ------------------------------------------------------------------ screens
  function head(title, back) {
    try {
      typeof play === "function" && play("choice");
      sTitle.textContent = title;
      sSub.style.display = "none";
      sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
      sBack.onclick = back || (() => (typeof openMainMenu === "function" ? openMainMenu() : screen.classList.remove("open")));
      screen.classList.add("open");
    } catch {}
  }
  const rowH = (attr, e, t, s) => `<div class="row" ${attr} style="height:auto;min-height:56px;padding:8px 12px"><img src="emoji/${e}.png" style="object-fit:contain"><div class="t"><b>${esc(t)}</b><span style="white-space:normal">${s}</span></div>${typeof CHEV !== "undefined" ? CHEV : ""}</div>`;
  function openMenu() {
    if (!LW.ok()) return;
    const s = mine();
    head("SUPERNATURAL");
    const ins = instinctOf();
    let h = "";
    if (!hasAny()) {
      h += `<div class="mm-foot" style="padding:16px;text-align:left">You are human, as far as you know. Supernatural blood can awaken in your teens (much more often if it runs in your family), and species with animal blood get an Instinct.<br><br>Watch your Life Journal and your relatives.</div>`;
    } else {
      h += `<div class="sec">${label(s.lines)} ${ins ? "· " + esc(String(state.species)) : ""}</div>`;
      h += `<div class="row" style="height:auto;padding:10px 12px;cursor:default"><div class="t"><b>Power ${Math.round(s.power || 0)}/100</b><span style="white-space:normal">${s.lines.map((l) => LINES[l].weak).join(" ")} ${s.ancient ? "<br>Ancient bloodline: " + esc(s.ancient) + "." : ""}</span></div></div>`;
      h += rowH('data-sm="abil"', "2728", "Abilities", `${avail().length} available · once each per year`);
      h += rowH('data-sm="clan"', "1f3f0", s.clan ? `${s.clan.name} (${clanTier(s.clan)})` : "Clan", s.clan ? `Reputation ${s.clan.rep}/100 · rivals: ${esc(s.clan.rivals.join(", "))}` : "Join or found a pack, coven or clan");
    }
    h += rowH('data-sm="blood"', "1f9ec", "Bloodlines", "What your family carries and what your kids inherited");
    sList.innerHTML = h;
    sList.scrollTop = 0;
    sList.querySelectorAll("[data-sm]").forEach((el) => (el.onclick = () => ({ abil: openAbilities, clan: openClan, blood: openBlood })[el.dataset.sm]()));
  }
  function openAbilities() {
    const s = mine();
    head("ABILITIES", openMenu);
    const list = avail();
    sList.innerHTML = list.length ? list.map((a) => rowH(`data-ab="${a.id}"`, a.id === "instinct" ? "1f43e" : "2728", a.n, `${esc(a.d)}${s.used[a.id] === state.age ? " <b>(used this year)</b>" : ""}`)).join("") : '<div class="mm-foot" style="padding:16px">No abilities yet.</div>';
    sList.querySelectorAll("[data-ab]").forEach((el) => (el.onclick = () => (useAbility(el.dataset.ab), setTimeout(openAbilities, 50))));
  }
  function openClan() {
    const s = mine();
    head("CLAN", openMenu);
    if (s.clan) {
      const c = s.clan;
      sList.innerHTML = `<div class="sec">${esc(c.name)}</div><div class="row" style="height:auto;padding:10px 12px;cursor:default"><div class="t"><b>${clanTier(c)}</b><span style="white-space:normal">Reputation ${c.rep}/100. Rivals: ${esc(c.rivals.join(", "))}${c.ally ? ". Allied with the " + esc(c.ally) : ""}. Ranks: ${RANKS[c.kind].join(" → ")}.</span></div></div>` + (c.rank === 3 ? rowH('data-cl="lead"', "1f451", "Challenge the leader", "Needs 75 reputation. Win and you take the top spot.") : "") + rowH('data-cl="leave"', "1f6aa", "Leave the clan", "Your reputation and rank are lost");
      sList.querySelectorAll("[data-cl]").forEach((el) => (el.onclick = () => (el.dataset.cl === "lead" ? leaderChallenge() : (delete s.clan, journal("Left my clan.", "super"), openClan()))));
    } else {
      const kinds = [...new Set(s.lines.map((l) => KIND_OF[l]))];
      if (!kinds.length) kinds.push("clan");
      sList.innerHTML = '<div class="mm-foot" style="padding:10px 14px;text-align:left">Join an existing group at the bottom, or found your own and start as second in command (needs some power).</div>' + kinds.map((k) => rowH(`data-join="${k}"`, "1f91d", `Join a ${k === "clan" ? "vampire clan" : k === "pack" ? "werewolf pack" : "witch coven"}`, "Start at the bottom and earn your rank") + ((s.power || 0) >= 20 ? rowH(`data-found="${k}"`, "1f451", `Found a ${k}`, "Needs power 20+. Start as a senior member") : "")).join("");
      sList.querySelectorAll("[data-join]").forEach((el) => (el.onclick = () => (joinClan(el.dataset.join, false), setTimeout(openClan, 50))));
      sList.querySelectorAll("[data-found]").forEach((el) => (el.onclick = () => (joinClan(el.dataset.found, true), setTimeout(openClan, 50))));
    }
  }
  function openBlood() {
    const s = mine();
    head("BLOODLINES", openMenu);
    const rs = people({ group: ["parent", "grand", "sibling", "child", "relative", "lover"] }).map((r) => [r, linesOf(r.p)]).filter(([, l]) => l.length);
    sList.innerHTML = `<div class="mm-foot" style="padding:10px 14px;text-align:left">Your blood: <b>${label(s.lines)}</b>${s.ancient ? ", of " + esc(s.ancient) : ""}. Children inherit each line from each parent with a 50% chance, and a rare mutation can add a new one. Three or more lines make a Tribrid.</div>` + (rs.length ? rs.map(([r, l]) => rowH("", (LINES[l[0]] || LINES.witch).e, `${r.name} · your ${r.title}`, `${esc(label(l))}${life(r.p).sup.clan ? " · " + esc(life(r.p).sup.clan) : ""}`)).join("") : '<div class="mm-foot" style="padding:16px">Nobody around you carries supernatural blood yet.</div>');
  }
  let hooked = false;
  function hookMenu() {
    if (hooked || typeof openMainMenu !== "function") return;
    hooked = true;
    const orig = openMainMenu;
    openMainMenu = function () {
      const r = orig.apply(this, arguments);
      try {
        window.MOD_SWITCH && MOD_SWITCH.menuRow("lwSuperRow", 7, "Supernatural", hasAny() ? label(mine().lines.length ? mine().lines : []) + (instinctOf() ? " · " + state.species : "") : "Bloodlines, clans and powers", openMenu);
      } catch {}
      return r;
    };
  }
  (function boot() {
    if (!window.MOD_SWITCH || typeof openMainMenu !== "function" || typeof sList === "undefined") return setTimeout(boot, 250);
    hookMenu();
  })();

  LW.sup = { mine, linesOf, openMenu, label, ABIL, inherit };
  console.log("[living-world] supernatural loaded");
})();
