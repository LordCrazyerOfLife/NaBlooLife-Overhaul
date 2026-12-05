/* Dexter+ (dexter-plus.js). Pack "dexter-plus", needs the "dexter" pack (dexter.js).
 * More of the Dexter fantasy for the Serial Killer career: taunts, the table talk, vengeful families, police protection,
 * a task force, killers who watch you back, the Killers' Circle, protégés, dating a killer, teaching your adult child, and the
 * origin stories (a teen who learns the Code, a veteran whose urges will not stop). Serious tone, nothing graphic.
 * Everything violent is adult only (18+). Extends dexter.js through FL_DEXTER.register("event") and FL_DEXTER_HOOKS.
 * State: state.serial.dexter.plus (per life, JSON-pure) and state.dxOrigin (teen/veteran origin flags).
 * Menu: Activities > Serial Killer > Dexter > Dark Passenger. */
(() => {
  "use strict";
  if (window.FL_DEXTER_PLUS) return;

  // ------------------------------------------------------------------ helpers
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const chance = (p) => Math.random() < p;
  const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const say2 = (t) => { try { typeof say === "function" && say(t); } catch {} };
  const play2 = (s) => { try { typeof play === "function" && play(s); } catch {} };
  const render = () => { try { typeof renderStats === "function" && renderStats(); } catch {} };
  const price = (n) => (typeof localPrice === "function" ? localPrice(n) : n);
  const money = (n) => (typeof usd === "function" ? usd(n) : "$" + Math.round(n).toLocaleString("en-US"));
  const hasSerial = () => !!(typeof state !== "undefined" && state && state.serial && state.serial.on && !state.dead);
  const S = () => (state && state.serial) || null;
  const D = () => (window.FL_DEXTER && FL_DEXTER._state ? FL_DEXTER._state() : null);
  const inPrison = () => !!(state && state.prison);
  const stat = (k, n) => {
    try {
      if (state.stats && k in state.stats) state.stats[k] = clamp(state.stats[k] + n, 0, 100);
    } catch {}
  };
  const addNotice = (n) => { const s = S(); if (s) s.notice = clamp((+s.notice || 0) + n, 0, 100); };
  const addFame = (n) => { const s = S(); if (s) s.fame = clamp((+s.fame || 0) + n, 0, 100); };
  const addEvidence = (n) => { const s = S(); if (s) s.evidence = clamp((+s.evidence || 0) + n, 0, 100); };
  const evidence = () => (S() ? clamp(+S().evidence || 0, 0, 100) : 0);
  const known = () => { const s = S(); return !!(s && (s.famous || s.fame >= 15 || s.notice >= 25)); };
  const code = (kind, rule, n, why) => {
    try {
      if (kind === "break" && window.FL_DEXTER && D()) {
        const d = D();
        d.code.discipline = clamp(d.code.discipline - Math.abs(n), 0, 100);
        d.code.broken++;
      } else if (kind === "follow" && D()) {
        const d = D();
        d.code.discipline = clamp(d.code.discipline + Math.abs(n), 0, 100);
        d.code.followed++;
      }
      why && say2(why);
    } catch {}
  };
  const urge = (n) => { const d = D(); if (d) d.urge = clamp(d.urge + n, 0, 100); };

  const card = (o) => {
    const opts = Object.assign({ tag: "Dark Passenger", iconSrc: "emoji/1f5a4.png", close: false }, o);
    try {
      if (typeof jCard === "function") return jCard(opts);
    } catch (e) { console.warn("[dexter+]", e); }
    try { typeof notice === "function" && notice(opts.title, opts.lead, (opts.choices && opts.choices[0] && opts.choices[0][1]) || null, true); } catch {}
  };
  const ok = (fn) => [["OK", fn || (() => {})]];

  // ------------------------------------------------------------------ state
  function P() {
    const d = D();
    if (!d) return null;
    if (!d.plus || typeof d.plus !== "object") {
      d.plus = { trust: 60, protectUntil: -1, alertAt: -99, avengers: 0, taunts: 0, tips: 0, used: {}, last: {}, trophies: [], proteges: [], cult: 0,
        tf: null, tfOdds: 0, gather: { host: "alive", next: 0, attended: 0, vault: false, hostName: null }, kid: null, killerLover: null, originDone: false };
    }
    const p = d.plus;
    p.used = p.used || {}; p.last = p.last || {}; p.trophies = p.trophies || []; p.proteges = p.proteges || [];
    p.trust = clamp(+p.trust || 0, 0, 100);
    return p;
  }
  const once = (p, key) => p.used[key] === state.age; // already done this year
  const mark = (p, key) => { p.used[key] = state.age; };
  const adult = () => state.age >= 18;

  // ------------------------------------------------------------------ names / flavor
  const FIRST = ["Marcus", "Elena", "Victor", "Sofia", "Daniel", "Nora", "Adrian", "Lena", "Gabriel", "Irene", "Hugo", "Mira", "Tobias", "Alma"];
  const LAST = ["Hale", "Voss", "Reyes", "Kent", "Ortiz", "Lowe", "Brandt", "Cruz", "Pryce", "Moreau", "Vance", "Lindqvist"];
  const name = () => `${pick(FIRST)} ${pick(LAST)}`;
  const WEAPONS = ["hunting knife", "length of wire", "old surgical scalpel", "worn leather glove", "set of keys", "silver pocket watch", "bone-handled blade", "stained notebook"];
  const REASONS = ["He says it started as curiosity and never stopped.", "He blames a childhood he refuses to describe.", "He says he does it because nobody ever stopped him.", "He shrugs. 'Because I could.'", "He says the world is full of people nobody will miss."];
  const VICTIM_LINES = ["He stares at the photos in silence.", "He looks away from the photos.", "He laughs at the photos, then stops.", "He says the names out loud, one by one."];

  // ------------------------------------------------------------------ suspects we add to the Dexter hunt list
  function makeSuspect(base) {
    return Object.assign({
      uid: "dxp_" + Math.random().toString(36).slice(2, 10), id: "dxp", name: name(), gender: chance(0.7) ? "m" : "f",
      age: rint(30, 62), job: "Unknown", mo: "leaves victims in plain sight", danger: rint(45, 75), guilty: true, evidence: rint(25, 45),
      knownEvidence: 0, confirmed: false, caught: false, dead: false, stage: "new", notes: [],
    }, base || {});
  }
  const addSuspect = (base) => { const d = D(); if (!d) return null; const s = makeSuspect(base); d.suspects.push(s); return s; };
  const livingSuspects = () => { const d = D(); return d ? d.suspects.filter((s) => !s.caught && !s.dead) : []; };

  // ------------------------------------------------------------------ the table talk + souvenirs (hook on capture)
  function onCapture(s, fin) {
    const p = P();
    if (!p || !adult()) return fin();
    const item = `${s.name}'s ${s.weapon || pick(WEAPONS)}`;
    const talk = (mode) => {
      if (mode === "photos") {
        const remorse = chance(s.disabled ? 0.35 : 0.2);
        urge(-rint(5, 10));
        code("follow", "be_prepared", 3);
        card({ title: "Final Talk", iconSrc: "emoji/1f4f7.png", lead: `You lay out photos of every victim in front of ${esc(s.name)}.<br><br>${pick(VICTIM_LINES)} ${remorse ? "<b>For the first time there is something like remorse in his eyes.</b> It does not change what he is." : "<b>There is no remorse.</b> Only the calm of someone who never learned to feel it."}<br><br>${pick(REASONS)}`, choices: [["Finish it", done]] });
      } else if (mode === "why") {
        code("follow", "be_prepared", 2);
        card({ title: "Final Talk", iconSrc: "emoji/1f5e3-fe0f.png", lead: `You ask ${esc(s.name)} why. ${pick(REASONS)}<br><br>You learned something about how people like him think.`, choices: [["Finish it", done]] });
        const d = D(); d && (d.code.discipline = clamp(d.code.discipline + 2, 0, 100));
      } else done();
    };
    const done = () => {
      if (s.bond || chance(0.45)) {
        p.trophies.push({ item, from: s.name, age: state.age });
        say2(`I kept ${item} as a reminder.`);
      }
      fin();
    };
    const lead = s.disabled
      ? `${esc(s.name)} can no longer hurt anyone physically, but he never stopped stalking and filling notebooks. He is on your table.`
      : `${esc(s.name)} is on your table. Everything is ready.`;
    card({ title: "On the Table", iconSrc: "emoji/1fa91.png", lead: lead + "<br><br>Do you talk to him first?", choices: [
      ["Show him his victims' photos", () => talk("photos")],
      ["Ask him why he did it", () => talk("why")],
      ["No talk. Finish it.", () => talk("none"), "gray"],
    ] });
  }
  window.FL_DEXTER_HOOKS = Object.assign(window.FL_DEXTER_HOOKS || {}, {
    onCapture,
    riskMod: () => {
      const p = P();
      return p ? (p.alertAt === state.age ? 12 : 0) + (p.tf ? 6 : 0) : 0;
    },
  });

  // ------------------------------------------------------------------ player actions (Dark Passenger menu)
  function tauntPolice(back) {
    const p = P();
    if (once(p, "tp")) return card({ title: "Lay Low", lead: "You already pushed the police this year.", choices: ok(() => openDark(back)) });
    mark(p, "tp");
    card({ title: "Call the Police", iconSrc: "emoji/260e-fe0f.png", lead: "You can tell the police where you will strike next. If they take you seriously it becomes harder for you. If they don't, they will just ignore it.", choices: [
      ["Announce the area of the next kill", () => {
        p.taunts++;
        if (known()) {
          p.alertAt = state.age; addFame(rint(3, 6)); addNotice(5); urge(-3); stat("Happiness", 2);
          say2("I called the police and told them where I would strike next.");
          card({ title: "They Listened", lead: "You are a known killer, so they took the call seriously. Patrols are doubled in that area. Anything you do this year is riskier.", choices: ok(() => openDark(back)) });
        } else {
          addFame(1); addNotice(1);
          card({ title: "Ignored", lead: "Nobody knows who you are yet, so the call was dismissed as a prank.", choices: ok(() => openDark(back)) });
        }
      }],
      ["Never mind", () => openDark(back), "gray"],
    ] });
  }

  function tauntFamily(back) {
    const p = P(), s = S();
    if (!(s.kills > 0)) return card({ title: "No victims", lead: "You have no innocent victims. This is for those who do.", choices: ok(() => openDark(back)) });
    if (once(p, "tf")) return card({ title: "Lay Low", lead: "Once a year is enough.", choices: ok(() => openDark(back)) });
    mark(p, "tf");
    card({ title: "Taunt a Victim's Family", iconSrc: "emoji/1f4de.png", lead: "You could contact the family of one of your victims. It feeds the thrill. It also makes them very, very angry.", choices: [
      ["Do it", () => {
        p.avengers++; p.taunts++; addFame(rint(2, 5)); addNotice(rint(5, 9)); urge(-4);
        code("break", "dont_get_caught", 5, "I taunted a grieving family.");
        card({ title: "Message Sent", lead: "They went to the police with it. Somewhere, someone is now looking for you for personal reasons.", choices: ok(() => openDark(back)) });
      }],
      ["Not worth it", () => openDark(back), "gray"],
    ] });
  }

  function leakPolice(back) {
    const p = P(), s = S();
    if (!(s.kills > 0 || (D() && D().hunted > 0)) || evidence() < 5) return card({ title: "Nothing to leak", lead: "The police are not hiding anything about you yet.", choices: ok(() => openDark(back)) });
    if (once(p, "lk")) return card({ title: "Lay Low", lead: "You already leaked something this year.", choices: ok(() => openDark(back)) });
    mark(p, "lk");
    card({ title: "Tell the Public", iconSrc: "emoji/1f4f0.png", lead: "The police are holding evidence back to protect the public. You could tell the press they are lying. People would lose faith in the police. The police would hate you for it.", choices: [
      ["Leak it to the press", () => {
        p.trust = clamp(p.trust - 15, 0, 100); addFame(rint(4, 8)); addNotice(rint(3, 6)); urge(-2);
        say2("I told the press the police were not telling the whole truth.");
        card({ title: "Trust Cracks", lead: `The story ran everywhere. Public trust in the police: <b>${p.trust}</b>.<br><br>${p.trust <= 40 ? "Fewer people call in tips now, which slowly helps you." : "Many people are asking questions."}`, choices: ok(() => openDark(back)) });
      }],
      ["Stay quiet", () => openDark(back), "gray"],
    ] });
  }

  function suspectPicker(title, filter, onPick, back) {
    const list = livingSuspects().filter(filter);
    if (!list.length) return card({ title, lead: "No suspects fit. Look for new ones in Hunt Serial Killers.", choices: ok(() => openDark(back)) });
    card({ title, lead: "Who?", choices: [...list.slice(0, 5).map((s) => [`${s.name}, ${s.age}`, () => onPick(s)]), ["Back", () => openDark(back), "gray"]] });
  }

  function plant(back) {
    const p = P();
    suspectPicker("Plant Evidence", () => true, (s) => {
      card({ title: "Plant Evidence", iconSrc: "emoji/1f9fe.png", lead: `Put proof where the police will find it, to put ${esc(s.name)} away.${s.guilty ? "" : "<br><br><b>Careful: you are not sure this person is guilty.</b>"}`, choices: [
        ["Plant it", () => {
          s.knownEvidence = clamp((s.knownEvidence || 0) + rint(25, 40), 0, 100); s.planted = true;
          if (!s.guilty) code("break", "no_innocent", 35, "I framed an innocent person.");
          if (chance(0.15 + evidence() / 300)) { addNotice(10); addEvidence(8); code("break", "dont_get_caught", 8, "Someone saw me planting evidence."); card({ title: "Seen", lead: "A camera caught part of it. That could come back to you.", choices: ok(() => openDark(back)) }); }
          else card({ title: "Planted", lead: `${esc(s.name)} now looks very guilty on paper. A tip would close the case.`, choices: ok(() => openDark(back)) });
        }],
        s.knownEvidence >= 40 || s.planted ? ["Make an anonymous call", () => {
          s.caught = true; p.tips++;
          addNotice(-(known() && S().notice >= 30 ? rint(6, 12) : 3));
          if (!s.guilty) code("break", "no_innocent", 35, "An innocent person was arrested because of me.");
          else code("follow", "dont_get_caught", 4, "I gave the police a killer.");
          say2(`I tipped the police off about ${s.name}.`);
          card({ title: "Arrested", lead: `${esc(s.name)} was arrested. The police have someone to blame now, and the heat on you eased.`, choices: ok(() => openDark(back)) });
        }] : ["Not yet", () => openDark(back), "gray"],
        ["Cancel", () => openDark(back), "gray"],
      ] });
    }, back);
  }

  function befriend(back) {
    suspectPicker("Get Close", (s) => !s.bond && !s.hostile, (s) => {
      s.bond = true; s.knownEvidence = clamp((s.knownEvidence || 0) + 15, 0, 100); urge(-2);
      s.weapon = s.weapon || pick(WEAPONS);
      if (chance(0.1)) { s.hostile = true; card({ title: "He Noticed", lead: `${esc(s.name)} started to wonder why you are always around. He is now watching you.`, choices: ok(() => openDark(back)) }); }
      else card({ title: "Close Enough", lead: `You spend time with ${esc(s.name)}. He trusts you. You learned where he keeps his favorite ${esc(s.weapon)}.<br><br>When the time comes you will be able to take it as a keepsake.`, choices: ok(() => openDark(back)) });
    }, back);
  }

  function teachKid(back) {
    const p = P();
    const kids = (state.family || []).filter((e) => e.kind === "child" && !e.dead && state.age + (e.ageOffset || 0) >= 18);
    if (!kids.length) return card({ title: "Not yet", lead: "You need an adult child (18 or older).", choices: ok(() => openDark(back)) });
    const k = kids[0];
    if (p.kid && p.kid.name === k.first) return card({ title: "Already told", lead: `${esc(k.first)} already knows.`, choices: ok(() => openDark(back)) });
    card({ title: "Teach the Code", iconSrc: "emoji/1f4dc.png", lead: `${esc(k.first)} is grown now. You could tell them everything and teach them the Code. They could understand, or they could turn you in.`, choices: [
      ["Tell them everything", () => {
        const r = Math.random();
        if (r < 0.55) { p.kid = { name: k.first, taught: true }; k.rel = clamp((k.rel || 50) + 10, 0, 100); code("follow", "be_prepared", 4); card({ title: "They Understand", lead: `${esc(k.first)} listens, then nods slowly. They will keep your secret and learn the Code.`, choices: ok(() => openDark(back)) }); }
        else if (r < 0.85) { p.kid = { name: k.first, taught: false }; k.rel = clamp((k.rel || 50) - 25, 0, 100); stat("Happiness", -8); card({ title: "Horrified", lead: `${esc(k.first)} is shaken and cuts contact. They now know, and that is dangerous.`, choices: ok(() => openDark(back)) }); }
        else turnIn(k);
      }],
      ["Not yet", () => openDark(back), "gray"],
    ] });
  }
  function turnIn(k) {
    addNotice(20); addEvidence(15);
    card({ title: "Betrayed", iconSrc: "emoji/1f46e.png", lead: `${esc(k ? k.first : "Your child")} went to the police with everything you said.`, choices: [["Continue", () => { try { typeof arrest === "function" && arrest("serial murder", [15, 40]); } catch {} }]] });
  }

  // ------------------------------------------------------------------ The Killers' Circle
  function circle(back) {
    const p = P(), g = p.gather;
    if (g.host !== "alive") return card({ title: "No gatherings", lead: "The host is dead and the meetings stopped. Someone else will start them again someday.", choices: ok(() => openDark(back)) });
    if (!(S().fame >= 30 && ((S().kills || 0) + (D().hunted || 0)) >= 8)) return card({ title: "Invitation only", lead: "You are not known enough. Only the most notorious killers are invited.", choices: ok(() => openDark(back)) });
    if (state.age < g.next) return card({ title: "Not now", lead: "The next gathering is not for a while.", choices: ok(() => openDark(back)) });
    invite();
  }
  function invite() {
    const p = P(), g = p.gather;
    g.hostName = g.hostName || name();
    g.next = state.age + 1;
    card({ title: "The Invitation", iconSrc: "emoji/1f4e7.png", lead: `A wealthy man, <b>${esc(g.hostName)}</b>, holds a yearly gathering of killers at his estate. You were invited. He has a vault of trophies from the most famous killers in history.<br><br>How do you go?`, choices: [
      ["As one of them", () => attendReal()],
      ["Infiltrate it to hunt them", () => infiltrate()],
      ["Decline", () => {}, "gray"],
    ] });
  }
  function attendReal() {
    const p = P(), g = p.gather;
    g.attended++; addFame(rint(3, 6)); urge(-rint(5, 10)); code("break", "no_innocent", 10, "I sat at the table of killers as one of them.");
    if (g.attended >= 2 && !g.vault) { g.vault = true; p.trophies.push({ item: "a relic from the host's vault", from: g.hostName, age: state.age }); }
    card({ title: "Among Killers", lead: `You spend the night with people who understand you better than anyone. ${g.vault ? "The host trusted you enough to show you the vault." : ""}<br><br>One guest takes you aside and asks to stay in touch.`, choices: [
      ["Keep in touch (and watch him)", () => { p.proteges.push({ name: name(), since: state.age, taught: false }); say2("I kept in touch with a killer I met."); }],
      ["Teach him the Code", () => { p.proteges.push({ name: name(), since: state.age, taught: true }); p.cult++; code("follow", "be_prepared", 3, "I taught another killer the Code."); }],
      ["Walk away", () => {}, "gray"],
    ] });
  }
  function infiltrate() {
    const p = P(), g = p.gather, d = D();
    const win = chance(clamp(0.35 + d.code.discipline / 250 + (d.room ? 0.1 : 0) - (S().notice || 0) / 400, 0.15, 0.85));
    if (!win) {
      addNotice(20); addEvidence(10); stat("Health", -rint(15, 30)); code("break", "dont_get_caught", 15, "They discovered I was not one of them.");
      return card({ title: "Discovered", lead: "They realized you were not a guest. You barely got out alive, and now there are people who know your face.", choices: ok(() => { if (chance(0.25)) { try { typeof arrest === "function" && arrest("attempted murder", [3, 10]); } catch {} } }) });
    }
    const n = rint(2, 4); d.hunted += n; urge(-rint(30, 50)); code("follow", "no_innocent", 8, "I took killers off the street at the gathering."); addFame(rint(2, 5));
    card({ title: "A Long Night", iconSrc: "emoji/1f5a4.png", lead: `By morning, ${n} of the guests will never kill again. One of them begged and swore he could change. Only the host, ${esc(g.hostName)}, is left standing.`, choices: [
      ["Let the survivor live and watch him", () => { p.proteges.push({ name: name(), since: state.age, taught: false }); hostChoice(); }],
      ["Teach the survivor the Code", () => { p.proteges.push({ name: name(), since: state.age, taught: true }); p.cult++; hostChoice(); }],
      ["Finish him too", () => { d.hunted++; hostChoice(); }, "dark"],
    ] });
  }
  function hostChoice() {
    const p = P(), g = p.gather, d = D();
    card({ title: "The Host", iconSrc: "emoji/1f3e0.png", lead: `${esc(g.hostName)} knows what you did, and he is not afraid. He offers you a deal: he will give you the names of killers still out there if you leave him alone.<br><br>Or you can end it and open his vault. But with him gone, the gatherings stop.`, choices: [
      ["Take his list", () => {
        for (let i = 0; i < 3; i++) addSuspect({ job: "Named by the host", mo: "a name from the host's files", evidence: rint(45, 70), knownEvidence: rint(30, 50), stage: "watched" });
        g.vault = true; say2("I made a deal with the host of the killers' gathering.");
        card({ title: "Three Names", lead: "Three new suspects were added to your hunt list, with real evidence behind them.", choices: ok() });
      }],
      ["Kill him and open the vault", () => {
        g.host = "dead"; g.next = state.age + 25; d.hunted++; g.vault = true; addEvidence(-5);
        p.trophies.push({ item: "a relic from the vault", from: g.hostName, age: state.age });
        for (let i = 0; i < 4; i++) addSuspect({ job: "Found in the vault files", mo: "his name was in the host's files", evidence: rint(55, 80), knownEvidence: rint(40, 60), stage: "watched" });
        say2("I ended the host and took what was in his vault.");
        card({ title: "The Vault", lead: "Years of files on other killers. Four of them are now on your list. There will be no more gatherings, at least until someone new takes his place.", choices: ok() });
      }, "dark"],
    ] });
  }

  // ------------------------------------------------------------------ Dark Passenger menu
  const row = (key, icon, title, sub) => `<div class="row" data-dp="${key}"><img src="${esc(icon)}" alt="" style="object-fit:contain"><div class="t"><b>${esc(title)}</b><span>${sub}</span></div>${typeof CHEV !== "undefined" ? CHEV : ""}</div>`;
  function openDark(back) {
    const p = P(); if (!p) return;
    const b = back || (() => (window.FL_DEXTER && FL_DEXTER._openMenu ? FL_DEXTER._openMenu() : screen.classList.remove("open")));
    const kids = (state.family || []).filter((e) => e.kind === "child" && !e.dead && state.age + (e.ageOffset || 0) >= 18);
    const g = p.gather;
    const html = `<div class="sec">Dark Passenger</div>` +
      `<div class="mm-foot" style="padding:8px 14px;text-align:left">Public trust in the police: ${p.trust} · ${p.protectUntil >= state.age ? "Police protection until age " + p.protectUntil + " · " : ""}${p.tf ? "A task force is hunting you · " : ""}Keepsakes: ${p.trophies.length}</div>` +
      `<div class="sec">Play with the police</div>` +
      row("tp", "emoji/260e-fe0f.png", "Announce the next kill", "Call the police. A known killer is taken seriously.") +
      row("lk", "emoji/1f4f0.png", "Tell the public they are lying", "Leak that the police are hiding evidence.") +
      row("pl", "emoji/1f9fe.png", "Plant evidence / anonymous tip", "Frame a suspect and send the heat their way.") +
      `<div class="sec">Other killers</div>` +
      row("bf", "emoji/1f91d.png", "Get close to a killer", "Befriend a suspect to take a keepsake later.") +
      row("ci", "emoji/1f3e0.png", "The Killers' Circle", g.host === "alive" ? "A host holds a yearly gathering. Invitation only." : "The host is dead.") +
      (p.proteges.length ? row("pr", "emoji/1f464.png", "Your protégés", `${p.proteges.length} killer(s) you are watching or teaching`) : "") +
      (p.trophies.length ? row("tr", "emoji/1f3c6.png", "Keepsakes", p.trophies.map((t) => esc(t.item)).slice(-3).join(", ")) : "") +
      `<div class="sec">Dark side of the past</div>` +
      row("tk", "emoji/1f4dc.png", "Taunt a victim's family", "Feeds the thrill. Makes enemies.") +
      (kids.length ? row("kd", "emoji/1f46a.png", "Teach your adult child the Code", "They may keep your secret, or turn you in.") : "");
    if (typeof sTitle !== "undefined") sTitle.textContent = "DARK PASSENGER";
    sSub && (sSub.style.display = "none");
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = b;
    sList.innerHTML = html; sList.scrollTop = 0; screen.classList.add("open");
    const act = { tp: tauntPolice, lk: leakPolice, pl: plant, bf: befriend, ci: circle, tk: tauntFamily, kd: teachKid, pr: () => showProteges(b), tr: () => showTrophies(b) };
    sList.querySelectorAll("[data-dp]").forEach((el) => (el.onclick = () => { play2("choice"); (act[el.dataset.dp] || (() => {}))(b); }));
  }
  const showProteges = (b) => card({ title: "Your protégés", lead: P().proteges.map((x) => `${esc(x.name)} (${x.taught ? "learning the Code" : "being watched"}, since ${x.since})`).join("<br>") || "None.", choices: ok(() => openDark(b)) });
  const showTrophies = (b) => card({ title: "Keepsakes", lead: P().trophies.map((t) => `${esc(t.item)} (${state.age - t.age} yrs ago)`).join("<br>") || "None.", choices: ok(() => openDark(b)) });

  function injectRow() {
    try {
      if (!hasSerial() || typeof sList === "undefined" || !sList || sList.querySelector('[data-dp="entry"]')) return;
      const t = typeof sTitle !== "undefined" && sTitle ? String(sTitle.textContent || "").toUpperCase() : "";
      if (t !== "DEXTER" || !sList.querySelector('[data-dx="menu:code"]')) return;
      sList.querySelector('[data-dx="menu:room"]') && sList.querySelector('[data-dx="menu:room"]').insertAdjacentHTML("afterend", row("entry", "emoji/1f5a4.png", "Dark Passenger", "Taunts, the Killers' Circle, keepsakes and more."));
      const el = sList.querySelector('[data-dp="entry"]');
      el && (el.onclick = () => { play2("choice"); openDark(); });
    } catch {}
  }

  // ------------------------------------------------------------------ yearly random events
  const protectedNow = (p) => p.protectUntil >= state.age;
  const EV = [
    { id: "avenger", w: 4, cond: (s, p) => s.kills > 0 && !protectedNow(p) && (p.avengers > 0 || s.famous || s.revealed), run(s, p) {
      card({ title: "Vengeance", iconSrc: "emoji/1f52a.png", lead: "A relative of one of your victims has been following you. Tonight they are waiting outside your door.", choices: [
        ["Defend yourself", () => { stat("Health", -rint(5, 20)); addNotice(4); if (chance(0.5)) { p.avengers = Math.max(0, p.avengers - 1); say2("I fought off someone out for revenge."); } }],
        ["Call the police", () => { if (known()) { p.protectUntil = state.age + 2; addNotice(3); say2("The police now protect me from victims' families."); } else { stat("Health", -rint(3, 10)); } }],
        ["Leave town", () => { const c = price(8000); if (state.money >= c) { state.money -= c; p.avengers = 0; addNotice(-4); render(); } else stat("Health", -rint(5, 15)); }],
      ] });
    } },
    { id: "nobody", w: 5, cond: (s) => s.notice >= 40 && evidence() <= 30, run(s, p) {
      card({ title: "Brought In", iconSrc: "emoji/1f46e.png", lead: "Detectives bring you in for questioning. They are sure it is you, but they have no evidence.", choices: [
        ["Taunt the detective", () => { addFame(5); addNotice(8); p.tfOdds++; p.taunts++; say2("I taunted the detective who could not prove anything."); }],
        ["Stay quiet", () => addNotice(-4)],
        ["Ask for protection from the victims' families", () => { p.protectUntil = state.age + 3; addNotice(2); say2("I asked the police for protection from my victims' families."); }],
      ] });
    } },
    { id: "hide", w: 3, cond: (s, p) => s.kills >= 3 && p.trust > 25 && s.notice >= 30, run(s, p) {
      card({ title: "Held Back", iconSrc: "emoji/1f4f0.png", lead: "You hear the police are holding evidence about your crimes back from the public. You could tell everyone.", choices: [
        ["Tell the public", () => { p.trust = clamp(p.trust - 15, 0, 100); addFame(rint(4, 8)); addNotice(rint(3, 6)); say2("I told the public the police were lying."); }],
        ["Stay quiet", () => {}, "gray"],
      ] });
    } },
    { id: "headline", w: 3, cond: (s, p) => adult() && (p.last.headline || -99) <= state.age - 8, run(s, p) {
      const yrs = rint(4, 15);
      card({ title: "In the Headlines", iconSrc: "emoji/1f4f0.png", lead: `A killer has been in the news for <b>${yrs} years</b>. Police still have nothing.`, choices: [
        ["Add them to your list", () => { addSuspect({ job: "Unknown (in the headlines)", mo: `active for ${yrs} years and in every headline`, danger: rint(75, 95), evidence: rint(25, 40), headlines: yrs, stage: "new" }); }],
        ["Ignore it", () => {}, "gray"],
      ] });
    } },
    { id: "ripper", w: 2, cond: (s, p) => adult() && !(D().suspects || []).some((x) => x.disabled), run(s, p) {
      card({ title: "An Old Killer", iconSrc: "emoji/1f9d3.png", lead: "You hear of an old man who killed for decades. A work accident left him unable to walk. He cannot kill anymore, but he still stalks women the way he always did.", choices: [
        ["Add him to your list", () => addSuspect({ name: name(), age: rint(62, 79), job: "Retired (disabled)", mo: "cannot kill anymore, still stalks", danger: 25, evidence: rint(30, 50), disabled: true })],
        ["Leave him", () => {}, "gray"],
      ] });
    } },
    { id: "watching", w: 6, cond: () => livingSuspects().some((x) => x.headlines && !x.hostile), run(s, p) {
      const t = livingSuspects().find((x) => x.headlines && !x.hostile);
      t.hostile = true;
      card({ title: "He Knows", iconSrc: "emoji/1f441-fe0f.png", lead: `${esc(t.name)} figured out someone is watching. A note appears on your door that mentions your family.`, choices: [
        ["Back off", () => { t.dead = false; t.caught = true; urge(8); say2("I backed off when a killer realized I was watching."); }],
        ["Keep watching", () => {
          t.knownEvidence = clamp((t.knownEvidence || 0) + 20, 0, 100);
          if (chance(0.4)) {
            const fam = [state.spouse, ...(state.family || [])].filter((m) => m && !m.dead && m.first);
            const v = fam.length ? pick(fam) : null;
            if (v) { v.dead = true; v.diedAt = state.age; stat("Happiness", -rint(20, 35)); urge(10); say2(`${v.first} was killed by someone I was hunting.`); card({ title: "He Reached Them", lead: `${esc(v.first)} is dead. It was ${esc(t.name)}.`, choices: ok() }); }
          }
        }],
      ] });
    } },
    { id: "date_killer", w: 3, cond: () => adult() && state.age <= 60 && !state.spouse && !(P().killerLover) && typeof makeLover === "function" && typeof loveInterest === "function", run(s, p) {
      try {
        const e = makeLover({ g: chance(0.5) ? "m" : "f", ages: [Math.max(21, state.age - 8), state.age + 8] });
        e.killer = true; p.killerLover = e.first;
        loveInterest(e, `Someone you meet has the same quiet darkness you do. ${e.first} never says it, but you both know.`);
      } catch {}
    } },
  ];

  function tick() {
    const p = P(); if (!p || !hasSerial() || inPrison() || !adult()) return;
    const s = S(), d = D();
    // protégés
    for (const x of p.proteges) {
      const r = Math.random();
      if (x.taught && r < 0.5) { d.hunted++; urge(-3); say2(`${x.name} hunted a killer using the Code.`); }
      else if (r > 0.82) { addNotice(5); code("break", "dont_get_caught", 3); say2(`${x.name} made a mess I had to deal with.`); }
    }
    if (p.cult >= 3 && chance(0.2)) { addNotice(8); say2("People started whispering about a group that hunts killers."); }
    if (p.trust <= 40) addNotice(-1);
    // task force
    if (!p.tf && s.notice >= 55 && s.kills >= 4 && chance(0.3 + 0.08 * p.tfOdds)) {
      p.tf = { since: state.age, cop: name() }; addNotice(5);
      card({ title: "Task Force", iconSrc: "emoji/1f46e.png", lead: `The police formed a task force just to find you. It is led by Detective <b>${esc(p.tf.cop)}</b>.`, choices: ok() });
    } else if (p.tf) {
      const yrs = state.age - p.tf.since;
      if (yrs >= 2 && chance(0.15 + 0.08 * p.tfOdds)) {
        const cop = p.tf.cop; p.tf = null; p.tfOdds = 0; addNotice(-rint(8, 15)); addFame(2);
        card({ title: "Off the Case", iconSrc: "emoji/1f46e.png", lead: `Detective <b>${esc(cop)}</b> was removed from the case after ${yrs} years. ${chance(0.5) ? "He did something questionable to get you." : "Your calls finally got to him."}`, choices: ok() });
      } else addNotice(rint(1, 4));
    }
    // child who knows
    if (p.kid && p.kid.name) {
      const k = (state.family || []).find((e) => e.kind === "child" && e.first === p.kid.name && !e.dead);
      if (k && chance(p.kid.taught ? 0.04 : 0.1) && s.notice >= 30) return turnIn(k);
    }
    // killer partner
    const kl = (state.lovers || []).concat(state.spouse ? [state.spouse] : []).find((l) => l && l.killer && !l.dead);
    if (kl) {
      const r = Math.random();
      if (r < 0.2) { addEvidence(-rint(6, 12)); say2(`${kl.first} helped me cover my tracks.`); }
      else if (r < 0.35) { addNotice(8); say2(`${kl.first} made a mess that got attention.`); }
      else if (r < 0.4 && s.notice >= 40) { kl.killer = false; addNotice(15); return card({ title: "Betrayed", lead: `${esc(kl.first)} gave the police your name.`, choices: [["Continue", () => { try { typeof arrest === "function" && arrest("serial murder", [15, 40]); } catch {} }]] }); }
    }
    // gathering invite (once a year at most)
    const g = p.gather;
    if (g.host !== "alive" && g.next && state.age >= g.next) { g.host = "alive"; g.hostName = null; g.vault = false; g.attended = 0; g.next = 0; }
    if (g.host === "alive" && s.fame >= 30 && (s.kills || 0) + (d.hunted || 0) >= 8 && state.age >= g.next && chance(0.25)) return invite();
    // one random event per year
    const pool = EV.filter((e) => e.w > 0 && (p.last[e.id] || -99) <= state.age - 2 && (() => { try { return e.cond(s, p); } catch { return false; } })());
    if (pool.length && chance(0.45)) {
      const total = pool.reduce((a, e) => a + e.w, 0);
      let r = Math.random() * total, ev = pool[0];
      for (const e of pool) { if ((r -= e.w) <= 0) { ev = e; break; } }
      p.last[ev.id] = state.age;
      try { ev.run(s, p); } catch (e) { console.warn("[dexter+]", e); }
    }
    render();
  }

  // ------------------------------------------------------------------ origins (before you are a killer)
  function origin() {
    if (typeof state === "undefined" || !state || state.dead || inPrison()) return;
    const o = (state.dxOrigin = state.dxOrigin || {});
    const parents = typeof aliveParents === "function" ? aliveParents() : [];
    // teen: a parent notices and teaches the Code (no violence, just the code); the choice comes at 18
    if (state.age >= 15 && state.age <= 17 && !o.teen && !state.serial) {
      o.teen = true;
      const par = parents.length ? parents[0] : null;
      const who = par ? (par.role === "Mother" ? "mom" : "dad") : "someone you trust";
      card({ tag: "Dark Passenger", title: "Strange Urges", iconSrc: "emoji/1f5a4.png", lead: `For a while now you feel things you cannot explain, a quiet darkness that is always there. Your ${who} notices.<br><br>"I know what you are going through. I can teach you how to live with it, with rules to keep you and others safe. They call it the Code."`, choices: [
        ["Listen and learn the Code", () => { o.code = true; stat("Smarts", 1); say2("My parent taught me a Code to live with my dark side."); }],
        ["Push it away", () => { o.code = false; }, "gray"],
      ] });
    }
    // 18+: the Code gets its chance to start a career
    if (state.age === 18 && o.code && !o.start) { o.start = true; setTimeout(() => { try { window.SERIAL && SERIAL.start && SERIAL.start(); } catch {} }, 600); }
    // veteran who killed a lot: the urges follow them home
    if (state.veteran && (state.milYears || 0) >= 2 && state.age >= 20 && !o.vet && !state.serial && chance(0.18)) {
      o.vet = true;
      card({ tag: "Dark Passenger", title: "Back Home", iconSrc: "emoji/1fa96.png", lead: "You left the service, but part of you did not come back. The things you did over there were awful, and the urge to do them again will not go away.<br><br>What do you do?", choices: [
        ["Face what it is", () => { try { window.SERIAL && SERIAL.start && SERIAL.start(); } catch {} }],
        ["Get help", () => { stat("Happiness", 3); stat("Health", 2); say2("I got help for what the service left in me."); }, "gray"],
      ] });
    }
  }

  // ------------------------------------------------------------------ boot
  function boot() {
    if (!window.FL_DEXTER || typeof document === "undefined") return setTimeout(boot, 200);
    FL_DEXTER.register("event", { id: "plus-tick", when: "yearly", run: () => { try { tick(); } catch (e) { console.warn("[dexter+]", e); } } });
    const age = document.getElementById("ageBtn");
    age && age.addEventListener("click", () => setTimeout(() => { try { origin(); } catch (e) { console.warn("[dexter+]", e); } }, 400));
    setInterval(injectRow, 900);
  }
  window.FL_DEXTER_PLUS = { _tick: tick, _origin: origin, _open: openDark, _state: P, _onCapture: onCapture, EV, plant, befriend, tauntPolice, tauntFamily, leakPolice, teachKid, circle, _infiltrate: infiltrate, _hostChoice: hostChoice };
  if (typeof document !== "undefined") boot();
})();
