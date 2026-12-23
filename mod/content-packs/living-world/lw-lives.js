/* [mod] Living World: NPC lives (lw-lives.js).
 * Every birthday the people around you live a year on their own: careers, money, moves abroad, weddings, babies, school and crushes,
 * trips, falling-outs and reconciliations, even fame. What you hear about is written in the life log and in the Life Journal.
 * Per-NPC data is p.lw (see lw-core.js): job, money ("tight" | "rich"), fame, spouse, kids, hobby, crush, feud links in state.lw.feuds.
 * API: FL_LW.lives = { yearFor(row, ctx), clout(), openFamous() }. */
(() => {
  "use strict";
  const LW = window.FL_LW;
  if (!LW || LW.lives) return;
  const { rand, chance, pick, cap, pro, people, life, jobText, ref, journal, data, remember, on } = LW;

  const HOBBIES = ["painting", "fishing", "chess", "gardening", "guitar", "cooking", "football", "hiking", "photography", "knitting", "gaming", "dancing", "birdwatching", "running", "woodworking"];
  const TOWNS = ["downtown", "the suburbs", "the coast", "a small town", "the next city over", "the countryside"];
  const FAME_FOR = ["a viral video", "a local newspaper feature", "a charity drive", "a sports win", "an art show", "a podcast", "a community project"];
  const KID_FIRST = (g) => pick(g === "f" ? ["Mia", "Luna", "Zoe", "Ava", "Nora", "Ivy", "Lia"] : ["Leo", "Noah", "Max", "Eli", "Sam", "Theo", "Kai"]);
  const countries = () => (window.COUNTRIES ? Object.keys(window.COUNTRIES) : []);
  const countryName = (c) => (window.COUNTRIES && COUNTRIES[c] ? COUNTRIES[c][0] : c);
  const staged = (a) => (a < 5 ? "baby" : a < 13 ? "kid" : a < 18 ? "teen" : a < 30 ? "young" : a < 65 ? "adult" : "elder");

  // one entry = {id, st: stages that can get it, w: weight, ok?: (row, L) => bool, run: (row, L, a) => text or null}
  // text uses {ref} for "my mother Ana" and {he}/{his}/{him} for pronouns
  const EVENTS = [
    // ---- work (young + adult)
    { id: "promo", st: ["young", "adult"], w: 7, ok: (r, L) => L.job && L.job.lv < 5, run: (r, L) => (L.job.lv++, `{ref} got promoted and is now a ${jobText(L)}.`) },
    { id: "newjob", st: ["young", "adult"], w: 5, ok: (r, L) => !L.job, run: (r, L) => ((L.job = { t: pick(LW.JOBS), lv: rand(1, 2) }), (L.money = L.money === "tight" ? null : L.money), `{ref} found work as a ${jobText(L)}.`) },
    { id: "fired", st: ["young", "adult"], w: 2.5, ok: (r, L) => L.job && !L.biz && !L.job.base, run: (r, L) => { const t = jobText(L); L.job = null; L.money = "tight"; return `{ref} lost {his} job as a ${t}.`; } },
    { id: "career", st: ["adult"], w: 2.5, ok: (r, L) => L.job && !L.job.base, run: (r, L) => { const was = jobText(L); L.job = { t: pick(LW.JOBS.filter((j) => j !== L.job.t)), lv: 1 }; return `{ref} switched careers from ${was} to ${jobText(L)}.`; } },
    { id: "biz", st: ["young", "adult"], w: 2.5, ok: (r, L) => !L.biz, run: (r, L) => { L.biz = pick(["a bakery", "a barber shop", "a food truck", "a plant shop", "a small gym", "a repair shop", "a design studio"]); return `{ref} opened ${L.biz}.`; } },
    { id: "bizfail", st: ["young", "adult"], w: 1.2, ok: (r, L) => L.biz, run: (r, L) => { const b = L.biz; L.biz = null; L.money = "tight"; return `{ref}'s business (${b}) closed down.`; } },
    { id: "bizgrow", st: ["young", "adult"], w: 1.6, ok: (r, L) => L.biz && L.money !== "rich", run: (r, L) => ((L.money = "rich"), `{ref}'s business took off and money is no longer a worry.`) },
    { id: "tight", st: ["adult", "elder"], w: 2, ok: (r, L) => L.money !== "tight", run: (r, L) => ((L.money = "tight"), `{ref} is struggling with money this year.`) },
    { id: "recover", st: ["young", "adult", "elder"], w: 3, ok: (r, L) => L.money === "tight", run: (r, L) => ((L.money = null), `{ref} got back on {his} feet financially.`) },
    { id: "retire", st: ["elder"], w: 6, ok: (r, L) => L.job || L.biz, run: (r, L) => { L.job = null; L.biz = null; L.retired = 1; return `{ref} retired and is enjoying the free time.`; } },
    // ---- fame
    { id: "fame", st: ["young", "adult"], w: 0.8, ok: (r, L) => !L.fame && !(r.p.celeb && r.p.celeb.career) && !(r.p.famous && r.p.famous.t), run: (r, L) => { const why = pick(FAME_FOR); L.fame = why; data().clout = (data().clout || 0) + (r.group === "parent" || r.group === "sibling" || r.group === "child" ? 10 : 4); return `{ref} became locally famous thanks to ${why}.`; } },
    { id: "scandal", st: ["adult"], w: 0.7, ok: (r, L) => L.fame && !(r.p.celeb && r.p.celeb.career), run: (r, L) => { L.fame = null; data().clout = Math.max(0, (data().clout || 0) - 8); return `{ref} was caught in a scandal and the fame faded. The family name took a hit.`; } },
    // ---- places
    { id: "move", st: ["young", "adult", "elder"], w: 3, ok: (r) => !r.abroad, run: (r, L) => { L.town = pick(TOWNS); return `{ref} moved to ${L.town}.`; } },
    { id: "abroad", st: ["young", "adult"], w: 1.2, ok: (r) => !r.abroad && r.group !== "child" && r.group !== "lover" && countries().some((x) => x !== state.country && x !== "kp"), run: (r, L) => { const c = pick(countries().filter((x) => x !== state.country && x !== "kp")); if (!c) return null; r.p.livesIn = c; return `{ref} moved to ${countryName(c)}.`; } },
    { id: "back", st: ["young", "adult", "elder"], w: 3, ok: (r) => r.abroad, run: (r) => { const c = r.p.livesIn; delete r.p.livesIn; return `{ref} moved back from ${countryName(c)}.`; } },
    // ---- love + family
    { id: "wed", st: ["young", "adult"], w: 4, ok: (r, L) => !L.spouse && (r.group === "sibling" || r.group === "relative" || r.group === "friend") && r.age >= 21, run: (r, L) => { L.spouse = KID_FIRST(Math.random() < 0.5 ? "f" : "m"); L.wedAge = state.age; return `{ref} got married to ${L.spouse}.`; } },
    { id: "baby", st: ["young", "adult"], w: 4, ok: (r, L) => L.spouse && r.age <= 42 && (L.kids || 0) < 5, run: (r, L) => { L.kids = (L.kids || 0) + 1; return `{ref} had a baby${L.spouse ? " with " + L.spouse : ""}.`; } },
    { id: "split", st: ["adult"], w: 0.9, ok: (r, L) => L.spouse && state.age - (L.wedAge || 0) > 2, run: (r, L) => { const s = L.spouse; L.spouse = null; return `{ref} and ${s} split up.`; } },
    { id: "grandkid", st: ["elder"], w: 4, ok: (r) => r.group === "grand" || r.p.kind === "auntuncle", run: (r, L) => ((L.grand = (L.grand || 0) + 1), r.group === "grand" ? `{ref} became a great-grandparent.` : `{ref} became a grandparent.`) },
    // ---- kids + teens
    { id: "friend", st: ["kid", "teen"], w: 6, run: () => `{ref} made a new best friend at school.` },
    { id: "crush", st: ["teen"], w: 5, ok: (r, L) => !L.crush && r.age >= 13, run: (r, L) => ((L.crush = KID_FIRST(Math.random() < 0.5 ? "f" : "m")), `{ref} has a crush on a classmate called ${L.crush}.`) },
    { id: "date", st: ["teen"], w: 4, ok: (r, L) => L.crush && !L.dating && r.age >= 15, run: (r, L) => ((L.dating = L.crush), `{ref} started dating ${L.crush}.`) },
    { id: "breakup", st: ["teen", "young"], w: 3, ok: (r, L) => L.dating, run: (r, L) => { const x = L.dating; L.dating = null; L.crush = null; return `{ref} broke up with ${x}.`; } },
    { id: "award", st: ["kid", "teen"], w: 4, run: () => `{ref} won an award at school.` },
    { id: "trouble", st: ["kid", "teen"], w: 3, run: () => `{ref} got detention for pulling a prank.` },
    { id: "team", st: ["kid", "teen"], w: 4, run: () => `{ref} made the ${pick(["soccer", "basketball", "swim", "chess", "robotics", "drama"])} team.` },
    { id: "grad", st: ["teen", "young"], w: 0, run: () => "" }, // graduations are handled by lw-contact (invites)
    // ---- everyone
    { id: "hobby", st: ["kid", "teen", "young", "adult", "elder"], w: 4, ok: (r, L) => !L.hobby, run: (r, L) => ((L.hobby = pick(HOBBIES)), `{ref} took up ${L.hobby}.`) },
    { id: "pet", st: ["young", "adult", "elder"], w: 2.5, ok: (r, L) => !L.pet, run: (r, L) => ((L.pet = pick(["a puppy", "a cat", "two rabbits", "a parrot"])), `{ref} adopted ${L.pet}.`) },
    { id: "health", st: ["adult", "elder"], w: 3, run: (r) => (r.age > 60 ? `{ref} had a health scare but is recovering well.` : `{ref} had a minor surgery and is doing fine.`) },
    { id: "marathon", st: ["young", "adult"], w: 1.5, ok: (r, L) => L.hobby === "running" || chance(0.2), run: () => `{ref} finished a marathon.` },
    { id: "degree", st: ["young"], w: 3, ok: (r, L) => !L.degree, run: (r, L) => ((L.degree = true), `{ref} finished a college degree.`) },
    { id: "lotto", st: ["adult", "elder"], w: 0.4, run: (r, L) => ((L.money = "rich"), `{ref} won a decent prize in the lottery.`) },
    { id: "book", st: ["young", "adult", "elder"], w: 1, ok: (r, L) => L.pers === "bookish", run: () => `{ref} published a small book.` },
  ];
  const KIND = { promo: "career", newjob: "career", fired: "career", career: "career", biz: "career", bizfail: "career", bizgrow: "career", retire: "career", tight: "life", recover: "life", fame: "fame", scandal: "fame", move: "family", abroad: "family", back: "family", wed: "family", baby: "family", split: "family", grandkid: "family", degree: "career" };

  const fill = (txt, r) => {
    const q = pro(r.p);
    return txt.replace(/\{ref\}/g, cap(LW.ref(r))).replace(/\{he\}/g, q.he).replace(/\{his\}/g, q.his).replace(/\{him\}/g, q.him);
  };

  function yearFor(r, ctx) {
    const L = life(r.p);
    if (r.age == null || r.age < 3) return null;
    const stg = staged(r.age),
      rec = L.rec || (L.rec = {});
    const all = EVENTS.filter((e) => e.w > 0 && e.st.includes(stg) && (!e.ok || e.ok(r, L)));
    if (!all.length) return null;
    // never repeat the same kind of event for the same person within 3 years
    const pool = all.filter((e) => state.age - (rec[e.id] ?? -99) >= 3);
    if (!pool.length) return null;
    // friends and distant relatives live quieter lives on screen
    const base = r.group === "friend" || r.group === "relative" ? 0.3 : 0.45;
    if (!chance(base)) return null;
    let roll = Math.random() * pool.reduce((a, e) => a + e.w, 0);
    let ev = pool[0];
    for (const e of pool) if ((roll -= e.w) <= 0) { ev = e; break; }
    const text = ev.run(r, L);
    if (!text) return null;
    rec[ev.id] = state.age;
    return { id: ev.id, text: fill(text, r), kind: KIND[ev.id] || "family", r };
  }

  // ------------------------------------------------------------------ falling-outs between relatives (without you)
  function relatives() {
    return people({ group: ["parent", "sibling", "grand", "relative", "child"] }).filter((r) => r.age != null && r.age >= 16);
  }
  const pairKey = (a, b) => {
    const x = `${a.name}|${a.title}`, y = `${b.name}|${b.title}`;
    return x < y ? x + "||" + y : y + "||" + x;
  };
  function feudTick() {
    const d = data();
    const rs = relatives();
    if (rs.length < 2) return null;
    d.feudSeen ||= {};
    d.bizSeen ||= {};
    const open = (d.feuds || []).filter((f) => !f.done);
    if (open.length && chance(0.4)) {
      const f = pick(open);
      f.done = 1;
      return { text: `${f.a} and ${f.b} made peace after a long time not speaking.`, kind: "family" };
    }
    const pairs = [];
    for (let i = 0; i < rs.length; i++)
      for (let j = i + 1; j < rs.length; j++) {
        const key = pairKey(rs[i], rs[j]);
        if (!d.feudSeen[key] && !d.bizSeen[key]) pairs.push([rs[i], rs[j], key]);
      }
    if (open.length < 2 && chance(0.18) && pairs.length) {
      const [a, b, key] = pick(pairs);
      const why = pick(["an argument over an old inheritance", "something said at dinner", "a loan that was never paid back", "a bad joke at a wedding", "who gets to host the holidays"]);
      d.feudSeen[key] = state.age;
      (d.feuds ||= []).push({ a: `${a.name} (${a.title})`, b: `${b.name} (${b.title})`, why, age: state.age });
      return { text: `${a.name} (your ${a.title}) and ${b.name} (your ${b.title}) stopped talking after ${why}.`, kind: "family" };
    }
    if (chance(0.15) && pairs.length) {
      const [a, b, key] = pick(pairs);
      d.bizSeen[key] = state.age;
      return { text: `${a.name} and ${b.name} started a small business together.`, kind: "career" };
    }
    return null;
  }

  // ------------------------------------------------------------------ trips (NPCs travel on their own)
  const TRIP_WHO = {
    parent: "my parents",
    sibling: null,
  };
  function tripTick() {
    // no travel to the player's own country, and North Korea is not a holiday destination
    const cs = countries().filter((x) => x !== state.country && x !== "kp");
    if (!cs.length) return null;
    const rs = people({ adult: true }).filter((r) => r.group !== "child" && !r.abroad);
    if (!rs.length || !chance(0.35)) return null;
    const r = pick(rs);
    const L = life(r.p);
    const seenT = L.trips || (L.trips = []);
    const opts = cs.filter((x) => !seenT.includes(x) && !(L.trip && L.trip.to === x));
    if (!opts.length) return null;
    const dest = pick(opts);
    seenT.push(dest);
    if (seenT.length > 6) seenT.shift();
    const why = pick(["for a holiday", "to visit friends", "for work", "to celebrate an anniversary", "to see where the family came from", "on a spontaneous road trip"]);
    L.trip = { to: dest, a: state.age };
    const after = pick(["They said it was unforgettable.", "The flight home was a nightmare, but the photos are great.", "They came back sunburnt and happy.", "They got lost twice and called it the best part.", "They met a local family and are still in touch.", "They lost a suitcase and still laughed about it."]);
    return { text: `${cap(LW.ref(r))} traveled to ${countryName(dest)} ${why}. ${after}`, kind: "travel", r, dest, why };
  }

  // ------------------------------------------------------------------ the yearly pass
  on("year", (ctx) => {
    if (!LW.ok()) return;
    const d0 = data();
    if (!d0.famInit) {
      d0.famInit = 1;
      const par = people({ group: "parent" });
      if (state.age <= 4 && par.length && chance(0.07)) {
        const f = pick(par), Lf = life(f.p);
        if (!(f.p.celeb && f.p.celeb.career) && !(f.p.famous && f.p.famous.t) && !Lf.fame) {
          Lf.fame = pick(FAME_FOR);
          d0.clout = (d0.clout || 0) + 18;
          journal(`Born into a well-known family: ${LW.ref(f)} is known for ${Lf.fame}.`, "fame", { fav: 1 });
          LW.say(`I was born into a well-known family: ${LW.ref(f)} is known for ${Lf.fame}.`);
        }
      }
    }
    const out = [];
    for (const r of people()) {
      try {
        const e = yearFor(r, ctx);
        e && out.push(e);
      } catch (err) {
        console.warn("[lw-lives]", err);
      }
    }
    for (const f of [feudTick, tripTick]) {
      try {
        const e = f();
        e && out.push(e);
      } catch (err) {
        console.warn("[lw-lives]", err);
      }
    }
    out.sort(() => Math.random() - 0.5);
    out.forEach((e, i) => {
      journal(e.text, e.kind);
      if (ctx.latest && i < 5) LW.say(e.text);
    });
    if (ctx.latest) {
      const n = out.length;
      if (n > 5) LW.say(`There was more news from the people around me this year (see my Life Journal).`);
    }
    window.FL_LW.lastNews = out;
  });

  // ------------------------------------------------------------------ family clout and famous relatives
  function clout() {
    return Math.round(data().clout || 0);
  }
  function openFamous() {
    if (typeof sList === "undefined") return;
    const rs = people({ group: ["parent", "sibling", "grand", "relative", "child", "lover"] })
      .map((r) => {
        const L = life(r.p);
        const known =
          L.fame ||
          (r.p.celeb && r.p.celeb.career ? String(r.p.celeb.career).toLowerCase() : "") ||
          (r.p.famous && r.p.famous.t ? String(r.p.famous.t).toLowerCase() : "");
        return { r, known };
      })
      .filter((x) => x.known);
    try {
      sTitle.textContent = "FAMOUS RELATIVES";
      sSub.style.display = "none";
      sBack.onclick = () => LW.openJournal();
      screen.classList.add("open");
    } catch {}
    sList.innerHTML =
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Family clout: <b>${clout()}</b>. Famous relatives open doors (see the family favors that show up when you age up). Scandals close them.</div>` +
      (rs.length
        ? rs.map(({ r, known }) => `<div class="row" style="height:auto;min-height:56px;padding:8px 12px;cursor:default"><img src="emoji/2b50.png" style="object-fit:contain"><div class="t"><b>${LW.esc(r.name)} <span style="opacity:.6;font-weight:400">· your ${LW.esc(r.title)}</span></b><span>Known for ${LW.esc(known)}</span></div></div>`).join("")
        : '<div class="mm-foot" style="padding:18px">Nobody in your family is famous right now. That can change as the years pass.</div>');
  }

  LW.lives = { yearFor, clout, EVENTS, staged };
  LW.openFamous = openFamous;
  console.log("[living-world] lives loaded");
})();
